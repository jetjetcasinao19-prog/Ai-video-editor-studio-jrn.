"""Camera motion of every shot (pan, tilt, zoom, roll, speed, easing), sharpness and the
caption band, from tracking features between every pair of frames; uses study.py's cut list.
Cut types: use cuts.py. Zoom totals are rough when characters or parallax move a lot.
usage: python3 -I study/extra/camera.py <video> <report.json> <out.json>"""
import json, subprocess, sys
import numpy as np, cv2

vid, rep, out = sys.argv[1:4]
R = json.load(open(rep))
W, H = 360, 640
fps = R['fps']
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={W}:{H}', '-f', 'rawvideo',
                      '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]
n = len(G)

# per-frame sharpness and global motion (similarity transform between consecutive frames)
sharp = np.array([cv2.Laplacian(g, cv2.CV_64F).var() for g in G])
diff = np.array([0.0] + [float(np.mean(cv2.absdiff(G[i], G[i - 1]))) for i in range(1, n)])
mot = np.zeros((n, 4))  # dx, dy (fraction of width), log-scale, rotation deg
ok = np.zeros(n, bool)
for i in range(1, n):
    p0 = cv2.goodFeaturesToTrack(G[i - 1], 300, 0.01, 8)
    if p0 is None or len(p0) < 12: continue
    p1, st, _ = cv2.calcOpticalFlowPyrLK(G[i - 1], G[i], p0, None)
    good = st.ravel() == 1
    if good.sum() < 12: continue
    M, inl = cv2.estimateAffinePartial2D(p0[good], p1[good], method=cv2.RANSAC, ransacReprojThreshold=2)
    if M is None or inl.sum() < 10: continue
    s = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
    # translation of the frame centre
    c = np.array([W / 2, H / 2]); c2 = M[:, :2] @ c + M[:, 2]
    d = (c2 - c) / W
    mot[i] = [d[0], d[1], np.log(s), rot]; ok[i] = True

cut_t = [c['t'] if isinstance(c, dict) else c for c in R['cuts']]
cut_f = sorted(int(round(t * fps)) for t in cut_t)
bounds = [0] + cut_f + [n]

shots = []
for k in range(len(bounds) - 1):
    a, b = bounds[k], bounds[k + 1]
    if b - a < 4: continue
    m = mot[a + 2:b - 1]; okk = ok[a + 2:b - 1]
    m = m[okk] if okk.any() else np.zeros((1, 4))
    tx, ty = m[:, 0].sum() * 100, m[:, 1].sum() * 100          # % of frame width
    zoom = (np.exp(m[:, 2].sum()) - 1) * 100                     # % scale change
    roll = m[:, 3].sum()
    speed = np.hypot(m[:, 0], m[:, 1]) * W + np.abs(m[:, 2]) * W  # px per frame at 360 wide
    third = max(1, len(speed) // 3)
    s0, s1, s2 = speed[:third].mean(), speed[third:-third or None].mean() if len(speed) > 2 * third else speed.mean(), speed[-third:].mean()
    jit = float(np.std(np.diff(speed))) if len(speed) > 3 else 0.0
    if speed.mean() < 0.15: ease = 'locked/near-still'
    elif s1 > 1.25 * max(s0, s2): ease = 'ease in-out'
    elif s0 > 1.4 * s2: ease = 'fast start, slows (ease-out)'
    elif s2 > 1.4 * s0: ease = 'slow start, speeds up (ease-in)'
    else: ease = 'constant speed'
    shots.append(dict(i=len(shots) + 1, start=round(a / fps, 2), len=round((b - a) / fps, 2),
                      pan_x=round(tx, 1), tilt_y=round(ty, 1), zoom_pct=round(zoom, 1), roll_deg=round(roll, 2),
                      speed=round(float(speed.mean()), 2), ease=ease, jitter=round(jit, 3),
                      sharp=round(float(np.median(sharp[a:b])), 1), luma=round(float(np.mean([G[j].mean() for j in range(a, b, 3)]) / 255), 3)))

# captions: near-white pixels that sit next to near-black ones (outlined text), by row
rows = np.zeros(H); hits = 0
for j in range(0, n, 3):
    g = G[j]
    white = g > 235
    dark = cv2.dilate((g < 50).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    t = white & dark
    if t.sum() > 150: hits += 1; rows += t.sum(1)
rowsn = rows / max(1, rows.max())
band = np.where(rowsn > 0.25)[0]

json.dump(dict(shots=shots,
               sharp_median=float(np.median(sharp)), caption_frames_share=hits / len(range(0, n, 3)),
               caption_band=[round(band.min() / H, 3), round(band.max() / H, 3)] if len(band) else None,
               caption_peak=round(float(np.argmax(rows)) / H, 3)), open(out, 'w'), indent=1)
print('ok', out, len(shots))
