"""How the Times Square Ball Drop Started — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the
Rick's Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s.
Tonight's Times Square: the glowing crystal ball on its pole over a canyon of screens and the year in lights; the
newspaper owner's rocket bursting over the 1904 roof — and a giant BANNED stamp slamming down on the crate; the gold
1904 landing in Longacre Square among the carriages; a drone along the Brooklyn Bridge to the old skyline; movers
carrying the paper into its brand-new tower; the street sign spun from LONGACRE to TIMES SQ.; the calendar torn to
December 31; the owner at his desk behind flying front pages; rockets from the roof; the square packed below; the
council's gavel and the NO FIREWORKS notice; the idea bulb; the harbour, the tall ships, the time ball tower; ships
coming and going in a time-lapse; the captain's watch; a spyglass on the falling ball; the tower clock at the exact
hour; the year pages flying to 1907; the gold 1907 on the roof; the 700-pound ball on the workshop scale, its iron
cage and wood, its 100 bulbs lighting one by one; the glowing ball sliding down the pole at midnight; the street party;
the modern square with millions; the year flipping from 1908 to 2027; the last shot lands on the first frame (loop).

Same voice-over and word timings as ../times-square-ball-vox. Facts (as checked there): The New York Times moved into
the Times Tower in 1904 and Longacre Square was renamed Times Square; Adolph Ochs set off New Year's Eve fireworks from
the roof until the city banned them; harbour time balls dropped at an exact hour so ships could set their
chronometers; on 31 Dec 1907 a 700-pound iron-and-wood ball with 100 light bulbs dropped at midnight. The real person
stays a generic figure with no name card; no logos (plain lettering only); the modern screens show made-up ads.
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
    title='How the Times Square Ball Drop Started', slug='times-square-ball-25d',
    duration=59.0, voice='../times-square-ball-vox/voice.mp3', words='../times-square-ball-vox/words.json',
    music={'kit': 'toon', 'bpm': 120, 'root': 'G', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 2.3, 'mood': 'groove'}, {'from': 2.3, 'to': 5.4, 'mood': 'tense'},
                        {'from': 5.4, 'to': 14.95, 'mood': 'drive'}, {'from': 14.95, 'to': 24.1, 'mood': 'triumph'},
                        {'from': 24.1, 'to': 29.5, 'mood': 'sad'}, {'from': 29.5, 'to': 38.95, 'mood': 'groove'},
                        {'from': 38.95, 'to': 47.1, 'mood': 'tense'}, {'from': 47.1, 'to': 53.0, 'mood': 'triumph'},
                        {'from': 53.0, 'to': 59.0, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options) ----
OCHS = dict(outfit='suit', coat='#2a2f45', shirt='#f4efe4', tie='#c4371f', hair='side', hairColor='#6a5a4a', mustache='thick', skin='white')
OCHS_OUT = dict(OCHS, hat='bowler')
CAPTAIN = dict(outfit='coat', coat='#20408f', shirt='#f4efe4', hat='captain', beard='short', hairColor='#9a9a9a', skin='white')
COP = dict(outfit='uniform', coat='#1f3a7a', hat='police', mustache='thick', hairColor='#3a2a1a', skin='white')
OFFICIAL = dict(outfit='suit', coat='#3a3a40', shirt='#f4efe4', tie='#1b1612', hat='tophat', mustache='thick', hairColor='#8a8a8a', skin='white')


def SAILOR(i=0):
    return [dict(outfit='jacket', coat='#1f2a44', hat='beanie', hatColor='#1f2a44', beard='short', hairColor='#3a2a1a', skin='white'),
            dict(outfit='tee', coat='#e8e4d8', hat='cap', hatColor='#1f2a44', hair='short', hairColor='#8a4a1a', skin='tan'),
            dict(outfit='jacket', coat='#2a3a5a', hat='beanie', hatColor='#c4371f', mustache='thick', hairColor='#1b1612', skin='brown')][i % 3]


def WORKER(i=0):
    return [dict(outfit='apron', coat='#7a5a3a', shirt='#e8e0d0', hat='cap', hatColor='#4a4a52', mustache='thick', hairColor='#3a2a1a', skin='white'),
            dict(outfit='vest', coat='#5a4a3a', shirt='#d8d0c0', hat='cap', hatColor='#2a2a34', hair='short', hairColor='#1b1612', skin='brown'),
            dict(outfit='apron', coat='#3a4a5a', shirt='#e8e0d0', hair='messy', hairColor='#8a4a1a', beard='short', skin='tan')][i % 3]


def FOLK(i=0):
    """New Yorkers of the 1900s: bowlers and fedoras, long coats, long dresses."""
    return [dict(outfit='suit', coat='#3a3a44', hat='bowler', mustache='thick', hairColor='#3a2a1a', skin='white'),
            dict(outfit='dress', coat='#7a3a4a', hair='bun', hairColor='#6b4a32', skin='white'),
            dict(outfit='coat', coat='#5a4a3a', hat='fedora', hairColor='#1b1612', skin='brown'),
            dict(outfit='dress', coat='#2f5a4a', hair='bun', hairColor='#c8a060', skin='light'),
            dict(outfit='suit', coat='#4a3a2a', hat='bowler', beard='short', hairColor='#8a4a1a', skin='tan'),
            dict(outfit='coat', coat='#2a3048', hat='tophat', mustache='thick', hairColor='#2a1c14', skin='white'),
            dict(outfit='dress', coat='#8a6a3a', hair='bun', hairColor='#2a1c14', skin='brown'),
            dict(outfit='jacket', coat='#6a3a2a', hat='cap', hatColor='#4a4a52', hair='short', hairColor='#3a2a1a', skin='white')][i % 8]


def MODERN(i=0):
    """Tonight's crowd: puffer jackets, beanies, party hats."""
    return [dict(outfit='jacket', coat='#c4371f', hat='beanie', hatColor='#f2c94c', hair='short', hairColor='#1b1612', skin='brown'),
            dict(outfit='jacket', coat='#3f6ab8', hat='party', hair='long', hairColor='#8a4a1a', skin='white'),
            dict(outfit='coat', coat='#2a8a6a', hat='beanie', hatColor='#c4371f', hair='ponytail', hairColor='#1b1612', skin='tan'),
            dict(outfit='jacket', coat='#f2c94c', hat='party', hair='curly', hairColor='#2a1c14', skin='brown'),
            dict(outfit='coat', coat='#7a3a6a', hat='beanie', hatColor='#3f6ab8', hair='long', hairColor='#c8a060', skin='light'),
            dict(outfit='jacket', coat='#2a2a34', hat='party', hair='messy', hairColor='#3a2a1a', glasses='round', skin='white')][i % 6]


RED = (214, 38, 30)
GOLD = (240, 186, 50)
INK = (27, 22, 18)
PAPER = (246, 242, 230)
CREAM = (228, 214, 186)

# the Times Tower: its narrow front at y = 0 facing the square (-Y), the wedge widening to the north
BODY = ((-4.5, 0.0), (4.5, 0.0), (8.5, 24.0), (-8.5, 24.0))
CROWN = ((-3.7, 1.2), (3.7, 1.2), (7.1, 21.0), (-7.1, 21.0))
BODY_TOP, ROOF_Z, LANTERN_TOP = 56.0, 66.0, 72.0
LANT_Y = 12.0  # the lantern on the crown roof (6 × 6 m), the flagpole through it; the roof in front of it is open
POLE = (0.0, LANT_Y)
BALL_TOP, BALL_LOW, BALL_R = 86.0, 75.0, 2.2
YEAR_Z = 66.0 + 1.3  # the bottom of tonight's year numerals (on a stand, clear of the parapet)
LOOP_EYE, LOOP_AT, LOOP_LENS = (-6.0, -16.0, 73.0), (0.0, 9.0, 76.5), 26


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


def gilded(T, text, loc, h=2.0, depth=0.32, name='gold', yaw=0.0, color=GOLD, glow=0.0):
    """Big gilded block letters standing at loc; returns (base empty, [(char, letter)…])."""
    L = W.letters3d(T, text, loc, h=h, depth=depth, color=color, name=name, ol=0.02, yaw=yaw)
    gold = T.flat(name + 'gold', color, glow) if glow else T.paint(name + 'gold', color, rough=0.22, spec=0.85)
    for _, ob in L:
        ob.data.materials[0] = gold
    return L[0][1].parent, L


def crash_year(T, text, loc, t, h=1.2, color=GOLD, glow=0.0, name='year', yaw=0.0, fill=110.0):
    """A gold year that falls out of the sky and lands at loc on t."""
    base, L = gilded(T, text, loc, h=h, depth=h * 0.18, name=name, color=color, glow=glow, yaw=yaw)
    fx, fy = math.sin(yaw), -math.cos(yaw)  # the way the letters face: a warm key light in front of them
    T.lamp((loc[0] + fx * 2.6 * h + h * 0.6, loc[1] + fy * 2.6 * h, loc[2] + h * 1.2), fill * h * h, (255, 226, 170), h * 0.8)
    T.key(base, 'location', t - 0.25, (loc[0], loc[1], loc[2] + 7.0))
    T.key(base, 'location', t, loc)
    bounce(T, base, t)
    return base


def poof(T, t, loc, n=12, r=0.9, seed=5, name='poof', color=(246, 244, 240), lift=0.4, zs=0.8):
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
        s = rnd.uniform(0.1, 0.2) * r / 0.9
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


CONF = ((214, 38, 30), (244, 196, 36), (63, 143, 216), (60, 170, 90), (240, 120, 180), (250, 250, 246))


def confetti(T, t, loc, n=40, r=2.0, seed=4, name='confetti', size=1.0):
    """Paper confetti bursting up from loc at t and fluttering down."""
    rnd = random.Random(seed)
    mats = [T.paint(name + str(i), c, rough=0.6) for i, c in enumerate(CONF)]
    for k in range(n):
        p = T.mesh(name, T._box((0.05 * size, 0.005 * size, 0.03 * size)), mats[k % len(mats)], loc=loc, smooth=False)
        a = rnd.uniform(0, 2 * math.pi)
        top = Vector((loc[0] + math.cos(a) * rnd.uniform(0.2, r), loc[1] + math.sin(a) * rnd.uniform(0.1, r * 0.6),
                      loc[2] + rnd.uniform(0.8, 1.8) * size))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        T.key(p, 'scale', t + 0.03, (1, 1, 1))
        T.key(p, 'location', t, loc)
        T.key(p, 'location', t + 0.45, tuple(top))
        T.key(p, 'location', t + 2.6, (top.x + rnd.uniform(-0.4, 0.4), top.y, max(0.02, top.z - rnd.uniform(1.6, 2.6) * size)))
        T.key(p, 'rotation_euler', t, (0, 0, 0))
        T.key(p, 'rotation_euler', t + 2.6, (rnd.uniform(-9, 9), rnd.uniform(-9, 9), rnd.uniform(-9, 9)))


def confetti_rain(T, t0, t1, area, z=(2.0, 30.0), n=150, size=0.35, seed=9, name='crain'):
    """Confetti drifting down all through the shot over area (x0, x1, y0, y1), from z[1] to z[0]."""
    rnd = random.Random(seed)
    mats = [T.paint(name + str(i), c, rough=0.6) for i, c in enumerate(CONF)]
    span = t1 - t0
    for k in range(n):
        x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        p = T.mesh(name, T._box((size, size * 0.1, size * 0.62)), mats[k % len(mats)], smooth=False)
        z0 = rnd.uniform(z[0], z[1])
        fall = rnd.uniform(0.9, 1.6) * span
        T.key(p, 'location', t0 - 0.2, (x, y, z0 + fall * 0.4), 'LINEAR')
        T.key(p, 'location', t1 + 0.2, (x + rnd.uniform(-1.5, 1.5), y + rnd.uniform(-1, 1), z0 - fall * 0.6), 'LINEAR')
        T.key(p, 'rotation_euler', t0 - 0.2, (rnd.uniform(-3, 3), rnd.uniform(-3, 3), rnd.uniform(-3, 3)), 'LINEAR')
        T.key(p, 'rotation_euler', t1 + 0.2, (rnd.uniform(-12, 12), rnd.uniform(-12, 12), rnd.uniform(-12, 12)), 'LINEAR')


def firework(T, t, burst, launch=None, color=(255, 90, 60), n=80, r=7.0, seed=1, name='fw', size=0.24, rise=0.75, lamp=True,
             color2=None):
    """A rocket climbing from `launch` (with a spark trail) that bursts at `burst` on t into streaks that fly out,
    droop and fade (bright enough to bloom); the flash lights the set."""
    rnd = random.Random(seed)
    burst = Vector(burst)
    if launch is not None:
        launch = Vector(launch)
        hot = T.flat(name + 'hot', (255, 214, 150), 12.0)
        for k in range(7):  # the rocket and its trail of sparks, each a little behind the last
            dt = k * 0.045
            sp = T.mesh(name + 'trail', T._sphere(size * (0.9 - k * 0.09)), hot, loc=tuple(launch))
            T.key(sp, 'location', t - rise + dt, tuple(launch))
            T.key(sp, 'location', t + dt, tuple(burst))
            show(T, sp, t - rise + dt, t + 0.02)
    mats = [T.flat(name + 'm%d' % seed, color, 5.0)]
    if color2:
        mats.append(T.flat(name + 'n%d' % seed, color2, 5.0))
    for k in range(n):
        d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
        p = T.mesh(name, T._sphere(size, scale=(1, 1, 3.2)), mats[k % len(mats)], loc=tuple(burst))
        p.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        far = r * rnd.uniform(0.75, 1.0)
        T.key(p, 'location', t, tuple(burst))
        T.key(p, 'location', t + 0.42, tuple(burst + d * far))
        T.key(p, 'location', t + 1.5, tuple(burst + d * far * 1.22 + Vector((0, 0, -r * 0.45))))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        T.key(p, 'scale', t + 0.04, (1.3, 1.3, 1.3))
        T.key(p, 'scale', t + 0.8, (0.8, 0.8, 0.8))
        T.key(p, 'scale', t + 1.5, (0.001,) * 3)
    if lamp:
        L = T.lamp(tuple(burst), 0.0, color, 3.0)
        for tt, v in ((t - 0.01, 0.0), (t + 0.05, 5e4), (t + 0.5, 1.5e4), (t + 1.3, 0.0)):
            L.data.energy = v
            L.data.keyframe_insert('energy', frame=T.F(tt))


def keyed_glow(T, name, color, on, off=None, hi=6.0, lo=0.0):
    """An emissive material that switches on at t (and off again)."""
    m = T.flat(name, color, lo)
    em = m.node_tree.nodes['Emission'].inputs[1]
    keys = [(on - 0.02, lo), (on, hi)]
    if off is not None:
        keys += [(off - 0.02, hi), (off, lo)]
    for tt, v in keys:
        em.default_value = v
        em.keyframe_insert('default_value', frame=T.F(tt))
    return m


def keyed_bulb(T, name, on=None, color=(255, 222, 140), hi=9.0):
    """A glass bulb: clear and shiny until t = on, then glowing (Principled emission keyed on)."""
    m = T.paint(name, (226, 228, 222), rough=0.12, spec=0.9)
    bs = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bs.inputs['Emission Color'].default_value = tuple(c / 255 for c in color) + (1.0,)
    es = bs.inputs['Emission Strength']
    if on is None:
        es.default_value = 0.0
        return m
    for tt, v in ((on - 0.02, 0.0), (on, hi)):
        es.default_value = v
        es.keyframe_insert('default_value', frame=T.F(tt))
    return m


def _prism(poly, z0, z1):
    def build(bm):
        vb = [bm.verts.new((x, y, z0)) for x, y in poly]
        vt = [bm.verts.new((x, y, z1)) for x, y in poly]
        bm.faces.new(list(reversed(vb)))
        bm.faces.new(vt)
        for i in range(len(poly)):
            j = (i + 1) % len(poly)
            bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return build


