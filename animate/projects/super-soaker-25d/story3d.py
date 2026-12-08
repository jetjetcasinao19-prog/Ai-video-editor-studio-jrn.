"""A Rocket Scientist's Bathroom Accident — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the
Rick's Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~1.8 s;
macro, worm's-eye, bird's-eye, dutch, over-the-shoulder, a drone over the backyards, punch-in zooms and a dolly zoom
on the box; whips, smashes and the odd dissolve; all text lives on signs, boxes and papers; the last shot lands on
the first frame (loop): "…has a beginning." → "A rocket scientist invented this toy…"

Same voice-over and word timings as ../super-soaker-vox and ../super-soaker-toon. Facts (as checked there): Lonnie
Johnson, a NASA/JPL engineer, was building a water-based heat pump in 1982 when a nozzle test on his bathroom sink
shot water across the room; he built a prototype from PVC pipe and a soda bottle; Larami licensed it; it went on sale
as the Power Drencher in 1990, was renamed Super Soaker, and sold about 27 million in its first three years
(Smithsonian Magazine; The Henry Ford; Larami/Hasbro history).
"""
import math

import paint2d
import scene3d as W
import sets3d as K
from render import shot

META = dict(
    title="A Rocket Scientist's Bathroom Accident", slug='super-soaker-25d',
    duration=53.0, voice='../super-soaker-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 112, 'root': 'E', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 2.9, 'mood': 'groove'}, {'from': 2.9, 'to': 16.3, 'mood': 'groove'},
                        {'from': 16.3, 'to': 22.8, 'mood': 'drive'}, {'from': 22.8, 'to': 29.3, 'mood': 'sad'},
                        {'from': 29.3, 'to': 45.3, 'mood': 'triumph'}, {'from': 45.3, 'to': 50.5, 'mood': 'groove'},
                        {'from': 50.5, 'to': 53.0, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
LONNIE = dict(outfit='tee', coat='#3f8fd8', shirt='#f4f4f0', hair='buzz', hairColor='#1b1612', mustache='thick', glasses='square', skin='brown', belt='#3a2a1a')
LONNIE_LAB = dict(LONNIE, outfit='labcoat', shirt='#3f8fd8', tie='#c4371f')
LARAMI = dict(outfit='suit', coat='#e8a33a', shirt='#f4f4f0', tie='#3f8fd8', hair='side', hairColor='#5a3a22', mustache='thin')


def EXEC(i=0):
    return dict(outfit='suit', coat=['#2e3a5a', '#3a3a3a', '#5a3a2a', '#2a4a3a'][i % 4], shirt='#f4efe4', tie=['#c4371f', '#4a8ad8', '#e8c34a'][i % 3],
                hair=['side', 'short', 'bald', 'side'][i % 4], hairColor=['#5a3a22', '#2a1c14', '#9a9a9a', '#8a5a2a'][i % 4], glasses='square' if i % 2 else None)


def KID(i=0):
    return dict(outfit='tee', coat=['#f2c230', '#3f8fd8', '#e05a8a', '#4caa5a', '#ff8a2a'][i % 5], hair=['spiky', 'ponytail', 'short', 'bun', 'spiky'][i % 5],
                hairColor=['#2a1c14', '#c9a24a', '#5a3a22', '#1b1612', '#8a5a2a'][i % 5], skin=['white', 'tan', 'dark', 'light', 'brown'][i % 5])


def CLERK(i=0):
    return dict(outfit='vest', coat='#c4371f', shirt='#f4f4f0', hair=['bun', 'short'][i % 2], hairColor=['#7a3a1a', '#2a1c14'][i % 2], skin=['light', 'tan'][i % 2])


FAUCET = (-1.2, 3.61, 1.11)   # the spout tip of the bathroom faucet (nozzle on it)


# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.35, 0.3, 0.75), (0.0, 2.4, 1.5), 24


def bath_set(T, S, wet=False, nozzle=True):
    W.bathroom(T, seed=2, nozzle=nozzle, wet=wet)


def hero(T, S, t_pump=None):
    """Lonnie in the bathroom with the finished toy (the loop frame)."""
    a = T.Actor('lonnie', LONNIE, at=(-0.35, 2.4, 0), face=1, h=2.1)
    a.pose(S.t0, 'present').hold(S.t0, 'soaker').mood(S.t0, 'smug')
    return a


# ---- shots ----
def s_hook(T, S):
    """A rocket scientist… — worm's-eye in the tiled bathroom: Lonnie hefts the giant water gun; push in."""
    bath_set(T, S)
    a = hero(T, S)
    a.react(S.at('rocket') + 0.1, 'nod')
    cam = T.Cam(lens=LOOP_LENS, fstop=2.8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.3, 0.8, 0.82), (0.0, 2.4, 1.55))


def s_invented(T, S):
    """…invented this toy — macro: the water gun on the edge of the tub, the camera glides along its barrel."""
    bath_set(T, S)
    W.soaker3d((1.2, 3.12, 0.6), s=1.0, yaw=math.radians(-15))
    cam = T.Cam(lens=40, fstop=1.6)
    cam.key(S.t0, (0.55, 2.55, 0.78), (1.25, 3.1, 0.66)).key(S.t1, (0.95, 2.45, 0.8), (1.3, 3.15, 0.66))
    cam.focus(S.t0, (1.0, 3.05, 0.66)).focus(S.t1, (1.45, 3.1, 0.66))


def s_accident(T, S):
    """…by accident, in his bathroom — whip, dutch: a crane drops into a soaked bathroom; Lonnie shrugs, dripping."""
    bath_set(T, S, wet=True)
    a = T.Actor('lonnie', LONNIE, at=(0.2, 2.2, 0), face=-1, h=2.1)
    a.pose(S.t0, 'shrug').mood(S.t0, 'confused').react(S.at('bathroom'), 'shake')
    W.splash(T, S.t0 + 0.2, (-0.3, 2.2, 2.6), n=14, speed=0.6, size=0.025, seed=5)
    cam = T.Cam(lens=18, fstop=4, dof=False)
    cam.key(S.t0, (1.8, -2.4, 2.7), (-0.2, 2.6, 0.9), roll=10).key(S.t1, (1.4, -1.4, 1.6), (-0.2, 2.6, 1.1), roll=6)


def s_1982(T, S):
    """In 1982 — macro on a wall calendar: MAY 1982; the lens pulls back to his crowded garage workshop."""
    W.workshop(T, seed=3)
    K.calendar((2.05, 5.86, 1.75), 'MAY', '1982', year='1982')
    cam = T.Cam(lens=50, fstop=2.0)
    cam.key(S.t0, (2.0, 4.9, 1.78), (2.05, 5.86, 1.75)).key(S.t1, (1.4, 2.6, 1.65), (1.5, 5.86, 1.6))
    cam.zoom(S.t0, 50).zoom(S.t1, 28)


def s_lonnie(T, S):
    """Lonnie Johnson — push in: Lonnie at his bench under a sign with his name, tightening a valve."""
    W.workshop(T, seed=3)
    T.picture('namesign', paint2d.sign('LONNIE JOHNSON', 1200, 280, bg=(30, 50, 90), fg=(255, 230, 150), border=(255, 212, 59)), 1.8, 0.42,
              loc=(0, 5.86, 2.45), frame=(70, 50, 35))
    a = T.Actor('lonnie', LONNIE_LAB, at=(0.1, 3.4, 0), face=-1, h=2.1)
    a.pose(S.t0, 'hold').hold(S.t0, 'wrench').mood(S.t0, 'happy').pose(S.at('Lonnie') + 0.3, 'present')
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (0.6, 0.0, 1.6), (0.05, 4.2, 1.85)).key(S.t1, (0.4, 1.0, 1.65), (0.05, 4.2, 1.95))


