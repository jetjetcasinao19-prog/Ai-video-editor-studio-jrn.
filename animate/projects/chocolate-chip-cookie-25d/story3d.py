"""The Chocolate Chip Cookie Wasn't an Accident — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with
the Rick's Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every
~1.5 s; macro on a cooling tray, a crash zoom on the "accident", a car whooshing past a roadside billboard, a drone
over Whitman, a swinging inn sign, a rack focus from a diploma, top-down macro on the knife, a spiral into the
mixing bowl, a whip pan across the dining room, a torn calendar page, a cookbook slamming shut, an over-the-shoulder
deal, a tracking shot down the wrapper line, a crane over a map of cookies; all text lives on signs, pages, wrappers
and calendars; the last shot lands on the first frame (loop): "…has a beginning." → "You've heard the chocolate…"

Same voice-over and word timings as ../chocolate-chip-cookie-vox and ../chocolate-chip-cookie-toon. Facts (as
checked there): Ruth Wakefield ran the Toll House Inn in Whitman, Massachusetts; a 1924 graduate of the Framingham
State Normal School (household arts) and a dietitian; she chopped a semi-sweet chocolate bar into cookie dough; the
recipe ("Toll House Chocolate Crunch Cookie") was printed in "Toll House Tried and True Recipes" (1938); the
chocolate company printed it on its packaging in exchange for $1 she said she never got, plus free chocolate for
life; chocolate chips went on sale from 1939 (Smithsonian Magazine). Products stay generic on screen (no logos).
"""
import math

import bpy  # noqa: F401
import paint2d
import scene3d as W
from render import shot

