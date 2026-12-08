"""Nintendo Is 137 Years Old — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips
camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~1.8 s; macro,
worm's-eye, bird's-eye, dutch, over-the-shoulder, a drone over 1889 Kyoto and a pull-back from the little shop to a
tower; punch-in zooms and a dolly zoom on the toy box; all text lives on signs, boards and boxes; the last shot lands
on the first frame (loop): "…has a beginning." → "Nintendo is 137 years old…"

Same voice-over and word timings as ../nintendo-vox and ../nintendo-toon. Facts (as checked there): Fusajiro Yamauchi
founded Nintendo in Kyoto in 1889 making hanafuda playing cards; Hiroshi Yamauchi became president in 1949; in the
1960s Nintendo tried a taxi company and instant rice; Gunpei Yokoi's extending arm became the Ultra Hand (1966),
selling over a million; Yokoi later led the team behind the Game Boy (1989) (Nintendo company history; BBC).
The handheld on screen is a generic grey one, not a copy of the product's design.
"""
import math

import paint2d
import scene3d as W
import sets3d as K
from render import shot

META = dict(
    title='Nintendo Is 137 Years Old', slug='nintendo-25d',
    duration=53.6, voice='../nintendo-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 108, 'root': 'D', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 7.3, 'mood': 'groove'}, {'from': 7.3, 'to': 19.2, 'mood': 'drive'},
                        {'from': 19.2, 'to': 28.8, 'mood': 'sad'}, {'from': 28.8, 'to': 39.4, 'mood': 'drive'},
                        {'from': 39.4, 'to': 51.3, 'mood': 'triumph'}, {'from': 51.3, 'to': 53.6, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
FUSAJIRO = dict(outfit='robe', coat='#2a3a5a', pattern='dots', patternColor='#e8c34a', hair='short', hairColor='#1b1612', mustache='thick', skin='light', belt='#c4371f')
HIROSHI = dict(outfit='suit', coat='#26221e', shirt='#f4efe4', tie='#d8382a', hair='side', hairColor='#1b1612', glasses='square', skin='light')
YOKOI = dict(outfit='labcoat', shirt='#3f8fd8', hair='short', hairColor='#1b1612', glasses='round', skin='light')


def WORKER(i=0):
    return dict(outfit='tee', coat=['#3f8fd8', '#d8382a', '#4caa5a', '#e8a33a'][i % 4], hat=['cap', 'hardhat', 'beanie', None][i % 4], hair='short',
                hairColor='#1b1612', belt='#5a3a1a', skin='light')


def KID(i=0):
    return dict(outfit='tee', coat=['#f2c230', '#3f8fd8', '#e05a8a', '#4caa5a'][i % 4], hair=['spiky', 'ponytail', 'short', 'bun'][i % 4],
                hairColor=['#1b1612', '#3a2a1a', '#2a1c14', '#1b1612'][i % 4], skin=['light', 'tan', 'white', 'brown'][i % 4])


def KYOTO(i=0):
    return [dict(outfit='robe', coat='#8a3a3a', hair='bun', hairColor='#1b1612', skin='light'), dict(outfit='robe', coat='#3a5a3a', hat='conical', hatColor='#c9a24a', skin='light'),
            dict(outfit='robe', coat='#3a3a6a', hair='short', hairColor='#1b1612', skin='light')][i % 3]


SAKURA = (255, 176, 206)
CAKE = (0.0, 2.3, 0.35)   # the cake on Fusajiro's low table


# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.45, 1.55, 0.68), (0.0, 2.3, 0.62), 32


def shop_set(T, S, evening=False):
    W.card_shop(T, seed=3, evening=evening)


def cake_set(T, S, t_blow=None):
    shop_set(T, S)
    W.cake(T, CAKE, '137', t_blow=t_blow)


# ---- shots ----
def s_hook(T, S):
    """Nintendo is… — macro: a birthday cake on the card maker's low table, candles lit; the camera glides round it."""
    cake_set(T, S)
    cam = T.Cam(lens=LOOP_LENS, fstop=1.8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.6, 1.75, 0.66), (0.0, 2.3, 0.64))


def s_137(T, S):
    """…137 years — punch in on the topper: 137."""
    cake_set(T, S)
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (0.25, 1.65, 0.78), (0.0, 2.3, 0.75)).key(S.t1, (0.2, 1.75, 0.78), (0.0, 2.3, 0.75))
    cam.zoom(S.t0, 40).zoom(S.at('137') + 0.05, 44).zoom(S.at('137') + 0.3, 75)


