# OTTOMAN VOX — Ottoman miniatures, explained like a Vox video

Trigger: **"edit this in 2D(OTTOMAN VOX)"** (also `2D(OTTOMANVOX)`, `2D(OTTOMAN-VOX)`,
`2D(VOX)`). Channel: **How it Started** (`meta.brandKit: ''`). Example:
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
| Real maps with routes and city tags | `S.v.map` (Natural Earth borders from `world-atlas`) in 5 looks: `piri` (lapis sea, Ottoman waves, gold coasts), `vox` (pale sea), `atlas` (pastel countries, engraved coast water-lines, wave marks), `earth` (natural greens/deserts/ice, deep blue sea), `night` (war room: dark navy, gold borders, glowing countries) |
| The Earth from space, flights across it | `S.v.globe`: a turning 3D globe (same 5 looks) with great-circle flight arcs that lift off the ground, pulsing cities, a night side, an atmosphere glow and (in `piri`) a brass astrolabe ring; `S.v.board(ctx, 'space')` behind it |
| An empire growing, a country singled out | `spread` (ink floods outward from a city), `focus` (everything else dims), `lift` (countries rise as thick paper slabs), `names` (country names on the map) |
| "This is the country" cut-out | `S.v.country`: one country, several, or a historical region as a thick paper slab with a pattern and a name tag |
| Camera flying across the world | `S.v.fly`: keyframes for `center`/`span` (map) or `rotate`/`r` (globe), short way round, smooth zoom |
| Data on a map (population, deaths, prices…) | `values: { Country: n }` on a map or globe colours each country from its number, smallest first, with `legend` (a key whose top number counts up); cite the data with `source` |
| Famous journeys and rivers | `routes: [{ path: 'silkRoad' }]` — `S.v.ROUTES`: `silkRoad`, `spiceRoute`, `hajj`, `istanbulVenice`, `columbus1492`, `xerxes480`, and rivers `danube`, `nile`, `tigris`, `euphrates` (solid water with a current) |
| An army or a caravan on the move | `march: { n, s, gap, robe, hat }` on a route: little Ottoman figures walk behind its head, the leader carries a banner; `icon: 'caravan'` is a camel |
| An old chart unfolding on the desk | `S.v.unfold(ctx, x, y, w, h, k, c => S.v.map(c, x, y, w, h, {...}))` (works on anything you draw) |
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

## Fonts and data (installed by `npm install` / `bash setup.sh`)
Libre Franklin (captions, headlines — the newsy Vox grotesque), IBM Plex Mono
(sources, labels, data), Archivo Black (big numbers), Caveat (handwriting on
photos), plus the Ottoman fonts. Maps: `world-atlas` (Natural Earth 110m and
50m countries) + `topojson-client`; the map and globe code is `geo.mjs`.
Every map and globe device is in the captioned reel `animate/demo/vox-earth/`.

## `S.v` — the toolkit in a storyboard
`S.v` is bound to the scene: `u` (seconds into the scene) and `t` are filled
in for you. Things with `at` + `enter` appear at that moment:
`enter: 'drop' | 'slap' | 'pop' | 'left' | 'right' | 'up' | 'down'`.