META = dict(
    title="The Chocolate Chip Cookie Wasn't an Accident", slug='chocolate-chip-cookie-25d',
    duration=53.4, voice='../chocolate-chip-cookie-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 108, 'root': 'F', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 5.04, 'mood': 'groove'}, {'from': 5.04, 'to': 17.28, 'mood': 'drive'},
                        {'from': 17.28, 'to': 24.72, 'mood': 'groove'}, {'from': 24.72, 'to': 35.54, 'mood': 'drive'},
                        {'from': 35.54, 'to': 40.26, 'mood': 'groove'}, {'from': 40.26, 'to': 50.8, 'mood': 'triumph'},
                        {'from': 50.8, 'to': 53.4, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
RUTH = dict(outfit='apron', coat='#f4f4f0', shirt='#4a8ad8', hair='curly', hairColor='#3a2a20', skin='white')
RUTH_CHEF = dict(RUTH, hat='chef')
EXEC = dict(outfit='suit', coat='#2e3a5a', shirt='#f4efe4', tie='#c4371f', hair='side', hairColor='#6a6a6a', mustache='thick', glasses='round', skin='white')
DRIVER = dict(outfit='uniform', coat='#6a4a32', hat='cap', hatColor='#4a3222', hair='short', hairColor='#2a1c14', mustache='thick', skin='light')


def GUEST(i):
    k = i % 6
    outfit = ['suit', 'dress', 'vest', 'dress', 'suit', 'jacket'][k]
    coat = ['#4a4038', '#a83a4a', '#5a6a4a', '#3a5a8a', '#6a5a4a', '#8a4a2a'][k]
    hair = ['side', 'bun', 'short', 'curly', 'bald', 'ponytail'][k]
    hc = ['#3a2a1a', '#8a5a2a', '#1b1612', '#c07a2a', '#6a6a6a', '#3a2a1a'][k]
    skin = ['white', 'light', 'tan', 'white', 'brown', 'white'][k]
    hat = ['fedora', None, 'bowler', None, None, None][k]
    d = dict(outfit=outfit, coat=coat, hair=hair, hairColor=hc, skin=skin)
    if hat:
        d.update(hat=hat, hatColor='#3a3028')
    if outfit == 'suit':
        d.update(shirt='#f4efe4', tie=['#c4371f', '#2a4a8a'][i % 2])
    return d


# ---- the loop: the cooling tray by the kitchen window; the first frame and the last ----
SLOT = (1.1715, 5.189, 1.128)  # the empty slot on the cooling tray (cookie_tray slot (2, 0) at (1.05, 5.25, 1.12))
REST = (SLOT[0], SLOT[1], SLOT[2] + 0.0054)  # the hero cookie lying in it
C0 = (SLOT[0], SLOT[1], SLOT[2] + 0.13)  # the hero cookie in the air over it: the first frame and the last
LOOP_EYE, LOOP_AT, LOOP_LENS = (1.0, 4.84, 1.33), (1.17, 5.19, 1.17), 45
PORCH = 0.57  # the inn's porch floor
BOWL = (0.35, 2.55, 0.92)
BOARD = (-0.2, 2.5, 0.94)


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def kitchen(T, S, **kw):
    return W.inn_kitchen(T, seed=3, **kw)


def guests(T, S, spots, mood='happy', pose='idle', hold=None, first=0, h=1.95):
    out = []
    for i, (x, y) in enumerate(spots):
        a = T.Actor(f'guest{first + i}', GUEST(first + i), at=(x, y, 0), h=h + ((first + i) % 3 - 1) * 0.06, face=1 if x < 0 else -1)
        a.pose(S.t0, pose).mood(S.t0, mood)
        if hold:
            a.hold(S.t0, hold)
        out.append(a)
    return out


def fly(T, ob, keys, spin=True):
    """keys: [(t, (x, y, z)), …] — the object flies through them (tumbling if spin)."""
    for i, (t, p) in enumerate(keys):
        T.key(ob, 'location', t, p, 'LINEAR' if 0 < i < len(keys) - 1 else 'BEZIER')
        if spin:
            T.key(ob, 'rotation_euler', t, (i * 1.9, i * 1.1, i * 0.7), 'LINEAR')


def hero(T, S):
    return W.cookie(T, C0, seed=99, name='hero')


# ---- shots ----
def s_hook(T, S):
    """You've heard the chocolate chip cookie… — macro on the cooling tray by the window: a warm cookie drops into the
    one empty slot and settles."""
    kitchen(T, S)
    h = hero(T, S)
    T.key(h, 'location', S.t0 + 0.06, C0)
    T.key(h, 'location', S.t0 + 0.3, REST)
    T.key(h, 'location', S.t0 + 0.36, (REST[0], REST[1], REST[2] + 0.008))
    T.key(h, 'location', S.t0 + 0.42, REST)
    T.key(h, 'rotation_euler', S.t0 + 0.06, (0, 0, 0))
    T.key(h, 'rotation_euler', S.t0 + 0.3, (0, 0, 0.25))
    cam = T.Cam(lens=LOOP_LENS, fstop=1.6)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (1.04, 4.92, 1.29), (1.17, 5.19, 1.15))
    cam.focus(S.t0, C0).focus(S.t0 + 0.32, REST)


def s_accident(T, S):
    """…was an accident. — the myth, in slapstick: Ruth fumbles, the whole bar tumbles out of her hand and splashes into
    the mixing bowl; crash zoom on the bowl."""
    kitchen(T, S)
    W.mixing_bowl(T, BOWL)
    r = T.Actor('ruth', RUTH, at=(-0.55, 3.35, 0), face=1, h=2.0)
    tt = at(S, 'accident', S.t0 + 0.45)
    r.pose(S.t0, 'hold').hold(S.t0, 'knife').mood(S.t0, 'happy')
    r.pose(tt - 0.1, 'raise').hold(tt - 0.1, None).mood(tt - 0.1, 'shout').react(tt - 0.1, 'jump')
    r.mood(tt + 0.6, 'dizzy').react(tt + 0.6, 'shake')
    bar = T._link(bpy.data.objects.new('flybar', None))
    T.prop('flybarbody', T._box((0.16, 0.078, 0.014), bevel=0.003), (66, 36, 22), parent=bar, ol=0.002, rough=0.28)
    T.picture('flybarwrap', W.wrapper_img('front'), 0.17, 0.085, loc=(0.03, 0, 0.009), rot=(math.radians(-90), 0, 0), parent=bar, thick=0.002)
    T.key(bar, 'scale', S.t0, (0, 0, 0), 'CONSTANT')
    T.key(bar, 'scale', tt - 0.1, (1, 1, 1), 'CONSTANT')
    fly(T, bar, [(tt - 0.1, (-0.3, 3.0, 1.5)), (tt + 0.25, (0.05, 2.75, 1.55)), (tt + 0.55, (BOWL[0], BOWL[1], 1.06))])
    for k in range(6):  # a puff of flour
        p = T.prop('puff', T._sphere(0.05), (250, 248, 240), loc=(BOWL[0] + (k - 2.5) * 0.04, BOWL[1], 1.08), ol=0.0, rough=0.9)
        T.key(p, 'scale', S.t0, (0, 0, 0), 'CONSTANT')
        T.key(p, 'scale', tt + 0.55, (0.2, 0.2, 0.2))
        T.key(p, 'scale', tt + 0.85, (1.6, 1.6, 1.3))
        T.key(p, 'scale', tt + 1.3, (0, 0, 0))
        T.key(p, 'location', tt + 0.55, (BOWL[0] + (k - 2.5) * 0.04, BOWL[1], 1.08))
        T.key(p, 'location', tt + 1.3, (BOWL[0] + (k - 2.5) * 0.12, BOWL[1] - 0.05, 1.3 + (k % 2) * 0.1))
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (0.2, 1.1, 1.45), (-0.25, 3.0, 1.35)).key(tt + 0.45, (0.25, 1.35, 1.4), (0.1, 2.8, 1.25), lens=26)
    cam.key(tt + 0.6, (0.3, 1.5, 1.35), (BOWL[0], BOWL[1], 1.05), lens=58).key(S.t1, (0.31, 1.58, 1.34), (BOWL[0], BOWL[1], 1.04), lens=62)
    cam.focus(S.t0, (-0.55, 3.35, 1.5)).focus(tt + 0.5, (BOWL[0], BOWL[1], 1.05))


def s_wasnt(T, S):
    """It wasn't. — record scratch: Ruth folds her arms and stares down the camera; snap zoom to her face."""
    kitchen(T, S)
    W.mixing_bowl(T, BOWL)
    r = T.Actor('ruth', RUTH, at=(-0.55, 3.35, 0), h=2.0)
    r.pose(S.t0, 'fold').mood(S.t0, 'deadpan').react(at(S, 'wasn'), 'nod')
    cam = T.Cam(lens=28, fstop=2.2)
    cam.key(S.t0, (-0.4, 0.9, 1.5), (-0.55, 3.35, 1.45)).key(S.t0 + 0.14, (-0.45, 1.7, 1.62), (-0.55, 3.35, 1.62), lens=48)
    cam.key(S.t1, (-0.46, 1.95, 1.64), (-0.55, 3.35, 1.64), lens=50)
    cam.focus(S.t0, (-0.55, 3.35, 1.6))


