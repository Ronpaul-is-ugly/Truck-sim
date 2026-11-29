"""Two-piece main driveshaft with center carrier bearing, slip yokes and U-joints, and the inter-axle shaft.
Each shaft is a node with its local +x along the shaft, so the app spins it about local x."""
import math
from lib import *
from tag import comp, pick, flags, spin_group, td
from layout import *


def seg(a, b):
    (x0, y0), (x1, y1) = J[a], J[b]
    L = math.hypot(x1 - x0, y1 - y0)
    return (x0, y0), L, math.atan2(y1 - y0, x1 - x0)


def ears(x, plane, r=0.055, surf="forged", sub="yoke", w=0.032):
    """Yoke ears straddling a U-joint at local x (plane 'y' or 'z' = direction of the bearing bores)."""
    for s in (1, -1):
        p = (x, s * r, 0) if plane == "y" else (x, 0, s * r)
        box((0.075, 0.03 if plane == "y" else w, w if plane == "y" else 0.03), p, surf, sub, r=0.008)


def driveshaft():
    comp("driveshaft")
    # front shaft: tube yoke at the transmission, tube, carrier stub, end yoke
    td("dsFront")
    (x0, y0), L, a = seg("j0", "j1")
    g = spin_group("ds_front", (x0, y0, 0), "ds", rot=(0, 0, a))
    lc = (x0 - CARRIER_X) / abs(math.cos(a))
    with in_group(g):
        ears(0.015, "z")
        cyl(0.05, 0.05, (0.07, 0, 0), "x", "forged", "front", seg=28)
        cyl(0.063, 0.02, (0.1, 0, 0), "x", "forged", "front", seg=32)
        cyl(0.06, lc - 0.2, (0.1 + (lc - 0.2) / 2, 0, 0), "x", "ds_paint", "front", seg=36, cap=False)
        torus(0.06, 0.006, (0.11, 0, 0), "x", "forged", "front", seg=36, rseg=6)  # weld beads
        torus(0.06, 0.006, (lc - 0.1, 0, 0), "x", "forged", "front", seg=36, rseg=6)
        cyl(0.063, 0.02, (lc - 0.09, 0, 0), "x", "forged", "front", seg=32)
        cyl(0.035, L - lc + 0.06, (lc - 0.03 + (L - lc) / 2, 0, 0), "x", "journal", "front", seg=24)
        box((0.04, 0.004, 0.03), (0.6, 0.061, 0), "steel", "front", r=0.001)  # balance weights
        box((0.04, 0.004, 0.03), (lc - 0.35, -0.061, 0.01), "steel", "front", r=0.001)
        cyl(0.05, 0.03, (L - 0.075, 0, 0), "x", "forged", "front", seg=28)
        ears(L - 0.015, "z")
        box((0.03, 0.005, 0.006), (0.3, 0.063, 0), "yellow", "front")
    # rear shaft: slip yoke at the front (splined into the tube shaft), tube, weld yoke at the axle
    td("dsRear")
    (x0, y0), L, a = seg("j1", "j2")
    g = spin_group("ds_rear", (x0, y0, 0), "ds", rot=(0, 0, a))
    with in_group(g):
        ears(0.015, "y")
        cast([cyl(0.052, 0.17, (0.13, 0, 0), "x", "forged", seg=32), cyl(0.06, 0.03, (0.06, 0, 0), "x", "forged", seg=32)],
             "slip", "forged", "slip", voxel=0.0025, smooth=3, target=2500)
        bolt((0.215, 0, 0.05), "z", 0.004, "slip", kind="plug")  # spline grease fitting
        lathe([(0.04, 0), (0.05, 0.005), (0.045, 0.02), (0.05, 0.035), (0.045, 0.05), (0.04, 0.06)], (0.215, 0, 0), "rubber", "slip", axis="x", seg=28)  # seal boot
        cyl(0.04, 0.12, (0.3, 0, 0), "x", "journal", "slip", seg=24)
        cyl(0.063, 0.02, (0.37, 0, 0), "x", "forged", "rear", seg=32)
        cyl(0.06, L - 0.5, (0.38 + (L - 0.5) / 2, 0, 0), "x", "ds_paint", "rear", seg=36, cap=False)
        torus(0.06, 0.006, (0.385, 0, 0), "x", "forged", "rear", seg=36, rseg=6)
        torus(0.06, 0.006, (L - 0.125, 0, 0), "x", "forged", "rear", seg=36, rseg=6)
        cyl(0.063, 0.02, (L - 0.11, 0, 0), "x", "forged", "rear", seg=32)
        cyl(0.05, 0.05, (L - 0.075, 0, 0), "x", "forged", "rear", seg=28)
        ears(L - 0.015, "y")
        box((0.04, 0.004, 0.03), (0.9, 0.061, 0), "steel", "rear", r=0.001)
        box((0.03, 0.005, 0.006), (0.6, 0.063, 0), "yellow", "rear")
    # inter-axle shaft (forward-rear thru-shaft to rear-rear pinion)
    td("dsInter")
    (x0, y0), L, a = seg("j3", "j4")
    g = spin_group("ds_inter", (x0, y0, 0), "ia", rot=(0, 0, a))
    with in_group(g):
        ears(0.015, "z", r=0.048)
        cyl(0.045, 0.14, (0.11, 0, 0), "x", "forged", "inter", seg=28)
        lathe([(0.034, 0), (0.042, 0.005), (0.038, 0.016), (0.042, 0.028), (0.034, 0.04)], (0.18, 0, 0), "rubber", "inter", axis="x", seg=24)
        cyl(0.034, 0.1, (0.26, 0, 0), "x", "journal", "inter", seg=20)
        cyl(0.045, L - 0.42, (0.31 + (L - 0.42) / 2, 0, 0), "x", "ds_paint", "inter", seg=28)
        cyl(0.042, 0.05, (L - 0.075, 0, 0), "x", "forged", "inter", seg=24)
        ears(L - 0.015, "z", r=0.048)


