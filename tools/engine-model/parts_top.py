"""Top end and the air / exhaust path: valvetrain, camshaft, injectors, common rail, valve cover, intake, exhaust
manifold, VGT turbo, EGR and the aftertreatment connection."""
import math
from mathutils import Vector
from lib import *
from parts_core import CX, BULK, R, DECK, HEAD_TOP, CAM_Y, SHAFT_Y, FIRING, VT, VALVES


def rockers():
    set_comp("rockers")
    sx = (0, 0.18, 0)
    cyl(0.011, 1.1, (0, SHAFT_Y, 0), "x", "journal", "rShaft", sx, seg=16)
    for x in BULK:
        ped = cast([box((0.022, 0.05, 0.08), (x, 0.635, 0), "paint"), box((0.024, 0.03, 0.08), (x, SHAFT_Y + 0.004, 0), "paint")], "ped", "forged", "rShaft", sx, voxel=0.002, target=1200)
        for z in (0.03, -0.03):
            bolt((x, SHAFT_Y + 0.021, z), "y", 0.007, "rShaft", sx, kind="12pt")
    for x in (0.55, -0.55):
        cyl(0.012, 0.006, (x, SHAFT_Y, 0), "x", "steel_bright", "rShaft", sx, seg=16)
    for i in range(6):
        for valve in ("intake", "exhaust"):
            s = 1 if valve == "intake" else -1
            rg = group("rocker", (CX(i) + s * 0.022, SHAFT_Y, 0), sub="rArms", ex=[s * 0.04, 0.09, s * 0.06], rockerCyl=i + 1, rockerValve=valve)
            with in_group(rg):
                dx, dz, dy = -s * 0.022, s * 0.04, 0.597 - SHAFT_Y
                pts = [cyl(0.018, 0.022, (0, 0, 0), "x", "forged", seg=24)]
                # tapered arm to the valve bridge, and the fork that carries the cam roller
                n = 6
                for k in range(n + 1):
                    t = k / n
                    pts.append(box((0.016 - 0.004 * t, 0.018 - 0.004 * t, 0.016), (dx * t, (dy + 0.012) * t, dz * t), "forged"))
                pts.append(box((0.022, 0.03, 0.016), (0, -0.016, -s * 0.013), "forged"))
                pts.append(cyl(0.01, 0.018, (dx, dy + 0.014, dz), "y", "forged", seg=14))
                cast(pts, "arm", "forged", "rArms", None, voxel=0.0016, smooth=3, target=1000)
                cyl(0.0115, 0.023, (0, 0, 0), "x", "bearing", "rArms", seg=16, cap=False)
                cyl(0.0045, 0.032, (dx, dy + 0.02, dz), "y", "steel", "rArms", seg=8)
                bolt((dx, dy + 0.028, dz), "y", 0.0075, "rArms", kind="nut")
                cyl(0.006, 0.005, (dx, dy - 0.003, dz), "y", "steel", "rArms", seg=12)
                cyl(0.008, 0.012, (0, CAM_Y + 0.031 - SHAFT_Y, -s * 0.012), "x", "journal", "rRollers", (0, -0.04, 0), seg=18)
                cyl(0.003, 0.02, (0, CAM_Y + 0.031 - SHAFT_Y, -s * 0.012), "x", "bolt", "rRollers", (0, -0.04, 0), seg=8)
        for dz in (0.04, -0.04):
            br = group("bridge", (CX(i), 0.594, dz), sub="rBridges", ex=[0, 0.04, dz * 2], bridgeCyl=i + 1, bridgeValve="intake" if dz > 0 else "exhaust")
            with in_group(br):
                box((0.07, 0.01, 0.016), (0, 0, 0), "forged", r=0.003)
                cyl(0.007, 0.006, (0, 0.007, 0), "y", "steel", seg=12)


def camshaft():
    set_comp("camshaft")
    spin = group("cam", (0, CAM_Y, 0), spin="cam")
    with in_group(spin):
        cyl(0.016, 1.12, (0, 0, 0), "x", "forged", "cShaft", seg=20)
        for x in BULK:
            cyl(0.022, 0.024, (x, 0, 0), "x", "journal", "cShaft", seg=28, bevel=0.0015)
            cyl(0.0035, 0.004, (x, 0.021, 0), "y", "hole", "cShaft", seg=8)
        peak = {"intake": (VT["intakeOpens"] + VT["intakeCloses"]) / 2, "exhaust": (VT["exhaustOpens"] + VT["exhaustCloses"]) / 2}
        lobe = circle_pts(0, 0, 0.022, 28, math.pi * 0.85, math.pi * 0.15 + math.tau)[0:]
        # nose: smooth flank up to 33 mm
        flank = []
        for k in range(1, 12):
            t = k / 12
            a = math.pi * 0.15 + t * (math.pi * 0.35)
            r = 0.022 + 0.011 * math.sin(t * math.pi / 2) ** 1.5
            flank.append((math.cos(a) * r, math.sin(a) * r))
        flank.append((0, 0.033))
        for k in range(1, 12):
            t = 1 - k / 12
            a = math.pi * 0.85 - t * (math.pi * 0.35)
            r = 0.022 + 0.011 * math.sin(t * math.pi / 2) ** 1.5
            flank.append((math.cos(a) * r, math.sin(a) * r))
        outline = lobe + flank
        for i in range(6):
            n = i + 1
            idx = FIRING.index(n)
            for valve in ("intake", "exhaust"):
                ob = shape_extrude([(u, v) for u, v in outline], [], 0.018, "journal", "cShaft", p=(CX(i) + (0.022 if valve == "intake" else -0.022), 0, 0), plane="zy")
                ob.rotation_euler = (math.radians(-(peak[valve] + 120 * idx) / 2), 0, 0)
        cyl(0.03, 0.008, (-0.54, 0, 0), "x", "journal", "cShaft", seg=28)
        gear(0.11, 0.03, 48, (-0.6, 0, 0), "gear", "cGear", (-0.15, 0, 0), bore=0.02)
        cyl(0.035, 0.035, (-0.6, 0, 0), "x", "journal", "cGear", (-0.15, 0, 0), seg=28)
        bolt_circle_x(-0.62, 0, 0, 0.055, 6, "-x", 0.006, "cGear", (-0.15, 0, 0))
        box((0.032, 0.012, 0.004), (-0.6, 0.1, 0), "yellow", "cGear", (-0.15, 0, 0))


