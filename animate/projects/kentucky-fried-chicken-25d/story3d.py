"""Broke at 65: How KFC Started — 2.5D: the channel's own 2D stickmen (styles/toon/character.mjs)
standing in real-3D Blender sets, filmed the way the big stickman-explainer shorts are filmed.

From the frame-level study (content/research/ricks-clips-study.md): every shot moves, smoothly;
2–3 s a shot; low and wide lenses close to the faces, a foreground figure filling half the frame;
worm's-eye, bird's-eye, dutch angles, macro inserts; whip pans and the odd dissolve for a time
jump; real sunlight and shadows; small 1–2 word captions and no other overlays — all text lives
on signs, papers and the check. Same voice-over and word timings as the earlier versions.
"""
import math

import paint2d
import sets3d as K
from render import shot

META = dict(
    title='Broke at 65: How KFC Started', slug='kentucky-fried-chicken-25d',
    duration=57.4, voice='../kentucky-fried-chicken-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 116, 'root': 'G', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 7.6, 'mood': 'sad'}, {'from': 7.6, 'to': 16.2, 'mood': 'groove'},
                        {'from': 16.2, 'to': 27.75, 'mood': 'tense'}, {'from': 27.75, 'to': 38.7, 'mood': 'drive'},
                        {'from': 38.7, 'to': 54.6, 'mood': 'triumph'}, {'from': 54.6, 'to': 57.4, 'mood': 'sad'}]},
    samples=10,
)

# ---- the cast: the same people as the 2D version (character.mjs options) ----
SANDERS = dict(outfit='suit', coat='#f4f4f0', shirt='#f4f4f0', tie='#1b1612', hair='side', hairColor='#eeeae0', glasses='square',
               mustache='thick', beard='short', beardColor='#eeeae0')
YOUNG = dict(outfit='apron', coat='#f4f4f0', shirt='#4a8ad8', hair='side', hairColor='#5a4a3a', mustache='thick')
OWNER = dict(outfit='apron', coat='#f4f4f0', shirt='#f4f4f0', hat='chef', hairColor='#2a1c14')
TRAVELER = dict(outfit='vest', coat='#8a5a2a', shirt='#e8dcc0', hat='cowboy', mustache='thick', belt='#3a2a1a')
TRAVELER2 = dict(outfit='dress', coat='#3f8fd8', hair='bun', hairColor='#7a3a1a')
BUYER = dict(outfit='suit', coat='#26221e', shirt='#f4efe4', tie='#c4371f', hat='bowler', mustache='handlebar', hairColor='#3a2a1a')
EXEC1 = dict(outfit='suit', coat='#2e3a5a', shirt='#f4efe4', tie='#c4371f', hair='side', hairColor='#2a1c14')
EXEC2 = dict(outfit='suit', coat='#5a3a2a', shirt='#f4efe4', tie='#e8c34a', hair='bald', mustache='thick', hairColor='#5a3a22')
RETIREE1 = dict(outfit='tee', coat='#8a9a6a', hair='side', hairColor='#cfcfcf', mustache='thick', beardColor='#cfcfcf')
RETIREE2 = dict(outfit='vest', coat='#6a4a3a', shirt='#e8dcc0', hat='cowboy', hatColor='#c8b48a', beard='short', beardColor='#d8d8d8')
CROWD = [dict(outfit='tee', coat='#3f8fd8', hat='cap', hair='short', hairColor='#2a1c14'),
         dict(outfit='dress', coat='#d8382a', hair='long', hairColor='#c9a24a'),
         dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#4a8ad8', hair='side', hairColor='#5a3a22'),
         dict(outfit='tee', coat='#e8a33a', hat='beanie', hair='short', hairColor='#8a5a2a'),
         dict(outfit='dress', coat='#9a5ac8', hair='bun', hairColor='#1b1612'),
         dict(outfit='vest', coat='#4caa5a', shirt='#f4f4f0', hat='fedora', mustache='thin'),
         dict(outfit='tee', coat='#f2c230', hair='spiky', hairColor='#2a1c14', s=0.8)]

CAFE = dict(w=9, d=7, h=3.3, wall=(240, 228, 200), trim=(170, 45, 40), roof=(110, 45, 38), windows=3, sign='SANDERS CAFE',
            sign_color=((185, 35, 30), (255, 244, 220)), porch=True)


# ---- sets ----
def day(T, evening=False):
    if evening:
        T.sky((95, 120, 190), (255, 180, 120), 0.9)
        T.sun(14, -55, 3.4, (255, 190, 130), angle=3)
    else:
        T.sky((105, 160, 230), (250, 222, 180), 1.0)
        T.sun(42, -38, 4.2, (255, 238, 210))


