"""How the Nike Swoosh Started — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips
camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s. A plain white
running shoe on a pedestal in a dark showroom, the curved stroke painting itself on and a $35 price tag swinging from
the laces; a 1970s register ringing up $35.00; the gold 1971 crashing onto a rain-wet Portland street; a drone down the
Willamette between the bridges to a rooftop sign (Mount Hood behind); the accounting class; the campus sign word by
word; the shoe with a blank side and a dashed LOGO?; the clock whirling; a $2-an-hour notice on the art-school board;
the student at her drafting table; sketch after sketch dropping; the wall of sketches and the one that moves; a marker
drawing the stroke; the shrug; a plant whose leaves are strokes growing on his desk; the typewriter and the $35
invoice; a line of presses stamping the stroke on the shoes; the old sign falling and plain letters rising over the
shop; runners on a stadium track; shoes orbiting the planet; the gold 1983; the surprise party; the gold ring with a
diamond; the share certificate and an arrow shooting up; the $35 sketch framed in a museum; a night city of billboards;
the stroke as a monument at sunrise; the designer at her table at night; the last shot lands on the first frame
(loop): the stroke un-draws itself on "beginning." → "The Nike swoosh…".

Same voice-over and word timings as ../nike-swoosh-vox. Facts (as checked there): in 1971 Phil Knight taught
accounting at Portland State University; his shoe company (then Blue Ribbon Sports) needed a logo for its new line;
he hired graphic design student Carolyn Davidson at $2 an hour; he said "I don't love it, but maybe it will grow on
me"; her bill came to 17.5 hours, $35; the company became Nike; in 1983 he gave her a gold swoosh ring with a diamond
and Nike shares. The real people stay generic figures with no name cards; no logos (the stroke is a plain curved
stroke, the letters over the shop are plain block letters).
"""
import math
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh  # noqa: F401
from mathutils import Vector  # noqa: F401

import paint2d
import scene3d as W
from render import shot

META = dict(
    title='How the Nike Swoosh Started', slug='nike-swoosh-25d',
    duration=58.5, voice='../nike-swoosh-vox/voice.mp3', words='../nike-swoosh-vox/words.json',
    music={'kit': 'toon', 'bpm': 116, 'root': 'D', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 4.05, 'mood': 'groove'}, {'from': 4.05, 'to': 11.15, 'mood': 'drive'},
                        {'from': 11.15, 'to': 14.4, 'mood': 'tense'}, {'from': 14.4, 'to': 26.25, 'mood': 'groove'},
                        {'from': 26.25, 'to': 27.7, 'mood': 'sad'}, {'from': 27.7, 'to': 32.9, 'mood': 'groove'},
                        {'from': 32.9, 'to': 40.7, 'mood': 'drive'}, {'from': 40.7, 'to': 47.55, 'mood': 'triumph'},
                        {'from': 47.55, 'to': 53.4, 'mood': 'drive'}, {'from': 53.4, 'to': 56.3, 'mood': 'triumph'},
                        {'from': 56.3, 'to': 58.5, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options) ----
KNIGHT = dict(outfit='suit', coat='#2f3f5a', shirt='#f4efe4', tie='#8a2a2a', hair='side', hairColor='#6a4a2a', skin='white')
KNIGHT83 = dict(KNIGHT, coat='#3a3a40', tie='#c4371f', glasses='square')
CAROLYN = dict(outfit='dress', coat='#3d8458', hair='long', hairColor='#6b4a32', skin='white')
CAROLYN83 = dict(CAROLYN, coat='#b0466a')


def FOLK(i=0):
    """1970s students and passers-by."""
    return [dict(outfit='tee', coat='#c4371f', hair='long', hairColor='#3a2a1a', skin='white'),
            dict(outfit='jacket', coat='#8a5a2a', hair='messy', hairColor='#6a4a2a', beard='short', skin='white'),
            dict(outfit='dress', coat='#e8a33a', hair='long', hairColor='#c8a060', skin='white'),
            dict(outfit='vest', coat='#5a6a3a', shirt='#f4efe4', hair='wild', hairColor='#1b1612', skin='brown'),
            dict(outfit='tee', coat='#3f6ab8', hair='ponytail', hairColor='#8a4a1a', skin='tan'),
            dict(outfit='jacket', coat='#4a4a52', hair='side', hairColor='#2a1c14', mustache='thick', skin='white'),
            dict(outfit='dress', coat='#7a3a6a', hair='bun', hairColor='#3a2a1a', skin='light'),
            dict(outfit='tee', coat='#2a8a6a', hair='short', hairColor='#1b1612', skin='brown')][i % 8]


def RUNNER(i=0):
    return [dict(outfit='tee', coat='#f2c94c', hair='short', hairColor='#1b1612', skin='brown'),
            dict(outfit='tee', coat='#3f6ab8', hair='ponytail', hairColor='#8a4a1a', skin='white'),
            dict(outfit='tee', coat='#c4371f', hair='short', hairColor='#3a2a1a', skin='tan'),
            dict(outfit='tee', coat='#2a8a6a', hair='bun', hairColor='#1b1612', skin='brown')][i % 4]


RED = (214, 38, 30)
GOLD = (240, 186, 50)
INK = (27, 22, 18)
PAPER = (246, 242, 230)
WHITE = (246, 244, 238)
SHOE_AT, SHOE_S = (-0.02, 0.0, 0.593), 0.85  # the hero shoe on its pedestal (toe toward +X, its stroke side facing -Y)
LOOP_EYE, LOOP_AT, LOOP_LENS = (-0.95, -2.3, 1.2), (0.0, 0.0, 0.8), 30


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def pop_in(T, ob, t, s=(1, 1, 1), dur=0.22):
    T.key(ob, 'scale', t - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(ob, 'scale', t + dur * 0.7, tuple(v * 1.15 for v in s))
    T.key(ob, 'scale', t + dur, s)


def pop_out(T, ob, t, s=(1, 1, 1), dur=0.2):
    T.key(ob, 'scale', t, s)
    T.key(ob, 'scale', t + dur * 0.4, tuple(v * 1.18 for v in s))
    T.key(ob, 'scale', t + dur, (0.001, 0.001, 0.001))


def show(T, ob, t0, t1=None, s=(1, 1, 1)):
    """Hidden (scale 0) until t0, shown until t1 (whole frames: keys only at the switches)."""
    if t0 > -0.5:
        T.keyf(ob, 'scale', T.F(t0) - 1, (0.001, 0.001, 0.001))
    T.keyf(ob, 'scale', T.F(t0), s)
    if t1 is not None:
        T.keyf(ob, 'scale', T.F(t1) - 1, s)
        T.keyf(ob, 'scale', T.F(t1), (0.001, 0.001, 0.001))


def bounce(T, ob, t, s=1.0):
    T.key(ob, 'scale', t - 0.01, (s, s, s))
    T.key(ob, 'scale', t + 0.08, (s * 1.08, s * 1.08, s * 0.84))
    T.key(ob, 'scale', t + 0.2, (s * 0.97, s * 0.97, s * 1.07))
    T.key(ob, 'scale', t + 0.32, (s, s, s))


def drop(T, ob, t, loc, h=1.0, fall=0.25):
    """ob appears above loc at t - fall and lands on it at t (with a squash)."""
    show(T, ob, t - fall)
    T.key(ob, 'location', t - fall, (loc[0], loc[1], loc[2] + h))
    T.key(ob, 'location', t, loc)
    bounce(T, ob, t)


def gilded(T, text, loc, h=2.0, depth=0.32, name='gold', yaw=0.0, color=GOLD, glow=0.0):
    """Big gilded block letters standing at loc; returns (base empty, [(char, letter)…])."""
    L = W.letters3d(T, text, loc, h=h, depth=depth, color=color, name=name, ol=0.02, yaw=yaw)
    gold = T.flat(name + 'gold', color, glow) if glow else T.paint(name + 'gold', color, rough=0.22, spec=0.85)
    for _, ob in L:
        ob.data.materials[0] = gold
    return L[0][1].parent, L


def crash_year(T, text, loc, t, h=1.2, color=GOLD, glow=0.0, name='year', yaw=0.0):
    """A gold year that falls out of the sky and lands at loc on t."""
    base, L = gilded(T, text, loc, h=h, depth=h * 0.18, name=name, color=color, glow=glow, yaw=yaw)
    T.key(base, 'location', t - 0.25, (loc[0], loc[1], loc[2] + 7.0))
    T.key(base, 'location', t, loc)
    bounce(T, base, t)
    return base


def poof(T, t, loc, n=12, r=0.9, seed=5, name='poof', color=(250, 248, 244), lift=0.4, zs=0.8):
    """A cartoon puff that bursts and fades at t."""
    rnd = random.Random(seed)
    m = T.paint(name + 'm', color, rough=1.0)
    for k in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        e = rnd.uniform(-0.6, 1.0)
        d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e) * 0.5, math.sin(e) * zs + lift))
        p = T.mesh(name, T._sphere(1.0), m, loc=loc)
        T.key(p, 'location', t - 0.02, loc)
        T.key(p, 'location', t + 0.35, tuple(Vector(loc) + d * r))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        s = rnd.uniform(0.22, 0.38) * r / 0.9
        T.key(p, 'scale', t + 0.18, (s, s, s))
        T.key(p, 'scale', t + 0.7, (0.001,) * 3)


def sparkles(T, t, loc, n=14, r=0.8, seed=3, name='spark', color=(255, 236, 160), size=0.025):
    rnd = random.Random(seed)
    m = T.flat(name + 'm', color, 6.0)
    for k in range(n):
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-0.4, 0.2), rnd.uniform(-0.4, 1))).normalized() * rnd.uniform(0.4, 1.0) * r
        p = T.mesh(name, T._sphere(size), m, loc=loc)
        T.key(p, 'location', t, loc)
        T.key(p, 'location', t + 0.5, tuple(Vector(loc) + d))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        T.key(p, 'scale', t + 0.05, (1, 1, 1))
        T.key(p, 'scale', t + 0.55, (0.001,) * 3)


def confetti(T, t, loc, n=40, r=2.0, seed=4, name='confetti'):
    """Paper confetti bursting up from loc at t and fluttering down."""
    rnd = random.Random(seed)
    cols = ((214, 38, 30), (244, 196, 36), (63, 143, 216), (60, 170, 90), (240, 120, 180), (250, 250, 246))
    mats = [T.paint(name + str(i), c, rough=0.6) for i, c in enumerate(cols)]
    for k in range(n):
        p = T.mesh(name, T._box((0.05, 0.005, 0.03)), mats[k % len(mats)], loc=loc, smooth=False)
        a = rnd.uniform(0, 2 * math.pi)
        top = Vector((loc[0] + math.cos(a) * rnd.uniform(0.2, r), loc[1] + math.sin(a) * rnd.uniform(0.1, r * 0.6),
                      loc[2] + rnd.uniform(0.8, 1.8)))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        T.key(p, 'scale', t + 0.03, (1, 1, 1))
        T.key(p, 'location', t, loc)
        T.key(p, 'location', t + 0.45, tuple(top))
        T.key(p, 'location', t + 2.6, (top.x + rnd.uniform(-0.4, 0.4), top.y, max(0.02, top.z - rnd.uniform(1.6, 2.6))))
        T.key(p, 'rotation_euler', t, (0, 0, 0))
        T.key(p, 'rotation_euler', t + 2.6, (rnd.uniform(-9, 9), rnd.uniform(-9, 9), rnd.uniform(-9, 9)))


# ------------------------------------------------------------------ the stroke (a plain curved stroke, not a logo file)

def _bez(p0, p1, p2, p3, t):
    u = 1 - t
    return tuple(u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d for a, b, c, d in zip(p0, p1, p2, p3))


def stroke_outline(n=36):
    """The curved stroke at unit half-length: (outer, inner) points (x, z), both running left → right; the thick belly
    sits low on the left, the thin tail flicks up to the right."""
    o = [_bez((-1, 0.05), (-0.9, -0.55), (-0.2, -0.45), (1, 0.45), i / n) for i in range(n + 1)]
    inn = [_bez((1, 0.45), (-0.1, -0.18), (-0.75, -0.32), (-1, 0.05), 1 - i / n) for i in range(n + 1)]
    return o, inn


def stroke_poly(cx, cy, w, sz=1.0, n=40):
    """The stroke as an image polygon (y down) centred on (cx, cy), half-length w pixels."""
    o, inn = stroke_outline(n)
    return [(cx + x * w, cy - z * w * sz) for x, z in o] + [(cx + x * w, cy - z * w * sz) for x, z in reversed(inn)]


def _stroke_build(o, inn, i0, i1, w, sz, depth, off=(0, 0, 0), wrap=None):
    """wrap(x, z) → y: lay the stroke onto a curved surface (its front face `depth` in front of it, toward -Y)."""
    def v(bm, x, z, front):
        X, Z = off[0] + x * w, off[2] + z * w * sz
        if wrap is None:
            return bm.verts.new((X, off[1] + (-depth / 2 if front else depth / 2), Z))
        return bm.verts.new((X, wrap(X, Z) + (-depth if front else 0.004), Z))

    def build(bm):
        rows = []
        for i in range(i0, i1 + 1):
            (ox, oz), (ix, iz) = o[i], inn[i]
            if i in (0, len(o) - 1):  # the two tips: a hair apart, so no face folds to nothing
                ix, iz = ix + (0.004 if i == 0 else -0.004), iz + 0.006
            rows.append([v(bm, ox, oz, True), v(bm, ix, iz, True), v(bm, ix, iz, False), v(bm, ox, oz, False)])
        for a, b in zip(rows, rows[1:]):
            for k in range(4):
                k2 = (k + 1) % 4
                bm.faces.new((a[k], a[k2], b[k2], b[k]))
        bm.faces.new(list(reversed(rows[0])))
        bm.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return build


def stroke(T, loc, w=1.0, color=RED, parent=None, name='stroke', rot=(0, 0, 0), t_draw=None, dur=0.4, sz=1.0, depth=0.04,
           segs=12, t_undraw=None, undur=0.4, ol=0.01, mat=None, glow=0.0, wrap=None):
    """The curved stroke standing in the XZ plane (its face toward -Y), w = half its length. Built from `segs` pieces
    left → right: t_draw paints it on over `dur` seconds (None: there from the start); t_undraw takes it off right → left
    over `undur`. Returns (root, pieces)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = (0, 0, 0) if wrap else loc
    root.rotation_euler = rot
    step = 3
    o, inn = stroke_outline(segs * step)
    m = mat or (T.flat(name + 'm', color, glow) if glow else T.paint(name + 'm', color, rough=0.35, spec=0.5))
    parts = []
    for k in range(segs):
        p = T.mesh(name + 'seg', _stroke_build(o, inn, k * step, k * step + step, w, sz, depth, off=loc if wrap else (0, 0, 0), wrap=wrap), m,
                   parent=root, smooth=False)
        if ol:
            T.outline(p, ol)
        parts.append(p)
        t1 = None if t_undraw is None else t_undraw + undur * (segs - 1 - k) / segs
        if t_draw is not None:
            show(T, p, t_draw + dur * k / segs, t1)
        elif t1 is not None:
            show(T, p, -1.0, t1)
    return root, parts


# ------------------------------------------------------------------ the shoe

# a plain 1970s running shoe, built as lofted cross-sections along X (heel -0.5 → toe +0.5, length 1) and smoothed:
# the upper's half-width W, the height H of its top line and the line b where it meets the sole, station by station
UP_X = (-0.52, -0.5, -0.44, -0.34, -0.22, -0.1, 0.02, 0.14, 0.26, 0.36, 0.44, 0.49, 0.515)
UP_W = (0.07, 0.115, 0.135, 0.14, 0.135, 0.13, 0.14, 0.155, 0.155, 0.145, 0.12, 0.08, 0.03)
UP_H = (0.30, 0.34, 0.37, 0.355, 0.35, 0.37, 0.36, 0.31, 0.265, 0.225, 0.195, 0.17, 0.15)
UP_B = (0.14, 0.14, 0.14, 0.135, 0.125, 0.115, 0.11, 0.105, 0.1, 0.1, 0.1, 0.1, 0.1)
SO_X = (-0.545, -0.525, -0.46, -0.3, -0.1, 0.1, 0.3, 0.42, 0.5, 0.535)
SO_W = (0.06, 0.12, 0.148, 0.152, 0.142, 0.172, 0.17, 0.152, 0.1, 0.03)
SO_T = (0.155, 0.165, 0.168, 0.16, 0.145, 0.13, 0.125, 0.125, 0.125, 0.125)
P_SIDE, Q_TOP = 0.5, 0.8


def _lerp_tab(xs, vs, x):
    if x <= xs[0]:
        return vs[0]
    for i in range(1, len(xs)):
        if x <= xs[i]:
            return vs[i - 1] + (vs[i] - vs[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1])
    return vs[-1]


def _spring(x):
    """The toe turns up off the ground."""
    return 0.035 * max(0.0, (x - 0.3) / 0.235) ** 2


def _arch(W, H, b, n=14):
    """The upper's cross-section: an arch from +y over the top to -y, closed along its bottom (inside the sole)."""
    pts = []
    for j in range(n + 1):
        th = math.pi * j / n
        c, s_ = math.cos(th), math.sin(th)
        pts.append((W * math.copysign(abs(c) ** P_SIDE, c), b + (H - b) * abs(s_) ** Q_TOP))
    return pts + [(-W * 0.7, b - 0.03), (W * 0.7, b - 0.03)]


