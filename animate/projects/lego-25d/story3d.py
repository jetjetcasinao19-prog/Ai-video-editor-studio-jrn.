"""How LEGO Started — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips camera
grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s. A kid's tower of plastic
bricks; a carpenter's workshop in 1932 with an empty order book; the gold 1932 crashing onto a Danish country road;
Billund's step-gabled street and its flags; a closed bank and a giant red arrow for the Depression; the orders falling
off the wall; wooden toys carved out of a block; a wooden duck and yo-yos; the name over the door in 1934; letter blocks
spelling LEG GODT; kids who "play well"; the 1942 fire and the roof coming down; the hall rising again; the 1949
factory and its moulding machine; bricks that stack; a British toy in a box; the 1958 patent stamped; the brick on a
pedestal; a giant brick's tubes clicking onto another; the old carpenter's shrug; a family's brick castle; a planet of
bricks; the last shot lands on the first frame (loop): "…has a beginning." → "Lego started…".

Same voice-over and word timings as ../lego-vox. Facts (as checked there, LEGO Group history): carpenter Ole Kirk
Christiansen began making wooden toys in Billund, Denmark, in 1932 during the Depression; he named the company LEGO in
1934 from "leg godt" ("play well"); the factory burned in 1942 and was rebuilt; from 1949 it made plastic "Automatic
Binding Bricks", inspired by the British Self-Locking Bricks; the stud-and-tube brick was patented on 28 January 1958.
The real people stay generic figures with no name cards; no logos (the name over the door is plain painted letters).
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
    title='How LEGO Started', slug='lego-25d',
    duration=58.5, voice='../lego-vox/voice.mp3', words='../lego-vox/words.json',
    music={'kit': 'toon', 'bpm': 112, 'root': 'C', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 8.8, 'mood': 'groove'}, {'from': 8.8, 'to': 14.1, 'mood': 'sad'},
                        {'from': 14.1, 'to': 28.6, 'mood': 'groove'}, {'from': 28.6, 'to': 33.1, 'mood': 'tense'},
                        {'from': 33.1, 'to': 34.7, 'mood': 'triumph'}, {'from': 34.7, 'to': 50.5, 'mood': 'drive'},
                        {'from': 50.5, 'to': 56.3, 'mood': 'triumph'}, {'from': 56.3, 'to': 58.5, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options) ----
OLE = dict(outfit='apron', coat='#3f5a7a', shirt='#8a5a30', hat='cap', hatColor='#4a4a4a', hair='short', hairColor='#5a3a22', mustache='thin',
           skin='white')
OLE_OLD = dict(OLE, hairColor='#d8d8d8', mustache='thick', glasses='round', hat=None)
KID = dict(outfit='tee', coat='#f2c94c', hair='messy', hairColor='#3a2a1a', skin='light')
KID2 = dict(outfit='dress', coat='#3f6ab8', hair='ponytail', hairColor='#8a4a1a', skin='tan')
PARENT = dict(outfit='jacket', coat='#2a6a4a', shirt='#f4efe4', hair='side', hairColor='#2a1c14', skin='brown')
BOY1930 = dict(outfit='vest', coat='#6a4a3a', shirt='#f4efe4', hat='cap', hatColor='#4a4a4a', hair='short', hairColor='#c8a060', skin='white')
GIRL1930 = dict(outfit='dress', coat='#c4371f', hair='bun', hairColor='#e0b060', skin='white')
WORKER = dict(outfit='labcoat', coat='#e8e8e2', shirt='#3f5a7a', hair='side', hairColor='#3a2a1a', glasses='round', skin='white')
CLERK = dict(outfit='suit', coat='#3a3a44', shirt='#f4efe4', tie='#2a5a8a', hair='side', hairColor='#2a1c14', mustache='thin', skin='white')


def FOLK(i=0):
    return [dict(outfit='coat', coat='#4a4a52', hat='bowler', hatColor='#1b1612', hair='short', hairColor='#3a2a1a', skin='white'),
            dict(outfit='dress', coat='#5a6a4a', hair='bun', hairColor='#6a3a1a', skin='white'),
            dict(outfit='jacket', coat='#6a4a3a', hat='cap', hatColor='#3a3a3a', hair='short', hairColor='#8a4a1a', skin='white'),
            dict(outfit='coat', coat='#3a3a44', hat='fedora', hatColor='#3a3028', hair='side', hairColor='#1b1612', mustache='thick', skin='white'),
            dict(outfit='dress', coat='#6a3a3a', hair='ponytail', hairColor='#c8a060', skin='white'),
            dict(outfit='vest', coat='#5a4a3a', shirt='#f4efe4', hat='cap', hatColor='#4a4a4a', hair='messy', hairColor='#6a4a2a', skin='white')][i % 6]


RED, YELLOW, BLUE, GREEN, WHITE = (200, 36, 30), (244, 196, 36), (32, 92, 184), (40, 132, 70), (242, 242, 236)
BRICKS = [RED, YELLOW, BLUE, GREEN, WHITE]
GOLD = (240, 186, 50)
INK = (27, 22, 18)
CREAM = (246, 238, 220)
WOOD = (214, 170, 110)
BENCH_Z = 0.96  # the top of W.workshop's main bench (at y = 4.6, front edge y = 4.2)
OLE_AT = (0.3, 5.2, 0)  # behind that bench
TOWER = (0.0, 1.7, 0.0)
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.45, 0.55, 0.42), (0.0, 1.7, 0.5), 26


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
    """Hidden (scale 0) until t0, shown until t1 (keys only at the switches: new keys are Bézier)."""
    # whole frames (round 4 fix): t0 - 0.01 and t0 can round to the same frame, which left the switch-on key
    # alone and the object showing from the start of the shot (three year plates fought in the same spot)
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


def crash(cam, S, t, eye0, eye1, eye2, target, l0=28, l1=34, l2=52):
    cam.key(S.t0, eye0, target, lens=l0).key(t, eye1, target, lens=l1)
    cam.key(t + 0.18, eye2, target, lens=l2).key(S.t1, eye2, target, lens=l2 + 4)


def gilded(T, text, loc, h=2.0, depth=0.32, name='gold', yaw=0.0, color=GOLD, glow=0.0):
    """Big gilded block letters standing at loc; returns (base empty, [(char, letter)…]). glow > 0: lit from within."""
    L = W.letters3d(T, text, loc, h=h, depth=depth, color=color, name=name, ol=0.02, yaw=yaw)
    gold = T.flat(name + 'gold', color, glow) if glow else T.paint(name + 'gold', color, rough=0.22, spec=0.85)
    for _, ob in L:
        ob.data.materials[0] = gold
    return L[0][1].parent, L


def crash_year(T, text, loc, t, h=1.2, color=GOLD, glow=0.0, name='year'):
    """A gold year that falls out of the sky and lands at loc on t."""
    base, L = gilded(T, text, loc, h=h, depth=h * 0.18, name=name, color=color, glow=glow)
    T.key(base, 'location', t - 0.25, (loc[0], loc[1], loc[2] + 7.0))
    T.key(base, 'location', t, loc)
    bounce(T, base, t)
    return base


def poof(T, t, loc, n=12, r=0.9, seed=5, name='poof', color=(250, 248, 244)):
    """A cartoon puff that bursts and fades at t."""
    rnd = random.Random(seed)
    m = T.paint(name + 'm', color, rough=1.0)
    for k in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        e = rnd.uniform(-0.6, 1.0)
        d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e) * 0.5, math.sin(e) * 0.8 + 0.4))
        p = T.mesh(name, T._sphere(1.0), m, loc=loc)
        T.key(p, 'location', t - 0.02, loc)
        T.key(p, 'location', t + 0.35, tuple(Vector(loc) + d * r))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        s = rnd.uniform(0.22, 0.38) * r / 0.9
        T.key(p, 'scale', t + 0.18, (s, s, s))
        T.key(p, 'scale', t + 0.7, (0.001,) * 3)


def sparkles(T, t, loc, n=14, r=0.8, seed=3, name='spark', color=(255, 236, 160)):
    rnd = random.Random(seed)
    m = T.flat(name + 'm', color, 6.0)
    for k in range(n):
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-0.4, 0.2), rnd.uniform(-0.4, 1))).normalized() * rnd.uniform(0.4, 1.0) * r
        p = T.mesh(name, T._sphere(0.025), m, loc=loc)
        T.key(p, 'location', t, loc)
        T.key(p, 'location', t + 0.5, tuple(Vector(loc) + d))
        T.key(p, 'scale', t - 0.01, (0.001,) * 3)
        T.key(p, 'scale', t + 0.05, (1, 1, 1))
        T.key(p, 'scale', t + 0.55, (0.001,) * 3)


# ------------------------------------------------------------------ pictures

def flag_img(kind='dk'):
    """A national flag: 'dk' (Denmark's white cross on red) or 'uk' (the Union Jack)."""
    if kind == 'dk':
        w, h = 370, 280

        def draw(im, d):
            d.rectangle([0, 0, w, h], fill=(198, 12, 48, 255))
            d.rectangle([120, 0, 160, h], fill=(255, 255, 255, 255))
            d.rectangle([0, 120, w, 160], fill=(255, 255, 255, 255))
        return W._canvas('flagdk', [1], w, h, draw)
    w, h = 600, 300

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(1, 33, 105, 255))
        d.line([(0, 0), (w, h)], fill=(255, 255, 255, 255), width=60)
        d.line([(0, h), (w, 0)], fill=(255, 255, 255, 255), width=60)
        d.line([(0, 0), (w, h)], fill=(200, 16, 46, 255), width=20)
        d.line([(0, h), (w, 0)], fill=(200, 16, 46, 255), width=20)
        d.rectangle([w / 2 - 50, 0, w / 2 + 50, h], fill=(255, 255, 255, 255))
        d.rectangle([0, h / 2 - 50, w, h / 2 + 50], fill=(255, 255, 255, 255))
        d.rectangle([w / 2 - 30, 0, w / 2 + 30, h], fill=(200, 16, 46, 255))
        d.rectangle([0, h / 2 - 30, w, h / 2 + 30], fill=(200, 16, 46, 255))
    return W._canvas('flaguk', [1], w, h, draw)


def ledger_img():
    """An open order book for 1932 with nothing written in it."""
    w, h = 900, 600

    def draw(im, d):
        ink = INK + (255,)
        d.rectangle([0, 0, w - 1, h - 1], fill=(240, 232, 210, 255), outline=(120, 80, 50, 255), width=8)
        d.line([(w / 2, 0), (w / 2, h)], fill=(150, 120, 90, 255), width=6)
        for side in (0, 1):
            x0 = 40 + side * w / 2
            d.text((x0 + 190, 60), 'ORDERS' if side == 0 else '1932', font=paint2d._font(paint2d.FONT_SIGN, 54), fill=ink, anchor='mm')
            for k in range(9):
                y = 130 + k * 50
                d.line([(x0, y), (x0 + w / 2 - 80, y)], fill=(160, 180, 200, 255), width=3)
            d.line([(x0 + 90, 110), (x0 + 90, 560)], fill=(214, 90, 90, 255), width=3)
    return W._canvas('ledger', [1], w, h, draw)


def slip_img(i):
    """A paper order slip pinned on the board."""
    w, h = 300, 400
    rnd = random.Random(i)

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(248, 244, 230, 255), outline=(170, 160, 140, 255), width=4)
        d.text((w / 2, 50), 'ORDER', font=paint2d._font(paint2d.FONT_SIGN, 56), fill=INK + (255,), anchor='mm')
        for k in range(5):
            d.line([(30, 120 + k * 48), (w - 30 - rnd.randrange(0, 90), 120 + k * 48)], fill=(120, 110, 100, 255), width=8)
        d.ellipse([w / 2 - 12, 8, w / 2 + 12, 32], fill=(200, 40, 35, 255))
    return W._canvas('slip', [i, 1], w, h, draw)


