"""Front of the engine (belt drive, damper, water pump, front cover), the intake-side accessories (ECM, oil module,
fuel filters, starter, air compressor) and the rear (flywheel, flywheel housing with the rear gear train)."""
import math
from mathutils import Vector
from lib import *
from parts_core import CX, BULK, DECK, HEAD_TOP, BELT_X


def poly_v_pulley(r, w, p, surf, sub, ex, ribs=6, seg=48):
    """Pulley with poly-V grooves turned into the rim, as one lathe profile."""
    pts = [(0, -w / 2), (r - 0.004, -w / 2), (r + 0.002, -w / 2 + 0.002)]
    pitch = (w - 0.006) / ribs
    for k in range(ribs):
        y = -w / 2 + 0.003 + k * pitch
        pts += [(r, y), (r - 0.003, y + pitch / 2)]
    pts += [(r, w / 2 - 0.003), (r + 0.002, w / 2 - 0.002), (r - 0.004, w / 2), (0, w / 2)]
    return lathe(pts, p, surf, sub, ex, "x", seg)


def belt():
    set_comp("belt")
    P = {"crank": (0, 0, 0.1), "ac": (0.05, -0.29, 0.058), "idler": (0.24, -0.24, 0.032), "wp": (0.3, -0.04, 0.07), "alt": (0.42, 0.27, 0.036), "tens": (0.17, 0.2, 0.034)}
    pts = []
    for y, z, r in P.values():
        for k in range(64):
            a = k / 64 * math.tau
            pts.append((z + math.cos(a) * (r + 0.004), y + math.sin(a) * (r + 0.004)))
    pts.sort()
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    hull = lo[:-1] + hi[:-1]
    # resample evenly
    path = [Vector((BELT_X, y, z)) for z, y in hull]
    dense = []
    for i in range(len(path)):
        a, b = path[i], path[(i + 1) % len(path)]
        n = max(1, int((b - a).length / 0.008))
        dense += [a.lerp(b, k / n) for k in range(n)]
    # belt cross section: flat back with ribs on the inside
    prof = [(-0.0035, -0.012), (-0.0035, 0.012), (0.0005, 0.012)]
    for k in range(6):
        z0 = 0.012 - k * 0.004
        prof += [(0.0005, z0 - 0.0005), (0.003, z0 - 0.002), (0.0005, z0 - 0.0035)]
    prof += [(0.0005, -0.012)]
    sweep(dense, 1.0, "rubber", "bBelt", (0.25, 0, 0), closed=True, cap=False, profile=[(y, x) for x, y in prof], name="belt")
    ty, tz, tr = P["tens"]
    te = (0.15, 0.08, 0.1)
    cast([cyl(0.04, 0.05, (0.64, ty + 0.06, tz + 0.06), "x", "alu", seg=28), box((0.016, 0.1, 0.03), (0.68, ty + 0.03, tz + 0.03), "alu", rot=(math.pi / 4, 0, 0))], "tens", "alu_cast", "bTensioner", te, voxel=0.0022, target=3000)
    with spin_wrap("tspin", (BELT_X, ty, tz), spin="belt", ratio=round(0.1 / tr, 4), axis="x"):
        poly_v_pulley(tr, 0.028, (BELT_X, ty, tz), "steel", "bTensioner", te, ribs=1, seg=36)
        cyl(tr * 0.5, 0.03, (BELT_X, ty, tz), "x", "bolt", "bTensioner", te, seg=20)
        bolt((BELT_X + 0.018, ty, tz), "x", 0.007, "bTensioner", te)
    box((0.002, 0.012, 0.003), (0.666, ty + 0.1, tz + 0.06), "yellow", "bTensioner", te)
    iy, iz, ir = P["idler"]
    ie = (0.15, 0.05, -0.1)
    with spin_wrap("ispin", (BELT_X, iy, iz), spin="belt", ratio=round(0.1 / ir, 4), axis="x"):
        poly_v_pulley(ir, 0.028, (BELT_X, iy, iz), "steel", "bIdler", ie, ribs=1, seg=36)
        cyl(ir * 0.5, 0.03, (BELT_X, iy, iz), "x", "bolt", "bIdler", ie, seg=20)
        bolt((BELT_X + 0.018, iy, iz), "x", 0.007, "bIdler", ie)
    box((0.11, 0.03, 0.03), (0.66, iy, iz), "alu_cast", "bIdler", ie, r=0.006)