def injectors():
    set_comp("injectors")
    for i in range(6):
        ig = group(f"inj{i+1}", (CX(i), 0, 0), inst=i)
        with in_group(ig):
            b = (0, 0.05, 0)
            # the nozzle tip stands about 5 mm proud of the fire deck (head face at DECK + 0.003), so it clears the
            # piston bowl at TDC (crown at 0.412, bowl floor lower) and its spray holes sit in the combustion chamber
            lathe([(0, 0.413), (0.0025, 0.413), (0.0035, 0.416), (0.0055, 0.419), (0.0055, 0.42), (0.009, 0.425), (0.009, 0.44), (0.0105, 0.445),
                   (0.0105, 0.525), (0.0125, 0.528), (0.0125, 0.536), (0, 0.536)], (0, 0, 0), "injector", "injBody", b, "y", 24)
            cyl(0.0025, 0.003, (0, 0.4115, 0), "y", "carbon", "injNozzle", (0, -0.06, 0), seg=10, r2=0.0035)
            cyl(0.0056, 0.006, (0, 0.416, 0), "y", "injector", "injNozzle", (0, -0.06, 0), seg=14)
            cyl(0.015, 0.03, (0, 0.551, 0), "y", "plastic", "injBody", b, seg=20, bevel=0.002)
            box((0.022, 0.014, 0.016), (0, 0.574, 0.008), "plastic", "injBody", b, r=0.003)
            for dx in (-0.004, 0.004):
                cyl(0.0012, 0.008, (dx, 0.584, 0.008), "y", "brass", "injBody", b, seg=6)
            torus(0.0085, 0.0022, (0, 0.428, 0), "y", "copper", "injWasher", (0, -0.02, 0.05), seg=20, rseg=6)
            box((0.05, 0.008, 0.02), (-0.03, 0.53, 0), "forged", "injBody", b, r=0.003)
            bolt((-0.05, 0.538, 0), "y", 0.006, "injBody", b, kind="12pt")
            cyl(0.004, 0.17, (0, 0.445, 0.085), "z", "steel", "injBody", b, seg=8)
            cyl(0.007, 0.012, (0, 0.445, 0.165), "z", "brass", "injBody", b, seg=6)