def s_old(T, S):
    """…old — Fusajiro blows out the candles; confetti; the crane rises over the table."""
    cake_set(T, S, t_blow=S.at('old') - 0.1)
    f = T.Actor('fusajiro', FUSAJIRO, at=(0.0, 3.1, 0), face=-1, h=2.0)
    f.pose(S.t0, 'hips').mood(S.t0, 'happy').pose(S.at('old') - 0.2, 'present').mood(S.at('old'), 'laugh').react(S.at('old'), 'jump')
    W.falling(T, S.t0 + 0.4, S.t1 + 0.6, (-1.2, 1.2, 1.6, 3.2), n=36, size=(0.03, 0.05), z0=2.6, z1=0.0, seed=4,
              colors=((216, 56, 42), (255, 212, 59), (63, 143, 216), (255, 176, 206)), name='confetti', spin=8)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.8, 0.4, 0.9), (0.0, 2.6, 1.0)).key(S.t1, (0.6, 0.2, 2.2), (0.0, 2.6, 0.8))


def s_cards(T, S):
    """…and it started with playing cards — bird's-eye glide over the table: dozens of flower cards."""
    shop_set(T, S)
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (-0.7, 2.2, 1.6), (-0.4, 2.4, 0.35), roll=12).key(S.t1, (0.6, 2.2, 1.45), (0.4, 2.4, 0.35), roll=-8)


def s_deal(T, S):
    """(cards) — a hand of flower cards fans out toward the lens; cards flutter down around Fusajiro."""
    shop_set(T, S)
    f = T.Actor('fusajiro', FUSAJIRO, at=(0.3, 3.1, 0), face=-1, h=2.0)
    f.pose(S.t0, 'present').hold(S.t0, 'cards').mood(S.t0, 'smug').react(S.at('cards') if S.at('cards') else S.t0 + 0.3, 'nod')
    W.falling(T, S.t0, S.t1 + 0.5, (-0.9, 1.4, 2.4, 3.6), n=14, size=(0.056, 0.087), z0=2.6, z1=0.36, seed=6,
              colors=((246, 239, 220), (216, 56, 42), (27, 22, 18)), spin=5)
    cam = T.Cam(lens=28, fstop=2.0)
    cam.key(S.t0, (-0.2, 1.4, 1.1), (0.3, 3.1, 1.5)).key(S.t1, (0.0, 1.8, 1.15), (0.3, 3.1, 1.55))


def s_kyoto(T, S):
    """Kyoto, Japan — a drone over an 1889 street of wooden townhouses, lanterns and blossom; a pagoda beyond."""
    W.kyoto_street(T, seed=4)
    for i, (x, y) in enumerate(((-0.6, 6.0), (0.7, 9.0), (-0.3, 13.0))):
        a = T.Actor(f'walker{i}', KYOTO(i), at=(x, y, 0), h=2.0)
        a.walk(S.t0, S.t1 + 0.3, [(x, y), (x, y + (1.5 if i % 2 == 0 else -1.5))])
    cam = T.Cam(lens=22, fstop=8, dof=False)
    cam.key(S.t0, (1.5, -6.0, 9.0), (0, 14, 1.5)).key(S.t1, (0.5, -2.0, 5.0), (0, 14, 2.0))


def s_fusajiro(T, S):
    """Fusajiro Yamauchi — push in: Fusajiro in front of his little shop under the NINTENDO board."""
    W.kyoto_street(T, seed=4)
    f = T.Actor('fusajiro', FUSAJIRO, at=(-2.4, 5.2, 0), face=1, h=2.0)
    f.pose(S.t0, 'hips').mood(S.t0, 'smug').react(S.at('Fusajiro') + 0.2, 'nod')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.9, 2.4, 1.3), (-2.6, 5.5, 1.9)).key(S.t1, (0.4, 3.2, 1.3), (-2.6, 5.5, 1.95))


def s_opens(T, S):
    """…opens a small shop — worm's-eye at the door: he sweeps the CARDS curtain aside; the lanterns glow."""
    W.kyoto_street(T, seed=4)
    f = T.Actor('fusajiro', FUSAJIRO, at=(-2.6, 4.4, 0), face=1, h=2.0)
    f.pose(S.t0, 'halt').mood(S.t0, 'happy').pose(S.at('shop'), 'present').mood(S.at('shop'), 'laugh')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (-1.0, 2.6, 0.3), (-2.9, 4.6, 2.2), roll=-6).key(S.t1, (-0.9, 2.9, 0.32), (-2.9, 4.6, 2.3), roll=-2)