def cafe_lot(T, closed=False, seed=3):
    T.ground(140, (176, 150, 112), (140, 115, 85), 'noise', 0.35)
    K.building((0, 4, 0), **CAFE)
    if closed:
        p = paint2d.sign('CLOSED', 700, 300, bg=(250, 245, 230), fg=(170, 30, 30), border=(170, 30, 30))
        T.picture('closed', p, 0.8, 0.34, loc=(0, 3.85, 1.75), rot=(0, math.radians(4), 0))
    K.gas_pump((-5.6, 1.2, 0), yaw=math.radians(20))
    K.gas_pump((-7.0, 1.6, 0), color=(40, 90, 160), yaw=math.radians(20))
    T.scatter('gravel', 420, (-12, 12, -8, 3.5), 0.03, 0.09, [(200, 180, 150), (160, 140, 115), (225, 210, 185)], seed=seed)
    K.hills(500, 40, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    trees = [(-14, 14), (12, 12), (18, 20), (-20, 22), (7, 26), (-9, 30), (-26, 8), (24, 6), (-30, 30), (30, 28), (0, 34), (-18, 40), (16, 40), (-36, 16), (36, 14)]
    for i, (x, y) in enumerate(trees):
        K.tree((x, y, 0), 1.3 + 0.25 * (i % 3), kind='pine' if i % 4 == 3 else 'round', color=(85, 140, 65) if i % 2 else (105, 150, 60), seed=i)


def interior(T, lamp=True):
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(35, -120, 3.0, (255, 235, 200))
    K.room(12, 9, 3.6, wall=(240, 222, 185), wall2=(150, 70, 50), floor=(230, 225, 215), floor_tex='noise')
    if lamp:
        T.lamp((0, 2.0, 3.45), 260, (255, 215, 160), 2.0, kind='AREA')
    T.lamp((-3.5, 0, 2.6), 160, (255, 225, 180), 1.0, kind='AREA')
    T.lamp((0, -3.0, 1.8), 90, (255, 235, 210), 3.0, kind='AREA')  # a soft fill from the camera side for the faces
    K.counter((0, 1.2, 0), w=7)
    for x in (-2.0, -0.6, 0.8, 2.2):
        K.stool((x, 0.25, 0))
    T.picture('menu', paint2d.sign('FRIED CHICKEN\nDINNER 35¢', 900, 600, bg=(250, 240, 210), fg=(150, 30, 25), border=(150, 30, 25)),
              1.8, 1.2, loc=(1.8, 7.85, 2.2), frame=(90, 55, 30))


def office(T):
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -140, 3.0, (255, 230, 200))
    K.room(10, 8, 3.4, wall=(200, 215, 205), wall2=(110, 70, 45), floor=(120, 80, 50), floor_tex='wood')
    T.lamp((0, 2.0, 3.25), 220, (255, 225, 180), 2.0, kind='AREA')
    T.lamp((0, -2.5, 1.8), 80, (255, 235, 210), 3.0, kind='AREA')
    K.desk((0, 1.6, 0), w=2.8)
    K.calendar((2.2, 6.84, 2.1), 'MARCH', '1964', year='1964')


CHECK = lambda: paint2d.check('HARLAND SANDERS', '$105.00')  # noqa: E731


# ---- shots ----
def s_hook(T, S):
    """At 65 — worm's-eye push-in: the old man stares at the check, his shut café behind him."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    c = T.Actor('sanders', SANDERS, at=(0, 0.2, 0), res=1.6)
    c.pose(S.t0, 'hold').hold(S.t0, 'check').mood(S.t0, 'sad').look(S.t0, 0.25)
    cam = T.Cam(lens=20, fstop=3.2)
    cam.key(S.t0, (0.7, -1.9, 0.45), (0, 0.2, 1.65)).key(S.t1, (0.35, -1.35, 0.6), (0, 0.2, 1.75))


def s_closed(T, S):
    """…he lost his business — wide: he trudges out of his shut café toward us; slow dolly back."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    c = T.Actor('sanders', SANDERS, at=(0.0, 3.2, 0))
    c.mood(S.t0, 'sad').look(S.t0, 0.35).walk(S.t0, S.t1 + 0.3, [(0.0, 3.2), (0.5, 1.4), (0.8, 0.2)])
    cam = T.Cam(lens=26, fstop=5)
    cam.key(S.t0, (-3.6, -6.2, 1.2), (0.2, 2.2, 1.6), kind='LINEAR').key(S.t1, (-2.0, -6.6, 1.35), (0.6, 1.1, 1.6), kind='LINEAR')


