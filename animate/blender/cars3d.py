"""Cars in the reference look (Dec 2026 study of two Rick's Clips shorts, "The Spike Effect" and "The Instinct That
Makes You Crash"): one smooth sculpted body shell with real wheel arches, a deep clear-coat paint that mirrors the sky
(the bright horizon line running down the flank), tinted see-through glass with the cabin and the driver inside, LED
light strips that glow, a grille, licence plates, mirrors, door seams and handles, black lower trim, alloy wheels with
brake discs, and a dark contact shadow underneath. Liveries: taxi, sheriff/police (two-tone + light bar), plain.

    car = K.sedan((0, 0, 0), color=(200, 40, 40), kind='sedan', yaw=0)       # nose toward -Y, like K.car
    K.drive(car, t0, t1, (x0, y0, 0), (x1, y1, 0))                           # moves it and spins the wheels
    K.seat(car, 'driver') → the world point where a driver Actor stands (its head shows through the glass)

kinds: 'sedan', 'suv', 'hatch', 'wagon', 'coupe', and 'seventies' (a 1970s full-size sedan in the same quality: a long
boxy body, a chrome grille and bumpers, round twin headlamps, whitewall tyres with chrome hubcaps, a bench seat and no
modern LED strips or screens); livery: None, 'taxi', 'sheriff', 'police'. For the 1930s use K.car.
Generic only: no real makes, badges or logos."""
import math

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh
from mathutils import Vector

import paint2d
import toon3d as T

WHEELS = {}  # car root name → [(wheel empty, radius)]
SEATS = {}   # car root name → {'driver': local point, 'passenger': …}

# side profiles (y from the nose at -L/2 to the tail at +L/2, top of the body in metres) and the window span
KINDS = {
    'sedan': dict(L=4.7, W=1.86, wheels=(-1.45, 1.45), r=0.34, belt=1.0, cabin=(-0.95, 1.5), bpillar=0.3,
                  top=[(-2.35, 0.6), (-2.3, 0.78), (-2.05, 0.9), (-1.4, 0.97), (-0.95, 1.0), (-0.2, 1.43), (0.75, 1.45),
                       (1.5, 1.06), (2.1, 1.03), (2.32, 0.92), (2.35, 0.7)]),
    'coupe': dict(L=4.5, W=1.88, wheels=(-1.38, 1.38), r=0.35, belt=0.96, cabin=(-0.85, 1.4), bpillar=None,
                  top=[(-2.25, 0.56), (-2.2, 0.74), (-1.9, 0.86), (-1.2, 0.92), (-0.85, 0.96), (-0.05, 1.32), (0.45, 1.33),
                       (1.4, 1.02), (2.05, 0.98), (2.22, 0.88), (2.25, 0.66)]),
    'hatch': dict(L=4.1, W=1.8, wheels=(-1.3, 1.3), r=0.33, belt=1.0, cabin=(-0.75, 1.95), bpillar=0.35,
                  top=[(-2.05, 0.6), (-2.0, 0.8), (-1.7, 0.92), (-1.15, 0.98), (-0.75, 1.02), (0.0, 1.46), (1.4, 1.45),
                       (1.85, 1.3), (2.02, 1.02), (2.05, 0.74)]),
    'wagon': dict(L=4.8, W=1.84, wheels=(-1.5, 1.5), r=0.34, belt=1.0, cabin=(-1.0, 2.25), bpillar=0.25,
                  top=[(-2.4, 0.6), (-2.35, 0.78), (-2.1, 0.9), (-1.5, 0.97), (-1.0, 1.0), (-0.25, 1.44), (1.9, 1.44),
                       (2.3, 1.32), (2.4, 1.0), (2.4, 0.72)]),
    'seventies': dict(L=5.3, W=1.96, wheels=(-1.62, 1.62), r=0.35, belt=0.95, cabin=(-0.85, 1.55), bpillar=0.35, taper=0.05, retro=True,
                      top=[(-2.65, 0.58), (-2.62, 0.84), (-2.45, 0.88), (-1.3, 0.92), (-0.85, 0.95), (-0.25, 1.36), (0.95, 1.38),
                           (1.55, 0.99), (2.45, 0.97), (2.62, 0.9), (2.65, 0.64)]),
    'suv': dict(L=4.85, W=1.96, wheels=(-1.5, 1.5), r=0.39, belt=1.12, cabin=(-1.0, 2.3), bpillar=0.3,
                top=[(-2.42, 0.72), (-2.36, 0.96), (-2.05, 1.06), (-1.5, 1.1), (-1.0, 1.13), (-0.3, 1.74), (1.95, 1.77),
                     (2.32, 1.62), (2.42, 1.2), (2.42, 0.8)]),
}