def _slab(W, z0, z1, n=16, k=0.3):
    """A rounded-rectangle cross-section (the soles)."""
    zc, hh = (z0 + z1) / 2, (z1 - z0) / 2
    return [(W * math.copysign(abs(math.cos(2 * math.pi * j / n)) ** k, math.cos(2 * math.pi * j / n)),
             zc + hh * math.copysign(abs(math.sin(2 * math.pi * j / n)) ** k, math.sin(2 * math.pi * j / n))) for j in range(n)]


def _loft(xs, ring):
    """Rings ring(x) → [(y, z)] at each x, joined by quads, both ends capped."""
    def build(bm):
        rows = [[bm.verts.new((x, y, z + _spring(x))) for y, z in ring(x)] for x in xs]
        n = len(rows[0])
        for a, b in zip(rows, rows[1:]):
            for k in range(n):
                bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
        bm.faces.new(list(reversed(rows[0])))
        bm.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return build


def _smooth(T, ob, ol, levels=2):
    """A subdivision surface on ob, and the same on its cartoon outline (before the outline swells it)."""
    m = ob.modifiers.new('sub', 'SUBSURF')
    m.levels = m.render_levels = levels
    for p in ob.data.polygons:
        p.use_smooth = True
    if ol:
        d = T.outline(ob, ol)
        d.modifiers.remove(d.modifiers[0])
        m2 = d.modifiers.new('sub', 'SUBSURF')
        m2.levels = m2.render_levels = levels
        dm = d.modifiers.new('ol', 'DISPLACE')
        dm.strength, dm.mid_level = 2 * ol, 0.5
    return ob


def _side_y(X, Z):
    """Where the upper's outer (-Y) side is at (X, Z), shoe units (before smoothing pulls it in a hair)."""
    W, H, b = (_lerp_tab(UP_X, t, X) for t in (UP_W, UP_H, UP_B))
    u = max(0.0, min(0.97, (Z - _spring(X) - b) / max(H - b, 1e-3))) ** (1 / Q_TOP)
    return -W * (1 - u * u) ** (P_SIDE / 2)


def sneaker(T, loc, s=1.0, yaw=0.0, parent=None, name='shoe', upper=WHITE, trim=(40, 92, 172), stroke_col=RED, mark=True,
            t_draw=None, dur=0.35, t_undraw=None, undur=0.5, outsole=(70, 70, 76)):
    """A plain white 1970s running shoe (generic: no brand marks of its own), toe toward +X, its outer side facing -Y,
    s = its length in metres; mark=False leaves the side blank. The curved stroke, laid onto the side, paints on at
    t_draw (None: there from the start) and comes off at t_undraw. Returns (root, stroke parts)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    root.scale = (s, s, s)
    ol = 0.007

    def lin(a, b, n):
        return [a + (b - a) * i / (n - 1) for i in range(n)]

    def part(nm, build, m, smooth=True):
        p = T.mesh(name + nm, build, m, parent=root, smooth=False)
        return _smooth(T, p, ol) if smooth else p
    um = T.paint(name + 'up', upper, rough=0.48, tex='noise', color2=tuple(int(v * 0.95) for v in upper), scale=9)
    tm = T.paint(name + 'trim', trim, rough=0.55, tex='noise', color2=tuple(int(v * 0.85) for v in trim), scale=14)
    sm = T.paint(name + 'mid', (250, 250, 246), rough=0.6)
    so = lin(SO_X[0], SO_X[-1], 22)
    part('outsole', _loft(so, lambda x: _slab(_lerp_tab(SO_X, SO_W, x), 0.0, 0.04)),
         T.paint(name + 'out', outsole, rough=0.85, tex='noise', scale=30))
    part('midsole', _loft(so, lambda x: _slab(_lerp_tab(SO_X, SO_W, x) - 0.004, 0.03, _lerp_tab(SO_X, SO_T, x))), sm)
    part('stripe', _loft(so, lambda x: _slab(_lerp_tab(SO_X, SO_W, x) - 0.001, 0.074, 0.098, k=0.15)), tm)
    tab = lambda x: (_lerp_tab(UP_X, UP_W, x), _lerp_tab(UP_X, UP_H, x), _lerp_tab(UP_X, UP_B, x))  # noqa: E731
    part('upper', _loft(lin(UP_X[0], UP_X[-1], 26), lambda x: _arch(*tab(x))), um)
    part('heelcap', _loft(lin(-0.525, -0.33, 7), lambda x: _arch(tab(x)[0] + 0.007, tab(x)[2] + (tab(x)[1] - tab(x)[2]) * 0.78, tab(x)[2])), tm)
    part('toecap', _loft(lin(0.33, 0.52, 7), lambda x: _arch(tab(x)[0] + 0.006, tab(x)[2] + (tab(x)[1] - tab(x)[2]) * 0.86 + 0.004, tab(x)[2])),
         tm)
    hx = -0.25
    hc = T.mesh(name + 'collar', T._sphere(1.0, scale=(0.125, 0.088, 0.022)), T.paint(name + 'lining', (44, 44, 52), rough=0.9),
                loc=(hx, 0, _lerp_tab(UP_X, UP_H, hx) - 0.018), parent=root)
    hc.rotation_euler = (0, math.radians(-4), 0)
    tg = part('tongue', T._box((0.12, 0.1, 0.03), bevel=0.012), um, smooth=False)
    T.outline(tg, ol)
    tg.location, tg.rotation_euler = (-0.13, 0, 0.375), (0, math.radians(-30), 0)
    lm = T.paint(name + 'lace', (250, 250, 248), rough=0.7)
    for k in range(5):
        x = -0.05 + k * 0.055
        T.mesh(name + 'lace', T._box((0.016, 0.1, 0.012), off=(x, 0, _lerp_tab(UP_X, UP_H, x) + 0.002)), lm, parent=root, smooth=False)
    parts = []
    if mark:
        _, parts = stroke(T, (-0.08, 0, 0.205), w=0.25, color=stroke_col, parent=root, name=name + 'mark', sz=0.6, depth=0.008,
                          segs=10, t_draw=t_draw, dur=dur, t_undraw=t_undraw, undur=undur, ol=0.004, wrap=lambda X, Z: _side_y(X, Z) - 0.004)
    return root, parts


# ------------------------------------------------------------------ pictures

def tag_img():
    """A cardboard price tag: $35."""
    w, h = 420, 260

    def draw(im, d):
        d.rounded_rectangle([4, 4, w - 5, h - 5], 26, fill=(236, 214, 160, 255), outline=INK + (255,), width=8)
        d.ellipse([28, h / 2 - 20, 68, h / 2 + 20], fill=(80, 60, 40, 255), outline=INK + (255,), width=4)
        d.text((w / 2 + 30, h / 2), '$35', font=paint2d._font(paint2d.FONT_SIGN, 150), fill=(196, 30, 26, 255), anchor='mm')
    return W._canvas('nktag', [1], w, h, draw)


def flag_img():
    """The register's flags: $35.00."""
    w, h = 700, 220

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(250, 248, 240, 255), outline=INK + (255,), width=10)
        d.text((w / 2, h / 2), '$ 35.00', font=paint2d._font(paint2d.FONT_SIGN, 150), fill=INK + (255,), anchor='mm')
    return W._canvas('nkflag', [1], w, h, draw)


def logo_q_img():
    """A dashed blank where the logo should go, and a big question."""
    w, h = 900, 440

    def draw(im, d):
        ink = (214, 38, 30, 255)
        x0, y0, x1, y1 = 30, 30, w - 30, h - 30
        for x in range(x0, x1, 60):
            d.line([(x, y0), (min(x + 34, x1), y0)], fill=ink, width=12)
            d.line([(x, y1), (min(x + 34, x1), y1)], fill=ink, width=12)
        for y in range(y0, y1, 60):
            d.line([(x0, y), (x0, min(y + 34, y1))], fill=ink, width=12)
            d.line([(x1, y), (x1, min(y + 34, y1))], fill=ink, width=12)
        d.text((w / 2, h / 2), 'LOGO?', font=paint2d._font(paint2d.FONT_SIGN, 190), fill=ink, anchor='mm')
    return W._canvas('nklogoq', [1], w, h, draw, bg=(0, 0, 0, 0))


def notice_img():
    """The notice pinned on the art-school board."""
    w, h = 600, 760

    def draw(im, d):
        ink = INK + (255,)
        d.rectangle([0, 0, w - 1, h - 1], fill=(250, 238, 140, 255))
        for y, ln, s in ((110, 'WANTED:', 92), (230, 'ARTIST', 110), (360, 'TO DRAW', 70), (450, 'A LOGO', 70)):
            d.text((w / 2, y), ln, font=paint2d._font(paint2d.FONT_SIGN, s), fill=ink, anchor='mm')
        d.text((w / 2, 600), '$2 AN HOUR', font=paint2d._font(paint2d.FONT_SIGN, 86), fill=(196, 30, 26, 255), anchor='mm')
        for x in range(40, w - 40, 70):
            d.line([(x, 690), (x, 750)], fill=ink, width=4)
    return W._canvas('nknotice', [1], w, h, draw)


def sketch_img(i):
    """A sheet from the sketch pad: pencil ideas for a shoe mark. i = 'stroke' is the one that looks like motion."""
    w, h = 800, 600

    def draw(im, d):
        rnd = random.Random(str(i))
        d.rectangle([0, 0, w - 1, h - 1], fill=PAPER + (255,))
        for y in range(60, h, 40):
            d.line([(0, y), (w, y)], fill=(200, 214, 230, 255), width=2)
        pen = (60, 58, 64, 255)
        cx, cy = w / 2 + rnd.uniform(-30, 30), h / 2 + rnd.uniform(-20, 20)
        if i == 'stroke':
            for k in range(5):  # speed lines behind it
                y = cy - 70 + k * 40
                d.line([(70, y + 30), (210 + rnd.uniform(-20, 20), y + 22)], fill=(120, 118, 128, 255), width=6)
            d.polygon(stroke_poly(cx + 30, cy + 20, 270, 0.9), fill=INK + (255,))
        elif i % 6 == 0:  # a star in a ring
            d.ellipse([cx - 160, cy - 160, cx + 160, cy + 160], outline=pen, width=8)
            pts = [(cx + (130 if k % 2 == 0 else 55) * math.sin(k * math.pi / 5), cy - (130 if k % 2 == 0 else 55) * math.cos(k * math.pi / 5))
                   for k in range(10)]
            d.polygon(pts, outline=pen, width=8)
        elif i % 6 == 1:  # a lightning bolt
            d.polygon([(cx - 40, cy - 190), (cx + 90, cy - 190), (cx + 10, cy - 20), (cx + 110, cy - 20), (cx - 90, cy + 200),
                       (cx - 20, cy + 20), (cx - 110, cy + 20)], outline=pen, width=8)
        elif i % 6 == 2:  # a winged foot
            d.ellipse([cx - 150, cy + 40, cx + 150, cy + 150], outline=pen, width=8)
            for k in range(4):
                d.arc([cx - 220 + k * 30, cy - 170 + k * 40, cx + 40 + k * 30, cy + 60], 200, 330, fill=pen, width=8)
        elif i % 6 == 3:  # an arrow
            d.line([(cx - 220, cy + 120), (cx + 160, cy - 120)], fill=pen, width=14)
            d.polygon([(cx + 200, cy - 150), (cx + 80, cy - 140), (cx + 170, cy - 40)], fill=pen)
        elif i % 6 == 4:  # a spiral
            pts = [(cx + 8 * a * math.cos(a), cy + 8 * a * math.sin(a)) for a in [k * 0.2 for k in range(120)]]
            d.line(pts, fill=pen, width=8)
        else:  # a stripe and a circle
            d.ellipse([cx - 120, cy - 120, cx + 120, cy + 120], outline=pen, width=8)
            d.line([(cx - 240, cy + 30), (cx + 240, cy - 30)], fill=pen, width=10)
        for k in range(3):  # crossed-out scribbles in the corner, notes
            x, y = rnd.uniform(40, 200), rnd.uniform(40, 140) + k * 0
            d.line([(x, y + k * 30), (x + rnd.uniform(60, 140), y + k * 30)], fill=(150, 148, 156, 255), width=5)
        if i != 'stroke' and rnd.random() < 0.5:
            d.line([(cx - 200, cy - 200), (cx + 200, cy + 200)], fill=(196, 30, 26, 200), width=10)
    return W._canvas('nksketch', [str(i), 2], w, h, draw)


def invoice_img():
    w, h = 700, 1000

    def draw(im, d):
        ink = INK + (255,)
        d.rectangle([0, 0, w - 1, h - 1], fill=(250, 248, 240, 255))
        d.text((w / 2, 90), 'INVOICE', font=paint2d._font(paint2d.FONT_SIGN, 100), fill=ink, anchor='mm')
        d.line([(50, 160), (w - 50, 160)], fill=ink, width=5)
        f = paint2d._font(paint2d.FONT_BOLD, 42)
        for y, ln in ((230, 'TO: BLUE RIBBON SPORTS'), (290, 'PORTLAND, OREGON'), (400, 'LOGO DESIGN'), (470, '17.5 HOURS'),
                      (540, 'AT $2.00 AN HOUR')):
            d.text((60, y), ln, font=f, fill=ink, anchor='lm')
        d.line([(50, 640), (w - 50, 640)], fill=ink, width=5)
        d.text((60, 740), 'TOTAL', font=paint2d._font(paint2d.FONT_SIGN, 80), fill=ink, anchor='lm')
        d.text((w - 60, 740), '$35.00', font=paint2d._font(paint2d.FONT_SIGN, 100), fill=(196, 30, 26, 255), anchor='rm')
        d.text((w / 2, 900), 'THANK YOU', font=paint2d._font(paint2d.FONT_BOLD, 40), fill=(110, 106, 100, 255), anchor='mm')
    return W._canvas('nkinvoice', [1], w, h, draw)


def certificate_img():
    w, h = 1100, 760

    def draw(im, d):
        green = (40, 96, 70, 255)
        d.rectangle([0, 0, w - 1, h - 1], fill=(240, 236, 214, 255))
        for k in range(3):
            d.rectangle([20 + k * 14, 20 + k * 14, w - 21 - k * 14, h - 21 - k * 14], outline=green, width=6 - k * 2)
        for x in range(80, w - 80, 26):
            d.arc([x - 30, 50, x + 30, 110], 0, 180, fill=(120, 150, 120, 255), width=3)
            d.arc([x - 30, h - 110, x + 30, h - 50], 180, 360, fill=(120, 150, 120, 255), width=3)
        d.text((w / 2, 200), 'NIKE, INC.', font=paint2d._font(paint2d.FONT_SIGN, 120), fill=green, anchor='mm')
        d.text((w / 2, 320), 'SHARES OF COMMON STOCK', font=paint2d._font(paint2d.FONT_BOLD, 52), fill=green, anchor='mm')
        d.text((w / 2, 400), 'THIS CERTIFIES THAT THE HOLDER OWNS', font=paint2d._font(paint2d.FONT_BOLD, 30), fill=(60, 80, 64, 255), anchor='mm')
        d.text((w / 2, 450), 'SHARES IN THE COMPANY', font=paint2d._font(paint2d.FONT_BOLD, 30), fill=(60, 80, 64, 255), anchor='mm')
        d.ellipse([w / 2 - 90, 520, w / 2 + 90, 690], fill=(214, 168, 60, 255), outline=(150, 110, 30, 255), width=8)
        d.text((w / 2, 605), '1983', font=paint2d._font(paint2d.FONT_SIGN, 54), fill=(120, 80, 20, 255), anchor='mm')
    return W._canvas('nkcert', [1], w, h, draw)


def plaque_img():
    w, h = 700, 300

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(236, 232, 222, 255), outline=(150, 140, 120, 255), width=6)
        d.text((w / 2, 100), 'SKETCH, 1971', font=paint2d._font(paint2d.FONT_SIGN, 70), fill=INK + (255,), anchor='mm')
        d.text((w / 2, 200), 'PAID: $35', font=paint2d._font(paint2d.FONT_SIGN, 80), fill=(196, 30, 26, 255), anchor='mm')
    return W._canvas('nkplaque', [1], w, h, draw)


def stroke_board_img(bg=(18, 18, 22), fg=(250, 250, 246), w=1400, h=700):
    """A billboard: just the plain stroke on a colour."""
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=bg + (255,))
        d.polygon(stroke_poly(w / 2, h / 2 + h * 0.05, w * 0.36, 0.95), fill=fg + (255,))
    return W._canvas('nkboard', [bg, fg, w, h], w, h, draw)


