"""Core engine: block, liners, head gasket, head, valves, bottom end, oil pan and pump.
Positions match the app's original procedural teardown model so the removal order, bench layout and the crank
kinematics in engine-teardown.ts still line up."""
import math
from lib import *

CX = lambda i: 0.4 - i * 0.16  # cylinder 1 at the front (+x)
BULK = [0.48, 0.32, 0.16, 0, -0.16, -0.32, -0.48]
R = 0.081  # crank throw (162 mm stroke)
L = 0.256  # rod length
CH = 0.075  # wrist pin to crown
DECK = 0.415
HEAD_TOP = 0.545
CAM_Y, SHAFT_Y = 0.605, 0.66
BELT_X = 0.712
FIRING = [1, 5, 3, 6, 2, 4]
VT = dict(intakeOpens=-15, intakeCloses=215, exhaustOpens=500, exhaustCloses=735)
HEAD_BOLTS = [(x, z) for x in BULK + [CX(i) for i in range(6)] for z in (0.125, -0.125)]
VALVES = [(0.025, 0.04), (-0.025, 0.04), (0.025, -0.04), (-0.025, -0.04)]  # dz>0 intake (right side)


def block():
    set_comp("block")
    parts = []
    # deep-skirt block: water jacket around the bores, crankcase below, both sides ribbed
    parts.append(box((1.12, DECK - 0.17, 0.31), (0, (DECK + 0.17) / 2, 0), "paint"))
    for i in range(6):  # bore barrels bulge the water jacket between ribs
        for s in (1, -1):
            parts.append(cyl(0.05, DECK - 0.2, (CX(i), (DECK + 0.17) / 2 - 0.005, s * 0.118), "y", "paint", seg=20))
    for s in (1, -1):
        parts.append(box((1.12, 0.22, 0.03), (0, 0.06, s * 0.18), "paint"))  # skirt walls
        parts.append(box((1.14, 0.016, 0.05), (0, -0.043, s * 0.185), "paint"))  # pan rail
        parts.append(box((1.1, 0.04, 0.04), (0, 0.16, s * 0.165), "paint"))  # shoulder
        for x in BULK:  # bulkhead ribs, outside
            parts.append(box((0.018, 0.26, 0.03), (x, 0.06, s * 0.2), "paint"))
            parts.append(box((0.016, DECK - 0.22, 0.02), (x, (DECK + 0.17) / 2, s * 0.158), "paint"))
        parts.append(box((1.1, 0.016, 0.02), (0, 0.36, s * 0.158), "paint"))
        parts.append(box((0.1, 0.1, 0.04), (0.45, 0.08, s * 0.21), "paint"))  # front mount pads
        parts.append(box((0.08, 0.08, 0.04), (-0.4, 0.06, s * 0.21), "paint"))
    # main gallery boss along the intake side, cam-follower / pushrod-free so just oil and coolant
    parts.append(cyl(0.024, 1.12, (0, 0.18, 0.165), "x", "paint", seg=16))
    parts.append(cyl(0.03, 0.06, (-0.2, 0.25, 0.18), "z", "paint", seg=16))  # oil cooler pad
    for x in BULK + [0.56, -0.56]:  # bulkheads with main saddles (cut below)
        parts.append(box((0.03 if abs(x) > 0.5 else 0.026, 0.22, 0.35), (x, 0.06, 0), "paint"))
    for x in (0.56, -0.56):
        parts.append(box((0.03, DECK + 0.05, 0.37), (x, (DECK - 0.05) / 2, 0), "paint"))
    blk = cast(parts, "block_casting", "paint", "bCasting", voxel=0.0045, smooth=5, target=31400)
    # machining: deck, liner counterbores, main bores, crankcase opening, end faces
    cut = [cyl(0.0675, 0.3, (CX(i), DECK - 0.1, 0), "y", "machined", seg=56) for i in range(6)]
    cut.append(box((1.3, 0.1, 0.6), (0, DECK + 0.05, 0), "machined"))  # skim the deck flat
    cut += [cyl(0.0738, 0.02, (CX(i), DECK - 0.005, 0), "y", "machined", seg=56) for i in range(6)]
    cut.append(cyl(0.058, 1.3, (0, 0, 0), "x", "machined", seg=48))  # main line bore
    for i in range(6):  # crank throw clearance between bulkheads
        cut.append(box((0.128, 0.32, 0.31), (CX(i), -0.02, 0), "machined"))
    cut.append(box((1.3, 0.1, 0.6), (0, -0.1, 0), "machined"))  # pan rail face
    cut.append(box((1.3, 0.06, 0.162), (0, -0.03, 0), "machined"))  # main caps sit here
    cut.append(box((0.1, 1.0, 0.6), (0.61, 0.2, 0), "machined"))  # front face
    cut.append(box((0.1, 1.0, 0.6), (-0.61, 0.2, 0), "machined"))  # rear face
    boolean(blk, cut)
    mark_faces(blk, lambda c, n: (n.y > 0.95 and c.y > DECK - 0.002) or (abs(n.x) > 0.95 and abs(c.x) > 0.55) or (n.y < -0.95 and c.y < -0.045), "machined")
    # details: core plugs, gallery plugs, head bolt holes, dowels, coolant transfer holes
    for s in (1, -1):
        for i in range(6):
            cyl(0.022, 0.006, (CX(i) + 0.07 if i < 5 else CX(i) + 0.07, 0.3, s * 0.183), "z", "steel_bright", "bCasting", seg=24, bevel=0.002)
        for dy in (0.05, 0.11):
            for dx in (0.42, 0.48):
                bolt((dx, dy, s * 0.233), "z" if s > 0 else "-z", 0.008, "bCasting", kind="hex")
    for x in (0.567, -0.567):
        for y, z in ((0.18, 0.15), (0.3, -0.1), (0.08, 0.12)):
            bolt((x, y, z), "x" if x > 0 else "-x", 0.009, "bCasting", kind="plug")
    for x, z in HEAD_BOLTS:
        cyl(0.0095, 0.002, (x, DECK + 0.0002, z), "y", "hole", "bCasting", seg=12)
    for x in (0.5, -0.5):
        cyl(0.006, 0.012, (x, DECK + 0.004, 0.1), "y", "steel", "bCasting", seg=10)
    for i in range(6):
        for z in (0.1, -0.1):
            cyl(0.007, 0.002, (CX(i) + 0.06, DECK + 0.0002, z), "y", "hole", "bCasting", seg=10)
    # piston cooling nozzles under each bore
    for i in range(6):
        tube([(CX(i) - 0.02, 0.05, 0.12), (CX(i) - 0.02, 0.1, 0.09), (CX(i) - 0.01, 0.14, 0.05)], 0.004, "steel", "bCasting", rseg=8)
    # engine serial plate, cast part number
    box((0.12, 0.05, 0.002), (-0.15, 0.3, 0.17), "plate", "bCasting", r=0.002)


