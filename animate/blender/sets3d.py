"""Reusable 3D set pieces for toon3d: buildings, hills, trees, roads, cars, interiors.

All pieces are built from simple meshes with painterly materials and ink
outlines, so they sit in the same world as the characters.
"""
import math
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh
from mathutils import Vector, noise

import paint2d
import toon3d as T
from cars3d import sedan, drive, seat, put_in, car_paint, car_glass, chrome, WHEELS, SEATS  # noqa: F401  (K.sedan, K.drive …)


def _grid(w, h, nx, ny, height=None, off=(0, 0, 0), tri=False):
    """A w x h grid of nx x ny cells (heights from height(x, y)); tri=True splits every cell into the two
    triangles (corner 0, 1, 2) and (0, 2, 3), so a height lookup can match the drawn surface exactly."""
    def b(bm):
        for j in range(ny + 1):
            for i in range(nx + 1):
                x = -w / 2 + w * i / nx
                y = -h / 2 + h * j / ny
                z = height(x + off[0], y + off[1]) if height else 0
                bm.verts.new((x + off[0], y + off[1], z + off[2]))
        bm.verts.ensure_lookup_table()
        for j in range(ny):
            for i in range(nx):
                a = j * (nx + 1) + i
                q = (bm.verts[a], bm.verts[a + 1], bm.verts[a + nx + 2], bm.verts[a + nx + 1])
                if tri:
                    bm.faces.new(q[:3])
                    bm.faces.new((q[0], q[2], q[3]))
                else:
                    bm.faces.new(q)
    return b


def hills(size=400, flat_r=30, amp=18, scale=0.012, color=(110, 160, 70), color2=(70, 120, 50), seed=2, center=(0, 0)):
    """Rolling hills that stay flat near `center` (radius flat_r) so the set can sit there."""
    def h(x, y):
        d = math.hypot(x - center[0], y - center[1])
        k = min(1, max(0, (d - flat_r) / (flat_r * 1.5)))
        return amp * k * (noise.noise(Vector((x * scale + seed, y * scale, 0))) * 0.8 + 0.6 * noise.noise(Vector((x * scale * 3, y * scale * 3 + seed, 1))) + 0.4)
    m = T.paint('hills', color, rough=0.95, tex='noise', color2=color2, scale=0.08)
    n = 80
    step = size / n
    H = [[h(-size / 2 + size * i / n, -size / 2 + size * j / n) for i in range(n + 1)] for j in range(n + 1)]

    def drawn(x, y):  # height of the drawn triangles (not of the smooth noise), so nothing sinks into them
        u, v = (x + size / 2) / step, (y + size / 2) / step
        if not (0 <= u <= n and 0 <= v <= n):
            return None
        i, j = min(int(u), n - 1), min(int(v), n - 1)
        fu, fv = u - i, v - j
        a, b, c, d = H[j][i], H[j][i + 1], H[j + 1][i + 1], H[j + 1][i]
        z = a + fu * (b - a) + fv * (c - b) if fu >= fv else a + fv * (d - a) + fu * (c - d)
        return z - 0.12
    T.TERRAIN.append(drawn)
    return T.mesh('hills', _grid(size, size, n, n, lambda x, y: H[round((y + size / 2) / step)][round((x + size / 2) / step)],
                                 off=(0, 0, -0.12), tri=True), m)


def ground_z(x, y):
    """Height of the hills at (x, y) in the current shot (0 where there are none)."""
    zs = [z for z in (f(x, y) for f in T.TERRAIN) if z is not None]
    return max(zs + [0.0])


def tree(loc, s=1.0, kind='round', color=(80, 140, 60), seed=0, snow=False):
    """A cartoon tree: a tapered trunk with a root flare and two or three limbs, and a lumpy crown of clustered
    leaf puffs, darker underneath and sunlit on top (vertex colours); kind 'pine': stacked jagged tiers."""
    rnd = random.Random(seed)
    gz = loc[2] if len(loc) > 2 else 0.0
    bark = T.paint('bark', (104, 72, 46), rough=0.9, tex='noise', color2=(78, 52, 34), scale=8)
    trunk = T.prop('trunk', T._cyl(0.16 * s, 2.1 * s, 12, r2=0.09 * s, off=(0, 0, 1.05 * s)), (104, 72, 46), loc=loc, ol=0.012 * s, mat=bark)
    T.prop('flare', T._cyl(0.28 * s, 0.3 * s, 12, r2=0.15 * s, off=(0, 0, 0.15 * s)), (104, 72, 46), loc=loc, ol=0.01 * s, mat=bark)
    base = tuple(color)
    if kind == 'pine':
        def pine(bm):
            col = bm.loops.layers.color.new('Col')
            tiers = rnd.randint(4, 5)
            for j in range(tiers):
                k = 1 - j / (tiers + 0.6)
                r1, z0, dep = 1.35 * s * k, (1.3 + j * 0.78) * s, 1.25 * s
                g = bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r1, radius2=0.0, depth=dep)
                for i, v in enumerate(g['verts']):
                    if v.co.z < -dep * 0.4:  # a jagged, drooping rim
                        a = math.atan2(v.co.y, v.co.x)
                        j2 = 1 + 0.16 * (1 if (int((a + 3.2) / 0.393) % 2) else -1)
                        v.co.x, v.co.y, v.co.z = v.co.x * j2, v.co.y * j2, v.co.z - 0.12 * s * (j2 > 1)
                    v.co += Vector((0, 0, z0 + dep / 2))
                T.paint_verts(bm, g['verts'], lambda v, j=j: tuple(min(255, c * (0.62 + 0.38 * (j / tiers) + (0.3 if snow and v.normal.z > 0.45 else 0)) +
                                                                       (120 if snow and v.normal.z > 0.45 else 0)) for c in base), col)
        ob = T.mesh('pine', pine, T.vcol('leafvcol'), loc=loc)
        T.outline(ob, 0.02 * s)
        return trunk
    for k in range(rnd.randint(2, 3)):  # limbs reaching into the crown
        a = rnd.uniform(0, 2 * math.pi) + k * 2.1
        T.prop('limb', T._cyl(0.06 * s, 1.1 * s, 8, r2=0.03 * s, off=(0, 0, 0.55 * s)), (104, 72, 46),
               loc=(loc[0], loc[1], gz + rnd.uniform(1.4, 1.9) * s), rot=(math.sin(a) * 0.8, -math.cos(a) * 0.8, 0), ol=0.008 * s, mat=bark)
    cz = 3.0 * s

    def crown(bm):
        col = bm.loops.layers.color.new('Col')
        n = rnd.randint(8, 12)
        for i in range(n):
            th, ph = rnd.uniform(0, 2 * math.pi), rnd.uniform(-0.5, 1.2)
            d = rnd.uniform(0.4, 1.0)
            o = Vector((math.cos(th) * math.cos(ph) * 1.15 * d * s, math.sin(th) * math.cos(ph) * 1.15 * d * s, math.sin(ph) * 0.85 * d * s + cz))
            pr = s * rnd.uniform(0.55, 0.9) * (1.15 if i == 0 else 1.0)
            if i == 0:
                o = Vector((0, 0, cz))
            g = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=pr)
            tint = rnd.uniform(0.9, 1.1)
            for v in g['verts']:
                j = 1 + rnd.uniform(-0.09, 0.09)
                v.co = v.co * j + o
            def c_of(v, tint=tint):
                up = max(-1.0, min(1.0, (v.co.z - cz) / (1.4 * s)))
                nz = v.normal.z
                f = (0.66 + 0.26 * up + 0.16 * nz) * tint
                return tuple(min(255, c * f + (14 if nz > 0.6 else 0)) for c in base)
            T.paint_verts(bm, g['verts'], c_of, col)
    ob = T.mesh('crown', crown, T.vcol('leafvcol'), loc=loc)
    T.outline(ob, 0.022 * s)
    return trunk


def road(points, width=6.0, color=(70, 70, 75), line=(240, 220, 120), z=0.02, dashes=True, tex=None, color2=None, scale=None):
    """A ribbon road through 2D points. tex: None = 'asphalt' for a grey road (speckled tar, patches, cracks),
    'noise' for a dirt or coloured one; or 'cobble', 'stone', … (toon3d.paint)."""
    grey = max(color) - min(color) < 18 and sum(color) / 3 < 120
    tex = tex or ('asphalt' if grey else 'noise')
    pts = [Vector((p[0], p[1], z)) for p in points]

    def b(bm):
        vs = []
        for i, p in enumerate(pts):
            a = pts[max(0, i - 1)]
            c = pts[min(len(pts) - 1, i + 1)]
            d = (c - a).normalized()
            nrm = Vector((-d.y, d.x, 0)) * width / 2
            vs.append((bm.verts.new(p - nrm), bm.verts.new(p + nrm)))
        for i in range(len(vs) - 1):
            bm.faces.new((vs[i][0], vs[i + 1][0], vs[i + 1][1], vs[i][1]))
    sc = scale or {'asphalt': 1.2, 'cobble': 4.0, 'stone': 3.0}.get(tex, 3)
    r = T.mesh('road', b, T.paint('road' + tex, color, rough=0.9, tex=tex, color2=color2 or tuple(v * 0.8 for v in color), scale=sc), smooth=False)
    if dashes:
        lm = T.paint('roadline', line, rough=0.6)
        for i in range(len(pts) - 1):
            a, c = pts[i], pts[i + 1]
            L = (c - a).length
            d = (c - a).normalized()
            k = 0.0
            while k < L:
                p = a + d * (k + 1.0)
                ang = math.atan2(d.y, d.x)
                T.mesh('dash', T._box((1.6, 0.16, 0.01), off=(0, 0, 0.0)), lm, loc=(p.x, p.y, z + 0.01), rot=(0, 0, ang), smooth=False)
                k += 4.0
    return r


def building(at=(0, 0, 0), w=8, d=6, h=3.2, wall=(235, 225, 200), trim=(150, 60, 50), roof=(120, 50, 40), windows=2,
             door=True, sign=None, sign_color=((200, 40, 35), (255, 245, 220)), awning=None, porch=False, glow=False, yaw=0.0,
             walls='siding', details=True, chimney=None, smoke=False, vane=False, signs=2, flowers=True, seed=None):
    """A small storefront facing -Y. Returns the root empty.
    walls: 'siding' (wooden boards), 'brick' or 'plain'. details: gutters, window bars, curtains, flower boxes,
    tin signs, a door lantern and steps; chimney (True/False/None = by chance) with optional smoke; vane: a
    rooster weather vane on the roof."""
    root = T._link(bpy.data.objects.new('bld', None))
    root.location = at
    root.rotation_euler = (0, 0, yaw)
    if walls == 'plain':
        wm = T.paint('wall', wall, rough=0.9, tex='noise', color2=tuple(v * 0.88 for v in wall), scale=1.2)
    elif walls == 'brick':
        wm = T.paint('wall', wall, rough=0.9, tex='brick', color2=tuple(v * 0.84 for v in wall))
    else:
        wm = T.paint('wall', wall, rough=0.85, tex='siding', color2=tuple(v * 0.9 for v in wall), scale=5)
    body = T.mesh('walls', T._box((w, d, h), off=(0, d / 2, h / 2)), wm, parent=root, smooth=False)
    T.outline(body, 0.03)
    rm = T.paint('roof', roof, rough=0.8, tex='shingles', color2=tuple(v * 0.82 for v in roof), scale=4)
    rf = T.mesh('roof', T._box((w + 0.6, d + 0.6, 0.3), off=(0, d / 2, h + 0.15)), rm, parent=root, smooth=False)
    T.outline(rf, 0.03)
    tm = T.paint('trim', trim, rough=0.7)
    T.mesh('base', T._box((w + 0.1, 0.1, 0.35), off=(0, -0.05, 0.17)), tm, parent=root, smooth=False)
    glass = T.paint('glass', (40, 60, 90), rough=0.08, spec=0.9) if not glow else T.flat('glassglow', (255, 200, 120), 1.6)
    xs = [(-w / 2 + w * (i + 0.5) / windows) for i in range(windows)] if windows else []
    for x in xs:
        if door and abs(x) < 1.0:
            continue
        T.mesh('win', T._box((1.5, 0.06, 1.3), off=(x, -0.03, 1.55)), glass, parent=root, smooth=False)
        fr = T.mesh('winf', T._box((1.7, 0.08, 1.5), off=(x, -0.0, 1.55)), tm, parent=root, smooth=False)
        T.outline(fr, 0.015)
        T.mesh('sill', T._box((1.9, 0.25, 0.1), off=(x, -0.1, 0.82)), tm, parent=root, smooth=False)
    if door:
        dm = T.paint('door', trim, rough=0.7, tex='wood', scale=6)
        dr = T.mesh('door', T._box((1.1, 0.08, 2.2), off=(0, -0.04, 1.1)), dm, parent=root, smooth=False)
        T.outline(dr, 0.015)
        T.mesh('knob', T._sphere(0.06), T.paint('brass', (220, 180, 60), rough=0.3), loc=(0.38, -0.12, 1.1), parent=root)
    if sign:
        p = paint2d.sign(sign, 1400, 300, bg=sign_color[0], fg=sign_color[1], border=(40, 25, 20))
        T.picture('sign', p, min(w * 0.85, 7), min(w * 0.85, 7) * 300 / 1400, loc=(0, -0.12, h + 0.75), parent=root, frame=(60, 40, 30))
    if awning:
        am = T.paint('awning', awning, rough=0.8)
        aw = T.mesh('awning', T._box((w * 0.9, 1.2, 0.08), off=(0, -0.55, 0)), am, loc=(0, 0, 2.6), rot=(math.radians(-18), 0, 0), parent=root, smooth=False)
        T.outline(aw, 0.015)
    if porch:
        pm = T.paint('porch', (140, 100, 65), rough=0.85, tex='wood', scale=5)
        T.mesh('porchfloor', T._box((w + 1, 2.2, 0.15), off=(0, -1.1, 0.08)), pm, parent=root, smooth=False)
        for x in (-w / 2, -w / 6, w / 6, w / 2):
            T.prop('post', T._box((0.14, 0.14, 2.9), off=(0, 0, 1.45)), (240, 235, 220), loc=(x, -2.1, 0), parent=root, ol=0.01)
        T.prop('porchroof', T._box((w + 1.2, 2.5, 0.12), off=(0, -1.1, 0)), roof, loc=(0, 0, 2.95), rot=(math.radians(-8), 0, 0), parent=root, ol=0.02,
               tex='shingles', color2=tuple(v * 0.82 for v in roof))
        pm2 = T.paint('steps', (125, 90, 60), rough=0.85, tex='wood', scale=6)
        st = T.mesh('step', T._box((1.8, 0.4, 0.08), off=(0, -2.4, 0.04)), pm2, parent=root, smooth=False)
        T.outline(st, 0.006)
    if details:
        rnd = random.Random(seed if seed is not None else int(abs(at[0]) * 7 + abs(at[1]) * 13 + w))
        _dress_building(root, w, d, h, [x for x in xs if not (door and abs(x) < 1.0)], door, porch, trim, rnd,
                        chimney if chimney is not None else rnd.random() < 0.6, smoke, vane, signs, flowers, at, yaw)
    return root


TIN_SIGNS = [('COLD\nDRINKS', (200, 40, 35), (255, 245, 225)), ('ICE', (40, 100, 170), (255, 255, 250)),
             ('FRESH\nEGGS', (245, 215, 90), (110, 50, 20)), ('MOTOR\nOIL', (30, 120, 70), (250, 240, 210)),
             ('GROCERIES', (240, 235, 220), (170, 40, 35)), ('HOT\nCOFFEE', (90, 50, 30), (250, 225, 170)),
             ('PIES', (230, 120, 40), (255, 245, 225)), ('BAIT', (60, 70, 80), (240, 220, 120))]
CURTAINS = [(220, 60, 50), (240, 230, 200), (90, 140, 200), (235, 190, 80), (120, 170, 110)]


