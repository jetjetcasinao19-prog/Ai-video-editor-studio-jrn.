#!/usr/bin/env python3
"""Measure a finished short against the reference shorts (three Rick's Clips videos, measured Dec 2026).

  python3 origin3d/compare.py projects/<slug>/out/<slug>.mp4 [projects/<slug>/words.json]

Prints each number next to the reference range and a verdict, so you see where a video falls short.
"""
import json, re, subprocess, sys
import numpy as np
mp4 = sys.argv[1]; words = sys.argv[2] if len(sys.argv) > 2 else None
REF = {'length (s)': (30, 65), 'words per second': (3.3, 3.7), 'longest pause (s)': (0, .15), 'nearly still frames (%)': (0, 3), 'median pixels moving (%)': (15, 23),
       'average shot (s)': (1.2, 2.6), 'loudness (LUFS)': (-15, -13), 'loop seam': (0, 15)}
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], capture_output=True, text=True).stdout)
W, H = 180, 320
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16); mov = (np.abs(np.diff(f, axis=0)) > 10).mean(axis=(1, 2)); fps = len(f) / dur
hist = [np.histogram(x, 32, (0, 256))[0] / x.size for x in f]; cuts = sum(1 for a, b in zip(hist, hist[1:]) if np.abs(a - b).sum() > .5)
lufs = re.search(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-i', mp4, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary')[-1])
got = {'length (s)': dur, 'nearly still frames (%)': (mov < .005).mean() * 100, 'median pixels moving (%)': np.median(mov) * 100, 'loop seam': np.abs(f[-1] - f[0]).mean(),
       'loudness (LUFS)': float(lufs.group(1)) if lufs else None}
if words:
    w = json.load(open(words)); w = w['words'] if isinstance(w, dict) else w
    got['words per second'] = len(w) / (w[-1]['end'] - w[0]['start']); got['longest pause (s)'] = max(b['start'] - a['end'] for a, b in zip(w, w[1:]))
    try:
        audio = json.load(open(mp4.replace('/out/', '/build/').rsplit('/', 1)[0] + '/audio.json')); got['average shot (s)'] = dur / (len(audio['cuts']) + 1)
    except Exception: pass
if 'average shot (s)' not in got: got['average shot (s)'] = dur / max(1, cuts + 1)
ok = 0
for k, (lo, hi) in REF.items():
    v = got.get(k)
    if v is None: print(f'  {k:26s}     —      reference {lo}–{hi}'); continue
    good = lo <= v <= hi; ok += good
    print(f"  {'✓' if good else '✗'} {k:24s} {v:7.2f}    reference {lo}–{hi}")
print(f'{ok} of {sum(1 for k in REF if got.get(k) is not None)} in the reference range')
