"""How OK Started — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips camera grammar
(content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s; a Boston newspaper editor of 1839
in front of a giant gilded OK; the planet chattering in OK speech bubbles; a snowy Boston street with a newsboy; the
abbreviation fad drying on the print-shop line; the hand press slamming; a red ink ring round "o.k." on the real
Morning Post page; wooden type spelling ALL CORRECT swapped to OLL KORRECT; a graveyard of dead joke abbreviations
and the gold OK bursting out of its own grave; Van Buren literally running for re-election; his OLD KINDERHOOK
banner; the OK Clubs marching; the loser in the rain and the word on the winner's steps; a 1960s researcher; a rush
down an archive aisle back to 1839; the last shot lands on the first frame (loop): "…has a beginning." → "OK is…"

Same voice-over and word timings as ../ok-vox and ../ok-toon. Facts (as checked there): Boston papers of the 1830s
joked with abbreviations of misspellings (O.W. "oll wright", K.Y. "know yuse", N.S. "nuff sed"; also N.G. "no go",
G.T.T. "gone to Texas", O.F.M. "our first men"); the Boston Morning Post of Saturday 23 March 1839 printed "o.k. — all
correct —"; in 1840 Martin Van Buren ("Old Kinderhook", from Kinderhook, New York) ran for re-election and his
supporters formed O.K. Clubs; he lost to William Henry Harrison; Allen Walker Read traced it in 1963–64 (American
Speech; Smithsonian; Merriam-Webster). The real people stay generic figures with no name cards.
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
    title='How OK Started', slug='ok-25d',
    duration=59.0, voice='../ok-vox/voice.mp3', words='../ok-toon/words.json',
    music={'kit': 'toon', 'bpm': 112, 'root': 'G', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 6.8, 'mood': 'groove'}, {'from': 6.8, 'to': 25.4, 'mood': 'drive'},
                        {'from': 25.4, 'to': 27.9, 'mood': 'sad'}, {'from': 27.9, 'to': 29.85, 'mood': 'triumph'},
                        {'from': 29.85, 'to': 42.2, 'mood': 'drive'}, {'from': 42.2, 'to': 43.85, 'mood': 'sad'},
                        {'from': 43.85, 'to': 46.1, 'mood': 'triumph'}, {'from': 46.1, 'to': 59.0, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options; the same looks as ../ok-toon) ----
EDITOR = dict(outfit='vest', coat='#5a3a2a', shirt='#f4efe4', hair='side', hairColor='#3a2a1a', mustache='handlebar', skin='white')
PRINTER = dict(outfit='apron', coat='#f4efe4', shirt='#6a8ab0', hat='cap', hatColor='#3a3a3a', hair='short', hairColor='#1b1612', skin='white')
VAN = dict(outfit='suit', coat='#26221e', shirt='#f4efe4', tie='#f4efe4', hair='wild', hairColor='#e8e2d4', skin='white')
READ = dict(outfit='suit', coat='#6a6a6a', shirt='#f4efe4', tie='#3f8fd8', hair='side', hairColor='#c8c8c8', glasses='square', skin='white')
NEWSBOY = dict(outfit='vest', coat='#5a4a3a', shirt='#f4efe4', hat='cap', hatColor='#4a4a4a', hair='short', hairColor='#6a4a2a', skin='white')


def FOLK(i=0):
    return [dict(outfit='vest', coat='#6a4a2a', hat='bowler', hatColor='#3a2a1a', hair='short', hairColor='#3a2a1a', skin='white'),
            dict(outfit='jacket', coat='#2a4a6a', hair='side', hairColor='#8a4a1a', beard='short', skin='white'),
            dict(outfit='dress', coat='#8a3a3a', hair='bun', hairColor='#3a2a1a', skin='white'),
            dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#c4371f', hat='stovepipe', hatColor='#1b1612', hair='short', hairColor='#1b1612',
                 skin='white'),
            dict(outfit='dress', coat='#3a6a4a', hair='bun', hairColor='#6a3a1a', skin='light'),
            dict(outfit='vest', coat='#2a4a6a', hair='side', hairColor='#1b1612', skin='brown'),
            dict(outfit='jacket', coat='#4a5a2a', hat='cap', hatColor='#3a3a3a', hair='messy', hairColor='#8a4a1a', skin='white'),
            dict(outfit='dress', coat='#e8a33a', hair='ponytail', hairColor='#3a2a1a', skin='tan')][i % 8]


GOLD = (240, 186, 50)
INK = (27, 22, 18)
FAD = [('O.W.', 'OLL WRIGHT'), ('K.Y.', 'KNOW YUSE'), ('N.S.', 'NUFF SED')]
GRAVES = [('O.W.', 'OLL WRIGHT'), ('K.Y.', 'KNOW YUSE'), ('N.S.', 'NUFF SED'), ('N.G.', 'NO GO'), ('G.T.T.', 'GONE TO TEXAS'),
          ('O.F.M.', 'OUR FIRST MEN')]

# ---- the Morning Post shop (March 1839): back wall face y = 5.9, side walls x ±3.9, ceiling 3.4 ----
OK_AT, OK_H = (0.45, 4.7, 0.0), 2.0  # the giant gilded OK standing at the back
ED_AT = (-1.25, 3.0, 0.0)  # the editor at the left of the O
DESK_AT = (-2.3, 1.9, 0.0)  # K.desk: x -3.1 … -1.5, y 1.35 … 2.45, top z 1.05
DESK_Z = 1.05
PRESS_AT = (2.2, 2.7, 0.0)  # the hand press: bed top z 0.9, lever swinging toward +x
CAL_AT = (2.95, 5.86, 1.75)
LOOP_EYE, LOOP_AT, LOOP_LENS = (-1.3, -1.5, 1.45), (-0.35, 4.0, 1.55), 32


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def pop_in(T, ob, t, s=(1, 1, 1), dur=0.22):
    T.key(ob, 'scale', t - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(ob, 'scale', t + dur * 0.7, tuple(v * 1.15 for v in s))
    T.key(ob, 'scale', t + dur, s)


def hide(ob):
    for o in [ob] + list(ob.children_recursive):
        o.hide_render = True


def crash(cam, S, t, eye0, eye1, eye2, target, l0=28, l1=34, l2=52):
    cam.key(S.t0, eye0, target, lens=l0).key(t, eye1, target, lens=l1)
    cam.key(t + 0.18, eye2, target, lens=l2).key(S.t1, eye2, target, lens=l2 + 4)


# ------------------------------------------------------------------ pictures

def post_page():
    """The Boston Morning Post of Saturday 23 March 1839 with the real line: "…o.k. — all correct — and cause the corks
    to fly, like sparks, upward." The big "o.k." sits on the page's centre line, 70 px below the middle."""
    w, h = 1000, 1300

    def draw(im, d):
        ink = INK + (255,)
        grey = (120, 112, 100, 255)
        d.rectangle([0, 0, w - 1, h - 1], fill=(238, 230, 208, 255))
        name = 'BOSTON MORNING POST'
        d.text((w / 2, 92), name, font=paint2d._fit(d, name, paint2d.FONT_SIGN, w * 0.9, 112), fill=ink, anchor='mm')
        d.line([(40, 165), (w - 40, 165)], fill=ink, width=6)
        d.text((w / 2, 190), 'SATURDAY, MARCH 23, 1839', font=paint2d._font(paint2d.FONT_BOLD, 30), fill=ink, anchor='mm')
        d.line([(40, 215), (w - 40, 215)], fill=ink, width=3)
        rnd = random.Random(4)
        for i in range(7):
            d.line([(60, 250 + i * 26), (w - 60 - rnd.randrange(0, 200), 250 + i * 26)], fill=grey, width=9)
        for y, ln, s in ((470, '…would have the', 52), (532, '"contribution box,"', 52), (594, 'et ceteras,', 52)):
            d.text((w / 2, y), ln, font=paint2d._font(paint2d.FONT_BOLD, s), fill=ink, anchor='mm')
        d.text((w / 2, 720), 'o.k.', font=paint2d._font(paint2d.FONT_SIGN, 170), fill=ink, anchor='mm')
        d.text((w / 2, 850), '— all correct —', font=paint2d._font(paint2d.FONT_BOLD, 58), fill=ink, anchor='mm')
        for y, ln in ((932, 'and cause the corks to fly,'), (992, 'like sparks, upward.')):
            d.text((w / 2, y), ln, font=paint2d._font(paint2d.FONT_BOLD, 46), fill=ink, anchor='mm')
        for i in range(8):
            d.line([(60, 1060 + i * 26), (w - 60 - rnd.randrange(0, 260), 1060 + i * 26)], fill=grey, width=9)
    return W._canvas('okpost', [2], w, h, draw)


POST_OK_DY = -70 / 1300  # where "o.k." sits on post_page(), as a fraction of its height from the middle (toward -y)


def fad_sheet(abbr, said, year='1838'):
    """A hanging Morning Post sheet with one joke abbreviation and the misspelling it stands for."""
    w, h = 600, 800

    def draw(im, d):
        ink = INK + (255,)
        d.rectangle([0, 0, w - 1, h - 1], fill=(240, 232, 212, 255))
        d.text((w / 2, 60), 'MORNING POST', font=paint2d._fit(d, 'MORNING POST', paint2d.FONT_SIGN, w * 0.84, 70), fill=ink, anchor='mm')
        d.line([(30, 105), (w - 30, 105)], fill=ink, width=5)
        d.text((w / 2, 128), f'BOSTON · {year}', font=paint2d._font(paint2d.FONT_BOLD, 22), fill=ink, anchor='mm')
        d.text((w / 2, 330), abbr, font=paint2d._fit(d, abbr, paint2d.FONT_SIGN, w * 0.86, 250), fill=ink, anchor='mm')
        d.text((w / 2, 520), f'"{said}"', font=paint2d._fit(d, f'"{said}"', paint2d.FONT_SIGN, w * 0.86, 96), fill=(196, 40, 32, 255), anchor='mm')
        for i in range(7):
            d.line([(50, 600 + i * 24), (w - 50 - (i * 37) % 120, 600 + i * 24)], fill=(130, 120, 106, 255), width=8)
    return W._canvas('okfad', [abbr, said, year, 1], w, h, draw)


def ring_img(w=600, h=360, col=(214, 34, 28)):
    """A hand-drawn red ink ring: two loose overlapping ellipses on a clear background."""
    def draw(im, d):
        d.ellipse([22, 28, w - 30, h - 22], outline=col + (255,), width=16)
        d.ellipse([34, 18, w - 18, h - 34], outline=col + (220,), width=10)
    return W._canvas('okring', [w, h, list(col)], w, h, draw)


