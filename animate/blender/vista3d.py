"""Vistas: the far background of an outdoor shot, built to be looked at (Dec 2026, round 3 of the Rick's Clips
upgrade — "don't make the background boring and flat"). Every outdoor shot should have something alive behind the
actors: a city with thousands of windows that light up at dusk, rooftop water towers, spires and neon, houses on the
hills, a plane or a blimp crossing the sky, the night carpet of street lights.

    import vista3d as V            # (also W.V)
    V.skyline(arc=(-50, 50), radius=(120, 240), era='1920s')       # a 3D city round the set, facing it
    V.homes(spots, style='spanish')                                 # little houses dotted on the hills
    V.aircraft('biplane', (-140, 90, 40), (140, 70, 48), period=16) # life in the sky
    V.city_lights((-260, 260, -260, -30))                           # a city seen from above (streets, lights)

Everything here is cheap to render: the windows are painted by one shader from the faces' metric UVs (no window
geometry), whole cities are a handful of meshes, and lit windows punch through the haze like real lights.
`lights` (0 day … 1 night) defaults to the shot's sky: off by day, half the windows at dusk, most of them at night.
"""
import math
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh
from mathutils import Matrix, Vector

import toon3d as T

# ---------------------------------------------------------------------------
# eras: what a city looks like in each period (heights in floors; colours sRGB 0-255)
# ---------------------------------------------------------------------------

_BRICK = [(156, 70, 52), (172, 86, 60), (138, 62, 48), (190, 116, 82), (120, 60, 48), (204, 150, 110)]
_STUCCO = [(238, 226, 200), (228, 208, 172), (216, 190, 152), (206, 128, 96), (242, 236, 220), (196, 176, 152),
           (224, 214, 228), (210, 226, 214)]
_CONCRETE = [(206, 200, 190), (182, 178, 172), (152, 142, 132), (222, 216, 202), (128, 118, 110), (170, 186, 196)]

ERAS = {
    # a brick seaport town: rowhouses with pitched roofs and chimneys, white church steeples, a gilded dome, masts
    '1830s': dict(floors=(3, 5), tall=(5, 6), tall_p=0.03, fh=3.0, pitch=2.0, win=(0.40, 0.50), shops=False,
                  walls=_BRICK + [(226, 210, 180), (236, 226, 206)], roof='gable', roof_col=(74, 66, 70), trim=(238, 230, 212),
                  chimney=0.85, water=0.0, antenna=0.0, steeples=3, domes=1, neon=0.0, boards=0.0, glass=0.0, deco=0.0,
                  stacks=0, lamp=(255, 170, 84), lit=0.5, width=(7, 12), depth=(9, 14)),
    # a growing American city: brick and stone, water towers on the roofs, a few early towers, painted wall ads
    '1890s': dict(floors=(3, 6), tall=(8, 12), tall_p=0.06, fh=3.3, pitch=2.1, win=(0.42, 0.52), shops=True,
                  walls=_BRICK + [(214, 200, 176)], roof='flat', roof_col=(96, 88, 84), trim=(232, 222, 200),
                  chimney=0.4, water=0.25, antenna=0.0, steeples=2, domes=1, neon=0.0, boards=0.1, glass=0.0, deco=0.2,
                  stacks=2, lamp=(255, 176, 96), lit=0.5, width=(8, 16), depth=(10, 16)),
    # 1920s Los Angeles / any boom town: stucco and terracotta, art-deco towers with setbacks, neon, rooftop signs
    '1920s': dict(floors=(2, 6), tall=(9, 13), tall_p=0.12, fh=3.4, pitch=2.3, win=(0.48, 0.52), shops=True,
                  walls=_STUCCO, roof='flat', roof_col=(124, 114, 106), trim=(248, 242, 228),
                  chimney=0.0, water=0.18, antenna=0.12, steeples=0, domes=1, neon=0.25, boards=0.14, glass=0.0, deco=0.7,
                  stacks=0, lamp=(255, 186, 110), lit=0.52, width=(10, 20), depth=(10, 18)),
    '1940s': dict(floors=(2, 7), tall=(10, 16), tall_p=0.14, fh=3.4, pitch=2.3, win=(0.5, 0.52), shops=True,
                  walls=_STUCCO + _BRICK[:3], roof='flat', roof_col=(120, 112, 106), trim=(246, 240, 226),
                  chimney=0.1, water=0.16, antenna=0.2, steeples=1, domes=1, neon=0.35, boards=0.14, glass=0.0, deco=0.6,
                  stacks=1, lamp=(255, 190, 116), lit=0.55, width=(10, 22), depth=(10, 18)),
    # glass towers rise among the older blocks; aviation lights blink on the roofs
    '1970s': dict(floors=(3, 12), tall=(20, 52), tall_p=0.16, fh=3.5, pitch=2.4, win=(0.6, 0.5), shops=True,
                  walls=_CONCRETE + _STUCCO[:3], roof='flat', roof_col=(110, 108, 106), trim=(230, 226, 218),
                  chimney=0.0, water=0.04, antenna=0.4, steeples=0, domes=0, neon=0.2, boards=0.1, glass=0.42, deco=0.1,
                  stacks=0, lamp=(255, 196, 128), lit=0.58, width=(14, 30), depth=(14, 26)),
    'modern': dict(floors=(4, 16), tall=(30, 80), tall_p=0.2, fh=3.6, pitch=2.5, win=(0.62, 0.52), shops=True,
                   walls=_CONCRETE, roof='flat', roof_col=(104, 104, 106), trim=(226, 226, 224),
                   chimney=0.0, water=0.0, antenna=0.45, steeples=0, domes=0, neon=0.15, boards=0.05, glass=0.6, deco=0.0,
                   stacks=0, lamp=(255, 206, 150), lit=0.6, width=(16, 34), depth=(16, 30)),
    # a village or a small town: one- and two-storey houses with steep roofs, a church
    'village': dict(floors=(1, 2), tall=(2, 3), tall_p=0.0, fh=3.0, pitch=2.6, win=(0.36, 0.42), shops=False,
                    walls=[(236, 228, 210), (214, 108, 72), (238, 200, 120), (190, 70, 56), (246, 242, 232), (170, 196, 200)],
                    roof='gable', roof_col=(96, 62, 54), trim=(248, 244, 236),
                    chimney=0.7, water=0.0, antenna=0.0, steeples=1, domes=0, neon=0.0, boards=0.0, glass=0.0, deco=0.0,
                    stacks=0, lamp=(255, 178, 96), lit=0.6, width=(7, 11), depth=(7, 10)),
}

NEON = [(255, 60, 110), (255, 70, 60), (70, 220, 255), (120, 255, 120), (255, 210, 70), (200, 110, 255)]
BOARD = [(214, 56, 44), (250, 200, 60), (40, 110, 180), (240, 236, 224), (40, 140, 90), (230, 120, 40)]


def auto_lights():
    """How lit the windows are for the current sky: 0 by day, 0.55 at sunset, 1 at night."""
    mode = T.SKY.get('mode', 'day')
    return {'night': 1.0, 'sunset': 0.55}.get(mode, 0.0)


def _flt(c):
    """sRGB 0-255 → a linear float colour (4-tuple) for a float colour attribute."""
    return T._rgba(c)


# ---------------------------------------------------------------------------
# the facade shader: windows, frames, shopfronts, cornices, grime and lights from metric UVs
# ---------------------------------------------------------------------------

