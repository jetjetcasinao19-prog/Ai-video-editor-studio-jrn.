# AI Video Editor Studio — project rules

These rules apply to every Claude session and every team agent in `.claude/agents/`.

## The product
- `index.html` is the whole app: one file of HTML, CSS and JavaScript, no build step.
- The owner develops on an Android phone with Claude and GitHub.

## Non-negotiable rules
1. Read the existing code before changing it.
2. Never remove a working feature without the owner's approval.
3. Everything must work in Android Chrome.
4. Keep the layout mobile responsive (no sideways scrolling at 360px width).
5. Give complete replacement files when the owner has to copy code by hand.
6. Explain exactly how to update the GitHub repository from a phone.
7. Test before saying something works: run `node tests/editor.test.js`
   (and `node tests/ai-captions.test.js` for AI captions, `node tests/caption-style.test.js`
   for subtitle styling; both need internet; `node tests/scene-detection.test.js`
   for scene detection, `node tests/transitions.test.js` for the timeline,
   `node tests/music.test.js` for background music,
   `node tests/templates.test.js` for templates,
   `node tests/assistant.test.js` for the AI assistant,
   `node tests/mp4-export.test.js` for MP4 export,
   `node tests/projects.test.js` for projects,
   `node tests/capcut.test.js` for Send to CapCut,
   `node tests/stickman.test.js` for the Stickman Director,
   `node tests/stickman-voice.test.js` for its AI narration voice; needs internet,
   `node tests/story.test.js` for the AI Story Studio,
   `node tests/prompt.test.js` for the AI Prompt panel,
   `node tests/studio.test.js` for the Prompt Studio and the red look,
   `node tests/edit-this.test.js` for ⚡ Edit this in the app,
   `node tests/google-ai.test.js` for the Google AI key in the Prompt Studio).
8. Phones have little RAM: avoid loading whole videos into memory, free object
   URLs, stop media tracks, avoid heavy libraries unless the owner agrees.
9. Never claim a feature works unless it has been implemented and tested.
10. Work on one feature at a time.

