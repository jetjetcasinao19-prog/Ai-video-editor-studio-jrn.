"""A Nursery Rhyme Gave You Thanksgiving — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's
Clips camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~1.5 s; macro,
worm's-eye, high angle, dutch, over-the-shoulder, a drone over an 1800s village, a lateral dolly past the states, a
crane up over a table that runs to the horizon; punch-ins on the beats; all text lives on signs, letters, calendars
and pages; a woolly little lamb runs through the whole thing; the last shot lands on the first frame (loop):
"…has a beginning." → "The woman who wrote Mary Had a Little Lamb…"

Same voice-over and word timings as ../thanksgiving-vox and ../thanksgiving-toon. Facts (as checked there): Sarah
Josepha Hale wrote "Mary Had a Little Lamb" (1830) and edited Godey's Lady's Book (about 150,000 subscribers by 1860);
she wrote to Presidents Taylor, Fillmore, Pierce and Buchanan; on 28 Sept 1863 she wrote to Lincoln, whose
proclamation of 3 Oct 1863 set the last Thursday of November (26 Nov 1863) (National Archives; Library of Congress).
The state dates on the signposts are illustrations of "every state picked its own day", not a record.
"""
import math

import bpy
import paint2d
import scene3d as W
import sets3d as K
from render import shot

META = dict(
    title='A Nursery Rhyme Gave You Thanksgiving', slug='thanksgiving-25d',
    duration=55.6, voice='../thanksgiving-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 100, 'root': 'F', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 8.98, 'mood': 'groove'}, {'from': 8.98, 'to': 17.1, 'mood': 'sad'},
                        {'from': 17.1, 'to': 24.98, 'mood': 'drive'}, {'from': 24.98, 'to': 32.74, 'mood': 'sad'},
                        {'from': 32.74, 'to': 39.5, 'mood': 'drive'}, {'from': 39.5, 'to': 51.82, 'mood': 'triumph'},
                        {'from': 51.82, 'to': 55.6, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
SARAH = dict(outfit='dress', coat='#5a2e4a', hair='bun', hairColor='#3a2a20', skin='white')
LINCOLN = dict(outfit='suit', coat='#1b1612', shirt='#f4efe4', tie='#1b1612', hat='stovepipe', hatColor='#1b1612', hair='short', hairColor='#1b1612',
               beard='short', skin='white')
PRES = [  # Taylor, Fillmore, Pierce, Buchanan — four suits, four haircuts
    dict(outfit='suit', coat='#2e3a5a', shirt='#f4efe4', tie='#1b1612', hair='bald', hairColor='#8a8a8a', skin='white'),
    dict(outfit='suit', coat='#3a3a3a', shirt='#f4efe4', tie='#1b1612', hair='side', hairColor='#c9c4b4', skin='white'),
    dict(outfit='suit', coat='#26221e', shirt='#f4efe4', tie='#1b1612', hair='curly', hairColor='#2a1c14', skin='white'),
    dict(outfit='suit', coat='#4a3a2a', shirt='#f4efe4', tie='#1b1612', hair='side', hairColor='#eeeae0', skin='white'),
]
MARY = dict(outfit='dress', coat='#3f8fd8', hair='ponytail', hairColor='#c9a050', skin='white')


def FAM(i=0):
    return [dict(outfit='suit', coat='#5a3a24', shirt='#f4efe4', tie='#8a2a20', hair='short', hairColor='#3a2a1a', beard='short', skin='white'),
            dict(outfit='dress', coat='#3a6a4a', hair='bun', hairColor='#6a3a1a', skin='white'),
            dict(outfit='tee', coat='#c4371f', hair='messy', hairColor='#8a5a2a', skin='white'),
            dict(outfit='dress', coat='#e8a33a', hair='ponytail', hairColor='#3a2a1a', skin='tan'),
            dict(outfit='dress', coat='#6a6a7a', hair='bun', hairColor='#e8e4dc', glasses='round', skin='white'),
            dict(outfit='vest', coat='#2a4a6a', hair='side', hairColor='#1b1612', skin='brown'),
            dict(outfit='dress', coat='#8a2a4a', hair='long', hairColor='#1b1612', skin='brown'),
            dict(outfit='jacket', coat='#4a5a2a', hair='messy', hairColor='#8a4a1a', skin='light')][i % 8]


def VILLAGER(i=0):
    return [dict(outfit='vest', coat='#6a4a2a', hat='bowler', hatColor='#3a2a1a', hair='short', hairColor='#3a2a1a', skin='white'),
            dict(outfit='jacket', coat='#2a4a6a', hair='side', hairColor='#8a4a1a', beard='short', skin='white'),
            dict(outfit='dress', coat='#8a3a3a', hair='bun', hairColor='#3a2a1a', skin='white')][i % 3]


PRINTER = dict(outfit='apron', coat='#f4efe4', shirt='#6a8ab0', hat='cap', hatColor='#3a3a3a', hair='short', hairColor='#1b1612', skin='white')
UNION = dict(outfit='uniform', coat='#2a3a6a', hat='kepi', hatColor='#2a3a6a', belt='#3a2a1a', skin='white')

Z = W.TG_TABLE_Z
TABLE_Y = 2.3
DZ = W.TG_DESK_Z
LEAVES = ((210, 70, 30), (240, 150, 40), (180, 50, 30), (220, 180, 50))
STATES = ['MAINE\nNOV 26', 'NEW YORK\nNOV 29', 'OHIO\nDEC 3', 'VIRGINIA\nDEC 18', 'PENN.\nNOV 22', 'MASS.\nNOV 30']

# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.55, 1.3, 1.08), (0.0, 2.3, 0.92), 30


def at(S, word, fb=None):
    t = S.at(word)
    return t if t is not None else (S.t0 + 0.3 if fb is None else fb)


def feast(T, S, cold=False):
    W.dining_room(T, seed=2, feast=not cold, cold=cold, table_y=TABLE_Y)


def family(T, S, n=5, mood='happy', pose='idle', cheer=None):
    spots = [(-1.2, 3.02), (-0.4, 3.08), (0.4, 3.04), (1.2, 3.06), (-2.2, 2.6)]
    hs = [2.05, 1.95, 1.5, 1.55, 1.85]
    who = [FAM(0), FAM(1), FAM(2), FAM(3), FAM(4)]
    out = []
    for i in range(n):
        a = T.Actor(f'fam{i}', who[i], at=(spots[i][0], spots[i][1], 0), face=1 if spots[i][0] < 0 else -1, h=hs[i])
        a.pose(S.t0, pose).mood(S.t0, mood)
        if cheer is not None:
            a.pose(cheer + i * 0.04, 'cheer').mood(cheer, 'laugh').react(cheer + i * 0.05, 'jump')
        out.append(a)
    return out


def sarah_desk(T, S, crumpled=0, page_to='THE PRESIDENT', name='SARAH JOSEPHA HALE'):
    W.study(T, seed=3, night=True, crumpled=crumpled, page_to=page_to, name=name)


def field(T, S, seed=5, evening=False):
    W.day(T, seed=seed, evening=evening)
    W.far(T, seed=seed, evening=evening, town_yaw=30)
    T.ground(300, (128, 156, 72), (100, 130, 58), tex='ground', scale=0.15, z=-0.02)
    K.hills(600, 50, 16, 0.012, (130, 150, 80), (90, 116, 56), center=(0, 20))
    W.meadow(T, lambda x, y: -6 < y < 24, n=2400, area=(-16, 16, -6, 24), seed=seed, evening=evening, center=(0, 6), radius=22)
    K.fence((-12, 7.5, 0), (12, 7.5, 0), n=20)
    for i, (x, y) in enumerate(((-8, 10), (6, 12), (11, 9), (-12, 13))):
        K.tree((x, y, 0), s=1.2, color=LEAVES[i % 4], seed=i)
    K.farmhouse((-4, 20, 0), seed=seed)
    K.barn((9, 24, 0), yaw=-0.3)


def office(T, S, i, basket):
    name, year = (('TAYLOR', '1849'), ('FILLMORE', '1850'), ('PIERCE', '1853'), ('BUCHANAN', '1857'), ('LINCOLN', '1863'))[i]
    W.presidents_office(T, seed=4 + i, name=name, year=year, basket=basket, letter=i < 4)


# ---- shots ----
def s_hook(T, S):
    """The woman who wrote… — macro: a golden roast turkey on a candlelit table; a little lamb pops up behind it."""
    feast(T, S)
    lb = W.lamb(T, (0.38, 2.78, 0.2), s=0.75, yaw=math.radians(-120))
    T.key(lb, 'location', S.t0 + 0.42, (0.38, 2.78, 0.2), 'CONSTANT')
    T.key(lb, 'location', S.t0 + 0.6, (0.38, 2.78, Z + 0.02))
    cam = T.Cam(lens=LOOP_LENS, fstop=1.8)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.45, 1.45, 1.06), (0.0, 2.32, 0.94))
    cam.focus(S.t0, (0.0, 2.3, 0.95))