def _interp(pts, y):
    if y <= pts[0][0]:
        return pts[0][1]
    for (y0, z0), (y1, z1) in zip(pts, pts[1:]):
        if y <= y1:
            u = (y - y0) / max(1e-6, y1 - y0)
            u = u * u * (3 - 2 * u)  # smooth between the profile points
            return z0 + (z1 - z0) * u
    return pts[-1][1]


def _lin(c):
    return tuple(T.srgb(v / 255.0) for v in c) + (1.0,)


# ---------------------------------------------------------------------------------------------- materials
def car_paint(name, color, color2=None, split=0.72, rough=0.3, metal=0.25):
    """Deep clear-coat paint. color2 + split: a two-tone livery (color2 below height `split`, object space)."""
    key = 'cpaint_%s' % name
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m, nt, out = T._nodes(key)
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Specular IOR Level'].default_value = 0.55
    bs.inputs['Coat Weight'].default_value = 1.0
    bs.inputs['Coat Roughness'].default_value = 0.03
    L = nt.links
    if color2 is None:
        bs.inputs['Base Color'].default_value = _lin(color)
    else:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        sx = nt.nodes.new('ShaderNodeSeparateXYZ')
        L.new(tc.outputs['Object'], sx.inputs[0])
        cmp = nt.nodes.new('ShaderNodeMath')
        cmp.operation = 'GREATER_THAN'
        cmp.inputs[1].default_value = split
        L.new(sx.outputs['Z'], cmp.inputs[0])
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.inputs['A'].default_value = _lin(color2)
        mix.inputs['B'].default_value = _lin(color)
        L.new(cmp.outputs[0], mix.inputs['Factor'])
        L.new(mix.outputs['Result'], bs.inputs['Base Color'])
    L.new(bs.outputs[0], out.inputs[0])
    return m


def _rgb(nt, blend):
    """A colour Mix node (factor 1) that blends A and B with the given mode."""
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.blend_type = blend
    mx.inputs['Factor'].default_value = 1.0
    return mx


