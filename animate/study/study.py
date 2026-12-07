#!/usr/bin/env python3
"""Watch a video (or a whole channel) and reverse-engineer how it is made.

  python3 study/study.py video <file | url> [--out DIR] [--no-voice]
  python3 study/study.py channel <channel-url> [--out DIR] [--thumbs 60]
  python3 study/study.py summary <report-dir> [<report-dir> ...] [--out DIR]

video    one video: every cut (shot list and lengths), how much the camera moves
         and which way, the colour palette and grade, loudness, sound-effect hits,
         and, from the voice (Groq Whisper via ../transcribe.mjs), the script with
         word timings, words per minute, the hook, the pauses and whether the
         last line loops back into the first. Writes report.md, report.json,
         sheet.png (one frame per shot) and strip.png (a frame every second).
channel  a channel's uploads: titles, views and the title patterns that get the
         most views, plus every thumbnail (a contact sheet and their colours).
summary  the averages of several video reports: the "house style" in numbers.

A URL is fetched with yt-dlp, from sites that serve it. Some sites (YouTube from
cloud servers) ask for a sign-in to prove you are not a bot: the tool stops
there and says so. It never tries to get around that. On your own computer, or
with a downloaded file, it works.
Downloads and frames stay in study/.cache/ (not committed).
"""
import argparse, json, math, os, re, shutil, statistics, subprocess, sys, urllib.request
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
CACHE = HERE / '.cache'
GW, GH = 72, 128          # analysis frames (portrait): small and fast
FPS = 10                  # analysis frame rate (cuts to the nearest 0.1 s)


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, **kw)


def probe(path):
    out = run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', str(path)]).stdout
    d = json.loads(out)
    v = next((s for s in d['streams'] if s['codec_type'] == 'video'), None)
    a = next((s for s in d['streams'] if s['codec_type'] == 'audio'), None)
    fps = 0
    if v and v.get('avg_frame_rate', '0/0') != '0/0':
        n, m = v['avg_frame_rate'].split('/'); fps = float(n) / float(m or 1)
    return {'duration': float(d['format'].get('duration', 0)), 'width': v and v['width'], 'height': v and v['height'], 'fps': round(fps, 2), 'audio': bool(a)}


def fetch(src, out):
    """A local file is used as it is; a URL is downloaded with yt-dlp (720p is plenty)."""
    if os.path.exists(src):
        return Path(src)
    if not re.match(r'https?://', src):
        sys.exit(f'not a file or a URL: {src}')
    if not shutil.which('yt-dlp'):
        sys.exit('yt-dlp is not installed: pip install yt-dlp')
    tmpl = str(out / 'video.%(ext)s')
    r = subprocess.run(['yt-dlp', '-f', 'bv*[height<=720]+ba/b[height<=720]/b', '--merge-output-format', 'mp4', '-o', tmpl, '--write-info-json', '--no-playlist', src], capture_output=True, text=True)
    if r.returncode:
        msg = r.stderr.strip().splitlines()[-1] if r.stderr.strip() else 'yt-dlp failed'
        if 'not a bot' in msg or 'Sign in' in msg:
            msg += '\n(the site wants a signed-in browser here; this tool does not get around that — download the video yourself and pass the file)'
        sys.exit(msg)
    return next(p for p in out.iterdir() if p.name.startswith('video.') and p.suffix in ('.mp4', '.mkv', '.webm'))


def gray_frames(path, fps=FPS):
    raw = run(['ffmpeg', '-v', 'error', '-i', str(path), '-vf', f'fps={fps},scale={GW}:{GH}:flags=area,format=gray', '-f', 'rawvideo', '-']).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, GH, GW).astype(np.float32)


