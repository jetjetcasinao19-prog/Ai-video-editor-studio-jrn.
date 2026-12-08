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
    car = K.car((-40, -9.6, 0), yaw=math.radians(90), color=(60, 110, 160))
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


OWNER = dict(coat=(250, 250, 248), outfit='apron', hat='chef', hair=(60, 40, 30), mustache=(60, 40, 30))
BUYER = dict(coat=(70, 80, 100), outfit='suit', shirt=(240, 240, 235), tie=(150, 30, 30), hat='bowler', hatColor=(40, 40, 45), hair=(90, 60, 40))
EXEC = dict(coat=(50, 55, 70), outfit='suit', shirt=(245, 245, 240), tie=(30, 60, 140), hair=(50, 40, 35), hairStyle='side', glasses=True)
RETIREE = dict(coat=(150, 160, 120), outfit='shirt', hair=(200, 200, 200), hairStyle='short', mustache=(200, 200, 200))


def interior(T, lamp=True, empty=False, old=True):
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(35, -120, 3.0, (255, 235, 200))
    K.room(12, 9, 3.6, wall=(240, 222, 185), wall2=(150, 70, 50), floor=(230, 225, 215), floor_tex='noise')
    if lamp:
        T.lamp((0, 2.0, 3.45), 260, (255, 215, 160), 2.0, kind='AREA')
    T.lamp((-3.5, 0, 2.6), 160, (255, 225, 180), 1.0, kind='AREA')
    K.counter((0, 1.2, 0), w=7)
    for x in (-2.0, -0.6, 0.8, 2.2):
        K.stool((x, 0.25, 0))
    T.picture('menu', paint2d.sign('FRIED CHICKEN\nDINNER 35¢', 900, 600, bg=(250, 240, 210), fg=(150, 30, 25), border=(150, 30, 25)),
              1.8, 1.2, loc=(1.8, 7.85, 2.2), frame=(90, 55, 30))


def s_calendar(T, S):
    """Then, in 1956 — inside the café: push from the old man reading to the wall calendar."""
    interior(T)
    K.calendar((-1.6, 7.84, 2.1), 'JUNE', '1956', year='1956')
    c = T.Toon('sanders', OLD, at=(1.3, 2.3, 0))
    c.pose(S.t0, 'hold').expr(S.t0, 'neutral').look(S.t0, -15, 15)
    T.picture('paper', paint2d.newspaper('THE CORBIN TIMES', 'NEW\nHIGHWAY', 'U.S. 75 ROUTE FIXED', 'JUNE 1956'), 0.5, 0.65, loc=(0, -0.6, 1.25), rot=(math.radians(-20), 0, 0), parent=c.root)
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (2.6, -1.6, 1.7), (1.3, 2.3, 1.6)).key(S.u(0.5), (0.2, 1.0, 2.0), (-1.4, 7.8, 2.1), lens=40).key(S.t1, (-0.4, 3.6, 2.1), (-1.6, 7.84, 2.1), lens=45)


def s_paper(T, S):
    """…plans are announced for a new highway — the front page fills the frame, then drops to show his face."""
    interior(T)
    c = T.Toon('sanders', OLD, at=(0, 2.3, 0))
    c.expr(S.t0, 'neutral').look(S.t0, 0, 8)
    paper = T.picture('paper', paint2d.newspaper('THE CORBIN TIMES', 'NEW HIGHWAY\nWILL BYPASS\nCORBIN', 'Route to run miles west of town', 'JUNE 1956'),
                      0.75, 0.98, loc=(0, -0.55, 1.75), rot=(math.radians(-6), 0, 0), parent=c.root)
    t_hw = S.at('highway')
    c.pose(S.t0, 'holdup')
    T.key(paper, 'location', S.t0, (0, -0.55, 1.75))
    T.key(paper, 'location', t_hw + 0.2, (0, -0.55, 1.75))
    T.key(paper, 'location', t_hw + 0.55, (0, -0.6, 1.2))
    c.pose(t_hw + 0.2, 'holdup').pose(t_hw + 0.55, 'hold')
    c.expr(t_hw + 0.4, 'shock').sweat(t_hw + 0.7, 1.2)
    cam = T.Cam(lens=35, fstop=2.8)
    cam.key(S.t0, (0.15, 0.6, 1.78), (0, 1.75, 1.75), roll=-6).key(t_hw + 0.2, (0.05, 0.95, 1.78), (0, 1.75, 1.75), roll=-3).key(S.t1, (0.25, 0.4, 1.9), (0, 2.3, 1.9), roll=4)


