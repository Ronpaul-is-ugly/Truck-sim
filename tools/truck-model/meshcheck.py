"""Check that the axle gears mesh: turn them by the app's kinematics (src/ui/truck-model.ts gearAngles) with the right and
the wrong sign and count tooth overlaps (BVH).  python3 build.py ringpinion diff && python3 meshcheck.py out/truck_part.blend
Correct signs give 0 overlaps at every step; flipped signs give dozens."""
import sys, math, bpy
from mathutils import Quaternion, Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
NR, NP, NS, NSP, NA, ND = 37, 11, 16, 10, 30, 30
ob = bpy.data.objects
spins = [o for o in ob if o.get("spin")]
for o in spins:
    o["q0"] = list(o.rotation_euler.to_quaternion())
dg = bpy.context.evaluated_depsgraph_get()
def axis_world(o):
    a = {"x": Vector((1, 0, 0)), "y": Vector((0, 1, 0)), "z": Vector((0, 0, 1))}[o.get("axis", "x")]
    return (o.matrix_world.to_3x3() @ a).normalized()
bpy.context.view_layer.update()
flip = {o.name: (axis_world(o).x < -0.5) for o in spins}
FWD = {"pinF", "pinR", "iadIn", "drive", "thru", "ia", "ds"}
def pose(ang):
    for o in spins:
        k = o["spin"]
        a = ang.get(k, 0.0)
        if k in FWD and flip[o.name]:
            a = -a
        q0 = Quaternion(o["q0"])
        ax = {"x": (1, 0, 0), "y": (0, 1, 0), "z": (0, 0, 1)}[o.get("axis", "x")]
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = q0 @ Quaternion(ax, a)
    bpy.context.view_layer.update()
def kin(wFL, wFR, wRL, wRR):
    A = {"sideFL": wFL, "sideFR": wFR, "sideRL": wRL, "sideRR": wRR}
    A["ringF"] = (wFL + wFR) / 2
    A["ringR"] = (wRL + wRR) / 2
    A["spF"] = -(wFL - A["ringF"]) * NS / NSP
    A["spR"] = -(wRL - A["ringR"]) * NS / NSP
    A["pinF"] = A["ringF"] * NR / NP
    A["pinR"] = -A["ringR"] * NR / NP
    A["drive"] = -A["pinF"] * ND / NA
    A["thru"] = A["pinR"]
    A["iadIn"] = (A["drive"] + A["thru"]) / 2
    A["spI"] = (A["thru"] - A["iadIn"]) * NS / NSP
    return A
def bvh(objs):
    out = []
    for o in objs:
        m = o.evaluated_get(dg).to_mesh()
        mw = o.matrix_world
        out.append(BVHTree.FromPolygons([mw @ v.co for v in m.vertices], [tuple(p.vertices) for p in m.polygons]))
        o.evaluated_get(dg).to_mesh_clear()
    return out
def under(name):
    root = ob[name]; res = []
    def w(o):
        if o.type == "MESH" and o.get("sub") in SUBS: res.append(o)
        for c in o.children: w(c)
    w(root); return res
SUBS = {"ring", "pinion", "spiders", "sides", "helical", "iadGears"}
def teeth(name, subs):
    res = []
    def w(o):
        if o.type == "MESH" and o.get("sub") in subs and ("teeth" in o.name or o.name.startswith("drive")): res.append(o)
        for c in o.children: w(c)
    w(ob[name]); return res
print([o.name for o in ob if o.type=="MESH" and o.get("sub")=="ring"][:6])
pairs = {
 "F ring/pinion": (teeth("case_F", {"ring"}), teeth("pinion_F", {"pinion"})),
 "R ring/pinion": (teeth("case_R", {"ring"}), teeth("pinion_R", {"pinion"})),
 "F side L/spiders": (teeth("side_FL", {"sides"}), teeth("case_F", {"spiders"})),
 "F side R/spiders": (teeth("side_FR", {"sides"}), teeth("case_F", {"spiders"})),
 "R side L/spiders": (teeth("side_RL", {"sides"}), teeth("case_R", {"spiders"})),
 "helical": (teeth("pinion_F", {"helical"}) or [o for o in ob if o.name.startswith("driven")], teeth("iad_drive", {"helical"})),
 "IAD front/spiders": (teeth("iad_drive", {"helical"}), teeth("iad_in", {"iadGears"})),
 "IAD rear/spiders": (teeth("iad_thru", {"iadGears"}), teeth("iad_in", {"iadGears"})),
}
for k, (a, b) in pairs.items():
    print(k, len(a), len(b), [o.name for o in a][:2], [o.name for o in b][:2])

import itertools
SG = {"sp": 1, "pF": 1, "pR": 1, "dr": 1, "spI": 1}
def kin(wFL, wFR, wRL, wRR):
    A = {"sideFL": wFL, "sideFR": wFR, "sideRL": wRL, "sideRR": wRR}
    A["ringF"] = (wFL + wFR) / 2
    A["ringR"] = (wRL + wRR) / 2
    A["spF"] = -SG["sp"] * (wFL - A["ringF"]) * NS / NSP
    A["spR"] = -SG["sp"] * (wRL - A["ringR"]) * NS / NSP
    A["pinF"] = SG["pF"] * A["ringF"] * NR / NP
    A["pinR"] = -SG["pR"] * A["ringR"] * NR / NP
    A["drive"] = -SG["dr"] * A["pinF"] * ND / NA
    A["thru"] = A["pinR"]
    A["iadIn"] = (A["drive"] + A["thru"]) / 2
    A["spI"] = SG["spI"] * (A["thru"] - A["iadIn"]) * NS / NSP
    return A
def run(name, keys, f, sg):
    SG.update(sg)
    A, B = pairs[name]
    hits = []
    for t in [i * 0.05 for i in range(1, 9)]:
        pose(kin(*f(t)))
        hits.append(sum(len(x.overlap(y)) for x in bvh(A) for y in bvh(B)))
    print(name, sg, hits, flush=True)
st = lambda t: (-t, -t, -t, -t)
tu = lambda t: (-t * 2, 0, -t * 2, 0)
for s in (1, -1):
    run("F ring/pinion", 0, st, {"pF": s})
    run("R ring/pinion", 0, st, {"pR": s})
    run("F side L/spiders", 0, tu, {"sp": s})
    run("R side L/spiders", 0, tu, {"sp": s})
SG.update({"sp": 1})
for s in (1, -1):
    run("helical", 0, st, {"dr": s})
# IAD: make front and rear differ (fr slip) and test spider sign
fs = lambda t: (-t * 1.6, -t * 1.6, -t, -t)
for s in (1, -1):
    run("IAD front/spiders", 0, fs, {"spI": s})
    run("IAD rear/spiders", 0, fs, {"spI": s})
