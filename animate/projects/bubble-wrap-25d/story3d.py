"""Bubble Wrap Was Meant for Your Walls — 2.5D: the channel's own 2D stickmen (styles/toon/character.mjs)
in real-3D Blender sets, shot with the Rick's Clips camera grammar (content/research/ricks-clips-study.md):
every shot moves; a new picture every ~1.9 s; worm's-eye, bird's-eye, dutch, macro, over-the-shoulder,
framed through a shop window, lens zooms and one dolly zoom on "very fragile"; whip pans, the odd
dissolve; all text lives on signs, papers and labels; the last shot lands on the first frame (loop):
"…has a beginning." → "This was supposed to go on your walls."

Same voice-over and word timings as ../bubble-wrap-vox and ../bubble-wrap-toon. Facts (as checked there):
Alfred Fielding and Marc Chavannes heat-sealed two shower curtains together in 1957 in Hawthorne, New
Jersey; they tried to sell it as textured wallpaper, then as greenhouse insulation; they founded Sealed
Air in 1960; IBM's 1401 (announced 1959) needed safe shipping and IBM became their first big customer
(Sealed Air company history; Smithsonian Magazine).
"""
import math

import paint2d
import scene3d as W
import sets3d as K
from render import shot

META = dict(
    title='Bubble Wrap Was Meant for Your Walls', slug='bubble-wrap-25d',
    duration=56.7, voice='../bubble-wrap-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 120, 'root': 'F', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 7.9, 'mood': 'groove'}, {'from': 7.9, 'to': 17.9, 'mood': 'drive'},
                        {'from': 17.9, 'to': 26.4, 'mood': 'sad'}, {'from': 26.4, 'to': 37.8, 'mood': 'drive'},
                        {'from': 37.8, 'to': 41.9, 'mood': 'tense'}, {'from': 41.9, 'to': 54.5, 'mood': 'triumph'},
                        {'from': 54.5, 'to': 56.7, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
FIELDING = dict(outfit='labcoat', shirt='#3f8fd8', hair='side', hairColor='#3a2a1a', glasses='square', mustache='thin')
MARC = dict(outfit='suit', coat='#7a4a2a', shirt='#f4efe4', tie='#e8c34a', hair='bald', mustache='thick', hairColor='#2a1c14', glasses='round')
MARKETER = dict(outfit='suit', coat='#2a4a6a', shirt='#f4efe4', tie='#d8382a', hat='fedora', hatColor='#5a4a3a', hair='short', hairColor='#3a2a1a')
HOUSEWIFE = dict(outfit='dress', coat='#e86a8a', hair='bun', hairColor='#7a3a1a', pattern='dots', patternColor='#f7c6d3')
GROWER = dict(outfit='apron', coat='#4a7a4a', shirt='#e8dcc0', hat='cap', hatColor='#3a5a3a', mustache='thick', hairColor='#5a4a3a')
MOVER = dict(outfit='uniform', coat='#6a5a3a', hat='cap', hatColor='#6a5a3a', hair='short', hairColor='#2a1c14')
KID = dict(outfit='tee', coat='#f2c230', hair='spiky', hairColor='#2a1c14', s=0.85)


def IBMER(i=0):
    return dict(outfit='suit', coat='#1f3a7a', shirt='#f4f4f0', tie='#f4f4f0', hair=['side', 'buzz', 'short'][i % 3], hairColor='#2a1c14',
                glasses='square' if i % 2 else None)


TOWNS = [dict(outfit='dress', coat='#3f8fd8', hair='bun', hairColor='#7a3a1a'), dict(outfit='suit', coat='#5a3a2a', hat='fedora', mustache='thin')]


# ---- props of this story ----
def iron(T, loc, yaw=0.0, parent=None):
    """The heat sealer: an electric iron with a red body and a steel plate."""
    root = T._link(T.bpy.data.objects.new('iron', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('ironplate', T._box((0.26, 0.14, 0.025), off=(0, 0, 0.012), bevel=0.01), (205, 208, 212), parent=root, ol=0.004, rough=0.2)
    T.prop('ironbody', T._box((0.24, 0.12, 0.07), off=(0, 0, 0.06), bevel=0.03), (200, 45, 38), parent=root, ol=0.006, rough=0.3)
    T.prop('ironhandle', T._box((0.16, 0.035, 0.035), off=(-0.01, 0, 0.14), bevel=0.012), (35, 30, 28), parent=root, ol=0.004)
    for x in (-0.07, 0.05):
        T.prop('ironpost', T._box((0.02, 0.02, 0.05), off=(x, 0, 0.11)), (35, 30, 28), parent=root, ol=0.0)
    return root


def curtains(T, loc, w=1.3, d=0.75, parent=None):
    """Two plastic shower curtains laid one on the other (a pale blue print over a clear one)."""
    T.prop('curtainA', T._box((w, d, 0.004), off=(0, 0, 0.002)), (150, 205, 230), loc=loc, parent=parent, ol=0.002, tex='stripes', color2=(190, 225, 240), scale=7, rough=0.2)
    T.prop('curtainB', T._box((w * 0.98, d * 0.98, 0.003), off=(0.01, -0.01, 0.006)), (225, 240, 248), loc=loc, parent=parent, ol=0.0, rough=0.15)


def switch_on(T, t, loc, energy=60):
    """A bare bulb that lights up at t (the idea)."""
    m = T.flat('ideabulb', (255, 225, 160), 0.05)
    em = m.node_tree.nodes['Emission'].inputs[1]
    for tt, v in ((t - 0.02, 0.05), (t, 4.0)):
        em.default_value = v
        em.keyframe_insert('default_value', frame=T.F(tt))
    T.prop('ideacord', T._cyl(0.006, 0.7, 6, off=(0, 0, 0.35)), (30, 30, 30), loc=loc, ol=0.0)
    T.mesh('ideaglass', T._sphere(0.05), m, loc=(loc[0], loc[1], loc[2] - 0.06))
    L = T.lamp((loc[0], loc[1], loc[2] - 0.15), 0.0, (255, 210, 150), 0.1)
    for tt, v in ((t - 0.02, 0.0), (t, energy)):
        L.data.energy = v
        L.data.keyframe_insert('energy', frame=T.F(tt))


def wrapped_cabinet(T, loc, yaw=0.0, wrap=True):
    """The 1401's cabinet, wrapped in bubble wrap for the trip."""
    root = W.cabinet(loc, 'lights', yaw=yaw, seed=7, label='1401')
    if wrap:
        m = W.bubble_mat(alpha=0.5)
        for (x, y, rz) in ((0, -0.03, 0), (0, 0.73, math.pi), (-0.48, 0.35, -math.pi / 2), (0.48, 0.35, math.pi / 2)):
            w = 0.94 if rz in (0, math.pi) else 0.74
            W.bubble_sheet((x, y, 0.9), w, 1.8, r=0.03, gap=0.075, rot=(math.radians(90), 0, rz), parent=root, mat=m, name='wrap')
        W.bubble_sheet((0, 0.35, 1.84), 0.96, 0.76, r=0.03, gap=0.075, parent=root, mat=m, name='wraptop')
    return root


def news(T):
    return paint2d.newspaper('THE DAILY RECORD', 'IBM TO SHIP\nNEW 1401\nCOMPUTER', 'Machines must travel safely to customers', '1959')


# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.95, 5.42, 1.98), (0.05, 5.8, 1.9), 50


def home_set(T, S):
    W.home(T, wallpaper=W.bubble_wall)
    h = T.Actor('wife', HOUSEWIFE, at=(-1.5, 4.3, 0), face=1, seed=2.0)  # left of the end shot's push-in
    h.pose(S.t0, 'present').mood(S.t0, 'smug').look(S.t0, -0.3)
    return h


# ---- shots ----
def s_hook(T, S):
    """This was supposed to go on your walls — macro: a camera glides along a wall of bubbles."""
    home_set(T, S)
    cam = T.Cam(lens=LOOP_LENS, fstop=1.4)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.6, 5.5, 1.94), (-0.35, 5.8, 1.86))


def s_walls(T, S):
    """…walls — worm's-eye wide: the whole living-room wall shimmers with bubbles; she shows it off."""
    h = home_set(T, S)
    h.mood(S.at('walls') + 0.2, 'happy').react(S.at('walls') + 0.1, 'pop')
    cam = T.Cam(lens=17, fstop=5)
    cam.key(S.t0, (2.9, 0.9, 0.32), (0.6, 5.0, 1.95)).key(S.t1, (2.3, 1.5, 0.4), (0.4, 5.0, 2.0))


def s_town(T, S):
    """Hawthorne, New Jersey — a drone drops out of the sky onto a 1950s main street; the town sign in front."""
    W.day(T, seed=5)
    W.street(T, seed=5, length=70, sign_at=('HAWTHORNE, N.J.', (3.6, -1.5)))
    T.picture('banner', paint2d.sign('HAWTHORNE  1957', 1600, 260, bg=(200, 50, 40), fg=(255, 245, 225), border=(255, 245, 225)), 6.0, 0.98,
              loc=(0, 22, 5.6))
    car = K.car((-1.6, 40, 0), color=(200, 60, 50), yaw=-math.pi / 2)
    T.key(car, 'location', S.t0, (-1.6, 40, 0), 'LINEAR')
    T.key(car, 'location', S.t1, (-1.6, 18, 0), 'LINEAR')
    for i, (x, y) in enumerate(((-5.6, 6.0), (5.4, 9.0))):
        a = T.Actor(f'town{i}', TOWNS[i], at=(x, y, 0))
        a.walk(S.t0, S.t1, [(x, y), (x, y - 2.2)])
    cam = T.Cam(lens=24, fstop=11, dof=False)
    cam.key(S.t0, (5, -12, 26), (0, 30, 0)).key(S.t1, (2.6, -5.5, 1.6), (0, 10, 2.6))


def s_two(T, S):
    """Two engineers — a wide push into the garage: the two men turn from the bench."""
    W.workshop(T, seed=3)
    f = T.Actor('fielding', FIELDING, at=(-0.75, 3.6, 0))
    m = T.Actor('marc', MARC, at=(0.75, 3.6, 0), face=-1)
    f.pose(S.t0, 'hips').mood(S.t0, 'smug').look(S.t0, -0.2)
    m.pose(S.t0, 'fold').mood(S.t0, 'determined').look(S.t0, 0.2)
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-2.9, -2.0, 1.15), (0, 3.9, 1.5)).key(S.t1, (-1.5, -0.6, 1.3), (0, 3.9, 1.55))


