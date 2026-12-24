package car {
  import htmlscript.net.SharedObject;

  /** The whole look of the car; persisted in a SharedObject. */
  public class Config {
    public static const OPENINGS:Array = ["door_left", "door_right", "hood_front", "engine_lid"];
    public static const PAINTS:Array = [0x1f6fa8, 0xb3151c, 0xe2641f, 0xe9b51f, 0x2f7d46, 0x17968f,
      0x14264f, 0x6b2d7b, 0xd96b8c, 0xefe7d3, 0x8b9096, 0x111214];
    public static const RIMS:Array = [0xdcd8c6, 0xf4f4f4, 0x1b1c1f, 0xc9a227, 0xb3151c, 0x7f8790];
    public static const WHEELS:Array = ["classic", "steel", "spoke", "dish"];
    public static const BUMPERS:Array = ["blade", "tube"];

    public var paint:uint;
    public var metallic:Boolean;
    public var rim:uint;
    public var wheels:String;
    public var bumper:String;
    /** suspension offset in centimetres */
    public var height:int;
    /** glass darkness, 0..100 */
    public var tint:int;
    public var lights:Boolean;
    public var showroom:Boolean;
    public var environment:String;
    /** fitted accessories: id → true */
    public var accessories:Object;
    public var open:Object;

    public function Config() {
      reset();
    }

    public function reset():void {
      paint = PAINTS[0];
      metallic = false;
      rim = RIMS[0];
      wheels = "classic";
      bumper = "blade";
      height = 0;
      tint = 20;
      lights = false;
      showroom = false;
      environment = Environments.DEFAULT;
      open = {};
      accessories = {};
    }

    public function randomize():void {
      paint = any(PAINTS);
      metallic = Math.random() < 0.5;
      rim = any(RIMS);
      wheels = any(WHEELS);
      bumper = any(BUMPERS);
      height = int(Math.random() * 14) - 5;
      tint = int(Math.random() * 90);
      accessories = Accessories.random();
    }

    public function save():void {
      var so:SharedObject = stored();
      if (!so) return;
      so.data.setup = {paint: paint, metallic: metallic, rim: rim, wheels: wheels, bumper: bumper,
        height: height, tint: tint, lights: lights, showroom: showroom, open: open,
        environment: environment, accessories: accessories};
      // storage may be full or blocked: the game keeps working, it just doesn't remember
      try {
        so.flush();
      } catch (error:Error) {}
    }

    public function restore():void {
      var so:SharedObject = stored();
      var saved:Object = so ? so.data.setup : null;
      if (!saved) return;
      for (var key:String in saved) this[key] = saved[key];
    }

    private function stored():SharedObject {
      try {
        return SharedObject.getLocal("classic01-setup");
      } catch (error:Error) {}
      return null;
    }

    private function any(list:Array):* {
      return list[int(Math.random() * list.length)];
    }
  }
}
