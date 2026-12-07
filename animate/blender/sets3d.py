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


def pole_line(points, h=7.2, sag=0.55):
    """Poles at each (x, y) with sagging wires between them."""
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
    T.prop('pot', T._cyl(0.22 * s, 0.4 * s, 16, r2=0.17 * s, off=(0, 0, 0.2 * s)), pot, loc=loc, ol=0.008, rough=0.7)
    for i in range(7):
        a = i / 7 * math.tau + rnd.uniform(-0.3, 0.3)
        tilt = rnd.uniform(0.3, 0.7)
        T.prop('leaf', T._sphere(1, (0.07 * s, 0.07 * s, 0.38 * s), off=(0, 0, 0.35 * s)), color, loc=(loc[0], loc[1], loc[2] + 0.36 * s),
               rot=(tilt * math.cos(a), tilt * math.sin(a), 0), ol=0.006, tex='noise', color2=tuple(v * 0.7 for v in color), scale=5)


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
