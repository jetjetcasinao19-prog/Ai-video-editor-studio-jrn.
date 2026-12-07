---
name: edit-this
description: The owner's one-command video workflow. Use when the owner says "edit this", "edit this video", "make this a reel/short", or sends a video and asks for it to be edited, captioned, made into content or scheduled. Runs the FFmpeg + Groq + HyperFrames pipeline, writes the post copy and adds it to the posting schedule. NOT for "edit this in 2D(…)" (for example "edit this in 2D(OTTOMAN)") — that phrase means the animated-short skill.
---

# "Edit this" — from raw video to a scheduled post

The same workflow also runs on the owner's phone with no server: the
**⚡ Edit this** panel in `index.html` (Whisper on the phone, Wikimedia B-roll,
canvas effects, post text and schedule). When the owner edits on the phone
and only needs help, point them there; when they send a video here, run the
steps below. Keep both in step: a new effect here should get a matching one
in the app (tests/edit-this.test.js).

You are the owner's whole production team. When they say **"edit this"**, do
every step below without asking questions you can answer yourself. Ask only
for things that are truly theirs to decide (see step 7). Follow CLAUDE.md
(honesty: never say something worked unless you checked it).

## Retention rules (read first)
**Why:** YouTube Studio (Nov 2026) showed **85.1% of viewers swiping away**
from the owner's Shorts; healthy Shorts keep 70%+. People decide in the
first second, so every edit follows these rules:
1. **The video starts on the hook**, the most surprising line or moment, at
   0.0 s. Cut any "hi guys", setup or silence before it (the pipeline's pause
   cutting handles gaps; trim the start of the source if the hook is later).
   If the best line is in the middle, tell the owner and suggest re-recording
   with it first.
2. **No intro card in front of a Short.** An intro card delays the hook.
   Put the hook words on screen *over* the first second instead: a text
   pop-up at `"at": 0.05` (max ~20 characters), e.g. `"THIS GLUE FAILED"`.
   Keep `--title` intro cards for long YouTube videos.
3. **Name the thing in the first 2 s** (the product, person or idea).
4. **25–45 s for Shorts/Reels** while the channel is growing
   (`--max-length 45`); TikTok up to 60.
5. **Something new every 2 s** (Rick's Clips, measured: a new picture every 2.1 s, the camera
   never parked): the `flight` zoom does this by itself; add B-roll, pop-ups or cuts on top.
   Style numbers: `content/research/ricks-clips-style-spec.md`.
6. **Captions: short lines** (the brand `creator` style, word highlight),
   clear of the bottom 20% and right edge where the app's buttons are.
7. **One channel, one promise**: origin stories → The Origin of Things; psychology,
   habits, the mind → MindTrace. Never post a psychology topic on The Origin of Things.

## 1. Find the video
In this order:
1. A video file the owner attached or named in this conversation.
2. A video link they gave: download it with `curl -L -o inbox/<name>.mp4 <url>`
   only if it is their own video or they say they have the right to use it.
3. The newest video in `inbox/`.

If there is no video, say so in one line and offer two choices:
upload one (attach it or put it in `inbox/`), or "make content from a topic"
(then use the researcher → scriptwriter agents to write a script and a shot
list they can film, and stop there — this workflow edits real footage).

## 2. Make sure the tools are installed
```bash
command -v ffmpeg && node -v          # needs ffmpeg and Node 22+
[ -d pipeline/node_modules ] || (cd pipeline && npm ci)
```

## 3. Use the brand kit — pick the channel first
The owner has two channels (see CLAUDE.md → Brand kits): **The Origin of Things**
(`brand/`, origin stories) and **MindTrace** (`brand/mindtrace/`, psychology).
Use the one the owner names; if they don't say, psychology/mind topics →
MindTrace (add `--brand brand/mindtrace/brand.json` to every pipeline command
and read `brand/mindtrace/voice.md`), everything else → The Origin of Things. Tell
the owner which channel you used.
The pipeline reads `brand/brand.json` (The Origin of Things) by default: brand colours, caption
style, logo watermark and the outro card with the owner's @handle. Read
`brand/voice.md` before writing any title, description or hashtag, and add
`hashtags` from `brand.json` to every post. If `brand.json` has no `name` and
`handle` yet, mention once that filling them in adds the watermark and outro.
If the owner asks for music and `brand/music/` has a song, use `--music auto`.

