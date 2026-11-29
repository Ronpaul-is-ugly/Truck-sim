"""Automated 10-speed transmission (twin countershaft main box + planetary range), clutch housing with the clutch
actuator, XY shifter with the TCM, range cylinder and air filter/regulator, output yoke and speed sensors.
Internals (clutch pack, input shaft, countershafts, main shaft, range planetary) are flagged `inside` for the
see-inside view; the cases are flagged `shell` so they can go clear."""
import math
from lib import *
from tag import comp, pick, flags, spin_group, td
from layout import *

Y = TR_Y


def clutch():
    comp("clutch")
    td("trans")
    with flags(shell=1):
        prof = [(0.25, 0.0), (0.318, 0.0), (0.318, -0.028), (0.29, -0.034), (0.262, -0.12), (0.226, -0.24), (0.226, -0.275),
                (0.2, -0.275), (0.2, -0.24), (0.236, -0.12), (0.262, -0.034), (0.25, 0.0)]
        body = [lathe(prof, (BELL_X, Y, 0), "alu", axis="x", seg=64)]
        for s in (1, -1):  # release cross-shaft bosses
            body.append(cyl(0.032, 0.07, (0.62, Y - 0.02, s * 0.262), "z", "alu", seg=20))
        body.append(box((0.16, 0.05, 0.2), (0.62, Y - 0.255, 0), "alu", r=0.01))  # inspection cover pad
        body.append(box((0.12, 0.09, 0.05), (0.62, Y + 0.05, 0.27), "alu", r=0.01))  # actuator pad
        for k in range(6):  # ribs
            a = k / 6 * math.tau + 0.3
            body.append(box((0.22, 0.012, 0.03), (0.64, Y + math.sin(a) * 0.255, math.cos(a) * 0.255), "alu", rot=(-a, 0, 0)))
        cast(body, "bell", "trans_alu", "housing", voxel=0.0055, smooth=4, target=14000)
    bolt_circle_x(BELL_X - 0.035, Y, 0, 0.3, 12, "-x", 0.008, "housing", a0=0.26)
    box((0.15, 0.006, 0.18), (0.62, Y - 0.282, 0), "paint_black", "housing", r=0.003)
    for dx in (-0.06, 0.06):
        for dz in (-0.075, 0.075):
            bolt((0.62 + dx, Y - 0.286, dz), "-y", 0.005, "housing")
    # clutch actuator (pneumatic, TCM controlled) and the release lever on the cross-shaft
    cyl(0.048, 0.17, (0.6, Y + 0.08, 0.31), "x", "paint_black", "actuator", seg=28, bevel=0.006)
    cyl(0.052, 0.02, (0.69, Y + 0.08, 0.31), "x", "steel", "actuator", seg=28)
    cyl(0.008, 0.09, (0.5, Y + 0.08, 0.31), "x", "steel_bright", "actuator", seg=10)
    box((0.02, 0.16, 0.02), (0.47, Y + 0.0, 0.31), "forged", "actuator", r=0.004, rot=(0, 0, 0.25))
    cyl(0.014, 0.04, (0.62, Y - 0.02, 0.3), "z", "forged", "actuator", seg=12)
    tube([(0.7, Y + 0.08, 0.36), (0.74, Y + 0.16, 0.4), (0.7, Y + 0.3, 0.3), (0.55, Y + 0.32, 0.2)], 0.006, "nylon_blue", "actuator", rseg=8)
    box((0.03, 0.03, 0.04), (0.57, Y + 0.13, 0.32), "plastic", "actuator", r=0.004)  # position sensor plug
    # inside: twin-plate clutch on the flywheel
    with flags(inside=1):
        g = spin_group("clutch_spin", (0.68, Y, 0), "eng")
        with in_group(g):
            for dx, surf in ((0.03, "lining"), (0.0, "iron_machined"), (-0.03, "lining")):
                cyl(0.2 if surf == "lining" else 0.205, 0.012, (dx, 0, 0), "x", surf, "pack", seg=48)
            lathe([(0.0, -0.05), (0.215, -0.05), (0.215, -0.04), (0.17, -0.07), (0.06, -0.09), (0.0, -0.09)], (0, 0, 0), "iron", "pack", axis="x", seg=48)
            cyl(0.05, 0.05, (-0.13, 0, 0), "x", "steel", "pack", seg=24)  # release bearing


