"""Soundtrack for a code-animated short — everything synthesised, no samples.

    python3 -I lib/audio.py build/cues.json

cues.json (written by lib/engine.mjs):
  voice     the voice-over file
  duration  video length in seconds; start/end: the part being rendered
  music     {bpm, root, maqam, gain, sections:[{from,to,mood}]} or null
  sfx       [{t, type, gain, pitch}]
  out       output .wav (voice + score + effects, ducked and loudness-normalised)

Scores: music.kit = 'cine' (2.5D in Blender: a continuous documentary underscore —
pads, bass, piano/bell arpeggios, spiccato strings, light drums, risers and hits),
'toon' (2.5D STICKMAN CARTOON: tuba oom-pah, pizzicato,
marimba, woodblock, whistle; music.scale = major | mixolydian | minor | dorian),
'ottoman' (default), 'mind' (INKBLOT: music box, felt
piano, low strings, ticking clock, heartbeat; music.scale = minor | dorian |
harmonic | major | lydian) or 'vox' (OTTOMAN VOX: an explainer pulse — kick,
sub bass, ticking clicks, felt piano — played with kanun, oud and ney in a maqam).
Space (both kits): the score sits in a synthetic stereo hall/room, effects in
a lighter room, the voice stays dry but gets a rumble filter + gentle
compression, notes are humanised (timing/velocity), and a faint analog bed
(tape hiss / room tone) runs under everything. Optional cues.space =
{reverb, wet, sfxWet, bed, polish}.
Ottoman kit: — ney drone, plucked oud and kanun (Karplus-Strong
strings), def/darbuka (düm / tek / ka) in a maqsum rhythm; moods: intro,
groove, sad, drive, triumph, end. Needs numpy and ffmpeg.
"""
import json, subprocess, sys
import numpy as np

SR = 44100
RNG = np.random.default_rng(7)
HUM = np.random.default_rng(11)  # timing / velocity humanizer


def load_voice(path, dur):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    out = np.zeros(int(dur * SR))
    out[:min(len(v), len(out))] = v[:len(out)]
    return out


def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.1):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-6), 1.0)
    e = e * np.where(t >= a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-6)), 1)
    return e


def boxavg(x, w):
    """np.convolve(x, np.ones(w) / w, mode='same'), from a running sum: O(n)
    instead of O(n*w). A 0.25 s window over a 70 s track took minutes."""
    x = np.asarray(x, dtype=np.float64); n = len(x); w = max(1, int(w))
    if w > n: return np.convolve(x, np.ones(w) / w, mode='same')
    c = np.concatenate(([0.0], np.cumsum(x)))
    m = np.arange(n) + (w - 1) // 2  # 'same' keeps the centre of the full convolution
    return (c[np.minimum(m, n - 1) + 1] - c[np.maximum(m - w + 1, 0)]) / w


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y


def onepole_hp(x, cutoff):
    return x - lowpass(x, cutoff)