def ecm():
    set_comp("ecm")
    ee = (0, 0.05, 0.25)
    parts = [box((0.17, 0.16, 0.03), (0.31, 0.225, 0.232), "alu")]
    for k in range(7):
        parts.append(box((0.15, 0.006, 0.012), (0.31, 0.165 + k * 0.02, 0.252), "alu"))
    cast(parts, "ecm", "ecm_alu", "ecmBox", ee, voxel=0.0016, smooth=2, target=5600)
    for dx, dy in ((0.07, 0.065), (-0.07, 0.065), (0.07, -0.065), (-0.07, -0.065)):
        cyl(0.01, 0.012, (0.31 + dx, 0.225 + dy, 0.211), "z", "rubber", "ecmBox", ee, seg=12)
    for x in (0.26, 0.36):  # J1 (engine harness) and J2 (vehicle harness) headers on the outer face
        box((0.05, 0.036, 0.012), (x, 0.27, 0.264), "plastic", "ecmBox", ee, r=0.003)
        box((0.044, 0.03, 0.002), (x, 0.27, 0.271), "conn_gray", "ecmBox", ee)
    for x in (0.2, 0.42):
        tube([(0.31 + (x - 0.31) * 0.4, 0.21, 0.214), (x, 0.2, 0.213)], 0.004, "hose", "ecmBox", ee, rseg=6)
    box((0.08, 0.04, 0.001), (0.31, 0.2, 0.2481), "label", "ecmBox", ee)






def damper():
    set_comp("damper")
    spin = group("dspin", (0, 0, 0), spin="crank")
    with in_group(spin):
        lathe([(0.05, -0.028), (0.145, -0.028), (0.15, -0.023), (0.15, 0.023), (0.145, 0.028), (0.05, 0.028), (0.05, -0.028)], (0.66, 0, 0), "paint_black", "dHousing", (0.08, 0, 0), "x", 72)
        torus(0.12, 0.003, (0.689, 0, 0), "x", "paint_black", "dHousing", (0.08, 0, 0), seg=60, rseg=6)
        box((0.004, 0.02, 0.006), (0.69, 0.13, 0), "yellow", "dHousing", (0.08, 0, 0))
        box((0.002, 0.03, 0.04), (0.6895, -0.09, 0.05), "label", "dHousing", (0.08, 0, 0))
        poly_v_pulley(0.1, 0.05, (0.72, 0, 0), "steel", "dPulley", (0.18, 0, 0), ribs=8, seg=64)
        cyl(0.045, 0.02, (0.755, 0, 0), "x", "steel", "dPulley", (0.18, 0, 0), seg=28)
        bolt_circle_x(0.769, 0, 0, 0.032, 6, "x", 0.007, "dPulley", (0.18, 0, 0), kind="12pt")