def s_making(T, S):
    """…making Japanese playing cards — over Fusajiro's shoulder: brush, paint pots, a fresh crane-and-sun card."""
    shop_set(T, S)
    f = T.Actor('fusajiro', FUSAJIRO, at=(0.0, 3.05, 0), face=-1, h=2.0)
    f.pose(S.t0, 'write').mood(S.t0, 'determined').react(S.at('cards'), 'nod')
    T.picture('freshcard', W.hanafuda_img(0), 0.12, 0.186, loc=(0.15, 2.05, 0.36), rot=(math.radians(-90), 0, 0.2), thick=0.002)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.45, 1.3, 0.62), (0.1, 2.3, 0.6)).key(S.t1, (0.2, 1.4, 0.66), (0.0, 2.5, 0.8))
    cam.focus(S.t0, (0.15, 2.05, 0.37)).focus(S.t0 + 0.9, (0.0, 3.0, 1.4))


def s_decades(T, S):
    """Decades later, a new boss — 1949: the same shop sign over an office door; young Hiroshi strides in; crane."""
    W.office(T, calendar=('MAY', '1949'), sign='NINTENDO', seed=6)
    h = T.Actor('hiroshi', HIROSHI, at=(-2.6, 0.8, 0), h=2.1)
    h.walk(S.t0, S.t1, [(-2.6, 0.6), (-0.6, 2.4)])
    h.mood(S.t0, 'determined')
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (2.4, -1.8, 3.0), (-0.8, 3.0, 1.4)).key(S.t1, (1.8, -1.0, 1.8), (-0.6, 3.0, 1.5))


def s_hiroshi(T, S):
    """Hiroshi Yamauchi — push in across the desk to Hiroshi behind his name plate."""
    W.office(T, calendar=('MAY', '1949'), sign='NINTENDO', seed=6)
    h = T.Actor('hiroshi', HIROSHI, at=(0.0, 2.4, 0), face=-1, h=2.1)
    h.pose(S.t0, 'fold').mood(S.t0, 'smug').react(S.at('Yamauchi'), 'nod')
    T.prop('nameblock', T._box((0.5, 0.08, 0.1), off=(0, 0, 0.05)), (60, 40, 28), loc=(0, 1.3, 1.05), ol=0.003, tex='wood')
    T.picture('nameplate', paint2d.sign('H. YAMAUCHI', 900, 200, bg=(200, 170, 80), fg=(30, 24, 18), border=(140, 110, 50)), 0.46, 0.1, loc=(0, 1.255, 1.1), thick=0.002)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.3, -0.6, 1.35), (0, 2.0, 1.5)).key(S.t1, (0.2, 0.2, 1.3), (0, 2.0, 1.55))
    cam.focus(S.t0, (0, 1.26, 1.1)).focus(S.t0 + 0.6, (0, 2.4, 1.7))


def s_more(T, S):
    """…wants more than cards — dutch: Hiroshi slaps a board of new ideas: TAXI? RICE? HOTEL?"""
    W.office(T, calendar=('APRIL', '1960'), sign='NINTENDO', seed=6)
    W.chalkboard((1.1, 6.82, 1.7), ('TAXI?  RICE?', 'HOTEL?  TOYS?'), w=2.0, h=1.2, name='ideas')
    h = T.Actor('hiroshi', HIROSHI, at=(0.0, 5.4, 0), face=1, h=2.1)
    h.pose(S.t0, 'point').mood(S.t0, 'determined').react(S.at('more'), 'fist').pose(S.at('cards'), 'pointUp')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-1.4, 2.2, 1.4), (0.8, 6.4, 1.7), roll=-14).key(S.t1, (-1.0, 2.8, 1.4), (0.8, 6.4, 1.7), roll=-18)


def s_taxi(T, S):
    """Nintendo tries a taxi company — a drone tracks a yellow taxi down a 1960s street; another passes the other way."""
    W.day(T, seed=8)
    W.street(T, signs=('TAXI', 'NOODLES', 'CAMERAS', 'TEA', 'BANK', 'RADIO', 'CINEMA', 'BOOKS'), seed=8, length=80, cars=False)
    c1 = W.taxi((-1.4, -6, 0), sign='TAXI')
    T.key(c1, 'location', S.t0, (-1.4, 18, 0), 'LINEAR')
    T.key(c1, 'location', S.t1, (-1.4, 4, 0), 'LINEAR')
    c2 = W.taxi((1.4, 0, 0), yaw=math.pi, sign='TAXI')
    T.key(c2, 'location', S.t0, (1.4, -2, 0), 'LINEAR')
    T.key(c2, 'location', S.t1, (1.4, 16, 0), 'LINEAR')
    cam = T.Cam(lens=24, fstop=5.6, dof=False)
    cam.key(S.t0, (-4.0, -4.0, 5.0), (-1.4, 12, 0.6)).key(S.t1, (-3.6, -8.0, 3.6), (-1.4, 2, 0.8))


