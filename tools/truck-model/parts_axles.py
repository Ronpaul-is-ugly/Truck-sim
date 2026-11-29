"""Tandem drive axles: banjo housings with spindles, the forward-rear carrier with the power divider (inter-axle
differential and its air lockout) and thru-shaft, the rear-rear carrier. Internals (pinions, ring gears,
differential cases with spider gears, IAD) are flagged `inside`; the housings and carriers are `shell`."""
import math
from lib import *
from tag import comp, pick, flags, spin_group
from layout import *

Y = AXLE_Y


def housing(xa, tag):
    """Banjo housing, arms, spring seats, brake spider flanges and spindles (both sides)."""
    with flags(shell=1):
        body = [cyl(0.25, 0.2, (xa, Y, 0), "x", "iron", seg=48),
                box((0.12, 0.15, 1.58), (xa, Y, 0), "iron", r=0.035)]
        for s in (1, -1):
            body.append(cyl(0.075, 0.12, (xa, Y, s * 0.82), "z", "iron", seg=28))
            body.append(box((0.2, 0.03, 0.14), (xa, Y + 0.085, s * 0.45), "iron", r=0.008))  # suspension seat
            body.append(box((0.03, 0.12, 0.1), (xa + CAM_DX + 0.1, Y + 0.05, s * SLACK_Z), "iron", r=0.008))  # chamber bracket
        h = cast(body, "housing_" + tag, "axle_paint", "housing", voxel=0.0065, smooth=5, target=16000)
        h["cutX"] = xa
    for s in (1, -1):
        cyl(0.16, 0.02, (xa, Y, s * (SPIDER_Z - 0.03)), "z", "forged", "spider", seg=36)
        cyl(0.068, 0.35, (xa, Y, s * (SPIDER_Z + 0.15)), "z", "iron_machined", "spindle", seg=28)
        for k in range(8):
            q = k / 8 * math.tau
            bolt((xa + math.cos(q) * 0.13, Y + math.sin(q) * 0.13, s * (SPIDER_Z - 0.042)), "-z" if s > 0 else "z", 0.007, "spider")
    # rear cover with fill plug, housing breather
    with flags(shell=1):
        lathe([(0, 0), (0.22, 0), (0.22, -0.015), (0.18, -0.05), (0.1, -0.075), (0, -0.08)], (xa - 0.1, Y, 0), "axle_paint", "cover", axis="x", seg=48)
    bolt_circle_x(xa - 0.108, Y, 0, 0.205, 12, "-x", 0.0065, "cover")
    bolt((xa - 0.155, Y - 0.06, 0.0), "-x", 0.014, "cover", kind="plug")
    cyl(0.006, 0.04, (xa + 0.02, Y + 0.09, -0.3), "y", "steel", "housing", seg=8)


def ring_pinion_internals(xa, pin_y, pin_key, ring_key, pin_dir=1):
    with flags(inside=1):
        g = spin_group("ring_" + ring_key, (xa, Y, 0), ring_key, axis="z")
        with in_group(g):
            gear(0.2, 0.045, 37, (0, 0, 0.1), "gear", "ring", bore=0.12, axis="z")
            cyl(0.13, 0.22, (0, 0, -0.01), "z", "iron_machined", "case", seg=36)
            cyl(0.02, 0.2, (0, 0, -0.01), "y", "steel", "case", seg=12)  # spider cross
            cyl(0.02, 0.2, (0, 0, -0.01), "x", "steel", "case", seg=12)
            for d in ((0, 0.085), (0, -0.085), (0.085, 0), (-0.085, 0)):
                cyl(0.036, 0.03, (d[0], d[1], -0.01), "y" if d[1] else "x", "gear", "case", seg=16, r2=0.026)
            cyl(0.03, 0.62, (0, 0, -0.1 - 0.36), "z", "journal", "case", seg=16)  # axle shafts into the arms
            cyl(0.03, 0.62, (0, 0, 0.1 + 0.36), "z", "journal", "case", seg=16)
        g = spin_group("pinion_" + ring_key, (xa + 0.2 * pin_dir, pin_y, 0.0), pin_key)
        with in_group(g):
            cyl(0.06, 0.06, (-0.04, 0, 0), "x", "gear", "pinion", seg=11, r2=0.045)
            cyl(0.03, 0.2, (0.08, 0, 0), "x", "journal", "pinion", seg=16)