def bubble_img(text='OK', col=(63, 143, 216)):
    """A white comic speech bubble with an inked outline and a tail, the word inside in colour."""
    w, h = 600, 460

    def draw(im, d):
        ink = INK + (255,)
        white = (255, 255, 255, 255)
        d.rounded_rectangle([18, 18, w - 18, h - 130], radius=120, fill=white, outline=ink, width=16)
        tail = [(w * 0.30, h - 140), (w * 0.20, h - 22), (w * 0.50, h - 140)]
        d.polygon(tail, fill=white)
        d.line([tail[0], tail[1], tail[2]], fill=ink, width=16, joint='curve')
        f = paint2d._fit(d, text, paint2d.FONT_SIGN, w * 0.7, int((h - 150) * 0.8))
        d.text((w / 2, (h - 130) / 2 + 12), text, font=f, fill=col + (255,), anchor='mm', stroke_width=9, stroke_fill=ink)
    return W._canvas('okbubble', [text, list(col), 2], w, h, draw)


def stone_img(abbr, said, year='1838'):
    """The carved face of a little tombstone: R.I.P., the abbreviation, what it meant, the year."""
    w, h = 500, 640

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(168, 168, 164, 255))
        rnd = random.Random(abbr)
        for _ in range(240):  # lichen and grit
            x, y = rnd.randrange(w), rnd.randrange(h)
            c = rnd.choice(((150, 150, 146), (186, 186, 180), (140, 150, 120)))
            d.ellipse([x, y, x + rnd.randrange(3, 14), y + rnd.randrange(3, 10)], fill=c + (255,))
        carve = (70, 70, 72, 255)
        d.text((w / 2, 110), 'R.I.P.', font=paint2d._font(paint2d.FONT_SIGN, 70), fill=carve, anchor='mm')
        d.text((w / 2, 290), abbr, font=paint2d._fit(d, abbr, paint2d.FONT_SIGN, w * 0.84, 190), fill=carve, anchor='mm')
        d.text((w / 2, 440), said, font=paint2d._fit(d, said, paint2d.FONT_BOLD, w * 0.84, 54), fill=carve, anchor='mm')
        d.text((w / 2, 540), year, font=paint2d._font(paint2d.FONT_BOLD, 46), fill=carve, anchor='mm')
    return W._canvas('okstone', [abbr, said, year, 1], w, h, draw)


def kinderhook_img():
    """The campaign banner: OLD KINDERHOOK with the O and the K big and gilded."""
    w, h = 1400, 420

    def draw(im, d):
        d.rectangle([0, 0, w - 1, h - 1], fill=(246, 240, 222, 255))
        for k in range(3):  # red and blue stripes top and bottom
            c = ((190, 40, 36), (246, 240, 222), (40, 60, 120))[k]
            d.rectangle([0, k * 16, w, k * 16 + 16], fill=c + (255,))
            d.rectangle([0, h - (k + 1) * 16, w, h - k * 16], fill=c + (255,))
        big, small = paint2d._font(paint2d.FONT_SIGN, 250), paint2d._font(paint2d.FONT_SIGN, 150)
        parts = [('O', big, GOLD), ('LD ', small, (40, 60, 120)), ('K', big, GOLD), ('INDERHOOK', small, (40, 60, 120))]
        widths = [d.textlength(t, font=f) for t, f, _ in parts]
        x = (w - sum(widths)) / 2
        for (t, f, c), tw in zip(parts, widths):
            d.text((x, h * 0.56), t, font=f, fill=c + (255,), anchor='lm', stroke_width=8 if f is big else 0, stroke_fill=INK + (255,))
            x += tw
    return W._canvas('okkinder', [2], w, h, draw)


def rosette_img():
    """A blue prize rosette: two ribbon tails, a pleated ring and 1ST in the middle."""
    w, h = 500, 760

    def draw(im, d):
        blue, dark = (40, 90, 200, 255), (24, 50, 120, 255)
        d.polygon([(170, 380), (120, 740), (190, 690), (240, 740), (250, 380)], fill=blue, outline=dark)
        d.polygon([(250, 380), (260, 740), (310, 690), (380, 740), (330, 380)], fill=blue, outline=dark)
        for k in range(28):
            a = k * 2 * math.pi / 28
            x, y = 250 + 200 * math.cos(a), 250 + 200 * math.sin(a)
            d.ellipse([x - 46, y - 46, x + 46, y + 46], fill=blue if k % 2 else dark)
        d.ellipse([90, 90, 410, 410], fill=(250, 214, 80, 255), outline=dark, width=10)
        d.text((250, 254), '1ST', font=paint2d._font(paint2d.FONT_SIGN, 150), fill=dark, anchor='mm')
    return W._canvas('okrosette', [1], w, h, draw)


def spines_img(seed=1):
    """Shelves of bound newspaper volumes: five rows of dark cloth spines with gilt bands and year labels."""
    w, h = 1600, 1300

    def draw(im, d):
        rnd = random.Random(seed)
        d.rectangle([0, 0, w, h], fill=(60, 40, 28, 255))
        cols = ((110, 40, 36), (40, 60, 90), (50, 76, 50), (90, 70, 40), (70, 40, 60), (40, 36, 34))
        for r in range(5):
            y0, y1 = r * 260 + 20, r * 260 + 240
            x = 6
            while x < w - 6:
                bw = rnd.randrange(46, 84)
                c = rnd.choice(cols)
                top = y0 + rnd.randrange(0, 30)
                d.rectangle([x, top, x + bw - 4, y1], fill=c + (255,), outline=(24, 18, 14, 255), width=2)
                for gy in (top + 24, y1 - 30):
                    d.rectangle([x + 4, gy, x + bw - 8, gy + 6], fill=(206, 170, 80, 255))
                d.rectangle([x + 10, top + 70, x + bw - 14, top + 110], fill=(226, 214, 180, 255))
                x += bw
            d.rectangle([0, y1, w, y1 + 20], fill=(96, 64, 40, 255))
    return W._canvas('okspines', [seed, 1], w, h, draw)


def strike_board():
    """A chalkboard: ENOUGH SAID struck out in red, and under it N.S. = NUFF SED in yellow chalk."""
    w, h = 900, 640

    def draw(im, d):
        d.rectangle([0, 0, w, h], fill=(34, 50, 44, 255))
        chalk, yellow, red = (236, 234, 222, 255), (250, 220, 90, 255), (230, 80, 70, 255)
        d.text((w / 2, 190), 'ENOUGH SAID', font=paint2d._font(paint2d.FONT_SIGN, 120), fill=chalk, anchor='mm')
        d.line([(110, 230), (790, 150)], fill=red, width=16)
        d.text((w / 2, 420), 'N.S. = NUFF SED', font=paint2d._fit(d, 'N.S. = NUFF SED', paint2d.FONT_SIGN, w * 0.84, 130), fill=yellow, anchor='mm')
        d.rectangle([0, 0, w - 1, h - 1], outline=(120, 80, 50, 255), width=30)
    return W._canvas('okstrike', [1], w, h, draw)


# ------------------------------------------------------------------ props

def gilded(T, text, loc, h=2.0, depth=0.32, name='ok', yaw=0.0):
    """Big gilded block letters standing at loc (their base empty is returned with the letter list)."""
    L = W.letters3d(T, text, loc, h=h, depth=depth, color=GOLD, name=name, ol=0.02, yaw=yaw)
    gold = T.paint(name + 'gold', GOLD, rough=0.22, spec=0.85)
    for _, ob in L:
        ob.data.materials[0] = gold
    return L[0][1].parent, L


def bounce(T, base, t, s=1.0):
    T.key(base, 'scale', t - 0.01, (s, s, s))
    T.key(base, 'scale', t + 0.08, (s * 1.08, s * 1.08, s * 0.84))
    T.key(base, 'scale', t + 0.2, (s * 0.97, s * 0.97, s * 1.07))
    T.key(base, 'scale', t + 0.32, (s, s, s))


def bundles(T, spots, seed=1):
    rnd = random.Random(seed)
    for bx, by in spots:
        a = rnd.uniform(-0.4, 0.4)
        T.prop('bundle', T._box((0.44, 0.34, 0.3), off=(0, 0, 0.15)), (236, 226, 200), loc=(bx, by, 0), rot=(0, 0, a), ol=0.004, tex='stripes',
               color2=(210, 200, 176), scale=60)
        T.prop('twine', T._box((0.46, 0.02, 0.32), off=(0, 0, 0.15)), (170, 130, 80), loc=(bx, by, 0), rot=(0, 0, a), ol=0.0)


def newspaper_on(T, loc, yaw=0.0, path=None, w=0.62, h=0.8, name='page'):
    """A sheet lying flat (face up, its top toward +y)."""
    return T.picture(name, path or post_page(), w, h, loc=loc, rot=(math.radians(-90), 0, yaw), thick=0.002)