def s_check_macro(T, S):
    """…and was living on a $105 — macro: the check on the porch table, a few coins; he sits behind, blurred."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    T.prop('table', T._box((1.2, 0.8, 0.06), off=(0, 0, 0.75)), (140, 95, 60), loc=(0.6, -0.2, 0), tex='wood', scale=6, ol=0.01)
    for x in (-0.5, 0.5):
        for y in (-0.32, 0.32):
            T.prop('tleg', T._box((0.06, 0.06, 0.75), off=(x, y, 0.375)), (110, 75, 45), loc=(0.6, -0.2, 0), ol=0.008)
    T.picture('check', CHECK(), 0.62, 0.27, loc=(0.6, -0.25, 0.865), rot=(math.radians(-58), 0, math.radians(8)))
    T.prop('mug', T._cyl(0.06, 0.13, 24, off=(0, 0, 0.065)), (240, 236, 228), loc=(0.62, -0.12, 0.78), rough=0.4, ol=0.006)
    for i, (dx, dy) in enumerate([(0.38, 0.12), (0.43, 0.18), (0.33, 0.2)]):
        T.prop(f'coin{i}', T._cyl(0.035, 0.008, 24), (220, 180, 70), loc=(0.6 + dx, -0.2 + dy, 0.785 + i * 0.008), rough=0.3, ol=0.003)
    c = T.Actor('sanders', SANDERS, at=(0.9, 1.9, 0))
    c.pose(S.t0, 'fold').mood(S.t0, 'sad').look(S.t0, 0.3)
    cam = T.Cam(lens=45, fstop=1.6)
    cam.key(S.t0, (0.3, -1.45, 0.98), (0.62, 0.2, 1.0), kind='LINEAR').key(S.t1, (0.85, -1.4, 1.0), (0.72, 0.25, 1.05), kind='LINEAR')
    cam.focus(S.t0, (0.6, -0.25, 0.8)).focus(S.u(0.45), (0.6, -0.25, 0.8)).focus(S.u(0.75), (0.9, 1.9, 1.7))


def s_check(T, S):
    """…Social Security check — a dutch medium shot: he lifts the check, shrugs, sweats."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    c = T.Actor('sanders', SANDERS, at=(0, 0.6, 0), res=1.5)
    t = S.at('check')
    c.pose(S.t0, 'hold').hold(S.t0, 'check').mood(S.t0, 'worried').look(S.t0, -0.2).pose(t + 0.15, 'shrug').mood(t + 0.15, 'scared').react(t + 0.15, 'pop')
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (1.4, -1.9, 1.5), (0, 0.6, 1.55), roll=-8).key(S.t1, (-0.4, -1.6, 1.65), (0, 0.6, 1.6), roll=6)


def s_town(T, S):
    """1930s, Corbin, Kentucky — a crane from the sky down to the roadside station; he waves us in."""
    day(T)
    cafe_lot(T, closed=False, seed=5)
    K.road([(-80, -9), (-30, -8.5), (0, -8), (30, -9), (80, -12)], width=6)
    K.signpost((7.5, -5.0, 0), 'CORBIN, KY', yaw=math.radians(-15))
    car = K.car((-40, -9.6, 0), yaw=math.radians(90), color=(60, 110, 160))
    T.key(car, 'location', S.t0, (-38, -9.4, 0), 'LINEAR')
    T.key(car, 'location', S.t1 + 0.4, (-6, -8.9, 0), 'LINEAR')
    p = T.Actor('young', YOUNG, at=(-3.6, 0.3, 0))
    p.pose(S.t0, 'wave').mood(S.t0, 'happy')
    cam = T.Cam(lens=24, fstop=16, dof=False)
    cam.key(S.t0, (2, -16, 42), (0, 2, 0)).key(S.t1, (6, -14, 2.4), (-2.5, 1.0, 1.7))


def s_cook(T, S):
    """Harland Sanders serves fried chicken — low past the counter: he flips chicken in the pan, grinning."""
    interior(T)
    c = T.Actor('young', YOUNG, at=(-0.2, 2.1, 0), res=1.4)
    t = S.at('fried')
    c.pose(S.t0, 'hold').hold(S.t0, 'pan').mood(S.t0, 'happy').pose(t, 'raise').react(t, 'jump', 0.6).pose(t + 0.6, 'hold').mood(t, 'laugh')
    K.chicken_plate((0.6, 1.4, 1.12))
    K.chicken_plate((-1.2, 1.3, 1.12), n=4)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (1.1, -0.9, 1.75), (-0.2, 2.0, 1.55)).key(S.t1, (0.2, -0.5, 1.6), (-0.2, 2.0, 1.65))


def s_serve(T, S):
    """…to travelers at his roadside service station — the counter crowd bites in; arc out to the room."""
    interior(T)
    K.chicken_plate((-1.0, 0.95, 1.12))
    K.chicken_plate((0.9, 0.95, 1.12))
    c = T.Actor('young', YOUNG, at=(0.0, 2.1, 0))
    c.pose(S.t0, 'present').mood(S.t0, 'smug')
    a = T.Actor('trav1', TRAVELER, at=(-1.0, 0.1, 0), res=1.2)
    b = T.Actor('trav2', TRAVELER2, at=(0.95, 0.05, 0), face=-1, res=1.2)
    t = S.at('travelers')
    a.pose(S.t0, 'hold').hold(S.t0, 'leg').mood(S.t0, 'happy').mood(t, 'laugh').react(t, 'jump', 0.5)
    b.pose(S.t0, 'hold').hold(S.t0, 'leg').mood(S.t0, 'surprised').mood(t + 0.3, 'happy').pose(S.at('station'), 'cheer')
    cam = T.Cam(lens=24, fstop=3.5)
    cam.key(S.t0, (0.1, -1.4, 1.35), (0.0, 1.0, 1.4)).key(S.t1, (2.6, -3.6, 2.1), (0.0, 1.2, 1.4))


def s_calendar(T, S):
    """Then, in 1956 — he tears a page off the wall calendar; rack from him to the year."""
    interior(T)
    K.calendar((-0.6, 7.84, 2.1), 'JUNE', '1956', year='1956')
    c = T.Actor('sanders', SANDERS, at=(0.5, 6.9, 0), face=-1)
    c.pose(S.t0, 'point').mood(S.t0, 'neutral').look(S.t0, -0.2)
    cam = T.Cam(lens=30, fstop=2.2)
    cam.key(S.t0, (1.6, 3.6, 1.6), (0.4, 6.9, 1.7)).key(S.t1, (0.2, 5.4, 2.0), (-0.6, 7.84, 2.1), lens=42)