def s_nasa(T, S):
    """…an engineer who worked on NASA missions — worm's-eye at the launch pad: a rocket lifts off behind proud Lonnie."""
    W.launch_pad(T, seed=4, lift=(S.t0 + 0.5, S.t1 + 0.3))
    a = T.Actor('lonnie', LONNIE_LAB, at=(-1.2, 1.6, 0), face=1, h=2.1)
    a.pose(S.t0, 'hips').mood(S.t0, 'smug').pose(S.at('NASA'), 'pointUp').mood(S.at('NASA'), 'wow')
    cam = T.Cam(lens=18, fstop=5.6, dof=False)
    cam.key(S.t0, (-0.2, -1.6, 0.35), (0, 9, 4.0)).key(S.t1, (0.3, -1.2, 0.3), (0, 9, 7.5))
    cam.shake(0.006, 2.0)


def s_building(T, S):
    """…is building a cooling system — an orbit round the workbench: Lonnie wrenches pipes into his machine."""
    W.workshop(T, seed=3)
    W.heat_pump((0.6, 4.2, 0))
    a = T.Actor('lonnie', LONNIE_LAB, at=(-0.6, 3.6, 0), face=1, h=2.1)
    a.pose(S.t0, 'hold').hold(S.t0, 'wrench').mood(S.t0, 'determined').react(S.at('cooling'), 'nod')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-2.4, 0.9, 1.5), (0.1, 4.0, 1.3)).key(S.t1, (1.6, 0.6, 1.6), (0.1, 4.0, 1.3))