def s_alfred(T, S):
    """Alfred Fielding — rack focus from his name plate on the bench to his face."""
    W.workshop(T, seed=3)
    W.workbench((0, 2.7, 0), w=1.8, seed=8)
    f = T.Actor('fielding', FIELDING, at=(0, 3.7, 0), res=1.5)
    f.pose(S.t0, 'hold').mood(S.t0, 'neutral').look(S.t0, 0.25).mood(S.u(0.5), 'happy')
    plate = (0.3, 2.42, 1.01)
    T.picture('plate', paint2d.sign('ALFRED FIELDING', 900, 200, bg=(40, 40, 44), fg=(232, 200, 110), border=(232, 200, 110)), 0.45, 0.1,
              loc=plate, rot=(math.radians(-20), 0, math.radians(10)))
    cam = T.Cam(lens=40, fstop=1.6)
    cam.key(S.t0, (0.6, 1.45, 1.15), (0.1, 3.7, 1.55)).key(S.t1, (0.45, 1.25, 1.3), (0.05, 3.7, 1.7))
    cam.focus(S.t0, plate).focus(S.u(0.35), plate).focus(S.u(0.7), (0, 3.7, 1.7))


def s_marc(T, S):
    """…and Marc Chavannes — over Fielding's shoulder onto Marc, who holds up a shower curtain."""
    W.workshop(T, seed=3)
    f = T.Actor('fielding', FIELDING, at=(-0.8, 2.3, 0), back=True)
    m = T.Actor('marc', MARC, at=(0.55, 4.0, 0), face=-1, res=1.4)
    f.pose(S.t0, 'hips')
    m.pose(S.t0, 'present').mood(S.t0, 'smug').nod(S.at('Marc') + 0.3)
    T.picture('marcplate', paint2d.sign('MARC CHAVANNES', 900, 200, bg=(40, 40, 44), fg=(232, 200, 110), border=(232, 200, 110)), 0.45, 0.1,
              loc=(1.15, 4.28, 1.01), rot=(math.radians(-20), 0, math.radians(-12)))
    cam = T.Cam(lens=28, fstop=1.2)
    cam.key(S.t0, (-1.25, 0.25, 1.95), (0.45, 4.0, 1.8)).key(S.t1, (-1.05, 0.65, 1.9), (0.45, 4.0, 1.82))