def mainbox():
    comp("mainbox")
    td("trans")
    cy = Y + 0.01
    with flags(shell=1):
        L = CASE_F - CASE_R
        xc = (CASE_F + CASE_R) / 2
        body = [cyl(0.2, L, (xc, cy, 0), "x", "alu", seg=40),
                cyl(0.235, 0.035, (CASE_F - 0.018, Y, 0), "x", "alu", seg=48),
                box((L, 0.1, 0.3), (xc, cy - 0.17, 0), "alu", r=0.03),
                box((0.34, 0.06, 0.28), (xc + 0.02, cy + 0.2, 0), "alu", r=0.02)]
        for s in (1, -1):
            body.append(cyl(0.12, L - 0.01, (xc, Y - 0.1, s * 0.14), "x", "alu", seg=32))
            body.append(box((0.13, 0.1, 0.03), (0.26, Y - 0.12, s * 0.255), "alu", r=0.01))  # PTO openings
            for k in range(4):
                body.append(box((0.018, 0.3, 0.03), (CASE_F - 0.07 - k * 0.11, cy, s * 0.2), "alu", r=0.006))
        cast(body, "case", "trans_alu", "case", voxel=0.0055, smooth=4, target=16000)
    for s in (1, -1):
        box((0.12, 0.085, 0.008), (0.26, Y - 0.12, s * 0.273), "paint_black", "pto", r=0.004)
        for dx in (-0.045, 0.045):
            for dy in (-0.03, 0.03):
                bolt((0.26 + dx, Y - 0.12 + dy, s * 0.278), "z" if s > 0 else "-z", 0.005, "pto")
    bolt((0.2, Y - 0.04, -0.262), "-z", 0.012, "case", kind="plug")  # fill plug (right side)
    bolt((0.12, Y - 0.272, 0), "-y", 0.012, "case", kind="plug")  # drain plug (magnetic)
    cyl(0.006, 0.05, (0.36, Y + 0.255, 0.1), "y", "steel", "case", seg=8)  # breather
    cyl(0.01, 0.012, (0.36, Y + 0.285, 0.1), "y", "steel", "case", seg=12)
    # XY shifter module with its two motors, TCM on top
    cast([box((0.3, 0.09, 0.24), (0.27, Y + 0.275, 0), "alu", r=0.012), cyl(0.045, 0.12, (0.27, Y + 0.28, 0.17), "z", "alu", seg=24),
          cyl(0.045, 0.12, (0.35, Y + 0.28, -0.16), "z", "alu", seg=24)], "shifter", "alu_cast", "shifter", voxel=0.003, smooth=3, target=5000)
    cyl(0.047, 0.012, (0.27, Y + 0.28, 0.235), "z", "paint_black", "shifter", seg=24)
    cyl(0.047, 0.012, (0.35, Y + 0.28, -0.225), "z", "paint_black", "shifter", seg=24)
    box((0.22, 0.045, 0.18), (0.25, Y + 0.343, 0), "ecm_alu", "tcm", r=0.008)
    for k in range(7):
        box((0.2, 0.012, 0.004), (0.25, Y + 0.37, -0.075 + k * 0.025), "ecm_alu", "tcm", r=0.001)
    for dz in (-0.05, 0.05):
        box((0.05, 0.035, 0.07), (0.38, Y + 0.343, dz), "plastic", "tcm", r=0.006)  # connectors
    tube([(0.41, Y + 0.343, 0.05), (0.46, Y + 0.33, 0.1), (0.5, Y + 0.3, 0.25), (0.55, Y + 0.1, 0.4)], 0.012, "loom", "tcm", rseg=10)
    tube([(0.41, Y + 0.343, -0.05), (0.46, Y + 0.33, -0.1), (0.4, Y + 0.25, -0.2), (0.2, Y + 0.05, -0.24)], 0.009, "loom", "tcm", rseg=10)
    bolt_row((0.14, Y + 0.24, 0.13), (0.4, Y + 0.24, 0.13), 4, "y", 0.006, "shifter")
    bolt_row((0.14, Y + 0.24, -0.13), (0.4, Y + 0.24, -0.13), 4, "y", 0.006, "shifter")
    # oil temperature sensor (right side, low)
    cyl(0.012, 0.03, (0.08, Y - 0.16, -0.27), "z", "steel", "case", seg=12)
    box((0.02, 0.02, 0.03), (0.08, Y - 0.16, -0.3), "plastic", "case", r=0.004)
    # input shaft speed sensor (ISS) on the front of the case
    pick("input")
    cyl(0.011, 0.05, (0.42, Y + 0.21, -0.12), "y", "steel", "iss", seg=14)
    box((0.026, 0.03, 0.035), (0.42, Y + 0.245, -0.12), "plastic", "iss", r=0.005)
    tube([(0.42, Y + 0.26, -0.12), (0.45, Y + 0.3, -0.12), (0.5, Y + 0.31, -0.05)], 0.004, "loom", "iss", rseg=6)
    with flags(inside=1):
        g = spin_group("input_spin", (0, Y, 0), "in")
        with in_group(g):
            cyl(0.028, 0.32, (0.6, 0, 0), "x", "journal", "shaft", seg=20)
            gear(0.085, 0.045, 33, (0.43, 0, 0), "gear", "shaft", bore=0.0, axis="x")
        pick("mainbox")
        # main shaft gears: 5th/4th ... 1st and reverse, smaller to larger toward the rear
        g = spin_group("main_spin", (0, Y, 0), "ms")
        with in_group(g):
            cyl(0.03, 0.46, (0.2, 0, 0), "x", "journal", "shaft", seg=20)
            for k, (r, x) in enumerate(((0.07, 0.36), (0.085, 0.29), (0.1, 0.22), (0.115, 0.15), (0.13, 0.075))):
                gear(r, 0.038, 26 + 4 * k, (x, 0, 0), "gear", "shaft", axis="x")
            for x in (0.325, 0.185):
                cyl(0.05, 0.03, (x, 0, 0), "x", "steel", "shaft", seg=20)  # sliding clutch collars
        for s in (1, -1):
            g = spin_group(f"cs_spin{'L' if s > 0 else 'R'}", (0, Y - 0.1, s * 0.14), "cs")
            with in_group(g):
                cyl(0.022, 0.42, (0.23, 0, 0), "x", "journal", "shaft", seg=16)
                for k, (r, x) in enumerate(((0.06, 0.43), (0.075, 0.36), (0.06, 0.29), (0.045, 0.22), (0.035, 0.15), (0.03, 0.075))):
                    gear(r, 0.036, 18 + 3 * (5 - k) if k else 26, (x, 0, 0), "gear", "shaft", axis="x")


