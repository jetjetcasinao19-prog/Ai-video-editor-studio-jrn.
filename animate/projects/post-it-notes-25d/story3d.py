"""This Glue Was a Failure — 2.5D: the channel's 2D stickmen in real-3D Blender sets, shot with the Rick's Clips
camera grammar (content/research/ricks-clips-study.md): every shot moves; a new picture every ~1.8 s; macro,
worm's-eye, bird's-eye, dutch, over-the-shoulder, framed through a doorway and a shop window, lens zooms and a
dolly zoom on "Then it clicks"; whips and the odd dissolve; all text lives on signs, labels and notes; the last
shot lands on the first frame (loop): "…has a beginning." → "This glue was a failure."

Same voice-over and word timings as ../post-it-notes-vox and ../post-it-notes-toon. Facts (as checked there):
Spencer Silver made the weak, reusable adhesive at 3M in 1968; Art Fry had the bookmark idea in his church choir
in 1974; 3M test-marketed "Press 'n Peel" in 1977 and it flopped; the 1978 "Boise Blitz" gave free samples in
Boise, Idaho; Post-it Notes went on sale across the US in 1980 (3M company history; Smithsonian Magazine).
"""
import math

import paint2d
import scene3d as W
import sets3d as K
from render import shot

META = dict(
    title='This Glue Was a Failure', slug='post-it-notes-25d',
    duration=52.3, voice='../post-it-notes-vox/voice.mp3', words='words.json',
    music={'kit': 'toon', 'bpm': 116, 'root': 'G', 'scale': 'major', 'gain': 0.3,
           'sections': [{'from': 0, 'to': 9.6, 'mood': 'groove'}, {'from': 9.6, 'to': 15.0, 'mood': 'drive'},
                        {'from': 15.0, 'to': 22.4, 'mood': 'groove'}, {'from': 22.4, 'to': 31.3, 'mood': 'drive'},
                        {'from': 31.3, 'to': 34.9, 'mood': 'sad'}, {'from': 34.9, 'to': 49.7, 'mood': 'triumph'},
                        {'from': 49.7, 'to': 52.3, 'mood': 'groove'}]},
    samples=6,
)

# ---- the cast (character.mjs options) ----
SPENCER = dict(outfit='labcoat', shirt='#4caa5a', hair='side', hairColor='#5a3a22', glasses='square', tie='#2e3a5a')
ART = dict(outfit='suit', coat='#3a5a8a', shirt='#f4efe4', tie='#e8c34a', hair='short', hairColor='#3a2a1a', glasses='square')
ART_CHOIR = dict(ART, outfit='robe', coat='#7a1f3a', tie=None)
SELLER = dict(outfit='suit', coat='#c4371f', tie='#ffd43b', hat='fedora', hatColor='#3a2a1a', hair='short', mustache='thin')
BOSS = dict(outfit='suit', coat='#2a3a4a', shirt='#f4efe4', tie='#c4371f', hair='bald', mustache='thick', hairColor='#6a6a6a', glasses='round')


def CHOIR(i=0):
    return dict(outfit='robe', coat='#7a1f3a', hair=['bun', 'bald', 'curly', 'long', 'short'][i % 5],
                hairColor=['#8a5a2a', '#6a6a6a', '#1b1612', '#c9a24a', '#3a2a1a'][i % 5])


def FOLK(i=0):
    return [dict(outfit='dress', coat='#3f8fd8', hair='bun', hairColor='#7a3a1a'),
            dict(outfit='suit', coat='#5a3a2a', hat='fedora', mustache='thin'),
            dict(outfit='tee', coat='#e86a4a', hair='curly', hairColor='#1b1612'),
            dict(outfit='dress', coat='#4caa5a', hair='long', hairColor='#c9a24a'),
            dict(outfit='vest', coat='#8a6a3a', shirt='#f4efe4', hair='short', hairColor='#3a2a1a', glasses='round')][i % 5]


YEL = (255, 228, 92)


# ---- props of this story ----
def hymnal(T, loc, yaw=0.0, open_=True, parent=None, slips=2):
    """A red hymn book, open, with paper bookmarks sticking out of the top."""
    root = T._link(T.bpy.data.objects.new('hymnal', None), parent)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    for sx in ((-1, 1) if open_ else (0,)):
        a = sx * math.radians(12)
        T.prop('hcover', T._box((0.15, 0.22, 0.012), off=(sx * 0.075, 0, 0.006)), (122, 31, 42), parent=root, rot=(0, a, 0), ol=0.003)
        T.prop('hpages', T._box((0.14, 0.21, 0.016), off=(sx * 0.072, 0, 0.018)), (244, 239, 228), parent=root, rot=(0, a, 0), ol=0.002, tex='stripes', color2=(220, 214, 200), scale=60)
    for i in range(slips):
        T.prop('hslip', T._box((0.03, 0.002, 0.09)), (244, 239, 228), loc=(-0.04 + i * 0.06, 0.06, 0.06), parent=root, ol=0.002)
    return root


def peel(T, S, x, y, z, t_up, t_down, size=0.12, col=YEL):
    """One sticky note on a bench whose bottom edge lifts off (t_up) and sticks back down (t_down)."""
    hinge = T._link(T.bpy.data.objects.new('hinge', None))
    hinge.location = (x, y + size / 2, z + 0.001)
    W.notes([(0, -size / 2, 0)], size, 'XY', 'peelnote', seed=2, parent=hinge, curl=0.0)
    T.key(hinge, 'rotation_euler', S.t0, (0, 0, 0))
    T.key(hinge, 'rotation_euler', t_up, (0, 0, 0))
    T.key(hinge, 'rotation_euler', t_up + 0.35, (math.radians(-75), 0, 0))
    T.key(hinge, 'rotation_euler', t_down, (math.radians(-75), 0, 0))
    T.key(hinge, 'rotation_euler', t_down + 0.18, (0, 0, 0))
    return hinge