def post_office(T, S, seed=2, letters=True, press=True, desk=True, t_press=None, beat=None, line=True, clutter=True):
    """The Boston Morning Post shop, March 1839: brick walls, a plank floor, the masthead painted across the back wall,
    the giant gilded OK at the back (letters), the hand press on the right (press), the editor's desk on the left with
    today's page, a quill and ink (desk), fresh papers drying on a line overhead (line), bundles of papers, a type
    case, a window onto the snowy street, a calendar and a clock. beat = t: the OK bounces on the beat."""
    T.sky((150, 168, 200), (232, 236, 242), 0.9)
    T.sun(28, -60, 2.2, (255, 240, 226))
    K.room(8, 9, 3.4, wall=(160, 90, 70), floor=(110, 86, 64), floor_tex='wood', at=(0, -2.0, 0))  # back wall face y = 5.9
    W.restyle_room(mat=W.shared('postbrick', (164, 92, 70), rough=0.9, tex='brick', color2=(130, 70, 54), scale=5))
    W.soft_light(T, 5.9, 3.4, warm=(255, 222, 182), fill=1.0)
    T.picture('masthead', paint2d.sign('BOSTON MORNING POST', 1600, 300, bg=(30, 30, 34), fg=(240, 214, 150), border=(200, 160, 70)), 3.3, 0.62,
              loc=(-1.75, 5.86, 2.8), thick=0.02)
    K.window((-3.88, 1.0, 1.8), 1.6, 1.4, 'city', yaw=math.radians(90), seed=seed + 2, emit=1.1)
    # round 4: a real window in the back wall, under the masthead — Boston's snowy street outside, people and
    # sleighs going by, the town beyond (the hook and the loop frame look straight at it)
    W.real_window((-2.25, 5.9, 1.45), w=1.1, h=1.2, view='oldtown', snow=True, era='1830s', t=(S.t0 - 0.5, S.t1 + 0.5),
                  seed=seed + 2, gap=11.0)
    T.lamp((-3.3, 1.0, 1.9), 110, (236, 240, 255), 1.4, kind='AREA')
    K.wall_clock((1.75, 5.86, 2.75))
    K.calendar(CAL_AT, 'MARCH', '', year='1839')
    out = {}
    if letters:
        base, L = gilded(T, 'OK', OK_AT, h=OK_H)
        if beat is not None:
            bounce(T, base, beat)
        out['ok'] = base
        T.lamp((OK_AT[0], OK_AT[1] - 1.6, 2.9), 90, (255, 226, 170), 1.2, kind='AREA')
    if press:
        W.hand_press(T, PRESS_AT, t_press=t_press, page=post_page())
        T.prop('inkslab', T._box((0.5, 0.4, 0.04)), (30, 30, 34), loc=(PRESS_AT[0] - 1.05, PRESS_AT[1] + 0.1, 0.9), ol=0.003, rough=0.1)
        T.prop('inkstand', T._box((0.6, 0.5, 0.88), off=(0, 0, 0.44)), (110, 74, 44), loc=(PRESS_AT[0] - 1.05, PRESS_AT[1] + 0.1, 0), ol=0.004,
               tex='wood', scale=5)
    if desk:
        K.desk(DESK_AT, w=1.6, color=(104, 66, 40))
        dx, dy = DESK_AT[0], DESK_AT[1]
        for k in range(6 if clutter else 0):
            T.prop('deskpapers', T._box((0.34, 0.44, 0.008)), (238, 230, 208), loc=(dx - 0.5, dy + 0.2, DESK_Z + 0.004 + k * 0.008), rot=(0, 0, 0.12 * k - 0.3), ol=0.001)
        if clutter:
            T.prop('inkpot', T._cyl(0.045, 0.07, 14, r2=0.035, off=(0, 0, 0.035)), (30, 40, 80), loc=(dx + 0.55, dy + 0.3, DESK_Z), ol=0.003, rough=0.1)
            W.quill(T, (dx + 0.55, dy + 0.3, DESK_Z + 0.06), rot=(0.3, 0.25, 0))
            W.candle(T, (dx + 0.65, dy - 0.15, DESK_Z), light=10)
    if line:  # fresh papers drying on a line over the right side
        T.prop('dryline', T._cyl(0.006, 3.0, 6, axis='X'), (230, 220, 200), loc=(2.4, 1.0, 2.9), ol=0.0)
        rnd = random.Random(seed)
        x = 1.1
        while x < 3.7:
            T.picture('drying', fad_sheet(*rnd.choice(FAD)), 0.36, 0.48, loc=(x, 1.0, 2.62), rot=(0, 0, rnd.uniform(-0.1, 0.1)), thick=0.002)
            T.prop('peg', T._box((0.02, 0.02, 0.06)), (200, 170, 120), loc=(x, 1.0, 2.89), ol=0.001)
            x += rnd.uniform(0.45, 0.6)
    bundles(T, ((-3.3, 4.9), (-2.7, 5.3), (-3.4, 3.6), (2.0, 5.3), (3.3, 4.6), (3.4, 5.4), (-3.3, -0.4), (3.3, -0.2)), seed=seed)
    T.prop('typestand', T._box((0.6, 1.3, 1.1), off=(0, 0, 0.55)), (110, 74, 44), loc=(-3.55, 4.0, 0), ol=0.004, tex='wood', scale=5)
    T.prop('typecase', T._box((1.3, 0.6, 0.1), bevel=0.01), (120, 80, 50), loc=(-3.5, 4.0, 1.2), rot=(0.5, 0, math.pi / 2), ol=0.004, tex='checker',
           color2=(60, 40, 30), scale=30)
    for x, y in ((-0.4, 1.6), (1.6, 3.6)):
        K.pendant((x, y, 2.55), drop=0.85, color=(50, 64, 56), energy=45, ceiling=3.4)
    K.motes((-3.0, 3.0, 0.0, 5.0, 0.8, 2.8), n=40, seed=seed)
    return out


def editor(T, at=ED_AT, face=None, h=2.0, name='editor'):
    return T.Actor(name, EDITOR, at=at, h=h, face=face)


def type_galley(T, S, t_swap=None, tilt=24):
    """A wooden galley tray on a slanted stand on the desk with two lines of big wooden type: ALL / CORRECT; at t_swap
    the A lifts out and a gilded O drops in, then the C becomes a K: OLL KORRECT. Returns the tray centre."""
    cx, cy, z = DESK_AT[0] + 0.05, DESK_AT[1] - 0.02, DESK_Z
    a = math.radians(tilt)
    # the tray hinges on its front edge and leans back toward the reader, like a compositor's case
    root = T._link(bpy.data.objects.new('galley', None))
    root.location = (cx, cy - 0.36, z)
    root.rotation_euler = (a, 0, 0)
    wood = T.paint('galley', (150, 104, 60), rough=0.5, tex='wood', scale=6)
    T.prop('galleybase', T._box((1.05, 0.72, 0.03), off=(0, 0, 0.015)), (150, 104, 60), loc=(0, 0.36, 0), parent=root, ol=0.004, mat=wood)
    for sx, sy, w, d in ((0, 0.35, 1.05, 0.03), (0, -0.35, 1.05, 0.03), (-0.51, 0, 0.03, 0.72), (0.51, 0, 0.03, 0.72)):
        T.prop('galleyrim', T._box((w, d, 0.07), off=(0, 0, 0.035)), (130, 88, 50), loc=(sx, 0.36 + sy, 0), parent=root, ol=0.003, mat=wood)
    hb = 0.72 * math.sin(a)
    for sx in (-0.42, 0.42):  # the stand's back legs
        T.prop('galleyleg', T._box((0.05, 0.05, hb), off=(0, 0, hb / 2)), (110, 74, 42), loc=(cx + sx, cy - 0.36 + 0.68 * math.cos(a), z),
               ol=0.003, mat=wood)
    blockwood = T.paint('typeblock', (200, 160, 110), rough=0.55, tex='wood', scale=10)
    hh, body = 0.12, 0.09
    lines = {}
    for row, (text, y) in enumerate((('ALL', 0.08), ('CORRECT', -0.18))):
        L = W.letters3d(T, text, (0, 0, 0), h=hh, depth=0.02, color=INK, spacing=0.55, name=f'type{row}', ol=0.004)
        base = L[0][1].parent
        base.parent = root
        base.location = (0, 0.36 + y, 0.03 + body)
        base.rotation_euler = (math.radians(-90), 0, 0)  # face up, tops toward +y
        for ch, ob in L:
            xs = [v.co.x for v in ob.data.vertices] or [0]
            bw = max(xs) - min(xs) + hh * 0.42
            # the type body under the face (local +y is down once the base lies flat)
            T.prop('typebody', T._box((bw, body, hh * 1.3), off=(0, 0.01 + body / 2, hh * 0.5)), (200, 160, 110), parent=ob, ol=0.003, mat=blockwood)
        lines[row] = L
    if t_swap is not None:
        for (row, idx, new, t) in ((0, 0, 'O', t_swap), (1, 0, 'K', t_swap + 0.3)):
            ob = lines[row][idx][1]
            p0 = ob.location.copy()
            # lift the old letter out (local -y is up) and fling it away
            T.key(ob, 'location', t - 0.12, p0)
            T.key(ob, 'location', t + 0.05, (p0.x - 0.05, p0.y - 0.25, p0.z))
            T.key(ob, 'location', t + 0.3, (p0.x - 0.9, p0.y - 1.4, p0.z + 0.3))
            T.key(ob, 'rotation_euler', t + 0.05, (0, 0, 0))
            T.key(ob, 'rotation_euler', t + 0.3, (0.8, 1.6, 0.5))
            N = W.letters3d(T, new, (0, 0, 0), h=hh, depth=0.02, color=GOLD, name=f'new{row}', ol=0.004)
            nob = N[0][1]
            nob.parent = ob.parent
            nob.data.materials[0] = T.paint(f'newgold{row}', GOLD, rough=0.22, spec=0.85)
            xs = [v.co.x for v in nob.data.vertices] or [0]
            bw = max(xs) - min(xs) + hh * 0.42
            T.prop('typebody', T._box((bw, body, hh * 1.3), off=(0, 0.01 + body / 2, hh * 0.5)), (200, 160, 110), parent=nob, ol=0.003, mat=blockwood)
            T.key(nob, 'location', S.t0 - 0.1, (p0.x, p0.y - 2.0, p0.z), 'CONSTANT')
            T.key(nob, 'location', t + 0.12, (p0.x, p0.y - 2.0, p0.z))
            T.key(nob, 'location', t + 0.3, (p0.x, p0.y + 0.012, p0.z))
            T.key(nob, 'location', t + 0.38, (p0.x, p0.y - 0.04, p0.z))
            T.key(nob, 'location', t + 0.46, (p0.x, p0.y, p0.z))
    return (cx, cy - 0.36 + 0.36 * math.cos(a), z + 0.36 * math.sin(a) + 0.12)


def tombstone(T, loc, abbr, said, yaw=0.0, t_up=None, name='stone', year='1838'):
    """A small round-topped headstone; t_up: it pops up out of the ground at t_up."""
    root = T._link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    stone = W.shared('gravestone', (168, 168, 164), rough=0.85, tex='noise', color2=(140, 142, 136), scale=6)
    T.prop('slab', T._box((0.72, 0.16, 0.82), off=(0, 0, 0.41), bevel=0.02), (168, 168, 164), parent=root, ol=0.01, mat=stone)
    T.prop('arch', T._cyl(0.36, 0.16, 28, axis='Y', off=(0, 0, 0.82)), (168, 168, 164), parent=root, ol=0.01, mat=stone)
    T.picture('epitaph', stone_img(abbr, said, year), 0.6, 0.77, loc=(0, -0.085, 0.58), parent=root, thick=0.002)
    T.prop('gravedirt', T._ico(0.5, 2, 0.15, scale=(1.0, 1.4, 0.18), seed=len(abbr)), (90, 70, 50), loc=(0, -0.7, 0), parent=root, ol=0.006, rough=0.95)
    if t_up is not None:
        T.key(root, 'location', S_T0[0] - 0.1, (loc[0], loc[1], -1.4), 'CONSTANT')
        T.key(root, 'location', t_up - 0.02, (loc[0], loc[1], -1.4))
        T.key(root, 'location', t_up + 0.14, (loc[0], loc[1], 0.08))
        T.key(root, 'location', t_up + 0.24, (loc[0], loc[1], 0.0))
    return root


S_T0 = [0.0]  # the current shot's start (tombstone keys need it)


