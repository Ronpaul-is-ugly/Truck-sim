"""Wheel ends, built once as prototypes and instanced by bake.py:
  I_drive: drive axle wheel end (left side): hub on tapered bearings, ABS tone ring and sensor, outboard-mounted
           brake drum, dual aluminum disc wheels on 10 studs, drive tires, axle shaft flange, and the foundation
           brake: S-cam and shoes, cam tube, automatic slack adjuster, 30/30 spring brake chamber.
  I_steer: steer axle wheel end (left side): knuckle and spindle, hub with oil-bath hub cap, drum, single wheel,
           rib steer tire, S-cam brake with slack adjuster and a type 24 service chamber.
Each prototype's origin is the axle center; +z is outboard. The right side is the same mesh mirrored."""
import math
from lib import *
from tag import comp, pick, flags, spin_group, td
from layout import *


def wheel_disc(zc, mount, sub, surf="wheel_alu"):
    """22.5 x 8.25 disc wheel with its rim centered at zc and its disc face on the mount plane (either side)."""
    d = 1 if mount > zc else -1
    w = 0.105
    rim = [(0.302, -w), (0.3, -w + 0.01), (0.287, -w + 0.018), (0.284, -w + 0.05), (0.25, -0.01), (0.25, 0.05), (0.285, w - 0.02), (0.3, w - 0.008), (0.302, w),
           (0.293, w), (0.278, w - 0.014), (0.24, 0.055), (0.24, -0.015), (0.276, -w + 0.055), (0.279, -w + 0.02), (0.292, -w + 0.005), (0.302, -w)]
    rim = [(r, h * d) for r, h in rim]
    lathe(rim if d > 0 else list(reversed(rim)), (0, 0, zc), surf, sub, axis="z", seg=72)
    m = mount - zc
    disc = [(0.141, m - 0.012 * d), (0.2, m - 0.016 * d), (0.236, 0.065 * d), (0.245, 0.04 * d), (0.252, 0.045 * d), (0.212, m - 0.002 * d), (0.141, m), (0.141, m - 0.012 * d)]
    if d < 0:
        disc = list(reversed(disc))
    ob = lathe(disc, (0, 0, zc), surf, sub, axis="z", seg=72)
    holes = [cyl(0.034, 0.2, (math.cos(k / 10 * math.tau + 0.314) * 0.2, math.sin(k / 10 * math.tau + 0.314) * 0.2, mount - 0.04 * d), "z", "hole", seg=20) for k in range(10)]
    boolean(ob, holes)
    # valve stem
    cyl(0.005, 0.04, (0.0, 0.26, zc + 0.03 * d), "z", "steel", sub, seg=8)


def tire(zc, sub, drive=True):
    W = TIRE_W / 2
    tread_r = 0.505 if drive else 0.52
    prof = [(0.29, -0.105), (0.33, -0.135), (0.40, -0.142), (0.47, -0.135), (0.505, -0.125), (tread_r, -0.115)]
    if not drive:  # rib tread: four circumferential grooves
        for zg in (-0.07, -0.025, 0.025, 0.07):
            prof += [(0.52, zg - 0.008), (0.505, zg - 0.006), (0.505, zg + 0.006), (0.52, zg + 0.008)]
    prof += [(tread_r, 0.115), (0.505, 0.125), (0.47, 0.135), (0.40, 0.142), (0.33, 0.135), (0.29, 0.105),
             (0.31, 0.09), (0.45, 0.1), (0.48, 0.0), (0.45, -0.1), (0.31, -0.09), (0.29, -0.105)]
    lathe(prof, (0, 0, zc), "tire", sub, axis="z", seg=96)
    if drive:  # deep drive lugs, two staggered rows with a center rib
        n = 40
        for k in range(n):
            for row, off in ((-1, 0.0), (1, 0.5)):
                a = (k + off) / n * math.tau
                box((0.02, 0.05, 0.1), (math.cos(a) * 0.508, math.sin(a) * 0.508, zc + row * 0.064), "tire", sub, r=0.005, rot=(row * 0.4, 0, a))
        torus(0.505, 0.012, (0, 0, zc), "z", "tire", sub, seg=96, rseg=6)


