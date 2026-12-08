# animate/blender — real-3D cartoon shorts

The same idea as the 2.5D STICKMAN CARTOON, rendered as real 3D with Blender
(as a Python module, on the CPU — no GPU or Blender app needed): sphere-headed
stickmen with painted faces and a thick ink outline, painted 3D sets, a real sun
with cast shadows, depth of field, smooth camera moves, whip pans, small 1–2 word
captions and nothing else on screen (all text lives on signs, papers, checks).

Built after the frame-level study of the biggest reference shorts
(`content/research/ricks-clips-study.md`).

```bash
bash setup.sh --blender                                    # once: .venv-blender with bpy 5.3 (~400 MB)
B=.venv-blender/bin/python
$B blender/render.py projects/<name> --preview --still 2,9.5,20   # quick low-res stills to check framing
$B blender/render.py projects/<name>                      # all shots → projects/<name>/build3d/frames/
python3 blender/finish.py projects/<name>                 # cut, captions, grade, sound → out/<slug>.mp4
python3 test/blender3d.test.py                            # (also run by npm test)
```

A render stopped half-way picks up where it left off (finished frames are kept).
The finisher upsizes to 1080×1920.

## Speed: one machine, or 20 at once in the cloud

On one 4-core machine a frame takes about 4–6 s at 720×1280 (6 samples + the
OpenImageDenoise denoiser, Fast GI after 2 bounces, no light tree — measured on a
café interior: 13.0 → 5.7 s a frame with the same picture), so a 57 s short
(~1,760 frames) takes about 2–2.5 hours. Two smaller jobs side by side are no
faster; a GPU or the EEVEE engine is not available in the cloud container
(EEVEE on software OpenGL took 20–30 s for an empty scene).

