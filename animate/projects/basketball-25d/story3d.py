"""Basketball Started With Peach Baskets — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the
Rick's Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~1.5 s;
worm's-eye under the peach basket, a whip pan from basket to basket, a drone down a snowy 1891 street, over-the-
shoulder in the boss's office, a crane up a ten-foot tape, macro on the typed rules, a high angle over nine-a-side,
a crane over a modern arena, a pull-back from the whole planet; all text lives on signs, boards, pages and
calendars; the last shot lands on the first frame (loop): "…has a beginning." → "Basketball started with…"

Same voice-over and word timings as ../basketball-vox and ../basketball-toon. Facts (as checked there): James
Naismith, a Canadian (born in Almonte, Ontario), taught at the YMCA training school in Springfield, Massachusetts;
his boss Dr. Luther Gulick gave him 14 days to invent an indoor game; he nailed two peach baskets to the balcony
rail ten feet up, wrote 13 rules, and the first game was played on 21 December 1891, nine a side, ending 1–0; a
janitor fetched the ball with a ladder (Naismith Memorial Basketball Hall of Fame; Springfield College).
"""
import math

import bpy
import paint2d
import scene3d as W
from render import shot

META = dict(
    title='Basketball Started With Peach Baskets', slug='basketball-25d',
    duration=53.0, voice='../basketball-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 112, 'root': 'C', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 9.5, 'mood': 'groove'}, {'from': 9.5, 'to': 17.58, 'mood': 'drive'},
                        {'from': 17.58, 'to': 21.78, 'mood': 'groove'}, {'from': 21.78, 'to': 31.7, 'mood': 'drive'},
                        {'from': 31.7, 'to': 38.12, 'mood': 'triumph'}, {'from': 38.12, 'to': 44.96, 'mood': 'groove'},
                        {'from': 44.96, 'to': 50.58, 'mood': 'triumph'}, {'from': 50.58, 'to': 53.0, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
NAISMITH = dict(outfit='suit', coat='#3a4a3a', shirt='#f4efe4', tie='#c4371f', hair='side', hairColor='#3a2a1a', mustache='thick', skin='white')
NAISMITH_TOQUE = dict(NAISMITH, hat='beanie', hatColor='#c4371f')
GULICK = dict(outfit='suit', coat='#26221e', shirt='#f4efe4', tie='#4a8ad8', hair='bald', hairColor='#6a6a6a', mustache='handlebar', glasses='round', skin='white')
JANITOR = dict(outfit='apron', coat='#5a6a7a', shirt='#e8dcc0', hat='cap', hatColor='#3a4a5a', mustache='thick', hairColor='#8a8a8a', skin='white')
PRO = dict(outfit='tee', coat='#1d4fa8', hair='buzz', hairColor='#1b1612', skin='brown')


def KID(i, team=None):
    hair = ['short', 'side', 'buzz', 'curly', 'messy', 'short', 'side', 'buzz', 'curly'][i % 9]
    hc = ['#3a2a1a', '#8a5a2a', '#1b1612', '#c07a2a', '#3a2a1a', '#6a3a1a', '#1b1612', '#8a5a2a', '#2a1c14'][i % 9]
    skin = ['white', 'light', 'tan', 'white', 'brown', 'white', 'light', 'white', 'tan'][i % 9]
    coat = {'red': '#c4371f', 'white': '#f4efe4'}.get(team, ['#c4371f', '#f4efe4'][i % 2])
    return dict(outfit='tee', coat=coat, hair=hair, hairColor=hc, skin=skin)


HX, HY = W.BB_HOOP
RIM = W.BB_RIM
LEFT = (-HX, HY)
BALL0 = (-6.16, 4.98, 3.95)  # the ball over the left peach basket: the first frame and the last
IN = (-6.25, 5.0, 2.75)  # the ball resting in the left basket
LADDER = (-5.75, 5.62)

# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (-5.45, 4.35, 1.55), (-6.25, 5.0, 3.0), 26


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def gym(T, S, **kw):
    W.gym_1891(T, seed=3, **kw)


def kids(T, S, spots, mood='deadpan', pose='idle', team=None, h=1.9, look=None, first=0):
    out = []
    for i, (x, y) in enumerate(spots):
        a = T.Actor(f'kid{first + i}', KID(first + i, team if isinstance(team, str) or team is None else team[i]), at=(x, y, 0), h=h + ((first + i) % 3 - 1) * 0.06,
                    face=1 if x < 0 else -1)
        a.pose(S.t0, pose).mood(S.t0, mood)
        if look is not None:
            a.look(S.t0, look)
        out.append(a)
    return out


def ball_path(T, ob, keys):
    """keys: [(t, (x, y, z)), …] — the ball flies through them (spinning as it goes)."""
    for i, (t, p) in enumerate(keys):
        T.key(ob, 'location', t, p, 'LINEAR' if 0 < i < len(keys) - 1 else 'BEZIER')
        T.key(ob, 'rotation_euler', t, (i * 2.2, i * 1.3, 0), 'LINEAR')


def thermo_img():
    def draw(im, d):
        w, h = 220, 900
        d.rectangle([0, 0, w, h], fill=(244, 240, 228, 255))
        d.rectangle([0, 0, w - 1, h - 1], outline=(120, 86, 52, 255), width=14)
        d.text((w / 2, 50), '°F', font=paint2d._font(paint2d.FONT_SIGN, 54), fill=(30, 26, 22, 255), anchor='mm')
        for k, v in enumerate(range(100, -21, -20)):
            y = 120 + k * 105
            d.line([(40, y), (90, y)], fill=(30, 26, 22, 255), width=4)
            d.text((170, y), str(v), font=paint2d._font(paint2d.FONT_SIGN, 40), fill=(30, 26, 22, 255), anchor='mm')
        d.rectangle([92, 100, 128, 790], fill=(232, 236, 240, 255), outline=(150, 150, 160, 255), width=3)
    return W._canvas('thermo', [1], 220, 900, draw)


def thermometer(T, S, loc, yaw, t_drop):
    """A thermometer on the wall; at t_drop its red column sinks from 60 °F to below zero."""
    T.picture('thermo', thermo_img(), 0.2, 0.82, loc=loc, rot=(0, 0, yaw), thick=0.01)
    c, s = math.cos(yaw), math.sin(yaw)
    def off(dx, dz, dy=-0.012):
        return (loc[0] + dx * c - dy * s, loc[1] + dx * s + dy * c, loc[2] + dz)
    T.prop('bulb', T._sphere(0.03), (214, 30, 30), loc=off(-0.007, -0.39), ol=0.002, rough=0.2)
    col = T.prop('mercury', T._box((0.016, 0.006, 0.6), off=(0, 0, 0.3)), (214, 30, 30), loc=off(-0.007, -0.37), rot=(0, 0, yaw), ol=0.0, rough=0.2)
    T.key(col, 'scale', S.t0, (1, 1, 0.75))
    T.key(col, 'scale', t_drop, (1, 1, 0.72))
    T.key(col, 'scale', t_drop + 0.6, (1, 1, 0.08))


def snowman(T, loc):
    snow = W.shared('snowbank', (246, 248, 252), rough=0.9, tex='noise', color2=(226, 232, 242), scale=3)
    for k, (r, z) in enumerate(((0.42, 0.38), (0.3, 0.98), (0.21, 1.42))):
        T.prop('snowman', T._sphere(r), (246, 248, 252), loc=(loc[0], loc[1], z), ol=0.006, mat=snow)
    T.prop('carrot', T._cyl(0.035, 0.22, 10, r2=0.0, axis='Y', off=(0, -0.11, 0)), (240, 120, 30), loc=(loc[0], loc[1] - 0.18, 1.44), rot=(0, 0, 0), ol=0.003)
    for dx in (-0.07, 0.07):
        T.prop('coal', T._sphere(0.025), (30, 30, 34), loc=(loc[0] + dx, loc[1] - 0.18, 1.5), ol=0.0)
    T.prop('shat', T._cyl(0.14, 0.24, 16, off=(0, 0, 0.12)), (30, 30, 34), loc=(loc[0], loc[1], 1.6), ol=0.004)
    T.prop('shatbrim', T._cyl(0.22, 0.03, 20), (30, 30, 34), loc=(loc[0], loc[1], 1.6), ol=0.004)


# ---- shots ----
def s_hook(T, S):
    """Basketball started with… — worm's-eye under a peach basket nailed to the balcony rail: the leather ball drops in."""
    gym(T, S)
    b = W.leather_ball(T, BALL0)
    ball_path(T, b, [(S.t0 + 0.08, BALL0), (S.t0 + 0.42, (-6.22, 5.0, 3.2)), (S.t0 + 0.55, IN)])
    cam = T.Cam(lens=LOOP_LENS, fstop=2.2)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (-5.56, 4.45, 1.66), (-6.25, 5.0, 2.95))
    cam.focus(S.t0, (-6.2, 5.0, 3.1))


def s_two(T, S):
    """…two… — whip pan from one peach basket to the other across the gym; the class looks up."""
    gym(T, S)
    k = kids(T, S, [(-1.6, 4.4), (-0.6, 5.2), (0.5, 4.6), (1.5, 5.4)], mood='confused', look=0.4)
    for a in k:
        a.pose(S.t0, 'think')
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (0.0, 1.0, 1.7), (-HX, HY, 2.9), kind='LINEAR').key(S.t1, (0.0, 1.0, 1.7), (HX, HY, 2.9), kind='LINEAR')


