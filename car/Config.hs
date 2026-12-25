package car {
  import htmlscript.net.SharedObject;

  /** The whole look of the car; persisted in a SharedObject. */
  public class Config {
    public static const OPENINGS:Array = ["door_left", "door_right", "hood_front", "engine_lid"];
    public static const PAINTS:Array = [0x1f6fa8, 0xb3151c, 0xe2641f, 0xe9b51f, 0x2f7d46, 0x17968f,
      0x14264f, 0x6b2d7b, 0xd96b8c, 0xefe7d3, 0x8b9096, 0x111214];
    public static const RIMS:Array = [0xdcd8c6, 0xf4f4f4, 0x1b1c1f, 0xc9a227, 0xb3151c, 0x7f8790];
    public static const WHEELS:Array = ["classic", "steel", "spoke", "dish", "five", "wire", "slot", "smooth"];
    public static const BUMPERS:Array = ["blade", "tube"];
    /** [min, max] of the sliders that are not wheel fitment (those are in Fitment.LIMITS) */
    public static const RANGES:Object = {height: [-5, 8], tint: [0, 100]};

    public var paint:uint;
    public var metallic:Boolean;
    public var rim:uint;
    public var wheels:String;
    /** wheel fitment, ranges in Fitment.LIMITS: inches, % of width, mm, mm, degrees */
    public var rimSize:int;
    public var profile:int;
    public var tyreWidth:int;
    public var offset:int;
    public var camber:int;
    /** light ring on the tyre flanks, with any wheel style */
    public var whitewall:Boolean;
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
      for (var key:String in Fitment.DEFAULTS) this[key] = Fitment.DEFAULTS[key];
      whitewall = false;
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
      rimSize = between("rimSize", 1);
      profile = between("profile", 5);
      tyreWidth = between("tyreWidth", 10);
      offset = between("offset", 5);
      camber = between("camber", 1);
      whitewall = Math.random() < 0.3;
      bumper = any(BUMPERS);
      height = int(Math.random() * 14) - 5;
      tint = int(Math.random() * 90);
      accessories = Accessories.random();
    }

    public function save():void {
      var so:SharedObject = stored();
      if (!so) return;
      so.data.setup = {paint: paint, metallic: metallic, rim: rim, wheels: wheels, bumper: bumper,
        rimSize: rimSize, profile: profile, tyreWidth: tyreWidth, offset: offset, camber: camber,
        height: height, tint: tint, whitewall: whitewall, lights: lights, showroom: showroom, open: open,
        environment: environment, accessories: accessories};
      // storage may be full or blocked: the game keeps working, it just doesn't remember
      try {
        so.flush();
      } catch (error:Error) {}
    }

    /** Anything can be in storage: a value that cannot be used leaves the default. */
    public function restore():void {
      var so:SharedObject = stored();
      var saved:Object = so && so.data ? so.data.setup : null;
      if (!saved) return;
      paint = number(saved.paint, paint);
      rim = number(saved.rim, rim);
      wheels = oneOf(saved.wheels, WHEELS, wheels);
      bumper = oneOf(saved.bumper, BUMPERS, bumper);
      for (var key:String in Fitment.DEFAULTS) this[key] = Fitment.withinRange(key, number(saved[key], this[key]));
      height = inRange("height", number(saved.height, height));
      tint = inRange("tint", number(saved.tint, tint));
      metallic = flag(saved.metallic, metallic);
      whitewall = flag(saved.whitewall, whitewall);
      lights = flag(saved.lights, lights);
      showroom = flag(saved.showroom, showroom);
      if (typeof saved.environment == "string") environment = saved.environment;
      if (saved.open && typeof saved.open == "object") open = saved.open;
      if (saved.accessories && typeof saved.accessories == "object") accessories = saved.accessories;
    }

    private function number(value:*, fallback:Number):Number {
      return typeof value == "number" && isFinite(value) ? value : fallback;
    }

    private function flag(value:*, fallback:Boolean):Boolean {
      return typeof value == "boolean" ? value : fallback;
    }

    private function oneOf(value:*, list:Array, fallback:String):String {
      return list.indexOf(value) >= 0 ? value : fallback;
    }

    private function inRange(field:String, value:Number):Number {
      return Math.max(RANGES[field][0], Math.min(RANGES[field][1], value));
    }

    private function stored():SharedObject {
      try {
        return SharedObject.getLocal("classic01-setup");
      } catch (error:Error) {}
      return null;
    }

    private function between(key:String, step:int):int {
      var range:Array = Fitment.LIMITS[key];
      return range[0] + step * int(Math.random() * ((range[1] - range[0]) / step + 1));
    }

    private function any(list:Array):* {
      return list[int(Math.random() * list.length)];
    }
  }
}