def cork_img():
    w, h = 700, 500

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(190, 140, 90, 255))
        rnd = random.Random(3)
        for _ in range(2500):
            x, y = rnd.randrange(w), rnd.randrange(h)
            c = rnd.choice(((170, 120, 76), (206, 158, 104), (150, 104, 64)))
            d.ellipse([x, y, x + 4, y + 4], fill=c + (255,))
    return W._canvas('cork', [1], w, h, draw)


def letter_img(ch, color):
    s = 256

    def draw(im, d):
        d.rectangle([0, 0, s, s], fill=(236, 214, 170, 255))
        d.rectangle([10, 10, s - 10, s - 10], outline=color + (255,), width=14)
        d.text((s / 2, s / 2 + 8), ch, font=paint2d._fit(d, ch, paint2d.FONT_SIGN, s * 0.7, int(s * 0.74)), fill=color + (255,), anchor='mm')
    return W._canvas('lblock', [ch, list(color)], s, s, draw)


def chalk_img():
    """A schoolroom slate: LEG GODT = PLAY WELL."""
    w, h = 1000, 640

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(38, 64, 50, 255))
        rnd = random.Random(2)
        for _ in range(60):  # old chalk smudges
            x, y = rnd.randrange(w), rnd.randrange(h)
            d.ellipse([x, y, x + rnd.randrange(30, 90), y + rnd.randrange(10, 30)], fill=(56, 84, 68, 255))
        chalk = (244, 244, 232, 255)
        d.text((w / 2, 170), 'LEG GODT', font=paint2d._fit(d, 'LEG GODT', paint2d.FONT_SIGN, w * 0.8, 200), fill=chalk, anchor='mm')
        d.text((w / 2, 330), '=', font=paint2d._font(paint2d.FONT_SIGN, 110), fill=(250, 214, 90, 255), anchor='mm')
        d.text((w / 2, 490), 'PLAY WELL', font=paint2d._fit(d, 'PLAY WELL', paint2d.FONT_SIGN, w * 0.8, 180), fill=chalk, anchor='mm')
    return W._canvas('slate', [1], w, h, draw)


def brick_drawing(d, cx, cy, s, col, line=4):
    """A flat drawing of a 2×4 brick seen from the front: body and studs (for boxes and papers)."""
    bw, bh = 200 * s, 70 * s
    d.rectangle([cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2], fill=col, outline=INK + (255,), width=line)
    for k in range(4):
        x = cx - bw / 2 + bw * (k + 0.5) / 4
        d.rectangle([x - 16 * s, cy - bh / 2 - 16 * s, x + 16 * s, cy - bh / 2], fill=col, outline=INK + (255,), width=line)


def box_img():
    """The British toy's box lid: SELF-LOCKING BUILDING BRICKS, MADE IN ENGLAND (a generic box, no brand)."""
    w, h = 1000, 680

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(244, 230, 196, 255))
        d.rectangle([20, 20, w - 20, h - 20], outline=(30, 60, 140, 255), width=16)
        d.text((w / 2, 110), 'SELF-LOCKING', font=paint2d._fit(d, 'SELF-LOCKING', paint2d.FONT_SIGN, w * 0.8, 130), fill=(200, 30, 30, 255), anchor='mm')
        d.text((w / 2, 230), 'BUILDING BRICKS', font=paint2d._fit(d, 'BUILDING BRICKS', paint2d.FONT_SIGN, w * 0.8, 110), fill=(30, 60, 140, 255),
               anchor='mm')
        for k, (x, y, c) in enumerate(((330, 420, RED), (560, 420, BLUE), (445, 350, YELLOW), (680, 350, GREEN))):
            brick_drawing(d, x, y, 1.0, c + (255,))
        d.text((w / 2, 590), 'MADE IN ENGLAND', font=paint2d._font(paint2d.FONT_BOLD, 52), fill=INK + (255,), anchor='mm')
    return W._canvas('britbox', [1], w, h, draw)


def patent_img():
    """The 1958 patent: the brick with studs on top and tubes inside, drawn from the side and from below."""
    w, h = 760, 980

    def draw(im, d):
        ink = (30, 30, 40, 255)
        d.rectangle([0, 0, w - 1, h - 1], fill=(244, 240, 228, 255))
        d.text((w / 2, 80), 'PATENT', font=paint2d._font(paint2d.FONT_SIGN, 96), fill=ink, anchor='mm')
        d.text((w / 2, 160), 'TOY BUILDING BRICK', font=paint2d._font(paint2d.FONT_BOLD, 40), fill=ink, anchor='mm')
        d.line([(60, 200), (w - 60, 200)], fill=ink, width=4)
        brick_drawing(d, w / 2, 340, 2.4, (255, 255, 255, 255), line=5)  # FIG. 1 from the side
        d.text((120, 440), 'FIG. 1', font=paint2d._font(paint2d.FONT_BOLD, 28), fill=ink, anchor='lm')
        d.rectangle([w / 2 - 240, 500, w / 2 + 240, 740], outline=ink, width=6)  # FIG. 2 from below: the tubes
        d.rectangle([w / 2 - 222, 518, w / 2 + 222, 722], outline=ink, width=3)
        for k in range(3):
            x = w / 2 - 120 + k * 120
            d.ellipse([x - 46, 574, x + 46, 666], outline=ink, width=6)
            d.ellipse([x - 30, 590, x + 30, 650], outline=ink, width=3)
        d.text((120, 770), 'FIG. 2', font=paint2d._font(paint2d.FONT_BOLD, 28), fill=ink, anchor='lm')
        d.text((w / 2, 870), 'FILED 28 JANUARY 1958', font=paint2d._font(paint2d.FONT_SIGN, 50), fill=ink, anchor='mm')
    return W._canvas('patent', [1], w, h, draw)