def s_rice(T, S):
    """Instant rice — macro: a steaming bowl in front of a stack of INSTANT RICE packets; snap zoom."""
    W.office(T, calendar=('APRIL', '1960'), sign='NINTENDO', seed=6)
    W.rice_bowl((0.0, 1.5, 1.05))
    for i in range(3):
        for j in range(2):
            T.prop('ricebox', T._box((0.2, 0.08, 0.28), off=(0, 0, 0.14)), (250, 250, 240), loc=(-0.45 + i * 0.22, 1.85 + j * 0.1, 1.05), ol=0.003)
            T.picture('riceface', paint2d.sign('INSTANT RICE', 500, 700, bg=(216, 56, 42), fg=(255, 255, 255), border=(255, 212, 59)), 0.19, 0.27,
                      loc=(-0.45 + i * 0.22, 1.808 + j * 0.1, 1.19), thick=0.002)
    cam = T.Cam(lens=32, fstop=2.0)
    cam.key(S.t0, (0.35, 0.8, 1.3), (-0.1, 1.6, 1.15)).key(S.t1, (0.3, 0.9, 1.28), (-0.1, 1.6, 1.15))
    cam.zoom(S.t0, 32).zoom(S.at('Instant') + 0.05, 34).zoom(S.at('Instant') + 0.25, 55)


def s_none(T, S):
    """None of it lasts — smash: the taxi sputters smoke at the kerb, the rice packets topple; Hiroshi facepalms."""
    W.day(T, seed=8)
    W.street(T, signs=('TAXI', 'NOODLES', 'CAMERAS', 'TEA', 'BANK', 'RADIO', 'CINEMA', 'BOOKS'), seed=8, length=80, cars=False)
    W.taxi((-1.6, 5.0, 0), sign='TAXI')
    K.smoke_puffs((-1.6, 3.0, 1.0), n=6, period=1.2, size=0.6, rise=2.0, seed=3)
    h = T.Actor('hiroshi', HIROSHI, at=(-3.8, 4.0, 0), face=1, h=2.1)
    h.pose(S.t0, 'facepalm').mood(S.t0, 'sad').react(S.at('lasts'), 'flinch')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (-1.2, 0.6, 1.4), (-2.6, 4.6, 1.3), roll=14).key(S.t1, (-1.0, 1.0, 1.35), (-2.6, 4.6, 1.3), roll=20)


def s_1960s(T, S):
    """By the mid-1960s — the office calendar: 1965; the lens creeps in."""
    W.office(T, calendar=('MARCH', '1965'), sign='NINTENDO', seed=6)
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (1.6, 4.0, 2.0), (2.2, 6.84, 2.1)).key(S.t1, (1.9, 5.0, 2.08), (2.2, 6.84, 2.1))


def s_broke(T, S):
    """…close to going broke — a sales chart that dives; Hiroshi alone, an empty open safe; the lens pulls out."""
    W.office(T, calendar=('MARCH', '1965'), sign='NINTENDO', seed=6)
    W.chalkboard((1.1, 6.82, 1.7), ('SALES', 'DOWN  DOWN'), w=2.0, h=1.2, name='chart', crossed=True)
    T.prop('safe', T._box((0.7, 0.6, 0.9), off=(0, 0, 0.45), bevel=0.03), (60, 70, 74), loc=(-1.6, 4.6, 0), ol=0.01, rough=0.4)
    T.prop('safedoor', T._box((0.62, 0.05, 0.8), off=(0.31, 0, 0.45)), (70, 80, 84), loc=(-1.91, 4.28, 0), rot=(0, 0, -1.6), ol=0.008, rough=0.4)
    T.prop('safedark', T._box((0.6, 0.02, 0.78)), (20, 20, 22), loc=(-1.6, 4.29, 0.45), ol=0.0)
    h = T.Actor('hiroshi', HIROSHI, at=(-0.2, 4.0, 0), face=-1, h=2.1)
    h.pose(S.t0, 'shrug').mood(S.t0, 'worried').pose(S.at('broke'), 'cower').mood(S.at('broke'), 'scared')
    K.motes((-2, 2, 2, 6, 0.5, 2.6), n=40, seed=5)
    cam = T.Cam(lens=40, fstop=2.8)
    cam.key(S.t0, (-0.2, 1.4, 1.6), (-0.4, 4.6, 1.5)).key(S.t1, (-0.2, -1.8, 1.9), (-0.4, 4.6, 1.4))
    cam.zoom(S.t0, 40).zoom(S.t1, 20)


