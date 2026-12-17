"""Cut dead air out of a voice track without touching the voice itself.

    deadair.py in.wav [out.wav] [--max 0.16] [--keep 0.10] [--db -38] [--map cuts.json]

Any pause longer than --max seconds is shortened to --keep seconds (the middle of the pause is cut with a
short crossfade, so breaths and word tails stay). Pauses at the start and end are trimmed to 0.03 s.
Quiet is measured against the loudest part of the take, so it works the same for Kokoro, ElevenLabs or a
microphone recording. Shots stay in sync because align.py re-times the words on the squeezed take.
"""
import sys
import numpy as np
import soundfile as sf

args = [a for a in sys.argv[1:]]
def opt(name, default):
    if name in args:
        i = args.index(name); v = float(args[i + 1]); del args[i:i + 2]; return v
    return default
MAX, KEEP, DB = opt('--max', 0.16), opt('--keep', 0.10), opt('--db', -38.0)
MAP = None
if '--map' in args: i = args.index('--map'); MAP = args[i + 1]; del args[i:i + 2]
src = args[0]; dst = args[1] if len(args) > 1 else src

x, sr = sf.read(src, always_2d=True)
mono = x.mean(axis=1)
hop = int(sr * 0.01)
n = len(mono) // hop
rms = np.sqrt(np.mean(mono[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms)
quiet = db < max(db.max() + DB, -55)

# runs of quiet frames
runs, i = [], 0
while i < n:
    if quiet[i]:
        j = i
        while j < n and quiet[j]: j += 1
        runs.append((i, j)); i = j
    else: i += 1

fade = int(sr * 0.008)
pieces, pos, cut = [], 0, 0.0
points, gone = [[0.0, 0.0]], 0   # (time in the old take, time in the new take) at each cut, for re-timing words and shots
for a, b in runs:
    s0, s1 = a * hop, b * hop
    dur = (b - a) * 0.01
    edge = a == 0 or b >= n
    keep = 0.03 if edge else KEEP
    if dur <= (0.03 if edge else MAX): continue
    if a == 0: lo, hi = 0, s1 - int(sr * keep)
    elif b >= n: lo, hi = s0 + int(sr * keep), len(mono)
    else: half = int(sr * keep / 2); lo, hi = s0 + half, s1 - half
    if hi - lo <= 2 * fade: continue
    pieces.append(x[pos:lo + fade]); pos = hi - fade
    cut += (hi - lo - fade) / sr
    points.append([lo / sr, (lo - gone) / sr]); gone += hi - lo - fade; points.append([hi / sr, (hi - gone) / sr])
pieces.append(x[pos:])

# stitch with equal-power crossfades over `fade` samples
out = pieces[0]
for p in pieces[1:]:
    if len(out) < fade or len(p) < fade: out = np.concatenate([out, p]); continue
    t = np.linspace(0, np.pi / 2, fade)[:, None]
    mixed = out[-fade:] * np.cos(t) + p[:fade] * np.sin(t)
    out = np.concatenate([out[:-fade], mixed, p[fade:]])

sf.write(dst, out, sr)
points.append([len(x) / sr, len(out) / sr])
if MAP:
    import json
    json.dump([[round(a, 4), round(b, 4)] for a, b in points], open(MAP, 'w'))
print(f"dead air: cut {cut:.2f}s of pauses ({len(x) / sr:.2f}s -> {len(out) / sr:.2f}s)")
