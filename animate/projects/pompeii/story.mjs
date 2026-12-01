// "Pompeii — How Did It Start?" — OTTOMAN VOX: the Roman town buried by
// Vesuvius in AD 79 — the busy town, the eruption column, falling ash and
// pumice, the pyroclastic flows, centuries of being forgotten, the
// excavations from 1748 and what they revealed about everyday Roman life.
// People are shown alive in the town; the victims are not drawn.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
// The painting is S.W × S.H (1000 × 1180): backgrounds fill all of it.
//
// Facts used on screen (checked):
// - Vesuvius erupted in AD 79 (traditionally 24 August; recent finds suggest
//   autumn). Pompeii lies about 10 km south-east of the summit; Herculaneum
//   and Stabiae were also buried.
// - Pliny the Younger, watching from Misenum, compared the eruption cloud to
//   an umbrella pine; the column rose an estimated ~30 km.
// - Ash and pumice fell on Pompeii for many hours, collapsing roofs; then
//   pyroclastic flows and surges (hot gas and ash, faster than 100 km/h) swept
//   the town. Pompeii lay under roughly 4–6 m of volcanic deposits.
// - Excavations began at Herculaneum in 1738 and at Pompeii in 1748; the site
//   was confirmed as Pompeii by an inscription in 1763.
// - Finds: streets with stepping stones, houses, wall paintings (frescoes),
//   the "CAVE CANEM" (beware of the dog) mosaic of the House of the Tragic
//   Poet, carbonized loaves of bread, street-food counters (thermopolia).
// - About a third of the ancient town is still unexcavated.
// Sources: Encyclopaedia Britannica ("Pompeii", "Vesuvius"); Pompeii
// Archaeological Park; Pliny the Younger, Letters 6.16 and 6.20.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Pompeii: How Did It Start?',
  slug: 'pompeii-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 70.1,
  voice: 'voice.mp3',
  seed: 79,
  captionChars: 18,
  hook: { text: 'A city *BURIED* in a day?', label: 'POMPEII', until: 3.2, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 67.7 },
  freezes: [{ t: 21.9, dur: 0.6, label: 'ERUPTION.', y: 0.24 }],
};