def s_factory(T, S):
    """Then the boss visits a card factory — a crane glides down the line: printed flower cards ride the conveyor."""
    W.factory(T, seed=4)
    for i, (x, y) in enumerate(((-1.4, 2.0), (1.4, 4.5), (-1.4, 8.0), (1.4, 11.0))):
        w = T.Actor(f'worker{i}', WORKER(i), at=(x, y, 0), face=1 if x < 0 else -1, h=2.0)
        w.pose(S.t0, 'write').mood(S.t0, 'neutral')
    h = T.Actor('hiroshi', HIROSHI, at=(0.0, -1.6, 0), h=2.1)
    h.walk(S.t0, S.t1 + 0.3, [(1.0, -1.8), (1.0, 0.6)])
    cam = T.Cam(lens=20, fstop=5.6, dof=False)
    cam.key(S.t0, (2.6, -3.0, 4.2), (0, 8.0, 1.0)).key(S.t1, (2.0, -2.4, 2.4), (0, 8.0, 1.2))


def s_spots(T, S):
    """…and spots a young engineer — over Hiroshi's shoulder: a man in a lab coat at a bench, tinkering."""
    W.factory(T, seed=4)
    T.prop('ybench', T._box((1.4, 0.7, 0.9), off=(0, 0, 0.45)), (150, 104, 60), loc=(2.2, 6.6, 0), ol=0.01, tex='wood')
    y = T.Actor('yokoi', YOKOI, at=(2.2, 7.3, 0), face=-1, h=2.05)
    y.pose(S.t0, 'write').mood(S.t0, 'happy')
    eye, at = (0.4, 3.4, 1.75), (2.2, 7.1, 1.4)
    W.ots(T, 'hiroback', HIROSHI, eye, at, side=-1, dist=1.4, off=0.6, h=2.0)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, eye, at).key(S.t1, (0.6, 3.8, 1.72), at)


def s_yokoi(T, S):
    """Gunpei Yokoi — push in: Yokoi looks up from the bench, a GUNPEI YOKOI badge on his coat."""
    W.factory(T, seed=4)
    T.prop('ybench', T._box((1.4, 0.7, 0.9), off=(0, 0, 0.45)), (150, 104, 60), loc=(0.0, 6.6, 0), ol=0.01, tex='wood')
    y = T.Actor('yokoi', YOKOI, at=(0.0, 7.3, 0), face=-1, h=2.05)
    y.pose(S.t0, 'write').mood(S.t0, 'happy').pose(S.at('Gunpei') + 0.2, 'wave').mood(S.at('Gunpei') + 0.2, 'laugh')
    T.picture('badge', paint2d.sign('GUNPEI YOKOI', 900, 260, bg=(30, 50, 90), fg=(255, 230, 150), border=(255, 212, 59)), 1.2, 0.34,
              loc=(0.0, 7.0, 2.35), thick=0.01)
    cam = T.Cam(lens=28, fstop=2.2)
    cam.key(S.t0, (0.4, 4.0, 1.3), (0, 7.2, 1.6)).key(S.t1, (0.25, 4.9, 1.35), (0, 7.2, 1.7))


def s_arm(T, S):
    """…playing with an arm he built for fun — macro: the lattice arm shoots out and snaps up a ball off the bench."""
    W.factory(T, seed=4)
    T.prop('ybench', T._box((1.4, 0.7, 0.9), off=(0, 0, 0.45)), (150, 104, 60), loc=(0.0, 6.6, 0), ol=0.01, tex='wood')
    t = S.at('arm')
    W.ultra_hand(T, (-0.5, 6.6, 1.05), t0=t - 0.1, t1=t + 0.35, n=6, link=0.13)
    ball = T.prop('ball', T._sphere(0.035), (255, 212, 59), loc=(0.48, 6.6, 0.935), ol=0.003)
    T.key(ball, 'location', t + 0.35, (0.48, 6.6, 0.935))
    T.key(ball, 'location', t + 0.9, (0.48, 6.6, 1.1))
    cam = T.Cam(lens=36, fstop=2.0)
    cam.key(S.t0, (-0.3, 5.6, 1.15), (0.1, 6.6, 1.0)).key(S.t1, (0.4, 5.65, 1.12), (0.3, 6.6, 1.0))


