"""2D paintings for the 3D cartoon: face atlases, outfits and diegetic signs.

Everything here is drawn with Pillow and saved as PNG, then wrapped onto the
3D models by toon3d.py. No bpy import, so it runs in any Python with Pillow.

Face atlas layout: one row per expression, three columns
(0 = mouth closed, 1 = mouth open for talking, 2 = blink). Each cell is the
head seen straight from the front: the cell's square is the sphere's
silhouette, so a feature drawn at the cell centre lands on the middle of the
face. Everything outside the features is transparent.
"""
import hashlib
import json
import math
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CACHE = os.path.join(ROOT, 'build3d-cache')
FONT_BOLD = os.path.join(os.path.dirname(ROOT), 'pipeline', 'fonts', 'Montserrat.ttf')
FONT_SIGN = os.path.join(os.path.dirname(ROOT), 'pipeline', 'fonts', 'Anton.ttf')

CELL = 512
EXPRESSIONS = ['neutral', 'happy', 'grin', 'smug', 'angry', 'worried', 'shock', 'sad', 'determined', 'grumpy']
COLS = 3
INK = (20, 18, 22, 255)
SS = 2  # supersampling


def _font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def _key(obj):
    return hashlib.sha1(json.dumps(obj, sort_keys=True).encode()).hexdigest()[:12]


# --- face parts (coordinates on a CELL*SS canvas, origin top-left) ---------

def _P(x, y):
    """Face coordinates: x, y in -1..1 (y up) → canvas pixels."""
    C = CELL * SS
    return (C / 2 + x * K * C / 2, C / 2 - y * K * C / 2)


def _line(d, pts, w):
    pts = [_P(*p) for p in pts]
    d.line(pts, fill=INK, width=int(w * SS), joint='curve')
    r = w * SS / 2
    for x, y in (pts[0], pts[-1]):
        d.ellipse([x - r, y - r, x + r, y + r], fill=INK)


