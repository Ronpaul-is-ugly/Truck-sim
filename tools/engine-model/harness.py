"""Engine wiring harness: the single source for where every ECM circuit runs on the Tier 4 engine.

The same route data drives three things:
  * the harness geometry in the GLB (teardown part "harness", built here),
  * src/ui/engine-harness.json, which the multimeter levels read for their 3D harness jobs (the electrical model
    is solved on these connectors and segments, so a fault "lives" at a real place on this harness), and
  * the clickable connectors on the Engine page teardown.

Coordinates are the model's own (meters, +x front, +y up, +z intake / ECM side, crank centerline at y = 0).
Each circuit runs ECM J1 -> inline connector(s) -> the component connector C1. Segment 1 starts inside one of the
shared bundles (TRUNKS) and breaks out where its own points begin.
"""
import json
import math
import os

import bmesh
from mathutils import Matrix, Vector

from lib import *  # noqa: F401,F403
from parts_core import CX

HERE = os.path.dirname(os.path.abspath(__file__))

# ECM: the engine harness plugs into J1 on the outer face of the module; J2 is the vehicle (cab) harness.
ECM_POS = (0.31, 0.225, 0.232)
J1 = (0.26, 0.27, 0.285)
J2 = (0.36, 0.27, 0.285)
J1OUT = (0.27, 0.33, 0.335)  # where the bundle turns up after leaving the plug

# Shared bundles. The front bundle runs forward under the intake manifold, the rear one back along the intake side
# to the gear housing and over its top to the exhaust side; the injector harness runs under the valve cover.
TRUNKS = {
    "F": [(0.30, 0.425, 0.335), (0.40, 0.452, 0.345)],
    "R": [(0.21, 0.432, 0.335), (0.05, 0.452, 0.34), (-0.20, 0.452, 0.34), (-0.40, 0.455, 0.345), (-0.53, 0.50, 0.33),
          (-0.565, 0.62, 0.26), (-0.575, 0.74, 0.18), (-0.58, 0.80, 0.05)],
}
INJT = [(-0.50, 0.588, 0.12)] + [(round(CX(5) + k * 0.096, 3), 0.588, 0.105) for k in range(11)]

