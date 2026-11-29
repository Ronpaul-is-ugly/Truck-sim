"""Gear generators that actually mesh: bevel gears (straight or spiral) on a common apex, and helical spur gears.

Bevel gears are built in a local frame with the gear axis +z and the pitch-cone apex at the origin, so two gears
whose axes cross at their apexes mesh when their pitch cones touch (same module, pitch angles adding to 90 deg).
Teeth taper toward the apex like real bevel teeth. `phase` puts a tooth center at that azimuth; `spiral` (signed,
radians) curves the teeth along the face (opposite signs on the two members of a pair)."""
import math
import bmesh
from mathutils import Vector
import lib


def _ring_faces(bm, rings, closed_profile=False):
    for a, b in zip(rings, rings[1:]):
        n = len(a)
        rng = range(n) if closed_profile else range(n - 1)
        for j in rng:
            k = (j + 1) % n
            bm.faces.new((a[j], a[k], b[k], b[j]))


def bevel_gear(N, R, gamma, face, surf, sub=None, phase=0.0, spiral=0.0, add=1.0, ded=1.2, blank=None, flip=False, name="bevel", stations=5):
    """N teeth, outer pitch radius R, pitch angle gamma (rad), face width along the cone.
    blank: [(r, z)] closed lathe outline of the gear body (same local frame), or None for a plain cone blank."""
    m = 2 * R / N
    A0 = R / math.sin(gamma)
    Am = A0 - face / 2
    sg, cg = math.sin(gamma), math.cos(gamma)
    bm = bmesh.new()
    for k in range(N):
        th0 = phase + math.tau * k / N
        rings = []
        for i in range(stations):
            s = A0 - face * i / (stations - 1)
            sc = s / A0
            hp = math.pi * m * sc / 4 * 0.84  # half tooth thickness at the pitch line, with backlash (straight-sided teeth)
            a, d = add * m * sc, ded * m * sc * 0.98
            th = th0 + spiral * (s - Am) / (s * sg) if spiral else th0
            ct, st = math.cos(th), math.sin(th)
            P = Vector((s * sg * ct, s * sg * st, s * cg))
            t = Vector((-st, ct, 0))
            n = Vector((cg * ct, cg * st, -sg))
            prof = [(-1.32 * hp, -d), (-hp, 0.0), (-0.72 * hp, 0.55 * a), (-0.4 * hp, a), (0.4 * hp, a), (0.72 * hp, 0.55 * a), (hp, 0.0), (1.32 * hp, -d)]
            rings.append([bm.verts.new(P + t * u + n * v) for u, v in prof])
        _ring_faces(bm, rings)
        # bottom of the tooth (closes it against the blank) and the toe / heel ends
        for a_, b_ in zip(rings, rings[1:]):
            bm.faces.new((a_[-1], a_[0], b_[0], b_[-1]))
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if flip:
        bmesh.ops.scale(bm, vec=(1, 1, -1), verts=bm.verts)
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    teeth = lib.mk(bm, name + "_teeth", surf, sub, None, (0, 0, 0), angle=35)
    if blank is None:
        r0 = (A0 * sg - ded * m * cg, A0 * cg + ded * m * sg)
        s1 = A0 - face
        r1 = (s1 * sg - ded * m * s1 / A0 * cg, s1 * cg + ded * m * s1 / A0 * sg)
        blank = [(0, r1[1]), r1, r0, (r0[0], r0[1] + 0.012), (0, r0[1] + 0.012)]
    pts = [(r, -z if flip else z) for r, z in blank]
    body = lib.lathe(pts + [pts[0]], (0, 0, 0), surf, sub, axis="z", seg=max(48, N * 2), name=name + "_blank")
    return [teeth, body]


def root_point(R, N, gamma, s, ded=1.2):
    """(r, z) of the root cone at cone distance s (for building blanks that meet the teeth)."""
    m = 2 * R / N
    A0 = R / math.sin(gamma)
    d = ded * m * s / A0
    return (s * math.sin(gamma) - d * math.cos(gamma), s * math.cos(gamma) + d * math.sin(gamma))


def helical_gear(N, R, width, surf, sub=None, helix=0.35, phase=0.0, bore=0.0, name="helical", slices=5, add=1.0, ded=1.25):
    """Helical spur gear about local +z, centered on z=0. helix = helix angle (rad), sign sets the hand."""
    m = 2 * R / N
    ra, rr = R + add * m, R - ded * m
    bm = bmesh.new()
    rings = []
    for i in range(slices):
        z = -width / 2 + width * i / (slices - 1)
        tw = z * math.tan(helix) / R
        pts = []
        for k in range(N):
            a0 = phase + math.tau * k / N + tw
            da = math.tau / N
            for f, rad in ((-0.5, rr), (-0.28, rr), (-0.14, ra), (0.14, ra), (0.28, rr)):
                a = a0 + f * da
                pts.append(bm.verts.new((rad * math.cos(a), rad * math.sin(a), z)))
        rings.append(pts)
    _ring_faces(bm, rings, closed_profile=True)
    # end faces: fans to the center (the tooth outline is star-shaped about the axis)
    for ring, z in ((rings[0], -width / 2), (rings[-1], width / 2)):
        c = bm.verts.new((0, 0, z))
        for j, v in enumerate(ring):
            bm.faces.new((c, ring[(j + 1) % len(ring)], v))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    teeth = lib.mk(bm, name, surf, sub, None, (0, 0, 0), angle=35)
    return [teeth]