def front_cover():
    set_comp("frontCover")
    ex = (0.12, 0, 0)
    parts = [box((0.02, 0.44, 0.36), (0.575, 0.17, 0), "alu")]
    for y in (0.0, 0.3):
        parts.append(box((0.014, 0.014, 0.3), (0.587, y, 0), "alu"))
    for z in (-0.12, 0.12):
        parts.append(box((0.014, 0.38, 0.014), (0.587, 0.17, z), "alu"))
    parts.append(cyl(0.062, 0.02, (0.586, 0, 0), "x", "alu", seg=36))
    fc = cast(parts, "fc", "paint", "fcCover", ex, voxel=0.003, smooth=5, target=6300)
    boolean(fc, [cyl(0.046, 0.1, (0.586, 0, 0), "x", "machined", seg=40)])
    for z in (-0.165, 0.165):
        bolt_row((0.588, -0.03, z), (0.588, 0.37, z), 5, "x", 0.007, "fcCover", ex)
    bolt_row((0.588, 0.375, -0.1), (0.588, 0.375, 0.1), 3, "x", 0.007, "fcCover", ex)
    bolt_row((0.588, -0.035, -0.1), (0.588, -0.035, 0.1), 3, "x", 0.007, "fcCover", ex)
    torus(0.045, 0.008, (0.593, 0, 0), "x", "rubber", "fcSeal", (0.2, 0, 0), seg=40, rseg=8)
    torus(0.052, 0.002, (0.593, 0, 0), "x", "steel", "fcSeal", (0.2, 0, 0), seg=40, rseg=5)


def oil_module():
    set_comp("oilModule")
    ex = (0, 0, 0.1)
    parts = [box((0.36, 0.13, 0.06), (-0.16, 0.24, 0.215), "alu"), box((0.31, 0.1, 0.075), (-0.16, 0.25, 0.28), "alu")]
    for x in (-0.26, -0.08):
        parts.append(cyl(0.058, 0.03, (x, 0.19, 0.23), "y", "alu", seg=36))
    for k in range(10):
        parts.append(box((0.3, 0.004, 0.08), (-0.16, 0.208 + k * 0.009, 0.28), "alu"))
    cast(parts, "om", "alu_cast", "omHousing", ex, voxel=0.0025, smooth=4, target=8400)
    bolt_row((-0.3, 0.29, 0.32), (-0.02, 0.29, 0.32), 4, "z", 0.006, "omHousing", ex)
    bolt_row((-0.3, 0.21, 0.32), (-0.02, 0.21, 0.32), 4, "z", 0.006, "omHousing", ex)
    sensor(cyl(0.01, 0.03, (0.03, 0.27, 0.23), "x", "plastic", "omHousing", ex, seg=16), "oilp")
    sensor(box((0.016, 0.02, 0.016), (0.05, 0.27, 0.23), "plastic", "omHousing", ex, r=0.003), "oilp")
    fe = (0, -0.15, 0.12)
    for x in (-0.26, -0.08):
        lathe([(0, -0.11), (0.04, -0.11), (0.05, -0.1), (0.052, -0.08), (0.052, 0.09), (0.054, 0.095), (0.054, 0.105), (0.045, 0.11), (0, 0.11)], (x, 0.065, 0.23), "filter", "omFilters", fe, "y", 40)
        for k in range(16):
            a = k / 16 * math.tau
            box((0.006, 0.014, 0.006), (x + math.cos(a) * 0.053, 0.163, 0.23 + math.sin(a) * 0.053), "filter", "omFilters", fe)
        bolt((x, -0.05, 0.23), "-y", 0.012, "omFilters", fe, kind="hex")
        box((0.07, 0.1, 0.001), (x, 0.08, 0.2826), "label", "omFilters", fe)


