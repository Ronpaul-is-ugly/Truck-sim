"""Procedural surface shaders, baked per component into one texture set (base color, metal/rough, normal).

Every surface gets the same layered graph: base finish -> color variation -> paint chips on edges (painted parts) ->
heat oxide / heat tint (exhaust side, driven by the object's "heat" property) -> oily grime in crevices and drip
streaks -> soot (exhaust joints and hot parts). Cycles evaluates ambient occlusion and the bevel-normal edge mask
while baking, so wear lands where it does on a real engine: edges, corners, around fasteners and joints.
"""
import bpy

# name: (base sRGB, metallic, roughness, kind, grime, grain)
SURF = {
    "paint": ((0.2, 0.21, 0.225), 0.0, 0.5, "paint", 1.0, 0.5),
    "paint_black": ((0.05, 0.05, 0.055), 0.0, 0.45, "paint", 0.7, 0.3),
    "machined": ((0.56, 0.57, 0.58), 1.0, 0.32, "metal", 0.5, 0.05),
    "iron": ((0.36, 0.36, 0.37), 0.85, 0.62, "cast", 1.0, 1.0),
    "iron_machined": ((0.5, 0.5, 0.51), 0.95, 0.38, "metal", 0.7, 0.1),
    "exh_iron": ((0.27, 0.25, 0.24), 0.55, 0.78, "exhaust", 0.6, 1.0),
    "alu": ((0.66, 0.66, 0.67), 0.9, 0.5, "cast", 1.0, 0.7),
    "alu_cast": ((0.62, 0.62, 0.63), 0.9, 0.55, "cast", 1.0, 0.9),
    "ecm_alu": ((0.55, 0.56, 0.58), 0.85, 0.45, "cast", 0.6, 0.4),
    "steel": ((0.62, 0.63, 0.64), 1.0, 0.32, "metal", 0.6, 0.1),
    "steel_bright": ((0.72, 0.73, 0.74), 1.0, 0.28, "metal", 0.5, 0.05),
    "journal": ((0.75, 0.76, 0.77), 1.0, 0.14, "metal", 0.15, 0.0),
    "forged": ((0.33, 0.33, 0.34), 0.85, 0.5, "cast", 0.6, 0.6),
    "gear": ((0.45, 0.45, 0.46), 0.95, 0.35, "metal", 0.4, 0.1),
    "stainless": ((0.6, 0.6, 0.6), 1.0, 0.32, "stainless", 0.4, 0.1),
    "hp_line": ((0.6, 0.6, 0.61), 1.0, 0.3, "metal", 0.4, 0.0),
    "bolt": ((0.38, 0.38, 0.39), 0.9, 0.45, "metal", 0.8, 0.1),
    "bolt_hot": ((0.28, 0.22, 0.18), 0.6, 0.7, "exhaust", 0.5, 0.4),
    "stud": ((0.42, 0.36, 0.3), 0.8, 0.55, "exhaust", 0.5, 0.2),
    "plastic": ((0.035, 0.035, 0.038), 0.0, 0.55, "plastic", 0.5, 0.1),
    "loom": ((0.03, 0.03, 0.032), 0.0, 0.6, "plastic", 0.4, 0.1),
    "rubber": ((0.025, 0.025, 0.025), 0.0, 0.8, "plastic", 0.4, 0.2),
    "tape": ((0.02, 0.02, 0.022), 0.0, 0.3, "plastic", 0.3, 0.0),
    "conn_gray": ((0.42, 0.43, 0.44), 0.0, 0.5, "plastic", 0.5, 0.05),
    "conn_orange": ((0.85, 0.38, 0.06), 0.0, 0.45, "plastic", 0.4, 0.0),
    "wire_red": ((0.6, 0.06, 0.05), 0.0, 0.45, "plastic", 0.3, 0.0),
    "wire_org": ((0.85, 0.45, 0.06), 0.0, 0.45, "plastic", 0.3, 0.0),
    "wire_gry": ((0.45, 0.46, 0.47), 0.0, 0.45, "plastic", 0.3, 0.0),
    "heat_sleeve": ((0.62, 0.6, 0.55), 0.6, 0.55, "stainless", 0.6, 0.6),
    "hose": ((0.03, 0.03, 0.032), 0.0, 0.7, "plastic", 0.5, 0.15),
    "hose_sil": ((0.05, 0.12, 0.25), 0.0, 0.6, "plastic", 0.4, 0.1),
    "copper": ((0.72, 0.42, 0.25), 1.0, 0.35, "metal", 0.4, 0.0),
    "winding": ((0.62, 0.3, 0.12), 1.0, 0.28, "metal", 0.15, 0.0),  # enamelled copper magnet wire
    "lamination": ((0.3, 0.31, 0.33), 0.9, 0.42, "metal", 0.3, 0.2),  # stacked electrical steel
    "brush": ((0.06, 0.06, 0.065), 0.3, 0.7, "plastic", 0.1, 0.3),  # carbon brushes
    "magnet": ((0.12, 0.12, 0.13), 0.6, 0.5, "metal", 0.2, 0.1),
    "pcb": ((0.06, 0.22, 0.1), 0.0, 0.5, "plastic", 0.2, 0.0),
    "reed": ((0.5, 0.5, 0.52), 1.0, 0.25, "metal", 0.3, 0.0),
    "brass": ((0.7, 0.58, 0.3), 1.0, 0.35, "metal", 0.5, 0.0),
    "bearing": ((0.68, 0.6, 0.45), 1.0, 0.3, "metal", 0.2, 0.0),
    "gasket": ((0.45, 0.46, 0.48), 0.8, 0.5, "metal", 0.5, 0.2),
    "liner": ((0.58, 0.58, 0.59), 1.0, 0.22, "metal", 0.2, 0.0),
    "piston": ((0.5, 0.5, 0.52), 0.95, 0.35, "metal", 0.3, 0.0),
    "piston_dark": ((0.32, 0.32, 0.34), 0.9, 0.4, "metal", 0.3, 0.0),
    "ring": ((0.5, 0.5, 0.52), 1.0, 0.3, "metal", 0.2, 0.0),
    "ring_dark": ((0.2, 0.2, 0.21), 0.9, 0.4, "metal", 0.2, 0.0),
    "spring": ((0.12, 0.13, 0.15), 0.6, 0.4, "metal", 0.3, 0.0),
    "valve_i": ((0.62, 0.62, 0.63), 1.0, 0.25, "metal", 0.2, 0.0),
    "valve_e": ((0.45, 0.42, 0.4), 0.9, 0.35, "metal", 0.3, 0.0),
    "injector": ((0.6, 0.6, 0.61), 1.0, 0.25, "metal", 0.3, 0.0),
    "carbon": ((0.03, 0.025, 0.02), 0.0, 0.9, "plastic", 0.0, 0.6),
    "turbine_wheel": ((0.42, 0.36, 0.32), 0.9, 0.45, "exhaust", 0.2, 0.2),
    "comp_wheel": ((0.75, 0.75, 0.76), 1.0, 0.2, "metal", 0.1, 0.0),
    "yellow": ((0.85, 0.62, 0.05), 0.0, 0.4, "plastic", 0.6, 0.0),
    "filter": ((0.1, 0.18, 0.32), 0.3, 0.38, "paint", 0.7, 0.0),
    "filter_tan": ((0.6, 0.55, 0.42), 0.3, 0.42, "paint", 0.7, 0.0),
    "bowl": ((0.55, 0.5, 0.38), 0.0, 0.15, "plastic", 0.4, 0.0),
    "label": ((0.78, 0.78, 0.74), 0.0, 0.5, "plastic", 0.4, 0.0),
    "plate": ((0.62, 0.62, 0.6), 0.9, 0.35, "metal", 0.4, 0.0),
    "screen": ((0.45, 0.45, 0.46), 0.9, 0.5, "metal", 0.5, 0.0),
    "heater": ((0.3, 0.3, 0.32), 0.8, 0.5, "cast", 0.6, 0.3),
    "braid": ((0.55, 0.55, 0.56), 1.0, 0.45, "stainless", 0.4, 0.8),
    "friction_face": ((0.6, 0.6, 0.61), 1.0, 0.2, "metal", 0.3, 0.0),
    "hole": ((0.02, 0.02, 0.02), 0.2, 0.8, "plastic", 0.0, 0.0),
    "port": ((0.03, 0.025, 0.02), 0.2, 0.8, "plastic", 0.0, 0.0),
}


