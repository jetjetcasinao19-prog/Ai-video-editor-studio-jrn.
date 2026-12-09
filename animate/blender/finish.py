"""Cut, caption, grade and mix a rendered 3D cartoon into an MP4.

    python3 animate/blender/finish.py <project-dir> [--preview]

Reads build3d/plan.json and the frames from render.py, joins the shots with
their transitions (cut, whip, dissolve, flash, zoom), burns in small 1–2 word
captions (bold white, dark outline, lower third — the big-explainer look),
mixes voice + score + sound effects with lib/audio.py, and writes
out/<slug>-3d.mp4.
"""
import json
import multiprocessing as mp
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ANIMATE = os.path.dirname(HERE)
FONT = os.path.join(os.path.dirname(ANIMATE), 'pipeline', 'fonts', 'Montserrat.ttf')
TRANS_FRAMES = {'cut': 0, 'whip': 8, 'dissolve': 10, 'flash': 4, 'zoom': 8, 'smash': 0}
TRANS_SFX = {'whip': 'whoosh', 'zoom': 'zoom', 'flash': 'shutter', 'smash': 'hit'}


def groups(words, max_words=2, max_chars=13):
    """Caption chunks of 1–2 words, each shown until the next chunk starts."""
    out, cur = [], []
    for w in words:
        txt = w['w']
        if cur and (len(cur) >= max_words or len(' '.join(x['w'] for x in cur + [w])) > max_chars or cur[-1]['w'][-1:] in '.,!?'):
            out.append(cur)
            cur = []
        cur.append(w)
        if txt.endswith(('.', '!', '?')):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    res = []
    for i, g in enumerate(out):
        s = g[0]['start']
        e = out[i + 1][0]['start'] if i + 1 < len(out) else g[-1]['end'] + 0.4
        e = min(e, g[-1]['end'] + 0.6)
        res.append((s, e, ' '.join(x['w'] for x in g)))
    return res


def caption(img, text, scale):
    W, H = img.size
    size = int(W * 0.062)
    f = ImageFont.truetype(FONT, size)
    d = ImageDraw.Draw(img)
    stroke = max(2, int(size * 0.13))
    x, y = W / 2, H * 0.70
    # a soft shadow, then the outlined text
    sh = Image.new('L', img.size, 0)
    ImageDraw.Draw(sh).text((x, y + size * 0.08), text, font=f, anchor='mm', fill=200, stroke_width=stroke, stroke_fill=200)
    sh = sh.filter(ImageFilter.GaussianBlur(size * 0.12))
    img.paste((0, 0, 0), mask=sh.point(lambda v: v * 0.55))
    d.text((x, y), text, font=f, anchor='mm', fill=(255, 255, 255), stroke_width=stroke, stroke_fill=(15, 12, 14))
    return img


_VIG = {}
# The look (study of three Rick's Clips shorts, Dec 2026): richer colour and a soft S-curve, bloom that makes
# lamps, windows, the sun and chrome glow (not the characters' white faces), light shafts falling from the
# bright sky, cool purple-blue shadows against warm highlights, a vignette. Each shot picks a look:
# shot(..., look={'tint': 'day'|'golden'|'sunset'|'night'|'interior'|'neutral', 'rays': (x, y)|False,
# 'bloom': 1.0, 'rayk': 0.5, 'vignette': 0.34}); without one it is chosen from the shot's own picture.
TINTS = {  # (shadow rgb shift, highlight rgb shift, saturation, shaft colour, shafts on by default)
    'day': ((-6, -2, 12), (8, 4, -6), 1.18, (255, 236, 200), True),
    'golden': ((-4, -6, 14), (16, 6, -12), 1.22, (255, 210, 150), True),
    'sunset': ((-2, -10, 18), (22, 4, -10), 1.25, (255, 170, 120), True),
    'night': ((-10, -4, 22), (2, 4, 10), 1.12, (190, 210, 255), False),
    'interior': ((-8, -5, 16), (14, 6, -9), 1.18, (255, 214, 160), False),
    'neutral': ((-3, 0, 6), (5, 2, -4), 1.1, (255, 240, 220), False),
}


