"""How the Hollywood Sign Started — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's
Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s; a low
angle up the giant letters of the sign that wobble at "come down"; a calendar nailed to a palm; a drone down a 1920s
boulevard; the Hollywoodland gate; the letters standing up one after another on Mount Lee; the bulbs lighting in a
wave; the calendar years flying; LAND toppling letter by letter; the 1970s wreck; flashbulbs on a red carpet; donors
with a giant check at each letter; a rock star hugging an O; the new steel letters rising under searchlights; a movie
camera below the sign; the last shot lands on the first frame (loop):
"…has a beginning." → "The Hollywood sign was supposed to come down…"

Same voice-over and word timings as ../hollywood-sign-vox. Facts (as checked there): the HOLLYWOODLAND sign went up
in 1923 to advertise a housing development and was meant to stand about 18 months; it was lit with about 4,000
bulbs; in 1949 the Hollywood Chamber of Commerce repaired it and removed LAND; by the 1970s it was a wreck; in 1978
donors paid about $27,700 per letter, the rock star Alice Cooper paying for an O, and a new sign went up (Hollywood
Sign Trust). The real people stay generic figures: no likenesses, no name cards.
"""
import math
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh
from mathutils import Matrix, Vector, noise

import paint2d
import scene3d as W
from render import shot

META = dict(
    title='How the Hollywood Sign Started', slug='hollywood-sign-25d',
    duration=58.4, voice='../hollywood-sign-vox/voice.mp3', words='../hollywood-sign-vox/words.json',
    music={'kit': 'toon', 'bpm': 116, 'root': 'G', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 5.44, 'mood': 'groove'}, {'from': 5.44, 'to': 20.42, 'mood': 'drive'},
                        {'from': 20.42, 'to': 24.7, 'mood': 'groove'}, {'from': 24.7, 'to': 29.12, 'mood': 'sad'},
                        {'from': 29.12, 'to': 34.98, 'mood': 'drive'}, {'from': 34.98, 'to': 38.02, 'mood': 'sad'},
                        {'from': 38.02, 'to': 50.54, 'mood': 'triumph'}, {'from': 50.54, 'to': 58.4, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options) ----
DEV = dict(outfit='suit', coat='#c8b48a', shirt='#f4efe2', tie='#8a2a2a', hat='fedora', hatColor='#6a4a2a', hair='side', hairColor='#2a1c14',
           mustache='thin', skin='white')
WORKMAN = dict(outfit='vest', coat='#5a6a8a', shirt='#e8dcc0', hat='cap', hatColor='#4a3a2a', hair='short', hairColor='#3a2a1a', skin='tan')
BUYER = dict(outfit='suit', coat='#3a4a6a', shirt='#f2ede2', tie='#c8a040', hat='bowler', hatColor='#2a2420', hair='short', hairColor='#1b1612', skin='light')
BUYER2 = dict(outfit='dress', coat='#5aa08a', hair='bun', hairColor='#6a3a20', hat='beret', hatColor='#e05a8a', skin='white')
CHAMBER = dict(outfit='suit', coat='#5a5a62', shirt='#f4efe4', tie='#2a3a6a', hat='fedora', hatColor='#3a3a40', hair='side', hairColor='#4a3a2a', skin='white')
CHAMBER2 = dict(outfit='suit', coat='#6a4a32', shirt='#f4efe4', tie='#c8302a', hat='bowler', hatColor='#2a2420', hair='short', hairColor='#2a2a2a',
                mustache='thick', skin='light')
ROCK = dict(outfit='jacket', coat='#17171b', shirt='#b8241e', hair='long', hairColor='#121014', glasses='shades', skin='white')
GLAM = dict(outfit='dress', coat='#e8c34a', hair='long', hairColor='#f0d070', glasses='shades', skin='white')
TUX = dict(outfit='suit', coat='#141418', shirt='#ffffff', tie='#141418', hair='side', hairColor='#2a1c14', skin='brown')
DONORS = [dict(outfit='suit', coat='#1e2a44', shirt='#ffffff', tie='#c8302a', hair='side', hairColor='#2a1c14', glasses='square', skin='white'),
          dict(outfit='dress', coat='#c8302a', hair='long', hairColor='#2a1c14', skin='brown'),
          dict(outfit='jacket', coat='#e8e4da', shirt='#3a6ab0', hair='messy', hairColor='#c07a2a', skin='light'),
          dict(outfit='suit', coat='#5a3a6a', shirt='#f2ede2', tie='#e8c34a', hair='short', hairColor='#1b1612', mustache='thick', skin='tan'),
          dict(outfit='dress', coat='#3f8fd8', hair='curly', hairColor='#e0b060', glasses='round', skin='white')]
DIRECTOR = dict(outfit='jacket', coat='#8a5a2a', shirt='#f2ede2', hat='beret', hatColor='#1b1612', hair='short', hairColor='#3a2a1a',
                glasses='round', skin='light')
PHOTOG = dict(outfit='jacket', coat='#4a4a52', shirt='#e8e4da', hat='fedora', hatColor='#2a2a2a', hair='short', hairColor='#1b1612', skin='tan')

# ---- Mount Lee: one long slope rising behind the sign to a wavy ridge; the letters sit on it at y = SIGN_Y ----
FOOT_Y, SIGN_Y = 4.0, 16.0
LH, LD = 7.0, 0.4  # letter height and depth (people are 2.0: the letters stand 3.5 people tall)
WHITE = (250, 250, 248)


def hz(x, y):
    """Height of the hillside at (x, y): flat in front of FOOT_Y, then a 0.55 slope that rolls into the ridge."""
    u = y - FOOT_Y
    sp = u if u > 20 else math.log1p(math.exp(1.2 * u)) / 1.2
    up = 0.55 * sp
    ridge = 18.0 + 3.0 * math.sin(x * 0.031 + 0.8) + 1.6 * math.sin(x * 0.083 + 2.1) + 0.12 * max(0.0, u - 32)
    k = 2.5
    z = -k * math.log(math.exp(-up / k) + math.exp(-ridge / k))
    w = min(1.0, max(0.0, u / 6.0))
    return z + w * (0.8 * math.sin(x * 0.11 + y * 0.05) + 0.7 * noise.noise(Vector((x * 0.07, y * 0.07, 0.3))))


def on(x, y, dz=0.0):
    return (x, y, hz(x, y) + dz)


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def sky(T, kind='day', seed=3, wind=0.0):
    if kind == 'grey':
        T.sky((150, 156, 168), (206, 200, 190), 0.85, backdrop='mountains')  # the San Gabriels behind the hills
        T.sun(30, -40, 1.8, (232, 232, 236))
        T.clouds(26, seed, color=(196, 198, 204), glow=0.25, radius=(60, 150), z=(16, 46), size=(10, 20), shade=(150, 154, 166))
        T.haze(16, 260, 0.75)
    elif kind == 'night':
        W.day(T, night=True, backdrop='mountains')
        stars(T, seed=seed)
    else:
        W.day(T, evening=(kind == 'dusk'), seed=seed, backdrop='mountains', wind=wind)


def stars(T, n=420, seed=5):
    rnd = random.Random(seed)
    m = T.flat('stars', (255, 250, 236), 2.4)

    def b(bm):
        for _ in range(n):
            a, e = rnd.uniform(0, math.tau), math.radians(rnd.uniform(6, 80))
            r = 380
            p = (math.cos(a) * math.cos(e) * r, math.sin(a) * math.cos(e) * r, math.sin(e) * r)
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rnd.uniform(0.35, 0.9), matrix=Matrix.Translation(p))
    T.mesh('stars', b, m)


def era_of(S):
    """Which Hollywood the shot shows: '1923' (the new HOLLYWOODLAND), '1949', '1978', or 'now' (the loop)."""
    t = S.t0
    if t < 2.0 or t >= 52.0:
        return 'now'
    if t < 24.7 or 50.5 <= t < 52.0:
        return '1923'
    return '1949' if t < 38.0 else '1978'


def hill_homes(T, S, era, seed, clear=()):
    """Round 3 ("don't make the background boring"): little Spanish houses and palms dotted over the slopes on
    both sides of the sign — a handful in 1923, a whole neighborhood by 1978 — their windows lit at dusk and
    night. Returns their spots, to keep the scrub off them."""
    n = {'1923': 14, '1949': 30, '1978': 44, 'now': 44}[era]
    rnd = random.Random(seed + 101)
    spots = []
    for _ in range(n * 40):
        if len(spots) >= n:
            break
        x = rnd.choice((-1, 1)) * rnd.uniform(47, 128)
        y = rnd.uniform(FOOT_Y + 4, 64 if abs(x) > 70 else 40)
        if any(math.hypot(x - a, y - b) < 10 for a, b, _ in spots) or any(math.hypot(x - cx, y - cy) < cr + 7 for cx, cy, cr in clear):
            continue
        spots.append((x, y, rnd.uniform(-25, 25)))
    W.V.homes(spots, style='spanish', seed=seed, name='hillhomes')
    return [(x, y, 6.5) for x, y, _ in spots]


def downtown(T, seed=5, near=(72, 230), arc=(-40, 40), keep=None):
    """1920s downtown Los Angeles at the end of the boulevard: stucco and terracotta blocks, art-deco towers with
    setbacks (the city's height limit kept most of them low), water towers and painted signs on the roofs."""
    W.V.skyline(center=(0, 40), arc=arc, radius=near, era='1920s', seed=seed, downtown=0, name='downtown', keep=keep)


def sky_life(T, S, era, kind, seed):
    """Something crossing the sky behind the sign, of its time: a biplane in 1923, a blimp in 1949, a news
    helicopter in 1978 (none at night, none in the loop shots: they must match frame for frame)."""
    if kind == 'night' or era == 'now':
        return
    if era == '1923':
        W.V.aircraft('biplane', (-170, 120, 48), (170, 104, 56), period=22.0, seed=seed, s=1.2)
    elif era == '1949':
        W.V.aircraft('blimp', (-160, 150, 62), (160, 140, 66), period=70.0, seed=seed, s=1.3)
    else:
        W.V.aircraft('helicopter', (150, 90, 44), (-150, 110, 50), period=26.0, seed=seed, s=1.3)