def stamp_img(text='PATENTED', col=(214, 30, 26), w=900, h=360, seed=2):
    """A red rubber-stamp impression with worn ink (transparent around it)."""
    def draw(im, d):
        c = col + (235,)
        d.rounded_rectangle([20, 20, w - 20, h - 20], radius=40, outline=c, width=24)
        d.text((w / 2, h / 2 + 6), text, font=paint2d._fit(d, text, paint2d.FONT_SIGN, w * 0.82, int(h * 0.66)), fill=c, anchor='mm')
        rnd = random.Random(seed)
        px = im.load()
        for _ in range(700):
            x, y, r = rnd.randrange(w), rnd.randrange(h), rnd.randrange(2, 6)
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    if 0 <= x + dx < w and 0 <= y + dy < h and dx * dx + dy * dy <= r * r:
                        q = px[x + dx, y + dy]
                        px[x + dx, y + dy] = (q[0], q[1], q[2], q[3] // 4)
    return W._canvas('stamp', [text, list(col), w, h, seed, 2], w, h, draw)


# ------------------------------------------------------------------ props

def plastic(T, color):
    return T.paint('abs%02x%02x%02x' % color, color, rough=0.2, spec=0.7)


def brick(T, loc, color, nx=4, ny=2, u=0.07, parent=None, name='brick', rot=(0, 0, 0), under=False):
    """A plastic building brick (nx × ny studs, pitch u; height 1.2u) with its origin at the bottom centre.
    under=True builds it hollow, with the tubes inside that grip the studs below (to be seen from underneath)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.rotation_euler = rot
    m = plastic(T, color)
    H, ol = 1.2 * u, 0.03 * u
    sol = ol if u >= 0.1 else 0.0
    if under:
        t = 0.15 * u
        T.prop(name + 'top', T._box((nx * u, ny * u, t), off=(0, 0, H - t / 2)), color, parent=root, ol=ol, mat=m)
        for sy in (-1, 1):
            T.prop(name + 'wall', T._box((nx * u, t, H - t), off=(0, sy * (ny * u / 2 - t / 2), (H - t) / 2)), color, parent=root, ol=ol, mat=m)
        for sx in (-1, 1):
            T.prop(name + 'wall', T._box((t, ny * u - 2 * t, H - t), off=(sx * (nx * u / 2 - t / 2), 0, (H - t) / 2)), color, parent=root, ol=ol, mat=m)
        hole = T.paint('tubehole', tuple(int(c * 0.35) for c in color), rough=0.6)
        for i in range(nx - 1):
            for j in range(ny - 1):
                x, y = (i - (nx - 2) / 2) * u, (j - (ny - 2) / 2) * u
                T.prop(name + 'tube', T._cyl(0.41 * u, H - t, 24, off=(x, y, (H - t) / 2)), color, parent=root, ol=ol, mat=m)
                T.mesh(name + 'hole', T._cyl(0.3 * u, 0.01 * u, 24, off=(x, y, -0.004 * u)), hole, parent=root)
    else:
        T.prop(name + 'body', T._box((nx * u, ny * u, H), off=(0, 0, H / 2), bevel=0.03 * u), color, parent=root, ol=ol, mat=m)
    for i in range(nx):
        for j in range(ny):
            T.prop(name + 'stud', T._cyl(0.3 * u, 0.2 * u, 20, off=((i - (nx - 1) / 2) * u, (j - (ny - 1) / 2) * u, H + 0.1 * u)), color,
                   parent=root, ol=sol, mat=m)
    return root


def duck(T, loc, s=1.0, parent=None, name='duck', yaw=0.0):
    """A wooden pull-along duck on red wheels (faces +X before yaw), about 0.33 m tall at s = 1."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.scale = (s, s, s)
    root.rotation_euler = (0, 0, yaw)
    wood = T.paint('duckwood', WOOD, rough=0.55, tex='wood', color2=(190, 146, 92), scale=8)
    T.prop('dbase', T._box((0.3, 0.12, 0.025), off=(0, 0, 0.06)), (170, 120, 72), parent=root, ol=0.003, tex='wood')
    for x in (-0.1, 0.1):
        for y in (-0.07, 0.07):
            T.prop('dwheel', T._cyl(0.045, 0.02, 16, axis='Y'), RED, loc=(x, y, 0.045), parent=root, ol=0.003)
    T.prop('dbody', T._sphere(0.1, scale=(1.5, 0.75, 0.8)), WOOD, loc=(-0.01, 0, 0.16), parent=root, ol=0.004, mat=wood)
    T.prop('dtail', T._cyl(0.006, 0.09, 10, r2=0.05, axis='X'), WOOD, loc=(-0.17, 0, 0.2), rot=(0, math.radians(-25), 0), parent=root, ol=0.003,
           mat=wood)
    T.prop('dneck', T._cyl(0.035, 0.1, 12, off=(0, 0, 0.05)), WOOD, loc=(0.1, 0, 0.18), parent=root, ol=0.003, mat=wood)
    T.prop('dhead', T._sphere(0.06), WOOD, loc=(0.11, 0, 0.3), parent=root, ol=0.004, mat=wood)
    T.prop('dbeak', T._cyl(0.03, 0.07, 12, r2=0.005, axis='X', off=(0.035, 0, 0)), (232, 120, 30), loc=(0.15, 0, 0.29), parent=root, ol=0.003)
    for y in (-0.045, 0.045):
        T.prop('deye', T._sphere(0.012), (20, 20, 24), loc=(0.135, y, 0.315), parent=root, ol=0.0)
        T.prop('dwing', T._sphere(0.06, scale=(1.4, 0.3, 0.7)), RED, loc=(-0.02, y * 1.6, 0.17), parent=root, ol=0.003)
    return root


def toy_truck(T, loc, s=1.0, parent=None, name='truck', color=(214, 170, 110)):
    """A carved wooden toy lorry (faces +X)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.scale = (s, s, s)
    wood = T.paint('truckwood', color, rough=0.55, tex='wood', color2=tuple(int(c * 0.88) for c in color), scale=8)
    T.prop('tbed', T._box((0.22, 0.12, 0.05), off=(-0.04, 0, 0.07)), color, parent=root, ol=0.003, mat=wood)
    T.prop('tcab', T._box((0.08, 0.11, 0.08), off=(0.1, 0, 0.12)), color, parent=root, ol=0.003, mat=wood)
    T.prop('tside', T._box((0.15, 0.12, 0.04), off=(-0.07, 0, 0.115)), GREEN, parent=root, ol=0.003)
    for x in (-0.1, 0.09):
        for y in (-0.065, 0.065):
            T.prop('twheel', T._cyl(0.035, 0.02, 14, axis='Y'), RED, loc=(x, y, 0.035), parent=root, ol=0.003)
    return root


def yoyo(T, loc, color, name='yoyo', string=0.45):
    """A wooden yo-yo hanging on its string (loc = its middle; the string runs up)."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    for y in (-0.017, 0.017):
        T.prop('ydisc', T._cyl(0.055, 0.022, 24, axis='Y', off=(0, y, 0)), color, parent=root, ol=0.003, rough=0.4)
    T.prop('yaxle', T._cyl(0.014, 0.014, 10, axis='Y'), WOOD, parent=root, ol=0.0)
    T.prop('ystring', T._cyl(0.003, string, 6, off=(0, 0, string / 2)), (246, 244, 236), parent=root, ol=0.0)
    return root


def letter_block(T, loc, ch, color, s=0.15, name='lblock', yaw=0.0):
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('lbbox', T._box((s, s, s), off=(0, 0, s / 2), bevel=0.01), (236, 214, 170), parent=root, ol=0.004, tex='wood', scale=10)
    p = letter_img(ch, color)
    T.picture(name + 'f', p, s * 0.88, s * 0.88, loc=(0, -s / 2 - 0.002, s / 2), parent=root, thick=0.002)
    T.picture(name + 't', p, s * 0.88, s * 0.88, loc=(0, 0, s + 0.002), rot=(math.radians(-90), 0, 0), parent=root, thick=0.002)
    return root


def flag_pole(T, loc, img, h=3.2, w=0.95, fh=0.72, name='pole'):
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    T.prop('fpole', T._cyl(0.035 * h / 3, h, 10, off=(0, 0, h / 2)), (246, 244, 236), parent=root, ol=0.004 * h / 3)
    T.prop('fball', T._sphere(0.06 * h / 3), GOLD, loc=(0, 0, h + 0.04 * h / 3), parent=root, ol=0.003, rough=0.25)
    f = T.picture(name + 'flag', img, w, fh, loc=(w / 2 + 0.03 * h / 3, 0, h - fh / 2 - 0.06 * h / 3), parent=root, thick=0.01)
    return root, f


def blaze(T, spots, t0, t1, seed=1, s=1.0, name='fire', light=True):
    """Flickering cartoon flames at each spot from t0 (they grow in over 0.3 s)."""
    rnd = random.Random(seed)
    mats = [T.flat('flame%d' % k, c, 6.0) for k, c in enumerate(((255, 90, 20), (255, 160, 40), (255, 222, 110)))]
    for (x, y, z) in spots:
        for k in range(3):
            r = 0.25 * s * (1 - 0.24 * k)
            fl = T.mesh(name, T._sphere(r, scale=(1, 0.7, 2.2), taper=0.75), mats[k], loc=(x + rnd.uniform(-0.1, 0.1) * s, y - 0.06 * k, z + 0.08 * k * s))
            g = t0 + rnd.uniform(0, 0.25)
            T.key(fl, 'scale', g - 0.01, (0.001,) * 3)
            T.key(fl, 'scale', g + 0.3, (1, 1, 1))
            t = g + 0.4
            while t < t1 + 0.2:
                v = rnd.uniform(0.78, 1.22)
                T.key(fl, 'scale', t, (v * 0.9 + 0.1, v, rnd.uniform(0.8, 1.35)))
                t += rnd.uniform(0.09, 0.15)
    if light and spots:
        cx = sum(p[0] for p in spots) / len(spots)
        cy = min(p[1] for p in spots)
        cz = sum(p[2] for p in spots) / len(spots)
        T.lamp((cx, cy - 1.6, cz + 0.8), 700 * s * len(spots) ** 0.5, (255, 130, 50), 2.0)


def table_flag(T, loc, kind='dk', name='tflag'):
    root, f = flag_pole(T, loc, flag_img(kind), h=0.36, w=0.2 if kind == 'dk' else 0.24, fh=0.15 if kind == 'dk' else 0.12, name=name)
    T.prop('tfbase', T._cyl(0.04, 0.02, 14, off=(0, 0, 0.01)), (60, 50, 44), parent=root, ol=0.002)
    return root


def moulder(T, loc, presses=(), name='moulder'):
    """A 1949 injection-moulding machine facing -Y: a green steel base, a column with a hopper of plastic pellets, a
    press head that comes down on the mould at every t in presses; a brick pops out onto the tray in front each time."""
    x, y, z = loc
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    metal = T.paint('mmetal', (86, 120, 104), rough=0.4, spec=0.5)
    steel = T.paint('msteel', (190, 192, 198), rough=0.3, spec=0.7)
    T.prop('mbase', T._box((1.3, 0.9, 0.95), off=(0, 0, 0.475), bevel=0.04), (86, 120, 104), parent=root, ol=0.01, mat=metal)
    T.prop('mcol', T._box((0.5, 0.5, 1.1), off=(0, 0.12, 1.5), bevel=0.03), (86, 120, 104), parent=root, ol=0.008, mat=metal)
    T.prop('mhopper', T._cyl(0.08, 0.45, 18, r2=0.32, off=(0, 0, 0.225)), (190, 192, 198), loc=(0, 0.15, 2.05), parent=root, ol=0.006, mat=steel)
    rnd = random.Random(4)
    for k in range(14):
        a, r = rnd.uniform(0, 2 * math.pi), rnd.uniform(0, 0.24)
        T.prop('pellet', T._sphere(0.035), rnd.choice(BRICKS), loc=(math.cos(a) * r, 0.15 + math.sin(a) * r, 2.47), parent=root, ol=0.0)
    T.prop('mmould', T._box((0.5, 0.4, 0.12), off=(0, 0, 0.06)), (150, 150, 156), loc=(0, -0.22, 0.95), parent=root, ol=0.005, mat=steel)
    ram = T.prop('mram', T._box((0.36, 0.36, 0.25), off=(0, 0, -0.125)), (190, 192, 198), loc=(0, -0.22, 1.6), parent=root, ol=0.006, mat=steel)
    T.prop('mrod', T._cyl(0.05, 0.5, 12, off=(0, 0, 0.25)), (190, 192, 198), loc=(0, -0.22, 1.6), parent=ram, ol=0.004, mat=steel)
    for k, c in enumerate(((60, 220, 90), (255, 200, 60), (240, 60, 50))):
        T.mesh('mlight', T._sphere(0.035), T.flat('mlight%d' % k, c, 5.0), loc=(-0.45 + k * 0.12, -0.46, 0.75), parent=root)
    T.prop('mdial', T._cyl(0.08, 0.02, 20, axis='Y'), (240, 240, 236), loc=(0.38, -0.46, 0.72), parent=root, ol=0.004)
    T.prop('mtray', T._box((1.0, 0.36, 0.05), off=(0, 0, 0.025)), (150, 150, 156), loc=(0, -0.68, 0.8), parent=root, ol=0.005, mat=steel)
    T.prop('mtrayleg', T._box((0.06, 0.06, 0.8), off=(0, 0, 0.4)), (70, 70, 76), loc=(0, -0.74, 0), parent=root, ol=0.004)
    for i, tp in enumerate(presses):
        T.key(ram, 'location', tp - 0.22, (0, -0.22, 1.6))
        T.key(ram, 'location', tp - 0.04, (0, -0.22, 1.32))
        T.key(ram, 'location', tp + 0.12, (0, -0.22, 1.32))
        T.key(ram, 'location', tp + 0.36, (0, -0.22, 1.6))
        b = brick(T, (x - 0.32 + i * 0.3, y - 0.68, z + 0.85), BRICKS[i % 5], u=0.05, name='mbrick%d' % i, rot=(0, 0, 0.2 * (i - 1)))
        pop_in(T, b, tp + 0.14)
        sparkles(T, tp + 0.14, (x - 0.32 + i * 0.3, y - 0.7, z + 0.95), n=8, r=0.3, seed=i + 5)
    return root


def lego_hall(T, loc=(0, 5, 0), w=9.0, h=3.6, glow=False, letters=True, seed=4, grove=True):
    """The carpenter's long wooden workshop facing -Y (front at loc.y), with LEGO painted in wooden letters over the
    door, under a grove of big old trees whose crowns rise over the roof (grove); returns (root, letters base)."""
    if grove:
        hall_grove(T, loc, w, seed, k=h / 3.6)
    root = K.building(at=loc, w=w, d=7, h=h, wall=(222, 198, 150), trim=(120, 60, 40), roof=(150, 60, 44), windows=3, door=True, sign=None,
                      walls='siding', chimney=True, smoke=False, glow=glow, flowers=True, signs=0, seed=seed)
    base = None
    if letters:
        T.prop('hallboard', T._box((2.8, 0.06, 0.95), off=(0, 0, 0.475)), CREAM, loc=(0, -0.05, h - 1.2), parent=root, ol=0.012)
        L = W.letters3d(T, 'LEGO', (0, 0, 0), h=0.68, depth=0.08, color=(170, 36, 28), name='hallname', ol=0.012)
        base = L[0][1].parent
        base.parent = root
        base.location = (0, -0.1, h - 1.07)
    return root, base


def night(T, seed=4):
    T.sky((10, 12, 30), (36, 36, 70), 0.3, cover=0.4, seed=seed)  # painted stars and a moon with a halo
    T.sun(30, -60, 0.35, (150, 170, 255), angle=1)


def hall_grove(T, loc, w, seed=4, k=1.0):
    """Background (round 3): the shots look straight at the hall's long front, so only what rises over its roof
    shows — big old beeches and limes behind it, two dark spruces at the ends, in a ragged line (never a wall)."""
    rnd = random.Random(seed + 11)
    greens = ((80, 140, 60), (96, 150, 64), (70, 126, 58), (110, 156, 70), (122, 150, 62))
    x = loc[0] - w / 2 - 3.0
    while x < loc[0] + w / 2 + 3.0:
        K.tree((x + rnd.uniform(-0.8, 0.8), loc[1] + rnd.uniform(10.0, 16.0), 0), s=rnd.uniform(1.9, 2.6) * k * k, color=rnd.choice(greens),
               seed=int(x * 7) + seed)
        x += rnd.uniform(3.0, 4.2)
    for sx in (-1, 1):
        K.tree((loc[0] + sx * (w / 2 + 6.5), loc[1] + 12.0, 0), s=2.3 * k * k, kind='pine', color=(54, 100, 62), seed=seed + 40 + sx)


def outdoors(T, seed=4, dark=False):
    if dark:
        night(T, seed)
        T.ground(300, (40, 58, 44), (30, 44, 34), tex='ground', scale=0.15, z=-0.02)
        K.hills(600, 60, 14, 0.012, (34, 48, 40), (24, 34, 28), center=(0, 30), seed=seed)
    else:
        W.day(T, seed=seed, backdrop='hills')
        T.ground(300, (120, 160, 80), (96, 136, 64), tex='ground', scale=0.15, z=-0.02)
        K.hills(600, 60, 14, 0.012, (120, 160, 80), (90, 130, 60), center=(0, 30), seed=seed)
        W.far(T, seed, False, town_yaw=None, woods=120)
    # Billund round the workshop: red, yellow and white Danish farmhouses over the fields (their windows lit at
    # night), the village church far down the road, birds and a biplane by day
    W.village_round(T, (0, 20), 40, seed=seed, evening=dark, style='nordic', end=(0, 72), woods=False, life_era='1920s',
                    clear=lambda x, y: abs(x) < 32 and -12 < y < 44, n=22)


# ------------------------------------------------------------------ sets

def playroom(T, S, n=9, seed=1):
    """A kid's bedroom today (back wall face y = 3.9, sides x ±3.9): a rug, a window, shelves, a toy box and a tower of
    n plastic bricks at TOWER; returns the tower's bricks, bottom first."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.0, (255, 236, 210))
    K.room(8, 8, 3.0, wall=(176, 206, 232), floor=(170, 124, 80), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(176, 206, 232), stripe=(162, 194, 224), tex='stripes', scale=10)
    W.soft_light(T, 3.9, 3.0, warm=(255, 230, 200), fill=0.95)
    K.window((-1.7, 3.88, 1.7), 1.6, 1.3, 'hills', seed=seed)
    K.rug((0.2, 1.7, 0), 3.4, 2.4, seed=seed + 1)
    K.shelf((2.3, 3.88, 0), w=1.6, levels=(0.5, 1.0, 1.5), seed=seed + 2, items='books')
    K.framed((0.7, 3.88, 1.95), 0.7, 0.55, 'hills', seed=seed + 3, frame=(230, 90, 70))
    K.crate((-2.9, 3.1, 0), s=0.6, color=(230, 96, 72))
    rnd = random.Random(seed)
    tower = []
    for k in range(n):
        b = brick(T, (TOWER[0] + (0.035 if k % 2 else -0.035), TOWER[1], TOWER[2] + k * 0.084), BRICKS[k % 5], u=0.07, name='tb%d' % k,
                  rot=(0, 0, math.pi / 2 if k % 3 == 2 else 0))
        tower.append(b)
    for k in range(9):  # loose bricks on the rug
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(0.45, 1.3)
        brick(T, (TOWER[0] + math.cos(a) * r, TOWER[1] + 0.3 + math.sin(a) * r * 0.6, 0), BRICKS[(k + 2) % 5], u=0.07,
              nx=rnd.choice((2, 4)), name='lb%d' % k, rot=(0, 0, rnd.uniform(0, math.pi)))
    for k in range(3):  # a little wall someone started
        for j in range(2):
            brick(T, (0.95 + j * 0.28 + (0.14 if k % 2 else 0), 2.45, k * 0.084), BRICKS[(k + j) % 5], u=0.07, name='wb')
    K.motes((-3.0, 3.0, 0.0, 3.6, 0.3, 2.6), n=30, seed=seed)
    return tower


def workshop(T, S, seed=1, evening=False):
    """The carpenter's 1932 workshop (W.workshop re-dressed in wooden planks): back wall y = 6, side walls x ±4.9; the
    main bench at (0, 4.6) with its top at BENCH_Z, a pegboard behind it, a window at x -2.9, a side bench on the
    left wall, crates and a barrel on the right."""
    W.workshop(T, seed=seed, lamp=True, door_light=not evening)
    W.restyle_room(mat=T.paint('planks', (168, 120, 76), rough=0.85, tex='wood', color2=(140, 98, 60), scale=3),
                   floor=((124, 88, 56), (106, 74, 46)), floor_tex='wood')
    if evening:
        T.lamp((-2.9, 4.6, 2.0), 160, (255, 170, 100), 1.6, kind='AREA')
    rnd = random.Random(seed)
    for k in range(5):  # planks leaning on the wall
        T.prop('plank', T._box((0.18, 0.03, 2.2), off=(0, 0, 1.1)), (186, 140, 92), loc=(-1.95 + k * 0.1, 5.72 - k * 0.04, 0),
               rot=(math.radians(-8 - k), 0, rnd.uniform(-0.05, 0.05)), ol=0.004, tex='wood')
    T.prop('plane', T._box((0.26, 0.07, 0.07), off=(0, 0, 0.035)), (150, 100, 60), loc=(-1.0, 4.4, BENCH_Z), rot=(0, 0, 0.3), ol=0.003, tex='wood')
    T.prop('planeknob', T._sphere(0.03), (60, 40, 30), loc=(-0.92, 4.42, BENCH_Z + 0.08), ol=0.002)
    for k in range(10):  # shavings on the bench
        T.prop('shaving', W._torus(0.025, 0.006, seg=10, rs=4), (236, 206, 160), loc=(-0.7 + rnd.uniform(-0.25, 0.25), 4.45 + rnd.uniform(-0.12, 0.12),
               BENCH_Z + 0.006), rot=(rnd.uniform(0, 1.5), 0, rnd.uniform(0, 3)), ol=0.0)


def living_1930s(T, S, seed=2):
    """A 1930s Danish parlour: back wall face y = 3.9, sides x ±3.9; striped paper, wainscot, a rug, a window, an
    armchair, a slate on the back wall."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.0, (255, 236, 210))
    K.room(8, 8, 3.0, wall=(214, 186, 140), floor=(130, 90, 56), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(214, 186, 140), stripe=(196, 166, 120), tex='stripes', scale=12)
    K.wainscot(8, 8, at=(0, -3, 0), color=(110, 70, 44), rail=(230, 214, 176))
    W.soft_light(T, 3.9, 3.0, warm=(255, 226, 186), fill=0.95)
    K.window((-1.8, 3.88, 1.75), 1.4, 1.3, 'hills', seed=seed)
    K.rug((0.1, 1.9, 0), 3.4, 2.4, seed=seed + 1)
    W.armchair((2.7, 2.7, 0), yaw=math.radians(-35), color=(60, 110, 90))
    K.shelf((-3.1, 3.88, 0), w=1.2, levels=(0.6, 1.2, 1.8), seed=seed + 2, items='books')


def studio_dark(T, S):
    """A dark showroom: a glossy black floor, a soft key light and coloured rim lights."""
    T.sky((10, 10, 14), (24, 24, 32), 0.15)
    T.sun(50, -40, 0.4, (255, 240, 220))
    T.ground(60, (30, 30, 36), (22, 22, 28), tex='noise', scale=2, z=0.0)
    T.lamp((0.0, -1.2, 3.4), 700, (255, 244, 226), 0.8)
    T.lamp((-2.4, 1.6, 1.4), 260, (90, 140, 255), 1.0)
    T.lamp((2.4, 1.6, 1.4), 260, (255, 120, 90), 1.0)
    T.prop('backdrop', T._cyl(9.0, 6.0, 48, off=(0, 0, 3.0)), (20, 20, 26), loc=(0, 4.0, 0), ol=0.0, rough=0.9)


# ------------------------------------------------------------------ the shots

def s_hook(T, S):
    """Lego started… — a kid's tower of plastic bricks; three more bricks drop and click on top, one on each word."""
    tower = playroom(T, S)
    for k, (word, fb) in zip((6, 7, 8), (('started', 0.34), ('with', 0.88), ('a', 1.34))):
        t = max(at(S, word, fb), S.t0 + 0.26)
        b = tower[k]
        loc = tuple(b.location)
        drop(T, b, t, loc, h=0.9, fall=0.24)
        sparkles(T, t, (loc[0], loc[1] - 0.05, loc[2] + 0.1), n=6, r=0.25, seed=k)
    kid = T.Actor('kid', KID, at=(-0.8, 2.45, 0), h=1.25, face=1)
    kid.pose(S.t0, 'idle').mood(S.t0, 'happy').pose(at(S, 'with', 0.88), 'cheer').react(at(S, 'with', 0.88), 'jump')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.4)
    cam.key(S.t0, LOOP_EYE, LOOP_AT)  # round 4: the hero arc round the growing tower, from the loop frame
    cam.orbit(S.t0, S.t1, LOOP_AT, a1=math.degrees(math.atan2(LOOP_EYE[1] - LOOP_AT[1], LOOP_EYE[0] - LOOP_AT[0])) + 24.0, start=LOOP_EYE,
              radius1=1.0, height1=0.55)
    cam.zoom(S.t0, LOOP_LENS).zoom(S.t1, 28)
    cam.focus(S.t0, (TOWER[0], TOWER[1], 0.5))


