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


def _grid(w, h, nx, ny, height=None, off=(0, 0, 0)):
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
                bm.faces.new((bm.verts[a], bm.verts[a + 1], bm.verts[a + nx + 2], bm.verts[a + nx + 1]))
    return b


def hills(size=400, flat_r=30, amp=18, scale=0.012, color=(110, 160, 70), color2=(70, 120, 50), seed=2, center=(0, 0)):
    """Rolling hills that stay flat near `center` (radius flat_r) so the set can sit there."""
    def h(x, y):
        d = math.hypot(x - center[0], y - center[1])
        k = min(1, max(0, (d - flat_r) / (flat_r * 1.5)))
        return amp * k * (noise.noise(Vector((x * scale + seed, y * scale, 0))) * 0.8 + 0.6 * noise.noise(Vector((x * scale * 3, y * scale * 3 + seed, 1))) + 0.4)
    m = T.paint('hills', color, rough=0.95, tex='noise', color2=color2, scale=0.08)
    return T.mesh('hills', _grid(size, size, 80, 80, h, off=(0, 0, -0.12)), m)


def tree(loc, s=1.0, kind='round', color=(80, 140, 60), seed=0):
    rnd = random.Random(seed)
    trunk = T.prop('trunk', T._cyl(0.14 * s, 1.6 * s, 10, r2=0.1 * s, off=(0, 0, 0.8 * s)), (110, 75, 45), loc=loc, ol=0.012)
    c2 = tuple(v * 0.7 for v in color)
    if kind == 'pine':
        for i in range(3):
            T.prop('pine', T._cyl(1.1 * s * (1 - i * 0.25), 1.6 * s, 10, r2=0.0, off=(0, 0, 1.6 * s + i * 0.9 * s)), color, loc=loc, tex='noise', color2=c2, scale=3, ol=0.02)
    else:
        for i in range(3):
            o = (rnd.uniform(-0.5, 0.5) * s, rnd.uniform(-0.5, 0.5) * s, (2.1 + rnd.uniform(0, 0.8)) * s)
            T.prop('crown', T._ico(1.0 * s * rnd.uniform(0.8, 1.15), 2, 0.12, seed=rnd.randint(0, 99)), color, loc=(loc[0] + o[0], loc[1] + o[1], loc[2] + o[2]), tex='noise', color2=c2, scale=2.5, ol=0.025)
    return trunk


def road(points, width=6.0, color=(70, 70, 75), line=(240, 220, 120), z=0.02, dashes=True):
    """A ribbon road through 2D points."""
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
    r = T.mesh('road', b, T.paint('asphalt', color, rough=0.9, tex='noise', color2=tuple(v * 0.8 for v in color), scale=3), smooth=False)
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
             door=True, sign=None, sign_color=((200, 40, 35), (255, 245, 220)), awning=None, porch=False, glow=False, yaw=0.0):
    """A small storefront facing -Y. Returns the root empty."""
    root = T._link(bpy.data.objects.new('bld', None))
    root.location = at
    root.rotation_euler = (0, 0, yaw)
    wm = T.paint('wall', wall, rough=0.9, tex='noise', color2=tuple(v * 0.88 for v in wall), scale=1.2)
    body = T.mesh('walls', T._box((w, d, h), off=(0, d / 2, h / 2)), wm, parent=root, smooth=False)
    T.outline(body, 0.03)
    rm = T.paint('roof', roof, rough=0.8, tex='noise', color2=tuple(v * 0.8 for v in roof), scale=4)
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
        T.prop('porchroof', T._box((w + 1.2, 2.5, 0.12), off=(0, -1.1, 0)), roof, loc=(0, 0, 2.95), rot=(math.radians(-8), 0, 0), parent=root, ol=0.02)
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


def car(loc, color=(60, 110, 160), yaw=0.0, s=1.0):
    """A rounded 1930s car (generic, no badge)."""
    root = T._link(bpy.data.objects.new('car', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    c2 = tuple(v * 0.8 for v in color)
    T.prop('carbody', T._box((1.7, 4.0, 0.7), off=(0, 0, 0.75), bevel=0.25), color, parent=root, ol=0.02, rough=0.35)
    T.prop('cabin', T._sphere(1, (0.8, 1.1, 0.55), off=(0, 0.35, 1.1)), color, parent=root, ol=0.02, rough=0.35)
    T.mesh('windows', T._sphere(1, (0.82, 0.9, 0.42), off=(0, 0.35, 1.2)), T.paint('cglass', (40, 55, 80), rough=0.05, spec=0.9), parent=root)
    for x in (-0.85, 0.85):
        T.prop('fender', T._sphere(1, (0.28, 0.75, 0.32), off=(x, -1.2, 0.55)), c2, parent=root, ol=0.015, rough=0.35)
        T.prop('fenderb', T._sphere(1, (0.28, 0.75, 0.32), off=(x, 1.25, 0.55)), c2, parent=root, ol=0.015, rough=0.35)
        for y in (-1.25, 1.25):
            T.prop('wheel', T._cyl(0.38, 0.25, 24, axis='X', off=(x, y, 0.38)), (25, 25, 28), parent=root, ol=0.012, rough=0.6)
            T.mesh('hub', T._cyl(0.15, 0.27, 16, axis='X', off=(x, y, 0.38)), T.paint('chrome', (220, 220, 225), rough=0.2), parent=root)
    for x in (-0.5, 0.5):
        T.prop('lamp', T._sphere(0.16), (250, 240, 200), loc=(x, -2.0, 0.95), parent=root, ol=0.01, rough=0.2)
    T.prop('grille', T._box((0.7, 0.1, 0.5), off=(0, -2.02, 0.8), bevel=0.05), (200, 200, 205), parent=root, ol=0.01, rough=0.25)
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
