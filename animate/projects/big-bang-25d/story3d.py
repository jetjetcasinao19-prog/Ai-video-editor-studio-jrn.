"""He Named the Big Bang — and Hated It — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's
Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s; a grumpy
astronomer at a 1949 radio microphone with a comic KABOOM behind him that deflates when he shakes his head; a calendar
snap to 1927; a drone over a Belgian canal town; a priest-physicist who turns from the altar to a chalkboard; a light
bulb idea in his study; galaxies flying apart and rushing back into one glowing point; Einstein's verdict at the
Solvay chalkboard; an observatory dome; the words BIG BANG slamming onto the studio wall and refusing to come off; a
horn antenna in a New Jersey field hearing faint heat from the sky; the old priest reading the news; the last shot
lands on the first frame (loop): "…has a beginning." → "The man who named the Big Bang…"

Same voice-over and word timings as ../big-bang-vox and ../big-bang-toon. Facts (as checked there): Georges Lemaître,
a Belgian priest and physicist, published an expanding universe in 1927 and later traced it to a single "primeval
atom"; Einstein reportedly told him "your calculations are correct, but your physics is abominable" (Solvay, 1927, as
Lemaître recalled); Fred Hoyle, a steady-state supporter, said "Big Bang" on BBC radio in March 1949; in 1965 Penzias
and Wilson at Bell Labs (New Jersey) found the cosmic microwave background with a horn antenna; Lemaître heard of it
shortly before he died in June 1966 (AIP; NASA; BBC). The real people stay generic figures.
"""
import math
import os
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh
from mathutils import Matrix, Vector

import paint2d
import scene3d as W
from render import shot

