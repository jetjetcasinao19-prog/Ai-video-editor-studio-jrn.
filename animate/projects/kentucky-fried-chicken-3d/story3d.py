"""Broke at 65: How KFC Started — real-3D cartoon (Blender), same voice-over.

Look: white-sphere-headed stickmen with painted faces in painterly 3D sets,
a real sun with shadows, depth of field, smooth continuous camera moves,
whip-pans, 1–2 word captions, diegetic text only (signs, the check).
"""
import math

import paint2d
import sets3d as K
from render import shot

META = dict(
    title='Broke at 65: How KFC Started', slug='kentucky-fried-chicken-3d',
    duration=57.4, voice='../kentucky-fried-chicken-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 116, 'root': 'G', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 7.6, 'mood': 'sad'}, {'from': 7.6, 'to': 16.2, 'mood': 'groove'},
                        {'from': 16.2, 'to': 27.75, 'mood': 'tense'}, {'from': 27.75, 'to': 38.7, 'mood': 'drive'},
                        {'from': 38.7, 'to': 54.6, 'mood': 'triumph'}, {'from': 54.6, 'to': 57.4, 'mood': 'sad'}]},
    samples=10,
)

OLD = dict(skin=(247, 242, 235), coat=(246, 246, 242), outfit='suit', shirt=(252, 252, 250), tie=(25, 25, 30), buttons=2,
           hair=(246, 246, 246), hairStyle='swoop', goatee=True, mustache=True, glasses=True)
YOUNG = dict(skin=(247, 240, 230), coat=(90, 140, 200), outfit='apron', hair=(70, 50, 38), hairStyle='side', mustache=(70, 50, 38))
TRAVELER = dict(coat=(150, 110, 70), outfit='jacket', shirt=(240, 235, 220), tie=(160, 40, 40), hat='bowler', hatColor=(60, 45, 35), hair=(120, 85, 55))

CAFE = dict(w=9, d=7, h=3.3, wall=(240, 228, 200), trim=(170, 45, 40), roof=(110, 45, 38), windows=3, sign='SANDERS CAFE',
            sign_color=((185, 35, 30), (255, 244, 220)), porch=True)


def day(T, evening=False):
    if evening:
        T.sky((95, 120, 190), (255, 180, 120), 0.9)
        T.sun(12, -55, 3.2, (255, 190, 130), angle=3)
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


# ---- shots -------------------------------------------------------------

def s_hook(T, S):
    """At 65 — worm's-eye close-up: the old man looks down at the check in his hands."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    c = T.Toon('sanders', OLD, at=(0, 0.6, 0))
    c.pose(S.t0, 'holdwide').expr(S.t0, 'sad').look(S.t0, 0, 14).look(S.t1, 6, 18)
    chk = T.picture('check', paint2d.check('HARLAND SANDERS', '$105.00'), 0.62, 0.27, loc=(0, -0.64, 1.17), rot=(math.radians(-38), 0, 0), parent=c.root)
    cam = T.Cam(lens=22, fstop=3.5)
    cam.key(S.t0, (0.55, -1.3, 0.75), (0, 0.4, 1.85)).key(S.t1, (0.25, -1.05, 0.95), (0, 0.5, 1.9))


def s_closed(T, S):
    """…he lost his business — wide: he steps out of his shut café, head down; slow dolly."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    c = T.Toon('sanders', OLD, at=(0.0, 3.2, 0))
    c.expr(S.t0, 'sad').look(S.t0, 0, 20)
    c.walk(S.t0, S.t1, [(0.0, 3.2, 0.15), (0.6, 1.0, 0.15), (0.9, 0.2, 0.15)], step=0.5, stride=0.14)
    cam = T.Cam(lens=26, fstop=6)
    cam.key(S.t0, (-4.5, -6.5, 1.1), (0.2, 2.2, 1.7), kind='LINEAR').key(S.t1, (-2.2, -6.8, 1.3), (0.6, 1.2, 1.6), kind='LINEAR')


def s_check(T, S):
    """…living on a $105 Social Security check — over the shoulder, push into the amount."""
    day(T, evening=True)
    cafe_lot(T, closed=True)
    c = T.Toon('sanders', OLD, at=(0, 0, 0), yaw=math.radians(180))
    c.pose(S.t0, 'holdwide').expr(S.t0, 'sad').look(S.t0, 0, 25)
    # the check faces him (he faces +Y here), tipped up like a page he reads
    T.picture('check', paint2d.check('HARLAND SANDERS', '$105.00'), 0.62, 0.27, loc=(0, -0.6, 1.3), rot=(math.radians(-55), 0, math.radians(180)), parent=c.root)
    t_chk = S.at('check')
    cam = T.Cam(lens=30, fstop=2.0)
    # behind his left shoulder: his head is a soft blur at the frame edge
    cam.key(S.t0, (-1.95, -0.15, 2.75), (0.0, 0.6, 1.3), lens=34, kind='LINEAR').key(t_chk, (-1.62, 0.1, 2.52), (0.02, 0.6, 1.3), lens=40)
    cam.key(S.t1, (-1.5, 0.2, 2.42), (0.03, 0.6, 1.3), lens=44)
    c.look(t_chk, 0, 34).expr(t_chk, 'worried')


