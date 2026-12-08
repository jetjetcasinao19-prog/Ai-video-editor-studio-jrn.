"""Broke at 65: How KFC Started — 2.5D: the channel's own 2D stickmen (styles/toon/character.mjs)
standing in real-3D Blender sets, filmed the way the big stickman-explainer shorts are filmed.

From the frame-level study (content/research/ricks-clips-study.md): every shot moves, smoothly;
2–3 s a shot; low and wide lenses close to the faces, a foreground figure filling half the frame;
worm's-eye, bird's-eye, dutch angles, macro inserts, over-the-shoulder (a blurred head in front),
framed through a doorway, lens zooms in and out and one dolly zoom on the shock; whip pans and the
odd dissolve for a time jump; the last shot lands on the first frame so the short loops; real sunlight and shadows; small 1–2 word captions and no other overlays — all text lives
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
    samples=6,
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
            sign_color=((185, 35, 30), (255, 244, 220)), porch=True, chimney=True, smoke=True, vane=True, seed=7)


# ---- sets ----
def day(T, evening=False, seed=3, clouds=True):
    """Sky, sun, puffy clouds and the distance haze that layers the far hills."""
    if evening:
        T.sky((95, 120, 190), (255, 180, 120), 0.9)
        T.sun(14, -55, 3.4, (255, 190, 130), angle=3)
        if clouds:
            T.clouds(18, seed, color=(255, 214, 196), glow=0.55)
            T.clouds(14, seed + 50, color=(255, 222, 210), glow=0.5, radius=(55, 120), z=(38, 85), size=(7, 15))
    else:
        T.sky((105, 160, 230), (250, 222, 180), 1.0)
        T.sun(42, -38, 4.2, (255, 238, 210))
        if clouds:
            T.clouds(18, seed, color=(255, 255, 252), glow=0.42)
            T.clouds(14, seed + 50, color=(255, 255, 252), glow=0.4, radius=(55, 120), z=(38, 85), size=(7, 15))
    T.haze(16, 300, 0.7)


def far(T, seed=1, evening=False, town_yaw=24, keep=None, woods=170):
    """The big picture behind every outdoor set: a ring of woods on the hills, a little town with a church
    steeple and grain silos on the horizon, and two ridgelines fading into the blue Kentucky distance."""
    if evening:
        K.ridge(230, 30, 70, (120, 120, 120), seed=seed)
        K.ridge(330, 52, 90, (150, 130, 150), seed=seed + 1)
    else:
        K.ridge(230, 30, 70, (90, 128, 100), seed=seed)
        K.ridge(330, 52, 90, (120, 148, 165), seed=seed + 1)
    if town_yaw is not None:
        K.town(yaw=town_yaw, radius=165, seed=seed)
    if woods:
        def ok(x, y):
            r = math.hypot(x, y)
            return 46 < r < 110 and (keep is None or keep(x, y))
        K.forest((-110, 110, -110, 110), woods, seed=seed + 3, keep=ok, s=(1.3, 2.4))


def yard_life(T, seed=1, hen_spots=None, flock=True, birds=6):
    """Hens pecking around the lot and a V of birds crossing the sky now and then."""
    K.hens(hen_spots or [(-3.6, -3.2), (-2.3, -4.6), (3.4, -2.4), (4.9, -4.6), (-6.2, -1.2), (2.6, 1.1)], seed=seed)
    if flock:
        K.flock((-90, 70, 30), (90, 110, 42), n=7, period=11.0, seed=seed)


def meadow(T, keep, n=2600, area=(-38, 38, -24, 38), seed=1, evening=False, flowers=True):
    """Grass tufts and a scatter of flowers wherever keep(x, y) says the grass is."""
    def ok(x, y):
        return keep(x, y) and math.hypot(x, y - 6) < 40
    T.tufts('tufts', n, area, color=(150, 180, 80) if not evening else (165, 165, 80), color2=(60, 95, 40), seed=seed, keep=ok)
    if flowers:
        T.flowers('flowers', n // 8, area, seed=seed + 1, keep=ok)


def cafe_lot(T, closed=False, seed=3, bld=None, evening=False, dressing=True, fence=True, hens=None):
    _, grassy = T.lot_ground(160, dirt=(188, 160, 120), dirt2=(126, 100, 72), center=(0, 1.0), r0=9.5, r1=14.5)
    K.building((0, 4, 0), **(bld or CAFE))
    if closed:
        p = paint2d.sign('CLOSED', 700, 300, bg=(250, 245, 230), fg=(170, 30, 30), border=(170, 30, 30))
        T.picture('closed', p, 0.8, 0.34, loc=(0, 3.85, 1.75), rot=(0, math.radians(4), 0))
    K.gas_pump((-5.6, 1.2, 0), yaw=math.radians(20))
    K.gas_pump((-7.0, 1.6, 0), color=(40, 90, 160), yaw=math.radians(20))
    T.scatter('gravel', 900, (-13, 13, -9, 3.5), 0.025, 0.08, [(200, 180, 150), (160, 140, 115), (225, 210, 185)], seed=seed)
    T.scatter('rocks', 40, (-13, 13, -9, 3.0), 0.12, 0.26, [(150, 140, 128), (175, 165, 150)], seed=seed + 3, ol=0.012,
              avoid=lambda x, y: abs(x) < 3.5 and y > -3)
    ruts(T, [(-14, -9.5), (-9, -6), (-6.8, -2.5), (-6.4, 0.4)])
    ruts(T, [(10, -9.5), (6, -6.5), (2.6, -3.0), (1.6, 0.6)])
    K.hills(500, 40, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    far(T, seed, evening, keep=lambda x, y: abs(y + 8) > 12)
    trees = [(-14, 14), (12, 12), (18, 20), (-20, 22), (7, 26), (-9, 30), (-26, 8), (24, 6), (-30, 30), (30, 28), (0, 34), (-18, 40), (16, 40), (-36, 16), (36, 14)]
    for i, (x, y) in enumerate(trees):
        K.tree((x, y, 0), 1.3 + 0.25 * (i % 3), kind='pine' if i % 4 == 3 else 'round', color=(85, 140, 65) if i % 2 else (105, 150, 60), seed=i)
    if not dressing:
        return
    meadow(T, lambda x, y: grassy(x, y) and not (abs(x) < 6 and 3 < y < 12), seed=seed, evening=evening)
    T.tufts('drytufts', 700, (-13, 13, -9, 3.2), color=(205, 185, 110), color2=(120, 105, 60), h=(0.1, 0.26), seed=seed + 7, blades=8,
            keep=lambda x, y: (abs(x) > 3.2 or y < -4) and noise_patch(x, y))
    K.pole_line([(-12.5, -6), (-12.5, 12), (-12.5, 30), (-12.5, 48), (-12.5, 66)], birds=7, seed=seed)
    K.water_tower((-22, 40, 0), s=1.0, text='CORBIN')
    K.barn((24, 30, 0), yaw=math.radians(-25))
    K.windmill((20.5, 15, 0), 0, 60, s=0.9)
    K.farmhouse((-34, 52, 0), yaw=math.radians(20), seed=seed, detail=False)
    K.fields((-90, 90, 30, 110), n=10, seed=seed, keep=lambda x, y: math.hypot(x, y - 6) > 41 and math.hypot(x + 34, y - 52) > 10
             and abs(x + 12.5) > 2 and math.hypot(x, y) < 115)
    for x, y, yw in ((27.5, 24, 0.3), (29.2, 25.2, 1.2), (26.0, 26.4, 2.0)):
        K.hay_bale((x, y, 0), yaw=yw)
    for x, y, sz in ((-5.2, 3.6, 0.9), (5.2, 3.7, 0.8), (-3.6, 11.5, 1.2), (4.6, 11.8, 1.1)):
        K.bush((x, y, 0), sz, seed=int(x * 10))
    K.barrel((-4.4, 2.7, 0.15))
    K.barrel((-3.75, 3.05, 0.15), color=(110, 80, 55), yaw=1.0)
    K.crate((4.3, 2.5, 0.15))
    K.crate((4.85, 2.95, 0.15), s=0.6, yaw=0.4)
    K.crate((4.4, 2.55, 0.85), s=0.5, yaw=0.2)
    K.bench((2.6, 3.35, 0.15), yaw=0.0)
    K.round_sign((-8.8, 0.6, 0), 'GAS', h=4.2)
    if fence:
        K.fence((7.5, -3, 0), (7.5, 11, 0), n=10)
    K.lamp_post((-3.2, -1.6, 0), glow=evening)
    # the small things: a farm truck by the pumps, a mailbox by the road, cans, a spare tyre, a dog-eared hay bale
    K.pickup((-10.2, 4.6, 0), yaw=math.radians(70), color=(120, 150, 125))
    K.mailbox((4.6, -7.2, 0), yaw=math.radians(-10))
    K.milk_can((5.3, 4.4, 0))
    K.milk_can((5.75, 4.7, 0), color=(185, 185, 190))
    K.tire((-5.2, 4.3, 0), yaw=0.3)
    K.hay_bale((6.2, 1.8, 0), yaw=1.2, s=0.7)
    yard_life(T, seed=seed, hen_spots=hens)


def ruts(T, pts, gap=1.5, color=(140, 112, 82)):
    """Two tyre tracks worn into the dirt along pts."""
    for side in (-1, 1):
        off = []
        for i, (x, y) in enumerate(pts):
            ax, ay = pts[max(i - 1, 0)]
            bx, by = pts[min(i + 1, len(pts) - 1)]
            dx, dy = bx - ax, by - ay
            L = math.hypot(dx, dy) or 1
            off.append((x - dy / L * gap / 2 * side, y + dx / L * gap / 2 * side))
        K.road(off, width=0.34, color=color, dashes=False, z=0.004)


def noise_patch(x, y):
    """True in clumpy patches (so dry grass grows in clusters, not evenly)."""
    return math.sin(x * 0.9 + math.cos(y * 0.7) * 2) + math.cos(y * 1.1 + x * 0.3) > 0.4


def lot_props(T, seed=1):
    """A little life on a lot that is not the café: tufts, bushes, a bench."""
    for x, y, sz in ((-5.0, 3.6, 0.9), (5.0, 3.7, 0.8)):
        K.bush((x, y, 0), sz, seed=seed + int(x))


def interior(T, lamp=True, pendants=True):
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(35, -120, 3.0, (255, 235, 200))
    # 13 m deep from y = -5 (the cameras stay inside it); the back wall stays at y = 8
    K.room(12, 13, 3.6, wall=(244, 228, 192), wall2=None, floor=(186, 52, 44), floor_tex='checker', at=(0, -4, 0))
    _restyle_room(T, 12, 13, 3.6, wall=(244, 228, 192), stripe=(232, 206, 165), floor=((186, 52, 44), (242, 234, 216)), tiles=1.7)
    K.wainscot(12, 13, at=(0, -4, 0), color=(150, 70, 50))
    K.beams(12, 13, 3.6, at=(0, -4, 0))
    K.ceiling_fan((-2.6, 4.2, 3.46))
    K.ceiling_fan((2.6, 4.2, 3.46), t0=0.3)
    if lamp:
        T.lamp((0, 2.0, 3.45), 220, (255, 215, 160), 2.0, kind='AREA')
    T.lamp((-3.5, 0, 2.6), 140, (255, 225, 180), 1.0, kind='AREA')
    T.lamp((0, -3.0, 1.8), 90, (255, 235, 210), 3.0, kind='AREA')  # a soft fill from the camera side for the faces
    K.counter((0, 1.2, 0), w=7)
    for x in (-2.0, -0.6, 0.8, 2.2):
        K.stool((x, 0.25, 0))
    if pendants:
        for x in (-2.6, 0.0, 2.6):
            K.pendant((x, 1.2, 2.75), color=(200, 45, 38), energy=45 if lamp else 15, ceiling=3.55)
    T.picture('menu', paint2d.sign('FRIED CHICKEN\nDINNER 35¢', 900, 600, bg=(250, 240, 210), fg=(150, 30, 25), border=(150, 30, 25)),
              1.8, 1.2, loc=(1.8, 7.85, 2.2), frame=(90, 55, 30))
    K.shelf((-4.3, 7.88, 0), w=2.6, levels=(1.5, 2.05, 2.6), seed=4)
    K.shelf((4.5, 7.88, 0), w=2.2, levels=(1.5, 2.05), seed=6)
    K.framed((-2.2, 7.86, 2.55), 0.7, 0.55, 'hills', seed=5)
    K.window((-5.86, 3.6, 2.0), 2.4, 1.5, 'hills', yaw=math.radians(90), seed=7)
    K.window((5.86, 3.6, 2.0), 2.4, 1.5, 'hills', yaw=math.radians(-90), seed=9)
    K.cash_register((2.9, 1.25, 1.12))
    for x in (-5.3, 5.3):
        K.plant((x, 7.0, 0), 1.0, seed=int(x + 9))
    K.back_kitchen(-2.9, 3.2, 7.45, steam_on=lamp)
    K.counter_clutter(1.58, 1.12, xs=(-3.1, 1.45))
    for x in (-4.75, 4.75):
        K.booth((x, 3.6, 0))
    K.jukebox((-5.3, 6.0, 0), yaw=math.radians(90))
    K.motes((-5.6, -3.6, 2.4, 4.8, 1.0, 2.9), n=30, seed=1)
    K.motes((3.6, 5.6, 2.4, 4.8, 1.0, 2.9), n=30, seed=2)
    K.motes((-3.2, 3.2, 0.4, 2.2, 1.6, 2.7), n=24, seed=3)


def _restyle_room(T, w, d, h, wall, stripe, floor, tiles):
    """Wallpaper stripes on the walls and checker tiles on the floor of the room() just built."""
    wm = T.paint('paper', wall, rough=0.85, tex='stripes', color2=stripe, scale=9)
    fm = T.paint('tiles', floor[0], rough=0.35, tex='checker', color2=floor[1], scale=tiles) if floor else None
    for ob in T.bpy.data.objects:
        if ob.type != 'MESH' or not ob.parent or not ob.parent.name.startswith('room'):
            continue
        if ob.name.startswith(('back', 'side')) and wm:
            ob.data.materials.clear()
            ob.data.materials.append(wm)
        elif ob.name.startswith('floor') and fm:
            ob.data.materials.clear()
            ob.data.materials.append(fm)


def office(T):
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(30, -140, 3.0, (255, 230, 200))
    K.room(10, 11, 3.4, wall=(200, 215, 205), wall2=None, floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))  # back wall at y = 7
    _restyle_room(T, 10, 11, 3.4, wall=(206, 220, 208), stripe=(186, 204, 190), floor=None, tiles=0)
    K.wainscot(10, 11, at=(0, -3, 0), color=(110, 70, 45))
    K.beams(10, 11, 3.4, at=(0, -3, 0), color=(95, 62, 40))
    T.lamp((0, 2.0, 3.25), 200, (255, 225, 180), 2.0, kind='AREA')
    T.lamp((0, -2.5, 1.8), 80, (255, 235, 210), 3.0, kind='AREA')
    K.desk((0, 1.6, 0), w=2.8)
    K.desk_lamp((-1.05, 1.95, 1.05))
    K.calendar((2.2, 6.84, 2.1), 'MARCH', '1964', year='1964')
    K.window((-2.3, 6.88, 2.0), 2.4, 1.6, 'city', seed=4)
    K.shelf((3.9, 6.88, 0), w=1.6, levels=(0.5, 1.0, 1.5, 2.0, 2.5), seed=8, items='books')
    for sx in (-0.85, 0.85):  # the bookcase: two sides, a top, a back
        T.prop('bcside', T._box((0.05, 0.36, 2.8), off=(sx, -0.18, 1.4)), (100, 65, 40), loc=(3.9, 6.9, 0), tex='wood', scale=5, ol=0.01)
    T.prop('bctop', T._box((1.8, 0.4, 0.06), off=(0, -0.18, 2.82)), (100, 65, 40), loc=(3.9, 6.9, 0), tex='wood', scale=5, ol=0.01)
    T.prop('bcback', T._box((1.7, 0.03, 2.8), off=(0, -0.02, 1.4)), (80, 52, 32), loc=(3.9, 6.9, 0), tex='wood', scale=5, ol=0.0)
    K.plant((-4.3, 6.2, 0), 1.3, seed=3)
    K.framed((-4.88, 3.4, 2.1), 1.0, 0.75, 'sunset', seed=6, yaw=math.radians(90))
    K.framed((4.88, 3.0, 2.1), 1.0, 0.75, 'hills', seed=8, yaw=math.radians(-90))
    K.rug((0, 2.2, 0), 4.2, 3.0, seed=2)
    K.filing_cabinet((-4.5, 4.6, 0), yaw=math.radians(90))
    K.coat_rack((4.3, 5.3, 0))
    K.desk_things((0, 1.6, 1.05))
    K.radiator((-2.3, 6.72, 0), w=1.4)
    K.blinds((-2.3, 6.88, 2.0), 2.4, 1.6, down=0.4)
    K.wall_clock((0.5, 6.86, 2.75))
    K.motes((-3.6, -1.0, 4.0, 6.6, 1.2, 2.8), n=30, seed=5)


CHECK = lambda: paint2d.check('HARLAND SANDERS', '$105.00')  # noqa: E731


# ---- shots ----
# The opening frame. The last shot lands on exactly this picture, so the video loops without a seam.
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.7, -1.9, 0.45), (0, 0.2, 1.65), 20


def hook_set(T, S):
    day(T, evening=True)
    T.clouds(3, 91, color=(255, 222, 210), glow=0.5, arc=(-30, 0), radius=(40, 60), z=(42, 62), size=(6, 10))
    cafe_lot(T, closed=True, evening=True)
    c = T.Actor('sanders', SANDERS, at=(0, 0.2, 0), res=1.6, seed=1.618)
    c.pose(S.t0, 'hold').hold(S.t0, 'check').mood(S.t0, 'sad').look(S.t0, 0.25)
    return T.Cam(lens=LOOP_LENS, fstop=3.2)


def s_hook(T, S):
    """At 65 — worm's-eye push-in: the old man stares at the check, his shut café behind him."""
    cam = hook_set(T, S)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.35, -1.35, 0.6), (0, 0.2, 1.75))