# 3-wire 5 V sensors (A), 2-wire speed sensors (C), 2-wire thermistors (B), actuators (A, D).
_RAD = (0, -0.817, 0.577)  # crank sensor axis (radial on the flywheel housing)
_CK = tuple(-0.655 * (i == 0) + _RAD[i] * 0.31 for i in range(3))
ROUTES = [
    dict(cid="map", comp="Boost (MAP) sensor", pins=["12", "27", "33"], compPos=(0.2, 0.596, 0.27),
         nodes=[("X1", "Inline connector X1 (under the intake manifold)", (0.235, 0.47, 0.352)),
                ("C1", "Boost sensor connector", (0.2, 0.632, 0.282))],
         segs=[("ECM → X1, main engine harness (front branch)", "F", 1, [(0.24, 0.452, 0.35)]),
               ("X1 → up the side of the intake manifold", None, 0, [(0.23, 0.56, 0.352), (0.21, 0.63, 0.32)])]),
    dict(cid="oilp", comp="Oil pressure sensor", pins=["8", "14", "33"], compPos=(0.03, 0.27, 0.23),
         nodes=[("X1", "Inline connector X1 (above the fuel filter head)", (0.10, 0.37, 0.335)),
                ("C1", "Oil pressure sensor connector", (0.072, 0.27, 0.232))],
         segs=[("ECM → X1, main engine harness (rear branch)", "R", 1, [(0.14, 0.41, 0.34)]),
               ("X1 → oil pressure sensor, beside the fuel filter head", None, 0, [(0.09, 0.32, 0.29), (0.085, 0.28, 0.25)])]),
    dict(cid="rail", comp="Rail pressure sensor", pins=["12", "41", "33"], compPos=(-0.475, 0.36, 0.215),
         nodes=[("X1", "Inline connector X1 (rear of the intake manifold)", (-0.47, 0.462, 0.335)),
                ("C1", "Rail pressure sensor connector", (-0.522, 0.36, 0.215))],
         segs=[("ECM → X1, main engine harness (rear branch)", "R", 3, [(-0.40, 0.456, 0.348)]),
               ("X1 → rear end of the common rail", None, 0, [(-0.52, 0.44, 0.26), (-0.545, 0.385, 0.222)])]),
    dict(cid="ect", comp="Coolant temp sensor", pins=["21", "47"], compPos=(0.6, 0.48, 0.135),
         nodes=[("X1", "Inline connector X1 (front of the intake manifold)", (0.48, 0.475, 0.378)),
                ("C1", "Coolant temp sensor connector", (0.6, 0.48, 0.178))],
         segs=[("ECM → X1, main engine harness (front branch)", "F", 2, [(0.44, 0.462, 0.372)]),
               ("X1 → over the alternator to the thermostat housing", None, 0, [(0.52, 0.505, 0.30), (0.57, 0.497, 0.225)])]),
    dict(cid="crank", comp="Crank speed sensor", pins=["18", "19"], compPos=_CK,
         nodes=[("X1", "Inline connector X1 (rear left of block, outside the air compressor)", (-0.50, 0.10, 0.445)),
                ("C1", "Crank sensor connector", tuple(_CK[i] + _RAD[i] * 0.045 for i in range(3)))],
         segs=[("ECM → X1, main harness then down outside the air compressor", "R", 4, [(-0.48, 0.44, 0.43), (-0.50, 0.30, 0.445)]),
               ("X1 → past the starter to the flywheel housing", None, 0, [(-0.56, -0.12, 0.445), (-0.62, -0.24, 0.37), tuple(_CK[i] + _RAD[i] * 0.09 for i in range(3))])]),
    dict(cid="cam", comp="Cam speed sensor", pins=["24", "25"], compPos=(-0.595, 0.605, 0.148),
         nodes=[("X1", "Inline connector X1 (rear left corner)", (-0.55, 0.57, 0.31)),
                ("C1", "Cam sensor connector", (-0.595, 0.605, 0.185))],
         segs=[("ECM → X1, main engine harness (rear branch)", "R", 5, [(-0.545, 0.54, 0.335)]),
               ("X1 → rear gear housing", None, 0, [(-0.585, 0.60, 0.25)])]),
    dict(cid="thr", comp="Intake throttle actuator", pins=["12", "35", "33"], compPos=(0.48, 0.675, 0.355),
         nodes=[("X1", "Inline connector X1 (front left, below the throttle)", (0.44, 0.53, 0.37)),
                ("C1", "Throttle actuator connector", (0.505, 0.735, 0.362))],
         segs=[("ECM → X1, main engine harness (front branch)", "F", 2, [(0.43, 0.48, 0.365)]),
               ("X1 → up beside the air inlet to the throttle", None, 0, [(0.45, 0.64, 0.395), (0.49, 0.74, 0.38)])]),
    dict(cid="egr", comp="EGR valve actuator", pins=["12", "37", "33"], compPos=(0.555, 0.665, -0.2),
         nodes=[("X1", "Inline connector X1 (front left, beside the throttle)", (0.405, 0.62, 0.395)),
                ("C1", "EGR valve connector", (0.582, 0.712, -0.172))],
         segs=[("ECM → X1, main engine harness (front branch)", "F", 2, [(0.41, 0.50, 0.385)]),
               ("X1 → over the front of the valve cover → EGR valve", None, 0, [(0.40, 0.74, 0.37), (0.41, 0.785, 0.22), (0.47, 0.775, 0.08), (0.51, 0.755, -0.02), (0.54, 0.745, -0.11)])]),
    dict(cid="vgt", comp="VGT actuator", pins=["8", "39", "33"], compPos=(-0.09, 0.78, -0.21),
         nodes=[("X1", "Inline connector X1 (top of the rear gear housing)", (-0.575, 0.80, -0.06)),
                ("X2", "Inline connector X2 (behind the CCV filter)", (-0.42, 0.835, -0.17)),
                ("C1", "VGT actuator connector", (-0.055, 0.835, -0.2))],
         segs=[("ECM → X1: main harness along the block, up and over the rear gear housing", "R", 8, [(-0.58, 0.80, -0.01)]),
               ("X1 → X2, across the top of the rear housing", None, 0, [(-0.53, 0.82, -0.13)]),
               ("X2 → turbo actuator (hot zone)", None, 0, [(-0.3, 0.845, -0.19), (-0.15, 0.85, -0.2)])]),
]
SLEEVE = {"vgt": {3: "heat"}, "egr": {2: "heat"}}
for i in range(6):
    xi = CX(i)
    ROUTES.append(dict(cid=f"inj{i+1}", comp=f"Injector {i+1} (cylinder {i+1})", pins=[str(47 + (i + 1) * 2), str(48 + (i + 1) * 2)],
                       compPos=(xi, 0.574, -0.02), under=["s2", "c2", "comp"],
                       nodes=[("X1", "Injector harness pass-through connector (rear of the head)", (-0.545, 0.53, 0.2)),
                              ("C1", f"Injector {i+1} connector", (xi, 0.574, 0.024))],
                       segs=[("ECM → injector pass-through, main engine harness", "R", 4, [(-0.545, 0.47, 0.30)]),
                             (f"Under the valve cover: injector harness → injector {i+1}", "I", None, [(xi, 0.58, 0.07)])]))