def color_frames(path, fps=2, w=90, h=160):
    raw = run(['ffmpeg', '-v', 'error', '-i', str(path), '-vf', f'fps={fps},scale={w}:{h}:flags=area,format=rgb24', '-f', 'rawvideo', '-']).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def find_cuts(g, fps=FPS):
    """Cuts and fast transitions (whips, zooms, wipes over a few frames): the picture
    0.3 s apart changes much more than it does within the shot on either side.
    Tuned on a render with a known shot list: 18 of 19 transitions found, 1 false."""
    n = len(g)
    if n < 9:
        return [], np.zeros(0)
    hist = np.stack([np.histogram(f, 16, (0, 256))[0] for f in g]).astype(np.float32) / (GW * GH)
    D = lambda a, b: float(np.abs(g[a] - g[b]).mean() + np.abs(hist[a] - hist[b]).sum() * 50)
    c, m = np.zeros(n), np.zeros(n)
    for i in range(4, n - 4):
        c[i] = D(i - 2, i + 1)
        m[i] = max(D(i - 4, i - 2), D(i + 1, i + 3))
    cuts, last = [], -9
    for i in range(4, n - 4):
        if c[i] > 1.5 * m[i] + 6 and c[i] >= c[i - 1] and c[i] >= c[i + 1] and i - last >= 3:
            cuts.append(round(i / fps, 2)); last = i
    return cuts, c


def phase_shift(a, b):
    """Global shift between two frames (camera pan/tilt), by phase correlation."""
    A, B = np.fft.fft2(a - a.mean()), np.fft.fft2(b - b.mean())
    R = A * np.conj(B); R /= np.abs(R) + 1e-6
    r = np.fft.ifft2(R).real
    y, x = np.unravel_index(np.argmax(r), r.shape)
    if y > a.shape[0] // 2: y -= a.shape[0]
    if x > a.shape[1] // 2: x -= a.shape[1]
    return x, y