def stamp(T, text, loc, w=0.32, rot_z=-12.0, t=None, name='stamp'):
    """A red rubber-stamp paper lying flat (drops in at t)."""
    ob = T.picture(name, paint2d.sign(text, 700, 260, bg=(250, 245, 230), fg=(196, 36, 30), border=(196, 36, 30)), w, w * 0.37,
                   loc=loc, rot=(math.radians(-90), 0, math.radians(rot_z)))
    if t is not None:
        T.key(ob, 'location', t - 0.01, (loc[0], loc[1], loc[2] + 0.35), 'CONSTANT')
        T.key(ob, 'location', t, (loc[0], loc[1], loc[2] + 0.35))
        T.key(ob, 'location', t + 0.12, loc)
    return ob


def pad_shelf(T, loc, w=2.4, levels=(0.4, 0.8, 1.2, 1.6), yaw=0.0, seed=1, label='POST-IT NOTES'):
    """A store shelf unit full of sticky-note pads facing out (front faces -Y before yaw)."""
    root = T._link(T.bpy.data.objects.new('padshelf', None))
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    T.prop('psback', T._box((w, 0.05, levels[-1] + 0.5), off=(0, 0.3, (levels[-1] + 0.5) / 2)), (236, 236, 232), parent=root, ol=0.008)
    spots = []
    for z in levels:
        T.prop('psboard', T._box((w, 0.4, 0.03), off=(0, 0.1, z)), (226, 226, 222), parent=root, ol=0.006)
        T.prop('psstack', T._box((w - 0.1, 0.25, 0.09), off=(0, 0.14, z + 0.06)), YEL, parent=root, ol=0.0, tex='stripes', color2=(232, 200, 64), scale=30)
        x = -w / 2 + 0.1
        while x < w / 2 - 0.08:
            spots.append((x, -0.02, z + 0.06))
            x += 0.095
    W.notes(spots, 0.085, 'XZ', 'shelfpads', seed, parent=root, curl=0.0)
    if label:
        T.picture('pslabel', paint2d.sign(label, 1200, 220, bg=(255, 212, 59), fg=(30, 30, 40), border=(30, 30, 40)), w * 0.6, w * 0.11,
                  loc=(0, 0.26, levels[-1] + 0.35), parent=root)
    return root


# ---- the loop: the first frame and the last ----
LOOP_EYE, LOOP_AT, LOOP_LENS = (0.7, 6.28, 1.72), (-0.15, 6.86, 1.68), 40


def note_office(T, S):
    """A 1980s office corner whose back wall is a board covered in sticky notes."""
    W.office(T, calendar=None, seed=4)
    W.note_wall(T, -0.95, 1.65, 0.95, 2.45, 6.86, seed=3)
    W.monitor((0, 1.95, 1.05), seed=5, yaw=0.0)


# ---- shots ----
def s_hook(T, S):
    """This glue was… — macro: the camera glides along a wall of sticky notes."""
    note_office(T, S)
    cam = T.Cam(lens=LOOP_LENS, fstop=1.4)
    cam.key(S.t0, LOOP_EYE, LOOP_AT).key(S.t1, (0.35, 6.32, 1.66), (-0.55, 6.86, 1.62))


def s_fail(T, S):
    """…a failure — bird's-eye macro on the lab bench: the glue bottle; a FAILED slip slaps down; the lens creeps in."""
    W.lab(T, seed=2)
    W.glue_bottle((0.1, 2.9, 0.95), s=1.4, label='ADHESIVE')
    stamp(T, 'FAILED', (-0.12, 2.78, 0.952), t=S.at('failure') + 0.05)
    K.motes((-0.6, 0.6, 2.4, 3.4, 0.95, 1.6), n=20, seed=3)
    cam = T.Cam(lens=30, fstop=2.0)
    cam.key(S.t0, (0.25, 2.25, 1.75), (0.0, 2.85, 0.98), roll=-8).key(S.t1, (0.2, 2.4, 1.62), (0.0, 2.85, 0.98), roll=4)
    cam.zoom(S.t0, 30).zoom(S.t1, 44)


def s_desks(T, S):
    """Now it's on desks — a drone sinks over today's open-plan office: notes on every screen."""
    W.open_office(T, seed=3)
    for i, (x, y) in enumerate(((-3.0, 0.8), (1.5, 3.4))):
        a = T.Actor(f'worker{i}', FOLK(i + 2), at=(x, y, 0), face=1 if i else -1)
        a.pose(S.t0, 'hold').hold(S.t0, 'pad').mood(S.t0, 'happy')
    cam = T.Cam(lens=18, fstop=8, dof=False)
    cam.key(S.t0, (6.2, -3.2, 3.0), (0, 4.5, 0.4)).key(S.t1, (4.8, -2.6, 2.2), (-0.5, 4.2, 0.8))


def s_everywhere(T, S):
    """…everywhere — macro dolly across one screen's frame of notes, the rows of desks soft behind."""
    W.open_office(T, seed=3)
    cam = T.Cam(lens=50, fstop=1.6)
    cam.key(S.t0, (-0.5, 3.2, 1.25), (-1.5, 4.1, 1.2)).key(S.t1, (-1.2, 3.25, 1.2), (-1.5, 4.1, 1.18))
    cam.focus(S.t0, (-1.8, 4.07, 1.2))