def facade_mat(name, cfg, lights=0.0, glass=False):
    """One material for a whole city's walls. Faces carry metric UVs (u along the wall, v = height above the
    street) and two corner attributes: 'Col' (the wall colour) and 'Info' (x = the building's random number,
    y = its height / 400, z = 1 on the top of a block). Windows are painted on a grid of floors; by day they
    are glass catching the sky (darker below, lighter at the top, now and then a curtain); at dusk and night a
    share of them glow warm (a few TV-blue), the shopfronts on the ground floor all glow, and the light is
    added after the haze so a far city still sparkles."""
    live = bool(T.SKY.get('live'))
    if live:  # a time-lapse shot (round 4): the lights hang on one animated value, see timelapse()
        name += '_live'
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    m, nt, out = T._nodes(name)
    m['haze_k'] = 0.78  # the near rows keep their colours; the far ones still melt into the sky
    B = T._NB(nt)
    n, L = nt.nodes, nt.links
    bs = n.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 0.82
    try:
        bs.inputs['Specular IOR Level'].default_value = 0.22
    except KeyError:
        pass
    uv = n.new('ShaderNodeUVMap')
    uv.uv_map = 'UVMap'
    u, v, _ = B.sep(uv.outputs['UV'])
    info = n.new('ShaderNodeAttribute')
    info.attribute_name = 'Info'
    rnd, hq, top = B.sep(info.outputs['Vector'])
    hgt = B.math('MULTIPLY', hq, 400.0)
    wallc = n.new('ShaderNodeAttribute')
    wallc.attribute_name = 'Col'
    wall = wallc.outputs['Color']

    px, fh = cfg['pitch'], cfg['fh']
    ww, wh = cfg['win']
    if glass:  # a curtain wall: tall panes with thin mullions, a spandrel band between floors
        ww, wh, px = 0.9, 0.66, 1.6
    gx = B.math('DIVIDE', u, px)
    gz = B.math('DIVIDE', v, fh)
    fu = B.math('FRACT', gx)
    fv = B.math('FRACT', gz)
    a0, a1 = (1 - ww) / 2, (1 + ww) / 2
    b0, b1 = 0.28, 0.28 + wh
    e = 0.03

    def band(f, lo, hi, soft=e):
        return B.math('MULTIPLY', B.mr(f, lo, lo + soft), B.mr(f, hi, hi - soft))
    win = B.math('MULTIPLY', band(fu, a0, a1), band(fv, b0, b1))
    frame = B.math('MULTIPLY', band(fu, a0 - 0.07, a1 + 0.07, 0.02), band(fv, b0 - 0.06, b1 + 0.05, 0.02))
    frame = B.math('SUBTRACT', frame, win, clamp=True)
    sill = B.math('MULTIPLY', band(fu, a0 - 0.1, a1 + 0.1, 0.02), band(fv, b0 - 0.1, b0 - 0.04, 0.02))
    # the ground floor: wide shop windows (in towns that have shops) under a sign band
    above = B.mr(v, fh * 1.05, fh * 1.05 + 0.05)  # 1 from the first floor up
    if cfg.get('shops'):
        su = B.math('FRACT', B.math('DIVIDE', u, px * 2.0))
        shop = B.math('MULTIPLY', band(su, 0.08, 0.92), band(v, 0.35, fh * 0.78, 0.05))
        sign = band(v, fh * 0.84, fh * 1.02, 0.03)
    else:
        shop = B.math('MULTIPLY', win, 0.0)
        sign = shop
    win_up = B.math('MULTIPLY', win, above)
    glazed = B.math('MAXIMUM', win_up, B.math('MULTIPLY', shop, B.math('SUBTRACT', 1.0, above)))
    # every window its own random number: lit or dark, curtain or not, warm or TV-blue
    wid = n.new('ShaderNodeTexWhiteNoise')
    wid.noise_dimensions = '3D'
    # (the building's number is rounded: an interpolated attribute wobbles in its last digits, and the hash
    # would turn every pixel of a window into a different window)
    B._in(wid.inputs['Vector'], B.vec(B.math('FLOOR', gx), B.math('FLOOR', gz), B.math('ROUND', B.math('MULTIPLY', rnd, 997.0))))
    wv = wid.outputs['Value']
    # glass by day: dark below, the sky's light at the top of the pane, each pane a little different
    pane = B.mr(fv, b0, b1, 0.0, 1.0, smooth=False)
    gtint = (40, 66, 92) if glass else (24, 32, 46)
    gsky = (150, 186, 210) if glass else (104, 128, 154)
    gl = B.mix(B.math('ADD', B.math('MULTIPLY', pane, 0.75), B.math('MULTIPLY', wv, 0.3)), gtint, gsky)
    curtain = B.math('MULTIPLY', B.mr(wv, 0.6, 0.62), B.mr(wv, 0.74, 0.72))
    gl = B.mix(B.math('MULTIPLY', curtain, 0.8), gl, (232, 220, 196))
    # the wall: rain-streaked toward the street, a line at each floor, a cornice band at the top
    grime = B.mr(v, 0.0, 4.0, 0.78, 1.0)
    streak = B.mr(B.noise(B.vec(B.math('MULTIPLY', u, 1.4), B.math('MULTIPLY', v, 0.12), rnd), 3.0, 2.0), 0.35, 0.7, 0.9, 1.0)
    shade = B.math('MULTIPLY', grime, streak)
    floorline = B.math('MULTIPLY', B.mr(fv, 0.0, 0.035, 1.0, 0.0), 0.16)
    shade = B.math('SUBTRACT', shade, floorline)
    col = B.mul(B.gray(shade), wall)
    trim = cfg['trim']
    cornice = B.math('MULTIPLY', B.mr(v, B.math('SUBTRACT', hgt, 0.9), B.math('SUBTRACT', hgt, 0.85)), 1.0)
    col = B.mix(B.math('MAXIMUM', frame, sill), col, trim)
    col = B.mix(cornice, col, trim)
    col = B.mix(B.math('MULTIPLY', sign, 0.85), col, (52, 46, 44))
    col = B.mix(glazed, col, gl)
    # roofs: tar and gravel, darker at the edges
    roofc = B.mix(B.noise(B.vec(u, v, rnd), 0.6, 3.0), cfg['roof_col'], tuple(int(c * 0.8) for c in cfg['roof_col']))
    col = B.mix(top, col, roofc)
    L.new(col, bs.inputs['Base Color'])
    if lights > 0 or live:
        if live:  # one value drives it all, so a time-lapse can switch the windows on one by one
            lvn = n.new('ShaderNodeValue')
            lvn.name = 'lightsv'
            lvn.outputs[0].default_value = lights
            lv = lvn.outputs[0]
        else:
            lv = min(1.0, lights)
        litf = B.math('MULTIPLY', lv, cfg['lit'])
        # the share of lit windows differs a little from building to building (none at all while lv is 0)
        thr = B.math('MULTIPLY', B.math('ADD', B.math('SUBTRACT', litf, 0.12), B.math('MULTIPLY', rnd, 0.24)), B.math('GREATER_THAN', lv, 0.02))
        lit = B.math('MULTIPLY', B.math('LESS_THAN', wv, thr), win_up)
        warm = B.mix(B.mr(wid.outputs['Color'], 0.0, 1.0), cfg['lamp'], (255, 214, 150))
        tv = B.mix(B.math('LESS_THAN', wv, 0.05), warm, (170, 200, 255))
        glow = B.mul(B.gray(B.math('ADD', B.math('MULTIPLY', lit, B.math('ADD', 1.0, B.math('MULTIPLY', lv, 0.6))), B.math('MULTIPLY', shop, B.math(
            'MULTIPLY', B.math('SUBTRACT', 1.0, above), B.math('MULTIPLY', lv, 1.2))))), tv)
        glow = B.mul(glow, B.gray(B.math('SUBTRACT', 1.0, top)))
        em = n.new('ShaderNodeEmission')
        em.name = 'lights'
        if live:
            L.new(B.math('MULTIPLY', B.math('ADD', 0.6, B.math('MULTIPLY', lv, 0.4)), 1.35), em.inputs['Strength'])
        else:
            em.inputs['Strength'].default_value = 1.35 * (0.6 + 0.4 * lights)
        L.new(glow, em.inputs['Color'])
        add = n.new('ShaderNodeAddShader')
        L.new(bs.outputs[0], add.inputs[0])
        L.new(em.outputs[0], add.inputs[1])
        L.new(add.outputs[0], out.inputs[0])
        m['lights'] = 1
        m.cycles.emission_sampling = 'NONE'
    else:
        L.new(bs.outputs[0], out.inputs[0])
    return m


def _glow_mat(name, color, strength=3.0, live=False):
    """A glow that shines through the haze. live (a time-lapse shot, T.live_lights()): it starts dark and
    T.timelapse() turns it up to `strength`."""
    if live:
        name += '_live'
    m = bpy.data.materials.get(name)
    if m is None:
        m = T.flat(name, color, 0.0 if live else strength)
        m['nohaze'] = 1  # a light shines through the haze
        m.cycles.emission_sampling = 'NONE'
        if live:
            m['live_glow'] = strength
    return m


# ---------------------------------------------------------------------------
# blocks: boxes with metric UVs and the corner attributes the facade shader reads
# ---------------------------------------------------------------------------

class _Blocks:
    """Collects many boxes into one bmesh (one object, one draw)."""

    def __init__(self):
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new('UVMap')
        self.col = self.bm.loops.layers.float_color.new('Col')
        self.info = self.bm.loops.layers.float_color.new('Info')

    def box(self, c, yaw, w, d, z0, z1, wall, rnd, ground=None, top_h=None):
        """A box centred on c (x, y) turned by yaw, from z0 to z1; `ground` = the street level its windows count
        from (default z0); top_h = the height its cornice sits at (default z1 - ground)."""
        bm = self.bm
        g = z0 if ground is None else ground
        th = (z1 - g) if top_h is None else top_h
        ca, sa = math.cos(yaw), math.sin(yaw)
        pts = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]
        P = [Vector((c[0] + x * ca - y * sa, c[1] + x * sa + y * ca, 0)) for x, y in pts]
        lo = [bm.verts.new((p.x, p.y, z0)) for p in P]
        hi = [bm.verts.new((p.x, p.y, z1)) for p in P]
        wc = _flt(wall)
        acc = 0.0
        for i in range(4):
            j = (i + 1) % 4
            f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
            ln = (P[j] - P[i]).length
            for lp, (uu, vv) in zip(f.loops, ((acc, z0 - g), (acc + ln, z0 - g), (acc + ln, z1 - g), (acc, z1 - g))):
                lp[self.uv].uv = (uu, vv)
                lp[self.col] = wc
                lp[self.info] = (rnd, th / 400.0, 0.0, 1.0)
            acc += ln
        f = bm.faces.new(hi)
        for lp in f.loops:
            lp[self.uv].uv = (lp.vert.co.x, lp.vert.co.y)
            lp[self.col] = wc
            lp[self.info] = (rnd, th / 400.0, 1.0, 1.0)

    def finish(self, name, mat):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(name, me)
        me.materials.append(mat)
        return T._link(ob)


