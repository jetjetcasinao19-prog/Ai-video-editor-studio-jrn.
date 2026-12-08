"""Play-Doh Was Made to Clean Walls — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's
Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~2 s; macro on a
ball of putty rolling a clean stripe down a sooty wall, a drone over smoky Cincinnati, a basement furnace, a whip to
the soap works, a crash zoom on a 1945 newspaper, the coal furnace swapped for a gas one, a tumbleweed through the
unsold stock, a rack focus from a magazine to Kay's face, kids exploding with joy, a calendar snap to 1956, the
coloured dough line, a truck from the sooty wall to the toy shelf; the last shot lands on the first frame (loop):
"…has a beginning." → "Play-Doh was invented to clean your walls."

Same voice-over and word timings as ../play-doh-vox and ../play-doh-toon. Facts (as checked there): Kutol Products of
Cincinnati sold a putty wallpaper cleaner from the 1930s for the soot of coal heating; after WWII homes moved to gas
and oil and washable vinyl wallpaper arrived; Kay Zufall, a nursery-school teacher and relative of the owners, read
that children were modelling with wallpaper cleaner, tried it in class and suggested selling it as a toy; relaunched
as Play-Doh in 1956 (Smithsonian; The Strong National Museum of Play). Products stay generic on screen (no logos).
"""
import math
import random

import bpy  # noqa: F401
import paint2d
import scene3d as W
from render import shot

META = dict(
    title='Play-Doh Was Made to Clean Walls', slug='play-doh-25d',
    duration=54.6, voice='../play-doh-vox/voice.mp3', words='../play-doh-vox/words.json',
    music={'kit': 'toon', 'bpm': 112, 'root': 'D', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 7.58, 'mood': 'groove'}, {'from': 7.58, 'to': 19.06, 'mood': 'drive'},
                        {'from': 19.06, 'to': 29.14, 'mood': 'groove'}, {'from': 29.14, 'to': 42.66, 'mood': 'drive'},
                        {'from': 42.66, 'to': 52.5, 'mood': 'triumph'}, {'from': 52.5, 'to': 54.6, 'mood': 'groove'}]},
    samples=6,
)

K = W.K

# ---- the cast (character.mjs options) ----
WIFE = dict(outfit='apron', coat='#f4efe2', shirt='#4caa5a', hair='curly', hairColor='#3a2a20', skin='white')
COALMAN = dict(outfit='vest', coat='#3a3634', shirt='#8a7a64', hat='cap', hatColor='#2a2624', hair='short', hairColor='#1b1612', mustache='thick', skin='light')
KUTOL = dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#e8c34a', hair='side', hairColor='#2a1c14', mustache='thin', skin='white')
WORKER = dict(outfit='apron', coat='#e8e4da', shirt='#5a7aa8', hat='cap', hatColor='#f4f2ea', hair='short', hairColor='#3a2a1a', skin='tan')
KAY = dict(outfit='dress', coat='#e05a8a', hair='bun', hairColor='#7a4a2a', glasses='round', skin='white')
KIDC = ['#f2c230', '#3f8fd8', '#e05a8a', '#4caa5a', '#e8703a', '#9a5ac8']


def KID(i):
    return dict(outfit='tee', coat=KIDC[i % 6], hair=['spiky', 'ponytail', 'short', 'bun', 'curly', 'short'][i % 6],
                hairColor=['#3a2a1a', '#c07a2a', '#1b1612', '#8a5a2a', '#2a1c14', '#e0b060'][i % 6],
                skin=['white', 'light', 'tan', 'brown', 'white', 'light'][i % 6])


DOUGH = [(232, 74, 58), (255, 212, 59), (63, 143, 216), (76, 170, 90), (154, 90, 200)]
PUTTY = (238, 228, 204)

# ---- the parlor wall: rose-striped 1930s paper under a coat of coal soot (back wall face y = 5.9) ----
WALL_Y = 5.9
STRIPE_X = 0.25  # where the hook's ball rolls a clean stripe down
TOP_Z, LOW_Z = 2.55, 1.15
BALL_R = 0.1
BALL0 = (STRIPE_X, WALL_Y - BALL_R - 0.004, TOP_Z)  # the first frame and the last: the ball pressed to the wall
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.78, 4.3, 2.3), (0.18, 5.9, 2.05), 30


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def paper_mat(T):
    return T.paint('pdpaper', (242, 222, 200), rough=0.85, tex='stripes', color2=(208, 142, 138), scale=9)


