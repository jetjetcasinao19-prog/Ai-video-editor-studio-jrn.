"""Named After a Turban — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips
camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~1.6 s; macro,
worm's-eye, bird's-eye, dutch, over-the-shoulder, a drone over the canals, lens zooms and a dolly zoom on the
rare bulb; whips and the odd dissolve; all text lives on signs, boards and papers; the last shot lands on the
first frame (loop): "…most famous bubble." → "This flower was named after a turban."

Same voice-over and word timings as ../tulip-mania and ../tulip-mania-toon. Facts (as checked there): tulips
were the Ottoman court's flower; Ogier de Busbecq, the Habsburg ambassador, sent bulbs and seeds from Istanbul to
Vienna in the 1550s; "tulip" comes from Turkish tülbend (turban); Carolus Clusius planted them in Leiden's
botanical garden in 1593; by early 1637 a Semper Augustus bulb was priced at 10,000 guilders, about the price of a
grand Amsterdam canal house; the market collapsed in February 1637 (Busbecq, Turkish Letters; Hortus botanicus
Leiden; Wikipedia, "Tulip mania").
"""
import math

import paint2d
import scene3d as W
import sets3d as K
from render import shot

META = dict(
    title='Named After a Turban', slug='tulip-mania-25d',
    duration=39.4, voice='../tulip-mania/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 112, 'root': 'D', 'scale': 'minor', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 8.9, 'mood': 'groove'}, {'from': 8.9, 'to': 20.7, 'mood': 'drive'},
                        {'from': 20.7, 'to': 30.0, 'mood': 'triumph'}, {'from': 30.0, 'to': 34.1, 'mood': 'tense'},
                        {'from': 34.1, 'to': 37.7, 'mood': 'sad'}, {'from': 37.7, 'to': 39.4, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
SULTAN = dict(outfit='robe', coat='#2a6a4a', pattern='dots', patternColor='#e8c34a', hat='turban', hatColor='#f4efe4', crest='#d8382a',
              beard='short', hairColor='#1b1612', mustache='thick')
BUSBECQ = dict(outfit='coat', coat='#5a2a6a', shirt='#f4efe4', hat='beret', hatColor='#1b1612', beard='short', hairColor='#5a3a22', mustache='thin')
CLUSIUS = dict(outfit='robe', coat='#2a4a2a', hat='scholar', hatColor='#1b1612', beard='long', hairColor='#9a9a9a')
AUCTIONEER = dict(outfit='coat', coat='#5a1f1f', shirt='#f4f4f0', hat='tophat', hatColor='#1b1612', mustache='handlebar', hairColor='#3a2a1a', glasses='square')


def VIZIER(i=0):
    return dict(outfit='robe', coat=['#8e2414', '#20408f'][i % 2], hat='fez' if i % 2 else 'turban', hatColor='#c4371f' if i % 2 else '#e8dcc0',
                beard='short' if i % 2 else 'long', hairColor='#3a2a1a')


def DUTCH(i=0):
    return dict(outfit='coat', coat=['#26221e', '#3a2a1a', '#2a2a3a', '#4a2a1a'][i % 4], shirt='#f4f4f0', hat=['tophat', 'fedora', 'tophat', 'beret'][i % 4],
                hatColor='#1b1612', mustache=['thin', None, 'thick', None][i % 4], beard='short' if i % 3 == 0 else None,
                hairColor=['#8a5a2a', '#c9a24a', '#5a3a22', '#2a1c14'][i % 4])


def FOLK(i=0):
    return [dict(outfit='dress', coat='#3f6f9f', hair='bun', hairColor='#7a3a1a'), dict(outfit='coat', coat='#6a4a2a', hat='beret', hairColor='#3a2a1a'),
            dict(outfit='dress', coat='#8a3a3a', hair='long', hairColor='#c9a24a'), dict(outfit='vest', coat='#4a5a3a', shirt='#f4efe4', hat='cap', hatColor='#5a4a3a')][i % 4]


GARDENER = dict(outfit='apron', coat='#c9b48a', shirt='#e8dcc0', hat='fez', hatColor='#c4371f', mustache='thick', hairColor='#2a1c14')
RED, GOLD = (216, 56, 42), (240, 196, 50)


# ---- props of this story ----
def cushion(T, loc, color=(120, 20, 40), parent=None):
    """A tasselled velvet cushion with one tulip bulb on it (the 10,000-guilder bulb)."""
    T.prop('cushion', T._sphere(0.18, scale=(1.0, 1.0, 0.32)), color, loc=loc, parent=parent, ol=0.006, rough=0.9, tex='noise', color2=tuple(int(c * 0.8) for c in color), scale=30)
    for sx in (-1, 1):
        for sy in (-1, 1):
            T.prop('tassel', T._sphere(0.02), (230, 190, 70), loc=(loc[0] + sx * 0.16, loc[1] + sy * 0.16, loc[2]), parent=parent, ol=0.002, rough=0.3)
    b = T.prop('bulb', T._sphere(0.045, scale=(1, 1, 1.15), taper=0.5), (176, 122, 74), loc=(loc[0], loc[1], loc[2] + 0.085), parent=parent, ol=0.004,
               tex='stripes', color2=(150, 100, 60), scale=40)
    T.prop('bulbtip', T._cyl(0.012, 0.04, 8, r2=0.0, off=(0, 0, 0.02)), (120, 150, 80), loc=(loc[0], loc[1], loc[2] + 0.13), parent=parent, ol=0.002)
    return b


def crate(T, loc, label='VIENNA', n=9, yaw=0.0, open_=True):
    """A wooden crate stencilled for Vienna, full of tulip bulbs."""
    root = T._link(T.bpy.data.objects.new('bulbcrate', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for (sx, sy, w, d) in ((0, -0.2, 0.6, 0.03), (0, 0.2, 0.6, 0.03), (-0.3, 0, 0.03, 0.4), (0.3, 0, 0.03, 0.4)):
        T.prop('cratewall', T._box((w, d, 0.22), off=(0, 0, 0.11)), (186, 140, 86), loc=(sx, sy, 0), parent=root, ol=0.004, tex='wood', scale=6)
    T.prop('cratefloor', T._box((0.6, 0.4, 0.02), off=(0, 0, 0.01)), (170, 126, 76), parent=root, ol=0.003, tex='wood')
    T.picture('cratelabel', paint2d.sign(label, 700, 200, bg=(186, 140, 86), fg=(40, 30, 24), border=(186, 140, 86)), 0.4, 0.11, loc=(0, -0.217, 0.12), parent=root)
    import random
    rnd = random.Random(3)
    for i in range(n):
        T.prop('cbulb', T._sphere(0.04, scale=(1, 1, 1.15), taper=0.5), (176, 122, 74), loc=(rnd.uniform(-0.22, 0.22), rnd.uniform(-0.13, 0.13), 0.08 + rnd.uniform(0, 0.04)),
               parent=root, ol=0.003, mat=W.shared('bulbskin', (176, 122, 74), rough=0.8, tex='stripes', color2=(150, 100, 60), scale=40))
    if not open_:
        T.prop('cratelid', T._box((0.62, 0.42, 0.02)), (186, 140, 86), loc=(0, 0, 0.23), parent=root, ol=0.004, tex='wood')
    return root


def old_square(T, seed=2, evening=False):
    """A 1550s European town square: pointed-gable plaster-and-timber houses round a cobbled square."""
    W.day(T, seed=seed, evening=evening)
    T.ground(120, (170, 160, 148), (146, 138, 128), tex='checker', scale=30)
    cols = ((236, 226, 200), (230, 210, 170), (214, 196, 170), (240, 232, 214))
    for i, x in enumerate((-7.5, -3.8, 0.0, 3.8, 7.5)):
        W.gabled_house((x, 10.0, 0), w=3.6, d=6, h=5.6, kind='point', color=cols[i % 4], seed=seed + i, roof=(150, 70, 50))
    for i, y in enumerate((2.0, 5.8)):
        W.gabled_house((-9.0, y, 0), w=3.6, d=6, h=5.4, kind='point', color=cols[(i + 1) % 4], yaw=math.radians(90), seed=seed + 7 + i, roof=(150, 70, 50))
        W.gabled_house((9.0, y, 0), w=3.6, d=6, h=5.4, kind='point', color=cols[(i + 2) % 4], yaw=math.radians(-90), seed=seed + 9 + i, roof=(150, 70, 50))
    T.prop('well', T._cyl(0.7, 0.8, 18, off=(0, 0, 0.4)), (160, 150, 140), loc=(2.6, 5.5, 0), ol=0.01, tex='brick', color2=(130, 120, 110), scale=8)
    K.barrel((-3.2, 6.8, 0))
    K.crate((-2.6, 7.2, 0), s=0.6)


# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.42, 0.55, 0.8), (0.1, 1.12, 0.76), 50


def garden_set(T, S, evening=False):
    W.ottoman_garden(T, seed=2, evening=evening)
    W.tulips([(0.1, 1.12, 0.235)], (RED,), 'herotulip', h=(0.42, 0.42), r=0.05, seed=11, stripes=True)


# ---- shots ----
def s_hook(T, S):
    """This flower was named… — macro: the camera glides round one red-and-white tulip in the palace garden."""
    garden_set(T, S)
    cam = T.Cam(lens=LOOP_LENS, fstop=1.4)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.7, 0.75, 0.82), (0.1, 1.12, 0.77))


def s_turban(T, S):
    """…after a turban — worm's-eye on the sultan: the tulip on his turban; the lens punches in."""
    garden_set(T, S)
    s = T.Actor('sultan', SULTAN, at=(0.4, 2.9, 0), face=-1)
    s.pose(S.t0, 'hips').mood(S.t0, 'smug').react(S.at('turban'), 'nod')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.5, 1.2, 0.6), (0.4, 2.9, 1.9)).key(S.t1, (-0.35, 1.4, 0.65), (0.4, 2.9, 2.0))
    cam.zoom(S.t0, 24).zoom(S.at('turban') - 0.1, 26).zoom(S.at('turban') + 0.15, 40)


