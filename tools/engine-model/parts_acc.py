"""Engine-mounted units built with their working internals, so they come apart on the inspection bench the way they
do on a rebuild bench: alternator, A/C compressor, starter motor, air brake compressor, water pump and oil pump.
Outside shapes and mounting points match the earlier solid versions, so nothing around them moves."""
import math
import bmesh
from mathutils import Vector
from lib import *
from lib import AX
from parts_core import BELT_X
from parts_ends import poly_v_pulley


def prism(outline, depth, p, axis, surf, sub=None, ex=None, name="prism"):
    """Flat outline [(u, v)] extruded by depth (centered) along axis. For axis x, u -> -z and v -> y."""
    ob = shape_extrude(outline, [], depth, surf, sub, ex, (0, 0, 0), plane="xy", name=name)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    if axis != "z":
        bmesh.ops.transform(bm, matrix=AX[axis], verts=bm.verts)
    bm.to_mesh(ob.data)
    bm.free()
    ob.location = p
    return ob


def shell_x(x0, x1, r_out, r_in, p_yz, surf, sub=None, ex=None, floor=None, seg=40, name="shell"):
    """Thin-walled cup or tube along x (a housing cut open). floor=('lo'|'hi', thickness, bore radius) closes one end."""
    L = x1 - x0
    if floor is None:
        pts = [(r_in, 0), (r_out, 0), (r_out, L), (r_in, L), (r_in, 0)]
    else:
        end, t, rb = floor
        if end == "lo":
            pts = [(rb, 0), (r_out, 0), (r_out, L), (r_in, L), (r_in, t), (rb, t), (rb, 0)]
        else:
            pts = [(r_in, 0), (r_out, 0), (r_out, L), (rb, L), (rb, L - t), (r_in, L - t), (r_in, 0)]
    return lathe(pts, (x0, p_yz[0], p_yz[1]), surf, sub, ex, "x", seg, name=name)


def coil_spring_x(x0, x1, r, wire, y, z, turns, surf, sub=None, ex=None):
    k = int(turns * 12)
    pts = [Vector((x0 + (x1 - x0) * i / k, y + math.cos(i / 12 * math.tau) * r, z + math.sin(i / 12 * math.tau) * r)) for i in range(k + 1)]
    return sweep(pts, wire, surf, sub, ex, rseg=5, name="spring")