def s_carpenter(T, S):
    """…with a carpenter — 1932: the carpenter hammering at his bench in a wooden workshop full of sun and sawdust."""
    workshop(T, S)
    o = T.Actor('ole', OLE, at=OLE_AT, h=1.95, face=-1)
    o.pose(S.t0, 'raise').hold(S.t0, 'hammer').mood(S.t0, 'happy')
    for k in range(4):
        o.react(S.t0 + 0.1 + k * 0.38, 'nod')
    chair = T._link(bpy.data.objects.new('chair', None))
    chair.location = (-0.95, 4.45, BENCH_Z)
    T.prop('cseat', T._box((0.32, 0.3, 0.04), off=(0, 0, 0.22)), (186, 140, 92), parent=chair, ol=0.004, tex='wood')
    for sx in (-0.13, 0.13):
        for sy in (-0.12, 0.12):
            T.prop('cleg', T._box((0.03, 0.03, 0.22), off=(sx, sy, 0.11)), (170, 124, 80), parent=chair, ol=0.003, tex='wood')
    T.prop('cback', T._box((0.32, 0.03, 0.28), off=(0, 0.135, 0.38)), (186, 140, 92), parent=chair, ol=0.004, tex='wood')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.9, 2.3, 1.6), (0.25, 4.9, 1.35)).key(S.t1, (-0.5, 2.85, 1.55), (0.3, 4.9, 1.35))
    cam.focus(S.t0, (0.3, 5.0, 1.4))


def s_outofwork(T, S):
    """…who was running out of work. — the order book lies open on the bench: two empty pages; he puts his face in his
    hand on "work."."""
    workshop(T, S)
    tw = at(S, 'work.', S.t0 + 0.5)
    T.picture('ledger', ledger_img(), 0.6, 0.4, loc=(0.25, 4.36, BENCH_Z + 0.004), rot=(math.radians(-90), 0, 0.04), thick=0.006)
    o = T.Actor('ole', OLE, at=OLE_AT, h=1.95, face=-1)
    o.pose(S.t0, 'think').mood(S.t0, 'worried').look(S.t0, -0.3).pose(tw, 'facepalm').mood(tw, 'sad').react(tw, 'flinch').react(S.t0 + 0.25, 'sweat')
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (0.25, 3.3, 1.62), (0.25, 4.7, 1.3)).key(S.t1, (0.25, 3.62, 1.56), (0.25, 4.7, 1.32))
    cam.focus(S.t0, (0.25, 4.5, 1.2))


def s_1932(T, S):
    """1932, — a gold 1932 crashes onto a Danish country road between the fields."""
    outdoors(T, seed=6)
    W.country_road(T, y=0.0, width=3.2, length=80, seed=6)
    rnd = random.Random(6)
    for k in range(6):
        K.farmhouse((rnd.uniform(-30, 30), rnd.uniform(22, 40), 0), yaw=rnd.uniform(-0.4, 0.4), color=(246, 240, 226), roof=(150, 60, 44), seed=k,
                    detail=False, chair=False)
    K.fence((-30, 7.5, 0), (30, 7.5, 0), n=40, color=(150, 120, 90))
    ty = at(S, '1932,', S.t0 + 0.2)
    crash_year(T, '1932', (0.0, 4.5, 0), max(ty, S.t0 + 0.26), h=1.6, name='y1932')
    poof(T, max(ty, S.t0 + 0.26), (0.0, 4.2, 0.1), n=10, r=1.3, seed=3, color=(210, 196, 170))
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.8, -2.4, 0.6), (0.0, 4.5, 1.1)).key(S.t1, (0.5, -1.6, 0.75), (0.0, 4.5, 1.0))
    cam.focus(S.t0, (0, 4.5, 0.8))
    cam.shake(0.01, 3.0)