def facade_img(seed=1, w=1600, h=700, floors=4):
    """A 1960s concrete campus block: bands of windows between deep concrete fins."""
    def draw(im, d):
        rnd = random.Random(seed)
        d.rectangle([0, 0, w - 1, h - 1], fill=(206, 200, 188, 255))
        fh = h / floors
        for f in range(floors):
            y = f * fh
            d.rectangle([0, y + fh * 0.62, w, y + fh], fill=(186, 180, 168, 255))
            for x in range(0, w, 80):
                lit = rnd.random() < 0.2
                d.rectangle([x + 12, y + 14, x + 70, y + fh * 0.6], fill=(250, 226, 160, 255) if lit else (70, 88, 104, 255))
                d.line([(x + 12, y + 14), (x + 70, y + 14)], fill=(140, 160, 180, 255), width=4)
        for x in range(0, w, 160):
            d.rectangle([x, 0, x + 10, h], fill=(170, 164, 152, 255))
    return W._canvas('nkfacade', [seed, w, h, floors], w, h, draw)


def track_img(w=1200, h=2400):
    """A running track seen from above: red lanes and white lines, a green infield edge."""
    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(196, 74, 56, 255))
        for k in range(9):
            x = 60 + k * 120
            d.line([(x, 0), (x, h)], fill=(250, 248, 240, 255), width=8)
        d.rectangle([0, 0, 50, h], fill=(70, 140, 70, 255))
        d.line([(60, h * 0.7), (1020, h * 0.7)], fill=(250, 248, 240, 255), width=14)
    return W._canvas('nktrack', [1], w, h, draw)


# ------------------------------------------------------------------ sets

def showroom(T, S, seed=3):
    """A dark showroom: a glossy floor, a white pedestal under a spotlight, coloured rim lights and drifting dust."""
    T.sky((10, 10, 14), (26, 24, 32), 0.15)
    T.sun(50, -40, 0.35, (255, 240, 220))
    fl = T.ground(60, (28, 28, 34), (20, 20, 26), tex='noise', scale=2, z=0.0)
    T.wet(fl.data.materials[0], amount=1.0, scale=0.2, dark=0.5)
    T.lamp((0.0, -1.0, 3.2), 650, (255, 244, 226), 0.7)
    T.lamp((-2.2, 1.7, 1.5), 300, (80, 140, 255), 1.0)
    T.lamp((2.3, 1.5, 1.4), 320, (255, 110, 80), 1.0)
    T.prop('backdrop', T._cyl(9.0, 6.0, 48, off=(0, 0, 3.0)), (22, 22, 28), loc=(0, 4.0, 0), ol=0.0, rough=0.9)
    T.prop('pedestal', T._cyl(0.62, 0.58, 48, off=(0, 0, 0.29)), (178, 178, 186), loc=(0, 0, 0), ol=0.01, rough=0.45)
    T.prop('pedtop', T._cyl(0.6, 0.012, 48, off=(0, 0, 0.586)), (34, 34, 40), loc=(0, 0, 0), ol=0.0, rough=0.18)
    T.prop('pedring', T._cyl(0.636, 0.05, 48, off=(0, 0, 0.53)), GOLD, loc=(0, 0, 0), ol=0.004, rough=0.25)
    glow = T.flat('showglow', (255, 236, 200), 3.0)
    rnd = random.Random(seed)
    for k in range(14):  # soft bokeh lights far behind
        a = rnd.uniform(-1.1, 1.1)
        T.mesh('bokeh', T._sphere(rnd.uniform(0.05, 0.12)), glow, loc=(math.sin(a) * 7.5, 3.5 + math.cos(a) * 3.5, rnd.uniform(0.8, 3.6)))
    # the store behind: dark wall units in an arc round the pedestal, glowing shelves, a shoe on each (soft in the depth of field)
    shelf = T.flat('shelfglow', (255, 232, 200), 2.2)
    trims = ((40, 92, 172), (214, 38, 30), (40, 130, 80), (244, 170, 40), (30, 30, 36), (120, 60, 150))
    strokes = ((214, 38, 30), (30, 30, 36), (40, 92, 172), (250, 250, 246), (244, 196, 36), (214, 38, 30))
    for u, ang in enumerate((-46, -22, 22, 46)):
        a = math.radians(ang)
        unit = T._link(bpy.data.objects.new('wallunit', None))
        unit.location, unit.rotation_euler = (math.sin(-a) * 3.3, 0.4 + math.cos(a) * 3.3, 0), (0, 0, a)
        T.prop('unitback', T._box((1.3, 0.12, 2.8), off=(0, 0.25, 1.4)), (46, 40, 38), parent=unit, ol=0.0, tex='wood', scale=6, rough=0.7)
        for j, z in enumerate((0.85, 1.5, 2.15)):
            T.mesh('shelfstrip', T._box((1.1, 0.3, 0.025), off=(0, 0.05, z)), shelf, parent=unit, smooth=False)
            c = (u * 3 + j) % 6
            sneaker(T, (0, 0.05, z + 0.015), s=0.36, yaw=math.radians(-14 if j % 2 else 14), parent=unit, name='disp%d%d' % (u, j),
                    trim=trims[c], stroke_col=strokes[c])
    K.motes((-1.5, -1.5, 1.5, 1.5, 0.6, 2.4), n=40, seed=seed)


def hero_shoe(T, t_draw=None, t_undraw=None, undur=0.55):
    return sneaker(T, SHOE_AT, s=SHOE_S, yaw=0.0, name='hero', t_draw=t_draw, dur=0.34, t_undraw=t_undraw, undur=undur)


def price_tag(T, t_in=None, t_out=None):
    """The $35 tag on a red string, hanging from the toe laces, swinging after it pops in."""
    s = SHOE_S
    piv = T._link(bpy.data.objects.new('tagpivot', None))
    piv.location = (SHOE_AT[0] - 0.5 * s, SHOE_AT[1] - 0.03 * s, SHOE_AT[2] + 0.35 * s)  # from the heel tab
    T.prop('tagstring', T._box((0.006, 0.006, 0.16), off=(0, 0, -0.08)), (196, 30, 26), parent=piv, ol=0.0)
    T.picture('tag', tag_img(), 0.21, 0.13, loc=(-0.02, -0.03, -0.2), parent=piv, thick=0.004, rot=(0, math.radians(8), math.radians(-20)))
    if t_in is not None:
        pop_in(T, piv, t_in, dur=0.18)
        for k, a in enumerate((26, -18, 11, -6, 3, 0)):
            T.key(piv, 'rotation_euler', t_in + k * 0.16, (0, math.radians(a), 0))
    if t_out is not None:
        pop_out(T, piv, t_out)
    return piv


def shoe_wall(T, x0, x1, y, z0=0.0, rows=7, seed=1, yaw=0.0):
    """A wall of stacked shoe boxes, orange and brown with white lids' edges."""
    rnd = random.Random(seed)
    cols = ((226, 120, 46), (214, 104, 40), (196, 150, 90), (236, 136, 56), (160, 110, 70))
    root = T._link(bpy.data.objects.new('boxwall', None))
    root.location, root.rotation_euler = (0, y, z0), (0, 0, yaw)
    x = x0
    while x < x1 - 0.3:
        bw = rnd.uniform(0.34, 0.42)
        for r in range(rows):
            if rnd.random() < 0.06:
                continue
            T.prop('sbox', T._box((bw - 0.02, 0.3, 0.16), off=(x + bw / 2, 0, 0.08 + r * 0.17)), rnd.choice(cols), parent=root, ol=0.004, rough=0.8)
            T.prop('slid', T._box((bw - 0.015, 0.305, 0.03), off=(x + bw / 2, 0, 0.15 + r * 0.17)), (246, 240, 226), parent=root, ol=0.0)
        x += bw
    return root


def bridge(T, y, z=9.0, x0=-34.0, x1=34.0, kind='lift', color=(52, 74, 66), seed=1, S=None):
    """A Willamette bridge: a deck on piers across the river at y, with steel lift towers or a through truss, and
    1970s traffic on it."""
    root = T._link(bpy.data.objects.new('bridge', None))
    root.location = (0, y, 0)
    T.prop('deck', T._box((x1 - x0, 9.0, 0.9), off=((x0 + x1) / 2, 0, z)), (150, 146, 140), parent=root, ol=0.02, rough=0.8)
    T.prop('road', T._box((x1 - x0, 7.4, 0.06), off=((x0 + x1) / 2, 0, z + 0.48)), (66, 66, 70), parent=root, ol=0.0, rough=0.85)
    for x in (-12.0, 12.0):
        T.prop('pier', T._box((2.4, 7.0, z + 2.0), off=(x, 0, (z - 2.0) / 2)), (170, 164, 156), parent=root, ol=0.02, rough=0.9)
    if kind == 'lift':
        for x in (-12.0, 12.0):
            for sy in (-4.2, 4.2):
                T.prop('tower', T._box((1.2, 1.2, 22.0), off=(x, sy, z + 11.0)), color, parent=root, ol=0.02, rough=0.5)
            T.prop('towertop', T._box((2.4, 10.2, 1.6), off=(x, 0, z + 22.4)), color, parent=root, ol=0.02, rough=0.5)
        T.prop('liftspan', T._box((22.0, 9.4, 2.2), off=(0, 0, z + 2.0)), color, parent=root, ol=0.02, rough=0.5)
    else:
        for sy in (-4.3, 4.3):
            T.prop('chord', T._box((x1 - x0 - 8, 0.6, 0.7), off=((x0 + x1) / 2, sy, z + 7.0)), color, parent=root, ol=0.015, rough=0.5)
            n = 14
            for k in range(n + 1):
                x = x0 + 4 + (x1 - x0 - 8) * k / n
                T.prop('vert', T._box((0.45, 0.45, 7.0), off=(x, sy, z + 3.6)), color, parent=root, ol=0.01, rough=0.5)
                if k < n:
                    dx = (x1 - x0 - 8) / n
                    a = math.atan2(7.0, dx) * (1 if k % 2 else -1)
                    T.prop('diag', T._box((math.hypot(dx, 7.0), 0.35, 0.35)), color, loc=(x + dx / 2, sy, z + 3.6), rot=(0, a, 0), parent=root,
                           ol=0.008, rough=0.5)
    if S is not None:
        W.V.street_traffic((x0, y, z + 0.5), (x1, y, z + 0.5), n=4, era='1970s', seed=seed, lanes=1.7, name='bridgecars', t=(S.t0, S.t1))
    return root


def classroom(T, S, seed=2):
    """A 1971 lecture room: cream walls, a long green chalkboard of debits and credits, tall windows down the left."""
    T.sky((140, 170, 210), (230, 226, 214), 0.7, cover=0.9)
    T.sun(28, -120, 2.6, (255, 236, 210))
    K.room(10, 10, 3.6, wall=(222, 214, 188), floor=(150, 110, 70), floor_tex='wood', at=(0, -2, 0))
    W.restyle_room((224, 216, 190), stripe=(206, 198, 172))
    W.chalkboard((0.3, 6.86, 1.85), lines=('ACCOUNTING', 'DEBIT  |  CREDIT'), w=4.4, h=1.5, name='acctboard')
    for k, y in enumerate((1.0, 3.6)):
        K.window((-4.88, y, 2.0), 1.6, 1.9, 'city', yaw=math.radians(90), seed=seed + k)
    T.lamp((0, 3.0, 3.4), 240, (255, 238, 210), 2.6, kind='AREA')
    T.lamp((-3.6, 2.0, 2.4), 120, (220, 230, 255), 2.0, kind='AREA')
    K.wall_clock((3.4, 6.86, 2.9))
    K.desk((2.3, 5.4, 0), w=1.8, color=(130, 90, 56))
    T.prop('podium', T._box((0.6, 0.45, 1.1), off=(0, 0, 0.55), bevel=0.02), (120, 80, 50), loc=(-1.9, 5.6, 0), ol=0.01, tex='wood')
    dm = T.paint('sdesk', (196, 160, 110), rough=0.6, tex='wood', scale=5)
    for r in range(3):
        for c in range(4):
            x, y = -2.6 + c * 1.7, 0.4 + r * 1.35
            T.mesh('sdesk', T._box((1.1, 0.5, 0.05), off=(x, y, 0.74)), dm, smooth=False)
            T.prop('sleg', T._box((0.05, 0.05, 0.72), off=(x, y + 0.1, 0.36)), (60, 60, 64), ol=0.003)
    K.motes((-3.0, 0.0, 3.0, 6.0, 1.0, 3.0), n=30, seed=seed)


def knight_office(T, S, seed=3, month=('JUNE', '1971')):
    """Knight's small office (W.office: back wall y = 7, desk at (0, 1.6), top 1.05) crowded with towers of shoe boxes."""
    W.office(T, calendar=month, window='city', seed=seed)
    cols = ((226, 120, 46), (196, 150, 90), (214, 104, 40))
    for k, (x, y, n) in enumerate(((-3.2, 5.9, 7), (-2.75, 6.0, 5), (-3.0, 5.45, 3), (2.6, 5.9, 6), (3.0, 4.6, 4), (-3.9, 2.8, 5))):
        for j in range(n):
            T.prop('sbox', T._box((0.42, 0.3, 0.16), off=(0, 0, 0.08 + j * 0.17)), cols[(j + k) % 3], loc=(x, y, 0),
                   rot=(0, 0, 0.06 * ((j % 3) - 1)), ol=0.004)
            T.prop('slid', T._box((0.43, 0.31, 0.03), off=(0, 0, 0.15 + j * 0.17)), (246, 240, 226), loc=(x, y, 0),
                   rot=(0, 0, 0.06 * ((j % 3) - 1)), ol=0.0)