# ---------------------------------------------------------------- alternator
def alternator():
    """Brush-type 12 V alternator: drive-end and slip-ring-end frames clamp the stator; claw-pole rotor on two
    bearings; rectifier bridge, regulator and brush holder under the rear cover."""
    set_comp("alternator")
    Y, Z = 0.42, 0.27
    YZ = (Y, Z)
    EARS = [(Y - 0.07, Z + s * 0.06) for s in (1, -1)]

    # slip-ring end frame (rear housing): cup open toward the stator, mounting ears, cooling windows
    re = (-0.12, 0, 0)
    parts = [shell_x(0.55, 0.612, 0.08, 0.075, YZ, "alu", floor=("lo", 0.006, 0.02))]
    parts += [cyl(0.013, 0.062, (0.581, y, z), "x", "alu", seg=16) for y, z in EARS]
    parts.append(cyl(0.024, 0.014, (0.557, Y, Z), "x", "alu", seg=24))  # rear bearing boss
    rear = cast(parts, "altRear", "alu_cast", "aRear", re, voxel=0.0018, smooth=2, target=5200)
    boolean(rear, [cyl(0.0105, 0.04, (0.555, Y, Z), "x", "machined", seg=20)]
            + [box((0.014, 0.012, 0.03), (0.553, Y + math.cos(a) * 0.05, Z + math.sin(a) * 0.05), "hole", rot=(-a, 0, 0)) for a in [k * math.tau / 8 + 0.2 for k in range(8)]])
    for k in range(10):  # side cooling slots
        a = k / 10 * math.tau
        box((0.03, 0.012, 0.005), (0.59, Y + math.cos(a) * 0.0795, Z + math.sin(a) * 0.0795), "hole", "aRear", re, rot=(-a, 0, 0))

    # stator: laminated stack with the three-phase winding end turns sticking out both sides
    se = (0, 0, 0)
    lathe([(0.052, 0), (0.0825, 0), (0.0825, 0.022), (0.052, 0.022), (0.052, 0)], (0.611, Y, Z), "lamination", "aStator", se, "x", 48)
    for k in range(1, 4):  # lamination seams around the outside
        torus(0.0826, 0.0005, (0.611 + k * 0.0055, Y, Z), "x", "lamination", "aStator", se, seg=40, rseg=3)
    for x in (0.605, 0.639):
        torus(0.061, 0.0075, (x, Y, Z), "x", "winding", "aStator", se, seg=40, rseg=8)
    for k in range(36):  # slot wedges / winding visible in the bore
        a = k / 36 * math.tau
        box((0.022, 0.003, 0.0035), (0.622, Y + math.cos(a) * 0.0525, Z + math.sin(a) * 0.0525), "winding", "aStator", se, rot=(-a, 0, 0))
    for k in range(3):  # phase leads to the rectifier
        a = 2.2 + k * 0.25
        tube([(0.605, Y + math.cos(a) * 0.06, Z + math.sin(a) * 0.06), (0.575, Y + math.cos(a) * 0.064, Z + math.sin(a) * 0.064),
              (0.548, Y + math.cos(a) * 0.05, Z + math.sin(a) * 0.05)], 0.0016, "winding", "aStator", se, rseg=5)

    # drive-end frame: cup open toward the stator, front bearing, intake windows behind the fan
    fe = (0.2, 0, 0)
    parts = [shell_x(0.633, 0.69, 0.08, 0.075, YZ, "alu", floor=("hi", 0.006, 0.02))]
    parts += [cyl(0.013, 0.057, (0.6615, y, z), "x", "alu", seg=16) for y, z in EARS]
    parts.append(cyl(0.026, 0.012, (0.69, Y, Z), "x", "alu", seg=24))
    front = cast(parts, "altFront", "alu_cast", "aFront", fe, voxel=0.0018, smooth=2, target=5200)
    boolean(front, [cyl(0.0105, 0.05, (0.69, Y, Z), "x", "machined", seg=20)]
            + [box((0.016, 0.014, 0.034), (0.688, Y + math.cos(a) * 0.052, Z + math.sin(a) * 0.052), "hole", rot=(-a, 0, 0)) for a in [k * math.tau / 7 for k in range(7)]])
    for k in range(14):
        a = k / 14 * math.tau
        box((0.03, 0.012, 0.005), (0.66, Y + math.cos(a) * 0.0795, Z + math.sin(a) * 0.0795), "hole", "aFront", fe, rot=(-a, 0, 0))
    for y, z in EARS:  # through bolts clamp the two frames over the stator
        bolt((0.691, y, z), "x", 0.006, "aFront", fe)

    # rotor (turns with the pulley): shaft, claw poles, field coil, slip rings, bearings, internal fans
    pe = (0.3, 0.1, 0.12)
    roe = (0.16, 0.16, 0)
    with spin_wrap("aspin", (BELT_X, Y, Z), spin="belt", ratio=round(0.1 / 0.036, 4), axis="x"):
        for k in range(10):
            box((0.012, 0.03, 0.003), (0.698, Y + math.cos(k / 10 * math.tau) * 0.045, Z + math.sin(k / 10 * math.tau) * 0.045), "steel", "aPulley", pe, rot=(-(k / 10) * math.tau, 0, 0))
        cyl(0.065, 0.006, (0.692, Y, Z), "x", "steel", "aPulley", pe, seg=32)
        poly_v_pulley(0.036, 0.03, (BELT_X, Y, Z), "steel", "aPulley", pe)
        bolt((BELT_X + 0.018, Y, Z), "x", 0.01, "aPulley", pe, kind="nut")
        cyl(0.0085, 0.2, (0.63, Y, Z), "x", "journal", "aRotor", roe, seg=16)
        for x in (0.557, 0.69):  # sealed ball bearings
            lathe([(0.0105, -0.006), (0.021, -0.006), (0.021, 0.006), (0.0105, 0.006), (0.0105, -0.006)], (x, Y, Z), "bearing", "aRotor", roe, "x", 28)
        for s, x in ((1, 0.6), (-1, 0.644)):
            cyl(0.049, 0.01, (x, Y, Z), "x", "forged", "aRotor", roe, seg=36)  # pole plate
            for k in range(6):  # tapered claw fingers, interleaved with the other pole's
                a = (k + (0.5 if s < 0 else 0)) / 6 * math.tau
                fx = x + s * 0.019
                box((0.036, 0.006, 0.016), (fx, Y + math.cos(a) * 0.046, Z + math.sin(a) * 0.046), "forged", "aRotor", roe, rot=(-a, 0, 0))
        cyl(0.034, 0.026, (0.622, Y, Z), "x", "winding", "aRotor", roe, seg=32)  # field coil
        for x in (0.537, 0.545):
            cyl(0.0115, 0.006, (x, Y, Z), "x", "copper", "aRotor", roe, seg=20)  # slip rings
        cyl(0.0095, 0.004, (0.541, Y, Z), "x", "plastic", "aRotor", roe, seg=20)
        for x, s in ((0.592, -1), (0.652, 1)):  # internal fans riveted to the pole plates
            cyl(0.046, 0.0015, (x, Y, Z), "x", "steel", "aRotor", roe, seg=32)
            for k in range(9):
                a = k / 9 * math.tau
                box((0.007, 0.002, 0.02), (x + s * 0.004, Y + math.cos(a) * 0.035, Z + math.sin(a) * 0.035), "steel", "aRotor", roe, rot=(-a + 0.4, 0, 0))

    # rectifier bridge: horseshoe heat sink with six press-fit diodes, B+ stud
    rce = (-0.2, 0.1, 0)
    prof = circle_pts(0, 0, 0.062, 24, 0.5, math.tau - 0.5) + circle_pts(0, 0, 0.028, 16, math.tau - 0.5, 0.5, False)
    prism(prof, 0.004, (0.548, Y, Z), "x", "alu", "aRectifier", rce, name="heatsink")
    for k in range(6):
        a = 0.9 + k * (math.tau - 1.8) / 5
        cyl(0.0055, 0.006, (0.543, Y + math.cos(a) * 0.045, Z + math.sin(a) * 0.045), "x", "steel_bright", "aRectifier", rce, seg=12)
        cyl(0.0012, 0.008, (0.537, Y + math.cos(a) * 0.045, Z + math.sin(a) * 0.045), "x", "copper", "aRectifier", rce, seg=6)
    cyl(0.0045, 0.035, (0.53, Y + 0.04, Z + 0.03), "x", "copper", "aRectifier", rce, seg=8)
    bolt((0.514, Y + 0.04, Z + 0.03), "-x", 0.008, "aRectifier", rce, kind="nut")

    # voltage regulator and brush holder: two spring-loaded carbon brushes ride on the slip rings
    rge = (-0.2, -0.12, 0)
    box((0.018, 0.026, 0.03), (0.541, Y - 0.032, Z), "plastic", "aRegulator", rge, r=0.002)
    box((0.002, 0.02, 0.022), (0.5315, Y - 0.032, Z), "pcb", "aRegulator", rge)
    for x in (0.537, 0.545):
        box((0.005, 0.012, 0.006), (x, Y - 0.0175, Z), "brush", "aRegulator", rge)
    box((0.012, 0.004, 0.024), (0.541, Y - 0.046, Z + 0.024), "alu", "aRegulator", rge)  # regulator heat sink tab

    # rear cover (plastic) over the rectifier and regulator
    ce = (-0.15, 0, 0)
    cov = shell_x(0.524, 0.551, 0.062, 0.058, YZ, "plastic", "aCover", ce, floor=("lo", 0.003, 0.0), seg=36)
    boolean(cov, [cyl(0.008, 0.02, (0.525, Y + 0.04, Z + 0.03), "x", "machined", seg=12)])
    for k in range(10):
        a = k / 10 * math.tau + 0.15
        box((0.0012, 0.004, 0.016), (0.5235, Y + math.cos(a) * 0.04, Z + math.sin(a) * 0.04), "hole", "aCover", ce, rot=(-a, 0, 0))

    # mounting bracket
    be = (0.1, -0.05, 0.08)
    cast([box((0.03, 0.14, 0.18), (0.58, Y - 0.11, Z - 0.03), "iron"), box((0.03, 0.06, 0.06), (0.58, Y - 0.2, Z - 0.1), "iron")], "br", "paint", "aBracket", be, voxel=0.003, target=2500)
    for s in (1, -1):
        bolt((0.6, Y - 0.07, Z + s * 0.06), "x", 0.008, "aBracket", be)