def s_paper(T, S):
    """…plans are announced for a new highway — the front page fills the frame, then drops on his shock."""
    interior(T)
    c = T.Actor('sanders', SANDERS, at=(0, 2.3, 0), res=1.5)
    t_hw = S.at('highway')
    c.pose(S.t0, 'hold').mood(S.t0, 'neutral').mood(t_hw + 0.35, 'surprised').react(t_hw + 0.35, 'jump', 0.6).mood(t_hw + 1.0, 'scared')
    paper = T.picture('paper', paint2d.newspaper('THE CORBIN TIMES', 'NEW HIGHWAY\nWILL BYPASS\nCORBIN', 'Route to run miles west of town', 'JUNE 1956'),
                      0.75, 0.98, loc=(0, 1.75, 1.85), rot=(math.radians(-4), 0, 0))
    T.key(paper, 'location', S.t0, (0, 1.75, 1.85))
    T.key(paper, 'location', t_hw + 0.2, (0, 1.75, 1.85))
    T.key(paper, 'location', t_hw + 0.55, (0, 1.75, 1.05))
    cam = T.Cam(lens=35, fstop=2.8)
    cam.key(S.t0, (0.15, 0.55, 1.86), (0, 1.75, 1.85), roll=-6).key(t_hw + 0.2, (0.05, 0.85, 1.86), (0, 1.75, 1.85), roll=-3).key(S.t1, (0.3, 0.3, 1.8), (0, 2.3, 1.75), roll=5)


def s_highway(T, S):
    """…that will skip his town — high and wide: cars race along the new highway; his road lies empty."""
    day(T)
    cafe_lot(T, closed=False, seed=8)
    K.road([(-80, -9), (-30, -8.5), (0, -8), (30, -9), (80, -12)], width=6)
    K.road([(-120, -40), (-40, -36), (40, -34), (120, -38)], width=10, color=(60, 60, 64))
    for i, (x0, col) in enumerate([(-90, (200, 50, 40)), (-60, (60, 110, 160)), (-120, (240, 200, 60)), (-30, (80, 150, 90))]):
        car = K.car((x0, -36, 0), yaw=math.radians(90), color=col, s=1.4)
        T.key(car, 'location', S.t0, (x0 + 40, -36 - 2.5 * (i % 2), 0), 'LINEAR')
        T.key(car, 'location', S.t1, (x0 + 110, -35 - 2.5 * (i % 2), 0), 'LINEAR')
    K.tumbleweed(S.t0, S.t1, (-12, -7), (10, -9), 0.45)
    c = T.Actor('sanders', SANDERS, at=(1.5, -1.0, 0))
    c.pose(S.t0, 'facepalm').mood(S.t0, 'sad')
    cam = T.Cam(lens=22, fstop=11, dof=False)
    cam.key(S.t0, (9, 20, 22), (0, -20, 0)).key(S.t1, (4, 18, 18), (-3, -24, 0))


def s_empty(T, S):
    """Customers disappear — the empty café; the clock races; he waits alone, sweating."""
    interior(T, lamp=False)
    K.wall_clock((2.6, 7.86, 2.7), t0=S.t0, t1=S.t1 + 2)
    c = T.Actor('sanders', SANDERS, at=(0.4, 2.1, 0))
    c.pose(S.t0, 'hips').mood(S.t0, 'worried').look(S.t0, -0.3).look(S.u(0.6), 0.3).react(S.u(0.5), 'tremble')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (-3.8, -3.2, 1.3), (0.2, 1.5, 1.4), kind='LINEAR').key(S.t1, (-1.6, -3.6, 1.2), (0.6, 1.6, 1.5), kind='LINEAR')


def s_sold(T, S):
    """He sells the café — the buyer slaps a SOLD sign on it; push in between the two men."""
    day(T, evening=True)
    cafe_lot(T, closed=True, seed=9)
    sold = T.picture('sold', paint2d.sign('SOLD', 600, 300, bg=(250, 245, 230), fg=(180, 30, 30), border=(180, 30, 30)), 1.0, 0.5, loc=(2.4, 0.4, 1.5), rot=(0, 0, math.radians(-10)))
    T.prop('soldpost', T._box((0.1, 0.1, 1.5), off=(0, 0.05, 0.75)), (140, 100, 60), loc=(2.4, 0.4, 0))
    t = S.at('sells')
    T.key(sold, 'scale', t + 0.2, (0, 0, 0), 'CONSTANT')
    T.key(sold, 'scale', t + 0.35, (1.15, 1.15, 1.15))
    T.key(sold, 'scale', t + 0.5, (1, 1, 1))
    c = T.Actor('sanders', SANDERS, at=(-0.75, -0.3, 0))
    b = T.Actor('buyer', BUYER, at=(0.75, -0.5, 0), face=-1)
    c.pose(S.t0, 'idle').mood(S.t0, 'sad').pose(t, 'beg').mood(t + 0.3, 'tired')
    b.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(t + 0.1, 'hold').hold(t + 0.1, 'bag').mood(t + 0.4, 'laugh')
    cam = T.Cam(lens=28, fstop=3.2)
    cam.key(S.t0, (0.4, -4.6, 1.4), (0.0, -0.4, 1.5)).key(S.t1, (-0.1, -3.4, 1.3), (0.05, -0.4, 1.55))