def studio(T, S, seed=4, night=False, pinned=True):
    """The art room where she draws (back wall face y = 5.9, side walls x ±4.4): easels, plants, pinned sketches."""
    if night:
        T.sky((18, 24, 52), (60, 60, 96), 0.35)
        T.sun(30, -50, 0.4, (150, 170, 255), angle=1)
    else:
        T.sky((140, 176, 220), (236, 230, 214), 0.8, cover=0.8)
        T.sun(35, -130, 2.6, (255, 240, 220))
    K.room(9, 9, 3.6, wall=(236, 228, 210), floor=(170, 126, 84), floor_tex='wood', at=(0, -2, 0))
    W.restyle_room((236, 228, 210), stripe=(222, 214, 196))
    T.lamp((0, 2.5, 3.4), 90 if night else 230, (255, 236, 210), 2.4, kind='AREA')
    K.plant((-3.9, 5.4, 0), 1.4, seed=seed)
    K.plant((3.9, 5.4, 0), 1.1, seed=seed + 1)
    for k, x in enumerate((-2.6, 2.8)):  # easels with canvases
        e = T._link(bpy.data.objects.new('easel', None))
        e.location = (x, 5.0, 0)
        for sx in (-0.35, 0.35):
            T.prop('eleg', T._box((0.05, 0.05, 2.0), off=(sx, 0, 1.0)), (150, 110, 70), parent=e, ol=0.004, rot=(math.radians(-8), 0, 0), tex='wood')
        T.picture('canvas', sketch_img(k + 7), 1.0, 0.75, loc=(0, -0.2, 1.35), parent=e, thick=0.03, frame=(240, 236, 226))
    if pinned:
        for k in range(8):  # pinned sheets on the back wall
            x, z = -3.6 + (k % 4) * 0.62 + (0.3 if k >= 4 else 0), 2.6 - (k // 4) * 0.5
            T.picture('pinned', sketch_img(k + 11), 0.5, 0.38, loc=(x, 5.88, z), thick=0.004)


def drafting_table(T, loc, name='dtable', sheet=None):
    """A drafting board tilted up toward the back on steel legs, with a desk lamp (its front edge toward -Y)."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    for sx in (-0.6, 0.6):
        T.prop('dleg', T._box((0.05, 0.6, 0.05), off=(sx, 0, 0.03)), (60, 62, 68), parent=root, ol=0.004)
        T.prop('dpost', T._box((0.05, 0.05, 0.9), off=(sx, 0.1, 0.45)), (60, 62, 68), parent=root, ol=0.004)
    board = T._link(bpy.data.objects.new(name + 'board', None), root)
    board.location, board.rotation_euler = (0, 0.05, 0.95), (math.radians(24), 0, 0)
    T.prop('dboard', T._box((1.5, 1.0, 0.04), off=(0, 0, -0.02)), (236, 232, 222), parent=board, ol=0.008, rough=0.6)
    T.prop('dedge', T._box((1.5, 0.03, 0.04), off=(0, -0.5, 0.02)), (60, 62, 68), parent=board, ol=0.003)
    if sheet:
        T.picture('dsheet', sheet, 0.8, 0.6, loc=(0.05, 0.02, 0.004), rot=(math.radians(-90), 0, 0), parent=board, thick=0.002)
    T.prop('sidetable', T._box((0.42, 0.42, 0.86), off=(0, 0, 0.43), bevel=0.02), (120, 84, 56), loc=(loc[0] + 1.1, loc[1] + 0.3, 0),
           ol=0.006, tex='wood', scale=4)
    K.desk_lamp((loc[0] + 1.1, loc[1] + 0.3, 0.86))
    return root


def stadium(T, S, seed=5):
    """An evening stadium: a red running track along +Y, stands full of fans, floodlight towers, a big screen."""
    T.sky((40, 60, 120), (250, 170, 120), 0.8)
    T.sun(8, -60, 2.6, (255, 190, 130), angle=3)
    T.ground(400, (60, 120, 60), (48, 100, 50), tex='ground', scale=0.1, z=-0.02)
    T.picture('track', track_img(), 12.0, 80.0, loc=(0.4, 20, 0.004), rot=(-math.pi / 2, 0, 0), thick=0.01, rough=0.6)
    for k in range(9):
        z, step = 0.5 + k * 0.8, k * 0.95
        T.prop('tier', T._box((1.0, 90, 0.8)), (70, 70, 84), loc=(-(9.0 + step), 20, z - 0.4), ol=0.003)
    a = math.atan2(0.8, 0.95)
    T.picture('stands', W.crowd_img(seed, w=3200, rows=8), 90, 11.2, loc=(-13.4, 20, 4.2), rot=(-a, 0, math.radians(90)), thick=0.01, emit=0.4)
    glow = T.flat('flood', (255, 250, 236), 8.0)
    for y in (-6, 20, 46):
        for sx in (-1, 1):
            T.prop('ftower', T._box((0.6, 0.6, 26)), (70, 74, 80), loc=(sx * 16, y, 13), ol=0.01)
            T.mesh('fpanel', T._box((3.4, 0.4, 2.2)), glow, loc=(sx * 16, y, 26.6), smooth=False)
    T.prop('screenframe', T._box((14, 0.8, 8)), (30, 30, 36), loc=(-8, 54, 9), ol=0.02)
    T.picture('screen', stroke_board_img((214, 38, 30), (250, 250, 246)), 13.2, 7.0, loc=(-8, 53.55, 9), emit=2.2, thick=0.01)
    T.lamp((0, 20, 20), 4000, (255, 246, 230), 8.0, kind='AREA')


# ------------------------------------------------------------------ the shots

def s_hook(T, S):
    """The Nike swoosh cost $35. — the plain white shoe on its pedestal; on "swoosh" the curved stroke paints itself
    along its side; on "$35." a price tag pops on and swings from the laces."""
    showroom(T, S)
    ts = at(S, 'swoosh', 0.5)
    hero_shoe(T, t_draw=ts)
    sparkles(T, ts + 0.32, (SHOE_AT[0] + 0.16, SHOE_AT[1] - 0.2, SHOE_AT[2] + 0.3), n=12, r=0.4, seed=2)
    price_tag(T, t_in=at(S, 'cost', 0.9) + 0.42)
    cam = T.Cam(lens=LOOP_LENS, fstop=2.2)
    cam.key(S.t0, LOOP_EYE, LOOP_AT)
    cam.orbit(S.t0, S.t1, LOOP_AT, a1=math.degrees(math.atan2(LOOP_EYE[1] - LOOP_AT[1], LOOP_EYE[0] - LOOP_AT[0])) + 30.0, start=LOOP_EYE,
              radius1=1.85, height1=1.0)
    cam.zoom(S.t0, LOOP_LENS).zoom(S.t1, 34)
    cam.focus(S.t0, (SHOE_AT[0], SHOE_AT[1] - 0.15, SHOE_AT[2] + 0.2))


def s_cash(T, S):
    """…$35. — a 1970s shoe-shop counter: the brass register's drawer bangs open, the $35.00 flag pops up and the
    bills flutter out."""
    T.sky((150, 170, 200), (240, 220, 190), 0.6)
    T.sun(30, -140, 2.0, (255, 230, 200))
    K.room(8, 8, 3.2, wall=(214, 170, 90), floor=(120, 80, 50), floor_tex='wood', at=(0, -2, 0))
    W.restyle_room((214, 170, 90), stripe=(196, 150, 76))
    K.wainscot(8, 8, at=(0, -2, 0), color=(110, 70, 45))
    shoe_wall(T, -3.8, 3.8, 4.72, rows=14, seed=4)
    for k, x in enumerate((-1.2, 1.4)):
        K.pendant((x, 2.4, 3.2), drop=0.9, color=(230, 120, 40), energy=70)
    T.prop('counter', T._box((2.6, 0.8, 1.0), off=(0, 0, 0.5), bevel=0.01), (120, 80, 50), loc=(0, 2.0, 0), ol=0.012, tex='wood', scale=4)
    T.prop('ctop', T._box((2.8, 0.95, 0.06), off=(0, 0, 1.03)), (232, 226, 214), loc=(0, 2.0, 0), ol=0.008, rough=0.3)
    reg = T._link(bpy.data.objects.new('reg', None))
    reg.location = (0.1, 2.0, 1.06)
    brass = (206, 166, 76)
    T.prop('regbody', T._box((0.56, 0.5, 0.26), off=(0, 0.02, 0.2), bevel=0.02), brass, parent=reg, ol=0.008, rough=0.28)
    T.prop('regkeys', T._box((0.52, 0.3, 0.08), off=(0, -0.06, 0.38), bevel=0.01), brass, parent=reg, ol=0.006, rough=0.3,
           rot=(math.radians(-24), 0, 0))
    km = T.paint('regkey', (246, 244, 236), rough=0.4)
    for r in range(3):
        for c in range(6):
            T.mesh('key', T._cyl(0.022, 0.03, 12), km, loc=(-0.2 + c * 0.08, -0.14 + r * 0.075, 0.44 + r * 0.03), parent=reg)
    T.prop('regtop', T._box((0.4, 0.2, 0.18), off=(0, 0.14, 0.52), bevel=0.01), brass, parent=reg, ol=0.006, rough=0.28)
    T.prop('regcrank', T._cyl(0.012, 0.22, 8, axis='X'), (60, 60, 64), loc=(0.36, 0.02, 0.24), parent=reg, ol=0.003)
    tc = S.t0 + 0.3  # "$35." is still ringing out of the hook
    drawer = T.prop('drawer', T._box((0.5, 0.44, 0.09), off=(0, 0, 0.045)), brass, parent=reg, ol=0.006, rough=0.3)
    T.key(drawer, 'location', tc - 0.01, (0, 0.03, 0.0))
    T.key(drawer, 'location', tc + 0.08, (0, -0.34, 0.0))
    T.key(drawer, 'location', tc + 0.16, (0, -0.3, 0.0))
    T.prop('drawerin', T._box((0.44, 0.38, 0.02), off=(0, 0, 0.09)), (60, 110, 60), parent=drawer, ol=0.0)
    flag = T.picture('regflag', flag_img(), 0.36, 0.11, loc=(0, 0.04, 0.45), parent=reg, thick=0.01, frame=(60, 60, 64))
    T.key(flag, 'location', tc - 0.01, (0, 0.04, 0.45))
    T.key(flag, 'location', tc + 0.12, (0, 0.04, 0.72))
    T.key(flag, 'location', tc + 0.22, (0, 0.04, 0.69))
    rnd = random.Random(6)
    for k in range(7):  # the bills flutter up out of the drawer
        b = T.picture('bill', W.bill_img(), 0.16, 0.07, loc=(0.1, 1.7, 1.1), thick=0.002)
        t = tc + 0.1 + k * 0.08
        p0 = (0.1 + rnd.uniform(-0.1, 0.1), 1.72, 1.12)
        p1 = (0.1 + rnd.uniform(-0.6, 0.6), 1.5 + rnd.uniform(-0.3, 0.1), 1.6 + rnd.uniform(0.0, 0.6))
        show(T, b, t)
        T.key(b, 'location', t, p0)
        T.key(b, 'location', t + 0.6, p1)
        T.key(b, 'location', S.t1 + 0.4, (p1[0] + rnd.uniform(-0.2, 0.2), p1[1], p1[2] - 0.5))
        T.key(b, 'rotation_euler', t, (0, 0, 0))
        T.key(b, 'rotation_euler', S.t1 + 0.4, (rnd.uniform(-4, 4), rnd.uniform(-4, 4), rnd.uniform(-4, 4)))
    sparkles(T, tc + 0.12, (0.1, 1.95, 1.8), n=12, r=0.5, seed=4)
    clerk = T.Actor('clerk', FOLK(5), at=(1.3, 2.75, 0), h=1.9, face=-1)
    clerk.pose(S.t0, 'present').mood(S.t0, 'happy').react(tc + 0.05, 'jump').mood(tc + 0.1, 'wow')
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (-0.5, 0.2, 1.75), (0.1, 2.0, 1.45)).key(tc + 0.1, (-0.3, 0.55, 1.68), (0.1, 2.0, 1.5), lens=34)
    cam.key(S.t1, (-0.1, 0.8, 1.62), (0.1, 2.0, 1.55), lens=38)
    cam.focus(S.t0, (0.1, 1.9, 1.5))


def portland_street(T, S, seed=8, cars=True):
    """A 1971 downtown Portland street just after the rain: overcast, puddles shining, 1970s cars."""
    T.sky((140, 150, 160), (196, 200, 204), 0.8, cover=0.96, seed=seed)
    T.sun(30, -120, 1.2, (230, 234, 240), angle=6)
    W.street(T, signs=('RECORDS', 'DINER', 'BOOKS', 'SHOES', 'COFFEE', 'BANK', 'CINEMA', 'HARDWARE'), seed=seed, length=110, cars=False)
    W.V.skyline(center=(0, 50), arc=(-60, 60), radius=(70, 190), era='1970s', seed=seed, tall=0.7, name='pdx',
                keep=lambda x, y: not (abs(x) < 16 and y < 112))
    for m in list(bpy.data.materials):
        if m.name.startswith('road') and m.name != 'roadline':
            T.wet(m, amount=0.75, scale=0.3)
    if cars:
        cols = ((204, 168, 56), (150, 42, 36), (62, 100, 150), (232, 226, 212), (112, 140, 70))
        for k, (x, y) in enumerate(((-3.1, 6.0), (3.1, 12.0), (-3.1, 18.0), (3.1, 26.0))):
            K.sedan((x, y, 0), color=cols[k % 5], kind='seventies', yaw=math.radians(180 if x > 0 else 0), name='parked')
        W.V.street_traffic((0, 13, 0), (0, 110, 0), n=4, era='1970s', seed=seed, lanes=1.4, name='pdxcars', t=(S.t0, S.t1))
    for sx in (-1, 1):
        W.V.crowd((sx * 5.0, 5.0, 0.15), (sx * 5.0, 60, 0.15), n=10, era='1970s', width=1.0, seed=seed + sx, name='pdxwalk', t=(S.t0, S.t1))


def s_1971(T, S):
    """1971, — the gold 1971 crashes down onto the wet street; the puddles throw it back."""
    portland_street(T, S)
    ty = max(at(S, '1971,', S.t0 + 0.1), S.t0 + 0.26)
    crash_year(T, '1971', (0.0, 7.0, 0), ty, h=1.8, name='y1971')
    poof(T, ty, (0.0, 8.4, 0.0), n=12, r=1.3, seed=3, color=(214, 220, 228), lift=0.05, zs=0.15)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.8, -0.6, 0.45), (0.0, 7.0, 1.05)).key(S.t1, (0.5, 1.4, 0.6), (0.0, 7.0, 1.0))
    cam.focus(S.t0, (0, 7.0, 0.8))
    cam.shake(0.01, 3.0)


def s_portland(T, S):
    """Portland, Oregon. — a drone dives down the Willamette between the steel bridges toward a rooftop sign; the
    words light up one by one; Mount Hood stands white over the east side."""
    W.day(T, seed=9, backdrop='hills')
    T.ground(2000, (96, 128, 80), (80, 110, 66), tex='ground', scale=0.05, z=-3.0)
    T.mesh('river', T._box((40, 900, 0.2), off=(0, 300, -1.2)), W.water_mat(), smooth=False)
    for sx in (-1, 1):
        T.prop('bank', T._box((600, 900, 3.0), off=(sx * 320, 300, -1.5)), (120, 140, 96), ol=0.0, tex='noise', scale=0.5)
        T.prop('seawall', T._box((1.2, 900, 3.0), off=(sx * 20.6, 300, -1.5)), (176, 170, 160), ol=0.01)
    hood = T._link(bpy.data.objects.new('mthood', None))
    hood.location = (120, 520, -3.0)
    rock, snow = T.paint('hoodrock', (70, 88, 124), rough=0.9), T.paint('hoodsnow', (250, 252, 255), rough=0.6)
    rock['haze_k'], snow['haze_k'] = 0.5, 0.3  # the mountain holds its colour through the haze: blue rock, white snow
    for k, (nm, build, m, z) in enumerate((('hood', T._cyl(170, 128, 64, r2=6), rock, 64), ('hoodsnow', T._cyl(76, 56, 64, r2=6.5), snow, 102))):
        ob = T.mesh(nm, build, m, loc=(0, 0, z), parent=hood)
        tex = bpy.data.textures.new('hoodnoise%d' % k, 'CLOUDS')
        tex.noise_scale = 22.0
        sub = ob.modifiers.new('sub', 'SUBSURF')
        sub.subdivision_type, sub.levels, sub.render_levels = 'SIMPLE', 4, 4
        dsp = ob.modifiers.new('disp', 'DISPLACE')
        dsp.texture, dsp.strength, dsp.mid_level = tex, 16.0, 0.5
    K.ridge(radius=700, height=46, depth=90, color=(90, 116, 104), seed=9)
    W.V.skyline(center=(-95, 110), arc=(-180, 180), radius=(16, 85), era='1970s', seed=9, tall=0.55, name='pdxwest',
                keep=lambda x, y: x < -26 and not (-62 < x < -18 and 15 < y < 60))
    W.V.skyline(center=(95, 110), arc=(-180, 180), radius=(16, 90), era='1970s', seed=19, tall=0.25, name='pdxeast',
                keep=lambda x, y: x > 26)
    K.forest(area=(-320, -190, -40, 320), n=140, seed=9)
    for y in range(-30, 260, 12):
        K.tree((-23.5, y, 0), s=1.3, kind='round', seed=y)
    bridge(T, 64, kind='lift', S=S, seed=1)
    bridge(T, 150, kind='truss', color=(30, 34, 40), S=S, seed=2)
    bridge(T, 250, kind='lift', color=(70, 96, 74), S=S, seed=3)
    tug = T._link(bpy.data.objects.new('tug', None))
    T.prop('hull', T._box((3.0, 8.0, 1.4), off=(0, 0, 0.0), bevel=0.3), (170, 44, 36), parent=tug, ol=0.02)
    T.prop('cabin', T._box((2.2, 3.0, 1.6), off=(0, -0.5, 1.4)), (246, 244, 236), parent=tug, ol=0.015)
    T.key(tug, 'location', S.t0, (6.0, 40.0, -0.6), 'LINEAR')
    T.key(tug, 'location', S.t1, (6.0, 46.0, -0.6), 'LINEAR')
    # the rooftop sign: a brick block on the west bank turned toward the drone, two rows of bulb letters on a steel frame
    yaw = math.radians(-27)
    K.building(at=(-40, 30, 0), w=18, d=16, h=14, wall=(150, 74, 56), trim=(230, 220, 200), roof=(70, 60, 56), windows=4, door=False,
               walls='brick', flowers=False, chimney=False, signs=0, yaw=yaw, seed=4)
    tp, to = at(S, 'Portland,', S.t0 + 0.1), at(S, 'Oregon.', S.t0 + 0.75)
    sx, sy = -40 - 1.5 * math.sin(yaw), 30 + 1.5 * math.cos(yaw)
    sign = T._link(bpy.data.objects.new('roofsign', None))
    sign.location, sign.rotation_euler = (sx, sy, 14.0), (0, 0, yaw)
    L1 = W.letters3d(T, 'PORTLAND', (0, 0, 3.0), h=3.0, depth=0.55, color=(250, 246, 236), name='pdxl', bulbs=4, bulb_on=tp)
    L2 = W.letters3d(T, 'OREGON', (0, 0, 0.25), h=2.4, depth=0.55, color=(214, 38, 30), name='orl', bulbs=4, bulb_on=to)
    for L in (L1, L2):
        L[0][1].parent.parent = sign
    for k, (_, ob) in enumerate(L1):
        pop_in(T, ob, tp + k * 0.035, dur=0.2)
    for k, (_, ob) in enumerate(L2):
        pop_in(T, ob, to + k * 0.04, dur=0.2)
    T.prop('signframe', T._box((17, 0.3, 0.3), off=(0, 0.6, 2.85)), (60, 62, 66), parent=sign, ol=0.01)
    for x in (-7.5, -2.5, 2.5, 7.5):
        T.prop('signpost', T._box((0.25, 0.25, 6.0), off=(x, 0.7, 3.0)), (60, 62, 66), parent=sign, ol=0.008)
    # the drone: high over the river with the bridges and Mount Hood ahead, then down to the sign from above
    nx, ny = math.sin(yaw), -math.cos(yaw)
    end = (sx + nx * 24, sy + ny * 24, 24.0)
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (14.0, -80.0, 60.0), (-6.0, 140.0, 8.0))
    cam.fly(S.t0, S.t1, [(14.0, -80.0, 60.0), (-24.0, -30.0, 36.0), end], look=[(-6.0, 140.0, 8.0), (-30.0, 50.0, 16.0),
                                                                                 (sx, sy, 17.5)])


def s_teach(T, S):
    """Phil Knight is teaching accounting — the lecture room: at the board of debits and credits he points and the
    class scribbles; the camera glides in over their heads."""
    classroom(T, S)
    kn = T.Actor('knight', KNIGHT, at=(-0.9, 5.7, 0), h=1.95, face=1)
    ta = at(S, 'accounting', S.t0 + 1.0)
    kn.pose(S.t0, 'present').mood(S.t0, 'happy').talk(S.span()).pose(ta, 'point').look(ta, 0.6).mood(ta, 'smug')
    for k in range(7):
        x, y = -2.6 + (k % 4) * 1.7, 0.75 + (k // 4) * 1.35
        st = T.Actor(f'student{k}', FOLK(k), at=(x, y - 0.45, 0), h=1.35, face=1, back=True)
        st.pose(S.t0, 'write' if k % 3 else 'think').mood(S.t0, ('think', 'tired', 'neutral', 'confused')[k % 4]).hold(S.t0, 'pen')
        if k == 2:
            st.react(ta + 0.1, 'zzz')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (1.4, -2.4, 2.0), (-0.3, 5.8, 1.6)).key(S.t1, (0.5, -0.9, 1.85), (-0.5, 5.8, 1.55))
    cam.focus(S.t0, (-0.9, 5.6, 1.5))


def s_psu(T, S):
    """…at Portland State University. — the campus on the Park Blocks: elms, students with books, and the sign
    on its concrete wall filling in word by word as the camera cranes up to the concrete blocks behind."""
    W.day(T, seed=11, backdrop='hills')
    T.ground(300, (100, 150, 80), (84, 130, 66), tex='ground', scale=0.12, z=-0.02)
    for k, (x, y, w, fl) in enumerate(((-9, 22, 22, 5), (12, 26, 20, 6), (0, 40, 30, 7))):
        T.prop('campusblk', T._box((w, 12, fl * 3.6), off=(0, 6, fl * 1.8)), (200, 194, 182), loc=(x, y, 0), ol=0.02, rough=0.9)
        T.picture('campusfacade', facade_img(k + 1, floors=fl), w - 0.4, fl * 3.6 - 0.4, loc=(x, y - 0.03, fl * 1.8), thick=0.01)
    K.road([(-60, 12), (60, 12)], width=8, color=(84, 84, 88))
    K.sidewalk(-40, 40, 7.0, 10.2)
    for k, x in enumerate(range(-30, 31, 7)):
        K.tree((x, 4.0 + (k % 2) * 1.5, 0), s=2.0, kind='round', seed=k + 30)
    W.V.street_traffic((-60, 12, 0), (60, 12, 0), n=3, era='1970s', seed=11, lanes=1.8, name='psucars', t=(S.t0, S.t1))
    W.V.crowd((-12, 8.6, 0.1), (12, 8.6, 0.1), n=8, era='1970s', width=1.4, seed=11, name='psuwalk', t=(S.t0, S.t1))
    T.prop('signwall', T._box((7.4, 0.6, 1.3), off=(0, 0, 0.65)), (190, 186, 176), loc=(0, 1.2, 0), ol=0.015, rough=0.9)
    words = (('PORTLAND', 'Portland', 0.98), ('STATE', 'State', 0.72), ('UNIVERSITY', 'University.', 0.62))
    zs = (1.0, 0.62, 0.26)
    for k, (txt, word, hh) in enumerate(words):
        t = max(at(S, word, S.t0 + 0.1 + k * 0.4), S.t0 + 0.05)
        L = W.letters3d(T, txt, (0, 0.88, zs[k] + 0.06), h=0.3, depth=0.06, color=(250, 248, 240), name='psul%d' % k)
        for j, (_, ob) in enumerate(L):
            pop_in(T, ob, t + j * 0.02, dur=0.18)
    for i, (x, y) in enumerate(((-2.6, 2.6), (2.9, 3.0))):
        a = T.Actor(f'stud{i}', FOLK(i + 2), at=(x, y, 0), h=1.85, face=1 if x < 0 else -1)
        a.pose(S.t0, 'hold').hold(S.t0, 'cookbook' if i else 'magazine').mood(S.t0, 'happy')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (1.4, -3.6, 0.9), (0.0, 1.2, 0.9)).key(S.t1, (0.6, -6.0, 4.2), (0.0, 18.0, 5.0), lens=22)
    cam.focus(S.t0, (0, 1.0, 0.7)).focus(S.t1, (0, 14, 4))


def s_logo(T, S):
    """His shoe company needs a logo, — in his cramped office under towers of shoe boxes, the shoe on the desk has
    a blank side; on "logo," a dashed red frame and LOGO? pop onto it."""
    knight_office(T, S)
    sh, _ = sneaker(T, (0.25, 1.45, 1.06), s=0.62, yaw=0.0, name='blank', mark=False)
    tl = at(S, 'logo,', S.t0 + 1.2)
    q = T.picture('logoq', logo_q_img(), 0.3, 0.147, loc=(0.25 - 0.05, 1.45 - 0.1, 1.06 + 0.13), alpha=True, thick=0.002)
    pop_in(T, q, tl, dur=0.25)
    kn = T.Actor('knight', KNIGHT, at=(-0.95, 2.55, 0), h=1.95, face=1)
    kn.pose(S.t0, 'think').mood(S.t0, 'worried').talk(S.span()).look(S.t0, 0.4).pose(tl, 'point').mood(tl, 'determined').react(tl, 'idea')
    cam = T.Cam(lens=30, fstop=2.6)
    cam.key(S.t0, (0.9, -0.6, 1.6), (0.0, 1.8, 1.35)).key(tl, (0.55, -0.1, 1.5), (0.15, 1.6, 1.3), lens=34)
    cam.key(S.t1, (0.45, 0.25, 1.45), (0.2, 1.5, 1.25), lens=40)
    cam.focus(S.t0, (0.25, 1.4, 1.2))


def s_fast(T, S):
    """…fast. — the wall clock's hands whirl, the calendar pages tear away, he grabs his head and sweats."""
    knight_office(T, S)
    tf = at(S, 'fast.', S.t0 + 0.1)
    for ob in list(bpy.data.objects):  # the office clock (0.5, 6.86, 2.75): its minute hand whirls
        if ob.name.startswith('hand') and ob.parent is not None and ob.parent.name.startswith('clock'):
            T.key(ob, 'rotation_euler', S.t0, (0, 0, 0), 'LINEAR')
            T.key(ob, 'rotation_euler', S.t1, (0, -math.radians(360 * 6), 0), 'LINEAR')
    rnd = random.Random(8)
    for k in range(6):
        pg = T.picture('calpage', W.month_img(('JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER')[k], 1971), 0.45, 0.5,
                       loc=(2.2, 6.8, 2.1), thick=0.004)
        t = tf + 0.05 + k * 0.12
        T.key(pg, 'location', t, (2.2, 6.8 - k * 0.002, 2.1))
        T.key(pg, 'location', t + 0.6, (2.2 - rnd.uniform(0.5, 1.6), 6.0 - rnd.uniform(0.5, 1.5), 0.6 + rnd.uniform(0, 1.2)))
        T.key(pg, 'rotation_euler', t, (0, 0, 0))
        T.key(pg, 'rotation_euler', t + 0.6, (rnd.uniform(-2, 2), rnd.uniform(-2, 2), rnd.uniform(-2, 2)))
        show(T, pg, -1.0, S.t1 + 0.5)
    kn = T.Actor('knight', KNIGHT, at=(0.3, 5.0, 0), h=1.95, face=-1)
    kn.pose(S.t0, 'hips').mood(S.t0, 'worried').pose(tf, 'headhold').mood(tf, 'scared').react(tf, 'sweat').react(tf + 0.05, 'shake')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.6, 1.4, 1.3), (0.8, 6.0, 2.1)).key(tf + 0.12, (0.7, 2.6, 1.4), (0.8, 6.0, 2.2), lens=30)
    cam.key(S.t1, (0.7, 2.9, 1.45), (0.8, 6.0, 2.25), lens=34)
    cam.focus(S.t0, (0.3, 5.0, 1.6))
    cam.shake(0.008, 4.0)