def s_billund(T, S):
    """Billund, Denmark. — a little brick street of step-gabled houses: the village sign, and Danish flags that pop up
    along the street on "Denmark."."""
    W.day(T, seed=7, backdrop='hills')
    T.ground(300, (120, 160, 80), (96, 136, 64), tex='ground', scale=0.15, z=-0.02)
    K.hills(600, 60, 14, 0.012, (120, 160, 80), (90, 130, 60), center=(0, 40), seed=7)
    # the rest of the village past the street: more step-gabled roofs, the white church, farms on the hills, birds
    W.village_round(T, (0, 14), 30, seed=7, style='nordic', end=(0, 30), clear=lambda x, y: abs(x) < 14 and -10 < y < 30,
                    life_era='1920s', foliage=((80, 130, 60), (60, 110, 55), (110, 146, 64)))
    T.prop('street', T._box((5.0, 60.0, 0.04), off=(0, 0, 0.0)), (150, 140, 130), loc=(0, 26, 0), ol=0.0, tex='brick', color2=(130, 120, 110), scale=8)
    cols = ((246, 236, 200), (200, 80, 60), (240, 210, 140), (246, 246, 240), (170, 60, 50), (236, 200, 120))
    for k in range(6):
        for sx in (-1, 1):
            W.gabled_house((sx * 3.6, 3.0 + k * 4.0, 0), w=3.6, d=6.0, h=6.0, kind='step', color=cols[(k * 2 + (sx > 0)) % 6],
                           yaw=math.radians(90 if sx < 0 else -90), seed=k * 2 + (sx > 0), roof=(150, 60, 44))
    K.signpost((1.9, 1.2, 0), 'BILLUND', color=(246, 246, 240), fg=(30, 30, 36))
    td = at(S, 'Denmark.', S.t0 + 0.6)
    for k, (x, y) in enumerate(((-2.2, 4.2), (2.2, 7.6), (-2.2, 11.4), (2.2, 15.2))):
        root, f = flag_pole(T, (x, y, 0), flag_img('dk'), h=3.4, name='dkpole%d' % k)
        pop_in(T, root, td + k * 0.08, dur=0.25)
    for i, (x, y) in enumerate(((-0.9, 5.0), (1.0, 7.5))):
        a = T.Actor(f'villager{i}', FOLK(i + 1), at=(x, y, 0), h=1.95, face=1 if x < 0 else -1)
        a.pose(S.t0, 'wave').mood(S.t0, 'happy').react(td + i * 0.1, 'jump')
    for sx in (-1, 1):  # round 4: villagers out on the street
        W.V.crowd((sx * 1.7, 4.5, 0.0), (sx * 1.7, 24.0, 0.0), n=5, era='1920s', width=0.6, seed=21 + sx, name='bilwalk', t=(S.t0, S.t1))
    cam = T.Cam(lens=24, fstop=4)
    # round 4: a drone flight — down out of the sky over the step-gabled roofs, into the street
    cam.key(S.t0, (-7.0, -16.0, 18.0), (0, 26, 0.0))
    cam.fly(S.t0, S.t1, [(-7.0, -16.0, 18.0), (-1.6, -6.0, 6.2), (0.3, 0.4, 1.65)], look=[(0, 26, 0.0), (0, 14, 2.0), (0.0, 12.0, 2.6)])
    W.edge_dressing(T, cam, S.t1, 'leaves', side=1, dist=1.3, seed=7, tree=2.5)
    cam.focus(S.t0, (1.9, 1.2, 2.2)).focus(S.t1, (0, 6, 2))


def s_depression(T, S):
    """The Great Depression hits. — a grey day: a queue outside a bank with CLOSED on its door; a giant red arrow
    slams down into the street on "hits."."""
    T.sky((140, 146, 156), (196, 196, 200), 0.6)
    T.sun(40, -60, 0.8, (220, 224, 232))
    T.ground(300, (150, 146, 140), (130, 126, 120), tex='noise', scale=0.3, z=-0.02)
    K.hills(600, 60, 14, 0.012, (120, 130, 110), (100, 110, 92), center=(0, 40), seed=3)
    K.building(at=(0, 6, 0), w=8, d=6, h=4.2, wall=(206, 196, 176), trim=(110, 100, 92), roof=(90, 80, 76), windows=2, door=True, sign='BANK',
               sign_color=((40, 40, 44), (240, 230, 200)), walls='brick', chimney=False, flowers=False, seed=3)
    T.picture('closed', paint2d.sign('CLOSED', 800, 300, bg=(250, 240, 210), fg=(190, 30, 30), border=(40, 30, 25)), 0.9, 0.34,
              loc=(0, 5.93, 1.35), thick=0.02)
    K.building(at=(-9, 7, 0), w=8, d=6, h=3.6, wall=(180, 170, 156), walls='brick', windows=3, sign='GROCER', flowers=False, seed=5)
    K.building(at=(9, 7, 0), w=8, d=6, h=3.6, wall=(170, 150, 130), walls='brick', windows=3, sign='HATS', flowers=False, seed=6)
    # the town behind the bank under the grey sky: roofs, chimneys, a church, a factory stack that has gone cold
    W.V.skyline(center=(0, 4), arc=(-65, 65), radius=(22, 150), era='1890s', seed=3, name='greytown', lamps=False, life=False)
    th = at(S, 'hits.', S.t0 + 1.1)
    for i in range(5):
        x, y = -0.9 - i * 0.75, 4.7 - i * 0.45
        a = T.Actor(f'queue{i}', FOLK(i), at=(x, y, 0), h=1.95, face=1)
        a.pose(S.t0, 'fold' if i % 2 else 'idle').mood(S.t0, 'worried').mood(th, 'scared').react(th + 0.03 * i, 'jump').react(th + 0.03 * i, 'shock')
    pts = [(-0.45, 2.4), (0.45, 2.4), (0.45, 1.1), (1.05, 1.1), (0.0, 0.0), (-1.05, 1.1), (-0.45, 1.1)]
    arrow = T.prop('arrow', W._prism(pts, 0.4), (200, 30, 30), loc=(2.0, 3.4, 0), ol=0.03, rough=0.35)
    T.key(arrow, 'location', S.t0, (2.0, 3.4, 9.0))
    T.key(arrow, 'location', th - 0.25, (2.0, 3.4, 9.0))
    T.key(arrow, 'location', th, (2.0, 3.4, -0.25))
    bounce(T, arrow, th)
    poof(T, th, (2.0, 3.2, 0.1), n=12, r=1.4, seed=4, color=(170, 160, 150))
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-1.0, -2.6, 1.5), (0.4, 4.0, 1.9)).key(S.t1, (-0.4, -1.7, 1.4), (0.6, 4.0, 1.8))
    cam.focus(S.t0, (-1.2, 4.2, 1.4))
    cam.shake(0.008, 2.0)


def s_dries(T, S):
    """Work dries up for Ole Kirk Kristiansen. — the order board on the workshop wall: the slips fall off one by one,
    the carpenter watches with his arms folded."""
    workshop(T, S, seed=2)
    T.picture('corkboard', cork_img(), 1.4, 1.0, loc=(-4.87, 3.7, 1.7), rot=(0, 0, math.radians(90)), thick=0.03, frame=(120, 80, 50))
    rnd = random.Random(5)
    words = ('dries', 'up', 'for', 'Ole', 'Kirk', 'Kristiansen.')
    for i, wd in enumerate(words):
        t = at(S, wd, S.t0 + 0.3 + i * 0.4)
        y0, z0 = 3.25 + (i % 3) * 0.42, 1.9 - (i // 3) * 0.42
        tilt = rnd.uniform(-0.2, 0.2)
        p = T.picture('slip%d' % i, slip_img(i), 0.24, 0.32, loc=(-4.84, y0, z0), rot=(0, tilt, math.radians(90)), thick=0.002)
        T.key(p, 'location', t, (-4.84, y0, z0))
        T.key(p, 'rotation_euler', t, (0, tilt, math.radians(90)))
        T.key(p, 'location', t + 0.5, (-4.5 + rnd.uniform(0, 0.4), y0 + rnd.uniform(-0.3, 0.3), 0.012))
        T.key(p, 'rotation_euler', t + 0.5, (math.radians(-90), 0, math.radians(90) + rnd.uniform(-0.8, 0.8)))
    o = T.Actor('ole', OLE, at=(-2.7, 3.3, 0), h=1.95, face=-1)
    o.pose(S.t0, 'fold').mood(S.t0, 'worried').mood(at(S, 'Ole', S.t0 + 1.1), 'sad').mood(S.t1 - 0.7, 'tired').react(S.t1 - 0.7, 'shake')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (1.0, 0.6, 1.6), (-3.6, 3.6, 1.45)).key(S.t1, (0.3, 1.4, 1.55), (-3.7, 3.6, 1.4))
    cam.focus(S.t0, (-4.6, 3.7, 1.6)).focus(S.t1 - 1.0, (-2.7, 3.3, 1.5))


def s_carving(T, S):
    """So he starts carving wooden toys instead. — the carpenter carves at his bench, shavings flying; the block
    becomes a toy lorry on "toys", then a duck and another lorry pop up beside it."""
    workshop(T, S, seed=3)
    tc, tt, ti = at(S, 'carving', S.t0 + 0.9), at(S, 'toys', S.t0 + 1.7), at(S, 'instead.', S.t0 + 2.3)
    blk = T.prop('woodblock', T._box((0.24, 0.12, 0.13), off=(0, 0, 0.065)), (220, 186, 136), loc=(0.05, 4.42, BENCH_Z), ol=0.004, tex='wood')
    T.key(blk, 'scale', tt - 0.01, (1, 1, 1))
    T.key(blk, 'scale', tt, (0.001, 0.001, 0.001))
    tr = toy_truck(T, (0.05, 4.42, BENCH_Z), s=1.2, name='newtruck')
    pop_in(T, tr, tt, s=(1.2, 1.2, 1.2))
    sparkles(T, tt, (0.05, 4.35, BENCH_Z + 0.15), n=12, r=0.4, seed=7)
    d = duck(T, (0.45, 4.45, BENCH_Z), s=0.8, name='newduck')
    pop_in(T, d, ti, s=(0.8, 0.8, 0.8))
    t2 = toy_truck(T, (-0.4, 4.45, BENCH_Z), s=1.0, name='truck2', color=(196, 150, 96))
    pop_in(T, t2, ti + 0.35)
    W.falling(T, S.t0 + 0.3, tt, (-0.1, 0.25, 4.3, 4.55), n=36, size=(0.015, 0.035), seed=4, colors=((236, 206, 160), (220, 186, 136)),
              z0=1.25, z1=BENCH_Z + 0.01, name='chip', spin=6)
    o = T.Actor('ole', OLE, at=OLE_AT, h=1.95, face=-1)
    o.pose(S.t0, 'hold').hold(S.t0, 'knife').mood(S.t0, 'think').mood(tc, 'determined').mood(tt, 'happy').react(tt, 'pop').react(tt, 'idea').pose(ti, 'present')
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (-0.55, 3.2, 1.55), (0.25, 4.7, 1.2)).key(S.t1, (-0.05, 3.62, 1.42), (0.15, 4.55, 1.12))
    cam.focus(S.t0, (0.1, 4.45, 1.1))


def s_ducks(T, S):
    """Wooden ducks, yo-yos. — down on the bench: a wooden duck rolls in on its string, a second one pops up beside it;
    then a rack of yo-yos pops up and they bob on their strings."""
    workshop(T, S, seed=3)
    td, ty = at(S, 'ducks,', S.t0 + 0.45), at(S, 'yo-yos.', S.t0 + 1.4)
    d1 = duck(T, (-1.1, 4.4, BENCH_Z), s=1.0, name='duck1')
    T.key(d1, 'location', S.t0, (-1.1, 4.4, BENCH_Z))
    T.key(d1, 'location', td, (-0.35, 4.4, BENCH_Z))
    T.prop('dstring', T._cyl(0.003, 0.6, 6, axis='X', off=(0.3, 0, 0)), (246, 244, 236), loc=(0.15, 0, 0.08), parent=d1, ol=0.0)
    d2 = duck(T, (0.05, 4.5, BENCH_Z), s=0.8, name='duck2', yaw=0.3)
    pop_in(T, d2, td, s=(0.8, 0.8, 0.8))
    rack = T._link(bpy.data.objects.new('yrack', None))
    rack.location = (0.55, 4.5, BENCH_Z)
    T.prop('ypost', T._box((0.04, 0.04, 0.6), off=(0, 0, 0.3)), (170, 120, 72), loc=(-0.2, 0, 0), parent=rack, ol=0.003, tex='wood')
    T.prop('ypost', T._box((0.04, 0.04, 0.6), off=(0, 0, 0.3)), (170, 120, 72), loc=(0.25, 0, 0), parent=rack, ol=0.003, tex='wood')
    T.prop('ybar', T._box((0.52, 0.04, 0.04)), (170, 120, 72), loc=(0.025, 0, 0.6), parent=rack, ol=0.003, tex='wood')
    T.prop('yfoot', T._box((0.56, 0.14, 0.03), off=(0, 0, 0.015)), (170, 120, 72), loc=(0.025, 0, 0), parent=rack, ol=0.003, tex='wood')
    pop_in(T, rack, ty - 0.05)
    for k, c in enumerate((RED, BLUE, GREEN)):
        x = 0.42 + k * 0.15
        yy = yoyo(T, (x, 4.5, BENCH_Z + 0.33), c, name='yoyo%d' % k, string=0.25)
        pop_in(T, yy, ty + 0.06 * k)
        for j in range(6):  # down and up the string
            t = ty + 0.25 + j * 0.2 + k * 0.07
            T.key(yy, 'location', t, (x, 4.5, BENCH_Z + (0.2 if j % 2 == 0 else 0.33)))
    o = T.Actor('ole', OLE, at=(0.95, 5.2, 0), h=1.95, face=-1)
    o.pose(S.t0, 'present').mood(S.t0, 'happy').react(ty, 'nod')
    cam = T.Cam(lens=22, fstop=2.4)
    cam.key(S.t0, (-0.55, 3.5, 1.28), (-0.55, 4.45, 1.08)).key(ty - 0.1, (-0.1, 3.4, 1.3), (0.0, 4.45, 1.12))
    cam.key(S.t1, (0.15, 3.45, 1.3), (0.3, 4.45, 1.15))
    cam.focus(S.t0, (-0.6, 4.4, 1.05)).focus(ty, (0.5, 4.5, 1.15))


