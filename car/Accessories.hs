package car {
  /** The add-ons listed in assets/parts/accessories.json and the rules between them. */
  public class Accessories {
    public static const CATALOG:String = "assets/parts/accessories.json";

    /** entries of the catalogue: id, file, label, requires, incompatible */
    public static var list:Array = [];

    public static function find(id:String):Object {
      for each (var item:Object in list) {
        if (item.id == id) return item;
      }
      return null;
    }

    /** Fits or removes an accessory, keeping `fitted` consistent with the catalogue. */
    public static function fit(fitted:Object, id:String, on:Boolean):void {
      var item:Object = find(id);
      if (!item) return;
      if (on == Boolean(fitted[id])) return;
      var other:Object;
      if (on) {
        fitted[id] = true;
        for each (var needed:String in item.requires) fit(fitted, needed, true);
        for each (other in list) {
          if (item.incompatible.indexOf(other.id) >= 0 || other.incompatible.indexOf(id) >= 0) fit(fitted, other.id, false);
        }
      } else {
        delete fitted[id];
        for each (other in list) {
          if (other.requires.indexOf(id) >= 0) fit(fitted, other.id, false);
        }
      }
    }

    /** A valid set from a saved one: unknown ids drop out, requirements are restored. */
    public static function clean(saved:Object):Object {
      var out:Object = {};
      for (var id:String in saved) {
        if (saved[id]) fit(out, id, true);
      }
      return out;
    }

    public static function random():Object {
      var out:Object = {};
      for each (var item:Object in list) {
        if (Math.random() < 0.3) fit(out, item.id, true);
      }
      return out;
    }
  }
}