def s_closed(T, S):
    """…he lost his business — wide: he trudges out of his shut café toward us; slow dolly back."""
    day(T, evening=True)
    cafe_lot(T, closed=True, evening=True)
    c = T.Actor('sanders', SANDERS, at=(0.0, 3.2, 0))
    c.mood(S.t0, 'sad').look(S.t0, 0.35).walk(S.t0, S.t1 + 0.3, [(0.0, 3.2), (0.5, 1.4), (0.8, 0.2)])
    cam = T.Cam(lens=26, fstop=5)
    cam.key(S.t0, (-3.6, -6.2, 1.2), (0.2, 2.2, 1.6), kind='LINEAR').key(S.t1, (-2.0, -6.6, 1.35), (0.6, 1.1, 1.6), kind='LINEAR')


def s_check_macro(T, S):
    """…and was living on a $105 — macro: the check on the porch table, a few coins; he sits behind, blurred."""
    day(T, evening=True)
    cafe_lot(T, closed=True, evening=True)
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
    cafe_lot(T, closed=True, evening=True)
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
    K.road([(14, -8.6), (16, -20), (22, -40), (20, -70)], width=4, color=(172, 146, 108), dashes=False, z=0.01)
    K.signpost((7.5, -5.0, 0), 'CORBIN, KY', yaw=math.radians(-15))
    K.fields((-70, 70, -80, -22), n=10, seed=21, keep=lambda x, y: abs(x - 18 + (y + 8) * 0.1) > 4 and (y < -25 or abs(x) > 40) and abs(y + 8.5) > 5)
    for i, (x, y, yw) in enumerate(((-24, -16, 0.0), (-36, -17, 0.1), (30, -17, -0.1), (42, -18.5, -0.2))):
        K.building((x, y, 0), w=6, d=5, h=2.8, wall=[(235, 230, 215), (215, 225, 235), (240, 220, 205)][i % 3], trim=(90, 110, 80),
                   roof=(95, 70, 60), windows=2, yaw=math.pi + yw, signs=0, seed=30 + i)
    truck = K.pickup((40, -9.8, 0), yaw=math.radians(-90), color=(190, 70, 50))
    T.key(truck, 'location', S.t0, (40, -9.8, 0), 'LINEAR')
    T.key(truck, 'location', S.t1 + 0.4, (14, -9.3, 0), 'LINEAR')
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
    K.steam((0.6, 1.4, 1.35), seed=11)
    K.steam((-1.2, 1.3, 1.35), seed=12)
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
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (0.15, 0.55, 1.86), (0, 1.75, 1.85), roll=-6).key(t_hw + 0.2, (0.05, 0.85, 1.86), (0, 1.75, 1.85), roll=-3)
    cam.vertigo(t_hw + 0.2, S.t1, (0.05, 0.85, 1.8), (0, 2.3, 1.68), 24, 46)   # dolly zoom as the paper drops: the room swells in behind him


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
    K.fields((-90, 90, -32, -12), n=6, seed=31, keep=lambda x, y: abs(y + 8.5) > 4.5 and abs(y + 36) > 6.5 and (abs(x) > 30 or y < -25))
    K.fields((-110, 110, -90, -44), n=10, seed=32, keep=lambda x, y: abs(y + 36) > 6.5)
    trk = K.pickup((-150, -34, 0), yaw=math.radians(90), color=(230, 120, 40), s=1.4)
    T.key(trk, 'location', S.t0, (-105, -34, 0), 'LINEAR')
    T.key(trk, 'location', S.t1, (-40, -34, 0), 'LINEAR')
    c = T.Actor('sanders', SANDERS, at=(1.5, -1.0, 0))
    c.pose(S.t0, 'facepalm').mood(S.t0, 'sad')
    cam = T.Cam(lens=22, fstop=11, dof=False)
    cam.key(S.t0, (9, 20, 22), (0, -20, 0)).key(S.t1, (4, 18, 18), (-3, -24, 0))


