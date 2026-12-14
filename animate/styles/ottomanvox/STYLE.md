# OTTOMAN VOX — Ottoman miniatures, explained like a Vox video

Trigger: **"edit this in 2D(OTTOMAN VOX)"** (also `2D(OTTOMANVOX)`, `2D(OTTOMAN-VOX)`,
`2D(VOX)`). Channel: **The Origin of Things** (`meta.brandKit: ''`). Example:
`animate/projects/tulip-mania/` (copy it as the template). Every device on its
own, with its name as the caption: `animate/demo/vox-ottoman/`.

## The idea
The **people and things stay 2D Ottoman** — the same Ottoman kit
(`styles/ottoman/kit.mjs`): flat gouache colour, thin ink outlines, kaftans
and turbans, cypresses, domes, galleys, seals, gold leaf that catches the
light. What is **Vox** is how they are shown: as material on an explainer's
research desk.

| Vox device | In this style |
|---|---|
| Paper cut-outs with a white scissor edge and a soft shadow, re-placed by hand (stop-motion jitter, 8×/s) | `S.v.cutout` around any Ottoman figure or prop |
| Archive photos, halftone print, duotone | `S.v.photo` (two-colour print) and `print: true` on a cutout (colour halftone that keeps the pigments) |
| Yellow highlighter, red marker circles / arrows / underlines | `S.v.highlight`, `S.v.circle`, `S.v.arrow`, `S.v.underline`, `S.v.cross`, `S.v.scribble`; captions highlight the spoken word |
| Real maps with routes and city tags | `S.v.map` (Natural Earth borders from `world-atlas`): `style: 'piri'` = lapis sea with Ottoman waves, gold coasts; `style: 'vox'` = pale sea; countries can lift off as paper |
| Big numbers, bar and line charts on graph paper | `S.v.counter`, `S.v.bars`, `S.v.line` |
| Newspaper / pamphlet clippings, Ottoman decrees | `S.v.clipping` (`kind: 'news' | 'pamphlet' | 'ledger' | 'firman'`) with a highlighted and a circled line |
| Kinetic type with highlighted key words | `S.v.headline` (`*word*` = highlighted) |
| Callout tags with leader lines | `S.v.label` |
| Parallax camera across depth layers, far ones out of focus | `S.v.dolly` |
| Chapter tags, chapter cards | the header tag (`01 TITLE` on a taped strip, automatic), `S.v.chapter` |
| "SOURCE: …" credits | `source: '…'` on a scene |
| Masking tape, push pins, cork / kraft / graph / slate boards | `S.v.tape`, `S.v.pin`, `S.v.board(ctx, kind)` |

The frame: an ebru-marbled desk, a cream research board with a faint graph
grid and creases, the plate taped on with a slim gold rule, a chapter tag top
left, the channel seal top right, big bold captions with a highlighter on the
spoken word, and the progress bar is a dashed route with a galley sailing to
the seal. The finish (`lib/finish.mjs` → `ottomanvox`): lighter line boil (a
print, not traced ink), on twos, gold-leaf sheen, paper creases, film grain.

## The hook: a B-roll montage (retention fix, Dec 2026)
**Why:** YouTube Studio showed **84.2% of the channel's viewers (then called How it Started) swiping
away** (15.8% stayed). The old opening was one picture held for 2.5 s. Now the
first 3–4 s are a burst of B-roll — a new picture on every key word — and the
rest of the video keeps the normal Vox pace.

**Rules for every OTTOMAN VOX short**
1. The hook sentence is a **montage of 4–6 shots** (`shots: [...]` on the first
   scene, often the second too): a new picture every 0.5–0.8 s, never longer
   than 1.3 s. `node render.mjs <project> --check` warns otherwise.
2. **Shot 1 = the subject BIG** (frame 0, under the hook card). The last hook
   shot = the payoff image of the hook (e.g. tulip = turban).
3. **Cut on the spoken words**: `at: 'named'` cuts ~0.08 s before "named".
4. **Mix the B-roll kinds**: archive film → lens on a detail → split panels →
   the payoff. Never two of the same device in a row.
5. **Mix the cuts** (the fast ones below), and keep pictures **below the hook
   card** (painting y > 430) until it slides away.