class _Parts:
    """Small solid parts (roofs, tanks, spires…) as one vertex-coloured mesh."""

    def __init__(self):
        self.bm = bmesh.new()
        self.col = self.bm.loops.layers.color.new('Col')

    def add(self, geom_verts, color):
        T.paint_verts(self.bm, geom_verts, lambda v: color, self.col)

    def cube(self, at, size, color, yaw=0.0):
        mt = Matrix.Translation(at) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Diagonal((size[0], size[1], size[2], 1.0))
        self.add(bmesh.ops.create_cube(self.bm, size=1.0, matrix=mt)['verts'], color)

    def cyl(self, at, r, h, color, seg=12, r2=None, yaw=0.0):
        mt = Matrix.Translation((at[0], at[1], at[2] + h / 2)) @ Matrix.Rotation(yaw, 4, 'Z')
        g = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=mt)
        self.add(g['verts'], color)

    def dome(self, at, r, color, squash=1.0):
        mt = Matrix.Translation(at) @ Matrix.Diagonal((1, 1, squash, 1))
        g = bmesh.ops.create_uvsphere(self.bm, u_segments=20, v_segments=10, radius=r, matrix=mt)
        for v in g['verts']:
            if v.co.z < at[2]:
                v.co.z = at[2]
        self.add(g['verts'], color)

    def gable(self, c, yaw, w, d, z, rise, color, overhang=0.4):
        ca, sa = math.cos(yaw), math.sin(yaw)
        w2, d2 = w / 2 + overhang, d / 2 + overhang
        loc = [(-w2, -d2, 0), (w2, -d2, 0), (w2, d2, 0), (-w2, d2, 0), (-w2, 0, rise), (w2, 0, rise)]
        vs = [self.bm.verts.new((c[0] + x * ca - y * sa, c[1] + x * sa + y * ca, z + zz)) for x, y, zz in loc]
        for f in ((0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)):
            self.bm.faces.new([vs[k] for k in f])
        self.add(vs, color)

    def finish(self, name, mat=None, outline=0.0):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(name, me)
        me.materials.append(mat or T.vcol('vistavcol', rough=0.85))
        T._link(ob)
        if outline:
            T.outline(ob, outline)
        return ob


def _ground_at(x, y):
    for fn in T.TERRAIN:
        z = fn(x, y)
        if z is not None:
            return z
    return 0.0


def _deg_xy(center, r, a):
    """yaw a (radians, 0 = +Y, positive = left) at distance r from center."""
    return center[0] - math.sin(a) * r, center[1] + math.cos(a) * r


# ---------------------------------------------------------------------------
# the city
# ---------------------------------------------------------------------------

def skyline(center=(0, 0), arc=(-60, 60), radius=(120, 260), era='1920s', seed=1, downtown=None, lights=None,
            street=12.0, gap=3.0, name='city', sink=0.6, keep=None, tall=1.0, lamps=True, life=True, snow=False, busy=None):
    """A city standing round `center` from radius[0] to radius[1] metres, across `arc` (degrees from +Y, positive
    = left), in rows of buildings separated by streets, every building facing the centre. era: a key of ERAS.
    downtown: the yaw (degrees) where the towers cluster (default the middle of the arc). lights: 0 day … 1 night
    (default from the sky). keep(x, y) → False leaves a spot empty (a hill, a river). tall scales the towers.
    lamps: street lights between the rows at night. life: smoke from chimneys and stacks, blinking aviation
    lights on the tallest roofs, neon on the shop signs. snow: white roofs (a winter town). busy (default = life):
    cars of the era and people on the nearer streets, see traffic().
    Returns the list of (x, y, top) of each building."""
    cfg = ERAS[era]
    if snow:
        cfg = dict(cfg, roof_col=(236, 240, 248))
        name += 'snow'
    rnd = random.Random(seed)
    lights = auto_lights() if lights is None else lights
    fac = facade_mat(f'{name}fac_{era}_{int(lights * 10)}', cfg, lights)
    gfac = facade_mat(f'{name}glass_{era}_{int(lights * 10)}', cfg, lights, glass=True) if cfg['glass'] else None
    blocks, glassb, parts = _Blocks(), _Blocks(), _Parts()
    glow_parts = []  # (kind, at, size, color)
    a_dt = math.radians(downtown if downtown is not None else (arc[0] + arc[1]) / 2)
    out = []
    r = radius[0]
    rings = [(r - street / 2, street)] if r > street * 1.5 else []  # the street in front of the first row too
    while r < radius[1]:
        row_d = rnd.uniform(*cfg['depth'])
        rr = r + row_d / 2
        s = math.radians(arc[0]) * rr
        s_end = math.radians(arc[1]) * rr
        while s < s_end:
            w = rnd.uniform(*cfg['width'])
            a = (s + w / 2) / rr
            s += w + gap * rnd.uniform(0.3, 1.6)
            if rnd.random() < 0.04:  # now and then an empty lot or a cross street
                continue
            x, y = _deg_xy(center, rr, a)
            if keep is not None and not keep(x, y):
                continue
            gz = _ground_at(x, y) - sink
            dt = math.exp(-((a - a_dt) / 0.35) ** 2) * math.exp(-((rr - (radius[0] + radius[1]) / 2) / ((radius[1] - radius[0]) * 0.45 + 1)) ** 2)
            depth_k = (rr - radius[0]) / max(1.0, radius[1] - radius[0])  # low blocks in front, higher behind
            lo, hi = cfg['floors']
            floors = max(1, int(round(rnd.uniform(lo, hi) * (0.65 + 0.55 * depth_k))))
            towering = rnd.random() < cfg['tall_p'] * (0.3 + depth_k) + dt * 0.45
            if towering:
                floors = int(rnd.randint(*cfg['tall']) * (tall if cfg['tall'][1] > 10 else 1.0))
            h = floors * cfg['fh'] + (0.4 if cfg['shops'] else 0.0)
            d = row_d * rnd.uniform(0.75, 1.0)
            wall = rnd.choice(cfg['walls'])
            br = rnd.random()
            is_glass = gfac is not None and towering and rnd.random() < cfg['glass'] * 1.6
            target = glassb if is_glass else blocks
            a = a + rnd.uniform(-0.1, 0.1)  # not every block square to the camera: corners catch the light
            target.box((x, y), a, w, d, gz, gz + h, wall, br, ground=gz)
            top = gz + h
            # art-deco setbacks: one or two narrower tiers and a crown
            if towering and rnd.random() < cfg['deco']:
                tw, td, tz = w, d, top
                for k in range(rnd.randint(1, 2)):
                    tw, td = tw * rnd.uniform(0.62, 0.78), td * rnd.uniform(0.62, 0.78)
                    th = rnd.randint(2, 4) * cfg['fh']
                    target.box((x, y), a, tw, td, tz, tz + th, wall, br, ground=gz)
                    tz += th
                crown = rnd.choice(('pyramid', 'spire', 'flat'))
                if crown == 'pyramid':
                    parts.cyl((x, y, tz), max(tw, td) * 0.55, tw * 0.6, cfg['roof_col'] if rnd.random() < 0.5 else (196, 160, 90), seg=4, r2=0.2, yaw=a + math.pi / 4)
                elif crown == 'spire':
                    parts.cyl((x, y, tz), tw * 0.16, tw * 1.1, (220, 214, 200), seg=8, r2=0.05)
                top = tz
            elif cfg['roof'] == 'gable':
                rise = min(w, d) * rnd.uniform(0.32, 0.45)
                parts.gable((x, y), a, w, d, top, rise, cfg['roof_col'] if snow or rnd.random() < 0.7 else (110, 70, 56), overhang=0.25)
                if rnd.random() < cfg['chimney']:
                    for k in range(rnd.randint(1, 2)):
                        cx = x + math.cos(a) * rnd.uniform(-w * 0.35, w * 0.35)
                        cy = y + math.sin(a) * rnd.uniform(-w * 0.35, w * 0.35)
                        parts.cube((cx, cy, top + rise * 0.7), (0.7, 0.7, rise * 1.1), (120, 64, 50), yaw=a)
                        if life and rnd.random() < 0.35:
                            glow_parts.append(('smoke', (cx, cy, top + rise * 1.3), 0.0, None))
                top += rise
            else:  # flat roofs: a parapet, roof boxes, water towers, antennas, signs
                if rnd.random() < 0.6:
                    parts.cube((x, y, top + 0.9), (w * 0.3, d * 0.25, 1.8), (150, 146, 140), yaw=a)
                if not towering and rnd.random() < cfg['water']:
                    wx = x + math.cos(a) * w * 0.2
                    wy = y + math.sin(a) * w * 0.2
                    for lx, ly in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                        parts.cyl((wx + lx * 0.9, wy + ly * 0.9, top), 0.1, 3.2, (70, 60, 52), seg=4)
                    parts.cyl((wx, wy, top + 3.0), 1.7, 3.6, (130, 92, 60), seg=14)
                    parts.cyl((wx, wy, top + 6.6), 1.85, 1.3, (80, 70, 64), seg=14, r2=0.05)
                if (towering or h > 25) and rnd.random() < cfg['antenna'] + 0.3 * (h > 60):
                    ah = rnd.uniform(6, 18) * (1.6 if h > 80 else 1.0)
                    parts.cyl((x, y, top), 0.18, ah, (200, 196, 190), seg=6, r2=0.06)
                    if life:
                        glow_parts.append(('beacon', (x, y, top + ah + 0.3), 0.5, (255, 40, 30)))
                elif life and h > 45 and lights > 0:
                    glow_parts.append(('beacon', (x, y, top + 0.6), 0.45, (255, 40, 30)))
                if not towering and rnd.random() < cfg['boards']:
                    bc = rnd.choice(BOARD)
                    bx, by = x - math.sin(a) * d * 0.1, y + math.cos(a) * d * 0.1
                    for k in (-1, 1):
                        parts.cyl((bx + math.cos(a) * k * w * 0.3, by + math.sin(a) * k * w * 0.3, top), 0.12, 3.0, (60, 56, 52), seg=4)
                    parts.cube((bx, by, top + 4.6), (w * 0.78, 0.3, 3.4), bc, yaw=a)
                    parts.cube((bx - math.sin(a) * 0.05, by + math.cos(a) * 0.05, top + 4.6), (w * 0.5, 0.32, 0.6), (250, 248, 240), yaw=a)
                    if lights > 0:  # floodlit at night
                        glow_parts.append(('board', (bx - math.sin(a + math.pi) * 0.18, by + math.cos(a + math.pi) * 0.18, top + 4.6),
                                           (w * 0.76, 0.05, 3.3), tuple(min(255, int(c * 0.8 + 50)) for c in bc), a))
                        glow_parts.append(('neonbar', (bx - math.sin(a) * 0.2, by + math.cos(a) * 0.2, top + 6.4), (w * 0.78, 0.16, 0.18), rnd.choice(NEON), a))
            # a neon blade sign on the street side
            if life and cfg['neon'] and not towering and rnd.random() < cfg['neon']:
                nx = x - math.sin(a + math.pi) * (d / 2 + 0.4) + math.cos(a) * w * rnd.uniform(-0.3, 0.3)
                ny = y + math.cos(a + math.pi) * (d / 2 + 0.4) + math.sin(a) * w * rnd.uniform(-0.3, 0.3)
                nc = rnd.choice(NEON)
                glow_parts.append(('neon', (nx, ny, gz + cfg['fh'] * 1.2), (0.25, 0.9, min(h - cfg['fh'] * 1.3, 6.0)), nc, a))
            out.append((x, y, top))
        rings.append((r + row_d + street / 2, street))
        r += row_d + street
    # churches, domes and chimney stacks: landmarks that make a skyline readable
    lm = [o for o in out]
    rnd.shuffle(lm)
    for k in range(min(cfg['steeples'], len(lm))):
        x, y, top = lm[k]
        a = math.atan2(-(x - center[0]), (y - center[1]))
        gz = _ground_at(x, y) - sink
        rl = math.hypot(x - center[0], y - center[1]) or 1.0
        ux, uy = (x - center[0]) / rl, (y - center[1]) / rl  # away from the centre (the town looks the other way)
        village = era == 'village'
        if village:  # a country church: a modest tower in front of its long nave, never a city's 45 m spire
            sh = max(top - gz, 6) + rnd.uniform(4, 7)
            nx, ny = x + ux * 7.4, y + uy * 7.4
            parts.cube((nx, ny, gz + 3.0), (12.0, 6.6, 6.0), (246, 244, 238), yaw=a + math.pi / 2)
            parts.gable((nx, ny), a + math.pi / 2, 12.0, 6.6, gz + 6.0, 3.4, cfg['roof_col'])
        else:
            sh = max(top - gz, 12) + rnd.uniform(14, 22)
        tw = 3.4 if village else 4.2
        parts.cube((x, y, gz + sh / 2), (tw, tw, sh), (246, 244, 238), yaw=a)
        parts.cube((x, y, gz + sh + 2.0), (tw - 1.0, tw - 1.0, 4.0), (240, 238, 232), yaw=a)
        bo = (tw - 1.0) / 2 + 0.03  # the belfry's dark louvred opening and the clock under it, facing the town
        parts.cube((x - ux * bo, y - uy * bo, gz + sh + 2.1), ((tw - 1.0) * 0.42, 0.12, 2.2), (44, 40, 38), yaw=a)
        parts.cube((x - ux * (tw / 2 + 0.03), y - uy * (tw / 2 + 0.03), gz + sh - 1.6), (tw * 0.5, 0.1, tw * 0.5), (250, 240, 200), yaw=a)
        parts.cyl((x, y, gz + sh + 4.0), 1.5 if village else 2.0, 8.0 if village else 12.0,
                  (236, 234, 228) if not village else (60, 70, 74), seg=8, r2=0.04)
        if lights > 0:
            glow_parts.append(('neon', (x - ux * bo, y - uy * bo, gz + sh + 2.1), (1.0, 0.1, 1.8), (255, 214, 140), a))
    for k in range(min(cfg['domes'], max(0, len(lm) - cfg['steeples']))):
        x, y, top = lm[cfg['steeples'] + k]
        gz = _ground_at(x, y) - sink
        base = max(top, gz + 16)
        parts.cyl((x, y, gz), 9.0, base - gz, (236, 228, 212), seg=16)
        parts.cyl((x, y, base), 6.5, 4.0, (240, 234, 222), seg=16)
        # domes were copper or lead before gilding caught on (Boston's State House dome was gilded only in 1874)
        dome_c = {'1830s': (142, 118, 96), '1890s': (214, 170, 70)}.get(era, (96, 150, 132))
        parts.dome((x, y, base + 4.0), 6.6, (236, 240, 248) if snow else dome_c, squash=1.05)
        parts.cyl((x, y, base + 10.8), 0.5, 3.4, (236, 228, 212), seg=8, r2=0.1)
    for k in range(cfg['stacks']):  # a factory chimney or two at the edge of town
        a = math.radians(rnd.uniform(*arc))
        x, y = _deg_xy(center, radius[1] - 8, a)
        gz = _ground_at(x, y) - sink
        parts.cyl((x, y, gz), 2.2, 38, (150, 74, 56), seg=14, r2=1.5)
        if life:
            glow_parts.append(('smoke', (x, y, gz + 39), 1.0, None))
    city = blocks.finish(name, fac)
    if gfac is not None:
        glassb.finish(name + 'glass', gfac)
    else:
        glassb.bm.free()
    pm = T.vcol('vistavcol', rough=0.85)
    pm['haze_k'] = 0.78
    parts.finish(name + 'parts', pm)
    _glows(name, glow_parts, lights)
    if lamps and (lights > 0 or T.SKY.get('live')):
        street_lamps(center, arc, radius, street, cfg['lamp'], seed=seed + 5, name=name + 'lamps', sink=sink, keep=keep)
    if (life if busy is None else busy) and rings:
        near = [rg for rg in rings if rg[0] < radius[0] + 170]
        traffic(center, near, arc, era, keep=keep, seed=seed + 7, lights=lights, name=name + 'traffic',
                walk_within=radius[0] + 90)
    lift_clouds(out)
    return out