def s_empty(T, S):
    """Customers disappear — the empty café; the clock races; he waits alone, sweating."""
    interior(T, lamp=False)
    K.wall_clock((-0.6, 7.86, 2.85), t0=S.t0, t1=S.t1 + 2)
    c = T.Actor('sanders', SANDERS, at=(0.4, 2.1, 0))
    c.pose(S.t0, 'hips').mood(S.t0, 'worried').look(S.t0, -0.3).look(S.u(0.6), 0.3).react(S.u(0.5), 'tremble')
    # shot THROUGH the entry doorway: the dark frame boxes him in, the room stands empty around him
    K.frame_through((-0.57, -2.0, 0), yaw=math.radians(-12), w=3.6, h=3.55, hole=(1.15, 2.2), color=(120, 70, 45), wall=(150, 120, 95))
    cam = T.Cam(lens=32, fstop=4)
    cam.key(S.t0, (-1.2, -4.6, 1.5), (0.4, 2.0, 1.4), kind='LINEAR').key(S.t1, (-1.0, -3.7, 1.45), (0.4, 2.05, 1.45), kind='LINEAR')


def s_sold(T, S):
    """He sells the café — the buyer slaps a SOLD sign on it; push in between the two men."""
    day(T, evening=True)
    cafe_lot(T, closed=True, seed=9, evening=True)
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
    _, grassy = T.lot_ground(160, center=(0, -2.5), r0=4.0, r1=7.5)
    K.building((0, 3, 0), w=7, d=5, h=3.0, wall=(225, 215, 195), trim=(90, 110, 80), roof=(80, 70, 60), windows=2, door=True, porch=True,
               chimney=True, smoke=True, seed=3)
    K.hills(500, 30, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 6))
    far(T, 2, evening=True)
    K.hens([(-2.6, -1.4), (2.9, -2.2), (-4.6, -0.4)], seed=5)
    K.mailbox((3.8, -3.6, 0), yaw=math.radians(-20))
    K.flock((-80, 60, 26), (80, 90, 36), n=5, period=9.0, seed=3)
    meadow(T, lambda x, y: grassy(x, y) and not (abs(x) < 4.2 and y > -0.5), n=1800, seed=6, evening=True)
    for x, y, sz in ((-4.3, 2.4, 1.0), (4.3, 2.5, 0.9), (-6.5, 6, 1.3)):
        K.bush((x, y, 0), sz, seed=int(x * 7))
    for i, (x, y) in enumerate([(-9, 9), (8, 10), (12, 4), (-13, 3), (2, 16)]):
        K.tree((x, y, 0), 1.4, color=(85, 140, 65) if i % 2 else (105, 150, 60), seed=i + 3)
    K.plant((-2.9, 1.25, 0.15), 0.8, seed=2)
    K.plant((2.9, 1.25, 0.15), 0.8, seed=5)
    K.lamp_post((-4.4, 0.4, 0), h=3.6, glow=True)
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
    cafe_lot(T, closed=True, seed=10, evening=True)
    c = T.Actor('sanders', SANDERS, at=(0, -0.9, 0), res=1.6)
    t, tr = S.at('instead'), S.at('recipe')
    c.pose(S.t0, 'fold').mood(S.t0, 'sad').mood(t + 0.1, 'determined').look(t + 0.1, -0.2)
    c.pose(tr - 0.15, 'raise').hold(tr - 0.15, 'recipeup').mood(tr, 'smug').react(tr - 0.1, 'jump', 0.7)
    cam = T.Cam(lens=20, fstop=3.5)
    cam.key(S.t0, (0.8, -3.1, 0.35), (0, -0.9, 1.6)).key(S.t1, (0.35, -2.5, 0.5), (0, -0.9, 2.0), roll=-6)