def s_seal(T, S):
    """…heat-sealed two plastic shower curtains — bird's-eye on the bench: the iron runs the seam, steam rises."""
    W.workshop(T, seed=3)
    curtains(T, (0, 4.55, 0.965))
    ir = iron(T, (-0.6, 4.2, 0.975))
    T.key(ir, 'location', S.t0, (-0.6, 4.22, 0.975))
    T.key(ir, 'location', S.u(0.5), (0.1, 4.22, 0.975))
    T.key(ir, 'location', S.t1, (0.6, 4.4, 0.975))
    for k in range(4):
        K.steam((-0.4 + k * 0.3, 4.22, 1.06), seed=k + 3)
    T.prop('sealline', T._box((1.25, 0.012, 0.002), off=(0, 0, 0)), (120, 160, 190), loc=(0, 4.22, 0.973), ol=0.0)
    cam = T.Cam(lens=30, fstop=4)
    cam.key(S.t0, (0.2, 3.75, 3.0), (0, 4.5, 0.97), roll=-20).key(S.t1, (-0.1, 4.0, 2.7), (0, 4.5, 0.97), roll=12)


def s_lift(T, S):
    """…together — low angle: the two lift the sealed sheet between them, grinning."""
    W.workshop(T, seed=3)
    f = T.Actor('fielding', FIELDING, at=(-0.85, 3.4, 0))
    m = T.Actor('marc', MARC, at=(0.85, 3.4, 0), face=-1)
    t = S.at('together')
    f.pose(S.t0, 'raise').mood(S.t0, 'happy').react(t, 'jump', 0.5)
    m.pose(S.t0, 'raise').mood(S.t0, 'laugh').react(t, 'jump', 0.5)
    sh = W.bubble_sheet((0, 3.25, 1.75), 1.2, 0.8, r=0.012, gap=0.032, rot=(math.radians(90), 0, 0), name='lifted')
    T.key(sh, 'location', S.t0, (0, 3.25, 1.35))
    T.key(sh, 'location', S.u(0.35), (0, 3.25, 1.8))
    cam = T.Cam(lens=20, fstop=3.5)
    cam.key(S.t0, (0.3, 0.9, 0.45), (0, 3.4, 1.7)).key(S.t1, (-0.2, 1.4, 0.5), (0, 3.4, 1.8))


def s_air(T, S):
    """Air gets trapped inside — macro skimming the sheet: the bubbles swell up in a wave."""
    W.workshop(T, seed=3)
    rows = []
    for j in range(4):
        sh = W.bubble_sheet((0, 4.3 + j * 0.18, 0.965), 1.4, 0.18, r=0.016, gap=0.04, name=f'air{j}', seed=j + 1)
        t0 = S.t0 + 0.15 + j * 0.25
        T.key(sh, 'scale', t0, (1, 1, 0.05))
        T.key(sh, 'scale', t0 + 0.45, (1, 1, 1.15))
        T.key(sh, 'scale', t0 + 0.65, (1, 1, 1.0))
        rows.append(sh)
    cam = T.Cam(lens=50, fstop=2.4)
    cam.key(S.t0, (0.7, 3.85, 1.2), (0.0, 4.55, 0.97)).key(S.t1, (0.2, 3.9, 1.18), (-0.45, 4.55, 0.97))


def s_tiny(T, S):
    """Tiny bubbles — Marc holds the sheet up to the window; the light shines through every bubble."""
    W.workshop(T, seed=3)
    m = T.Actor('marc', MARC, at=(-2.9, 4.6, 0), face=1, res=1.3)
    m.pose(S.t0, 'raise').mood(S.t0, 'wow')
    sh = W.bubble_sheet((-2.9, 4.95, 1.95), 0.9, 0.7, r=0.014, gap=0.036, rot=(math.radians(90), 0, 0), name='tiny')
    T.key(sh, 'rotation_euler', S.t0, (math.radians(90), 0, math.radians(-8)))
    T.key(sh, 'rotation_euler', S.t1, (math.radians(90), 0, math.radians(6)))
    back = T.lamp((-2.9, 5.6, 2.0), 160, (255, 245, 225), 1.2, kind='AREA')
    back.rotation_euler = (math.radians(-90), 0, 0)
    cam = T.Cam(lens=35, fstop=2.0)
    cam.key(S.t0, (-2.2, 3.1, 1.6), (-2.9, 4.9, 1.9)).key(S.t1, (-3.5, 3.25, 1.65), (-2.9, 4.9, 1.92))