def _arc(x, y, rx, ry, a0, a1, n=24):
    return [(x + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def _ell(d, x, y, rx, ry, fill=INK, outline=None, w=0):
    (x0, y0), (x1, y1) = _P(x - rx, y + ry), _P(x + rx, y - ry)
    d.ellipse([x0, y0, x1, y1], fill=fill, outline=outline, width=int(w * SS))


def _poly(d, pts, fill=INK):
    d.polygon([_P(*p) for p in pts], fill=fill)


EX, EY = 0.27, 0.12  # eye centres (±EX, EY)
K = 1.22  # feature scale: big readable cartoon features
LW = 16  # main line width in cell pixels


def _eyes(d, kind, look=(0, 0)):
    lx, ly = look
    for s in (-1, 1):
        x = s * EX + lx
        y = EY + ly
        if kind == 'dot':
            _ell(d, x, y, 0.065, 0.09)
        elif kind == 'wide':
            _ell(d, x, y, 0.13, 0.15, fill=(255, 255, 255, 255), outline=INK, w=LW * 0.8)
            _ell(d, x, y - 0.01, 0.045, 0.05)
        elif kind == 'closed':  # blink: a short flat curve
            _line(d, _arc(x, y + 0.02, 0.08, -0.03, 180, 360), LW * 0.9)
        elif kind == 'happy':  # ^ ^
            _line(d, _arc(x, y - 0.03, 0.09, 0.08, 180, 360, 16), LW)
        elif kind == 'half':  # half-lidded: lower half of a dot, lid line across
            _poly(d, [(x + 0.075 * math.cos(math.radians(a)), y - 0.01 + 0.085 * math.sin(math.radians(a))) for a in range(180, 361, 15)])
            _line(d, [(x - 0.1, y - 0.005), (x + 0.1, y - 0.005)], LW * 0.9)
        elif kind == 'squint':  # angry squint: dot cut by a slanted lid
            _poly(d, [(x - 0.07, y + 0.02 * s * -1 - 0.01), (x + 0.07, y + 0.02 * s - 0.01), (x + 0.06, y - 0.08), (x - 0.06, y - 0.08)])


def _brows(d, kind, raise_=0.0):
    for s in (-1, 1):
        x, y = s * EX, EY + 0.2 + raise_
        if kind == 'flat':
            _line(d, [(x - 0.09, y), (x + 0.09, y)], LW * 1.15)
        elif kind == 'angry':  # inner ends down
            _line(d, [(s * (EX + 0.11), y + 0.05), (s * (EX - 0.11), y - 0.06)], LW * 1.6)
        elif kind == 'worried':  # inner ends up
            _line(d, [(s * (EX + 0.1), y - 0.03), (s * (EX - 0.1), y + 0.05)], LW * 1.2)
        elif kind == 'raised':
            _line(d, _arc(x, y - 0.0, 0.1, 0.05, 180, 360, 10), LW * 1.1)
        elif kind == 'smug':  # one up, one flat
            if s > 0:
                _line(d, _arc(x, y + 0.03, 0.1, 0.05, 180, 360, 10), LW * 1.1)
            else:
                _line(d, [(x - 0.09, y - 0.02), (x + 0.09, y - 0.03)], LW * 1.15)
        elif kind == 'determined':
            _line(d, [(s * (EX + 0.1), y + 0.02), (s * (EX - 0.11), y - 0.03)], LW * 1.4)


def _teeth(d, x, y, w, h, gap=0.0):
    """Rick-style teeth grid: a rounded white box with a black outline and grid."""
    (x0, y0), (x1, y1) = _P(x - w / 2, y + h / 2), _P(x + w / 2, y - h / 2)
    d.rounded_rectangle([x0, y0, x1, y1], radius=int(0.035 * CELL * SS), fill=(255, 255, 255, 255), outline=INK, width=int(LW * 0.9 * SS))
    my = (y0 + y1) / 2
    if gap:
        g = gap * CELL * SS / 2
        d.rectangle([x0 + LW * SS, my - g / 2, x1 - LW * SS, my + g / 2], fill=(60, 12, 20, 255))
        d.line([(x0, my - g / 2), (x1, my - g / 2)], fill=INK, width=int(LW * 0.6 * SS))
        d.line([(x0, my + g / 2), (x1, my + g / 2)], fill=INK, width=int(LW * 0.6 * SS))
    else:
        d.line([(x0, my), (x1, my)], fill=INK, width=int(LW * 0.6 * SS))
    n = 4
    for i in range(1, n):
        xx = x0 + (x1 - x0) * i / n
        d.line([(xx, y0), (xx, y1)], fill=INK, width=int(LW * 0.55 * SS))


MOUTH_Y = [-0.38]


def _mouth(d, kind, open_):
    y = MOUTH_Y[0]
    if kind == 'smile':
        if open_:
            pts = _arc(0, y + 0.02, 0.16, -0.14, 0, 180)
            _poly(d, [(px, py) for px, py in pts], fill=(70, 14, 24, 255))
            _line(d, pts + [pts[0]], LW)
            _ell(d, 0, y - 0.075, 0.07, 0.035, fill=(225, 90, 100, 255))
        else:
            _line(d, _arc(0, y + 0.04, 0.14, -0.08, 15, 165), LW)
    elif kind == 'big':  # big D smile
        h = 0.22 if open_ else 0.17
        pts = [(0.2, y + 0.06), (-0.2, y + 0.06)] + _arc(0, y + 0.06, 0.2, -h, 180, 0)
        _poly(d, pts, fill=(70, 14, 24, 255))
        _line(d, pts + [pts[0]], LW)
        _ell(d, 0, y + 0.06 - h * 0.7, 0.09, 0.05, fill=(225, 90, 100, 255))
        d.rectangle([_P(-0.17, y + 0.05)[0], _P(-0.17, y + 0.05)[1] + LW * SS * 0.5, _P(0.17, y)[0], _P(0.17, y)[1]], fill=(255, 255, 255, 255))
    elif kind == 'teeth':
        _teeth(d, 0, y + 0.02, 0.34, 0.16 + (0.08 if open_ else 0), gap=0.06 if open_ else 0)
    elif kind == 'clench':  # small angry teeth grid
        _teeth(d, 0, y + 0.01, 0.26, 0.12 + (0.06 if open_ else 0), gap=0.05 if open_ else 0)
    elif kind == 'smirk':
        if open_:
            pts = [(-0.05, y + 0.03), (0.16, y + 0.07), (0.12, y - 0.04), (-0.02, y - 0.03)]
            _poly(d, pts, fill=(70, 14, 24, 255)); _line(d, pts + [pts[0]], LW * 0.9)
        else:
            _line(d, [(-0.08, y + 0.0)] + _arc(0.06, y + 0.06, 0.1, -0.07, 120, 20, 10), LW)
    elif kind == 'flat':
        if open_:
            _ell(d, 0, y + 0.01, 0.09, 0.06, fill=(70, 14, 24, 255), outline=INK, w=LW * 0.9)
        else:
            _line(d, [(-0.1, y + 0.01), (0.1, y + 0.01)], LW)
    elif kind == 'wavy':
        if open_:
            _ell(d, 0, y, 0.08, 0.07, fill=(70, 14, 24, 255), outline=INK, w=LW * 0.9)
        else:
            _line(d, [(-0.13 + 0.26 * i / 12, y + 0.025 * math.sin(i * 1.6)) for i in range(13)], LW * 0.9)
    elif kind == 'O':
        _ell(d, 0, y - 0.02, 0.09, 0.12 if open_ else 0.1, fill=(70, 14, 24, 255), outline=INK, w=LW)
    elif kind == 'frown':
        if open_:
            pts = _arc(0, y - 0.07, 0.13, 0.12, 180, 360)
            _poly(d, pts, fill=(70, 14, 24, 255)); _line(d, pts + [pts[0]], LW)
        else:
            _line(d, _arc(0, y - 0.07, 0.13, 0.08, 195, 345), LW)


FACES = {  # expression → (eyes, brows, mouth)
    'neutral': ('dot', 'flat', 'smile'),
    'happy': ('happy', 'raised', 'big'),
    'grin': ('happy', 'raised', 'teeth'),
    'smug': ('half', 'smug', 'smirk'),
    'angry': ('squint', 'angry', 'clench'),
    'worried': ('dot', 'worried', 'wavy'),
    'shock': ('wide', 'raised', 'O'),
    'sad': ('dot', 'worried', 'frown'),
    'determined': ('dot', 'determined', 'flat'),
    'grumpy': ('half', 'determined', 'frown'),
}


def _extras(d, cast, layer):
    """Facial hair and glasses, painted on the face. layer: 'under' or 'over' the mouth."""
    hair = tuple(cast.get('beardColor', (245, 245, 245))) + (255,)
    if layer == 'under' and cast.get('goatee'):
        pts = [(-0.11, -0.47), (0.11, -0.47), (0.07, -0.64), (0, -0.7), (-0.07, -0.64)]
        _poly(d, pts, fill=hair)
        _line(d, pts + [pts[0]], LW * 0.7)
    if layer == 'over' and cast.get('mustache'):
        m = cast['mustache']
        col = tuple(m) + (255,) if isinstance(m, (list, tuple)) else hair
        for s in (-1, 1):
            pts = [(0, -0.17), (s * 0.08, -0.14), (s * 0.2, -0.19), (s * 0.25, -0.27), (s * 0.16, -0.25), (s * 0.06, -0.24), (0, -0.22)]
            _poly(d, pts, fill=col)
            _line(d, pts, LW * 0.6)
    if layer == 'over' and cast.get('glasses'):
        for s in (-1, 1):
            _ell(d, s * EX, EY, 0.15, 0.13, fill=None, outline=INK, w=LW * 0.75)
        _line(d, [(-EX + 0.15, EY + 0.02), (EX - 0.15, EY + 0.02)], LW * 0.75)
    if layer == 'over' and cast.get('blush'):
        for s in (-1, 1):
            _ell(d, s * 0.42, -0.12, 0.1, 0.05, fill=(240, 130, 130, 110))


def face_atlas(cast):
    """Paint (or reuse) the face atlas for one character. Returns (path, rows)."""
    key = _key({k: cast.get(k) for k in ('goatee', 'mustache', 'glasses', 'blush', 'beardColor')} | {'v': 7})
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'face-{key}.png')
    if os.path.exists(path):
        return path, EXPRESSIONS
    MOUTH_Y[0] = -0.45 if cast.get('mustache') else -0.38
    C = CELL * SS
    atlas = Image.new('RGBA', (CELL * COLS, CELL * len(EXPRESSIONS)), (0, 0, 0, 0))
    for r, name in enumerate(EXPRESSIONS):
        eyes, brows, mouth = FACES[name]
        for c in range(COLS):
            im = Image.new('RGBA', (C, C), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            _extras(d, cast, 'under')
            _eyes(d, 'closed' if c == 2 and eyes not in ('happy',) else eyes)
            _brows(d, brows)
            _mouth(d, mouth, c == 1)
            _extras(d, cast, 'over')
            im = im.resize((CELL, CELL), Image.LANCZOS)
            # row 0 is the BOTTOM of the texture in UV space, so paste from the bottom up
            atlas.paste(im, (c * CELL, (len(EXPRESSIONS) - 1 - r) * CELL))
    atlas.save(path)
    return path, EXPRESSIONS


# --- outfits (front view of the bean torso; same square-silhouette idea) ---

def outfit(cast):
    """Front decoration of the torso: shirt V, tie, lapels, buttons, vest, apron."""
    o = {k: cast.get(k) for k in ('outfit', 'coat', 'shirt', 'tie', 'buttons', 'vest')}
    key = _key(o | {'v': 3})
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'outfit-{key}.png')
    if os.path.exists(path):
        return path
    C = CELL * SS
    im = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    kind = o['outfit'] or 'plain'
    shirt = tuple(o['shirt'] or (245, 245, 240)) + (255,)
    coat = tuple(o['coat'] or (80, 80, 90)) + (255,)
    if kind in ('suit', 'vest', 'jacket'):
        # the open V shows the shirt
        _poly(d, [(-0.3, 0.95), (0.3, 0.95), (0.0, 0.05)], fill=shirt)
        _line(d, [(-0.3, 0.95), (0.0, 0.05), (0.3, 0.95)], LW * 0.8)
        if kind in ('suit', 'jacket'):  # lapels
            for s in (-1, 1):
                pts = [(s * 0.3, 0.95), (s * 0.02, 0.06), (s * 0.24, 0.42), (s * 0.42, 0.6)]
                _poly(d, pts, fill=tuple(max(0, v - 25) for v in coat[:3]) + (255,))
                _line(d, pts, LW * 0.7)
        if o['tie']:
            t = tuple(o['tie']) + (255,)
            if cast.get('bowtie'):
                _poly(d, [(0, 0.78), (-0.14, 0.88), (-0.14, 0.68)], fill=t); _poly(d, [(0, 0.78), (0.14, 0.88), (0.14, 0.68)], fill=t)
                _ell(d, 0, 0.78, 0.04, 0.04, fill=t, outline=INK, w=4)
            else:
                pts = [(-0.06, 0.9), (0.06, 0.9), (0.04, 0.8), (0.08, 0.2), (0, 0.08), (-0.08, 0.2), (-0.04, 0.8)]
                _poly(d, pts, fill=t); _line(d, pts + [pts[0]], LW * 0.6)
        n = o['buttons'] if o['buttons'] is not None else 3
        for i in range(n):
            _ell(d, 0.02 if kind != 'vest' else 0.0, -0.1 - i * 0.2, 0.04, 0.04, fill=(30, 30, 30, 255))
    elif kind == 'apron':
        pts = [(-0.4, 0.3), (0.4, 0.3), (0.5, -0.95), (-0.5, -0.95)]
        _poly(d, pts, fill=(250, 250, 245, 255)); _line(d, pts + [pts[0]], LW * 0.7)
        _line(d, [(-0.4, 0.3), (-0.25, 0.95)], LW); _line(d, [(0.4, 0.3), (0.25, 0.95)], LW)
    elif kind == 'overalls':
        pts = [(-0.38, 0.15), (0.38, 0.15), (0.6, -0.95), (-0.6, -0.95)]
        _poly(d, pts, fill=tuple(o['vest'] or (60, 90, 150)) + (255,)); _line(d, pts + [pts[0]], LW * 0.7)
        for s in (-1, 1):
            _line(d, [(s * 0.3, 0.15), (s * 0.3, 0.95)], LW * 1.6)
            _ell(d, s * 0.3, 0.18, 0.04, 0.04, fill=(230, 200, 80, 255))
    elif kind == 'shirt':
        _line(d, [(-0.14, 0.92), (0.0, 0.72), (0.14, 0.92)], LW * 0.8)
        for i in range(3):
            _ell(d, 0, 0.55 - i * 0.28, 0.03, 0.03, fill=(40, 40, 40, 255))
    im = im.resize((CELL, CELL), Image.LANCZOS)
    im.save(path)
    return path


# --- diegetic text: signs, newspapers, checks, calendars -------------------

def _fit(d, text, path, max_w, size):
    while size > 8:
        f = _font(path, size)
        if d.textlength(text, font=f) <= max_w:
            return f
        size -= 2
    return _font(path, size)


def sign(text, w=1024, h=384, bg=(245, 235, 210), fg=(40, 30, 25), font='sign', border=(90, 55, 30), sub=None, style='board'):
    """A painted sign as an image. Returns its path."""
    key = _key([text, w, h, bg, fg, font, border, sub, style, 3])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'sign-{key}.png')
    if os.path.exists(path):
        return path
    im = Image.new('RGBA', (w, h), tuple(bg) + (255,))
    d = ImageDraw.Draw(im)
    fp = FONT_SIGN if font == 'sign' else FONT_BOLD
    if border:
        bw = max(8, h // 16)
        d.rectangle([0, 0, w - 1, h - 1], outline=tuple(border) + (255,), width=bw)
    lines = text.split('\n')
    lh = (h * (0.62 if not sub else 0.48)) / len(lines)
    y = h * (0.5 if not sub else 0.42) - lh * len(lines) / 2
    for ln in lines:
        f = _fit(d, ln, fp, w * 0.86, int(lh * 0.95))
        d.text((w / 2, y + lh / 2), ln, font=f, fill=tuple(fg) + (255,), anchor='mm')
        y += lh
    if sub:
        f = _fit(d, sub, FONT_BOLD, w * 0.8, int(h * 0.16))
        d.text((w / 2, h * 0.8), sub, font=f, fill=tuple(fg) + (255,), anchor='mm')
    im.save(path)
    return path


def check(payee, amount, memo='SOCIAL SECURITY', date='1952', bank='UNITED STATES TREASURY'):
    """A government check as an image."""
    key = _key([payee, amount, memo, date, bank, 2])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'check-{key}.png')
    if os.path.exists(path):
        return path
    w, h = 1400, 600
    im = Image.new('RGBA', (w, h), (214, 232, 214, 255))
    d = ImageDraw.Draw(im)
    for i in range(0, w, 14):  # guilloche-ish background lines
        d.line([(i, 0), (i + 120, h)], fill=(196, 220, 198, 255), width=3)
    d.rectangle([12, 12, w - 13, h - 13], outline=(60, 110, 70, 255), width=10)
    dark = (30, 60, 40, 255)
    d.text((50, 40), bank, font=_font(FONT_BOLD, 44), fill=dark)
    d.text((w - 50, 40), date, font=_font(FONT_BOLD, 44), fill=dark, anchor='ra')
    d.text((50, 190), 'PAY TO THE', font=_font(FONT_BOLD, 30), fill=dark)
    d.text((50, 225), 'ORDER OF', font=_font(FONT_BOLD, 30), fill=dark)
    d.text((240, 200), payee, font=_font(FONT_SIGN, 70), fill=(20, 20, 60, 255))
    d.line([(240, 285), (980, 285)], fill=dark, width=4)
    d.rectangle([1020, 185, w - 50, 290], fill=(250, 250, 240, 255), outline=dark, width=6)
    d.text(((1020 + w - 50) / 2, 238), amount, font=_font(FONT_SIGN, 80), fill=(150, 20, 20, 255), anchor='mm')
    d.text((50, 360), memo, font=_font(FONT_BOLD, 40), fill=dark)
    d.text((50, 470), '⑆ 0001 0105 ⑆  000065', font=_font(FONT_BOLD, 36), fill=dark)
    im.save(path)
    return path


