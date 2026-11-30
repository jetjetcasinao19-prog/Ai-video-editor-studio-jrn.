// "The Matrioshka Brain: A Computer the Size of a Star" — OTTOMAN VOX:
// Robert Bradbury's hypothetical megastructure — nested shells around a star
// that turn its energy into computation — compared with a Dyson sphere; what
// it might do; how far beyond us it is; a dream for a Type II civilization.
// Ottoman illumination on a Vox research board: a painted nesting doll that
// opens on a star, nested shells in cross-section glowing hot to cold, a
// brain of gold circuits, a world in a glass sphere, the Kardashev gauge.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Matrioshka brain: concept by Robert J. Bradbury, a futurist (his paper
//   dates from about 1997–1999; the script says 1999); named after Russian
//   nesting dolls ("matryoshka").
// - Nested shells around a star: inner shells run hot, each passes its waste
//   heat outward to cooler shells, all of it used for computing.
// - A Dyson sphere (Freeman Dyson, 1960) mainly collects a star's energy.
// - Today's fastest supercomputers run at about 1–2 exaflops (10^18 ops/s).
// - It is hypothetical; often linked to a Type II civilization.
// Sources: R. J. Bradbury, "Matrioshka Brains" (c. 1997–99); Dyson (1960), Science;
// TOP500 list (2024–25).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Matrioshka Brain: A Computer the Size of a Star',
  slug: 'matrioshka-brain-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 69.0,
  voice: 'voice.mp3',
  seed: 1999,
  captionChars: 18,
  hook: { text: 'A computer the size of a *STAR*', label: 'THE MATRIOSHKA BRAIN', until: 6.0, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 66.6 },
  freezes: [{ t: 63.7, dur: 0.7, label: 'UNKNOWN.', y: 0.24 }],
};

// ---------- the cast ----------
const BRADBURY = { robe: '#4a4f5a', inner: '#f4f1e8', sash: '#2a2e36', hat: 'cap', hatColor: '#5a4a3a', beard: 'short', beardColor: '#6a5a48', glasses: true };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', CREAM = '#fbf7ec', INK = '#1d1a17';
const TYPES = [['0', 'TODAY', '#8a8478'], ['I', 'PLANET', '#2f78bd'], ['II', 'STAR', '#c9a227'], ['III', 'GALAXY', '#6b2a5e']];
const SHELL = ['#f2a33a', '#e07a2e', '#c4371f', '#8e2414', '#5a2a6a', '#2f3f8a'];

