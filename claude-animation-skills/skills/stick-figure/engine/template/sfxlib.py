# Shared sound kit for stick-figure reels: cartoon SFX, a few music styles, and the final mix.
# Everything is synthesised with numpy/scipy (no samples, no licences). Times are voice-over seconds.
#   from sfxlib import *
#   S = Mix(dur)                       # buffers: S.sfx, S.music, S.amb
#   S.add('sfx', horn(), 3.2, .5)
#   funk(S, 0, 10, key=0)              # music beds
#   S.write('audio/mix.wav')           # ducks music under the voice, normalises
import numpy as np, soundfile as sf
from scipy import signal
SR = 44100
rng = np.random.default_rng(7)
def T(n): return np.arange(n) / SR
def N(d): return int(d * SR)
def bp(x, lo, hi, o=2): b, a = signal.butter(o, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, o=2): b, a = signal.butter(o, min(f / (SR / 2), .99), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def noise(d): return rng.standard_normal(N(d))
def fade(x, a=.005, r=.05):
    n = len(x); e = np.ones(n); ia, ir = min(n, N(a)), min(n, N(r))
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ir: e[-ir:] *= np.linspace(1, 0, ir)
    return x * e
def osc(freq, d, kind='sine'):
    n = N(d); f = np.full(n, float(freq)) if np.isscalar(freq) else np.asarray(freq)[:n]
    ph = np.cumsum(f) / SR
    if kind == 'sine': return np.sin(2 * np.pi * ph)
    if kind == 'saw': return 2 * (ph % 1) - 1
    if kind == 'square': return np.sign(np.sin(2 * np.pi * ph))
    if kind == 'tri': return 2 * np.abs(2 * (ph % 1) - 1) - 1
def sweep(f0, f1, d, curve='exp'):
    n = N(d); k = np.linspace(0, 1, n)
    return f0 * (f1 / f0) ** k if curve == 'exp' else f0 + (f1 - f0) * k
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- cartoon SFX ----------------
def whoosh(d=.35, up=True):
    x = noise(d); k = np.linspace(0, 1, len(x)) if up else np.linspace(1, 0, len(x))
    e = np.sin(np.pi * np.linspace(0, 1, len(x))) ** 1.5
    return (bp(x, 250, 1200) * (1 - k) + bp(x, 1500, 6000) * k) * e * 1.6
def thud(f0=70, d=.35, g=1):
    t = T(N(d)); f = f0 * (1 + 1.5 * np.exp(-t * 30)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    return (x + lp(noise(d), 900) * np.exp(-t * 40) * .6) * g
def pop(f=600): t = T(N(.12)); return np.sin(2 * np.pi * np.cumsum(f * (1 + 20 * t)) / SR) * np.exp(-t * 40)
def boing(f=220, d=.5): t = T(N(d)); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def chime(f=1760, d=.8): t = T(N(d)); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def ding(f=1320):
    out = chime(f, 1.0); place(out, chime(f * 1.5, .8) * .4, 0); return out
def sparkle():
    out = np.zeros(N(.8))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): t = T(N(.04)); return hp(noise(.04), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def clang(f0=520, d=1.0):
    t = T(N(d)); x = sum(a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * dd) for k, (r, a, dd) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]))
    return x * .5 + hp(noise(d), 2000) * np.exp(-t * 60) * .8 + thud(90, d, .7)
def horn(d=.45, f=(349, 440)):  # modern car horn: two detuned square tones through a "cone"
    x = sum(osc(fr, d, 'square') for fr in f) * .5; x = bp(x, 300, 3500); return fade(x * .7, .01, .04)
def old_horn():  # ah-oo-gah
    d = .9; f = np.concatenate([sweep(180, 420, .45), sweep(420, 330, .45)])[:N(d)]
    x = osc(f, d, 'saw') * (1 + .3 * osc(28, d)); x = bp(x, 200, 2500)
    e = np.ones(N(d)); e[N(.38):N(.5)] *= .35; return fade(x * e * .6, .02, .08)
def screech(d=.8):
    t = T(N(d)); x = noise(d); f = 2600 + 500 * np.sin(2 * np.pi * 7 * t)
    y = np.zeros_like(x)
    for i in range(0, len(x), 512):  # moving resonance
        seg = x[i:i + 512]; y[i:i + 512] = bp(seg, f[i] - 220, f[i] + 220, 2)
    return fade(y * 2.5 * np.minimum(1, (d - t) / .2), .02, .1)