def liners():
    set_comp("liners")
    prof = [(0.065, 0.17), (0.0672, 0.17), (0.0672, 0.31), (0.0688, 0.315), (0.0688, DECK - 0.016), (0.0736, DECK - 0.012), (0.0736, DECK), (0.065, DECK), (0.065, 0.17)]
    for i in range(6):
        g = group(f"liner{i+1}", (CX(i), 0, 0), inst=i)
        with in_group(g):
            lathe(prof, (0, 0, 0), "liner", "lSleeve", (0, 0.12, 0), "y", 56)
            for y in (0.19, 0.205):
                torus(0.0672, 0.0032, (0, y, 0), "y", "rubber", "lSeals", (0, -0.05, 0), seg=32, rseg=6)
            torus(0.0705, 0.002, (0, DECK - 0.02, 0), "y", "rubber", "lSeals", (0, -0.05, 0), seg=40, rseg=6)


def head_gasket():
    set_comp("headGasket")
    holes = [(CX(i), 0, 0.066) for i in range(6)]
    holes += [(x, z, 0.0085) for x, z in HEAD_BOLTS]
    holes += [(CX(i) + 0.06, z, 0.0065) for i in range(6) for z in (0.1, -0.1)]
    holes += [(CX(i) - 0.075, 0.12, 0.004) for i in range(6)]  # oil drain-back
    outline = [(-0.56, -0.155), (0.56, -0.155), (0.56, 0.155), (-0.56, 0.155)]
    shape_extrude(outline, holes, 0.0028, "gasket", "hgBody", p=(0, DECK, 0), plane="xz")
    for i in range(6):
        torus(0.0675, 0.0016, (CX(i), DECK + 0.0018, 0), "y", "steel", "hgRings", (0, 0.06, 0), seg=48, rseg=6)
        torus(0.0675, 0.003, (CX(i), DECK + 0.0012, 0), "y", "gasket", "hgRings", (0, 0.06, 0), seg=48, rseg=6)


