// "How Paper Started" — OTTOMAN VOX: bamboo slips and silk, Cai Lun's AD 105
// recipe (bark, hemp, rags, fishing nets), the earlier paper he improved on,
// and paper's journey west to Baghdad, Cairo, Spain — and Ottoman ebru.
// Ottoman-miniature cutouts on a Vox research board: a real route map, a
// four-step process, an ingredients board, a balance.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Before paper: writing on bamboo strips (bound with cord) and on silk.
// - AD 105: Cai Lun, an official at the Eastern Han court, presented an
//   improved papermaking method to Emperor He; materials: tree bark, hemp,
//   old rags and fishing nets (Book of the Later Han).
// - Paper fragments from the 2nd century BC (e.g. Fangmatan) predate him.
// - Spread: Samarkand (traditionally after AD 751), Baghdad (late 8th c.),
//   Cairo, Spain (Xàtiva, 12th c.), Italy (Fabriano, 13th c.).
// - Song-dynasty China issued the first paper money (11th century).
// - Ebru (marbled paper) was a celebrated Ottoman paper art.
// Sources: Britannica; UNESCO (Traditional art of Ebru).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Paper Started',
  slug: 'paper-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 69.7,
  voice: 'voice.mp3',
  seed: 163,
  captionChars: 18,
  hook: { text: 'It began with *FISHING NETS*', label: 'PAPER', until: 5.6, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 67.0 },
  freezes: [{ t: 41.7, dur: 0.85, label: 'FISHING NETS.', y: 0.26 }],
};

// ---------- the cast ----------
const CAI = { robe: '#20408f', inner: '#ecd57a', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'none' };
const EMPEROR = { robe: '#c9a227', robeP: 'cintamani', robePc: '#c4371f', inner: '#c4371f', sash: '#1d1a17', hat: 'crown', beard: 'short', beardColor: '#2a1c12', mustache: true };
const SCRIBE = { robe: '#7a2e22', inner: '#ecd57a', sash: '#3a2a20', hat: 'cap', hatColor: '#1d1a17', beard: 'long', beardColor: '#2a1c12' };
const WORKERS = [
  { robe: '#5a6b4a', inner: '#e4ddcc', sash: '#3a2a20', hat: 'cap', hatColor: '#3a2a20', beard: 'none' },
  { robe: '#8a6a48', inner: '#e4ddcc', sash: '#c4371f', hat: 'cap', hatColor: '#c9a35a', beard: 'short' },
];
const RED = '#d7342a', PAPER = '#f6efdc', BAMBOO = '#c9a35a', BAMBOO_D = '#8a6a2a', SILK = '#efe0c0', INK = '#1d1a17';