META = dict(
    title='He Named the Big Bang — and Hated It', slug='big-bang-25d',
    duration=55.3, voice='../big-bang-vox/voice.mp3', words='../big-bang-toon/words.json',
    music={'kit': 'toon', 'bpm': 108, 'root': 'E', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 5.24, 'mood': 'groove'}, {'from': 5.24, 'to': 19.56, 'mood': 'drive'},
                        {'from': 19.56, 'to': 26.02, 'mood': 'groove'}, {'from': 26.02, 'to': 37.88, 'mood': 'drive'},
                        {'from': 37.88, 'to': 44.68, 'mood': 'triumph'}, {'from': 44.68, 'to': 48.3, 'mood': 'sad'},
                        {'from': 48.3, 'to': 55.3, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options; the same looks as ../big-bang-toon) ----
HOYLE = dict(outfit='suit', coat='#5a4a3a', shirt='#f4efe4', tie='#3f8fd8', hair='side', hairColor='#3a2a1a', glasses='square', skin='white')
PRIEST = dict(outfit='robe', coat='#1b1612', shirt='#f4f4f0', hair='side', hairColor='#2a1c14', glasses='round', skin='white')
PRIEST_OLD = dict(PRIEST, hairColor='#d8d8d8')
EINSTEIN = dict(outfit='suit', coat='#7a7a7a', shirt='#f4efe4', tie='#2a2a2a', hair='messy', hairColor='#eeeae0', mustache='thick',
                beardColor='#eeeae0', skin='white')
SCI = [dict(outfit='suit', coat='#2e3a5a', shirt='#f4efe4', tie='#c4371f', hair='short', hairColor='#2a1c14', glasses='square', skin='white'),
       dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#c4371f', hair='side', hairColor='#6a4a2a', skin='light')]
COLLEAGUE = dict(outfit='robe', coat='#1b1612', shirt='#f4f4f0', hair='short', hairColor='#7a6a5a', skin='light')

# ---- the radio studio (1949): back wall y = 6, the desk across x at y = 1.5 (top z 1.05) ----
MIC = (0.34, 1.22, 1.05)
ONAIR = (-1.7, 5.9, 2.72)
HOYLE_AT = (0.0, 2.15, 0)
LOOP_EYE, LOOP_AT, LOOP_LENS = (-0.45, -2.2, 2.05), (0.05, 2.6, 1.95), 38


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def pop_in(T, ob, t, s=(1, 1, 1), dur=0.22):
    T.key(ob, 'scale', t - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(ob, 'scale', t + dur * 0.7, tuple(v * 1.15 for v in s))
    T.key(ob, 'scale', t + dur, s)


def microphone(T, loc):
    """A 1940s broadcast microphone on a short desk stand: a rounded grille box in a ring yoke."""
    root = T._link(bpy.data.objects.new('mic', None))
    root.location = loc
    chrome = T.paint('micchrome', (200, 204, 210), rough=0.15, spec=0.9)
    grille = T.paint('micgrille', (150, 154, 160), rough=0.35, tex='stripes', color2=(90, 94, 100), scale=40)
    T.prop('micbase', T._cyl(0.11, 0.03, 24, off=(0, 0, 0.015)), (40, 40, 44), parent=root, ol=0.004, rough=0.3)
    T.prop('micpole', T._cyl(0.012, 0.32, 10, off=(0, 0, 0.18)), (200, 204, 210), parent=root, ol=0.003, mat=chrome)
    T.prop('micyoke', T._cyl(0.11, 0.018, 24, axis='Y', off=(0, 0, 0.42)), (200, 204, 210), parent=root, ol=0.003, mat=chrome)
    T.prop('michead', T._box((0.12, 0.07, 0.17), off=(0, 0, 0.42), bevel=0.025), (150, 154, 160), parent=root, ol=0.006, mat=grille)
    return root


def on_air(T, loc, t_on=None):
    """The red ON AIR lamp box over the door; lit from t_on (or always)."""
    T.prop('onairbox', T._box((0.9, 0.12, 0.3)), (40, 30, 30), loc=loc, ol=0.008)
    dark = T.picture('onairoff', paint2d.sign('ON AIR', 600, 200, bg=(90, 30, 30), fg=(150, 110, 110), border=(60, 20, 20)), 0.8, 0.24,
                     loc=(loc[0], loc[1] - 0.062, loc[2]), thick=0.004)
    lit = T.picture('onair', paint2d.sign('ON AIR', 600, 200, bg=(230, 40, 34), fg=(255, 246, 230), border=(255, 160, 150)), 0.8, 0.24,
                    loc=(loc[0], loc[1] - 0.066, loc[2]), thick=0.004, emit=1.6)
    if t_on is not None:
        pop_in(T, lit, t_on, dur=0.08)
    else:
        dark.hide_render = True
    lp = T.lamp((loc[0], loc[1] - 0.6, loc[2]), 0.0 if t_on is not None else 25.0, (255, 60, 50), 0.3)
    if t_on is not None:
        T.key(lp.data, 'energy', t_on - 0.01, 0.0, 'CONSTANT')
        T.key(lp.data, 'energy', t_on, 25.0, 'CONSTANT')


def studio(T, S, t_on=None, seed=2, year='1949'):
    """A small 1949 radio talks studio: padded walls, a desk with the microphone, the control-room window, a clock."""
    T.sky((60, 70, 90), (120, 120, 130), 0.4)
    K.room(8, 9, 3.2, wall=(206, 192, 166), floor=(120, 40, 36), floor_tex='wood', at=(0, -1.9, 0))  # back wall face y = 6.0
    W.restyle_room(wall=(208, 194, 168), tex='checker', stripe=(190, 176, 150), scale=7, floor=((128, 40, 36), (110, 34, 30)), floor_tex='brush')
    W.soft_light(T, 6, 3.2, warm=(255, 226, 186), fill=1.0)
    K.desk((0, 1.5, 0), w=2.0, color=(96, 60, 38))
    T.prop('deskfront', T._box((1.96, 0.05, 0.9), off=(0, 0, 0.5)), (88, 54, 34), loc=(0, 0.96, 0), ol=0.01, tex='wood', scale=4)
    T.prop('deskstrip', T._box((1.98, 0.06, 0.05)), (200, 160, 70), loc=(0, 0.94, 0.82), ol=0.003, rough=0.25)
    microphone(T, MIC)
    T.prop('script', T._box((0.3, 0.42, 0.006)), (246, 242, 230), loc=(-0.5, 1.4, 1.055), rot=(0, 0, 0.12), ol=0.002)
    T.prop('glass', T._cyl(0.035, 0.11, 16, off=(0, 0, 0.055)), (200, 220, 230), loc=(0.55, 1.3, 1.05), ol=0.003, rough=0.05)
    # the control-room window: dark glass in a frame, a faint lit desk lamp beyond
    T.prop('crframe', T._box((2.8, 0.14, 1.3)), (70, 56, 44), loc=(-1.7, 5.96, 1.75), ol=0.01, tex='wood', scale=4)
    T.prop('crglass', T._box((2.6, 0.16, 1.1)), (28, 36, 44), loc=(-1.7, 5.96, 1.75), ol=0.0, rough=0.05)
    T.prop('crlamp', T._sphere(0.08), (255, 220, 150), loc=(-1.0, 5.86, 1.5), ol=0.0)
    on_air(T, ONAIR, t_on)
    K.wall_clock((2.9, 5.95, 2.1))
    if year:
        T.picture('studcal', paint2d.sign(year, 600, 760, bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign', sub='MARCH'),
                  0.5, 0.64, loc=(2.9, 5.94, 1.25), thick=0.008)
    K.pendant((-1.3, 2.8, 3.2), drop=0.7, color=(60, 70, 66), energy=50, ceiling=3.2)
    for x in (-3.0, 3.0):
        T.prop('baffle', T._box((0.12, 1.4, 2.2), off=(0, 0, 1.1)), (170, 150, 120), loc=(x, 3.0, 0), ol=0.01, tex='checker', color2=(150, 130, 104), scale=5)


def hoyle(T, S, **kw):
    h = T.Actor('hoyle', HOYLE, at=HOYLE_AT, h=2.0, **kw)
    return h


def burst(T, loc, t, text='BANG!', s=1.0, name='burst', yaw=0.0):
    """A comic-book KABOOM: a jagged star of red, orange and yellow with 3D letters on it, popping in at t."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)

    def star(r0, r1, n=14, d=0.06, y=0.0, seed=1):
        rnd = random.Random(seed)

        def b(bm):
            pts = []
            for i in range(n * 2):
                a = i / (n * 2) * math.tau
                r = (r0 if i % 2 == 0 else r1) * rnd.uniform(0.86, 1.12)
                pts.append(bm.verts.new((math.cos(a) * r, y, math.sin(a) * r * 0.8)))
            f = bm.faces.new(pts)
            ret = bmesh.ops.extrude_face_region(bm, geom=[f])
            for v in ret['geom']:
                if isinstance(v, bmesh.types.BMVert):
                    v.co.y += d
        return b
    for k, (r0, r1, col) in enumerate(((1.0, 0.62, (220, 40, 30)), (0.8, 0.5, (255, 140, 40)), (0.56, 0.36, (255, 214, 60)))):
        ob = T.mesh('burst', star(r0 * s, r1 * s, y=-0.07 * k, seed=k + 3), T.flat(f'burst{k}', col, 1.0), parent=root, smooth=False)
        T.outline(ob, 0.02)
    hh = 0.36 * s * min(1.0, 5.5 / len(text))
    L = W.letters3d(T, text, (0, -0.26, -hh * 0.55), h=hh, depth=0.06, color=(214, 34, 28), name=name + 'txt', ol=0.012)
    L[0][1].parent.parent = root
    L[0][1].parent.location = (0, -0.26, -hh * 0.55)
    T.key(root, 'scale', t - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(root, 'scale', t + 0.16, (1.2, 1.2, 1.2))
    T.key(root, 'scale', t + 0.28, (0.95, 0.95, 0.95))
    T.key(root, 'scale', t + 0.4, (1, 1, 1))
    T.key(root, 'rotation_euler', t, (0, -0.1, yaw))
    T.key(root, 'rotation_euler', t + 0.4, (0, 0.04, yaw))
    return root


def calendar_wall(T, loc, old, new, t_tear, sub_old='', sub_new=''):
    pg = dict(bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign')
    x, y, z = loc
    T.picture('calnew', paint2d.sign(new, 600, 760, sub=sub_new or None, **pg), 0.6, 0.76, loc=(x, y, z), thick=0.01)
    p = T.picture('calold', paint2d.sign(old, 600, 760, sub=sub_old or None, **pg), 0.6, 0.76, loc=(x, y - 0.02, z), thick=0.01)
    T.key(p, 'location', t_tear, (x, y - 0.02, z))
    T.key(p, 'location', t_tear + 0.45, (x - 0.7, y - 0.8, z - 1.0))
    T.key(p, 'rotation_euler', t_tear, (0, 0, 0))
    T.key(p, 'rotation_euler', t_tear + 0.45, (0.9, 0.6, 1.4))
    return (x, y - 0.02, z)


def crash(cam, S, t, eye0, eye1, eye2, target, l0=28, l1=34, l2=52):
    cam.key(S.t0, eye0, target, lens=l0).key(t, eye1, target, lens=l1)
    cam.key(t + 0.18, eye2, target, lens=l2).key(S.t1, eye2, target, lens=l2 + 4)


def study(T, S, night=False, seed=3):
    """Lemaître's study in Leuven: W.study (back wall y = 5, desk at y = 2.2, top z 0.8) with his paper on the desk,
    a chalkboard on a stand."""
    W.study(T, seed=seed, night=night, name='ABBÉ G. LEMAÎTRE', page_head='UN UNIVERS HOMOGÈNE', page_to='ANNALES')
    W.chalkboard((2.4, 4.22, 1.6), lines=('v = H · r', 'R(t) → 0'), w=1.6, h=1.1, name='studyboard')
    for x in (1.75, 3.05):
        T.prop('boardleg', T._box((0.06, 0.06, 2.2), off=(0, 0, 1.1)), (90, 60, 38), loc=(x, 4.28, 0), ol=0.006, tex='wood', scale=6)


def stars(T, n=500, seed=5, r=200, size=(0.25, 0.7)):
    rnd = random.Random(seed)
    m = T.flat('stars', (255, 250, 236), 2.4)

    def b(bm):
        for _ in range(n):
            a, e = rnd.uniform(0, math.tau), math.radians(rnd.uniform(-80, 80))
            p = (math.cos(a) * math.cos(e) * r, math.sin(a) * math.cos(e) * r, math.sin(e) * r)
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rnd.uniform(*size), matrix=Matrix.Translation(p))
    T.mesh('stars', b, m)


def galaxy_img(seed=1, color=(150, 120, 255)):
    """A spiral galaxy painted on a transparent square (PNG path, cached)."""
    from PIL import Image, ImageDraw, ImageFilter
    key = paint2d._key(['galaxy', seed, list(color), 2])
    os.makedirs(paint2d.CACHE, exist_ok=True)
    path = os.path.join(paint2d.CACHE, f'galaxy-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    N = 512
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = N / 2
    for arm in range(2):
        for i in range(260):
            t = i / 260
            a = arm * math.pi + t * 3.6 + rnd.uniform(-0.12, 0.12)
            rr = 18 + t * 200
            x, y = c + math.cos(a) * rr, c + math.sin(a) * rr * 0.62
            s = (1 - t) * 14 + 3
            col = tuple(int(v * (0.6 + 0.4 * (1 - t))) for v in color) + (int(220 * (1 - t * 0.7)),)
            d.ellipse([x - s, y - s, x + s, y + s], fill=col)
    im = im.filter(ImageFilter.GaussianBlur(6))
    d = ImageDraw.Draw(im)
    for i in range(70):  # sparkle stars
        a, rr = rnd.uniform(0, math.tau), rnd.uniform(10, 210)
        x, y = c + math.cos(a) * rr, c + math.sin(a) * rr * 0.62
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 255, 255, 230))
    core = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    dc = ImageDraw.Draw(core)
    dc.ellipse([c - 46, c - 32, c + 46, c + 32], fill=(255, 246, 210, 255))
    core = core.filter(ImageFilter.GaussianBlur(14))
    im = Image.alpha_composite(im, core)
    im.save(path)
    return path


GAL_COLS = [(150, 120, 255), (90, 184, 240), (255, 138, 168), (255, 212, 59), (138, 224, 160)]


def cosmos(T, S, n=18, seed=7, mode='apart', t_mid=None, cam_d=12.0):
    """Deep space: stars, and n spiral galaxies. mode 'apart': they drift away from the centre (the expanding
    universe); 'together': they rush back into one glowing point (the primeval atom) by t_mid."""
    T.sky((4, 6, 18), (10, 12, 30), 0.15)
    stars(T)
    rnd = random.Random(seed)
    gals = []
    for i in range(n):
        a, e = rnd.uniform(0, math.tau), rnd.uniform(-0.8, 0.8)
        d = rnd.uniform(2.5, 9.0)
        p = Vector((math.cos(a) * math.cos(e) * d, math.sin(a) * math.cos(e) * d + 6.0, math.sin(e) * d + 1.6))
        sz = rnd.uniform(2.2, 4.0)
        g = T.picture('galaxy', galaxy_img(i % 7, GAL_COLS[i % 5]), sz, sz, loc=p, rot=(rnd.uniform(-0.6, 0.6), rnd.uniform(-0.5, 0.5), rnd.uniform(0, 3)),
                      emit=1.4, alpha=True, thick=0.0)
        gals.append((g, p))
    c = Vector((0, 6.0, 1.6))
    if mode == 'apart':
        for g, p in gals:
            T.key(g, 'location', S.t0, c + (p - c) * 0.55, 'LINEAR')
            T.key(g, 'location', S.t1, c + (p - c) * 1.6, 'LINEAR')
            T.key(g, 'rotation_euler', S.t0, g.rotation_euler.copy(), 'LINEAR')
            T.key(g, 'rotation_euler', S.t1, (g.rotation_euler.x, g.rotation_euler.y, g.rotation_euler.z + 0.8), 'LINEAR')
    else:
        tm = t_mid or (S.t0 + (S.t1 - S.t0) * 0.6)
        for g, p in gals:
            T.key(g, 'location', S.t0, c + (p - c) * 1.6)
            T.key(g, 'location', tm, c)
            T.key(g, 'scale', tm - 0.25, (1, 1, 1))
            T.key(g, 'scale', tm, (0.02, 0.02, 0.02))
        core = T.mesh('atom', T._sphere(0.18), T.flat('atom', (255, 250, 228), 6.0), loc=c)
        T.key(core, 'scale', tm - 0.2, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(core, 'scale', tm, (1.4, 1.4, 1.4))
        T.key(core, 'scale', tm + 0.2, (0.8, 0.8, 0.8))
        T.key(core, 'scale', tm + 0.45, (1.1, 1.1, 1.1))
        T.key(core, 'scale', S.t1 + 0.2, (1.0, 1.0, 1.0))
        glow = T.mesh('atomglow', T._sphere(0.5), T.flat('atomglow', (255, 214, 120), 0.6), loc=c)
        glow.visible_shadow = False
        T.key(glow, 'scale', tm - 0.2, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(glow, 'scale', tm + 0.3, (1.2, 1.2, 1.2))
        T.key(glow, 'scale', S.t1 + 0.2, (0.9, 0.9, 0.9))
    return c


def hall(T, S, lines=('v = H · r', 'R(t) → 0', 'PRIMEVAL ATOM'), crossed=False, seed=4, board_cross_at=None):
    """A 1920s lecture hall in Brussels: a big chalkboard on the back wall (y = 7), tall windows, wooden benches."""
    T.sky((140, 180, 230), (240, 230, 210), 0.8)
    K.room(10, 11, 4.2, wall=(222, 210, 186), floor=(120, 84, 56), floor_tex='wood', at=(0, -2.9, 0))  # back wall face y = 7.0
    K.wainscot(10, 11, at=(0, -2.9, 0), color=(110, 72, 44), rail=(200, 180, 140))
    W.soft_light(T, 7, 4.2, warm=(255, 232, 200), fill=1.1)
    b1 = W.chalkboard((0.0, 6.92, 2.1), lines=lines, w=4.4, h=1.9, name='hallboard')
    if board_cross_at is not None:
        b2 = W.chalkboard((0.0, 6.9, 2.1), lines=lines, w=4.4, h=1.9, name='hallboardx', crossed=True)
        pop_in(T, b2, board_cross_at, dur=0.1)
    for x in (-4.95, 4.95):
        for y in (-0.5, 3.5):
            K.window((x, y, 2.4), 1.4, 2.2, 'city', yaw=math.radians(-90 if x > 0 else 90), seed=seed)
    for k in range(3):
        T.prop('lectbench', T._box((5.0, 0.5, 0.75), off=(0, 0, 0.375)), (120, 80, 50), loc=(0, -1.0 - k * 1.4, 0), ol=0.01, tex='wood', scale=4)
    T.prop('lectern', T._box((0.8, 0.6, 1.15), off=(0, 0, 0.575)), (110, 72, 44), loc=(-3.2, 5.6, 0), ol=0.01, tex='wood', scale=4)
    T.prop('chalktray', T._box((4.4, 0.12, 0.04)), (90, 60, 38), loc=(0.0, 6.84, 1.13), ol=0.004)


def observatory(T, S, seed=6):
    """Inside a dome at night: a big white telescope on its mount pointing through the open slit at the stars."""
    W.day(T, night=True)
    stars(T, n=600, seed=seed, r=150)
    T.ground(60, (70, 70, 76), (56, 56, 62), tex='checker', scale=1.0, z=0.0)
    wall = T.paint('domewall', (120, 126, 140), rough=0.7, tex='rows', color2=(100, 106, 120), scale=10)
    # the dome: a hemisphere shell with a slit cut out along +Y
    def dome(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=7.0)
        dead = [f for f in bm.faces if f.calc_center_median().z < 0.0 or (abs(f.calc_center_median().y - 1.0) < 1.3 and f.calc_center_median().x > 0)]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
    T.mesh('dome', dome, wall, loc=(0, 0, 2.6))
    T.prop('domewall', T._cyl(7.0, 2.6, 48, off=(0, 0, 1.3)), (110, 116, 130), ol=0.0, tex='rows', color2=(96, 100, 114), scale=10)
    T.prop('pier', T._cyl(0.6, 1.6, 24, off=(0, 0, 0.8)), (200, 200, 204), loc=(0, 1.0, 0), ol=0.012)
    yoke = T._link(bpy.data.objects.new('tyoke', None))
    yoke.location = (0, 1.0, 1.9)
    yoke.rotation_euler = (math.radians(40), 0, math.radians(-90))  # the tube points +X, up through the slit
    T.prop('tube', T._cyl(0.42, 5.0, 32, axis='Y', off=(0, 1.2, 0)), (240, 236, 222), parent=yoke, ol=0.016, rough=0.25)
    for k, yy in enumerate((-1.1, 0.2, 1.6, 3.0, 3.6)):  # dark bands give the white tube its roundness
        T.prop('tubering', T._cyl(0.45, 0.14 if k < 4 else 0.24, 32, axis='Y', off=(0, yy, 0)), (40, 40, 44), parent=yoke, ol=0.006, rough=0.3)
    T.prop('eyepiece', T._cyl(0.07, 0.3, 12, off=(0.0, -1.2, -0.45)), (40, 40, 44), parent=yoke, ol=0.004)
    T.prop('tubefork', T._box((0.3, 1.1, 0.6)), (190, 190, 196), loc=(0, 1.0, 1.75), ol=0.01)
    T.lamp((2.5, -3.0, 2.8), 700, (255, 120, 90), 1.0, kind='AREA')  # the red night lamp
    T.lamp((-2.5, -2.0, 4.5), 600, (150, 170, 255), 2.0, kind='AREA')
    T.lamp((-1.0, -4.0, 2.2), 400, (220, 226, 255), 1.0)  # fill from the camera side
    T.lamp((1.6, 2.0, 2.0), 300, (255, 140, 110), 0.6)  # red work light by the pier
    T.lamp((0.0, 4.0, 9.0), 1200, (170, 190, 255), 4.0, kind='AREA')  # moonlight through the slit
    K.desk((-3.6, -0.5, 0), w=1.6, yaw=math.radians(70), color=(96, 60, 38))


def horn_antenna(T, loc, yaw=0.0):
    """The horn: a long square funnel lying on a turntable frame, flaring to a big square mouth (facing -Y)."""
    root = T._link(bpy.data.objects.new('horn', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    al = T.paint('hornal', (214, 214, 206), rough=0.45, tex='rows', color2=(190, 190, 182), scale=14)

    def horn(bm):
        bmesh.ops.create_cone(bm, cap_ends=False, segments=4, radius1=0.5, radius2=4.4, depth=12.0,
                              matrix=Matrix.Translation((0, 0, 0)) @ Matrix.Rotation(math.pi / 4, 4, 'Z'))
        for v in bm.verts:
            x, y, z = v.co
            v.co = Vector((x, -z, y))  # lie along -Y, mouth at y = -6
    h = T.mesh('horncone', horn, al, loc=(0, 3.0, 4.6), parent=root, smooth=False)
    T.outline(h, 0.03)
    T.prop('horncab', T._box((2.0, 2.4, 2.2), off=(0, 0, 1.1)), (200, 196, 186), loc=(0, 9.6, 3.4), parent=root, ol=0.02)
    T.prop('hornbend', T._box((1.2, 1.6, 2.4), off=(0, 0, 1.2)), (214, 214, 206), loc=(0, 9.0, 3.0), parent=root, ol=0.02, mat=al)
    for x in (-3.0, 3.0):
        T.prop('hornleg', T._box((0.3, 9.0, 0.3), off=(0, 0, 0)), (120, 120, 116), loc=(x, 4.0, 1.4), rot=(0.12, 0, 0), parent=root, ol=0.01)
        for y in (0.5, 4.0, 7.5):
            T.prop('hornpost', T._box((0.25, 0.25, 3.0 + y * 0.25), off=(0, 0, (3.0 + y * 0.25) / 2)), (120, 120, 116), loc=(x, y, 0), parent=root, ol=0.008)
    T.prop('hornrail', T._cyl(8.0, 0.2, 64, off=(0, 0, 0.1)), (110, 110, 106), loc=(0, 5.0, 0), parent=root, ol=0.006)
    T.prop('hornpad', T._cyl(7.6, 0.06, 64, off=(0, 0, 0.03)), (160, 156, 146), loc=(0, 5.0, 0), parent=root, ol=0.0)
    return root


def heat_rings(T, S, src, dst, t0, n=6, color=(255, 150, 70)):
    """Faint rings of leftover heat drifting from the sky (src) down into the horn's mouth (dst), one after another."""
    m = T.flat('heat', color, 1.6)
    for i in range(n):
        ring = T.mesh('heatring', W._torus(1.6, 0.05), m)
        ring.rotation_euler = (math.radians(90), 0, 0)
        t = t0 + i * 0.35
        T.key(ring, 'location', S.t0 - 0.1, src, 'CONSTANT')
        T.key(ring, 'location', t, src)
        T.key(ring, 'location', t + 1.4, dst)
        T.key(ring, 'scale', S.t0 - 0.1, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(ring, 'scale', t, (1.6, 1.6, 1.6))
        T.key(ring, 'scale', t + 1.2, (0.7, 0.7, 0.7))
        T.key(ring, 'scale', t + 1.4, (0.001, 0.001, 0.001))


def nj_field(T, S, kind='day', seed=8):
    W.day(T, evening=(kind == 'dusk'), seed=seed)
    T.ground(400, (118, 160, 74), (92, 132, 58), tex='ground', scale=0.15, z=-0.02)
    K.hills(700, 60, 22, 0.01, (110, 150, 70), (80, 120, 55), seed=seed)
    W.far(T, seed, kind == 'dusk', town_yaw=None, woods=120)
    T.tufts('tufts', 1600, (-16, 16, -12, 14), seed=seed, keep=lambda x, y: math.hypot(x, y - 5) > 8.5)
    for i, (x, y) in enumerate(((-12, 10), (13, 8), (-15, -2), (16, 18))):
        K.tree((x, y, 0), 1.4, color=(84, 140, 60), seed=i + 3)
    T.prop('shack', T._box((3.0, 2.4, 2.6), off=(0, 0, 1.3)), (226, 220, 206), loc=(-7.0, -2.0, 0), ol=0.012, tex='siding', color2=(200, 196, 184), scale=6)
    T.prop('shackroof', T._box((3.3, 2.7, 0.14), off=(0, 0, 2.67)), (70, 70, 76), loc=(-7.0, -2.0, 0), ol=0.008)
    K.fence((-14, -6, 0), (14, -6, 0), n=16)


# ------------------------------------------------------------------ shots

def s_hook(T, S):
    """The man who named the Big Bang — the 1949 radio studio, ON AIR glowing: a stiff astronomer at the microphone;
    at "Big Bang" a comic KABOOM blooms behind him."""
    studio(T, S)
    h = hoyle(T, S)
    tb = at(S, 'Big', S.t0 + 1.42)
    h.pose(S.t0, 'present').mood(S.t0, 'smug').react(tb, 'flinch').mood(tb, 'surprised')
    burst(T, (0.55, 4.6, 2.75), tb, text='BANG!', s=1.4)
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (-0.38, -1.6, 2.0), (0.05, 2.6, 1.95))
    cam.focus(S.t0, (0, 2.15, 1.85))


def s_didnt(T, S):
    """…didn't even believe in it. — close on him: he folds his arms and shakes his head; the KABOOM behind him
    sags and shrivels away."""
    studio(T, S)
    h = hoyle(T, S)
    tb = at(S, 'believe', S.t0 + 1.3)
    h.pose(S.t0, 'fold').mood(S.t0, 'deadpan').react(S.t0 + 0.15, 'shake').mood(tb, 'disgust').react(tb, 'shake')
    b = burst(T, (0.55, 4.6, 2.75), S.t0 - 0.6, text='BANG!', s=1.4)
    T.key(b, 'scale', tb, (1, 1, 1))
    T.key(b, 'scale', tb + 0.35, (0.8, 0.8, 0.5))
    T.key(b, 'scale', tb + 0.8, (0.001, 0.001, 0.001))
    T.key(b, 'location', tb, (0.55, 4.6, 2.75))
    T.key(b, 'location', tb + 0.8, (0.55, 4.6, 1.6))
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (-0.4, -0.9, 1.95), (0.1, 2.4, 1.95)).key(tb, (-0.3, -0.5, 1.92), (0.1, 2.4, 1.92))
    cam.key(tb + 0.15, (-0.15, 0.3, 1.88), (0.0, 2.2, 1.85), lens=46).key(S.t1, (-0.13, 0.35, 1.88), (0.0, 2.2, 1.85), lens=48)
    cam.focus(S.t0, (0, 2.1, 1.8))


def s_1927(T, S):
    """1927, — the study wall: the 1926 calendar page rips away; crash zoom on 1927."""
    study(T, S)
    tt = at(S, '1927,', S.t0 + 0.2)
    p = calendar_wall(T, (-2.4, 4.3, 1.75), '1926', '1927', tt - 0.05, sub_old='DECEMBER', sub_new='JANUARY')
    cam = T.Cam(lens=28, fstop=2.2)
    crash(cam, S, tt + 0.05, (p[0] + 0.3, p[1] - 2.6, p[2] - 0.05), (p[0] + 0.25, p[1] - 2.1, p[2]), (p[0] + 0.15, p[1] - 1.4, p[2]), p)
    cam.focus(S.t0, p)


def s_belgium(T, S):
    """Belgium. — a drone sinks over a canal town of stepped gables; a banner on the bridge names the country."""
    W.canal(T, seed=2, length=60, boats=2)
    T.picture('banner', paint2d.sign('BELGIUM', 1400, 260, bg=(20, 20, 20), fg=(250, 220, 60), border=(220, 40, 40)), 6.6, 1.22,
              loc=(0, 13.6, 4.6))
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, (0.0, -6.0, 15.0), (0, 30, 1.5)).key(S.t1, (0.3, 5.5, 4.3), (0, 14, 4.5))


def s_georges(T, S):
    """Georges Lemaître, — he walks along the quay in his black cassock with a book under his arm; a little brass name
    plate sits on the railing."""
    W.canal(T, seed=2, length=60, boats=2)
    p = T.Actor('priest', PRIEST, at=(-5.0, 5.6, 0.2), h=2.0, face=1)
    p.hold(S.t0, 'hymn').mood(S.t0, 'happy').walk(S.t0, S.t1, [(-5.0, 5.4, 0.2), (-5.0, 7.6, 0.2)])
    plate = (-3.9, 6.6, 1.05)
    T.picture('plate', paint2d.sign('GEORGES LEMAÎTRE', 1000, 200, bg=(40, 40, 44), fg=(232, 200, 110), border=(232, 200, 110)), 0.7, 0.14,
              loc=plate, rot=(math.radians(-15), 0, math.radians(-30)))
    T.prop('rail', T._box((0.06, 8.0, 0.06)), (40, 40, 44), loc=(-3.75, 6.0, 0.95), ol=0.004)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (-2.6, 3.4, 1.35), (-4.6, 6.6, 1.5)).key(S.t1, (-2.7, 4.6, 1.4), (-4.8, 8.0, 1.6))
    cam.focus(S.t0, plate).focus(S.t0 + 0.6, (-5.0, 6.4, 1.6))


def s_priest(T, S):
    """…a Catholic priest and physicist, — in the stone church before the glowing windows; at "physicist" he spins to
    a chalkboard of equations standing by the pews."""
    W.church(T, seed=3)
    p = T.Actor('priest', PRIEST, at=(0.4, 6.6, 0.0), h=2.0, face=-1)
    tp = at(S, 'physicist,', S.t0 + 1.1)
    p.pose(S.t0, 'present').mood(S.t0, 'happy').turn(tp, 1).pose(tp, 'point').hold(tp, 'pen').mood(tp, 'determined').react(tp, 'pop')
    b = W.chalkboard((2.6, 6.0, 1.5), lines=('E = mc²', 'v = H · r'), w=1.4, h=1.0, rot=(0, 0, math.radians(-25)), name='churchboard')
    for x in (2.0, 3.2):
        T.prop('boardleg', T._box((0.05, 0.05, 2.0), off=(0, 0, 1.0)), (90, 60, 38), loc=(x, 6.2 + (x - 2.0) * 0.45, 0), ol=0.005, tex='wood', scale=6)
    cam = T.Cam(lens=26, fstop=3.0)
    cam.key(S.t0, (-0.9, 0.6, 1.4), (0.3, 7.0, 2.6), lens=22).key(tp, (-0.4, 1.6, 1.5), (0.8, 6.8, 2.2), lens=24)
    cam.key(tp + 0.2, (0.9, 3.0, 1.5), (2.2, 6.2, 1.6)).key(S.t1, (1.0, 3.3, 1.5), (2.2, 6.2, 1.6))
    cam.focus(S.t0, (0.4, 6.6, 1.7)).focus(tp + 0.2, (1.8, 6.2, 1.6))
    return b


def s_idea(T, S):
    """…has a wild idea. — at his desk at night: a bare bulb above him flares on; his eyes go wide."""
    study(T, S, night=True)
    p = T.Actor('priest', PRIEST, at=(0.0, 2.9, 0), h=2.0, face=-1)
    ti = at(S, 'wild', S.t0 + 0.15)
    p.pose(S.t0, 'think').mood(S.t0, 'neutral').pose(ti, 'pointUp').mood(ti, 'starstruck').react(ti, 'jump')
    W.idea_bulb(T, ti, (0.05, 2.8, 2.62), energy=80)  # under the 3 m ceiling, just over his head
    cam = T.Cam(lens=32, fstop=2.2)
    cam.key(S.t0, (0.35, -1.0, 1.75), (0.0, 2.9, 2.05)).key(S.t1, (0.25, -0.2, 1.9), (0.0, 2.9, 2.2))
    cam.focus(S.t0, (0.0, 2.9, 1.8))


def s_expand(T, S):
    """The universe is expanding, — deep space: spiral galaxies drift away from each other as the camera pulls back."""
    c = cosmos(T, S, mode='apart')
    cam = T.Cam(lens=24, fstop=11)
    cam.key(S.t0, (0.0, -4.0, 2.4), c).key(S.t1, (0.6, -9.0, 3.2), c)


def s_point(T, S):
    """…and it all began from one tiny point. — the film runs backward: every galaxy rushes home into one blazing
    point; push in on it."""
    tp = at(S, 'point.', S.t0 + 2.1)
    c = cosmos(T, S, mode='together', t_mid=tp - 0.05, seed=7)
    cam = T.Cam(lens=24, fstop=11)
    cam.key(S.t0, (0.6, -9.0, 3.2), c).key(tp, (0.3, -3.0, 2.0), c).key(S.t1, (0.1, 3.2, 1.7), c, lens=40)


def s_einstein(T, S):
    """Einstein reportedly told him, — the lecture hall in Brussels: the great man with the white hair strolls up to
    the young priest at the chalkboard."""
    hall(T, S)
    p = T.Actor('priest', PRIEST, at=(-0.8, 5.6, 0), h=2.0, face=1)
    p.pose(S.t0, 'present').mood(S.t0, 'proud')
    e = T.Actor('einstein', EINSTEIN, at=(2.6, 4.4, 0), h=2.0, face=-1)
    e.mood(S.t0, 'neutral').walk(S.t0, S.t1 - 0.3, [(3.6, 3.6, 0), (1.0, 5.4, 0)])
    cam = T.Cam(lens=24, fstop=3.5)
    cam.key(S.t0, (1.8, -1.0, 1.7), (0.4, 5.6, 1.8)).key(S.t1, (1.0, 0.4, 1.7), (0.2, 5.6, 1.8))
    cam.focus(S.t0, (0.6, 5.0, 1.7))


def s_math(T, S):
    """"Your math is correct, — two-shot at the board: he taps the equations and gives a nod; the priest beams."""
    hall(T, S)
    p = T.Actor('priest', PRIEST, at=(-0.9, 5.6, 0), h=2.0, face=1)
    e = T.Actor('einstein', EINSTEIN, at=(0.9, 5.4, 0), h=2.0, face=-1)
    tc = at(S, 'correct,', S.t0 + 0.6)
    e.pose(S.t0, 'pointBack').mood(S.t0, 'happy').react(tc, 'nod')
    p.pose(S.t0, 'idle').mood(S.t0, 'neutral').mood(tc, 'laugh').react(tc, 'pop').pose(tc, 'cheer')
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (0.2, 1.2, 1.7), (0.0, 5.6, 1.75)).key(S.t1, (0.1, 2.0, 1.75), (0.0, 5.6, 1.8))
    cam.focus(S.t0, (0, 5.5, 1.75))


