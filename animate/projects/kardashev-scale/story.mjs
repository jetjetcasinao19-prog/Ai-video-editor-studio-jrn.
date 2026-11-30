// "The Kardashev Scale: Ranking Civilizations by Power" — OTTOMAN VOX:
// Kardashev's 1964 scale (Type I planet, II star, III galaxy), where humanity
// stands (Type 0, about 0.7), Dyson spheres, the later speculative Types IV–VII
// (universe, multiverse, reality itself, beyond existence) — and humanity
// hasn't reached Type I yet.
// Ottoman illumination on a Vox research board: seven gilded medallions as
// the scale, Earth wrapped in a gold grid, a Dyson sphere drawn as an Ottoman
// lattice around the sun, a galaxy of lattices, universe bubbles, ebru
// marbling combed like the fabric of reality, an empty gold frame for Type VII.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Nikolai Kardashev (1932–2019), Soviet astronomer, 1964 paper
//   "Transmission of Information by Extraterrestrial Civilizations": Types I–III.
// - Type II's power ≈ a star's output (the Sun ≈ 4×10²⁶ W); Type III a galaxy's.
// - Carl Sagan's 1973 formula puts humanity today at roughly Type 0.7.
// - Sunlight reaching Earth (~170,000 TW) is about 10,000× humanity's total
//   power use (~19–20 TW).
// - Dyson sphere: Freeman Dyson, 1960 (Science).
// - Types IV–VII are later, speculative extensions — not Kardashev's.
// - Type I by 2100–2300 and the other timescales are estimates from the script
//   (popular estimates, e.g. Michio Kaku: Type I in 100–200 years).
// Sources: Kardashev (1964), Soviet Astronomy 8, 217; Sagan, The Cosmic Connection (1973);
// Dyson (1960), Science 131, 1667; NASA (solar constant); IEA (world energy use).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';
import { ebru } from '../../styles/ottoman/page.mjs';

export const meta = {
  title: 'The Kardashev Scale: Ranking Civilizations by Power',
  slug: 'kardashev-scale-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 109.2,
  voice: 'voice.mp3',
  seed: 1964,
  captionChars: 18,
  hook: { text: 'Ranked by *POWER*', label: 'THE KARDASHEV SCALE', until: 4.2, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 106.75 },
  freezes: [{ t: 104.0, dur: 0.6, label: 'NOT EVEN TYPE I.', y: 0.24 }],
};

// ---------- the cast ----------
const KARDASHEV = { robe: '#3a3f4a', inner: '#f4f1e8', sash: '#2a2e36', hat: 'cap', hatColor: '#4a4038', beard: 'none' };
const ASTRONOMER = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#cfc6b4' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', CREAM = '#fbf7ec', INK = '#1d1a17';
const TYPES = [
  ['0', 'TODAY', '#8a8478'], ['I', 'PLANET', '#2f78bd'], ['II', 'STAR', '#c9a227'], ['III', 'GALAXY', '#6b2a5e'],
  ['IV', 'UNIVERSE', '#2a9c93'], ['V', 'MULTIVERSE', '#c4371f'], ['VI', 'REALITY', '#3d8458'], ['VII', 'BEYOND', '#1d1a17'],
];
const W_ = 940;