def s_tulip(T, S):
    """The tulip was the Ottomans' flower — a crane drops over the tile wall onto the beds; the sultan strolls."""
    garden_set(T, S)
    s = T.Actor('sultan', SULTAN, at=(-1.6, 5.6, 0))
    s.walk(S.t0, S.t1, [(-1.6, 5.6), (0.2, 5.4)])
    s.mood(S.t0, 'happy')
    v = T.Actor('vizier', VIZIER(0), at=(-2.4, 5.8, 0))
    v.walk(S.t0, S.t1, [(-2.4, 5.8), (-0.7, 5.6)])
    cam = T.Cam(lens=22, fstop=8, dof=False)
    cam.key(S.t0, (1.5, -3.5, 6.5), (0, 5.0, 0.5)).key(S.t1, (1.2, -2.6, 2.6), (0, 4.6, 1.0))


def s_gardens(T, S):
    """Sultans filled palace gardens with it — a drone slides over the beds; gardeners kneel among the tulips."""
    garden_set(T, S)
    for i, (x, y) in enumerate(((-1.6, 2.9), (1.7, 2.8), (-3.2, 5.1))):
        g = T.Actor(f'gardener{i}', GARDENER, at=(x, y, 0), face=1 if i % 2 == 0 else -1)
        g.pose(S.t0, 'kneel').hold(S.t0, 'tulip').mood(S.t0, 'happy')
    cam = T.Cam(lens=20, fstop=8, dof=False)
    cam.key(S.t0, (-4.5, -1.5, 5.2), (0, 3.6, 0)).key(S.t1, (3.5, -1.5, 5.0), (0, 3.6, 0))


