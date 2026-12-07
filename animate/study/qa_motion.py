#!/usr/bin/env python3
"""Motion check for a rendered short, against what Rick's Clips measured (19 videos,
content/research/ricks-clips-style-spec.md).

    python3 study/qa_motion.py <video.mp4> [--json]

It decodes the video small (180x320 grey), compares each frame with the one before and reports:
  - still frames: frames where almost nothing changed           (his median 3.4%, gate <= 4.5%)
  - longest still stretch, in seconds                           (his median 0.47 s, gate <= 0.7 s)
  - moving area: average share of the frame that changes        (his median 33%, advisory >= 25%)
  - hard cuts a minute: frames where most of the picture jumps  (his median ~0, advisory)
Exit code 0 = PASS, 1 = FAIL (still frames or longest still over the gate), 2 = usage error.
Only ffmpeg and numpy are needed.
"""
import json
import subprocess
import sys

import numpy as np

W, H = 180, 320
PIX = 4.0 / 255      # a pixel "moves" when it changes by more than this
STILL = 0.004        # a frame is still when less than 0.4% of its pixels move
CUT = 0.30           # a hard cut: mean change over 30% of full scale


def probe_fps(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate',
                          '-of', 'default=nw=1:nk=1', path], capture_output=True, text=True, check=True).stdout.strip()
    a, b = (out.split('/') + ['1'])[:2]
    return float(a) / float(b or 1)


def measure(path):
    fps = probe_fps(path)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                         capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32) / 255
    if len(fr) < 2:
        raise SystemExit('video too short')
    d = np.abs(np.diff(fr, axis=0))
    moving = (d > PIX).mean(axis=(1, 2))
    mean = d.mean(axis=(1, 2))
    raw_still = moving < STILL
    # animation drawn "on twos" holds every other frame; a hold of 1–2 frames is not a still moment,
    # so only runs of 3+ still frames (0.1 s) count
    still = np.zeros_like(raw_still)
    longest = run = 0
    for i, s in enumerate(raw_still):
        run = run + 1 if s else 0
        longest = max(longest, run)
        if run >= 3:
            still[i - run + 1:i + 1] = True
    secs = len(fr) / fps
    cuts = int((mean > CUT).sum())
    r = {
        'seconds': round(secs, 2), 'fps': round(fps, 3),
        'still_pct': round(100 * still.mean(), 2),
        'longest_still_s': round(longest / fps, 2),
        'moving_area_pct': round(100 * moving[~raw_still].mean() if (~raw_still).any() else 0, 1),
        'hard_cuts': cuts, 'hard_cuts_per_min': round(cuts / secs * 60, 1),
    }
    r['pass'] = r['still_pct'] <= 4.5 and r['longest_still_s'] <= 0.7
    return r


def main(argv):
    files = [a for a in argv if not a.startswith('--')]
    if not files:
        print(__doc__)
        return 2
    ok = True
    for f in files:
        r = measure(f)
        ok = ok and r['pass']
        if '--json' in argv:
            print(json.dumps({'file': f, **r}))
            continue
        print(f'{f}\n  still frames {r["still_pct"]}% (Rick 3.4%, gate 4.5%) · longest still {r["longest_still_s"]} s (Rick 0.47, gate 0.7)'
              f'\n  moving area {r["moving_area_pct"]}% (Rick 33%) · hard cuts {r["hard_cuts"]} ({r["hard_cuts_per_min"]}/min, Rick ~0)'
              f'\n  {"PASS" if r["pass"] else "FAIL: add actions, background life or camera drift to the still stretches"}')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