# ---------------------------------------------------------------- A/C compressor
def ac_comp():
    """Fixed-displacement swash plate compressor: rear head with suction/discharge ports, reed valve plate,
    cylinder block with five bores, front housing around the swash plate, magnetic clutch on the nose."""
    set_comp("acComp")
    Y, Z = 0.05, -0.29
    YZ = (Y, Z)
    BR = 0.038  # bore circle radius
    bores = [(Y + math.cos(k / 5 * math.tau) * BR, Z + math.sin(k / 5 * math.tau) * BR) for k in range(5)]

    # cylinder block (stays on the bench): five bores, mounting ears and bracket
    ae = (0.12, -0.05, -0.12)
    parts = [lathe([(0, 0), (0.068, 0), (0.068, 0.075), (0, 0.075)], (0.525, Y, Z), "alu", axis="x", seg=40)]
    for s in (1, -1):
        parts.append(cyl(0.013, 0.16, (0.6, Y + s * 0.07, Z - 0.04), "x", "alu", seg=16))
    blk = cast(parts, "acBlk", "alu_cast", "acBody", ae, voxel=0.0022, target=4200)
    boolean(blk, [cyl(0.0125, 0.09, (0.56, y, z), "x", "machined", seg=20) for y, z in bores] + [cyl(0.01, 0.1, (0.56, Y, Z), "x", "machined", seg=16)])
    box((0.03, 0.18, 0.12), (0.57, Y, Z + 0.09), "paint", "acBody", ae, r=0.01)

    # rear head: suction and discharge ports with service fittings
    rhe = (-0.16, 0, 0)
    parts = [lathe([(0, 0), (0.066, 0), (0.068, 0.004), (0.068, 0.025), (0, 0.025)], (0.5, Y, Z), "alu", axis="x", seg=40)]
    for dz in (-0.03, 0.03):
        parts.append(cyl(0.015, 0.05, (0.512, Y + 0.075, Z + dz), "y", "alu", seg=16))
    cast(parts, "acRear", "alu_cast", "acRear", rhe, voxel=0.0022, target=3600)
    for dz in (-0.03, 0.03):
        bolt((0.512, Y + 0.104, Z + dz), "y", 0.009, "acRear", rhe)
    for k in range(5):
        a = k / 5 * math.tau + 0.6
        bolt((0.4995, Y + math.cos(a) * 0.056, Z + math.sin(a) * 0.056), "-x", 0.005, "acRear", rhe)

    # valve plate: suction reeds on the block side, discharge reeds on the head side
    vpe = (-0.1, 0.1, 0)
    cyl(0.066, 0.003, (0.5255, Y, Z), "x", "reed", "acValve", vpe, seg=40)
    for y, z in bores:
        a = math.atan2(z - Z, y - Y)
        box((0.0015, 0.006, 0.024), (0.5275, y, z), "reed", "acValve", vpe, rot=(-a, 0, 0))
        cyl(0.004, 0.0015, (0.5235, y, z), "x", "hole", "acValve", vpe, seg=10)

    # pistons: single-ended, each held to the swash plate by a pair of shoes
    pie = (0.07, 0.13, 0)
    for k, (y, z) in enumerate(bores):
        a = k / 5 * math.tau
        dx = 0.012 * math.cos(a)  # swash plate tilt moves each piston along its bore
        cyl(0.012, 0.03, (0.585 + dx, y, z), "x", "piston", "acPistons", pie, seg=20)
        for g in (-0.008, 0.0):
            torus(0.0118, 0.0008, (0.592 + dx + g, y, z), "x", "ring", "acPistons", pie, seg=20, rseg=4)
        box((0.022, 0.012, 0.014), (0.611 + dx, y + math.cos(a) * 0.004, z + math.sin(a) * 0.004), "piston", "acPistons", pie, rot=(-a, 0, 0))
        for s in (-1, 1):
            cyl(0.006, 0.003, (0.624 + dx + s * 0.007, y + math.cos(a) * 0.006, z + math.sin(a) * 0.006), "x", "bearing", "acPistons", pie, seg=12)

    # swash plate on the shaft (only turns while the clutch is engaged, so it is not belt-driven here)
    swe = (0.11, 0.17, 0)
    cyl(0.008, 0.22, (0.62, Y, Z), "x", "journal", "acSwash", swe, seg=16)
    cyl(0.05, 0.005, (0.624, Y, Z), "x", "forged", "acSwash", swe, seg=40).rotation_euler = (0, math.radians(-17.5), 0)
    cyl(0.018, 0.03, (0.624, Y, Z), "x", "forged", "acSwash", swe, seg=24)
    lathe([(0.008, -0.004), (0.016, -0.004), (0.016, 0.004), (0.008, 0.004), (0.008, -0.004)], (0.655, Y, Z), "bearing", "acSwash", swe, "x", 24)

    # front housing around the swash plate, shaft seal nose
    fhe = (0.16, 0, 0)
    parts = [shell_x(0.6, 0.668, 0.068, 0.063, YZ, "alu", floor=("hi", 0.006, 0.012)),
             lathe([(0.012, 0), (0.03, 0), (0.026, 0.022), (0.012, 0.022), (0.012, 0)], (0.666, Y, Z), "alu", axis="x", seg=32)]
    cast(parts, "acFront", "alu_cast", "acFront", fhe, voxel=0.0018, smooth=2, target=4200)
    for k in range(5):
        a = k / 5 * math.tau + 0.6
        bolt((0.669, Y + math.cos(a) * 0.056, Z + math.sin(a) * 0.056), "x", 0.005, "acFront", fhe)

    # clutch: field coil (fixed), pulley on its own bearing (belt-driven), armature plate on the shaft
    coe = (0.2, -0.08, -0.1)
    lathe([(0.032, 0), (0.054, 0), (0.054, 0.012), (0.032, 0.012), (0.032, 0)], (0.684, Y, Z), "paint_black", "acCoil", coe, "x", 40)
    torus(0.043, 0.005, (0.698, Y, Z), "x", "winding", "acCoil", coe, seg=40, rseg=6)
    box((0.016, 0.02, 0.012), (0.69, Y - 0.07, Z), "plastic", "acCoil", coe, r=0.003)
    ce = (0.3, -0.05, -0.12)
    with spin_wrap("acspin", (BELT_X, Y, Z), spin="belt", ratio=round(0.1 / 0.058, 4), axis="x"):
        poly_v_pulley(0.058, 0.03, (BELT_X, Y, Z), "steel", "acClutch", ce)
        lathe([(0.03, -0.008), (0.045, -0.008), (0.045, 0.008), (0.03, 0.008), (0.03, -0.008)], (BELT_X - 0.002, Y, Z), "bearing", "acClutch", ce, "x", 32)
        cyl(0.05, 0.002, (0.7285, Y, Z), "x", "friction_face", "acClutch", ce, seg=40)
    pte = (0.42, 0, 0)
    cyl(0.05, 0.006, (BELT_X + 0.019, Y, Z), "x", "steel", "acPlate", pte, seg=36)
    cyl(0.016, 0.012, (BELT_X + 0.026, Y, Z), "x", "steel", "acPlate", pte, seg=20)
    bolt_circle_x(BELT_X + 0.024, Y, Z, 0.03, 3, "x", 0.005, "acPlate", pte)
    bolt((BELT_X + 0.033, Y, Z), "x", 0.007, "acPlate", pte, kind="nut")