def s_wore(T, S):
    """…and wore it on their turbans — over a vizier's shoulder: the sultan touches the tulip on his turban."""
    garden_set(T, S)
    s = T.Actor('sultan', SULTAN, at=(0.4, 3.0, 0), face=-1)
    s.pose(S.t0, 'present').mood(S.t0, 'smug').pose(S.at('wore'), 'pointUp')
    eye, at = (-0.4, 0.9, 1.85), (0.4, 3.0, 1.95)
    back = W.ots(T, 'vizierback', VIZIER(1), eye, at, side=-1, dist=1.6, off=0.66, h=2.0)
    cam = T.Cam(lens=35, fstop=1.6)
    cam.key(S.t0, eye, at).key(S.t1, (-0.3, 1.15, 1.85), at)
    cam.focus(S.t0, tuple(back.root.location)[:2] + (1.95,)).focus(S.t0 + 0.5, (0.4, 3.0, 1.95))


def s_1550(T, S):
    """In the 1550s, a Habsburg ambassador — dutch angle: Busbecq bows before the sultan under the kiosk."""
    garden_set(T, S)
    T.picture('plaque', paint2d.sign('ISTANBUL  1554', 1200, 260, bg=(28, 64, 160), fg=(250, 240, 210), border=(230, 190, 70)), 1.8, 0.4,
              loc=(4.6, 8.75, 3.2))
    s = T.Actor('sultan', SULTAN, at=(4.6, 7.0, 0.35), face=-1)
    s.pose(S.t0, 'hips').mood(S.t0, 'smug')
    b = T.Actor('busbecq', BUSBECQ, at=(2.3, 5.7, 0), face=1)
    b.pose(S.t0, 'bow').mood(S.t0, 'happy').pose(S.at('ambassador'), 'present')
    cam = T.Cam(lens=22, fstop=3.2)
    cam.key(S.t0, (2.2, 1.9, 1.2), (3.6, 6.6, 1.7), roll=-12).key(S.t1, (2.6, 2.3, 1.15), (3.6, 6.6, 1.7), roll=-16)