def soot_mat(T, t_in=None, t_full=None):
    """Coal soot over the wallpaper: dark, blotchy, a little see-through at the edges. With t_in/t_full it creeps in."""
    m, nt, out = T._nodes('pdsoot' if t_in is None else 'pdsootin')
    N, L = nt.nodes.new, nt.links
    tc = N('ShaderNodeTexCoord')
    nz = N('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 3.0
    nz.inputs['Detail'].default_value = 6.0
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = N('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.3, (0.04, 0.034, 0.03, 1)
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.72, (0.15, 0.13, 0.105, 1)
    L.new(nz.outputs['Fac'], ramp.inputs[0])
    dif = N('ShaderNodeBsdfDiffuse')
    L.new(ramp.outputs['Color'], dif.inputs['Color'])
    tr = N('ShaderNodeBsdfTransparent')
    mix = N('ShaderNodeMixShader')
    # how thick the soot lies: blotchy, thinner up top where the paper still shows through a little
    cover = N('ShaderNodeMapRange')
    cover.inputs['From Min'].default_value = 0.25
    cover.inputs['From Max'].default_value = 0.6
    cover.inputs['To Min'].default_value = 0.78
    cover.inputs['To Max'].default_value = 0.94
    L.new(nz.outputs['Fac'], cover.inputs['Value'])
    if t_in is not None:
        amt = N('ShaderNodeMath')
        amt.operation = 'MULTIPLY'
        L.new(cover.outputs['Result'], amt.inputs[0])
        s = amt.inputs[1]
        T.key(s, 'default_value', t_in, 0.0)
        T.key(s, 'default_value', t_full, 1.0)
        L.new(amt.outputs[0], mix.inputs[0])
    else:
        L.new(cover.outputs['Result'], mix.inputs[0])
    L.new(tr.outputs[0], mix.inputs[1])
    L.new(dif.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    try:
        m.blend_method = 'BLEND'
    except (AttributeError, TypeError):
        pass
    return m


def soot_wall(T, t_in=None, t_full=None):
    T.mesh('soot', T._box((9.6, 0.004, 2.25)), soot_mat(T, t_in, t_full), loc=(0, WALL_Y - 0.012, 0.92 + 1.125), smooth=False)


def stripe(T, x, z0, z1, t0, t1, w=0.2, horizontal=False):
    """A clean stripe of wallpaper that grows behind the rolling ball (down from z0 to z1, or across from x to z1)."""
    pm = paper_mat(T)
    if horizontal:
        L = z1 - x
        ob = T.mesh('clean', T._box((L, 0.004, w), off=(L / 2, 0, 0)), pm, loc=(x, WALL_Y - 0.02, z0), smooth=False)
        T.key(ob, 'scale', t0, (0.001, 1, 1))
        T.key(ob, 'scale', t1, (1, 1, 1))
        return ob
    L = z0 - z1
    ob = T.mesh('clean', T._box((w, 0.004, L), off=(0, 0, -L / 2)), pm, loc=(x, WALL_Y - 0.02, z0), smooth=False)
    T.key(ob, 'scale', t0 - 0.01, (1, 1, 0.001), 'CONSTANT')
    T.key(ob, 'scale', t0, (1, 1, 0.001))
    T.key(ob, 'scale', t1, (1, 1, 1))
    return ob


def done_stripe(T, x, z0, z1, w=0.2):
    L = z0 - z1
    return T.mesh('cleaned', T._box((w, 0.004, L), off=(0, 0, -L / 2)), paper_mat(T), loc=(x, WALL_Y - 0.02, z0), smooth=False)


def putty_ball(T, loc, r=BALL_R, name='putty', color=PUTTY):
    m = T.paint(name + 'm', color, rough=0.62, tex='noise', color2=tuple(int(v * 0.86) for v in color), scale=14)
    ob = T.mesh(name, T._ico(r, 3, 0.06, seed=7), m, loc=loc)
    T.outline(ob, 0.006)
    return ob


def roll(T, ob, t0, t1, a, b, r=BALL_R, axis='x'):
    T.key(ob, 'location', t0, a)
    T.key(ob, 'location', t1, b)
    d = math.dist(a, b) / r
    T.key(ob, 'rotation_euler', t0, (0, 0, 0))
    T.key(ob, 'rotation_euler', t1, (-d, 0, 0) if axis == 'x' else (0, d, 0))


def stove(T, loc, fire=True):
    """A cast-iron pot-belly stove with a glowing door and a stovepipe to the ceiling."""
    x, y, z = loc
    iron = T.paint('iron', (40, 38, 38), rough=0.4, tex='noise', color2=(28, 26, 26), scale=10)
    T.prop('stovebody', T._cyl(0.36, 0.86, 24, off=(0, 0, 0.62), r2=0.3), (40, 38, 38), loc=loc, mat=iron, ol=0.014)
    T.prop('stovebase', T._cyl(0.3, 0.1, 24, off=(0, 0, 0.16)), (40, 38, 38), loc=loc, mat=iron, ol=0.01)
    T.prop('stovetop', T._cyl(0.33, 0.08, 24, off=(0, 0, 1.08)), (40, 38, 38), loc=loc, mat=iron, ol=0.01)
    for a in (0.5, 2.6, 4.7):
        T.prop('stoveleg', T._box((0.06, 0.06, 0.16), off=(0, 0, 0.08)), (30, 28, 28), loc=(x + math.cos(a) * 0.26, y + math.sin(a) * 0.26, z), ol=0.006)
    T.prop('pipe', T._cyl(0.08, 2.1, 16, off=(0, 0, 2.15)), (36, 34, 34), loc=loc, mat=iron, ol=0.01)
    T.prop('door', T._box((0.26, 0.04, 0.22), off=(0, -0.34, 0.58), bevel=0.02), (50, 46, 44), loc=loc, mat=iron, ol=0.008)
    if fire:
        T.mesh('fire', T._box((0.2, 0.02, 0.15), off=(0, -0.37, 0.58)), T.flat('stovefire', (255, 140, 40), 7.0), loc=loc, smooth=False)
        T.lamp((x, y - 0.6, z + 0.6), 25, (255, 150, 70), 0.3)


def parlor(T, S, soot=True, soot_in=None, stripes=(), figures=True):
    """The 1930s parlor: rose-striped paper, a pot-belly stove, a sofa, a window, the soot on the back wall."""
    T.sky((120, 170, 230), (250, 225, 190), 0.7)
    T.sun(28, -130, 3.0, (255, 230, 195))
    K.room(10, 10, 3.2, wall=(242, 222, 200), floor=(120, 80, 50), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room(mat=paper_mat(T))
    K.wainscot(10, 10, at=(0, -3, 0), color=(104, 70, 46), height=0.9)
    W.soft_light(T, 6, 3.2, fill=0.95)
    T.lamp((0.4, 4.4, 2.6), 70, (255, 226, 186), 0.5)  # a lamp on the wall the story is about
    if soot:
        soot_wall(T) if soot_in is None else soot_wall(T, *soot_in)
    for (x, z0, z1) in stripes:
        done_stripe(T, x, z0, z1)
    W.sofa((-0.6, 4.95, 0), color=(132, 58, 66))
    W.armchair((3.0, 3.7, 0), yaw=math.radians(-35), color=(96, 118, 84))
    W.coffee_table((-0.6, 3.6, 0))
    W.floor_lamp((-2.3, 5.25, 0), on=True)
    K.rug((-0.4, 3.7, 0), 3.4, 2.4, seed=4)
    K.window((4.88, 1.6, 1.75), 2.0, 1.4, 'city', yaw=math.radians(-90), seed=8)
    K.wall_clock((-4.86, 3.0, 2.4))
    K.plant((4.2, 5.25, 0), 1.2, seed=6)
    K.framed((-1.9, WALL_Y - 0.04, 2.15), 0.8, 0.6, 'hills', seed=3)
    stove(T, (-3.7, 4.7, 0))
    K.motes((-3.6, 3.6, 0.0, 5.0, 0.8, 2.8), n=40, seed=5)


def wife(T, S, at_=(-1.3, 4.4, 0), face=1, **kw):
    w = T.Actor('wife', WIFE, at=at_, face=face, h=2.0, **kw)
    return w


def kids(T, S, spots, first=0, mood='happy', pose='idle', hold=None):
    out = []
    for i, (x, y) in enumerate(spots):
        k = T.Actor(f'kid{first + i}', KID(first + i), at=(x, y, 0), h=1.3 + ((first + i) % 3) * 0.06, face=1 if x < 0 else -1)
        k.pose(S.t0, pose).mood(S.t0, mood)
        if hold:
            k.hold(S.t0, hold)
        out.append(k)
    return out


def dough_lumps(T, loc, n=6, seed=1, spread=0.5, r=(0.05, 0.09)):
    rnd = random.Random(seed)
    obs = []
    for i in range(n):
        col = DOUGH[(i + seed) % len(DOUGH)]
        rr = rnd.uniform(*r)
        p = (loc[0] + rnd.uniform(-spread, spread), loc[1] + rnd.uniform(-spread * 0.6, spread * 0.6), loc[2] + rr * 0.7)
        if i % 3 == 2:  # a rolled snake
            ob = T.prop('snake', T._cyl(rr * 0.45, rr * 5, 12, axis='X'), col, loc=p, rot=(0, 0, rnd.uniform(0, 3)), ol=0.005, rough=0.6)
        else:
            ob = T.prop('lump', T._ico(rr, 2, 0.08, seed=i + seed), col, loc=p, ol=0.006, rough=0.6)
        obs.append(ob)
    return obs


def tub(T, loc, color=(255, 212, 59), lid=(232, 74, 58), s=1.0, name='tub', label=True, parent=None):
    """A cardboard tub of modelling dough with a coloured lid (generic: no logo)."""
    root = T._link(bpy.data.objects.new(name, None), parent)
    root.location = loc
    root.scale = (s, s, s)
    T.prop(name + 'body', T._cyl(0.11, 0.2, 24, off=(0, 0, 0.1), r2=0.1), color, parent=root, ol=0.006, rough=0.5)
    T.prop(name + 'band', T._cyl(0.112, 0.05, 24, off=(0, 0, 0.1)), lid, parent=root, ol=0.0, rough=0.5)
    T.prop(name + 'lid', T._cyl(0.116, 0.035, 24, off=(0, 0, 0.215)), lid, parent=root, ol=0.005, rough=0.4)
    return root


def basement(T, S, gas=None):
    """The coal cellar: brick walls, a coal furnace with a glowing door, a heap of coal, a chute window.
    gas = t: the coal furnace shrinks away and a white gas furnace pops up in its place at t."""
    T.sky((100, 130, 170), (200, 190, 170), 0.4)
    T.sun(20, -120, 1.2, (255, 220, 180))
    K.room(8, 8, 2.6, wall=(150, 90, 70), floor=(90, 86, 80), floor_tex='noise', at=(0, -2, 0))
    W.restyle_room(mat=T.paint('cellarbrick', (150, 88, 66), rough=0.9, tex='brick', color2=(112, 64, 50), scale=6))
    K.beams(8, 8, 2.6, at=(0, -2, 0), color=(80, 56, 40))
    T.lamp((0.2, 1.5, 2.4), 70, (255, 210, 150), 0.6)
    T.lamp((0, -3.5, 1.6), 50, (220, 230, 255), 3.0, kind='AREA')
    furnace = T._link(bpy.data.objects.new('furnace', None))
    furnace.location = (0.3, 4.2, 0)
    iron = T.paint('iron2', (52, 48, 46), rough=0.45, tex='noise', color2=(36, 34, 32), scale=8)
    T.prop('fbody', T._box((1.4, 1.2, 1.5), off=(0, 0, 0.75), bevel=0.12), (52, 48, 46), parent=furnace, mat=iron, ol=0.016)
    T.prop('fdoor', T._box((0.5, 0.05, 0.36), off=(0, -0.62, 0.7), bevel=0.03), (60, 56, 52), parent=furnace, mat=iron, ol=0.008)
    T.mesh('ffire', T._box((0.4, 0.02, 0.26), off=(0, -0.66, 0.7)), T.flat('furnfire', (255, 130, 40), 8.0), parent=furnace, smooth=False)
    for k in range(4):  # the ducts going up
        T.prop('duct', T._cyl(0.13, 1.2, 16, off=(-0.45 + k * 0.3, 0.1, 2.0)), (150, 150, 150), parent=furnace, ol=0.008, rough=0.35)
    fl = T.lamp((0.3, 3.3, 0.75), 40, (255, 140, 60), 0.3)
    coal = T.paint('coal', (26, 24, 24), rough=0.3, tex='noise', color2=(10, 10, 10), scale=20)
    rnd = random.Random(3)
    for i in range(70):  # the coal heap by the chute
        r = rnd.uniform(0.05, 0.11)
        a, d = rnd.uniform(0, math.tau), rnd.random() ** 0.6 * 1.0
        z = max(0.0, (1 - d) * 0.6) + r * 0.6
        T.mesh('coal', T._ico(r, 1, 0.25, seed=i), coal, loc=(-2.3 + math.cos(a) * d, 4.0 + math.sin(a) * d * 0.8, z))
    T.picture('chute', paint2d.sign('', 300, 200, bg=(170, 200, 230), fg=(0, 0, 0), border=(70, 50, 40)), 0.8, 0.5, loc=(-2.3, 5.88, 2.0), emit=1.2)
    K.shelf((2.9, 5.88, 0), w=1.4, levels=(1.1, 1.6), seed=7)
    if gas is not None:
        T.key(furnace, 'scale', gas - 0.01, (1, 1, 1))
        T.key(furnace, 'scale', gas + 0.25, (0.001, 0.001, 0.001))
        fl.data.energy = 40
        T.key(fl.data, 'energy', gas, 40)
        T.key(fl.data, 'energy', gas + 0.2, 0)
        g = T._link(bpy.data.objects.new('gasfurnace', None))
        g.location = (0.3, 4.2, 0)
        T.prop('gbody', T._box((1.2, 1.0, 1.6), off=(0, 0, 0.8), bevel=0.1), (236, 236, 230), parent=g, ol=0.016, rough=0.3)
        T.prop('gpanel', T._box((0.6, 0.04, 0.5), off=(0, -0.51, 1.1), bevel=0.03), (200, 205, 210), parent=g, ol=0.006, rough=0.3)
        T.mesh('gflame', T._box((0.36, 0.02, 0.08), off=(0, -0.53, 0.5)), T.flat('blueflame', (80, 150, 255), 8.0), parent=g, smooth=False)
        T.prop('gpipe', T._cyl(0.1, 1.0, 16, off=(0.3, 0, 2.1)), (190, 190, 192), parent=g, ol=0.008, rough=0.3)
        T.key(g, 'scale', gas + 0.18, (0.001, 0.001, 0.001), 'CONSTANT')
        T.key(g, 'scale', gas + 0.2, (0.2, 0.2, 0.2))
        T.key(g, 'scale', gas + 0.42, (1.12, 1.12, 1.12))
        T.key(g, 'scale', gas + 0.55, (1, 1, 1))
    return furnace


def smoky_street(T, S, seed=4):
    """Cincinnati in the 1930s: a brick main street with a chimney on every roof pouring black coal smoke."""
    W.day(T, seed=seed)
    W.street(T, signs=('HARDWARE', 'GROCER', 'BAKERY', 'BANK', 'DRUGS', 'BARBER', 'CINEMA', 'COAL CO.'), seed=seed, length=80)
    rnd = random.Random(seed)
    for y in range(6, 70, 9):
        for sx in (-1, 1):
            x = sx * (7.0 + rnd.uniform(0.3, 1.6))
            T.prop('chimney', T._box((0.5, 0.5, 2.2), off=(0, 0, 1.1)), (150, 74, 58), loc=(x, y + rnd.uniform(-1, 1), 3.4 + rnd.uniform(0, 1.2)), ol=0.01, tex='brick', color2=(120, 60, 46), scale=6)
            K.smoke_puffs((x, y, 5.8 + rnd.uniform(0, 1.2)), n=5, period=3.2, size=0.9, rise=6.0, color=(52, 48, 46), seed=y * 3 + sx)


def kutol_front(T, S):
    W.day(T, seed=6)
    T.ground(300, (122, 120, 116), (100, 98, 96), tex='noise', scale=0.4, z=-0.02)
    K.road([(-60, -3.0), (60, -3.0)], width=7, color=(70, 70, 74))
    K.sidewalk(-30, 30, -0.4, 1.2)
    K.building((0, 4.0, 0), w=12, d=8, h=6.0, wall=(170, 84, 62), trim=(230, 222, 200), roof=(70, 60, 56), windows=4,
               walls='brick', sign='KUTOL PRODUCTS CO.', sign_color=((40, 50, 70), (250, 240, 210)), signs=0, chimney=True, smoke=True, seed=12)
    T.picture('soapsign', paint2d.sign('SOAP  ·  CLEANERS', 1400, 260, bg=(240, 232, 206), fg=(150, 40, 30), border=(40, 50, 70)), 4.0, 0.74,
              loc=(0, -0.02, 2.9), frame=(60, 50, 40))
    for x in (-9.0, 9.0):
        K.building((x, 4.5, 0), w=6, d=6, h=4.0, wall=(196, 120, 90), trim=(80, 90, 110), roof=(80, 64, 56), windows=2, walls='brick', signs=0, seed=int(x) + 30)
    K.car((-5.0, -2.2, 0), color=(40, 60, 90), yaw=math.radians(90))
    K.lamp_post((-4.0, 0.9, 0))
    K.lamp_post((4.0, 0.9, 0))
    K.smoke_puffs((3.6, 6.0, 7.6), n=5, period=3.0, size=0.8, rise=6.0, color=(70, 66, 62), seed=4)


def works(T, S, colours=False, cans=True):
    """Inside the soap works: a mixing vat of putty (or of coloured dough), kneading tables, stacked tins."""
    W.factory(T, seed=3, length=20, cards=False, label='CLEANER')
    vat = T.prop('vat', T._cyl(0.9, 1.1, 32, off=(0, 0, 0.55)), (170, 174, 178), loc=(-2.4, 5.0, 0), ol=0.016, rough=0.3)
    T.prop('vatrim', T._cyl(0.95, 0.08, 32, off=(0, 0, 1.12)), (140, 144, 150), loc=(-2.4, 5.0, 0), ol=0.008, rough=0.3)
    fill = T.prop('vatfill', T._cyl(0.86, 0.06, 32, off=(0, 0, 1.07)), PUTTY if not colours else DOUGH[0], loc=(-2.4, 5.0, 0), ol=0.0, rough=0.7)
    paddle = T.prop('paddle', T._box((1.5, 0.08, 0.06), off=(0, 0, 1.25)), (120, 90, 60), loc=(-2.4, 5.0, 0), ol=0.006)
    T.key(paddle, 'rotation_euler', S.t0, (0, 0, 0), 'LINEAR')
    T.key(paddle, 'rotation_euler', S.t1, (0, 0, 7.0), 'LINEAR')
    if cans:
        rnd = random.Random(4)
        for i in range(36):
            x, y, z = 2.2 + (i % 6) * 0.26, 5.4 + (i // 18) * 0.3, ((i // 6) % 3) * 0.24
            if colours:
                tub(T, (x, y, z), color=DOUGH[(i + 1) % 5], lid=DOUGH[i % 5], name=f'stk{i}')
            else:
                T.prop('tin', T._cyl(0.11, 0.22, 20, off=(0, 0, 0.11)), (176, 182, 188), loc=(x, y, z), ol=0.005, rough=0.3)
                T.picture('tinlabel', paint2d.sign('CLEANER', 300, 140, bg=(240, 230, 200), fg=(40, 60, 110), border=(40, 60, 110)), 0.2, 0.09,
                          loc=(x, y - 0.112, z + 0.11), thick=0.002)
    return fill


def classroom(T, S, seed=2):
    """Kay's nursery-school room: a chalkboard, low tables, little chairs, alphabet cards, a big window."""
    T.sky((120, 170, 230), (250, 225, 190), 0.8)
    T.sun(35, -60, 3.0, (255, 236, 210))
    K.room(10, 10, 3.0, wall=(246, 236, 200), floor=(160, 110, 70), floor_tex='wood', at=(0, -3, 0))
    W.restyle_room((246, 236, 200), stripe=(236, 222, 180), scale=14)
    K.wainscot(10, 10, at=(0, -3, 0), color=(90, 140, 110), height=0.8)
    W.soft_light(T, 6, 3.0, fill=1.1)
    W.chalkboard((-0.6, WALL_Y - 0.04, 1.75), lines=('A  B  C', '1  2  3'), w=2.6, h=1.1)
    for i, ch in enumerate('ABCDEFG'):
        T.picture(f'abc{i}', paint2d.sign(ch, 200, 200, bg=[(250, 220, 90), (120, 190, 240), (250, 150, 160), (140, 210, 140)][i % 4],
                                          fg=(40, 40, 60), border=(255, 255, 255)), 0.32, 0.32, loc=(-3.4 + i * 1.1, WALL_Y - 0.03, 2.62), thick=0.005)
    K.window((4.88, 2.0, 1.6), 2.4, 1.5, 'hills', yaw=math.radians(-90), seed=seed + 3)
    for (x, y) in ((-1.2, 2.6), (1.4, 2.6)):  # low tables, little chairs
        T.prop('ktable', T._box((1.5, 0.9, 0.06), off=(0, 0, 0.56)), (230, 190, 120), loc=(x, y, 0), ol=0.008, tex='wood', scale=6)
        for dx in (-0.65, 0.65):
            for dy in (-0.38, 0.38):
                T.prop('kleg', T._box((0.06, 0.06, 0.54), off=(0, 0, 0.27)), (200, 160, 100), loc=(x + dx, y + dy, 0), ol=0.004)
    K.shelf((3.4, WALL_Y - 0.02, 0), w=1.8, levels=(0.6, 1.2), seed=seed + 5, items='books')
    K.plant((-4.2, 5.2, 0), 1.0, seed=seed)
    K.rug((0.2, 0.9, 0), 3.0, 1.6, seed=seed + 1)


# ---- shots ----
def s_hook(T, S):
    """Play-Doh was invented to… — macro on a coal-black wall: a ball of putty rolls down and leaves a clean stripe of
    rose wallpaper behind it."""
    parlor(T, S)
    b = putty_ball(T, BALL0)
    t1 = S.t1 + 0.1
    roll(T, b, S.t0 + 0.05, t1, BALL0, (STRIPE_X, BALL0[1], LOW_Z + 0.7))
    stripe(T, STRIPE_X, TOP_Z + BALL_R, LOW_Z + 0.7, S.t0 + 0.05, t1)
    cam = T.Cam(lens=LOOP_LENS, fstop=1.8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.62, 4.6, 2.05), (0.22, 5.9, 1.8))
    cam.focus(S.t0, BALL0).focus(S.t1, (STRIPE_X, BALL0[1], LOW_Z + 0.8))


def s_walls(T, S):
    """…clean your walls. — pull back wide: she rolls a second ball across the wall and grins at a dozen clean stripes."""
    parlor(T, S, stripes=[(STRIPE_X, TOP_Z + BALL_R, LOW_Z + 0.7)] + [(-0.15 - k * 0.22, 2.9, 1.0 + (k % 3) * 0.2) for k in range(4)])
    w = wife(T, S, at_=(0.9, 4.75, 0), face=-1)
    tw = at(S, 'walls.', S.t0 + 0.55)
    w.pose(S.t0, 'hold').hold(S.t0, 'putty').mood(S.t0, 'happy').pose(tw, 'present').mood(tw, 'proud').react(tw, 'pop')
    b = putty_ball(T, (0.55, WALL_Y - BALL_R - 0.004, 1.9))
    T.key(b, 'location', S.t0, (0.55, WALL_Y - BALL_R - 0.004, 1.9))
    T.key(b, 'location', S.t1, (2.3, WALL_Y - BALL_R - 0.004, 1.9))
    T.key(b, 'rotation_euler', S.t0, (0, 0, 0))
    T.key(b, 'rotation_euler', S.t1, (0, 17.0, 0))
    stripe(T, 0.48, 1.9, 2.32, S.t0, S.t1, horizontal=True)
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (0.6, 3.6, 1.6), (0.4, 5.9, 1.8)).key(S.t1, (0.2, 1.6, 1.1), (0.4, 5.9, 1.7))
    cam.focus(S.t0, (0.9, 4.75, 1.6))


def s_city(T, S):
    """1930s, Cincinnati, — a drone sinks through black coal smoke onto a brick main street; a banner names the city."""
    smoky_street(T, S)
    T.picture('banner', paint2d.sign('CINCINNATI, OHIO', 1600, 260, bg=(170, 40, 34), fg=(255, 245, 225), border=(255, 245, 225)), 6.0, 0.98,
              loc=(0, 22, 5.6))
    T.picture('year', paint2d.sign('1934', 700, 300, bg=(240, 230, 200), fg=(40, 40, 50), border=(40, 40, 50)), 1.6, 0.68,
              loc=(-4.2, 9.0, 3.4), rot=(0, 0, math.radians(30)), frame=(60, 50, 40))
    cam = T.Cam(lens=22, fstop=8)
    cam.key(S.t0, (0.0, -6.0, 14.0), (0, 30, 2.0)).key(S.t1, (0.6, 0.5, 2.2), (0, 22, 4.6))


def s_ohio(T, S):
    """Ohio. — down the sidewalk: a coal man shovels coal from a pile into a sidewalk chute while the chimneys pour
    smoke; parked cars at the curb."""
    smoky_street(T, S, seed=7)
    for ob in list(bpy.data.objects):  # clear the curb in front of him: hide the parked cars near the chute
        if ob.name.split('.')[0] == 'car' and ob.parent is None and ob.location.x > 0 and -3 < ob.location.y < 9:
            for o in [ob] + list(ob.children_recursive):
                o.hide_render = True
    c = T.Actor('coalman', COALMAN, at=(4.9, 3.6, 0.14), face=-1, h=2.0)
    c.pose(S.t0, 'hold').hold(S.t0, 'shovel').mood(S.t0, 'determined').react(S.t0 + 0.6, 'nod')
    coal = T.paint('coal', (26, 24, 24), rough=0.3, tex='noise', color2=(10, 10, 10), scale=20)
    rnd = random.Random(5)
    for i in range(24):
        r = rnd.uniform(0.05, 0.1)
        T.mesh('coal', T._ico(r, 1, 0.25, seed=i), coal, loc=(4.2 + rnd.uniform(-0.3, 0.3), 3.2 + rnd.uniform(-0.4, 0.4), 0.14 + r * 0.5))
    T.prop('chutehole', T._box((0.6, 0.6, 0.02)), (20, 18, 18), loc=(4.4, 4.4, 0.15), ol=0.006)
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (4.0, -0.9, 1.3), (4.6, 3.6, 1.2), roll=-4).key(S.t1, (4.2, 0.6, 1.2), (4.7, 3.8, 1.6), roll=2)
    cam.focus(S.t0, (4.9, 3.6, 1.4))


def s_coal(T, S):
    """Homes burn coal for heat, — in the cellar he shovels coal into the roaring furnace; the fire flares."""
    basement(T, S)
    c = T.Actor('coalman', COALMAN, at=(-1.0, 3.0, 0), face=1, h=2.0)
    c.pose(S.t0, 'hold').hold(S.t0, 'shovel').mood(S.t0, 'determined')
    th = at(S, 'heat,', S.t0 + 1.0)
    c.react(th - 0.3, 'lean').mood(th, 'laugh')
    cam = T.Cam(lens=22, fstop=3.2)
    cam.key(S.t0, (-2.4, 0.4, 0.5), (0.0, 4.0, 1.1)).key(S.t1, (-1.6, 1.3, 0.7), (0.3, 4.2, 0.9))
    cam.focus(S.t0, (-1.0, 3.0, 1.2)).focus(S.t1, (0.3, 3.6, 0.8))


def s_soot(T, S):
    """…and the soot turns wallpaper black. — in the parlor the soot creeps over the rose wallpaper; she gags."""
    tb = at(S, 'black.', S.t0 + 1.3)
    parlor(T, S, soot_in=(S.t0 + 0.1, tb))
    w = wife(T, S, at_=(0.6, 3.8, 0), face=-1)
    w.pose(S.t0, 'idle').mood(S.t0, 'happy').look(S.t0, 0.6)
    w.pose(S.t0 + 0.7, 'cower').mood(S.t0 + 0.7, 'disgust').react(S.t0 + 0.7, 'flinch').mood(tb, 'shout').react(tb, 'shake')
    cam = T.Cam(lens=24, fstop=3.5)
    cam.key(S.t0, (1.8, 0.6, 1.3), (-0.4, 5.9, 1.8)).key(S.t1, (1.4, 1.6, 1.4), (-0.2, 5.9, 1.8))
    cam.focus(S.t0, (0.6, 3.8, 1.6))


def s_kutol(T, S):
    """A soap company called Kutol — tilt up the soot-streaked brick front of the soap works to its sign."""
    kutol_front(T, S)
    e = T.Actor('kutol', KUTOL, at=(-1.0, 0.2, 0.14), face=1, h=2.0)
    e.pose(S.t0, 'present').mood(S.t0, 'smug')
    cam = T.Cam(lens=20, fstop=5)
    cam.key(S.t0, (0.6, -4.5, 0.4), (0.0, 0.0, 1.4)).key(S.t1, (0.3, -5.4, 1.2), (0.0, 0.0, 3.4))
    cam.focus(S.t0, (-1.0, 0.2, 1.4))


def s_putty(T, S):
    """…sells a soft, doughy putty — in the works the paddle churns a vat of putty; a worker squeezes a lump."""
    works(T, S)
    wk = T.Actor('worker', WORKER, at=(-0.9, 4.4, 0), face=-1, h=2.0)
    wk.pose(S.t0, 'hold').hold(S.t0, 'putty').mood(S.t0, 'happy').react(at(S, 'doughy', S.t0 + 1.0), 'pop')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (-2.2, 2.6, 2.6), (-2.4, 5.0, 1.0)).key(S.t1, (-0.6, 2.5, 1.8), (-1.4, 4.8, 1.3))
    cam.focus(S.t0, (-2.4, 5.0, 1.1)).focus(S.t1, (-0.9, 4.4, 1.5))


def s_rolls(T, S):
    """…that rolls the dirt right off. — tracking beside the ball as it rolls across the black wall; clean paper behind."""
    parlor(T, S)
    z = 1.8
    a, b = (-2.6, WALL_Y - BALL_R - 0.004, z), (1.2, WALL_Y - BALL_R - 0.004, z)
    ball = putty_ball(T, a)
    T.key(ball, 'location', S.t0, a, 'LINEAR')
    T.key(ball, 'location', S.t1, b, 'LINEAR')
    T.key(ball, 'rotation_euler', S.t0, (0, 0, 0), 'LINEAR')
    T.key(ball, 'rotation_euler', S.t1, (0, 3.8 / BALL_R, 0), 'LINEAR')
    stripe(T, a[0] - 0.05, z, b[0], S.t0, S.t1, horizontal=True)
    w = wife(T, S, at_=(1.9, 4.9, 0), face=-1)
    w.pose(S.t0, 'idle').mood(S.t0, 'surprised').mood(at(S, 'off.', S.t0 + 1.2), 'starstruck').react(at(S, 'off.', S.t0 + 1.2), 'jump')
    cam = T.Cam(lens=32, fstop=2.4)
    cam.key(S.t0, (-2.4, 4.6, 1.75), (-2.5, 5.9, 1.8), kind='LINEAR').key(S.t1, (1.0, 4.4, 1.8), (1.4, 5.9, 1.85), kind='LINEAR')
    cam.focus(S.t0, a).focus(S.t1, b)


def s_war(T, S):
    """Then, after World War II, — a newspaper spins in onto the parlor table: the war is over; crash zoom."""
    parlor(T, S)
    p = T.picture('paper', paint2d.newspaper('THE DAILY POST', 'WAR ENDS!\nPEACE AT\nLAST', 'Homes look to new comforts', 'AUGUST 1945'),
                  0.7, 0.9, loc=(-0.6, 3.6, 0.47), rot=(math.radians(-90), 0, 0), thick=0.004)
    tw = at(S, 'War', S.t0 + 0.8)
    T.key(p, 'location', S.t0, (-0.6, 3.6, 2.2))
    T.key(p, 'location', S.t0 + 0.4, (-0.6, 3.6, 0.47))
    T.key(p, 'rotation_euler', S.t0, (math.radians(-90), 0, 9.0))
    T.key(p, 'rotation_euler', S.t0 + 0.4, (math.radians(-90), 0, 0.12))
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (-0.6, 2.5, 1.9), (-0.6, 3.6, 0.47)).key(tw, (-0.6, 2.9, 1.7), (-0.6, 3.6, 0.47), lens=30)
    cam.key(tw + 0.15, (-0.6, 3.2, 1.45), (-0.6, 3.65, 0.47), lens=44).key(S.t1, (-0.6, 3.25, 1.42), (-0.6, 3.66, 0.47), lens=46)
    cam.focus(S.t0, (-0.6, 3.6, 0.5))