def s_tells(T, S):
    """He tells him — a two-shot across the bench: Hiroshi leans in and points at the arm."""
    W.factory(T, seed=4)
    T.prop('ybench', T._box((1.4, 0.7, 0.9), off=(0, 0, 0.45)), (150, 104, 60), loc=(0.0, 6.6, 0), ol=0.01, tex='wood')
    W.ultra_hand(T, (-0.4, 6.6, 0.95), n=5, link=0.13)
    y = T.Actor('yokoi', YOKOI, at=(0.55, 7.2, 0), face=-1, h=2.05)
    h = T.Actor('hiroshi', HIROSHI, at=(-0.75, 7.1, 0), face=1, h=2.1)
    h.pose(S.t0, 'point').mood(S.t0, 'determined')
    y.pose(S.t0, 'hold').mood(S.t0, 'surprised')
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (-0.1, 4.6, 1.5), (-0.1, 7.1, 1.55)).key(S.t1, (0.1, 4.9, 1.5), (-0.1, 7.1, 1.6))


def s_toy(T, S):
    """…turn it into a toy — snap zoom on Hiroshi; an idea bulb pops on between them."""
    W.factory(T, seed=4)
    h = T.Actor('hiroshi', HIROSHI, at=(0.0, 7.1, 0), face=-1, h=2.1)
    h.pose(S.t0, 'point').mood(S.t0, 'determined').pose(S.at('toy'), 'pointUp').mood(S.at('toy'), 'smug').react(S.at('toy'), 'nod')
    W.idea_bulb(T, S.at('toy') - 0.1, (0.0, 7.1, 2.65), energy=50)
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (0.15, 4.4, 1.55), (0, 7.1, 1.8)).key(S.t1, (0.1, 4.6, 1.55), (0, 7.1, 1.9))
    cam.zoom(S.t0, 26).zoom(S.at('toy') - 0.08, 28).zoom(S.at('toy') + 0.15, 46)


def s_ultra(T, S):
    """The Ultra Hand — dolly zoom on a shelf of red-and-blue ULTRA HAND boxes."""
    W.toy_store(T, seed=3, name='ULTRA HAND', banner='ULTRA HAND  1966', color=(216, 56, 42), fg=(255, 255, 255), art='arm', side='TOYS')
    tgt = (0.0, 5.52, 1.2)
    cam = T.Cam(lens=24, fstop=2.0)
    cam.key(S.t0, (0.0, 4.4, 1.25), tgt, lens=24)
    cam.vertigo(S.t0 + 0.05, S.t1, (0.0, 4.4, 1.25), tgt, 24, 70)


def s_million(T, S):
    """…sells over a million — a crane into the toy store: kids grab boxes; a 1,000,000 banner; coins at the till."""
    W.toy_store(T, seed=3, name='ULTRA HAND', banner='1,000,000 SOLD', color=(216, 56, 42), fg=(255, 255, 255), art='arm', side='TOYS')
    for i, (x, y) in enumerate(((-1.4, 2.4), (-0.2, 3.4), (1.0, 2.2), (0.4, 1.0))):
        k = T.Actor(f'kid{i}', KID(i), at=(x, y, 0), face=1 if i % 2 == 0 else -1, h=1.55)
        k.pose(S.t0, 'hold' if i % 2 else 'cheer').hold(S.t0, 'arm' if i % 2 else None).mood(S.t0, 'laugh').react(S.at('million') + i * 0.1, 'jump')
    K.coins(S.t0 + 0.1, S.t1 + 0.3, (2.6, 0.4, 1.12), every=0.08)
    cam = T.Cam(lens=20, fstop=4, dof=False)
    cam.key(S.t0, (-1.8, -2.6, 3.0), (0, 3.6, 1.4)).key(S.t1, (-1.2, -1.6, 1.6), (0, 3.6, 1.5))


def s_engineer(T, S):
    """And that engineer? — worm's-eye: Yokoi turns to the lens and raises an eyebrow."""
    W.factory(T, seed=4)
    y = T.Actor('yokoi', YOKOI, at=(1.6, 3.6, 0), face=-1, h=2.05)
    y.pose(S.t0, 'hips').mood(S.t0, 'smug').react(S.at('engineer'), 'nod')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (2.0, 1.4, 0.35), (1.6, 3.6, 1.9)).key(S.t1, (1.85, 1.6, 0.38), (1.6, 3.6, 2.0))