def s_sent(T, S):
    """…sent bulbs — bird's-eye: hands of bulbs going into a crate stencilled VIENNA; the lid comes down."""
    garden_set(T, S)
    crate(T, (0.6, 0.3, 0.0), label='VIENNA', n=12)
    lid = T.prop('lid', T._box((0.62, 0.42, 0.02)), (186, 140, 86), loc=(0.6, 0.3, 0.6), ol=0.004, tex='wood')
    t = S.at('Istanbul') - 0.25
    T.key(lid, 'location', S.t0, (0.6, 0.3, 0.9))
    T.key(lid, 'location', t, (0.6, 0.3, 0.9))
    T.key(lid, 'location', t + 0.18, (0.6, 0.3, 0.23))
    b = T.Actor('busbecq', BUSBECQ, at=(0.6, 1.0, 0), face=-1)
    b.pose(S.t0, 'hold').hold(S.t0, 'bulb').mood(S.t0, 'happy')
    cam = T.Cam(lens=30, fstop=3.2)
    cam.key(S.t0, (1.0, -0.6, 1.9), (0.6, 0.35, 0.1), roll=10).key(S.t1, (0.9, -0.45, 1.7), (0.6, 0.35, 0.1), roll=-4)


def s_road(T, S):
    """…from Istanbul to Vienna — a drone tracks the ambassador's coach on a dusty road; the signpost says VIENNA."""
    W.day(T, seed=6)
    T.ground(400, (120, 165, 80), (92, 140, 60), tex='ground', scale=0.08, z=-0.02)
    K.hills(600, 60, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 20))
    W.meadow(T, keep=lambda x, y: abs(x) > 3.2, n=2400, area=(-40, 40, -30, 60), seed=6, flowers=True, center=(0, 15))
    K.road([(0, -30), (0, 80)], width=4.0, color=(190, 160, 112), line=None, dashes=False)
    W.ruts(T, [(0, -30), (0, 80)])
    c = W.carriage((0.5, -6, 0), yaw=math.pi / 2)
    T.key(c, 'location', S.t0, (0.5, -6, 0), 'LINEAR')
    T.key(c, 'location', S.t1, (0.5, 6, 0), 'LINEAR')
    K.signpost((2.8, 8.0, 0), 'VIENNA', yaw=math.radians(-20))
    for k in range(10):
        K.tree((-6 - (k % 3) * 2.5, -10 + k * 7, 0), s=1.0, seed=k)
        K.tree((7 + (k % 2) * 3, -8 + k * 7.5, 0), s=0.9, seed=k + 20)
    cam = T.Cam(lens=24, fstop=11, dof=False)
    cam.key(S.t0, (-5.0, -14, 7.5), (0.5, -2, 0.8)).key(S.t1, (-4.0, -4, 5.0), (0.5, 8, 1.0))