def bandnoise(n, lo, hi):
    spec = np.fft.rfft(RNG.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(spec, n)
    return y / (np.abs(y).max() + 1e-9)


def ks_string(freq, dur, bright=0.5, decay=0.996):
    """Karplus-Strong plucked string (oud / kanun)."""
    n = int(dur * SR); p = max(2, int(SR / freq))
    buf = RNG.uniform(-1, 1, p)
    buf = lowpass(buf, 1500 + bright * 6000)
    out = np.zeros(n)
    for i in range(n):
        j = i % p
        out[i] = buf[j]
        buf[j] = decay * 0.5 * (buf[j] + buf[(j + 1) % p])
    return out * env_adsr(n, 0.002, dur * 0.9, 0, 0)


def ney(freq, dur, breath=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.6, 0, 1)
    ph = 2 * np.pi * freq * np.cumsum(vib) / SR
    tone = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    air = bandnoise(n, freq * 0.8, freq * 4) * breath
    e = np.clip(t / 0.35, 0, 1) * np.clip((dur - t) / 0.4, 0, 1)
    return (tone + air) * e


def drum_dum(dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 55 + 60 * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return body + 0.15 * bandnoise(n, 80, 600) * np.exp(-t * 40)


def drum_tek(dur=0.12, lo=1800, hi=6000):
    n = int(dur * SR); t = np.arange(n) / SR
    return bandnoise(n, lo, hi) * np.exp(-t * 55) + 0.4 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 80)


NOTE = {'C': 261.63, 'D': 293.66, 'E': 329.63, 'F': 349.23, 'G': 392.0, 'A': 440.0, 'B': 493.88}
MAQAM = {  # semitones from the root
    'hicaz': [0, 1, 4, 5, 7, 8, 10, 12],
    'rast': [0, 2, 3.5, 5, 7, 9, 10.5, 12],
    'nihavend': [0, 2, 3, 5, 7, 8, 10, 12],
}


def degree_freq(root, scale, deg, octave=0):
    o, d = divmod(deg, 7)
    return root * 2 ** ((scale[d] + 12 * (o + octave)) / 12)


# little Hicaz phrases (scale degrees), one per bar, eighth notes; None = rest
MOTIFS = [
    [0, 1, 2, 3, 4, None, 3, 2], [4, 5, 4, 3, 2, 1, 2, None], [2, 3, 4, 6, 5, 4, 3, 2],
    [4, None, 4, 5, 6, 7, 6, 5], [3, 2, 1, 2, 3, None, 1, 0], [7, 6, 5, 4, 5, 4, 3, 2],
]
MAQSUM = ['D', 'T', None, 'T', 'D', None, 'T', None]  # 8 eighths


def score(cfg, dur):
    L = int(dur * SR)
    left = np.zeros(L + SR * 4); right = np.zeros(L + SR * 4)
    root = NOTE.get(cfg.get('root', 'D'), 293.66) / 2  # D3
    scale = MAQAM.get(cfg.get('maqam', 'hicaz'), MAQAM['hicaz'])
    beat = 60 / cfg.get('bpm', 96); eighth = beat / 2
    cache = {}

    def add(sig, t, g=1.0, pan=0.0):
        # a player is never sample-exact: a few ms early/late, a little louder/softer
        t = t + HUM.normal(0, 0.006); g = g * (1 + HUM.normal(0, 0.09))
        i = int(t * SR)
        if i < 0 or i >= len(left): return
        s = sig[:len(left) - i] * g
        left[i:i + len(s)] += s * (1 - max(0, pan)); right[i:i + len(s)] += s * (1 + min(0, pan))

    def pluck(freq, d, bright, decay):
        k = (round(freq, 1), d, bright, decay)
        if k not in cache: cache[k] = ks_string(freq, d, bright, decay)
        return cache[k]

    dum, tek, ka = drum_dum(), drum_tek(), drum_tek(0.08, 2500, 8000) * 0.5
    zil = bandnoise(int(1.2 * SR), 5000, 14000) * np.exp(-np.arange(int(1.2 * SR)) / SR * 4)
    for sec in cfg.get('sections', []):
        a, b, mood = sec['from'], sec['to'], sec['mood']
        # drone (ney on root + fifth), swelling across the section
        if mood in ('intro', 'sad', 'groove', 'drive', 'triumph'):
            g = {'intro': 0.22, 'sad': 0.18, 'groove': 0.1, 'drive': 0.1, 'triumph': 0.12}[mood]
            add(ney(root, b - a + 0.6), a, g, -0.2)
            add(ney(root * 1.5, b - a + 0.6, 0.35), a, g * 0.55, 0.2)
        bar = int(a / (eighth * 8))
        t = bar * eighth * 8
        while t < b:
            motif = MOTIFS[bar % len(MOTIFS)]
            for k in range(8):
                tt = t + k * eighth
                if tt < a or tt >= b: continue
                # percussion
                hit = MAQSUM[k]
                if mood in ('groove', 'drive', 'triumph'):
                    if hit == 'D': add(dum, tt, 0.9)
                    elif hit == 'T': add(tek, tt, 0.45, 0.3)
                    if mood in ('drive', 'triumph') and hit is None: add(ka, tt, 0.5, -0.3)
                    if mood in ('drive', 'triumph'): add(ka, tt + eighth / 2, 0.3, 0.3)
                    if mood == 'triumph' and k == 0 and bar % 2 == 0: add(zil, tt, 0.18, 0.4)
                elif mood == 'sad' and k == 0: add(dum, tt, 0.5)
                # melody: oud (low, every eighth in groove), kanun (high) in drive/triumph
                deg = motif[k]
                if deg is None: continue
                if mood == 'intro' and k % 2 == 0:
                    add(pluck(degree_freq(root, scale, deg, 1), 1.2, 0.8, 0.997), tt, 0.25, 0.3)
                elif mood == 'groove':
                    add(pluck(degree_freq(root, scale, deg, 0), 0.9, 0.5, 0.995), tt, 0.32, -0.1)
                elif mood == 'sad' and k % 4 == 0:
                    add(pluck(degree_freq(root, scale, 7 - deg % 8, 0), 1.6, 0.3, 0.996), tt, 0.3, 0)
                elif mood in ('drive', 'triumph'):
                    add(pluck(degree_freq(root, scale, deg, 0), 0.8, 0.55, 0.995), tt, 0.28, -0.15)
                    if mood == 'triumph' or k % 2 == 0:
                        add(pluck(degree_freq(root, scale, deg, 1), 0.6, 0.9, 0.994), tt + 0.01, 0.2, 0.25)
            t += eighth * 8; bar += 1
        if mood == 'end':  # final chord and one last big düm
            for deg, pan in ((0, -0.3), (2, 0), (4, 0.3), (7, 0)):
                add(pluck(degree_freq(root, scale, deg, 0), 3.0, 0.6, 0.998), a + 0.02 * deg, 0.35, pan)
            add(ney(root, 3.0), a, 0.25)
            add(dum, a, 1.2)
    return left[:L], right[:L]


# ---------- 'mind' kit (INKBLOT style): music box, felt piano, low strings,
# a ticking clock and a heartbeat. Moods: intro, groove, sad, drive, tense,
# triumph, end. Select with music.kit = 'mind' and music.scale. ----------
SCALES = {
    'minor': [0, 2, 3, 5, 7, 8, 10, 12], 'dorian': [0, 2, 3, 5, 7, 9, 10, 12],
    'harmonic': [0, 2, 3, 5, 7, 8, 11, 12], 'major': [0, 2, 4, 5, 7, 9, 11, 12],
    'lydian': [0, 2, 4, 6, 7, 9, 11, 12],
}
PROGRESSION = [0, 5, 2, 6]  # i – VI – III – VII (the "sad but driving" loop)


def musicbox(freq, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    s = (np.sin(2 * np.pi * freq * t) * np.exp(-t * 3.2)
         + 0.35 * np.sin(2 * np.pi * freq * 2.005 * t) * np.exp(-t * 5)
         + 0.12 * np.sin(2 * np.pi * freq * 5.43 * t) * np.exp(-t * 11))
    return s * np.clip(t / 0.002, 0, 1)


def piano(freq, dur=2.0, soft=0.6):
    """Felt piano: 3 slightly detuned strings per note (they beat, like a real
    unison), stretched partials, upper partials die first, a soft hammer thump."""
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for k in range(1, 9):
        fk = freq * k * (1 + 0.0004 * k * k)
        if fk > 9000: break
        amp = (1 / k ** 1.5) * (0.55 if k == 1 else 1)
        dec = 1.2 + k * soft * 0.9
        for det, ph in ((-0.0009, 0.0), (0.0, 1.3), (0.0011, 2.1)):
            s += amp / 3 * np.sin(2 * np.pi * fk * (1 + det) * t + ph) * np.exp(-t * dec)
    # two-stage decay: a quick drop after the strike, then the long ring
    s *= (0.6 + 0.4 * np.exp(-t * 6)) * np.clip(t / 0.004, 0, 1)
    n = min(len(t), int(0.05 * SR))
    s[:n] += (bandnoise(n, 60, 900) * 0.5 + bandnoise(n, 900, 4000) * 0.15) * np.exp(-t[:n] * 120) * 0.25
    return s * 0.55


def strings(freq, dur):
    """A small bowed ensemble: 5 players slightly out of tune with each other,
    each with their own slow vibrato, a soft bow attack and a dark tone."""
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    g = np.random.default_rng(int(freq * 10) % 9973)
    for det in (-0.006, -0.0025, 0.0, 0.003, 0.0055):
        rate, depth, ph0 = g.uniform(4.6, 5.6), g.uniform(0.0018, 0.003), g.uniform(0, 6.28)
        vib = 1 + depth * np.sin(2 * np.pi * rate * t + ph0) * np.clip((t - 0.25) / 0.6, 0, 1)
        ph = 2 * np.pi * freq * (1 + det) * np.cumsum(vib) / SR
        for k in range(1, 8):
            s += (1 / k ** 1.6) * np.sin(k * ph + g.uniform(0, 6.28))
    e = np.clip(t / 0.9, 0, 1) ** 1.5 * np.clip((dur - t) / 0.7, 0, 1)
    bow = bandnoise(len(t), freq * 1.5, freq * 6) * 0.05
    return (s * 0.2 + bow) * e * 0.12


def tick(high=True):
    n = int(0.05 * SR); t = np.arange(n) / SR
    f = 3200 if high else 2100
    return (bandnoise(n, f * 0.7, f * 2.2) * 0.6 + np.sin(2 * np.pi * f * t)) * np.exp(-t * 160)


def kick(dur=0.35):
    t = np.arange(int(dur * SR)) / SR
    f = 48 + 90 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)


def brush(dur=0.25):
    t = np.arange(int(dur * SR)) / SR
    return bandnoise(len(t), 1800, 9000) * np.clip(t / 0.02, 0, 1) * np.exp(-t * 18) * 0.5


def heartbeat():
    out = np.zeros(int(0.7 * SR))
    for at, g in ((0, 1.0), (0.22, 0.7)):
        k = kick(0.3) * g; i = int(at * SR); out[i:i + len(k)] += k
    return out


def score_mind(cfg, dur):
    L = int(dur * SR)
    left = np.zeros(L + SR * 4); right = np.zeros(L + SR * 4)
    root = NOTE.get(cfg.get('root', 'D'), 293.66) / 2
    scale = SCALES.get(cfg.get('scale', 'minor'), SCALES['minor'])
    beat = 60 / cfg.get('bpm', 92); eighth = beat / 2
    cache = {}

    def add(sig, t, g=1.0, pan=0.0):
        # a player is never sample-exact: a few ms early/late, a little louder/softer
        t = t + HUM.normal(0, 0.006); g = g * (1 + HUM.normal(0, 0.09))
        i = int(t * SR)
        if i < 0 or i >= len(left): return
        s = sig[:len(left) - i] * g
        left[i:i + len(s)] += s * (1 - max(0, pan)); right[i:i + len(s)] += s * (1 + min(0, pan))

    def inst(name, f, d):
        k = (name, round(f, 2), d)
        if k not in cache: cache[k] = {'box': musicbox, 'piano': piano}[name](f, d)
        return cache[k]

    tk, tc, kk, br, hb = tick(True), tick(False), kick(), brush(), heartbeat()
    F = lambda deg, octv=0: degree_freq(root, scale, deg, octv)
    for sec in cfg.get('sections', []):
        a, b, mood = sec['from'], sec['to'], sec['mood']
        bar = int(a / (beat * 4)); t = bar * beat * 4
        while t < b:
            ch = PROGRESSION[bar % 4]
            tones = [ch, ch + 2, ch + 4]
            # pad under each bar
            if mood in ('intro', 'sad', 'tense', 'drive', 'triumph', 'groove'):
                pg = {'intro': 0.5, 'sad': 0.6, 'tense': 0.55, 'drive': 0.35, 'triumph': 0.45, 'groove': 0.25}[mood]
                st = max(t, a); d = min(beat * 4, b - st) + 0.5
                if d > 0.3:
                    for j, dg in enumerate(tones):
                        add(strings(F(dg, -1 if mood == 'tense' else 0), d), st, pg * (0.9 if j == 0 else 0.6), (j - 1) * 0.4)
            for k8 in range(8):
                tt = t + k8 * eighth
                if tt < a or tt >= b: continue
                on_beat = k8 % 2 == 0
                # clock ticks
                if mood in ('intro', 'tense', 'groove') and on_beat: add(tk if (k8 // 2) % 2 == 0 else tc, tt, 0.35 if mood != 'groove' else 0.22, 0.35)
                if mood == 'drive': add(tk, tt, 0.16, 0.4)
                # drums
                if mood in ('groove',) and k8 in (0, 4): add(kk, tt, 0.6)
                if mood in ('drive', 'triumph') and on_beat: add(kk, tt, 0.7)
                if mood in ('drive', 'triumph') and k8 in (2, 6): add(br, tt, 0.9, -0.2)
                if mood in ('tense', 'sad') and k8 == 0: add(hb, tt, 0.8 if mood == 'tense' else 0.5)
                # piano broken chords
                if mood in ('groove', 'drive', 'triumph'):
                    pat = [0, 2, 1, 2, 0, 2, 1, 2] if mood == 'groove' else [0, 1, 2, 1, 2, 1, 0, 1]
                    dg = tones[pat[k8]]
                    add(inst('piano', F(dg, 0 if pat[k8] else -1), 1.2), tt, 0.5 if mood == 'groove' else 0.45, -0.15)
                if mood == 'sad' and k8 == 0:
                    for j, dg in enumerate(tones): add(inst('piano', F(dg, -1 if j == 0 else 0), 3.0), tt + j * 0.03, 0.4)
                # music box
                if mood == 'intro' and on_beat: add(inst('box', F(tones[(k8 // 2) % 3], 2), 1.6), tt, 0.35, 0.3)
                if mood == 'sad' and k8 in (2, 6): add(inst('box', F(tones[(k8 // 4 + bar) % 3], 2), 1.6), tt, 0.3, 0.3)
                if mood == 'tense' and k8 == 6 and bar % 2: add(inst('box', F(ch, 2) * 2 ** (1 / 12), 1.6), tt, 0.25, 0.3)
                if mood == 'triumph': add(inst('box', F(tones[[0, 1, 2, 1, 2, 3, 2, 1][k8] % 3] + (7 if k8 == 5 else 0), 2), 1.6), tt, 0.3, 0.3)
                if mood == 'groove' and k8 in (3, 7) and bar % 2: add(inst('box', F(tones[2], 2), 1.6), tt, 0.2, 0.35)
            t += beat * 4; bar += 1
        if mood == 'end':
            for j, dg in enumerate((0, 2, 4, 7)):
                add(inst('piano', F(dg, -1 if j == 0 else 0), 4.0), a + 0.03 * j, 0.55, (j - 1.5) * 0.3)
                add(inst('box', F(dg, 2), 1.6), a + 0.25 + 0.18 * j, 0.3, 0.3)
            add(strings(F(0, -1), 4.0), a, 0.5)
            add(kk, a, 0.8)
    return left[:L], right[:L]


# ---------- 'vox' kit (OTTOMAN VOX style): the explainer pulse of a Vox video
# played by an Ottoman ensemble. A soft four-on-the-floor kick and a sub bass
# on the maqam's root, a felt-piano chord pad, ticking 16th "clock" clicks,
# kanun (plucked zither) arpeggios in the maqam, darbuka tek accents, ney in
# the quiet parts. Moods: intro, groove, sad, tense, drive, triumph, end.
# Select with music.kit = 'vox' and music.maqam (hicaz | rast | nihavend). ----------
VOX_BASS = [0, 0, 5, 3]  # maqam degrees for the bass, one per bar


def sub(freq, dur):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
    return s * np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.08, 0, 1) * 0.5


def score_vox(cfg, dur):
    L = int(dur * SR)
    left = np.zeros(L + SR * 4); right = np.zeros(L + SR * 4)
    root = NOTE.get(cfg.get('root', 'D'), 293.66) / 2  # D3
    scale = MAQAM.get(cfg.get('maqam', 'hicaz'), MAQAM['hicaz'])
    beat = 60 / cfg.get('bpm', 104); s16 = beat / 4
    cache = {}

    def add(sig, t, g=1.0, pan=0.0):
        t = t + HUM.normal(0, 0.004); g = g * (1 + HUM.normal(0, 0.08))
        i = int(t * SR)
        if i < 0 or i >= len(left): return
        s = sig[:len(left) - i] * g
        left[i:i + len(s)] += s * (1 - max(0, pan)); right[i:i + len(s)] += s * (1 + min(0, pan))

    def get(name, f, d, *a):
        k = (name, round(f, 2), d) + a
        if k not in cache:
            cache[k] = {'kanun': lambda: ks_string(f, d, 0.85, 0.995), 'oud': lambda: ks_string(f, d, 0.45, 0.996),
                        'piano': lambda: piano(f, d), 'sub': lambda: sub(f, d), 'ney': lambda: ney(f, d)}[name]()
        return cache[k]

    F = lambda deg, octv=0: degree_freq(root, scale, deg, octv)
    kk, tk, tc, tek, hb = kick(0.3), tick(True), tick(False), drum_tek(), heartbeat()
    arp = [0, 2, 4, 7, 4, 2, 4, 6, 0, 2, 4, 7, 6, 4, 2, 1]
    for sec in cfg.get('sections', []):
        a, b, mood = sec['from'], sec['to'], sec['mood']
        if mood in ('intro', 'sad', 'tense'):  # the ney breathes under the quiet parts
            add(get('ney', root * (1.5 if mood == 'tense' else 1), round(b - a + 0.6, 2)), a, 0.16, -0.2)
        bar = int(a / (beat * 4)); t = bar * beat * 4
        while t < b:
            bd = VOX_BASS[bar % 4]
            chord = [bd, bd + 2, bd + 4]
            st = max(t, a); d = round(min(beat * 4, b - st) + 0.3, 2)
            if mood in ('groove', 'drive', 'triumph', 'sad') and d > 0.35:
                for j, dg in enumerate(chord):
                    add(get('piano', F(dg, 0), 2.4), st + j * 0.012, 0.22 if mood != 'sad' else 0.3, (j - 1) * 0.35)
            if mood in ('groove', 'drive', 'triumph', 'tense') and d > 0.35:
                add(get('sub', F(bd, -1), d), st, 0.5 if mood != 'tense' else 0.35)
            for k16 in range(16):
                tt = t + k16 * s16
                if tt < a or tt >= b: continue
                if mood in ('groove', 'drive', 'triumph') and k16 % 4 == 0: add(kk, tt, 0.55 if mood == 'groove' else 0.7)
                if mood in ('intro', 'groove', 'tense', 'drive', 'triumph') and k16 % 2 == 0:
                    add(tk if k16 % 4 else tc, tt, {'intro': 0.18, 'groove': 0.14, 'tense': 0.24, 'drive': 0.16, 'triumph': 0.16}[mood], 0.4 if k16 % 4 else -0.3)
                if mood in ('drive', 'triumph') and k16 in (4, 12): add(tek, tt, 0.4, 0.25)
                if mood == 'tense' and k16 == 0: add(hb, tt, 0.7)
                # kanun arpeggio in the maqam (16ths in drive/triumph, 8ths otherwise)
                step = 1 if mood in ('drive', 'triumph') else 2
                if mood in ('intro', 'groove', 'drive', 'triumph') and k16 % step == 0:
                    dg = bd + arp[k16]
                    g = {'intro': 0.2, 'groove': 0.2, 'drive': 0.17, 'triumph': 0.2}[mood]
                    add(get('kanun', F(dg, 1), 0.7), tt, g, 0.3 if (k16 // 2) % 2 else -0.05)
                if mood == 'sad' and k16 in (0, 6, 10):
                    add(get('oud', F(chord[(k16 // 6) % 3], 0), 1.6), tt, 0.28, -0.1)
            t += beat * 4; bar += 1
        if mood == 'end':
            for j, dg in enumerate((0, 2, 4, 7)):
                add(get('piano', F(dg, -1 if j == 0 else 0), 4.0), a + 0.03 * j, 0.45, (j - 1.5) * 0.3)
                add(get('kanun', F(dg, 1), 1.6), a + 0.2 + 0.12 * j, 0.3, 0.3)
            add(get('sub', F(0, -1), 2.5), a, 0.6)
            add(kk, a, 0.8)
    return left[:L], right[:L]



# ---------- 'toon' kit (2.5D STICKMAN CARTOON style): a bouncy cartoon score.
# Tuba "oom" on 1 and 3, a pizzicato "pah" chord on 2 and 4, a marimba line in
# 8ths, a woodblock tick, a whistled tune in the light parts, a shaker in the
# fast ones; sad = slow pizzicato and a low clarinet-ish reed, tense = a sneaky
# staccato bass walk. Major key by default (music.scale = major | mixolydian |
# minor | dorian). Moods: intro, groove, sad, tense, drive, triumph, end.
# Select with music.kit = 'toon'. ----------
TOON_PROG = [0, 3, 4, 0, 0, 5, 3, 4]  # I – IV – V – I, I – vi – IV – V


def marimba(freq, dur=0.5):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * freq * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 28)
    return s * np.clip(t / 0.002, 0, 1) * 0.6


def tuba(freq, dur=0.32):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(4 * np.pi * freq * t) + 0.22 * np.sin(6 * np.pi * freq * t)
    return s * np.clip(t / 0.02, 0, 1) * np.exp(-t * 5) * np.clip((dur - t) / 0.04, 0, 1) * 0.42


def whistle(freq, dur=0.4):
    t = np.arange(int(dur * SR)) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.15, 0, 1)
    s = np.sin(2 * np.pi * np.cumsum(freq * vib) / SR) + bandnoise(len(t), freq * 0.9, freq * 1.2) * 0.05
    return s * np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.06, 0, 1) * 0.3


def woodblock(high=True):
    t = np.arange(int(0.08 * SR)) / SR
    f = 1250 if high else 880
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 70) * 0.6


def shaker():
    n = int(0.07 * SR); t = np.arange(n) / SR
    return bandnoise(n, 5000, 12000) * np.sin(np.pi * t / t[-1]) ** 2 * 0.35


def reed(freq, dur):
    t = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * freq * k * t) / k for k in (1, 3, 5, 7))
    return s * np.clip(t / 0.06, 0, 1) * np.clip((dur - t) / 0.12, 0, 1) * 0.22


TOON_TUNE = [0, 2, 4, None, 4, 5, 4, 2, 0, None, 2, 4, 2, 0, -1, None]  # 8ths over two bars


def score_toon(cfg, dur):
    L = int(dur * SR)
    left = np.zeros(L + SR * 4); right = np.zeros(L + SR * 4)
    root = NOTE.get(cfg.get('root', 'F'), 349.23) / 2  # F3
    scale = SCALES.get(cfg.get('scale', 'major'), SCALES['major'])
    beat = 60 / cfg.get('bpm', 118); e8 = beat / 2
    cache = {}

    def add(sig, t, g=1.0, pan=0.0):
        t = t + HUM.normal(0, 0.003); g = g * (1 + HUM.normal(0, 0.07))
        i = int(t * SR)
        if i < 0 or i >= len(left): return
        s = sig[:len(left) - i] * g
        left[i:i + len(s)] += s * (1 - max(0, pan)); right[i:i + len(s)] += s * (1 + min(0, pan))

    def get(name, f, d=None):
        k = (name, round(f, 2), d)
        if k not in cache:
            cache[k] = {'pizz': lambda: ks_string(f, d or 0.35, 0.7, 0.985), 'marimba': lambda: marimba(f, d or 0.5), 'tuba': lambda: tuba(f, d or 0.32),
                        'whistle': lambda: whistle(f, d or 0.4), 'reed': lambda: reed(f, d or 1.0), 'piano': lambda: piano(f, d or 1.2)}[name]()
        return cache[k]

    F = lambda deg, octv=0: degree_freq(root, scale, deg, octv)
    wb, wl, sh, kk = woodblock(True), woodblock(False), shaker(), kick(0.25)
    for sec in cfg.get('sections', []):
        a, b, mood = sec['from'], sec['to'], sec['mood']
        bar = int(a / (beat * 4)); t = bar * beat * 4
        while t < b:
            ch = TOON_PROG[bar % len(TOON_PROG)]
            for k8 in range(8):
                tt = t + k8 * e8
                if tt < a or tt >= b: continue
                on = k8 % 2 == 0; bt = k8 // 2
                if mood in ('groove', 'drive', 'triumph', 'intro'):
                    if on and bt in (0, 2): add(get('tuba', F(ch if bt == 0 else ch + 4, -1)), tt, 0.7 if mood != 'intro' else 0.45, -0.1)
                    if on and bt in (1, 3):
                        for j, dg in enumerate((ch, ch + 2, ch + 4)): add(get('pizz', F(dg, 0), 0.3), tt + j * 0.006, 0.26, (j - 1) * 0.4)
                    if mood != 'intro': add(get('marimba', F(ch + (0, 2, 4, 2, 4, 7, 4, 2)[k8], 1)), tt, 0.24 if mood == 'groove' else 0.28, 0.35 if k8 % 2 else -0.2)
                    add(wb if on else wl, tt, 0.12 if mood == 'groove' else 0.16, 0.5)
                    if mood in ('drive', 'triumph'):
                        add(sh, tt + e8 / 2, 0.18, -0.45)
                        if on and bt in (0, 2): add(kk, tt, 0.45)
                    if mood in ('groove', 'triumph') and (bar % 4) in (0, 1):
                        n = TOON_TUNE[(bar % 2) * 8 + k8]
                        if n is not None: add(get('whistle', F(n, 2), round(e8 * 0.95, 3)), tt, 0.2, 0.15)
                elif mood == 'sad':
                    if on and bt in (0, 2): add(get('pizz', F(ch, -1), 0.6), tt, 0.3)
                    if k8 == 0: add(get('reed', F(ch + 2, 0), round(beat * 3.6, 3)), tt, 0.32, 0.1)
                    if k8 in (3, 7): add(get('marimba', F(ch + 4, 1), 0.8), tt, 0.14, 0.3)
                elif mood == 'tense':  # tiptoe: a staccato walking bass and woodblock ticks
                    walk = (0, 1, 2, 3, 4, 3, 2, 1)[k8]
                    add(get('pizz', F(ch + walk, -1), 0.18), tt, 0.38, -0.2)
                    if on: add(wl, tt, 0.14, 0.45)
            t += beat * 4; bar += 1
        if mood == 'end':  # the button: a rising marimba run into a big pizzicato + tuba chord
            for j, dg in enumerate((0, 2, 4, 7)): add(get('marimba', F(dg, 1)), a + j * 0.07, 0.3, (j - 1.5) * 0.3)
            for j, dg in enumerate((0, 2, 4, 7)): add(get('pizz', F(dg, 0), 0.8), a + 0.3 + j * 0.008, 0.32, (j - 1.5) * 0.3)
            add(get('tuba', F(0, -1), 0.8), a + 0.3, 0.8)
            add(kk, a + 0.3, 0.7)
    return left[:L], right[:L]

# ---------- 'cine' kit (2.5D STICKMAN CARTOON, Dec 2026): a continuous documentary underscore.
# The reference shorts (three Rick's Clips videos, frame-by-frame + spectrogram study) never leave
# silence under the voice: a held pad and a bass line run the whole film, a soft piano or bell
# arpeggio keeps it moving, light drums come in for the fast parts, a riser + hit marks the big
# turns. Pads sit above the voice (C4–C6), the bass below it, both with harmonics a phone speaker
# can play. Same moods as 'toon': intro, groove, sad, tense, drive, triumph, end. ----------
CINE_PROG = {  # (chord roots as scale degrees, bars per chord)
    'intro': ([0, 5, 3, 4], 2), 'groove': ([0, 4, 5, 3], 1), 'sad': ([5, 3, 0, 4], 2), 'tense': ([5, 5, 1, 4], 2),
    'drive': ([5, 3, 0, 4], 1), 'triumph': ([3, 4, 0, 0], 1), 'end': ([0], 4),
}
CINE_ARP = {'groove': [0, 2, 4, 7, 9, 7, 4, 2], 'drive': [0, 4, 7, 4, 0, 4, 7, 4], 'triumph': [0, 2, 4, 7, 4, 7, 9, 11],
            'intro': [7, None, 4, None, 9, None, 4, None], 'sad': [0, None, 4, None, 7, None, 4, None]}


def pad(freq, dur, seed=0):
    """A warm string/synth pad: four detuned saw-ish voices whose top harmonics breathe slowly."""
    t = np.arange(int(dur * SR)) / SR
    g = np.random.default_rng(seed * 7919 + int(freq * 10))
    s = np.zeros_like(t)
    lfo = 0.62 + 0.3 * np.sin(2 * np.pi * g.uniform(0.12, 0.22) * t + g.uniform(0, 6.28))
    for det in (-0.0068, -0.0021, 0.0026, 0.0071):
        ph = 2 * np.pi * freq * (1 + det) * t + g.uniform(0, 6.28)
        amp = np.ones_like(t)
        for k in range(1, 9):
            if freq * k > 3600: break
            s += amp * (1 / k ** 1.3) * np.sin(k * ph)
            amp = amp * lfo
    e = np.clip(t / 1.0, 0, 1) ** 1.4 * np.clip((dur - t) / 1.1, 0, 1)
    return s * e * 0.045


def cbass(freq, dur, pluck=False):
    """Bass with 2nd–4th harmonics so it still reads on a phone speaker."""
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(4 * np.pi * freq * t) + 0.28 * np.sin(6 * np.pi * freq * t) + 0.12 * np.sin(8 * np.pi * freq * t)
    e = np.clip(t / (0.006 if pluck else 0.08), 0, 1) * np.clip((dur - t) / (0.04 if pluck else 0.35), 0, 1)
    if pluck: e = e * np.exp(-t * 6)
    return s * e * 0.15


def spic(freq, dur=0.22):
    """Short bowed strings (spiccato) for the driving ostinato."""
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for det in (-0.004, 0.0035):
        for k in range(1, 8):
            if freq * k > 6000: break
            s += np.sin(2 * np.pi * freq * (1 + det) * k * t) / k ** 1.3
    s += bandnoise(len(t), freq * 2, freq * 8) * 0.08
    return s * np.clip(t / 0.012, 0, 1) * np.exp(-t * 12) * np.clip((dur - t) / 0.03, 0, 1) * 0.12


def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR
    env = sum(np.exp(-np.clip(t - d, 0, None) * 140) * (t >= d) for d in (0.0, 0.011, 0.023)) + 0.6 * np.exp(-np.clip(t - 0.03, 0, None) * 22) * (t >= 0.03)
    return bandnoise(n, 900, 5200) * env * 0.4


def riser(dur):
    """Filtered noise + a rising tone that swells into a big moment."""
    n = int(dur * SR); t = np.arange(n) / SR
    u = t / dur
    f = 180 * 2 ** (u * 2.6)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    s = (bandnoise(n, 500, 9000) * (0.3 + 0.7 * u) + tone) * u ** 2.6
    return s * 0.35


def boom():
    """The hit at a turn: a low drop, a soft crash."""
    t = np.arange(int(2.4 * SR)) / SR
    f = 38 + 70 * np.exp(-t * 9)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) + 0.5 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3)
    crash = bandnoise(len(t), 3500, 13000) * np.exp(-t * 2.4) * 0.22
    return (low * 0.7 + crash) * np.clip(t / 0.003, 0, 1)


def score_cine(cfg, dur):
    L = int(dur * SR)
    left = np.zeros(L + SR * 6); right = np.zeros(L + SR * 6)
    root = NOTE.get(cfg.get('root', 'C'), 261.63) / 2  # C3
    scale = SCALES.get(cfg.get('scale', 'major'), SCALES['major'])
    beat = 60 / cfg.get('bpm', 108); e8 = beat / 2; barl = beat * 4
    cache = {}

    def add(sig, t, g=1.0, pan=0.0, hum=True):
        if hum: t = t + HUM.normal(0, 0.003); g = g * (1 + HUM.normal(0, 0.06))
        i = int(t * SR)
        if i < 0 or i >= len(left): return
        s = sig[:len(left) - i] * g
        left[i:i + len(s)] += s * (1 - max(0, pan)); right[i:i + len(s)] += s * (1 + min(0, pan))

    def add2(l, r, t, g=1.0):
        i = int(t * SR)
        if i < 0 or i >= len(left): return
        m = min(len(l), len(left) - i)
        left[i:i + m] += l[:m] * g; right[i:i + m] += r[:m] * g

    def get(name, f, d=None, *a):
        k = (name, round(f, 2), d, a)
        if k not in cache:
            cache[k] = {'pad': lambda: pad(f, d, *a), 'bass': lambda: cbass(f, d, *a), 'piano': lambda: piano(f, d or 1.6),
                        'bell': lambda: musicbox(f, d or 1.4), 'spic': lambda: spic(f, d or 0.22), 'pizz': lambda: ks_string(f, d or 0.4, 0.6, 0.988)}[name]()
        return cache[k]

    F = lambda deg, octv=0: degree_freq(root, scale, deg, octv)
    kk, sh, cl, tk = kick(0.3), shaker(), clap(), tick(True)
    secs = cfg.get('sections', [])
    for si, sec in enumerate(secs):
        a, b, mood = sec['from'], min(sec['to'], dur), sec['mood']
        prog, per = CINE_PROG.get(mood, CINE_PROG['groove'])
        if mood in ('drive', 'triumph') and a > 1.0:  # the riser into the turn, then the hit
            rl = min(barl, 2.4, a); add(riser(rl), a - rl, 0.5, 0, False); add(boom(), a, 0.55 if mood == 'triumph' else 0.4, 0, False)
        if mood == 'end':
            ln = max(b - a, 0.5) + 3.0
            for j, dg in enumerate((0, 2, 4, 7)):
                add2(get('pad', F(dg, 1), round(ln, 2), 0), get('pad', F(dg, 1), round(ln, 2), 1), a, 0.9)
                add(get('bell', F(dg + 7, 1), 2.4), a + j * 0.09, 0.16, (j - 1.5) * 0.3)
            add(get('bass', F(0, -1), round(ln, 2)), a, 0.8); add(boom(), a, 0.35, 0, False)
            continue
        # one chord at a time on the bar grid: pad + bass held, overlapping into the next (no gaps)
        bar0 = int(a / barl); t = bar0 * barl; ci = 0
        while t < b:
            ch = prog[(ci // per) % len(prog)] if per == 1 else prog[(ci // per) % len(prog)]
            if ci % per == 0:
                ln = round(min(per * barl, b - max(t, a) + 0.2) + 1.1, 2)
                t0 = max(t, a)
                voices = (ch, ch + 2, ch + 4) + ((ch + 7,) if mood == 'triumph' else ())
                for j, dg in enumerate(voices):
                    gp = (0.75 if mood in ('sad', 'intro', 'tense') else 0.6) * (0.85 if j else 1)
                    add2(get('pad', F(dg, 1), ln, 0), get('pad', F(dg, 1), ln, 1), t0, gp)
                if mood == 'tense':
                    add2(get('pad', F(ch + 1, 2), ln, 2), get('pad', F(ch + 1, 2), ln, 3), t0, 0.18)  # the rub
                if mood not in ('drive', 'triumph'):
                    add(get('bass', F(ch, -1), ln), t0, 0.7 if mood != 'intro' else 0.5)
            arp = CINE_ARP.get(mood)
            for k8 in range(8):
                tt = t + k8 * e8
                if tt < a or tt >= b: continue
                on, bt = k8 % 2 == 0, k8 // 2
                if mood in ('drive', 'triumph'):  # pulsing bass 8ths, spiccato strings, piano arp, drums
                    add(get('bass', F(ch, -1), round(e8 * 0.9, 3), True), tt, 0.75 if on else 0.5)
                    add(get('spic', F(ch + (0, 4, 7, 4)[k8 % 4], 0), 0.22), tt, 0.5, (-0.35, 0.35)[k8 % 2])
                    add(get('piano', F(ch + arp[k8], 1), 1.0), tt, 0.13, 0.25)
                    if on: add(kk, tt, 0.42 if bt in (0, 2) or mood == 'drive' else 0.3, 0, False)
                    if on and bt in (1, 3): add(cl, tt, 0.2, 0.1)
                    add(sh, tt + e8 / 2, 0.12, -0.4)
                    if mood == 'triumph' and k8 in (0, 3, 6): add(get('bell', F(ch + 7 + arp[k8], 1), 1.2), tt, 0.1, 0.4)
                elif mood == 'groove':
                    add(get('piano', F(ch + arp[k8], 1), 1.3), tt, 0.15 if on else 0.11, 0.2)
                    if on and bt in (1, 3): add(get('pizz', F(ch + 4, 0), 0.4), tt, 0.16, -0.3)
                    if not on: add(sh, tt, 0.07, -0.45)
                    if k8 == 0 and (int(t / barl) % 2 == 0): add(kk, tt, 0.2, 0, False)
                    n = TOON_TUNE[(int(t / barl) % 2) * 8 + k8]
                    if (int(t / barl) % 4) in (2, 3) and n is not None: add(get('bell', F(n, 2), 1.0), tt, 0.09, 0.15)
                elif mood in ('sad', 'intro'):
                    d = arp[k8]
                    if d is not None: add(get('piano' if mood == 'sad' else 'bell', F(ch + d, 1 if mood == 'sad' else 2), 2.2), tt, 0.17 if mood == 'sad' else 0.1, 0.15)
                elif mood == 'tense':  # a clock ticks, the low strings tiptoe
                    add(tk, tt, 0.1 if on else 0.06, 0.45, False)
                    if on: add(get('spic', F(ch + (0, 0, 1, 0)[bt], -1), 0.25), tt, 0.55, -0.2)
                    if k8 == 0: add(kk, tt, 0.25, 0, False)
            t += barl; ci += 1
    return left[:L] * 0.8, right[:L] * 0.8


# ---------- sound effects ----------
def sfx_signal(kind, pitch=1.0):
    t = lambda d: np.arange(int(d * SR)) / SR
    # --- cartoon kit (2.5D STICKMAN CARTOON) ---
    if kind == 'boing':  # a spring: a twangy tone whose pitch wobbles and settles
        tt = t(0.7); f = 180 * pitch * (1 + 0.45 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 5)) * (1 + 0.6 * np.exp(-tt * 12))
        ph = 2 * np.pi * np.cumsum(f) / SR
        return (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.exp(-tt * 4.5) * 0.55
    if kind in ('slideup', 'slidedown'):  # a slide whistle
        tt = t(0.55); k = tt / tt[-1]; k = k if kind == 'slideup' else 1 - k
        f = (500 + 1300 * k ** 1.3) * pitch * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt))
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) + bandnoise(len(tt), 1500, 4000) * 0.04) * np.sin(np.pi * tt / tt[-1]) ** 0.6 * 0.4
    if kind == 'honk':  # a bicycle horn
        tt = t(0.28); f = 420 * pitch
        sq = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * 2.01 * tt) * 0.3
        return lowpass(sq, 2600) * np.clip(tt / 0.01, 0, 1) * np.clip((tt[-1] - tt) / 0.05, 0, 1) * 0.6
    if kind == 'squeak':  # a rubber squeak (bubble wrap, a toy)
        tt = t(0.16); f = (1400 + 900 * np.sin(np.pi * tt / tt[-1])) * pitch
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) * 0.35
    if kind == 'zip':  # a fast cartoon zip-past
        tt = t(0.22); f = (2400 - 1800 * tt / tt[-1]) * pitch
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bandnoise(len(tt), 2000, 8000) * 0.4) * np.sin(np.pi * tt / tt[-1])
    if kind == 'pop':
        tt = t(0.09); f = 900 * pitch * np.exp(-tt * 25) + 300
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 60) + bandnoise(len(tt), 2000, 9000) * np.exp(-tt * 120) * 0.6
    if kind == 'whoosh':  # air rushing past: the noise band sweeps up then down
        tt = t(0.5); n = len(tt); out = np.zeros(n); seg = n // 10
        for k in range(10):
            c = 500 + 2600 * np.sin(np.pi * (k + 0.5) / 10) * pitch
            b = bandnoise(seg * 2, c * 0.5, c * 1.6)
            w = np.hanning(seg * 2); a = k * seg
            out[a:a + seg * 2] += (b * w)[:n - a]
        return out * np.sin(np.pi * tt / tt[-1]) ** 1.5 * 0.55
    if kind == 'paper':
        tt = t(0.6); n = bandnoise(len(tt), 1500, 9000)
        crackle = (RNG.random(len(tt)) < 0.02) * RNG.uniform(-1, 1, len(tt))
        return (n * 0.4 + crackle) * np.sin(np.pi * tt / tt[-1])
    if kind == 'chime':
        tt = t(1.6); s = 0
        for f, g in ((1318, 1), (1975, 0.6), (2637, 0.35)):
            s = s + g * np.sin(2 * np.pi * f * pitch * tt) * np.exp(-tt * 3)
        return s * 0.5
    if kind == 'stamp':
        tt = t(0.4); return drum_dum(0.4) * 0.9 + bandnoise(len(tt), 200, 3000) * np.exp(-tt * 30) * 0.7
    if kind == 'thud':
        return drum_dum(0.5)
    if kind == 'pluck':
        return ks_string(293.66 * pitch, 1.2, 0.8, 0.997)
    if kind == 'slide':
        tt = t(0.5); return bandnoise(len(tt), 400, 2500) * np.sin(np.pi * tt / tt[-1]) * 0.35
    if kind == 'sizzle':
        tt = t(1.3); n = bandnoise(len(tt), 3000, 12000)
        return n * (0.5 + 0.5 * RNG.random(len(tt))) * np.exp(-tt * 2.2) * 0.5
    if kind in ('wind', 'rain', 'waves'):
        d = {'wind': 2.2, 'rain': 1.6, 'waves': 2.5}[kind]; tt = t(d)
        lo, hi = {'wind': (200, 1200), 'rain': (1500, 9000), 'waves': (100, 900)}[kind]
        mod = 0.6 + 0.4 * np.sin(2 * np.pi * (0.7 if kind != 'waves' else 0.4) * tt)
        return bandnoise(len(tt), lo, hi) * mod * np.sin(np.pi * tt / tt[-1]) * 0.5
    if kind == 'crickets':
        tt = t(1.3); chirp = (np.sin(2 * np.pi * 30 * tt) > 0.3) * (np.sin(2 * np.pi * 2.2 * tt) > 0)
        return np.sin(2 * np.pi * 4300 * tt) * chirp * 0.35
    if kind == 'flop':  # sad slide-whistle
        tt = t(0.9); f = 700 * np.exp(-tt * 1.4)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(tt / 0.05, 0, 1) * np.exp(-tt * 1.5) * 0.5
    if kind == 'riser':
        tt = t(0.6); f = 200 + 1400 * (tt / tt[-1]) ** 2
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bandnoise(len(tt), 1000, 8000) * 0.3) * (tt / tt[-1]) ** 2
    if kind in ('taps1', 'taps2', 'taps'):  # the 1862 bugle call (public domain), brass tone, in C × pitch
        G, C, E, G5 = 55, 60, 64, 67  # MIDI: G3 C4 E4 G4 (bugle sounds an octave up)
        groups = [(G, G, C), (G, C, E), (G, C, E), (G, C, E), (G, C, E), (C, E, G5), (E, C, G), (G, G, C)]
        part = groups[:3] if kind == 'taps1' else groups[5:] if kind == 'taps2' else groups
        notes = []
        for a, b, c in part: notes += [(a + 12, 0.42), (b + 12, 0.14), (c + 12, 1.35)]
        out = np.zeros(int((sum(d for _, d in notes) + 1.0) * SR)); at = 0.0
        for m, d in notes:
            f = 440 * 2 ** ((m - 69) / 12) * pitch; n = int((d + 0.25) * SR); tt = np.arange(n) / SR
            env = np.minimum(1, tt / 0.03) * np.exp(-np.maximum(0, tt - d) * 12) * (1 + 0.04 * np.sin(2 * np.pi * 5 * tt) * (tt > 0.3))
            tone = sum(a * np.sin(2 * np.pi * f * h * tt) for h, a in ((1, 1), (2, 0.55), (3, 0.38), (4, 0.22), (5, 0.12), (6, 0.06)))
            j = int(at * SR); out[j:j + n] += (tone * env)[:len(out) - j]; at += d
        return lowpass(out, 3200) * 0.32
    if kind == 'silentnight':  # the opening of "Silent Night" (Gruber, 1818, public domain) on a ney, in C × pitch
        e = 0.24; mel = [(67, 3), (69, 1), (67, 2), (64, 6), (67, 3), (69, 1), (67, 2), (64, 6)]
        out = np.zeros(int(sum(d for _, d in mel) * e * SR + SR)); at = 0
        for m, d in mel:
            f = 440 * 2 ** ((m - 69) / 12) * pitch; n = ney(f, d * e * 1.08, 0.18)
            j = int(at * e * SR); out[j:j + len(n)] += n[:len(out) - j]; at += d
        return out * 0.7
    if kind == 'spray':  # pressurised water jet
        tt = t(1.1); n = bandnoise(len(tt), 1200, 11000)
        return n * np.clip(tt / 0.03, 0, 1) * np.exp(-tt * 1.8) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * tt)) * 0.7
    if kind == 'splash':
        tt = t(0.8); body = bandnoise(len(tt), 300, 5000) * np.exp(-tt * 6)
        drops = sum(np.sin(2 * np.pi * f * tt) * np.exp(-((tt - d) * 30) ** 2) for f, d in ((1400, 0.12), (1900, 0.22), (1100, 0.35), (2300, 0.45)))
        return body * 0.7 + drops * 0.25
    if kind == 'gong':
        tt = t(3.0); s = 0
        for f, g, d in ((110, 1, 1.2), (164, 0.6, 1.5), (233, 0.4, 2), (397, 0.25, 3)):
            s = s + g * np.sin(2 * np.pi * f * pitch * tt * (1 + 0.002 * np.sin(2 * np.pi * 3 * tt))) * np.exp(-tt * d)
        s = s * 0.45; d = drum_dum(0.5); s[:len(d)] += d * 0.5
        return s
    if kind == 'clank':
        tt = t(0.3); s = sum(np.sin(2 * np.pi * f * tt) for f in (523, 1187, 1873)) * np.exp(-tt * 18)
        return s * 0.35
    if kind == 'alarm':
        tt = t(0.5); return (drum_dum(0.5) * 0.7 + np.sin(2 * np.pi * 220 * tt) * np.exp(-tt * 5) * 0.4)
    if kind == 'thunder':
        tt = t(2.5); return lowpass(RNG.standard_normal(len(tt)), 180) * 3 * np.exp(-tt * 1.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * tt))
    if kind == 'crack':
        tt = t(0.35); burst = bandnoise(len(tt), 1500, 12000) * np.exp(-tt * 25)
        tink = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 14) for f in (3100, 4700, 6200)) * 0.25
        return burst + tink
    if kind == 'coins':
        out = np.zeros(int(1.4 * SR))
        for i in range(14):
            s = int(RNG.uniform(0, 1.0) * SR); tt = t(0.25)
            c = sum(np.sin(2 * np.pi * f * RNG.uniform(0.9, 1.2) * tt) for f in (2600, 3900, 5200)) * np.exp(-tt * 22) * 0.2
            out[s:s + len(c)] += c[:len(out) - s]
        return out
    # --- inkblot kit ---
    if kind == 'tick':
        out = np.zeros(int(1.0 * SR))
        for i in range(4):
            k = tick(i % 2 == 0); j = int(i * 0.25 * SR); out[j:j + len(k)] += k
        return out * 0.8
    if kind == 'heartbeat':
        out = np.zeros(int(1.6 * SR)); h = heartbeat()
        for at in (0, 0.8): j = int(at * SR); out[j:j + len(h)] += h[:len(out) - j]
        return out
    if kind == 'splat':  # wet ink hitting card
        tt = t(0.4)
        out = bandnoise(len(tt), 150, 2500) * np.exp(-tt * 14) * 0.9
        k = kick(0.3); out[:len(k)] += k * 0.5
        return out
    if kind == 'fold':  # card folding: soft swish + crease
        tt = t(0.45); sw = bandnoise(len(tt), 600, 5000) * np.sin(np.pi * tt / tt[-1]) ** 3 * 0.45
        c = bandnoise(int(0.05 * SR), 1500, 7000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 90) * 0.5
        sw[-len(c):] += c
        return sw
    if kind == 'blink':
        tt = t(0.3); return bandnoise(len(tt), 200, 1500) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.4
    if kind == 'typewriter':
        out = np.zeros(int(0.9 * SR)); g = np.random.default_rng(3)
        for i in range(7):
            j = int((i * 0.11 + g.uniform(0, 0.03)) * SR); n = int(0.04 * SR); tt = np.arange(n) / SR
            k = (bandnoise(n, 1000, 7000) + 0.6 * np.sin(2 * np.pi * 1400 * tt)) * np.exp(-tt * 140)
            out[j:j + n] += k * 0.7
        return out
    if kind == 'bell':  # typewriter carriage bell
        tt = t(1.2); return sum(g * np.sin(2 * np.pi * f * pitch * tt) for f, g in ((2093, 1), (4186, 0.3), (5600, 0.15))) * np.exp(-tt * 4) * 0.5
    if kind == 'click':  # mouse click
        tt = t(0.04); return bandnoise(len(tt), 2000, 9000) * np.exp(-tt * 260)
    if kind == 'snap':  # a loop snapping shut
        tt = t(0.25); f = 1800 * np.exp(-tt * 18) + 200
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 22) * 0.6 + bandnoise(len(tt), 3000, 10000) * np.exp(-tt * 90) * 0.4
    if kind == 'buzz':  # phone vibrating on a nightstand
        tt = t(0.9); on = ((tt % 0.45) < 0.3).astype(float)
        return (np.sign(np.sin(2 * np.pi * 150 * tt)) * 0.3 + np.sin(2 * np.pi * 300 * tt) * 0.3) * on * 0.5
    if kind == 'pen':  # pen scratching paper
        tt = t(0.6); n = bandnoise(len(tt), 2500, 9000)
        return n * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * tt))) * np.sin(np.pi * tt / tt[-1]) * 0.35
    if kind == 'moth':  # fluttering wings
        tt = t(1.0); return bandnoise(len(tt), 150, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * tt)) * np.sin(np.pi * tt / tt[-1]) * 0.6
    # --- cinematic + story effects (both kits) ---
    if kind == 'boom':  # cinematic impact: sub drop + body + air
        tt = t(2.2); f = 30 + 70 * np.exp(-tt * 9)
        sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.8)
        body = lowpass(RNG.standard_normal(len(tt)), 400) * np.exp(-tt * 6) * 2.5
        return (sub * 1.1 + body + bandnoise(len(tt), 2000, 9000) * np.exp(-tt * 18) * 0.4) * 0.8
    if kind == 'hit':  # trailer hit: boom + metallic ring
        tt = t(1.8); s = sfx_signal('boom')[:len(tt)] * 0.8
        s += sum(g * np.sin(2 * np.pi * f * tt) for f, g in ((311, 1), (467, 0.7), (933, 0.4), (1490, 0.25))) * np.exp(-tt * 3.5) * 0.25
        return s
    if kind == 'slam':  # a heavy door / book slammed shut
        tt = t(0.6); return drum_dum(0.6) * 1.1 + bandnoise(len(tt), 150, 3500) * np.exp(-tt * 28) * 0.9
    if kind == 'reverse':  # reverse cymbal swelling INTO the next moment (place it ~1 s early)
        tt = t(1.1); c = bandnoise(len(tt), 3000, 14000) * np.exp(-tt * 3.2)
        return c[::-1] * 0.7
    if kind == 'scratch':  # record scratch ("wait, what?") — for freeze frames
        tt = t(0.5); out = np.zeros(len(tt))
        for a, b, d in ((0, 0.18, 1), (0.2, 0.42, -1)):
            i, j = int(a * SR), int(b * SR); u = np.arange(j - i) / SR
            f = (600 + 2200 * (u / u[-1] if d > 0 else 1 - u / u[-1]))
            out[i:j] += (bandnoise(j - i, 800, 5000) * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4) * np.sin(np.pi * u / u[-1])
        return out * 0.7
    if kind == 'ding':  # right answer / a small win
        tt = t(1.2); return sum(g * np.sin(2 * np.pi * f * pitch * tt) for f, g in ((1568, 1), (3136, 0.25), (2349, 0.4))) * np.exp(-tt * 4) * np.clip(tt / 0.003, 0, 1) * 0.5
    if kind == 'buzzer':  # wrong answer
        tt = t(0.7); s = np.sign(np.sin(2 * np.pi * 110 * tt)) * 0.4 + np.sign(np.sin(2 * np.pi * 116 * tt)) * 0.4
        return lowpass(s, 2500) * np.clip(tt / 0.01, 0, 1) * np.clip((0.7 - tt) / 0.05, 0, 1) * 0.55
    if kind == 'sparkle':  # magic shimmer: a run of high bell tones
        out = np.zeros(int(1.4 * SR)); g = np.random.default_rng(13)
        for i in range(12):
            f = 2000 + g.uniform(0, 3500); j = int(i * 0.06 * SR); tt = t(0.6)
            k = np.sin(2 * np.pi * f * pitch * tt) * np.exp(-tt * 9) * 0.25
            out[j:j + len(k)] += k[:len(out) - j]
        return out
    if kind == 'zoom':  # whoosh that rises into a zoom
        tt = t(0.55); f = 300 + 3000 * (tt / tt[-1]) ** 2
        n = bandnoise(len(tt), 500, 7000) * (tt / tt[-1]) ** 1.5
        return (n * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12 * (tt / tt[-1])) * np.clip((tt[-1] - tt) / 0.04, 0, 1)
    if kind == 'shutter':  # camera shutter: two mechanical clicks
        out = np.zeros(int(0.3 * SR))
        for at, g in ((0, 1.0), (0.09, 0.7)):
            n = int(0.03 * SR); tt = np.arange(n) / SR; j = int(at * SR)
            out[j:j + n] += (bandnoise(n, 1500, 9000) + np.sin(2 * np.pi * 2400 * tt) * 0.5) * np.exp(-tt * 200) * g
        return out
    if kind == 'glitch':  # digital stutter: chopped noise and blips
        out = np.zeros(int(0.45 * SR)); g = np.random.default_rng(17)
        for i in range(10):
            j = int(g.uniform(0, 0.4) * SR); n = int(g.uniform(0.008, 0.04) * SR); tt = np.arange(n) / SR
            k = np.sign(np.sin(2 * np.pi * g.uniform(200, 3000) * tt)) * 0.3 if g.random() < 0.5 else bandnoise(n, 1000, 12000) * 0.5
            out[j:j + n] += k[:len(out) - j]
        return out * 0.8
    if kind == 'static':  # radio / TV static
        tt = t(1.0); return bandnoise(len(tt), 800, 12000) * (0.6 + 0.4 * (RNG.random(len(tt)) < 0.3)) * np.sin(np.pi * tt / tt[-1]) * 0.4
    if kind == 'rip':  # paper tearing
        tt = t(0.55); g = np.random.default_rng(23)
        crackle = (g.random(len(tt)) < 0.08) * g.uniform(-1, 1, len(tt))
        return (bandnoise(len(tt), 1200, 8000) * 0.5 + lowpass(crackle, 5000) * 2) * np.clip(tt / 0.03, 0, 1) * np.exp(-tt * 2.5) * 0.7
    if kind == 'page':  # a page turning
        tt = t(0.6); sw = bandnoise(len(tt), 800, 7000) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.4
        flick = bandnoise(int(0.05 * SR), 2000, 9000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 80) * 0.6
        sw[int(0.42 * SR):int(0.42 * SR) + len(flick)] += flick[:len(sw) - int(0.42 * SR)]
        return sw
    if kind == 'fire':  # fire catching: a whump, a roar, crackles
        tt = t(1.4); g = np.random.default_rng(29)
        roar = lowpass(RNG.standard_normal(len(tt)), 600) * 2.2 * np.clip(tt / 0.15, 0, 1) * np.exp(-tt * 1.8)
        cr = (g.random(len(tt)) < 0.004) * g.uniform(-1, 1, len(tt))
        cr = np.convolve(cr, np.exp(-np.arange(80) / 10), mode='same') * 0.9
        k = kick(0.3); out = roar + cr; out[:len(k)] += k * 0.3
        return out * 0.6
    if kind == 'drip':  # one fat ink drop: a bloop that rises
        tt = t(0.35); f = 400 * pitch + 900 * pitch * (tt / tt[-1]) ** 0.5
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14) * 0.6
    if kind == 'bubble':
        out = np.zeros(int(0.8 * SR)); g = np.random.default_rng(31)
        for i in range(6):
            j = int(g.uniform(0, 0.6) * SR); k = sfx_signal('drip', g.uniform(0.8, 1.6)) * 0.5
            out[j:j + len(k)] += k[:len(out) - j]
        return out
    if kind == 'clack':  # tiles clacking over in a wave
        out = np.zeros(int(0.9 * SR)); g = np.random.default_rng(37)
        for i in range(9):
            j = int((i * 0.07 + g.uniform(0, 0.02)) * SR); n = int(0.04 * SR); tt = np.arange(n) / SR
            f = g.uniform(1400, 2400)
            out[j:j + n] += (np.sin(2 * np.pi * f * tt) * 0.6 + bandnoise(n, 1500, 6000) * 0.5) * np.exp(-tt * 120) * 0.6
        return out
    if kind == 'door':  # heavy wooden door: creak, then a thud
        tt = t(1.0); f = 180 + 60 * np.sin(2 * np.pi * 3 * tt) + 40 * tt
        creak = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15 * np.clip((0.45 - tt) / 0.1, 0, 1) * np.clip(tt / 0.05, 0, 1)
        creak = lowpass(creak, 1800)
        th = drum_dum(0.5); out = creak; j = int(0.45 * SR); out[j:j + len(th)] += th[:len(out) - j] * 0.9
        return out
    if kind == 'knock':  # three knocks on wood
        out = np.zeros(int(0.8 * SR))
        for i in range(3):
            n = int(0.08 * SR); tt = np.arange(n) / SR; j = int(i * 0.2 * SR)
            out[j:j + n] += (np.sin(2 * np.pi * 180 * tt) + bandnoise(n, 300, 2500) * 0.6) * np.exp(-tt * 45)
        return out * 0.8
    if kind == 'footsteps':  # four steps on stone
        out = np.zeros(int(1.6 * SR))
        for i in range(4):
            n = int(0.12 * SR); tt = np.arange(n) / SR; j = int(i * 0.38 * SR)
            out[j:j + n] += (bandnoise(n, 150, 1800) * 0.8 + np.sin(2 * np.pi * 90 * tt) * 0.5) * np.exp(-tt * 40) * (0.8 + 0.2 * (i % 2))
        return out * 0.8
    if kind == 'glass':  # glass shattering
        tt = t(1.2); g = np.random.default_rng(41); out = bandnoise(len(tt), 3000, 14000) * np.exp(-tt * 9) * 0.5
        for i in range(18):
            j = int(g.uniform(0, 0.7) * SR); u = t(0.2); f = g.uniform(3000, 9000)
            k = np.sin(2 * np.pi * f * u) * np.exp(-u * 30) * 0.2
            out[j:j + len(k)] += k[:len(out) - j]
        return out
    if kind == 'rumble':  # earthquake / dread
        tt = t(2.5); return lowpass(RNG.standard_normal(len(tt)), 90) * 6 * np.sin(np.pi * tt / tt[-1]) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tt))
    if kind == 'crowd':  # a murmuring crowd / bazaar
        tt = t(2.5); out = np.zeros(len(tt)); g = np.random.default_rng(43)
        for i in range(14):  # many voices = noise through moving vowel formants
            f1 = g.uniform(300, 800); f2 = g.uniform(900, 2400); rate = g.uniform(2, 5)
            v = bandnoise(len(tt), f1 * 0.8, f1 * 1.2) + bandnoise(len(tt), f2 * 0.85, f2 * 1.15) * 0.6
            out += v * (0.5 + 0.5 * np.sin(2 * np.pi * rate * tt + g.uniform(0, 6))) ** 2
        return out / 14 * np.sin(np.pi * tt / tt[-1]) ** 0.5 * 1.4
    if kind == 'applause':
        tt = t(2.2); out = np.zeros(len(tt)); g = np.random.default_rng(47)
        for i in range(260):
            j = int(g.uniform(0, 2.0) * SR); n = int(0.012 * SR); u = np.arange(n) / SR
            out[j:j + n] += bandnoise(n, 800, 6000) * np.exp(-u * 300) * g.uniform(0.3, 1)
        return out * np.clip((2.2 - tt) / 0.8, 0, 1) * 0.6
    if kind == 'cannon':
        tt = t(2.5); s = sfx_signal('boom')[:len(tt)]; s = np.concatenate([s, np.zeros(len(tt) - len(s))])
        return (s + bandnoise(len(tt), 200, 6000) * np.exp(-tt * 12) * 0.8) * 0.9
    if kind == 'sword':  # blade drawn from its sheath: a scrape into a ring
        tt = t(1.0); sc = bandnoise(len(tt), 3000, 10000) * np.clip(tt / 0.25, 0, 1) * np.clip((0.35 - tt) / 0.05, 0, 1) * 0.4
        ring = sum(g * np.sin(2 * np.pi * f * tt) for f, g in ((2960, 1), (4430, 0.5), (6100, 0.3))) * np.exp(-(tt - 0.3).clip(0) * 4) * (tt > 0.3) * 0.25
        return sc + ring
    if kind == 'hooves':  # horses galloping (da-da-dum)
        out = np.zeros(int(2.0 * SR))
        for bar in range(5):
            for k, off in enumerate((0, 0.09, 0.18)):
                n = int(0.08 * SR); u = np.arange(n) / SR; j = int((bar * 0.38 + off) * SR)
                out[j:j + n] += (np.sin(2 * np.pi * 120 * u) * 0.7 + bandnoise(n, 200, 2500) * 0.6) * np.exp(-u * 50) * (1 if k == 2 else 0.7)
        return out * np.linspace(0.5, 1, len(out)) * 0.8
    if kind == 'strum':  # an oud strum: four strings, fast down-stroke
        out = np.zeros(int(2.0 * SR))
        for i, deg in enumerate((0, 4, 7, 12)):
            k = ks_string(146.83 * pitch * 2 ** (deg / 12), 1.8, 0.6, 0.996); j = int(i * 0.025 * SR)
            out[j:j + len(k)] += k[:len(out) - j] * 0.5
        return out
    if kind == 'zil':  # finger cymbals
        tt = t(1.6); return sum(g * np.sin(2 * np.pi * f * pitch * tt) for f, g in ((3520, 1), (5280, 0.6), (7900, 0.3))) * np.exp(-tt * 3) * 0.35
    # --- OTTOMAN VOX kit (explainer desk) ---
    if kind == 'marker':  # felt marker squeaking across paper (a circle, an underline)
        tt = t(0.55); f = 2400 + 900 * np.sin(2 * np.pi * 5 * tt)
        squeak = np.sin(2 * np.pi * np.cumsum(f * pitch) / SR) * 0.12 * (np.sin(2 * np.pi * 9 * tt) > 0.6)
        return (bandnoise(len(tt), 1800, 7000) * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 4.5 * tt))) * 0.35 + squeak) * np.sin(np.pi * tt / tt[-1]) ** 0.6
    if kind == 'tape':  # masking tape pulled off the roll, then pressed down
        tt = t(0.5); rate = 40 + 400 * (tt / tt[-1])
        crack = (RNG.random(len(tt)) < rate / SR * 6) * RNG.uniform(-1, 1, len(tt))
        out = (bandnoise(len(tt), 1200, 8000) * 0.25 + crack * 0.8) * np.clip((0.38 - tt) / 0.05, 0, 1)
        n = int(0.06 * SR); j = int(0.4 * SR); out[j:j + n] += bandnoise(n, 150, 1200) * np.exp(-np.arange(n) / SR * 70) * 0.8
        return out
    if kind == 'swish':  # a sheet of paper sliding across the desk
        tt = t(0.3); return bandnoise(len(tt), 700 * pitch, 6000) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.5
    if kind == 'pin':  # a push pin pressed into cork
        tt = t(0.12); return (bandnoise(len(tt), 3000, 9000) * np.exp(-tt * 200) * 0.6 + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 45) * 0.7)
    if kind == 'counter':  # a number counting up: a run of ticks that speeds up
        out = np.zeros(int(1.0 * SR)); k = tick(True) * 0.5; tt0 = 0.0; gap = 0.09
        while tt0 < 0.92:
            j = int(tt0 * SR); out[j:j + len(k)] += k[:len(out) - j]; tt0 += gap; gap = max(0.028, gap * 0.86)
        return out
    if kind == 'scan':  # photocopier / scanner sweep (an archive photo appearing)
        tt = t(0.9); hum = np.sin(2 * np.pi * 120 * tt) * 0.15 + np.sin(2 * np.pi * 240 * tt) * 0.08
        sweep = bandnoise(len(tt), 800, 5000) * (0.3 + 0.7 * tt / tt[-1]) * 0.3
        return (hum + sweep) * np.sin(np.pi * tt / tt[-1])
    # --- CINEMA 2: transition sounds, trailer hits, battle, nature, crowds ---
    if kind == 'airy':  # a soft breathy swell (cloud wipes, dissolves)
        tt = t(0.8); return bandnoise(len(tt), 300 * pitch, 3200 * pitch) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.4
    if kind == 'gust':  # a gust of wind / a cloud of smoke rolling past
        tt = t(1.1); body = bandnoise(len(tt), 120, 900) * 0.7 + bandnoise(len(tt), 900, 4000) * 0.25
        return body * np.sin(np.pi * tt / tt[-1]) ** 1.5 * (0.75 + 0.25 * np.sin(2 * np.pi * 3.3 * tt)) * 0.6
    if kind == 'cloth':  # fabric snapping and swishing (a curtain, a cape, a banner)
        tt = t(0.55); flutter = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 17 * tt))
        snap = np.zeros(len(tt)); k = int(0.04 * SR); snap[:k] = bandnoise(k, 600, 5000) * np.exp(-np.arange(k) / SR * 90)
        return (bandnoise(len(tt), 500, 4500) * flutter * np.sin(np.pi * tt / tt[-1]) * 0.45 + snap * 0.8)
    if kind == 'shimmer':  # a bright, glassy shimmer (a lens flare, a reveal)
        tt = t(1.1); g = np.random.default_rng(53); s = 0
        for i in range(7):
            f = g.uniform(2200, 5200) * pitch; s = s + np.sin(2 * np.pi * f * tt + g.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * g.uniform(5, 11) * tt))
        return (s / 7 + bandnoise(len(tt), 6000, 14000) * 0.15) * np.sin(np.pi * tt / tt[-1]) * 0.45
    if kind == 'braam':  # the big brass trailer "BRAAAM": detuned low saws, opening up
        tt = t(2.0); f0 = 55 * pitch; s = 0
        for det in (0.995, 1.0, 1.006, 2.0, 1.498):
            ph = (f0 * det * tt) % 1.0; s = s + (2 * ph - 1) * (0.5 if det > 1.4 else 1)
        spec = np.fft.rfft(s); fr = np.fft.rfftfreq(len(s), 1 / SR); spec *= 1 / (1 + (fr / 700) ** 4); s = np.fft.irfft(spec, len(s))
        s = np.tanh(s * 1.6) * np.clip(tt / 0.06, 0, 1) * np.exp(-tt * 0.9)
        return s * 0.55 + sfx_signal('boom')[:len(tt)] * 0.25
    if kind == 'subdrop':  # a sub-bass drop under a reveal
        tt = t(1.4); f = 30 + 110 * np.exp(-tt * 3.5); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6) * np.clip(tt / 0.01, 0, 1) * 0.9
    if kind == 'clash':  # two blades meeting: a bright metal ring and a scrape
        tt = t(0.9); ring = sum(g * np.sin(2 * np.pi * f * pitch * tt) for f, g in ((2350, 1), (3720, 0.7), (5210, 0.5), (6890, 0.3))) * np.exp(-tt * 6)
        return ring * 0.3 + bandnoise(len(tt), 2500, 11000) * np.exp(-tt * 25) * 0.6 + drum_dum(0.9)[:len(tt)] * 0.25
    if kind == 'gasp':  # a crowd gasping
        tt = t(0.7); out = np.zeros(len(tt)); g = np.random.default_rng(59)
        for i in range(10):
            f1 = g.uniform(500, 900); f2 = g.uniform(1200, 2600)
            out += bandnoise(len(tt), f1 * 0.85, f1 * 1.15) + bandnoise(len(tt), f2 * 0.9, f2 * 1.1) * 0.5
        return out / 10 * np.clip(tt / 0.12, 0, 1) * np.exp(-np.clip(tt - 0.15, 0, None) * 6) * 1.2
    if kind == 'cheer':  # a crowd cheering
        tt = t(2.4); out = np.zeros(len(tt)); g = np.random.default_rng(61)
        for i in range(16):
            f1 = g.uniform(600, 1000); f2 = g.uniform(1400, 3000); rate = g.uniform(3, 7)
            out += (bandnoise(len(tt), f1 * 0.85, f1 * 1.15) + bandnoise(len(tt), f2 * 0.9, f2 * 1.1) * 0.6) * (0.6 + 0.4 * np.sin(2 * np.pi * rate * tt + g.uniform(0, 6)))
        out = out / 16 * np.clip(tt / 0.2, 0, 1) * np.clip((2.4 - tt) / 0.9, 0, 1) * 1.3
        a = sfx_signal('applause'); out[:len(a)] += a[:len(out)] * 0.5
        return out
    if kind == 'gulls':  # seagulls calling over the water
        out = np.zeros(int(1.8 * SR)); g = np.random.default_rng(67)
        for i in range(3):
            j = int((i * 0.45 + g.uniform(0, 0.12)) * SR); d = g.uniform(0.25, 0.4); tt = t(d)
            f = (1900 + 500 * np.sin(np.pi * tt / d)) * g.uniform(0.85, 1.15) * pitch
            k = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.2) * np.sin(np.pi * tt / d) ** 0.7
            out[j:j + len(k)] += k[:len(out) - j] * g.uniform(0.4, 0.8)
        return out * 0.5
    if kind == 'birds':  # songbirds in the trees
        out = np.zeros(int(1.8 * SR)); g = np.random.default_rng(71)
        for i in range(9):
            j = int(g.uniform(0, 1.6) * SR); d = g.uniform(0.05, 0.14); tt = t(d)
            f = g.uniform(2800, 5200) * pitch * (1 + 0.25 * np.sin(2 * np.pi * g.uniform(20, 40) * tt))
            k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d)
            out[j:j + len(k)] += k[:len(out) - j] * g.uniform(0.15, 0.35)
        return out
    if kind == 'crackle':  # a fire crackling
        tt = t(1.6); g = np.random.default_rng(73); cr = (g.random(len(tt)) < 0.003) * g.uniform(-1, 1, len(tt))
        cr = np.convolve(cr, np.exp(-np.arange(60) / 7), mode='same') * 1.2
        return (cr + bandnoise(len(tt), 200, 900) * 0.12) * np.sin(np.pi * tt / tt[-1]) ** 0.3 * 0.7
    if kind == 'march':  # an army marching: boots in step and the jingle of kit
        out = np.zeros(int(2.4 * SR)); g = np.random.default_rng(79)
        for i in range(6):
            j = int(i * 0.4 * SR)
            for v in range(6):
                jj = j + int(g.uniform(0, 0.025) * SR); n = int(0.1 * SR); tt = np.arange(n) / SR
                out[jj:jj + n] += (bandnoise(n, 120, 1600) * 0.5 + np.sin(2 * np.pi * 70 * tt) * 0.4) * np.exp(-tt * 38)[:n] * g.uniform(0.15, 0.3)
            n = int(0.08 * SR); jing = bandnoise(n, 5000, 12000) * np.exp(-np.arange(n) / SR * 40) * 0.25; jj = j + int(0.05 * SR)
            out[jj:jj + n] += jing[:len(out) - jj]
        return out * 0.9
    if kind == 'drumroll':  # a snare roll swelling into a hit
        tt = t(1.6); roll = bandnoise(len(tt), 300, 6000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * tt))) * (0.2 + 0.8 * (tt / tt[-1]) ** 2) * 0.5
        hit = drum_dum(0.5) * 1.2 + bandnoise(int(0.5 * SR), 300, 7000) * np.exp(-np.arange(int(0.5 * SR)) / SR * 12) * 0.6
        out = np.concatenate([roll, np.zeros(len(hit))]); out[len(roll) - 200:len(roll) - 200 + len(hit)] += hit
        return out
    if kind == 'whistle':  # a cheerful whistled tune (an original 2-bar ditty, not a song), × pitch
        e = 0.16; mel = [(76, 1), (79, 1), (81, 2), (79, 1), (76, 1), (72, 2), (74, 1), (76, 1), (79, 3)]
        out = np.zeros(int(sum(d for _, d in mel) * e * SR + SR * 0.4)); at = 0
        for m, d in mel:
            f = 440 * 2 ** ((m - 69) / 12) * pitch; n = int((d * e + 0.05) * SR); tt = np.arange(n) / SR
            ff = f * (1 + 0.018 * np.sin(2 * np.pi * 6.5 * tt)) * (1 - 0.03 * np.exp(-tt * 40))  # vibrato, a little scoop
            env = np.minimum(1, tt / 0.015) * np.clip((tt[-1] - tt) / 0.04, 0, 1)
            tone = (np.sin(2 * np.pi * np.cumsum(ff) / SR) + bandnoise(n, f * 0.9, f * 1.2) * 0.12) * env
            j = int(at * e * SR); out[j:j + n] += tone[:len(out) - j]; at += d
        return out * 0.32
    if kind == 'train':  # a steam train going by: chuffs speeding up, wheels on rail joints, a two-note whistle
        tt = t(2.4); n = len(tt); out = np.zeros(n); at, gap = 0.0, 0.2
        while at < 2.3:
            j = int(at * SR); m = int(0.14 * SR); w = np.exp(-np.arange(m) / SR * 22)
            out[j:j + m] += (bandnoise(m, 120, 2400) * w)[:n - j] * 0.7
            at += gap; gap = max(0.11, gap * 0.95)
        for k in range(6):
            j = int((0.3 + k * 0.36) * SR); m = int(0.06 * SR)
            out[j:j + m] += (drum_dum(0.06)[:m] * 0.4)[:n - j]
        wt = tt[(tt > 0.9) & (tt < 2.0)] - 0.9
        wh = sum(np.sin(2 * np.pi * f * pitch * wt) for f in (440, 554)) * np.clip(wt / 0.05, 0, 1) * np.clip((1.1 - wt) / 0.2, 0, 1)
        j = int(0.9 * SR); out[j:j + len(wt)] += lowpass(np.tanh(wh * 0.9), 2600)[:n - j] * 0.35
        return out * np.clip(tt / 0.2, 0, 1) * np.clip((tt[-1] - tt) / 0.4, 0, 1) * 0.6
    if kind == 'projector':  # a film projector running: a fast shutter clatter and the motor's hum
        tt = t(2.0); n = len(tt)
        clatter = (np.sin(2 * np.pi * 24 * tt) > 0.6) * bandnoise(n, 1500, 7000) * 0.35
        hum = np.sin(2 * np.pi * 120 * tt) * 0.06 + bandnoise(n, 200, 800) * 0.08
        return (clatter + hum) * np.clip(tt / 0.1, 0, 1) * np.clip((tt[-1] - tt) / 0.3, 0, 1)
    if kind == 'horn':  # a war horn / herald's horn
        tt = t(1.8); f = 196 * pitch * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt)) * (1 - 0.04 * np.exp(-tt * 12))
        ph = np.cumsum(f) / SR; s = sum(g * np.sin(2 * np.pi * k * ph) for k, g in ((1, 1), (2, 0.7), (3, 0.5), (4, 0.3), (5, 0.18)))
        return np.tanh(s * 0.8) * np.clip(tt / 0.12, 0, 1) * np.clip((1.8 - tt) / 0.35, 0, 1) * 0.4
    if kind == 'drone':  # a low dread drone (holds tension under a line)
        tt = t(3.0); f0 = 55 * pitch
        s = np.sin(2 * np.pi * f0 * tt) + np.sin(2 * np.pi * f0 * 1.007 * tt) * 0.8 + np.sin(2 * np.pi * f0 * 1.5 * tt) * 0.4 + bandnoise(len(tt), 80, 400) * 0.3
        return s * np.sin(np.pi * tt / tt[-1]) ** 0.6 * 0.35
    if kind == 'card':  # a stiff card flicked or dealt: a short papery snap
        tt = t(0.14)
        return bandnoise(len(tt), 1800, 9000) * np.exp(-tt * 45) * 0.8 + np.sin(2 * np.pi * 1200 * pitch * tt) * np.exp(-tt * 80) * 0.2
    if kind in AMBIENCES:  # a place's bed used as a one-off cue (a gust of street, a room tone): 2.5 s, faded in and out
        n = int(2.5 * SR); tt = np.arange(n) / SR
        return amb_signal(kind, n, seed=int(pitch * 1000) % 97) * 3.0 * np.clip(tt / 0.3, 0, 1) * np.clip((tt[-1] - tt) / 0.6, 0, 1)
    raise ValueError('unknown sfx ' + kind)


