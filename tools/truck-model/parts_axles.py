"""Tandem drive axles. Housings (open banjo bowl, arms, spindles, brake spiders), rear covers, and the carriers:
forward-rear with the power divider (input shaft, inter-axle differential with its air lockout, helical drive and
driven gears, thru-shaft), rear-rear with a straight pinion. Inside both: a spiral bevel pinion and ring gear
(11:37 = 3.36:1) on a common apex, a two-piece differential case with four spider pinions on a cross and two side
gears splined to full-length axle shafts. The forward-rear ring gear is on the right of its pinion (the helical
pair turns that pinion backward). All gear pairs mesh: the app turns them from the wheel speeds.

Spin keys: ringF/ringR (diff case + ring), pinF/pinR (pinion), sideFL/sideFR/sideRL/sideRR (side gear + axle shaft),
spF/spR (spider pinions on the cross, relative), iadIn (input shaft + IAD cross), spI (IAD spiders), drive (helical
drive gear = front IAD side gear), thru (rear IAD side gear + thru-shaft = inter-axle shaft)."""
import math
from lib import *
from tag import comp, pick, flags, spin_group, td, TAG
from gears import bevel_gear, helical_gear, root_point
from layout import *

Y = AXLE_Y
# ring and pinion: 37:11, spiral bevel, common apex at the axle center
NR, NP, RR = 37, 11, 0.19
G_R = math.atan2(NR, NP)
G_P = math.pi / 2 - G_R
A0 = RR / math.sin(G_R)
FACE = 0.055
RP = A0 * math.sin(G_P)
SPIRAL = math.radians(30)
# differential: 16-tooth side gears, 10-tooth spider pinions
NS, NSP = 16, 10
G_S = math.atan2(NS, NSP)
G_SP = math.pi / 2 - G_S
# helical pair in the power divider
NA, ND = 30, 30  # 1:1, so both axles turn the same with the IAD locked


def walk(o):
    yield o
    for c in o.children:
        yield from walk(c)


def mirror_z(objs):
    """Mirror meshes through the world z = 0 plane in place (their nodes and spin axes stay as they are)."""
    import bmesh
    from mathutils import Matrix
    bpy.context.view_layer.update()
    S = Matrix.Scale(-1, 4, (0, 0, 1))
    for o in objs:
        M = o.matrix_world
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.transform(M.inverted() @ S @ M)
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.to_mesh(o.data)
        bm.free()


def rot_y90_z(phi):
    return (0.0, math.pi / 2, phi)


def ring_blank():
    s0, s1 = A0, A0 - FACE
    r0, r1 = root_point(RR, NR, G_R, s0, 1.2), root_point(RR, NR, G_R, s1, 1.2)
    return [r1, r0, (r0[0], r0[1] + 0.028), (0.122, r0[1] + 0.028), (0.122, r1[1] - 0.006), (r1[0] - 0.004, r1[1] - 0.006)]


def pinion_parts(sub="pinion"):
    """Pinion along local +z (apex at origin): spiral teeth, head, stem with splines, bearing cones."""
    s0, s1 = A0, A0 - FACE
    r0, r1 = root_point(RP, NP, G_P, s0, 0.5), root_point(RP, NP, G_P, s1, 0.5)
    blank = [(0.0, r1[1] - 0.012), (0.018, r1[1] - 0.012), r1, r0, (r0[0], r0[1] + 0.012), (0.034, r0[1] + 0.02), (0.03, 0.47), (0.0, 0.47)]
    bevel_gear(NP, RP, G_P, FACE, "gear", sub, phase=math.pi + math.pi / NP, spiral=-SPIRAL, add=1.1, ded=0.5, blank=blank, name="pinion")
    for z, r in ((0.235, 0.05), (0.4, 0.045)):
        lathe([(0.03, z - 0.022), (r, z - 0.018), (r - 0.006, z + 0.022), (0.03, z + 0.022)], (0, 0, 0), "bearing", sub + "Brg", axis="z", seg=32)
    cyl(0.036, 0.02, (0, 0, 0.44), "z", "steel", sub, seg=6)  # pinion nut


