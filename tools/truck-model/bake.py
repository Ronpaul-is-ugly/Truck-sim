"""Bake one PBR texture set per bake set, join meshes per moving node and part, instance the wheel ends, export.

    python3 tools/truck-model/bake.py

Reads out/truck_geo.blend (build.py), writes out/truck_raw.glb and out/tex/*.png. Uses the engine model's
baker (tools/engine-model/bake.py): same layered wear / grime / dust shader, same texture format."""
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(1, os.path.join(HERE, "..", "engine-model"))
import bpy  # noqa: E402
import surfaces  # noqa: E402,F401
import importlib.util  # noqa: E402

_spec = importlib.util.spec_from_file_location("engine_bake", os.path.join(HERE, "..", "engine-model", "bake.py"))
B = importlib.util.module_from_spec(_spec)  # the engine baker (same file name as this one)
_spec.loader.exec_module(B)
from layout import AXLES, AXLE_Y, STEER_X  # noqa: E402

OUT = os.path.join(HERE, "out")
B.TEX = os.path.join(OUT, "tex")
os.makedirs(B.TEX, exist_ok=True)
B.HERO.clear()
B.HERO.update({"mainbox": 1024, "clutch": 1024, "ringpinion": 1024, "diff": 1024, "wheelend": 1024, "tire": 1024, "steerend": 1024,
               "range": 512, "driveshaft": 1024, "brakeDrive": 512, "brakeFront": 512, "airvalves": 512, "ujoint": 512, "output": 512, "carrier": 256})
KEEP = ("pick", "inside", "shell", "spin", "axis", "slack", "push", "proto", "wheel", "side", "td", "sub", "ex")


def join_all():
    buckets = {}
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        key = (o.parent.name if o.parent else "", o.get("comp"), o.get("pick", ""), o.get("sub", ""), int(o.get("inside", 0)), int(o.get("shell", 0)), o.get("td", ""))
        buckets.setdefault(key, []).append(o)
    for (par, cid, pick, sub, ins, sh, tdn), group in buckets.items():
        if len(group) > 1:
            B.select_only(group)
            bpy.ops.object.join()
            o = bpy.context.view_layer.objects.active
        else:
            o = group[0]
        o.name = f"{pick}.{sub or 'main'}"
        o.data.name = o.name
        for k in list(o.keys()):
            if k not in KEEP:
                del o[k]
        if "surf2" in o.data.attributes:
            o.data.attributes.remove(o.data.attributes["surf2"])
    for o in bpy.data.objects:
        if o.type == "EMPTY":
            for k in list(o.keys()):
                if k not in KEEP:
                    del o[k]


def copy_tree(o, parent):
    c = o.copy()  # shares mesh data: one mesh in the glTF, several nodes
    bpy.data.collections["engine"].objects.link(c)
    c.parent = parent
    for ch in o.children:
        copy_tree(ch, c)
    return c


def instance():
    drive = bpy.data.objects["I_drive"]
    steer = bpy.data.objects["I_steer"]
    drive["wheel"], drive["side"] = "fL", 1
    steer["wheel"], steer["side"] = "sL", 1
    for name, src, x, key, side in (("I_drive_fR", drive, AXLES["fr"], "fR", -1), ("I_drive_rL", drive, AXLES["rr"], "rL", 1),
                                    ("I_drive_rR", drive, AXLES["rr"], "rR", -1), ("I_steer_R", steer, STEER_X, "sR", -1)):
        r = copy_tree(src, None)
        r.name = name
        r.location = (x, AXLE_Y, 0)
        r.scale = (1, 1, side)
        r["wheel"], r["side"] = key, side


if __name__ == "__main__":
    bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, "truck_geo.blend"))
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    cids = []
    for o in bpy.data.objects:
        c = o.get("comp")
        if o.type == "MESH" and c and c not in cids:
            cids.append(c)
    t0 = time.time()
    for cid in cids:
        if only and cid not in only:
            continue
        B.bake_comp(cid)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "truck_baked.blend"))
    join_all()
    instance()
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, "truck_raw.glb"), export_format="GLB", export_yup=False,
        export_extras=True, export_image_format="WEBP", export_image_quality=82, export_cameras=False, export_lights=False,
        export_apply=False, export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT",
        export_animations=False, use_selection=False)
    print(f"exported in {time.time() - t0:.0f}s", flush=True)