# ---------- ambience: the sound of the place, under the whole scene ----------
AMBIENCES = ('palace', 'street', 'room', 'candle', 'country', 'sea', 'night', 'lab', 'ward', 'theater', 'battle', 'workshop', 'city')


def _sprinkle(n, kind, every, g, gain=1.0, pitch=(0.9, 1.1)):
    """Drop a sound effect at random times through a bed (birds in a field, gulls at a harbour)."""
    out = np.zeros(n); t = g.uniform(0.2, every)
    while t * SR < n:
        k = sfx_signal(kind, g.uniform(*pitch)) * gain * g.uniform(0.5, 1.0); i = int(t * SR); m = min(len(k), n - i)
        out[i:i + m] += k[:m]; t += every * g.uniform(0.6, 1.4)
    return out


def amb_signal(kind, n, seed=3):
    """A loopless bed for a place: noise bands shaped for the room plus sounds dropped in now and then."""
    g = np.random.default_rng(seed); tt = np.arange(n) / SR
    slow = lambda hz, ph=0.0: 0.5 + 0.5 * np.sin(2 * np.pi * hz * tt + ph)
    room = bandnoise(n, 50, 300) * 0.5
    if kind == 'palace': out = room + bandnoise(n, 300, 1400) * 0.12 * slow(0.11) + _sprinkle(n, 'zil', 9.0, g, 0.08)
    elif kind == 'street': out = room * 0.6 + bandnoise(n, 400, 2500) * 0.25 * (0.6 + 0.4 * slow(0.3)) + _sprinkle(n, 'footsteps', 4.0, g, 0.18) + _sprinkle(n, 'crowd', 3.0, g, 0.25)
    elif kind == 'room': out = room + _sprinkle(n, 'tick', 1.0, g, 0.05)
    elif kind == 'candle': out = room + _sprinkle(n, 'crackle', 1.5, g, 0.25)
    elif kind == 'country': out = bandnoise(n, 150, 1100) * 0.3 * (0.5 + 0.5 * slow(0.09)) + _sprinkle(n, 'birds', 2.0, g, 0.5)
    elif kind == 'sea': out = bandnoise(n, 80, 900) * 0.6 * (0.35 + 0.65 * slow(0.12) ** 2) + bandnoise(n, 1200, 6000) * 0.12 * slow(0.12, 0.6) + _sprinkle(n, 'gulls', 5.0, g, 0.35)
    elif kind == 'night': out = bandnoise(n, 120, 700) * 0.2 * slow(0.07) + _sprinkle(n, 'crickets', 1.2, g, 0.25) + _sprinkle(n, 'crackle', 1.5, g, 0.3)
    elif kind == 'lab': out = room + np.sin(2 * np.pi * 60 * tt) * 0.06 + _sprinkle(n, 'bubble', 1.6, g, 0.3) + _sprinkle(n, 'clank', 7.0, g, 0.06)
    elif kind == 'ward': out = room * 0.8 + bandnoise(n, 300, 1500) * 0.05 + _sprinkle(n, 'tick', 1.0, g, 0.04) + _sprinkle(n, 'footsteps', 6.0, g, 0.1)
    elif kind == 'theater': out = room + _sprinkle(n, 'crowd', 2.5, g, 0.18)
    elif kind == 'battle': out = bandnoise(n, 40, 200) * 0.5 * slow(0.2) + _sprinkle(n, 'clash', 1.1, g, 0.18, (0.8, 1.3)) + _sprinkle(n, 'crowd', 2.2, g, 0.35) + _sprinkle(n, 'cannon', 5.0, g, 0.12) + _sprinkle(n, 'march', 2.4, g, 0.2)
    elif kind == 'workshop': out = room + _sprinkle(n, 'tick', 0.5, g, 0.05, (1.2, 1.4)) + _sprinkle(n, 'clank', 3.0, g, 0.12)
    elif kind == 'city': out = bandnoise(n, 150, 1000) * 0.3 * slow(0.08) + _sprinkle(n, 'gulls', 4.5, g, 0.25) + _sprinkle(n, 'crowd', 3.5, g, 0.12)
    else: raise ValueError('unknown ambience ' + kind)
    return out / (np.sqrt(np.mean(out ** 2)) + 1e-9) * 0.1  # every bed at the same loudness


