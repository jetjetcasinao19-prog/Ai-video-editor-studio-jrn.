"""How Santa Became Red — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips camera
grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s. Santa by the fire with a
glass soda bottle under a soda-ad poster; a rubber stamp slams MYTH on it; 1823 in gold by candlelight; the Troy
Sentinel page; the poem's jolly, plump Santa in a brown fur coat on a snowy rooftop; eight reindeer across the moon;
a cartoonist's 1863 studio and the ink Santa growing on his drawing board; the Harper's Weekly cover at a snowy
newsstand; a gallery where the coat warms from tan to red; an artist painting a red Santa years before 1931 and red
postcards; 1931 crashing into a snowy street; the ad man hiring the illustrator; the painter and his model; the
billboard by the road as the cars and the years go by; a planet in love; the company's own "not our idea"; a prize
wheel that lands on red; a recipe (poem + pen + soda) in a mixing bowl and the Santa we know popping out; the last
shot lands on the first frame (loop): "…has a beginning." → "Coca-Cola made Santa red?"

Same voice-over and word timings as ../santa-vox and ../santa-toon. Facts (as checked there): "A Visit from St.
Nicholas" ran in the Troy Sentinel on 23 December 1823 ("He was chubby and plump, a right jolly old elf", "eight tiny
rein-deer"); Thomas Nast drew Santa for Harper's Weekly from 1863 ("Santa Claus in Camp", 3 January 1863) and his
later Santas wear red; red Santas were on postcards and in other ads well before 1931; Coca-Cola hired Haddon Sundblom
in 1931 and his Santa ads ran until 1964; the company itself says it did not invent the red Santa. The soda bottle is a
generic drawing with no logo; the real people stay generic figures with no name cards.
"""
import math
import random

import bpy  # noqa: F401  (bpy before bmesh)
import bmesh  # noqa: F401
from mathutils import Vector  # noqa: F401
from PIL import Image, ImageDraw, ImageOps

import paint2d
import scene3d as W
from render import shot

META = dict(
    title='How Santa Became Red', slug='santa-25d',
    duration=54.0, voice='../santa-vox/voice.mp3', words='../santa-toon/words.json',
    music={'kit': 'toon', 'bpm': 120, 'root': 'D', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 3.92, 'mood': 'groove'}, {'from': 3.92, 'to': 19.48, 'mood': 'drive'},
                        {'from': 19.48, 'to': 26.8, 'mood': 'groove'}, {'from': 26.8, 'to': 41.16, 'mood': 'drive'},
                        {'from': 41.16, 'to': 43.86, 'mood': 'tense'}, {'from': 43.86, 'to': 51.94, 'mood': 'triumph'},
                        {'from': 51.94, 'to': 54.0, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options; the same looks as ../santa-toon) ----
RED_HEX = '#d0281c'
SANTA = dict(outfit='coat', coat=RED_HEX, hat='santa', beard='long', beardColor='#ffffff', mustache='thick', belt='#1b1612', emotion='happy')
FUR = dict(SANTA, coat='#8a6a4a', hatColor='#8a6a4a')  # the poem's Santa: "dressed all in fur"
NAST = dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#1b1612', hair='side', hairColor='#2a1c14', beard='short', mustache='thick',
            skin='white')
SUNDBLOM = dict(outfit='vest', coat='#4a6a8a', shirt='#f4efe4', hair='side', hairColor='#c8a060', skin='white')
EXEC = dict(outfit='suit', coat='#26221e', shirt='#f4efe4', tie='#d8281c', hair='side', hairColor='#3a2a1a', skin='light')
ADMAN = dict(outfit='suit', coat='#4a4038', shirt='#f4efe4', tie='#d8281c', hat='fedora', hatColor='#3a3028', hair='short', hairColor='#2a1c14',
             mustache='thin', skin='white')
POET = dict(outfit='coat', coat='#2a2a3a', shirt='#f4efe4', hair='curly', hairColor='#6a4a2a', skin='white')
ARTIST = dict(outfit='tee', coat='#f4f4f0', pattern='hstripes', patternColor='#1b1612', hat='beret', hatColor='#1b1612', mustache='thin',
              hair='short', hairColor='#3a2a1a', skin='white')
NEWSBOY = dict(outfit='vest', coat='#5a4a3a', shirt='#f4efe4', hat='cap', hatColor='#4a4a4a', hair='short', hairColor='#6a4a2a', skin='white')


def FOLK(i=0):
    return [dict(outfit='jacket', coat='#2a6a4a', hat='beanie', hatColor='#c4371f', hair='short', hairColor='#3a2a1a', skin='white'),
            dict(outfit='dress', coat='#3f6ab8', hair='bun', hairColor='#6a3a1a', skin='light'),
            dict(outfit='jacket', coat='#8a3a3a', hair='side', hairColor='#1b1612', skin='brown'),
            dict(outfit='dress', coat='#e8a33a', hair='ponytail', hairColor='#3a2a1a', skin='tan'),
            dict(outfit='vest', coat='#4a5a2a', hat='cap', hatColor='#3a3a3a', hair='messy', hairColor='#8a4a1a', skin='white'),
            dict(outfit='jacket', coat='#5a3a6a', hair='curly', hairColor='#1b1612', skin='dark'),
            dict(outfit='dress', coat='#c4371f', hair='bun', hairColor='#e0b060', skin='white'),
            dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#2a8a3a', hat='bowler', hatColor='#1b1612', hair='short',
                 hairColor='#1b1612', skin='white')][i % 8]


RED = (208, 40, 28)
GOLD = (240, 186, 50)
INK = (27, 22, 18)
CREAM = (246, 238, 220)
COATS = ['#a89a80', '#a8784a', '#b8583a', '#c43a26', RED_HEX]  # the coat warming up, drawing by drawing

# ---- the Christmas parlour: back wall face y = 4.9, side walls x ±4.4, ceiling 3.2 ----
SANTA_AT = (0.35, 3.1, 0.0)
FIRE_X = 2.0
POSTER_AT = (3.65, 4.86, 1.78)
TREE_AT = (-2.75, 3.75, 0.0)
LOOP_EYE, LOOP_AT, LOOP_LENS = (-0.75, -1.45, 1.5), (0.45, 4.2, 1.5), 30


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def pop_in(T, ob, t, s=(1, 1, 1), dur=0.22):
    T.key(ob, 'scale', t - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(ob, 'scale', t + dur * 0.7, tuple(v * 1.15 for v in s))
    T.key(ob, 'scale', t + dur, s)


def show(T, ob, t0, t1=None, s=(1, 1, 1)):
    """Hidden (scale 0) until t0, shown until t1. Only keys right at the switches: a key long before t0 would ramp
    the scale up over the whole shot (new keys are Bézier in background Blender)."""
    # whole frames (round 4 fix): t0 - 0.01 and t0 can round to the same frame, which left the switch-on key
    # alone and the object showing from the start of the shot (three year plates fought in the same spot)
    if t0 > -0.5:
        T.keyf(ob, 'scale', T.F(t0) - 1, (0.001, 0.001, 0.001))
    T.keyf(ob, 'scale', T.F(t0), s)
    if t1 is not None:
        T.keyf(ob, 'scale', T.F(t1) - 1, s)
        T.keyf(ob, 'scale', T.F(t1), (0.001, 0.001, 0.001))


def hide(ob):
    for o in [ob] + list(ob.children_recursive):
        o.hide_render = True


def crash(cam, S, t, eye0, eye1, eye2, target, l0=28, l1=34, l2=52):
    cam.key(S.t0, eye0, target, lens=l0).key(t, eye1, target, lens=l1)
    cam.key(t + 0.18, eye2, target, lens=l2).key(S.t1, eye2, target, lens=l2 + 4)


def gilded(T, text, loc, h=2.0, depth=0.32, name='gold', yaw=0.0, color=GOLD, glow=0.0):
    """Big gilded block letters standing at loc (their base empty is returned with the letter list); glow > 0 lights
    them from within (for night skies)."""
    L = W.letters3d(T, text, loc, h=h, depth=depth, color=color, name=name, ol=0.02, yaw=yaw)
    gold = T.flat(name + 'gold', color, glow) if glow else T.paint(name + 'gold', color, rough=0.22, spec=0.85)
    for _, ob in L:
        ob.data.materials[0] = gold
    return L[0][1].parent, L


# ------------------------------------------------------------------ pictures

def fig(T, who, mood='happy', pose='idle', h=None, ink=False):
    """A 2D character as a PIL image (cropped to the figure); ink=True turns it into a black-and-white engraving."""
    im = Image.open(T.portrait(who, mood, pose)).convert('RGBA')
    im = im.crop(im.getbbox())
    if h:
        im = im.resize((max(1, int(im.width * h / im.height)), h), Image.LANCZOS)
    if ink:
        a = im.getchannel('A')
        g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=2)
        g = g.point(lambda v: 30 if v < 90 else (150 if v < 175 else 238))
        im = Image.merge('RGBA', (g, g, g, a))
    return im


def bottle_2d(d, cx, by, s=1.0):
    """A generic glass soda bottle (no logo), base centre (cx, by), about 300*s px tall."""
    def P(x, y):
        return (cx + x * s, by + y * s)
    body = [P(-50, 0), P(-56, -120), P(-44, -170), P(-52, -200), P(-20, -260), P(-18, -300), P(18, -300), P(20, -260), P(52, -200), P(44, -170),
            P(56, -120), P(50, 0)]
    d.polygon(body, fill=(96, 44, 26, 255), outline=INK + (255,), width=max(2, int(8 * s)))
    d.rectangle([P(-22, -318), P(22, -298)], fill=(200, 204, 208, 255), outline=INK + (255,), width=max(2, int(6 * s)))
    d.rectangle([P(-56, -150), P(56, -86)], fill=RED + (255,), outline=INK + (255,), width=max(2, int(6 * s)))
    d.text(P(0, -118), 'SODA', font=paint2d._font(paint2d.FONT_SIGN, max(8, int(38 * s))), fill=(255, 255, 255, 255), anchor='mm')
    d.rectangle([P(-38, -250), P(-28, -30)], fill=(255, 255, 255, 90))


def poster_img(T):
    """A warm vintage soda-ad poster: the red Santa beaming next to a giant generic bottle (no logo)."""
    w, h = 1000, 1400
    santa = fig(T, SANTA, 'happy', 'present', h=980)

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(196, 36, 30, 255))
        for i in range(24):
            a0 = i * 15
            d.pieslice([-600, -300, w + 600, h + 900], a0, a0 + 7, fill=(212, 52, 42, 255))
        d.rectangle([30, 30, w - 30, h - 30], outline=CREAM + (255,), width=14)
        f = paint2d._fit(d, 'MERRY CHRISTMAS!', paint2d.FONT_SIGN, w * 0.84, 150)
        d.text((w / 2, 140), 'MERRY CHRISTMAS!', font=f, fill=CREAM + (255,), anchor='mm', stroke_width=8, stroke_fill=INK + (255,))
        im.alpha_composite(santa, (70, h - 200 - santa.height))
        bottle_2d(d, 800, h - 210, 1.6)
        d.rectangle([60, h - 190, w - 60, h - 70], fill=CREAM + (255,), outline=INK + (255,), width=8)
        d.text((w / 2, h - 130), 'ICE-COLD SODA', font=paint2d._fit(d, 'ICE-COLD SODA', paint2d.FONT_SIGN, w * 0.7, 90), fill=RED + (255,),
               anchor='mm')
    return W._canvas('santaposter', [T.portrait(SANTA, 'happy', 'present'), 3], w, h, draw)