def _car_with(T, who, loc, yaw, name='driver'):
    car = K.car(loc, yaw=yaw, color=(235, 235, 228))
    for o in list(T.bpy.data.objects):
        if o.parent == car and o.name.startswith(('pillar', 'rail', 'rearpanel', 'rearband', 'roof', 'sidewin', 'rearwin', 'windscreen', 'wsframe')):
            o.hide_render = True
            for ch in o.children:
                ch.hide_render = True
    chrome = T.paint('wschrome', (225, 225, 230), rough=0.2)
    for (sx, sz, ox, oz) in ((1.5, 0.05, 0, 1.52), (1.5, 0.05, 0, 1.06), (0.05, 0.5, -0.75, 1.29), (0.05, 0.5, 0.75, 1.29)):
        T.mesh('wsframe', T._box((sx, 0.05, sz), off=(ox, -0.55, oz)), chrome, parent=car, smooth=False)
    glass = T.paint('wsglass', (200, 225, 240), rough=0.05, spec=0.8)
    glass.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.18
    T.mesh('wsglass', T._box((1.45, 0.02, 0.44), off=(0, -0.55, 1.29)), glass, parent=car, smooth=False)
    T.prop('seatback', T._box((1.45, 0.18, 0.55), off=(0, 0.95, 1.05), bevel=0.06), (150, 40, 35), parent=car, ol=0.012, rough=0.5)
    T.prop('wheelrim', T._cyl(0.17, 0.035, 24, axis='Y'), (30, 30, 32), loc=(-0.38, -0.22, 1.18), rot=(math.radians(-35), 0, 0), parent=car, ol=0.004)
    c = T.Actor(name, who)
    c.root.parent = car
    c.root.location = (-0.38, 0.35, 0.1)
    c.pose(0, {'armF': [1.35, 0.35], 'armB': [1.2, 0.4], 'kneel': True}).mood(0, 'determined')
    return car, c