def ringpinion():
    """Forward-rear axle: housing, carrier, power divider and thru-shaft."""
    comp("ringpinion")
    xa = AXLES["fr"]
    housing(xa, "fr")
    jx, jy = J["j2"]
    with flags(shell=1):
        cast([cyl(0.23, 0.04, (xa + 0.12, Y, 0), "x", "iron", seg=48),
              cyl(0.19, 0.12, (xa + 0.18, Y + 0.02, 0), "x", "iron", seg=40, r2=0.13),
              box((0.2, 0.2, 0.22), (xa + 0.27, Y + 0.17, 0), "iron", r=0.05),
              cyl(0.1, 0.1, (xa + 0.3, Y + 0.08, 0), "x", "iron", seg=32)],
             "carrier_fr", "axle_paint", "carrier", voxel=0.005, smooth=5, target=9000)
    bolt_circle_x(xa + 0.145, Y, 0, 0.215, 14, "x", 0.0065, "carrier")
    # thru-shaft output bearing cage at the back of the housing
    cyl(0.07, 0.07, (xa - 0.19, J["j3"][1], 0), "x", "iron", "thru", seg=32)
    bolt_circle_x(xa - 0.225, J["j3"][1], 0, 0.058, 6, "-x", 0.005, "thru")
    g = spin_group("yoke_fr_out", (0, J["j3"][1], 0), "ia")
    with in_group(g):
        cyl(0.042, 0.05, (xa - 0.25, 0, 0), "x", "forged", "thru", seg=24)
        for s in (1, -1):
            box((0.06, 0.026, 0.028), (J["j3"][0] + 0.012, s * 0.048, 0), "forged", "thru", r=0.006)
    ring_pinion_internals(xa, Y + 0.02, "ds", "ringF")
    # power divider (inter-axle differential) on the nose of the carrier
    pick("iad")
    with flags(shell=1):
        cast([cyl(0.12, 0.12, (xa + 0.42, jy, 0), "x", "iron", seg=40), box((0.14, 0.24, 0.22), (xa + 0.4, (jy + Y + 0.08) / 2, 0), "iron", r=0.04)],
             "pdu", "axle_paint", "pdu", voxel=0.005, smooth=5, target=6000)
    bolt_circle_x(jx - 0.075, jy, 0, 0.105, 10, "x", 0.006, "pdu")
    cyl(0.05, 0.03, (jx - 0.045, jy, 0), "x", "iron_machined", "pdu", seg=28)  # input seal
    # air lockout: shift cylinder, fork shaft and lock indicator switch
    cyl(0.04, 0.1, (xa + 0.38, jy + 0.02, -0.15), "z", "paint_black", "lockout", seg=24, bevel=0.005)
    cyl(0.042, 0.012, (xa + 0.38, jy + 0.02, -0.205), "z", "steel", "lockout", seg=24)
    box((0.03, 0.03, 0.04), (xa + 0.44, jy - 0.04, -0.13), "plastic", "lockout", r=0.004)
    tube([(xa + 0.38, jy + 0.06, -0.19), (xa + 0.45, jy + 0.2, -0.2), (xa + 0.9, 1.02, -0.3), (-1.0, 1.04, -0.37), (0.5, 1.04, -0.37), (0.62, 1.3, -0.3)], 0.005, "nylon_yellow", "lockout", rseg=8)
    tube([(xa + 0.44, jy - 0.04, -0.15), (xa + 0.5, jy + 0.1, -0.25), (xa + 0.9, 0.92, -0.4), (-1.0, 0.92, -0.42), (0.5, 0.92, -0.42), (0.6, 1.3, -0.35)], 0.005, "loom", "lockout", rseg=8)
    g = spin_group("yoke_fr_in", (0, jy, 0), "ds")
    with in_group(g):
        cyl(0.045, 0.06, (jx - 0.03 - 0.03, 0, 0), "x", "forged", "pdu", seg=28)
        cyl(0.065, 0.02, (jx - 0.04, 0, 0), "x", "forged", "pdu", seg=32)
        for s in (1, -1):
            box((0.07, 0.03, 0.032), (jx + 0.0, 0, s * 0.055), "forged", "pdu", r=0.008)
        bolt((jx - 0.08, 0, 0), "x", 0.012, "pdu", kind="nut")
    with flags(inside=1):
        g = spin_group("iad_spin", (xa + 0.36, jy, 0), "ds")
        with in_group(g):
            gear(0.075, 0.04, 29, (0.0, 0, 0), "gear", "gears", axis="x", helical=0.0)
            cyl(0.06, 0.06, (0.06, 0, 0), "x", "iron_machined", "gears", seg=28)
            cyl(0.03, 0.4, (-0.2, 0, 0), "x", "journal", "gears", seg=16)


def diff():
    """Rear-rear axle: housing and carrier."""
    comp("diff")
    xa = AXLES["rr"]
    housing(xa, "rr")
    jx, jy = J["j4"]
    with flags(shell=1):
        cast([cyl(0.23, 0.04, (xa + 0.12, Y, 0), "x", "iron", seg=48),
              cyl(0.19, 0.1, (xa + 0.17, Y + 0.02, 0), "x", "iron", seg=40, r2=0.12),
              cyl(0.085, 0.1, (jx - 0.13, jy, 0), "x", "iron", seg=32, r2=0.07)],
             "carrier_rr", "axle_paint", "carrier", voxel=0.005, smooth=5, target=8000)
    bolt_circle_x(xa + 0.145, Y, 0, 0.215, 14, "x", 0.0065, "carrier")
    cyl(0.045, 0.02, (jx - 0.07, jy, 0), "x", "iron_machined", "carrier", seg=28)
    g = spin_group("yoke_rr_in", (0, jy, 0), "ia")
    with in_group(g):
        cyl(0.042, 0.05, (jx - 0.04, 0, 0), "x", "forged", "carrier", seg=24)
        for s in (1, -1):
            box((0.06, 0.026, 0.028), (jx + 0.0, s * 0.048, 0), "forged", "carrier", r=0.006)
        bolt((jx - 0.07, 0, 0), "x", 0.01, "carrier", kind="nut")
    ring_pinion_internals(xa, Y + 0.02, "ia", "ringR")
