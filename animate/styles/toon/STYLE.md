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
| `zoom.mjs` | the zoom rhythm: the picture snaps in or out on every caption beat, pushes in between beats, and lands every cut zoomed in (captions, badge and bar stay still) |
| `transitions.mjs` | pop, boom (comic starburst), circle (iris), smack (speed lines), spin, scribble |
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
4. **The zoom rhythm is always on** (from the owner's reference short, Dec 2026): on every
   caption beat the picture snaps to a new zoom (1 → 1.10 → 1.03 → 1.17 → 1.06 → 1.13 in turn,
   0.11 s each), keeps pushing in ~2 %/s between beats, and every cut lands 7 % zoomed in and
   settles in 0.3 s. Tune it with `meta.zoomBeat = { levels, snap, push, landing, landDur, cy,
   sway, minGap }` (`styles/toon/zoom.mjs`), or turn it off with `meta.zoomBeat = false`. It adds
   to each shot's own camera move, so keep `snap` shots ≤ 0.5 and leave a little room around
   heads at the frame's edge.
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
  In the Blender 2.5D pipeline (`animate/blender/`), `blender/finish.py` plays these moods on the
  `cine` kit (since Dec 8 2026). It is a continuous underscore, as in the reference shorts: pads, bass,
  piano/bell arpeggios, spiccato strings, light drums, and a riser + hit into each big turn. Put
  `keepToon: true` in `music` to get the old plucked cartoon score.
- **Look (Blender 2.5D):** each shot gets a grade (`day`, `golden`, `sunset`, `night`, `interior`,
  `neutral`). It is picked from the shot's picture, or set with `shot(..., look={'tint': 'golden'})`.
  Each look adds light shafts from the sky, bloom on lamps and windows, cool shadows and warm highlights.
  `T.direct_light()` warms the sun and cools the sky fill. Inside a room it dims the ambient and adds a
  warm pool of light on the action. A shot can opt out with `S.keep_light = True`.
- **Sky, backdrop and surfaces (Blender 2.5D, round 2, Dec 2026):**
  - `T.sky` paints its own clouds: big and soft overhead, thin streaks near the horizon, lit on the sun side.
    They are white by day, peach at sunset and moonlit blue at night.
  - A night sky gets stars and a moon with craters and a wide halo. The moon goes in the upper part of the
    shot by itself, or where you put it: `moon=(yaw, elev, size)` or `moon=dict(at=(x, y, z), r=8)`.
    `moon=False` turns it off.
  - `backdrop='mountains' | 'city' | 'sea' | 'hills'` paints a panorama far behind the set. It costs no
    render time and shows wherever the horizon is open. Mountains come in three hazy layers with snow caps,
    lit on the sun side. A city's windows light up at night. The sea gets waves and a glitter path. The
    shared `W.day(T, backdrop=…)` passes it on.
  - New paints: `tex='stone' | 'cobble' | 'plaster' | 'carpet' | 'asphalt' | 'velvet'`. A grey `K.road` is
    asphalt by itself, and `K.road(..., tex='cobble')` cobbles a street.
  - `T.weather()` runs on every shot. It gives each surface a slow tonal variation laid out in world space,
    plus a fine grain. `S.keep_surfaces = True` opts a shot out. The corner shading (`ao=True`) is off,
    because it made frames about 60% slower.
- **Backgrounds that are alive (Blender 2.5D, round 3, Dec 2026)** — the owner: "don't make the background
  boring and flat". Every outdoor shot gets something to look at behind the actors (`blender/vista3d.py`,
  `import vista3d as V` or `W.V`):
  - `V.skyline(center, arc, radius, era)` builds a 3D city all round the set. The eras are `1830s`,
    `1890s`, `1920s`, `1940s`, `1970s`, `modern` and `village`. Each one brings its own buildings:
    - brick rowhouses with chimneys and white steeples;
    - water towers;
    - art-deco towers with setbacks and spires;
    - neon blade signs and rooftop billboards;
    - glass towers with blinking aviation lights;
    - domes and factory stacks with smoke.

    One shader paints every window (no window geometry), so a whole city costs a few meshes. By day the
    glass is dark. At dusk about half the windows light up warm (a few TV-blue), and most of them at night.
    The lights are added after the haze, so a far city still sparkles. Other options: `snow=True` gives
    white roofs, `keep(x, y)` leaves a street or a hill clear, and `tall` scales the towers. Puffy clouds
    that would hang in front of the roofs (any tower within 90 m) are lifted over them (`V.lift_clouds`).
    Start a city close behind the set (`radius=(28, …)` with a `keep` that spares the street). A ring that
    starts far out leaves a bare lawn between the shops and the towers, and the town looks like a toy in a
    field. Village churches are a modest tower in front of a long nave. City steeples stay tall. Every
    belfry has a dark opening and a clock facing the town, and the opening glows at night.
  - When a shot looks straight at a long building, only what rises over its roof shows. Plant big old
    trees (`K.tree(s≈2–3)`, two dark spruces at the ends) 10–16 m behind it, so their crowns break the
    roofline (Lego `hall_grove`). By night they become silhouettes against the moon.
  - `V.homes(spots, style)` dots little houses over the hills. The styles are `spanish`, `colonial`,
    `nordic` and `snowy`. The windows light at dusk, and the chimneys smoke on a cold night. Palms or trees
    stand beside some of the houses.
  - `V.aircraft(kind, a, b, period)` flies a `biplane`, `blimp`, `airliner` (with a contrail), `helicopter`
    or `balloon` across the sky. `V.life(kind, era=…)` picks birds plus one machine that fits the era.
  - `V.city_lights(area)` is a city seen from high above: a street grid by day, the carpet of lights at
    night. Use it only for far, elevated views.
  - The shared sets already use them:
    - `W.snow_street(town='1890s')` puts the snowy town behind the street.
    - `W.village(town=True)` and `W.village_round(...)` add colonial houses over the fields, the church
      past the end of the street, autumn woods (`W.AUTUMN`) and a balloon.
    - `W.far(foliage=…)` colours the woods.
  - The sky's sun glows: a wide warm halo round the sun, white by day and orange at sunset. Grass grounds
    get darker clumps and drifts of wildflowers. A sky counts as `sunset` only when its horizon is really
    warm (red more than 90 above blue), so the cream-horizon day skies keep their city windows dark.