def s_europe(T, S):
    """Europe named them — a European square: townsfolk crowd round a tulip in a pot; whip in."""
    old_square(T, seed=3)
    T.prop('pot', T._cyl(0.16, 0.26, 18, r2=0.12, off=(0, 0, 0.13)), (190, 95, 60), loc=(0, 5.0, 0.9), ol=0.006)
    T.prop('podium', T._box((0.6, 0.6, 0.9), off=(0, 0, 0.45)), (150, 110, 70), loc=(0, 5.0, 0), ol=0.008, tex='wood')
    W.tulips([(0, 5.0, 1.15)], (RED,), 'pottulip', h=(0.4, 0.4), r=0.05, seed=4, stripes=True)
    for i, (x, y) in enumerate(((-1.2, 4.4), (1.2, 4.5), (-0.5, 6.2), (0.8, 6.0))):
        a = T.Actor(f'folk{i}', FOLK(i), at=(x, y, 0), face=1 if x < 0 else -1)
        a.pose(S.t0, ('point', 'wow', 'raise', 'point')[i] if i != 1 else 'present').mood(S.t0, ('wow', 'surprised', 'happy', 'wow')[i])
        a.react(S.at('named') + i * 0.1, 'jump')
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (-2.6, 0.6, 1.4), (0, 5.0, 1.2)).key(S.t1, (-1.6, 1.8, 1.3), (0, 5.0, 1.2))


def s_word(T, S):
    """…after the Turkish word for turban — macro on an open word book: TÜLBEND → TULIP; the lens creeps in."""
    W.tavern(T, seed=4, board=('TÜLBEND', '= TURBAN'), calendar=('MAY', '1560'))
    T.prop('book', T._box((0.5, 0.36, 0.04), off=(0, 0, 0.02)), (110, 40, 36), loc=(0, 2.5, 0.85), ol=0.004)
    T.picture('page', paint2d.sign('TÜLBEND = TURBAN', 900, 640, bg=(244, 236, 214), fg=(40, 30, 24), border=(200, 180, 140), sub='→ TULIPAN → TULIP'),
              0.46, 0.33, loc=(0, 2.5, 0.892), rot=(math.radians(-90), 0, 0))
    T.prop('quill', T._box((0.006, 0.3, 0.006)), (240, 236, 226), loc=(0.3, 2.45, 0.9), rot=(0, 0, 0.5), ol=0.002)
    K.desk_lamp((-0.45, 2.75, 0.85))
    cam = T.Cam(lens=35, fstop=2.0)
    cam.key(S.t0, (0.15, 1.85, 1.45), (0, 2.5, 0.89)).key(S.t1, (0.1, 2.0, 1.35), (0, 2.5, 0.89))
    cam.zoom(S.t0, 35).zoom(S.t1, 52)


def s_leiden(T, S):
    """In 1593, a botanist — a crane over Leiden's new botanical garden; its gate sign reads 1593."""
    W.hortus(T, seed=3)
    c = T.Actor('clusius', CLUSIUS, at=(-0.4, 3.9, 0))
    c.walk(S.t0, S.t1, [(-0.4, 4.6), (-0.4, 3.6)])
    c.mood(S.t0, 'happy')
    cam = T.Cam(lens=22, fstop=8, dof=False)
    cam.key(S.t0, (2.5, -3.5, 5.5), (0, 6.0, 1.6)).key(S.t1, (2.0, -2.4, 2.4), (0, 5.0, 1.6))


def s_planted(T, S):
    """…planted them in Leiden — worm's-eye from the soil: Clusius kneels and presses a bulb into the bed."""
    W.hortus(T, seed=3)
    c = T.Actor('clusius', CLUSIUS, at=(-1.2, 1.9, 0), face=1)
    c.pose(S.t0, 'kneel').hold(S.t0, 'bulb').mood(S.t0, 'happy').react(S.at('planted') + 0.3, 'nod')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (-1.0, 0.25, 0.28), (-1.2, 1.9, 1.0)).key(S.t1, (-0.6, 0.35, 0.3), (-1.2, 1.9, 1.05))