def s_physics(T, S):
    """…but your physics is abominable." — the face falls: Einstein holds up a hand, disgusted; the board's equations
    get struck out; snap zoom on the crushed priest."""
    ta = at(S, 'abominable.', S.t0 + 1.1)
    hall(T, S, board_cross_at=ta)
    p = T.Actor('priest', PRIEST, at=(-0.9, 5.6, 0), h=2.0, face=1)
    e = T.Actor('einstein', EINSTEIN, at=(0.9, 5.4, 0), h=2.0, face=-1)
    e.pose(S.t0, 'halt').mood(S.t0, 'deadpan').mood(ta, 'disgust').react(ta, 'shake')
    p.pose(S.t0, 'cheer').mood(S.t0, 'happy').pose(S.t0 + 0.25, 'idle').mood(S.t0 + 0.3, 'surprised').mood(ta, 'crying').react(ta, 'flinch')
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (0.1, 2.0, 1.75), (0.0, 5.6, 1.8)).key(ta, (-0.2, 2.6, 1.75), (-0.6, 5.6, 1.8))
    cam.key(ta + 0.16, (-0.75, 4.1, 1.82), (-0.9, 5.6, 1.82), lens=44).key(S.t1, (-0.8, 4.2, 1.82), (-0.9, 5.6, 1.82), lens=46)
    cam.focus(S.t0, (0, 5.5, 1.75)).focus(ta + 0.16, (-0.9, 5.6, 1.8))