def _xz_prism(poly, y0, y1):
    """A flat shape drawn in x/z, extruded along y from y0 to y1."""
    def build(bm):
        va = [bm.verts.new((x, y0, z)) for x, z in poly]
        vb = [bm.verts.new((x, y1, z)) for x, z in poly]
        bm.faces.new(va)
        bm.faces.new(list(reversed(vb)))
        for i in range(len(poly)):
            j = (i + 1) % len(poly)
            bm.faces.new((va[i], va[j], vb[j], vb[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return build


def _rope(points, r=0.05, sides=5):
    """A thin tube through 3D points (cables, rigging, chains of light)."""
    P = [Vector(p) for p in points]

    def build(bm):
        rings = []
        for i, p in enumerate(P):
            a = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]
            a = a.normalized() if a.length > 1e-6 else Vector((0, 0, 1))
            u = a.cross(Vector((0, 0, 1)) if abs(a.z) < 0.9 else Vector((1, 0, 0))).normalized()
            v = a.cross(u)
            rings.append([bm.verts.new(p + (u * math.cos(k * 2 * math.pi / sides) + v * math.sin(k * 2 * math.pi / sides)) * r)
                          for k in range(sides)])
        for ra, rb in zip(rings, rings[1:]):
            for k in range(sides):
                k2 = (k + 1) % sides
                bm.faces.new((ra[k], ra[k2], rb[k2], rb[k]))
    return build


def _wall(T, a, b, z, h, t=0.3, color=CREAM, name='parapet', ol=0.01):
    """A low wall along the edge a → b (2D points) standing on z."""
    ax, ay = a
    bx, by = b
    L = math.hypot(bx - ax, by - ay)
    yaw = math.atan2(by - ay, bx - ax)
    T.prop(name, T._box((L + t, t, h), off=(0, 0, h / 2)), color, loc=((ax + bx) / 2, (ay + by) / 2, z), rot=(0, 0, yaw), ol=ol, rough=0.8)


# ------------------------------------------------------------------ pictures (drawn here: no stock art, no logos)

def F(size, sign=True):
    return paint2d._font(paint2d.FONT_SIGN if sign else paint2d.FONT_BOLD, size)


def _ad(d, box, k, rnd):
    """One made-up screen ad inside box (x0, y0, x1, y1)."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    s = min(w, h)
    k = k % 8
    if k == 0:  # HAPPY NEW YEAR in gold on deep red
        d.rectangle(box, fill=(150, 16, 30, 255))
        for i in range(30):
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(255, 220, 120, 255))
        d.text((cx, cy - s * 0.16), 'HAPPY', font=F(int(s * 0.26)), fill=(255, 214, 90, 255), anchor='mm')
        d.text((cx, cy + s * 0.18), 'NEW YEAR', font=F(int(s * 0.26)), fill=(255, 214, 90, 255), anchor='mm')
    elif k == 1:  # the countdown
        d.rectangle(box, fill=(20, 40, 120, 255))
        d.ellipse([cx - s * 0.42, cy - s * 0.42, cx + s * 0.42, cy + s * 0.42], fill=(60, 120, 255, 255))
        d.text((cx, cy), '10', font=F(int(s * 0.6)), fill=(255, 255, 255, 255), anchor='mm')
    elif k == 2:  # colour waves
        for i in range(12):
            col = ((255, 60, 140), (255, 170, 40), (60, 200, 255), (140, 90, 255))[i % 4]
            yy = y0 + h * i / 12
            d.rectangle([x0, yy, x1, yy + h / 12 + 1], fill=col + (255,))
            d.ellipse([x0 + (i * 53) % max(1, int(w)) - s * 0.2, yy - s * 0.1, x0 + (i * 53) % max(1, int(w)) + s * 0.2, yy + s * 0.1],
                      fill=(255, 255, 255, 200))
    elif k == 3:  # a Broadway marquee
        d.rectangle(box, fill=(30, 20, 26, 255))
        d.rectangle([x0 + 8, y0 + 8, x1 - 8, y1 - 8], outline=(255, 200, 90, 255), width=6)
        for i in range(int(w / 28)):
            for yy in (y0 + 18, y1 - 18):
                d.ellipse([x0 + 14 + i * 28, yy - 6, x0 + 26 + i * 28, yy + 6], fill=(255, 236, 160, 255))
        d.text((cx, cy), 'BROADWAY', font=F(int(min(h * 0.4, w * 0.18))), fill=(255, 90, 120, 255), anchor='mm')
    elif k == 4:  # a dollar slice
        d.rectangle(box, fill=(250, 200, 40, 255))
        d.polygon([(cx - s * 0.3, cy - s * 0.3), (cx + s * 0.3, cy - s * 0.3), (cx, cy + s * 0.35)], fill=(236, 150, 50, 255), outline=INK + (255,))
        for i in range(4):
            d.ellipse([cx - s * 0.16 + i * s * 0.09, cy - s * 0.2 + (i % 2) * s * 0.1, cx - s * 0.09 + i * s * 0.09,
                       cy - s * 0.13 + (i % 2) * s * 0.1], fill=(200, 40, 30, 255))
        d.text((cx, y1 - h * 0.12), '$1 SLICE', font=F(int(s * 0.16)), fill=(150, 20, 20, 255), anchor='mm')
    elif k == 5:  # stars and TIMES SQ
        d.rectangle(box, fill=(10, 10, 16, 255))
        for i in range(60):
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            r = rnd.uniform(2, 6)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))
        d.text((cx, cy), 'TIMES SQ', font=F(int(min(h * 0.36, w * 0.2))), fill=(80, 220, 255, 255), anchor='mm')
    elif k == 6:  # a soda pop
        d.rectangle(box, fill=(0, 160, 120, 255))
        d.rounded_rectangle([cx - s * 0.12, cy - s * 0.36, cx + s * 0.12, cy + s * 0.38], int(s * 0.08), fill=(250, 250, 250, 255),
                            outline=INK + (255,), width=4)
        d.text((cx, cy), 'FIZZ', font=F(int(s * 0.13)), fill=(220, 30, 60, 255), anchor='mm')
    else:  # the new year
        d.rectangle(box, fill=(70, 20, 110, 255))
        d.text((cx, cy), '2027', font=F(int(min(h * 0.6, w * 0.3))), fill=(255, 255, 255, 255), anchor='mm')
        for i in range(24):
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            d.line([(x - 8, y), (x + 8, y)], fill=(255, 220, 120, 255), width=3)
            d.line([(x, y - 8), (x, y + 8)], fill=(255, 220, 120, 255), width=3)


def tower_face_img(kind='front', era='1904', lit=False):
    """A face of the Times Tower, 40 px a metre: in 1904 cream terracotta, arched shopfronts, paired windows in bays
    and cornice bands; today wall-to-wall screens."""
    wm = 9.0 if kind == 'front' else 24.3
    pw, ph = int(wm * 40), int(BODY_TOP * 40)
    bays = 3 if kind == 'front' else 8

    def Z(z):
        return ph - z * 40

    def draw(im, d):
        rnd = random.Random(hash((kind, era, lit)) & 0xffff)
        if era == 'modern':
            d.rectangle([0, 0, pw, ph], fill=(26, 26, 32, 255))
            bands = ((7, 19), (20, 31), (32, 43), (44, 55)) if kind == 'front' else ((6, 22), (23, 39), (40, 55))
            for i, (za, zb) in enumerate(bands):
                _ad(d, (8, Z(zb), pw - 8, Z(za)), i + (0 if kind == 'front' else 3), rnd)
                d.rectangle([4, Z(zb) - 4, pw - 4, Z(za) + 4], outline=(10, 10, 12, 255), width=8)
            for b in range(bays):
                bw = pw / bays
                d.rectangle([b * bw + 8, Z(5.2), (b + 1) * bw - 8, Z(0.3)], fill=(255, 226, 170, 255))
            return
        d.rectangle([0, 0, pw, ph], fill=CREAM + (255,))
        dark, glow = (58, 70, 88, 255), (255, 210, 130, 255)
        bw = pw / bays
        for b in range(bays):  # pilasters between the bays
            x = b * bw
            d.rectangle([x - 5, 0, x + 5, ph], fill=(206, 190, 160, 255))
        for b in range(bays):  # the ground floor: arched shopfronts
            x0, x1 = b * bw + 14, (b + 1) * bw - 14
            d.rectangle([x0, Z(4.6), x1, Z(0.2)], fill=glow if lit else (80, 70, 60, 255))
            d.pieslice([x0, Z(5.6), x1, Z(3.6)], 180, 360, fill=glow if lit else (70, 64, 58, 255))
            d.arc([x0 - 6, Z(5.8), x1 + 6, Z(3.4)], 180, 360, fill=(190, 172, 140, 255), width=8)
        z = 6.6
        while z < BODY_TOP - 3.0:  # paired windows, floor by floor
            for b in range(bays):
                for j in (0, 1):
                    x0 = b * bw + bw * (0.16 + j * 0.42)
                    x1 = x0 + bw * 0.26
                    col = glow if (lit and rnd.random() < 0.45) else dark
                    d.rectangle([x0, Z(z + 1.6), x1, Z(z)], fill=col)
                    d.rectangle([x0 - 3, Z(z) - 2, x1 + 3, Z(z) + 6], fill=(200, 184, 154, 255))
            z += 2.7
        for zb in (6.0, 20.0, 38.0):  # cornice bands
            d.rectangle([0, Z(zb + 0.5), pw, Z(zb)], fill=(196, 178, 146, 255))
            d.line([(0, Z(zb) + 3), (pw, Z(zb) + 3)], fill=(150, 132, 104, 255), width=4)
        d.rectangle([0, Z(BODY_TOP), pw, Z(BODY_TOP - 1.4)], fill=(206, 190, 160, 255))
        for i in range(int(pw / 18)):
            d.rectangle([i * 18 + 4, Z(BODY_TOP - 1.0), i * 18 + 12, Z(BODY_TOP - 1.4)], fill=(150, 132, 104, 255))
    return W._canvas('tsface', [kind, era, lit, 3], pw, ph, draw)


def crown_face_img(kind='front', era='1904', lit=False):
    """The crown over the main block: tall arcades (lit warm at night; today screens)."""
    wm = 7.4 if kind == 'front' else 20.1
    pw, ph = int(wm * 40), int((ROOF_Z - BODY_TOP) * 40)
    bays = 3 if kind == 'front' else 7

    def draw(im, d):
        rnd = random.Random(7 if kind == 'front' else 8)
        if era == 'modern':
            d.rectangle([0, 0, pw, ph], fill=(26, 26, 32, 255))
            _ad(d, (8, 8, pw - 8, ph - 8), 7 if kind == 'front' else 1, rnd)
            return
        d.rectangle([0, 0, pw, ph], fill=CREAM + (255,))
        bw = pw / bays
        for b in range(bays):
            x0, x1 = b * bw + bw * 0.2, (b + 1) * bw - bw * 0.2
            col = (255, 210, 130, 255) if lit else (58, 70, 88, 255)
            d.rectangle([x0, ph * 0.38, x1, ph * 0.9], fill=col)
            d.pieslice([x0, ph * 0.2, x1, ph * 0.56], 180, 360, fill=col)
        d.rectangle([0, 0, pw, ph * 0.1], fill=(206, 190, 160, 255))
    return W._canvas('tscrown', [kind, era, lit], pw, ph, draw)


def bldg_img(seed, era, lit, wm, hm):
    """A street facade for the canyon, 20 px a metre: 1900s brick and brownstone with shop signs and awnings;
    today glass and stone hung with screens."""
    pw, ph = int(wm * 20), int(hm * 20)
    SHOPS = ('HOTEL', 'THEATRE', 'CIGARS', 'OYSTERS', 'HATS', 'DRUGS', 'BANK', 'CAFE', 'TAILOR', 'MUSIC HALL', 'PIANOS', 'LUNCH')

    def draw(im, d):
        rnd = random.Random(seed * 31 + int(hm))
        if era == 'modern':
            base = rnd.choice(((60, 64, 74), (90, 84, 78), (44, 54, 70), (120, 110, 96)))
            d.rectangle([0, 0, pw, ph], fill=base + (255,))
            fh = 3.6 * 20
            y = ph - fh * 2
            while y > 0:
                x = 10
                while x < pw - 20:
                    on = rnd.random() < (0.55 if lit else 0.0)
                    col = rnd.choice(((255, 226, 160), (236, 240, 255), (255, 200, 120))) if on else (40, 50, 66)
                    d.rectangle([x, y + 12, x + 22, y + fh - 14], fill=col + (255,))
                    x += 34
                y -= fh
            n = rnd.randint(1, 3)  # screens on the lower floors
            zb = 1.0
            for i in range(n):
                hh = rnd.uniform(6, 14)
                za = 5.0 + zb
                if za + hh > hm - 6:
                    break
                _ad(d, (12, ph - (za + hh) * 20, pw - 12, ph - za * 20), rnd.randrange(8), rnd)
                zb += hh + 1.5
            d.rectangle([0, ph - 4.5 * 20, pw, ph], fill=(255, 220, 160, 255))
            return
        base = rnd.choice(((150, 74, 56), (120, 82, 64), (196, 184, 160), (170, 96, 70), (110, 70, 56)))
        trim = (226, 214, 190) if sum(base) < 500 else (150, 120, 96)
        d.rectangle([0, 0, pw, ph], fill=base + (255,))
        for i in range(0, ph, 6):  # brick courses
            d.line([(0, i), (pw, i)], fill=tuple(int(v * 0.9) for v in base) + (255,), width=1)
        fh = 3.3 * 20
        y = ph - 4.6 * 20 - fh
        while y > 30:
            x = 16
            while x < pw - 30:
                on = lit and rnd.random() < 0.5
                col = (255, 206, 130) if on else (50, 58, 72)
                d.rectangle([x, y + 14, x + 26, y + fh - 10], fill=col + (255,))
                d.rectangle([x - 3, y + fh - 12, x + 29, y + fh - 6], fill=trim + (255,))
                d.rectangle([x - 2, y + 8, x + 28, y + 14], fill=trim + (255,))
                x += 44
            y -= fh
        d.rectangle([0, 0, pw, 26], fill=trim + (255,))  # the cornice
        for i in range(0, pw, 16):
            d.rectangle([i + 4, 26, i + 10, 34], fill=trim + (255,))
        # the shopfront: glass, an awning, a painted sign board
        d.rectangle([0, ph - 4.6 * 20, pw, ph], fill=(70, 56, 44, 255))
        d.rectangle([10, ph - 3.2 * 20, pw - 10, ph - 10], fill=(255, 214, 140, 255) if lit else (120, 150, 170, 255))
        sc = rnd.choice(((40, 70, 50), (120, 30, 30), (30, 40, 90), (20, 20, 24)))
        d.rectangle([6, ph - 4.6 * 20, pw - 6, ph - 3.6 * 20], fill=sc + (255,))
        d.text((pw / 2, ph - 4.1 * 20), rnd.choice(SHOPS), font=F(22), fill=(250, 226, 160, 255), anchor='mm')
        aw = rnd.choice(((200, 40, 40), (40, 110, 60), (230, 200, 60)))
        for i in range(0, pw, 24):
            d.rectangle([i, ph - 3.6 * 20, i + 12, ph - 3.1 * 20], fill=aw + (255,))
            d.rectangle([i + 12, ph - 3.6 * 20, i + 24, ph - 3.1 * 20], fill=(246, 240, 226, 255))
    return W._canvas('tsbldg', [seed, era, lit, round(wm, 1), round(hm, 1), 2], pw, ph, draw)


def crowd_card_img(seed=1, era='1900s', face=False, w=1400, h=300):
    """A strip of the crowd (14 m × 3 m, transparent around them): three staggered rows of big round heads and
    shoulders — bowlers and bonnets in 1900s, beanies, party hats and phones today. face=False: seen from behind."""
    def draw(im, d):
        rnd = random.Random(seed)
        modern = era == 'modern'
        coats = ((42, 42, 50), (70, 50, 40), (40, 50, 70), (90, 40, 46), (60, 70, 52), (110, 90, 60)) if not modern else \
            ((214, 38, 30), (63, 106, 184), (244, 196, 36), (42, 138, 106), (122, 58, 106), (40, 40, 48), (236, 236, 230))
        hats = ((30, 24, 22), (60, 46, 36), (40, 40, 46)) if not modern else ((214, 38, 30), (63, 143, 216), (244, 196, 36), (240, 120, 180))
        ink = INK + (255,)
        for row, (base, r) in enumerate(((h * 0.62, 26), (h * 0.8, 29), (h * 0.99, 32))):
            x = rnd.uniform(-10, 20) + row * 17
            while x < w + 30:
                cx = x + rnd.uniform(-5, 5)
                hy = base - r * 2.4 + rnd.uniform(-6, 6)
                col = rnd.choice(coats)
                d.rounded_rectangle([cx - r * 1.05, hy + r * 0.8, cx + r * 1.05, base + 40], int(r * 0.5), fill=col + (255,), outline=ink, width=4)
                skin = rnd.choice(((250, 250, 246), (250, 250, 246), (232, 196, 160), (176, 120, 84)))
                if face:
                    d.ellipse([cx - r, hy - r, cx + r, hy + r], fill=skin + (255,), outline=ink, width=4)
                    d.ellipse([cx - r * 0.35 - 3, hy - 4, cx - r * 0.35 + 3, hy + 4], fill=ink)
                    d.ellipse([cx + r * 0.35 - 3, hy - 4, cx + r * 0.35 + 3, hy + 4], fill=ink)
                    d.arc([cx - r * 0.35, hy, cx + r * 0.35, hy + r * 0.55], 10, 170, fill=ink, width=3)
                else:
                    hair = rnd.choice(((40, 30, 24), (90, 60, 40), (20, 18, 16), (150, 110, 70)))
                    d.ellipse([cx - r, hy - r, cx + r, hy + r], fill=hair + (255,), outline=ink, width=4)
                kind = rnd.random()
                hc = rnd.choice(hats) + (255,)
                if not modern and kind < 0.55:  # a bowler
                    d.ellipse([cx - r * 1.25, hy - r * 0.62, cx + r * 1.25, hy - r * 0.3], fill=hc, outline=ink, width=3)
                    d.pieslice([cx - r * 0.78, hy - r * 1.45, cx + r * 0.78, hy - r * 0.1], 180, 360, fill=hc, outline=ink, width=3)
                elif modern and kind < 0.35:  # a party hat
                    d.polygon([(cx - r * 0.6, hy - r * 0.6), (cx + r * 0.6, hy - r * 0.6), (cx, hy - r * 2.0)], fill=hc, outline=ink)
                elif modern and kind < 0.7:  # a beanie
                    d.pieslice([cx - r * 1.02, hy - r * 1.1, cx + r * 1.02, hy + r * 0.5], 180, 360, fill=hc, outline=ink, width=3)
                    d.ellipse([cx - 7, hy - r * 1.3, cx + 7, hy - r * 1.0], fill=(250, 250, 246, 255))
                if rnd.random() < (0.3 if modern else 0.15):  # an arm up (a phone today, a hat waved then)
                    ax = cx + r * rnd.choice((-1.1, 1.1))
                    d.line([(ax, hy + r), (ax + rnd.uniform(-8, 8), hy - r * 1.8)], fill=ink, width=7)
                    if modern:
                        d.rounded_rectangle([ax - 9, hy - r * 2.5, ax + 9, hy - r * 1.7], 3, fill=(230, 240, 255, 255), outline=ink, width=2)
                    else:
                        d.ellipse([ax - 16, hy - r * 2.2, ax + 16, hy - r * 1.7], fill=(30, 24, 22, 255), outline=ink, width=2)
                x += r * rnd.uniform(1.9, 2.4)
    return W._canvas('tscrowd', [seed, era, face, w, h], w, h, draw)


def crowd_top_img(seed=1, era='1900s', w=1100, h=2200):
    """The crowd from above (22 m × 44 m): packed heads, hats and shoulders."""
    def draw(im, d):
        rnd = random.Random(seed)
        modern = era == 'modern'
        d.rectangle([0, 0, w, h], fill=(40, 38, 42, 255))
        coats = ((42, 42, 50), (70, 50, 40), (40, 50, 70), (90, 40, 46), (60, 70, 52)) if not modern else \
            ((214, 38, 30), (63, 106, 184), (244, 196, 36), (42, 138, 106), (122, 58, 106), (40, 40, 48))
        tops = ((30, 24, 22), (60, 46, 36), (40, 30, 24), (120, 90, 60)) if not modern else \
            ((214, 38, 30), (63, 143, 216), (244, 196, 36), (240, 120, 180), (30, 24, 22), (150, 110, 70))
        step = 26
        y = 0
        while y < h + step:
            x = (y // step % 2) * step / 2
            while x < w + step:
                px, py = x + rnd.uniform(-6, 6), y + rnd.uniform(-6, 6)
                d.ellipse([px - 17, py - 11, px + 17, py + 11], fill=rnd.choice(coats) + (255,))
                d.ellipse([px - 10, py - 10, px + 10, py + 10], fill=rnd.choice(tops) + (255,), outline=INK + (255,), width=2)
                if modern and rnd.random() < 0.08:
                    d.rectangle([px + 8, py - 4, px + 14, py + 6], fill=(230, 240, 255, 255))
                x += step
            y += step * 0.8
    return W._canvas('tscrowdtop', [seed, era, w, h], w, h, draw)


def street_sign_img(text):
    def draw(im, d):
        d.rounded_rectangle([4, 4, 1196, 236], 30, fill=(28, 58, 128, 255), outline=(246, 246, 240, 255), width=14)
        d.text((600, 120), text, font=F(150), fill=(250, 250, 246, 255), anchor='mm')
    return W._canvas('tssign', [text], 1200, 240, draw)


def banned_img():
    """The rubber-stamp mark: BANNED in red, rough-edged (transparent round it)."""
    def draw(im, d):
        rnd = random.Random(4)
        red = (204, 26, 24, 255)
        d.rounded_rectangle([14, 14, 1086, 386], 40, outline=red, width=30)
        d.text((550, 205), 'BANNED', font=F(260), fill=red, anchor='mm')
        for i in range(900):  # the worn rubber: specks knocked out of the ink
            x, y, r = rnd.uniform(0, 1100), rnd.uniform(0, 400), rnd.uniform(1, 5)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(0, 0, 0, 0))
    return W._canvas('tsbanned', [1], 1100, 400, draw)


def stamp_face_img():
    """The stamp's rubber face (mirror writing)."""
    def draw(im, d):
        d.rectangle([0, 0, 1100, 400], fill=(170, 30, 28, 255))
        d.text((550, 205), 'DENNAB', font=F(240), fill=(110, 16, 16, 255), anchor='mm')
    return W._canvas('tsstampface', [1], 1100, 400, draw)


def cal_img(day, month='DECEMBER', year=None):
    def draw(im, d):
        d.rectangle([0, 0, 600, 760], fill=(250, 248, 240, 255), outline=INK + (255,), width=8)
        d.rectangle([0, 0, 600, 170], fill=(190, 30, 30, 255))
        d.text((300, 90), month, font=F(96), fill=(255, 250, 240, 255), anchor='mm')
        d.text((300, 460), str(day), font=F(400), fill=INK + (255,), anchor='mm')
        if year:
            d.text((300, 700), str(year), font=F(70), fill=(120, 110, 100, 255), anchor='mm')
        for i in range(8):
            d.ellipse([60 + i * 66, 12, 80 + i * 66, 32], fill=(60, 50, 44, 255))
    return W._canvas('tscal', [day, month, year], 600, 760, draw)


def year_sign_img(year):
    """The year in light bulbs (for the flip from 1908 to tonight)."""
    def draw(im, d):
        d.rectangle([0, 0, 1200, 420], fill=(14, 14, 18, 255))
        d.text((600, 215), str(year), font=F(380), fill=(255, 236, 170, 255), anchor='mm')
        for y in range(10, 420, 22):  # the bulb grid over the digits
            for x in range(10, 1200, 22):
                d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(14, 14, 18, 120))
    return W._canvas('tsyear', [year], 1200, 420, draw)


def dial_img():
    """The platform scale's dial, 0 to 1,000 lb."""
    def draw(im, d):
        d.ellipse([10, 10, 790, 790], fill=(250, 246, 234, 255), outline=INK + (255,), width=18)
        for i in range(51):
            a = math.radians(-135 + 270 * i / 50)
            r0 = 330 if i % 5 else 300
            d.line([(400 + math.sin(a) * r0, 400 - math.cos(a) * r0), (400 + math.sin(a) * 360, 400 - math.cos(a) * 360)],
                   fill=INK + (255,), width=8 if i % 5 == 0 else 4)
            if i % 10 == 0:
                d.text((400 + math.sin(a) * 240, 400 - math.cos(a) * 240), str(i * 20), font=F(64), fill=INK + (255,), anchor='mm')
        d.text((400, 560), 'LBS', font=F(70), fill=(190, 30, 30, 255), anchor='mm')
    return W._canvas('tsdial', [1], 800, 800, draw)


def count_img(n):
    def draw(im, d):
        d.rounded_rectangle([6, 6, 894, 394], 60, fill=(20, 20, 26, 230), outline=(255, 214, 90, 255), width=12)
        d.text((560, 205), str(n), font=F(300), fill=(255, 236, 170, 255), anchor='mm')
        d.ellipse([90, 110, 250, 270], fill=(255, 226, 140, 255), outline=INK + (255,), width=8)  # a bulb
        d.rectangle([140, 262, 200, 320], fill=(150, 150, 156, 255), outline=INK + (255,), width=6)
    return W._canvas('tscount', [n], 900, 400, draw)


def clock_img():
    def draw(im, d):
        d.ellipse([10, 10, 790, 790], fill=(250, 248, 240, 255), outline=INK + (255,), width=24)
        for i, nm in enumerate(('XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')):
            a = math.radians(i * 30)
            d.text((400 + math.sin(a) * 300, 400 - math.cos(a) * 300), nm, font=F(78), fill=INK + (255,), anchor='mm')
        for i in range(60):
            a = math.radians(i * 6)
            d.line([(400 + math.sin(a) * 350, 400 - math.cos(a) * 350), (400 + math.sin(a) * 372, 400 - math.cos(a) * 372)],
                   fill=INK + (255,), width=5)
    return W._canvas('tsclock', [1], 800, 800, draw)


def watch_img():
    def draw(im, d):
        d.ellipse([6, 6, 594, 594], fill=(252, 250, 244, 255), outline=(120, 96, 40, 255), width=18)
        for i in range(12):
            a = math.radians(i * 30)
            d.text((300 + math.sin(a) * 220, 300 - math.cos(a) * 220), str(12 if i == 0 else i), font=F(60), fill=INK + (255,), anchor='mm')
        d.ellipse([270, 400, 330, 460], outline=INK + (255,), width=4)
    return W._canvas('tswatch', [1], 600, 600, draw)


def notice_img():
    def draw(im, d):
        d.rectangle([0, 0, 800, 1100], fill=(244, 236, 214, 255), outline=INK + (255,), width=10)
        d.text((400, 100), 'CITY OF NEW YORK', font=F(66), fill=INK + (255,), anchor='mm')
        d.line([(60, 170), (740, 170)], fill=INK + (255,), width=6)
        d.text((400, 280), 'NOTICE', font=F(150), fill=(190, 30, 30, 255), anchor='mm')
        d.text((400, 500), 'NO', font=F(230), fill=INK + (255,), anchor='mm')
        d.text((400, 700), 'FIREWORKS', font=F(150), fill=INK + (255,), anchor='mm')
        d.text((400, 880), 'BY ORDER OF THE CITY', font=F(50), fill=(90, 80, 70, 255), anchor='mm')
        d.text((400, 960), 'POLICE DEPARTMENT', font=F(44), fill=(90, 80, 70, 255), anchor='mm')
    return W._canvas('tsnotice', [1], 800, 1100, draw)


def masthead_img():
    def draw(im, d):
        d.rectangle([0, 0, 1800, 260], fill=(246, 240, 224, 255), outline=(150, 120, 60, 255), width=12)
        d.text((900, 132), 'THE NEW YORK TIMES', font=F(170), fill=INK + (255,), anchor='mm')
    return W._canvas('tsmast', [1], 1800, 260, draw)


def crate_img(text='N.Y. TIMES'):
    def draw(im, d):
        d.rectangle([0, 0, 600, 400], fill=(196, 150, 96, 255))
        for i in range(0, 400, 80):
            d.line([(0, i), (600, i)], fill=(150, 110, 66, 255), width=6)
        d.text((300, 200), text, font=F(110), fill=(40, 30, 24, 255), anchor='mm')
    return W._canvas('tscrate', [text], 600, 400, draw)


def page_img(head='HAPPY NEW YEAR', seed=1):
    return W.newsprint_img(head='THE NEW YORK TIMES', seed=seed)


# ------------------------------------------------------------------ the tower, the balls

def times_tower(T, era='1904', lit=False, ball=None, numerals=True, flags=False):
    """The Times Tower on its wedge of a block, narrow front facing the square (-Y): the main block, a cornice, the
    arcaded crown, the lantern and the flagpole. era '1904' (new cream terracotta) or 'modern' (screens)."""
    modern = era == 'modern'
    body = (46, 46, 54) if modern else CREAM
    T.prop('tbody', _prism(BODY, 0.0, BODY_TOP), body, ol=0.05, rough=0.8)
    big = [(x * 1.04, (y - 12) * 1.03 + 12) for x, y in BODY]
    T.prop('tcornice', _prism(big, BODY_TOP - 0.2, BODY_TOP + 0.6), (196, 178, 146) if not modern else (30, 30, 36), ol=0.03)
    T.prop('tcrown', _prism(CROWN, BODY_TOP + 0.6, ROOF_Z), body, ol=0.04, rough=0.8)
    T.prop('troof', _prism([(x * 1.02, (y - 11) * 1.02 + 11) for x, y in CROWN], ROOF_Z - 0.1, ROOF_Z + 0.3),
           (186, 170, 140) if not modern else (40, 40, 46), ol=0.02)
    for i in range(1, 4):
        _wall(T, CROWN[i], CROWN[(i + 1) % 4], ROOF_Z + 0.3, 0.9, t=0.28, color=(214, 200, 172) if not modern else (50, 50, 58))
    iron = T.paint('railiron', (40, 40, 46), rough=0.4)  # the front edge: an iron railing you can see the square through
    (ax, ay), (bx, by) = CROWN[0], CROWN[1]
    T.mesh('rail', T._box((bx - ax + 0.1, 0.06, 0.06)), iron, loc=((ax + bx) / 2, ay + 0.05, ROOF_Z + 1.25))
    T.mesh('rail', T._box((bx - ax + 0.1, 0.04, 0.04)), iron, loc=((ax + bx) / 2, ay + 0.05, ROOF_Z + 0.75))
    for k in range(25):
        x = ax + (bx - ax) * k / 24
        T.mesh('railpost', T._box((0.035, 0.035, 0.95), off=(0, 0, 0.475)), iron, loc=(x, ay + 0.05, ROOF_Z + 0.3))
    emit = 1.5 if modern else (0.5 if lit else 0.0)
    T.picture('tfront', tower_face_img('front', era, lit), 9.0, BODY_TOP, loc=(0, -0.04, BODY_TOP / 2), emit=emit, thick=0.02)
    th = math.radians(80.54)
    for sx in (-1, 1):
        T.picture('tside', tower_face_img('side', era, lit), 24.33, BODY_TOP, loc=(sx * (6.5 + 0.04), 12 - 0.007, BODY_TOP / 2),
                  rot=(0, 0, sx * th), emit=emit, thick=0.02)
    ch = ROOF_Z - BODY_TOP - 0.6
    T.picture('cfront', crown_face_img('front', era, lit), 7.4, ch, loc=(0, 1.16, BODY_TOP + 0.6 + ch / 2), emit=emit, thick=0.02)
    th2 = math.radians(80.27)
    for sx in (-1, 1):
        T.picture('cside', crown_face_img('side', era, lit), 20.09, ch, loc=(sx * (5.4 + 0.04), 11.1 - 0.007, BODY_TOP + 0.6 + ch / 2),
                  rot=(0, 0, sx * th2), emit=emit, thick=0.02)
    # the lantern and its little copper roof, the flagpole
    lc = (214, 200, 172) if not modern else (44, 44, 52)
    T.prop('lantern', T._box((6.0, 6.0, LANTERN_TOP - ROOF_Z - 0.3), off=(0, 0, (LANTERN_TOP - ROOF_Z - 0.3) / 2)), lc, loc=(0, LANT_Y, ROOF_Z + 0.3),
           ol=0.03, rough=0.8)
    for sx in (-1, 0, 1):
        T.prop('larch', T._box((1.2, 0.08, 3.4)), (255, 210, 130) if (lit or modern) else (58, 70, 88), loc=(sx * 1.8, LANT_Y - 3.04, ROOF_Z + 3.2),
               ol=0.0)
    T.prop('lroof', T._cyl(4.6, 1.2, 4, r2=0.8, off=(0, 0, 0.6)), (90, 140, 120) if not modern else (60, 60, 70), loc=(0, LANT_Y, LANTERN_TOP),
           rot=(0, 0, math.radians(45)), ol=0.02)
    ph = BALL_TOP + BALL_R + 1.0 - LANTERN_TOP
    T.prop('pole', T._cyl(0.22, ph, 16, off=(0, 0, ph / 2)), (210, 210, 214), loc=(POLE[0], POLE[1], LANTERN_TOP + 0.4), ol=0.01, rough=0.3)
    T.prop('poletop', T._sphere(0.4), GOLD, loc=(POLE[0], POLE[1], LANTERN_TOP + 0.4 + ph + 0.3), ol=0.01, rough=0.25)
    if flags:
        for sx in (-1, 1):
            T.prop('flagpole', T._cyl(0.06, 5, 8, off=(0, 0, 2.5)), (220, 220, 220), loc=(sx * 3.2, 1.6, ROOF_Z + 0.3), ol=0.004)
            T.picture('flag', W.flag_img(stars=45), 2.4, 1.3, loc=(sx * 3.2 + 1.25, 1.6, ROOF_Z + 4.6), thick=0.01)
    if modern and numerals:
        L = W.letters3d(T, '2027', (0, 1.9, YEAR_Z), h=2.6, depth=0.45, color=(250, 246, 236), name='yr', bulbs=5)
        T.prop('yrstand', T._box((7.6, 0.5, YEAR_Z - ROOF_Z - 0.3), off=(0, 0, (YEAR_Z - ROOF_Z - 0.3) / 2)), (30, 30, 36),
               loc=(0, 2.1, ROOF_Z + 0.3), ol=0.01)
        return L
    return None


def crystal_ball(T, loc, r=BALL_R, name='xball', t0=0.0, t1=60.0):
    """Tonight's ball: a geodesic sphere of glowing triangles in party colours, a silver web between them, turning."""
    cols = ((255, 80, 160), (80, 150, 255), (255, 214, 110), (140, 255, 210), (255, 255, 255), (180, 110, 255))
    mats = [T.flat(name + str(i), c, 3.2) for i, c in enumerate(cols)]
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc

    def ico(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r)
    ob = T.mesh(name + 'facets', ico, mats[0], parent=root, smooth=False)
    for m in mats[1:]:
        ob.data.materials.append(m)
    rnd = random.Random(27)
    for p in ob.data.polygons:
        p.material_index = rnd.randrange(len(mats))
    web = T.mesh(name + 'web', ico, T.paint(name + 'webm', (210, 214, 224), rough=0.2, spec=0.9), parent=root, smooth=False)
    wf = web.modifiers.new('wire', 'WIREFRAME')
    wf.thickness = 0.045
    T.outline(ob, 0.03)
    glow = T.lamp((0, 0, 0), 2500, (255, 220, 240), 2.0)
    glow.parent = root
    glow.location = (0, 0, 0)
    T.key(root, 'rotation_euler', t0, (0, 0, 0), 'LINEAR')
    T.key(root, 'rotation_euler', t1, (0, 0, (t1 - t0) * 0.35), 'LINEAR')
    return root, glow


def iron_ball(T, loc, r=0.76, t_on=None, wave=0.0, name='iball', bulbs=True, parts=False, glow_e=2500.0):
    """The 1907 ball: a wooden sphere caged in iron bands, 100 bulbs on it. t_on: the bulbs light (wave > 0: one
    group after another over `wave` seconds). parts=True returns (root, cage, wood, bulb roots) to animate."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    wood = T.prop(name + 'wood', T._sphere(r * 0.96), (150, 100, 60), parent=root, ol=0.012, tex='wood', scale=6, rough=0.7)
    cage = T._link(bpy.data.objects.new(name + 'cage', None), root)
    iron = T.paint(name + 'iron', (44, 44, 50), rough=0.4, spec=0.6)
    for k in range(6):  # meridians
        T.mesh(name + 'band', W._torus(r, 0.035, seg=40, rs=6), iron, parent=cage, rot=(math.radians(90), 0, k * math.pi / 6))
    for z in (-0.5, 0.0, 0.5):  # parallels
        rr = r * math.cos(math.asin(z))
        T.mesh(name + 'ring', W._torus(rr, 0.035, seg=40, rs=6, off=(0, 0, z * r)), iron, parent=cage)
    groups = []
    if bulbs:
        n_g = 10 if wave > 0 else 1
        mats = [keyed_bulb(T, name + 'bulb%d' % g, (t_on + wave * g / n_g) if t_on is not None else None) for g in range(n_g)]
        rnd = random.Random(5)
        order = list(range(100))
        rnd.shuffle(order)
        ga = math.pi * (3 - math.sqrt(5))
        for i in range(100):  # 100 bulbs, evenly spread (a Fibonacci sphere)
            z = 1 - 2 * (i + 0.5) / 100
            rr = math.sqrt(1 - z * z)
            p = Vector((math.cos(ga * i) * rr, math.sin(ga * i) * rr, z)) * (r + 0.03)
            g = order[i] * n_g // 100
            T.mesh(name + 'bulb', T._sphere(0.04), mats[g], loc=tuple(p), parent=root)
        if t_on is not None:
            L = T.lamp((0, 0, 0), 0.0, (255, 220, 150), 1.5)
            L.parent = root
            for tt, v in ((t_on - 0.02, 0.0), (t_on + max(wave, 0.05), glow_e)):
                L.data.energy = v
                L.data.keyframe_insert('energy', frame=T.F(tt))
        groups = mats
    if parts:
        return root, cage, wood, groups
    return root


def ball_drop(T, ob, t0, t1, z0=BALL_TOP, z1=BALL_LOW, x=POLE[0], y=POLE[1]):
    T.key(ob, 'location', t0, (x, y, z0))
    T.key(ob, 'location', t1, (x, y, z1))


# ------------------------------------------------------------------ sets

def canyon(T, era='modern', seed=1, lit=False, y0=-9.0, y1=-175.0, street=11.5, screens=True):
    """The two walls of the square running south from the tower: buildings with painted street faces (1900s brick
    and shop signs, or today's glass and screens) and, today, extra screens hung out over the street."""
    rnd = random.Random(seed)
    modern = era == 'modern'
    body = T.paint('cybody' + era, (52, 52, 60) if modern else (120, 92, 74), rough=0.85)
    for side in (-1, 1):
        y = y0
        while y > y1:
            d = rnd.choice((14.0, 18.0, 22.0)) if modern else rnd.choice((10.0, 13.0, 16.0))
            h = rnd.choice((48.0, 64.0, 82.0, 104.0)) if modern else rnd.choice((15.0, 18.6, 22.2, 25.8))
            cy = y - d / 2
            T.mesh('cybld', T._box((22, d - 0.5, h), off=(0, 0, h / 2)), body, loc=(side * (street + 11), cy, 0))
            T.picture('cyface', bldg_img(rnd.randrange(4), era, lit, d - 0.5, h), d - 0.5, h, loc=(side * (street - 0.02), cy, h / 2),
                      rot=(0, 0, math.radians(-90 * side)), emit=(1.25 if modern else (0.75 if lit else 0.0)), thick=0.02)
            if not modern:
                T.prop('cycornice', T._box((0.8, d - 0.3, 0.5)), (200, 186, 160), loc=(side * (street - 0.3), cy, h - 0.3), ol=0.01)
            if modern and screens and rnd.random() < 0.7:  # a screen hung out over the street on brackets
                sw, sh = d - 3.0, rnd.uniform(7, 12)
                sz = rnd.uniform(9, 22)
                yaw = math.radians(-90 * side + side * 14)
                ka = rnd.randrange(8)
                img = W._canvas('tsscreen', [ka, int(sw), int(sh)], int(sw * 30), int(sh * 30),
                                lambda im, dd, k=ka, ww=int(sw * 30), hh=int(sh * 30): _ad(dd, (0, 0, ww, hh), k, random.Random(k)))
                T.picture('cyscreen', img, sw, sh, loc=(side * (street - 1.6), cy, sz + sh / 2), rot=(0, 0, yaw), emit=2.2, thick=0.25,
                          frame=(20, 20, 24))
            y -= d


def square_floor(T, era='modern', lit=True, seed=1):
    """The roadway and sidewalks of the square, the side streets past the tower, lamps along the curbs."""
    modern = era == 'modern'
    T.ground(1200, (34, 34, 40) if modern else (96, 90, 82), (28, 28, 34) if modern else (84, 78, 70), tex='noise', scale=0.06, z=-0.02)
    K.road([(0, -6), (0, -200)], width=19.6, color=(46, 46, 52) if modern else (118, 108, 96), dashes=modern,
           tex='asphalt' if modern else 'cobble', color2=(36, 36, 40) if modern else (84, 76, 66), scale=1.2 if modern else 2.0)
    for sx in (-1, 1):
        K.road([(sx * 5, -6), (sx * 15, 80)], width=10.0, color=(46, 46, 52) if modern else (108, 100, 90), dashes=False)
        T.prop('sidewalk', T._box((1.7, 200, 0.16), off=(0, 0, 0.08)), (150, 146, 140), loc=(sx * 10.65, -106, 0), ol=0.006, tex='noise',
               scale=2)
        for k in range(12):
            y = -14 - k * 15
            K.lamp_post((sx * 10.0, y, 0.16), h=5.0 if modern else 4.4, color=(40, 44, 40), glow=lit)
    T.prop('plaza', T._box((22, 12, 0.14), off=(0, 0, 0.07)), (150, 146, 140), loc=(0, -3.0, 0), ol=0.006, tex='noise', scale=2)


W.V.ERAS.setdefault('nightcity', dict(W.V.ERAS['modern'], walls=[(70, 72, 80), (52, 56, 66), (88, 84, 80), (60, 66, 78), (96, 92, 88)]))


def north_screens(T, seed=5):
    """The towers at the north end of the square, right behind the ball: dark glass hung with giant screens."""
    rnd = random.Random(seed)
    body = T.paint('nbody', (34, 36, 44), rough=0.5, spec=0.6)
    for k, (x, y, w, h) in enumerate(((-24, 46, 18, 92), (0, 54, 22, 112), (24, 46, 18, 98), (-13, 74, 16, 124), (15, 76, 16, 118))):
        d = 16.0
        T.mesh('nbld', T._box((w, d, h), off=(0, 0, h / 2)), body, loc=(x, y + d / 2, 0))
        z = rnd.uniform(26, 34)
        while z < h - 10:
            sh = min(rnd.uniform(12, 22), h - 6 - z)
            ka = rnd.randrange(8)
            pw, ph = int((w - 2) * 24), int(sh * 24)
            img = W._canvas('tsnorth', [ka, pw, ph], pw, ph, lambda im, dd, k=ka, a=pw, b=ph: _ad(dd, (0, 0, a, b), k, random.Random(k + 7)))
            T.picture('nscreen', img, w - 2, sh, loc=(x, y - 0.35, z + sh / 2), emit=1.8, thick=0.3, frame=(20, 20, 24))
            z += sh + rnd.uniform(2, 5)


def square_modern(T, S, seed=31, crowd=True, rain=True, ball_t=None):
    """Tonight: the tower dressed in screens with the year on top, the canyon of screens, a sea of people,
    confetti in the air, the night city all round. Returns (ball root, numeral letters)."""
    W.day(T, seed=seed, night=True, backdrop='city')
    square_floor(T, 'modern', True, seed)
    L = times_tower(T, 'modern')
    canyon(T, 'modern', seed, True)
    north_screens(T, seed)
    W.V.skyline(center=(0, -40), arc=(-180, 180), radius=(70, 280), era='nightcity', seed=seed, tall=1.0, lights=0.8, name='nycnow',
                keep=lambda x, y: abs(x) > 42 or y > 96)
    if crowd:
        crowd_sea(T, 'modern', (-11.3, 11.3, -175, -13), seed)
    if rain:
        confetti_rain(T, S.t0, S.t1, (-10, 10, -60, -12), z=(4, 40), n=160, seed=seed)
        confetti_rain(T, S.t0, S.t1, (-6, 6, -10, 10), z=(62, 92), n=70, seed=seed + 1, size=0.3, name='crain2')
    ball, _ = crystal_ball(T, (POLE[0], POLE[1], BALL_TOP), t0=S.t0 - 1, t1=S.t1 + 1)
    return ball, L


def square_1900(T, S, seed=11, night=False, crowd=False, traffic=True, lit=None, gap=None):
    """1904–1907: the new cream tower over Longacre/Times Square, brick and brownstone shops down both sides,
    carriages and walkers by day, packed with people (and lit windows) at night."""
    lit = night if lit is None else lit
    W.day(T, seed=seed, night=night)
    square_floor(T, '1900s', lit, seed)
    times_tower(T, '1904', lit=lit, flags=not night)
    canyon(T, '1900s', seed, lit)
    W.V.skyline(center=(0, -40), arc=(-180, 180), radius=(60, 260), era='1890s', seed=seed, lights=1.0 if lit else 0.0, name='nyc1904',
                keep=lambda x, y: abs(x) > 40 or y > 30)
    if crowd:
        crowd_sea(T, '1900s', (-11.3, 11.3, -175, -12), seed, gap=gap)
    elif traffic:
        W.V.street_traffic((0, -190, 0), (0, -8, 0), n=8, era='1890s', seed=seed, lanes=3.6, name='carr', t=(S.t0, S.t1))
        for sx in (-1, 1):
            W.V.crowd((sx * 10.9, -10, 0.16), (sx * 10.9, -120, 0.16), n=10, era='1890s', width=1.6, seed=seed + 3 + sx, name='walk', t=(S.t0, S.t1))


def crowd_sea(T, era, area, seed=1, face=False, cards=True, gap=None):
    """A packed crowd over area (x0, x1, y0, y1): heads from above on the ground, strips of standing people
    every few metres (they read as a sea from a drone and as rows of people from the street)."""
    x0, x1, y0, y1 = area
    y = y1
    k = 0
    while y > y0:
        T.picture('crowdtop', crowd_top_img(seed + k % 3, era), x1 - x0, 44.0, loc=((x0 + x1) / 2, y - 22, 0.1), rot=(-math.pi / 2, 0, 0),
                  thick=0.0, rough=0.9)
        y -= 44.0
        k += 1
    if cards:
        y = y1 - 1.0
        k = 0
        while y > y0 + 1:
            if gap and gap[0] < y < gap[1]:
                y -= 3.2
                k += 1
                continue
            for xs in (x0, (x0 + x1) / 2 - 3):
                T.picture('crowdcard', crowd_card_img(seed * 7 + k % 6, era, face), 14.0, 3.0, loc=(xs + 7.0 + (k % 2) * 1.4, y, 1.5),
                          alpha=True, thick=0.0, rough=0.9)
            y -= 3.2
            k += 1


def rooftop(T, S, seed=13, lit=True):
    """The crown roof of the 1904 tower at night, 66 m up: the parapet, the lantern and pole, the moonlit city and
    the square far below."""
    W.day(T, seed=seed, night=True)
    square_floor(T, '1900s', True, seed)
    times_tower(T, '1904', lit=lit)
    canyon(T, '1900s', seed, True)
    W.V.skyline(center=(0, -20), arc=(-180, 180), radius=(50, 300), era='1890s', seed=seed, lights=1.0, name='nyc1904n',
                keep=lambda x, y: abs(x) > 40 or y > 30)
    crowd_sea(T, '1900s', (-11.3, 11.3, -120, -12), seed, cards=False)


def office_1904(T, S, seed=17, night=False, framed=True):
    """The paper's office: wood and green walls, stacks of the day's papers, a framed front page, the desk."""
    W.office(T, calendar=None, window='city', seed=seed)
    W.restyle_room((92, 120, 96), stripe=(80, 106, 84))
    if night:
        T.lamp((0.0, 1.4, 2.4), 90, (255, 200, 130), 0.6)
    rnd = random.Random(seed)
    for k, (x, y) in enumerate(((-3.6, 5.8), (-2.9, 6.2), (3.2, 5.6), (-4.2, 3.0), (2.9, 2.6))):
        n = rnd.randint(4, 8)
        for j in range(n):
            T.prop('papers', T._box((0.62, 0.46, 0.09)), (236, 232, 218), loc=(x + rnd.uniform(-0.03, 0.03), y, 0.045 + j * 0.09),
                   rot=(0, 0, rnd.uniform(-0.15, 0.15)), ol=0.004, tex='noise', scale=12)
        T.picture('ptop', page_img(seed=k), 0.6, 0.44, loc=(x, y, n * 0.09 + 0.002), rot=(-math.pi / 2, 0, 0), thick=0.0)
    if framed:
        T.picture('framedpage', page_img(seed=9), 0.9, 1.2, loc=(1.9, 6.86, 1.8), thick=0.02, frame=(90, 60, 36))


def harbour(T, S, seed=21, ships=True, evening=False, timeball_t=None, drop=1.76):
    """New York harbour: a wooden pier on piles, the time-ball tower at its end, tall ships and a steamer at
    anchor, the old skyline across the water. Returns the ball."""
    W.day(T, seed=seed, evening=evening, backdrop='city')
    T.mesh('harbour', T._box((900, 900, 0.2), off=(0, 200, -0.6)), W.water_mat(), smooth=False)
    T.ground(1600, (100, 120, 90), (86, 104, 78), tex='ground', scale=0.05, z=-3.0)
    T.prop('pier', T._box((7.0, 40.0, 0.4), off=(0, 0, 0.2)), (140, 100, 64), loc=(0, 6, 0.6), ol=0.01, tex='wood', scale=3)
    for y in range(-12, 26, 4):
        for sx in (-3.2, 3.2):
            T.prop('pile', T._cyl(0.2, 3.0, 10, off=(0, 0, -0.6)), (90, 66, 44), loc=(sx, y, 0.6), ol=0.006)
    for k in range(5):
        x = -2.4 + (k % 2) * 4.6
        K.barrel((x, -4 + k * 3.1, 1.0), color=(140, 92, 55))
        K.crate((-x * 0.9, -2.5 + k * 3.4, 1.0), s=0.8, yaw=0.3 * k)
    for y in (-8, 2, 12, 22):
        T.prop('bollard', T._cyl(0.18, 0.5, 12, off=(0, 0, 0.25)), (40, 40, 44), loc=(3.0, y, 1.0), ol=0.006)
    ball = timeball_tower(T, (0.0, 26.0, 1.0), timeball_t, drop)
    W.V.skyline(center=(0, 330), arc=(-70, 70), radius=(60, 200), era='1890s', seed=seed, tall=1.0, name='harbourcity')
    if ships:
        ship(T, (14.0, 18.0, -0.5), yaw=math.radians(8), s=1.0, seed=1)
        ship(T, (-22.0, 46.0, -0.5), yaw=math.radians(-20), s=1.2, seed=2)
        steamer(T, (40.0, 70.0, -0.5), yaw=math.radians(30), s=1.2)
        ship(T, (-60.0, 110.0, -0.5), yaw=math.radians(60), s=1.0, seed=3)
    return ball


def timeball_tower(T, loc, t_drop=None, drop=1.76, name='tbt'):
    """A stone tower on the pier's end with a clock on its face, a mast on top and the big red time ball."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    stone = (190, 178, 158)
    T.prop('tbtbody', T._box((4.2, 4.2, 12.0), off=(0, 0, 6.0)), stone, parent=root, ol=0.02, tex='noise', scale=3, rough=0.85)
    T.prop('tbtcap', T._box((4.8, 4.8, 0.6), off=(0, 0, 12.3)), (150, 140, 120), parent=root, ol=0.015)
    for z in (3.0, 6.0):
        T.prop('tbtwin', T._box((0.9, 0.1, 1.4), off=(0, 0, 0)), (58, 70, 88), loc=(0, -2.12, z), parent=root, ol=0.006)
    T.picture('tbtclock', clock_img(), 2.6, 2.6, loc=(0, -2.14, 9.4), parent=root, thick=0.06, frame=(60, 50, 40))
    hands = []
    for nm, L_, w_, ang in (('minute', 1.05, 0.09, 0.0), ('hour', 0.7, 0.13, 30.0)):
        piv = T._link(bpy.data.objects.new('tbt' + nm, None), root)
        piv.location = (0, -2.22, 9.4)
        T.mesh('tbthand', T._box((w_, 0.04, L_), off=(0, 0, L_ / 2 - 0.1)), T.black(), parent=piv, smooth=False)
        piv.rotation_euler = (0, math.radians(ang), 0)
        hands.append(piv)
    T.prop('tbtmast', T._cyl(0.14, 10.0, 12, off=(0, 0, 5.0)), (230, 230, 226), loc=(0, 0, 12.6), parent=root, ol=0.006)
    T.prop('tbtyard', T._box((3.0, 0.12, 0.12)), (230, 230, 226), loc=(0, 0, 21.6), parent=root, ol=0.004)
    ball = T.prop('timeball', T._sphere(0.95), (214, 70, 40), loc=(0, 0, 20.4), parent=root, ol=0.02, rough=0.55)
    if t_drop is not None:
        T.key(ball, 'location', t_drop - 0.01, (0, 0, 20.4))
        T.key(ball, 'location', t_drop + drop, (0, 0, 13.6), 'LINEAR')
        T.key(ball, 'location', t_drop + drop + 0.08, (0, 0, 13.75))
        T.key(ball, 'location', t_drop + drop + 0.16, (0, 0, 13.6))
    root['hands'] = 0
    timeball_tower.hands = hands
    return ball


def ship(T, loc, yaw=0.0, s=1.0, seed=1, name='ship'):
    """A three-masted sailing ship (bow toward its local +Y)."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None))
    root.location, root.rotation_euler, root.scale = loc, (0, 0, yaw), (s, s, s)
    hull = ((-1.6, -7.0), (1.6, -7.0), (2.0, 0.0), (1.5, 5.0), (0.0, 8.6), (-1.5, 5.0), (-2.0, 0.0))
    T.prop('hull', _prism(hull, -0.8, 2.0), (34, 34, 40), parent=root, ol=0.03, rough=0.6)
    T.prop('hullband', _prism([(x * 1.01, y * 1.005) for x, y in hull], 1.2, 1.55), rnd.choice(((214, 38, 30), (240, 236, 220), (200, 170, 60))),
           parent=root, ol=0.0)
    T.prop('deck', _prism([(x * 0.93, y * 0.95) for x, y in hull], 1.9, 2.05), (170, 126, 80), parent=root, ol=0.0, tex='wood', scale=4)
    sail = (244, 238, 222)
    for my, mh in ((-3.6, 15.0), (0.6, 17.0), (4.4, 14.0)):
        T.prop('mast', T._cyl(0.16, mh, 10, off=(0, 0, mh / 2)), (110, 80, 52), loc=(0, my, 2.0), parent=root, ol=0.006)
        for j, (zf, wf) in enumerate(((0.35, 1.0), (0.6, 0.82), (0.82, 0.62))):
            w = 6.0 * wf
            z = 2.0 + mh * zf
            T.prop('yard', T._cyl(0.08, w + 0.4, 8, axis='X'), (110, 80, 52), loc=(0, my, z + 1.3), parent=root, ol=0.004)
            T.prop('sail', T._box((w, 0.08, 2.5), off=(0, 0, 0), bevel=0.04), sail, loc=(0, my + 0.25, z), parent=root, ol=0.01, rough=0.9)
        T.prop('pennant', T._box((0.05, 1.1, 0.35), off=(0, -0.55, 0)), (214, 38, 30), loc=(0, my, 2.0 + mh + 0.2), parent=root, ol=0.003)
    T.mesh('rig', _rope([(0, 8.4, 2.2), (0, 4.4, 15.6)], 0.03), T.black(), parent=root)
    T.mesh('rig', _rope([(0, -6.8, 2.2), (0, -3.6, 16.6)], 0.03), T.black(), parent=root)
    T.mesh('rig', _rope([(0, 4.4, 15.6), (0, 0.6, 18.6), (0, -3.6, 16.6)], 0.03), T.black(), parent=root)
    T.prop('bowsprit', T._cyl(0.1, 4.0, 8, off=(0, 0, 2.0)), (110, 80, 52), loc=(0, 8.4, 2.2), rot=(math.radians(-70), 0, 0), parent=root, ol=0.004)
    return root


def steamer(T, loc, yaw=0.0, s=1.0, name='steamer'):
    root = T._link(bpy.data.objects.new(name, None))
    root.location, root.rotation_euler, root.scale = loc, (0, 0, yaw), (s, s, s)
    hull = ((-2.2, -10.0), (2.2, -10.0), (2.4, 4.0), (0.0, 11.0), (-2.4, 4.0))
    T.prop('shull', _prism(hull, -0.8, 2.4), (30, 30, 36), parent=root, ol=0.03)
    T.prop('sband', _prism([(x * 1.01, y * 1.005) for x, y in hull], -0.8, 0.2), (170, 40, 36), parent=root, ol=0.0)
    T.prop('scabin', T._box((3.6, 12.0, 2.2), off=(0, -1.5, 3.5)), (240, 236, 224), parent=root, ol=0.015)
    for y in (-4.0, 1.0):
        T.prop('funnel', T._cyl(0.8, 4.4, 16, off=(0, 0, 2.2)), (214, 150, 40), loc=(0, y, 4.6), parent=root, ol=0.01)
        T.prop('funneltop', T._cyl(0.84, 0.9, 16, off=(0, 0, 0.45)), (24, 24, 28), loc=(0, y, 8.6), parent=root, ol=0.0)
    fx, fy = loc[0] + 4.0 * s * math.sin(yaw), loc[1] - 4.0 * s * math.cos(yaw)
    K.smoke_puffs((fx, fy, loc[2] + 9.4 * s), n=6, size=0.9 * s, rise=4.0, color=(90, 88, 92), seed=3)
    return root


def brooklyn_bridge(T, y0=0.0, span=300.0, deck_z=26.0, top_z=64.0):
    """The great bridge: two granite towers with their tall pointed arches, the deck, four main cables sagging
    between the towers, the web of stays and the hangers."""
    stone = (196, 176, 142)
    for yt in (y0, y0 + span):
        T.prop('bbase', T._box((40, 16, deck_z + 6), off=(0, 0, (deck_z + 6) / 2 - 6)), stone, loc=(0, yt, 0), ol=0.05, tex='noise', scale=1.2)
        for x in (-16.0, 0.0, 16.0):
            T.prop('bpier', T._box((8.0, 14.0, top_z - deck_z - 8)), stone, loc=(x, yt, deck_z + (top_z - deck_z - 8) / 2), ol=0.04,
                   tex='noise', scale=1.2)
        T.prop('btop', T._box((41, 15, 8)), stone, loc=(0, yt, top_z - 4), ol=0.05, tex='noise', scale=1.2)
        T.prop('bcap', T._box((42, 16, 1.2)), (170, 150, 120), loc=(0, yt, top_z + 0.6), ol=0.03)
        zt = top_z - 8.0
        for x0, x1 in ((-12.0, -4.0), (4.0, 12.0)):  # the stone over each opening, cut into a tall pointed arch
            xm = (x0 + x1) / 2
            for poly in (((x0, zt - 6.0), (x0, zt + 0.1), (xm, zt + 0.1)), ((x1, zt - 6.0), (xm, zt + 0.1), (x1, zt + 0.1))):
                T.prop('barch', _xz_prism(poly, -7.0, 7.0), stone, loc=(0, yt, 0), ol=0.0, tex='noise', scale=1.2)
    T.prop('bdeck', T._box((26, span + 560, 2.4)), (70, 74, 80), loc=(0, y0 + span / 2, deck_z), ol=0.03)
    T.prop('bwalk', T._box((5, span + 560, 0.3)), (160, 120, 80), loc=(0, y0 + span / 2, deck_z + 3.2), ol=0.01, tex='wood', scale=2)
    steel = T.paint('bsteel', (60, 64, 70), rough=0.5)
    cable = T.paint('bcable', (40, 42, 46), rough=0.5)
    for x in (-11.0, -4.0, 4.0, 11.0):
        pts = []
        for i in range(41):  # the main span: a parabola
            u = i / 40
            pts.append((x, y0 + span * u, top_z - 1 - (top_z - deck_z - 4) * 4 * u * (1 - u)))
        T.mesh('bmain', _rope(pts, 0.35), cable)
        for ya, yb in ((y0, y0 - 270), (y0 + span, y0 + span + 270)):  # the side spans down to the anchorages
            T.mesh('bside', _rope([(x, ya, top_z - 1), (x, (ya + yb) / 2, (top_z + deck_z) / 2 - 6), (x, yb, deck_z + 1)], 0.35), cable)
        for i in range(1, 40):
            u = i / 40
            z = top_z - 1 - (top_z - deck_z - 4) * 4 * u * (1 - u)
            T.mesh('bhang', T._box((0.08, 0.08, z - deck_z)), steel, loc=(x, y0 + span * u, (z + deck_z) / 2))
        for yt in (y0, y0 + span):  # the stays fanning from the tower tops
            for k in range(1, 9):
                for sgn in (-1, 1):
                    T.mesh('bstay', _rope([(x, yt, top_z - 6), (x, yt + sgn * k * 13, deck_z + 1.2)], 0.09), steel)


# ------------------------------------------------------------------ shots

def chart_img():
    """A sea chart: pale paper, the blue harbour, the coast, depth figures, a compass rose and rhumb lines."""
    def draw(im, d):
        rnd = random.Random(3)
        d.rectangle([0, 0, 1400, 1000], fill=(236, 226, 200, 255))
        d.polygon([(0, 0), (520, 0), (600, 260), (540, 520), (700, 760), (640, 1000), (0, 1000)], fill=(214, 196, 150, 255),
                  outline=(120, 96, 60, 255))
        d.polygon([(1400, 0), (1060, 0), (980, 300), (1100, 600), (1000, 1000), (1400, 1000)], fill=(214, 196, 150, 255),
                  outline=(120, 96, 60, 255))
        for i in range(60):
            x, y = rnd.uniform(640, 960), rnd.uniform(40, 960)
            d.text((x, y), str(rnd.randint(3, 18)), font=F(22, False), fill=(60, 90, 130, 255))
        cx, cy = 820, 500
        for a in range(0, 360, 15):
            d.line([(cx, cy), (cx + math.cos(math.radians(a)) * 900, cy + math.sin(math.radians(a)) * 900)], fill=(170, 150, 120, 120), width=2)
        d.ellipse([cx - 150, cy - 150, cx + 150, cy + 150], outline=(150, 40, 40, 255), width=5)
        for a in range(0, 360, 90):
            r = math.radians(a)
            d.polygon([(cx + math.cos(r) * 145, cy + math.sin(r) * 145), (cx + math.cos(r + 1.2) * 28, cy + math.sin(r + 1.2) * 28),
                       (cx + math.cos(r - 1.2) * 28, cy + math.sin(r - 1.2) * 28)], fill=(150, 40, 40, 255))
        d.text((cx, cy - 185), 'N', font=F(50), fill=(150, 40, 40, 255), anchor='mm')
        d.text((300, 900), 'NEW YORK HARBOR', font=F(52), fill=(90, 70, 50, 255), anchor='mm')
    return W._canvas('tschart', [1], 1400, 1000, draw)


def roof_crate(T, z, crate):
    """The crate of rockets on the roof (its label facing the camera, north of it). Returns the rockets."""
    T.prop('rcrate', T._box((1.1, 0.8, 0.6), off=(0, 0, 0.3), bevel=0.02), (186, 140, 86), loc=crate, ol=0.01, tex='wood', scale=8)
    T.picture('rlabel', crate_img('FIREWORKS'), 1.0, 0.5, loc=(crate[0], crate[1] + 0.41, z + 0.3), rot=(0, 0, math.pi), thick=0.004)
    out = []
    for k in range(6):
        x = crate[0] - 0.4 + k * 0.16
        rk = T._link(bpy.data.objects.new('rocketroot', None))
        rk.location = (x, crate[1] - 0.05, z + 0.55)
        T.prop('rocket', T._cyl(0.035, 0.7, 8, off=(0, 0, 0.35)), ((214, 38, 30), (63, 143, 216), (244, 196, 36))[k % 3], parent=rk, ol=0.004)
        T.prop('rocketcap', T._cyl(0.045, 0.12, 8, r2=0.001, off=(0, 0, 0.76)), (246, 240, 226), parent=rk, ol=0.003)
        out.append(rk)
    return out


def s_hook(T, S):
    """The Times Square ball drop — tonight, high over the square: the crystal ball glowing on its pole, the year
    in lights under it, screens and confetti everywhere; on "drop" it starts down."""
    ball, _ = square_modern(T, S)
    td = at(S, 'drop', 1.26)
    T.key(ball, 'location', S.t0, (POLE[0], POLE[1], BALL_TOP))
    T.key(ball, 'location', td, (POLE[0], POLE[1], BALL_TOP))
    T.key(ball, 'location', S.t1 + 1.0, (POLE[0], POLE[1], BALL_TOP - 1.6), 'LINEAR')
    sparkles(T, td, (POLE[0], POLE[1] - 2.6, BALL_TOP), n=16, r=3.0, seed=2, size=0.08)
    cam = T.Cam(lens=LOOP_LENS, fstop=8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT)
    a0 = math.degrees(math.atan2(LOOP_EYE[1] - LOOP_AT[1], LOOP_EYE[0] - LOOP_AT[0]))
    cam.orbit(S.t0, S.t1, LOOP_AT, start=LOOP_EYE, a1=a0 + 22.0, radius1=21.0, height1=74.5)
    cam.zoom(S.t0, LOOP_LENS).zoom(S.t1, 29)


def s_banned(T, S):
    """…exists because fireworks got banned. — the 1904 roof at night, at the railing over the square: the owner's
    rocket shrieks up and bursts over the city; on "banned." a giant rubber stamp drops out of the sky onto the
    crate of rockets and lifts away, leaving BANNED in red ink."""
    rooftop(T, S)
    z = ROOF_Z + 0.3
    crate = (0.6, 3.2, z)
    rockets = roof_crate(T, z, crate)
    tf, tb = at(S, 'fireworks', 3.16), at(S, 'banned.', 4.18)
    for rk in rockets:  # flattened by the stamp
        T.key(rk, 'scale', tb - 0.01, (1, 1, 1))
        T.key(rk, 'scale', tb + 0.02, (1.3, 1.3, 0.06), 'LINEAR')
    firework(T, tf + 0.55, (-12, -24, 92), launch=(crate[0], crate[1], z + 1.0), color=(255, 110, 50), color2=(255, 220, 120), seed=1, r=13)
    firework(T, tf + 0.9, (10, -38, 100), color=(90, 190, 255), color2=(220, 120, 255), seed=2, r=11, lamp=False)
    stamp = T._link(bpy.data.objects.new('stamp', None))
    T.prop('stamphandle', T._cyl(0.18, 1.2, 16, off=(0, 0, 1.0)), (120, 80, 46), parent=stamp, ol=0.01, tex='wood', scale=6)
    T.prop('stampknob', T._sphere(0.3), (120, 80, 46), loc=(0, 0, 1.7), parent=stamp, ol=0.01)
    T.prop('stampblock', T._box((1.4, 1.0, 0.3), off=(0, 0, 0.3)), (140, 96, 56), parent=stamp, ol=0.012, tex='wood', scale=6)
    T.prop('stamprubber', T._box((1.3, 0.9, 0.12), off=(0, 0, 0.09)), (170, 30, 28), parent=stamp, ol=0.006)
    top = (crate[0], crate[1], z + 0.6)
    T.key(stamp, 'location', S.t0, (top[0], top[1], top[2] + 9.0))
    T.key(stamp, 'location', tb - 0.16, (top[0], top[1], top[2] + 6.0))
    T.key(stamp, 'location', tb, top, 'LINEAR')
    T.key(stamp, 'location', tb + 0.14, top)
    T.key(stamp, 'location', tb + 0.5, (top[0], top[1], top[2] + 7.0))
    mark = T.picture('bannedmark', banned_img(), 1.05, 0.38, loc=(crate[0], crate[1] + 0.414, z + 0.3), alpha=True, thick=0.0,
                     rot=(0, math.radians(6), math.pi))
    show(T, mark, tb + 0.02)
    top_mark = T.picture('bannedtop', banned_img(), 1.0, 0.36, loc=(crate[0], crate[1], z + 0.604), rot=(-math.pi / 2, 0, math.pi), alpha=True,
                         thick=0.0)
    show(T, top_mark, tb + 0.02)
    poof(T, tb + 0.02, (crate[0], crate[1] - 0.3, z + 0.2), n=10, r=1.0, seed=4, lift=0.1, zs=0.3)
    o = T.Actor('ochs', OCHS_OUT, at=(-0.9, 2.8, z), h=1.95, face=1)
    o.pose(S.t0, 'present').mood(S.t0, 'happy').pose(tf, 'cheer').mood(tf, 'laugh').look(tf, -0.5)
    o.pose(tb, 'idle').mood(tb, 'scared').react(tb, 'jump')
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (1.2, 7.0, z + 2.3), (-0.6, -3.0, z - 1.4)).key(tf + 0.6, (1.0, 7.2, z + 2.0), (-2.5, -8.0, z + 5.0))
    cam.key(tb - 0.1, (0.3, 6.8, z + 2.4), (-0.1, 2.0, z - 0.4)).key(S.t1, (0.2, 6.6, z + 2.5), (-0.1, 2.2, z - 0.5), lens=24)
    cam.focus(S.t0, (0.0, 3.0, z + 0.8))
    cam.shake(0.01, 3.0)


def s_1904(T, S):
    """1904, — the gold year slams down onto the square's cobbles in front of the brand-new tower; dust, carriages
    swerving round it."""
    square_1900(T, S, seed=11)
    ty = max(at(S, '1904,', S.t0 + 0.4), S.t0 + 0.26)
    crash_year(T, '1904', (0.0, -24.0, 0.16), ty, h=2.4, name='y1904', fill=60.0)
    poof(T, ty, (0.0, -22.6, 0.0), n=12, r=1.8, seed=3, color=(214, 206, 190), lift=0.05, zs=0.2)
    for i, x in enumerate((-4.0, 3.6)):
        f = T.Actor(f'pass{i}', FOLK(i * 3), at=(x * 0.75, -27.5 + i, 0), h=1.85, face=1 if x < 0 else -1)
        f.pose(S.t0, 'idle').mood(S.t0, 'neutral').react(ty, 'jump').mood(ty, 'surprised').pose(ty + 0.1, 'shrug' if i else 'headhold')
    cam = T.Cam(lens=22, fstop=5)
    cam.key(S.t0, (1.4, -33.5, 0.9), (0.0, -22.0, 2.8)).key(S.t1, (0.9, -31.0, 1.0), (0.0, -20.0, 4.6), lens=20)
    cam.focus(S.t0, (0, -24, 1.2))
    cam.shake(0.012, 3.0)


def s_newyork(T, S):
    """New York. — sunrise: a drone swoops along the Brooklyn Bridge and right through one of its great stone
    arches, toward the old skyline across the river."""
    W.day(T, seed=7, evening=True, clouds=False)
    T.clouds(16, 7, color=(255, 214, 196), glow=0.55, radius=(260, 520), z=(70, 150), size=(16, 30), shade=(196, 150, 170))
    T.mesh('river', T._box((1400, 1600, 0.2), off=(0, 200, -0.2)), W.water_mat(), smooth=False)
    T.ground(3000, (110, 120, 90), (96, 104, 80), tex='ground', scale=0.04, z=-2.0)
    T.prop('manhattanbank', T._box((1400, 900, 3.0), off=(0, 0, -0.5)), (110, 104, 96), loc=(0, 1010, 0), ol=0.0, tex='noise', scale=0.4)
    brooklyn_bridge(T, y0=0.0, span=300.0)
    W.V.skyline(center=(0, 760), arc=(-75, 75), radius=(40, 320), era='1890s', seed=7, tall=1.0, name='manhattan',
                keep=lambda x, y: y > 590 and abs(x) > 14)
    steamer(T, (-60.0, 140.0, -0.4), yaw=math.radians(80), s=1.4)
    ship(T, (70.0, 210.0, -0.4), yaw=math.radians(-100), s=1.4, seed=4)
    W.V.life('day', center=(0, 300), radius=200, z=(60, 110), era='1890s', seed=7)
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, (8.0, -46.0, 44.0), (6.0, 200.0, 46.0))
    cam.fly(S.t0, S.t1, [(8.0, -46.0, 44.0), (8.0, 0.0, 40.0), (8.0, 64.0, 41.0)], look=[(6.0, 200.0, 46.0), (4.0, 300.0, 46.0),
                                                                                       (2.0, 420.0, 46.0)])


