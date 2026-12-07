# 2.5D STICKMAN CARTOON — style guide

**Trigger:** "edit this in 2.5D stickman cartoon" (any spacing or capitals: "2.5D stick man
cartoon", "2.5d stickman", "stickman cartoon", "edit this in 2D(STICKMAN)"). `meta.style: 'toon'`.
Channel: The Origin of Things (`meta.brandKit: ''`) unless the owner names MindTrace.

Big-headed 2D stickmen act inside cel-shaded 3D sets, and the camera never stops moving. The
look was worked out from studying the Rick's Clips channel (`content/research/ricks-clips-study.md`):
round white heads, deadpan faces, thin stick limbs, hats that tell you who someone is, bright
painted skies and one or two big outlined words a beat. None of his characters, drawings or art
are copied. What makes this channel's look its own:

- **The host from the logo**: messy dark hair, round glasses, a red jacket. He narrates on camera
  (`talk: true`), opens the video and ends it.
- **A seamless loop**: the last shot *is* the first shot, so a replay runs straight on.
- **Real research B-roll**: the old OTTOMAN VOX maps, charts and clippings appear as pop-up
  pictures (`T.insert`) or on the host's wall TV (`T.screen`).
- **Its own sound**: a bouncy marimba/tuba/whistle score (`music.kit: 'toon'`) and cartoon sound
  effects (boing, slide whistles, honk, squeak, zip, pop).

## Files

| File | What it is |
|---|---|
| `index.mjs` | the style: the OTTOMAN VOX CINEMA engine re-dressed by a **skin** (`OV.createRenderer(project, skin)`) |
| `character.mjs` | the cast: `toon(ctx, x, y, o)`, `HOST`, `WARDROBE` (36 hats, 13 hair styles, 13 outfits), 16 emotions |
| `overlays.mjs` | captions (1–2 words a beat, Luckiest Guy, ink outline, yellow punch words, lower third), round logo badge, progress bar with a running stickman, name cards, the hook look |
| `zoom.mjs` | the camera rhythm: Rick's flight (fast move ~every 2 s, drift, rolling horizon) by default, or the older beat-snap zoom (captions, badge and bar stay still) |
| `transitions.mjs` | glide (moving dissolve, default), whipblur (speed whip), pop, boom (comic starburst), circle (iris), smack (speed lines), spin, scribble |
| `remake.mjs` | the toolkit stories import as `T`: the stock cast, `T.shot`, `T.act`, `T.say`, `T.count`, `T.sign`, `T.screen`, `T.insert`, `T.loop`, hand props |
| `../ottomanvox/world3d.mjs` | the toon render (`render.toon`): flat cel-banded light, saturated colour, thick ink edges, a cartoon sky with puffy clouds |

Template: `animate/projects/bubble-wrap-toon/` (the first short in this style). Copy it.

## The rules (the owner's, Dec 2026)

1. **30–59 s, 80–150 words.** Over 60 s → rewrite the script, make a new voice
   (`node animate/voice.mjs`), re-cut. `node render.mjs <project> --check` reports the length.
2. **The hook is spoken in the first 1–2 s** and the picture cuts 2–3 times inside it
   (`shots` on its words). The hook card (`meta.hook`) is all capitals with one `*accent*` word.
3. **Fast pacing:** a new picture every 1.5–2.5 s: a new shot on the key word (`at: 'word'`),
   a camera move in every shot, a reaction (`react`) or gesture on the punch words.
4. **Rick's Clips camera rhythm is always on** (measured on 19 of his shorts, Dec 2026:
   `content/research/ricks-clips-style-spec.md`; the owner chose it over the beat-snap zoom).
   The camera never parks and is **not** pulsed on words: about every 2 s a fast eased move
   (0.45 s), mostly pushing in and about 1 in 5 pulling back, then a slow drift; the horizon
   rolls ±1.5° and a 1–2 px handheld wobble runs underneath. Tune with `meta.zoomFlight =
   { every, move, levels, drift, roll, rollPeriod, shake }`. `meta.zoomBeat = 'beat'` brings back
   the earlier snap-on-every-caption-beat zoom; `meta.zoomBeat = false` turns both off.
   **Scene changes are camera moves:** `glide` (a 0.3 s moving dissolve, the default) and
   `whipblur` (a speed whip). In Rick mode a story's pop/circle/spin/scribble become glides,
   every third smack a whipblur, and only the first two booms stay (`meta.rick = false` keeps
   the story's own). **Sound:** the score sits ~19 dB under the voice (`music.under`), only every
   third scene change keeps its whoosh and automatic hits are capped at 9 per 10 s. **Ending:**
   the video stops 0.3 s after the last word. Check every render with
   `python3 study/qa_motion.py <video>` (still frames ≤ 4.5 %, longest still ≤ 0.7 s).
5. **A loop ending:** no outro card. The last scene is
   `T.loop({ shots: [shot(…)] }, { start })`, a shot that lands exactly on the opening frame,
   and the last line leads back into the first ("…has a beginning." → "This was supposed to…").

## Writing a story

```js
import * as T from '../../styles/toon/remake.mjs';
const { CAST, act, shot, say } = T;
export const meta = { title, slug, style: 'toon', width: 1080, height: 1920, fps: 30, duration,
  voice: 'voice.mp3', seed, brandKit: '', hook: { text: 'This was meant for your *WALLS*', label: 'BUBBLE WRAP', y: 0.14 },
  punch: ['walls.', 'Nobody', …] };
export const scenes = [
  { start: 0, title: 'Hook', shots: [
    shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.35, -1.6], dist: 4 },
      actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] }),
    { at: 'walls', trans: 'pop', ...shot({ … }) },
  ] },
  …
];
export const music = { kit: 'toon', bpm: 120, root: 'F', scale: 'major', gain: 0.3, sections: [{ from, to, mood }] };
export const sfx = [{ t, type: 'boing', gain: 0.35 }, …];
```

`T.shot(o, extra)` takes the same options as `S.d3.shot` (OTTOMAN VOX STYLE.md → "CINEMA 2"):
`set`, `light`, `actors`, `move`, `cam`, `dof`, `weather`, `look`, `crowds`, `cards`, `hits`,
`flash`, `build: (w, S) => …`. Pass a function `(u, S) => o` when the shot changes over time.
`extra(ctx, u, S)` draws on top (headlines, counters). Inside a shot, `u` and `S.at('word')` count
from the start of **that shot**.

- **Actors:** `act(at, who, { pose, mood, talk, react, gestures, walk, turn, hold, enter })`.
  `who` is a cast entry (`CAST.host`, `CAST.engineer(1)`, `CAST.suit(0)`, `CAST.king()`,
  `CAST.santa` … 34 of them) or your own `{ outfit, coat, shirt, hat, hair, glasses, mustache,
  beard, tie, belt, pattern, cape, skin }`. Use `face: -1` to face left.
  - Moods: neutral, deadpan, smug, happy, laugh, angry, furious, determined, surprised, wow,
    scared, worried, sad, tired, confused, think.
  - Poses: idle, point, pointUp, pointBack, raise, fist, cheer, shrug, think, facepalm, fold,
    hips, present, halt, wave, beg, hold, write, bow, kneel, cower, march, salute.
  - Reacts: jump, pop, shake, nod, tremble, flinch, lean.
- **Sets:** every OTTOMAN VOX set works (room, workshop, street, lab, ward, harbor, city,
  landscape, battlefield, forum, theater, camp, study, maproom, divan). The toon skin defaults
  to a small-town skyline and steamships (`meta.skyline` / `meta.ships`, or per shot
  `skyline: 'ottoman' | 'modern' | 'town' | 'none'`, `ships: 'galley' | 'steamer' | 'none'`).
  `room` takes `table: false`, `wall`, `floor`. Light `day` is the cleanest cartoon light.
- **Type:**
  - `T.say(ctx, S, 'Idea #1: *wallpaper*', { at, y })`: a headline.
  - `T.count(ctx, S, 1957, { from: 1900, at, dur, y })`: a number that counts up.
  - `T.sign(S, key, 'TEXT', { kind: 'plank' | 'board' | 'neon' | 'paper' })`: a sign texture
    for `w.card` / `w.box({ frontTex })`.
- **B-roll:**
  - `T.insert(ctx, S, OLD.scenes | paint, { at })`: a full-frame sunburst with a tilted picture.
  - `T.screen(ctx, S, src, { pose, mood })`: the host next to a big wall TV.
  - Old OTTOMAN VOX storyboards are drawn live, at the same moment of the old short.
- **Props:**
  - `T.props.paper | scroll | sword | spear | flag(col) | mug | bag | torch | sheet(col)` for
    `hold`.
  - Ottoman kit painters still work through `S.k` (`S.k.bubbleSheet`, `S.k.ibm1401` …).

## Framing (portrait is narrow and the heads are big)

- A head is ~0.68 m across. Two people stand ~0.9 m apart (marks `[±0.45, 0, z]`).
- **Two-shot:** `cam: { target: [0, 1.2, z], dist: 4.3 }`.
- **Close-up:** `cam: { target: [x, 1.3, z], dist: 1.95 }`. The face is centred at y ≈ 1.3 m,
  **not** 1.8.
- A 9:16 frame at distance D shows about ±0.2·D metres sideways, so keep actors within that.
- Captions sit in the lower third (y 1430). Keep faces above it and headlines/counters near
  the top (y 380–820).
- `snap` zooms: `amount` 0.4–0.6. More than that crops the heads.
- Flat props on a bench: `w.card(pos, size, tex, { pitch: -Math.PI / 2 })` at bench height + 0.01.

## Sound

- **Music:** `kit: 'toon'` with moods intro, groove, sad, tense, drive, triumph, end. Follow the
  story's turns (the flop = `sad`, the comeback = `drive`, the payoff = `triumph`).
- **Sfx:** tie them to actions (a thud when someone falls, a ding on a reveal); only every third cut keeps its transition sound (Rick mode thins them):
  - boing, pop, squeak, zip, honk, slideup, slidedown for comedy
  - flop, buzzer, glass, crack for failures
  - ding, sparkle, cheer, coins for wins
  - counter for counters

  Transitions add their own (pop → pop, boom → boom, smack → slam, circle → whoosh). Punch
  words add a light hit.

## Remaking an older short in this style

Keep its voice (if 30–59 s), copy `words.json`, write a new storyboard with the same scene
starts, and reuse the old pictures as B-roll (`import * as OLD from '../<old>/story.mjs'`,
`T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t })`). Name the project `<old-slug>-toon`.
Never overwrite the old project.