def s_hires(T, S):
    """He hires a graphic design student, — the art-school corridor: he pins a yellow notice on the board, the
    GRAPHIC DESIGN sign over the door lights up, and a student steps in waving her sketch pad."""
    T.sky((150, 176, 210), (236, 230, 214), 0.7, cover=0.85)
    T.sun(30, -120, 2.2, (255, 236, 210))
    K.room(9, 8, 3.4, wall=(214, 222, 206), floor=(150, 150, 140), floor_tex='noise', at=(0, -1, 0))
    W.restyle_room((214, 222, 206), stripe=(196, 206, 190))
    T.lamp((0, 2.5, 3.3), 220, (255, 240, 220), 2.4, kind='AREA')
    T.prop('door', T._box((1.2, 0.1, 2.3), off=(0, 0, 1.15)), (150, 100, 60), loc=(2.2, 5.92, 0), ol=0.01, tex='wood', scale=5)
    T.prop('doorwin', T._box((0.5, 0.12, 0.6), off=(0, 0, 1.6)), (90, 120, 140), loc=(2.2, 5.92, 0), ol=0.006, rough=0.1)
    tg = at(S, 'graphic', S.t0 + 0.7)
    gsign = T.picture('gdsign', paint2d.sign('GRAPHIC DESIGN', 1400, 260, bg=(30, 40, 60), fg=(250, 220, 120), border=(250, 220, 120)),
                      2.2, 0.41, loc=(2.2, 5.88, 2.75), thick=0.02, emit=0.4)
    pop_in(T, gsign, tg, dur=0.25)
    T.prop('board', T._box((2.2, 0.06, 1.3)), (176, 130, 80), loc=(-1.6, 5.88, 1.55), ol=0.012, tex='noise', scale=6)
    for k in range(5):
        T.picture('flyer', sketch_img(k + 20), 0.36, 0.27, loc=(-2.4 + (k % 3) * 0.55, 5.83, 1.95 - (k // 3) * 0.55), thick=0.003,
                  rot=(0, math.radians(-4 + k * 3), 0))
    th = at(S, 'hires', S.t0 + 0.2)
    nt = T.picture('notice', notice_img(), 0.5, 0.63, loc=(-1.1, 5.82, 1.45), thick=0.004)
    pop_in(T, nt, th + 0.05, dur=0.2)
    kn = T.Actor('knight', KNIGHT, at=(-0.4, 5.1, 0), h=1.95, face=-1)
    kn.pose(S.t0, 'reach').mood(S.t0, 'determined').pose(th + 0.3, 'present').mood(th + 0.3, 'happy').look(th + 0.3, 0.6)
    tst = at(S, 'student,', S.t0 + 1.4)
    ca = T.Actor('carolyn', CAROLYN, at=(4.0, 4.6, 0), h=1.8, face=-1)
    ca.walk(tst - 0.7, tst, [(4.0, 4.6), (1.6, 4.4)])
    ca.pose(S.t0, 'idle').mood(S.t0, 'happy').pose(tst, 'wave').react(tst, 'jump')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (-1.6, 1.2, 1.6), (-0.9, 5.9, 1.6)).key(S.t1, (0.5, 0.4, 1.6), (0.6, 5.4, 1.5), lens=24)
    cam.focus(S.t0, (-1.0, 5.6, 1.5)).focus(tst, (1.6, 4.4, 1.4))


def s_carolyn(T, S):
    """Carolyn Davidson. — the student at her drafting table in the art room, pencil up, smiling round at us."""
    studio(T, S)
    drafting_table(T, (0.3, 3.4, 0), sheet=sketch_img(3))
    ca = T.Actor('carolyn', CAROLYN, at=(-0.55, 3.9, 0), h=1.8, face=1)
    tc = at(S, 'Carolyn', S.t0 + 0.1)
    ca.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'think').pose(tc + 0.15, 'wave').mood(tc + 0.15, 'happy').react(tc + 0.15, 'pop')
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (1.8, 0.6, 1.5), (-0.2, 3.9, 1.35))
    cam.orbit(S.t0, S.t1, (-0.2, 3.9, 1.35), start=(1.8, 0.6, 1.5), a1=math.degrees(math.atan2(0.6 - 3.9, 1.8 + 0.2)) - 16, radius1=2.7,
              height1=1.45)
    cam.focus(S.t0, (-0.5, 3.9, 1.4))


def s_sketches(T, S):
    """She sketches idea after idea. — top down on the drafting board: sheet after sheet of ideas drops onto the pile,
    a star, a bolt, wings, an arrow; the pencil keeps going."""
    T.sky((140, 176, 220), (236, 230, 214), 0.8)
    T.sun(60, -130, 2.6, (255, 240, 220))
    T.prop('board', T._box((3.2, 2.4, 0.06), off=(0, 0, -0.03)), (236, 232, 222), loc=(0, 0, 0), ol=0.01, rough=0.6)
    T.prop('tabletop', T._box((6, 5, 0.1), off=(0, 0, -0.11)), (150, 110, 70), loc=(0, 0, 0), ol=0.0, tex='wood', scale=3)
    T.lamp((0.6, -0.5, 1.6), 60, (255, 238, 210), 0.6)
    words = (('sketches', 0.18, 1), ('idea', 0.58, 1), ('after', 1.2, 1), ('idea.', 1.62, 2))
    rnd = random.Random(3)
    for k, (word, fb, n) in enumerate(words):
        t = max(S.at(word, n, S.t0 + fb), S.t0 + 0.18)
        sh = T.picture('sheet', sketch_img(k), 0.8, 0.6, loc=(0, 0, 0), rot=(math.radians(-90), 0, rnd.uniform(-0.5, 0.5)), thick=0.003)
        loc = (rnd.uniform(-0.35, 0.35), rnd.uniform(-0.25, 0.25), 0.004 + k * 0.004)
        drop(T, sh, t, loc, h=0.5, fall=0.18)
    pencil = T._link(bpy.data.objects.new('pencil', None))
    T.prop('pencilbody', T._cyl(0.012, 0.32, 6, axis='X'), (244, 196, 36), parent=pencil, ol=0.003)
    T.prop('penciltip', T._cyl(0.012, 0.05, 6, r2=0.001, axis='X', off=(0.18, 0, 0)), (230, 200, 150), parent=pencil, ol=0.002)
    pencil.rotation_euler = (0, math.radians(30), math.radians(150))
    for k in range(12):
        t = S.t0 + k * (S.t1 - S.t0) / 11
        T.key(pencil, 'location', t, (0.1 + 0.12 * math.sin(k * 1.7), -0.05 + 0.1 * math.cos(k * 2.3), 0.07 + 0.01 * (k % 2)))
    cam = T.Cam(lens=30, fstop=4)
    cam.key(S.t0, (0.0, -0.05, 1.9), (0.0, 0.0, 0.0), roll=-14).key(S.t1, (0.0, -0.04, 1.35), (0.0, 0.0, 0.0), roll=8)
    cam.focus(S.t0, (0, 0, 0.02))


def s_motion(T, S):
    """One looks like motion, — a wall pinned with all her sketches; the camera rushes past them to the one stroke
    that seems to move, and it pops off the wall on "motion,"."""
    studio(T, S, seed=6, pinned=False)
    rnd = random.Random(5)
    for k in range(18):
        x, z = -3.0 + (k % 6) * 1.05, 1.0 + (k // 6) * 0.78
        if k == 9:
            continue
        T.picture('wallsheet', sketch_img(k + 30), 0.78, 0.58, loc=(x, 5.88, z), rot=(0, rnd.uniform(-0.06, 0.06), 0), thick=0.003)
        T.prop('pin', T._sphere(0.015), (214, 38, 30), loc=(x, 5.86, z + 0.25), ol=0.0)
    tm = at(S, 'motion,', S.t0 + 0.7)
    best = T.picture('best', sketch_img('stroke'), 0.78, 0.58, loc=(0.15, 5.87, 1.78), thick=0.004)
    T.key(best, 'location', tm - 0.01, (0.15, 5.87, 1.78))
    T.key(best, 'location', tm + 0.16, (0.15, 5.6, 1.78))
    bounce(T, best, tm + 0.16, 1.15)
    sparkles(T, tm + 0.1, (0.15, 5.5, 1.78), n=16, r=0.7, seed=8)
    ca = T.Actor('carolyn', CAROLYN, at=(-1.7, 4.7, 0), h=1.8, face=1)
    ca.pose(S.t0, 'think').hold(S.t0, 'pen').mood(S.t0, 'think').pose(tm, 'point').mood(tm, 'starstruck').react(tm, 'idea')
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (-1.8, 1.0, 1.7), (-0.6, 5.9, 1.7)).key(tm, (-0.2, 3.6, 1.76), (0.15, 5.9, 1.78), lens=30)
    cam.key(S.t1, (0.1, 4.25, 1.78), (0.15, 5.8, 1.78), lens=34)
    cam.focus(S.t0, (-0.6, 5.9, 1.7)).focus(tm, (0.15, 5.7, 1.78))


