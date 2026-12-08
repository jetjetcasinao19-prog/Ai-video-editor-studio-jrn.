"""Classify each cut: dissolve (with its length in frames), whip/blur, or hard.
usage: python3 -I study/extra/cuts.py <video> <report.json>"""
import json, subprocess, sys
import numpy as np, cv2

vid, rep = sys.argv[1:3]
R = json.load(open(rep)); fps = R['fps']
W, H = 180, 320
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
                     capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32); n = len(F)
sharp = np.array([cv2.Laplacian(f, cv2.CV_32F).var() for f in F])
res = []
for t in R['cuts']:
    cf = int(round(t * fps))
    if cf < 12 or cf > n - 12: continue
    # find the transition window: frames whose difference to the previous one is large
    d = np.array([np.mean(np.abs(F[k] - F[k - 1])) for k in range(cf - 10, cf + 11)])
    base = np.median(d)
    hot = np.where(d > base + 0.25 * (d.max() - base))[0]
    a = cf - 10 + hot.min() - 1; b = cf - 10 + hot.max()
    A, B = F[max(0, a - 1)], F[min(n - 1, b + 1)]
    AB = (A - B).ravel(); den = float(AB @ AB) + 1e-6
    blends = 0
    for k in range(a, b + 1):
        x = (F[k] - B).ravel(); al = float(x @ AB) / den
        r = np.linalg.norm(x - al * AB) / np.sqrt(den)
        if 0.12 < al < 0.88 and r < 0.6: blends += 1
    ref = np.median(np.r_[sharp[max(0, a - 15):a - 2], sharp[b + 3:b + 15]])
    dip = sharp[a:b + 1].min() / max(ref, 1e-6)
    kind = 'dissolve' if blends >= 2 else ('whip/blur' if dip < 0.5 else 'hard')
    res.append(dict(t=t, kind=kind, frames=int(b - a + 1), blends=blends, dip=round(float(dip), 2)))
import collections
c = collections.Counter(r['kind'] for r in res)
dl = [r['frames'] for r in res if r['kind'] == 'dissolve']
print(json.dumps(dict(counts=c, dissolve_frames_median=float(np.median(dl)) if dl else None,
                      dissolve_frames=dl, detail=[(r['t'], r['kind'][0], r['frames']) for r in res])))