def s_water(T, S):
    """…that runs on water — macro on the machine's H2O COOLER plate; the lens punches in on the word WATER."""
    W.workshop(T, seed=3)
    W.heat_pump((0.0, 4.2, 0))
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.4, 2.6, 1.1), (0, 3.9, 0.95)).key(S.t1, (0.2, 2.8, 1.05), (0, 3.9, 0.85))
    cam.zoom(S.t0, 30).zoom(S.at('water') - 0.1, 34).zoom(S.at('water') + 0.15, 55)


def s_tests(T, S):
    """He tests a homemade nozzle — over Lonnie's shoulder at the sink: the orange nozzle on the faucet."""
    bath_set(T, S)
    eye, at = (-0.45, 2.35, 1.6), (-1.2, 3.65, 1.05)
    back = W.ots(T, 'lonnieback', LONNIE, eye, at, side=1, dist=0.75, off=0.32, h=2.1)
    cam = T.Cam(lens=32, fstop=2.0)
    cam.key(S.t0, eye, at).key(S.t1, (-0.55, 2.55, 1.5), at)
    cam.focus(S.t0, tuple(back.root.location)[:2] + (1.7,)).focus(S.t0 + 0.5, (-1.2, 3.62, 1.1))


def s_sink(T, S):
    """…on his bathroom sink — macro, a slow dolly zoom: the nozzle on the spout, a drop swelling under it."""
    bath_set(T, S)
    drop = T.mesh('drop', T._sphere(0.012, scale=(1, 1, 1.3)), W.water_mat(), loc=(FAUCET[0], FAUCET[1], FAUCET[2] - 0.035))
    T.key(drop, 'scale', S.t0, (0.3, 0.3, 0.3))
    T.key(drop, 'scale', S.t1 - 0.3, (1.3, 1.3, 1.3))
    cam = T.Cam(lens=35, fstop=2.0)
    cam.key(S.t0, (-0.95, 3.15, 1.15), FAUCET, lens=35)
    cam.vertigo(S.t0 + 0.1, S.t1, (-0.95, 3.15, 1.15), FAUCET, 35, 70)


def s_whoosh(T, S):
    """Whoosh! A blast of water — smash: the jet tears across the bathroom; Lonnie is blown backwards; shake."""
    bath_set(T, S, wet=True)
    t = S.at('Whoosh') - 0.05
    W.water_jet(T, t, S.t1 + 0.5, FAUCET, (2.6, -0.6, 1.6), r=0.03, sag=0.15, grow=0.35)
    a = T.Actor('lonnie', LONNIE, at=(-0.2, 2.6, 0), face=-1, h=2.1)
    a.pose(S.t0, 'cower').mood(S.t0, 'surprised').react(t + 0.05, 'flinch').pose(t + 0.3, 'halt').mood(t + 0.3, 'scared')
    cam = T.Cam(lens=20, fstop=4, dof=False)
    cam.key(S.t0, (2.2, -1.6, 1.3), (-0.6, 3.0, 1.2), roll=-8).key(S.t1, (2.0, -1.2, 1.25), (-0.4, 3.0, 1.2), roll=-14)
    cam.shake(0.012, 3.0)


def s_across(T, S):
    """…shoots across the room — the camera races beside the water front to the far wall: splash!"""
    bath_set(T, S, wet=True)
    W.water_jet(T, S.t0 - 1.0, S.t1 + 0.5, FAUCET, (3.3, 0.6, 1.4), r=0.03, sag=0.12, grow=0.2)
    W.splash(T, S.t0 + 0.6, (3.3, 0.6, 1.4), n=22, speed=1.4, seed=8)
    W.splash(T, S.t1 - 0.4, (3.3, 0.6, 1.4), n=16, speed=1.2, seed=9)
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (-0.6, 2.4, 1.3), (0.2, 3.0, 1.2)).key(S.t1, (2.2, 1.2, 1.4), (3.3, 0.6, 1.4))


def s_amazing(T, S):
    """This would make an amazing water gun — soaked Lonnie grins; an idea bulb pops on over his head; punch in."""
    bath_set(T, S, wet=True)
    a = T.Actor('lonnie', LONNIE, at=(0.0, 2.6, 0), face=-1, h=2.1)
    a.pose(S.t0, 'think').mood(S.t0, 'confused').pose(S.at('amazing'), 'pointUp').mood(S.at('amazing'), 'laugh').react(S.at('amazing'), 'jump')
    W.idea_bulb(T, S.at('amazing') - 0.1, (0.0, 2.6, 2.55), energy=40)
    W.splash(T, S.t0 + 0.1, (0.0, 2.6, 2.1), n=10, speed=0.5, size=0.02, seed=11)
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (0.2, 0.0, 1.5), (0, 2.6, 1.7)).key(S.t1, (0.15, 0.3, 1.55), (0, 2.6, 1.85))
    cam.zoom(S.t0, 26).zoom(S.at('amazing') - 0.1, 28).zoom(S.at('amazing') + 0.15, 42)