def s_lab(T, S):
    """A 3M scientist — the 1968 lab, wide: Spencer at the bench; the camera dollies in past the glassware."""
    W.lab(T, seed=2, year='1968')
    s = T.Actor('spencer', SPENCER, at=(0.3, 3.75, 0), face=-1)
    s.pose(S.t0, 'hold').hold(S.t0, 'flask').mood(S.t0, 'happy').look(S.t0, -0.2)
    s.react(S.at('scientist'), 'nod')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (-1.8, -1.4, 1.5), (0.2, 3.6, 1.3)).key(S.t1, (-1.1, 0.3, 1.45), (0.25, 3.6, 1.35))


def s_spencer(T, S):
    """Spencer Silver — framed through the lab doorway: the door sign reads his name; he turns to us."""
    W.lab(T, seed=2, door='S. SILVER')
    K.frame_through((0.4, 0.6, 0), w=4.2, h=3.0, hole=(1.2, 2.15), color=(120, 140, 150), wall=(222, 232, 226))
    T.picture('namesign', paint2d.sign('SPENCER SILVER', 1000, 240, bg=(30, 40, 60), fg=(240, 230, 200), border=(200, 190, 160)), 0.9, 0.22,
              loc=(0.4, 0.52, 2.35))
    s = T.Actor('spencer', SPENCER, at=(0.5, 3.75, 0), face=1)
    s.pose(S.t0, 'hold').hold(S.t0, 'flask').mood(S.t0, 'neutral')
    s.turn(S.at('Silver') - 0.2, -1).pose(S.at('Silver'), 'present').mood(S.at('Silver'), 'smug')
    cam = T.Cam(lens=30, fstop=2.8)
    cam.key(S.t0, (0.2, -2.2, 1.55), (0.45, 3.0, 1.55)).key(S.t1, (0.35, -1.0, 1.5), (0.5, 3.0, 1.6))


def s_strong(T, S):
    """…tries to make a super strong glue — worm's-eye: Spencer raises a flask like a trophy; the lens punches in."""
    W.lab(T, seed=2)
    s = T.Actor('spencer', SPENCER, at=(0.3, 3.75, 0), face=-1)
    s.pose(S.t0, 'raise').hold(S.t0, 'flask').mood(S.t0, 'determined')
    s.pose(S.at('strong'), 'fist').react(S.at('strong'), 'jump')
    T.picture('superjar', paint2d.sign('SUPER STRONG', 700, 300, bg=(255, 212, 59), fg=(196, 39, 31), border=(196, 39, 31)), 0.3, 0.13,
              loc=(-0.6, 2.62, 1.12))
    W.beaker((-0.6, 2.75, 0.95), r=0.09, h=0.24, liquid=(255, 200, 60), fill=0.6)
    cam = T.Cam(lens=20, fstop=3.2)
    cam.key(S.t0, (1.3, 1.2, 0.45), (0.2, 3.6, 1.7)).key(S.t1, (1.1, 1.5, 0.5), (0.25, 3.6, 1.75))
    cam.zoom(S.t0, 20).zoom(S.at('strong') - 0.1, 22).zoom(S.at('strong') + 0.15, 32)


def s_opposite(T, S):
    """He makes the opposite — dutch angle: he presses a paper to the board; it slides straight off. He shrugs."""
    W.lab(T, seed=2)
    s = T.Actor('spencer', SPENCER, at=(-0.2, 3.7, 0), face=1)
    s.pose(S.t0, 'present').mood(S.t0, 'smug')
    s.pose(S.at('opposite'), 'shrug').mood(S.at('opposite'), 'confused').react(S.at('opposite') + 0.1, 'flinch')
    T.prop('board', T._box((1.0, 0.03, 0.7)), (240, 238, 228), loc=(0.75, 3.55, 1.45), ol=0.006)
    paper = T.prop('paper', T._box((0.3, 0.004, 0.4)), (250, 248, 240), loc=(0.75, 3.52, 1.5), ol=0.003)
    t = S.at('opposite')
    T.key(paper, 'location', S.t0, (0.75, 3.52, 1.5))
    T.key(paper, 'location', t, (0.75, 3.52, 1.48))
    T.key(paper, 'location', t + 0.45, (0.8, 3.3, 0.97))
    T.key(paper, 'rotation_euler', t, (0, 0, 0))
    T.key(paper, 'rotation_euler', t + 0.45, (math.radians(-80), 0.3, 0.2))
    cam = T.Cam(lens=28, fstop=2.8)
    cam.key(S.t0, (1.9, 1.0, 1.45), (0.3, 3.6, 1.35), roll=14).key(S.t1, (1.6, 1.4, 1.4), (0.3, 3.6, 1.3), roll=18)


def s_weak(T, S):
    """A glue so weak — over his shoulder: one yellow note on the black bench; focus pulls from him to it."""
    W.lab(T, seed=2)
    eye, at = (-0.55, 1.2, 1.8), (0.25, 2.95, 0.98)
    back = W.ots(T, 'spencerback', SPENCER, eye, at, side=-1)
    W.notes([(0.25, 2.95, 0.952)], 0.12, 'XY', 'onenote', seed=4, curl=0.1)
    W.glue_bottle((0.6, 3.1, 0.95), s=1.0, label='ADHESIVE')
    cam = T.Cam(lens=40, fstop=1.4)
    cam.key(S.t0, eye, at).key(S.t1, (-0.45, 1.4, 1.75), at)
    cam.focus(S.t0, tuple(back.root.location)[:2] + (1.9,)).focus(S.t0 + 0.45, (0.25, 2.95, 0.96))


