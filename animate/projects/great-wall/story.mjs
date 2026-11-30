// "How the Great Wall Started" — OTTOMAN VOX: the Warring States' rammed-earth
// walls, Qin Shi Huang joining them after unifying China, centuries of
// dynasties rebuilding, and the Ming brick sections tourists see today.
// Ottoman-miniature cutouts on a Vox research board: real maps with the rival
// states, a dynasty timeline, rammed earth, Ming bricks.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Warring States period (475–221 BC): states such as Qi, Yan, Zhao, Wei and
//   Qin built walls, mostly of rammed earth.
// - 221 BC: Qin Shi Huang unified China and had walls joined and extended
//   (the voice-over says "around 220 BC").
// - Later dynasties (Han, Northern dynasties, Sui, Jin, Ming…) rebuilt and
//   extended walls; the Han pushed them west towards Dunhuang.
// - Most famous tourist sections (Badaling, Mutianyu) are Ming (1368–1644)
//   brick and stone.
// - 2012 national survey: all walls together about 21,196 km.
// Sources: UNESCO World Heritage (The Great Wall); Britannica.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Great Wall Started',
  slug: 'great-wall-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 51.3,
  voice: 'voice.mp3',
  seed: 157,
  captionChars: 18,
  hook: { text: 'Not built by *ONE* emperor', label: 'THE GREAT WALL', until: 5.7, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 48.6 },
  freezes: [{ t: 42.0, dur: 0.85, label: 'NOT ONE EMPEROR.', y: 0.26 }],
};