def s_prototype(T, S):
    """He builds a prototype — bird's-eye over the workbench: PVC pipe, a soda bottle, tape, the first water gun."""
    W.workshop(T, seed=3)
    T.prop('bench', T._box((1.6, 0.8, 0.9), off=(0, 0, 0.45)), (150, 104, 60), loc=(0, 2.4, 0), ol=0.01, tex='wood')
    T.prop('pvc1', T._cyl(0.03, 0.6, 12, axis='X'), (244, 244, 240), loc=(0.0, 2.35, 0.94), ol=0.004)
    T.prop('pvc2', T._cyl(0.03, 0.22, 12), (244, 244, 240), loc=(-0.22, 2.35, 0.83), ol=0.004)
    T.mesh('bottle', T._cyl(0.06, 0.24, 18, axis='X'), W.glass_mat((180, 230, 190)), loc=(0.05, 2.35, 1.04))
    T.prop('cap', T._cyl(0.025, 0.03, 12, axis='X'), (216, 56, 42), loc=(0.19, 2.35, 1.04), ol=0.003)
    T.prop('tape', T._cyl(0.06, 0.04, 16, r2=0.06), (200, 200, 196), loc=(0.45, 2.55, 0.92), ol=0.003)
    T.prop('saw', T._box((0.4, 0.08, 0.004)), (180, 186, 192), loc=(-0.5, 2.6, 0.905), rot=(0, 0, 0.4), ol=0.002)
    T.prop('pliers', T._box((0.18, 0.04, 0.012)), (216, 56, 42), loc=(0.5, 2.15, 0.91), rot=(0, 0, -0.6), ol=0.002)
    for k in range(4):
        T.prop('screw', T._cyl(0.006, 0.03, 6), (180, 186, 192), loc=(-0.3 + k * 0.05, 2.15, 0.915), rot=(math.pi / 2, 0, k), ol=0.0)
    a = T.Actor('lonnie', LONNIE_LAB, at=(0.1, 3.15, 0), face=-1, h=2.1)
    a.pose(S.t0, 'write').mood(S.t0, 'determined').react(S.at('prototype'), 'nod')
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (0.6, 1.25, 1.75), (0.0, 2.6, 1.05), roll=8).key(S.t1, (0.3, 1.45, 1.65), (0.0, 2.6, 1.1), roll=-4)


def s_years(T, S):
    """…but it takes years — a calendar's pages fly off the garage wall; the light turns to dusk; he keeps working."""
    W.workshop(T, seed=3)
    K.calendar((2.05, 5.86, 1.75), 'MARCH', '1989', year='1989')
    W.falling(T, S.t0, S.t1 + 0.6, (1.7, 2.4, 5.2, 5.7), n=9, size=(0.22, 0.3), z0=2.1, z1=0.0, seed=6, colors=((250, 248, 240),), spin=2.5)
    a = T.Actor('lonnie', LONNIE_LAB, at=(-0.35, 3.9, 0), face=1, h=2.1)
    a.pose(S.t0, 'hold').hold(S.t0, 'proto').mood(S.t0, 'tired').react(S.at('years'), 'nod')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.9, 0.9, 1.6), (1.4, 5.2, 1.6)).key(S.t1, (-0.6, 1.4, 1.6), (1.5, 5.2, 1.6))


def s_board(T, S):
    """…to get a toy company on board — dutch, over a row of grey suits: three executives say no, arms folded."""
    W.office(T, calendar=('JUNE', '1986'), sign='TOY CO.', seed=4)
    a = T.Actor('lonnie', LONNIE, at=(-1.4, 1.1, 0), face=1, h=2.1)
    a.pose(S.t0, 'present').hold(S.t0, 'proto').mood(S.t0, 'happy').mood(S.at('board'), 'sad').pose(S.at('board'), 'shrug')
    for i, x in enumerate((-0.6, 0.5, 1.5)):
        e = T.Actor(f'exec{i}', EXEC(i), at=(x, 2.5, 0), face=-1, h=2.1)
        e.pose(S.t0, 'fold').mood(S.t0, 'deadpan').react(S.at('company') + i * 0.12, 'shake')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (1.9, -1.8, 1.45), (-0.6, 2.0, 1.55), roll=12).key(S.t1, (1.5, -1.3, 1.45), (-0.6, 2.0, 1.55), roll=16)