def mount_lee(T, S, kind='day', seed=3, houses=0, bushes=True, clear=(), era=None, life=True, wind=0.0):
    """The hillside, the flats in front, the far ridges; houses = n Spanish bungalows on the lower slope; clear =
    [(x, y, r)] spots kept free of bushes and houses (where the camera stands). era (default from the shot's
    time): how built-up the hills around are and what flies over them."""
    era = era or era_of(S)
    sky(T, kind, seed, wind)
    T.ground(500, (176, 164, 116), (146, 138, 94), tex='ground', scale=0.08, z=-0.06)
    m = T.paint('mtlee', (164, 146, 104), rough=0.95, tex='ground', color2=(112, 120, 74), scale=0.1)
    T.mesh('mtlee', K._grid(260, 150, 130, 75, hz, off=(0, 65, -0.04), tri=True), m)
    T.TERRAIN.append(lambda x, y: hz(x, y) - 0.04 if -130 < x < 130 and -10 < y < 140 else None)
    K.ridge(300, 42, 80, (150, 150, 128), seed=seed)
    K.ridge(380, 60, 90, (160, 170, 186), seed=seed + 1)
    basin(T, seed=seed)
    homes = hill_homes(T, S, era, seed, clear)
    if life:
        sky_life(T, S, era, kind, seed)
    if bushes:
        chaparral(T, seed=seed, clear=list(clear) + homes)
        chaparral(T, n=1300, seed=seed + 1, color=(132, 128, 74), r=(0.25, 0.55), name='chapdry', clear=list(clear) + homes)
        T.tufts('tufts', 1600, (-40, 40, -14, FOOT_Y + 0.5), color=(204, 184, 116), color2=(150, 132, 80), seed=seed)
    rnd = random.Random(seed + 7)
    for i in range(houses):
        x = rnd.uniform(-45, 45)
        y = rnd.uniform(FOOT_Y - 1, FOOT_Y + 8)
        if abs(x) < 6 and y < FOOT_Y + 3 or any(math.hypot(x - cx, y - cy) < cr + 5 for cx, cy, cr in clear):
            continue
        K.building((x, y, hz(x, y) - 0.2), w=rnd.choice((5.0, 6.0, 7.0)), d=5.0, h=rnd.choice((3.2, 3.6)), wall=rnd.choice(((246, 238, 222), (240, 226, 200), (236, 222, 210))),
                   trim=rnd.choice(((150, 70, 50), (70, 100, 80), (60, 80, 120))), roof=(196, 86, 52), windows=2, walls='plain', signs=0, flowers=True,
                   seed=seed * 17 + i)


def chaparral(T, n=3000, seed=3, color=(84, 104, 56), r=(0.3, 0.85), name='chap', clear=()):
    """The scrub on the hill: thousands of low bushes as one mesh, kept off the band where the letters stand."""
    rnd = random.Random(seed)
    m = T.paint(name, color, rough=0.95, tex='brush', color2=tuple(int(c * 0.68) for c in color), scale=1.5)

    def b(bm):
        for _ in range(n):
            x, y = rnd.uniform(-80, 80), rnd.uniform(FOOT_Y + 1.0, 80)
            rr = rnd.uniform(*r)
            if abs(y - SIGN_Y) < 2.4 and abs(x) < 42 or any(math.hypot(x - cx, y - cy) < cr for cx, cy, cr in clear):
                continue
            c = Vector((x, y, hz(x, y) + rr * 0.15))
            mt = Matrix.Translation(c) @ Matrix.Diagonal((1.3, 1.1, 0.75, 1.0))
            vs = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rr, matrix=mt)['verts']
            ph = rnd.uniform(0, 6.28)
            for v in vs:  # lumpy, like a clump of leaves
                d = v.co - c
                v.co = c + d * (1.0 + 0.16 * math.sin(d.x * 9 / rr + ph) * math.sin(d.y * 7 / rr + ph * 1.3) + rnd.uniform(-0.05, 0.05))
    ob = T.mesh(name, b, m)
    T.outline(ob, 0.012)