## Feature roadmap (in order)
- [x] Captions track (manual, SRT/VTT import, SRT download, burned into export)
- [x] AI automatic captions (Whisper on-device via transformers.js; tests/ai-captions.test.js)
- [x] Subtitle styling (presets, fonts, colours, box, position; tests/caption-style.test.js)
- [x] Automatic scene detection (hard cuts; tests/scene-detection.test.js)
- [x] Video transitions (clip timeline, 8 transitions, fade in/out; tests/transitions.test.js)
- [x] Background music controls (volume, offset, loop, fades, ducking; tests/music.test.js)
- [x] Video templates (7 built-in + saved "My templates"; tests/templates.test.js)
- [x] AI-assisted editing (remove silences, highlight reel, title ideas; tests/assistant.test.js)
- [x] MP4 export (H.264 + AAC/Opus via MediaRecorder, WebM fallback; tests/mp4-export.test.js)
- [x] Project management (save/open in IndexedDB, optional kept media, autosave, backup file; tests/projects.test.js)
- [x] Send to CapCut (share sheet hand-off after export + Open CapCut link; tests/capcut.test.js)
- [x] Stickman Director (`stickman.html`: story → stickman script → animated video export; tests/stickman.test.js)
- [x] Stickman narration voice + Signature character (Kokoro TTS on-device, voice in export, .wav; tests/stickman-voice.test.js)
- [x] AI Story Studio (`story.html`: topic → scenes → image/video prompts for Flow, ChatGPT, Gemini, Grok → join clips; tests/story.test.js)
- [x] Story styles gallery (41 styles incl. 2026 trends, covers in img/styles, free in-app start images; story-styles.js; tests/story.test.js)
- [x] My Google Flow link, ✨ Claude writer, Claude Cartoons styles (46 styles), word-pop captions, accurate covers (tests/story.test.js)
- [x] AI Prompt panel (typed commands/scripts run the editor; prompt → picture via free Pollinations.ai, download or show on video; tests/prompt.test.js)
- [x] Prompt Studio + red restyle (prompt queue → free pictures, Stickman, or guided copy/open/share hand-off to Flow, Gemini, ChatGPT, Grok — no automation of those sites; .txt/.csv; start frames; tab bar; tests/studio.test.js)
- [x] ⚡ Edit this in the app (the edit-this skill on the phone: brand, Whisper captions with word highlight, cut pauses, max length, hook intro card, punch/slow zoom, Wikimedia B-roll, pop-ups, whoosh/pop, progress bar, logo, outro, export, thumbnail, post text, ET/PHT schedule; never posts; tests/edit-this.test.js)
- [x] My Google Flow account (owner's Gmail saved only on the phone, never in code: Flow buttons open flow.google.com in that account via authuser; Google sign-in with the email filled in; shared by index.html and story.html; accepts flow.google.com project links; tests/studio.test.js, tests/story.test.js)
- [x] Google AI in the Prompt Studio (owner's own Gemini API key, saved only on the phone: Gemini Omni Flash videos (Veo was shut down in the Gemini API on Oct 22, 2026) and Nano Banana pictures via the REST interactions endpoint; cost shown and confirmed before spending; USE IN EDITOR; Flow itself has no API, so it stays a hand-off; tests/google-ai.test.js)

## "Edit this" workflow (server side)
When the owner says "edit this", use the `edit-this` skill
(`.claude/skills/edit-this/SKILL.md`). It runs `pipeline/edit.mjs` (FFmpeg +
OmniRoute gateway if `OMNIROUTE_URL` is set, else Groq Whisper or local Whisper
+ HyperFrames intro; effects: zoom, B-roll from files, Wikimedia Commons images
(no key) or Pexels, text pop-ups, sound effects, progress bar), writes post copy to
`content/posts/` and adds a row to `content/schedule.md`. Test it with
`cd pipeline && npm test` (OmniRoute: `node test/omniroute.test.mjs`). Never post to social media without the owner's
explicit yes in the conversation. Guide: `docs/AI-WORKFLOW.md`.

## Animated shorts from code (server side)
**Always ask which style first** when the owner says "edit this in 2D cartoon" or names no style: show the
numbered list in the `animated-short` skill and wait. Never pick a default.
When the owner says **"edit this in 2.5D stickman cartoon"** (any spacing/capitals, e.g. "2.5D stick man Cartoon"),
**"edit this in 2D(OTTOMAN)"**, **"edit this in 2D(OTTOMAN VOX)"**, **"edit this in 2D(INKBLOT)"**
(or "edit this in 2D(<style>)"), or sends a voice-over or script and asks for an
animated short / cartoon "written from code", use the `animated-short` skill
(`.claude/skills/animated-short/SKILL.md`). It lives in `animate/`
(Node canvas frames → FFmpeg, Python-generated score and sound effects).
Styles: **2.5D STICKMAN CARTOON** (usual for The Origin of Things; every new 2.5D short is made with
`animate/origin3d/` since Dec 2026 — 2D cast and the host from the logo in lit three.js worlds, guide
`animate/origin3d/STYLE.md`, render `python3 animate/origin3d/make.py projects/<slug>` or in the cloud via
`animate/render-queue-o3d.txt`; the older `styles/toon` engine stays only for the older `*-toon` shorts), OTTOMAN (Ottoman miniature painting), OTTOMAN VOX (the same 2D Ottoman
figures explained Vox-style: paper cutouts, halftone archive prints, highlighter,
real maps with routes, counters, charts, parallax — guide
`animate/styles/ottomanvox/STYLE.md`, example `animate/projects/tulip-mania/`) and INKBLOT (Rorschach psychology
case file: living mirror-symmetric ink blots, red-pen notes — for psychology
topics; guide `animate/styles/inkblot/STYLE.md`). Every short: 30–59 s (80–150 words), the hook in the first 1–2 s, a new picture
every 1.5–2.5 s, and a loop ending (the last shot returns to the first). Study a reference
video: `python3 animate/study/study.py video <file|url>` (YouTube may block cloud downloads; never
work around its bot check). Script only, no recording:
`node animate/voice.mjs` (Groq Orpheus or local Kokoro TTS).
Setup: `bash animate/setup.sh` (`--voice` also installs Kokoro).
Test: `cd animate && npm test`. Examples: `animate/projects/bubble-wrap/`
(Ottoman), `animate/projects/zeigarnik-effect/` (INKBLOT).
Like `pipeline/`, it is not part of the phone app and is left out of Pages.

## Google Flow MCP (merged repo)
`google-flow-mcp/` is the owner's fork of google-flow-browser-mcp, merged with
its history. It is a separate Node.js MCP server that drives the Google Flow
website with Playwright in the owner's own Chrome on a computer. It is not part
of the phone app and does not run in cloud sessions. Google's terms don't allow
automating its apps and the tool hides from bot detection, so don't run it for
the owner or wire it into `index.html`; point to Prompt Studio → Google AI
(API key) or the Flow hand-off instead. Never commit `google-flow-mcp/config/flow.config.json`.
Read `google-flow-mcp/ABOUT-THIS-FOLDER.md` first.

## OmniRoute and Remotion (linked repos)
`omniroute/` and `remotion/` are git **submodules**: links to the owner's forks
jetjetcasinao19-prog/OmniRoute and jetjetcasinao19-prog/remotion at a fixed
commit (each is 0.6–1 GB, so they are not copied in). They are empty until
fetched: `git submodule update --init --depth 1 omniroute` (or `remotion`), or
clone with `git clone --recurse-submodules --shallow-submodules`. To move a
link to a newer version: fetch it, check out the commit inside the folder,
then commit the folder. The pipeline reaches OmniRoute through `OMNIROUTE_URL`
(a running OmniRoute server), not through this folder.
GitHub Pages is published by `.github/workflows/pages.yml`, which leaves the
submodules, `pipeline/` and `google-flow-mcp/` out (Settings → Pages → Source:
GitHub Actions). Never switch Pages back to "Deploy from a branch": the default
builder downloads the submodules and fails.

## Remotion + three.js + React Three Fiber (`animate/remotion3d/`)
3D videos written in React: Remotion 4.0.550, three 0.187, @react-three/fiber 9.8.2, @remotion/three, drei. 9:16 at 30 fps;
the Blender models in `animate/origin3d/assets/models/` are served as `staticFile('models/<name>.glb')` and drawn with
the same toon shading + ink outline. Example: `src/TempleShot.tsx`. Setup `cd animate/remotion3d && npm install`;
test `npm test`; preview `npm run studio`; render `npx remotion render src/index.ts TempleShot out/temple.mp4`
(in Claude's cloud session add `--browser-executable=<Playwright chrome-headless-shell> --gl=swangle`, because
remotion.media is blocked there). Remotion is free for individuals and teams of up to 3; bigger companies need a
company licence. The 2.5D engine (`animate/origin3d/`) stays the main way to make shorts; Remotion is an extra tool.
Cloud: `.github/workflows/remotion.yml` (Actions → Remotion → Run workflow, or list compositions in
`animate/remotion3d/queue.txt` and push) → "remotion-output" download. `PropReveal` = a 3 s reveal of any Blender prop
with a title, used by the animated-short skill. WebGL needs `--gl=swangle`. The `remotion/` submodule is Remotion's source code (the owner's fork), not this install. Not part of the phone app.

## Blender (cloud, GitHub Actions)
`.github/workflows/blender.yml` installs Blender (snap, latest stable — 5.3.1 in Dec 2026) on a GitHub machine and
runs a script from `animate/blender/` headless (Cycles on the CPU; no graphics card). Whatever the script writes to
`animate/blender/out/` is kept as the "blender-output" download for 14 days. Run it from a phone: GitHub app or
github.com → Actions → Blender → Run workflow → script name → Run; or list script names in `animate/blender/queue.txt`
and push to main. Test script: `animate/blender/test_scene.py` (a 9:16 picture + a `.glb` model three.js can load).
Props for the 2.5D shorts: `animate/blender/props.py` builds them (temple, amphora, …); run it with save = yes (or
list it in `queue.txt`) and the `.glb` models are committed to `animate/origin3d/assets/models/` for the engine.
Blender does not run in Claude's cloud session or on the phone. It is not part of the phone app and is left out of Pages.

## radare2 (linked repo, reverse-engineering tool)
`radare2/` is a git **submodule**: a link to the official
radareorg/radare2 repository (not a fork) at a fixed commit. It is a
command-line reverse-engineering framework (disassembler, debugger, hex
editor) for computers, not part of the phone app, and left out of Pages.
Fetch it with `git submodule update --init --depth 1 radare2`; build and
install with `cd radare2 && sys/install.sh --install` (needs gcc and make),
then run `r2 -A <file>`. Use it only on programs the owner has the right to
inspect.

## Claude animation skills (merged repo)
`claude-animation-skills/` is artemnovitckii/claude-animation-skills (MIT), merged with its history. 16 skills that
make 9:16 animations from code (`/graph`, `/stick-figure`, `/vox`, `/ps2`, ...); list and setup in its `README.md`.
`.claude/skills/` holds links to them, so don't run its `install.sh` here. One-time setup on a computer or cloud
session: `bash claude-animation-skills/kit/setup.sh` (`--voice` for the free voice, ~1 GB). Needs ffmpeg, Node 18+,
Python 3.9+. Not part of the phone app and left out of Pages.
In Claude's cloud session `setup.sh` stops at Playwright's browser download (blocked). After it has installed
`kit/node_modules`, copy `dist/gsap.min.js` from `npm pack gsap@3.12.5` into `claude-animation-skills/kit/vendor/`
and set both `HYPERFRAMES_BROWSER_PATH` and `PRODUCER_HEADLESS_SHELL_PATH` to the `chrome-headless-shell` under
`/opt/pw-browsers/` (tested with `/graph`). `/stick-figure` also works there: `bash kit/setup.sh --voice` fails at the
browser step, so create `kit/.venv` and download the Kokoro and Parakeet models by hand (the commands are in `setup.sh`),
then `export CHROME=<that chrome-headless-shell>` before `make.sh`.
`/stick-figure` was upgraded for the owner in Dec 2026 (crew pass): real walk/run/jump cycles, a fast camera toolkit (`camera.js`), the Michael+Puck voice, hair/hats/outfits/20+ expressions/lip-sync, a world kit (city, cars, roads, nature, animals, weather, money), FX,
colour grade + glow, word-highlight captions, `sfxlib.py` sound + music beds, and the "Why is every taxi in New York yellow?"
example (`skills/stick-figure/engine/examples/yellow-taxi/`). Its SKILL.md has the crew rules for viral reels.
Round 3 (Dec 17, 2026): more realistic backgrounds and dressed characters, dead-air cutting, new transitions.
**Owner's rule: no recurring main character or host in new videos** (Folio is retired; the story's own people carry each shot). The Origin of Things shorts still use
`animate/origin3d/` unless the owner asks for one of these styles.

