#!/usr/bin/env python3
"""Soundtrack for a 2.5D STICKMAN CARTOON short: voice + plucked music bed + a whoosh on every cut + story sfx.
Everything wraps round the end, so the loop has no seam.   python3 origin3d/audio.py <project> <voice file>
build/audio.json comes from the film (make.py): { T, cuts: [[t, type]], loop, sfx: [[t, type, gain]], music }
music: { bpm: 112, root: 50 (MIDI), scale: 'major'|'minor'|'dorian'|'mixo', moods: [[t, 'calm'|'bright'|'tense'|'warm'|'big']] }
sfx: [t, type, gain, duration] — types: whoosh hit chime ding pop paper bells stamp coins crowd pencil boing thud sparkle tick swell zip slideup slidedown squeak bonk tada cash
  steps (wood|snow|stone: 'steps:snow'), door creak register shipbell splat cheer applause gasp typewriter clock thunder clink pour gulp
  riser impact subdrop scratch laugh
music.hits: [t or word] → a riser before, an impact on it and the music drops out for a beat
ambience per shot (from the set): room fire birds night street city harbour rain wind crowd"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

proj, voice_rel = sys.argv[1], sys.argv[2]
A = json.load(open(os.path.join(proj, 'build', 'audio.json')))
SR = 44100; T = A['T']; N = int(round(T * SR)); rng = np.random.default_rng(5)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(proj, voice_rel), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32)[:N]; voice = np.zeros(N, np.float32); voice[:len(v)] = v
voice = sosfilt(butter(2, 80, 'hp', fs=SR, output='sos'), voice)
# ---- the voice chain (a podcast studio's): EQ, de-esser, breath gate, compressor ----
def smooth_env(x, ms): w = max(1, int(SR * ms / 1000)); return np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same') + 1e-12)
if (A.get('music') or {}).get('voiceChain', True):
    bp = lambda lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), voice)
    voice = voice - .35 * bp(220, 450) + .4 * bp(2500, 5000)                 # less mud, more presence
    ess = bp(5000, 9500); e = smooth_env(ess, 8); th = np.percentile(e[e > 1e-4], 90) if (e > 1e-4).any() else 1
    voice = voice - ess * np.clip(1 - th / np.maximum(e, 1e-9), 0, .7)        # de-esser: tame the loudest S sounds
    env = smooth_env(voice, 25); floor = np.percentile(env, 30); g = np.clip((env - floor * 1.2) / (floor * 2.5 + 1e-9), .12, 1)
    voice = voice * np.convolve(g, np.ones(441) / 441, 'same')                # breath gate: quiet gaps go down, not silent
    env = smooth_env(voice, 12); ref = np.percentile(env[env > 1e-4], 60) if (env > 1e-4).any() else 1
    gain = np.where(env > ref, (env / ref) ** (1 / 3 - 1), 1.0); voice = voice * np.convolve(gain, np.ones(220) / 220, 'same')   # 3:1 compressor
pk = np.percentile(np.abs(voice), 99.5) or 1; voice = np.tanh(voice / pk * 1.1) * .55
music = np.zeros((N, 2)); fx = np.zeros((N, 2))
def add(bus, t, s, g=1.0, pan=0.0):
    i = int(round(t * SR)) % N; l = g * np.sqrt((1 - pan) / 2); r = g * np.sqrt((1 + pan) / 2)
    j = np.arange(i, i + len(s)) % N; np.add.at(bus[:, 0], j, s * l); np.add.at(bus[:, 1], j, s * r)
tt = lambda d: np.arange(int(d * SR)) / SR
band = lambda s, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), s)
noise = lambda d: rng.uniform(-1, 1, int(d * SR))
def pluck(f, d=.6, bright=.5):
    n = max(2, int(SR / f)); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = (bright * buf[i % n] + (1 - bright) * buf[(i + 1) % n]) * .996
    return out * np.minimum(1, tt(d) * 400)
cache = {}
def Pl(m, d=.5, b=.5):
    k = (m, d, b)
    if k not in cache: cache[k] = pluck(440 * 2 ** ((m - 69) / 12), d, b)
    return cache[k]
def drum(f=70, d=.25): t = tt(d); return np.sin(2 * np.pi * (f * t + 40 * np.exp(-t * 30) / 30 * 3)) * np.exp(-t * 16)
def chime(f, d=.8): x = tt(d); return (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 2.76 * x)) * np.exp(-x * 6)
def whoosh(d=.45, up=True):
    x = tt(d); n = noise(d); out = np.zeros_like(n)
    for i in range(8):
        a, b = i * len(n) // 8, (i + 1) * len(n) // 8; f = 300 * (2 ** ((i if up else 7 - i) * .45)); out[a:b] = band(n, f, f * 2.2)[a:b]
    return out * np.sin(np.pi * x / d) ** 2

# ---- music ----
def Mx(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
# music.era picks the band: pluck (default) | lute (1500s–1600s) | maqam (Ottoman, hicaz + darbuka) | ragtime (1890s–1910s piano)
#   | jazz (1920s–40s: walking bass, swing ride, muted chords) | synth (1980s) | orchestral (strings + timpani)
M = A.get('music') or {}
ERA = M.get('era', 'pluck')
SC = {'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10], 'mixo': [0, 2, 4, 5, 7, 9, 10], 'hicaz': [0, 1, 4, 5, 7, 8, 10]}[M.get('scale', 'hicaz' if ERA == 'maqam' else 'dorian' if ERA == 'lute' else 'major')]
root = M.get('root', 50); bpm = M.get('bpm', {'ragtime': 100, 'jazz': 120, 'synth': 110, 'orchestral': 90, 'lute': 96, 'maqam': 104}.get(ERA, 112))
beats = max(8, round(T / (60 / bpm) / 4) * 4); beat = T / beats            # a whole number of beats: the loop stays in time
moods = M.get('moods') or [[0, 'warm']]
deg = lambda d: root + SC[d % 7] + 12 * (d // 7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
PAT = {'calm': [0, 4, 7, 9, 7, 4, 2, 4], 'warm': [0, 4, 7, 11, 9, 7, 4, 2], 'bright': [7, 9, 11, 14, 11, 9, 7, 4], 'tense': [0, 1, 4, 1, 0, 1, 5, 4], 'big': [7, 11, 14, 16, 14, 11, 9, 7]}
def piano(m, d=.6, v=1.0): x = tt(d); f = hz(m); return v * sum(a * np.sin(2 * np.pi * f * h * x) for h, a in ((1, 1), (2, .45), (3, .25), (4, .12))) * np.exp(-x * 5) * np.minimum(1, x * 800)
def saw(m, d=.4, cut=2500): x = tt(d); f = hz(m); w = sum(np.sin(2 * np.pi * f * k * x * (1 + .003 * j)) / k for k in range(1, 12) for j in (0, 1)) / 2; return sosfilt(butter(2, cut, 'lp', fs=SR, output='sos'), w) * np.minimum(1, x * 300) * np.exp(-x * 2)
def strings(m, d): x = tt(d); f = hz(m); w = sum(np.sin(2 * np.pi * f * k * x * (1 + .004 * j) + j) / k for k in range(1, 7) for j in (-1, 0, 1)) / 4; return sosfilt(butter(2, 1800, 'lp', fs=SR, output='sos'), w) * np.sin(np.pi * x / d) ** .7
def bassW(m, d=.3): x = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * x) + .3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 4) * np.minimum(1, x * 500)
def ride(d=.25): return band(noise(d), 5000, 14000) * np.exp(-tt(d) * 14)
def darbuka(kind):
    if kind == 'dum': return drum(75, .3) * 1.1
    return Mx(band(noise(.06), 1500, 6000) * np.exp(-tt(.06) * 60), drum(320, .05) * .4)
for k in range(beats * 2):
    t = k * beat / 2; mood = [m for m in moods if m[0] <= t + .01][-1][1]; pat = PAT.get(mood, PAT['warm']); sw = beat * .08 if ERA in ('jazz', 'ragtime') and k % 2 else 0
    bright = {'calm': .25, 'warm': .45, 'bright': .65, 'tense': .35, 'big': .7}.get(mood, .45); ch = [deg(0), deg(2), deg(4)] if (k // 8) % 2 == 0 else [deg(3), deg(5), deg(7)]
    if ERA == 'pluck':
        add(music, t, Pl(deg(pat[k % 8]) + 12, .5, bright), .5 if k % 2 == 0 else .3, .3 * np.sin(k * .9))
        if k % 2 == 0 and mood != 'calm': add(music, t, drum(66, .28), .9 if k % 4 == 0 else .45)
        if mood in ('bright', 'big') and k % 2: add(music, t, band(noise(.05), 3000, 9000) * np.exp(-tt(.05) * 70), .45, .2)
    elif ERA == 'lute':
        add(music, t, Pl(deg(pat[k % 8]) + 12, .7, .25), .55, -.2)
        if k % 4 == 0: add(music, t, Pl(deg(0), 1.2, .15), .5, .2)
        if k % 4 == 2 and mood != 'calm': add(music, t, band(noise(.08), 2000, 7000) * np.exp(-tt(.08) * 30), .35, .3)   # tambourine
    elif ERA == 'maqam':
        add(music, t, Pl(deg(pat[k % 8]) + 12, .45, .55), .5, .2 * np.sin(k))
        dk = ['dum', 'tek', 'tek', 'dum', 'tek', 'tek', 'tek', 'tek'][k % 8]; add(music, t, darbuka(dk), .8 if dk == 'dum' else .5, -.1)
    elif ERA == 'ragtime':
        add(music, t + sw, piano(ch[0] - 12 if k % 4 < 2 else ch[1] - 12, .3), .55, -.2) if k % 2 == 0 else add(music, t + sw, sum(piano(n, .25, .4) for n in ch), .45, -.1)
        if k % 2 or k % 8 in (2, 6): add(music, t + sw, piano(deg(pat[k % 8]) + 12, .25), .5, .25)
    elif ERA == 'jazz':
        if k % 2 == 0: add(music, t, bassW(deg([0, 2, 4, 5, 4, 2, 1, -1][(k // 2) % 8]) - 12), .9, 0)
        add(music, t + sw, ride(), .35 if k % 2 == 0 else .55, .4)
        if k % 4 == 3: add(music, t + sw, sum(piano(n + 12, .2, .35) for n in ch + [deg(6)]), .5, -.3)
        if k % 8 == 4: add(music, t, band(noise(.08), 800, 3000) * np.exp(-tt(.08) * 40), .4)
    elif ERA == 'synth':
        add(music, t, saw(deg(pat[k % 8]) + 12, .22, 3200), .35, .3 * np.sin(k * .7))
        if k % 2 == 0: add(music, t, saw(deg(0) - 12, .3, 600), .55)
        if k % 4 == 0: add(music, t, drum(55, .35), 1.0)
        if k % 4 == 2: add(music, t, Mx(band(noise(.18), 900, 6000) * np.exp(-tt(.18) * 16), drum(180, .1) * .4), .7)   # gated snare
    elif ERA == 'orchestral':
        if k % 8 == 0: add(music, t, sum(strings(n, beat * 4) for n in [ch[0] - 12, ch[1], ch[2]]) * .5, .7)
        if k % 2 == 0: add(music, t, Pl(deg(pat[k % 8]) + 12, .5, .2), .25)
        if mood in ('tense', 'big') and k % 4 == 0: add(music, t, drum(45, .6) * 1.2, .8)
    if ERA in ('pluck', 'lute', 'maqam') and k % 8 == 0:
        d = beat * 4; x = tt(d); r = deg(0) - 12 + (0 if mood != 'tense' else -1)
        pad = sum(np.sin(2 * np.pi * hz(r + i) * x + j) for j, i in enumerate((0, 7, 12, 16 if SC[2] == 4 else 15))) / 4
        add(music, t, pad * np.sin(np.pi * x / d) ** .5, .4)
# ---- voice effects on chosen stretches: meta.voiceFx = [[from, to, 'radio' | 'phone' | 'echo' | 'whisper' | 'giant']] ----
for a0, a1, kind in A.get('voiceFx', []):
    i0, i1 = int(a0 * SR), min(N, int(a1 * SR)); seg = voice[i0:i1].copy()
    if kind in ('radio', 'phone'): seg = np.tanh(sosfilt(butter(4, [400, 3000] if kind == 'radio' else [300, 3400], 'bp', fs=SR, output='sos'), seg) * 3) * .45 + (band(noise(len(seg) / SR), 3000, 8000) * .02 if kind == 'radio' else 0)
    elif kind == 'echo':
        tail = np.zeros(len(seg) + int(.9 * SR)); tail[:len(seg)] += seg
        for dly, g in ((.22, .45), (.44, .25), (.66, .12)): j = int(dly * SR); tail[j:j + len(seg)] += seg * g
        seg = tail; i1 = min(N, i0 + len(seg)); seg = seg[:i1 - i0]
    elif kind == 'whisper': seg = sosfilt(butter(2, 1800, 'hp', fs=SR, output='sos'), seg) * .8 + band(rng.uniform(-1, 1, len(seg)), 2000, 7000) * np.abs(seg).mean() * 1.5
    elif kind == 'giant': seg = sosfilt(butter(2, 900, 'lp', fs=SR, output='sos'), seg) * 1.3 + np.roll(seg, int(.03 * SR)) * .3
    voice[i0:i1] = seg

# ---- effects ----
for t, kind in A['cuts']: add(fx, t - .18, whoosh(), .9 if kind in ('zoom', 'whip', 'whipdown') else .45, .7 if kind == 'whip' else .1)   # a whip pans the way the picture moves
for t, kind in A['cuts']:
    if kind == 'scroll':
        x = tt(.7); add(fx, t - .4, band(noise(.7), 1500, 8000) * np.sin(np.pi * x / .7) * (1 + .8 * np.sign(np.sin(2 * np.pi * 23 * x))) * .6, 1.0); add(fx, t - .05, drum(55, .45), 1.6)
add(fx, A['loop'] - .2, whoosh(.5), 1.0, .2)
def S(kind):
    if kind == 'whoosh': return whoosh()
    if kind == 'hit': return Mx(drum(52, .5) * 1.4, band(noise(.3), 200, 3000) * np.exp(-tt(.3) * 14) * .5)
    if kind == 'thud': return drum(80, .25)
    if kind == 'chime': return chime(1568, 1.0) * .6
    if kind == 'ding': return chime(2093, .8) * .5
    if kind == 'pop': x = tt(.08); return np.sin(2 * np.pi * (600 * x + 9000 * x * x)) * np.exp(-x * 50)
    if kind == 'paper': x = tt(.5); return band(noise(.5), 1500, 8000) * np.sin(np.pi * x / .5) * .6
    if kind == 'bells':
        out = np.zeros(int(1.6 * SR))
        for i in range(14): s = chime(2400 + (i % 3) * 300, .25) * .4; j = int(i * .1 * SR); out[j:j + len(s)] += s[:len(out) - j]
        return out
    if kind == 'stamp': return Mx(drum(110, .12), band(noise(.08), 300, 2500) * np.exp(-tt(.08) * 50))
    if kind == 'coins':
        out = np.zeros(int(.9 * SR))
        for i in range(7): s = chime(3000 + i * 170, .25) * .3; j = int(rng.uniform(0, .6) * SR); out[j:j + len(s)] += s[:len(out) - j]
        return out
    if kind == 'crowd': x = tt(1.6); return band(noise(1.6), 300, 2500) * np.sin(np.pi * x / 1.6) * (1 + .3 * np.sin(2 * np.pi * 7 * x))
    if kind == 'pencil': x = tt(.6); return band(noise(.6), 2500, 9000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 9 * x))) * np.sin(np.pi * x / .6) * .5
    if kind == 'boing': x = tt(.45); return np.sin(2 * np.pi * (180 * x + 30 * np.sin(x * 70) / 70)) * np.exp(-x * 7)
    if kind == 'sparkle': return Mx(*[chime(2600 + i * 400, .4) * .25 for i in range(4)])
    if kind == 'tick': return band(noise(.02), 2000, 8000)
    if kind == 'swell': x = tt(1.2); return band(noise(1.2), 400, 6000) * (x / 1.2) ** 2
    if kind.startswith('steps'):
        surf = kind.split(':')[1] if ':' in kind else 'wood'; d = dur or 1.6; out = np.zeros(int(d * SR))
        for i in range(int(d / .42)):
            j = int(i * .42 * SR); s1 = {'wood': Mx(drum(140, .09) * .8, band(noise(.05), 400, 2500) * np.exp(-tt(.05) * 60) * .5), 'snow': band(noise(.14), 800, 5000) * np.exp(-tt(.14) * 18) * .7, 'stone': Mx(band(noise(.06), 1500, 7000) * np.exp(-tt(.06) * 70), drum(220, .05) * .4)}[surf]
            out[j:j + len(s1)] += s1[:len(out) - j] * (.8 + .2 * (i % 2))
        return out
    if kind == 'door': x = tt(.9); creak = np.sin(2 * np.pi * (300 + 120 * np.sin(x * 9)) * x) * band(noise(.9), 300, 2000) * np.sin(np.pi * x / .9) * .6; return np.concatenate([creak, drum(70, .3) * 1.2])
    if kind == 'creak': x = tt(.7); return np.sin(2 * np.pi * (250 + 150 * np.sin(x * 7)) * x) * band(noise(.7), 300, 2000) * np.sin(np.pi * x / .7)
    if kind == 'register': return np.concatenate([band(noise(.15), 500, 3000) * np.exp(-tt(.15) * 20), Mx(chime(2637, .9) * .8, chime(3136, .9) * .4)])
    if kind == 'shipbell': return Mx(*[chime(f, 2.4) * a for f, a in ((880, .7), (1320, .3), (2200, .2))])
    if kind == 'splat': return Mx(band(noise(.35), 100, 1800) * np.exp(-tt(.35) * 10) * 1.3, drum(60, .2) * .6)
    if kind in ('cheer', 'applause'):
        d = dur or 2.0; x = tt(d); out = band(noise(d), 600 if kind == 'cheer' else 1500, 4000) * np.sin(np.pi * x / d) ** .5
        if kind == 'applause': out *= .6 + .4 * np.sign(np.sin(2 * np.pi * 11 * x + np.sin(x * 37)))
        return out
    if kind == 'gasp': x = tt(.45); return band(noise(.45), 800, 3500) * np.sin(np.pi * x / .45) ** 2 * .7
    if kind == 'laugh':
        out = np.zeros(int(1.2 * SR))
        for i in range(6): x = tt(.14); s1 = np.sin(2 * np.pi * (260 - i * 8) * x) * band(noise(.14), 300, 2500) * np.sin(np.pi * x / .14); j = int(i * .18 * SR); out[j:j + len(s1)] += s1
        return out
    if kind == 'typewriter':
        d = dur or 1.5; out = np.zeros(int(d * SR))
        for i in range(int(d / .11)): s1 = band(noise(.03), 1500, 7000) * np.exp(-tt(.03) * 90); j = int((i * .11 + rng.uniform(0, .03)) * SR); out[j:j + len(s1)] += s1[:len(out) - j]
        return out
    if kind == 'clock':
        d = dur or 2.0; out = np.zeros(int(d * SR))
        for i in range(int(d / .5)): s1 = band(noise(.02), 2000, 6000) * (1 if i % 2 else .7); j = int(i * .5 * SR); out[j:j + len(s1)] += s1[:len(out) - j]
        return out
    if kind == 'thunder': x = tt(2.5); return sosfilt(butter(2, 300, 'lp', fs=SR, output='sos'), noise(2.5)) * np.exp(-x * 1.4) * (1 + np.sin(x * 9) * .3) * 3
    if kind == 'gong': x = tt(2.2); return (np.sin(2 * np.pi * 110 * x) + .6 * np.sin(2 * np.pi * 167 * x) + .4 * np.sin(2 * np.pi * 253 * x) + .25 * np.sin(2 * np.pi * 331 * x)) * np.exp(-x * 1.5) * np.minimum(1, x * 200) * .45
    if kind == 'gallop': x = tt(1.6); r = np.random.default_rng(7).standard_normal(len(x)); ph = x % .36; hit = np.exp(-ph * 70) + np.exp(-np.clip(ph - .09, 0, None) * 70) * (ph > .09) + .7 * np.exp(-np.clip(ph - .17, 0, None) * 70) * (ph > .17); return r * hit * .35 + np.sin(2 * np.pi * 90 * x) * hit * .3
    if kind == 'camera': x = tt(.28); r = np.random.default_rng(5).standard_normal(len(x)); return r * (np.exp(-x * 90) + np.exp(-np.clip(x - .09, 0, None) * 90) * (x > .09)) * .5
    if kind == 'buzzer': x = tt(.6); return np.sign(np.sin(2 * np.pi * 110 * x)) * .3 * np.minimum(1, (.6 - x) * 25) * np.minimum(1, x * 100)
    if kind == 'stone': x = tt(.8); r = np.cumsum(np.random.default_rng(9).standard_normal(len(x))); r = r - np.convolve(r, np.ones(400) / 400, 'same'); return r / (np.abs(r).max() + 1e-9) * np.exp(-x * 3.5) * .7
    if kind == 'trumpet': x = tt(1.1); f = 320 + 260 * np.minimum(1, x * 4) + 30 * np.sin(2 * np.pi * 9 * x); ph = 2 * np.pi * np.cumsum(f) / SR; return (2 * ((ph / (2 * np.pi)) % 1) - 1) * .22 * np.minimum(1, x * 12) * np.minimum(1, (1.1 - x) * 4)   # an elephant's trumpet
    if kind == 'honk': x = tt(.5); return np.sign(np.sin(2 * np.pi * 415 * x)) * .3 * np.minimum(1, (.5 - x) * 20) + np.sign(np.sin(2 * np.pi * 523 * x)) * .25 * np.minimum(1, (.5 - x) * 20)
    if kind == 'whistle': x = tt(.7); return np.sin(2 * np.pi * (2800 + 300 * np.sign(np.sin(2 * np.pi * 18 * x))) * x) * np.sin(np.pi * x / .7) ** .3 * .5
    # cartoon kit (Dec 2026): the comic sounds kids' shows use on every gag and reveal
    if kind == 'zip': x = tt(.22); return np.sin(2 * np.pi * np.cumsum(500 + 4000 * (x / .22) ** 2) / SR) * band(noise(.22), 1000, 8000) * np.sin(np.pi * x / .22) * .9
    if kind == 'slideup' or kind == 'slidedown':   # a slide whistle, up or down
        x = tt(.7); f = 500 + 1100 * (x / .7 if kind == 'slideup' else 1 - x / .7) + 18 * np.sin(2 * np.pi * 6 * x); ph = 2 * np.pi * np.cumsum(f) / SR
        return (np.sin(ph) + .25 * np.sin(2 * ph)) * np.sin(np.pi * x / .7) ** .4 * .45
    if kind == 'squeak': x = tt(.18); return np.sin(2 * np.pi * np.cumsum(1400 + 900 * np.sin(np.pi * x / .18)) / SR) * np.sin(np.pi * x / .18) * .45
    if kind == 'bonk': x = tt(.35); return Mx(np.sin(2 * np.pi * np.cumsum(420 - 260 * x / .35) / SR) * np.exp(-x * 12) * .9, drum(70, .15) * .7)
    if kind == 'tada':
        out = np.zeros(int(1.4 * SR))
        for i, (f, j0) in enumerate(((523, 0), (659, .08), (784, .16), (1047, .26))):
            x = tt(1.1 - j0); ph = 2 * np.pi * (f + 6 * np.sin(2 * np.pi * 5 * x)) * x; s1 = (2 * ((ph / (2 * np.pi)) % 1) - 1) * .16 * np.minimum(1, x * 30) * np.exp(-x * 1.6); j = int(j0 * SR); out[j:j + len(s1)] += s1[:len(out) - j]
        return out
    if kind == 'cash': return np.concatenate([band(noise(.08), 1500, 6000) * np.exp(-tt(.08) * 40) * .6, Mx(chime(2637, .7) * .7, chime(3520, .7) * .5, *[chime(3000 + i * 230, .3) * .2 for i in range(4)])])
    if kind == 'clink': return Mx(chime(3500, .4) * .6, chime(4200, .3) * .4)
    if kind == 'pour': x = tt(1.0); return band(noise(1.0), 600, 3000) * (.6 + .4 * np.sin(2 * np.pi * 13 * x)) * np.sin(np.pi * x) * .6
    if kind == 'gulp': x = tt(.18); return np.sin(2 * np.pi * (160 - 300 * x) * x) * np.exp(-x * 14) * 1.2
    if kind == 'riser': x = tt(dur or 1.2); return band(rng.uniform(-1, 1, len(x)), 500, 8000) * (x / x[-1]) ** 3 + np.sin(2 * np.pi * (200 + 600 * (x / x[-1]) ** 2) * x) * (x / x[-1]) ** 2 * .3
    if kind == 'impact': return Mx(drum(45, .8) * 1.8, band(noise(.5), 80, 2500) * np.exp(-tt(.5) * 9) * .8, chime(110, 1.0) * .4)
    if kind == 'subdrop': x = tt(1.0); return np.sin(2 * np.pi * (90 - 50 * x) * x) * np.exp(-x * 2.5) * 1.5
    if kind == 'scratch': x = tt(.4); return band(noise(.4), 300, 3000) * np.sin(2 * np.pi * 9 * x) ** 2 * 1.2
    raise SystemExit('unknown sfx ' + kind)
# real recordings win: put <type>.wav / .mp3 / .ogg in origin3d/sfx/ (CC0 sounds, e.g. from freesound.org or kenney.nl) and they replace the synthesized ones
REAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx'); _real = {}
def real(kind):
    if kind in _real: return _real[kind]
    for ext in ('wav', 'mp3', 'ogg', 'flac'):
        f = os.path.join(REAL, f'{kind}.{ext}')
        if os.path.exists(f):
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
            _real[kind] = np.frombuffer(raw, np.float32).astype(np.float64); return _real[kind]
    _real[kind] = None; return None
for t, kind, *g in A['sfx']:
    dur = g[1] if len(g) > 1 else None
    pan = g[2] if len(g) > 2 else rng.uniform(-.3, .3)      # [t, type, gain, duration, pan −1 left … 1 right]
    r = real(kind.split(':')[0]); add(fx, t, r if r is not None else S(kind), g[0] if g else 1.0, pan)
dur = None
# transitions get their own sounds
for t, kind in A['cuts']:
    if kind == 'door': add(fx, t - .2, S('door'), .6)
    if kind == 'ink': add(fx, t - .1, S('splat'), .8)
    if kind == 'page': add(fx, t - .25, S('paper'), 1.0)
    if kind == 'flash': add(fx, t - .02, S('impact'), .5); add(fx, t, S('sparkle'), .5)
# music hits: a riser into the moment, an impact on it, and the music drops out for half a second
drops = list(M.get('drops', []))   # the film adds a half-second drop-out before each reveal (meta.dropouts)
for t in M.get('hits', []):
    add(fx, t - 1.2, S('riser'), .7); add(fx, t, S('impact'), 1.0); drops.append(t)
# ambience: a quiet bed of the place under each shot, faded between shots
def amb(kind, d):
    x = tt(d); n = noise(d)
    if kind == 'room': return sosfilt(butter(2, 400, 'lp', fs=SR, output='sos'), n) * .25
    if kind == 'fire': out = sosfilt(butter(2, 900, 'lp', fs=SR, output='sos'), n) * .3; pops = (rng.random(len(x)) < 12 / SR).astype(float); return out + sosfilt(butter(2, [1500, 6000], 'bp', fs=SR, output='sos'), pops) * 6
    if kind == 'birds':
        out = sosfilt(butter(2, 600, 'lp', fs=SR, output='sos'), n) * .12
        for i in range(int(d * 1.2)):
            c0 = rng.uniform(0, d - .3); y = tt(.18); s1 = np.sin(2 * np.pi * (3000 + 1500 * np.sin(y * 60)) * y) * np.sin(np.pi * y / .18) * .25; j = int(c0 * SR); out[j:j + len(s1)] += s1
        return out
    if kind == 'night':
        out = sosfilt(butter(2, 300, 'lp', fs=SR, output='sos'), n) * .1
        cr = np.sin(2 * np.pi * 4200 * x) * (np.sin(2 * np.pi * 30 * x) > .6) * (np.sin(2 * np.pi * .7 * x) > 0) * .05; return out + cr
    if kind in ('street', 'city'): out = sosfilt(butter(2, [150, 1200], 'bp', fs=SR, output='sos'), n) * (.35 if kind == 'city' else .25); return out * (1 + .3 * np.sin(2 * np.pi * .13 * x))
    if kind == 'harbour':
        out = sosfilt(butter(2, [100, 900], 'bp', fs=SR, output='sos'), n) * (.3 + .25 * np.sin(2 * np.pi * .18 * x))
        for i in range(int(d / 3)):
            c0 = rng.uniform(0, d - .5); y = tt(.4); s1 = np.sin(2 * np.pi * (1800 - 600 * y) * y) * np.sin(np.pi * y / .4) * .2; j = int(c0 * SR); out[j:j + len(s1)] += s1
        return out
    if kind == 'rain': return sosfilt(butter(2, [800, 9000], 'bp', fs=SR, output='sos'), n) * .45
    if kind == 'wind': return sosfilt(butter(2, [200, 1500], 'bp', fs=SR, output='sos'), n) * (.3 + .25 * np.sin(2 * np.pi * .21 * x) ** 2)
    if kind == 'underwater': return sosfilt(butter(2, 350, 'lp', fs=SR, output='sos'), n) * (.5 + .2 * np.sin(2 * np.pi * .3 * x)) + (rng.random(len(x)) < 3 / SR) * .4
    if kind == 'space': return np.sin(2 * np.pi * 55 * x) * .08 + np.sin(2 * np.pi * 82.5 * x + np.sin(x * .5)) * .05
    if kind == 'crowd': return sosfilt(butter(2, [300, 2500], 'bp', fs=SR, output='sos'), n) * .35 * (1 + .2 * np.sin(2 * np.pi * 3 * x))
    return np.zeros(len(x))
# reverb by location: the effects of each shot sound like its place (a room is short, a hall long, outdoors almost dry)
from scipy.signal import fftconvolve
VERB = {'room': (.35, .22), 'fire': (.4, .22), 'hall': (1.6, .35), 'church': (2.6, .4), 'street': (.25, .1), 'city': (.5, .14), 'harbour': (.3, .08), 'birds': (.2, .06), 'night': (.3, .08), 'underwater': (1.2, .45), 'rain': (.3, .1), 'space': (0, 0)}
segs0 = A.get('amb') or []
for i, seg in enumerate(segs0):
    t0, kind = seg[0], seg[1]; place = seg[2] if len(seg) > 2 and seg[2] else kind; d, wet = VERB.get(place, (.3, .1))
    if not d: continue
    t1 = segs0[i + 1][0] if i + 1 < len(segs0) else T; i0, i1 = int(t0 * SR), int(t1 * SR)
    ir = rng.standard_normal(int(d * SR)) * np.exp(-np.arange(int(d * SR)) / (d * SR / 5)); ir /= np.sqrt((ir ** 2).sum())
    if place == 'underwater': ir = sosfilt(butter(2, 600, 'lp', fs=SR, output='sos'), ir)
    for ch in (0, 1):
        tail = fftconvolve(fx[i0:i1, ch], ir)[:N - i0]; fx[i0:i0 + len(tail), ch] += tail * wet
ambBus = np.zeros(N); segs = A.get('amb') or []
for i, (t0, kind, *_r) in enumerate(segs):
    t1 = segs[i + 1][0] if i + 1 < len(segs) else T; d = t1 - t0 + .3
    if not kind or d <= 0: continue
    s1 = amb(kind, d); f = np.minimum(1, np.minimum(tt(d) / .15 if t0 > .01 else 1, (d - tt(d)) / .15 if t0 + d < T - .01 else 1));   # no dip at the loop point j = int(t0 * SR); s1 = (s1 * f)[:N - j]; ambBus[j:j + len(s1)] += s1

env = np.sqrt(np.convolve(voice ** 2, np.ones(2205) / 2205, 'same')); duck = 1 - .5 * np.clip(env / .08, 0, 1)
# a licensed song instead of the generated score: music.song = 'brand/music/<file>.mp3' (path from the repo root), music.songGain
if M.get('song'):
    f = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), M['song'])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(M.get('songStart', 0)), '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    song = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    while len(song) < N: song = np.concatenate([song, song])
    song = song[:N].copy(); x = int(.4 * SR); song[-x:] = song[-x:] * np.linspace(1, 0, x)[:, None] + song[:x] * np.linspace(0, 1, x)[:, None]   # the end runs into the start
    music = song * M.get('songGain', 4.0)
for t in drops: i0, i1 = int(t * SR), int((t + .5) * SR); music[i0:i1] *= np.linspace(.15, 1, i1 - i0)[:, None] if i1 <= N else 1
mix = np.stack([voice, voice], 1) + music * .085 * duck[:, None] + fx * .14 * (.55 + .45 * duck)[:, None] + np.stack([ambBus, ambBus], 1) * .05 * (.6 + .4 * duck)[:, None]
sf.write(os.path.join(proj, 'build', 'mix.wav'), np.clip(mix, -1, 1), SR)
print('soundtrack →', os.path.join(proj, 'build', 'mix.wav'))