The fast way is many machines: `render.py --part K/N` renders machine K's share of
N (shots longer than a share are cut into frame ranges, so every machine gets about
the same number of frames), and `.github/workflows/render-3d.yml` cuts the video into
60 pieces and runs them on GitHub Actions, 20 machines at a time — free for a public
repository. GitHub's machines are not equally fast — it depends on the CPU it hands out
(measured on the KFC short, s a frame): Intel Xeon 6975P/6973P 4–8, AMD EPYC 9V45 7–10,
Intel Xeon 8573C 10–14, AMD EPYC 9V74 12–20, AMD EPYC 7763 15–23 — so small pieces matter:
a machine that finishes early takes the next piece. The denoiser runs once a frame (its
guide-pass prefilter is off: the picture is the same, and the two extra passes are slow on
CPUs without Intel's AMX), and the finisher builds the frames on every core. Setting up a machine takes under a
minute. Then the workflow finishes the video, checks its length and looks for black
gaps, and keeps the MP4 with the run for 30 days: Actions tab → Render 3D shorts → the run
→ **Artifacts** → `video--<project>` (a zip with the MP4). A 57 s short takes about 20–25 minutes. Start it by adding the project folder name to
`animate/render-queue.txt` and pushing (or, once the workflow is on `main`, from the
Actions tab → Render 3D shorts → Run workflow).

## Files

| file | what it does |
|---|---|
| `toon3d.py` | the scene kit: `reset`, materials (`paint` with noise/strata/wood/brush), ink `outline`, `Toon` characters, `Cam`, `sky`, `sun`, `lamp`, `picture`, `prop`, `scatter`, `ground` |
| `paint2d.py` | Pillow paintings: the face atlas (10 expressions × closed/open/blink), outfits, signs, a check, a newspaper, a billboard portrait |
| `sets3d.py` | set pieces: hills, trees, roads, storefronts, gas pumps, a 1930s car, rooms, counters, stools, plates of chicken, calendars, a rocking chair, a briefcase of cash, a desk, a billboard, a pressure cooker, coins, a tumbleweed, a wall clock |
| `render.py` | loads `projects/<name>/story3d.py` and renders each shot in a fresh scene (`--part K/N`: one machine's share) |
| `finish.py` | joins shots (cut, whip, dissolve, flash, zoom), captions, grade, mixes the sound with `lib/audio.py` |

## A story3d.py

```python
import math, paint2d, sets3d as K
from render import shot

META = dict(slug='my-short', duration=57.4, voice='voice.mp3', words='words.json',
            music={'kit': 'toon', 'bpm': 116, 'root': 'G', 'scale': 'major', 'gain': 0.3}, samples=10)
HOST = dict(coat=(90, 140, 200), outfit='vest', hair=(70, 50, 38), hairStyle='side')

def s_hook(T, S):                       # T = toon3d, S = the shot (S.t0, S.t1, S.at('word'), S.u(0.5))
    T.sky((105, 160, 230), (250, 222, 180)); T.sun(42, -38)
    T.ground(140, (176, 150, 112), (140, 115, 85), 'noise', 0.35)
    c = T.Toon('host', HOST, at=(0, 0, 0))
    c.pose(S.t0, 'present').expr(S.t0, 'smug').expr(S.at('never'), 'shock').sweat(S.at('never'), 1.0)
    cam = T.Cam(lens=24, fstop=3)        # eye, target (+ lens, roll° for a dutch angle)
    cam.key(S.t0, (0.6, -2.4, 0.6), (0, 0, 1.8)).key(S.t1, (0.3, -1.8, 0.8), (0, 0, 1.9))

SHOTS = [shot(0.0, s_hook), shot(2.1, s_next, trans='whip', sfx=[{'t': 2.4, 'type': 'pop'}])]
```

Characters: `pose` (idle, hips, point, pointup, present, shrug, cheer, think, hold,
holdwide, holdup, carry, fist, facepalm, wave, reach, work, headhold, stop, count),
`stance` (stand, wide, sit, crouch), `walk(t0, t1, path)`, `look(t, yaw, tilt)`,
`lean`, `nod`, `hop`, `expr` (neutral, happy, grin, smug, angry, worried, shock, sad,
determined, grumpy), `colour` (skin, e.g. purple with rage), `sweat`, `steam`, `shades`.
Faces blink by themselves; `finish(t0, t1, talk=S.span())` lip-syncs a speaker.

## 2.5D: the channel's own 2D characters in the 3D sets (`T.Actor`)

The default for The Origin of Things since Dec 7, 2026: the characters keep the
channel's 2D character sheet (`styles/toon/character.mjs` — white heads, ink lines,
stick limbs, hats), drawn frame by frame by `sprites.mjs`, and stand in the lit
Blender sets on a card that always turns to the camera. A second card, seen only
by shadow rays, turns to the sun, so each figure throws its whole silhouette on
the ground. Example: `projects/kentucky-fried-chicken-25d/story3d.py`.

```python
SANDERS = dict(outfit='suit', coat='#f4f4f0', hair='side', hairColor='#eeeae0', glasses='square', mustache='thick')
a = T.Actor('sanders', SANDERS, at=(0, 0.6, 0), h=2.2, res=1.5)   # res: sharper sprites for close-ups
a.pose(S.t0, 'hold').hold(S.t0, 'check').mood(S.t0, 'sad').talk(S.span())
a.pose(S.at('check'), 'shrug').mood(S.at('check'), 'scared').react(S.at('check'), 'pop')
a.walk(S.t0, S.t1, [(0, 3), (0.8, 0.2)])          # the legs scissor; it faces the way it walks on screen
cam.focus(S.u(0.7), (0.9, 1.9, 1.7))              # rack focus from a prop to a face
```

Poses: the 2D sheet's (idle, point, pointUp, pointBack, raise, fist, cheer, shrug,
think, facepalm, fold, hips, present, halt, wave, beg, hold, write, bow, kneel, cower,
march, salute) or a dict `{'armF': [a, b], 'armB': [a, b]}`. Moods: neutral, deadpan,
smug, happy, laugh, angry, furious, determined, surprised, wow, scared, worried, sad,
tired, confused, think. Reactions: jump, pop, shake, nod, tremble, flinch, lean, fist.
Props in the hand: check, recipe, recipeup, pan, leg, gavel, pen, cane, paper, scroll,
sword, mug, bag, torch. `wear(t, glasses='shades')`, `turn(t, -1)`. A billboard or
poster of a character: `paint2d.board_2d(T.portrait(who, 'happy'), 'TEXT')`.

## Rick's Clips camera grammar (every shot moves)

From `content/research/ricks-clips-study.md`: 18–24 cuts a minute (a new shot every
1.5–2.5 s), the camera always moving (push-in, pull-out, crane, arc, drift), low and
wide lenses close to the faces, and these angles, all built into the engine:

```python
cam = T.Cam(lens=24, fstop=3)
cam.key(S.t0, eye, target).key(S.t1, eye2, target2)          # push / pull / crane / arc
cam.key(S.t0, eye, target, roll=-6)                          # dutch angle
cam.key(S.t0, (0.7, -1.9, 0.45), (0, 0.2, 1.65), lens=20)    # worm's-eye; bird's-eye = eye high above
cam.zoom(S.t0, 30).zoom(S.t1, 20)                            # lens zoom out (the camera stays put); in: 24 → 40
cam.vertigo(t0, t1, eye, target, 24, 46)                     # dolly zoom: face stays, the room swells behind
cam.focus(S.u(0.6), (0.9, 1.9, 1.7))                         # rack focus

# over the shoulder: the foreground person seen FROM BEHIND, big and blurred on one side
T.Actor('sanders', SANDERS, at=(-0.8, 0.45, 0), back=True)   # + fstop ~1.1 focused on the face behind
# framed through a doorway or window (a dark foreground frame boxes the subject in)
K.frame_through((-0.57, -2.0, 0), yaw=math.radians(-12), hole=(1.15, 2.2))           # door
K.frame_through((0, -2.0, 1.0), hole=(1.4, 1.1), sill=1.0)                           # window
```