# ---------------------------------------------------------------------------
# busy streets (round 4): traffic and people moving through the far city
# ---------------------------------------------------------------------------

CAR_COLS = {
    'old': [(34, 34, 38), (70, 32, 28), (30, 44, 64), (96, 84, 64), (26, 62, 44), (120, 30, 30)],
    '1970s': [(204, 168, 56), (150, 42, 36), (62, 100, 150), (232, 226, 212), (112, 140, 70), (196, 112, 40), (90, 60, 40)],
    'modern': [(232, 234, 238), (30, 30, 34), (140, 146, 154), (176, 30, 34), (40, 70, 130), (90, 96, 104)],
    'carriage': [(40, 34, 30), (70, 36, 30), (36, 40, 52), (60, 50, 36)],
}
COATS = [(52, 58, 74), (96, 60, 44), (150, 40, 40), (60, 90, 70), (180, 150, 110), (70, 70, 76), (200, 180, 140), (46, 46, 52),
         (120, 96, 150), (200, 120, 60)]
SKIN = [(246, 214, 182), (226, 182, 144), (186, 128, 90), (128, 86, 60)]


def _era_traffic(era):
    """(vehicle kind, speed m/s, share of streetcars/buses) for a city of that era."""
    yr = int(era[:4]) if era[:4].isdigit() else 2000
    if era == 'village' or yr < 1900:
        return 'carriage', 3.4, 0.0
    if yr < 1950:
        return 'old', 8.0, 0.14
    if yr < 1990:
        return '1970s', 11.0, 0.1
    return 'modern', 12.0, 0.1


def _vehicle(kind, col, rnd, bus=False):
    """A tiny vehicle (it is seen from 25 m and more) pointing along +Y, as a _Parts mesh; returns (parts, lamp
    spots [(x, y, z, colour)]) for the head and tail lights."""
    P = _Parts()
    dark, glass = (24, 24, 26), (60, 74, 90)
    if kind == 'carriage':
        P.cube((0, -0.6, 1.25), (1.4, 2.2, 1.3), col)
        P.cube((0, -0.6, 1.95), (1.55, 2.35, 0.1), dark)
        for y in (-1.4, 0.2):
            for x in (-0.75, 0.75):
                P.cube((x, y, 0.55), (0.1, 1.05, 1.05), dark)
        horse = rnd.choice(((110, 72, 44), (60, 40, 30), (180, 150, 110), (40, 34, 30)))
        P.cube((0, 1.9, 1.35), (0.6, 1.7, 0.75), horse)
        P.cube((0, 2.8, 1.95), (0.34, 0.55, 0.8), horse)
        for x in (-0.2, 0.2):
            for y in (1.3, 2.5):
                P.cube((x, y, 0.55), (0.14, 0.14, 1.1), horse)
        return P, [(0, -1.65, 1.0, (255, 196, 110))]
    if bus:
        L = 9.0 if kind == 'old' else 10.5
        body = rnd.choice(((214, 60, 44), (236, 214, 160), (60, 120, 80))) if kind == 'old' else rnd.choice(((236, 196, 40), (60, 110, 170), (230, 230, 226)))
        P.cube((0, 0, 1.55), (2.5, L, 2.5), body)
        P.cube((0, 0, 2.05), (2.56, L - 0.6, 0.75), glass)
        P.cube((0, 0, 2.9), (2.3, L - 0.4, 0.22), (200, 196, 188))
        for y in (-L / 2 + 1.5, L / 2 - 1.5):
            for x in (-1.15, 1.15):
                P.cube((x, y, 0.42), (0.3, 0.84, 0.84), dark)
        if kind == 'old':  # a streetcar: the trolley pole on the roof
            P.cube((0, -1.0, 3.6), (0.08, 3.6, 0.08), dark)
        return P, [(x, L / 2 + 0.02, 0.9, (255, 236, 190)) for x in (-0.9, 0.9)] + [(x, -L / 2 - 0.02, 0.9, (255, 40, 30)) for x in (-0.9, 0.9)]
    if kind == 'old':  # 1920s-40s: tall cab, long bonnet, running boards
        P.cube((0, 0.4, 0.75), (1.7, 4.2, 0.6), col)
        P.cube((0, -0.5, 1.4), (1.6, 2.0, 0.85), col)
        P.cube((0, -0.5, 1.5), (1.64, 1.7, 0.45), glass)
        P.cube((0, 1.5, 0.95), (1.2, 1.8, 0.5), col)
        P.cube((0, 0.4, 0.42), (2.0, 3.0, 0.08), dark)
        wy = (-1.2, 1.6)
    else:  # 1970s and later: long and low
        P.cube((0, 0, 0.7), (1.85, 4.6 if kind == '1970s' else 4.4, 0.6), col)
        P.cube((0, -0.4, 1.25), (1.7, 2.2, 0.55), col)
        P.cube((0, -0.4, 1.28), (1.74, 1.9, 0.38), glass)
        wy = (-1.4, 1.4)
    for y in wy:
        for x in (-0.86, 0.86):
            P.cube((x, y, 0.36), (0.24, 0.72, 0.72), dark)
    return P, [(x, 2.15, 0.8, (255, 236, 190)) for x in (-0.6, 0.6)] + [(x, -2.25, 0.85, (255, 40, 30)) for x in (-0.6, 0.6)]


