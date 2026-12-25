package car {
  import htmlscript.scene3d.Geometry;

  /**
   * The light ring on the outer flank of a tyre. It lies on the tyre surface, between the rim and the
   * tread, and is laid out again when the fitment re-shapes the tyre; hung under the tyre mesh, it
   * follows width, offset and camber with it.
   */
  public class Whitewall {
    /** clearance over the rim edge, widest band, and how far below the tread radius the flank ends */
    private static const GAP:Number = 0.003;
    private static const WIDTH:Number = 0.042;
    private static const NARROWEST:Number = 0.008;
    private static const TREAD:Number = 0.025;
    /** how far the ring stands off the rubber, metres */
    private static const LIFT:Number = 0.0012;
    private static const BIN:Number = 0.001;
    private static const AROUND:int = 72;
    private static const ACROSS:int = 6;

    public var tyre:Geometry;
    public var geometry:Geometry = new Geometry();
    private var side:int;
    private var rimRadius:Number;
    private var inner:Number = 9;
    private var outer:Number = 0;
    /** how far the flank of the modelled tyre reaches towards `side`, one value per BIN of radius */
    private var flank:Array = [];
    private var key:String = "";

    /**
     * `tyre` as modelled (before any fitment), `side` the direction of its outer face along x, and
     * the largest radius of the modelled rim.
     */
    public function Whitewall(tyre:Geometry, side:int, rimRadius:Number) {
      this.tyre = tyre;
      this.side = side;
      this.rimRadius = rimRadius;
      var base:* = tyre.positions;
      var indices:* = tyre.indices;
      for (var t:int = 0; t < indices.length; t += 3) {
        for (var k:int = 0; k < 3; k++) sample(base, indices[t + k] * 3, indices[t + (k + 1) % 3] * 3);
      }
    }

    /** Radius and reach along one edge of the tyre. */
    private function sample(base:*, a:int, b:int):void {
      var from:Number = Math.sqrt(base[a + 1] * base[a + 1] + base[a + 2] * base[a + 2]);
      var to:Number = Math.sqrt(base[b + 1] * base[b + 1] + base[b + 2] * base[b + 2]);
      var steps:int = Math.max(1, Math.ceil(Math.abs(to - from) * 2 / BIN));
      for (var s:int = 0; s <= steps; s++) {
        var t:Number = s / steps;
        var y:Number = base[a + 1] + (base[b + 1] - base[a + 1]) * t;
        var z:Number = base[a + 2] + (base[b + 2] - base[a + 2]) * t;
        var r:Number = Math.sqrt(y * y + z * z);
        var x:Number = side * (base[a] + (base[b] - base[a]) * t);
        var bin:int = int(r / BIN);
        inner = Math.min(inner, r);
        outer = Math.max(outer, r);
        if (flank[bin] === undefined || x > flank[bin]) flank[bin] = x;
      }
    }

    private function reach(radius:Number):Number {
      var bin:int = int(radius / BIN);
      var most:Number = 0;
      for (var b:int = bin - 1; b <= bin + 1; b++) {
        if (flank[b] !== undefined) most = Math.max(most, flank[b]);
      }
      return most;
    }

    /** Lays the ring on the tyre as re-shaped by these fitment ratios. */
    public function shape(rimScale:Number, sidewall:Number):void {
      var wanted:String = rimScale + " " + sidewall;
      if (wanted == key) return;
      key = wanted;
      var hole:Number = inner * rimScale;
      var from:Number = rimRadius * rimScale + GAP;
      var top:Number = hole + (outer - TREAD - inner) * sidewall;
      var to:Number = Math.max(from + NARROWEST, Math.min(from + WIDTH, top));
      var positions:Array = [];
      var normals:Array = [];
      var indices:Array = [];
      for (var i:int = 0; i <= ACROSS; i++) {
        var radius:Number = from + (to - from) * i / ACROSS;
        var x:Number = side * (reach(inner + (radius - hole) / sidewall) + LIFT);
        for (var j:int = 0; j < AROUND; j++) {
          var angle:Number = j * 2 * Math.PI / AROUND;
          positions.push(x, radius * Math.cos(angle), radius * Math.sin(angle));
          normals.push(side, 0, 0);
        }
      }
      for (var row:int = 0; row < ACROSS; row++) {
        for (var n:int = 0; n < AROUND; n++) {
          var a:int = row * AROUND + n;
          var b:int = row * AROUND + (n + 1) % AROUND;
          var c:int = a + AROUND;
          var d:int = b + AROUND;
          if (side > 0) indices.push(a, c, d, a, d, b);
          else indices.push(a, d, c, a, b, d);
        }
      }
      geometry.setData(positions, indices, normals);
    }
  }
}