def s_highway(T, S):
    """…that will skip his town — high wide: cars race along the new highway far off; his road lies empty."""
    day(T)
    cafe_lot(T, closed=False, seed=8)
    K.road([(-80, -9), (-30, -8.5), (0, -8), (30, -9), (80, -12)], width=6)
    K.road([(-120, -40), (-40, -36), (40, -34), (120, -38)], width=10, color=(60, 60, 64))
    for i, (x0, col) in enumerate([(-90, (200, 50, 40)), (-60, (60, 110, 160)), (-120, (240, 200, 60)), (-30, (80, 150, 90))]):
        car = K.car((x0, -36, 0), yaw=math.radians(90), color=col, s=1.4)
        T.key(car, 'location', S.t0, (x0 + 40, -36 - 2.5 * (i % 2), 0), 'LINEAR')
        T.key(car, 'location', S.t1, (x0 + 110, -35 - 2.5 * (i % 2), 0), 'LINEAR')
    K.tumbleweed(S.t0, S.t1, (-12, -7), (10, -9), 0.45)
    cam = T.Cam(lens=22, fstop=11, dof=False)
    cam.key(S.t0, (9, 20, 22), (0, -20, 0)).key(S.t1, (4, 18, 18), (-3, -24, 0))


def s_empty(T, S):
    """Customers disappear — the empty café; the clock races; he waits alone, sweating."""
    interior(T, lamp=False)
    K.wall_clock((2.6, 7.86, 2.7), t0=S.t0, t1=S.t1 + 2)
    c = T.Toon('sanders', OLD, at=(0.4, 2.1, 0))
    c.pose(S.t0, 'hips').expr(S.t0, 'worried').look(S.t0, -20, 0).look(S.u(0.5), 25, 5).sweat(S.u(0.35), 1.1)
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (-3.8, -3.2, 1.3), (0.2, 1.5, 1.4), kind='LINEAR').key(S.t1, (-1.6, -3.6, 1.2), (0.6, 1.6, 1.5), kind='LINEAR')


def s_sold(T, S):
    """He sells the café — a SOLD sign; he hands the keys to the buyer."""
    day(T, evening=True)
    cafe_lot(T, closed=True, seed=9)
    sold = T.picture('sold', paint2d.sign('SOLD', 600, 300, bg=(250, 245, 230), fg=(180, 30, 30), border=(180, 30, 30)), 1.0, 0.5, loc=(2.6, 0.2, 1.5), rot=(0, 0, math.radians(-10)))
    T.prop('soldpost', T._box((0.1, 0.1, 1.5), off=(0, 0.05, 0.75)), (140, 100, 60), loc=(2.6, 0.2, 0))
    c = T.Toon('sanders', OLD, at=(-0.55, -0.4, 0), yaw=math.radians(-70))
    b = T.Toon('buyer', BUYER, at=(0.6, -0.6, 0), yaw=math.radians(70))
    t = S.at('sells')
    c.expr(S.t0, 'sad').pose(S.t0, 'idle').pose(t, 'reach')
    b.expr(S.t0, 'smug').pose(S.t0, 'hips').pose(t + 0.15, 'reach').expr(t + 0.4, 'grin')
    keys = T.prop('keys', T._box((0.05, 0.02, 0.12)), (220, 180, 60), loc=(0.08, -0.9, 1.45), rough=0.3, ol=0.006)
    cam = T.Cam(lens=30, fstop=3.2)
    cam.key(S.t0, (0.6, -5.2, 1.5), (0.0, -0.5, 1.6)).key(S.t1, (-0.2, -4.3, 1.35), (0.05, -0.6, 1.55))