def s_moves(T, S):
    """The New York Times moves into — the tower's front door: movers hauling crates of type and paper off a
    horse wagon, the owner pointing them in, the paper's name going up over the door."""
    square_1900(T, S, seed=12)
    sg = T.picture('mast', masthead_img(), 7.2, 1.04, loc=(0, -0.3, 7.0), thick=0.04)
    tn = at(S, 'Times', S.t0 + 0.6)
    pop_in(T, sg, tn, dur=0.25)
    T.prop('door', T._box((2.6, 0.2, 3.6), off=(0, 0, 1.8)), (110, 74, 44), loc=(0, -0.12, 0), ol=0.01, tex='wood', scale=5)
    T.prop('doorglow', T._box((2.2, 0.05, 3.0), off=(0, 0, 1.6)), (255, 214, 140), loc=(0, -0.24, 0), ol=0.0)
    # the wagon at the curb with its load
    wg = T._link(bpy.data.objects.new('wagon', None))
    wg.location = (5.2, -9.0, 0)
    T.prop('wbed', T._box((2.0, 4.2, 0.3), off=(0, 0, 1.0)), (130, 90, 56), parent=wg, ol=0.01, tex='wood', scale=5)
    for y in (-1.4, 1.4):
        for x in (-1.1, 1.1):
            T.prop('wwheel', T._cyl(0.6, 0.1, 16, axis='X'), (60, 40, 28), loc=(x, y, 0.6), parent=wg, ol=0.008)
    for k in range(4):
        K.crate((5.0 + (k % 2) * 0.7 - 0.35, -10.4 + (k // 2) * 0.9, 1.15), s=0.62, yaw=0.1 * k, color=(196, 150, 96))
    W.horse((5.2, -12.4, 0), yaw=-math.pi / 2)
    cr = T._link(bpy.data.objects.new('carried', None))
    T.prop('ccrate', T._box((0.8, 0.6, 0.5), off=(0, 0, 0.25)), (196, 150, 96), parent=cr, ol=0.008, tex='wood', scale=8)
    T.picture('clabel', crate_img(), 0.7, 0.42, loc=(0, -0.31, 0.25), parent=cr, thick=0.003)
    T.key(cr, 'location', S.t0, (3.6, -8.0, 1.05), 'LINEAR')
    T.key(cr, 'location', S.t1, (1.2, -2.6, 1.05), 'LINEAR')
    m1 = T.Actor('mover1', WORKER(0), at=(3.9, -8.4, 0), h=1.85, face=-1)
    m1.walk(S.t0, S.t1, [(3.9, -8.4), (1.5, -3.0)]).pose(S.t0, 'carry').mood(S.t0, 'tired')
    m2 = T.Actor('mover2', WORKER(1), at=(3.1, -7.6, 0), h=1.85, face=-1)
    m2.walk(S.t0, S.t1, [(3.1, -7.6), (0.7, -2.2)]).pose(S.t0, 'carry').mood(S.t0, 'determined')
    o = T.Actor('ochs', OCHS_OUT, at=(-2.6, -5.4, 0), h=1.95, face=1)
    o.pose(S.t0, 'point').mood(S.t0, 'proud').look(S.t0, 0.6).react(tn, 'nod')
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (-1.6, -17.0, 1.6), (1.4, -4.0, 2.6)).key(S.t1, (-3.6, -14.8, 1.9), (0.6, -2.0, 4.0))
    cam.focus(S.t0, (2.0, -6.0, 1.4))


def s_newtower(T, S):
    """…a brand new tower. — the camera cranes from the busy square all the way up the gleaming new tower; the last
    scaffold planks fall away from the crown on "new", flags snap on top."""
    square_1900(T, S, seed=13)
    tn = at(S, 'new', S.t0 + 0.5)
    rnd = random.Random(14)
    for k in range(10):
        a = k / 10 * 2 * math.pi
        x, y = math.cos(a) * 5.2, 9 + math.sin(a) * 11
        pl = T.prop('plank', T._box((2.4, 0.3, 0.08)), (150, 110, 70), loc=(x, y, BODY_TOP + 2 + (k % 3) * 2.4), rot=(0, 0, a), ol=0.004,
                    tex='wood', scale=6)
        T.key(pl, 'location', tn + k * 0.03, tuple(pl.location))
        T.key(pl, 'location', tn + 0.9 + k * 0.03, (x * 1.6, y - 6, BODY_TOP - 18 - rnd.uniform(0, 10)))
        T.key(pl, 'rotation_euler', tn + k * 0.03, (0, 0, a))
        T.key(pl, 'rotation_euler', tn + 0.9, (rnd.uniform(-4, 4), rnd.uniform(-4, 4), a + rnd.uniform(-3, 3)))
    sparkles(T, at(S, 'tower.', S.t0 + 1.0), (0, -1, ROOF_Z + 3), n=24, r=6.0, seed=15, size=0.12)
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (6.0, -34.0, 2.2), (0.0, 0.0, 10.0))
    cam.fly(S.t0, S.t1, [(6.0, -34.0, 2.2), (7.0, -38.0, 30.0), (5.0, -36.0, 62.0)], look=[(0.0, 0.0, 12.0), (0.0, 2.0, 46.0), (0.0, 4.0, 70.0)])


def s_renamed(T, S):
    """The area gets renamed Times Square. — on the corner post the blue LONGACRE SQ. sign spins round on
    "renamed" and lands showing TIMES SQ.; a worker up a ladder behind it gives it the shove."""
    square_1900(T, S, seed=14)
    post = (10.3, -20.5, 0.16)
    T.prop('signpost', T._cyl(0.09, 4.4, 12, off=(0, 0, 2.2)), (40, 50, 44), loc=post, ol=0.008)
    piv = T._link(bpy.data.objects.new('signpiv', None))
    piv.location = (post[0], post[1], 4.3)
    T.picture('oldsign', street_sign_img('LONGACRE SQ.'), 1.6, 0.32, loc=(0, -0.02, 0), parent=piv, thick=0.02)
    T.picture('newsign', street_sign_img('TIMES SQ.'), 1.6, 0.32, loc=(0, 0.02, 0), rot=(0, 0, math.pi), parent=piv, thick=0.02)
    tr, tt = at(S, 'renamed', 12.62), at(S, 'Times', 13.24)
    T.key(piv, 'rotation_euler', S.t0, (0, 0, 0))
    T.key(piv, 'rotation_euler', tr, (0, 0, 0))
    T.key(piv, 'rotation_euler', tt - 0.05, (0, 0, math.radians(180 + 360 * 2 + 12)))
    T.key(piv, 'rotation_euler', tt + 0.15, (0, 0, math.radians(180 + 360 * 2 - 6)))
    T.key(piv, 'rotation_euler', tt + 0.35, (0, 0, math.radians(180 + 360 * 2)))
    sparkles(T, tt + 0.05, (post[0], post[1] - 0.3, 4.3), n=14, r=0.9, seed=16, size=0.03)
    lad = T._link(bpy.data.objects.new('ladder', None))
    lad.location, lad.rotation_euler = (post[0] - 0.15, post[1] + 0.95, 0.16), (math.radians(12), 0, 0)
    for sx in (-0.25, 0.25):
        T.prop('lrail', T._box((0.06, 0.06, 3.6), off=(sx, 0, 1.8)), (150, 110, 70), parent=lad, ol=0.004)
    for k in range(9):
        T.prop('lrung', T._box((0.5, 0.05, 0.05)), (150, 110, 70), loc=(0, 0, 0.3 + k * 0.38), parent=lad, ol=0.003)
    wk = T.Actor('worker', WORKER(2), at=(post[0] - 0.2, post[1] + 0.7, 1.35), h=1.85, face=-1)
    wk.pose(S.t0, 'pointup').mood(S.t0, 'determined').react(tr, 'lean').mood(tt, 'proud').pose(tt + 0.2, 'cheer')
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (7.6, -25.1, 3.2), (post[0], post[1], 4.0)).key(S.t1, (8.4, -23.5, 3.7), (post[0] - 0.1, post[1], 4.2), lens=36)
    cam.focus(S.t0, (post[0], post[1], 4.3))