def graveyard(T, S, seed=6):
    """A little churchyard at dusk: rough grass, a dark iron fence, a bare tree, mist, the church far off."""
    S_T0[0] = S.t0
    W.day(T, evening=True, seed=seed)
    T.ground(300, (82, 104, 62), (62, 82, 48), tex='ground', scale=0.15, z=-0.02)
    K.hills(500, 50, 16, 0.012, (78, 96, 62), (56, 72, 48), seed=seed, center=(0, 30))
    W.far(T, seed, True, town_yaw=None, woods=90)
    # the village past the churchyard: steep roofs, the church, windows lighting up one by one in the dusk
    W.V.skyline(center=(0, 4), arc=(-55, 55), radius=(42, 120), era='village', seed=seed + 4, name='gytown', lamps=False)
    T.tufts('tufts', 1400, (-10, 10, -2, 14), color=(96, 120, 70), color2=(50, 70, 40), seed=seed)
    for x in (-6.0, 6.0):
        K.fence((x, 1.0, 0), (x, 14, 0), n=12, color=(40, 40, 44))
    K.fence((-6.0, 14, 0), (6.0, 14, 0), n=10, color=(40, 40, 44))
    bark = T.paint('deadbark', (70, 58, 50), rough=0.95, tex='noise', color2=(50, 42, 36), scale=8)
    T.prop('deadtrunk', T._cyl(0.22, 4.2, 10, r2=0.08, off=(0, 0, 2.1)), (70, 58, 50), loc=(-3.6, 9.0, 0), ol=0.012, mat=bark)
    rnd = random.Random(seed)
    for k in range(6):
        a, e = rnd.uniform(0, 2 * math.pi), rnd.uniform(0.5, 1.0)
        T.prop('deadlimb', T._cyl(0.07, 1.6, 8, r2=0.02, off=(0, 0, 0.8)), (70, 58, 50), loc=(-3.6, 9.0, 2.0 + k * 0.35),
               rot=(e * math.cos(a), e * math.sin(a), 0), ol=0.008, mat=bark)
    T.lamp((0, 3.0, 5.0), 160, (170, 180, 230), 4.0, kind='AREA')
    T.haze(6, 120, 0.7, (150, 140, 160))
    for x, y in ((-4.6, 11.5), (4.4, 12.2), (-2.2, 12.8), (1.8, 13.2), (5.2, 8.6), (-5.0, 7.2)):  # old weathered stones further back
        T.prop('oldstone', T._box((0.6, 0.15, 0.9), off=(0, 0, 0.45), bevel=0.03), (150, 150, 146), loc=(x, y, 0),
               rot=(rnd.uniform(-0.1, 0.1), 0, rnd.uniform(-0.2, 0.2)), ol=0.008, tex='noise', color2=(120, 124, 116), scale=6)


def rain(T, t0, t1, area, n=160, seed=3, z=(0.0, 6.0), period=0.42):
    """Rain: thin bright streaks falling through area (x0, x1, y0, y1) again and again."""
    rnd = random.Random(seed)
    m = T.flat('rain', (200, 214, 236), 0.8)
    for i in range(n):
        x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        ob = T.mesh('drop', T._box((0.008, 0.008, 0.34)), m, loc=(x, y, z[1]), smooth=False)
        t = t0 - rnd.uniform(0, period)
        while t < t1 + 0.1:
            T.key(ob, 'location', t, (x, y, z[1]), 'LINEAR')
            T.key(ob, 'location', t + period - 0.01, (x, y, z[0]), 'CONSTANT')
            t += period


def bubbles(T, spots, t0, step=0.16, name='bub', size=1.0):
    """Speech bubbles saying OK, popping in one after another at (x, y, z) spots (facing -y)."""
    words = ('OK', 'OK!', 'O.K.', 'okay', 'OK?', 'ok', 'OK', 'OK!')
    cols = ((63, 143, 216), (214, 40, 32), (42, 138, 58), (240, 160, 30), (130, 60, 170), (63, 143, 216), (214, 40, 32), (42, 138, 58))
    obs = []
    for i, p in enumerate(spots):
        s = size * (0.8 + 0.4 * ((i * 7) % 5) / 4)
        b = T.picture(f'{name}{i}', bubble_img(words[i % len(words)], cols[i % len(cols)]), 1.2 * s, 0.92 * s, loc=p,
                      rot=(0, (i % 3 - 1) * 0.15, 0), thick=0.004, alpha=True, emit=0.35)
        pop_in(T, b, t0 + i * step, dur=0.2)
        obs.append(b)
    return obs


def road(T, seed=4, evening=False):
    """A country road through upstate fields along x at y = 0: rail fences, maples, a farmhouse, the woods beyond."""
    W.day(T, evening=evening, seed=seed, backdrop='hills')
    K.hills(600, 60, 20, 0.012, (130, 150, 80), (90, 116, 56), center=(0, 20), seed=seed)
    T.ground(300, (128, 156, 72), (100, 130, 58), tex='ground', scale=0.15, z=-0.02)
    W.far(T, seed, evening, town_yaw=None, woods=140, foliage=W.AUTUMN)
    # farms dotted over the upstate fields and hills, a balloon and birds over the autumn woods
    W.village_round(T, (0, 10), 40, seed=seed, evening=evening, clear=lambda x, y: abs(y) < 22 and abs(x) < 46, woods=False)
    W.country_road(T, y=0.0, width=3.2, length=80, seed=seed)
    T.tufts('tufts', 1600, (-16, 16, -8, 14), seed=seed, keep=lambda x, y: abs(y) > 1.9)
    for y in (-2.3, 2.3):
        K.fence((-30, y, 0), (30, y, 0), n=40, color=(150, 120, 90))
    rnd = random.Random(seed)
    for k in range(9):
        K.tree((-16 + k * 4 + rnd.uniform(-1, 1), 5.5 + rnd.uniform(-1, 2), 0), s=rnd.uniform(1.0, 1.4),
               color=rnd.choice(((220, 110, 40), (240, 170, 50), (190, 60, 40), (110, 150, 70))), seed=seed + k)
    K.farmhouse((7.0, 14.0, 0), yaw=0.0, color=(246, 244, 236), roof=(90, 60, 50), seed=seed)


def run_banner(T, loc, text='VAN BUREN 1840', yaw=0.0):
    root = T._link(bpy.data.objects.new('runbanner', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for d in (-1.3, 1.3):
        T.prop('bpole', T._cyl(0.045, 2.7, 8, off=(0, 0, 1.35)), (110, 80, 50), loc=(d, 0, 0), parent=root, ol=0.003)
    T.picture('banner', paint2d.sign(text, 1300, 340, bg=(246, 240, 222), fg=(40, 60, 120), border=(190, 40, 36)), 2.6, 0.68,
              loc=(0, 0, 2.15), parent=root, thick=0.01)
    return root


# ------------------------------------------------------------------ shots

def s_hook(T, S):
    """OK is one of… — the Boston Morning Post, 1839: the editor with the handlebar mustache presents the giant gilded
    OK standing in his shop; it bounces as the word is said."""
    post_office(T, S, beat=0.08)
    e = editor(T)
    e.pose(S.t0, 'present').mood(S.t0, 'smug').react(0.08, 'pop')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT)  # round 4: the hero arc round the editor and his OK, from the loop frame
    cam.orbit(S.t0, S.t1, LOOP_AT, a1=math.degrees(math.atan2(LOOP_EYE[1] - LOOP_AT[1], LOOP_EYE[0] - LOOP_AT[0])) + 13.0, start=LOOP_EYE,
              radius1=5.0, height1=1.5)
    cam.focus(S.t0, (ED_AT[0], ED_AT[1], 1.7))


def s_most(T, S):
    """…the most used words on earth, — the whole planet turning in space; OK speech bubbles pop up all round it as the
    camera pulls back."""
    W.planet_earth(T, S.t0, S.t1, loc=(0, 8, 1.6), r=2.2, balls=0, seed=3)
    spots = [(-1.0, 5.4, 2.6), (1.1, 5.4, 0.7), (-2.9, 7.0, 0.4), (2.9, 7.0, 2.9), (0.3, 5.4, 4.3), (-2.6, 7.0, 3.6), (2.7, 7.0, -0.6),
             (-0.4, 5.4, -1.3), (3.4, 7.2, 1.4), (-3.5, 7.2, 1.9), (1.5, 6.4, 4.5), (-1.6, 6.4, -1.0)]
    bubbles(T, spots, S.t0 + 0.1, step=0.19)
    cam = T.Cam(lens=26, fstop=8)
    cam.key(S.t0, (0.0, 2.6, 1.8), (0.0, 8.0, 1.6)).key(S.t1, (0.4, -3.6, 2.4), (0.0, 8.0, 1.6))


def s_started(T, S):
    """…and it started as… — at his desk he dips the quill and writes, a sly grin under the mustache."""
    post_office(T, S)
    e = editor(T, at=(DESK_AT[0], DESK_AT[1] + 0.75, 0), face=1)
    e.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'mischief').react(at(S, 'started', S.t0 + 0.3), 'nod')
    cam = T.Cam(lens=30, fstop=2.2)
    cam.key(S.t0, (-1.45, -0.6, 1.8), (-2.3, 2.55, 1.5)).key(S.t1, (-1.8, 0.35, 1.75), (-2.3, 2.6, 1.55))
    cam.focus(S.t0, (-2.3, 2.6, 1.6))


def s_joke(T, S):
    """…a joke. — snap zoom: he throws his head back and roars with laughter, slapping the desk; sheets fly up."""
    post_office(T, S)
    tj = at(S, 'joke.', S.t0 + 0.1)
    e = editor(T, at=(DESK_AT[0], DESK_AT[1] + 0.75, 0), face=1)
    e.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'mischief').pose(tj, 'cheer').hold(tj, None).mood(tj, 'laugh').react(tj, 'shake')
    W.falling(T, tj, S.t1 + 0.4, (DESK_AT[0] - 0.7, DESK_AT[0] + 0.7, DESK_AT[1] - 0.4, DESK_AT[1] + 0.3), n=10, size=(0.2, 0.26), z0=2.4,
              z1=DESK_Z, seed=3, colors=((238, 230, 208),), name='sheet', spin=5)
    cam = T.Cam(lens=30, fstop=2.2)
    crash(cam, S, tj + 0.04, (-1.75, 0.1, 1.75), (-1.85, 0.3, 1.75), (-2.05, 0.6, 1.85), (-2.3, 2.6, 1.7), l0=30, l1=32, l2=38)
    cam.focus(S.t0, (-2.3, 2.6, 1.7))


def boston(T, S, flakes=True, carriage=False):
    W.snow_street(T, seed=4, length=36, carriage_t=(S.t0, S.t1 + 0.5) if carriage else None, flakes=(S.t0, S.t1) if flakes else None,
                  shops=('BOOKSELLER', 'PRINTER', 'HATTER', 'APOTHECARY', 'TAILOR', 'DRY GOODS', 'INN', 'BAKER'),
                  end_sign='BOSTON MORNING POST', sign_text='BOSTON\nMASS.', town='1830s')


def s_boston(T, S):
    """1830s, Boston. — a drone sinks over a snowy Boston street of brick shops; a sleigh comes toward us; the
    signpost reads BOSTON; the Morning Post's building closes the street."""
    boston(T, S, carriage=True)
    for i, (x, y, dy) in enumerate(((-1.6, 6.0, 1.8), (1.9, 11.0, -1.6), (-1.2, 15.0, 1.4))):
        a = T.Actor(f'walker{i}', FOLK(i * 3), at=(x, y, 0), h=1.95)
        a.walk(S.t0, S.t1 + 0.4, [(x, y), (x, y + dy)])
    cam = T.Cam(lens=22, fstop=8, dof=False)
    # round 4: a real drone flight — in high over the snowy roofs, banking down into the street
    cam.key(S.t0, (-7.0, -17.0, 19.0), (0, 30, 0.0))
    cam.fly(S.t0, S.t1, [(-7.0, -17.0, 19.0), (-1.0, -8.0, 9.5), (2.2, -3.6, 4.2), (2.3, -2.4, 2.4)],
            look=[(0, 30, 0.0), (0.6, 22, 1.0), (1.2, 10, 2.0), (2.4, 6.0, 1.9)])