6. Each cut brings its own sound; don't put your own sound within 0.25 s
   before / 0.3 s after a hook cut, or the cut's sound is dropped.

```js
{ start: 0, title: 'Tulips', shots: [
  { draw(ctx, u, S) { /* the subject BIG */ } },
  { at: 'flower', trans: 'flashcut', draw(ctx, u, S) { S.v.film(ctx, (c, w, h) => { /* archive B-roll */ }, { label: 'ISTANBUL · 1500s' }); } },
  { at: 'named', trans: 'slam', draw: … },      // S.v.lens on the key word
  { at: 'after', trans: 'whipup', draw: … },    // S.v.split, cols, area: [0, 430, S.W, 630]
  { at: 'turban', trans: 'seal', draw: … },     // the payoff
] }
```
Shots share the scene's title, chapter number and `source`; inside a shot, `u`
and `S.at()` count from the shot. `shotTrans` on the scene = the default cut
between its shots.

**B-roll devices** (`broll.mjs`, on `S.v`; `draw` = `(c, w, h) => …`):

| Device | What it shows | Pair it with |
|---|---|---|
| `S.v.film(ctx, draw, { tone: 'sepia'/'bw'/'color', label })` | archive newsreel footage: gate weave, sprockets, scratches, dust | `flashcut`, `filmroll` |
| `S.v.lens(ctx, x, y, r, zoom, draw, { k, sx, sy, angle })` | a brass magnifying glass enlarging the key word/detail (`draw` = the same picture) | `marker` sound |
| `S.v.split(ctx, panels, { cols, area, gap })` | 2–3 panels slapping in (compare, before/after) | `pop` |
| `S.v.scan(ctx, k, draw)` | a scanner bar reveals a document | `scan` sound |
| `S.v.leak(ctx, at, { dur, from })` | a warm film light-leak over the plate | `whoosh` |
| `S.v.focus(ctx, k, draw)` | focus pull, blurred → sharp | `reverse` → `pop` |
| `S.v.filmstrip(ctx, frames, { y, h, speed, rot, at, label })` | a strip of B-roll frames racing past (two in opposite directions = energy) | `clack` |

**Fast hook cuts** (`trans:`, 0.22–0.42 s, sound added by itself):
`slam` (zooms in hard → slam), `flashcut` (gold-white flash + light → snap),
`stack` (tossed onto the pile like a print → swish), `leak` (light-leak wash
→ whoosh), `strobe` (flickers 3× → static), `filmroll` (the projector slips →
clack), `whipup` (vertical whip pan → whoosh), `seal` (a gold Ottoman seal
stamps, the next shot opens out of it → stamp).

**Automatic hook montage** (`meta.hookMontage`, on by default): a story with
fewer than 3 cuts in its first 3 s (every short made before this upgrade) gets
up to 4 automatic cuts on its spoken words — the opening picture comes back as
archive film, a close-up, a halftone print, under a magnifying glass, joined by
the fast cuts — so old storyboards re-render with a moving hook. A hand-made
montage is better: write `shots` for new videos. Off with `meta.hookMontage = false`.

**Fast, accurate cuts** (`meta.transSpeed`, default 0.55): every transition in
this style runs at about half its catalogue length (0.14–0.32 s). A scene cut
on — not just before — its first word gets a shorter transition still (down to
0.12 s), so the new picture is half in when the word starts (838 of 847 cuts in
the 44 shorts land within 2 frames). `transDur` on a scene is kept as written;
`meta.transSpeed = 1` restores the old lengths.

**Hook energy, automatic** (`meta.hookFx`, on by default): until ~1.4 s after
the hook card leaves, every spoken word gives a small zoom punch, every cut a
colour-split kick and a warm light-leak, and the first cut after the hook card
gets a reverse swell + a trailer `hit`. Tune with
`meta.hookFx = { until, punch: 0.035, split: 12, leak: 0.55 }`, off with `false`.

See every device and cut by name: `animate/demo/vox-hook/`
(`node render.mjs demo/vox-hook`).