def s_lamb(T, S):
    """…Mary Had a Little Lamb — worm's-eye tracking: Mary skips up the village road to the red schoolhouse, her lamb
    trotting at her heels."""
    W.village(T, seed=6, length=20)
    m = T.Actor('mary', MARY, at=(0.5, 13.0, 0), h=1.55)
    m.pose(S.t0, 'wave').mood(S.t0, 'happy').walk(S.t0, S.t1 + 0.4, [(0.5, 13.0), (0.5, 15.6)])
    W.lamb(T, (0.95, 12.2, 0), s=0.9, path=[(0.95, 12.2), (1.05, 14.8)], t0=S.t0, t1=S.t1 + 0.4)
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (2.3, 10.4, 0.32), (0.6, 13.6, 0.8)).key(S.t1, (2.2, 11.8, 0.36), (0.6, 15.2, 1.0))


def s_reason(T, S):
    """…is the reason you get… — whip back to the dining room: the family stares at the lamb standing on the table."""
    feast(T, S)
    fam = family(T, S, mood='confused', pose='idle')
    fam[0].look(S.t0, 0.4).pose(S.t0 + 0.6, 'point')
    fam[1].pose(S.t0 + 0.3, 'shrug')
    W.lamb(T, (0.95, 2.55, Z + 0.01), s=0.62, yaw=math.radians(-150))
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.2, -1.3, 1.55), (0.0, 2.6, 1.15)).key(S.t1, (0.1, -0.5, 1.45), (0.1, 2.6, 1.1))


def s_thanks(T, S):
    """…Thanksgiving — the crane drops in on the cheering family as autumn leaves rain down."""
    feast(T, S)
    family(T, S, mood='happy', pose='present', cheer=at(S, 'Thanksgiving'))
    W.falling(T, S.t0, S.t1 + 0.6, (-2.0, 2.0, 1.4, 3.4), n=40, size=(0.05, 0.08), z0=2.9, z1=Z, seed=3, colors=LEAVES, name='leaf', spin=6)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (0.4, 0.4, 2.5), (0.0, 2.6, 1.0)).key(S.t1, (0.2, 0.9, 1.45), (0.0, 2.7, 1.3))


def s_name(T, S):
    """Her name? — night, candlelight: macro on the candle, then the camera slides and racks focus onto the woman
    writing behind it."""
    sarah_desk(T, S)
    s = T.Actor('sarah', SARAH, at=(0.0, 2.85, 0), face=-1, h=1.95)
    s.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'think').look(S.t0 + 0.6, -0.3)
    cam = T.Cam(lens=40, fstop=1.6)
    cam.key(S.t0, (-0.95, 1.55, 0.98), (-0.62, 2.12, 0.98)).key(S.t1, (-0.75, 1.3, 1.1), (-0.1, 2.85, 1.5))
    cam.focus(S.t0, (-0.62, 2.12, 0.98)).focus(S.t0 + 0.55, (0.0, 2.85, 1.5))