def car_glass(tint=(70, 86, 100)):
    """Tinted glass you can see the cabin through, with the sky and horizon reflected in it.

    The reflection is painted (an emission of the sky gradient seen along the reflected ray, stronger at
    grazing angles) and added to a Transparent pass, so no random choice between closures is made per
    sample: the glass stays clean at 6 samples and the driver behind it stays readable."""
    key = 'cglass%d%d%d' % tint
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m, nt, out = T._nodes(key)
    L = nt.links
    N = nt.nodes.new
    # how much the glass mirrors: little face-on, a lot at a grazing angle
    lw = N('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.3
    fr = N('ShaderNodeValToRGB')
    fr.color_ramp.elements[0].color = (0.1, 0.1, 0.1, 1)
    fr.color_ramp.elements[1].color = (0.9, 0.9, 0.9, 1)
    L.new(lw.outputs['Fresnel'], fr.inputs[0])
    # what it mirrors: the dark road below, a bright hazy horizon, deep blue sky above
    tc = N('ShaderNodeTexCoord')
    sep = N('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Reflection'], sep.inputs[0])
    mr = N('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -0.35
    mr.inputs['From Max'].default_value = 0.9
    L.new(sep.outputs['Z'], mr.inputs['Value'])
    sky = N('ShaderNodeValToRGB')
    el = sky.color_ramp.elements
    el[0].position, el[0].color = 0.0, (0.02, 0.022, 0.026, 1)
    el[1].position, el[1].color = 1.0, (0.16, 0.3, 0.62, 1)
    for pos, col in ((0.26, (0.05, 0.05, 0.06, 1)), (0.3, (0.62, 0.66, 0.7, 1)), (0.42, (0.5, 0.64, 0.84, 1))):
        e = el.new(pos)
        e.color = col
    L.new(mr.outputs['Result'], sky.inputs[0])
    # a soft diagonal streak, the cartoon sheen across a windscreen
    ob = N('ShaderNodeTexCoord')
    st = N('ShaderNodeMath')
    st.operation = 'SINE'
    dot = N('ShaderNodeVectorMath')
    dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = (3.2, 1.4, 4.0)
    L.new(ob.outputs['Object'], dot.inputs[0])
    L.new(dot.outputs['Value'], st.inputs[0])
    band = N('ShaderNodeMapRange')
    band.inputs['From Min'].default_value = 0.82
    band.inputs['From Max'].default_value = 1.0
    band.inputs['To Max'].default_value = 0.35
    L.new(st.outputs[0], band.inputs['Value'])
    add = _rgb(nt, 'ADD')
    L.new(sky.outputs['Color'], add.inputs['A'])
    L.new(band.outputs['Result'], add.inputs['B'])
    refl = _rgb(nt, 'MULTIPLY')
    L.new(add.outputs['Result'], refl.inputs['A'])
    L.new(fr.outputs['Color'], refl.inputs['B'])
    em = N('ShaderNodeEmission')
    L.new(refl.outputs['Result'], em.inputs['Color'])
    # what lets the cabin through: the tint, less where the glass mirrors
    inv = N('ShaderNodeInvert')
    L.new(fr.outputs['Color'], inv.inputs['Color'])
    tcol = _rgb(nt, 'MULTIPLY')
    tcol.inputs['A'].default_value = _lin(tuple(min(255, v * 2.6) for v in tint))
    L.new(inv.outputs['Color'], tcol.inputs['B'])
    tr = N('ShaderNodeBsdfTransparent')
    L.new(tcol.outputs['Result'], tr.inputs['Color'])
    both = N('ShaderNodeAddShader')
    L.new(em.outputs[0], both.inputs[0])
    L.new(tr.outputs[0], both.inputs[1])
    L.new(both.outputs[0], out.inputs[0])
    try:
        m.blend_method = 'BLEND'
    except (AttributeError, TypeError):
        pass
    return m


def chrome():
    key = 'cchrome'
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m, nt, out = T._nodes(key)
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Base Color'].default_value = (0.9, 0.9, 0.92, 1)
    bs.inputs['Metallic'].default_value = 1.0
    bs.inputs['Roughness'].default_value = 0.08
    nt.links.new(bs.outputs[0], out.inputs[0])
    return m


def _plastic(name, c, rough=0.55):
    return T.paint('cpl_' + name, c, rough=rough, spec=0.3)


# ---------------------------------------------------------------------------------------------- the body shell
def _shell(spec, mats):
    """The lofted body: rounded cross-sections along Y following the side profile, with wheel arches, a tumblehome
    greenhouse, and per-face materials (0 paint, 1 glass, 2 black trim, 3 lower plastic). Smoothed by subdivision."""
    L, W, (yf, yr), r = spec['L'], spec['W'], spec['wheels'], spec['r']
    belt0, (c0, c1), top = spec['belt'], spec['cabin'], spec['top']
    ra = r + 0.08  # arch radius

    def width(y):
        e = max(0.0, (abs(y) - (L / 2 - 0.55)) / 0.55)
        return W / 2 * (1 - spec.get('taper', 0.16) * e * e)

    def zbot(y):
        z = 0.3 if abs(y) < L / 2 - 0.25 else 0.3 + 0.08 * (abs(y) - (L / 2 - 0.25)) / 0.25
        for yw in (yf, yr):
            dy = y - yw
            if abs(dy) < ra:
                z = max(z, r + math.sqrt(ra * ra - dy * dy) * 0.97)
        return z

    def ztop(y):
        return _interp(top, y)

    def belt(y):
        return min(belt0, ztop(y) - 0.02)

    def section(y):
        w, zb, bt, tp = width(y), zbot(y), belt(y), ztop(y)
        g = max(0.0, min(1.0, (tp - bt) / 0.3))
        wr = w * (0.93 - 0.2 * g)  # the roof edge pulls in: tumblehome
        half = [(w * 0.84, zb), (w * 0.97, zb + 0.05), (w, zb + 0.3 * (bt - zb)), (w, bt - 0.05), (w * 0.985, bt), (w * 0.94, bt + 0.025)]
        for u in (0.3, 0.62, 0.9):
            half.append((w * 0.94 + (wr - w * 0.94) * u, bt + 0.025 + (tp - bt - 0.04) * (1 - (1 - u) ** 1.5)))
        half += [(wr * 0.92, tp - 0.01), (wr * 0.5, tp + 0.005)]
        ring = [(0.0, zb)] + half + [(0.0, tp + 0.012)] + [(-x, z) for (x, z) in reversed(half)]
        return ring

    N = 64
    ys = []
    for i in range(N + 1):
        u = i / N
        u = 0.5 - 0.5 * math.cos(math.pi * u)  # denser stations at the ends
        ys.append(-L / 2 + L * u)

    def shrink(ring, k, dy, y):
        zc = sum(z for _, z in ring) / len(ring)
        return [(x * k, y + dy, zc + (z - zc) * (0.5 + 0.5 * k)) for (x, z) in ring]

    def build(bm):
        secs = [[(x, y, z) for (x, z) in section(y)] for y in ys]
        f0, f1 = section(ys[0]), section(ys[-1])
        secs = [shrink(f0, 0.55, -0.07, ys[0]), shrink(f0, 0.86, -0.035, ys[0])] + secs + \
               [shrink(f1, 0.86, 0.035, ys[-1]), shrink(f1, 0.55, 0.07, ys[-1])]
        rings = [[bm.verts.new(p) for p in sec] for sec in secs]
        n = len(rings[0])
        for a, b in zip(rings, rings[1:]):
            for k in range(n):
                j = (k + 1) % n
                bm.faces.new((a[k], a[j], b[j], b[k]))
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)  # outward, so the ink outline sits outside the body
        bm.normal_update()
        bp = spec.get('bpillar')
        tmax = max(z for _, z in top)
        roof = [y for y, z in top if z >= tmax - 0.05]
        r0, r1 = min(roof), max(roof)  # the flat roof between the windscreen and the rear window
        for f in bm.faces:
            c = f.calc_center_median()
            nx, ny, nz = f.normal
            x, y, z = c
            bt, tp, w = belt(y), ztop(y), width(y)
            idx = 0
            if z < zbot(y) + 0.09 and abs(nz) < 0.9 and abs(y) < L / 2 - 0.3:
                idx = 3
            if c0 < y < c1 and z > bt + 0.035:
                side = abs(nx) > 0.5 and abs(x) > 0.55 * w
                if side and z < tp - 0.03:  # side windows, with a B pillar and the A/C pillar roots
                    idx = 2 if (bp is not None and abs(y - bp) < 0.07) or y < c0 + 0.2 or y > c1 - 0.2 else 1
                elif y < r0 - 0.05:  # the windscreen, framed by the A pillars
                    idx = 1 if abs(x) < 0.68 * w else 2
                elif y > r1 + 0.05:  # the rear window
                    idx = 1 if abs(x) < 0.62 * w else 2
                elif side:
                    idx = 2
            f.material_index = idx
    me = bpy.data.meshes.new('carbody')
    bm = bmesh.new()
    build(bm)
    bm.to_mesh(me)
    bm.free()
    for mt in mats:
        me.materials.append(mt)
    ob = bpy.data.objects.new('carbody', me)
    T._link(ob)
    sub = ob.modifiers.new('sub', 'SUBSURF')
    sub.levels = sub.render_levels = 2
    for p in me.polygons:
        p.use_smooth = True
    return ob, dict(width=width, zbot=zbot, ztop=ztop, belt=belt)