def s_1949(T, S):
    """In 1949, — the radio studio's calendar: 1948 rips off; crash zoom on 1949."""
    studio(T, S, year=None)
    tt = at(S, '1949,', S.t0 + 0.1)
    p = calendar_wall(T, (0.7, 5.9, 1.9), '1948', '1949', tt - 0.03, sub_old='DECEMBER', sub_new='MARCH')
    cam = T.Cam(lens=28, fstop=2.2)
    crash(cam, S, tt + 0.05, (p[0] + 0.2, p[1] - 2.8, p[2]), (p[0] + 0.15, p[1] - 2.3, p[2]), (p[0] + 0.1, p[1] - 1.5, p[2]), p)
    cam.focus(S.t0, p)


def s_hoyle(T, S):
    """…astronomer Fred Hoyle, — inside an observatory dome at night: he straightens up from the eyepiece of a great
    white telescope and squints at us."""
    observatory(T, S)
    h = T.Actor('hoyle', HOYLE, at=(-1.2, 0.3, 0), h=2.0, face=1)
    h.pose(S.t0, 'hips').mood(S.t0, 'neutral').mood(S.t0 + 0.6, 'smug').react(S.t0 + 0.6, 'nod')
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-0.6, -5.2, 1.2), (1.6, 1.0, 3.6)).key(S.t1, (-1.0, -4.2, 1.4), (0.2, 0.6, 2.4))
    cam.focus(S.t0, (0.6, 1.0, 2.6)).focus(S.t0 + 0.8, (-1.2, 0.3, 1.6))


