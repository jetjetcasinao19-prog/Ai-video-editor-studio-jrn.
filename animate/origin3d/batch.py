#!/usr/bin/env python3
"""Render several shorts one after another (each gets its log in projects/<slug>/build/render.log).

  python3 origin3d/batch.py projects/santa-o3d projects/super-soaker-o3d …  [--draft]

Run it in the background for a long batch; a stopped batch picks up where it stopped (frames already drawn are kept).
At the end it prints one line per video: done or failed, its motion check and its frame check.
"""
import os, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]; flags = [a for a in sys.argv[1:] if a.startswith('--')]
summary = []
for p in args:
    os.makedirs(os.path.join(p, 'build'), exist_ok=True); log = os.path.join(p, 'build', 'render.log'); t = time.time()
    with open(log, 'w') as f: r = subprocess.run([sys.executable, os.path.join(HERE, 'make.py'), p, *flags], stdout=f, stderr=subprocess.STDOUT)
    text = open(log).read(); pick = [l.strip() for l in text.splitlines() if l.strip().startswith(('nearly still', 'median pixels', 'loop seam', 'frame check', 'done'))]
    summary.append(f"{os.path.basename(p)}: {'done' if r.returncode == 0 else 'FAILED (see ' + log + ')'} in {(time.time() - t) / 60:.0f} min — " + ' · '.join(pick))
    print(summary[-1], flush=True)
print('\n'.join(['', 'batch finished:'] + summary))