def s_stroke(T, S):
    """…a simple curved stroke. — close on the paper: the marker draws the stroke in one sweep, belly first,
    flicking up into the tail on "stroke."."""
    T.sky((140, 176, 220), (236, 230, 214), 0.8)
    T.sun(55, -130, 2.6, (255, 240, 220))
    T.prop('paper', T._box((2.4, 1.8, 0.01)), PAPER, loc=(0, 0, 0), ol=0.0, rough=0.9)
    T.prop('tabletop', T._box((6, 5, 0.1), off=(0, 0, -0.06)), (150, 110, 70), loc=(0, 0, 0), ol=0.0, tex='wood', scale=3)
    t0 = at(S, 'simple', S.t0 + 0.13)
    t1 = at(S, 'stroke.', S.t0 + 1.1) + 0.12
    w = 0.62
    root, parts = stroke(T, (0.0, 0.0, 0.012), w=w, color=INK, name='ink', rot=(math.radians(-90), 0, 0), t_draw=t0, dur=t1 - t0, depth=0.006,
                         segs=24, ol=0.0)
    o, inn = stroke_outline(24)
    mk = T._link(bpy.data.objects.new('marker', None))
    T.prop('mbody', T._cyl(0.04, 0.42, 16, off=(0, 0, 0.26)), (30, 30, 34), parent=mk, ol=0.005, rough=0.4)
    T.prop('mcap', T._cyl(0.042, 0.1, 16, off=(0, 0, 0.44)), (214, 38, 30), parent=mk, ol=0.004, rough=0.4)
    T.prop('mtip', T._cyl(0.02, 0.05, 12, r2=0.008, off=(0, 0, 0.03)), INK, parent=mk, ol=0.002)
    mk.rotation_euler = (math.radians(22), math.radians(18), 0)
    for i in range(0, 25, 3):
        (ox, oz), (ix, iz) = o[i], inn[i]
        t = t0 + (t1 - t0) * i / 24
        T.key(mk, 'location', t, ((ox + ix) / 2 * w, (oz + iz) / 2 * w, 0.02))
    T.key(mk, 'location', t1 + 0.35, (o[-1][0] * w + 0.2, o[-1][1] * w + 0.1, 0.25))
    T.key(mk, 'location', S.t0, (o[0][0] * w - 0.05, 0.0, 0.25))
    cam = T.Cam(lens=34, fstop=3.2)
    cam.key(S.t0, (-0.5, -1.2, 1.4), (-0.2, 0.0, 0.0), roll=4).key(S.t1, (0.2, -0.9, 1.15), (0.15, 0.0, 0.0), roll=-3)
    cam.focus(S.t0, (0, 0, 0.0))


def s_reaction(T, S):
    """Knight's reaction? — back in his office he holds the sketch at arm's length; a big red question mark pops
    over his head."""
    knight_office(T, S, seed=5)
    tr = at(S, 'reaction?', S.t0 + 0.3)
    kn = T.Actor('knight', KNIGHT, at=(-0.2, 2.6, 0), h=1.95, face=-1)
    kn.pose(S.t0, 'hold').hold(S.t0, 'pad').mood(S.t0, 'deadpan').pose(tr, 'think').mood(tr, 'confused').react(tr, 'lean')
    qb, L = gilded(T, '?', (-0.15, 2.5, 2.05), h=0.7, depth=0.14, name='qmark', color=(214, 38, 30))
    pop_in(T, qb, tr + 0.05, dur=0.25)
    T.key(qb, 'rotation_euler', tr + 0.05, (0, 0, -0.3))
    T.key(qb, 'rotation_euler', S.t1, (0, 0, 0.3))
    cam = T.Cam(lens=30, fstop=2.6)
    cam.key(S.t0, (1.4, -0.6, 1.5), (0.0, 2.6, 1.85), roll=-6).key(S.t1, (0.8, 0.3, 1.6), (0.0, 2.6, 1.9), roll=4, lens=34)
    cam.focus(S.t0, (-0.2, 2.6, 1.5))


def s_dontlove(T, S):
    """"I don't love it," — close: he shrugs, flat-faced, the sketch on the desk in front of him."""
    knight_office(T, S, seed=5)
    T.picture('desksketch', sketch_img('stroke'), 0.5, 0.375, loc=(0.2, 1.45, 1.065), rot=(math.radians(-90), 0, 0.15), thick=0.003)
    kn = T.Actor('knight', KNIGHT, at=(0.0, 2.45, 0), h=1.95, face=-1)
    tl = at(S, 'love', S.t0 + 0.4)
    kn.pose(S.t0, 'fold').mood(S.t0, 'deadpan').talk(S.span()).pose(tl, 'shrug').mood(tl, 'deadpan').react(tl, 'nod')
    cam = T.Cam(lens=36, fstop=2.2)
    cam.key(S.t0, (0.35, 0.2, 1.62), (0.0, 2.45, 1.7)).key(S.t1, (0.3, 0.7, 1.64), (0.0, 2.45, 1.72), lens=40)
    cam.focus(S.t0, (0.0, 2.45, 1.7))


def s_grow(T, S):
    """…but maybe it will grow on me. — the little pot on his desk sprouts, and its leaves are curved strokes, one
    after another, until it is a whole bush on "grow"; he leans in with a smirk."""
    knight_office(T, S, seed=5)
    pot = (0.3, 1.55, 1.06)
    T.prop('pot', T._cyl(0.11, 0.18, 24, r2=0.08, off=(0, 0, 0.09)), (190, 95, 60), loc=pot, ol=0.006, rough=0.7)
    T.prop('soil', T._cyl(0.1, 0.02, 24, off=(0, 0, 0.17)), (70, 50, 36), loc=pot, ol=0.0)
    stem = T.prop('stem', T._cyl(0.01, 0.5, 8, off=(0, 0, 0.25)), (60, 120, 60), loc=(pot[0], pot[1], pot[2] + 0.17), ol=0.003)
    tg = at(S, 'grow', S.t0 + 1.0)
    T.key(stem, 'scale', S.t0 + 0.2, (1, 1, 0.05))
    T.key(stem, 'scale', tg, (1, 1, 1))
    leaf = T.paint('leafm', (70, 150, 60), rough=0.5)
    rnd = random.Random(7)
    for k in range(9):
        z = 0.08 + k * 0.05
        side = -1 if k % 2 else 1
        r, _ = stroke(T, (pot[0], pot[1], pot[2] + 0.17 + z), w=0.08 + 0.01 * (k % 3), name='leaf', mat=leaf, depth=0.006, segs=6, ol=0.002,
                      rot=(0, math.radians(side * rnd.uniform(10, 40)), math.radians(rnd.uniform(-60, 60))))
        r.scale = (side, 1, 1)
        tk = S.t0 + 0.3 + (tg - S.t0 - 0.3) * k / 8
        pop_in(T, r, tk, s=(side, 1, 1), dur=0.18)
    sparkles(T, tg + 0.05, (pot[0], pot[1] - 0.1, pot[2] + 0.5), n=12, r=0.4, seed=9)
    kn = T.Actor('knight', KNIGHT, at=(-0.65, 2.3, 0), h=1.95, face=1)
    kn.pose(S.t0, 'think').mood(S.t0, 'think').talk(S.span()).pose(tg, 'present').mood(tg, 'smug').react(tg, 'lean')
    cam = T.Cam(lens=32, fstop=2.2)
    cam.key(S.t0, (0.6, 0.35, 1.3), (0.2, 1.6, 1.3)).key(S.t1, (0.45, 0.7, 1.4), (0.1, 1.8, 1.5), lens=36)
    cam.focus(S.t0, (pot[0], pot[1], pot[2] + 0.3))


def s_bill(T, S):
    """She sends him a bill for $35. — the typewriter clacks, the invoice climbs out of the roller line by line,
    and TOTAL $35.00 arrives in red."""
    studio(T, S, seed=8)
    K.desk((0, 2.2, 0), w=2.4, color=(140, 96, 60))
    tw = T._link(bpy.data.objects.new('typewriter', None))
    tw.location = (0.0, 2.1, 1.05)
    body = (60, 110, 104)
    T.prop('twbody', T._box((0.62, 0.44, 0.14), off=(0, 0, 0.07), bevel=0.03), body, parent=tw, ol=0.008, rough=0.35)
    T.prop('twback', T._box((0.62, 0.18, 0.12), off=(0, 0.14, 0.18), bevel=0.03), body, parent=tw, ol=0.008, rough=0.35)
    T.prop('platen', T._cyl(0.045, 0.72, 20, axis='X', off=(0, 0.16, 0.27)), (30, 30, 34), parent=tw, ol=0.005, rough=0.5)
    km = T.paint('twkey', (240, 236, 226), rough=0.4)
    for r in range(4):
        for c in range(10 - (r % 2)):
            T.mesh('twkey', T._cyl(0.017, 0.02, 10), km, loc=(-0.26 + c * 0.057 + (r % 2) * 0.028, -0.17 + r * 0.05, 0.15 + r * 0.012), parent=tw)
    tsend = at(S, 'sends', S.t0 + 0.12)
    tb = at(S, 'for', S.t0 + 0.9)
    paper = T.picture('invoice', invoice_img(), 0.4, 0.57, loc=(0, 0.2, 0.3), parent=tw, rot=(math.radians(-12), 0, 0), thick=0.002)
    T.key(paper, 'location', S.t0, (0, 0.2, 0.06))
    T.key(paper, 'location', tb + 0.6, (0, 0.2, 0.5))
    T.key(paper, 'location', S.t1, (0, 0.2, 0.52))
    sparkles(T, tb + 0.7, (0.05, 2.25, 1.8), n=12, r=0.45, seed=10, size=0.01)
    ca = T.Actor('carolyn', CAROLYN, at=(-0.9, 2.9, 0), h=1.8, face=1)
    ca.pose(S.t0, 'work').mood(S.t0, 'determined').pose(tb + 0.5, 'present').mood(tb + 0.5, 'smug').react(tsend, 'nod')
    cam = T.Cam(lens=32, fstop=2.4)
    cam.key(S.t0, (0.7, 0.6, 1.55), (0.0, 2.2, 1.35)).key(S.t1, (0.4, 1.0, 1.62), (0.0, 2.3, 1.55), lens=38)
    cam.focus(S.t0, (0.0, 2.1, 1.4)).focus(tb, (0.0, 2.3, 1.6))


def s_onshoes(T, S):
    """The swoosh goes on the shoes. — a factory line of plain white shoes; one press after another slams down,
    and each lifts off to leave a red stroke on the shoe."""
    T.sky((150, 170, 200), (230, 226, 214), 0.6)
    T.sun(40, -140, 1.6, (255, 236, 210))
    K.room(16, 12, 5.0, wall=(190, 196, 200), floor=(120, 120, 124), floor_tex='noise', at=(0, -3, 0))
    for x in (-4.5, 0, 4.5):
        K.pendant((x, 2.4, 5.0), drop=1.4, color=(60, 70, 80), energy=120)
    T.prop('belt', T._box((10, 0.8, 0.1), off=(0, 0, 0.85)), (50, 52, 58), loc=(0, 2.0, 0), ol=0.01, rough=0.6)
    T.prop('beltbase', T._box((10.2, 0.7, 0.8), off=(0, 0, 0.4)), (100, 110, 120), loc=(0, 2.0, 0), ol=0.012, rough=0.5)
    shoe_wall(T, -7.5, -2.0, 6.6, rows=14, seed=9)
    shoe_wall(T, 2.0, 7.5, 6.6, rows=14, seed=10)
    words = (('swoosh', 0.36), ('goes', 0.72), ('on', 1.16), ('shoes.', 1.46))
    xs = (-2.1, -0.7, 0.7, 2.1)
    for k, ((word, fb), x) in enumerate(zip(words, xs)):
        t = max(at(S, word, S.t0 + fb), S.t0 + 0.2)
        sneaker(T, (x, 2.0, 0.9), s=0.62, name='line%d' % k, t_draw=t + 0.03, dur=0.02)
        press = T._link(bpy.data.objects.new('press', None))
        T.prop('ram', T._box((0.12, 0.12, 2.0), off=(0, 0, 1.4)), (170, 176, 184), parent=press, ol=0.008, rough=0.3)
        T.prop('head', T._box((0.76, 0.5, 0.42), off=(0, 0, 0.21), bevel=0.02), (230, 150, 40), parent=press, ol=0.012, rough=0.4)
        T.prop('frame', T._box((0.9, 0.12, 0.12)), (70, 74, 80), loc=(x, 2.0, 3.6), ol=0.008)
        up, down = (x, 2.0, 1.75), (x, 2.0, 0.9)
        T.key(press, 'location', S.t0, up)
        T.key(press, 'location', t - 0.09, up)
        T.key(press, 'location', t, down, 'LINEAR')
        T.key(press, 'location', t + 0.04, down)
        T.key(press, 'location', t + 0.16, up)
        sparkles(T, t + 0.27, (x + 0.05, 1.7, 1.15), n=8, r=0.35, seed=k)
    for i, x in enumerate((-4.0, 4.0)):
        wk = T.Actor(f'worker{i}', dict(FOLK(i + 3), outfit='labcoat', coat='#e8e8e2'), at=(x, 3.2, 0), h=1.85, face=1 if x < 0 else -1)
        wk.pose(S.t0, 'work').mood(S.t0, 'happy').react(S.t0 + 1.2, 'nod')
    cam = T.Cam(lens=28, fstop=3.2)
    cam.key(S.t0, (-2.8, -0.6, 1.45), (-1.6, 2.0, 1.05)).key(S.t1, (2.2, -1.0, 1.35), (1.4, 2.0, 1.0))
    cam.focus(S.t0, (-1.6, 2.0, 1.0)).focus(S.t1, (2.0, 2.0, 1.0))


def shop_row(T, S, seed=12):
    """A sunny 1970s Portland shopping street running along X: storefronts facing -Y (the hero shop at x = 0 with no
    board of its own), a sidewalk, parked 1970s cars, traffic, the downtown towers behind."""
    W.day(T, seed=seed)
    T.ground(400, (120, 150, 90), (96, 130, 70), tex='ground', scale=0.08, z=-0.02)
    K.road([(-90, -5.5), (90, -5.5)], width=7, color=(76, 76, 82))
    K.sidewalk(-60, 60, -2.0, 0.0)
    shops = ((-19.0, 'RECORDS', (196, 70, 40), 'brick', (226, 200, 170)), (-9.5, 'DINER', (40, 120, 110), 'plain', (236, 226, 190)),
             (9.5, 'BOOKS', (60, 90, 150), 'siding', (226, 214, 180)), (19.0, 'COFFEE', (120, 70, 40), 'brick', (180, 90, 70)))
    for k, (x, sign, sc, walls, wall) in enumerate(shops):
        K.building(at=(x, 0, 0), w=9, d=7, h=4.2 + (k % 2) * 1.2, wall=wall, trim=sc, roof=(90, 70, 60), windows=3, door=True, walls=walls,
                   sign=sign, sign_color=(sc, (255, 245, 225)), flowers=True, chimney=False, seed=seed + k)
    K.building(at=(0, 0, 0), w=9, d=7, h=4.2, wall=(236, 226, 206), trim=(196, 60, 46), roof=(90, 70, 60), windows=3, door=True,
               walls='brick', flowers=True, chimney=False, signs=0, seed=6)
    W.V.skyline(center=(0, 40), arc=(-80, 80), radius=(26, 150), era='1970s', seed=seed, tall=0.5, name='shopcity', keep=lambda x, y: y > 12)
    cols = ((204, 168, 56), (150, 42, 36), (62, 100, 150), (232, 226, 212))
    for k, x in enumerate((-15.0, -5.5, 7.0, 15.5)):
        K.sedan((x, -2.85, 0), color=cols[k], kind='seventies', yaw=math.radians(90 if k % 2 else -90), name='parked')
    W.V.street_traffic((-90, -5.5, 0), (90, -5.5, 0), n=3, era='1970s', seed=seed, lanes=1.4, name='shopcars', t=(S.t0, S.t1))
    W.V.crowd((-40, -0.8, 0.1), (40, -0.8, 0.1), n=8, era='1970s', width=0.9, seed=seed, name='shopwalk', t=(S.t0, S.t1))


def s_nike(T, S):
    """The company becomes Nike, — the shop on a sunny 1970s street: the old painted board drops off the front on
    "becomes", and plain block letters rise over the roof on "Nike,"."""
    shop_row(T, S)
    tb = at(S, 'becomes', S.t0 + 1.1)
    tn = at(S, 'Nike,', S.t0 + 1.8)
    old = T._link(bpy.data.objects.new('oldsignpivot', None))
    old.location = (0, -0.15, 4.3)
    T.picture('oldsign', paint2d.sign('BLUE RIBBON SPORTS', 1400, 300, bg=(40, 70, 140), fg=(250, 246, 236), border=(250, 246, 236)), 6.4, 1.37,
              loc=(0, 0, 0.68), parent=old, frame=(60, 40, 30))
    T.key(old, 'rotation_euler', tb, (0, 0, 0))
    T.key(old, 'rotation_euler', tb + 0.3, (math.radians(100), 0, 0))
    T.key(old, 'location', tb + 0.12, (0, -0.15, 4.3))
    T.key(old, 'location', tb + 0.5, (0, -0.5, 0.3))
    show(T, old, -1.0, tb + 0.52)
    base = T._link(bpy.data.objects.new('nikebase', None))
    base.location = (0, 0.7, 4.3)
    L = W.letters3d(T, 'NIKE', (0, 0, 0), h=2.2, depth=0.45, color=RED, name='nikel', bulbs=5, bulb_on=tn)
    L[0][1].parent.parent = base
    for k, (_, ob) in enumerate(L):
        x, y = ob.location.x, ob.location.y
        T.key(ob, 'location', S.t0, (x, y, -2.6))
        T.key(ob, 'location', tn + k * 0.06, (x, y, -2.6))
        T.key(ob, 'location', tn + k * 0.06 + 0.22, (x, y, 0.15))
        T.key(ob, 'location', tn + k * 0.06 + 0.32, (x, y, 0.0))
    poof(T, tb + 0.5, (0, -0.6, 0.3), n=10, r=1.0, seed=6, color=(214, 214, 220))
    sparkles(T, tn + 0.3, (0, 0.4, 5.4), n=16, r=1.6, seed=7, size=0.04)
    kn = T.Actor('knight', KNIGHT, at=(-1.7, -1.3, 0), h=1.95, face=1)
    kn.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(tn, 'cheer').mood(tn, 'laugh').react(tn, 'jump')
    cam = T.Cam(lens=30, fstop=5)
    cam.key(S.t0, (2.2, -12.0, 1.5), (0.0, 0.0, 3.4)).key(tn, (1.2, -10.8, 1.6), (0.0, 0.0, 4.2))
    cam.key(S.t1, (0.6, -8.6, 2.6), (0.0, 0.6, 4.6), lens=26)
    cam.focus(S.t0, (0, 0, 3)).focus(tn, (0, 1.5, 5))