def lin(c):
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


class G:
    """Tiny node-graph builder."""

    def __init__(self, mat):
        self.nt = mat.node_tree
        self.n = self.nt.nodes
        self.l = self.nt.links
        self.x = 0

    def node(self, t, **kw):
        nd = self.n.new(t)
        self.x += 1
        nd.location = (self.x * 40, -self.x * 10)
        for k, v in kw.items():
            if k.startswith("i_"):
                nd.inputs[int(k[2:])].default_value = v
            else:
                setattr(nd, k, v)
        return nd

    def link(self, a, b):
        self.l.new(a, b)

    def math(self, op, a, b=None, clamp=False):
        nd = self.node("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                nd.inputs[i].default_value = v
            else:
                self.link(v, nd.inputs[i])
        return nd.outputs[0]

    def mix(self, fac, a, b, blend="MIX"):
        nd = self.node("ShaderNodeMix", data_type="RGBA", blend_type=blend)
        for sock, v in ((nd.inputs[0], fac), (nd.inputs[6], a), (nd.inputs[7], b)):
            if isinstance(v, (int, float)):
                sock.default_value = v
            elif isinstance(v, tuple):
                sock.default_value = v
            else:
                self.link(v, sock)
        return nd.outputs[2]

    def fmix(self, fac, a, b):
        nd = self.node("ShaderNodeMix", data_type="FLOAT")
        for sock, v in ((nd.inputs[0], fac), (nd.inputs[2], a), (nd.inputs[3], b)):
            if isinstance(v, (int, float)):
                sock.default_value = v
            else:
                self.link(v, sock)
        return nd.outputs[0]

    def noise(self, vec, scale, detail=4.0, rough=0.55, out=0):
        nd = self.node("ShaderNodeTexNoise", i_2=scale, i_3=detail, i_4=rough)
        self.link(vec, nd.inputs[0])
        return nd.outputs[out]

    def ramp(self, fac, stops):
        nd = self.node("ShaderNodeValToRGB")
        cr = nd.color_ramp
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for el, (p, c) in zip(cr.elements, stops):
            el.position = p
            el.color = c if len(c) == 4 else lin(c)
        self.link(fac, nd.inputs[0])
        return nd.outputs[0]

    def smooth(self, v, lo, hi):
        nd = self.node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", i_1=lo, i_2=hi, i_3=0.0, i_4=1.0)
        self.link(v, nd.inputs[0])
        return nd.outputs[0]

    def attr(self, name):
        nd = self.node("ShaderNodeAttribute", attribute_type="OBJECT", attribute_name=name)
        return nd.outputs[2]  # Fac


def make_surface(name):
    base, metal, rough, kind, grime, grain = SURF[name]
    mat = bpy.data.materials.new("S_" + name)
    mat.use_nodes = True
    g = G(mat)
    for nd in list(g.n):
        g.n.remove(nd)
    out = g.node("ShaderNodeOutputMaterial")
    geo = g.node("ShaderNodeNewGeometry")
    pos = geo.outputs["Position"]
    # world-space detail coordinates (the castings are sand-cast at real scale)
    ao_n = g.node("ShaderNodeAmbientOcclusion", samples=10, only_local=False, i_1=0.035)
    ao = ao_n.outputs["AO"]
    bev = g.node("ShaderNodeBevel", samples=4, i_0=0.0025)
    dot = g.node("ShaderNodeVectorMath", operation="DOT_PRODUCT")
    g.link(bev.outputs[0], dot.inputs[0])
    g.link(geo.outputs["Normal"], dot.inputs[1])
    edge = g.smooth(g.math("SUBTRACT", 1.0, dot.outputs["Value"]), 0.01, 0.12)  # 0 flat .. 1 on an edge

    big = g.noise(pos, 4.0, 3.0, 0.5)
    mid = g.noise(pos, 22.0, 5.0, 0.6)
    fine = g.noise(pos, 140.0, 2.0, 0.5)
    pits = g.noise(pos, 420.0, 1.0, 0.5)

    # base color with low-frequency variation
    var = g.math("ADD", 0.85, g.math("MULTIPLY", big, 0.3))
    var2 = g.math("ADD", 0.93, g.math("MULTIPLY", mid, 0.14))
    tint = g.math("MULTIPLY", var, var2)
    col = g.mix(0.0, lin(base), (1, 1, 1, 1), "MIX")
    mul = g.node("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY", i_0=1.0)
    g.link(col, mul.inputs[6])
    comb = g.node("ShaderNodeCombineColor")
    for i in range(3):
        g.link(tint, comb.inputs[i])
    g.link(comb.outputs[0], mul.inputs[7])
    col = mul.outputs[2]
    r = g.math("ADD", rough, g.math("MULTIPLY", g.math("SUBTRACT", mid, 0.5), 0.15))
    m = metal
    m_sock = None
    height = g.math("MULTIPLY", g.math("ADD", g.math("MULTIPLY", fine, 0.6), g.math("MULTIPLY", pits, 0.4)), grain)

    if kind == "paint":
        # paint chips on the edges, showing bare iron, a little surface rust in the worst of them
        chip = g.smooth(g.math("ADD", g.math("MULTIPLY", edge, 0.9), g.math("MULTIPLY", g.math("SUBTRACT", mid, 0.5), 1.6)), 0.62, 0.72)
        bare = g.mix(g.smooth(fine, 0.55, 0.7), lin((0.3, 0.3, 0.31)), lin((0.35, 0.2, 0.11)))
        col = g.mix(chip, col, bare)
        r = g.fmix(chip, r, 0.55)
        m_sock = g.fmix(chip, metal, 0.7)
        height = g.math("ADD", height, g.math("MULTIPLY", chip, -0.6))
    if kind == "cast":
        # raw castings: lighter worn edges, darker mill scale in the pits
        col = g.mix(g.math("MULTIPLY", edge, 0.5), col, g.mix(1.0, col, (1.35, 1.35, 1.35, 1), "MULTIPLY"))
        col = g.mix(g.math("MULTIPLY", g.smooth(pits, 0.55, 0.75), 0.5), col, g.mix(1.0, col, (0.55, 0.55, 0.55, 1), "MULTIPLY"))
    if kind == "metal":
        col = g.mix(g.math("MULTIPLY", edge, 0.35), col, g.mix(1.0, col, (1.25, 1.25, 1.25, 1), "MULTIPLY"))

    heat = g.attr("heat")
    # optional heat gradient along x (EGR cooler: hot inlet at the rear, cooler outlet at the front)
    hx, hk = g.attr("hotX"), g.attr("hotK")
    sep = g.node("ShaderNodeSeparateXYZ")
    g.link(pos, sep.inputs[0])
    dist = g.math("ABSOLUTE", g.math("SUBTRACT", sep.outputs[0], hx))
    grad = g.math("SUBTRACT", 1.0, g.math("MULTIPLY", dist, hk), clamp=True)
    heat = g.math("MULTIPLY", heat, grad)
    hn = g.math("MULTIPLY", heat, g.math("ADD", 0.55, g.math("MULTIPLY", big, 0.9)), clamp=True)

    if kind == "exhaust":
        # high-silicon-moly iron after thousands of heat cycles: brown-orange oxide, grey scale, black soot
        oxide = g.ramp(g.math("ADD", g.math("MULTIPLY", mid, 0.7), g.math("MULTIPLY", hn, 0.5)),
                       [(0.25, (0.15, 0.14, 0.135)), (0.5, (0.24, 0.17, 0.125)), (0.68, (0.31, 0.19, 0.12)), (0.85, (0.2, 0.185, 0.18))])
        col = g.mix(g.math("ADD", 0.3, g.math("MULTIPLY", hn, 0.5), clamp=True), col, oxide)
        r = g.fmix(hn, r, 0.88)
        m_sock = g.fmix(g.math("ADD", 0.3, hn, clamp=True), metal, 0.25)
        height = g.math("ADD", height, g.math("MULTIPLY", g.smooth(mid, 0.5, 0.8), 0.6))
    if kind == "stainless":
        tintc = g.ramp(g.math("ADD", g.math("MULTIPLY", hn, 0.9), g.math("MULTIPLY", g.math("SUBTRACT", mid, 0.5), 0.25)),
                       [(0.0, (0.6, 0.6, 0.6)), (0.25, (0.62, 0.57, 0.47)), (0.45, (0.55, 0.44, 0.33)), (0.62, (0.42, 0.34, 0.36)),
                        (0.78, (0.33, 0.34, 0.41)), (0.9, (0.36, 0.36, 0.38)), (1.0, (0.3, 0.3, 0.31))])
        col = g.mix(g.math("MULTIPLY", heat, 1.6, clamp=True), col, tintc)
        r = g.fmix(hn, r, 0.5)

    # soot: black, dry deposits in crevices of the exhaust parts and around their joints
    soot_amt = g.math("ADD", g.attr("soot"), g.math("MULTIPLY", heat, 0.8))
    sootm = g.math("MULTIPLY", soot_amt, g.smooth(g.math("ADD", g.math("SUBTRACT", 1.0, ao), g.math("MULTIPLY", g.math("SUBTRACT", mid, 0.5), 0.6)), 0.15, 0.55), clamp=True)
    col = g.mix(sootm, col, lin((0.018, 0.017, 0.016)))
    r = g.fmix(sootm, r, 0.92)
    if m_sock is None:
        m_sock = g.fmix(sootm, metal, 0.0)
    else:
        m_sock = g.fmix(sootm, m_sock, 0.0)

    # oily road grime: settles in the corners, darkens and makes the surface a bit glossy; drip streaks run down
    occ = g.smooth(g.math("SUBTRACT", 1.0, ao), 0.12, 0.7)
    streak_v = g.node("ShaderNodeVectorMath", operation="MULTIPLY", i_1=(18.0, 1.5, 18.0))
    g.link(pos, streak_v.inputs[0])
    streak = g.smooth(g.noise(streak_v.outputs[0], 3.0, 4.0, 0.6), 0.6, 0.78)
    gm = g.math("MULTIPLY", g.math("ADD", g.math("MULTIPLY", occ, g.math("ADD", 0.5, big)), g.math("MULTIPLY", streak, 0.35)), grime * 0.85, clamp=True)
    col = g.mix(gm, col, lin((0.045, 0.036, 0.026)))
    r = g.fmix(gm, r, 0.38)
    m_sock = g.fmix(g.math("MULTIPLY", gm, 0.6), m_sock, 0.0)
    # dust on up-facing surfaces
    up = g.smooth(g.node("ShaderNodeSeparateXYZ").outputs[1], 0.5, 1.0)
    sepn = g.node("ShaderNodeSeparateXYZ")
    g.link(geo.outputs["Normal"], sepn.inputs[0])
    dust = g.math("MULTIPLY", g.smooth(sepn.outputs[1], 0.55, 0.95), g.math("MULTIPLY", g.smooth(mid, 0.45, 0.7), 0.25 * grime))
    col = g.mix(dust, col, lin((0.42, 0.38, 0.33)))
    r = g.fmix(dust, r, 0.85)

    # outputs
    bsdf = g.node("ShaderNodeBsdfPrincipled")
    g.link(col, bsdf.inputs["Base Color"])
    g.link(r if not isinstance(r, float) else r, bsdf.inputs["Roughness"])
    if isinstance(m_sock, float):
        bsdf.inputs["Metallic"].default_value = m_sock
    else:
        g.link(m_sock, bsdf.inputs["Metallic"])
    bump = g.node("ShaderNodeBump", i_0=0.35, i_1=0.0012)
    g.link(height, bump.inputs["Height"])
    g.link(bump.outputs[0], bsdf.inputs["Normal"])
    # emission views for baking
    e_col = g.node("ShaderNodeEmission")
    g.link(col, e_col.inputs[0])
    mr = g.node("ShaderNodeCombineColor")
    mr.inputs[0].default_value = 1.0
    g.link(r, mr.inputs[1])
    if isinstance(m_sock, float):
        mr.inputs[2].default_value = m_sock
    else:
        g.link(m_sock, mr.inputs[2])
    e_mr = g.node("ShaderNodeEmission")
    g.link(mr.outputs[0], e_mr.inputs[0])
    g.link(bsdf.outputs[0], out.inputs[0])
    img = g.node("ShaderNodeTexImage")
    img.name = "BAKE"
    g.n.active = img
    mat["e_col"] = e_col.name
    mat["e_mr"] = e_mr.name
    mat["bsdf"] = bsdf.name
    return mat


def surface(name):
    m = bpy.data.materials.get("S_" + name)
    return m or make_surface(name)


def route(mat, which):
    """Point the material output at 'col', 'mr' or 'bsdf' for the next bake."""
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    src = nt.nodes[mat["e_col"] if which == "col" else mat["e_mr"] if which == "mr" else mat["bsdf"]]
    for l in list(out.inputs[0].links):
        nt.links.remove(l)
    nt.links.new(src.outputs[0], out.inputs[0])