def s_switch(T, S):
    """…homes switch from coal to gas and oil. — the coal furnace shrinks away and a gleaming gas furnace pops up; the
    coal man shrugs and drops his shovel."""
    tg = at(S, 'gas', S.t0 + 1.3)
    basement(T, S, gas=tg - 0.2)
    c = T.Actor('coalman', COALMAN, at=(-1.4, 2.7, 0), face=1, h=2.0)
    c.pose(S.t0, 'hold').hold(S.t0, 'shovel').mood(S.t0, 'determined')
    c.mood(tg, 'surprised').react(tg, 'jump').pose(tg + 0.9, 'shrug').hold(tg + 0.9, None).mood(tg + 0.9, 'crying')
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (-0.6, -0.4, 1.2), (0.3, 4.2, 1.0)).key(S.t1, (0.6, 0.2, 1.5), (0.0, 4.0, 1.0))
    cam.focus(S.t0, (0.3, 3.6, 1.0))


def s_washable(T, S):
    """Washable wallpaper arrives. — the wallpaper shop's banner reads NEW — WASHABLE; a clerk wipes a sample clean with
    one swipe of a sponge."""
    W.shop(T, seed=5, sign='WALLPAPER')
    T.picture('washbanner', paint2d.sign('NEW!  WASHABLE', 1400, 300, bg=(230, 60, 50), fg=(255, 250, 230), border=(255, 230, 120)), 3.0, 0.64,
              loc=(-0.5, 5.6, 2.25), emit=0.6)
    rnd = random.Random(2)
    for i in range(9):  # rolls of paper on the display tables
        col = [(240, 200, 200), (200, 220, 240), (220, 240, 200), (250, 230, 170)][i % 4]
        T.prop('roll', T._cyl(0.1, 0.7, 20, axis='X'), col, loc=(-2.4 + (i % 3) * 0.75, 3.0 + (i // 3) * 0.25, 0.92 + (i // 3) * 0.02),
               ol=0.006, tex='stripes', color2=tuple(int(v * 0.8) for v in col), scale=20, rot=(0, 0, rnd.uniform(-0.1, 0.1)))
    W.display_table((-1.65, 3.25, 0), w=2.6)
    w = wife(T, S, at_=(1.2, 3.2, 0), face=-1)
    w.pose(S.t0, 'present').mood(S.t0, 'smirk').react(at(S, 'arrives.', S.t0 + 1.0), 'pop')
    cam = T.Cam(lens=22, fstop=3.5)
    cam.key(S.t0, (0.2, -1.2, 1.1), (-0.5, 5.6, 2.1)).key(S.t1, (-0.2, 0.4, 1.4), (-0.5, 5.6, 2.2))
    cam.focus(S.t0, (-0.5, 5.6, 2.2))


def s_nobody(T, S):
    """Nobody needs the putty anymore. — the works' storeroom: unsold tins stacked to the roof, a tumbleweed rolls by,
    the owner slumps."""
    works(T, S)
    e = T.Actor('kutol', KUTOL, at=(1.6, 3.0, 0), face=-1, h=2.0)  # in the aisle between the conveyor and a press
    e.pose(S.t0, 'shrug').mood(S.t0, 'crying').look(S.t0, -0.3)
    K.tumbleweed(S.t0, S.t1, (1.0, 8.0), (0.95, 0.2), 0.4)
    for i in range(5):  # cobwebs of dust: grey sheets on the tins
        T.prop('dust', T._box((0.6, 0.02, 0.4)), (200, 200, 196), loc=(2.6 + (i % 3) * 0.4, 5.2, 0.3 + i * 0.12), ol=0.0, rough=1.0)
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (1.3, -1.2, 1.6), (1.7, 3.6, 1.2)).key(S.t1, (1.4, 0.6, 1.45), (1.6, 3.2, 1.4))
    cam.focus(S.t0, (1.6, 3.0, 1.4))


def s_kay(T, S):
    """Kay Zufall, a nursery school teacher in the family, — dolly up the path of the little school; she waves."""
    W.day(T, seed=9)
    T.ground(300, (122, 160, 76), (96, 132, 58), tex='ground', scale=0.15, z=-0.02)
    W.country_road(T, y=-2.6, width=4.0, seed=9)
    W.schoolhouse((0, 6.0, 0), color=(178, 52, 42), sign='NURSERY SCHOOL')
    K.fence((-6, 2.0, 0), (-1.0, 2.0, 0), n=8)
    K.fence((1.0, 2.0, 0), (6, 2.0, 0), n=8)
    for x in (-5.5, 5.8):
        K.tree((x, 7.0, 0), 1.4, color=(90, 150, 65), seed=int(x))
    T.tufts('tufts', 1800, (-14, 14, -6, 18), seed=9, keep=lambda x, y: abs(y + 2.6) > 2.4 and not (abs(x) < 3.2 and 2.0 < y < 10))
    T.flowers('flowers', 300, (-14, 14, -6, 18), seed=10, keep=lambda x, y: abs(y + 2.6) > 2.6 and not (abs(x) < 3.2 and 2.0 < y < 10))
    k = T.Actor('kay', KAY, at=(0.0, 1.0, 0), h=2.0)
    k.pose(S.t0, 'wave').mood(S.t0, 'happy').pose(at(S, 'teacher', S.t0 + 2.0), 'present').mood(at(S, 'teacher', S.t0 + 2.0), 'proud')
    ks = kids(T, S, [(-1.6, 2.8), (1.5, 3.2), (-2.4, 4.0)], mood='laugh', pose='cheer')
    for i, kd in enumerate(ks):
        kd.react(S.t0 + 0.4 + i * 0.5, 'jump')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.6, -4.4, 1.0), (0.0, 2.0, 1.6)).key(S.t1, (0.3, -2.0, 1.3), (0.0, 2.0, 1.6))
    cam.focus(S.t0, (0, 1.0, 1.6))