def s_papers(T, S):
    """Newspapers have a trend. — worm's-eye on the snowy street: a newsboy waves the paper and shouts; behind him
    townsfolk read the same page and laugh."""
    boston(T, S)
    tt = at(S, 'trend.', S.t0 + 1.1)
    # pages loose in the wind: one tumbles across in front of the newsboy (the camera sits low at y = 1), one
    # drifts over the cobbles behind the crowd
    W.blowing_paper(T, S.t0, S.t1, (-2.8, 3.1, 0), (3.0, 2.5, 0), seed=3, period=3.2, head='BOSTON MORNING POST')
    W.blowing_paper(T, S.t0, S.t1, (-3.4, 9.5, 0), (3.2, 7.4, 0), seed=5, period=3.8, head='BOSTON MORNING POST', name='paper2')
    n = T.Actor('newsboy', NEWSBOY, at=(0.5, 3.6, 0), h=1.45, face=-1)
    n.pose(S.t0, 'present').hold(S.t0, 'paper').mood(S.t0, 'shout').react(tt, 'jump')
    for i, (x, y) in enumerate(((-1.4, 5.6), (1.8, 6.4), (-0.2, 7.6))):
        a = T.Actor(f'reader{i}', FOLK(i * 2 + 1), at=(x, y, 0), h=1.95, face=1 if x < 0 else -1)
        a.pose(S.t0, 'hold').hold(S.t0, 'paper').mood(S.t0, 'happy').mood(tt - 0.2 + i * 0.1, 'laugh').react(tt + i * 0.08, 'shake')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (1.3, 1.0, 0.55), (0.3, 4.6, 1.5)).key(S.t1, (1.0, 1.9, 0.6), (0.3, 4.6, 1.6))
    cam.focus(S.t0, (0.5, 3.6, 1.1))


def s_fad(T, S):
    """Joke abbreviations of… — a fast dolly along the drying line: O.W. "OLL WRIGHT", K.Y. "KNOW YUSE",
    N.S. "NUFF SED" hanging fresh off the press."""
    post_office(T, S, line=False)
    T.prop('fadline', T._cyl(0.006, 6.0, 6, axis='X'), (230, 220, 200), loc=(-0.4, 0.8, 2.32), ol=0.0)
    for i, (abbr, said) in enumerate(FAD):
        x = -1.6 + i * 1.2
        T.picture(f'fad{i}', fad_sheet(abbr, said), 0.62, 0.82, loc=(x, 0.8, 1.88), rot=(0, 0, (i - 1) * 0.06), thick=0.002)
        for dx in (-0.24, 0.24):
            T.prop('peg', T._box((0.025, 0.025, 0.07)), (200, 170, 120), loc=(x + dx, 0.8, 2.3), ol=0.001)
    cam = T.Cam(lens=24, fstop=2.4)
    cam.key(S.t0, (-2.0, -0.55, 1.85), (-1.6, 0.8, 1.85), kind='LINEAR').key(S.t1, (0.8, -0.55, 1.85), (0.9, 0.8, 1.85), kind='LINEAR')
    cam.focus(S.t0, (-1.6, 0.8, 1.85)).focus(S.t1, (0.9, 0.8, 1.85))


def s_misspell(T, S):
    """…misspelled words. — the chalkboard: ENOUGH SAID struck out in red, N.S. = NUFF SED underneath; the editor
    points at it, laughing; push in on "misspelled"."""
    post_office(T, S, letters=False)
    tm = at(S, 'misspelled', S.t0 + 0.1)
    T.picture('strike', strike_board(), 1.5, 1.07, loc=(0.6, 3.6, 1.55), thick=0.04, frame=(120, 80, 50))
    for x in (0.0, 1.2):
        T.prop('easel', T._box((0.06, 0.06, 2.3), off=(0, 0, 1.15)), (90, 60, 38), loc=(x, 3.66, 0), ol=0.006, tex='wood', scale=6)
    e = editor(T, at=(-0.55, 3.1, 0), face=1)
    e.pose(S.t0, 'pointBack').mood(S.t0, 'laugh').react(tm, 'shake')
    cam = T.Cam(lens=28, fstop=2.6)
    cam.key(S.t0, (-0.7, 0.0, 1.55), (0.25, 3.6, 1.55)).key(tm, (-0.45, 0.8, 1.55), (0.35, 3.6, 1.55))
    cam.key(tm + 0.2, (0.2, 1.1, 1.6), (0.6, 3.6, 1.55), lens=28).key(S.t1, (0.25, 1.25, 1.6), (0.6, 3.6, 1.55), lens=28)
    cam.focus(S.t0, (0.3, 3.5, 1.55))


def s_1839(T, S):
    """On March 23rd, 1839, — the wall calendar: the 22nd tears away to the 23rd; crash zoom on 1839."""
    post_office(T, S)
    tt = at(S, '23rd,', S.t0 + 0.55)
    x, y, z = CAL_AT
    hide_cal = [o for o in bpy.data.objects if o.name.startswith('calendar')]
    for o in hide_cal:
        hide(o)
    pg = dict(bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign')
    T.picture('calnew', paint2d.sign('23', 600, 760, sub='MARCH 1839', **pg), 0.6, 0.76, loc=(x, y, z), thick=0.01, frame=(200, 40, 35))
    p = T.picture('calold', paint2d.sign('22', 600, 760, sub='MARCH 1839', **pg), 0.6, 0.76, loc=(x, y - 0.03, z), thick=0.01)
    T.key(p, 'location', tt - 0.05, (x, y - 0.03, z))
    T.key(p, 'location', tt + 0.4, (x - 0.7, y - 0.8, z - 1.0))
    T.key(p, 'rotation_euler', tt - 0.05, (0, 0, 0))
    T.key(p, 'rotation_euler', tt + 0.4, (0.9, 0.6, 1.4))
    ty = at(S, '1839,', S.t0 + 1.35)
    cam = T.Cam(lens=28, fstop=2.2)
    crash(cam, S, ty + 0.05, (x - 0.5, y - 3.0, z - 0.1), (x - 0.35, y - 2.4, z), (x - 0.12, y - 1.45, z), (x, y - 0.03, z), l0=26, l1=30, l2=48)
    cam.focus(S.t0, (x, y, z))


def s_press(T, S):
    """…the Boston Morning Post prints… — low and close on the hand press: the printer hauls the lever, the platen
    slams down; the editor watches, fists up."""
    tp = at(S, 'prints', S.t0 + 1.2)
    post_office(T, S, t_press=tp)
    p = T.Actor('printer', PRINTER, at=(PRESS_AT[0] + 1.25, PRESS_AT[1] - 0.2, 0), face=-1, h=1.95)
    p.pose(S.t0, 'hold').mood(S.t0, 'determined').react(tp, 'lean')
    e = editor(T, at=(PRESS_AT[0] - 1.05, PRESS_AT[1] + 0.15, 0), face=1)
    e.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(tp, 'fist').react(tp, 'fist').mood(tp, 'happy')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (2.3, -0.3, 0.75), (PRESS_AT[0] + 0.1, PRESS_AT[1], 1.35)).key(S.t1, (2.25, 0.1, 0.85), (PRESS_AT[0] + 0.1, PRESS_AT[1], 1.3))
    cam.shake(0.007, 2.0)
    cam.focus(S.t0, (PRESS_AT[0], PRESS_AT[1] - 0.3, 1.2))


def s_page(T, S):
    """OK, — macro over the fresh page on the editor's desk: a red ink ring snaps round "o.k."."""
    post_office(T, S)
    px, py = DESK_AT[0] + 0.12, DESK_AT[1] - 0.08
    newspaper_on(T, (px, py, DESK_Z + 0.012), yaw=0.04, name='freshpage')
    ry = py + POST_OK_DY * 0.8
    ring = T.picture('inkring', ring_img(), 0.3, 0.17, loc=(px - 0.0, ry, DESK_Z + 0.016), rot=(math.radians(-90), 0, 0.06), thick=0.001, alpha=True)
    pop_in(T, ring, at(S, 'OK,', S.t0 + 0.05) + 0.1, dur=0.18)
    cam = T.Cam(lens=34, fstop=2.0)
    cam.key(S.t0, (px, py - 0.72, DESK_Z + 0.75), (px, py + 0.02, DESK_Z)).key(S.t1, (px + 0.02, py - 0.48, DESK_Z + 0.5), (px, ry, DESK_Z))
    cam.focus(S.t0, (px, ry, DESK_Z))


def s_short(T, S):
    """…short for All Correct, spelled wrong on purpose. — big wooden type in a galley on the desk: ALL / CORRECT;
    on "spelled wrong" the A pops out and a gilded O drops in, then the C becomes a K — OLL KORRECT; the editor
    grins down at it."""
    post_office(T, S, clutter=False)
    ts = at(S, 'spelled', S.t0 + 2.6)
    g = type_galley(T, S, t_swap=ts)
    e = editor(T, at=(DESK_AT[0], DESK_AT[1] + 0.85, 0), face=1)
    e.pose(S.t0, 'hips').mood(S.t0, 'smug').look(S.t0, 0.0).pose(ts, 'cheer').mood(ts + 0.1, 'laugh').react(ts + 0.35, 'shake')
    cam = T.Cam(lens=30, fstop=2.8)
    el = math.radians(32)
    def eye(d, dx=0.0):
        return (g[0] + dx, g[1] - d * math.cos(el), g[2] + d * math.sin(el))
    cam.key(S.t0, eye(1.25, -0.2), (g[0] - 0.2, g[1] + 0.05, g[2]))
    cam.key(at(S, 'Correct,', S.t0 + 1.2), eye(1.75), (g[0], g[1] + 0.02, g[2] + 0.06), lens=26)
    cam.key(ts + 0.5, eye(1.72), (g[0], g[1] + 0.02, g[2] + 0.06), lens=26)
    cam.key(S.t1, eye(1.55), (g[0], g[1] + 0.02, g[2] + 0.08), lens=26)
    cam.focus(S.t0, g)


def s_purpose(T, S):
    """…on purpose. — close on the editor in front of his giant OK: a wink, a knowing nod; snap zoom on "purpose"."""
    post_office(T, S)
    tp = at(S, 'purpose.', S.t0 + 0.1)
    e = editor(T)
    e.pose(S.t0, 'point').mood(S.t0, 'mischief').react(tp, 'nod')
    cam = T.Cam(lens=34, fstop=2.0)
    cam.key(S.t0, (-0.95, 0.4, 1.75), (ED_AT[0], ED_AT[1], 1.72)).key(tp, (-0.92, 0.7, 1.75), (ED_AT[0], ED_AT[1], 1.72))
    cam.key(tp + 0.16, (-0.88, 1.55, 1.78), (ED_AT[0], ED_AT[1], 1.74), lens=44).key(S.t1, (-0.88, 1.6, 1.78), (ED_AT[0], ED_AT[1], 1.74), lens=46)
    cam.focus(S.t0, (ED_AT[0], ED_AT[1], 1.75))