def basin(T, seed=3, n=900):
    """Los Angeles spread out on the flats below the hill: low blocks in a loose grid, a few taller ones downtown,
    as one mesh (the haze turns it into a soft distant city)."""
    rnd = random.Random(seed + 40)
    m = T.paint('basin', (226, 214, 192), rough=0.9, tex='brush', color2=(176, 168, 156), scale=3)
    roof = T.paint('basinroof', (176, 92, 66), rough=0.9)

    def b(bm):
        for _ in range(n):
            x, y = rnd.uniform(-260, 260), rnd.uniform(-260, -22)
            if abs(x) < 14 and y > -40:
                continue
            down = math.hypot(x - 60, y + 180) < 50
            w, d = rnd.uniform(3, 8), rnd.uniform(3, 8)
            hh = rnd.uniform(8, 26) if down else rnd.uniform(2.5, 6)
            bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((x, y, hh / 2)) @ Matrix.Diagonal((w, d, hh, 1.0)))
    T.mesh('basin', b, m, smooth=False)
    rnd2 = random.Random(seed + 41)

    def r(bm):
        for _ in range(n // 3):
            x, y = rnd2.uniform(-200, 200), rnd2.uniform(-200, -22)
            if abs(x) < 14 and y > -40:
                continue
            w = rnd2.uniform(4, 7)
            bmesh.ops.create_cone(bm, cap_ends=True, segments=4, radius1=w * 0.7, radius2=0.1, depth=1.6,
                                  matrix=Matrix.Translation((x, y, 3.2)) @ Matrix.Rotation(math.pi / 4, 4, 'Z'))
    T.mesh('basinroofs', r, roof, smooth=False)


def sign(T, era='new78', bulbs=0, bulb_on=None, scaffold=True):
    """HOLLYWOODLAND on the slope (each letter on its own patch of ground). Eras: 'new23' white and fresh, 'old'
    grubby and leaning, 'wreck' (the 1970s: LAND gone, letters broken), 'new78' (the steel sign, LAND gone).
    Returns [(char, letter)], HOLLYWOOD centred on x = 0."""
    look = {'new23': ((246, 246, 240), None, None), 'old': ((222, 214, 194), 'brush', (176, 166, 142)),
            'wreck': ((198, 190, 172), 'brush', (140, 132, 116)), 'new78': (WHITE, None, None)}[era]
    L = W.letters3d(T, 'HOLLYWOODLAND', (0, SIGN_Y, 0), h=LH, depth=LD, color=look[0], tex=look[1], color2=look[2],
                    bulbs=bulbs, bulb_on=bulb_on, name='hw' + era, ol=0.03)
    base = L[0][1].parent
    cx = (L[0][1].location.x + L[8][1].location.x) / 2
    base.location.x = -cx
    for ch, ob in L:
        ob.location.z = hz(ob.location.x - cx, SIGN_Y) - 0.35
    if scaffold:
        W.scaffold(T, L, h=LH, depth=LD, color=(150, 154, 160) if era == 'new78' else (120, 100, 80))
    if era in ('new78', 'wreck'):
        for ch, ob in L[9:]:
            hide(ob)
    rnd = random.Random(11)
    if era == 'old':
        for ch, ob in L:
            ob.rotation_euler = (rnd.uniform(-0.12, 0.05), rnd.uniform(-0.1, 0.1), rnd.uniform(-0.04, 0.04))
    if era == 'wreck':
        for i, (ch, ob) in enumerate(L[:9]):
            ob.rotation_euler = (rnd.uniform(-0.22, 0.06), rnd.uniform(-0.2, 0.2), rnd.uniform(-0.06, 0.06))
        L[1][1].rotation_euler = (1.95, 0.1, 0.15)  # the first O lies face-down the slope
        L[1][1].location.y -= 0.6
        L[3][1].scale = (1, 1, 0.55)  # an L snapped off halfway
    return L


def hide(ob):
    for o in [ob] + list(ob.children_recursive):
        o.hide_render = True


def lx(L, i):
    ob = L[i][1]
    return ob.location.x + ob.parent.location.x


def lz(L, i):
    return L[i][1].location.z


def topple(T, ob, t, ang=-1.05, dur=0.42):
    """The letter falls back onto the slope (about its bottom edge) and settles with a little bounce."""
    r0 = tuple(ob.rotation_euler)
    T.key(ob, 'rotation_euler', t, r0)
    T.key(ob, 'rotation_euler', t + dur, (ang, r0[1], r0[2]), 'LINEAR')
    T.key(ob, 'rotation_euler', t + dur + 0.1, (ang * 0.9, r0[1], r0[2]))
    T.key(ob, 'rotation_euler', t + dur + 0.22, (ang, r0[1], r0[2]))


def dust(T, loc, t, n=7, r=1.0, color=(238, 228, 206), seed=1):
    """A one-off puff of dust at loc at time t."""
    rnd = random.Random(seed)
    m = T.paint('dust', color, rough=1.0)
    for i in range(n):
        a = i / n * math.tau + rnd.uniform(-0.3, 0.3)
        p0 = (loc[0] + math.cos(a) * 0.4, loc[1] + math.sin(a) * 0.4, loc[2] + 0.2)
        p1 = (loc[0] + math.cos(a) * r * 2.2, loc[1] + math.sin(a) * r * 1.0, loc[2] + rnd.uniform(0.5, 1.6))
        ob = T.mesh('dust', T._ico(r * rnd.uniform(0.5, 0.8), 2, 0.15, seed=i), m, loc=p0)
        T.key(ob, 'scale', t - 0.02, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(ob, 'scale', t, (0.2, 0.2, 0.2))
        T.key(ob, 'scale', t + 0.3, (1, 1, 0.85))
        T.key(ob, 'scale', t + 1.1, (0.001, 0.001, 0.001))
        T.key(ob, 'location', t, p0)
        T.key(ob, 'location', t + 1.1, p1)


def pop_in(T, ob, t, s=(1, 1, 1), dur=0.22):
    T.key(ob, 'scale', t - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(ob, 'scale', t + dur * 0.7, tuple(v * 1.15 for v in s))
    T.key(ob, 'scale', t + dur, s)


def stake_sign(T, text, loc, w=1.8, h=0.9, bg=(242, 232, 206), fg=(150, 40, 30), border=(60, 50, 40), yaw=0.0, sub=None):
    """A painted board on two posts, standing at loc (on the ground)."""
    root = T._link(bpy.data.objects.new('stakesign', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for dx in (-w * 0.38, w * 0.38):
        T.prop('stake', T._box((0.08, 0.08, 1.1 + h), off=(0, 0, (1.1 + h) / 2 - 0.2)), (110, 84, 56), loc=(dx, 0.05, 0), parent=root, ol=0.006, tex='wood', scale=6)
    kw = dict(bg=bg, fg=fg, border=border)
    if sub:
        kw['sub'] = sub
    T.picture('board', paint2d.sign(text, int(w * 500), int(h * 500), **kw), w, h, loc=(0, 0, 0.9 + h / 2), parent=root, frame=(80, 60, 40))
    return root


def calendar_post(T, loc, old, new, t_tear, sub_old='', sub_new='', palm=False):
    """A tear-off calendar nailed to a post (or a palm trunk): the old page rips away at t_tear."""
    pg = dict(bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign')
    x, y, z = loc
    if not palm:
        T.prop('calpost', T._box((0.16, 0.16, 2.4), off=(0, 0, 1.2)), (110, 84, 56), loc=(x, y + 0.12, z - 0.2), ol=0.008, tex='wood', scale=6)
    T.picture('calnew', paint2d.sign(new, 600, 760, sub=sub_new or None, **pg), 0.6, 0.76, loc=(x, y - 0.02, z + 1.75), thick=0.01)
    p = T.picture('calold', paint2d.sign(old, 600, 760, sub=sub_old or None, **pg), 0.6, 0.76, loc=(x, y - 0.04, z + 1.75), thick=0.01)
    T.key(p, 'location', t_tear, (x, y - 0.04, z + 1.75))
    T.key(p, 'location', t_tear + 0.5, (x - 0.7, y - 0.9, z + 0.8))
    T.key(p, 'rotation_euler', t_tear, (0, 0, 0))
    T.key(p, 'rotation_euler', t_tear + 0.5, (0.9, 0.6, 1.4))
    return (x, y - 0.04, z + 1.75)


def beam_mat(T, color=(255, 246, 220), strength=0.16):
    """A searchlight beam: see-through glow that fades along its length (object z from 0 to 1 → bright to clear)."""
    m, nt, out = T._nodes('beam')
    N, Ln = nt.nodes.new, nt.links
    tc = N('ShaderNodeTexCoord')
    sep = N('ShaderNodeSeparateXYZ')
    Ln.new(tc.outputs['Generated'], sep.inputs[0])
    fade = N('ShaderNodeMapRange')
    fade.inputs['From Min'].default_value, fade.inputs['From Max'].default_value = 0.0, 1.0
    fade.inputs['To Min'].default_value, fade.inputs['To Max'].default_value = strength, 0.0
    Ln.new(sep.outputs['Z'], fade.inputs['Value'])
    em = N('ShaderNodeEmission')
    em.inputs[0].default_value = T._rgba(color)
    Ln.new(fade.outputs['Result'], em.inputs[1])
    tr = N('ShaderNodeBsdfTransparent')
    add = N('ShaderNodeAddShader')
    Ln.new(em.outputs[0], add.inputs[0])
    Ln.new(tr.outputs[0], add.inputs[1])
    Ln.new(add.outputs[0], out.inputs[0])
    m.cycles.emission_sampling = 'NONE'
    return m


def searchlight(T, S, loc, phase=0.0, length=70.0, spread=2.4, swing=0.45, lean=-0.25):
    """A searchlight on the ground: a drum on a base, its beam sweeping slowly side to side."""
    T.prop('slbase', T._cyl(0.55, 0.5, 16, off=(0, 0, 0.25)), (70, 70, 78), loc=loc, ol=0.01, rough=0.4)
    piv = T._link(bpy.data.objects.new('slpiv', None))
    piv.location = (loc[0], loc[1], loc[2] + 0.9)
    T.prop('sldrum', T._cyl(0.5, 0.9, 20, off=(0, 0, 0.1)), (90, 92, 100), parent=piv, ol=0.008, rough=0.35)
    T.mesh('beam', T._cyl(0.42, length, 24, r2=spread, off=(0, 0, length / 2 + 0.55)), beam_mat(T), parent=piv)
    t = S.t0 - 0.2
    while t <= S.t1 + 0.4:
        T.key(piv, 'rotation_euler', t, (lean, swing * math.sin(1.4 * t + phase), 0))
        t += 0.4


def movie_camera(T, loc, yaw=0.0, t0=0.0, t1=1.0):
    """A 1920s-style movie camera on a wooden tripod: a box body, two film reels that turn, a lens, a crank."""
    root = T._link(bpy.data.objects.new('moviecam', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for a in (0.0, 2.1, 4.2):
        T.prop('tripodleg', T._cyl(0.03, 1.5, 8, off=(0, 0, -0.75)), (120, 90, 60), loc=(0, 0, 1.42), rot=(0.32 * math.cos(a), 0.32 * math.sin(a), 0),
               parent=root, ol=0.004, tex='wood', scale=6)
    T.prop('camhead', T._box((0.22, 0.22, 0.1)), (50, 50, 54), loc=(0, 0, 1.45), parent=root, ol=0.004)
    T.prop('cambody', T._box((0.36, 0.62, 0.42), off=(0, 0, 0.21), bevel=0.03), (34, 32, 34), loc=(0, 0, 1.5), parent=root, ol=0.008, rough=0.4)
    T.prop('camlens', T._cyl(0.09, 0.24, 18, axis='Y', off=(0, -0.42, 0.2)), (30, 30, 32), loc=(0, 0, 1.5), parent=root, ol=0.005, rough=0.2)
    T.mesh('camglass', T._cyl(0.065, 0.02, 18, axis='Y', off=(0, -0.55, 0.2)), T.paint('lensglass', (60, 90, 120), rough=0.05), loc=(0, 0, 1.5), parent=root)
    for dy in (-0.18, 0.2):
        r = T.prop('camreel', T._cyl(0.2, 0.06, 24, axis='X'), (44, 44, 48), loc=(0, dy, 2.12), parent=root, ol=0.005, rough=0.4)
        T.key(r, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
        T.key(r, 'rotation_euler', t1, (6.0 * (t1 - t0), 0, 0), 'LINEAR')
    T.prop('camcrank', T._box((0.02, 0.02, 0.16), off=(0, 0, -0.08)), (180, 160, 120), loc=(0.2, 0.05, 1.72), parent=root, ol=0.002)
    return root


def flashes(T, spots, t0, t1, seed=2):
    """Press flashbulbs going off at random over the spots (world points)."""
    rnd = random.Random(seed)
    for i, p in enumerate(spots):
        m = T.flat('flash', (255, 252, 240), 0.0)
        s = m.node_tree.nodes['Emission'].inputs[1]
        T.mesh('flashbulb', T._sphere(0.12), m, loc=p)
        t = t0 + rnd.uniform(0, 0.4)
        T.key(s, 'default_value', t0 - 0.1, 0.0, 'CONSTANT')
        while t < t1:
            T.key(s, 'default_value', t, 0.0, 'CONSTANT')
            T.key(s, 'default_value', t + 0.02, 40.0, 'CONSTANT')
            T.key(s, 'default_value', t + 0.1, 0.0, 'CONSTANT')
            t += rnd.uniform(0.45, 0.9)


def weed(T, t0, t1, a, b, s=0.5):
    """A tumbleweed bouncing over the hillside from a to b (x, y), riding the ground."""
    ob = K.tumbleweed(t0, t1, a, b, s)
    ob.animation_data_clear()
    n = max(2, int((t1 - t0) / 0.1))
    for i in range(n + 1):
        k = i / n
        x, y = a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
        T.key(ob, 'location', t0 + (t1 - t0) * k, (x, y, hz(x, y) + s + 0.35 * abs(math.sin(k * 9.0))), 'LINEAR')
    T.key(ob, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
    T.key(ob, 'rotation_euler', t1, (0, 9 * (t1 - t0) * (1 if b[0] > a[0] else -1), 0), 'LINEAR')


def birds(T, seed=4):
    K.flock((-60, 60, 30), (60, 50, 34), n=6, period=9.0, s=2.4, seed=seed)


# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (-21.0, 7.0, hz(-21.0, 7.0) + 1.5), (-5.0, SIGN_Y, 10.4), 20


def s_hook(T, S):
    """The Hollywood sign was supposed to come down — a low angle along the giant white letters; at "down" the H
    rocks back on its heels and springs up again."""
    mount_lee(T, S)
    L = sign(T, 'new78')
    birds(T)
    td = at(S, 'down', S.t0 + 1.94)
    H = L[0][1]
    for dt, a in ((-0.25, 0.0), (0.0, -0.2), (0.18, 0.08), (0.36, -0.03), (0.52, 0.0)):
        T.key(H, 'rotation_euler', td + dt, (a, 0, 0))
    cam = T.Cam(lens=LOOP_LENS, fstop=8)
    # round 4: the hero arc — from the loop frame the camera swings low round the letters, which tower up
    cam.key(S.t0, LOOP_EYE, LOOP_AT, roll=0)
    a0 = math.degrees(math.atan2(LOOP_EYE[1] - LOOP_AT[1], LOOP_EYE[0] - LOOP_AT[0]))
    r0 = math.hypot(LOOP_EYE[0] - LOOP_AT[0], LOOP_EYE[1] - LOOP_AT[1])
    a1 = a0 + 16.0
    ex, ey = LOOP_AT[0] + r0 * 0.9 * math.cos(math.radians(a1)), LOOP_AT[1] + r0 * 0.9 * math.sin(math.radians(a1))
    cam.orbit(S.t0, S.t1, LOOP_AT, a1=a1, start=LOOP_EYE, radius1=r0 * 0.9, height1=hz(ex, ey) + 1.3)
    T.key(cam.ob, 'rotation_euler', S.t1, (0, 0, math.radians(-3)))
    cam.focus(S.t0, (lx(L, 0), SIGN_Y, 9.0))


def s_temp(T, S):
    """…after a year and a half. — 1923: a workman hammers a sign into the dirt below the brand-new HOLLYWOODLAND
    letters: TEMPORARY — 18 MONTHS. He dusts his hands."""
    mount_lee(T, S)
    L = sign(T, 'new23')
    x = lx(L, 2)
    p = on(x - 1.6, 9.4)
    s = stake_sign(T, 'TEMPORARY AD', p, w=2.2, h=1.0, sub='UP FOR 18 MONTHS')
    pop_in(T, s, at(S, 'year', S.t0 + 0.7))
    wm = T.Actor('workman', WORKMAN, at=on(x + 0.2, 9.0), face=-1, h=2.0)
    ty = at(S, 'year', S.t0 + 0.7)
    wm.pose(S.t0, 'hold').hold(S.t0, 'hammer').mood(S.t0, 'determined').react(ty - 0.05, 'nod')
    wm.pose(at(S, 'half.', S.t0 + 1.5), 'present').hold(at(S, 'half.', S.t0 + 1.5), None).mood(at(S, 'half.', S.t0 + 1.5), 'smug')
    dust(T, p, ty, n=5, r=0.5, seed=3)
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, on(x - 2.6, 2.0, 1.2), (x - 0.6, 12.0, 6.5), roll=-4).key(S.t1, on(x - 2.2, 4.0, 1.4), (x - 0.4, 12.0, 6.0), roll=2)
    cam.focus(S.t0, p)


def s_1923(T, S):
    """1923, — a palm on a sunny boulevard; the calendar nailed to it loses its 1922 page; crash zoom on 1923."""
    W.day(T, seed=3)
    W.street(T, signs=('HOTEL', 'DINER', 'BANK', 'CINEMA', 'DRUGS', 'GROCER', 'THEATER', 'TAILOR'), seed=3, length=70)
    downtown(T, seed=3, near=(52, 200))
    for ob in list(bpy.data.objects):  # no parked car between the lens and the calendar palm
        if ob.name.split('.')[0] == 'car' and ob.parent is None and ob.location.x > 0 and -4 < ob.location.y < 10:
            hide(ob)
    for y in range(-2, 60, 9):
        for sx in (-1, 1):
            if sx > 0 and abs(y - 6) < 4:
                continue  # the calendar palm stands there
            W.palm((sx * 3.95, y + (4.5 if sx < 0 else 0), 0.14), h=7.5 + (y % 3) * 0.6, seed=y + sx)
    tt = at(S, '1923,', S.t0 + 0.9)
    page = calendar_post(T, (3.95, 6.0 - 0.17, 0.14), '1922', '1923', tt - 0.05, sub_old='DECEMBER', sub_new='JANUARY', palm=True)
    W.palm((3.95, 6.0, 0.14), h=8.0, seed=40)
    cam = T.Cam(lens=26, fstop=2.0)
    cam.key(S.t0, (2.9, 3.0, 1.6), page).key(tt, (3.4, 4.1, 1.85), page, lens=30)
    cam.key(tt + 0.18, (3.7, 4.9, 1.9), page, lens=44).key(S.t1, (3.75, 5.0, 1.9), page, lens=46)
    cam.focus(S.t0, page)


def s_la(T, S):
    """Los Angeles. — a drone sinks down a palm-lined 1920s boulevard; old cars roll; a banner names the city."""
    W.day(T, seed=5)
    W.street(T, signs=('HOTEL', 'DINER', 'BANK', 'CINEMA', 'DRUGS', 'GROCER', 'THEATER', 'TAILOR'), seed=5, length=110)
    downtown(T, seed=5, near=(28, 230), arc=(-80, 80), keep=lambda x, y: not (abs(x) < 19 and y < 114))  # the city all round the boulevard, low blocks filling the lots behind the shops
    def lot(x, y):  # round 4: the lots behind the shops, out to where downtown starts — the drone sees no bare grass
        if abs(x) < 13.5 and y < 114:
            return False  # the boulevard and its shops
        r, a = math.hypot(x, y - 40), math.degrees(math.atan2(-x, y - 40))
        return not (r >= 28 and abs(a) <= 80 and not (abs(x) < 19 and y < 114))  # downtown stands there already
    for a in ((20, 170), (-170, -20)):
        W.V.skyline(center=(0, 40), arc=a, radius=(16, 96), era='1920s', seed=5 + a[0], downtown=0, name='lalots', keep=lot)
    W.V.aircraft('biplane', (-120, 150, 34), (120, 130, 40), period=14.0, t0=S.t0 - 5.0, seed=5, s=1.2)
    K.flock((-40, 60, 22), (40, 50, 24), n=5, period=8.0, s=2.4, seed=5)
    for y in range(0, 100, 9):
        for sx in (-1, 1):
            W.palm((sx * 3.95, y + (4.5 if sx < 0 else 0), 0.14), h=7.5 + (y % 4) * 0.5, seed=y * 3 + sx)
    T.picture('banner', paint2d.sign('LOS ANGELES', 1600, 260, bg=(206, 70, 46), fg=(255, 245, 225), border=(255, 245, 225)), 6.0, 0.98,
              loc=(0, 26, 5.8))
    for x0, y0, y1, col in ((-1.6, -6, 30, (40, 70, 110)), (1.6, 40, 8, (160, 40, 36)), (-1.6, 10, 46, (230, 200, 90))):
        c = K.car((x0, y0, 0), color=col, yaw=math.radians(90 if y1 > y0 else -90))
        K.drive(c, S.t0, S.t1, (x0, y0, 0), (x0, y1, 0))
    for sx in (-1, 1):  # round 4: people on both sidewalks
        W.V.crowd((sx * 4.9, 4.0, 0.15), (sx * 4.9, 70, 0.15), n=16, era='1920s', width=1.2, seed=11 + sx, name='lawalk', t=(S.t0, S.t1))
    cam = T.Cam(lens=22, fstop=8)
    # round 4: a real drone sweep — from high over the city it banks down onto the boulevard
    cam.key(S.t0, (-16.0, -30.0, 36.0), (0, 70, 0.0))
    cam.fly(S.t0, S.t1, [(-16.0, -30.0, 36.0), (-5.0, -13.0, 17.0), (0.6, 1.0, 4.2)], look=[(0, 70, 0.0), (0, 44, 1.5), (0, 30, 4.4)])
    # (no edge leaves here: on a descent down the middle of the road they float through the frame; the palms give the depth)


def s_dev(T, S):
    """Developers are selling homes in the hills, — a developer in a fedora presents the bare hillside dotted with
    little Spanish houses; a couple gapes."""
    mount_lee(T, S, houses=14, seed=4)
    stake_sign(T, 'LOTS FOR SALE', on(-3.6, 2.2), w=2.0, h=0.9, bg=(250, 240, 210), fg=(40, 90, 60))
    d = T.Actor('dev', DEV, at=on(-1.6, 1.0), h=2.0, face=1)
    ts = at(S, 'selling', S.t0 + 0.6)
    d.pose(S.t0, 'wave').mood(S.t0, 'happy').pose(ts, 'present').mood(ts, 'smug').react(at(S, 'hills,', S.t0 + 1.7), 'pop')
    b1 = T.Actor('buyer', BUYER, at=on(1.2, 0.2), h=2.0, face=-1)
    b2 = T.Actor('buyer2', BUYER2, at=on(2.3, 0.6), h=1.9, face=-1)
    for b in (b1, b2):
        b.pose(S.t0, 'idle').mood(S.t0, 'neutral').mood(at(S, 'homes', S.t0 + 0.9), 'awe').look(at(S, 'homes', S.t0 + 0.9), 0.4)
    b2.react(at(S, 'hills,', S.t0 + 1.7), 'jump')
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-4.0, -5.0, 2.0), (1.0, 12.0, 4.2)).key(S.t1, (-0.6, -5.6, 2.4), (0.6, 12.0, 4.8))
    cam.focus(S.t0, (-1.6, 1.0, 1.6))


def s_land(T, S):
    """…in a neighborhood called Hollywoodland. — the stone gate on the road up: the developer waves under the
    arch; a car rolls through; the camera cranes up over the arch to the houses on the hill."""
    mount_lee(T, S, houses=16, seed=6)
    K.road([(0, -40), (0, 30)], width=5.0, color=(150, 140, 120))
    stone = T.paint('gatestone', (196, 180, 150), rough=0.9, tex='brick', color2=(160, 146, 120), scale=5)
    for sx in (-1, 1):
        T.prop('gatepillar', T._box((1.1, 1.1, 3.8), off=(0, 0, 1.9), bevel=0.06), (196, 180, 150), loc=(sx * 3.4, 0.0, 0), ol=0.012, mat=stone)
        T.prop('gatecap', T._box((1.35, 1.35, 0.24), off=(0, 0, 3.92), bevel=0.04), (176, 160, 132), loc=(sx * 3.4, 0.0, 0), ol=0.01, mat=stone)
        T.prop('gatelamp', T._sphere(0.22), (255, 236, 190), loc=(sx * 3.4, 0.0, 4.3), ol=0.006)
    T.prop('gatebeam', T._box((7.9, 0.3, 0.32), off=(0, 0, 0)), (110, 84, 56), loc=(0, 0.0, 4.3), ol=0.01, tex='wood', scale=6)
    T.picture('gatesign', paint2d.sign('HOLLYWOODLAND', 1800, 300, bg=(52, 44, 36), fg=(246, 232, 196), border=(200, 170, 110)), 5.2, 0.86,
              loc=(0, -0.2, 3.62), frame=(60, 46, 34))
    d = T.Actor('dev', DEV, at=(1.2, -1.4, 0), h=2.0, face=-1)
    tl = at(S, 'Hollywoodland.', S.t0 + 1.0)
    d.pose(S.t0, 'wave').mood(S.t0, 'happy').pose(tl, 'present').mood(tl, 'proud').react(tl, 'pop')
    c = K.car((-1.2, -14, 0), color=(40, 70, 110), yaw=math.radians(90))
    K.drive(c, S.t0, S.t1, (-1.2, -14, 0), (-1.2, 8, 0))
    for x in (-8, -6.0, 6.5, 9):
        W.palm((x, -3 + abs(x) * 0.2, 0), h=7 + abs(x) * 0.15, seed=int(x) + 20)
    cam = T.Cam(lens=22, fstop=5)
    cam.key(S.t0, (2.6, -7.5, 1.3), (0.4, 0, 2.6)).key(tl, (2.0, -6.5, 3.2), (0.0, 0, 3.6)).key(S.t1, (1.2, -4.0, 6.0), (0.0, 18, 6.5))
    cam.focus(S.t0, (1.2, -1.4, 1.6)).focus(tl + 0.3, (0, 0, 3.6))


def s_attn(T, S):
    """To get attention, — push in on the developer: a light bulb pops above his head; he grins."""
    mount_lee(T, S, houses=10, seed=4)
    d = T.Actor('dev', DEV, at=on(0.0, 6.0), h=2.0, face=1)
    ta = at(S, 'attention,', S.t0 + 0.3)
    d.pose(S.t0, 'think').mood(S.t0, 'neutral').pose(ta, 'pointUp').mood(ta, 'starstruck').react(ta, 'jump')
    bulb = T.flat('ideaglow', (255, 236, 160), 3.5)
    g = T.mesh('idea', T._sphere(0.2, (1, 1, 1.15)), bulb, loc=on(0.05, 6.0, 2.75))
    T.outline(g, 0.012)
    bs = T.prop('ideabase', T._cyl(0.08, 0.12, 12, off=(0, 0, -0.27)), (150, 150, 156), loc=on(0.05, 6.0, 2.75), ol=0.006)
    for o in (g, bs):
        pop_in(T, o, ta + 0.05)
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, on(0.0, 1.4, 1.55), on(0.0, 6.0, 1.7)).key(S.t1, on(0.0, 2.6, 1.75), on(0.0, 6.0, 2.1))
    cam.focus(S.t0, on(0.0, 6.0, 1.7))


def s_up(T, S):
    """…they put up a giant ad on the hillside. — letter after letter swings up off the slope and slams upright;
    the camera trucks along with the wave."""
    mount_lee(T, S, houses=10, seed=4)
    L = sign(T, 'new23')
    t0 = at(S, 'giant', S.t0 + 0.5) - 0.3
    for i, (ch, ob) in enumerate(L):
        t = t0 + i * 0.16
        T.key(ob, 'rotation_euler', S.t0, (-1.05, 0, 0), 'CONSTANT')
        T.key(ob, 'rotation_euler', t, (-1.05, 0, 0))
        T.key(ob, 'rotation_euler', t + 0.3, (0.08, 0, 0))
        T.key(ob, 'rotation_euler', t + 0.42, (0, 0, 0))
        if i % 3 == 0:
            dust(T, (lx(L, i), SIGN_Y - 0.6, lz(L, i)), t + 0.3, n=4, r=0.9, seed=i)
    w = T.Actor('workman', WORKMAN, at=on(lx(L, 4) + 1.5, 10.0), h=2.0, face=-1)
    w.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(t0 + 0.8, 'jump')
    x0, x1 = lx(L, 0) - 2, lx(L, 12) + 2
    cam = T.Cam(lens=20, fstop=8)
    cam.key(S.t0, (x0 - 4, -4.0, 3.0), (x0 + 3, SIGN_Y, 8.5)).key(S.t1, (x1 - 6, -4.0, 3.4), (x1, SIGN_Y, 8.5), kind='LINEAR')


def s_huge(T, S):
    """Huge white letters, — a workman on a ladder painting the foot of an O, tiny against it; the camera looks up."""
    L = sign(T, 'new23')
    x, z = lx(L, 1), lz(L, 1)
    mount_lee(T, S, houses=6, seed=4, clear=[(x + 2.3, SIGN_Y - 6.5, 3.5)])
    W.ladder(T, (x - 0.9, SIGN_Y - 1.4, hz(x - 0.9, SIGN_Y - 1.4) - 0.05), h=4.2, lean=0.16)
    w = T.Actor('painter', WORKMAN, at=(x - 0.9, SIGN_Y - 1.55, hz(x - 0.9, SIGN_Y - 1.4) + 2.0), h=2.0, face=1, back=True)
    w.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'determined')
    T.prop('bucket', T._cyl(0.18, 0.3, 16, off=(0, 0, 0.15)), (200, 200, 204), loc=on(x + 0.8, SIGN_Y - 1.4), ol=0.006)
    w2 = T.Actor('workman', WORKMAN, at=on(x + 1.8, SIGN_Y - 2.8), h=2.0, face=-1)
    w2.pose(S.t0, 'pointUp').mood(S.t0, 'awe').react(at(S, 'white', S.t0 + 0.5), 'pop')
    cam = T.Cam(lens=16, fstop=5)
    cam.key(S.t0, on(x + 3.2, SIGN_Y - 7.0, 0.7), (x - 0.6, SIGN_Y, z + 4.0)).key(S.t1, on(x + 1.4, SIGN_Y - 6.0, 0.8), (x - 0.2, SIGN_Y, z + 5.2))
    cam.focus(S.t0, (x - 0.9, SIGN_Y - 1.5, z + 3.0))


def s_night(T, S):
    """…lit up at night. — night falls on the hill; the bulbs switch on letter by letter, a wave running toward us."""
    t0 = at(S, 'lit', S.t0 + 0.05) + 0.05
    times = [t0 + i * 0.075 for i in range(13)]
    L = sign(T, 'new23', bulbs=5, bulb_on=times)
    mount_lee(T, S, kind='night', houses=8, seed=4, clear=[(lx(L, 12) + 8.2, SIGN_Y - 10.5, 4.0)])
    for i in range(0, 13, 3):
        lp = T.lamp((lx(L, i), SIGN_Y - 4.0, lz(L, i) + 4.0), 0.0, (255, 226, 170), 2.0)
        T.key(lp.data, 'energy', times[i] - 0.01, 0.0, 'CONSTANT')
        T.key(lp.data, 'energy', times[i], 2600.0, 'CONSTANT')
    x1 = lx(L, 12)
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, on(x1 + 9.0, SIGN_Y - 11.0, 2.2), (lx(L, 2), SIGN_Y, 9.5)).key(S.t1, on(x1 + 7.5, SIGN_Y - 10.0, 2.4), (lx(L, 1), SIGN_Y, 10.0))


def s_never(T, S):
    """But it never comes down. — the TEMPORARY sign: its calendar flips 1924, 1925, 1927, 1931…; the workman who
    came to take the letters down shrugs and sits."""
    T.live_lights()  # round 4: a time-lapse — the years race by, day sinks to dusk, the windows below come on
    L = sign(T, 'new23')
    x = lx(L, 2)
    mount_lee(T, S, houses=8, seed=4, clear=[(x - 1.6, 6.6, 3.5)], wind=3.0)
    p = on(x - 1.6, 9.4)
    stake_sign(T, 'TEMPORARY AD', p, w=2.2, h=1.0, sub='UP FOR 18 MONTHS')
    tn = at(S, 'never', S.t0 + 0.35)
    S.timelapse = dict(t0=tn, t1=S.t1 + 0.1, sweep=75.0, low=3.0, dusk=0.95, race=60.0)
    pg = dict(bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign')
    yrs = ['1924', '1925', '1927', '1931', '1936', '1940', '1947']
    cx, cy, cz = p[0] + 1.5, p[1] - 0.05, p[2]
    T.prop('calpost', T._box((0.14, 0.14, 2.3), off=(0, 0, 1.15)), (110, 84, 56), loc=(cx, cy + 0.1, cz - 0.2), ol=0.008, tex='wood', scale=6)
    T.picture('callast', paint2d.sign('1948', 600, 760, **pg), 0.5, 0.64, loc=(cx, cy - 0.02, cz + 1.7), thick=0.01)
    for i, y in enumerate(yrs):
        pgo = T.picture('calpage', paint2d.sign(y, 600, 760, **pg), 0.5, 0.64, loc=(cx, cy - 0.03 - (len(yrs) - i) * 0.004, cz + 1.7), thick=0.004)
        t = tn + i * 0.28
        T.key(pgo, 'location', t, (cx, pgo.location.y, cz + 1.7))
        T.key(pgo, 'location', t + 0.4, (cx + 0.8, cy - 1.2, cz + 0.6 + (i % 3) * 0.3))
        T.key(pgo, 'rotation_euler', t, (0, 0, 0))
        T.key(pgo, 'rotation_euler', t + 0.4, (0.8, 0.5 * (-1) ** i, 1.2))
    wm = T.Actor('workman', WORKMAN, at=on(x + 0.6, 9.2), h=2.0, face=-1)
    wm.pose(S.t0, 'hold').hold(S.t0, 'wrench').mood(S.t0, 'determined').pose(tn, 'shrug').hold(tn, None).mood(tn, 'deadpan')
    wm.mood(at(S, 'down.', tn + 0.9), 'dizzy').react(at(S, 'down.', tn + 0.9), 'shake')
    cam = T.Cam(lens=26, fstop=3.5)
    cam.key(S.t0, on(cx - 2.0, 5.2, 1.6), on(cx - 0.6, 9.6, 1.5)).key(S.t1, on(cx - 1.4, 6.4, 1.6), on(cx - 0.6, 9.6, 1.7))
    cam.focus(S.t0, (cx, cy, cz + 1.7))


def s_apart(T, S):
    """Years later, it's falling apart. — a grey sky; the grubby letters lean every which way; at "apart" an L keels
    over backward in a cloud of dust."""
    L = sign(T, 'old')
    mount_lee(T, S, kind='grey', houses=10, seed=8, clear=[(lx(L, 0) - 2.0, SIGN_Y - 8.5, 4.0)])
    ta = at(S, 'apart.', S.t0 + 1.4)
    topple(T, L[3][1], ta - 0.25, ang=-1.1)
    dust(T, (lx(L, 3), SIGN_Y + 1.0, lz(L, 3) + 0.6), ta + 0.2, n=7, r=1.2, seed=5)
    weed(T, S.t0, S.t1, (lx(L, 0) - 6, SIGN_Y - 3.0), (lx(L, 6), SIGN_Y - 4.0), 0.6)
    K.flock((-50, 40, 24), (40, 30, 26), n=5, period=6.0, s=2.0, seed=9, color=(30, 28, 32))
    cam = T.Cam(lens=24, fstop=6)
    cam.key(S.t0, on(lx(L, 0) - 3.0, SIGN_Y - 9.0, 1.6), (lx(L, 4), SIGN_Y, 8.6)).key(S.t1, on(lx(L, 0) - 1.0, SIGN_Y - 8.0, 1.9), (lx(L, 4), SIGN_Y, 9.2))


def s_1949(T, S):
    """In 1949, — a newspaper spins down onto the Chamber of Commerce desk: SIGN TO BE REPAIRED; crash zoom."""
    W.office(T, calendar=None, window='city', seed=5, sign='CHAMBER OF COMMERCE')
    p = T.picture('paper', paint2d.newspaper('THE HOLLYWOOD NEWS', 'SIGN TO BE\nREPAIRED', 'LAND to come down', '1949'),
                  0.7, 0.9, loc=(0.0, 1.45, 1.07), rot=(math.radians(-90), 0, 0), thick=0.004)
    t = at(S, '1949,', S.t0 + 1.1)
    T.key(p, 'location', S.t0, (0.0, 1.45, 2.6))
    T.key(p, 'location', S.t0 + 0.45, (0.0, 1.45, 1.07))
    T.key(p, 'rotation_euler', S.t0, (math.radians(-90), 0, 9.0))
    T.key(p, 'rotation_euler', S.t0 + 0.45, (math.radians(-90), 0, 0.1))
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.0, 0.2, 2.5), (0.0, 1.45, 1.07)).key(t, (0.0, 0.5, 2.3), (0.0, 1.45, 1.07), lens=30)
    cam.key(t + 0.15, (0.0, 0.9, 1.95), (0.0, 1.5, 1.07), lens=46).key(S.t1, (0.0, 0.95, 1.92), (0.0, 1.52, 1.07), lens=48)
    cam.focus(S.t0, (0.0, 1.45, 1.08))


def s_chamber(T, S):
    """…the Hollywood Chamber of Commerce repairs it — two men in suits under their banner; workmen hammer, and the
    leaning letters snap back upright."""
    L = sign(T, 'old')
    mount_lee(T, S, houses=14, seed=8, clear=[(lx(L, 2) - 0.6, 2.6, 3.5)])
    tr = at(S, 'repairs', S.t0 + 1.4)
    for i, (ch, ob) in enumerate(L[:6]):
        r0 = tuple(ob.rotation_euler)
        T.key(ob, 'rotation_euler', tr + i * 0.08, r0)
        T.key(ob, 'rotation_euler', tr + i * 0.08 + 0.2, (0, 0, 0))
    x = lx(L, 2)
    T.picture('chambanner', paint2d.sign('HOLLYWOOD CHAMBER OF COMMERCE', 1800, 300, bg=(30, 50, 90), fg=(250, 236, 190), border=(230, 200, 120)),
              4.2, 0.7, loc=on(x - 2.4, 8.4, 2.4), frame=(60, 46, 34))
    for dx in (-2.0, 2.0):
        T.prop('banpost', T._box((0.1, 0.1, 2.8), off=(0, 0, 1.4)), (110, 84, 56), loc=on(x - 2.4 + dx, 8.45, -0.3), ol=0.006, tex='wood', scale=6)
    c1 = T.Actor('chamber', CHAMBER, at=on(x - 3.4, 7.0), h=2.0, face=1)
    c2 = T.Actor('chamber2', CHAMBER2, at=on(x - 1.6, 6.6), h=2.0, face=-1)
    c1.pose(S.t0, 'present').mood(S.t0, 'proud')
    c2.pose(S.t0, 'fold').mood(S.t0, 'smug').pose(tr, 'point').mood(tr, 'happy')
    for i, dx in enumerate((0.4, 3.8)):
        wk = T.Actor(f'worker{i}', WORKMAN, at=on(lx(L, i * 3 + 1) + dx * 0.2, SIGN_Y - 1.6), h=2.0, face=1 if i else -1)
        wk.pose(S.t0, 'hold').hold(S.t0, 'hammer').mood(S.t0, 'determined')
        for k in range(4):
            wk.react(S.t0 + 0.3 + k * 0.42 + i * 0.2, 'nod')
    cam = T.Cam(lens=20, fstop=6)
    cam.key(S.t0, on(x - 1.0, 1.8, 1.6), (x - 0.5, SIGN_Y, 7.0)).key(S.t1, on(x + 0.4, 3.0, 1.8), (x + 1.0, SIGN_Y, 8.0))
    cam.focus(S.t0, on(x - 2.4, 7.0, 1.5))


def s_remove(T, S):
    """…and removes the word land. — from beside the D: L, A, N, D topple back onto the hill one after another, puffs
    of dust; the camera swings to the HOLLYWOOD that is left."""
    L = sign(T, 'old')
    xe = lx(L, 12)
    mount_lee(T, S, houses=14, seed=8, clear=[(xe + 7.0, 4.0, 3.5), (xe + 3.0, 4.0, 3.5), (xe - 1.0, 3.0, 3.5)])
    for ch, ob in L:
        ob.rotation_euler = (0, 0, 0)
    words = [at(S, 'removes', S.t0 + 0.8), at(S, 'word', S.t0 + 1.5), at(S, 'land.', S.t0 + 2.0) - 0.2, at(S, 'land.', S.t0 + 2.0) + 0.15]
    for k, i in enumerate(range(9, 13)):
        topple(T, L[i][1], words[k], ang=-1.08)
        dust(T, (lx(L, i), SIGN_Y + 1.6, lz(L, i) + 0.9), words[k] + 0.4, n=6, r=1.1, seed=i)
    c = T.Actor('chamber2', CHAMBER2, at=on(lx(L, 12) + 2.4, SIGN_Y - 4.0), h=2.0, face=-1)
    c.pose(S.t0, 'point').mood(S.t0, 'smug').pose(words[3] + 0.4, 'cheer').mood(words[3] + 0.4, 'laugh')
    xe = lx(L, 12)
    cam = T.Cam(lens=20, fstop=8)
    cam.key(S.t0, (xe + 8.0, SIGN_Y - 12.0, 3.4), (lx(L, 9), SIGN_Y, 8.4)).key(words[3] + 0.5, (xe + 4.0, SIGN_Y - 12.0, 4.0), (lx(L, 6), SIGN_Y, 9.0))
    cam.key(S.t1, (xe - 2.0, SIGN_Y - 13.0, 4.4), (lx(L, 3), SIGN_Y, 9.6))
    cam.focus(S.t0, (lx(L, 10), SIGN_Y, 9.0))


def s_70s(T, S):
    """By the 1970s, it's a wreck. — a dead grey hill: an O lies on its face, an L is snapped in half; a tumbleweed
    rolls past a KEEP OUT board; at "wreck" another O keels over."""
    L = sign(T, 'wreck')
    mount_lee(T, S, kind='grey', houses=0, seed=9, clear=[(lx(L, 4) - 1.5, SIGN_Y - 9.5, 3.2)])
    tw = at(S, 'wreck.', S.t0 + 2.0)
    topple(T, L[6][1], tw - 0.2, ang=-1.1)
    dust(T, (lx(L, 6), SIGN_Y + 1.5, lz(L, 6) + 0.8), tw + 0.25, n=6, r=1.1, seed=6)
    x = lx(L, 4)
    b = stake_sign(T, '1970s', on(x - 1.2, SIGN_Y - 7.0), w=1.6, h=0.9, bg=(200, 188, 160), fg=(140, 40, 30), border=(90, 70, 50), yaw=0.15)
    b.rotation_euler = (0.08, 0.1, 0.15)
    weed(T, S.t0, S.t1, (x + 8, SIGN_Y - 6.0), (x - 9, SIGN_Y - 5.0), 0.6)
    K.flock((40, 40, 24), (-40, 30, 26), n=4, period=6.0, s=2.0, seed=11, color=(30, 28, 32))
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, on(x - 1.8, SIGN_Y - 10.5, 1.1), (x - 1.0, SIGN_Y, 6.0)).key(S.t1, on(x - 1.2, SIGN_Y - 8.6, 1.4), (x - 0.4, SIGN_Y, 8.0))
    cam.focus(S.t0, on(x - 1.2, SIGN_Y - 7.0, 1.4)).focus(tw - 0.3, (x, SIGN_Y, 8.0))


def s_stars(T, S):
    """So, celebrities step in. — night, a red carpet, searchlights: a black car pulls up; a star in gold and shades
    and a man in a tuxedo step out and wave; flashbulbs pop."""
    W.day(T, night=True)
    stars(T)
    gr = T.ground(300, (60, 64, 60), (40, 44, 40), tex='ground', scale=0.15, z=-0.02)
    T.wet(gr.data.materials[0], amount=0.7, scale=0.28)  # round 4: it has just rained — the lights shine back out of the puddles
    K.building((0, 9.0, 0), w=14, d=8, h=6.0, wall=(236, 226, 206), trim=(60, 50, 40), roof=(80, 70, 60), windows=4, walls='plain', signs=0, glow=True, seed=3)
    # 1978 Hollywood at night behind the gala: lit office blocks, neon, a tower or two with blinking red lights
    W.V.skyline(center=(0, -6), arc=(-55, 55), radius=(34, 190), era='1970s', seed=7, tall=0.7, name='nightcity')
    T.picture('galasign', paint2d.sign('SAVE THE SIGN GALA', 1600, 260, bg=(20, 20, 26), fg=(246, 210, 110), border=(246, 210, 110)), 4.6, 0.75,
              loc=(0, 4.9, 4.2), emit=0.6)
    T.prop('carpet', T._box((2.4, 14, 0.03), off=(0, 0, 0.015)), (176, 24, 30), loc=(0, -2.0, 0), ol=0.0, rough=0.9)
    for y in range(-8, 5, 2):
        for sx in (-1, 1):
            T.prop('stanchion', T._cyl(0.04, 1.0, 10, off=(0, 0, 0.5)), (214, 176, 80), loc=(sx * 1.5, y, 0), ol=0.004, rough=0.3)
            T.prop('rope', T._cyl(0.03, 2.0, 8, axis='Y', off=(0, 1.0, 0.86)), (150, 20, 26), loc=(sx * 1.5, y, 0), ol=0.003)
    for i, x in enumerate((-9, 9)):
        searchlight(T, S, (x, 12.0, 0), phase=i * 2.0, length=80)
    car = K.sedan((2.8, -4.0, 0), color=(18, 18, 22), kind='sedan', yaw=math.pi)
    K.drive(car, S.t0, S.t0 + 0.6, (2.8, -9.0, 0), (2.8, -4.0, 0), kind='BEZIER')
    tt = at(S, 'step', S.t0 + 1.0)
    g = T.Actor('glam', GLAM, at=(0.4, -4.4, 0.03), h=2.0, face=-1)
    m = T.Actor('tux', TUX, at=(-0.6, -3.6, 0.03), h=2.0, face=1)
    g.pose(S.t0, 'wave').mood(S.t0, 'smug').react(tt, 'pop').pose(tt, 'cheer').mood(tt, 'laugh')
    m.pose(S.t0, 'wave').mood(S.t0, 'happy').react(tt + 0.1, 'pop')
    spots = []
    for i, (x, y) in enumerate(((-3.2, -7.0), (-3.0, -4.6), (-3.4, -2.2), (3.4, -1.0))):
        p = T.Actor(f'photog{i}', PHOTOG, at=(x, y, 0), h=1.9, face=1 if x < 0 else -1)
        p.pose(S.t0, 'hold').hold(S.t0, 'presscam').mood(S.t0, 'determined')
        spots.append((x + (0.5 if x < 0 else -0.5), y - 0.2, 2.05))
    flashes(T, spots, S.t0 + 0.2, S.t1)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.6, -12.0, 1.0), (0, -3.0, 1.6)).key(S.t1, (-0.4, -9.0, 1.3), (0, -3.6, 1.9))
    cam.focus(S.t0, (0.0, -4.0, 1.6))


