// "The Block Universe: Does Your Future Already Exist?" — OTTOMAN VOX: an
// interpretation inspired by relativity in which past, present and future all
// exist together in a four-dimensional block; observers disagree about "now";
// it does not prove that everything is predetermined. Are we writing the
// future, or reading it?
// Ottoman illumination on a Vox research board: an illuminated book whose
// pages are all already there, a frozen clock, a glass block of spacetime with
// stacked slices (past, present, future) and tilted "now" slices for two
// observers, a sealed scroll, a scribe who writes — or reads.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - The block universe (eternalism) is an interpretation, inspired by
//   special relativity's relativity of simultaneity (Einstein 1905; spacetime
//   as a 4D structure — Minkowski 1908).
// - Observers moving differently can disagree about which distant events are
//   simultaneous (the Rietdijk–Putnam argument, 1966–67; Penrose's
//   "Andromeda paradox").
// - Einstein (1955 letter): the distinction between past, present and future
//   is "only a stubbornly persistent illusion".
// - It is not proven, and does not by itself settle whether everything is
//   predetermined.
// Sources: Einstein (1905); Minkowski, "Raum und Zeit" (1908); Putnam (1967),
// J. Philosophy; Stanford Encyclopedia of Philosophy, "Being and Becoming in Modern Physics".
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Block Universe: Does Your Future Already Exist?',
  slug: 'block-universe-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 63.7,
  voice: 'voice.mp3',
  seed: 1908,
  captionChars: 18,
  hook: { text: 'Your future *ALREADY* exists?', label: 'THE BLOCK UNIVERSE', until: 4.6, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 61.35 },
  freezes: [{ t: 50.6, dur: 0.7, label: 'NOT PROVEN.', y: 0.24 }],
};