def s_road(T, S):
    """…on the road — the camera sits on the asphalt; his car roars past."""
    day(T, evening=True)
    T.ground(400, (124, 158, 76), (94, 128, 58), 'ground', 0.06)
    K.road([(-200, 0), (200, 0)], width=11, color=(172, 146, 108), dashes=False, z=0.01)
    K.road([(-200, 0), (0, 0), (200, 0)], width=7)
    K.hills(700, 30, 26, 0.008, (120, 165, 80), (80, 125, 55), center=(0, 0))
    far(T, 4, evening=True, keep=lambda x, y: abs(y) > 14)
    for i in range(14):
        K.tree((-60 + i * 9, 12 + (i % 3) * 5, 0), 1.2 + 0.2 * (i % 3), color=(85, 140, 65), seed=i)
    T.tufts('tufts', 4200, (-70, 50, -26, 26), color=(165, 165, 80), color2=(60, 95, 40), seed=4, keep=lambda x, y: abs(y) > 5.8)
    T.flowers('flowers', 500, (-70, 50, -26, 26), seed=5, keep=lambda x, y: abs(y) > 6.2)
    K.pole_line([(-105, -7.5), (-75, -7.5), (-45, -7.5), (-15, -7.5), (15, -7.5), (45, -7.5), (75, -7.5)], birds=9, seed=14)
    K.forest((-120, 80, 24, 80), 120, seed=14, s=(1.3, 2.3))
    K.farmhouse((-28, 34, 0), yaw=math.radians(-8), seed=2, detail=False)
    K.barn((-12, 40, 0), yaw=math.radians(10))
    for x, y, yw in ((-44, 14, 0.2), (-40, 17, 1.1), (-36, 13.5, 2.3), (6, 15, 0.6)):
        K.hay_bale((x, y, 0), yaw=yw)
    K.mailbox((-8, -6.4, 0), yaw=0.2)
    K.flock((-70, 60, 24), (60, 70, 30), n=7, period=8.0, seed=14)
    K.fence((-60, 8.5, 0), (-20, 8.5, 0), n=16)
    K.fence((-10, 8.5, 0), (30, 8.5, 0), n=16)
    car, c = _car_with(T, SANDERS, (-30, -1.6, 0), math.radians(90))
    c.mood(S.t0, 'smug').look(S.t0, -0.2)
    T.key(car, 'location', S.t0, (-26, -1.6, 0), 'LINEAR')
    T.key(car, 'location', S.t1, (14, -1.6, 0), 'LINEAR')
    cam = T.Cam(lens=18, fstop=4)
    cam.key(S.t0, (3, -4.2, 0.35), (-14, -1.6, 1.0)).key(S.u(0.75), (3, -4.2, 0.35), (2, -1.6, 1.2)).key(S.t1, (3, -4.0, 0.4), (12, -1.6, 1.2))