def s_town(T, S):
    """1930s, Corbin, Kentucky — a crane down from the sky onto the roadside station."""
    day(T)
    cafe_lot(T, closed=False, seed=5)
    K.road([(-80, -9), (-30, -8.5), (0, -8), (30, -9), (80, -12)], width=6)
    K.signpost((7.5, -5.0, 0), 'CORBIN, KY', yaw=math.radians(-15))
    car = K.car((-40, -9.6, 0), yaw=math.radians(-90), color=(60, 110, 160))
    T.key(car, 'location', S.t0, (-38, -9.4, 0), 'LINEAR')
    T.key(car, 'location', S.t1 + 0.4, (-6, -8.9, 0), 'LINEAR')
    p = T.Toon('sanders', YOUNG, at=(-4.0, 0.3, 0), yaw=math.radians(-20))
    p.pose(S.t0, 'wave').expr(S.t0, 'happy')
    for k in range(6):
        p.pose(S.t0 + 0.25 * k + 0.12, 'wave' if k % 2 else 'cheer')
    cam = T.Cam(lens=24, fstop=16, dof=False)
    cam.key(S.t0, (2, -16, 42), (0, 2, 0)).key(S.t1, (10, -21, 4.2), (-1.5, 1.5, 2.2))


def s_serve(T, S):
    """Harland Sanders serves fried chicken to travelers — inside the café, arc around the counter."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(35, -120, 3.0, (255, 235, 200))
    K.room(12, 9, 3.6, wall=(240, 222, 185), wall2=(150, 70, 50), floor=(230, 225, 215), floor_tex='noise')
    T.lamp((0, 2.0, 3.45), 260, (255, 215, 160), 2.0, kind='AREA')
    T.lamp((-3.5, 0, 2.6), 160, (255, 225, 180), 1.0, kind='AREA')
    K.counter((0, 1.2, 0), w=7)
    for x in (-2.0, -0.6, 0.8, 2.2):
        K.stool((x, 0.25, 0))
    poster = T.picture('menu', paint2d.sign('FRIED CHICKEN\nDINNER 35¢', 900, 600, bg=(250, 240, 210), fg=(150, 30, 25), border=(150, 30, 25)),
                       1.8, 1.2, loc=(1.8, 7.85, 2.2), frame=(90, 55, 30))
    hz = T.picture('menu2', paint2d.sign('COFFEE 5¢', 700, 300, bg=(40, 60, 50), fg=(250, 245, 230), border=(200, 180, 120)), 1.2, 0.5, loc=(-2.2, 7.85, 2.5), frame=(90, 55, 30))
    cook = T.Toon('sanders', YOUNG, at=(-0.3, 2.1, 0))
    plate = K.chicken_plate((-0.3, 1.55, 1.12))
    t_serve, t_trav = S.at('serves'), S.at('travelers')
    T.key(plate, 'location', S.t0, (-0.3, 1.45, 1.12))
    T.key(plate, 'location', t_serve + 0.5, (0.7, 0.95, 1.12))
    cook.pose(S.t0, 'work').pose(t_serve + 0.1, 'present').pose(t_serve + 0.9, 'hips').expr(S.t0, 'happy').expr(t_trav, 'grin')
    cook.look(S.t0, 0, 12).look(t_serve + 0.5, 22, 6).look(t_trav + 0.5, 30, 0)
    trav = T.Toon('traveler', TRAVELER, at=(0.7, 0.2, 0.0), yaw=math.radians(180))
    trav.stance(S.t0, 'sit')
    T.key(trav.root, 'location', S.t0, (0.7, 0.25, 0.32))
    trav.expr(S.t0, 'neutral').expr(t_serve + 0.5, 'shock').expr(t_trav + 0.3, 'happy').pose(S.t0, 'idle').pose(t_trav + 0.3, 'cheer').pose(t_trav + 1.2, 'hold')
    trav.look(S.t0, 0, 10).look(t_serve + 0.4, 0, 30).look(t_trav + 0.3, 0, -10)
    cam = T.Cam(lens=28, fstop=2.8)
    # from the end of the counter: the cook faces us, the traveler in profile; arc out and up
    cam.key(S.t0, (2.6, 0.2, 1.45), (0.0, 1.5, 1.25)).key(t_serve + 0.6, (3.1, -0.9, 1.75), (0.3, 1.2, 1.4)).key(S.t1, (3.9, -1.7, 2.0), (0.1, 1.3, 1.45))


SHOTS = [
    shot(0.0, s_hook),
    shot(1.42, s_closed, trans='whip'),
    shot(3.14, s_check, trans='cut', sfx=[{'t': 6.34, 'type': 'paper', 'gain': 0.5}]),
    shot(7.75, s_town, trans='dissolve', sfx=[{'t': 8.0, 'type': 'honk', 'gain': 0.25}]),
    shot(10.85, s_serve, trans='whip', sfx=[{'t': 11.9, 'type': 'sizzle', 'gain': 0.4}]),
]
META['until'] = 16.3  # the first test: the opening 16 seconds
