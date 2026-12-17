---
name: animated-short
description: Turn a voice-over (or just a script) into a 2D animated short drawn entirely in code (no stock footage, no AI images) — every frame painted on a canvas, synced word-by-word to the voice, with a generated soundtrack, sound effects, post copy and a schedule row. ALWAYS use when the owner says "edit this in 2D cartoon" (then ASK which style before doing anything), "edit this in 2.5D stickman cartoon" (any spacing or capitals: "2.5D stick man Cartoon", "2.5d stickman", "stickman cartoon"), "edit this in 2D(OTTOMAN)", "edit this in 2D(OTTOMAN VOX)", "edit this in 2D(INKBLOT)" or "edit this in 2D (<style>)" (any spacing or capitals, e.g. "edit this in 2d inkblot"), and when the owner sends a voice-over (mp3/wav) or a script and asks for an animated video, a cartoon, a "2D animated short", a psychology explainer, or a video "written from code". Styles: 2.5D STICKMAN CARTOON (the default for The Origin of Things since Dec 2026 — big-headed 2D stickmen in cel-shaded 3D sets, a host who narrates, loop endings), OTTOMAN (Ottoman miniature painting — history/origins), OTTOMAN VOX (the same 2D Ottoman figures shown as a Vox explainer — paper cutouts, maps, charts, highlighter), INKBLOT (Rorschach case file — psychology).
---