def s_drive(T, S):
    """He drives from restaurant to restaurant — tracking beside the car as diners slide by."""
    day(T)
    T.ground(500, (130, 170, 85), (95, 135, 60), 'ground', 0.06)
    K.road([(-200, 0), (200, 0)], width=10, color=(172, 146, 108), dashes=False, z=0.01)
    K.road([(-200, 0), (0, 0), (200, 0)], width=7)
    K.hills(700, 30, 20, 0.008, (120, 165, 80), (80, 125, 55), center=(15, 0))
    far(T, 6, keep=lambda x, y: abs(y) > 14)
    T.tufts('tufts', 4500, (-40, 75, -22, 30), seed=7, keep=lambda x, y: abs(y) > 5.3 and not (y > 7.5 and y < 15 and (x + 23.5) % 14 < 7.4))
    T.flowers('flowers', 600, (-40, 75, -22, 30), seed=8, keep=lambda x, y: abs(y) > 5.6 and not (y > 7.5 and y < 15))
    T.tufts('neartufts', 3500, (-25, 65, -9.5, -5.3), seed=17, h=(0.18, 0.42))
    T.flowers('nearflowers', 450, (-25, 65, -9.5, -5.6), seed=18)
    K.pole_line([(-33, 6.2), (-9, 6.2), (15, 6.2), (39, 6.2), (63, 6.2)], birds=8, seed=15)
    K.forest((-60, 110, 26, 90), 140, seed=15, s=(1.3, 2.3))
    for i in range(3):
        K.pickup((-13.5 + i * 28, 6.8, 0), yaw=math.radians(90), color=[(190, 70, 50), (120, 150, 125), (70, 100, 160)][i])
        K.mailbox((-25.5 + i * 28, -6.0, 0))
    K.flock((-40, 70, 26), (110, 60, 30), n=7, period=9.0, seed=15)
    for i in range(6):
        K.bush((-23.0 + i * 14, 8.2, 0), 0.8, seed=i)
        K.bush((-17.0 + i * 14, 8.3, 0), 0.7, seed=i + 20)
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
    # over the shoulder: Sanders from behind fills the left of the frame, soft; the chef is sharp
    c = T.Actor('sanders', SANDERS, at=(-0.8, 0.45, 0), res=1.2, back=True, face=1)
    o = T.Actor('owner', OWNER, at=(0.6, 1.95, 0), face=-1, res=1.4)
    t = S.at('owners')
    c.pose(S.t0, 'hold').hold(S.t0, 'pan').pose(S.u(0.45), 'present').hold(S.u(0.45), None)
    o.pose(S.t0, 'fold').mood(S.t0, 'angry').pose(S.u(0.45), 'hold').hold(S.u(0.45), 'leg').mood(S.u(0.55), 'surprised').mood(t + 0.2, 'laugh').react(t + 0.2, 'jump', 0.6)
    cam = T.Cam(lens=28, fstop=1.1)
    cam.key(S.t0, (-1.05, -1.75, 1.95), (0.55, 1.95, 1.8)).key(S.t1, (-0.85, -1.3, 1.9), (0.55, 1.95, 1.85))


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
    cafe_lot(T, seed=11, fence=False, bld=dict(w=9, d=7, h=3.3, wall=(240, 228, 200), trim=(40, 110, 170), roof=(60, 70, 90), windows=3, sign='DINER',
                                              sign_color=((40, 110, 170), (255, 250, 235)), porch=True))
    o = T.Actor('owner', OWNER, at=(-1.1, 1.2, 0))
    c = T.Actor('sanders', SANDERS, at=(0.1, 0.9, 0))
    o.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(S.t0 + 0.2, 'jump')
    c.pose(S.t0, 'hips').mood(S.t0, 'smug').shades(S.t0 + 0.4).react(S.t0 + 0.4, 'pop')
    for i, who in enumerate(CROWD):
        g = T.Actor(f'cust{i}', who, at=(1.5 + i * 0.95, 0.6 - i * 0.55, 0), face=-1, res=0.7)
        g.pose(S.t0, ['idle', 'hips', 'fold', 'wave', 'idle', 'think', 'cheer'][i]).mood(S.t0, ['happy', 'neutral', 'surprised', 'laugh', 'smug', 'think', 'happy'][i])
    cam = T.Cam(lens=30, fstop=5)
    cam.key(S.t0, (0.2, -2.4, 1.6), (-0.4, 1.0, 1.7)).key(S.t1, (2.5, -6.5, 2.4), (2.0, 0.0, 1.4))
    cam.zoom(S.t0, 30).zoom(S.t1, 20)   # pull back AND zoom out: the room opens up around the cheer


