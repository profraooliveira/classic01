package car {
  import htmlscript.scene3d.View3D;

  /**
   * Shows a picture of the 3D view, without the page around it, and also saves or shares it where the
   * page is allowed to.
   */
  public class Snapshot {
    /** done(message) reports what happened; the message is empty when there is nothing to say. */
    public static function take(view:View3D, done:Function):void {
      var canvas:* = document.querySelector("html-stage canvas[data-stage3d]");
      // WebGL discards the frame after compositing: draw and read it in the same task
      view.render();
      preview(canvas.toDataURL("image/png"));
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

    /** Overlay with the picture, so it can be saved by hand anywhere. */
    private static function preview(url:String):void {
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
