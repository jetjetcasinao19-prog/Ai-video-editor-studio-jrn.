// The zoom rhythm — fast-paced shorts never let the picture sit still.
// On every caption beat (one or two words) the frame snaps to a new zoom: in, a little out,
// further in, back out… Between beats it keeps pushing in slowly. Every new shot lands a
// little zoomed in and settles, so a cut hits like a punch. The zoom moves the picture only:
// captions, the hook card, the logo badge and the progress bar stay where they are.
//
//   meta.zoomBeat = false                       turns it off
//   meta.zoomBeat = { levels, snap, push, … }   tunes it (defaults below)
//
// levels   the zoom of each beat in a shot, in turn (the first beat of a shot is levels[0])
// snap     seconds a snap takes (ease-out)            push     slow push-in per second
// landing  extra zoom a new shot lands with           landDur  seconds to settle from it
// cy       the zoom's centre, as a share of the height (faces sit around 0.40–0.45)
// sway     sideways shift of the centre at full zoom (px), alternating left/right
// minGap   beats closer than this to a cut are skipped (the cut is already the change)
import { clamp, lerp, ease } from '../../lib/core.mjs';
import { beatLines } from './overlays.mjs';

export const ZOOM_DEFAULTS = { levels: [1, 1.1, 1.03, 1.17, 1.06, 1.13], snap: 0.11, push: 0.022, landing: 0.07, landDur: 0.32, cy: 0.42, sway: 260, minGap: 0.3 };

// → zoomAt(t) = { z, cx, cy } (cx/cy in px of a W×H frame), or null when the rhythm is off
export function zoomPlan(meta = {}, words = [], cuts = [], W = 1080, H = 1920) {
  if (meta.zoomBeat === false) return null;
  const o = { ...ZOOM_DEFAULTS, ...(meta.zoomBeat || {}) }, L = o.levels.length;
  const starts = [...new Set([0, ...cuts])].sort((a, b) => a - b);
  const beats = beatLines(words, meta).map(l => l[0].start);
  // the beats of each shot, after its cut
  const shots = starts.map((s0, i) => { const s1 = starts[i + 1] ?? Infinity; return { s0, s1, beats: beats.filter(b => b >= s0 + o.minGap && b < s1) }; });
  return function zoomAt(t) {
    const sh = shots.findLast(s => t >= s.s0) || shots[0];
    let n = 0; while (n < sh.beats.length && sh.beats[n] <= t) n++;
    const bt = n ? sh.beats[n - 1] : sh.s0, zNow = o.levels[n % L], zPrev = n ? o.levels[(n - 1) % L] : o.levels[0];
    const k = ease.outCubic(clamp((t - bt) / o.snap));
    let z = lerp(zPrev, zNow, k);
    z *= 1 + o.push * Math.max(0, t - sh.s0);
    z += o.landing * (1 - ease.outCubic(clamp((t - sh.s0) / o.landDur)));
    const side = n ? lerp((n - 1) % 2 ? 1 : -1, n % 2 ? 1 : -1, k) : -1; // the centre glides with the snap
    const cx = W / 2 + side * o.sway * Math.max(0, z - 1) * 0.5;
    return { z, cx, cy: H * o.cy };
  };
}

// apply it to a canvas context (called before the scene is painted)
export function applyZoom(ctx, zoomAt, t) {
  if (!zoomAt) return;
  const { z, cx, cy } = zoomAt(t);
  if (Math.abs(z - 1) < 1e-4) return;
  ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