def fuel_filter():
    """Fuel filter module: primary filter / water separator with hand primer and water-in-fuel sensor, secondary filter."""
    set_comp("fuelFilter")
    X, Y, Z = 0.12, 0.17, 0.27
    he = (0, 0.05, 0.18)
    cast([box((0.15, 0.05, 0.07), (X, Y + 0.01, Z), "alu"), cyl(0.04, 0.03, (X - 0.04, Y - 0.02, Z), "y", "alu", seg=28), cyl(0.04, 0.03, (X + 0.04, Y - 0.02, Z), "y", "alu", seg=28),
          box((0.04, 0.03, 0.05), (X, Y + 0.05, Z), "alu")], "ffhead", "alu_cast", "ffHead", he, voxel=0.0022, target=5000)
    cyl(0.018, 0.04, (X, Y + 0.075, Z), "y", "plastic", "ffHead", he, seg=20)  # hand primer
    bolt((X, Y + 0.1, Z), "y", 0.012, "ffHead", he, kind="plug", surf="plastic")
    for x0 in (X - 0.06, X + 0.06):
        tube([(x0, Y + 0.01, Z + 0.035), (x0, Y + 0.04, Z + 0.07), (x0 - 0.02, Y + 0.06, Z + 0.06)], 0.006, "hose", "ffHead", he, rseg=8)
    bolt_row((X - 0.06, Y + 0.02, Z - 0.035), (X + 0.06, Y + 0.02, Z - 0.035), 2, "-z", 0.007, "ffHead", he)
    fe = (0, -0.15, 0.1)
    for x, h, surf, sub in ((X - 0.04, 0.17, "filter_tan", "ffPrimary"), (X + 0.04, 0.13, "filter", "ffSecondary")):
        lathe([(0, -h / 2), (0.032, -h / 2), (0.037, -h / 2 + 0.008), (0.037, h / 2 - 0.008), (0.039, h / 2 - 0.004), (0.039, h / 2), (0, h / 2)], (x, Y - 0.035 - h / 2, Z), surf, sub, fe, "y", 36)
        if sub == "ffPrimary":
            # clear water bowl with drain and water-in-fuel sensor at the bottom
            cyl(0.03, 0.04, (x, Y - 0.035 - h - 0.02, Z), "y", "bowl", sub, fe, seg=28)
            cyl(0.008, 0.02, (x, Y - 0.035 - h - 0.045, Z), "y", "plastic", sub, fe, seg=12)
        else:
            bolt((x, Y - 0.035 - h - 0.004, Z), "-y", 0.01, sub, fe)


def flywheel():
    set_comp("flywheel")
    spin = group("fspin", (0, 0, 0), spin="crank")
    with in_group(spin):
        lathe([(0.06, -0.025), (0.228, -0.025), (0.235, -0.018), (0.235, 0.025), (0.06, 0.025), (0.06, -0.025)], (-0.66, 0, 0), "iron_machined", "fwBody", None, "x", 96)
        # clutch friction face, polished by the disc
        lathe([(0.09, 0), (0.17, 0), (0.17, 0.0015), (0.09, 0.0015), (0.09, 0)], (-0.6855, 0, 0), "friction_face", "fwBody", None, "x", 72, rot=(0, 0, math.pi))
        gear(0.245, 0.03, 90, (-0.66, 0, 0), "gear", "fwRing", (-0.12, 0, 0), bore=0.226)
        for k in range(8):
            bolt((-0.688, math.cos(k * 0.785) * 0.06, math.sin(k * 0.785) * 0.06), "-x", 0.009, "fwBody", kind="12pt")
        for k in range(6):
            cyl(0.007, 0.004, (-0.687, math.cos(k * 1.047 + 0.3) * 0.2, math.sin(k * 1.047 + 0.3) * 0.2), "x", "hole", "fwBody", seg=12)
        cyl(0.02, 0.012, (-0.688, 0, 0), "x", "journal", "fwBody", seg=20)
        for a in (0.8, 2.6, 4.1):
            cyl(0.012, 0.004, (-0.6345, math.cos(a) * 0.2, math.sin(a) * 0.2), "x", "hole", "fwBody", seg=12)
        for k in range(36):
            if k % 18 == 17:
                continue
            a = k / 36 * math.tau
            o = cyl(0.005, 0.004, (-0.639, math.cos(a) * 0.2352, math.sin(a) * 0.2352), "y", "hole", "fwBody", seg=8)
            o.rotation_euler = (-a, 0, 0)