def s_peach(T, S):
    """…peach baskets. — push in: the janitor holds out an empty peach basket from his stack; Naismith lights up."""
    gym(T, S)
    j = T.Actor('janitor', JANITOR, at=(-4.6, 8.4, 0), face=1, h=1.95)
    j.pose(S.t0, 'hold').hold(S.t0, 'basket').mood(S.t0, 'deadpan')
    n = T.Actor('naismith', NAISMITH, at=(-3.45, 8.0, 0), face=-1, h=2.0)
    n.pose(S.t0, 'think').mood(S.t0, 'think')
    tb = at(S, 'baskets')
    n.pose(tb, 'raise').mood(tb, 'wow').react(tb, 'pop')
    cam = T.Cam(lens=28, fstop=2.4)
    cam.key(S.t0, (-3.0, 5.0, 1.35), (-4.3, 8.6, 1.3)).key(S.t1, (-3.45, 6.1, 1.38), (-4.2, 8.6, 1.35))


def s_springfield(T, S):
    """Springfield, Massachusetts. — drone down a snowy 1891 main street to the Y.M.C.A. training school; a carriage."""
    W.snow_street(T, seed=2, length=36, carriage_t=(S.t0, S.t1 + 0.5), flakes=(S.t0, S.t1))
    cam = T.Cam(lens=22, fstop=5.6)
    cam.key(S.t0, (2.0, -9.0, 9.5), (0.0, 22.0, 2.0)).key(S.t1, (1.4, -3.2, 3.0), (0.4, 20.0, 3.4))