def s_idea(T, S):
    """Their big idea? — worm's-eye on Fielding thinking; the bare bulb above him flicks on."""
    W.workshop(T, seed=3, lamp=False)
    f = T.Actor('fielding', FIELDING, at=(0, 3.6, 0), res=1.4)
    t = S.at('idea')
    f.pose(S.t0, 'think').mood(S.t0, 'think').pose(t + 0.05, 'pointUp').mood(t + 0.05, 'surprised').react(t + 0.05, 'jump', 0.4)
    switch_on(T, t, (0.15, 3.55, 2.65))
    cam = T.Cam(lens=18, fstop=3.5)
    cam.key(S.t0, (0.5, 2.3, 0.35), (0.05, 3.6, 2.0), roll=6).key(S.t1, (0.35, 2.55, 0.4), (0.05, 3.6, 2.15), roll=-4)


def s_wallpaper(T, S):
    """Textured wallpaper — their shop: rolls on the tables, a bubble sample panel; a dutch push on Fielding's pitch."""
    W.shop(T, seed=2, sign='TEXTURED WALLPAPER  NEW!')
    board = W.bubble_sheet((0, 0, 1.35), 1.2, 1.0, r=0.03, gap=0.075, rot=(math.radians(90), 0, 0), backing=(242, 214, 160), name='sample')
    board.location = (-2.6, 4.2, 1.35)
    board.rotation_euler = (math.radians(90), 0, math.radians(22))
    for dx in (-0.45, 0.45):
        T.prop('easel', T._box((0.05, 0.05, 1.9), off=(0, 0, 0.95)), (110, 75, 50), loc=(-2.6 + dx * 0.93, 4.2 + dx * 0.37 + 0.06, 0), rot=(math.radians(-6), 0, 0))
    for i, x in enumerate((-1.6, 0.6)):
        W.display_table((x, 2.8, 0))
        for k in range(3):
            W.roll((x - 0.4 + k * 0.4, 2.8, 0.85), r=0.1, length=0.6, yaw=math.pi / 2 + 0.1 * k, bubbles=(k == 1))
    f = T.Actor('fielding', FIELDING, at=(-0.5, 1.7, 0), res=1.3)
    f.pose(S.t0, 'present').mood(S.t0, 'smug').pose(S.at('wallpaper'), 'cheer').mood(S.at('wallpaper'), 'happy')
    cam = T.Cam(lens=24, fstop=3)
    cam.key(S.t0, (1.4, -1.6, 1.4), (-0.6, 2.0, 1.6), roll=-9).key(S.t1, (0.6, -0.6, 1.5), (-0.6, 2.0, 1.7), roll=-4)


def s_nobody(T, S):
    """Nobody bought it — through the shop window from the street: he waits alone among the rolls; crickets."""
    W.shop(T, seed=2, sign='TEXTURED WALLPAPER  NEW!', lamp=False)
    for x in (-1.6, 0.6):
        W.display_table((x, 2.8, 0))
        for k in range(3):
            W.roll((x - 0.4 + k * 0.4, 2.8, 0.85), r=0.1, length=0.6, yaw=math.pi / 2 + 0.1 * k)
    f = T.Actor('fielding', FIELDING, at=(-0.4, 3.6, 0))
    f.pose(S.t0, 'hold').mood(S.t0, 'sad').look(S.t0, -0.3).react(S.at('bought'), 'flinch')
    front = W.shared('shopfront', (64, 96, 74), rough=0.7, tex='siding', color2=(50, 78, 60), scale=10)
    K.frame_through((0.2, -1.6, 0.9), w=6.0, h=3.4, hole=(1.6, 1.3), sill=0.9, color=(236, 226, 200), wall=front)
    T.picture('fascia', paint2d.sign('FIELDING & CHAVANNES  WALLCOVERINGS', 1600, 240, bg=(30, 50, 40), fg=(245, 230, 180), border=(200, 170, 100)),
              2.6, 0.38, loc=(0.2, -1.69, 2.62))
    K.sidewalk(-4, 4, -6.5, -1.65)
    T.picture('sale', paint2d.sign('SALE', 500, 220, bg=(250, 245, 230), fg=(190, 35, 30), border=(190, 35, 30)), 0.5, 0.22,
              loc=(0.7, -1.66, 1.2), rot=(0, math.radians(6), 0))
    cam = T.Cam(lens=30, fstop=3.5)
    cam.key(S.t0, (0.6, -5.2, 1.55), (-0.3, 3.4, 1.5), kind='LINEAR').key(S.t1, (0.3, -4.3, 1.5), (-0.35, 3.5, 1.5), kind='LINEAR')


def s_again(T, S):
    """So they tried again — back at the bench: both fists up, a quick dutch push-in."""
    W.workshop(T, seed=3)
    f = T.Actor('fielding', FIELDING, at=(-0.7, 3.5, 0), res=1.2)
    m = T.Actor('marc', MARC, at=(0.7, 3.5, 0), face=-1, res=1.2)
    t = S.at('again')
    f.pose(S.t0, 'hold').mood(S.t0, 'tired').pose(S.at('tried'), 'fist').mood(S.at('tried'), 'determined').react(t, 'fist')
    m.pose(S.t0, 'fold').mood(S.t0, 'tired').pose(S.at('tried') + 0.1, 'fist').mood(S.at('tried') + 0.1, 'determined')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.3, 0.2, 1.4), (0, 3.5, 1.65), roll=8).key(S.t1, (0.1, 1.2, 1.45), (0, 3.5, 1.7), roll=-3)


def greenhouse_set(T, seed=6):
    W.day(T, seed=seed)
    T.ground(400, (122, 162, 76), (92, 130, 58), 'ground', 0.06)
    K.hills(600, 50, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 20))
    W.far(T, seed, town_yaw=30, keep=lambda x, y: y > 30 or abs(x) > 40)
    W.greenhouse(T, at=(0, 2, 0), lined=True, seed=seed)
    W.greenhouse(T, at=(-9, 6, 0), lined=False, seed=seed + 1)
    K.fields((-80, 80, 20, 100), n=8, seed=seed)
    W.meadow(T, lambda x, y: not (abs(x) < 3.6 and -1 < y < 15) and not (abs(x + 9) < 3.6 and 3 < y < 19), n=2200, seed=seed)
    for i, (x, y) in enumerate(((7, 6), (9, 14), (-15, 2), (12, 22))):
        K.tree((x, y, 0), 1.4, color=(90, 140, 62), seed=i + seed)
    K.barrel((3.6, 0.6, 0), color=(60, 110, 160))
    K.crate((-3.8, 0.4, 0), s=0.6)