def s_peel(T, S):
    """…it peels off and sticks again — macro on the bench: the note's edge lifts up, hangs, snaps back down."""
    W.lab(T, seed=2)
    peel(T, S, 0.0, 2.95, 0.952, S.at('peels') - 0.05, S.at('sticks') - 0.1)
    W.notes([(0.18, 3.08, 0.952), (-0.2, 3.15, 0.952)], 0.12, 'XY', 'morenotes', seed=6, curl=0.15)
    W.glue_bottle((0.35, 3.25, 0.95), s=1.0, label='ADHESIVE')
    cam = T.Cam(lens=50, fstop=2.0)
    cam.key(S.t0, (0.35, 2.45, 1.18), (0.0, 2.98, 0.98)).key(S.t1, (0.2, 2.5, 1.12), (0.0, 2.98, 0.98))


def choir(T, S, art_at=(0.0, 7.0, 0.25), n=4, mood='happy'):
    """Art in the middle of the choir on the risers; everyone singing."""
    art = T.Actor('art', ART_CHOIR, at=art_at, face=-1)
    art.pose(S.t0, 'hold').hold(S.t0, 'hymn').mood(S.t0, mood).talk([(S.t0, S.t1)])
    others = []
    for i, (x, y, z) in enumerate(((-1.4, 6.4, 0.0), (1.3, 6.4, 0.0), (-0.75, 7.6, 0.5), (0.85, 7.6, 0.5), (-2.0, 7.0, 0.25), (2.0, 7.0, 0.25))[:n]):
        a = T.Actor(f'choir{i}', CHOIR(i), at=(x, y, z), face=-1 if i % 2 else 1)
        a.pose(S.t0, 'hold').hold(S.t0, 'hymn').mood(S.t0, 'happy').talk([(S.t0, S.t1)])
        others.append(a)
    return art, others


def s_church(T, S):
    """Years later, his co-worker — a crane glides down the church nave to the choir; the hymn board reads 19 74."""
    W.church(T, seed=3)
    choir(T, S, n=6)
    cam = T.Cam(lens=22, fstop=6)
    cam.key(S.t0, (-3.2, -2.5, 3.9), (-2.0, 5.5, 1.6)).key(S.t1, (-2.6, 0.6, 2.4), (-0.4, 6.8, 1.6))


def s_art(T, S):
    """Art Fry is singing — rack focus: the hymn board in the foreground, then Art singing behind it."""
    W.church(T, seed=3)
    choir(T, S, n=2)
    W.hymn_board((-1.3, 4.6, 1.75), ('ART', 'FRY'), yaw=math.radians(-20))
    cam = T.Cam(lens=45, fstop=1.8)
    cam.key(S.t0, (-1.9, 3.0, 1.85), (-0.2, 6.9, 1.6)).key(S.t1, (-1.6, 3.3, 1.8), (0.0, 6.9, 1.6))
    cam.focus(S.t0, (-1.3, 4.6, 1.75)).focus(S.at('Fry') - 0.1, (0.0, 7.0, 1.6))


def s_choir(T, S):
    """…in his church choir — low dolly between the pews toward the whole choir under the windows."""
    W.church(T, seed=3)
    choir(T, S, n=6, mood='laugh')
    cam = T.Cam(lens=20, fstop=4)
    cam.key(S.t0, (0.3, -1.2, 0.75), (0, 6.8, 2.0)).key(S.t1, (0.2, 1.4, 0.85), (0, 6.8, 2.1))


def s_bookmarks(T, S):
    """His bookmarks keep falling out — macro: the open hymn book; paper slips tumble out of it."""
    W.church(T, seed=3)
    T.prop('lectern', T._box((0.5, 0.4, 1.1), off=(0, 0, 0.55)), (110, 66, 40), loc=(0.0, 5.6, 0), ol=0.008, tex='wood')
    T.prop('lectop', T._box((0.6, 0.45, 0.04)), (120, 72, 44), loc=(0.0, 5.55, 1.12), rot=(math.radians(18), 0, 0), ol=0.006, tex='wood')
    hymnal(T, (0.0, 5.55, 1.15), slips=0).rotation_euler = (math.radians(18), 0, 0)
    W.falling(T, S.at('falling') - 0.1, S.t1 + 0.3, (-0.12, 0.12, 5.45, 5.6), n=7, size=(0.03, 0.1), z0=1.2, z1=0.0, seed=5)
    cam = T.Cam(lens=40, fstop=2.0)
    cam.key(S.t0, (0.45, 4.85, 1.45), (0.0, 5.55, 1.1)).key(S.t1, (0.35, 4.95, 1.25), (0.0, 5.55, 0.9))


def s_hymnbook(T, S):
    """…of his hymn book — bird's-eye on Art: slips all over the floor; he flinches, then pleads."""
    W.church(T, seed=3)
    art = T.Actor('art', ART_CHOIR, at=(0, 5.6, 0), face=-1)
    art.pose(S.t0, 'beg').hold(S.t0, 'hymn').mood(S.t0, 'furious').react(S.at('hymn'), 'shake')
    W.falling(T, S.t0, S.t1, (-0.6, 0.6, 5.0, 6.0), n=10, size=(0.03, 0.1), z0=1.4, z1=0.005, seed=6)
    for i in range(6):
        T.prop('floorslip', T._box((0.03, 0.1, 0.002)), (244, 239, 228), loc=(-0.6 + i * 0.22, 5.1 + (i % 3) * 0.25, 0.002), rot=(0, 0, i * 0.7), ol=0.002)
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (0.6, 4.4, 3.4), (0, 5.6, 0.6), roll=12).key(S.t1, (0.4, 4.6, 3.1), (0, 5.6, 0.6), roll=-6)