def s_nobeg(T, S):
    """…who thinks the universe has no beginning, — at a chalkboard he chalks a huge ∞: NO BEGINNING, NO END; he folds
    his arms, very sure of himself."""
    hall(T, S, lines=('∞', 'NO BEGINNING', 'NO END'))
    h = T.Actor('hoyle', HOYLE, at=(1.4, 5.5, 0), h=2.0, face=-1)
    tn = at(S, 'no', S.t0 + 1.0)
    h.pose(S.t0, 'pointBack').mood(S.t0, 'smug').pose(tn, 'fold').mood(tn, 'smug').react(tn, 'nod')
    cam = T.Cam(lens=26, fstop=3.0)
    cam.key(S.t0, (-0.6, 1.2, 1.9), (0.0, 6.9, 2.3)).key(S.t1, (0.2, 2.2, 1.8), (0.6, 6.0, 2.0))
    cam.focus(S.t0, (0, 6.9, 2.2)).focus(tn, (1.4, 5.5, 1.7))


def s_bbc(T, S):
    """…calls it on BBC Radio, — back in the studio the ON AIR lamp clicks on; he leans into the microphone."""
    tc = at(S, 'calls', S.t0 + 0.05)
    studio(T, S, t_on=tc + 0.15)
    h = hoyle(T, S)
    h.pose(S.t0, 'idle').mood(S.t0, 'neutral').pose(tc + 0.3, 'present').mood(tc + 0.3, 'smug').react(tc + 0.3, 'lean')
    cam = T.Cam(lens=26, fstop=2.6)
    cam.key(S.t0, (-1.1, -1.6, 2.2), (-1.5, 4.0, 2.5)).key(S.t1, (0.4, -0.8, 1.8), (0.0, 2.2, 1.6))
    cam.focus(S.t0, ONAIR).focus(tc + 0.4, (0, 2.1, 1.7))