def s_pushing(T, S):
    """He keeps pushing — a drone tracks Lonnie striding down a main street of toy companies, prototype in hand."""
    W.day(T, seed=7)
    W.street(T, signs=('TOYS', 'GAMES', 'HOBBY', 'TOY CO.', 'FUN INC.', 'PLAYTIME', 'TOYS', 'GAMES'), seed=7, length=70, cars=False)
    a = T.Actor('lonnie', LONNIE, at=(-4.6, 2.0, 0), h=2.1)
    a.walk(S.t0, S.t1 + 0.4, [(-4.6, 2.0), (-4.6, 8.0)])
    a.hold(S.t0, 'proto').mood(S.t0, 'determined')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (-5.0, -2.6, 4.4), (-4.6, 3.6, 1.0)).key(S.t1, (-5.0, 2.2, 4.2), (-4.6, 8.4, 1.0))


def s_finally(T, S):
    """Finally, a company called Larami — over Lonnie's shoulder: the Larami man pumps the prototype and squirts it."""
    W.office(T, calendar=('MAY', '1989'), sign='LARAMI', seed=5)
    m = T.Actor('larami', LARAMI, at=(0.3, 3.0, 0), face=-1, h=2.1)
    m.pose(S.t0, 'hold').hold(S.t0, 'proto').mood(S.t0, 'confused').mood(S.at('Larami'), 'wow')
    t = S.at('called')
    W.water_jet(T, t, S.t1 + 0.4, (0.0, 2.85, 1.15), (-1.8, 2.0, 1.4), r=0.018, sag=0.1, grow=0.25, name='squirt')
    eye, at = (1.6, 0.4, 1.75), (0.3, 3.0, 1.8)
    W.ots(T, 'lonnieback', LONNIE, eye, at, side=1, dist=1.5, off=0.62, h=2.0)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, eye, at).key(S.t1, (1.5, 0.7, 1.75), at)


def s_yes(T, S):
    """…says yes — snap zoom: a handshake over the desk, confetti bursts, both men cheer."""
    W.office(T, calendar=('MAY', '1989'), sign='LARAMI', seed=5)
    a = T.Actor('lonnie', LONNIE, at=(-0.55, 2.6, 0), face=1, h=2.1)
    m = T.Actor('larami', LARAMI, at=(0.55, 2.6, 0), face=-1, h=2.1)
    for x in (a, m):
        x.pose(S.t0, 'present').mood(S.t0, 'happy').pose(S.at('yes'), 'cheer').mood(S.at('yes'), 'laugh').react(S.at('yes'), 'jump')
    W.falling(T, S.at('yes') - 0.1, S.t1 + 0.6, (-1.6, 1.6, 1.6, 3.6), n=40, size=(0.04, 0.06), z0=3.2, z1=0.0, seed=7,
              colors=((216, 56, 42), (255, 212, 59), (63, 143, 216), (90, 216, 74)), name='confetti', spin=8)
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (0, -0.6, 1.6), (0, 2.6, 1.7)).key(S.t1, (0, -0.2, 1.6), (0, 2.6, 1.75))
    cam.zoom(S.t0, 28).zoom(S.at('yes') - 0.08, 30).zoom(S.at('yes') + 0.12, 44)


def s_1990(T, S):
    """In 1990, it hits stores — a crane glides down into a bright toy store under a NEW FOR 1990 banner."""
    W.toy_store(T, seed=2, name='POWER DRENCHER', banner='NEW FOR 1990', color=(90, 216, 74), fg=(255, 138, 42))
    for i, (x, y) in enumerate(((-1.2, 2.6), (0.9, 3.2), (-0.2, 1.4))):
        k = T.Actor(f'kid{i}', KID(i), at=(x, y, 0), face=1 if x < 0 else -1, h=1.55)
        k.pose(S.t0, ('point', 'cheer', 'wow')[i] if i != 2 else 'raise').mood(S.t0, 'wow').react(S.at('stores') + i * 0.1, 'jump')
    cam = T.Cam(lens=20, fstop=4, dof=False)
    cam.key(S.t0, (1.8, -2.8, 3.1), (0, 4.6, 1.4)).key(S.t1, (1.2, -1.8, 1.7), (0, 4.6, 1.5))


def s_drencher(T, S):
    """…as the Power Drencher — push in down the shelf: rows of boxes that read POWER DRENCHER."""
    W.toy_store(T, seed=2, name='POWER DRENCHER', banner='NEW FOR 1990', color=(90, 216, 74), fg=(255, 138, 42))
    cam = T.Cam(lens=28, fstop=2.0)
    cam.key(S.t0, (-1.2, 3.8, 1.25), (0.0, 5.5, 1.2)).key(S.t1, (-0.5, 4.5, 1.2), (0.0, 5.5, 1.2))
    cam.focus(S.t0, (-0.4, 5.5, 1.2)).focus(S.t1, (0.0, 5.5, 1.2))