def s_sarah(T, S):
    """Sarah Josepha Hale — worm's-eye hero shot over the brass nameplate; she turns and presents herself."""
    sarah_desk(T, S)
    s = T.Actor('sarah', SARAH, at=(0.0, 2.85, 0), face=-1, h=1.95)
    s.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'neutral').pose(S.t0 + 0.35, 'present').mood(S.t0 + 0.35, 'smug')
    s.react(at(S, 'Hale'), 'nod').pose(at(S, 'Hale') + 0.3, 'hips').mood(at(S, 'Hale') + 0.3, 'happy')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (0.08, 0.3, 0.7), (0.0, 2.8, 1.45)).key(S.t1, (0.0, 0.85, 0.74), (0.0, 2.85, 1.5))


def s_1800s(T, S):
    """In the 1800s — a drone sinks over a New England village in autumn, the schoolhouse at the end of the road."""
    W.village(T, seed=7, length=34)
    K.signpost((-3.2, -1.0, 0), 'NEW ENGLAND\n1800s', color=(110, 60, 40))
    for i, (x, y) in enumerate(((0.6, 4.0), (-0.8, 9.0), (0.4, 16.0))):
        a = T.Actor(f'walker{i}', VILLAGER(i), at=(x, y, 0), h=1.95)
        a.walk(S.t0, S.t1 + 0.4, [(x, y), (x, y + (1.6 if i % 2 == 0 else -1.6))])
    cam = T.Cam(lens=22, fstop=8, dof=False)
    cam.key(S.t0, (5.0, -9.0, 12.0), (0, 16, 1.0)).key(S.t1, (2.4, -5.0, 6.5), (0, 16, 1.6))


def s_mess(T, S):
    """…Thanksgiving was a mess — street level, dutch and handheld: two neighbours argue across the road under
    banners with different dates; the man between them shrugs."""
    W.village(T, seed=7, length=34, banners={(-1, 6.0): 'THANKSGIVING\nNOV 3', (1, 7.0): 'THANKSGIVING\nDEC 18'})
    a = T.Actor('n1', VILLAGER(0), at=(-1.3, 5.4, 0), face=1, h=1.95)
    a.pose(S.t0, 'point').mood(S.t0, 'angry').react(at(S, 'mess'), 'shake')
    b = T.Actor('n2', VILLAGER(1), at=(1.35, 6.3, 0), face=-1, h=2.0)
    b.pose(S.t0, 'fist').mood(S.t0, 'furious').react(S.t0 + 0.5, 'jump')
    c = T.Actor('n3', VILLAGER(2), at=(0.1, 8.6, 0), face=-1, h=1.85)
    c.pose(S.t0, 'shrug').mood(S.t0, 'confused')
    W.falling(T, S.t0, S.t1 + 0.4, (-3, 3, 3, 9), n=30, size=(0.05, 0.08), z0=3.4, z1=0.0, seed=8, colors=LEAVES, name='leaf', spin=6)
    cam = T.Cam(lens=18, fstop=2.8)
    cam.key(S.t0, (0.4, 1.4, 1.1), (0.0, 6.6, 1.7), roll=10).key(S.t1, (-0.2, 2.3, 1.05), (0.0, 6.8, 1.7), roll=-6)
    cam.shake(0.012, 1.6)


def s_states(T, S):
    """Every state picked its own day — a fast lateral dolly past a row of state signposts, each with its own date."""
    field(T, S)
    for i, txt in enumerate(STATES):
        K.signpost((-6.0 + i * 2.4, 4.0, 0), txt, color=((30, 90, 50), (40, 60, 120), (130, 40, 36))[i % 3])
    cam = T.Cam(lens=22, fstop=4)
    cam.key(S.t0, (-6.4, -0.6, 1.9), (-5.0, 4.0, 2.0), kind='LINEAR').key(S.t1, (4.0, -0.6, 1.9), (5.4, 4.0, 2.0), kind='LINEAR')


def s_many(T, S):
    """Many didn't celebrate it… — a cold blue dining room, a bare table, one man with one crust; slow push."""
    feast(T, S, cold=True)
    m = T.Actor('alone', VILLAGER(1), at=(-0.4, 3.0, 0), face=1, h=2.0)
    m.pose(S.t0, 'fold').mood(S.t0, 'sad').look(S.t0 + 0.5, -0.3).pose(S.t0 + 0.6, 'shrug')
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (0.6, -0.6, 1.5), (-0.2, 2.6, 1.1)).key(S.t1, (0.4, 0.2, 1.4), (-0.3, 2.6, 1.05))


def s_all(T, S):
    """…at all — the village street is empty; a tumbleweed rolls down the middle of it."""
    W.village(T, seed=7, length=34, evening=True)
    K.tumbleweed(S.t0 - 0.2, S.t1 + 0.5, (-2.4, 9.0), (1.6, 2.0), s=0.45)
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (0.6, -1.0, 0.4), (0.0, 8.0, 1.4)).key(S.t1, (0.3, -0.4, 0.45), (0.0, 8.0, 1.5))