def crash():
    out = np.zeros(N(1.4)); place(out, thud(55, .6, 1.2), 0); place(out, clang(300, 1.0) * .6, 0)
    t = T(N(1.0)); glass = hp(noise(1.0), 4000) * np.exp(-t * 6) * (rng.random(N(1.0)) > .97) * 3
    place(out, glass, .02); place(out, bp(noise(.5), 200, 2000) * np.exp(-T(N(.5)) * 9), 0); return out
def ka_ching():
    out = np.zeros(N(1.3)); t = T(N(.12)); place(out, hp(noise(.12), 1500) * np.exp(-t * 40) * .8, 0)  # drawer clack
    place(out, thud(160, .15, .5), .0); place(out, chime(2093, 1.1) * 1.2, .12); place(out, chime(3136, 1.0), .14); return out
def whistle(d=.7):
    t = T(N(d)); f = 2900 + 250 * np.sign(np.sin(2 * np.pi * 26 * t)); x = osc(f, d) + hp(noise(d), 3000) * .15
    return fade(x * .5, .01, .06)
def gavel(): return thud(180, .25, 1.0) + hp(noise(.25), 800)[:N(.25)] * np.exp(-T(N(.25)) * 50) * .8
def stamp(): return thud(60, .5, 1.0) + bp(noise(.5), 300, 3000) * np.exp(-T(N(.5)) * 25) * .5
def drumroll(d=1.0, crescendo=True):
    out = np.zeros(N(d + .2)); n = int(d * 28)
    for i in range(n):
        t = T(N(.08)); g = (.3 + .7 * i / n) if crescendo else .7
        place(out, bp(noise(.08), 1500, 7000) * np.exp(-t * 45) * g * (.8 + .4 * rng.random()), i / 28)
    return out
def cymbal(d=1.6): t = T(N(d)); return hp(noise(d), 5000) * np.exp(-t * 2.5) * .7
def party_horn(): d = .6; return fade(bp(osc(sweep(400, 620, d), d, 'saw'), 400, 3000) * .5, .01, .05)
def sad_trombone():
    out = np.zeros(N(2.2))
    for i, (m, d) in enumerate([(58, .35), (57, .35), (56, .35), (55, 1.0)]):
        f = midi(m) * (1 + (.03 * np.sin(2 * np.pi * 6 * T(N(d))) if i == 3 else 0))
        x = osc(f, d, 'saw'); x = lp(x, 1200) * (1 + .3 * osc(6, d)); place(out, fade(x * .4, .03, .08), i * .38)
    return out
def scratch(): d = .35; t = T(N(d)); f = 300 + 1800 * np.abs(np.sin(2 * np.pi * 3 * t)); return fade(bp(noise(d), 200, 4000) * .4 + osc(f, d, 'saw') * .15, .01, .05)
def shutter(): t = T(N(.12)); x = hp(noise(.12), 2000) * (np.exp(-t * 80) + .7 * np.exp(-np.maximum(0, t - .06) * 80) * (t > .06)); return x * .8
def riser(d=2.0): t = T(N(d)); f = 200 * (2 ** (t / d * 2.5)); return (osc(f, d) * .3 + bp(noise(d), 800, 5000) * .3 * (t / d)) * (t / d) ** 2
def splash_sfx(): t = T(N(.4)); return bp(noise(.4), 500, 6000) * np.exp(-t * 9) * .8
def paint_swish(d=1.0): t = T(N(d)); return bp(noise(d), 300, 2500) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 3 * t))) * .4
def car_pass(d=1.2, f0=95):
    t = T(N(d)); c = d / 2; f = f0 * (1 + .25 * np.tanh(-(t - c) * 6)); e = np.exp(-((t - c) / (d * .28)) ** 2)
    x = osc(f, d, 'saw') * .4 + bp(noise(d), 100, 1200) * .6; return lp(x, 1800) * e
def old_engine(d=1.5): t = T(N(d)); return lp(osc(22 + 3 * np.sin(t * 3), d, 'square') * .5 + noise(d) * .2, 500) * .5
def buzz(d=1.0): t = T(N(d)); return bp(osc(220 + 30 * np.sin(2 * np.pi * 5 * t), d, 'saw'), 200, 2000) * .25
def projector(d): t = T(N(d)); return (hp(noise(d), 2500) * (np.sin(2 * np.pi * 18 * t) > .6)) * .15
def wind(d): t = T(N(d)); return lp(noise(d), 600) * (.5 + .5 * np.sin(2 * np.pi * t / 3)) * .4
def rain(d): return (hp(noise(d), 1500) * .25 + lp(noise(d), 400) * .2)
def city(d):  # traffic rumble + distant horns
    x = lp(noise(d), 300) * .5 + bp(noise(d), 300, 1500) * .12
    for k in range(int(d / 3)): place(x, horn(.25, (330 + 40 * (k % 3), 415)) * .12, 1.3 + k * 3.1)
    return x