def s_died(T, S):
    """Most of these jokes died fast. — a churchyard at dusk: headstones for O.W., K.Y., N.S., N.G., G.T.T. and
    O.F.M. pop up out of the ground one after another as the camera slides past."""
    graveyard(T, S)
    rnd = random.Random(2)
    spots = ((-1.7, 3.2), (0.0, 3.4), (1.7, 3.2), (-2.6, 5.6), (-0.8, 6.0), (1.0, 6.0))
    tdie = at(S, 'jokes', S.t0 + 0.6)
    for i, ((x, y), (abbr, said)) in enumerate(zip(spots, GRAVES)):
        tombstone(T, (x, y, 0), abbr, said, yaw=rnd.uniform(-0.15, 0.15), t_up=tdie + i * 0.14, name=f'stone{i}')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (-2.4, -0.8, 1.05), (-1.2, 4.0, 0.8)).key(S.t1, (1.6, -0.6, 1.2), (0.6, 4.2, 0.8))


def s_didnt(T, S):
    """OK didn't. — a fresh mound with a little stake marked O.K.; on "didn't" the gilded OK bursts up out of the
    grave, clods of earth flying."""
    graveyard(T, S)
    rnd = random.Random(3)
    for i, ((x, y), (abbr, said)) in enumerate(zip(((-2.4, 4.6), (2.4, 4.6), (-3.2, 6.8), (3.0, 7.0)), GRAVES)):
        tombstone(T, (x, y, 0), abbr, said, yaw=rnd.uniform(-0.2, 0.2), name=f'stone{i}')
    tb = at(S, "didn't.", S.t0 + 0.5) + 0.05
    mound = T.prop('mound', T._ico(1.0, 2, 0.18, scale=(1.4, 0.9, 0.3), seed=4), (96, 74, 52), loc=(0, 4.0, 0), ol=0.008, rough=0.95)
    T.key(mound, 'scale', tb - 0.01, (1, 1, 1))
    T.key(mound, 'scale', tb + 0.1, (1.25, 1.25, 0.5))
    stake = T._link(bpy.data.objects.new('stake', None))
    stake.location = (0.9, 3.4, 0)
    T.prop('stakepost', T._box((0.06, 0.06, 0.9), off=(0, 0, 0.45)), (120, 90, 60), parent=stake, ol=0.004, tex='wood', scale=6)
    T.picture('stakesign', paint2d.sign('O.K.', 500, 300, bg=(200, 170, 120), fg=(40, 30, 25), border=(90, 55, 30)), 0.42, 0.25,
              loc=(0, -0.04, 0.78), parent=stake, thick=0.02)
    T.key(stake, 'location', tb, (0.9, 3.4, 0))
    T.key(stake, 'location', tb + 0.5, (3.0, 2.6, 1.4))
    T.key(stake, 'rotation_euler', tb, (0, 0, 0))
    T.key(stake, 'rotation_euler', tb + 0.5, (1.2, 2.2, 0.6))
    base, _ = gilded(T, 'OK', (0, 4.0, -2.0), h=1.5, name='risen')
    T.key(base, 'location', tb - 0.01, (0, 4.0, -2.0))
    T.key(base, 'location', tb + 0.18, (0, 4.0, 0.35))
    T.key(base, 'location', tb + 0.32, (0, 4.0, -0.04))
    T.key(base, 'location', tb + 0.42, (0, 4.0, 0.0))
    T.lamp((0, 2.2, 2.8), 0, (255, 220, 150), 1.5, kind='AREA')
    glow = T.lamp((0, 2.4, 2.6), 0, (255, 214, 140), 1.2, kind='AREA')
    T.key(glow.data, 'energy', tb - 0.01, 0.0, 'CONSTANT')
    T.key(glow.data, 'energy', tb + 0.1, 220.0)
    for k in range(14):  # clods of earth
        a = k * 2 * math.pi / 14 + rnd.uniform(-0.2, 0.2)
        c = T.prop('clod', T._ico(rnd.uniform(0.06, 0.12), 1, 0.3, seed=k), (90, 68, 48), loc=(0, 4.0, 0.1), ol=0.004, rough=0.95)
        T.key(c, 'scale', tb - 0.01, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(c, 'scale', tb, (1, 1, 1))
        r = rnd.uniform(1.2, 2.4)
        T.key(c, 'location', tb, (0, 4.0, 0.1))
        T.key(c, 'location', tb + 0.3, (r * 0.6 * math.cos(a), 4.0 + r * 0.6 * math.sin(a), rnd.uniform(1.4, 2.4)))
        T.key(c, 'location', tb + 0.7, (r * math.cos(a), 4.0 + r * math.sin(a), 0.05))
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (0.35, 0.3, 0.55), (0.0, 4.0, 0.55)).key(tb, (0.3, 0.7, 0.55), (0.0, 4.0, 0.6))
    cam.key(tb + 0.3, (0.25, 0.6, 0.5), (0.0, 4.0, 1.0)).key(S.t1, (0.25, 0.9, 0.52), (0.0, 4.0, 1.05))
    cam.shake(0.006, 2.2)
    cam.focus(S.t0, (0, 4.0, 0.7))


def s_1840(T, S):
    """In 1840, President Martin… — the president's office: the calendar reads 1840; the camera swings to the white-
    haired president behind his desk, who gives a big wave."""
    W.presidents_office(T, seed=5, name='VAN BUREN', year='1840', month='NOV', basket=0, letter=False, flag=True)
    v = T.Actor('van', VAN, at=(0.0, 3.45, 0), face=-1, h=2.0)
    tw = at(S, 'President', S.t0 + 1.5)
    v.pose(S.t0, 'present').mood(S.t0, 'proud').pose(tw, 'wave').mood(tw, 'happy').react(tw, 'pop')
    cam = T.Cam(lens=28, fstop=2.6)
    cam.key(S.t0, (-2.3, 3.6, 1.85), (-3.6, 5.88, 1.9)).key(tw - 0.4, (-0.9, 0.4, 1.7), (-0.4, 3.4, 1.7))
    cam.key(S.t1, (-0.4, 0.75, 1.7), (0.0, 3.45, 1.75))
    cam.focus(S.t0, (-3.6, 5.88, 1.9)).focus(tw - 0.4, (0, 3.45, 1.75))


def s_runs(T, S):
    """Van Buren runs for re-election. — literally: he sprints down a country road past his VAN BUREN 1840 banner,
    coat-tails flying; the camera tracks alongside."""
    road(T)
    run_banner(T, (2.0, 2.9, 0))
    tr = at(S, 'runs', S.t0 + 0.4)
    v = T.Actor('van', VAN, at=(-4.6, 0.0, 0), h=2.0, face=1)
    v.pose(S.t0, 'idle').mood(S.t0, 'surprised').react(S.t0 + 0.1, 'shock').pose(tr, 'march').mood(tr, 'determined').react(tr, 'speed').walk(tr, S.t1 + 0.3, [(-4.6, 0.0), (4.4, 0.2)])
    # track with him: the camera keeps pace just inside the near fence, looking a step ahead of him
    x1 = -4.6 + 9.0 * (S.t1 - tr) / (S.t1 + 0.3 - tr)
    cam = T.Cam(lens=18, fstop=2.8)
    cam.key(S.t0, (-4.9, -2.15, 1.15), (-4.4, 0.3, 1.1)).key(tr, (-4.9, -2.15, 1.15), (-4.4, 0.3, 1.1), kind='LINEAR')
    cam.key(S.t1, (x1 - 0.3, -2.15, 1.2), (x1 + 0.2, 0.3, 1.15), kind='LINEAR')
    cam.focus(S.t0, (-4.6, 0.0, 1.2)).focus(S.t1, (3.6, 0.2, 1.2))


def s_nick(T, S):
    """His nickname? — he skids to a stop, turns to us and shrugs; snap zoom."""
    road(T)
    run_banner(T, (2.0, 2.9, 0))
    v = T.Actor('van', VAN, at=(3.6, 0.2, 0), h=2.0, face=-1)
    v.pose(S.t0, 'shrug').mood(S.t0, 'confused').react(S.t0 + 0.1, 'pop')
    cam = T.Cam(lens=28, fstop=2.2)
    crash(cam, S, S.t0 + 0.25, (2.75, -2.05, 1.45), (2.85, -1.95, 1.5), (3.35, -1.4, 1.65), (3.6, 0.2, 1.6), l0=22, l1=24, l2=28)
    cam.focus(S.t0, (3.6, 0.2, 1.7))


def s_old(T, S):
    """Old Kinderhook, — worm's-eye: a campaign banner unrolls over him: OLD KINDERHOOK, the O and the K in gold; he
    puffs up proudly beneath it."""
    road(T)
    tb = at(S, 'Old', S.t0 + 0.1)
    for d in (-1.75, 1.75):
        T.prop('bpole', T._cyl(0.06, 4.0, 8, off=(0, 0, 2.0)), (110, 80, 50), loc=(d, 2.4, 0), ol=0.004)
    T.prop('bbar', T._cyl(0.04, 3.6, 8, axis='X'), (110, 80, 50), loc=(0, 2.4, 3.85), ol=0.003)
    roll = T._link(bpy.data.objects.new('unroll', None))
    roll.location = (0, 2.36, 3.85)
    T.picture('kinder', kinderhook_img(), 3.3, 0.99, loc=(0, 0, -0.5), parent=roll, thick=0.01)
    T.key(roll, 'scale', tb - 0.01, (1, 1, 0.02), 'CONSTANT')
    T.key(roll, 'scale', tb + 0.25, (1, 1, 1.06))
    T.key(roll, 'scale', tb + 0.4, (1, 1, 1))
    v = T.Actor('van', VAN, at=(0.2, 2.0, 0), h=2.0, face=-1)
    v.pose(S.t0, 'hips').mood(S.t0, 'proud').react(tb + 0.3, 'jump').pose(tb + 0.3, 'present').mood(tb + 0.3, 'happy')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (0.5, -1.6, 0.55), (0.1, 2.4, 2.4)).key(S.t1, (0.4, -1.1, 0.6), (0.1, 2.4, 2.5))
    cam.focus(S.t0, (0.2, 2.0, 1.6))


def s_home(T, S):
    """…after his hometown in New York. — a New England village street in autumn; he walks up to the signpost
    KINDERHOOK, N.Y. and points to it; the crane comes down to the sign."""
    W.village(T, seed=3, length=30, school=True)
    K.signpost((-2.9, 3.2, 0), 'KINDERHOOK\nNEW YORK', yaw=0.35, color=(110, 60, 40))
    v = T.Actor('van', VAN, at=(-0.6, 6.4, 0), h=2.0, face=-1)
    tp = at(S, 'New', S.t0 + 1.2)
    v.pose(S.t0, 'wave').mood(S.t0, 'happy').walk(S.t0, tp - 0.2, [(-0.6, 6.4), (-1.6, 4.2)]).pose(tp - 0.2, 'point').mood(tp, 'proud')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (1.8, -3.6, 6.0), (-1.0, 6.0, 1.2)).key(S.t1, (0.4, -0.8, 1.6), (-2.2, 3.6, 2.0))
    cam.focus(S.t0, (-1.0, 5.0, 1.4)).focus(S.t1, (-2.6, 3.4, 2.1))


