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