def s_thirties(T, S):
    """1930s, — at road level, the reference's low wide whoosh: a 1930s sedan races past the inn's billboard, its
    driver waving out of the window; the camera pans with it, rolling through the move."""
    out = W.toll_house(T, seed=2, car=(S.t0 - 0.5, S.t1 + 0.7))
    cr = out['car']
    d = T.Actor('motorist', DRIVER, h=1.5)
    W.K.put_in(d, cr, 'passenger')  # the camera's side of the car, at the wound-down window
    d.root.location.x -= 0.2  # leaning to the open window
    d.root.location.z += 0.04
    d.pose(S.t0, 'wave').mood(S.t0, 'laugh')
    K = W.K
    K.billboard((-10.5, -4.2, 0), paint2d.sign('TOLL HOUSE INN\nGOOD FOOD  ·  2 MILES', 1400, 640, bg=(246, 238, 214), fg=(130, 30, 24), border=(40, 70, 50)),
                w=4.2, h=1.9, yaw=math.radians(75))
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (0.8, -3.4, 0.62), (-7.0, -1.0, 1.0), roll=-5).key(S.t0 + 0.67, (1.0, -3.3, 0.78), (-0.8, -1.0, 1.2), roll=0)
    cam.key(S.t1, (1.3, -3.1, 0.7), (5.5, -1.0, 1.05), roll=5)
    cam.focus(S.t0, (-7.0, -1.0, 1.0)).focus(S.t0 + 0.67, (-1.0, -1.0, 1.0)).focus(S.t1, (5.5, -1.0, 1.0))


def s_whitman(T, S):
    """Whitman, Massachusetts. — drone up from the town signpost over the autumn street."""
    W.village(T, seed=5, length=40, school=False)
    W.K.signpost((1.6, 1.2, 0), 'WHITMAN\nMASS.', yaw=math.radians(-20))
    W.K.car((-1.0, 9.0, 0), color=(120, 40, 34), yaw=0.0)
    W.K.car((1.2, 18.0, 0), color=(40, 70, 110), yaw=math.pi)
    cam = T.Cam(lens=24, fstop=5.6)
    cam.key(S.t0, (0.6, -2.4, 1.6), (1.4, 1.2, 2.2)).key(S.t1, (0.0, -3.0, 9.5), (0.0, 16.0, 0.5))


def s_ruth(T, S):
    """Ruth Wakefield runs a popular restaurant… — dolly in from the road: Ruth steps down the path with a tray of
    cookies while a queue of guests waits at the gate."""
    W.toll_house(T, seed=2)
    r = T.Actor('ruth', RUTH, at=(0.0, 4.1, PORCH), h=2.0)  # out of the door, across the porch and down the steps
    r.hold(S.t0, 'tray').mood(S.t0, 'happy').walk(S.t0, S.t1, [(0.0, 4.1, PORCH), (0.0, 3.5, PORCH), (0.05, 2.9, 0.42), (0.08, 2.3, 0.06), (0.1, 1.7, 0.0)])
    g = guests(T, S, [(-1.4, 0.3), (-2.1, 0.1), (-2.8, -0.05), (-3.5, -0.2)], mood='happy')
    g[0].mood(S.t0, 'love')
    g[2].mood(S.t0, 'starstruck')
    for a in g:
        a.react(at(S, 'popular'), 'jump')
    cam = T.Cam(lens=24, fstop=3.5)
    cam.key(S.t0, (0.9, -3.4, 1.0), (-0.3, 3.0, 1.6)).key(S.t1, (0.6, -1.4, 1.3), (-0.2, 2.6, 1.6))
    cam.focus(S.t0, (0.0, 3.0, 1.6))


def s_sign(T, S):
    """…called the Toll House Inn. — arc around the inn sign swinging on its chains; Ruth waves from the porch."""
    W.toll_house(T, seed=2, sign_swing=(S.t0, S.t1 + 0.5))
    r = T.Actor('ruth', RUTH, at=(0.9, 4.3, PORCH), h=2.0)
    r.pose(S.t0, 'wave').mood(S.t0, 'laugh')
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (1.3, -0.9, 1.7), (3.15, 1.4, 2.25)).key(S.t1, (4.4, -0.7, 2.0), (3.0, 1.5, 2.2))
    cam.focus(S.t0, (3.15, 1.4, 2.25))


def s_dietitian(T, S):
    """She's a trained dietitian. — rack focus off the framed diploma to Ruth pointing at it."""
    kitchen(T, S)
    r = T.Actor('ruth', RUTH, at=(0.35, 5.0, 0), face=-1, h=2.0)
    r.pose(S.t0, 'point').mood(S.t0, 'smug').react(at(S, 'dietitian'), 'nod').mood(at(S, 'dietitian'), 'proud')
    cam = T.Cam(lens=26, fstop=2.0)  # Ruth points at her diploma, then a push in until the diploma fills the frame
    cam.key(S.t0, (0.0, 3.0, 1.7), (-0.15, 5.3, 1.75)).key(S.t1, (-0.5, 4.35, 1.9), (-0.62, 5.88, 1.95), lens=32)
    cam.focus(S.t0, (0.35, 5.0, 1.7)).focus(S.t1 - 0.7, (-0.65, 5.88, 1.95))