def s_wild(T, S):
    """Then the Dutch went wild — dutch angle, whip: the tavern erupts, everyone waving tulips and bulbs."""
    W.tavern(T, seed=5, board=('TULIPS!', 'BUY  BUY  BUY'))
    for i, (x, y) in enumerate(((-1.4, 3.6), (-0.4, 3.8), (0.6, 3.7), (1.5, 3.5), (-0.9, 1.6), (1.0, 1.7))):
        a = T.Actor(f'dutch{i}', DUTCH(i), at=(x, y, 0), face=1 if x < 0 else -1)
        a.pose(S.t0, ('cheer', 'raise', 'cheer', 'raise', 'hold', 'hold')[i]).hold(S.t0, ('tulip', 'bulb', 'striped')[i % 3])
        a.mood(S.t0, 'laugh').react(S.at('wild') + 0.05 * i, 'jump')
    cam = T.Cam(lens=18, fstop=3.2)
    cam.key(S.t0, (-2.4, -0.6, 1.3), (0, 3.0, 1.4), roll=-15).key(S.t1, (1.8, -0.4, 1.4), (0, 3.0, 1.5), roll=10)


def s_1637(T, S):
    """By 1637 — the auctioneer bangs his gavel under a board that reads 1637; push in."""
    W.tavern(T, seed=5, board=('SEMPER AUGUSTUS', '1637'))
    a = T.Actor('auctioneer', AUCTIONEER, at=(0.6, 4.6, 0), face=-1)
    a.pose(S.t0, 'raise').hold(S.t0, 'gavel').mood(S.t0, 'determined').react(S.at('1637'), 'fist')
    for i, x in enumerate((-1.7, 1.5)):
        d = T.Actor(f'bidder{i}', DUTCH(i + 1), at=(x, 1.9, 0), face=1 if x < 0 else -1)
        d.pose(S.t0, 'raise').mood(S.t0, 'wow')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.4, -1.6, 1.6), (0.3, 4.8, 1.75)).key(S.t1, (-0.2, 0.1, 1.65), (0.3, 4.8, 1.85))


def s_bulb(T, S):
    """…one rare bulb was priced at — dolly zoom on one bulb on a velvet cushion; the tavern stretches behind it."""
    W.tavern(T, seed=5, board=('SEMPER AUGUSTUS', '1637'))
    cushion(T, (0.0, 2.6, 0.9))
    T.lamp((0.2, 2.3, 1.6), 25, (255, 210, 150), 0.2)
    cam = T.Cam(lens=24, fstop=2.0)
    cam.key(S.t0, (0.0, 1.6, 1.15), (0, 2.6, 0.98), lens=24)
    cam.vertigo(S.t0 + 0.1, S.t1, (0.0, 1.6, 1.15), (0, 2.6, 0.98), 24, 60)


def s_guilders(T, S):
    """…10,000 guilders — coins rain onto the table under the board; the lens punches in on 10,000."""
    W.tavern(T, seed=5, board=('10,000', 'GUILDERS'))
    cushion(T, (0.5, 2.6, 0.9))
    K.coins(S.t0 + 0.1, S.t1, (-0.4, 2.6, 0.9), every=0.08)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (-0.2, 0.4, 1.4), (0, 4.6, 1.6)).key(S.t1, (-0.1, 0.7, 1.45), (0, 5.0, 1.8))
    cam.zoom(S.t0, 26).zoom(S.at('guilders') - 0.1, 30).zoom(S.at('guilders') + 0.2, 44)


def s_canal(T, S):
    """About the cost of a canal house — a crane glides down an Amsterdam canal of gabled houses."""
    W.canal(T, seed=4)
    cam = T.Cam(lens=22, fstop=8, dof=False)
    cam.key(S.t0, (1.0, -8.0, 7.0), (0, 14, 2.5)).key(S.t1, (0.6, -4.0, 3.2), (0, 16, 3.0))


def s_amsterdam(T, S):
    """…in Amsterdam — over a buyer's shoulder: one bulb held up against a whole canal house (SOLD for a bulb)."""
    W.canal(T, seed=4)
    T.prop('salepost', T._cyl(0.04, 1.6, 8, off=(0, 0, 0.8)), (90, 64, 40), loc=(-5.2, 5.4, 0), ol=0.004, tex='wood')
    T.picture('salesign', paint2d.sign('FOR SALE', 900, 520, bg=(244, 236, 214), fg=(150, 40, 30), border=(90, 64, 40), sub='10,000 GUILDERS'), 0.9, 0.52,
              loc=(-5.2, 5.38, 1.55), rot=(0, 0, math.radians(30)))
    b = T.Actor('buyer', DUTCH(0), at=(-4.6, 4.0, 0), face=1)
    b.pose(S.t0, 'raise').hold(S.t0, 'bulb').mood(S.t0, 'smug')
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (-2.0, 1.2, 1.5), (-6.0, 6.0, 3.0)).key(S.t1, (-2.6, 2.0, 1.4), (-6.5, 6.0, 3.2))