def s_winter(T, S):
    """It's winter. — macro on a thermometer on a brick shop front: the red column plunges; snow falls past the lens."""
    W.snow_street(T, seed=2, length=36, signpost=False)
    W.snowfall(T, S.t0, S.t1, (-5.0, -2.0, 0.0, 4.0), z=(0, 3.5), n=120, seed=7, size=0.016)
    T.prop('bracket', T._box((0.22, 0.04, 0.6)), (60, 60, 64), loc=(-4.49, 2.4, 1.62), ol=0.003)
    thermometer(T, S, (-4.37, 2.4, 1.62), math.radians(90), at(S, 'winter'))
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (-3.45, 1.25, 1.55), (-4.37, 2.4, 1.6)).key(S.t1, (-3.65, 1.55, 1.58), (-4.37, 2.4, 1.6))
    cam.focus(S.t0, (-4.37, 2.4, 1.6))


def s_cold(T, S):
    """Too cold to play outside. — handheld in the snow: the class in their gym shirts shivers by a snowman."""
    W.snow_street(T, seed=2, length=36, signpost=False, flakes=(S.t0, S.t1))
    snowman(T, (2.1, 13.4))
    k = kids(T, S, [(-1.3, 12.0), (-0.45, 12.5), (0.45, 12.1), (1.25, 12.7)], mood='worried', pose='fold')
    for i, a in enumerate(k):
        for t in (S.t0 + 0.1 + i * 0.07, S.t0 + 0.9 + i * 0.05, S.t0 + 1.6):
            a.react(t, 'tremble')
    k[1].mood(at(S, 'outside'), 'sad').pose(at(S, 'outside'), 'cower')
    b = W.leather_ball(T, (0.9, 11.2, 0.06))
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.3, 7.6, 1.25), (0.0, 12.4, 1.3)).key(S.t1, (0.1, 8.5, 1.2), (0.0, 12.4, 1.25))
    cam.shake(0.012, 2.2)


def s_teacher(T, S):
    """A young gym teacher… — low tracking shot: Naismith strides across the maple floor past his bored class."""
    gym(T, S)
    n = T.Actor('naismith', NAISMITH, at=(2.6, 7.6, 0), h=2.0)
    n.mood(S.t0, 'determined').walk(S.t0, S.t1 + 0.3, [(1.3, 4.0), (0.5, 1.5)])
    kids(T, S, [(-3.4, 6.4), (-2.5, 7.3), (3.9, 5.8)], mood='tired', pose='fold')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (0.0, 0.1, 0.45), (0.9, 3.0, 1.55)).key(S.t1, (0.05, 0.25, 0.48), (0.5, 1.7, 1.6))


def s_naismith(T, S):
    """…James Naismith… — punch-in: Naismith, hands on hips, in front of the chalkboard with his name on it."""
    gym(T, S, board=('MR.', 'NAISMITH'))
    n = T.Actor('naismith', NAISMITH, at=(1.6, 5.0, 0), face=1, h=2.0)
    n.pose(S.t0, 'hips').mood(S.t0, 'smug').react(at(S, 'Naismith'), 'pop')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (1.7, 1.6, 1.6), (2.2, 6.2, 1.7)).key(S.t0 + 0.25, (1.85, 2.5, 1.65), (2.2, 6.2, 1.7)).key(S.t1, (1.9, 2.75, 1.66), (2.2, 6.2, 1.72))
    cam.focus(S.t0, (1.6, 5.0, 1.7))


def s_boss(T, S):
    """…gets a challenge from his boss. — over Naismith's shoulder: Dr. Gulick behind his desk points straight at him."""
    W.presidents_office(T, seed=7, name='DR. GULICK', title='DIRECTOR', year='1891', month='DEC', basket=0, letter=False, flag=False)
    g = T.Actor('gulick', GULICK, at=(0.0, 3.45, 0), face=-1, h=2.0)
    g.pose(S.t0, 'hips').mood(S.t0, 'smug')
    tc = at(S, 'challenge')
    g.pose(tc, 'point').mood(tc, 'determined').react(tc, 'lean')
    n = T.Actor('nback', NAISMITH, at=(-1.6, 0.9, 0), h=2.0, back=True)
    n.pose(S.t0, 'idle')
    cam = T.Cam(lens=35, fstop=2.4)
    cam.key(S.t0, (-2.0, -1.2, 1.75), (-0.3, 3.4, 1.6)).key(S.t1, (-1.8, -0.7, 1.7), (-0.25, 3.4, 1.58))
    cam.focus(S.t0, (0.0, 3.45, 1.65))


def s_invent(T, S):
    """Invent an indoor game… — top-down on the desk: a note slams down: INVENT AN INDOOR GAME — 14 DAYS."""
    W.presidents_office(T, seed=7, name='DR. GULICK', title='DIRECTOR', year='1891', month='DEC', basket=0, letter=False, flag=False)
    note = T.picture('note', paint2d.sign('INVENT AN\nINDOOR GAME\n— 14 DAYS —', 900, 640, bg=(246, 240, 224), fg=(30, 26, 22), border=(196, 44, 40)),
                     0.42, 0.3, loc=(0.1, 2.55, 1.6), rot=(math.radians(-90), 0, 0.08), thick=0.002)
    ti = at(S, 'indoor')
    T.key(note, 'location', ti - 0.22, (0.1, 2.55, 1.6), 'CONSTANT')
    T.key(note, 'location', ti, (0.1, 2.55, 1.057))
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (0.15, 1.85, 1.85), (0.1, 2.6, 1.05)).key(ti, (0.12, 2.0, 1.7), (0.1, 2.58, 1.05)).key(S.t1, (0.12, 2.1, 1.62), (0.1, 2.57, 1.05))
    cam.shake(0.004, 3.0)