def route_via(rt):
    """Expand each segment to its full list of via points (shared bundle prefix + its own points)."""
    out = []
    for name, tk, k, own in rt["segs"]:
        if tk == "I":
            pre = [q for q in INJT if q[0] <= rt["compPos"][0] + 0.061]
        elif tk:
            pre = TRUNKS[tk][:k]
        else:
            pre = []
        out.append((name, [list(q) for q in pre] + [list(q) for q in own], tk, len(pre)))
    return out


def export_json(path):
    routes = []
    for rt in ROUTES:
        segs = []
        for j, (name, via, tk, npre) in enumerate(route_via(rt)):
            s = {"name": name, "via": via}
            sv = SLEEVE.get(rt["cid"], {}).get(j + 1)
            if sv:
                s["sleeve"] = sv
            segs.append(s)
        nodes = [{"id": "J1", "name": "ECM engine harness connector", "pos": list(J1), "pins": rt["pins"]}]
        nodes += [{"id": i, "name": n, "pos": list(p)} for i, n, p in rt["nodes"]]
        r = {"cid": rt["cid"], "module": "Engine ECM", "comp": rt["comp"], "modPos": list(ECM_POS), "nodes": nodes, "segs": segs,
             "compPos": list(rt["compPos"])}
        if rt.get("under"):
            r["under"] = rt["under"]
        routes.append(r)
    trunks = [{"cid": "map", "j": 0, "r": 0.012, "pts": [list(q) for q in TRUNKS["F"]]},
              {"cid": "oilp", "j": 0, "r": 0.012, "pts": [list(q) for q in TRUNKS["R"]]},
              {"cid": "inj1", "j": 1, "r": 0.0075, "pts": [list(q) for q in INJT]}]
    data = {"note": "Generated by tools/engine-model/harness.py. Model coordinates (crank centerline y = 0).",
            "ecm": {"pos": list(ECM_POS), "j1": list(J1), "j2": list(J2)}, "routes": routes, "trunks": trunks}
    with open(path, "w") as f:
        json.dump(data, f, indent=1)


# ------------------------------------------------------------------ geometry
def _basis(d, up=None):
    z = Vector(d).normalized()
    up = Vector(up or ((0, 1, 0) if abs(z.y) < 0.9 else (1, 0, 0)))
    x = up.cross(z).normalized()
    y = z.cross(x).normalized()
    m = Matrix((x, y, z)).transposed()
    return m


