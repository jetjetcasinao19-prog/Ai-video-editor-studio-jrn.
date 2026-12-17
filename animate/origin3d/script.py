#!/usr/bin/env python3
"""Script tools for 2.5D STICKMAN CARTOON shorts.

  python3 origin3d/script.py doctor <script.txt | project folder> [--topic "Santa"]
      scores the script before anything is animated: hook, naming the topic early, length and pace,
      long sentences, dead stretches, a rehook in the middle, and whether the end leads back into the start.
  python3 origin3d/script.py hooks --topic "Santa Claus" --twist "Coca-Cola didn't make him red" [--number 1823]
                                   [--payoff "a soda ad made him famous"] [--trait red]
      opening lines in proven patterns, each with the first shot that goes with it.

The doctor also checks energy for a US audience of all ages (Dec 2026, the owner: "make the script catchy, active,
action-driven, with a strong hook, for US viewers"): short punchy sentences, action verbs, talking to "you", a few
exclaimed lines for the cartoon voice, no slow YouTube openers, no passive voice, US spelling and US units.
"""
import argparse, json, os, re, sys

SURPRISE = re.compile(r"\b(but|actually|never|only|wasn't|weren't|isn't|didn't|myth|secret|accident|failure|failed|banned|lie|lied|wrong|nobody|everyone|first|worst|best|crazy|weird|real reason)\b|\?|\d", re.I)
REHOOK = re.compile(r"\b(but|here's|that's not|turns out|until|twist|then|except|instead|so why|the catch|plot twist|wait)\b", re.I)
LEAD_IN = re.compile(r"(started with|began with|because|that's why|all thanks to|it all started|the answer is|and that's how|which is why|has a beginning|comes from|traces back to)\W*$", re.I)
OPEN_BAD = re.compile(r"^(in |on |back in |during )?(the )?(\d{3,4}s?|january|february|march|april|may|june|july|august|september|october|november|december)\b", re.I)

# energy for a US audience (Dec 2026)
WEAK_OPEN = re.compile(r"^(so,?|hey guys|hi,? |hello|today,? (we|i)|in this video|let'?s talk|have you ever wondered|did you know|welcome)\b", re.I)
PASSIVE = re.compile(r"\b(was|were|is|are|been|being)\s+\w+ed\s+by\b", re.I)
ACTION = re.compile(r"\b(smash\w*|crash\w*|grab\w*|slam\w*|explod\w*|race[sd]?|racing|ran|run\w*|jump\w*|steal\w*|stole|blew|blow\w*|launch\w*|flip\w*|snatch\w*|sold|sell\w*|bet|won|win\w*|lost|lose|fire[sd]?|kick\w*|punch\w*|chase[sd]?|dump\w*|spill\w*|burn\w*|broke|break\w*|bought|buy\w*|invent\w*|built|build\w*|creat\w*|copied|copy|sued|sue|quit|tore|rip\w*|toss\w*|threw|throw\w*|shot|shoot\w*|dropp?\w*|rocket\w*|exploded|zoom\w*|scream\w*|yell\w*|bang\w*|boom\w*)\b", re.I)
BRITISH = re.compile(r"\b(colour|favourite|flavour|honour|behaviour|neighbour|theatre|centre|metre|organis\w+|realis\w+|apologis\w+|travell\w+|grey|aluminium|mum|biscuit|holiday-?maker)s?\b", re.I)
METRIC = re.compile(r"\b\d[\d,.]*\s*(km|kilomet\w+|kg|kilo\w*|cm|centimet\w+|metres?|meters?|°c|celsius|litres?|liters?|tonnes?)\b", re.I)
US_SWAP = {'colour': 'color', 'favourite': 'favorite', 'flavour': 'flavor', 'honour': 'honor', 'behaviour': 'behavior', 'neighbour': 'neighbor', 'theatre': 'theater', 'centre': 'center', 'metre': 'meter', 'grey': 'gray', 'aluminium': 'aluminum', 'mum': 'mom', 'biscuit': 'cookie'}

