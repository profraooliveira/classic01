package {
  import htmlscript.display.Sprite;
  import htmlscript.display.StageAlign;
  import htmlscript.display.StageScaleMode;
  import htmlscript.events.Event;
  import htmlscript.events.IOErrorEvent;
  import htmlscript.geom.Vector3D;
  import htmlscript.net.URLLoader;
  import htmlscript.net.URLRequest;
  import htmlscript.scene3d.ColorMaterial;
  import htmlscript.scene3d.EnvironmentMap;
  import htmlscript.scene3d.GLTFLoader;
  import htmlscript.scene3d.Mesh;
  import htmlscript.scene3d.MouseEvent3D;
  import htmlscript.scene3d.Object3D;
  import htmlscript.scene3d.OrbitController;
  import htmlscript.scene3d.SkyBox;
  import htmlscript.scene3d.View3D;
  import car.Accessories;
  import car.Car;
  import car.Config;
  import car.Environments;
  import car.Snapshot;
  import car.Studio;
  import ui.Panel;

  public class Main extends Sprite {
    public static var current:Main;
    private static const MODELS:Object = {
      classic: "assets/classic01.glb", steel: "assets/parts/wheel_steel.glb", spoke: "assets/parts/wheel_spoke.glb",
      dish: "assets/parts/wheel_dish.glb", tube: "assets/parts/bumper_tube.glb"
    };

    public var config:Config = new Config();
    /** rendered frames, read by the capture tool to measure FPS */
    public var frames:int;
    public var ready:Boolean;

    private var view:View3D;
    private var orbit:OrbitController;
    private var turntable:Object3D;
    private var car:Car;
    private var environments:Environments = new Environments();
    private var floor:ColorMaterial;
    private var initialMap:EnvironmentMap;
    /** environment on screen, and the one being fetched */
    private var shown:String = "";
    private var wanted:String = "";
    private var models:Object = {};
    private var pending:int;
    private var markTime:int;
    /** accessory files already asked for */
    private var requested:Object = {};

    public function Main() {
      current = this;
      // the canvas fills its column and the 3D view follows its size
      stage.scaleMode = StageScaleMode.NO_SCALE;
      stage.align = StageAlign.TOP_LEFT;
      config.restore();
      view = new View3D();
      view.backgroundColor = 0x14171d;
      // neutral dark sky until the chosen environment arrives
      view.scene.skyBox = new SkyBox(EnvironmentMap.gradient(0x0c0e13, 0x4a5160, 0x15171c, 128));
      view.camera.fieldOfView = 32;
      addChild(view);

      turntable = view.scene.addChild(new Object3D());
      floor = Studio.build(turntable);

      view.camera.x = 4.6;
      view.camera.y = 2.7;
      view.camera.z = 6.4;
      orbit = new OrbitController(view.camera, new Vector3D(0, 0.68, 0));
      orbit.minTiltAngle = 2;
      orbit.maxTiltAngle = 70;
      orbit.minDistance = 4.2;
      orbit.maxDistance = 16;
      orbit.distance = stage.stageWidth < stage.stageHeight * 1.2 ? 11.5 : 8.8;
      orbit.attach(stage);

      loadAssets();
    }

    private function loadAssets():void {
      for (var id:String in MODELS) loadModel(id);
      loadCatalog();
      // after the models: a painted sky is ready at once and must not count as the whole load
      loadFirstEnvironment(Environments.has(config.environment) ? config.environment : Environments.DEFAULT);
    }

    private function loadFirstEnvironment(id:String):void {
      pending++;
      environments.load(id, function(map:EnvironmentMap):void {
        if (!map) {
          // the painted studio needs no download
          loadFirstEnvironment("white_studio");
          pending--;
          return;
        }
        config.environment = id;
        initialMap = map;
        showEnvironment(id, map);
        loaded();
      });
    }

    private function showEnvironment(id:String, map:EnvironmentMap):void {
      var look:Object = Environments.settings(id);
      shown = id;
      wanted = id;
      view.scene.skyBox.environmentMap = map;
      view.scene.skyBox.color = look.backdrop;
      view.scene.light.direction = new Vector3D(look.x, look.y, look.z);
      view.scene.light.color = look.light;
      view.scene.light.intensity = look.intensity;
      view.scene.light.ambient = look.ambient;
      view.scene.light.ambientColor = look.fill;
      floor.color = look.floor;
      floor.specular = look.shine;
      if (car) car.setEnvironment(map);
      document.body.setAttribute("data-tone", look.tone);
    }

    /** Fetches the configured environment; the current one stays on screen meanwhile. */
    private function updateEnvironment():void {
      var id:String = config.environment;
      if (id == wanted) return;
      wanted = id;
      if (Panel.current) Panel.current.busy(id == shown ? "" : id);
      if (id == shown) return;
      environments.load(id, function(map:EnvironmentMap):void {
        if (wanted != id) return;
        if (Panel.current) Panel.current.busy("");
        if (map) {
          showEnvironment(id, map);
          return;
        }
        config.environment = shown;
        wanted = shown;
        refresh();
        notify("Couldn't load that environment. Try again.");
      });
    }

    public function capture():void {
      if (!ready) return;
      car.clearMark();
      notify("");
      Snapshot.take(view, notify);
    }

    /** Short message over the view; also clears a part highlight after a while. */
    private function notify(message:String):void {
      markTime = message ? 150 : 0;
      if (Panel.current) Panel.current.showPart(message);
    }

    private function loadModel(id:String):void {
      var loader:GLTFLoader = new GLTFLoader();
      pending++;
      loader.addEventListener(Event.COMPLETE, function(e:Event):void {
        models[id] = loader.content;
        loaded();
      });
      loader.addEventListener(IOErrorEvent.IO_ERROR, onError);
      loader.load(MODELS[id]);
    }

    private function loadCatalog():void {
      var loader:URLLoader = new URLLoader();
      pending++;
      loader.addEventListener(Event.COMPLETE, function(e:Event):void {
        Accessories.list = JSON.parse(String(loader.data)) as Array;
        loaded();
      });
      loader.addEventListener(IOErrorEvent.IO_ERROR, onError);
      loader.load(new URLRequest(Accessories.CATALOG));
    }

    /** Downloads each fitted accessory the first time it is needed. */
    private function loadAccessories():void {
      for (var id:String in config.accessories) {
        if (!requested[id]) loadAccessory(Accessories.find(id));
      }
    }

    private function loadAccessory(item:Object):void {
      var loader:GLTFLoader = new GLTFLoader();
      requested[item.id] = true;
      if (Panel.current) Panel.current.loading(item.id, true);
      loader.addEventListener(Event.COMPLETE, function(e:Event):void {
        car.addAccessory(item.id, item.label, loader.content);
        if (Panel.current) Panel.current.loading(item.id, false);
        refresh();
      });
      loader.addEventListener(IOErrorEvent.IO_ERROR, function(e:IOErrorEvent):void {
        // forget the request so the switch can try again
        delete requested[item.id];
        if (Panel.current) Panel.current.loading(item.id, false);
        Accessories.fit(config.accessories, item.id, false);
        refresh();
        notify("Couldn't load " + item.label.toLowerCase() + ". Try again.");
      });
      loader.load("assets/parts/" + item.file);
    }

    public function toggleAccessory(id:String):void {
      Accessories.fit(config.accessories, id, !config.accessories[id]);
      refresh();
    }

    /** The car can't be built without these files: say so instead of loading forever. */
    private function onError(e:IOErrorEvent):void {
      document.getElementById("partName").textContent = "Couldn't load the car. Reload the page to try again.";
      throw new Error(e.text);
    }

    private function loaded():void {
      if (--pending > 0) return;
      car = new Car(models.classic, initialMap);
      for each (var style:String in ["steel", "spoke", "dish"]) car.addWheelStyle(style, models[style]);
      car.addBumper("tube", models.tube);
      turntable.addChild(car.root);
      car.root.addEventListener(MouseEvent3D.CLICK, onPart);
      addEventListener(Event.ENTER_FRAME, onFrame);
      ready = true;
      refresh();
    }

    /** Applies the configuration to the scene and the panel, and saves it. */
    public function refresh():void {
      if (!ready) return;
      if (!Environments.has(config.environment)) config.environment = Environments.DEFAULT;
      config.accessories = Accessories.clean(config.accessories);
      updateEnvironment();
      loadAccessories();
      // apply() drops the part highlight, so its label goes with it
      if (markTime > 0) notify("");
      car.apply(config);
      config.save();
      if (Panel.current) Panel.current.sync(config);
    }

    public function reset():void {
      config.reset();
      turntable.rotationY = 0;
      if (Panel.current) Panel.current.showPart("");
      refresh();
    }

    public function randomize():void {
      config.randomize();
      refresh();
    }

    public function toggleOpening(name:String):void {
      config.open[name] = !config.open[name];
      refresh();
    }

    private function onPart(e:MouseEvent3D):void {
      var mesh:Mesh = e.target as Mesh;
      car.clearMark();
      var opening:String = car.openingOf(mesh);
      var part:String = car.partOf(mesh);
      if (opening) toggleOpening(opening);
      if (!part) return;
      car.mark(part);
      markTime = 150;
      if (Panel.current) Panel.current.showPart(car.friendlyName(part));
    }

    private function onFrame(e:Event):void {
      frames++;
      car.animate(config);
      if (config.showroom) turntable.rotationY += 0.25;
      if (markTime > 0 && --markTime == 0) {
        car.clearMark();
        if (Panel.current) Panel.current.showPart("");
      }
    }
  }
}
