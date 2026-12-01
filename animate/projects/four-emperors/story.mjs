// "The Year of the Four Emperors — How Did It Start?" — OTTOMAN VOX: AD 69,
// when Galba, Otho, Vitellius and Vespasian each claimed the Roman throne.
// Nero's death (68) ended the Julio-Claudian line; generals with provincial
// armies fought for power; Vespasian, commander in Judaea, won and founded the
// Flavian dynasty (69–96), builders of the Colosseum.
// Coins and portraits are drawn in code, not copied from real coins.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
// The painting is S.W × S.H (1000 × 1180): backgrounds fill all of it.
//
// Facts used on screen (checked):
// - Nero died on 9 June AD 68, the last of the Julio-Claudian emperors.
// - Galba (governor in Spain) was accepted as emperor in June 68 and killed in
//   Rome on 15 January 69 by the Praetorian Guard, who backed Otho.
// - Otho ruled January–April 69; the Rhine legions had proclaimed Vitellius;
//   Otho's army lost the First Battle of Bedriacum (April 69) and he died.
// - Vitellius ruled April–December 69. Vespasian, commanding the war in
//   Judaea, was proclaimed at Alexandria on 1 July 69; his supporters won the
//   Second Battle of Bedriacum (October 69); Vitellius was killed in Rome on
//   20 December; the Senate recognized Vespasian in December 69.
// - The Flavian dynasty: Vespasian (69–79), Titus (79–81), Domitian (81–96).
//   The Flavian Amphitheatre (the Colosseum) was begun under Vespasian and
//   opened under Titus in AD 80.
// Sources: Tacitus, Histories; Suetonius, Lives of the Caesars; Encyclopaedia
// Britannica ("Year of the Four Emperors", "Vespasian").
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Year of the Four Emperors: How Did It Start?',
  slug: 'four-emperors-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 64.4,
  voice: 'voice.mp3',
  seed: 69,
  captionChars: 18,
  hook: { text: 'FOUR emperors, *ONE* year?', label: 'ROME · AD 69', until: 3.0, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 62.0 },
  freezes: [{ t: 27.5, dur: 0.6, label: 'OVERTHROWN.', y: 0.24 }],
};