def s_donor(T, S):
    """Each donor pays for one letter. — at the foot of the broken sign, a donor stands before each letter with a
    giant check; the camera trucks down the line."""
    L = sign(T, 'wreck')
    for o in L[1][1].children_recursive:  # the fallen O's poles would point straight at this low camera
        if o.name.split('.')[0] in ('spole', 'sbrace'):
            o.hide_render = True
    mount_lee(T, S, houses=0, seed=9, clear=[(lx(L, k) - 1.0, SIGN_Y - 6.0, 3.2) for k in range(5)])
    ds = []
    for i in range(5):
        x = lx(L, i)
        d = T.Actor(f'donor{i}', DONORS[i], at=on(x, SIGN_Y - 2.6), h=2.0, face=-1 if i % 2 else 1)
        d.pose(S.t0, 'hold').hold(S.t0, 'pledge').mood(S.t0, 'proud')
        ds.append(d)
    tl = at(S, 'letter.', S.t0 + 1.5)
    for i, d in enumerate(ds):
        d.react(tl + i * 0.08, 'jump').mood(tl + i * 0.08, 'happy')
    b = stake_sign(T, '$27,700 A LETTER', on(lx(L, 5) + 0.6, SIGN_Y - 3.2), w=2.6, h=0.8, bg=(250, 240, 200), fg=(40, 110, 60), border=(60, 50, 40))
    pop_in(T, b, at(S, 'pays', S.t0 + 0.5))
    # truck along the line at the donors' eye level: each donor, check up, with the broken letter towering behind
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, on(lx(L, 0) - 1.4, SIGN_Y - 6.4, 1.45), on(lx(L, 0) + 0.6, SIGN_Y - 2.6, 1.6))
    cam.key(S.t1, on(lx(L, 4) - 0.8, SIGN_Y - 6.4, 1.6), on(lx(L, 4) + 1.0, SIGN_Y - 2.6, 1.7), kind='LINEAR')
    cam.focus(S.t0, on(lx(L, 0), SIGN_Y - 2.6, 1.5)).focus(S.t1, on(lx(L, 4), SIGN_Y - 2.6, 1.5))