# ---------------------------------------------------------------- starter
def starter():
    """Gear-reduction starter: drive housing with the offset pinion shaft, reduction gears, field frame with
    permanent magnets, armature and commutator, brush plate, end cap and through bolts; solenoid with plunger
    and shift lever."""
    set_comp("starter")
    Y, Z = -0.12, 0.36
    YZ = (Y, Z)
    PZ = Z - 0.04  # pinion shaft axis

    # drive housing (stays on the bench): nose, mounting flange, pocket for the reduction gears
    ne = (0, 0, 0)
    nose = cast([lathe([(0, 0), (0.05, 0), (0.055, 0.008), (0.04, 0.06), (0, 0.06)], (-0.62, Y, Z), "alu", axis="x", seg=32),
                 box((0.03, 0.12, 0.06), (-0.63, Y, Z - 0.035), "alu"), box((0.03, 0.09, 0.05), (-0.57, Y, Z - 0.05), "alu"),
                 lathe([(0, 0), (0.06, 0), (0.06, 0.012), (0, 0.012)], (-0.572, Y, Z), "alu", axis="x", seg=36)],
                "nose", "alu_cast", "stNose", ne, voxel=0.0022, target=4200)
    boolean(nose, [cyl(0.046, 0.03, (-0.565, Y, Z), "x", "machined", seg=32), cyl(0.031, 0.03, (-0.565, Y, PZ), "x", "machined", seg=28),
                   cyl(0.0225, 0.07, (-0.62, Y, PZ), "x", "machined", seg=24)])

    # reduction gears: armature pinion drives a larger gear on the pinion shaft (about 3.6:1 with the ring gear)
    ge = (0.1, -0.08, -0.06)
    gear(0.014, 0.014, 11, (-0.567, Y, Z), "gear", "stGears", ge)
    gear(0.028, 0.014, 22, (-0.567, Y, PZ), "gear", "stGears", ge, bore=0.008)

    # drive: overrunning (roller) clutch and pinion on the pinion shaft
    de = (-0.16, -0.1, 0.12)
    cyl(0.008, 0.11, (-0.61, Y, PZ), "x", "journal", "stDrive", de, seg=12)
    cyl(0.02, 0.036, (-0.608, Y, PZ), "x", "steel", "stDrive", de, seg=24)
    torus(0.021, 0.002, (-0.596, Y, PZ), "x", "steel", "stDrive", de, seg=24, rseg=5)
    cyl(0.015, 0.006, (-0.629, Y, PZ), "x", "steel_bright", "stDrive", de, seg=20)  # shift collar
    gear(0.022, 0.03, 12, (-0.655, Y, PZ), "gear", "stDrive", de)

    # shift lever (fork) from the solenoid plunger to the collar
    le = (-0.06, 0.16, 0.04)
    tube([(-0.6, Y + 0.085, Z), (-0.615, Y + 0.04, Z - 0.015), (-0.628, Y + 0.012, PZ)], 0.0045, "steel", "stLever", le, rseg=8)
    cyl(0.004, 0.02, (-0.612, Y + 0.05, Z - 0.012), "z", "steel_bright", "stLever", le, seg=8)

    # field frame: steel tube with four permanent magnets
    fre = (0.22, -0.14, 0)
    lathe([(0.0545, 0), (0.06, 0), (0.06, 0.15), (0.0545, 0.15), (0.0545, 0)], (-0.56, Y, Z), "paint_black", "stFrame", fre, "x", 40)
    for k in range(4):  # magnets drawn as curved slabs
        a = k / 4 * math.tau + math.pi / 4
        box((0.11, 0.008, 0.05), (-0.485, Y + math.cos(a) * 0.0495, Z + math.sin(a) * 0.0495), "magnet", "stFrame", fre, rot=(-a + math.pi / 2, 0, 0))

    # armature: shaft, laminated core with copper bars, end turns, commutator
    are = (0.1, 0.15, 0)
    cyl(0.007, 0.2, (-0.468, Y, Z), "x", "journal", "stArmature", are, seg=14)
    cyl(0.043, 0.11, (-0.487, Y, Z), "x", "lamination", "stArmature", are, seg=36)
    for k in range(18):
        a = k / 18 * math.tau
        box((0.114, 0.0032, 0.004), (-0.487, Y + math.cos(a) * 0.0425, Z + math.sin(a) * 0.0425), "winding", "stArmature", are, rot=(-a, 0, 0))
    for x in (-0.545, -0.43):
        torus(0.033, 0.0055, (x, Y, Z), "x", "winding", "stArmature", are, seg=36, rseg=6)
    cyl(0.022, 0.024, (-0.414, Y, Z), "x", "copper", "stArmature", are, seg=32)
    for k in range(18):  # mica between commutator bars
        a = k / 18 * math.tau
        box((0.024, 0.0008, 0.0016), (-0.414, Y + math.cos(a) * 0.0218, Z + math.sin(a) * 0.0218), "hole", "stArmature", are, rot=(-a, 0, 0))
    for x in (-0.555, -0.392):
        lathe([(0.007, -0.004), (0.014, -0.004), (0.014, 0.004), (0.007, 0.004), (0.007, -0.004)], (x, Y, Z), "bearing", "stArmature", are, "x", 20)

    # brush plate: four brushes in holders, pressed on the commutator by springs
    bre = (0.3, 0.06, 0)
    lathe([(0.026, 0), (0.05, 0), (0.05, 0.004), (0.026, 0.004), (0.026, 0)], (-0.404, Y, Z), "plastic", "stBrushes", bre, "x", 36)
    for k in range(4):
        a = k / 4 * math.tau + math.pi / 4
        c, s = math.cos(a), math.sin(a)
        box((0.012, 0.012, 0.01), (-0.414, Y + c * 0.033, Z + s * 0.033), "steel", "stBrushes", bre, rot=(-a, 0, 0))
        box((0.008, 0.01, 0.007), (-0.414, Y + c * 0.0265, Z + s * 0.0265), "brush", "stBrushes", bre, rot=(-a, 0, 0))
        tube([(-0.414, Y + c * 0.04, Z + s * 0.04), (-0.41, Y + c * 0.046, Z + s * 0.046)], 0.0012, "copper", "stBrushes", bre, rseg=4)

    # commutator end cap with the through bolts
    ece = (0.4, 0, 0)
    shell_x(-0.41, -0.35, 0.06, 0.055, YZ, "paint_black", "stEndCap", ece, floor=("hi", 0.006, 0.0))
    cyl(0.016, 0.01, (-0.346, Y, Z), "x", "paint_black", "stEndCap", ece, seg=20)
    for s in (1, -1):
        cyl(0.004, 0.22, (-0.455, Y + s * 0.058, Z), "x", "steel_bright", "stEndCap", ece, seg=6)
        bolt((-0.344, Y + s * 0.058, Z), "x", 0.006, "stEndCap", ece)

    # solenoid: coil can, two heavy terminals, plunger with return spring inside
    sole = (0.06, 0.17, 0.08)
    shell_x(-0.59, -0.47, 0.032, 0.028, (Y + 0.085, Z), "paint_black", "stSolenoid", sole, floor=("hi", 0.008, 0.0), seg=28)
    for dz in (-0.014, 0.014):
        cyl(0.005, 0.02, (-0.465, Y + 0.085, Z + dz), "x", "copper", "stSolenoid", sole, seg=8)
        bolt((-0.457, Y + 0.085, Z + dz), "x", 0.009, "stSolenoid", sole, kind="nut")
    tube([(-0.465, Y + 0.085, Z - 0.014), (-0.44, Y + 0.06, Z - 0.03), (-0.44, Y + 0.02, Z - 0.045)], 0.004, "copper", "stSolenoid", sole, rseg=6)
    cyl(0.026, 0.06, (-0.51, Y + 0.085, Z), "x", "winding", "stSolenoid", sole, seg=24)  # pull-in / hold-in windings
    ple = (-0.18, 0.22, 0.08)
    cyl(0.012, 0.05, (-0.585, Y + 0.085, Z), "x", "steel_bright", "stPlunger", ple, seg=16)
    coil_spring_x(-0.575, -0.545, 0.014, 0.0011, Y + 0.085, Z, 5, "spring", "stPlunger", ple)
    cyl(0.003, 0.012, (-0.6, Y + 0.085, Z), "x", "steel", "stPlunger", ple, seg=8)