def s_porch(T, S):
    """Most people would retire — two old men rock on a porch, slow slide past."""
    day(T, evening=True)
    T.ground(140, (176, 150, 112), (140, 115, 85), 'noise', 0.35)
    K.building((0, 3, 0), w=7, d=5, h=3.0, wall=(225, 215, 195), trim=(90, 110, 80), roof=(80, 70, 60), windows=2, door=True, porch=True)
    for i, x in enumerate((-1.3, 1.3)):
        ch = K.rocking_chair((x, 1.6, 0.15), yaw=math.radians(180))
        r = T.Toon(f'retiree{i}', RETIREE | ({'hat': 'cowboy'} if i else {}), at=(0, 0.05, 0.3), yaw=0)
        r.root.parent = ch
        r.root.location = (0, 0.0, 0.25)
        r.root.rotation_euler = (0, 0, math.radians(180))
        r.stance(S.t0, 'sit').pose(S.t0, 'hips' if i else 'idle').expr(S.t0, 'smug' if i else 'happy')
        for k in range(8):
            T.key(ch, 'rotation_euler', S.t0 + k * 0.45, (math.radians(7 if (k + i) % 2 else -5), 0, math.radians(180)))
    cam = T.Cam(lens=30, fstop=4)
    cam.key(S.t0, (-3.0, -3.6, 1.5), (-0.4, 1.6, 1.4), kind='LINEAR').key(S.t1, (1.6, -3.9, 1.6), (0.6, 1.6, 1.4), kind='LINEAR')


def s_instead(T, S):
    """Instead, he takes his recipe… — low angle: he lifts the pressure cooker, determined."""
    day(T, evening=True)
    cafe_lot(T, closed=True, seed=10)
    c = T.Toon('sanders', OLD, at=(0, 0, 0))
    t = S.at('instead')
    c.expr(S.t0, 'sad').pose(S.t0, 'carry').expr(t + 0.1, 'determined').pose(t + 0.3, 'cheer').look(S.t0, 0, 12).look(t + 0.3, 0, -8)
    pot = K.pot((0, -0.62, 1.0), parent=c.root)
    T.key(pot, 'location', S.t0, (0, -0.62, 0.92))
    T.key(pot, 'location', t + 0.3, (0, -0.25, 2.85))
    cam = T.Cam(lens=22, fstop=3.5)
    cam.key(S.t0, (0.7, -2.4, 0.5), (0, 0, 1.6)).key(S.t1, (0.35, -1.8, 0.65), (0, 0, 1.8))


def _car_with(T, cast, loc, yaw):
    car = K.car(loc, yaw=yaw, color=(235, 235, 228))
    for o in list(T.bpy.data.objects):
        if o.parent == car and o.name.startswith(('cabin', 'windows')):
            o.hide_render = True
            for ch in o.children:
                ch.hide_render = True
    c = T.Toon('sanders', cast)
    c.root.parent = car
    c.root.location = (-0.38, 0.35, 0.25)
    c.stance(0, 'sit').pose(0, 'work').expr(0, 'determined')
    return car, c


def s_road(T, S):
    """…on the road — the camera sits on the asphalt; his car roars past."""
    day(T, evening=True)
    T.ground(400, (176, 150, 112), (140, 115, 85), 'noise', 0.2)
    K.road([(-200, 0), (0, 0), (200, 0)], width=7)
    K.hills(700, 30, 26, 0.008, (120, 165, 80), (80, 125, 55), center=(0, 0))
    for i in range(14):
        K.tree((-60 + i * 9, 12 + (i % 3) * 5, 0), 1.2 + 0.2 * (i % 3), color=(85, 140, 65), seed=i)
    car, c = _car_with(T, OLD, (-30, -1.6, 0), math.radians(90))
    T.key(car, 'location', S.t0, (-26, -1.6, 0), 'LINEAR')
    T.key(car, 'location', S.t1, (14, -1.6, 0), 'LINEAR')
    cam = T.Cam(lens=18, fstop=4)
    cam.key(S.t0, (3, -4.2, 0.35), (-14, -1.6, 1.0)).key(S.u(0.75), (3, -4.2, 0.35), (2, -1.6, 1.2)).key(S.t1, (3, -4.0, 0.4), (12, -1.6, 1.2))


def s_drive(T, S):
    """He drives from restaurant to restaurant — tracking beside the car as roadside diners slide by."""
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
    car, c = _car_with(T, OLD, (-22, -1.6, 0), math.radians(90))
    T.key(car, 'location', S.t0, (-18, -1.6, 0), 'LINEAR')
    T.key(car, 'location', S.t1, (52, -1.6, 0), 'LINEAR')
    cam = T.Cam(lens=30, fstop=6)
    cam.key(S.t0, (-15, -8.5, 2.2), (-18, -1.0, 1.4), kind='LINEAR').key(S.t1, (55, -8.5, 2.2), (52, -1.0, 1.4), kind='LINEAR')