def newspaper(name, headline, sub='', date=''):
    key = _key([name, headline, sub, date, 2])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'paper-{key}.png')
    if os.path.exists(path):
        return path
    w, h = 1000, 1300
    im = Image.new('RGBA', (w, h), (236, 228, 205, 255))
    d = ImageDraw.Draw(im)
    ink = (35, 30, 28, 255)
    d.text((w / 2, 90), name, font=_fit(d, name, FONT_SIGN, w * 0.9, 110), fill=ink, anchor='mm')
    d.line([(40, 160), (w - 40, 160)], fill=ink, width=6)
    d.text((40, 172), date, font=_font(FONT_BOLD, 26), fill=ink)
    d.line([(40, 210), (w - 40, 210)], fill=ink, width=3)
    y = 240
    for ln in headline.split('\n'):
        f = _fit(d, ln, FONT_SIGN, w * 0.9, 150)
        d.text((w / 2, y + 70), ln, font=f, fill=ink, anchor='mm')
        y += 150
    if sub:
        d.text((w / 2, y + 30), sub, font=_fit(d, sub, FONT_BOLD, w * 0.85, 40), fill=ink, anchor='mm')
        y += 70
    d.rectangle([40, y + 20, w * 0.55, y + 420], fill=(150, 140, 120, 255))
    for i in range(18):  # columns of grey "text"
        yy = y + 30 + i * 22
        d.line([(w * 0.58, yy), (w - 40, yy)], fill=(120, 112, 100, 255), width=8)
    for i in range(10):
        yy = y + 460 + i * 22
        if yy < h - 30:
            d.line([(40, yy), (w - 40, yy)], fill=(120, 112, 100, 255), width=8)
    im.save(path)
    return path