def s_reads(T, S):
    """…reads that kids are modeling with wallpaper cleaner. — macro on the magazine page (a child making a putty
    animal), rack focus up to Kay's face lighting up."""
    classroom(T, S)
    K.desk((2.6, 4.2, 0), w=1.8)
    k = T.Actor('kay', KAY, at=(2.6, 4.9, 0), face=-1, h=2.0)
    tr = at(S, 'modeling', S.t0 + 1.0)
    k.pose(S.t0, 'hold').hold(S.t0, 'magazine').mood(S.t0, 'neutral').mood(tr, 'surprised').react(tr, 'pop').mood(tr + 0.9, 'starstruck')
    mag = W.magazine_img(title='HOME & SCHOOL', sub='CRAFTS FOR KIDS', tint=(70, 120, 190))
    T.picture('mag', mag, 0.42, 0.56, loc=(2.4, 3.85, 0.79), rot=(math.radians(-72), 0, 0.15), thick=0.004)
    dough_lumps(T, (2.9, 3.9, 0.76), n=3, seed=3, spread=0.15, r=(0.03, 0.05))
    cam = T.Cam(lens=40, fstop=1.8)
    cam.key(S.t0, (2.25, 3.05, 1.2), (2.4, 3.9, 0.8)).key(tr, (2.3, 3.0, 1.3), (2.45, 4.0, 0.9))
    cam.key(S.t1, (2.35, 2.6, 1.7), (2.6, 4.9, 1.75))
    cam.focus(S.t0, (2.4, 3.85, 0.8)).focus(tr + 0.2, (2.6, 4.9, 1.75))