def s_signup(T, S):
    """Restaurant after restaurant signs up — down a main street, each sign lights up as we pass."""
    day(T)
    T.ground(400, (150, 145, 140), (120, 115, 110), 'ground', 0.15)
    K.road([(-100, 0), (100, 0)], width=8, dashes=True)
    K.sidewalk(-30, 70, 4.05, 7.0)
    K.sidewalk(-30, 70, -7.0, -4.05)
    far(T, 8, keep=lambda x, y: abs(y) > 14)
    for i in range(8):
        K.lamp_post((-14.5 + i * 9, 4.6, 0.14), h=3.8)
        K.tree((-14 + i * 9, 16 + (i % 2) * 3, 0), 1.5, color=(85, 140, 65) if i % 2 else (105, 150, 60), seed=i + 30)
    for i in range(7):
        K.building((-10 + i * 9, 7, 0), w=8, d=5, h=3.2 + (i % 2) * 0.8, wall=[(240, 228, 200), (196, 120, 95), (210, 230, 220), (180, 105, 85)][i % 4],
                   trim=[(170, 45, 40), (40, 110, 170), (40, 130, 80)][i % 3], roof=(80, 60, 50), windows=3, glow=True,
                   awning=[(200, 50, 45), (245, 200, 60), (60, 140, 90), (70, 120, 190)][i % 4], walls='brick' if i % 2 else 'siding',
                   flowers=False, signs=1, seed=40 + i)
        K.hydrant((-13.2 + i * 9, 4.5, 0.14)) if i % 2 == 0 else K.trash_can((-13.4 + i * 9, 4.6, 0.14))
        if i % 3 == 1:
            K.bench((-7.0 + i * 9, 6.0, 0.14), yaw=math.radians(180))
        p = paint2d.sign("SANDERS' RECIPE\nFRIED CHICKEN", 1200, 400, bg=(190, 35, 30), fg=(255, 245, 220), border=(255, 220, 90))
        sgn = T.picture(f'banner{i}', p, 3.6, 1.2, loc=(-10 + i * 9, 6.8, 4.5 + (i % 2) * 0.8), emit=2.5)
        ton = S.t0 + max(0.1, (-10 + i * 9 + 4) / 54 * (S.t1 - S.t0))
        T.key(sgn, 'scale', ton - 0.01, (0, 0, 0), 'CONSTANT')
        T.key(sgn, 'scale', ton + 0.18, (1, 1, 1))
        if i % 2 == 0:
            ow = T.Actor(f'owner{i}', [OWNER, CROWD[2], CROWD[1], CROWD[5]][i // 2], at=(-10 + i * 9 - 2.6, 4.2, 0), res=0.6)
            ow.pose(S.t0, 'idle').mood(S.t0, 'neutral').pose(ton, 'cheer').mood(ton, 'laugh').react(ton, 'jump')
    for i, (x, col) in enumerate(((-2, (200, 50, 40)), (24, (60, 110, 160)), (47, (235, 235, 228)))):
        K.car((x, 2.9, 0), yaw=math.radians(-90 if i % 2 else 90), color=col)
    K.forest((-40, 90, 22, 70), 90, seed=16, s=(1.3, 2.2))
    K.flock((-40, 60, 26), (90, 40, 30), n=6, period=8.0, seed=16)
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
    T.clouds(22, 7, color=(255, 196, 176), glow=0.65, z=(10, 34))
    T.clouds(16, 57, color=(255, 205, 190), glow=0.6, radius=(50, 110), z=(36, 80), size=(7, 15))
    T.haze(16, 300, 0.72)
    T.sun_disc(yaw=32, elev=12, size=11, color=(255, 205, 140), glow=(255, 160, 105))  # on the side the light comes from; the orbit brings it into frame
    K.hills(600, 25, 20, 0.009, (110, 140, 70), (80, 110, 50), center=(0, 0))
    far(T, 9, evening=True, town_yaw=-40, keep=lambda x, y: abs(y - 3.2) > 12)
    K.farmhouse((22, 48, 0), yaw=math.radians(-25), seed=9, detail=False)
    K.flock((-60, 120, 30), (60, 140, 40), n=9, period=12.0, seed=9, color=(40, 30, 40))
    T.ground(120, (120, 150, 75), (90, 120, 55), 'ground', 0.08)
    K.road([(-100, 3.2), (100, 3.2)], width=9, color=(172, 146, 108), dashes=False, z=0.01)
    K.road([(-100, 3.2), (100, 3.2)], width=6)
    T.tufts('tufts', 3000, (-26, 26, -24, 24), color=(170, 160, 80), color2=(60, 90, 40), seed=9,
            keep=lambda x, y: abs(y - 3.2) > 4.6 and math.hypot(x, y) > 0.6)
    T.flowers('flowers', 520, (-26, 26, -24, 24), seed=10, keep=lambda x, y: abs(y - 3.2) > 4.8 and math.hypot(x, y) > 0.8)
    K.tree((8.5, 10.5, 0), 1.8, color=(95, 135, 60), seed=4)
    K.fence((-30, 8.0, 0), (-12, 8.0, 0), n=8)
    K.pole_line([(-60, 9.5), (-30, 9.5), (0, 9.5), (30, 9.5), (60, 9.5)], birds=6, seed=9)
    K.car((2.6, 3.2, 0), yaw=math.radians(100), color=(235, 235, 228))
    K.mailbox((-3.4, 6.6, 0), yaw=math.radians(170))
    c = T.Actor('sanders', SANDERS, at=(0, 0, 0), res=1.3)
    c.pose(S.t0, 'hips').mood(S.t0, 'smug').look(S.t0, -0.15).nod(S.at('over'))
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (-2.2, -2.6, 0.6), (0, 0, 1.7)).key(S.t1, (1.2, -3.2, 0.7), (0, 0, 1.8))


def s_billboard(T, S):
    """…became the face of Kentucky Fried Chicken — crane up from him to his own face on a billboard."""
    day(T, evening=True)
    T.ground(300, (124, 158, 76), (94, 128, 58), 'ground', 0.06)
    K.road([(-100, -4), (100, -4)], width=11, color=(172, 146, 108), dashes=False, z=0.01)
    K.road([(-100, -4), (100, -4)], width=7)
    K.hills(600, 45, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    far(T, 11, evening=True, keep=lambda x, y: abs(y + 4) > 14)
    T.tufts('tufts', 3200, (-30, 30, -24, 40), color=(165, 165, 80), color2=(60, 95, 40), seed=11, keep=lambda x, y: abs(y + 4) > 5.6)
    T.flowers('flowers', 500, (-30, 30, -24, 40), seed=12, keep=lambda x, y: abs(y + 4) > 6.0)
    K.pole_line([(-75, 14), (-45, 14), (-15, 14), (15, 14), (45, 14), (75, 14)], birds=8, seed=11)
    K.farmhouse((-26, 40, 0), yaw=math.radians(12), seed=11, detail=False)
    K.fields((-90, 90, 20, 90), n=8, seed=11, keep=lambda x, y: not (abs(x) < 31 and y < 41) and abs(y - 14) > 2 and math.hypot(x + 26, y - 40) > 9)
    K.flock((-70, 70, 30), (70, 90, 44), n=7, period=10.0, seed=11)
    for i, (x, y) in enumerate([(-12, 9), (-17, 16), (13, 11), (19, 18), (-6, 24), (7, 28)]):
        K.tree((x, y, 0), 1.4 + 0.2 * (i % 3), kind='pine' if i % 3 == 2 else 'round', color=(85, 140, 65) if i % 2 else (105, 150, 60), seed=i + 40)
    board = paint2d.board_2d(T.portrait(SANDERS, 'happy', 'idle'), 'KENTUCKY\nFRIED\nCHICKEN')
    K.billboard((0, 4, 0), board, w=10, h=5)
    c = T.Actor('sanders', SANDERS, at=(0, -1.0, 0))
    c.pose(S.t0, 'pointUp').mood(S.t0, 'happy').look(S.t0, 0.2).react(S.at('face'), 'jump', 0.6)
    t = S.at('face')
    cam = T.Cam(lens=24, fstop=5)
    cam.key(S.t0, (0.6, -3.6, 1.2), (0, -1.0, 1.8)).key(t, (0.3, -6.5, 3.0), (0, 2.0, 4.5)).key(S.t1, (0, -11, 5.0), (0, 4, 5.4))
    cam.zoom(S.t0, 24).zoom(t, 24).zoom(S.t1, 34)   # the crane lands, then the lens creeps in on his own face


def s_end(T, S):
    """Every legend has a beginning — back to where it began: crane down from above the shut café
    to the old man with his check, landing on the video's very first frame (the loop)."""
    cam = hook_set(T, S)
    cam.key(S.t0, (3.2, -7.5, 4.6), (0, 0.6, 2.2), lens=32)
    # the last frame (t1 minus one frame) IS frame 1: it eases out onto it, and the hook eases in from it
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)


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