def s_1934(T, S):
    """In 1934, he names his company Lego, — outside the workshop: a gold 1934 pops up on the grass, a sign board goes
    up over the door and LEGO appears on it, letter by letter."""
    outdoors(T, seed=4)
    ty, tn, tl = at(S, '1934,', S.t0 + 0.26), at(S, 'names', S.t0 + 1.6), at(S, 'Lego,', S.t0 + 2.6)
    root, base = lego_hall(T)
    for o in root.children_recursive:
        if o.name.split('.')[0] in ('hallboard',):
            pop_in(T, o, tn)
    for i, (_, ob) in enumerate([(c.name, c) for c in sorted(base.children, key=lambda c: c.location.x)]):
        pop_in(T, ob, tl + i * 0.09, dur=0.22)
    yb = crash_year(T, '1934', (-1.5, 1.6, 0), max(ty, S.t0 + 0.26), h=0.9, name='y1934')
    o = T.Actor('ole', OLE, at=(1.9, 2.6, 0), h=1.95, face=-1)
    o.pose(S.t0, 'present').hold(S.t0, 'brush').mood(S.t0, 'happy').pose(tn, 'point').pose(tl, 'cheer').mood(tl, 'proud').react(tl, 'jump')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (-0.6, -3.4, 1.3), (-0.6, 3.6, 1.8)).key(tl - 0.2, (-0.1, -2.6, 1.6), (0.0, 4.0, 2.4))
    cam.key(S.t1, (0.0, -2.1, 1.8), (0.0, 4.0, 2.55))
    cam.focus(S.t0, (-1.5, 1.6, 0.5)).focus(tn, (0, 4.9, 2.5))
    return yb


def s_leggodt(T, S):
    """…from the Danish words, leg godt, — wooden letter blocks on the bench: a little Danish flag, then L-E-G and
    G-O-D-T pop up, word by word."""
    workshop(T, S, seed=5)
    tdn, tl, tg = at(S, 'Danish', S.t0 + 0.34), at(S, 'leg', S.t0 + 1.5), at(S, 'godt,', S.t0 + 1.8)
    tf = table_flag(T, (-0.95, 4.5, BENCH_Z), 'dk')
    pop_in(T, tf, tdn)
    cols = (RED, BLUE, GREEN, YELLOW, RED, BLUE, GREEN)
    xs = (-0.66, -0.49, -0.32, -0.02, 0.15, 0.32, 0.49)
    for i, ch in enumerate('LEGGODT'):
        b = letter_block(T, (xs[i], 4.42, BENCH_Z), ch, cols[i], s=0.15, name='lb%d' % i, yaw=(i % 3 - 1) * 0.06)
        pop_in(T, b, (tl + i * 0.07) if i < 3 else (tg + (i - 3) * 0.07), dur=0.2)
    o = T.Actor('ole', OLE, at=(0.95, 5.2, 0), h=1.95, face=-1)
    o.pose(S.t0, 'present').mood(S.t0, 'happy').pose(tl, 'point').react(tg, 'nod')
    cam = T.Cam(lens=22, fstop=2.6)
    cam.key(S.t0, (-0.15, 2.45, 1.5), (0.0, 4.45, 1.12)).key(S.t1, (-0.05, 2.75, 1.42), (0.0, 4.45, 1.1))
    cam.focus(S.t0, (-0.1, 4.42, 1.05))


def s_playwell(T, S):
    """…meaning play well. — 1930s kids on the parlour rug with wooden toys, LEG GODT = PLAY WELL on the slate; they
    cheer on "play" and jump on "well."."""
    living_1930s(T, S)
    tm, tp, tw = at(S, 'meaning', S.t0 + 0.1), at(S, 'play', S.t0 + 0.58), at(S, 'well.', S.t0 + 1.28)
    sl = T.picture('slate', chalk_img(), 1.25, 0.8, loc=(1.55, 3.86, 2.2), thick=0.03, frame=(120, 80, 50))
    pop_in(T, sl, max(tm, S.t0 + 0.06))
    duck(T, (-0.2, 1.45, 0), s=1.6, name='floorduck', yaw=-0.4)
    toy_truck(T, (0.75, 1.35, 0), s=1.8, name='floortruck')
    for i, ch in enumerate('PLAY'):
        letter_block(T, (-1.2 + i * 0.2, 1.2 + (i % 2) * 0.06, 0), ch, BRICKS[i % 4], s=0.15, name='pb%d' % i, yaw=(i - 1.5) * 0.15)
    for i, (who, x, y) in enumerate(((BOY1930, -0.75, 2.05), (GIRL1930, 0.35, 2.3))):
        a = T.Actor(f'kid{i}', who, at=(x, y, 0), h=1.25, face=1 if x < 0 else -1)
        a.pose(S.t0, 'idle').mood(S.t0, 'happy').pose(tp, 'cheer').mood(tp, 'laugh').react(tw + 0.05 * i, 'jump')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.5, -0.7, 1.05), (0.2, 2.6, 1.05)).key(S.t1, (-0.15, 0.1, 1.0), (0.25, 2.6, 1.1))
    cam.focus(S.t0, (-0.2, 2.1, 0.9))


def s_1942(T, S):
    """Then, in 1942, — the workshop at night; a burning-red 1942 drops onto the grass and the first flames lick out of
    the windows."""
    outdoors(T, seed=4, dark=True)
    root, base = lego_hall(T, glow=True)
    ty = at(S, '1942,', S.t0 + 0.68)
    crash_year(T, '1942', (-1.5, 1.6, 0), ty, h=0.9, color=(255, 110, 40), glow=1.4, name='y1942')
    blaze(T, [(-3.0, 4.85, 1.1), (0.0, 4.85, 0.9), (3.0, 4.85, 1.1)], ty + 0.45, S.t1, seed=2, s=0.6)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (-2.2, -4.2, 1.3), (0.0, 4.0, 2.2)).key(S.t1, (-1.4, -3.4, 1.45), (0.0, 4.0, 2.2))
    cam.focus(S.t0, (-1.0, 3.0, 1.5))


def s_burns(T, S):
    """…his factory burns to the ground. — the workshop ablaze; the carpenter cowers in the orange light, and on
    "ground." the roof comes down in a cloud of smoke and sparks."""
    outdoors(T, seed=4, dark=True)
    root, base = lego_hall(T, glow=True)
    tg = at(S, 'ground.', S.t0 + 1.4)
    front = [(x, 4.85, 0.8 + (abs(x) % 2) * 0.4) for x in (-3.5, -2.2, -0.9, 0.4, 1.7, 3.0)]
    roof = [(x, y, 3.8) for x in (-3.0, -1.0, 1.0, 3.0) for y in (5.6, 8.0)]
    blaze(T, front, S.t0 - 0.6, S.t1, seed=3, s=0.9)
    blaze(T, roof, S.t0 - 0.6, S.t1, seed=4, s=1.4, light=False)
    for x in (-2.0, 1.0, 3.0):
        K.smoke_puffs((x, 7.0, 4.6), n=6, period=2.0, size=0.8, rise=5.0, color=(60, 56, 56), seed=int(x * 3) + 9)
    T.key(root, 'scale', tg, (1, 1, 1))
    T.key(root, 'scale', tg + 0.35, (1.05, 1.05, 0.18))
    poof(T, tg + 0.1, (0.0, 4.6, 0.6), n=16, r=2.6, seed=6, color=(80, 74, 72))
    sparkles(T, tg + 0.15, (0.0, 4.4, 1.2), n=24, r=2.0, seed=8, color=(255, 170, 70))
    o = T.Actor('ole', OLE, at=(-1.6, 1.0, 0), h=1.95, face=1)
    o.pose(S.t0, 'cower').mood(S.t0, 'scared').pose(tg, 'kneel').mood(tg, 'crying').react(tg, 'flinch').react(S.t0 + 0.2, 'sweat')
    T.lamp((-1.0, 2.6, 1.6), 300, (255, 140, 60), 1.0)
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (-2.6, -1.0, 1.3), (0.0, 4.5, 2.0)).key(S.t1, (-2.1, -0.35, 1.35), (-0.2, 4.5, 1.8))
    cam.focus(S.t0, (-1.6, 1.0, 1.4))
    cam.shake(0.01, 2.5)


def s_rebuild(T, S):
    """He rebuilds. — morning: on "rebuilds." a bigger hall springs up out of the ground behind the carpenter, who
    raises his hammer and cheers."""
    outdoors(T, seed=5)
    tr = at(S, 'rebuilds.', S.t0 + 0.3)
    root, base = lego_hall(T, w=11.0, h=4.2, seed=6)
    T.key(root, 'scale', tr - 0.05, (1, 1, 0.01))
    T.key(root, 'scale', tr + 0.2, (1, 1, 1.12))
    T.key(root, 'scale', tr + 0.36, (1, 1, 0.96))
    T.key(root, 'scale', tr + 0.5, (1, 1, 1))
    poof(T, tr, (0.0, 4.6, 0.2), n=14, r=2.4, seed=2, color=(220, 206, 180))
    sparkles(T, tr + 0.3, (0.0, 4.5, 2.0), n=20, r=2.2, seed=4)
    o = T.Actor('ole', OLE, at=(1.8, 2.0, 0), h=1.95, face=-1)
    o.pose(S.t0, 'raise').hold(S.t0, 'hammer').mood(S.t0, 'determined').pose(tr + 0.25, 'cheer').mood(tr + 0.25, 'proud').react(tr + 0.25, 'jump')
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (0.8, -3.2, 1.1), (0.0, 4.5, 2.2)).key(S.t1, (0.4, -2.4, 1.3), (0.0, 4.5, 2.3))
    cam.focus(S.t0, (1.8, 2.0, 1.4))


def belt_bricks(T, S, n=12, seed=3):
    rnd = random.Random(seed)
    for k in range(n):
        y0 = -2.0 + k * 1.6
        b = brick(T, (rnd.uniform(-0.2, 0.2), y0, 0.9), BRICKS[k % 5], u=0.06, name='belt%d' % k, rot=(0, 0, rnd.uniform(-0.4, 0.4)))
        T.key(b, 'location', S.t0, (b.location.x, y0, 0.9), 'LINEAR')
        T.key(b, 'location', S.t1, (b.location.x, y0 + 0.5 * (S.t1 - S.t0), 0.9), 'LINEAR')