def cheer(d=1.5): t = T(N(d)); return bp(noise(d), 400, 3500) * (1 + .5 * np.sin(2 * np.pi * 7 * t) * rng.random()) * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .4) * .6
def crowd_gasp(): d = .6; t = T(N(d)); return bp(noise(d), 300, 2500) * np.exp(-((t - .15) / .12) ** 2) * .8

# ---------------- placement + mix ----------------
def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if i >= len(buf) or j <= i: return
    buf[i:j] += x[:j - i] * g
class Mix:
    def __init__(self, dur, warp='audio/warp.json'):
        # cue times are written against the reference voice (audio/words_ref.json); when a new take is aligned,
        # audio/warp.json maps them onto it, exactly like the picture
        import os, json
        self.warp = json.load(open(warp)) if warp and os.path.exists(warp) else None
        self.n = N(self.to_new(dur)); self.sfx = np.zeros(self.n); self.music = np.zeros(self.n); self.amb = np.zeros(self.n)
    def to_new(self, x):
        if not self.warp: return x
        A = self.warp['anchors']
        if x <= A[0][0]: return x - A[0][0] + A[0][1]
        for i in range(len(A) - 1):
            if x <= A[i + 1][0]: k = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + k * (A[i + 1][1] - A[i][1])
        return x - A[-1][0] + A[-1][1]
    def add(self, bus, x, at, g=1.0): place(getattr(self, bus), x, self.to_new(at), g)
    def write(self, path='audio/mix.wav', vo_path='audio/vo.wav', music_g=.26, sfx_g=.7, amb_g=.35, duck=.6):
        vo, vsr = sf.read(vo_path)
        if vo.ndim > 1: vo = vo.mean(1)
        vo = signal.resample_poly(vo, SR, vsr); vo = hp(vo, 90); vo = vo / (np.max(np.abs(vo)) + 1e-9) * .9
        VO = np.zeros(self.n); VO[:min(self.n, len(vo))] = vo[:self.n]
        venv = lp(np.abs(VO), 6); d = 1 - duck * np.clip(venv / .05, 0, 1)
        m = self.music * music_g * d; a = self.amb * amb_g * (1 - .3 * np.clip(venv / .05, 0, 1))
        mono = VO + self.sfx * sfx_g
        # a little stereo width for music and ambience (Haas offset), voice and sfx stay centred
        L = mono + m + a; R = mono + np.roll(m, N(.012)) + np.roll(a, N(.02))
        out = np.stack([L, R], 1); fl = N(.4); out[-fl:] *= np.linspace(1, 0, fl)[:, None]
        db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
        speech = venv > .03
        print('levels dB  voice', db(VO[speech]), ' music under voice', db(m[speech]), ' music alone', db(m[~speech]) if (~speech).any() else '-', ' sfx', db(self.sfx * sfx_g), ' amb', db(a))
        # soft-clip the loudest hits so one crash doesn't push the whole mix down
        ref = np.percentile(np.abs(out[speech]), 99.5) if speech.any() else np.max(np.abs(out))
        out = out * (.72 / (ref + 1e-9)); a_ = np.abs(out); k = .72
        out = np.where(a_ < k, out, np.sign(out) * (k + (1 - k) * np.tanh((a_ - k) / (1 - k))))  # soft knee: only hits above the voice peaks
        out = out / (np.max(np.abs(out)) + 1e-9) * .95; sf.write(path, out, SR)
        print('mix', path, out.shape, 'rms dB', round(20 * np.log10(np.sqrt(np.mean(out ** 2))), 1))

# ---------------- music ----------------
def pluck(f, d=.5, bright=.6):
    n = N(d); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .996
    return out
_pc = {}
def piano(m, d=.6, g=1.0):  # honky-tonk upright: two detuned partial sets, quick decay
    k = ('pn', m, round(d, 2))
    if k not in _pc:
        t = T(N(d)); f = midi(m); x = np.zeros(N(d))
        for det in (1, 1.006):
            for h, a in [(1, 1), (2, .5), (3, .28), (4, .15), (5, .08)]: x += a * np.sin(2 * np.pi * f * det * h * t) * np.exp(-t * (3 + h * 1.5))
        x += hp(noise(d), 2000) * np.exp(-t * 200) * .1
        _pc[k] = x * np.minimum(1, t / .003) * .25
    return _pc[k] * g