def s_class(T, S):
    """She tries it with her class. — Kay sets a lump of putty on the low table; the kids crowd in."""
    classroom(T, S)
    k = T.Actor('kay', KAY, at=(-1.2, 3.4, 0), h=2.0)
    k.pose(S.t0, 'hold').hold(S.t0, 'putty').mood(S.t0, 'happy').pose(S.t0 + 0.9, 'present').hold(S.t0 + 0.9, None)
    lump = putty_ball(T, (-1.2, 2.6, 0.67), r=0.1)
    T.key(lump, 'scale', S.t0 + 0.85, (0.001, 0.001, 0.001), 'CONSTANT')
    T.key(lump, 'scale', S.t0 + 0.95, (1.2, 1.2, 0.8))
    T.key(lump, 'scale', S.t0 + 1.1, (1, 1, 1))
    ks = kids(T, S, [(-2.3, 2.0), (-0.1, 2.0), (-2.0, 1.2), (-0.4, 1.3)], mood='surprised')
    for i, kd in enumerate(ks):
        kd.mood(S.t0 + 1.0 + i * 0.1, 'awe').react(S.t0 + 1.0 + i * 0.1, 'lean')
    cam = T.Cam(lens=22, fstop=3.5)
    cam.key(S.t0, (-1.2, -1.2, 2.4), (-1.2, 2.6, 0.7)).key(S.t1, (-1.0, -0.2, 1.8), (-1.2, 2.6, 0.9))
    cam.focus(S.t0, (-1.2, 2.6, 0.8))