def s_1949(T, S):
    """In 1949, the company starts… — the new factory floor: presses, a conveyor of plastic bricks, a gold 1949 crashes
    down in the aisle."""
    W.factory(T, seed=3, length=24, cards=False, label='TOYS')
    belt_bricks(T, S)
    ty = at(S, '1949,', S.t0 + 0.2)
    crash_year(T, '1949', (-1.5, 3.4, 0), max(ty, S.t0 + 0.26), h=1.1, name='y1949')
    w = T.Actor('worker', WORKER, at=(1.9, 3.0, 0), h=1.95, face=-1)
    w.pose(S.t0, 'present').mood(S.t0, 'happy').react(max(ty, S.t0 + 0.26), 'jump')
    cam = T.Cam(lens=22, fstop=3.2)
    cam.key(S.t0, (-1.5, -2.6, 1.7), (-0.8, 4.0, 1.2)).key(S.t1, (-1.0, -1.7, 1.55), (-0.8, 4.0, 1.1))
    cam.focus(S.t0, (-1.5, 3.4, 0.8))
    cam.shake(0.006, 2.5)


def s_machine(T, S):
    """…making a new kind of toy. — the moulding machine: the press comes down, a hiss, and a shiny brick pops out on
    the tray — three times, the last on "toy."."""
    W.factory(T, seed=3, length=24, cards=False, label='TOYS')
    belt_bricks(T, S, seed=4)
    times = [at(S, w, S.t0 + 0.4 + k * 0.5) for k, w in enumerate(('a', 'kind', 'toy.'))]
    moulder(T, (-1.45, 2.6, 0), presses=times)
    w = T.Actor('worker', WORKER, at=(-0.5, 3.0, 0), h=1.95, face=-1)
    w.pose(S.t0, 'point').mood(S.t0, 'think').mood(times[-1], 'wow').react(times[-1], 'jump')
    cam = T.Cam(lens=24, fstop=2.6)
    cam.key(S.t0, (-0.75, 0.35, 1.4), (-1.15, 2.4, 1.15)).key(S.t1, (-0.95, 0.85, 1.35), (-1.15, 2.3, 1.05))
    cam.focus(S.t0, (-1.45, 1.95, 0.95))


def s_bricks(T, S):
    """Plastic bricks that stack together, — macro on a workbench: bricks drop one on another, word by word, and click."""
    W.factory(T, seed=5, length=24, cards=False, label='TOYS')
    W.workbench((-1.5, 1.3, 0), w=1.6, seed=5)
    words = ('Plastic', 'bricks', 'that', 'stack', 'together,')
    for k, wd in enumerate(words):
        t = max(at(S, wd, S.t0 + 0.2 + k * 0.4), S.t0 + 0.24)
        loc = (-1.5 + (0.07 if k % 2 else 0.0), 1.2, BENCH_Z + k * 0.084)
        b = brick(T, loc, BRICKS[k], u=0.07, name='sb%d' % k)
        drop(T, b, t, loc, h=0.6, fall=0.22)
    tt = at(S, 'together,', S.t0 + 1.6)
    sparkles(T, tt + 0.02, (-1.47, 1.15, BENCH_Z + 0.4), n=14, r=0.4, seed=2)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (-1.12, 0.42, 1.2), (-1.47, 1.2, 1.12)).key(S.t1, (-1.25, 0.58, 1.28), (-1.47, 1.2, 1.18))
    cam.focus(S.t0, (-1.47, 1.2, 1.15))


def s_british(T, S):
    """…inspired by a British toy. — an office desk: the British box of self-locking bricks, its lid propped up; a
    little Union Jack pops up on "British"."""
    W.office(T, calendar=('MAY', '1949'), window='city', seed=5)
    ti, tb = at(S, 'inspired', S.t0 + 0.2), at(S, 'British', S.t0 + 0.9)
    T.prop('boxbase', T._box((0.52, 0.36, 0.1), off=(0, 0, 0.05)), (244, 230, 196), loc=(-0.25, 1.45, 1.05), ol=0.004)
    T.picture('boxlid', box_img(), 0.52, 0.36, loc=(-0.25, 1.68, 1.05 + 0.2), rot=(math.radians(-15), 0, 0), thick=0.01)
    for k in range(5):
        brick(T, (-0.4 + (k % 3) * 0.13, 1.4 + (k // 3) * 0.1, 1.15), BRICKS[k], u=0.03, name='bb%d' % k, rot=(0, 0, k * 0.4))
    tf = table_flag(T, (0.35, 1.45, 1.05), 'uk')
    pop_in(T, tf, tb)
    o = T.Actor('ole', OLE, at=(0.25, 2.45, 0), h=1.95, face=-1)
    o.pose(S.t0, 'think').mood(S.t0, 'think').pose(ti, 'present').mood(ti, 'wow').react(ti, 'pop').react(ti, 'idea').pose(tb, 'point')
    cam = T.Cam(lens=26, fstop=2.6)
    cam.key(S.t0, (0.1, -0.2, 1.6), (0.0, 1.8, 1.3)).key(S.t1, (0.0, 0.25, 1.55), (0.0, 1.8, 1.32))
    cam.focus(S.t0, (-0.2, 1.6, 1.2))


def s_1958(T, S):
    """In 1958, they patent the brick — a patent office: a gold 1958 crashes onto the floor, then the clerk's stamp
    slams PATENT onto the drawing of the brick."""
    W.office(T, calendar=('JAN', '1958'), window='city', seed=7)
    ty, tp = at(S, '1958,', S.t0 + 0.3), at(S, 'patent', S.t0 + 1.54)
    crash_year(T, '1958', (-1.0, 0.6, 0), ty, h=1.0, name='y1958')
    T.picture('patentdoc', patent_img(), 0.38, 0.49, loc=(0.1, 1.45, 1.056), rot=(math.radians(-90), 0, 0.1), thick=0.002)
    mark = T.picture('patentmark', stamp_img('PATENT'), 0.3, 0.12, loc=(0.12, 1.4, 1.06), rot=(math.radians(-90), 0, 0.25), thick=0.001, alpha=True)
    show(T, mark, tp + 0.02)
    st = T._link(bpy.data.objects.new('pstamp', None))
    T.prop('psbase', T._box((0.18, 0.1, 0.05), off=(0, 0, 0.025)), (150, 30, 30), parent=st, ol=0.004)
    T.prop('pshandle', T._cyl(0.025, 0.14, 12, off=(0, 0, 0.12)), (120, 80, 50), parent=st, ol=0.003, tex='wood')
    T.prop('psknob', T._sphere(0.05), (150, 30, 30), loc=(0, 0, 0.2), parent=st, ol=0.003)
    for t, z in ((S.t0, 1.5), (tp - 0.2, 1.42), (tp, 1.06), (tp + 0.12, 1.06), (tp + 0.4, 1.4)):
        T.key(st, 'location', t, (0.12, 1.4, z))
    c = T.Actor('clerk', CLERK, at=(0.55, 2.4, 0), h=1.95, face=-1)
    c.pose(S.t0, 'present').mood(S.t0, 'deadpan').mood(tp, 'happy').react(tp, 'nod')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (-1.4, -1.7, 1.0), (-1.0, 0.6, 0.6)).key(tp - 0.55, (-1.2, -1.4, 1.05), (-1.0, 0.6, 0.62))
    cam.key(tp - 0.25, (0.1, 0.25, 1.7), (0.2, 1.6, 1.25), lens=28).key(S.t1, (0.12, 0.4, 1.66), (0.22, 1.6, 1.25), lens=29)
    cam.focus(S.t0, (-1.0, 0.6, 0.5)).focus(tp - 0.25, (0.12, 1.45, 1.06))


def s_today(T, S):
    """…we know today, — the brick itself on a pedestal in a dark showroom, turning slowly under a spotlight."""
    studio_dark(T, S)
    T.prop('pedestal', T._cyl(0.75, 0.6, 40, off=(0, 0, 0.3)), (150, 148, 146), loc=(0, 0, 0), ol=0.01, rough=0.6)
    b = brick(T, (0, 0, 0.6), RED, u=0.28, name='hero')
    T.key(b, 'rotation_euler', S.t0, (0, 0, -0.5), 'LINEAR')
    T.key(b, 'rotation_euler', S.t1, (0, 0, 0.25), 'LINEAR')
    tt = at(S, 'today,', S.t0 + 0.8)
    sparkles(T, tt, (0.0, -0.2, 1.1), n=18, r=0.9, seed=6)
    cam = T.Cam(lens=30, fstop=3.2)
    cam.key(S.t0, (0.0, -2.7, 1.55), (0.0, 0.0, 0.85)).key(S.t1, (0.2, -2.1, 1.3), (0.0, 0.0, 0.82))
    cam.focus(S.t0, (0, 0, 0.8))


def s_tubes(T, S):
    """…with tubes inside that make it click and hold. — a giant brick hovers above another, tipped so we look up into
    its tubes; on "click" it snaps down onto the studs, and on "hold." a kid jumps on top."""
    studio_dark(T, S)
    tt, tc, th = at(S, 'tubes', S.t0 + 0.3), at(S, 'click', S.t0 + 1.78), at(S, 'hold.', S.t0 + 2.44)
    brick(T, (0, 0, 0), RED, u=0.3, name='lower')
    up = brick(T, (0, 0, 1.25), BLUE, u=0.3, name='upper', rot=(math.radians(-40), 0, 0), under=True)
    T.key(up, 'location', S.t0, (0, -0.05, 1.2))
    T.key(up, 'rotation_euler', S.t0, (math.radians(-40), 0, 0))
    T.key(up, 'location', tc - 0.3, (0, 0, 1.1))
    T.key(up, 'rotation_euler', tc - 0.3, (math.radians(-12), 0, 0))
    T.key(up, 'location', tc, (0, 0, 0.36))
    T.key(up, 'rotation_euler', tc, (0, 0, 0))
    bounce(T, up, tc)
    sparkles(T, tc + 0.02, (0, -0.35, 0.4), n=20, r=1.2, seed=3)
    kid = T.Actor('kid', KID, at=(0.1, 0.0, 0.78), h=1.25, face=-1)
    kid.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(th, 'jump')
    pop_in(T, kid.root, th - 0.25, dur=0.22)
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (0.15, -1.25, 0.55), (0.0, 0.0, 1.15)).key(tt + 0.3, (0.1, -0.95, 0.72), (0.0, 0.0, 1.2), lens=26)
    cam.key(tc - 0.3, (0.3, -1.4, 0.75), (0.0, 0.0, 1.0), lens=26).key(tc + 0.05, (0.7, -2.4, 0.95), (0.0, 0.0, 0.8), lens=26)
    cam.key(S.t1, (0.6, -2.3, 1.0), (0.0, 0.0, 0.95), lens=27)
    cam.focus(S.t0, (0, 0, 1.15)).focus(tc, (0, 0, 0.5))


def s_side(T, S):
    """A carpenter's side project. — evening in the old workshop: the carpenter, white-haired now, shrugs over a wooden
    duck and two plastic bricks on his bench."""
    workshop(T, S, seed=6, evening=True)
    ts, tp = at(S, 'side', S.t0 + 0.9), at(S, 'project.', S.t0 + 1.2)
    duck(T, (-0.4, 4.45, BENCH_Z), s=1.0, name='oldduck', yaw=0.4)
    brick(T, (0.2, 4.38, BENCH_Z), RED, u=0.07, name='bench1')
    brick(T, (0.27, 4.38, BENCH_Z + 0.084), BLUE, u=0.07, name='bench2')
    o = T.Actor('ole', OLE_OLD, at=OLE_AT, h=1.95, face=-1)
    o.pose(S.t0, 'present').mood(S.t0, 'happy').pose(ts, 'shrug').mood(ts, 'smug').react(tp, 'nod')
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (0.7, 3.0, 1.5), (0.15, 4.7, 1.25)).key(S.t1, (0.4, 3.5, 1.45), (0.15, 4.7, 1.25))
    cam.focus(S.t0, (0.1, 4.6, 1.2))


