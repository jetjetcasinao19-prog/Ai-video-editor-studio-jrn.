# Rick's Clips (@ricksclips3000): what makes it go viral

Studied 2026-12-07 with `animate/study/study.py` (the new video-study tool) for the
**2.5D STICKMAN CARTOON** style.

## What could be watched from the cloud session

- **All 151 uploads**: titles, view counts and their order (yt-dlp channel list).
- **All 151 thumbnails** (public cover images, 1080×1920): looked at one by one,
  colours measured.
- **Not** the videos themselves. YouTube asks cloud servers to "sign in to confirm
  you're not a bot", and the tool does not get around that. The tool works on a
  downloaded file or on your own computer:
  `python3 study/study.py video <file>` gives the shot list, cuts a minute, camera
  moves, palette, loudness, sound hits and the voice-over's words a minute and hook.
- The pacing and voice notes under "The format" come from public write-ups. **Update,
  Dec 7, 2026:** the owner uploaded three of the top videos as files, so they were
  measured frame by frame — see "Frame-level study" below. Where the two disagree,
  the measurements win.
- **Update, Dec 8, 2026:** five videos measured (the three above plus *The Spike
  Effect*, his newest, and *The Instinct That Makes You Crash*), with new per-frame
  camera, cut, caption and sound measurements — see "Five-video deep study" below. It
  replaces the older numbers and corrects the cuts: most shot changes are dissolves.
  YouTube still blocks downloads from the cloud (Dec 8: 152 uploads, 70 original
  animations); more videos sent as files can be added the same way.

## The numbers

| | uploads | median views | videos with 5M+ |
|---|---|---|---|
| original stickman animations (plain titles) | 70 | 1.45M | 23 |
| reposts / memes (emoji, #shorts, "?" titles) | 81 | 0.55M | 6 |

- Best: *The Ancient Jar That Warned an Empire* (36M), *Why Perfect Railroads Don't
  Work* (33M), *The Job Nobody Wants in Japan* (19M), *Why Sailors Carried Storm Oil*
  (17M).
- **19 of the top 20 are among the 34 newest uploads**, all original animations. The
  channel went viral when it switched from movie clips and comics over game footage
  to its own stickman cartoons in 3D sets.
- Titles that win (median views): "The X That/Who …" 14.5M, "Levels of …" 10M,
  "Why …" 7.7M, "What if …" 7.3M, "X vs Y" 5.5M, "How …" 4.0M. Emoji/meme titles:
  0.67M. The top 20 average 5.7 words.
- Topics: strange history and everyday mysteries with a twist (an ancient jar, storm
  oil, a grave bell, a burglar who only moved furniture, a cart that stopped an army).
  The same lane as The Origin of Things.

## The look (from the thumbnails)

**Characters: big-headed stickmen**
- A huge round head, about a third of the body's height: plain white (sometimes skin
  tone), thick black outline, no ears, no nose.
- Face: two small black oval eyes and heavy short brows that carry the emotion. The
  usual face is deadpan or smug with half-closed lids. Angry is slanted brows and a
  red face. Surprised is round eyes and an O mouth. The mouth is a short line or an
  open D.
- Body: a small bean or capsule torso in one flat colour (a uniform, a coat, armour),
  thin black stick arms and legs, tiny round hands, small feet.
- Detailed hats and props give each character its role: a police cap, a pirate hat
  with a feather, a helmet, a top hat, a moustache.

**World: real 3D, cel-shaded**
- Cartoon 3D sets (castle walls, a ship deck, a casino, a railway, a prison) with
  outlined edges and bright, clean colours.
- Painted gradient skies with puffy clouds, the sun or the moon, soft depth of field.

**Camera:** low and wide (a wide-angle lens), close to the characters. A foreground
character fills half the frame, a second one stands behind. Dutch angles. The
camera keeps moving.

**Captions:** one or two words at a time in the middle of the frame (about 60% down),
bold white with a black outline, no box. A new word every beat sets the rhythm.