def s_rock(T, S):
    """Rock star Alice Cooper pays for an O. — a rock star in shades and black leather struts in with his guitar; at
    "O" he throws his arms up in front of the giant O; the camera cranes up the letter."""
    L = sign(T, 'wreck')
    x = lx(L, 7)
    mount_lee(T, S, houses=0, seed=9, clear=[(x - 0.6, SIGN_Y - 4.2, 2.6)])  # no bush between him and the camera
    r = T.Actor('rock', ROCK, at=on(x, SIGN_Y - 2.4), h=2.0, face=-1)
    to = at(S, 'O.', S.t0 + 2.2)
    r.pose(S.t0, 'hold').hold(S.t0, 'guitar').mood(S.t0, 'smug').react(at(S, 'star', S.t0 + 0.2), 'pop')
    r.pose(to, 'raise').hold(to, None).mood(to, 'love').react(to, 'jump')
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, on(x - 1.2, SIGN_Y - 6.2, 1.5), on(x, SIGN_Y - 2.4, 1.6)).key(to - 0.1, on(x - 1.0, SIGN_Y - 6.8, 1.7), on(x, SIGN_Y - 2.4, 1.9))
    cam.key(S.t1, on(x - 0.6, SIGN_Y - 9.0, 1.6), (x, SIGN_Y, lz(L, 7) + 4.0), lens=22)
    cam.focus(S.t0, on(x, SIGN_Y - 2.4, 1.6)).focus(S.t1, on(x, SIGN_Y - 2.4, 1.8))