# ---------------------------------------------------------------- air brake compressor
CP_R, CP_L = 0.012, 0.084  # compressor throw and rod length


def air_comp():
    """Single-cylinder water-cooled air compressor: crankcase, crankshaft driven by the gear train, rod and
    piston, reed valve plate, cylinder head; rear inspection cover."""
    set_comp("airComp")
    X, Y, Z = -0.47, 0.22, 0.3
    ce = (0.12, 0, 0.15)
    parts = [box((0.14, 0.12, 0.12), (X, Y, Z), "paint"), cyl(0.045, 0.07, (X, Y + 0.09, Z), "y", "paint", seg=24),
             cyl(0.07, 0.016, (X - 0.075, Y, Z), "x", "paint", seg=32)]
    for k in range(4):
        parts.append(cyl(0.056, 0.005, (X, Y + 0.068 + k * 0.012, Z), "y", "paint", seg=28))
    case = cast(parts, "case", "paint", "acpCase", ce, voxel=0.0022, smooth=3, target=6300)
    boolean(case, [box((0.125, 0.1, 0.1), (X + 0.012, Y, Z), "machined"), cyl(0.0345, 0.14, (X, Y + 0.08, Z), "y", "machined", seg=32),
                   cyl(0.013, 0.05, (X - 0.075, Y, Z), "x", "machined", seg=20)])
    bolt_circle_x(X - 0.06, Y, Z, 0.055, 4, "x", 0.006, "acpCase", ce, a0=math.pi / 4)
    tube([(X + 0.07, Y - 0.04, Z - 0.03), (X + 0.12, Y - 0.06, Z - 0.08), (X + 0.12, Y - 0.1, Z - 0.1)], 0.004, "steel_bright", "acpCase", ce, rseg=6)

    # rear inspection cover over the open end of the crankcase
    coe = (0.14, -0.04, 0.1)
    box((0.006, 0.112, 0.112), (X + 0.073, Y, Z), "paint", "acpCover", coe, r=0.004)
    for dy, dz in ((0.045, 0.045), (-0.045, 0.045), (0.045, -0.045), (-0.045, -0.045)):
        bolt((X + 0.077, Y + dy, Z + dz), "x", 0.005, "acpCover", coe)

    # valve plate between cylinder and head: inlet and discharge reeds
    ve = (0.1, 0.1, 0.15)
    box((0.1, 0.004, 0.1), (X, Y + 0.1415, Z), "reed", "acpValves", ve)
    for dz, w in ((-0.018, 0.016), (0.018, 0.012)):
        box((0.05, 0.001, w), (X, Y + 0.144, Z + dz), "reed", "acpValves", ve)
        cyl(0.004, 0.003, (X + 0.02, Y + 0.1455, Z + dz), "y", "steel", "acpValves", ve, seg=8)

    # cylinder head (coolant passages, discharge to the air dryer), unloader
    he = (0.12, 0.2, 0.15)
    cast([box((0.1, 0.035, 0.1), (X, Y + 0.141, Z), "alu"), cyl(0.012, 0.03, (X + 0.03, Y + 0.174, Z), "y", "alu", seg=12)], "hd", "alu_cast", "acpHead", he, voxel=0.002, target=3000)
    for dx, dz in ((0.04, 0.04), (-0.04, 0.04), (0.04, -0.04), (-0.04, -0.04)):
        bolt((X + dx, Y + 0.164, Z + dz), "y", 0.006, "acpHead", he, kind="12pt")
    tube([(X + 0.03, Y + 0.184, Z), (X + 0.1, Y + 0.204, Z + 0.04), (X + 0.25, Y + 0.184, Z + 0.07)], 0.009, "steel", "acpHead", he, rseg=10)
    for dz in (-0.035, 0.035):
        cyl(0.006, 0.02, (X - 0.05, Y + 0.141, Z + dz), "x", "brass", "acpHead", he, seg=8)
    cyl(0.009, 0.012, (X - 0.03, Y + 0.164, Z - 0.02), "y", "brass", "acpHead", he, seg=6)  # unloader port

    # crankshaft and drive gear turn together with the engine's gear train
    ke = (0.22, -0.05, 0)
    with spin_wrap("acpspin", (X - 0.1, Y, Z), spin="gear", ratio=round(30 / 26, 4), axis="x"):
        gear(0.05, 0.022, 26, (X - 0.1, Y, Z), "gear", "acpGear", (-0.12, 0, 0.15), bore=0.012)
        cyl(0.012, 0.15, (X - 0.035, Y, Z), "x", "journal", "acpCrank", ke, seg=18)
        for dx in (-0.017, 0.017):
            prism(circle_pts(0, -0.004, 0.026, 18, math.pi + 0.5, math.tau - 0.5) + [(0.011, CP_R + 0.009), (-0.011, CP_R + 0.009)],
                  0.008, (X + dx, Y, Z), "x", "forged", "acpCrank", ke, name="web")
        cyl(0.009, 0.026, (X, Y + CP_R, Z), "x", "journal", "acpCrank", ke, seg=16)
        for x in (X - 0.05, X + 0.045):
            lathe([(0.012, -0.006), (0.022, -0.006), (0.022, 0.006), (0.012, 0.006), (0.012, -0.006)], (x, Y, Z), "bearing", "acpCrank", ke, "x", 24)

    # rod and piston: groups the app slides with the crank (extras cp / cpR / cpL)
    pe = (0, 0.26, 0)
    pin_y = Y + CP_R + CP_L
    pg = group("cpPiston", (X, pin_y, Z), cp="piston", cpR=CP_R, cpL=CP_L)
    with in_group(pg):
        prof = [(0.0, -0.016), (0.0335, -0.016), (0.0335, 0.0)]
        for gy in (0.008, 0.013):
            prof += [(0.0335, gy - 0.0015), (0.031, gy - 0.0015), (0.031, gy + 0.0015), (0.0335, gy + 0.0015)]
        prof += [(0.0335, 0.019), (0.032, 0.02), (0.0, 0.02)]
        lathe(prof, (0, 0, 0), "piston", "acpPiston", pe, "y", 32)
        for gy in (0.008, 0.013):
            torus(0.0328, 0.0012, (0, gy, 0), "y", "ring", "acpPiston", pe, arc=math.tau - 0.1, seg=32, rseg=4)
        cyl(0.007, 0.06, (0, 0, 0), "x", "journal", "acpPiston", pe, seg=12)
    rg = group("cpRod", (X, pin_y, Z), cp="rod", cpR=CP_R, cpL=CP_L)
    with in_group(rg):
        torus(0.0095, 0.003, (0, 0, 0), "x", "forged", "acpPiston", pe, seg=20, rseg=6)
        box((0.008, CP_L - 0.026, 0.008), (0, -CP_L / 2, 0), "forged", "acpPiston", pe)
        lathe([(0.0092, -0.006), (0.016, -0.006), (0.016, 0.006), (0.0092, 0.006), (0.0092, -0.006)], (0, -CP_L, 0), "forged", "acpPiston", pe, "x", 24)
        for s in (1, -1):
            cyl(0.003, 0.02, (0, -CP_L - 0.006, s * 0.0185), "y", "bolt", "acpPiston", pe, seg=6)


