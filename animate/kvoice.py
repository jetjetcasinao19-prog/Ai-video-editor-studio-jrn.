# Offline narration with Kokoro "Michael" (am_michael) from the model files in ~/models, for cloud sessions where
# voice.mjs cannot download Kokoro or reach Groq. Writes <project>/voice.mp3 and words.json (word times from each
# clause's own audio, shared out by phoneme count — clauses are short, so the timing stays close).
#   python3 kvoice.py projects/<slug> [--speed 1.0] [--models /home/claude/models]
import sys, re, json, subprocess, argparse, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--speed', type=float, default=1.0)
ap.add_argument('--voice', default='am_michael'); ap.add_argument('--models', default='/home/claude/models')
a = ap.parse_args()
k = Kokoro(os.path.join(a.models, 'kokoro-v1.0.onnx'), os.path.join(a.models, 'voices-v1.0.bin'))
text = open(os.path.join(a.project, 'script.txt')).read().strip()
# clauses: split sentences, then commas; gap after each clause
clauses = []
for s in re.findall(r"[^.!?]+[.!?]*", text):
    s = s.strip()
    if not s: continue
    parts = [p.strip() for p in re.split(r"(?<=,)\s+", s) if p.strip()]
    for i, p in enumerate(parts):
        last = i == len(parts) - 1
        gap = (.2 if p.endswith('?') else .14 if p[-1] in '.!' else .02) if last else .05
        clauses.append((p, gap))

def trim(x, sr):
    w = int(sr * .01); e = np.array([np.abs(x[i:i + w]).max() for i in range(0, len(x), w)]); on = np.where(e > .012)[0]
    return x[max(0, on[0] * w - int(sr * .01)): min(len(x), (on[-1] + 1) * w + int(sr * .03))]

out, words, t, sr = [], [], 0.0, 24000
for text_c, gap in clauses:
    x, sr = k.create(text_c, voice=a.voice, speed=a.speed, lang='en-us'); x = trim(x, sr); d = len(x) / sr
    ws = text_c.split()
    wt = np.array([max(1, len(k.tokenizer.phonemize(re.sub(r"[^\w'-]", '', w) or w, 'en-us'))) + (2 if w[-1] in ',.?!' else 0) for w in ws], float)
    cum = np.r_[0, np.cumsum(wt) / wt.sum()] * d
    for i, w in enumerate(ws): words.append({'w': w, 'start': round(t + cum[i], 3), 'end': round(t + cum[i + 1], 3)})
    out += [x, np.zeros(int(sr * gap), np.float32)]; t += d + int(sr * gap) / sr
y = np.concatenate(out)
wav = os.path.join(a.project, 'voice.wav'); sf.write(wav, y, sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '160k', os.path.join(a.project, 'voice.mp3')], check=True); os.remove(wav)
json.dump({'engine': 'Kokoro am_michael (offline, clause timing)', 'text': text, 'words': words}, open(os.path.join(a.project, 'words.json'), 'w'), indent=1)
print(f'{a.project}: {len(y) / sr:.2f} s, {len(words)} words')