def _wheel(root, x, y, r, side, rim=(200, 202, 208), spokes=5, name='wheel', hubcap=False):
    """A wheel on its own empty (so it can spin): rounded tyre, alloy rim with spokes, a brake disc, a centre cap.
    hubcap=True: a 1970s wheel instead, a whitewall tyre with a domed chrome hubcap and its ribs."""
    w = T._link(bpy.data.objects.new(name, None), root)
    w.location = (x, y, r)
    tyre = _plastic('tyre', (24, 24, 26), 0.75)
    t = T.mesh('tyre', T._cyl(r, 0.24, 32, axis='X'), tyre, parent=w)
    bv = t.modifiers.new('bv', 'BEVEL')
    bv.width, bv.segments = 0.06, 3
    T.outline(t, 0.01)
    alloy = T.paint('calloy%d%d%d' % rim, rim, rough=0.2, spec=0.8)
    dark = T.paint('cwell', (40, 40, 44), rough=0.5)
    o = side * 0.12  # the tyre's outer sidewall; the rim sits just proud of it
    if hubcap:
        cr = chrome()
        T.mesh('whitewall', T._cyl(r * 0.84, 0.01, 32, axis='X', off=(o + side * 0.003, 0, 0)), T.paint('cwhitewall', (246, 244, 236), rough=0.5),
               parent=w)
        T.mesh('rimwell', T._cyl(r * 0.64, 0.012, 32, axis='X', off=(o + side * 0.007, 0, 0)), dark, parent=w)
        ri, ro = r * 0.58, r * 0.4  # the dome narrows outward on both sides of the car
        T.mesh('hubcap', T._cyl(ri if side > 0 else ro, 0.02, 32, axis='X', r2=ro if side > 0 else ri, off=(o + side * 0.02, 0, 0)), cr, parent=w)
        for k in range(8):
            a = k / 8 * math.tau
            T.mesh('hubrib', T._box((0.012, 0.025, r * 0.2), off=(o + side * 0.03, 0, r * 0.38)), dark, rot=(a, 0, 0), parent=w)
        T.mesh('cap', T._sphere(r * 0.14, (0.5, 1, 1), off=(o + side * 0.035, 0, 0)), cr, parent=w)
        return w
    T.mesh('rimwell', T._cyl(r * 0.7, 0.01, 32, axis='X', off=(o + side * 0.004, 0, 0)), dark, parent=w)
    T.mesh('rimlip', T._cyl(r * 0.72, 0.02, 32, axis='X', off=(o + side * 0.012, 0, 0)), alloy, parent=w)
    T.mesh('rimhole', T._cyl(r * 0.62, 0.02, 32, axis='X', off=(o + side * 0.016, 0, 0)), dark, parent=w)
    for k in range(spokes):
        a = k / spokes * math.tau
        for da in (-0.14, 0.14):
            T.mesh('spoke', T._box((0.025, 0.05, r * 0.6), off=(o + side * 0.024, 0, r * 0.31)), alloy, rot=(a + da, 0, 0), parent=w)
    T.mesh('cap', T._cyl(r * 0.17, 0.03, 16, axis='X', off=(o + side * 0.03, 0, 0)), alloy, parent=w)
    return w