def kick(): t = T(N(.3)); return np.sin(2 * np.pi * np.cumsum(50 * (1 + 3 * np.exp(-t * 35))) / SR) * np.exp(-t * 9)
def snare(): t = T(N(.2)); return (bp(noise(.2), 1500, 8000) * .7 + np.sin(2 * np.pi * 190 * t) * .5) * np.exp(-t * 22)
def hat(open_=False): d = .25 if open_ else .05; t = T(N(d)); return hp(noise(d), 7000) * np.exp(-t * (12 if open_ else 90)) * .4
def clap(): out = np.zeros(N(.2)); [place(out, bp(noise(.03), 1000, 5000) * np.exp(-T(N(.03)) * 80), i * .011) for i in range(3)]; place(out, bp(noise(.15), 1000, 5000) * np.exp(-T(N(.15)) * 25), .033); return out * .8
def bass(m, d=.25): f = midi(m); t = T(N(d)); x = osc(f, d, 'saw') * .6 + osc(f, d) * .6; return lp(x, 700) * np.exp(-t * 4) * np.minimum(1, t / .005) * .7
def stab(ms, d=.18):  # brass-ish stab
    t = T(N(d)); x = sum(osc(midi(m) * (1 + det), d, 'saw') for m in ms for det in (-.003, .003)) / (2 * len(ms))
    cut = 600 + 3500 * np.exp(-t * 18); y = np.zeros_like(x)
    for i in range(0, len(x), 256): y[i:i + 256] = lp(x[i:i + 256], cut[i])
    return fade(y * 1.2, .005, .04)
def ragtime(S, t0, t1, key=0, bpm=126, g=1.0):
    """1910s ragtime piano: oom-pah left hand, syncopated right hand"""
    b = 60 / bpm; prog = [(0, [64, 67, 72]), (5, [65, 69, 72]), (7, [65, 67, 71]), (0, [64, 67, 72])]
    mel = [76, 0, 79, 76, 77, 0, 74, 0, 72, 74, 76, 0, 79, 0, 76, 0]
    t = t0; bar = 0
    while t < t1 - .05:
        root, ch = prog[bar % 4]
        for beat in range(4):
            tt = t + beat * b
            if tt >= t1: break
            if beat % 2 == 0: S.add('music', piano(36 + root + key + (7 if beat == 2 else 0), .5, .9), tt, g)
            else:
                for m in ch: S.add('music', piano(m - 12 + key + root * 0, .3, .5), tt, g)
        for i, m in enumerate(mel):
            tt = t + i * b / 4 * 1.0 + (b / 8 if i % 4 == 1 else 0)
            if m and tt < t1: S.add('music', piano(m + key + (root if root != 7 else -1) * 0, .35, .6), tt, g)
        t += 4 * b; bar += 1
def funk(S, t0, t1, key=0, bpm=118, g=1.0, minor=False, drums=True):
    """an upbeat funk groove: four-on-the-floor kick, claps on 2 and 4, 16th hats, slap bass, brass stabs"""
    b = 60 / bpm; root = 40 + key
    bl = [0, 0, 12, 0, 10, 0, 7, 10] if not minor else [0, 0, 12, 0, 10, 0, 7, 3]
    chords = [[64, 67, 71], [65, 69, 72]] if not minor else [[63, 67, 70], [65, 68, 72]]
    t = t0; bar = 0
    while t < t1 - .05:
        for i in range(16):
            tt = t + i * b / 4
            if tt >= t1: break
            if drums:
                if i % 4 == 0: S.add('music', kick(), tt, g * .9)
                if i in (4, 12): S.add('music', clap() + snare() * .6, tt, g * .7)
                S.add('music', hat(i % 4 == 2), tt, g * (.35 if i % 2 else .22))
            if i % 2 == 0: S.add('music', bass(root + bl[(i // 2) % 8] + (5 if bar % 4 == 3 else 0)), tt, g * .9)
            if i in (3, 6, 14): S.add('music', stab([m + key for m in chords[bar % 2]]), tt, g * .45)
        t += 4 * b; bar += 1
def tension(S, t0, t1, g=1.0):
    """ticking + low pulse for a suspense beat"""
    t = t0; b = 60 / 120
    while t < t1 - .05: S.add('music', tick(), t, g * .5); S.add('music', thud(45, .4, .5), t, g * .5) if int((t - t0) / b) % 2 == 0 else None; t += b / 2
def stinger(S, at, key=0, g=1.0):
    for m in (60, 64, 67, 72): S.add('music', stab([m + key], .5), at, g * .5)
    S.add('music', cymbal(1.4), at, g * .6)