def s_porch(T, S):
    """Most people would retire — two old men rock on a porch; a slow slide past."""
    day(T, evening=True)
    T.ground(140, (176, 150, 112), (140, 115, 85), 'noise', 0.35)
    K.building((0, 3, 0), w=7, d=5, h=3.0, wall=(225, 215, 195), trim=(90, 110, 80), roof=(80, 70, 60), windows=2, door=True, porch=True)
    for i, x in enumerate((-1.3, 1.3)):
        ch = K.rocking_chair((x, 1.9, 0.15), yaw=math.radians(180))
        for k in range(8):
            T.key(ch, 'rotation_euler', S.t0 + k * 0.45, (math.radians(7 if (k + i) % 2 else -5), 0, math.radians(180)))
    a = T.Actor('retiree0', RETIREE1, at=(-0.75, 0.9, 0.15), res=1.2)
    a.pose(S.t0, {'armF': [0.3, 0.1], 'armB': [0.15, 0.25]}).hold(S.t0, 'cane').mood(S.t0, 'tired').look(S.t0, 0.2).react(S.u(0.5), 'nod', 0.6)
    b = T.Actor('retiree1', RETIREE2, at=(0.75, 0.95, 0.15), face=-1, res=1.2)
    b.pose(S.t0, 'hold').hold(S.t0, 'mug').mood(S.t0, 'smug').look(S.t0, -0.2)
    cam = T.Cam(lens=28, fstop=3.5)
    cam.key(S.t0, (-1.6, -2.2, 1.35), (-0.3, 0.9, 1.4), kind='LINEAR').key(S.t1, (1.2, -2.4, 1.45), (0.3, 0.9, 1.4), kind='LINEAR')


def s_instead(T, S):
    """Instead, he takes his recipe… — worm's-eye: he thrusts the secret recipe to the sky."""
    day(T, evening=True)
    cafe_lot(T, closed=True, seed=10)
    c = T.Actor('sanders', SANDERS, at=(0, -0.9, 0), res=1.6)
    t, tr = S.at('instead'), S.at('recipe')
    c.pose(S.t0, 'fold').mood(S.t0, 'sad').mood(t + 0.1, 'determined').look(t + 0.1, -0.2)
    c.pose(tr - 0.15, 'raise').hold(tr - 0.15, 'recipeup').mood(tr, 'smug').react(tr - 0.1, 'jump', 0.7)
    cam = T.Cam(lens=20, fstop=3.5)
    cam.key(S.t0, (0.8, -3.1, 0.35), (0, -0.9, 1.6)).key(S.t1, (0.35, -2.5, 0.5), (0, -0.9, 2.0), roll=-6)


def _car_with(T, who, loc, yaw, name='driver'):
    car = K.car(loc, yaw=yaw, color=(235, 235, 228))
    for o in list(T.bpy.data.objects):
        if o.parent == car and o.name.startswith(('cabin', 'windows')):
            o.hide_render = True
            for ch in o.children:
                ch.hide_render = True
    c = T.Actor(name, who)
    c.root.parent = car
    c.root.location = (-0.38, 0.35, 0.1)
    c.pose(0, {'armF': [1.35, 0.35], 'armB': [1.2, 0.4], 'kneel': True}).mood(0, 'determined')
    return car, c


def s_road(T, S):
    """…on the road — the camera sits on the asphalt; his car roars past."""
    day(T, evening=True)
    T.ground(400, (176, 150, 112), (140, 115, 85), 'noise', 0.2)
    K.road([(-200, 0), (0, 0), (200, 0)], width=7)
    K.hills(700, 30, 26, 0.008, (120, 165, 80), (80, 125, 55), center=(0, 0))
    for i in range(14):
        K.tree((-60 + i * 9, 12 + (i % 3) * 5, 0), 1.2 + 0.2 * (i % 3), color=(85, 140, 65), seed=i)
    car, c = _car_with(T, SANDERS, (-30, -1.6, 0), math.radians(90))
    c.mood(S.t0, 'smug').look(S.t0, -0.2)
    T.key(car, 'location', S.t0, (-26, -1.6, 0), 'LINEAR')
    T.key(car, 'location', S.t1, (14, -1.6, 0), 'LINEAR')
    cam = T.Cam(lens=18, fstop=4)
    cam.key(S.t0, (3, -4.2, 0.35), (-14, -1.6, 1.0)).key(S.u(0.75), (3, -4.2, 0.35), (2, -1.6, 1.2)).key(S.t1, (3, -4.0, 0.4), (12, -1.6, 1.2))