## 4. Choose the options (defaults in brackets)
Read the owner's request: platform → format, any length or style wishes.
- Format: Reels / TikTok / Shorts / Stories → `9:16` [default];
  YouTube → `16:9`; feed post → `1:1`.
- Captions: from the brand kit [default `creator`, word highlight]; `box`, `classic`, `none` when asked.
- `--max-length 45` for Shorts/Reels unless they asked otherwise (retention
  rule 4); TikTok up to `--max-length 60`; YouTube: no limit.
- Language: the target audience is the US, so use `--language en` unless the
  owner says the video is in another language; `--language tl` for Tagalog. Leave it
  out if unsure (auto-detect).
- Music: only if they gave a file or asked for music: `--music inbox/song.mp3`,
  or `--music auto` for the brand song. Only use music they have the right to use.

## 5. First pass (no intro yet)
```bash
node pipeline/edit.mjs "<video>" --out output/<slug> --format 9:16 --max-length 45
```
Transcription uses OmniRoute first when `OMNIROUTE_URL` is set (the owner's
own AI gateway; see docs/AI-WORKFLOW.md), then Groq (`whisper-large-v3-turbo`)
when its key works, and falls back to local Whisper automatically; the report
says which one ran.

## 6. Write the content (you, using the transcript and brand/voice.md)
Read `output/<slug>/report.md` (transcript, what was cut). Then, as the
`publisher` agent describes:
- A short, specific hook title (max ~40 characters for the intro card).
- Per platform: title, description (2–3 lines, a call to action), 3–8 hashtags.
- Check the transcript for mistakes (names, terms like "Zeigarnik"). If unsure,
  cross-check a phrase with a bigger Whisper model. Fix them for the burned-in
  captions with `--fix "wrong words=right words"` (repeatable) in the final pass.
- Shorts/Reels/TikTok: **no intro card** (retention rule 2). Put the hook on
  screen as a pop-up at `"at": 0.05` instead, and keep the total at 25–45 s.
  An intro card (`--title`) is only for long 16:9 YouTube videos.

## 7. Plan the effects (zoom, B-roll, text pop-ups, sound, progress bar)
Effects keep viewers watching. The brand kit (`brand.json` → `effects`) turns
on punch zooms, sound effects and the progress bar by default. Use
`output/<slug>/transcript.json` (word times are on the **output** timeline,
after cuts — the same timeline the plan uses) and write
`output/<slug>/plan.json`:
```json
{ "broll":  [ {"at": 8.2, "duration": 3, "query": "Ford Model T 1910s photograph"},
              {"at": 21.0, "duration": 3, "file": "inbox/broll/factory.mp4"} ],
  "popups": [ {"at": 10.8, "text": "2-minute rule"}, {"at": 40.1, "text": "Dopamine"} ] }
```
- **Zoom** (`--zoom`): `flight` [brand default since Dec 2026] is the Rick's Clips camera
  rhythm: a fast eased move (0.45 s) about every 2 s, mostly pushing in and about 1 in 5
  pulling back, a slow drift between, and a horizon that rolls ±1.2°. Only every third move
  gets a whoosh. `punch` is the older rhythm (zooms at cuts and sentence ends ≥ 4 s apart);
  `slow` for slides or screen recordings (flight and punch crop drawings at the edges);
  `none` if the owner asks.