def s_biggest(T, S):
    """…one of the biggest sports brands — a stadium at dusk: runners in white shoes with red strokes tear down the
    track, the stands roaring, the big screen showing the stroke; the camera races alongside."""
    stadium(T, S)
    lanes = (-3.6, -2.4, -1.2, 0.0)
    for i, x in enumerate(lanes):
        r = T.Actor(f'runner{i}', RUNNER(i), at=(x, -4.0, 0), h=1.85, face=1)
        speed = 8.4 + i * 0.35
        r.walk(S.t0, S.t1 + 0.3, [(x, -6.0 + i * 0.5), (x, -6.0 + i * 0.5 + speed * (S.t1 + 0.3 - S.t0))])
        r.mood(S.t0, ('determined', 'shout', 'determined', 'happy')[i]).react(S.t0 + 0.5 + i * 0.2, 'speed')
    cam = T.Cam(lens=24, fstop=5)
    d = S.t1 - S.t0
    cam.key(S.t0, (4.2, -9.0, 1.6), (-1.8, -2.0, 1.2)).key(S.t1, (4.4, -9.0 + 8.6 * d, 2.4), (-1.8, -2.0 + 8.6 * d + 2.0, 1.4))
    cam.focus(S.t0, (-1.8, -3.0, 1.0)).focus(S.t1, (-1.8, -3.0 + 8.6 * d, 1.0))


def s_earth(T, S):
    """…on Earth. — the planet turning, white shoes with red strokes orbiting it; on "Earth." they flash."""
    W.planet_earth(T, S.t0, S.t1, loc=(0, 8, 1.6), r=2.2, balls=0, seed=4)
    te = at(S, 'Earth.', S.t0 + 0.4)
    rnd = random.Random(12)
    for k in range(8):
        piv = T._link(bpy.data.objects.new('shoeorbit', None))
        piv.location = (0, 8, 1.6)
        piv.rotation_euler = (0.35 + rnd.uniform(-0.2, 0.2), rnd.uniform(-0.25, 0.25), 0)
        a0 = k * 2 * math.pi / 8
        sh, _ = sneaker(T, (3.3 * math.cos(a0), 3.3 * math.sin(a0), 0), s=0.6, yaw=a0 + math.pi / 2, parent=piv, name='orb%d' % k)
        T.key(piv, 'rotation_euler', S.t0, (piv.rotation_euler[0], piv.rotation_euler[1], 0), 'LINEAR')
        T.key(piv, 'rotation_euler', S.t1, (piv.rotation_euler[0], piv.rotation_euler[1], 1.1), 'LINEAR')
        bounce(T, sh, te + k * 0.03, 0.6)
    sparkles(T, te, (0, 6.0, 1.6), n=24, r=2.6, seed=13)
    cam = T.Cam(lens=30, fstop=8)
    cam.key(S.t0, (0.6, -3.6, 2.4), (0, 8, 1.6)).key(S.t1, (-0.4, -1.4, 2.0), (0, 8, 1.6), lens=26)
    cam.focus(S.t0, (0, 6, 1.6))


def s_1983(T, S):
    """In 1983, — the gold 1983 crashes onto the lawn of a 1980s office campus in the Oregon sun, boxy cars parked
    along the drive."""
    W.day(T, seed=14, backdrop='hills')
    T.ground(400, (100, 150, 80), (84, 130, 66), tex='ground', scale=0.12, z=-0.02)
    K.hills(600, 60, 12, 0.012, (100, 150, 80), (80, 126, 64), center=(0, 40), seed=14)
    T.prop('hq', T._box((36, 14, 9), off=(0, 7, 4.5)), (196, 190, 180), loc=(0, 22, 0), ol=0.02, rough=0.6)
    T.picture('hqglass', facade_img(14, w=2400, h=600, floors=3), 35.6, 8.6, loc=(0, 21.97, 4.5), thick=0.01, rough=0.15)
    K.road([(-60, 14), (60, 14)], width=7, color=(80, 80, 86))
    cols = ((176, 30, 34), (232, 234, 238), (40, 70, 130), (140, 146, 154), (196, 112, 40))
    for k, x in enumerate((-10.0, -5.0, 5.0, 10.0, 15.0)):
        K.sedan((x, 17.0, 0), color=cols[k], kind=('sedan', 'hatch', 'wagon', 'coupe', 'sedan')[k], yaw=math.radians(90), name='car83')
    for k, x in enumerate(range(-24, 25, 6)):
        K.tree((x, 10.0 + (k % 2) * 1.2, 0), s=1.6, kind='round', seed=k + 50)
    ty = max(at(S, '1983,', S.t0 + 0.26), S.t0 + 0.26)
    crash_year(T, '1983', (0.0, 5.5, 0), ty, h=1.5, name='y1983')
    poof(T, ty, (0.0, 5.3, 0.1), n=12, r=1.3, seed=3, color=(200, 214, 170))
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (-1.2, -2.6, 0.55), (0.0, 5.5, 1.2)).key(S.t1, (-0.8, -1.3, 0.7), (0.0, 5.5, 1.1))
    cam.focus(S.t0, (0, 5.5, 0.8))
    cam.shake(0.01, 3.0)


def s_surprise(T, S):
    """Knight surprises her — an office party: balloons, a banner; he steps out with a wrapped box and she gasps."""
    W.office(T, calendar=None, window='city', seed=15)
    T.picture('banner', paint2d.sign('SURPRISE!', 1600, 300, bg=(214, 38, 30), fg=(255, 245, 225), border=(255, 245, 225)), 3.2, 0.6,
              loc=(0.5, 6.84, 2.75), thick=0.01)
    rnd = random.Random(16)
    for k in range(9):
        x, y = rnd.uniform(-3.5, 3.5), rnd.uniform(4.5, 6.4)
        col = ((214, 38, 30), (244, 196, 36), (63, 143, 216), (60, 170, 90), (240, 120, 180))[k % 5]
        b = T.prop('balloon', T._sphere(0.18, scale=(1, 1, 1.2)), col, loc=(x, y, rnd.uniform(2.3, 3.0)), ol=0.005, rough=0.25)
        T.prop('bstring', T._box((0.004, 0.004, 0.9), off=(0, 0, -0.62)), (240, 240, 240), parent=b, ol=0.0)
        T.key(b, 'location', S.t0, tuple(b.location))
        T.key(b, 'location', S.t1, (b.location.x, b.location.y, b.location.z + 0.08))
    tsur = at(S, 'surprises', S.t0 + 0.08)
    box = T._link(bpy.data.objects.new('gift', None))
    box.location = (0.0, 1.25, 1.05)
    T.prop('giftbox', T._box((0.36, 0.36, 0.28), off=(0, 0, 0.14)), (40, 90, 170), parent=box, ol=0.006, rough=0.4)
    T.prop('ribbon1', T._box((0.37, 0.06, 0.29), off=(0, 0, 0.14)), (244, 196, 36), parent=box, ol=0.0)
    T.prop('ribbon2', T._box((0.06, 0.37, 0.29), off=(0, 0, 0.14)), (244, 196, 36), parent=box, ol=0.0)
    T.prop('bow', T._sphere(0.06, scale=(1.6, 0.6, 0.8)), (244, 196, 36), loc=(0, 0, 0.31), parent=box, ol=0.003)
    pop_in(T, box, tsur, dur=0.24)
    confetti(T, tsur + 0.05, (0, 1.1, 1.4), n=36, r=1.6, seed=17)
    kn = T.Actor('knight', KNIGHT83, at=(0.62, 0.85, 0), h=1.95, face=-1)
    kn.pose(S.t0, 'present').mood(S.t0, 'mischief').react(tsur, 'jump').mood(tsur, 'laugh')
    ca = T.Actor('carolyn', CAROLYN83, at=(-0.62, 0.8, 0), h=1.8, face=1)
    ca.pose(S.t0, 'idle').mood(S.t0, 'neutral').pose(tsur + 0.1, 'headhold').mood(tsur + 0.1, 'starstruck').react(tsur + 0.1, 'shock')
    for i, x in enumerate((-2.8, 2.6)):
        f = T.Actor(f'guest{i}', FOLK(i + 4), at=(x, 4.4, 0), h=1.85, face=1 if x < 0 else -1)
        f.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(tsur + 0.1 * i, 'jump')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (0.0, -2.8, 1.6), (0.0, 1.4, 1.5)).key(S.t1, (0.05, -1.9, 1.5), (0.0, 1.2, 1.4), lens=28)
    cam.focus(S.t0, (0, 0.9, 1.4))


def s_ring(T, S):
    """…with a gold swoosh ring with a diamond — close on a velvet box: it opens on "gold", the ring turns to show
    the gold stroke on top, and the diamond flashes on "diamond"."""
    T.sky((14, 12, 18), (34, 28, 36), 0.15)
    T.sun(50, -30, 0.6, (255, 236, 210))
    T.prop('velvetcloth', T._box((6, 6, 0.1), off=(0, 0, -0.05)), (70, 20, 36), loc=(0, 0, 0), ol=0.0, tex='noise', rough=0.9, scale=8)
    T.lamp((0.3, -0.6, 1.0), 120, (255, 240, 220), 0.4)
    T.lamp((-0.6, 0.4, 0.6), 50, (255, 200, 140), 0.4)
    glow = T.flat('ringbokeh', (255, 220, 160), 4.0)
    rnd = random.Random(18)
    for k in range(16):
        T.mesh('bokeh', T._sphere(rnd.uniform(0.02, 0.05)), glow, loc=(rnd.uniform(-2.0, 2.0), rnd.uniform(1.6, 3.0), rnd.uniform(0.1, 1.4)))
    tg, tsw, td = at(S, 'gold', S.t0 + 0.06), at(S, 'swoosh', S.t0 + 0.44), at(S, 'diamond', S.t0 + 1.6)
    vel = (24, 40, 110)
    T.prop('rbox', T._box((0.3, 0.3, 0.14), off=(0, 0, 0.07), bevel=0.02), vel, loc=(0, 0, 0), ol=0.004, tex='noise', scale=20, rough=0.95)
    T.prop('rslot', T._box((0.22, 0.22, 0.02), off=(0, 0, 0.14)), (230, 226, 216), loc=(0, 0, 0), ol=0.0, rough=0.9)
    lid = T._link(bpy.data.objects.new('rlid', None))
    lid.location = (0, 0.15, 0.14)
    T.prop('rlidbox', T._box((0.3, 0.3, 0.07), off=(0, -0.15, 0.035), bevel=0.02), vel, parent=lid, ol=0.004, tex='noise', scale=20, rough=0.95)
    T.key(lid, 'rotation_euler', tg - 0.02, (0, 0, 0))
    T.key(lid, 'rotation_euler', tg + 0.3, (math.radians(-108), 0, 0))
    T.key(lid, 'rotation_euler', tg + 0.4, (math.radians(-100), 0, 0))
    ring = T._link(bpy.data.objects.new('ring', None))
    ring.location = (0, 0, 0.2)
    gold = T.paint('ringgold', GOLD, rough=0.18, spec=0.95)
    T.mesh('band', W._torus(0.055, 0.01, seg=48, rs=12), gold, parent=ring, rot=(math.radians(90), 0, 0))
    sw, _ = stroke(T, (0, -0.012, 0.07), w=0.05, name='ringmark', mat=gold, depth=0.012, segs=8, ol=0.001, parent=ring)
    dia = T.mesh('diamond', T._sphere(0.0085, seg=6, rings=3), T.paint('dia', (200, 226, 255), rough=0.0, spec=1.0), loc=(-0.03, -0.024, 0.07), parent=ring,
                 smooth=False)
    for k in range(4):  # the claws that hold it
        a = k * math.pi / 2 + 0.6
        T.mesh('claw', T._box((0.002, 0.002, 0.008)), gold, loc=(-0.03 + math.cos(a) * 0.008, -0.024 + math.sin(a) * 0.008, 0.066), parent=ring)
    T.key(ring, 'rotation_euler', tg, (0, 0, -0.9))
    T.key(ring, 'rotation_euler', tsw, (0, 0, -0.1))
    T.key(ring, 'rotation_euler', S.t1, (0, 0, 0.25))
    sparkles(T, tsw, (0, -0.03, 0.24), n=10, r=0.09, seed=19, size=0.0035)
    star = T.mesh('diastar', T._box((0.05, 0.001, 0.002)), T.flat('diaglint', (255, 255, 255), 12.0), loc=(-0.03, -0.035, 0.27), smooth=False)
    star2 = T.mesh('diastar', T._box((0.002, 0.001, 0.05)), T.flat('diaglint', (255, 255, 255), 12.0), loc=(-0.03, -0.035, 0.27), smooth=False)
    for st in (star, star2):
        T.key(st, 'scale', td - 0.01, (0.001,) * 3)
        T.key(st, 'scale', td + 0.08, (1.0, 1.0, 1.0))
        T.key(st, 'scale', td + 0.6, (0.001,) * 3)
        T.key(st, 'rotation_euler', td, (0, 0, 0))
        T.key(st, 'rotation_euler', td + 0.6, (0, 0.8, 0))
    sparkles(T, td, (-0.03, -0.035, 0.27), n=12, r=0.1, seed=20, color=(236, 246, 255), size=0.003)
    cam = T.Cam(lens=60, fstop=5.6)
    cam.key(S.t0, (0.25, -0.75, 0.42), (0, 0, 0.16)).key(tsw, (0.12, -0.5, 0.36), (0, 0, 0.22), lens=70)
    cam.key(S.t1, (-0.05, -0.36, 0.32), (-0.01, 0, 0.25), lens=80)
    cam.focus(S.t0, (0, 0, 0.18)).focus(tsw, (0, 0, 0.26))


def s_shares(T, S):
    """…and shares of Nike stock. — the share certificate slides across the desk, more stack under it, and a red
    arrow shoots up out of the frame on "stock."."""
    T.sky((150, 170, 200), (240, 220, 190), 0.6)
    T.sun(50, -140, 2.2, (255, 230, 200))
    T.prop('desktop', T._box((4, 3, 0.1), off=(0, 0, -0.05)), (110, 70, 45), loc=(0, 0, 0), ol=0.0, tex='wood', scale=3)
    tsh, tst = at(S, 'shares', S.t0 + 0.1), at(S, 'stock.', S.t0 + 1.1)
    for k in range(5):
        c = T.picture('cert', certificate_img(), 0.66, 0.456, rot=(math.radians(-90), 0, 0.05 * (k - 2)), thick=0.002)
        loc = (0.05 * (k % 2), 0.02 * k, 0.003 + k * 0.004)
        t = tsh + k * 0.09
        show(T, c, t - 0.2)
        T.key(c, 'location', t - 0.2, (loc[0] - 1.6, loc[1], loc[2]))
        T.key(c, 'location', t, loc)
    arrow = T._link(bpy.data.objects.new('arrow', None))
    arrow.location = (-0.3, 0.6, 0.0)
    T.prop('ashaft', T._box((0.1, 0.05, 0.9), off=(0, 0, 0.45)), (214, 38, 30), parent=arrow, ol=0.006)
    T.prop('ahead', T._cyl(0.17, 0.26, 3, r2=0.001, off=(0, 0, 1.0)), (214, 38, 30), parent=arrow, ol=0.006)
    arrow.rotation_euler = (0, math.radians(30), 0)
    T.key(arrow, 'scale', tst - 0.01, (1, 1, 0.001))
    T.key(arrow, 'scale', tst + 0.25, (1, 1, 1.3))
    T.key(arrow, 'scale', S.t1, (1, 1, 1.4))
    sparkles(T, tst + 0.2, (0.1, 0.6, 0.9), n=14, r=0.5, seed=21)
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (0.2, -0.9, 0.95), (0.0, 0.1, 0.05), roll=-5).key(tst, (0.2, -1.0, 0.8), (0.0, 0.3, 0.2), roll=0)
    cam.key(S.t1, (0.25, -1.25, 0.75), (0.1, 0.5, 0.55), lens=28, roll=3)
    cam.focus(S.t0, (0, 0, 0))


