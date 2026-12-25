package car {
  import htmlscript.display.BitmapData;
  import htmlscript.scene3d.ColorMaterial;
  import htmlscript.scene3d.CylinderGeometry;
  import htmlscript.scene3d.Mesh;
  import htmlscript.scene3d.Object3D;
  import htmlscript.scene3d.PlaneGeometry;
  import htmlscript.scene3d.TextureMaterial;

  /** Platform and soft shadows under the car. */
  public class Studio {
    public var platform:Mesh;
    public var material:ColorMaterial;
    /** shadow thrown away from the sun in the outdoor places; follows the turntable */
    public var sunShadow:Mesh;
    /** shadow right under the car; turns with the platform */
    public var contactShadow:Mesh;
    private var shade:TextureMaterial;

    public function Studio(scene:Object3D, turntable:Object3D) {
      material = new ColorMaterial(0x3a3e47);
      material.specular = 0.08;
      platform = add(turntable, new Mesh(new CylinderGeometry(2.75, 2.85, 0.08, 72), material), -0.041);

      var soft:BitmapData = softShadow(256);
      contactShadow = add(turntable, new Mesh(new PlaneGeometry(2.3, 5.0), shadowMaterial(soft)), 0.006);
      shade = shadowMaterial(soft);
      sunShadow = add(scene, new Mesh(new PlaneGeometry(2.6, 5.2), shade), 0.004);
      sunShadow.visible = false;
    }

    /** light: direction the sunlight travels; strength 0..1 (0 hides the cast shadow). */
    public function cast(x:Number, y:Number, z:Number, strength:Number):void {
      sunShadow.visible = strength > 0;
      // as far as a point 0.7 up would land, without letting the shadow leave the car
      var flat:Number = Math.sqrt(x * x + z * z);
      var reach:Number = flat > 0 ? Math.min(1.1, 0.7 * flat / -y) / flat : 0;
      sunShadow.x = x * reach;
      sunShadow.z = z * reach;
      shade.alpha = strength * 0.8;
    }

    private function shadowMaterial(data:BitmapData):TextureMaterial {
      var shadow:TextureMaterial = new TextureMaterial(data, 0x000000);
      shadow.alphaBlending = true;
      shadow.repeat = false;
      shadow.specular = 0;
      shadow.doubleSided = true;
      return shadow;
    }

    private static function add(parent:Object3D, mesh:Mesh, y:Number):Mesh {
      mesh.y = y;
      mesh.mouseEnabled = false;
      parent.addChild(mesh);
      return mesh;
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