def energy(text, S, W, bad, good):
    """the extra checks for the cartoon voice and a US audience (each worth a few points)"""
    n = len(W); avg = n / max(1, len(S))
    (good if avg <= 11 else lambda m: bad(6, m))(f'{avg:.1f} words per sentence (aim 11 or fewer: short lines hit harder in the cartoon voice)')
    acts = len(ACTION.findall(text))
    (good if acts >= max(3, n // 30) else lambda m: bad(6, m))(f'{acts} action verbs (aim {max(3, n // 30)}+: show things happening — "he smashed", "they raced", "it exploded")')
    you = len(re.findall(r"\b(you|your|you're|you've|you'd)\b", text, re.I))
    (good if you >= 2 else lambda m: bad(4, m))(f'talks to "you" {you} times (aim 2+: put the viewer in the story)')
    bang = text.count('!')
    if bang == 0: bad(4, 'no "!" at all — give the cartoon voice two or three lines to shout')
    elif bang > max(4, len(S) // 2): bad(3, f'{bang} "!" — too many; the big ones stop landing (keep 2–4)')
    else: good(f'{bang} exclaimed line(s) for the voice to punch')
    if S and WEAK_OPEN.match(S[0]): bad(10, f'slow YouTube opener ("{S[0][:30]}…") — start on the surprise itself')
    for s in S:
        if PASSIVE.search(s): bad(2, f'passive voice — say who did it: "{s[:60]}"'); break
    for m in BRITISH.finditer(text):
        w = m.group(1).lower(); bad(2, f'UK spelling "{m.group(0)}" — the audience is in the US' + (f' ("{US_SWAP[w]}")' if w in US_SWAP else '')); break
    for m in METRIC.finditer(text):
        bad(2, f'"{m.group(0)}" — US viewers think in miles, pounds, feet and °F (say it that way, or both)'); break

def sentences(text):
    return [s.strip() for s in re.findall(r"[^.!?…]+[.!?…]+[\"')\]]*|[^.!?…]+$", re.sub(r"\s+", " ", text)) if s.strip()]

def doctor(src, topic=None):
    words_json = None
    if os.path.isdir(src):
        for f in ('script.txt',):
            if os.path.exists(os.path.join(src, f)): text = open(os.path.join(src, f)).read(); break
        else: text = None
        wj = os.path.join(src, 'words.json')
        if os.path.exists(wj):
            words_json = json.load(open(wj)); words_json = words_json['words'] if isinstance(words_json, dict) else words_json
            if text is None: text = ' '.join(w['w'] for w in words_json)
        if text is None: sys.exit('no script.txt or words.json in ' + src)
    else: text = open(src).read()
    S = sentences(text); W = text.split(); n = len(W)
    notes, score = [], 100
    def bad(pts, msg): nonlocal score; score -= pts; notes.append(f'  ✗ {msg}')
    def good(msg): notes.append(f'  ✓ {msg}')
    # length and pace
    if words_json:
        dur = words_json[-1]['end'] - words_json[0]['start']; wps = n / max(1, dur)
        gaps = [b['start'] - a['end'] for a, b in zip(words_json, words_json[1:])]
        long_gaps = [round(a['end'], 1) for a, b in zip(words_json, words_json[1:]) if b['start'] - a['end'] > .35]
        (good if 3.2 <= wps <= 3.9 else lambda m: bad(8, m))(f'pace {wps:.1f} words/s (aim 3.3–3.7; tighten.py and --speed fix it)')
        if long_gaps: bad(min(10, 2 * len(long_gaps)), f'{len(long_gaps)} pauses over 0.35 s at {long_gaps[:6]} s (run tighten.py)')
        if words_json[0]['start'] > .3: bad(6, f'the voice starts at {words_json[0]["start"]:.2f} s (must start at 0)')
    else: dur = n / 3.5
    if not (80 <= n <= 150): bad(10, f'{n} words (the rule is 80–150)')
    else: good(f'{n} words')
    if not (30 <= dur <= 59): bad(10, f'about {dur:.0f} s (the rule is 30–59 s)')
    else: good(f'about {dur:.0f} s')
    # the hook
    h = S[0] if S else ''; hw = len(h.split())
    if hw > 9: bad(10, f'the first sentence has {hw} words — the hook must land in 1–2 s (4–9 words): "{h}"')
    else: good(f'short hook ({hw} words): "{h}"')
    if OPEN_BAD.match(h): bad(12, 'the video opens on a date or a month — put the surprise first, the date after')
    if not SURPRISE.search(h): bad(8, 'the hook has no surprise (a twist word, a number or a question)')
    else: good('the hook has a twist, a number or a question')
    if topic:
        first12 = ' '.join(W[:12]).lower()
        if topic.lower().split()[0] not in first12: bad(8, f'"{topic}" is not named in the first 12 words — viewers must know the subject by 2 s')
        else: good(f'"{topic}" is named in the first 12 words')
    # long sentences and dead stretches
    for s in S:
        if len(s.split()) > 22: bad(3, f'long sentence ({len(s.split())} words) — split it: "{s[:60]}…"')
    run = 0
    for s in S:
        if SURPRISE.search(s) or re.search(r"\b[A-Z][a-z]+", s[1:]): run = 0
        else:
            run += 1
            if run == 3: bad(5, f'three plain sentences in a row (no number, name or twist) up to: "{s[:50]}…"')
    # a rehook in the middle
    mid = [s for i, s in enumerate(S) if .3 <= i / max(1, len(S) - 1) <= .7]
    if mid and not any(REHOOK.search(s) for s in mid): bad(8, 'no rehook in the middle — add a turn ("But that\'s not the crazy part…", "Then it went wrong.")')
    elif mid: good('a turn in the middle keeps people watching')
    # the loop
    if len(S) > 1:
        last = S[-1]
        notes.append(f'  → the loop reads: "…{last}" → "{S[0]}"')
        if LEAD_IN.search(last.rstrip('.!?… ')) or last.rstrip().endswith(('…', '...')): good('the last line leads into the first')
        else: bad(8, 'the last line is a full stop — end on a lead-in ("…and it all started with") so the replay runs on')
    energy(text, S, W, bad, good)
    print(f'script score: {max(0, score)}/100')
    print('\n'.join(notes))
    return max(0, score)

HOOKS = [
    ('shocking claim', '{Topic} {twist}.', 'crash zoom on the subject, impact sound, word "{TWIST1}" in gold'),
    ('you were lied to', "Everything you know about {topic} is wrong.", 'the host points at the camera, a red MYTH stamp slams down'),
    ('a number', '{number}. That\'s when {topic} {became}.', 'scroll wipe with the number, then a drone fly-in to the era set'),
    ('a question', 'Why is {topic} {trait}?', 'the host with a "?" pop, a double take, then a hard push-in'),
    ('cold open on the payoff', '{Payoff}. Here\'s how.', 'open on the last scene, freeze frame with a name card, then a whip back in time'),
    # US-audience patterns (Dec 2026): put the viewer in the shot, make it about something in their hands or their town
    ('in your hands', 'The {topic} you know almost never happened!', 'macro shot of the thing, a hand grabs it, record scratch, freeze'),
    ('pattern interrupt', 'Stop. Your {topic} has a secret.', 'the host slams a hand on the desk to camera, whoosh, crash zoom'),
    ('underdog', 'One broke guy made {topic} famous.', 'a tiny figure in a huge wide shot, then a fast push in on his face'),
    ('versus', '{Topic} started a war nobody saw coming.', 'split screen, two rivals glare, a bell rings'),
]
def hooks(o):
    topic = o.topic; d = dict(topic=topic, Topic=topic[:1].upper() + topic[1:], twist=o.twist or 'was an accident', number=o.number or 'Years ago',
        became=o.became or 'began', trait=o.trait or 'like this', Payoff=(o.payoff or f'This is how {topic} began')[:1].upper() + (o.payoff or f'this is how {topic} began')[1:])
    d['TWIST1'] = (o.twist or 'accident').split()[-1].upper()
    for i, (name, line, shot) in enumerate(HOOKS, 1):
        if name == 'a number' and not o.number: continue
        print(f'{i}. {name}: "{line.format(**d)}"\n   first shot: {shot.format(**d)}')
    print('Pick one, keep it 4–9 words, and say the topic by 2 s.')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('doctor'); a.add_argument('src'); a.add_argument('--topic')
    b = sub.add_parser('hooks'); b.add_argument('--topic', required=True); b.add_argument('--twist'); b.add_argument('--number'); b.add_argument('--became'); b.add_argument('--trait'); b.add_argument('--payoff')
    A = ap.parse_args()
    doctor(A.src, A.topic) if A.cmd == 'doctor' else hooks(A)