def s_newname(T, S):
    """Then it gets a new name — the clerk yanks down the POWER DRENCHER banner: SUPER SOAKER underneath."""
    W.toy_store(T, seed=2, name='SUPER SOAKER', banner='SUPER SOAKER')
    old = T.picture('oldbanner', paint2d.sign('POWER DRENCHER', 1600, 360, bg=(90, 216, 74), fg=(255, 138, 42), border=(255, 212, 59)), 3.6, 0.8,
                    loc=(0, 4.86, 2.75), thick=0.01)
    t = S.at('name') - 0.2
    T.key(old, 'location', S.t0, (0, 4.86, 2.75))
    T.key(old, 'location', t, (0, 4.86, 2.75))
    T.key(old, 'location', t + 0.35, (0.4, 4.6, 0.3))
    T.key(old, 'rotation_euler', t, (0, 0, 0))
    T.key(old, 'rotation_euler', t + 0.35, (1.2, 0.3, 0.2))
    c = T.Actor('clerk', CLERK(0), at=(1.6, 4.0, 0), face=-1, h=2.0)
    c.pose(S.t0, 'raise').mood(S.t0, 'determined').pose(t + 0.1, 'cheer').mood(t + 0.1, 'laugh')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-0.8, 0.6, 1.4), (0.2, 4.8, 2.3)).key(S.t1, (-0.6, 1.2, 1.4), (0.2, 4.8, 2.4))


def s_soaker(T, S):
    """…the Super Soaker — dolly zoom on one box front: SUPER SOAKER; the store stretches behind it."""
    W.toy_store(T, seed=2, name='SUPER SOAKER', banner='SUPER SOAKER')
    tgt = (0.0, 5.52, 1.2)
    cam = T.Cam(lens=24, fstop=2.0)
    cam.key(S.t0, (0.0, 4.4, 1.25), tgt, lens=24)
    cam.vertigo(S.t0 + 0.05, S.t1, (0.0, 4.4, 1.25), tgt, 24, 70)


def s_three(T, S):
    """In three years — a drone sweeps over sunny backyards: kids everywhere, water arcs criss-crossing."""
    W.backyard(T, seed=5)
    for i, (x, y) in enumerate(((-3.5, 2.0), (-1.0, 5.0), (1.8, 2.4), (4.4, 6.5), (-5.0, 7.0))):
        k = T.Actor(f'kid{i}', KID(i), at=(x, y, 0), face=1 if i % 2 == 0 else -1, h=1.55)
        k.pose(S.t0, 'hold').hold(S.t0, 'soaker').mood(S.t0, 'laugh').react(S.t0 + 0.2 + i * 0.15, 'jump')
    W.water_jet(T, S.t0, S.t1 + 0.4, (-3.0, 2.0, 1.0), (-1.2, 5.0, 1.0), r=0.025, sag=0.4, grow=0.3, name='j1')
    W.water_jet(T, S.t0 + 0.2, S.t1 + 0.4, (2.2, 2.4, 1.0), (4.2, 6.5, 1.1), r=0.025, sag=0.4, grow=0.3, name='j2')
    W.water_jet(T, S.t0 + 0.4, S.t1 + 0.4, (-4.6, 7.0, 1.0), (-1.2, 5.0, 1.3), r=0.025, sag=0.35, grow=0.3, name='j3')
    cam = T.Cam(lens=20, fstop=8, dof=False)
    cam.key(S.t0, (-6.0, -6.0, 7.0), (0, 4.0, 0.5)).key(S.t1, (2.0, -6.5, 6.0), (0, 4.0, 0.5))


def s_sells(T, S):
    """…Larami sells — the cash register rings again and again; coins rain on the counter; boxes fly off the shelf."""
    W.toy_store(T, seed=2, name='SUPER SOAKER', banner='SUPER SOAKER')
    m = T.Actor('larami', LARAMI, at=(3.0, 1.4, 0), face=-1, h=2.1)
    m.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(S.at('sells'), 'jump')
    K.coins(S.t0 + 0.05, S.t1 + 0.3, (2.6, 0.4, 1.12), every=0.06)
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (1.4, -1.6, 1.5), (3.0, 0.8, 1.3), roll=-8).key(S.t1, (1.7, -1.2, 1.45), (3.0, 0.8, 1.35), roll=-4)


def s_million(T, S):
    """…about 27 million of them — a drone pushes down a warehouse aisle of cartons toward a 27,000,000 banner."""
    W.warehouse(T, seed=4, length=40, aisles=3)
    T.picture('million', paint2d.sign('27,000,000', 1600, 420, bg=(255, 212, 59), fg=(63, 143, 216), border=(216, 56, 42), sub='SOLD IN 3 YEARS'),
              3.4, 0.9, loc=(0, 24, 2.6), emit=0.6)
    for i, y in enumerate((3.0, 9.0, 15.0)):
        W.carton_stack((0.0, y, 0), 2, 1, 3, seed=i, labels=('SUPER SOAKER',))
    cam = T.Cam(lens=24, fstop=8, dof=False)
    cam.key(S.t0, (0.8, -6.0, 3.6), (0, 20, 2.6)).key(S.t1, (0.3, 17.0, 2.8), (0, 24, 2.6))
    cam.zoom(S.t0, 24).zoom(S.at('million') + 0.1, 24).zoom(S.at('million') + 0.4, 40)