def s_clicks(T, S):
    """Then it clicks — dolly zoom on Art; a bare bulb snaps on above him."""
    W.church(T, seed=3, evening=True)
    art = T.Actor('art', ART_CHOIR, at=(0, 5.6, 0), face=-1)
    t = S.at('clicks')
    art.pose(S.t0, 'hold').hold(S.t0, 'hymn').mood(S.t0, 'think')
    art.pose(t, 'pointUp').mood(t, 'wow').react(t, 'jump')
    W.idea_bulb(T, t, (0.15, 5.55, 3.45), energy=80)
    cam = T.Cam(lens=24, fstop=2.0)
    cam.key(S.t0, (0.2, 2.6, 1.7), (0, 5.6, 1.75), lens=24)
    cam.vertigo(S.t0 + 0.15, t + 0.1, (0.2, 2.6, 1.7), (0, 5.6, 1.75), 24, 50)


def s_whatif(T, S):
    """What if the bookmark could… — over Art's shoulder at his desk at night: the hymn book under a lamp."""
    W.home(T, evening=True, lamp_on=True, seed=6)
    K.desk((0, 4.4, 0), w=2.0)
    K.desk_lamp((0.7, 4.6, 1.05))
    hymnal(T, (0.0, 4.3, 1.06), yaw=0.1)
    W.pad((-0.45, 4.25, 1.06), YEL, name='artpad')
    eye, at = (-0.55, 2.3, 1.85), (0.0, 4.3, 1.1)
    back = W.ots(T, 'artback', ART, eye, at, side=-1)
    cam = T.Cam(lens=35, fstop=1.6)
    cam.key(S.t0, eye, at).key(S.t1, (-0.45, 2.55, 1.8), at)
    cam.focus(S.t0, tuple(back.root.location)[:2] + (1.9,)).focus(S.t0 + 0.5, (0.0, 4.3, 1.08))


def s_stick(T, S):
    """…stick? — macro: a yellow note stuck to the hymn page, peeking out like a tab."""
    W.home(T, evening=True, lamp_on=True, seed=6)
    K.desk((0, 4.4, 0), w=2.0)
    K.desk_lamp((0.7, 4.6, 1.05))
    hymnal(T, (0.0, 4.3, 1.06), yaw=0.1, slips=0)
    tab = W.notes([(0.02, 4.42, 1.105)], 0.08, 'XY', 'tab', seed=1, curl=0.3)
    t = S.at('stick')
    T.key(tab, 'location', S.t0, (0, 0, 0.25), 'CONSTANT')
    T.key(tab, 'location', t - 0.12, (0, 0, 0.25))
    T.key(tab, 'location', t + 0.05, (0, 0, 0))
    cam = T.Cam(lens=50, fstop=1.8)
    cam.key(S.t0, (0.3, 3.8, 1.42), (0.0, 4.35, 1.1)).key(S.t1, (0.2, 3.9, 1.36), (0.0, 4.35, 1.1))


def s_tests(T, S):
    """3M tests the sticky pads — the boardroom: cartons of PRESS 'N PEEL; the boss holds one up; crane down."""
    W.office(T, calendar=('MARCH', '1977'), seed=5, sign='3M')
    for i, x in enumerate((-0.9, -0.3, 0.3)):
        W.carton((x, 1.75, 1.05), (0.45, 0.35, 0.3), label="PRESS 'N PEEL" if i == 1 else None, tape=False)
    for i, x in enumerate((0.75, 1.0)):
        W.pad((x, 1.5, 1.05), W.NOTE_COLORS[i * 3], name=f'tpad{i}')
    b = T.Actor('boss', BOSS, at=(0.4, 2.6, 0), face=-1)
    b.pose(S.t0, 'hold').hold(S.t0, 'pad').mood(S.t0, 'smug').react(S.at('pads'), 'nod')
    a = T.Actor('art', ART, at=(-1.5, 2.3, 0), face=1)
    a.pose(S.t0, 'present').mood(S.t0, 'happy')
    cam = T.Cam(lens=24, fstop=4)
    cam.key(S.t0, (1.8, -1.2, 3.0), (0, 2.2, 1.2)).key(S.t1, (1.4, -0.6, 1.8), (0, 2.2, 1.3))


