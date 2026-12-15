#!/usr/bin/env python3
"""Render a 2.5D STICKMAN CARTOON short (projects/<slug>/story.js).

  python3 origin3d/make.py projects/<slug>                   frames → soundtrack → MP4 → motion check → frame check → review sheet
  python3 origin3d/make.py projects/<slug> --draft           quick look: half size, no depth blur, no supersampling (about 4× faster)
  python3 origin3d/make.py projects/<slug> --stills 0,4.5    stills only (seconds), into build/stills
  python3 origin3d/make.py projects/<slug> --sheet           one still in the middle of every shot → build/sheet.jpg
  python3 origin3d/make.py projects/<slug> --check           faces cut by the frame edge, captions on faces, dark frames
  python3 origin3d/make.py projects/<slug> --thumb 2.4 --text "COKE LIED?"   a thumbnail → out/<slug>-thumb.jpg
  options: --variant B (the story's other hook: S.variant), --lang es (words-es.json + voice-es.mp3),
           --platform youtube|tiktok|reels|square (caption height), --w 1080, --from S --to S
A stopped render picks up where it stopped (frames already drawn are kept, per version).
"""
import shutil, argparse, base64, json, os, socket, subprocess, sys, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--stills'); ap.add_argument('--sheet', action='store_true'); ap.add_argument('--check', action='store_true'); ap.add_argument('--shots', action='store_true')
ap.add_argument('--draft', action='store_true'); ap.add_argument('--variant', default='A'); ap.add_argument('--lang', default=''); ap.add_argument('--platform', default='youtube')
ap.add_argument('--frames-only', action='store_true', help='draw frames (with --from/--to) and stop: the cloud renders one piece per machine'); ap.add_argument('--thumb', type=float); ap.add_argument('--text', default='')
ap.add_argument('--w', type=int); ap.add_argument('--from', dest='t0', type=float, default=0); ap.add_argument('--to', dest='t1', type=float)
A = ap.parse_args()
W = A.w or (540 if A.draft else 1080)
proj = os.path.relpath(os.path.abspath(A.project), ROOT); P = lambda *x: os.path.join(ROOT, proj, *x)
build = P('build'); os.makedirs(build, exist_ok=True)
# (9) the voice's loudness, 60 values a second, so the mouths open with the real sound (build/env.json)
def _env():
    import numpy as _np
    v = P('voice' + (f'-{A.lang}' if A.lang else '') + '.mp3'); e = os.path.join(build, 'env' + (f'-{A.lang}' if A.lang else '') + '.json')
    if not os.path.exists(v) or (os.path.exists(e) and os.path.getmtime(e) > os.path.getmtime(v)): return
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-ac', '1', '-ar', '6000', '-f', 'f32le', '-'], capture_output=True).stdout
    x = _np.frombuffer(raw, dtype=_np.float32); hop = 100; n = len(x) // hop
    r = _np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)); r = _np.convolve(r, _np.ones(3) / 3, 'same'); top = _np.percentile(r, 99.5) or 1
    json.dump({'fps': 60, 'v': [round(float(min(1, (a / top) ** 1.3)), 3) for a in r]}, open(e, 'w'))
try: _env()
except Exception as ex: print('note: no voice loudness (mouths use the word timing):', ex)
tag = ''.join(f'-{x}' for x in (('draft' if A.draft else ''), (A.variant if A.variant != 'A' else ''), A.lang, (A.platform if A.platform != 'youtube' else '')) if x)
q = f'p={proj}&w={W}&v={A.variant}&lang={A.lang}&platform={A.platform}' + ('&ss=1&dof=0' if A.draft else '')

def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