def s_magazine(T, S):
    """Sarah ran one of America's… — tracking through a busy print shop; Sarah strides past the press."""
    W.print_shop(T, seed=4)
    s = T.Actor('sarah', SARAH, at=(1.8, 1.6, 0), h=1.95)
    s.pose(S.t0, 'hips').mood(S.t0, 'determined').walk(S.t0, S.t1 + 0.3, [(1.8, 1.6), (-0.4, 1.7)])
    p = T.Actor('printer', PRINTER, at=(0.85, 3.65, 0), face=-1, h=2.0)
    p.pose(S.t0, 'hold').mood(S.t0, 'determined')
    q = T.Actor('printer2', dict(PRINTER, shirt='#a85a3a', hat='beret', hatColor='#2a2a2a'), at=(-2.4, 3.3, 0), face=1, h=1.9)
    q.pose(S.t0, 'hold').hold(S.t0, 'magazine').mood(S.t0, 'happy')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (2.6, -0.6, 1.35), (1.4, 2.4, 1.3)).key(S.t1, (0.6, -0.4, 1.3), (-0.2, 2.4, 1.3))


def s_popular(T, S):
    """…most popular magazines — the crane rises over the stacks to the chalkboard: READERS 150,000; Sarah points."""
    W.print_shop(T, seed=4)
    s = T.Actor('sarah', SARAH, at=(1.85, 5.15, 0), face=1, h=1.95)
    s.pose(S.t0, 'pointBack').mood(S.t0, 'smug').react(at(S, 'magazines'), 'nod')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (1.9, 1.6, 1.05), (2.4, 3.6, 0.95)).key(S.t1, (1.7, 2.7, 1.75), (2.6, 5.6, 1.85))
    cam.focus(S.t0, (2.4, 2.6, 0.95)).focus(S.t0 + 0.7, (2.7, 5.6, 1.85))


def s_push(T, S):
    """She used it to push… — low and close on the press: the platen slams down on today's page; the floor shakes."""
    tp = at(S, 'push')
    W.print_shop(T, seed=4, t_press=tp)
    s = T.Actor('sarah', SARAH, at=(-1.3, 2.25, 0), face=1, h=1.95)
    s.pose(S.t0, 'point').mood(S.t0, 'determined').pose(tp, 'fist').react(tp, 'fist')
    p = T.Actor('printer', PRINTER, at=(1.1, 3.6, 0), face=-1, h=2.0)
    p.pose(S.t0, 'hold').mood(S.t0, 'determined').react(tp, 'flinch')
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (1.9, 0.2, 1.05), (-0.5, 2.8, 1.25)).key(S.t1, (1.6, 0.55, 1.05), (-0.5, 2.8, 1.2))
    cam.shake(0.008, 2.0)


def s_page(T, S):
    """…for one national day — macro over the fresh sheet: ONE NATIONAL DAY OF THANKS, by Sarah Josepha Hale."""
    W.print_shop(T, seed=4, stacks=False)
    page = paint2d.newspaper("LADY'S BOOK", 'ONE NATIONAL\nDAY OF THANKS', 'BY SARAH JOSEPHA HALE', 'PHILADELPHIA')
    T.picture('freshpage', page, 0.62, 0.8, loc=(-2.6, 2.6, 0.893), rot=(math.radians(-90), 0, 0.06), thick=0.002)
    W.mag_stack(T, (-3.35, 2.55, 0.89), n=14)
    W.mag_stack(T, (-1.85, 2.7, 0.89), n=9, yaw=0.3, tint=(60, 90, 150))
    cam = T.Cam(lens=32, fstop=2.0)
    cam.key(S.t0, (-2.25, 1.75, 1.6), (-2.6, 2.75, 0.9)).key(S.t1, (-2.5, 1.95, 1.45), (-2.6, 2.7, 0.9))


def s_held(T, S):
    """…of thanks — worm's-eye: Sarah holds her magazine high, the press behind her."""
    W.print_shop(T, seed=4)
    s = T.Actor('sarah', SARAH, at=(-0.25, 2.0, 0), face=1, h=1.95)
    s.pose(S.t0, 'raise').hold(S.t0, 'magazine').mood(S.t0, 'happy').react(at(S, 'thanks'), 'jump')
    W.falling(T, S.t0, S.t1 + 0.5, (-1.5, 1.5, 1.2, 3.0), n=16, size=(0.08, 0.12), z0=2.8, z1=0.0, seed=5,
              colors=((244, 234, 210), (196, 60, 70)), name='slip', spin=5)
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (0.5, 0.4, 0.55), (-0.2, 2.0, 1.6)).key(S.t1, (0.35, 0.95, 0.6), (-0.25, 2.0, 1.65))


def s_presidents(T, S):
    """She wrote to presidents — high over the desk at night: the quill moves, a letter: DEAR MR. PRESIDENT, the
    envelopes stacking up."""
    sarah_desk(T, S)
    s = T.Actor('sarah', SARAH, at=(0.0, 2.85, 0), face=-1, h=1.95)
    s.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'determined')
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.35, 1.25, 1.55), (0.15, 2.1, DZ)).key(S.t1, (0.2, 1.45, 1.4), (0.1, 2.1, DZ))
    cam.focus(S.t0, (0.0, 2.08, DZ))


def _pres(T, S, i, basket, pose_in, pose_out, mood_out):
    office(T, S, i, basket)
    p = T.Actor(f'pres{i}', PRES[i], at=(0.0, 3.45, 0), face=-1 if i % 2 else 1, h=2.0)
    p.pose(S.t0, pose_in).hold(S.t0, 'letter').mood(S.t0, 'deadpan')
    p.pose(S.t0 + 0.4, pose_out).mood(S.t0 + 0.4, mood_out)
    return p


def s_taylor(T, S):
    """Taylor — front, punch-in: President Taylor reads her letter and shrugs."""
    _pres(T, S, 0, 1, 'hold', 'shrug', 'deadpan')
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (0.0, 0.1, 1.5), (0.0, 3.3, 1.45)).key(S.t1, (0.0, 0.7, 1.5), (0.0, 3.3, 1.5))