- **Living air (round 3):** `T.air()` runs on every shot (render.py). Dust motes drift in the lamp light
  indoors, and specks of pollen float in the sun outdoors. It is off at night and in shots that already have
  snow, rain, confetti or motes. `S.keep_air = True` opts a shot out. On a street, use
  `W.blowing_paper(T, S.t0, S.t1, a, b, head='…')` for a loose newspaper page tumbling past in the wind.
- **More acting (round 3):**
  - A `jump` is full squash and stretch: a wide crouch, stretched tall going up and coming down, a flat squash
    on landing, then a settle.
  - Characters who share a shot glance at the nearest one for a beat, then look back at the camera, again
    and again (`Actor._eye_contact`). While a character talks, it looks at us.
  - `a.gaze(t, v)` sets the eyes by hand: 0 = at the camera, +1.5 = the way the character faces, −1.5 = back.
    Hand-set gaze keys turn the automatic glances off.
- **Cartoon effects on the cut-outs:** `a.react(t, 'sweat' | 'steam' | 'speed' | 'zzz' | 'shock' | 'idea' |
  'hearts' | 'anger')`:
  - sweat: drops fly off
  - steam: a red face and puffs
  - speed: motion lines and dust behind
  - zzz: floating Zs
  - shock: lines burst round the head
  - idea: a light bulb pops up
  - hearts
  - anger: a red vein mark

  Use them on the emotional beats.
- **Sfx:** one on most cuts:
  - boing, pop, squeak, zip, honk, slideup, slidedown for comedy
  - flop, buzzer, glass, crack for failures
  - ding, sparkle, cheer, coins for wins
  - counter for counters

  Transitions add their own (pop → pop, boom → boom, smack → slam, circle → whoosh). Punch
  words add a light hit.

- **A bigger camera, busy streets, time-lapses, real windows, depth (round 4, Dec 2026):**
  - `cam.orbit(t0, t1, center, a1=…, start=LOOP_EYE, radius1=…, height1=…)` swings round the subject (the hero
    arc). Start it from the loop eye on a hook so the opening frame still matches the last one.
  - `cam.fly(t0, t1, [p0, p1, p2…], look=[q0, q1…])`: a drone flight along a smooth curve at an even speed;
    the gaze travels along the look points (or looks ahead when there are none). Use it for "Boston.",
    "Billund.", "Los Angeles." — in high over the roofs, banking down into the street.
  - Cities are busy: `V.skyline` puts cars of the era (carriages before 1900, streetcars in the 1920s–40s,
    buses later) and people on its nearer streets; their head and tail lights glow at night.
    `V.street_traffic(a, b, …)` and `V.crowd(a, b, …)` do the same along one straight street or pavement;
    pass `t=(S.t0, S.t1)` so nobody jumps back to the start of the street while the shot is on screen. The
    walkers are simple 3D extras: keep them 4 m or more from the lens (close up they read as dark blocks).
  - Time-lapse ("years later", "for 30 years", "it never comes down"): call `T.live_lights()` before the
    cities and houses are built and set `S.timelapse = dict(t0=…, t1=…)`. The sun sinks and swings (the
    shadows sweep), the sky turns to dusk, the clouds blush and race, and the windows switch on one by one.
  - A real window: `W.real_window(loc, w, h, yaw, view='snowtown' | 'oldtown', snow=…, era=…)` cuts a hole
    through the wall and builds the street outside — houses across it with lit windows, a cross street to
    the town beyond, a lamp, people, carriages or cars, falling snow.
  - Depth in the foreground: `W.edge_dressing(T, cam, t, 'leaves' | 'post' | 'lamp' | 'grass', side=±1)`
    puts something out of focus at the edge of the frame, close to the lens, so it slides past as the camera
    moves. One per shot at most, and only where the camera moves. On a drone flight add `tree=3` to leaves so
    they hang from a real tree outside the frame; never put leaves on a descent down the middle of a road
    (whatever ends at the frame edge floats through the middle on the way down — let the palms or lamps there
    give the depth).
  - Wet ground after rain or at a night gala: `T.wet(material)` — dark, mirror-smooth puddles that the lamps,
    windows and neon shine out of.

## Remaking an older short in this style

Keep its voice (if 30–59 s), copy `words.json`, write a new storyboard with the same scene
starts, and reuse the old pictures as B-roll (`import * as OLD from '../<old>/story.mjs'`,
`T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t })`). Name the project `<old-slug>-toon`.
Never overwrite the old project.
