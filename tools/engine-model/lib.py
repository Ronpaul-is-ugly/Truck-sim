"""Geometry helpers for the scripted engine model.

Everything is authored directly in the web app's coordinates (meters, +y up, +x toward the front of the engine,
+z toward the intake / right side), and exported with export_yup=False so nothing is converted. Each helper makes a
mesh object, tags it with the component / sub-part / surface it belongs to, and returns it. build.py later joins
objects per (component, sub-part, moving group), bakes one texture set per component and exports a GLB.
"""
import math
import bmesh
import bpy
from mathutils import Matrix, Vector

# ------------------------------------------------------------------ registry
STATE = {"comp": None, "group": None}


def set_comp(comp_id):
    STATE["comp"] = comp_id
    STATE["group"] = None


def coll():
    c = bpy.data.collections.get("engine")
    if not c:
        c = bpy.data.collections.new("engine")
        bpy.context.scene.collection.children.link(c)
    return c


def group(name, p=(0, 0, 0), parent=None, **props):
    """An empty that moves as a unit in the app (crank spin, a piston, a rocker...). Props become glTF extras."""
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 0.02
    e.location = p
    coll().objects.link(e)
    e["comp"] = STATE["comp"]
    for k, v in props.items():
        e[k] = v
    if parent is not None:
        e.parent = parent
    elif STATE["group"] is not None:
        e.parent = STATE["group"]
    return e


class in_group:
    """with in_group(g): new objects are parented to g (positions stay relative to g)."""

    def __init__(self, g):
        self.g = g

    def __enter__(self):
        self.prev = STATE["group"]
        STATE["group"] = self.g
        return self.g

    def __exit__(self, *a):
        STATE["group"] = self.prev


class spin_wrap:
    """with spin_wrap("name", pivot, spin="belt", ratio=2.8, axis="x"): every object made inside is parented (keeping
    its world position) to a new group at pivot, which the app turns about `axis` at `ratio` x the crank angle."""

    def __init__(self, name, pivot, **props):
        self.name, self.pivot, self.props = name, pivot, props

    def __enter__(self):
        self.g = group(self.name, self.pivot, **self.props)
        self.before = set(bpy.data.objects)
        return self.g

    def __exit__(self, *a):
        bpy.context.view_layer.update()
        for o in set(bpy.data.objects) - self.before:
            if o.parent is None or o.parent == self.g.parent:
                mw = o.matrix_world.copy()
                o.parent = self.g
                o.matrix_parent_inverse = self.g.matrix_world.inverted()
                o.matrix_world = mw


def sensor(ob, cid):
    """Tag an object as (part of) the sensor / actuator on circuit cid; the multimeter hides it while it draws its own."""
    ob["sensor"] = cid
    return ob


def mk(bm, name, surf, sub=None, ex=None, p=(0, 0, 0), smooth=True, angle=40):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = p
    coll().objects.link(ob)
    if STATE["group"] is not None:
        ob.parent = STATE["group"]
    ob["comp"] = STATE["comp"]
    ob["surf"] = surf
    if sub:
        ob["sub"] = sub
    if ex is not None:
        ob["ex"] = list(ex)
    if smooth:
        smooth_by_angle(ob, angle)
    return ob


def smooth_by_angle(ob, angle=40):
    me = ob.data
    for p in me.polygons:
        p.use_smooth = True
    # mark sharp edges above the angle so the exporter splits normals there
    bm = bmesh.new()
    bm.from_mesh(me)
    lim = math.radians(angle)
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = e.calc_face_angle(0) < lim
        else:
            e.smooth = True
    bm.to_mesh(me)
    bm.free()
    try:
        me.set_sharp_from_angle(angle=lim)
    except Exception:
        pass


AX = {
    "x": Matrix.Rotation(math.radians(90), 4, "Y"),  # local z -> +x
    "y": Matrix.Rotation(math.radians(-90), 4, "X"),  # local z -> +y
    "z": Matrix.Identity(4),
}


def _orient(bm, axis):
    if axis != "z":
        bmesh.ops.transform(bm, matrix=AX[axis], verts=bm.verts)


def _bevel_all(bm, r, seg=2):
    if r <= 0:
        return
    bmesh.ops.bevel(bm, geom=list(bm.edges) + list(bm.verts), offset=r, segments=seg, affect="EDGES", profile=0.5, clamp_overlap=True)


