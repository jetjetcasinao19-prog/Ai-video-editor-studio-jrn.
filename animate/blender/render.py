"""Render a 3D cartoon project with Blender (bpy).

    <blender-python> animate/blender/render.py <project-dir> [--preview] [--shots 1,3] [--still SECONDS] [--part K/N]

--part K/N renders only this machine's share of the shots (1-based K of N machines), balanced
by frame count, so N machines (e.g. a GitHub Actions matrix) can render one video together.

The project folder holds story3d.py:

    META = dict(duration=57.4, voice='../x/voice.mp3', words='words.json', music={...})
    SHOTS = [shot(0.0, build_fn, trans='cut'), shot(1.42, other_fn, trans='whip'), ...]

Each shot is built in a fresh Blender scene (its own set, actors and camera) and
rendered to build3d/frames/sNN/ with global frame numbers. Already rendered
frames are kept, so a stopped render picks up where it left off. Afterwards run
finish.py (any Python with numpy + Pillow) to cut, caption and mix the sound.
"""
import importlib.util
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
import toon3d as T  # noqa: E402

TRANS_FRAMES = {'cut': 0, 'whip': 8, 'dissolve': 10, 'flash': 4, 'zoom': 8, 'smash': 0}


class Shot:
    def __init__(self, i, t0, t1, words):
        self.i, self.t0, self.t1 = i, t0, t1
        self.words = [w for w in words if t0 - 0.01 <= w['start'] < t1]
        self.all_words = words

    def at(self, word, n=1, default=None):
        """Time of the n-th word (in this shot) starting with `word` (case/punctuation-insensitive)."""
        k = 0
        want = word.lower().strip('.,!?')
        for w in self.words:
            if w['w'].lower().strip('.,!?"\'').startswith(want):
                k += 1
                if k == n:
                    return w['start']
        return self.t0 if default is None else default

    def span(self, a=None, b=None):
        """(start, end) word spans between times a and b, for lip-sync."""
        a = self.t0 if a is None else a
        b = self.t1 if b is None else b
        return [(w['start'], w['end']) for w in self.all_words if a <= w['start'] < b]

    def u(self, x):
        """Fraction 0..1 → time in the shot."""
        return self.t0 + (self.t1 - self.t0) * x


def sprites(dirp, meta, i, f0, f1, only, preview):
    """Draw this shot's 2D actors with sprites.mjs, then put the frames on their cards."""
    sc = bpy.context.scene
    cam = sc.camera
    for a in T.ACTORS:
        a.resolve(cam)
    seq = os.path.join(dirp, 'build3d', 'sprites-preview' if preview else 'sprites', f's{i:02d}')
    job = dict(fps=T.FPS, scale=1.1 if preview else 2.2, words=os.path.join(dirp, meta.get('words', 'words.json')), out=seq,
               actors=[a.job(f0, f1) for a in T.ACTORS], force=True)
    if only:
        job['only'] = sorted(set(only) | {f0})
    os.makedirs(seq, exist_ok=True)
    jp = os.path.join(seq, 'job.json')
    json.dump(job, open(jp, 'w'), indent=1)
    t = time.time()
    subprocess.run(['node', os.path.join(HERE, 'sprites.mjs'), jp], check=True, cwd=os.path.dirname(HERE))
    print(f'shot {i}: sprites drawn in {time.time() - t:.1f} s', flush=True)
    for a in T.ACTORS:
        a.bind(seq, f0, f1, cam)
    sc.frame_set(f0)


def shot(t0, build, trans='cut', sfx=None, samples=None, look=None):
    """look: the shot's grade in finish.py — {'tint': day|golden|sunset|night|interior|neutral, 'rays': (x, y) or False,
    'bloom', 'rayk', 'vignette'}; left out, it is picked from the shot's own picture."""
    return dict(t0=t0, build=build, trans=trans, sfx=sfx or [], samples=samples, look=look)


def load(dirp):
    spec = importlib.util.spec_from_file_location('story3d', os.path.join(dirp, 'story3d.py'))
    mod = importlib.util.module_from_spec(spec)
    sys.modules['story3d'] = mod
    spec.loader.exec_module(mod)
    return mod


def frames_of(p):
    """First and last frame of a planned shot (with its dissolve handle)."""
    return T.F(p['t0']), T.F(p['t1']) - 1 + p['handle']