// ---------- the cast ----------
const ROMANS = [{ robe: '#f7f2e6', inner: '#d8cdb4', sash: '#c4371f' }, { robe: '#c4371f', inner: '#f7eed6', sash: '#c9a227' }, { robe: '#20408f', inner: '#f7eed6', sash: '#c9a227' }, { robe: '#6b2a5e', inner: '#f7eed6', sash: '#ecd57a' }];
const DIGGER = { robe: '#8a6a4a', inner: '#e9d9b0', sash: '#c4371f', hat: 'cap', hatColor: '#6a5a48' };
const FARMER = { robe: '#7a6a4a', inner: '#e9d9b0', sash: '#5f9a4a', hat: 'cap', hatColor: '#c9a26a' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17', POMPRED = '#9a2a1a', ASH = '#8a8a8a';
const VESUVIUS = [14.426, 40.821], POMPEII = [14.485, 40.749], HERCULANEUM = [14.348, 40.806], NAPLES = [14.25, 40.85], STABIAE = [14.48, 40.70], MISENUM = [14.08, 40.78];

// ---------- props drawn for this story ----------
// Vesuvius behind the town. o: green (forested slopes), erupt 0 → 1 (the
// umbrella-pine column), flow 0 → 1 (glowing cloud racing down the slope),
// peakX, base (y of the foot), h.
function vesuvius(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, px = o.peakX ?? 360, base = o.base ?? 640, h = o.h ?? 380;
  ctx.beginPath(); ctx.moveTo(px - 420, base); ctx.quadraticCurveTo(px - 160, base - h * 0.8, px - 50, base - h); ctx.lineTo(px + 50, base - h); ctx.quadraticCurveTo(px + 160, base - h * 0.8, px + 460, base); ctx.closePath();
  const g = ctx.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, o.green ? '#6f8a4a' : '#5a4a42'); g.addColorStop(1, o.green ? '#8ab05a' : '#7a6a5a'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  if (o.green) for (let i = 0; i < 14; i++) { const x = px - 300 + i * 46, y = base - 40 - Math.sin(i / 13 * Math.PI) * h * 0.55; k.cypress(ctx, x, y, 40, t, i); }
  const e = clamp(o.erupt || 0);
  if (e > 0) {
    const top = base - h, colH = lerp(0, Math.max(120, top - 120), ease.outCubic(e));
    ctx.save();
    for (let i = 0; i < 24; i++) { const f = i / 24, y = top - f * colH, w = 40 + f * 50 + Math.sin(t * 3 + i) * 8; ctx.beginPath(); ctx.arc(px + Math.sin(i + t) * 10, y, w, 0, TAU); ctx.fillStyle = `rgba(${90 + i % 3 * 15},${85 + i % 3 * 12},${82},0.95)`; ctx.fill(); }
    if (e > 0.5) { const ck = ease.outCubic((e - 0.5) * 2); for (let i = 0; i < 16; i++) { const a = Math.PI + i / 15 * Math.PI, r = 120 + ck * 260; ctx.beginPath(); ctx.arc(px + Math.cos(a) * r * 1.2, top - colH + 40 + Math.sin(a) * r * 0.35, 60 + ck * 50 + (i % 3) * 14, 0, TAU); ctx.fillStyle = `rgba(${80 + i % 4 * 12},${76 + i % 4 * 10},74,0.95)`; ctx.fill(); } }
    ctx.beginPath(); ctx.moveTo(px - 30, top + 4); ctx.lineTo(px + 30, top + 4); ctx.lineTo(px, top - 50); ctx.closePath(); ctx.fillStyle = '#ff7a2a'; ctx.fill();
    ctx.restore();
  }
  const fl = clamp(o.flow || 0);
  if (fl > 0) { for (let i = 0; i < 18; i++) { const f = i / 18, d = fl * 1.2 - f * 0.3; if (d <= 0) continue; const x = px + 40 + d * 520 - f * 60, y = base - h + 40 + d * (h + 60) - f * 30; ctx.beginPath(); ctx.arc(x, y, 50 + f * 40 + Math.sin(t * 5 + i) * 6, 0, TAU); ctx.fillStyle = i % 3 ? 'rgba(130,120,115,0.92)' : 'rgba(220,110,50,0.75)'; ctx.fill(); } }
}
// A Roman town: red-tiled houses, a temple, a colonnade, people.
// o: people, ash 0 → 1 (grey layer rising in the streets), fall (ash falling),
// dark (sky darkened), collapse (roofs fall in).
function romanTown(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H, base = o.base ?? 860;
  ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, base, W, H - base);
  for (let i = 0; i < 7; i++) { const x = 70 + i * 145, hh = 110 + (i % 3) * 40; if (o.collapse && i % 2) { k.rect(ctx, x - 55, base - hh * 0.6, 110, hh * 0.6, '#e9d9b0', INK, 2); continue; } k.house(ctx, x, base - 120, 120, hh, { wall: i % 2 ? '#e9d9b0' : '#f3e6c4', roof: '#b8492a', window: '#2a2018' }); }
  ctx.fillStyle = '#e9d9b0'; ctx.fillRect(0, base - 120, W, 120); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-4, base - 120, W + 8, 120);
  for (let x = 30; x < W; x += 70) { ctx.fillStyle = '#f7f2e6'; ctx.fillRect(x, base - 112, 18, 104); ctx.strokeRect(x, base - 112, 18, 104); }
  templeFront(ctx, W / 2 + 230, base - 120, 220);
  if (o.people) ROMANS.forEach((r, i) => { const x = 120 + i * 240 + Math.sin(t * 0.8 + i) * 30; k.figure(ctx, x, base + 80, { ...r, s: 0.85, walk: t * 6 + i, face: i % 2 ? -1 : 1 }); });
  if (o.fall) { for (let i = 0; i < 160; i++) { const x = (i * 97 + t * 30) % W, y = (i * 61 + t * 160 * (1 + (i % 3) * 0.3)) % H; ctx.fillStyle = i % 4 ? 'rgba(200,195,190,0.8)' : 'rgba(240,235,225,0.9)'; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3)); } }
  const a = clamp(o.ash || 0);
  if (a > 0) { const top = lerp(H, base - 300, a); ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, top + Math.sin(x / 90 + 1) * 14); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#b8b2a8'); g.addColorStop(1, '#6a6460'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
}
// A Roman temple front: steps, columns, pediment (top at base - ...).
function templeFront(c, x, base, w) {
  const h = w * 0.9;
  c.save(); c.translate(x, base); c.strokeStyle = INK; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { c.fillStyle = '#e9d9b0'; c.fillRect(-w / 2 - 20 + i * 8, -i * 14, w + 40 - i * 16, 14); c.strokeRect(-w / 2 - 20 + i * 8, -i * 14, w + 40 - i * 16, 14); }
  for (let i = 0; i < 6; i++) { const cx = -w / 2 + w * 0.08 + i * w * 0.168; c.fillStyle = '#f7f2e6'; c.fillRect(cx - w * 0.03, -h, w * 0.06, h - 42); c.strokeRect(cx - w * 0.03, -h, w * 0.06, h - 42); }
  c.fillStyle = '#f7f2e6'; c.fillRect(-w / 2 - 6, -h - 22, w + 12, 22); c.strokeRect(-w / 2 - 6, -h - 22, w + 12, 22);
  c.beginPath(); c.moveTo(-w / 2 - 6, -h - 22); c.lineTo(0, -h - 22 - w * 0.25); c.lineTo(w / 2 + 6, -h - 22); c.closePath(); c.fillStyle = '#b8492a'; c.fill(); c.stroke();
  c.restore();
}
// The sky and Vesuvius behind the town. dark 0 → 1 darkens the sky.
function bayScene(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H, d = clamp(o.dark || 0);
  const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, d > 0 ? `rgb(${Math.round(lerp(156, 40, d))},${Math.round(lerp(198, 36, d))},${Math.round(lerp(224, 40, d))})` : '#9cc6e0'); g.addColorStop(1, d > 0 ? `rgb(${Math.round(lerp(243, 120, d))},${Math.round(lerp(230, 90, d))},${Math.round(lerp(196, 70, d))})` : '#f3e6c4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (d < 0.3 && o.sun !== false) k.sun(ctx, 830, 150, 60, t, true);
  vesuvius(ctx, S, o);
}
// The buried town in cross-section: today's fields on top, volcanic layers,
// walls and columns inside. o.dig 0 → 1 opens an excavation from the top.
function buried(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  const sky = ctx.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(1, '#f3e6c4'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 300);
  ctx.fillStyle = '#7fb069'; ctx.fillRect(0, 290, W, 30);
  [[320, '#8a6a4a'], [380, '#b8b2a8'], [560, '#d8d2c4'], [760, '#9a948a'], [900, '#c9b48a']].forEach(([y, c], i) => { ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 25) ctx.lineTo(x, y + Math.sin(x / 80 + i) * 6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(29,26,23,0.35)'; ctx.lineWidth = 2; ctx.stroke(); });
  for (let i = 0; i < 80; i++) { const x = (i * 197) % W, y = 400 + (i * 53) % 340; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); }
  // the town inside the deposits
  ctx.save(); ctx.globalAlpha = o.faint ?? 0.85;
  for (let i = 0; i < 5; i++) { const x = 80 + i * 190; k.rect(ctx, x, 720, 140, 180, '#e9d9b0', INK, 2); ctx.fillStyle = POMPRED; ctx.fillRect(x + 20, 760, 100, 70); }
  for (let i = 0; i < 4; i++) { k.rect(ctx, 640 + i * 60, 600, 22, 300, '#f7f2e6', INK, 2); }
  ctx.restore();
  for (let i = 0; i < 8; i++) { k.cypress(ctx, 40 + i * 130, 296, 50 + (i % 3) * 20, t, i); }
  const dg = clamp(o.dig || 0); if (dg > 0) { ctx.fillStyle = 'rgba(40,30,25,0.28)'; ctx.fillRect(300, 300, 400, 620 * dg); ctx.strokeStyle = CREAM; ctx.setLineDash([12, 8]); ctx.lineWidth = 3; ctx.strokeRect(300, 300, 400, 620 * dg); ctx.setLineDash([]); }
}
// A Pompeian fresco panel: red field, black frame, a painted bird on a branch.
function fresco(c, w, h, t = 0) {
  c.fillStyle = POMPRED; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
  c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 60);
  c.fillStyle = '#e9d9b0'; c.fillRect(-w * 0.25, -h * 0.28, w * 0.5, h * 0.56);
  c.strokeStyle = '#4a6a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-w * 0.22, h * 0.1); c.quadraticCurveTo(0, -h * 0.05, w * 0.22, h * 0.12); c.stroke();
  for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-w * 0.15 + i * w * 0.08, h * 0.05 - (i % 2) * 14, 14, 7, 0.5, 0, TAU); c.fillStyle = '#5f9a4a'; c.fill(); }
  c.save(); c.translate(0, -h * 0.03 + Math.sin(t * 2) * 2); c.beginPath(); c.ellipse(0, 0, 34, 20, -0.2, 0, TAU); c.fillStyle = '#3f68bd'; c.fill(); c.beginPath(); c.arc(28, -14, 13, 0, TAU); c.fill(); c.beginPath(); c.moveTo(38, -14); c.lineTo(54, -10); c.lineTo(38, -8); c.fillStyle = GOLD_D; c.fill(); c.beginPath(); c.moveTo(-30, 0); c.lineTo(-64, 12); c.lineTo(-30, 10); c.fillStyle = '#20408f'; c.fill(); c.restore();
}
// The CAVE CANEM mosaic: white tesserae, a black chained dog, the words.
function caveCanem(c, w, h) {
  c.fillStyle = '#efe8da'; c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = 'rgba(29,26,23,0.12)'; c.lineWidth = 1; for (let x = -w / 2; x < w / 2; x += 10) { c.beginPath(); c.moveTo(x, -h / 2); c.lineTo(x, h / 2); c.stroke(); } for (let y = -h / 2; y < h / 2; y += 10) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
  c.fillStyle = INK; c.beginPath(); c.moveTo(-w * 0.3, 0); c.quadraticCurveTo(-w * 0.1, -h * 0.12, w * 0.15, -h * 0.05); c.lineTo(w * 0.22, -h * 0.2); c.lineTo(w * 0.3, -h * 0.12); c.lineTo(w * 0.28, 0); c.lineTo(w * 0.24, h * 0.2); c.lineTo(w * 0.18, h * 0.2); c.lineTo(w * 0.15, h * 0.05); c.lineTo(-w * 0.2, h * 0.05); c.lineTo(-w * 0.24, h * 0.2); c.lineTo(-w * 0.3, h * 0.2); c.lineTo(-w * 0.28, h * 0.03); c.lineTo(-w * 0.4, -h * 0.08); c.closePath(); c.fill();
  c.fillStyle = RED; c.fillRect(w * 0.12, -h * 0.08, 30, 8);
  c.font = '900 40px Franklin'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAVE CANEM', 0, h * 0.36);
  c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
}
// A carbonized round loaf with eight segments.
function bread(c, r) {
  c.beginPath(); c.arc(0, 0, r, 0, TAU); const g = c.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#5a3a20'); g.addColorStop(1, '#2a1a10'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.strokeStyle = '#1a0e08'; c.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); c.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.stroke(); }
  c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.stroke();
}
function amphora(c, s = 1) {
  c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-14, -120); c.lineTo(14, -120); c.lineTo(16, -90); c.quadraticCurveTo(60, -70, 50, 10); c.quadraticCurveTo(30, 90, 0, 130); c.quadraticCurveTo(-30, 90, -50, 10); c.quadraticCurveTo(-60, -70, -16, -90); c.closePath(); c.fillStyle = '#b8603a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 14, -110); c.quadraticCurveTo(sg * 50, -110, sg * 40, -70); c.lineWidth = 8; c.strokeStyle = '#b8603a'; c.stroke(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
  c.restore();
}
function oilLamp(c, s = 1, t = 0) {
  c.save(); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, 60, 26, 0, 0, TAU); c.fillStyle = '#c0703a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(50, -10); c.lineTo(100, -6); c.lineTo(100, 8); c.lineTo(50, 12); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(96, -6); c.quadraticCurveTo(90 + Math.sin(t * 9) * 4, -40, 104, -60); c.quadraticCurveTo(112, -30, 104, -6); c.fillStyle = '#ffb84a'; c.fill();
  c.restore();
}

