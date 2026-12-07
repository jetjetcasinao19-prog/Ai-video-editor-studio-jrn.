# Rick's Clips (@RicksClips3000): measured style spec

Studied 2026-12-07. Full write-up (with the gap list): the "Rick's Clips style spec" Claude doc.
Numbers are medians of a frame-by-frame study of 19 of his shorts (~33,000 frames) by a public kit,
github.com/parthandparthfamily-cloud/ricksclips (docs/07_RICKS_DEEP_STUDY.md), checked by eye on its
frame sheets. The cloud session could not download the videos itself (YouTube blocked).
Companion: `ricks-clips-study.md` (thumbnails, titles, view counts).

| Measure | Rick's median (range) | Our target |
|---|---|---|
| Length | 60.5 s (39–66) | owner's rule: 30–59 s |
| Narration | 3.67 words/s, ≤ 6 pauses > 0.3 s | 3.6–3.8 words/s |
| New picture | every 2.1 s (1.5–3.2) | ≤ 2.2 s |
| Hard cuts | 0 a video (0–2) | 0–2, on a word start |
| Frames with motion / still | 96.6 % / 3.4 % | still ≤ 4.5 % (`animate/study/qa_motion.py`) |
| Longest still | 0.47 s | ≤ 0.7 s |
| Camera moving / rolling | 83 % / 38 % of frames | flight zoom, roll ±1–1.5° |
| Push in / pull back | 45 % / 17 % of frames | ~1 in 5 moves pulls back |
| Music under the voice | 20 dB | `music.under` 19 dB (animate), volume 0.1 (edit-this) |
| SFX | 7.7 hits per 10 s, ~12 dB under voice; 35 % of scene changes | ≤ 9 per 10 s, whoosh on every 3rd change |
| End after last word | 0.27 s, no outro | 0.3 s, no outro on Shorts |
| White flashes | 0–1 a video | only for a real light |

Camera: a fast eased move (0.3–0.6 s) about every 2 s, then a slow drift; never parked; scale jumps
macro → wide → face. Scene changes are camera moves (moving dissolve of 6–10 frames, pull-back reveal,
follow the object, orbit, foreground wipe, push-through, speed whip, X-ray dive), not cuts.
Motion is NOT pulsed on words: the world moves all the time and actions match the words' meaning.
Acting: the character does what the narrator says on that word; expression changes every 0.3–0.8 s;
reactors in ~25 % of frames; background life always on; 3–6 in-world signs carry jokes and facts.
Hook: frame 0 shows the hook happening, a second visual beat by 2.5 s. Story: hook → "You see," →
mockery line → escalation with time markers → "Wait…?" → twist → "You see," explanation shown
physically → a short physical last line that calls back to the hook.
Captions: 1–2 words, white with a black outline, ~y 1300 of 1920 (ours stay at y 1430 because our
close-up heads are much bigger than his).
What decides views is the idea and title, not the craft: a story with a person, a trick and a twist,
never a school explainer ("The Science Behind…" flopped at 123K).