def _dress_building(root, w, d, h, xs, door, porch, trim, rnd, chimney, smoke, vane, signs, flowers, at, yaw):
    """The small things that make a box a building."""
    tm = T.paint('trim2', trim, rough=0.7)
    gm = T.paint('gutter', (150, 150, 152), rough=0.35)
    T.mesh('gutter', T._cyl(0.07, w + 0.6, 12, axis='X', off=(0, -0.38, h + 0.03)), gm, parent=root)
    sx = -w / 2 - 0.12
    T.mesh('spout', T._cyl(0.045, h + 0.05, 10, off=(sx, -0.2, h / 2)), gm, parent=root)
    T.mesh('spoutfoot', T._cyl(0.05, 0.3, 10, axis='Y', off=(sx, -0.33, 0.12)), gm, parent=root)
    cm = T.paint('curtain', CURTAINS[rnd.randrange(len(CURTAINS))], rough=0.95, tex='brush', scale=14)
    fb = T.paint('flowerbox', (130, 90, 55), rough=0.85, tex='wood', scale=8)
    leaf = T.paint('fbleaf', (70, 130, 55), rough=0.8)
    blooms = [T.paint(f'bloom{i}', c, rough=0.6) for i, c in enumerate([(230, 50, 60), (250, 210, 60), (245, 245, 240), (240, 120, 170)])]
    for x in xs:
        for (bw, bh) in ((0.05, 1.3), (1.5, 0.05)):  # window bars
            T.mesh('munt', T._box((bw, 0.1, bh), off=(x, -0.05, 1.55)), tm, parent=root, smooth=False)
        for side in (-1, 1):  # gathered curtains and a valance, just behind the glass
            T.mesh('curtain', T._box((0.34, 0.02, 1.18), off=(x + side * 0.56, -0.075, 1.56)), cm, parent=root, smooth=False)
        T.mesh('valance', T._box((1.5, 0.03, 0.18), off=(x, -0.08, 2.1)), cm, parent=root, smooth=False)
        if flowers:
            b = T.mesh('fbox', T._box((1.4, 0.28, 0.22), off=(x, -0.32, 0.68)), fb, parent=root, smooth=False)
            T.outline(b, 0.008)
            for k in range(11):
                px, py = x + rnd.uniform(-0.62, 0.62), -0.32 + rnd.uniform(-0.08, 0.08)
                T.mesh('fbl', T._ico(rnd.uniform(0.07, 0.1), 1, 0.2, seed=k), leaf, loc=(px, py, 0.82), parent=root)
                T.mesh('fbb', T._ico(rnd.uniform(0.045, 0.06), 1, 0.1, seed=k), blooms[k % 4], loc=(px + 0.02, py - 0.04, 0.9 + rnd.uniform(0, 0.06)), parent=root)
    # free stretches of wall between the door and the windows get tin signs
    taken = ([(-0.62, 0.62)] if door else []) + [(x - 0.9, x + 0.9) for x in xs]
    spots, x0 = [], -w / 2 + 0.15
    for a, b in sorted(taken) + [(w / 2 - 0.15, w / 2)]:
        if a - x0 > 0.75:
            spots.append(((x0 + a) / 2, a - x0))
        x0 = max(x0, b)
    rnd.shuffle(spots)
    for cx, gap in spots[:signs]:
        txt, bg, fg = TIN_SIGNS[rnd.randrange(len(TIN_SIGNS))]
        sw = min(0.85, gap - 0.15)
        p = paint2d.sign(txt, 600, 420, bg=bg, fg=fg, border=fg)
        T.picture('tinsign', p, sw, sw * 0.7, loc=(cx, -0.03, 1.95 + rnd.uniform(-0.1, 0.15)), rot=(0, rnd.uniform(-0.06, 0.06), 0),
                  parent=root, frame=(90, 90, 92), thick=0.012)
    if door:  # a lantern beside the door
        lx = 0.82
        T.prop('lanternarm', T._box((0.04, 0.22, 0.04), off=(0, -0.11, 0)), (40, 40, 42), loc=(lx, 0, 2.45), parent=root, ol=0.0)
        T.prop('lanterncap', T._cyl(0.11, 0.06, 8, r2=0.03, off=(0, 0, 0.17)), (40, 40, 42), loc=(lx, -0.22, 2.4), parent=root, ol=0.004)
        T.mesh('lanternglass', T._cyl(0.08, 0.26, 8, off=(0, 0, 0.0)), T.flat('lanternglow', (255, 220, 150), 1.4), loc=(lx, -0.22, 2.33), parent=root)
    if chimney:
        cx, cy = (w * 0.3 if rnd.random() < 0.5 else -w * 0.3), d * 0.62
        bm_ = T.paint('chimbrick', (150, 70, 55), rough=0.9, tex='brick', color2=(125, 58, 45))
        c = T.mesh('chimney', T._box((0.6, 0.6, 1.4), off=(cx, cy, h + 0.3 + 0.7)), bm_, parent=root, smooth=False)
        T.outline(c, 0.012)
        T.prop('chimcap', T._box((0.74, 0.74, 0.1), off=(cx, cy, h + 0.3 + 1.42)), (90, 85, 80), parent=root, ol=0.008)
        if smoke:
            c_, s_ = math.cos(yaw), math.sin(yaw)
            smoke_puffs((at[0] + cx * c_ - cy * s_, at[1] + cx * s_ + cy * c_, at[2] + h + 1.9))
    if vane:
        weather_vane((0, d * 0.5, h + 0.3), root)


def weather_vane(loc, parent=None, t_period=9.0):
    """A rooster weather vane that swings slowly in the wind."""
    blk = T.black()
    T.mesh('vanepole', T._cyl(0.025, 1.1, 8, off=(0, 0, 0.55)), blk, loc=loc, parent=parent)
    for (sx, sy) in ((0.5, 0.02), (0.02, 0.5)):  # N-S-E-W arms
        T.mesh('vanearm', T._box((sx, sy, 0.02)), blk, loc=(loc[0], loc[1], loc[2] + 0.75), parent=parent)
    pivot = T._link(bpy.data.objects.new('vanepivot', None), parent)
    pivot.location = (loc[0], loc[1], loc[2] + 1.1)
    pts = [(-0.30, 0.00), (-0.10, 0.02), (0.05, 0.0), (0.16, 0.05), (0.22, 0.15), (0.29, 0.20), (0.26, 0.25), (0.21, 0.28),
           (0.19, 0.34), (0.14, 0.31), (0.12, 0.25), (0.09, 0.17), (-0.04, 0.19), (-0.16, 0.30), (-0.26, 0.42), (-0.33, 0.36),
           (-0.29, 0.25), (-0.36, 0.17), (-0.31, 0.08)]

    def b(bm):
        vs = [bm.verts.new((x, 0, z)) for x, z in pts]
        f = bm.faces.new(vs)
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]:
            v.co.y += 0.02
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    T.mesh('rooster', b, blk, loc=(0, 0, 0), parent=pivot, smooth=False)
    T.mesh('vanearrow', T._box((0.9, 0.015, 0.03), off=(0, 0.01, -0.02)), blk, parent=pivot)
    for k, a in enumerate((0, 22, -8, 30, 0)):
        T.key(pivot, 'rotation_euler', k * t_period / 4, (0, 0, math.radians(a)))
    T.loop(pivot)
    return pivot


# --------------------------------------------------------------------------
# life: hens, birds, smoke, steam, dust
# --------------------------------------------------------------------------