def _person(rnd, era):
    """A little passer-by (1.75 m) as a _Parts mesh: legs, coat, head, a hat of the era now and then."""
    P = _Parts()
    yr = int(era[:4]) if era[:4].isdigit() else 2000
    coat = rnd.choice(COATS)
    legs = rnd.choice(((40, 40, 46), (70, 60, 50), (50, 60, 80)))
    skirt = rnd.random() < 0.45
    if skirt:
        P.cube((0, 0, 0.62), (0.5, 0.42, 0.72), coat)
        P.cube((0, 0, 0.17), (0.26, 0.18, 0.34), legs)
    else:
        P.cube((0, 0, 0.44), (0.36, 0.24, 0.88), legs)
    P.cube((0, 0, 1.2), (0.52, 0.32, 0.68), coat)
    P.cyl((0, 0, 1.52), 0.14, 0.27, rnd.choice(SKIN), seg=8)
    hat = rnd.random()
    if yr < 1900 and hat < 0.5:
        P.cyl((0, 0, 1.76), 0.2, 0.03, (30, 30, 34), seg=8)
        P.cyl((0, 0, 1.78), 0.12, 0.22 if not skirt else 0.08, (30, 30, 34) if not skirt else coat, seg=8)
    elif yr < 1960 and hat < 0.55:
        P.cyl((0, 0, 1.76), 0.21, 0.03, (56, 50, 46), seg=8)
        P.cyl((0, 0, 1.78), 0.12, 0.11, (56, 50, 46), seg=8)
    return P


def _mover(parts, lamps, pivot_at, offset, yaw, a0, a1, period, phase, name, lamps_on, glow, bob=0.0):
    """Hang a mover on a pivot at the city centre that turns from a0 to a1 (radians round z) every `period`
    seconds, again and again: the mover rides round its street."""
    piv = T._link(bpy.data.objects.new(name + 'piv', None))
    piv.location = pivot_at
    ob = parts.finish(name)
    ob.parent = piv
    ob.location = offset
    ob.rotation_euler = (0, 0, yaw)
    ob.visible_shadow = True
    if lamps_on and lamps:  # head lights (white) and tail lights (red), one mesh with two materials
        bm = bmesh.new()
        for x, y, z, c in lamps:
            g = bmesh.ops.create_cube(bm, size=0.26, matrix=Matrix.Translation((x, y, z)))
            for f in {f for v in g['verts'] for f in v.link_faces}:
                f.material_index = 1 if c[1] < 100 else 0
        me = bpy.data.meshes.new(name + 'lamps')
        bm.to_mesh(me)
        bm.free()
        lo = T._link(bpy.data.objects.new(name + 'lamps', me))
        me.materials.append(glow[0])
        me.materials.append(glow[1])
        lo.parent = ob
        lo.visible_shadow = False
    T.key(piv, 'rotation_euler', phase, (0, 0, a0), 'LINEAR')
    T.key(piv, 'rotation_euler', phase + period, (0, 0, a1), 'LINEAR')
    T.loop(piv)
    if bob:  # a walker's step
        T.key(ob, 'location', 0.0, tuple(offset))
        for fc in T.fcurves(ob):
            if fc.data_path == 'location' and fc.array_index == 2:
                md = fc.modifiers.new('NOISE')
                md.scale = T.FPS / 4.0
                md.strength = bob
                md.phase = random.uniform(0, 100)
    return piv


def _runs(center, r, arc, keep, step=1.5):
    """The stretches (a0, a1) in radians of the circle of radius r round center, inside `arc` (degrees), that
    `keep` leaves open — where a car or a walker may go."""
    out, cur = [], None
    a = math.radians(arc[0])
    end = math.radians(arc[1])
    da = math.radians(step) if r < 1 else min(math.radians(step), 2.0 / r)
    while a <= end:
        ok = keep is None or keep(*_deg_xy(center, r, a))
        if ok and cur is None:
            cur = a
        elif not ok and cur is not None:
            out.append((cur, a - da))
            cur = None
        a += da
    if cur is not None:
        out.append((cur, end))
    return [(a, b) for a, b in out if (b - a) * r > 12.0]


def traffic(center, rings, arc, era='1920s', keep=None, seed=1, lights=None, cars=1 / 34.0, people=1 / 11.0, name='traffic',
            walk_within=1e9):
    """Life on a city's streets (round 4): cars (carriages before 1900, streetcars in the 1920s-40s, buses later)
    drive both ways along each street ring at radius r (rings: [(r, street width)]), people walk the pavements
    with a little step, headlights and tail lights glow at dusk and night. `keep(x, y)` → False marks ground
    they never enter (the set): each mover keeps to an open stretch of its street and starts again at its far
    end. cars / people: how many per metre of street; nobody walks the rings past walk_within (they would be
    specks). Returns (cars, people)."""
    rnd = random.Random(seed)
    lights = auto_lights() if lights is None else lights
    kind, speed, bus_p = _era_traffic(era)
    live = bool(T.SKY.get('live'))
    glow = _glow_mat(name + 'glow', (255, 226, 170), 6.0, live=live)
    tail = _glow_mat(name + 'tail', (255, 40, 26), 5.0, live=live)
    cols = CAR_COLS[kind]
    gz = _ground_at(*center)
    n_car = n_ppl = 0
    for k, (r, street) in enumerate(rings):
        for lane, sgn in ((-street * 0.18, 1), (street * 0.18, -1)):
            rl = r + lane
            for a0, a1 in _runs(center, rl, arc, keep):
                L = (a1 - a0) * rl
                for j in range(max(0, int(L * cars / 2 + rnd.random()))):
                    bus = rnd.random() < bus_p
                    parts, lamps = _vehicle(kind, rnd.choice(cols), rnd, bus=bus)
                    sp = speed * rnd.uniform(0.8, 1.2) * (0.8 if bus else 1.0)
                    per = L / sp
                    _mover(parts, lamps, (center[0], center[1], gz), (0, rl, _ground_at(*_deg_xy(center, rl, (a0 + a1) / 2)) - gz),
                           math.pi / 2 if sgn > 0 else -math.pi / 2, a0 if sgn > 0 else a1, a1 if sgn > 0 else a0, per, rnd.uniform(0, per),
                           f'{name}car{k}', lights > 0.3 or live, (glow, tail))
                    n_car += 1
        for side in ((-1, 1) if r < walk_within else ()):  # the pavements, by the house fronts (too small to see far off)
            rl = r + side * (street / 2 - 1.1)
            for a0, a1 in _runs(center, rl, arc, keep):
                L = (a1 - a0) * rl
                for j in range(int(L * people / 2 + rnd.random())):
                    way = rnd.choice((1, -1))
                    per = L / rnd.uniform(1.1, 1.6)
                    o = rnd.uniform(-0.5, 0.5)
                    _mover(_person(rnd, era), [], (center[0], center[1], gz), (0, rl + o, _ground_at(*_deg_xy(center, rl, (a0 + a1) / 2)) - gz),
                           math.pi / 2 if way > 0 else -math.pi / 2, a0 if way > 0 else a1, a1 if way > 0 else a0, per, rnd.uniform(0, per),
                           f'{name}walker{k}', False, (glow, tail), bob=0.05)
                    n_ppl += 1
    return n_car, n_ppl


def _phase(rnd, per, t):
    """Where in its loop a mover starts. t = (t0, t1), the seconds on screen: then nobody wraps round (jumps from
    the end of its street back to the start) while the shot is on screen."""
    if t is not None and per > (t[1] - t[0]) + 0.5:
        return t[0] - rnd.uniform(0.15, per - (t[1] - t[0]) - 0.25)
    return rnd.uniform(0, per)