## FIRST: ask which style (the owner's rule)
Every time this skill is used and the owner has not named a style ("edit this in
2D cartoon", "make this a cartoon", a voice-over or script with no style), ask
which style and **wait for the answer** before transcribing, planning, writing
files or rendering. Never pick one yourself, whatever the topic or channel.
A named style ("edit this in 2D(INKBLOT)", "2.5D stickman cartoon") is the
answer: say which style you are using and carry on. "2D cartoon" alone is not a
style name. Ask with this numbered list so the owner can reply with a number or a
name from a phone:

**Full voice-over shorts (this skill)**
1. 2.5D STICKMAN CARTOON (usual for The Origin of Things; new shorts use `animate/origin3d/`, see CLAUDE.md)
2. OTTOMAN
3. OTTOMAN VOX
4. INKBLOT (usual for MindTrace)

**Voice-over explainers (merged pack)**
5. STICK FIGURE (`stick-figure`)
6. ZACH D FILMS 3D (`zach-d-films`, same as `zach-3d-films`)

**Quick silent animations (merged pack)**
7. PS2 (`ps2`)
8. SIMS (`sims`)
9. ROBLOX (`roblox`)
10. ANTHROPIC (`anthropic`)
11. VOX COLLAGE (`vox`; plain "VOX" still means OTTOMAN VOX)
12. LOW POLY (`low-poly`)
13. MINECRAFT (`minecraft`)
14. KURZGESAGT (`kurzgesagt`)
15. DAN KOE (`dan-koe`)
16. MAP ROUTE (`map-route`)
17. BREAKDOWN (`breakdown`)
18. GRAPH (`graph`)
19. MINIMAL (`minimalistic-graphics`)

For 1-4 follow this file. For 5-19 read
`claude-animation-skills/skills/<folder>/SKILL.md` and follow its build steps,
keeping this project's rules: the channel's brand kit and `voice.md`, US English,
true and checked facts, a hook in the first 1-2 s, a loop ending, and the
publisher step for post copy and schedule. One-time setup:
`bash claude-animation-skills/kit/setup.sh` (`--voice` for 5 and 6).
7-19 make short clips with no sound, mostly from fixed templates. If the owner
sent a voice-over or a full script for one of them, say first that it needs new
scene code plus adding the audio, and offer 1-6 instead.

## Trigger: "edit this in 2.5D stickman cartoon" / "edit this in 2D(STYLE)"
These are the owner's one-command phrases for this skill (the plain "edit this"
skill is for real footage; anything with "in 2D" / "in 2.5D" comes here). Do every step
below without asking questions you can answer yourself:
- **"2.5D stickman cartoon"** (any spacing or capitals: "2.5D stick man Cartoon",
  "2.5d stickman", "stickman cartoon", "2D(STICKMAN)", "2D(TOON)") → `meta.style: 'toon'`,
  `animate/styles/toon/`. Read `styles/toon/STYLE.md` first and copy
  `animate/projects/bubble-wrap-toon/`. **This is the usual style for The Origin of Things**
  (the owner changed the channel's look from OTTOMAN VOX to it in Dec 2026).
- **Style** = the words in brackets, lower-cased, spaces and hyphens dropped
  → `animate/styles/<style>/` (`OTTOMAN` → `styles/ottoman`, `INKBLOT` →
  `styles/inkblot`, `OTTOMAN VOX` / `OTTOMAN-VOX` / `OTTOMANVOX` / `VOX` /
  "Vox style" → `styles/ottomanvox` — read its `STYLE.md` first). No style named →
  ask (see "FIRST: ask which style" above). A style that does
  not exist yet: say so in one line and offer to build it as a new style
  (see the end of this file) or to use Ottoman now.
- **Voice-over** = the audio file attached in this conversation; else the
  newest `.mp3`/`.wav`/`.m4a` in `inbox/`. No audio but a script (pasted or
  `.txt`) → make the voice with `voice.mjs` (step 2b). Neither → ask in one line.
- **Script** = the text the owner pasted, if any (use it to fix the spelling
  of names); otherwise the transcript.
- **Channel** = the one the owner names; else INKBLOT → MindTrace
  (`meta.brandKit: 'mindtrace'`, `brand/mindtrace/`), 2.5D STICKMAN CARTOON, OTTOMAN and OTTOMAN VOX → The Origin of Things
  (`meta.brandKit: ''`, `brand/`). The kit supplies the logo, handle, tagline
  and outro line; never hard-code them in the story.
- **Finish the whole job**: render → check → send the MP4 → publisher agent
  writes post copy + schedule rows (step 7) → commit and push.

## Crew pass (Dec 2026) — the owner's "make it viral, more action" brief. Follow it for every new short.
The owner asked the whole crew (writer, director, animator, voice and video engineer) to raise the bar. These rules
come first; the older rules below still apply where they don't conflict.

**Script (US audience, any age)**
- Hook = the strangest true claim in 4–7 words, said on frame 0, then a 2–4 word twist ("Australia declared war
  on birds. And the birds won!"). No "You see," openers, no throat-clearing.
- Present tense, active verbs, short sentences (3–10 words). One idea per line. Use "you" and questions
  ("Easy win, right? Wrong!"). Rhythm tricks: triples ("Every. Single. Crop."), a mid-video turn word (Wrong! /
  Then, boom! / And the craziest part?) that becomes `meta.rehook`.
- US comparisons for every big number: football fields, Olympic pools, school buses, the Statue of Liberty,
  miles per hour against an Olympic sprinter. US spelling, units in feet, miles, gallons, Fahrenheit.
- 105–120 words, 30–35 s, payoff line, then the last words loop into the first ("…All because Australia" →
  "declared war on birds"). Facts still need two sources; comparisons must be checked arithmetic.
- Sensitive facts (deaths) get one plain, respectful line, never a joke, and are never shown on screen.

**Voice — the ORIGINAL Michael+Puck narrator (the owner's choice, Dec 2026: "the new one sucks")**
- Default, always: `python3 animate/origin3d/voice_energetic.py script.txt out.wav words.json 1.22 am_michael:.5,am_puck:.5`
  (models in `$KOKORO_DIR`, default `~/kokoro`), then ffmpeg `highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:
  attack=8:release=120` → mp3. No pitch shift, no cartoon EQ. Then `tighten.py --speed 1.1` (1.05 or 1.0 if the
  short would fall under 30 s) to land on about 3.3–3.6 words a second. Make word starts strictly increasing after
  tightening (the aligner can overlap at sentence joins). Write `!` and `?` in the script for natural energy.
- The pitched-up "hyper cartoon" Puck voice (Voice A) was tried and rejected by the owner: never use it unless asked.

**Direction and animation (more action, less narration)**
- A new picture every 1.2–1.8 s; at least one moving subject in every 3D shot: people walk/run on paths
  (`act` returns `x`/`z` plus `walk: true`), animals stampede (live standee cards moved in `tick`), waves/props
  advance. Nobody stands still for more than one shot unless the line is about stillness.
- The engine now does this for free: every character hops on `meta.hot` words (`meta.beat: false` turns it
  off), squashes in on every cut, and calm poses (hang/hips/present) drift through idle gestures (`a.still: true`
  or `meta.autoAct: false` to stop it). Choose `hot` words carefully — they are the beat the whole cast moves on.
- Reactions on the punch words: `react: [[t, 'jump']]` for shocks, `'hop'` for wins; `fx` `punch` on triples.
- Cameras: wide (drone/high) to set the place, then low/side for people, crash only onto an open face (never
  into a crowd or a hat), orbit for scale. Re-check any shot that ends closer than 2.4 m.
- Dry ground (sand, dirt) gets drifting dust and a warm horizon haze automatically (`dust: false` on the set to
  stop it); every frame gets a film split-tone (teal shadows, `meta.splitTone: false` to stop it) and a slightly
  stronger pop (contrast 1.1, saturation 1.2).

**Crew pass 2 tools (more action, bigger text)**
- `meta.fx` kinds: `boom:WORD!` (comic burst, 1 per ~8 s on the biggest beats), `sticker:shock|laugh|fire|100|what|money`
  (corner sticker; not over a 2D card), `speed` (anime focus lines for chases/panic), `zoom` (hard zoom punch).
- Reactions: `flip` (backflip), `dash` (lean into a run), `stomp`, `bounce`, plus the older jump/hop/doubletake/faint/slip.
- `meta.popSize` (default 150) for pop words.
- `origin3d/retime.js`: re-voice a finished short without re-storyboarding (maps every time onto the new words).

**Lapses fixed in this pass — don't reintroduce them**
- `stamp:` text may contain colons now ("stamp:9:40"). Unknown `arm` names fall back to `hang` instead of
  breaking a cloud render chunk (it did: `phone` is a HOLD item, not an arm). The `hood` hat no longer covers the
  eyes. Versus card titles and labels shrink to fit. `meta.pops` drop lower when a 2D card is on screen so they
  never sit on its title; still avoid a pop that repeats the card's own number.
- `meta.duration` must be ≥ the last word's end (round the voice length up), or the test fails.
- Kit drawings on cards: keep them inside the middle band (scale ~.0012–.0017) so titles stay clear.

## Retention rules — read before writing anything
**Why:** in November 2026 YouTube Studio showed **85.1% of viewers swiped
away** from The Origin of Things (only 14.9% stayed). People decide in the first
second. Healthy Shorts keep 70%+. Every new short follows these rules, and
`node render.mjs <project> --check` warns when one is broken (it also runs
before every `--sheet` and render). A warning may stay only with a reason
you can tell the owner.

**The script (voice-over)**
1. **Line 1 is the hook**, spoken in the first second: the familiar thing +
   the surprise, 4–9 words. "This glue was a failure." / "One word makes
   people say yes." Never open on a date, a name or "In 1906…" — dates
   come after the hook.
2. **Name the thing early.** Viewers must know what the story is about by
   2 s (Post-it Notes, basketball, Taps, the Zeigarnik effect). Nobody swipes
   to keep watching "Art Fry".
3. **25–40 s of voice** (45 s max). Cut setup, side facts and repeated ideas;
   keep: hook → humble start → problem → turning point → payoff.
4. **An open question every ~8 s** ("But 3M had a problem…", "Then it clicked.")
   so there is always a reason to keep watching.
5. **The last line pays off the first** (and ideally loops into it), then the
   call to action. No long goodbye.
6. If the owner sends a voice-over that breaks 1–3, make the video anyway and
   say in one line what would make the next one stronger. With `voice.mjs`
   (script only) you write the script, so follow the rules.
7. Trim silence so the **first word lands in the first 0.4 s**
   (`ffmpeg -ss <s> -i voice.mp3 …`, then transcribe again).

**The picture**
8. **`meta.hook`** — the hook card, on screen from frame 0 until the first
   sentence ends: `hook: { text: 'This glue was a *FAILURE*' }` (3–7 words,
   `*word*` or `*several words*` = accent colour; optional `until` seconds,
   `y` 0–1 position in the painting, `label`). Usually the spoken hook,
   shortened. It must not give away the ending.
9. **First scene title = the thing's name** ("POST-IT NOTES", "THE ZEIGARNIK
   EFFECT"), never a date or a person. Dates go in later headers or stamps.
10. **The first shot shows the subject BIG** (at least half the painting
    width) and something moves in the first 0.3 s (a pop, a tip, a stamp,
    a zoom). No slow establishing shots at the start.
11. **Something new every 2–3 s**: a cut, a camera move, a stamp, a pop. No
    scene holds more than 4.5 s (except the outro).
12. **Captions**: `captionChars: 18` (one big bold line). They sit inside
    the safe area (x 120–960, above y 1580), so YouTube's buttons and
    title don't cover them. Don't move important things into the bottom
    20% or the right 120 px of the frame.

**The channel**
13. One channel, one promise: origin stories → The Origin of Things (OTTOMAN);
    psychology / habits / the mind → MindTrace (INKBLOT). Never post a
    psychology topic on The Origin of Things.

## Craft rules — hand-made, never AI slop
**Why:** viewers swipe away from anything that looks generated: perfect
vector lines, flat fills, everything gliding at 30 fps, stock symbols
(lightbulbs, gears, glowing brains), dead-silent gaps, a robotic score. The
owner asked for videos that look made by an artist. The engine now does the
material part for you; the storyboard has to do the rest.

**What the engine does on every frame (`lib/finish.mjs`, on by default)**
- **Line boil**: every line wobbles slightly and is "re-traced" 10× a second, like
  hand-drawn animation. **On twos**: the painting gets a new drawing every
  2nd frame (15/s), like cel and cut-out animation; captions stay smooth.
- **Ink bleed** (soft halo where ink meets paper), **real paper** (fibres,
  cloudy pulp, pigment grit, foxing), **lamp light** (soft falloff), **film
  grain + faint flicker** over the whole frame.
- **Gold leaf** (OTTOMAN): gilded areas catch a slow sheen and a few glints.
- **Rostrum camera**: every shot slowly pushes in (~2%), so no plate is a
  frozen slide. Set `still: true` on a scene that must not move (a chart
  being read, the outro card if it looks better still).
- Tune with `meta.finish = { boil, twos, bleed, gold, grain, flicker, breathe, light }`
  (0/false turns one part off). `meta.finish = false` is the old clean look —
  never ship that.
- **Sound** (`lib/audio.py`): the score plays in a synthetic stereo hall
  (OTTOMAN) or an intimate room (INKBLOT); sound effects sit in a lighter room;
  notes are humanised (a few ms early/late, louder/softer); a faint analog bed
  (room tone / tape hiss + soft crackle) means there is never digital silence;
  the voice gets a rumble filter and gentle compression and stays dry and in
  front. Optional `export const space = { reverb, wet, sfxWet, bed, polish }`.

**What the storyboard must do**
14. **Specific, never generic.** Draw the exact thing from this story (the
    "BE A SAFE DRIVER" card, Spencer Silver's alembic, the waiter's notepad),
    not a symbol any channel could use. Banned unless the script literally
    says it: lightbulb for "idea", gears for "process", rocket for "growth",
    trophy, thumbs-up, money rain, floating question marks, a glowing brain as
    filler, a world globe for "everywhere".
15. **One focal point per plate.** The eye must know where to look in 0.2 s:
    the subject is the biggest, highest-contrast thing; everything else is
    quieter. One accent colour per plate (red in INKBLOT, vermilion or gold in
    OTTOMAN) on the thing that matters.
16. **Vary the shot.** Wide → medium → close-up → insert (a hand, an eye, an
    object). Never three plates in a row at the same size. Use `S.cam` to
    punch in on the key word.
17. **Act, don't slide.** Figures move like people: *anticipation* (a small
    move the other way before a big one), *overshoot and settle*
    (`ease.outBack`, `pop`), *follow-through*. Change a pose at least once per
    plate (`armL/armR`, `mood`, `look`, `tilt`). Eyes look at what matters
    (`look`), people blink every 2–4 s (`blink`). Nothing appears by just
    fading in.
18. **Stagger, then hold.** Elements arrive 0.08–0.15 s apart, never all at
    once. When the key image lands, hold it ~0.5 s before cutting.
19. **Depth in three layers.** Something in the foreground (often cut by the
    frame edge), the action in the middle, a quiet background. Overlap things.
20. **Words belong in captions.** Text inside the painting is at most 3
    hand-lettered words (red pen, stamp, cartouche) — never a sentence.
21. **Every impact has a sound, and silence is a tool.** Pops, stamps, folds
    and splats get an sfx; drop the music to `sad`/`tense` (or near silence)
    one beat before the reveal so the payoff hits. No more than two sfx
    within 0.3 s.
22. **The slop test** (do it on the contact sheet before rendering): Would a
    human illustrator have drawn this plate? Is any plate a generic icon? Are
    two neighbours the same shot size? Is any plate mostly empty or mostly
    text? Fix it, then render.

# Animated short from a voice-over — all code

The owner records or generates a voice-over (often ElevenLabs) and wants a
vertical animated short for YouTube Shorts / Reels / TikTok. You write the
animation as code: a **storyboard** (`story.mjs`) of scenes, each a function
that paints one frame on a canvas. The engine renders every frame, mixes the
voice with a generated score + sound effects, and exports an MP4.

Everything lives in `animate/`:

| Path | What it is |
|---|---|
| `animate/setup.sh` | installs/checks the tools (Node 22+, FFmpeg + libx264, Python 3 + numpy, `@napi-rs/canvas`, fonts) |
| `animate/voice.mjs` | script → `voice.mp3` (Groq Orpheus TTS if its terms are accepted, else Kokoro-82M on this machine — free, installs itself into `animate/.voice/` on first use) |
| `animate/transcribe.mjs` | voice → `words.json` (word timings; OmniRoute if `OMNIROUTE_URL` is set, else Groq Whisper; repairs out-of-order word times) |
| `animate/render.mjs` | CLI: contact sheet, stills, full render |
| `animate/lib/engine.mjs` | parallel frame workers → FFmpeg, then soundtrack + mux |
| `animate/lib/transitions.mjs`, `lib/fx.mjs`, `lib/stage.mjs` | 12 shared transitions, the `S.fx` in-scene effects, freeze frames, automatic transition sounds and impact shakes (see Effects below) |
| `animate/demo/fx-inkblot`, `animate/demo/fx-ottoman` | effect reels: every transition, effect and new sound, each scene captioned with its name — not for posting |
| `animate/lib/finish.mjs` | the hand-made finish on every frame: line boil, on-twos timing, ink bleed, paper, lamp light, gold-leaf sheen, rostrum push-in, film grain (see Craft rules) |
| `animate/lib/audio.py` | synthesised scores — `kit: 'ottoman'` (maqam scales, oud/kanun, ney, def/darbuka) or `kit: 'mind'` (music box, felt piano, low strings, ticking clock, heartbeat) — + 32 sound effects + voice ducking + stereo hall/room reverb, humanised notes, an analog bed, voice clean-up + −14 LUFS |
| `animate/styles/ottoman/` | the Ottoman miniature style: `kit.mjs` (figures, turbans, cloud bands, spongy rocks, cypresses, tulips, waves, galley, tughra, seals, stamps…), `page.mjs` (ebru marbled margins, illuminated header, gold-ruled frame, captions, progress reed), `scenes.mjs` (ready backdrops: `land`, `interior`, `lamp`, `compassRose`, `bookCover` for the closing brand card), `index.mjs` (transitions) |
| `animate/styles/inkblot/` | the INKBLOT psychology style — read its `STYLE.md` first: `kit.mjs` (living mirror-symmetric ink blots, profile head with opening skull, brain, eye, open loop, silhouette people, café props, food icons, bill, notepad, tabs, phone, bed, cliff, bar chart, Rubin's vase, stamps, typewriter + red-pen notes), `page.mjs` (case-file page: plate numerals I–XXII, typewriter captions, EEG polygraph progress), `scenes.mjs` (`plate`, `cafe`, `study`, `night`, `dream`, and the outro template `caseCover` + `inkReveal`: the closing case-file brand card, INKBLOT's version of Ottoman's `bookCover`), `index.mjs` (transitions `fold`, `bleed`, `blink`, `wipe`, `flash`, `cut`) |
| `animate/projects/zeigarnik-effect/` | the first INKBLOT short (22 plates) — **copy it as the INKBLOT template** |
| `animate/projects/<name>/` | one video: `voice.mp3`, `words.json`, `story.mjs` → `out/<slug>.mp4` |
| `animate/projects/bubble-wrap/` | the first finished short — **copy it as the template** |
| `animate/styles/ottomanvox/` | **OTTOMAN VOX** — read its `STYLE.md` first: the Ottoman kit's figures on a Vox research board. `vox.mjs` = the toolkit handed to stories as `S.v` (paper cutouts, halftone archive photos, highlighter + red marker, real maps with routes from Natural Earth, counters, bar/line charts, clippings incl. an Ottoman firman, callouts, parallax dolly, timeline, chapter cards, desk boards, tape, pins), `page.mjs` (ebru desk, graph-paper board, chapter tag, highlighted captions, route progress bar with a galley, SOURCE credits), `index.mjs` (transitions `slide`, `push`, `swipe` + Ottoman's) |
| `animate/projects/tulip-mania/` | the first OTTOMAN VOX short — **copy it as the OTTOMAN VOX template** |
| `animate/styles/ottomanvox/world3d.mjs`, `sets3d.mjs`, `cinema.mjs` | **OTTOMAN VOX CINEMA (2.5D)** — a code-drawn 3D renderer (perspective camera, lights, fog, depth of field, god rays), ready-made 3D sets (divan, street, study, maproom, landscape, harbor, camp, room, lab, ward, theater, forum, battlefield, workshop, city) and the full-frame cinema layout; stories call `S.d3.shot(ctx, {...})`. STYLE.md → "CINEMA" |
| `animate/projects/laconic-vox/` | the first OTTOMAN VOX CINEMA short — **copy it as the 2.5D template** |
| `animate/styles/ottomanvox/actor.mjs` | **CINEMA 2 acting rig** — poses, gestures, moods, lip-sync, walks, reactions for the 2D cast (`who` + `perf`) |
| `animate/projects/laconic-cinema2/`, `animate/demo/cinema-kit/` | the CINEMA 2 showcase short (**copy it as the CINEMA 2 template**) and the reel of every CINEMA 2 tool |
| `animate/demo/vox-ottoman/` | every OTTOMAN VOX device, captioned with its name — copy code from it |
| `animate/demo/vox-hook/` | the OTTOMAN VOX hook kit: every B-roll device (`styles/ottomanvox/broll.mjs`) and fast hook cut, captioned with its name |
| `animate/styles/toon/` | **2.5D STICKMAN CARTOON — the channel default** — read its `STYLE.md` first: `character.mjs` (the toon cast + the host from the logo), `overlays.mjs` (captions, badge, progress bar), `transitions.mjs`, `remake.mjs` (the `T` toolkit: cast, one-line shots, headlines, counters, signs, pop-up B-roll, wall TV, loop) |
| `animate/projects/bubble-wrap-toon/` | the first 2.5D STICKMAN CARTOON short — **copy it as the toon template** |
| `animate/study/study.py` | the video-study tool: downloads a public video (or reads a local one) and cuts it into shots, frames, colours, captions and a transcript (`animate/study/README.md`) |
| `animate/projects/post-it-notes/` | second short (sticky notes, alembic, choir, hymn book, bazaar stall, map of America) |

Follow CLAUDE.md: never say it works until you rendered and looked at it.

## 1. Tools
```bash
bash animate/setup.sh            # prints "ready" when everything is there
```

## 2. New project + word timings
```bash
cd animate
mkdir -p projects/<slug> && cp <voice-file> projects/<slug>/voice.mp3
node transcribe.mjs projects/<slug>/voice.mp3 projects/<slug> --fix "Mark=Marc"
```
**2b. Only a script, no recording?** Save it as `projects/<slug>/script.txt`
(blank line = paragraph pause, "..." = dramatic pause), then:
```bash
node voice.mjs projects/<slug>/script.txt projects/<slug>            # cartoon style: bright and energetic
```
The default read is `--style cartoon` (Dec 2026, the owner asked for an energetic cartoon voice for US viewers
of any age): quicker, shorter pauses, a punchier hook, bright EQ. `--style calm` is the old documentary read.
**The narrator is Kokoro "Michael" (`am_michael`, the default)** — the owner's
choice (Dec 2026): if the owner sends a voice-over, use their recording; if not,
always use Michael. Other Kokoro voices: `af_heart`, `af_bella`,
`am_fenrir`, `bm_george`. Groq voices (after the owner accepts the Orpheus
terms once at console.groq.com): `daniel`, `troy`, `austin`, `diana`, `hannah`,
`autumn`. Tell the owner it is an AI voice and that their own recording or
ElevenLabs voice can replace `voice.mp3` at any time (re-run transcribe).
Read the printed transcript. Fix misheard names with `--fix "Heard=Right"`
(check spellings of real people/brands with a quick search). If the owner
also pasted the script, use its spelling. Note the word times — scenes
are cut on them.

## 3. Plan the scenes (before writing code)
Check the script against the retention rules above first (hook in line 1,
the thing named by 2 s, 25–40 s). Then write a short beat list: one scene per sentence or idea, **2–4 s each**
(fast-cut reel pacing), cut ~0.1 s before the first word of the beat. For each
scene pick: chapter title (header text), what is painted, what moves, which
spoken word triggers the key moment, the transition, the sound effects.
Be inventive inside the style — visual metaphors beat literal pictures
(the bubble-wrap short: the IBM computer sails on an Ottoman galley, the
company name is written as a tughra and stamped with a seal, the world map is
drawn like Piri Reis's 1513 chart, the last bubble grows into the closed book).
Check facts (dates, names) — the brand is "dramatic but true" (`brand/voice.md`).

## 4. Write `story.mjs`
Start from `projects/bubble-wrap/story.mjs`. It exports:
- `meta` — title, slug, `style: 'ottoman'` or `'inkblot'`, 1080×1920, 30 fps, `duration`
  (voice end + ~2.5 s for the outro), `voice`, `brandKit` ('' = How it
  Started, 'mindtrace' = MindTrace: logo, handle, tagline and outro text come
  from that kit), `outro: { at }` (when the call to action types into the
  caption panel; `text` only to override the kit's).
- `hook` — the hook card (retention rule 8): `{ text: 'This glue was a *FAILURE*' }`.
- `captionChars: 18` — one big caption line at a time (the default).
- `scenes` — `{ start, title, trans, still, draw(ctx, u, S) }` (`still: true` = no rostrum push-in). `u` = seconds into
  the scene. `S.at('word')` = when that word is spoken (sync moments to it).
  `S.cam(zoom, cx, cy)` = camera. `S.k` = the style kit, `S.P` = palette,
  `S.W/S.H` = painting size (940×1060). Ottoman's own transitions: `iris`
  (scalloped gold circle, default), `wipe`, `unroll` (scroll), `flash` (gold),
  `cut`. **Every style** also has the shared ones (table below). `transDur`
  on a scene overrides a transition's length.
- `sfx` — `{ t, type, gain, pitch }`; types: pop, whoosh, paper, chime, stamp,
  thud, pluck, slide, sizzle, wind, rain, waves, crickets, flop, riser, gong,
  clank, alarm, thunder, crack, coins.
- `music` — Ottoman: `{ bpm, root, maqam: 'hicaz'|'rast'|'nihavend', gain, sections:[{from,to,mood}] }`;
  INKBLOT: `{ kit: 'mind', bpm, root, scale: 'minor'|'dorian'|'harmonic'|'major'|'lydian', gain, sections }`.
  Moods: intro, groove, sad, drive, triumph, end (+ `tense` in the mind kit:
  heartbeat + ticking). Match moods to the story's turns (failure → sad,
  comeback → drive, revelation → tense, payoff → triumph).
- INKBLOT sfx extras: tick, heartbeat, splat, fold, blink, typewriter, bell,
  click, snap, buzz, pen, moth.
- **More sfx (both kits)** — impacts: `boom` (cinematic sub drop), `hit`
  (trailer hit), `slam`, `cannon`, `knock`; build-ups: `reverse` (reverse
  cymbal — place it ~1 s before the hit), `riser`, `zoom`; reactions: `ding`
  (right), `buzzer` (wrong), `scratch` (record scratch), `sparkle` (magic),
  `applause`, `crowd` (murmur / bazaar); world: `footsteps`, `door` (creak +
  thud), `glass`, `fire`, `rumble`, `static`, `glitch`, `shutter`, `rip`,
  `page`, `drip`, `bubble`, `clack`; Ottoman colour: `sword` (blade drawn),
  `hooves` (gallop), `strum` (oud strum; `pitch` changes the chord), `zil`
  (finger cymbals).

### Effects (`lib/transitions.mjs`, `lib/fx.mjs`, `lib/stage.mjs`)
**Shared transitions** (`trans:` on a scene, both styles, in each style's colours):

| `trans` | Looks like | Use it for | Sound (added by itself) |
|---|---|---|---|
| `page` | the page turns over, old ink shows through its back | the next chapter, "meanwhile" | page |
| `burn` | the picture burns from the bottom, glowing edge, embers | destruction, "it all went up in smoke", the end of an era | fire |
| `tear` | the paper rips and the halves fly apart | a break-up, a split, a shock | rip |
| `drip` | ink runs down, covers it, slides off | dark turn, the subconscious | drip |
| `shutter` | six camera blades close and open | a photo, a memory, "snap" | shutter |
| `whip` | whip pan with motion blur | fast cut to a new place, "meanwhile across town" | whoosh |
| `zoom` | zoom through into the next picture | going deeper, a closer look | zoom |
| `spin` | spins away, next spins in | confusion, a twist, time passing | whoosh |
| `glitch` | slices slip, colour splits, scanlines | a memory glitch, a lie, tech | glitch |
| `marble` | ebru colour drops bloom, then open | Ottoman chapter change (gorgeous), a dream | drip |
| `tiles` | flips over tile by tile in a wave | a reveal, a list, before/after | clack |
| `doors` | two doors swing shut and open again (palace doors in OTTOMAN) | a new place, behind closed doors, a big reveal | door |

**Sounds added by themselves** (`meta.autoSfx`, on by default): every
transition gets its matching sound (table above; INKBLOT fold → fold,
bleed → splat, blink → blink, wipe → pen, flash → shutter; Ottoman iris →
soft whoosh, wipe → slide, unroll → paper, flash → sparkle), but never when
the story already has a sound within 0.25 s of the cut. Every freeze frame
gets a record scratch.

**Impacts shake the picture by themselves** (`meta.autoShake`, on by
default): a `stamp`, `thud`, `boom`, `hit`, `slam`, `cannon`, `door`, `gong`,
`thunder`, `alarm` or `knock` sfx with gain ≥ 0.5 shakes the painting at that
moment, harder for bigger sounds.

**Freeze frame** (`meta.freezes = [{ t, dur, label, y }]`): at `t` the painting
stops dead, turns into an old photo and a tilted label slaps on ("YEP. THAT
WAS HIM."); the voice keeps going; a record scratch plays. Use it once per
video at most, on the funniest or most surprising line.

**In-scene effects** — `S.fx.*` in any `draw(ctx, u, S)`:
- `S.fx.shake(ctx, u, at, amp, dur)` / `S.fx.punch(ctx, u, at, amt, dur, x, y)`
  — camera shake / quick zoom punch-in; call them **first**, before drawing.
- `S.fx.burst(ctx, u, at, x, y, { kind, n, speed, size, colors })` — particles:
  `dust`, `sparks`, `confetti`, `ink`, `petals`, `paper`, `smoke`, `stars`,
  `coins`, `hearts`.
- `S.fx.impact(ctx, u, at, x, y, { r, color })` — manga hit lines + shock ring.
- `S.fx.speedLines(ctx, u, from, to, { dir, color })` — motion streaks.
- `S.fx.rays(ctx, x, y, u, { color, alpha })` — turning light rays behind something.
- `S.fx.rings(ctx, u, at, x, y, { color, r })` — ripples (a sound, an idea landing).
- `S.fx.flash(ctx, u, at, { color })` — a flash of light.
- `S.fx.spotlight(ctx, u, from, x, y, r)` — everything goes dark but one circle.
- `S.fx.squash(ctx, u, at, x, y, amt)` — squash & stretch on landing (before drawing the thing).
- `S.fx.wobble(u, seed, amp)` → `[dx, dy]` idle drift for floating things.

Pair every effect with a sound on the same frame (`impact` + `hit`/`stamp`,
`burst coins` + `coins`, `confetti` + `ding`/`applause`, `spotlight` +
`reverse` → `hit`). Don't decorate every plate: an effect is a punctuation
mark, so one strong one per beat at most.

**See them all:** `animate/demo/fx-inkblot` and `animate/demo/fx-ottoman` are
reels with every transition and effect, each scene captioned with its name —
copy the code you need. Render one with `node render.mjs demo/fx-inkblot`
(after editing a reel's `LABELS`, run `node demo/make-captions.mjs demo/fx-inkblot`).

Use helpers from the kit before drawing by hand. Animation tools are in
`lib/core.mjs`: `tween`, `ease.*`, `pop`, `shake`, `rng` (seeded — never
`Math.random`, frames render in parallel and must be repeatable).

## 5. Look, fix, repeat
```bash
node render.mjs projects/<slug> --check            # retention warnings only
node render.mjs projects/<slug> --stills 0,1        # the first second: hook card readable? subject big?
node render.mjs projects/<slug> --sheet            # one frame per scene → build/sheet.png
node render.mjs projects/<slug> --stills 3.2,14,41 # full-size PNGs → build/stills/
```
Open the images (Read tool) and run the **slop test** (craft rule 22). Check: **frame 0 makes you want to watch**
(hook card readable at a glance, subject big, nothing important covered by
the hook band), nothing important hidden behind the
header/caption panels, text fits, figures readable at phone size, every
scene different, the key moment lands on its word. Iterate until good.

## 6. Render + verify
```bash
node render.mjs projects/<slug>                    # → projects/<slug>/out/<slug>.mp4 (~1 min on 4 cores)
npm test                                           # engine + story checks + a 1 s render
```
Then verify the MP4 itself: `ffprobe` (1080×1920, h264 + aac, right length),
grab frames at transitions with `ffmpeg -ss <t> -i out.mp4 -frames:v 1`, and
measure loudness (`ffmpeg -i build/mix.wav -af ebur128 -f null -` → about −14 LUFS).
You cannot hear the audio — say so, and ask the owner to listen.

## 7. Hand-off: post copy + schedule
1. Send the MP4 to the owner (SendUserFile).
2. Use the **publisher** agent (`.claude/agents/publisher.md`) to write
   `content/posts/<YYYY-MM-DD>-<slug>.md` (same format as the other files
   there: hook, summary, fact-check notes, and title/description/hashtags for
   YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, always with the
   brand hashtags) and to add one row per platform to `content/schedule.md`.
   Give it the exact voice-over text, the dates/facts shown on screen, and
   tell it: **US audience**, times in US Eastern Time with the owner's
   Philippine time next to them (PHT = ET + 13 h Nov–Mar, + 12 h in US
   daylight saving), status `ready`, and no clashes with existing rows.
3. Check its file and rows yourself (dates, weekday, PHT day roll-over,
   no claims the video does not make).
4. Commit `story.mjs`, `words.json`, `voice.mp3`, the post file and the
   schedule. Do not commit the MP4 or `build/` (gitignored, too large).

**Never post anything without the owner's explicit yes**, and never mark a
row `posted` unless the owner says they posted it.

## Length, hook and loop (the owner's rules, all styles, Dec 2026)
- **30–59 s and 80–150 words.** Never 60 s or more: a longer script is rewritten and
  re-voiced (`node animate/voice.mjs`) before it is animated. `--check` warns.
- **Hook in the first 1–2 s**, with 2–3 cuts inside it.
- **Fast pacing**: a new picture every 1.5–2.5 s.
- **Loop ending**: no outro card. The last shot returns to the first shot's framing, and the
  last line leads back into the first, so a replay runs on without a seam.

## 2.5D in Blender (Rick's Clips quality — how the shorts are rebuilt since Dec 2026)
The channel's 2D characters (`styles/toon/character.mjs`) stand as cut-outs in real
lit Blender sets: `animate/projects/<slug>-25d/story3d.py` (`META` + `SHOTS`), engine
`animate/blender/` — read `animate/blender/README.md` first. Template:
`projects/kentucky-fried-chicken-25d/`. Every short uses the Rick's Clips camera grammar
(README → "Rick's Clips camera grammar"): every shot moves; worm's-eye, bird's-eye,
dutch, macro, over-the-shoulder (`T.Actor(..., back=True)` blurred in front), framed
through a doorway/window (`K.frame_through`), lens zooms (`cam.zoom`) and one dolly
zoom on the shock (`cam.vertigo`); whip pans, the odd dissolve; and a **seamless loop**:
the last shot lands on the first frame (`finish.py` prints the `loop seam`). Stills:
`<bpy python> animate/blender/render.py <project> --still 0,12.5`. Full renders run in
the cloud: add the slug to `animate/render-queue.txt` and push (`.github/workflows/render-3d.yml`);
the MP4 is the run's `video--<slug>` artifact.

## 2.5D STICKMAN CARTOON (the default for The Origin of Things)
**Every new stickman short is made with `animate/origin3d/` — read `animate/origin3d/STYLE.md` first.**
(The owner switched to it in Dec 2026. The older engine below, `styles/toon` + `projects/*-toon`, stays only so the
older shorts still render; don't start new videos there.)
- Flat 2D cast + the host from the logo in real lit 3D worlds (three.js in a headless browser): 31 expressions,
  lip-sync, gestures on the words, reactions, walks, animals, crowds, 15 ready-made era sets, explainer graphics,
  freeze frames, time-lapse, weather, depth of field, a camera that never stops, a seamless loop, no outro card.
- Order: `origin3d/script.py hooks|doctor` → `origin3d/new.py <slug> --script …` → write `projects/<slug>/story.js`
  → `origin3d/make.py projects/<slug> --sheet` and `--check` → **send the owner the sheet, wait for an OK** →
  `--draft` → full render (locally or in the cloud: `animate/render-queue-o3d.txt`) → `--thumb` → hand-off (below).
- Every render prints a motion check, a frame check and writes `out/<slug>-review.jpg`; `origin3d/compare.py`
  measures it against the reference shorts. Fix what they flag before sending.
- Projects are named `<topic>-o3d`. Remakes reuse the old short's voice-over (tightened) and checked facts.
- **Viral kit on every new short** (STYLE.md → "Viral kit"): `meta.hook` (+ `meta.hookB` for an A/B opening),
  `meta.rehook` at the twist, `meta.pops` for key numbers, `meta.look`, `meta.question` for the pinned comment,
  `meta.description`; voices tightened at `--speed 1.12`. The render writes the thumbnail and `out/<slug>-post.md`.
  When the owner sends a retention graph: `origin3d/retention.py projects/<slug> <drop times>`, then add the lesson.
- **More viral kit** (STYLE.md → "More viral kit"): `meta.series` + `meta.part` (plan: `content/series.md`), the orange
  cat cameo (`meta.cameo`) in every short, `meta.waitFor` before the reveal, `meta.light` and `meta.foreground` for
  depth and mood, `meta.coldOpen` when the payoff is visual. Every 5 parts of a series → `origin3d/longform.py`.
  Hook A/B results go in `content/ab-tests.md`.
- **Quality score**: every full render prints `QUALITY SCORE n/100` with its reasons and logs it in
  `content/quality-log.md`. Read the log's last rows before a new short; aim for A (90+), never deliver below B
  without telling the owner why. Blocked views and captions on faces are now found (and mostly fixed) automatically.
- **Quality pass (Dec 2026, automatic — STYLE.md → "Quality pass")**: painted grain + ground grime on every 3D surface;
  masonry walls (`masonBox(..., 'stone'|'brick'|'earth'|'planks')` — never a plain `box` for stone or brick); heads with
  cel shadow, highlight and warm cheeks; bodies always shaded with a rim light; contact shadows under feet; mist that
  fades near the camera; speed effects that keep the subject sharp. When checking stills, judge these: no flat plastic
  walls, no whited-out frames, every character reads as round and standing on the ground.
- **Quality pass round 2 (automatic):** crisp finish (highlight-only glow + `meta.pop` contrast/colour), sharper
  backgrounds (`dof` .55 default), hand-painted grounds (stone cobbles, bladed grass, pebbled dirt, rippled sand),
  framed windows with curtains, cloth shading and folds on every torso. Stills check: backgrounds readable, no grey
  haze, ground has detail up close.
- **Quality pass round 3 (automatic):** eye shine + bolder outlines; slow push on still shots (`hold: true` to keep one
  still) and a punch in on every hard cut; distant townspeople dressed for the era + birds; gold words pop bigger with a
  burst. Use `hot` words for the 3–6 most important words of the script — the burst only works if it's rare.
- **Master prompt (Dec 2026): set `meta.master: true` on every 2.5D short** — ~78 % 0.3 s cross-dissolves, smooth moving
  shots, no speed lines or cut punch, a light change in the last act (`meta.light` near 80 %). STYLE.md → "The master
  prompt in the engine".
- **Clarity rule (Dec 2026):** pictures are sharp — no background blur (`style.json` dof 0), no soft foreground blobs
  (`meta.softForeground` only on purpose), short motion blur. Never set `meta.dof`; one shot may use `dof: .3`.
- **The toolbox, in order:** the 2.5D engine makes the short → Blender props for landmarks and objects the built-in
  boxes can't do well → Remotion `PropReveal` for 3D hero shots, intros, chapter cards and thumbnails.
- **Remotion hero shots** (STYLE.md → "Remotion hero shots"): `animate/remotion3d/` (Remotion + three.js + React Three
  Fiber) renders a 3 s 3D reveal of any Blender prop with a title — composition `PropReveal`, props
  `{"model":"trireme","title":"WHY SHIPS HAD EYES","ground":"#3f7fa8","sky":"#8ec9f0"}`; it frames the model from its
  size. Use it for: long-form/compilation intros and chapter cards, community posts, Shorts thumbnail tests, and a
  B-roll beat when a short needs a clean "here is the thing" moment. The 2.5D engine is still the short itself.
  Render in the cloud (Actions → Remotion → Run workflow, or a line in `animate/remotion3d/queue.txt` pushed to main) —
  the MP4 is the "remotion-output" download. In Claude's session: `npx remotion render src/index.ts PropReveal out/x.mp4
  --props='{...}' --browser-executable=<Playwright chrome-headless-shell> --gl=swangle` (look at 2–3 stills first with
  `npx remotion still … --frame=N --scale=.3`). Title text follows the channel's voice.md; never another channel's handle.
- **Blender props** (STYLE.md → "Blender props"): detailed landmarks and objects (temple, amphora, and any new one
  written in `animate/blender/props.py`) are built by the Blender workflow in GitHub Actions, saved to
  `origin3d/assets/models/`, and used as `['model', pos, { name }]` with the engine's toon look. For a new short,
  plan which landmark props it needs first; build missing ones in Blender before the storyboard.
- **Quality gate before every full render** (learned from the first nine remakes — STYLE.md → "Lessons"):
  1. `make.py --shots` → no "three shots in a row" / "same angle" notes left that you didn't choose on purpose.
  2. `make.py --sheet` → look at every frame: no camera inside a prop or a crowd, every face whole, no empty
     close-up, captions clear of faces, graphics readable, stamps short.
  3. Stills of the risky moments (drones, close-ups, split screens, the loop shot) at full size.
  4. After the render: motion ≥ 12 % (15 % is Rick's level), still frames < 3 %, loop seam < 15 — then look at
     `out/<slug>-review.jpg` and redraw only the frames of a bad shot (delete them from `build/frames`, run make.py again).

### The older stickman engine (styles/toon — old shorts only)
Everything is in `styles/toon/STYLE.md`; in short:
- `meta.style: 'toon'`, `brandKit: ''`, `music: { kit: 'toon', bpm: 120, root: 'F', … }`.
- Stories `import * as T from '../../styles/toon/remake.mjs'` and write each shot in one line:
  `{ at: 'word', trans: 'pop', ...T.shot({ set, light: 'day', actors: [T.act(at, T.CAST.host,
  { pose, mood, talk: true })], move, cam }) }`.
- The look: big round white heads with deadpan faces, stick limbs, 36 hats, cel-shaded
  3D sets, cartoon skies, Luckiest Guy captions (1–2 words a beat, yellow punch words,
  lower third), a round logo badge, a progress bar with a running stickman.
- The host from the logo (red jacket, round glasses, messy hair) narrates on camera and
  opens and closes every video.
- The zoom rhythm (always on): the picture snaps in or out on every caption beat, pushes in
  between beats, and lands every cut zoomed in; captions stay still (`styles/toon/zoom.mjs`;
  tune with `meta.zoomBeat = { levels, snap, push, … }`, off with `meta.zoomBeat = false`).
- Transitions: pop, boom, circle, smack, spin, scribble.
- Cartoon sfx: boing, slideup, slidedown, honk, squeak, zip, pop.
- B-roll: `T.insert` (sunburst pop-up picture) and `T.screen` (the host's wall TV), both
  able to show an old OTTOMAN VOX storyboard live.
- Framing: two-shot `cam: { target: [0, 1.2, z], dist: 4.3 }` with actors at ±0.45 m;
  close-up `{ target: [x, 1.3, z], dist: 1.95 }`.

## OTTOMAN VOX (2D Ottoman, Vox explainer)
Use it when a story needs **explaining** — a route, a price, a date, a word's
origin, a rise and fall: the Ottoman cast stays 2D miniature, the evidence
is shown Vox-style. Everything in `styles/ottomanvox/STYLE.md`; in short:
- `meta.style: 'ottomanvox'`, `brandKit: ''`, `music: { kit: 'vox', maqam: 'hicaz', … }`.
- Scenes may set `source: 'Natural Earth'` (shown as "SOURCE: …" on the plate).
- Draw Ottoman things with `S.k` as always, but place them with
  `S.v.cutout(ctx, x, y, { w, h, ox, oy, at, enter: 'drop' }, c => k.figure(c, 0, 0, {...}))`.
- One device per beat: map for a journey, clipping for a word/quote, counter
  for a number, chart for a rise/crash, photo for "this is him", headline for
  the key sentence; mark it on the spoken word with a highlighter/circle/arrow
  and a `marker` sound. Desk sounds: `marker`, `tape`, `swish`, `pin`, `counter`, `scan`.
- Maps use real coordinates `[lon, lat]` — never invent geography.
- **The hook is a B-roll montage** (Dec 2026: 84.2% swiped away from a held
  opening): the first scene gets `shots: [...]` — 4–6 shots, a new picture
  on every key word (`at: 'word'`), each under 1.3 s, mixing the B-roll
  devices (`S.v.film`, `S.v.lens`, `S.v.split`, `S.v.scan`, `S.v.filmstrip`,
  `S.v.focus`, `S.v.leak`) and the fast cuts (`slam`, `flashcut`, `stack`,
  `leak`, `strobe`, `filmroll`, `whipup`, `seal`). Shot 1 = the subject BIG,
  last hook shot = the payoff image. `meta.hookFx` (automatic) adds word
  punches, colour-split + light-leak on cuts, and a reverse + hit after the
  hook card. Older stories without `shots` get an automatic montage
  (`meta.hookMontage`: archive film / close-up / print / lens cuts on their
  words), but new videos get a hand-made one. `--check` warns under 3 cuts in the first 3 s. Reel with every
  device: `animate/demo/vox-hook/`. Full rules: STYLE.md → "The hook".
- **CINEMA (2.5D) — the default look for new OTTOMAN VOX shorts** (`meta.layout:
  'cinema'`): the flat 2D Ottoman cast stands in real 3D sets with lights,
  fog and depth of field, and the camera always moves (push, orbit, crane,
  drop, track…). Build each shot with `S.d3.shot(ctx, { set, light, actors,
  move, labels })`; characters talk (`S.talk()`) and blink (`S.blink(seed)`).
  Mix 3D shots with the Vox devices (a map on the war-room table, a scroll on
  the desk, labels pinned to people). Portrait frames are narrow: keep actors
  within ±0.7 m of the target. Template: `animate/projects/laconic-vox/`.
  Full rules: STYLE.md → "CINEMA".
- **CINEMA 2 — use it for every new cinema short**: characters ACT (`who` +
  `perf`: 23 poses, gestures on their words, 8 moods, real mouth shapes from
  the word timings, walks, turns, reactions, held props), name cards on the
  word a name is said, crowds and armies; a camera director (`whip`, `snap`,
  `dollyzoom`, `arc` + `dutch`, `fly`, `rise`, `parallax`, `handheld`,
  spline `path`, impact `hits`, `flash`, automatic motion blur); 7 more sets
  (lab, ward, theater, forum, battlefield, workshop, city); weather, lens
  flares, film looks, letterbox (`bars`); 3D B-roll (`title3d`, `bars3d`, `route3d` +
  `S.d3.mapXZ`, `frame`, `smoke`); 8 new transitions (whippan, zoomthrough,
  archiris, cloudwipe, inkwash, smoke, curtain, flare); automatic ambience
  per set; `meta.punch` words (zoom kick + hit); new sfx (braam, subdrop,
  drumroll, drone, horn, clash, march, gasp, cheer, gulls, birds, crackle,
  cloth, gust, airy, shimmer). Template: `animate/projects/laconic-cinema2/`;
  reel of every tool: `animate/demo/cinema-kit/`. Follow the playbook in
  STYLE.md → "CINEMA 2" (hook = five shots with five moves, one action per
  line, cut every 1.5–2.5 s, three layers of sound, punch the payoff).

## Style menu (unique, code-drawn, viral-friendly)
Built: **2.5D STICKMAN CARTOON** (the channel default), **OTTOMAN** (history/origins), **OTTOMAN VOX** (history/origins as a Vox explainer), **INKBLOT** (psychology). When the owner
asks for a new look, offer these (each is a new `styles/<name>/`):
- **ANATOMY** — 1800s anatomical engraving: cross-hatched brains and nerves,
  Latin labels, sepia plates (neuroscience, body facts).
- **DREAMCORE** — surrealist dream painting: endless plains, melting clocks,
  doors in the sky, long shadows (dreams, the subconscious).
- **UKIYO** — Japanese woodblock print: flat colour, bold outlines, wave
  patterns, wood grain (discipline, philosophy, focus).
- **BAUHAUS** — 1920s posters: circles, squares, primary colours, big type
  (cognitive biases as geometry).
- **SILHOUETTE** — paper-cut shadow puppets in front of a lamp (fables,
  dark psychology, stories).

## Adding another style
Make `animate/styles/<style>/index.mjs` exporting `createRenderer(project)`
→ `(ctx, t) => void` (see `styles/ottoman/index.mjs`), with its own kit, and
set `meta.style` in the story. Keep the same `S` helpers so storyboards stay
portable.
