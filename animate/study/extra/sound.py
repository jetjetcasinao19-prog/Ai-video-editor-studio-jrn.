"""Soundtrack measures: stereo width, music bed between words, bass/treble, true peak-ish, loudness range.
usage: python3 -I study/extra/sound.py <video> <report.json>"""
import json, subprocess, sys
import numpy as np
from scipy import signal

vid, rep = sys.argv[1:3]
R = json.load(open(rep)); sr = 44100
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2)
mid, side = x.mean(1), (x[:, 0] - x[:, 1]) / 2
db = lambda v: float(20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-12))
def band(v, lo, hi):
    sos = signal.butter(4, [lo, hi] if lo else hi, 'bandpass' if lo else 'lowpass', fs=sr, output='sos')
    return signal.sosfilt(sos, v)
# gaps between words (from the transcript word timings) show what plays under the voice
words = R.get('transcript', {}).get('words') or []
gaps = []
for a, b in zip(words, words[1:]):
    s, e = a.get('end', a.get('e')), b.get('start', b.get('s'))
    if s is not None and e is not None and e - s > 0.12: gaps.append((s + 0.03, e - 0.03))
gap_audio = np.concatenate([mid[int(s * sr):int(e * sr)] for s, e in gaps]) if gaps else np.zeros(1)
out = dict(mid_db=round(db(mid), 1), side_db=round(db(side), 1), width_db=round(db(side) - db(mid), 1),
           sub120_db=round(db(band(mid, 0, 120)) - db(mid), 1), voice_300_3k_db=round(db(band(mid, 300, 3000)) - db(mid), 1),
           air_8k_db=round(db(band(mid, 8000, 16000)) - db(mid), 1), peak_dbfs=round(float(20 * np.log10(np.abs(x).max())), 2),
           gaps=len(gaps), gap_seconds=round(sum(e - s for s, e in gaps), 2),
           bed_under_voice_db=round(db(gap_audio) - db(mid), 1) if gaps else None)
print(json.dumps(out))
