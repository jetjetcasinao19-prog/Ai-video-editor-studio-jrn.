// "How Photography Started" — OTTOMAN VOX: from the camera obscura (described
// by Ibn al-Haytham) to Niépce's View from the Window at Le Gras, his
// partnership with Daguerre and the 1839 announcement. Ottoman-miniature
// cutouts on a Vox research board: a pinhole diagram, a grainy heliograph,
// a daguerreotype, a world map, a camera line-up.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Camera obscura: known since antiquity; Ibn al-Haytham described it in his
//   Book of Optics (c. 1021). It projects an upside-down image but cannot keep it.
// - 1826 or 1827: Joseph Nicéphore Niépce, View from the Window at Le Gras
//   (Saint-Loup-de-Varennes, France): pewter plate coated with bitumen of
//   Judea, exposure of many hours (estimates range from about 8 hours to days).
//   He called the process heliography ("sun drawing").
// - 1829: Niépce partnered with Louis Daguerre (Niépce died in 1833).
// - 1839: the daguerreotype (silvered copper plate) was announced at the
//   French Academy of Sciences, Paris; France released it to the world.
// Sources: Harry Ransom Center (University of Texas); Britannica.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Photography Started',
  slug: 'photography-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 67.2,
  voice: 'voice.mp3',
  seed: 167,
  captionChars: 18,
  hook: { text: 'The first photo took *HOURS*', label: 'PHOTOGRAPHY', until: 4.9, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 64.5 },
  freezes: [{ t: 33.6, dur: 0.85, label: 'THE OLDEST SURVIVING PHOTO.', y: 0.26 }],
};

