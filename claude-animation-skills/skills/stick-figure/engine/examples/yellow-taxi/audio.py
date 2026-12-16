# Sound for "Why is every taxi in New York yellow?" (times in voice-over seconds, see audio/words_new.json)
import json, os, sys
sys.path.insert(0, os.getcwd())
from sfxlib import *
W = json.load(open('audio/words_ref.json'))  # cue times below are in the reference voice's seconds
DUR = W[-1]['e'] + 1.2
S = Mix(DUR)
cuts = [1.62, 2.58, 4.12, 7.40, 9.80, 11.40, 13.40, 14.76, 16.70, 19.05, 20.10, 21.30, 22.95, 23.80, 25.40, 26.68, 29.80, 31.20, 35.20, 37.55]
whips = [2.58, 4.12, 7.40, 9.80, 11.40, 14.76, 16.70, 20.10, 22.95, 25.40, 26.68, 31.20, 35.20]
for c in whips: S.add('sfx', whoosh(.36), c - .22, .45)
for c in (2.58, 13.40, 29.80): S.add('sfx', whoosh(.5, False), c - .3, .4)   # zoom cuts
# ---- S0/S1 hook: city, taxis, hail, horns, whistle, BY LAW
S.add('amb', city(2.6), 0)
S.add('sfx', car_pass(1.0, 110), .1, .7); S.add('sfx', car_pass(1.0, 95), .6, .6); S.add('sfx', horn(.35), .35, .45); S.add('sfx', horn(.25, (370, 466)), 1.05, .35)
S.add('sfx', pop(520), .18, .45)
for i in range(4): S.add('sfx', whoosh(.25), .55 + i * .05, .15)   # pigeons take off
S.add('sfx', whistle(.55), 1.66, .4); S.add('sfx', stamp(), 1.62 + .54, .7)
# ---- 1915: projector flutter, old cars, ah-oo-gah
S.add('amb', projector(9.0), 2.58); S.add('amb', old_engine(1.6), 2.6)
S.add('sfx', old_horn(), 3.0, .5); S.add('sfx', pop(400), 2.58 + .3, .4)
S.add('sfx', pop(700), 4.12 + .15, .35); S.add('sfx', pop(760), 4.12 + 1.8, .4)
S.add('sfx', sad_trombone(), 7.04, .55); S.add('sfx', boing(160, .5), 7.04, .3)
S.add('amb', wind(2.4), 7.4); S.add('sfx', buzz(2.2), 7.5, .25)
S.add('sfx', whoosh(.5, False), 9.80 + .5, .3); S.add('sfx', stamp(), 9.80 + 1.0, .8); S.add('sfx', boing(240, .5), 9.80 + 1.05, .35); S.add('sfx', sparkle(), 9.80 + 1.1, .35)
S.add('amb', old_engine(2.0), 11.4); S.add('sfx', old_horn(), 11.9, .35); S.add('sfx', old_horn(), 12.6, .25); S.add('sfx', pop(900), 11.4 + .8, .35)
S.add('sfx', bubble := chime(880, .6), 13.4 + .15, .3)
S.add('sfx', pop(600), 14.76 + 1.25, .35)
S.add('amb', wind(2.4), 16.7)
S.add('sfx', drumroll(.62), 19.05, .55); S.add('sfx', cymbal(1.6), 19.68, .6); S.add('sfx', party_horn(), 19.7, .4); S.add('sfx', ding(1568), 19.68, .5)
S.add('sfx', paint_swish(1.2), 20.1, .6)
S.add('amb', old_engine(1.0), 21.3); S.add('sfx', old_horn(), 21.9, .4); S.add('sfx', cheer(1.4), 22.0, .5)
S.add('sfx', ka_ching(), 23.12, .8); S.add('sfx', whoosh(.3), 23.0, .2)
# ---- 1960s New York: rain, fake cabs splashing by
S.add('amb', rain(3.0), 23.8); S.add('amb', city(3.0), 23.8, .6)
for k, at in enumerate([25.45, 25.8, 26.1, 26.4]): S.add('sfx', car_pass(.8, 120 + k * 10), at - .3, .6); S.add('sfx', splash_sfx(), at, .4)
S.add('sfx', scratch(), 25.4, .3); S.add('sfx', horn(.2, (300, 380)), 25.9, .3)
# ---- City Hall
for k in range(5): S.add('sfx', shutter(), 26.9 + k * .55, .35)
S.add('sfx', pop(800), 26.68 + 1.48, .4); S.add('sfx', gavel(), 26.68 + 2.6, .7); S.add('sfx', crowd_gasp(), 26.68 + 2.65, .4)
# ---- crazy part: riser into the split screen
S.add('sfx', riser(1.3), 29.9, .45); S.add('sfx', boing(300, .4), 30.32, .3)
S.add('amb', city(4.0), 31.2, .7)
S.add('sfx', car_pass(2.0, 90), 31.4, .4); S.add('sfx', crash(), 31.2 + 2.1, .55); S.add('sfx', screech(.9), 31.2 + 2.1 - .15 + 1.4 - .9, .55)
S.add('sfx', ding(1760), 33.6, .45)
# ---- LOOK AT ME
S.add('amb', city(4.6), 35.2, .8)
S.add('sfx', car_pass(1.0, 100), 35.2, .5)
for k in range(3): S.add('sfx', horn(.22), 36.32 + k * .26, .55)
S.add('sfx', pop(900), 36.96, .4)
S.add('sfx', car_pass(1.0, 110), 37.55 + 1.2, .5)   # the loop: same taxis as the hook
# ---- music: funk -> ragtime (1915) -> stinger -> funk minor (60s night) -> funk major
funk(S, 0, 2.6, key=0, g=.9)
ragtime(S, 2.58, 19.05, key=0, g=.8)
stinger(S, 19.68, key=0)
funk(S, 20.1, 23.8, key=5, g=.8, drums=True)
funk(S, 23.8, 26.68, key=0, g=.8, minor=True)
funk(S, 26.68, 29.8, key=2, g=.8, drums=True)
tension(S, 29.8, 31.2, .9)
funk(S, 31.2, DUR, key=0, g=.9)
S.write('audio/mix.wav')