def head():
    set_comp("head")
    H0, H1 = DECK + 0.003, HEAD_TOP
    parts = [box((1.12, H1 - H0, 0.31), (0, (H1 + H0) / 2, 0), "paint")]
    for i in range(6):
        # intake ports (right) and exhaust ports (left) as cast bosses
        parts.append(box((0.11, 0.06, 0.04), (CX(i), 0.49, 0.165), "paint"))
        parts.append(box((0.1, 0.055, 0.04), (CX(i), 0.49, -0.165), "paint"))
        parts.append(cyl(0.022, 0.03, (CX(i), H1 + 0.01, 0), "y", "paint", seg=20))  # injector boss
        for s in (1, -1):
            parts.append(box((0.03, 0.07, 0.02), (CX(i) - 0.08, 0.48, s * 0.157), "paint"))
    for x in BULK:  # cam / rocker towers
        parts.append(box((0.03, 0.06, 0.09), (x, H1 + 0.025, 0), "paint"))
    for x in (0.5, -0.5):
        parts.append(box((0.07, 0.03, 0.04), (x, H1 + 0.01, -0.17), "paint"))
    parts.append(box((0.04, 0.07, 0.11), (0.575, 0.49, 0.06), "paint"))  # coolant outlet boss
    hd = cast(parts, "head_casting", "paint", "hCasting", voxel=0.0035, smooth=4, target=19600)
    cut = [box((1.3, 0.1, 0.5), (0, H0 - 0.05, 0), "machined")]  # fire deck
    cut += [box((0.075, 0.042, 0.05), (CX(i), 0.49, s * 0.2), "machined") for i in range(6) for s in (1, -1)]  # port faces
    cut.append(box((1.3, 0.05, 0.4), (0, H1 + 0.06 + 0.025, 0), "machined"))  # top of the towers
    boolean(hd, cut)
    mark_faces(hd, lambda c, n: (n.y < -0.95 and c.y < H0 + 0.002) or (abs(n.z) > 0.95 and abs(c.z) > 0.18), "machined")
    for i in range(6):
        for s in (1, -1):  # port openings
            cyl(0.02, 0.004, (CX(i), 0.49, s * 0.184), "z", "port", "hCasting", seg=20)
        for dx, dz in VALVES:
            torus(0.019, 0.0028, (CX(i) + dx, H0 + 0.0005, dz), "y", "steel", "hCasting", seg=24, rseg=6)
        cyl(0.012, 0.002, (CX(i), H0, 0), "y", "copper", "hCasting", seg=16)
        for dx, dz in VALVES:  # valve guide bosses on top
            cyl(0.008, 0.012, (CX(i) + dx, H1 + 0.004, dz), "y", "paint", "hCasting", seg=12)
    for x, z in HEAD_BOLTS:
        g = group("hbolt", (x, H1 + 0.009, z), sub="hBolts", ex=[0, 0.25, 0])
        with in_group(g):
            bolt((0, 0, 0), "y", 0.011, kind="12pt")
            cyl(0.0065, 0.14, (0, -0.075, 0), "y", "bolt", seg=8)
    for x in (0.5, -0.5):  # lifting eyes
        torus(0.022, 0.007, (x, H1 + 0.04, -0.172), "z", "forged", "hCasting", seg=24, rseg=8)
        bolt((x + 0.025, H1 + 0.025, -0.172), "y", 0.008, "hCasting")
        bolt((x - 0.025, H1 + 0.025, -0.172), "y", 0.008, "hCasting")
    # coolant temperature sensor in the outlet boss
    cyl(0.009, 0.02, (0.6, 0.52, 0.09), "x", "plastic", "hCasting", seg=14)