def s_clubs(T, S):
    """His fans form OK Clubs. — a parade comes up the village street under O.K. CLUB banners, flags waving, two
    marchers carrying a big O.K. banner; on "Clubs" they all jump and cheer."""
    W.village(T, seed=8, length=34, banners={(-1, 8.0): 'O.K. CLUB', (1, 10.5): 'O.K. CLUB'})
    tc = at(S, 'Clubs.', S.t0 + 1.8)
    y0, y1 = 13.0, 9.6
    rows = ((-1.1, 0.0), (1.1, 0.0), (-1.6, 1.3), (0.0, 1.4), (1.6, 1.3), (-0.9, 2.6), (0.9, 2.6), (0.1, 3.6))
    for i, (x, dy) in enumerate(rows):
        a = T.Actor(f'fan{i}', FOLK(i), at=(x, y0 + dy, 0), h=1.95 - (i % 3) * 0.12, face=1 if x < 0 else -1)
        a.pose(S.t0, 'march').hold(S.t0, 'flag' if i >= 2 else None).mood(S.t0, 'happy')
        a.walk(S.t0, tc, [(x, y0 + dy), (x, y1 + dy)])
        a.pose(tc, 'cheer').mood(tc, 'laugh').react(tc + i * 0.04, 'jump')
    carried = T._link(bpy.data.objects.new('carried', None))
    carried.location = (0, y0 + 0.05, 0)
    for d in (-1.1, 1.1):
        T.prop('cpole', T._cyl(0.035, 3.05, 8, off=(0, 0, 1.525)), (110, 80, 50), loc=(d, 0, 0), parent=carried, ol=0.003)
    T.picture('okbanner', paint2d.sign('O.K.', 1200, 420, bg=(246, 240, 222), fg=(190, 40, 36), border=(40, 60, 120)), 2.1, 0.74,
              loc=(0, -0.03, 2.62), parent=carried, thick=0.01)
    T.key(carried, 'location', S.t0, (0, y0 + 0.05, 0))
    T.key(carried, 'location', tc, (0, y1 + 0.05, 0))
    T.key(carried, 'location', tc + 0.15, (0, y1 + 0.05, 0.25))
    T.key(carried, 'location', tc + 0.35, (0, y1 + 0.05, 0))
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (0.6, 5.6, 0.75), (0.0, 12.0, 1.8)).key(tc, (0.5, 5.2, 0.8), (0.0, 11.0, 1.9))
    cam.key(tc + 0.15, (0.4, 6.2, 0.9), (0.0, 10.6, 2.0), lens=26).key(S.t1, (0.35, 6.3, 0.95), (0.0, 10.6, 2.05), lens=27)
    cam.focus(S.t0, (0, 11.5, 1.6)).focus(tc, (0, 10.0, 1.6))


def s_loses(T, S):
    """Van Buren loses, — the same street at dusk in the rain: he stands alone with his face in his hand, his soaked
    OLD KINDERHOOK banner sagging off its pole."""
    W.village(T, seed=8, length=34, evening=True)
    T.wet('dirtroad', amount=0.8, scale=0.45)  # round 4: the rain has pooled in the ruts — the dusk sky and lamps shine in the puddles
    tl = at(S, 'loses,', S.t0 + 0.5)
    v = T.Actor('van', VAN, at=(0.2, 7.0, 0), face=-1, h=2.0)
    v.pose(S.t0, 'idle').mood(S.t0, 'worried').pose(tl, 'facepalm').mood(tl, 'sad').react(tl, 'flinch').react(S.t0 + 0.2, 'sweat')
    T.prop('spole', T._cyl(0.05, 3.2, 8, off=(0, 0, 1.6)), (110, 80, 50), loc=(-1.6, 8.0, 0), rot=(0, 0.12, 0), ol=0.004)
    T.picture('sagbanner', kinderhook_img(), 2.2, 0.66, loc=(-0.65, 7.98, 2.35), rot=(0, 0.42, 0.1), thick=0.01)
    rain(T, S.t0, S.t1, (-3.0, 3.0, 2.0, 11.0), n=170)
    T.lamp((0.2, 5.0, 4.0), 60, (170, 190, 230), 3.0, kind='AREA')
    cam = T.Cam(lens=26, fstop=2.4)
    crash(cam, S, tl + 0.05, (0.6, 2.0, 1.4), (0.55, 2.6, 1.45), (0.35, 4.6, 1.65), (0.2, 7.0, 1.7), l0=26, l1=28, l2=40)
    cam.focus(S.t0, (0.2, 7.0, 1.7))


def s_wins(T, S):
    """…but the word wins. — the white government steps: the gilded OK stands on the porch wearing a blue 1ST
    rosette; the crowd below cheers, confetti falls."""
    W.portico(T, seed=2)
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] in ('podium', 'podbunting'):
            hide(o)
    tw = at(S, 'wins.', S.t0 + 0.8)
    base, _ = gilded(T, 'OK', (0, 8.0, 1.6), h=1.8, name='winner')
    bounce(T, base, tw)
    T.picture('rosette', rosette_img(), 0.62, 0.94, loc=(-0.6, 7.78, 2.55), thick=0.01, alpha=True)
    T.lamp((0, 5.6, 4.6), 260, (255, 236, 200), 2.0, kind='AREA')
    for i, (x, y) in enumerate(((-1.5, 4.3), (1.6, 4.5), (-2.6, 4.9), (2.7, 5.0), (-0.9, 5.2), (0.95, 5.25), (-3.6, 5.3), (3.7, 5.3))):
        a = T.Actor(f'crowd{i}', FOLK(i), at=(x, y, 0), face=1 if x < 0 else -1, h=1.9 - (i % 3) * 0.15)
        a.pose(S.t0, 'cheer' if i % 2 else 'wave').mood(S.t0, 'happy').pose(tw + i * 0.03, 'cheer').mood(tw, 'laugh').react(tw + i * 0.05, 'jump')
    W.falling(T, S.t0 - 0.3, S.t1 + 0.5, (-3.2, 3.2, 4.0, 8.0), n=70, size=(0.05, 0.08), z0=5.5, z1=0.0, seed=4,
              colors=((214, 40, 32), (63, 143, 216), (240, 186, 50), (250, 250, 246)), name='confetti', spin=8)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.5, 0.2, 1.7), (0.0, 8.0, 2.3)).key(S.t1, (0.3, 1.6, 1.8), (0.0, 8.0, 2.4), lens=26)
    cam.focus(S.t0, (0, 8.0, 2.4))


def s_1960s(T, S):
    """In the 1960s, a language researcher… — a 1960s office: the wall calendar reads 1963; the camera swings down to
    a grey-haired researcher behind a desk heaped with old bound newspapers, peering at one page."""
    W.office(T, calendar=('', '1963'), seed=4)
    rnd = random.Random(5)
    for k, (x, n) in enumerate(((-0.95, 6), (0.9, 4), (1.15, 5))):
        for j in range(n):
            T.prop('volume', T._box((0.36, 0.48, 0.07)), rnd.choice(((110, 40, 36), (40, 60, 90), (50, 76, 50))), loc=(x, 1.75, 1.05 + 0.035 + j * 0.072),
                   rot=(0, 0, rnd.uniform(-0.12, 0.12)), ol=0.003, rough=0.6)
    tr = at(S, 'researcher', S.t0 + 2.0)
    r = T.Actor('read', READ, at=(0.0, 2.35, 0), face=-1, h=1.95)
    r.pose(S.t0, 'hold').hold(S.t0, 'paper').mood(S.t0, 'think').react(tr, 'nod').mood(tr, 'wow')
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (1.5, 4.6, 2.0), (2.2, 6.84, 2.1)).key(S.t0 + 1.0, (0.9, -0.2, 1.75), (0.0, 2.35, 1.6))
    cam.key(S.t1, (0.5, 0.35, 1.7), (0.0, 2.35, 1.65))
    cam.focus(S.t0, (2.2, 6.84, 2.1)).focus(S.t0 + 1.0, (0, 2.3, 1.6))


def s_traced(T, S):
    """…traced it back to that one newspaper joke. — a rush down an endless archive aisle under hanging year signs
    1960… 1900… 1850… 1840, all the way to a lectern where one 1839 page glows; the red ring snaps round o.k."""
    T.sky((40, 40, 50), (70, 60, 60), 0.2)
    L = 40
    K.room(6, L, 4.2, wall=(70, 50, 36), floor=(120, 86, 56), floor_tex='wood', at=(0, -3, 0))  # back wall face y = L - 4.1
    for sx in (-1, 1):
        y = -2.0
        k = 0
        while y < L - 6:
            T.prop('shelfcase', T._box((0.5, 4.0, 3.4), off=(0, 0, 1.7)), (70, 46, 30), loc=(sx * 2.6, y + 2.0, 0), ol=0.006, tex='wood', scale=5)
            T.picture('spines', spines_img(seed=k * 2 + (sx > 0)), 4.0, 3.25, loc=(sx * 2.34, y + 2.0, 1.72), rot=(0, 0, math.radians(-90 * sx)),
                      thick=0.004)
            y += 4.0
            k += 1
    for i, yr in enumerate(('1960', '1940', '1920', '1900', '1880', '1860', '1850', '1840')):
        yy = 2.0 + i * 3.8
        T.picture('yearsign', paint2d.sign(yr, 700, 300, bg=(30, 30, 34), fg=(240, 214, 150), border=(200, 160, 70)), 1.0, 0.43,
                  loc=(0, yy, 3.3), thick=0.02)
        T.prop('signchain', T._cyl(0.006, 0.7, 6, off=(0, 0, 0.35)), (60, 60, 64), loc=(0, yy, 3.5), ol=0.0)
        T.lamp((0, yy, 3.9), 60, (255, 214, 160), 0.6)
    ly = L - 6.0  # the lectern
    T.prop('lectern', T._box((0.7, 0.5, 1.1), off=(0, 0, 0.55)), (90, 60, 38), loc=(0, ly, 0), ol=0.006, tex='wood', scale=5)
    T.prop('lectop', T._box((0.85, 0.7, 0.05)), (100, 66, 42), loc=(0, ly, 1.12), rot=(math.radians(18), 0, 0), ol=0.005, tex='wood', scale=5)
    page = T.picture('lecpage', post_page(), 0.62, 0.8, loc=(0, ly, 1.16), rot=(math.radians(-90 + 18), 0, 0), thick=0.002, emit=0.4)
    ring = T.picture('lecring', ring_img(), 0.3, 0.17, loc=(0, ly + POST_OK_DY * 0.8 * math.cos(math.radians(18)), 1.16 + 0.004 + POST_OK_DY * 0.8 * math.sin(math.radians(18))),
                     rot=(math.radians(-90 + 18), 0, 0.05), thick=0.001, alpha=True)
    tj = at(S, 'joke.', S.t0 + 2.2)
    pop_in(T, ring, tj, dur=0.18)
    T.lamp((0, ly - 0.3, 2.4), 90, (255, 230, 180), 0.4)
    tn = at(S, 'newspaper', S.t0 + 1.6)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (0.0, -1.5, 1.9), (0.0, 12.0, 1.9), kind='LINEAR').key(tn - 0.3, (0.0, ly - 3.4, 1.85), (0.0, ly, 1.4))
    cam.key(tn + 0.1, (0.0, ly - 1.05, 1.75), (0.0, ly, 1.15), lens=30).key(S.t1, (0.0, ly - 0.8, 1.65), (0.0, ly + POST_OK_DY * 0.8, 1.15), lens=34)
    cam.focus(S.t0, (0, 8, 2.5)).focus(tn, (0, ly, 1.2))
    return page