def s_love(T, S):
    """The kids love it. — top-down on the table: coloured snakes and lumps; then the kids explode with joy."""
    classroom(T, S)
    dough_lumps(T, (-1.2, 2.6, 0.59), n=9, seed=5, spread=0.55)
    ks = kids(T, S, [(-2.3, 2.0), (-0.1, 2.0), (-2.0, 3.3), (-0.4, 3.3)], mood='happy', hold='putty')
    tl = at(S, 'love', S.t0 + 0.5)
    for i, kd in enumerate(ks):
        kd.pose(tl, 'cheer').mood(tl, ['love', 'starstruck', 'laugh', 'love'][i]).react(tl + i * 0.07, 'jump')
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (-1.2, 2.2, 3.4), (-1.2, 2.62, 0.6)).key(tl, (-1.2, 1.4, 2.6), (-1.2, 2.6, 0.8))
    cam.key(S.t1, (-1.2, 0.2, 1.4), (-1.2, 2.6, 1.0))
    cam.focus(S.t0, (-1.2, 2.6, 0.6))


def s_idea(T, S):
    """Her idea? — Kay leans into frame; the bulb over her head snaps on."""
    classroom(T, S)
    k = T.Actor('kay', KAY, at=(0.6, 2.4, 0), h=2.0)
    ti = at(S, 'idea?', S.t0 + 0.2)
    k.pose(S.t0, 'think').mood(S.t0, 'neutral').pose(ti, 'pointUp').mood(ti, 'mischief').react(ti, 'pop')
    W.idea_bulb(T, ti, (0.6, 2.4, 2.55))
    cam = T.Cam(lens=32, fstop=2.2)
    cam.key(S.t0, (0.9, 0.2, 1.7), (0.6, 2.4, 2.0)).key(S.t1, (0.8, 0.7, 1.85), (0.6, 2.4, 2.15))
    cam.focus(S.t0, (0.6, 2.4, 1.9))