def _vig(W, H, k):
    key = (W, H, k)
    if key not in _VIG:
        yy, xx = np.mgrid[0:H, 0:W]
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 1.414
        _VIG[key] = (1 - k * np.clip((r - 0.4) / 0.6, 0, 1) ** 1.5)[..., None].astype(np.float32)
    return _VIG[key]


def shafts(a, src, n=20, reach=0.6):
    """Light shafts: the bright sky smeared away from the light source `src` (x, y as fractions of the frame,
    y < 0 = above it) — a radial blur at quarter size. Only the upper part of the frame casts them."""
    H, W = a.shape[:2]
    w, h = W // 4, H // 4
    lum = a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
    m = np.clip((lum - 205) / 50, 0, 1) ** 2 * 255 * np.clip((0.62 - np.linspace(0, 1, H)) / 0.25, 0, 1)[:, None]
    im = Image.fromarray(m.astype(np.uint8)).resize((w, h), Image.BILINEAR)
    sx, sy = src[0] * w, src[1] * h
    acc = np.zeros((h, w), np.float32)
    tw = 0.0
    for i in range(n):
        s = 1 - reach * i / n
        wt = 0.97 ** i
        acc += np.asarray(im.transform((w, h), Image.AFFINE, (s, 0, sx * (1 - s), 0, s, sy * (1 - s)), Image.BILINEAR), np.float32) * wt
        tw += wt
    r = Image.fromarray(np.clip(acc / tw, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)).resize((W, H), Image.BILINEAR)
    return np.asarray(r, np.float32) / 255.0


def auto_look(im):
    """Pick a shot's look from one of its frames: dark → night, no sky → interior, else day."""
    a = np.asarray(im.resize((90, 160)), dtype=np.float32)
    lum = a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
    if lum.mean() < 62:
        return {'tint': 'night'}
    top = a[:64]
    sky = ((top[..., 2] > top[..., 0] + 25) & (top[..., 2] > 150)).mean()
    return {'tint': 'day'} if sky > 0.06 else {'tint': 'interior'}


def grade(im, look=None):
    look = look or {}
    tint = TINTS.get(look.get('tint', 'day'), TINTS['day'])
    a = np.asarray(im, dtype=np.float32)
    H, W = a.shape[:2]
    src = look.get('rays', (0.7, -0.2) if tint[4] else False)
    R = shafts(a, src) if src else None
    lum = (a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114)[..., None]
    a = lum + (a - lum) * tint[2]
    x = np.clip(a / 255, 0, 1)
    a = 255 * (x * 0.62 + 0.38 * x * x * (3 - 2 * x))
    # bloom, two widths; coloured light (lamps, windows, sunsets, LEDs) blooms fully, plain white only a little
    mx, mn = a.max(axis=2, keepdims=True), a.min(axis=2, keepdims=True)
    sat = (mx - mn) / (mx + 1)
    hi = np.clip((mx - 190.0) / 65.0, 0, 1) ** 1.4 * (0.25 + 0.75 * np.clip(sat * 2.2, 0, 1)) * a
    sm = Image.fromarray(np.clip(hi, 0, 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    g1 = np.asarray(sm.filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.BILINEAR), dtype=np.float32)
    g2 = np.asarray(sm.filter(ImageFilter.GaussianBlur(16)).resize((W, H), Image.BILINEAR), dtype=np.float32)
    a = a + look.get('bloom', 1.0) * (0.32 * g1 + 0.4 * g2)
    if R is not None:
        a = a + look.get('rayk', 0.5) * R[..., None] * np.array(tint[3], dtype=np.float32)
    lum = (a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114)[..., None] / 255.0
    sh, hl = np.clip(1 - lum / 0.45, 0, 1), np.clip((lum - 0.55) / 0.45, 0, 1)
    a = a + sh * np.array(tint[0], dtype=np.float32) + hl * np.array(tint[1], dtype=np.float32)
    a = a * _vig(W, H, look.get('vignette', 0.44 if look.get('tint') in ('interior', 'night') else 0.34))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def load(path, size, look=None):
    im = Image.open(path).convert('RGB')
    if im.size != size:
        im = im.resize(size, Image.LANCZOS)
    return grade(im, look)


def hblur(a, k):
    """Horizontal motion blur of an HxWx3 float array by k pixels."""
    if k < 2:
        return a
    c = np.cumsum(np.pad(a, ((0, 0), (k, 0), (0, 0)), mode='edge'), axis=1)
    return (c[:, k:] - c[:, :-k]) / k


def whip(a, b, u, W):
    """Whip-pan: A flies out left, B flies in from the right, both motion-blurred. u 0..1."""
    e = u * u * (3 - 2 * u)
    off = int(e * W)
    blur = int(W * 0.35 * np.sin(np.pi * u)) + 1
    A = np.asarray(a, dtype=np.float32)
    B = np.asarray(b, dtype=np.float32)
    canvas = np.concatenate([A, B], axis=1)[:, off:off + W]
    return Image.fromarray(np.clip(hblur(canvas, blur), 0, 255).astype(np.uint8))


def zoomthrough(a, b, u):
    W, H = a.size
    if u < 0.5:
        k = 1 + 1.5 * (u / 0.5) ** 2
        im = a.resize((int(W * k), int(H * k)), Image.BILINEAR)
        x, y = (im.width - W) // 2, (im.height - H) // 2
        return im.crop((x, y, x + W, y + H)).filter(ImageFilter.GaussianBlur(6 * u))
    k = 1 + 0.6 * ((1 - u) / 0.5) ** 2
    im = b.resize((int(W * k), int(H * k)), Image.BILINEAR)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H)).filter(ImageFilter.GaussianBlur(5 * (1 - u)))


