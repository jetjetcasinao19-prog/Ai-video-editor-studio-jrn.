// "The Hollow Earth Theory — How Did It Start?" — OTTOMAN VOX: the idea of a
// hidden world inside the Earth, where it came from (Edmond Halley's nested
// shells, 1692; later writers and novels), then what science found instead
// (solid inner core, liquid outer core, mantle, crust — read from earthquake
// waves) and how little of the deep Earth we have reached.
// The hollow-Earth pictures are always labelled as a claim on screen.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Edmond Halley (1656–1742), astronomer. In Philosophical Transactions
//   vol. 16 (1692): "An Account of the cause of the Change of the Variation of
//   the Magnetical Needle; with an Hypothesis of the Structure of the Internal
//   Parts of the Earth" — an outer shell about 500 miles thick, two inner
//   concentric shells and a central core, to explain why compass readings
//   slowly change.
// - John Cleves Symmes Jr., Circular No. 1 (St. Louis, 1818): "I declare the
//   earth is hollow, and habitable within…", open at the poles.
// - Jules Verne, Journey to the Center of the Earth (1864); Edgar Rice
//   Burroughs, At the Earth's Core (1914, the inner world Pellucidar).
// - Earth's layers: crust ~5–70 km; mantle ~2,900 km thick; liquid outer core
//   to ~5,150 km deep; solid inner core ~1,220 km radius; centre ~6,371 km.
// - Seismology: Oldham found the core (1906); Gutenberg its depth (1914);
//   Inge Lehmann the solid inner core (1936). S-waves cannot cross the liquid
//   outer core, leaving a "shadow zone" (about 104°–140° from a quake).
// - Kola Superdeep Borehole, Russia: 12,262 m (1989), the deepest hole ever
//   drilled — about 0.2% of the way to the centre.
// Sources: Royal Society (Phil. Trans. 16, 1692); USGS; British Geological
// Survey; Lehmann (1936), "P'", Publ. Bur. Centr. Séism. Internat. 14.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Hollow Earth Theory: How Did It Start?',
  slug: 'hollow-earth-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 61.0,
  voice: 'voice.mp3',
  seed: 1692,
  captionChars: 18,
  hook: { text: 'Is Earth *HOLLOW*?', label: 'THE HOLLOW EARTH THEORY', until: 3.5, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 58.6 },
  freezes: [{ t: 37.85, dur: 0.45, label: 'NOT HOLLOW.', y: 0.24 }],
};

// ---------- the cast ----------
const HALLEY = { robe: '#3a2a20', inner: '#f7eed6', sash: '#c9a227', hat: 'cap', hatColor: '#6a5a48' };
const WALKER = { robe: '#20408f', inner: '#f7eed6', sash: '#c4371f', hat: 'fez', hatColor: '#c4371f' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17';
const CRUST = '#8a5a34', MANTLE = '#d8632a', OUTER = '#f0a83a', INNER = '#fff0b0';

// ---------- props drawn for this story ----------
// A brass astrolabe: rim with degree marks, a turning star map (rete), the
// sighting rule. Centre (0,0), radius r.
function astrolabe(c, k, r, t = 0) {
  const P = k.P;
  c.beginPath(); c.arc(0, -r - 22, 22, 0, TAU); k.stroke(c, P.goldDeep, 8);
  k.circle(c, 0, 0, r, P.gold, P.goldDeep, 4); k.circle(c, 0, 0, r * 0.86, '#d9b65a', P.goldDeep, 2);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 6 ? 0.05 : 0.1; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); c.lineTo(Math.cos(a) * r * (0.98 - l), Math.sin(a) * r * (0.98 - l)); k.stroke(c, P.goldDeep, i % 6 ? 1.5 : 3); }
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, r * 0.1 * i - r * 0.1, r * (0.35 + i * 0.07), 0, TAU); k.stroke(c, 'rgba(110,81,12,0.45)', 1.5); }
  c.save(); c.rotate(t * 0.3);
  c.beginPath(); c.arc(r * 0.12, 0, r * 0.52, 0, TAU); k.stroke(c, P.goldDeep, 6);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = r * (0.35 + (i % 3) * 0.12); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + 0.3) * d * 0.5, Math.sin(a + 0.3) * d * 0.5, Math.cos(a) * d, Math.sin(a) * d); k.stroke(c, P.goldDeep, 4); c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a + 0.12) * (d + 18), Math.sin(a + 0.12) * (d + 18)); k.stroke(c, P.verm, 4); }
  c.restore();
  c.save(); c.rotate(-0.5 + Math.sin(t * 0.7) * 0.2); k.rect(c, -r * 0.95, -8, r * 1.9, 16, '#b08a3a', P.goldDeep, 2); c.restore();
  k.circle(c, 0, 0, 12, P.goldLight, P.goldDeep, 2);
}