def s_greenhouse(T, S):
    """Greenhouse insulation — crane down through the glasshouse door: every pane lined with bubbles."""
    greenhouse_set(T)
    f = T.Actor('fielding', FIELDING, at=(-0.35, 7.0, 0))
    m = T.Actor('marc', MARC, at=(0.45, 7.4, 0), face=-1)
    f.pose(S.t0, 'present').mood(S.t0, 'smug')
    m.pose(S.t0, 'hips').mood(S.t0, 'happy')
    cam = T.Cam(lens=22, fstop=5)
    cam.key(S.t0, (1.5, -5.0, 5.2), (0, 6.0, 1.4)).key(S.t1, (0.2, -0.2, 1.5), (0, 7.2, 1.6))


def s_flop(T, S):
    """That flopped too — over Fielding's shoulder: the grower shakes his head as a sheet sags off the glass."""
    greenhouse_set(T)
    f = T.Actor('fielding', FIELDING, at=(-0.75, 4.6, 0), back=True)
    g = T.Actor('grower', GROWER, at=(0.45, 6.6, 0), face=-1, res=1.4)
    t = S.at('flopped')
    f.pose(S.t0, 'present')
    g.pose(S.t0, 'fold').mood(S.t0, 'angry').react(t, 'shake').mood(t + 0.3, 'deadpan')
    # a sheet lining the right-hand glass peels off at the top and sags inward
    sag = W.bubble_sheet((2.86, 7.2, 1.7), 1.6, 1.4, r=0.022, gap=0.06, rot=(math.radians(90), 0, math.radians(-90)), name='sag')
    for tt, rx, x, z in ((S.t0, 90, 2.86, 1.7), (t + 0.1, 90, 2.86, 1.7), (t + 0.7, 52, 2.55, 1.35), (S.t1, 48, 2.5, 1.3)):
        T.key(sag, 'rotation_euler', tt, (math.radians(rx), 0, math.radians(-90)))
        T.key(sag, 'location', tt, (x, 7.2, z))
    cam = T.Cam(lens=28, fstop=1.2)
    cam.key(S.t0, (-1.25, 2.6, 1.95), (0.4, 6.6, 1.8)).key(S.t1, (-1.05, 3.0, 1.9), (0.4, 6.6, 1.82))


def lot_set(T, evening=True, seed=8):
    W.day(T, evening=evening, seed=seed)
    _, grassy = T.lot_ground(200, dirt=(176, 160, 132), dirt2=(130, 116, 92), center=(0, 1.0), r0=8, r1=13)
    K.building((0, 4.5, 0), w=6.5, d=6, h=3.2, wall=(176, 96, 70), trim=(70, 90, 110), roof=(80, 70, 66), windows=1, walls='brick',
               glow=evening, signs=1, seed=seed)
    K.hills(500, 40, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 10))
    W.far(T, seed, evening, keep=lambda x, y: abs(y + 8) > 12)
    W.meadow(T, lambda x, y: grassy(x, y), n=1800, seed=seed, evening=evening)
    for i, (x, y) in enumerate(((-9, 6), (8, 8), (-14, 14), (13, 16))):
        K.tree((x, y, 0), 1.3 + 0.2 * (i % 2), color=(85, 135, 60), seed=i + seed)
    K.lamp_post((-2.6, 1.2, 0), glow=evening)
    K.crate((0.9, 2.4, 0), s=0.6)
    K.crate((-0.3, 2.5, 0), s=0.55, yaw=0.4)
    K.barrel((3.9, 3.6, 0))
    W.carton_stack((2.6, 3.4, 0), 2, 1, 2, seed=seed)


def s_quit(T, S):
    """Most people would quit here — dusk outside the garage: the two slump on crates; a slow pull back."""
    lot_set(T)
    f = T.Actor('fielding', FIELDING, at=(-0.45, 1.6, 0))
    m = T.Actor('marc', MARC, at=(0.55, 1.7, 0), face=-1)
    f.pose(S.t0, 'hold').mood(S.t0, 'sad').look(S.t0, -0.4)
    m.pose(S.t0, 'facepalm').mood(S.t0, 'tired')
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (0.6, -2.0, 1.2), (0, 1.8, 1.4)).key(S.t1, (1.6, -5.6, 1.7), (0, 2.2, 1.6))


def s_didnt(T, S):
    """They didn't — smash: Fielding springs up, fist high, worm's-eye; Marc grins behind him."""
    lot_set(T)
    f = T.Actor('fielding', FIELDING, at=(-0.2, 1.4, 0), res=1.5)
    m = T.Actor('marc', MARC, at=(0.8, 2.4, 0), face=-1)
    f.pose(S.t0, 'fist').mood(S.t0, 'determined').react(S.t0 + 0.05, 'jump', 0.6)
    m.pose(S.t0, 'cheer').mood(S.t0, 'smug')
    cam = T.Cam(lens=18, fstop=3)
    cam.key(S.t0, (0.4, -0.3, 0.3), (-0.1, 1.5, 2.0), roll=-8).key(S.t1, (0.2, 0.1, 0.35), (-0.1, 1.5, 2.1), roll=-4)


