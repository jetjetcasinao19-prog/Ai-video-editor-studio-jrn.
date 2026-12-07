// The zoom rhythm. Two modes:
//
// 'flight' (the default since Dec 2026, measured on Rick's Clips: content/research/ricks-clips-style-spec.md)
//   The camera never parks and is NOT pulsed on words. About every 2 s it makes a fast eased move
//   (0.45 s): mostly a push in, about 1 in 5 a pull back (a reveal). Between moves it drifts in slowly.
//   The horizon rolls ±1.5° back and forth and a 1–2 px handheld wobble runs underneath.
//   meta.zoomFlight = { every, move, levels, drift, roll, rollPeriod, shake, cy } tunes it.
//
// 'beat' (the earlier rhythm, from the owner's reference short): set meta.zoomBeat = 'beat'
//   or meta.zoomBeat = { mode: 'beat', … }.
//
// The zoom moves the picture only: captions, the hook card, the logo badge and the bar stay still.
// meta.zoomBeat = false turns both off.
//
// --- 'beat' mode, as before ---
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
export const FLIGHT_DEFAULTS = { every: 2.0, move: 0.45, levels: [1.08, 1.14, 1.04, 1.11, 1.17, 1.06, 1.12, 1.03], drift: 0.012, roll: 1.5, rollPeriod: 5.3, shake: 1.5, cy: 0.42, landing: 0.04, landDur: 0.35 };

export function zoomPlan(meta = {}, words = [], cuts = [], W = 1080, H = 1920) {
  if (meta.zoomBeat === false) return null;
  const beatMode = meta.zoomBeat === 'beat' || (meta.zoomBeat && meta.zoomBeat.mode === 'beat');
  if (!beatMode) return flightPlan(meta, cuts, W, H);
  const o = { ...ZOOM_DEFAULTS, ...(typeof meta.zoomBeat === 'object' ? meta.zoomBeat : {}) }, L = o.levels.length;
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

// 'flight': one fast move about every `every` seconds inside each shot, a slow drift between,
// a rolling horizon and a light handheld wobble. Cuts are already a change, so each shot starts
// its own run of moves and lands a touch zoomed in.
export function flightPlan(meta = {}, cuts = [], W = 1080, H = 1920) {
  const o = { ...FLIGHT_DEFAULTS, ...(meta.zoomFlight || {}) }, L = o.levels.length;
  const end = meta.duration || 600;
  const starts = [...new Set([0, ...cuts])].sort((a, b) => a - b);
  let n = 0; // the level index runs on across shots so neighbours never repeat
  const shots = starts.map((s0, i) => {
    const s1 = starts[i + 1] ?? end, moves = [];
    for (let t = s0 + o.every; t < s1 - 0.6; t += o.every) moves.push({ t, z: o.levels[n++ % L] });
    return { s0, s1, z0: o.levels[n++ % L] * 0.97, moves };
  });
  const rad = o.roll * Math.PI / 180;
  return function zoomAt(t) {
    const sh = shots.findLast(s => t >= s.s0) || shots[0];
    let z = sh.z0, from = sh.z0, at = sh.s0, k = 1;
    for (const m of sh.moves) { if (m.t > t) break; from = z; z = m.z; at = m.t; }
    if (at > sh.s0) { k = ease.outCubic(clamp((t - at) / o.move)); z = lerp(from, z, k); }
    z *= 1 + o.drift * Math.max(0, t - at);                                     // the slow drift
    z += o.landing * (1 - ease.outCubic(clamp((t - sh.s0) / o.landDur)));         // each shot lands a touch in
    const roll = rad * Math.sin((t / o.rollPeriod) * Math.PI * 2 + 0.7) * (0.6 + 0.4 * Math.sin(t * 0.37));
    z = Math.max(z, 1 + Math.abs(roll) * 1.9 + 0.004);                            // never show the frame's corners
    const dx = o.shake * (Math.sin(t * 7.3) + 0.6 * Math.sin(t * 12.9 + 1)), dy = o.shake * (Math.sin(t * 6.1 + 2) + 0.5 * Math.sin(t * 15.7));
    return { z, cx: W / 2, cy: H * o.cy, roll, dx, dy };
  };
}

// apply it to a canvas context (called before the scene is painted)
export function applyZoom(ctx, zoomAt, t) {
  if (!zoomAt) return;
  const { z, cx, cy, roll = 0, dx = 0, dy = 0 } = zoomAt(t);
  if (Math.abs(z - 1) < 1e-4 && !roll && !dx && !dy) return;
  ctx.translate(cx + dx, cy + dy); if (roll) ctx.rotate(roll); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