# ------------------------------------------------------------------ primitives
def box(s, p, surf, sub=None, ex=None, r=0.0, seg=2, rot=None, name="box"):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(s), verts=bm.verts)
    _bevel_all(bm, min(r, min(s) / 2 - 1e-4), seg)
    if rot:
        bmesh.ops.rotate(bm, matrix=rot_matrix(rot), verts=bm.verts, cent=(0, 0, 0))
    return mk(bm, name, surf, sub, ex, p)


def rot_matrix(rot):
    """rot = (rx, ry, rz) radians applied X then Y then Z (three.js 'XYZ' order)."""
    rx, ry, rz = rot
    return Matrix.Rotation(rz, 3, "Z") @ Matrix.Rotation(ry, 3, "Y") @ Matrix.Rotation(rx, 3, "X")


def cyl(r, length, p, axis, surf, sub=None, ex=None, seg=28, r2=None, cap=True, bevel=0.0, name="cyl"):
    """Cylinder centered on p. r is the radius at -axis end, r2 at +axis end (three.js CylinderGeometry has them the other way)."""
    bm = bmesh.new()
    r2 = r if r2 is None else r2
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r, radius2=r2, depth=length)
    if bevel > 0 and cap:
        rim = [e for e in bm.edges if all(abs(abs(v.co.z) - length / 2) < 1e-6 for v in e.verts) and len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.5]
        bmesh.ops.bevel(bm, geom=rim, offset=min(bevel, length / 2 - 1e-4), segments=2, affect="EDGES", profile=0.5, clamp_overlap=True)
    _orient(bm, axis)
    return mk(bm, name, surf, sub, ex, p, angle=50 if seg > 8 else 30)


def lathe(pts, p, surf, sub=None, ex=None, axis="y", seg=40, name="lathe", rot=None):
    """Turned part. pts = [(radius, height)], revolved about the axis. Points on the axis are welded."""
    bm = bmesh.new()
    prof = [bm.verts.new((max(r, 0.0), 0, h)) for r, h in pts]
    edges = [bm.edges.new((prof[i], prof[i + 1])) for i in range(len(prof) - 1)]
    bmesh.ops.spin(bm, geom=prof + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.radians(360), steps=seg, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _orient(bm, axis)
    if rot:
        bmesh.ops.rotate(bm, matrix=rot_matrix(rot), verts=bm.verts, cent=(0, 0, 0))
    return mk(bm, name, surf, sub, ex, p, angle=35)


def torus(R, r, p, axis, surf, sub=None, ex=None, arc=math.tau, seg=40, rseg=10, name="torus", rot0=0.0):
    """Torus in the plane normal to axis."""
    bm = bmesh.new()
    closed = arc >= math.tau - 1e-6
    n = seg if closed else seg + 1
    rings = []
    for i in range(n):
        a = rot0 + arc * i / seg
        c, s = math.cos(a), math.sin(a)
        ring = []
        for j in range(rseg):
            b = math.tau * j / rseg
            rr = R + r * math.cos(b)
            ring.append(bm.verts.new((rr * c, rr * s, r * math.sin(b))))
        rings.append(ring)
    for i in range(n if closed else n - 1):
        a, b = rings[i], rings[(i + 1) % n]
        for j in range(rseg):
            bm.faces.new((a[j], b[j], b[(j + 1) % rseg], a[(j + 1) % rseg]))
    if not closed:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _orient(bm, axis)
    return mk(bm, name, surf, sub, ex, p, angle=60)


def catmull(pts, n):
    P = [Vector(q) for q in pts]
    if len(P) == 2:
        return [P[0].lerp(P[1], i / (n - 1)) for i in range(n)]
    out = []
    segs = len(P) - 1
    for i in range(n):
        t = i / (n - 1) * segs
        k = min(int(t), segs - 1)
        u = t - k
        p0 = P[k - 1] if k > 0 else P[0] * 2 - P[1]
        p1, p2 = P[k], P[k + 1]
        p3 = P[k + 2] if k + 2 < len(P) else P[-1] * 2 - P[-2]
        u2, u3 = u * u, u * u * u
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3))
    return out