// ---------- the cast ----------
const EMPEROR = { robe: '#1d1a17', robeP: 'cintamani', robePc: '#c9a227', inner: '#c4371f', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'long', beardColor: '#2a1c12', mustache: true };
const BUILDERS = [
  { robe: '#8a6a48', inner: '#e4ddcc', sash: '#3a2a20', hat: 'cap', hatColor: '#3a2a20', beard: 'none' },
  { robe: '#5a6b4a', inner: '#e4ddcc', sash: '#3a2a20', hat: 'cap', hatColor: '#c9a35a', beard: 'short' },
  { robe: '#4a5a6a', inner: '#e4ddcc', sash: '#c4371f', hat: 'cap', hatColor: '#3a2a20', beard: 'none', mustache: true },
  { robe: '#7a2e22', inner: '#e4ddcc', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'short' },
  { robe: '#2f4a6b', inner: '#e4ddcc', sash: '#3a2a20', hat: 'cap', hatColor: '#c9a35a', beard: 'none' },
  { robe: '#6b5a3a', inner: '#e4ddcc', sash: '#3d8458', hat: 'cap', hatColor: '#3a2a20', beard: 'long', beardColor: '#cfc6b4' },
];
const TOURISTS = [
  { robe: '#c4371f', inner: '#f8f2e2', sash: '#20408f', hat: 'cap', hatColor: '#f2b705', beard: 'none' },
  { robe: '#2f6fb3', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#26221e', beard: 'short' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#c4371f', beard: 'none' },
];
const RED = '#d7342a', STONE = '#b9b2a3', STONE_D = '#8a8274', EARTH = '#c9a26a', EARTH_D = '#9a7a4a', JADE = '#3d8458';

// ---------- props drawn for this story ----------
// The wall snaking over green peaks, with watchtowers. Drawn in w×h from (0,0).
// k01 draws the wall along its length (0..1).
function wallScene(c, k, w, h, t, k01 = 1, o = {}) {
  const P = k.P;
  if (o.sky !== false) { k.goldSky(c, 0, 0, w, h * 0.5, t); }
  const peaks = (y0, col, seed, amp) => { const R = rng(seed); c.beginPath(); c.moveTo(0, h); c.lineTo(0, y0); for (let x = 0; x <= w; x += 60) c.quadraticCurveTo(x + 30, y0 - amp * (0.5 + R() * 0.8), x + 60, y0 + (R() - 0.5) * 30); c.lineTo(w, h); c.closePath(); k.fillStroke(c, col, P.ink, 2); };
  peaks(h * 0.42, '#9cb46c', 3, h * 0.12); peaks(h * 0.58, '#6d7d39', 7, h * 0.14); peaks(h * 0.75, '#3d6b4f', 11, h * 0.1);
  const pts = []; for (let i = 0; i <= 60; i++) { const f = i / 60; pts.push([f * w, h * (0.6 + 0.14 * Math.sin(f * 7.5) - 0.08 * Math.cos(f * 3.1))]); }
  const n = Math.max(2, Math.floor(pts.length * clamp(k01)));
  const seg = pts.slice(0, n);
  c.beginPath(); seg.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = 30; c.strokeStyle = P.ink; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.lineWidth = 24; c.strokeStyle = o.earth ? EARTH : STONE; c.stroke();
  // crenellations
  for (let i = 0; i < seg.length - 1; i++) { const [x, y] = seg[i]; k.rect(c, x - 4, y - 24, 9, 12, o.earth ? EARTH_D : STONE_D, P.ink, 1.2); }
  // watchtowers
  if (!o.earth) for (const i of [8, 22, 37, 52]) if (i < seg.length) { const [x, y] = seg[i]; k.rect(c, x - 22, y - 52, 44, 44, STONE, P.ink, 2.5); k.rect(c, x - 26, y - 60, 52, 10, STONE_D, P.ink, 2); k.rect(c, x - 6, y - 36, 12, 18, '#3a3530', null); }
}
// The first emperor's crown (mianguan): a flat board with bead strings, drawn on a figure's head.
function mianguan(c, k, s, f = 1) {
  const P = k.P; c.save(); c.scale(s * f, s); c.translate(0, -280); c.scale(1.35, 1.35);
  k.rect(c, -30, -36, 64, 8, '#1d1a17', P.ink, 1.4); k.rect(c, -6, -30, 18, 14, '#1d1a17', P.ink, 1);
  for (const x of [-26, -16, 22, 30]) { c.beginPath(); c.moveTo(x, -28); c.lineTo(x, -6); k.stroke(c, '#c9a227', 1.2); for (let y = -24; y < -6; y += 5) k.circle(c, x, y, 1.6, '#c4371f', null); }
  c.restore();
}
// A rammed-earth wall section in a wooden frame with a worker pounding. Base (0,0), ~ 520·s wide.
function rammedEarth(c, k, s = 1, t = 0, layers = 4) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 0; i < layers; i++) { k.rect(c, -220, -40 - i * 40, 440, 40, i % 2 ? EARTH : '#d4b07a', P.ink, 2); for (let j = 0; j < 12; j++) k.circle(c, -200 + j * 36, -20 - i * 40, 2, EARTH_D, null); }
  const top = -40 * layers;
  k.rect(c, -240, top - 80, 20, 80 + 40 * layers, '#7a4f2a', P.ink, 2.5); k.rect(c, 220, top - 80, 20, 80 + 40 * layers, '#7a4f2a', P.ink, 2.5);
  k.rect(c, -240, top - 60, 480, 18, '#a8703f', P.ink, 2.5); k.rect(c, -240, top - 30, 480, 18, '#a8703f', P.ink, 2.5);
  const up = Math.abs(Math.sin(t * 5));
  k.figure(c, 40, top, { ...BUILDERS[0], s: 1.2, armF: [-2.4 + up * 0.8, 0.2], armB: [-2.2 + up * 0.8, 0.3], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(0, 120); k.stroke(cc, '#7a4f2a', 8); k.rect(cc, -18, 110, 36, 24, '#5a3b26', P.ink, 2); } });
  c.restore();
}
// A wall of grey Ming bricks with maker's stamps. Drawn in w×h.
function bricks(c, k, w, h) {
  const P = k.P;
  c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, w, h);
  const bw = 120, bh = 50, R = rng(5);
  for (let r = 0; r * bh < h; r++) for (let q = -1; q * bw < w; q++) {
    const x = q * bw + (r % 2 ? bw / 2 : 0), y = r * bh, g = Math.round(130 + R() * 40);
    c.fillStyle = `rgb(${g},${g - 4},${g - 10})`; c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    if (R() < 0.25) { c.strokeStyle = 'rgba(40,30,20,0.6)'; c.lineWidth = 2; c.strokeRect(x + bw / 2 - 18, y + 12, 36, 26); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + bw / 2 - 12, y + 18 + i * 7); c.lineTo(x + bw / 2 + 12, y + 18 + i * 7); c.stroke(); } }
  }
}

