#!/usr/bin/env python3
"""Cut the pauses out of a voice-over (and optionally speed it up), for OTTOMAN VOX FLOW.

  python3 tighten.py projects/<name> [--pause 0.12] [--speed 1.0]

Run it BEFORE writing the scene times. voice.mp3 is replaced (the original stays
as voice-raw.mp3; running again starts from the original), words.json is moved to
the new times, and tighten.json records the cuts so older times can be converted:
  new = (seconds of voice kept before `old`) / speed
"""
import argparse, hashlib, json, os, shutil, subprocess
import numpy as np

SR = 48000

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project')
    ap.add_argument('--pause', type=float, default=0.12, help='longest pause left in, seconds')
    ap.add_argument('--speed', type=float, default=1.0, help='tempo without changing pitch (1.1 = 10%% faster)')
    a = ap.parse_args()
    p = lambda n: os.path.join(a.project, n)
    voice, raw = p('voice.mp3'), p('voice-raw.mp3')
    md5 = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
    last = json.load(open(p('tighten.json'))).get('out') if os.path.exists(p('tighten.json')) else None
    if not os.path.exists(raw) or md5(voice) != last:  # first run, or a new voice-over since the last one
        shutil.copy(voice, raw)
        if os.path.exists(p('words-raw.json')): os.remove(p('words-raw.json'))
        if os.path.exists(p('words.json')): shutil.copy(p('words.json'), p('words-raw.json'))
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', raw, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    hop = SR // 100
    rms = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(axis=1) + 1e-12)
    loud = rms > np.percentile(rms, 95) * 10 ** (-32 / 20)
    on = np.flatnonzero(loud)
    if not len(on): raise SystemExit('the voice is silent')
    # keep speech; inside a long pause keep half of --pause on each side; no lead-in, short tail
    half = a.pause / 2
    keep = [[max(0.0, on[0] * 0.01 - 0.02), None]]
    for i, j in zip(on[:-1], on[1:]):
        gap = (j - i - 1) * 0.01
        if gap > a.pause:
            keep[-1][1] = (i + 1) * 0.01 + half
            keep.append([j * 0.01 - half, None])
    keep[-1][1] = min(len(x) / SR, (on[-1] + 1) * 0.01 + 0.12)
    fade = np.linspace(0, 1, int(0.006 * SR), dtype=np.float32)
    parts = []
    for s, e in keep:
        seg = x[int(s * SR):int(e * SR)].copy()
        if len(seg) > 2 * len(fade):
            seg[:len(fade)] *= fade; seg[-len(fade):] *= fade[::-1]
        parts.append(seg)
    out = np.concatenate(parts)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={a.speed}',
                    '-c:a', 'libmp3lame', '-q:a', '2', voice], input=out.tobytes(), check=True)

    def new_time(t):
        return round(sum(max(0.0, min(t, e) - s) for s, e in keep) / a.speed, 3)

    if os.path.exists(p('words-raw.json')):
        data = json.load(open(p('words-raw.json')))
        words = data if isinstance(data, list) else data['words']
        for w in words:
            w['start'] = new_time(w['start'])
            w['end'] = max(w['start'] + 0.04, new_time(w['end']))
        json.dump(data, open(p('words.json'), 'w'), indent=1)
    json.dump({'out': md5(voice), 'speed': a.speed, 'keep': [[round(float(s), 3), round(float(e), 3)] for s, e in keep]}, open(p('tighten.json'), 'w'))
    print(f'{len(x) / SR:.1f} s → {len(out) / SR / a.speed:.1f} s ({len(keep) - 1} pauses trimmed, speed {a.speed})')

main()