## Brand kits — the owner has TWO channels
| Channel | Niche | Brand kit | Animated style |
|---|---|---|---|
| **The Origin of Things** (@THEORIGINOFTHINGS-YT) | origin stories | `brand/` | 2.5D STICKMAN CARTOON (default), OTTOMAN, OTTOMAN VOX |
| **MindTrace** (@MINDTRACEOFFICIAL-YT) | psychology | `brand/mindtrace/` | INKBLOT |

Each kit has `brand.json` (name, @handle, colours, caption style, intro, outro,
watermark, music volume, hashtags), `voice.md` (how posts sound), `logo.png`
and `preview.png`; `brand/music/` (licensed songs) is shared. Pick the channel
from what the owner says ("for MindTrace", "for The Origin of Things"); if they don't
say, psychology/mind topics → MindTrace, everything else → The Origin of Things, and
say which one you used. Never mix the two channels' handles, logos, calls to
action or hashtags in one video or post. The pipeline uses `brand/brand.json`
unless given `--brand brand/mindtrace/brand.json` (`--no-brand` turns it off);
animated shorts pick the kit with `meta.brandKit` ('' or 'mindtrace').
Preview: `node pipeline/brand-preview.mjs [--brand <kit>/brand.json]` →
`<kit>/preview.png`. All writing must follow that channel's `voice.md`.
The phone app's built-in brand defaults are The Origin of Things (the channel was called How it Started, @HOWITSTARTED-YT1, until Dec 2026).
Publishing target: **US audience** — US English, US Eastern Time posting
schedule (with the owner's Philippine time shown next to it).

## Team
Agents live in `.claude/agents/`. In Claude Code, ask for one by name, for
example: "use the planner agent to plan subtitle styling".

| Agent | Job |
|---|---|
| planner | Breaks a goal into small steps and updates the roadmap |
| app-developer | Builds features in `index.html` |
| tester | Runs tests and checks Android/mobile compatibility |
| reviewer | Reviews changes for bugs, removed features and RAM problems |
| researcher | Researches video topics, trends and facts with sources |
| scriptwriter | Writes video scripts and captions from research |
| video-editor | Plans edits: cuts, captions, music, transitions, formats |
| publisher | Prepares titles, descriptions, hashtags and the posting schedule |

## Content workflow
idea → `researcher` (content/research/) → `scriptwriter` (content/scripts/)
→ `video-editor` (edit plan) → owner edits in the app → `reviewer`
→ `publisher` (content/schedule.md) → owner posts.