def s_bigbang(T, S):
    """…this "Big Bang" idea. — he makes air quotes, deadpan; the KABOOM blooms bigger than ever behind him; snap zoom."""
    studio(T, S)
    h = hoyle(T, S)
    tb = at(S, 'Big', S.t0 + 0.22)
    h.pose(S.t0, 'raise').mood(S.t0, 'smug').react(tb, 'pop').pose(at(S, 'idea.', S.t0 + 1.1), 'shrug').mood(at(S, 'idea.', S.t0 + 1.1), 'deadpan')
    burst(T, (0.3, 4.6, 2.85), tb, text='BIG BANG!', s=1.8)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.5, -1.6, 1.7), (0.0, 2.2, 1.7)).key(tb, (0.4, -1.1, 1.72), (0.0, 2.2, 1.75))
    cam.key(tb + 0.15, (0.25, 0.2, 1.78), (0.0, 2.2, 1.8), lens=36).key(S.t1, (0.2, 0.3, 1.8), (0.0, 2.2, 1.85), lens=38)
    cam.focus(S.t0, (0, 2.1, 1.75))


def s_sticks(T, S):
    """The name sticks. — the words BIG BANG fly in and slap onto the studio wall; he tugs at the G, it springs
    back."""
    studio(T, S, t_on=S.t0 - 1)
    ts = at(S, 'sticks.', S.t0 + 0.4)
    L = W.letters3d(T, 'BIG BANG', (0.9, 5.75, 2.3), h=0.62, depth=0.1, color=(255, 212, 59), name='stick', ol=0.02)
    for i, (ch, ob) in enumerate(L):
        t = S.t0 + 0.05 + i * 0.07
        loc = ob.location.copy()
        T.key(ob, 'location', S.t0 - 0.1, (loc.x * 2.2, -7.5, -0.8), 'CONSTANT')
        T.key(ob, 'location', t, (loc.x * 2.2, -7.5, -0.8))
        T.key(ob, 'location', t + 0.22, (loc.x, loc.y, loc.z))
        T.key(ob, 'scale', t + 0.22, (1.25, 1.0, 0.8))
        T.key(ob, 'scale', t + 0.34, (1, 1, 1))
    h = T.Actor('hoyle', HOYLE, at=(1.7, 5.0, 0), h=2.0, face=1)
    h.pose(S.t0, 'beg').mood(S.t0, 'angry').react(ts, 'shake').mood(ts, 'crying')
    g = L[-1][1]
    T.key(g, 'location', ts, g.location.copy())
    T.key(g, 'location', ts + 0.25, g.location + Vector((0.15, -0.35, -0.05)))
    T.key(g, 'location', ts + 0.4, g.location.copy())
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (0.9, 0.0, 1.9), (1.1, 5.8, 2.3)).key(S.t1, (1.1, 1.4, 1.95), (1.3, 5.8, 2.3))
    cam.focus(S.t0, (1.1, 5.7, 2.3))


