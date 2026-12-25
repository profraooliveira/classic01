package car {
  import htmlscript.scene3d.View3D;

  /**
   * Shows a picture of the 3D view, without the page around it, and also saves or shares it where the
   * page is allowed to.
   */
  public class Snapshot {
    /** done(message) reports what happened; the message is empty when there is nothing to say. */
    public static function take(view:View3D, cutOut:Backdrop, done:Function):void {
      var canvas:* = document.querySelector("html-stage canvas[data-stage3d]");
      if (cutOut) canvas = transparent(view, canvas, cutOut);
      // WebGL discards the frame after compositing: draw and read it in the same task
      else view.render();
      preview(canvas.toDataURL("image/png"), cutOut != null);
      canvas.toBlob(function(blob:*):void {
        if (!blob) {
          done("Couldn't capture the picture. Try again.");
          return;
        }
        // sandboxed frames refuse downloads and sharing without telling: the preview is the way there
        if (window.self != window.top) {
          done("");
          return;
        }
        try {
          deliver(blob, fileName(), done);
        } catch (error:Error) {
          done("");
        }
      }, "image/png");
    }

    /**
     * The WebGL canvas is opaque, so the alpha is recovered from two renders, over black and over white:
     * what changes between them is what shows through. Edges, glass and shadow come out exact, with no halo.
     */
    private static function transparent(view:View3D, source:*, backdrop:Backdrop):* {
      var over:Array = [];
      var copy:* = document.createElement("canvas");
      var draw:*;
      backdrop.mode = Backdrop.SOLID;
      for (var level:int = 0; level < 2; level++) {
        backdrop.level = level;
        view.render();
        if (!draw) {
          copy.width = source.width;
          copy.height = source.height;
          draw = copy.getContext("2d", {willReadFrequently: true});
        }
        draw.drawImage(source, 0, 0);
        over.push(draw.getImageData(0, 0, copy.width, copy.height));
      }
      backdrop.mode = Backdrop.CHECKER;
      view.render();
      var black:* = over[0].data;
      var white:* = over[1].data;
      for (var i:int = 0; i < black.length; i += 4) {
        var alpha:Number = 255 - (white[i] - black[i] + white[i + 1] - black[i + 1] + white[i + 2] - black[i + 2]) / 3;
        if (alpha < 2) alpha = 0;
        else if (alpha > 253) alpha = 255;
        for (var c:int = 0; c < 3; c++) black[i + c] = alpha ? Math.min(255, Math.round(black[i + c] * 255 / alpha)) : 0;
        black[i + 3] = Math.round(alpha);
      }
      draw.putImageData(over[0], 0, 0);
      return copy;
    }

    /** Overlay with the picture, so it can be saved by hand anywhere. */
    private static function preview(url:String, seeThrough:Boolean):void {
      close();
      var overlay:* = document.createElement("div");
      overlay.id = "snapshot";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", "Picture of your car");
      overlay.style.cssText = "position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;"
        + "align-items:center;justify-content:center;gap:12px;padding:16px;background:#0b0d11ee;color:#e8e6df;text-align:center";
      var image:* = document.createElement("img");
      image.src = url;
      image.alt = "Your Classic 01";
      image.style.cssText = "max-width:100%;max-height:calc(100% - 100px);min-height:0;object-fit:contain;border-radius:8px";
      // the same checkerboard as on screen, so transparency reads as such
      if (seeThrough) image.style.background = "repeating-conic-gradient(#2a2e37 0 25%, #383d48 0 50%) 0 0/24px 24px";
      var hint:* = document.createElement("p");
      hint.textContent = "Press and hold or right-click the image to save";
      hint.style.margin = "0";
      var button:* = document.createElement("button");
      button.type = "button";
      button.textContent = "Close";
      button.addEventListener("click", function(e:*):void { close(); });
      overlay.appendChild(image);
      overlay.appendChild(hint);
      overlay.appendChild(button);
      overlay.addEventListener("keydown", function(e:*):void {
        if (e.key == "Escape") close();
      });
      document.body.appendChild(overlay);
      button.focus();
    }

    private static function close():void {
      var open:* = document.getElementById("snapshot");
      if (open) open.remove();
    }

    private static function fileName():String {
      var now:Date = new Date();
      return "classic01-" + now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate())
        + "-" + two(now.getHours()) + two(now.getMinutes()) + two(now.getSeconds()) + ".png";
    }

    private static function two(value:int):String {
      return value < 10 ? "0" + value : String(value);
    }

    /** Share sheet on touch devices that accept files, plain download everywhere else. */
    private static function deliver(blob:*, name:String, done:Function):void {
      var browser:* = navigator;
      if (window.matchMedia("(pointer: coarse)").matches && browser.canShare) {
        // reached through window so the .hs loader does not look for a File class of its own
        var FileType:* = window["File"];
        var data:Object = {files: [new FileType([blob], name, {type: "image/png"})], title: "Classic 01"};
        if (browser.canShare(data)) {
          browser.share(data).then(function():void {
            done("");
          }, function(error:*):void {
            // AbortError: the person closed the share sheet on purpose
            if (error.name == "AbortError") done("");
            else download(blob, name, done);
          });
          return;
        }
      }
      download(blob, name, done);
    }

    private static function download(blob:*, name:String, done:Function):void {
      var link:* = document.createElement("a");
      var url:String = URL.createObjectURL(blob);
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function():void { URL.revokeObjectURL(url); }, 10000);
      done("Picture saved");
    }
  }
}