def valves():
    set_comp("valves")
    for i in range(6):
        cg = group(f"valves{i+1}", (CX(i), 0, 0), inst=i)
        with in_group(cg):
            for dx, dz in VALVES:
                intake = dz > 0
                vg = group("valve", (dx, 0, dz), valve="intake" if intake else "exhaust")
                sub = "vIntake" if intake else "vExhaust"
                exv = (dx * 3, -0.12, dz * 2.5)
                R0 = 0.02 if intake else 0.018
                with in_group(vg):
                    lathe([(0, DECK), (R0, DECK), (R0, DECK + 0.0025), (R0 - 0.004, DECK + 0.006), (0.009, DECK + 0.011), (0.0055, DECK + 0.02),
                           (0.0045, DECK + 0.03), (0.0045, 0.585), (0.0038, 0.586), (0.0045, 0.588), (0.0045, 0.592), (0, 0.593)],
                          (0, 0, 0), "valve_i" if intake else "valve_e", sub, exv, "y", 16)
                    cyl(0.0185 if intake else 0.0165, 0.0008, (0, DECK - 0.0002, 0), "y", "carbon", sub, exv, seg=20)  # deposits on the face
                    sx = (dx * 3, 0.07, dz * 2.5)
                    cyl(0.009, 0.01, (0, HEAD_TOP + 0.006, 0), "y", "rubber", "vSprings", sx, seg=14)
                    cyl(0.016, 0.0015, (0, HEAD_TOP + 0.001, 0), "y", "steel", "vSprings", sx, seg=18)
                    helix(0.013, HEAD_TOP + 0.002, 0.585, 6, 0.0022, (0, 0, 0), "spring", "vSprings", sx)
                    lathe([(0.0048, 0.584), (0.016, 0.585), (0.016, 0.59), (0.0048, 0.59)], (0, 0, 0), "steel", "vRetainers", (dx * 3, 0.13, dz * 2.5), "y", 20)
                    cyl(0.0052, 0.006, (0, 0.589, 0), "y", "bolt", "vRetainers", (dx * 3, 0.16, dz * 2.5), seg=10, r2=0.0062)


def main_caps():
    set_comp("mainCaps")
    for k, x in enumerate(BULK):
        prof = [(-0.08, -0.105), (0.08, -0.105), (0.08, -0.05), (0.058, -0.05), (0.058, 0)] + circle_pts(0, 0, 0.058, 24, 0, -math.pi)[1:-1] + [(-0.058, 0), (-0.058, -0.05), (-0.08, -0.05)]
        cap = shape_extrude(prof, [], 0.026, "paint", "mcCaps", (0, -0.12, 0), p=(x, 0, 0), plane="zy")
        for s in (1, -1):
            bolt((x, -0.112, s * 0.065), "-y", 0.011, "mcBolts", (0, -0.22, 0), kind="12pt")
        for d in range(k + 1):  # position number punched into the cap
            cyl(0.003, 0.002, (x + 0.0135, -0.095, -0.03 + d * 0.009), "x", "hole", "mcCaps", (0, -0.12, 0), seg=8)
        box((0.002, 0.004, 0.02), (x + 0.0135, -0.08, 0.03), "hole", "mcCaps", (0, -0.12, 0))


def crankshaft():
    set_comp("crankshaft")
    spin = group("crank", (0, 0, 0), spin="crank")
    with in_group(spin):
        for x in BULK:
            cyl(0.05, 0.03, (x, 0, 0), "x", "journal", "ckMain", seg=36, bevel=0.002)
            cyl(0.004, 0.004, (x, 0.049, 0), "y", "hole", "ckMain", seg=8)
        lathe([(0, 0), (0.035, 0), (0.035, 0.06), (0.03, 0.065), (0.03, 0.12), (0, 0.12)], (0.57, 0, 0), "journal", "ckMain", axis="x", seg=28)
        box((0.06, 0.006, 0.01), (0.66, 0.031, 0), "hole", "ckMain")
        lathe([(0, 0), (0.075, 0), (0.078, 0.003), (0.078, 0.027), (0.075, 0.03), (0, 0.03)], (-0.57, 0, 0), "forged", "ckMain", axis="x", seg=40)
        for k in range(8):
            cyl(0.007, 0.031, (-0.555, math.cos(k * 0.785) * 0.06, math.sin(k * 0.785) * 0.06), "x", "hole", "ckMain", seg=10)
        gear(0.07, 0.025, 30, (-0.52, 0, 0), "gear", "ckGear", (-0.15, 0, 0), bore=0.0)
        for i in range(6):
            n = i + 1
            idx = FIRING.index(n)
            tg = group(f"throw{n}", (CX(i), 0, 0))
            tg.rotation_euler = (math.radians(-120 * idx), 0, 0)
            with in_group(tg):
                cyl(0.045, 0.05, (0, R, 0), "x", "journal", "ckPins", seg=36, bevel=0.002)
                cyl(0.004, 0.004, (0, R + 0.044, 0), "y", "hole", "ckPins", seg=8)
                for s in (1, -1):
                    # forged web with counterweight: pin boss + throat + counterweight sector, one forging
                    web = []
                    prof = [(-0.05, R + 0.0)] + circle_pts(0, R, 0.052, 16, math.pi, 0, False)[0:] + [(0.05, 0.0)] + circle_pts(0, -0.0, 0.11, 24, -0.25, -math.pi + 0.25)[0:]
                    web.append(shape_extrude([(z, y) for z, y in prof], [], 0.026, "forged", p=(s * 0.04, 0, 0), plane="zy"))
                    w = cast(web, "web", "forged", "ckWeights", voxel=0.0022, smooth=3, target=1000)