def s_measure(T, S):
    """She knows exactly… — macro on the scale: a scoop of flour lands, the dish dips, the needle swings."""
    kitchen(T, S)
    r = T.Actor('ruth', RUTH, at=(-0.95, 3.25, 0), h=2.0)
    r.pose(S.t0, 'think').mood(S.t0, 'determined')
    heap = T.prop('heap', T._sphere(0.07, scale=(1, 1, 0.55)), (250, 248, 240), loc=(-0.95, 2.5, 1.03), ol=0.002, rough=0.9, tex='noise', color2=(230, 226, 214), scale=30)
    tf = S.t0 + 0.25
    T.key(heap, 'scale', S.t0, (0, 0, 0), 'CONSTANT')
    T.key(heap, 'scale', tf, (0.3, 0.3, 0.3))
    T.key(heap, 'scale', tf + 0.25, (1, 1, 1))
    W.mixing_bowl(T, BOWL)
    cam = T.Cam(lens=45, fstop=1.8)
    cam.key(S.t0, (-0.72, 2.05, 1.16), (-0.95, 2.5, 1.03)).key(S.t1, (-0.8, 2.1, 1.12), (-0.95, 2.5, 1.04))
    cam.focus(S.t0, (-0.95, 2.5, 1.03))


def s_knows(T, S):
    """…what she's doing. — arc around Ruth behind her work table, arms folded, a sure little nod."""
    kitchen(T, S)
    W.mixing_bowl(T, BOWL)
    W.choc_bar(T, BOARD)
    r = T.Actor('ruth', RUTH, at=(0.0, 3.3, 0), h=2.0)
    r.pose(S.t0, 'fold').mood(S.t0, 'smug').react(at(S, 'doing'), 'nod')
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (-1.5, 1.0, 1.35), (0.0, 3.2, 1.45)).key(S.t1, (1.3, 1.05, 1.45), (0.0, 3.2, 1.5))
    cam.focus(S.t0, (0.0, 3.3, 1.5))


def s_chop(T, S):
    """She chops up a bar of chocolate… — top-down macro: the knife falls column by column and the squares break."""
    kitchen(T, S)
    t1 = at(S, 'chops', S.t0 + 0.1)
    chops = [t1 + 0.1 + k * 0.3 for k in range(6)]
    W.choc_bar(T, BOARD, chops=chops)
    W.chef_knife(T, (BOARD[0], BOARD[1], 0.946), chops=chops)
    cam = T.Cam(lens=38, fstop=2.4)
    cam.key(S.t0, (-0.12, 2.18, 1.45), (-0.2, 2.5, 0.95), roll=0.0).key(S.t1, (-0.28, 2.22, 1.38), (-0.2, 2.5, 0.95), roll=0.25)
    cam.focus(S.t0, (BOARD[0], BOARD[1], 0.95))


def s_mix(T, S):
    """…and mixes the pieces into her cookie dough. — spiral down over the bowl: chunks rain in, the spoon stirs."""
    kitchen(T, S)
    td = at(S, 'mixes', S.t0 + 0.1)
    W.mixing_bowl(T, BOWL, drops=(td, td + 0.75), stir=(td + 0.7, S.t1 + 0.2))
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (0.35, 2.02, 1.6), (0.35, 2.55, 1.0)).key(S.t1, (0.78, 2.35, 1.38), (0.35, 2.56, 1.02))
    cam.focus(S.t0, (BOWL[0], BOWL[1], 1.04))


def s_hit(T, S):
    """The cookies are a hit. — whip pan across the dining room: guests bite in and jump for joy; Ruth beams."""
    W.inn_dining(T, seed=4)
    th = at(S, 'hit', S.t0 + 1.0)
    g = guests(T, S, [(-1.6, 2.5), (1.6, 2.5), (-1.6, 4.9), (1.6, 4.9), (-2.6, 1.9), (2.6, 1.9)], mood='wow', hold='cookie')
    for i, a in enumerate(g):
        a.mood(th - 0.2, ('love', 'laugh', 'starstruck')[i % 3]).pose(th - 0.2, 'cheer' if i % 2 else 'raise').react(th - 0.1 + 0.05 * i, 'jump')
    r = T.Actor('ruth', RUTH, at=(0.0, 3.6, 0), h=2.0)
    r.hold(S.t0, 'tray').mood(S.t0, 'happy').mood(th, 'proud')
    cam = T.Cam(lens=26, fstop=3.2)
    cam.key(S.t0, (-0.6, -1.4, 1.5), (-1.7, 2.4, 1.45)).key(S.t0 + 0.28, (-0.4, -1.3, 1.5), (1.4, 2.4, 1.45)).key(S.t1, (-0.2, -0.7, 1.55), (0.3, 3.2, 1.5))


def s_1938(T, S):
    """In 1938, — the kitchen calendar: the 1937 page tears away to 1938; crash zoom."""
    kitchen(T, S, year='1938')
    tt = at(S, '1938', S.t0 + 0.12)
    p = paint2d.sign('1937', 600, 760, bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign', sub='MARCH')
    pg = T.picture('tearpage', p, 0.6, 0.76, loc=(-1.55, 5.855, 2.0))
    T.key(pg, 'location', tt, (-1.55, 5.855, 2.0))
    T.key(pg, 'location', tt + 0.45, (-2.3, 5.2, 1.0))
    T.key(pg, 'rotation_euler', tt, (0, 0, 0))
    T.key(pg, 'rotation_euler', tt + 0.45, (0.9, 0.6, 1.4))
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (-1.3, 4.3, 1.85), (-1.55, 5.88, 2.0)).key(tt + 0.1, (-1.32, 4.4, 1.88), (-1.55, 5.88, 2.0), lens=34)
    cam.key(tt + 0.25, (-1.35, 4.5, 1.9), (-1.55, 5.88, 2.0), lens=56).key(S.t1, (-1.36, 4.55, 1.92), (-1.55, 5.88, 2.0), lens=60)
    cam.focus(S.t0, (-1.55, 5.88, 2.0))


