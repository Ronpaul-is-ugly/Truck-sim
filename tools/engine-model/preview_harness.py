"""Quick look at the harness on the assembled (unbaked) engine: python3 preview_harness.py [outdir] [hide comps...]
Renders a few workbench views; harness in orange so it stands out."""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
from mathutils import Vector, Matrix  # noqa: E402
import harness  # noqa: E402

out = sys.argv[1] if len(sys.argv) > 1 else "/tmp"
hide = set(sys.argv[2:])
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "out", "engine_geo.blend"))
for o in list(bpy.data.objects):
    if o.get("comp") == "harness" or o.get("sub") == "ecmHarness" or o.get("comp") in hide:
        bpy.data.objects.remove(o)
harness.build()
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = int(os.environ.get("SAMPLES", "6"))
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 2
sc.render.resolution_x, sc.render.resolution_y = 1000, 720
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.82, 0.85, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 1.0


def flat(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = c; b.inputs["Roughness"].default_value = 0.6
    return m


MG, MH, MC, MS = flat("g", (0.45, 0.47, 0.5, 1)), flat("h", (1, 0.35, 0.02, 1)), flat("c", (0.05, 0.4, 1, 1)), flat("s", (0.1, 0.9, 0.2, 1))
for o in bpy.data.objects:
    if o.type == "MESH":
        m = MG
        if o.get("comp") == "harness":
            m = MC if o.get("surf") in ("conn_gray", "plastic") else MH
        elif o.get("sensor"):
            m = MS
        o.data.materials.clear(); o.data.materials.append(m)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 50


def look(pos, tgt):
    # our scene is y-up authored with export_yup=False: Blender's z is our z, so build the camera in raw coords
    p, t = Vector(pos), Vector(tgt)
    f = (t - p).normalized()
    up = Vector((0, 1, 0))
    r = f.cross(up).normalized()
    u = r.cross(f)
    m = Matrix((r, u, -f)).transposed().to_4x4()
    m.translation = p
    cam.matrix_world = m


views = {
    "intake": ((0.3, 0.9, 2.2), (0.0, 0.35, 0.2)),
    "intake_rear": ((-1.4, 0.9, 1.4), (-0.4, 0.4, 0.2)),
    "front": ((1.9, 0.9, 0.6), (0.5, 0.45, 0.05)),
    "top": ((0.0, 2.3, 0.6), (0.0, 0.5, 0.0)),
    "exhaust_rear": ((-1.3, 1.3, -1.3), (-0.3, 0.6, -0.1)),
}
want = os.environ.get("VIEWS")
for name, (p, t) in views.items():
    if want and name not in want.split(","):
        continue
    look(p, t)
    sc.render.filepath = os.path.join(out, f"h_{name}.png")
    bpy.ops.render.render(write_still=True)
print("done")