def s_fillmore(T, S):
    """Fillmore — low from the left: Fillmore folds his arms; the basket fills."""
    _pres(T, S, 1, 3, 'hold', 'fold', 'tired')
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (-1.8, 0.55, 1.0), (0.0, 3.4, 1.65), roll=-6).key(S.t1, (-1.5, 0.85, 1.05), (0.0, 3.4, 1.7), roll=-3)


def s_pierce(T, S):
    """Pierce — high from the right: Pierce holds up a hand: no."""
    _pres(T, S, 2, 6, 'hold', 'halt', 'angry')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (1.9, 0.7, 2.7), (0.3, 3.1, 1.1)).key(S.t1, (1.65, 0.95, 2.55), (0.3, 3.1, 1.15))


def s_buchanan(T, S):
    """Buchanan — dolly in: Buchanan yawns and tosses it; it sails into the overflowing basket."""
    p = _pres(T, S, 3, 10, 'hold', 'hold', 'tired')
    p.pose(S.t0 + 0.9, 'shrug').mood(S.t0 + 0.9, 'deadpan').hold(S.t0 + 0.92, None)
    env = T.picture('tossed', W.letter_img('THE PRESIDENT', 'WASHINGTON'), 0.24, 0.15, loc=(0.3, 3.2, 1.5), thick=0.002)
    t = S.t0 + 0.95
    T.key(env, 'scale', S.t0, (0, 0, 0), 'CONSTANT')  # in his hand (the cut-out's letter) until he tosses it
    T.key(env, 'scale', t - 0.01, (0, 0, 0), 'CONSTANT')
    T.key(env, 'scale', t, (1, 1, 1), 'CONSTANT')
    T.key(env, 'location', t, (0.3, 3.2, 1.5), 'CONSTANT')
    T.key(env, 'location', t + 0.2, (0.9, 2.6, 1.8), 'LINEAR')
    T.key(env, 'location', t + 0.45, (1.45, 2.1, 0.55))
    T.key(env, 'rotation_euler', t, (0, 0, 0))
    T.key(env, 'rotation_euler', t + 0.45, (1.2, 2.5, 0.6))
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (0.9, -1.0, 1.4), (0.2, 3.0, 1.3)).key(S.t1, (0.35, 0.5, 1.35), (0.4, 2.8, 1.15))


def s_none(T, S):
    """None of them acted — macro on the wastebasket: her letters, crumpled, spilling over onto the rug."""
    office(T, S, 3, 18)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.9, 1.3, 0.6), (1.45, 2.1, 0.45)).key(S.t1, (1.15, 1.5, 0.52), (1.45, 2.1, 0.45))


def s_quit(T, S):
    """She didn't quit — snap zoom: Sarah slams a fist down, drafts all over the floor."""
    sarah_desk(T, S, crumpled=6)
    s = T.Actor('sarah', SARAH, at=(0.0, 2.85, 0), face=-1, h=1.95)
    s.pose(S.t0, 'fist').mood(S.t0, 'determined').react(at(S, 'quit'), 'fist')
    cam = T.Cam(lens=26, fstop=2.8)
    cam.key(S.t0, (0.15, 1.1, 1.5), (0.0, 2.85, 1.6)).key(S.t1, (0.05, 1.5, 1.55), (0.0, 2.85, 1.65))
    cam.zoom(S.t0, 26).zoom(at(S, 'quit') + 0.1, 40)


def s_torn(T, S):
    """The country is torn apart… — in an army camp at dusk the map of the United States rips in two: NORTH, SOUTH."""
    W.battlefield(T, seed=3, cannons=((-3.0, 9.0, 0.25, None), (2.5, 10.0, -0.2, None)))
    for sx in (-1, 1):
        T.prop('easel', T._box((0.06, 0.06, 2.2), off=(0, 0, 1.1)), (110, 80, 50), loc=(sx * 0.9, 4.15, 0), rot=(0.12, 0, 0), ol=0.003)
    W.torn_map(T, (0.0, 4.0, 1.55), t_tear=at(S, 'torn'))
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (0.2, 1.6, 1.5), (0.0, 4.0, 1.55)).key(S.t1, (0.0, 2.05, 1.5), (0.0, 4.0, 1.6))


def s_war(T, S):
    """…by the Civil War — worm's-eye beside a field gun: it fires, smoke rolls over the soldiers."""
    tf = at(S, 'War')
    W.battlefield(T, seed=3, cannons=((0.0, 6.0, -1.15, tf), (-4.0, 9.0, 0.2, None), (4.5, 10.0, -0.3, None)))
    for i, (x, y) in enumerate(((-1.2, 5.2), (1.4, 7.4))):
        u = T.Actor(f'soldier{i}', UNION, at=(x, y, 0), face=1 if i == 0 else -1, h=1.95)
        u.pose(S.t0, 'point' if i == 0 else 'salute').mood(S.t0, 'determined').pose(tf + 0.05, 'cower').mood(tf + 0.05, 'scared')
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (-1.6, 3.1, 0.35), (0.4, 6.4, 1.0)).key(S.t1, (-1.4, 3.4, 0.38), (0.6, 6.4, 1.0))
    cam.shake(0.01, 2.2)


def s_writes(T, S):
    """She writes one more letter — low along the floor through crumpled drafts to the desk; she writes on."""
    sarah_desk(T, S, crumpled=12, page_to='ABRAHAM LINCOLN')
    s = T.Actor('sarah', SARAH, at=(0.0, 2.85, 0), face=-1, h=1.95)
    s.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'determined')
    for k, (x, y) in enumerate(((-0.75, 0.75), (-0.35, 1.05), (0.25, 0.9), (-0.55, 1.4), (0.5, 1.35))):
        T.prop('draft', T._ico(0.065, 1, 0.35, seed=40 + k), (242, 234, 212), loc=(x, y, 0.055), ol=0.003, rough=0.9)
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (-1.0, -0.2, 0.32), (-0.2, 1.4, 0.2)).key(S.t1, (-0.45, 0.6, 0.5), (0.0, 2.7, 1.35))