def s_cookbook(T, S):
    """…she puts the recipe in her cookbook. — macro on the open recipe page; the red cover slams shut; pull back to
    Ruth presenting it."""
    kitchen(T, S)
    tc = at(S, 'cookbook', S.t0 + 1.0) - 0.1
    W.cookbook3d(T, (0.45, 2.45, 0.92), yaw=0.08, t_close=tc)
    r = T.Actor('ruth', RUTH, at=(0.4, 3.3, 0), h=2.0)
    r.pose(S.t0, 'think').mood(S.t0, 'happy').pose(tc + 0.3, 'present').mood(tc + 0.3, 'laugh')
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (0.47, 2.18, 1.22), (0.45, 2.47, 0.94)).key(tc + 0.35, (0.47, 2.1, 1.25), (0.45, 2.47, 0.95))
    cam.key(S.t1, (0.5, 1.45, 1.42), (0.43, 2.8, 1.15), lens=30)
    cam.focus(S.t0, (0.45, 2.45, 0.95)).focus(S.t1 - 0.3, (0.45, 2.7, 1.1))


def office(T, S):
    W.office(T, calendar=('MARCH', '1939'), window='city', seed=2, sign='CHOCOLATE CO.')


def s_deal(T, S):
    """Then Nestlé makes her a deal. — over Ruth's shoulder in the chocolate company's office: the executive slides a
    contract across the desk."""
    office(T, S)
    e = T.Actor('exec', EXEC, at=(0.1, 2.4, 0), h=2.0)
    td = at(S, 'deal', S.t0 + 1.0)
    e.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(td - 0.5, 'present').react(td - 0.5, 'lean')
    r = T.Actor('rback', RUTH, at=(-0.95, 0.6, 0), h=2.0, back=True)
    r.pose(S.t0, 'idle')
    c = T.picture('contract', W.contract_img(), 0.3, 0.39, loc=(0.15, 1.85, 1.056), rot=(math.radians(-90), 0, 0.1), thick=0.002)
    T.key(c, 'location', td - 0.5, (0.15, 1.85, 1.056))
    T.key(c, 'location', td, (-0.25, 1.35, 1.056))
    T.key(c, 'rotation_euler', td - 0.5, (math.radians(-90), 0, 0.1))
    T.key(c, 'rotation_euler', td, (math.radians(-90), 0, -0.05))
    cam = T.Cam(lens=30, fstop=2.6)
    cam.key(S.t0, (-0.7, -1.15, 1.75), (0.05, 2.3, 1.42)).key(S.t1, (-0.55, -0.7, 1.7), (0.08, 2.3, 1.4))
    cam.focus(S.t0, (0.1, 2.4, 1.5))


def s_contract(T, S):
    """The recipe and the Toll House name… — macro on the contract: line one, line two, circled in red; the pen hovers."""
    office(T, S)
    T.picture('contract', W.contract_img(), 0.3, 0.39, loc=(-0.25, 1.35, 1.056), rot=(math.radians(-90), 0, -0.05), thick=0.002)
    pen = T._link(bpy.data.objects.new('pen', None))
    T.prop('penbody', T._cyl(0.008, 0.14, 12, axis='X'), (30, 30, 34), parent=pen, ol=0.0015, rough=0.2)
    T.prop('pencap', T._cyl(0.0085, 0.03, 12, axis='X', off=(0.055, 0, 0)), (210, 170, 70), parent=pen, ol=0.0, rough=0.2)
    T.key(pen, 'location', S.t0, (0.05, 1.42, 1.075))
    T.key(pen, 'location', S.t1, (-0.12, 1.3, 1.075))
    T.key(pen, 'rotation_euler', S.t0, (0, 0, 0.5))
    T.key(pen, 'rotation_euler', S.t1, (0, 0, 0.3))
    cam = T.Cam(lens=40, fstop=2.2)
    cam.key(S.t0, (-0.3, 1.12, 1.36), (-0.26, 1.45, 1.06)).key(at(S, 'Toll', S.t0 + 1.9), (-0.27, 1.06, 1.33), (-0.25, 1.38, 1.06))
    cam.key(S.t1, (-0.24, 1.02, 1.32), (-0.24, 1.36, 1.06))
    cam.focus(S.t0, (-0.26, 1.42, 1.06)).focus(S.t1, (-0.25, 1.36, 1.06))


def s_packaging(T, S):
    """…printed on their packaging. — tracking up the wrapper line: every bar rides past with the recipe on its back."""
    W.factory(T, seed=3, length=24, cards=False, label='CHOCOLATE')
    W.bar_conveyor(T, S.t0, S.t1 + 0.5, n=22, y0=-2.0, y1=20.0, speed=1.4)
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (0.55, -1.2, 1.2), (0.0, 1.8, 0.9)).key(S.t1, (0.5, 0.9, 1.1), (0.0, 3.6, 0.9))
    cam.focus(S.t0, (0.0, 0.4, 0.92)).focus(S.t1, (0.0, 2.2, 0.92))


def s_payment(T, S):
    """Her payment? — Ruth holds out her palm; the executive suddenly looks very busy."""
    office(T, S)
    r = T.Actor('ruth', RUTH, at=(-1.05, 0.95, 0), face=1, h=2.0)
    r.pose(S.t0, 'beg').mood(S.t0, 'happy').react(at(S, 'payment'), 'lean').mood(at(S, 'payment'), 'greedy')
    e = T.Actor('exec', EXEC, at=(0.35, 2.4, 0), face=-1, h=2.0)
    e.pose(S.t0, 'think').mood(S.t0, 'worried').react(at(S, 'payment') + 0.3, 'tremble')
    cam = T.Cam(lens=28, fstop=2.6)
    cam.key(S.t0, (-2.7, -0.4, 1.55), (-0.35, 1.7, 1.45)).key(S.t1, (-2.3, 0.05, 1.55), (-0.35, 1.7, 1.45))
    cam.focus(S.t0, (-0.6, 1.4, 1.5))


