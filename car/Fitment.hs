package car {
  import htmlscript.geom.Vector3D;
  import htmlscript.scene3d.Geometry;
  import htmlscript.scene3d.Mesh;
  import htmlscript.scene3d.Object3D;

  /**
   * Wheel and tyre sizing: rim diameter, tyre profile and width, offset and camber.
   * Rim and hubcap scale about the hub; the tyre is re-shaped so its inner edge follows the rim
   * and its sidewall follows profile × width; the car rides higher or lower so the tyre stays on
   * the ground. The default values leave every mesh exactly as modelled.
   *
   * The configuration is the user's request and is never changed: `validate` returns the values
   * applied to the meshes and the rules that held any of them back.
   *
   * When a request would cut the fender, the car takes the cut-free combination of profile, offset
   * and camber closest to what was asked: the smallest sum of squared deviations, each as a fraction
   * of its slider range. Rim and width are never changed. Because that set does not depend on the
   * request, asking more of a value never applies less of it.
   */
  public class Fitment {
    /** the values the wheels are modelled at */
    public static const DEFAULTS:Object = {rimSize: 15, profile: 80, tyreWidth: 165, offset: 0, camber: 0};
    /** [min, max] of each control */
    public static const LIMITS:Object = {
      rimSize: [14, 17], profile: [45, 80], tyreWidth: [145, 225], offset: [-30, 30], camber: [-6, 2]
    };

    /** safety margin: the tyre is kept this far from the body samples, in any direction: 3 mm */
    private static const FENDER_GAP:Number = 0.003;
    /** spacing of the body samples and width of the tyre section bins, metres */
    private static const SAMPLE:Number = 0.007;
    private static const BIN:Number = 0.0005;
    /** the offsets (mm), cambers (degrees) and profiles that can be applied are multiples of these */
    private static const OFFSET_STEP:Number = 1;
    private static const CAMBER_STEP:Number = 1;
    private static const PROFILES_PER_POINT:int = 10;
    private static const FIELDS:Array = ["rimSize", "profile", "tyreWidth", "offset", "camber"];

    /** last validation: {applied: the five values on the car, limited: [{rule, field, requested, applied}]} */
    public var result:Object = {applied: DEFAULTS, limited: []};
    /** body surface around each wheel: x,y,z triples relative to the hub as modelled */
    private var shell:Array = [];
    private var solved:Object = {};

    // ---- domain rules: pure functions of plain values, no scene, panel or DOM ----

    /** Rule: every value stays inside its range. */
    public static function withinRange(field:String, value:Number):Number {
      return Math.max(LIMITS[field][0], Math.min(LIMITS[field][1], value));
    }

    /** Sidewall height of this profile and width, relative to the modelled tyre. */
    public static function sidewallRatio(profile:Number, tyreWidth:Number):Number {
      return (profile * tyreWidth) / (DEFAULTS.profile * DEFAULTS.tyreWidth);
    }

    /**
     * The largest sidewall, up to `most`, that keeps FENDER_GAP from the body at this offset and
     * camber. `wheel` is {sides, shell, section, inner}: +1/-1 per hub, body points around each hub,
     * largest tyre radius by distance from the middle plane (one value per BIN) and the radius of the
     * tyre's inner edge. `choice` gives rimSize, tyreWidth and rideHeight (cm).
     */
    public static function largestClearingSidewall(wheel:Object, choice:Object, offset:Number,
        camber:Number, most:Number):Number {
      var bins:Array = wheel.section;
      var rimScale:Number = choice.rimSize / DEFAULTS.rimSize;
      var width:Number = choice.tyreWidth / DEFAULTS.tyreWidth;
      var inner:Number = wheel.inner * rimScale;
      // the section grown by FENDER_GAP all round (a disc, so the gap is the same on the shoulder)
      var bin0:Number = BIN * width;
      var reach:int = int(FENDER_GAP / bin0) + 1;
      var rounds:Array = [];
      for (var d:int = 0; d <= reach; d++) {
        var apart:Number = Math.max(0, d - 1) * bin0;
        rounds.push(apart > FENDER_GAP ? -1 : Math.sqrt(FENDER_GAP * FENDER_GAP - apart * apart));
      }
      var limits:Array = [];
      var largest:Number = 0;
      for (var b:int = 0; b < bins.length + reach; b++) {
        var grown:Number = 0;
        for (var n:int = Math.max(0, b - reach); n <= b + reach && n < bins.length; n++) {
          var round:Number = rounds[Math.abs(b - n)];
          if (round >= 0) grown = Math.max(grown, inner + (bins[n] - wheel.inner) * most + round);
        }
        limits.push(grown * grown);
        largest = Math.max(largest, grown * grown);
      }
      var smallest:Number = Math.pow(inner + 0.02, 2);
      var rise:Number = choice.rideHeight / 100;
      var sidewall:Number = most;
      for (var w:int = 0; w < wheel.sides.length; w++) {
        var side:int = wheel.sides[w];
        var angle:Number = side * camber * Math.PI / 180;
        var cos:Number = Math.cos(angle);
        var sin:Number = Math.sin(angle);
        var shift:Number = side * offset / 1000;
        var points:Array = wheel.shell[w];
        for (var i:int = 0; i < points.length; i += 3) {
          var px:Number = points[i] - shift;
          var py:Number = points[i + 1] + rise;
          var z:Number = points[i + 2];
          var y:Number = sin * px + cos * py;
          var radial:Number = y * y + z * z;
          if (radial > largest || radial < smallest) continue;
          var bin:int = int(Math.abs(cos * px - sin * py) / width / BIN);
          if (bin >= limits.length || radial >= limits[bin]) continue;
          // this point is inside the biggest tyre: how tall may the sidewall be before reaching it
          var distance:Number = Math.sqrt(radial);
          for (var k:int = Math.max(0, bin - reach); k <= bin + reach && k < bins.length; k++) {
            var near:Number = rounds[Math.abs(bin - k)];
            var height:Number = bins[k] - wheel.inner;
            if (near >= 0 && height > 0) sidewall = Math.min(sidewall, (distance - inner - near) / height);
          }
        }
      }
      return sidewall;
    }

    /** Whether a tyre of this sidewall would come within FENDER_GAP of the body. */
    public static function tyreTouchesBody(wheel:Object, choice:Object, sidewall:Number,
        offset:Number, camber:Number):Boolean {
      // the modelled wheel is always shown as it is
      if (isModelledPlace(choice, offset, camber) && sidewall <= 1) return false;
      return largestClearingSidewall(wheel, choice, offset, camber, sidewall) < sidewall;
    }

    private static function isModelledPlace(choice:Object, offset:Number, camber:Number):Boolean {
      return choice.rimSize == DEFAULTS.rimSize && choice.tyreWidth == DEFAULTS.tyreWidth &&
        offset == 0 && camber == 0;
    }

    /**
     * The largest profile that clears at this offset and camber, in tenths of a point. It depends on
     * the wheel and not on what was asked, so it is remembered with the wheel.
     */
    public static function largestClearingProfile(wheel:Object, choice:Object, offset:Number,
        camber:Number):Number {
      if (!wheel.found) wheel.found = {};
      var key:String = choice.rimSize + " " + choice.tyreWidth + " " + choice.rideHeight + " " + offset + " " + camber;
      var profile:* = wheel.found[key];
      if (profile === undefined) {
        var top:Number = LIMITS.profile[1];
        var most:Number = sidewallRatio(top, choice.tyreWidth);
        var sidewall:Number = largestClearingSidewall(wheel, choice, offset, camber, most);
        if (isModelledPlace(choice, offset, camber)) sidewall = Math.max(sidewall, Math.min(most, 1));
        profile = Math.floor(top * (sidewall / most) * PROFILES_PER_POINT + 0.000001) / PROFILES_PER_POINT;
        wheel.found[key] = profile;
      }
      return profile;
    }

    /** How far a combination is from the asked one in one value, as a fraction of its range, squared. */
    public static function deviation(field:String, asked:Number, value:Number):Number {
      var part:Number = (value - asked) / (LIMITS[field][1] - LIMITS[field][0]);
      return part * part;
    }

    /** The multiples of `step` inside the range of `field`, nearest to `value` first. */
    private static function nearestFirst(field:String, value:Number, step:Number):Array {
      var list:Array = [value];
      for (var v:Number = LIMITS[field][0]; v <= LIMITS[field][1]; v += step) {
        if (v != value) list.push(v);
      }
      list.sort(function(a:Number, b:Number):Number {
        return Math.abs(a - value) - Math.abs(b - value) || a - b;
      });
      return list;
    }

    /**
     * Rule: the tyre never cuts the fender. Returns {profile, offset, camber}: the asked values when
     * they clear, else the clearing combination with the smallest summed deviation from them.
     */
    public static function closestClearing(wheel:Object, choice:Object, asked:Object):Object {
      var offsets:Array = nearestFirst("offset", asked.offset, OFFSET_STEP);
      var cambers:Array = nearestFirst("camber", asked.camber, CAMBER_STEP);
      // first among the profiles on offer; only if none of them clears anywhere, among lower ones
      for each (var floor:Number in [LIMITS.profile[0], 0]) {
        var best:Object = null;
        var cost:Number = Infinity;
        for each (var offset:Number in offsets) {
          var across:Number = deviation("offset", asked.offset, offset);
          if (across >= cost) break;
          for each (var camber:Number in cambers) {
            var placed:Number = across + deviation("camber", asked.camber, camber);
            if (placed >= cost) break;
            var profile:Number = Math.min(asked.profile, largestClearingProfile(wheel, choice, offset, camber));
            if (profile < floor) continue;
            var total:Number = placed + deviation("profile", asked.profile, profile);
            if (total < cost) {
              cost = total;
              best = {profile: profile, offset: offset, camber: camber};
            }
          }
        }
        if (best) return best;
      }
      return {profile: 0, offset: asked.offset, camber: asked.camber};
    }

    /**
     * Applies the rules to what the user asked for, which is read and never changed.
     * Returns {applied, limited}: the values for the car and which rule held each one back.
     */
    public static function validate(request:Object, wheel:Object):Object {
      var applied:Object = {};
      var limited:Array = [];
      for each (var field:String in FIELDS) {
        applied[field] = withinRange(field, request[field]);
        if (applied[field] != request[field]) {
          limited.push({rule: field + " range", field: field, requested: request[field], applied: applied[field]});
        }
      }
      var choice:Object = {rimSize: applied.rimSize, tyreWidth: applied.tyreWidth, rideHeight: request.height};
      var held:Object = closestClearing(wheel, choice, applied);
      for (var name:String in held) {
        if (held[name] == applied[name]) continue;
        limited.push({rule: "tyre clears the fender", field: name, requested: request[name], applied: held[name]});
        applied[name] = held[name];
      }
      return {applied: applied, limited: limited};
    }

    // ---- scene: samples the car and moves the meshes ----

    private var nodes:Array = [];
    /** one entry per tyre geometry (the alternative wheels share theirs between the four corners) */
    private var tyres:Array = [];
    /** wheel style → {rims, tyres, section} */
    private var styles:Object = {};

    /** `wheel` is one of the four wheel nodes, sitting on its hub as modelled. */
    public function addCorner(wheel:Object3D, side:int):void {
      nodes.push({node: wheel, side: side, x: wheel.x, y: wheel.y});
    }

    /** Registers the meshes of one corner of a wheel style. */
    public function addWheel(style:String, holder:Object3D):void {
      if (!styles[style]) styles[style] = {rims: [], tyres: [], section: null};
      collect(holder, style, false);
    }

    private function collect(node:Object3D, style:String, isTyre:Boolean):void {
      if (/_tire$/.test(node.name)) isTyre = true;
      else if (/_(rim|hubcap)$/.test(node.name)) styles[style].rims.push(node);
      var mesh:Mesh = node as Mesh;
      if (mesh && isTyre) {
        var entry:Object = register(mesh.geometry);
        if (styles[style].tyres.indexOf(entry) < 0) styles[style].tyres.push(entry);
      }
      for (var i:int = 0; i < node.numChildren; i++) collect(node.getChildAt(i), style, isTyre);
    }

    private function register(geometry:Geometry):Object {
      for each (var known:Object in tyres) {
        if (known.geometry == geometry) return known;
      }
      var base:* = geometry.positions.slice();
      var inner:Number = 9;
      var outer:Number = 0;
      for (var i:int = 0; i < base.length; i += 3) {
        var r:Number = Math.sqrt(base[i + 1] * base[i + 1] + base[i + 2] * base[i + 2]);
        inner = Math.min(inner, r);
        outer = Math.max(outer, r);
      }
      var entry:Object = {geometry: geometry, base: base, inner: inner, outer: outer, key: ""};
      tyres.push(entry);
      return entry;
    }

    /**
     * Samples the body around the four hubs; call once, after the corners, with everything as
     * modelled and closed.
     */
    public function addShell(body:Object3D):void {
      for each (var corner:Object in nodes) {
        var hub:Vector3D = corner.node.sceneTransform.transformVector(new Vector3D(0, 0, 0, 1));
        var points:Array = [];
        sample(body, hub, points, {});
        shell.push(points);
      }
    }

    private function sample(node:Object3D, hub:Vector3D, points:Array, seen:Object):void {
      var mesh:Mesh = node as Mesh;
      if (mesh) {
        var matrix:* = node.sceneTransform;
        var positions:* = mesh.geometry.positions;
        var world:Array = [];
        for (var i:int = 0; i < positions.length; i += 3) {
          var v:Vector3D = matrix.transformVector(new Vector3D(positions[i], positions[i + 1], positions[i + 2], 1));
          world.push([v.x - hub.x, v.y - hub.y, v.z - hub.z]);
        }
        var indices:* = mesh.geometry.indices;
        for (var t:int = 0; t < indices.length; t += 3) {
          fill(world[indices[t]], world[indices[t + 1]], world[indices[t + 2]], points, seen);
        }
      }
      for (var c:int = 0; c < node.numChildren; c++) sample(node.getChildAt(c), hub, points, seen);
    }

    /** Points over one triangle, kept only where a wheel can reach, one per small cell. */
    private function fill(a:Array, b:Array, c:Array, points:Array, seen:Object):void {
      for (var k:int = 0; k < 3; k++) {
        var reach:Number = k == 0 ? 0.24 : 0.5;
        if (Math.min(a[k], b[k], c[k]) > reach || Math.max(a[k], b[k], c[k]) < -reach) return;
      }
      var longest:Number = Math.max(distance(a, b), distance(b, c), distance(c, a));
      var n:int = Math.max(1, Math.ceil(longest / SAMPLE));
      for (var i:int = 0; i <= n; i++) {
        for (var j:int = 0; j <= n - i; j++) {
          var x:Number = a[0] + ((b[0] - a[0]) * i + (c[0] - a[0]) * j) / n;
          var y:Number = a[1] + ((b[1] - a[1]) * i + (c[1] - a[1]) * j) / n;
          var z:Number = a[2] + ((b[2] - a[2]) * i + (c[2] - a[2]) * j) / n;
          // the ride height moves the body from 5 cm lower to 8 cm higher
          var radial:Number = y * y + z * z;
          if (Math.abs(x) > 0.24 || radial > 0.21 || y < -0.3) continue;
          var cell:String = Math.round(x * 250) + " " + Math.round(y * 250) + " " + Math.round(z * 250);
          if (seen[cell]) continue;
          seen[cell] = true;
          points.push(x, y, z);
        }
      }
    }

    private function distance(a:Array, b:Array):Number {
      var x:Number = a[0] - b[0];
      var y:Number = a[1] - b[1];
      var z:Number = a[2] - b[2];
      return Math.sqrt(x * x + y * y + z * z);
    }

    /** Largest radius of the modelled tyre at each distance from its middle plane. */
    private function section(style:Object):Array {
      if (style.section) return style.section;
      var bins:Array = [];
      for each (var tyre:Object in style.tyres) {
        var base:* = tyre.base;
        var indices:* = tyre.geometry.indices;
        for (var t:int = 0; t < indices.length; t += 3) {
          for (var k:int = 0; k < 3; k++) {
            var a:int = indices[t + k] * 3;
            var b:int = indices[t + (k + 1) % 3] * 3;
            // at least two samples per bin crossed, so no bin along the edge is left empty
            var steps:int = Math.max(1, Math.ceil(Math.abs(base[b] - base[a]) * 2 / BIN));
            for (var s:int = 0; s <= steps; s++) {
              var x:Number = base[a] + (base[b] - base[a]) * s / steps;
              var y:Number = base[a + 1] + (base[b + 1] - base[a + 1]) * s / steps;
              var z:Number = base[a + 2] + (base[b + 2] - base[a + 2]) * s / steps;
              var bin:int = int(Math.abs(x) / BIN);
              var r:Number = Math.sqrt(y * y + z * z);
              while (bins.length <= bin) bins.push(0);
              bins[bin] = Math.max(bins[bin], r);
            }
          }
        }
      }
      style.section = bins;
      return bins;
    }

    /** What the rules need to know about the wheels of one style. */
    private function wheelOf(style:Object):Object {
      if (!style.wheel) {
        var sides:Array = [];
        for each (var corner:Object in nodes) sides.push(corner.side);
        style.wheel = {sides: sides, shell: shell, section: section(style), inner: style.tyres[0].inner};
      }
      return style.wheel;
    }

    /** The validation of this configuration, kept so a slider drag does not repeat the search. */
    private function validated(config:Config):Object {
      var key:String = [config.wheels, config.rimSize, config.profile, config.tyreWidth,
        config.offset, config.camber, config.height].join(" ");
      if (!solved[key]) {
        solved[key] = validate(config, wheelOf(styles[config.wheels]));
      }
      return solved[key];
    }

    /** Fits the four corners and returns how far the hubs rose from where they were modelled. */
    public function apply(config:Config):Number {
      result = validated(config);
      var fit:Object = result.applied;
      var rimScale:Number = fit.rimSize / DEFAULTS.rimSize;
      var sidewall:Number = sidewallRatio(fit.profile, fit.tyreWidth);
      for each (var style:Object in styles) {
        for each (var rim:Object3D in style.rims) rim.scaleY = rim.scaleZ = rimScale;
      }
      var offset:Number = fit.offset;
      var camber:Number = fit.camber;
      for each (var tyre:Object in tyres) shape(tyre, rimScale, sidewall);

      var current:Object = styles[config.wheels].tyres[0];
      var width:Number = fit.tyreWidth / DEFAULTS.tyreWidth;
      var lean:Number = Math.abs(camber) * Math.PI / 180;
      // lowest point of the leaning tyre (negative camber and positive look the same from below)
      var positions:* = current.geometry.positions;
      var low:Number = 0;
      for (var i:int = 0; i < positions.length; i += 3) {
        low = Math.min(low, positions[i + 1] * Math.cos(lean) - Math.abs(positions[i]) * width * Math.sin(lean));
      }
      var lift:Number = -low - current.outer;
      for each (var corner:Object in nodes) {
        corner.node.scaleX = width;
        corner.node.x = corner.x + corner.side * offset / 1000;
        corner.node.y = corner.y + lift;
        // negative camber leans the top of the wheel towards the car
        corner.node.rotationZ = -corner.side * camber;
      }
      return lift;
    }

    private function shape(tyre:Object, rimScale:Number, sidewall:Number):void {
      var key:String = rimScale + " " + sidewall;
      if (tyre.key == key) return;
      // untouched meshes at the defaults: nothing to upload
      if (tyre.key == "" && rimScale == 1 && sidewall == 1) return;
      tyre.key = key;
      var base:* = tyre.base;
      var positions:* = tyre.geometry.positions;
      for (var i:int = 0; i < base.length; i += 3) {
        var r:Number = Math.sqrt(base[i + 1] * base[i + 1] + base[i + 2] * base[i + 2]);
        var scale:Number = (tyre.inner * rimScale + (r - tyre.inner) * sidewall) / r;
        positions[i + 1] = base[i + 1] * scale;
        positions[i + 2] = base[i + 2] * scale;
      }
      tyre.geometry.invalidate();
    }
  }
}