def stamp_img(text='MYTH', col=(214, 30, 26), w=900, h=400, seed=2):
    """A red rubber-stamp impression with worn, speckled ink (transparent around it)."""
    def draw(im, d):
        c = col + (235,)
        d.rounded_rectangle([20, 20, w - 20, h - 20], radius=40, outline=c, width=26)
        d.text((w / 2, h / 2 + 6), text, font=paint2d._fit(d, text, paint2d.FONT_SIGN, w * 0.8, int(h * 0.7)), fill=c, anchor='mm')
        rnd = random.Random(seed)
        px = im.load()
        for _ in range(900):
            x, y, r = rnd.randrange(w), rnd.randrange(h), rnd.randrange(2, 7)
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    if 0 <= x + dx < w and 0 <= y + dy < h and dx * dx + dy * dy <= r * r:
                        q = px[x + dx, y + dy]
                        px[x + dx, y + dy] = (q[0], q[1], q[2], q[3] // 4)
    return W._canvas('stamp', [text, list(col), w, h, seed, 2], w, h, draw)


def sentinel_page():
    """The Troy Sentinel of Tuesday 23 December 1823: ACCOUNT OF A VISIT FROM ST. NICHOLAS and its real lines."""
    w, h = 1000, 1300

    def draw(im, d):
        ink = INK + (255,)
        grey = (124, 114, 100, 255)
        d.rectangle([0, 0, w - 1, h - 1], fill=(236, 226, 200, 255))
        d.text((w / 2, 88), 'TROY SENTINEL', font=paint2d._fit(d, 'TROY SENTINEL', paint2d.FONT_SIGN, w * 0.86, 120), fill=ink, anchor='mm')
        d.line([(40, 160), (w - 40, 160)], fill=ink, width=6)
        d.text((w / 2, 186), 'TUESDAY, DECEMBER 23, 1823', font=paint2d._font(paint2d.FONT_BOLD, 30), fill=ink, anchor='mm')
        d.line([(40, 212), (w - 40, 212)], fill=ink, width=3)
        d.text((w / 2, 268), 'ACCOUNT OF A', font=paint2d._font(paint2d.FONT_BOLD, 40), fill=ink, anchor='mm')
        d.text((w / 2, 340), 'VISIT FROM ST. NICHOLAS', font=paint2d._fit(d, 'VISIT FROM ST. NICHOLAS', paint2d.FONT_SIGN, w * 0.86, 84),
               fill=ink, anchor='mm')
        lines = [("'Twas the night before Christmas,", False), ('when all through the house,', False),
                 ('Not a creature was stirring,', False), ('not even a mouse;', False), (None, None),
                 ('But a miniature sleigh,', False), ('and eight tiny rein-deer,', True), (None, None),
                 ('He was chubby and plump,', True), ('a right jolly old elf,', True)]
        y = 430
        rnd = random.Random(3)
        for ln, hot in lines:
            if ln is None:
                for k in range(2):
                    d.line([(90, y + k * 30), (w - 90 - rnd.randrange(0, 220), y + k * 30)], fill=grey, width=10)
                y += 76
                continue
            f = paint2d._font(paint2d.FONT_BOLD, 46)
            if hot:
                tw = d.textlength(ln, font=f)
                d.rectangle([w / 2 - tw / 2 - 12, y - 30, w / 2 + tw / 2 + 12, y + 30], fill=(250, 214, 90, 255))
            d.text((w / 2, y), ln, font=f, fill=ink, anchor='mm')
            y += 62
        for i in range(5):
            d.line([(70, 1110 + i * 30), (w - 70 - rnd.randrange(0, 260), 1110 + i * 30)], fill=grey, width=10)
    return W._canvas('sentinel', [3], w, h, draw)


def harper_img(T):
    """A Harper's Weekly cover of 3 January 1863: the cartoonist's black-and-white Santa."""
    w, h = 1000, 1340
    santa = fig(T, dict(FUR, coat='#9a9a9a', hatColor='#9a9a9a'), 'happy', 'present', h=760, ink=True)

    def draw(im, d):
        ink = INK + (255,)
        d.rectangle([0, 0, w - 1, h - 1], fill=(238, 230, 210, 255))
        d.text((w / 2, 100), "HARPER'S WEEKLY", font=paint2d._fit(d, "HARPER'S WEEKLY", paint2d.FONT_SIGN, w * 0.86, 130), fill=ink, anchor='mm')
        d.line([(40, 178), (w - 40, 178)], fill=ink, width=6)
        d.text((w / 2, 206), 'A JOURNAL OF CIVILIZATION', font=paint2d._font(paint2d.FONT_BOLD, 32), fill=ink, anchor='mm')
        d.text((w / 2, 250), 'NEW YORK, SATURDAY, JANUARY 3, 1863', font=paint2d._font(paint2d.FONT_BOLD, 28), fill=ink, anchor='mm')
        d.line([(40, 276), (w - 40, 276)], fill=ink, width=3)
        for i in range(0, w, 14):  # engraved sky hatching behind him
            d.line([(i, 300), (i + 120, 1160)], fill=(196, 188, 170, 255), width=3)
        im.alpha_composite(santa, ((w - santa.width) // 2, 1170 - santa.height))
        d.rectangle([40, 1190, w - 40, 1290], fill=(238, 230, 210, 255))
        d.text((w / 2, 1240), 'SANTA CLAUS IN CAMP', font=paint2d._font(paint2d.FONT_SIGN, 64), fill=ink, anchor='mm')
    return W._canvas('harper', [T.portrait(dict(FUR, coat='#9a9a9a', hatColor='#9a9a9a'), 'happy', 'present'), 2], w, h, draw)


def drawing_img(T, stage):
    """The ink Santa on the cartoonist's drawing board, stage 1–3 (more of him drawn each time)."""
    w, h = 900, 1200
    who = dict(FUR, coat='#9a9a9a', hatColor='#9a9a9a')
    santa = fig(T, who, 'happy', 'present', h=900, ink=True)

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(244, 238, 222, 255))
        d.rectangle([24, 24, w - 24, h - 24], outline=(170, 160, 140, 255), width=4)
        frac = (0.38, 0.72, 1.0)[stage - 1]
        part = santa.crop((0, 0, santa.width, max(1, int(santa.height * frac))))
        im.alpha_composite(part, ((w - santa.width) // 2, 140))
        if stage < 3:  # light pencil guides where the rest will go
            y0 = 140 + int(santa.height * frac)
            d.ellipse([w / 2 - 210, y0 - 40, w / 2 + 210, y0 + 360], outline=(150, 150, 160, 255), width=3)
    return W._canvas('nastdraw', [T.portrait(who, 'happy', 'present'), stage, 2], w, h, draw)


def coat_img(T, i):
    """One of the cartoonist's Santas over the years, the coat a little redder each time."""
    w, h = 600, 800
    who = dict(SANTA, coat=COATS[i], hatColor=COATS[i])
    santa = fig(T, who, 'happy' if i == 4 else 'deadpan', 'idle', h=640)

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(244, 236, 214, 255))
        for k in range(0, h, 22):
            d.line([(0, k), (w, k + 60)], fill=(232, 222, 198, 255), width=4)
        im.alpha_composite(santa, ((w - santa.width) // 2, h - 40 - santa.height))
    return W._canvas('coatrow', [T.portrait(who, 'happy' if i == 4 else 'deadpan', 'idle'), i, 1], w, h, draw)


def postcard_img(T, i):
    """An old Christmas postcard with a red Santa (before any soda ad)."""
    w, h = 600, 860
    santa = fig(T, dict(SANTA, face=-1 if i == 2 else 1), 'happy', ('present', 'idle', 'wave')[i % 3], h=520)
    greet = ('MERRY CHRISTMAS', "SEASON'S GREETINGS", 'A JOYFUL CHRISTMAS')[i % 3]
    bgs = ((176, 206, 232), (240, 210, 160), (200, 228, 190))

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(240, 232, 210, 255))
        d.rectangle([28, 28, w - 28, h - 200], fill=bgs[i % 3] + (255,))
        rnd = random.Random(i)
        for _ in range(60):
            x, y = rnd.randrange(30, w - 30), rnd.randrange(30, h - 200)
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(255, 255, 255, 220))
        im.alpha_composite(santa, ((w - santa.width) // 2, h - 210 - santa.height))
        d.text((w / 2, h - 110), greet, font=paint2d._fit(d, greet, paint2d.FONT_SIGN, w * 0.84, 70), fill=RED + (255,), anchor='mm')
    return W._canvas('postcard', [T.portrait(dict(SANTA, face=-1 if i == 2 else 1), 'happy', ('present', 'idle', 'wave')[i % 3]), i, 2],
                     w, h, draw)


def painting_img(T, bottle=True, seed=1):
    """A warm oil painting of a red Santa — with a bottle (the 1931 ad), or without (an earlier artist's)."""
    w, h = 900, 1200
    santa = fig(T, SANTA, 'happy', 'present' if bottle else 'wave', h=900)

    def draw(im, d):
        top, low = ((92, 40, 30), (150, 70, 40)) if bottle else ((40, 60, 92), (90, 120, 150))
        for y in range(h):
            k = y / h
            d.line([(0, y), (w, y)], fill=tuple(int(top[j] + (low[j] - top[j]) * k) for j in range(3)) + (255,))
        rnd = random.Random(seed)
        for _ in range(240):  # brush strokes
            x, y = rnd.randrange(w), rnd.randrange(h)
            c = tuple(min(255, max(0, v + rnd.randrange(-24, 24))) for v in (top if y < h / 2 else low))
            d.line([(x, y), (x + rnd.randrange(20, 70), y + rnd.randrange(-12, 12))], fill=c + (255,), width=rnd.randrange(6, 14))
        im.alpha_composite(santa, ((w - santa.width) // 2 - (60 if bottle else 0), h - 80 - santa.height))
        if bottle:
            bottle_2d(d, 730, h - 120, 1.2)
    return W._canvas('painting', [T.portrait(SANTA, 'happy', 'present' if bottle else 'wave'), bottle, seed, 2], w, h, draw)


def billboard_img(T):
    """The roadside ad: the warm, smiling Santa, MERRY CHRISTMAS and a giant generic bottle (no logo)."""
    w, h = 2000, 1000
    santa = fig(T, SANTA, 'happy', 'wave', h=880)

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(196, 36, 30, 255))
        for i in range(0, w, 120):
            d.rectangle([i, 0, i + 60, h], fill=(208, 48, 40, 255))
        im.alpha_composite(santa, (120, h - 40 - santa.height))
        f = paint2d._fit(d, 'MERRY', paint2d.FONT_SIGN, 760, 260)
        d.text((1080, 280), 'MERRY', font=f, fill=CREAM + (255,), anchor='mm', stroke_width=10, stroke_fill=INK + (255,))
        f = paint2d._fit(d, 'CHRISTMAS!', paint2d.FONT_SIGN, 760, 220)
        d.text((1080, 520), 'CHRISTMAS!', font=f, fill=CREAM + (255,), anchor='mm', stroke_width=10, stroke_fill=INK + (255,))
        d.rectangle([720, 700, 1440, 860], fill=CREAM + (255,), outline=INK + (255,), width=10)
        d.text((1080, 780), 'ICE-COLD SODA', font=paint2d._fit(d, 'ICE-COLD SODA', paint2d.FONT_SIGN, 640, 110), fill=RED + (255,), anchor='mm')
        bottle_2d(d, 1700, h - 60, 2.7)
    return W._canvas('santaboard', [T.portrait(SANTA, 'happy', 'wave'), 2], w, h, draw)


def heart_img(col=(226, 40, 60)):
    """A cartoon heart with an ink outline (transparent around it)."""
    w, h = 400, 380

    def draw(im, d):
        pts = []
        for i in range(80):
            t = i / 80 * 2 * math.pi
            x = 16 * math.sin(t) ** 3
            y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
            pts.append((w / 2 + x * 11.5, h / 2 - y * 11.5 - 10))
        d.polygon(pts, fill=col + (255,), outline=INK + (255,), width=14)
        d.ellipse([w * 0.27, h * 0.2, w * 0.38, h * 0.32], fill=(255, 255, 255, 150))
    return W._canvas('heart', [list(col), 1], w, h, draw)


WHEEL = [RED, (42, 138, 58), (63, 110, 200), (140, 96, 60), (130, 60, 170), (240, 186, 50), (40, 150, 160), (150, 150, 156)]


def wheel_img():
    """A prize wheel of eight colours; red is centred at the top when the wheel is not turned."""
    s = 1000

    def draw(im, d):
        d.ellipse([10, 10, s - 10, s - 10], fill=INK + (255,))
        for i, c in enumerate(WHEEL):
            a = -90 + i * 45
            d.pieslice([40, 40, s - 40, s - 40], a - 22.5, a + 22.5, fill=c + (255,), outline=INK + (255,), width=10)
        d.ellipse([s / 2 - 90, s / 2 - 90, s / 2 + 90, s / 2 + 90], fill=GOLD + (255,), outline=INK + (255,), width=12)
        for i in range(24):
            a = math.radians(i * 15)
            x, y = s / 2 + math.cos(a) * (s / 2 - 25), s / 2 + math.sin(a) * (s / 2 - 25)
            d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(255, 240, 200, 255))
    return W._canvas('prizewheel', [2], s, s, draw)


def contract_img():
    w, h = 760, 980

    def draw(im, d):
        ink = (30, 30, 40, 255)
        d.rectangle([0, 0, w - 1, h - 1], fill=(244, 240, 228, 255))
        d.text((w / 2, 90), 'AGREEMENT', font=paint2d._font(paint2d.FONT_SIGN, 84), fill=ink, anchor='mm')
        for k, ln in enumerate(('PAINT SANTA CLAUS', 'FOR OUR CHRISTMAS ADS', '', 'DECEMBER, 1931', '', 'SIGNED')):
            d.text((80, 240 + k * 100), ln, font=paint2d._font(paint2d.FONT_SIGN, 54), fill=ink, anchor='lm')
        d.line([(80, 860), (w - 80, 860)], fill=ink, width=4)
    return W._canvas('santacontract', [1], w, h, draw)


def star_img():
    def draw(im, d):
        W._star(d, 128, 132, 118, GOLD + (255,))
    return W._canvas('treestar', [1], 256, 256, draw)


# ------------------------------------------------------------------ props and sets

def soda_bottle(T, loc, name='bottle', parent=None, s=1.0):
    """A small 3D glass soda bottle (generic), base at loc; returns its root."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.scale = (s, s, s)
    glass = T.paint('sodaglass', (96, 44, 26), rough=0.08, spec=0.9)
    T.prop('bbody', T._cyl(0.034, 0.13, 16, off=(0, 0, 0.065)), (96, 44, 26), parent=root, ol=0.002, mat=glass)
    T.prop('bshoulder', T._cyl(0.034, 0.06, 16, r2=0.014, off=(0, 0, 0.16)), (96, 44, 26), parent=root, ol=0.002, mat=glass)
    T.prop('bneck', T._cyl(0.014, 0.05, 12, off=(0, 0, 0.215)), (96, 44, 26), parent=root, ol=0.002, mat=glass)
    T.prop('bcap', T._cyl(0.017, 0.014, 12, off=(0, 0, 0.245)), (200, 204, 208), parent=root, ol=0.001, rough=0.3)
    T.prop('blabel', T._cyl(0.0355, 0.04, 16, off=(0, 0, 0.08)), RED, parent=root, ol=0.001)
    return root


def xmas_tree(T, loc, s=1.0, seed=1, name='xtree'):
    """A decorated Christmas tree: stacked cones, glossy baubles, warm fairy lights and a gold star."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.scale = (s, s, s)
    T.prop('xtrunk', T._cyl(0.09, 0.35, 10, off=(0, 0, 0.17)), (90, 60, 36), parent=root, ol=0.004)
    T.prop('xpot', T._cyl(0.26, 0.3, 18, r2=0.22, off=(0, 0, 0.15)), (170, 40, 34), parent=root, ol=0.006)
    tiers = ((0.32, 1.0, 0.9), (0.85, 0.82, 0.8), (1.35, 0.62, 0.7), (1.8, 0.42, 0.62))
    needles = T.paint('needles', (34, 96, 52), rough=0.8, tex='noise', color2=(24, 70, 40), scale=14)
    for z, r, hgt in tiers:
        T.prop('xcone', T._cyl(r, hgt, 18, r2=0.03, off=(0, 0, hgt / 2)), (34, 96, 52), loc=(0, 0, z), parent=root, ol=0.008, mat=needles)
    cols = ((214, 30, 30), (240, 186, 50), (63, 110, 200), (220, 220, 230), (214, 30, 30))
    for k in range(30):
        z0, r, hgt = tiers[k % 4]
        u = rnd.uniform(0.15, 0.85)
        rr = r * (1 - u) + 0.03 * u
        a = rnd.uniform(-2.6, -0.5)  # the side that faces the room (-y)
        c = cols[k % len(cols)]
        T.prop('bauble', T._sphere(0.055), c, loc=(math.cos(a) * (rr + 0.03), math.sin(a) * (rr + 0.03), z0 + u * hgt), parent=root, ol=0.002,
               mat=T.paint('bauble%d' % (k % len(cols)), c, rough=0.12, spec=0.9))
    bulb = T.flat('fairy', (255, 214, 140), 6.0)
    for k in range(44):
        z0, r, hgt = tiers[k % 4]
        u = rnd.uniform(0.1, 0.9)
        rr = r * (1 - u) + 0.03 * u
        a = rnd.uniform(-3.0, -0.1)
        T.mesh('fairylight', T._sphere(0.022), bulb, loc=(math.cos(a) * (rr + 0.02), math.sin(a) * (rr + 0.02), z0 + u * hgt), parent=root)
    T.picture('xstar', star_img(), 0.42, 0.42, loc=(0, -0.02, 2.55), parent=root, thick=0.01, alpha=True, emit=1.6)
    T.lamp((loc[0], loc[1] - 0.8, loc[2] + 1.4 * s), 40 * s, (255, 200, 130), 0.6)
    for k, (dx, dy, bw, bh, c) in enumerate(((-0.5, -0.55, 0.4, 0.3, (63, 110, 200)), (0.35, -0.6, 0.34, 0.26, (214, 30, 30)),
                                            (0.05, -0.85, 0.3, 0.22, (42, 138, 58)), (0.7, -0.2, 0.28, 0.36, (240, 186, 50)))):
        p = T._link(bpy.data.objects.new('present', None), root)
        p.location = (dx, dy, 0)
        p.rotation_euler = (0, 0, rnd.uniform(-0.4, 0.4))
        T.prop('pbox', T._box((bw, bw, bh), off=(0, 0, bh / 2)), c, parent=p, ol=0.004)
        rib = (250, 246, 236) if c != (240, 186, 50) else (214, 30, 30)
        T.prop('pribbon', T._box((bw + 0.01, 0.05, bh + 0.01), off=(0, 0, bh / 2)), rib, parent=p, ol=0.0)
        T.prop('pribbon', T._box((0.05, bw + 0.01, bh + 0.01), off=(0, 0, bh / 2)), rib, parent=p, ol=0.0)
        T.prop('pbow', T._sphere(0.05, scale=(1.6, 0.8, 0.8)), rib, loc=(0, 0, bh + 0.03), parent=p, ol=0.002)
    return root


def fireplace(T, x, back=4.9, fire=True):
    """A brick chimney breast with a roaring fire, a white mantel, stockings, a garland and candles."""
    T.prop('chimney', T._box((1.9, 0.45, 3.2), off=(0, 0, 1.6)), (150, 70, 52), loc=(x, back - 0.225, 0), ol=0.008, tex='brick', color2=(120, 56, 40),
           scale=5)
    T.prop('firebox', T._box((1.0, 0.06, 0.85), off=(0, 0, 0.425)), (24, 18, 16), loc=(x, back - 0.43, 0), ol=0.0)
    T.prop('hearthstone', T._box((2.2, 0.5, 0.08), off=(0, 0, 0.04)), (120, 116, 110), loc=(x, back - 0.65, 0), ol=0.004, tex='noise', color2=(100, 96, 92),
           scale=6)
    T.prop('mantel', T._box((2.3, 0.4, 0.1)), (236, 228, 210), loc=(x, back - 0.55, 1.3), ol=0.006)
    for sx in (-1, 1):
        T.prop('mantelleg', T._box((0.18, 0.16, 1.25), off=(0, 0, 0.625)), (236, 228, 210), loc=(x + sx * 0.72, back - 0.5, 0), ol=0.005)
    if fire:
        for k, c in enumerate(((255, 120, 30), (255, 180, 60), (255, 90, 30), (255, 210, 90))):
            T.mesh('fire', T._sphere(0.13 - k * 0.02, scale=(1, 0.6, 2.2), taper=0.7), T.flat('fire%d' % k, c, 6.0),
                   loc=(x - 0.2 + k * 0.13, back - 0.5, 0.24 + (k % 2) * 0.03))
        T.lamp((x, back - 1.0, 0.5), 110, (255, 140, 60), 0.3)
    for k in range(3):
        T.prop('log', T._cyl(0.05, 0.62, 10, axis='X'), (80, 50, 30), loc=(x, back - 0.5 - k * 0.04, 0.06 + (k == 2) * 0.08), rot=(0, 0, 0.1 * k),
               ol=0.003, tex='wood')
    for k, sx in enumerate((-0.6, 0.0, 0.6)):  # three stockings
        c = ((200, 34, 30), (40, 120, 64), (200, 34, 30))[k]
        st = T._link(bpy.data.objects.new('stocking', None))
        st.location = (x + sx, back - 0.77, 1.24)
        T.prop('stleg', T._box((0.16, 0.06, 0.34), off=(0, 0, -0.2)), c, parent=st, ol=0.003)
        T.prop('stfoot', T._box((0.26, 0.06, 0.13), off=(0.05, 0, -0.38)), c, parent=st, ol=0.003)
        T.prop('stcuff', T._box((0.2, 0.08, 0.09), off=(0, 0, -0.02)), (250, 248, 242), parent=st, ol=0.002)
    green = T.paint('garland', (40, 104, 56), rough=0.85, tex='noise', color2=(28, 78, 42), scale=20)
    for k in range(22):  # the garland swags along the mantel's front
        u = k / 21
        T.prop('garl', T._sphere(0.07), (40, 104, 56), loc=(x - 1.1 + 2.2 * u, back - 0.76, 1.3 - 0.09 * math.sin(u * math.pi * 3) ** 2), ol=0.002,
               mat=green)
        if k % 3 == 1:
            T.prop('berry', T._sphere(0.025), (214, 30, 30), loc=(x - 1.1 + 2.2 * u, back - 0.81, 1.27 - 0.09 * math.sin(u * math.pi * 3) ** 2), ol=0.0)
    W.candle(T, (x - 0.9, back - 0.55, 1.35), light=10)
    W.candle(T, (x + 0.9, back - 0.55, 1.35), light=10)
    wreath = T.mesh('wreath', W._torus(0.34, 0.09, seg=28, rs=8), green, loc=(x, back - 0.47, 2.2), rot=(math.radians(90), 0, 0))
    T.prop('wbow', T._sphere(0.09, scale=(1.8, 0.6, 1.0)), (214, 30, 30), loc=(x, back - 0.58, 1.9), ol=0.003)
    return wreath


def parlour(T, S, seed=1, poster=True, fire=True):
    """The Christmas parlour at night: deep green paper, wainscot, the fireplace, the tree, a snowy window, an armchair
    and the vintage soda-ad poster. Back wall face y = 4.9."""
    T.sky((20, 24, 52), (64, 56, 96), 0.3)
    T.sun(25, -130, 0.35, (150, 170, 255))
    K.room(9, 9, 3.2, wall=(46, 90, 60), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(44, 88, 58), stripe=(58, 108, 72), tex='stripes', scale=10)
    K.wainscot(9, 9, at=(0, -3, 0), color=(110, 66, 40), rail=(230, 214, 176))
    W.soft_light(T, 4.9, 3.2, warm=(255, 196, 140), fill=0.72)
    fireplace(T, FIRE_X, fire=fire)
    xmas_tree(T, TREE_AT, s=1.05, seed=seed)
    # round 4: a real window — the snowy 1930s street, the houses across it, the town and its traffic beyond
    W.real_window((-0.75, 4.9, 1.75), w=1.15, h=1.8, view='snowtown', era='1920s', t=(S.t0 - 0.5, S.t1 + 0.5), seed=seed + 2)
    W.armchair((3.25, 2.5, 0), yaw=math.radians(-40), color=(150, 40, 40))
    K.rug((0.4, 2.4, 0), 3.8, 2.4, seed=seed + 3)
    W.floor_lamp((-1.75, 4.45, 0), on=True)
    if poster:
        T.picture('adposter', poster_img(T), 0.95, 1.33, loc=POSTER_AT, thick=0.02, frame=(200, 160, 70))
    T.prop('sidetable', T._cyl(0.3, 0.62, 20, off=(0, 0, 0.31)), (110, 66, 40), loc=(-0.95, 2.95, 0), ol=0.006, tex='wood')
    T.prop('milk', T._cyl(0.04, 0.12, 14, off=(0, 0, 0.06)), (250, 250, 246), loc=(-0.85, 2.95, 0.62), ol=0.002)
    T.prop('plate', T._cyl(0.13, 0.015, 20), (250, 248, 240), loc=(-1.03, 2.92, 0.63), ol=0.002)
    for k in range(4):
        T.prop('cookie', T._cyl(0.04, 0.012, 14), (196, 140, 80), loc=(-1.03 + (k % 2) * 0.05 - 0.02, 2.9 + (k // 2) * 0.05 - 0.02, 0.645 + k * 0.004),
               ol=0.001)
    K.motes((-3.5, 3.5, 0.0, 4.6, 0.6, 2.8), n=40, seed=seed)


def santa_here(T, S, mood='happy'):
    s = T.Actor('santa', SANTA, at=SANTA_AT, h=2.0, face=-1)
    s.pose(S.t0, 'present').hold(S.t0, 'bottle').mood(S.t0, mood)
    return s


def night_sky(T, moon=(-6.0, 70.0, 22.0), r=8.0, seed=4, stars=360):
    """A deep blue night with a big glowing moon (painted: craters, a wide halo lighting the clouds) and stars."""
    T.sky((10, 14, 40), (44, 50, 96), 0.35, moon=dict(at=moon, r=r), cover=0.4, seed=seed)
    T.sun(35, -60, 0.45, (160, 180, 255), angle=1)


def house(T, loc, w=3.0, d=3.0, h=2.6, color=(150, 80, 60), seed=1, name='house'):
    """A little snowy house with a pitched roof and warm lit windows (for views over the rooftops)."""
    rnd = random.Random(seed)
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    T.prop('hwall', T._box((w, d, h), off=(0, 0, h / 2)), color, parent=root, ol=0.01, tex='brick', color2=tuple(int(c * 0.8) for c in color), scale=4)
    T.prop('hroof', T._cyl(d * 0.62, w + 0.3, 3, axis='X', off=(0, 0, 0)), (240, 244, 250), loc=(0, 0, h + d * 0.3), rot=(math.radians(30), 0, 0),
           parent=root, ol=0.01)
    lit = T.flat('winlit', (255, 206, 120), 3.0)
    for k in range(2):
        T.mesh('hwin', T._box((0.45, 0.04, 0.55)), lit, loc=(-w / 4 + k * w / 2, -d / 2 - 0.02, h * 0.55), parent=root)
    T.prop('hchim', T._box((0.4, 0.4, 1.0), off=(0, 0, 0.5)), (120, 60, 46), loc=(w * 0.25, rnd.uniform(-0.3, 0.3), h + 0.2), parent=root, ol=0.006)
    return root


def rooftop(T, S, seed=3):
    """A snowy flat rooftop at night (top z = 0) with a smoking chimney, the town's lit houses below, the moon."""
    night_sky(T, moon=(-7.0, 60.0, 14.0), r=7.5, seed=seed)
    T.ground(300, (226, 232, 244), (200, 210, 228), tex='ground', scale=0.15, z=-6.0)
    K.hills(500, 60, 14, 0.012, (220, 228, 242), (180, 192, 214), center=(0, 40))
    snow = T.paint('roofsnow', (240, 244, 250), rough=0.9, tex='noise', color2=(220, 228, 240), scale=8)
    T.prop('roof', T._box((9.0, 7.0, 0.5), off=(0, 0, -0.25)), (240, 244, 250), loc=(0, 3.0, 0), ol=0.01, mat=snow)
    T.prop('roofedge', T._box((9.2, 0.3, 0.25), off=(0, 0, 0.12)), (150, 80, 60), loc=(0, -0.45, -0.25), ol=0.006, tex='brick', color2=(120, 60, 46))
    T.prop('chimney', T._box((0.9, 0.7, 1.5), off=(0, 0, 0.75)), (150, 70, 52), loc=(1.3, 4.1, 0), ol=0.008, tex='brick', color2=(120, 56, 40), scale=5)
    T.prop('chimsnow', T._box((1.0, 0.8, 0.12), off=(0, 0, 0.06)), (246, 248, 252), loc=(1.3, 4.1, 1.5), ol=0.006)
    K.smoke_puffs((1.3, 4.1, 1.6), n=6, period=3.0, size=0.35, rise=3.0, seed=seed)
    rnd = random.Random(seed)
    for k in range(14):
        x = rnd.uniform(-16, 16)
        y = rnd.uniform(9, 34)
        house(T, (x, y, -6.0 + rnd.uniform(0, 2.5)), w=rnd.uniform(2.6, 3.6), d=rnd.uniform(2.6, 3.4), h=rnd.uniform(2.4, 3.4),
              color=rnd.choice(((150, 80, 60), (120, 90, 70), (170, 110, 80), (110, 70, 60))), seed=seed + k)
    for k in range(10):
        K.tree((rnd.uniform(-18, 18), rnd.uniform(12, 40), -6.0), s=rnd.uniform(1.2, 1.8), kind='pine', color=(40, 90, 60), seed=seed + 20 + k, snow=True)
    # Troy, 1823, all round the roof: snowy rooftops and chimneys running off to the hills, church steeples, and a
    # thousand lit windows twinkling under the moon
    W.V.skyline(center=(0, 3), arc=(-80, 80), radius=(30, 170), era='1830s', seed=seed + 2, name='troy', snow=True, sink=1.0)
    W.snowfall(T, S.t0, S.t1, (-4.0, 4.0, 0.0, 7.0), z=(-1.0, 4.5), n=160, seed=seed)


def reindeer(T, loc, parent, k=0):
    r = W.horse(loc, yaw=0.0, color=(140, 98, 62), mane=(236, 226, 206), name='deer%d' % k)
    r.parent = parent
    r.location = loc
    r.scale = (0.62, 0.62, 0.62)
    for sy in (-1, 1):  # antlers
        T.prop('antler', T._cyl(0.025, 0.5, 6, off=(0, 0, 0.25)), (120, 90, 60), loc=(0.95, sy * 0.08, 1.85), rot=(sy * 0.45, -0.35, 0), parent=r, ol=0.004)
        T.prop('tine', T._cyl(0.02, 0.22, 6, off=(0, 0, 0.11)), (120, 90, 60), loc=(0.98, sy * 0.15, 2.05), rot=(sy * 0.2, 0.5, 0), parent=r, ol=0.003)
    return r


def sleigh(T, parent):
    """Santa's red sleigh with gold trim and curled runners (faces +X), parented to the team."""
    root = T._link(bpy.data.objects.new('sleigh', None), parent)
    red = T.paint('sleighred', (190, 30, 28), rough=0.3, spec=0.6)
    gold = T.paint('sleighgold', GOLD, rough=0.25, spec=0.85)
    T.prop('sbody', T._box((1.5, 0.95, 0.5), off=(0, 0, 0.6), bevel=0.06), (190, 30, 28), parent=root, ol=0.008, mat=red)
    T.prop('sback', T._box((0.2, 0.95, 0.7), off=(-0.68, 0, 1.15), bevel=0.06), (190, 30, 28), parent=root, ol=0.008, mat=red)
    T.prop('scurl', T._cyl(0.27, 0.95, 18, axis='Y'), (190, 30, 28), loc=(0.78, 0, 0.82), parent=root, ol=0.008, mat=red)
    T.prop('strim', T._box((1.55, 1.0, 0.06)), GOLD, loc=(0, 0, 0.86), parent=root, ol=0.004, mat=gold)
    for sy in (-0.42, 0.42):
        T.prop('srunner', T._box((2.0, 0.06, 0.06)), GOLD, loc=(0.05, sy, 0.1), parent=root, ol=0.003, mat=gold)
        T.prop('srcurl', T._cyl(0.16, 0.06, 14, axis='Y'), GOLD, loc=(1.05, sy, 0.24), parent=root, ol=0.003, mat=gold)
        for x in (-0.5, 0.4):
            T.prop('sstrut', T._box((0.05, 0.05, 0.32), off=(0, 0, 0.16)), GOLD, loc=(x, sy, 0.1), parent=root, ol=0.002, mat=gold)
    T.prop('sack', T._sphere(0.36, scale=(1.0, 1.0, 1.15)), (150, 110, 70), loc=(-0.45, 0.1, 1.1), parent=root, ol=0.008, tex='noise',
           color2=(130, 94, 60), scale=8)
    for k in range(3):
        T.prop('toy', T._box((0.18, 0.18, 0.18)), ((63, 110, 200), (42, 138, 58), (240, 186, 50))[k], loc=(-0.6 + k * 0.12, -0.2 + k * 0.12, 1.42),
               rot=(0, 0, k * 0.5), parent=root, ol=0.003)
    for sy in (-0.18, 0.18):  # the reins run forward to the team
        T.prop('rein', T._cyl(0.01, 6.0, 6, axis='X', off=(3.0, 0, 0)), (60, 40, 30), loc=(0.8, sy, 1.0), rot=(0, 0.08, 0), parent=root, ol=0.0)
    return root


def studio(T, S, seed=5, cal=True):
    """The cartoonist's 1863 studio: back wall face y = 3.9, side walls x ±3.9; a slanted drawing table at
    (0.6, 2.0), a snowy window, a wall calendar, framed sketches, books, an oil lamp."""
    T.sky((150, 168, 200), (232, 236, 242), 0.8)
    T.sun(22, -50, 1.8, (255, 240, 226))
    K.room(8, 8, 3.2, wall=(206, 186, 150), floor=(110, 74, 48), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(206, 186, 150), stripe=(192, 170, 132), tex='stripes', scale=12)
    K.wainscot(8, 8, at=(0, -3, 0), color=(96, 60, 36), rail=(220, 200, 160))
    W.soft_light(T, 3.9, 3.2, warm=(255, 226, 186), fill=0.95)
    W.snow_window((-2.1, 3.88, 1.75), w=1.2, h=1.9, seed=seed)
    if cal:
        K.calendar((2.3, 3.86, 1.95), 'JAN', 3, year='1863')
    wood = T.paint('dtable', (120, 80, 50), rough=0.5, tex='wood', scale=6)
    for sx in (-0.6, 0.6):
        for sy in (-0.3, 0.3):
            T.prop('dleg', T._box((0.06, 0.06, 0.95), off=(0, 0, 0.47)), (100, 66, 40), loc=(0.6 + sx, 2.0 + sy, 0), ol=0.004, mat=wood)
    board = T._link(bpy.data.objects.new('dboard', None))
    board.location = (0.6, 2.0, 1.0)
    board.rotation_euler = (math.radians(28), 0, 0)
    T.prop('dtop', T._box((1.4, 0.9, 0.04), off=(0, 0, 0.02)), (120, 80, 50), parent=board, ol=0.005, mat=wood)
    T.prop('dledge', T._box((1.4, 0.05, 0.06), off=(0, 0, 0.05)), (100, 66, 40), loc=(0, -0.44, 0), parent=board, ol=0.003, mat=wood)
    T.prop('inkpot', T._cyl(0.05, 0.07, 14, off=(0, 0, 0.035)), (20, 24, 40), loc=(1.25, 1.75, 1.0), ol=0.003, rough=0.1)
    T.prop('inkpot', T._cyl(0.05, 0.07, 14, off=(0, 0, 0.035)), (20, 24, 40), loc=(-0.05, 1.75, 1.0), ol=0.003, rough=0.1)
    W.candle(T, (-0.1, 2.3, 1.0), light=14)
    K.shelf((-3.1, 3.88, 0), w=1.4, levels=(0.6, 1.2, 1.8, 2.4), seed=seed + 1, items='books')
    K.framed((3.88, 1.2, 1.9), 0.6, 0.75, 'hills', seed=seed + 4, yaw=math.radians(-90), frame=(200, 160, 70))
    K.rug((0.4, 1.8, 0), 3.0, 2.0, seed=seed + 2)
    K.motes((-2.5, 2.5, 0.0, 3.5, 0.8, 2.8), n=40, seed=seed)
    return board


def gallery(T, S, seed=6):
    """A museum gallery: cream walls, the back wall (face y = 3.9) hung with five framed Santas whose coats warm from tan
    to red, brass picture lights, a bench, a rope barrier."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.0, (255, 236, 210))
    K.room(11, 8, 3.6, wall=(236, 226, 206), floor=(110, 74, 48), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(236, 226, 206), stripe=(228, 216, 194), tex='stripes', scale=16)
    K.wainscot(11, 8, at=(0, -3, 0), color=(120, 40, 36), rail=(220, 200, 160), height=0.95)
    W.soft_light(T, 3.9, 3.6, warm=(255, 230, 196), fill=0.9)
    frames = []
    for i in range(5):
        x = -3.4 + i * 1.7
        f = T.picture('coatframe%d' % i, coat_img(T, i), 0.95, 1.27, loc=(x, 3.86, 1.85), thick=0.03, frame=(200, 160, 70))
        T.prop('plight', T._cyl(0.03, 0.4, 10, axis='X'), (200, 160, 70), loc=(x, 3.7, 2.6), ol=0.002, rough=0.25)
        T.lamp((x, 3.2, 2.6), 22, (255, 226, 180), 0.2)
        frames.append(f)
    for x in (-4.0, -1.5, 1.0, 3.5):
        T.prop('ropepost', T._cyl(0.04, 0.9, 12, off=(0, 0, 0.45)), (200, 160, 70), loc=(x, 2.9, 0), ol=0.002, rough=0.25)
    T.prop('rope', T._cyl(0.025, 7.5, 8, axis='X'), (160, 30, 36), loc=(-0.25, 2.9, 0.82), ol=0.0)
    T.prop('bench', T._box((1.6, 0.5, 0.45), off=(0, 0, 0.225)), (110, 74, 48), loc=(0.3, 0.6, 0), ol=0.006, tex='wood')
    return frames


def easel(T, loc, picture, w=0.9, h=1.2, name='easel', yaw=0.0):
    """A wooden easel with a canvas (picture) on it, facing -Y (then yaw)."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for sx in (-0.42, 0.42):
        T.prop('eleg', T._box((0.05, 0.05, 2.2), off=(0, 0, 1.1)), (130, 90, 56), loc=(sx, 0, 0), rot=(math.radians(-6), sx * 0.12, 0), parent=root,
               ol=0.004, tex='wood', scale=6)
    T.prop('eback', T._box((0.05, 0.05, 2.0), off=(0, 0, 1.0)), (130, 90, 56), loc=(0, 0.55, 0), rot=(math.radians(18), 0, 0), parent=root, ol=0.004)
    T.prop('eshelf', T._box((1.0, 0.12, 0.04)), (130, 90, 56), loc=(0, -0.08, 0.72), parent=root, ol=0.004)
    pic = T.picture(name + 'canvas', picture, w, h, loc=(0, -0.12, 0.74 + h / 2), rot=(math.radians(-6), 0, 0), parent=root, thick=0.03,
                    frame=(236, 230, 216))
    return root, pic


def art_studio(T, S, seed=7, canvas=None, warm=True):
    """A painter's studio with a big north window: back wall face y = 4.9, side walls x ±4.4; the easel at (-0.5, 2.5),
    a model's platform at (1.4, 3.3) with a red drape behind it, paint table, canvases against the wall."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.2, (255, 236, 210))
    K.room(9, 9, 3.8, wall=(214, 200, 176) if warm else (200, 196, 186), floor=(120, 84, 56), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(214, 200, 176) if warm else (200, 196, 186), stripe=(204, 188, 162) if warm else (190, 186, 176), tex='stripes', scale=16)
    W.soft_light(T, 4.9, 3.8, warm=(255, 230, 196), fill=0.95)
    K.window((-2.4, 4.88, 2.2), 2.4, 2.2, 'hills', seed=seed)
    T.lamp((-2.4, 3.6, 2.4), 220, (220, 232, 255), 2.0, kind='AREA')
    T.prop('platform', T._box((1.5, 1.1, 0.3), off=(0, 0, 0.15)), (120, 84, 56), loc=(1.4, 3.3, 0), ol=0.006, tex='wood')
    T.prop('drape', T._box((2.2, 0.12, 3.0), off=(0, 0, 1.5), bevel=0.04), (150, 30, 36), loc=(1.4, 4.7, 0), ol=0.006, tex='stripes', color2=(130, 24, 30),
           scale=18)
    T.prop('ptable', T._box((0.8, 0.5, 0.75), off=(0, 0, 0.375)), (110, 74, 48), loc=(-1.6, 3.0, 0), ol=0.005, tex='wood')
    rnd = random.Random(seed)
    for k in range(6):
        c = ((214, 30, 30), (240, 186, 50), (63, 110, 200), (250, 250, 246), (42, 138, 58), (214, 30, 30))[k]
        T.prop('ptube', T._cyl(0.025, 0.12, 10, axis='X'), c, loc=(-1.85 + k * 0.1, 2.9 + rnd.uniform(-0.1, 0.1), 0.77), ol=0.002)
    T.prop('palette', T._cyl(0.2, 0.012, 24), (190, 150, 100), loc=(-1.4, 3.1, 0.76), ol=0.003)
    for k in range(3):
        T.prop('canvasback', T._box((0.9, 0.04, 1.1), off=(0, 0, 0.55)), (236, 230, 216), loc=(3.4 + k * 0.08, 4.5 - k * 0.12, 0), rot=(0.12, 0, 0.2),
               ol=0.004)
    return easel(T, (-0.5, 2.5, 0), canvas, name='easel')


def road(T, seed=4, near=True, wind=0.0):
    """A sunny country road along X at y = 0: rail fences, maples, the woods beyond (December: bare-ish and frosty)."""
    W.day(T, seed=seed, backdrop='hills', wind=wind)
    K.hills(600, 60, 20, 0.012, (200, 210, 190), (160, 176, 150), center=(0, 20), seed=seed)
    T.ground(300, (200, 208, 190), (176, 188, 166), tex='ground', scale=0.15, z=-0.02)
    W.far(T, seed, False, town_yaw=None, woods=140, foliage=((128, 104, 80), (150, 118, 84), (70, 100, 70), (110, 96, 84)))
    # December farms over the frosty fields, a church down the road, and something flying over for every decade
    W.village_round(T, (0, 10), 40, seed=seed, style='colonial', end=(0, 60), woods=False, life_era='1940s',
                    clear=lambda x, y: abs(y) < 22 and abs(x) < 46)
    W.country_road(T, y=0.0, width=3.6, length=90, seed=seed)
    for y in ((-2.5, 2.5) if near else (2.5,)):
        K.fence((-40, y, 0), (40, y, 0), n=50, color=(150, 120, 90))
    rnd = random.Random(seed)
    for k in range(9):
        K.tree((-18 + k * 4.5 + rnd.uniform(-1, 1), 12 + rnd.uniform(-1, 4), 0), s=rnd.uniform(1.0, 1.4),
               color=rnd.choice(((150, 110, 70), (170, 120, 60), (120, 140, 90))), seed=seed + k)


def stage(T, S, seed=8):
    """A little game-show stage: red curtains, spotlights, marquee bulbs, a polished floor; back curtain at y = 4."""
    T.sky((20, 20, 30), (40, 36, 50), 0.2)
    T.sun(40, -60, 0.3, (255, 230, 200))
    T.ground(60, (120, 80, 50), (100, 66, 40), tex='wood', scale=1.2, z=0.0)
    for k in range(26):  # the curtain: soft vertical folds
        x = -6.5 + k * 0.5
        T.prop('fold', T._cyl(0.28, 6.0, 12, off=(0, 0, 3.0), r2=0.26), (160, 26, 32), loc=(x, 4.2 + (k % 2) * 0.12, 0), ol=0.004, rough=0.85)
    T.prop('valance', T._box((14, 0.4, 0.8), off=(0, 0, 0)), (140, 22, 28), loc=(0, 3.8, 5.6), ol=0.006)
    bulb = T.flat('marquee', (255, 230, 170), 5.0)
    for k in range(30):
        T.mesh('mbulb', T._sphere(0.05), bulb, loc=(-6.0 + k * 0.42, 3.75, 5.15))
    T.lamp((-2.5, -1.0, 5.0), 900, (255, 236, 210), 0.6)
    T.lamp((2.5, -1.0, 5.0), 700, (255, 220, 190), 0.6)
    T.lamp((0, 1.0, 3.5), 180, (255, 210, 160), 2.0, kind='AREA')


def wheel(T, loc, t_spin0, t_stop, turns=3.0):
    """A big prize wheel on a post facing -Y, spinning from t_spin0 and stopping with red at the top at t_stop."""
    x, y, z = loc
    T.prop('wpost', T._box((0.2, 0.2, z), off=(0, 0, z / 2)), (90, 60, 40), loc=(x, y + 0.12, 0), ol=0.006, tex='wood')
    T.prop('wbase', T._box((1.2, 0.8, 0.12), off=(0, 0, 0.06)), (90, 60, 40), loc=(x, y + 0.12, 0), ol=0.006, tex='wood')
    w = T.picture('prizewheel', wheel_img(), 2.2, 2.2, loc=(x, y, z), thick=0.06, alpha=True, emit=0.15)
    T.key(w, 'rotation_euler', t_spin0, (0, -turns * 2 * math.pi - 0.4, 0))
    T.key(w, 'rotation_euler', t_stop + 0.25, (0, 0.06, 0))
    T.key(w, 'rotation_euler', t_stop + 0.45, (0, 0, 0))
    T.prop('pointer', T._cyl(0.16, 0.06, 3, axis='Y'), GOLD, loc=(x, y - 0.06, z + 1.18), rot=(0, math.radians(90), 0), ol=0.004, rough=0.25)
    bulb = T.flat('wbulb', (255, 236, 180), 4.0)
    for k in range(20):
        a = k / 20 * 2 * math.pi
        T.mesh('wlight', T._sphere(0.045), bulb, loc=(x + math.cos(a) * 1.22, y - 0.05, z + math.sin(a) * 1.22))
    return w


def poof(T, t, loc, n=12, r=0.9, seed=5, name='poof'):
    """A white cartoon puff that bursts and fades at t (a magic appearance)."""
    rnd = random.Random(seed)
    m = T.paint('poofm', (250, 248, 244), rough=1.0)
    for k in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        e = rnd.uniform(-0.6, 1.0)
        d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e) * 0.5, math.sin(e) * 0.8 + 0.4))
        p = T.mesh(name, T._sphere(1.0), m, loc=loc)
        T.key(p, 'location', t - 0.02, loc, 'CONSTANT')
        T.key(p, 'location', t + 0.35, tuple(Vector(loc) + d * r))
        T.key(p, 'scale', -1.0, (0.001,) * 3, 'CONSTANT')
        T.key(p, 'scale', t - 0.01, (0.001,) * 3, 'CONSTANT')
        s = rnd.uniform(0.22, 0.38)
        T.key(p, 'scale', t + 0.18, (s, s, s))
        T.key(p, 'scale', t + 0.7, (0.001,) * 3)


def sparkles(T, t, loc, n=14, r=0.8, seed=3, name='spark'):
    rnd = random.Random(seed)
    m = T.flat('sparkm', (255, 236, 160), 6.0)
    for k in range(n):
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-0.4, 0.2), rnd.uniform(-0.4, 1))).normalized() * rnd.uniform(0.4, 1.0) * r
        p = T.mesh(name, T._sphere(0.025), m, loc=loc)
        T.key(p, 'location', t, loc, 'CONSTANT')
        T.key(p, 'location', t + 0.5, tuple(Vector(loc) + d))
        T.key(p, 'scale', -1.0, (0.001,) * 3, 'CONSTANT')
        T.key(p, 'scale', t - 0.01, (0.001,) * 3, 'CONSTANT')
        T.key(p, 'scale', t + 0.05, (1, 1, 1))
        T.key(p, 'scale', t + 0.55, (0.001,) * 3)


# ------------------------------------------------------------------ the shots

def s_hook(T, S):
    """Coca-Cola made Santa red? — the parlour on Christmas Eve: Santa in red by the fire, raising a glass soda bottle;
    under the soda-ad poster he gives us a sly look on "red?"."""
    parlour(T, S)
    tr = at(S, 'red?', S.t0 + 1.5)
    s = santa_here(T, S)
    s.mood(tr - 0.1, 'mischief').react(tr, 'pop')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    # round 4: the hero arc — from the loop frame the camera swings round Santa and pushes in on "red?"
    cam.key(S.t0, LOOP_EYE, LOOP_AT)
    cam.orbit(S.t0, S.t1, LOOP_AT, a1=-80.0, start=LOOP_EYE, radius1=4.5, height1=1.58)
    cam.zoom(S.t0, LOOP_LENS).zoom(S.t1, 32)
    cam.focus(S.t0, (SANTA_AT[0], SANTA_AT[1], 1.6))


def s_myth(T, S):
    """That's a myth. — the vintage soda-ad poster on the wall; a big rubber stamp slams MYTH across it; Santa beside it
    jumps; crash zoom."""
    parlour(T, S)
    tm = at(S, 'myth.', S.t0 + 1.0)
    x, y, z = POSTER_AT
    s = T.Actor('santa', SANTA, at=(2.5, 4.3, 0), h=2.0, face=1)
    s.pose(S.t0, 'hold').hold(S.t0, 'bottle').mood(S.t0, 'happy').look(S.t0, 0.4).mood(tm, 'surprised').react(tm, 'jump').pose(tm + 0.1, 'shrug')
    st = T._link(bpy.data.objects.new('rstamp', None))
    T.prop('rsbase', T._box((0.95, 0.1, 0.45), bevel=0.02), (150, 30, 30), parent=st, ol=0.006)
    T.prop('rsblock', T._box((0.8, 0.14, 0.3), off=(0, -0.12, 0), bevel=0.02), (120, 80, 50), parent=st, ol=0.006, tex='wood')
    T.prop('rshandle', T._cyl(0.06, 0.45, 12, axis='Y', off=(0, -0.42, 0)), (120, 80, 50), parent=st, ol=0.004, tex='wood')
    T.prop('rsknob', T._sphere(0.14), (150, 30, 30), loc=(0, -0.7, 0), parent=st, ol=0.004)
    T.key(st, 'location', S.t0, (x + 0.2, y - 2.4, z + 0.5))
    T.key(st, 'location', tm - 0.18, (x, y - 0.9, z + 0.05))
    T.key(st, 'location', tm, (x, y - 0.13, z))
    T.key(st, 'location', tm + 0.16, (x, y - 0.16, z))
    T.key(st, 'location', tm + 0.45, (x + 1.1, y - 0.5, z + 1.6))
    T.key(st, 'rotation_euler', S.t0, (0.3, 0, -0.3))
    T.key(st, 'rotation_euler', tm - 0.18, (0.05, 0, 0))
    T.key(st, 'rotation_euler', tm, (0, 0, 0))
    mark = T.picture('mythmark', stamp_img('MYTH'), 0.85, 0.38, loc=(x, y - 0.035, z - 0.05), rot=(0, 0.12, 0), thick=0.002, alpha=True)
    show(T, mark, tm + 0.02)
    cam = T.Cam(lens=28, fstop=2.6)
    crash(cam, S, tm + 0.02, (2.2, 0.9, 1.65), (2.55, 1.3, 1.7), (3.45, 2.95, 1.75), (x - 0.15, y, z - 0.05), l0=26, l1=28, l2=38)
    cam.focus(S.t0, (x, y, z))


def s_1823(T, S):
    """1823. — a candlelit writing desk at night: the year rises in gold, digit by digit, as the poet writes behind it."""
    W.study(T, seed=3, night=True, name='TROY, NEW YORK', crumpled=2)
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] in ('letterpage', 'envstack'):
            hide(o)
    T.picture('manuscript', W.page_img('A VISIT FROM ST. NICHOLAS', 'DEC. 1823', seed=4), 0.34, 0.44, loc=(0.0, 2.08, 0.804), rot=(math.radians(-90), 0, 0.08),
              thick=0.002)
    p = T.Actor('poet', POET, at=(0.0, 2.85, 0), h=2.0, face=1)
    p.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'think').mood(S.t0 + 0.9, 'happy')
    base, L = gilded(T, '1823', (0.0, 2.38, 0.8), h=0.3, depth=0.06, name='yr1823')
    for i, (_, ob) in enumerate(L):
        pop_in(T, ob, S.t0 + 0.08 + i * 0.1, dur=0.2)
    cam = T.Cam(lens=34, fstop=2.0)
    cam.key(S.t0, (0.18, 1.0, 1.02), (0.0, 2.38, 0.95)).key(S.t1, (0.1, 0.15, 1.35), (0.0, 2.5, 1.28), lens=30)
    cam.focus(S.t0, (0.0, 2.38, 0.95)).focus(S.t1 - 0.5, (0.0, 2.6, 1.2))


def s_poem(T, S):
    """A poem called A Visit from St. Nicholas — macro over the Troy Sentinel by candlelight: the masthead, the date,
    the title; the camera glides down the page."""
    W.study(T, seed=3, night=True, name='TROY, NEW YORK', crumpled=0)
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] in ('letterpage', 'envstack'):
            hide(o)
    px, py, pz = 0.0, 2.1, 0.805
    T.picture('sentinel', sentinel_page(), 0.62, 0.8, loc=(px, py, pz), rot=(math.radians(-90), 0, 0.03), thick=0.002)
    tv = at(S, 'Visit', S.t0 + 1.0)
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (px - 0.03, py - 0.02, pz + 0.95), (px, py + 0.24, pz)).key(tv, (px, py - 0.1, pz + 0.92), (px, py + 0.12, pz))
    cam.key(S.t1, (px + 0.03, py - 0.36, pz + 0.9), (px, py - 0.12, pz))
    cam.focus(S.t0, (px, py + 0.3, pz)).focus(tv, (px, py + 0.2, pz)).focus(S.t1, (px, py, pz))


def s_jolly(T, S):
    """…describes him as jolly and plump, — the poem's Santa in a brown fur coat on a snowy rooftop by the chimney,
    belly-laughing: a hop on "jolly", a jiggle on "plump"."""
    rooftop(T, S)
    tj, tp = at(S, 'jolly', S.t0 + 1.0), at(S, 'plump,', S.t0 + 1.7)
    s = T.Actor('santa', FUR, at=(0.0, 2.9, 0), h=2.0, face=-1)
    s.pose(S.t0, 'hips').mood(S.t0, 'happy').mood(tj - 0.1, 'laugh').react(tj, 'jump').react(tp, 'shake').pose(tp, 'cheer')
    T.prop('sack', T._sphere(0.45, scale=(1.0, 0.9, 1.1)), (150, 110, 70), loc=(-0.9, 3.4, 0.45), ol=0.008, tex='noise', color2=(130, 94, 60), scale=8)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.9, -0.9, 1.1), (0.1, 3.0, 1.45)).key(tp, (0.55, 0.3, 1.2), (0.05, 3.0, 1.45))
    cam.key(tp + 0.15, (0.35, 1.0, 1.3), (0.0, 3.0, 1.45), lens=30).key(S.t1, (0.3, 1.1, 1.3), (0.0, 3.0, 1.45), lens=31)
    cam.focus(S.t0, (0, 2.9, 1.4))


def s_reindeer(T, S):
    """…flying a sleigh with eight reindeer. — the whole team gallops across the huge moon over the snowy town; a gold 8
    pops in the sky on "eight"."""
    night_sky(T, moon=(1.0, 64.0, 19.0), r=10.0)  # high enough that the team gallops right across its face
    T.ground(400, (226, 232, 244), (200, 210, 228), tex='ground', scale=0.15, z=-0.02)
    K.hills(600, 60, 16, 0.012, (220, 228, 242), (180, 192, 214), center=(0, 50))
    rnd = random.Random(9)
    for k in range(16):
        house(T, (rnd.uniform(-22, 22), rnd.uniform(10, 34), 0), w=rnd.uniform(2.6, 3.6), d=rnd.uniform(2.6, 3.4), h=rnd.uniform(2.4, 3.4),
              color=rnd.choice(((150, 80, 60), (120, 90, 70), (170, 110, 80))), seed=k)
    for k in range(12):
        K.tree((rnd.uniform(-24, 24), rnd.uniform(14, 44), 0), s=rnd.uniform(1.2, 1.8), kind='pine', color=(40, 90, 60), seed=40 + k, snow=True)
    # the sleeping town under the moon: snowy roofs and steeples, windows lit, smoke from the chimneys
    W.V.skyline(center=(0, 8), arc=(-75, 75), radius=(40, 180), era='1830s', seed=12, name='nighttown', snow=True, sink=1.0)
    W.V.homes([(x, y) for x, y in ((-30, 30), (-22, 44), (26, 36), (34, 26), (-38, 20), (16, 50), (-8, 52), (40, 46))],
              style='snowy', seed=5, name='snowhomes')
    te = at(S, 'eight', S.t0 + 1.0)
    team = T._link(bpy.data.objects.new('team', None))
    sleigh(T, team)
    for k in range(8):
        r = reindeer(T, (2.0 + (k // 2) * 1.35, -0.45 if k % 2 else 0.45, 0.25 + 0.08 * math.sin(k)), team, k)
        for j in range(8):  # each deer bobs as it gallops through the air
            t = S.t0 + j * 0.4 + k * 0.05
            T.key(r, 'location', t, (2.0 + (k // 2) * 1.35, -0.45 if k % 2 else 0.45, 0.25 + 0.18 * (j % 2)))
    santa = T.Actor('santa', FUR, at=(0, 0, 0), h=1.7, face=1)
    santa.root.parent = team
    santa.root.location = (-0.15, 0.0, 0.55)
    santa.pose(S.t0, 'wave').mood(S.t0, 'laugh').react(te, 'jump')
    T.key(team, 'location', S.t0, (-9.0, 11.0, 4.6), 'LINEAR')
    T.key(team, 'location', S.t1, (5.0, 11.0, 6.0), 'LINEAR')
    T.key(team, 'rotation_euler', S.t0, (0, -0.06, 0))
    base, _ = gilded(T, '8', (4.2, 18.0, 6.4), h=3.0, depth=0.5, name='eight', glow=1.6)
    pop_in(T, base, te, dur=0.25)
    cam = T.Cam(lens=28, fstop=8)
    # round 4: a drone rise — from the street up over the snowy roofs, the gaze riding with the team
    cam.key(S.t0, (-3.2, -2.2, 1.4), (-4.5, 11.0, 5.4))
    cam.fly(S.t0, S.t1, [(-3.2, -2.2, 1.4), (-1.3, -1.5, 2.7), (0.5, -1.1, 3.9)], look=[(-4.5, 11.0, 5.0), (-0.6, 11.0, 5.8), (3.0, 11.0, 6.8)])


def s_1860s(T, S):
    """In the 1860s, — the cartoonist's studio: crash zoom on the wall calendar, JANUARY 1863."""
    board = studio(T, S)
    T.picture('dpage', drawing_img(T, 1), 0.75, 1.0, loc=(0, 0, 0.045), rot=(math.radians(-90), 0, 0), parent=board, thick=0.003)
    n = T.Actor('nast', NAST, at=(-0.35, 1.8, 0), h=2.0, face=1)
    n.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'think')
    ty = at(S, '1860s,', S.t0 + 0.2)
    x, y, z = 2.3, 3.86, 1.95
    cam = T.Cam(lens=28, fstop=2.2)
    crash(cam, S, ty + 0.05, (x - 1.2, y - 3.6, z - 0.2), (x - 1.0, y - 3.2, z - 0.1), (x - 0.15, y - 1.35, z), (x, y, z), l0=24, l1=26, l2=44)
    cam.focus(S.t0, (x, y, z))


def s_nast(T, S):
    """…cartoonist Thomas Nast starts drawing Santa — at the slanted drawing board the cartoonist inks a Santa; the
    drawing grows on the page as we push in over his shoulder."""
    board = studio(T, S)
    tg = at(S, 'starts', S.t0 + 1.5)
    ts = at(S, 'Santa', S.t0 + 2.3)
    pages = []
    for k in range(3):
        p = T.picture('dpage%d' % k, drawing_img(T, k + 1), 0.75, 1.0, loc=(0, 0, 0.045 + 0.003 * k), rot=(math.radians(-90), 0, 0), parent=board,
                      thick=0.003)
        pages.append(p)
    show(T, pages[0], -1.0, tg)
    show(T, pages[1], tg, ts)
    show(T, pages[2], ts)
    n = T.Actor('nast', NAST, at=(1.5, 1.6, 0), h=2.0, face=-1)
    n.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'think').mood(tg, 'happy').react(ts, 'nod')
    cam = T.Cam(lens=26, fstop=2.6)
    cam.key(S.t0, (-0.3, 0.1, 2.0), (1.0, 1.95, 1.3), lens=24).key(S.t1, (0.2, 0.75, 1.95), (0.9, 1.9, 1.22), lens=26)
    cam.focus(S.t0, (0.6, 1.98, 1.04))


def s_harpers(T, S):
    """…for Harper's Weekly. — a snowy 1863 street: the newsboy waves the new issue at his stall, its cover the ink
    Santa; readers stop; push in on the cover."""
    W.snow_street(T, seed=5, length=30, signpost=False, shops=['NEWS', 'BOOKS', 'TAILOR', 'HATS', 'DRUGS', 'BAKERY', 'HARDWARE', 'TOYS'],
                  end_sign='CITY HALL', sign_text='NEW YORK')
    tw = at(S, 'Weekly.', S.t0 + 0.8)
    cover = harper_img(T)
    T.prop('stall', T._box((1.8, 0.7, 1.0), off=(0, 0, 0.5)), (110, 74, 48), loc=(1.6, 4.4, 0), ol=0.006, tex='wood')
    T.prop('stallroof', T._box((2.1, 1.0, 0.08)), (40, 90, 60), loc=(1.6, 4.3, 2.3), rot=(-0.15, 0, 0), ol=0.006, tex='stripes', color2=(236, 230, 216))
    for sx in (-0.95, 0.95):
        T.prop('stallpost', T._box((0.07, 0.07, 2.3), off=(0, 0, 1.15)), (90, 60, 40), loc=(1.6 + sx, 4.05, 0), ol=0.004)
    big = T.picture('harpercover', cover, 0.75, 1.0, loc=(1.6, 4.04, 1.55), thick=0.01)
    for k in range(4):
        T.picture('harperstack', cover, 0.3, 0.4, loc=(1.05 + k * 0.36, 4.3, 1.02), rot=(math.radians(-70), 0, 0), thick=0.01)
    pop_in(T, big, S.t0 + 0.05, dur=0.2)
    W.blowing_paper(T, S.t0, S.t1, (3.6, 7.0, 0), (-2.4, 2.6, 0), seed=7, head='THE CITY HERALD')
    b = T.Actor('newsboy', NEWSBOY, at=(0.45, 3.7, 0), h=1.45, face=1)
    b.pose(S.t0, 'present').hold(S.t0, 'paper').mood(S.t0, 'shout').react(tw, 'jump')
    for i, (x, y) in enumerate(((-1.0, 5.2), (2.9, 5.6))):
        a = T.Actor(f'reader{i}', FOLK(i * 3 + 4), at=(x, y, 0), h=1.95, face=1 if x < 1 else -1)
        a.pose(S.t0, 'idle').mood(S.t0, 'surprised').mood(tw, 'happy').react(tw + i * 0.1, 'pop')
    cam = T.Cam(lens=24, fstop=2.6)
    cam.key(S.t0, (0.2, 0.4, 1.3), (1.3, 4.4, 1.45)).key(S.t1, (1.2, 2.15, 1.5), (1.6, 4.04, 1.55), lens=30)
    cam.focus(S.t0, (1.6, 4.04, 1.5))


def s_years(T, S):
    """Over the years, his Santa's coat turns red. — a gallery of the cartoonist's Santas: the camera glides along the
    wall as the coats warm from tan to red; the last, red one pops on "red."."""
    frames = gallery(T, S)
    tr = at(S, 'red.', S.t0 + 2.2)
    for i, f in enumerate(frames):
        pop_in(T, f, S.t0 + 0.1 + i * (tr - S.t0 - 0.1) / 4.0 - (0.0 if i < 4 else 0.0), dur=0.22)
    sparkles(T, tr + 0.05, (3.4, 3.7, 1.85), n=16, r=0.9)
    n = T.Actor('nast', NAST, at=(4.6, 2.3, 0), h=2.0, face=-1)
    n.pose(S.t0, 'idle').mood(S.t0, 'think').pose(tr, 'present').mood(tr, 'proud').react(tr, 'pop')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (-3.9, 0.3, 1.6), (-3.2, 3.9, 1.8), kind='LINEAR').key(tr, (2.4, 0.3, 1.6), (3.2, 3.9, 1.8), kind='LINEAR')
    cam.key(S.t1, (2.9, 0.6, 1.6), (3.5, 3.9, 1.8))
    cam.focus(S.t0, (-3.4, 3.86, 1.85)).focus(tr, (3.4, 3.86, 1.85))


def s_artist(T, S):
    """Long before Coke, other artists were painting Santa in red too. — an early-1900s painter at his easel, a red
    Santa posing on the model's platform; the canvas shows him in red."""
    root, pic = art_studio(T, S, seed=7, canvas=painting_img(T, bottle=False, seed=2), warm=False)
    s = T.Actor('model', SANTA, at=(1.4, 3.3, 0.3), h=2.0, face=-1)
    s.pose(S.t0, 'hips').mood(S.t0, 'proud')
    a = T.Actor('artist', ARTIST, at=(-1.35, 2.2, 0), h=1.95, face=1)
    tb = at(S, 'Coke,', S.t0 + 0.5)
    a.pose(S.t0, 'point').hold(S.t0, 'brush').mood(S.t0, 'think').mood(tb, 'smug').react(tb, 'nod')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-1.8, -0.6, 1.4), (0.2, 3.0, 1.5)).key(S.t1, (-1.1, 0.2, 1.5), (0.1, 3.0, 1.55))
    cam.focus(S.t0, (-0.5, 2.5, 1.5))


def s_postcards(T, S):
    """…painting Santa in red too. — a shop counter of old Christmas postcards, red Santas on every one, fanned out one
    by one; a card reading BEFORE 1931 pops up on "too."."""
    T.sky((150, 190, 235), (250, 230, 200), 0.8)
    T.sun(30, -60, 2.2, (255, 236, 210))
    K.room(8, 8, 3.2, wall=(200, 150, 120), floor=(110, 74, 48), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(wall=(200, 150, 120), stripe=(186, 136, 108), tex='stripes', scale=12)
    W.soft_light(T, 3.9, 3.2, warm=(255, 226, 186), fill=0.95)
    K.shelf((0.0, 3.88, 0), w=3.0, levels=(0.8, 1.4, 2.0, 2.6), seed=3, items='books')
    T.prop('counter', T._box((3.0, 1.0, 0.95), off=(0, 0, 0.475)), (120, 80, 50), loc=(0, 1.8, 0), ol=0.006, tex='wood')
    T.prop('countertop', T._box((3.1, 1.1, 0.05)), (90, 60, 40), loc=(0, 1.8, 0.975), ol=0.004, tex='wood')
    tt = at(S, 'too.', S.t0 + 1.2)
    t0 = S.t0 + 0.05
    cards = []
    for i in range(5):
        x = -0.85 + i * 0.42
        c = T.picture('pcard%d' % i, postcard_img(T, i % 3), 0.36, 0.52, loc=(x, 1.75 + (i % 2) * 0.05, 1.005 + i * 0.002),
                      rot=(math.radians(-90), 0, (i - 2) * 0.14), thick=0.003)
        pop_in(T, c, t0 + i * 0.18, dur=0.18)
        cards.append(c)
    tag = T.picture('before1931', paint2d.sign('BEFORE 1931', 1000, 300, bg=(250, 240, 210), fg=(190, 30, 30), border=(190, 30, 30)), 0.8, 0.24,
                    loc=(0.0, 2.2, 1.3), rot=(math.radians(-12), 0, -0.04), thick=0.01)
    pop_in(T, tag, tt, dur=0.22)
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (-0.3, 0.9, 1.95), (0.0, 1.8, 1.0)).key(S.t1, (0.1, 0.55, 1.85), (0.0, 1.72, 1.08))
    cam.focus(S.t0, (0.0, 1.8, 1.0))


def s_1931(T, S):
    """Then, in 1931, — a snowy 1930s main street: a sedan rolls toward us and a giant red 1931 crashes down in the
    middle of the road; the camera shakes."""
    W.snow_street(T, seed=7, length=34, signpost=False, shops=['RADIO', 'DINER', 'BAKERY', 'HARDWARE', 'CINEMA', 'DRUGS', 'BOOKS', 'HATS'],
                  end_sign='MAIN STREET', town='1920s')
    ty = at(S, '1931,', S.t0 + 0.6)
    W.blowing_paper(T, S.t0, S.t1, (-2.8, 12.0, 0), (3.0, 5.0, 0), seed=5, head='THE CITY HERALD')  # a page loose in the wind
    car = K.car((-1.3, 22.0, 0), color=(40, 70, 110), yaw=0.0)
    K.drive(car, S.t0, S.t1 + 0.4, (-1.3, 22.0, 0), (-1.3, 9.5, 0))
    base, L = gilded(T, '1931', (0.6, 8.5, 0), h=2.4, depth=0.4, name='y1931', color=(214, 34, 28))
    T.key(base, 'location', S.t0, (0.6, 8.5, 9.0), 'CONSTANT')
    T.key(base, 'location', ty - 0.25, (0.6, 8.5, 9.0))
    T.key(base, 'location', ty, (0.6, 8.5, 0.0))
    bounce(T, base, ty)
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (1.8, 0.4, 0.9), (0.4, 9.0, 1.8)).key(S.t1, (1.6, 1.4, 1.0), (0.4, 9.0, 1.7))
    cam.focus(S.t0, (0.6, 8.5, 1.2))
    W.edge_dressing(T, cam, S.t0, 'lamp', side=1, dist=2.0, seed=3)  # round 4: depth — a lamp-post slides past the lens
    shake_at(T, cam, ty)


def bounce(T, base, t, s=1.0):
    T.key(base, 'scale', t - 0.01, (s, s, s))
    T.key(base, 'scale', t + 0.08, (s * 1.08, s * 1.08, s * 0.84))
    T.key(base, 'scale', t + 0.2, (s * 0.97, s * 0.97, s * 1.07))
    T.key(base, 'scale', t + 0.32, (s, s, s))


def shake_at(T, cam, t):
    """A short jolt of the camera at t (an impact)."""
    cam.shake(0.012, 3.0)


def s_hires(T, S):
    """Coca-Cola hires artist Haddon Sundblom — a 1931 ad office: the ad man slides an agreement across the desk; the
    illustrator cheers; a crate of soda bottles on the desk."""
    W.office(T, calendar=('DEC', '1931'), window='city', seed=4)
    th = at(S, 'hires', S.t0 + 0.5)
    tn = at(S, 'Haddon', S.t0 + 1.5)
    T.picture('contract', contract_img(), 0.38, 0.49, loc=(0.25, 1.45, 1.056), rot=(math.radians(-90), 0, 0.15), thick=0.002)
    T.prop('crate', T._box((0.5, 0.34, 0.16), off=(0, 0, 0.08)), (170, 120, 70), loc=(-0.75, 1.7, 1.05), ol=0.004, tex='wood')
    for k in range(6):
        soda_bottle(T, (-0.92 + (k % 3) * 0.17, 1.62 + (k // 3) * 0.16, 1.07), name='crbottle')
    m = T.Actor('adman', ADMAN, at=(-0.9, 2.45, 0), h=2.0, face=1)
    m.pose(S.t0, 'present').mood(S.t0, 'smug').pose(th, 'point').mood(th, 'happy')
    a = T.Actor('illustrator', SUNDBLOM, at=(1.7, 1.9, 0), h=1.95, face=-1)
    a.pose(S.t0, 'idle').mood(S.t0, 'surprised').pose(th + 0.15, 'cheer').mood(th + 0.15, 'happy').react(th + 0.15, 'jump').pose(tn, 'wave')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (1.2, -1.6, 1.6), (0.5, 1.8, 1.3)).key(S.t1, (0.9, -1.0, 1.65), (0.55, 1.8, 1.35))
    cam.focus(S.t0, (0.6, 1.8, 1.3))


def s_paint(T, S):
    """…to paint Santa for its ads. — the illustrator's studio: his model in red poses with a soda bottle, the warm
    painting on the easel; snap zoom on "ads."."""
    root, pic = art_studio(T, S, seed=11, canvas=painting_img(T, bottle=True, seed=3), warm=True)
    ta = at(S, 'ads.', S.t0 + 1.5)
    s = T.Actor('model', SANTA, at=(1.4, 3.3, 0.3), h=2.0, face=-1)
    s.pose(S.t0, 'present').hold(S.t0, 'bottle').mood(S.t0, 'happy').react(ta, 'pop')
    a = T.Actor('illustrator', SUNDBLOM, at=(-1.35, 2.2, 0), h=1.95, face=1)
    a.pose(S.t0, 'point').hold(S.t0, 'brush').mood(S.t0, 'happy').react(ta, 'nod')
    cam = T.Cam(lens=26, fstop=2.6)
    cam.key(S.t0, (-1.6, -0.5, 1.5), (0.0, 3.0, 1.55)).key(ta, (-1.2, 0.0, 1.55), (-0.4, 2.5, 1.5))
    cam.key(ta + 0.16, (-0.6, 1.0, 1.5), (-0.5, 2.5, 1.5), lens=36).key(S.t1, (-0.6, 1.05, 1.5), (-0.5, 2.5, 1.5), lens=38)
    cam.focus(S.t0, (-0.5, 2.4, 1.5))


BOARD_AT = (0.8, 7.5, 0.0)


def s_board(T, S):
    """His warm, smiling Santa — the roadside billboard of the warm, smiling Santa with his bottle; the camera tilts up
    from the fence to the board."""
    road(T)
    K.billboard(BOARD_AT, billboard_img(T), w=7.0, h=3.5)
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (-0.6, -1.6, 1.0), (0.8, 7.5, 3.2)).key(S.t1, (-0.2, -0.4, 1.4), (0.8, 7.5, 4.9))
    cam.focus(S.t0, (0.8, 7.5, 4.0))


def s_runs30(T, S):
    """…runs for over 30 years, — the same billboard from down by the road: cars go by, one era after another, while
    the plate under the board counts the years from 1931 to 1964. Round 4: a time-lapse — the sun swings low,
    the shadows sweep, the clouds race and the farm windows switch on one by one as the decades go by."""
    T.live_lights()
    road(T, near=False, wind=3.0)
    S.timelapse = dict(t0=S.t0 + 0.05, t1=S.t1 + 0.1, sweep=80.0, low=3.0, dusk=1.0, race=60.0)
    K.billboard(BOARD_AT, billboard_img(T), w=7.0, h=3.5)
    for sx in (-0.6, 0.6):
        T.prop('yrpost', T._box((0.1, 0.1, 1.3), off=(0, 0, 0.65)), (110, 80, 55), loc=(3.1 + sx, 2.05, 0), ol=0.006, tex='wood')
    years = ('1931', '1940', '1948', '1955', '1964')
    t_end = at(S, 'years,', S.t1 - 0.4)
    step = (t_end - S.t0) / (len(years) - 1)
    for i, y in enumerate(years):
        p = T.picture('yr%s' % y, paint2d.sign(y, 700, 300, bg=(250, 240, 210), fg=(40, 30, 25), border=(190, 30, 30)), 1.5, 0.64,
                      loc=(3.1, 1.98, 1.0 + 0.32), thick=0.04)
        show(T, p, S.t0 + i * step if i else -1.0, S.t0 + (i + 1) * step if i < len(years) - 1 else None)
    cols = ((40, 70, 110), (150, 30, 30), (30, 90, 60), (200, 170, 90), (90, 40, 90))
    for k, c in enumerate(cols):
        t0 = S.t0 - 0.3 + k * 0.7
        car = K.car((-30, -0.8 if k % 2 else 0.8, 0), color=c, yaw=math.pi / 2 if k % 2 else -math.pi / 2)
        a, b = ((-22, -0.8, 0), (22, -0.8, 0)) if k % 2 else ((22, 0.8, 0), (-22, 0.8, 0))
        K.drive(car, t0, t0 + 1.4, a, b)
    cam = T.Cam(lens=22, fstop=5.6)
    cam.key(S.t0, (3.9, -2.6, 0.95), (1.6, 7.5, 2.9)).key(S.t1, (3.5, -2.2, 1.0), (1.6, 7.5, 3.1))
    cam.focus(S.t0, (3.1, 2.0, 1.3))


def s_love(T, S):
    """…and the world — the whole planet turning in space; hearts pop up all round it."""
    W.planet_earth(T, S.t0, S.t1, loc=(0, 8, 1.6), r=2.2, balls=0, seed=5)
    spots = [(-1.0, 5.4, 2.7), (1.2, 5.4, 0.6), (-2.9, 7.0, 0.3), (2.9, 7.0, 3.0), (0.2, 5.4, 4.4), (-2.6, 7.0, 3.7), (2.7, 7.0, -0.6),
             (-0.5, 5.4, -1.3), (3.4, 7.2, 1.5), (-3.5, 7.2, 1.9)]
    cols = ((226, 40, 60), (240, 90, 130), (214, 30, 30), (250, 120, 150))
    for i, p in enumerate(spots):
        s = 0.7 + 0.3 * ((i * 7) % 5) / 4
        h = T.picture('heart%d' % i, heart_img(cols[i % 4]), 0.9 * s, 0.85 * s, loc=p, rot=(0, (i % 3 - 1) * 0.2, 0), thick=0.004, alpha=True, emit=0.4)
        pop_in(T, h, S.t0 + 0.1 + i * 0.13, dur=0.2)
    cam = T.Cam(lens=26, fstop=8)
    cam.key(S.t0, (0.0, 2.8, 1.8), (0.0, 8.0, 1.6)).key(S.t1, (0.4, -2.6, 2.3), (0.0, 8.0, 1.6))


def s_hug(T, S):
    """…falls in love. — a snowy town square round a giant Christmas tree: families look up and laugh, hearts pop above
    their heads on "love."."""
    W.snow_street(T, seed=9, length=30, signpost=False, shops=['TOYS', 'BAKERY', 'GIFTS', 'CANDY', 'DRUGS', 'BOOKS', 'HATS', 'DINER'],
                  end_sign='TOWN HALL')
    xmas_tree(T, (0.0, 9.0, 0.0), s=2.6, seed=4, name='bigtree')
    tl = at(S, 'love.', S.t0 + 0.8)
    folk = ((-1.4, 5.6), (-0.5, 5.2), (0.6, 5.4), (1.6, 5.8), (-2.2, 6.6), (2.3, 6.8))
    for i, (x, y) in enumerate(folk):
        h = 1.25 if i in (1, 3) else 1.95
        a = T.Actor(f'folk{i}', FOLK(i), at=(x, y, 0), h=h, face=1 if x < 0 else -1)
        a.pose(S.t0, 'idle').mood(S.t0, 'happy').look(S.t0, -0.3).pose(tl, 'cheer').mood(tl, 'love').react(tl + i * 0.05, 'jump')
        ht = T.picture(f'fheart{i}', heart_img((226, 40, 60)), 0.32, 0.3, loc=(x, y - 0.05, h + 0.55), thick=0.004, alpha=True, emit=0.4)
        pop_in(T, ht, tl + i * 0.06, dur=0.2)
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (0.6, 0.6, 1.0), (0.0, 8.0, 2.6)).key(S.t1, (0.4, 1.6, 1.1), (0.0, 8.0, 2.4))
    cam.focus(S.t0, (0, 5.6, 1.4))


def s_notus(T, S):
    """Even Coca-Cola says it didn't invent him. — a company man at his desk today, an old red-Santa postcard framed on
    the wall behind him; he holds up a hand and shakes his head; NOT OUR IDEA pops on the desk on "invent"."""
    W.office(T, calendar=('DEC', '2026'), window='city', seed=6)
    td, ti = at(S, "didn't", S.t0 + 1.2), at(S, 'invent', S.t0 + 1.5)
    T.picture('oldcard', postcard_img(T, 0), 0.62, 0.89, loc=(-0.95, 6.86, 2.0), thick=0.03, frame=(200, 160, 70))
    e = T.Actor('exec', EXEC, at=(0.15, 2.35, 0), h=2.0, face=-1)
    e.pose(S.t0, 'point').mood(S.t0, 'deadpan').look(S.t0, -0.5).pose(td, 'halt').react(td, 'shake').mood(ti, 'smug')
    pl = T.picture('notours', paint2d.sign('NOT OUR IDEA', 1000, 300, bg=(250, 240, 210), fg=(190, 30, 30), border=(40, 30, 25)), 0.9, 0.27,
                   loc=(0.1, 1.2, 1.25), rot=(math.radians(-8), 0, 0), thick=0.03)
    pop_in(T, pl, ti, dur=0.22)
    cam = T.Cam(lens=28, fstop=2.4)
    crash(cam, S, ti + 0.02, (-0.6, -2.0, 1.6), (-0.45, -1.6, 1.6), (-0.1, -0.35, 1.55), (0.1, 2.2, 1.45), l0=26, l1=28, l2=32)
    cam.focus(S.t0, (0.1, 2.2, 1.5)).focus(ti, (0.1, 1.3, 1.3))


def s_luck(T, S):
    """The red? That's just luck. — a game-show stage: Santa in his old brown coat spins the prize wheel; it clicks
    round and stops on RED on "luck." — and his coat turns red, confetti falls."""
    stage(T, S)
    tl = at(S, 'luck.', S.t0 + 1.4)
    wheel(T, (0.9, 3.5, 2.0), S.t0 - 0.2, tl)
    s = T.Actor('santa', FUR, at=(-1.15, 2.7, 0), h=2.0, face=1)
    s.pose(S.t0, 'point').mood(S.t0, 'think').look(S.t0, 0.3).pose(tl, 'shrug').mood(tl, 'wow').react(tl, 'jump')
    s.wear(tl + 0.02, coat=RED_HEX, hatColor=RED_HEX)
    poof(T, tl + 0.02, (-1.15, 2.95, 0.25), n=8, r=0.6)
    W.falling(T, tl, S.t1 + 0.5, (-2.5, 2.5, 1.5, 3.5), n=60, size=(0.05, 0.08), z0=4.5, z1=0.0, seed=4,
              colors=((214, 40, 32), (63, 143, 216), (240, 186, 50), (250, 250, 246)), name='confetti', spin=8)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (-0.2, -1.6, 1.6), (0.1, 3.2, 1.8)).key(tl, (-0.15, -0.9, 1.6), (0.0, 3.2, 1.7))
    cam.key(tl + 0.15, (-0.15, -0.75, 1.75), (-0.15, 3.0, 1.95), lens=27).key(S.t1, (-0.15, -0.7, 1.75), (-0.15, 3.0, 1.95), lens=28)
    cam.focus(S.t0, (0.0, 3.0, 1.6))