def obox(s, p, d, surf, sub, ex, r=0.0015, up=None, name="obox"):
    """Box of size s (x, y across; z along d) centered at p, its z axis along d."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    if r > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=r, segments=2, affect="EDGES", profile=0.5)
    bmesh.ops.transform(bm, matrix=_basis(d, up).to_4x4(), verts=bm.verts)
    return mk(bm, name, surf, sub, ex, p, angle=35)


def ocyl(r, length, p, d, surf, sub, ex, seg=16, name="ocyl"):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=length)
    bmesh.ops.transform(bm, matrix=_basis(d).to_4x4(), verts=bm.verts)
    return mk(bm, name, surf, sub, ex, p, angle=35)


def loom(pts, r, sub, ex, rib=True):
    path = catmull(pts, max(24, int(sum((Vector(pts[i + 1]) - Vector(pts[i])).length for i in range(len(pts) - 1)) / 0.004)))
    if rib:  # convoluted (split) loom: ripple the radius every ~4 mm
        n = len(path)
        return sweep(path, lambda t: r * (1 + 0.1 * math.cos(t * n * math.pi)), "loom", sub, ex, rseg=10)
    return sweep(path, r, "loom", sub, ex, rseg=10)


WIRE_COL = {3: ["wire_red", "wire_org", "wire_gry"], 2: ["wire_org", "wire_gry"]}


def connector(p, d, nw, sub, ex, sensor_end=False):
    """Deutsch-style sealed connector centered at p with its mating axis along d (an inline pair: gray receptacle,
    black plug, orange wedge lock, latch). At a sensor only the harness plug is built, its nose at p pointing along -d."""
    P, D = Vector(p), Vector(d).normalized()
    w = (0.011 if nw == 2 else 0.013) + 0.0045 * nw
    L = 0.028
    m = _basis(D)
    if sensor_end:
        obox((w, 0.016, L * 0.62), P + D * L * 0.31, D, "plastic", sub, ex, name="conn")
        obox((0.006, 0.003, 0.016), P + m @ Vector((0, 0.0095, 0)) + D * L * 0.3, D, "conn_gray", sub, ex, r=0.0006, name="latch")
        ocyl(w * 0.32, 0.004, P + D * (L * 0.62 + 0.002), D, "rubber", sub, ex, seg=14)
        return
    obox((w, 0.017, L * 0.55), P - D * L * 0.22, D, "conn_gray", sub, ex, name="conn")
    obox((w * 0.92, 0.015, L * 0.5), P + D * L * 0.25, D, "plastic", sub, ex, name="conn")
    obox((w * 0.5, 0.004, 0.012), P + D * 0.004 + m @ Vector((0, 0.0095, 0)), D, "conn_orange", sub, ex, r=0.0008, name="lock")
    obox((0.006, 0.003, 0.018), P + m @ Vector((0, 0.010, 0)) - D * 0.004, D, "plastic", sub, ex, r=0.0006, name="latch")
    for rp, s in ((P - D * L * 0.5, -1), (P + D * L * 0.5, 1)):  # rear seals where the wires enter
        ocyl(w * 0.32, 0.004, rp + D * s * 0.002, D, "rubber", sub, ex, seg=14)


def wire_tail(a, b, nw, sub, ex):
    """Short run of bare wires between a connector's rear and the loom end, taped where the loom starts."""
    A, B = Vector(a), Vector(b)
    D = (B - A).normalized()
    m = _basis(D)
    for k in range(nw):
        off = m @ Vector(((k - (nw - 1) / 2) * 0.0032, 0, 0))
        tube([A + off, A.lerp(B, 0.5) + off * 0.6, B + off * 0.3], 0.0011, WIRE_COL[min(3, max(2, nw))][k % 3 if nw == 3 else k % 2], sub, ex, rseg=6, n=10)


def tape(p, d, r, sub, ex, length=0.016):
    ocyl(r * 1.15, length, p, d, "tape", sub, ex, seg=14)


def pclip(p, d, r, toward, sub, ex):
    """Steel P-clip with a rubber cushion around the loom at p (axis d), bolted on the side `toward` (unit vector)."""
    P, D, T = Vector(p), Vector(d).normalized(), Vector(toward).normalized()
    torus(r * 1.25, r * 0.22, (0, 0, 0), "z", "steel", sub, ex, seg=20, rseg=5, name="clip").matrix_world = Matrix.Translation(P) @ _basis(D).to_4x4()
    obox((r * 2.6, r * 0.5, r * 1.6), P + T * r * 2.0, D, "steel", sub, ex, r=0.0006, up=T, name="cliptab")
    bolt(tuple(P + T * r * 2.6 + D.cross(T).normalized() * 0.0), _dir_key(T), 0.0055, sub, ex)


def _dir_key(v):
    ax = max(range(3), key=lambda i: abs(v[i]))
    return ("x", "y", "z")[ax] if v[ax] > 0 else ("-x", "-y", "-z")[ax]


NW = {"map": 3, "oilp": 3, "rail": 3, "thr": 3, "egr": 3, "vgt": 3, "ect": 2, "crank": 2, "cam": 2}


