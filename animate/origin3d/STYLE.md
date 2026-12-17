# 2.5D STICKMAN CARTOON (origin3d) — the channel's style since Dec 2026

**Trigger:** "edit this in 2.5D stickman cartoon" (any spacing or capitals). Every new stickman short is made
here. Older stickman shorts (`projects/*-toon`, `*-25d`) stay on their old engines; don't move them.

Flat 2D characters (the story's cast) act inside real 3D worlds (three.js, drawn in
a headless browser), lit like the set, with a camera that never stops. The technique is measured from three
Rick's Clips shorts; the art, the cast and the brand are our own.

**No main character (owner's rule, Dec 17 2026):** new videos have no recurring host. Each shot is carried by the
people of that story (the inventor, a customer, a fan, a passer-by of that era). The host and `W.HOST_AS` stay in
the kit for old projects only; don't put them in a new video unless the owner asks for the host again.

## The workflow
1. **Script.** `python3 origin3d/script.py hooks --topic … --twist …` → five opening lines. Write the script
   (30–59 s, 80–150 words, hook in 4–9 words, the topic named by 2 s, a turn in the middle, the last line
   leading into the first). Check it: `python3 origin3d/script.py doctor script.txt --topic …` (aim 85+).
   Facts: use the **researcher** agent with sources; put the sources in the story's header comment and on
   screen (`meta.sources`). Never caption a guess as fact.
2. **Start the project:** `python3 origin3d/new.py <slug> --script script.txt --topic …`
   (or `--audio voice.mp3 --text script.txt` for the owner's recording; `--cast "HOST=am_michael,SANTA=bm_george"`
   for a dialogue script with `NAME:` lines). It makes the voice (Kokoro "Michael" unless the owner sends a
   recording), the word timings (Groq Whisper; if unreachable, estimated from the script and the pauses),
   trims the pauses (`tighten.py`), runs the doctor and writes a first `story.js`.
3. **Storyboard** `projects/<slug>/story.js` (below). One idea per shot, a new picture every 1.5–2.5 s.
4. **Look:** `python3 origin3d/make.py projects/<slug> --sheet` (one still per shot) and `--check`.
   **Send the owner the sheet and wait for an OK before the full render.**
5. **Render:** `--draft` for a quick look (≈4× faster), then the full render — locally
   (`make.py projects/<slug>`, about 25–40 min for 45 s here) or in the cloud: add the slug to
   `animate/render-queue-o3d.txt` and push (`.github/workflows/render-origin3d.yml`, about 15 min; the MP4 and
   its review sheet are the run's `video--<slug>` artifact). Several at once: `origin3d/batch.py`.
6. **Check:** the render prints the motion check, the frame check, and writes `out/<slug>-review.jpg`.
   `python3 origin3d/compare.py out/<slug>.mp4 words.json` compares it with the reference numbers.
7. **Hand-off:** thumbnail (`make.py … --thumb 2.4 --text "COKE LIED?"`), post copy and schedule with the
   **publisher** agent (SKILL.md → "Hand-off"). Never post without the owner's yes.

## story.js
```js
import { LIB } from '../../origin3d/library.js';
export const meta = { title, slug, voice: 'voice.mp3', duration,          // duration = last word end + 0.45 (the loop)
  hot: /coca|myth|red/i,                       // gold caption words
  captions: 'pop',                             // pop | karaoke | typewriter | hand | comic
  freeze: [['Nast', 'THOMAS NAST', 'cartoonist, 1860s']],   // freeze frame + name card on a word
  fx: [['myth', 'stamp:MYTH'], ['money', 'money']],         // money confetti stamp:TEXT bulb punch shake hearts sparkle
  sources: [[3.2, 'Library of Congress']], narrator: [['poem', 'Nicholas', 'right', 'smug', 'point']],
  series: 'MYTH VS FACT', part: 1, follow: ['legend'], progress: false, palette: ['#…', …], voiceFx: [['Coca-Cola', 'ads.', 'radio']] };
export const sets = { den: (W, S) => LIB.homeNight(W, { people: [...], animals: [...], props: [...] }) };
export const shots = S => [
  { set: 'den', at: 0, ...S.cam.crash({ target: [0, 2, 0] }) },             // at: seconds or a spoken word
  { set: 'den', at: 'poem', tr: ['whip', .3], A: [[x, y, z], [lookX, lookY, lookZ], fov, roll], B: […] },
  { at: '1823', graphic: S.G.timeline({ items: [[1823, 'the poem'], [1931, 'Coke']] }) },
];
export const tags = [['Persia', 'Louis', 'PERSIA', 'about 900 AD']];         // era tag: from, to, big, small
export const sfx = S => [['ho', 'bells', .8], [12.4, 'steps:snow', .7, 1.6, -.5]];   // when, type, gain, seconds, pan
export const music = { era: 'ragtime', moods: [[0, 'warm'], [20, 'tense']], hits: ['crashed'] };
```

### Sets (`W` = world.js, `LIB` = library.js)
- Built: `W.room({ w, d, h, wallTex, wall, floor, window: 'day'|'city'|'snownight', props, people, … })`,
  `W.outdoor({ sky: 'day'|'golden'|'dusk'|'night'|'snowday', town: 'old'|'village'|'1860s'|'1930s'|'modern'|'dutch'|'ottoman', road, trees, mountains, water, … })`,
  `W.underwater()`, `W.space()`.
- Ready-made (`LIB.<name>(W, extra)`): ottomanPalace, ottomanCity, dutchStreet, pilgrimVillage, street1860,
  office1930, diner1950, lab1980, modernCity, newsroom (the host's studio), homeNight, railway, harbour,
  underwater, moon.
- Life: `smoke`, `birds`, `walkers: [{ a, b, n, era }]`, `traffic: [{ a, b, n, kind: carriage|car1930|car1950|car|bus|train|plane|ship }]`,
  `crowds: [{ center, n, spread, era, cheer: [[t0, t1]] }]`, `weather: 'rain'|'snow'|'leaves'|'mist'` (or `{ kind, from }`),
  `timelapse: [t0, t1]` (day → night, windows light up), `fx: [[t, 'explosion'|'sparks'|'smoke'|'glow'|'electric'|'confetti', [x, y, z], size]]`.
- Props: tree pine xmastree table desk officedesk chair sofa easel shelf cabinet fireplace candle chandelier lamppost
  crate barrel billboard frame screen bottle sign house cabin fence arch column cushion boat labbench computer
  chalkboard counter stool jukebox neon hostdesk skyscraper books papers plant rug bush stones flowerpot branch
  (foreground). Rooms and streets get small props along the edges by themselves (`dress: false` turns it off).
- Sponsor slot: `['billboard', pos, { draw: S.G.sponsor({ name, line, color }) }]`.

### People: `{ who, pos, h: 2.4, talk, act: t => ({ … }) }`
- `who`: host · santa · artist · scientist · pilgrim · pilgrimWoman · dutch · sultan · suit · kid · king · woman · noble ·
  rider · envoy, `W.HOST_AS.<pilgrim|dutch|sultan|santa|reporter|scientist|artist|king|knight>` (the host in costume —
  the running joke), or your own `{ jacket, hair, hat, beard, face: 'long'|'wide'|'small', freckles, wrinkles, nose, age }`.
- `talk: true` (lip-sync to the voice) or `talk: 'SANTA'` (only that speaker's lines). Talkers gesture on their words.
- `act` returns: `expr` (31: deadpan smug happy smile grin laugh proud angry furious determined shock surprised scared
  worried nervous sad cry confused think suspicious tired sleepy love starstruck wink kiss disgust dizzy dead
  embarrassed closed — or `W.arc(t, [[0, 'happy'], [3, 'sad']])`), `pose` (stand lean slump run sit cower crouch jump
  fall bow), `arm` (hang point present shrug chin hips up wave hold paint drink cheer facepalm cover scroll reins),
  `hold` ('bottle' 'cup' 'brush' 'pen' 'paper' 'scroll2' 'phone' 'book' 'tulip' 'bulb' 'shoe' 'coins' 'sword' 'glass' or any
  text = a sign), `react: [[word or t, 'jump'|'hop'|'doubletake'|'shake'|'nod'|'flinch'|'tremble'|'faint'|'slip'|'spin'|'pop'|'cheer']]`,
  `...W.walk(t, [[t0, [x, z]], [t1, [x, z]]])`, `bubble: { text, kind: 'say'|'think'|'shout' }`, `pop: '!'|'?'|'stars'|'idea'`,
  `turn` (−1…1), `back`, `flip`, `age` (0…1), `who` (a costume swap), `x y z`, `hide`.
- Animals: `animals: [{ kind: 'horse'|'dog'|'cat'|'reindeer'|'bird', pos, h, act: t => ({ walk, expr, rider: W.HOST_AS.knight, rudolph }) }]`.
- Automatic: expression changes fade, gestures start with a dip, hair and coats swing after a move, feet stay
  planted on walks, ink lines keep their thickness at any distance, characters are lit by the set (shadow side,
  rim, colour, floor bounce) and cast real shadows.

### Camera
- `A`/`B` (position, look-at, fov, roll; eased), `fast: 0.4` (a fast move from the last shot), `handheld`, `shake: [t0, d, amount]`.
- `S.cam.orbit | dollyZoom | crash | drone | push | ots | follow({ … })`.
- Transitions `tr: [type, seconds]`: whip, whipdown, zoom, dissolve, match, flash, door ([.5, .4] = the point),
  ink, page, scroll ('1823', 'subtitle'). A change of set without `tr` gets a whip.
- Per shot: `dof` (0 = sharp), `rack: [[0, [x, y, z]], [1.2, [x, y, z]]]`, `tilt: true` (miniature look), `grade: ['#hex', .15]`, `focus`.
- Graphic shots: `graphic: S.G.map|timeline|counter|bars|split(…)` or `S.INSERT.clock|coin|signature|hand|stamp|ticket|letter|bottle|newspaper(…)`.

### Sound
- `music.era`: pluck · lute · maqam · ragtime · jazz · synth · orchestral (or `music.song: 'brand/music/x.mp3'`);
  `moods` (calm warm bright tense big), `hits` (a riser, an impact, the music drops out).
- Effects: whoosh hit thud chime ding pop paper bells stamp coins crowd cheer applause laugh gasp pencil boing sparkle tick
  swell steps(:wood|snow|stone) door creak register shipbell splat typewriter clock thunder clink pour gulp riser impact
  subdrop scratch honk whistle gong gallop camera buzzer stone trumpet, and a cartoon kit: zip slideup slidedown squeak bonk tada cash. Real recordings in `origin3d/sfx/<type>.wav` replace the synthesized ones.
- Each set has its own bed (room fire birds night street city harbour rain underwater space) and reverb (`reverb:` to choose).
- The narration gets EQ, a de-esser, a breath gate and a compressor; `meta.voiceFx` for radio phone echo whisper giant.

## The checks (numbers from the reference shorts)
words/s 3.3–3.7 · no pause over 0.15 s · nearly still frames < 3 % · median pixels moving 15–23 % · average shot
1.2–2.6 s · −14 LUFS · loop seam < 15. The frame check flags faces cut by the edge, no head room, captions on faces
or over a busy picture, dark frames, three shots of one size in a row, the same angle twice, a still camera over
2.5 s and shots over 4 s. Fix what it flags, or tell the owner why a flag is fine.

## Limits
Voices here are English only (Kokoro); for other languages use the owner's or another voice as `voice-es.mp3` +
`words-es.json` and render with `--lang es`. I can't listen to audio: say so when handing over.


## Viral crew pass (Dec 2026)
- **Voice:** `voice.mjs` and `new.py` now default to `--style cartoon`: a brighter, faster, punchier read (the hook line
  and lines that end in "!" a touch quicker, shorter pauses, EQ and compression for a bright cartoon tone).
  `--style calm` is the old documentary read. Groq Orpheus (`--engine groq`, voices troy or austin) is livelier still.
- **Script:** `script.py doctor` also scores energy for a US audience: short sentences, action verbs, "you", a few "!",
  no slow YouTube opener, no passive voice, US spelling and miles/feet/pounds. `hooks` gives nine patterns.
- **Living worlds:** grass grounds grow thousands of swaying blades with wild flowers (`tufts: false` or
  `tufts: { n, clear }`, `wind: 1.6` for a gusty day), clouds drift across the sky all film, water has crossing waves,
  sparkles and a foam edge, and boats bob on their own waterline.
- **Acting:** a speaking character bounces and rocks with the words (`meta.energy`, 1 by default, 0 = still), and
  walking or running feet kick up dust on dirt, sand, snow, roads and stone (`dust: '#hex'` on a set, `dust: null` off).
- **Cartoon sounds:** `zip slideup slidedown squeak bonk tada cash` for gags, reveals and money beats.
- **New drafts** from `new.py` start with quick cuts (`pace 1.45`), bigger camera moves (`camSpeed 1.9`), zoom punches,
  and a caption pulse (no host).

## Pace and angles (Dec 2026)
- `meta.pace: 1.45` cuts every longer shot on spoken words into quicker shots of the same moment from new angles
  (wide, extreme close-up, low, side, dutch, high, pull-back), mixing hard cuts and whip-snaps. `cover: false` keeps a
  shot whole; `angles: ['side', 'dutch']` picks the angles for one shot, `meta.angles` for the film; `subject: [x, y, z]`
  says what to aim at (otherwise where the shot looks). Inside rooms the camera stays inside the walls.
- The same angles are camera presets: `S.cam.wide | low | macro | high | dutch | side | pull | spin | fpv({ target, yaw, d })`.
  `fpv` flies low through a crowd, `spin` swings half round the subject, `low` is the hero angle.
- `meta.pulse: .025` bumps the picture on every caption chunk (more on `meta.hot` words). 0 turns it off.
- Graphic shots push in and drift on their own.
- `python3 origin3d/make.py projects/<slug> --shots` lists every shot (start, length, size, set, angle) and the notes.
- Aim automatic angles at a character, not at empty ground: drone and map-like shots get `cover: false`.
- `meta.camSpeed: 1.7` makes every camera move travel further (1 = gentle); `speed: 1` on one shot calms it.
- `meta.punch: .1` is a quick zoom punch-in on `meta.hot` words.
- Speed lines and a zoom-blur burst appear on their own when the camera moves fast, and at the start of crash, fpv and
  dolly-zoom moves (`meta.speedLines: 0` turns them off).
- Split screen: `{ at, split: [{ set, A, B }, { set, A, B }] }` shows two places at once, one above the other.
- `meta.fx` can throw things at the viewer: `fly:bag`, `fly:coin`, `fly:paper`, `fly:star`.
- Rooms keep every camera inside their walls (`inside: false` on a shot turns it off).


## Lessons from the first nine remakes (Dec 2026) — read before every new short
These are the mistakes that cost a re-render. Check each one on the sheet before rendering.

**Camera**
- Never put a camera inside or right behind something: a tree, a hill, a tower, a fence, a crowd, a sign's pole.
  Before a close shot, check what stands between the camera and the subject (people stand at their `pos`; crowds fill
  `center` ± `spread`). Drone paths must stay above hills (the Great Wall's hills are up to ~2.4 m).
- In a 9:16 frame the horizontal view is narrow (about 25° at fov 44): at 5 m only ~2.3 m across fits. Put a group
  within ±1 m of the centre, or pull the camera back.
- Aim close-ups at a face (y ≈ 1.5 for a 2.4 m character, ~3.5 for a rider on an elephant), never at the space between
  two people. Automatic angles aim where the shot looks; give `subject: [x, y, z]` when that's empty ground.
- Fast drones over open ground blur into one colour. Keep drone legs short (≤ 10 m in 2–3 s) or use `speed: 1`.
- Turn `cover: false` on drones, maps-like wides and the loop shot; let the automatic coverage cut the talky shots.
- The loop shot: start where the first shot starts (same target, direction and distance) and move the same way.

**Overlays and text**
- Stamps, confetti and flying things now stop at the next change of place automatically; keep stamp words short
  (≤ 10 letters) so they don't run off the screen.
- Speech bubbles wrap onto three lines, but keep them to a few words — the captions carry the full line.
- Graphics: keep titles in the middle 80 % of the width; the top-left corner is the place tag's, the bottom third is
  the caption's. Don't repeat in a graphic what the place tag already says.
- Hold a graphic 1.5–2.5 s. Longer graphics are what pull "pixels moving" below 15 % — cut back to 3D.

**Script and sound**
- A word used as a cue (`at: 'word'`) that is spoken twice picks the first one; make.py prints a note — use seconds.
- Sound names are checked before rendering (make.py stops on an unknown name). `wind`, `night`, `room`… are
  ambience beds for sets, not sound effects. New sounds go in `audio.py` → `S(kind)`.
- 30–59 s: if tightening (`tighten.py --speed 1.08`) leaves a voice under 30 s, run `--speed 1.0 --pause .35`.

**People**
- Keep real people generic (no portraits of real faces); draw the costume of the era instead (crown, top hat).
- Animals: horse (with `rider`), elephant (with `rider`, `armor`), reindeer, dog, cat, bird — `animals: [{ kind, pos, h, act }]`.
- Crowd looks: `old`, `1600s`, `1930s`, `modern`, `roman`, `legion`, `punic`, `persian`, `hoplite`, `runners`.
- Arms `bow` draws an archery bow — for bowing use `pose: 'bow'` with `arm: 'hang'`.

## Viral kit (Dec 2026) — use on every new short
- `meta.hook: 'IT NEVER HAPPENED?'` — a big bold question over the first 1.6 s (2–6 words; it splits into two even
  lines and fades in, so the loop still matches). `meta.hookB` — a second opening for an A/B test:
  `make.py projects/<slug> --variant B` redraws only the first 3 s and reuses the rest (about a minute).
- `meta.rehook: [seconds or word, 'BUT…']` — at the twist, about 40 % in: a white flash, a punch-in and a slanted red
  banner (2–3 words).
- `meta.pops: [[seconds or word, '490 BC', 1.3], …]` — key numbers and names pop up as chunky 3D letters, top third.
- `meta.look: 'ancient' | 'war' | 'cold' | 'fifties' | 'night' | 'warm'` — one colour grade for the whole short.
- Risers and impacts are added by themselves before each graphic, split screen, title scroll, re-hook and pop
  (`meta.autoHits: false` turns them off; hand-placed sounds within 0.3 s win).
- Every full render also writes `out/<slug>-thumb.jpg` (`meta.thumbAt`, `meta.thumbText`, else the hook) and
  `out/<slug>-post.md`: title, description (`meta.description`), the pinned-comment question (`meta.question` —
  always set one: it brings comments without breaking the loop), sources and the channel's hashtags. Never posted
  automatically.
- Voice pace: remakes are tightened with `tighten.py --speed 1.12` (about 3.4 words a second, Rick's pace); if that
  leaves under 30 s, use `--speed 1.0 --pause .35`.
- The loop sounds seamless too: music loops on whole beats, every sound wraps round the end, ambience doesn't dip.
- After a short is posted: the owner's retention graph → `python3 origin3d/retention.py projects/<slug> <drop times>`
  → fix the cause and add the lesson to "Lessons" above.

## More viral kit (Dec 2026)
- `meta.coldOpen: [seconds, .45]` — the payoff frame flashes for a moment, then a rewind (arrows, scan lines) and the
  story from the top. The voice is not moved. Costs a little loop seam; use it when the payoff is visual.
- `meta.waitFor: [from, reveal, 'WAIT FOR IT']` — a corner badge (under the logo) whose bar runs down to the reveal.
- `meta.light: [[when, 'lightning' | 'sunburst' | 'flicker' | 'dark', seconds], …]` — light that changes in a shot.
- `meta.foreground: 'leaves' | 'grass' | 'rope' | 'crowd'` — soft shapes drift past the lens in outdoor wide shots.
- `meta.cameo: { set, pos: [x, y, z] }` — **the channel's running gag: the same orange cat hides in one shot of every
  short.** Put it somewhere a sharp-eyed viewer can find it (not in the middle). Mention it in the pinned comment now
  and then ("Did you spot the cat?").
- Music drops out for half a second before the re-hook, the first pop and the wait-for-it reveal (`meta.dropouts: false`).
- Mouths follow the voice's real loudness (make.py writes `build/env.json`), not just the word timing.
- New checks in `--shots`: "no big face in the first frame" and "N s with no surprise" (more than 8 s without a new
  place, a graphic, a split screen, an effect, a pop, the re-hook, a light change or a freeze).
- Series: every short has `meta.series` + `meta.part` (plan in `content/series.md`); every 5 parts → a long-form video:
  `python3 origin3d/longform.py out/<name>.mp4 "Title=projects/<slug>/out/<slug>.mp4" … --title "…"` (writes the
  chapters next to it).
- Hook tests: `meta.hookB` + `--variant B`; log results in `content/ab-tests.md`.

## Quality autopilot (Dec 2026)
- **Blocked views**: `--shots` warns when something solid (a prop, a hill, a painted part of a character card) stands
  in the front 60 % of the way between the lens and what the shot looks at. Automatic angles that would be blocked are
  replaced by the next angle, or skipped.
- **Captions dodge faces**: each caption chunk checks where the faces are and moves down, up or to the bottom if its
  band is taken (`meta.capDodge: false` turns it off). The check still reports the tight close-ups it can't clear.
- **Natural acting**: every character blinks on its own irregular rhythm (1.8–4.6 s, sometimes a double blink) and
  breathes slightly, out of step with the others.
- **Crisper encode**: light sharpening + adaptive quantisation (less banding in dark skies and gradients).
- **Quality score** after every full render: 100 minus deductions (motion, still frames, loop seam, frame problems,
  blocked views, gaps without a surprise, repeating shots, no hook, no pinned question, length). A ≥ 90, B ≥ 80,
  C ≥ 70. Each render adds a row to `content/quality-log.md` — **read its last rows before starting a new short and fix
  the most common reason first.** Aim for A; don't send a short below B without saying why.
- Faces counted as "cut by the edge": 12–70 % outside. A sliver at the edge reads as someone passing by.

## Blender props (Dec 2026)
Detailed 3D props are built in **Blender in the cloud** (GitHub Actions) and used in any set like a built-in prop:
`['model', [x, 0, z], { name: 'temple', scale: 1, rot: .5 }]` (`toon: false` keeps Blender's own materials,
`ink: false` drops the outline, `spin: .3` turns it slowly). The engine loads every model listed in
`origin3d/assets/models/index.json` before the sets are built and draws them with the same toon shading and ink.
- **Ready now** (size at scale 1 → a good scale in a 9:16 set):
  `temple` Doric temple 10 × 15 m · `amphora` clay jar 1 m · `trireme` war galley 16 m (.5 far) · `trojan_horse` on
  wheels 7 m (.8) · `liberty` robed copper statue with torch on a pedestal 14 m (.5) · `terracotta` clay warrior 2 m (.9)
  · `radarange` 1940s microwave 1.8 m · `bugle` 0.5 m (2) · `stone_bridge` Roman 3-arch bridge 12 m (.6) ·
  `hoplite_shield` red round shield with a Λ 1 m.
  **Ancient:** `legion_standard` eagle standard 3 m · `chariot` 3.5 m (put an engine horse in front) · `mountain_pass`
  cliffs 24 m with a 5 m gap (.6) · `burial_pit` earth corridors 16 × 12 m (.5; stand terracotta warriors in it) ·
  `castle_tower` 12 m (.6) · `sailing_ship` 18 m (.5).
  **1900s–1940s:** `board_game` generic property game with dice, money, houses 0.8 m (2) · `rivet_gun` (3) · `bomber`
  generic four-engine WWII plane, 22 m wings (.35) · `conveyor` 6 m with crates (.7) · `factory` brick, sawtooth roof,
  18 m chimney (.45) · `projector` 1920s on a tripod 1.6 m · `film_reel` (2) · `steamboat` river paddle boat 14 m (.55)
  · `car_1920s` (.9) · `radio_mic` 1930s floor mic 1.6 m · `tent` army tent 3 m · `lantern` (3) · `flag_pole` 7 m.
  Small props need a big scale or a macro shot; place them on the side of the frame so they don't hide faces.
- An era `look` (sepia, etc.) tints models too: a green statue reads beige under sepia — drop or soften the look for that shot.
- **Make a new one:** add a function to `animate/blender/props.py` (Blender primitives, metres, standing on z = 0 in
  Blender = y = 0 in the engine; plain colours — the engine redraws them) and add it to `PROPS`. Then run it in the
  cloud: Actions → Blender → Run workflow → script `props.py`, args `<name>`, save `yes` — or put `props.py` in
  `animate/blender/queue.txt` and push. The model lands in `origin3d/assets/models/` on main by itself; pull, then use it.
- Use Blender for things the built-in boxes can't make well: temples, ships, statues, vehicles, landmark buildings,
  detailed furniture. Keep each under ~1 MB. Characters stay 2D cards — that is the style.
- Blender can't run in Claude's session: write the prop function, push, let the workflow build it, pull, test a still.

## Remotion hero shots (Dec 2026)
`animate/remotion3d/` renders a Blender prop as a 3 s 3D reveal: high wide start → swings round → pushes in to eye level,
toon shading + ink outline (same look as the engine), a title that pops in at 0.33 s. Composition `PropReveal`
(props: `model`, `title`, `ground`, `sky`). The camera is set from the model's size, so every prop in
`assets/models/` works with no tuning. Good grounds: sand `#d8a860`, sea `#3f7fa8`, grass `#5a8a5a`, floor `#c9b48a`.
Cloud: Actions → Remotion → Run workflow (composition, props JSON, size) → "remotion-output"; or a line
`PropReveal {"model":"liberty","title":"…","ground":"#5a8a5a"}` in `animate/remotion3d/queue.txt`, pushed to main.
New React scenes: add a component in `src/` and a `<Composition>` in `src/Root.tsx`; WebGL must use `--gl=swangle`
(no graphics card in the cloud — `swiftshader` fails there).

## Quality pass: characters, backgrounds, everything (Dec 2026)
Built into the engine — every new render gets it with no story changes:
- **Painted surfaces:** every 3D object (toon material) carries world-space paint grain in three sizes and darker grime
  where a wall meets the ground. Big walls and floors no longer read as flat plastic. Off for one material:
  `toon(c, { grain: false })`; strength in `lib.js` → `GRAIN`.
- **Masonry:** `masonBox(parent, w, h, d, colour, pos, ink, kind)` draws the sides as `stone` blocks, `brick` courses,
  rammed `earth` layers or `planks` — mortar lines, a lit top edge, every block its own shade. Used by `greatwall`
  (stone, or earth with `earth: true`), `colosseum`, `mesa`, `crate`, `fireplace`; `house` takes `{ mason: 'brick' }`.
  New stone/brick props: use `masonBox`, never a plain `box`.
- **Character volume:** heads get a soft cel shadow on the lower side, a highlight on top and warm cheeks; the body
  always keeps a shadow side and a rim light, even with the sun behind the camera; a dark contact shadow sits right
  under the feet, so nobody floats.
- **Mist** cards fade out as the camera comes within ~20 m, so `weather: 'mist'` is haze in the distance and never
  whites out a shot.
- **Speed lines / zoom bursts** keep the middle of the frame sharp (the subject stays readable) and start further out.
- Full toolbox for a short: the engine (characters, sets, camera), **Blender props** for landmarks and objects, and
  **Remotion `PropReveal`** for 3D hero shots, intros and thumbnails.

### Quality pass, round 2 (Dec 2026)
- **Crisp finish:** the glow now comes only from real highlights (no grey haze over the darks), then a contrast + colour
  pop (`meta.pop = [contrast, saturation]`, default `[1.08, 1.16]`; skipped when an era `look` is set).
- **Sharper backgrounds:** default background blur `dof` .55 (was .9) with a smaller blur — the world reads, the
  subject still pops. Use `dof: .9` on a shot only for a deliberate portrait look.
- **Hand-painted grounds** (`textures.js`, 1024 px): cobbles are irregular stones with dark gaps and a lit top; grass
  has light/dark clumps, ~2800 blades and a few flowers (`flowers: true` for more); dirt has pebbles with shadows and
  cracks; sand has wind ripples. Story colour options still work.
- **Town windows:** a cream frame, a sill, crossbars, curtains and a glint.
- **Cloth shading:** every torso gets a shadow side, a lit side, a shadow under the head and fold lines at waist and hem.

### Quality pass, round 3 (Dec 2026): characters, camera, backgrounds, text
- **Characters:** a white shine in every pupil (all open-eye expressions), outlines 12% bolder (`INKBOLD` in chars.js).
- **Camera:** a shot whose camera would sit still gets a slow 7% push in (`hold: true` on a shot keeps it dead still);
  every hard cut (no `tr`) lands with a small punch in over 0.2 s (`meta.cutPunch: false` turns it off).
- **Backgrounds:** a town set gets people walking in the distance (two lanes behind the action, dressed for the town's
  era: old/village → old, 1860s, 1930s, modern, dutch → 1600s, ottoman → persian; `townEra` to choose, `townLife: false`
  to turn off) and every day/dusk sky gets a few birds (`birds: false` to turn off).
- **Text:** gold (`meta.hot`) words pop 22% bigger with a small tilt and a burst of gold lines for 0.35 s.
- Test: `node test/origin3d.test.mjs` now also draws real frames of finished shorts, so a set that fails to build fails
  the test.

### Clarity (Dec 2026, the owner: "why are parts blurry?")
Every short is sharp by default now:
- No background blur: `style.json` `dof: 0` (it was 0.9 — the main cause of soft backgrounds and soft background
  characters). A single shot may still ask for `dof: .3` for a deliberate portrait look; never set `meta.dof`.
- The soft foreground blobs are off: `meta.softForeground` only when a shot really needs leaves past the lens.
- Motion blur only on very fast moves, with a short shutter (no ghosted crowds); zoom-burst trails are faint.
- Film grain 0.045 (was 0.07).
- Check stills for softness before a full render: faces in the back row and buildings must be crisp.

### The master prompt in the engine: `meta.master: true` (Dec 2026)
The Rick's Clips master prompt (content/research/ricks-clips-study.md → "What this changes for us") as one switch:
~78 % of shot changes become 0.3 s cross-dissolves (whips and zooms too; titled scroll/page transitions stay), no speed
lines, no cut punch, a gentle word punch (≤ .04) — smooth moving shots instead of shakes. With it: every shot moves,
about 23 shots a minute, low and wide angles, one or two long journey moves, a light change in the last act
(`meta.light` near 80 % of the length), captions one or two words at ~70 % height, sharp pictures. Use it on every new
2.5D short.

### Round 4 (Dec 2026): Rick's clip camera and super realistic detail
- `film.js` adds a beat pulse to every shot's own camera: a 4% zoom (through fov) on each spoken word that starts a new chunk (at least .38 s apart), fading in .22 s, plus a 6% punch that settles right after each cut. Turn it off with `meta.rick: false`, or tune it with `meta.rick: { beat, beatDur, cut }`.
- Detail: supersampling 1.5x by default (was 1.25), a 5-step toon ramp (softer, rounder shading), 2048 shadow maps with a normal bias (crisp contact shadows without acne), and a slightly stronger final unsharp in `make.py`.
