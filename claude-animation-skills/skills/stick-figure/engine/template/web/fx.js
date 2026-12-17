// ---------- effects: pop text, speed lines, impacts, confetti, dust, camera kicks ----------
// pop text: lands with an overshoot at `at` (shot seconds), wobbles, leaves at `out` (optional)
function popText(ctx, str, x, y, size, lt, at, o = {}) {
  const k = lt - at; if (k < 0 || (o.out != null && lt > o.out + .2)) return;
  let sc = backOut(clamp(k / .22)); if (o.out != null && lt > o.out) sc *= 1 - easeIn(clamp((lt - o.out) / .2));
  const wob = Math.sin(k * 9) * .035 * Math.exp(-k * 2) + (o.rot || 0);
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.scale(sc, sc);
  if (o.box) { ctx.font = `700 ${size}px ${o.font || 'Poppins'}`; const w = ctx.measureText(str).width + size * .7; rrect(ctx, -w / 2, -size * .72, w, size * 1.44, size * .25); fillStroke(ctx, o.box, size * .09); }
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowOffsetY = size * .08; ctx.shadowBlur = 0;
  text(ctx, str, 0, 0, size, o.col || '#ffe14d', o.stroke || INK, o.sw ?? size * .18, o.font || 'Poppins', 700);
  ctx.restore();
}
// screen-space anime speed lines around a focus point (draw after applyCam reset)
function speedLines(ctx, cx, cy, t, a = 1, n = 46, inner = 380, col = '255,255,255') {
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const R = rng(Math.floor(t * 20) + 5);
  for (let i = 0; i < n; i++) { const ang = R() * TAU, r0 = inner + R() * 200, r1 = r0 + 500 + R() * 700, w = 4 + R() * 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang + .012 * w / 4) * r1, cy + Math.sin(ang + .012 * w / 4) * r1); ctx.lineTo(cx + Math.cos(ang - .012 * w / 4) * r1, cy + Math.sin(ang - .012 * w / 4) * r1); ctx.closePath(); ctx.fillStyle = `rgba(${col},${a * (.35 + R() * .5)})`; ctx.fill(); }
  ctx.restore();
}
// horizontal motion streaks across the frame
function motionStreaks(ctx, t, a = 1, dir = -1) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const R = rng(Math.floor(t * 15) + 3); for (let i = 0; i < 26; i++) { const y = R() * H, l = 200 + R() * 500, x = R() * W; ctx.fillStyle = `rgba(255,255,255,${a * (.15 + R() * .35)})`; ctx.fillRect(x, y, l * dir, 3 + R() * 5); } ctx.restore(); }
// a comic impact: burst + ring + sparks, `k` = seconds since the hit
function impact(ctx, x, y, k, r = 200, o = {}) {
  if (k < 0 || k > .55) return; const p = clamp(k / .5);
  ctx.save(); ctx.translate(x, y);
  const sc = backOut(clamp(k / .1)) * (1 - easeIn(clamp((k - .3) / .25)));
  ctx.save(); ctx.scale(sc, sc); burst(ctx, 0, 0, r, 12, o.fill || '#ffd23a', o.seed || 7); burst(ctx, 0, 0, r * .55, 10, '#fff6c4', 9); if (o.word) text(ctx, o.word, 0, 0, r * .42, o.wordCol || '#e0392f', INK, r * .07, 'Poppins', 700); ctx.restore();
  circle(ctx, 0, 0, r * (.6 + p * 1.6)); ctx.lineWidth = r * .08 * (1 - p); ctx.strokeStyle = `rgba(255,255,255,${1 - p})`; ctx.stroke();
  const R = rng(o.seed || 3); for (let i = 0; i < 10; i++) { const a = R() * TAU, d = r * (.5 + p * (1.2 + R())); line(ctx, Math.cos(a) * d * .7, Math.sin(a) * d * .7, Math.cos(a) * d, Math.sin(a) * d, r * .05 * (1 - p), '#fff3a0'); }
  ctx.restore();
}
// confetti burst from (x,y) at shot time `at`
function confetti(ctx, x, y, lt, at, n = 70, spread = 900) {
  const k = lt - at; if (k < 0 || k > 3) return; const R = rng(91); const cols = ['#ff3b5c', '#ffd23a', '#2fb5ff', '#33dd66', '#b36bff', '#ff8a3d'];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.4, v = spread * (.5 + R() * .7); const px = x + Math.cos(a) * v * k + Math.sin(k * 6 + i) * 20, py = y + Math.sin(a) * v * k + 900 * k * k; ctx.save(); ctx.translate(px, py); ctx.rotate(k * 10 * (R() - .5) + i); ctx.scale(1, Math.cos(k * 12 + i)); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); }
}
// tire/landing dust: a row of puffs that grow and fade
function dustCloud(ctx, x, y, k, w = 1, col = '#e8dcc6') { if (k < 0 || k > .9) return; const a = 1 - k / .9; for (let i = 0; i < 4; i++) puff(ctx, x + (i - 1.5) * 70 * w * (1 + k), y - k * 40 - i % 2 * 20, (40 + k * 90) * w, 0, col, 30 + i, a * .9); }
// exhaust puffs trailing a car
function exhaust(ctx, x, y, t, dir = 1, col = '#d8d4cc') { for (let i = 0; i < 4; i++) { const ph = (t * 1.8 + i / 4) % 1; puff(ctx, x - dir * ph * 220, y - ph * 60, 18 + ph * 50, 0, col, 40 + i, (1 - ph) * .7); } }
// camera kick: decaying shake after each hit time (shot seconds)
function kick(lt, times, amp = 30, decay = 4) { let a = 0; for (const h of times) if (lt > h) a += Math.max(0, 1 - (lt - h) * decay); return shake(lt * 3, amp * a, 3); }
// a hard zoom punch at a moment: returns extra zoom factor
function punchZoom(lt, at, amt = .12, dur = .35) { const k = lt - at; if (k < 0 || k > dur) return 0; return amt * Math.sin(Math.PI * k / dur) * (1 - k / dur * .3); }
// full-frame flash
function flashFrame(ctx, a, col = '255,255,255') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// a thought / speech bubble with a doodle inside (fn draws inside a unit box -1..1)
function bubble(ctx, x, y, r, k, fn, tailTo) {
  if (k <= 0) return; const sc = backOut(clamp(k / .25));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (tailTo) { const dx = tailTo[0] - x, dy = tailTo[1] - y; for (let i = 1; i <= 3; i++) { circle(ctx, dx * i / 4.2, dy * i / 4.2, r * (.16 - i * .03)); fillStroke(ctx, '#fff', 6); } }
  ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.moveTo(Math.cos(a) * r * .8 + r * .3, Math.sin(a) * r * .62); ctx.arc(Math.cos(a) * r * .8, Math.sin(a) * r * .62, r * .3, 0, TAU); } ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
  ellipse(ctx, 0, 0, r * .95, r * .75); ctx.fill();
  if (fn) { ctx.save(); ctx.scale(r * .6, r * .6); fn(ctx); ctx.restore(); }
  ctx.restore();
}
// a "question / exclaim" mark that pops over a head
function popMark(ctx, ch, x, y, lt, at, size = 150, col = '#ffe14d') { const k = lt - at; if (k < 0 || k > 1.4) return; const sc = backOut(clamp(k / .18)) * (1 - easeIn(clamp((k - 1.1) / .3))); ctx.save(); ctx.translate(x, y - k * 20); ctx.rotate(Math.sin(k * 10) * .1); ctx.scale(sc, sc); text(ctx, ch, 0, 0, size, col, INK, size * .14, 'Poppins', 700); ctx.restore(); }
// draw a whole layer offscreen, then put it down once through a filter (blur, brightness...).
// Never set ctx.filter around many draw calls: Chrome filters every call on its own, which is very slow.
let _layer = null;
function layer(ctx, fn, filter = 'blur(6px)', alpha = 1) {
  if (!_layer) { _layer = document.createElement('canvas'); _layer.width = W; _layer.height = H; }
  const c = _layer.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.clearRect(0, 0, W, H);
  c.save(); fn(c); c.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = filter; ctx.globalAlpha = alpha; ctx.drawImage(_layer, 0, 0); ctx.restore();
}