# ---------------------------------------------------------------- water pump
def water_pump():
    """Belt-driven centrifugal pump: housing, sealed bearing cartridge and shaft, mechanical face seal, cast
    impeller with curved vanes; thermostat housing with the ECT sensor."""
    set_comp("waterPump")
    C = (0.3, -0.04)
    ex = (0.12, 0, 0)
    body = cast([lathe([(0, 0), (0.085, 0), (0.09, 0.01), (0.09, 0.05), (0.07, 0.06), (0, 0.06)], (0.57, C[0], C[1]), "alu", axis="x", seg=44),
                 box((0.05, 0.1, 0.06), (0.595, 0.22, 0.04), "alu"), cyl(0.026, 0.07, (0.665, C[0], C[1]), "x", "alu", seg=20)], "wp", "alu_cast", "wpBody", ex, voxel=0.0025, target=4900)
    boolean(body, [cyl(0.05, 0.02, (0.572, C[0], C[1]), "x", "machined", seg=40), cyl(0.0155, 0.2, (0.65, C[0], C[1]), "x", "machined", seg=20)])
    bolt_circle_x(0.633, C[0], C[1], 0.058, 6, "x", 0.006, "wpBody", ex, a0=0.3)
    cyl(0.003, 0.004, (0.645, 0.274, -0.04), "y", "hole", "wpBody", ex, seg=8)  # weep hole

    with spin_wrap("wspin", (0.7, C[0], C[1]), spin="belt", ratio=round(0.1 / 0.07, 4), axis="x"):
        pe = (0.2, 0, 0)
        poly_v_pulley(0.07, 0.03, (0.71, C[0], C[1]), "steel", "wpPulley", pe, ribs=6)
        bolt_circle_x(0.728, C[0], C[1], 0.03, 4, "x", 0.006, "wpPulley", pe)
        cyl(0.034, 0.006, (0.693, C[0], C[1]), "x", "steel", "wpPulley", pe, seg=28)  # hub flange
        she = (0.16, 0.1, 0)
        cyl(0.008, 0.15, (0.63, C[0], C[1]), "x", "journal", "wpShaft", she, seg=14)
        cyl(0.015, 0.065, (0.66, C[0], C[1]), "x", "bearing", "wpShaft", she, seg=24)  # sealed double-row bearing
        torus(0.015, 0.0012, (0.628, C[0], C[1]), "x", "rubber", "wpShaft", she, seg=24, rseg=4)
        ie = (-0.14, 0, 0)
        cyl(0.046, 0.004, (0.566, C[0], C[1]), "x", "iron", "wpImpeller", ie, seg=40)
        cyl(0.014, 0.014, (0.571, C[0], C[1]), "x", "iron", "wpImpeller", ie, seg=20)
        for k in range(7):  # backward-curved vanes
            a0 = k / 7 * math.tau
            cl = [(0.014 + t * 0.03, a0 + t * 0.9) for t in [i / 8 for i in range(9)]]
            out = [((r + 0.0) * math.cos(a), (r + 0.0) * math.sin(a)) for r, a in cl]
            th = 0.0016
            side1 = [(x + th * -math.sin(a), y + th * math.cos(a)) for (x, y), (r, a) in zip(out, cl)]
            side2 = [(x - th * -math.sin(a), y - th * math.cos(a)) for (x, y), (r, a) in zip(out, cl)]
            prism(side1 + side2[::-1], 0.011, (0.5735, C[0], C[1]), "x", "iron", "wpImpeller", ie, name="vane")
    sle = (-0.08, 0.08, 0)
    torus(0.013, 0.0035, (0.583, C[0], C[1]), "x", "carbon", "wpSeal", sle, seg=24, rseg=6)
    cyl(0.017, 0.003, (0.578, C[0], C[1]), "x", "brass", "wpSeal", sle, seg=24)
    coil_spring_x(0.586, 0.596, 0.0125, 0.0009, C[0], C[1], 3, "spring", "wpSeal", sle)

    se = (0.1, 0.12, 0)
    cast([box((0.08, 0.06, 0.12), (0.6, 0.48, 0.06), "alu"), lathe([(0, 0), (0.03, 0), (0.03, 0.04), (0.034, 0.045), (0.03, 0.05), (0.03, 0.06), (0, 0.06)], (0.6, 0.51, 0.04), "alu", axis="y", seg=28)],
         "stat", "alu_cast", "wpStat", se, voxel=0.0022, target=4000)
    for dx, dz in ((0.03, 0.04), (-0.03, 0.04), (0.03, -0.04), (-0.03, -0.04)):
        bolt((0.6 + dx, 0.514, 0.06 + dz), "y", 0.006, "wpStat", se)
    for dz in (-0.025, 0.025):
        cyl(0.022, 0.004, (0.6, 0.45, 0.06 + dz), "y", "steel", "wpStat", (0.1, 0.2, 0.1), seg=24)
        cyl(0.009, 0.03, (0.6, 0.432, 0.06 + dz), "y", "brass", "wpStat", (0.1, 0.2, 0.1), seg=16)
        helix(0.011, 0.43, 0.448, 4, 0.0012, (0.6, 0, 0.06 + dz), "steel", "wpStat", (0.1, 0.2, 0.1))
    sensor(cyl(0.011, 0.024, (0.6, 0.48, 0.13), "z", "brass", "wpStat", se, seg=6), "ect")
    sensor(cyl(0.009, 0.02, (0.6, 0.48, 0.152), "z", "plastic", "wpStat", se, seg=16), "ect")
    cyl(0.032, 0.05, (0.6, 0.6, 0.04), "y", "hose", "wpStat", se, seg=24)
    hose_clamp(0.033, (0.6, 0.59, 0.04), "y", "wpStat", se)