def range_section():
    comp("range")
    td("trans")
    with flags(shell=1):
        cast([cyl(0.19, CASE_R - AUX_R, ((CASE_R + AUX_R) / 2, Y + 0.01, 0), "x", "alu", seg=40, r2=0.205),
              cyl(0.21, 0.03, (CASE_R - 0.012, Y + 0.01, 0), "x", "alu", seg=48),
              cyl(0.07, 0.12, (-0.07, Y + 0.17, -0.11), "x", "alu", seg=28),
              box((0.18, 0.06, 0.26), (-0.09, Y - 0.15, 0), "alu", r=0.02)],
             "aux", "trans_alu", "housing", voxel=0.0055, smooth=4, target=10000)
    bolt_circle_x(CASE_R - 0.03, Y + 0.01, 0, 0.198, 14, "-x", 0.006, "housing")
    # range shift cylinder cover and the air lines from the filter/regulator
    cyl(0.074, 0.012, (-0.136, Y + 0.17, -0.11), "x", "paint_black", "cylinder", seg=28)
    bolt_circle_x(-0.143, Y + 0.17, -0.11, 0.058, 4, "-x", 0.005, "cylinder", a0=0.78)
    cast([box((0.07, 0.08, 0.05), (-0.02, Y + 0.08, 0.215), "alu"), cyl(0.028, 0.06, (-0.02, Y + 0.03, 0.215), "y", "alu", seg=20)],
         "freg", "alu_cast", "regulator", voxel=0.0025, smooth=3, target=2500)
    lathe([(0, 0), (0.026, 0), (0.024, -0.05), (0.014, -0.06), (0, -0.06)], (-0.02, Y + 0.0, 0.215), "bowl", "regulator", axis="y", seg=24)
    tube([(-0.02, Y + 0.12, 0.215), (-0.03, Y + 0.2, 0.17), (-0.05, Y + 0.24, 0.0), (-0.06, Y + 0.22, -0.1)], 0.005, "nylon_blue", "lines", rseg=8)
    tube([(-0.02, Y + 0.12, 0.2), (0.0, Y + 0.2, 0.12), (0.02, Y + 0.25, 0.0), (-0.01, Y + 0.23, -0.07)], 0.005, "nylon_blue", "lines", rseg=8)
    tube([(0.02, Y + 0.08, 0.24), (0.2, Y + 0.05, 0.3), (0.5, Y - 0.05, 0.42), (0.9, Y - 0.12, 0.43)], 0.006, "nylon_green", "lines", rseg=8)  # air supply
    with flags(inside=1):
        # planetary: sun on the main shaft, planets on the output carrier, ring gear (held in low, locked in high)
        g = spin_group("ring_spin", (-0.1, Y, 0), "ring")
        with in_group(g):
            shape_extrude([(0.16 * math.cos(a), 0.16 * math.sin(a)) for a in [k / 48 * math.tau for k in range(48)]], [(0, 0, 0.135)], 0.05, "gear", "planet", plane="zy")
        g = spin_group("sun_spin", (-0.1, Y, 0), "ms")
        with in_group(g):
            gear(0.045, 0.05, 15, (0, 0, 0), "gear", "planet", axis="x")
        g = spin_group("carrier_spin", (-0.1, Y, 0), "out")
        with in_group(g):
            for k in range(5):
                a = k / 5 * math.tau
                gear(0.042, 0.048, 14, (0, math.cos(a) * 0.088, math.sin(a) * 0.088), "gear", "planet", axis="x")
            cyl(0.13, 0.012, (-0.035, 0, 0), "x", "steel", "planet", seg=36)
            cyl(0.035, 0.12, (-0.1, 0, 0), "x", "journal", "planet", seg=20)


