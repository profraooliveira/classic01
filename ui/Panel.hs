package ui {
  import htmlscript.events.Event;
  import htmlscript.events.MouseEvent;
  import htmlscript.html.Html;
  import htmlscript.html.HtmlButton;
  import htmlscript.html.HtmlInput;
  import htmlscript.html.HtmlObject;
  import htmlscript.html.HtmlSprite;
  import htmlscript.html.HtmlText;
  import car.Accessories;
  import car.Config;
  import car.Fitment;

  public class Panel extends HtmlSprite {
    public static var current:Panel;

    public var environments:HtmlSprite;
    public var capture:HtmlButton;
    public var paints:HtmlSprite;
    public var paintPicker:HtmlInput;
    public var finish:HtmlSprite;
    public var rims:HtmlSprite;
    public var wheels:HtmlSprite;
    public var bumpers:HtmlSprite;
    public var tyres:HtmlSprite;
    public var accessories:HtmlSprite;
    public var rimSize:HtmlInput;
    public var profile:HtmlInput;
    public var tyreWidth:HtmlInput;
    public var offset:HtmlInput;
    public var camber:HtmlInput;
    public var rideHeight:HtmlInput;
    public var tint:HtmlInput;
    public var toggles:HtmlSprite;
    public var openings:HtmlSprite;
    public var randomize:HtmlButton;
    public var reset:HtmlButton;
    public var partName:HtmlText;

    public function Panel() {
      addEventListener(Event.ADDED_TO_STAGE, onAdded);
    }

    private function onAdded(e:Event):void {
      current = this;
      swatches(paints, Config.PAINTS);
      swatches(rims, Config.RIMS);
      for each (var group:HtmlSprite in [environments, paints, finish, rims, wheels, tyres, bumpers, accessories, toggles, openings]) {
        group.addEventListener(MouseEvent.CLICK, onChoice);
      }
      paintPicker.addEventListener("input", onSlide);
      for each (var slider:HtmlInput in fitmentSliders()) {
        var key:String = slider.getAttribute("id");
        slider.setAttribute("min", String(Fitment.LIMITS[key][0]));
        slider.setAttribute("max", String(Fitment.LIMITS[key][1]));
        slider.addEventListener("input", onSlide);
      }
      for (var name:String in Config.RANGES) {
        var limited:HtmlInput = name == "height" ? rideHeight : tint;
        limited.setAttribute("min", String(Config.RANGES[name][0]));
        limited.setAttribute("max", String(Config.RANGES[name][1]));
      }
      rideHeight.addEventListener("input", onSlide);
      tint.addEventListener("input", onSlide);
      capture.addEventListener(MouseEvent.CLICK, onCapture);
      randomize.addEventListener(MouseEvent.CLICK, onRandomize);
      reset.addEventListener(MouseEvent.CLICK, onReset);
      if (Main.current && Main.current.ready) Main.current.refresh();
    }

    public function showPart(name:String):void {
      partName.text = name;
    }

    /** One switch per catalogue entry, created once the catalogue is in. */
    private function listAccessories():void {
      if (Html.all("#accessories button").length) return;
      for each (var item:Object in Accessories.list) {
        var button:HtmlButton = Html.create("button", {type: "button"}) as HtmlButton;
        button.setAttribute("data-value", item.id);
        button.text = item.label;
        accessories.addChild(button);
      }
    }

    public function loading(id:String, busy:Boolean):void {
      for each (var item:HtmlObject in Html.all("#accessories button")) {
        if (item.getAttribute("data-value") == id) item.toggleClass("busy", busy);
      }
    }

    /** Marks the environment tile that is still downloading ("" for none). */
    public function busy(id:String):void {
      for each (var item:HtmlObject in Html.all("#environments button")) {
        item.toggleClass("busy", item.getAttribute("data-value") == id);
      }
    }

    /** Reflects the configuration in the controls. */
    public function sync(config:Config, fitted:Object):void {
      removeClass("loading");
      paintPicker.value = hex(config.paint);
      rideHeight.value = String(config.height);
      for each (var slider:HtmlInput in fitmentSliders()) {
        var key:String = slider.getAttribute("id");
        slider.value = String(config[key]);
        Html.all("#" + key + "Value")[0].text = fitmentLabel(config[key], key, fitted.limited);
      }
      tint.value = String(config.tint);
      press(environments, config.environment);
      listAccessories();
      for each (var accessory:HtmlObject in Html.all("#accessories button")) {
        var on:Boolean = Boolean(config.accessories[accessory.getAttribute("data-value")]);
        accessory.toggleClass("on", on);
        accessory.setAttribute("aria-pressed", String(on));
      }
      press(paints, String(config.paint));
      press(rims, String(config.rim));
      press(finish, config.metallic ? "metallic" : "solid");
      press(wheels, config.wheels);
      press(bumpers, config.bumper);
      var item:HtmlObject;
      for each (item in Html.all("#toggles button")) {
        item.toggleClass("on", config[item.getAttribute("data-value")]);
      }
      for each (item in Html.all("#tyres button")) {
        var fittedOn:Boolean = config[item.getAttribute("data-value")];
        item.toggleClass("on", fittedOn);
        item.setAttribute("aria-pressed", String(fittedOn));
      }
      for each (item in Html.all("#openings button")) {
        item.toggleClass("on", Boolean(config.open[item.getAttribute("data-value")]));
      }
    }

    private function press(group:HtmlSprite, value:String):void {
      for each (var item:HtmlObject in Html.all("#" + group.getAttribute("id") + " button")) {
        item.toggleClass("on", item.getAttribute("data-value") == value);
      }
    }

    private function swatches(group:HtmlSprite, colors:Array):void {
      for each (var color:uint in colors) {
        var button:HtmlButton = Html.create("button", {type: "button"}) as HtmlButton;
        button.setAttribute("data-value", String(color));
        button.setAttribute("title", hex(color));
        button.setAttribute("style", "background:" + hex(color));
        group.addChild(button);
      }
    }

    private function hex(color:uint):String {
      return "#" + ("000000" + color.toString(16)).substr(-6);
    }

    private function onChoice(e:MouseEvent):void {
      var value:String = (e.target as HtmlObject).getAttribute("data-value");
      var main:Main = Main.current;
      if (!value || !main || !main.ready) return;
      var group:Object = e.currentTarget;
      if (group == openings) {
        main.toggleOpening(value);
        return;
      }
      if (group == accessories) {
        main.toggleAccessory(value);
        return;
      }
      var config:Config = main.config;
      if (group == environments) config.environment = value;
      else if (group == paints) config.paint = uint(value);
      else if (group == finish) config.metallic = value == "metallic";
      else if (group == rims) config.rim = uint(value);
      else if (group == wheels) config.wheels = value;
      else if (group == bumpers) config.bumper = value;
      else config[value] = !config[value];
      main.refresh();
    }

    private function onSlide(e:Event):void {
      var main:Main = Main.current;
      if (!main || !main.ready) return;
      var input:Object = e.currentTarget;
      if (input == paintPicker) main.config.paint = parseInt(paintPicker.value.substr(1), 16);
      else if (input == rideHeight) main.config.height = int(rideHeight.value);
      else if (input == tint) main.config.tint = int(tint.value);
      else main.config[input.getAttribute("id")] = int(input.value);
      main.refresh();
    }

    /** The chosen value and, when a rule holds it back, the one on the car. */
    private function fitmentLabel(chosen:int, field:String, limited:Array):String {
      for each (var item:Object in limited) {
        if (item.field == field) return Math.round(item.applied * 10) / 10 + " (asked " + chosen + ")";
      }
      return String(chosen);
    }

    private function fitmentSliders():Array {
      return [rimSize, profile, tyreWidth, offset, camber];
    }

    private function onCapture(e:MouseEvent):void {
      if (Main.current) Main.current.capture();
    }

    private function onRandomize(e:MouseEvent):void {
      if (Main.current && Main.current.ready) Main.current.randomize();
    }

    private function onReset(e:MouseEvent):void {
      if (Main.current && Main.current.ready) Main.current.reset();
    }
  }
}