def fuel():
    set_comp("fuel")
    ex = (0, 0.15, 0.12)
    rail = cast([cyl(0.022, 0.86, (0.02, 0.36, 0.215), "x", "forged", seg=24)] + [cyl(0.011, 0.03, (CX(i), 0.375, 0.215), "y", "forged", seg=12) for i in range(6)]
                + [box((0.03, 0.05, 0.03), (x, 0.335, 0.195), "forged") for x in (0.25, -0.05, -0.33)], "rail", "forged", "fRail", ex, voxel=0.002, target=5600)
    lathe([(0.026, 0), (0.026, 0.015), (0.016, 0.02), (0.016, 0.04), (0.012, 0.045), (0.012, 0.06), (0, 0.06)], (0.45, 0.36, 0.215), "brass", "fRail", ex, "x", 6)
    lathe([(0.026, 0), (0.026, 0.012), (0.015, 0.016), (0.015, 0.05), (0, 0.05)], (-0.41, 0.36, 0.215), "brass", "fRail", ex, "x", 6, rot=(0, 0, math.pi))
    # rail pressure sensor in the rear end of the rail
    sensor(cyl(0.012, 0.03, (-0.475, 0.36, 0.215), "x", "plastic", "fRail", ex, seg=16), "rail")
    sensor(box((0.02, 0.022, 0.016), (-0.498, 0.36, 0.215), "plastic", "fRail", ex, r=0.003), "rail")
    for i in range(6):
        cyl(0.009, 0.02, (CX(i), 0.388, 0.215), "y", "brass", "fRail", ex, seg=6)
    for x in (0.25, -0.05, -0.33):
        bolt((x, 0.32, 0.232), "z", 0.007, "fRail", ex, kind="12pt")
    le = (0, 0.25, 0.05)
    for i in range(6):
        tube([(CX(i), 0.39, 0.215), (CX(i), 0.42, 0.205), (CX(i), 0.445, 0.175)], 0.0045, "hp_line", "fLines", le, rseg=8)
        cyl(0.007, 0.012, (CX(i), 0.445, 0.178), "z", "brass", "fLines", le, seg=6)
    tube([(0.47, 0.31, 0.235), (0.47, 0.34, 0.225), (0.45, 0.36, 0.215)], 0.0045, "hp_line", "fLines", le, rseg=8)
    pe = (0.15, -0.1, 0.1)
    pump = cast([box((0.12, 0.12, 0.1), (0.47, 0.2, 0.235), "alu"), cyl(0.05, 0.05, (0.47, 0.2, 0.3), "z", "alu", seg=32)]
                + [cyl(0.02, 0.04, (x, 0.275, 0.235), "y", "alu", seg=20) for x in (0.44, 0.5)], "pump", "alu_cast", "fPump", pe, voxel=0.0025, target=4200)
    for x in (0.44, 0.5):
        cyl(0.011, 0.015, (x, 0.302, 0.235), "y", "brass", "fPump", pe, seg=6)
    cyl(0.016, 0.035, (0.47, 0.16, 0.302), "z", "plastic", "fPump", pe, seg=18)
    box((0.02, 0.016, 0.014), (0.47, 0.14, 0.32), "plastic", "fPump", pe, r=0.003)
    for dx, dy in ((0.045, 0.045), (-0.045, 0.045), (0.045, -0.045), (-0.045, -0.045)):
        bolt((0.47 + dx, 0.2 + dy, 0.289), "z", 0.006, "fPump", pe)
    cyl(0.008, 0.02, (0.53, 0.2, 0.235), "x", "brass", "fPump", pe, seg=6)
    # low-pressure supply / return lines
    tube([(0.53, 0.2, 0.235), (0.56, 0.17, 0.27), (0.4, 0.06, 0.29), (0.2, 0.05, 0.29)], 0.006, "hose", "fPump", pe, rseg=8)


def valve_cover():
    set_comp("valveCover")
    ex = (0, 0.12, 0)
    parts = [box((1.1, 0.15, 0.3), (0, 0.635, 0), "paint", r=0.0), box((1.13, 0.016, 0.33), (0, 0.564, 0), "paint")]
    for k in range(5):
        parts.append(box((0.92, 0.016, 0.016), (0, 0.714, -0.1 + k * 0.05), "paint"))
    for k in range(7):
        parts.append(box((0.016, 0.014, 0.24), (-0.45 + k * 0.15, 0.712, 0), "paint"))
    parts.append(cyl(0.055, 0.06, (-0.38, 0.73, -0.05), "y", "paint", seg=32))  # CCV filter housing boss
    for x in list(BULK) + [0.555, -0.555]:
        for s in (1, -1):
            parts.append(cyl(0.013, 0.016, (x if abs(x) < 0.55 else x, 0.575, s * 0.155) if abs(x) < 0.55 else (x, 0.575, 0), "y", "paint", seg=14))
    vc = cast(parts, "cover", "paint", "vcBody", ex, voxel=0.004, smooth=10, target=15300)
    boolean(vc, [box((1.3, 0.1, 0.5), (0, 0.558 - 0.05, 0), "machined")])
    for s in (1, -1):
        bolt_row((-0.48, 0.586, s * 0.155), (0.48, 0.586, s * 0.155), 7, "y", 0.008, "vcBody", ex)
    for x in (0.555, -0.555):
        bolt((x, 0.586, 0), "y", 0.008, "vcBody", ex)
    lathe([(0, 0), (0.032, 0), (0.032, 0.012), (0.028, 0.02), (0.028, 0.03), (0, 0.03)], (0.3, 0.712, 0.08), "yellow", "vcCap", (0, 0.25, 0), "y", 32)
    box((0.05, 0.012, 0.01), (0.3, 0.746, 0.08), "yellow", "vcCap", (0, 0.25, 0), r=0.003)
    # closed crankcase ventilation: spinning-disc separator cover and the outlet hose
    lathe([(0, 0), (0.05, 0), (0.052, 0.006), (0.05, 0.03), (0.03, 0.04), (0, 0.04)], (-0.38, 0.76, -0.05), "plastic", "vcBody", ex, "y", 36)
    tube([(-0.38, 0.775, -0.1), (-0.38, 0.78, -0.16), (-0.42, 0.7, -0.2)], 0.016, "hose", "vcBody", ex, rseg=12)
    hose_clamp(0.017, (-0.38, 0.777, -0.11), "z", "vcBody", ex)
    box((0.05, 0.03, 0.02), (0.1, 0.62, 0.158), "plastic", "vcBody", ex, r=0.004)
    box((0.16, 0.003, 0.06), (0.05, 0.723, -0.105), "plate", "vcBody", ex, r=0.001)
    shape_extrude([(-0.555, -0.15), (0.555, -0.15), (0.555, 0.15), (-0.555, 0.15)], [(-0.53, -0.13, 0.0001)], 0.004, "rubber", "vcGasket", (0, -0.04, 0), p=(0, HEAD_TOP, 0), plane="xz")