```js
S.v.board(ctx, 'kraft')                       // cream | grid | kraft | cork | slate | lapis | space
S.v.cutout(ctx, x, y, { w, h, ox, oy, at, enter, rot, scale, border, lift, print, alpha, jitter }, c => k.figure(c, 0, 0, {...}))
  // draw in local coords: (0,0) is (ox, oy) inside a w×h sheet; it is placed at x, y
S.v.photo(ctx, x, y, w, h, { caption, rot, at, enter, print: { mode: 'color' | 'duo' }, tint }, (c, w, h) => ...)
S.v.clipping(ctx, x, y, w, h, { kind, masthead, date, headline, lines: [...], hiLine, hiK, circleLine, circleK, rot, at, enter })
S.v.headline(ctx, 'Named after a *turban*', x, y, size, { at, maxW, font: S.v.FONT.head, color })
S.v.label(ctx, 'HABSBURG ENVOY', boxX, boxY, targetX, targetY, k, { color, mono })
S.v.counter(ctx, x, y, from, to, k, { size, prefix: 'ƒ', suffix, label, comma })
S.v.bars(ctx, x, y, w, h, values, labels, k, { focus, valueText })
const at = S.v.line(ctx, x, y, w, h, [[0, .1], [.6, .9], [1, .1]], k, { xLabels, yLabels })   // at(x01, y01) → point
const pr = S.v.map(ctx, 0, 0, S.W, S.H, { center: [lon, lat] | 'Vienna', span, detail: '50m',
  style: 'piri' | 'vox' | 'atlas' | 'earth' | 'night',
  highlight: { Turkey: P.verm, Egypt: { color, k } }, lift: ['Netherlands'] | 'austriaHungary', liftK,
  spread: [{ names: 'ottomanEmpire', color, k, from: 'Istanbul', reach: 900, pattern }],
  focus: 'Egypt', focusK, names: true | ['Egypt'] | { 'United States of America': 'USA' }, nameSize,
  routes: [{ from, to, k, bend, via: [[lon, lat], …], icon: 'arrow' | 'dot' | 'ship' | 'plane' | 'none', color, lw }],
  cities: [{ at, name, k, dx, dy, pulse }], labels: [{ at, text, k, size }], compass: true | { x, y, r, k },
  values: { India: 1429, … }, valuesK, scale: { from, to, mid, min, max, log }, legend: true | { title, x, y, w, format } })
  // routes also take { path: 'silkRoad' | 'spiceRoute' | 'hajj' | 'istanbulVenice' | 'columbus1492' | 'xerxes480' | 'danube' | 'nile' | 'tigris' | 'euphrates', k }
  // and { march: { n: 5, s: 0.22, gap: 50, robe, hat, flag } } (figures walking it), icon: 'caravan'
S.v.unfold(ctx, x, y, w, h, k, c => S.v.map(c, x, y, w, h, {...}), { panels: 4 })
const g = S.v.globe(ctx, S.W / 2, 500, 400, { rotate: 'Istanbul' | [lon, lat], spin: 20 /* °/s */, style: 'earth',
  sun: [lon, lat] /* night side */, ring /* astrolabe */, routes: [{ from, to, k, alt, icon: 'plane' }], cities, labels,
  highlight, lift, spread, focus, names })          // g(p) → [x, y]; g.z(p) > 0 on the near side
S.v.country(ctx, 'Turkey' | ['Austria', 'Hungary'] | 'romanEmpire', x, y, size, { k, color, pattern, label, depth, all })
const cam = S.v.fly([{ at: 0, center: [10, 40], span: 110 }, { at: 2.2, center: 'Vienna', span: 18 }])  // → spread into map/globe
S.v.CITIES   // 'Istanbul', 'Vienna', 'New York', 'Kitty Hawk'… usable anywhere a [lon, lat] goes (add new ones in geo.mjs)
S.v.REGIONS  // ottomanEmpire, romanEmpire, persianEmpire, assyrianEmpire, austriaHungary, centralPowers, allies, mongolEmpire, britishEmpire, eu
             // (today's countries standing in for old borders — say "roughly" on screen)
S.v.timeline(ctx, x, y, w, 1550, 1650, k, [{ y: 1593, text: 'Leiden', k }], { step: 10, fmt })   // BC: negative years + fmt: y => y < 0 ? -y + ' BC' : 'AD ' + y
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
6. **Real geography only.** Use `S.v.map` / `S.v.globe` with real coordinates
   (lon, lat) or `S.v.CITIES` names, never an invented coastline. Empires drawn
   from `S.v.REGIONS` are today's countries: label them "roughly".
7. **Make the map move.** A still map is a slide. Fly in (`S.v.fly`) from the
   whole world to the city on the spoken word, let the empire `spread` while
   it is said, `focus` the country being talked about, draw the route with
   `k` tied to the sentence and put a ship or a plane at its head.
   Openers that hook: a turning globe on `board('space')` that lands on the
   place; a `country` slab slapping onto the desk; a `night` war-room map
   where the sides light up one by one.
8. **Which look when:** `piri` for Ottoman and sea stories, `atlas` for
   borders and politics, `earth` for travel, flights and "the whole world",
   `night` for wars, crises and spying, `vox` for a quiet plain backdrop.
   A globe at `detail: '50m'` is slow (seconds a frame): keep globes at 110m.
9. The Ottoman retention and craft rules in the skill still apply (hook card,
   subject big on frame 0, something new every 2–3 s, ≤ 4.5 s per plate).