// ---------- the cast ----------
const EINSTEIN = { robe: '#4a4f5a', inner: '#f4f1e8', sash: '#2a2e36', hat: 'cap', hatColor: '#e9e6df', beard: 'none', mustache: true };
const SCRIBE = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#cfc6b4' };
const WALKER_A = { robe: '#2a9c93', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#2a1d14' };
const WALKER_B = { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'fez', hatColor: '#8e1f14', beard: 'short', beardColor: '#2a1d14', mustache: true };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', CREAM = '#fbf7ec', INK = '#1d1a17';

// ---------- props (shared with earlier shorts) ----------
// ---------- props drawn for this story ----------
// A gilded Ottoman clock. Centre (0,0), radius r. hours: position of the hour
// hand in hours (minute hand follows). sx stretches it sideways (dilation).
function clock(c, k, r, hours, o = {}) {
  const P = k.P; c.save(); c.scale(o.sx || 1, 1);
  for (let j = 0; j < 24; j++) { const a = j / 24 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.lineTo(Math.cos(a + 0.13) * r * 1.13, Math.sin(a + 0.13) * r * 1.13); c.lineTo(Math.cos(a + 0.26) * r * 0.95, Math.sin(a + 0.26) * r * 0.95); c.closePath(); c.fillStyle = j % 2 ? P.gold : P.goldLight; c.fill(); }
  k.circle(c, 0, 0, r, o.face || '#f7eed6', P.goldDeep, 5);
  c.beginPath(); c.arc(0, 0, r * 0.86, 0, TAU); c.strokeStyle = P.gold; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; c.beginPath(); c.moveTo(Math.cos(a) * r * (big ? 0.7 : 0.78), Math.sin(a) * r * (big ? 0.7 : 0.78)); c.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84); k.stroke(c, big ? P.lapis : P.ink, big ? 5 : 1.5); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.circle(c, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.035, i % 3 ? P.goldDark : P.verm, null); }
  const ha = hours / 12 * TAU - Math.PI / 2, ma = hours * TAU - Math.PI / 2;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * r * 0.45, Math.sin(ha) * r * 0.45); k.stroke(c, P.ink, r * 0.06);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma) * r * 0.72, Math.sin(ma) * r * 0.72); k.stroke(c, P.verm, r * 0.035);
  k.circle(c, 0, 0, r * 0.06, P.gold, P.goldDeep, 2);
  c.restore();
}
// A meter from PROVEN to IMPOSSIBLE. Pivot (0,0), radius r. v: 0 (proven) … 1 (impossible).
function meter(c, k, r, val) {
  const P = k.P;
  c.beginPath(); c.arc(0, 0, r, Math.PI, TAU); c.closePath(); k.fillStroke(c, '#f8f4ea', P.ink, 4);
  const seg = [['#3d8458', 'PROVEN'], [GOLD_D, 'POSSIBLE'], [RED, 'IMPOSSIBLE']];
  seg.forEach(([col, lab], i) => { c.beginPath(); c.arc(0, 0, r * 0.88, Math.PI + i * Math.PI / 3, Math.PI + (i + 1) * Math.PI / 3); c.lineWidth = r * 0.14; c.strokeStyle = col; c.stroke();
    const a = Math.PI + (i + 0.5) * Math.PI / 3; c.save(); c.translate(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); c.rotate(a + Math.PI / 2); c.font = '700 26px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, 0, 0); c.restore(); });
  const a = Math.PI + val * Math.PI; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); k.stroke(c, P.ink, 10);
  k.circle(c, 0, 0, 22, P.gold, P.goldDeep, 3);
}

// ---------- props drawn for this story ----------
// An illuminated book open on a spread; left/right page text (short).
function book(c, k, w, h, left, right, o = {}) {
  const P = k.P;
  k.openBook(c, 0, 0, w, h, { cover: o.cover || '#6b2a5e' });
  for (const [sg, txt, col] of [[-1, left, o.lc || INK], [1, right, o.rc || INK]]) {
    if (!txt) continue;
    c.save(); c.translate(sg * w * 0.25, 0);
    c.strokeStyle = P.gold; c.lineWidth = 3; c.strokeRect(-w * 0.2, -h * 0.4, w * 0.4, h * 0.8);
    c.font = `400 ${Math.round(h * 0.1)}px ArchivoBlack`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle';
    String(txt).split('\n').forEach((l, i, a) => c.fillText(l, 0, (i - (a.length - 1) / 2) * h * 0.13));
    c.restore();
  }
}
// The block universe: a glass block of stacked "now" slices, time going up.
// o: { k (slices built 0..1), sections (colour past/present/future), tilt
//   (a second observer's tilted "now" slice), pins [[x, z, t, label, col]], axes }
function block(ctx, S, cx, cy, o = {}) {
  const { v } = S, VP = v.VP;
  const P = (x, z, t) => [cx + x * 230 + z * 120, cy - t * 620 - z * 80 + x * 30];
  const quad = (t, tx = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => P(x, z, t + tx * x));
  const n = 24, built = Math.round(n * (o.k ?? 1));
  for (let i = 0; i <= built; i++) {
    const t = i / n, q = quad(t);
    let col = 'rgba(236,213,122,0.10)';
    if (o.sections) col = t < 0.45 ? 'rgba(63,104,189,0.22)' : t < 0.55 ? 'rgba(236,213,122,0.55)' : 'rgba(196,55,31,0.22)';
    ctx.beginPath(); q.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(236,213,122,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  // edges
  const top = (built / n);
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = P(x, z, 0), b = P(x, z, top); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  ctx.restore();
  if (o.axes) {
    const lab = (s, x, y, col) => { ctx.save(); ctx.font = v.FONT.mono(26); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.restore(); };
    const a0 = P(-1, 1, 0), ax = P(1.35, 1, 0), at = P(-1, 1, 1.12), az = P(-1, -1.5, 0);
    v.arrow(ctx, a0[0], a0[1], ax[0], ax[1], o.axes, CREAM, 5, 0); v.arrow(ctx, a0[0], a0[1], az[0], az[1], o.axes, CREAM, 5, 0); v.arrow(ctx, a0[0], a0[1], at[0], at[1], o.axes, RED, 6, 0);
    if (o.axes > 0.8) { lab('SPACE', ax[0] + 30, ax[1] + 40, CREAM); lab('SPACE', az[0] - 30, az[1] + 10, CREAM); lab('TIME', at[0] - 70, at[1], RED); }
  }
  if (o.sections && o.sectionsK) {
    const L = (s, t, col, k) => { if (k <= 0) return; const p = P(1.25, -1, t); ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.font = v.FONT.block(40); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeText(s, p[0], p[1]); ctx.fillText(s, p[0], p[1]); ctx.restore(); };
    L('FUTURE', 0.8, '#ff8a6e', o.sectionsK[2]); L('PRESENT', 0.5, GOLD, o.sectionsK[1]); L('PAST', 0.2, '#8fb0ff', o.sectionsK[0]);
  }
  for (const nowS of o.nows || []) {
    if ((nowS.k ?? 1) <= 0) continue;
    const q = quad(nowS.t, nowS.tilt || 0);
    ctx.save(); ctx.globalAlpha *= clamp((nowS.k ?? 1) * 2);
    ctx.beginPath(); q.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = nowS.fill; ctx.fill(); ctx.strokeStyle = nowS.col; ctx.lineWidth = 5; ctx.stroke();
    if (nowS.label) { const p = P(1.08, 1, nowS.t + (nowS.tilt || 0) * 1.08); ctx.font = v.FONT.block(34); ctx.fillStyle = nowS.col; ctx.textAlign = 'left'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(nowS.label, p[0], p[1]); ctx.fillText(nowS.label, p[0], p[1]); }
    ctx.restore();
  }
  for (const [x, z, t, label, col, k] of o.pins || []) {
    if ((k ?? 1) <= 0) continue; const [px, py] = P(x, z, t);
    ctx.save(); ctx.globalAlpha *= clamp((k ?? 1) * 2); S.k.circle(ctx, px, py, 14, col, CREAM, 3);
    if (label) { ctx.font = v.FONT.bold(28); ctx.fillStyle = CREAM; ctx.textAlign = 'left'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(label, px + 22, py + 8); ctx.fillText(label, px + 22, py + 8); }
    ctx.restore();
  }
  return P;
}
// A rolled scroll with a red wax seal. Centre (0,0).
function scroll(c, k, w, h, text, seal = true) {
  const P = k.P;
  k.rect(c, -w / 2, -h / 2, w, h, '#efe2c0', P.ink, 3);
  for (const y of [-h / 2, h / 2]) { c.beginPath(); c.ellipse(0, y, w / 2 + 16, 22, 0, 0, TAU); k.fillStroke(c, '#d8c495', P.ink, 3); }
  c.font = '400 54px ArchivoBlack'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, -h * 0.15);
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-w * 0.35, h * 0.05 + i * 26); c.lineTo(w * 0.35, h * 0.05 + i * 26); k.stroke(c, 'rgba(60,40,20,0.35)', 3); }
  if (seal) k.seal(c, w * 0.3, h * 0.32, 46, '', '', 1, P.verm);
}