def intake_manifold():
    set_comp("intakeManifold")
    ex = (0, 0, 0.12)
    parts = [box((1.0, 0.09, 0.1), (0, 0.535, 0.27), "alu")]
    for i in range(6):
        parts.append(cyl(0.032, 0.09, (CX(i), 0.5, 0.215), "z", "alu", seg=20))
        parts.append(box((0.11, 0.07, 0.012), (CX(i), 0.49, 0.188), "alu"))
    for k in range(8):
        parts.append(box((0.01, 0.07, 0.012), (-0.42 + k * 0.12, 0.535, 0.32), "alu"))
    parts.append(cyl(0.05, 0.08, (0.48, 0.58, 0.27), "y", "alu", seg=28))  # inlet neck
    parts.append(box((0.12, 0.05, 0.08), (0.54, 0.55, 0.27), "alu"))  # EGR mixer boss at the front
    im = cast(parts, "plenum", "alu_cast", "imPlenum", ex, voxel=0.0035, smooth=6, target=12600)
    boolean(im, [box((1.2, 0.1, 0.03), (0, 0.49, 0.172), "machined")])
    for i in range(6):
        for dx in (-0.045, 0.045):
            bolt((CX(i) + dx, 0.49, 0.2), "z", 0.006, "imPlenum", ex)
    sensor(cyl(0.012, 0.03, (0.2, 0.592, 0.27), "y", "plastic", "imPlenum", ex, seg=16), "map")
    sensor(box((0.022, 0.014, 0.016), (0.2, 0.612, 0.278), "plastic", "imPlenum", ex, r=0.003), "map")
    ie = (0.12, 0.15, 0.12)
    # intake air heater (grid heater) between the elbow and the plenum
    box((0.13, 0.025, 0.13), (0.48, 0.632, 0.27), "heater", "imInlet", ie, r=0.004)
    for dz in (-0.04, 0.04):
        cyl(0.006, 0.03, (0.548, 0.632, 0.27 + dz), "x", "copper", "imInlet", ie, seg=8)
        bolt((0.562, 0.632, 0.27 + dz), "x", 0.008, "imInlet", ie, kind="nut")
    # electronic intake throttle valve (used to raise exhaust temperature for DPF regeneration)
    te = (0.12, 0.25, 0.2)
    thr = cast([cyl(0.054, 0.06, (0.48, 0.675, 0.27), "y", "alu", seg=32), box((0.07, 0.08, 0.06), (0.48, 0.675, 0.33), "alu")], "throttle", "alu_cast", "imThrottle", te, voxel=0.0025, target=5000)
    sensor(box((0.06, 0.07, 0.05), (0.48, 0.675, 0.355), "plastic", "imThrottle", te, r=0.008), "thr")
    sensor(box((0.02, 0.016, 0.02), (0.505, 0.71, 0.36), "plastic", "imThrottle", te, r=0.003), "thr")
    tube([(0.48, 0.7, 0.27), (0.48, 0.74, 0.27), (0.51, 0.785, 0.27), (0.56, 0.8, 0.27)], 0.05, "alu_cast", "imInlet", ie, rseg=24)
    cyl(0.054, 0.08, (0.6, 0.8, 0.27), "x", "hose_sil", "imInlet", ie, seg=32)
    for x in (0.575, 0.625):
        hose_clamp(0.056, (x, 0.8, 0.27), "x", "imInlet", ie)


def exhaust_manifold():
    set_comp("exhaustManifold")
    for sub, x0, x1, exx in (("emFront", 0.0, 0.48, 0.12), ("emRear", -0.48, 0.0, -0.12)):
        e = (exx, 0, -0.1)
        parts = [cyl(0.042, x1 - x0 - 0.03, ((x0 + x1) / 2 + (0.01 if exx > 0 else -0.01), 0.49, -0.255), "x", "exh_iron", seg=28)]
        for i in range(6):
            if x0 < CX(i) < x1:
                parts.append(sweep(catmull([(CX(i), 0.49, -0.18), (CX(i), 0.49, -0.21), (CX(i) + (-0.012 if exx > 0 else 0.012), 0.49, -0.245)], 12), 0.03, "exh_iron", rseg=16))
                parts.append(box((0.11, 0.07, 0.014), (CX(i), 0.49, -0.188), "exh_iron"))
                for dx in (-0.042, 0.042):
                    parts.append(cyl(0.01, 0.02, (CX(i) + dx, 0.49, -0.195), "z", "exh_iron", seg=12))
        if sub == "emRear":
            parts.append(cyl(0.048, 0.13, (-0.02, 0.555, -0.27), "y", "exh_iron", seg=28))  # riser to the turbo
            parts.append(box((0.115, 0.016, 0.115), (-0.02, 0.618, -0.27), "exh_iron"))
        m = cast(parts, sub, "exh_iron", sub, e, voxel=0.003, smooth=6, target=9800)
        cuts = [box((0.6, 0.05, 0.05), ((x0 + x1) / 2, 0.49, -0.155), "machined")]
        if sub == "emRear":
            cuts.append(box((0.2, 0.05, 0.2), (-0.02, 0.651, -0.27), "machined"))
        boolean(m, cuts)
        m["heat"] = 0.85
        for i in range(6):
            if x0 < CX(i) < x1:
                for dx in (-0.042, 0.042):
                    cyl(0.0045, 0.03, (CX(i) + dx, 0.49, -0.198), "z", "stud", sub, e, seg=8)
                    bolt((CX(i) + dx, 0.49, -0.208), "z", 0.0075, sub, e, kind="nut", surf="bolt_hot")
                    bolt((CX(i) + dx, 0.49, -0.2), "-z", 0.0075, sub, e, kind="plug", surf="bolt_hot")
                box((0.11, 0.065, 0.003), (CX(i), 0.49, -0.1795), "gasket", "emGasket", (exx, 0, -0.03), r=0.002)
    # slip joint between the halves (expansion bellows)
    for x in (-0.012, -0.004, 0.004, 0.012):
        torus(0.044, 0.004, (x, 0.49, -0.255), "x", "stainless", "emRear", (-0.12, 0, -0.1), seg=32, rseg=6)
    for dx, dz in ((0.042, 0.042), (-0.042, 0.042), (0.042, -0.042), (-0.042, -0.042)):
        cyl(0.0045, 0.03, (-0.02 + dx, 0.63, -0.27 + dz), "y", "stud", "emRear", (-0.12, 0, -0.1), seg=8)
    # exhaust gas temperature sensor in the front log
    cyl(0.006, 0.05, (0.3, 0.52, -0.28), "y", "stainless", "emFront", (0.12, 0, -0.1), seg=10)
    bolt((0.3, 0.545, -0.28), "y", 0.008, "emFront", (0.12, 0, -0.1), kind="nut", surf="bolt_hot")