- **B-roll**: 3–6 moments for a 60 s video, 2.5–3.5 s each, at least ~6 s apart,
  never in the first 2 s (the hook) or over an on-screen reveal. Each one must
  match what is said at that moment. Sources, in this order:
  1. The owner's own clips (`file`, e.g. from `inbox/broll/`).
  2. **Wikimedia Commons images** (default for `query`, no key needed): real
     historical photos, paintings, maps, old ads and documents — ideal for this
     origin-story channel. Write specific, period-aware searches: "Ford Model T
     1910s photograph", "first McDonald's San Bernardino 1948", "Wright brothers
     first flight 1903" — not "car" or "history". Only free licences (public
     domain, CC0, CC BY, CC BY-SA) are used. Wikimedia limits how fast requests
     come from shared cloud addresses, so a run with B-roll can take a minute
     longer; keep it to ≤ 6 queries.
  3. Pexels stock video (`"source": "pexels"`), only if `PEXELS_API_KEY` is set.
  Missing files or searches without a free image are skipped with a note.
  Skip B-roll for animated videos (real photos clash with the art style).
- **Check B-roll**: look at the downloaded image in the contact sheet; if it
  does not match the moment, change the query and render again.
- **Text pop-ups**: the hook at `0.05` s (retention rule 2), then 3–6 key
  words or numbers (max ~20 characters) placed 0.1–0.3 s before the word is spoken. They appear at the top, in the brand
  accent colour, with a pop sound.
- **Sound effects** (`--sfx` / `--no-sfx`): whoosh on every third zoom move and on
  B-roll, pop on pop-ups. Aim for 7–9 hits per 10 s in all (Rick's Clips). Made by the pipeline itself (no licence needed).
- **Progress bar** (`--progress-bar` / `--no-progress-bar`): thin accent bar at the top.
- **Credits are required** for CC BY / CC BY-SA images: copy every entry of
  `credits` in `output/<slug>/report.json` into the post file and into the
  YouTube description (e.g. "B-roll: Iwao, CC BY-SA 2.0, via Wikimedia
  Commons"). Pexels credits are optional but nice.

## 8. Final pass with the HyperFrames intro card (and brand outro)
Vertical Shorts/Reels/TikToks get **no outro card**: Rick's Clips ends ~0.3 s after the
last word, and an outro is where viewers swipe. Add `--outro` only if the owner asks.
Background music sits at volume 0.1 (about 20 dB under the voice, like his).
```bash
node pipeline/edit.mjs "<video>" --out output/<slug> --format 9:16 --max-length 45 \
  --fix "wrong=right" --plan output/<slug>/plan.json --zoom punch
# long 16:9 YouTube videos only: add --title "<hook title>" --subtitle "<second line>"
```
Then **check the result yourself** before showing it:
```bash
ffmpeg -loglevel error -y -i output/<slug>/final.mp4 \
  -vf "fps=1/2,scale=216:-1,tile=6x2:padding=4" -frames:v 1 output/<slug>/contact.png
```
Look at `contact.png` and `thumbnail.jpg` with the Read tool: the first frame
shows the hook pop-up and the subject (would you stop scrolling?), intro readable,
captions readable and not covering faces, watermark not covering anything
important, outro shows the right @handle, picture framed well, pop-ups not
covering faces, B-roll matching what is said, zoom not cutting off important
parts. Pick frames at the B-roll and pop-up times for the contact sheet. If something
is wrong, change the options and render again. Say what you checked.

## 9. Save the post and schedule it
- Write `content/posts/<YYYY-MM-DD>-<slug>.md` with: the video name, the
  transcript summary, and the per-platform title/description/hashtags.
- Add a row to `content/schedule.md` with status `planned` and a suggested
  date/time for the **US audience**: in US Eastern Time with the owner's
  Philippine time next to it (say it is general guidance, not from their analytics).
- **Posting to social media is the owner's decision.** Never post or
  schedule on a platform without their explicit "yes" in this conversation.
  If they say yes and a connected tool can publish (for example the OpusClip
  connector with their social accounts), use it and report exactly what was
  scheduled where. If no such tool is connected, tell them the files are ready
  to upload by hand and mark the row `ready`.

## 10. Deliver
- Send `output/<slug>/final.mp4`, `thumbnail.jpg` and the post file to the
  owner with SendUserFile (videos are not committed to Git; `output/` is ignored).
- Commit `content/posts/…` and `content/schedule.md` and push to the working branch.
- Finish with a short summary: what was cut (seconds), which transcriber ran,
  which effects were used (zoom style, B-roll clips and sources, pop-ups),
  the hook title, where the post is planned, and anything not done.