def s_press(T, S):
    """…as Press 'n Peel — through the shop window: a table of pads under the PRESS 'N PEEL sign; push in."""
    W.shop(T, seed=4, sign="PRESS 'N PEEL", window_view='city')
    W.display_table((0.0, 2.8, 0), w=1.8)
    for i in range(10):
        W.pad((-0.75 + (i % 5) * 0.37, 2.65 + (i // 5) * 0.3, 0.88), W.NOTE_COLORS[i % 7], yaw=(i % 3 - 1) * 0.2, name=f'spad{i}')
    sl = T.Actor('seller', SELLER, at=(0.9, 3.6, 0), face=-1)
    sl.pose(S.t0, 'present').mood(S.t0, 'happy')
    front = W.shared('shopfront', (150, 50, 44), rough=0.7, tex='siding', color2=(120, 40, 36), scale=10)
    K.frame_through((0, -0.6, 0.9), w=6.0, h=3.4, hole=(2.4, 1.6), sill=0.9, color=(240, 232, 210), wall=front)
    T.picture('fascia', paint2d.sign("PRESS 'N PEEL  NEW FROM 3M", 1600, 240, bg=(255, 212, 59), fg=(30, 30, 40), border=(30, 30, 40)),
              2.8, 0.42, loc=(0, -0.69, 2.85))
    K.sidewalk(-4, 4, -5.5, -0.65)
    cam = T.Cam(lens=28, fstop=3.2)
    cam.key(S.t0, (0.1, -3.4, 1.6), (0, 3.0, 1.3)).key(S.t1, (0.05, -2.2, 1.55), (0, 3.0, 1.35))


def s_flops(T, S):
    """It flops — the same shop at dusk: nobody comes; the seller slumps; the lens drifts out."""
    W.shop(T, seed=4, sign="PRESS 'N PEEL", window_view='sunset', lamp=False)
    W.display_table((0.0, 2.8, 0), w=1.8)
    for i in range(10):
        W.pad((-0.75 + (i % 5) * 0.37, 2.65 + (i // 5) * 0.3, 0.88), W.NOTE_COLORS[i % 7], yaw=(i % 3 - 1) * 0.2, name=f'spad{i}')
    sl = T.Actor('seller', SELLER, at=(0.9, 3.6, 0), face=-1)
    sl.pose(S.t0, 'facepalm').mood(S.t0, 'sad').react(S.at('flops'), 'flinch')
    K.motes((-1.5, 1.5, 2.0, 4.0, 0.8, 2.4), n=40, seed=5)
    cam = T.Cam(lens=40, fstop=2.4)
    cam.key(S.t0, (-0.9, 0.6, 1.4), (0.4, 3.2, 1.2)).key(S.t1, (-1.2, 0.2, 1.45), (0.4, 3.2, 1.2))
    cam.zoom(S.t0, 40).zoom(S.t1, 26)


def s_quit(T, S):
    """But 3M doesn't quit — worm's-eye arc round Spencer and Art, arms folded, in the lab."""
    W.lab(T, seed=2)
    s = T.Actor('spencer', SPENCER, at=(-0.5, 1.9, 0), face=1)
    a = T.Actor('art', ART, at=(0.5, 1.9, 0), face=-1)
    for x in (s, a):
        x.pose(S.t0, 'fold').mood(S.t0, 'determined').react(S.at('quit'), 'nod')
    cam = T.Cam(lens=18, fstop=4)
    cam.key(S.t0, (-1.5, -0.1, 0.4), (0, 1.9, 1.75)).key(S.t1, (1.4, -0.1, 0.45), (0, 1.9, 1.8))


def s_boise(T, S):
    """In 1978, they flood Boise, Idaho — a drone over main street; the banner reads BOISE 1978; notes rain down."""
    W.day(T, seed=8)
    W.street(T, seed=8, length=70, sign_at=('BOISE, IDAHO', (3.6, -1.5)))
    T.picture('banner', paint2d.sign('BOISE  1978', 1600, 260, bg=(42, 106, 74), fg=(255, 245, 225), border=(255, 245, 225)), 6.0, 0.98,
              loc=(0, 20, 5.6))
    W.falling(T, S.at('flood') - 0.3, S.t1 + 0.5, (-5, 5, 4, 20), n=60, size=(0.25, 0.25), z0=9.0, z1=0.02, seed=7,
              colors=W.NOTE_COLORS, name='skynote', spin=3.0)
    for i, (x, y) in enumerate(((-5.4, 6.0), (5.2, 9.0), (-5.6, 12.0))):
        a = T.Actor(f'town{i}', FOLK(i), at=(x, y, 0), face=1 if x < 0 else -1)
        a.pose(S.t0, 'idle').mood(S.t0, 'surprised').pose(S.at('Boise'), 'cheer').mood(S.at('Boise'), 'wow')
    cam = T.Cam(lens=24, fstop=11, dof=False)
    cam.key(S.t0, (0, -6, 14), (0, 18, 1)).key(S.t1, (0, -2, 6.5), (0, 16, 2.4))


def s_samples(T, S):
    """…with free samples — over a townswoman's shoulder: a 3M man hands pads out of a van marked FREE SAMPLES."""
    W.day(T, seed=8)
    W.street(T, seed=8, length=70)
    W.box_truck((-1.6, 8.0, 0), yaw=math.pi / 2, color=(240, 236, 226), cab=(42, 106, 74), text='FREE SAMPLES', open_back=True)
    W.carton_stack((-1.0, 5.0, 0), 2, 1, 2, seed=3, labels=('POST-IT',))
    m = T.Actor('rep', ART, at=(-0.4, 5.6, 0), face=-1)
    m.pose(S.t0, 'hold').hold(S.t0, 'pad').mood(S.t0, 'happy').react(S.at('free'), 'nod')
    W.ots(T, 'womanback', FOLK(3), (0.9, 2.5, 1.8), (-0.3, 5.7, 1.5), side=1, dist=1.6, off=0.66, h=2.0)
    for i, (x, y) in enumerate(((1.6, 6.2), (2.4, 7.0))):
        a = T.Actor(f'queue{i}', FOLK(i), at=(x, y, 0), face=-1)
        a.pose(S.t0, 'beg').mood(S.t0, 'wow')
    cam = T.Cam(lens=32, fstop=2.0)
    cam.key(S.t0, (0.9, 2.5, 1.8), (-0.3, 5.7, 1.5)).key(S.t1, (1.05, 2.4, 1.78), (-0.3, 5.7, 1.55))


def s_love(T, S):
    """People love them — a 1978 office: notes on the phone, the lamp, the boss's forehead; an arc round the joy."""
    W.office(T, calendar=('JUNE', '1978'), seed=7)
    W.note_wall(T, 1.3, 3.0, 1.2, 2.2, 6.86, seed=9, fill=0.6)
    for i, (x, y) in enumerate(((-0.9, 2.4), (0.0, 2.7), (0.9, 2.4))):
        a = T.Actor(f'fan{i}', (BOSS, FOLK(0), FOLK(4))[i], at=(x, y, 0), face=-1 if x > 0 else 1)
        a.pose(S.t0, ('cheer', 'hold', 'cheer')[i]).hold(S.t0, 'pad').mood(S.t0, 'laugh').react(S.at('love') + i * 0.12, 'jump')
    W.notes([(-0.6, 1.5, 1.07), (0.2, 1.7, 1.07), (0.5, 1.45, 1.07), (-0.2, 1.3, 1.07)], 0.08, 'XY', 'desknotes', seed=3)
    cam = T.Cam(lens=22, fstop=3.2)
    cam.key(S.t0, (-2.4, -0.4, 1.4), (0, 2.5, 1.3)).key(S.t1, (2.4, -0.3, 1.5), (0, 2.5, 1.3))


def s_stores(T, S):
    """Two years later, they hit stores across America — a dolly down a store aisle stacked with pads; 1980."""
    T.sky((140, 185, 235), (240, 235, 225), 0.8)
    T.sun(40, -120, 3.0, (255, 245, 230))
    K.room(10, 24, 3.6, wall=(236, 238, 240), floor=(200, 202, 204), floor_tex='wood', at=(0, -4, 0))
    W.restyle_room((240, 240, 236), stripe=(228, 228, 222), scale=6, floor=((214, 216, 218), (190, 194, 198)), floor_tex='checker', tiles=1.0)
    T.lamp((0, 4, 3.5), 500, (250, 250, 255), 6.0, kind='AREA')
    T.lamp((0, 12, 3.5), 500, (250, 250, 255), 6.0, kind='AREA')
    for k in range(4):
        pad_shelf(T, (-1.6, 1.4 + k * 2.6, 0), w=2.5, yaw=math.radians(-90), seed=k + 1, label='POST-IT NOTES' if k % 2 == 0 else None)
        pad_shelf(T, (1.6, 1.4 + k * 2.6, 0), w=2.5, yaw=math.radians(90), seed=k + 5, label=None if k % 2 == 0 else 'POST-IT NOTES')
    T.picture('sign1980', paint2d.sign('NEW!  POST-IT NOTES  1980', 1600, 300, bg=(196, 55, 31), fg=(255, 245, 225), border=(255, 245, 225)), 2.6, 0.5,
              loc=(0, 11.8, 2.9))
    sh = T.Actor('shopper', FOLK(2), at=(0.4, 6.5, 0), face=1)
    sh.pose(S.t0, 'hold').hold(S.t0, 'pad').mood(S.t0, 'happy').react(S.at('America'), 'jump')
    cam = T.Cam(lens=22, fstop=3.2)
    cam.key(S.t0, (0.0, -2.6, 1.3), (0, 10, 1.3)).key(S.t1, (0.0, 2.6, 1.15), (0, 10, 1.4))


def s_postit(T, S):
    """…as Post-it Notes — macro hero: a pad turns on a white sweep, its top note reads POST-IT."""
    T.sky((250, 240, 225), (255, 250, 240), 0.9)
    T.prop('sweep', T._box((6, 6, 0.02)), (250, 236, 200), loc=(0, 0, -0.01), ol=0.0)
    T.prop('sweepback', T._box((6, 0.02, 4)), (250, 228, 180), loc=(0, 2.0, 2.0), ol=0.0)
    T.lamp((-0.6, -0.8, 1.2), 60, (255, 240, 220), 1.2, kind='AREA').rotation_euler = (math.radians(55), 0, math.radians(-30))
    T.lamp((0.8, 0.6, 1.0), 40, (255, 220, 160), 0.6, kind='AREA').rotation_euler = (math.radians(-50), 0, math.radians(140))
    turn = T._link(T.bpy.data.objects.new('turn', None))
    W.pad((0, 0, 0), YEL, n=60, size=0.076, parent=turn, text='Post-it', name='hero')
    W.pad((0.09, 0.06, 0), (255, 158, 196), n=50, size=0.076, parent=turn, yaw=0.3, name='hero2')
    W.pad((-0.085, 0.07, 0), (143, 211, 255), n=45, size=0.076, parent=turn, yaw=-0.25, name='hero3')
    T.key(turn, 'rotation_euler', S.t0, (0, 0, math.radians(-25)), 'LINEAR')
    T.key(turn, 'rotation_euler', S.t1, (0, 0, math.radians(20)), 'LINEAR')
    cam = T.Cam(lens=60, fstop=2.8)
    cam.key(S.t0, (0.0, -0.32, 0.2), (0, 0.01, 0.01)).key(S.t1, (0.0, -0.26, 0.16), (0, 0.01, 0.01))


def s_failed(T, S):
    """A failed glue — the empty lab at dusk: the old ADHESIVE bottle on the bench; the lens creeps in."""
    W.lab(T, seed=2, lamp=False)
    W.glue_bottle((0.1, 2.9, 0.95), s=1.4, label='ADHESIVE')
    stamp(T, 'FAILED', (-0.12, 2.78, 0.952))
    K.motes((-0.8, 0.8, 2.3, 3.5, 0.95, 1.8), n=40, seed=8)
    cam = T.Cam(lens=28, fstop=2.0)
    cam.key(S.t0, (-0.9, 1.6, 1.4), (0.05, 2.9, 1.05)).key(S.t1, (-0.7, 1.9, 1.32), (0.05, 2.9, 1.05))
    cam.zoom(S.t0, 28).zoom(S.t1, 46)


def s_icon(T, S):
    """…turned desk icon — today: from one note-framed screen the camera cranes up over the whole office."""
    W.open_office(T, seed=3, sign='EVERY DESK')
    a = T.Actor('worker', FOLK(4), at=(-1.2, 3.3, 0), face=1)
    a.pose(S.t0, 'hold').hold(S.t0, 'pad').mood(S.t0, 'happy').react(S.at('icon'), 'jump')
    cam = T.Cam(lens=35, fstop=2.0)
    cam.key(S.t0, (-1.25, 3.3, 1.2), (-1.5, 4.1, 1.15)).key(S.t1, (-0.5, -1.5, 4.8), (-0.5, 5.0, 0.6))
    cam.zoom(S.t0, 35).zoom(S.t1, 20)


def s_end(T, S):
    """Every legend has a beginning — back in the office corner: push onto the note wall and land on frame 1."""
    note_office(T, S)
    cam = T.Cam(lens=24, fstop=2.8)
    cam.key(S.t0, (2.2, 2.4, 1.5), (0.2, 6.6, 1.65), lens=24)
    cam.key(S.t1 - 1 / 30, LOOP_EYE, LOOP_AT, lens=LOOP_LENS)
    cam.fstop(1.4)


SHOTS = [
    shot(0.0, s_hook, sfx=[{'t': 0.1, 'type': 'paper', 'gain': 0.3}]),
    shot(1.0, s_fail, trans='cut', sfx=[{'t': 1.2, 'type': 'stamp', 'gain': 0.5}, {'t': 1.3, 'type': 'flop', 'gain': 0.3}]),
    shot(2.2, s_desks, trans='whip', sfx=[{'t': 2.3, 'type': 'whoosh', 'gain': 0.3}]),
    shot(3.05, s_everywhere, trans='cut', sfx=[{'t': 3.2, 'type': 'click', 'gain': 0.3}]),
    shot(4.55, s_lab, trans='whip', sfx=[{'t': 4.6, 'type': 'whoosh', 'gain': 0.3}]),
    shot(5.95, s_spencer, trans='cut', sfx=[{'t': 6.3, 'type': 'ding', 'gain': 0.25}]),
    shot(7.15, s_strong, trans='cut', sfx=[{'t': 8.5, 'type': 'hit', 'gain': 0.4}]),
    shot(9.6, s_opposite, trans='smash', sfx=[{'t': 10.25, 'type': 'flop', 'gain': 0.45}, {'t': 10.5, 'type': 'squeak', 'gain': 0.3}]),
    shot(11.05, s_weak, trans='cut'),
    shot(12.25, s_peel, trans='cut', sfx=[{'t': 12.4, 'type': 'tape', 'gain': 0.4}, {'t': 13.25, 'type': 'pop', 'gain': 0.4}]),
    shot(15.0, s_church, trans='dissolve', sfx=[{'t': 15.0, 'type': 'airy', 'gain': 0.3}]),
    shot(16.5, s_art, trans='cut'),
    shot(17.55, s_choir, trans='cut', sfx=[{'t': 18.6, 'type': 'sparkle', 'gain': 0.25}]),
    shot(19.55, s_bookmarks, trans='whip', sfx=[{'t': 20.5 + i * 0.2, 'type': 'paper', 'gain': 0.3} for i in range(3)]),
    shot(21.15, s_hymnbook, trans='cut', sfx=[{'t': 21.5, 'type': 'gasp', 'gain': 0.3}]),
    shot(22.4, s_clicks, trans='cut', sfx=[{'t': 22.55, 'type': 'reverse', 'gain': 0.3}, {'t': 23.0, 'type': 'ding', 'gain': 0.5}]),
    shot(24.1, s_whatif, trans='dissolve', sfx=[{'t': 24.2, 'type': 'tick', 'gain': 0.2}]),
    shot(25.9, s_stick, trans='cut', sfx=[{'t': 26.15, 'type': 'pop', 'gain': 0.45}]),
    shot(27.7, s_tests, trans='whip', sfx=[{'t': 28.2, 'type': 'typewriter', 'gain': 0.2}]),
    shot(29.75, s_press, trans='cut', sfx=[{'t': 30.4, 'type': 'ding', 'gain': 0.3}]),
    shot(31.35, s_flops, trans='cut', sfx=[{'t': 31.5, 'type': 'crickets', 'gain': 0.45}, {'t': 31.6, 'type': 'flop', 'gain': 0.35}]),
    shot(32.75, s_quit, trans='smash', sfx=[{'t': 33.9, 'type': 'hit', 'gain': 0.4}]),
    shot(34.95, s_boise, trans='whip', sfx=[{'t': 35.0, 'type': 'riser', 'gain': 0.3}, {'t': 36.8, 'type': 'cheer', 'gain': 0.3}]),
    shot(37.65, s_samples, trans='cut', sfx=[{'t': 38.0, 'type': 'honk', 'gain': 0.2}, {'t': 38.4, 'type': 'crowd', 'gain': 0.3}]),
    shot(39.4, s_love, trans='whip', sfx=[{'t': 39.8, 'type': 'cheer', 'gain': 0.4}]),
    shot(41.05, s_stores, trans='whip', sfx=[{'t': 42.5, 'type': 'coins', 'gain': 0.3}]),
    shot(44.2, s_postit, trans='cut', sfx=[{'t': 44.45, 'type': 'sparkle', 'gain': 0.4}]),
    shot(45.15, s_failed, trans='dissolve', sfx=[{'t': 45.3, 'type': 'airy', 'gain': 0.25}]),
    shot(47.1, s_icon, trans='cut', sfx=[{'t': 47.2, 'type': 'riser', 'gain': 0.35}, {'t': 48.7, 'type': 'boom', 'gain': 0.35}]),
    shot(49.75, s_end, trans='dissolve'),
]