// ---------- props (shared with earlier shorts) ----------
// ---------- props drawn for this story ----------
// A bright point: the hot, dense beginning. r = size of the glow.
function point(ctx, x, y, r, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, '#fff3c4'); g.addColorStop(0.45, 'rgba(255,190,80,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// A spiral galaxy of gold dots, turning. Centre (0,0), radius r.
function galaxy(c, r, t = 0, k01 = 1, seed = 1) {
  c.save(); c.rotate(t * 0.25);
  const core = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.35); core.addColorStop(0, 'rgba(255,250,220,0.95)'); core.addColorStop(1, 'rgba(236,213,122,0)');
  c.fillStyle = core; c.beginPath(); c.arc(0, 0, r * 0.35, 0, TAU); c.fill();
  const n = Math.round(420 * k01);
  for (let i = 0; i < n; i++) {
    const arm = i % 2, f = (i * 0.618 + seed * 0.13) % 1, d = r * (0.08 + 0.92 * f), a = arm * Math.PI + f * 4.6 + Math.sin(i * 12.9898 + seed) * 0.35;
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.62, s = 1.2 + (1 - f) * 2.6;
    c.fillStyle = i % 5 ? `rgba(236,213,122,${0.55 + 0.4 * (1 - f)})` : 'rgba(255,255,255,0.9)';
    c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
  }
  c.restore();
}
// A painted planet with a pattern and optional ring. Centre (0,0).
function planet(c, k, r, col, pat, ring = false) {
  const P = k.P;
  if (ring) { c.save(); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, r * 1.9, Math.PI, TAU); c.lineWidth = r * 0.28; c.strokeStyle = P.goldLight; c.stroke(); c.restore(); }
  k.circle(c, 0, 0, r, col, P.ink, 2.5);
  c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip(); c.fillStyle = k.pattern(c, pat, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.3)', Math.max(14, r * 0.5)); c.fillRect(-r, -r, 2 * r, 2 * r);
  const sh = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(1, 'rgba(0,0,20,0.45)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
  if (ring) { c.save(); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, r * 1.9, 0, Math.PI); c.lineWidth = r * 0.28; c.strokeStyle = P.goldLight; c.stroke(); c.restore(); }
}
// Earth for the zoom out: a small blue-green planet. Centre (0,0).
function earth(c, k, r) {
  k.circle(c, 0, 0, r, '#2f78bd', k.P.ink, 2.5);
  c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip();
  c.fillStyle = '#5f9a4a'; for (const [x, y, a, b] of [[-0.3, -0.2, 0.35, 0.25], [0.3, 0.15, 0.3, 0.4], [-0.1, 0.45, 0.25, 0.15], [0.45, -0.45, 0.2, 0.15]]) { c.beginPath(); c.ellipse(x * r, y * r, a * r, b * r, 0.4, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(0, -0.9 * r, 0.5 * r, 0.14 * r, 0, 0, TAU); c.fill();
  const sh = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(1, 'rgba(0,0,20,0.45)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
// ---------- props drawn for this story ----------
// One universe as a bubble: dark space inside, its own sky, a glassy rim.
// kind: 'ours' | 'heavy' (strong gravity: everything crushed together) |
// 'dark' (no stars formed) | 'strange' (other colours and shapes) | 'plain'
function universe(c, k, r, t = 0, kind = 'ours', seed = 1) {
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  const bg = { ours: '#0b1330', heavy: '#2a0d0d', dark: '#050608', strange: '#0d2a2a', plain: '#101830' }[kind] || '#0b1330';
  c.fillStyle = bg; c.fillRect(-r, -r, 2 * r, 2 * r);
  for (let i = 0; i < 26; i++) { const x = ((i * 97 + seed * 31) % 200 - 100) / 100 * r, y = ((i * 61 + seed * 17) % 200 - 100) / 100 * r; c.fillStyle = kind === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,240,200,0.7)'; c.fillRect(x, y, 2.5, 2.5); }
  if (kind === 'ours' || kind === 'plain') { c.save(); c.rotate(-0.3); galaxy(c, r * 0.75, t * 2, kind === 'ours' ? 1 : 0.6, seed); c.restore(); }
  if (kind === 'heavy') { point(c, 0, 0, r * 0.55, 1); c.save(); c.scale(0.35, 0.35); galaxy(c, r * 0.75, t * 5, 1, seed); c.restore(); }
  if (kind === 'strange') { c.save(); c.rotate(t * 0.4); for (let i = 0; i < 60; i++) { const a = i * 0.7, d = r * 0.1 + i * r * 0.012; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a); c.fillStyle = i % 3 ? '#7fe0d0' : '#ff7fb0'; c.fillRect(-5, -5, 10, 10); c.restore(); } c.restore(); }
  c.restore();
  const g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(160,200,230,0.35)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.lineWidth = Math.max(2, r * 0.04); c.strokeStyle = 'rgba(190,220,240,0.9)'; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.8, Math.PI * 1.1, Math.PI * 1.42); c.lineWidth = Math.max(2, r * 0.07); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.stroke();
}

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
// The scale: a column of medallions climbing up the board. upto = how many
// are drawn solid; ghostFrom = from which index on they are dashed ghosts.
function ladder(ctx, S, o = {}) {
  const { k, v } = S, n = o.n ?? 8, ghost = o.ghostFrom ?? 99, hi = o.hi ?? -1;
  const pos = i => [o.zig === false ? 470 : (i % 2 ? 610 : 330), 960 - i * 118];
  ctx.save(); ctx.strokeStyle = 'rgba(201,162,39,0.6)'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = pos(i); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
  for (let i = 0; i < n; i++) {
    const a = clamp((o.k ?? 1) * (n + 1) - i); if (a <= 0) continue;
    const [x, y] = pos(i), p = ease.outBack(clamp(a)), r = i === hi ? 64 : 50;
    ctx.save(); ctx.translate(x, y); ctx.scale(p, p); medallion(ctx, k, r, i, i >= ghost); ctx.restore();
    ctx.save(); ctx.globalAlpha *= clamp(a * 2) * (i >= ghost ? 0.5 : 1); ctx.font = v.FONT.bold(30); ctx.fillStyle = o.dark ? CREAM : INK; ctx.textAlign = i % 2 ? 'right' : 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(TYPES[i][1], x + (i % 2 ? -80 : 80), y); ctx.restore();
  }
  return pos;
}
// A big Type card: the medallion with the type's name under it.
function typeCard(ctx, S, i, u, name, sub) {
  const { k, v } = S;
  v.board(ctx, 'cream');
  v.cutout(ctx, 470, 420, { w: 520, h: 560, at: 0, enter: 'slap', border: 12, rot: (i % 2 ? 0.03 : -0.03) }, c => {
    k.rect(c, -260, -280, 520, 560, '#f4eee0', k.P.ink, 3); c.fillStyle = k.pattern(c, 'cintamani', 'rgba(0,0,0,0)', 'rgba(201,162,39,0.12)', 40); c.fillRect(-260, -280, 520, 560);
    c.save(); c.translate(0, -60); medallion(c, k, 150, i); c.restore();
    c.font = '700 30px PlexMono'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TYPE ' + TYPES[i][0], 0, 160);
  });
  v.headline(ctx, name, 470, 860, 72, { at: 0.25, font: v.FONT.block, color: INK });
  if (sub) v.headline(ctx, sub, 470, 960, 40, { at: 0.5, font: v.FONT.hand, color: RED });
  void u;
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
// Earth wrapped in a golden energy grid. Centre (0,0). g = how much of the grid is built.
function goldEarth(c, k, r, g = 1, t = 0) {
  earth(c, k, r);
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  c.strokeStyle = 'rgba(236,213,122,0.95)'; c.lineWidth = 3;
  const n = Math.round(12 * g);
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / 12 * 2 - 1; c.beginPath(); c.ellipse(0, 0, r * Math.sqrt(1 - f * f) + 0.1, r, 0, 0, TAU); c.globalAlpha = 0.8; c.stroke(); c.beginPath(); c.ellipse(0, f * r, r * Math.sqrt(1 - f * f), r * 0.08, 0, 0, TAU); c.stroke(); }
  for (let i = 0; i < 30 * g; i++) { const a = i * 2.39996, d = Math.sqrt(i / 30) * r * 0.9; k.circle(c, Math.cos(a) * d, Math.sin(a) * d, 4 + 2 * Math.sin(t * 5 + i), GOLD, null); }
  c.restore();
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
// Ebru marbling, combed: the "fabric of reality" bending. comb 0..1.
let EBRU = null;
function ebruReality(ctx, x, y, w, h, comb, t) {
  if (!EBRU) EBRU = ebru(320, 360, 64);
  const n = 40, sw = w / n;
  for (let i = 0; i < n; i++) { const off = Math.sin(i * 0.5 + t * 1.5) * 60 * comb + Math.sin(i * 1.7) * 20 * comb; ctx.drawImage(EBRU, i * 320 / n, 0, 320 / n, 360, x + i * sw, y + off - 60 * comb, sw + 1, h + 120 * comb); }
}

// The three possible answers, checked off as they are said (absolute times).
function threeAnswers(ctx, u, S, start) {
  const { k, W, v } = S;
  v.board(ctx, 'cream');
  [['MILLIONS OF YEARS AWAY', 92.9], ['PHYSICALLY IMPOSSIBLE', 94.88], ['BEYOND SCIENCE', 96.22]].forEach(([txt, abs], i) => {
    const at = abs - start, y = 260 + i * 220;
    if (u < at - 0.3) return;
    v.cutout(ctx, W / 2, y, { w: 760, h: 150, at: at - 0.3, enter: 'left', border: 8, rot: (i - 1) * 0.02 }, c => { k.rect(c, -380, -75, 760, 150, '#f4eee0', k.P.ink, 3); k.rect(c, -350, -30, 60, 60, '#fff', k.P.ink, 3); c.font = '400 40px ArchivoBlack'; c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, -260, 4); });
    v.marker(ctx, [[W / 2 - 330, y], [W / 2 - 310, y + 20], [W / 2 - 280, y - 26]], tween(u, at, at + 0.3), RED, 9);
  });
  v.headline(ctx, 'they could be…', W / 2, 900, 56, { at: 0, font: v.FONT.hand, color: RED });
}

export const scenes = [
  { // 0.28 "What if civilizations could be ranked by their power,"
    start: 0, title: 'The Kardashev Scale',
    draw(ctx, u, S) {
      const { W, v } = S, ra = S.at('ranked');
      v.board(ctx, 'lapis');
      S.cam(lerp(1.15, 1.0, tween(u, 0, 2.45)), W / 2, 500);
      ctx.save(); ctx.translate(W / 2, 60); ctx.scale(0.56, 0.56); ctx.translate(-W / 2, -60); ladder(ctx, S, { k: tween(u, -0.1, 1.2, ease.linear), dark: true }); ctx.restore();
      v.label(ctx, 'RANKED', 800, 120, 640, 300, tween(u, ra, ra + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.72 "from controlling an entire planet"
    start: 2.45, title: 'A Planet', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, pl = S.at('planet');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 430); goldEarth(ctx, k, 250, tween(u, 0.1, pl + 0.4), S.t); ctx.restore();
      v.headline(ctx, 'an entire *planet*', W / 2, 860, 70, { at: pl - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 5.54 "to potentially manipulating reality itself?"
    start: 5.3, title: 'Reality Itself', trans: 'marble',
    draw(ctx, u, S) {
      const { W, v } = S, re = S.at('reality');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 440, { w: 640, h: 700, at: 0, enter: 'drop', border: 12, rot: -0.02 }, c => { c.save(); c.beginPath(); c.rect(-300, -330, 600, 660); c.clip(); ebruReality(c, -300, -330, 600, 660, tween(u, 0.3, re + 0.6), S.t); c.restore(); });
      v.headline(ctx, 'manipulating *reality*', W / 2, 950, 64, { at: re - 0.4 });
    },
  },
  { // 8.62 "In 1964, Soviet astronomer"
    start: 8.5, title: '1964', trans: 'push', source: 'Soviet Astronomy, 1964',
    draw(ctx, u, S) {
      const { W, v } = S, so = S.at('Soviet');
      v.board(ctx, 'cork');
      v.clipping(ctx, W / 2, 470, 700, 760, { kind: 'news', masthead: 'Soviet Astronomy', date: 'VOLUME 8 · 1964', headline: 'Transmission of\nInformation by\nExtraterrestrial\nCivilizations', lines: ['N. S. Kardashev'], rot: -0.02, at: 0, enter: 'slap', headSize: 52, textSize: 30 });
      S.k.stamp(ctx, '1964', 760, 880, 90, tween(u, 0.1, 0.4), -0.1, RED);
      void so;
    },
  },
  { // 11.36 "Nikolai Kardashev introduced a framework"
    start: 11.2, title: 'Nikolai Kardashev', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ka = S.at('Kardashev');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 470, 580, 740, { rot: 0.03, at: 0, enter: 'drop', caption: 'Nikolai Kardashev, 1932–2019', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 250, { ...KARDASHEV, s: 3.1, mood: 'calm', look: 0.1 }); });
      v.pin(ctx, W / 2, 110, RED, 16);
      v.headline(ctx, 'NIKOLAI *KARDASHEV*', W / 2, 975, 58, { at: ka - 0.3 });
    },
  },
  { // 14.30 "called the Kardashev Scale. It originally had three levels."
    start: 14.15, title: 'Three Levels', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, th = S.at('three');
      v.board(ctx, 'cream');
      [1, 2, 3].forEach((i, j) => { const p = ease.outBack(tween(u, th - 0.6 + j * 0.2, th - 0.2 + j * 0.2)); if (p <= 0) return; ctx.save(); ctx.translate(170 + j * 300, 470); ctx.scale(p, p); medallion(ctx, k, 110, i); ctx.restore(); v.headline(ctx, TYPES[i][1], 170 + j * 300, 640, 40, { at: th - 0.3 + j * 0.2, font: v.FONT.block }); });
      v.headline(ctx, 'the *KARDASHEV* scale', W / 2, 190, 74, { at: 0.1 });
      v.headline(ctx, 'three levels', W / 2, 820, 60, { at: th - 0.1, font: v.FONT.hand, color: RED });
    },
  },
  { // 18.48 "Type Zero is humanity today,"
    start: 18.3, title: 'Type 0', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 0, u, 'HUMANITY TODAY', 'about Type 0.7 (Sagan)'); },
  },
  { // 20.52 "still unable to harness all the energy available on Earth."
    start: 20.9, title: 'Unused Energy', trans: 'push', source: 'NASA; IEA',
    draw(ctx, u, S) {
      const { k, W, v } = S, en = S.at('energy');
      v.board(ctx, 'space');
      for (let i = 0; i < 18; i++) { const f = ((u * 0.8 + i / 18) % 1), y = 200 + i * 30 - 200; ctx.save(); ctx.strokeStyle = `rgba(255,214,90,${0.7 * (1 - f)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50 + f * 700, y + 300 - f * 40); ctx.lineTo(-50 + f * 700 + 60, y + 300 - f * 40); ctx.stroke(); ctx.restore(); }
      k.sun(ctx, 60, 400, 70, S.t, false);
      ctx.save(); ctx.translate(640, 470); earth(ctx, k, 180); ctx.restore();
      v.counter(ctx, W / 2, 860, 0, 10000, tween(u, en - 0.6, en + 0.6), { size: 100, prefix: '≈ ', suffix: '×', label: 'sunlight on Earth vs. all the energy we use', color: CREAM, hi: false });
    },
  },
  { // 24.66 "Type One is a planetary civilization,"
    start: 24.5, title: 'Type I', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 1, u, 'PLANETARY', 'the whole planet'); },
  },
  { // 27.48 "capable of harnessing energy on a global scale."
    start: 27.3, title: 'Global Energy', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, gl = S.at('global');
      v.board(ctx, 'space');
      const cities = ['Istanbul', 'New York', 'Tokyo', 'London', 'Cairo', 'Delhi', 'Rio de Janeiro', 'Lagos', 'Beijing', 'Sydney', 'Mexico City', 'Moscow'];
      v.globe(ctx, W / 2, 460, 380, { rotate: [lerp(-20, 60, ease.inOut(tween(u, 0, 3.1))), 20], style: 'night', cities: cities.map((c, i) => ({ at: c, k: tween(u, 0.2 + i * 0.12, 0.5 + i * 0.12), color: GOLD })), routes: [{ from: 'New York', to: 'London', k: tween(u, 0.5, 1.5), color: GOLD, icon: 'dot' }, { from: 'Istanbul', to: 'Tokyo', k: tween(u, 0.8, 1.8), color: GOLD, icon: 'dot' }] });
      v.headline(ctx, 'on a *global* scale', W / 2, 960, 66, { at: gl - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 30.64 "Humanity could potentially reach this level"
    start: 30.5, title: 'How Close?', trans: 'cut', source: 'Sagan (1973) formula',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('reach');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 560, { w: 700, h: 420, ox: 350, oy: 360, at: 0, enter: 'drop', border: 10 }, c => gauge(c, k, 310, lerp(0, 0.72, ease.outCubic(tween(u, 0.1, 1.0))) + 0.28 * ease.inOut(tween(u, re, re + 1.2)) * 0.0));
      v.label(ctx, 'WE ARE HERE ≈ 0.7', 650, 140, 360, 330, tween(u, 0.9, 1.3), { color: RED, mono: true, size: 24 });
      v.headline(ctx, 'could we *reach* Type I?', W / 2, 820, 60, { at: re - 0.4 });
    },
  },
  { // 32.78 "between 2100 and 2300."
    start: 32.85, title: '2100–2300?', trans: 'push', source: 'Estimates vary',
    draw(ctx, u, S) {
      const { W, v } = S, a = S.at('2100'), b = S.at('2300');
      v.board(ctx, 'cream');
      const X = v.timeline(ctx, 80, 600, 780, 2000, 2400, tween(u, 0, 0.6), [{ y: 2026, text: 'Today', k: tween(u, 0.2, 0.5), color: '#9a9488' }, { y: 2100, text: 'Type I?', k: tween(u, a - 0.2, a + 0.2), color: RED }, { y: 2300, text: '', k: tween(u, b - 0.2, b + 0.2), color: RED }], { step: 20 });
      if (u > a) v.highlight(ctx, X(2100), 560, (X(2300) - X(2100)) * tween(u, a, b + 0.3), 80, 1);
      v.headline(ctx, 'maybe *2100–2300*', W / 2, 260, 72, { at: a - 0.3 });
    },
  },
  { // 36.28 "Type Two is a stellar civilization,"
    start: 36.1, title: 'Type II', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 2, u, 'STELLAR', 'the power of a star'); },
  },
  { // 38.78 "capable of harnessing the energy of an entire star,"
    start: 38.65, title: 'A Whole Star', trans: 'push', source: 'NASA',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('star');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 450); k.sun(ctx, 0, 0, 190, S.t, false); ctx.restore();
      S.fx.rays(ctx, W / 2, 450, u, { color: 'rgba(255,214,90,0.35)', alpha: 0.4 });
      v.counter(ctx, W / 2, 900, 0, 400, tween(u, st - 0.8, st + 0.5), { size: 90, suffix: ' TRILLION TW', label: 'the Sun’s total power (≈ 4 × 10^26 watts)', color: CREAM, hi: false });
    },
  },
  { // 42.10 "potentially using a Dyson Sphere."
    start: 41.9, title: 'Dyson Sphere', trans: 'cut', source: 'Freeman Dyson, Science, 1960',
    draw(ctx, u, S) {
      const { k, W, v } = S, dy = S.at('Dyson');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 450); dyson(ctx, k, 300, tween(u, 0, dy + 0.9, ease.linear), S.t); ctx.restore();
      v.label(ctx, 'DYSON SPHERE', 760, 100, 640, 260, tween(u, dy, dy + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 44.30 "This could take thousands of years."
    start: 44.2, title: 'Thousands of Years', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, th = S.at('thousands');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 400); dyson(ctx, k, 240, 1, S.t); ctx.restore();
      v.counter(ctx, W / 2, 860, 0, 1000, tween(u, th - 0.3, th + 0.8), { size: 110, suffix: 's', label: 'of years, maybe', color: CREAM, hi: false });
    },
  },
  { // 46.66 "Type Three is a galactic civilization,"
    start: 46.45, title: 'Type III', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 3, u, 'GALACTIC', 'a whole galaxy'); },
  },
  { // 49.38 "capable of harnessing energy across an entire galaxy."
    start: 49.2, title: 'A Whole Galaxy', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ga = S.at('galaxy');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 460); ctx.rotate(-0.25); galaxy(ctx, 400, S.t, 1, 4);
      for (let i = 0; i < 40; i++) { const a = tween(u, 0.2 + i * 0.05, 0.4 + i * 0.05); if (a <= 0) continue; const ang = i * 2.39996, d = 40 + Math.sqrt(i / 40) * 330; ctx.save(); ctx.translate(Math.cos(ang) * d, Math.sin(ang) * d * 0.62); ctx.scale(a * 0.06, a * 0.06); dyson(ctx, k, 300, 1, 0); ctx.restore(); }
      ctx.restore();
      v.headline(ctx, 'an entire *galaxy*', W / 2, 950, 70, { at: ga - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 52.54 "This might require hundreds of thousands"
    start: 52.4, title: 'How Long?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, hu = S.at('hundreds'), mi = S.at('millions');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 420, 0, u < mi ? 100000 : 1000000, tween(u, hu - 0.3, u < mi ? hu + 0.8 : mi + 0.6), { size: 140, suffix: '+', label: 'years' });
      v.headline(ctx, u < mi ? 'hundreds of *thousands*' : 'or even *millions*', W / 2, 760, 66, { at: u < mi ? hu - 0.2 : mi - 0.2 });
    },
  },
  { // 55.92 "or even millions of years."
    start: 55.75, title: 'Or Millions', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, mi = S.at('millions');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 420, 100000, 1000000, tween(u, mi - 0.2, mi + 0.6), { size: 140, suffix: '+', label: 'years' });
      v.headline(ctx, 'or even *millions*', W / 2, 760, 66, { at: mi - 0.3 });
    },
  },
  { // 57.66 "But the possibilities get even stranger."
    start: 57.55, title: 'Even Stranger', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, st = S.at('stranger');
      v.board(ctx, 'slate');
      ladder(ctx, S, { k: 1, ghostFrom: 4, dark: true, hi: 3 });
      v.label(ctx, 'LATER IDEAS · SPECULATIVE', 470, 120, 610, 400, tween(u, st - 0.4, st), { color: RED, mono: true, size: 24 });
      void W;
    },
  },
  { // 60.64 "Type Four is a hypothetical civilization"
    start: 60.5, title: 'Type IV', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 4, u, 'UNIVERSAL', 'hypothetical'); },
  },
  { // 62.76 "operating on the scale of an entire universe."
    start: 63.35, title: 'A Whole Universe', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, un = S.at('universe');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 450); universe(ctx, k, 320, S.t, 'ours', 3); ctx.globalAlpha = tween(u, 0.3, 1.8); dyson(ctx, k, 330, tween(u, 0.3, 2.5, ease.linear) * 0.6, S.t); ctx.restore();
      v.headline(ctx, 'an entire *universe*', W / 2, 940, 70, { at: un - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 66.92 "Type Five takes the concept further,"
    start: 66.75, title: 'Type V', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 5, u, 'MULTIVERSAL', 'many universes'); },
  },
  { // 69.64 "imagining access to multiple universes."
    start: 69.45, title: 'Many Universes', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, mu = S.at('multiple');
      v.board(ctx, 'space');
      const pts = [[470, 430, 170], [190, 220, 100], [760, 250, 110], [170, 700, 110], [780, 690, 100]];
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -S.t * 30; for (let i = 1; i < pts.length; i++) { const p = tween(u, 0.4 + i * 0.25, 0.8 + i * 0.25); if (p <= 0) continue; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(lerp(pts[0][0], pts[i][0], p), lerp(pts[0][1], pts[i][1], p)); ctx.stroke(); } ctx.restore();
      pts.forEach(([x, y, r], i) => { const p = ease.outBack(tween(u, 0.05 + i * 0.2, 0.4 + i * 0.2)); if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); universe(ctx, k, r, S.t + i, ['ours', 'strange', 'heavy', 'plain', 'dark'][i], i + 2); ctx.restore(); });
      v.headline(ctx, '*multiple* universes', W / 2, 940, 70, { at: mu - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 72.40 "Type Six explores the possibility"
    start: 72.25, title: 'Type VI', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 6, u, 'REALITY', 'rewriting the rules?'); },
  },
  { // 74.86 "of manipulating the fundamental structure of reality."
    start: 74.75, title: 'The Fabric of Reality', trans: 'marble',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('structure');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 440, { w: 640, h: 700, at: 0, enter: 'drop', border: 12, rot: 0.02 }, c => { c.save(); c.beginPath(); c.rect(-300, -330, 600, 660); c.clip(); ebruReality(c, -300, -330, 600, 660, tween(u, 0.2, st + 0.8), S.t);
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; const bend = tween(u, st - 0.3, st + 0.8); for (let i = -6; i <= 6; i++) { c.beginPath(); for (let j = -11; j <= 11; j++) { const x = i * 50 + Math.sin(j * 0.6 + S.t) * 30 * bend, y = j * 30; j > -11 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore(); });
      v.headline(ctx, 'the *structure* of reality', W / 2, 950, 60, { at: st - 0.4 });
      void k;
    },
  },
  { // 77.74 "And finally, Type Seven"
    start: 77.65, title: 'Type VII', trans: 'zoom',
    draw(ctx, u, S) { typeCard(ctx, S, 7, u, 'BEYOND', 'the last rung'); },
  },
  { // 79.90 "represents an extremely speculative civilization"
    start: 80.35, title: 'Extremely Speculative', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, sp = S.at('speculative');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 440, { w: 560, h: 640, at: 0, enter: 'drop', border: 10 }, c => { k.rect(c, -270, -310, 540, 620, '#f4eee0', k.P.ink, 3); c.lineWidth = 16; c.strokeStyle = k.P.gold; c.strokeRect(-220, -260, 440, 520); c.lineWidth = 3; c.strokeStyle = k.P.goldDeep; c.strokeRect(-200, -240, 400, 480); c.font = '700 26px PlexMono'; c.fillStyle = 'rgba(60,40,20,0.5)'; c.textAlign = 'center'; c.fillText('(nobody can draw this)', 0, 0); });
      k.stamp(ctx, 'SPECULATIVE', W / 2, 900, 80, tween(u, sp - 0.1, sp + 0.2), -0.07, RED);
    },
  },
  { // 82.64 "beyond our current understanding of existence."
    start: 82.5, title: 'Beyond Existence', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, ex = S.at('existence');
      v.board(ctx, 'space');
      point(ctx, W / 2, 450, lerp(120, 520, ease.inCubic(tween(u, 0.2, 3.6))), 1);
      v.headline(ctx, 'beyond *existence*', W / 2, 930, 72, { at: ex - 0.8, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 86.48 "But when could these civilizations become reality?"
    start: 86.35, title: 'When?', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, wh = S.at('when');
      v.board(ctx, 'grid');
      ladder(ctx, S, { k: 1, ghostFrom: 4, hi: -1 });
      v.headline(ctx, '*WHEN?*', W / 2, 160, 110, { at: wh - 0.1, font: v.FONT.block });
    },
  },
  { // 89.08 "For Types Four through Seven, nobody knows."
    start: 88.95, title: 'Nobody Knows', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, no = S.at('nobody');
      v.board(ctx, 'cork');
      [4, 5, 6, 7].forEach((i, j) => { const at = 0.05 + j * 0.15; v.cutout(ctx, 130 + j * 225, 420, { w: 200, h: 260, at, enter: 'slap', border: 8, rot: (j % 2 ? 0.05 : -0.05) }, c => { k.rect(c, -100, -130, 200, 260, '#f4eee0', k.P.ink, 3); c.save(); c.translate(0, -20); medallion(c, k, 70, i); c.restore(); c.font = '400 40px ArchivoBlack'; c.fillStyle = RED; c.textAlign = 'center'; c.fillText('???', 0, 100); }); });
      k.stamp(ctx, 'NOBODY KNOWS', W / 2, 760, 90, tween(u, no + 0.3, no + 0.6), -0.06, RED);
    },
  },
  { // 92.38 "They could be millions of years away,"
    start: 92.25, title: 'Millions of Years?', trans: 'push',
    draw(ctx, u, S) { threeAnswers(ctx, u, S, 92.25); },
  },
  { // 94.54 "physically impossible, or beyond anything science"
    start: 94.4, title: 'Impossible?', trans: 'cut',
    draw(ctx, u, S) { threeAnswers(ctx, u, S, 94.4); },
  },
  { // 96.60 "anything science can currently explain."
    start: 96.9, title: 'Beyond Science', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ex = S.at('explain');
      v.board(ctx, 'lapis');
      v.cutout(ctx, W / 2, 470, { w: 520, h: 560, at: 0, enter: 'drop', border: 12 }, c => { k.openBook(c, 0, 0, 480, 360, { cover: LAPIS }); c.font = '700 30px PlexMono'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('SCIENCE', -120, -120); c.fillText('???', 120, 0); });
      v.headline(ctx, 'beyond what we can *explain*', W / 2, 920, 58, { at: ex - 1.0, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 99.52 "And here's the most incredible part..."
    start: 99.4, title: 'The Incredible Part', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, inc = S.at('incredible');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, 330, 960, 220);
      ladder(ctx, S, { k: 1, dark: true, hi: 0 });
      v.headline(ctx, 'the most *incredible* part', W / 2, 120, 58, { at: inc - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 102.26 "Humanity hasn't even reached Type One."
    start: 102.1, title: 'Not Even Type I', trans: 'cut', source: 'Sagan (1973) formula',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('reached');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 560, { w: 700, h: 420, ox: 350, oy: 360, at: 0, enter: 'none', border: 10 }, c => gauge(c, k, 310, 0.72));
      v.circle(ctx, W / 2 - 130, 380, 90, 90, tween(u, re - 0.2, re + 0.4), RED, 10);
      k.stamp(ctx, 'NOT YET', W / 2, 860, 110, tween(u, re + 0.4, re + 0.7), -0.08, RED);
    },
  },
  { // 104.70 "Every legend has a beginning."
    start: 104.55, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => medallion(c, k, 80, 1), c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); dyson(c, k, 85, 1, S.t); }, c => medallion(c, k, 80, 3)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'gong', gain: 0.35 }, { t: 0.2, type: 'pop', gain: 0.3 }, { t: 0.4, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 0.6, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 1.7, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 3.4, type: 'sparkle', gain: 0.3 },
  { t: 5.35, type: 'drip', gain: 0.35 }, { t: 6.7, type: 'riser', gain: 0.25 },
  { t: 8.55, type: 'slam', gain: 0.45 }, { t: 8.75, type: 'stamp', gain: 0.5 },
  { t: 11.25, type: 'shutter', gain: 0.35 }, { t: 11.9, type: 'marker', gain: 0.4 },
  { t: 16.2, type: 'stamp', gain: 0.45 }, { t: 16.45, type: 'stamp', gain: 0.45, pitch: 1.1 }, { t: 16.65, type: 'stamp', gain: 0.45, pitch: 1.2 },
  { t: 18.4, type: 'slam', gain: 0.45 }, { t: 21.0, type: 'swish', gain: 0.3 }, { t: 22.0, type: 'counter', gain: 0.4 },
  { t: 24.6, type: 'slam', gain: 0.45 }, { t: 27.4, type: 'zoom', gain: 0.3 }, { t: 28.0, type: 'pin', gain: 0.3 }, { t: 28.6, type: 'pin', gain: 0.3, pitch: 1.2 },
  { t: 30.6, type: 'clank', gain: 0.3 }, { t: 31.5, type: 'tick', gain: 0.3 },
  { t: 32.9, type: 'swish', gain: 0.3 }, { t: 33.2, type: 'pin', gain: 0.35 }, { t: 34.6, type: 'marker', gain: 0.4 },
  { t: 36.2, type: 'slam', gain: 0.45 }, { t: 38.7, type: 'fire', gain: 0.3 }, { t: 40.4, type: 'counter', gain: 0.35 },
  { t: 41.95, type: 'clank', gain: 0.3 }, { t: 42.5, type: 'clank', gain: 0.3, pitch: 1.2 }, { t: 43.1, type: 'sparkle', gain: 0.35 },
  { t: 44.3, type: 'counter', gain: 0.35 },
  { t: 46.55, type: 'slam', gain: 0.45 }, { t: 49.3, type: 'zoom', gain: 0.3 }, { t: 50.5, type: 'sparkle', gain: 0.3 },
  { t: 52.5, type: 'counter', gain: 0.4 }, { t: 55.9, type: 'ding', gain: 0.35 },
  { t: 57.6, type: 'reverse', gain: 0.3 }, { t: 58.9, type: 'gong', gain: 0.35 },
  { t: 60.6, type: 'slam', gain: 0.45 }, { t: 63.4, type: 'zoom', gain: 0.3 }, { t: 65.0, type: 'sparkle', gain: 0.3 },
  { t: 66.85, type: 'slam', gain: 0.45 }, { t: 69.5, type: 'bubble', gain: 0.35 }, { t: 70.3, type: 'pop', gain: 0.3 },
  { t: 72.35, type: 'slam', gain: 0.45 }, { t: 74.8, type: 'drip', gain: 0.35 }, { t: 76.2, type: 'glitch', gain: 0.3 },
  { t: 77.75, type: 'slam', gain: 0.5 }, { t: 80.4, type: 'paper', gain: 0.35 }, { t: 81.3, type: 'stamp', gain: 0.5 },
  { t: 82.6, type: 'riser', gain: 0.3 }, { t: 85.0, type: 'hit', gain: 0.4 },
  { t: 86.4, type: 'swish', gain: 0.3 }, { t: 86.6, type: 'stamp', gain: 0.4 },
  { t: 89.0, type: 'slam', gain: 0.35 }, { t: 89.2, type: 'slam', gain: 0.35, pitch: 1.1 }, { t: 89.35, type: 'slam', gain: 0.35, pitch: 1.2 }, { t: 89.5, type: 'slam', gain: 0.35, pitch: 1.3 }, { t: 91.0, type: 'stamp', gain: 0.5 },
  { t: 92.6, type: 'marker', gain: 0.4 }, { t: 94.9, type: 'marker', gain: 0.4, pitch: 1.1 }, { t: 96.1, type: 'page', gain: 0.35 }, { t: 96.3, type: 'marker', gain: 0.4, pitch: 1.2 },
  { t: 99.45, type: 'reverse', gain: 0.3 }, { t: 100.4, type: 'pin', gain: 0.35 },
  { t: 102.2, type: 'clank', gain: 0.3 }, { t: 103.6, type: 'marker', gain: 0.45 }, { t: 103.9, type: 'stamp', gain: 0.55 },
  { t: 104.7, type: 'strum', gain: 0.45 }, { t: 105.6, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 84, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 8.5, mood: 'intro' }, { from: 8.5, to: 18.3, mood: 'groove' }, { from: 18.3, to: 36.1, mood: 'drive' },
    { from: 36.1, to: 57.55, mood: 'triumph' }, { from: 57.55, to: 86.35, mood: 'tense' }, { from: 86.35, to: 99.4, mood: 'groove' },
    { from: 99.4, to: 104.55, mood: 'sad' }, { from: 104.55, to: 109.2, mood: 'end' },
  ],
};