def s_1978(T, S):
    """In 1978, — a calendar on a post in front of the wreck: the 1977 page rips off; crash zoom on 1978."""
    mount_lee(T, S, houses=0, seed=9)
    L = sign(T, 'wreck')
    x = lx(L, 4)
    tt = at(S, '1978,', S.t0 + 0.14)
    p = calendar_post(T, on(x - 0.6, SIGN_Y - 9.0), '1977', '1978', tt - 0.02, sub_old='DECEMBER', sub_new='AUGUST')
    cam = T.Cam(lens=30, fstop=2.2)
    cam.key(S.t0, (p[0] - 0.4, p[1] - 2.4, p[2] + 0.1), p).key(tt + 0.1, (p[0] - 0.3, p[1] - 1.9, p[2] + 0.05), p, lens=36)
    cam.key(tt + 0.26, (p[0] - 0.2, p[1] - 1.4, p[2]), p, lens=52).key(S.t1, (p[0] - 0.2, p[1] - 1.35, p[2]), p, lens=56)
    cam.focus(S.t0, p)


def s_new(T, S):
    """…a brand new sign goes up. — dusk; searchlights cross; the new steel letters rise out of the hill one by one
    while the crowd below cheers."""
    mount_lee(T, S, kind='dusk', houses=0, seed=10)
    L = sign(T, 'new78')
    t0 = at(S, 'brand', S.t0 + 0.12)
    tu = at(S, 'up.', S.t0 + 1.7)
    step = max(0.08, (tu - t0) / 9)
    for i, (ch, ob) in enumerate(L[:9]):
        z = ob.location.z
        t = t0 + i * step
        T.key(ob, 'location', S.t0, (ob.location.x, ob.location.y, z - LH - 0.5), 'CONSTANT')
        T.key(ob, 'location', t, (ob.location.x, ob.location.y, z - LH - 0.5))
        T.key(ob, 'location', t + 0.32, (ob.location.x, ob.location.y, z + 0.3))
        T.key(ob, 'location', t + 0.45, (ob.location.x, ob.location.y, z))
    for i, x in enumerate((-12.0, 0.0, 12.0)):
        searchlight(T, S, (x, 6.0, hz(x, 6.0)), phase=i * 1.7, length=90, lean=0.15)
    for i, x in enumerate((-3.2, -1.6, 0.0, 1.6, 3.2)):
        c = T.Actor(f'fan{i}', DONORS[i], at=(x, -5.5 + (i % 2) * 0.6, 0), h=2.0, back=True)
        c.pose(S.t0, 'idle').mood(S.t0, 'awe').pose(tu - 0.1 + i * 0.05, 'cheer').react(tu + i * 0.06, 'jump')
    cam = T.Cam(lens=18, fstop=8)
    cam.key(S.t0, (0.0, -12.0, 1.6), (0.0, SIGN_Y, 8.0)).key(S.t1, (0.0, -10.5, 2.6), (0.0, SIGN_Y, 9.6))