# ---------- space: stereo reverb, a room bed, voice polish ----------
def _fftconv(x, ir):
    n = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    return y[:len(x)]


def impulse(seconds, seed, damp=0.5, pre=0.018):
    """Synthetic room: early reflections, then a dense tail whose highs die
    sooner than its lows (like a real hall)."""
    g = np.random.default_rng(seed)
    n = int(seconds * SR); t = np.arange(n) / SR
    lo = bandnoise(n, 40, 1500) * np.exp(-t * 6.9 / seconds)
    hi = bandnoise(n, 1500, 9000) * np.exp(-t * 6.9 / (seconds * (1 - damp * 0.75))) * 0.6
    ir = (lo + hi) * np.clip(t / 0.03, 0, 1)
    for k in range(9):  # early reflections off near walls
        j = int((0.006 + g.uniform(0, 0.06)) * SR)
        if j < n: ir[j] += g.uniform(0.3, 0.8) * (1 if g.random() < 0.5 else -1) * 3
    ir = np.concatenate([np.zeros(int(pre * SR)), ir])
    return ir / np.sqrt(np.sum(ir ** 2))


def reverb(L, R, seconds=1.8, wet=0.25, damp=0.5, seed=21):
    if wet <= 0: return L, R
    il, ir = impulse(seconds, seed, damp), impulse(seconds, seed + 1, damp)
    mono = (L + R) / 2
    wl = _fftconv(L * 0.7 + mono * 0.3, il); wr = _fftconv(R * 0.7 + mono * 0.3, ir)
    k = np.sqrt(np.mean(L ** 2 + R ** 2) / max(1e-12, np.mean(wl ** 2 + wr ** 2)))
    return L * (1 - wet * 0.5) + wl * k * wet, R * (1 - wet * 0.5) + wr * k * wet


