#!/usr/bin/env python3
"""Motion, cut and loop check of a finished MP4:  python3 qa.py projects/<name>/out/<slug>.mp4"""
import subprocess, sys
import numpy as np

W, H = 180, 320
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
mov = (np.abs(np.diff(f, axis=0)) > 10).mean(axis=(1, 2))
cuts = [round((i + 1) / 30, 2) for i in range(1, len(mov) - 1) if mov[i] > .65 and mov[i - 1] < .45 and mov[i + 1] < .45]
print('frames               ', len(f))
print('nearly still frames   %.1f%%   (flow: under 3%%)' % ((mov < .005).mean() * 100))
print('median pixels moving  %.0f%%    (flow: 10%% or more in the framed layout; full-frame references 15–23%%)' % (np.median(mov) * 100))
print('instant picture swaps', len(cuts), cuts[:12])
print('loop seam             %.1f    (last vs first frame, mean grey levels; under 15 reads as seamless)' % np.abs(f[-1] - f[0]).mean())