def s_silly(T, S):
    """A silly spelling joke… — back in 1839: the editor and his printer double over laughing in front of the giant
    OK, which rocks along with them; handheld and tilted."""
    post_office(T, S)
    e = editor(T, at=(-0.55, 2.9, 0), face=1)
    e.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(S.t0 + 0.2, 'shake').react(at(S, 'joke', S.t0 + 1.0), 'jump')
    p = T.Actor('printer', PRINTER, at=(0.75, 3.1, 0), face=-1, h=1.95)
    p.pose(S.t0, 'facepalm').mood(S.t0, 'laugh').react(S.t0 + 0.4, 'shake').pose(S.t0 + 1.2, 'cheer')
    base = [o for o in bpy.data.objects if o.name.startswith('oks') and o.type == 'EMPTY']
    if base:
        b = base[0]
        t = S.t0
        k = 0
        while t < S.t1 + 0.3:
            T.key(b, 'rotation_euler', t, (0, 0.07 * (1 if k % 2 else -1), 0))
            t += 0.24
            k += 1
    cam = T.Cam(lens=26, fstop=2.6)
    cam.key(S.t0, (-0.3, -0.6, 1.3), (0.05, 3.6, 1.6), roll=-7).key(S.t1, (-0.2, 0.4, 1.35), (0.0, 3.6, 1.65), roll=6)
    cam.shake(0.01, 1.6)
    cam.focus(S.t0, (0, 3.1, 1.6))


def s_world(T, S):
    """…that the whole world now says. — the planet again, from above its shoulder: bubbles of OK pop up everywhere;
    on "says" a huge OK! bubble bursts right in front of the lens."""
    W.planet_earth(T, S.t0 - 3, S.t1, loc=(0, 8, 1.6), r=2.2, balls=0, seed=5)
    rnd = random.Random(9)
    spots = []
    for k in range(18):
        a = k * 2 * math.pi / 18 + rnd.uniform(-0.1, 0.1)
        r = rnd.uniform(2.5, 3.6)
        spots.append((r * math.cos(a), 6.2 + rnd.uniform(-0.6, 0.6), 1.6 + r * math.sin(a)))
    bubbles(T, spots, S.t0 + 0.05, step=0.1, name='wbub', size=0.9)
    ts = at(S, 'says.', S.t0 + 1.4)
    big = T.picture('bigbub', bubble_img('OK!', (214, 40, 32)), 1.6, 1.23, loc=(0.25, 1.4, 1.5), thick=0.004, alpha=True, emit=0.4)
    pop_in(T, big, ts, dur=0.2)
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (-1.2, -4.2, 4.0), (0.0, 8.0, 1.6)).key(S.t1, (-0.2, -1.2, 2.0), (0.0, 8.0, 1.6))


def s_end(T, S):
    """Every legend has a beginning. — back in the Morning Post shop: the editor presents his giant OK; the camera
    drifts back to where the story began."""
    post_office(T, S)
    e = editor(T)
    e.pose(S.t0, 'present').mood(S.t0, 'smug')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    cam.key(S.t0, (-2.2, -0.4, 1.7), (-0.3, 4.0, 1.5)).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT)
    cam.focus(S.t0, (ED_AT[0], ED_AT[1], 1.7))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.08, 'type': 'boing', 'gain': 0.35}, {'t': 0.1, 'type': 'sparkle', 'gain': 0.25}]),
    shot(1.15, s_most, trans='smash', sfx=[{'t': 1.25, 'type': 'pop', 'gain': 0.3}, {'t': 1.65, 'type': 'pop', 'gain': 0.25},
                                           {'t': 2.05, 'type': 'pop', 'gain': 0.25}, {'t': 2.45, 'type': 'pop', 'gain': 0.25},
                                           {'t': 2.85, 'type': 'pop', 'gain': 0.25}, {'t': 3.25, 'type': 'pop', 'gain': 0.25}]),
    shot(3.80, s_started, trans='whip', sfx=[{'t': 3.85, 'type': 'whoosh', 'gain': 0.3}, {'t': 4.1, 'type': 'pen', 'gain': 0.35}]),
    shot(5.30, s_joke, trans='cut', sfx=[{'t': 5.42, 'type': 'slam', 'gain': 0.35}, {'t': 5.45, 'type': 'paper', 'gain': 0.3}]),
    shot(6.80, s_boston, trans='smash', sfx=[{'t': 6.85, 'type': 'wind', 'gain': 0.25}, {'t': 7.2, 'type': 'hooves', 'gain': 0.25},
                                             {'t': 7.95, 'type': 'bell', 'gain': 0.25}]),
    shot(9.40, s_papers, trans='whip', sfx=[{'t': 9.45, 'type': 'whoosh', 'gain': 0.3}, {'t': 9.6, 'type': 'paper', 'gain': 0.3},
                                            {'t': 10.5, 'type': 'pop', 'gain': 0.3}]),
    shot(11.35, s_fad, trans='cut', sfx=[{'t': 11.4, 'type': 'swish', 'gain': 0.3}, {'t': 11.9, 'type': 'page', 'gain': 0.25}]),
    shot(12.75, s_misspell, trans='cut', sfx=[{'t': 12.85, 'type': 'scratch', 'gain': 0.3}, {'t': 13.0, 'type': 'marker', 'gain': 0.25}]),
    shot(14.50, s_1839, trans='whip', sfx=[{'t': 14.55, 'type': 'whoosh', 'gain': 0.3}, {'t': 15.05, 'type': 'rip', 'gain': 0.45},
                                           {'t': 15.9, 'type': 'zoom', 'gain': 0.3}]),
    shot(17.20, s_press, trans='smash', sfx=[{'t': 18.46, 'type': 'clank', 'gain': 0.45}, {'t': 18.5, 'type': 'thud', 'gain': 0.4}]),
    shot(18.85, s_page, trans='cut', sfx=[{'t': 19.05, 'type': 'marker', 'gain': 0.4}, {'t': 19.1, 'type': 'ding', 'gain': 0.3}]),
    shot(20.35, s_short, trans='cut', sfx=[{'t': 20.4, 'type': 'clack', 'gain': 0.3}, {'t': 23.0, 'type': 'pop', 'gain': 0.35},
                                           {'t': 23.2, 'type': 'clack', 'gain': 0.35}, {'t': 23.3, 'type': 'pop', 'gain': 0.35},
                                           {'t': 23.5, 'type': 'clack', 'gain': 0.35}]),
    shot(23.85, s_purpose, trans='cut', sfx=[{'t': 23.95, 'type': 'zoom', 'gain': 0.3}, {'t': 24.05, 'type': 'ding', 'gain': 0.3}]),
    shot(25.40, s_died, trans='smash', sfx=[{'t': 25.5, 'type': 'wind', 'gain': 0.25}, {'t': 26.1, 'type': 'thud', 'gain': 0.3},
                                            {'t': 26.4, 'type': 'thud', 'gain': 0.3}, {'t': 26.7, 'type': 'thud', 'gain': 0.3},
                                            {'t': 27.0, 'type': 'crickets', 'gain': 0.2}]),
    shot(27.90, s_didnt, trans='cut', sfx=[{'t': 28.47, 'type': 'boom', 'gain': 0.4}, {'t': 28.5, 'type': 'boing', 'gain': 0.4},
                                           {'t': 28.6, 'type': 'sparkle', 'gain': 0.3}]),
    shot(29.85, s_1840, trans='whip', sfx=[{'t': 29.9, 'type': 'whoosh', 'gain': 0.3}, {'t': 31.2, 'type': 'pop', 'gain': 0.3}]),
    shot(31.95, s_runs, trans='whip', sfx=[{'t': 32.0, 'type': 'whoosh', 'gain': 0.3}, {'t': 32.4, 'type': 'footsteps', 'gain': 0.35},
                                           {'t': 32.45, 'type': 'zip', 'gain': 0.3}]),
    shot(34.15, s_nick, trans='cut', sfx=[{'t': 34.15, 'type': 'scratch', 'gain': 0.35}, {'t': 34.4, 'type': 'boing', 'gain': 0.25}]),
    shot(35.20, s_old, trans='cut', sfx=[{'t': 35.3, 'type': 'cloth', 'gain': 0.4}, {'t': 35.6, 'type': 'horn', 'gain': 0.3}]),
    shot(36.65, s_home, trans='whip', sfx=[{'t': 36.7, 'type': 'whoosh', 'gain': 0.3}, {'t': 37.0, 'type': 'birds', 'gain': 0.2}]),
    shot(39.00, s_clubs, trans='smash', sfx=[{'t': 39.05, 'type': 'march', 'gain': 0.3}, {'t': 39.1, 'type': 'crowd', 'gain': 0.25},
                                             {'t': 40.9, 'type': 'cheer', 'gain': 0.4}]),
    shot(42.20, s_loses, trans='cut', sfx=[{'t': 42.25, 'type': 'rain', 'gain': 0.35}, {'t': 42.3, 'type': 'thunder', 'gain': 0.3},
                                           {'t': 42.85, 'type': 'flop', 'gain': 0.3}]),
    shot(43.85, s_wins, trans='smash', sfx=[{'t': 43.9, 'type': 'applause', 'gain': 0.35}, {'t': 44.75, 'type': 'cheer', 'gain': 0.4},
                                            {'t': 44.8, 'type': 'chime', 'gain': 0.3}]),
    shot(46.10, s_1960s, trans='whip', sfx=[{'t': 46.15, 'type': 'whoosh', 'gain': 0.3}, {'t': 46.5, 'type': 'typewriter', 'gain': 0.2}]),
    shot(48.50, s_traced, trans='cut', sfx=[{'t': 48.55, 'type': 'reverse', 'gain': 0.35}, {'t': 48.6, 'type': 'riser', 'gain': 0.3},
                                            {'t': 50.7, 'type': 'marker', 'gain': 0.4}, {'t': 50.75, 'type': 'ding', 'gain': 0.3}]),
    shot(51.55, s_silly, trans='whip', sfx=[{'t': 51.6, 'type': 'whoosh', 'gain': 0.3}, {'t': 52.0, 'type': 'boing', 'gain': 0.3}]),
    shot(53.80, s_world, trans='zoom', sfx=[{'t': 53.9, 'type': 'pop', 'gain': 0.25}, {'t': 54.3, 'type': 'pop', 'gain': 0.25},
                                            {'t': 54.7, 'type': 'pop', 'gain': 0.25}, {'t': 55.25, 'type': 'pop', 'gain': 0.45},
                                            {'t': 55.3, 'type': 'sparkle', 'gain': 0.3}]),
    shot(56.65, s_end, trans='dissolve', sfx=[{'t': 58.4, 'type': 'chime', 'gain': 0.15}]),
]