def s_active(T, S):
    """…to keep his students active. — lateral dolly past the slumped class; on 'active' they all spring up."""
    gym(T, S)
    k = kids(T, S, [(-3.6, 5.6), (-2.2, 6.4), (-0.8, 5.3), (0.6, 6.6), (2.0, 5.5), (3.4, 6.2)], mood='tired', pose='fold')
    ta = at(S, 'active')
    for i, a in enumerate(k):
        a.pose(ta + i * 0.04, 'cheer').mood(ta, 'wow').react(ta + i * 0.05, 'jump')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-3.6, 1.2, 1.3), (-3.0, 6.0, 1.3), kind='LINEAR').key(S.t1, (2.6, 1.2, 1.3), (3.0, 6.0, 1.3), kind='LINEAR')


def s_funfact(T, S):
    """Fun fact, Naismith wasn't even American. — dutch push-in: Naismith under the flag raises a finger, then shakes
    his head."""
    gym(T, S)
    n = T.Actor('naismith', NAISMITH, at=(0.0, 7.7, 0), face=1, h=2.0)
    n.pose(S.t0, 'raise').mood(S.t0, 'smug')
    tA = at(S, 'American')
    n.pose(tA, 'halt').react(tA, 'shake').mood(tA, 'deadpan')
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (0.5, 3.0, 1.45), (0.0, 7.7, 1.95), roll=9).key(S.t1, (0.25, 4.8, 1.55), (0.0, 7.7, 1.9), roll=-6)
    cam.focus(S.t0, (0.0, 7.7, 1.7))


def s_canadian(T, S):
    """He was Canadian. — drone in over snowy Ontario pines: ALMONTE, ONTARIO; Naismith in a toque waves by a log cabin."""
    W.snow_woods(T, seed=4, flakes=(S.t0, S.t1))
    n = T.Actor('naismith', NAISMITH_TOQUE, at=(0.2, 5.0, 0), face=1, h=2.0)
    n.pose(S.t0, 'wave').mood(S.t0, 'laugh')
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (-0.6, -0.8, 2.4), (1.0, 4.4, 1.7)).key(S.t1, (-0.2, 1.0, 1.8), (0.9, 4.2, 1.6))


def s_grab(T, S):
    """He grabs a soccer ball. — low macro by the ball crate: Naismith takes the leather ball and holds it up."""
    gym(T, S)
    n = T.Actor('naismith', NAISMITH, at=(3.95, 8.85, 0), face=1, h=2.0)
    n.pose(S.t0, 'idle').mood(S.t0, 'think')
    tg = at(S, 'grabs')
    n.pose(tg, 'hold').hold(tg, 'ball').mood(tg, 'happy')
    ts = at(S, 'soccer')
    n.pose(ts, 'raise').react(ts, 'pop')
    top = bpy.data.objects.get('crateball2')
    if top is not None:
        T.key(top, 'scale', tg - 0.01, (1, 1, 1), 'CONSTANT')
        T.key(top, 'scale', tg, (0, 0, 0), 'CONSTANT')
    cam = T.Cam(lens=28, fstop=2.2)
    cam.key(S.t0, (3.55, 7.6, 0.75), (4.35, 9.4, 1.0)).key(S.t1, (3.5, 7.4, 0.95), (4.2, 9.1, 1.45))
    cam.focus(S.t0, (4.3, 9.3, 0.9))


def s_nails(T, S):
    """He nails two peach baskets… — low angle: Naismith up the ladder hammers a peach basket to the balcony rail."""
    gym(T, S, baskets=(True, False))
    W.ladder(T, (LADDER[0], LADDER[1], 0), h=3.0, yaw=math.radians(90), lean=0.235)
    n = T.Actor('naismith', NAISMITH, at=(-5.95, 5.3, 1.2), face=-1, h=2.0)
    n.mood(S.t0, 'determined').hold(S.t0, 'hammer')
    t = S.t0 + 0.1
    while t < S.t1:
        n.pose(t, 'raise').pose(t + 0.16, 'hold')
        t += 0.38
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (-4.1, 3.5, 0.6), (-6.0, 5.2, 2.6)).key(S.t1, (-4.35, 3.85, 0.7), (-6.05, 5.15, 2.7))
    cam.shake(0.006, 3.0)


def s_tenfeet(T, S):
    """…ten feet up. — crane up a measuring tape from the floor to the basket: 10 FT."""
    gym(T, S)
    T.picture('tape', W.tape_img(), 0.3, 3.1, loc=(-5.95, 4.5, 1.55), rot=(0, 0, math.radians(-30)), thick=0.004)
    n = T.Actor('naismith', NAISMITH, at=(-5.3, 5.35, 0), face=-1, h=2.0)
    n.pose(S.t0, 'pointUp').mood(S.t0, 'wow')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-4.6, 2.5, 0.3), (-5.95, 4.5, 0.5)).key(S.t1, (-4.7, 2.6, 3.25), (-6.1, 4.8, 3.0))


def s_rules(T, S):
    """He writes 13 rules. — macro on the typed page on the cork board, pulling back to Naismith pinning it up."""
    gym(T, S)
    n = T.Actor('naismith', NAISMITH, at=(-1.95, 10.1, 0), face=-1, h=2.0)
    n.pose(S.t0, 'present').mood(S.t0, 'smug')
    cam = T.Cam(lens=35, fstop=2.4)
    cam.key(S.t0, (-2.78, 10.15, 1.32), (-2.78, 10.9, 1.3)).key(S.t1, (-2.25, 8.4, 1.45), (-2.5, 10.8, 1.3))
    cam.focus(S.t0, (-2.78, 10.88, 1.3)).focus(S.t1, (-2.3, 10.4, 1.4))