// ---------- props drawn for this story ----------
// A handmade sheet with brush-written columns. Drawn in w×h from (0,0).
function sheet(c, k, w, h, seed = 3, cols = 6) {
  const P = k.P;
  c.fillStyle = PAPER; c.fillRect(0, 0, w, h);
  const R = rng(seed); for (let i = 0; i < 200; i++) { c.fillStyle = 'rgba(160,130,90,0.12)'; c.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 2); }
  for (let col = 0; col < cols; col++) { const x = w - 40 - col * (w - 60) / cols; let y = 40; while (y < h - 50) { c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 5; for (let s = 0; s < 3; s++) { c.beginPath(); const a = R() * TAU; c.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); c.quadraticCurveTo(R() * 10 - 5, R() * 10 - 5, Math.cos(a + 2) * 12, Math.sin(a + 2) * 12); c.stroke(); } c.restore(); y += 40; } }
  c.strokeStyle = 'rgba(120,90,60,0.4)'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
}
// A bundle of bamboo slips bound with cord, opened flat. Top-left (0,0), w×h.
function bambooSlips(c, k, w, h, n = 12) {
  const P = k.P, sw = w / n;
  for (let i = 0; i < n; i++) { k.rect(c, i * sw + 2, 0, sw - 4, h, i % 2 ? BAMBOO : '#d4b06a', P.ink, 2); const R = rng(i + 4); for (let y = 30; y < h - 30; y += 34) { c.fillStyle = INK; c.fillRect(i * sw + sw / 2 - 5, y + R() * 6, 10, 14); } }
  for (const y of [h * 0.2, h * 0.8]) { c.beginPath(); c.moveTo(-10, y); for (let i = 0; i <= n; i++) c.lineTo(i * sw, y + (i % 2 ? 4 : -4)); k.stroke(c, '#7a4f2a', 4); }
}
// A silk scroll with columns of writing. Centre (0,0), ~ 520·s wide.
function silkScroll(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -260, -180, 520, 360, SILK, P.ink, 3);
  c.save(); c.globalAlpha = 0.25; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(-260, -180 + i * 20); c.lineTo(260, -180 + i * 20); k.stroke(c, '#d8c495', 1); } c.restore();
  const R = rng(9); for (let col = 0; col < 9; col++) for (let y = -150; y < 150; y += 30) { c.fillStyle = INK; c.fillRect(200 - col * 50, y + R() * 4, 12, 16); }
  for (const x of [-280, 280]) { k.rect(c, x - 14, -200, 28, 400, '#8a5a34', P.ink, 2.5); k.circle(c, x, -206, 16, '#c9a227', P.ink, 2); k.circle(c, x, 206, 16, '#c9a227', P.ink, 2); }
  c.restore();
}
// A hardback book (closed, 3/4). Base centre (0,0), ~ 260·s wide.
function book(c, k, s = 1, col = '#8e2414') {
  const P = k.P; c.save(); c.scale(s, s);
  k.poly(c, [[-130, -20], [100, -20], [130, -50], [-100, -50]], '#f4ead2', P.ink, 2.5);
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-120 + i * 2, -26 - i * 5); c.lineTo(110 - i * 2, -26 - i * 5); k.stroke(c, 'rgba(120,100,80,0.4)', 1); }
  k.rect(c, -130, -20, 230, 40, col, P.ink, 3); k.poly(c, [[100, -20], [130, -50], [130, -10], [100, 20]], col, P.ink, 2.5);
  k.rect(c, -100, -6, 160, 10, '#c9a227', null);
  c.restore();
}
// A paper banknote (Song-style jiaozi look). Centre (0,0), w×h.
function banknote(c, k, w, h) {
  const P = k.P;
  k.rect(c, -w / 2, -h / 2, w, h, '#eadcb8', P.ink, 3);
  k.rect(c, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, null, '#5a3b26', 3);
  c.fillStyle = '#5a3b26'; const R = rng(4); for (let i = 0; i < 6; i++) c.fillRect(-w / 2 + 30 + i * (w - 60) / 6, -h / 2 + 30, 14, h * 0.3 + R() * 10);
  k.rect(c, -w * 0.15, h * 0.05, w * 0.3, h * 0.3, '#c4371f', P.ink, 2);
}
// The four great inventions as small icons. Centre (0,0); which = 0..3.
function inventionIcon(c, k, which) {
  const P = k.P;
  if (which === 0) { c.save(); c.translate(-80, -100); sheet(c, k, 160, 200, 6, 3); c.restore(); }
  if (which === 1) { k.rect(c, -80, -60, 160, 120, '#a8703f', P.ink, 3); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.rect(c, -66 + i * 34, -46 + j * 34, 26, 26, '#7a4f2a', P.ink, 1.5); }
  if (which === 2) { k.rect(c, -90, -90, 180, 180, '#c9a227', P.ink, 3); k.circle(c, 0, 0, 60, '#e9d38a', P.ink, 2); c.beginPath(); c.ellipse(0, 0, 50, 16, -0.6, 0, TAU); k.fillStroke(c, '#5a5f64', P.ink, 2); }
  if (which === 3) { c.beginPath(); c.moveTo(0, 100); c.lineTo(0, -60); k.stroke(c, '#8a5a34', 6); k.rect(c, -18, -110, 36, 70, '#c4371f', P.ink, 2.5); k.poly(c, [[-18, -110], [18, -110], [0, -140]], '#c9a227', P.ink, 2); }
}
// The ingredients. Centre (0,0); which: bark | hemp | rags | nets.
function ingredient(c, k, which) {
  const P = k.P;
  if (which === 'bark') { k.poly(c, [[-110, -40], [110, -60], [120, 30], [-100, 50]], '#7a4f2a', P.ink, 3); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-100 + i * 30, -44); c.lineTo(-96 + i * 32, 44); k.stroke(c, '#5a3b26', 3); } }
  if (which === 'hemp') { for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(-20 + i * 3, 90); c.quadraticCurveTo(-40 + i * 6, 0, -60 + i * 9, -90); k.stroke(c, i % 2 ? '#c9b47a' : '#a8955a', 4); } k.rect(c, -30, 10, 60, 18, '#8a5a34', P.ink, 2); }
  if (which === 'rags') { for (let i = 0; i < 3; i++) { c.save(); c.rotate(-0.3 + i * 0.3); k.blob(c, i * 30 - 30, 0, 60, i + 3, 0.35, 12, ['#c4371f', '#20408f', '#e9d9b6'][i], P.ink, 2.5); c.restore(); } }
  if (which === 'nets') { c.save(); c.beginPath(); c.ellipse(0, 0, 110, 80, 0, 0, TAU); c.clip(); c.strokeStyle = '#5a5040'; c.lineWidth = 3; for (let i = -12; i < 12; i++) { c.beginPath(); c.moveTo(i * 20, -90); c.lineTo(i * 20 + 120, 90); c.stroke(); c.beginPath(); c.moveTo(i * 20, 90); c.lineTo(i * 20 + 120, -90); c.stroke(); } c.restore(); for (let i = 0; i < 5; i++) k.circle(c, -80 + i * 40, -78 + Math.abs(i - 2) * 6, 7, '#c9a227', P.ink, 1.5); }
}
// A papermaking vat with a bamboo screen mould being lifted. Base centre (0,0).
function vat(c, k, s = 1, lift = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -220, -160, 440, 160, '#8a5a34', P.ink, 4);
  c.fillStyle = 'rgba(230,226,210,0.95)'; c.fillRect(-206, -150, 412, 30);
  const y = lerp(-140, -300, lift);
  k.rect(c, -160, y - 14, 320, 18, '#c9a35a', P.ink, 3);
  for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(-150 + i * 20, y - 12); c.lineTo(-150 + i * 20, y + 2); k.stroke(c, '#8a6a2a', 1.5); }
  if (lift > 0.3) { c.globalAlpha = 0.9; k.rect(c, -150, y - 18, 300, 6, PAPER, null); c.globalAlpha = 1; for (let i = 0; i < 6; i++) k.circle(c, -120 + i * 48, y + 10 + (lift * 30 + i * 7) % 20, 4, 'rgba(160,200,220,0.8)', null); }
  c.restore();
}
// Ebru: marbled paper (comb pattern). Drawn in w×h.
function ebru(c, k, w, h, t = 0) {
  const P = k.P, cols = [P.lapis, '#c4371f', P.gold, '#f1ede4', '#2a9c93', P.lapisDeep];
  c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { c.beginPath(); for (let x = 0; x <= w; x += 6) { const y = i * h / 17 + Math.sin(x * 0.03 + i * 0.7 + t * 0.4) * 22 + Math.sin(x * 0.11) * 6; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineTo(w, h + 10); c.lineTo(0, h + 10); c.closePath(); c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.9; c.fill(); }
  c.globalAlpha = 1;
  const R = rng(5); for (let i = 0; i < 12; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 30; k.circle(c, x, y, r, cols[(i + 2) % cols.length], null); k.circle(c, x, y, r * 0.5, '#f1ede4', null); }
}

export const scenes = [
  { // 0.00 "Imagine a world without notebooks,…"
    start: 0, title: 'Paper',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, nb = S.at('notebooks');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.5)), W / 2, 380);
      S.fx.rays(ctx, W / 2, 360, u, { color: 'rgba(246,239,220,0.4)', alpha: 0.4 });
      v.photo(ctx, W / 2, 400, 620, 700, { rot: -0.03, at: -0.12, enter: 'slap', print: false, border: 0, tape: true }, (c, w, h) => sheet(c, k, w, h, 3, 7));
      v.label(ctx, 'HANDMADE PAPER', 760, 70, 620, 220, tween(u, nb - 0.2, nb + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 2.76 "…books, or even paper money."
    start: 2.5, title: 'A World Without', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bo = S.at('books'), mo = S.at('money');
      v.board(ctx, 'cream');
      v.cutout(ctx, 250, 420, { w: 360, h: 180, at: 0, enter: 'drop', border: 8 }, c => book(c, k, 1.1));
      v.cutout(ctx, 680, 420, { w: 360, h: 180, at: 0.1, enter: 'drop', border: 8 }, c => book(c, k, 1.1, '#20408f'));
      v.cutout(ctx, W / 2, 760, { w: 520, h: 260, at: mo - 0.5, enter: 'slap', border: 9, rot: -0.05 }, c => banknote(c, k, 480, 220));
      v.label(ctx, 'FIRST PAPER MONEY: CHINA', W / 2, 1000, W / 2, 880, tween(u, mo, mo + 0.4), { mono: true, size: 20 });
      v.cross(ctx, W / 2, 560, 320, tween(u, mo + 0.4, mo + 0.9));
      void bo;
    },
  },
  { // 5.68 "How did humans go from writing on bamboo and silk…"
    start: 5.6, title: 'Bamboo and Silk', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ba = S.at('bamboo'), si = S.at('silk');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 260, 560, { w: 360, h: 600, at: 0.05, enter: 'drop', border: 9, rot: -0.04 }, c => { c.translate(-160, -270); bambooSlips(c, k, 320, 540, 8); });
      v.cutout(ctx, 680, 560, { w: 420, h: 320, at: Math.min(0.4, si - 0.3), enter: 'drop', border: 9, rot: 0.04 }, c => silkScroll(c, k, 0.65));
      v.label(ctx, 'BAMBOO', 260, 960, 260, 840, tween(u, ba, ba + 0.4), { mono: true, size: 24 });
      v.label(ctx, 'SILK', 680, 960, 680, 720, tween(u, si, si + 0.4), { mono: true, size: 24 });
    },
  },
  { // 8.68 "…to creating one of the most important inventions in history?"
    start: 9.0, title: 'Four Great Inventions', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, im = S.at('important'), hi = S.at('history');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, 280, 420, u, { color: 'rgba(236,213,122,0.45)', alpha: 0.4 });
      const names = ['PAPER', 'PRINTING', 'COMPASS', 'GUNPOWDER'];
      [0, 1, 2, 3].forEach(i => { const x = 280 + (i % 2) * 380, y = 380 + Math.floor(i / 2) * 400, at = 0.2 + i * 0.25; v.cutout(ctx, x, y, { w: i ? 240 : 320, h: i ? 280 : 340, at, enter: 'pop', border: 9 }, c => { if (!i) c.scale(1.3, 1.3); inventionIcon(c, k, i); }); v.headline(ctx, names[i], x, y + (i ? 170 : 210), 28, { at: at + 0.2, font: v.FONT.mono, color: i ? v.VP.inkSoft : v.VP.hi }); });
      v.headline(ctx, 'China’s *four great inventions*', W / 2, 1010, 42, { at: im, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
      v.circle(ctx, 280, 380, 200, 220, tween(u, hi, hi + 0.5), v.VP.hi, 7);
    },
  },
  { // 13.38 "The story begins in ancient China."
    start: 13.2, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('China'), 0.05, 0.3);
      v.chapter(ctx, 1, 'Ancient *China*', tween(u, 0, 1.2));
    },
  },
  { // 16.62 "Before paper became common, people used bamboo strips…"
    start: 16.4, title: 'Bamboo Strips', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, be = S.at('Before'), st = S.at('strips');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.6)), W / 2, 520);
      v.cutout(ctx, W / 2, 480, { w: 760, h: 620, at: 0, enter: 'drop', border: 10, rot: 0.02 }, c => { c.translate(-350, -280); bambooSlips(c, k, 700, 560, 16); });
      v.cutout(ctx, 820, 1010, { w: 240, h: 420, ox: 120, oy: 400, at: be, enter: 'right', border: 8 }, c => k.figure(c, 0, 0, { ...SCRIBE, s: 1.35, face: -1, armF: [-1.2, 0.4], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(20, -40); k.stroke(cc, '#5a3b26', 4); } }));
      v.label(ctx, 'BOUND WITH CORD', 220, 960, 300, 760, tween(u, st, st + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 19.90 "…and silk to record information."
    start: 19.0, title: 'Silk', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, si = S.at('silk'), re = S.at('record');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.6)), W / 2, 520);
      v.cutout(ctx, W / 2, 520, { w: 760, h: 520, at: 0, enter: 'up', border: 10 }, c => silkScroll(c, k, 1.25));
      v.label(ctx, 'WRITING ON SILK', 760, 120, 620, 300, tween(u, si - 0.1, si + 0.3), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'to *record* information', W / 2, 960, 50, { at: re - 0.1 });
    },
  },
  { // 22.76 "Bamboo was heavy, while silk was expensive."
    start: 22.6, title: 'Heavy or Expensive', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, he = S.at('heavy'), ex = S.at('expensive');
      v.board(ctx, 'cream');
      v.cutout(ctx, 260, 760, { w: 340, h: 420, ox: 170, oy: 400, at: 0, enter: 'drop', border: 9, rot: lerp(0, 0.06, tween(u, he, he + 0.4)), scale: 1 }, c => { c.translate(-130, -380); bambooSlips(c, k, 260, 360, 7); });
      S.fx.shake(ctx, u, he, 6, 0.3);
      v.cutout(ctx, 700, 560, { w: 380, h: 280, at: 0.1, enter: 'drop', border: 9 }, c => silkScroll(c, k, 0.6));
      S.fx.burst(ctx, u, ex, 700, 560, { kind: 'coins', n: 20 });
      k.stamp(ctx, 'HEAVY', 260, 940, 60, tween(u, he - 0.05, he + 0.3), -0.12, RED);
      k.stamp(ctx, 'EXPENSIVE', 700, 860, 54, tween(u, ex - 0.05, ex + 0.3), 0.1, RED);
    },
  },
  { // 26.80 "Then, around 105 AD,…"
    start: 26.7, title: 'AD 105', trans: 'slide', source: 'Book of the Later Han',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('105');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 440, 0, 105, tween(u, 0.1, yr + 0.6), { size: 200, prefix: 'AD ', comma: false, label: 'Han dynasty' });
      v.cutout(ctx, W / 2, 900, { w: 300, h: 260, at: yr + 0.3, enter: 'pop', border: 8 }, c => { c.translate(-110, -110); sheet(c, k, 220, 220, 8, 4); });
    },
  },
  { // 29.38 "…a Han dynasty official named Cai Lun…"
    start: 29.25, title: 'Cai Lun', trans: 'push', source: 'Book of the Later Han',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, of = S.at('official'), ca = S.at('Cai');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.4)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Cai Lun (later portrait)', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...CAI, s: 2.6, armF: [-0.8, 0.9], hold: cc => { cc.translate(-40, -30); sheet(cc, k, 80, 60, 2, 2); } }); });
      v.label(ctx, 'COURT OFFICIAL', 780, 240, 440, 330, tween(u, of - 0.1, of + 0.4), { color: v.VP.ink, size: 28 });
      v.label(ctx, 'HAN DYNASTY', 780, 900, 600, 760, tween(u, ca, ca + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 31.70 "…presented an improved papermaking process to the emperor."
    start: 32.7, title: 'To the Emperor', trans: 'slide', source: 'Emperor He of Han, AD 105',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pr = S.at('process'), em = S.at('emperor');
      v.board(ctx, 'cream');
      k.goldSky(ctx, 0, 0, W, 560, S.t);
      ctx.fillStyle = '#c4371f'; ctx.fillRect(0, 760, W, H - 760);
      v.cutout(ctx, 720, 1040, { w: 360, h: 640, ox: 180, oy: 620, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...EMPEROR, s: 1.95, face: -1, armF: [-0.8, 0.6], look: 0.3 }));
      v.cutout(ctx, 300, 1040, { w: 340, h: 460, ox: 170, oy: 440, at: 0.1, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...CAI, s: 1.75, kneel: true, armF: [-1.6, 0.2], hold: cc => { cc.translate(-30, -40); sheet(cc, k, 60, 50, 2, 2); } }));
      v.label(ctx, 'EMPEROR HE', 720, 140, 720, 400, tween(u, em - 0.2, em + 0.3), { color: RED, mono: true, size: 24 });
      v.headline(ctx, 'a *better* method', 300, 200, 48, { at: pr - 0.2, maxW: 520 });
    },
  },
  { // 36.16 "His method used materials such as tree bark, hemp,…"
    start: 36.1, title: 'Bark and Hemp', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ba = S.at('bark'), he = S.at('hemp');
      v.board(ctx, 'cork');
      v.cutout(ctx, 260, 480, { w: 320, h: 220, at: Math.min(0.2, ba - 0.4), enter: 'slap', border: 8, rot: -0.06 }, c => ingredient(c, k, 'bark'));
      v.cutout(ctx, 680, 480, { w: 260, h: 260, at: he - 0.3, enter: 'slap', border: 8, rot: 0.05 }, c => ingredient(c, k, 'hemp'));
      v.label(ctx, 'TREE BARK', 260, 760, 260, 600, tween(u, ba, ba + 0.4), { mono: true, size: 24 });
      v.label(ctx, 'HEMP', 680, 760, 680, 620, tween(u, he, he + 0.4), { mono: true, size: 24 });
      v.headline(ctx, 'the *recipe*', W / 2, 160, 70, { at: 0.1 });
    },
  },
  { // 39.90 "…old cloth, and fishing nets."
    start: 39.85, title: 'Rags and Nets', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cl = S.at('cloth'), fi = S.at('fishing');
      v.board(ctx, 'cork');
      v.cutout(ctx, 260, 480, { w: 300, h: 240, at: 0, enter: 'slap', border: 8, rot: -0.04 }, c => ingredient(c, k, 'rags'));
      v.cutout(ctx, 680, 500, { w: 300, h: 240, at: fi - 0.3, enter: 'slap', border: 8, rot: 0.06 }, c => ingredient(c, k, 'nets'));
      v.label(ctx, 'OLD CLOTH', 260, 760, 260, 620, tween(u, cl - 0.1, cl + 0.3), { mono: true, size: 24 });
      v.label(ctx, 'FISHING NETS', 680, 780, 680, 640, tween(u, fi, fi + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 42.74 "But paper actually existed in China before Cai Lun."
    start: 42.6, title: 'Paper Before Cai Lun', trans: 'tear', source: 'Fragments from the 2nd century BC (e.g. Fangmatan)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ac = S.at('actually'), bf = S.at('before');
      v.board(ctx, 'slate');
      v.photo(ctx, W / 2, 480, 640, 520, { rot: -0.03, at: 0, enter: 'drop', caption: 'Early paper fragment, 2nd c. BC', print: { mode: 'duo', cell: 5, dark: '#3a2a1a', light: '#e4d6b8' } }, (c, w, h) => { c.fillStyle = '#d8c8a0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a1a'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(40, 60 + i * 70); c.bezierCurveTo(200, 20 + i * 70, 360, 120 + i * 60, w - 40, 60 + i * 72); c.stroke(); } c.fillStyle = '#e4d6b8'; c.beginPath(); c.moveTo(w, 0); c.lineTo(w - 120, 0); c.lineTo(w, 140); c.fill(); c.beginPath(); c.moveTo(0, h); c.lineTo(160, h); c.lineTo(0, h - 100); c.fill(); });
      k.stamp(ctx, 'BEFORE CAI LUN', W / 2, 900, 52, tween(u, bf - 0.05, bf + 0.3), -0.12, RED);
      v.headline(ctx, '*actually*…', W / 2, 120, 64, { at: ac - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 46.64 "His contribution helped improve its production…"
    start: 46.5, title: 'Better Production', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, im = S.at('improve'), pr = S.at('production');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 900, { w: 560, h: 420, ox: 280, oy: 380, at: 0, enter: 'up', border: 10 }, c => vat(c, k, 1.1, tween(u, im - 0.3, pr + 0.4, ease.inOut)));
      v.cutout(ctx, 180, 1040, { w: 220, h: 420, ox: 110, oy: 400, at: 0.1, enter: 'left', border: 8 }, c => k.figure(c, 0, 0, { ...WORKERS[0], s: 1.3, armF: [-1.4, 0.4] }));
      ['PULP', 'SCREEN', 'PRESS', 'DRY'].forEach((s2, i) => v.headline(ctx, `${i + 1}. ${s2}`, 160 + i * 210, 180, 28, { at: 0.2 + i * 0.3, font: v.FONT.mono, color: i === 1 ? RED : v.VP.ink }));
    },
  },
  { // 49.10 "…and spread its use."
    start: 48.9, title: 'Sheets Everywhere', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sp = S.at('spread');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#d9cfba'; ctx.fillRect(0, 160, W, 640);
      const n = Math.floor(lerp(2, 15, tween(u, 0, sp + 0.6, ease.outCubic)));
      for (let i = 0; i < n; i++) { const x = 90 + (i % 5) * 180, y = 230 + Math.floor(i / 5) * 200; v.cutout(ctx, x, y, { w: 150, h: 170, at: 0, border: 0, jitter: 0.6, shadow: 0.5 }, c => { c.translate(-65, -75); sheet(c, k, 130, 150, i + 2, 3); }); }
      v.headline(ctx, '*spread* its use', W / 2, 950, 56, { at: sp - 0.1 });
    },
  },
  { // 51.52 "Over centuries, papermaking traveled beyond China…"
    start: 51.2, title: 'Paper Travels West', trans: 'zoom', source: 'Natural Earth; Britannica',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('traveled'), be = S.at('beyond');
      const PTS = [[108.9, 34.3, 'Chang’an'], [66.96, 39.65, 'Samarkand 751'], [44.36, 33.31, 'Baghdad 794'], [31.24, 30.04, 'Cairo'], [-0.52, 38.98, 'Xàtiva, Spain'], [12.9, 43.34, 'Fabriano, Italy']];
      S.cam(lerp(1.1, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [50, 36], span: 150, detail: '110m', highlight: { China: '#c4371f' },
        routes: PTS.slice(1).map(([lon, lat], i) => ({ from: [PTS[i][0], PTS[i][1]], to: [lon, lat], k: tween(u, tr - 0.4 + i * 0.4, tr + 0.1 + i * 0.4), bend: 0.15, color: RED, lw: 5 })),
        cities: PTS.map(([lon, lat, name], i) => ({ at: [lon, lat], name, k: tween(u, tr - 0.5 + i * 0.4, tr - 0.2 + i * 0.4), dy: [-54, -58, 58, 60, -56, 60][i], dx: [0, 30, 60, -70, -20, 60][i] })) });
      v.headline(ctx, '*beyond* China', W / 2, 1000, 54, { at: be, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 54.54 "…and changed how knowledge was preserved and shared."
    start: 55.0, title: 'Ottoman Ebru', trans: 'marble', source: 'UNESCO: Traditional art of Ebru',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, kn = S.at('knowledge'), sh = S.at('shared');
      v.board(ctx, 'kraft');
      v.photo(ctx, 360, 470, 560, 720, { rot: -0.03, at: 0, enter: 'drop', caption: 'Ottoman ebru (marbled paper)', print: false }, (c, w, h) => ebru(c, k, w, h, S.t));
      v.cutout(ctx, 790, 760, { w: 260, h: 220, at: kn - 0.2, enter: 'pop', border: 8 }, c => book(c, k, 0.85));
      v.cutout(ctx, 790, 960, { w: 260, h: 200, at: kn, enter: 'pop', border: 8 }, c => book(c, k, 0.8, '#20408f'));
      v.label(ctx, 'KNOWLEDGE, PRESERVED', 760, 140, 690, 380, tween(u, kn, kn + 0.4), { color: RED, mono: true, size: 20 });
      v.headline(ctx, 'and *shared*', 760, 560, 46, { at: sh - 0.1, maxW: 340 });
    },
  },
  { // 58.82 "An invention that began in ancient China…"
    start: 58.7, title: 'From China', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, be = S.at('began'), ch = S.at('China');
      v.board(ctx, 'cream');
      v.photo(ctx, 300, 520, 420, 560, { rot: -0.03, at: 0, enter: 'drop', caption: 'AD 105', print: false, border: 12 }, (c, w, h) => sheet(c, k, w, h, 11, 5));
      v.arrow(ctx, 540, 520, 660, 520, tween(u, be, be + 0.5), RED, 9, -0.3);
      v.cutout(ctx, 780, 520, { w: 260, h: 300, at: ch - 0.3, enter: 'pop', border: 8 }, c => { c.translate(0, 40); book(c, k, 0.9); c.translate(0, -60); book(c, k, 0.85, '#20408f'); c.translate(0, -60); book(c, k, 0.8, '#3d8458'); });
      v.headline(ctx, 'began in ancient *China*', W / 2, 960, 52, { at: ch - 0.2 });
    },
  },
  { // 61.88 "…became essential to the modern world."
    start: 61.9, title: 'Essential', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, es = S.at('essential'), wo = S.at('world');
      v.board(ctx, 'grid');
      const items = [[220, 360, c => book(c, k, 1.2)], [700, 360, c => banknote(c, k, 300, 150)], [220, 700, c => { k.rect(c, -110, -140, 220, 280, '#f4f1e8', P.ink, 3); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-90, -110 + i * 28); c.lineTo(90, -110 + i * 28); k.stroke(c, 'rgba(47,111,179,0.45)', 2); } for (let i = 0; i < 8; i++) k.circle(c, -110, -120 + i * 34, 7, '#b9bec4', P.ink, 1.5); }], [700, 700, c => { c.translate(-100, -130); sheet(c, k, 200, 260, 13, 4); }]];
      items.forEach(([x, y, art], i) => v.cutout(ctx, x, y, { w: 320, h: 320, at: 0.05 + i * 0.15, enter: 'pop', border: 8, rot: (i - 1.5) * 0.04 }, art));
      k.stamp(ctx, 'ESSENTIAL', W / 2, 960, 70, tween(u, es - 0.05, es + 0.3), -0.12, RED);
      void wo;
    },
  },
  { // 65.26 outro: "Every legend has a beginning."
    start: 65.1, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.2, maxW: 820 });
      const art = [c => { c.translate(-80, -190); bambooSlips(c, k, 160, 180, 6); }, c => { c.translate(-80, -190); sheet(c, k, 160, 180, 4, 3); }, c => { c.translate(-80, -190); ebru(c, k, 160, 180, 0); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'paper', gain: 0.4 }, { t: 1.5, type: 'marker', gain: 0.35 },
  { t: 2.6, type: 'swish', gain: 0.3 }, { t: 2.8, type: 'page', gain: 0.35 }, { t: 3.9, type: 'slam', gain: 0.3 }, { t: 4.9, type: 'marker', gain: 0.4 },
  { t: 5.7, type: 'whoosh', gain: 0.3 }, { t: 7.3, type: 'clack', gain: 0.35 }, { t: 8.0, type: 'paper', gain: 0.35 },
  { t: 9.2, type: 'pop', gain: 0.35 }, { t: 9.45, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 9.7, type: 'pop', gain: 0.35, pitch: 0.9 }, { t: 9.95, type: 'pop', gain: 0.35, pitch: 1.3 }, { t: 11.9, type: 'marker', gain: 0.4 },
  { t: 14.3, type: 'hit', gain: 0.5 }, { t: 14.6, type: 'gong', gain: 0.3 },
  { t: 16.5, type: 'clack', gain: 0.4 }, { t: 17.3, type: 'pen', gain: 0.3 }, { t: 19.5, type: 'marker', gain: 0.35 },
  { t: 19.1, type: 'swish', gain: 0.3 }, { t: 20.3, type: 'paper', gain: 0.35 }, { t: 21.2, type: 'marker', gain: 0.35 },
  { t: 22.7, type: 'swish', gain: 0.3 }, { t: 23.5, type: 'thud', gain: 0.45 }, { t: 23.55, type: 'stamp', gain: 0.45 }, { t: 25.3, type: 'coins', gain: 0.45 }, { t: 25.35, type: 'stamp', gain: 0.4 },
  { t: 26.8, type: 'counter', gain: 0.45 }, { t: 28.4, type: 'pop', gain: 0.35 },
  { t: 29.3, type: 'scan', gain: 0.35 }, { t: 30.1, type: 'marker', gain: 0.35 },
  { t: 32.8, type: 'swish', gain: 0.3 }, { t: 33.3, type: 'gong', gain: 0.3 }, { t: 34.9, type: 'marker', gain: 0.35 },
  { t: 36.2, type: 'pin', gain: 0.4 }, { t: 38.3, type: 'pin', gain: 0.4, pitch: 1.2 }, { t: 39.3, type: 'pin', gain: 0.4, pitch: 0.9 },
  { t: 40.1, type: 'pin', gain: 0.4 }, { t: 41.0, type: 'slam', gain: 0.35 }, { t: 41.2, type: 'marker', gain: 0.4 },
  { t: 42.7, type: 'rip', gain: 0.35 }, { t: 44.0, type: 'scan', gain: 0.35 }, { t: 44.85, type: 'stamp', gain: 0.55 },
  { t: 46.6, type: 'swish', gain: 0.3 }, { t: 47.6, type: 'bubble', gain: 0.4 }, { t: 48.4, type: 'drip', gain: 0.35 },
  { t: 49.0, type: 'paper', gain: 0.35 }, { t: 49.4, type: 'paper', gain: 0.3, pitch: 1.2 }, { t: 50.0, type: 'marker', gain: 0.35 },
  { t: 51.3, type: 'whoosh', gain: 0.3 }, { t: 53.0, type: 'pin', gain: 0.35 }, { t: 53.4, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 53.8, type: 'pin', gain: 0.35, pitch: 0.9 }, { t: 54.2, type: 'pin', gain: 0.35 },
  { t: 55.4, type: 'strum', gain: 0.35 }, { t: 55.9, type: 'pop', gain: 0.35 }, { t: 57.4, type: 'marker', gain: 0.35 },
  { t: 58.8, type: 'swish', gain: 0.3 }, { t: 59.7, type: 'marker', gain: 0.35 }, { t: 60.5, type: 'pop', gain: 0.35 },
  { t: 62.0, type: 'pop', gain: 0.3 }, { t: 62.3, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 62.6, type: 'pop', gain: 0.3, pitch: 0.9 }, { t: 61.95, type: 'stamp', gain: 0.5 },
  { t: 65.3, type: 'strum', gain: 0.45 }, { t: 66.1, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.5, mood: 'intro' }, { from: 2.5, to: 13.2, mood: 'groove' }, { from: 13.2, to: 16.4, mood: 'tense' },
    { from: 16.4, to: 26.7, mood: 'sad' }, { from: 26.7, to: 42.6, mood: 'drive' }, { from: 42.6, to: 46.5, mood: 'tense' },
    { from: 46.5, to: 58.7, mood: 'groove' }, { from: 58.7, to: 65.1, mood: 'triumph' }, { from: 65.1, to: 69.7, mood: 'end' },
  ],
};