def split(plan, n):
    """Share the frames among n machines: shots longer than a machine's share are cut into
    frame ranges, then each piece (longest first) goes to the least-loaded machine.
    Returns n dicts {shot index: [(first frame, last frame), ...]}."""
    total = sum(b - a + 1 for a, b in map(frames_of, plan))
    size = max(24, -(-total // n))
    pieces = []
    for p in plan:
        a, b = frames_of(p)
        k = -(-(b - a + 1) // size)
        step = -(-(b - a + 1) // k)
        pieces += [(p['i'], x, min(b, x + step - 1)) for x in range(a, b + 1, step)]
    load = [0] * n
    parts = [{} for _ in range(n)]
    for i, a, b in sorted(pieces, key=lambda q: q[1] - q[2]):
        k = load.index(min(load))
        parts[k].setdefault(i, []).append((a, b))
        load[k] += b - a + 1
    return parts


def main(argv):
    dirp = os.path.abspath(argv[0])
    preview = '--preview' in argv
    only = None
    if '--shots' in argv:
        only = {int(x) for x in argv[argv.index('--shots') + 1].split(',')}
    stills = []
    if '--still' in argv:
        stills = [float(x) for x in argv[argv.index('--still') + 1].split(',')]
    story = load(dirp)
    meta = story.META
    words = json.load(open(os.path.join(dirp, meta.get('words', 'words.json'))))['words']
    shots = story.SHOTS
    plan = []
    for i, s in enumerate(shots):
        t1 = shots[i + 1]['t0'] if i + 1 < len(shots) else meta.get('until', meta['duration'])
        nxt = shots[i + 1]['trans'] if i + 1 < len(shots) else 'cut'
        plan.append(dict(i=i, t0=s['t0'], t1=t1, trans=s['trans'], handle=TRANS_FRAMES.get(nxt, 0) if nxt == 'dissolve' else 0, sfx=s['sfx'], look=s.get('look')))
    ranges = {}  # shot → frame ranges this machine renders (all of it when not split)
    if '--part' in argv:
        k, n = (int(x) for x in argv[argv.index('--part') + 1].split('/'))
        ranges = split(plan, n)[k - 1]
        only = set(ranges) if only is None else only & set(ranges)
        print(f'part {k}/{n}: ' + ', '.join(f'shot {i} frames {a}-{b}' for i in sorted(ranges) for a, b in ranges[i]), flush=True)
    out = os.path.join(dirp, 'build3d', 'preview' if preview else 'frames')
    os.makedirs(out, exist_ok=True)
    json.dump(dict(meta=meta, shots=plan, fps=T.FPS, preview=preview), open(os.path.join(dirp, 'build3d', 'plan.json' if not preview else 'plan-preview.json'), 'w'), indent=1)
    res = (360, 640) if preview else tuple(meta.get('res', (720, 1280)))
    total = time.time()
    for p, s in zip(plan, shots):
        mine = [x for x in stills if p['t0'] <= x < p['t1']]
        if stills and not mine:
            continue
        if only is not None and p['i'] not in only:
            continue
        T.CAST.clear()
        sc = T.reset(res, samples=(6 if preview else (s['samples'] or meta.get('samples', 6))))
        S = Shot(p['i'], p['t0'], p['t1'] + p['handle'] / T.FPS, words)
        s['build'](T, S)
        for c in T.CAST:
            if not c.finished:
                c.finish(S.t0, S.t1)
        f0, f1 = frames_of(p)
        sc.frame_start, sc.frame_end = f0, f1
        todo = ranges.get(p['i'], [(f0, f1)])
        if T.ACTORS:
            want = [T.F(x) for x in mine] if stills else ([f for a, b in todo for f in range(a, b + 1)] if p['i'] in ranges else None)
            sprites(dirp, meta, p['i'], f0, f1, want, preview)
        inside = None
        if not getattr(S, 'keep_light', False):
            inside = T.direct_light()
        if not getattr(S, 'keep_air', False):
            T.air(inside, seed=p['i'] + 3)
        if not getattr(S, 'keep_surfaces', False):
            T.weather()
        T.sky_finish()
        T.apply_haze()
        if getattr(S, 'timelapse', None):  # round 4: the day races to dusk (after the light and haze passes)
            T.timelapse(**S.timelapse)
        d = os.path.join(out, f's{p["i"]:02d}')
        os.makedirs(d, exist_ok=True)
        sc.render.filepath = os.path.join(d, '')
        t = time.time()
        if stills:
            for x in mine:
                sc.frame_set(T.F(x))
                sc.render.filepath = os.path.join(out, f'still-{x:06.2f}.png')
                bpy.ops.render.render(write_still=True)
                print(f'still {x:.2f} s → {sc.render.filepath} ({time.time() - t:.1f} s)', flush=True)
                t = time.time()
        else:
            for a, b in todo:
                sc.frame_start, sc.frame_end = a, b
                bpy.ops.render.render(animation=True)
            n = sum(b - a + 1 for a, b in todo)
            print(f'shot {p["i"]}: {n} frames in {time.time() - t:.0f} s ({(time.time() - t) / max(1, n):.1f} s/frame)', flush=True)
    print(f'all shots in {time.time() - total:.0f} s', flush=True)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    main(args)
