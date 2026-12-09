"""Contact sheet of every cut: frames cf-3, cf-1, cf, cf+2 per row, labelled.
usage: python3 -I study/extra/cutsheet.py <video> <report.json> <out.png> [first_cut] [count]"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

vid, rep, out = sys.argv[1:4]
first = int(sys.argv[4]) if len(sys.argv) > 4 else 0
count = int(sys.argv[5]) if len(sys.argv) > 5 else 99
R = json.load(open(rep)); fps = R['fps']
w, h = 135, 240
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                     capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); n = len(F)
cuts = R['cuts'][first:first + count]
offs = [-3, -1, 0, 2]
sheet = Image.new('RGB', (40 + len(offs) * (w + 4), len(cuts) * (h + 4)), 'white')
d = ImageDraw.Draw(sheet)
for r, t in enumerate(cuts):
    cf = int(round(t * fps))
    d.text((2, r * (h + 4) + h // 2), f'{t:.1f}', fill='black')
    for c, o in enumerate(offs):
        j = min(n - 1, max(0, cf + o))
        sheet.paste(Image.fromarray(F[j]), (40 + c * (w + 4), r * (h + 4)))
sheet.save(out)
print(out, len(cuts))