// Soil and rock in cross-section with a walker on top. o.depth scrolls the
// view down; o.void opens a dark cavity deep below; o.shaft digs a hole.
const STRATA = [[0, '#5f9a4a'], [26, '#7a5a3a'], [150, '#9a6a3a'], [330, '#8a7f70'], [720, '#6a5f55'], [1200, '#4a3f38'], [1800, '#3a302b']];
function groundCut(ctx, S, o = {}) {
  const { k } = S, W = 940, t = S.t, top = o.top ?? 360, dy = o.depth || 0;
  ctx.save(); ctx.translate(0, -dy);
  const sky = ctx.createLinearGradient(0, top - 420, 0, top); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(1, '#f3e6c4');
  ctx.fillStyle = sky; ctx.fillRect(0, -400, W, top + 420);
  k.cloud(ctx, 200 + Math.sin(t * 0.3) * 30, top - 250, 1.6, 3); k.cloud(ctx, 720 - Math.sin(t * 0.25) * 30, top - 170, 1.2, 5);
  k.cypress(ctx, 110, top + 4, 170, t, 2); k.cypress(ctx, 840, top + 4, 140, t, 4);
  STRATA.forEach(([d, col], i) => {
    const y0 = top + d, edge = x => y0 + (i ? Math.sin(x / 80 + i * 2) * 10 + Math.sin(x / 31 + i) * 4 : 0);
    ctx.beginPath(); ctx.moveTo(0, edge(0)); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, edge(x)); ctx.lineTo(W, top + 3400); ctx.lineTo(0, top + 3400); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); if (i) { ctx.strokeStyle = 'rgba(29,26,23,0.45)'; ctx.lineWidth = 2; ctx.stroke(); }
  });
  for (let i = 0; i < 110; i++) { const x = (i * 197) % W, y = top + 40 + ((i * 131) % 2400); ctx.beginPath(); ctx.ellipse(x, y, 6 + (i % 4) * 4, 4 + (i % 3) * 3, i, 0, TAU); ctx.fillStyle = 'rgba(29,26,23,0.2)'; ctx.fill(); }
  for (let x = 20; x < W; x += 46) k.tuft(ctx, x, top + 2, 1.4);
  if (o.shaft > 0) {
    const sx = o.shaftX ?? 650, sh = 1400 * o.shaft;
    const g = ctx.createLinearGradient(0, top, 0, top + sh); g.addColorStop(0, '#120e0b'); g.addColorStop(0.85, '#120e0b'); g.addColorStop(1, 'rgba(240,168,58,0.8)');
    ctx.fillStyle = g; ctx.fillRect(sx - 36, top, 72, sh); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(sx - 36, top, 72, sh);
  }
  if (o.void > 0) {
    const cy = top + (o.voidY ?? 700), r = 360 * ease.outBack(clamp(o.void));
    const g = ctx.createRadialGradient(470, cy, 0, 470, cy, r); g.addColorStop(0, '#2a1a10'); g.addColorStop(0.75, '#120e0b'); g.addColorStop(1, '#3a2418');
    ctx.beginPath(); ctx.ellipse(470, cy, r, r * 0.62, 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    if (o.void > 0.6) { ctx.save(); ctx.globalAlpha = clamp((o.void - 0.6) * 3) * (0.75 + 0.25 * Math.sin(t * 4)); ctx.font = '700 220px Garamond'; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 470, cy + 10); ctx.restore(); }
  }
  if (o.fig !== false) k.figure(ctx, o.figX ?? 470, top + 4, { ...WALKER, s: o.figS ?? 1.6, ...(o.fig || {}) });
  ctx.restore();
}
// The Earth as a hollow ball (the claim): a globe with a round window cut in
// it, a lit inner world inside and a little sun in the middle.
// o.cut 0..1 opens the window; o.holes 0..1 opens the polar hole (Symmes).
function hollowEarth(ctx, S, cx, cy, R, o = {}) {
  const { v, k } = S, t = S.t, cut = clamp(o.cut ?? 1);
  v.globe(ctx, cx, cy, R, { rotate: [(o.lon ?? -30) + t * 6, o.lat ?? 18], style: 'earth' });
  if (o.holes > 0) { ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.93, R * 0.2 * o.holes, R * 0.05 * o.holes, 0, 0, TAU); ctx.fillStyle = '#120e0b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  if (cut <= 0) return;
  const rw = R * 0.78 * ease.outCubic(cut), shell = R * 0.07;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, rw + shell, 0, TAU); ctx.fillStyle = CRUST; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, rw + shell * i / 3, 0, TAU); ctx.strokeStyle = 'rgba(29,26,23,0.35)'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(cx, cy, rw, 0, TAU); ctx.clip();
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rw); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.35, '#f0c36a'); g.addColorStop(1, '#b0602a');
  ctx.fillStyle = g; ctx.fillRect(cx - rw, cy - rw, 2 * rw, 2 * rw);
  ctx.beginPath(); ctx.arc(cx, cy, rw, 0, TAU); ctx.arc(cx, cy, rw * 0.9, 0, TAU, true); ctx.fillStyle = '#6f9a48'; ctx.fill();
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + t * 0.05, px = cx + Math.cos(a) * rw * 0.9, py = cy + Math.sin(a) * rw * 0.9;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a - Math.PI / 2);
    if (i % 3 === 1) k.dome(ctx, 0, 0, rw * 0.07, '#3f68bd'); else k.cypress(ctx, 0, 0, rw * 0.2, t, i);
    ctx.restore();
  }
  k.sun(ctx, cx, cy, rw * 0.17, t, true);
  ctx.restore();
}
// Halley's 1692 idea in cross-section: an outer shell, two inner shells and a
// core, each turning at its own speed with its own magnetic poles (red dots).
// ks = [outer, middle, inner, core] reveal amounts.
function halleyShells(ctx, S, cx, cy, R, ks = [1, 1, 1, 1]) {
  const t = S.t, rings = [[1, 0.84, CRUST, 0.12], [0.64, 0.55, '#a86a2a', -0.3], [0.42, 0.34, '#7a4a2a', 0.45]];
  if (ks[0] > 0) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, '#3f68bd'); g.addColorStop(1, '#0b1330');
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.86 * ease.outBack(clamp(ks[0])), 0, TAU); ctx.fillStyle = g; ctx.fill();
  }
  rings.forEach(([ro, ri, col, sp], i) => {
    const s = ease.outBack(clamp(ks[i] ?? 0)); if (s <= 0) return;
    ctx.beginPath(); ctx.arc(cx, cy, R * ro * s, 0, TAU); ctx.arc(cx, cy, R * ri * s, 0, TAU, true); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    for (let j = 1; j < 3; j++) { ctx.beginPath(); ctx.arc(cx, cy, R * lerp(ri, ro, j / 3) * s, 0, TAU); ctx.strokeStyle = 'rgba(29,26,23,0.3)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    for (const off of [0, Math.PI]) { const a = t * sp + off + i, rr = R * (ro + ri) / 2 * s; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 9 * s + 2, 0, TAU); ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = CREAM; ctx.lineWidth = 2; ctx.stroke(); }
  });
  const kc = ease.outBack(clamp(ks[3] ?? 0));
  if (kc > 0) { const g = ctx.createRadialGradient(cx - R * 0.05, cy - R * 0.05, 0, cx, cy, R * 0.18 * kc); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, GOLD_D); ctx.beginPath(); ctx.arc(cx, cy, R * 0.18 * kc, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
}
// Inside a hollow world: land all round the edge, trees and domes growing
// inwards, an inner sun in the middle. spin turns the whole world.
function innerWorld(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = 940, cx = 470, cy = o.cy ?? 500, R = o.R ?? 400, spin = o.spin || 0;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.35, '#f0c36a'); g.addColorStop(1, '#c46a2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1060);
  S.fx.rays(ctx, cx, cy, t, { color: 'rgba(255,243,196,0.5)', alpha: 0.4 });
  k.sun(ctx, cx, cy, 64, t, true);
  ctx.beginPath(); ctx.rect(-60, -60, W + 120, 1180); ctx.arc(cx, cy, R, 0, TAU, true); ctx.fillStyle = '#6f9a48'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.rect(-60, -60, W + 120, 1180); ctx.arc(cx, cy, R + 60, 0, TAU, true); ctx.fillStyle = '#6a4a2a'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, R + 60, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + spin, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a - Math.PI / 2);
    switch (i % 5) {
      case 0: k.dome(ctx, 0, 0, 38, '#3f68bd'); break;
      case 1: k.cypress(ctx, -14, 0, 110, t, i); k.cypress(ctx, 18, 0, 80, t, i + 1); break;
      case 2: k.house(ctx, 0, 0, 64, 70); break;
      case 3: k.figure(ctx, 0, 0, { ...WALKER, s: 0.45, walk: t * 6 + i }); break;
      default: k.dome(ctx, -20, 0, 26, '#c4371f'); k.dome(ctx, 22, 0, 30, '#20408f');
    }
    ctx.restore();
  }
}
// The real Earth with a wedge cut out: crust, mantle, liquid outer core and
// solid inner core (crust drawn thicker than true scale). o.hi pulses a layer.
const LAYERS = [['crust', 1, CRUST], ['mantle', 0.95, MANTLE], ['outer', 0.55, OUTER], ['inner', 0.2, INNER]];
function earthLayers(ctx, S, cx, cy, R, o = {}) {
  const { v } = S, t = S.t, cut = clamp(o.cut ?? 1);
  v.globe(ctx, cx, cy, R, { rotate: [-40 + t * 4, 15], style: 'earth' });
  if (cut <= 0) return;
  const a0 = -Math.PI / 2 - 0.05, a1 = a0 + (Math.PI / 2 + 0.1) * ease.outCubic(cut);
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R + 1, a0, a1); ctx.closePath(); ctx.clip();
  for (const [name, f, col] of LAYERS) {
    ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, TAU); ctx.fillStyle = col; ctx.fill();
    if (o.hi === name) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.2 * Math.sin(t * 8)})`; ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const r = R * (0.25 + i * 0.075), s = t * (i % 2 ? 0.6 : -0.5) + i; ctx.beginPath(); ctx.arc(cx, cy, r, s, s + 0.5); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(120,30,10,0.35)';
  for (let i = 0; i < 3; i++) { const r = R * (0.65 + i * 0.1), s = t * 0.2 + i * 1.3; ctx.beginPath(); ctx.arc(cx, cy, r, s, s + 0.7); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); ctx.lineTo(cx, cy); ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
}
// Where each layer sits in the cut (for labels), at 45° up-right.
function layerAt(cx, cy, R, f) { return [cx + Math.cos(-Math.PI / 4) * R * f, cy + Math.sin(-Math.PI / 4) * R * f]; }
// A seismograph drum: paper with a grid and a pen tracing a quake.
function seismograph(ctx, S, x, y, w, h, k) {
  const t = S.t;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#f2ecdd'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(196,55,31,0.25)'; ctx.lineWidth = 1;
  for (let gx = -w / 2; gx <= w / 2; gx += 30) { ctx.beginPath(); ctx.moveTo(gx, -h / 2); ctx.lineTo(gx, h / 2); ctx.stroke(); }
  for (let gy = -h / 2; gy <= h / 2; gy += 30) { ctx.beginPath(); ctx.moveTo(-w / 2, gy); ctx.lineTo(w / 2, gy); ctx.stroke(); }
  const amp = p => p < 0.25 ? 3 : p < 0.5 ? 40 * Math.exp(-(p - 0.25) * 9) + 4 : 110 * Math.exp(-(p - 0.5) * 6) + 4;
  const end = clamp(k); let py = 0;
  ctx.beginPath();
  for (let i = 0; i <= 400 * end; i++) { const p = i / 400; py = Math.sin(i * 1.7) * amp(p) * (0.6 + 0.4 * Math.sin(i * 0.37)); const px = -w / 2 + p * w; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const ex = -w / 2 + end * w; ctx.beginPath(); ctx.moveTo(ex, -h / 2 - 40); ctx.lineTo(ex, py); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, py, 8, 0, TAU); ctx.fillStyle = RED; ctx.fill();
  ctx.fillStyle = 'rgba(29,26,23,0.8)'; ctx.font = '700 22px PlexMono'; ctx.textAlign = 'left';
  if (end > 0.3) ctx.fillText('P', -w / 2 + 0.25 * w + 8, -h / 2 + 30); if (end > 0.55) ctx.fillText('S', -w / 2 + 0.5 * w + 8, -h / 2 + 30);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore(); void t;
}
// A name tag that pops in: ink box, gold name, cream note.
function tag(ctx, S, name, note, x, y, k) {
  if (k <= 0) return; const s = ease.outBack(clamp(k / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.02);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-300, -50, 600, 100, 10); ctx.fill();
  ctx.font = S.v.FONT.head(40); ctx.fillStyle = GOLD; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, -276, -2);
  ctx.font = S.v.FONT.mono(22); ctx.fillStyle = CREAM; ctx.textAlign = 'right'; ctx.fillText(note, 276, 2);
  ctx.restore();
}
// Earthquake rays through the planet: curved rays through the mantle, P-waves
// through the core, an S-wave stopped at the liquid core, the shadow zone.
function quakeRays(ctx, S, cx, cy, R, k, o = {}) {
  const t = S.t;
  for (const [, f, col] of LAYERS) { if (f === 1) continue; ctx.beginPath(); ctx.arc(cx, cy, R * f / 0.95, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = CRUST; ctx.lineWidth = 10; ctx.stroke();
  const E = [cx, cy - R], core = R * 0.55 / 0.95;
  const surf = d => { const a = -Math.PI / 2 + d * Math.PI / 180; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; };
  const ctrl = (P, f) => { const mx = (E[0] + P[0]) / 2, my = (E[1] + P[1]) / 2; return [mx + (cx - mx) * f, my + (cy - my) * f]; };
  const bz = (P, C, s) => [(1 - s) ** 2 * E[0] + 2 * (1 - s) * s * C[0] + s * s * P[0], (1 - s) ** 2 * E[1] + 2 * (1 - s) * s * C[1] + s * s * P[1]];
  const ray = (P, C, kk, col, lw, stopCore) => {
    if (kk <= 0) return null; ctx.beginPath(); let last = E;
    for (let i = 0; i <= 60; i++) { const s = i / 60 * kk, q = bz(P, C, s); if (stopCore && Math.hypot(q[0] - cx, q[1] - cy) < core) break; last = q; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); return last;
  };
  // shadow zone arcs
  const sz = clamp(o.shadow ?? 0);
  if (sz > 0) for (const sg of [1, -1]) { ctx.beginPath(); const a = -Math.PI / 2 + sg * 104 * Math.PI / 180, b = -Math.PI / 2 + sg * lerp(104, 140, sz) * Math.PI / 180; ctx.arc(cx, cy, R + 22, Math.min(a, b), Math.max(a, b)); ctx.strokeStyle = RED; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.stroke(); }
  [25, 45, 65, 85, 100].forEach((d, i) => { for (const sg of [1, -1]) { const P = surf(sg * d); ray(P, ctrl(P, 0.2), clamp(k * 1.6 - i * 0.12), GOLD, 5); } });
  [150, 165, 180].forEach((d, i) => { for (const sg of [1, -1]) { if (d === 180 && sg < 0) continue; const P = surf(sg * d); ray(P, ctrl(P, -0.15), clamp(k * 1.4 - 0.35 - i * 0.1), GOLD, 5); } });
  const P = surf(150), stop = ray(P, ctrl(P, -0.15), clamp(k * 1.4 - 0.3), RED, 7, true);
  if (stop && k > 0.55) S.v.cross(ctx, stop[0], stop[1], 30, clamp((k - 0.55) * 4), RED, 8);
  const pulse = (t * 0.8) % 1; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.arc(E[0], E[1], pulse * R * 2, 0, TAU); ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - pulse)})`; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  S.k.star(ctx, E[0], E[1], 26, 1);
}
// A book cover cut-out (title, author and year, a small picture).
function cover(c, S, w, h, col, title, by, art) {
  const { k } = S;
  k.rect(c, -w / 2, -h / 2, w, h, col, INK, 3); c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  c.font = S.v.FONT.head(26); c.fillStyle = col === '#f3e6c4' ? INK : CREAM; c.textAlign = 'center'; c.textBaseline = 'middle';
  title.split('\n').forEach((l, i) => c.fillText(l, 0, -h / 2 + 50 + i * 30));
  c.save(); c.translate(0, 40); art(c); c.restore();
  c.font = S.v.FONT.mono(16); c.fillText(by, 0, h / 2 - 34);
}