def s_science(T, S):
    """A science experiment… — macro arc: the cooling machine and the water gun side by side on the bench."""
    W.workshop(T, seed=3)
    W.heat_pump((-0.7, 4.3, 0))
    T.prop('bench2', T._box((1.2, 0.7, 0.9), off=(0, 0, 0.45)), (150, 104, 60), loc=(0.6, 3.6, 0), ol=0.01, tex='wood')
    W.soaker3d((0.6, 3.6, 1.0), s=1.0, yaw=math.radians(200))
    cam = T.Cam(lens=32, fstop=2.0)
    cam.key(S.t0, (1.4, 2.3, 1.35), (0.2, 3.9, 1.05)).key(S.t1, (-0.2, 2.2, 1.4), (0.2, 3.9, 1.05))


def s_soaked(T, S):
    """…that soaked — worm's-eye under the arcs of water: two kids blast a third, who laughs, drenched."""
    W.backyard(T, seed=5)
    for i, (x, y, f) in enumerate(((-1.15, 3.3, 1), (1.15, 3.5, -1), (0.0, 4.6, -1))):
        k = T.Actor(f'kid{i}', KID(i + 1), at=(x, y, 0), face=f, h=1.55)
        if i < 2:
            k.pose(S.t0, 'hold').hold(S.t0, 'soaker').mood(S.t0, 'laugh')
        else:
            k.pose(S.t0, 'cower').mood(S.t0, 'surprised').pose(S.at('soaked'), 'cheer').mood(S.at('soaked'), 'laugh').react(S.at('soaked'), 'jump')
    W.water_jet(T, S.t0, S.t1 + 0.4, (-0.8, 3.3, 1.0), (-0.1, 4.6, 1.3), r=0.025, sag=0.3, grow=0.25, name='a')
    W.water_jet(T, S.t0 + 0.15, S.t1 + 0.4, (0.8, 3.5, 1.0), (0.1, 4.6, 1.2), r=0.025, sag=0.3, grow=0.25, name='b')
    W.splash(T, S.t0 + 0.4, (0.0, 4.5, 1.25), n=20, speed=1.2, seed=13)
    cam = T.Cam(lens=18, fstop=4)
    cam.key(S.t0, (0.3, 1.0, 0.3), (0, 4.4, 1.5)).key(S.t1, (-0.3, 1.3, 0.32), (0, 4.4, 1.6))


