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
Speed on 4 CPU cores at 720×1280, 10 samples: about 5–7 s a frame, so a 57 s
short takes about 2.5–3 hours. The finisher upsizes to 1080×1920.

## Files

| file | what it does |
|---|---|
| `toon3d.py` | the scene kit: `reset`, materials (`paint` with noise/strata/wood/brush), ink `outline`, `Toon` characters, `Cam`, `sky`, `sun`, `lamp`, `picture`, `prop`, `scatter`, `ground` |
| `paint2d.py` | Pillow paintings: the face atlas (10 expressions × closed/open/blink), outfits, signs, a check, a newspaper, a billboard portrait |
| `sets3d.py` | set pieces: hills, trees, roads, storefronts, gas pumps, a 1930s car, rooms, counters, stools, plates of chicken, calendars, a rocking chair, a briefcase of cash, a desk, a billboard, a pressure cooker, coins, a tumbleweed, a wall clock |
| `render.py` | loads `projects/<name>/story3d.py` and renders each shot in a fresh scene |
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

Rules that keep the look: every shot moves the camera; no overlays (put words on
signs and papers); light sets the mood (evening sun, lamps); one idea per shot,
2–3 s a shot; vary the angle (low, top-down, over the shoulder, macro).