def s_klass(T, S):
    """Then the class plays… — wide and low: eighteen students pour onto the court."""
    gym(T, S)
    spots = [(-3.0, 3.6), (-1.8, 5.4), (-0.6, 3.9), (0.8, 5.8), (2.0, 4.2), (3.2, 6.0), (-2.4, 7.0), (1.6, 7.2)]
    for i, (x, y) in enumerate(spots):
        a = T.Actor(f'kid{i}', KID(i), at=(5.6, 1.5 + i * 0.4, 0), h=1.9)
        d = 0.06 * i
        a.mood(S.t0, 'laugh').walk(S.t0 + d, S.t1 - 0.2 + d * 0.5, [(5.6, 1.5 + i * 0.4), (x, y)])
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (-3.6, -1.6, 1.0), (2.6, 4.2, 1.4)).key(S.t1, (-2.6, -1.0, 1.1), (1.4, 4.6, 1.4))


def s_first(T, S):
    """…the very first game. — worm's-eye at centre court: Naismith tosses the ball up between two jumpers."""
    gym(T, S)
    r = T.Actor('red', KID(0, 'red'), at=(-0.5, 5.0, 0), face=1, h=1.95)
    w = T.Actor('white', KID(1, 'white'), at=(0.5, 5.05, 0), face=-1, h=1.95)
    n = T.Actor('naismith', NAISMITH, at=(0.0, 5.7, 0), face=1, h=2.0)
    n.pose(S.t0, 'raise').mood(S.t0, 'happy')
    tf = at(S, 'first')
    b = W.leather_ball(T, (0.0, 5.45, 1.75))
    ball_path(T, b, [(S.t0 + 0.1, (0.0, 5.45, 1.75)), (tf + 0.3, (0.0, 5.2, 3.3)), (S.t1 + 0.3, (0.05, 5.15, 3.6))])
    for a in (r, w):
        a.pose(S.t0, 'idle').mood(S.t0, 'determined').pose(tf + 0.2, 'pointUp').react(tf + 0.25, 'jump')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (0.3, 3.1, 0.35), (0.0, 5.2, 2.2)).key(S.t1, (0.35, 3.4, 0.4), (0.0, 5.15, 2.9))


def s_december(T, S):
    """December 21st. — punch-in on the gym calendar: DECEMBER 1891; a red ring snaps round the 21st."""
    gym(T, S, cal_ring=at(S, '21st') + 0.05)
    cam = T.Cam(lens=35, fstop=2.8)
    cam.key(S.t0, (-0.95, 9.85, 1.38), (-0.95, 10.88, 1.35)).key(S.t0 + 0.3, (-0.95, 10.15, 1.36), (-0.95, 10.88, 1.35)).key(S.t1, (-0.93, 10.25, 1.36),
                                                                                                                         (-0.95, 10.88, 1.35))


def s_nine(T, S):
    """Nine players a side. — high angle from the balcony: nine red shirts face nine white across the floor."""
    gym(T, S)
    i = 0
    for team, sx in (('red', -1), ('white', 1)):
        for x in (1.2, 2.8, 4.4):
            for y in (3.3, 5.0, 6.7):
                a = T.Actor(f'p{i}', KID(i, team), at=(sx * x, y + (i % 2) * 0.15, 0), face=-sx, h=1.9)
                a.pose(S.t0, 'fist' if team == 'red' else 'hips').mood(S.t0, 'determined')
                i += 1
    cam = T.Cam(lens=18, fstop=5.6)
    cam.key(S.t0, (-1.2, -2.4, 5.6), (0.0, 5.0, 0.6)).key(S.t1, (1.4, -1.8, 5.3), (0.0, 5.0, 0.7))


def s_score(T, S):
    """And the final score? — push in on the chalk scoreboard: ? – ?; two players watch it from the foreground."""
    gym(T, S, board=('SCORE', '?  -  ?'))
    for k, x in enumerate((2.35, 3.65)):
        a = T.Actor(f'watch{k}', KID(k), at=(x, 7.15, 0), h=1.9, back=True)
        a.pose(S.t0, 'think')
    cam = T.Cam(lens=30, fstop=2.2)
    cam.key(S.t0, (3.0, 5.6, 1.55), (3.0, 8.8, 1.45)).key(S.t1, (3.0, 6.7, 1.5), (3.0, 8.8, 1.45))
    cam.focus(S.t0, (3.0, 8.78, 1.45))


def s_onenil(T, S):
    """One to nothing. — snap zoom: 1 – 0 in chalk; the reds jump, the whites slump."""
    gym(T, S, board=('SCORE', '1  -  0'))
    for k, (x, y, team) in enumerate(((1.75, 7.4, 'red'), (2.2, 7.7, 'red'), (3.85, 7.5, 'white'), (4.25, 7.8, 'white'))):
        a = T.Actor(f'fan{k}', KID(k, team), at=(x, y, 0), face=1 if x < 3 else -1, h=1.9)
        if team == 'red':
            a.pose(S.t0, 'cheer').mood(S.t0, 'laugh').react(S.t0 + 0.1 + k * 0.08, 'jump').react(S.t0 + 0.7 + k * 0.06, 'jump')
        else:
            a.pose(S.t0, 'facepalm').mood(S.t0, 'sad')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (2.4, 4.6, 1.45), (3.0, 8.8, 1.5)).key(S.t0 + 0.25, (2.8, 6.0, 1.5), (3.0, 8.8, 1.5)).key(S.t1, (2.85, 6.3, 1.5), (3.0, 8.8, 1.5))


