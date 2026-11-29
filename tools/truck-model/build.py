"""Build the truck driveline + air brake hardware model (geometry only).

    python3 tools/truck-model/build.py            # -> out/truck_geo.blend
    python3 tools/truck-model/bake.py             # textures, join, instance wheel ends, export -> out/truck_raw.glb
    tools/truck-model/pack.sh                     # meshopt + quantize -> public/models/truck_driveline.glb

Reuses the engine model's geometry helpers and procedural surfaces (tools/engine-model)."""
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(1, os.path.join(HERE, "..", "engine-model"))
import bpy  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True)

import lib  # noqa: E402
import tag  # noqa: E402,F401  (wraps lib.mk)
import surfaces  # noqa: E402,F401
import parts_trans as T  # noqa: E402
import parts_driveline as D  # noqa: E402
import parts_axles as A  # noqa: E402
import parts_wheels as W  # noqa: E402
import parts_air as R  # noqa: E402

BUILDERS = [("clutch", T.clutch), ("mainbox", T.mainbox), ("range", T.range_section), ("output", T.output),
            ("driveshaft", D.driveshaft), ("ujoint", D.ujoint), ("carrier", D.carrier),
            ("ringpinion", A.ringpinion), ("diff", A.diff), ("drive_end", W.drive_end), ("steer_end", W.steer_end), ("air", R.air)]

if __name__ == "__main__":
    only = set(sys.argv[1:])
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    for name, fn in BUILDERS:
        if only and name not in only:
            continue
        t = time.time()
        before = set(bpy.data.objects)
        fn()
        new = [o for o in bpy.data.objects if o not in before]
        for o in new:
            if o.type == "MESH" and ("_target" in o or "_ratio" in o):
                lib.decimate(o)
        tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in new if o.type == "MESH")
        print(f"{name:12s} {len(new):5d} objects {tris:8d} tris  {time.time() - t:5.1f}s", flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "out", "truck_geo.blend" if not only else "truck_part.blend"))