def hub(mount, outboard, sub="hub"):
    """Hub turning on the spindle, tone ring, studs and nuts. outboard = z of the hub's outer end."""
    prof = [(0.07, SPIDER_Z + 0.02), (0.11, SPIDER_Z + 0.02), (0.115, SPIDER_Z + 0.06), (0.1, mount - 0.06), (0.135, mount - 0.04), (0.185, mount - 0.04),
            (0.188, mount - 0.027), (0.142, mount - 0.027), (0.11, mount), (0.1, outboard - 0.01), (0.095, outboard), (0.07, outboard), (0.07, SPIDER_Z + 0.02)]
    lathe(prof, (0, 0, 0), "iron", sub, axis="z", seg=48)
    gear(0.118, 0.012, 50, (0, 0, SPIDER_Z + 0.03), "iron_machined", sub, bore=0.105, axis="z")  # ABS tone ring
    for k in range(10):
        a = k / 10 * math.tau
        p = (math.cos(a) * 0.143, math.sin(a) * 0.143)
        cyl(0.0095, 0.085, (p[0], p[1], mount + 0.02), "z", "zinc", sub, seg=10)
        lathe([(0, 0), (0.016, 0), (0.016, 0.012), (0.0145, 0.03), (0.0105, 0.034), (0, 0.034)], (p[0], p[1], mount + 0.012), "zinc", sub, axis="z", seg=6)


def drum(mount, z0, sub="drum"):
    prof = [(0.21, z0), (0.228, z0), (0.228, z0 + 0.02), (0.222, z0 + 0.03), (0.222, mount - 0.07), (0.232, mount - 0.06), (0.232, mount - 0.045),
            (0.215, mount - 0.03), (0.15, mount - 0.027), (0.15, mount - 0.012), (0.2, mount - 0.014), (0.21, mount - 0.03), (0.21, z0)]
    lathe(prof, (0, 0, 0), "drum", sub, axis="z", seg=64)


def shoes(z0, z1, cam):
    """Brake shoes with linings, anchor pin and S-cam head inside the drum."""
    ca = math.atan2(cam[1], cam[0])
    for a0, a1 in ((ca + 0.25, ca + math.pi - 0.2), (ca + math.pi + 0.2, ca + math.tau - 0.25)):
        arc = [(math.cos(a0 + (a1 - a0) * i / 24) * 0.205, math.sin(a0 + (a1 - a0) * i / 24) * 0.205) for i in range(25)]
        arc += [(math.cos(a1 - (a1 - a0) * i / 24) * 0.185, math.sin(a1 - (a1 - a0) * i / 24) * 0.185) for i in range(25)]
        ob = shape_extrude(arc, [], z1 - z0, "lining", "shoes", plane="xy")
        ob.location = (0, 0, (z0 + z1) / 2)
        arc2 = [(math.cos(a0 + (a1 - a0) * i / 24) * 0.185, math.sin(a0 + (a1 - a0) * i / 24) * 0.185) for i in range(25)]
        arc2 += [(math.cos(a1 - (a1 - a0) * i / 24) * 0.17, math.sin(a1 - (a1 - a0) * i / 24) * 0.17) for i in range(25)]
        ob = shape_extrude(arc2, [], (z1 - z0) * 0.8, "paint_black", "shoes", plane="xy")
        ob.location = (0, 0, (z0 + z1) / 2)
    an = (-cam[0] * 0.95, -cam[1] * 0.95)
    cyl(0.018, z1 - z0 + 0.03, (an[0], an[1], (z0 + z1) / 2), "z", "steel", "shoes", seg=16)
    cyl(0.03, 0.05, (cam[0], cam[1], z0 + 0.03), "z", "forged", "shoes", seg=6)  # S-cam head
    for s in (1, -1):
        cyl(0.017, z1 - z0, (cam[0] + s * 0.022, cam[1] + s * 0.012, (z0 + z1) / 2), "z", "steel", "shoes", seg=14)  # rollers