## Fonts and data (installed by `npm install` / `bash setup.sh`)
Libre Franklin (captions, headlines — the newsy Vox grotesque), IBM Plex Mono
(sources, labels, data), Archivo Black (big numbers), Caveat (handwriting on
photos), plus the Ottoman fonts. Maps: `world-atlas` (Natural Earth 110m and
50m countries) + `topojson-client`.

## `S.v` — the toolkit in a storyboard
`S.v` is bound to the scene: `u` (seconds into the scene) and `t` are filled
in for you. Things with `at` + `enter` appear at that moment:
`enter: 'drop' | 'slap' | 'pop' | 'left' | 'right' | 'up' | 'down'`.

```js
S.v.board(ctx, 'kraft')                       // cream | grid | kraft | cork | slate | lapis
S.v.cutout(ctx, x, y, { w, h, ox, oy, at, enter, rot, scale, border, lift, print, alpha, jitter }, c => k.figure(c, 0, 0, {...}))
  // draw in local coords: (0,0) is (ox, oy) inside a w×h sheet; it is placed at x, y
S.v.photo(ctx, x, y, w, h, { caption, rot, at, enter, print: { mode: 'color' | 'duo' }, tint }, (c, w, h) => ...)
S.v.clipping(ctx, x, y, w, h, { kind, masthead, date, headline, lines: [...], hiLine, hiK, circleLine, circleK, rot, at, enter })
S.v.headline(ctx, 'Named after a *turban*', x, y, size, { at, maxW, font: S.v.FONT.head, color })
S.v.label(ctx, 'HABSBURG ENVOY', boxX, boxY, targetX, targetY, k, { color, mono })
S.v.counter(ctx, x, y, from, to, k, { size, prefix: 'ƒ', suffix, label, comma })
S.v.bars(ctx, x, y, w, h, values, labels, k, { focus, valueText })
const at = S.v.line(ctx, x, y, w, h, [[0, .1], [.6, .9], [1, .1]], k, { xLabels, yLabels })   // at(x01, y01) → point
const pr = S.v.map(ctx, 0, 0, S.W, S.H, { center: [lon, lat], span, detail: '50m', style: 'piri' | 'vox',
  highlight: { Turkey: P.verm }, lift: ['Netherlands'], routes: [{ from, to, k, bend, ship }], cities: [{ at, name, k, dx, dy }] })
S.v.timeline(ctx, x, y, w, 1550, 1650, k, [{ y: 1593, text: 'Leiden', k }])
S.v.dolly(ctx, [{ z: 3, blur: 4, draw }, { z: 1, draw }, { z: 0.6, blur: 3, draw }], { from: [x, y, zoom], to: [x, y, zoom], a, b })
S.v.chapter(ctx, 2, 'The *crash*', k)
S.v.highlight(ctx, x, y, w, h, k) · S.v.circle(ctx, x, y, rx, ry, k) · S.v.arrow(ctx, x0, y0, x1, y1, k)
S.v.underline · S.v.cross · S.v.scribble · S.v.tape(ctx, x, y, w, rot) · S.v.pin(ctx, x, y, color)
```
`k` values are 0→1 progress, usually `tween(u, S.at('word'), S.at('word') + 0.5)`.
`S.VP` = desk colours (`hi` highlighter yellow, `red` marker, `ink`, `cream`…);
`S.P` and `S.k` are still the Ottoman palette and kit.

Transitions: `slide` (default: the next sheet slides over the desk), `push`
(camera pans along the board), `swipe` (a fat highlighter stroke), plus
Ottoman `iris`, `wipe`, `unroll`, `flash`, `cut` and every shared one
(`page`, `tear`, `marble`, `doors`, …). Each brings its own sound.

## Sound
`music.kit: 'vox'` — the explainer pulse (soft kick, sub bass, ticking
clicks, felt piano chords) played by an Ottoman ensemble (kanun arpeggios and
oud in the maqam, darbuka accents, ney in quiet parts). `maqam: 'hicaz' |
'rast' | 'nihavend'`; moods intro, groove, sad, tense, drive, triumph, end.
Desk sounds: `marker` (highlight, circle), `tape`, `swish` (paper slides in),
`pin`, `counter` (a number counting up), `scan` (an archive photo appears),
plus every sound in the skill.