def build():
    set_comp("harness")
    mx, bx, ix = (0, 0.12, 0.25), (0, 0.2, 0.32), (0, 0.32, 0.05)
    # ECM end: the J1 plug (engine harness) and J2 plug (vehicle harness) seated on the module's headers
    for jp in (J1, J2):
        P = Vector(jp)
        obox((0.052, 0.04, 0.026), P, (0, 0, 1), "plastic", "hMain", mx, up=(0, 1, 0), name="j1")
        obox((0.034, 0.03, 0.006), P + Vector((0, 0, 0.015)), (0, 0, 1), "conn_gray", "hMain", mx, up=(0, 1, 0), name="j1")
        bolt(tuple(P + Vector((0, 0, 0.019))), "z", 0.0055, "hMain", mx)
    # vehicle harness: from J2 up and back along the block to the rear, where it leaves toward the cab bulkhead
    vh = [(J2[0], J2[1], J2[2] + 0.03), (0.37, 0.33, 0.34), (0.33, 0.40, 0.38), (0.10, 0.43, 0.395), (-0.30, 0.43, 0.40),
          (-0.46, 0.43, 0.45), (-0.62, 0.47, 0.49)]
    loom(vh, 0.011, "hMain", mx)
    tape(Vector(vh[1]), (0, 1, 0.3), 0.012, "hMain", mx, length=0.03)
    connector(Vector(vh[-1]) + Vector((-0.03, 0.006, 0.01)), (-0.95, 0.15, 0.3), 3, "hMain", mx)
    # shared bundles
    for key in ("F", "R"):
        pts = [(J1[0], J1[1], J1[2] + 0.03), J1OUT] + list(TRUNKS[key])
        loom(pts, 0.012, "hMain", mx)
        tape(Vector(TRUNKS[key][-1]), Vector(TRUNKS[key][-1]) - Vector(TRUNKS[key][-2]), 0.012, "hMain", mx)
    tape(Vector(J1OUT), (0, 1, 0.3), 0.013, "hMain", mx, length=0.03)
    for p, d, t in [((0.12, 0.452, 0.34), (1, 0, 0), (0, -0.4, -1)), ((-0.30, 0.452, 0.34), (1, 0, 0), (0, -0.4, -1)),
                    ((-0.57, 0.68, 0.22), (0, 1, -0.6), (1, 0, 0)), ((0.36, 0.445, 0.335), (1, 0, 0), (0, -0.4, -1))]:
        pclip(p, d, 0.012, t, "hMain", mx)
    # injector harness under the valve cover, from the pass-through along the head
    loom(INJT, 0.0075, "hInj", ix, rib=False)
    for k in range(0, len(INJT), 2):
        tape(Vector(INJT[k]), (1, 0, 0), 0.0075, "hInj", ix, length=0.008)
    # circuits: branches, inline connectors and the component plugs
    for rt in ROUTES:
        cid = rt["cid"]
        inj = cid.startswith("inj")
        nw = 2 if inj else NW[cid]
        nodes = [("J1", "", J1)] + rt["nodes"]
        segs = route_via(rt)
        sub = "hInj" if inj else "hBranch"
        exx = ix if inj else bx
        for j, (name, via, tk, npre) in enumerate(segs):
            a, b = Vector(nodes[j][2]), Vector(nodes[j + 1][2])
            if inj and j == 0:
                if cid != "inj1":
                    continue  # one pass-through feeds all six
                sub_j, ex_j = "hMain", mx
            else:
                sub_j, ex_j = sub, exx
            if inj and j == 1:
                start = Vector(via[npre - 1]) if npre else a
                own = [Vector(q) for q in via[npre:]]
                pts = [start] + own + [b + Vector((0, 0.012, 0.012))]
                tube(pts, 0.004, "loom", sub_j, ex_j, rseg=8)
                tape(start, (0, -0.2, -1), 0.0045, sub_j, ex_j, length=0.008)
                continue
            if npre:  # breaks out of a shared bundle: start at the last shared point
                start = Vector(via[npre - 1])
                tape(start, Vector(via[npre]) - start if len(via) > npre else b - start, 0.0062, sub_j, ex_j)
                own = [Vector(q) for q in via[npre:]]
            else:
                start = None
                own = [Vector(q) for q in via]
            d_in = ((own[0] if own else b) - (start if start is not None else a)).normalized()
            pts = ([start] if start is not None else [a]) + own + [b]
            # loom stops short of each connector; bare wires bridge the gap
            if start is None:
                pts[0] = a + ((own[0] if own else b) - a).normalized() * 0.032
            pts[-1] = b - (b - (own[-1] if own else pts[0])).normalized() * 0.032
            loom(pts, 0.0058, sub_j, ex_j)
            if start is None:
                wire_tail(a + ((own[0] if own else b) - a).normalized() * 0.016, pts[0], nw, sub_j, ex_j)
            wire_tail(b - (b - (own[-1] if own else pts[0])).normalized() * 0.016, pts[-1], nw, sub_j, ex_j)
            if rt.get("cid") in SLEEVE and SLEEVE[cid].get(j + 1) == "heat":
                tube(pts[1:-1] if len(pts) > 3 else pts, 0.0085, "heat_sleeve", sub_j, ex_j, rseg=10)
        # connectors at every node after J1
        for j, (nid, nname, pos) in enumerate(rt["nodes"]):
            if inj and nid == "X1" and cid != "inj1":
                continue
            P = Vector(pos)
            prev = Vector(segs[j][1][-1]) if segs[j][1] else Vector(nodes[j][2])
            if nid == "C1":
                d = (P - Vector(rt["compPos"])).normalized()
                connector(P, d, nw, "hInj" if inj else "hBranch", exx, sensor_end=True)
            else:
                nxt = Vector(segs[j + 1][1][0]) if segs[j + 1][1] else Vector(rt["nodes"][j + 1][2])
                d = (nxt - prev).normalized()
                connector(P, d, nw if not inj else 2, "hMain" if inj else "hBranch", mx if inj else bx)


