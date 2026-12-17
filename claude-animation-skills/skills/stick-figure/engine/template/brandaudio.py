# Music and sound effects for a Brand Origins stick figure reel, built from audio/cues.json (tools/brand2stick.js).
# Every cue time is in the reference voice's seconds (audio/words_ref.json); Mix moves them onto the tightened voice.
import json
from sfxlib import *

# the story's sound names, played with the kit's sound library
SFX = {
    'whoosh': lambda d: whoosh(.4), 'pop': lambda d: pop(620), 'ding': lambda d: ding(), 'impact': lambda d: layer(thud(55, .5, 1.0), crash() * .25),
    'stamp': lambda d: stamp(), 'swell': lambda d: riser(1.2), 'tick': lambda d: tick(), 'boing': lambda d: boing(220, .5), 'riser': lambda d: riser(d or 1.4),
    'pencil': lambda d: scratch(), 'hit': lambda d: thud(70, .35, .9), 'crowd': lambda d: cheer(d or 1.4) * .7, 'chime': lambda d: chime(), 'thud': lambda d: thud(),
    'scratch': lambda d: scratch(), 'pour': lambda d: splash_sfx(), 'gasp': lambda d: crowd_gasp(), 'clink': lambda d: ding(2093) * .6, 'cheer': lambda d: cheer(d or 1.5),
    'sparkle': lambda d: sparkle(), 'register': lambda d: ka_ching(), 'cash': lambda d: ka_ching(), 'coins': lambda d: ka_ching() * .8, 'clock': lambda d: tick(),
    'subdrop': lambda d: thud(40, .9, 1.0), 'laugh': lambda d: cheer(.8) * .5, 'honk': lambda d: horn(.35), 'door': lambda d: thud(120, .3, .8),
    'thunder': lambda d: layer(thud(35, 1.4, 1.0), lp(noise(1.4), 300) * .4), 'steps:wood': lambda d: steps(d or 1.0, 900), 'steps:stone': lambda d: steps(d or 1.0, 1600),
    'splat': lambda d: splash_sfx(), 'gong': lambda d: clang(180, 1.6), 'creak': lambda d: buzz(.6) * .6, 'buzzer': lambda d: buzz(.5), 'bells': lambda d: chime(1568, 1.2),
    'trumpet': lambda d: party_horn(), 'tada': lambda d: stab_chord(), 'squeak': lambda d: pop(1800) * .6, 'slidedown': lambda d: sad_trombone() * .7,
    'shipbell': lambda d: clang(880, 1.4), 'gulp': lambda d: pop(260), 'gallop': lambda d: steps(d or 1.2, 500, rate=7), 'bonk': lambda d: boing(330, .3),
    'applause': lambda d: cheer(d or 1.8), 'paper': lambda d: paint_swish(.4), 'shutter': lambda d: shutter(),
}
def steps(d, f, rate=4.5):
    out = np.zeros(N(d))
    for i in range(int(d * rate)): place(out, bp(noise(.06), f * .5, f * 2) * np.exp(-T(N(.06)) * 70) * .7, i / rate)
    return out
def stab_chord(): return layer(ding(1046), ding(1318) * .8, ding(1568) * .7)
def layer(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out

def mix():
    C = json.load(open('audio/cues.json'))
    S = Mix(C['dur'] + 1.0)
    # cuts: a whoosh before every whip, a soft whoosh into zooms, a pop on hard cuts that change set
    for at, tr in C['cuts']:
        if tr in ('whip', 'whipUp', 'spin'): S.add('sfx', whoosh(.36), at - .22, .45)
        elif tr in ('zoom', 'smash', 'flash'): S.add('sfx', whoosh(.5, False), at - .3, .35)
    for at in C['pops']: S.add('sfx', pop(700), at, .45)
    for at in C['freeze']: S.add('sfx', shutter(), at, .55); S.add('sfx', stamp(), at + .12, .45)
    if C.get('rehook') is not None: S.add('sfx', riser(1.0), C['rehook'] - 1.0, .45); S.add('sfx', thud(60, .5, 1.0), C['rehook'], .6)
    for at, kind in C['fx']:
        k = kind.split(':')[0]
        if k == 'money': S.add('sfx', ka_ching(), at, .5)
        elif k in ('boom', 'shake'): S.add('sfx', thud(50, .5, 1.0), at, .55)
        elif k == 'punch': S.add('sfx', thud(80, .3, .9), at, .45)
        elif k in ('sparkle', 'hearts'): S.add('sfx', sparkle(), at, .4)
        elif k == 'confetti': S.add('sfx', party_horn(), at, .4)
    for at, name, g, d in C['sfx']:
        f = SFX.get(name) or SFX.get(name.split(':')[0])
        if f is None: f = SFX['pop']
        try: S.add('sfx', f(d), at, min(1.0, g))
        except Exception as e: print('skipped sound', name, e)
    # music: the story's era and moods, with a stinger on each hit
    M = C['music']; moods = M['moods'] or [[0, 'bright']]; era = M.get('era', 'modern'); end = C['dur'] + .6
    for i, (t0, mood) in enumerate(moods):
        t1 = moods[i + 1][0] if i + 1 < len(moods) else end
        if t1 - t0 < .4: continue
        if mood == 'tense': tension(S, t0, t1, .8)
        elif era in ('ragtime', 'jazz', 'pluck') and mood in ('warm', 'bright', 'calm'): ragtime(S, t0, t1, key=0 if mood != 'calm' else -3, bpm=122 if mood != 'calm' else 104, g=.8)
        else: funk(S, t0, t1, key=0, bpm=118 if mood != 'big' else 124, g=.85 if mood == 'big' else .75, minor=mood in ('calm',), drums=True)
    for at in M.get('hits', []): stinger(S, at, 0, .8)
    S.write('audio/mix.wav')