def main_bearings():
    set_comp("mainBearings")
    for x in BULK:
        b = torus(0.0525, 0.0016, (x, 0, 0), "x", "bearing", "mbUpper", (0, 0.1, 0), arc=math.pi, seg=24, rseg=4)
        lathe([(0.0505, -0.014), (0.0525, -0.014), (0.0525, 0.014), (0.0505, 0.014), (0.0505, -0.014)], (x, 0, 0), "bearing", "mbUpper", (0, 0.1, 0), "x", 32)
        cyl(0.004, 0.004, (x, 0.05, 0), "y", "hole", "mbUpper", (0, 0.1, 0), seg=8)
    for s in (1, -1):
        torus(0.062, 0.004, (s * 0.015, 0, 0), "x", "bearing", "mbThrust", (s * 0.08, 0.1, 0), arc=math.pi, seg=24, rseg=6)


def pistons():
    set_comp("pistons")
    # one-piece forged steel piston (modern HD diesels run steel monotherm pistons): short skirt, 3 grooves,
    # re-entrant bowl
    prof = [(0.058, -0.055), (0.0645, -0.055), (0.0645, -0.01)]
    for gy in (CH - 0.038, CH - 0.024, CH - 0.012):
        prof += [(0.0645, gy - 0.0028), (0.0605, gy - 0.0028), (0.0605, gy + 0.0028), (0.0645, gy + 0.0028)]
    prof += [(0.0645, CH - 0.003), (0.0625, CH), (0.043, CH), (0.041, CH - 0.004), (0.038, CH - 0.015), (0.03, CH - 0.021),
             (0.018, CH - 0.019), (0.008, CH - 0.011), (0, CH - 0.006)]
    for i in range(6):
        cg = group(f"cyl{i+1}", (CX(i), 0, 0), inst=i)
        with in_group(cg):
            pg = group("piston", (0, R + L, 0), piston=i + 1)
            with in_group(pg):
                lathe(prof + [(0, CH - 0.034), (0.05, CH - 0.04), (0.056, -0.01), (0.058, -0.055)], (0, 0, 0), "piston", "pPiston", axis="y", seg=40)
                cyl(0.043, 0.0006, (0, CH + 0.0002, 0), "y", "carbon", "pPiston", seg=40)  # carbon ring on the crown land
                for dx, dz in VALVES:
                    cyl(0.012, 0.0012, (dx * 1.05, CH - 0.0003, dz * 1.05), "y", "carbon", "pPiston", seg=20)
                for s in (1, -1):
                    cyl(0.021, 0.004, (s * 0.0625, 0, 0), "x", "piston_dark", "pPiston", seg=20)
                for k in range(10):
                    a = k / 10 * math.tau + 0.3
                    cyl(0.0018, 0.003, (math.cos(a) * 0.0605, CH - 0.038, math.sin(a) * 0.0605), "y", "hole", "pPiston", seg=6)

                def ring(y, t, surf, sub, ex, gap):
                    torus(0.0628, t, (0, y, 0), "y", surf, sub, ex, arc=math.tau - 0.12, seg=36, rseg=5, rot0=gap)
                ring(CH - 0.012, 0.0024, "ring", "pRing1", (0, 0.21, 0), 0)
                ring(CH - 0.024, 0.0024, "ring_dark", "pRing2", (0, 0.165, 0), 2.1)
                ring(CH - 0.0355, 0.0011, "ring", "pRing3", (0, 0.12, 0), 4.2)
                ring(CH - 0.0405, 0.0011, "ring", "pRing3", (0, 0.12, 0), 1.0)
                torus(0.0618, 0.0016, (0, CH - 0.038, 0), "y", "spring", "pRing3", (0, 0.12, 0), seg=40, rseg=6)
                lathe([(0.012, -0.05), (0.02, -0.05), (0.02, 0.05), (0.012, 0.05), (0.012, -0.05)], (0, 0, 0), "journal", "pPin", (0.22, 0, 0), "x", 28)
                for s in (1, -1):
                    torus(0.018, 0.0016, (s * 0.053, 0, 0), "x", "steel", "pClips", (0.36, 0, 0) if s > 0 else (-0.13, 0, 0), arc=math.tau - 0.5, seg=24, rseg=5)
            rod = group("rod", (0, R + L, 0), rod=i + 1)
            with in_group(rod):
                rx = (0, -0.14, 0)
                # forged I-beam rod as one forging: small end eye, tapered beam with flanges, big end with bolt bosses
                pieces = [lathe([(0.0, -0.018), (0.031, -0.018), (0.031, 0.018), (0.0, 0.018)], (0, 0, 0), "forged", axis="x", seg=28)]
                beam = L - 0.06
                pieces.append(box((0.03, beam, 0.014), (0, -L / 2 + 0.002, 0), "forged"))
                for s in (1, -1):
                    pieces.append(box((0.032, beam, 0.006), (0, -L / 2 + 0.002, s * 0.012), "forged", rot=(0, 0, 0)))
                pieces.append(lathe([(0.0, -0.018), (0.064, -0.018), (0.064, 0.018), (0.0, 0.018)], (0, -L, 0), "forged", axis="x", seg=36))
                for s in (1, -1):
                    pieces.append(box((0.036, 0.034, 0.024), (0, -L + 0.012, s * 0.058), "forged"))
                rodob = cast(pieces, "rod", "forged", "pRod", rx, voxel=0.002, smooth=3, target=2800)
                # split line: cut off everything below the big end center (that's the cap)
                boolean(rodob, [box((0.1, 0.1, 0.2), (0, -L - 0.05, 0), "machined"), cyl(0.0205, 0.05, (0, 0, 0), "x", "bearing", seg=28), cyl(0.046, 0.05, (0, -L, 0), "x", "bearing", seg=40)])
                cyl(0.0205, 0.036, (0, 0, 0), "x", "bearing", "pRod", rx, seg=24, cap=False)
                cyl(0.004, 0.012, (0, 0.03, 0), "y", "hole", "pRod", rx, seg=8)
                box((0.004, 0.006, 0.008), (0.0185, -L + 0.012, 0.058), "hole", "pRod", rx)
                cx = (0, -0.26, 0)
                cp = [lathe([(0.0, -0.018), (0.064, -0.018), (0.064, 0.018), (0.0, 0.018)], (0, -L, 0), "forged", axis="x", seg=36)]
                for s in (1, -1):
                    cp.append(box((0.036, 0.03, 0.024), (0, -L - 0.012, s * 0.058), "forged"))
                capob = cast(cp, "cap", "forged", "pCap", cx, voxel=0.002, smooth=3, target=1200)
                boolean(capob, [box((0.1, 0.1, 0.2), (0, -L + 0.05, 0), "machined"), cyl(0.046, 0.05, (0, -L, 0), "x", "bearing", seg=40)])
                for s in (1, -1):
                    cyl(0.0055, 0.075, (0, -L - 0.005, s * 0.058), "y", "bolt", "pBolts", (0, -0.42, 0), seg=8)
                    bolt((0, -L - 0.03, s * 0.058), "-y", 0.008, "pBolts", (0, -0.42, 0), kind="12pt")
                for half, ex in ((0, (0.15, -0.02, 0)), (1, (0.15, -0.3, 0))):
                    a0 = 0 if half == 0 else math.pi
                    sh = lathe([(0.0445, -0.016), (0.046, -0.016), (0.046, 0.016), (0.0445, 0.016), (0.0445, -0.016)], (0, -L, 0), "bearing", "pShells", ex, "x", 40)
                    # keep only the half on its side
                    import bmesh as _b
                    bm = _b.new(); bm.from_mesh(sh.data)
                    kill = [v for v in bm.verts if (v.co.y < -1e-4 if half == 0 else v.co.y > 1e-4)]
                    _b.ops.delete(bm, geom=kill, context="VERTS")
                    bm.to_mesh(sh.data); bm.free()