def _volute(cx, cy, cz, r0, r1, a0, a1, turns_pts, surf, d=1):
    """Scroll (snail) housing around the x axis: a swept circle whose radius grows as it wraps the wheel."""
    path = []
    for k in range(turns_pts + 1):
        t = k / turns_pts
        a = a0 + (a1 - a0) * t
        rr = r0 + (r1 - r0) * t
        rc = 0.062 + rr * 0.9
        path.append(Vector((cx, cy + math.cos(a) * rc, cz + math.sin(a) * rc)))
    return sweep(path, lambda t: r0 + (r1 - r0) * t, surf, rseg=18, name="volute")


def turbo():
    set_comp("turbo")
    X, Y, Z = -0.02, 0.68, -0.27
    te, ce, he = (-0.2, 0, 0), (0.22, 0, 0), (0, 0.1, -0.1)
    # turbine housing: twin-scroll volute, inlet flange down to the manifold riser, axial outlet with V-band flange
    tp = [_volute(X - 0.065, Y, Z, 0.022, 0.042, -2.6, 2.4, 40, "exh_iron"),
          lathe([(0, 0), (0.06, 0), (0.06, 0.05), (0, 0.05)], (X - 0.09, Y, Z), "exh_iron", axis="x", seg=36),
          lathe([(0, 0), (0.05, 0), (0.046, 0.05), (0.052, 0.055), (0.052, 0.065), (0, 0.065)], (X - 0.155, Y, Z), "exh_iron", axis="x", seg=36, rot=(0, 0, 0)),
          box((0.1, 0.08, 0.08), (X, Y - 0.065, Z), "exh_iron"), box((0.112, 0.014, 0.112), (X, Y - 0.1, Z), "exh_iron"),
          cyl(0.048, 0.03, (X - 0.03, Y, Z), "x", "exh_iron", seg=32)]
    th = cast(tp, "turbine_housing", "exh_iron", "tTurbHsg", te, voxel=0.0025, smooth=6, target=11200)
    boolean(th, [cyl(0.04, 0.1, (X - 0.18, Y, Z), "x", "machined", seg=40), box((0.2, 0.04, 0.2), (X, Y - 0.127, Z), "machined"),
                 cyl(0.036, 0.04, (X - 0.06, Y, Z), "x", "machined", seg=36)])
    th["heat"] = 1.0
    # electric VGT actuator on a heat shield bracket, with its linkage to the nozzle ring
    box((0.07, 0.003, 0.07), (X - 0.06, Y + 0.068, Z + 0.06), "stainless", "tTurbHsg", te, r=0.002)
    sensor(cast([box((0.07, 0.055, 0.055), (X - 0.07, Y + 0.1, Z + 0.06), "plastic"), cyl(0.026, 0.06, (X - 0.07, Y + 0.1, Z + 0.032), "x", "plastic", seg=24)], "vgt", "plastic", "tTurbHsg", te, voxel=0.002, target=3000), "vgt")
    sensor(box((0.022, 0.016, 0.018), (X - 0.035, Y + 0.13, Z + 0.07), "plastic", "tTurbHsg", te, r=0.003), "vgt")
    tube([(X - 0.08, Y + 0.072, Z + 0.06), (X - 0.08, Y + 0.05, Z + 0.045), (X - 0.065, Y + 0.035, Z + 0.035)], 0.003, "steel", "tTurbHsg", te, rseg=6)
    for dx, dz in ((0.042, 0.042), (-0.042, 0.042), (0.042, -0.042), (-0.042, -0.042)):
        bolt((X + dx, Y - 0.09, Z + dz), "y", 0.0075, "tTurbHsg", te, kind="nut", surf="bolt_hot")
    # center (bearing) housing: water and oil cooled, V-band clamps either side
    chra = cast([cyl(0.04, 0.06, (X + 0.025, Y, Z), "x", "iron", seg=32), cyl(0.012, 0.03, (X + 0.025, Y + 0.04, Z), "y", "iron", seg=12),
                 box((0.03, 0.04, 0.035), (X + 0.025, Y - 0.045, Z), "iron"), cyl(0.009, 0.06, (X + 0.025, Y, Z + 0.04), "z", "iron", seg=12)],
                "chra", "iron", "tCenter", None, voxel=0.002, target=4000)
    boolean(chra, [cyl(0.0122, 0.08, (X + 0.025, Y, Z), "x", "machined", seg=28), cyl(0.023, 0.006, (X + 0.056, Y, Z), "x", "machined", seg=32)])
    # bearing system: two floating bronze journal bearings, thrust bearing and collar at the compressor end
    be = (0.1, 0.14, 0)
    for x in (X + 0.008, X + 0.042):
        lathe([(0.0064, -0.006), (0.0118, -0.006), (0.0118, 0.006), (0.0064, 0.006), (0.0064, -0.006)], (x, Y, Z), "bearing", "tBearings", be, "x", 28)
        for k in range(4):
            a4 = k / 4 * math.tau
            cyl(0.0014, 0.003, (x, Y + math.cos(a4) * 0.0117, Z + math.sin(a4) * 0.0117), "x", "hole", "tBearings", be, seg=6)
    lathe([(0.0075, -0.0016), (0.022, -0.0016), (0.022, 0.0016), (0.0075, 0.0016), (0.0075, -0.0016)], (X + 0.055, Y, Z), "bearing", "tBearings", be, "x", 32)
    for k in range(3):
        a3 = k / 3 * math.tau + 0.5
        box((0.0034, 0.006, 0.0016), (X + 0.055, Y + math.cos(a3) * 0.013, Z + math.sin(a3) * 0.013), "hole", "tBearings", be, rot=(-a3, 0, 0))
    cyl(0.014, 0.004, (X + 0.0595, Y, Z), "x", "journal", "tBearings", be, seg=24)  # thrust collar
    # VGT nozzle ring: pivoting vanes between the turbine housing and the wheel
    ne = (-0.14, 0.13, 0)
    lathe([(0.04, 0), (0.063, 0), (0.063, 0.004), (0.04, 0.004), (0.04, 0)], (X - 0.034, Y, Z), "stainless", "tNozzle", ne, "x", 40)
    for k in range(12):
        a12 = k / 12 * math.tau
        box((0.012, 0.016, 0.0022), (X - 0.041, Y + math.cos(a12) * 0.051, Z + math.sin(a12) * 0.051), "stainless", "tNozzle", ne, rot=(-a12 + 0.9, 0, 0))
        cyl(0.002, 0.008, (X - 0.03, Y + math.cos(a12) * 0.051, Z + math.sin(a12) * 0.051), "x", "steel", "tNozzle", ne, seg=6)
    torus(0.058, 0.0022, (X - 0.027, Y, Z), "x", "stainless", "tNozzle", ne, seg=40, rseg=5)  # unison ring
    vband(0.052, (X - 0.005, Y, Z), "x", "tCenter")
    vband(0.05, (X + 0.058, Y, Z), "x", "tCenter")
    tube([(X + 0.025, Y + 0.055, Z), (X + 0.05, Y + 0.07, Z + 0.08), (X + 0.09, Y - 0.1, Z + 0.11), (X + 0.1, Y - 0.25, Z + 0.1)], 0.0045, "stainless", "tCenter", he, rseg=8)
    tube([(X + 0.025, Y - 0.065, Z), (X + 0.03, Y - 0.08, Z + 0.06), (X + 0.04, Y - 0.15, Z + 0.09), (X + 0.04, Y - 0.32, Z + 0.1)], 0.011, "hose", "tCenter", he, rseg=12)
    tube([(X + 0.025, Y, Z + 0.07), (X + 0.06, Y - 0.05, Z + 0.12), (X + 0.15, Y - 0.12, Z + 0.1)], 0.005, "stainless", "tCenter", he, rseg=8)
    # compressor housing: aluminum volute, inlet bell with clamp, outlet to the charge air cooler
    cp = [_volute(X + 0.1, Y, Z, 0.022, 0.04, 2.4, -2.4, 40, "alu"),
          lathe([(0, 0), (0.052, 0), (0.05, 0.03), (0, 0.03)], (X + 0.075, Y, Z), "alu", axis="x", seg=40),
          lathe([(0, 0), (0.046, 0), (0.044, 0.06), (0.054, 0.068), (0.054, 0.078), (0, 0.078)], (X + 0.1, Y, Z), "alu", axis="x", seg=40),
          sweep(catmull([(X + 0.1, Y + 0.1, Z + 0.02), (X + 0.1, Y + 0.15, Z + 0.05), (X + 0.17, Y + 0.18, Z + 0.11), (X + 0.22, Y + 0.18, Z + 0.15)], 24), 0.032, "alu", rseg=20)]
    ch = cast(cp, "compressor_housing", "alu_cast", "tCompHsg", ce, voxel=0.0025, smooth=6, target=9800)
    boolean(ch, [cyl(0.04, 0.1, (X + 0.19, Y, Z), "x", "machined", seg=40), cyl(0.026, 0.06, (X + 0.24, Y + 0.18, Z + 0.15), "x", "machined", seg=32)])
    hose_clamp(0.056, (X + 0.165, Y, Z), "x", "tCompHsg", ce)
    # shaft, turbine wheel (inconel) and compressor wheel (forged aluminum), hidden until it comes apart
    se = (-0.08, -0.14, 0)
    cyl(0.006, 0.2, (X + 0.02, Y, Z), "x", "journal", "tShaft", se, seg=10)
    for x in (X - 0.004, X + 0.066):  # piston-ring seals at each end of the shaft
        torus(0.0085, 0.0012, (x, Y, Z), "x", "ring", "tShaft", se, seg=20, rseg=4)
        cyl(0.0085, 0.006, (x, Y, Z), "x", "journal", "tShaft", se, seg=16)
    bolt((X + 0.118, Y, Z), "x", 0.008, "tCompWheel", (0.1, -0.14, 0), kind="nut")

    def wheel(x, r, surf, sub, ex, n, back, splitter=False):
        lathe([(0, -0.015), (r * 0.4, -0.015), (r, -0.012 * back), (r * 0.95, -0.009 * back), (r * 0.3, 0.015), (0, 0.015)], (x, Y, Z), surf, sub, ex, "x", 36)
        for k in range(n):
            for sp in ((False, True) if splitter else (False,)):
                a = (k + (0.5 if sp else 0)) / n * math.tau
                h = r * (0.7 if sp else 1.0)
                b = box((0.026 if not sp else 0.016, h, 0.0022), (x, Y, Z), surf, sub, ex)
                import bmesh as _b
                bm = _b.new(); bm.from_mesh(b.data)
                _b.ops.translate(bm, vec=(0.006 * (1 if sp else 0) * back, h / 2, 0), verts=bm.verts)
                for v in bm.verts:  # twist the blade along the flow path
                    v.co.z += (v.co.x) * 0.5 * (v.co.y / r)
                _b.ops.rotate(bm, matrix=Matrix.Rotation(-a, 3, "X"), verts=bm.verts, cent=(0, 0, 0))
                bm.to_mesh(b.data); bm.free()
                smooth_by_angle(b, 30)
    wheel(X - 0.06, 0.04, "turbine_wheel", "tShaft", se, 11, 1)
    wheel(X + 0.1, 0.038, "comp_wheel", "tCompWheel", (0.1, -0.14, 0), 7, -1, splitter=True)