// ---------- props (shared with earlier shorts) ----------
// ---------- props drawn for this story ----------
// A gilded medallion for one Type. Centre (0,0), radius r.
function medallion(c, k, r, i, ghost = false) {
  const P = k.P, [num, , col] = TYPES[i];
  c.save(); if (ghost) { c.globalAlpha *= 0.35; c.setLineDash([10, 8]); }
  for (let j = 0; j < 16; j++) { const a = j / 16 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.lineTo(Math.cos(a + 0.2) * r * 1.12, Math.sin(a + 0.2) * r * 1.12); c.lineTo(Math.cos(a + 0.39) * r * 0.9, Math.sin(a + 0.39) * r * 0.9); c.closePath(); c.fillStyle = j % 2 ? P.gold : P.goldLight; c.fill(); }
  k.circle(c, 0, 0, r, col, P.goldDeep, 4); c.setLineDash([]);
  c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); c.strokeStyle = P.goldLight; c.lineWidth = 3; c.stroke();
  c.font = `400 ${Math.round(r * (num.length > 2 ? 0.7 : 0.9))}px ArchivoBlack`; c.fillStyle = CREAM; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 0, 4);
  c.restore();
}
// The Sagan scale gauge from 0 to III with a needle. Centre bottom (0,0).
function gauge(c, k, r, val) {
  const P = k.P;
  c.beginPath(); c.arc(0, 0, r, Math.PI, TAU); c.closePath(); k.fillStroke(c, '#f8f4ea', P.ink, 4);
  for (let i = 0; i <= 3; i++) { const a = Math.PI + i / 3 * Math.PI; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); c.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); k.stroke(c, P.ink, 6);
    c.font = '400 40px ArchivoBlack'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['0', 'I', 'II', 'III'][i], Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65); }
  for (let i = 0; i < 30; i++) { const a = Math.PI + i / 30 * Math.PI; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); c.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); k.stroke(c, P.ink, 2); }
  const a = Math.PI + clamp(val / 3) * Math.PI; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); k.stroke(c, RED, 10);
  k.circle(c, 0, 0, 22, P.gold, P.goldDeep, 3);
}
// A Dyson sphere drawn as an Ottoman lattice around the sun. b = panels built (0..1).
function dyson(c, k, r, b = 1, t = 0) {
  const P = k.P;
  k.sun(c, 0, 0, r * 0.55, t, false);
  const rows = 7, cols = 14, total = rows * cols, built = Math.round(total * b);
  for (let i = 0; i < built; i++) {
    const row = i % rows, col = Math.floor(i / rows) % cols;
    const lat0 = -Math.PI / 2 + row / rows * Math.PI, lat1 = lat0 + Math.PI / rows, lon0 = col / cols * TAU + t * 0.15, lon1 = lon0 + TAU / cols;
    const pts = [[lat0, lon0], [lat0, lon1], [lat1, lon1], [lat1, lon0]].map(([la, lo]) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]);
    if (pts.reduce((s, p) => s + p[2], 0) < 0) continue;
    c.beginPath(); pts.forEach(([x, y], j) => (j ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath();
    c.fillStyle = (row + col) % 2 ? 'rgba(201,162,39,0.55)' : 'rgba(143,108,20,0.6)'; c.fill(); c.strokeStyle = P.goldLight; c.lineWidth = 2; c.stroke();
  }
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = 'rgba(236,213,122,0.6)'; c.lineWidth = 3; c.stroke();
}
function starfield(ctx, S, n = 60) { for (let i = 0; i < n; i++) { const x = (i * 197) % 920 + 10, y = (i * 131) % 1040 + 10; S.k.star(ctx, x, y, 4 + (i % 4) * 2, 0.5 + 0.4 * Math.sin(S.t * 3 + i)); } }

// ---------- props drawn for this story ----------
// The Matrioshka brain in cross-section: the star, then nested shells from
// hot (inside) to cold (outside), each covered in circuitry. n = shells built,
// flow = energy pulses moving outward.
function shells(c, k, r, n = 6, t = 0, o = {}) {
  const P = k.P, gap = r / 7.2;
  for (let i = Math.min(SHELL.length, Math.ceil(n)) - 1; i >= 0; i--) {
    const a = clamp(n - i), rr = r * 0.32 + (i + 1) * gap; if (a <= 0) continue;
    c.save(); c.globalAlpha *= a;
    c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.arc(0, 0, rr - gap * 0.55, 0, TAU, true); c.fillStyle = SHELL[i]; c.fill('evenodd');
    c.strokeStyle = P.goldLight; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, rr - gap * 0.55, 0, TAU); c.stroke();
    if (o.circuits !== false) { for (let j = 0; j < 24 + i * 6; j++) { const ang = j / (24 + i * 6) * TAU + i * 0.3, on = Math.sin(t * 6 + j * 1.7 + i) > 0.3; c.fillStyle = on ? '#fff3c4' : 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(Math.cos(ang) * (rr - gap * 0.27), Math.sin(ang) * (rr - gap * 0.27), 3, 0, TAU); c.fill(); } }
    c.restore();
  }
  if (o.flow) { for (let j = 0; j < 10; j++) { const f = ((t * 0.35 + j / 10) % 1), d = r * 0.3 + f * r * 0.85, ang = j * 2.1; c.fillStyle = `rgba(255,230,140,${0.9 * (1 - f)})`; c.beginPath(); c.arc(Math.cos(ang) * d, Math.sin(ang) * d, 7, 0, TAU); c.fill(); } }
  k.sun(c, 0, 0, r * 0.22, t, false);
}
// A painted nesting doll (matryoshka) in Ottoman colours. Base centre (0,0),
// ~ 400·s tall. open 0..1 lifts the top half off.
function doll(c, k, s = 1, open = 0, col = RED) {
  const P = k.P; c.save(); c.scale(s, s);
  const body = (top) => { c.beginPath(); if (top) { c.moveTo(-120, -190); c.quadraticCurveTo(-130, -330, 0, -400); c.quadraticCurveTo(130, -330, 120, -190); c.closePath(); } else { c.moveTo(-120, -190); c.quadraticCurveTo(-170, -90, -110, 0); c.lineTo(110, 0); c.quadraticCurveTo(170, -90, 120, -190); c.closePath(); } };
  body(false); k.fillStroke(c, col, P.ink, 3);
  c.save(); body(false); c.clip(); c.fillStyle = k.pattern(c, 'flowers', 'rgba(0,0,0,0)', 'rgba(255,240,200,0.5)', 40); c.fillRect(-170, -200, 340, 200); c.restore();
  k.tulip(c, 0, -30, 1.1, P.goldLight);
  c.save(); c.translate(open * 60, -open * 200); c.rotate(open * 0.35);
  body(true); k.fillStroke(c, col, P.ink, 3);
  c.beginPath(); c.ellipse(0, -270, 70, 80, 0, 0, TAU); k.fillStroke(c, '#f1d9b8', P.ink, 2.5);
  c.fillStyle = P.ink; c.beginPath(); c.arc(-22, -280, 5, 0, TAU); c.arc(22, -280, 5, 0, TAU); c.fill();
  k.circle(c, -36, -252, 10, '#e9a0a0', null); k.circle(c, 36, -252, 10, '#e9a0a0', null);
  c.beginPath(); c.arc(0, -250, 14, 0.2, Math.PI - 0.2); k.stroke(c, P.vermDark, 2.5);
  c.beginPath(); c.moveTo(-70, -300); c.quadraticCurveTo(0, -380, 70, -300); k.stroke(c, P.goldDark, 4);
  c.restore(); c.restore();
}
// A brain drawn in gold circuitry. Centre (0,0), width ~2r.
function circuitBrain(c, r, t = 0) {
  c.save();
  c.beginPath(); c.ellipse(-r * 0.45, 0, r * 0.55, r * 0.7, 0, 0, TAU); c.ellipse(r * 0.45, 0, r * 0.55, r * 0.7, 0, 0, TAU);
  c.fillStyle = 'rgba(32,64,143,0.6)'; c.fill(); c.lineWidth = 4; c.strokeStyle = GOLD; c.stroke();
  c.beginPath(); c.moveTo(0, -r * 0.6); c.lineTo(0, r * 0.6); c.stroke();
  for (let i = 0; i < 26; i++) { const sx = (i % 2 ? 1 : -1) * (0.1 + ((i * 37) % 40) / 100) * r, sy = (((i * 53) % 120) - 60) / 100 * r; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (i % 2 ? 1 : -1) * r * 0.18, sy); c.lineTo(sx + (i % 2 ? 1 : -1) * r * 0.18, sy + r * 0.12); c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke(); const on = Math.sin(t * 7 + i) > 0.2; c.fillStyle = on ? '#fff3c4' : GOLD_D; c.beginPath(); c.arc(sx + (i % 2 ? 1 : -1) * r * 0.18, sy + r * 0.12, 5, 0, TAU); c.fill(); }
  c.restore();
}
// A little Ottoman world inside a glass sphere (a simulation). Centre (0,0).
function simWorld(c, k, r, t = 0) {
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  k.goldSky(c, -r, -r, 2 * r, 2 * r, t);
  c.restore();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.translate(-r, 0);
  c.fillStyle = '#9cb87a'; c.fillRect(0, r * 0.25, 2 * r, r);
  k.dome(c, r * 0.7, r * 0.3, r * 0.22, k.P.lapisLight); k.cypress(c, r * 1.25, r * 0.32, r * 0.5, t, 2); k.cypress(c, r * 0.35, r * 0.32, r * 0.4, t, 4);
  c.restore();
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * r / 6, -r); c.lineTo(i * r / 6, r); c.stroke(); c.beginPath(); c.moveTo(-r, i * r / 6); c.lineTo(r, i * r / 6); c.stroke(); } c.restore();
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = 6; c.strokeStyle = 'rgba(190,220,240,0.9)'; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.82, Math.PI * 1.1, Math.PI * 1.4); c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
}
// A rack of today's supercomputer cabinets with blinking lights. Base (0,0).
function rack(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 0; i < 4; i++) { const x = -220 + i * 112; k.rect(c, x, -380, 100, 380, '#2a2e36', P.ink, 3); for (let j = 0; j < 22; j++) { const on = Math.sin(t * 9 + i * 3 + j * 1.3) > 0; c.fillStyle = on ? (j % 3 ? '#7fe0d0' : '#ffd43b') : '#3a3f4a'; c.fillRect(x + 14 + (j % 3) * 26, -360 + Math.floor(j / 3) * 46, 14, 8); } }
  c.restore();
}