def street_traffic(a, b, n=4, era='1920s', lights=None, seed=1, lanes=1.6, name='cars', t=None):
    """Vehicles of the era driving a straight street from a to b (world points), both ways (one lane each side
    of the middle, `lanes` metres out), each starting again at its end: the street outside a window, the
    boulevard behind a scene. t = (t0, t1): the seconds on screen, so no car pops back to its start in view."""
    rnd = random.Random(seed)
    lights = auto_lights() if lights is None else lights
    live = bool(T.SKY.get('live'))
    kind, speed, bus_p = _era_traffic(era)
    glow = _glow_mat(name + 'glow', (255, 226, 170), 6.0, live=live)
    tail = _glow_mat(name + 'tail', (255, 40, 26), 5.0, live=live)
    A, B_ = Vector(a), Vector(b)
    d = B_ - A
    L = d.length
    ang = math.atan2(d.y, d.x) - math.pi / 2
    side = Vector((-d.y, d.x, 0)).normalized()
    obs = []
    for i in range(n):
        way = 1 if i % 2 == 0 else -1
        parts, lamps = _vehicle(kind, rnd.choice(CAR_COLS[kind]), rnd, bus=rnd.random() < bus_p)
        ob = parts.finish(f'{name}{i}')
        ob.rotation_euler = (0, 0, ang if way > 0 else ang + math.pi)
        if lamps and (lights > 0.3 or live):
            bm = bmesh.new()
            for x, y, z, c in lamps:
                g = bmesh.ops.create_cube(bm, size=0.26, matrix=Matrix.Translation((x, y, z)))
                for f in {f for v in g['verts'] for f in v.link_faces}:
                    f.material_index = 1 if c[1] < 100 else 0
            me = bpy.data.meshes.new(f'{name}{i}lamps')
            bm.to_mesh(me)
            bm.free()
            lo = T._link(bpy.data.objects.new(f'{name}{i}lamps', me))
            me.materials.append(glow)
            me.materials.append(tail)
            lo.parent = ob
            lo.visible_shadow = False
        o = side * (-lanes * way)  # keep to the right
        per = L / (speed * rnd.uniform(0.8, 1.2))
        ph = _phase(rnd, per, t)
        p0, p1 = (A + o, B_ + o) if way > 0 else (B_ + o, A + o)
        T.key(ob, 'location', ph, tuple(p0), 'LINEAR')
        T.key(ob, 'location', ph + per, tuple(p1), 'LINEAR')
        T.loop(ob)
        obs.append(ob)
    return obs


def crowd(a, b, n=8, era='1920s', width=2.0, seed=1, speed=(1.1, 1.6), name='crowd', t=None):
    """Passers-by walking up and down a straight pavement from a to b (world points), spread over `width`
    metres across it, each starting again at the other end — background extras for a street set.
    t = (t0, t1): the seconds on screen, so nobody pops back to the start of the pavement in view."""
    rnd = random.Random(seed)
    A, B_ = Vector(a), Vector(b)
    d = B_ - A
    L = d.length
    ang = math.atan2(d.y, d.x) - math.pi / 2
    side = Vector((-d.y, d.x, 0)).normalized()
    obs = []
    for i in range(n):
        way = 1 if i % 2 == 0 else -1
        o = side * rnd.uniform(-width / 2, width / 2)
        P = _person(rnd, era)
        ob = P.finish(f'{name}{i}')
        ob.rotation_euler = (0, 0, ang if way > 0 else ang + math.pi)
        per = L / rnd.uniform(*speed)
        ph = _phase(rnd, per, t)
        p0, p1 = (A + o, B_ + o) if way > 0 else (B_ + o, A + o)
        T.key(ob, 'location', ph, tuple(p0), 'LINEAR')
        T.key(ob, 'location', ph + per, tuple(p1), 'LINEAR')
        T.loop(ob)
        for fc in T.fcurves(ob):
            if fc.data_path == 'location' and fc.array_index == 2:
                md = fc.modifiers.new('NOISE')
                md.scale = T.FPS / 4.0
                md.strength = 0.05
                md.phase = rnd.uniform(0, 100)
        obs.append(ob)
    return obs


def lift_clouds(tops, margin=6.0, cap=75.0, near=90.0):
    """Puffy clouds must not hang in front of a city's roofs: every cloud (a cluster of puffs in T.clouds' ring)
    whose base is lower than the buildings round it (tops: [(x, y, top)], within `near` metres — wide, because a
    low cloud in front of the far towers reads as smoke) is raised to float just over them (never higher than
    `cap` — real towers may pierce the clouds)."""
    if not tops:
        return 0
    lifted = 0
    for ob in [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('clouds')]:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bm.verts.ensure_lookup_table()
        seen, puffs = set(), []
        for v in bm.verts:  # each puff is a separate icosphere
            if v.index in seen:
                continue
            stack, isl = [v], []
            seen.add(v.index)
            while stack:
                a = stack.pop()
                isl.append(a)
                for e in a.link_edges:
                    b = e.other_vert(a)
                    if b.index not in seen:
                        seen.add(b.index)
                        stack.append(b)
            c = sum((x.co for x in isl), Vector()) / len(isl)
            puffs.append((c, isl))
        clusters = []  # puffs closer than 24 m make one cloud
        for c, isl in puffs:
            for cl in clusters:
                if (cl[0] - c).xy.length < 24.0:
                    cl[1].extend(isl)
                    break
            else:
                clusters.append([c, list(isl)])
        mw = ob.matrix_world
        for c, isl in clusters:
            w = mw @ c
            top = max((t for x, y, t in tops if math.hypot(x - w.x, y - w.y) < near), default=None)
            if top is None:
                continue
            base = min(x.co.z for x in isl)
            want = min(top + margin, cap)
            if base < want:
                for x in isl:
                    x.co.z += want - base
                lifted += 1
        bm.to_mesh(ob.data)
        bm.free()
    return lifted


def _glows(name, items, lights):
    """Neon signs, beacons (blinking aviation lights) and smoke for a city."""
    import sets3d as K
    neon = {}
    beacons = []
    for it in items:
        kind = it[0]
        if kind == 'smoke':
            K.smoke_puffs(it[1], n=5, period=6.0, size=1.6 * (1.6 if it[2] else 1.0), rise=12.0 * (1.5 if it[2] else 1.0),
                          color=(214, 210, 206) if lights < 0.5 else (90, 92, 104), seed=int(it[1][0] * 7) % 97)
        elif kind == 'beacon':
            beacons.append(it[1])
        elif kind in ('neon', 'neonbar', 'board'):
            neon.setdefault((it[3], kind == 'board'), []).append(it)
    for i, ((c, board), lst) in enumerate(neon.items()):
        if lights <= 0:
            mat = T.paint(f'{name}sign{i}', c, rough=0.6)
        else:
            mat = _glow_mat(f'{name}neon{i}', c, (0.7 if board else 2.6 + 2.0 * lights))
        bm = bmesh.new()
        for it in lst:
            at, size, a = it[1], it[2], it[4]
            mt = Matrix.Translation((at[0], at[1], at[2] + (size[2] / 2 if it[0] == 'neon' else 0))) @ Matrix.Rotation(a, 4, 'Z') @ \
                Matrix.Diagonal((size[0], size[1], size[2], 1.0))
            bmesh.ops.create_cube(bm, size=1.0, matrix=mt)
        me = bpy.data.meshes.new(f'{name}neon{i}')
        bm.to_mesh(me)
        bm.free()
        ob = T._link(bpy.data.objects.new(f'{name}neon{i}', me))
        me.materials.append(mat)
        ob.visible_shadow = False
    if beacons and lights > 0:
        mat = bpy.data.materials.get(f'{name}beacon') or T.flat(f'{name}beacon', (255, 40, 30), 0.0)
        mat['nohaze'] = 1
        mat.cycles.emission_sampling = 'NONE'
        em = next(x for x in mat.node_tree.nodes if x.type == 'EMISSION')
        sock = em.inputs['Strength']
        for k in range(0, 2):  # a slow blink: 0.5 s on, 1.1 s off, forever
            T.key(sock, 'default_value', 0.0 + k * 1.6, 9.0, 'CONSTANT')
            T.key(sock, 'default_value', 0.5 + k * 1.6, 0.4, 'CONSTANT')
        T.loop(mat.node_tree)
        bm = bmesh.new()
        for p in beacons:
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.55, matrix=Matrix.Translation(p))
        me = bpy.data.meshes.new(f'{name}beacons')
        bm.to_mesh(me)
        bm.free()
        ob = T._link(bpy.data.objects.new(f'{name}beacons', me))
        me.materials.append(mat)
        ob.visible_shadow = False


def street_lamps(center, arc, radius, street=12.0, color=(255, 176, 96), seed=1, name='lamps', every=14.0, sink=0.6, keep=None):
    """Glowing street lights along the streets of a skyline (a string of pearls between the rows at night)."""
    rnd = random.Random(seed)
    mat = _glow_mat(name, color, 5.0, live=bool(T.SKY.get('live')))
    bm = bmesh.new()
    r = radius[0] - street / 2
    while r < radius[1] + street:
        s = math.radians(arc[0]) * r
        while s < math.radians(arc[1]) * r:
            a = s / r
            x, y = _deg_xy(center, r, a)
            if keep is None or keep(x, y):
                z = _ground_at(x, y) - sink + 4.6
                bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.32, matrix=Matrix.Translation((x, y, z)))
            s += every * rnd.uniform(0.8, 1.2)
        r += rnd.uniform(*ERAS['1920s']['depth']) + street
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = T._link(bpy.data.objects.new(name, me))
    me.materials.append(mat)
    ob.visible_shadow = False
    return ob


# ---------------------------------------------------------------------------
# houses on the hills
# ---------------------------------------------------------------------------