def egr():
    set_comp("egr")
    ce = (0, 0.18, -0.14)
    # cooler: stainless shell with expansion bellows, cast end tanks, coolant in/out
    cool = cast([cyl(0.042, 0.28, (0.36, 0.585, -0.22), "x", "stainless", seg=32)]
                + [lathe([(0, 0), (0.05, 0), (0.05, 0.02), (0.03, 0.05), (0, 0.05)], (0.5, 0.585, -0.22), "stainless", axis="x", seg=32),
                   lathe([(0, 0), (0.05, 0), (0.05, 0.02), (0.03, 0.05), (0, 0.05)], (0.22, 0.585, -0.22), "stainless", axis="x", seg=32, rot=(0, 0, math.pi))]
                + [cyl(0.012, 0.05, (x, 0.63, -0.22), "y", "stainless", seg=14) for x in (0.25, 0.47)], "cooler", "stainless", "eCooler", ce, voxel=0.0022, smooth=4, target=6300)
    cool["heat"] = 0.65
    cool["hotX"] = 0.17
    for x in (0.29, 0.3, 0.31):
        torus(0.044, 0.003, (x, 0.585, -0.22), "x", "stainless", "eCooler", ce, seg=32, rseg=6)
    for x in (0.25, 0.47):
        hose_clamp(0.013, (x, 0.645, -0.22), "y", "eCooler", ce)
        tube([(x, 0.655, -0.22), (x, 0.69, -0.2), (x - 0.04 if x > 0.3 else x + 0.04, 0.7, -0.12)], 0.012, "hose", "eCooler", ce, rseg=12)
    for x in (0.2, 0.52):
        bolt_circle_x(x, 0.585, -0.22, 0.04, 6, "x" if x > 0.3 else "-x", 0.004, "eCooler", ce)
    # EGR temperature sensors either side of the cooler
    for x in (0.215, 0.5):
        cyl(0.005, 0.03, (x, 0.625, -0.22), "y", "stainless", "eCooler", ce, seg=8)
        bolt((x, 0.642, -0.22), "y", 0.007, "eCooler", ce, kind="nut")
    # valve at the front with its electric actuator
    ve = (0.15, 0.12, -0.05)
    cast([box((0.06, 0.07, 0.07), (0.555, 0.6, -0.2), "iron"), cyl(0.03, 0.03, (0.555, 0.6, -0.22), "x", "iron", seg=20)], "egrv", "iron", "eValve", ve, voxel=0.002, target=3000)
    sensor(cast([box((0.055, 0.055, 0.06), (0.555, 0.665, -0.2), "plastic"), cyl(0.026, 0.02, (0.555, 0.7, -0.2), "y", "plastic", seg=24)], "egra", "plastic", "eValve", ve, voxel=0.002, target=2500), "egr")
    sensor(box((0.02, 0.016, 0.02), (0.58, 0.69, -0.175), "plastic", "eValve", ve, r=0.003), "egr")
    # pipes: hot gas from the manifold up to the cooler, cooled gas over the front to the mixer on the intake
    pe = (0.2, 0.25, 0)
    hot = tube([(0.4, 0.53, -0.255), (0.3, 0.55, -0.24), (0.2, 0.585, -0.22)], 0.02, "stainless", "ePipes", pe, rseg=16)
    hot["heat"] = 0.9
    cold = tube([(0.555, 0.63, -0.2), (0.63, 0.68, -0.08), (0.63, 0.7, 0.12), (0.57, 0.59, 0.27)], 0.024, "stainless", "ePipes", pe, rseg=16)
    cold["heat"] = 0.18
    for x, y, z in ((0.63, 0.69, 0.02), (0.3, 0.55, -0.24)):
        for d in (-0.01, 0, 0.01):
            torus(0.027, 0.004, (x, y, z + d), "z", "stainless", "ePipes", pe, seg=28, rseg=6)
    vband(0.028, (0.58, 0.6, 0.26), "y", "ePipes", pe)
    # delta-pressure sensor lines (EGR flow measurement)
    tube([(0.63, 0.69, -0.04), (0.6, 0.74, -0.02), (0.58, 0.74, 0.04)], 0.0025, "stainless", "ePipes", pe, rseg=6)
    box((0.03, 0.02, 0.04), (0.58, 0.745, 0.06), "plastic", "ePipes", pe, r=0.004)