def s_cook(T, S):
    """…cooking for the owners — a restaurant kitchen: steam, a bite, a face that lights up."""
    interior(T, lamp=True)
    c = T.Toon('sanders', OLD, at=(-0.9, 2.2, 0))
    o = T.Toon('owner', OWNER, at=(0.9, 2.0, 0), yaw=math.radians(-35))
    pot = K.pot((-0.9, 1.45, 1.12))
    plate = K.chicken_plate((0.5, 1.2, 1.12))
    t = S.at('owners')
    c.pose(S.t0, 'work').expr(S.t0, 'determined').look(S.t0, 15, 15).pose(S.u(0.5), 'present').expr(S.u(0.5), 'smug')
    o.pose(S.t0, 'hold').expr(S.t0, 'neutral').look(S.t0, -20, 10).expr(S.u(0.45), 'shock').steam(S.u(0.45), 2, 0.5).expr(t + 0.25, 'happy').pose(t + 0.25, 'cheer')
    cam = T.Cam(lens=30, fstop=2.6)
    cam.key(S.t0, (-0.6, -1.4, 1.5), (-0.9, 1.45, 1.25)).key(S.t1, (1.4, -2.6, 1.9), (0.2, 1.8, 1.7))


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
    """It works — they grin; a line of customers stretches out the door."""
    day(T)
    T.ground(140, (176, 150, 112), (140, 115, 85), 'noise', 0.35)
    T.scatter('gravel', 300, (-12, 12, -8, 3.5), 0.03, 0.09, [(200, 180, 150), (160, 140, 115)], seed=11)
    K.hills(500, 40, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    K.building((0, 4, 0), w=9, d=7, h=3.3, wall=(240, 228, 200), trim=(40, 110, 170), roof=(60, 70, 90), windows=3, sign='DINER',
               sign_color=((40, 110, 170), (255, 250, 235)), porch=True)
    o = T.Toon('owner', OWNER, at=(-1.2, 1.2, 0))
    c = T.Toon('sanders', OLD, at=(0.0, 1.0, 0))
    o.pose(S.t0, 'cheer').expr(S.t0, 'grin')
    c.pose(S.t0, 'hips').expr(S.t0, 'smug').shades(S.t0 + 0.5)
    for i in range(7):
        g = T.Toon(f'cust{i}', dict(coat=[(150, 60, 60), (60, 100, 150), (90, 130, 80), (200, 160, 60)][i % 4], outfit=['shirt', 'jacket', 'vest'][i % 3],
                   hat=[None, 'bowler', 'cap'][i % 3], hair=[(60, 40, 30), (150, 110, 60), (30, 30, 30)][i % 3]), at=(1.4 + i * 0.95, 0.6 - i * 0.55, 0), yaw=math.radians(-60))
        g.expr(S.t0, ['happy', 'neutral', 'shock'][i % 3]).pose(S.t0, ['idle', 'hips', 'hold'][i % 3])
    cam = T.Cam(lens=26, fstop=5)
    cam.key(S.t0, (0.2, -2.4, 1.6), (-0.4, 1.0, 1.7)).key(S.t1, (2.5, -6.5, 2.6), (2.0, 0.0, 1.5))


def s_signup(T, S):
    """Restaurant after restaurant signs up — down a main street, each sign lights up as we pass."""
    day(T)
    T.ground(400, (150, 145, 140), (120, 115, 110), 'noise', 0.3)
    K.road([(-100, 0), (100, 0)], width=8, dashes=True)
    for i in range(7):
        b = K.building((-10 + i * 9, 7, 0), w=8, d=5, h=3.2 + (i % 2) * 0.8, wall=[(240, 228, 200), (225, 210, 230), (210, 230, 220)][i % 3],
                       trim=[(170, 45, 40), (40, 110, 170), (40, 130, 80)][i % 3], roof=(80, 60, 50), windows=3, glow=True)
        p = paint2d.sign("SANDERS' RECIPE\nFRIED CHICKEN", 1200, 400, bg=(190, 35, 30), fg=(255, 245, 220), border=(255, 220, 90))
        sgn = T.picture(f'banner{i}', p, 3.6, 1.2, loc=(-10 + i * 9, 6.8, 4.5 + (i % 2) * 0.8), emit=2.5)
        ton = S.t0 + max(0.1, (-10 + i * 9 + 4) / 54 * (S.t1 - S.t0))
        T.key(sgn, 'scale', ton - 0.01, (0, 0, 0), 'CONSTANT')
        T.key(sgn, 'scale', ton + 0.18, (1, 1, 1))
    cam = T.Cam(lens=24, fstop=8)
    cam.key(S.t0, (-14, -6, 2.0), (-6, 6, 3.0), kind='LINEAR').key(S.t1, (40, -6, 2.6), (48, 6, 3.5), kind='LINEAR')


def office(T):
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -140, 3.0, (255, 230, 200))
    K.room(10, 8, 3.4, wall=(200, 215, 205), wall2=(110, 70, 45), floor=(120, 80, 50), floor_tex='wood')
    T.lamp((0, 2.0, 3.25), 220, (255, 225, 180), 2.0, kind='AREA')
    K.desk((0, 1.6, 0), w=2.8)
    K.calendar((2.2, 6.84, 2.1), 'MARCH', '1964', year='1964')