if __name__ == '__main__':
    p, _ = face_atlas({'goatee': True, 'mustache': True, 'glasses': True})
    print(p)
    print(outfit({'outfit': 'suit', 'coat': (240, 240, 235), 'tie': (30, 30, 30), 'bowtie': True}))
    print(sign('SANDERS CAFE', sub='GOOD FOOD'))
    print(check('HARLAND SANDERS', '$105.00'))


def portrait_board(cast, text, sub=''):
    """A billboard: a painted smiling portrait of a character + big text (generic, no logo)."""
    key = _key([cast, text, sub, 2])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'board-{key}.png')
    if os.path.exists(path):
        return path
    W, H = 2000, 1000
    im = Image.new('RGBA', (W, H), (190, 35, 30, 255))
    d = ImageDraw.Draw(im)
    for i in range(0, W, 120):  # stripes
        d.rectangle([i, 0, i + 60, H], fill=(205, 45, 38, 255))
    # the portrait: a white head with the 'happy' face painted on, white hair
    atlas, rows = face_atlas(cast)
    a = Image.open(atlas)
    r = rows.index('happy')
    cell = a.crop((0, (len(rows) - 1 - r) * CELL, CELL, (len(rows) - r) * CELL)).resize((620, 620), Image.LANCZOS)
    cx, cy, R = 470, 520, 330
    d.ellipse([cx - R - 18, cy - R - 18, cx + R + 18, cy + R + 18], fill=(20, 18, 22, 255))
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(250, 246, 240, 255))
    hair = cast.get('hair')
    if hair:
        d.chord([cx - R, cy - R, cx + R, cy + R], 200, 340, fill=tuple(hair) + (255,))
    im.alpha_composite(cell, (cx - 310, cy - 310))
    f = _fit(d, text.split('\n')[0], FONT_SIGN, 1050, 260)
    y = 330
    for ln in text.split('\n'):
        f = _fit(d, ln, FONT_SIGN, 1050, 240)
        d.text((1430, y), ln, font=f, fill=(255, 250, 235, 255), anchor='mm', stroke_width=8, stroke_fill=(40, 20, 15, 255))
        y += 240
    if sub:
        d.text((1430, y + 10), sub, font=_fit(d, sub, FONT_BOLD, 1000, 70), fill=(255, 220, 90, 255), anchor='mm')
    im.save(path)
    return path