BOWL_AT = (0.15, 2.45, 0.92)


def kitchen(T, S):
    W.inn_kitchen(T, seed=2, diploma=False, year='1931', evening=True)
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] == 'calendar':
            hide(o)
    K.calendar((-1.55, 5.86, 2.0), 'DEC', 25)
    return W.mixing_bowl(T, BOWL_AT, r=0.3, seed=2, name='bigbowl')


def s_recipe(T, S):
    """A poem, a cartoonist, and a soda ad — the recipe: a big mixing bowl on the kitchen table; the poem's page, an
    ink pen and a soda bottle drop in one after another, on the words."""
    kitchen(T, S)
    bx, by, bz = BOWL_AT
    drops = []
    page = T.picture('droppage', sentinel_page(), 0.22, 0.29, rot=(math.radians(-70), 0.2, 0.3), thick=0.002)
    pen = T._link(bpy.data.objects.new('droppen', None))
    T.prop('penbody', T._cyl(0.012, 0.22, 10, off=(0, 0, 0.11)), (30, 30, 36), parent=pen, ol=0.002)
    T.prop('pennib', T._cyl(0.012, 0.04, 10, r2=0.0, off=(0, 0, -0.02)), (200, 160, 70), parent=pen, ol=0.001, rough=0.25)
    pen.rotation_euler = (0.6, 0.4, 0)
    bot = soda_bottle(T, (0, 0, 0), name='dropbottle', s=1.4)
    for ob, word, fb in ((page, 'poem,', S.t0 + 0.2), (pen, 'cartoonist,', S.t0 + 0.9), (bot, 'soda', S.t0 + 2.2)):
        t = at(S, word, fb)
        T.key(ob, 'location', S.t0 - 0.5, (bx, by, bz + 2.6), 'CONSTANT')
        T.key(ob, 'location', t - 0.3, (bx, by, bz + 2.6))
        T.key(ob, 'location', t, (bx, by, bz + 0.12))
        T.key(ob, 'location', t + 0.25, (bx, by, bz - 0.05))
        T.key(ob, 'scale', t, (1, 1, 1))
        T.key(ob, 'scale', t + 0.25, (0.001, 0.001, 0.001))
        sparkles(T, t + 0.02, (bx, by - 0.1, bz + 0.2), n=10, r=0.4, seed=len(drops) + 2)
        drops.append(t)
    cam = T.Cam(lens=30, fstop=2.6)
    cam.key(S.t0, (bx - 0.2, by - 1.4, bz + 1.15), (bx, by, bz + 0.15)).key(S.t1, (bx + 0.05, by - 1.0, bz + 0.95), (bx, by, bz + 0.12))
    cam.focus(S.t0, (bx, by, bz + 0.1))


