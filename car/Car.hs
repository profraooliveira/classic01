package car {
  import htmlscript.scene3d.CarPaintMaterial;
  import htmlscript.scene3d.ChromeMaterial;
  import htmlscript.scene3d.ColorMaterial;
  import htmlscript.scene3d.EnvironmentMap;
  import htmlscript.scene3d.Geometry;
  import htmlscript.scene3d.GlassMaterial;
  import htmlscript.scene3d.Material;
  import htmlscript.scene3d.Mesh;
  import htmlscript.scene3d.Object3D;

  /** The loaded model plus everything that can be customised on it. */
  public class Car {
    private static const WHEEL_NODES:Array = ["wheel_front_left", "wheel_front_right", "wheel_rear_left", "wheel_rear_right"];
    private static const NAMES:Object = {
      body: "Body shell", hood_front: "Front hood", engine_lid: "Rear lid",
      door_left: "Left door", door_right: "Right door",
      glass_door_left: "Left door window", glass_door_right: "Right door window",
      glass_quarter_left: "Left quarter window", glass_quarter_right: "Right quarter window",
      glass_windshield: "Windshield", glass_rear: "Rear window",
      mirror_left: "Left mirror", mirror_right: "Right mirror",
      fender_front_left: "Front left fender", fender_front_right: "Front right fender",
      fender_rear_left: "Rear left fender", fender_rear_right: "Rear right fender",
      running_board_left: "Left running board", running_board_right: "Right running board",
      headlight_left: "Left headlight", headlight_right: "Right headlight",
      taillight_left: "Left tail light", taillight_right: "Right tail light",
      indicator_left: "Left indicator", indicator_right: "Right indicator",
      bumper_front: "Front bumper", bumper_rear: "Rear bumper",
      wheel_front_left: "Front left wheel", wheel_front_right: "Front right wheel",
      wheel_rear_left: "Rear left wheel", wheel_rear_right: "Rear right wheel",
      trim: "Chrome trim", trim_hood: "Hood trim", trim_engine_lid: "Rear lid trim",
      trim_door_left: "Left door trim", trim_door_right: "Right door trim",
      vents_body: "Air vents", interior: "Interior", chassis: "Chassis"
    };

    /**
     * Where the add-on files sit on this body: the tube bumper was modelled for an earlier shell, so it
     * is nudged (metres, car space). Accessory files are already seated on this one.
     */
    private static const FIT:Object = {
      tube_front: {y: -0.11, z: 0.2}, tube_rear: {y: -0.1, z: 0.02}
    };

    /** the fog lamps are modelled standing on the blade bumper; the tube one is this much taller */
    private static const TUBE_TOP:Number = 0.04;

    public var root:Object3D;
    private var env:EnvironmentMap;
    private var body:Object3D;
    private var bodyBase:Number;

    private var paint:CarPaintMaterial;
    private var rim:CarPaintMaterial;
    private var glass:GlassMaterial;
    private var chrome:ChromeMaterial;
    private var headLens:ColorMaterial;
    private var tailLens:ColorMaterial;
    private var amberLens:ColorMaterial;
    private var shared:Object = {};
    private var whiteRubber:ColorMaterial;
    /** one per tyre geometry, and the ring meshes of every corner and wheel style that wear them */
    private var walls:Array = [];
    private var rings:Array = [];

    /** wheel style → the four groups of meshes, one per wheel node */
    private var wheelSets:Object = {};
    private var fitment:Fitment = new Fitment();
    private var bumpers:Object = {};
    private var openings:Object = {};
    private var accessories:Object = {};
    private var fogBase:Number;

    private var marked:Array = [];
    private var originals:Array = [];

    public function Car(model:Object3D, environment:EnvironmentMap) {
      root = model;
      env = environment;
      createMaterials();
      body = root.findChild("suspension_body");
      bodyBase = body.y;
      paintNode(root, "");
      for each (var name:String in Config.OPENINGS) openings[name] = {node: root.findChild(name), angle: 0};
      bumpers["blade"] = [root.findChild("bumper_front"), root.findChild("bumper_rear")];
      var originals4:Array = [];
      for each (var wheelName:String in WHEEL_NODES) {
        var wheel:Object3D = root.findChild(wheelName);
        var holder:Object3D = new Object3D();
        while (wheel.numChildren) holder.addChild(wheel.getChildAt(0));
        wheel.addChild(holder);
        originals4.push(holder);
        fitment.addCorner(wheel, originals4.length % 2 == 1 ? 1 : -1);
        fitment.addWheel("classic", holder);
        addRing(holder, originals4.length % 2 == 1 ? 1 : -1);
      }
      wheelSets["classic"] = originals4;
      fitment.addShell(body);
    }

    /** The wheel values on the car and the rules that held any of them back. */
    public function get fitted():Object {
      return fitment.result;
    }

    /** 1 is the glass as it mirrors in the studio. */
    public function set glassShine(value:Number):void {
      glass.reflectivity = value;
      // the flat windscreen would turn white when the sun glints on it
      glass.specular = 0.9 * value;
    }

    /** Registers an alternative wheel: a left wheel modelled at the origin. */
    public function addWheelStyle(style:String, part:Object3D):void {
      paintNode(part, "wheel");
      var set:Array = [];
      for (var i:int = 0; i < WHEEL_NODES.length; i++) {
        var holder:Object3D = new Object3D();
        holder.addChild(part.findChild("wheel_" + style).clone());
        if (i % 2 == 1) holder.rotationY = 180;
        holder.visible = false;
        root.findChild(WHEEL_NODES[i]).addChild(holder);
        set.push(holder);
        fitment.addWheel(style, holder);
        // modelled as a left wheel; the right ones are turned round, ring and all
        addRing(holder, 1);
      }
      wheelSets[style] = set;
    }

    /** Hangs a whitewall ring, hidden, under each tyre mesh of one wheel. */
    private function addRing(holder:Object3D, side:int):void {
      var tyres:Array = [];
      var rims:Array = [];
      collect(holder, "", tyres, rims);
      var rimRadius:Number = 0;
      for each (var rim:Mesh in rims) {
        var positions:* = rim.geometry.positions;
        for (var i:int = 0; i < positions.length; i += 3) {
          rimRadius = Math.max(rimRadius, Math.sqrt(positions[i + 1] * positions[i + 1] + positions[i + 2] * positions[i + 2]));
        }
      }
      for each (var tyre:Mesh in tyres) {
        var ring:Mesh = new Mesh(wallOf(tyre.geometry, side, rimRadius).geometry, whiteRubber);
        ring.name = "whitewall";
        ring.visible = false;
        tyre.addChild(ring);
        rings.push(ring);
      }
    }

    private function collect(node:Object3D, part:String, tyres:Array, rims:Array):void {
      if (/_tire$/.test(node.name)) part = "tyre";
      else if (/_rim$/.test(node.name)) part = "rim";
      var mesh:Mesh = node as Mesh;
      if (mesh && part == "tyre") tyres.push(mesh);
      else if (mesh && part == "rim") rims.push(mesh);
      for (var i:int = 0; i < node.numChildren; i++) collect(node.getChildAt(i), part, tyres, rims);
    }

    private function wallOf(tyre:Geometry, side:int, rimRadius:Number):Whitewall {
      for each (var known:Whitewall in walls) {
        if (known.tyre == tyre) return known;
      }
      var wall:Whitewall = new Whitewall(tyre, side, rimRadius);
      walls.push(wall);
      return wall;
    }

    public function addBumper(style:String, part:Object3D):void {
      paintNode(part, "bumper");
      var list:Array = [part.findChild("bumper_front"), part.findChild("bumper_rear")];
      for each (var bumper:Object3D in list) {
        // the part file is in car space; the car's bumpers hang from the suspension
        bumper.y -= bodyBase;
        place(bumper, bumper.name == "bumper_front" ? style + "_front" : style + "_rear");
        bumper.visible = false;
        body.addChild(bumper);
      }
      bumpers[style] = list;
    }

    /** Bolts an accessory to the body; its file is modelled in car space, like the bumpers. */
    public function addAccessory(id:String, label:String, part:Object3D):void {
      // the fog lamps share the headlight switch
      paintNode(part, id == "acc_fog_lights" ? "headlight" : "accessory");
      var node:Object3D = part.findChild(id);
      node.y -= bodyBase;
      place(node, id);
      if (id == "acc_fog_lights") fogBase = node.y;
      node.visible = false;
      body.addChild(node);
      accessories[id] = node;
      NAMES[id] = label;
    }

    private function place(node:Object3D, key:String):void {
      var fit:Object = FIT[key];
      if (!fit) return;
      node.y += fit.y;
      node.z += fit.z;
    }

    public function apply(config:Config):void {
      clearMark();
      paint.color = config.paint;
      paint.metallic = config.metallic;
      rim.color = config.rim;
      var dark:Number = config.tint / 100;
      glass.alpha = 0.16 + 0.76 * dark;
      glass.color = mix(0x9fc4d4, 0x05080b, dark);
      headLens.color = config.lights ? 0xfff6d0 : 0xcfd6d8;
      headLens.emissive = config.lights ? 1.3 : 0;
      tailLens.emissive = config.lights ? 1.6 : 0;
      amberLens.emissive = config.lights ? 1.1 : 0;
      // the body rises with the hubs, so the tyres stay on the ground under the same arches
      body.y = bodyBase + config.height / 100 + fitment.apply(config);
      for (var style:String in wheelSets) {
        for each (var wheel:Object3D in wheelSets[style]) wheel.visible = style == config.wheels;
      }
      var fit:Object = fitment.result.applied;
      var rimScale:Number = fit.rimSize / Fitment.DEFAULTS.rimSize;
      var sidewall:Number = Fitment.sidewallRatio(fit.profile, fit.tyreWidth);
      for each (var wall:Whitewall in walls) wall.shape(rimScale, sidewall);
      for each (var ring:Mesh in rings) ring.visible = config.whitewall;
      for (var kind:String in bumpers) {
        for each (var bumper:Object3D in bumpers[kind]) bumper.visible = kind == config.bumper;
      }
      for (var id:String in accessories) accessories[id].visible = Boolean(config.accessories[id]);
      if (accessories.acc_fog_lights) accessories.acc_fog_lights.y = fogBase + (config.bumper == "tube" ? TUBE_TOP : 0);
    }

    /** Swaps what the paint, glass and chrome reflect. */
    public function setEnvironment(environment:EnvironmentMap):void {
      env = environment;
      paint.environmentMap = env;
      rim.environmentMap = env;
      glass.environmentMap = env;
      chrome.environmentMap = env;
    }

    /** Eases doors and lids towards their open or closed angle. */
    public function animate(config:Config):void {
      for (var name:String in openings) {
        var item:Object = openings[name];
        var goal:Number = config.open[name] ? 1 : 0;
        item.angle += (goal - item.angle) * 0.11;
        var node:Object3D = item.node;
        if (name == "door_left") node.rotationY = -58 * item.angle;
        else if (name == "door_right") node.rotationY = 58 * item.angle;
        else if (name == "hood_front") node.rotationX = -48 * item.angle;
        else node.rotationX = 48 * item.angle;
      }
    }

    /** Name of the closest known part that contains this mesh. */
    public function partOf(node:Object3D):String {
      while (node && !NAMES[node.name]) node = node.parent;
      return node ? node.name : null;
    }

    /** The door or lid this mesh belongs to, or null. */
    public function openingOf(node:Object3D):String {
      while (node) {
        if (Config.OPENINGS.indexOf(node.name) >= 0) return node.name;
        node = node.parent;
      }
      return null;
    }

    public function friendlyName(part:String):String {
      return NAMES[part];
    }

    public function mark(part:String):void {
      clearMark();
      var glow:ColorMaterial = new ColorMaterial(0xffa21f);
      glow.emissive = 0.35;
      glow.doubleSided = true;
      markNode(root.findChild(part), glow);
    }

    public function clearMark():void {
      for (var i:int = 0; i < marked.length; i++) marked[i].material = originals[i];
      marked = [];
      originals = [];
    }

    private function markNode(node:Object3D, glow:Material):void {
      if (!node.visible) return;
      var mesh:Mesh = node as Mesh;
      if (mesh) {
        marked.push(mesh);
        originals.push(mesh.material);
        mesh.material = glow;
      }
      for (var i:int = 0; i < node.numChildren; i++) markNode(node.getChildAt(i), glow);
    }

    private function createMaterials():void {
      paint = new CarPaintMaterial(0x1f6fa8);
      paint.environmentMap = env;
      paint.fresnel = 0.09;
      paint.reflectivity = 0.95;
      paint.doubleSided = true;

      rim = new CarPaintMaterial(0xdcd8c6);
      rim.environmentMap = env;
      rim.doubleSided = true;

      glass = new GlassMaterial();
      glass.environmentMap = env;
      glass.fresnel = 0.1;

      chrome = new ChromeMaterial(0xe6e9ee);
      chrome.environmentMap = env;
      chrome.doubleSided = true;

      headLens = lens(0xcfd6d8);
      tailLens = lens(0xa5100d);
      amberLens = lens(0xe0780c);

      shared["paint"] = paint;
      shared["rim_paint"] = rim;
      shared["glass"] = glass;
      shared["chrome"] = chrome;
      shared["light_clear"] = lens(0xc9d0d2);
      shared["light_red"] = tailLens;
      shared["light_amber"] = amberLens;
      shared["rubber"] = matte(0x18181a, 0.12);
      whiteRubber = matte(0xe8e4d8, 0.12);
      shared["underbody"] = matte(0x101012, 0.03);
      shared["interior_plastic"] = matte(0x2b2826, 0.15);
      shared["interior_fabric"] = matte(0x9a6a45, 0.03);
    }

    private function lens(color:uint):ColorMaterial {
      var out:ColorMaterial = new ColorMaterial(color);
      out.specular = 0.9;
      out.gloss = 90;
      out.doubleSided = true;
      return out;
    }

    private function matte(color:uint, shine:Number):ColorMaterial {
      var out:ColorMaterial = new ColorMaterial(color);
      out.specular = shine;
      out.gloss = 16;
      out.doubleSided = true;
      return out;
    }

    /** Swaps the glTF materials for ours, matching by material name. */
    private function paintNode(node:Object3D, part:String):void {
      if (node.name.indexOf("headlight") == 0) part = "headlight";
      var mesh:Mesh = node as Mesh;
      if (mesh) {
        var name:String = mesh.material.name;
        if (part == "headlight" && name == "light_clear") mesh.material = headLens;
        else if (shared[name]) mesh.material = shared[name];
      }
      for (var i:int = 0; i < node.numChildren; i++) paintNode(node.getChildAt(i), part);
    }

    private function mix(a:uint, b:uint, t:Number):uint {
      var out:uint = 0;
      for each (var shift:int in [16, 8, 0]) {
        var from:int = (a >> shift) & 255;
        var to:int = (b >> shift) & 255;
        out |= int(from + (to - from) * t) << shift;
      }
      return out;
    }
  }
}