def s_toy(T, S):
    """Sell it as a toy. — in the owner's office Kay plants a tub of coloured dough on the desk; his eyes turn to
    dollar signs."""
    W.office(T, calendar=('MAY', '1955'), window='city', seed=4, sign='KUTOL PRODUCTS CO.')
    e = T.Actor('kutol', KUTOL, at=(0.1, 2.4, 0), h=2.0)
    tt = at(S, 'toy.', S.t0 + 0.6)
    e.pose(S.t0, 'fold').mood(S.t0, 'deadpan').pose(tt, 'raise').mood(tt, 'greedy').react(tt, 'jump')
    k = T.Actor('kay', KAY, at=(-1.0, 0.7, 0), h=2.0, back=True)
    k.pose(S.t0, 'present')
    t_ = tub(T, (0.35, 1.55, 1.05), s=1.4)
    T.key(t_, 'location', S.t0, (0.35, 1.2, 2.0))
    T.key(t_, 'location', S.t0 + 0.3, (0.35, 1.55, 1.05))
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (-0.9, -0.6, 1.6), (0.1, 2.0, 1.4)).key(S.t1, (-0.8, -0.1, 1.65), (0.15, 2.2, 1.55))
    cam.focus(S.t0, (0.1, 2.4, 1.6))


def s_1956(T, S):
    """In 1956, — the office calendar: the 1955 page tears away to 1956; crash zoom."""
    W.office(T, calendar=None, window='city', seed=4, sign='KUTOL PRODUCTS CO.')
    tt = at(S, '1956,', S.t0 + 0.12)
    new = paint2d.sign('1956', 600, 760, bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign', sub='JANUARY')
    old = paint2d.sign('1955', 600, 760, bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign', sub='DECEMBER')
    T.picture('newpage', new, 0.6, 0.76, loc=(2.2, 6.86, 2.0))
    pg = T.picture('tearpage', old, 0.6, 0.76, loc=(2.2, 6.84, 2.0))
    T.key(pg, 'location', tt, (2.2, 6.84, 2.0))
    T.key(pg, 'location', tt + 0.45, (1.5, 6.1, 1.0))
    T.key(pg, 'rotation_euler', tt, (0, 0, 0))
    T.key(pg, 'rotation_euler', tt + 0.45, (0.9, 0.6, 1.4))
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (1.9, 5.2, 1.85), (2.2, 6.86, 2.0)).key(tt + 0.1, (1.92, 5.3, 1.88), (2.2, 6.86, 2.0), lens=34)
    cam.key(tt + 0.25, (1.95, 5.4, 1.9), (2.2, 6.86, 2.0), lens=56).key(S.t1, (1.96, 5.45, 1.92), (2.2, 6.86, 2.0), lens=60)
    cam.focus(S.t0, (2.2, 6.86, 2.0))


def s_reborn(T, S):
    """…it's reborn with a new name. — the same vat now churns bright red dough; tubs in every colour stack up as the
    camera tracks down the line."""
    works(T, S, colours=True)
    for i in range(10):  # tubs riding the conveyor
        tb = tub(T, (0.0, 0.0, 0.9), color=DOUGH[i % 5], lid=DOUGH[(i + 2) % 5], name=f'line{i}')
        T.key(tb, 'location', S.t0, (0.0, -1.0 + i * 1.6, 0.92), 'LINEAR')
        T.key(tb, 'location', S.t1, (0.0, 1.4 + i * 1.6, 0.92), 'LINEAR')
    wk = T.Actor('worker', WORKER, at=(1.0, 3.2, 0), face=-1, h=2.0)
    wk.pose(S.t0, 'hold').hold(S.t0, 'dough').mood(S.t0, 'laugh')
    cam = T.Cam(lens=24, fstop=3.2)
    cam.key(S.t0, (-1.4, -0.4, 1.4), (0.0, 3.0, 0.9), kind='LINEAR').key(S.t1, (-1.2, 2.2, 1.5), (0.0, 6.0, 0.9), kind='LINEAR')
    cam.focus(S.t0, (0.0, 2.0, 1.0)).focus(S.t1, (0.0, 4.4, 1.0))


def s_name(T, S):
    """Play-Doh. — the hero tub: the lid pops off, a red ball of dough bounces out, the name lights up, kids cheer."""
    classroom(T, S)
    t_ = tub(T, (0.0, 2.6, 0.59), s=2.4, name='hero')
    tp = at(S, 'Play-Doh.', S.t0 + 0.1)
    lid = [o for o in bpy.data.objects if o.name.startswith('herolid')][0]
    T.key(lid, 'location', tp, (0, 0, 0))
    T.key(lid, 'location', tp + 0.35, (0.1, -0.05, 0.5))
    T.key(lid, 'rotation_euler', tp, (0, 0, 0))
    T.key(lid, 'rotation_euler', tp + 0.35, (1.1, 0.4, 0))
    ball = T.prop('redball', T._ico(0.14, 3, 0.05, seed=2), DOUGH[0], loc=(0, 2.6, 1.0), ol=0.008, rough=0.6)
    T.key(ball, 'location', tp, (0.0, 2.6, 0.9))
    T.key(ball, 'location', tp + 0.3, (0.0, 2.55, 1.6))
    T.key(ball, 'location', tp + 0.6, (0.0, 2.5, 1.25))
    name = T.picture('name', paint2d.sign('PLAY-DOH', 1400, 380, bg=(255, 212, 59), fg=(232, 60, 50), border=(232, 60, 50)), 1.8, 0.49,
                     loc=(0, 3.4, 1.85), emit=0.8)
    T.key(name, 'scale', tp - 0.01, (0, 0, 0), 'CONSTANT')
    T.key(name, 'scale', tp + 0.18, (1.15, 1.15, 1.15))
    T.key(name, 'scale', tp + 0.3, (1, 1, 1))
    ks = kids(T, S, [(-1.6, 2.4), (1.6, 2.4)], mood='awe')
    for kd in ks:
        kd.pose(tp + 0.1, 'cheer').mood(tp + 0.1, 'starstruck').react(tp + 0.1, 'jump')
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (0.0, 0.6, 0.9), (0.0, 2.6, 1.0)).key(S.t1, (0.0, -0.4, 1.2), (0.0, 2.6, 1.4))
    cam.focus(S.t0, (0, 2.6, 1.0))