def s_dollar(T, S):
    """One dollar,… — macro: a single dollar bill seesaws down through the air onto the desk."""
    office(T, S)
    b = T.picture('bill', W.bill_img(), 0.26, 0.11, loc=(0.2, 1.7, 1.75), rot=(math.radians(-90), 0, 0), thick=0.001)
    n = 6
    for k in range(n + 1):
        t = S.t0 + (S.t1 - S.t0) * 0.92 * k / n
        z = 1.75 - (1.75 - 1.058) * (k / n) ** 0.9
        x = 0.2 + 0.06 * (1 if k % 2 else -1) * (1 - k / n)
        T.key(b, 'location', t, (x, 1.7, z))
        T.key(b, 'rotation_euler', t, (math.radians(-90) + (0.35 if k % 2 else -0.35) * (1 - k / n), 0, 0.15 * k))
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (0.05, 1.0, 1.75), (0.2, 1.7, 1.6)).key(S.t1, (0.08, 1.1, 1.38), (0.2, 1.7, 1.08))
    for k in range(4):
        t = S.t0 + (S.t1 - S.t0) * k / 3
        cam.focus(t, (0.2, 1.7, 1.75 - (1.75 - 1.058) * k / 3))


def s_never(T, S):
    """…which she said she never got. — Ruth stares down the camera, palm still empty, while the executive pockets
    the dollar behind her."""
    office(T, S)
    r = T.Actor('ruth', RUTH, at=(-0.6, 0.85, 0), h=2.0)
    r.pose(S.t0, 'beg').mood(S.t0, 'deadpan').pose(at(S, 'never', S.t0 + 0.6), 'shrug').mood(at(S, 'got', S.t0 + 1.0), 'crying')
    e = T.Actor('exec', EXEC, at=(0.5, 2.4, 0), face=-1, h=2.0)
    tp = at(S, 'got', S.t0 + 1.0)
    e.pose(S.t0, 'hold').hold(S.t0, 'dollar').mood(S.t0, 'mischief').pose(tp, 'hips').hold(tp, None).look(tp, -0.6)
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (-0.55, -1.0, 1.6), (-0.35, 1.4, 1.5)).key(S.t1, (-0.56, -0.45, 1.62), (-0.38, 1.4, 1.52))
    cam.focus(S.t0, (-0.6, 0.85, 1.6))


def s_free(T, S):
    """And free chocolate for life. — crane up the stack of chocolate crates the truck just unloaded; Ruth cheers on top."""
    W.toll_house(T, seed=2, truck=True, crates=4, crates_at=(1.9, 2.6, 0))
    r = T.Actor('ruth', RUTH, at=(1.9, 2.6, 1.4), h=2.0)
    r.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(at(S, 'free'), 'jump').mood(at(S, 'chocolate', S.t0 + 0.8), 'starstruck').react(at(S, 'life'), 'jump')
    d = T.Actor('driver', DRIVER, at=(0.95, 2.3, 0), face=1, h=2.0)
    d.pose(S.t0, 'salute').mood(S.t0, 'happy')
    cam = T.Cam(lens=24, fstop=3.5)  # from the gate, the picket fence as foreground, craning up to Ruth on the crates
    cam.key(S.t0, (0.7, -1.2, 1.0), (1.85, 2.6, 1.6)).key(S.t1, (0.9, -0.5, 3.0), (1.9, 2.6, 2.3))
    cam.focus(S.t0, (1.9, 2.6, 2.4))


def grocery(T, S):
    W.shop(T, seed=4, sign='GROCERY', window_view='city')
    W.display_table((0, 2.0, 0), w=1.8)
    for row, (n, z) in enumerate(((7, 0.88), (6, 1.09), (5, 1.30), (4, 1.51))):
        for k in range(n):
            W.chip_bag(T, (-0.075 * (n - 1) + k * 0.15, 2.0 - 0.05 * row, z), name=f'pyr{row}_{k}')
    T.picture('chipsign', paint2d.sign('NEW!\nCHOCOLATE CHIPS', 900, 560, bg=(196, 52, 34), fg=(250, 240, 210), border=(250, 240, 210)), 0.7, 0.44,
              loc=(0.6, 2.2, 1.95), rot=(0, 0, -0.1), thick=0.01)
    T.prop('signstick', T._box((0.03, 0.03, 1.1), off=(0, 0, 0.55)), (110, 80, 50), loc=(0.6, 2.22, 0.86), ol=0.002)
    W.K.calendar((4.2, 5.88, 2.0), 'MAY', '', year='1939')


def s_chips(T, S):
    """Soon, Nestlé starts selling chocolate chips,… — dolly through the grocery: shoppers grab bags off the pyramid."""
    grocery(T, S)
    g = guests(T, S, [(-1.6, 2.4), (1.5, 2.6), (-0.7, 3.1)], mood='wow', hold='chipbag', first=2)
    g[1].mood(S.t0 + 0.5, 'starstruck')
    g[2].mood(S.t0 + 0.8, 'love')
    for i, a in enumerate(g):
        a.react(S.t0 + 0.3 + 0.25 * i, 'jump')
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (-2.4, -0.9, 1.5), (-0.5, 2.6, 1.25)).key(S.t1, (-0.9, -0.4, 1.4), (0.4, 2.6, 1.15))
    cam.focus(S.t0, (0.0, 2.2, 1.3))