HOUSE_STYLES = {
    'spanish': dict(walls=[(246, 240, 226), (240, 228, 204), (236, 220, 196), (250, 246, 236), (234, 214, 200)],
                    roof=[(200, 92, 56), (186, 82, 50), (210, 110, 66)], pitch=0.22, floors=(1, 2), size=(7, 12)),
    'colonial': dict(walls=[(240, 236, 224), (214, 196, 160), (176, 196, 206), (200, 176, 140), (226, 214, 190)],
                     roof=[(70, 66, 70), (90, 76, 70), (60, 60, 66)], pitch=0.42, floors=(2, 2), size=(7, 10)),
    'nordic': dict(walls=[(176, 52, 40), (238, 196, 96), (244, 240, 230), (214, 120, 70), (150, 40, 34)],
                   roof=[(60, 56, 58), (96, 62, 50), (50, 52, 56)], pitch=0.5, floors=(1, 2), size=(7, 11)),
    'snowy': dict(walls=[(150, 70, 52), (176, 86, 60), (214, 196, 160), (120, 60, 48)],
                  roof=[(246, 248, 252)], pitch=0.5, floors=(2, 3), size=(6, 9)),
}


def homes(spots, style='spanish', seed=1, lights=None, name='homes', trees=True, smoke=None, sink=0.3):
    """Little houses at `spots` [(x, y) or (x, y, yaw_deg)] on the ground (TERRAIN-aware): painted walls with
    windows that light at dusk, pitched or tiled roofs, chimneys (smoke on a cold night), a tree or a palm by
    some of them. Built as three meshes however many there are."""
    import sets3d as K
    st = HOUSE_STYLES[style]
    rnd = random.Random(seed)
    lights = auto_lights() if lights is None else lights
    cfg = dict(ERAS['village'], trim=(250, 248, 240), roof_col=st['roof'][0], lit=0.75)
    fac = facade_mat(f'{name}fac_{style}_{int(lights * 10)}', cfg, lights)
    blocks, parts = _Blocks(), _Parts()
    smoke = (style in ('snowy', 'nordic') and lights > 0.5) if smoke is None else smoke
    for i, sp in enumerate(spots):
        x, y = sp[0], sp[1]
        a = math.radians(sp[2]) if len(sp) > 2 else rnd.uniform(-0.4, 0.4)
        gz = _ground_at(x, y) - sink
        w = rnd.uniform(*st['size'])
        d = w * rnd.uniform(0.6, 0.85)
        h = rnd.randint(*st['floors']) * 3.0
        blocks.box((x, y), a, w, d, gz, gz + h, rnd.choice(st['walls']), rnd.random(), ground=gz)
        rise = d * st['pitch']
        parts.gable((x, y), a, w, d, gz + h, rise, rnd.choice(st['roof']), overhang=0.45)
        if rnd.random() < 0.6:
            cx = x + math.cos(a) * w * rnd.uniform(-0.3, 0.3)
            cy = y + math.sin(a) * w * rnd.uniform(-0.3, 0.3)
            parts.cube((cx, cy, gz + h + rise * 0.8), (0.6, 0.6, rise * 1.2), (130, 70, 56), yaw=a)
            if smoke and rnd.random() < 0.6:
                K.smoke_puffs((cx, cy, gz + h + rise * 1.45), n=4, period=5.0, size=0.7, rise=6.0,
                              color=(200, 200, 208) if lights < 1 else (120, 124, 140), seed=i)
        if trees and rnd.random() < 0.55:
            tx = x + rnd.choice((-1, 1)) * (w / 2 + rnd.uniform(1.5, 3))
            ty = y + rnd.uniform(-d / 2, d / 2)
            if style == 'spanish':
                import scene3d as W
                W.palm((tx, ty, _ground_at(tx, ty)), h=rnd.uniform(7, 11), seed=seed * 31 + i)
            else:
                K.tree((tx, ty, _ground_at(tx, ty)), s=rnd.uniform(1.0, 1.6), kind='pine' if style in ('nordic', 'snowy') else 'round',
                       color=(70, 120, 66) if style != 'snowy' else (50, 90, 70), seed=seed * 31 + i, snow=style == 'snowy')
    blocks.finish(name, fac)
    parts.finish(name + 'roofs', T.vcol('vistavcol', rough=0.85), outline=0.05)


# ---------------------------------------------------------------------------
# a city seen from above: streets, blocks, trees and pools by day; the carpet of lights by night
# ---------------------------------------------------------------------------

def city_lights(area, z=0.05, block=60.0, lights=None, name='cityfloor', traffic=True, color=(255, 168, 80)):
    """A flat city floor over `area` (x0, x1, y0, y1): a grid of streets and blocks (roofs, trees, the odd blue
    pool) by day; by night the orange street lights run along every street, the avenues twinkle with moving
    headlights and taillights, and windows speckle the blocks — the view from a hill over a city at night."""
    lights = auto_lights() if lights is None else lights
    m, nt, out = T._nodes(name)
    B = T._NB(nt)
    n, L = nt.nodes, nt.links
    tc = n.new('ShaderNodeTexCoord')
    x, y, _ = B.sep(tc.outputs['Object'])
    bs = n.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = 0.9
    gx, gy = B.math('DIVIDE', x, block), B.math('DIVIDE', y, block)
    fx, fy = B.math('FRACT', gx), B.math('FRACT', gy)
    st = 0.07
    streetx = B.math('MAXIMUM', B.mr(fx, st, st - 0.01), B.mr(fx, 1 - st, 1 - st + 0.01))
    streety = B.math('MAXIMUM', B.mr(fy, st, st - 0.01), B.mr(fy, 1 - st, 1 - st + 0.01))
    street = B.math('MAXIMUM', streetx, streety)
    # avenues every 5 blocks are wider and busier
    ax = B.math('LESS_THAN', B.math('FRACT', B.math('DIVIDE', B.math('FLOOR', gx), 5.0)), 0.1)
    cell = n.new('ShaderNodeTexWhiteNoise')
    cell.noise_dimensions = '2D'
    B._in(cell.inputs['Vector'], B.vec(B.math('FLOOR', B.math('MULTIPLY', gx, 4.0)), B.math('FLOOR', B.math('MULTIPLY', gy, 4.0)), 0.0))
    cv = cell.outputs['Value']
    roofs = B.mix(cv, (176, 160, 140), (204, 110, 80))
    roofs = B.mix(B.math('GREATER_THAN', cv, 0.72), roofs, (96, 130, 80))  # trees and gardens
    roofs = B.mix(B.math('MULTIPLY', B.math('GREATER_THAN', cv, 0.965), 1.0), roofs, (90, 170, 210))  # a pool
    lot = B.mr(B.math('FRACT', B.math('MULTIPLY', gx, 4.0)), 0.0, 0.12)
    roofs = B.mul(B.gray(B.math('ADD', 0.75, B.math('MULTIPLY', lot, 0.25))), roofs)
    col = B.mix(street, roofs, (120, 118, 116))
    L.new(col, bs.inputs['Base Color'])
    if lights > 0:
        # lamps every 1/6 of a block along each street; windows as random specks in the blocks
        lampx = B.math('MULTIPLY', streetx, B.mr(B.math('FRACT', B.math('MULTIPLY', gy, 6.0)), 0.12, 0.0))
        lampy = B.math('MULTIPLY', streety, B.mr(B.math('FRACT', B.math('MULTIPLY', gx, 6.0)), 0.12, 0.0))
        lamp = B.math('MAXIMUM', lampx, lampy)
        spk = n.new('ShaderNodeTexWhiteNoise')
        spk.noise_dimensions = '2D'
        B._in(spk.inputs['Vector'], B.vec(B.math('FLOOR', B.math('MULTIPLY', x, 0.5)), B.math('FLOOR', B.math('MULTIPLY', y, 0.5)), 0.0))
        win = B.math('MULTIPLY', B.math('GREATER_THAN', spk.outputs['Value'], 0.93), B.math('SUBTRACT', 1.0, street))
        glow = B.add(B.mul(B.gray(lamp), color), B.mul(B.gray(B.math('MULTIPLY', win, 0.7)), (255, 224, 170)))
        if traffic:
            # headlights (white) and taillights (red) streaming along the avenues: a moving dash pattern
            tv = n.new('ShaderNodeValue')
            tv.name = 'traffic'
            T.key(tv.outputs[0], 'default_value', 0.0, 0.0, 'LINEAR')
            T.key(tv.outputs[0], 'default_value', 60.0, 60.0 * 14.0, 'LINEAR')
            dash1 = B.mr(B.math('FRACT', B.math('DIVIDE', B.math('ADD', y, tv.outputs[0]), 9.0)), 0.0, 0.25)
            dash2 = B.mr(B.math('FRACT', B.math('DIVIDE', B.math('SUBTRACT', y, tv.outputs[0]), 11.0)), 0.0, 0.25)
            side = B.math('LESS_THAN', fx, 0.5)
            av = B.math('MULTIPLY', streetx, ax)
            heads = B.math('MULTIPLY', B.math('MULTIPLY', av, side), dash1)
            tails = B.math('MULTIPLY', B.math('MULTIPLY', av, B.math('SUBTRACT', 1.0, side)), dash2)
            glow = B.add(glow, B.mul(B.gray(B.math('MULTIPLY', heads, 1.6)), (255, 250, 230)))
            glow = B.add(glow, B.mul(B.gray(B.math('MULTIPLY', tails, 1.4)), (255, 50, 40)))
        em = n.new('ShaderNodeEmission')
        em.name = 'lights'
        em.inputs['Strength'].default_value = 3.0 * lights
        L.new(glow, em.inputs['Color'])
        add = n.new('ShaderNodeAddShader')
        L.new(bs.outputs[0], add.inputs[0])
        L.new(em.outputs[0], add.inputs[1])
        L.new(add.outputs[0], out.inputs[0])
        m['lights'] = 1
        m.cycles.emission_sampling = 'NONE'
    else:
        L.new(bs.outputs[0], out.inputs[0])
    x0, x1, y0, y1 = area
    ob = T.mesh(name, T._plane(x1 - x0, y1 - y0, off=((x0 + x1) / 2, (y0 + y1) / 2, z)), m, smooth=False)
    return ob