def diff_case(key, sides, td_shaft, phi):
    """Two-piece case with the ring gear, the spider cross and pinions, side gears and axle shafts.
    sides: (spin key left, spin key right)."""
    with flags(inside=1):
        case = spin_group("case_" + key, (0, 0, 0), "ring" + key, axis="z")
        with in_group(case):
            bevel_gear(NR, RR, G_R, FACE, "gear", "ring", phase=phi, spiral=SPIRAL, add=0.4, ded=1.2, blank=ring_blank(), name="ring")
            for k in range(12):
                a = k / 12 * math.tau + 0.13
                bolt((math.cos(a) * 0.14, math.sin(a) * 0.14, 0.142), "z", 0.008, "ring")
            with flags(shell=1):
                lathe([(0.03, 0.15), (0.062, 0.15), (0.062, 0.115), (0.11, 0.115), (0.175, 0.112), (0.175, 0.098), (0.1, 0.095), (0.11, 0.06),
                       (0.11, 0.0), (0.03, 0.0), (0.03, 0.15)], (0, 0, 0), "iron_machined", "caseFlange", axis="z", seg=48)
                lathe([(0.03, -0.15), (0.062, -0.15), (0.062, -0.115), (0.105, -0.1), (0.115, -0.04), (0.115, 0.0), (0.03, 0.0), (0.03, -0.15)],
                      (0, 0, 0), "iron_machined", "casePlain", axis="z", seg=48)
            for k in range(8):
                a = k / 8 * math.tau
                bolt((math.cos(a) * 0.1, math.sin(a) * 0.1, -0.075), "-z", 0.007, "casePlain")
            for z in (0.15, -0.15):  # carrier bearing cones
                lathe([(0.062, z - 0.025), (0.085, z - 0.02), (0.078, z + 0.02), (0.062, z + 0.025)], (0, 0, 0), "bearing", "carrierBrg", axis="z", seg=32)
            # spider cross with four pinions (each turns on its arm relative to the case)
            cast([cyl(0.017, 0.2, (0, 0, 0), "x", "forged", seg=16), cyl(0.017, 0.2, (0, 0, 0), "y", "forged", seg=16), box((0.05, 0.05, 0.04), (0, 0, 0), "forged", r=0.01)],
                 "cross", "forged", "spiders", voxel=0.002, smooth=2, target=1500)
            Rs = 0.068
            Rp = Rs * NSP / NS
            A0s = Rs / math.sin(G_S)
            for k in range(4):
                sp = spin_group(f"spider_{key}{k}", (0, 0, 0), "sp" + key, rot=(0.0, math.pi / 2, k * math.pi / 2), axis="z")
                with in_group(sp):
                    r0 = root_point(Rp, NSP, G_SP, A0s, 1.15)
                    blank = [(0.017, 0.045), r0, (r0[0], r0[1] + 0.008), (0.017, r0[1] + 0.012)]
                    bevel_gear(NSP, Rp, G_SP, 0.024, "gear", "spiders", phase=math.pi / NSP, add=1.0, ded=1.15, name="spider")
                    lathe([(0.017, A0s * math.cos(G_SP) + 0.009), (Rp * 0.95, A0s * math.cos(G_SP) + 0.011), (Rp * 0.95, A0s * math.cos(G_SP) + 0.014), (0.017, A0s * math.cos(G_SP) + 0.014)],
                          (0, 0, 0), "bearing", "spiders", axis="z", seg=24)  # thrust washer
        for side, skey in ((1, sides[0]), (-1, sides[1])):
            g = spin_group(f"side_{key}{'L' if side > 0 else 'R'}", (0, 0, 0), skey, axis="z")
            with in_group(g):
                r0 = root_point(Rs, NS, G_S, A0s, 1.15)
                bevel_gear(NS, Rs, G_S, 0.024, "gear", "sides", phase=0.0, add=1.0, ded=1.15, flip=side < 0,
                           blank=[(0.024, r0[1] - 0.03), (r0[0] - 0.02, r0[1] - 0.026), r0, (r0[0], r0[1] + 0.006), (0.04, r0[1] + 0.02), (0.04, r0[1] + 0.045), (0.024, r0[1] + 0.045)], name="side")
                prev = TAG["td"]
                td(td_shaft[0 if side > 0 else 1])
                z0, z1 = 0.07, MOUNT_Z + 0.1
                cyl(0.026, 0.07, (0, 0, side * (z0 + 0.035)), "z", "journal", "shaft", seg=20)  # splines
                for k in range(12):
                    a = k / 12 * math.tau
                    box((0.006, 0.004, 0.07), (math.cos(a) * 0.026, math.sin(a) * 0.026, side * (z0 + 0.035)), "journal", "shaft", rot=(0, 0, a))
                cyl(0.023, z1 - z0 - 0.07, (0, 0, side * (z0 + 0.07 + (z1 - z0 - 0.07) / 2)), "z", "forged", "shaft", seg=20)
                td(prev)