def s_team(T, S):
    """He later led the team — an arc round a 1980s lab bench: engineers in lab coats huddle over prototypes."""
    W.lab(T, seed=6, year='1988', door='R&D 1')
    y = T.Actor('yokoi', YOKOI, at=(0.0, 3.9, 0), face=-1, h=2.05)
    y.pose(S.t0, 'point').mood(S.t0, 'determined')
    for i, x in enumerate((-1.3, 1.2)):
        e = T.Actor(f'eng{i}', dict(YOKOI, shirt=['#d8382a', '#4caa5a'][i], glasses=None, hair=['side', 'short'][i]), at=(x, 3.9, 0), face=1 if x < 0 else -1, h=2.0)
        e.pose(S.t0, 'write').mood(S.t0, 'think')
    for i, x in enumerate((-0.6, 0.0, 0.6)):
        W.handheld3d((x, 2.9, 1.03), s=1.4, tilt=math.radians(-70), screen_on=i == 1)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (-1.8, 0.6, 1.6), (0, 3.4, 1.3)).key(S.t1, (1.8, 0.6, 1.6), (0, 3.4, 1.3))


def s_gameboy(T, S):
    """…behind the Game Boy — macro: a grey handheld rises off the bench, its screen lights up; punch in."""
    W.lab(T, seed=6, year='1989', door='R&D 1')
    hh = W.handheld3d((0.0, 2.85, 1.0), s=2.0, tilt=math.radians(-10))
    T.key(hh, 'location', S.t0, (0.0, 2.85, 1.0))
    T.key(hh, 'location', S.t1, (0.0, 2.85, 1.16))
    T.key(hh, 'rotation_euler', S.t0, (math.radians(-10), 0, -0.25))
    T.key(hh, 'rotation_euler', S.t1, (math.radians(-6), 0, 0.15))
    T.lamp((0.2, 2.5, 1.4), 30, (255, 240, 220), 0.3)
    cam = T.Cam(lens=40, fstop=1.8)
    cam.key(S.t0, (0.15, 2.25, 1.15), (0.0, 2.85, 1.1)).key(S.t1, (0.1, 2.35, 1.2), (0.0, 2.85, 1.17))
    cam.zoom(S.t0, 40).zoom(S.at('Game') - 0.05, 42).zoom(S.at('Game') + 0.2, 60)


def s_shop(T, S):
    """…a card shop — back on the Kyoto street at dusk: the little NINTENDO shop, lanterns lit; crane up."""
    W.kyoto_street(T, seed=4, evening=True, year=None)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.6, 1.6, 1.2), (-3.0, 5.0, 2.2)).key(S.t1, (0.4, 0.6, 3.4), (-3.0, 5.0, 2.0))


def s_giant(T, S):
    """…that became a gaming giant — the drone pulls back and up: a white tower rises behind the tiny street."""
    W.kyoto_street(T, seed=4, evening=True, year=None, length=30)
    W.tower((0, 70, 0), w=18, d=14, h=46)
    cam = T.Cam(lens=30, fstop=8, dof=False)
    cam.key(S.t0, (0.0, -2.0, 3.0), (0, 30, 6.0)).key(S.t1, (0.0, -24.0, 16.0), (0, 60, 18.0))
    cam.zoom(S.t0, 30).zoom(S.t1, 22)