def sweep(path, radius_fn, surf, sub=None, ex=None, rseg=12, cap=True, closed=False, name="tube", profile=None):
    """Sweep a circle (or custom 2D profile [(x,y)]) along a polyline path with parallel-transport frames."""
    bm = bmesh.new()
    n = len(path)
    tangents = []
    for i in range(n):
        if closed:
            t = path[(i + 1) % n] - path[i - 1]
        else:
            t = path[min(i + 1, n - 1)] - path[max(i - 1, 0)]
        tangents.append(t.normalized())
    up = Vector((0, 1, 0)) if abs(tangents[0].y) < 0.9 else Vector((1, 0, 0))
    nrm = tangents[0].cross(up).normalized()
    rings = []
    prof = profile or [(math.cos(math.tau * j / rseg), math.sin(math.tau * j / rseg)) for j in range(rseg)]
    m = len(prof)
    for i in range(n):
        if i > 0:
            axis = tangents[i - 1].cross(tangents[i])
            if axis.length > 1e-8:
                ang = tangents[i - 1].angle(tangents[i])
                nrm = (Matrix.Rotation(ang, 3, axis.normalized()) @ nrm).normalized()
        bi = tangents[i].cross(nrm).normalized()
        r = radius_fn(i / (n - 1)) if callable(radius_fn) else radius_fn
        rings.append([bm.verts.new(path[i] + (nrm * x + bi * y) * r) for x, y in prof])
    for i in range(n if closed else n - 1):
        a, b = rings[i], rings[(i + 1) % n]
        for j in range(m):
            bm.faces.new((a[j], a[(j + 1) % m], b[(j + 1) % m], b[j]))
    if cap and not closed:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mk(bm, name, surf, sub, ex, (0, 0, 0), angle=70)


def tube(pts, r, surf, sub=None, ex=None, rseg=12, n=None, name="tube", cap=True):
    n = n or max(20, len(pts) * 14)
    return sweep(catmull(pts, n), r, surf, sub, ex, rseg=rseg, name=name, cap=cap)


def helix(r, y0, y1, turns, wire, p, surf, sub=None, ex=None, name="spring"):
    pts = []
    k = int(turns * 10)
    for i in range(k + 1):
        a = i / 10 * math.tau
        # closed, ground ends: the first and last turn are flat
        t = i / k
        pts.append(Vector((math.cos(a) * r, y0 + (y1 - y0) * t, math.sin(a) * r)))
    ob = sweep(pts, wire, surf, sub, ex, rseg=5, name=name)
    ob.location = p
    return ob


def shape_extrude(outline, holes, depth, surf, sub=None, ex=None, p=(0, 0, 0), plane="xz", bevel=0.0, name="plate", res=12):
    """Flat outline [(u,v)] with circular holes [(u,v,r)] or polygon holes [[(u,v)...]], extruded by depth.
    plane 'xz': u=x, v=z, extruded +y from 0.  plane 'zy': u=z, v=y, extruded along x centered."""
    cu = bpy.data.curves.new(name + "_c", "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.resolution_u = res

    def add_poly(pts):
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for i, (u, v) in enumerate(pts):
            sp.points[i].co = (u, v, 0, 1)
        sp.use_cyclic_u = True

    add_poly(outline)
    for h in holes:
        if len(h) == 3 and not isinstance(h[0], (tuple, list)):
            u, v, r = h
            nseg = max(16, int(r * 900))
            add_poly([(u + r * math.cos(math.tau * i / nseg), v + r * math.sin(math.tau * i / nseg)) for i in range(nseg)])
        else:
            add_poly(h)
    cu.extrude = depth / 2
    if bevel > 0:
        cu.bevel_depth = bevel
        cu.bevel_resolution = 1
        cu.offset = -bevel
    tmp = bpy.data.objects.new(name + "_t", cu)
    coll().objects.link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    # curve space: (u, v, w) with w in [-d/2, d/2]
    if plane == "xz":
        # u -> x, v -> z, w -> y (0..depth)
        M = Matrix(((1, 0, 0, 0), (0, 0, 1, depth / 2), (0, 1, 0, 0), (0, 0, 0, 1)))
    elif plane == "zy":
        # u -> z, v -> y, w -> x
        M = Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1)))
    elif plane == "xy":
        M = Matrix.Identity(4)
    else:
        raise ValueError(plane)
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mk(bm, name, surf, sub, ex, p, angle=35)


def circle_pts(cx, cy, r, n=32, a0=0.0, a1=math.tau, ccw=True):
    out = []
    for i in range(n + 1 if a1 - a0 < math.tau - 1e-6 else n):
        a = a0 + (a1 - a0) * i / n
        out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out


