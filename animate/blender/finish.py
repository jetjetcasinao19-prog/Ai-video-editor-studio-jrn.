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


def grade(im):
    """The reference look (study of two Rick's Clips shorts, Dec 2026): a little more colour and contrast, bloom that
    makes the sun, lamps, LEDs and chrome glow, cool blue-ish shadows against warm highlights, a soft vignette."""
    im = ImageEnhance.Color(im).enhance(1.12)
    im = ImageEnhance.Contrast(im).enhance(1.05)
    W, H = im.size
    if im.size not in _VIG:
        yy, xx = np.mgrid[0:H, 0:W]
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 1.414
        _VIG[im.size] = (1 - 0.28 * np.clip((r - 0.45) / 0.55, 0, 1) ** 1.6)[..., None].astype(np.float32)
    a = np.asarray(im, dtype=np.float32)
    # bloom: only the brightest parts, blurred wide at quarter size and added back
    hi = np.clip((a - 196.0) / 59.0, 0, 1) ** 1.5 * a
    small = Image.fromarray(np.clip(hi, 0, 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    glow = np.asarray(small.filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR), dtype=np.float32)
    a = a + 0.42 * glow
    # split tone: shadows lean cool, highlights lean warm
    lum = (a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114)[..., None] / 255.0
    sh, hl = np.clip(1 - lum / 0.45, 0, 1), np.clip((lum - 0.55) / 0.45, 0, 1)
    a = a + sh * np.array([-5.0, 0.0, 9.0], dtype=np.float32) + hl * np.array([6.0, 3.0, -5.0], dtype=np.float32)
    a = a * _VIG[im.size]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def load(path, size):
    im = Image.open(path).convert('RGB')
    if im.size != size:
        im = im.resize(size, Image.LANCZOS)
    return grade(im)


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
    return load(p, _JOB['size']) if p else None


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
    cues = dict(voice=os.path.join(dirp, meta['voice']), duration=meta['duration'], start=0, end=end,
                music=meta.get('music'), sfx=sfx, space=meta.get('space'), ambience=meta.get('ambience'), out=os.path.join(build, 'mix.wav'))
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