def output():
    comp("output")
    td("trans")
    lathe([(0, 0), (0.11, 0), (0.11, -0.02), (0.08, -0.035), (0.06, -0.045), (0, -0.045)], (AUX_R, Y, 0), "alu_cast", "cover", axis="x", seg=40)
    bolt_circle_x(AUX_R - 0.015, Y, 0, 0.095, 8, "-x", 0.005, "cover")
    # output shaft speed sensor (OSS)
    cyl(0.011, 0.05, (-0.15, Y + 0.2, 0.05), "y", "steel", "oss", seg=14)
    box((0.026, 0.03, 0.035), (-0.15, Y + 0.235, 0.05), "plastic", "oss", r=0.005)
    tube([(-0.15, Y + 0.25, 0.05), (-0.1, Y + 0.3, 0.1), (0.1, Y + 0.32, 0.12), (0.3, Y + 0.3, 0.08)], 0.004, "loom", "oss", rseg=6)
    # output yoke (end yoke) on the output shaft
    g = spin_group("yoke_spin", (0, Y, 0), "ds")
    with in_group(g):
        cast([cyl(0.045, 0.06, (AUX_R - 0.075, 0, 0), "x", "forged", seg=28), cyl(0.07, 0.02, (AUX_R - 0.105, 0, 0), "x", "forged", seg=32)] +
             [box((0.07, 0.035, 0.03), (J["j0"][0] + 0.015, s * 0.055, 0), "forged", r=0.008) for s in (1, -1)],
             "yoke", "forged", "yoke", voxel=0.0022, smooth=3, target=3000)
        bolt((AUX_R - 0.05, 0, 0), "-x", 0.012, "yoke", kind="nut")
        box((0.03, 0.006, 0.006), (J["j0"][0] + 0.03, 0.074, 0), "yellow", "yoke")  # paint-stick phasing mark
