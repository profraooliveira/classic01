package car {
  import htmlscript.scene3d.Material;

  /**
   * What fills the screen behind the car, drawn as one full-screen quad at the far depth:
   * a panorama seen at infinity with the place's own tiled ground in front of it (so the car
   * stands on something sharp), the checkerboard that means "no background", or a flat colour
   * used to cut the car out.
   */
  public class Backdrop extends Material {
    public static const PANORAMA:int = 0;
    public static const CHECKER:int = 1;
    public static const SOLID:int = 2;
    /** metres around the car where only the own ground shows: the shadows must stay inside */
    public static const FULL_GROUND:Number = 6;

    /** vc12, vc13: screen right and up scaled to the field of view; vc14: forward.
     * The renderer writes the mesh matrices over vc0..vc11 after _bind, hence the high registers.
     */
    private static const VERTEX:String = "attribute vec3 va0;\n"
      + "uniform vec4 vc[15];\n"
      + "varying vec3 vRay;\n"
      + "void main() {\n"
      + "  vRay = va0.x * vc[12].xyz + va0.z * vc[13].xyz + vc[14].xyz;\n"
      + "  gl_Position = vec4(va0.x, va0.z, 0.99999, 1.0);\n"
      + "}\n";

    /** fc0: camera and mode. fc1: panorama turn, checker size or grey level, ground tile in metres,
     * panorama lift in radians. fc2: metres where the own ground starts and ends fading. */
    private static const FRAGMENT:String = "precision highp float;\n"
      + "uniform vec4 fc[3];\n"
      + "uniform sampler2D fs0;\n"
      + "uniform sampler2D fs1;\n"
      + "varying vec3 vRay;\n"
      + "void main() {\n"
      + "  if (fc[0].w > 1.5) { gl_FragColor = vec4(vec3(fc[1].y), 1.0); return; }\n"
      + "  if (fc[0].w > 0.5) {\n"
      + "    vec2 cell = floor(gl_FragCoord.xy / fc[1].y);\n"
      + "    float odd = mod(cell.x + cell.y, 2.0);\n"
      + "    gl_FragColor = vec4(mix(vec3(0.165, 0.180, 0.216), vec3(0.220, 0.239, 0.282), odd), 1.0); return;\n"
      + "  }\n"
      + "  vec3 ray = normalize(vRay);\n"
      // the photo is infinitely far: looked up by direction alone, it can never bend or fold
      + "  float u = fract(0.5 + atan(ray.x, -ray.z) / 6.28318531 + fc[1].x);\n"
      // lifted, the photo shows what it has just below its horizon above the edge of the own ground
      + "  float v = clamp(0.5 - (asin(clamp(ray.y, -1.0, 1.0)) - fc[1].w) / 3.14159265, 0.0, 1.0);\n"
      + "  vec3 colour = texture2D(fs0, vec2(u, v)).rgb;\n"
      // the ground is a real plane at y = 0 around the car, fading into the photo farther out
      + "  vec2 at = fc[0].xz - ray.xz * fc[0].y / min(ray.y, -0.008);\n"
      + "  vec2 turned = mat2(0.8, 0.6, -0.6, 0.8) * at;\n"
      // two copies of the tile, at an angle, swapped in broad patches so no repeat shows
      + "  vec3 one = texture2D(fs1, at / fc[1].z).rgb;\n"
      + "  vec3 two = texture2D(fs1, turned / (fc[1].z * 1.37) + 0.37).rgb;\n"
      + "  float patches = sin(turned.x * 0.71 + sin(turned.y * 0.53)) * sin(turned.y * 0.83 + sin(at.x * 0.47));\n"
      + "  vec3 soil = mix(one, two, smoothstep(-0.35, 0.35, patches));\n"
      // the edge of the own ground is wide and ragged, never a ruled line across the screen
      + "  float edge = length(at) + 2.5 * patches;\n"
      + "  float own = max(1.0 - smoothstep(fc[2].x, fc[2].y, edge), smoothstep(0.12, 0.26, -ray.y));\n"
      + "  own *= smoothstep(0.004, 0.025, -ray.y);\n"
      + "  soil *= 1.0 + 0.05 * sin(at.x * 0.23 + 1.7 * sin(at.y * 0.19)) + 0.03 * patches;\n"
      + "  gl_FragColor = vec4(mix(colour, soil, own), 1.0);\n"
      + "}\n";

    public var mode:int = CHECKER;
    public var turn:Number = 0;
    /** metres covered by one repeat of the ground picture */
    public var tile:Number = 3;
    /** degrees the photo is raised, for places whose road or shore sits just under the horizon */
    public var lift:Number = 0;
    /** metres from the car where the own ground starts and finishes fading into the photo;
     * near must stay 2.5 (the ragged edge) beyond FULL_GROUND */
    public var near:Number = 8.5;
    public var far:Number = 24;
    /** grey level of SOLID, 0 or 1 */
    public var level:Number = 0;
    public var camera:*;
    public var view:*;

    private var image:*;
    private var context3D:*;
    private var program:*;
    private var soilImage:*;
    private var texture:*;
    private var uploaded:*;
    private var soil:*;
    private var soilUploaded:*;

    public function Backdrop() {
      doubleSided = true;
    }

    /** The equirectangular picture of the current place (null for none). */
    public function set panorama(value:*):void {
      image = value;
    }

    /** The tiled picture of its ground (square, power of two). */
    public function set ground(value:*):void {
      soilImage = value;
    }

    /** Required by Material; this one compiles its own GLSL in _bind instead of AGAL. */
    override public function _sources():* {
      return null;
    }

    override public function _bind(context:*, env:*):void {
      if (context != context3D) {
        context3D = context;
        program = context.createProgram();
        program.uploadGLSL(VERTEX, FRAGMENT);
        texture = null;
        soil = null;
      }
      var wanted:* = mode == PANORAMA && image ? image : null;
      if (!texture || (wanted && uploaded != wanted)) {
        texture = upload(texture, wanted);
        uploaded = wanted;
      }
      var floor:* = mode == PANORAMA && soilImage ? soilImage : null;
      if (!soil || (floor && soilUploaded != floor)) {
        soil = upload(soil, floor);
        soilUploaded = floor;
      }
      context.setProgram(program);
      // rows of the view-projection: x = right / tan, y = up / tan, w = forward
      var m:* = camera.viewProjection(view.width / view.height).rawData;
      var across:Number = m[0] * m[0] + m[4] * m[4] + m[8] * m[8];
      var up:Number = m[1] * m[1] + m[5] * m[5] + m[9] * m[9];
      context.setProgramConstantsFromVector("vertex", 12, [m[0] / across, m[4] / across, m[8] / across, 0,
        m[1] / up, m[5] / up, m[9] / up, 0, m[3], m[7], m[11], 0]);
      var eye:* = env.cameraPosition;
      var last:Number = mode == SOLID ? level : Math.round(12 * (window.devicePixelRatio || 1));
      context.setProgramConstantsFromVector("fragment", 0, [eye.x, eye.y, eye.z, mode, turn, last, tile, lift * Math.PI / 180,
        near, far, 0, 0]);
      context.setTextureAt(0, texture);
      context.setSamplerStateAt(0, "repeat", "linear", "mipnone");
      context.setTextureAt(1, soil);
      // the ground is seen at a grazing angle, where plain mipmaps would smear it
      context.setSamplerStateAt(1, "repeat", "linear", "mipnone");
    }

    /** One picture of each kind at a time: a panorama takes 32 MB of video memory. */
    private function upload(old:*, source:*):* {
      if (old) old.dispose();
      var made:* = context3D.createTexture(source ? source.naturalWidth : 2, source ? source.naturalHeight : 2, "bgra", false);
      if (source) made.uploadFromBitmapData({width: source.naturalWidth, height: source.naturalHeight, _source: source});
      return made;
    }
  }
}
