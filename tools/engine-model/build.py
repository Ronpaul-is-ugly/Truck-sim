"""Build the Tier 4 heavy-duty inline-six teardown model.

    python3 tools/engine-model/build.py            # geometry -> out/engine_geo.blend
    python3 tools/engine-model/bake.py             # textures + join + export -> out/engine_raw.glb
    npx gltfpack ... (see README.md)               # -> public/models/tier4_engine.glb

Needs Blender's Python module (`pip install bpy`, Blender 4.2+); no Blender UI.
"""
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True)

import lib  # noqa: E402
import parts_core as C  # noqa: E402
import parts_top as T  # noqa: E402
import parts_ends as E  # noqa: E402
import harness as H  # noqa: E402
import parts_acc as A  # noqa: E402

BUILDERS = [
    ("harness", H.build), ("belt", E.belt), ("alternator", A.alternator), ("acComp", A.ac_comp), ("ecm", E.ecm), ("fuelFilter", E.fuel_filter),
    ("egr", T.egr), ("exhaustOutlet", T.exhaust_outlet), ("turbo", T.turbo), ("exhaustManifold", T.exhaust_manifold),
    ("intakeManifold", T.intake_manifold), ("valveCover", T.valve_cover), ("fuel", T.fuel), ("injectors", T.injectors),
    ("rockers", T.rockers), ("camshaft", T.camshaft), ("head", C.head), ("valves", C.valves), ("headGasket", C.head_gasket),
    ("damper", E.damper), ("waterPump", A.water_pump), ("frontCover", E.front_cover), ("oilModule", E.oil_module),
    ("starter", A.starter), ("airComp", A.air_comp), ("flywheel", E.flywheel), ("flywheelHousing", E.flywheel_housing),
    ("oilPan", C.oil_pan), ("oilPump", A.oil_pump), ("pistons", C.pistons), ("mainCaps", C.main_caps),
    ("crankshaft", C.crankshaft), ("mainBearings", C.main_bearings), ("liners", C.liners), ("block", C.block),
]

if __name__ == "__main__":
    only = set(sys.argv[1:])
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    for cid, fn in BUILDERS:
        if only and cid not in only:
            continue
        t = time.time()
        fn()
        for o in list(bpy.data.objects):
            if o.get("comp") == cid and o.type == "MESH" and ("_target" in o or "_ratio" in o):
                lib.decimate(o)
        n = sum(1 for o in bpy.data.objects if o.get("comp") == cid and o.type == "MESH")
        tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.get("comp") == cid and o.type == "MESH")
        print(f"{cid:18s} {n:5d} objects {tris:8d} tris  {time.time() - t:5.1f}s", flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "out", "engine_geo.blend" if not only else "engine_part.blend"))