def s_envelope(T, S):
    """…to Abraham Lincoln — macro on the sealed envelope by candlelight: ABRAHAM LINCOLN, WASHINGTON."""
    sarah_desk(T, S, page_to='ABRAHAM LINCOLN')
    T.picture('lincolnenv', W.letter_img('ABRAHAM LINCOLN', 'WASHINGTON'), 0.36, 0.224, loc=(0.02, 1.99, DZ + 0.012), rot=(math.radians(-90), 0, -0.06), thick=0.002)
    cam = T.Cam(lens=38, fstop=2.0)
    cam.key(S.t0, (0.3, 1.45, 1.25), (0.02, 2.0, DZ)).key(S.t1, (0.1, 1.6, 1.12), (0.02, 2.0, DZ))
    cam.focus(S.t0, (0.02, 1.99, DZ))


def s_days(T, S):
    """Days later — macro on a desk calendar in Lincoln's office: SEPT 28 flips over to OCT 3; Lincoln, behind,
    reads her letter."""
    office(T, S, 4, 0)
    l = T.Actor('lincoln', LINCOLN, at=(0.55, 3.45, 0), face=1, h=2.15)
    l.pose(S.t0, 'hold').hold(S.t0, 'letter').mood(S.t0, 'think').mood(at(S, 'later') + 0.3, 'wow').react(at(S, 'later') + 0.3, 'pop')
    cal = dict(bg=(250, 248, 240), fg=(30, 30, 35), border=(200, 40, 35), font='sign')
    T.prop('calstand', T._box((0.34, 0.12, 0.03)), (110, 70, 40), loc=(1.4, 2.62, 1.065), ol=0.002, tex='wood')
    T.picture('calpage2', paint2d.sign('OCT\n3', 600, 720, **cal), 0.3, 0.36, loc=(1.4, 2.63, 1.26), thick=0.004)
    hinge = T._link(bpy.data.objects.new('calhinge', None))
    hinge.location = (1.4, 2.6, 1.44)
    T.picture('calpage1', paint2d.sign('SEPT\n28', 600, 720, **cal), 0.3, 0.36, loc=(0, 0, -0.18), parent=hinge, thick=0.004)
    tf = at(S, 'later')
    T.key(hinge, 'rotation_euler', tf - 0.05, (0, 0, 0))
    T.key(hinge, 'rotation_euler', tf + 0.3, (math.radians(170), 0, 0))
    cam = T.Cam(lens=34, fstop=1.8)
    cam.key(S.t0, (1.15, 1.65, 1.3), (1.4, 2.6, 1.25)).key(S.t1, (1.45, 1.75, 1.35), (0.75, 3.3, 1.55))
    cam.focus(S.t0, (1.4, 2.6, 1.26)).focus(tf + 0.35, (0.55, 3.45, 1.7))


def s_declares(T, S):
    """…Lincoln declares a national Thanksgiving — worm's-eye up the steps: Lincoln raises the proclamation, the
    crowd cheers."""
    W.portico(T, seed=2)
    l = T.Actor('lincoln', LINCOLN, at=(0.0, 8.15, 1.6), face=-1, h=2.15)
    l.pose(S.t0, 'present').hold(S.t0, 'scroll').mood(S.t0, 'determined').pose(at(S, 'declares'), 'raise').mood(at(S, 'declares'), 'happy')
    tg = at(S, 'Thanksgiving')
    for i, (x, y) in enumerate(((-1.5, 4.3), (1.6, 4.5), (-2.6, 4.9), (2.7, 5.0), (-0.9, 5.2), (0.95, 5.25), (-3.6, 5.3), (3.7, 5.3))):
        a = T.Actor(f'crowd{i}', FAM(i), at=(x, y, 0), face=1 if x < 0 else -1, h=1.9 - (i % 3) * 0.15)
        a.pose(S.t0, 'wave' if i % 2 else 'idle').mood(S.t0, 'happy').pose(tg + i * 0.03, 'cheer').mood(tg, 'laugh').react(tg + i * 0.05, 'jump')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.6, 2.4, 0.95), (0.0, 8.2, 2.7)).key(S.t1, (0.3, 3.5, 1.05), (0.0, 8.2, 2.8))


def s_thursday(T, S):
    """…the last Thursday in November — push in on the calendar in the dining room: NOVEMBER 1863; a red pen ring
    pops round the 26th."""
    feast(T, S)
    T.picture('november', W.month_img('NOVEMBER', 1863), 0.9, 1.0, loc=(0, 5.86, 1.75), thick=0.01)
    cx, cz = W.month_cell('NOVEMBER', 1863, 26)
    ring = T.picture('ring', W.ring_img(), 0.16, 0.13, loc=(cx, 5.84, 1.75 + cz), thick=0.002, alpha=True)
    tr = at(S, 'Thursday')
    T.key(ring, 'scale', tr - 0.01, (0.001,) * 3, 'CONSTANT')
    T.key(ring, 'scale', tr + 0.12, (1.25,) * 3)
    T.key(ring, 'scale', tr + 0.25, (1.0,) * 3)
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (0.0, 3.5, 1.7), (0.0, 5.86, 1.75)).key(S.t1, (cx * 0.6, 4.7, 1.75 + cz * 0.6), (cx, 5.86, 1.75 + cz))
    cam.zoom(S.t0, 30).zoom(S.t1, 42)


def s_feast(T, S):
    """…in November — the family at the table again, cheering; leaves fly."""
    feast(T, S)
    family(T, S, mood='happy', pose='cheer', cheer=S.t0 + 0.1)
    W.falling(T, S.t0, S.t1 + 0.6, (-2.0, 2.0, 1.4, 3.4), n=30, size=(0.05, 0.08), z0=2.9, z1=Z, seed=9, colors=LEAVES, name='leaf', spin=6)
    cam = T.Cam(lens=22, fstop=2.8)
    cam.key(S.t0, (-1.4, 0.2, 1.2), (0.0, 2.7, 1.2), roll=-5).key(S.t1, (-0.8, 0.6, 1.35), (0.0, 2.7, 1.25), roll=0)