# ---------------------------------------------------------------------------
# life in the sky
# ---------------------------------------------------------------------------

def _fly(root, a, b, period, t0=None, bob=0.0, seed=1):
    A, B_ = Vector(a), Vector(b)
    d = (B_ - A)
    root.rotation_euler = (0, 0, math.atan2(d.y, d.x) - math.pi / 2)
    o = random.Random(seed).uniform(0, period) if t0 is None else t0
    T.key(root, 'location', o, tuple(A), 'LINEAR')
    T.key(root, 'location', o + period, tuple(B_), 'LINEAR')
    T.loop(root)


def aircraft(kind, a, b, period=20.0, t0=None, s=1.0, color=None, seed=1, banner=None):
    """Something crossing the sky from a to b (world points), again every `period` seconds (t0 = when it sets
    off; None = somewhere along the way already). kind: 'biplane' (1910s-30s, spinning propeller), 'blimp' (a
    silver airship, slow), 'airliner' (1950s+, swept wings and a contrail), 'helicopter' (1960s+, spinning
    rotor), 'balloon' (a striped hot-air balloon that drifts and bobs). Points along the +Y axis of its root."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(kind, None))
    root.scale = (s, s, s)
    _fly(root, a, b, period, t0, seed=seed)
    P = lambda nm, build, c, **kw: T.prop(nm, build, c, parent=root, ol=0.06, **kw)
    if kind == 'biplane':
        c = color or (214, 56, 44)
        P('bpfus', T._cyl(0.55, 6.0, 12, r2=0.25, off=(0, 0.6, 0), axis='Y'), c)
        P('bpwing', T._box((9.0, 1.3, 0.12), off=(0, 1.4, 0.75)), (244, 232, 200))
        P('bpwing2', T._box((8.4, 1.2, 0.12), off=(0, 1.6, -0.45)), (244, 232, 200))
        for x in (-3.2, 3.2):
            P('bpstrut', T._box((0.08, 0.08, 1.2), off=(x, 1.5, 0.15)), (70, 56, 46))
        P('bptail', T._box((2.8, 0.8, 0.1), off=(0, -2.2, 0.15)), (244, 232, 200))
        P('bpfin', T._box((0.1, 0.9, 1.0), off=(0, -2.3, 0.6)), c)
        P('bpnose', T._sphere(0.42, (1, 0.6, 1), off=(0, 3.6, 0)), (60, 60, 64))
        prop = T._link(bpy.data.objects.new('bpprop', None), root)
        prop.location = (0, 3.95, 0)
        T.prop('bpblade', T._box((0.18, 0.05, 2.4)), (70, 52, 40), parent=prop, ol=0.02)
        T.key(prop, 'rotation_euler', 0.0, (0, 0, 0), 'LINEAR')
        T.key(prop, 'rotation_euler', 0.2, (0, math.tau, 0), 'LINEAR')
        T.loop(prop)
        if banner:  # a banner towed behind
            P('bpbanner', T._box((0.05, 7.0, 1.4), off=(0, -9.5, -0.4)), (250, 246, 236))
    elif kind == 'blimp':
        c = color or (206, 208, 212)
        P('blbody', T._sphere(4.0, (1, 3.2, 1), seg=32, rings=16), c)
        for k in range(4):
            fin = T.prop('blfin', T._box((0.15, 3.0, 2.6), off=(0, -10.5, 2.0)), (196, 60, 50), parent=root, ol=0.05)
            fin.rotation_euler = (0, k * math.pi / 2, 0)
        P('blgond', T._box((1.2, 3.6, 1.0), off=(0, 1.0, -4.3)), (60, 60, 66))
        P('blstripe', T._sphere(4.05, (1, 0.25, 1), seg=32, rings=16, off=(0, 2.0, 0)), (196, 60, 50))
    elif kind == 'airliner':
        c = color or (244, 244, 246)
        P('alfus', T._cyl(1.3, 26, 16, axis='Y'), c)
        P('alnose', T._sphere(1.3, (1, 2.0, 1), off=(0, 13, 0)), c)
        for sx in (-1, 1):
            w = P('alwing', T._box((14, 3.6, 0.25), off=(sx * 7.5, 0, -0.4)), (220, 222, 228))
            w.rotation_euler = (0, 0, -sx * 0.32)
            P('aleng', T._cyl(0.7, 2.6, 12, off=(sx * 5.5, 1.5, -1.3), axis='Y'), (180, 182, 188))
        P('altail', T._box((0.3, 4.0, 5.0), off=(0, -11.5, 2.6)), (40, 90, 170))
        P('alstab', T._box((9.0, 2.4, 0.2), off=(0, -11.5, 0.6)), (220, 222, 228))
        # the contrail: a long white streak that fades with distance behind the plane
        cm = T.paint('contrail', (250, 250, 252), rough=1.0)
        bs = cm.node_tree.nodes['Principled BSDF']
        bs.inputs['Emission Color'].default_value = T._rgba((250, 250, 252))
        bs.inputs['Emission Strength'].default_value = 0.35
        cm.cycles.emission_sampling = 'NONE'
        for sx in (-1, 1):
            tr = T.mesh('contrail', T._cyl(0.5, 160, 8, r2=2.4, off=(sx * 5.5, -92, -1.3), axis='Y'), cm, parent=root)
            tr.visible_shadow = False
    elif kind == 'helicopter':
        c = color or (230, 200, 60)
        P('hcbody', T._sphere(1.4, (1, 1.5, 1)), c)
        P('hcboom', T._cyl(0.3, 5.0, 8, r2=0.15, off=(0, -3.6, 0.3), axis='Y'), c)
        P('hcfin', T._box((0.1, 0.8, 1.2), off=(0, -6.0, 0.8)), c)
        for sx in (-0.9, 0.9):
            P('hcskid', T._box((0.1, 3.0, 0.1), off=(sx, 0, -1.7)), (50, 50, 54))
        rot = T._link(bpy.data.objects.new('hcrotor', None), root)
        rot.location = (0, 0, 1.7)
        T.prop('hcblade', T._box((9.0, 0.3, 0.05)), (50, 50, 54), parent=rot, ol=0.02)
        T.prop('hcblade', T._box((0.3, 9.0, 0.05)), (50, 50, 54), parent=rot, ol=0.02)
        T.key(rot, 'rotation_euler', 0.0, (0, 0, 0), 'LINEAR')
        T.key(rot, 'rotation_euler', 0.25, (0, 0, math.tau), 'LINEAR')
        T.loop(rot)
    elif kind == 'balloon':
        cols = color or rnd.choice(([(214, 56, 44), (250, 200, 60)], [(40, 110, 180), (250, 246, 236)], [(230, 120, 40), (120, 60, 160)]))
        env = T.paint(f'balloon{seed}', cols[0], rough=0.6, tex='strata', color2=[cols[0], cols[1], cols[0], cols[1]], scale=0.6)
        b = T.mesh('blenv', T._sphere(5.0, (1, 1, 1.15), seg=24, rings=14, taper=0.35), env, parent=root)
        T.outline(b, 0.06)
        P('blbasket', T._box((1.4, 1.4, 1.1), off=(0, 0, -7.6)), (140, 100, 60))
        for sx, sy in ((-0.6, -0.6), (0.6, -0.6), (0.6, 0.6), (-0.6, 0.6)):
            P('blrope', T._box((0.05, 0.05, 2.4), off=(sx, sy, -5.9)), (80, 70, 60))
        bob = T._link(bpy.data.objects.new('bob', None))
        root.parent = bob
        o = rnd.uniform(0, 4)
        for k, dz in enumerate((0.0, 1.2, 0.0)):
            T.key(bob, 'location', o + k * 3.0, (0, 0, dz))
        T.loop(bob)
    return root


def life(kind='day', center=(0, 0), radius=120.0, z=(40, 70), era='1920s', seed=1, arc=(-60, 60)):
    """A ready mix of things in the sky for an outdoor shot: a flock or two of birds, and one machine that fits
    the era (a biplane or blimp in the 1910s-30s, an airliner with its contrail or a news helicopter later, a hot-air
    balloon in the countryside). kind 'night' keeps only what shows at night."""
    import sets3d as K
    rnd = random.Random(seed)
    a0, a1 = math.radians(arc[0]), math.radians(arc[1])

    def p(a, r, zz):
        x, y = _deg_xy(center, r, a)
        return (x, y, zz)
    if kind != 'night':
        for k in range(2):
            zz = rnd.uniform(18, 30)
            K.flock(p(a0 - 0.2, radius * 0.5, zz), p(a1 + 0.2, radius * 0.45, zz + 3), n=rnd.choice((5, 7)), period=rnd.uniform(9, 14),
                    s=2.6, seed=seed + k)
    yr = int(era[:4]) if era[:4].isdigit() else 2000
    zz = rnd.uniform(*z)
    if kind == 'night':
        return
    if era == 'village':
        aircraft('balloon', p(a0, radius, zz * 0.7), p(a1, radius * 1.1, zz * 0.75), period=80.0, seed=seed)
    elif yr < 1900:
        return
    elif yr < 1945:
        aircraft(rnd.choice(('biplane', 'blimp')), p(a0 - 0.3, radius * 1.2, zz), p(a1 + 0.3, radius * 1.1, zz + 4), period=26.0, seed=seed)
    else:
        aircraft(rnd.choice(('airliner', 'helicopter')), p(a0 - 0.3, radius * 2.2, zz * 2.5), p(a1 + 0.3, radius * 2.0, zz * 2.6),
                 period=40.0, seed=seed, s=1.0)