def s_built(T, S):
    """…built the Santa we know. — POOF: the red Santa bursts out of the bowl in a cloud, lands in front of the table
    and cheers; a jump on "know."."""
    kitchen(T, S)
    bx, by, bz = BOWL_AT
    tb, tk = at(S, 'built', S.t0 + 0.05), at(S, 'know.', S.t0 + 1.6)
    poof(T, tb + 0.05, (bx, by - 0.6, 1.0), n=16, r=1.2, seed=8)
    sparkles(T, tb + 0.1, (bx, by - 0.6, 1.6), n=20, r=1.2, seed=9)
    s = T.Actor('santa', SANTA, at=(bx, by - 0.9, 0), h=2.0, face=-1)
    s.pose(S.t0, 'cheer').mood(S.t0, 'laugh').pose(tb + 0.5, 'present').mood(tb + 0.5, 'happy').pose(tk, 'cheer').react(tk, 'jump').mood(tk, 'laugh')
    pop_in(T, s.root, tb + 0.12, dur=0.25)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (bx + 0.3, by - 4.2, 1.3), (bx, by - 0.6, 1.5)).key(S.t1, (bx + 0.2, by - 3.4, 1.35), (bx, by - 0.8, 1.45))
    cam.focus(S.t0, (bx, by - 0.9, 1.4))