def s_celebrate(T, S):
    """To celebrate New Year's Eve, — the office at night: the desk calendar's page tears away to DECEMBER 31,
    the staff in party hats cheer and the streamers fly."""
    office_1904(T, S, night=True)
    loc = (0.55, 1.25, 1.05)
    T.prop('calstand', T._box((0.42, 0.24, 0.5), off=(0, 0.06, 0.25)), (90, 60, 36), loc=loc, ol=0.006, tex='wood', scale=8)
    T.picture('cal31', cal_img(31, year=1904), 0.36, 0.456, loc=(loc[0], loc[1] - 0.075, loc[2] + 0.27), rot=(math.radians(-12), 0, 0),
              thick=0.003)
    tn = at(S, 'New', 15.72)
    pg = T.picture('cal30', cal_img(30, year=1904), 0.36, 0.456, loc=(loc[0], loc[1] - 0.08, loc[2] + 0.27), rot=(math.radians(-12), 0, 0),
                   thick=0.003)
    T.key(pg, 'location', tn - 0.02, tuple(pg.location))
    T.key(pg, 'location', tn + 0.5, (loc[0] - 0.6, loc[1] - 1.0, loc[2] + 0.8))
    T.key(pg, 'rotation_euler', tn - 0.02, (math.radians(-12), 0, 0))
    T.key(pg, 'rotation_euler', tn + 0.5, (2.4, 1.2, 0.8))
    show(T, pg, -1, tn + 0.55)
    te = at(S, 'Eve,', 16.28)
    confetti(T, te, (0.0, 2.6, 1.2), n=50, r=2.0, seed=18)
    for i, (x, y) in enumerate(((-1.6, 3.2), (1.9, 3.4), (-0.3, 4.2))):
        f = T.Actor(f'staff{i}', dict(FOLK(i * 2 + 1), hat='party'), at=(x, y, 0), h=1.85, face=1 if x < 0 else -1)
        f.pose(S.t0, 'idle').mood(S.t0, 'happy').pose(te, 'cheer').mood(te, 'laugh').react(te + i * 0.08, 'jump')
    cam = T.Cam(lens=32, fstop=2.4)
    cam.key(S.t0, (0.9, 0.2, 1.42), (0.55, 1.2, 1.3)).key(tn + 0.1, (0.85, 0.3, 1.45), (0.5, 1.2, 1.32), lens=40)
    cam.key(S.t1, (0.6, -0.9, 1.6), (0.3, 3.0, 1.5), lens=28)
    cam.focus(S.t0, (0.55, 1.18, 1.33)).focus(te, (0.0, 3.2, 1.4))