def s_plus(T, S):
    """Plus, in those early games… — handheld in the scrum: players scramble after the bouncing ball."""
    gym(T, S)
    spots = [(-1.8, 4.2), (-0.6, 5.0), (0.6, 4.4), (1.8, 5.3), (-1.0, 6.4), (1.2, 6.6)]
    for i, (x, y) in enumerate(spots):
        a = T.Actor(f'kid{i}', KID(i), at=(x, y, 0), h=1.9)
        a.mood(S.t0, 'determined').walk(S.t0, S.t1 + 0.3, [(x, y), (x + (0.9 if i % 2 else -0.9), y - 0.6)])
    b = W.leather_ball(T, (-0.2, 4.4, 0.11))
    ball_path(T, b, [(S.t0, (-0.2, 4.4, 0.11)), (S.t0 + 0.35, (0.3, 4.5, 1.0)), (S.t0 + 0.7, (0.8, 4.6, 0.11)), (S.t0 + 1.05, (0.2, 4.4, 0.9)),
                     (S.t0 + 1.4, (-0.4, 4.3, 0.11)), (S.t1, (-0.8, 4.2, 0.7))])
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (-1.2, 1.2, 1.4), (-0.5, 5.0, 1.0)).key(S.t1, (1.2, 1.6, 1.35), (0.6, 5.0, 1.1))
    cam.shake(0.014, 2.5)


def s_scored(T, S):
    """…every time someone scored… — the camera rides the ball's arc from the shooter's hands into the peach basket."""
    gym(T, S)
    sh = T.Actor('shooter', KID(2, 'red'), at=(-3.6, 4.55, 0), face=-1, h=1.95)
    sh.pose(S.t0, 'raise').mood(S.t0, 'determined')
    ts = at(S, 'scored')
    sh.pose(ts + 0.1, 'cheer').mood(ts + 0.1, 'laugh').react(ts + 0.15, 'jump')
    b = W.leather_ball(T, (-3.85, 4.6, 2.05))
    ball_path(T, b, [(S.t0 + 0.12, (-3.85, 4.6, 2.05)), (ts - 0.25, (-5.0, 4.8, 3.95)), (ts, (-6.22, 5.0, 3.15)), (ts + 0.1, IN)])
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-2.6, 2.6, 1.7), (-3.9, 4.7, 2.1)).key(ts - 0.25, (-3.6, 3.2, 2.5), (-5.0, 4.8, 3.6)).key(S.t1, (-4.6, 3.5, 2.6), (-6.2, 5.0, 3.0))


def s_janitor(T, S):
    """…a janitor… — close: the janitor looks up at the ball stuck in the basket and sighs."""
    gym(T, S)
    j = T.Actor('janitor', JANITOR, at=(-4.25, 4.35, 0), face=1, h=1.95)
    j.pose(S.t0, 'hips').mood(S.t0, 'tired').look(S.t0, 0.5).react(S.t0 + 0.45, 'shake')
    W.ladder(T, (-3.4, 5.6, 0), h=3.0, yaw=math.radians(20), lean=0.12)
    cam = T.Cam(lens=24, fstop=2.4)
    cam.key(S.t0, (-3.1, 3.2, 1.45), (-5.4, 4.9, 2.3)).key(S.t1, (-3.35, 3.55, 1.5), (-5.5, 4.9, 2.4))
    cam.focus(S.t0, (-4.25, 4.35, 1.6))


def s_climb(T, S):
    """…had to climb a ladder… — crane up beside the janitor as he climbs to the rail, wobbling."""
    gym(T, S)
    W.ladder(T, (LADDER[0], LADDER[1], 0), h=3.0, yaw=math.radians(90), lean=0.235)
    j = T.Actor('janitor', JANITOR, at=(-5.72, 5.3, 0), face=-1, h=1.95)
    j.mood(S.t0, 'worried').pose(S.t0, 'hold').walk(S.t0 + 0.1, S.t1 - 0.1, [(-5.72, 5.3, 0.0), (-5.95, 5.3, 1.2)])
    j.react(S.t0 + 0.7, 'tremble')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-4.4, 3.5, 0.9), (-5.85, 5.2, 1.3)).key(S.t1, (-4.5, 3.8, 2.7), (-6.05, 5.1, 2.8))


def s_back(T, S):
    """…to get the ball back. — high angle: he pokes the ball out; it drops, bounces; the players below just wait."""
    gym(T, S)
    W.ladder(T, (LADDER[0], LADDER[1], 0), h=3.0, yaw=math.radians(90), lean=0.235)
    j = T.Actor('janitor', JANITOR, at=(-5.95, 5.3, 1.2), face=-1, h=1.95)
    j.pose(S.t0, 'pointUp').mood(S.t0, 'deadpan')
    tb = at(S, 'back')
    b = W.leather_ball(T, IN)
    ball_path(T, b, [(S.t0 + 0.05, IN), (tb + 0.15, (-6.1, 4.9, 3.6)), (tb + 0.5, (-5.6, 4.5, 0.11)), (tb + 0.7, (-5.3, 4.2, 0.6)), (tb + 0.9, (-5.05, 4.0, 0.11))])
    kids(T, S, [(-4.5, 4.0), (-3.9, 5.1)], mood='deadpan', pose='fold')
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-3.4, 3.4, 4.6), (-5.8, 5.0, 1.6)).key(S.t1, (-3.6, 3.5, 4.8), (-5.6, 4.8, 1.2))


def s_became(T, S):
    """Those 13 rules became… — slow push into the typed page, closer and closer."""
    gym(T, S)
    cam = T.Cam(lens=32, fstop=2.2)
    cam.key(S.t0, (-2.6, 9.6, 1.36), (-2.78, 10.9, 1.3)).key(S.t1, (-2.76, 10.45, 1.31), (-2.78, 10.9, 1.3))
    cam.focus(S.t0, (-2.78, 10.88, 1.3))