Transitions between shots: `cut`, `whip` (a whip pan with motion blur), `zoom`,
`dissolve` (time jumps), `flash`, `smash`.

**Loop ending:** the last shot ends on the first shot's exact opening picture, so the
short plays on repeat without a visible jump. Share the set and the opening camera
between the first and last shots (`kentucky-fried-chicken-25d`: `hook_set()`,
`LOOP_EYE`, `LOOP_AT`, `LOOP_LENS`) and key the last shot's camera onto them at
`S.t1 - 1 / 30` (the last frame). `finish.py` prints the `loop seam` (0 = the last frame
is the first frame).

## Sets with depth (no flat backgrounds)

A set reads as a real place when it has layers: something close, the set, then
hills, ridges and sky, each fading a little more into the distance.

```python
T.sky(...); T.sun(...)
T.clouds(20, seed=3, color=(255, 214, 196), glow=0.55)   # puffy lit clouds in a ring around the set
T.haze(16, 300, 0.7)                                     # aerial perspective: far things fade to the horizon colour
ground, grassy = T.lot_ground(160, center=(0, 1), r0=9.5, r1=14.5)   # a dirt lot with a ragged edge into grass
T.tufts('tufts', 2600, (-38, 38, -24, 38), keep=grassy)  # grass tufts (one light mesh), dark root → light tip
T.flowers('flowers', 300, (-38, 38, -24, 38), keep=grassy)
K.ridge(230, 30, 70, (90, 128, 100), seed=1)             # far ridgelines; stack 2 at growing radius, each bluer
K.pole_line([(-12.5, -6), (-12.5, 12), (-12.5, 30)])     # telephone poles with sagging wires
K.water_tower((-22, 40, 0), text='CORBIN'); K.barn((24, 30, 0)); K.windmill((20, 15, 0), 0, 60)
K.bush, K.barrel, K.crate, K.bench, K.lamp_post, K.round_sign('GAS'), K.sidewalk
```

Ground textures for `T.paint` / `T.ground`: `'ground'` (big patches + a fine grain
that catches the sun), `'checker'` (floor tiles), `'stripes'` (wallpaper).
Interiors: `K.wainscot` (panelling + chair rail round the walls), `K.shelf` (jars or
books), `K.pendant` (hanging lamp with its light), `K.window` (a painted view —
`paint2d.view('hills' | 'sunset' | 'city')` — that glows a little), `K.framed`,
`K.plant`, `K.desk_lamp`, `K.cash_register`. Example: the `day`, `far`, `meadow`,
`cafe_lot`, `interior` and `office` helpers in `projects/kentucky-fried-chicken-25d/story3d.py`.

## Details, small to big (`sets3d`)

Buildings dress themselves (`K.building(..., walls='siding'|'brick'|'plain', chimney=, smoke=, vane=, signs=, flowers=)`):
lapped wooden siding that gets dirtier toward the ground, shingle roofs, a gutter and
downspout, window bars, curtains and valances, flower boxes, tin signs on the free
stretches of wall (COLD DRINKS, ICE, FRESH EGGS…), a lantern by the door, porch steps,
a brick chimney with smoke, a rooster weather vane.

Life that keeps moving in every shot (keyed once and looped with `T.loop`): `K.hens(spots)`
pecking and looking around, `K.flock(a, b)` — a V of birds crossing the sky,
`K.pole_line(..., birds=7)` — birds sitting on the wires, `K.smoke_puffs`, `K.steam`
(pots, coffee, hot chicken), `K.motes` (dust glinting in the light), a turning weather
vane; clouds drift on their own.

Props: `K.pickup`, `K.mailbox`, `K.hay_bale`, `K.milk_can`, `K.tire`, `K.hydrant`,
`K.trash_can`; diner: `K.back_kitchen` (stove, steaming pots, coffee urn, pie stand,
plates, hanging pans), `K.counter_clutter` (napkins, salt and pepper, ketchup, mustard,
sugar), `K.booth`, `K.jukebox`; office: `K.rug`, `K.filing_cabinet`, `K.coat_rack`,
`K.desk_things` (phone, globe, papers), `K.radiator`, `K.blinds`.

The big picture: `K.forest(area, n)` (a wood in one light mesh, standing on the hills),
`K.fields(area, n)` (patchwork crop fields draped over the hills), `K.town(yaw)` (a town
with a church steeple and grain silos on the horizon), `K.farmhouse`, and
`T.sun_disc(yaw, elev)` — a sun with a soft halo that sinks behind the ridges.
`K.ground_z(x, y)` gives the height of the hills. Paint textures for these:
`'siding'`, `'brick'`, `'shingles'`, `'rows'`.

Rules that keep the look: every shot moves the camera; no overlays (put words on
signs and papers); light sets the mood (evening sun, lamps); one idea per shot,
2–3 s a shot; vary the angle (low, top-down, over the shoulder, macro).