def s_ochs(T, S):
    """…the newspaper's owner, — at his desk behind towers of the day's papers, front pages whirling off the press
    past the camera; he looks up from his proofs, proud."""
    office_1904(T, S, seed=19)
    rnd = random.Random(20)
    for k in range(10):
        pg = T.picture('flypage', page_img(seed=k + 3), 0.42, 0.56, thick=0.002)
        t = S.t0 + k * 0.2
        a = (rnd.uniform(-1.6, 1.6), -0.8, rnd.uniform(0.9, 2.1))
        b = (a[0] + rnd.uniform(-1.4, 1.4), -2.4, a[2] + rnd.uniform(-0.6, 0.6))
        T.key(pg, 'location', t, (a[0], 2.4, a[2]))
        T.key(pg, 'location', t + 0.9, b)
        T.key(pg, 'rotation_euler', t, (rnd.uniform(-1, 1), 0, rnd.uniform(-1, 1)))
        T.key(pg, 'rotation_euler', t + 0.9, (rnd.uniform(-4, 4), rnd.uniform(-2, 2), rnd.uniform(-4, 4)))
        show(T, pg, t, t + 0.9)
    to = at(S, 'owner,', 17.46)
    o = T.Actor('ochs', OCHS, at=(0.0, 2.35, 0), h=1.95, face=1)
    o.pose(S.t0, 'hold').hold(S.t0, 'letter').mood(S.t0, 'think').pose(to, 'present').mood(to, 'proud').look(to, 0.0).react(to, 'nod')
    sparkles(T, at(S, 'Ochs,', 18.54), (0.0, 2.0, 2.5), n=12, r=0.8, seed=21, size=0.02)
    cam = T.Cam(lens=28, fstop=2.6)
    cam.key(S.t0, (0.7, -2.6, 1.6), (0.0, 2.3, 1.55)).key(S.t1, (0.3, -0.4, 1.62), (0.0, 2.3, 1.65), lens=34)
    cam.focus(S.t0, (0, 2.3, 1.6))