def s_ad(T, S):
    """A real estate ad that — back to 1923 in warm evening light: the developer beams beside his LOTS FOR SALE
    board under the fresh HOLLYWOODLAND letters."""
    L = sign(T, 'new23')
    x = lx(L, 10)
    mount_lee(T, S, kind='dusk', houses=10, seed=4, clear=[(x + 0.5, 5.4, 2.2), (x - 0.4, 7.4, 2.4)])
    stake_sign(T, 'LOTS FOR SALE', on(x - 1.2, 9.4), w=1.7, h=0.8, bg=(250, 240, 210), fg=(40, 90, 60))
    d = T.Actor('dev', DEV, at=on(x, 8.4), h=2.0, face=-1)
    d.pose(S.t0, 'present').mood(S.t0, 'smug').react(at(S, 'ad', S.t0 + 0.7), 'nod')
    # low and close: the developer and his board in front, the fresh letters towering over them
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, on(x + 0.6, 5.2, 0.9), (x - 0.6, 15.6, 7.0), roll=4).key(S.t1, on(x + 0.4, 5.7, 1.0), (x - 0.6, 15.6, 7.3), roll=0)
    cam.focus(S.t0, on(x, 8.4, 1.6))


def s_symbol(T, S):
    """…became the symbol of the movies. — at dusk below the hill: a movie camera grinds on its tripod, a director
    with a megaphone, a star posing; the camera cranes up past them to the shining sign; searchlights cross."""
    mount_lee(T, S, kind='dusk', houses=0, seed=10)
    L = sign(T, 'new78')
    for i in range(0, 9, 2):
        T.lamp((lx(L, i), SIGN_Y - 5.0, lz(L, i) + 3.0), 1500, (255, 236, 200), 2.0)
    for i, x in enumerate((-14.0, 13.0)):
        searchlight(T, S, (x, 2.0, 0.0), phase=i * 2.3, length=90, lean=0.18)
    movie_camera(T, (0.6, -6.0, 0), yaw=math.radians(-12), t0=S.t0, t1=S.t1)
    dr = T.Actor('director', DIRECTOR, at=(-0.9, -5.6, 0), h=2.0, face=1)
    ts = at(S, 'symbol', S.t0 + 0.7)
    dr.pose(S.t0, 'hold').hold(S.t0, 'megaphone').mood(S.t0, 'shout').react(S.t0 + 0.3, 'pop').mood(ts, 'starstruck')
    st = T.Actor('star', GLAM, at=(1.8, -1.6, 0), h=2.0, face=-1)
    st.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(ts, 'wave').mood(ts, 'laugh')
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (1.4, -8.6, 2.0), (0.6, -5.0, 1.8)).key(ts, (1.2, -10.5, 2.6), (0.4, 4.0, 4.0))
    cam.key(S.t1, (0.8, -13.0, 3.6), (0.0, SIGN_Y, 9.4), lens=22)
    cam.focus(S.t0, (0.6, -6.0, 2.0)).focus(ts + 0.2, (0.0, SIGN_Y, 9.0))