## How to make it look like Vox (not a slideshow)
1. **One idea per plate, shown as evidence.** A map for "from Istanbul to
   Vienna", a clipping for a quote or a word's origin, a counter for a price,
   a chart for a rise and fall, a photo for "this is him". The Ottoman
   figures are the cast; the devices are the explanation.
2. **Mark it while it is said.** The highlighter, circle or arrow lands on
   the spoken word (`S.at`), with a `marker` sound.
3. **Move the camera, not just the things.** Push in on the line being
   highlighted, pan along the timeline, dolly through layers with a blurred
   foreground.
4. **Paper behaves like paper.** Things drop, slap or slide in with a shadow
   that shrinks as they land, and get taped or pinned. Nothing fades in.
5. **Cite it.** Put a `source` on plates with a fact, date or number.
6. **Real geography only.** Use `S.v.map` with real coordinates
   (lon, lat), never an invented coastline.
7. The Ottoman retention and craft rules in the skill still apply (hook card,
   subject big on frame 0, something new every 2–3 s, ≤ 4.5 s per plate) —
   and the hook is a B-roll montage (see "The hook" above).

## CINEMA: the 2.5D world (Dec 2026) — 2D characters, 3D sets
The upgrade inspired by the "2.5D" history-cartoon look (flat 2D characters
standing in fully 3D, lit sets with a moving camera), made our own: the cast is
still the flat Ottoman miniature kit, but they now stand inside **real 3D
sets** drawn in code — a divan hall with iznik tiles and mosque lamps, a
lamp-lit street of overhanging wooden houses, a scholar's study, a war-room
map table, open hills, a harbour with galleys, an army camp at night — and the
Vox graphics (highlighter captions, chapter tag, labels, sources) sit on top
like a film's titles. Example: `animate/projects/laconic-vox/` (copy it as the
CINEMA template).

Turn it on with `meta.layout: 'cinema'`:
- the picture fills the whole 1080×1920 frame inside a thin gold illuminated
  frame with rumi corners (`cinema.mjs`); chapter tag top-left; big outlined
  cream captions low in the frame with the spoken word on a yellow
  highlighter; a slim progress line with a sailing galley; the channel handle
  and `SOURCE:` credit in small mono type.
- the finish is a clean film finish (no line boil, no twos, light grain);
  default transition `dissolve`, `meta.transSpeed` default 0.85.
- New transitions (any layout): `dissolve`, `dip` (dip to black), `focus`
  (rack-focus blur through), `lightwipe` (a bright light sweep).

### One shot = `S.d3.shot(ctx, o)`
```js
S.d3.shot(ctx, {
  set: 'divan', light: 'candle',          // set + light preset (each set has a default)
  actors: [{ at: 'throne', h: 1.7, talk: S.talk(), blink: S.blink(3),
             draw: (c, f) => k.figure(c, 0, 0, { ...SULTAN, talk: f.talk, blink: f.blink }) }],
  move: { kind: 'push', target: [0, 1.3, -2.9], dist: 4.5, amount: 0.25 },
  dof: 0.55, rays: true, dust: true,
  labels: [{ at: 'throne', text: 'PHILIP II', k: S.after(0.4) }],
});
```
- **Sets** (`sets3d.mjs` → `SETS`): `divan`, `street`, `study`, `maproom`,
  `landscape`, `harbor`, `camp`, `room`. Each has named spots (`center`,
  `left`, `right`, `throne`, `desk`, `fire`, `north`…) for `at:` and its own
  options (`papers` on the study desk, `mapTex` + `tokens` on the map table,
  `hills`/`trees`/`river` for landscapes, `lit` for the street).
- **Lights** (`world3d.mjs` → `LIGHTS`): `golden`, `day`, `dusk`, `night`,
  `candle`, `interior` — sky, ambient, one key light, fog and a colour grade.
  Lamps, candles, torches and windows are real point lights that warm the
  walls and the characters near them.
- **Camera moves** (`move.kind`): `push`, `pull`, `orbit`, `crane`, `drop`,
  `track`, `reveal`, `zoom`, `drift`, `static`, all with a slight handheld
  shake. **The camera never stops** — every shot moves.