def zoom_of(a, b):
    """Is the picture getting bigger (push in) or smaller (pull out)? Edge energy near the border vs the middle."""
    def ring(f):
        gy, gx = np.gradient(f); e = np.hypot(gx, gy)
        h, w = e.shape; c = e[h // 4:3 * h // 4, w // 4:3 * w // 4].mean(); return c / (e.mean() + 1e-6)
    return ring(b) - ring(a)


def motion(g, cuts, fps=FPS):
    """Per shot: how much the picture moves (0 = locked off) and the main camera move."""
    edges = [0] + [int(round(c * fps)) for c in cuts] + [len(g)]
    shots = []
    for a, b in zip(edges, edges[1:]):
        seg = g[a:b]
        if len(seg) < 3:
            shots.append({'move': 'flash', 'energy': 0, 'pan': [0, 0]}); continue
        diffs = np.abs(np.diff(seg, axis=0)).mean(axis=(1, 2))
        sx = sy = zz = 0.0
        for i in range(0, len(seg) - 1, 2):
            x, y = phase_shift(seg[i], seg[i + 1]); sx += x; sy += y
            zz += zoom_of(seg[i], seg[i + 1])
        n = max(1, (len(seg) - 1) // 2)
        sx, sy, zz = sx / n, sy / n, zz / n
        energy = float(np.median(diffs))
        if energy < 0.6: kind = 'still'
        elif abs(sx) > 0.35 or abs(sy) > 0.35: kind = 'pan ' + ('left' if sx > 0 else 'right') if abs(sx) >= abs(sy) else 'tilt ' + ('up' if sy > 0 else 'down')
        elif abs(zz) > 0.004: kind = 'push in' if zz < 0 else 'pull out'
        else: kind = 'drift'
        shots.append({'move': kind, 'energy': round(energy, 2), 'pan': [round(sx, 2), round(sy, 2)]})
    return shots


def palette(cf, k=6, iters=12):
    """The main colours (k-means on pixels), the grade (brightness, saturation, warmth, contrast)."""
    px = cf.reshape(-1, 3).astype(np.float32)
    rng = np.random.default_rng(3)
    px = px[rng.choice(len(px), min(len(px), 40000), replace=False)]
    cent = px[rng.choice(len(px), k, replace=False)]
    for _ in range(iters):
        lab = np.argmin(((px[:, None, :] - cent[None]) ** 2).sum(-1), axis=1)
        cent = np.stack([px[lab == j].mean(0) if np.any(lab == j) else cent[j] for j in range(k)])
    share = np.bincount(lab, minlength=k) / len(lab)
    order = np.argsort(-share)
    mx, mn = px.max(1), px.min(1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    lum = 0.2126 * px[:, 0] + 0.7152 * px[:, 1] + 0.0722 * px[:, 2]
    return {
        'colors': [{'hex': '#%02x%02x%02x' % tuple(int(v) for v in cent[j]), 'share': round(float(share[j]), 3)} for j in order],
        'brightness': round(float(lum.mean() / 255), 3), 'contrast': round(float(lum.std() / 255), 3),
        'saturation': round(float(sat.mean()), 3), 'warmth': round(float((px[:, 0] - px[:, 2]).mean() / 255), 3),
    }


def audio_stats(path):
    """Loudness (EBU R128) and sound hits per second (onsets in the spectrum)."""
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    lufs = float(m[-1]) if m else None
    raw = run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', '16000', '-f', 's16le', '-']).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    if len(x) < 16000:
        return {'lufs': lufs, 'onsets': [], 'onsetsPerSec': 0}
    hop, win = 256, 1024
    n = (len(x) - win) // hop
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    spec = np.abs(np.fft.rfft(x[idx] * np.hanning(win), axis=1))
    flux = np.maximum(0, np.diff(np.log1p(spec * 10), axis=0)).sum(1)
    thr = np.convolve(flux, np.ones(31) / 31, 'same') * 1.6 + flux.std() * 0.5
    peaks = [i for i in range(1, len(flux) - 1) if flux[i] > thr[i] and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]]
    times, last = [], -1
    for i in peaks:
        t = (i + 1) * hop / 16000
        if t - last > 0.12: times.append(round(t, 2)); last = t
    return {'lufs': lufs, 'onsets': times, 'onsetsPerSec': round(len(times) / (len(x) / 16000), 2)}


def transcript(path, out):
    """The voice-over as words with timings (Groq Whisper through ../transcribe.mjs)."""
    wav = out / 'voice.mp3'
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-vn', '-ac', '1', '-ar', '16000', '-b:a', '64k', str(wav)])
    js = ("import('" + (HERE.parent / 'transcribe.mjs').as_posix() + "').then(async m => { const r = await m.transcribe(process.argv[1]); "
          "process.stdout.write(JSON.stringify(r)); }).catch(e => { console.error(e.message); process.exit(1); })")
    env = {**os.environ, 'NODE_USE_ENV_PROXY': '1'}
    r = subprocess.run(['node', '--input-type=module', '-e', js, str(wav)], capture_output=True, text=True, env=env)
    if r.returncode:
        return {'error': (r.stderr.strip() or 'transcription failed')[-300:]}
    d = json.loads(r.stdout)
    return {'text': d.get('text', ''), 'words': d.get('words', [])}


def sentences(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.!?]["”’)]*$', w['w']):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return [{'text': ' '.join(x['w'] for x in s), 'start': s[0]['start'], 'end': s[-1]['end']} for s in out]


LOOP_HINTS = re.compile(r"(and that'?s (why|how)|which is why|because|so|that'?s|this is|and|but|until|then)\W*$", re.I)


def voice_stats(tr, duration):
    words = tr.get('words') or []
    if not words:
        return {}
    ss = sentences(words)
    spoken = words[-1]['end'] - words[0]['start']
    gaps = [b['start'] - a['end'] for a, b in zip(words, words[1:])]
    first, last = ss[0], ss[-1]
    norm = lambda s: set(re.findall(r"[a-z']+", s.lower())) - {'the', 'a', 'an', 'and', 'to', 'of', 'is', 'it', 'in', 'that', 'this'}
    overlap = len(norm(first['text']) & norm(last['text'])) / max(1, len(norm(first['text'])))
    ends_open = not re.search(r'[.!?]["”’)]*$', words[-1]['w']) or bool(LOOP_HINTS.search(last['text'].rstrip('.!?')))
    return {
        'words': len(words), 'wpm': round(len(words) / max(spoken, 1e-6) * 60), 'voiceStart': round(words[0]['start'], 2),
        'voiceEnd': round(words[-1]['end'], 2), 'tail': round(duration - words[-1]['end'], 2),
        'hook': first['text'], 'hookSeconds': round(first['end'] - first['start'], 2), 'hookWords': len(first['text'].split()),
        'sentences': len(ss), 'wordsPerSentence': round(len(words) / max(1, len(ss)), 1),
        'pausesOver300ms': sum(g > 0.3 for g in gaps), 'longestPause': round(max(gaps or [0]), 2),
        'lastLine': last['text'], 'loop': {'endsOpen': ends_open, 'sharesWordsWithHook': round(overlap, 2), 'likely': ends_open or overlap >= 0.4},
        'questions': sum(s['text'].endswith('?') for s in ss),
    }


def frame_at(path, t, w=270, h=480):
    raw = run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t):.3f}', '-i', str(path), '-frames:v', '1', '-vf', f'scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout
    if len(raw) < w * h * 3:
        return np.zeros((h, w, 3), np.uint8)
    return np.frombuffer(raw, np.uint8)[:w * h * 3].reshape(h, w, 3)


def grid(tiles, labels, cols, out, title=''):
    from PIL import Image, ImageDraw
    if not tiles:
        return
    h, w = tiles[0].shape[:2]
    rows = math.ceil(len(tiles) / cols)
    top = 40 if title else 0
    img = Image.new('RGB', (cols * w, rows * (h + 22) + top), (18, 18, 18))
    d = ImageDraw.Draw(img)
    if title: d.text((8, 12), title, fill=(255, 220, 120))
    for i, (t, l) in enumerate(zip(tiles, labels)):
        x, y = (i % cols) * w, top + (i // cols) * (h + 22)
        img.paste(Image.fromarray(t), (x, y)); d.text((x + 4, y + h + 4), l, fill=(230, 230, 230))
    img.save(out)


def study_video(src, out, voice=True):
    out.mkdir(parents=True, exist_ok=True)
    path = fetch(src, out)
    info = probe(path)
    g = gray_frames(path)
    cuts, _ = find_cuts(g)
    starts = [0.0] + cuts
    ends = cuts + [info['duration']]
    shots = motion(g, cuts)
    for i, s in enumerate(shots):
        s['start'], s['end'] = round(starts[i], 2), round(ends[i], 2); s['len'] = round(ends[i] - starts[i], 2)
    lens = [s['len'] for s in shots if s['len'] > 0.15]
    cf = color_frames(path)
    rep = {
        'source': src, 'file': str(path), **info,
        'cuts': cuts, 'shots': shots,
        'pacing': {'shots': len(shots), 'cutsPerMin': round(len(cuts) / max(info['duration'], 1e-6) * 60, 1),
                   'avgShot': round(statistics.mean(lens), 2) if lens else 0, 'medianShot': round(statistics.median(lens), 2) if lens else 0,
                   'cutsInFirst3s': sum(c < 3 for c in cuts), 'longestShot': round(max(lens or [0]), 2),
                   'moving': round(sum(s['move'] not in ('still', 'flash') for s in shots) / max(1, len(shots)), 2),
                   'moves': {k: sum(s['move'] == k for s in shots) for k in sorted({s['move'] for s in shots})}},
        'look': palette(cf) if len(cf) else {},
        'audio': audio_stats(path) if info['audio'] else {},
    }
    if voice and info['audio']:
        tr = transcript(path, out)
        rep['transcript'] = tr
        rep['voice'] = voice_stats(tr, info['duration'])
    # contact sheets: one frame per shot, and one every second
    tiles = [frame_at(path, (s['start'] + s['end']) / 2) for s in shots[:60]]
    grid(tiles, [f"{s['start']:.1f}s {s['move']}" for s in shots[:60]], 6, out / 'sheet.png', Path(src).name[:80])
    n = int(info['duration'])
    strip = [frame_at(path, t + 0.5, 180, 320) for t in range(min(n, 60))]
    grid(strip, [f'{t}s' for t in range(len(strip))], 10, out / 'strip.png')
    (out / 'report.json').write_text(json.dumps(rep, indent=1))
    (out / 'report.md').write_text(report_md(rep))
    return rep


def report_md(r):
    p, lk, au, vo = r['pacing'], r.get('look', {}), r.get('audio', {}), r.get('voice', {})
    L = [f"# Study: {r['source']}", '', f"{r['width']}×{r['height']}, {r['fps']} fps, {r['duration']:.1f} s", '',
         '## Pacing', f"- {p['shots']} shots, {p['cutsPerMin']} cuts a minute, average shot {p['avgShot']} s (median {p['medianShot']} s, longest {p['longestShot']} s)",
         f"- cuts in the first 3 s: {p['cutsInFirst3s']}", f"- shots where the camera moves: {int(p['moving'] * 100)}% — {p['moves']}", '',
         '## Look', f"- brightness {lk.get('brightness')}, contrast {lk.get('contrast')}, saturation {lk.get('saturation')}, warmth {lk.get('warmth')}",
         '- palette: ' + ', '.join(f"{c['hex']} ({int(c['share'] * 100)}%)" for c in lk.get('colors', [])), '']
    if au:
        L += ['## Sound', f"- loudness {au.get('lufs')} LUFS, {au.get('onsetsPerSec')} sound hits a second", '']
    if vo:
        L += ['## Voice-over', f"- {vo['words']} words, {vo['wpm']} words a minute, {vo['sentences']} sentences (~{vo['wordsPerSentence']} words each), {vo['questions']} questions",
              f"- voice starts at {vo['voiceStart']} s and ends {vo['tail']} s before the end; {vo['pausesOver300ms']} pauses over 0.3 s (longest {vo['longestPause']} s)",
              f"- hook ({vo['hookSeconds']} s, {vo['hookWords']} words): \"{vo['hook']}\"", f"- last line: \"{vo['lastLine']}\"",
              f"- loop ending: {'likely' if vo['loop']['likely'] else 'no'} (ends open: {vo['loop']['endsOpen']}, shares {int(vo['loop']['sharesWordsWithHook'] * 100)}% of the hook's words)", '']
        if r.get('transcript', {}).get('text'):
            L += ['## Script', r['transcript']['text'], '']
    elif r.get('transcript', {}).get('error'):
        L += ['## Voice-over', f"- not transcribed: {r['transcript']['error']}", '']
    L += ['## Shot list', '| # | start | length | camera |', '|---|---|---|---|'] + [f"| {i + 1} | {s['start']} | {s['len']} | {s['move']} |" for i, s in enumerate(r['shots'])]
    return '\n'.join(L) + '\n'


# ---------------- channel ----------------
PATTERNS = [
    ('Why …', r'^why\b'), ('How …', r'^how\b'), ('What …', r'^what\b'), ('The X That/Who …', r'^the\b.*\b(that|who|which|nobody|everyone)\b'),
    ('The X …', r'^the\b'), ('Levels of …', r'^levels? of\b'), ('X vs Y', r'\bvs\.?\b'), ('What if …', r'^what if\b'),
    ('emoji / meme', r'[\U0001F300-\U0001FAFF]'), ('#shorts tag', r'#shorts'), ('number', r'\d'),
]


def study_channel(url, out, thumbs=60):
    out.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(['yt-dlp', '--flat-playlist', '--print', '%(id)s\t%(view_count)s\t%(duration)s\t%(title)s', url], capture_output=True, text=True)
    rows = []
    for line in r.stdout.splitlines():
        p = line.split('\t')
        if len(p) < 4: continue
        rows.append({'id': p[0], 'views': int(p[1]) if p[1].isdigit() else None, 'duration': float(p[2]) if p[2] not in ('NA', 'None') else None, 'title': p[3]})
    if not rows:
        sys.exit((r.stderr.strip().splitlines() or ['no uploads found'])[-1])
    views = [x['views'] for x in rows if x['views']]
    pats = []
    for name, rx in PATTERNS:
        m = [x for x in rows if re.search(rx, x['title'], re.I) and x['views']]
        if m: pats.append({'pattern': name, 'videos': len(m), 'medianViews': int(statistics.median(x['views'] for x in m)), 'share': round(len(m) / len(rows), 2)})
    pats.sort(key=lambda p: -p['medianViews'])
    lens = [len(x['title'].split()) for x in rows]
    top = sorted([x for x in rows if x['views']], key=lambda x: -x['views'])
    # thumbnails (public images): the portrait cover of a short, else the wide one
    tdir = out / 'thumbs'; tdir.mkdir(exist_ok=True)
    tiles, labels = [], []
    from PIL import Image
    for x in top[:thumbs]:
        f = tdir / (x['id'] + '.jpg')
        if not f.exists():
            for name in ('oar2.jpg', 'hq720.jpg', 'hqdefault.jpg'):
                try:
                    with urllib.request.urlopen(f"https://i.ytimg.com/vi/{x['id']}/{name}", timeout=20) as resp: data = resp.read()
                    if len(data) > 2000: f.write_bytes(data); break
                except Exception:
                    continue
        if f.exists():
            im = Image.open(f).convert('RGB'); im.thumbnail((180, 320))
            canvas = Image.new('RGB', (180, 320), (18, 18, 18)); canvas.paste(im, ((180 - im.width) // 2, (320 - im.height) // 2))
            tiles.append(np.asarray(canvas)); labels.append(f"{x['views'] / 1e6:.1f}M")
    grid(tiles, labels, 10, out / 'thumbs.png', f'{url} — top {len(tiles)} by views')
    look = palette(np.stack(tiles)) if tiles else {}
    rep = {'url': url, 'uploads': len(rows), 'views': {'total': sum(views), 'median': int(statistics.median(views)) if views else 0, 'max': max(views or [0])},
           'titleWords': {'mean': round(statistics.mean(lens), 1), 'median': statistics.median(lens)}, 'patterns': pats, 'top': top[:30], 'thumbLook': look, 'all': rows}
    (out / 'channel.json').write_text(json.dumps(rep, indent=1))
    L = [f'# Channel study: {url}', '', f"{len(rows)} uploads, median {rep['views']['median']:,} views, best {rep['views']['max']:,}", '',
         f"Titles: {rep['titleWords']['mean']} words on average", '', '## Title patterns (by median views)', '| pattern | videos | share | median views |', '|---|---|---|---|']
    L += [f"| {p['pattern']} | {p['videos']} | {int(p['share'] * 100)}% | {p['medianViews']:,} |" for p in pats]
    L += ['', '## Top 30', ''] + [f"{i + 1}. {x['title']} — {x['views']:,}" for i, x in enumerate(top[:30])]
    if look:
        L += ['', '## Thumbnails', f"brightness {look['brightness']}, contrast {look['contrast']}, saturation {look['saturation']}, warmth {look['warmth']}",
              'palette: ' + ', '.join(f"{c['hex']} ({int(c['share'] * 100)}%)" for c in look['colors'])]
    (out / 'channel.md').write_text('\n'.join(L) + '\n')
    return rep


# ---------------- summary ----------------
def summary(dirs, out):
    reps = [json.loads((Path(d) / 'report.json').read_text()) for d in dirs if (Path(d) / 'report.json').exists()]
    if not reps:
        sys.exit('no report.json in those folders')
    def avg(f):
        v = [f(r) for r in reps]; v = [x for x in v if x is not None]
        return round(statistics.mean(v), 2) if v else None
    s = {'videos': len(reps), 'duration': avg(lambda r: r['duration']), 'cutsPerMin': avg(lambda r: r['pacing']['cutsPerMin']),
         'avgShot': avg(lambda r: r['pacing']['avgShot']), 'cutsInFirst3s': avg(lambda r: r['pacing']['cutsInFirst3s']), 'moving': avg(lambda r: r['pacing']['moving']),
         'wpm': avg(lambda r: r.get('voice', {}).get('wpm')), 'words': avg(lambda r: r.get('voice', {}).get('words')), 'hookSeconds': avg(lambda r: r.get('voice', {}).get('hookSeconds')),
         'loopShare': avg(lambda r: (1 if r['voice']['loop']['likely'] else 0) if r.get('voice') else None), 'lufs': avg(lambda r: r.get('audio', {}).get('lufs')),
         'hitsPerSec': avg(lambda r: r.get('audio', {}).get('onsetsPerSec')), 'saturation': avg(lambda r: r.get('look', {}).get('saturation')), 'brightness': avg(lambda r: r.get('look', {}).get('brightness'))}
    out.mkdir(parents=True, exist_ok=True)
    (out / 'summary.json').write_text(json.dumps(s, indent=1))
    print(json.dumps(s, indent=1))
    return s


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('mode', choices=['video', 'channel', 'summary'])
    ap.add_argument('src', nargs='+')
    ap.add_argument('--out')
    ap.add_argument('--no-voice', action='store_true')
    ap.add_argument('--thumbs', type=int, default=60)
    a = ap.parse_args()
    slug = re.sub(r'[^A-Za-z0-9_-]+', '-', a.src[0].rstrip('/').split('/')[-1].split('?')[0])[-60:] or 'video'
    out = Path(a.out) if a.out else CACHE / slug
    if a.mode == 'video':
        r = study_video(a.src[0], out, voice=not a.no_voice)
        print((out / 'report.md').read_text()); print(f'→ {out}')
    elif a.mode == 'channel':
        study_channel(a.src[0], out, a.thumbs); print((out / 'channel.md').read_text()); print(f'→ {out}')
    else:
        summary(a.src, Path(a.out) if a.out else CACHE / 'summary')


if __name__ == '__main__':
    main()