def s_end(T, S):
    """Every legend has a beginning. — daylight again: the camera glides down the hillside along the white letters and
    settles on the low angle the story started with."""
    mount_lee(T, S)
    sign(T, 'new78')
    birds(T)
    cam = T.Cam(lens=LOOP_LENS, fstop=8)
    cam.key(S.t0, (-20.0, 4.0, 9.0), (2.0, SIGN_Y, 10.0), roll=4).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, roll=0)
    cam.focus(S.t0, (-12.0, SIGN_Y, 9.0))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 1.9, 'type': 'boing', 'gain': 0.4}, {'t': 0.1, 'type': 'gust', 'gain': 0.2}]),
    shot(2.20, s_temp, trans='cut', sfx=[{'t': 2.9, 'type': 'knock', 'gain': 0.45}, {'t': 3.1, 'type': 'thud', 'gain': 0.3}]),
    shot(4.40, s_1923, trans='whip', sfx=[{'t': 4.45, 'type': 'whoosh', 'gain': 0.3}, {'t': 5.4, 'type': 'rip', 'gain': 0.45}]),
    shot(6.90, s_la, trans='cut', sfx=[{'t': 7.0, 'type': 'honk', 'gain': 0.2}, {'t': 7.6, 'type': 'birds', 'gain': 0.15}]),
    shot(9.08, s_dev, trans='whip', sfx=[{'t': 9.1, 'type': 'whoosh', 'gain': 0.3}, {'t': 10.8, 'type': 'pop', 'gain': 0.3}]),
    shot(11.66, s_land, trans='cut', sfx=[{'t': 12.0, 'type': 'honk', 'gain': 0.25}, {'t': 12.7, 'type': 'chime', 'gain': 0.3}]),
    shot(14.52, s_attn, trans='cut', sfx=[{'t': 14.8, 'type': 'ding', 'gain': 0.45}]),
    shot(15.58, s_up, trans='whip', sfx=[{'t': 15.7, 'type': 'riser', 'gain': 0.25}, {'t': 16.1, 'type': 'thud', 'gain': 0.4},
                                         {'t': 16.6, 'type': 'thud', 'gain': 0.35}, {'t': 17.1, 'type': 'thud', 'gain': 0.35}, {'t': 17.6, 'type': 'thud', 'gain': 0.35}]),
    shot(18.60, s_huge, trans='cut', sfx=[{'t': 18.8, 'type': 'paper', 'gain': 0.25}, {'t': 19.5, 'type': 'pop', 'gain': 0.3}]),
    shot(20.42, s_night, trans='dissolve', sfx=[{'t': 20.5, 'type': 'crickets', 'gain': 0.3}, {'t': 20.55, 'type': 'click', 'gain': 0.4},
                                                {'t': 20.9, 'type': 'click', 'gain': 0.35}, {'t': 21.3, 'type': 'shimmer', 'gain': 0.35}]),
    shot(22.14, s_never, trans='cut', sfx=[{'t': 22.5, 'type': 'page', 'gain': 0.4}, {'t': 22.8, 'type': 'page', 'gain': 0.35},
                                           {'t': 23.1, 'type': 'page', 'gain': 0.35}, {'t': 23.4, 'type': 'page', 'gain': 0.35}, {'t': 23.6, 'type': 'boing', 'gain': 0.3}]),
    shot(24.70, s_apart, trans='whip', sfx=[{'t': 24.8, 'type': 'gust', 'gain': 0.35}, {'t': 26.0, 'type': 'crack', 'gain': 0.4},
                                            {'t': 26.3, 'type': 'thud', 'gain': 0.45}]),
    shot(26.58, s_1949, trans='smash', sfx=[{'t': 26.6, 'type': 'paper', 'gain': 0.4}, {'t': 27.05, 'type': 'slam', 'gain': 0.4},
                                            {'t': 27.7, 'type': 'zoom', 'gain': 0.3}]),
    shot(29.12, s_chamber, trans='whip', sfx=[{'t': 29.4, 'type': 'knock', 'gain': 0.35}, {'t': 29.8, 'type': 'knock', 'gain': 0.35},
                                              {'t': 30.2, 'type': 'clank', 'gain': 0.3}, {'t': 30.6, 'type': 'pop', 'gain': 0.3}]),
    shot(31.26, s_remove, trans='cut', sfx=[{'t': 32.4, 'type': 'thud', 'gain': 0.45}, {'t': 32.9, 'type': 'thud', 'gain': 0.45},
                                            {'t': 33.3, 'type': 'thud', 'gain': 0.45}, {'t': 33.7, 'type': 'thud', 'gain': 0.5}, {'t': 33.9, 'type': 'cheer', 'gain': 0.25}]),
    shot(34.98, s_70s, trans='whip', sfx=[{'t': 35.0, 'type': 'gust', 'gain': 0.4}, {'t': 36.9, 'type': 'crack', 'gain': 0.4},
                                          {'t': 37.2, 'type': 'thud', 'gain': 0.45}]),
    shot(38.02, s_stars, trans='smash', sfx=[{'t': 38.05, 'type': 'shutter', 'gain': 0.4}, {'t': 38.5, 'type': 'shutter', 'gain': 0.35},
                                             {'t': 39.0, 'type': 'cheer', 'gain': 0.3}, {'t': 39.5, 'type': 'shutter', 'gain': 0.35}]),
    shot(40.38, s_donor, trans='whip', sfx=[{'t': 40.9, 'type': 'coins', 'gain': 0.4}, {'t': 42.0, 'type': 'cheer', 'gain': 0.3}]),
    shot(43.28, s_rock, trans='cut', sfx=[{'t': 43.3, 'type': 'braam', 'gain': 0.3}, {'t': 45.45, 'type': 'cheer', 'gain': 0.35},
                                          {'t': 45.5, 'type': 'sparkle', 'gain': 0.3}]),
    shot(46.58, s_1978, trans='smash', sfx=[{'t': 46.65, 'type': 'rip', 'gain': 0.45}]),
    shot(47.98, s_new, trans='whip', sfx=[{'t': 48.0, 'type': 'riser', 'gain': 0.3}, {'t': 48.6, 'type': 'slideup', 'gain': 0.3},
                                          {'t': 49.6, 'type': 'applause', 'gain': 0.4}]),
    shot(50.54, s_ad, trans='dissolve', sfx=[{'t': 50.6, 'type': 'tape', 'gain': 0.25}]),
    shot(52.26, s_symbol, trans='whip', sfx=[{'t': 52.3, 'type': 'clack', 'gain': 0.45}, {'t': 53.0, 'type': 'riser', 'gain': 0.25},
                                             {'t': 54.0, 'type': 'shimmer', 'gain': 0.3}]),
    shot(55.92, s_end, trans='dissolve', sfx=[{'t': 57.9, 'type': 'gust', 'gain': 0.2}]),
]