def s_office(T, S):
    """In 1964, he sells the company — the signing: a pen, a contract, men in suits."""
    office(T)
    T.picture('contract', paint2d.sign('AGREEMENT\nOF SALE', 600, 800, bg=(250, 248, 240), fg=(40, 40, 50), border=None, font='bold'), 0.42, 0.56,
              loc=(0, 1.35, 1.06), rot=(math.radians(-90), 0, 0))
    c = T.Toon('sanders', OLD, at=(0, 2.45, 0))
    e1 = T.Toon('exec1', EXEC, at=(-1.45, 2.3, 0), yaw=math.radians(-25))
    e2 = T.Toon('exec2', EXEC | {'coat': (90, 60, 50), 'glasses': False}, at=(1.45, 2.3, 0), yaw=math.radians(25))
    c.pose(S.t0, 'work').expr(S.t0, 'determined')
    e1.pose(S.t0, 'present').expr(S.t0, 'grin')
    e2.pose(S.t0, 'hips').expr(S.t0, 'smug')
    t = S.at('company')
    cam = T.Cam(lens=26, fstop=3)
    cam.key(S.t0, (1.3, -1.6, 1.9), (0, 1.9, 1.45), roll=5).key(S.t1, (0.4, -0.7, 1.7), (0, 1.9, 1.55), roll=-3)


def s_money(T, S):
    """…for $2 million — the case clicks open on stacks of cash; his face; shades on."""
    office(T)
    t = S.at('$2')
    case = K.briefcase((0, 1.35, 1.06), open_t=t + 0.05)
    c = T.Toon('sanders', OLD, at=(0, 2.45, 0))
    c.pose(S.t0, 'work').expr(S.t0, 'neutral').expr(t + 0.3, 'shock').expr(S.at('million') + 0.2, 'happy').shades(S.at('million') + 0.6)
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (0.1, -0.1, 2.0), (0, 1.35, 1.15)).key(t + 0.5, (0.05, 0.25, 1.95), (0, 1.4, 1.2)).key(S.t1, (0.2, 0.1, 2.05), (0, 2.45, 1.9))


def s_sunset(T, S):
    """A man who started over at 65 — on a hill at sunset beside his car; a slow orbit, low."""
    T.sky((90, 110, 180), (255, 160, 100), 1.0)
    T.sun(6, -80, 3.5, (255, 170, 100), angle=3)
    K.hills(600, 25, 20, 0.009, (110, 140, 70), (80, 110, 50), center=(0, 0))
    T.ground(120, (120, 150, 75), (90, 120, 55), 'noise', 0.3)
    K.road([(-100, 3.2), (100, 3.2)], width=6)
    car = K.car((2.6, 3.2, 0), yaw=math.radians(100), color=(235, 235, 228))
    c = T.Toon('sanders', OLD, at=(0, 0, 0), yaw=math.radians(10))
    c.pose(S.t0, 'hips').expr(S.t0, 'smug').look(S.t0, -10, -5)
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (-2.2, -2.6, 0.6), (0, 0, 1.7)).key(S.t1, (1.2, -3.2, 0.7), (0, 0, 1.8))