def s_generation(T, S):
    """…a whole generation — the crane rises over a crowd of kids cheering with water guns raised; sprinkler arcs."""
    W.backyard(T, seed=5)
    for i in range(9):
        x, y = -3.2 + (i % 5) * 1.6, 3.0 + (i // 5) * 1.5
        k = T.Actor(f'kid{i}', KID(i), at=(x, y, 0), face=1 if i % 2 else -1, h=1.55)
        k.pose(S.t0, 'cheer' if i % 2 else 'raise').hold(S.t0, 'soaker' if i % 2 == 0 else None).mood(S.t0, 'laugh').react(S.at('generation') + i * 0.05, 'jump')
    W.water_jet(T, S.t0, S.t1 + 0.4, (-2.4, 4.5, 1.6), (0.0, 3.0, 2.4), r=0.025, sag=-0.3, grow=0.3, name='g1')
    W.water_jet(T, S.t0 + 0.2, S.t1 + 0.4, (2.4, 4.5, 1.6), (0.2, 3.0, 2.4), r=0.025, sag=-0.3, grow=0.3, name='g2')
    cam = T.Cam(lens=22, fstop=5.6, dof=False)
    cam.key(S.t0, (0.0, -1.6, 1.2), (0, 3.6, 1.2)).key(S.t1, (0.0, -3.4, 4.2), (0, 3.6, 0.8))


def s_end(T, S):
    """Every legend has a beginning — back in the bathroom: push in on Lonnie and the toy; land on frame 1."""
    bath_set(T, S)
    hero(T, S)
    cam = T.Cam(lens=18, fstop=2.8)
    cam.key(S.t0, (1.6, -1.6, 1.6), (-0.35, 2.4, 1.3), lens=18)
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.15, 'type': 'pop', 'gain': 0.35}]),
    shot(1.04, s_invented, trans='cut', sfx=[{'t': 1.1, 'type': 'sparkle', 'gain': 0.3}]),
    shot(2.2, s_accident, trans='whip', sfx=[{'t': 2.25, 'type': 'whoosh', 'gain': 0.3}, {'t': 2.6, 'type': 'splash', 'gain': 0.35}]),
    shot(4.6, s_1982, trans='cut', sfx=[{'t': 4.7, 'type': 'tick', 'gain': 0.3}]),
    shot(6.0, s_lonnie, trans='whip', sfx=[{'t': 6.05, 'type': 'whoosh', 'gain': 0.25}]),
    shot(7.02, s_nasa, trans='smash', sfx=[{'t': 7.2, 'type': 'rumble', 'gain': 0.45}, {'t': 8.3, 'type': 'boom', 'gain': 0.35}]),
    shot(9.56, s_building, trans='cut', sfx=[{'t': 10.0, 'type': 'clank', 'gain': 0.35}, {'t': 10.6, 'type': 'clank', 'gain': 0.3}]),
    shot(11.08, s_water, trans='cut', sfx=[{'t': 11.8, 'type': 'hit', 'gain': 0.35}]),
    shot(13.0, s_tests, trans='whip', sfx=[{'t': 13.05, 'type': 'whoosh', 'gain': 0.25}]),
    shot(14.48, s_sink, trans='cut', sfx=[{'t': 14.6, 'type': 'reverse', 'gain': 0.3}, {'t': 15.8, 'type': 'drip', 'gain': 0.4}]),
    shot(16.3, s_whoosh, trans='smash', sfx=[{'t': 16.35, 'type': 'splash', 'gain': 0.5}, {'t': 16.4, 'type': 'whoosh', 'gain': 0.45}]),
    shot(18.42, s_across, trans='cut', sfx=[{'t': 19.0, 'type': 'splash', 'gain': 0.4}]),
    shot(20.28, s_amazing, trans='cut', sfx=[{'t': 20.75, 'type': 'ding', 'gain': 0.4}]),
    shot(22.94, s_prototype, trans='whip', sfx=[{'t': 23.0, 'type': 'whoosh', 'gain': 0.25}, {'t': 23.6, 'type': 'tape', 'gain': 0.3}]),
    shot(24.76, s_years, trans='dissolve', sfx=[{'t': 24.9, 'type': 'paper', 'gain': 0.35}]),
    shot(26.16, s_board, trans='cut', sfx=[{'t': 26.9, 'type': 'buzzer', 'gain': 0.35}]),
    shot(28.08, s_pushing, trans='whip', sfx=[{'t': 28.1, 'type': 'whoosh', 'gain': 0.3}]),
    shot(29.48, s_finally, trans='cut', sfx=[{'t': 30.6, 'type': 'splash', 'gain': 0.3}]),
    shot(31.46, s_yes, trans='smash', sfx=[{'t': 31.95, 'type': 'cheer', 'gain': 0.45}, {'t': 32.0, 'type': 'pop', 'gain': 0.35}]),
    shot(33.08, s_1990, trans='whip', sfx=[{'t': 33.1, 'type': 'whoosh', 'gain': 0.3}, {'t': 34.4, 'type': 'crowd', 'gain': 0.3}]),
    shot(34.96, s_drencher, trans='cut', sfx=[{'t': 35.5, 'type': 'sparkle', 'gain': 0.3}]),
    shot(37.08, s_newname, trans='cut', sfx=[{'t': 37.65, 'type': 'rip', 'gain': 0.45}]),
    shot(38.82, s_soaker, trans='cut', sfx=[{'t': 38.85, 'type': 'reverse', 'gain': 0.3}, {'t': 39.4, 'type': 'hit', 'gain': 0.45}]),
    shot(40.4, s_three, trans='whip', sfx=[{'t': 40.45, 'type': 'whoosh', 'gain': 0.3}, {'t': 40.8, 'type': 'crowd', 'gain': 0.3}]),
    shot(41.66, s_sells, trans='cut', sfx=[{'t': 41.7 + i * 0.2, 'type': 'ding', 'gain': 0.3} for i in range(4)]),
    shot(42.66, s_million, trans='whip', sfx=[{'t': 42.7, 'type': 'whoosh', 'gain': 0.3}, {'t': 43.5, 'type': 'hit', 'gain': 0.4}]),
    shot(45.44, s_science, trans='dissolve', sfx=[{'t': 45.6, 'type': 'airy', 'gain': 0.25}]),
    shot(46.42, s_soaked, trans='smash', sfx=[{'t': 46.5, 'type': 'splash', 'gain': 0.45}, {'t': 47.2, 'type': 'crowd', 'gain': 0.35}]),
    shot(48.4, s_generation, trans='cut', sfx=[{'t': 48.5, 'type': 'cheer', 'gain': 0.45}]),
    shot(50.64, s_end, trans='dissolve', sfx=[{'t': 50.8, 'type': 'riser', 'gain': 0.3}]),
]