def s_february(T, S):
    """Then in February — the tavern at dusk, FEBRUARY on the calendar; benches empty; the camera creeps in."""
    W.tavern(T, seed=5, board=('SEMPER AUGUSTUS', '10,000'), evening=True)
    a = T.Actor('auctioneer', AUCTIONEER, at=(0.6, 4.6, 0), face=-1)
    a.pose(S.t0, 'hold').hold(S.t0, 'bulb').mood(S.t0, 'worried').look(S.t0, 0.3)
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (1.9, -0.2, 1.6), (1.6, 5.6, 1.8)).key(S.t1, (2.0, 0.9, 1.62), (1.7, 5.6, 1.85))
    cam.focus(S.t0, (0.6, 4.6, 1.7))


def s_vanished(T, S):
    """…the buyers vanished — the auctioneer alone, holding the bulb up to nobody; crickets; the lens pulls out."""
    W.tavern(T, seed=5, board=('SEMPER AUGUSTUS', '10,000'), evening=True)
    a = T.Actor('auctioneer', AUCTIONEER, at=(0.0, 4.4, 0), face=-1)
    a.pose(S.t0, 'raise').hold(S.t0, 'bulb').mood(S.t0, 'confused').pose(S.at('vanished'), 'shrug').mood(S.at('vanished'), 'sad')
    K.motes((-2, 2, 1, 5, 0.8, 2.6), n=50, seed=4)
    cam = T.Cam(lens=40, fstop=2.8)
    cam.key(S.t0, (0.0, 0.8, 1.6), (0, 4.4, 1.5)).key(S.t1, (0.0, -1.6, 1.8), (0, 4.4, 1.5))
    cam.zoom(S.t0, 40).zoom(S.t1, 20)


def s_crashed(T, S):
    """Prices crashed in days — smash, dutch: the prices are struck out; contracts rain down; head in hands."""
    W.tavern(T, seed=5, board=('SEMPER AUGUSTUS', '10,000'), crossed=True, evening=True)
    a = T.Actor('auctioneer', AUCTIONEER, at=(0.6, 4.5, 0), face=-1)
    a.pose(S.t0, 'facepalm').mood(S.t0, 'sad').react(S.at('crashed'), 'flinch')
    W.falling(T, S.t0, S.t1 + 0.5, (-1.6, 1.6, 2.0, 5.0), n=24, size=(0.21, 0.29), z0=3.0, z1=0.85, seed=8)
    cam = T.Cam(lens=22, fstop=3.2)
    cam.key(S.t0, (-1.4, 0.4, 2.5), (0.3, 5.0, 1.6), roll=16).key(S.t1, (-1.1, 0.8, 2.3), (0.3, 5.0, 1.5), roll=22)


def s_wilted(T, S):
    """The flower named after a turban — macro: a wilted tulip in a cup on the empty table; focus drifts to it."""
    W.tavern(T, seed=5, board=('SEMPER AUGUSTUS', '10,000'), crossed=True, evening=True)
    T.prop('cup', T._cyl(0.05, 0.1, 16, r2=0.04, off=(0, 0, 0.05)), (220, 214, 200), loc=(0, 2.6, 0.85), ol=0.004)
    W.tulips([(0, 2.6, 0.92)], ((168, 90, 74),), 'wilt', h=(0.26, 0.26), r=0.04, seed=3, droop=1.0)
    for i in range(5):
        T.prop('contract', T._box((0.21, 0.29, 0.002)), (244, 236, 214), loc=(-0.5 + i * 0.26, 2.4 + (i % 2) * 0.2, 0.852), rot=(0, 0, i * 0.4), ol=0.002)
    cam = T.Cam(lens=50, fstop=1.6)
    cam.key(S.t0, (0.55, 1.7, 1.1), (0, 2.6, 1.02)).key(S.t1, (0.4, 1.85, 1.08), (0, 2.6, 1.02))
    cam.focus(S.t0, (0.3, 2.45, 0.86)).focus(S.t0 + 0.6, (0, 2.6, 1.0))