export const scenes = [
  { // 0.02 "What if I told you the Great Wall of China…"
    start: 0, title: 'The Great Wall',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gw = S.at('Great');
      v.board(ctx, 'slate');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 2.45)), W / 2, 380);
      v.cutout(ctx, W / 2, 430, { w: 900, h: 640, at: -0.12, enter: 'slap', border: 13, rot: -0.02 }, c => { c.translate(-450, -320); wallScene(c, k, 900, 640, S.t, 1); });
      v.label(ctx, 'THE GREAT WALL', 720, 60, 520, 260, tween(u, gw - 0.1, gw + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.20 "…wasn't built by just one emperor?"
    start: 2.45, title: 'One Emperor?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, on = S.at('one'), em = S.at('emperor');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 1040, { w: 360, h: 700, ox: 180, oy: 680, at: 0, enter: 'up', border: 11 }, c => { k.figure(c, 0, 0, { ...EMPEROR, s: 2.2, armF: [-0.6, 1.0], look: 0.1 }); mianguan(c, k, 2.2); });
      v.headline(ctx, 'just *one*?', W / 2, 160, 90, { at: on - 0.2, font: v.FONT.block });
      v.cross(ctx, W / 2, 160, 140, tween(u, em + 0.2, em + 0.6));
    },
  },
  { // 5.84 "More than 2,000 years ago, China was divided into rival states."
    start: 5.7, title: 'Rival States', trans: 'zoom', source: 'Natural Earth; Warring States, 475–221 BC',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('2,000'), di = S.at('divided'), ri = S.at('rival');
      const STATES = [[108.9, 34.3, 'Qin'], [114.5, 37.0, 'Zhao'], [116.4, 39.9, 'Yan'], [118.3, 36.6, 'Qi'], [112.5, 30.4, 'Chu'], [113.8, 35.2, 'Wei'], [113.1, 34.0, 'Han']];
      S.cam(lerp(1.1, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [113, 35], span: 22, detail: '50m', highlight: { China: P.ochreLight } });
      const cols = [RED, P.lapis, JADE, '#d6973a', '#6b2a6b', '#2a9c93', '#8e2414'];
      STATES.forEach(([lon, lat, name], i) => { const at = di - 0.2 + i * 0.12; if (u < at) return; const [x, y] = pr([lon, lat]), p = ease.outBack(clamp((u - at) / 0.35)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fillStyle = cols[i]; ctx.fill(); ctx.globalAlpha = 1; ctx.font = v.FONT.head(32); ctx.fillStyle = v.VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, 0, 0); ctx.restore(); });
      v.counter(ctx, W / 2, 120, 0, 2000, tween(u, yr - 0.3, yr + 0.6), { size: 90, suffix: '+ years ago', comma: true });
      v.headline(ctx, '*rival* states', W / 2, 990, 56, { at: ri - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 10.58 "Each built defensive walls to protect its territory."
    start: 9.9, title: 'Rammed Earth', trans: 'push', source: 'Early walls: tamped (rammed) earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bu = S.at('built'), de = S.at('defensive'), te = S.at('territory');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4)), W / 2, 560);
      v.cutout(ctx, W / 2, 900, { w: 620, h: 600, ox: 310, oy: 560, at: 0, enter: 'up', border: 11 }, c => rammedEarth(c, k, 1.15, S.t, Math.min(5, 2 + Math.floor(tween(u, 0, 3.5) * 3))));
      v.label(ctx, 'RAMMED EARTH', 760, 160, 520, 620, tween(u, de - 0.1, de + 0.4), { color: RED, mono: true, size: 24 });
      v.headline(ctx, 'to protect their *territory*', W / 2, 1010, 46, { at: te - 0.2, maxW: 880 });
      void bu;
    },
  },
  { // 14.34 "Then, around 220 BC,…"
    start: 13.95, title: 'c. 220 BC', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('220');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 420, 0, 220, tween(u, 0.1, yr + 0.6), { size: 140, prefix: 'c. ', suffix: ' BC', comma: false });
      v.headline(ctx, 'China is *unified*', W / 2, 700, 60, { at: yr + 0.6 });
    },
  },
  { // 17.02 "…Qin Shi Huang unified China…"
    start: 16.9, title: 'Qin Shi Huang', trans: 'push', source: 'First Emperor of Qin, 221–210 BC',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, qi = S.at('Qin'), un = S.at('unified');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.5)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Qin Shi Huang (later portrait)', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h - 10); k.figure(c, 0, 0, { ...EMPEROR, s: 2.6, armF: [-0.6, 1.0] }); mianguan(c, k, 2.6); c.restore(); });
      v.label(ctx, 'FIRST EMPEROR', 780, 240, 440, 330, tween(u, qi - 0.1, qi + 0.4), { color: v.VP.ink, size: 28 });
      k.stamp(ctx, 'UNIFIED', 780, 900, 58, tween(u, un, un + 0.35), -0.14, RED);
    },
  },
  { // 19.60 "…and ordered many of these existing walls to be connected and extended."
    start: 19.4, title: 'Connected', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('existing'), co = S.at('connected'), et = S.at('extended');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [110, 39], span: 30, detail: '50m', highlight: { China: P.ochreLight } });
      const LINE = [[100.5, 38.8], [104.0, 38.0], [106.5, 38.6], [109.5, 40.6], [112.5, 40.9], [115.0, 40.6], [118.0, 40.4], [121.5, 41.2], [124.0, 41.8]];
      const xy = LINE.map(p => pr(p));
      const join = tween(u, co - 0.4, co + 0.4), ext = tween(u, et - 0.2, et + 0.8);
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 1; i < xy.length - 1; i++) { const [x0, y0] = xy[i], [x1, y1] = xy[i + 1]; const gap = (1 - join) * 0.25; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, gap), lerp(y0, y1, gap)); ctx.lineTo(lerp(x0, x1, 1 - gap), lerp(y0, y1, 1 - gap)); ctx.strokeStyle = P.ink; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = EARTH; ctx.lineWidth = 9; ctx.stroke(); }
      if (ext > 0) { const pts = [xy[1], xy[0]]; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(lerp(pts[0][0], pts[1][0], ext), lerp(pts[0][1], pts[1][1], ext)); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.stroke(); }
      ctx.restore();
      v.label(ctx, 'SEPARATE WALLS', 300, 140, xy[3][0], xy[3][1], tween(u, ex - 0.1, ex + 0.4), { mono: true, size: 22 });
      v.label(ctx, 'CONNECTED', 700, 860, xy[6][0], xy[6][1], tween(u, co + 0.2, co + 0.6), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      v.label(ctx, 'EXTENDED', 200, 860, xy[0][0], xy[0][1], tween(u, et + 0.3, et + 0.7), { color: RED, mono: true, size: 22 });
    },
  },
  { // 23.78 "But the wall didn't stop there."
    start: 23.65, title: "It Didn't Stop", trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('stop'), 0.05, 0.3);
      v.chapter(ctx, 2, 'It didn’t *stop*', tween(u, 0, 1.2));
    },
  },
  { // 26.30 "For centuries, different Chinese dynasties…"
    start: 25.95, title: 'Dynasty After Dynasty', trans: 'push', source: 'Britannica',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ce = S.at('centuries'), dy = S.at('dynasties');
      v.board(ctx, 'grid');
      const X0 = 80, X1 = 860, X = yr => X0 + (yr + 221) / (1644 + 221) * (X1 - X0), Y = 560;
      ctx.save(); ctx.strokeStyle = v.VP.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(X1, Y); ctx.stroke(); ctx.restore();
      const D = [[-221, -206, 'QIN', RED], [-206, 220, 'HAN', P.lapis], [386, 577, 'N. DYNASTIES', JADE], [581, 618, 'SUI', '#d6973a'], [1115, 1234, 'JIN', '#6b2a6b'], [1368, 1644, 'MING', '#c9a227']];
      D.forEach(([a, b, txt, col], i) => { const at = ce - 0.4 + i * 0.25; if (u < at) return; const p = ease.outBack(clamp((u - at) / 0.4)); ctx.save(); ctx.fillStyle = col; ctx.fillRect(X(a), Y - 50 * p, Math.max(10, X(b) - X(a)), 100 * p); ctx.restore(); ctx.save(); ctx.translate((X(a) + X(b)) / 2, Y + (i % 2 ? -100 : 100)); ctx.font = v.FONT.mono(22); ctx.fillStyle = v.VP.ink; ctx.textAlign = 'center'; ctx.globalAlpha = p; ctx.fillText(txt, 0, 0); ctx.restore(); });
      ctx.font = v.FONT.mono(24); ctx.fillStyle = v.VP.inkSoft; ctx.textAlign = 'left'; ctx.fillText('221 BC', X0, Y + 170); ctx.textAlign = 'right'; ctx.fillText('AD 1644', X1, Y + 170); ctx.textAlign = 'left';
      v.headline(ctx, 'many *dynasties*', W / 2, 190, 62, { at: dy - 0.2 });
    },
  },
  { // 28.74 "…continued rebuilding and expanding it."
    start: 28.6, title: 'Rebuilding', trans: 'slide', source: 'Han walls reached towards Dunhuang (Gobi)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('rebuilding'), ex = S.at('expanding');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 860, h: 520, at: 0, enter: 'drop', border: 10 }, c => { c.translate(-430, -260); wallScene(c, k, 860, 520, S.t, lerp(0.35, 1, tween(u, re - 0.3, ex + 0.8))); });
      BUILDERS.slice(0, 4).forEach((b, i) => v.cutout(ctx, 140 + i * 220, 1050, { w: 200, h: 380, ox: 100, oy: 360, at: re - 0.4 + i * 0.12, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...b, s: 1.15, armF: [lerp(-1.6, -0.6, Math.abs(Math.sin(S.t * 5 + i))), 0.4], hold: i % 2 ? cc => k.rect(cc, -22, -14, 44, 22, STONE_D, P.ink, 1.5) : null })));
      v.label(ctx, 'EXPANDING WEST', 220, 80, 300, 260, tween(u, ex, ex + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 32.02 "The famous sections tourists visit today…"
    start: 31.8, title: 'Badaling Today', trans: 'push', source: 'Badaling, near Beijing',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, to = S.at('tourists'), td = S.at('today');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 470, 860, 620, { rot: 0.02, at: 0, enter: 'drop', caption: 'Badaling section, near Beijing', print: { mode: 'color', cell: 6 } }, (c, w, h) => { wallScene(c, k, w, h, S.t, 1); });
      TOURISTS.forEach((tt, i) => v.cutout(ctx, 220 + i * 260, 1050, { w: 220, h: 400, ox: 110, oy: 380, at: to - 0.3 + i * 0.12, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...tt, s: 1.25, face: i % 2 ? -1 : 1, armF: i === 1 ? [-1.6, -0.2] : [-0.3, 0.8], hold: i === 1 ? cc => k.rect(cc, -12, -20, 24, 34, '#1d1a17', P.ink, 1.5) : null, mood: 'happy' })));
      v.label(ctx, 'TOURISTS TODAY', 780, 80, 640, 300, tween(u, td - 0.2, td + 0.3), { color: RED, mono: true, size: 22 });
    },
  },
  { // 34.62 "…were mostly built during the Ming dynasty,…"
    start: 34.4, title: 'Ming Bricks', trans: 'zoom', source: 'Ming dynasty brick and stone',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mi = S.at('Ming'), mo = S.at('mostly');
      v.board(ctx, 'slate');
      S.cam(lerp(1.15, 1.0, tween(u, 0, 2.4, ease.inOut)), W / 2, 500);
      v.photo(ctx, W / 2, 480, 780, 700, { rot: -0.02, at: 0, enter: 'drop', caption: 'Ming bricks with makers’ stamps', print: false }, (c, w, h) => bricks(c, k, w, h));
      v.circle(ctx, W / 2 + 60, 440, 80, 50, tween(u, mo, mo + 0.4), RED, 7);
      v.headline(ctx, 'the *Ming* dynasty', W / 2, 980, 60, { at: mi - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 37.00 "…between 1368 and 1644."
    start: 36.9, title: '1368–1644', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, a = S.at('1368'), b = S.at('1644');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 330, 1300, 1368, tween(u, a - 0.3, a + 0.4), { size: 150, comma: false });
      v.counter(ctx, W / 2, 620, 1368, 1644, tween(u, b - 0.4, b + 0.5), { size: 150, comma: false, hi: v.VP.red });
      v.headline(ctx, '276 years of *building*', W / 2, 920, 52, { at: b + 0.2 });
    },
  },
  { // 39.70 "So the Great Wall wasn't one emperor's creation,…"
    start: 39.65, title: 'Not One Emperor', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wa = S.at("wasn't"), cr = S.at('creation');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 1040, { w: 360, h: 700, ox: 180, oy: 680, at: 0, enter: 'drop', border: 11 }, c => { k.figure(c, 0, 0, { ...EMPEROR, s: 2.2, armF: [-0.6, 1.0] }); mianguan(c, k, 2.2); });
      v.cross(ctx, W / 2, 620, 220, tween(u, wa + 0.3, wa + 0.8));
      v.headline(ctx, 'not *one* emperor', W / 2, 150, 66, { at: cr - 0.3 });
    },
  },
  { // 43.94 "…it was the work of generations."
    start: 43.85, title: 'Generations', trans: 'zoom', source: '2012 survey: ~21,196 km of walls in all',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('work'), ge = S.at('generations');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.2, 1.0, tween(u, 0, 2.6, ease.inOut)), W / 2, 560);
      for (let i = 0; i < 18; i++) { const gx = i % 6, gy = Math.floor(i / 6), at = wo - 0.5 + (Math.abs(gx - 2.5) + gy) * 0.07; v.cutout(ctx, 100 + gx * 148, 340 + gy * 240, { w: 130, h: 230, ox: 65, oy: 220, at, enter: 'pop', border: 5 }, c => k.figure(c, 0, 0, { ...BUILDERS[i % BUILDERS.length], s: 0.72, face: i % 2 ? 1 : -1, armF: [-1.2, 0.5], hold: i % 3 === 0 ? cc => k.rect(cc, -16, -10, 32, 16, STONE_D, P.ink, 1.2) : null })); }
      v.headline(ctx, 'the work of *generations*', W / 2, 1010, 48, { at: ge - 0.2, maxW: 880 });
      v.label(ctx, '≈ 21,196 KM OF WALLS', W / 2, 110, W / 2, 200, tween(u, ge + 0.3, ge + 0.7), { color: RED, mono: true, size: 22 });
    },
  },
  { // 46.90 outro: "Every legend has a beginning."
    start: 46.75, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => rammedEarth(c, k, 0.3, 0, 3), c => { c.translate(-95, -190); wallScene(c, k, 190, 180, 0, 1, { sky: false }); }, c => { c.translate(0, -10); k.figure(c, 0, 0, { ...EMPEROR, s: 0.55 }); mianguan(c, k, 0.55); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'wind', gain: 0.3 }, { t: 1.5, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'swish', gain: 0.3 }, { t: 3.7, type: 'pop', gain: 0.35 }, { t: 4.6, type: 'marker', gain: 0.45 }, { t: 4.7, type: 'buzzer', gain: 0.25 },
  { t: 5.8, type: 'whoosh', gain: 0.3 }, { t: 6.2, type: 'counter', gain: 0.4 }, { t: 8.0, type: 'pin', gain: 0.35 }, { t: 8.15, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 8.3, type: 'pin', gain: 0.35, pitch: 0.9 }, { t: 9.0, type: 'marker', gain: 0.35 },
  { t: 10.0, type: 'swish', gain: 0.3 }, { t: 10.6, type: 'knock', gain: 0.4 }, { t: 11.2, type: 'knock', gain: 0.4 }, { t: 11.8, type: 'knock', gain: 0.4 }, { t: 12.4, type: 'marker', gain: 0.35 },
  { t: 14.0, type: 'counter', gain: 0.45 }, { t: 15.9, type: 'ding', gain: 0.35 },
  { t: 17.0, type: 'scan', gain: 0.35 }, { t: 17.2, type: 'gong', gain: 0.35 }, { t: 17.85, type: 'stamp', gain: 0.55 },
  { t: 19.5, type: 'whoosh', gain: 0.3 }, { t: 20.6, type: 'marker', gain: 0.35 }, { t: 21.4, type: 'clank', gain: 0.4 }, { t: 22.0, type: 'marker', gain: 0.4 }, { t: 22.6, type: 'slide', gain: 0.35 },
  { t: 23.8, type: 'reverse', gain: 0.3 }, { t: 24.86, type: 'hit', gain: 0.5 },
  { t: 26.0, type: 'swish', gain: 0.3 }, { t: 26.4, type: 'pop', gain: 0.35 }, { t: 26.65, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 26.9, type: 'pop', gain: 0.35, pitch: 0.9 }, { t: 27.15, type: 'pop', gain: 0.35, pitch: 1.3 }, { t: 28.3, type: 'marker', gain: 0.35 },
  { t: 28.7, type: 'swish', gain: 0.3 }, { t: 29.4, type: 'knock', gain: 0.35 }, { t: 30.0, type: 'knock', gain: 0.35 }, { t: 30.5, type: 'marker', gain: 0.35 },
  { t: 31.9, type: 'scan', gain: 0.35 }, { t: 32.8, type: 'crowd', gain: 0.3 }, { t: 33.4, type: 'shutter', gain: 0.35 },
  { t: 34.5, type: 'zoom', gain: 0.3 }, { t: 34.7, type: 'marker', gain: 0.4 }, { t: 35.9, type: 'gong', gain: 0.3 },
  { t: 37.0, type: 'counter', gain: 0.4 }, { t: 38.3, type: 'counter', gain: 0.4, pitch: 1.2 }, { t: 39.2, type: 'ding', gain: 0.35 },
  { t: 39.8, type: 'swish', gain: 0.3 }, { t: 41.8, type: 'marker', gain: 0.45 },
  { t: 43.95, type: 'zoom', gain: 0.3 }, { t: 44.2, type: 'pop', gain: 0.35 }, { t: 44.5, type: 'crowd', gain: 0.35 }, { t: 45.3, type: 'applause', gain: 0.3 },
  { t: 46.95, type: 'strum', gain: 0.45 }, { t: 47.7, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 13.95, mood: 'groove' }, { from: 13.95, to: 23.65, mood: 'drive' },
    { from: 23.65, to: 25.95, mood: 'tense' }, { from: 25.95, to: 39.65, mood: 'groove' }, { from: 39.65, to: 46.75, mood: 'triumph' }, { from: 46.75, to: 51.3, mood: 'end' },
  ],
};
