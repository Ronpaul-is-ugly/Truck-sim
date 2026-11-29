"""Bake one PBR texture set per teardown component, join meshes per sub-part, and export the GLB.

    python3 tools/engine-model/bake.py [componentId ...]

Reads out/engine_geo.blend (from build.py) and writes out/engine_raw.glb plus out/tex/*.png.
"""
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
import materials as MT  # noqa: E402

OUT = os.path.join(HERE, "out")
TEX = os.path.join(OUT, "tex")
os.makedirs(TEX, exist_ok=True)

# texels per meter of surface (sqrt of area) -> texture size; hero castings get more
DENSITY = 700
HERO = {"block": 2048, "head": 1024, "exhaustManifold": 1024, "turbo": 1024, "valveCover": 1024, "oilPan": 1024,
        "intakeManifold": 1024, "flywheelHousing": 1024, "egr": 1024}
SAMPLES = int(os.environ.get("BAKE_SAMPLES", "8"))


def comp_objects(cid):
    return [o for o in bpy.data.objects if o.type == "MESH" and o.get("comp") == cid]


def assign_surfaces(objs):
    codes = {}
    for o in objs:
        me = o.data
        me.materials.clear()
        me.materials.append(MT.surface(o.get("surf", "paint")))
        a = me.attributes.get("surf2")
        if a is not None:
            vals = [d.value for d in a.data]
            if any(vals):
                me.materials.append(MT.surface("machined"))
                for p in me.polygons:
                    p.material_index = 1 if vals[p.index] else 0


def area(objs):
    tot = 0.0
    for o in objs:
        s = o.matrix_world.to_scale()
        k = abs(s.x * s.y * s.z) ** (2 / 3)
        tot += sum(p.area for p in o.data.polygons) * k
    return tot


def select_only(objs):
    for o in bpy.context.scene.objects:
        if o is not None:
            o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def unwrap(objs):
    select_only(objs)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.003, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(margin=0.004, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")


def new_image(name, size, color, non_color):
    img = bpy.data.images.get(name)
    if img:
        bpy.data.images.remove(img)
    img = bpy.data.images.new(name, size, size, alpha=False, float_buffer=False)
    img.generated_color = color
    if non_color:
        img.colorspace_settings.name = "Non-Color"
    return img


def bake_comp(cid):
    objs = comp_objects(cid)
    if not objs:
        return
    t = time.time()
    assign_surfaces(objs)
    unwrap(objs)
    a = area(objs)
    size = HERO.get(cid) or 2 ** max(9, min(10, round(math.log2(max(1.0, math.sqrt(a) * DENSITY)))))
    mats = {m for o in objs for m in o.data.materials}
    imgs = {
        "col": new_image(f"{cid}_col", size, (0.5, 0.5, 0.5, 1), False),
        "mr": new_image(f"{cid}_mr", size, (1, 0.5, 0, 1), True),
        "nrm": new_image(f"{cid}_nrm", size, (0.5, 0.5, 1, 1), True),
    }
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.render.bake.margin = 6
    sc.render.bake.use_clear = True
    select_only(objs)
    for which, btype in (("col", "EMIT"), ("mr", "EMIT"), ("nrm", "NORMAL")):
        for m in mats:
            m.node_tree.nodes["BAKE"].image = imgs[which]
            m.node_tree.nodes.active = m.node_tree.nodes["BAKE"]
            MT.route(m, which if which != "nrm" else "bsdf")
        bpy.ops.object.bake(type=btype, normal_space="TANGENT", use_clear=True, margin=6)
        imgs[which].filepath_raw = os.path.join(TEX, f"{cid}_{which}.png")
        imgs[which].file_format = "PNG"
        imgs[which].save()
    for m in mats:
        MT.route(m, "bsdf")
    # one material per component
    fm = bpy.data.materials.new("M_" + cid)
    fm.use_nodes = True
    nt = fm.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexImage"); tc.image = imgs["col"]
    tm = nt.nodes.new("ShaderNodeTexImage"); tm.image = imgs["mr"]
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = imgs["nrm"]
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tc.outputs[0], bsdf.inputs["Base Color"])
    nt.links.new(tm.outputs[0], sep.inputs[0])
    nt.links.new(sep.outputs[1], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs[2], bsdf.inputs["Metallic"])
    nt.links.new(tn.outputs[0], nm.inputs["Color"])
    nt.links.new(nm.outputs[0], bsdf.inputs["Normal"])
    for o in objs:
        o.data.materials.clear()
        o.data.materials.append(fm)
        for p in o.data.polygons:
            p.material_index = 0
    print(f"  baked {cid:18s} {len(objs):4d} objs  {a:6.2f} m2  {size}px  {time.time() - t:5.1f}s", flush=True)


def join_comp(cid):
    """Join meshes that move together: same parent, sub-part and explode vector."""
    objs = comp_objects(cid)
    buckets = {}
    for o in objs:
        key = (o.parent.name if o.parent else "", o.get("sub", ""), tuple(round(v, 4) for v in o.get("ex", [])) if o.get("ex") else (), o.get("sensor", ""))
        buckets.setdefault(key, []).append(o)
    for (par, sub, ex, sens), group in buckets.items():
        if len(group) > 1:
            select_only(group)
            bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active if len(group) > 1 else group[0]
        o.name = f"{cid}.{sub or 'main'}" + (f".sensor_{sens}" if sens else "")
        o.data.name = o.name
        for k in ("surf", "comp"):
            if k in o:
                del o[k]
        if "surf2" in o.data.attributes:
            o.data.attributes.remove(o.data.attributes["surf2"])
    root = bpy.data.objects.new("C_" + cid, None)
    bpy.data.collections["engine"].objects.link(root)
    root["comp"] = cid
    for o in list(bpy.data.objects):
        if o.parent is None and o is not root and (o.get("comp") == cid or (o.type == "MESH" and o.name.startswith(cid + "."))):
            o.parent = root
    for o in bpy.data.objects:
        if o.type == "EMPTY" and o.get("comp") == cid and o is not root:
            del o["comp"]


if __name__ == "__main__":
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "engine_geo.blend"))
    cids = []
    for o in bpy.data.objects:
        c = o.get("comp")
        if c and c not in cids:
            cids.append(c)
    if only:
        keep = set(only)
        for o in list(bpy.data.objects):
            if o.get("comp") and o.get("comp") not in keep:
                bpy.data.objects.remove(o)
        cids = [c for c in cids if c in keep]
    for cid in cids:
        bake_comp(cid)
    for cid in cids:
        join_comp(cid)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "engine_baked.blend" if not only else "engine_baked_part.blend"))
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, "engine_raw.glb" if not only else "engine_part.glb"), export_format="GLB", export_yup=False,
        export_extras=True, export_image_format="WEBP", export_image_quality=82, export_cameras=False, export_lights=False,
        export_apply=False, export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT",
        export_animations=False, use_selection=False)
    print("exported", flush=True)