def flywheel_housing():
    set_comp("flywheelHousing")
    ex = (-0.25, 0, 0)
    parts = [lathe([(0.0, 0), (0.29, 0), (0.31, 0.1), (0.0, 0.1)], (-0.685, 0, 0), "iron", axis="x", seg=64),
             box((0.04, 0.6, 0.26), (-0.595, 0.43, 0), "iron"), box((0.07, 0.13, 0.05), (-0.64, -0.12, 0.3), "iron"),
             box((0.065, 0.14, 0.14), (-0.5875, 0.22, 0.29), "iron")]  # air compressor drive boss
    for k in range(12):
        a = k / 12 * math.tau + 0.13
        parts.append(box((0.08, 0.014, 0.024), (-0.635, math.cos(a) * 0.3, math.sin(a) * 0.3), "iron", rot=(-a, 0, 0)))
        parts.append(cyl(0.012, 0.025, (-0.672, math.cos(a) * 0.298, math.sin(a) * 0.298), "x", "iron", seg=14))
    fh = cast(parts, "fh", "paint", "fhHousing", ex, voxel=0.004, smooth=5, target=14000)
    boolean(fh, [lathe([(0.0, 0), (0.27, 0), (0.29, 0.092), (0.0, 0.092)], (-0.69, 0, 0), "machined", axis="x", seg=64), box((0.05, 1.0, 0.9), (-0.715, 0, 0), "machined"),
                 box((0.06, 0.58, 0.24), (-0.565, 0.43, 0), "machined"), cyl(0.09, 0.2, (-0.6, 0, 0), "x", "machined", seg=40)])
    for k in range(12):
        a = k / 12 * math.tau + 0.13
        bolt((-0.688, math.cos(a) * 0.298, math.sin(a) * 0.298), "-x", 0.008, "fhHousing", ex)
    for y in (-0.165, -0.075):
        bolt((-0.64, y, 0.33), "z", 0.009, "fhHousing", ex)
    cyl(0.02, 0.01, (-0.64, -0.2, -0.29), "z", "bolt", "fhHousing", ex, seg=6)
    box((0.006, 0.56, 0.23), (-0.617, 0.43, 0), "paint", "fhHousing", ex, r=0.004)  # gear train access cover
    bolt_row((-0.621, 0.17, 0.122), (-0.621, 0.7, 0.122), 6, "-x", 0.007, "fhHousing", ex)
    bolt_row((-0.621, 0.17, -0.122), (-0.621, 0.7, -0.122), 6, "-x", 0.007, "fhHousing", ex)
    # crank position sensor reading the flywheel ring gear (lower intake side), cam sensor reading the cam gear
    rad = Vector((0, -0.817, 0.577))
    c = Vector((-0.655, 0, 0)) + rad * 0.31
    sensor(cyl(0.011, 0.05, tuple(c), "z", "plastic", "fhHousing", ex, seg=18), "crank").rotation_euler = (math.atan2(-rad.y, rad.z), 0, 0)
    sensor(cyl(0.016, 0.004, tuple(c + rad * 0.012), "z", "steel", "fhHousing", ex, seg=18), "crank").rotation_euler = (math.atan2(-rad.y, rad.z), 0, 0)
    sensor(cyl(0.01, 0.03, (-0.595, 0.605, 0.148), "z", "plastic", "fhHousing", ex, seg=18), "cam")
    sensor(box((0.03, 0.01, 0.003), (-0.595, 0.605, 0.134), "steel", "fhHousing", ex, r=0.001), "cam")
    ge = (-0.08, 0, 0.12)
    for k, (y, z, r, n) in enumerate(((0.16, 0.06, 0.075, 34), (0.34, 0.03, 0.065, 30), (0.48, -0.03, 0.06, 28))):
        # idlers alternate direction: crank gear (30 T) -> idler -> idler -> idler -> cam gear
        with spin_wrap(f"gspin{k}", (-0.575, y, z), spin="gear", ratio=round((-1) ** (k + 1) * 30 / n, 4), axis="x"):
            gear(r, 0.03, n, (-0.575, y, z), "gear", "fhGears", ge, bore=0.02)
            bolt_circle_x(-0.592, y, z, 0.014, 3, "-x", 0.005, "fhGears", ge)
        cyl(0.022, 0.035, (-0.575, y, z), "x", "journal", "fhGears", ge, seg=20)