**Thumbnail colours (all 151):** brightness 0.47, saturation 0.42, contrast 0.28.
Main colours: dark brown #36221c, sky white #d9e0ed, grey #5d5852, skin #b29b8e,
orange #be5621, blue #548bc5.

## The format (public write-ups)

- 20–40 s, short enough to replay; replays count.
- Deadpan, dramatic narration. Voice is "80% of it".
- Story shape:
  1. an absurd opening line (the hook, in the first second)
  2. people reacting
  3. a "You see…" explanation
  4. a last line that flips the premise and leads back to the start (a loop)
- A new caption word on every beat; cuts and camera moves on the words.

## The voice (Dec 7, 2026)

- **Who:** the channel describes its host as "a regular guy who loves doing voiceovers", so
  the narration is most likely his own recorded voice, not a stock AI voice. No public
  source names a TTS voice. Tutorials that copy the style use ElevenLabs or record their own.
- **We don't clone it.** Copying a real person's voice without permission isn't okay, and a
  copied voice would make our videos look like his. We use a similar *kind* of voice instead.
- **What the kind is** (from the public write-ups; not measured, since the videos can't be
  downloaded from the cloud): an adult US male, deadpan and dry, a calm, low and even
  delivery, short sentences, a beat of silence before the punch line ("You see…"), never
  shouting, the joke in the timing, not the tone.