def s_bags(T, S):
    """…chocolate chips, — low arc round the pyramid of bags; the top bag pops."""
    grocery(T, S)
    tp = at(S, 'chips', S.t0 + 0.45)
    top = W.chip_bag(T, (0.0, 1.85, 1.72), name='topbag')
    T.key(top, 'scale', tp - 0.05, (1, 1, 1))
    T.key(top, 'scale', tp + 0.08, (1.35, 1.35, 1.35))
    T.key(top, 'scale', tp + 0.2, (1, 1, 1))
    cam = T.Cam(lens=35, fstop=2.2)
    cam.key(S.t0, (0.7, 0.95, 1.1), (0.0, 2.0, 1.3)).key(S.t1, (-0.6, 1.0, 1.15), (0.0, 2.0, 1.35))
    cam.focus(S.t0, (0.0, 1.95, 1.3))


def s_plan(T, S):
    """…a chef's plan… — push in on Ruth in her chef's hat, tapping her temple; a knowing grin."""
    kitchen(T, S)
    W.mixing_bowl(T, BOWL)
    r = T.Actor('ruth', RUTH_CHEF, at=(0.0, 3.3, 0), h=2.0)
    r.pose(S.t0, 'think').mood(S.t0, 'smug').pose(at(S, 'plan', S.t0 + 0.5), 'pointUp').mood(at(S, 'plan', S.t0 + 0.5), 'happy')
    cam = T.Cam(lens=28, fstop=2.2)
    cam.key(S.t0, (0.25, 0.8, 1.5), (0.0, 3.3, 1.55)).key(S.t1, (0.1, 1.9, 1.64), (0.0, 3.3, 1.66), lens=36)
    cam.focus(S.t0, (0.0, 3.3, 1.6))


def s_classic(T, S):
    """…that became an American classic. — crane up over a map of the country as cookies pop up state after state."""
    W.cookie_map(T, S.t0 + 0.1, S.t1 - 0.6, seed=6)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.0, -1.8, 0.6), (0.0, 3.0, 0.4)).key(S.t1, (0.0, 0.2, 6.6), (0.0, 3.05, 0.0))
    cam.focus(S.t0, (0.0, 2.0, 0.1)).focus(S.t1, (0.0, 3.0, 0.0))


def s_legend(T, S):
    """Every legend… — back in the Toll House kitchen: Ruth by the window, a tray of fresh cookies, a proud smile."""
    kitchen(T, S)
    r = T.Actor('ruth', RUTH, at=(0.35, 4.4, 0), face=1, h=2.0)
    r.pose(S.t0, 'hold').hold(S.t0, 'tray').mood(S.t0, 'proud').look(S.t0, 0.3)
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (1.0, 2.5, 1.5), (0.5, 4.5, 1.5)).key(S.t1, (1.05, 2.75, 1.48), (0.55, 4.5, 1.48))
    cam.focus(S.t0, (0.35, 4.4, 1.6))