port = free_port()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(.8)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        g = b.new_page(viewport={'width': 400, 'height': 700}); errs = []
        g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        g.goto(f'http://127.0.0.1:{port}/origin3d/film.html?{q}')
        try: g.wait_for_function('window.ready || window.failed', timeout=180000)
        except Exception: sys.exit('the film did not load: ' + '; '.join(errs[:5]))
        if g.evaluate('window.failed'): sys.exit('the film did not load: ' + '; '.join(errs[:5]))
        total = g.evaluate('window.TOTAL'); fps = g.evaluate('window.FPS')
        if A.shots:   # every shot: start, length, size, set, automatic angle — then the notes
            r = g.evaluate('window.shotReport()')
            for x in r['rows']: print(f"{x['t']:6.2f}  {x['len']:4.1f}s  {x['size']:7} {x.get('set') or '':9} {x.get('auto') or ''}")
            print('\n'.join(r['notes'])); sys.exit(0)
        grab = lambda js: base64.b64decode(g.evaluate(js).split(',')[1])
        save = lambda path, n: open(path, 'wb').write(grab(f'window.frame({n})'))
        if A.check:
            d = os.path.join(build, 'check'); os.makedirs(d, exist_ok=True); bad = 0; report = []
            rep = g.evaluate('window.shotReport()')
            for x in rep['notes']: report.append('  ' + x)
            print('shots: ' + ' · '.join(f"{r['t']:.1f}s {r['size']}" for r in rep['rows']))
            for n in range(0, total, max(1, fps // 2)):
                iss = g.evaluate(f'window.check({n})')
                if iss:
                    bad += 1; open(os.path.join(d, f'{n / fps:06.2f}.jpg'), 'wb').write(grab('document.getElementById("c").toDataURL("image/jpeg", .8)'))
                    for x in iss: report.append(f'{n / fps:5.1f} s  {x}')
            print('\n'.join('  ' + r for r in report))
            print(f'frame check: {bad} of {len(range(0, total, max(1, fps // 2)))} checked frames have a problem, {len(rep["notes"])} shot notes' if bad or rep['notes'] else 'frame check: ok')
            open(os.path.join(build, 'check.txt'), 'w').write('\n'.join(report) or 'ok')
            sys.exit(0)
        if A.thumb is not None:
            os.makedirs(P('out'), exist_ok=True); out = P('out', f'{os.path.basename(proj)}{tag}-thumb.jpg')
            open(out, 'wb').write(grab(f'window.thumb({round(A.thumb * fps)}, {json.dumps(A.text)})')); print(out); sys.exit(0)
        if A.stills or A.sheet:
            d = os.path.join(build, 'stills'); os.makedirs(d, exist_ok=True)
            if A.sheet:
                cuts = [0] + [c[0] for c in g.evaluate('window.AUDIO.cuts')] + [total / fps]
                times = [round((a + b) / 2, 2) for a, b in zip(cuts, cuts[1:])]
            else: times = [float(x) for x in A.stills.split(',')]
            files = []
            for s in times:
                f = os.path.join(d, f'still-{s:06.2f}.jpg'); save(f, min(total - 1, round(s * fps))); files.append(f); print(f)
            if A.sheet:
                cols = 6; args = sum([['-i', f] for f in files], [])
                fl = ''.join(f'[{i}]scale=270:-1,drawtext=text=\'{times[i]}s\':x=8:y=8:fontsize=26:fontcolor=yellow:borderw=2[v{i}];' for i in range(len(files)))
                lay = '|'.join(f'{(i % cols) * 270}_{(i // cols) * 480}' for i in range(len(files)))
                subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', fl + ''.join(f'[v{i}]' for i in range(len(files))) + f'xstack=inputs={len(files)}:layout={lay}:fill=black', '-frames:v', '1', os.path.join(build, 'sheet.jpg')], check=True)
                print(os.path.join(build, 'sheet.jpg'))
            if errs: print('page errors:', errs[:5])
            sys.exit(0)
        json.dump(g.evaluate('window.AUDIO'), open(os.path.join(build, 'audio.json'), 'w'))
        # preflight: stop now (not after a long render) on a sound name audio.py doesn't know; warn about repeated cue words
        import re as _re
        _src = open(os.path.join(HERE, 'audio.py')).read(); _src = _src[_src.find('def S(kind):'):_src.find("raise SystemExit('unknown sfx")] if 'def S(kind):' in _src else _src; _known = set(_re.findall(r"kind == '([a-z]+)'", _src)); _pre = set(_re.findall(r"kind.startswith\('([a-z]+)", _src))   # only the sound effects section, not the voice effects (radio, phone, echo…)
        _sd = os.path.join(HERE, 'sfx'); _known |= {os.path.splitext(f)[0] for f in (os.listdir(_sd) if os.path.isdir(_sd) else [])}
        _bad = sorted({x[1] for x in g.evaluate('window.AUDIO.sfx') if isinstance(x[1], str) and x[1] not in _known and x[1].split(':')[0] not in _pre})
        if _bad: raise SystemExit('unknown sound name(s) in sfx: ' + ', '.join(_bad) + '\n  known: ' + ' '.join(sorted(_known)))
        for c in g.evaluate('window.CUEWARN || []'): print(f"note: the cue word '{c['w']}' is spoken {len(c['times'])} times {c['times']} — the first is used; give a number of seconds if you meant another")
        fd = os.path.join(build, 'frames' + tag); os.makedirs(fd, exist_ok=True)
        if A.variant != 'A' and not A.draft:   # a hook variant: copy the A frames after the first 3 s, draw only the opening
            fa = os.path.join(build, 'frames' + tag.replace('-' + A.variant, '')); keep = round(3.0 * fps)
            if os.path.isdir(fa):
                for f in os.listdir(fa):
                    if f.endswith('.jpg') and int(f[:5]) >= keep and not os.path.exists(os.path.join(fd, f)):
                        try: os.link(os.path.join(fa, f), os.path.join(fd, f))
                        except OSError: shutil.copy(os.path.join(fa, f), os.path.join(fd, f))
        story_meta2 = g.evaluate('window.META'); json.dump(story_meta2, open(os.path.join(build, 'meta' + tag + '.json'), 'w'))
        n0, n1 = round(A.t0 * fps), round(A.t1 * fps) if A.t1 else total
        t = time.time(); done = 0
        for n in range(n0, n1):
            f = os.path.join(fd, f'{n:05d}.jpg')
            if os.path.exists(f): continue
            save(f + '.tmp', n); os.replace(f + '.tmp', f); done += 1
            if done % 60 == 0: print(f'  {n + 1}/{n1} frames, {time.time() - t:.0f} s', flush=True)
        print(f'{done} frames drawn in {time.time() - t:.0f} s')
        if errs: print('page errors:', errs[:5])
        b.close()
        if A.frames_only: sys.exit(0)
finally:
    srv.terminate()

story_meta = json.loads(subprocess.run(['node', '-e', f"import('{os.path.join(ROOT, proj, 'story.js')}').then(m => console.log(JSON.stringify({{voice: m.meta.voice, slug: m.meta.slug}})))"], capture_output=True, text=True, check=True).stdout)
voice = story_meta['voice'] if not A.lang else story_meta['voice'].replace('.mp3', f'-{A.lang}.mp3')
subprocess.run([sys.executable, os.path.join(HERE, 'audio.py'), P(), voice], check=True)
os.makedirs(P('out'), exist_ok=True); out = P('out', story_meta['slug'] + tag + '.mp4')
# a clean master: YouTube re-compresses every upload, so more detail in = more detail out (animation tuning, CRF 16, slow preset)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-start_number', str(n0), '-i', os.path.join(fd, '%05d.jpg'), '-i', os.path.join(build, 'mix.wav'),
                '-frames:v', str(n1 - n0), '-vf', 'unsharp=5:5:0.35:5:5:0' if not A.draft else 'null', '-c:v', 'libx264', '-preset', 'slow' if not A.draft else 'veryfast', '-tune', 'animation', '-x264-params', 'aq-mode=3:aq-strength=0.9', '-crf', '16' if not A.draft else '26', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                '-shortest', '-movflags', '+faststart', out + '.tmp.mp4'], check=True)