def board_2d(sprite, text, sub=''):
    """A billboard with a 2D character's head and shoulders (a sprite PNG from toon3d.portrait) + big text."""
    key = _key([sprite, text, sub, 'b2d'])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'board2d-{key}.png')
    if os.path.exists(path):
        return path
    W, H = 2000, 1000
    im = Image.new('RGBA', (W, H), (190, 35, 30, 255))
    d = ImageDraw.Draw(im)
    for i in range(0, W, 120):
        d.rectangle([i, 0, i + 60, H], fill=(205, 45, 38, 255))
    sp = Image.open(sprite).convert('RGBA')
    bb = sp.getbbox()
    head = sp.crop((bb[0], bb[1], bb[2], bb[1] + int((bb[3] - bb[1]) * 0.62)))
    k = 900 / head.height
    head = head.resize((int(head.width * k), 900), Image.LANCZOS)
    d.ellipse([90, 70, 870, 850], fill=(255, 214, 80, 255), outline=(30, 20, 15, 255), width=16)
    im.alpha_composite(head, (480 - head.width // 2, 60))
    y = 330
    for ln in text.split('\n'):
        f = _fit(d, ln, FONT_SIGN, 1050, 240)
        d.text((1430, y), ln, font=f, fill=(255, 250, 235, 255), anchor='mm', stroke_width=8, stroke_fill=(40, 20, 15, 255))
        y += 240
    im.save(path)
    return path


def view(kind='hills', seed=1, w=1000, h=700):
    """A painted view for windows and framed pictures: 'hills' (green country, clouds, trees, a fence),
    'sunset' (the same at golden hour) or 'city' (a 1960s skyline). Returns its path."""
    import random
    key = _key([kind, seed, w, h, 'view1'])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'view-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    W, H = w * SS, h * SS
    im = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(im)
    top, low = ((120, 170, 230), (235, 240, 240)) if kind != 'sunset' else ((110, 120, 190), (255, 185, 120))
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(top[i] + (low[i] - top[i]) * k) for i in range(3)) + (255,))
    for _ in range(4):  # clouds
        cx, cy, s = rnd.uniform(0, W), rnd.uniform(H * 0.08, H * 0.35), rnd.uniform(0.05, 0.09) * W
        for j in range(5):
            r = s * rnd.uniform(0.5, 0.9)
            x = cx + (j - 2) * s * 0.7
            d.ellipse([x - r, cy - r * 0.7, x + r, cy + r * 0.5], fill=(255, 250, 245, 255) if kind != 'sunset' else (255, 215, 200, 255))
    if kind == 'city':
        for layer, col, base in ((0, (150, 165, 190), 0.55), (1, (95, 110, 135), 0.68)):
            x = -20
            while x < W:
                bw = rnd.uniform(0.06, 0.13) * W
                bh = rnd.uniform(0.12, 0.42) * H * (1.2 if layer == 0 else 1.0)
                y0 = H * base - bh
                d.rectangle([x, y0, x + bw, H], fill=col + (255,))
                for wy in range(int(y0 + 12 * SS), int(H * 0.95), int(22 * SS)):
                    for wx in range(int(x + 8 * SS), int(x + bw - 8 * SS), int(18 * SS)):
                        if rnd.random() < 0.55:
                            d.rectangle([wx, wy, wx + 7 * SS, wy + 10 * SS], fill=(240, 230, 180, 255) if rnd.random() < 0.3 else tuple(int(c * 1.15) for c in col) + (255,))
                x += bw + rnd.uniform(2, 10) * SS
        d.rectangle([0, H * 0.86, W, H], fill=(80, 85, 90, 255))
    else:
        g = (0.0 if kind != 'sunset' else 0.25)
        layers = [((150, 175, 170), 0.52), ((110, 160, 95), 0.62), ((90, 145, 70), 0.75)]
        for li, (col, base) in enumerate(layers):
            col = tuple(int(c * (1 - g) + 255 * g * (0.9 if i == 0 else 0.6 if i == 1 else 0.4)) for i, c in enumerate(col))
            ph = rnd.uniform(0, 6)
            pts = [(0, H)]
            for i in range(41):
                x = W * i / 40
                pts.append((x, H * base - H * 0.07 * (math.sin(i / 40 * 6 + ph) + 0.5 * math.sin(i / 40 * 15 + ph * 2))))
            pts.append((W, H))
            d.polygon(pts, fill=col + (255,))
            if li >= 1:
                for _ in range(5 if li == 1 else 3):  # round trees
                    tx, ty = rnd.uniform(0, W), H * base + rnd.uniform(-0.02, 0.06) * H
                    r = (0.025 if li == 1 else 0.05) * W
                    d.rectangle([tx - r * 0.12, ty, tx + r * 0.12, ty + r * 1.2], fill=(100, 70, 45, 255))
                    d.ellipse([tx - r, ty - r * 1.5, tx + r, ty + r * 0.3], fill=tuple(int(c * 0.75) for c in col) + (255,), outline=INK, width=2 * SS)
        for i in range(0, W, int(38 * SS)):  # a fence along the bottom
            d.rectangle([i, H * 0.86, i + 6 * SS, H], fill=(245, 240, 225, 255))
        d.rectangle([0, H * 0.89, W, H * 0.9], fill=(245, 240, 225, 255))
    im = im.resize((w, h), Image.LANCZOS)
    im.save(path)
    return path