def s_end(T, S):
    """…has a beginning. — she sets the last cookie down; the camera swoops to the tray and the cookie hangs over its
    slot: the first frame."""
    kitchen(T, S)
    r = T.Actor('ruth', RUTH, at=(0.35, 4.4, 0), face=1, h=2.0)
    r.pose(S.t0, 'hold').hold(S.t0, 'cookie').mood(S.t0, 'happy')
    tt = S.t0 + 0.25
    r.pose(tt, 'present').hold(tt, None).mood(tt, 'laugh')
    h = hero(T, S)
    T.key(h, 'scale', S.t0, (0, 0, 0), 'CONSTANT')
    T.key(h, 'scale', tt, (1, 1, 1), 'CONSTANT')
    fly(T, h, [(tt, (0.62, 4.42, 1.42)), (tt + (S.t1 - tt) * 0.55, (0.98, 4.95, 1.38)), (S.t1, C0)], spin=False)
    T.key(h, 'rotation_euler', tt, (0.6, 0.2, 0))
    T.key(h, 'rotation_euler', S.t1, (0, 0, 0))
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (1.25, 2.9, 1.5), (0.75, 4.6, 1.4)).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.focus(S.t0, (0.35, 4.4, 1.5)).focus(S.t1 - 0.3, C0)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.06, 'type': 'whoosh', 'gain': 0.2}, {'t': 0.3, 'type': 'thud', 'gain': 0.3}, {'t': 0.5, 'type': 'sparkle', 'gain': 0.2}]),
    shot(1.64, s_accident, trans='cut', sfx=[{'t': 2.0, 'type': 'boing', 'gain': 0.35}, {'t': 2.65, 'type': 'flop', 'gain': 0.4}, {'t': 2.7, 'type': 'zoom', 'gain': 0.3}]),
    shot(3.52, s_wasnt, trans='smash', sfx=[{'t': 3.52, 'type': 'scratch', 'gain': 0.5}, {'t': 3.66, 'type': 'zoom', 'gain': 0.3}]),
    shot(5.04, s_thirties, trans='whip', sfx=[{'t': 5.06, 'type': 'whoosh', 'gain': 0.3}, {'t': 5.4, 'type': 'horn', 'gain': 0.3}, {'t': 5.7, 'type': 'zoom', 'gain': 0.35}]),
    shot(6.38, s_whitman, trans='cut', sfx=[{'t': 6.4, 'type': 'riser', 'gain': 0.3}, {'t': 6.6, 'type': 'birds', 'gain': 0.3}, {'t': 6.8, 'type': 'wind', 'gain': 0.2}]),
    shot(8.34, s_ruth, trans='cut', sfx=[{'t': 8.4, 'type': 'footsteps', 'gain': 0.35}, {'t': 9.5, 'type': 'crowd', 'gain': 0.3}, {'t': 9.6, 'type': 'cheer', 'gain': 0.25}]),
    shot(10.26, s_sign, trans='whip', sfx=[{'t': 10.28, 'type': 'whoosh', 'gain': 0.3}, {'t': 10.5, 'type': 'squeak', 'gain': 0.3}, {'t': 11.4, 'type': 'squeak', 'gain': 0.25}]),
    shot(12.62, s_dietitian, trans='cut', sfx=[{'t': 13.3, 'type': 'ding', 'gain': 0.3}]),
    shot(14.48, s_measure, trans='cut', sfx=[{'t': 14.73, 'type': 'pop', 'gain': 0.35}, {'t': 14.8, 'type': 'tick', 'gain': 0.3}]),
    shot(15.54, s_knows, trans='cut', sfx=[{'t': 15.6, 'type': 'swish', 'gain': 0.3}, {'t': 16.2, 'type': 'ding', 'gain': 0.25}]),
    shot(17.28, s_chop, trans='smash', sfx=[{'t': 17.46 + k * 0.3, 'type': 'knock', 'gain': 0.45} for k in range(6)]),
    shot(19.72, s_mix, trans='cut', sfx=[{'t': 19.8, 'type': 'pop', 'gain': 0.3}, {'t': 20.1, 'type': 'pop', 'gain': 0.3}, {'t': 20.5, 'type': 'swish', 'gain': 0.3},
                                         {'t': 21.3, 'type': 'swish', 'gain': 0.25}]),
    shot(22.52, s_hit, trans='whip', sfx=[{'t': 22.54, 'type': 'whoosh', 'gain': 0.3}, {'t': 23.5, 'type': 'cheer', 'gain': 0.45}, {'t': 23.55, 'type': 'applause', 'gain': 0.4}]),
    shot(24.72, s_1938, trans='smash', sfx=[{'t': 24.84, 'type': 'rip', 'gain': 0.5}, {'t': 25.0, 'type': 'zoom', 'gain': 0.3}]),
    shot(26.08, s_cookbook, trans='cut', sfx=[{'t': 26.2, 'type': 'page', 'gain': 0.35}, {'t': 27.4, 'type': 'slam', 'gain': 0.5}]),
    shot(28.44, s_deal, trans='whip', sfx=[{'t': 28.46, 'type': 'whoosh', 'gain': 0.3}, {'t': 28.6, 'type': 'tick', 'gain': 0.25}, {'t': 29.6, 'type': 'paper', 'gain': 0.4}]),
    shot(30.24, s_contract, trans='cut', sfx=[{'t': 30.4, 'type': 'pen', 'gain': 0.35}, {'t': 31.4, 'type': 'marker', 'gain': 0.35}]),
    shot(32.82, s_packaging, trans='cut', sfx=[{'t': 32.9, 'type': 'clank', 'gain': 0.3}, {'t': 33.6, 'type': 'clank', 'gain': 0.25}, {'t': 34.3, 'type': 'clank', 'gain': 0.25}]),
    shot(35.54, s_payment, trans='cut', sfx=[{'t': 35.6, 'type': 'drumroll', 'gain': 0.3}]),
    shot(36.76, s_dollar, trans='cut', sfx=[{'t': 36.8, 'type': 'airy', 'gain': 0.3}, {'t': 37.9, 'type': 'paper', 'gain': 0.3}]),
    shot(38.18, s_never, trans='cut', sfx=[{'t': 38.3, 'type': 'crickets', 'gain': 0.4}, {'t': 39.2, 'type': 'swish', 'gain': 0.25}]),
    shot(40.26, s_free, trans='smash', sfx=[{'t': 40.28, 'type': 'hit', 'gain': 0.35}, {'t': 40.6, 'type': 'cheer', 'gain': 0.4}, {'t': 41.8, 'type': 'boing', 'gain': 0.3}]),
    shot(43.12, s_chips, trans='whip', sfx=[{'t': 43.14, 'type': 'whoosh', 'gain': 0.3}, {'t': 43.3, 'type': 'crowd', 'gain': 0.3}, {'t': 43.5, 'type': 'pop', 'gain': 0.3}]),
    shot(44.78, s_bags, trans='cut', sfx=[{'t': 45.25, 'type': 'pop', 'gain': 0.45}, {'t': 45.3, 'type': 'sparkle', 'gain': 0.25}]),
    shot(46.46, s_plan, trans='cut', sfx=[{'t': 46.5, 'type': 'tick', 'gain': 0.3}, {'t': 46.95, 'type': 'ding', 'gain': 0.35}]),
    shot(47.90, s_classic, trans='whip', sfx=[{'t': 47.92, 'type': 'whoosh', 'gain': 0.3}, {'t': 48.2, 'type': 'riser', 'gain': 0.3}, {'t': 49.3, 'type': 'shimmer', 'gain': 0.3}]),
    shot(50.80, s_legend, trans='dissolve', sfx=[{'t': 50.82, 'type': 'chime', 'gain': 0.3}]),
    shot(51.54, s_end, trans='cut', sfx=[{'t': 51.8, 'type': 'whoosh', 'gain': 0.3}]),
]