export const scenes = [
  { // 0.26 "What if your future already exists..."
    start: 0, title: 'The Block Universe',
    draw(ctx, u, S) {
      const { k, W, v } = S, fu = S.at('future');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 2.45)), W / 2, 380);
      v.cutout(ctx, W / 2, 380, { w: 820, h: 560, at: -0.12, enter: 'slap', border: 12, rot: -0.02 }, c => book(c, k, 760, 480, 'TODAY', 'TOMORROW', { rc: RED }));
      v.label(ctx, 'ALREADY WRITTEN?', 760, 80, 680, 260, tween(u, fu + 0.4, fu + 0.8), { color: RED, mono: true, size: 24 });
    },
  },
  { // 2.82 "and time isn't moving at all?"
    start: 2.45, title: 'Time Stopped?', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, mo = S.at('moving');
      v.board(ctx, 'slate');
      ctx.save(); ctx.translate(W / 2, 390); clock(ctx, k, 250, 10.1 + Math.max(0, 0.6 - u) * 0.3); ctx.restore();
      k.stamp(ctx, 'STOPPED?', W / 2, 390, 90, tween(u, mo - 0.1, mo + 0.2), -0.12, RED);
    },
  },
  { // 4.88 "This is the idea behind the Block Universe Theory,"
    start: 4.75, title: 'A Block of Time', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, bl = S.at('block');
      v.board(ctx, 'space');
      block(ctx, S, W / 2 - 60, 960, { k: tween(u, 0, bl + 0.6, ease.linear) });
      v.headline(ctx, 'BLOCK *UNIVERSE*', W / 2, 110, 84, { at: bl - 0.2, font: v.FONT.block, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 7.92 "a concept inspired by Einstein's theory of relativity."
    start: 7.8, title: 'Inspired by Einstein', trans: 'push', source: 'Einstein, letter of 1955',
    draw(ctx, u, S) {
      const { k, W, v } = S, ei = S.at("Einstein's");
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 400, 540, 640, { rot: 0.03, at: 0, enter: 'drop', caption: 'Albert Einstein', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 230, { ...EINSTEIN, s: 2.9, mood: 'calm', look: 0.1 }); });
      v.pin(ctx, W / 2, 90, RED, 16);
      v.headline(ctx, '“a stubbornly persistent *illusion*”', W / 2, 860, 46, { at: ei + 0.3, font: v.FONT.serif });
      v.headline(ctx, '— Einstein on past, present & future, 1955', W / 2, 950, 30, { at: ei + 0.6, font: v.FONT.mono, color: '#4a443d' });
    },
  },
  { // 12.16 "Imagine the universe as a giant four-dimensional structure,"
    start: 11.9, title: 'Four Dimensions', trans: 'zoom', source: 'Minkowski, 1908',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('four-dimensional');
      v.board(ctx, 'space');
      block(ctx, S, W / 2 - 60, 880, { k: 1, axes: tween(u, 0.2, 1.4) });
      k.stamp(ctx, '4D', 790, 150, 110, tween(u, fo - 0.1, fo + 0.2), -0.1, RED);
      v.headline(ctx, '3 of space + 1 of *time*', W / 2, 990, 54, { at: fo + 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 15.48 "where past, present, and future are all part of spacetime."
    start: 15.35, title: 'Past, Present, Future', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, pa = S.at('past'), pr = S.at('present'), fu = S.at('future'), sp = S.at('space-time');
      v.board(ctx, 'space');
      block(ctx, S, W / 2 - 100, 900, { k: 1, sections: true, sectionsK: [tween(u, pa - 0.1, pa + 0.3), tween(u, pr - 0.1, pr + 0.3), tween(u, fu - 0.1, fu + 0.3)] });
      v.headline(ctx, 'all part of *spacetime*', W / 2, 110, 64, { at: sp - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 19.56 "In this view, yesterday hasn't disappeared,"
    start: 19.45, title: 'Yesterday Is Still There', trans: 'page',
    draw(ctx, u, S) {
      const { k, W, v } = S, ye = S.at('yesterday');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 440, { w: 820, h: 560, at: 0, enter: 'drop', border: 12, rot: 0.02 }, c => book(c, k, 760, 480, 'YESTERDAY', 'TODAY', { lc: LAPIS }));
      v.circle(ctx, W / 2 - 190, 440, 170, 100, tween(u, ye + 0.2, ye + 0.8), RED, 9);
      v.headline(ctx, 'yesterday is *still there*', W / 2, 900, 64, { at: ye + 0.3 });
    },
  },
  { // 22.44 "and tomorrow isn't necessarily waiting to be created."
    start: 22.3, title: 'Tomorrow Is Already Here?', trans: 'page',
    draw(ctx, u, S) {
      const { k, W, v } = S, to = S.at('tomorrow'), cr = S.at('created');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 440, { w: 820, h: 560, at: 0, enter: 'none', border: 12, rot: -0.02 }, c => book(c, k, 760, 480, 'TODAY', 'TOMORROW', { rc: RED }));
      v.circle(ctx, W / 2 + 190, 440, 170, 100, tween(u, to, to + 0.6), RED, 9);
      v.headline(ctx, 'already *written*?', W / 2, 900, 70, { at: cr - 0.6 });
    },
  },
  { // 25.86 "They're simply different points in the same structure."
    start: 25.7, title: 'Same Structure', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, po = S.at('points');
      v.board(ctx, 'space');
      block(ctx, S, W / 2 - 60, 900, { k: 1, pins: [[-0.3, 0.2, 0.2, 'YESTERDAY', LAPIS, tween(u, po - 0.3, po)], [0.1, 0, 0.5, 'TODAY', GOLD_D, tween(u, po - 0.1, po + 0.2)], [0.5, -0.2, 0.8, 'TOMORROW', RED, tween(u, po + 0.1, po + 0.4)]] });
    },
  },
  { // 28.16 "Einstein's theory of relativity shows that observers"
    start: 28.05, title: 'Two Observers', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ob = S.at('observers');
      v.board(ctx, 'cream');
      v.cutout(ctx, 260, 1000, { w: 300, h: 680, ox: 150, oy: 660, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...WALKER_A, s: 1.9, walk: S.t * 6, look: 1 }));
      v.cutout(ctx, 690, 1000, { w: 300, h: 680, ox: 150, oy: 660, at: 0.15, enter: 'right', border: 10 }, c => k.figure(c, 0, 0, { ...WALKER_B, s: 1.9, face: -1, walk: S.t * 6 + 2, look: -1 }));
      v.arrow(ctx, 200, 260, 380, 260, tween(u, ob - 0.2, ob + 0.3), TEAL, 9, 0);
      v.arrow(ctx, 760, 260, 580, 260, tween(u, ob, ob + 0.5), RED, 9, 0);
      v.headline(ctx, 'two *observers*', W / 2, 140, 74, { at: ob - 0.4 });
    },
  },
  { // 32.46 "can disagree about which distant events are happening"
    start: 31.4, title: 'Whose Now?', trans: 'zoom', source: 'Special relativity: relativity of simultaneity',
    draw(ctx, u, S) {
      const { W, v } = S, di = S.at('disagree');
      v.board(ctx, 'space');
      block(ctx, S, W / 2 - 120, 900, { k: 1, nows: [{ t: 0.5, tilt: 0, col: TEAL, fill: 'rgba(42,156,147,0.35)', label: 'A: NOW', k: tween(u, 0.1, 0.6) }, { t: 0.5, tilt: 0.22, col: '#ff7a5e', fill: 'rgba(196,55,31,0.35)', label: 'B: NOW', k: tween(u, di - 0.2, di + 0.3) }] });
      v.headline(ctx, 'they *disagree*', W / 2, 110, 74, { at: di - 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 33.52 "distant events are happening at the same time."
    start: 33.75, title: 'At the Same Time?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ti = S.at('time');
      v.board(ctx, 'space');
      const P = block(ctx, S, W / 2 - 120, 900, { k: 1, nows: [{ t: 0.5, tilt: 0, col: TEAL, fill: 'rgba(42,156,147,0.35)', label: 'A: NOW' }, { t: 0.5, tilt: 0.22, col: '#ff7a5e', fill: 'rgba(196,55,31,0.35)', label: 'B: NOW' }], pins: [[1, -0.2, 0.72, 'DISTANT EVENT', GOLD_D, tween(u, 0.2, 0.6)]] });
      const [ex, ey] = P(1, -0.2, 0.72); S.fx.rings(ctx, u, 0.3, ex, ey, { color: GOLD });
      v.headline(ctx, 'at the same *time*?', W / 2, 110, 70, { at: ti - 0.8, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 36.06 "This challenges the idea of one universal present."
    start: 35.95, title: 'No Single Now', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, un = S.at('universal');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 440, { w: 760, h: 300, at: 0.05, enter: 'slap', border: 10, rot: -0.02 }, c => { k.rect(c, -380, -150, 760, 300, '#f4eee0', k.P.ink, 3); c.font = '400 62px ArchivoBlack'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ONE UNIVERSAL', 0, -36); c.fillText('"NOW"', 0, 46); });
      v.cross(ctx, W / 2, 440, 340, tween(u, un, un + 0.5), RED, 16);
      v.headline(ctx, 'one universal *present*?', W / 2, 860, 62, { at: un - 0.6 });
    },
  },
  { // 39.82 "But does it mean our future is already determined?"
    start: 39.7, title: 'Already Determined?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, de = S.at('determined');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 460, 360);
      v.cutout(ctx, W / 2, 460, { w: 520, h: 600, at: 0.05, enter: 'drop', border: 11 }, c => scroll(c, k, 420, 480, 'FUTURE'));
      v.headline(ctx, 'already *determined*?', W / 2, 940, 70, { at: de - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 43.40 "Not necessarily."
    start: 43.3, title: 'Not Necessarily', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('necessarily');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 460, { w: 520, h: 600, at: 0, enter: 'none', border: 11 }, c => scroll(c, k, 420, 480, 'FUTURE'));
      k.stamp(ctx, 'NOT NECESSARILY', W / 2, 470, 78, tween(u, ne - 0.2, ne + 0.1), -0.1, RED);
    },
  },
  { // 44.68 "The Block Universe is an interpretation of physics,"
    start: 44.6, title: 'An Interpretation', trans: 'push', source: 'Stanford Encyclopedia of Philosophy',
    draw(ctx, u, S) {
      const { k, W, v } = S, in_ = S.at('interpretation');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 560, { w: 760, h: 440, ox: 380, oy: 360, at: 0.05, enter: 'drop', border: 10 }, c => meter(c, k, 330, lerp(0.05, 0.5, ease.outElastic(tween(u, in_ - 0.6, in_ + 0.6)))));
      v.headline(ctx, 'an *interpretation*', W / 2, 150, 74, { at: in_ - 0.3 });
    },
  },
  { // 47.82 "not a proven answer to whether everything is predetermined."
    start: 47.7, title: 'Not a Proven Answer', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, pr = S.at('proven'), pd = S.at('predetermined');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 470, 700, 640, { kind: 'ledger', masthead: 'Open questions', date: 'PHYSICS & PHILOSOPHY', headline: 'Is everything\npredetermined?', lines: ['Block universe: an interpretation', 'Proof: none'], hiLine: 1, hiK: tween(u, pr, pr + 0.5), rot: -0.02, at: 0, enter: 'slap', headSize: 56, textSize: 30 });
      k.stamp(ctx, 'NOT PROVEN', W / 2, 900, 100, tween(u, pd - 0.1, pd + 0.2), -0.07, RED);
    },
  },
  { // 51.80 "So here's the question..."
    start: 51.7, title: 'The Question', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, qu = S.at('question');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 460, 380);
      v.cutout(ctx, W / 2, 460, { w: 820, h: 560, at: 0.05, enter: 'drop', border: 12 }, c => book(c, k, 760, 480, 'TODAY', '?', { rc: RED }));
      v.headline(ctx, 'the *question*', W / 2, 920, 80, { at: qu - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 53.68 "Are we creating the future,"
    start: 53.6, title: 'Writing It?', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, cr = S.at('creating');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 620, 560, { w: 620, h: 440, at: 0, enter: 'drop', border: 11, rot: 0.03 }, c => { book(c, k, 560, 360, 'TODAY', '', {}); c.save(); c.translate(140, 0); c.font = '400 40px ArchivoBlack'; c.fillStyle = RED; c.textAlign = 'center'; const t = 'TOMORROW'; c.fillText(t.slice(0, Math.round(t.length * tween(u, cr - 0.2, cr + 1.2, ease.linear))), 0, 10); c.restore(); });
      v.cutout(ctx, 200, 1010, { w: 300, h: 700, ox: 150, oy: 680, at: 0.1, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...SCRIBE, s: 2.0, armF: [-0.6 + Math.sin(S.t * 8) * 0.15, 0.8], look: 1, hold: h => { h.beginPath(); h.moveTo(0, 0); h.lineTo(14, -70); k.stroke(h, '#6a4a2a', 4); } }));
      v.headline(ctx, 'are we *writing* it?', W / 2, 140, 74, { at: cr - 0.3 });
    },
  },
  { // 55.40 "or simply experiencing a universe where it already exists?"
    start: 55.3, title: 'Or Reading It?', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ex = S.at('experiencing'), al = S.at('already');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 620, 560, { w: 620, h: 440, at: 0, enter: 'none', border: 11, rot: 0.03 }, c => book(c, k, 560, 360, 'TODAY', 'TOMORROW', { rc: RED }));
      v.cutout(ctx, 200, 1010, { w: 300, h: 700, ox: 150, oy: 680, at: 0, enter: 'none', border: 10 }, c => k.figure(c, 0, 0, { ...SCRIBE, s: 2.0, armF: [-0.2, 0.4], look: 1, mood: 'happy' }));
      v.headline(ctx, 'or just *reading* it?', W / 2, 140, 74, { at: ex - 0.3 });
      v.circle(ctx, 760, 560, 130, 80, tween(u, al, al + 0.5), RED, 9);
    },
  },
  { // 59.30 "Every legend has a beginning."
    start: 59.15, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => book(c, k, 190, 130, '', '', {}), c => clock(c, k, 80, 10.1), c => scroll(c, k, 120, 140, '', false)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 0.15, type: 'page', gain: 0.4 }, { t: 1.6, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'tick', gain: 0.4 }, { t: 2.9, type: 'tick', gain: 0.35, pitch: 0.8 }, { t: 3.4, type: 'stamp', gain: 0.5 },
  { t: 4.8, type: 'zoom', gain: 0.3 }, { t: 5.2, type: 'clack', gain: 0.25 }, { t: 6.4, type: 'hit', gain: 0.4 },
  { t: 7.85, type: 'shutter', gain: 0.35 }, { t: 10.0, type: 'marker', gain: 0.35 },
  { t: 11.95, type: 'zoom', gain: 0.3 }, { t: 13.8, type: 'stamp', gain: 0.5 },
  { t: 15.6, type: 'pop', gain: 0.35 }, { t: 16.5, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 17.1, type: 'pop', gain: 0.35, pitch: 1.4 },
  { t: 19.5, type: 'page', gain: 0.45 }, { t: 20.9, type: 'marker', gain: 0.4 },
  { t: 22.35, type: 'page', gain: 0.45 }, { t: 22.5, type: 'marker', gain: 0.4 },
  { t: 25.75, type: 'zoom', gain: 0.3 }, { t: 26.5, type: 'pin', gain: 0.35 }, { t: 26.7, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 26.9, type: 'pin', gain: 0.35, pitch: 1.4 },
  { t: 28.1, type: 'footsteps', gain: 0.4 }, { t: 31.6, type: 'marker', gain: 0.35 },
  { t: 31.45, type: 'zoom', gain: 0.3 }, { t: 32.4, type: 'glitch', gain: 0.25 },
  { t: 33.8, type: 'chime', gain: 0.3 },
  { t: 36.0, type: 'slam', gain: 0.4 }, { t: 38.3, type: 'marker', gain: 0.5 },
  { t: 39.75, type: 'reverse', gain: 0.3 }, { t: 40.0, type: 'paper', gain: 0.35 },
  { t: 43.5, type: 'stamp', gain: 0.55 },
  { t: 44.65, type: 'clank', gain: 0.3 }, { t: 46.4, type: 'tick', gain: 0.35 },
  { t: 47.75, type: 'slam', gain: 0.4 }, { t: 48.5, type: 'marker', gain: 0.4 }, { t: 50.4, type: 'stamp', gain: 0.55 },
  { t: 51.75, type: 'reverse', gain: 0.3 }, { t: 52.5, type: 'gong', gain: 0.35 },
  { t: 53.65, type: 'pen', gain: 0.35 }, { t: 54.3, type: 'pen', gain: 0.35, pitch: 1.1 },
  { t: 55.35, type: 'page', gain: 0.4 }, { t: 57.6, type: 'marker', gain: 0.4 },
  { t: 59.35, type: 'strum', gain: 0.45 }, { t: 60.3, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 80, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 4.75, mood: 'intro' }, { from: 4.75, to: 19.45, mood: 'groove' }, { from: 19.45, to: 28.05, mood: 'drive' },
    { from: 28.05, to: 39.7, mood: 'tense' }, { from: 39.7, to: 51.7, mood: 'sad' }, { from: 51.7, to: 59.15, mood: 'groove' },
    { from: 59.15, to: 63.7, mood: 'end' },
  ],
};
