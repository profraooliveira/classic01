package car {
  import htmlscript.display.BitmapData;
  import htmlscript.scene3d.ColorMaterial;
  import htmlscript.scene3d.CylinderGeometry;
  import htmlscript.scene3d.Mesh;
  import htmlscript.scene3d.Object3D;
  import htmlscript.scene3d.PlaneGeometry;
  import htmlscript.scene3d.TextureMaterial;

  /** Platform and soft contact shadow under the car. */
  public class Studio {
    /** Returns the platform material, so each environment can recolour it. */
    public static function build(turntable:Object3D):ColorMaterial {
      var disc:ColorMaterial = new ColorMaterial(0x3a3e47);
      disc.specular = 0.08;
      add(turntable, new Mesh(new CylinderGeometry(2.75, 2.85, 0.08, 72), disc), -0.041);

      var shadow:TextureMaterial = new TextureMaterial(softShadow(256), 0x000000);
      shadow.alphaBlending = true;
      shadow.repeat = false;
      shadow.specular = 0;
      shadow.doubleSided = true;
      add(turntable, new Mesh(new PlaneGeometry(2.3, 5.0), shadow), 0.006);
      return disc;
    }

    private static function add(parent:Object3D, mesh:Mesh, y:Number):void {
      mesh.y = y;
      mesh.mouseEnabled = false;
      parent.addChild(mesh);
    }

    private static function softShadow(size:int):BitmapData {
      var data:BitmapData = new BitmapData(size, size, true, 0);
      data.lock();
      for (var y:int = 0; y < size; y++) {
        for (var x:int = 0; x < size; x++) {
          var a:Number = Math.abs(x / (size - 1) * 2 - 1);
          var b:Number = Math.abs(y / (size - 1) * 2 - 1);
          var d:Number = Math.pow(Math.pow(a, 3) + Math.pow(b, 3), 1 / 3);
          var alpha:Number = Math.max(0, Math.min(1, (1 - d) / 0.55)) * 0.85;
          data.setPixel32(x, y, uint(alpha * 255) * 0x1000000);
        }
      }
      data.unlock();
      return data;
    }
  }
}