os.replace(out + '.tmp.mp4', out); print('done →', out)
qa = subprocess.run([sys.executable, os.path.join(ROOT, 'qa.py'), out], capture_output=True, text=True).stdout; print(qa)
ck = [] if A.draft else subprocess.run([sys.executable, os.path.abspath(__file__), A.project, '--check', '--w', '540', '--variant', A.variant, '--lang', A.lang, '--platform', A.platform], capture_output=True, text=True).stdout.strip().splitlines()
print('\n'.join(ck))
if not A.draft:   # (5) the quality score after every full render, logged in content/quality-log.md
    import re as _re, datetime as _dt
    num = lambda pat: (lambda m: float(m.group(1)) if m else None)(_re.search(pat, qa))
    motion, still, seam = num(r'median[^\d]*([\d.]+)\s*%'), num(r'still[^\d]*([\d.]+)\s*%'), num(r'seam[^\d]*([\d.]+)')
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout or 0)
    sh = subprocess.run([sys.executable, os.path.abspath(__file__), A.project, '--shots', '--w', '180', '--variant', A.variant], capture_output=True, text=True).stdout.splitlines()
    notes = [l for l in sh if _re.match(r'^\s*[\d.–]+ s', l) and ':' in l and not _re.match(r'^\s*[\d.]+\s+[\d.]+s\s', l)]
    issues = [l for l in ck if _re.match(r'^\s*[\d.]+ s  ', l)]   # frame problems only (the shot notes are counted below)
    mp = os.path.join(build, 'meta' + tag + '.json'); Mq = json.load(open(mp)) if os.path.exists(mp) else {}
    why = []
    if motion is not None and motion < 8: why.append((20, f'motion {motion:.0f} % (aim 15 %): faster camera moves, more acting, shorter graphics'))
    elif motion is not None and motion < 12: why.append((10, f'motion {motion:.0f} % (aim 15 %): faster camera moves, shorter graphics'))
    if still is not None and still > 3: why.append((10, f'{still:.1f} % nearly still frames: no graphic over 2.5 s, keep cameras moving'))
    if seam is not None and seam > 25: why.append((10, f'loop seam {seam:.0f}: end on the first shot framing'))
    elif seam is not None and seam > 15: why.append((4, f'loop seam {seam:.0f} (aim under 15)'))
    if issues: why.append((min(15, 3 * len(issues)), f'{len(issues)} frame problem(s): faces cut, captions on faces, dark frames'))
    blk = [n for n in notes if 'blocked' in n]; gap = [n for n in notes if 'no surprise' in n]; rest = [n for n in notes if n not in blk and n not in gap]
    if blk: why.append((min(15, 5 * len(blk)), f'{len(blk)} blocked view(s)'))
    if gap: why.append((min(10, 5 * len(gap)), f'{len(gap)} stretch(es) over 8 s with no surprise'))
    if rest: why.append((min(10, 2 * len(rest)), f'{len(rest)} shot note(s): repeating sizes or angles, long shots, no face in the first frame'))
    if not Mq.get('hook'): why.append((5, 'no hook card (meta.hook)'))
    if not Mq.get('question'): why.append((2, 'no pinned-comment question (meta.question)'))
    if dur and not 30 <= dur <= 59.9: why.append((10, f'{dur:.1f} s is outside 30-59 s'))
    score = 100 - sum(n for n, _ in why); grade = 'A' if score >= 90 else 'B' if score >= 80 else 'C' if score >= 70 else 'D'
    why.sort(reverse=True); print(f'\nQUALITY SCORE {score}/100 ({grade})'); [print(f'  -{n:<3} {w}') for n, w in why]
    lg = os.path.join(ROOT, '..', 'content', 'quality-log.md')
    if not os.path.exists(lg): open(lg, 'w').write('# 2.5D short quality log\n\nOne row per full render (written by make.py). Before a new short, read the last rows: the most common reasons are what to fix first.\n\n| Date | Short | Length | Motion % | Still % | Seam | Score | Main reasons |\n|---|---|---|---|---|---|---|---|\n')
    fmt = lambda v: '-' if v is None else f'{v:g}'
    open(lg, 'a').write(f"| {_dt.date.today()} | {story_meta['slug']}{tag} | {dur:.1f} s | {fmt(motion)} | {fmt(still)} | {fmt(seam)} | {score} {grade} | {'; '.join(w.split(':')[0] for _, w in why[:3]) or 'none'} |\n")