def castle(T, at_, seed=2):
    """A kid's brick castle: four walls two bricks long, three courses high, and four towers."""
    x0, y0 = at_[0], at_[1]
    rnd = random.Random(seed)
    u, H = 0.06, 0.072
    for c in range(3):
        for k in range(2):
            for side in (-1, 1):
                brick(T, (x0 - 0.24 + k * 0.48 + (0.12 if c % 2 else 0) * 0, y0 + side * 0.5, c * H), rnd.choice(BRICKS), u=u, name='cw')
                brick(T, (x0 + side * 0.5, y0 - 0.24 + k * 0.48, c * H), rnd.choice(BRICKS), u=u, name='cw', rot=(0, 0, math.pi / 2))
    for sx in (-1, 1):
        for sy in (-1, 1):
            for c in range(5):
                brick(T, (x0 + sx * 0.5, y0 + sy * 0.5, c * H), RED if c % 2 else YELLOW, nx=2, ny=2, u=u, name='ct')
            root, f = flag_pole(T, (x0 + sx * 0.5, y0 + sy * 0.5, 5 * H + 0.012), flag_img('dk'), h=0.3, w=0.12, fh=0.09, name='cflag')


def s_homes(T, S):
    """Now found in homes — a living room today: a family around a brick castle on the rug; they cheer on "homes"."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.0, (255, 236, 210))
    K.room(9, 9, 3.0, wall=(236, 228, 214), floor=(176, 130, 86), floor_tex='wood', at=(0, -3, 0))
    W.soft_light(T, 4.9, 3.0, warm=(255, 230, 200), fill=0.95)
    K.window((-1.6, 4.88, 1.7), 2.0, 1.4, 'city', seed=3)
    K.rug((0.3, 2.2, 0), 3.6, 2.6, seed=4)
    K.plant((2.9, 4.2, 0), s=1.2)
    W.armchair((-2.8, 3.2, 0), yaw=math.radians(35), color=(220, 120, 60))
    castle(T, (0.3, 2.3, 0))
    th = at(S, 'homes', S.t0 + 1.26)
    for i, (who, x, y, h) in enumerate(((KID, -0.6, 2.4, 1.25), (KID2, 1.25, 2.55, 1.25), (PARENT, 0.4, 3.5, 1.95))):
        a = T.Actor(f'fam{i}', who, at=(x, y, 0), h=h, face=1 if x < 0.3 else -1)
        a.pose(S.t0, 'idle').mood(S.t0, 'happy').pose(th, 'cheer').mood(th, 'laugh').react(th + 0.05 * i, 'jump')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.3, -0.5, 1.05), (0.3, 2.4, 0.6)).key(S.t1, (0.0, 0.25, 0.95), (0.3, 2.4, 0.55))
    cam.focus(S.t0, (0.3, 2.3, 0.4))


def s_world(T, S):
    """…around the world. — the whole planet turning in space while plastic bricks pop up all round it."""
    W.planet_earth(T, S.t0, S.t1, loc=(0, 8, 1.6), r=2.2, balls=0, seed=5)
    tw = at(S, 'world.', S.t0 + 0.46)
    spots = [(-1.0, 5.4, 2.7), (1.2, 5.4, 0.6), (-2.9, 7.0, 0.3), (2.9, 7.0, 3.0), (0.2, 5.4, 4.4), (-2.6, 7.0, 3.7), (2.7, 7.0, -0.6),
             (-0.5, 5.4, -1.3), (3.4, 7.2, 1.5), (-3.5, 7.2, 1.9)]
    for i, p in enumerate(spots):
        b = brick(T, p, BRICKS[i % 5], u=0.16, name='wb%d' % i, rot=(0.4 * (i % 3 - 1), 0.3, 0.5 * i))
        pop_in(T, b, min(tw, S.t0 + 0.1 + i * 0.09) if i < 5 else tw + (i - 5) * 0.08, dur=0.2)
    cam = T.Cam(lens=26, fstop=8)
    cam.key(S.t0, (0.0, 2.8, 1.8), (0.0, 8.0, 1.6)).key(S.t1, (0.4, -2.6, 2.3), (0.0, 8.0, 1.6))


def s_end(T, S):
    """Every legend has a beginning. — back in the kid's room: the tower, the kid; on "beginning." the top three bricks
    pop off and the camera drifts back to exactly where the story began."""
    tower = playroom(T, S)
    tb = at(S, 'beginning.', S.t1 - 0.7)
    for j, k in enumerate((8, 7, 6)):
        b = tower[k]
        pop_out(T, b, tb + j * 0.07)
        sparkles(T, tb + j * 0.07, tuple(b.location), n=6, r=0.25, seed=k)
    kid = T.Actor('kid', KID, at=(-0.8, 2.45, 0), h=1.25, face=1)
    kid.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(S.t0 + 0.3, 'jump').pose(tb, 'idle').mood(tb, 'happy')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.4)
    cam.key(S.t0, (-0.9, -0.2, 0.95), (0.0, 1.7, 0.6), lens=24).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.focus(S.t0, (TOWER[0], TOWER[1], 0.5))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.34, 'type': 'click', 'gain': 0.4}, {'t': 0.88, 'type': 'click', 'gain': 0.4},
                           {'t': 1.34, 'type': 'click', 'gain': 0.4}]),
    shot(1.90, s_carpenter, trans='whip', sfx=[{'t': 1.95, 'type': 'whoosh', 'gain': 0.3}, {'t': 2.0, 'type': 'knock', 'gain': 0.35},
                                               {'t': 2.38, 'type': 'knock', 'gain': 0.35}, {'t': 2.76, 'type': 'knock', 'gain': 0.35}]),
    shot(3.40, s_outofwork, trans='cut', sfx=[{'t': 3.5, 'type': 'page', 'gain': 0.3}, {'t': 3.9, 'type': 'crickets', 'gain': 0.25}]),
    shot(5.30, s_1932, trans='smash', sfx=[{'t': 5.4, 'type': 'whoosh', 'gain': 0.3}, {'t': 5.56, 'type': 'boom', 'gain': 0.45}]),
    shot(7.00, s_billund, trans='whip', sfx=[{'t': 7.05, 'type': 'birds', 'gain': 0.2}, {'t': 7.62, 'type': 'pop', 'gain': 0.3},
                                             {'t': 7.8, 'type': 'pop', 'gain': 0.25}]),
    shot(8.80, s_depression, trans='smash', sfx=[{'t': 8.85, 'type': 'wind', 'gain': 0.25}, {'t': 9.6, 'type': 'slidedown', 'gain': 0.35},
                                                 {'t': 9.88, 'type': 'boom', 'gain': 0.5}]),
    shot(11.10, s_dries, trans='cut', sfx=[{'t': 11.4, 'type': 'paper', 'gain': 0.25}, {'t': 12.24, 'type': 'paper', 'gain': 0.25},
                                           {'t': 12.84, 'type': 'paper', 'gain': 0.25}, {'t': 13.4, 'type': 'crickets', 'gain': 0.2}]),
    shot(14.10, s_carving, trans='whip', sfx=[{'t': 14.15, 'type': 'whoosh', 'gain': 0.3}, {'t': 14.6, 'type': 'scratch', 'gain': 0.3},
                                              {'t': 15.82, 'type': 'pop', 'gain': 0.35}, {'t': 16.38, 'type': 'pop', 'gain': 0.3}]),
    shot(17.60, s_ducks, trans='cut', sfx=[{'t': 17.7, 'type': 'squeak', 'gain': 0.3}, {'t': 18.04, 'type': 'boing', 'gain': 0.3},
                                           {'t': 19.02, 'type': 'pop', 'gain': 0.3}, {'t': 19.3, 'type': 'zip', 'gain': 0.25}]),
    shot(20.10, s_1934, trans='smash', sfx=[{'t': 20.36, 'type': 'boom', 'gain': 0.4}, {'t': 21.72, 'type': 'pop', 'gain': 0.3},
                                            {'t': 22.7, 'type': 'chime', 'gain': 0.35}]),
    shot(23.70, s_leggodt, trans='whip', sfx=[{'t': 23.75, 'type': 'whoosh', 'gain': 0.3}, {'t': 24.04, 'type': 'pop', 'gain': 0.3},
                                              {'t': 25.24, 'type': 'clack', 'gain': 0.35}, {'t': 25.48, 'type': 'clack', 'gain': 0.35}]),
    shot(26.10, s_playwell, trans='cut', sfx=[{'t': 26.2, 'type': 'chime', 'gain': 0.3}, {'t': 26.68, 'type': 'cheer', 'gain': 0.3},
                                              {'t': 27.38, 'type': 'boing', 'gain': 0.3}]),
    shot(28.60, s_1942, trans='smash', sfx=[{'t': 28.65, 'type': 'crickets', 'gain': 0.2}, {'t': 29.28, 'type': 'boom', 'gain': 0.45},
                                            {'t': 29.8, 'type': 'fire', 'gain': 0.35}]),
    shot(30.70, s_burns, trans='cut', sfx=[{'t': 30.75, 'type': 'fire', 'gain': 0.4}, {'t': 31.2, 'type': 'crackle', 'gain': 0.35},
                                           {'t': 32.12, 'type': 'rumble', 'gain': 0.45}, {'t': 32.2, 'type': 'crack', 'gain': 0.4}]),
    shot(33.10, s_rebuild, trans='flash', sfx=[{'t': 33.15, 'type': 'birds', 'gain': 0.2}, {'t': 33.4, 'type': 'boom', 'gain': 0.35},
                                               {'t': 33.7, 'type': 'cheer', 'gain': 0.35}]),
    shot(34.70, s_1949, trans='smash', sfx=[{'t': 34.75, 'type': 'drone', 'gain': 0.2}, {'t': 34.9, 'type': 'boom', 'gain': 0.4}]),
    shot(36.90, s_machine, trans='cut', sfx=[{'t': 37.26, 'type': 'clank', 'gain': 0.35}, {'t': 37.8, 'type': 'clank', 'gain': 0.35},
                                             {'t': 38.28, 'type': 'clank', 'gain': 0.35}, {'t': 38.4, 'type': 'pop', 'gain': 0.3}]),
    shot(39.10, s_bricks, trans='whip', sfx=[{'t': 39.26, 'type': 'click', 'gain': 0.35}, {'t': 39.64, 'type': 'click', 'gain': 0.35},
                                             {'t': 40.1, 'type': 'click', 'gain': 0.35}, {'t': 40.38, 'type': 'click', 'gain': 0.35},
                                             {'t': 40.72, 'type': 'click', 'gain': 0.4}]),
    shot(41.50, s_british, trans='whip', sfx=[{'t': 41.55, 'type': 'whoosh', 'gain': 0.3}, {'t': 41.7, 'type': 'shimmer', 'gain': 0.25},
                                              {'t': 42.4, 'type': 'pop', 'gain': 0.3}]),
    shot(43.60, s_1958, trans='smash', sfx=[{'t': 43.9, 'type': 'boom', 'gain': 0.4}, {'t': 45.14, 'type': 'stamp', 'gain': 0.5}]),
    shot(45.60, s_today, trans='cut', sfx=[{'t': 45.65, 'type': 'riser', 'gain': 0.25}, {'t': 46.4, 'type': 'sparkle', 'gain': 0.35}]),
    shot(47.10, s_tubes, trans='zoom', sfx=[{'t': 47.42, 'type': 'shimmer', 'gain': 0.25}, {'t': 48.88, 'type': 'click', 'gain': 0.5},
                                            {'t': 48.9, 'type': 'thud', 'gain': 0.35}, {'t': 49.54, 'type': 'boing', 'gain': 0.3}]),
    shot(50.50, s_side, trans='cut', sfx=[{'t': 50.6, 'type': 'crickets', 'gain': 0.15}, {'t': 51.42, 'type': 'pluck', 'gain': 0.3}]),
    shot(52.50, s_homes, trans='whip', sfx=[{'t': 52.55, 'type': 'whoosh', 'gain': 0.3}, {'t': 53.76, 'type': 'cheer', 'gain': 0.35}]),
    shot(54.40, s_world, trans='zoom', sfx=[{'t': 54.5, 'type': 'pop', 'gain': 0.25}, {'t': 54.86, 'type': 'shimmer', 'gain': 0.3},
                                            {'t': 55.0, 'type': 'pop', 'gain': 0.25}]),
    shot(56.30, s_end, trans='dissolve', sfx=[{'t': 56.6, 'type': 'click', 'gain': 0.3}, {'t': 57.8, 'type': 'pop', 'gain': 0.3}]),
]