// ---------- the cast ----------
const NIEPCE = { robe: '#2a2a30', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#6b5a4a', beard: 'none' };
const DAGUERRE = { robe: '#3a2a20', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#2a1c12', beard: 'none', mustache: true };
const HAYTHAM = { robe: '#20408f', inner: '#ecd57a', sash: '#c9a227', hat: 'turban', hatColor: '#f8f2e2', beard: 'long', beardColor: '#cfc6b4' };
const CROWD = ['#2f4a6b', '#26221e', '#5a3b26', '#3d4a3a', '#4a3a5a', '#2f3a4a', '#7a2e22'];
const RED = '#d7342a', WOOD = '#8a5a34', WOOD_D = '#5a3b26', BRASS = '#c9a227', SEPIA = '#c9b48a', SILVER = '#c9cdd0';

// ---------- props drawn for this story ----------
// A wooden box camera with a brass lens and bellows. Centre (0,0), ~ 480·s wide.
function boxCamera(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -220, -150, 240, 300, WOOD, P.ink, 4);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-220, -140 + i * 52); c.lineTo(20, -140 + i * 52); k.stroke(c, 'rgba(60,30,10,0.3)', 2); }
  k.rect(c, -200, -130, 30, 30, BRASS, P.ink, 2); k.rect(c, -20, 110, 30, 30, BRASS, P.ink, 2);
  for (let i = 0; i < 5; i++) { const x = 20 + i * 30, hh = 120 - i * 12; c.beginPath(); c.moveTo(x, -hh); c.lineTo(x + 30, -(hh - 12)); c.lineTo(x + 30, hh - 12); c.lineTo(x, hh); c.closePath(); k.fillStroke(c, i % 2 ? '#3a2a20' : '#4a3a2c', P.ink, 2); }
  k.rect(c, 170, -70, 40, 140, WOOD_D, P.ink, 3);
  c.beginPath(); c.ellipse(240, 0, 34, 60, 0, 0, TAU); k.fillStroke(c, BRASS, P.ink, 3);
  c.beginPath(); c.ellipse(244, 0, 22, 42, 0, 0, TAU); k.fillStroke(c, '#2a3040', P.ink, 2);
  c.beginPath(); c.ellipse(238, -12, 8, 14, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill();
  if (o.legs) for (const sd of [-1, 0, 1]) { c.beginPath(); c.moveTo(-90, 150); c.lineTo(-90 + sd * 120, 420); k.stroke(c, WOOD_D, 10); }
  c.restore();
}
// A smartphone with a camera viewfinder. Centre (0,0), ~ 240·s wide.
function phone(c, k, s = 1, flash = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-120, -230, 240, 460, 30); k.fillStroke(c, '#1d1a17', P.ink, 3);
  c.beginPath(); c.roundRect(-106, -200, 212, 380, 14); c.fillStyle = '#9fc8d8'; c.fill();
  c.save(); c.beginPath(); c.roundRect(-106, -200, 212, 380, 14); c.clip(); c.fillStyle = '#6d7d39'; c.fillRect(-106, 40, 212, 140); k.sun(c, 40, -100, 30, 0, false); c.restore();
  k.circle(c, 0, 200, 18, '#f4f1e8', P.ink, 2);
  if (flash > 0) { c.save(); c.globalAlpha = flash; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-106, -200, 212, 380, 14); c.fill(); c.restore(); }
  c.restore();
}
// A clock face with spinning hands. Centre (0,0), radius r; turns = hours passed.
function clock(c, k, r, turns) {
  const P = k.P;
  k.circle(c, 0, 0, r, '#f4f1e8', P.ink, 6); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8); c.lineTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92); k.stroke(c, P.ink, 5); }
  const ah = turns / 12 * TAU, am = turns * TAU;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ah) * r * 0.5, -Math.cos(ah) * r * 0.5); k.stroke(c, P.ink, 10);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(am) * r * 0.78, -Math.cos(am) * r * 0.78); k.stroke(c, RED, 6); k.circle(c, 0, 0, 12, P.ink, null);
}
// The camera obscura: a dark room, a pinhole, rays, an upside-down tree on the wall. Drawn in w×h.
function obscura(c, k, w, h, kk = 1) {
  const P = k.P;
  c.fillStyle = '#9fc8d8'; c.fillRect(0, 0, w * 0.42, h); c.fillStyle = '#6d7d39'; c.fillRect(0, h * 0.7, w * 0.42, h * 0.3);
  // the tree outside
  const tx = w * 0.18, ty = h * 0.7; k.rect(c, tx - 10, ty - 160, 20, 160, P.brown, P.ink, 2); k.blob(c, tx, ty - 200, 80, 3, 0.25, 12, P.green, P.ink, 2.5);
  // the dark room
  k.rect(c, w * 0.42, 0, w * 0.58, h, '#1d1a22', P.ink, 4);
  const hx = w * 0.42, hy = h * 0.5; k.circle(c, hx, hy, 8, '#fff3c4', P.ink, 2);
  // rays crossing at the pinhole
  c.save(); c.globalAlpha = 0.65 * kk; c.strokeStyle = '#fff3c4'; c.lineWidth = 3;
  const top = [tx, ty - 280], bot = [tx, ty]; const wall = w - 30;
  const proj = ([x, y]) => [wall, hy + (hy - y) * (wall - hx) / (hx - x)];
  for (const p of [top, bot]) { const q = proj(p); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(hx, hy); c.lineTo(lerp(hx, q[0], kk), lerp(hy, q[1], kk)); c.stroke(); }
  c.restore();
  if (kk > 0.95) { c.save(); c.translate(wall - 60, hy); c.scale(1, -1); c.globalAlpha = 0.75; k.rect(c, -8, -10, 16, 120, P.brown, null); k.blob(c, 0, -150, 60, 3, 0.25, 12, '#5f9a6a', null); c.restore(); }
}
// The heliograph: View from the Window at Le Gras (grainy grey rooftops). Drawn in w×h.
function leGras(c, k, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b9b2a3'); g.addColorStop(1, '#6b6558');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#4a453c'; c.beginPath(); c.moveTo(0, h * 0.55); c.lineTo(w * 0.22, h * 0.32); c.lineTo(w * 0.3, h * 0.55); c.lineTo(w * 0.3, h); c.lineTo(0, h); c.fill();
  c.fillStyle = '#8a8478'; c.fillRect(w * 0.35, h * 0.45, w * 0.3, h * 0.55); c.fillStyle = '#5a554a'; c.beginPath(); c.moveTo(w * 0.33, h * 0.45); c.lineTo(w * 0.5, h * 0.3); c.lineTo(w * 0.67, h * 0.45); c.fill();
  c.fillStyle = '#3a362e'; c.beginPath(); c.moveTo(w * 0.7, h); c.lineTo(w * 0.7, h * 0.4); c.lineTo(w, h * 0.25); c.lineTo(w, h); c.fill();
  c.fillStyle = '#d9d3c4'; c.fillRect(w * 0.45, h * 0.15, w * 0.08, h * 0.2);
  const R = rng(9); for (let i = 0; i < 2500; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.22)'; c.fillRect(R() * w, R() * h, 2, 2); }
}
// A daguerreotype in its leather case: a mirror-like silver plate. Centre (0,0).
function daguerreotype(c, k, s = 1, fig) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -170, -210, 340, 420, '#3a1a14', P.ink, 4);
  k.rect(c, -140, -180, 280, 360, BRASS, P.ink, 2.5);
  c.beginPath(); c.ellipse(0, 0, 120, 160, 0, 0, TAU); const g = c.createLinearGradient(-120, -160, 120, 160); g.addColorStop(0, '#e9eef0'); g.addColorStop(0.5, '#9aa3a8'); g.addColorStop(1, '#d9e0e3'); c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 2.5);
  if (fig) { c.save(); c.beginPath(); c.ellipse(0, 0, 118, 158, 0, 0, TAU); c.clip(); c.globalAlpha = 0.55; k.figure(c, 0, 230, { ...fig, s: 1.0 }); c.restore(); }
  c.restore();
}

