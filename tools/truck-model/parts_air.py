"""Chassis-mounted air brake valves and plumbing around the axles: rear relay valve with the spring brake
quick release, ABS modulator valves, front quick release valve, service hoses and spring brake lines to every
chamber (both sides; ports mirror the wheel-end prototypes)."""
import math
from lib import *
from tag import comp, pick, flags
from layout import *


def ports(xa, side, kind):
    """Service and spring (emergency) port tops on a chamber of the wheel-end prototypes, world coords."""
    if kind == "spring":
        cx, cy = CAM_DX, CAM_Y - AXLE_Y
        yc, face, L1, rs, z = cy + SLACK_L, cx + 0.2, 0.09, 0.112, SLACK_Z
        svc = (xa + face + L1 * 0.45, AXLE_Y + yc + rs * 0.6 + 0.015, side * (z - rs * 0.75))
        emg = (xa + face + L1 + 0.06, AXLE_Y + yc + 0.115, side * (z - 0.02))
        return svc, emg
    cx, cy = FRONT_CAM[0] - STEER_X, FRONT_CAM[1] - AXLE_Y
    yc, face, L1, rs, z = cy + SLACK_L, cx + 0.17, 0.08, 0.095, FRONT_SLACK_Z
    return (xa + face + L1 * 0.45, AXLE_Y + yc + rs * 0.6 + 0.015, side * (z - rs * 0.75)), None


def valve_body(p, sub, w=0.12):
    x, y, z = p
    cast([box((w, 0.08, w), (x, y, z), "alu"), cyl(0.04, 0.05, (x, y - 0.06, z), "y", "alu", seg=24)], sub, "alu_cast", sub, voxel=0.0025, smooth=3, target=2500)
    lathe([(0, 0), (0.035, 0), (0.035, -0.012), (0.02, -0.02), (0, -0.02)], (x, y - 0.085, z), "plastic", sub, axis="y", seg=20)  # exhaust
    bolt((x, y + 0.045, z), "y", 0.008, sub, kind="plug")


def hose(a, b, mid=None, r=0.009, surf="hose", sub="hoses"):
    pts = [a] + (mid or []) + [b]
    tube(pts, r, surf, sub, rseg=10)
    for p, q in ((a, pts[1]), (b, pts[-2])):  # crimped fittings
        d = [q[i] - p[i] for i in range(3)]
        n = math.sqrt(sum(v * v for v in d)) or 1
        c = tuple(p[i] + d[i] / n * 0.02 for i in range(3))
        ax = "xyz"[max(range(3), key=lambda i: abs(d[i]))]
        cyl(r + 0.004, 0.035, c, ax, "brass", sub, seg=12)


def air():
    comp("airvalves", "relay")
    RX = -4.72
    valve_body((RX, 0.93, 0.0), "relay")
    box((0.03, 0.18, 0.3), (RX + 0.03, 0.95, 0), "paint_black", "relay", r=0.004)  # mounting plate on the crossmember
    pick("absValve")
    for s in (1, -1):
        valve_body((RX - 0.02, 0.92, s * 0.2), "abs", w=0.09)
        box((0.03, 0.03, 0.04), (RX - 0.02, 0.92, s * 0.26), "plastic", "abs", r=0.004)
        hose((RX - 0.02, 0.93, s * 0.06), (RX - 0.02, 0.93, s * 0.15), [(RX - 0.05, 0.9, s * 0.1)])
    # spring brake quick release on the relay
    pick("relay")
    cyl(0.035, 0.04, (RX - 0.1, 0.98, 0.0), "y", "alu", "relay", seg=20)
    pick("hoses")
    for s in (1, -1):
        for key in ("fr", "rr"):
            xa = AXLES[key]
            svc, emg = ports(xa, s, "spring")
            m = (RX - 0.02, 0.88, s * 0.2)
            if key == "fr":
                hose(m, svc, [(RX + 0.25, 0.8, s * 0.32), (svc[0] - 0.25, 0.76, s * 0.5), (svc[0] - 0.04, svc[1] + 0.08, svc[2])])
                hose((RX - 0.1, 0.96, 0), emg, [(RX + 0.2, 0.9, s * 0.15), (emg[0] - 0.2, 0.82, s * 0.5), (emg[0] - 0.02, emg[1] + 0.08, emg[2])], r=0.007, surf="hose")
            else:
                hose(m, svc, [(RX - 0.15, 0.8, s * 0.32), (svc[0] + 0.1, 0.78, s * 0.5), (svc[0] + 0.03, svc[1] + 0.08, svc[2])])
                hose((RX - 0.1, 0.96, 0), emg, [(RX - 0.18, 0.9, s * 0.15), (emg[0] + 0.08, 0.83, s * 0.5), (emg[0] + 0.02, emg[1] + 0.08, emg[2])], r=0.007, surf="hose")
    # control and supply lines to the relay from up front
    # control line from the foot valve (primary delivery) and supply from the primary tank
    tube([(RX, 0.98, 0.04), (RX + 0.1, 1.04, 0.1), (-3.4, 1.04, 0.36), (-1.0, 1.04, 0.37), (0.5, 1.04, 0.37), (0.62, 1.3, 0.42)], 0.0055, "nylon_green", "lines", rseg=8, n=120)
    tube([(RX, 0.98, -0.04), (RX + 0.1, 1.0, 0.1), (-3.4, 0.98, 0.38), (-2.75, 0.92, 0.5), (-2.62, 0.86, 0.58)], 0.0065, "nylon_green", "lines", rseg=8, n=80)
    # front: quick release valve and ABS modulators, hoses to the steer chambers
    pick("qr")
    QX = 1.94
    cyl(0.045, 0.05, (QX, 0.92, 0.0), "y", "alu_cast", "qr", seg=24)
    lathe([(0, 0), (0.03, 0), (0.03, -0.01), (0, -0.015)], (QX, 0.895, 0), "plastic", "qr", axis="y", seg=16)
    tube([(QX, 0.95, 0.0), (QX + 0.05, 1.0, 0.05), (1.4, 1.02, 0.33), (0.85, 1.04, 0.37), (0.72, 1.3, 0.46)], 0.0055, "nylon_red", "lines", rseg=8, n=60)
    for s in (1, -1):
        pick("absValve")
        valve_body((QX - 0.05, 0.92, s * 0.3), "abs", w=0.08)
        pick("hoses")
        hose((QX, 0.92, s * 0.03), (QX - 0.05, 0.92, s * 0.25), [(QX - 0.02, 0.9, s * 0.14)])
        svc, _ = ports(STEER_X, s, "service")
        hose((QX - 0.05, 0.88, s * 0.34), svc, [(QX + 0.05, 0.8, s * 0.48), (svc[0] - 0.1, svc[1] + 0.2, svc[2] - s * 0.02), (svc[0], svc[1] + 0.08, svc[2])])