def oil_pan():
    set_comp("oilPan")
    ex = (0, 0, 0)
    Y0, Y1, YS, XS = -0.05, -0.31, -0.17, -0.12
    parts = [box((0.56 - XS, Y0 - Y1, 0.38), ((0.56 + XS) / 2, (Y0 + Y1) / 2, 0), "paint"),
             box((XS + 0.56, Y0 - YS, 0.38), ((XS - 0.56) / 2, (Y0 + YS) / 2, 0), "paint"),
             box((1.14, 0.012, 0.41), (0, Y0 - 0.006, 0), "paint")]
    for s in (1, -1):
        for k in range(4):
            parts.append(box((0.014, Y0 - Y1 - 0.03, 0.012), (0.05 + k * 0.15, (Y0 + Y1) / 2, s * 0.192), "paint"))
    for k in range(3):
        parts.append(box((0.6, 0.012, 0.014), (0.22, Y1 - 0.006, -0.12 + k * 0.12), "paint"))
    pan = cast(parts, "pan", "paint", "opPan", ex, voxel=0.004, smooth=6, target=9800)
    # hollow it out (seen from above when the block is lifted off)
    boolean(pan, [box((1.1, 0.3, 0.355), (0.0, Y0 + 0.13, 0), "paint"), box((0.65, 0.4, 0.355), (0.22, Y1 + 0.2 + 0.006, 0), "paint")])
    for s in (1, -1):
        bolt_row((-0.52, Y0 - 0.013, s * 0.198), (0.52, Y0 - 0.013, s * 0.198), 10, "-y", 0.007, "opPan", ex)
    for x in (0.56, -0.56):
        bolt_row((x, Y0 - 0.013, -0.15), (x, Y0 - 0.013, 0.15), 4, "-y", 0.007, "opPan", ex)
    bolt((0.35, Y1 - 0.014, 0.12), "-y", 0.014, "opPlug", (0, -0.1, 0), surf="steel", kind="hex")
    cyl(0.018, 0.02, (0.0, YS - 0.014, 0.0), "y", "plastic", "opPan", ex, seg=16)
    tube([(0.15, -0.1, 0.197), (0.15, 0.1, 0.22), (0.15, 0.3, 0.255), (0.15, 0.43, 0.262)], 0.006, "steel_bright", "opPan", ex, rseg=8)
    torus(0.016, 0.004, (0.15, 0.452, 0.262), "z", "yellow", "opPan", ex, seg=20, rseg=6)