def exhaust_outlet():
    """Turbine outlet to the aftertreatment (DOC / DPF / SCR on the truck): V-band, elbow, flex section, sensors,
    hydrocarbon doser."""
    set_comp("exhaustOutlet")
    X, Y, Z = -0.02, 0.68, -0.27
    e = (-0.15, 0.05, -0.18)
    vband(0.054, (X - 0.155, Y, Z), "x", "xoElbow", e)
    path = catmull([(X - 0.155, Y, Z), (X - 0.22, Y, Z), (-0.28, 0.63, -0.31), (-0.31, 0.5, -0.35), (-0.32, 0.36, -0.37)], 40)
    el = sweep(path, 0.048, "exh_iron", "xoElbow", e, rseg=24, name="elbow")
    el["heat"] = 0.8
    lathe([(0.048, 0), (0.062, 0), (0.062, 0.012), (0.048, 0.012)], (-0.32, 0.36, -0.37), "exh_iron", "xoElbow", e, "y", 36, rot=(math.pi, 0, 0))
    # flexible section (braided bellows) and the stub that goes to the DOC/DPF/SCR
    fe = (-0.15, -0.1, -0.25)
    for k in range(14):
        torus(0.05, 0.005, (-0.32, 0.345 - k * 0.008, -0.37), "y", "stainless", "xoFlex", fe, seg=36, rseg=6)
    cyl(0.051, 0.11, (-0.32, 0.29, -0.37), "y", "braid", "xoFlex", fe, seg=36, cap=False)
    cyl(0.05, 0.08, (-0.32, 0.2, -0.37), "y", "stainless", "xoFlex", fe, seg=36)
    torus(0.05, 0.006, (-0.32, 0.16, -0.37), "y", "stainless", "xoFlex", fe, seg=36, rseg=6)
    # engine-out NOx sensor and exhaust temperature sensor, with their harness pigtails
    se = (-0.05, 0.1, -0.15)
    cyl(0.008, 0.05, (-0.24, 0.66, -0.33), "z", "stainless", "xoSensors", se, seg=12)
    bolt((-0.24, 0.66, -0.355), "-z", 0.011, "xoSensors", se, kind="nut", surf="bolt_hot")
    tube([(-0.24, 0.66, -0.37), (-0.25, 0.7, -0.42), (-0.2, 0.78, -0.4)], 0.004, "plastic", "xoSensors", se, rseg=6)
    box((0.07, 0.04, 0.025), (-0.17, 0.79, -0.39), "plastic", "xoSensors", se, r=0.005)  # NOx sensor control box
    cyl(0.005, 0.04, (-0.3, 0.52, -0.4), "z", "stainless", "xoSensors", se, seg=10)
    bolt((-0.3, 0.52, -0.42), "-z", 0.008, "xoSensors", se, kind="nut", surf="bolt_hot")
    # aftertreatment hydrocarbon doser (the "7th injector"): sprays fuel for active DPF regeneration
    de = (0.05, -0.05, -0.15)
    cast([box((0.05, 0.05, 0.05), (-0.31, 0.44, -0.415), "iron"), cyl(0.014, 0.05, (-0.31, 0.44, -0.44), "z", "iron", seg=16)], "doser", "iron", "xoDoser", de, voxel=0.0018, target=2500)
    box((0.03, 0.02, 0.025), (-0.31, 0.47, -0.43), "plastic", "xoDoser", de, r=0.003)
    tube([(-0.29, 0.44, -0.43), (-0.25, 0.38, -0.42), (-0.15, 0.3, -0.36), (0.0, 0.25, -0.3)], 0.004, "steel_bright", "xoDoser", de, rseg=6)
    for s in (1, -1):
        tube([(-0.31, 0.415, -0.43 + s * 0.012), (-0.3, 0.37, -0.45 + s * 0.01), (-0.22, 0.32, -0.42 + s * 0.01)], 0.004, "hose", "xoDoser", de, rseg=6)