def hen(loc, yaw=0.0, color=(250, 248, 240), seed=0):
    """A farmyard hen that keeps pecking at the ground (and looks around between pecks)."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('hen', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    piv = T._link(bpy.data.objects.new('henpivot', None), root)
    piv.location = (0, 0, 0.12)
    body = T.paint('henbody', color, rough=0.9, tex='noise', color2=tuple(c * 0.82 for c in color), scale=16)
    red = T.paint('comb', (215, 40, 35), rough=0.5)
    yel = T.paint('beak', (240, 175, 40), rough=0.5)
    T.outline(T.mesh('hen', T._sphere(0.15, (0.8, 1.15, 0.8), seg=20, rings=10), body, loc=(0, 0.02, 0.12), parent=piv), 0.008)
    T.outline(T.mesh('hentail', T._sphere(0.1, (0.45, 0.8, 1.0), seg=14, rings=8), body, loc=(0, 0.17, 0.24), rot=(math.radians(-35), 0, 0), parent=piv), 0.006)
    wing = T.paint('henwing', tuple(c * 0.86 for c in color), rough=0.9)
    for sx in (-1, 1):
        T.mesh('henwing', T._sphere(0.09, (0.3, 1.0, 0.6), seg=12, rings=8), wing, loc=(sx * 0.11, 0.04, 0.13), parent=piv)
        T.mesh('heneye', T._sphere(0.012, seg=8, rings=6), T.black(), loc=(sx * 0.05, -0.19, 0.29), parent=piv)
    T.outline(T.mesh('henhead', T._sphere(0.07, seg=16, rings=8), body, loc=(0, -0.15, 0.27), parent=piv), 0.006)
    for i in range(3):
        T.mesh('comb', T._sphere(0.026, seg=8, rings=6), red, loc=(0, -0.11 - 0.028 * i, 0.335 + (0.012 if i == 1 else 0)), parent=piv)
    T.mesh('wattle', T._sphere(0.02, (0.7, 1, 1.5), seg=8, rings=6), red, loc=(0, -0.2, 0.22), parent=piv)
    T.mesh('beak', T._cyl(0.0, 0.07, 8, r2=0.025, axis='Y', off=(0, -0.235, 0.265)), yel, parent=piv)
    for sx in (-0.05, 0.05):
        T.mesh('henleg', T._cyl(0.012, 0.14, 6, off=(sx, 0.0, 0.07)), yel, parent=root)
        T.mesh('henfoot', T._box((0.05, 0.09, 0.012), off=(sx, -0.02, 0.006)), yel, parent=root)
    # one cycle: stand, peck-peck, stand, look around
    per = rnd.uniform(1.8, 2.8)
    o = rnd.uniform(0, per)
    seq = [(0.0, 0, 0), (0.45, 0, 0), (0.55, 48, 0), (0.65, 20, 0), (0.75, 48, 0), (0.88, 0, 0), (1.3, 0, 25), (1.6, 0, -15), (per, 0, 0)]
    for t, pitch, look in seq:
        T.key(piv, 'rotation_euler', o + t, (math.radians(-pitch), 0, math.radians(look)))
    T.loop(piv)
    return root


def hens(spots, seed=1):
    """A few hens at (x, y[, yaw]) spots, white and brown."""
    rnd = random.Random(seed)
    cols = [(250, 248, 240), (250, 248, 240), (185, 110, 55), (150, 80, 40)]
    return [hen((p[0], p[1], 0), p[2] if len(p) > 2 else rnd.uniform(0, 6.28), cols[i % 4], seed=seed * 10 + i) for i, p in enumerate(spots)]


def _bird(name, mat, parent, s=1.0, flap=None, seed=0):
    """A small dark bird; flap = wingbeat period (s) for a flying one, None for a perched one."""
    b = T.mesh(name, T._sphere(0.07 * s, (0.75, 1.4, 0.8), seg=10, rings=6), mat, parent=parent, smooth=True)
    T.mesh(name + 'h', T._sphere(0.045 * s, seg=8, rings=6), mat, loc=(0, -0.09 * s, 0.05 * s), parent=b)
    T.mesh(name + 't', T._box((0.05 * s, 0.1 * s, 0.01 * s), off=(0, 0.12 * s, 0.01 * s)), mat, parent=b)
    if flap:
        rnd = random.Random(seed)
        o = rnd.uniform(0, flap)
        for sx in (-1, 1):
            wpiv = T._link(bpy.data.objects.new(name + 'wp', None), b)
            T.mesh(name + 'w', T._box((0.22 * s, 0.07 * s, 0.008 * s), off=(sx * 0.12 * s, 0, 0)), mat, parent=wpiv)
            for k, a in enumerate((35, -30, 35)):
                T.key(wpiv, 'rotation_euler', o + k * flap / 2, (0, math.radians(a * sx), 0))
            T.loop(wpiv)
    return b


def flock(a, b, n=7, period=10.0, s=3.0, seed=1, color=(45, 42, 50)):
    """A V of birds crossing the sky from a to b (world points), again and again every `period` seconds."""
    rnd = random.Random(seed)
    m = T.paint('birds', color, rough=0.9)
    root = T._link(bpy.data.objects.new('flock', None))
    A, B = Vector(a), Vector(b)
    d = (B - A).normalized()
    root.rotation_euler = (0, 0, math.atan2(d.y, d.x) + math.pi / 2)
    o = rnd.uniform(0, period)
    T.key(root, 'location', o, tuple(A), 'LINEAR')
    T.key(root, 'location', o + period, tuple(B), 'LINEAR')
    T.loop(root)
    for i in range(n):
        k = (i + 1) // 2
        side = -1 if i % 2 else 1
        bd = _bird('fbird', m, root, s=s, flap=rnd.uniform(0.28, 0.4), seed=seed * 7 + i)
        bd.location = (side * k * 0.7 * s, k * 0.6 * s, rnd.uniform(-0.15, 0.15) * s)
    return root


def smoke_puffs(loc, n=6, period=4.0, size=0.45, rise=4.0, color=(232, 228, 222), seed=1):
    """Puffs of chimney smoke that swell, drift and vanish, forever."""
    rnd = random.Random(seed)
    m = T.paint('smoke', color, rough=1.0)
    m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = T._rgba(color)
    m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.25
    m.cycles.emission_sampling = 'NONE'
    x, y, z = loc
    for i in range(n):
        p = T.mesh('puff', T._ico(size, 2, 0.15, seed=i), m, smooth=True)
        p.visible_shadow = False
        o = i * period / n
        dx = rnd.uniform(0.8, 1.6)
        T.key(p, 'location', o, (x, y, z), 'LINEAR')
        T.key(p, 'location', o + period, (x + dx, y + 0.3, z + rise), 'LINEAR')
        T.key(p, 'scale', o, (0.25, 0.25, 0.25))
        T.key(p, 'scale', o + period * 0.6, (1.1, 1.1, 1.0))
        T.key(p, 'scale', o + period * 0.98, (0.0, 0.0, 0.0))
        T.key(p, 'scale', o + period, (0.0, 0.0, 0.0), 'CONSTANT')
        T.loop(p)


def steam(loc, n=4, period=2.2, size=0.06, rise=0.5, seed=2):
    """Wisps of steam over a pot, a cup or a plate of hot chicken."""
    smoke_puffs(loc, n=n, period=period, size=size, rise=rise, color=(250, 250, 250), seed=seed)


def motes(area, n=70, color=(255, 236, 190), size=0.0055, seed=3):
    """Dust in the light: tiny glowing specks that drift slowly (area = x0, x1, y0, y1, z0, z1)."""
    rnd = random.Random(seed)
    m = T.flat('motes', color, 1.15)

    def b(bm):
        for i in range(n):
            g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=size * rnd.uniform(0.6, 1.4))
            c = Vector((rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3]), rnd.uniform(area[4], area[5])))
            for v in g['verts']:
                v.co += c
    ob = T.mesh('motes', b, m, smooth=True)
    for v in ('visible_shadow', 'visible_diffuse', 'visible_glossy'):
        setattr(ob, v, False)
    o = rnd.uniform(0, 8)
    for k, (dx, dy, dz) in enumerate(((0, 0, 0), (0.25, 0.1, 0.12), (0.1, -0.15, 0.25), (0, 0, 0))):
        T.key(ob, 'location', o + k * 3.0, (dx, dy, dz))
    T.loop(ob)
    return ob


# --------------------------------------------------------------------------
# small roadside and farm things
# --------------------------------------------------------------------------

def mailbox(loc, yaw=0.0, color=(70, 90, 140), flag=(210, 40, 35)):
    root = T._link(bpy.data.objects.new('mailbox', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('mbpost', T._box((0.1, 0.1, 1.05), off=(0, 0, 0.52)), (120, 85, 55), parent=root, ol=0.006, tex='wood', scale=6)
    T.prop('mbbox', T._box((0.26, 0.5, 0.22), off=(0, 0, 1.15), bevel=0.06), color, parent=root, ol=0.008, rough=0.4)
    T.prop('mbflag', T._box((0.02, 0.12, 0.08), off=(0.14, 0.12, 1.3)), flag, parent=root, ol=0.003)
    return root


def hay_bale(loc, yaw=0.0, s=1.0, parent=None):
    return T.prop('hay', T._cyl(0.6 * s, 1.2 * s, 24, axis='X', off=(0, 0, 0.6 * s)), (220, 185, 95), loc=loc, rot=(0, 0, yaw), ol=0.012,
                  tex='brush', color2=(175, 140, 60), scale=10, parent=parent)


def tire(loc, yaw=0.0, lean=0.25):
    T.prop('tire', T._cyl(0.36, 0.22, 20, axis='X', off=(0, 0, 0.36)), (35, 35, 38), loc=loc, rot=(0, lean, yaw), ol=0.008, rough=0.8)


def milk_can(loc, color=(200, 200, 205)):
    T.prop('milkcan', T._cyl(0.17, 0.5, 16, off=(0, 0, 0.25)), color, loc=loc, ol=0.006, rough=0.35)
    T.prop('milkneck', T._cyl(0.17, 0.14, 16, r2=0.08, off=(0, 0, 0.57)), color, loc=loc, ol=0.005, rough=0.35)
    T.prop('milklid', T._cyl(0.09, 0.05, 16, off=(0, 0, 0.66)), color, loc=loc, ol=0.004, rough=0.35)


def hydrant(loc, color=(205, 45, 38)):
    T.prop('hydrant', T._cyl(0.12, 0.6, 14, off=(0, 0, 0.3)), color, loc=loc, ol=0.008, rough=0.45)
    T.prop('hydtop', T._sphere(0.13, (1, 1, 0.7), seg=14, rings=8), color, loc=(loc[0], loc[1], loc[2] + 0.62), ol=0.006, rough=0.45)
    T.prop('hydarm', T._cyl(0.05, 0.36, 10, axis='X', off=(0, 0, 0.42)), color, loc=loc, ol=0.004, rough=0.45)


def trash_can(loc, color=(140, 145, 150)):
    T.prop('trash', T._cyl(0.26, 0.8, 18, off=(0, 0, 0.4)), color, loc=loc, ol=0.008, rough=0.4, tex='stripes', color2=tuple(c * 0.85 for c in color), scale=40)
    T.prop('trashlid', T._cyl(0.29, 0.06, 18, off=(0, 0, 0.83)), color, loc=loc, ol=0.005, rough=0.4)


def pickup(loc, yaw=0.0, color=(110, 140, 120), s=1.0):
    """An old farm pickup truck (generic)."""
    root = T._link(bpy.data.objects.new('pickup', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    c2 = tuple(v * 0.8 for v in color)
    T.prop('pkhood', T._box((1.5, 1.5, 0.6), off=(0, -1.35, 0.85), bevel=0.18), color, parent=root, ol=0.018, rough=0.5)
    T.prop('pkcab', T._box((1.55, 1.2, 1.05), off=(0, -0.1, 1.1), bevel=0.15), color, parent=root, ol=0.018, rough=0.5)
    T.mesh('pkwin', T._box((1.45, 1.22, 0.42), off=(0, -0.1, 1.38)), T.paint('pkglass', (40, 55, 80), rough=0.05, spec=0.9), parent=root, smooth=False)
    bed = T.paint('pkbed', c2, rough=0.6)
    for (sx, sy, ox, oy) in ((1.55, 0.06, 0, 2.05), (0.06, 1.5, -0.75, 1.3), (0.06, 1.5, 0.75, 1.3)):
        T.outline(T.mesh('pkbedwall', T._box((sx, sy, 0.45), off=(ox, oy, 0.85)), bed, parent=root, smooth=False), 0.01)
    T.mesh('pkbedfloor', T._box((1.5, 1.5, 0.06), off=(0, 1.3, 0.62)), T.paint('pkbedf', (110, 80, 55), rough=0.8, tex='wood', scale=8), parent=root, smooth=False)
    for x in (-0.78, 0.78):
        for y in (-1.35, 1.35):
            T.prop('pkwheel', T._cyl(0.36, 0.24, 20, axis='X', off=(x, y, 0.36)), (28, 28, 30), parent=root, ol=0.01, rough=0.6)
            T.prop('pkfender', T._sphere(1, (0.25, 0.6, 0.3), seg=16, rings=8, off=(x, y, 0.62)), c2, parent=root, ol=0.012, rough=0.5)
    for x in (-0.5, 0.5):
        T.prop('pklamp', T._sphere(0.13, seg=12, rings=8), (250, 240, 200), loc=(x, -2.1, 1.0), parent=root, ol=0.008, rough=0.2)
    hay_bale((0, 1.3, 0.65), yaw=0.0, s=0.55, parent=root)
    return root


# --------------------------------------------------------------------------
# the big picture: farm fields, a forest line, a town on the horizon
# --------------------------------------------------------------------------

FIELD_COLS = [((205, 180, 90), (170, 140, 70)), ((120, 160, 70), (95, 80, 55)), ((150, 110, 75), (120, 85, 60)),
              ((135, 170, 80), (110, 140, 60)), ((215, 195, 110), (185, 160, 85))]


def fields(area, n=10, seed=1, keep=None, lift=0.14):
    """A patchwork of crop fields (rows of wheat, corn, tilled earth) over area (x0, x1, y0, y1),
    draped over the hills like a quilt."""
    rnd = random.Random(seed)
    mats = [T.paint(f'field{i}', a, rough=0.9, tex='rows', color2=b, scale=rnd.choice((2.2, 3.0, 4.0))) for i, (a, b) in enumerate(FIELD_COLS)]
    out = []
    for i in range(n * 5):
        if len(out) >= n:
            break
        cx, cy = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        fw, fd, rot = rnd.uniform(14, 34), rnd.uniform(12, 30), rnd.uniform(-0.3, 0.3)
        c, s_ = math.cos(rot), math.sin(rot)

        def at(u, v):
            return cx + u * c - v * s_, cy + u * s_ + v * c
        if keep and not all(keep(*at(su * fw / 2, sv * fd / 2)) for su in (-1, 0, 1) for sv in (-1, 0, 1)):
            continue
        nx, ny = max(2, int(fw / 1.5)), max(2, int(fd / 1.5))

        def b(bm, fw=fw, fd=fd, nx=nx, ny=ny, at=at, i=i):
            vs = []  # built in the field's own frame (so its rows run along it), heights from the hills below
            for j in range(ny + 1):
                for k in range(nx + 1):
                    u, v = -fw / 2 + fw * k / nx, -fd / 2 + fd * j / ny
                    vs.append(bm.verts.new((u, v, ground_z(*at(u, v)) + lift + 0.003 * (i % 5))))
            for j in range(ny):
                for k in range(nx):
                    a_ = j * (nx + 1) + k
                    bm.faces.new((vs[a_], vs[a_ + 1], vs[a_ + nx + 2], vs[a_ + nx + 1]))
        ob = T.mesh('field', b, mats[rnd.randrange(len(mats))], loc=(cx, cy, 0), rot=(0, 0, rot), smooth=True)
        out.append(ob)
    return out


def forest(area, n=120, seed=1, keep=None, s=(1.0, 1.8), colors=((80, 130, 60), (60, 110, 55), (95, 140, 62))):
    """A line or wood of simple trees in one light mesh per colour (for the middle distance)."""
    rnd = random.Random(seed)
    trunk = T.paint('ftrunk', (100, 70, 45), rough=0.9)
    crowns = [T.paint(f'fcrown{i}', c, rough=0.9, tex='noise', color2=tuple(v * 0.72 for v in c), scale=2.0) for i, c in enumerate(colors)]
    spots = []
    for _ in range(n * 4):
        if len(spots) >= n:
            break
        x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        if keep and not keep(x, y):
            continue
        spots.append((x, y, rnd.uniform(*s), rnd.random() < 0.3, rnd.randrange(len(colors)), ground_z(x, y) - 0.1))
    for ci, cm in enumerate(crowns):
        def b(bm, ci=ci):
            for x, y, k, pine, c, gz in spots:
                if c != ci:
                    continue
                if pine:
                    for j in range(3):
                        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=1.2 * k * (1 - j * 0.25), radius2=0.0, depth=1.7 * k)
                        for v in g['verts']:
                            v.co += Vector((x, y, gz + (1.6 + j * 0.9) * k + 0.85 * k))
                else:
                    for j in range(2):
                        g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.1 * k * rnd.uniform(0.85, 1.1))
                        o = Vector((x + rnd.uniform(-0.4, 0.4) * k, y + rnd.uniform(-0.4, 0.4) * k, gz + (2.2 + j * 0.7) * k))
                        for v in g['verts']:
                            v.co = v.co * (1 + rnd.uniform(-0.1, 0.1)) + o
        T.mesh('forest', b, cm, smooth=False)

    def bt(bm):
        for x, y, k, pine, c, gz in spots:
            g = bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=0.14 * k, radius2=0.1 * k, depth=1.8 * k)
            for v in g['verts']:
                v.co += Vector((x, y, gz + 0.9 * k))
    T.mesh('ftrunks', bt, trunk, smooth=False)
    return spots


def town(yaw=0.0, radius=150, spread=30, n=16, seed=1, steeple=True, silo=True):
    """A small town on the horizon: houses, a main street of storefronts, a church steeple, grain silos.
    yaw: degrees from +Y (positive = left). The haze turns it into a soft blue silhouette."""
    rnd = random.Random(seed)
    cols = [(220, 210, 195), (200, 180, 160), (190, 200, 205), (210, 190, 170), (180, 170, 165)]
    mats = [T.paint(f'townwall{i}', c, rough=0.9) for i, c in enumerate(cols)]
    roofm = T.paint('townroof', (110, 75, 65), rough=0.9)

    def place(r, a):
        a = math.radians(yaw + a)
        x, y = -math.sin(a) * r, math.cos(a) * r
        return Vector((x, y, ground_z(x, y) - 0.6)), a
    for i in range(n):
        p, rot = place(radius + rnd.uniform(-12, 12), rnd.uniform(-spread / 2, spread / 2))
        bw, bd, bh = rnd.uniform(5, 11), rnd.uniform(5, 9), rnd.uniform(4, 10)
        T.mesh('townbld', T._box((bw, bd, bh), off=(0, 0, bh / 2)), mats[i % len(mats)], loc=tuple(p), rot=(0, 0, rot), smooth=False)
        if rnd.random() < 0.6:  # a pitched roof
            def gable(bm, bw=bw, bd=bd, bh=bh):
                vs = [bm.verts.new(v) for v in ((-bw / 2, -bd / 2, bh), (bw / 2, -bd / 2, bh), (bw / 2, bd / 2, bh), (-bw / 2, bd / 2, bh),
                                                (-bw / 2, 0, bh + bd * 0.35), (bw / 2, 0, bh + bd * 0.35))]
                for f in ((0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5)):
                    bm.faces.new([vs[k] for k in f])
            T.mesh('townroof', gable, roofm, loc=tuple(p), rot=(0, 0, rot), smooth=False)
    if steeple:
        p, rot = place(radius - 8, rnd.uniform(-spread / 4, spread / 4))
        wm = T.paint('church', (245, 242, 235), rough=0.9)
        T.mesh('church', T._box((7, 12, 8), off=(0, 0, 4)), wm, loc=tuple(p), rot=(0, 0, rot), smooth=False)
        T.mesh('tower', T._box((3, 3, 15), off=(0, -6, 7.5)), wm, loc=tuple(p), rot=(0, 0, rot), smooth=False)
        T.mesh('spire', T._cyl(2.2, 9, 4, r2=0.0, off=(0, -6, 19.5)), roofm, loc=tuple(p), rot=(0, 0, rot + math.pi / 4), smooth=False)
    if silo:
        p, rot = place(radius + 6, spread / 2 + 4)
        sm = T.paint('silo', (205, 205, 200), rough=0.7)
        for k in range(3):
            T.mesh('silo', T._cyl(2.4, 22, 20, off=(k * 5.0, 0, 11)), sm, loc=tuple(p), rot=(0, 0, rot), smooth=False)
            T.mesh('silotop', T._sphere(2.4, (1, 1, 0.5), seg=20, rings=8, off=(k * 5.0, 0, 22)), sm, loc=tuple(p), rot=(0, 0, rot))
        T.mesh('elevator', T._box((4, 4, 30), off=(-4.5, 0, 15)), sm, loc=tuple(p), rot=(0, 0, rot), smooth=False)


def _window_unit(root, x, z, y, w=0.9, h=1.25, shutters=(46, 84, 62), box=False, rnd=None, tag='w', lite=False):
    """A detailed sash window on a wall whose face is at y (facing -Y): white casing with a crown and sill, light
    sky-tinted glass with two glints, a cross of muntins, lace curtains, louvred shutters, an optional flower box."""
    rnd = rnd or random.Random(int(x * 10 + z * 7))
    trim = T.paint('wtrim', (250, 249, 244), rough=0.6)
    glass = T.paint('wglass', (150, 182, 208), rough=0.04, spec=0.95)
    glint = T.flat('wglint', (236, 246, 255), 0.55)
    lace = T.paint('wlace', (246, 244, 236), rough=0.95)
    T.mesh(tag + 'glass', T._box((w, 0.04, h), off=(x, y - 0.02, z)), glass, parent=root, smooth=False)
    for k, (dx, ww) in enumerate(((-0.12, 0.09), (0.12, 0.04)) if not lite else ()):  # two slanted glints across the upper pane
        T.mesh(tag + 'glint', T._box((ww, 0.01, h * 0.42), off=(0, 0, 0)), glint, loc=(x + dx - w * 0.12, y - 0.045, z + h * 0.2),
               rot=(0, math.radians(-32), 0), parent=root, smooth=False)
    for side in ((-1, 1) if not lite else ()):
        T.mesh(tag + 'lace', T._box((w * 0.26, 0.015, h * 0.9), off=(x + side * w * 0.36, y + 0.01, z)), lace, parent=root, smooth=False)
    case = T.mesh(tag + 'case', T._box((w + 0.22, 0.08, h + 0.22), off=(x, y - 0.03, z)), trim, parent=root, smooth=False)
    T.outline(case, 0.012)
    T.mesh(tag + 'inner', T._box((w, 0.1, h), off=(x, y - 0.03, z)), glass, parent=root, smooth=False)
    T.mesh(tag + 'mv', T._box((0.045, 0.1, h), off=(x, y - 0.06, z)), trim, parent=root, smooth=False)
    T.mesh(tag + 'mh', T._box((w, 0.1, 0.06), off=(x, y - 0.06, z)), trim, parent=root, smooth=False)
    T.prop(tag + 'crown', T._box((w + 0.42, 0.2, 0.12), off=(x, y - 0.08, z + h / 2 + 0.17), bevel=0.02), (250, 249, 244), parent=root, ol=0.01, mat=trim)
    T.prop(tag + 'sill', T._box((w + 0.36, 0.24, 0.07), off=(x, y - 0.1, z - h / 2 - 0.14), bevel=0.015), (250, 249, 244), parent=root, ol=0.008, mat=trim)
    if shutters:
        sm = T.paint('shutter%d%d%d' % shutters, shutters, rough=0.55)
        dark = T.paint('shutterln%d%d%d' % shutters, tuple(int(v * 0.6) for v in shutters), rough=0.6)
        for side in (-1, 1):
            sx = x + side * (w / 2 + 0.11 + 0.21)
            T.prop(tag + 'shutter', T._box((0.4, 0.05, h + 0.18), off=(sx, y - 0.04, z), bevel=0.01), shutters, parent=root, ol=0.01, mat=sm)
            for k in range(7 if not lite else 0):
                T.mesh(tag + 'louvre', T._box((0.32, 0.02, 0.025), off=(sx, y - 0.07, z - h * 0.4 + k * h * 0.133)), dark, parent=root, smooth=False)
    if box and not lite:
        fb = T.paint('fhbox', (250, 249, 244), rough=0.7)
        T.prop(tag + 'fbox', T._box((w + 0.3, 0.26, 0.22), off=(x, y - 0.24, z - h / 2 - 0.3), bevel=0.02), (250, 249, 244), parent=root, ol=0.008, mat=fb)
        leaf = T.paint('fhleaf', (64, 128, 52), rough=0.8)
        blooms = [T.paint('fhbloom%d' % i, c, rough=0.6) for i, c in enumerate(((222, 40, 52), (246, 90, 120), (250, 246, 240)))]
        for k in range(12):
            px, py = x + rnd.uniform(-w / 2, w / 2), y - 0.24 + rnd.uniform(-0.08, 0.06)
            T.mesh(tag + 'fl', T._ico(rnd.uniform(0.07, 0.1), 1, 0.25, seed=k), leaf, loc=(px, py, z - h / 2 - 0.16), parent=root)
            T.mesh(tag + 'fb', T._ico(rnd.uniform(0.045, 0.06), 1, 0.1, seed=k), blooms[k % 3], loc=(px, py - 0.05, z - h / 2 - 0.08 + rnd.uniform(0, 0.06)), parent=root)


def farmhouse(loc, yaw=0.0, color=(245, 240, 228), roof=(90, 70, 65), seed=1, shutters=(46, 84, 62), door=(150, 42, 36),
              smoke=False, chair=True, porch=2.0, detail=True):
    """A two-storey New England farmhouse, front wall at loc.y - 3 facing -Y: a fieldstone foundation, clapboard walls
    with corner boards and a frieze, a thick gabled roof with deep eaves, fascia, rake boards and gutters; six sash
    windows with crowns, sills, muntins, lace and louvred shutters (flower boxes downstairs); a four-panel door with a
    transom and lamps; a raised porch with turned columns, railings, steps, a lattice skirt and a rocking chair; a
    brick chimney with a cap. porch: its depth in metres (the steps add 0.9). detail=False: a lighter build for the
    distance (no louvres, lace, glints, flower boxes, balusters or porch furniture)."""
    rnd = random.Random(seed)
    lite = not detail
    root = T._link(bpy.data.objects.new('farmhouse', None))
    root.location = (loc[0], loc[1], ground_z(loc[0], loc[1]) - 0.05)
    root.rotation_euler = (0, 0, yaw)
    W, D, H0, H = 7.0, 6.0, 0.6, 5.2  # width, depth, top of the foundation, top of the walls
    white = T.paint('fhtrim', (250, 249, 244), rough=0.6)
    stone = T.paint('fhstone', (150, 146, 138), rough=0.95, tex='brick', color2=(118, 114, 108), scale=3.0)
    T.outline(T.mesh('fhfound', T._box((W + 0.24, D + 0.24, H0), off=(0, 0, H0 / 2)), stone, parent=root, smooth=False), 0.02)
    wm = T.paint('fhwall', color, rough=0.85, tex='siding', color2=tuple(v * 0.88 for v in color), scale=7)
    T.outline(T.mesh('fhbody', T._box((W, D, H - H0), off=(0, 0, (H + H0) / 2)), wm, parent=root, smooth=False), 0.025)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.mesh('fhcorner', T._box((0.2, 0.2, H - H0), off=(sx * W / 2, sy * D / 2, (H + H0) / 2)), white, parent=root, smooth=False)
    T.mesh('fhfrieze', T._box((W + 0.06, D + 0.06, 0.32), off=(0, 0, H - 0.16)), white, parent=root, smooth=False)
    T.mesh('fhbelt', T._box((W + 0.06, D + 0.06, 0.1), off=(0, 0, 2.95)), white, parent=root, smooth=False)
    T.mesh('fhwater', T._box((W + 0.1, D + 0.1, 0.1), off=(0, 0, H0 + 0.02)), white, parent=root, smooth=False)
    # the roof: two thick slabs with deep eaves, gable walls, rake boards, fascia and gutters
    rise, run, ov = 2.5, D / 2, 0.55
    a = math.atan2(rise, run)
    L = math.hypot(run, rise) + ov / math.cos(a) + 0.1
    rm = T.paint('fhroof', roof, rough=0.85, tex='shingles', color2=tuple(v * 0.8 for v in roof), scale=5)
    for sy in (-1, 1):
        cy = sy * (L / 2 - 0.1) * math.cos(a)
        cz = H + rise - (L / 2 - 0.1) * math.sin(a) + 0.12
        T.outline(T.mesh('fhslab', T._box((W + 0.9, L, 0.2)), rm, loc=(0, cy, cz), rot=(-sy * a, 0, 0), parent=root, smooth=False), 0.025)
        ey, ez = sy * (run + ov), H + rise - (run + ov) * math.tan(a) + 0.02
        T.mesh('fhfascia', T._box((W + 0.92, 0.06, 0.26), off=(0, ey, ez)), white, parent=root, smooth=False)
        T.mesh('fhgutter', T._cyl(0.08, W + 0.9, 12, axis='X', off=(0, ey + sy * 0.08, ez - 0.08)), T.paint('fhgut', (236, 236, 232), rough=0.4), parent=root)

    def gable(bm, sx):
        x = sx * W / 2
        vs = [bm.verts.new(v) for v in ((x, -D / 2, H), (x, D / 2, H), (x, 0, H + rise))]
        bm.faces.new(vs if sx > 0 else vs[::-1])
    for sx in (-1, 1):
        T.mesh('fhgable', lambda bm, sx=sx: gable(bm, sx), wm, parent=root, smooth=False)
        for sy in (-1, 1):
            T.mesh('fhrake', T._box((0.12, L, 0.22)), white, loc=(sx * (W / 2 + 0.42), sy * (L / 2 - 0.1) * math.cos(a), H + rise - (L / 2 - 0.1) * math.sin(a) + 0.02),
                   rot=(-sy * a, 0, 0), parent=root, smooth=False)
    # a round attic window on each gable end
    for sx in (-1, 1):
        T.mesh('fhoculus', T._cyl(0.32, 0.08, 24, axis='X', off=(sx * (W / 2 + 0.02), 0, H + 1.0)), white, parent=root)
        T.mesh('fhoculusg', T._cyl(0.24, 0.1, 24, axis='X', off=(sx * (W / 2 + 0.03), 0, H + 1.0)), T.paint('wglass', (150, 182, 208), rough=0.04, spec=0.95), parent=root)
    # windows: three upstairs, two downstairs beside the door
    fy = -D / 2
    for x in (-2.3, 0, 2.3):
        _window_unit(root, x, 3.95, fy, 0.9, 1.25, shutters, box=False, rnd=rnd, tag='up', lite=lite)
    for x in (-2.3, 2.3):
        _window_unit(root, x, 1.75, fy, 0.95, 1.35, shutters, box=True, rnd=rnd, tag='dn', lite=lite)
    for x in (-1.6, 1.6):  # side windows
        for sx in (-1, 1):
            g = T.mesh('sidewin', T._box((0.04, 0.9, 1.2), off=(sx * (W / 2 + 0.01), x, 3.95)), T.paint('wglass', (150, 182, 208), rough=0.04, spec=0.95), parent=root, smooth=False)
            T.mesh('sidecase', T._box((0.06, 1.1, 1.4), off=(sx * (W / 2 + 0.0), x, 3.95)), white, parent=root, smooth=False)
            T.mesh('sidewin2', T._box((0.04, 0.9, 1.2), off=(sx * (W / 2 + 0.04), x, 3.95)), T.paint('wglass', (150, 182, 208), rough=0.04, spec=0.95), parent=root, smooth=False)
    # the front door: casing, a transom, four raised panels, a brass knob, two lamps
    dm = T.paint('fhdoor', door, rough=0.45)
    T.outline(T.mesh('fhdoorcase', T._box((1.5, 0.1, 2.85), off=(0, fy - 0.03, H0 + 1.42)), white, parent=root, smooth=False), 0.012)
    T.mesh('fhdoorleaf', T._box((1.05, 0.1, 2.05), off=(0, fy - 0.05, H0 + 1.03)), dm, parent=root, smooth=False)
    for px in (-0.24, 0.24):
        for pz, ph in ((0.55, 0.7), (1.45, 0.75)):
            T.prop('fhpanel', T._box((0.34, 0.04, ph), off=(px, fy - 0.11, H0 + pz), bevel=0.015), door, parent=root, ol=0.004, mat=dm)
    T.mesh('fhknob', T._sphere(0.05), T.paint('brass', (222, 182, 70), rough=0.25, spec=0.8), loc=(0.4, fy - 0.15, H0 + 1.0), parent=root)
    T.mesh('fhtransom', T._box((1.05, 0.06, 0.4), off=(0, fy - 0.06, H0 + 2.38)), T.paint('wglass', (150, 182, 208), rough=0.04, spec=0.95), parent=root, smooth=False)
    for k in range(4):
        T.mesh('fhtbar', T._box((0.03, 0.08, 0.4), off=(-0.39 + k * 0.26, fy - 0.08, H0 + 2.38)), white, parent=root, smooth=False)
    T.prop('fhpedim', T._box((1.75, 0.22, 0.14), off=(0, fy - 0.1, H0 + 2.92), bevel=0.02), (250, 249, 244), parent=root, ol=0.01, mat=white)
    for sx in (-1, 1):
        T.prop('fhlampcap', T._cyl(0.1, 0.08, 8, r2=0.03), (40, 40, 42), loc=(sx * 0.98, fy - 0.2, H0 + 2.25), parent=root, ol=0.004)
        T.mesh('fhlamp', T._cyl(0.075, 0.24, 8), T.flat('fhlampglow', (255, 222, 150), 1.5), loc=(sx * 0.98, fy - 0.2, H0 + 2.06), parent=root)
    # the porch: raised floor, lattice skirt, steps, turned columns, railings, a low roof with a beam
    py0, py1, pz = fy, fy - porch, H0 - 0.04
    wood = T.paint('fhporchfloor', (156, 118, 82), rough=0.8, tex='wood', color2=(130, 96, 64), scale=6)
    T.outline(T.mesh('fhporchfloor', T._box((W + 0.6, porch, 0.12), off=(0, (py0 + py1) / 2, pz)), wood, parent=root, smooth=False), 0.012)
    lat = T.paint('fhlattice', (232, 230, 222), rough=0.8, tex='checker', color2=(132, 134, 124), scale=26)
    T.mesh('fhskirt', T._box((W + 0.56, 0.04, pz - 0.06), off=(0, py1 + 0.02, (pz - 0.06) / 2)), lat, parent=root, smooth=False)
    stm = T.paint('fhsteps', (236, 232, 222), rough=0.75)
    for k in range(3):
        T.outline(T.mesh('fhstep', T._box((1.7, 0.3, 0.06), off=(0, py1 - 0.15 - k * 0.3, pz - 0.18 * (k + 1) + 0.04)), stm, parent=root, smooth=False), 0.006)
        T.mesh('fhriser', T._box((1.7, 0.04, 0.18), off=(0, py1 - k * 0.3 - 0.02, pz - 0.18 * (k + 1) + 0.1)), white, parent=root, smooth=False)
    cols = (-3.55, -1.05, 1.05, 3.55)
    for x in cols:
        T.prop('fhcol', T._cyl(0.1, 2.5, 16, r2=0.085, off=(0, 0, 1.25)), (250, 249, 244), loc=(x, py1 + 0.15, pz), parent=root, ol=0.008, mat=white)
        T.prop('fhcolbase', T._box((0.3, 0.3, 0.14), off=(0, 0, 0.07)), (250, 249, 244), loc=(x, py1 + 0.15, pz), parent=root, ol=0.006, mat=white)
        T.prop('fhcolcap', T._box((0.3, 0.3, 0.12), off=(0, 0, 2.5)), (250, 249, 244), loc=(x, py1 + 0.15, pz), parent=root, ol=0.006, mat=white)
    for a0, a1 in ((cols[0], cols[1]), (cols[2], cols[3])):
        mid, span = (a0 + a1) / 2, abs(a1 - a0) - 0.2
        for zz in (0.12, 0.85):
            T.mesh('fhrail', T._box((span, 0.08, 0.06), off=(mid, py1 + 0.15, pz + zz)), white, parent=root, smooth=False)
        n = int(span / 0.17) if detail else 0
        if not detail:
            T.mesh('fhrailpanel', T._box((span, 0.04, 0.7), off=(mid, py1 + 0.15, pz + 0.48)), white, parent=root, smooth=False)
        for k in range(n):
            T.mesh('fhbal', T._box((0.04, 0.04, 0.72), off=(a0 + 0.1 + (k + 0.5) * span / n, py1 + 0.15, pz + 0.48)), white, parent=root, smooth=False)
    T.mesh('fhbeam', T._box((W + 0.6, 0.18, 0.26), off=(0, py1 + 0.15, pz + 2.65)), white, parent=root, smooth=False)
    pa = math.radians(14)
    T.outline(T.mesh('fhporchroof', T._box((W + 1.0, porch + 0.6, 0.14)), rm, loc=(0, (py0 + py1) / 2 - 0.25, pz + 3.02), rot=(pa, 0, 0), parent=root, smooth=False), 0.02)
    T.mesh('fhporchfascia', T._box((W + 1.02, 0.06, 0.2), off=(0, py1 - 0.52, pz + 2.72)), white, parent=root, smooth=False)
    T.mesh('fhporchceil', T._box((W + 0.5, porch, 0.04), off=(0, (py0 + py1) / 2, pz + 2.78)), T.paint('fhceil', (170, 205, 220), rough=0.7), parent=root, smooth=False)
    if chair and detail:
        rocking_chair((-2.3, py1 + 0.75, pz + 0.06), yaw=math.radians(-10), color=(250, 249, 244)).parent = root
        plant((2.6, py1 + 0.5, pz + 0.06), 0.8, seed=seed + 2).parent = root
    # the chimney: brick with a corbelled band and a cap
    brick = T.paint('fhbrick', (158, 72, 56), rough=0.9, tex='brick', color2=(126, 56, 44), scale=4)
    cx, cy = 2.3, 1.1
    T.outline(T.mesh('fhchim', T._box((0.7, 0.7, 3.2), off=(cx, cy, H + rise + 0.2 - 1.0)), brick, parent=root, smooth=False), 0.012)
    T.prop('fhchimband', T._box((0.84, 0.84, 0.14), off=(cx, cy, H + rise + 0.62)), (158, 72, 56), parent=root, ol=0.008, mat=brick)
    T.prop('fhchimcap', T._box((0.9, 0.9, 0.08), off=(cx, cy, H + rise + 0.76)), (90, 86, 82), parent=root, ol=0.008)
    for k in (-0.15, 0.15):
        T.prop('fhflue', T._cyl(0.08, 0.3, 10, off=(cx + k, cy, H + rise + 0.92)), (110, 90, 80), parent=root, ol=0.004)
    if smoke:
        c_, s_ = math.cos(yaw), math.sin(yaw)
        smoke_puffs((loc[0] + cx * c_ - cy * s_, loc[1] + cx * s_ + cy * c_, root.location[2] + H + rise + 1.1))
    return root


def gas_pump(loc, color=(200, 40, 35), yaw=0.0):
    root = T._link(bpy.data.objects.new('pump', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('pumpbody', T._box((0.5, 0.4, 1.6), off=(0, 0, 0.8), bevel=0.05), color, parent=root, ol=0.015)
    T.prop('pumpglobe', T._sphere(0.25, (1, 0.6, 1)), (250, 245, 230), loc=(0, 0, 1.85), parent=root, ol=0.012)
    T.mesh('pumpdial', T._cyl(0.15, 0.02, 20, axis='Y', off=(0, -0.21, 1.2)), T.paint('dial', (250, 250, 240), rough=0.4), parent=root)
    hose = T._nurbs('hose', [(0.26, 0, 1.2), (0.45, -0.2, 0.6), (0.3, -0.3, 0.9)], 0.03, T.black(), root)
    return root


def car(loc, color=(60, 110, 160), yaw=0.0, s=1.0, fenders=(28, 28, 32), open_window=None):
    """A 1930s sedan (generic, no badge), nose toward -Y: a long louvred hood, a tall chrome grille, bucket headlamps,
    black sweeping fenders over white-wall tyres, running boards, a boxy cabin with framed glass, chrome bumpers and a
    spare wheel on the back. open_window: 'driver' or 'passenger' leaves that front window wound down."""
    root = T._link(bpy.data.objects.new('car', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    body = car_paint('vint%d%d%d' % color, color, rough=0.28, metal=0.15)
    fend = car_paint('vfend%d%d%d' % fenders, fenders, rough=0.3, metal=0.1)
    chrome_ = chrome()
    glass = car_glass((60, 74, 88))
    rubber = T.paint('tyre', (26, 26, 28), rough=0.7)
    white = T.paint('whitewall', (246, 244, 236), rough=0.5)
    P = lambda n, b, m, ol=0.012, **kw: T.prop(n, b, (0, 0, 0), parent=root, ol=ol, mat=m, **kw)
    # chassis and running boards
    P('chassis', T._box((1.3, 3.9, 0.22), off=(0, 0.05, 0.5)), fend, 0.0)
    for x in (-0.78, 0.78):
        P('runboard', T._box((0.26, 1.9, 0.05), off=(x, 0.05, 0.46), bevel=0.02), fend, 0.006)
    # hood (slightly tapered toward the nose) with louvres, the cowl, the cabin
    def hood(bm):
        g = bmesh.ops.create_cube(bm, size=1.0)
        for v in g['verts']:
            front = v.co.y < 0
            w = 0.92 if front else 1.06
            v.co = Vector((v.co.x * w, -1.32 + v.co.y * 1.36, 0.95 + v.co.z * 0.46))
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.08, segments=3, affect='EDGES')
    P('hood', hood, body, 0.012)
    for x in (-0.5, 0.5):
        for k in range(5):
            P('louvre', T._box((0.02, 0.07, 0.22), off=(x * 1.02, -1.62 + k * 0.13, 0.98)), fend, 0.0)
    P('cowl', T._box((1.3, 0.4, 0.62), off=(0, -0.48, 1.0), bevel=0.08), body, 0.012)
    # the cabin is open above the door line, so a driver shows through the glass: doors, then pillars
    # and panels framing the windows, then the roof
    P('cabin', T._box((1.42, 2.0, 0.54), off=(0, 0.62, 0.99), bevel=0.1), body, 0.014)
    for x in (-0.69, 0.69):
        for (yc, dy) in ((-0.245, 0.3), (0.59, 0.17), (1.455, 0.36)):  # A quarter, B pillar, C quarter
            P('pillar', T._box((0.06, dy, 0.44), off=(x, yc, 1.45)), body, 0.008)
        P('rail', T._box((0.07, 2.0, 0.07), off=(x, 0.62, 1.635)), body, 0.006)
        P('sill', T._box((0.08, 2.0, 0.04), off=(x, 0.62, 1.245)), fend, 0.0)
    for x in (-0.535, 0.535):
        P('rearpanel', T._box((0.37, 0.06, 0.44), off=(x, 1.6, 1.45)), body, 0.008)
    P('rearband', T._box((0.7, 0.06, 0.09), off=(0, 1.6, 1.28)), body, 0.0)
    P('rearband', T._box((0.7, 0.06, 0.08), off=(0, 1.6, 1.62)), body, 0.0)
    P('roof', T._box((1.36, 1.9, 0.08), off=(0, 0.66, 1.68), bevel=0.04), fend, 0.008)
    P('trunk', T._box((1.3, 0.62, 0.66), off=(0, 1.86, 0.94), bevel=0.18), body, 0.012)
    # glass: a framed windscreen, two side windows a side, the rear window
    P('windscreen', T._box((1.22, 0.04, 0.42), off=(0, -0.37, 1.42)), glass, 0.0, rot=(math.radians(-8), 0, 0))
    P('wsframe', T._box((1.3, 0.05, 0.5), off=(0, -0.355, 1.42)), chrome_, 0.0, rot=(math.radians(-8), 0, 0))
    for x in (-0.715, 0.715):
        for y in (0.2, 0.98):
            if open_window is not None and y == 0.2 and (x > 0) == (open_window == 'driver'):
                continue  # wound down: a driver can lean out and wave
            P('sidewin', T._box((0.03, 0.62, 0.36), off=(x, y, 1.43), bevel=0.04), glass, 0.0)
        P('doorline', T._box((0.03, 0.012, 0.66), off=(x * 1.004, 0.6, 1.08)), fend, 0.0)
        P('doorhandle', T._box((0.05, 0.12, 0.025), off=(x * 1.03, 0.45, 1.18)), chrome_, 0.0)
    P('rearwin', T._box((0.7, 0.03, 0.26), off=(0, 1.62, 1.45), bevel=0.04), glass, 0.0)
    # fenders: curved mudguards hugging the top of each wheel, flaring out at the front, sweeping into the running board
    def guard(cx, cy, r=0.5, w=0.34, th=0.07, a0=-8, a1=188, flare=0.0):
        def b(bm):
            n = 22
            rings = []
            for i in range(n + 1):
                a = math.radians(a0 + (a1 - a0) * i / n)
                ca, sa = math.cos(a), math.sin(a)
                ww = w * (1.0 + flare * max(0.0, -ca))  # wider toward the front (-Y)
                ring = []
                for (rr, xx) in ((r, -ww / 2), (r, ww / 2), (r + th, ww / 2 + 0.02), (r + th, -ww / 2 - 0.02)):
                    ring.append(bm.verts.new((cx + xx, cy - rr * ca, 0.42 + rr * sa)))
                rings.append(ring)
            for i in range(n):
                for k in range(4):
                    bm.faces.new((rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k]))
            bm.faces.new(rings[0][::-1])
            bm.faces.new(rings[-1])
        return b
    for x in (-0.82, 0.82):
        P('fender', guard(x, -1.32, flare=0.25), fend, 0.012)
        P('fenderr', guard(x, 1.25, a0=-6, a1=186), fend, 0.012)
        P('fenderlip', T._box((0.36, 0.5, 0.06), off=(x, -0.68, 0.47), bevel=0.02), fend, 0.0)
        P('fenderlipr', T._box((0.36, 0.3, 0.06), off=(x, 0.82, 0.47), bevel=0.02), fend, 0.0)
    # wheels (each on its own empty so K.drive can spin it): black tyre, a thin white wall, a wheel disc in the body
    # colour with chrome spokes, a chrome hub cap
    wl = []
    for x in (-0.82, 0.82):
        for y in (-1.32, 1.25):
            w = T._link(bpy.data.objects.new('vwheel', None), root)
            w.location = (x, y, 0.42)
            T.prop('tyre', T._cyl(0.42, 0.24, 28, axis='X'), (0, 0, 0), parent=w, ol=0.012, mat=rubber)
            T.prop('wwall', T._cyl(0.33, 0.25, 28, axis='X'), (0, 0, 0), parent=w, ol=0.0, mat=white)
            T.prop('rim', T._cyl(0.27, 0.26, 24, axis='X'), (0, 0, 0), parent=w, ol=0.0, mat=body)
            for k in range(6):
                T.mesh('vspoke', T._box((0.27, 0.025, 0.22), off=(0, 0, 0.11)), chrome_, rot=(k * math.pi / 3, 0, 0), parent=w)
            T.prop('hub', T._cyl(0.1, 0.29, 16, axis='X', r2=0.06), (0, 0, 0), parent=w, ol=0.004, mat=chrome_)
            wl.append((w, 0.42))
    WHEELS[root.name] = wl
    # the grille shell with vertical bars, the bumpers, the lamps, an ornament
    P('grille', T._box((0.62, 0.08, 0.66), off=(0, -2.04, 0.95), bevel=0.1), chrome_, 0.008)
    P('grillein', T._box((0.5, 0.06, 0.54), off=(0, -2.07, 0.95), bevel=0.06), fend, 0.0)
    for k in range(7):
        P('gbar', T._box((0.02, 0.05, 0.5), off=(-0.21 + k * 0.07, -2.1, 0.95)), chrome_, 0.0)
    for y in (-2.32, 2.3):
        P('bumper', T._cyl(0.05, 1.7, 14, axis='X', off=(0, y, 0.52)), chrome_, 0.004)
        for x in (-0.45, 0.45):
            P('bumpbracket', T._box((0.05, abs(abs(y) - 1.9) + 0.05, 0.05), off=(x, (y + (-1.9 if y < 0 else 1.9)) / 2, 0.52)), chrome_, 0.0)
    lens = T.flat('carlamp', (255, 248, 226), 4.0)
    for x in (-0.6, 0.6):
        P('lampstalk', T._cyl(0.025, 0.3, 8, off=(x, -1.92, 1.05)), chrome_, 0.0)
        P('lampbucket', T._sphere(0.16, (1, 1.15, 1), off=(x, -1.98, 1.24)), chrome_, 0.008)
        T.mesh('lamplens', T._cyl(0.13, 0.02, 20, axis='Y', off=(x, -2.15, 1.24)), lens, parent=root)
    P('ornament', T._sphere(0.05, (0.6, 1.6, 0.8), off=(0, -1.95, 1.43)), chrome_, 0.003)
    P('radcap', T._cyl(0.04, 0.05, 10, off=(0, -1.88, 1.42)), chrome_, 0.0)
    for x in (-0.5, 0.5):
        T.mesh('taillamp', T._sphere(0.05, off=(x, 2.16, 1.0)), T.flat('tail', (230, 40, 30), 0.8), parent=root)
    # the cabin through the glass: a bench seat, a dash, a big thin steering wheel on the left; mirrors; plates
    seatm = T.paint('vseat', (110, 70, 50), rough=0.8)
    P('vbench', T._box((1.1, 0.45, 0.14), off=(0, 0.42, 1.0), bevel=0.04), seatm, 0.0)
    P('vbenchback', T._box((1.1, 0.12, 0.5), off=(0, 0.62, 1.25), bevel=0.04), seatm, 0.0)
    P('vdash', T._box((1.2, 0.2, 0.2), off=(0, -0.2, 1.22), bevel=0.04), T.paint('vdashm', (96, 60, 40), rough=0.4, tex='wood', scale=8), 0.0)
    P('vwheelring', T._cyl(0.2, 0.025, 24, axis='Y'), fend, 0.0, loc=(0.32, 0.0, 1.32), rot=(math.radians(-35), 0, 0))
    for x in (-0.74, 0.74):
        P('vmirror', T._cyl(0.06, 0.03, 16, axis='X', off=(x * 1.04, -0.32, 1.42)), chrome_, 0.004)
    pimg = paint2d.sign('MASS 1938', 520, 260, bg=(30, 50, 40), fg=(240, 230, 190), border=(240, 230, 190))
    T.picture('vplate', pimg, 0.34, 0.17, loc=(0, -2.36, 0.62), parent=root, thick=0.008)
    T.picture('vplateb', pimg, 0.34, 0.17, loc=(0, 2.4, 0.66), rot=(0, 0, math.pi), parent=root, thick=0.008)
    SEATS[root.name] = {'driver': (0.32, 0.22, 0.42), 'passenger': (-0.32, 0.22, 0.42), 'back': (0.3, 1.0, 0.42), 'roof': 1.66, 'belt': 1.24}
    blob = T.mesh('carshadow', T._plane(2, 2), T._blob_mat(), loc=(0, 0, 0.012), parent=root, smooth=False)
    blob.scale = (1.0, 2.6, 1)
    for v in ('visible_shadow', 'visible_glossy', 'visible_diffuse'):
        setattr(blob, v, False)
    P('spare', T._cyl(0.38, 0.2, 24, axis='Y', off=(0, 2.25, 1.0)), rubber, 0.01)
    P('sparecover', T._cyl(0.33, 0.24, 24, axis='Y', off=(0, 2.26, 1.0)), body, 0.006)
    P('sparehub', T._cyl(0.08, 0.27, 16, axis='Y', off=(0, 2.27, 1.0)), chrome_, 0.0)
    return root


def room(w=10, d=8, h=3.6, wall=(235, 220, 190), wall2=None, floor=(150, 100, 60), floor_tex='wood', at=(0, 0, 0), window=None, sky=(170, 210, 240)):
    """An interior: floor, back wall (+Y), left/right walls; the -Y side is open for the camera."""
    root = T._link(bpy.data.objects.new('room', None))
    root.location = at
    fm = T.paint('floor', floor, rough=0.6, tex=floor_tex, color2=tuple(v * 0.78 for v in floor), scale=5 if floor_tex == 'wood' else 2)
    T.mesh('floor', T._box((w, d, 0.1), off=(0, d / 2 - 1, -0.05)), fm, parent=root, smooth=False)
    wm = T.paint('rwall', wall, rough=0.9, tex='noise', color2=tuple(v * 0.9 for v in wall), scale=1.5)
    T.mesh('back', T._box((w, 0.2, h), off=(0, d - 1, h / 2)), wm, parent=root, smooth=False)
    for x in (-w / 2, w / 2):
        T.mesh('side', T._box((0.2, d, h), off=(x, d / 2 - 1, h / 2)), wm, parent=root, smooth=False)
    T.mesh('ceiling', T._box((w, d, 0.1), off=(0, d / 2 - 1, h)), T.paint('ceil', (240, 235, 225), rough=0.9), parent=root, smooth=False)
    if wall2:
        T.mesh('wainscot', T._box((w - 0.05, 0.05, 1.1), off=(0, d - 1.12, 0.55)), T.paint('wains', wall2, rough=0.7, tex='wood', scale=8), parent=root, smooth=False)
    return root


def counter(loc, w=5, color=(170, 60, 50), top=(235, 230, 220)):
    root = T._link(bpy.data.objects.new('counter', None))
    root.location = loc
    T.prop('cbody', T._box((w, 0.8, 1.05), off=(0, 0, 0.52)), color, parent=root, ol=0.02, tex='wood', scale=4)
    T.prop('ctop', T._box((w + 0.2, 1.0, 0.08), off=(0, 0, 1.08)), top, parent=root, ol=0.015, rough=0.3)
    return root


def stool(loc, color=(200, 40, 35)):
    T.prop('stoolpole', T._cyl(0.05, 0.75, 12, off=(0, 0, 0.37)), (200, 200, 205), loc=loc, ol=0.008, rough=0.25)
    T.prop('stoolseat', T._cyl(0.28, 0.12, 24, off=(0, 0, 0.78)), color, loc=loc, ol=0.012, rough=0.4)


def chicken_plate(loc, n=5, parent=None):
    """A plate piled with fried chicken pieces."""
    root = T._link(bpy.data.objects.new('plate', None), parent)
    root.location = loc
    T.prop('plate', T._cyl(0.32, 0.04, 32, off=(0, 0, 0.02)), (250, 250, 245), parent=root, ol=0.01, rough=0.25)
    rnd = random.Random(5)
    for i in range(n):
        a = i / n * 6.28
        T.prop('piece', T._ico(0.11, 2, 0.25, scale=(1.2, 0.9, 0.75), seed=i), (215, 140, 50), loc=(0.13 * math.cos(a), 0.13 * math.sin(a), 0.09 + (i % 2) * 0.05),
               parent=root, ol=0.008, tex='noise', color2=(170, 95, 30), scale=14)
    return root


def fence(a, b, n=8, color=(240, 235, 220)):
    a, b = Vector(a), Vector(b)
    for i in range(n + 1):
        p = a + (b - a) * (i / n)
        T.prop('fpost', T._box((0.1, 0.1, 1.0), off=(0, 0, 0.5)), color, loc=p, ol=0.008)
    d = b - a
    ang = math.atan2(d.y, d.x)
    mid = (a + b) / 2
    for z in (0.45, 0.85):
        T.prop('frail', T._box((d.length, 0.05, 0.08)), color, loc=(mid.x, mid.y, z), rot=(0, 0, ang), ol=0.006)


def signpost(loc, text, yaw=0.0, color=(30, 90, 50), fg=(250, 250, 240)):
    root = T._link(bpy.data.objects.new('signpost', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('spost', T._box((0.12, 0.12, 2.6), off=(0, 0.05, 1.3)), (120, 120, 125), parent=root, ol=0.01)
    p = paint2d.sign(text, 1000, 420, bg=color, fg=fg, border=fg, font='bold')
    T.picture('signboard', p, 1.9, 0.8, loc=(0, -0.05, 2.25), parent=root, frame=(240, 240, 235), thick=0.03)
    return root


def calendar(loc, month, day, year=None, rot=(0, 0, 0), parent=None):
    """A wall calendar page (diegetic date)."""
    text = f'{month}\n{day}' if not year else f'{year}'
    p = paint2d.sign(text, 600, 760, bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign', sub=None if not year else month)
    return T.picture('calendar', p, 0.6, 0.76, loc=loc, rot=rot, parent=parent, frame=(200, 40, 35), thick=0.02)


def rocking_chair(loc, yaw=0.0, color=(150, 95, 55)):
    root = T._link(bpy.data.objects.new('rocker', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for x in (-0.3, 0.3):
        T.prop('runner', T._cyl(0.6, 0.06, 32, axis='X', off=(x, 0, 0.6)), color, parent=root, ol=0.008)
        T.prop('leg', T._box((0.06, 0.06, 0.5), off=(x, -0.25, 0.3)), color, parent=root, ol=0.006)
        T.prop('legb', T._box((0.06, 0.06, 1.2), off=(x, 0.25, 0.65)), color, parent=root, ol=0.006)
    T.prop('seat', T._box((0.7, 0.6, 0.06), off=(0, 0, 0.55)), color, parent=root, ol=0.01)
    T.prop('backrest', T._box((0.7, 0.06, 0.6), off=(0, 0.27, 1.0)), color, parent=root, ol=0.01, tex='wood', scale=6)
    return root


def briefcase(loc, open_t=None, yaw=0.0, cash=True):
    """A briefcase; with open_t the lid swings open to show stacks of cash."""
    root = T._link(bpy.data.objects.new('case', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    brown = (110, 70, 40)
    T.prop('casebase', T._box((0.9, 0.6, 0.18), off=(0, 0, 0.09), bevel=0.02), brown, parent=root, ol=0.012, rough=0.5)
    hinge = T._link(bpy.data.objects.new('hinge', None), root)
    hinge.location = (0, 0.3, 0.18)
    T.prop('caselid', T._box((0.9, 0.6, 0.12), off=(0, -0.3, 0.06), bevel=0.02), brown, parent=hinge, ol=0.012, rough=0.5)
    if cash:
        green = T.paint('cash', (120, 170, 110), rough=0.8, tex='noise', color2=(90, 140, 85), scale=30)
        for i in range(4):
            for j in range(2):
                T.mesh('stack', T._box((0.19, 0.26, 0.12), off=(-0.32 + i * 0.21, -0.14 + j * 0.28, 0.2)), green, parent=root, smooth=False)
                T.mesh('band', T._box((0.05, 0.265, 0.125), off=(-0.32 + i * 0.21, -0.14 + j * 0.28, 0.2)), T.paint('bandm', (240, 235, 220)), parent=root, smooth=False)
    if open_t is not None:
        T.key(hinge, 'rotation_euler', open_t - 0.01, (0, 0, 0), 'CONSTANT')
        T.key(hinge, 'rotation_euler', open_t + 0.35, (math.radians(-120), 0, 0))
    return root


def desk(loc, w=2.4, yaw=0.0, color=(120, 75, 45)):
    root = T._link(bpy.data.objects.new('desk', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('desktop', T._box((w, 1.1, 0.1), off=(0, 0, 1.0)), color, parent=root, ol=0.015, tex='wood', scale=4)
    for x in (-w / 2 + 0.35, w / 2 - 0.35):
        T.prop('pedestal', T._box((0.6, 1.0, 0.95), off=(x, 0, 0.48)), color, parent=root, ol=0.012, tex='wood', scale=4)
    return root


def billboard(loc, path, w=8, h=4, yaw=0.0, legs=True):
    root = T._link(bpy.data.objects.new('billboard', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    if legs:
        for x in (-w / 3, w / 3):
            T.prop('bbleg', T._box((0.25, 0.25, 3.0), off=(x, 0.2, 1.5)), (110, 80, 55), parent=root, ol=0.012)
    T.picture('bbface', path, w, h, loc=(0, 0, 3.0 + h / 2), parent=root, frame=(240, 240, 235), thick=0.1)
    return root


def pot(loc, parent=None, color=(190, 190, 195)):
    """A pressure cooker."""
    root = T._link(bpy.data.objects.new('pot', None), parent)
    root.location = loc
    T.prop('potbody', T._cyl(0.22, 0.3, 32, off=(0, 0, 0.15)), color, parent=root, ol=0.01, rough=0.25)
    T.prop('potlid', T._sphere(1, (0.23, 0.23, 0.07), off=(0, 0, 0.3)), color, parent=root, ol=0.01, rough=0.25)
    T.prop('pothandle', T._box((0.45, 0.05, 0.04), off=(0.3, 0, 0.3)), (30, 30, 30), parent=root, ol=0.006)
    T.prop('potvalve', T._cyl(0.03, 0.08, 12, off=(0, 0, 0.38)), (30, 30, 30), parent=root, ol=0.005)
    return root


def coins(t0, t1, at, every=0.12, parent=None, seed=4):
    """Coins dropping into a pile at `at` between t0 and t1."""
    gold = T.paint('gold', (240, 200, 70), rough=0.25, spec=0.9)
    rnd = random.Random(seed)
    t = t0
    i = 0
    while t < t1:
        x, y = at[0] + rnd.uniform(-0.12, 0.12), at[1] + rnd.uniform(-0.12, 0.12)
        c = T.mesh(f'coin{i}', T._cyl(0.06, 0.012, 20), gold, loc=(x, y, at[2] + 1.2), rot=(rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0), parent=parent)
        T.outline(c, 0.004)
        T.key(c, 'location', t, (x, y, at[2] + 1.2), 'LINEAR')
        T.key(c, 'location', t + 0.28, (x, y, at[2] + 0.02 + 0.012 * (i % 6)), 'LINEAR')
        T.key(c, 'rotation_euler', t + 0.28, (0, 0, rnd.uniform(0, 6)), 'CONSTANT')
        t += every
        i += 1


def tumbleweed(t0, t1, a, b, s=0.5):
    m = T.paint('weed', (170, 130, 80), rough=0.9)
    ob = T.mesh('tumbleweed', T._ico(s, 2, 0.3, seed=9), m)
    w = ob.modifiers.new('wire', 'WIREFRAME')
    w.thickness = 0.03
    T.key(ob, 'location', t0, (a[0], a[1], s), 'LINEAR')
    T.key(ob, 'location', t1, (b[0], b[1], s), 'LINEAR')
    T.key(ob, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
    T.key(ob, 'rotation_euler', t1, (0, 9 * (t1 - t0), 0), 'LINEAR')
    return ob


def wall_clock(loc, parent=None, t0=None, t1=None):
    root = T._link(bpy.data.objects.new('clock', None), parent)
    root.location = loc
    T.prop('clockface', T._cyl(0.35, 0.06, 40, axis='Y'), (250, 248, 240), parent=root, ol=0.012)
    T.prop('clockrim', T._cyl(0.38, 0.05, 40, axis='Y', off=(0, 0.02, 0)), (60, 40, 30), parent=root, ol=0.0)
    hand = T._link(bpy.data.objects.new('hand', None), root)
    T.mesh('minute', T._box((0.025, 0.02, 0.28), off=(0, -0.05, 0.12)), T.black(), parent=hand, smooth=False)
    T.mesh('hour', T._box((0.03, 0.02, 0.18), off=(0.07, -0.05, 0.0)), T.black(), parent=root, rot=(0, math.radians(70), 0), smooth=False)
    if t0 is not None:
        T.key(hand, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
        T.key(hand, 'rotation_euler', t1, (0, -math.radians(360 * (t1 - t0) / 2), 0), 'LINEAR')
    return root


# --------------------------------------------------------------------------
# landscape depth: far ridges, poles and wires, landmarks
# --------------------------------------------------------------------------

def ridge(radius=260, height=34, depth=70, color=(92, 124, 108), color2=None, seed=1, arc=(-180, 180), steps=180, wiggle=0.06):
    """A rolling ridgeline all around the set (Appalachian layers). Stack two or three at growing radius,
    each a little bluer — with T.haze they fall back like a painted backdrop."""
    def hk(i):
        x = i * wiggle + seed * 7.3
        return max(0.15, 0.62 + 0.42 * noise.noise(Vector((x, seed, 0))) + 0.2 * noise.noise(Vector((x * 3.1, seed + 4, 0))))

    def b(bm):
        rows = []
        for i in range(steps + 1):
            a = math.radians(arc[0] + (arc[1] - arc[0]) * i / steps)
            k = hk(i)
            sa, ca = math.sin(a), math.cos(a)
            prof = [(radius - depth * 0.55, -2.0), (radius - depth * 0.2, height * k * 0.72), (radius, height * k), (radius + depth * 0.35, height * k * 0.55)]
            rows.append([bm.verts.new((rr * sa, rr * ca, zz)) for rr, zz in prof])
        for i in range(steps):
            for j in range(3):
                bm.faces.new((rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]))
    m = T.paint(f'ridge{seed}', color, rough=0.95, tex='noise', color2=color2 or tuple(v * 0.82 for v in color), scale=0.02)
    return T.mesh(f'ridge{seed}', b, m)


def pole(loc, h=7.2, yaw=0.0, color=(120, 88, 60)):
    """A wooden telephone pole with a cross-arm and white insulators. Returns the wire anchor points."""
    root = T._link(bpy.data.objects.new('pole', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('polepost', T._cyl(0.13, h, 10, r2=0.1, off=(0, 0, h / 2)), color, parent=root, ol=0.012, tex='wood', scale=3)
    T.prop('polearm', T._box((1.9, 0.12, 0.12), off=(0, 0, h - 0.45)), color, parent=root, ol=0.008)
    tips = []
    for x in (-0.8, -0.3, 0.3, 0.8):
        T.prop('insul', T._cyl(0.045, 0.14, 10, off=(0, 0, 0.07)), (245, 245, 240), loc=(x, 0, h - 0.39), parent=root, ol=0.004, rough=0.3)
        c, s = math.cos(yaw), math.sin(yaw)
        tips.append((loc[0] + x * c, loc[1] + x * s, loc[2] + h - 0.24))
    return tips


def pole_line(points, h=7.2, sag=0.55, birds=0, seed=4):
    """Poles at each (x, y) with sagging wires between them; birds: how many sit on the wires."""
    pts = [Vector((p[0], p[1], 0)) for p in points]
    tops = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        yaw = math.atan2(d.y, d.x) + math.pi / 2
        tops.append(pole(tuple(p), h, yaw))
    wm = T.black()
    for i in range(len(tops) - 1):
        for a, b in zip(tops[i], tops[i + 1]):
            a, b = Vector(a), Vector(b)
            mid = (a + b) / 2 - Vector((0, 0, sag * 2))
            T._nurbs('wire', [tuple(a), tuple(mid), tuple(b)], 0.014, wm, None)
    if birds and len(tops) > 1:
        rnd = random.Random(seed)
        bm_ = T.paint('perched', (50, 46, 52), rough=0.9)
        for k in range(birds):
            i = rnd.randrange(len(tops) - 1)
            j = rnd.randrange(len(tops[i]))
            a, b = Vector(tops[i][j]), Vector(tops[i + 1][j])
            mid = (a + b) / 2 - Vector((0, 0, sag * 2))
            t = rnd.uniform(0.15, 0.85)
            p = (1 - t) ** 2 * a + 2 * t * (1 - t) * mid + t ** 2 * b
            bd = _bird('perch', bm_, None, s=rnd.uniform(0.9, 1.15))
            bd.location = p + Vector((0, 0, 0.075))
            bd.rotation_euler = (0, 0, math.atan2(b.y - a.y, b.x - a.x) + math.pi / 2 + rnd.choice((0, math.pi)))
    return tops


def water_tower(loc, s=1.0, color=(200, 200, 195), legs=(120, 100, 80), text=None):
    """A small-town water tower: a tank on four legs with a pointed cap."""
    root = T._link(bpy.data.objects.new('tower', None))
    root.location = loc
    root.scale = (s, s, s)
    for x in (-1.6, 1.6):
        for y in (-1.6, 1.6):
            T.prop('twleg', T._cyl(0.12, 9.6, 8, off=(0, 0, 4.8)), legs, loc=(x * 0.92, y * 0.92, 0), rot=(math.radians(-4 * y / 1.6), math.radians(4 * x / 1.6), 0),
                   parent=root, ol=0.01)
    for z in (3.2, 6.4):
        T.prop('twring', T._cyl(1.62, 0.1, 24, off=(0, 0, z)), legs, parent=root, ol=0.0)
    T.prop('twtank', T._cyl(2.4, 3.4, 32, off=(0, 0, 11.3)), color, parent=root, ol=0.03, tex='noise', scale=0.6, rough=0.5)
    T.prop('twcap', T._cyl(2.55, 1.5, 32, r2=0.15, off=(0, 0, 13.75)), tuple(v * 0.8 for v in color), parent=root, ol=0.03, rough=0.5)
    T.prop('twball', T._sphere(0.22), tuple(v * 0.8 for v in color), loc=(0, 0, 14.6), parent=root, ol=0.01)
    if text:
        p = paint2d.sign(text, 900, 260, bg=color, fg=(150, 40, 35), border=None)
        T.picture('twtext', p, 3.0, 0.87, loc=(0, -2.42, 11.4), parent=root)
    return root


def barn(loc, yaw=0.0, color=(170, 45, 38), trim=(245, 240, 228), roof=(70, 62, 58), w=7.0, d=9.0, h=4.0):
    """A red barn with a gabled roof and white X doors, facing -Y."""
    root = T._link(bpy.data.objects.new('barn', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    rh = w * 0.42

    def body(bm):
        prof = [(-w / 2, 0), (w / 2, 0), (w / 2, h), (0, h + rh), (-w / 2, h)]
        fr = [bm.verts.new((x, 0, z)) for x, z in prof]
        bk = [bm.verts.new((x, d, z)) for x, z in prof]
        bm.faces.new(fr[::-1])
        bm.faces.new(bk)
        for i in range(5):
            j = (i + 1) % 5
            bm.faces.new((fr[i], fr[j], bk[j], bk[i]))
    T.prop('barnbody', body, color, parent=root, ol=0.03, tex='wood', scale=2.5, rough=0.85)
    ang = math.atan2(rh, w / 2)
    sl = math.hypot(w / 2, rh) + 0.35
    for sx in (-1, 1):
        T.prop('barnroof', T._box((sl, d + 0.6, 0.16), off=(0, 0, 0)), roof, parent=root, loc=(sx * w / 4, d / 2, h + rh / 2 + 0.1),
               rot=(0, -sx * ang, 0), ol=0.02, tex='noise', scale=2)
    T.prop('barndoor', T._box((2.6, 0.08, 2.9), off=(0, -0.04, 1.45)), color, parent=root, ol=0.012, tex='wood', scale=3)
    for a in (1, -1):
        T.prop('barnx', T._box((0.14, 0.06, 3.9), off=(0, -0.1, 0)), trim, loc=(0, 0, 1.45), rot=(0, a * math.atan2(2.6, 2.9), 0), parent=root, ol=0.0)
    T.prop('barnfr', T._box((2.8, 0.06, 3.1), off=(0, -0.09, 1.5)), trim, parent=root, ol=0.0)
    T.prop('barnloft', T._box((1.2, 0.08, 1.0), off=(0, -0.05, h + 0.6)), trim, parent=root, ol=0.01)
    return root


def windmill(loc, t0=0.0, t1=10.0, s=1.0, rpm=24, color=(150, 150, 155)):
    """An American farm windmill: a tapering lattice tower and a turning fan of blades."""
    root = T._link(bpy.data.objects.new('windmill', None))
    root.location = loc
    root.scale = (s, s, s)
    H = 9.0
    for x in (-1, 1):
        for y in (-1, 1):
            a, b = Vector((x * 1.1, y * 1.1, 0)), Vector((x * 0.22, y * 0.22, H))
            d = b - a
            T.prop('wmleg', T._cyl(0.05, d.length, 6, off=(0, 0, d.length / 2)), color, loc=tuple(a), parent=root,
                   rot=d.to_track_quat('Z', 'Y').to_euler(), ol=0.006)
    for z in (2.5, 5.0, 7.3):
        k = 1.1 - 0.88 * z / H
        T.prop('wmring', T._box((2 * k, 2 * k, 0.06)), color, loc=(0, 0, z), parent=root, ol=0.0)
    hub = T._link(bpy.data.objects.new('wmhub', None), root)
    hub.location = (0, -0.35, H + 0.2)
    for i in range(18):
        a = i / 18 * math.tau
        T.prop('wmblade', T._box((0.26, 0.03, 1.4), off=(0, 0, 0.95)), (225, 225, 220), parent=hub, rot=(0, a, 0), ol=0.004)
    T.prop('wmring2', T._cyl(1.7, 0.04, 36, axis='Y'), color, parent=hub, ol=0.0)
    T.prop('wmtail', T._box((0.05, 2.4, 0.9), off=(0, 1.4, 0)), (225, 225, 220), loc=(0, 0, H + 0.2), parent=root, ol=0.008)
    T.key(hub, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
    T.key(hub, 'rotation_euler', t1, (0, rpm / 60 * (t1 - t0) * math.tau, 0), 'LINEAR')
    return root


def bush(loc, s=1.0, color=(78, 128, 58), seed=0):
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('bush', None))
    root.location = loc
    c2 = tuple(v * 0.72 for v in color)
    for i in range(3):
        o = (rnd.uniform(-0.45, 0.45) * s, rnd.uniform(-0.3, 0.3) * s, (0.35 + rnd.uniform(0, 0.2)) * s)
        T.prop('bushball', T._ico(0.55 * s * rnd.uniform(0.8, 1.1), 2, 0.12, scale=(1, 1, 0.8), seed=rnd.randint(0, 99)), color, loc=o, parent=root,
               tex='noise', color2=c2, scale=3, ol=0.015)
    return root


def barrel(loc, color=(140, 92, 55), yaw=0.0):
    root = T._link(bpy.data.objects.new('barrel', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('barrelbody', T._cyl(0.36, 1.0, 20, off=(0, 0, 0.5)), color, parent=root, ol=0.012, tex='wood', scale=8)
    for z in (0.15, 0.85):
        T.prop('barrelband', T._cyl(0.375, 0.06, 20, off=(0, 0, z)), (60, 58, 60), parent=root, ol=0.0, rough=0.4)
    return root


def crate(loc, s=0.7, yaw=0.0, color=(185, 140, 85)):
    T.prop('crate', T._box((s, s, s), off=(0, 0, s / 2), bevel=0.02), color, loc=loc, rot=(0, 0, yaw), ol=0.01, tex='wood', scale=10)
    T.prop('crateslat', T._box((s * 1.02, s * 1.02, s * 0.12), off=(0, 0, s * 0.5)), tuple(v * 0.78 for v in color), loc=loc, rot=(0, 0, yaw), ol=0.0)


def bench(loc, yaw=0.0, color=(120, 80, 50), w=1.6):
    root = T._link(bpy.data.objects.new('bench', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('benchseat', T._box((w, 0.45, 0.07), off=(0, 0, 0.46)), color, parent=root, ol=0.008, tex='wood', scale=6)
    T.prop('benchback', T._box((w, 0.06, 0.4), off=(0, 0.22, 0.75)), color, parent=root, ol=0.008, tex='wood', scale=6)
    for x in (-w / 2 + 0.12, w / 2 - 0.12):
        T.prop('benchleg', T._box((0.07, 0.4, 0.46), off=(x, 0, 0.23)), (50, 45, 45), parent=root, ol=0.005)
    return root


def lamp_post(loc, h=4.2, color=(40, 50, 45), glow=False):
    T.prop('lpost', T._cyl(0.07, h, 10, off=(0, 0, h / 2)), color, loc=loc, ol=0.008)
    T.prop('lpbase', T._cyl(0.16, 0.4, 10, off=(0, 0, 0.2)), color, loc=loc, ol=0.008)
    gm = T.flat('lpglow', (255, 225, 160), 3.0) if glow else T.paint('lpglass', (250, 245, 225), rough=0.3)
    T.mesh('lphead', T._sphere(0.24, (1, 1, 1.25)), gm, loc=(loc[0], loc[1], loc[2] + h + 0.2))
    T.prop('lpcap', T._cyl(0.28, 0.12, 12, r2=0.05, off=(0, 0, 0.06)), color, loc=(loc[0], loc[1], loc[2] + h + 0.48), ol=0.006)


def round_sign(loc, text, h=4.6, bg=(200, 40, 35), fg=(255, 245, 225)):
    """A roadside pole sign (GAS, EAT…)."""
    T.prop('rspost', T._cyl(0.08, h, 10, off=(0, 0, h / 2)), (90, 90, 95), loc=loc, ol=0.008)
    p = paint2d.sign(text, 700, 700, bg=bg, fg=fg, border=fg)
    return T.picture('rsface', p, 1.4, 1.4, loc=(loc[0], loc[1], loc[2] + h + 0.5), frame=(240, 240, 235), thick=0.05)


# --------------------------------------------------------------------------
# interior dressing
# --------------------------------------------------------------------------

def wainscot(w, d, at=(0, 0, 0), color=(150, 70, 50), rail=(245, 238, 222), height=1.1, back_only=False):
    """Wood panelling with a chair rail and a skirting board round the back and side walls of a room() of the same size."""
    root = T._link(bpy.data.objects.new('wains', None))
    root.location = at
    wm = T.paint('wainsc', color, rough=0.6, tex='wood', scale=10)
    rm = T.paint('wrail', rail, rough=0.5)
    T.mesh('wpanel', T._box((w - 0.25, 0.05, height), off=(0, d - 1.12, height / 2)), wm, parent=root, smooth=False)
    T.mesh('wrailb', T._box((w - 0.25, 0.1, 0.08), off=(0, d - 1.12, height + 0.02)), rm, parent=root, smooth=False)
    if not back_only:
        for sx in (-1, 1):
            x = sx * (w / 2 - 0.12)
            T.mesh('wpanels', T._box((0.05, d - 1.2, height), off=(x, d / 2 - 1.6, height / 2)), wm, parent=root, smooth=False)
            T.mesh('wrails', T._box((0.1, d - 1.2, 0.08), off=(x, d / 2 - 1.6, height + 0.02)), rm, parent=root, smooth=False)
    return root


def shelf(loc, w=2.2, levels=(1.55, 2.1), seed=3, color=(120, 80, 50), items='jars'):
    """Wall shelves loaded with jars, tins and bottles (items='jars') or books (items='books')."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('shelf', None))
    root.location = loc
    jarcols = [(230, 170, 60), (200, 60, 45), (120, 160, 80), (240, 230, 200), (110, 70, 45), (70, 120, 170), (240, 200, 90)]
    for z in levels:
        T.prop('shelfboard', T._box((w, 0.32, 0.05), off=(0, -0.16, z)), color, parent=root, ol=0.008, tex='wood', scale=8)
        for x in (-w / 2 + 0.15, w / 2 - 0.15):
            T.prop('shelfbr', T._box((0.04, 0.26, 0.16), off=(x, -0.14, z - 0.1)), (60, 50, 45), parent=root, ol=0.0)
        x = -w / 2 + 0.12
        while x < w / 2 - 0.12:
            c = rnd.choice(jarcols)
            if items == 'books':
                bw, bh = rnd.uniform(0.05, 0.09), rnd.uniform(0.24, 0.34)
                T.prop('book', T._box((bw, 0.22, bh), off=(0, 0, bh / 2)), c, loc=(x + bw / 2, -0.15, z + 0.025), parent=root, ol=0.004,
                       rot=(0, math.radians(rnd.choice((0, 0, 0, 8))), 0), rough=0.6)
                x += bw + 0.005
            else:
                r, hh = rnd.uniform(0.06, 0.09), rnd.uniform(0.14, 0.26)
                T.prop('jar', T._cyl(r, hh, 16, off=(0, 0, hh / 2)), c, loc=(x + r, -0.16, z + 0.025), parent=root, ol=0.005, rough=0.3)
                T.prop('lid', T._cyl(r * 0.9, 0.03, 16, off=(0, 0, hh + 0.015)), (210, 190, 120), loc=(x + r, -0.16, z + 0.025), parent=root, ol=0.0, rough=0.3)
                x += 2 * r + rnd.uniform(0.02, 0.08)
    return root