def s_end(T, S):
    """Every legend has a beginning. — back in the parlour: Santa raises his bottle by the fire; the camera drifts back to
    exactly where the story began."""
    parlour(T, S)
    santa_here(T, S)
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    cam.key(S.t0, (-2.0, 0.0, 1.85), (0.2, 4.0, 1.45)).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT)
    cam.focus(S.t0, (SANTA_AT[0], SANTA_AT[1], 1.6))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.05, 'type': 'bell', 'gain': 0.3}, {'t': 1.55, 'type': 'boing', 'gain': 0.3}]),
    shot(1.98, s_myth, trans='smash', sfx=[{'t': 2.1, 'type': 'whoosh', 'gain': 0.3}, {'t': 2.96, 'type': 'stamp', 'gain': 0.5},
                                           {'t': 2.98, 'type': 'buzzer', 'gain': 0.3}]),
    shot(3.92, s_1823, trans='whip', sfx=[{'t': 4.0, 'type': 'chime', 'gain': 0.3}, {'t': 4.3, 'type': 'pen', 'gain': 0.3}]),
    shot(5.62, s_poem, trans='cut', sfx=[{'t': 5.7, 'type': 'page', 'gain': 0.35}, {'t': 6.7, 'type': 'sparkle', 'gain': 0.2}]),
    shot(8.10, s_jolly, trans='smash', sfx=[{'t': 8.15, 'type': 'wind', 'gain': 0.25}, {'t': 9.18, 'type': 'boing', 'gain': 0.35},
                                            {'t': 9.9, 'type': 'squeak', 'gain': 0.3}]),
    shot(10.70, s_reindeer, trans='whip', sfx=[{'t': 10.75, 'type': 'bell', 'gain': 0.35}, {'t': 11.0, 'type': 'hooves', 'gain': 0.3},
                                               {'t': 11.7, 'type': 'ding', 'gain': 0.35}]),
    shot(13.60, s_1860s, trans='smash', sfx=[{'t': 13.65, 'type': 'whoosh', 'gain': 0.3}, {'t': 13.9, 'type': 'zoom', 'gain': 0.3}]),
    shot(14.92, s_nast, trans='cut', sfx=[{'t': 15.0, 'type': 'pen', 'gain': 0.35}, {'t': 16.5, 'type': 'scratch', 'gain': 0.25},
                                          {'t': 17.3, 'type': 'pop', 'gain': 0.3}]),
    shot(17.62, s_harpers, trans='whip', sfx=[{'t': 17.65, 'type': 'whoosh', 'gain': 0.3}, {'t': 17.7, 'type': 'paper', 'gain': 0.35},
                                              {'t': 18.42, 'type': 'crowd', 'gain': 0.2}]),
    shot(19.48, s_years, trans='cut', sfx=[{'t': 19.6, 'type': 'pop', 'gain': 0.25}, {'t': 20.1, 'type': 'pop', 'gain': 0.25},
                                           {'t': 20.6, 'type': 'pop', 'gain': 0.25}, {'t': 21.68, 'type': 'sparkle', 'gain': 0.35}]),
    shot(22.70, s_artist, trans='smash', sfx=[{'t': 22.75, 'type': 'swish', 'gain': 0.3}, {'t': 23.3, 'type': 'swish', 'gain': 0.25}]),
    shot(24.66, s_postcards, trans='whip', sfx=[{'t': 24.7, 'type': 'whoosh', 'gain': 0.3}, {'t': 24.75, 'type': 'card', 'gain': 0.3},
                                                {'t': 25.88, 'type': 'stamp', 'gain': 0.4}]),
    shot(26.80, s_1931, trans='smash', sfx=[{'t': 26.85, 'type': 'wind', 'gain': 0.2}, {'t': 27.48, 'type': 'boom', 'gain': 0.45},
                                            {'t': 27.5, 'type': 'thud', 'gain': 0.4}]),
    shot(28.94, s_hires, trans='whip', sfx=[{'t': 29.0, 'type': 'whoosh', 'gain': 0.3}, {'t': 29.46, 'type': 'paper', 'gain': 0.3},
                                            {'t': 29.65, 'type': 'cheer', 'gain': 0.3}]),
    shot(31.40, s_paint, trans='cut', sfx=[{'t': 31.5, 'type': 'swish', 'gain': 0.3}, {'t': 32.9, 'type': 'zoom', 'gain': 0.3}]),
    shot(34.02, s_board, trans='whip', sfx=[{'t': 34.05, 'type': 'whoosh', 'gain': 0.3}, {'t': 34.3, 'type': 'birds', 'gain': 0.2}]),
    shot(35.75, s_runs30, trans='cut', sfx=[{'t': 35.8, 'type': 'honk', 'gain': 0.3}, {'t': 36.2, 'type': 'whoosh', 'gain': 0.25},
                                            {'t': 36.9, 'type': 'whoosh', 'gain': 0.25}, {'t': 37.12, 'type': 'ding', 'gain': 0.3}]),
    shot(37.62, s_love, trans='zoom', sfx=[{'t': 37.75, 'type': 'pop', 'gain': 0.25}, {'t': 38.3, 'type': 'pop', 'gain': 0.25},
                                           {'t': 38.8, 'type': 'shimmer', 'gain': 0.25}]),
    shot(39.30, s_hug, trans='whip', sfx=[{'t': 39.35, 'type': 'bell', 'gain': 0.3}, {'t': 39.82, 'type': 'cheer', 'gain': 0.35}]),
    shot(41.16, s_notus, trans='smash', sfx=[{'t': 42.48, 'type': 'scratch', 'gain': 0.35}, {'t': 42.8, 'type': 'stamp', 'gain': 0.4}]),
    shot(43.86, s_luck, trans='whip', sfx=[{'t': 43.9, 'type': 'drumroll', 'gain': 0.3}, {'t': 44.0, 'type': 'tick', 'gain': 0.3},
                                           {'t': 45.26, 'type': 'ding', 'gain': 0.4}, {'t': 45.3, 'type': 'cheer', 'gain': 0.35}]),
    shot(46.22, s_recipe, trans='cut', sfx=[{'t': 46.42, 'type': 'splat', 'gain': 0.3}, {'t': 47.18, 'type': 'splat', 'gain': 0.3},
                                            {'t': 48.48, 'type': 'splat', 'gain': 0.3}]),
    shot(49.04, s_built, trans='smash', sfx=[{'t': 49.15, 'type': 'boom', 'gain': 0.35}, {'t': 49.2, 'type': 'sparkle', 'gain': 0.35},
                                             {'t': 50.66, 'type': 'boing', 'gain': 0.3}]),
    shot(51.94, s_end, trans='dissolve', sfx=[{'t': 52.0, 'type': 'bell', 'gain': 0.25}, {'t': 53.0, 'type': 'crackle', 'gain': 0.2}]),
]