def s_onewoman(T, S):
    """One woman — wide and symmetrical: Sarah alone at her desk in the dark, one candle burning; slow push."""
    sarah_desk(T, S)
    s = T.Actor('sarah', SARAH, at=(0.0, 2.85, 0), face=-1, h=1.95)
    s.pose(S.t0, 'write').hold(S.t0, 'quill').mood(S.t0, 'neutral').look(S.t0 + 0.8, -0.2)
    cam = T.Cam(lens=26, fstop=4)
    cam.key(S.t0, (0.0, -1.7, 1.5), (0.0, 2.8, 1.4)).key(S.t1, (0.0, -0.6, 1.5), (0.0, 2.8, 1.4))


def s_pen(T, S):
    """…one pen — macro: the quill in the inkwell, glinting in the candlelight."""
    sarah_desk(T, S)
    cam = T.Cam(lens=35, fstop=2.4)
    cam.key(S.t0, (1.05, 1.45, 1.05), (0.42, 2.2, DZ + 0.14)).key(S.t1, (0.9, 1.6, 1.02), (0.42, 2.2, DZ + 0.16))
    cam.focus(S.t0, (0.42, 2.2, DZ + 0.12))


def s_shares(T, S):
    """…and a holiday the whole country shares — Sarah raises a glass at the head of one table that runs to the
    horizon; the crane rises and pulls back over all the families along it."""
    W.endless_table(T, seed=4)
    s = T.Actor('sarah', SARAH, at=(0.35, -2.75, 0), face=-1, h=1.95)
    s.pose(S.t0, 'raise').mood(S.t0, 'happy').react(at(S, 'shares'), 'nod')
    ys = [1.5, 3.2, 5.6, 7.5, 10.0, 12.5, 15.5, 18.5, 22.0, 26.0]
    for i, y in enumerate(ys):
        for sx in (-1, 1):
            k = i * 2 + (sx > 0)
            a = T.Actor(f'guest{k}', FAM(k), at=(sx * 0.98, y + (0.6 if sx > 0 else 0), 0), face=-sx, h=1.95 - (k % 4 == 2) * 0.4)
            a.pose(S.t0, 'cheer' if k % 3 == 0 else 'idle').mood(S.t0, 'happy').react(S.t0 + 0.2 + (k % 5) * 0.12, 'jump')
    cam = T.Cam(lens=24, fstop=5.6, dof=False)
    cam.key(S.t0, (1.3, -4.4, 1.3), (0.0, 4.0, 1.1)).key(S.t1, (0.0, -9.5, 8.5), (0.0, 34.0, 0.4))
    cam.zoom(S.t0, 24).zoom(S.t1, 30)


def s_legend(T, S):
    """Every legend… — at table height: the little lamb trots down the long white cloth straight at the lens."""
    W.endless_table(T, seed=4)
    W.lamb(T, (0.28, 5.8, Z), s=1.0, path=[(0.28, 5.8), (0.28, 3.0)], t0=S.t0, t1=S.t1 + 0.3)
    for i, y in enumerate((3.0, 5.6, 8.5, 11.0)):
        for sx in (-1, 1):
            k = i * 2 + (sx > 0)
            a = T.Actor(f'guest{k}', FAM(k), at=(sx * 0.98, y, 0), face=-sx, h=1.95)
            a.pose(S.t0, 'cheer' if k % 2 else 'present').mood(S.t0, 'laugh')
    cam = T.Cam(lens=26, fstop=2.2)
    cam.key(S.t0, (0.36, 1.55, 0.97), (0.28, 5.4, 0.95)).key(S.t1, (0.36, 1.8, 0.95), (0.28, 4.4, 0.95))
    cam.focus(S.t0, (0.28, 6.0, 0.95)).focus(S.t1, (0.28, 3.6, 0.95))