def sedan(loc, color=(196, 38, 36), kind='sedan', yaw=0.0, s=1.0, livery=None, plate=None, rim=None, glass=(70, 86, 100),
          interior=True, name='car'):
    """A modern car in the reference look (see the module notes). Returns its root empty; nose toward -Y."""
    spec = KINDS[kind]
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    color2 = None
    if livery == 'taxi':
        color = (246, 196, 30)
    elif livery in ('sheriff', 'police'):
        color, color2 = (246, 246, 242), ((34, 110, 64) if livery == 'sheriff' else (24, 30, 46))
    paint = car_paint('%s%d%d%d%s' % (kind, *color, livery or ''), color, color2, split=spec['belt'] - 0.3)
    trim = _plastic('trim', (20, 20, 22), 0.35)
    lower = _plastic('lower', (34, 34, 36), 0.7)
    body, P = _shell(spec, [paint, car_glass(glass), trim, lower])
    body.parent = root
    T.outline(body, 0.014)
    L, W, (yf, yr), r = spec['L'], spec['W'], spec['wheels'], spec['r']
    retro = spec.get('retro', False)
    cr = chrome()
    wl = []
    for y in (yf, yr):
        for side in (-1, 1):
            x = side * (P['width'](y) - 0.13)
            wl.append(_wheel(root, x, y, r, side, rim or (200, 202, 208), hubcap=retro))
    WHEELS[root.name] = [(w, r) for w in wl]
    if retro:  # a 1970s face: a wide chrome grille with bars, round twin headlamps, a chrome bumper bar
        yn = -L / 2 - 0.06
        zf = P['ztop'](yn + 0.15) - 0.17
        grm = T.paint('cgrille70', (22, 22, 24), rough=0.5)
        T.outline(T.mesh('grillebox', T._box((W * 0.5, 0.06, 0.2), off=(0, yn + 0.01, zf), bevel=0.012), grm, parent=root), 0.005)
        T.mesh('grilleframe', T._box((W * 0.52, 0.04, 0.025), off=(0, yn - 0.02, zf + 0.105)), cr, parent=root)
        T.mesh('grilleframe', T._box((W * 0.52, 0.04, 0.025), off=(0, yn - 0.02, zf - 0.105)), cr, parent=root)
        for k in range(4):
            T.mesh('grillebar', T._box((W * 0.5, 0.03, 0.012), off=(0, yn - 0.03, zf - 0.06 + k * 0.04)), cr, parent=root)
        for k in range(7):
            T.mesh('grillerib', T._box((0.012, 0.03, 0.2), off=(-W * 0.21 + k * W * 0.07, yn - 0.032, zf)), cr, parent=root)
        lens = T.flat('clamp70', (255, 246, 214), 2.2)
        for sx in (-1, 1):
            for k in range(2):
                x = sx * (W * 0.3 + k * 0.19)
                T.mesh('lampbezel', T._cyl(0.085, 0.05, 24, axis='Y', off=(x, yn - 0.005, zf)), cr, parent=root)
                T.mesh('lamplens', T._sphere(0.068, (1, 0.35, 1), off=(x, yn - 0.035, zf)), lens, parent=root)
        T.outline(T.mesh('bumper', T._box((W * 1.04, 0.14, 0.13), off=(0, yn - 0.03, 0.42), bevel=0.045), cr, parent=root), 0.006)
        amber = T.flat('camber70', (255, 160, 40), 1.6)
        for sx in (-1, 1):
            T.mesh('indicator', T._box((0.16, 0.03, 0.05), off=(sx * W * 0.32, yn - 0.1, 0.42)), amber, parent=root)
        yt = L / 2 + 0.06
        zt = P['belt'](yt - 0.15) - 0.12
        red = T.flat('ctail70', (230, 30, 28), 2.4)
        for sx in (-1, 1):
            T.mesh('tailrim', T._box((0.5, 0.04, 0.2), off=(sx * W * 0.31, yt - 0.02, zt), bevel=0.01), cr, parent=root)
            T.mesh('taillamp', T._box((0.44, 0.04, 0.15), off=(sx * W * 0.31, yt + 0.0, zt), bevel=0.01), red, parent=root)
        T.mesh('trunkstrip', T._box((W * 0.3, 0.03, 0.03), off=(0, yt - 0.01, zt + 0.02)), cr, parent=root)
        T.outline(T.mesh('bumperback', T._box((W * 1.04, 0.14, 0.13), off=(0, yt + 0.03, 0.42), bevel=0.045), cr, parent=root), 0.006)
        T.mesh('exhaust', T._cyl(0.04, 0.2, 16, axis='Y', off=(0.5, yt - 0.04, 0.3)), cr, parent=root)
        pf, pb = (0, yn - 0.11, 0.42), (0, yt + 0.11, 0.42)
    else:
        # the face: a dark grille, an LED light bar across the nose, two headlamps, a lower intake
        yn = -L / 2 - 0.06  # the nose surface (the shell rounds out past -L/2)
        zf = P['ztop'](yn + 0.12) - 0.1
        led = T.flat('cled', (255, 252, 244), 4.5)
        grm = T.paint('cgrille', (18, 18, 20), tex='checker', color2=(70, 70, 74), scale=70)
        T.outline(T.mesh('grille', T._box((W * 0.46, 0.08, 0.2), off=(0, yn, zf - 0.13), bevel=0.03), grm, parent=root), 0.006)
        for sx in (-1, 1):
            T.outline(T.mesh('lamphouse', T._box((0.44, 0.08, 0.12), off=(sx * W * 0.31, yn + 0.01, zf), bevel=0.035), trim, parent=root), 0.006)
            T.mesh('lampled', T._box((0.4, 0.03, 0.028), off=(sx * W * 0.31, yn - 0.035, zf + 0.025)), led, parent=root)
        T.mesh('ledbar', T._box((W * 0.4, 0.025, 0.02), off=(0, yn - 0.03, zf + 0.06)), led, parent=root)
        T.outline(T.mesh('intake', T._box((W * 0.6, 0.06, 0.1), off=(0, yn + 0.01, 0.4), bevel=0.03), grm, parent=root), 0.005)
        # the tail: a full-width red light bar, a reverse light, twin exhausts
        yt = L / 2 + 0.06
        zt = P['belt'](yt - 0.15) - 0.06
        red = T.flat('ctail', (230, 30, 28), 2.6)
        T.mesh('tailbar', T._box((W * 0.86, 0.05, 0.06), off=(0, yt - 0.01, zt), bevel=0.015), red, parent=root)
        for sx in (-1, 1):
            T.mesh('tailcap', T._box((0.3, 0.06, 0.12), off=(sx * W * 0.36, yt - 0.02, zt), bevel=0.02), red, parent=root)
            T.mesh('exhaust', T._cyl(0.045, 0.2, 16, axis='Y', off=(sx * 0.42, yt - 0.06, 0.32)), cr, parent=root)
        pf, pb = (0, yn - 0.05, 0.55), (0, yt + 0.03, zt - 0.2)
    # licence plates (front and back)
    ptxt = plate or 'ORG %03d' % (abs(hash(name)) % 1000)
    pimg = paint2d.sign(ptxt, 520, 260, bg=(246, 246, 240), fg=(30, 40, 90), border=(30, 40, 90))
    T.picture('plate', pimg, 0.36, 0.18, loc=pf, parent=root, thick=0.008)
    T.picture('plateback', pimg, 0.36, 0.18, loc=pb, rot=(0, 0, math.pi), parent=root, thick=0.008)
    # mirrors, door handles, door seams
    ym = spec['cabin'][0] + 0.25
    for sx in (-1, 1):
        x = sx * P['width'](ym)
        bt = P['belt'](ym)
        T.mesh('mirrorarm', T._box((0.12, 0.05, 0.04), off=(x + sx * 0.06, ym, bt + 0.06)), trim, parent=root)
        T.outline(T.mesh('mirror', T._sphere(0.08, (0.9, 0.55, 0.6), off=(x + sx * 0.14, ym + 0.02, bt + 0.08)), paint, parent=root), 0.006)
        for y in (spec['cabin'][0] + 0.75, (spec.get('bpillar') or 0.3) + 0.6):
            if y < spec['cabin'][1]:
                T.mesh('handle', T._box((0.02, 0.16, 0.03), off=(P['width'](y) * sx + sx * 0.008, y, P['belt'](y) - 0.1), bevel=0.008), cr, parent=root)
        for y in (spec['cabin'][0] + 0.1, spec.get('bpillar') or 0.3, spec['cabin'][1] - 0.15):
            if spec['cabin'][0] < y < spec['cabin'][1] and P['zbot'](y) < 0.45:
                zb, bt2 = P['zbot'](y), P['belt'](y)
                T.mesh('seam', T._box((0.008, 0.01, bt2 - zb - 0.2), off=(P['width'](y) * sx * 0.985, y, (zb + bt2) / 2 + 0.03)), trim, parent=root)
    # the cabin seen through the glass: seats, dash, a steering wheel on the left (US)
    y0 = (spec.get('bpillar') or 0.3) - 0.2  # the front seats, their backs just ahead of the B pillar
    if interior:
        seat = _plastic('cseat', (52, 48, 46), 0.8)
        bt = P['belt'](0.3)
        if retro:  # vinyl bench seats, front and back
            seat = _plastic('cbench', (120, 70, 44), 0.6)
            for yy in (y0, y0 + 0.9):
                T.mesh('seat', T._box((1.4, 0.5, 0.12), off=(0, yy, bt - 0.45), bevel=0.04), seat, parent=root)
                T.mesh('seatback', T._box((1.4, 0.12, 0.6), off=(0, yy + 0.3, bt - 0.1), bevel=0.05), seat, parent=root)
        for sx in (() if retro else (-1, 1)):
            for yy in (y0, y0 + 0.9):
                if yy < spec['cabin'][1] - 0.2:
                    T.mesh('seat', T._box((0.5, 0.5, 0.12), off=(sx * 0.42, yy, bt - 0.45), bevel=0.04), seat, parent=root)
                    T.mesh('seatback', T._box((0.5, 0.12, 0.62), off=(sx * 0.42, yy + 0.3, bt - 0.1), bevel=0.05), seat, parent=root)
        yd = spec['cabin'][0] + 0.4
        bd = P['belt'](yd)
        T.mesh('dash', T._box((P['width'](yd) * 1.5, 0.4, 0.16), off=(0, yd, bd - 0.12), bevel=0.04), trim, parent=root)
        if not retro:
            T.mesh('screen', T._box((0.26, 0.02, 0.14), off=(0, yd + 0.21, bd - 0.0)), T.flat('cscreen', (110, 170, 230), 1.2), parent=root)
        T.mesh('wheelring', T._cyl(0.18, 0.035, 24, axis='Y'), trim, loc=(0.42, yd + 0.32, bd - 0.02), rot=(math.radians(-22), 0, 0), parent=root)
    SEATS[root.name] = {'driver': (0.42, y0 - 0.12, 0.3), 'passenger': (-0.42, y0 - 0.12, 0.3),
                        'back': (0.4, y0 + 0.78, 0.3), 'roof': P['ztop'](y0) - 0.04, 'belt': P['belt'](y0)}
    # liveries
    tp = P['ztop'](0.3)
    if livery == 'taxi':
        T.picture('taxisign', paint2d.sign('TAXI', 600, 220, bg=(250, 214, 50), fg=(30, 26, 20), border=(30, 26, 20)), 0.46, 0.17,
                  loc=(0, 0.3, tp + 0.14), parent=root, thick=0.08, emit=0.6)
        chk = T.paint('ccheck', (20, 20, 20), tex='checker', color2=(250, 250, 245), scale=30)
        for sx in (-1, 1):
            T.mesh('checks', T._box((0.01, 2.2, 0.08), off=(sx * (P['width'](0.3) + 0.004), 0.3, P['belt'](0.3) - 0.2)), chk, parent=root)
    if livery in ('sheriff', 'police'):
        T.mesh('barbase', T._box((1.1, 0.26, 0.06), off=(0, 0.1, tp + 0.04), bevel=0.02), trim, parent=root)
        for sx, c in ((-1, (230, 30, 30)), (1, (40, 90, 255))):
            T.mesh('barlight', T._box((0.5, 0.22, 0.1), off=(sx * 0.27, 0.1, tp + 0.12), bevel=0.03), T.flat('cbar%d' % sx, c, 3.0), parent=root)
        T.mesh('pushbar', T._box((W * 0.5, 0.12, 0.34), off=(0, yn - 0.14, 0.55), bevel=0.03), trim, parent=root)
        word = 'SHERIFF' if livery == 'sheriff' else 'POLICE'
        img = paint2d.sign(word, 900, 220, bg=(246, 246, 242), fg=color2 if color2 else (30, 30, 30), border=(246, 246, 242))
        for sx in (-1, 1):
            T.picture('doorword', img, 0.9, 0.22, loc=(sx * (P['width'](0.6) + 0.012), 0.6, P['belt'](0.6) - 0.16),
                      rot=(0, 0, sx * math.pi / 2), parent=root, thick=0.002)
    # a soft dark contact shadow under the car
    blob = T.mesh('carshadow', T._plane(2, 2), T._blob_mat(), loc=(0, 0, 0.012), parent=root, smooth=False)
    blob.scale = (W * 0.62, L * 0.56, 1)
    for v in ('visible_shadow', 'visible_glossy', 'visible_diffuse'):
        setattr(blob, v, False)
    return root


