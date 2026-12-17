#!/usr/bin/env python3
"""Start a 2.5D STICKMAN CARTOON short from a script (or a voice-over) in one command.

  python3 origin3d/new.py <slug> --script script.txt [--style cartoon|calm] [--voice am_michael] [--speed 1.12] [--topic "Santa"]
  python3 origin3d/new.py <slug> --audio my-voice.mp3 [--topic …]
  python3 origin3d/new.py <slug> --script dialogue.txt --cast "HOST=am_michael,SANTA=bm_george"   two or more voices

It runs: voice (Kokoro, or your recording) → word timings (transcribe.mjs) → pause trimming (tighten.py) →
the script doctor → projects/<slug>/story.js, a first storyboard with one shot per sentence for you
(or Claude) to fill in. In a dialogue script every line starts with its speaker: "SANTA: Ho ho ho."
Nothing is rendered: look at it with make.py --sheet, then make.py --draft.
"""
import argparse, json, os, re, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('--script'); ap.add_argument('--audio'); ap.add_argument('--voice', default='am_michael')
ap.add_argument('--speed', type=float, help="the voice's speed (default: the style's own, 1.12 for cartoon)"); ap.add_argument('--style', default='cartoon', help='narration style: cartoon (energetic, the default since Dec 2026) or calm'); ap.add_argument('--topic'); ap.add_argument('--cast', help='SPEAKER=voice,… for a dialogue script')
ap.add_argument('--no-tighten', action='store_true'); ap.add_argument('--text', help='the script of a recording given with --audio (used if transcription is not reachable)')
A = ap.parse_args()
P = os.path.join(ROOT, 'projects', A.slug); os.makedirs(P, exist_ok=True)
run = lambda *c: subprocess.run(list(c), cwd=ROOT, check=True)
VOPT = ['--style', A.style] + (['--speed', str(A.speed)] if A.speed else [])

speakers = []
if A.audio:
    shutil.copy(A.audio, os.path.join(P, 'voice.mp3'))
    if A.text: shutil.copy(A.text, os.path.join(P, 'script.txt'))
elif A.script:
    text = open(A.script).read(); shutil.copy(A.script, os.path.join(P, 'script.txt'))
    if A.cast:   # one voice per speaker: render each line, then join them
        cast = dict(x.split('=') for x in A.cast.split(',')); lines = [l for l in text.splitlines() if l.strip()]
        parts = []
        for i, l in enumerate(lines):
            m = re.match(r'\s*([A-Z][A-Z0-9 ]*):\s*(.+)', l); spk, said = (m.group(1).strip(), m.group(2)) if m else ('HOST', l)
            d = os.path.join(P, f'.line{i}'); os.makedirs(d, exist_ok=True); open(os.path.join(d, 'line.txt'), 'w').write(said)
            run('node', 'voice.mjs', os.path.join(d, 'line.txt'), d, '--voice', cast.get(spk, A.voice), *VOPT)
            parts.append(os.path.join(d, 'voice.mp3')); speakers.append((spk, len(said.split())))
        lst = os.path.join(P, '.lines.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
        run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c:a', 'libmp3lame', '-q:a', '2', os.path.join(P, 'voice.mp3'))
        for i in range(len(parts)): shutil.rmtree(os.path.join(P, f'.line{i}'), ignore_errors=True)
        os.remove(lst)
    else: run('node', 'voice.mjs', A.script, P, '--voice', A.voice, *VOPT)
else: sys.exit('give --script or --audio')
def estimate_timings():
    # no transcription service: spread the script's words over the stretches of speech in the voice, by length
    import numpy as np
    text = open(os.path.join(P, 'script.txt')).read().split()
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(P, 'voice.mp3'), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32); hop = 160; e = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(1)); on = e > np.percentile(e, 95) * .06
    segs, start = [], None
    for i, v in enumerate(np.r_[on, False]):
        if v and start is None: start = i
        if not v and start is not None:
            if segs and (start - segs[-1][1]) * .01 < .12: segs[-1][1] = i
            else: segs.append([start, i])
            start = None
    segs = [(a * .01, b * .01) for a, b in segs if (b - a) * .01 > .05]; total = sum(b - a for a, b in segs)
    weights = [len(w) + 2 for w in text]; per = total / sum(weights); words, si, used = [], 0, 0.0
    for w, k in zip(text, weights):
        d = k * per
        while si < len(segs) - 1 and segs[si][0] + used + d > segs[si][1] + 1e-3: si += 1; used = 0.0
        a = segs[si][0] + used; words.append({'w': w, 'start': round(a, 3), 'end': round(a + d, 3)}); used += d
    json.dump({'engine': 'estimated from the script (no transcription service)', 'text': ' '.join(text), 'words': words}, open(os.path.join(P, 'words.json'), 'w'), indent=1)
    print('word timings estimated from the script and the pauses in the voice (check the captions on a sheet)')
