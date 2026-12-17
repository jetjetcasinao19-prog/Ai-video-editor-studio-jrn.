---
name: stick-figure
description: Makes a code-animated stick-figure explainer reel (9:16, 30 to 45 s) from a question or topic, built to go viral with a US audience. A bright cartoon world with thick outlines, stick people with big white heads, hair, hats, outfits and big expressions, city streets, cars, nature, animals, weather and money, constant action and camera motion, word-by-word highlighted captions, an energetic cartoon narrator, music and cartoon sound effects, all generated in code and timed to the voiceover word by word. Use when the user runs /stick-figure or asks for a stick-figure, stickman or cartoon "what if" / "why" explainer.
---

# /stick-figure

```
┌──────────────────────┐
│ ☀  ☁   🏢🏢   ✈        │  skies, skylines, brick shops, mountains, birds
│    ◯     ◯            │  stick people: hair, hats, outfits, glasses,
│   /|\ ┌─TAXI─┐        │  mustaches, 20+ expressions, lip-sync, blinking
│   / \ ◎══════◎        │  cars with spinning tires, roads, rain, money
│   every TAXI          │  word-by-word captions, spoken word lit up
└──────────────────────┘
```

Two worked examples come with it:
- `engine/template`: "What if pirate eye patches had nothing to do with missing eyes?" (ship, sea, below deck; 29 s).
- `engine/examples/yellow-taxi`: "Why is every taxi in New York yellow?" (21 shots: city streets, 1915 Chicago, a car lot, a university, a color test, City Hall, a split-screen crash; 44 s). No host: the story's own people carry every shot (a New Yorker, the cop, Hertz, a 1915 passer-by, a rider, the student, the professor). **Copy this one for new reels**: it uses the whole kit.
- `engine/examples/yellow-taxi-folio`: the same reel as it was with Folio as host. Kept only for reference and so the change can be undone.

## No main character (owner's rule, Dec 2026)
New reels have **no recurring host or mascot**. Each shot is carried by the people of that story (built with `drawStick` and a cast look made with `P({...})`) and by the world itself. Pick whoever fits the moment: the inventor, a customer, a passer-by of that era, a scientist. Give each era its own clothes so the viewer reads the time period at a glance.
- Folio (`web/folio.js`, `drawFolio`, `FHOLD`) stays in the kit only because the gaits live in that file and old reels use him. Don't put him in a new reel unless the owner asks for him again.
- `engine/examples/folio-sheet.js` still renders his old turnaround sheet.

## Realism kit (round 3)
- **World** (`world.js`): `window.REAL = { line: .4, ink: 'rgba(24,18,30,.55)' }` sets how thin and soft object outlines are (`line: 1` is the old thick cartoon ink). Buildings, roads, sidewalks, cars, trees, grass, mountains, skies and street furniture draw with real light: key light, cast and contact shadows, textures (brick, concrete, asphalt, bark), glass reflections, car-paint gloss and aerial haze (`drawSkyline(..., { fog, hazeCol })`). Helpers: `softShadow`, `texture`, `glossOver`, `glassFill`, `tone`, `vband`, `hband`.
- **Clouds** (`lib.js` `drawCloud`): volumetric, lit from above with a flat grey underside.
- **People** (`chars.js`): `window.CHAR = { clothes: true }` dresses every stick person: sleeves and trousers in the outfit's colours (suit, labcoat, uniform and hoodie use the jacket colour; a dress shows bare arms; a tee has short sleeves), skin-coloured hands, bigger shoes, cloth folds and a lit, shaded head. Per person `clothes: false` brings back the bare stick limbs. Silhouettes stay plain.
- **Dead air** (`tools/deadair.py`): `make.sh` shortens every pause in the voice-over longer than 0.16 s to 0.10 s (and trims the ends), with short crossfades. `DEADAIR=0 ./make.sh ...` turns it off; `align.py` then re-times the shots and captions to the tighter take.
- **Editing** (`main.js`): every shot slowly pushes in (`breathe`), and every hard cut lands with a small settle punch (`cutPunch`); set them per reel with `window.EDIT = { breathe: .03, cutPunch: .06 }` or per shot. New transitions for a shot's `tr`: `spin` (fast roll and zoom through the cut), `whipUp` (vertical whip) and `smash` (a white hit and a shake on the new shot), next to `cut`, `whip`, `zoom` and `flash`. Mix them: whips for time jumps, `smash` for a punchline, `spin` for a twist.

