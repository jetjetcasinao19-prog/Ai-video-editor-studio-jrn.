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
- The pacing and voice notes below come from public write-ups (sources at the end),
  not from frame-by-frame measurements.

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

## Sources

- Channel data and thumbnails: youtube.com/@ricksclips3000 (yt-dlp list, i.ytimg.com covers)
- [Rick's Clips 3000 — YouTube](https://www.youtube.com/@RicksClips3000)
- [One-minute stick figure cartoons: 186M views in 26 days · Pamelys](https://pamelys.com/gratuit/ricksclips3000?lang=en) (summarised by the search; the page itself was not reachable from here)
- Creator style kits listed by the search: github.com/jusnie/RicksClips and
  github.com/shelohermituss-hub/Ricksclip- (descriptions only, not read; their own
  notes say the reference material belongs to the original creator and is for study
  only)

Study for style only: no frames, characters or art of theirs are copied.