def room_bed(n, kind):
    """A faint analog bed under the whole film — dead digital silence between
    lines sounds 'generated'. mind: tape hiss + soft vinyl crackle; ottoman:
    a warm room tone."""
    g = np.random.default_rng(5)
    bed = bandnoise(n, 60, 400) * 0.6 + bandnoise(n, 2000, 10000) * (0.16 if kind == 'mind' else 0.06)
    if kind == 'mind':
        pops = (g.random(n) < 7 / SR) * g.uniform(-1, 1, n)
        bed += np.convolve(pops, np.exp(-np.arange(60) / 8), mode='same') * 2
    return bed * 0.012


def polish_voice(v):
    """Rumble filter (below 70 Hz) and gentle 2.5:1 compression, so the voice
    sits clear and even on top of the score."""
    if not np.any(v): return v
    n = len(v); spec = np.fft.rfft(v); f = np.fft.rfftfreq(n, 1 / SR)
    spec *= np.clip((f - 40) / 40, 0, 1)
    v = np.fft.irfft(spec, n)
    win = int(0.03 * SR)
    rms = np.sqrt(np.maximum(boxavg(v ** 2, win), 0) + 1e-12)
    thr = np.percentile(rms[rms > 1e-4], 60) if np.any(rms > 1e-4) else 0.05
    gain = np.where(rms > thr, (thr / rms) ** (1 - 1 / 2.5), 1.0)
    gain = boxavg(gain, int(0.01 * SR))
    return v * gain