def housing(xa, tag, pinion_phi):
    """Open banjo bowl (the carrier bolts in from the front, the cover from the back), arms, seats, spindles."""
    with flags(shell=1):
        body = [lathe([(0.2, -0.1), (0.25, -0.1), (0.25, 0.1), (0.2, 0.1), (0.2, -0.1)], (xa, Y, 0), "iron", axis="x", seg=48)]
        for s in (1, -1):
            body.append(box((0.12, 0.15, 0.62), (xa, Y, s * 0.5), "iron", r=0.035))
            body.append(cyl(0.075, 0.12, (xa, Y, s * 0.82), "z", "iron", seg=28))
            body.append(box((0.2, 0.03, 0.14), (xa, Y + 0.085, s * 0.45), "iron", r=0.008))  # suspension seat
            body.append(box((0.03, 0.12, 0.1), (xa + CAM_DX + 0.1, Y + 0.05, s * SLACK_Z), "iron", r=0.008))  # chamber bracket
            body.append(lathe([(0.0, -0.05), (0.2, -0.05), (0.2, 0.05), (0.0, 0.05)], (xa, Y, s * 0.205), "iron", axis="z", seg=40))  # bowl sides
        h = cast(body, "housing_" + tag, "axle_paint", "housing", voxel=0.0065, smooth=5, target=16000)
        boolean(h, [cyl(0.055, 0.5, (xa, Y, s * 0.35), "z", "iron", seg=24) for s in (1, -1)])  # axle shaft bores
    for s in (1, -1):
        cyl(0.16, 0.02, (xa, Y, s * (SPIDER_Z - 0.03)), "z", "forged", "spider", seg=36)
        cyl(0.068, 0.35, (xa, Y, s * (SPIDER_Z + 0.15)), "z", "iron_machined", "spindle", seg=28)
        for k in range(8):
            q = k / 8 * math.tau
            bolt((xa + math.cos(q) * 0.13, Y + math.sin(q) * 0.13, s * (SPIDER_Z - 0.042)), "-z" if s > 0 else "z", 0.007, "spider")
    cyl(0.006, 0.04, (xa + 0.02, Y + 0.09, -0.3), "y", "steel", "housing", seg=8)  # breather
    # rear cover with fill plug (comes off for inspection)
    td(tag + "Cover")
    with flags(shell=1):
        lathe([(0, 0), (0.245, 0), (0.245, -0.015), (0.2, -0.05), (0.1, -0.075), (0, -0.08)], (xa - 0.1, Y, 0), "axle_paint", "cover", axis="x", seg=48)
    bolt_circle_x(xa - 0.108, Y, 0, 0.225, 14, "-x", 0.0065, "cover")
    bolt((xa - 0.155, Y - 0.06, 0.0), "-x", 0.014, "cover", kind="plug")
    td(None)


def bearing_caps(xa):
    for s in (1, -1):
        cast([box((0.1, 0.03, 0.06), (xa + 0.0, Y + 0.075, s * 0.15), "iron"), box((0.1, 0.03, 0.06), (xa, Y - 0.075, s * 0.15), "iron"),
              box((0.03, 0.18, 0.06), (xa + 0.075, Y, s * 0.15), "iron")], "caps", "axle_paint", "caps", voxel=0.004, smooth=3, target=1500)
        for dy in (0.075, -0.075):
            bolt((xa + 0.02, Y + dy + (0.02 if dy > 0 else -0.02), s * 0.15), "y" if dy > 0 else "-y", 0.008, "caps")
        cyl(0.07, 0.012, (xa, Y, s * 0.185), "z", "steel", "caps", seg=10)  # adjusting ring