def s_company(T, S):
    """They started a company — macro on the charter as Fielding signs it; tilt up to the two men."""
    W.office(T, calendar=('JANUARY', '1960'), seed=4)
    f = T.Actor('fielding', FIELDING, at=(-0.35, 2.6, 0))
    m = T.Actor('marc', MARC, at=(0.55, 2.7, 0), face=-1)
    f.pose(S.t0, 'write').hold(S.t0, 'pen').mood(S.t0, 'determined')
    m.pose(S.t0, 'hips').mood(S.t0, 'smug').nod(S.at('company'))
    T.picture('charter', paint2d.sign('CERTIFICATE OF\nINCORPORATION', 700, 900, bg=(248, 244, 230), fg=(40, 35, 30), border=(160, 130, 60),
                                      sub='SEALED AIR CORPORATION · 1960'), 0.42, 0.54, loc=(-0.1, 1.55, 1.06), rot=(math.radians(-90), 0, math.radians(8)))
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.2, 0.75, 1.75), (-0.1, 1.6, 1.06)).key(S.t1, (0.3, 0.2, 1.65), (0.1, 2.6, 1.7))
    cam.focus(S.t0, (-0.1, 1.55, 1.06)).focus(S.u(0.5), (-0.1, 1.55, 1.06)).focus(S.t1, (0.1, 2.6, 1.7))


def block(T, seed=9):
    """A row of storefronts (Sealed Air's in the middle) on a sidewalk along a road; hills behind."""
    W.day(T, seed=seed)
    T.ground(400, (120, 160, 80), (90, 130, 60), 'ground', 0.06)
    K.road([(-80, -6.0), (80, -6.0)], width=6, color=(70, 70, 75))
    K.sidewalk(-40, 40, -3.4, -1.0)
    K.hills(600, 50, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 20))
    W.far(T, seed, keep=lambda x, y: y > 20)
    K.building((0, -1.0, 0), w=9, d=6, h=4.2, wall=(176, 96, 70), trim=(40, 60, 90), roof=(80, 70, 66), windows=2, walls='brick',
               sign='SEALED AIR CORP.', sign_color=((30, 60, 110), (250, 245, 230)), signs=0, seed=19)
    for x, txt, wall in ((-10, 'HARDWARE', (215, 225, 235)), (10, 'TAILOR', (240, 220, 205)), (-19.5, 'DINER', (235, 225, 200)), (19.5, 'BANK', (225, 205, 175))):
        K.building((x, -1.0, 0), w=8.5, d=6, h=3.6, wall=wall, trim=(90, 110, 80), roof=(95, 70, 60), windows=2, sign=txt, signs=1, seed=int(x) + 40)
    for x in (-14.6, -5.0, 5.0, 14.6):
        K.lamp_post((x, -3.1, 0))
    K.car((-6.5, -4.6, 0), color=(200, 60, 50), yaw=0.0)
    K.car((7.5, -4.6, 0), color=(60, 110, 160), yaw=math.pi)
    K.hydrant((3.2, -3.1, 0))
    K.mailbox((-3.4, -3.0, 0))


def s_sign(T, S):
    """Sealed Air — crane up from the two men to the new company sign over the door."""
    block(T, seed=9)
    f = T.Actor('fielding', FIELDING, at=(-0.6, -2.6, 0))
    m = T.Actor('marc', MARC, at=(0.6, -2.6, 0), face=-1)
    t = S.at('sealed')
    f.pose(S.t0, 'pointUp').mood(S.t0, 'happy').react(t, 'jump', 0.5)
    m.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(t + 0.1, 'jump', 0.5)
    cam = T.Cam(lens=22, fstop=5)
    cam.key(S.t0, (0.5, -6.0, 1.3), (0, -2.6, 1.8)).key(S.t1, (0.2, -9.5, 3.4), (0, -1.0, 4.8))


def s_marketer(T, S):
    """Then a marketer spotted a problem — macro on the headline; the paper drops: his eyes go wide (dutch, rack)."""
    W.office(T, calendar=('MARCH', '1960'), seed=4)
    mk = T.Actor('marketer', MARKETER, at=(0, 2.4, 0), res=1.5)
    t = S.at('spotted')
    mk.pose(S.t0, 'hold').mood(S.t0, 'neutral').mood(t + 0.25, 'surprised').react(t + 0.25, 'pop').mood(S.at('problem') + 0.2, 'worried')
    paper = T.picture('paper', news(T), 0.75, 0.98, loc=(0, 1.85, 1.85), rot=(math.radians(-4), 0, 0))
    T.key(paper, 'location', S.t0, (0, 1.85, 1.85))
    T.key(paper, 'location', t + 0.05, (0, 1.85, 1.85))
    T.key(paper, 'location', t + 0.4, (0, 1.85, 1.0))
    cam = T.Cam(lens=30, fstop=2.4)
    cam.key(S.t0, (0.2, 0.75, 1.88), (0, 1.85, 1.85), roll=7).key(t + 0.05, (0.05, 0.95, 1.86), (0, 1.85, 1.85), roll=4)
    cam.key(S.t1, (0.3, 0.55, 1.75), (0, 2.4, 1.72), roll=-6)


def s_ibm(T, S):
    """IBM was about to ship — dolly down the aisle of the computer room: tape reels, lights, men in suits."""
    W.computer_room(T, seed=2)
    for i, (x, y, f) in enumerate(((-1.7, 3.0, 1), (1.6, 5.2, -1), (-0.6, 8.0, 1))):
        a = T.Actor(f'ibm{i}', IBMER(i), at=(x, y, 0), face=f)
        a.pose(S.t0, ['write', 'point', 'hips'][i]).mood(S.t0, ['think', 'neutral', 'smug'][i])
    cam = T.Cam(lens=20, fstop=6)
    cam.key(S.t0, (0.3, -2.8, 1.5), (0, 9.0, 1.4), kind='LINEAR').key(S.t1, (0.1, 1.2, 1.4), (0, 9.5, 1.35), kind='LINEAR')


def s_1401(T, S):
    """…its new 1401 computer — low arc round the console, the lens creeping in on the name."""
    W.computer_room(T, seed=2)
    a = T.Actor('ibm0', IBMER(0), at=(1.1, 8.3, 0), face=-1, res=1.3)
    a.pose(S.t0, 'present').mood(S.t0, 'smug')
    cam = T.Cam(lens=24, fstop=3.5)
    cam.key(S.t0, (-1.8, 5.6, 0.5), (0, 9.2, 1.2)).key(S.t1, (-0.6, 6.0, 0.55), (-0.5, 9.25, 1.3))
    cam.zoom(S.t0, 24).zoom(S.t1, 38)