def main(path):
    cue = json.load(open(path))
    dur = float(cue['duration'])
    voice = load_voice(cue['voice'], dur)
    mind = (cue.get('music') or {}).get('kit') == 'mind'
    vox = (cue.get('music') or {}).get('kit') == 'vox'
    toonk = (cue.get('music') or {}).get('kit') == 'toon'
    cine = (cue.get('music') or {}).get('kit') == 'cine'
    space = cue.get('space') or {}  # optional: {reverb: seconds, wet, sfxWet, bed}
    if space.get('polish', True): voice = polish_voice(voice)
    n = int(dur * SR)
    L = np.zeros(n); R = np.zeros(n)
    if cue.get('music'):
        ml, mr = (score_mind if mind else score_vox if vox else score_toon if toonk else score_cine if cine else score)(cue['music'], dur)
        # the score lives in a room: an intimate one for the mind kit, a hall for Ottoman
        ml, mr = reverb(ml, mr, space.get('reverb', 1.5 if mind else 1.1 if toonk else 1.9 if cine else 1.7 if vox else 2.3), space.get('wet', 0.28 if mind else 0.16 if toonk else 0.2 if cine else 0.24 if vox else 0.33), 0.55 if mind else 0.4, 21)
        # duck the score under the voice
        win = int(0.02 * SR)
        rms = np.sqrt(np.maximum(boxavg(voice ** 2, win), 0))
        env = np.zeros_like(rms); acc = 0.0
        for i in range(0, len(rms), 64):  # attack 10 ms, release 300 ms (per 64-sample block)
            x = rms[i:i + 64].max()
            acc = acc + (x - acc) * (0.6 if x > acc else 0.0045)
            env[i:i + 64] = acc
        duck = 1 - (0.45 if cine else 0.6) * np.clip(env / 0.05, 0, 1)  # the bed stays audible under the voice
        g = cue['music'].get('gain', 0.3)
        L = ml * duck * g; R = mr * duck * g
    # sound effects get their own lighter room, so they sit in the same space
    SL = np.zeros(n); SR_ = np.zeros(n)
    for s in cue.get('sfx', []):
        sig = sfx_signal(s['type'], s.get('pitch', 1.0)) * s.get('gain', 0.5) * 0.6
        i = int(s['t'] * SR)
        if i >= n or i < 0: continue
        k = min(len(sig), n - i)
        pan = RNG.uniform(-0.25, 0.25)
        SL[i:i + k] += sig[:k] * (1 - max(0, pan)); SR_[i:i + k] += sig[:k] * (1 + min(0, pan))
    if cue.get('sfx'): SL, SR_ = reverb(SL, SR_, 1.2 if mind else 1.6, space.get('sfxWet', 0.16), 0.6, 31)
    # the place's own sound (CINEMA 2): beds that cross-fade between scenes and dip under the voice
    if cue.get('ambience'):
        win = int(0.02 * SR); rms = np.sqrt(np.maximum(boxavg(voice ** 2, win), 0))
        env = boxavg(np.clip(rms / 0.05, 0, 1), int(0.25 * SR))
        duck = 1 - 0.45 * env
        for k, a in enumerate(cue['ambience']):
            i, j = int(max(0, a['from']) * SR), int(min(dur, a['to']) * SR)
            if j - i < SR * 0.2: continue
            fi, fo = int(a.get('fadeIn', 0.4) * SR), int(a.get('fadeOut', 0.4) * SR)
            bl = amb_signal(a['type'], j - i + fo, 3 + k); br = np.roll(amb_signal(a['type'], j - i + fo, 103 + k), int(0.013 * SR))
            m = min(len(bl), n - i); fade = np.ones(m); fade[:min(fi, m)] = np.linspace(0, 1, min(fi, m)); fade[max(0, m - fo):] *= np.linspace(1, 0, m - max(0, m - fo))
            gn = a.get('gain', 0.5)
            L[i:i + m] += bl[:m] * fade * duck[i:i + m] * gn; R[i:i + m] += br[:m] * fade * duck[i:i + m] * gn
    L = L + SL + voice; R = R + SR_ + voice
    if space.get('bed', True):
        bl, br = room_bed(n, 'mind' if mind else 'ottoman'), room_bed(n, 'mind' if mind else 'ottoman')[::-1]
        L = L + bl; R = R + br
    a, b = int(cue.get('start', 0) * SR), int(cue.get('end', dur) * SR)
    st = np.stack([L[a:b], R[a:b]], axis=1)
    st = st / max(1.0, np.abs(st).max() / 0.95)
    raw = (st * 32767).astype('<i2').tobytes()
    tmp = cue['out'] + '.raw.wav'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=raw, check=True)
    # social-video loudness: -14 LUFS, -1.5 dBTP
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), cue['out']], check=True)
    print('soundtrack →', cue['out'])


if __name__ == '__main__':
    main(sys.argv[1])