def slack_and_chamber(cam, slack_z, cam_z0, chamber_kind):
    """Cam tube and camshaft, automatic slack adjuster (node `slack`), pushrod and clevis (node `pushrod`),
    and the chamber. Applying the brake moves the pushrod toward the cam (-x) and swings the slack."""
    cx, cy = cam
    pick("scam")
    td("weCam")
    cyl(0.028, cam_z0 - slack_z - 0.02, (cx, cy, (cam_z0 + slack_z) / 2 + 0.01), "z", "paint_black", "camtube", seg=20)
    cyl(0.045, 0.02, (cx, cy, slack_z + 0.06), "z", "paint_black", "camtube", seg=24)
    cyl(0.019, cam_z0 - slack_z + 0.06, (cx, cy, (cam_z0 + slack_z) / 2), "z", "journal", "camtube", seg=16)
    bolt((cx, cy + 0.05, slack_z + 0.06), "y", 0.004, "camtube", kind="plug")
    pick("slack")
    td("weSlack")
    g = group("slack_n", (cx, cy, slack_z), slack=1, axis="z", pick="slack")
    with in_group(g):
        cast([cyl(0.045, 0.045, (0, 0, 0), "z", "forged", seg=28), box((0.04, SLACK_L, 0.03), (0, SLACK_L / 2, 0), "forged", r=0.008),
              cyl(0.024, 0.04, (0.035, 0.03, 0), "x", "forged", seg=16)], "slack", "forged", "slack", voxel=0.002, smooth=3, target=2500)
        bolt((0.06, 0.03, 0), "x", 0.008, "slack")  # manual adjusting hex
        bolt((0.0, -0.03, 0.026), "z", 0.004, "slack", kind="plug")
        box((0.008, 0.06, 0.012), (-0.03, 0.06, 0.0), "steel", "slack", r=0.002)  # control arm
    pick("springCh" if chamber_kind == "spring" else "frontCh")
    yc = cy + SLACK_L
    face = cx + (0.2 if chamber_kind == "spring" else 0.17)
    td("weChamber")
    g = group("pushrod_n", (0, 0, 0), push=1, pick=("springCh" if chamber_kind == "spring" else "frontCh"))
    with in_group(g):
        cyl(0.008, face - cx - 0.02, ((face + cx) / 2 + 0.01, yc, slack_z), "x", "steel_bright", "pushrod", seg=10)
        box((0.04, 0.025, 0.04), (cx + 0.02, yc, slack_z), "forged", "pushrod", r=0.005)  # clevis
        cyl(0.007, 0.05, (cx + 0.0, yc, slack_z), "z", "steel", "pushrod", seg=10)  # clevis pin
    td("weChamber")
    rs = 0.112 if chamber_kind == "spring" else 0.095
    L1 = 0.09 if chamber_kind == "spring" else 0.08
    prof = [(0.02, 0), (rs * 0.9, 0), (rs, 0.025), (rs + 0.008, L1 * 0.5), (rs, L1 * 0.5 + 0.006), (rs * 0.95, L1), (0.02, L1)]
    lathe(prof, (face, yc, slack_z), "chamber", "service", axis="x", seg=40)
    torus(rs + 0.006, 0.006, (face + L1 * 0.5, yc, slack_z), "x", "steel", "service", seg=40, rseg=6)  # clamp band
    box((0.02, 0.03, 0.03), (face + L1 * 0.5, yc + rs + 0.012, slack_z), "steel", "service", r=0.003)
    bolt((face + L1 * 0.5, yc + rs + 0.03, slack_z), "y", 0.007, "service", kind="nut")
    for s in (1, -1):
        cyl(0.008, 0.05, (face - 0.012, yc + s * 0.045, slack_z + 0.03), "x", "zinc", "service", seg=8)  # mounting studs
        bolt((face - 0.035, yc + s * 0.045, slack_z + 0.03), "-x", 0.008, "service", kind="nut")
    cyl(0.009, 0.03, (face + L1 * 0.45, yc + rs * 0.6, slack_z - rs * 0.75), "y", "brass", "service", seg=10)  # service port
    if chamber_kind == "spring":
        L2 = 0.17
        prof = [(0.02, 0), (0.108, 0), (0.112, 0.01), (0.112, L2 - 0.03), (0.095, L2 - 0.008), (0.03, L2), (0.0, L2)]
        lathe(prof, (face + L1, yc, slack_z), "chamber", "spring", axis="x", seg=40)
        cyl(0.012, 0.06, (face + L1 + L2 + 0.02, yc, slack_z), "x", "steel", "spring", seg=6)  # caging (release) bolt
        cyl(0.025, 0.012, (face + L1 + L2 + 0.002, yc, slack_z), "x", "red_plastic", "spring", seg=20)  # dust plug
        cyl(0.009, 0.03, (face + L1 + 0.06, yc + 0.1, slack_z - 0.02), "y", "brass", "spring", seg=10)  # emergency port
        box((0.11, 0.02, 0.03), (face + L1 + L2 * 0.5, yc - 0.1, slack_z - 0.04), "yellow", "spring", r=0.003)  # warning label
    return face, yc, L1


def abs_sensor(z):
    pick("wheelend")
    td("weAbs")
    a = math.radians(205)
    p = (math.cos(a) * 0.118, math.sin(a) * 0.118)
    cyl(0.009, 0.06, (p[0], p[1], z - 0.005), "z", "steel", "abs", seg=12)
    cyl(0.012, 0.02, (p[0], p[1], z - 0.035), "z", "plastic", "abs", seg=12)
    tube([(p[0], p[1], z - 0.045), (p[0] - 0.02, p[1] - 0.02, z - 0.1), (-0.05, -0.12, 0.6), (0.0, 0.06, 0.25)], 0.004, "loom", "abs", rseg=6)