_JOB = {}  # the cut being built (set by main, read by the frame workers)


def _src(i, g):
    p = os.path.join(_JOB['frames'], f's{i:02d}', f'{g:04d}.png')
    return p if os.path.exists(p) and os.path.getsize(p) > 0 else None


def _frame(i, g):
    p = _src(i, g)
    return load(p, _JOB['size'], _JOB['looks'][i]) if p else None


def _shot_of(g):
    return max(i for i, st in enumerate(_JOB['starts']) if st <= g)


def _compose(g):
    """Global frame g of the cut at render size: its shot's frame with the transition into that shot."""
    shots, starts, size = _JOB['shots'], _JOB['starts'], _JOB['size']
    k = _shot_of(g)
    im = _frame(k, g)
    tr = shots[k]['trans'] if k > 0 else 'cut'
    n = TRANS_FRAMES.get(tr, 0)
    st = starts[k]
    if k > 0 and n:
        if tr == 'dissolve' and g < st + n:
            a = _frame(k - 1, g)
            if a is not None:
                im = Image.blend(a, im, (g - st + 1) / (n + 1))
        elif tr in ('whip', 'zoom') and st - n // 2 <= g < st + n // 2:
            u = (g - (st - n // 2) + 0.5) / n
            a = _frame(k - 1, min(g, st - 1)) or im
            b = _frame(k, max(g, st)) or im
            im = whip(a, b, u, size[0]) if tr == 'whip' else zoomthrough(a, b, u)
        elif tr == 'flash' and g < st + n:
            w = 1 - (g - st) / n
            im = Image.blend(im, Image.new('RGB', size, (255, 255, 255)), 0.85 * w)
    return im


def _final(g):
    """Frame g as it goes to the encoder: upsized, with its caption (raw RGB bytes)."""
    h = _JOB['held'][g]
    im = _compose(h) if h else Image.new('RGB', _JOB['size'], (0, 0, 0))
    if im.size != _JOB['outsize']:
        im = im.resize(_JOB['outsize'], Image.LANCZOS)
    t = (g - 1) / _JOB['fps']
    for s, e, txt in _JOB['caps']:
        if s <= t < e:
            im = caption(im.copy(), txt, 1)
            break
    return im.tobytes()


def loop_seam(first, last):
    """How far the last frame is from the first: mean difference 0–255 over the uncaptioned pictures.
    A loop ending lands near 0 (the video can play on repeat without a visible jump)."""
    from PIL import ImageChops, ImageStat
    a, b = _compose(first), _compose(last)
    if a is None or b is None:
        return None
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def main(argv):
    dirp = os.path.abspath(argv[0])
    preview = '--preview' in argv
    plan = json.load(open(os.path.join(dirp, 'build3d', 'plan-preview.json' if preview else 'plan.json')))
    meta, shots, fps = plan['meta'], plan['shots'], plan['fps']
    words = json.load(open(os.path.join(dirp, meta.get('words', 'words.json'))))['words']
    frames = os.path.join(dirp, 'build3d', 'preview' if preview else 'frames')
    size = (360, 640) if preview else tuple(meta.get('res', (720, 1280)))
    outsize = size if preview else tuple(meta.get('out', (1080, 1920)))
    end = meta.get('until', meta['duration'])
    N = int(round(end * fps))
    caps = groups(words)
    slug = meta.get('slug', os.path.basename(dirp))
    build = os.path.join(dirp, 'build3d')
    video = os.path.join(build, 'video-preview.mp4' if preview else 'video.mp4')
    ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{outsize[0]}x{outsize[1]}', '-r', str(fps), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', video], stdin=subprocess.PIPE)

    starts = [int(round(s['t0'] * fps)) + 1 for s in shots]
    _JOB.clear()
    _JOB.update(frames=frames, size=size, outsize=outsize, shots=shots, starts=starts, caps=caps, fps=fps, held={})
    looks = []  # each shot's look: its own, or picked from the middle of the shot
    for i, sh in enumerate(shots):
        if sh.get('look'):
            looks.append(sh['look'])
            continue
        a, b = starts[i], (starts[i + 1] if i + 1 < len(shots) else N + 1)
        p = next((q for q in (_src(i, (a + b) // 2), _src(i, a), _src(i, b - 1)) if q), None)
        looks.append(auto_look(Image.open(p).convert('RGB')) if p else {'tint': 'day'})
    _JOB['looks'] = looks
    print('looks:', ' '.join(f"{i}:{lk.get('tint', 'day')}" for i, lk in enumerate(looks)))
    held, missing = None, 0
    for g in range(1, N + 1):  # a frame that is not rendered yet holds the last one that is
        if _src(_shot_of(g), g):
            held = g
        else:
            missing += 1
        _JOB['held'][g] = held
    # every frame is built on its own, so all the cores build them (in order) while ffmpeg encodes
    with mp.get_context('fork').Pool(os.cpu_count() or 1) as pool:
        for buf in pool.imap(_final, range(1, N + 1), chunksize=4):
            ff.stdin.write(buf)
    ff.stdin.close()
    ff.wait()
    if missing:
        print(f'warning: {missing} frames were not rendered yet (held the last frame)')
    if _JOB['held'][1] and _JOB['held'][N]:
        seam = loop_seam(_JOB['held'][1], _JOB['held'][N])
        if seam is not None:
            print(f'loop seam: {seam:.1f} (0 = the last frame is the first frame; under ~12 reads as one take)')
    # sound: voice + score + transition whooshes + the shots' own effects
    sfx = []
    for k, s in enumerate(shots):
        if k and TRANS_SFX.get(s['trans']):
            sfx.append({'t': max(0, s['t0'] - 0.12), 'type': TRANS_SFX[s['trans']], 'gain': 0.35})
        for x in s.get('sfx', []):
            sfx.append(dict(x))
    sfx.sort(key=lambda x: x['t'])
    music = dict(meta['music']) if meta.get('music') else None
    if music and music.get('kit') == 'toon' and not music.get('keepToon'):
        music['kit'] = 'cine'  # the Rick's Clips study (Dec 2026): a continuous underscore, not sparse plucks
    cues = dict(voice=os.path.join(dirp, meta['voice']), duration=meta['duration'], start=0, end=end,
                music=music, sfx=sfx, space=meta.get('space'), ambience=meta.get('ambience'), out=os.path.join(build, 'mix.wav'))
    json.dump(cues, open(os.path.join(build, 'cues.json'), 'w'), indent=1)
    subprocess.run(['python3', '-I', os.path.join(ANIMATE, 'lib', 'audio.py'), os.path.join(build, 'cues.json')], check=True)
    outdir = os.path.join(dirp, 'out')
    os.makedirs(outdir, exist_ok=True)
    out = os.path.join(outdir, f'{slug}{"-preview" if preview else ""}.mp4')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', video, '-i', cues['out'], '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', '-movflags', '+faststart', out], check=True)
    print('done →', out)


if __name__ == '__main__':
    main(sys.argv[1:])
