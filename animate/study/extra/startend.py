"""First and last frame (inside the dissolves) of every shot, side by side, 4 shots a row.
usage: python3 -I study/extra/startend.py <video> <report.json> <out.png>"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

vid, rep, out = sys.argv[1:4]
R = json.load(open(rep)); fps = R['fps']
w, h = 162, 288
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                     capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); n = len(F)
b = [0] + [int(round(t * fps)) for t in R['cuts']] + [n]
shots = [(b[i] + 8, b[i + 1] - 8) for i in range(len(b) - 1) if b[i + 1] - b[i] > 18]
per = 4
rows = (len(shots) + per - 1) // per
sheet = Image.new('RGB', (per * (2 * w + 16), rows * (h + 16)), (30, 30, 30))
d = ImageDraw.Draw(sheet)
for k, (a, z) in enumerate(shots):
    x, y = (k % per) * (2 * w + 16), (k // per) * (h + 16)
    sheet.paste(Image.fromarray(F[a]), (x, y)); sheet.paste(Image.fromarray(F[z]), (x + w + 2, y))
    d.text((x + 2, y + h + 2), f'#{k+1} {a/fps:.1f}-{z/fps:.1f}s', fill='yellow')
sheet.save(out); print(out, len(shots))