def pinion_axis_point(xa, phi, t):
    return (xa + t * math.cos(phi), Y + t * math.sin(phi), 0.0)


def ringpinion():
    """Forward-rear axle: housing, carrier with power divider, internals."""
    comp("ringpinion")
    xa = AXLES["fr"]
    housing(xa, "fr", PHI_F)
    td("frCarrier")
    phi = PHI_F
    (j2x, j2y), (j3x, j3y) = J["j2"], J["j3"]
    u = (math.cos(phi), math.sin(phi))
    # power divider axis: through j2 and j3. Stations along it are measured from j2 rearward.
    def pdu(t):
        return (j2x - t * u[0], j2y - t * u[1], 0.0)
    cross_t = 0.18
    drive_t = cross_t - 0.065
    # pinion axis: through the apex; the driven gear sits beside the drive gear
    qx, qy, _ = pdu(drive_t)
    t_driven = (qx - xa) * u[0] + (qy - Y) * u[1]
    with flags(shell=1):
        cast([lathe([(0, 0), (0.24, 0), (0.24, 0.04), (0, 0.04)], (xa + 0.1, Y, 0), "iron", axis="x", seg=48),
              lathe([(0, -0.05), (0.17, -0.05), (0.17, 0.12), (0.1, 0.2), (0.08, 0.36), (0, 0.36)], pinion_axis_point(xa, phi, 0.13), "iron", axis="x", seg=40, rot=(0, 0, phi)),
              lathe([(0, -0.08), (0.135, -0.08), (0.135, 0.2), (0, 0.2)], pdu(0.26), "iron", axis="x", seg=40, rot=(0, 0, phi)),
              box((0.22, 0.2, 0.2), ((qx + xa + 0.3) / 2, (qy + Y + 0.1) / 2, 0), "iron", r=0.04, rot=(0, 0, phi))],
             "carrier_fr", "axle_paint", "carrier", voxel=0.0055, smooth=5, target=12000)
    bolt_circle_x(xa + 0.145, Y, 0, 0.228, 16, "x", 0.0065, "carrier")
    bearing_caps(xa)
    # pinion with the driven helical gear on its stem
    with flags(inside=1):
        g = spin_group("pinion_F", (xa, Y, 0), "pinF", rot=rot_y90_z(phi), axis="z")
        with in_group(g):
            pinion_parts()
            Rd = 0.259 * ND / (NA + ND)
            hg = helical_gear(ND, Rd, 0.05, "gear", "helical", helix=-0.35, phase=math.pi / 2, name="driven")
            for o in hg:
                o.location = (0, 0, t_driven)
            lathe([(0.03, t_driven - 0.03), (0.06, t_driven - 0.03), (0.06, t_driven + 0.03), (0.03, t_driven + 0.03)], (0, 0, 0), "steel", "helical", axis="z", seg=32)
    diff_case("F", ("sideFL", "sideFR"), ("frShaftL", "frShaftR"), PHI_F)
    for o in bpy.data.objects:  # place the case/side groups (built at the origin) at this axle
        if o.type == "EMPTY" and o.parent is None and o.name.startswith(("case_F", "side_F")):
            o.location = (xa, Y, 0)
    # The helical pair reverses the forward-rear pinion, so its ring gear sits on the other (right) side of the
    # pinion with the opposite spiral hand, as on a real tandem. Mirror the ring, case halves and pinion teeth.
    mirror_z([o for o in walk(bpy.data.objects["case_F"]) if o.type == "MESH" and o.get("sub") in ("ring", "caseFlange", "casePlain")] +
             [o for o in walk(g) if o.type == "MESH" and o.get("sub") in ("pinion", "pinionBrg")])
    # power divider: input shaft + IAD cross and spiders, helical drive gear (front side gear), rear side gear + thru-shaft
    pick("iad")
    Rs = 0.05
    Rp = Rs * NSP / NS
    A0s = Rs / math.sin(G_S)
    Ra = 0.259 * NA / (NA + ND)
    with flags(inside=1):
        g = spin_group("iad_in", pdu(cross_t), "iadIn", rot=(0.0, -math.pi / 2, phi), axis="z")
        with in_group(g):
            # local +z points rearward (from j2 toward j3); the input shaft runs forward to the yoke (local -z)
            cyl(0.03, cross_t + 0.02, (0, 0, -(cross_t + 0.02) / 2), "z", "journal", "inputShaft", seg=20)
            lathe([(0.03, -0.155), (0.055, -0.15), (0.05, -0.11), (0.03, -0.11)], (0, 0, 0), "bearing", "inputShaft", axis="z", seg=28)
            lathe([(0.032, -0.105), (0.058, -0.105), (0.058, -0.085), (0.032, -0.085)], (0, 0, 0), "steel", "lockout", axis="z", seg=32)  # sliding clutch collar
            cast([cyl(0.014, 0.15, (0, 0, 0), "x", "forged", seg=14), cyl(0.014, 0.15, (0, 0, 0), "y", "forged", seg=14), box((0.04, 0.04, 0.035), (0, 0, 0), "forged", r=0.008)],
                 "iadcross", "forged", "iadGears", voxel=0.0018, smooth=2, target=1200)
            for k in range(4):
                sp = spin_group(f"iadsp{k}", (0, 0, 0), "spI", rot=(0.0, math.pi / 2, k * math.pi / 2), axis="z")
                with in_group(sp):
                    bevel_gear(NSP, Rp, G_SP, 0.018, "gear", "iadGears", phase=math.pi / NSP, name="iadsp")
        # front side gear = helical drive gear (faces rearward, toward the cross)
        g = spin_group("iad_drive", pdu(cross_t), "drive", rot=(0.0, -math.pi / 2, phi), axis="z")
        with in_group(g):
            r0 = root_point(Rs, NS, G_S, A0s, 1.15)
            bevel_gear(NS, Rs, G_S, 0.018, "gear", "helical", phase=0.0, flip=True,
                       blank=[(0.032, r0[1] - 0.01), r0, (r0[0], r0[1] + 0.006), (0.032, r0[1] + 0.006)], name="iadfront")
            hg = helical_gear(NA, Ra, 0.05, "gear", "helical", helix=0.35, phase=-math.pi / 2 + math.pi / NA, name="drive")
            for o in hg:
                o.location = (0, 0, -0.065)
            lathe([(0.032, -0.095), (0.07, -0.09), (0.07, -0.04), (0.032, -0.035)], (0, 0, 0), "steel", "helical", axis="z", seg=32)
        # rear side gear on the thru-shaft
        g = spin_group("iad_thru", pdu(cross_t), "thru", rot=(0.0, -math.pi / 2, phi), axis="z")
        with in_group(g):
            bevel_gear(NS, Rs, G_S, 0.018, "gear", "iadGears", phase=0.0,
                       blank=[(0.03, r0[1] + 0.02), r0, (r0[0], r0[1] - 0.006), (0.03, r0[1] - 0.006)] if False else None, name="iadrear")
            L = math.hypot(j3x - pdu(cross_t)[0], j3y - pdu(cross_t)[1])
            cyl(0.028, L - 0.04, (0, 0, 0.04 + (L - 0.08) / 2), "z", "journal", "thruShaft", seg=20)
            lathe([(0.028, L - 0.11), (0.05, L - 0.105), (0.046, L - 0.07), (0.028, L - 0.07)], (0, 0, 0), "bearing", "thruShaft", axis="z", seg=28)
    # air lockout: shift cylinder, fork shaft and lock indicator switch
    px, py, _ = pdu(0.12)
    cyl(0.04, 0.1, (px, py + 0.02, -0.15), "z", "paint_black", "lockout", seg=24, bevel=0.005)
    cyl(0.042, 0.012, (px, py + 0.02, -0.205), "z", "steel", "lockout", seg=24)
    box((0.03, 0.03, 0.04), (px + 0.06, py - 0.04, -0.13), "plastic", "lockout", r=0.004)
    cyl(0.02, 0.012, (j2x - 0.05, j2y + 0.0, 0), "x", "iron_machined", "pdu", seg=24)
    # input yoke (driveshaft side) and the thru-shaft output yoke
    g = spin_group("yoke_fr_in", (0, 0, 0), "iadIn")
    g.location = (j2x, j2y, 0)
    g.rotation_euler = (0, 0, phi)
    with in_group(g):
        cyl(0.045, 0.06, (-0.06, 0, 0), "x", "forged", "yokeIn", seg=28)
        cyl(0.065, 0.02, (-0.04, 0, 0), "x", "forged", "yokeIn", seg=32)
        for s in (1, -1):
            box((0.07, 0.03, 0.032), (0.0, 0, s * 0.055), "forged", "yokeIn", r=0.008)
        bolt((-0.08, 0, 0), "x", 0.012, "yokeIn", kind="nut")
    cyl(0.07, 0.07, (xa - 0.19, j3y + 0.006, 0), "x", "iron", "thruCage", seg=32)
    bolt_circle_x(xa - 0.225, j3y + 0.006, 0, 0.058, 6, "-x", 0.005, "thruCage")
    g = spin_group("yoke_fr_out", (0, 0, 0), "thru")
    g.location = (j3x, j3y, 0)
    g.rotation_euler = (0, 0, phi)
    with in_group(g):
        cyl(0.042, 0.05, (0.05, 0, 0), "x", "forged", "yokeOut", seg=24)
        for s in (1, -1):
            box((0.06, 0.026, 0.028), (0.012, s * 0.048, 0), "forged", "yokeOut", r=0.006)
    td(None)
    pick("iad")
    tube([(px, py + 0.06, -0.19), (px + 0.07, py + 0.2, -0.2), (xa + 0.9, 1.02, -0.3), (-1.0, 1.04, -0.37), (0.5, 1.04, -0.37), (0.62, 1.3, -0.3)], 0.005, "nylon_yellow", "lockoutLine", rseg=8, n=100)
    tube([(px + 0.06, py - 0.04, -0.15), (px + 0.12, py + 0.1, -0.25), (xa + 0.9, 0.92, -0.4), (-1.0, 0.92, -0.42), (0.5, 0.92, -0.42), (0.6, 1.3, -0.35)], 0.005, "loom", "lockoutLine", rseg=8, n=100)