# the review sheet: frames every 2 s + the checks, one image to approve from a phone
frames = sorted(os.listdir(fd)); pick = [os.path.join(fd, frames[i]) for i in range(0, len(frames), 60)][:24]
if pick:
    from PIL import Image, ImageDraw, ImageFont
    cols = 6; tw, th = 180, 320; rows = (len(pick) + cols - 1) // cols; lines = (qa + '\n' + '\n'.join(ck)).strip().splitlines()[:18]
    sheet = Image.new('RGB', (cols * tw, rows * th + 30 + 22 * len(lines)), '#17110f'); dr = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
    except Exception: font = ImageFont.load_default()
    for i, f in enumerate(pick):
        im = Image.open(f).resize((tw, th)); sheet.paste(im, ((i % cols) * tw, (i // cols) * th)); dr.text(((i % cols) * tw + 6, (i // cols) * th + 4), f'{i * 2} s', fill='yellow', font=font)
    for j, l in enumerate(lines): dr.text((10, rows * th + 12 + j * 22), l.strip(), fill='white', font=font)
    rv = P('out', story_meta['slug'] + tag + '-review.jpg'); sheet.save(rv, quality=85); print('review sheet →', rv)
# (10) the thumbnail and (11) the post copy, made with every full render
if not A.draft:
    M = json.load(open(os.path.join(build, 'meta' + tag + '.json'))) if os.path.exists(os.path.join(build, 'meta' + tag + '.json')) else {}
    txt = M.get('thumbText') or (M.get('hookB') if A.variant == 'B' else None) or M.get('hook') or ''
    subprocess.run([sys.executable, os.path.abspath(__file__), A.project, '--thumb', str(M.get('thumbAt') or 1.0), '--text', txt, '--variant', A.variant], capture_output=True)
    kit = os.path.join(ROOT, '..', 'brand', M['brandKit'], 'brand.json') if M.get('brandKit') else os.path.join(ROOT, '..', 'brand', 'brand.json')
    try: B = json.load(open(kit))
    except Exception: B = {}
    tags_ = B.get('hashtags') or []; tags_ = tags_ if isinstance(tags_, list) else str(tags_).split()
    post = [f"# {M.get('title', story_meta['slug'])}", '', f"**Title:** {M.get('title', '')}", f"**Hook on screen:** {txt}", '',
            f"**Description:** {M.get('description') or M.get('title', '')} {B.get('handle', '')}", '', f"**Pinned comment:** {M.get('question') or ''}", '',
            '**Sources:** ' + ' · '.join(M.get('sources') or []), '', '**Hashtags:** ' + ' '.join(t if t.startswith('#') else '#' + t for t in tags_), '',
            '_Never posted automatically: the owner posts._']
    pp = P('out', story_meta['slug'] + tag + '-post.md'); open(pp, 'w').write('\n'.join(post) + '\n'); print('post copy →', pp)