def s_fragile(T, S):
    """And computers were fragile — a mover wheels a cabinet on a hand truck; it wobbles; tracking shot."""
    W.computer_room(T, seed=2)
    cab = W.cabinet((0, 2.0, 0), 'lights', seed=7, label='1401')
    mv = T.Actor('mover', MOVER, at=(0.75, 2.4, 0), face=-1)
    mv.pose(S.t0, 'beg').mood(S.t0, 'worried')
    for k, (tt, ry, x) in enumerate(((S.t0, 0, 0.0), (S.u(0.35), 6, 0.1), (S.u(0.55), -8, 0.2), (S.u(0.75), 10, 0.25), (S.t1, -4, 0.3))):
        T.key(cab, 'rotation_euler', tt, (0, math.radians(ry), 0))
        T.key(cab, 'location', tt, (x, 2.0 + k * 0.05, 0))
    mv.walk(S.t0, S.t1, [(0.75, 2.4), (1.05, 2.6)])
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (1.8, -0.8, 1.3), (0, 2.5, 1.2)).key(S.t1, (0.9, -0.2, 1.25), (0.3, 2.6, 1.2))


def s_very(T, S):
    """…very fragile — the dolly zoom: the IBM man's face holds while the room swells and the cabinet tips."""
    W.computer_room(T, seed=2)
    a = T.Actor('ibm1', IBMER(1), at=(0, 3.4, 0), res=1.6)
    a.pose(S.t0, 'halt').mood(S.t0, 'scared').react(S.t0 + 0.1, 'tremble')
    cab = W.cabinet((1.4, 6.0, 0), 'lights', seed=7, label='1401')
    T.key(cab, 'rotation_euler', S.t0, (0, math.radians(4), 0))
    T.key(cab, 'rotation_euler', S.t1, (0, math.radians(18), 0))
    cam = T.Cam(lens=24, fstop=2.8)
    cam.vertigo(S.t0, S.t1, (0.1, 1.9, 1.75), (0, 3.4, 1.72), 22, 48)


def s_perfect(T, S):
    """The bubbles were perfect — an arc round the cabinet in its bubble coat; the marketer and Fielding cheer."""
    W.computer_room(T, seed=2)
    wrapped_cabinet(T, (0, 4.6, 0))
    mk = T.Actor('marketer', MARKETER, at=(-1.1, 3.6, 0))
    f = T.Actor('fielding', FIELDING, at=(1.1, 3.6, 0), face=-1)
    t = S.at('perfect')
    mk.pose(S.t0, 'present').mood(S.t0, 'smug').pose(t, 'cheer').mood(t, 'laugh').react(t, 'jump', 0.6)
    f.pose(S.t0, 'hips').mood(S.t0, 'happy').pose(t + 0.1, 'cheer').react(t + 0.1, 'jump', 0.6)
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-2.4, 1.0, 1.0), (0, 4.6, 1.3)).key(S.t1, (1.8, 0.6, 1.4), (0, 4.6, 1.4))


def s_customer(T, S):
    """IBM became their first big customer — the loading dock: a handshake, a truck of IBM cartons; crane up."""
    W.day(T, seed=11)
    _, grassy = T.lot_ground(200, dirt=(160, 156, 148), dirt2=(130, 128, 120), center=(0, 1.0), r0=10, r1=15)
    K.building((0, 5.0, 0), w=12, d=7, h=4.6, wall=(176, 96, 70), trim=(40, 60, 90), roof=(80, 70, 66), windows=3, walls='brick',
               sign='SEALED AIR CORP.', sign_color=((30, 60, 110), (250, 245, 230)), signs=0, seed=21)
    K.hills(500, 40, 22, 0.01, (120, 165, 80), (80, 125, 55), center=(0, 12))
    W.far(T, 11, keep=lambda x, y: abs(y + 8) > 12)
    W.meadow(T, grassy, n=1500, seed=11)
    W.box_truck((5.0, 1.4, 0), yaw=math.pi, text='SEALED AIR', cab=(30, 60, 110))
    W.carton_stack((-3.4, 1.2, 0), 3, 2, 3, seed=4, labels=('IBM',), fragile=0.5)
    W.carton_stack((0.4, 3.0, 0), 2, 1, 2, seed=5, labels=('IBM',), fragile=0.5)
    m = T.Actor('marc', MARC, at=(-0.7, -0.4, 0))
    a = T.Actor('ibm0', IBMER(0), at=(0.55, -0.4, 0), face=-1)
    m.pose(S.t0, 'present').mood(S.t0, 'happy').nod(S.at('customer'))
    a.pose(S.t0, 'present').mood(S.t0, 'smug').nod(S.at('customer') + 0.1)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.2, -3.4, 1.4), (0, -0.4, 1.6)).key(S.t1, (-1.2, -9.5, 6.2), (0, 1.5, 1.2))


def s_today(T, S):
    """Today you know it as bubble wrap — bird's-eye: a kid on the rug pops a sheet from an open parcel."""
    W.home(T, wall=(222, 236, 238), stripe=(206, 224, 228), floor=(196, 160, 120), seed=3)
    k = T.Actor('kid', KID, at=(0, 2.6, 0), res=1.3)
    t = S.at('bubble')
    k.pose(S.t0, 'raise').mood(S.t0, 'laugh').react(S.at('know'), 'jump', 0.4).react(t, 'jump', 0.6)
    W.bubble_sheet((0, 2.0, 0.02), 1.4, 1.0, r=0.03, gap=0.075, name='floor')
    W.carton((1.2, 2.2, 0), (0.6, 0.45, 0.4), yaw=0.4, tape=False)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.4, 0.0, 2.9), (0, 2.4, 0.6), roll=15).key(S.t1, (-0.2, 0.4, 2.75), (0, 2.4, 0.7), roll=-10)