def s_fireworks(T, S):
    """…sets off fireworks from the roof. — at the railing at night: he strikes a match, the fuse fizzes, the
    rocket goes up and the sky over the square explodes; the camera tilts up after it."""
    rooftop(T, S, seed=22)
    z = ROOF_Z + 0.3
    crate = (-0.8, 3.2, z)
    roof_crate(T, z, crate)
    ts, tf, tr = at(S, 'sets', 19.32), at(S, 'fireworks', 19.82), at(S, 'roof.', 20.86)
    T.mesh('match', T._sphere(0.05), keyed_glow(T, 'matchglow', (255, 180, 80), ts, hi=9.0), loc=(0.4, 2.65, z + 1.2))
    ml = T.lamp((0.4, 2.9, z + 1.3), 0.0, (255, 170, 80), 0.2)
    for tt, v in ((ts - 0.02, 0.0), (ts + 0.05, 140.0), (tf + 0.4, 60.0)):
        ml.data.energy = v
        ml.data.keyframe_insert('energy', frame=T.F(tt))
    sparkles(T, ts + 0.3, (crate[0] + 0.2, crate[1], z + 0.7), n=12, r=0.3, seed=23, color=(255, 190, 90), size=0.015)
    firework(T, tf + 0.6, (-8, -30, 92), launch=(crate[0], crate[1], z + 0.7), color=(255, 80, 60), color2=(255, 210, 90), seed=3, r=14)
    firework(T, tr + 0.4, (8, -44, 104), launch=(crate[0], crate[1], z + 0.7), color=(90, 200, 255), color2=(250, 250, 255), seed=4, r=15)
    firework(T, tr + 0.75, (-18, -60, 86), color=(120, 255, 130), color2=(255, 120, 220), seed=5, r=12, lamp=False)
    o = T.Actor('ochs', OCHS_OUT, at=(0.75, 2.8, z), h=1.95, face=-1)
    o.pose(S.t0, 'reach').mood(S.t0, 'mischief').pose(tf, 'pointup').mood(tf, 'laugh').look(tf, -0.4).react(tf + 0.6, 'jump')
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (1.9, 6.8, z + 2.0), (0.0, 2.8, z + 0.8)).key(tf + 0.2, (1.6, 7.0, z + 1.9), (-0.8, -2.0, z + 2.4))
    cam.key(S.t1, (1.3, 7.2, z + 1.6), (-1.5, -8.0, z + 12.0), lens=20)
    cam.focus(S.t0, (0.6, 2.8, z + 1.2)).focus(tf + 0.4, (0, -20, 90))


def s_crowds(T, S):
    """Huge crowds show up. — the square below jammed wall to wall, hats tipped back, faces lit by the bursts;
    the drone pulls up and back to show how many."""
    square_1900(T, S, seed=24, night=True, crowd=True)
    for k, (t, b, c, c2) in enumerate(((S.t0 + 0.1, (-8, -6, 62), (255, 110, 70), (255, 220, 120)),
                                       (S.t0 + 0.7, (10, -14, 72), (110, 200, 255), (200, 120, 255)),
                                       (S.t0 + 1.3, (-2, -10, 84), (255, 230, 140), (255, 90, 90)))):
        firework(T, t, b, color=c, color2=c2, seed=30 + k, r=15, lamp=(k != 1))
    for i in range(6):
        f = T.Actor(f'fan{i}', FOLK(i), at=(-3.6 + i * 1.5, -40.5 + (i % 2) * 0.8, 0), h=1.85, face=1 if i < 3 else -1, back=True)
        f.pose(S.t0, ('pointup', 'cheer', 'idle')[i % 3]).mood(S.t0, ('awe', 'wow', 'happy')[i % 3]).react(S.t0 + 0.2 * i, 'jump')
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (2.2, -46.0, 2.8), (0.0, 0.0, 40.0))
    cam.fly(S.t0, S.t1, [(2.2, -46.0, 2.8), (4.0, -60.0, 12.0), (6.0, -78.0, 26.0)], look=[(0.0, 0.0, 40.0), (0.0, -10.0, 38.0), (0.0, -22.0, 30.0)])


def s_bans(T, S):
    """Then the city bans the fireworks. — the council chamber: the official bangs his gavel on "bans", and a
    huge NO FIREWORKS notice unrolls down the wall behind him; a policeman nods along."""
    T.sky((150, 170, 200), (236, 230, 214), 0.6)
    T.sun(40, -130, 1.8, (255, 236, 210))
    K.room(12, 10, 5.4, wall=(214, 204, 186), floor=(130, 86, 52), floor_tex='wood', at=(0, -2, 0))
    W.restyle_room((214, 204, 186), stripe=(200, 190, 170))
    T.lamp((0, 1.5, 5.0), 420, (255, 236, 200), 4.0, kind='AREA')
    T.lamp((-3.0, -1.0, 2.6), 150, (255, 226, 190), 2.0, kind='AREA')
    for x in (-5.0, -2.6, 2.6, 5.0):
        T.prop('column', T._cyl(0.32, 5.4, 20, off=(0, 0, 2.7)), (236, 230, 216), loc=(x, 6.5, 0), ol=0.01, rough=0.6)
    T.prop('bench', T._box((5.0, 1.2, 1.0), off=(0, 0, 0.5)), (110, 70, 42), loc=(0, 4.2, 0.5), ol=0.015, tex='wood', scale=4)
    T.prop('dais', T._box((6.4, 3.6, 0.5), off=(0, 0, 0.25)), (120, 78, 48), loc=(0, 4.6, 0), ol=0.012, tex='wood', scale=4)
    T.prop('flagpole', T._cyl(0.04, 3.2, 8, off=(0, 0, 1.6)), GOLD, loc=(3.2, 5.6, 0.5), ol=0.003)
    T.picture('flag', W.flag_img(stars=45), 1.6, 0.86, loc=(3.2 + 0.82, 5.6, 3.1), thick=0.01)
    K.pendant((0, 2.4, 5.4), drop=1.2, color=(200, 170, 80), energy=160)
    tb, tf = at(S, 'bans', 25.08), at(S, 'fireworks.', 25.82)
    roll = T._link(bpy.data.objects.new('noticeroll', None))
    roll.location = (0, 6.82, 4.9)
    T.prop('rollbar', T._cyl(0.06, 2.8, 10, axis='X'), (120, 80, 46), parent=roll, ol=0.004)
    nt = T.picture('notice', notice_img(), 2.4, 3.3, loc=(0, 0, -1.65), parent=roll, thick=0.004)
    T.key(nt, 'scale', S.t0, (1, 1, 0.001))
    T.key(nt, 'scale', tb + 0.05, (1, 1, 0.001))
    T.key(nt, 'scale', tf, (1, 1, 1.0))
    T.key(nt, 'location', tb + 0.05, (0, 0, -0.01))
    T.key(nt, 'location', tf, (0, 0, -1.65))
    T.prop('seat', T._box((1.6, 1.0, 1.0), off=(0, 0, 0.5)), (100, 64, 38), loc=(1.85, 5.3, 0.0), ol=0.01, tex='wood', scale=4)
    off = T.Actor('official', OFFICIAL, at=(1.85, 5.05, 1.0), h=1.95, face=1)
    off.pose(S.t0, 'hold').hold(S.t0, 'gavel').mood(S.t0, 'angry').pose(tb, 'fist').react(tb, 'shake').mood(tb, 'furious')
    cop = T.Actor('cop', COP, at=(-2.4, 3.2, 0), h=1.9, face=1)
    cop.pose(S.t0, 'hips').mood(S.t0, 'determined').react(tf, 'nod')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (1.4, -2.2, 2.0), (0.6, 5.0, 2.6)).key(tb, (1.0, -1.2, 2.05), (0.6, 5.0, 2.65), lens=30)
    cam.key(S.t1, (0.7, -0.6, 2.1), (0.5, 5.0, 3.0), lens=28)
    cam.focus(S.t0, (1.0, 5.0, 2.3))
    cam.shake(0.006, 4.0)