export const scenes = [
  { // 0.00 "What if humans could capture a moment…"
    start: 0, title: 'Photography',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ca = S.at('capture');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.5)), W / 2, 380);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(201,162,39,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 30, 420, { w: 720, h: 440, at: -0.12, enter: 'slap', border: 13, rot: -0.03 }, c => boxCamera(c, k, 1.35));
      S.fx.flash(ctx, u, ca, { color: '#ffffff' });
      v.label(ctx, 'AN EARLY CAMERA', 760, 70, 580, 230, tween(u, ca - 0.2, ca + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 2.34 "…and keep it forever?"
    start: 2.5, title: 'Forever', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fo = S.at('forever');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 520, 560, 680, { rot: -0.04, at: 0, enter: 'drop', caption: 'A moment, kept', print: { mode: 'duo', cell: 6, dark: '#3a2a1a', light: '#efe2c0' } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2 - 90, h - 10, { ...NIEPCE, s: 1.9, mood: 'happy' }); k.figure(c, w / 2 + 90, h - 10, { ...DAGUERRE, s: 1.9, face: -1, mood: 'happy' }); });
      k.stamp(ctx, 'FOREVER', W / 2, 960, 70, tween(u, fo - 0.05, fo + 0.3), -0.12, RED);
    },
  },
  { // 4.96 "Today, taking a photo takes less than a second,…"
    start: 4.9, title: 'Today', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ph = S.at('photo'), se = S.at('second');
      v.board(ctx, 'grid');
      v.cutout(ctx, 300, 560, { w: 300, h: 520, at: 0, enter: 'up', border: 9, rot: -0.05 }, c => phone(c, k, 1.0, clamp(1 - Math.abs(u - ph) * 4)));
      v.headline(ctx, 'less than\n*1 second*', 680, 480, 70, { at: Math.min(0.5, se - 0.6), maxW: 460 });
      v.label(ctx, 'ONE TAP', 680, 720, 400, 560, tween(u, ph, ph + 0.4), { color: RED, mono: true, size: 24 });
      S.fx.flash(ctx, u, ph, { color: '#ffffff' });
    },
  },
  { // 8.28 "…but the first successful photographs required hours of exposure."
    start: 8.2, title: 'Hours', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fi = S.at('first'), ho = S.at('hours');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 460, { w: 520, h: 520, at: 0, enter: 'drop', border: 11 }, c => clock(c, k, 220, lerp(0, 9, tween(u, fi, ho + 0.8, ease.inOut))));
      S.fx.speedLines(ctx, u, ho - 0.4, ho + 0.8, { dir: 0, color: 'rgba(244,241,232,0.2)' });
      v.headline(ctx, '*hours* of exposure', W / 2, 900, 62, { at: ho - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 12.98 "The story begins long before smartphones,…"
    start: 12.7, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('before'), 0.05, 0.3);
      v.chapter(ctx, 1, 'Long *before* smartphones', tween(u, 0, 1.2));
    },
  },
  { // 15.98 "…with an optical invention called the camera obscura."
    start: 15.85, title: 'Camera Obscura', trans: 'zoom', source: 'Latin: "dark room"',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, op = S.at('optical'), ob = S.at('obscura');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 500, { w: 880, h: 560, at: 0, enter: 'drop', border: 10 }, c => { c.translate(-420, -260); obscura(c, k, 840, 520, tween(u, op - 0.3, ob + 0.3)); });
      v.label(ctx, 'PINHOLE', 380, 900, 460, 500, tween(u, op, op + 0.4), { color: RED, mono: true, size: 22 });
      v.label(ctx, 'IMAGE, UPSIDE DOWN', 740, 900, 760, 560, tween(u, ob, ob + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      v.headline(ctx, 'camera *obscura* = dark room', W / 2, 120, 46, { at: ob - 0.2, maxW: 880 });
    },
  },
  { // 19.74 "It projected images through a small opening,…"
    start: 19.6, title: 'Ibn al-Haytham', trans: 'slide', source: 'Book of Optics, c. 1021',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pr = S.at('projected'), op = S.at('opening');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.7)), W / 2, 560);
      v.cutout(ctx, 260, 1040, { w: 320, h: 640, ox: 160, oy: 620, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HAYTHAM, s: 1.9, armF: [-1.3, 0.4], hold: cc => k.parcel(cc, 0, -10, 70, 54, 1, P.ochre), look: 0.2 }));
      v.cutout(ctx, 690, 520, { w: 420, h: 320, at: 0.2, enter: 'drop', border: 9 }, c => { c.translate(-200, -150); obscura(c, k, 400, 300, tween(u, pr - 0.2, op + 0.3)); });
      v.label(ctx, 'DESCRIBED IT, c. 1021', 690, 860, 380, 620, tween(u, 0.4, 0.9), { color: RED, mono: true, size: 22 });
    },
  },
  { // 22.44 "…but couldn't permanently save them."
    start: 22.3, title: 'Gone', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sa = S.at('save');
      v.board(ctx, 'slate');
      const fade = 1 - tween(u, sa - 0.4, sa + 0.4);
      ctx.save(); ctx.globalAlpha = Math.max(0.05, fade); v.cutout(ctx, W / 2, 480, { w: 760, h: 480, at: 0, border: 10 }, c => { c.translate(-360, -220); obscura(c, k, 720, 440, 1); }); ctx.restore();
      k.stamp(ctx, 'NOT SAVED', W / 2, 900, 64, tween(u, sa, sa + 0.35), -0.12, RED);
    },
  },
  { // 25.08 "Then, in 1826 or 1827,…"
    start: 24.95, title: '1826 or 1827', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, a = S.at('1826'), b = S.at('1827');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 380, 1800, 1826, tween(u, 0.1, a + 0.4), { size: 170, comma: false });
      v.headline(ctx, 'or', W / 2, 540, 50, { at: b - 0.3, font: v.FONT.hand, color: v.VP.inkSoft });
      v.counter(ctx, W / 2, 700, 1826, 1827, tween(u, b - 0.1, b + 0.3), { size: 170, comma: false, hi: v.VP.red });
    },
  },
  { // 28.12 "…French inventor Joseph Nicéphore Niépce…"
    start: 28.0, title: 'Nicéphore Niépce', trans: 'slide', source: 'Saint-Loup-de-Varennes, France',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fr = S.at('French'), jn = S.at('Joseph');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.3)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Nicéphore Niépce', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...NIEPCE, s: 2.6, armF: [-0.5, 1.0] }); });
      v.label(ctx, 'FRENCH INVENTOR', 760, 240, 440, 330, tween(u, fr - 0.1, fr + 0.4), { color: v.VP.ink, size: 28 });
      v.label(ctx, 'BURGUNDY, FRANCE', 760, 900, 600, 760, tween(u, jn + 0.4, jn + 0.9), { color: P.lapis, mono: true, size: 22 });
    },
  },
  { // 31.42 "…captured the oldest surviving photograph…"
    start: 31.35, title: 'Le Gras', trans: 'zoom', source: 'Harry Ransom Center, University of Texas',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ol = S.at('oldest'), ph = S.at('photograph');
      v.board(ctx, 'slate');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.9)), W / 2, 480);
      v.photo(ctx, W / 2, 480, 780, 620, { rot: 0.02, at: 0, enter: 'drop', caption: 'View from the Window at Le Gras', print: false, border: 16 }, (c, w, h) => leGras(c, k, w, h));
      v.label(ctx, 'ROOFTOPS FROM HIS WINDOW', W / 2, 920, W / 2, 700, tween(u, ph - 0.1, ph + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      void ol;
    },
  },
  { // 34.46 "…using a light-sensitive plate."
    start: 34.3, title: 'A Coated Plate', trans: 'slide', source: 'Pewter coated with bitumen of Judea',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, li = S.at('light-sensitive'), pl = S.at('plate');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 500, { w: 640, h: 520, at: 0, enter: 'drop', border: 10, rot: -0.03 }, c => { k.rect(c, -280, -220, 560, 440, '#a8aeb2', P.ink, 4); c.save(); c.globalAlpha = lerp(0.2, 0.75, tween(u, li - 0.3, pl + 0.4)); c.fillStyle = '#3a2a14'; c.fillRect(-260, -200, 520, 400); c.restore(); });
      v.label(ctx, 'PEWTER', 220, 900, 300, 640, tween(u, 0.3, 0.8), { mono: true, size: 24 });
      v.label(ctx, 'BITUMEN COATING', 720, 900, 640, 620, tween(u, li, li + 0.4), { color: RED, mono: true, size: 24 });
      v.headline(ctx, '*light-sensitive*', W / 2, 140, 64, { at: li - 0.1 });
    },
  },
  { // 37.24 "He called his process heliography,…"
    start: 36.95, title: 'Heliography', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, he = S.at('heliography');
      v.board(ctx, 'grid');
      v.headline(ctx, '*HELIO* + GRAPHY', W / 2, 420, 100, { at: 0.1, font: v.FONT.block, maxW: 900 });
      v.label(ctx, 'SUN', 300, 640, 300, 480, tween(u, he + 0.4, he + 0.8), { color: RED, mono: true, size: 28 });
      v.label(ctx, 'DRAWING', 680, 640, 680, 480, tween(u, he + 0.7, he + 1.1), { color: P.lapis, mono: true, size: 28 });
    },
  },
  { // 39.80 "…meaning sun drawing."
    start: 39.6, title: 'Sun Drawing', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('sun'), dr = S.at('drawing');
      v.board(ctx, 'cream');
      k.goldSky(ctx, 0, 0, W, 520, S.t);
      k.sun(ctx, W / 2, 200, 100, S.t, false);
      const kk = tween(u, su - 0.2, dr + 0.8);
      v.photo(ctx, W / 2, 720, 620, 420, { rot: 0, at: 0, enter: 'up', print: false, border: 14, tape: false }, (c, w, h) => { c.fillStyle = '#3a2a14'; c.fillRect(0, 0, w, h); c.save(); c.globalAlpha = kk; leGras(c, k, w, h); c.restore(); });
      S.fx.rays(ctx, W / 2, 200, u, { color: 'rgba(255,240,180,0.5)', alpha: 0.5 });
      v.headline(ctx, '“sun *drawing*”', W / 2, 1010, 54, { at: dr - 0.2 });
    },
  },
  { // 42.04 "Later, Niépce partnered with Louis Daguerre,…"
    start: 41.9, title: 'Partners', trans: 'slide', source: 'Partnership from 1829',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pa = S.at('partnered'), ld = S.at('Louis');
      v.board(ctx, 'cork');
      v.photo(ctx, 260, 470, 360, 540, { rot: -0.04, at: 0, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...NIEPCE, s: 1.6 }); });
      v.photo(ctx, 680, 470, 360, 540, { rot: 0.05, at: ld - 0.3, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...DAGUERRE, s: 1.6, face: -1 }); });
      v.pin(ctx, 260, 200, P.lapis, 14); if (u > ld - 0.1) v.pin(ctx, 680, 200, RED, 14);
      v.label(ctx, 'NIÉPCE', 260, 820, 260, 740, 1, { mono: true, size: 22 });
      v.label(ctx, 'DAGUERRE', 680, 820, 680, 740, tween(u, ld, ld + 0.4), { color: RED, mono: true, size: 22 });
      v.headline(ctx, '*partners*, 1829', W / 2, 990, 54, { at: pa - 0.1 });
    },
  },
  { // 45.06 "…who continued improving the technology."
    start: 44.6, title: 'The Daguerreotype', trans: 'zoom', source: 'Silvered copper plate',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, im = S.at('improving'), te = S.at('technology');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 480, u, { color: 'rgba(201,205,208,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 500, { w: 440, h: 540, at: 0, enter: 'drop', border: 10 }, c => daguerreotype(c, k, 1.1, DAGUERRE));
      v.label(ctx, 'MIRROR-LIKE SILVER PLATE', W / 2, 960, W / 2, 760, tween(u, im, im + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      void te;
    },
  },
  { // 47.80 "In 1839, Daguerre's photographic process was publicly announced,…"
    start: 47.6, title: '1839', trans: 'slide', source: 'French Academy of Sciences, Paris',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1839'), an = S.at('announced');
      v.board(ctx, 'kraft');
      v.counter(ctx, W / 2, 160, 1827, 1839, tween(u, 0.1, yr + 0.5), { size: 130, comma: false });
      v.clipping(ctx, W / 2, 620, 720, 560, { kind: 'news', masthead: 'Académie des Sciences', date: 'PARIS · 1839', headline: 'The Daguerreotype', headSize: 54, textSize: 26, lines: ['A process to fix the images', 'of the camera obscura'], hiLine: 0, hiK: tween(u, an - 0.2, an + 0.4), rot: -0.02, at: 0.3, enter: 'slap' });
    },
  },
  { // 50.98 "…publicly announced,…"
    start: 50.5, title: 'Announced', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pu = S.at('publicly');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, W, H);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = 40 + i * 110 + (row % 2) * 55, y = 760 + row * 80; k.circle(ctx, x, y, 34, CROWD[(i + row) % CROWD.length], P.ink, 2.5); k.rect(ctx, x - 50, y + 20, 100, 90, CROWD[(i + row + 2) % CROWD.length], P.ink, 2.5); }
      v.cutout(ctx, W / 2, 640, { w: 420, h: 500, at: 0, enter: 'up', border: 10 }, c => { boxCamera(c, k, 0.7, { legs: true }); });
      S.fx.flash(ctx, u, pu + 0.2, { color: '#ffffff' });
      v.label(ctx, 'IN PUBLIC', 760, 160, 600, 420, tween(u, pu, pu + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 52.60 "…helping photography reach the world."
    start: 52.5, title: 'Around the World', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('reach'), wo = S.at('world');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 28], span: 330, detail: '110m', highlight: { France: RED } });
      const pins = [[2.35, 48.86], [-0.13, 51.5], [-74, 40.7], [28.98, 41.01], [37.6, 55.7], [13.4, 52.5], [-43.2, -22.9], [139.7, 35.7], [77.2, 28.6], [31.24, 30.04], [151.2, -33.9], [-99.1, 19.4], [12.5, 41.9], [116.4, 39.9]];
      pins.forEach(([lon, lat], i) => { const at = re - 0.6 + i * 0.08; if (u < at) return; const [x, y] = pr([lon, lat]), p = ease.outBack(clamp((u - at) / 0.3)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); v.pin(ctx, 0, 0, i ? v.VP.hi : RED, 12); ctx.restore(); });
      v.headline(ctx, 'reach the *world*', W / 2, 860, 60, { at: wo - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 55.70 "From those early experiments came the cameras…"
    start: 55.4, title: 'Every Camera Since', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('experiments'), ca = S.at('cameras');
      v.board(ctx, 'grid');
      v.cutout(ctx, 200, 520, { w: 300, h: 220, at: 0.05, enter: 'up', border: 8 }, c => boxCamera(c, k, 0.52));
      v.cutout(ctx, 480, 520, { w: 200, h: 220, at: ex - 0.2, enter: 'up', border: 8 }, c => daguerreotype(c, k, 0.42));
      v.cutout(ctx, 750, 520, { w: 180, h: 300, at: ca - 0.2, enter: 'up', border: 8 }, c => phone(c, k, 0.55));
      v.arrow(ctx, 120, 760, 840, 760, tween(u, ex - 0.2, ca + 0.4), RED, 9, 0);
      ['1820s', '1839', 'TODAY'].forEach((t2, i) => v.headline(ctx, t2, [200, 480, 750][i], 840, 32, { at: [0.2, ex, ca][i], font: v.FONT.mono, color: v.VP.ink }));
    },
  },
  { // 58.28 "…that changed how humanity captures memories."
    start: 58.3, title: 'Memories', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, hu = S.at('humanity'), me = S.at('memories');
      v.board(ctx, 'cork');
      const R = rng(5);
      for (let i = 0; i < 9; i++) { const x = 170 + (i % 3) * 300 + (R() - 0.5) * 40, y = 260 + Math.floor(i / 3) * 280 + (R() - 0.5) * 30, at = hu - 0.6 + i * 0.1; v.photo(ctx, x, y, 230, 230, { rot: (R() - 0.5) * 0.3, at, enter: 'slap', print: { mode: 'duo', cell: 4, dark: '#3a2a1a', light: '#efe2c0' }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 4, { robe: CROWD[i % CROWD.length], inner: '#f8f2e2', sash: '#c9a227', hat: i % 3 ? 'cap' : 'turban', hatColor: CROWD[(i + 3) % CROWD.length], beard: i % 2 ? 'short' : 'none', s: 0.8, mood: 'happy' }); }); }
      k.stamp(ctx, 'MEMORIES', W / 2, 1000, 64, tween(u, me - 0.05, me + 0.3), -0.12, RED);
    },
  },
  { // 62.50 outro: "Every legend has a beginning."
    start: 61.4, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.8, maxW: 820 });
      const art = [c => { c.translate(0, -90); boxCamera(c, k, 0.3); }, c => { c.translate(-80, -180); leGras(c, k, 160, 150); }, c => { c.translate(0, -100); daguerreotype(c, k, 0.35); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 1.0 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 1.24, type: 'shutter', gain: 0.5 }, { t: 1.3, type: 'sparkle', gain: 0.25 },
  { t: 2.6, type: 'swish', gain: 0.3 }, { t: 3.6, type: 'stamp', gain: 0.5 },
  { t: 5.0, type: 'whoosh', gain: 0.3 }, { t: 6.1, type: 'click', gain: 0.45 }, { t: 6.15, type: 'shutter', gain: 0.4 }, { t: 7.2, type: 'counter', gain: 0.35 },
  { t: 8.3, type: 'tick', gain: 0.4 }, { t: 9.4, type: 'tick', gain: 0.4 }, { t: 10.6, type: 'whoosh', gain: 0.35 }, { t: 11.4, type: 'marker', gain: 0.35 },
  { t: 14.2, type: 'hit', gain: 0.5 },
  { t: 15.9, type: 'swish', gain: 0.3 }, { t: 16.6, type: 'sparkle', gain: 0.3 }, { t: 18.3, type: 'marker', gain: 0.4 },
  { t: 19.7, type: 'scan', gain: 0.35 }, { t: 20.1, type: 'marker', gain: 0.35 },
  { t: 22.4, type: 'reverse', gain: 0.25 }, { t: 23.64, type: 'stamp', gain: 0.5 }, { t: 24.0, type: 'buzzer', gain: 0.2 },
  { t: 25.1, type: 'counter', gain: 0.4 }, { t: 27.2, type: 'counter', gain: 0.4, pitch: 1.2 },
  { t: 28.1, type: 'scan', gain: 0.35 }, { t: 28.3, type: 'marker', gain: 0.35 },
  { t: 31.4, type: 'zoom', gain: 0.3 }, { t: 32.4, type: 'shutter', gain: 0.4 }, { t: 33.5, type: 'marker', gain: 0.35 },
  { t: 34.4, type: 'clank', gain: 0.35 }, { t: 35.1, type: 'marker', gain: 0.35 },
  { t: 37.0, type: 'swish', gain: 0.3 }, { t: 38.3, type: 'pop', gain: 0.35 }, { t: 38.9, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 39.2, type: 'pop', gain: 0.35, pitch: 0.9 },
  { t: 39.7, type: 'sparkle', gain: 0.35 }, { t: 40.6, type: 'chime', gain: 0.35 },
  { t: 42.0, type: 'pin', gain: 0.4 }, { t: 43.5, type: 'pin', gain: 0.4, pitch: 1.2 }, { t: 44.0, type: 'marker', gain: 0.35 },
  { t: 44.7, type: 'glass', gain: 0.35 }, { t: 45.7, type: 'marker', gain: 0.35 },
  { t: 47.7, type: 'counter', gain: 0.4 }, { t: 48.0, type: 'paper', gain: 0.45 }, { t: 49.6, type: 'marker', gain: 0.35 },
  { t: 50.6, type: 'crowd', gain: 0.35 }, { t: 51.2, type: 'shutter', gain: 0.45 }, { t: 51.6, type: 'applause', gain: 0.3 },
  { t: 52.6, type: 'whoosh', gain: 0.3 }, { t: 53.1, type: 'pin', gain: 0.3 }, { t: 53.4, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 53.7, type: 'pin', gain: 0.3, pitch: 0.9 },
  { t: 55.5, type: 'swish', gain: 0.3 }, { t: 56.4, type: 'pop', gain: 0.35 }, { t: 57.8, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 58.4, type: 'swish', gain: 0.3 }, { t: 59.0, type: 'shutter', gain: 0.35 }, { t: 59.6, type: 'shutter', gain: 0.3, pitch: 1.2 }, { t: 60.82, type: 'stamp', gain: 0.55 },
  { t: 62.6, type: 'strum', gain: 0.45 }, { t: 63.4, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 2.5, mood: 'intro' }, { from: 2.5, to: 12.7, mood: 'groove' }, { from: 12.7, to: 15.85, mood: 'tense' },
    { from: 15.85, to: 24.95, mood: 'sad' }, { from: 24.95, to: 41.9, mood: 'drive' }, { from: 41.9, to: 55.4, mood: 'triumph' },
    { from: 55.4, to: 61.4, mood: 'groove' }, { from: 61.4, to: 67.2, mood: 'end' },
  ],
};