## Movement: walk, run, jump
Gaits work for `drawStick` (pass `gait: walk(t)`; `drawFolio` takes them too): `walk`, `strut`, `sneak`, `run`, `sprint`, `scramble`, and `jumpPose(k)` (anticipation squat, air, landing squash; k 0..1). Legs scissor with a knee bend on the swing, the body dips at each contact, arms counter-swing, runners lean forward. Move the figure at the speed the cycle suggests (walk about 250 px/s at s 800, run about 450, sprint about 700) so the feet don't skate, . The old `walkLegs`/`walkArms` swung both legs the same way; they now call the new gait.

## Camera (fast "Rick's clip" moves) — `web/camera.js`
Build each shot's camera from parts: `camAdd(base, camHand(t), camCrash(lt, at), camKick(lt, [hits]), ...)`.
- `camKeys(lt, [[t, {x,y,z,r}], ...])` keyframed moves; `camFollow(x, y, vx, { lead, z })` tracking shots that lead the runner.
- `camCrash` crash zoom that holds; `camPunch` in-and-out punch; `camDutch` dutch tilt; `camOrbit` a fake orbit (fast arc + roll, sells depth through parallax); `camCrane` rise or drop; `camWhip` in-shot whip; `camKick` impact shake.
- `camVertigo` dolly zoom (pass `.bg` to the backdrop layers, `.fg` to the action); `rackFocus(ctx, amt, fn)` soft background; `fgWipe` a pole sweeping across the lens; foreground layers at depth above 1 (`applyCam(ctx, cam, 1.3)`) for over-the-shoulder shots.
- Rule: no shot without a move. One big move per shot (track, orbit, crash, crane, vertigo) plus handheld drift and kicks on the hits.
- **Auto Rick's clip camera (round 4, Dec 2026, on by default).** On top of each shot's own camera, `rickCam` adds a move per shot from a rotation (push, punch, pan, pull, tiltup, punch, tilt, push, pan: never the same twice in a row), a 3.5% zoom bump on every caption chunk that fades in .22 s, about 2 px handheld and a tiny roll. It zooms onto the head line (y 1150) so a push never drops a face behind the caption, and it works through `applyCam` depth, so near layers move more than the sky (parallax) and everything stays sharp vector. Per shot: `move: 'pull'`, `focus: [x, y]`, `rick: false`. Per reel: `window.RICK = { push, pull, punch, pan, tilt, beat, hand, moves, focus }`. New transition `'shake'` (jitter plus blur plus zoom on both sides of the cut), like the reel's whip and zoom cuts.
- **Clarity (round 4):** softer glow (.24) and grain (.045), frames grabbed at JPEG .97, final encode crf 15 with `-tune animation` and a light unsharp.