def s_needs(T, S):
    """So Ochs needs a new idea. — his office late at night: he paces past crumpled papers; on "idea." a bulb
    flicks on over his head and he points up at it."""
    office_1904(T, S, seed=25, night=True)
    rnd = random.Random(26)
    for k in range(12):
        T.prop('crumple', T._ico(0.09, 1, 0.3, seed=k), (240, 236, 222),
               loc=(rnd.uniform(-2.2, 2.2), rnd.uniform(-0.4, 3.0), 0.08), ol=0.004)
    ti = at(S, 'idea.', 28.52)
    W.idea_bulb(T, ti, (-0.2, 0.5, 3.05), energy=140)
    o = T.Actor('ochs', OCHS, at=(-1.6, 0.4, 0), h=1.95, face=1)
    o.walk(S.t0, ti - 0.15, [(-1.6, 0.4), (1.2, 0.6), (-0.2, 0.5)]).pose(S.t0, 'think').mood(S.t0, 'worried')
    o.pose(ti, 'pointup').mood(ti, 'wow').react(ti, 'idea')
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (1.8, -3.0, 1.5), (0.0, 0.6, 1.6))
    cam.orbit(S.t0, S.t1, (-0.2, 0.5, 1.9), start=(1.8, -3.0, 1.5), a1=-118.0, radius1=2.9, height1=1.25)
    cam.focus(S.t0, (-0.2, 0.5, 1.8))


def s_sailors(T, S):
    """He borrows one from sailors. — the harbour on a bright day: he strides up the pier to the sailors by their
    tall ship and points at the time-ball tower; they salute."""
    harbour(T, S, seed=27)
    tb, ts = at(S, 'borrows', 29.76), at(S, 'sailors.', 30.62)
    o = T.Actor('ochs', OCHS_OUT, at=(-0.8, -6.0, 1.0), h=1.95, face=1)
    o.walk(S.t0, tb, [(-0.8, -6.0), (-0.6, -2.6)]).pose(tb, 'point').mood(tb, 'determined').look(tb, 0.6)
    for i, (x, y) in enumerate(((1.4, -0.6), (2.4, 0.4))):
        sl = T.Actor(f'sailor{i}', SAILOR(i), at=(x, y, 1.0), h=1.85, face=-1)
        sl.pose(S.t0, 'hips' if i else 'idle').mood(S.t0, 'neutral').pose(ts, 'wave').mood(ts, 'happy').react(ts + 0.1 * i, 'jump')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (5.0, -12.0, 9.0), (0.0, 4.0, 6.0))
    cam.fly(S.t0, S.t1, [(5.0, -12.0, 9.0), (3.6, -9.0, 3.6), (2.0, -7.6, 2.4)], look=[(0.0, 4.0, 6.0), (0.4, 0.0, 2.6), (0.6, -1.4, 2.2)])
    cam.focus(S.t0, (0.5, -1.4, 2.0))


def s_decades(T, S):
    """For decades, ships set their — the harbour as a time-lapse: ships glide in and out, the sun swings over,
    the shadows race round the time-ball tower."""
    harbour(T, S, seed=28, ships=False)
    S.timelapse = dict(t0=S.t0, t1=S.t1)
    for k, (a, b, yaw, sc) in enumerate((((-120, 60), (120, 80), -90, 1.2), ((140, 130), (-140, 110), 90, 1.0), ((-90, 180), (60, 150), -80, 1.4))):
        sh = ship(T, (a[0], a[1], -0.5), yaw=math.radians(yaw), s=sc, seed=k + 5) if k != 1 else steamer(T, (a[0], a[1], -0.5), yaw=math.radians(yaw), s=sc)
        T.key(sh, 'location', S.t0, (a[0], a[1], -0.5), 'LINEAR')
        T.key(sh, 'location', S.t1, (b[0], b[1], -0.5), 'LINEAR')
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, (-9.0, -4.0, 4.0), (0.0, 30.0, 10.0)).key(S.t1, (-7.0, 2.0, 5.0), (0.0, 34.0, 11.0))


def s_clocks(T, S):
    """…clocks — the captain's gold pocket watch open on the chart table: the hands spin and click to the hour."""
    T.sky((40, 50, 70), (120, 110, 100), 0.4)
    K.room(4, 4, 2.4, wall=(120, 84, 52), floor=(110, 76, 48), floor_tex='wood', at=(0, -1, 0))
    T.lamp((0.5, -0.3, 1.7), 40, (255, 210, 150), 0.4)
    T.lamp((-0.8, 0.8, 1.4), 12, (255, 190, 120), 0.6)
    T.prop('table', T._box((1.6, 1.0, 0.06)), (120, 80, 46), loc=(0, 0.15, 0.87), ol=0.006, tex='wood', scale=5)
    T.prop('tableleg', T._box((1.4, 0.8, 0.84), off=(0, 0, 0.42)), (100, 66, 40), loc=(0, 0.15, 0), ol=0.006, tex='wood', scale=5)
    T.picture('chart', chart_img(), 1.2, 0.86, loc=(0.05, 0.22, 0.901), rot=(-math.pi / 2, 0, 0.1), thick=0.0)
    wt = T._link(bpy.data.objects.new('watch', None))
    wt.location = (0, 0, 0.907)
    gold = T.paint('watchgold', GOLD, rough=0.2, spec=0.9)
    T.mesh('wcase', T._cyl(0.05, 0.014, 32), gold, parent=wt)
    T.picture('wface', watch_img(), 0.088, 0.088, loc=(0, 0, 0.0075), rot=(-math.pi / 2, 0, 0), parent=wt, thick=0.0, alpha=True)
    T.mesh('wlid', T._cyl(0.05, 0.004, 32, off=(0, 0.05, 0)), gold, loc=(0, 0.05, 0.007), rot=(math.radians(-100), 0, 0), parent=wt)
    T.mesh('wcrown', T._cyl(0.007, 0.012, 10, axis='Y'), gold, loc=(0, 0.056, 0.0), parent=wt)
    T.mesh('wchain', _rope([(0, 0.062, 0.907), (0.05, 0.14, 0.904), (0.12, 0.2, 0.904), (0.2, 0.22, 0.904)], 0.002), gold)
    tc = at(S, 'clocks', 33.60)
    for nm, L_, w_, turns in (('wmin', 0.034, 0.003, 5.0), ('whour', 0.022, 0.004, 0.42)):
        piv = T._link(bpy.data.objects.new(nm, None), wt)
        piv.location = (0, 0, 0.009)
        T.mesh(nm + 'h', T._box((w_, L_, 0.001), off=(0, L_ / 2, 0)), T.black(), parent=piv, smooth=False)
        T.key(piv, 'rotation_euler', S.t0, (0, 0, 0.6))
        T.key(piv, 'rotation_euler', tc + 0.5, (0, 0, 0.6 - turns * 2 * math.pi))
    sparkles(T, tc + 0.55, (0, -0.02, 0.93), n=8, r=0.06, seed=29, size=0.002)
    cam = T.Cam(lens=60, fstop=4.0)
    cam.key(S.t0, (0.16, -0.3, 1.2), (0, 0, 0.91)).key(S.t1, (0.08, -0.2, 1.1), (0, 0, 0.912), lens=70)
    cam.focus(S.t0, (0, 0, 0.915))


def s_timeball(T, S):
    """…by watching time balls drop from towers — on deck, over the captain's shoulder: he raises his spyglass at
    the tower across the water; the lens zooms in on the red ball, and on "drop" it falls."""
    td = at(S, 'drop', 35.52)
    harbour(T, S, seed=30, timeball_t=td, drop=1.76)
    T.prop('hullside', T._box((7.2, 5.2, 2.6), off=(0, 0, 0.7)), (34, 34, 40), loc=(-9.0, -6.5, 0), ol=0.02)
    T.prop('shipdeck', T._box((7, 5, 0.3)), (170, 126, 80), loc=(-9.0, -6.5, 2.0), ol=0.01, tex='wood', scale=4)
    T.prop('rail', T._box((7, 0.12, 0.12)), (120, 84, 52), loc=(-9.0, -4.1, 3.05), ol=0.006)
    for x in range(-12, -5):
        T.prop('railpost', T._box((0.08, 0.08, 0.9), off=(0, 0, 0.45)), (120, 84, 52), loc=(x + 0.5, -4.1, 2.15), ol=0.004)
    cp = T.Actor('captain', CAPTAIN, at=(-9.5, -6.0, 2.15), h=1.95, face=1, back=True)
    cp.pose(S.t0, 'holdup').hold(S.t0, 'handheld').mood(S.t0, 'think')
    cam = T.Cam(lens=30, fstop=4)
    cam.key(S.t0, (-8.7, -8.6, 4.3), (0.0, 26.0, 18.0))
    cam.zoom(S.t0, 30).zoom(at(S, 'balls', 35.26), 90).zoom(S.t1, 95)
    cam.key(S.t1, (-8.7, -8.5, 4.35), (0.0, 26.0, 16.5))
    cam.focus(S.t0, (0, 26, 18))


def s_exact(T, S):
    """…at an exact time. — right under the tower clock: both hands meet at the hour, the ball thumps down to the
    foot of the mast, a bell rings and gulls scatter."""
    t_drop = at(S, 'exact', 37.28) - 1.76
    harbour(T, S, seed=31, timeball_t=t_drop, drop=1.76)
    te = at(S, 'exact', 37.28)
    mh, hh = timeball_tower.hands
    T.key(mh, 'rotation_euler', S.t0, (0, math.radians(-40), 0))
    T.key(mh, 'rotation_euler', te, (0, 0, 0), 'LINEAR')
    T.key(hh, 'rotation_euler', S.t0, (0, math.radians(30), 0))
    T.key(hh, 'rotation_euler', te, (0, math.radians(30), 0))
    sparkles(T, te, (0, 23.6, 10.4), n=12, r=1.0, seed=32, size=0.05)
    cam = T.Cam(lens=26, fstop=5)
    cam.key(S.t0, (3.6, 14.0, 6.0), (0.0, 26.0, 14.0)).key(S.t1, (2.6, 17.0, 7.5), (0.0, 26.0, 13.5), lens=30)
    cam.focus(S.t0, (0, 24, 12))


def s_dec31(T, S):
    """On December 31st, — back in the office: the wall calendar's year pages fly off one after another, 1904,
    1905, 1906, and DECEMBER 31, 1907 is left."""
    office_1904(T, S, seed=33, night=True, framed=False)
    base = (1.9, 6.8, 1.9)
    T.picture('bigcal', cal_img(31, year=1907), 1.1, 1.39, loc=base, thick=0.01)
    td = at(S, 'December', 39.26)
    for k, yr in enumerate((1904, 1905, 1906)):
        pg = T.picture('calpage', cal_img(31, year=yr), 1.1, 1.39, loc=(base[0], base[1] - 0.012 - (2 - k) * 0.004, base[2]), thick=0.004)
        t = td + 0.12 + k * 0.2
        T.key(pg, 'location', t - 0.02, tuple(pg.location))
        T.key(pg, 'location', t + 0.6, (base[0] - 1.4 + k * 0.9, base[1] - 2.0, base[2] - 1.6))
        T.key(pg, 'rotation_euler', t - 0.02, (0, 0, 0))
        T.key(pg, 'rotation_euler', t + 0.6, (2.0, 1.0 - k, 0.5))
        show(T, pg, -1, t + 0.62)
    cam = T.Cam(lens=30, fstop=3.2)
    cam.key(S.t0, (2.4, 3.2, 1.9), base).key(S.t1, (2.1, 4.6, 1.9), base, lens=34)
    cam.focus(S.t0, base)
    cam.shake(0.004, 4.0)


def s_1907(T, S):
    """1907, — the gold 1907 crashes down onto the tower roof by the railing, the city glowing far below."""
    rooftop(T, S, seed=34)
    z = ROOF_Z + 0.3
    ty = max(at(S, '1907,', S.t0 + 0.15), S.t0 + 0.26)
    crash_year(T, '1907', (0.0, 3.0, z), ty, h=1.2, name='y1907', yaw=math.pi, fill=190.0)
    poof(T, ty, (0.0, 2.6, z), n=12, r=1.4, seed=5, lift=0.05, zs=0.2)
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (0.4, 7.4, z + 1.05), (0.0, 2.0, z + 0.85)).key(S.t1, (0.3, 7.0, z + 1.25), (0.0, 2.0, z + 0.7), lens=22)
    cam.focus(S.t0, (0, 3.0, z + 0.7))
    cam.shake(0.012, 3.0)


def workshop_ball(T, S, seed=35, t_on=None, wave=0.0, parts=False):
    """The ironworks: the 5-foot ball hanging from a chain hoist over a platform scale."""
    W.workshop(T, seed=seed, lamp=True)
    T.prop('beam', T._box((8, 0.3, 0.3)), (70, 60, 52), loc=(0, 2.2, 3.2), ol=0.01)
    T.mesh('chain', _rope([(0, 2.2, 3.1), (0, 2.2, 2.42)], 0.025), T.paint('chainm', (60, 60, 64), rough=0.4))
    T.prop('hook', W._torus(0.08, 0.02, seg=16, rs=6), (60, 60, 64), loc=(0, 2.2, 2.38), rot=(math.radians(90), 0, 0), ol=0.003)
    return iron_ball(T, (0.0, 2.2, 1.62), r=0.76, t_on=t_on, wave=wave, parts=parts, glow_e=90.0)


def s_700(T, S):
    """…a 700-pound ball — in the ironworks the iron ball hangs over a platform scale; it is lowered onto it and
    the needle swings round to 700."""
    workshop_ball(T, S)
    T.prop('platform', T._box((1.8, 1.8, 0.18), off=(0, 0, 0.09)), (90, 90, 96), loc=(0, 2.2, 0), ol=0.01, tex='noise', scale=6)
    T.prop('scalepost', T._box((0.18, 0.18, 1.5), off=(0, 0, 0.75)), (70, 70, 76), loc=(1.2, 2.2, 0), ol=0.006)
    T.picture('dial', dial_img(), 0.7, 0.7, loc=(1.2, 2.08, 1.62), thick=0.04, frame=(60, 60, 66))
    piv = T._link(bpy.data.objects.new('needle', None))
    piv.location = (1.2, 2.035, 1.62)
    T.mesh('needleh', T._box((0.016, 0.01, 0.28), off=(0, 0, 0.12)), T.flat('needlered', (214, 38, 30), 1.0), parent=piv, smooth=False)
    t7 = at(S, '700-pound', 41.88)
    T.key(piv, 'rotation_euler', S.t0, (0, math.radians(135), 0))
    T.key(piv, 'rotation_euler', t7 + 0.05, (0, math.radians(135), 0))
    T.key(piv, 'rotation_euler', t7 + 0.5, (0, math.radians(-135 + 270 * 0.7 + 10), 0))
    T.key(piv, 'rotation_euler', t7 + 0.75, (0, math.radians(-135 + 270 * 0.7), 0))
    for i, (x, pose) in enumerate(((-1.6, 'carry'), (-2.4, 'reach'))):
        w = T.Actor(f'smith{i}', WORKER(i), at=(x, 2.4 + i * 0.6, 0), h=1.85, face=1)
        w.pose(S.t0, pose).mood(S.t0, 'tired').react(t7 + 0.1, 'sweat').mood(t7 + 0.5, 'wow')
    sparkles(T, t7 + 0.5, (1.2, 2.0, 1.7), n=8, r=0.35, seed=36, size=0.012)
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (1.8, -2.2, 1.3), (0.4, 2.2, 1.6)).key(S.t1, (1.6, -0.6, 1.5), (0.8, 2.2, 1.6), lens=30)
    cam.focus(S.t0, (0.6, 2.2, 1.6))