def s_1965(T, S):
    """In 1965, — a sign on the fence of a New Jersey field: the calendar page flips to 1965; behind it the giant horn
    antenna."""
    nj_field(T, S)
    horn_antenna(T, (2.0, 4.0, 0), yaw=math.radians(-20))
    tt = at(S, '1965,', S.t0 + 0.08)
    p = (-2.6, -6.15, 1.55)
    T.prop('signpost', T._box((0.12, 0.12, 1.6), off=(0, 0, 0.8)), (110, 84, 56), loc=(-2.6, -6.0, 0), ol=0.006, tex='wood', scale=6)
    T.picture('njsign', paint2d.sign('HOLMDEL, NEW JERSEY', 1200, 260, bg=(30, 60, 110), fg=(250, 246, 230), border=(250, 246, 230)), 1.5, 0.32,
              loc=(-2.6, -6.12, 0.95))
    calendar_wall(T, p, '1964', '1965', tt - 0.02, sub_old='DECEMBER', sub_new='MAY')
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (-2.3, -8.6, 1.5), p).key(tt + 0.1, (-2.35, -8.3, 1.55), p, lens=30)
    cam.key(tt + 0.3, (-2.5, -7.9, 1.55), p, lens=46).key(S.t1, (-2.5, -7.85, 1.55), p, lens=48)
    cam.focus(S.t0, p)


def s_two(T, S):
    """…two American scientists — they stand in front of the horn's huge square mouth, clipboards up, and wave."""
    nj_field(T, S)
    horn_antenna(T, (0.0, 4.0, 0))
    for i, x in enumerate((-1.0, 1.0)):
        s = T.Actor(f'sci{i}', SCI[i], at=(x, -3.4 + i * 0.3, 0), h=2.0, face=1 if i == 0 else -1)
        s.pose(S.t0, 'pointBack' if i == 0 else 'hips').mood(S.t0, 'happy').pose(S.t0 + 0.35 + i * 0.1, 'wave').react(S.t0 + 0.4 + i * 0.1, 'pop')
    cam = T.Cam(lens=20, fstop=5)
    cam.key(S.t0, (1.2, -8.2, 1.2), (0.0, 0.0, 3.0)).key(S.t1, (0.6, -7.0, 1.45), (0.0, 0.0, 3.3))
    cam.focus(S.t0, (0, -3.3, 1.6))


def s_detect(T, S):
    """…detect faint leftover heat — in the receiver hut a chart pen scribbles a steady hiss; one scientist listens on
    headphones, eyebrows up."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    K.room(6, 7, 2.8, wall=(214, 220, 210), floor=(150, 150, 146), floor_tex='checker', at=(0, -1.9, 0))  # back wall face y = 4.0
    W.soft_light(T, 4, 2.8, warm=(255, 236, 214), fill=1.0)
    K.desk((0, 2.2, 0), w=2.4, color=(140, 144, 150))
    rec = T.prop('recorder', T._box((0.9, 0.5, 0.4), off=(0, 0, 0.2)), (200, 196, 186), loc=(-0.4, 2.3, 1.05), ol=0.01)
    paper = T.prop('chart', T._box((0.6, 0.02, 0.3)), (250, 248, 238), loc=(-0.4, 2.04, 1.3), ol=0.004)
    pen = T.prop('chartpen', T._box((0.02, 0.06, 0.12), off=(0, 0, -0.06)), (200, 40, 40), loc=(-0.4, 2.0, 1.38), ol=0.003)
    t = S.t0
    rnd = random.Random(3)
    while t < S.t1 + 0.1:
        T.key(pen, 'location', t, (-0.4 + rnd.uniform(-0.05, 0.05), 2.0, 1.38), 'LINEAR')
        t += 0.06
    for i in range(3):
        T.prop('rack', T._box((0.6, 0.6, 1.9), off=(0, 0, 0.95)), (120, 126, 134), loc=(-2.4 + i * 0.7, 3.6, 0), ol=0.01)
        for k in range(5):
            T.prop('dial', T._cyl(0.05, 0.02, 12, axis='Y'), (240, 236, 220), loc=(-2.4 + i * 0.7 - 0.15 + (k % 2) * 0.3, 3.29, 0.6 + k * 0.25), ol=0.002)
    s = T.Actor('sci0', SCI[0], at=(0.8, 2.9, 0), h=2.0, face=-1)
    tf = at(S, 'faint', S.t0 + 0.5)
    s.pose(S.t0, 'think').mood(S.t0, 'neutral').mood(tf, 'surprised').react(tf, 'pop')
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (-0.6, 0.6, 1.5), (-0.4, 2.05, 1.3)).key(S.t1, (0.0, 0.3, 1.7), (0.6, 2.9, 1.8))
    cam.focus(S.t0, (-0.4, 2.05, 1.3)).focus(tf, (0.8, 2.9, 1.8))
    return rec, paper


def s_heat(T, S):
    """…from the early universe. — dusk over the field: faint orange rings of heat sink out of the sky into the horn's
    mouth; the camera tilts up to the first stars."""
    nj_field(T, S, kind='dusk')
    horn_antenna(T, (0.0, 4.0, 0))
    stars(T, n=300, seed=9, r=220, size=(0.3, 0.8))
    heat_rings(T, S, (0.0, -30.0, 30.0), (0.0, -2.0, 4.6), S.t0 + 0.1, n=6)
    for i, x in enumerate((-1.2, 1.2)):
        s = T.Actor(f'sci{i}', SCI[i], at=(x, -4.4, 0), h=2.0, back=True)
        s.pose(S.t0, 'pointUp' if i else 'idle').mood(S.t0, 'awe')
    cam = T.Cam(lens=20, fstop=6)
    cam.key(S.t0, (0.4, -11.0, 1.4), (0.0, 0.0, 3.6)).key(S.t1, (0.2, -12.0, 1.2), (0.0, -10.0, 14.0))


def s_hears(T, S):
    """Lemaître hears the news — 1966, his study: the old priest in his armchair reads the paper a colleague brings;
    his face lights up."""
    study(T, S, night=True)
    W.armchair((-1.6, 3.5, 0), yaw=math.radians(180), color=(120, 40, 36))
    p = T.Actor('priestold', PRIEST_OLD, at=(-1.5, 2.95, 0), h=2.0, face=1)
    tn = at(S, 'news', S.t0 + 0.8)
    p.pose(S.t0, 'hold').hold(S.t0, 'letter').mood(S.t0, 'neutral').mood(tn, 'surprised').react(tn, 'pop').mood(tn + 0.6, 'happy')
    c = T.Actor('colleague', COLLEAGUE, at=(1.5, 1.2, 0), h=2.0, face=-1)
    c.pose(S.t0, 'present').mood(S.t0, 'happy')
    cam = T.Cam(lens=30, fstop=2.2)
    cam.key(S.t0, (0.4, -1.8, 1.75), (0.0, 2.2, 1.7), lens=26).key(S.t1, (-0.5, -0.4, 1.7), (-1.3, 2.9, 1.8), lens=30)
    cam.focus(S.t0, (-1.5, 2.95, 1.7))


def s_dies(T, S):
    """…shortly before he dies. — the same chair, empty now, his round glasses on the folded paper; a candle; slow
    push."""
    study(T, S, night=True)
    paper = T.picture('paper', paint2d.newspaper('LE SOIR', 'ECHO OF THE\nBIG BANG', 'Faint heat found in space', '1966'),
                      0.5, 0.64, loc=(-0.2, 2.15, 0.83), rot=(math.radians(-90), 0, 0.3), thick=0.004)
    for dx in (-0.06, 0.06):
        T.prop('lens', T._cyl(0.045, 0.006, 18), (60, 60, 64), loc=(-0.15 + dx, 2.1, 0.86), ol=0.003, rough=0.1)
    T.lamp((0.6, 1.8, 1.2), 30, (255, 190, 120), 0.2)
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (-0.1, 0.6, 1.45), (-0.2, 2.15, 0.85)).key(S.t1, (-0.15, 1.2, 1.3), (-0.2, 2.15, 0.85))
    cam.focus(S.t0, (-0.2, 2.15, 0.85))
    return paper


def s_priests(T, S):
    """A priest's idea, — the young priest at his chalkboard makes one chalk dot; it glows and bursts into rays."""
    study(T, S)
    p = T.Actor('priest', PRIEST, at=(1.3, 3.7, 0), h=2.0, face=1)
    ti = at(S, 'idea,', S.t0 + 0.65)
    p.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'determined').pose(ti, 'present').hold(ti, None).mood(ti, 'proud')
    dot = T.mesh('chalkdot', T._sphere(0.04), T.flat('chalkdot', (255, 246, 220), 4.0), loc=(2.4, 4.17, 1.85))
    pop_in(T, dot, S.t0 + 0.3, s=(1, 0.3, 1))
    for k in range(10):
        a = k / 10 * math.tau
        ray = T.mesh('ray', T._box((0.02, 0.01, 0.3), off=(0, 0, 0.2)), T.flat('ray', (255, 220, 120), 2.0), loc=(2.4, 4.15, 1.85), rot=(0, a, 0))
        pop_in(T, ray, ti, dur=0.25)
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (1.5, 1.2, 1.75), (2.2, 4.2, 1.8)).key(S.t1, (1.9, 2.2, 1.8), (2.3, 4.2, 1.85))
    cam.focus(S.t0, (2.3, 4.2, 1.8))