## Brand Origins reels (Dec 2026) — `web/brand.js`, `tools/brand2stick.js`
The eleven Brand Origins stories (`animate/projects/<slug>-o3d/story.js`: PlayStation, Lamborghini, Nokia, Samsung,
Adidas/Puma, Coca-Cola, Pepsi, Toyota, Corn Flakes, Pringles, Slinky) play in this skill as stick figure reels.
- `node tools/brand2stick.js [slug ...]` (NODE_PATH = the kit's node_modules) writes `examples/brand-<slug>/`: the story as
  it is, the approved voice (`audio/vo.mp3`, used as is by make.sh) with its word timings, `script.json`, and
  `audio/cues.json` for `template/brandaudio.py` (music by the story's era and moods, its sound list, whooshes on cuts).
  Edit the story, never the generated example, then re-run the tool.
- `web/brand.js` draws each set in true perspective with the stick kit's painter: textured rooms with window light, towns
  of real boxes with lit windows, mountains that turn with the camera, haze, contact shadows and depth of field. The
  story's camera moves (crash, orbit, drone, push, low, high, side, dutch, spin, fpv, over the shoulder, follow) are the
  2.5D studio's own, and the Rick's clip camera adds its beat pulse and handheld drift on top (strong moves keep only that).
  A close camera widens its lens just enough to keep a whole head in frame; someone right by the lens becomes a soft dark
  shoulder; speech bubbles stay on screen.
- People are stick figures dressed from the story's `who` (suit and tie, hats, glasses, hair colour); expressions, arm
  poses, props, hops and double takes come from each `act`. No main character or host is added.
- Picture cards (`brandkit.js`, `gfx.js`) and sets (`brandlib.js`) are copied from the 2.5D studio by
  `node tools/brand_sync.mjs`; re-run it after changing `animate/origin3d/library.js`, `graphics.js` or the brand kit.
- Models (car_1920s, factory, conveyor, stone_bridge, slinky, slinky_arch, staircase, warship) draw as Blender pictures from
  8 sides when `web/models/` has them (Actions → Blender → `sprites.py`, save: yes, on main), else as drawn stand-ins.
- Render: Actions → "Render stick-figure reels" → reels `brand-lamborghini brand-nokia ...`.

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
ENGINE="$SKILL_DIR/engine"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -x "$KIT/.venv/bin/python" ] && [ -f "$KIT/models/kokoro-v1.0.onnx" ] || bash "$KIT/setup.sh" --voice   # ~1 GB of voice models, once
PY="$KIT/.venv/bin/python"; export NODE_PATH="$KIT/node_modules"
```
Needs ffmpeg (with rubberband for the cartoon voice), Node and Python 3.9+. See an example: `cp -r "$ENGINE/template" ~/reels/taxi && cp -r "$ENGINE/examples/yellow-taxi/." ~/reels/taxi/ && bash "$ENGINE/make.sh" ~/reels/taxi`.
**Cloud session / no Playwright Chromium:** set `CHROME` to a Chrome or chrome-headless-shell binary (for example `export CHROME=$(ls /opt/pw-browsers/*/chrome-headless-shell | head -1)`); `render.js` uses it.

## How it fits together
A reel is one folder:
- `script.json`: the voiceover, one sentence per entry. `captions.json`: text swaps for captions (`{"nine percent": "9%"}`).
- `web/shots.js`: the shot list. `SHOTS.push({ start, end, tr, grade, draw(ctx, lt, t) })` in voiceover seconds; `lt` = time inside the shot. `tr` = transition out: `'whip'`, `'zoom'`, `'flash'` or `'cut'`. `grade` = this shot's look (below). Optional `window.CAPTION` at the top (below).
- Engine files (copied from the template, shared by every reel):
  - `lib.js` easing, keyframes `kf`, shapes, text. `env.js` sky, sun, clouds, sea, ships, deck, barrels, cannon, lantern.
  - `chars.js` the stick rig `drawStick` with hair, hats, outfits, faces, accessories, held props (`HOLD`), money (`drawBill`, `drawCoin`).
  - `world.js` the world kit: skies, skylines, brick buildings, streets, roads, cars, street furniture, trees, grass, mountains, rocks, boats, animals, weather, crowds.
  - `fx.js` pop text, speed lines, impacts, confetti, dust, exhaust, camera kicks, punch zooms, bubbles, `layer()`.
  - `folio.js` the gaits (and the retired host Folio); `camera.js` the camera moves.
  - `main.js` transitions, colour grade, glow, vignette, grain, captions.
- `audio.py`: the sound for this reel, built from `sfxlib.py` (SFX + music beds + mix).

`make.sh` makes the voice, aligns every word (`audio/words_new.json`), mixes the sound, renders the shots in parallel (one worker per core) and writes `<folder>/<folder name>.mp4` at -14 LUFS.

**Timing:** `audio/words_ref.json` is the voice the shots were timed against. When the voice changes but the words don't, `make.sh` warps the shots onto the new take, so a new recording needs no edits. If the script changes, delete `audio/words_ref.json` (the next take becomes the reference) and re-time `shots.js`.

## The crew rules (viral quality — follow them for every reel)
**Script (writer)**
- US audience: US English, US places, dollars, miles, feet, football fields, school buses. Present tense, active verbs, short lines, "you".
- Hook in line 1, said on frame 1: the surprising claim in 4 to 9 words plus a 2 to 4 word twist ("Every taxi in New York is yellow. And it's the law!"). Never open on a date or a name.
- A turn word every 8 to 10 s ("But...", "And here's the crazy part.", "The winner?") so there is always a reason to keep watching.
- 110 to 140 words, 30 to 42 s. Write `!` and `?`: the voice reads them with energy. Spell numbers as words in `script.json` and swap them back in `captions.json`.
- Payoff answers the hook, then the last line runs into the first so the reel loops ("That's why every taxi in New York..." → "Every taxi in New York is yellow.").
- Facts: check every claim with two sources and hedge legends ("The story goes..."). Show the script to the user before animating.

**Voice (voice engineer)**
- Default: the owner's narrator, a 50/50 blend of Kokoro Michael + Puck (`am_michael:.5,am_puck:.5`, US English) at 1.1x with presence EQ, punchy compression and tight line gaps. **No pitch shift**: the owner turned the pitched-up "hyper cartoon" voice down (`--cartoon` adds it only if asked; `--plain` = no processing). Other US voices: `am_michael`, `am_puck`, `am_fenrir`, `am_eric`, `am_liam`, `af_heart`, `af_bella`, `af_nicole`.
- The user's own recording or ElevenLabs beats a free voice: pass the file to `make.sh`.

**Direction and animation (director, animator)**
- A new setup every 1.5 to 3 s; 15 to 20 shots for 40 s. Something moves in every shot from its first frame: cars drive, people walk, pigeons scatter, flags wave, rain falls. No talking heads standing still.
- Each beat has an action, a reaction and a sound: a slam gets `impact()` + `kick()` + `punchZoom()` + a stamp sound.
- Faces act: change the expression on the key word (`eyes: 'shock'`, `mouth: 'jaw'`, `flush: 'red'`), and give main characters `live: <seed>` (blink + breathing). Use `talk: true` when a character is "saying" the narrator's line (cop, mayor, host).
- Vary shots: wide (place) → medium (people) → close-up (reaction) → insert (object). Never three of the same size in a row. Use `layer()` for a blurred background behind a close-up.
- Show the period with the grade: `grade: { sepia: .55, sat: .9 }` for the past; colour comes back when the story turns.
- Big words on screen are rare and short (`popText`, 1 to 3 words: "BY LAW", "1915", "YELLOW!"). The caption already says the rest.
- Keep faces and key props out of the caption band (y 1250 to 1420) and inside the safe area (x 100 to 980, y 220 to 1500). Main characters: feet near the bottom, head above y 1200.
- Loop: the last shot is the seconds just before the first shot (see `hookScene` in the taxi example).

**Sound (sound designer)**
- Every cut gets a whoosh, every hit a hit, every reveal a stinger; ambience under every location (city, rain, wind, projector).
- Cue times in `audio.py` are in the reference voice's seconds (`audio/words_ref.json`); `Mix` warps them onto a new take automatically, like the picture.
- Music changes with the story: `ragtime()` for the old days, `funk()` for now (`minor=True` for trouble), `tension()` before a reveal, `stinger()` on the answer. `Mix.write()` ducks the music under the voice and prints the levels: aim for music 12 to 16 dB under the voice.

## Steps
1. **Script** (rules above). Show it to the user.
2. **Folder.** `cp -r "$ENGINE/template" <reel> && cp -r "$ENGINE/examples/yellow-taxi/." <reel>/`, then delete `<reel>/audio/*` and replace `script.json`, `captions.json`.
3. **Voice.** In the folder: `"$PY" "$ENGINE/tools/tts_kokoro.py"` (or the user's file, or `tts_elevenlabs.py`), `cp audio/vo_kokoro.wav audio/vo.wav`, then `"$PY" "$ENGINE/tools/align.py" audio/vo.wav` and read the word times in `audio/words_new.json`.
4. **Shots.** Rewrite `web/shots.js` against the word times (start a shot ~0.1 s before its first word).
5. **Stills.** `node "$ENGINE/tools/render.js" stills 1.5,4.2,9.0` writes `stills/`. Look at the busiest moments and at every key word; fix them before a full render.
6. **Sound.** Rewrite `audio.py` against the word times.
7. **Build.** `bash "$ENGINE/make.sh" <reel>` (keeps `audio/vo.wav`; pass `kokoro`, `elevenlabs` or a file to replace it). `AUDIO_ONLY=1` remixes the sound without re-rendering. A 40 s reel renders in about 3 minutes on 2 cores.
8. **Check** frames from the mp4 (`ffmpeg -ss <t> -i x.mp4 -frames:v 1 f.jpg`) and the loudness, then **hand over** `<reel>/<name>.mp4`.

## The kit at a glance
**Characters** — `drawStick(ctx, { x, y, s, flip, t, ... })`. `P({...})` in the taxi example sets `hat: 'none', belt: false` (the default hat is the pirate bandana).
- `hair`: `spiky` `part` `slick` `curly` `afro` `ponytail` `bun` `long` `mohawk` `bald` (+ `hairCol`).
- `hat`: `bandana` `sailor` `captain` `cap` (`capText`) `cowboy` `top` `bowler` `beanie` `crown` `hardhat` `chauffeur` `police` `grad`.
- `outfit`: `suit` (`jacket`, `tie`) `labcoat` `hoodie` (`logo`) `uniform` `dress` `tee`; or `cols` stripes. `shoes`, `glasses` (`round` `square` `shades`), `mustache` (`walrus` `handlebar`), `beard`, `freckles`, `earring`, `blush`, `rim` (rim light colour).
- `face.eyes`: `normal` `wide` `shock` `happy` `closed` `squint` `angry` `half` `smug` `heart` `star` `dollar` `cry` `spiral` `x`; `face.mouth`: `smile` `grin` `teeth` `flat` `frown` `smirk` `o` `shout` `jaw` `tongue` `wavy` `talk`; `browUp`, `browAng`, `browOne`, `look`, `blink`, `flush: 'red'|'green'|'blue'`.
- `live: seed` (blink + breathe), `talk: true` (lip-sync to the narration), `squash`, `lean`, `headTilt`, `bob`, `sil` (silhouette), `eyesGlow`.
- Poses: `arms`/`legs` angle pairs or `{ ik: [x, y] }`; `walkLegs(t)`, `walkArms(t)`, `POSE.handsUp`.
- Held props: `prop: HOLD.phone() | sign('TEXT') | bill(n) | whistle() | briefcase() | umbrella(col) | binoculars() | roller(col) | swatch(col) | gavel()`.

**World** (`world.js`)
- Skies: `drawSkyStops(ctx, SKIES.day|golden|sepia|night|storm)`, `drawStars`, `drawGodRays`, `drawFlock`.
- City: `drawSkyline`, `drawBuilding` (bricks, windows, `fireEscape`, `awning`, `sign`, `night`), `fillBricks`, `drawSidewalk`, `drawCurb`, `drawRoad` (`scroll`, `wet`, `crosswalk`, `cols`).
- Cars: `drawCar(ctx, x, y, s, t, { kind: 'taxi'|'sedan'|'old'|'fin', col, dist, dir, speed, driver, passenger, face, sign, lights, squash, tilt })`; `drawWheel`.
- Street: `drawStreetLamp`, `drawTrafficLight`, `drawHydrant`, `drawTrashCan`, `drawMailbox`.
- Nature: `drawTree`, `drawGrass` (`flowers`), `drawMountains`, `drawRock`, `drawRowboat`; plus `drawSea`, `drawSun`, `drawCloud` in `env.js`.
- Animals: `drawPigeon` (pecks, `fly`), `drawDog` (`run`), `drawBird`.
- Weather and money: `drawRain`, `drawSplashes`, `drawSnow`, `drawMotes`, `drawMoneyRain`.
- People: `drawCrowd(ctx, y, t, { n, s, seed })` walkers in varied looks (`CROWD_LOOKS`).

**Effects** (`fx.js`) — `popText(ctx, str, x, y, size, lt, at, { col, box, rot, out })`, `impact(ctx, x, y, lt - at, r, { word })`, `kick(lt, [times], amp)` → camera shake, `punchZoom(lt, at, amt)`, `speedLines`, `motionStreaks`, `confetti`, `dustCloud`, `exhaust`, `flashFrame`, `bubble` (thought bubble), `popMark('?'|'!')`, `layer(ctx, fn, 'blur(6px)')`.

**Look** (`main.js`) — every frame gets a colour grade, a soft glow on bright parts, warm/cool split toning, a vignette and grain. Per shot: `grade: { sat, contrast, sepia, bright, warm, glow, vignette }`; for the whole reel `window.GRADE = {...}`. Captions: `window.CAPTION = { hi: '#7dff6b', emph: ['yellow', 'taxi'], emphCol: '#ffd23a', size, y, upper, style: 'plain' }`. The spoken word lights up, numbers and `emph` words get their own colour, each chunk pops in with a small tilt.

**Sound** (`sfxlib.py`) — `whoosh thud pop boing chime ding sparkle tick clang horn old_horn screech crash ka_ching whistle gavel stamp drumroll cymbal party_horn sad_trombone scratch shutter riser splash_sfx paint_swish car_pass old_engine buzz projector wind rain city cheer crowd_gasp`; music `ragtime funk tension stinger`; `S = Mix(dur); S.add('sfx'|'music'|'amb', x, at, gain); S.write()`.

## Performance and known traps
- Never put `ctx.filter` around many draw calls: Chrome filters every call on its own and a frame takes minutes. Draw the group with `layer(ctx, fn, filter)` instead.
- Text inside the figure (units are fractions of `s`) must go through `utext()`: canvas rounds tiny font sizes.
- Patterns (bricks) are cached per canvas; draw them with `fillBricks`.
- The default hat is the pirate bandana: set `hat: 'none'` for anyone else.

## Style
- Captions: Poppins Bold with a thick dark outline, 1 to 2 words, lowercase, no punctuation (`capText()`; digits and `%` stay). No em dashes on screen.
- Bright saturated palette, ink outlines (`#221c22`), soft contact shadows, handheld drift, whip and zoom transitions with motion blur. An impact is a burst, a shake, a punch zoom and a sound.