def drive_end():
    comp("wheelend")
    xa = AXLES["fr"]
    root = group("I_drive", (xa, AXLE_Y, 0), proto="drive")
    cam = (CAM_DX, CAM_Y - AXLE_Y)
    with in_group(root):
        cyl(0.215, 0.006, (0, 0, SPIDER_Z + 0.002), "z", "rust", "shield", seg=48)  # dust shield
        abs_sensor(SPIDER_Z)
        comp("brakeDrive", "scam")
        with flags(inside=1):
            td("weShoes")
            shoes(SPIDER_Z + 0.03, SPIDER_Z + 0.2, cam)
        slack_and_chamber(cam, SLACK_Z, SPIDER_Z + 0.02, "spring")
        comp("wheelend")
        g = spin_group("wheel_spin", (0, 0, 0), "wheel", axis="z")
        with in_group(g):
            td("weHub")
            hub(MOUNT_Z, MOUNT_Z + 0.1)
            td("weDrum")
            with flags(shell=1):
                drum(MOUNT_Z, SPIDER_Z + 0.015)
            comp("tire", "wheelend")
            td("weWheels")
            wheel_disc(INNER_Z, MOUNT_Z - 0.0, "wheels")
            wheel_disc(OUTER_Z, MOUNT_Z + 0.0, "wheels")
            tire(INNER_Z, "tires")
            tire(OUTER_Z, "tires")
            comp("axleshaft")
            td("shaft")
            zf = MOUNT_Z + 0.1
            lathe([(0, 0), (0.098, 0), (0.098, 0.012), (0.06, 0.018), (0.045, 0.04), (0, 0.042)], (0, 0, zf), "forged", "flange", axis="z", seg=40)
            for k in range(8):
                a = k / 8 * math.tau + 0.2
                bolt((math.cos(a) * 0.078, math.sin(a) * 0.078, zf + 0.016), "z", 0.009, "flange", kind="nut")
            bolt((0, 0, zf + 0.044), "z", 0.012, "flange", kind="plug")


def steer_end():
    comp("steerend", "steer")
    root = group("I_steer", (STEER_X, AXLE_Y, 0), proto="steer")
    cam = (FRONT_CAM[0] - STEER_X, FRONT_CAM[1] - AXLE_Y)
    with in_group(root):
        cast([cyl(0.055, 0.3, (0, 0, 0.86), "y", "forged", seg=24), box((0.12, 0.16, 0.1), (0, 0, 0.88), "forged", r=0.02),
              cyl(0.075, 0.08, (0, 0, 0.92), "z", "forged", seg=28), box((0.32, 0.04, 0.05), (0.15, -0.09, 0.84), "forged", r=0.012, rot=(0, 0.25, 0))],
             "knuckle", "forged", "knuckle", voxel=0.004, smooth=4, target=4000)
        cyl(0.062, 0.3, (0, 0, 1.06), "z", "iron_machined", "knuckle", seg=28)
        cyl(0.03, 0.03, (0, 0.165, 0.86), "y", "steel", "knuckle", seg=16)
        cyl(0.215, 0.006, (0, 0, SPIDER_Z + 0.002), "z", "rust", "shield", seg=48)
        comp("brakeFront", "scam")
        with flags(inside=1):
            shoes(SPIDER_Z + 0.03, SPIDER_Z + 0.17, cam)
        slack_and_chamber(cam, FRONT_SLACK_Z, SPIDER_Z + 0.02, "service")
        comp("steerend", "steer")
        g = spin_group("wheel_spin", (0, 0, 0), "wheel", axis="z")
        with in_group(g):
            hub(STEER_MOUNT_Z, STEER_MOUNT_Z + 0.05)
            with flags(shell=1):
                drum(STEER_MOUNT_Z, SPIDER_Z + 0.015)
            # oil-bath hub cap with a sight window: the wheel bearing oil level check
            lathe([(0, 0), (0.1, 0), (0.1, 0.01), (0.085, 0.015), (0.08, 0.05), (0, 0.055)], (0, 0, STEER_MOUNT_Z + 0.05), "steel_bright", "cap", axis="z", seg=40)
            cyl(0.045, 0.01, (0, 0, STEER_MOUNT_Z + 0.103), "z", "lens", "cap", seg=32)
            for k in range(6):
                a = k / 6 * math.tau
                bolt((math.cos(a) * 0.09, math.sin(a) * 0.09, STEER_MOUNT_Z + 0.062), "z", 0.006, "cap")
            wheel_disc(STEER_TIRE_Z, STEER_MOUNT_Z, "wheel")
            tire(STEER_TIRE_Z, "tire", drive=False)