export const scenes = [
  { // 0.26 "What if the ground beneath your feet wasn't solid"
    start: 0, title: 'Not Solid?',
    draw(ctx, u, S) {
      const { v } = S, so = S.at('solid');
      S.cam(lerp(1.5, 1.15, ease.inOut(tween(u, 0, 2.4))), 470, 420);
      groundCut(ctx, S, { top: 480, figS: 1.5, fig: { look: 0.4 }, void: tween(u, so - 0.3, so + 0.4), voidY: 420 });
      v.label(ctx, 'SOLID?', 700, 300, 560, 760, tween(u, so - 0.2, so + 0.2), { color: RED, mono: true, size: 30 });
    },
  },
  { // 2.84 "all the way down?"
    start: 2.4, title: 'All the Way Down?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, dn = S.at('down');
      groundCut(ctx, S, { top: 360, depth: lerp(0, 1150, ease.inOut(tween(u, 0, 1.5))), void: tween(u, 1.1, 1.7), voidY: 1560 });
      v.arrow(ctx, 110, 120, 110, 760, tween(u, 0.05, 0.9), RED, 12, 0);
      v.headline(ctx, 'all the way *down*?', W / 2, 140, 72, { at: dn - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 4.36 "What if an entire hidden world existed beneath Earth's surface?"
    start: 4.3, title: 'A Hidden World?', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, hi = S.at('hidden'), wo = S.at('world'), su = S.at('surface');
      v.board(ctx, 'space');
      const p = ease.outBack(tween(u, 0, 0.5));
      ctx.save(); ctx.translate(W / 2, 480); ctx.scale(p, p); ctx.translate(-W / 2, -480);
      hollowEarth(ctx, S, W / 2, 480, 400, { cut: tween(u, hi - 0.4, hi + 0.5) });
      ctx.restore();
      v.label(ctx, 'AN INNER SUN?', 250, 110, 470, 470, tween(u, wo + 0.1, wo + 0.5), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'THE SURFACE', 760, 950, 760, 760, tween(u, su - 0.3, su + 0.1), { color: INK, mono: true, size: 26 });
      k.stamp(ctx, 'THE CLAIM', 300, 940, 80, tween(u, wo + 0.6, wo + 0.9), -0.1, RED);
    },
  },
  { // 8.42 "This idea is known as the Hollow Earth Theory."
    start: 8.3, title: 'The Hollow Earth Theory', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, ho = S.at('hollow');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 420, { w: 660, h: 660, at: 0.05, enter: 'drop', border: 12, rot: -0.02 }, c => {
        c.fillStyle = '#0b1330'; c.fillRect(-330, -330, 660, 660);
        for (let i = 0; i < 40; i++) S.k.star(c, ((i * 197) % 640) - 320, ((i * 131) % 640) - 320, 3 + (i % 3) * 2, 0.5 + 0.4 * Math.sin(S.t * 3 + i));
        hollowEarth(c, S, 0, 0, 290, { cut: 1, holes: tween(u, ho, ho + 0.5) });
      });
      v.headline(ctx, 'the *Hollow Earth* theory', W / 2, 900, 74, { at: ho - 0.3, maxW: 860 });
    },
  },
  { // 11.60 "But how did it start?"
    start: 11.5, title: 'How Did It Start?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('start');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 430, { w: 600, h: 600, at: 0, enter: 'pop', border: 12, rot: 0.03 }, c => { c.fillStyle = '#20408f'; c.fillRect(-300, -300, 600, 600); astrolabe(c, k, 240, S.t * 2); });
      v.headline(ctx, 'how did it *start*?', W / 2, 900, 80, { at: st - 0.6 });
    },
  },
  { // 13.30 "One of its earliest famous supporters was astronomer Edmond Halley,"
    start: 13.2, title: 'Edmond Halley', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, as = S.at('astronomer'), ha = S.at('Halley');
      v.board(ctx, 'slate');
      // Halley's comet streaking across the night board
      const ck = tween(u, ha - 0.5, ha + 1.2), cx = lerp(980, 640, ease.outCubic(ck)), cy = lerp(40, 230, ease.outCubic(ck));
      if (ck > 0) { const g = ctx.createLinearGradient(cx, cy, cx + 300, cy - 170); g.addColorStop(0, 'rgba(255,243,196,0.95)'); g.addColorStop(1, 'rgba(255,243,196,0)'); ctx.beginPath(); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx + 320, cy - 190); ctx.lineTo(cx + 300, cy - 150); ctx.lineTo(cx, cy + 14); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); k.star(ctx, cx, cy, 24, 1); }
      v.photo(ctx, 330, 500, 440, 620, { rot: -0.03, at: 0, enter: 'drop', caption: 'Edmond Halley (1656–1742)', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h + 120, { ...HALLEY, s: 2.3, armF: [-1.3, 0.4], look: 0.2, hold: cc => { cc.save(); cc.rotate(-0.5); k.rect(cc, -9, -90, 18, 120, GOLD_D, INK, 2); cc.restore(); } });
      });
      v.label(ctx, 'ASTRONOMER', 730, 620, 480, 520, tween(u, as - 0.2, as + 0.2), { color: RED, mono: true, size: 28 });
      v.label(ctx, 'HALLEY’S COMET', 700, 360, cx, cy, tween(u, ha + 0.4, ha + 0.8), { color: INK, mono: true, size: 24 });
    },
  },
  { // 17.46 "who proposed in 1692"
    start: 17.4, title: 'Philosophical Transactions, 1692', trans: 'cut', source: 'E. Halley, Philosophical Transactions 16 (1692)',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1692');
      v.board(ctx, 'cream');
      v.clipping(ctx, W / 2, 470, 740, 800, { kind: 'pamphlet', masthead: 'Philosophical Transactions', date: 'ROYAL SOCIETY · LONDON · 1692', headline: '“…the Structure\nof the Internal\nParts of the Earth”', lines: ['Halley: the Earth may hold', 'shells inside it — to explain why', 'compass needles slowly drift.'], hiLine: 1, hiK: tween(u, 0.6, 1.4), rot: -0.02, at: 0, enter: 'slap', headSize: 54, textSize: 30 });
      k.stamp(ctx, '1692', 760, 880, 100, tween(u, yr - 0.2, yr + 0.1), -0.12, RED);
    },
  },
  { // 19.74 "that Earth might contain several nested shells."
    start: 19.6, title: 'Nested Shells', trans: 'zoom', source: 'E. Halley, Philosophical Transactions 16 (1692)',
    draw(ctx, u, S) {
      const { W, v } = S, se = S.at('several'), ne = S.at('nested'), sh = S.at('shells');
      v.board(ctx, 'grid');
      halleyShells(ctx, S, W / 2, 470, 400, [tween(u, 0, 0.5), tween(u, se - 0.1, se + 0.4), tween(u, ne - 0.1, ne + 0.4), tween(u, sh - 0.1, sh + 0.4)]);
      v.label(ctx, 'OUTER SHELL · ~500 MILES THICK', 470, 60, 470, 100, tween(u, 0.3, 0.7), { color: INK, mono: true, size: 24 });
      v.label(ctx, '2 INNER SHELLS', 780, 860, 640, 540, tween(u, ne, ne + 0.4), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'A CORE', 200, 860, 450, 490, tween(u, sh + 0.1, sh + 0.5), { color: RED, mono: true, size: 26 });
      v.headline(ctx, '*shells* that turn', W / 2, 990, 60, { at: sh + 0.4 });
    },
  },
  { // 22.82 "Centuries later, other writers expanded the idea,"
    start: 22.7, title: 'Other Writers', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, wr = S.at('writers'), ex = S.at('expanded'), id = S.at('idea');
      v.board(ctx, 'cream');
      v.timeline(ctx, 50, 420, 840, 1680, 1940, tween(u, 0, 0.8), [
        { y: 1692, text: 'Halley', k: tween(u, 0.2, 0.7) }, { y: 1818, text: 'Symmes', k: tween(u, wr - 0.2, wr + 0.3) },
        { y: 1864, text: 'Verne', k: tween(u, ex - 0.1, ex + 0.4) }, { y: 1914, text: 'Burroughs', k: tween(u, id - 0.1, id + 0.4) },
      ], { step: 50 });
      v.cutout(ctx, W / 2, 720, { w: 560, h: 320, at: 0.3, enter: 'up', border: 10, rot: 0.02 }, c => { c.fillStyle = '#e9d9b0'; c.fillRect(-280, -160, 560, 320); k.openBook(c, 0, 10, 460, 260, { cover: '#6b2a5e' }); c.save(); c.translate(150 + Math.sin(S.t * 6) * 20, -40); c.rotate(0.6); k.rect(c, -6, -110, 12, 120, CREAM, INK, 2); c.restore(); });
      v.headline(ctx, 'centuries *later*', W / 2, 150, 70, { at: 0.1 });
    },
  },
  { // 26.50 "imagining hidden civilizations and mysterious underground worlds."
    start: 26.3, title: 'Hidden Civilizations?', trans: 'zoom',
    draw(ctx, u, S) {
      const { v } = S, ci = S.at('civilizations'), un = S.at('underground');
      S.cam(lerp(1.25, 1.0, ease.inOut(tween(u, 0, 4.2))), 470, 500);
      innerWorld(ctx, S, { spin: u * 0.08 });
      v.label(ctx, 'HIDDEN CIVILIZATIONS?', 470, 260, 470, 900, tween(u, ci - 0.2, ci + 0.2), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'AN INNER SUN?', 470, 680, 470, 520, tween(u, un - 0.2, un + 0.2), { color: INK, mono: true, size: 26 });
    },
  },
  { // 30.76 "The theory became popular through books, stories, and legends."
    start: 30.6, title: 'Books, Stories, Legends', trans: 'push', source: 'Symmes (1818); Verne (1864); Burroughs (1914)',
    draw(ctx, u, S) {
      const { k, W, v } = S, bo = S.at('books'), st = S.at('stories'), le = S.at('legends');
      v.board(ctx, 'cork');
      v.headline(ctx, 'it became *popular*', W / 2, 130, 70, { at: 0.1 });
      const books = [
        [W / 2, 520, bo, 0.02, '#20408f', 'JOURNEY TO\nTHE CENTER\nOF THE EARTH', 'JULES VERNE · 1864', c => { c.beginPath(); c.moveTo(-80, 70); c.lineTo(-20, -30); c.lineTo(20, -30); c.lineTo(80, 70); c.closePath(); c.fillStyle = '#6a5a48'; c.fill(); c.fillStyle = RED; c.beginPath(); c.arc(0, -40, 16 + 4 * Math.sin(S.t * 5), 0, TAU); c.fill(); }],
        [225, 600, st, -0.06, '#6b2a5e', 'AT THE\nEARTH’S CORE', 'E. R. BURROUGHS · 1914', c => { k.sun(c, 0, 10, 40, S.t, true); }],
        [715, 600, le, 0.06, '#f3e6c4', 'CIRCULAR\nNo. 1', 'J. C. SYMMES · 1818', c => { c.font = '700 22px Garamond'; c.fillStyle = INK; ['“I declare the', 'earth is hollow,', 'and habitable', 'within…”'].forEach((l, i) => c.fillText(l, 0, -40 + i * 28)); }],
      ];
      for (const [x, y, at, rot, col, ti, by, art] of books) v.cutout(ctx, x, y, { w: 250, h: 360, at: at - 0.25, enter: 'drop', border: 8, rot }, c => cover(c, S, 250, 360, col, ti, by, art));
      v.headline(ctx, 'books · stories · *legends*', W / 2, 950, 56, { at: le - 0.2 });
    },
  },
  { // 34.54 "But modern science tells a different story."
    start: 34.4, title: 'A Different Story', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, sc = S.at('science'), di = S.at('different');
      v.board(ctx, 'grid');
      seismograph(ctx, S, W / 2, 330, 760, 300, tween(u, 0, 2.6, ease.linear));
      k.stamp(ctx, 'FACT CHECK', W / 2, 640, 110, tween(u, sc - 0.2, sc + 0.1), -0.06, '#2a7a3a');
      v.headline(ctx, 'a *different* story', W / 2, 900, 76, { at: di - 0.4 });
    },
  },
  { // 37.30 "Earth isn't hollow."
    start: 37.2, title: 'Not Hollow', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ho = S.at('hollow');
      v.board(ctx, 'space');
      hollowEarth(ctx, S, W / 2, 460, 380, { cut: 1 });
      v.cross(ctx, W / 2, 460, 330, tween(u, ho - 0.45, ho), RED, 20);
      v.headline(ctx, 'Earth isn’t *hollow*', W / 2, 960, 72, { at: 0, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 38.34 "It has a solid inner core, a liquid outer core,"
    start: 38.3, title: 'Inner and Outer Core', trans: 'zoom', source: 'USGS',
    draw(ctx, u, S) {
      const { W, v } = S, inn = S.at('inner'), li = S.at('liquid'), cx = W / 2, cy = 540, R = 380;
      v.board(ctx, 'space');
      earthLayers(ctx, S, cx, cy, R, { cut: tween(u, 0, 0.6), hi: u > li - 0.2 ? 'outer' : u > inn - 0.3 ? 'inner' : null });
      const [ix, iy] = layerAt(cx, cy, R, 0.1), [ox, oy] = layerAt(cx, cy, R, 0.37);
      v.label(ctx, 'SOLID INNER CORE', 270, 820, ix, iy, tween(u, inn - 0.2, inn + 0.2), { color: INK, mono: true, size: 26 });
      v.label(ctx, 'LIQUID OUTER CORE', 290, 150, ox, oy, tween(u, li - 0.2, li + 0.2), { color: RED, mono: true, size: 26 });
    },
  },
  { // 41.38 "a thick mantle, and a thin outer crust."
    start: 41.4, title: 'Mantle and Crust', trans: 'cut', source: 'USGS',
    draw(ctx, u, S) {
      const { W, v } = S, ma = S.at('mantle'), cr = S.at('crust'), cx = W / 2, cy = 540, R = 380;
      v.board(ctx, 'space');
      earthLayers(ctx, S, cx, cy, R, { hi: u > cr - 0.5 ? 'crust' : u > ma - 0.3 ? 'mantle' : null });
      const [ix, iy] = layerAt(cx, cy, R, 0.1), [ox, oy] = layerAt(cx, cy, R, 0.37), [mx, my] = layerAt(cx, cy, R, 0.75), [kx, ky] = layerAt(cx, cy, R, 0.975);
      v.label(ctx, 'SOLID INNER CORE', 270, 820, ix, iy, 1, { color: INK, mono: true, size: 26 });
      v.label(ctx, 'LIQUID OUTER CORE', 290, 150, ox, oy, 1, { color: RED, mono: true, size: 26 });
      v.label(ctx, 'MANTLE · ~2,900 KM', 700, 960, mx, my, tween(u, ma - 0.2, ma + 0.2), { color: INK, mono: true, size: 26 });
      v.label(ctx, 'CRUST · 5–70 KM', 760, 90, kx, ky, tween(u, cr - 0.5, cr - 0.1), { color: RED, mono: true, size: 26 });
    },
  },
  { // 43.98 "Scientists discovered these layers by studying"
    start: 43.9, title: 'Reading Earthquakes', trans: 'push', source: 'Oldham (1906); Gutenberg (1914); Lehmann (1936)',
    draw(ctx, u, S) {
      const { W, v } = S, sc = S.at('Scientists'), di = S.at('discovered'), la = S.at('layers');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 270, { w: 780, h: 360, at: 0, enter: 'drop', border: 10, rot: -0.01 }, c => seismograph(c, S, 0, 0, 760, 340, tween(u, 0, 2.9, ease.linear)));
      tag(ctx, S, 'OLDHAM', '1906 · THE CORE', W / 2, 590, tween(u, sc, sc + 0.4));
      tag(ctx, S, 'GUTENBERG', '1914 · ITS DEPTH', W / 2, 720, tween(u, di, di + 0.4));
      tag(ctx, S, 'INGE LEHMANN', '1936 · INNER CORE', W / 2, 850, tween(u, la, la + 0.4));
    },
  },
  { // 46.88 "earthquake waves traveling through the planet."
    start: 46.85, title: 'Waves Through the Planet', trans: 'zoom', source: 'USGS',
    draw(ctx, u, S) {
      const { W, v } = S, pl = S.at('planet');
      v.board(ctx, 'slate');
      S.fx.shake(ctx, u, 0.05, 8, 0.5);
      quakeRays(ctx, S, W / 2, 500, 380, tween(u, 0.1, 2.0, ease.linear), { shadow: tween(u, pl - 0.6, pl) });
      v.label(ctx, 'SHADOW ZONE', 150, 900, 470 + Math.cos(-Math.PI / 2 + 2.1) * 400, 500 + Math.sin(-Math.PI / 2 + 2.1) * 400, tween(u, pl - 0.4, pl), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'S-WAVES STOP AT THE LIQUID CORE', 470, 990, 470, 720, tween(u, pl + 0.1, pl + 0.5), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'QUAKE', 250, 80, 470, 120, tween(u, 0.1, 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 49.62 "Still, the real question is fascinating:"
    start: 49.5, title: 'The Real Question', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, qu = S.at('question');
      ctx.save(); S.cam(lerp(1.2, 1.35, ease.inOut(tween(u, 0, 2.8))), 600, 400);
      groundCut(ctx, S, { top: 380, shaft: tween(u, 0, 1.6), shaftX: 640, figX: 520, figS: 1.4, fig: { kneel: true, look: 0.9, armF: [-0.6, 0.5], hold: cc => { cc.beginPath(); cc.arc(0, 10, 12, 0, TAU); cc.fillStyle = GOLD; cc.fill(); cc.strokeStyle = INK; cc.lineWidth = 2; cc.stroke(); } } });
      ctx.restore();
      v.headline(ctx, 'the *real* question', W / 2, 900, 72, { at: qu - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 52.38 "How much do we still have to discover about the world beneath our feet?"
    start: 52.3, title: 'The Deepest Hole', trans: 'cut', source: 'Kola Superdeep Borehole (1989); USGS',
    draw(ctx, u, S) {
      const { k, v } = S, di = S.at('discover'), be = S.at('beneath');
      v.board(ctx, 'grid');
      const x = 110, y0 = 140, y1 = 900, w = 120, H = y1 - y0, D = 6371, rk = ease.inOut(tween(u, 0, 1.0));
      ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y0 - 4, w + 8, H * rk + 8); ctx.clip();
      for (const [a, b, col] of [[0, 35, CRUST], [35, 2900, MANTLE], [2900, 5150, OUTER], [5150, D, INNER]]) { ctx.fillStyle = col; ctx.fillRect(x, y0 + a / D * H, w, Math.max(2, (b - a) / D * H)); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x, y0 + a / D * H, w, Math.max(2, (b - a) / D * H)); }
      ctx.restore();
      // magnifier on the top of the bar: the first ~40 km
      const mx = 600, my = 320, mr = 220, mk = ease.outBack(tween(u, 0.6, 1.1));
      if (mk > 0) {
        ctx.beginPath(); ctx.moveTo(x + w, y0); ctx.lineTo(mx - mr * 0.7 * mk, my - mr * 0.7 * mk); ctx.moveTo(x + w, y0 + 6); ctx.lineTo(mx - mr * 0.7 * mk, my + mr * 0.7 * mk); ctx.strokeStyle = 'rgba(29,26,23,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.save(); ctx.translate(mx, my); ctx.scale(mk, mk);
        ctx.beginPath(); ctx.arc(0, 0, mr, 0, TAU); ctx.save(); ctx.clip();
        ctx.fillStyle = '#9cc6e0'; ctx.fillRect(-mr, -mr, 2 * mr, mr - 120); ctx.fillStyle = CRUST; ctx.fillRect(-mr, -120, 2 * mr, 2 * mr);
        const kmY = km => -120 + km / 40 * 300;
        ctx.fillStyle = MANTLE; ctx.fillRect(-mr, kmY(35), 2 * mr, mr);
        ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(-mr, kmY(35)); ctx.lineTo(mr, kmY(35)); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(-60, -120); ctx.lineTo(-40, -190); ctx.lineTo(-20, -120); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
        const hk = tween(u, 1.0, 2.0); ctx.beginPath(); ctx.moveTo(-40, -120); ctx.lineTo(-40, lerp(-120, kmY(12.3), hk)); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.stroke();
        ctx.font = '700 22px PlexMono'; ctx.fillStyle = CREAM; ctx.textAlign = 'left'; if (hk >= 1) ctx.fillText('12.3 KM', -20, kmY(12.3) + 6);
        ctx.fillStyle = INK; ctx.fillText('CRUST ENDS', 0, kmY(35) - 14);
        ctx.restore();
        ctx.beginPath(); ctx.arc(0, 0, mr, 0, TAU); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      }
      v.label(ctx, 'KOLA BOREHOLE · 1989', 600, 590, 560, 400, tween(u, 1.6, 2.0), { color: RED, mono: true, size: 24 });
      v.counter(ctx, 600, 720, 0, 0.2, tween(u, di - 0.2, di + 0.6), { size: 110, decimals: 1, suffix: '%', label: 'of the way to the centre' });
      v.label(ctx, 'CENTRE · 6,371 KM', 560, 930, x + w / 2, y1, tween(u, be - 0.3, be + 0.1), { color: INK, mono: true, size: 24 });
      void k;
    },
  },
  { // 56.70 "Every legend has a beginning."
    start: 56.55, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -105, 200, 210); hollowEarth(c, S, 0, 0, 88, { cut: 1 }); }, c => { c.fillStyle = '#efe4ca'; c.fillRect(-100, -105, 200, 210); halleyShells(c, S, 0, 0, 90); }, c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -105, 200, 210); earthLayers(c, S, 0, 0, 88, {}); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'rumble', gain: 0.4 }, { t: 0.3, type: 'wind', gain: 0.3 }, { t: 2.1, type: 'crack', gain: 0.45 },
  { t: 2.45, type: 'reverse', gain: 0.3 }, { t: 3.5, type: 'thud', gain: 0.45 },
  { t: 4.35, type: 'zoom', gain: 0.3 }, { t: 5.1, type: 'crack', gain: 0.4 }, { t: 5.8, type: 'sparkle', gain: 0.35 }, { t: 6.4, type: 'stamp', gain: 0.5 }, { t: 7.2, type: 'pin', gain: 0.35 },
  { t: 8.35, type: 'swish', gain: 0.3 }, { t: 8.5, type: 'paper', gain: 0.35 }, { t: 9.9, type: 'marker', gain: 0.4 },
  { t: 11.55, type: 'swish', gain: 0.35 }, { t: 12.0, type: 'chime', gain: 0.3 },
  { t: 13.25, type: 'paper', gain: 0.4 }, { t: 15.5, type: 'pin', gain: 0.35 }, { t: 16.2, type: 'sparkle', gain: 0.4 },
  { t: 17.45, type: 'slam', gain: 0.4 }, { t: 18.1, type: 'stamp', gain: 0.55 }, { t: 18.4, type: 'marker', gain: 0.35 },
  { t: 19.65, type: 'zoom', gain: 0.3 }, { t: 20.75, type: 'pin', gain: 0.35 }, { t: 21.25, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 21.75, type: 'pin', gain: 0.35, pitch: 1.4 },
  { t: 22.75, type: 'swish', gain: 0.3 }, { t: 24.15, type: 'pin', gain: 0.35 }, { t: 24.6, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 25.4, type: 'pin', gain: 0.35, pitch: 1.4 }, { t: 23.5, type: 'pen', gain: 0.3 },
  { t: 26.35, type: 'zoom', gain: 0.3 }, { t: 27.2, type: 'sparkle', gain: 0.35 }, { t: 28.8, type: 'chime', gain: 0.3 },
  { t: 30.65, type: 'swish', gain: 0.3 }, { t: 32.1, type: 'paper', gain: 0.4 }, { t: 32.85, type: 'paper', gain: 0.4, pitch: 1.1 }, { t: 33.45, type: 'paper', gain: 0.4, pitch: 1.2 },
  { t: 34.45, type: 'scratch', gain: 0.3 }, { t: 35.2, type: 'stamp', gain: 0.5 }, { t: 36.0, type: 'pen', gain: 0.3 },
  { t: 37.25, type: 'slam', gain: 0.4 }, { t: 37.5, type: 'marker', gain: 0.5 },
  { t: 38.35, type: 'zoom', gain: 0.3 }, { t: 39.2, type: 'pin', gain: 0.35 }, { t: 40.1, type: 'bubble', gain: 0.35 },
  { t: 41.5, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 42.7, type: 'pin', gain: 0.35, pitch: 1.4 },
  { t: 43.95, type: 'paper', gain: 0.35 }, { t: 44.0, type: 'pin', gain: 0.3 }, { t: 44.75, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 45.55, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 46.9, type: 'rumble', gain: 0.5 }, { t: 47.0, type: 'thud', gain: 0.45 }, { t: 48.2, type: 'marker', gain: 0.4 },
  { t: 49.55, type: 'wind', gain: 0.35 }, { t: 50.4, type: 'chime', gain: 0.3 },
  { t: 52.35, type: 'zoom', gain: 0.3 }, { t: 53.3, type: 'drip', gain: 0.35 }, { t: 54.0, type: 'counter', gain: 0.4 }, { t: 55.1, type: 'pin', gain: 0.35 },
  { t: 56.75, type: 'strum', gain: 0.45 }, { t: 57.6, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 84, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 4.3, mood: 'intro' }, { from: 4.3, to: 11.5, mood: 'tense' }, { from: 11.5, to: 34.4, mood: 'groove' },
    { from: 34.4, to: 49.5, mood: 'drive' }, { from: 49.5, to: 52.3, mood: 'sad' }, { from: 52.3, to: 56.55, mood: 'triumph' },
    { from: 56.55, to: 61.0, mood: 'end' },
  ],
};