- **Candidates we have:** Kokoro `am_michael`, `am_onyx`, `am_fenrir`, `am_eric`, `am_puck`,
  `bm_george`, `bm_lewis` (free, on the machine), and Groq Orpheus `daniel`, `troy`, `austin`
  (Groq needs the model's terms accepted once at console.groq.com).
- **Measuring it:** a screen recording of one of his shorts, sent as a file, can be run
  through `python3 animate/study/study.py video <file>` for words a minute and pauses.

## Frame-level study of the three biggest videos (Dec 7, 2026)

The owner uploaded *The Ancient Jar That Warned an Empire* (36M), *Why Perfect
Railroads Don't Work* (33M) and *The Job Nobody Wants in Japan* (19M). Each was run
through `python3 animate/study/study.py video <file>` and looked at frame by frame.
The files themselves are not kept in the repository (they are the creator's work).

### Numbers

| | Jar | Railroads | Japan |
|---|---|---|---|
| length | 64.9 s | 65.3 s | 60.6 s |
| shots | 25 | 21 | 25 |
| cuts a minute | 22.2 | 18.4 | 23.8 |
| average / median shot | 2.6 / 2.5 s | 3.1 / 2.3 s | 2.4 / 2.4 s |
| longest shot | 6.6 s | 11.4 s | 6.5 s |
| shots where the camera moves | 100% | 100% | 100% |
| words · words a minute | 235 · 217 | 222 · 204 | 213 · 211 |
| pauses over 0.3 s | 0 | 0 | 0 |
| loudness · sound hits a second | −14 LUFS · 3.1 | −14 LUFS · 3.0 | −14 LUFS · 2.9 |
| brightness · contrast · saturation | 0.43 · 0.21 · 0.41 | 0.51 · 0.24 · 0.49 | 0.47 · 0.22 · 0.45 |

All three are 720×1280 at 30 fps.

### What that means

- **Longer and denser than the write-ups said:** 60–65 s, ~220 words at ~210 words a
  minute, no pauses at all. The voice runs from the first frame to the last.
- **The hook is a story already moving**, one sentence of 10–19 words:
  "He sawed gaps into a railroad every 39 feet." / "It's impossible to get fired in
  Japan, but companies found something way worse."
- **No loop endings.** All three end on the payoff line (the reveal), not on a line that
  leads back to the start.
- **Every shot moves**, smoothly: push-ins, pull-outs, tilts, slow drifts, drone-like
  fly-throughs. No punch-zooms or shakes. ~~Cuts are hard cuts, whip pans with motion
  blur, and the odd cross-dissolve for a time jump.~~ **Corrected Dec 8:** measured
  frame by frame, ~78% of shot changes are short cross-dissolves (8–11 frames); see
  "Five-video deep study".
- **Camera angles:** a worm's-eye low angle on a character, top-down bird's-eye, a
  dutch tilt, over-the-shoulder with a blurred head in the foreground, framed through
  a door or window, macro close-ups of the key object (a dragon head, a rail joint),
  deep vanishing-point wides, a cut-away cross-section (earth layers).
- **Light does the mood:** a strong sun with long cast shadows, golden hour, moonlit
  blue, firelight, sunbeams through windows; shallow depth of field on close-ups.
- **On screen there is almost nothing but the picture:** 1–2 word captions in a plain
  bold white sans (not a cartoon font), about 5–6% of the frame width, at ~70% of the
  height, with a dark outline. No title card, no headline banners, no stamps,
  counters, logo badge or progress bar.
- **Information is diegetic:** it is written on things in the world — a station sign
  ("FIRST LINE IN GETS IT ALL!"), a wall calendar, a newspaper front page, a phone's
  inbox.
- **Characters:** a white sphere head with soft real 3D shading and a thick black
  outline; dot eyes, short heavy brows, a mouth that is a line, a smirk or a
  "teeth grid" (grin or grimace); sweat drops, steam puffs, a face that turns purple
  with rage, sunglasses. A bean body with painted-on clothes (vest, tie, buttons), hats,
  long thin black legs, thick black arms and round white hands. They cast shadows and
  act in the space: walk, lean, hold props.
- **Sets are real 3D and detailed:** painted-texture canyon walls with strata,
  scattered ballast between the ties, telegraph poles, palaces, offices. Effects carry
  the story (rails glowing with heat, smoke, dust).

### The gap to our 2.5D STICKMAN CARTOON

Our canvas renderer draws a 2.5D world. Next to these videos the gap is the real 3D
(light, shadows, depth of field), the busy overlays (headlines, stamps, counters,
sunbursts, hook card, big cartoon captions) and the punch-zoom camera. So a real-3D
renderer was added: `animate/blender/` (Blender's Cycles on the CPU, no GPU needed),
with stickmen built to this genre's rules but drawn our own way, painted 3D sets,
smooth camera moves, whip pans and small plain captions.

## Five-video deep study (Dec 8, 2026)

Five videos, sent as files by the owner and not kept in the repository: *The Ancient Jar
That Warned an Empire* (36M), *Why Perfect Railroads Don't Work* (33M), *The Job Nobody
Wants in Japan* (19M), *The Instinct That Makes You Crash* (13M) and *The Spike Effect*
(his newest upload). 125 shots and 120 cuts in all. Each went through
`python3 animate/study/study.py video <file>`, then through the frame-by-frame scripts in
`animate/study/extra/` (camera motion between every pair of frames, cut types, caption
position, sound mix). Every shot was also looked at by eye (one frame per shot, and the
first and last frame of every shot). Labelled "by eye" below = counted by looking, so
±2–3 shots.

### Per video

| | Jar | Railroads | Japan | Instinct | Spike |
|---|---|---|---|---|---|
| length | 64.9 s | 65.3 s | 60.6 s | 59.5 s | 60.3 s |
| shots · cuts a minute | 25 · 22.2 | 21 · 18.4 | 25 · 23.8 | 25 · 24.2 | 29 · 27.9 |
| average / median / longest shot | 2.6 / 2.5 / 6.6 s | 3.1 / 2.3 / 11.4 s | 2.4 / 2.4 / 6.5 s | 2.4 / 2.4 / 5.5 s | 2.1 / 1.6 / 7.1 s |
| dissolves · hard · whip | 21 · 2 · 1 | 16 · 4 · 0 | 22 · 2 · 0 | 12 · 12 · 0 | 23 · 5 · 0 |
| words · words a minute | 235 · 217 | 213 · 197 | 224 · 223 | 218 · 220 | 224 · 223 |
| hook | 19 words, 5.3 s | 9 words, 3.1 s | 13 words, 4.3 s | 15 words, 4.1 s | 14 words, 3.9 s |
| brightness · contrast · saturation | 0.43 · 0.21 · 0.41 | 0.44 · 0.22 · 0.49 | 0.51 · 0.24 · 0.44 | 0.43 · 0.24 · 0.29 | 0.43 · 0.25 · 0.32 |
| loudness · sound hits a second | −14.1 LUFS · 3.1 | −14.2 · 2.9 | −14.0 · 3.0 | −14.0 · 3.1 | −14.1 · 2.8 |

Averages (study.py `summary`): 62 s, 23 cuts a minute, 2.5 s a shot, 216 words a minute,
223 words, the hook spoken in 4.1 s, −14.1 LUFS, 3.0 sound hits a second, brightness 0.45,
saturation 0.39. Every shot moves (125 of 125).

### Video quality (the files)

- All five: **720×1280, 30 fps (constant), H.264 Main, 4:2:0, BT.709**; video
  1.0–1.6 Mbit/s; sound **AAC-LC stereo, 44.1 kHz, 128 kbit/s**.
- These are YouTube's re-encodes as downloaded, so they say what viewers get, not what he
  uploads. His master is at least 720p and probably 1080×1920. In dark night shots
  (Instinct) the low bitrate shows as banding and blocks. That is YouTube's encoding,
  not the look.
- **Render quality:** a real-time game-engine look, not hand animation. Physically based
  materials (metal, glass, car paint and wet roads with reflections), soft global
  light, bloom on lamps and neon, light shafts, haze over distance, weather (rain, storm
  clouds, lightning), particles (dust, debris, smoke, steam), motion blur on fast moves,
  shallow depth of field with bokeh on close-ups (the dragon's head over firelight).
  Some textures are low resolution (building windows in the city wides), so he uses
  ready-made asset packs and does not polish every surface.
- **Two generations:** Jar, Japan and Railroads (older) have toon sets: painted
  textures, ink outlines on the walls and furniture (Japan), bright storybook skies.
  Spike and Instinct (newest) put the same stickmen into **near-realistic 3D sets**
  (modern cars, city blocks, highways, a police SUV), so the channel is moving toward
  realistic worlds with cartoon people.
- **Characters on top of 3D:** in the newest two the stickmen look like flat 2D
  drawings with slightly wobbly hand-drawn outlines (brown hair lines, black limbs),
  placed in the 3D world and lit by it: warm at night by a lamp, cool in shadow. Faces
  change on a beat inside a shot (sweat drop → sunglasses, shock → determined).

### Camera: angles and framing (by eye, 125 shots)

| shot size | share |
|---|---|
| wide / establishing (location, aerial, deep vanishing point) | ~40% |
| full or medium (whole character in the set) | ~23% |
| close-up / medium close-up (head and shoulders, often from very near) | ~26% |
| insert of an object or a screen (spike, dragon head, calendar, phone, sign) | ~11% |

| angle | share |
|---|---|
| eye level | ~40% |
| low, looking up (often from the ground or the dashboard) | ~35% |
| high, looking down (incl. ~5 straight top-down shots) | ~18% |
| clear dutch tilt | ~8% |

- **Lens:** wide angle almost always. Close-ups are shot from very near with a wide lens,
  so heads loom and car interiors stretch at the edges; wides run to a deep vanishing
  point (a road, rails, a street, a hall of soldiers).
- **Camera height:** at the character's level or below; inside cars the camera sits on
  the dashboard or the passenger seat.
- **Framing devices:** frame in a frame (window blinds, a train window, prison bars, a
  doorway, ~6%), something blurred in the foreground (a head, a jar lid, a car door),
  points of view through a windscreen (the driver's view, 3 shots), a cross-section of
  the earth (Jar).
- **Scale jumps:** tiny figures in huge places (a character on a pole above a canyon,
  shot from straight above) cut against near faces.

### Camera: movement

- **Every shot moves**, smooth and steady, with no handheld shake and no punch zooms.
  Dominant motion, from the per-frame tracking: forward push or zoom in ~48%, pull back
  ~18%, sideways (pan or truck) ~18%, up or down (tilt or crane) ~14%, a near-still
  drift ~3%. Many shots add a slight roll (a degree or two) while moving.
- **Two kinds of moves:**
  1. **Short shots (under 1.5 s, 36%)** are a gentle push or slide, about 1% of the
     frame width a frame.
  2. **Long shots (3 s and more, 32%)** are journeys through the set at about twice that
     speed: the camera flies from a city aerial down to a man on the street (Spike,
     6.5 s), from a wide street to the hero by a taxi, from a sign into its numbers and
     back out to the crowd, from a driver's face back to the whole building (the last
     shot). They establish the place and land on the character, or start on a detail and
     pull back to reveal where it is.
- **Shot lengths:** under 1 s 19% · 1–2 s 27% · 2–3 s 22% · 3–5 s 22% · 5 s+ 10%.
- **Words drive the edit:** a new shot lands on a key word, and the caption word is often
  the thing on screen.

### Cuts

- **~78% of shot changes are quick cross-dissolves** (94 of 120), usually 8–11 frames
  (0.3 s), from 3 to 22 frames; the camera keeps moving through them, so the shots
  flow into each other.
- **Hard cuts ~21%:** for a shock, a snap to a reaction or a time jump. *Instinct*, one of the
  newest, uses half hard cuts.
- **Whips** with motion blur are rare (1 measured, plus a couple of fast swish moves in
  Railroads).
- 0–2 cuts in the first 3 s: the first shot can be under a second (Jar, Spike) or a
  5.5 s drift (Instinct).

### Light and colour

- **Time of day tells the story:** each video changes light once to three times, and the
  last act is in a different light from the opening.
  - Jar: daylight hall → sunset → moonlit night → hazy day of rubble.
  - Instinct: summer day → storm → night with rain.
  - Spike: day → night → office → day.
  - Railroads: hard noon sun → golden sunset at the end.
  - Japan: fluorescent office → night tower → warm lamplight.
- Hard sun with long shadows, blue skies with puffy clouds, golden hour, moon blue, neon,
  headlight glare; close-ups lit from one side.
- Average brightness 0.45, contrast 0.23, saturation 0.39, and it varies: realistic sets
  are less saturated (0.29–0.32) than the toon sets (0.41–0.49).

### Captions and text on screen

- On screen in almost every frame, **one or two words** at a time (a new caption about
  every 0.3–0.5 s at 220 words a minute), the caption row centred at **~70% of the
  height** (the text band measured from 69% to 72%) in all five videos.
- Heavy, slightly rounded white sans with a thin dark outline and a soft dark shadow,
  about 2.5% of the frame tall, so small next to most shorts. Never a box, colour change
  or animation beyond the swap.
- Nothing else is laid over the picture: no title, logo, progress bar or end card.
  Information is written on things in the world: "DAYS SINCE LAST CRASH" with flip
  numbers, a "YOUR SPEED 15" sign, a "HIT THIS TREE" neon arrow, a box marked
  "STEEL SPIKES QTY 5,000", a phone lock screen, a calendar.

### Sound

- One voice from the first frame to the last: 197–223 words a minute, 0–1 pauses over
  0.3 s; the video ends 0.03–0.37 s after the last word (no outro).
- **Mix:** almost mono (the stereo difference is 24–31 dB under the centre), loud and
  flat: −14 LUFS, loudness range 1.5–2.5 LU, peaks about −2 dBFS. A quiet bed sits ~7–11 dB
  under the voice where there is a gap to hear it (Spike, Railroads). Sound effects
  land about 3 times a second. Telling music from effects needs listening, which the
  measurements can't do.

### Script

- **Hook:** one sentence, 9–19 words, 3–5 s, a strange claim or act said plainly, often
  "If …" or "He …": "If every car had a spike on the steering wheel, fewer people would
  die." / "If you plant a tree beside an empty road, cars will steer right into it."
- **"You see," comes at 5–11%** in four of five: right after the hook it opens the
  backstory (the problem), and Spike uses it again at 66% for the explanation.
- **Exactly one question** in each, spoken by a character as doubt or a reaction ("Are
  you insane?"), between 33% and 73%.
- Order: hook → backstory → the strange fix and the people's reaction → time passes
  (calendars, counters) → why it works → a last line that is a concrete picture, a joke
  to see ("and his seat pushed all the way back"), not a moral and not a loop.
- Short sentences (11–16 words), "So …" and "But …" turns, plain numbers ("every 39
  feet", "one, then two, then thirty").

### What this changes for us

The house numbers to hit if we want this kind of pace: ~23 shots a minute, ~78%
dissolves of about 0.3 s, every shot moving, one or two long "journey" moves per video,
wide lenses and low cameras, a light change in the last act, captions one or two words
at ~70% of the height, and −14 LUFS. Our own choices from "How the new style uses this"
still apply: our cast, our host, our loop endings. Study for style only: no frames,
characters or art of his are copied.

## How the new style uses this, and what makes it ours

| Rick's Clips | The Origin of Things · 2.5D STICKMAN CARTOON |
|---|---|
| white bean-head stickmen | our own cast: round heads, deadpan half-lids, round **white hands**, era costumes and hats from a 40-piece wardrobe |
| no host | **the host from our logo** (messy dark hair, round glasses, red jacket) pops in to react, hold the scroll and close each video |
| cel-shaded Blender sets | our 15 code-built 3D sets in a new toon render: cel light bands, ink outlines, bright painted skies, puffy clouds |
| white word captions | one or two words a beat, white with a thick ink outline; the punch words turn **yellow** and kick |
| plain cuts | fast cuts, whip pans and zoom-throughs on the words, impact hits, 1–2 s hooks |
| — | **red-pen notes and maps** (from the Vox style) as quick B-roll, the channel's signature |
| — | a little **running stickman** on the progress bar |
| — | a bouncy cartoon score (pizzicato, marimba, whistle) instead of the maqam |

Script rules (for every video):
- 30–59 s and 80–150 words.
- The hook is spoken in the first 1–2 s.
- A new picture every 1.5–2.5 s.
- The last line runs straight back into the first, so the video loops.

## Deep study, Dec 8 2026: three more shorts, frame by frame

Three more Rick's Clips shorts sent by the owner (a jar, railroads, a job in Japan) were cut into their shots
(21–25 shots each, 720×1280, 30 fps, 60–65 s) and studied shot by shot, plus spectrograms of their soundtracks.

**Pictures** (what all three share):
- The camera moves in every shot: crane orbits, slow push-ins, low worm's-eye and top-down angles, very wide
  lenses, one macro shot. Shallow depth of field with lamp and candle bokeh.
- Mood light in every scene, never flat: golden hour, a magenta-orange sunset, a blue-purple moonlit night
  with a halo round the moon. Inside, warm lamp or sconce pools on dark, cool walls. Outside, warm sun against
  purple-blue shadow, pink haze far away, yellow sunbeam shafts, bloom on lamps and glowing metal.
- Detail at every distance: painted textures (stone with drawn mortar, tufted velvet, patterned carpets,
  varied ballast stones, canyon strata). One sculpted, detailed hero object per story. Painted backdrop
  panoramas (cities, mountains, villages) behind the 3D foreground. Toon smoke columns, debris, birds.
- Diegetic text carries the facts: a station banner, a wall calendar (pages flip to show time passing), a
  newspaper, a thermometer, a phone screen.
- Cartoon effects on the characters: speed lines, sweat drops, a red-faced steam puff, floating "Z Z Z".
- One look is flat comic cel shading with thick ink outlines on every object. The other two are softer,
  painterly, almost realistic toon.
- Captions: 1–2 white bold words with a dark outline, low in the frame.

**Sound:**
- The music never stops. A continuous bed runs under the whole voice: a low sub-bass rumble plus held
  pad/keys notes, about 25–30 dB under the voice, pulsing in the fast parts.
- Measured over 50 ms windows, the quietest 10% of each soundtrack is still about −27 dB (the voice median
  is about −14.5). Ours had sparse plucks with silent holes between them, so it did not read as background
  music.

**What we changed (Dec 8 2026):**
- `lib/audio.py` got a new `cine` kit: a continuous documentary underscore with warm detuned pads above the
  voice, a bass line with phone-audible harmonics, piano/bell arpeggios, spiccato strings and light drums in
  the fast parts, and a riser + hit into each big turn. The duck is lighter, so the bed stays audible.
  `blender/finish.py` uses it for every 2.5D video (`music.keepToon` keeps the old cartoon score).
- `blender/finish.py` grades each shot with a look (day, golden, sunset, night, interior, neutral). The look
  is picked automatically from the shot's own picture, or set with `shot(..., look=...)`. It adds richer
  colour, an S-curve, coloured bloom (lamps and windows glow, white faces don't), light shafts from the
  bright sky, cool shadows against warm highlights, and a vignette.
- `blender/toon3d.py` `direct_light()` runs on every shot: a warmer, stronger sun against a cooler
  purple-blue sky fill. Inside rooms the ambient is dimmer and a warm spot follows the action, making a pool
  of light. Camera motion blur is on.

**Round 2 (Dec 8 2026, after the owner asked for more):** made with our own code-painted skies and surfaces.
None of their images or textures were copied.
- Painted clouds in perspective, and night skies with stars and a moon with craters and a halo.
- Backdrop panoramas drawn in the sky: mountain ranges with snow and sun-side light, a city skyline whose
  windows light at night, the open sea with a glitter path, rolling hills.
- New surfaces:
  - stone with drawn mortar
  - cobbles
  - cracked plaster
  - an ornate carpet
  - asphalt with patches and cracks
  - tufted velvet

  Every wall and floor also gets a slow tonal variation.
- Cartoon effects on the characters: sweat drops, steam, speed lines, Zs, shock lines, an idea bulb, hearts and
  an anger mark.

**Round 3 (Dec 8 2026, the owner: "the background is boring … make it beautiful like the cities"):** the
reference shorts never leave an empty horizon. Behind the actors there is always a place: rooftops, a skyline,
houses on the hills, something in the sky. We built that from code (`animate/blender/vista3d.py`), not from
their pictures:
- 3D cities of seven eras round the set: rowhouses and steeples, water towers, art-deco towers, neon and
  billboards, glass towers with blinking lights. Their windows are dark glass by day, light up warm at dusk
  and sparkle through the haze at night.
- Houses dotted over the hills: Spanish, colonial, Nordic and snowy, with lit windows and smoking chimneys.
- Life in the sky: birds, and a biplane, blimp, airliner, helicopter or hot-air balloon that fits the year.
- Living air: dust motes indoors, pollen outdoors. The sun glows, and wildflowers grow in the grass.
- Scale and framing: the city starts right behind the set (no lawn between the shops and the towers),
  clouds float above the tallest roofs, village churches stay village-sized, and when a shot looks straight
  at a long building, big trees break its roofline. Background objects only count if they rise into the
  part of the frame the camera actually sees.
- Movement (round 4): the camera does what a drone and a crane would do — it flies in over the roofs and
  banks down into the street, and on the hook it swings round the subject. The streets are busy with
  people and the cars or carriages of the year. Time passing is shown as a time-lapse (the sun sweeps the
  shadows round, the clouds race, the windows come on). Windows look out onto the real street, and
  something close to the lens (a branch, a post) slides past to show depth.

## Sources

- Channel data and thumbnails: youtube.com/@ricksclips3000 (yt-dlp list, i.ytimg.com covers)
- [Rick's Clips 3000 — YouTube](https://www.youtube.com/@RicksClips3000)
- [One-minute stick figure cartoons: 186M views in 26 days · Pamelys](https://pamelys.com/gratuit/ricksclips3000?lang=en) (summarised by the search; the page itself was not reachable from here)
- Creator style kits listed by the search: github.com/jusnie/RicksClips and
  github.com/shelohermituss-hub/Ricksclip- (descriptions only, not read; their own
  notes say the reference material belongs to the original creator and is for study
  only)

Study for style only: no frames, characters or art of theirs are copied.