def s_failed(T, S):
    """…a failed wallpaper — the old shop at dusk: a dusty roll on the counter; the lens creeps in."""
    W.shop(T, seed=2, sign='TEXTURED WALLPAPER  NEW!', lamp=False)
    W.roll((2.3, 2.55, 1.12), r=0.1, length=0.7, yaw=0.3, bubbles=True)
    T.picture('stamp', paint2d.sign('FAILED', 600, 220, bg=(250, 245, 230), fg=(190, 35, 30), border=(190, 35, 30)), 0.36, 0.13,
              loc=(2.15, 2.33, 1.126), rot=(math.radians(-90), 0, math.radians(-14)))
    K.motes((2.0, 4.4, 1.0, 3.6, 1.0, 2.4), n=40, seed=7)
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (1.2, 0.5, 1.7), (2.3, 2.45, 1.15)).key(S.t1, (1.5, 0.95, 1.6), (2.3, 2.45, 1.15))
    cam.zoom(S.t0, 28).zoom(S.t1, 45)


def s_world(T, S):
    """…that now protects packages all over the world — from one bubble-stuffed carton, pull back and zoom out
    over an endless warehouse."""
    W.warehouse(T, seed=3, length=36)
    c = W.carton((0, 1.6, 0), (0.6, 0.45, 0.42), tape=False, fragile=True)
    W.bubble_sheet((0, 1.6, 0.44), 0.5, 0.36, r=0.02, gap=0.05, name='peek')
    cam = T.Cam(lens=40, fstop=2.8)
    cam.key(S.t0, (0.4, 0.75, 1.05), (0, 1.6, 0.45)).key(S.t1, (0.6, -2.6, 6.6), (0, 14, 1.5))
    cam.zoom(S.t0, 40).zoom(S.t1, 17)
    return c


def s_end(T, S):
    """Every legend has a beginning — back in the living room: push onto the bubble wall and land on frame 1."""
    home_set(T, S)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (2.6, 0.6, 1.5), (0.4, 5.6, 1.8), lens=24)
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.fstop(1.4)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.9, 'type': 'pop', 'gain': 0.4}]),
    shot(1.26, s_walls, trans='cut', sfx=[{'t': 1.3, 'type': 'squeak', 'gain': 0.4}]),
    shot(2.64, s_town, trans='whip', sfx=[{'t': 3.0, 'type': 'honk', 'gain': 0.2}]),
    shot(4.66, s_two, trans='whip'),
    shot(5.68, s_alfred, trans='cut'),
    shot(6.70, s_marc, trans='cut'),
    shot(7.92, s_seal, trans='whip', sfx=[{'t': 8.0, 'type': 'sizzle', 'gain': 0.45}]),
    shot(9.60, s_lift, trans='cut', sfx=[{'t': 9.95, 'type': 'cheer', 'gain': 0.2}]),
    shot(11.12, s_air, trans='cut', sfx=[{'t': 11.3 + i * 0.25, 'type': 'bubble', 'gain': 0.3} for i in range(4)]),
    shot(13.20, s_tiny, trans='cut', sfx=[{'t': 13.4, 'type': 'sparkle', 'gain': 0.35}]),
    shot(14.78, s_idea, trans='cut', sfx=[{'t': 15.1, 'type': 'ding', 'gain': 0.4}]),
    shot(16.14, s_wallpaper, trans='whip'),
    shot(17.92, s_nobody, trans='cut', sfx=[{'t': 18.0, 'type': 'crickets', 'gain': 0.4}]),
    shot(19.24, s_again, trans='whip'),
    shot(20.88, s_greenhouse, trans='dissolve', sfx=[{'t': 21.0, 'type': 'airy', 'gain': 0.25}]),
    shot(22.70, s_flop, trans='cut', sfx=[{'t': 23.0, 'type': 'flop', 'gain': 0.45}]),
    shot(24.38, s_quit, trans='dissolve'),
    shot(26.40, s_didnt, trans='smash'),
    shot(27.46, s_company, trans='whip', sfx=[{'t': 27.7, 'type': 'pen', 'gain': 0.4}]),
    shot(29.10, s_sign, trans='cut', sfx=[{'t': 29.15, 'type': 'stamp', 'gain': 0.45}, {'t': 29.6, 'type': 'cheer', 'gain': 0.25}]),
    shot(30.68, s_marketer, trans='whip', sfx=[{'t': 32.2, 'type': 'paper', 'gain': 0.45}]),
    shot(33.72, s_ibm, trans='whip', sfx=[{'t': 33.8, 'type': 'typewriter', 'gain': 0.2}]),
    shot(35.60, s_1401, trans='cut', sfx=[{'t': 36.6, 'type': 'blink', 'gain': 0.3}]),
    shot(37.86, s_fragile, trans='cut', sfx=[{'t': 38.6, 'type': 'clank', 'gain': 0.35}]),
    shot(39.96, s_very, trans='cut', sfx=[{'t': 40.0, 'type': 'reverse', 'gain': 0.35}, {'t': 41.1, 'type': 'gasp', 'gain': 0.3}]),
    shot(41.94, s_perfect, trans='whip', sfx=[{'t': 42.75, 'type': 'cheer', 'gain': 0.35}]),
    shot(44.06, s_customer, trans='cut', sfx=[{'t': 45.8, 'type': 'ding', 'gain': 0.35}]),
    shot(46.84, s_today, trans='dissolve', sfx=[{'t': 48.25 + i * 0.18, 'type': 'pop', 'gain': 0.35} for i in range(4)]),
    shot(49.28, s_failed, trans='whip', sfx=[{'t': 49.5, 'type': 'flop', 'gain': 0.3}]),
    shot(51.06, s_world, trans='cut', sfx=[{'t': 51.2, 'type': 'riser', 'gain': 0.35}, {'t': 53.2, 'type': 'boom', 'gain': 0.35}]),
    shot(54.52, s_end, trans='dissolve'),
]
