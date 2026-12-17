# Usage: python3 origin3d/voice_energetic.py script.txt out.wav words.json 1.25 am_puck:1
# Energetic cartoon narration (Dec 2026 crew pass): any Kokoro blend (argv 5, e.g. am_puck:1), two sentences per pass for natural flow, native speed (no stretching),
# respellings for hard names (spoken text only; captions keep the real spelling), word timings per pass.
import os, sys, re, json, numpy as np, soundfile as sf
KD = os.environ.get('KOKORO_DIR', os.path.expanduser('~/kokoro'))   # kokoro-v1.0.onnx + voices-v1.0.bin (GitHub: thewh1teagle/kokoro-onnx releases, model-files-v1.0)
from kokoro_onnx import Kokoro
k = Kokoro(os.path.join(KD, 'kokoro-v1.0.onnx'), os.path.join(KD, 'voices-v1.0.bin'))
SAY = {'Creighton': 'Crayton', "Creighton's": "Crayton's", "Beaufort's": "Bofert's", 'jeu de paume,': 'zhuh duh pome,', 'tenez,': 'tuh-nay,',
       'Jaques': 'Jacks', 'Muskegon,': 'Muss-keegun,', 'Mintonette.': 'Minnto-net.', 'Bloxam,': 'Blocksum,', 'Frisbie': 'Frizbee', 'Frisbie!': 'Frizbee!',
       'Frisbie.': 'Frizbee.', 'Wham-O,': 'Wham-Oh,', 'Snurfer.': 'Snerfer.', 'Snurfer': 'Snerfer', 'Holyoke,': 'Holy-oke,', 'Poona.': 'Poona.', 'Troffea': 'Troff-ay-uh', 'Doepler,': 'Derpler,', 'Castillon.': 'Cass-tee-yon.', 'Calais.': 'Kal-ay.', 'At 9:02,': 'At nine oh two,', 'by 9:40,': 'by nine forty,', 'by 9 a.m.': 'by nine A M.', 'Gillray': 'Gil-ray', 'Farriner,': 'Farrin-er,'}
src, wav, wj, speed = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
SPEC = sys.argv[5] if len(sys.argv) > 5 else 'am_puck:1'
VOICE = sum(k.get_voice_style(n) * float(w) for n, w in (x.split(':') for x in SPEC.split(',')))
text = re.sub(r'\s+', ' ', open(src).read()).strip()
sents = [s.strip() for s in re.findall(r'[^.!?]+[.!?]*', text) if s.strip()]
chunks = [' '.join(sents[i:i + 2]) for i in range(0, len(sents), 2)]
def say(t):
    for a, b in sorted(SAY.items(), key=lambda x: -len(x[0])): t = t.replace(a, b)
    return t
def spread(a, sr, toks, off):
    hop = sr // 100; n = len(a) // hop; e = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1)); on = e > e.max() * .04
    segs, st = [], None
    for i, v in enumerate(np.r_[on, False]):
        if v and st is None: st = i
        if not v and st is not None:
            if segs and (st - segs[-1][1]) < 8: segs[-1][1] = i
            else: segs.append([st, i])
            st = None
    segs = [(x * .01, y * .01) for x, y in segs] or [(0, len(a) / sr)]
    tot = sum(y - x for x, y in segs); w8 = [len(t) + 2 for t in toks]; per = tot / sum(w8); out, si, used = [], 0, 0.0
    for t, k8 in zip(toks, w8):
        d = k8 * per
        while si < len(segs) - 1 and segs[si][0] + used + d > segs[si][1] + 1e-3: si += 1; used = 0.0
        x = segs[si][0] + used; out.append({'w': t, 'start': round(off + x, 3), 'end': round(off + x + d, 3)}); used += d
    return out
parts, words, t0, SR = [], [], 0.0, 24000
for c in chunks:
    # each sentence of the pair is timed from its own share of the audio, split at the longest pause in the middle
    a, SR = k.create(say(c), voice=VOICE, speed=speed, lang='en-us')
    ss = [s.strip() for s in re.findall(r'[^.!?]+[.!?]*', c) if s.strip()]
    if len(ss) == 2:
        hop = SR // 100; n = len(a) // hop; e = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1)); q = e < e.max() * .04
        frac = len(ss[0]) / len(c); lo, hi = int(n * max(.15, frac - .2)), int(n * min(.85, frac + .2))
        best, bl, run = int(n * frac), 0, 0
        for i in range(lo, hi):
            run = run + 1 if q[i] else 0
            if run > bl: bl, best = run, i - run // 2
        cut = best * hop
        words += spread(a[:cut], SR, ss[0].split(), t0) + spread(a[cut:], SR, ss[1].split(), t0 + cut / SR)
    else:
        words += spread(a, SR, c.split(), t0)
    gap = np.zeros(int(SR * .06), np.float32); parts += [a, gap]; t0 += (len(a) + len(gap)) / SR
sf.write(wav, np.concatenate(parts), SR)
json.dump({'engine': 'Kokoro ' + SPEC + ', 2-sentence passes', 'text': text, 'words': words}, open(wj, 'w'), indent=1)
print(src, round(t0, 1), len(text.split()), 'words', round(len(text.split()) / t0, 2), 'w/s')
# Then the cartoon chain (see SKILL.md "Crew pass"): ffmpeg -i out.wav -af "highpass=f=80,rubberband=pitch=1.07:formant=preserved,
# equalizer=f=220:t=q:w=1:g=-2,equalizer=f=3400:t=q:w=1.2:g=3.5,equalizer=f=9000:t=h:w=2000:g=2,acompressor=threshold=-20dB:
# ratio=4:attack=5:release=80:makeup=3,alimiter=limit=0.95" voice.mp3