def s_drive(T, S):
    """He drives from restaurant to restaurant — tracking beside the car as diners slide by."""
    day(T)
    T.ground(500, (130, 170, 85), (95, 135, 60), 'noise', 0.15)
    K.road([(-200, 0), (0, 0), (200, 0)], width=7)
    names = ['DINER', 'EAT', 'GRILL', 'CAFE', 'DINER', 'EAT']
    cols = [((40, 110, 170), (255, 250, 235)), ((200, 50, 40), (255, 245, 220)), ((40, 130, 80), (255, 250, 235)), ((230, 170, 40), (60, 30, 20))]
    for i, nm in enumerate(names):
        K.building((-20 + i * 14, 9, 0), w=7, d=5, h=3.0, wall=[(240, 228, 200), (220, 230, 240), (245, 220, 210)][i % 3], trim=cols[i % 4][0], roof=(90, 60, 50),
                   windows=2, sign=nm, sign_color=cols[i % 4])
    for i in range(10):
        K.tree((-26 + i * 8, 16 + (i % 2) * 4, 0), 1.3, color=(85, 140, 65), seed=i)
    car, c = _car_with(T, SANDERS, (-22, -1.6, 0), math.radians(90))
    c.mood(S.t0, 'determined').look(S.t0, 0.15)
    T.key(car, 'location', S.t0, (-18, -1.6, 0), 'LINEAR')
    T.key(car, 'location', S.t1, (52, -1.6, 0), 'LINEAR')
    cam = T.Cam(lens=30, fstop=6)
    cam.key(S.t0, (-15, -8.0, 2.0), (-18, -1.0, 1.3), kind='LINEAR').key(S.t1, (55, -8.0, 2.0), (52, -1.0, 1.3), kind='LINEAR')


def s_owners(T, S):
    """…cooking for the owners — he hands the chef a drumstick; the chef's eyes go wide."""
    interior(T, lamp=True)
    c = T.Actor('sanders', SANDERS, at=(-0.75, 1.95, 0), res=1.3)
    o = T.Actor('owner', OWNER, at=(0.75, 1.9, 0), face=-1, res=1.3)
    t = S.at('owners')
    c.pose(S.t0, 'hold').hold(S.t0, 'pan').mood(S.t0, 'determined').pose(S.u(0.45), 'present').hold(S.u(0.45), None).mood(S.u(0.45), 'smug')
    o.pose(S.t0, 'fold').mood(S.t0, 'angry').pose(S.u(0.45), 'hold').hold(S.u(0.45), 'leg').mood(S.u(0.55), 'surprised').mood(t + 0.2, 'laugh').react(t + 0.2, 'jump', 0.6)
    cam = T.Cam(lens=26, fstop=2.6)
    cam.key(S.t0, (-0.2, -0.9, 1.6), (-0.2, 1.9, 1.6)).key(S.t1, (0.9, -1.9, 1.75), (0.1, 1.9, 1.6))


def s_coins(T, S):
    """They pay him a few cents for every chicken — macro: a coin drops for every plate that goes out."""
    interior(T, lamp=True)
    T.prop('tray', T._cyl(0.3, 0.04, 32, off=(0, 0, 0.02)), (130, 85, 50), loc=(0.0, 1.05, 1.12), tex='wood', scale=8, ol=0.008)
    T.picture('traylabel', paint2d.sign('SANDERS\n5¢ A CHICKEN', 600, 400, bg=(250, 245, 230), fg=(150, 30, 25), border=(150, 30, 25)), 0.36, 0.24,
              loc=(0.0, 1.42, 1.3), rot=(math.radians(-12), 0, 0), frame=(90, 55, 30), thick=0.015)
    K.coins(S.at('few'), S.t1, (0.0, 1.05, 1.13), every=0.16)
    for i in range(5):
        pl = K.chicken_plate((0.9, 1.2, 1.12))
        t0 = S.at('few') + i * 0.6
        T.key(pl, 'location', t0, (0.9, 1.2, 1.12), 'LINEAR')
        T.key(pl, 'location', t0 + 0.7, (-2.6, 1.2, 1.12), 'LINEAR')
        T.key(pl, 'scale', t0 - 0.01, (0, 0, 0), 'CONSTANT')
        T.key(pl, 'scale', t0, (1, 1, 1), 'CONSTANT')
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (0.35, -0.3, 1.75), (0.0, 1.1, 1.2)).key(S.t1, (0.12, 0.25, 1.6), (0.0, 1.1, 1.18))