def s_most(T, S):
    """…one of the most popular sports on Earth. — a packed modern arena: crane up as a pro dunks."""
    W.arena(T, seed=5)
    p = T.Actor('pro', PRO, at=(0.15, 17.6, 0), face=1, h=2.1)
    p.pose(S.t0, 'hold').hold(S.t0, 'ball').mood(S.t0, 'determined')
    td = S.t0 + 0.75
    p.walk(S.t0 + 0.1, td, [(0.15, 16.4, 0.0), (0.1, 17.7, 1.0)])
    p.pose(td, 'pointUp').mood(td, 'laugh').hold(td, None).at(td + 0.4, (0.1, 17.3, 0.0))
    b = W.basketball(T, (0.1, 17.9, 3.3))
    ball_path(T, b, [(td - 0.01, (0.1, 17.9, 3.6)), (td + 0.12, (0.0, 18.42, 3.2)), (td + 0.4, (0.0, 18.42, 2.4)), (td + 0.7, (0.2, 17.6, 0.12))])
    T.key(b, 'scale', S.t0, (0, 0, 0), 'CONSTANT')
    T.key(b, 'scale', td - 0.01, (1, 1, 1), 'CONSTANT')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (1.6, 12.4, 1.0), (0.0, 18.4, 2.6)).key(S.t1, (1.0, 12.2, 6.2), (0.0, 17.6, 1.4))


def s_earth(T, S):
    """…on Earth. — pull back from the whole turning planet, a ring of basketballs in orbit."""
    W.planet_earth(T, S.t0, S.t1, loc=(0, 8, 1.6))
    cam = T.Cam(lens=26, fstop=8)
    cam.key(S.t0, (0.0, 3.2, 1.9), (0.0, 8.0, 1.6)).key(S.t1, (0.0, -1.2, 2.4), (0.0, 8.0, 1.6))


def s_legend(T, S):
    """Every legend… — back in 1891: Naismith, the leather ball in his hands, looks up at his peach basket."""
    gym(T, S)
    n = T.Actor('naismith', NAISMITH, at=(-4.4, 3.6, 0), face=-1, h=2.0)
    n.pose(S.t0, 'hold').hold(S.t0, 'ball').mood(S.t0, 'happy').look(S.t0, 0.5)
    cam = T.Cam(lens=24, fstop=2.4)
    cam.key(S.t0, (-2.9, 2.2, 1.0), (-5.4, 4.6, 2.3)).key(S.t1, (-3.25, 2.6, 1.1), (-5.7, 4.8, 2.6))
    cam.focus(S.t0, (-4.4, 3.6, 1.7))