try: run('node', 'transcribe.mjs', os.path.join(P, 'voice.mp3'), P)
except subprocess.CalledProcessError:
    if not os.path.exists(os.path.join(P, 'script.txt')): sys.exit('transcription is not reachable: give the script with --text so the timings can be estimated')
    estimate_timings()
if not A.no_tighten: run(sys.executable, 'tighten.py', P)
words = json.load(open(os.path.join(P, 'words.json')))['words']
if speakers:   # mark who says each word, so only that character's mouth moves
    k = 0
    for spk, n in speakers:
        for w in words[k:k + n]: w['spk'] = spk
        k += n
    data = json.load(open(os.path.join(P, 'words.json'))); data['words'] = words; json.dump(data, open(os.path.join(P, 'words.json'), 'w'), indent=1)
run(sys.executable, os.path.join(HERE, 'script.py'), 'doctor', P, *(['--topic', A.topic] if A.topic else []))

# a first storyboard: one shot per sentence, cut on its first word
sents, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[.!?…]$', w['w']): sents.append(cur); cur = []
if cur: sents.append(cur)
dur = round(words[-1]['end'] + .45, 2)
moves = ['push', 'orbit', 'crash', 'dollyZoom', 'push', 'orbit']
shots = []
for i, s in enumerate(sents):
    at = '0' if i == 0 else f"{max(0, s[0]['start'] - .08):.2f}"   # seconds: the sentence's first word, a beat early
    mv = moves[i % len(moves)]
    shots.append(f"  // {' '.join(w['w'] for w in s)}\n  {{ set: 'studio', at: {at}, ...S.cam.{mv}({{ target: [0, 2.0, 0] }}) }},")
spk_note = f"\n// speakers: {sorted(set(s for s, _ in speakers))} — give each character talk: 'NAME' so only they lip-sync" if speakers else ''
story = f"""// {A.slug} — 2.5D STICKMAN CARTOON. First draft made by origin3d/new.py: one shot per sentence in a placeholder studio (no host: build each set with the story's own people).
// Replace the sets, cast and camera with the real storyboard (origin3d/STYLE.md).{spk_note}
import {{ LIB }} from '../../origin3d/library.js';
export const meta = {{ title: '{A.slug}', slug: '{A.slug}', voice: 'voice.mp3', duration: {dur}, hot: /^$/,
  pace: 1.45, camSpeed: 1.9, punch: .1, pulse: .03, energy: 1.2 }};   // viral defaults: quick cuts, bigger moves, bouncy acting
export const sets = {{
  studio: W => LIB.newsroom(W, {{ people: [] }}),   // no host (owner's rule): replace with the story's own sets and people
}};
export const shots = S => [
{chr(10).join(shots)}
];
export const tags = [];
export const sfx = S => [];
export const music = {{ bpm: 112, root: 50, scale: 'major', moods: [[0, 'warm']] }};
"""
open(os.path.join(P, 'story.js'), 'w').write(story)
print('\nready:', os.path.relpath(P, ROOT), f'— {len(sents)} shots, {dur} s. Next: write the storyboard, then make.py --sheet and --draft.')