def s_works(T, S):
    """It works — the chef cheers, Sanders puts on shades; a line of customers stretches out the door."""
    day(T)
    T.ground(140, (176, 150, 112), (140, 115, 85), 'noise', 0.35)
    T.scatter('gravel', 300, (-12, 12, -8, 3.5), 0.03, 0.09, [(200, 180, 150), (160, 140, 115)], seed=11)
    K.hills(500, 40, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    K.building((0, 4, 0), w=9, d=7, h=3.3, wall=(240, 228, 200), trim=(40, 110, 170), roof=(60, 70, 90), windows=3, sign='DINER',
               sign_color=((40, 110, 170), (255, 250, 235)), porch=True)
    o = T.Actor('owner', OWNER, at=(-1.1, 1.2, 0))
    c = T.Actor('sanders', SANDERS, at=(0.1, 0.9, 0))
    o.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(S.t0 + 0.2, 'jump')
    c.pose(S.t0, 'hips').mood(S.t0, 'smug').shades(S.t0 + 0.4).react(S.t0 + 0.4, 'pop')
    for i, who in enumerate(CROWD):
        g = T.Actor(f'cust{i}', who, at=(1.5 + i * 0.95, 0.6 - i * 0.55, 0), face=-1, res=0.7)
        g.pose(S.t0, ['idle', 'hips', 'fold', 'wave', 'idle', 'think', 'cheer'][i]).mood(S.t0, ['happy', 'neutral', 'surprised', 'laugh', 'smug', 'think', 'happy'][i])
    cam = T.Cam(lens=26, fstop=5)
    cam.key(S.t0, (0.2, -2.4, 1.6), (-0.4, 1.0, 1.7)).key(S.t1, (2.5, -6.5, 2.4), (2.0, 0.0, 1.4))


def s_signup(T, S):
    """Restaurant after restaurant signs up — down a main street, each sign lights up as we pass."""
    day(T)
    T.ground(400, (150, 145, 140), (120, 115, 110), 'noise', 0.3)
    K.road([(-100, 0), (100, 0)], width=8, dashes=True)
    for i in range(7):
        K.building((-10 + i * 9, 7, 0), w=8, d=5, h=3.2 + (i % 2) * 0.8, wall=[(240, 228, 200), (225, 210, 230), (210, 230, 220)][i % 3],
                   trim=[(170, 45, 40), (40, 110, 170), (40, 130, 80)][i % 3], roof=(80, 60, 50), windows=3, glow=True)
        p = paint2d.sign("SANDERS' RECIPE\nFRIED CHICKEN", 1200, 400, bg=(190, 35, 30), fg=(255, 245, 220), border=(255, 220, 90))
        sgn = T.picture(f'banner{i}', p, 3.6, 1.2, loc=(-10 + i * 9, 6.8, 4.5 + (i % 2) * 0.8), emit=2.5)
        ton = S.t0 + max(0.1, (-10 + i * 9 + 4) / 54 * (S.t1 - S.t0))
        T.key(sgn, 'scale', ton - 0.01, (0, 0, 0), 'CONSTANT')
        T.key(sgn, 'scale', ton + 0.18, (1, 1, 1))
        if i % 2 == 0:
            ow = T.Actor(f'owner{i}', [OWNER, CROWD[2], CROWD[1], CROWD[5]][i // 2], at=(-10 + i * 9 - 2.6, 4.2, 0), res=0.6)
            ow.pose(S.t0, 'idle').mood(S.t0, 'neutral').pose(ton, 'cheer').mood(ton, 'laugh').react(ton, 'jump')
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (-14, -6, 2.0), (-6, 6, 3.0), kind='LINEAR').key(S.t1, (40, -6, 2.6), (48, 6, 3.5), kind='LINEAR')


def s_office(T, S):
    """In 1964, he sells the company — the signing: two executives lean in as he signs."""
    office(T)
    T.picture('contract', paint2d.sign('AGREEMENT\nOF SALE', 600, 800, bg=(250, 248, 240), fg=(40, 40, 50), border=None, font='bold'), 0.42, 0.56,
              loc=(0, 1.35, 1.06), rot=(math.radians(-90), 0, 0))
    c = T.Actor('sanders', SANDERS, at=(0, 2.45, 0))
    e1 = T.Actor('exec1', EXEC1, at=(-1.4, 2.3, 0))
    e2 = T.Actor('exec2', EXEC2, at=(1.4, 2.3, 0), face=-1)
    t = S.at('company')
    c.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'determined').mood(t, 'smug')
    e1.pose(S.t0, 'present').mood(S.t0, 'happy').react(t, 'lean')
    e2.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(t, 'beg').react(t, 'lean')
    cam = T.Cam(lens=26, fstop=3)
    cam.key(S.t0, (1.3, -1.6, 1.9), (0, 1.9, 1.45), roll=5).key(S.t1, (0.4, -0.7, 1.7), (0, 1.9, 1.55), roll=-3)


def s_money(T, S):
    """…for $2 million — the case clicks open on stacks of cash; tilt up to his face; shades on."""
    office(T)
    t = S.at('$2')
    K.briefcase((0, 1.35, 1.06), open_t=t + 0.05)
    c = T.Actor('sanders', SANDERS, at=(0, 2.45, 0), res=1.5)
    tm = S.at('million')
    c.pose(S.t0, 'idle').mood(S.t0, 'neutral').mood(t + 0.3, 'surprised').react(t + 0.3, 'jump', 0.5).mood(tm + 0.2, 'laugh').shades(tm + 0.5).pose(tm + 0.5, 'cheer')
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (0.1, -0.1, 2.0), (0, 1.35, 1.15)).key(t + 0.5, (0.05, 0.25, 1.95), (0, 1.4, 1.2)).key(S.t1, (0.2, 0.3, 1.9), (0, 2.45, 1.75))


def s_sunset(T, S):
    """A man who started over at 65 — on a hill at sunset beside his car; a slow low orbit."""
    T.sky((90, 110, 180), (255, 160, 100), 1.0)
    T.sun(8, -80, 3.5, (255, 170, 100), angle=3)
    K.hills(600, 25, 20, 0.009, (110, 140, 70), (80, 110, 50), center=(0, 0))
    T.ground(120, (120, 150, 75), (90, 120, 55), 'noise', 0.3)
    K.road([(-100, 3.2), (100, 3.2)], width=6)
    K.car((2.6, 3.2, 0), yaw=math.radians(100), color=(235, 235, 228))
    c = T.Actor('sanders', SANDERS, at=(0, 0, 0), res=1.3)
    c.pose(S.t0, 'hips').mood(S.t0, 'smug').look(S.t0, -0.15).nod(S.at('over'))
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (-2.2, -2.6, 0.6), (0, 0, 1.7)).key(S.t1, (1.2, -3.2, 0.7), (0, 0, 1.8))