def s_ironwood(T, S):
    """…of iron and wood, — close on the ball: its iron cage clangs together round it on "iron" (sparks), the
    wooden body thunks into place inside on "wood"."""
    root, cage, wood, _ = workshop_ball(T, S, parts=True)
    ti, tw = at(S, 'iron', 43.62), at(S, 'wood,', 44.20)
    T.key(cage, 'scale', S.t0, (1.6, 1.6, 1.6))
    T.key(cage, 'scale', ti, (1.0, 1.0, 1.0), 'LINEAR')
    T.key(cage, 'scale', ti + 0.1, (1.05, 1.05, 1.05))
    T.key(cage, 'scale', ti + 0.2, (1.0, 1.0, 1.0))
    T.key(cage, 'rotation_euler', S.t0, (0, 0, -1.2))
    T.key(cage, 'rotation_euler', ti, (0, 0, 0))
    sparkles(T, ti, (0.0, 1.5, 1.7), n=20, r=0.8, seed=37, color=(255, 170, 60), size=0.012)
    show(T, wood, tw)
    pop_in(T, wood, tw, s=(1, 1, 1), dur=0.2)
    sparkles(T, tw, (0.0, 1.4, 1.62), n=16, r=0.9, seed=38, color=(255, 220, 170), size=0.01)
    cam = T.Cam(lens=34, fstop=3.2)
    cam.key(S.t0, (1.6, -0.4, 1.9), (0.0, 2.2, 1.62))
    cam.orbit(S.t0, S.t1, (0.0, 2.2, 1.62), start=(1.6, -0.4, 1.9), a1=-130.0, radius1=2.4, height1=1.7)
    cam.focus(S.t0, (0, 2.0, 1.62))


def s_bulbs(T, S):
    """…covered in 100 light bulbs, — the bulbs light up a handful at a time as a counter races to 100; the
    whole ball glows."""
    tc, tb = at(S, 'covered', 45.02), at(S, 'bulbs,', 46.44)
    workshop_ball(T, S, t_on=tc, wave=tb - tc)
    vals = (1, 8, 17, 29, 42, 56, 70, 84, 93, 100)
    for k, n in enumerate(vals):
        t = tc + (tb - tc) * k / (len(vals) - 1)
        c = T.picture('count', count_img(n), 0.8, 0.36, loc=(0.75, 1.0, 2.35), alpha=True, thick=0.0, emit=0.6)
        show(T, c, t, None if k == len(vals) - 1 else tc + (tb - tc) * (k + 1) / (len(vals) - 1))
    sparkles(T, tb + 0.05, (0.0, 1.4, 1.7), n=18, r=1.0, seed=39, size=0.015)
    cam = T.Cam(lens=30, fstop=3.2)
    cam.key(S.t0, (0.9, -1.4, 1.4), (0.2, 2.2, 1.8)).key(S.t1, (0.6, -0.2, 1.55), (0.4, 2.2, 1.9), lens=26)
    cam.focus(S.t0, (0.2, 2.0, 1.7))


def s_midnight(T, S):
    """…drops at midnight. — the tower top at night, the ball blazing with its 100 bulbs: on "drops" it slides
    down the pole, the city twinkling far below, and lands on "midnight" with a flash."""
    rooftop(T, S, seed=40)
    td, tm = at(S, 'drops', 47.28), at(S, 'midnight.', 47.94)
    b = iron_ball(T, (POLE[0], POLE[1], BALL_TOP), t_on=S.t0 - 1.0)
    T.key(b, 'location', S.t0, (POLE[0], POLE[1], BALL_TOP))
    T.key(b, 'location', td, (POLE[0], POLE[1], BALL_TOP))
    T.key(b, 'location', tm + 0.55, (POLE[0], POLE[1], BALL_LOW), 'LINEAR')
    sparkles(T, tm + 0.55, (POLE[0], POLE[1] - 1.0, BALL_LOW), n=24, r=2.5, seed=41, size=0.06)
    for k in range(3):
        confetti(T, tm + 0.6 + k * 0.1, (-3 + k * 3, 3.0, ROOF_Z + 1.0), n=20, r=2.0, seed=42 + k, size=2.0)
    px, py = POLE
    cam = T.Cam(lens=26, fstop=8)
    cam.key(S.t0, (px + 5.4, py - 9.5, 87.0), (px, py, 85.6)).key(td, (px + 5.4, py - 9.5, 86.5), (px, py, 85.4))
    cam.key(tm + 0.55, (px + 6.2, py - 11.7, 77.0), (px, py, 74.4)).key(S.t1, (px + 6.6, py - 12.5, 76.4), (px, py, 74.6), lens=24)
    cam.focus(S.t0, (px, py, 85))


def s_trick(T, S):
    """A party trick — down in the square: the crowd roars, bowlers fly into the air, streamers and confetti,
    the tower lit up over them."""
    square_1900(T, S, seed=43, night=True, crowd=True, gap=(-44.0, -30.5))
    iron_ball(T, (POLE[0], POLE[1], BALL_LOW), t_on=S.t0 - 1.0)
    rnd = random.Random(44)
    hat = T.paint('flyhat', (30, 24, 22), rough=0.6)
    for k in range(10):
        x, y = rnd.uniform(-5, 5), rnd.uniform(-33, -28)
        h_ = T.mesh('flyhat', T._sphere(0.16, scale=(1, 1, 0.6)), hat, loc=(x, y, 2.0))
        T.mesh('flybrim', T._cyl(0.26, 0.02, 16), hat, parent=h_, loc=(0, 0, -0.04))
        t = S.t0 + rnd.uniform(0.0, 0.6)
        T.key(h_, 'location', t, (x, y, 2.0))
        T.key(h_, 'location', t + 0.6, (x + rnd.uniform(-1, 1), y, 4.5 + rnd.uniform(0, 2)))
        T.key(h_, 'location', t + 1.4, (x + rnd.uniform(-1.5, 1.5), y, 2.2))
        T.key(h_, 'rotation_euler', t, (0, 0, 0))
        T.key(h_, 'rotation_euler', t + 1.4, (rnd.uniform(-8, 8), rnd.uniform(-8, 8), 0))
    for k in range(3):
        confetti(T, S.t0 + 0.2 + k * 0.25, (-4 + k * 4, -30, 2.0), n=26, r=2.5, seed=45 + k, size=1.6)
    for k, (b, c) in enumerate((((-6, -8, 70), (255, 90, 60)), ((8, -12, 80), (120, 200, 255)))):
        firework(T, S.t0 + 0.3 + k * 0.6, b, color=c, color2=(255, 230, 140), seed=60 + k, r=14, lamp=False)
    T.lamp((0, -30, 6), 600, (255, 210, 150), 6.0)
    for i in range(6):
        f = T.Actor(f'reveller{i}', FOLK(i + 2), at=(-3.4 + i * 1.35, -33.0 + (i % 2) * 0.9, 0.0), h=1.85, face=1 if i < 3 else -1)
        f.pose(S.t0, ('cheer', 'wave', 'cheer')[i % 3]).mood(S.t0, ('laugh', 'happy', 'shout')[i % 3]).react(S.t0 + 0.12 * i, 'jump')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (1.0, -40.0, 1.7), (0.0, -26.0, 6.0)).key(S.t1, (-0.5, -38.5, 2.0), (0.0, -10.0, 16.0), lens=22)
    cam.focus(S.t0, (0, -32.5, 1.6))


def s_millions(T, S):
    """…now watched by millions — tonight: the drone rises out of the packed canyon of screens to show the whole
    square, the ball glowing at the top of the pole."""
    ball, _ = square_modern(T, S, seed=46)
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, (2.0, -70.0, 6.0), (0.0, -20.0, 20.0))
    cam.fly(S.t0, S.t1, [(2.0, -70.0, 6.0), (4.0, -96.0, 34.0), (6.0, -120.0, 66.0)], look=[(0.0, -20.0, 20.0), (0.0, -10.0, 40.0),
                                                                                           (0.0, 0.0, 70.0)])


def s_everyyear(T, S):
    """…every year. — the year sign on the roof flips 1908, 1925, 1950, 1977, 1999, 2010, 2020… and lands on 2027,
    the ball glowing above it."""
    ball, L = square_modern(T, S, seed=47)
    years = (1908, 1925, 1950, 1977, 1999, 2010, 2020)
    te = at(S, 'every', 51.96)
    t_land = te + 1.15
    for _, ob in L:
        show(T, ob, t_land)
        bounce(T, ob, t_land)
    for k, y in enumerate(years):
        t = te - 0.1 + (t_land - te + 0.1) * k / len(years)
        p = T.picture('yearflip', year_sign_img(y), 7.6, 2.66, loc=(0, 1.5, YEAR_Z + 1.33), emit=2.0, thick=0.05)
        show(T, p, -1 if k == 0 else t, te - 0.1 + (t_land - te + 0.1) * (k + 1) / len(years))
    sparkles(T, t_land, (0, 1.0, YEAR_Z + 1.3), n=20, r=4.0, seed=48, size=0.08)
    cam = T.Cam(lens=28, fstop=8)
    cam.key(S.t0, (3.0, -12.0, 69.0), (0.0, 2.0, 68.6)).key(S.t1, (1.6, -10.0, 71.0), (0.0, 4.0, 73.0), lens=26)


def s_end(T, S):
    """Every legend has a beginning. — the ball at the top of its pole again, the camera drifting back to exactly
    where the story began; on "beginning." the ball flares."""
    ball, _ = square_modern(T, S, seed=31)
    tb = at(S, 'beginning.', 55.82)
    sparkles(T, tb, (POLE[0], POLE[1] - 2.6, BALL_TOP), n=20, r=3.2, seed=49, size=0.08)
    cam = T.Cam(lens=LOOP_LENS, fstop=8)
    cam.key(S.t0, (3.0, -4.0, 86.5), (POLE[0], POLE[1], 86.0), lens=32).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.1, 'type': 'crowd', 'gain': 0.3}, {'t': 1.26, 'type': 'shimmer', 'gain': 0.35},
                           {'t': 1.6, 'type': 'cheer', 'gain': 0.25}]),
    shot(2.30, s_banned, trans='whip', sfx=[{'t': 2.32, 'type': 'night', 'gain': 0.2}, {'t': 3.1, 'type': 'riser', 'gain': 0.3},
                                           {'t': 3.71, 'type': 'boom', 'gain': 0.4}, {'t': 4.18, 'type': 'stamp', 'gain': 0.55},
                                           {'t': 4.2, 'type': 'thud', 'gain': 0.4}]),
    shot(5.40, s_1904, trans='smash', sfx=[{'t': 5.42, 'type': 'hooves', 'gain': 0.25}, {'t': 5.9, 'type': 'boom', 'gain': 0.45}]),
    shot(6.85, s_newyork, trans='whip', sfx=[{'t': 6.88, 'type': 'gust', 'gain': 0.25}, {'t': 7.1, 'type': 'gulls', 'gain': 0.25},
                                            {'t': 7.2, 'type': 'horn', 'gain': 0.2}]),
    shot(8.20, s_moves, trans='whip', sfx=[{'t': 8.22, 'type': 'street', 'gain': 0.25}, {'t': 8.78, 'type': 'pop', 'gain': 0.35},
                                          {'t': 9.2, 'type': 'footsteps', 'gain': 0.25}]),
    shot(9.90, s_newtower, trans='cut', sfx=[{'t': 9.95, 'type': 'riser', 'gain': 0.3}, {'t': 10.42, 'type': 'clank', 'gain': 0.3},
                                            {'t': 10.74, 'type': 'shimmer', 'gain': 0.35}]),
    shot(11.75, s_renamed, trans='zoom', sfx=[{'t': 12.62, 'type': 'swish', 'gain': 0.35}, {'t': 13.24, 'type': 'ding', 'gain': 0.4},
                                             {'t': 13.3, 'type': 'sparkle', 'gain': 0.3}]),
    shot(14.95, s_celebrate, trans='whip', sfx=[{'t': 15.0, 'type': 'room', 'gain': 0.2}, {'t': 15.72, 'type': 'rip', 'gain': 0.4},
                                               {'t': 16.28, 'type': 'cheer', 'gain': 0.35}, {'t': 16.3, 'type': 'pop', 'gain': 0.3}]),
    shot(16.75, s_ochs, trans='cut', sfx=[{'t': 16.8, 'type': 'paper', 'gain': 0.3}, {'t': 17.2, 'type': 'paper', 'gain': 0.25},
                                         {'t': 17.46, 'type': 'ding', 'gain': 0.25}]),
    shot(19.20, s_fireworks, trans='whip', sfx=[{'t': 19.32, 'type': 'click', 'gain': 0.35}, {'t': 19.4, 'type': 'sizzle', 'gain': 0.3},
                                               {'t': 19.82, 'type': 'riser', 'gain': 0.35}, {'t': 20.42, 'type': 'boom', 'gain': 0.45},
                                               {'t': 21.26, 'type': 'boom', 'gain': 0.45}, {'t': 21.6, 'type': 'crackle', 'gain': 0.3}]),
    shot(21.75, s_crowds, trans='smash', sfx=[{'t': 21.77, 'type': 'crowd', 'gain': 0.4}, {'t': 21.85, 'type': 'boom', 'gain': 0.35},
                                             {'t': 22.6, 'type': 'cheer', 'gain': 0.35}, {'t': 23.25, 'type': 'boom', 'gain': 0.3}]),
    shot(24.10, s_bans, trans='cut', sfx=[{'t': 24.15, 'type': 'room', 'gain': 0.2}, {'t': 25.08, 'type': 'knock', 'gain': 0.55},
                                         {'t': 25.1, 'type': 'slam', 'gain': 0.3}, {'t': 25.5, 'type': 'paper', 'gain': 0.35}]),
    shot(26.95, s_needs, trans='dissolve', sfx=[{'t': 27.0, 'type': 'tick', 'gain': 0.25}, {'t': 27.5, 'type': 'footsteps', 'gain': 0.2},
                                               {'t': 28.52, 'type': 'ding', 'gain': 0.45}, {'t': 28.54, 'type': 'click', 'gain': 0.3}]),
    shot(29.50, s_sailors, trans='whip', sfx=[{'t': 29.52, 'type': 'sea', 'gain': 0.3}, {'t': 29.6, 'type': 'gulls', 'gain': 0.3},
                                             {'t': 30.62, 'type': 'boing', 'gain': 0.25}]),
    shot(31.85, s_decades, trans='zoom', sfx=[{'t': 31.9, 'type': 'reverse', 'gain': 0.3}, {'t': 32.2, 'type': 'horn', 'gain': 0.25},
                                             {'t': 33.0, 'type': 'horn', 'gain': 0.2}]),
    shot(33.50, s_clocks, trans='cut', sfx=[{'t': 33.52, 'type': 'tick', 'gain': 0.4}, {'t': 33.7, 'type': 'zip', 'gain': 0.3},
                                           {'t': 34.12, 'type': 'click', 'gain': 0.35}]),
    shot(34.50, s_timeball, trans='cut', sfx=[{'t': 34.52, 'type': 'sea', 'gain': 0.25}, {'t': 34.9, 'type': 'zoom', 'gain': 0.3},
                                             {'t': 35.52, 'type': 'slidedown', 'gain': 0.35}]),
    shot(36.70, s_exact, trans='cut', sfx=[{'t': 36.75, 'type': 'tick', 'gain': 0.3}, {'t': 37.28, 'type': 'thud', 'gain': 0.45},
                                          {'t': 37.3, 'type': 'bell', 'gain': 0.45}, {'t': 37.6, 'type': 'gulls', 'gain': 0.25}]),
    shot(38.95, s_dec31, trans='whip', sfx=[{'t': 39.38, 'type': 'page', 'gain': 0.35}, {'t': 39.58, 'type': 'page', 'gain': 0.35},
                                           {'t': 39.78, 'type': 'page', 'gain': 0.35}, {'t': 40.0, 'type': 'slam', 'gain': 0.3}]),
    shot(40.35, s_1907, trans='smash', sfx=[{'t': 40.37, 'type': 'night', 'gain': 0.2}, {'t': 40.5, 'type': 'boom', 'gain': 0.45}]),
    shot(41.70, s_700, trans='whip', sfx=[{'t': 41.72, 'type': 'workshop', 'gain': 0.25}, {'t': 41.9, 'type': 'clank', 'gain': 0.4},
                                         {'t': 42.4, 'type': 'counter', 'gain': 0.3}, {'t': 43.0, 'type': 'ding', 'gain': 0.3}]),
    shot(43.30, s_ironwood, trans='cut', sfx=[{'t': 43.62, 'type': 'clank', 'gain': 0.5}, {'t': 43.64, 'type': 'clash', 'gain': 0.3},
                                             {'t': 44.2, 'type': 'thud', 'gain': 0.45}]),
    shot(44.90, s_bulbs, trans='cut', sfx=[{'t': 45.05, 'type': 'click', 'gain': 0.3}, {'t': 45.4, 'type': 'click', 'gain': 0.3},
                                          {'t': 45.8, 'type': 'click', 'gain': 0.3}, {'t': 46.2, 'type': 'click', 'gain': 0.3},
                                          {'t': 46.44, 'type': 'shimmer', 'gain': 0.4}, {'t': 46.5, 'type': 'buzz', 'gain': 0.2}]),
    shot(47.10, s_midnight, trans='whip', sfx=[{'t': 47.12, 'type': 'night', 'gain': 0.2}, {'t': 47.28, 'type': 'slidedown', 'gain': 0.35},
                                              {'t': 48.49, 'type': 'gong', 'gain': 0.45}, {'t': 48.55, 'type': 'cheer', 'gain': 0.45}]),
    shot(49.05, s_trick, trans='smash', sfx=[{'t': 49.07, 'type': 'crowd', 'gain': 0.45}, {'t': 49.3, 'type': 'horn', 'gain': 0.25},
                                            {'t': 49.6, 'type': 'cheer', 'gain': 0.35}]),
    shot(50.50, s_millions, trans='whip', sfx=[{'t': 50.52, 'type': 'crowd', 'gain': 0.4}, {'t': 51.28, 'type': 'riser', 'gain': 0.3}]),
    shot(51.85, s_everyyear, trans='zoom', sfx=[{'t': 51.9, 'type': 'counter', 'gain': 0.35}, {'t': 53.1, 'type': 'ding', 'gain': 0.45},
                                               {'t': 53.12, 'type': 'cheer', 'gain': 0.35}]),
    shot(54.30, s_end, trans='dissolve', sfx=[{'t': 54.35, 'type': 'crowd', 'gain': 0.2}, {'t': 55.82, 'type': 'shimmer', 'gain': 0.35}]),
]