# ---------------------------------------------------------------- oil pump
def oil_pump():
    """External gear pump: housing with two gear pockets, drive and idler gears, cover plate, pressure relief
    valve; pickup tube and screen."""
    set_comp("oilPump")
    ex = (0, 0.08, 0)
    PY = -0.15
    GD, GI = (0.32, PY), (0.273, PY)  # drive and idler gear centers (x, y); gears turn about z
    body = cast([box((0.14, 0.08, 0.12), (0.32, PY, 0), "paint"), box((0.03, 0.07, 0.1), (0.255, PY, -0.01), "paint"),
                 cyl(0.016, 0.05, (0.37, PY + 0.025, 0.03), "x", "paint", seg=16),
                 cyl(0.032, 0.03, (0.32, PY, 0.062), "z", "paint", seg=20)], "pump", "alu", "pBody", ex, voxel=0.0025, target=5000)
    boolean(body, [cyl(0.0275, 0.05, (GD[0], GD[1], -0.04), "z", "machined", seg=32), cyl(0.0275, 0.05, (GI[0], GI[1], -0.04), "z", "machined", seg=32),
                   cyl(0.0075, 0.06, (0.38, PY + 0.025, 0.03), "x", "machined", seg=14)])
    for dx, dz in ((0.055, 0.045), (-0.055, 0.045), (0.055, -0.045), (-0.055, -0.045)):
        bolt((0.32 + dx, -0.105, dz), "y", 0.007, "pBody", ex)
    ge = (0, 0.02, -0.12)
    with spin_wrap("opspin", (0.32, PY, 0.085), spin="gear", ratio=round(-30 / 14, 4), axis="z"):
        gear(0.03, 0.02, 14, (0.32, PY, 0.085), "gear", "pBody", (0, 0.08, 0.14), axis="z")
        cyl(0.008, 0.14, (GD[0], GD[1], 0.025), "z", "journal", "pGears", ge, seg=14)
        gear(0.026, 0.03, 10, (GD[0], GD[1], -0.03), "gear", "pGears", ge, axis="z", bore=0.0)
    with spin_wrap("opspin2", (GI[0], GI[1], -0.03), spin="gear", ratio=round(30 / 14, 4), axis="z"):
        g = gear(0.026, 0.03, 10, (GI[0], GI[1], -0.03), "gear", "pGears", (0, -0.02, -0.12), axis="z", bore=0.0)
        g.rotation_euler = (0, 0, math.pi / 10)
        cyl(0.007, 0.045, (GI[0], GI[1], -0.03), "z", "journal", "pGears", (0, -0.02, -0.12), seg=12)

    # cover plate over the gear pockets
    cve = (0, 0, -0.18)
    box((0.15, 0.078, 0.008), (0.317, PY, -0.064), "paint", "pCover", cve, r=0.003)
    for dx, dy in ((0.06, 0.03), (-0.06, 0.03), (0.06, -0.03), (-0.06, -0.03), (0.0, 0.032), (0.0, -0.032)):
        bolt((0.317 + dx, PY + dy, -0.068), "-z", 0.005, "pCover", cve)

    # pressure relief valve: plunger, spring, plug
    rve = (0.14, 0, 0.04)
    cyl(0.007, 0.016, (0.352, PY + 0.025, 0.03), "x", "steel_bright", "pRelief", rve, seg=14)
    coil_spring_x(0.361, 0.388, 0.0055, 0.0011, PY + 0.025, 0.03, 6, "spring", "pRelief", rve)
    cyl(0.012, 0.006, (0.398, PY + 0.025, 0.03), "x", "bolt", "pRelief", rve, seg=6)

    pe = (0, -0.05, 0)
    tube([(0.28, -0.19, 0), (0.22, -0.24, 0), (0.12, -0.27, 0)], 0.014, "steel", "pPickup", pe, rseg=14)
    box((0.04, 0.008, 0.04), (0.28, -0.192, 0), "steel", "pPickup", pe, r=0.003)
    lathe([(0.016, 0.012), (0.05, 0.004), (0.05, 0), (0.016, 0)], (0.1, -0.29, 0), "steel", "pPickup", pe, "y", 32)
    cyl(0.048, 0.002, (0.1, -0.292, 0), "y", "screen", "pPickup", pe, seg=32)
    box((0.012, 0.06, 0.02), (0.16, -0.24, 0.02), "steel", "pPickup", pe, r=0.003)