def gear(r, w, teeth, p, surf, sub=None, ex=None, bore=0.0, axis="x", name="gear", helical=0.0):
    """Spur gear with trapezoid (involute-ish) teeth, width w along axis."""
    pts = []
    ra, rr = r, r - 2.25 * (r * 2 / teeth) * 0.9  # addendum / root
    rr = max(rr, r * 0.8)
    for i in range(teeth):
        a = math.tau * i / teeth
        da = math.tau / teeth
        for f, rad in ((0.0, rr), (0.18, rr), (0.32, ra), (0.5, ra), (0.64, rr)):
            pts.append((rad * math.cos(a + f * da), rad * math.sin(a + f * da)))
    holes = [(0, 0, bore)] if bore > 0 else []
    ob = shape_extrude(pts, holes, w, surf, sub, ex, (0, 0, 0), plane="xy", name=name)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    _orient(bm, axis)
    bm.to_mesh(ob.data)
    bm.free()
    ob.location = p
    smooth_by_angle(ob, 30)
    return ob


# ------------------------------------------------------------------ fasteners
DIRS = {"x": Vector((1, 0, 0)), "-x": Vector((-1, 0, 0)), "y": Vector((0, 1, 0)), "-y": Vector((0, -1, 0)), "z": Vector((0, 0, 1)), "-z": Vector((0, 0, -1))}
_BOLT_CACHE = {}


def _bolt_bm(r, kind):
    bm = bmesh.new()
    if kind == "hex":
        # flanged hex head: washer face + chamfered hex
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r * 1.45, radius2=r * 1.45, depth=r * 0.22, matrix=Matrix.Translation((0, 0, -r * 0.3)))
        geo = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r * 1.08, radius2=r * 1.0, depth=r * 0.62, matrix=Matrix.Translation((0, 0, r * 0.12)))
    elif kind == "12pt":
        bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=r * 1.5, radius2=r * 1.5, depth=r * 0.25, matrix=Matrix.Translation((0, 0, -r * 0.3)))
        # 12-point: star outline extruded
        star = []
        for i in range(24):
            a = math.tau * i / 24
            rad = r * (1.02 if i % 2 == 0 else 0.86)
            star.append(bm.verts.new((rad * math.cos(a), rad * math.sin(a), -r * 0.18)))
        f = bm.faces.new(star)
        ext = bmesh.ops.extrude_face_region(bm, geom=[f])
        top = [v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, vec=(0, 0, r * 0.62), verts=top)
    elif kind == "nut":
        geo = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r, depth=r * 0.8)
        bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r * 0.48, radius2=r * 0.48, depth=r * 1.3, matrix=Matrix.Translation((0, 0, r * 0.1)))
    elif kind == "stud":
        bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=r * 0.5, radius2=r * 0.5, depth=r * 2.4, matrix=Matrix.Translation((0, 0, r * 0.4)))
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r, depth=r * 0.8, matrix=Matrix.Translation((0, 0, -r * 0.1)))
    elif kind == "socket":
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r * 0.95, radius2=r * 0.9, depth=r * 0.9)
    elif kind == "plug":
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r, radius2=r, depth=r * 0.2)
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r * 0.55, radius2=r * 0.55, depth=r * 0.6, matrix=Matrix.Translation((0, 0, r * 0.35)))
    return bm


def bolt(p, d, r, sub=None, ex=None, surf="bolt", kind="hex"):
    """Fastener head centered at p, pointing out along d."""
    bm = _bolt_bm(r, kind)
    z = Vector((0, 0, 1))
    q = z.rotation_difference(DIRS[d])
    bmesh.ops.transform(bm, matrix=q.to_matrix().to_4x4(), verts=bm.verts)
    return mk(bm, "bolt", surf, sub, ex, p, angle=30)


def bolt_row(a, b, n, d, r, sub=None, ex=None, surf="bolt", kind="hex"):
    out = []
    for k in range(n):
        t = 0.5 if n == 1 else k / (n - 1)
        out.append(bolt(tuple(a[i] + (b[i] - a[i]) * t for i in range(3)), d, r, sub, ex, surf, kind))
    return out


def bolt_circle_x(x, cy, cz, rad, n, d, r, sub=None, ex=None, surf="bolt", a0=0.0, kind="hex"):
    for k in range(n):
        a = a0 + math.tau * k / n
        bolt((x, cy + math.cos(a) * rad, cz + math.sin(a) * rad), d, r, sub, ex, surf, kind)


