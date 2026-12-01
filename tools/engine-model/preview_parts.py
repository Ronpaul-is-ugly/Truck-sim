"""Quick exploded look at parts built with `build.py <ids>`: python3 preview_parts.py outdir id [id ...]
Renders each part assembled and fully apart (every sub moved by its `ex` vector) with flat colors per sub-part,
from out/engine_part.blend, before the slow bake."""
import colorsys
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
from mathutils import Vector, Matrix  # noqa: E402

out, ids = sys.argv[1], sys.argv[2:]
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "out", "engine_part.blend"))
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = int(os.environ.get("SAMPLES", "8"))
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 3
sc.render.resolution_x, sc.render.resolution_y = 900, 680
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.77, 0.8, 1)
SURF = {"winding": (0.75, 0.35, 0.1), "copper": (0.8, 0.45, 0.25), "lamination": (0.25, 0.26, 0.3), "magnet": (0.1, 0.1, 0.12),
        "brush": (0.05, 0.05, 0.05), "plastic": (0.08, 0.08, 0.09), "paint_black": (0.08, 0.08, 0.09), "bearing": (0.85, 0.75, 0.5),
        "rubber": (0.03, 0.03, 0.03), "hole": (0.02, 0.02, 0.02), "pcb": (0.1, 0.4, 0.15), "carbon": (0.03, 0.03, 0.03)}
mats = {}


def flat(key, c):
    if key not in mats:
        m = bpy.data.materials.new(key); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = 0.5
        mats[key] = m
    return mats[key]


cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 50
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 3
sun.rotation_euler = (0.6, 0.4, 0.3); sc.collection.objects.link(sun)


def look(p, t):
    f = (t - p).normalized()
    r = f.cross(Vector((0, 1, 0))).normalized()
    u = r.cross(f)
    m = Matrix((r, u, -f)).transposed().to_4x4()
    m.translation = p
    cam.matrix_world = m


def bounds(objs):
    lo, hi = Vector((9, 9, 9)), Vector((-9, -9, -9))
    for o in objs:
        for c in o.bound_box:
            v = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, v)); hi = Vector(map(max, hi, v))
    return lo, hi


for cid in ids:
    objs = [o for o in bpy.data.objects if o.type == "MESH" and o.get("comp") == cid]
    subs = sorted({o.get("sub", "") for o in objs})
    for o in bpy.data.objects:
        if o.type == "MESH":
            o.hide_render = o.get("comp") != cid
    for o in objs:
        surf = o.get("surf", "")
        if surf in SURF:
            c = SURF[surf]
        else:
            h = subs.index(o.get("sub", "")) / max(1, len(subs))
            c = colorsys.hsv_to_rgb(h, 0.35, 0.8)
        o.data.materials.clear(); o.data.materials.append(flat(f"{cid}_{surf}_{o.get('sub', '')}" if surf not in SURF else surf, c))
    base = {o.name: o.location.copy() for o in objs}
    for state in ("a", "x"):
        for o in objs:
            o.location = base[o.name] + (Vector(o["ex"]) if state == "x" and o.get("ex") and o.get("sub") else Vector())
        bpy.context.view_layer.update()
        lo, hi = bounds(objs)
        ctr, size = (lo + hi) / 2, (hi - lo).length
        d = Vector((0.9, 0.55, 1.1)).normalized()
        if os.environ.get("BACK"):
            d = Vector((-0.9, 0.55, 1.1)).normalized()
        look(ctr + d * max(0.35, size * 1.6), ctr)
        sc.render.filepath = os.path.join(out, f"p_{cid}_{state}.png")
        bpy.ops.render.render(write_still=True)
    for o in objs:
        o.location = base[o.name]
print("done")
