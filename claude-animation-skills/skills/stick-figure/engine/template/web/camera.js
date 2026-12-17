// ---------- camera toolkit (fast "Rick's clip" style moves) ----------
// A camera is { x, y, z, r } (centre in world px, zoom, roll). applyCam(ctx, cam, depth) puts it on with parallax:
// depth 0 = infinitely far (never moves), 1 = the action plane, >1 = foreground that sweeps past faster.
// Every helper is a pure function of shot time, so any frame renders on its own.
// keyframed camera: keys [[t, { x, y, z, r }], ...] with easing per key (third element) — missing fields carry over
function camKeys(lt, keys, fn = ease) {
  const full = []; let last = { x: 540, y: 960, z: 1, r: 0 };
  for (const k of keys) { last = Object.assign({}, last, k[1]); full.push([k[0], [last.x, last.y, last.z, last.r], k[2]]); }
  const v = kf(lt, full, fn); return { x: v[0], y: v[1], z: v[2], r: v[3] };
}
// add moves together: base camera + offsets (handheld, kicks, punches, orbits)
function camAdd(c, ...mods) { const o = Object.assign({}, c); for (const m of mods) if (m) { o.x += m.x || 0; o.y += m.y || 0; o.z += m.z || 0; o.r += m.r || 0; } return o; }
// handheld drift (always on, tiny)
const camHand = (t, a = 4) => { const h = shake(t * .35, a, 1, 2); return { x: h[0], y: h[1], r: Math.sin(t * .7) * .003 }; };
// track a moving subject: frames it `lead` px ahead in the direction of travel, lags a little behind its speed
function camFollow(x, y, vx = 0, o = {}) { return { x: x + Math.sign(vx) * (o.lead ?? 140) - vx * (o.lag ?? .12), y: y + (o.dy ?? 0), z: o.z ?? 1.1, r: o.r ?? 0 }; }
// crash zoom: snaps in at `at` (overshoots a touch), then holds
function camCrash(lt, at, amt = .45, dur = .18) { const k = lt - at; if (k < 0) return { z: 0 }; return { z: amt * backOut(clamp(k / dur)) }; }
// punch: in and back out
function camPunch(lt, at, amt = .12, dur = .3) { return { z: punchZoom(lt, at, amt, dur) }; }
// dutch tilt that eases in at `at`
function camDutch(lt, at, ang = .12, dur = .25) { return { r: ang * ease(clamp((lt - at) / dur)) }; }
// fake orbit: a fast lateral arc with roll and a breathing zoom; strongest on deep parallax layers
function camOrbit(lt, from, dur, amp = 360, dir = 1) { const k = clamp((lt - from) / dur), e = ease(k); return { x: dir * (e - .5) * amp * 2, r: dir * Math.sin(e * Math.PI) * .05, z: Math.sin(e * Math.PI) * .08 }; }
// crane: rises (or drops) between t0 and t1
function camCrane(lt, t0, t1, dy = -500, dz = -.1) { const e = ease(clamp((lt - t0) / (t1 - t0))); return { y: dy * e, z: dz * e }; }
// whip-pan inside a shot (a fast slide with motion blur handled by the shot's speed lines)
function camWhip(lt, at, dx = 900, dur = .22) { const e = easeIn(clamp((lt - at) / dur)); return { x: dx * e }; }
// impact shake after hits
function camKick(lt, times, amp = 30) { const k = kick(lt, times, amp); return { x: k[0], y: k[1] }; }
// dolly zoom ("vertigo"): the subject stays the same size while the background swells or shrinks.
// Use fg for the action plane and bg for the backdrop layers.
function camVertigo(lt, t0, t1, base, amt = .5) { const e = ease(clamp((lt - t0) / (t1 - t0))); return { fg: base, bg: Object.assign({}, base, { z: base.z * (1 + amt * e) }) }; }
// focus pull: draw a layer softened by depth of field (0 = sharp)
function rackFocus(ctx, amt, fn) { if (amt < .05) { ctx.save(); fn(ctx); ctx.restore(); } else layer(ctx, fn, `blur(${(amt * 9).toFixed(1)}px)`); }
// foreground wipe object (a lamp post / pole / passer-by sweeping across the lens) for depth and hidden cuts
function fgWipe(ctx, lt, at, dur = .35, col = '#2a2430', dir = 1) { const k = (lt - at) / dur; if (k < 0 || k > 1) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const x = dir > 0 ? lerp(-500, W + 200, k) : lerp(W + 200, -500, k); rrect(ctx, x, -50, 300, H + 100, 40); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }

// ---------- auto "Rick's clip" camera (round 4) ----------
// Measured from fast cartoon storytime reels: the camera never stops. Every shot gets one move from a rotation
// (push, punch, pan, pull, tilt up, punch, tilt, push, pan; never the same move twice in a row), every caption chunk
// lands with a 3.5% zoom bump that decays in .22 s, a faint handheld wobble runs underneath, and a plain cut settles
// with a small punch. It is applied inside applyCam, before anything is drawn, so it stays sharp (no bitmap scaling)
// and it has parallax: far layers (depth .05) barely move, the action plane moves fully, the foreground moves more.
// Per reel: window.RICK = { on, push, pull, punch, pan, tilt, beat, hand, moves }; per shot: { move: 'pull', focus: [x, y], rick: false }.
const RICK = Object.assign({ on: true, push: .2, pull: .3, punch: .15, pan: 60, tilt: 55, side: 1.14, beat: .035, beatDur: .22, hand: 2.2, roll: .006,
  moves: ['push', 'punch', 'pan', 'pull', 'tiltup', 'punch', 'tilt', 'push', 'pan'] }, window.RICK || {});
const RC0 = { ox: 0, oy: 0, z: 1, r: 0, fx: 540, fy: 1150 };
let RC = RC0;
// i: shot index, lt: time in shot, dur: shot length, tNew: reel clock, s: the shot, prevCut: the shot before ended on a plain cut,
// beats: caption chunk start times (reel clock), breathe/cutPunch: the editing settings
function rickCam(i, lt, dur, tNew, s, prevCut, beats, breathe, cutPunch) {
  if (!RICK.on || s.rick === false) return RC0;
  const mv = s.move || RICK.moves[i % RICK.moves.length], k = clamp(lt / Math.max(.3, dur)), dir = i % 2 ? -1 : 1;
  const f = s.focus || RICK.focus || [540, 1150];   // zoom onto the head line, so a push never drops a face behind the caption
  let z = 1, ox = 0, oy = 0;
  if (mv === 'push') z = 1 + RICK.push * easeOut(k);
  else if (mv === 'pull') z = 1 + RICK.pull * (1 - easeOut(k));
  else if (mv === 'punch') z = 1 + RICK.punch * backOut(clamp(lt / .13)) + .04 * ease(k);
  else if (mv === 'pan') { z = RICK.side; ox = dir * RICK.pan * (1 - 2 * ease(k)); }
  else if (mv === 'tilt' || mv === 'tiltup') { z = RICK.side; oy = (mv === 'tilt' ? 1 : -1) * RICK.tilt * (1 - 2 * ease(k)); }
  else if (mv === 'hold') z = 1;
  z += breathe * ease(k);
  if (prevCut) z += cutPunch * (1 - easeOut(clamp(lt / .24)));
  // beat pulse on the newest caption chunk
  let last = -9; for (const b of beats) { if (b <= tNew) last = b; else break; }
  const bk = (tNew - last) / RICK.beatDur; if (bk >= 0 && bk < 1) z += RICK.beat * (1 - bk) * (1 - bk);
  const h = shake(tNew * .35, RICK.hand, 1, 7);
  return { ox: ox + h[0], oy: oy + h[1], z, r: Math.sin(tNew * .9 + i) * RICK.roll, fx: f[0], fy: f[1] };
}