def s_end(T, S):
    """Every legend has a beginning — back to the cake in the card shop; land on frame 1."""
    cake_set(T, S)
    cam = T.Cam(lens=18, fstop=2.8)
    cam.key(S.t0, (1.6, 0.2, 1.4), (0.0, 2.4, 0.6), lens=18)
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.fstop(1.8)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.15, 'type': 'sparkle', 'gain': 0.3}]),
    shot(0.84, s_137, trans='cut', sfx=[{'t': 0.95, 'type': 'hit', 'gain': 0.45}]),
    shot(2.44, s_old, trans='whip', sfx=[{'t': 2.75, 'type': 'gust', 'gain': 0.35}, {'t': 2.95, 'type': 'cheer', 'gain': 0.4}]),
    shot(3.96, s_cards, trans='cut', sfx=[{'t': 4.1, 'type': 'swish', 'gain': 0.3}]),
    shot(5.6, s_deal, trans='cut', sfx=[{'t': 5.8, 'type': 'paper', 'gain': 0.35}]),
    shot(7.32, s_kyoto, trans='whip', sfx=[{'t': 7.35, 'type': 'whoosh', 'gain': 0.3}, {'t': 7.6, 'type': 'birds', 'gain': 0.25}]),
    shot(8.94, s_fusajiro, trans='cut', sfx=[{'t': 9.1, 'type': 'gong', 'gain': 0.3}]),
    shot(9.98, s_opens, trans='cut', sfx=[{'t': 11.0, 'type': 'cloth', 'gain': 0.35}]),
    shot(11.44, s_making, trans='cut', sfx=[{'t': 12.3, 'type': 'pen', 'gain': 0.35}]),
    shot(14.02, s_decades, trans='dissolve', sfx=[{'t': 14.2, 'type': 'tick', 'gain': 0.3}, {'t': 14.6, 'type': 'footsteps', 'gain': 0.3}]),
    shot(15.88, s_hiroshi, trans='cut', sfx=[{'t': 16.3, 'type': 'hit', 'gain': 0.3}]),
    shot(17.2, s_more, trans='whip', sfx=[{'t': 17.45, 'type': 'slam', 'gain': 0.4}]),
    shot(19.24, s_taxi, trans='whip', sfx=[{'t': 19.3, 'type': 'honk', 'gain': 0.35}]),
    shot(21.6, s_rice, trans='cut', sfx=[{'t': 21.75, 'type': 'ding', 'gain': 0.35}]),
    shot(22.96, s_none, trans='smash', sfx=[{'t': 23.0, 'type': 'crack', 'gain': 0.4}, {'t': 23.4, 'type': 'flop', 'gain': 0.35}]),
    shot(24.48, s_1960s, trans='cut', sfx=[{'t': 24.6, 'type': 'tick', 'gain': 0.3}]),
    shot(25.82, s_broke, trans='cut', sfx=[{'t': 26.0, 'type': 'subdrop', 'gain': 0.4}, {'t': 27.6, 'type': 'crickets', 'gain': 0.4}]),
    shot(28.78, s_factory, trans='whip', sfx=[{'t': 28.85, 'type': 'whoosh', 'gain': 0.3}, {'t': 29.2, 'type': 'clank', 'gain': 0.25}]),
    shot(30.62, s_spots, trans='cut', sfx=[{'t': 31.2, 'type': 'scratch', 'gain': 0.3}]),
    shot(32.9, s_yokoi, trans='cut', sfx=[{'t': 33.1, 'type': 'pop', 'gain': 0.35}]),
    shot(34.28, s_arm, trans='cut', sfx=[{'t': 34.85, 'type': 'zip', 'gain': 0.45}, {'t': 35.3, 'type': 'click', 'gain': 0.35}]),
    shot(36.45, s_tells, trans='whip', sfx=[{'t': 36.5, 'type': 'whoosh', 'gain': 0.25}]),
    shot(37.72, s_toy, trans='cut', sfx=[{'t': 38.25, 'type': 'ding', 'gain': 0.4}]),
    shot(39.44, s_ultra, trans='smash', sfx=[{'t': 39.5, 'type': 'reverse', 'gain': 0.3}, {'t': 40.2, 'type': 'hit', 'gain': 0.4}]),
    shot(40.7, s_million, trans='cut', sfx=[{'t': 41.3, 'type': 'cheer', 'gain': 0.45}, {'t': 41.4, 'type': 'coins', 'gain': 0.3}]),
    shot(42.46, s_engineer, trans='whip', sfx=[{'t': 42.5, 'type': 'whoosh', 'gain': 0.25}, {'t': 42.8, 'type': 'boing', 'gain': 0.3}]),
    shot(43.86, s_team, trans='cut', sfx=[{'t': 44.2, 'type': 'typewriter', 'gain': 0.25}]),
    shot(45.4, s_gameboy, trans='cut', sfx=[{'t': 45.75, 'type': 'shimmer', 'gain': 0.4}]),
    shot(47.04, s_shop, trans='dissolve', sfx=[{'t': 47.2, 'type': 'airy', 'gain': 0.25}]),
    shot(48.38, s_giant, trans='cut', sfx=[{'t': 48.5, 'type': 'riser', 'gain': 0.4}, {'t': 49.7, 'type': 'braam', 'gain': 0.4}]),
    shot(51.32, s_end, trans='dissolve', sfx=[{'t': 51.5, 'type': 'pop', 'gain': 0.3}]),
]