def ujoint():
    comp("ujoint")
    for jn, key, after in (("j0", "ds", "j1"), ("j1", "ds", "j2"), ("j2", "ds", "j1"), ("j3", "ia", "j4"), ("j4", "ia", "j3")):
        (x0, y0) = J[jn]
        (x1, y1) = J[after]
        a = math.atan2(y1 - y0, x1 - x0) if jn not in ("j2", "j4") else math.atan2(y0 - y1, x0 - x1)
        r = 0.048 if key == "ia" else 0.055
        td({"j0": "dsFront", "j1": "dsFront", "j2": "dsRear", "j3": "dsInter", "j4": "dsInter"}[jn])
        g = spin_group("uj_" + jn, (x0, y0, 0), key, rot=(0, 0, a))
        with in_group(g):
            cast([cyl(0.017, 2 * r - 0.02, (0, 0, 0), "y", "forged", seg=16), cyl(0.017, 2 * r - 0.02, (0, 0, 0), "z", "forged", seg=16),
                  box((0.04, 0.04, 0.04), (0, 0, 0), "forged", r=0.012)], "cross", "forged", "cross", voxel=0.0018, smooth=3, target=1600)
            for d in ("y", "-y", "z", "-z"):
                v = {"y": (0, 1, 0), "-y": (0, -1, 0), "z": (0, 0, 1), "-z": (0, 0, -1)}[d]
                cyl(0.022, 0.028, (0, v[1] * r, v[2] * r), d.strip("-"), "steel", "caps", seg=20, bevel=0.003)
            bolt((0.0, 0.0, 0.0), "x", 0.004, "cross", kind="plug")  # grease zerk
            if jn in ("j0", "j2"):  # half-round bearing straps on the yoke ears
                for s in (1, -1):
                    box((0.012, 0.004, 0.05), (-0.012, s * (r + 0.018), 0), "steel", "caps", r=0.001)


def carrier():
    comp("carrier")
    td("dsFront")
    (x0, y0), L, a = seg("j0", "j1")
    yc = y0 + (CARRIER_X - x0) * math.tan(a)
    torus(0.07, 0.025, (CARRIER_X, yc, 0), "x", "rubber", "cushion", seg=40, rseg=12)
    cyl(0.05, 0.045, (CARRIER_X, yc, 0), "x", "steel", "bearing", seg=28)
    cyl(0.1, 0.06, (CARRIER_X, yc, 0), "x", "paint_black", "bracket", seg=40, cap=False)
    # bracket: band around the cushion and two feet bolted to the crossmember
    for s in (1, -1):
        box((0.06, 0.14, 0.012), (CARRIER_X, yc - 0.1, s * 0.1), "paint_black", "bracket", r=0.003)
        box((0.012, 0.05, 0.08), (CARRIER_X + 0.04, yc - 0.17, s * 0.13), "paint_black", "bracket", r=0.003)
        bolt((CARRIER_X + 0.045, yc - 0.17, s * 0.13), "-x", 0.008, "bracket")
    box((0.06, 0.012, 0.21), (CARRIER_X, yc - 0.105, 0), "paint_black", "bracket", r=0.003)
    bolt((CARRIER_X, yc + 0.07, 0.04), "y", 0.004, "bearing", kind="plug")