def s_end(T, S):
    """…has a beginning. — he tosses it; the camera swings under the basket and the ball hangs over it: the first frame."""
    gym(T, S)
    n = T.Actor('naismith', NAISMITH, at=(-4.15, 3.35, 0), face=-1, h=2.0)
    n.pose(S.t0, 'hold').hold(S.t0, 'ball').mood(S.t0, 'happy')
    tt = S.t0 + 0.2
    n.pose(tt, 'pointUp').hold(tt, None).mood(tt, 'laugh')
    b = W.leather_ball(T, (-4.3, 3.5, 1.5))
    T.key(b, 'scale', S.t0, (0, 0, 0), 'CONSTANT')
    T.key(b, 'scale', tt, (1, 1, 1), 'CONSTANT')
    ball_path(T, b, [(tt, (-4.3, 3.5, 1.5)), (tt + (S.t1 - tt) * 0.55, (-5.4, 4.4, 3.55)), (S.t1, BALL0)])
    T.key(b, 'rotation_euler', S.t1, (0, 0, 0))
    cam = T.Cam(lens=26, fstop=2.4)
    cam.key(S.t0, (-3.4, 2.4, 1.1), (-4.9, 4.1, 1.9)).key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.focus(S.t0, (-4.15, 3.35, 1.6)).focus(S.t1 - 0.3, (-6.2, 5.0, 3.1))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.1, 'type': 'whoosh', 'gain': 0.25}, {'t': 0.55, 'type': 'thud', 'gain': 0.45}]),
    shot(1.48, s_two, trans='cut', sfx=[{'t': 1.5, 'type': 'swish', 'gain': 0.35}]),
    shot(2.34, s_peach, trans='cut', sfx=[{'t': 2.8, 'type': 'pop', 'gain': 0.35}, {'t': 2.9, 'type': 'ding', 'gain': 0.25}]),
    shot(4.42, s_springfield, trans='whip', sfx=[{'t': 4.44, 'type': 'whoosh', 'gain': 0.3}, {'t': 4.6, 'type': 'wind', 'gain': 0.35}, {'t': 4.8, 'type': 'hooves', 'gain': 0.3}]),
    shot(6.30, s_winter, trans='cut', sfx=[{'t': 6.5, 'type': 'slidedown', 'gain': 0.35}, {'t': 6.35, 'type': 'gust', 'gain': 0.3}]),
    shot(7.42, s_cold, trans='cut', sfx=[{'t': 7.5, 'type': 'wind', 'gain': 0.4}, {'t': 8.3, 'type': 'buzz', 'gain': 0.2}]),
    shot(9.50, s_teacher, trans='whip', sfx=[{'t': 9.52, 'type': 'whoosh', 'gain': 0.3}, {'t': 9.6, 'type': 'footsteps', 'gain': 0.35}]),
    shot(10.70, s_naismith, trans='smash', sfx=[{'t': 10.72, 'type': 'hit', 'gain': 0.4}, {'t': 11.1, 'type': 'sparkle', 'gain': 0.25}]),
    shot(11.94, s_boss, trans='cut', sfx=[{'t': 12.2, 'type': 'room', 'gain': 0.25}, {'t': 12.2, 'type': 'tick', 'gain': 0.25}]),
    shot(14.10, s_invent, trans='cut', sfx=[{'t': 14.56, 'type': 'slam', 'gain': 0.5}, {'t': 14.6, 'type': 'paper', 'gain': 0.3}]),
    shot(15.54, s_active, trans='whip', sfx=[{'t': 15.56, 'type': 'whoosh', 'gain': 0.3}, {'t': 16.36, 'type': 'boing', 'gain': 0.35}, {'t': 16.4, 'type': 'cheer', 'gain': 0.3}]),
    shot(17.58, s_funfact, trans='cut', sfx=[{'t': 17.6, 'type': 'ding', 'gain': 0.3}, {'t': 19.5, 'type': 'buzzer', 'gain': 0.3}]),
    shot(20.34, s_canadian, trans='smash', sfx=[{'t': 20.36, 'type': 'boom', 'gain': 0.35}, {'t': 20.4, 'type': 'wind', 'gain': 0.3}, {'t': 20.6, 'type': 'birds', 'gain': 0.2}]),
    shot(21.78, s_grab, trans='whip', sfx=[{'t': 21.8, 'type': 'whoosh', 'gain': 0.3}, {'t': 21.92, 'type': 'pop', 'gain': 0.35}]),
    shot(23.32, s_nails, trans='cut', sfx=[{'t': 23.5, 'type': 'knock', 'gain': 0.45}, {'t': 23.88, 'type': 'knock', 'gain': 0.45}, {'t': 24.26, 'type': 'knock', 'gain': 0.45},
                                           {'t': 24.64, 'type': 'knock', 'gain': 0.45}]),
    shot(24.86, s_tenfeet, trans='cut', sfx=[{'t': 24.9, 'type': 'riser', 'gain': 0.35}, {'t': 25.4, 'type': 'tape', 'gain': 0.3}]),
    shot(26.12, s_rules, trans='cut', sfx=[{'t': 26.2, 'type': 'typewriter', 'gain': 0.4}, {'t': 27.25, 'type': 'pin', 'gain': 0.4}]),
    shot(28.42, s_klass, trans='whip', sfx=[{'t': 28.44, 'type': 'whoosh', 'gain': 0.3}, {'t': 28.5, 'type': 'footsteps', 'gain': 0.4}, {'t': 28.8, 'type': 'crowd', 'gain': 0.3}]),
    shot(30.10, s_first, trans='cut', sfx=[{'t': 30.2, 'type': 'slideup', 'gain': 0.35}, {'t': 30.5, 'type': 'horn', 'gain': 0.25}]),
    shot(31.70, s_december, trans='smash', sfx=[{'t': 31.72, 'type': 'hit', 'gain': 0.4}, {'t': 32.07, 'type': 'marker', 'gain': 0.45}]),
    shot(33.32, s_nine, trans='cut', sfx=[{'t': 33.4, 'type': 'drumroll', 'gain': 0.3}, {'t': 33.6, 'type': 'crowd', 'gain': 0.3}]),
    shot(35.06, s_score, trans='cut', sfx=[{'t': 35.1, 'type': 'drumroll', 'gain': 0.35}]),
    shot(36.58, s_onenil, trans='smash', sfx=[{'t': 36.6, 'type': 'zoom', 'gain': 0.35}, {'t': 36.65, 'type': 'cheer', 'gain': 0.45}, {'t': 37.0, 'type': 'scratch', 'gain': 0.25}]),
    shot(38.12, s_plus, trans='whip', sfx=[{'t': 38.14, 'type': 'whoosh', 'gain': 0.3}, {'t': 38.2, 'type': 'footsteps', 'gain': 0.4}, {'t': 38.8, 'type': 'thud', 'gain': 0.3},
                                           {'t': 39.5, 'type': 'thud', 'gain': 0.3}]),
    shot(40.00, s_scored, trans='cut', sfx=[{'t': 40.1, 'type': 'swish', 'gain': 0.35}, {'t': 40.84, 'type': 'thud', 'gain': 0.4}, {'t': 40.9, 'type': 'cheer', 'gain': 0.35}]),
    shot(41.54, s_janitor, trans='cut', sfx=[{'t': 41.6, 'type': 'crickets', 'gain': 0.35}, {'t': 42.0, 'type': 'flop', 'gain': 0.3}]),
    shot(42.40, s_climb, trans='cut', sfx=[{'t': 42.5, 'type': 'footsteps', 'gain': 0.35}, {'t': 43.1, 'type': 'squeak', 'gain': 0.3}]),
    shot(43.84, s_back, trans='cut', sfx=[{'t': 44.0, 'type': 'pop', 'gain': 0.4}, {'t': 44.34, 'type': 'thud', 'gain': 0.45}, {'t': 44.74, 'type': 'thud', 'gain': 0.3}]),
    shot(44.96, s_became, trans='cut', sfx=[{'t': 45.0, 'type': 'riser', 'gain': 0.35}, {'t': 45.2, 'type': 'shimmer', 'gain': 0.25}]),
    shot(46.94, s_most, trans='dissolve', sfx=[{'t': 46.96, 'type': 'crowd', 'gain': 0.45}, {'t': 47.7, 'type': 'applause', 'gain': 0.45}, {'t': 47.72, 'type': 'cheer', 'gain': 0.4}]),
    shot(49.06, s_earth, trans='whip', sfx=[{'t': 49.08, 'type': 'whoosh', 'gain': 0.3}, {'t': 49.2, 'type': 'braam', 'gain': 0.3}, {'t': 49.5, 'type': 'shimmer', 'gain': 0.25}]),
    shot(50.58, s_legend, trans='dissolve', sfx=[{'t': 50.6, 'type': 'chime', 'gain': 0.3}]),
    shot(51.70, s_end, trans='cut', sfx=[{'t': 51.92, 'type': 'whoosh', 'gain': 0.3}]),
]
