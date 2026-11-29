"""Quick workbench renders of out/truck_geo.blend for checking geometry: python3 preview.py [blend] [outdir]"""
import math, os, sys
import bpy
from mathutils import Vector
blend = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else "out/truck_geo.blend")
outd = sys.argv[2] if len(sys.argv) > 2 else "out/prev"
os.makedirs(outd, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = 6
sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = 1100, 640
import random
if not any(o.active_material for o in sc.objects if o.type == "MESH"):
    cache = {}
    for o in sc.objects:
        if o.type != "MESH":
            continue
        k = o.get("surf", "x")
        if k not in cache:
            m = bpy.data.materials.new(k); m.use_nodes = True
            b = m.node_tree.nodes["Principled BSDF"]
            random.seed(hash(k) % 1000)
            base = {"tire": (0.02,0.02,0.02,1), "wheel_alu": (0.8,0.8,0.82,1), "axle_paint": (0.05,0.05,0.06,1), "trans_alu": (0.55,0.55,0.55,1), "drum": (0.25,0.15,0.1,1)}.get(k, (random.random()*0.6+0.2, random.random()*0.6+0.2, random.random()*0.6+0.2, 1))
            b.inputs["Base Color"].default_value = base
            b.inputs["Roughness"].default_value = 0.5
            cache[k] = m
        o.data.materials.clear(); o.data.materials.append(cache[k])
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.6, 0.62, 0.66, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 1.0
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun)
sun.data.energy = 3; sun.rotation_euler = (math.radians(-50), math.radians(20), 0)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 35
VIEWS = {
 "side": ((-2.2, 1.6, 6.5), (-2.2, 0.8, 0)),
 "under": ((-2.0, -2.5, 3.0), (-2.2, 0.8, 0)),
 "trans": ((1.2, 2.0, 1.6), (0.2, 1.15, 0)),
 "wheel": ((-3.0, 1.0, 2.6), (-4.0, 0.52, 0.9)),
 "axles": ((-2.6, 2.2, -1.6), (-4.6, 0.6, 0)),
 "steer": ((3.4, 1.1, 2.4), (2.2, 0.5, 0.9)),
}
if os.environ.get("HIDE_SHELL"):
    for o in sc.objects:
        if o.get("shell") or (o.type == "MESH" and o.get("surf") in ("axle_paint",)):
            o.hide_render = True
VIEWS.update({
 "uj": ((-1.62, 1.16, 0.2), (-1.84, 1.08, 0.0)),
 "diffF": ((-3.35, 0.95, 0.55), (-4.0, 0.56, 0.05)),
 "diffTop": ((-3.9, 1.35, 0.12), (-3.98, 0.55, 0.0)),
 "iad": ((-3.4, 1.0, -0.45), (-3.75, 0.72, 0.0)),
 "spider": ((-3.86, 0.62, 0.02), (-4.0, 0.52, 0.0)),
})
want = sys.argv[3].split(",") if len(sys.argv) > 3 else list(VIEWS)
for n in want:
    p, t = VIEWS[n]
    # app coords (x fwd, y up, z left) are Blender coords as authored
    cam.location = Vector(p)
    d = Vector(t) - Vector(p)
    from mathutils import Matrix
    f = d.normalized(); r = f.cross(Vector((0, 1, 0))).normalized(); u = r.cross(f)
    cam.matrix_world = Matrix(((r.x, u.x, -f.x, p[0]), (r.y, u.y, -f.y, p[1]), (r.z, u.z, -f.z, p[2]), (0, 0, 0, 1)))
    sc.render.filepath = os.path.join(outd, n + ".png")
    bpy.ops.render.render(write_still=True)
print("done")