def hose_clamp(r, p, axis, sub=None, ex=None):
    torus(r + 0.001, 0.0016, p, axis, "steel_bright", sub, ex, rseg=4, seg=32)
    # worm housing
    off = {"x": (0, r + 0.004, 0), "y": (0, 0, r + 0.004), "z": (0, r + 0.004, 0)}[axis]
    box((0.012, 0.006, 0.01) if axis != "x" else (0.01, 0.006, 0.012), tuple(p[i] + off[i] for i in range(3)), "steel_bright", sub, ex, r=0.001)


def vband(r, p, axis, sub=None, ex=None):
    torus(r, 0.005, p, axis, "stainless", sub, ex, rseg=6, seg=40)
    off = {"x": (0, r + 0.008, 0), "y": (0, 0, r + 0.008), "z": (0, r + 0.008, 0)}[axis]
    q = tuple(p[i] + off[i] for i in range(3))
    box((0.02, 0.01, 0.014), q, "stainless", sub, ex, r=0.002)
    bolt(tuple(q[i] + (0.0, 0.0, 0.012)[i] for i in range(3)), "z", 0.004, sub, ex, kind="nut")


# ------------------------------------------------------------------ castings
def join(objs, name):
    objs = [o for o in objs if o is not None]
    if not objs:
        return None
    for o in objs:
        o.select_set(False)
    ctx = bpy.context
    with ctx.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
        bpy.ops.object.join()
    objs[0].name = name
    return objs[0]


def cast(objs, name, surf, sub=None, ex=None, voxel=0.004, smooth=6, ratio=None, target=None, adapt=0.0, cuts=None, machined=None):
    """Union a set of overlapping solids into one casting: voxel remesh (fillets every join like a real casting),
    relax, then decimate to a web-friendly size."""
    ob = join(objs, name)
    # world-space transforms must be baked in before remeshing
    ob.data.transform(ob.matrix_basis)
    ob.matrix_basis = Matrix.Identity(4)
    m = ob.modifiers.new("remesh", "REMESH")
    m.mode = "VOXEL"
    m.voxel_size = voxel
    m.adaptivity = adapt
    m.use_smooth_shade = True
    if smooth:
        s = ob.modifiers.new("smooth", "CORRECTIVE_SMOOTH")
        s.iterations = smooth
        s.smooth_type = "SIMPLE"
        s.use_only_smooth = True
        s.factor = 0.5
    apply_mods(ob)
    if cuts:
        boolean(ob, cuts)
    if machined:
        mark_faces(ob, machined, "machined")
    # decimation is deferred (decimate()) so later booleans cut the clean remeshed surface
    if target:
        ob["_target"] = target
    elif ratio:
        ob["_ratio"] = ratio
    ob["surf"] = surf
    if sub:
        ob["sub"] = sub
    if ex is not None:
        ob["ex"] = list(ex)
    smooth_by_angle(ob, 50)
    return ob


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    bpy.data.meshes.remove(old)


def boolean(target, cutters, op="DIFFERENCE", keep=False):
    """Machine features into a casting (bores, port faces). Cutter faces keep their own surface via a face attribute."""
    cutters = [c for c in cutters if c is not None]
    if not cutters:
        return target
    cut = join(cutters, "cutter") if len(cutters) > 1 else cutters[0]
    m = target.modifiers.new("bool", "BOOLEAN")
    m.operation = op
    m.solver = "EXACT"
    m.use_self = True
    m.use_hole_tolerant = True
    m.object = cut
    cut.hide_set(True)
    apply_mods(target)
    if not keep:
        bpy.data.objects.remove(cut)
    smooth_by_angle(target, 50)
    return target


def mark_faces(ob, fn, surf):
    """Give faces whose center satisfies fn(center, normal) a different surface (e.g. machined gasket faces)."""
    me = ob.data
    attr = me.attributes.get("surf2") or me.attributes.new("surf2", "INT", "FACE")
    code = SURF_CODES.setdefault(surf, len(SURF_CODES) + 1)
    for p in me.polygons:
        c = ob.matrix_world @ p.center
        if fn(c, p.normal):
            attr.data[p.index].value = code


SURF_CODES = {}


def decimate(ob):
    """Reduce a remeshed casting to its triangle budget (after any machining cuts)."""
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    r = ob.get("_ratio")
    if ob.get("_target"):
        r = min(1.0, ob["_target"] / max(1, tris))
    for k in ("_ratio", "_target"):
        if k in ob:
            del ob[k]
    if r and r < 1.0:
        d = ob.modifiers.new("dec", "DECIMATE")
        d.ratio = r
        d.use_collapse_triangulate = True
        apply_mods(ob)
        smooth_by_angle(ob, 50)