def s_end(T, S):
    """…has a beginning — back in the dining room, the camera glides down to the turkey and lands on frame 1."""
    feast(T, S)
    cam = T.Cam(lens=20, fstop=2.8)
    cam.key(S.t0, (-1.6, 0.3, 1.9), (0.0, 2.4, 0.9), lens=20)
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.fstop(1.8)
    cam.focus(S.t0, (0.0, 2.3, 0.95))


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.55, 'type': 'boing', 'gain': 0.4}]),
    shot(0.94, s_lamb, trans='whip', sfx=[{'t': 0.95, 'type': 'whoosh', 'gain': 0.3}, {'t': 1.2, 'type': 'birds', 'gain': 0.25}]),
    shot(2.44, s_reason, trans='whip', sfx=[{'t': 2.45, 'type': 'whoosh', 'gain': 0.3}, {'t': 3.1, 'type': 'squeak', 'gain': 0.3}]),
    shot(4.1, s_thanks, trans='cut', sfx=[{'t': 4.15, 'type': 'cheer', 'gain': 0.45}, {'t': 4.2, 'type': 'sparkle', 'gain': 0.3}]),
    shot(5.54, s_name, trans='smash', sfx=[{'t': 5.6, 'type': 'tick', 'gain': 0.3}]),
    shot(6.56, s_sarah, trans='cut', sfx=[{'t': 6.6, 'type': 'hit', 'gain': 0.4}, {'t': 7.5, 'type': 'ding', 'gain': 0.3}]),
    shot(8.98, s_1800s, trans='dissolve', sfx=[{'t': 9.0, 'type': 'airy', 'gain': 0.3}, {'t': 9.3, 'type': 'birds', 'gain': 0.3}]),
    shot(10.4, s_mess, trans='whip', sfx=[{'t': 10.42, 'type': 'whoosh', 'gain': 0.3}, {'t': 11.2, 'type': 'crowd', 'gain': 0.35}]),
    shot(12.32, s_states, trans='cut', sfx=[{'t': 12.4, 'type': 'swish', 'gain': 0.3}, {'t': 13.5, 'type': 'swish', 'gain': 0.25}]),
    shot(14.46, s_many, trans='cut', sfx=[{'t': 14.6, 'type': 'wind', 'gain': 0.3}]),
    shot(15.54, s_all, trans='cut', sfx=[{'t': 15.6, 'type': 'crickets', 'gain': 0.4}, {'t': 15.8, 'type': 'gust', 'gain': 0.3}]),
    shot(17.1, s_magazine, trans='whip', sfx=[{'t': 17.12, 'type': 'whoosh', 'gain': 0.3}, {'t': 17.5, 'type': 'clank', 'gain': 0.25}]),
    shot(18.5, s_popular, trans='cut', sfx=[{'t': 19.3, 'type': 'chime', 'gain': 0.35}]),
    shot(20.74, s_push, trans='cut', sfx=[{'t': 21.58, 'type': 'slam', 'gain': 0.5}, {'t': 21.6, 'type': 'clank', 'gain': 0.3}]),
    shot(22.02, s_page, trans='cut', sfx=[{'t': 22.1, 'type': 'paper', 'gain': 0.35}, {'t': 22.5, 'type': 'stamp', 'gain': 0.35}]),
    shot(23.48, s_held, trans='cut', sfx=[{'t': 23.8, 'type': 'cheer', 'gain': 0.35}]),
    shot(24.98, s_presidents, trans='dissolve', sfx=[{'t': 25.1, 'type': 'pen', 'gain': 0.4}]),
    shot(26.38, s_taylor, trans='cut', sfx=[{'t': 26.4, 'type': 'hit', 'gain': 0.35}, {'t': 26.8, 'type': 'paper', 'gain': 0.3}]),
    shot(27.18, s_fillmore, trans='cut', sfx=[{'t': 27.2, 'type': 'hit', 'gain': 0.35}, {'t': 27.6, 'type': 'flop', 'gain': 0.3}]),
    shot(27.98, s_pierce, trans='cut', sfx=[{'t': 28.0, 'type': 'hit', 'gain': 0.35}, {'t': 28.4, 'type': 'buzzer', 'gain': 0.3}]),
    shot(28.78, s_buchanan, trans='cut', sfx=[{'t': 28.8, 'type': 'hit', 'gain': 0.35}, {'t': 29.73, 'type': 'swish', 'gain': 0.35}, {'t': 30.18, 'type': 'paper', 'gain': 0.35}]),
    shot(30.2, s_none, trans='cut', sfx=[{'t': 30.3, 'type': 'crickets', 'gain': 0.4}, {'t': 30.7, 'type': 'flop', 'gain': 0.3}]),
    shot(31.82, s_quit, trans='smash', sfx=[{'t': 32.3, 'type': 'thud', 'gain': 0.5}, {'t': 32.32, 'type': 'zoom', 'gain': 0.3}]),
    shot(32.74, s_torn, trans='whip', sfx=[{'t': 32.76, 'type': 'whoosh', 'gain': 0.3}, {'t': 34.02, 'type': 'rip', 'gain': 0.55}, {'t': 33.0, 'type': 'drone', 'gain': 0.3}]),
    shot(34.76, s_war, trans='cut', sfx=[{'t': 35.4, 'type': 'cannon', 'gain': 0.6}, {'t': 35.45, 'type': 'boom', 'gain': 0.4}]),
    shot(35.7, s_writes, trans='dissolve', sfx=[{'t': 35.9, 'type': 'pen', 'gain': 0.4}, {'t': 36.2, 'type': 'heartbeat', 'gain': 0.3}]),
    shot(37.86, s_envelope, trans='cut', sfx=[{'t': 38.4, 'type': 'stamp', 'gain': 0.4}]),
    shot(39.5, s_days, trans='whip', sfx=[{'t': 39.52, 'type': 'whoosh', 'gain': 0.3}, {'t': 40.45, 'type': 'page', 'gain': 0.45}]),
    shot(41.3, s_declares, trans='smash', sfx=[{'t': 41.35, 'type': 'horn', 'gain': 0.35}, {'t': 42.95, 'type': 'cheer', 'gain': 0.5}, {'t': 43.0, 'type': 'applause', 'gain': 0.35}]),
    shot(43.62, s_thursday, trans='cut', sfx=[{'t': 44.8, 'type': 'marker', 'gain': 0.45}, {'t': 44.85, 'type': 'pop', 'gain': 0.3}]),
    shot(45.32, s_feast, trans='whip', sfx=[{'t': 45.34, 'type': 'whoosh', 'gain': 0.3}, {'t': 45.5, 'type': 'cheer', 'gain': 0.4}]),
    shot(46.42, s_onewoman, trans='dissolve', sfx=[{'t': 46.6, 'type': 'airy', 'gain': 0.3}]),
    shot(48.18, s_pen, trans='cut', sfx=[{'t': 48.3, 'type': 'shimmer', 'gain': 0.4}]),
    shot(49.24, s_shares, trans='cut', sfx=[{'t': 49.3, 'type': 'riser', 'gain': 0.4}, {'t': 50.9, 'type': 'braam', 'gain': 0.35}, {'t': 50.0, 'type': 'crowd', 'gain': 0.3}]),
    shot(51.82, s_legend, trans='cut', sfx=[{'t': 52.0, 'type': 'footsteps', 'gain': 0.3}, {'t': 52.6, 'type': 'boing', 'gain': 0.3}]),
    shot(53.32, s_end, trans='dissolve', sfx=[{'t': 53.5, 'type': 'pop', 'gain': 0.3}]),
]