def drive(car, t0, t1, a, b, kind='LINEAR'):
    """Key the car from a to b between t0 and t1 and spin its wheels to match the distance."""
    T.key(car, 'location', t0, Vector(a), kind)
    T.key(car, 'location', t1, Vector(b), kind)
    dist = (Vector(b) - Vector(a)).length
    for w, r in WHEELS.get(car.name, []):
        T.key(w, 'rotation_euler', t0, (0, 0, 0), kind)
        T.key(w, 'rotation_euler', t1, (-dist / (r * car.scale[0]), 0, 0), kind)
    return car


def seat(car, which='driver'):
    """The world point of a seat (where to stand a driver Actor of h ≈ 1.7)."""
    p = SEATS.get(car.name, {}).get(which, (0.42, 0.2, 0.3))
    bpy.context.view_layer.update()
    return tuple(car.matrix_world @ Vector(p))


def put_in(actor, car, which='driver'):
    """Sit a 2D Actor in a car, the way a cartoon driver reads through the glass: parented to the car,
    shoulders just over the door line, the big head under the roof. The actor is scaled down to fit the
    window when needed (a big-headed character's head is about 0.41 of its height, the shoulders 0.63)."""
    d = SEATS.get(car.name, {})
    p = d.get(which, (0.42, 0.2, 0.3))
    roof = d.get('roof', 1.45)
    belt = d.get('belt', roof - 0.45)
    top, sh = roof - 0.09, belt + 0.02
    hs = min(actor.h, max(0.6, (top - sh) / 0.37))
    k = hs / actor.h
    actor.root.parent = car
    actor.root.scale = (k, k, k)
    actor.root.location = (p[0], p[1], top - hs)
    if getattr(actor, 'blob', None) is not None:
        actor.blob.hide_render = True  # no floor under a seated driver
    return actor
