package car {
  import htmlscript.display.Bitmap;
  import htmlscript.display.BitmapData;
  import htmlscript.display.Loader;
  import htmlscript.events.Event;
  import htmlscript.events.IOErrorEvent;
  import htmlscript.net.URLRequest;
  import htmlscript.scene3d.EnvironmentMap;

  /** The places the car can stand in: backdrop, reflections and the lighting that goes with them. */
  public class Environments {
    public static const DEFAULT:String = "studio_small_08";
    private static const FACES:Array = ["px", "nx", "py", "ny", "pz", "nz"];
    private static const SIZE:int = 256;

    /**
     * photo: cubemap images; otherwise painted here. tone: brightness of the backdrop behind the title.
     * backdrop multiplies the sky only; reflections keep the full map.
     */
    private static const LIST:Object = {
      studio_small_08: {photo: true, tone: "light", backdrop: 0xe6e6e6, floor: 0x8d9096, shine: 0.08,
        light: 0xffffff, intensity: 0.75, ambient: 0.55, fill: 0xffffff, x: -0.45, y: -0.8, z: -0.4},
      brown_photostudio_02: {photo: true, tone: "dark", backdrop: 0xe0e0e0, floor: 0x9b948a, shine: 0.08,
        light: 0xfff1de, intensity: 0.7, ambient: 0.55, fill: 0xf6efe6, x: -0.3, y: -0.8, z: -0.55},
      sunset: {photo: false, tone: "dark", backdrop: 0xffffff, floor: 0x5a3d38, shine: 0.14,
        light: 0xffbe8c, intensity: 1.2, ambient: 0.66, fill: 0xe3c0cc, x: 0.7, y: -0.45, z: 0.3},
      night: {photo: false, tone: "dark", backdrop: 0xffffff, floor: 0x1a2130, shine: 0.3,
        light: 0xa9c6ff, intensity: 0.8, ambient: 0.42, fill: 0x8ea6d6, x: -0.5, y: -0.75, z: -0.35},
      white_studio: {photo: false, tone: "light", backdrop: 0xffffff, floor: 0xc9cac8, shine: 0.05,
        light: 0xffffff, intensity: 0.55, ambient: 0.62, fill: 0xffffff, x: -0.35, y: -0.85, z: -0.4}
    };

    private var cache:Object = {};
    /** callbacks waiting for a map that is still loading */
    private var waiting:Object = {};

    public static function has(id:String):Boolean {
      return LIST.hasOwnProperty(id);
    }

    public static function settings(id:String):Object {
      return LIST[id];
    }

    /** Calls done(map) once the environment is available, or done(null) if its images fail. */
    public function load(id:String, done:Function):void {
      if (cache[id]) {
        done(cache[id]);
        return;
      }
      if (waiting[id]) {
        waiting[id].push(done);
        return;
      }
      waiting[id] = [done];
      if (LIST[id].photo) loadPhoto(id);
      else finish(id, paint(id));
    }

    private function finish(id:String, map:EnvironmentMap):void {
      var list:Array = waiting[id];
      delete waiting[id];
      if (map) cache[id] = map;
      for each (var done:Function in list) done(map);
    }

    private function loadPhoto(id:String):void {
      var faces:Array = [];
      var pending:int = FACES.length;
      var failed:Boolean = false;
      for (var i:int = 0; i < FACES.length; i++) {
        loadFace("assets/env/" + id + "/" + FACES[i] + ".png", i, function(index:int, data:BitmapData):void {
          if (data) faces[index] = data;
          else failed = true;
          if (--pending > 0) return;
          finish(id, failed ? null : cube(faces));
        });
      }
    }

    private function loadFace(url:String, index:int, done:Function):void {
      var loader:Loader = new Loader();
      loader.contentLoaderInfo.addEventListener(Event.COMPLETE, function(e:Event):void {
        done(index, (loader.content as Bitmap).bitmapData);
      });
      loader.contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR, function(e:IOErrorEvent):void {
        done(index, null);
      });
      // CORS mode: in a sandboxed frame the faces would otherwise taint WebGL
      loader.load(new URLRequest(url), {checkPolicyFile: true});
    }

    private function cube(faces:Array):EnvironmentMap {
      return new EnvironmentMap(faces[0], faces[1], faces[2], faces[3], faces[4], faces[5]);
    }

    /** Paints the six faces of a synthetic sky by looking up the colour seen in each direction. */
    private function paint(id:String):EnvironmentMap {
      var faces:Array = [];
      for (var side:int = 0; side < 6; side++) {
        var data:BitmapData = new BitmapData(SIZE, SIZE, false, 0);
        data.lock();
        for (var j:int = 0; j < SIZE; j++) {
          for (var i:int = 0; i < SIZE; i++) {
            var u:Number = (i + 0.5) / SIZE * 2 - 1;
            var v:Number = (j + 0.5) / SIZE * 2 - 1;
            var x:Number = side == 0 ? 1 : side == 1 ? -1 : side == 5 ? -u : u;
            var y:Number = side == 2 ? 1 : side == 3 ? -1 : -v;
            var z:Number = side == 0 ? -u : side == 1 ? u : side == 2 ? v : side == 3 ? -v : side == 4 ? 1 : -1;
            var length:Number = Math.sqrt(x * x + y * y + z * z);
            // height above the horizon and compass angle of this direction, both in degrees
            var up:Number = Math.asin(y / length) * 180 / Math.PI;
            var turn:Number = Math.atan2(x, -z) * 180 / Math.PI;
            data.setPixel32(i, j, 0xff000000 + sky(id, up, turn));
          }
        }
        data.unlock();
        faces.push(data);
      }
      return cube(faces);
    }

    private function sky(id:String, up:Number, turn:Number):uint {
      var color:uint;
      if (id == "sunset") {
        // the ground still glows near the horizon, then falls into shade
        if (up < 0) return up > -8 ? blend(0xf09a62, 0x9a5244, -up / 8) : blend(0x9a5244, 0x2a1a1d, (-up - 8) / 28);
        color = up < 14 ? blend(0xffb265, 0xd9667a, up / 14) : blend(0xd9667a, 0x2a2f63, (up - 14) / 40);
        // low sun with a wide warm halo
        var far:Number = Math.sqrt(apart(turn, 115) * apart(turn, 115) + (up - 9) * (up - 9));
        color = blend(color, 0xffc56a, (1 - far / 45) * 0.9);
        return blend(color, 0xfff5d8, (8 - far) / 2);
      }
      if (id == "night") {
        color = up < 0 ? blend(0x151d2e, 0x05070b, -up / 25) : blend(0x1d2b47, 0x04060d, up / 40);
        // cold light tubes around the lot, for crisp reflections on the paint
        for each (var at:Number in [-150, -75, 15, 100]) color = blend(color, 0xb9d6ff, box(turn, up, at, 31, 4, 15));
        return blend(color, 0xdbe9ff, box(turn, up, 60, 74, 40, 5));
      }
      // white cyclorama: seamless floor and wall, grey flags to shape the reflections, two softboxes
      color = up < 0 ? blend(0xe4e4e1, 0xbdbebc, -up / 60) : blend(0xe4e4e1, 0xf4f4f2, up / 30);
      color = blend(color, 0x6f737a, box(turn, up, 105, 14, 14, 15) * 0.85);
      color = blend(color, 0x6f737a, box(turn, up, -105, 14, 14, 15) * 0.85);
      color = blend(color, 0xffffff, box(turn, up, -40, 42, 24, 14));
      return blend(color, 0xffffff, box(turn, up, 140, 42, 24, 14));
    }

    /** Soft-edged rectangle on the sky: 1 inside, 0 outside. */
    private function box(turn:Number, up:Number, atTurn:Number, atUp:Number, halfWide:Number, halfHigh:Number):Number {
      var outside:Number = Math.max(Math.abs(apart(turn, atTurn)) - halfWide, Math.abs(up - atUp) - halfHigh);
      return Math.max(0, Math.min(1, 1 - outside / 3));
    }

    private function apart(a:Number, b:Number):Number {
      return ((a - b) % 360 + 540) % 360 - 180;
    }

    private function blend(a:uint, b:uint, t:Number):uint {
      if (t <= 0) return a;
      if (t > 1) t = 1;
      var r:int = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
      var g:int = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
      var bl:int = (a & 255) + ((b & 255) - (a & 255)) * t;
      return (r << 16) | (g << 8) | bl;
    }
  }
}
