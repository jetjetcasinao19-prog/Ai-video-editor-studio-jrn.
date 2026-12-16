# Free voiceover with Kokoro, run from a reel/project folder: reads script.json (a list of sentences), writes audio/vo_kokoro.wav.
#   tts_kokoro.py [voice] [speed] [--plain]
# Default: the owner's narrator, a 50/50 blend of Kokoro "Michael" and "Puck" (US English) at 1.1x, with presence EQ,
# punchy compression and tight gaps between lines (no pitch shift: the owner turned the pitched-up cartoon voice down).
# --cartoon adds the +6% pitch shift; --plain skips all processing.
# Other US voices: am_michael (calm), am_fenrir, am_eric, am_liam, af_heart, af_bella, af_nicole. Blend two: "am_puck:.7,am_michael:.3".
# --plain skips the cartoon chain (the old, natural sound).
import json, sys, os, shutil, subprocess, tempfile, numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
KIT = os.path.realpath(os.path.join(ROOT, "..", "..", "..", "kit"))  # the voice models live in kit/models
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader

# espeak-ng fails on a long data path (deep install folders), so use a copy at a short path when needed
data = espeakng_loader.get_data_path()
if len(data) > 100:
    short = os.path.join(tempfile.gettempdir(), "kokoro-espeak-ng-data")
    if not os.path.exists(os.path.join(short, "phontab")):
        shutil.rmtree(short, ignore_errors=True); shutil.copytree(data, short)
    data = short
espeak = EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data)

args = [a for a in sys.argv[1:] if not a.startswith('--')]
plain = '--plain' in sys.argv
cartoon = '--cartoon' in sys.argv
voice = args[0] if len(args) > 0 else "am_michael:.5,am_puck:.5"
speed = float(args[1]) if len(args) > 1 else (1.12 if plain else 1.1)
k = Kokoro(os.path.join(KIT, "models/kokoro-v1.0.onnx"), os.path.join(KIT, "models/voices-v1.0.bin"), espeak_config=espeak)
if ':' in voice or ',' in voice:  # blend: "am_puck:.7,am_michael:.3"
    parts = [p.split(':') for p in voice.split(',')]
    style = sum(k.get_voice_style(n) * float(w or 1) for n, w in parts) / sum(float(w or 1) for _, w in parts)
else:
    style = voice
os.makedirs("audio", exist_ok=True)
lines = json.load(open("script.json"))
GAP = 0.12 if plain else 0.05  # seconds of air between lines: near-gapless keeps the energy up
out, t, meta = [], 0.0, []
for i, line in enumerate(lines):
    samples, sr = k.create(line, voice=style, speed=speed, lang="en-us")
    # trim leading/trailing silence
    a = np.abs(samples); thr = 0.01
    idx = np.where(a > thr)[0]
    samples = samples[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.05 * sr)]
    sf.write(f"audio/line_{i:02d}.wav", samples, sr)
    meta.append({"i": i, "text": line, "start": round(t, 3), "dur": round(len(samples) / sr, 3)})
    out.append(samples)
    beat = 0.12 if plain else 0.08
    gap = GAP + (beat if i == 0 or line.rstrip().endswith(('?', '!')) else 0)   # a beat after the hook and after questions
    out.append(np.zeros(int(gap * sr), dtype=samples.dtype))
    t += len(samples) / sr + gap
vo = np.concatenate(out)
if plain:
    sf.write("audio/vo_kokoro.wav", vo, sr)
else:
    sf.write("audio/vo_raw.wav", vo, sr)
    chain = ("highpass=f=80," + ("rubberband=pitch=1.06:formant=preserved," if cartoon else "") +
             "equalizer=f=220:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=4,equalizer=f=9000:t=h:w=2000:g=2.5,"
             "acompressor=threshold=-20dB:ratio=4:attack=4:release=70:makeup=3,alimiter=limit=0.95")
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "audio/vo_raw.wav", "-af", chain, "-ar", str(sr), "-ac", "1", "audio/vo_kokoro.wav"])
    if r.returncode:  # ffmpeg without rubberband: keep the pitch, still compress
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "audio/vo_raw.wav", "-af", chain.replace("rubberband=pitch=1.06:formant=preserved,", ""), "-ar", str(sr), "-ac", "1", "audio/vo_kokoro.wav"], check=True)
json.dump(meta, open("audio/lines.json", "w"), indent=1)
print(f"{voice} {'plain' if plain else 'cartoon' if cartoon else 'energetic'} total {len(vo)/sr:.2f}s")
for m in meta: print(m)