def s_became(T, S):
    """A wall cleaner that became… — truck right from the old sooty wall, a tin of cleaner on the sill, to a toy-shop
    shelf stacked with bright tubs."""
    parlor(T, S, stripes=[(STRIPE_X, TOP_Z + BALL_R, LOW_Z + 0.7)])
    T.prop('oldtin', T._cyl(0.12, 0.24, 20, off=(0, 0, 0.12)), (176, 182, 188), loc=(-1.6, 5.5, 0.9), ol=0.006, rough=0.3)
    T.prop('sill', T._box((1.4, 0.5, 0.06), off=(0, 0, 0.87)), (104, 70, 46), loc=(-1.4, 5.55, 0), ol=0.006, tex='wood', scale=6)
    for i in range(18):  # the toy shelf by the window
        x, z = 2.2 + (i % 6) * 0.3, 0.9 + (i // 6) * 0.42
        T.prop('tshelf', T._box((1.9, 0.4, 0.04)), (240, 236, 226), loc=(2.95, 5.55, z - 0.02), ol=0.004) if i % 6 == 0 else None
        tub(T, (x, 5.55, z), color=DOUGH[i % 5], lid=DOUGH[(i + 2) % 5], name=f'shelf{i}')
    cam = T.Cam(lens=32, fstop=2.4)
    cam.key(S.t0, (-1.6, 4.2, 1.3), (-1.4, 5.9, 1.2), kind='LINEAR').key(S.t1, (2.9, 4.0, 1.5), (2.95, 5.9, 1.4), kind='LINEAR')
    cam.focus(S.t0, (-1.6, 5.5, 1.0)).focus(S.t1, (2.9, 5.55, 1.3))


def s_classic(T, S):
    """…a childhood classic. — crane up over the kids on the rug, every one of them squashing dough."""
    classroom(T, S)
    dough_lumps(T, (0.2, 0.9, 0.02), n=12, seed=8, spread=1.1)
    ks = kids(T, S, [(-1.0, 0.4), (1.3, 0.5), (-0.4, 1.6), (0.9, 1.7), (0.2, -0.2)], mood='laugh', pose='hold', hold='dough')
    for i, kd in enumerate(ks):
        kd.react(S.t0 + 0.3 + i * 0.25, 'jump').mood(S.t0 + 0.8, ['love', 'starstruck', 'laugh', 'proud', 'love'][i])
    k = T.Actor('kay', KAY, at=(-2.2, 2.6, 0), h=2.0)
    k.pose(S.t0, 'hips').mood(S.t0, 'proud')
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (0.2, -2.0, 1.0), (0.2, 1.0, 0.9)).key(S.t1, (0.2, -1.2, 3.6), (0.2, 1.2, 0.4))
    cam.focus(S.t0, (0.2, 0.9, 0.8))


def s_end(T, S):
    """Every legend has a beginning. — back to the black wall: she presses a fresh ball of putty to the top of it; push
    in to the first frame."""
    parlor(T, S)
    b = putty_ball(T, BALL0)
    T.key(b, 'location', S.t0, (STRIPE_X + 0.5, 5.2, 1.5))
    T.key(b, 'location', S.t1 - 0.35, (STRIPE_X + 0.04, WALL_Y - 0.2, TOP_Z - 0.05))
    T.key(b, 'location', S.t1 - 1 / 30, BALL0)
    w = wife(T, S, at_=(1.3, 4.6, 0), face=-1)
    w.pose(S.t0, 'hold').hold(S.t0, 'putty').mood(S.t0, 'mischief').pose(S.t0 + 0.6, 'present').hold(S.t0 + 0.6, None)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (1.6, 2.4, 1.6), (0.4, 5.9, 2.0))
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.fstop(1.8)
    cam.focus(S.t0, (1.3, 4.6, 1.7)).focus(S.t1 - 0.4, BALL0)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.15, 'type': 'squeak', 'gain': 0.35}]),
    shot(1.84, s_walls, trans='cut', sfx=[{'t': 2.5, 'type': 'pop', 'gain': 0.35}]),
    shot(3.98, s_city, trans='whip', sfx=[{'t': 4.2, 'type': 'whoosh', 'gain': 0.3}, {'t': 4.6, 'type': 'horn', 'gain': 0.15}]),
    shot(6.24, s_ohio, trans='cut', sfx=[{'t': 6.7, 'type': 'clank', 'gain': 0.3}]),
    shot(7.58, s_coal, trans='whip', sfx=[{'t': 7.8, 'type': 'fire', 'gain': 0.35}, {'t': 8.6, 'type': 'thud', 'gain': 0.3}]),
    shot(9.70, s_soot, trans='cut', sfx=[{'t': 10.4, 'type': 'drone', 'gain': 0.25}, {'t': 11.2, 'type': 'gasp', 'gain': 0.35}]),
    shot(12.38, s_kutol, trans='whip', sfx=[{'t': 12.5, 'type': 'whoosh', 'gain': 0.3}]),
    shot(14.46, s_putty, trans='cut', sfx=[{'t': 14.6, 'type': 'splat', 'gain': 0.3}, {'t': 15.6, 'type': 'squeak', 'gain': 0.3}]),
    shot(16.52, s_rolls, trans='cut', sfx=[{'t': 16.6, 'type': 'slide', 'gain': 0.35}, {'t': 17.9, 'type': 'sparkle', 'gain': 0.35}]),
    shot(19.06, s_war, trans='smash', sfx=[{'t': 19.1, 'type': 'paper', 'gain': 0.4}, {'t': 19.5, 'type': 'slam', 'gain': 0.4}]),
    shot(21.02, s_switch, trans='whip', sfx=[{'t': 22.2, 'type': 'boing', 'gain': 0.35}, {'t': 22.5, 'type': 'ding', 'gain': 0.3}]),
    shot(24.26, s_washable, trans='whip', sfx=[{'t': 24.5, 'type': 'sparkle', 'gain': 0.3}]),
    shot(26.48, s_nobody, trans='cut', sfx=[{'t': 26.6, 'type': 'crickets', 'gain': 0.4}, {'t': 27.6, 'type': 'gust', 'gain': 0.25}]),
    shot(29.14, s_kay, trans='whip', sfx=[{'t': 29.3, 'type': 'birds', 'gain': 0.2}, {'t': 29.8, 'type': 'cheer', 'gain': 0.2}]),
    shot(32.66, s_reads, trans='cut', sfx=[{'t': 32.8, 'type': 'page', 'gain': 0.4}, {'t': 33.7, 'type': 'gasp', 'gain': 0.3}]),
    shot(35.98, s_class, trans='cut', sfx=[{'t': 36.9, 'type': 'pop', 'gain': 0.35}]),
    shot(37.80, s_love, trans='cut', sfx=[{'t': 38.3, 'type': 'cheer', 'gain': 0.35}, {'t': 38.4, 'type': 'boing', 'gain': 0.3}]),
    shot(39.76, s_idea, trans='cut', sfx=[{'t': 39.9, 'type': 'ding', 'gain': 0.45}]),
    shot(40.92, s_toy, trans='whip', sfx=[{'t': 41.0, 'type': 'thud', 'gain': 0.3}, {'t': 41.6, 'type': 'coins', 'gain': 0.4}]),
    shot(42.66, s_1956, trans='cut', sfx=[{'t': 42.8, 'type': 'rip', 'gain': 0.45}]),
    shot(44.16, s_reborn, trans='whip', sfx=[{'t': 44.3, 'type': 'clank', 'gain': 0.25}, {'t': 45.5, 'type': 'pop', 'gain': 0.3}]),
    shot(46.66, s_name, trans='smash', sfx=[{'t': 46.7, 'type': 'pop', 'gain': 0.45}, {'t': 46.8, 'type': 'cheer', 'gain': 0.35}]),
    shot(47.94, s_became, trans='whip', sfx=[{'t': 48.0, 'type': 'whoosh', 'gain': 0.3}]),
    shot(50.60, s_classic, trans='cut', sfx=[{'t': 50.8, 'type': 'riser', 'gain': 0.3}, {'t': 52.2, 'type': 'shimmer', 'gain': 0.3}]),
    shot(52.40, s_end, trans='dissolve', sfx=[{'t': 54.3, 'type': 'squeak', 'gain': 0.3}]),
]