// ---------- the cast ----------
const TOGA = (sash) => ({ robe: '#f7f2e6', inner: '#e9d9b0', sash });
const EMPS = [
  { name: 'GALBA', dates: 'JUNE 68 – JAN 69', fig: { ...TOGA('#6b2a5e'), beard: 'short', beardColor: '#cfcfcf' }, col: '#8a8a8a' },
  { name: 'OTHO', dates: 'JAN – APRIL 69', fig: { ...TOGA('#6b2a5e') }, col: '#20408f' },
  { name: 'VITELLIUS', dates: 'APRIL – DEC 69', fig: { ...TOGA('#6b2a5e') }, col: '#2a7a3a' },
  { name: 'VESPASIAN', dates: 'FROM DEC 69 (PROCLAIMED JULY)', fig: { ...TOGA('#6b2a5e') }, col: '#c4371f' },
];
const NERO = { ...TOGA('#6b2a5e'), beard: 'short', beardColor: '#b8603a' };
const LEGION = { robe: '#c4371f', inner: '#c9a227', sash: '#6a5a48', hat: 'cap', hatColor: '#b5793a' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17', PURPLE = '#6b2a5e', STONE = '#d8c8a0';
const ROME = [12.5, 41.9], TARRACO = [1.25, 41.12], COLOGNE = [6.96, 50.94], ALEXANDRIA = [29.92, 31.2], JERUSALEM = [35.23, 31.78], BEDRIACUM = [10.38, 45.13];

// ---------- props drawn for this story ----------
// A gold coin with a laureate head in profile and a name round the rim.
function coin(c, r, name, o = {}) {
  const t = o.t || 0;
  c.save(); c.rotate(o.rot || 0);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); const g = c.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.6, GOLD); g.addColorStop(1, GOLD_D); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a6a1a'; c.lineWidth = r * 0.05; c.stroke();
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, r * 0.018, 0, TAU); c.fillStyle = '#8a6a1a'; c.fill(); }
  c.save(); c.scale(r / 100, r / 100); c.fillStyle = '#b8902a'; c.strokeStyle = '#6a4a10'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-30, 60); c.quadraticCurveTo(-40, 10, -24, -30); c.quadraticCurveTo(-4, -56, 22, -44); c.quadraticCurveTo(34, -36, 34, -18); c.lineTo(44, -4); c.lineTo(34, 2); c.quadraticCurveTo(36, 14, 28, 20); c.quadraticCurveTo(24, 34, 10, 36); c.lineTo(12, 60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5f7a2a'; for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.32; c.beginPath(); c.ellipse(Math.cos(a) * 34 - 4, Math.sin(a) * 34 - 14, 9, 4, a + 1.4, 0, TAU); c.fill(); }
  c.restore();
  c.font = `900 ${Math.round(r * 0.17)}px Franklin`; c.fillStyle = '#6a4a10'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const chars = name.split(''), span = Math.min(2.6, chars.length * 0.2);
  chars.forEach((ch, i) => { const a = Math.PI / 2 + span / 2 - (i + 0.5) * span / chars.length; c.save(); c.rotate(a - Math.PI / 2); c.translate(0, r * 0.76); c.fillText(ch, 0, 0); c.restore(); });
  if (o.cross > 0) S0.v.cross(c, 0, 0, r * 0.8, o.cross, RED, r * 0.1);
  c.restore();
}
let S0 = null; // set per frame so coin() can reach the vox toolkit
// A golden throne with lion arms; empty unless a figure is drawn on it.
function throne(c, s = 1, glow = 0, t = 0) {
  c.save(); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 3;
  if (glow > 0) { const g = c.createRadialGradient(0, -120, 0, 0, -120, 260); g.addColorStop(0, `rgba(255,243,196,${0.6 * glow})`); g.addColorStop(1, 'rgba(255,243,196,0)'); c.fillStyle = g; c.fillRect(-260, -380, 520, 520); }
  c.beginPath(); c.moveTo(-100, 0); c.lineTo(-110, -320); c.quadraticCurveTo(0, -380, 110, -320); c.lineTo(100, 0); c.closePath(); c.fillStyle = GOLD_D; c.fill(); c.stroke();
  c.fillStyle = PURPLE; c.fillRect(-80, -290, 160, 200); c.strokeRect(-80, -290, 160, 200);
  c.fillStyle = GOLD; c.fillRect(-140, -90, 280, 50); c.strokeRect(-140, -90, 280, 50);
  for (const sg of [-1, 1]) { c.fillStyle = GOLD; c.fillRect(sg * 140 - (sg > 0 ? 40 : 0), -170, 40, 170); c.strokeRect(sg * 140 - (sg > 0 ? 40 : 0), -170, 40, 170); c.beginPath(); c.arc(sg * 120, -180, 26, 0, TAU); c.fillStyle = GOLD_D; c.fill(); c.stroke(); }
  c.fillStyle = '#8a6a1a'; c.fillRect(-150, 0, 300, 24); c.strokeRect(-150, 0, 300, 24);
  c.restore();
}
// The Colosseum: elliptical façade, three tiers of arches and an attic,
// rising with k 0 → 1. Base centre at (x, y), width w.
function colosseum(c, x, y, w, k = 1) {
  const kk = clamp(k), tiers = 4, th = w * 0.13;
  c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 2;
  for (let r = 0; r < tiers; r++) {
    const f = clamp(kk * tiers - r); if (f <= 0) break;
    const y0 = -(r + 1) * th, n = 14;
    c.save(); c.beginPath(); c.rect(-w / 2, y0 + th * (1 - f), w, th * f); c.clip();
    c.fillStyle = STONE; c.fillRect(-w / 2, y0, w, th); c.strokeRect(-w / 2, y0, w, th);
    if (r < 3) for (let i = 0; i < n; i++) { const ax = -w / 2 + (i + 0.5) * w / n; c.beginPath(); c.moveTo(ax - w / n * 0.3, y0 + th); c.lineTo(ax - w / n * 0.3, y0 + th * 0.4); c.arc(ax, y0 + th * 0.4, w / n * 0.3, Math.PI, TAU); c.lineTo(ax + w / n * 0.3, y0 + th); c.closePath(); c.fillStyle = '#5a4a3a'; c.fill(); c.stroke(); }
    else for (let i = 0; i < n; i++) { c.fillStyle = '#5a4a3a'; c.fillRect(-w / 2 + (i + 0.4) * w / n, y0 + th * 0.4, w / n * 0.2, th * 0.25); }
    c.fillStyle = '#c9b98a'; c.fillRect(-w / 2, y0, w, th * 0.08);
    c.restore();
  }
  c.restore();
}
// An army of little legionaries walking along the drawn part of a route on a
// map, with a red banner (vexillum).
function legion(ctx, S, x, y, n = 5, s = 0.32, face = 1) {
  for (let i = 0; i < n; i++) S.k.figure(ctx, x - face * i * 30, y + (i % 2) * 8, { ...LEGION, s, walk: S.t * 6 + i, face });
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(x + 10 * face, y - 90, 4, 90); ctx.fillStyle = RED; ctx.fillRect(x + 14 * face - (face < 0 ? 30 : 0), y - 90, 30, 24); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x + 14 * face - (face < 0 ? 30 : 0), y - 90, 30, 24);
}
const empMap = (S, ctx, o = {}) => S.v.map(ctx, 0, 0, S.W, S.H, { center: [18, 40], span: 46, style: 'piri', t: S.t, compass: false, ...o });
// A portrait card: photo of a figure with a caption.
function portrait(ctx, S, x, y, fig, caption, at, o = {}) {
  S.v.photo(ctx, x, y, o.w || 440, o.h || 600, { rot: o.rot ?? -0.03, at, enter: 'drop', caption, print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = o.bg || '#d8cdb4'; c.fillRect(0, 0, w, h); S.k.figure(c, w / 2, h + 130, { ...fig, s: 2.3, armF: [-1.0, 0.4], look: 0.3 }); if (o.laurel) { c.fillStyle = '#5f9a4a'; for (let i = 0; i < 9; i++) { const a = Math.PI + 0.3 + i * 0.3; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * 70, h * 0.27 + Math.sin(a) * 40, 16, 7, a + 1.5, 0, TAU); c.fill(); } } });
}