def s_billboard(T, S):
    """…became the face of Kentucky Fried Chicken — crane up from him to his own face on a billboard."""
    day(T, evening=True)
    T.ground(300, (176, 150, 112), (140, 115, 85), 'noise', 0.3)
    K.road([(-100, -4), (100, -4)], width=7)
    board = paint2d.board_2d(T.portrait(SANDERS, 'happy', 'idle'), 'KENTUCKY\nFRIED\nCHICKEN')
    K.billboard((0, 4, 0), board, w=10, h=5)
    c = T.Actor('sanders', SANDERS, at=(0, -1.0, 0))
    c.pose(S.t0, 'pointUp').mood(S.t0, 'happy').look(S.t0, 0.2).react(S.at('face'), 'jump', 0.6)
    t = S.at('face')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (0.6, -3.6, 1.2), (0, -1.0, 1.8)).key(t, (0.3, -6.5, 3.0), (0, 2.0, 4.5)).key(S.t1, (0, -11, 5.0), (0, 4, 5.4))


def s_end(T, S):
    """Every legend has a beginning — back to the little café at golden hour (the loop to the start)."""
    day(T, evening=True)
    cafe_lot(T, closed=False, seed=12)
    y = T.Actor('young', YOUNG, at=(0.2, 1.0, 0))
    y.pose(S.t0, 'wave').mood(S.t0, 'happy')
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (1.0, -9.0, 1.6), (0, 3.0, 2.4)).key(S.t1, (0.4, -4.6, 1.5), (0, 3.0, 2.2))


SHOTS = [
    shot(0.0, s_hook),
    shot(1.42, s_closed, trans='whip'),
    shot(3.14, s_check_macro, trans='cut'),
    shot(4.96, s_check, trans='cut', sfx=[{'t': 6.34, 'type': 'paper', 'gain': 0.5}]),
    shot(7.75, s_town, trans='dissolve', sfx=[{'t': 8.0, 'type': 'honk', 'gain': 0.25}]),
    shot(10.85, s_cook, trans='whip', sfx=[{'t': 11.0, 'type': 'sizzle', 'gain': 0.4}]),
    shot(13.30, s_serve, trans='whip', sfx=[{'t': 13.4, 'type': 'cheer', 'gain': 0.25}]),
    shot(16.30, s_calendar, trans='whip'),
    shot(18.65, s_paper, trans='cut', sfx=[{'t': 18.7, 'type': 'paper', 'gain': 0.5}, {'t': 20.4, 'type': 'gasp', 'gain': 0.4}]),
    shot(20.90, s_highway, trans='whip', sfx=[{'t': 21.3, 'type': 'horn', 'gain': 0.25}]),
    shot(22.70, s_empty, trans='cut', sfx=[{'t': 22.8, 'type': 'tick', 'gain': 0.4}, {'t': 23.4, 'type': 'crickets', 'gain': 0.35}]),
    shot(24.35, s_sold, trans='whip', sfx=[{'t': 24.7, 'type': 'stamp', 'gain': 0.5}]),
    shot(26.15, s_porch, trans='cut', sfx=[{'t': 26.4, 'type': 'squeak', 'gain': 0.25}]),
    shot(27.80, s_instead, trans='whip', sfx=[{'t': 29.1, 'type': 'riser', 'gain': 0.35}]),
    shot(29.55, s_road, trans='cut', sfx=[{'t': 30.4, 'type': 'whoosh', 'gain': 0.5}]),
    shot(31.30, s_drive, trans='whip'),
    shot(33.75, s_owners, trans='whip', sfx=[{'t': 33.9, 'type': 'sizzle', 'gain': 0.4}]),
    shot(35.45, s_coins, trans='cut', sfx=[{'t': 36.2 + i * 0.32, 'type': 'coins', 'gain': 0.25} for i in range(7)]),
    shot(38.75, s_works, trans='whip', sfx=[{'t': 38.95, 'type': 'cheer', 'gain': 0.4}]),
    shot(40.15, s_signup, trans='whip', sfx=[{'t': 40.4 + i * 0.3, 'type': 'ding', 'gain': 0.3} for i in range(7)]),
    shot(42.50, s_office, trans='dissolve', sfx=[{'t': 44.6, 'type': 'pen', 'gain': 0.4}]),
    shot(44.95, s_money, trans='cut', sfx=[{'t': 45.1, 'type': 'click', 'gain': 0.5}, {'t': 45.9, 'type': 'sparkle', 'gain': 0.4}]),
    shot(47.55, s_sunset, trans='dissolve'),
    shot(49.90, s_billboard, trans='whip', sfx=[{'t': 51.3, 'type': 'braam', 'gain': 0.35}]),
    shot(54.80, s_end, trans='dissolve'),
]