export const scenes = [
  { // 0.32 "Imagine an entire city disappearing"
    start: 0, title: 'A City Disappears',
    draw(ctx, u, S) {
      const { v } = S, di = S.at('disappearing');
      ctx.save(); S.cam(lerp(1.3, 1.08, ease.inOut(tween(u, 0, 2.4))), 500, 600);
      bayScene(ctx, S, { dark: tween(u, di - 0.3, 2.4) * 0.6, erupt: tween(u, di - 0.4, 2.4) * 0.7, peakX: 300, base: 760, h: 380 });
      romanTown(ctx, S, { base: 940, people: true, fall: u > di });
      ctx.restore();
      v.label(ctx, 'POMPEII', 760, 120, 760, 640, tween(u, 0.2, 0.6), { color: INK, mono: true, size: 28 });
    },
  },
  { // 3.16 "beneath a mountain of ash in just one day."
    start: 2.4, title: 'A Mountain of Ash', trans: 'cut', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, as = S.at('ash'), da = S.at('day.');
      bayScene(ctx, S, { dark: 0.8, erupt: 1, peakX: 300, base: 640, h: 330, sun: false });
      romanTown(ctx, S, { fall: true, ash: tween(u, 0.2, da + 0.3) * 0.9, collapse: u > as });
      v.label(ctx, '~4–6 M OF ASH AND PUMICE', 500, 1110, 500, 900, tween(u, as - 0.2, as + 0.2), { color: CREAM, text: INK, mono: true, size: 24 });
    },
  },
  { // 5.78 "This happened in 79 AD,"
    start: 5.6, title: 'AD 79', trans: 'whip', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('79');
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 420, 0, 79, tween(u, 0, yr + 0.3), { size: 240, prefix: 'AD ', comma: false, label: 'ROMAN EMPIRE · EMPEROR TITUS' });
      v.timeline(ctx, 80, 860, 840, 0, 200, tween(u, 0, 0.6), [{ y: 79, text: 'Vesuvius', k: tween(u, yr + 0.3, yr + 0.7) }], { step: 50, fmt: y => 'AD ' + y });
      void k;
    },
  },
  { // 8.10 "when Mount Vesuvius erupted near the Roman city of Pompeii."
    start: 7.9, title: 'Vesuvius and Pompeii', trans: 'zoom', source: 'Natural Earth; Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, ve = S.at('Vesuvius'), po = S.at('Pompeii.');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { ...v.fly([{ at: 0, center: [12.5, 42], span: 9 }, { at: 1.6, center: [14.33, 40.79], span: 0.75 }]), detail: '50m', style: 'earth', t: S.t, compass: false,
        cities: [{ at: VESUVIUS, name: 'Vesuvius', k: tween(u, ve - 0.2, ve + 0.2), color: RED, dy: -36 }, { at: POMPEII, name: 'Pompeii', k: tween(u, po - 0.3, po + 0.1), dy: 36 }, { at: HERCULANEUM, name: 'Herculaneum', k: tween(u, po + 0.3, po + 0.7), dx: -70 }, { at: NAPLES, name: 'Naples', k: tween(u, 1.6, 2.0), dy: -36 }] });
      const a = pr(VESUVIUS), b = pr(POMPEII);
      const lk = tween(u, po, po + 0.6); if (lk > 0) { ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(lerp(a[0], b[0], lk), lerp(a[1], b[1], lk)); ctx.stroke(); ctx.restore(); }
      v.label(ctx, '~10 KM', (a[0] + b[0]) / 2 + 120, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, tween(u, po + 0.5, po + 0.9), { color: RED, mono: true, size: 26 });
    },
  },
  { // 12.12 "At the time, Pompeii was a thriving city filled with homes,"
    start: 11.9, title: 'A Thriving City', trans: 'push',
    draw(ctx, u, S) {
      const { v } = S, th = S.at('thriving'), ho = S.at('homes,');
      bayScene(ctx, S, { green: true, peakX: 300, base: 640, h: 330 });
      romanTown(ctx, S, { people: true });
      v.label(ctx, 'A THRIVING ROMAN TOWN', 500, 110, 500, 420, tween(u, th - 0.3, th + 0.1), { color: INK, mono: true, size: 26 });
      v.label(ctx, 'HOMES', 200, 1100, 215, 820, tween(u, ho - 0.2, ho + 0.2), { color: RED, mono: true, size: 26 });
    },
  },
  { // 15.88 "markets, businesses, and thousands of people."
    start: 15.7, title: 'Markets and Businesses', trans: 'cut', source: 'Pompeii Archaeological Park',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, ma = S.at('markets,'), bu = S.at('businesses,'), th = S.at('thousands');
      k.goldSky(ctx, 0, 0, W, S.H, t);
      ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, 820, W, S.H - 820);
      k.rect(ctx, 40, 360, 440, 460, '#f3e6c4', INK, 3); ctx.fillStyle = '#b8492a'; ctx.fillRect(30, 330, 460, 40);
      k.rect(ctx, 70, 640, 380, 180, '#e9d9b0', INK, 3); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 95, 650, 34, 12, 0, 0, TAU); ctx.fillStyle = '#5a3a20'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(140 + i * 120, 560); amphora(ctx, 0.5); ctx.restore(); }
      k.rect(ctx, 540, 360, 420, 460, '#f3e6c4', INK, 3); ctx.fillStyle = '#b8492a'; ctx.fillRect(530, 330, 440, 40);
      ctx.beginPath(); ctx.arc(750, 700, 110, Math.PI, TAU); ctx.fillStyle = '#4a3a30'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#ff7a2a'; ctx.fillRect(700, 660, 100, 40);
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(620 + i * 130, 520); bread(ctx, 44); ctx.restore(); }
      ROMANS.forEach((r, i) => k.figure(ctx, 120 + i * 250 + Math.sin(t + i) * 20, 980, { ...r, s: 0.9, walk: t * 6 + i, face: i % 2 ? -1 : 1 }));
      v.label(ctx, 'THERMOPOLIUM · STREET FOOD', 260, 110, 260, 640, tween(u, ma - 0.1, ma + 0.3), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'BAKERY', 750, 240, 750, 560, tween(u, bu - 0.1, bu + 0.3), { color: INK, mono: true, size: 24 });
      v.label(ctx, 'THOUSANDS OF PEOPLE', W / 2, 1120, W / 2, 900, tween(u, th - 0.1, th + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 19.06 "But everything changed when the volcano suddenly exploded."
    start: 19.0, title: 'The Volcano Exploded', trans: 'whip',
    draw(ctx, u, S) {
      const { v } = S, ex = S.at('exploded.');
      ctx.save(); S.fx.shake(ctx, u, ex, 14, 0.9);
      bayScene(ctx, S, { green: true, dark: tween(u, ex, ex + 0.8) * 0.5, erupt: tween(u, ex - 0.1, ex + 1.2) * 0.6, peakX: 500, base: 820, h: 460, sun: u < ex });
      ctx.restore();
      S.fx.impact(ctx, u, ex, 500, 360, { r: 200, color: '#ff7a2a' });
      v.label(ctx, 'VESUVIUS', 820, 1080, 600, 700, tween(u, 0.2, 0.6), { color: INK, mono: true, size: 28 });
    },
  },
  { // 23.12 "A massive column of ash and volcanic material"
    start: 22.9, title: 'Like an Umbrella Pine', trans: 'cut', source: 'Pliny the Younger, Letters 6.16',
    draw(ctx, u, S) {
      const { v } = S, co = S.at('column');
      bayScene(ctx, S, { dark: 0.55, erupt: lerp(0.5, 1, ease.inOut(tween(u, 0, 2.3))), peakX: 500, base: 1000, h: 420, sun: false });
      v.label(ctx, '“LIKE AN UMBRELLA PINE” — PLINY THE YOUNGER', 500, 1110, 500, 280, tween(u, co, co + 0.4), { color: INK, mono: true, size: 20 });
    },
  },
  { // 25.30 "shot into the sky."
    start: 25.2, title: '~30 km High', trans: 'push', source: 'Encyclopaedia Britannica (estimate)',
    draw(ctx, u, S) {
      const { W, v } = S, sk = S.at('sky.');
      v.board(ctx, 'grid');
      const base = 1060, top = 100, km = (base - top) / 32, ck = ease.outCubic(tween(u, 0, sk - 0.1));
      ctx.fillStyle = '#7a6a5a'; ctx.fillRect(560, base - ck * 30 * km, 120, ck * 30 * km); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(560, base - ck * 30 * km, 120, ck * 30 * km);
      ctx.beginPath(); ctx.moveTo(220, base); ctx.lineTo(320, base - 8.8 * km); ctx.lineTo(420, base); ctx.closePath(); ctx.fillStyle = '#e8f4fb'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.fillRect(760, base - 11 * km, 60, 6);
      v.label(ctx, 'EVEREST 8.8 KM', 320, base - 8.8 * km - 80, 320, base - 8.8 * km, tween(u, 0.3, 0.7), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'AIRLINERS ~11 KM', 820, base - 11 * km - 80, 790, base - 11 * km, tween(u, 0.6, 1.0), { color: INK, mono: true, size: 20 });
      v.counter(ctx, 300, 250, 0, 30, ck, { size: 100, prefix: '~', suffix: ' KM', label: 'ash column (est.)' });
    },
  },
  { // 27.76 "Soon, ash began covering the streets, buildings, and surrounding areas."
    start: 27.6, title: 'Ash Covers the Streets', trans: 'cut', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, st = S.at('streets,'), bu = S.at('buildings,');
      bayScene(ctx, S, { dark: 0.8, erupt: 1, peakX: 260, base: 600, h: 300, sun: false });
      romanTown(ctx, S, { fall: true, ash: tween(u, 0.2, 4.2) * 0.6, collapse: u > bu });
      v.label(ctx, 'ASH AND PUMICE · FOR HOURS', 500, 110, 500, 760, tween(u, st - 0.2, st + 0.2), { color: CREAM, text: INK, mono: true, size: 24 });
    },
  },
  { // 32.10 "Then came devastating pyroclastic flows,"
    start: 32.0, title: 'Pyroclastic Flows', trans: 'whip', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, py = S.at('pyroclastic');
      bayScene(ctx, S, { dark: 0.85, erupt: 1, flow: tween(u, py - 0.8, 2.9, ease.linear), peakX: 260, base: 860, h: 520, sun: false });
      v.label(ctx, 'HOT GAS + ASH · 100+ KM/H', 640, 110, 560, 500, tween(u, py, py + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 35.52 "destroying and burying much of the city."
    start: 34.9, title: 'Buried', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, bu = S.at('burying');
      bayScene(ctx, S, { dark: 0.9, erupt: 1, peakX: 260, base: 600, h: 300, sun: false });
      romanTown(ctx, S, { ash: lerp(0.6, 1.05, ease.inOut(tween(u, 0, 2.6))), collapse: true });
      v.label(ctx, 'BURIED', 500, 1100, 500, 700, tween(u, bu, bu + 0.4), { color: RED, mono: true, size: 32 });
    },
  },
  { // 37.82 "Pompeii was eventually buried and forgotten for centuries."
    start: 37.7, title: 'Forgotten for Centuries', trans: 'marble',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('forgotten');
      buried(ctx, S, { faint: 0.6 });
      k.figure(ctx, 700, 300, { ...FARMER, s: 0.9, walk: S.t * 4, face: -1 });
      v.counter(ctx, W / 2, 1060, 0, 1669, tween(u, fo - 0.4, fo + 0.8), { size: 70, suffix: ' YEARS', label: 'AD 79 → 1748', comma: true });
      v.label(ctx, 'FIELDS AND VINEYARDS ON TOP', 300, 110, 300, 300, tween(u, 0.4, 0.8), { color: INK, mono: true, size: 22 });
    },
  },
  { // 42.00 "But in the 18th century, excavations"
    start: 41.9, title: 'The 18th Century', trans: 'push', source: 'Pompeii Archaeological Park',
    draw(ctx, u, S) {
      const { k, W, v } = S, ce = S.at('century,'), ex = S.at('excavations');
      buried(ctx, S, { dig: tween(u, ex - 0.3, 2.5) });
      k.figure(ctx, 330, 300, { ...DIGGER, s: 0.9, armF: [-0.6 + Math.sin(S.t * 8) * 0.4, 0.5] }); k.figure(ctx, 660, 300, { ...DIGGER, s: 0.9, face: -1, armF: [-0.6 + Math.sin(S.t * 8 + 1) * 0.4, 0.5] });
      k.stamp(ctx, '1748', 820, 150, 100, tween(u, ce - 0.2, ce + 0.1), -0.1, RED);
      v.label(ctx, 'EXCAVATIONS BEGIN', 200, 110, 400, 400, tween(u, ex, ex + 0.4), { color: INK, mono: true, size: 24 });
      void W;
    },
  },
  { // 44.46 "revealed an extraordinary discovery."
    start: 44.4, title: 'An Extraordinary Discovery', trans: 'zoom',
    draw(ctx, u, S) {
      const { v } = S, di = S.at('discovery.');
      buried(ctx, S, { dig: 1, faint: 1 });
      S.fx.rays(ctx, 500, 760, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.45 });
      v.label(ctx, 'A WHOLE ROMAN TOWN', 500, 1110, 500, 800, tween(u, di - 0.4, di), { color: RED, mono: true, size: 28 });
    },
  },
  { // 46.90 "An ancient Roman city, remarkably preserved"
    start: 46.8, title: 'Remarkably Preserved', trans: 'push', source: 'Pompeii Archaeological Park',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, pr = S.at('preserved');
      const sky = ctx.createLinearGradient(0, 0, 0, 500); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(1, '#f3e6c4'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, S.H);
      vesuvius(ctx, S, { peakX: 500, base: 520, h: 200 });
      ctx.fillStyle = '#a89878'; ctx.beginPath(); ctx.moveTo(380, 600); ctx.lineTo(620, 600); ctx.lineTo(W, S.H); ctx.lineTo(0, S.H); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 3; i++) { k.rect(ctx, 440 + i * 50, 900, 34, 22, '#d8cdb4', INK, 2); }
      for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) { const d = i / 5, x = 500 + sg * lerp(130, 480, d), w = lerp(40, 140, d), h = lerp(120, 420, d); k.rect(ctx, sg < 0 ? x - w : x, 600 - h * 0.2, w, h, i % 2 ? '#e9d9b0' : '#d8b890', INK, 2); ctx.fillStyle = POMPRED; ctx.fillRect(sg < 0 ? x - w + w * 0.2 : x + w * 0.2, 600 - h * 0.2 + h * 0.3, w * 0.6, h * 0.3); }
      v.label(ctx, 'STREETS WITH STEPPING STONES', W / 2, 1110, 500, 910, tween(u, pr - 0.3, pr + 0.1), { color: INK, mono: true, size: 22 });
      void t;
    },
  },
  { // 49.98 "beneath volcanic deposits."
    start: 49.3, title: 'Beneath Volcanic Deposits', trans: 'cut', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, de = S.at('deposits.');
      buried(ctx, S, { faint: 1 });
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(900, 320); ctx.lineTo(900, 720); ctx.moveTo(880, 320); ctx.lineTo(920, 320); ctx.moveTo(880, 720); ctx.lineTo(920, 720); ctx.stroke(); ctx.restore();
      v.label(ctx, '~4–6 M OF VOLCANIC DEPOSITS', 560, 1110, 900, 520, tween(u, de - 0.5, de - 0.1), { color: RED, mono: true, size: 24 });
    },
  },
  { // 52.42 "Its streets, houses, paintings,"
    start: 51.9, title: 'Houses and Paintings', trans: 'push', source: 'House of the Tragic Poet, Pompeii',
    draw(ctx, u, S) {
      const { W, v } = S, ho = S.at('houses,'), pa = S.at('paintings,');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 300, 420, { w: 440, h: 340, at: ho - 0.4, enter: 'drop', border: 10, rot: -0.04 }, c => caveCanem(c, 440, 340));
      v.cutout(ctx, 680, 640, { w: 460, h: 420, at: pa - 0.4, enter: 'drop', border: 10, rot: 0.04 }, c => fresco(c, 460, 420, S.t));
      v.label(ctx, '“BEWARE OF THE DOG”', 300, 120, 300, 260, tween(u, ho, ho + 0.4), { color: INK, mono: true, size: 24 });
      v.label(ctx, 'WALL PAINTINGS', 680, 1000, 680, 860, tween(u, pa + 0.2, pa + 0.6), { color: RED, mono: true, size: 24 });
      void W;
    },
  },
  { // 54.90 "and everyday objects revealed how people lived nearly 2,000 years ago."
    start: 55.6, title: 'Everyday Objects', trans: 'cut', source: 'Pompeii Archaeological Park',
    draw(ctx, u, S) {
      const { W, v } = S, li = S.at('lived'), yr = S.at('2,000');
      v.board(ctx, 'cream');
      v.cutout(ctx, 280, 380, { w: 340, h: 340, at: 0, enter: 'pop', border: 10, rot: -0.04 }, c => { c.fillStyle = '#efe4ca'; c.fillRect(-170, -170, 340, 340); bread(c, 120); });
      v.cutout(ctx, 720, 400, { w: 300, h: 380, at: 0.3, enter: 'pop', border: 10, rot: 0.04 }, c => { c.fillStyle = '#efe4ca'; c.fillRect(-150, -190, 300, 380); amphora(c, 1.2); });
      v.cutout(ctx, W / 2, 760, { w: 400, h: 220, at: 0.6, enter: 'pop', border: 10, rot: -0.02 }, c => { c.fillStyle = '#efe4ca'; c.fillRect(-200, -110, 400, 220); c.save(); c.translate(-40, 20); oilLamp(c, 1.2, S.t); c.restore(); });
      v.label(ctx, 'BREAD BAKED IN AD 79', 280, 110, 280, 300, tween(u, li - 0.5, li - 0.1), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'nearly *2,000* years ago', W / 2, 1060, 64, { at: yr - 0.4 });
    },
  },
  { // 60.00 "But here's the question..."
    start: 59.8, title: 'The Question', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, qu = S.at('question…');
      v.board(ctx, 'kraft');
      ctx.save(); ctx.font = '700 340px Garamond'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = tween(u, 0, 0.4); ctx.fillText('?', W / 2, 480 + Math.sin(S.t * 3) * 10); ctx.restore();
      v.headline(ctx, 'the *question*', W / 2, 960, 86, { at: qu - 0.4 });
    },
  },
  { // 61.82 "How many secrets of the ancient world are still buried beneath our feet?"
    start: 61.7, title: 'Still Buried', trans: 'push', source: 'Pompeii Archaeological Park',
    draw(ctx, u, S) {
      const { k, W, v } = S, se = S.at('secrets'), fe = S.at('feet?');
      buried(ctx, S, { faint: 0.5 });
      k.figure(ctx, 500, 300, { robe: '#20408f', inner: '#f7eed6', sash: GOLD_D, s: 1.0, look: 0.8 });
      for (let i = 0; i < 6; i++) { const kk = tween(u, se - 0.3 + i * 0.25, se + i * 0.25); if (kk <= 0) continue; const x = 120 + (i * 167) % 780, y = 480 + (i * 113) % 380; ctx.save(); ctx.globalAlpha = kk * (0.6 + 0.4 * Math.sin(S.t * 4 + i)); S.k.star(ctx, x, y, 16, 1); ctx.restore(); }
      v.label(ctx, '~1/3 OF POMPEII STILL UNEXCAVATED', W / 2, 1110, W / 2, 900, tween(u, fe - 0.8, fe - 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 65.94 "Every legend has a beginning."
    start: 65.8, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.178); bayScene(c, S, { dark: 0.5, erupt: 1, peakX: 500, base: 1000, h: 420, sun: false }); c.restore(); },
        c => { c.save(); c.scale(0.45, 0.5); fresco(c, 440, 420, S.t); c.restore(); },
        c => { c.fillStyle = '#efe4ca'; c.fillRect(-100, -105, 200, 210); bread(c, 70); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 230 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'crowd', gain: 0.25 }, { t: 1.6, type: 'rumble', gain: 0.45 },
  { t: 2.45, type: 'boom', gain: 0.4 }, { t: 3.4, type: 'rain', gain: 0.3 }, { t: 4.7, type: 'thud', gain: 0.4 },
  { t: 5.65, type: 'swish', gain: 0.35 }, { t: 6.0, type: 'counter', gain: 0.45 }, { t: 6.9, type: 'pin', gain: 0.3 },
  { t: 7.95, type: 'zoom', gain: 0.3 }, { t: 8.5, type: 'pin', gain: 0.35 }, { t: 10.9, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 11.4, type: 'marker', gain: 0.35 },
  { t: 11.95, type: 'swish', gain: 0.3 }, { t: 12.1, type: 'crowd', gain: 0.25 }, { t: 14.8, type: 'pin', gain: 0.3 },
  { t: 15.75, type: 'coins', gain: 0.4 }, { t: 16.8, type: 'pin', gain: 0.3 }, { t: 17.4, type: 'crowd', gain: 0.3 },
  { t: 19.05, type: 'swish', gain: 0.35 }, { t: 21.7, type: 'boom', gain: 0.7 }, { t: 21.8, type: 'rumble', gain: 0.6 },
  { t: 22.95, type: 'rumble', gain: 0.45 }, { t: 23.6, type: 'marker', gain: 0.35 },
  { t: 25.25, type: 'slide', gain: 0.3 }, { t: 26.2, type: 'counter', gain: 0.4 },
  { t: 27.65, type: 'rain', gain: 0.4 }, { t: 30.2, type: 'crack', gain: 0.4 },
  { t: 32.05, type: 'rumble', gain: 0.6 }, { t: 33.4, type: 'wind', gain: 0.5 },
  { t: 34.95, type: 'thud', gain: 0.5 }, { t: 36.1, type: 'rumble', gain: 0.35 },
  { t: 37.75, type: 'wind', gain: 0.3 }, { t: 40.1, type: 'counter', gain: 0.35 },
  { t: 41.95, type: 'swish', gain: 0.3 }, { t: 42.6, type: 'stamp', gain: 0.55 }, { t: 43.6, type: 'scratch', gain: 0.3 },
  { t: 44.45, type: 'zoom', gain: 0.3 }, { t: 45.9, type: 'sparkle', gain: 0.45 },
  { t: 46.85, type: 'swish', gain: 0.3 }, { t: 49.35, type: 'pin', gain: 0.3 }, { t: 50.6, type: 'marker', gain: 0.4 },
  { t: 51.95, type: 'paper', gain: 0.4 }, { t: 53.1, type: 'pop', gain: 0.35 }, { t: 54.0, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 55.65, type: 'pop', gain: 0.35 }, { t: 55.95, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 56.25, type: 'pop', gain: 0.35, pitch: 1.4 }, { t: 57.9, type: 'pin', gain: 0.3 },
  { t: 59.85, type: 'swish', gain: 0.35 }, { t: 60.5, type: 'reverse', gain: 0.3 },
  { t: 61.75, type: 'scan', gain: 0.25 }, { t: 62.2, type: 'sparkle', gain: 0.35 }, { t: 64.2, type: 'marker', gain: 0.35 },
  { t: 66.0, type: 'strum', gain: 0.45 }, { t: 66.8, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 82, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 5.6, mood: 'tense' }, { from: 5.6, to: 19.0, mood: 'groove' }, { from: 19.0, to: 37.7, mood: 'drive' },
    { from: 37.7, to: 41.9, mood: 'sad' }, { from: 41.9, to: 59.8, mood: 'triumph' }, { from: 59.8, to: 65.8, mood: 'tense' },
    { from: 65.8, to: 70.1, mood: 'end' },
  ],
};