- **Characters** are the 2D kit figures as billboards: thick black outline,
  flat colour tinted by the set's light, a rim light, a warm wash from nearby
  lamps, a contact shadow and a cast shadow on the floor. `talk: S.talk()`
  opens the mouth on the voice; `blink: S.blink(seed)` blinks.
- **Props on the set**: `S.d3.texture(key, w, h, paint)` turns any 2D drawing
  (scroll, map, letter, `S.v.map`, a seal) into a cached texture
  (`S.d3.live(...)` repaints it every frame, for animated props); `build(w)` lets a
  shot add `w.card(...)`, `w.box(...)`, `w.lamp(...)`, `pieces.mosqueLamp`,
  `pieces.cypress`, `pieces.galley`.
- **Labels** (`labels: [{ at, text }]`) are Vox callouts pinned to a 3D point
  — they follow it as the camera moves.

### Framing rules (portrait is narrow!)
- At 4.5 m the frame is only about ±0.9 m wide — keep actors within ±0.7 m of
  the camera's target, or they get cut off at the sides.
- Full figure: distance ≈ 5 m, target y ≈ 0.8 × figure height. Close-up:
  distance ≈ 2 m on the head. During the hook card keep heads below y ≈ 500.
- Depth of field: the focus is the target; foreground and far set are blurred.
  Use it — it is what makes the 2D cast feel like it is standing in a world.
- Light the subject: put a lamp, window or fire near whoever is talking;
  night/candle sets with one warm source look best.
- All the Vox and retention rules still apply: B-roll hook with ≥ 3 cuts in
  the first 3 s, a new shot every 2–3 s, mark the key word, cite facts.

## CINEMA 2 (Dec 2026) — characters that act, a camera director, sound of the place
Everything in CINEMA still works; CINEMA 2 adds the tools that turn "stickers
in a set" into a directed film. Reel with every tool, each one named on screen:
`animate/demo/cinema-kit/`. Showcase short (the same voice as laconic-vox, re-made
with these tools — compare the two): `animate/projects/laconic-cinema2/`
(**copy it as the CINEMA 2 template**).

### Actors that act: `who` + `perf` (`actor.mjs`)
```js
actors: [{ at: 'throne', who: PHILIP, h: 1.9, talk: true, perf: {
  pose: 'hips', mood: 'angry',                                   // resting pose + face
  gestures: [{ at: 'invade', pose: 'point', hold: 0.9 }, { at: 'will', pose: 'fist', shake: 1 }],
  react: [{ at: 'If', kind: 'jump' }],                           // jump | pop | shake | nod | tremble | flinch | lean
  walk: { to: 'center', at: 0.2, dur: 1.4 }, turn: [{ at: 'Sparta', face: -1 }],
  enter: 'pop', enterAt: 'Alexander', look: 0.2, gaze: 0.3, hold: ctx => drawScroll(ctx),
} }]
```
- `who` = the kit figure's options (robe, hat, beard…); `draw(c, f)` still works for custom figures.
- **Times** everywhere: seconds from the shot start, a word (`'invade'`, prefix match), a RegExp, or `{ word, delay }`.
- **Poses** (`S.d3.POSES`): idle, point, pointUp, pointBack, raise, fist, cheer, shrug, think, facepalm,
  fold, hips, present, halt, wave, beg, hold, write, bow, kneel, cower, march, salute.
  Gestures come in with a small overshoot, hold, and ease back to the resting pose.
- **Faces** (`mood`): angry, determined, surprised, scared, sad, worried, smug, happy — brows, eye size,
  pupils (`gaze`), resting mouth.
- **Lip-sync**: `talk: true` (or `{ from, to }`) moves the mouth through real mouth shapes (open / wide /
  round, teeth, tongue) letter by letter from the word timings — not a flapping jaw.
- Every character breathes, shifts its weight and blinks on its own.
- **Name cards**: `cards: [{ at: 'throne', name: 'Philip II', sub: 'King of Macedon', from: 'Philip', dur: 1.6 }]`
  — the "this is…" beat: a taped cream tag, the name on highlighter, a red-pen arrow to the head.