def s_billboard(T, S):
    """…became the face of Kentucky Fried Chicken — crane up from him to his own face on a billboard."""
    day(T, evening=True)
    T.ground(300, (176, 150, 112), (140, 115, 85), 'noise', 0.3)
    K.road([(-100, -4), (100, -4)], width=7)
    K.billboard((0, 4, 0), paint2d.portrait_board(OLD, 'KENTUCKY\nFRIED\nCHICKEN'), w=10, h=5)
    c = T.Toon('sanders', OLD, at=(0, -1.0, 0), yaw=math.radians(180))
    c.pose(S.t0, 'hips').expr(S.t0, 'happy').look(S.t0, 0, -25)
    t = S.at('face')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (0.6, -3.6, 1.2), (0, -1.0, 1.9)).key(t, (0.3, -6.5, 3.0), (0, 2.0, 4.5)).key(S.t1, (0, -11, 5.0), (0, 4, 5.4))


def s_end(T, S):
    """Every legend has a beginning — back to the little café at golden hour (the loop to the start)."""
    day(T, evening=True)
    cafe_lot(T, closed=False, seed=12)
    y = T.Toon('sanders', YOUNG, at=(0.2, 1.0, 0))
    y.pose(S.t0, 'wave').expr(S.t0, 'happy')
    for k in range(6):
        y.pose(S.t0 + 0.3 * k + 0.15, 'wave' if k % 2 else 'cheer')
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (1.0, -9.0, 1.6), (0, 3.0, 2.6)).key(S.t1, (0.4, -4.6, 1.5), (0, 3.5, 3.4))


SHOTS = [
    shot(0.0, s_hook),
    shot(1.42, s_closed, trans='whip'),
    shot(3.14, s_check, trans='cut', sfx=[{'t': 6.34, 'type': 'paper', 'gain': 0.5}]),
    shot(7.75, s_town, trans='dissolve', sfx=[{'t': 8.0, 'type': 'honk', 'gain': 0.25}]),
    shot(10.85, s_serve, trans='whip', sfx=[{'t': 11.9, 'type': 'sizzle', 'gain': 0.4}]),
    shot(16.30, s_calendar, trans='whip'),
    shot(18.65, s_paper, trans='cut', sfx=[{'t': 18.7, 'type': 'paper', 'gain': 0.5}, {'t': 20.6, 'type': 'gasp', 'gain': 0.4}]),
    shot(20.90, s_highway, trans='whip', sfx=[{'t': 21.3, 'type': 'horn', 'gain': 0.25}]),
    shot(22.70, s_empty, trans='cut', sfx=[{'t': 22.8, 'type': 'tick', 'gain': 0.4}, {'t': 23.4, 'type': 'crickets', 'gain': 0.35}]),
    shot(24.35, s_sold, trans='whip', sfx=[{'t': 24.5, 'type': 'stamp', 'gain': 0.5}]),
    shot(26.15, s_porch, trans='cut', sfx=[{'t': 26.4, 'type': 'squeak', 'gain': 0.25}]),
    shot(27.80, s_instead, trans='whip', sfx=[{'t': 28.15, 'type': 'riser', 'gain': 0.35}]),
    shot(29.55, s_road, trans='cut', sfx=[{'t': 30.4, 'type': 'whoosh', 'gain': 0.5}]),
    shot(31.30, s_drive, trans='whip'),
    shot(33.75, s_cook, trans='whip', sfx=[{'t': 33.9, 'type': 'sizzle', 'gain': 0.4}]),
    shot(35.45, s_coins, trans='cut', sfx=[{'t': 36.2 + i * 0.32, 'type': 'coins', 'gain': 0.25} for i in range(7)]),
    shot(38.75, s_works, trans='whip', sfx=[{'t': 38.95, 'type': 'cheer', 'gain': 0.4}]),
    shot(40.15, s_signup, trans='whip', sfx=[{'t': 40.4 + i * 0.3, 'type': 'ding', 'gain': 0.3} for i in range(7)]),
    shot(42.50, s_office, trans='dissolve', sfx=[{'t': 44.6, 'type': 'pen', 'gain': 0.4}]),
    shot(44.95, s_money, trans='cut', sfx=[{'t': 45.1, 'type': 'click', 'gain': 0.5}, {'t': 45.9, 'type': 'sparkle', 'gain': 0.4}]),
    shot(47.55, s_sunset, trans='dissolve'),
    shot(49.90, s_billboard, trans='whip', sfx=[{'t': 51.3, 'type': 'braam', 'gain': 0.35}]),
    shot(54.80, s_end, trans='dissolve'),
]