def s_bubble(T, S):
    """…became history's most famous — the drone pulls up and away over the canal city; the lens widens."""
    W.canal(T, seed=4, evening=True)
    cam = T.Cam(lens=32, fstop=8, dof=False)
    cam.key(S.t0, (0.5, 2.0, 2.4), (0, 14, 2.5)).key(S.t1, (0.0, -10, 16), (0, 18, 0))
    cam.zoom(S.t0, 32).zoom(S.t1, 18)


def s_end(T, S):
    """…bubble — back in the palace garden: push in onto the red-and-white tulip and land on frame 1."""
    garden_set(T, S)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (1.6, -0.9, 1.4), (0.1, 1.6, 0.8), lens=24)
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.fstop(1.4)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.2, 'type': 'airy', 'gain': 0.3}]),
    shot(1.3, s_turban, trans='cut', sfx=[{'t': 1.95, 'type': 'hit', 'gain': 0.4}]),
    shot(2.8, s_tulip, trans='whip', sfx=[{'t': 2.85, 'type': 'whoosh', 'gain': 0.3}]),
    shot(5.0, s_gardens, trans='cut', sfx=[{'t': 5.2, 'type': 'sparkle', 'gain': 0.25}]),
    shot(6.95, s_wore, trans='cut'),
    shot(8.85, s_1550, trans='whip', sfx=[{'t': 9.2, 'type': 'shutter', 'gain': 0.3}]),
    shot(10.9, s_sent, trans='cut', sfx=[{'t': 12.25, 'type': 'thud', 'gain': 0.4}]),
    shot(12.1, s_road, trans='whip', sfx=[{'t': 12.2, 'type': 'whoosh', 'gain': 0.3}]),
    shot(13.85, s_europe, trans='whip', sfx=[{'t': 14.2, 'type': 'gasp', 'gain': 0.3}]),
    shot(15.25, s_word, trans='cut', sfx=[{'t': 15.7, 'type': 'pen', 'gain': 0.35}]),
    shot(17.1, s_leiden, trans='dissolve', sfx=[{'t': 17.3, 'type': 'airy', 'gain': 0.25}]),
    shot(18.65, s_planted, trans='cut', sfx=[{'t': 19.3, 'type': 'thud', 'gain': 0.3}]),
    shot(20.7, s_wild, trans='smash', sfx=[{'t': 20.9, 'type': 'cheer', 'gain': 0.45}, {'t': 21.4, 'type': 'crowd', 'gain': 0.35}]),
    shot(22.5, s_1637, trans='whip', sfx=[{'t': 22.8, 'type': 'stamp', 'gain': 0.45}]),
    shot(24.05, s_bulb, trans='cut', sfx=[{'t': 24.1, 'type': 'reverse', 'gain': 0.3}, {'t': 25.0, 'type': 'sparkle', 'gain': 0.35}]),
    shot(25.45, s_guilders, trans='cut', sfx=[{'t': 25.6 + i * 0.16, 'type': 'coins', 'gain': 0.3} for i in range(4)]),
    shot(27.2, s_canal, trans='whip', sfx=[{'t': 27.3, 'type': 'whoosh', 'gain': 0.3}]),
    shot(28.7, s_amsterdam, trans='cut', sfx=[{'t': 29.0, 'type': 'ding', 'gain': 0.35}]),
    shot(30.0, s_february, trans='dissolve', sfx=[{'t': 30.2, 'type': 'tick', 'gain': 0.25}]),
    shot(31.1, s_vanished, trans='cut', sfx=[{'t': 31.3, 'type': 'crickets', 'gain': 0.45}]),
    shot(32.4, s_crashed, trans='smash', sfx=[{'t': 32.75, 'type': 'boom', 'gain': 0.45}, {'t': 33.0, 'type': 'paper', 'gain': 0.35}]),
    shot(34.1, s_wilted, trans='dissolve', sfx=[{'t': 34.3, 'type': 'flop', 'gain': 0.3}]),
    shot(35.9, s_bubble, trans='cut', sfx=[{'t': 36.0, 'type': 'riser', 'gain': 0.35}]),
    shot(37.75, s_end, trans='dissolve', sfx=[{'t': 37.9, 'type': 'pop', 'gain': 0.35}]),
]