def pendant(loc, drop=0.9, color=(200, 45, 38), energy=60, ceiling=None):
    """A hanging lamp: a cord from the ceiling, a coloured shade, a glowing bulb and its light."""
    x, y, z = loc
    top = ceiling if ceiling is not None else z + drop
    T.mesh('cord', T._cyl(0.01, top - z, 6, off=(0, 0, (top - z) / 2)), T.black(), loc=(x, y, z))
    T.prop('shade', T._cyl(0.3, 0.28, 24, r2=0.08, off=(0, 0, -0.14)), color, loc=(x, y, z), ol=0.01, rough=0.4)
    T.mesh('bulb', T._sphere(0.09), T.flat('bulbglow', (255, 230, 170), 6.0), loc=(x, y, z - 0.27))
    return T.lamp((x, y, z - 0.35), energy, (255, 215, 160), 0.15)


def window(loc, w=2.2, h=1.5, view='hills', yaw=0.0, emit=1.3, frame=(245, 240, 228), seed=1):
    """A window onto a painted view (it glows a little so the room feels lit from outside); facing -Y unless yawed."""
    root = T._link(bpy.data.objects.new('window', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.picture('view', paint2d.view(view, seed=seed), w, h, parent=root, emit=emit)
    fm = T.paint('winfr', frame, rough=0.5)
    for (sx, sz, ox, oz) in ((w + 0.2, 0.1, 0, h / 2 + 0.05), (w + 0.2, 0.14, 0, -h / 2 - 0.07), (0.1, h, -w / 2 - 0.05, 0), (0.1, h, w / 2 + 0.05, 0),
                             (0.06, h, 0, 0), (w, 0.06, 0, 0)):
        T.mesh('winbar', T._box((sx, 0.08, sz), off=(ox, -0.04, oz)), fm, parent=root, smooth=False)
    T.prop('sill', T._box((w + 0.4, 0.22, 0.06), off=(0, -0.11, -h / 2 - 0.12)), frame, parent=root, ol=0.006)
    return root


def framed(loc, w=0.7, h=0.55, kind='hills', seed=2, yaw=0.0, frame=(110, 70, 40)):
    """A small framed painting on a wall."""
    root = T._link(bpy.data.objects.new('framed', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.picture('art', paint2d.view(kind, seed=seed, w=600, h=int(600 * h / w)), w, h, parent=root, frame=frame, thick=0.05)
    return root


def plant(loc, s=1.0, pot=(190, 95, 60), color=(70, 130, 60), seed=1):
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new('plant', None))
    root.location = loc
    T.prop('pot', T._cyl(0.22 * s, 0.4 * s, 16, r2=0.17 * s, off=(0, 0, 0.2 * s)), pot, parent=root, ol=0.008, rough=0.7)
    for i in range(7):
        a = i / 7 * math.tau + rnd.uniform(-0.3, 0.3)
        tilt = rnd.uniform(0.3, 0.7)
        T.prop('leaf', T._sphere(1, (0.07 * s, 0.07 * s, 0.38 * s), off=(0, 0, 0.35 * s)), color, loc=(0, 0, 0.36 * s), parent=root,
               rot=(tilt * math.cos(a), tilt * math.sin(a), 0), ol=0.006, tex='noise', color2=tuple(v * 0.7 for v in color), scale=5)
    return root


def desk_lamp(loc, color=(40, 110, 70), energy=25):
    """A banker's lamp: a green glass shade on a brass stand, glowing."""
    T.prop('dlbase', T._cyl(0.1, 0.03, 16, off=(0, 0, 0.015)), (200, 160, 70), loc=loc, ol=0.004, rough=0.3)
    T.prop('dlstem', T._cyl(0.015, 0.32, 8, off=(0, 0, 0.16)), (200, 160, 70), loc=loc, ol=0.0, rough=0.3)
    T.prop('dlshade', T._cyl(0.1, 0.32, 16, axis='X', off=(0, 0, 0.36)), color, loc=loc, ol=0.005, rough=0.15)
    T.lamp((loc[0], loc[1] - 0.05, loc[2] + 0.28), energy, (255, 215, 150), 0.08)


def cash_register(loc, yaw=0.0, color=(205, 170, 80)):
    root = T._link(bpy.data.objects.new('register', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('regbody', T._box((0.45, 0.42, 0.22), off=(0, 0, 0.11), bevel=0.02), color, parent=root, ol=0.008, rough=0.3)
    T.prop('regtop', T._box((0.42, 0.25, 0.22), off=(0, 0.06, 0.3), bevel=0.02), color, parent=root, ol=0.008, rough=0.3, rot=(math.radians(-25), 0, 0))
    T.prop('regsign', T._box((0.3, 0.03, 0.12), off=(0, 0.1, 0.5)), (250, 248, 240), parent=root, ol=0.004)
    return root


def sidewalk(x0, x1, y0, y1, color=(200, 196, 188)):
    T.prop('sidewalk', T._box((x1 - x0, y1 - y0, 0.14), off=((x0 + x1) / 2, (y0 + y1) / 2, 0.07)), color, ol=0.01, tex='noise', scale=1.5)
    T.prop('curb', T._box((x1 - x0, 0.15, 0.16), off=((x0 + x1) / 2, y0, 0.08)), tuple(v * 0.9 for v in color), ol=0.006)


def beams(w, d, h, at=(0, 0, 0), every=2.0, color=(120, 80, 50)):
    """Wooden ceiling beams across a room() of the same size."""
    y = 0.5
    while y < d - 1.2:
        T.prop('beam', T._box((w - 0.3, 0.22, 0.24), off=(0, 0, 0)), color, loc=(at[0], at[1] + y, at[2] + h - 0.14), ol=0.01, tex='wood', scale=4)
        y += every


def ceiling_fan(loc, rpm=50, t0=0.0, t1=60.0, color=(235, 230, 220), blades=(140, 95, 60)):
    """A turning ceiling fan hanging from loc (the ceiling point)."""
    x, y, z = loc
    T.mesh('fanrod', T._cyl(0.025, 0.45, 8, off=(0, 0, -0.22)), T.black(), loc=loc)
    hub = T._link(bpy.data.objects.new('fanhub', None))
    hub.location = (x, y, z - 0.5)
    T.prop('fanmotor', T._cyl(0.14, 0.16, 20), color, parent=hub, ol=0.008, rough=0.4)
    for i in range(4):
        T.prop('fanblade', T._box((0.62, 0.15, 0.015), off=(0.42, 0, -0.04)), blades, parent=hub, rot=(0, 0, i * math.pi / 2), ol=0.005, tex='wood', scale=8)
    T.key(hub, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
    T.key(hub, 'rotation_euler', t1, (0, 0, rpm / 60 * (t1 - t0) * math.tau), 'LINEAR')
    return hub


# --------------------------------------------------------------------------
# the diner: back kitchen, counter clutter, booths, jukebox
# --------------------------------------------------------------------------

def back_kitchen(x0=-2.9, x1=3.2, y=7.45, steam_on=True, seed=5):
    """A back counter along the wall behind the main counter: a stove with steaming pots, a coffee urn,
    a pie stand, stacked plates and a rail of hanging pans."""
    rnd = random.Random(seed)
    w = x1 - x0
    cx = (x0 + x1) / 2
    T.prop('bkbody', T._box((w, 0.75, 0.92), off=(0, 0, 0.46)), (150, 60, 48), loc=(cx, y, 0), ol=0.015, tex='wood', scale=5)
    T.prop('bktop', T._box((w + 0.1, 0.8, 0.05), off=(0, 0, 0.945)), (205, 205, 210), loc=(cx, y, 0), ol=0.01, rough=0.3)
    # stove: a black range with burners, two pots and a frying pan
    sx = x0 + 0.9
    T.prop('stove', T._box((1.5, 0.78, 0.95), off=(0, 0, 0.475), bevel=0.03), (60, 60, 65), loc=(sx, y, 0), ol=0.012, rough=0.4)
    T.prop('stovedoor', T._box((1.2, 0.04, 0.45), off=(0, -0.4, 0.4)), (85, 85, 90), loc=(sx, y, 0), ol=0.006, rough=0.3)
    for i, (dx, dy) in enumerate(((-0.4, -0.1), (0.35, 0.12))):
        p = (sx + dx, y + dy, 0.97)
        T.prop('kpot', T._cyl(0.2, 0.3, 24, off=(0, 0, 0.15)), (175, 178, 185), loc=p, ol=0.008, rough=0.25)
        T.prop('kpotlid', T._sphere(1, (0.21, 0.21, 0.05), seg=20, rings=8, off=(0, 0, 0.3)), (160, 162, 168), loc=p, ol=0.006, rough=0.25)
        if steam_on:
            steam((p[0], p[1], 1.32), seed=seed + i)
    T.prop('fpan', T._cyl(0.22, 0.06, 24, off=(0, 0, 0.03)), (40, 40, 42), loc=(sx + 0.35, y - 0.22, 0.97), ol=0.006, rough=0.4)
    T.prop('fpanh', T._box((0.35, 0.05, 0.03), off=(0.38, 0, 0.05)), (40, 40, 42), loc=(sx + 0.35, y - 0.22, 0.97), rot=(0, 0, -0.5), ol=0.004)
    # coffee urn
    ux = x0 + 2.2
    T.prop('urn', T._cyl(0.2, 0.55, 20, off=(0, 0, 0.275)), (210, 205, 195), loc=(ux, y, 0.97), ol=0.008, rough=0.2)
    T.prop('urntop', T._sphere(0.2, (1, 1, 0.5), seg=20, rings=8), (210, 205, 195), loc=(ux, y, 1.52), ol=0.006, rough=0.2)
    T.prop('urntap', T._box((0.06, 0.12, 0.06), off=(0, -0.24, 0.12)), (40, 40, 40), loc=(ux, y, 0.97), ol=0.003)
    for k in range(4):  # cups on saucers
        cpx = ux + 0.38 + k * 0.18
        T.prop('saucer', T._cyl(0.07, 0.01, 16), (245, 245, 240), loc=(cpx, y - 0.2, 0.975), ol=0.002)
        T.prop('cup', T._cyl(0.045, 0.07, 16, r2=0.05, off=(0, 0, 0.04)), (245, 245, 240), loc=(cpx, y - 0.2, 0.98), ol=0.003)
    # a pie on a stand, a stack of plates, bread
    px = x0 + 3.6
    T.prop('piestand', T._cyl(0.05, 0.18, 12, off=(0, 0, 0.09)), (230, 230, 235), loc=(px, y, 0.97), ol=0.004, rough=0.2)
    T.prop('pieplate', T._cyl(0.24, 0.02, 24), (240, 240, 245), loc=(px, y, 1.16), ol=0.004, rough=0.2)
    T.prop('pie', T._cyl(0.2, 0.07, 24, r2=0.17, off=(0, 0, 0.04)), (215, 160, 80), loc=(px, y, 1.17), ol=0.005, tex='noise', color2=(180, 115, 50), scale=30)
    for k in range(7):
        T.prop('plate', T._cyl(0.16, 0.015, 20), (248, 248, 244), loc=(px + 0.6, y + 0.05, 0.98 + k * 0.018), ol=0.0 if k < 6 else 0.004, rough=0.25)
    for k in range(3):
        T.prop('loaf', T._sphere(0.12, (1.4, 0.8, 0.6), seg=14, rings=8), (200, 140, 70), loc=(px + 1.15 + k * 0.08, y + 0.05 - k * 0.12, 1.03), ol=0.004,
               tex='noise', color2=(160, 100, 50), scale=20)
    # pans hanging from a rail above the stove
    rail_z = 2.05
    T.prop('panrail', T._cyl(0.02, 1.6, 8, axis='X'), (60, 60, 62), loc=(sx + 0.1, 7.84, rail_z), ol=0.0)
    for k in range(5):
        hx = sx - 0.55 + k * 0.32
        r = rnd.uniform(0.1, 0.16)
        T.prop('hook', T._cyl(0.008, 0.12, 6, off=(0, 0, -0.06)), (60, 60, 62), loc=(hx, 7.83, rail_z), ol=0.0)
        if k % 2:
            T.prop('ladle', T._box((0.025, 0.012, 0.42), off=(0, 0, -0.33)), (170, 170, 175), loc=(hx, 7.81, rail_z), ol=0.003, rough=0.3)
            T.prop('ladlecup', T._sphere(0.05, seg=12, rings=6), (170, 170, 175), loc=(hx, 7.81, rail_z - 0.56), ol=0.003, rough=0.3)
        else:
            T.prop('hpan', T._cyl(r, 0.04, 20, axis='Y'), (45, 45, 48) if k != 2 else (185, 110, 60), loc=(hx, 7.8, rail_z - 0.24 - r), ol=0.005, rough=0.35)
            T.prop('hpanh', T._box((0.03, 0.02, 0.22), off=(0, 0, 0.11)), (45, 45, 48), loc=(hx, 7.8, rail_z - 0.26), ol=0.003)


def counter_clutter(y=1.58, z=1.12, xs=(-3.1, 1.6), seed=3):
    """The little things on a diner counter: napkin holders, salt and pepper, ketchup and mustard, a sugar jar."""
    chrome = T.paint('chrome2', (215, 215, 220), rough=0.18)
    for x in xs:
        T.outline(T.mesh('napkins', T._box((0.16, 0.09, 0.14), off=(0, 0, 0.07), bevel=0.01), chrome, loc=(x, y, z)), 0.004)
        T.mesh('napkin', T._box((0.13, 0.05, 0.11), off=(0, 0, 0.1)), T.paint('napkinw', (250, 250, 248), rough=0.9), loc=(x, y, z))
        for k, col in enumerate(((245, 245, 240), (60, 55, 50))):  # salt, pepper
            T.prop('shaker', T._cyl(0.025, 0.08, 12, off=(0, 0, 0.04)), col, loc=(x + 0.17 + k * 0.07, y, z), ol=0.003, rough=0.3)
            T.mesh('shakertop', T._sphere(0.026, (1, 1, 0.6), seg=10, rings=6), chrome, loc=(x + 0.17 + k * 0.07, y, z + 0.085))
        for k, col in enumerate(((200, 30, 28), (235, 190, 40))):  # ketchup, mustard
            bx = x + 0.38 + k * 0.1
            T.prop('bottle', T._cyl(0.035, 0.16, 14, r2=0.025, off=(0, 0, 0.08)), col, loc=(bx, y, z), ol=0.004, rough=0.3)
            T.prop('cap', T._cyl(0.012, 0.04, 8, r2=0.004, off=(0, 0, 0.18)), col, loc=(bx, y, z), ol=0.002, rough=0.3)
        T.prop('sugar', T._cyl(0.045, 0.12, 14, off=(0, 0, 0.06)), (235, 235, 238), loc=(x + 0.62, y, z), ol=0.004, rough=0.1)
        T.mesh('sugartop', T._cyl(0.047, 0.04, 14, r2=0.02, off=(0, 0, 0.14)), chrome, loc=(x + 0.62, y, z))


def booth(loc, color=(195, 45, 40), cloth=((215, 45, 40), (248, 244, 236)), yaw=0.0, seed=1):
    """A diner booth: a table with a checked cloth between two red upholstered benches (along +-Y)."""
    root = T._link(bpy.data.objects.new('booth', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('btleg', T._cyl(0.05, 0.72, 10, off=(0, 0, 0.36)), (200, 200, 205), parent=root, ol=0.005, rough=0.25)
    T.prop('btfoot', T._cyl(0.25, 0.03, 16), (200, 200, 205), parent=root, ol=0.004, rough=0.25)
    T.prop('bttop', T._box((0.9, 1.1, 0.05), off=(0, 0, 0.75)), cloth[0], parent=root, ol=0.008, tex='checker', color2=cloth[1], scale=9, rough=0.8)
    for sy in (-1, 1):
        T.prop('bseat', T._box((0.95, 0.5, 0.14), off=(0, sy * 0.85, 0.45), bevel=0.04), color, parent=root, ol=0.01, rough=0.45)
        T.prop('bback', T._box((0.95, 0.14, 0.75), off=(0, sy * 1.08, 0.85), bevel=0.05), color, parent=root, ol=0.01, rough=0.45)
        T.prop('bbase', T._box((0.95, 0.5, 0.38), off=(0, sy * 0.85, 0.19)), (120, 60, 45), parent=root, ol=0.008, tex='wood', scale=6)
    T.prop('btnap', T._box((0.12, 0.07, 0.1), off=(0.3, 0.35, 0.83)), (215, 215, 220), parent=root, ol=0.003, rough=0.2)
    T.prop('btcup', T._cyl(0.045, 0.08, 14, off=(-0.15, -0.2, 0.815)), (245, 245, 240), parent=root, ol=0.003)
    return root


def jukebox(loc, yaw=0.0):
    """A glowing jukebox: a rounded wooden case, coloured light tubes and a chrome grille."""
    root = T._link(bpy.data.objects.new('jukebox', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('jbbody', T._box((0.9, 0.6, 1.35), off=(0, 0, 0.675), bevel=0.05), (130, 70, 40), parent=root, ol=0.012, tex='wood', scale=6)
    T.prop('jbtop', T._cyl(0.45, 0.6, 24, axis='Y', off=(0, 0, 1.35)), (130, 70, 40), parent=root, ol=0.012, tex='wood', scale=6)
    for k, col in enumerate(((255, 120, 60), (255, 210, 90), (120, 220, 255))):
        r = 0.42 - k * 0.07
        T.mesh('jbtube', T._cyl(r, 0.62, 24, axis='Y', off=(0, -0.01 * k, 1.35)), T.flat(f'jbglow{k}', col, 1.6), parent=root)
    T.mesh('jbface', T._cyl(0.2, 0.64, 24, axis='Y', off=(0, 0, 1.35)), T.paint('jbwindow', (60, 40, 30), rough=0.2), parent=root)
    T.prop('jbgrille', T._box((0.6, 0.05, 0.5), off=(0, -0.3, 0.45)), (210, 210, 215), parent=root, ol=0.006, tex='stripes', color2=(120, 120, 125), scale=30, rough=0.25)
    return root


# --------------------------------------------------------------------------
# the office
# --------------------------------------------------------------------------

def rug(loc, w=3.2, d=2.2, seed=1, yaw=0.0):
    p = paint2d.rug(seed)
    return T.picture('rug', p, w, d, loc=(loc[0], loc[1], loc[2] + 0.012), rot=(math.radians(-90), 0, yaw), rough=0.95)


def filing_cabinet(loc, yaw=0.0, color=(120, 128, 120)):
    root = T._link(bpy.data.objects.new('cabinet', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('cab', T._box((0.5, 0.65, 1.35), off=(0, 0, 0.675), bevel=0.015), color, parent=root, ol=0.01, rough=0.4)
    for k in range(4):
        z = 0.2 + k * 0.32
        T.prop('drawerline', T._box((0.46, 0.01, 0.012), off=(0, -0.33, z + 0.15)), tuple(c * 0.6 for c in color), parent=root, ol=0.0)
        T.prop('handle', T._box((0.12, 0.03, 0.025), off=(0, -0.34, z)), (200, 200, 205), parent=root, ol=0.002, rough=0.2)
        T.prop('label', T._box((0.09, 0.005, 0.05), off=(0, -0.33, z + 0.07)), (245, 240, 225), parent=root, ol=0.0)
    for k in range(3):  # papers on top
        T.prop('fpaper', T._box((0.22, 0.3, 0.004), off=(0, 0, 1.355 + k * 0.005)), (250, 248, 240), parent=root, rot=(0, 0, 0.1 * k), ol=0.0)
    return root


def coat_rack(loc, hat=(40, 38, 36), coat=(90, 80, 70)):
    T.prop('rackpole', T._cyl(0.035, 1.8, 10, off=(0, 0, 0.9)), (90, 60, 40), loc=loc, ol=0.005, tex='wood', scale=8)
    T.prop('rackfoot', T._cyl(0.25, 0.05, 12, r2=0.2), (90, 60, 40), loc=loc, ol=0.005)
    T.prop('rackhat', T._cyl(0.17, 0.02, 20), hat, loc=(loc[0], loc[1], loc[2] + 1.85), ol=0.004)
    T.prop('rackhattop', T._cyl(0.1, 0.12, 20, r2=0.09, off=(0, 0, 0.07)), hat, loc=(loc[0], loc[1], loc[2] + 1.85), ol=0.004)
    T.prop('rackcoat', T._sphere(0.26, (0.8, 0.5, 2.0), seg=16, rings=10, taper=-0.35), coat, loc=(loc[0] + 0.12, loc[1] - 0.05, loc[2] + 1.25), ol=0.008,
           tex='brush', color2=tuple(c * 0.8 for c in coat), scale=12)


def desk_things(loc, seed=2):
    """On the executive's desk (loc = desk centre on its top): a rotary phone, a globe, an in-tray of papers,
    a pen stand and a name plate."""
    x, y, z = loc
    blk = (35, 33, 32)
    T.prop('phone', T._box((0.22, 0.26, 0.08), off=(0, 0, 0.04), bevel=0.03), blk, loc=(x + 0.95, y + 0.25, z), ol=0.005, rough=0.25)
    T.prop('receiver', T._box((0.26, 0.07, 0.05), off=(0, 0, 0.11), bevel=0.02), blk, loc=(x + 0.95, y + 0.25, z), ol=0.004, rough=0.25)
    T.prop('dial', T._cyl(0.06, 0.01, 16), (230, 225, 215), loc=(x + 0.95, y + 0.16, z + 0.085), rot=(math.radians(-25), 0, 0), ol=0.002)
    T.prop('globestand', T._cyl(0.08, 0.04, 14), (120, 80, 45), loc=(x + 1.15, y - 0.25, z), ol=0.003)
    T.prop('globe', T._sphere(0.14, seg=20, rings=12), (80, 140, 190), loc=(x + 1.15, y - 0.25, z + 0.2), ol=0.005, tex='noise', color2=(120, 170, 90), scale=6, rough=0.4)
    T.prop('globering', T._cyl(0.16, 0.012, 24, axis='X'), (190, 160, 80), loc=(x + 1.15, y - 0.25, z + 0.2), rot=(0, 0.4, 0), ol=0.0, rough=0.3)
    T.prop('tray', T._box((0.34, 0.26, 0.06), off=(0, 0, 0.03)), (110, 70, 45), loc=(x - 0.95, y + 0.3, z), ol=0.004, tex='wood', scale=10)
    for k in range(6):
        T.prop('tpaper', T._box((0.3, 0.22, 0.004), off=(0, 0, 0.012 + k * 0.006)), (250, 248, 240), loc=(x - 0.95, y + 0.3, z), rot=(0, 0, 0.05 * (k % 3 - 1)), ol=0.0)
    T.prop('penstand', T._box((0.18, 0.08, 0.03)), (40, 40, 40), loc=(x + 0.55, y + 0.35, z + 0.015), ol=0.003)
    T.prop('pen', T._cyl(0.006, 0.16, 6), (30, 30, 30), loc=(x + 0.55, y + 0.35, z + 0.09), rot=(0.4, 0, 0), ol=0.0)
    T.prop('nameplate', T._box((0.32, 0.05, 0.07), off=(0, 0, 0.035)), (190, 160, 80), loc=(x - 0.6, y - 0.35, z), ol=0.003, rough=0.25)


def radiator(loc, w=1.2, yaw=0.0, color=(225, 222, 212)):
    root = T._link(bpy.data.objects.new('radiator', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    n = int(w / 0.1)
    for k in range(n):
        T.prop('fin', T._box((0.06, 0.18, 0.7), off=(-w / 2 + (k + 0.5) * w / n, 0, 0.45), bevel=0.02), color, parent=root, ol=0.003, rough=0.4)
    T.prop('radpipe', T._cyl(0.025, w, 8, axis='X', off=(0, 0, 0.12)), color, parent=root, ol=0.002, rough=0.4)
    return root


def blinds(loc, w=2.4, h=1.6, down=0.45, yaw=0.0, color=(240, 236, 225)):
    """Venetian blinds pulled part-way down a window (loc = window centre)."""
    root = T._link(bpy.data.objects.new('blinds', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    m = T.paint('slat', color, rough=0.5)
    n = int(h * down / 0.055)
    for k in range(n):
        T.mesh('slat', T._box((w, 0.05, 0.008)), m, loc=(0, -0.06, h / 2 - 0.04 - k * 0.055), rot=(math.radians(25), 0, 0), parent=root, smooth=False)
    T.prop('blindtop', T._box((w + 0.06, 0.08, 0.06)), color, loc=(0, -0.06, h / 2 + 0.02), parent=root, ol=0.004)
    return root


def frame_through(loc, yaw=0.0, w=3.4, h=3.0, hole=(1.1, 2.1), sill=0.0, color=(120, 80, 50), wall=None, thick=0.14):
    """A foreground wall with an opening (a doorway when sill=0, else a window) to shoot THROUGH:
    put it between the camera and the action; with a shallow f-stop it blurs into a dark frame.
    Faces -Y unless yawed; loc is the middle of the opening's bottom edge."""
    root = T._link(bpy.data.objects.new('through', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    ow, oh = hole
    wm = wall if hasattr(wall, 'node_tree') else T.paint('through.wall', wall or (70, 58, 50), rough=0.9, tex='noise', scale=3)  # a colour or a ready material
    fm = T.paint('through.frame', color, rough=0.6, tex='wood', scale=3)
    z0 = -sill
    side = (w - ow) / 2
    for sx, sz, ox, oz in ((side, h, -(ow + side) / 2, z0 + h / 2), (side, h, (ow + side) / 2, z0 + h / 2),
                           (ow, h - sill - oh, 0, oh + (h - sill - oh) / 2)):
        if sx > 0 and sz > 0:
            T.mesh('through.w', T._box((sx, thick, sz), off=(ox, 0, oz)), wm, parent=root, smooth=False)
    if sill > 0:
        T.mesh('through.w', T._box((ow, thick, sill), off=(0, 0, -sill / 2)), wm, parent=root, smooth=False)
    for sx, sz, ox, oz in ((0.12, oh, -ow / 2 - 0.06, oh / 2), (0.12, oh, ow / 2 + 0.06, oh / 2), (ow + 0.24, 0.12, 0, oh + 0.06)) + \
            (((ow + 0.3, 0.1, 0, -0.05),) if sill > 0 else ()):
        ob = T.mesh('through.f', T._box((sx, thick + 0.06, sz), off=(ox, 0, oz)), fm, parent=root, smooth=False)
        T.outline(ob, 0.01)
    return root