export const scenes = [
  { // 0.26 "Imagine living in an empire where four different men claimed the throne"
    start: 0, title: 'Four Men, One Throne',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('four');
      k.goldSky(ctx, 0, 0, W, S.H, S.t); ctx.fillStyle = '#8a2a2a'; ctx.fillRect(0, 760, W, S.H - 760);
      ctx.save(); S.cam(lerp(1.3, 1.05, ease.inOut(tween(u, 0, 2.4))), W / 2, 560);
      ctx.save(); ctx.translate(W / 2, 760); throne(ctx, 1.25, 1, S.t); ctx.restore();
      EMPS.forEach((e, i) => { const kk = tween(u, fo - 0.4 + i * 0.12, fo + i * 0.12); if (kk <= 0) return; const x = [150, 330, 670, 850][i]; ctx.save(); ctx.globalAlpha = kk; k.figure(ctx, x, 900, { ...e.fig, s: 1.0, face: x < W / 2 ? 1 : -1, armF: [-1.6, 0.4] }); ctx.restore(); });
      ctx.restore();
      v.label(ctx, 'ONE THRONE', W / 2, 110, W / 2, 330, tween(u, 0.3, 0.7), { color: PURPLE, mono: true, size: 28 });
    },
  },
  { // 3.20 "claimed the throne in just one year."
    start: 2.4, title: 'Four Claimants', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ye = S.at('year.'); S0 = S;
      v.board(ctx, 'slate');
      EMPS.forEach((e, i) => v.cutout(ctx, 260 + (i % 2) * 480, 300 + Math.floor(i / 2) * 420, { w: 360, h: 360, at: 0.1 + i * 0.25, enter: 'pop', border: 10, rot: (i % 2 ? 0.04 : -0.04) }, c => { c.fillStyle = '#2a2a30'; c.fillRect(-180, -180, 360, 360); coin(c, 150, e.name, { t: S.t }); }));
      v.headline(ctx, 'in just *one year*', W / 2, 1100, 66, { at: ye - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 5.80 "This actually happened in ancient Rome in 69 AD."
    start: 5.7, title: 'Rome, AD 69', trans: 'zoom', source: 'Natural Earth (empire roughly, today’s borders)',
    draw(ctx, u, S) {
      const { v } = S, ro = S.at('Rome'), yr = S.at('69');
      const pr = empMap(S, ctx, { spread: [{ names: 'romanEmpire', color: 'rgba(107,42,94,0.45)', k: tween(u, 0.1, 1.6), from: ROME }], cities: [{ at: ROME, name: 'Rome', k: tween(u, ro - 0.2, ro + 0.2), color: RED }] });
      v.counter(ctx, S.W / 2, 160, 0, 69, tween(u, yr - 0.6, yr + 0.2), { size: 130, prefix: 'AD ', comma: false, label: 'the Roman Empire (roughly)' });
      void pr;
    },
  },
  { // 9.82 "It became known as the Year of the Four Emperors."
    start: 9.6, title: 'The Year of the Four Emperors', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, fo = S.at('Four'); S0 = S;
      v.board(ctx, 'kraft');
      EMPS.forEach((e, i) => { ctx.save(); ctx.translate(140 + i * 240, 430 + (i % 2) * 60); const s = ease.outBack(tween(u, i * 0.15, 0.4 + i * 0.15)); ctx.scale(s, s); coin(ctx, 105, e.name, { rot: Math.sin(S.t + i) * 0.1 }); ctx.restore(); });
      v.headline(ctx, 'the Year of the *Four Emperors*', W / 2, 860, 64, { at: fo - 0.6, maxW: 880 });
    },
  },
  { // 13.12 "It all started when Emperor Nero died in 68 AD,"
    start: 12.9, title: 'Nero Dies', trans: 'push', source: 'Suetonius, Nero; Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('Nero'), di = S.at('died');
      v.board(ctx, 'slate');
      portrait(ctx, S, 340, 520, NERO, 'Emperor Nero', 0);
      k.stamp(ctx, 'DIED · 9 JUNE 68', 740, 820, 56, tween(u, di - 0.2, di + 0.2), -0.1, RED);
      v.label(ctx, 'THE LAST JULIO-CLAUDIAN', 760, 300, 520, 360, tween(u, ne, ne + 0.4), { color: PURPLE, mono: true, size: 22 });
      void W;
    },
  },
  { // 16.96 "leaving Rome without a stable successor."
    start: 16.8, title: 'No Successor', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, su = S.at('successor.');
      k.goldSky(ctx, 0, 0, W, S.H, S.t); ctx.fillStyle = '#8a2a2a'; ctx.fillRect(0, 820, W, S.H - 820);
      ctx.save(); ctx.translate(W / 2, 820); throne(ctx, 1.4, 0.3 + 0.2 * Math.sin(S.t * 3), S.t); ctx.restore();
      v.label(ctx, 'NO HEIR', W / 2, 140, W / 2, 400, tween(u, su - 0.4, su), { color: RED, mono: true, size: 34 });
    },
  },
  { // 19.78 "Soon, powerful generals began fighting for control of the empire."
    start: 19.6, title: 'Generals and Their Armies', trans: 'zoom', source: 'Tacitus, Histories (bases roughly)',
    draw(ctx, u, S) {
      const { v } = S, ge = S.at('generals'), fi = S.at('fighting');
      const bases = [[TARRACO, 'SPAIN', EMPS[0].col], [COLOGNE, 'RHINE', EMPS[2].col], [JERUSALEM, 'JUDAEA', EMPS[3].col]];
      const pr = empMap(S, ctx, { routes: bases.map(([p, , col], i) => ({ from: p, to: ROME, k: tween(u, fi - 0.4 + i * 0.2, fi + 1.2 + i * 0.2), icon: 'arrow', color: col, lw: 9 })), cities: [{ at: ROME, name: 'Rome', k: 1, color: RED }] });
      bases.forEach(([p, n, col], i) => { const [x, y] = pr(p); const kk = tween(u, ge - 0.3 + i * 0.2, ge + i * 0.2); if (kk > 0) { legion(ctx, S, x + 20, y + 50, 4, 0.28); v.label(ctx, n + ' LEGIONS', x, y - 90, x, y, kk, { color: col, mono: true, size: 22 }); } });
    },
  },
  { // 24.16 "First came Galba, who became emperor but was quickly overthrown."
    start: 23.9, title: 'Galba', trans: 'push', source: 'Tacitus, Histories 1',
    draw(ctx, u, S) {
      const { k, v } = S, ga = S.at('Galba,'), ov = S.at('overthrown.');
      v.board(ctx, 'cream');
      portrait(ctx, S, 340, 500, EMPS[0].fig, 'Galba, aged about 71', 0, { laurel: true });
      v.label(ctx, EMPS[0].dates, 760, 300, 540, 360, tween(u, ga, ga + 0.4), { color: INK, mono: true, size: 22 });
      k.stamp(ctx, 'KILLED · 15 JAN 69', 700, 900, 60, tween(u, ov - 0.2, ov + 0.1), -0.1, RED);
    },
  },
  { // 28.60 "Then Otho took power, only to lose it to Vitellius"
    start: 28.4, title: 'Otho', trans: 'cut', source: 'Tacitus, Histories 1–2',
    draw(ctx, u, S) {
      const { k, v } = S, ot = S.at('Otho'), lo = S.at('lose');
      v.board(ctx, 'cream');
      portrait(ctx, S, 340, 500, EMPS[1].fig, 'Otho', 0, { laurel: true, rot: 0.03 });
      v.label(ctx, EMPS[1].dates, 760, 300, 540, 360, tween(u, ot, ot + 0.4), { color: LAPIS, mono: true, size: 22 });
      v.label(ctx, 'BACKED BY THE PRAETORIAN GUARD', 680, 980, 520, 760, tween(u, ot + 0.6, ot + 1.0), { color: INK, mono: true, size: 20 });
      k.stamp(ctx, 'LOST', 760, 620, 90, tween(u, lo - 0.1, lo + 0.2), -0.12, RED);
    },
  },
  { // 31.52 "Vitellius after another bloody civil war."
    start: 31.4, title: 'First Battle of Bedriacum', trans: 'zoom', source: 'Tacitus, Histories 2 (April 69)',
    draw(ctx, u, S) {
      const { v } = S, vi = S.at('Vitellius'), wa = S.at('war.');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [9.5, 46.5], span: 12, style: 'piri', t: S.t, compass: false, routes: [{ from: COLOGNE, to: BEDRIACUM, via: [[8, 47.3]], k: tween(u, 0, 1.6), icon: 'arrow', color: EMPS[2].col, lw: 10 }, { from: ROME, to: BEDRIACUM, k: tween(u, 0.3, 1.6), icon: 'arrow', color: EMPS[1].col, lw: 10 }] });
      const [x, y] = pr(BEDRIACUM);
      S.fx.impact(ctx, u, wa - 0.4, x, y, { r: 130, color: RED });
      v.label(ctx, 'VITELLIUS · RHINE LEGIONS', 320, 110, ...pr([7.5, 48.5]), tween(u, vi - 0.2, vi + 0.2), { color: EMPS[2].col, mono: true, size: 22 });
      v.label(ctx, 'BEDRIACUM · APRIL 69', S.W / 2, 1100, x, y, tween(u, wa - 0.4, wa), { color: RED, mono: true, size: 24 });
    },
  },
  { // 34.48 "But the final contender was Vespasian,"
    start: 34.3, title: 'Vespasian', trans: 'push', source: 'Suetonius, Vespasian',
    draw(ctx, u, S) {
      const { v } = S, ve = S.at('Vespasian,');
      v.board(ctx, 'slate');
      portrait(ctx, S, 340, 520, EMPS[3].fig, 'Vespasian', 0);
      v.label(ctx, 'COMMANDER OF THE WAR IN JUDAEA', 700, 900, 520, 700, tween(u, ve, ve + 0.4), { color: RED, mono: true, size: 20 });
    },
  },
  { // 37.04 "a powerful general with an army of his own."
    start: 37.0, title: 'An Army of His Own', trans: 'zoom', source: 'Tacitus, Histories 2 (1 July 69)',
    draw(ctx, u, S) {
      const { v } = S, ar = S.at('army');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [31, 33], span: 20, style: 'piri', t: S.t, compass: false, cities: [{ at: ALEXANDRIA, name: 'Alexandria', k: tween(u, 0.2, 0.6) }, { at: JERUSALEM, name: 'Judaea', k: tween(u, 0, 0.4), color: RED }] });
      [[JERUSALEM, 0], [ALEXANDRIA, 0.3], [[36.2, 36.2], 0.6]].forEach(([p, d]) => { const [x, y] = pr(p); if (u > ar - 0.6 + d) legion(ctx, S, x + 30, y + 70, 5, 0.3, -1); });
      v.label(ctx, 'PROCLAIMED EMPEROR · 1 JULY 69', S.W / 2, 1100, ...pr(ALEXANDRIA), tween(u, ar, ar + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 40.06 "His forces eventually defeated Vitellius,"
    start: 39.9, title: 'Second Battle of Bedriacum', trans: 'cut', source: 'Tacitus, Histories 3 (October 69)',
    draw(ctx, u, S) {
      const { k, W, v } = S, de = S.at('defeated'); S0 = S;
      v.board(ctx, 'kraft');
      ctx.save(); ctx.translate(W / 2 - 170, 470); coin(ctx, 170, 'VITELLIUS', { cross: tween(u, de - 0.2, de + 0.3) }); ctx.restore();
      ctx.save(); ctx.translate(W / 2 + 190, 470); const s = ease.outBack(tween(u, de, de + 0.5)); ctx.scale(s, s); coin(ctx, 170, 'VESPASIAN'); ctx.restore();
      v.label(ctx, 'BEDRIACUM · OCTOBER 69', W / 2, 820, W / 2, 680, tween(u, 0.3, 0.7), { color: INK, mono: true, size: 22 });
      v.headline(ctx, '*defeated*', W / 2, 1000, 80, { at: de - 0.2 });
      void k;
    },
  },
  { // 43.12 "and Vespasian became emperor."
    start: 42.4, title: 'Emperor Vespasian', trans: 'push', source: 'Tacitus, Histories 4 (December 69)',
    draw(ctx, u, S) {
      const { k, W, v } = S, em = S.at('emperor.');
      k.goldSky(ctx, 0, 0, W, S.H, S.t); ctx.fillStyle = '#8a2a2a'; ctx.fillRect(0, 860, W, S.H - 860);
      ctx.save(); ctx.translate(W / 2, 860); throne(ctx, 1.2, 1, S.t); ctx.restore();
      k.figure(ctx, W / 2, 800, { ...EMPS[3].fig, s: 1.5 });
      const lk = ease.outBack(tween(u, em - 0.4, em + 0.2)); if (lk > 0) { ctx.save(); ctx.translate(W / 2, 470 + (1 - lk) * -200); ctx.fillStyle = '#5f9a4a'; for (let i = 0; i < 12; i++) { const a = Math.PI + i * 0.26; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 56, Math.sin(a) * 24, 16, 7, a + 1.5, 0, TAU); ctx.fill(); } ctx.restore(); }
      v.label(ctx, 'RECOGNIZED BY THE SENATE · DEC 69', W / 2, 120, W / 2, 470, tween(u, em, em + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 45.34 "In just one year, Rome experienced political chaos,"
    start: 44.9, title: 'One Chaotic Year', trans: 'zoom', source: 'Tacitus, Histories (dates)',
    draw(ctx, u, S) {
      const { W, v } = S, ch = S.at('chaos,');
      v.board(ctx, 'grid');
      const X = m => 120 + m / 12 * 780;
      ctx.font = v.FONT.mono(20); ctx.fillStyle = INK; ctx.textAlign = 'center';
      'JFMAMJJASOND'.split('').forEach((l, m) => { ctx.fillText(l, X(m + 0.5), 860); });
      ctx.fillRect(X(0), 830, 780, 3);
      [[0, 0, 0.5], [1, 0.5, 3.5], [2, 3.5, 11.7], [3, 6, 12]].forEach(([i, a, b], j) => { const kk = ease.outCubic(tween(u, 0.2 + j * 0.3, 0.9 + j * 0.3)); if (kk <= 0) return; const y = 300 + j * 120; ctx.fillStyle = EMPS[i].col; ctx.fillRect(X(a), y, Math.max(8, (X(b) - X(a)) * kk), 80); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(X(a), y, Math.max(8, (X(b) - X(a)) * kk), 80); ctx.font = v.FONT.head(28); ctx.fillStyle = j === 0 ? INK : CREAM; ctx.textAlign = 'left'; ctx.fillText(EMPS[i].name, j === 0 ? X(b) + 14 : X(a) + 12, y + 50); });
      v.headline(ctx, 'political *chaos*', W / 2, 160, 76, { at: ch - 0.4 });
      v.label(ctx, 'AD 69', 120, 960, 120, 960, tween(u, 0.4, 0.8), { color: RED, mono: true, size: 24 });
    },
  },
  { // 49.16 "competing armies, and multiple changes in leadership."
    start: 48.9, title: 'Competing Armies', trans: 'cut', source: 'Tacitus, Histories',
    draw(ctx, u, S) {
      const { W, v } = S, ar = S.at('armies,'), le = S.at('leadership.'); S0 = S;
      const pr = empMap(S, ctx, { routes: [[TARRACO, 0], [COLOGNE, 2], [JERUSALEM, 3]].map(([p, i], j) => ({ from: p, to: ROME, k: tween(u, ar - 0.5 + j * 0.15, ar + 0.6 + j * 0.15), icon: 'arrow', color: EMPS[i].col, lw: 9 })) });
      const [x, y] = pr(ROME);
      EMPS.forEach((e, i) => { const kk = tween(u, le - 1.2 + i * 0.25, le - 0.9 + i * 0.25); if (kk <= 0) return; ctx.save(); ctx.translate(200 + i * 200, 160); ctx.scale(ease.outBack(kk), ease.outBack(kk)); coin(ctx, 70, e.name); ctx.restore(); });
      void W;
    },
  },
  { // 52.58 "But here's the surprising part..."
    start: 52.3, title: 'The Surprising Part', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, su = S.at('surprising');
      v.board(ctx, 'kraft');
      ctx.save(); ctx.font = '700 340px Garamond'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = tween(u, 0, 0.4); ctx.fillText('?', W / 2, 480 + Math.sin(S.t * 3) * 10); ctx.restore();
      v.headline(ctx, 'the *surprising* part', W / 2, 960, 80, { at: su - 0.4 });
    },
  },
  { // 55.16 "Vespasian's victory began a new dynasty"
    start: 54.9, title: 'The Flavian Dynasty', trans: 'push', source: 'Suetonius, Lives of the Caesars',
    draw(ctx, u, S) {
      const { W, v } = S, dy = S.at('dynasty'); S0 = S;
      v.board(ctx, 'cream');
      const nodes = [[W / 2, 300, 'VESPASIAN', '69–79'], [W / 2 - 220, 680, 'TITUS', '79–81'], [W / 2 + 220, 680, 'DOMITIAN', '81–96']];
      const lk = tween(u, dy - 0.2, dy + 0.6); ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const [x, y] of nodes.slice(1)) { ctx.beginPath(); ctx.moveTo(W / 2, 420); ctx.lineTo(lerp(W / 2, x, lk), lerp(420, y - 120, lk)); ctx.stroke(); }
      nodes.forEach(([x, y, n, d], i) => { const kk = i ? tween(u, dy + 0.3 + i * 0.2, dy + 0.7 + i * 0.2) : tween(u, 0, 0.4); if (kk <= 0) return; ctx.save(); ctx.translate(x, y); const s = ease.outBack(kk); ctx.scale(s, s); coin(ctx, 110, n); ctx.restore(); v.label(ctx, d, x, y + 160, x, y + 110, kk, { color: INK, mono: true, size: 22 }); });
      v.headline(ctx, 'a new *dynasty*', W / 2, 1060, 76, { at: dy - 0.3 });
    },
  },
  { // 57.36 "that would rule Rome for decades."
    start: 57.4, title: 'The Colosseum', trans: 'zoom', source: 'Encyclopaedia Britannica ("Colosseum")',
    draw(ctx, u, S) {
      const { k, W, v } = S, de = S.at('decades.');
      k.goldSky(ctx, 0, 0, W, S.H, S.t); ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, 900, W, S.H - 900);
      colosseum(ctx, W / 2, 900, 860, tween(u, 0, 2.2, ease.inOut));
      v.label(ctx, 'FLAVIAN DYNASTY · AD 69–96', W / 2, 120, W / 2, 330, tween(u, de - 0.6, de - 0.2), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'THEY BUILT THE COLOSSEUM (OPENED AD 80)', W / 2, 1080, W / 2, 920, tween(u, 1.4, 1.8), { color: INK, mono: true, size: 20 });
    },
  },
  { // 60.18 "Every legend has a beginning."
    start: 60.05, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S; S0 = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [
        c => { c.fillStyle = '#2a2a30'; c.fillRect(-100, -105, 200, 210); coin(c, 85, 'GALBA'); },
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.178); k.goldSky(c, 0, 0, 1000, 1180, S.t); c.translate(500, 900); throne(c, 1.3, 1, S.t); c.restore(); },
        c => { S.k.goldSky(c, -100, -105, 200, 210, S.t); colosseum(c, 0, 80, 190, 1); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 230 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'gong', gain: 0.35 }, { t: 2.1, type: 'pop', gain: 0.3 }, { t: 2.25, type: 'pop', gain: 0.3, pitch: 1.2 },
  { t: 2.45, type: 'swish', gain: 0.3 }, { t: 2.6, type: 'coins', gain: 0.35 }, { t: 2.85, type: 'coins', gain: 0.35, pitch: 1.2 }, { t: 3.1, type: 'coins', gain: 0.35, pitch: 1.4 }, { t: 3.35, type: 'coins', gain: 0.35, pitch: 1.6 },
  { t: 5.75, type: 'zoom', gain: 0.3 }, { t: 7.9, type: 'counter', gain: 0.4 },
  { t: 9.65, type: 'swish', gain: 0.3 }, { t: 9.8, type: 'coins', gain: 0.4 },
  { t: 12.95, type: 'paper', gain: 0.4 }, { t: 14.6, type: 'stamp', gain: 0.55 },
  { t: 16.85, type: 'wind', gain: 0.35 }, { t: 18.3, type: 'marker', gain: 0.4 },
  { t: 19.65, type: 'zoom', gain: 0.3 }, { t: 20.6, type: 'footsteps', gain: 0.45 }, { t: 21.6, type: 'sword', gain: 0.35 },
  { t: 23.95, type: 'paper', gain: 0.4 }, { t: 24.8, type: 'pin', gain: 0.3 }, { t: 27.1, type: 'stamp', gain: 0.6 },
  { t: 28.45, type: 'paper', gain: 0.4 }, { t: 28.8, type: 'pin', gain: 0.3 }, { t: 30.8, type: 'stamp', gain: 0.55 },
  { t: 31.45, type: 'zoom', gain: 0.3 }, { t: 32.2, type: 'footsteps', gain: 0.4 }, { t: 33.0, type: 'sword', gain: 0.5 }, { t: 33.1, type: 'boom', gain: 0.4 },
  { t: 34.35, type: 'paper', gain: 0.4 }, { t: 35.9, type: 'pin', gain: 0.3 },
  { t: 37.05, type: 'zoom', gain: 0.3 }, { t: 38.0, type: 'footsteps', gain: 0.4 }, { t: 38.5, type: 'gong', gain: 0.35 },
  { t: 39.95, type: 'slam', gain: 0.35 }, { t: 41.3, type: 'marker', gain: 0.5 }, { t: 41.9, type: 'coins', gain: 0.4 },
  { t: 42.45, type: 'swish', gain: 0.3 }, { t: 43.8, type: 'chime', gain: 0.4 }, { t: 44.2, type: 'applause', gain: 0.25 },
  { t: 44.95, type: 'zoom', gain: 0.3 }, { t: 45.2, type: 'slide', gain: 0.3 }, { t: 45.5, type: 'slide', gain: 0.3, pitch: 1.2 }, { t: 45.8, type: 'slide', gain: 0.3, pitch: 1.4 }, { t: 46.1, type: 'slide', gain: 0.3, pitch: 1.6 },
  { t: 48.95, type: 'swish', gain: 0.3 }, { t: 49.2, type: 'footsteps', gain: 0.4 }, { t: 50.3, type: 'coins', gain: 0.35 }, { t: 50.55, type: 'coins', gain: 0.35, pitch: 1.2 }, { t: 50.8, type: 'coins', gain: 0.35, pitch: 1.4 },
  { t: 52.35, type: 'swish', gain: 0.35 }, { t: 53.0, type: 'reverse', gain: 0.3 },
  { t: 54.95, type: 'paper', gain: 0.35 }, { t: 56.8, type: 'coins', gain: 0.4 }, { t: 57.1, type: 'coins', gain: 0.4, pitch: 1.2 },
  { t: 57.45, type: 'zoom', gain: 0.3 }, { t: 57.8, type: 'clank', gain: 0.35 }, { t: 58.4, type: 'clank', gain: 0.35, pitch: 1.2 }, { t: 59.0, type: 'crowd', gain: 0.3 },
  { t: 60.2, type: 'strum', gain: 0.45 }, { t: 61.0, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 88, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 5.7, mood: 'intro' }, { from: 5.7, to: 19.6, mood: 'groove' }, { from: 19.6, to: 44.9, mood: 'drive' },
    { from: 44.9, to: 52.3, mood: 'tense' }, { from: 52.3, to: 60.05, mood: 'triumph' }, { from: 60.05, to: 64.4, mood: 'end' },
  ],
};