- **Crowds and armies**: `crowds: [{ center: [x, z], size: [w, d], n, who: i => ({…}), march: [dx, dz] }]`;
  the battlefield set takes `armies: [{ center, size, n, robe, hat, face, march }]` (spears, banners).

### The camera director (`move: 'kind'` or `move: { kind, … }`)
| move | use it for |
|---|---|
| `whip` (`to: [x,y,z]`, `mid`) | swing from one character to another — a reaction, a reply |
| `snap` (`snapAt`) | a punch-in on the word that matters |
| `dollyzoom` | dread, a realisation — the world stretches behind the subject |
| `arc` (`dutch: 0.1`) | tension, a plot; `dutch` tilts any move |
| `fly` (`span`, `lift`) | the opening shot: fly in over the set to the subject |
| `rise`, `crane`, `drop` | reveals: an army, a city, a map |
| `parallax`, `track` | walking, travelling, a long row of things |
| `handheld` (`shake`) | chaos, a chase, a messenger running |
| `path` (`keys: [{ u, pos, target, fov }]`) | a designed camera path through the set (spline) |
Plus `hits: ['word', 1.2]` (an impact jolt on the camera) and `flash: [{ at, amt, color }]`
(lightning, cannon, a revelation). Fast moves get real **motion blur** automatically (one render smeared along the camera's motion, so it costs almost nothing; `blur: false` on a shot turns it off).

### Sets (`sets3d.mjs`) — 15
divan, street, study, maproom, landscape, harbor, camp, room, and new: **lab** (glassware, bottle shelves,
blue flame, steam; spots `bench` = on the bench, `behind` = the person at it), **ward** (two rows of iron
beds, bright windows), **theater** (surgical amphitheatre with an audience, `surgeon` spot behind the
table), **forum** (temple, colonnades, `rostra`), **battlefield** (terrain, two armies, banners, smoke,
embers), **workshop** (brick, pegboard, vice, gears, `behind` the bench), **city** (a terrace over the
Bosphorus at dusk: mosques, galleys, cypresses, `rail`). Spots on a table or bench are for props — stand
people at `behind`/`surgeon`.

### Weather, lens, looks
- `weather: 'rain' | 'snow' | 'ash' | 'embers' | 'sparks' | 'petals' | 'leaves' | 'fireflies'` or
  `{ kind, amount, wind, from }` — rain darkens and pairs with `flash` for lightning.
- `flare: 0..1.5` — anamorphic streaks and ghosts on the nearest lamps (and the sun when it is in frame).
- `look: 'warm' | 'cold' | 'noir' | 'sepia' | 'bleach' | 'teal' | 'blood' | 'dream'` — a grade per shot:
  teal for threats, blood for violence, sepia/noir for the past, dream for legends.
- `bars: 0..1` — cinemascope letterbox for the big moment.
- `smoke` in `build`: `w.smoke(pos, { color, size, rise })` (chimneys, cannon, incense).

### 3D B-roll (in `build: w => …`)
`w.title3d('1453', pos, { size, font, yaw })` a gilded plaque standing in the set ·
`w.bars3d(base, values, { k, maxH })` a bar chart rising off a table · `w.route3d(pts, { k, color })` a
glowing route growing across the ground or the map table — `S.d3.mapXZ([lon, lat], { center, span })`
turns a place on the maproom's map into table coordinates · `w.frame(c, tex, { size })` a framed
picture · `w.crowd(...)`.

### Transitions — every one is a camera or a material
`whippan` (horizontal whip with blur) · `zoomthrough` (fly into the old shot, out of the new) ·
`archiris` (the next shot opens in an Ottoman pointed arch) · `cloudwipe` (Ottoman cloud bands roll
across) · `inkwash` (an ink drop spreads into the next shot) · `smoke` (a gust of smoke) · `curtain`
(palace curtains) · `flare` (a lens flare whites out the cut) — each with its own sound. Material ones
(curtain, cloud, smoke, arch) keep a minimum length so they read even with fast cuts.

### Sound: the place, the punches, the new effects
- **Ambience** (automatic in the cinema layout): each set has a bed — palace hall, street, room clock,
  candle, birds in the country, waves and gulls, crickets and fire at night, a bubbling lab, a ward, a
  murmuring theatre, a battle, a workshop, a city — cross-faded between shots and dipped under the
  voice. `scene.amb` overrides, `meta.ambience: false` turns it off, `meta.ambienceGain` (0.5).
- **Punches**: `meta.punch: ['one', 'destroy', { word: 'if.', after: 25 }]` — a zoom kick on the
  picture and a light hit under each punched word (the number, the name, the twist).
- **New sfx**: `braam` (trailer brass), `subdrop`, `drumroll`, `drone` (dread), `horn` (herald / war horn),
  `clash` (blades), `march` (an army), `gasp`, `cheer` (crowds), `gulls`, `birds`, `crackle` (fire),
  `cloth`, `gust`, `airy`, `shimmer`.

### The playbook: how a CINEMA 2 short beats the 2.5D history channels
1. **Hook in 3 s, five shots**: fly-in → snap zoom on the antagonist → the object (letter, map) → the
   setting → the punch word. Every shot a different move.
2. **One action per line of the voice-over**: whenever a character is named they DO something on
   that word (raise, point, present, bow). No character stands still for more than a second.
3. **Name every person once** with a name card on the word their name is said.
4. **Cut every 1.5–2.5 s**, but let the material transitions (arch, clouds, curtain) mark the chapter
   turns; whip pans for "meanwhile / reply", zoom-through for "and then".
5. **The camera tells the emotion**: dutch + teal for a threat, dolly zoom for dread, handheld for chaos,
   rise for scale, snap for the punch.
6. **Sound design in three layers**: the place (ambience), the actions (footsteps, cloth, clash, horn),
   the drama (drone → drumroll → braam/subdrop on the payoff). Punch the payoff word.
7. **Write the voice-over for it**: short sentences, one fact each, the twist held back to the last
   2–3 s before the outro; read it with pauses where the picture needs a beat.
8. **Keep it true**: illustration is fine (an army that "would" march), but say so in the story's
   comment and never caption a guess as fact.

## FLOW: one continuous video that loops (`meta.flow`, Dec 2026)
**Every new OTTOMAN VOX short sets `meta.flow`.** Older stories don't have it and render as before.
The technique was measured from three Rick's Clips shorts; the Ottoman art, cast and brand stay ours.

| measured there | FLOW does |
|---|---|
| 3.3–3.7 words/s, no pause over 0.15 s, voice from 0.0 | `tighten.py` cuts the pauses (`--check` warns) |
| 1–2 word captions, swapped instantly | white + ink outline on the word, `meta.punch` words gold |
| no hard cuts | a `trans: 'cut'` becomes a 0.25 s dissolve |
| the picture never stands still | zoom snaps on the beats, handheld drift, no animating "on twos" |
| the end runs into the start | the last 0.5 s travels into frame 0; no outro card |

```js
export const meta = { /* … */
  flow: { host: ['turban', 'vanished'] },   // or just  flow: true
  punch: ['turban', '10,000', 'vanished'],   // gold caption words
  // no outro; duration = last word end + 0.45
};
```
Options (`flow.mjs` → `FLOW_DEFAULTS`): `host` (words or seconds where the logo's host peeks up, 2–3 per
video, on a reaction), `captionY`, `loop` (seconds, 0 = off), `drift`, `page`, `zoom` (`false` = no snaps).

**Voice first, then timings.** `node transcribe.mjs …`, then `python3 tighten.py projects/<slug>`
(an AI voice: also `voice.mjs --speed 1.15`; a slow recording: `tighten.py … --speed 1.1`). Only then write
scene times. At this pace 30 s is about 105 words.

**Write it to loop:** the last line must lead into line 1 ("…and that is why" → "This flower…"), and the
last scene should show the subject of shot 1.

**Keep labels inside the middle 80%** of the picture: the camera zooms and drifts, so text at the edge gets cut.

**Check the MP4:** `python3 qa.py projects/<slug>/out/<slug>.mp4` — nearly still frames under 3%,
10%+ of pixels moving, no instant swaps, loop seam under 15. Then look at stills.

**Not done by FLOW:** it does not draw new art. Rick's-level detail (expressions, acting, deep sets) comes
from the storyboard: use CINEMA 2 (`who` + `perf`, camera director) under FLOW.