def oil_pump():
    set_comp("oilPump")
    ex = (0, 0.08, 0)
    body = cast([box((0.14, 0.08, 0.12), (0.32, -0.15, 0), "paint"), cyl(0.016, 0.05, (0.38, -0.15, -0.03), "x", "paint", seg=16),
                 cyl(0.032, 0.03, (0.32, -0.15, 0.062), "z", "paint", seg=20)], "pump", "alu", "pBody", ex, voxel=0.0025, target=5000)
    for dx, dz in ((0.055, 0.045), (-0.055, 0.045), (0.055, -0.045), (-0.055, -0.045)):
        bolt((0.32 + dx, -0.105, dz), "y", 0.007, "pBody", ex)
    gear(0.03, 0.02, 14, (0.32, -0.15, 0.085), "gear", "pBody", (0, 0.08, 0.14), axis="z")
    cyl(0.012, 0.006, (0.408, -0.15, -0.03), "x", "bolt", "pBody", ex, seg=6)
    pe = (0, -0.05, 0)
    tube([(0.28, -0.19, 0), (0.22, -0.24, 0), (0.12, -0.27, 0)], 0.014, "steel", "pPickup", pe, rseg=14)
    box((0.04, 0.008, 0.04), (0.28, -0.192, 0), "steel", "pPickup", pe, r=0.003)
    lathe([(0.016, 0.012), (0.05, 0.004), (0.05, 0), (0.016, 0)], (0.1, -0.29, 0), "steel", "pPickup", pe, "y", 32)
    cyl(0.048, 0.002, (0.1, -0.292, 0), "y", "screen", "pPickup", pe, seg=32)
    box((0.012, 0.06, 0.02), (0.16, -0.24, 0.02), "steel", "pPickup", pe, r=0.003)
