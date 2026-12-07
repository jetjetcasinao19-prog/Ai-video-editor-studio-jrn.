// Rick's Clips pacing shared by every style except INKBLOT (measured on 19 of his shorts:
// content/research/ricks-clips-style-spec.md). meta.rick = false turns it off for one story.
export const rickOn = meta => meta.rick !== false && meta.style !== 'inkblot';

// Rick's Clips sound density (measured): ~7.7 hits per 10 s and only ~1 in 3 scene changes
// carries one. The story's own effects (the actions) always stay; the automatic transition
// sounds after the hook (first 3 s) are thinned to every third scene change, then automatic hits are dropped (quietest
// first) wherever a 10 s window holds more than 9.
export function thinSfx(project, list) {
  const { meta, story } = project;
  if (!rickOn(meta)) return list;
  const starts = story.scenes.slice(1).map(s => s.start);
  const atCut = x => starts.findIndex(c => x.t >= c - 0.35 && x.t <= c + 0.05);
  let n = 0;
  let out = list.filter(x => {
    if (!x.auto) return true;
    const c = atCut(x);
    if (c < 0 || x.t < 3 || x.type === 'hit' && x.gain >= 0.35) return true;   // not a cut sound, the hook (first 3 s) or its big hit
    return n++ % 3 === 0;
  });
  for (let a = 0; a < (meta.duration || 0); a += 1) {
    const win = out.filter(x => x.t >= a && x.t < a + 10);
    let extra = win.length - 9;
    if (extra <= 0) continue;
    const drop = new Set(win.filter(x => x.auto && x.t >= 3).sort((p, q) => (p.gain ?? 0.5) - (q.gain ?? 0.5)).slice(0, extra));
    out = out.filter(x => !drop.has(x));
  }
  return out;
}