def check(paths=None):
    """Clearance report: for every harness run, the closest approach to the rest of the engine (minus the loom radius)."""
    import bpy
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    verts, polys, owner = [], [], []
    for o in bpy.data.objects:
        if o.type != "MESH" or o.get("comp") in (None, "harness") or o.get("sub") == "ecmHarness":
            continue
        me = o.evaluated_get(dg).to_mesh()
        mw = o.matrix_world
        base = len(verts)
        verts += [mw @ v.co for v in me.vertices]
        polys += [[base + i for i in p.vertices] for p in me.polygons]
        owner += [f"{o.get('comp')}.{o.get('sub', '')}"] * len(me.polygons)
        o.evaluated_get(dg).to_mesh_clear()
    bvh = BVHTree.FromPolygons(verts, polys)
    runs = []
    for key in ("F", "R"):
        runs.append((f"trunk {key}", 0.012, [(J1[0], J1[1], J1[2] + 0.03), J1OUT] + list(TRUNKS[key])))
    runs.append(("injector harness", 0.0075, INJT))
    for rt in ROUTES:
        nodes = [J1] + [n[2] for n in rt["nodes"]]
        for j, (name, via, tk, npre) in enumerate(route_via(rt)):
            pts = [nodes[j]] + via + [nodes[j + 1]]
            runs.append((f"{rt['cid']} S{j+1}", 0.0058, pts[max(0, npre):]))
        for (nid, nname, pos) in rt["nodes"]:
            loc, nrm, idx, dist = bvh.find_nearest(Vector(pos))
            print(f"   {rt['cid']:5s} {nid}: {dist*1000:6.1f} mm from a surface")
    for name, r, pts in runs:
        path = catmull(pts, 80)
        worst = (1e9, None, "")
        for i, p in enumerate(path):
            if (p - Vector(pts[0])).length < 0.025 or (p - Vector(pts[-1])).length < 0.025:
                continue
            loc, nrm, idx, dist = bvh.find_nearest(p)
            if dist - r < worst[0]:
                worst = (dist - r, p, owner[idx])
        flag = "  <-- CLIPS" if worst[0] < -0.001 else ""
        print(f"{name:22s} min clearance {worst[0]*1000:6.1f} mm at {tuple(round(v, 3) for v in worst[1])} {worst[2]}{flag}")


if __name__ == "__main__":
    import sys
    import bpy
    sys.path.insert(0, HERE)
    if "--json" in sys.argv:
        export_json(os.path.join(HERE, "..", "..", "src", "ui", "engine-harness.json"))
        print("wrote engine-harness.json")
    if "--check" in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "out", "engine_geo.blend"))
        check()