def s_sketch35(T, S):
    """A $35 sketch, — a museum gallery: the little sketch hangs alone in a heavy gold frame under a spotlight,
    a plaque saying what it cost; visitors lean in and one takes a picture."""
    T.sky((40, 40, 48), (60, 60, 70), 0.2)
    T.sun(50, -40, 0.4, (255, 240, 220))
    K.room(12, 10, 4.2, wall=(240, 238, 232), floor=(176, 150, 120), floor_tex='wood', at=(0, -2, 0))
    W.restyle_room((240, 238, 232), stripe=(232, 230, 224))
    T.prop('frame', T._box((1.5, 0.12, 1.2), bevel=0.04), GOLD, loc=(0, 6.84, 1.9), ol=0.012, rough=0.22)
    T.picture('framed', sketch_img('stroke'), 1.16, 0.87, loc=(0, 6.77, 1.9), thick=0.004)
    T.picture('plaque', plaque_img(), 0.42, 0.18, loc=(1.12, 6.87, 1.45), thick=0.01)
    T.lamp((0, 5.4, 3.6), 160, (255, 236, 210), 0.4)
    for x in (-4.2, 4.2):
        T.picture('otherart', sketch_img(int(x) + 50), 1.2, 0.9, loc=(x, 6.87, 1.9), thick=0.01, frame=(40, 40, 44))
    T.prop('rope', T._box((3.2, 0.03, 0.03), off=(0, 0, 0.8)), (150, 30, 36), loc=(0, 5.8, 0), ol=0.003)
    for x in (-1.6, 1.6):
        T.prop('stanchion', T._cyl(0.03, 0.9, 12, off=(0, 0, 0.45)), GOLD, loc=(x, 5.8, 0), ol=0.003, rough=0.25)
    ts = at(S, 'sketch,', S.t0 + 1.7)
    for i, (x, y, prop) in enumerate(((-1.3, 4.7, 'presscam'), (0.9, 4.5, None), (2.2, 4.1, None))):
        v = T.Actor(f'visitor{i}', FOLK(i + 5), at=(x, y, 0), h=1.85, face=1 if x < 0 else -1, back=True)
        v.pose(S.t0, 'hold' if prop else ('think', 'point')[i % 2]).mood(S.t0, 'awe')
        if prop:
            v.hold(S.t0, prop)
            v.react(ts, 'pop')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (0.6, 0.8, 1.7), (0.0, 6.8, 1.85)).key(S.t1, (0.3, 3.2, 1.95), (0.0, 6.8, 1.9), lens=30)
    cam.focus(S.t0, (0, 6.7, 1.9))


def s_famous(T, S):
    """…now one of the most famous — night over a city of towers: billboards and screens everywhere showing just the
    stroke; the drone threads between them."""
    W.day(T, seed=22, night=True)
    T.ground(1000, (40, 40, 46), (30, 30, 36), tex='noise', scale=0.05, z=-0.02)
    W.V.skyline(center=(0, 40), arc=(-180, 180), radius=(22, 160), era='modern', seed=22, tall=1.0, name='nightcity', lights=1.0,
                keep=lambda x, y: not (abs(x) < 14 and -40 < y < 120))
    K.road([(0, -40), (0, 140)], width=12, color=(46, 46, 52))
    W.V.street_traffic((0, -40, 0), (0, 140, 0), n=10, era='modern', lights=1.0, seed=22, lanes=2.4, name='nightcars', t=(S.t0, S.t1))
    boards = (((-13, 20, 12), 90, (214, 38, 30), (250, 250, 246)), ((13, 34, 16), -90, (18, 18, 22), (250, 250, 246)),
              ((-13, 50, 20), 90, (250, 250, 246), (18, 18, 22)), ((13, 64, 10), -90, (40, 90, 170), (250, 250, 246)),
              ((0, 110, 26), 0, (214, 38, 30), (250, 250, 246)))
    for k, (loc, yaw, bg, fg) in enumerate(boards):
        T.picture('nboard', stroke_board_img(bg, fg), 12.0, 6.0, loc=loc, rot=(0, 0, math.radians(yaw)), emit=2.4, thick=0.1, frame=(30, 30, 34))
    tf = at(S, 'famous', S.t0 + 1.3)
    sparkles(T, tf, (0, 40, 14), n=24, r=6.0, seed=23)
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, (-3.0, -30.0, 30.0), (0, 60, 10.0))
    cam.fly(S.t0, S.t1, [(-3.0, -30.0, 30.0), (2.0, 0.0, 16.0), (0.0, 30.0, 12.0)], look=[(0, 60, 10.0), (0, 70, 14.0), (0, 110, 24.0)])


def s_ever(T, S):
    """…logos ever. — sunrise on a plaza: the stroke stands as a polished monument, people taking pictures; the camera
    cranes up as it catches the light on "ever."."""
    W.day(T, seed=24, evening=True)
    T.ground(400, (190, 184, 174), (170, 164, 154), tex='noise', scale=0.3, z=-0.02)
    W.V.skyline(center=(0, 30), arc=(-120, 120), radius=(40, 140), era='modern', seed=24, tall=0.8, name='plazacity')
    T.prop('plinth', T._box((5.6, 1.8, 0.8), off=(0, 0, 0.4), bevel=0.04), (206, 200, 190), loc=(0, 4.6, 0), ol=0.015, rough=0.6, tex='noise', scale=3)
    chrome = T.paint('monument', RED, rough=0.15, spec=0.9)
    root, _ = stroke(T, (0, 4.6, 1.8), w=2.6, name='monument', mat=chrome, depth=0.5, segs=16, ol=0.02, rot=(0, 0, 0))
    te = at(S, 'ever.', S.t0 + 0.6)
    T.key(root, 'rotation_euler', S.t0, (0, 0, -0.25))
    T.key(root, 'rotation_euler', S.t1, (0, 0, 0.15))
    sparkles(T, te, (1.8, 4.0, 2.9), n=20, r=1.2, seed=25)
    for i, (x, y) in enumerate(((-2.9, 2.4), (-1.9, 1.4), (1.9, 1.7), (3.0, 2.6))):
        p = T.Actor(f'tourist{i}', FOLK(i + 1), at=(x, y, 0), h=1.85, face=1 if x < 0 else -1)
        p.pose(S.t0, 'hold' if i % 2 == 0 else 'point').mood(S.t0, ('awe', 'starstruck', 'happy', 'wow')[i])
        if i % 2 == 0:
            p.hold(S.t0, 'presscam')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (1.0, -3.6, 1.0), (0, 4.6, 1.7)).key(S.t1, (0.4, -2.0, 2.3), (0, 4.6, 2.0), lens=22)
    cam.focus(S.t0, (0, 4.6, 1.8))


def s_legend(T, S):
    """Every legend has a — late at night she sits at her drafting table with that first sketch, a real window onto
    the city lights and the rain-wet street outside."""
    studio(T, S, seed=26, night=True)
    W.real_window((-0.3, 5.9, 1.75), w=1.4, h=1.8, view='snowtown', era='1970s', t=(S.t0 - 0.5, S.t1 + 0.5), seed=26, snow=False)
    drafting_table(T, (0.6, 3.6, 0), sheet=sketch_img('stroke'))
    T.lamp((0.0, 3.6, 1.6), 60, (255, 210, 150), 0.3)
    ca = T.Actor('carolyn', CAROLYN, at=(-0.3, 4.1, 0), h=1.8, face=1)
    ca.pose(S.t0, 'think').hold(S.t0, 'pen').mood(S.t0, 'love').look(S.t0, 0.5)
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (2.4, 0.9, 1.5), (-0.4, 4.6, 1.5)).key(S.t1, (1.7, 1.6, 1.55), (-0.5, 4.8, 1.55))
    cam.focus(S.t0, (-0.3, 4.1, 1.4))


def s_end(T, S):
    """…beginning. — back in the showroom: the stroke draws itself back off the shoe, the tag pops away, and the camera
    drifts back to exactly where the story began."""
    showroom(T, S)
    tb = at(S, 'beginning.', S.t0 + 0.1)
    hero_shoe(T, t_undraw=tb + 0.1, undur=0.6)
    price_tag(T, t_out=tb + 0.75)
    sparkles(T, tb + 0.1, (SHOE_AT[0] + 0.16, SHOE_AT[1] - 0.2, SHOE_AT[2] + 0.3), n=10, r=0.35, seed=27)
    cam = T.Cam(lens=LOOP_LENS, fstop=2.2)
    cam.key(S.t0, (0.9, -1.6, 0.95), (0.05, 0.0, 0.82), lens=40).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.focus(S.t0, (SHOE_AT[0], SHOE_AT[1] - 0.15, SHOE_AT[2] + 0.2))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.5, 'type': 'marker', 'gain': 0.4}, {'t': 0.86, 'type': 'sparkle', 'gain': 0.3},
                           {'t': 1.32, 'type': 'pop', 'gain': 0.35}]),
    shot(2.00, s_cash, trans='whip', sfx=[{'t': 2.05, 'type': 'whoosh', 'gain': 0.3}, {'t': 2.3, 'type': 'ding', 'gain': 0.5},
                                         {'t': 2.38, 'type': 'coins', 'gain': 0.35}]),
    shot(4.05, s_1971, trans='smash', sfx=[{'t': 4.08, 'type': 'street', 'gain': 0.2}, {'t': 4.31, 'type': 'boom', 'gain': 0.45}]),
    shot(5.60, s_portland, trans='whip', sfx=[{'t': 5.62, 'type': 'gust', 'gain': 0.25}, {'t': 5.7, 'type': 'pop', 'gain': 0.3},
                                             {'t': 6.38, 'type': 'pop', 'gain': 0.3}, {'t': 6.9, 'type': 'gulls', 'gain': 0.2}]),
    shot(7.50, s_teach, trans='cut', sfx=[{'t': 7.55, 'type': 'room', 'gain': 0.2}, {'t': 7.9, 'type': 'scratch', 'gain': 0.25},
                                         {'t': 8.62, 'type': 'tick', 'gain': 0.25}]),
    shot(9.10, s_psu, trans='whip', sfx=[{'t': 9.12, 'type': 'birds', 'gain': 0.2}, {'t': 9.24, 'type': 'pop', 'gain': 0.3},
                                        {'t': 9.64, 'type': 'pop', 'gain': 0.3}, {'t': 9.94, 'type': 'pop', 'gain': 0.3}]),
    shot(11.15, s_logo, trans='cut', sfx=[{'t': 11.2, 'type': 'tick', 'gain': 0.2}, {'t': 12.48, 'type': 'pop', 'gain': 0.4},
                                         {'t': 12.5, 'type': 'ding', 'gain': 0.25}]),
    shot(13.25, s_fast, trans='zoom', sfx=[{'t': 13.3, 'type': 'tick', 'gain': 0.35}, {'t': 13.4, 'type': 'zip', 'gain': 0.35},
                                          {'t': 13.6, 'type': 'paper', 'gain': 0.3}, {'t': 13.9, 'type': 'paper', 'gain': 0.25}]),
    shot(14.40, s_hires, trans='whip', sfx=[{'t': 14.45, 'type': 'whoosh', 'gain': 0.3}, {'t': 14.68, 'type': 'pin', 'gain': 0.35},
                                           {'t': 15.16, 'type': 'ding', 'gain': 0.3}, {'t': 15.86, 'type': 'footsteps', 'gain': 0.25}]),
    shot(16.50, s_carolyn, trans='cut', sfx=[{'t': 16.6, 'type': 'pen', 'gain': 0.3}, {'t': 16.8, 'type': 'pop', 'gain': 0.25}]),
    shot(18.20, s_sketches, trans='cut', sfx=[{'t': 18.38, 'type': 'paper', 'gain': 0.3}, {'t': 18.78, 'type': 'paper', 'gain': 0.3},
                                             {'t': 19.4, 'type': 'paper', 'gain': 0.3}, {'t': 19.82, 'type': 'paper', 'gain': 0.3}]),
    shot(20.95, s_motion, trans='whip', sfx=[{'t': 21.0, 'type': 'whoosh', 'gain': 0.3}, {'t': 21.72, 'type': 'boing', 'gain': 0.3},
                                            {'t': 21.8, 'type': 'sparkle', 'gain': 0.3}]),
    shot(22.55, s_stroke, trans='zoom', sfx=[{'t': 22.68, 'type': 'marker', 'gain': 0.45}, {'t': 23.7, 'type': 'swish', 'gain': 0.3}]),
    shot(24.75, s_reaction, trans='cut', sfx=[{'t': 24.8, 'type': 'paper', 'gain': 0.2}, {'t': 25.12, 'type': 'boing', 'gain': 0.3}]),
    shot(26.25, s_dontlove, trans='cut', sfx=[{'t': 26.3, 'type': 'crickets', 'gain': 0.25}]),
    shot(27.70, s_grow, trans='zoom', sfx=[{'t': 28.0, 'type': 'pop', 'gain': 0.2}, {'t': 28.4, 'type': 'pop', 'gain': 0.2},
                                          {'t': 28.74, 'type': 'shimmer', 'gain': 0.3}, {'t': 28.76, 'type': 'pop', 'gain': 0.3}]),
    shot(30.15, s_bill, trans='whip', sfx=[{'t': 30.2, 'type': 'whoosh', 'gain': 0.25}, {'t': 30.3, 'type': 'typewriter', 'gain': 0.4},
                                          {'t': 31.7, 'type': 'ding', 'gain': 0.4}, {'t': 31.75, 'type': 'sparkle', 'gain': 0.25}]),
    shot(32.90, s_onshoes, trans='smash', sfx=[{'t': 33.26, 'type': 'stamp', 'gain': 0.45}, {'t': 33.62, 'type': 'stamp', 'gain': 0.45},
                                              {'t': 34.06, 'type': 'stamp', 'gain': 0.45}, {'t': 34.36, 'type': 'stamp', 'gain': 0.5}]),
    shot(34.50, s_nike, trans='whip', sfx=[{'t': 34.55, 'type': 'street', 'gain': 0.2}, {'t': 36.1, 'type': 'crack', 'gain': 0.35},
                                          {'t': 36.32, 'type': 'thud', 'gain': 0.35}, {'t': 36.42, 'type': 'riser', 'gain': 0.3},
                                          {'t': 36.7, 'type': 'cheer', 'gain': 0.3}]),
    shot(37.00, s_biggest, trans='smash', sfx=[{'t': 37.02, 'type': 'crowd', 'gain': 0.35}, {'t': 37.1, 'type': 'footsteps', 'gain': 0.3},
                                              {'t': 38.4, 'type': 'cheer', 'gain': 0.35}]),
    shot(39.25, s_earth, trans='zoom', sfx=[{'t': 39.3, 'type': 'airy', 'gain': 0.25}, {'t': 39.66, 'type': 'shimmer', 'gain': 0.35}]),
    shot(40.70, s_1983, trans='smash', sfx=[{'t': 40.75, 'type': 'birds', 'gain': 0.2}, {'t': 40.96, 'type': 'boom', 'gain': 0.45}]),
    shot(42.15, s_surprise, trans='whip', sfx=[{'t': 42.3, 'type': 'pop', 'gain': 0.35}, {'t': 42.36, 'type': 'cheer', 'gain': 0.4},
                                              {'t': 42.5, 'type': 'gasp', 'gain': 0.3}]),
    shot(43.30, s_ring, trans='zoom', sfx=[{'t': 43.36, 'type': 'click', 'gain': 0.35}, {'t': 43.74, 'type': 'shimmer', 'gain': 0.3},
                                          {'t': 44.9, 'type': 'sparkle', 'gain': 0.45}, {'t': 44.92, 'type': 'ding', 'gain': 0.25}]),
    shot(46.05, s_shares, trans='whip', sfx=[{'t': 46.1, 'type': 'slide', 'gain': 0.3}, {'t': 46.3, 'type': 'paper', 'gain': 0.25},
                                            {'t': 47.16, 'type': 'slideup', 'gain': 0.35}, {'t': 47.3, 'type': 'coins', 'gain': 0.3}]),
    shot(47.55, s_sketch35, trans='cut', sfx=[{'t': 47.6, 'type': 'room', 'gain': 0.2}, {'t': 49.32, 'type': 'shutter', 'gain': 0.35}]),
    shot(50.15, s_famous, trans='whip', sfx=[{'t': 50.2, 'type': 'city', 'gain': 0.25}, {'t': 51.56, 'type': 'shimmer', 'gain': 0.3}]),
    shot(52.05, s_ever, trans='flash', sfx=[{'t': 52.1, 'type': 'riser', 'gain': 0.25}, {'t': 52.74, 'type': 'sparkle', 'gain': 0.4},
                                           {'t': 52.8, 'type': 'applause', 'gain': 0.3}]),
    shot(53.40, s_legend, trans='dissolve', sfx=[{'t': 53.45, 'type': 'night', 'gain': 0.2}, {'t': 54.2, 'type': 'pen', 'gain': 0.25}]),
    shot(55.45, s_end, trans='dissolve', sfx=[{'t': 55.6, 'type': 'reverse', 'gain': 0.3}, {'t': 56.2, 'type': 'pop', 'gain': 0.3}]),
]