def diff():
    """Rear-rear axle: housing, carrier, internals."""
    comp("diff")
    xa = AXLES["rr"]
    phi = PHI_R
    housing(xa, "rr", phi)
    td("rrCarrier")
    jx, jy = J["j4"]
    with flags(shell=1):
        cast([lathe([(0, 0), (0.24, 0), (0.24, 0.04), (0, 0.04)], (xa + 0.1, Y, 0), "iron", axis="x", seg=48),
              lathe([(0, -0.05), (0.16, -0.05), (0.15, 0.06), (0.09, 0.14), (0.075, 0.25), (0, 0.25)], pinion_axis_point(xa, phi, 0.15), "iron", axis="x", seg=40, rot=(0, 0, phi))],
             "carrier_rr", "axle_paint", "carrier", voxel=0.0055, smooth=5, target=9000)
    bolt_circle_x(xa + 0.145, Y, 0, 0.228, 16, "x", 0.0065, "carrier")
    bearing_caps(xa)
    with flags(inside=1):
        g = spin_group("pinion_R", (xa, Y, 0), "pinR", rot=rot_y90_z(phi), axis="z")
        with in_group(g):
            pinion_parts()
    diff_case("R", ("sideRL", "sideRR"), ("rrShaftL", "rrShaftR"), PHI_R)
    for o in bpy.data.objects:
        if o.type == "EMPTY" and o.parent is None and o.name.startswith(("case_R", "side_R")):
            o.location = (xa, Y, 0)
    pick("diff")
    g = spin_group("yoke_rr_in", (0, 0, 0), "pinR")
    g.location = (jx, jy, 0)
    g.rotation_euler = (0, 0, phi)
    with in_group(g):
        cyl(0.042, 0.06, (-0.05, 0, 0), "x", "forged", "yokeIn", seg=24)
        for s in (1, -1):
            box((0.06, 0.026, 0.028), (0.0, s * 0.048, 0), "forged", "yokeIn", r=0.006)
        bolt((-0.08, 0, 0), "x", 0.01, "yokeIn", kind="nut")
    td(None)
