"""Where do viewers leave? Map drop-off times from a YouTube retention graph onto the short's shots and words.

  python3 origin3d/retention.py projects/<slug> 3.5 12 21.4

The owner sends a screenshot of the retention graph (YouTube Studio → the video → Analytics → Engagement →
Audience retention). Read the times where the line falls steeply and pass them here. For each one it prints the
shot that was on screen, the words being said, and what usually fixes that kind of drop. Then write the lesson into
STYLE.md → "Lessons", so every next short avoids it.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
proj = sys.argv[1].rstrip('/'); times = [float(x) for x in sys.argv[2:]]
if not times: raise SystemExit(__doc__)
W = json.load(open(os.path.join(proj, 'words.json'))); W = W.get('words', W)
out = subprocess.run([sys.executable, os.path.join(HERE, 'make.py'), proj, '--shots', '--w', '180'], capture_output=True, text=True).stdout.splitlines()
rows = []
for l in out:
    p = l.split()
    try: rows.append((float(p[0]), p[1], p[2], ' '.join(p[3:])))
    except (ValueError, IndexError): pass
T = W[-1]['end']
for t in times:
    shot = max((r for r in rows if r[0] <= t), default=None, key=lambda r: r[0])
    said = ' '.join(w['w'] for w in W if t - 1.2 <= w['start'] <= t + .6)
    part = 'the hook' if t < 3 else 'the ending' if t > T - 4 else 'the middle'
    tip = {'the hook': 'the first picture or line did not grab: a stronger question (meta.hook), a faster first cut, a face in the first frame',
           'the middle': 'a slow stretch: a long graphic or a talky shot — cut sooner, add a re-hook (meta.rehook) or a pop (meta.pops)',
           'the ending': 'the payoff came early or dragged: end sooner, keep the loop shot short'}[part]
    print(f'{t:6.1f} s  ({part})')
    if shot: print(f'         shot from {shot[0]:.2f} s · {shot[1]} · {shot[2]} · {shot[3]}'.rstrip(' ·'))
    print(f'         said: "{said}"')
    print(f'         try:  {tip}')