def rug(seed=1, w=900, h=600, colors=((150, 40, 38), (235, 205, 140), (40, 60, 100))):
    """A patterned rug (border bands, a centre medallion, small diamonds) for floors. Returns its path."""
    import random
    key = _key(['rug', seed, w, h, colors])
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f'rug-{key}.png')
    if os.path.exists(path):
        return path
    rnd = random.Random(seed)
    W, H = w * SS, h * SS
    a, b, c = colors
    im = Image.new('RGBA', (W, H), a + (255,))
    d = ImageDraw.Draw(im)
    for k, col in enumerate((c, b, a, b)):
        m = int((0.03 + k * 0.035) * H)
        d.rectangle([m, m, W - m, H - m], outline=col + (255,), width=int(0.02 * H))
    cx, cy = W / 2, H / 2
    for k, col in enumerate((b, c, b, a)):
        r = (0.28 - k * 0.06) * H
        d.polygon([(cx - r * 1.6, cy), (cx, cy - r), (cx + r * 1.6, cy), (cx, cy + r)], fill=col + (255,))
    for _ in range(26):
        x, y = rnd.uniform(0.2, 0.8) * W, rnd.uniform(0.25, 0.75) * H
        if abs(x - cx) < 0.3 * W and abs(y - cy) < 0.25 * H:
            continue
        r = 0.025 * H
        d.polygon([(x - r, y), (x, y - r), (x + r, y), (x, y + r)], fill=(b if rnd.random() < 0.5 else c) + (255,))
    for x in range(0, W, 6 * SS):  # fringe
        d.line([(x, 0), (x, int(0.02 * H))], fill=(245, 235, 215, 255), width=SS)
        d.line([(x, H - int(0.02 * H)), (x, H)], fill=(245, 235, 215, 255), width=SS)
    im = im.resize((w, h), Image.LANCZOS)
    im.save(path)
    return path