def s_doubter(T, S):
    """…named by its biggest doubter. — back at the microphone: arms folded, he shakes his head; snap zoom on
    "doubter"."""
    studio(T, S, t_on=S.t0 - 1)
    h = hoyle(T, S)
    td = at(S, 'doubter.', S.t0 + 1.4)
    h.pose(S.t0, 'present').mood(S.t0, 'smug').pose(td - 0.3, 'fold').mood(td, 'deadpan').react(td, 'shake')
    cam = T.Cam(lens=28, fstop=2.6)
    cam.key(S.t0, (-1.0, -1.4, 1.6), (0.0, 2.2, 1.7)).key(td, (-0.5, -0.8, 1.7), (0.0, 2.2, 1.75))
    cam.key(td + 0.15, (-0.15, 0.7, 1.8), (0.0, 2.2, 1.8), lens=44).key(S.t1, (-0.12, 0.75, 1.8), (0.0, 2.2, 1.8), lens=46)
    cam.focus(S.t0, (0, 2.1, 1.75))


def s_end(T, S):
    """Every legend has a beginning. — the studio, ON AIR glowing: the camera drifts back to where the story began."""
    studio(T, S)
    h = hoyle(T, S)
    h.pose(S.t0, 'present').mood(S.t0, 'smug')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    cam.key(S.t0, (-1.2, -0.6, 2.1), (0.0, 3.0, 1.9)).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT)
    cam.focus(S.t0, (0, 2.1, 1.7))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 1.42, 'type': 'boom', 'gain': 0.4}, {'t': 1.45, 'type': 'pop', 'gain': 0.3}]),
    shot(2.00, s_didnt, trans='cut', sfx=[{'t': 3.4, 'type': 'reverse', 'gain': 0.3}, {'t': 3.9, 'type': 'flop', 'gain': 0.3}]),
    shot(5.00, s_1927, trans='whip', sfx=[{'t': 5.05, 'type': 'whoosh', 'gain': 0.3}, {'t': 5.2, 'type': 'rip', 'gain': 0.45}]),
    shot(6.58, s_belgium, trans='cut', sfx=[{'t': 6.7, 'type': 'bell', 'gain': 0.25}, {'t': 7.0, 'type': 'gulls', 'gain': 0.2}]),
    shot(8.18, s_georges, trans='cut', sfx=[{'t': 8.3, 'type': 'footsteps', 'gain': 0.25}]),
    shot(9.38, s_priest, trans='whip', sfx=[{'t': 9.45, 'type': 'whoosh', 'gain': 0.25}, {'t': 10.6, 'type': 'swish', 'gain': 0.35},
                                            {'t': 10.65, 'type': 'pop', 'gain': 0.3}]),
    shot(11.56, s_idea, trans='cut', sfx=[{'t': 11.7, 'type': 'ding', 'gain': 0.45}]),
    shot(13.36, s_expand, trans='smash', sfx=[{'t': 13.4, 'type': 'shimmer', 'gain': 0.3}, {'t': 13.5, 'type': 'drone', 'gain': 0.25}]),
    shot(15.90, s_point, trans='cut', sfx=[{'t': 15.95, 'type': 'reverse', 'gain': 0.35}, {'t': 18.0, 'type': 'subdrop', 'gain': 0.4}]),
    shot(19.56, s_einstein, trans='whip', sfx=[{'t': 19.6, 'type': 'whoosh', 'gain': 0.3}, {'t': 19.8, 'type': 'footsteps', 'gain': 0.25}]),
    shot(21.64, s_math, trans='cut', sfx=[{'t': 22.2, 'type': 'ding', 'gain': 0.35}]),
    shot(23.28, s_physics, trans='cut', sfx=[{'t': 24.42, 'type': 'buzzer', 'gain': 0.35}, {'t': 24.5, 'type': 'scratch', 'gain': 0.35}]),
    shot(26.02, s_1949, trans='smash', sfx=[{'t': 26.1, 'type': 'rip', 'gain': 0.45}]),
    shot(27.46, s_hoyle, trans='whip', sfx=[{'t': 27.5, 'type': 'whoosh', 'gain': 0.3}, {'t': 27.6, 'type': 'crickets', 'gain': 0.2}]),
    shot(29.02, s_nobeg, trans='cut', sfx=[{'t': 29.2, 'type': 'scratch', 'gain': 0.3}, {'t': 30.1, 'type': 'marker', 'gain': 0.3}]),
    shot(31.38, s_bbc, trans='whip', sfx=[{'t': 31.5, 'type': 'click', 'gain': 0.45}, {'t': 31.6, 'type': 'static', 'gain': 0.2}]),
    shot(33.50, s_bigbang, trans='cut', sfx=[{'t': 33.72, 'type': 'boom', 'gain': 0.5}, {'t': 33.75, 'type': 'cannon', 'gain': 0.25}]),
    shot(36.04, s_sticks, trans='cut', sfx=[{'t': 36.1, 'type': 'whoosh', 'gain': 0.3}, {'t': 36.3, 'type': 'slam', 'gain': 0.35},
                                            {'t': 36.5, 'type': 'stamp', 'gain': 0.35}, {'t': 36.7, 'type': 'boing', 'gain': 0.35}]),
    shot(37.88, s_1965, trans='whip', sfx=[{'t': 37.9, 'type': 'whoosh', 'gain': 0.3}, {'t': 38.0, 'type': 'rip', 'gain': 0.4}]),
    shot(39.34, s_two, trans='cut', sfx=[{'t': 39.5, 'type': 'birds', 'gain': 0.2}, {'t': 39.8, 'type': 'pop', 'gain': 0.25}]),
    shot(40.64, s_detect, trans='cut', sfx=[{'t': 40.7, 'type': 'static', 'gain': 0.35}, {'t': 41.2, 'type': 'scan', 'gain': 0.25}]),
    shot(42.26, s_heat, trans='whip', sfx=[{'t': 42.3, 'type': 'shimmer', 'gain': 0.3}, {'t': 42.5, 'type': 'riser', 'gain': 0.25}]),
    shot(44.68, s_hears, trans='dissolve', sfx=[{'t': 44.8, 'type': 'page', 'gain': 0.35}, {'t': 45.6, 'type': 'gasp', 'gain': 0.3}]),
    shot(46.96, s_dies, trans='dissolve', sfx=[{'t': 47.0, 'type': 'airy', 'gain': 0.25}]),
    shot(48.30, s_priests, trans='dissolve', sfx=[{'t': 48.6, 'type': 'tick', 'gain': 0.3}, {'t': 49.0, 'type': 'sparkle', 'gain': 0.35}]),
    shot(50.18, s_doubter, trans='whip', sfx=[{'t': 50.2, 'type': 'whoosh', 'gain': 0.3}, {'t': 51.6, 'type': 'zoom', 'gain': 0.3}]),
    shot(53.08, s_end, trans='dissolve', sfx=[{'t': 55.0, 'type': 'static', 'gain': 0.15}]),
]