export const scenes = [
  { // 0.02 "What if an advanced civilization could use the energy of an entire star"
    start: 0, title: 'The Matrioshka Brain',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('star');
      v.board(ctx, 'space');
      starfield(ctx, S, 50);
      const p = ease.outBack(tween(u, -0.1, 0.35));
      ctx.save(); ctx.translate(W / 2, 380); ctx.scale(p, p); shells(ctx, k, 330, lerp(0, 6, tween(u, 0.1, 2.3, ease.linear)), S.t, { flow: true }); ctx.restore();
      v.label(ctx, 'AN ENTIRE STAR', 760, 70, 520, 330, tween(u, st - 0.2, st + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 3.98 "to power one enormous computer?"
    start: 2.45, title: 'One Computer', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('computer');
      v.board(ctx, 'space');
      k.sun(ctx, 170, 230, 110, S.t, false);
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.setLineDash([18, 10]); ctx.lineDashOffset = -S.t * 60; ctx.beginPath(); ctx.moveTo(250, 300); ctx.quadraticCurveTo(470, 300, lerp(250, 560, tween(u, 0.1, 1.2)), lerp(300, 470, tween(u, 0.1, 1.2))); ctx.stroke(); ctx.restore();
      v.cutout(ctx, 640, 640, { w: 520, h: 420, at: co - 1.0, enter: 'up', border: 11 }, c => { c.translate(-20, 40); k.ibm1401(c, 0, 0, 0.85, S.t); });
      v.headline(ctx, 'one *enormous* computer', W / 2, 140, 60, { at: co - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 7.06 "It sounds impossible, but there's a theoretical concept"
    start: 6.95, title: 'A Theory', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, im = S.at('impossible'), th = S.at('theoretical');
      v.board(ctx, 'grid');
      k.stamp(ctx, 'IMPOSSIBLE?', W / 2, 330, 100, tween(u, im - 0.15, im + 0.15), -0.08, RED);
      v.headline(ctx, 'a *theoretical* concept', W / 2, 640, 66, { at: th - 0.3 });
      v.cutout(ctx, W / 2, 1040, { w: 420, h: 400, ox: 210, oy: 385, at: 0.3, enter: 'up', border: 10 }, c => doll(c, k, 0.9, 0, RED));
    },
  },
  { // 10.54 "called the Matrioshka Brain."
    start: 10.4, title: 'Nesting Dolls', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, ma = S.at('Matrioshka');
      v.board(ctx, 'cream');
      [[170, 0.8, '#2f6fb3'], [470, 1.15, RED], [770, 0.65, '#3d8458']].forEach(([x, s, col], i) => v.cutout(ctx, x, 990, { w: 380 * s + 160, h: 680 * s + 40, ox: 190 * s + 80, oy: 660 * s + 20, at: 0.05 + i * 0.1, enter: 'drop', border: 9 }, c => doll(c, k, s, i === 1 ? ease.outBack(tween(u, ma, ma + 0.7)) : 0, col)));
      v.headline(ctx, 'MATRIOSHKA', W / 2, 160, 96, { at: ma - 0.2, font: v.FONT.block });
      v.headline(ctx, 'like Russian nesting dolls', W / 2, 260, 44, { at: ma + 0.4, font: v.FONT.hand, color: RED });
    },
  },
  { // 12.46 "Proposed by futurist Robert Bradbury in 1999,"
    start: 12.3, title: 'Robert Bradbury', trans: 'push', source: 'R. J. Bradbury, “Matrioshka Brains”',
    draw(ctx, u, S) {
      const { k, W, v } = S, br = S.at('Bradbury'), yr = S.at('1999');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2 - 40, 450, 560, 700, { rot: -0.03, at: 0, enter: 'drop', caption: 'Robert J. Bradbury, futurist', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 240, { ...BRADBURY, s: 3.0, mood: 'happy', look: 0.2 }); });
      v.pin(ctx, W / 2 - 40, 110, RED, 16);
      k.stamp(ctx, '1999', 760, 880, 100, tween(u, yr - 0.1, yr + 0.2), -0.1, RED);
      void br;
    },
  },
  { // 16.48 "it describes a hypothetical megastructure built around a star."
    start: 16.35, title: 'A Megastructure', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, me = S.at('megastructure'), ar = S.at('around');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 450); shells(ctx, k, 380, lerp(0, 6, tween(u, me - 0.6, ar + 0.6, ease.linear)), S.t); ctx.restore();
      v.headline(ctx, 'a *megastructure*', W / 2, 960, 74, { at: me - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 20.78 "Unlike a Dyson Sphere, designed primarily to collect stellar energy,"
    start: 20.65, title: 'Not a Dyson Sphere', trans: 'push', source: 'Freeman Dyson, Science, 1960',
    draw(ctx, u, S) {
      const { k, W, v } = S, dy = S.at('Dyson'), co = S.at('collect');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 430); dyson(ctx, k, 300, 1, S.t); ctx.restore();
      v.label(ctx, 'DYSON SPHERE', 760, 90, 620, 260, tween(u, dy, dy + 0.4), { color: RED, mono: true, size: 26 });
      void co;
    },
  },
  { // 23.72 "collect stellar energy,"
    start: 23.2, title: 'It Collects Energy', trans: 'zoom', source: 'Freeman Dyson, Science, 1960',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('collect');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 430); ctx.scale(1.25, 1.25); dyson(ctx, k, 300, 1, S.t); ctx.restore();
      for (let j = 0; j < 12; j++) { const f = ((u * 0.7 + j / 12) % 1), a = j / 12 * TAU, d = lerp(140, 380, f); ctx.fillStyle = `rgba(255,230,140,${0.9 * (1 - f)})`; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * d, 430 + Math.sin(a) * d, 8, 0, TAU); ctx.fill(); }
      v.headline(ctx, 'it *collects* energy', W / 2, 940, 66, { at: co - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 25.58 "a Matrioshka Brain would use multiple layers to capture energy"
    start: 25.4, title: 'Layer by Layer', trans: 'cut', source: 'R. J. Bradbury',
    draw(ctx, u, S) {
      const { k, W, v } = S, la = S.at('layers');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 440); shells(ctx, k, 420, 6, S.t, { flow: true, circuits: false }); ctx.restore();
      v.label(ctx, 'HOT INSIDE', 160, 150, W / 2 - 60, 420, tween(u, la, la + 0.4), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'COLD OUTSIDE', 780, 840, W / 2 + 330, 640, tween(u, la + 0.4, la + 0.8), { color: LAPIS, mono: true, size: 24 });
      v.headline(ctx, '*multiple* layers', W / 2, 980, 66, { at: la - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 29.74 "and power massive computational systems."
    start: 28.3, title: 'All Computing', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, cm = S.at('computational');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 440); ctx.scale(lerp(1, 1.5, ease.inOut(tween(u, 0, 3.4))), lerp(1, 1.5, ease.inOut(tween(u, 0, 3.4)))); shells(ctx, k, 420, 6, S.t * 1.5, { flow: true }); ctx.restore();
      v.headline(ctx, '*computing* power', W / 2, 960, 74, { at: cm - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 32.90 "Imagine a machine capable of processing"
    start: 31.75, title: 'Imagine', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, im = S.at('Imagine');
      v.board(ctx, 'lapis');
      ctx.save(); ctx.font = v.FONT.mono(30); ctx.textAlign = 'left'; for (let r = 0; r < 26; r++) { const y = ((r * 44 + u * 220) % 1144) - 40; ctx.fillStyle = `rgba(236,213,122,${0.25 + (r % 3) * 0.15})`; let line = ''; for (let j = 0; j < 32; j++) line += ((r * 7 + j * 13 + Math.floor(S.t * 12)) % 2); ctx.fillText(line, 40, y); } ctx.restore();
      v.headline(ctx, '*imagine*', W / 2, 470, 120, { at: im - 0.2, font: v.FONT.block, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 35.36 "unimaginable amounts of information."
    start: 34.6, title: 'Unimaginable', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, un = S.at('unimaginable');
      v.board(ctx, 'grid');
      const digits = Math.round(lerp(3, 42, ease.inCubic(tween(u, un - 0.3, un + 2.4))));
      ctx.save(); ctx.font = v.FONT.block(56); ctx.textAlign = 'center'; ctx.fillStyle = INK; let s = '1' + '0'.repeat(digits); const lines = s.match(/.{1,16}/g); lines.forEach((l, i) => ctx.fillText(l, W / 2, 300 + i * 70)); ctx.restore();
      v.headline(ctx, 'calculations every second?', W / 2, 820, 44, { at: un + 0.4, font: v.FONT.hand, color: RED });
      v.headline(ctx, '*unimaginable*', W / 2, 960, 72, { at: un - 0.2 });
    },
  },
  { // 37.84 "It could potentially simulate complex environments,"
    start: 37.7, title: 'Simulated Worlds', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, si = S.at('simulate');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      const p = ease.outBack(tween(u, 0.05, 0.5));
      ctx.save(); ctx.translate(W / 2, 450); ctx.scale(p, p); simWorld(ctx, k, 330, S.t); ctx.restore();
      v.label(ctx, 'SIMULATED', 760, 90, 640, 250, tween(u, si, si + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 40.98 "run advanced artificial intelligence,"
    start: 40.85, title: 'Artificial Intelligence', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ai = S.at('artificial');
      v.board(ctx, 'lapis');
      ctx.save(); ctx.translate(W / 2, 450); const p = ease.outBack(tween(u, 0, 0.5)); ctx.scale(p, p); circuitBrain(ctx, 330, S.t); ctx.restore();
      v.headline(ctx, 'artificial *intelligence*', W / 2, 960, 66, { at: ai - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 43.66 "and perform calculations"
    start: 43.55, title: 'Today’s Best', trans: 'push', source: 'TOP500 list',
    draw(ctx, u, S) {
      const { k, W, v } = S, ca = S.at('calculations');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 760, { w: 560, h: 480, ox: 280, oy: 440, at: 0, enter: 'up', border: 11 }, c => rack(c, k, 1.05, S.t));
      v.label(ctx, 'FASTEST TODAY ≈ 1–2 EXAFLOPS', 470, 130, 470, 330, tween(u, ca - 0.1, ca + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 45.08 "far beyond anything humanity can achieve today."
    start: 45.95, title: 'Far Beyond', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, to = S.at('today');
      v.board(ctx, 'grid');
      v.bars(ctx, 150, 220, 640, 620, [1, 1000000], ['TODAY', 'MATRIOSHKA BRAIN?'], tween(u, 0.1, 1.3), { focus: 1, colors: ['#8a8478', RED], valueText: (n, i) => (i ? 'FAR BEYOND' : 'us') });
      v.arrow(ctx, 330, 600, 300, 800, tween(u, 1.4, 1.9), RED, 8, 0.3);
      void to;
    },
  },
  { // 48.88 "But here's the fascinating part..."
    start: 48.75, title: 'The Fascinating Part', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, fa = S.at('fascinating');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 560, 360);
      v.cutout(ctx, W / 2, 960, { w: 560, h: 760, ox: 280, oy: 740, at: 0, enter: 'drop', border: 11 }, c => doll(c, k, 1.0, ease.outBack(tween(u, fa - 0.3, fa + 0.6)), RED));
      ctx.save(); ctx.translate(W / 2, 640); ctx.scale(tween(u, fa, fa + 0.8), tween(u, fa, fa + 0.8)); shells(ctx, k, 120, 6, S.t); ctx.restore();
      v.headline(ctx, 'the *fascinating* part', W / 2, 140, 66, { at: fa - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 51.20 "Building such a structure would require technology"
    start: 51.05, title: 'Far Beyond Us', trans: 'push', source: 'Sagan (1973) formula',
    draw(ctx, u, S) {
      const { k, W, v } = S, te = S.at('technology');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 560, { w: 700, h: 420, ox: 350, oy: 360, at: 0, enter: 'drop', border: 10 }, c => gauge(c, k, 310, lerp(0.72, 2, ease.inOut(tween(u, te, te + 1.4))) * 0 + 0.72));
      v.circle(ctx, W / 2 + 140, 340, 90, 90, tween(u, te, te + 0.5), RED, 9);
      v.label(ctx, 'NEEDED: TYPE II', 760, 130, W / 2 + 160, 300, tween(u, te + 0.2, te + 0.6), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'US ≈ 0.7', 180, 140, W / 2 - 180, 400, tween(u, 0.2, 0.6), { color: LAPIS, mono: true, size: 24 });
    },
  },
  { // 53.72 "far beyond our current capabilities."
    start: 53.55, title: 'Not Yet', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ca = S.at('capabilities');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 560, h: 560, at: 0, enter: 'drop', border: 11 }, c => { c.fillStyle = '#0b1330'; c.fillRect(-280, -280, 560, 560); shells(c, k, 250, 6, S.t); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeRect(-260, -260, 520, 520); });
      k.stamp(ctx, 'BEYOND US', W / 2, 900, 100, tween(u, ca - 0.1, ca + 0.2), -0.07, RED);
    },
  },
  { // 56.92 "Some imagine it as a possibility for a future Type Two civilization."
    start: 56.8, title: 'Type II?', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, ty = S.at('Type');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); shells(ctx, k, 300, 6, S.t, { flow: true }); ctx.restore();
      const p = ease.outBack(tween(u, ty - 0.3, ty + 0.1));
      if (p > 0) { ctx.save(); ctx.translate(780, 210); ctx.scale(p, p); medallion(ctx, k, 90, 2); ctx.restore(); }
      v.headline(ctx, 'some *imagine* it', W / 2, 960, 74, { at: 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 59.36 "a future Type Two civilization."
    start: 59.2, title: 'A Type II Dream', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ty = S.at('Type');
      v.board(ctx, 'cream');
      const p = ease.outBack(tween(u, ty - 0.4, ty));
      if (p > 0) { ctx.save(); ctx.translate(W / 2, 430); ctx.scale(p, p); medallion(ctx, k, 200, 2); ctx.restore(); }
      v.headline(ctx, 'a future *Type II*', W / 2, 820, 80, { at: ty - 0.3 });
      v.headline(ctx, 'civilization', W / 2, 930, 54, { at: ty + 0.4, font: v.FONT.hand, color: RED });
    },
  },
  { // 61.68 "But whether it will ever exist remains unknown."
    start: 61.55, title: 'Unknown', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, un = S.at('unknown');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 480, 340);
      v.cutout(ctx, W / 2, 900, { w: 420, h: 480, ox: 210, oy: 460, at: 0, enter: 'up', border: 11 }, c => doll(c, k, 1.0, 0, RED));
      v.headline(ctx, 'will it ever *exist*?', W / 2, 150, 70, { at: un - 1.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 64.68 "Every legend has a beginning."
    start: 64.5, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.translate(0, 95); doll(c, k, 0.42, 0, RED); }, c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); shells(c, k, 90, 6, S.t); }, c => circuitBrain(c, 80, S.t)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'gong', gain: 0.35 }, { t: 0.2, type: 'riser', gain: 0.25 }, { t: 3.4, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 3.0, type: 'sizzle', gain: 0.25 }, { t: 4.8, type: 'clank', gain: 0.35 }, { t: 5.4, type: 'clack', gain: 0.3 },
  { t: 7.1, type: 'stamp', gain: 0.5 }, { t: 9.3, type: 'pop', gain: 0.35 },
  { t: 10.45, type: 'pop', gain: 0.3 }, { t: 10.55, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 10.65, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 10.8, type: 'paper', gain: 0.4 },
  { t: 12.35, type: 'shutter', gain: 0.35 }, { t: 15.0, type: 'stamp', gain: 0.5 },
  { t: 16.4, type: 'zoom', gain: 0.3 }, { t: 17.6, type: 'clank', gain: 0.3 }, { t: 18.4, type: 'clank', gain: 0.3, pitch: 1.2 }, { t: 19.2, type: 'clank', gain: 0.3, pitch: 1.4 },
  { t: 20.7, type: 'swish', gain: 0.3 }, { t: 21.5, type: 'marker', gain: 0.4 },
  { t: 25.45, type: 'sizzle', gain: 0.3 }, { t: 27.8, type: 'marker', gain: 0.35 }, { t: 28.3, type: 'marker', gain: 0.35, pitch: 1.2 },
  { t: 28.35, type: 'zoom', gain: 0.3 }, { t: 30.0, type: 'glitch', gain: 0.25 },
  { t: 31.8, type: 'swish', gain: 0.3 }, { t: 32.8, type: 'hit', gain: 0.4 },
  { t: 34.65, type: 'counter', gain: 0.45 }, { t: 36.9, type: 'ding', gain: 0.3 },
  { t: 37.75, type: 'zoom', gain: 0.3 }, { t: 38.6, type: 'sparkle', gain: 0.35 },
  { t: 40.9, type: 'glitch', gain: 0.3 }, { t: 41.9, type: 'chime', gain: 0.3 },
  { t: 43.6, type: 'clack', gain: 0.3 }, { t: 44.2, type: 'marker', gain: 0.4 },
  { t: 46.0, type: 'clack', gain: 0.3 }, { t: 47.3, type: 'thud', gain: 0.4 },
  { t: 48.8, type: 'reverse', gain: 0.3 }, { t: 49.4, type: 'pop', gain: 0.4 },
  { t: 51.1, type: 'clank', gain: 0.3 }, { t: 53.0, type: 'marker', gain: 0.4 },
  { t: 53.6, type: 'slam', gain: 0.4 }, { t: 55.35, type: 'stamp', gain: 0.55 },
  { t: 56.85, type: 'zoom', gain: 0.3 }, { t: 59.5, type: 'gong', gain: 0.35 },
  { t: 61.6, type: 'swish', gain: 0.3 }, { t: 63.4, type: 'stamp', gain: 0.4 },
  { t: 64.7, type: 'strum', gain: 0.45 }, { t: 65.6, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 82, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 6.95, mood: 'intro' }, { from: 6.95, to: 20.65, mood: 'groove' }, { from: 20.65, to: 31.75, mood: 'drive' },
    { from: 31.75, to: 48.75, mood: 'triumph' }, { from: 48.75, to: 61.55, mood: 'tense' }, { from: 61.55, to: 64.5, mood: 'sad' },
    { from: 64.5, to: 69.0, mood: 'end' },
  ],
};
