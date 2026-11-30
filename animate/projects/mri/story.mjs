// "How the MRI Started" — OTTOMAN VOX: magnetic fields that make pictures.
// Lauterbur's 1973 gradients and two tubes of water, Mansfield's fast maths,
// Damadian's "Indomitable" and the first human scan of 1977. Ottoman-miniature
// cutouts on a Vox research board: timeline, a field diagram, a clipping, a
// pixel image that sharpens, today's scanner.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Paul Lauterbur, chemist, State University of New York at Stony Brook:
//   "Image formation by induced local interactions", Nature, 16 March 1973 —
//   magnetic field gradients; the first image showed two tubes of water.
// - Peter Mansfield, physicist, University of Nottingham: mathematical / fast
//   imaging methods (including echo-planar imaging, 1977).
// - Raymond Damadian, physician (SUNY Downstate, Brooklyn): the full-body
//   scanner "Indomitable"; first human body scan 3 July 1977, taking almost
//   five hours.
// - Nobel Prize in Physiology or Medicine 2003: Lauterbur and Mansfield.
// - MRI uses no X-rays (no ionizing radiation).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the MRI Started',
  slug: 'mri-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 72.5,
  voice: 'voice.mp3',
  seed: 131,
  captionChars: 18,
  hook: { text: 'Seeing inside with *MAGNETS*', label: 'MRI', until: 5.6, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 69.8 },
  freezes: [{ t: 48.4, dur: 0.9, label: 'ALMOST 5 HOURS.', y: 0.26 }],
};

// ---------- the cast ----------
const LAUTERBUR = { robe: '#3a4656', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#8a7a68', beard: 'short', beardColor: '#8a7a68', glasses: true };
const MANSFIELD = { robe: '#2f3a4a', inner: '#f8f2e2', sash: '#c4371f', hat: 'cap', hatColor: '#cfc6b4', beard: 'none', glasses: true };
const DAMADIAN = { robe: '#26221e', inner: '#f8f2e2', sash: '#20408f', hat: 'cap', hatColor: '#2a1c12', beard: 'none', mustache: true };
const PATIENT = { robe: '#9fb8c8', inner: '#f8f2e2', sash: '#5a6b7a', hat: 'cap', hatColor: '#3a2a20', beard: 'none' };
const TECH = { robe: '#5f8f7a', inner: '#5f8f7a', sash: '#5f8f7a', hat: 'cap', hatColor: '#5f8f7a', beard: 'none' };
const SCI = [
  { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#20408f', hat: 'cap', hatColor: '#3a2a20', beard: 'short' },
  { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#c4371f', hat: 'cap', hatColor: '#6b4a32', beard: 'none', glasses: true },
];
const RED = '#d7342a', BLUE = '#2f6fb3', SHELL = '#eef1f3', GRAY = '#9aa0a6';

// ---------- props drawn for this story ----------
// A modern MRI scanner (side-on 3/4): housing with a round bore and a table.
// slide 0..1 moves the patient into the bore. Floor centre (0,0), ~ 760·s wide.
function mriScanner(c, k, s = 1, o = {}) {
  const P = k.P, slide = clamp(o.slide || 0); c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-140, -520, 420, 520, 60); k.fillStroke(c, SHELL, P.ink, 4);
  c.beginPath(); c.ellipse(70, -270, 130, 150, 0, 0, TAU); k.fillStroke(c, '#c9d0d6', P.ink, 4);
  c.beginPath(); c.ellipse(70, -270, 100, 120, 0, 0, TAU); c.fillStyle = '#5a6470'; c.fill();
  k.rect(c, -110, -470, 80, 20, BLUE, null);
  // table
  k.rect(c, -420, -230, 480, 30, '#dfe6ea', P.ink, 3); k.rect(c, -330, -200, 160, 200, '#c9d0d6', P.ink, 3);
  if (o.patient !== false) { c.save(); c.translate(lerp(-120, 80, slide), -232); c.rotate(-Math.PI / 2); k.figure(c, 0, 0, { ...PATIENT, s: 0.95 }); c.restore(); }
  // front lip of the bore over the patient
  c.beginPath(); c.ellipse(70, -270, 130, 150, 0, -Math.PI / 2, Math.PI / 2); c.lineWidth = 30; c.strokeStyle = SHELL; c.stroke();
  c.beginPath(); c.ellipse(70, -270, 130, 150, 0, 0, TAU); k.stroke(c, P.ink, 3);
  c.restore();
}
// An MRI brain slice (axial). crude 0..1 pixelates it. Centre (0,0), radius r.
function brainSlice(c, k, r, crude = 0) {
  c.save();
  c.fillStyle = '#0a0a0c'; c.fillRect(-r * 1.15, -r * 1.25, r * 2.3, r * 2.5);
  const draw = cc => {
    cc.beginPath(); cc.ellipse(0, 0, r * 0.85, r * 1.05, 0, 0, TAU); cc.fillStyle = '#d6d6d6'; cc.fill();
    cc.beginPath(); cc.ellipse(0, 0, r * 0.78, r * 0.98, 0, 0, TAU); cc.fillStyle = '#8a8a8a'; cc.fill();
    const R = rng(7);
    for (let i = 0; i < 40; i++) { const a = R() * TAU, rr = r * (0.45 + R() * 0.3); cc.beginPath(); cc.arc(Math.cos(a) * rr * 0.85, Math.sin(a) * rr, r * (0.08 + R() * 0.06), 0, TAU); cc.fillStyle = R() < 0.5 ? '#bdbdbd' : '#6e6e6e'; cc.fill(); }
    cc.beginPath(); cc.moveTo(0, -r * 0.98); cc.lineTo(0, r * 0.98); cc.lineWidth = r * 0.04; cc.strokeStyle = '#2a2a2a'; cc.stroke();
    for (const sd of [-1, 1]) { cc.beginPath(); cc.ellipse(sd * r * 0.16, r * 0.05, r * 0.08, r * 0.24, sd * 0.3, 0, TAU); cc.fillStyle = '#1a1a1a'; cc.fill(); }
  };
  if (crude > 0.05) {
    const cell = Math.max(2, Math.round(lerp(2, r * 0.2, crude)));
    const n = Math.ceil(r * 2.4 / cell);
    // sample the drawing on a coarse grid by drawing the shapes and then tiling grey squares
    const R = rng(3);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = -r * 1.2 + i * cell, y = -r * 1.2 + j * cell, d = Math.hypot(x / (r * 0.85), y / (r * 1.05));
      if (d > 1) continue;
      const g = Math.round(lerp(200, 90, d) + (R() - 0.5) * 60 * crude);
      c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(x, y, cell - 1, cell - 1);
    }
  } else draw(c);
  c.restore();
}
// A horseshoe magnet with field lines. Centre (0,0), ~ 360·s wide.
function magnet(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 1; i <= 4; i++) { c.beginPath(); c.ellipse(0, 60, 120 + i * 40, 60 + i * 55, 0, Math.PI * 0.05, Math.PI * 0.95); c.setLineDash([12, 10]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(47,111,179,0.6)'; c.lineWidth = 3; c.stroke(); } c.setLineDash([]);
  c.beginPath(); c.moveTo(-160, 60); c.lineTo(-160, -60); c.arc(0, -60, 160, Math.PI, 0); c.lineTo(160, 60); c.lineTo(90, 60); c.lineTo(90, -60); c.arc(0, -60, 90, 0, Math.PI, true); c.lineTo(-90, 60); c.closePath(); k.fillStroke(c, RED, P.ink, 4);
  k.rect(c, -160, 30, 70, 50, '#d9d9d2', P.ink, 3); k.rect(c, 90, 30, 70, 50, '#d9d9d2', P.ink, 3);
  c.font = '400 34px ArchivoBlack'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', -125, 56); c.fillText('S', 125, 56);
  c.restore();
}
// Spinning protons that line up with the field (align 0..1). Grid in w×h centred at (0,0).
function protons(c, k, w, h, t, align) {
  const P = k.P, R = rng(11);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const x = -w / 2 + (i + 0.5) * w / 6, y = -h / 2 + (j + 0.5) * h / 4, a0 = R() * TAU, a = lerp(a0 + t * (1 + R()), -Math.PI / 2 + Math.sin(t * 3 + i + j) * 0.15, align);
    k.circle(c, x, y, 22, '#f2b705', P.ink, 2.5);
    c.beginPath(); c.moveTo(x - Math.cos(a) * 34, y - Math.sin(a) * 34); c.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); k.stroke(c, P.ink, 4);
    c.beginPath(); c.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); c.lineTo(x + Math.cos(a - 0.5) * 22, y + Math.sin(a - 0.5) * 22); k.stroke(c, P.ink, 4);
  }
}
// Damadian's "Indomitable": a big box frame around a cylindrical magnet with a chair-like bed.
function indomitable(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -300, -600, 600, 600, '#c9a878', P.ink, 4);
  for (let i = 0; i < 5; i++) k.rect(c, -280, -580 + i * 116, 560, 20, '#8a6a48', P.ink, 2);
  c.beginPath(); c.ellipse(0, -300, 210, 210, 0, 0, TAU); k.fillStroke(c, '#7a8a9a', P.ink, 4);
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -300, 200 - i * 22, 200 - i * 22, 0, 0, TAU); k.stroke(c, '#b87333', 5); }
  c.beginPath(); c.ellipse(0, -300, 110, 110, 0, 0, TAU); c.fillStyle = '#2a2622'; c.fill();
  k.rect(c, -320, -40, 640, 40, '#5a3b26', P.ink, 3);
  c.font = '700 30px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.fillText('INDOMITABLE', 0, -540);
  c.restore();
}
// An eye whose iris shows a brain slice. Centre (0,0), ~ 600·s wide.
function eye(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-300, 0); c.quadraticCurveTo(0, -220, 300, 0); c.quadraticCurveTo(0, 220, -300, 0); c.closePath(); k.fillStroke(c, '#f8f4ea', P.ink, 5);
  c.save(); c.clip();
  c.beginPath(); c.arc(0, 0, 130, 0, TAU); c.fillStyle = '#2f4a6b'; c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.clip(); brainSlice(c, k, 100, 0); c.restore();
  c.restore();
  c.beginPath(); c.moveTo(-300, 0); c.quadraticCurveTo(0, -220, 300, 0); k.stroke(c, P.ink, 8);
  for (let i = 0; i < 9; i++) { const x = -220 + i * 55, y = -95 - Math.sin((i / 8) * Math.PI) * 30; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x - 10, y - 20); k.stroke(c, P.ink, 4); }
  c.restore();
}

export const scenes = [
  { // 0.02 "Imagine if doctors could look inside your body…"
    start: 0, title: 'The MRI',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, lo = S.at('look');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.45)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(47,111,179,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 + 30, 640, { w: 860, h: 600, ox: 460, oy: 560, at: -0.12, enter: 'slap', border: 13 }, c => mriScanner(c, k, 1.05, { slide: tween(u, 0.3, 2.6, ease.inOut) }));
      v.label(ctx, 'MRI SCANNER', 760, 70, 560, 220, tween(u, lo - 0.2, lo + 0.3), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.94 "…without making a single cut."
    start: 2.45, title: 'No Cut', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wi = S.at('without'), cu = S.at('cut');
      v.board(ctx, 'cream');
      v.cutout(ctx, 300, 1020, { w: 320, h: 600, ox: 160, oy: 580, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...PATIENT, s: 1.9, mood: 'happy' }));
      v.cutout(ctx, 680, 420, { w: 300, h: 160, at: wi - 0.2, enter: 'pop', border: 7, rot: -0.4 }, c => { c.beginPath(); c.moveTo(-120, 0); c.lineTo(40, -10); c.quadraticCurveTo(120, -10, 120, 6); c.lineTo(40, 10); c.lineTo(-120, 10); c.closePath(); k.fillStroke(c, '#c9cdd0', P.ink, 3); });
      v.cross(ctx, 680, 420, 130, tween(u, cu - 0.2, cu + 0.2));
      k.stamp(ctx, 'NOT ONE CUT', 680, 760, 56, tween(u, cu, cu + 0.3), -0.14, RED);
    },
  },
  { // 5.74 "This is how MRI technology started."
    start: 5.6, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('MRI'), 0.05, 0.3);
      v.chapter(ctx, 1, '*MRI*', tween(u, 0, 1.2));
    },
  },
  { // 9.42 "Back in the 1970s,…"
    start: 9.2, title: '1970s', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1970s');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1968) / 14 * 760;
      v.highlight(ctx, X(1970), 560, X(1980) - X(1970), 120, tween(u, yr, yr + 0.6));
      v.timeline(ctx, 90, 620, 760, 1968, 1982, tween(u, 0, 0.5), [{ y: 1973, text: 'Lauterbur', k: tween(u, yr + 0.2, yr + 0.5), color: RED }, { y: 1977, text: 'First body scan', k: tween(u, yr + 0.5, yr + 0.8), color: P.lapis }], { step: 1 });
    },
  },
  { // 10.92 "…scientists were exploring a new way…"
    start: 10.8, title: 'A New Way', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sc = S.at('scientists'), nw = S.at('new');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 740);
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.2)), W / 2, 560);
      v.cutout(ctx, W / 2, 560, { w: 520, h: 420, at: 0.05, enter: 'drop', border: 10 }, c => magnet(c, k, 1.1, S.t));
      SCI.forEach((sc2, i) => v.cutout(ctx, i ? 820 : 120, 1040, { w: 260, h: 520, ox: 130, oy: 500, at: sc - 0.2 + i * 0.15, enter: i ? 'right' : 'left', border: 9 }, c => k.figure(c, 0, 0, { ...sc2, s: 1.6, face: i ? -1 : 1, armF: [-1.0, 0.6], look: 0.2 })));
      v.headline(ctx, 'a *new* way to see', W / 2, 140, 64, { at: nw - 0.1 });
    },
  },
  { // 14.04 "…to use magnetic fields to create images of the human body."
    start: 14.0, title: 'Magnetic Fields', trans: 'zoom', source: 'Nuclear magnetic resonance (NMR)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ma = S.at('magnetic'), im = S.at('images');
      v.board(ctx, 'grid');
      ctx.save(); ctx.translate(W / 2, 480); protons(ctx, k, 760, 460, S.t, tween(u, ma, ma + 1.0, ease.inOut)); ctx.restore();
      v.label(ctx, 'HYDROGEN NUCLEI IN YOUR BODY', W / 2, 120, W / 2 - 230, 290, tween(u, 0.2, 0.7), { mono: true, size: 22 });
      v.label(ctx, 'THEY LINE UP IN A MAGNET', W / 2, 840, W / 2 + 200, 640, tween(u, ma + 0.6, ma + 1.1), { color: BLUE, mono: true, size: 22 });
      v.headline(ctx, 'signals → *images*', W / 2, 990, 54, { at: im - 0.1 });
    },
  },
  { // 18.32 "In 1973,…"
    start: 18.1, title: '1973', trans: 'slide', source: 'Nature 242, 16 March 1973',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1973');
      v.board(ctx, 'kraft');
      v.counter(ctx, W / 2, 180, 1970, 1973, tween(u, yr - 0.2, yr + 0.5), { size: 150, comma: false });
      v.clipping(ctx, W / 2, 640, 760, 560, { kind: 'news', masthead: 'Nature', date: 'VOL. 242 · 16 MARCH 1973', headline: 'Image Formation by\nInduced Local Interactions', headSize: 40, textSize: 24, lines: ['P. C. Lauterbur'], hiLine: 0, hiK: tween(u, yr + 0.8, yr + 1.4), rot: -0.02, at: yr + 0.3, enter: 'slap' });
    },
  },
  { // 20.92 "…named Paul Lauterbur discovered…"
    start: 20.85, title: 'Paul Lauterbur', trans: 'push', source: 'NobelPrize.org',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ch = S.at('chemist'), pl = S.at('Paul');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.4)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Paul C. Lauterbur', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LAUTERBUR, s: 2.6, armF: [-0.5, 1.0] }); });
      v.label(ctx, 'AMERICAN CHEMIST', 760, 240, 440, 330, tween(u, Math.max(0.1, ch - 0.1), Math.max(0.6, ch + 0.4)), { color: v.VP.ink, size: 26 });
      v.label(ctx, 'STONY BROOK, NEW YORK', 740, 900, 600, 760, tween(u, pl + 0.3, pl + 0.8), { color: P.lapis, mono: true, size: 22 });
    },
  },
  { // 22.82 "…how magnetic field gradients…"
    start: 23.25, title: 'Gradients', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gr = S.at('gradients');
      v.board(ctx, 'grid');
      const g = ctx.createLinearGradient(120, 0, 820, 0); g.addColorStop(0, '#dbe8f5'); g.addColorStop(1, BLUE);
      const kk = tween(u, gr - 0.4, gr + 0.4);
      ctx.save(); ctx.fillStyle = g; ctx.globalAlpha = kk; ctx.fillRect(120, 300, 700, 300); ctx.restore();
      k.rect(ctx, 120, 300, 700, 300, null, P.ink, 3);
      for (const x of [300, 640]) { k.rect(ctx, x - 30, 340, 60, 220, 'rgba(220,235,240,0.9)', P.ink, 3); k.rect(ctx, x - 26, 400, 52, 156, 'rgba(120,170,220,0.7)', null); }
      v.label(ctx, 'WEAK', 180, 700, 180, 610, kk, { mono: true, size: 22 });
      v.label(ctx, 'STRONG', 760, 700, 760, 610, kk, { color: BLUE, mono: true, size: 22 });
      v.label(ctx, 'TWO TUBES OF WATER', W / 2, 160, 300, 340, tween(u, 0.3, 0.8), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'each spot gets its *own* signal', W / 2, 880, 46, { at: gr + 0.3, maxW: 860 });
    },
  },
  { // 24.94 "…could turn magnetic signals into images."
    start: 25.4, title: 'The First Image', trans: 'zoom', source: 'Lauterbur, 1973',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, si = S.at('signals'), im = S.at('images');
      v.board(ctx, 'slate');
      ctx.save(); ctx.translate(250, 420); ctx.strokeStyle = '#7cf2a0'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -160; x <= 160; x += 4) { const y = Math.sin(x * 0.12 + S.t * 8) * 60 * Math.exp(-(((x) / 120) ** 2)); x === -160 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.globalAlpha = tween(u, 0, 0.4); ctx.stroke(); ctx.restore();
      v.arrow(ctx, 430, 420, 520, 420, tween(u, si, si + 0.4), v.VP.hi, 8, 0);
      // the image: two bright circles in a coarse grid that sharpens
      const sharp = tween(u, im - 0.2, im + 1.2);
      ctx.save(); ctx.translate(720, 420); ctx.fillStyle = '#0a0a0c'; ctx.fillRect(-170, -170, 340, 340);
      const cell = Math.round(lerp(40, 8, sharp)); for (let x = -170; x < 170; x += cell) for (let y = -170; y < 170; y += cell) { const d = Math.min(Math.hypot(x + cell / 2 + 70, y + cell / 2), Math.hypot(x + cell / 2 - 70, y + cell / 2)); if (d < 55 && u > im - 0.3) { const gg = Math.round(220 - d * 1.5); ctx.fillStyle = `rgb(${gg},${gg},${gg})`; ctx.fillRect(x, y, cell - 1, cell - 1); } }
      ctx.restore();
      v.label(ctx, 'HIS FIRST IMAGE', 720, 760, 720, 600, tween(u, im + 0.2, im + 0.7), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
      v.headline(ctx, 'signals → *images*', W / 2, 940, 58, { at: si, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 28.62 "But he wasn't alone."
    start: 28.5, title: 'Not Alone', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('alone'), 0.05, 0.3);
      v.chapter(ctx, 2, 'He wasn’t *alone*', tween(u, 0, 1.2));
    },
  },
  { // 30.44 "A British physicist named Peter Mansfield…"
    start: 30.4, title: 'Peter Mansfield', trans: 'slide', source: 'NobelPrize.org',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ph = S.at('physicist'), pm = S.at('Peter');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.3)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: 0.03, at: 0, enter: 'drop', caption: 'Peter Mansfield', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...MANSFIELD, s: 2.6, armF: [-0.6, 1.0] }); });
      v.label(ctx, 'BRITISH PHYSICIST', 760, 240, 440, 330, tween(u, ph - 0.1, ph + 0.4), { color: v.VP.ink, size: 26 });
      v.label(ctx, 'UNIVERSITY OF NOTTINGHAM', 720, 900, 600, 760, tween(u, pm + 0.3, pm + 0.8), { color: P.lapis, mono: true, size: 22 });
    },
  },
  { // 32.94 "…developed mathematical techniques…"
    start: 33.8, title: 'The Maths', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ma = S.at('mathematical'), te = S.at('techniques');
      v.board(ctx, 'slate');
      const lines = ['S(t) = ∫ ρ(x) e^(-iγGxt) dx', 'ρ(x) = ∫ S(k) e^(ikx) dk', 'k = γ G t'];
      lines.forEach((ln, i) => { const kk = tween(u, ma - 0.6 + i * 0.5, ma - 0.1 + i * 0.5); if (kk <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(80, 200 + i * 170, 800 * kk, 140); ctx.clip(); ctx.font = v.FONT.hand(64); ctx.fillStyle = '#f4f1e8'; ctx.textBaseline = 'middle'; ctx.fillText(ln, 100, 270 + i * 170); ctx.restore(); });
      v.circle(ctx, 480, 440, 380, 80, tween(u, te, te + 0.5), v.VP.hi, 6);
      v.label(ctx, 'FOURIER MATHS', 700, 880, 520, 450, tween(u, te + 0.2, te + 0.6), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 35.38 "…that made MRI images faster and more practical."
    start: 36.3, title: 'Faster', trans: 'whip', source: 'Echo-planar imaging, Mansfield, 1977',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fa = S.at('faster'), pr = S.at('practical');
      v.board(ctx, 'cream');
      S.fx.speedLines(ctx, u, fa - 0.2, fa + 1.2, { dir: 0, color: 'rgba(29,26,23,0.2)' });
      ctx.save(); ctx.translate(300, 480); brainSlice(ctx, k, 170, lerp(1, 0.6, tween(u, 0, 3))); ctx.restore();
      ctx.save(); ctx.translate(680, 480); brainSlice(ctx, k, 170, lerp(1, 0, tween(u, fa - 0.2, fa + 0.6))); ctx.restore();
      v.label(ctx, 'SLOW', 300, 130, 300, 280, tween(u, 0.2, 0.6), { mono: true, size: 24 });
      v.label(ctx, 'FASTER', 680, 130, 680, 280, tween(u, fa - 0.1, fa + 0.3), { color: RED, mono: true, size: 24 });
      k.stamp(ctx, 'PRACTICAL', W / 2, 860, 64, tween(u, pr - 0.05, pr + 0.3), -0.12, RED);
    },
  },
  { // 39.62 "Meanwhile, Raymond Damadian built…"
    start: 39.5, title: 'Raymond Damadian', trans: 'slide', source: 'SUNY Downstate, Brooklyn',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, me = S.at('Meanwhile'), rd = S.at('Raymond');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.5)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Raymond Damadian', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...DAMADIAN, s: 2.6, armF: [-0.6, 1.0] }); });
      v.label(ctx, 'PHYSICIAN', 780, 240, 440, 330, tween(u, rd - 0.1, rd + 0.4), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'BROOKLYN, NEW YORK', 740, 900, 600, 760, tween(u, me + 0.4, me + 0.9), { color: P.lapis, mono: true, size: 22 });
    },
  },
  { // 41.30 "…an early full-body MRI scanner and produced the first image of a human body…"
    start: 43.0, title: 'Indomitable', trans: 'zoom', source: 'Smithsonian Institution',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fu = S.at('full-body'), fi = S.at('first');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 4.4)), W / 2, 560);
      v.cutout(ctx, W / 2, 960, { w: 700, h: 720, ox: 350, oy: 680, at: 0, enter: 'up', border: 11 }, c => indomitable(c, k, 1.05));
      v.label(ctx, 'THE FIRST FULL-BODY SCANNER', W / 2, 120, W / 2, 300, tween(u, 0.3, 0.8), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'the *first* human scan', W / 2, 1010, 48, { at: fi, maxW: 860 });
      void fu;
    },
  },
  { // 47.10 "…in 1977."
    start: 47.4, title: '3 July 1977', trans: 'slide', source: 'Damadian et al., 1977',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1977');
      v.board(ctx, 'slate');
      v.counter(ctx, W / 2, 160, 1973, 1977, tween(u, yr - 0.3, yr + 0.4), { size: 140, comma: false, color: v.VP.cream, hi: v.VP.red });
      ctx.save(); ctx.translate(W / 2, 560); ctx.fillStyle = '#0a0a0c'; ctx.fillRect(-260, -230, 520, 460);
      const R = rng(19); const cell = 26; for (let x = -240; x < 240; x += cell) for (let y = -210; y < 210; y += cell) { const d = Math.hypot(x / 220, y / 160); if (d > 1) continue; const g = Math.round(lerp(190, 70, d) + (R() - 0.5) * 70); ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fillRect(x, y, cell - 2, cell - 2); }
      ctx.restore();
      v.label(ctx, 'A HUMAN CHEST, 1977', W / 2, 900, W / 2, 790, tween(u, yr + 0.3, yr + 0.8), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 49.70 "Their combined contributions…"
    start: 49.6, title: 'Combined', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, co = S.at('combined');
      v.board(ctx, 'cork');
      const people = [[LAUTERBUR, 'LAUTERBUR'], [MANSFIELD, 'MANSFIELD'], [DAMADIAN, 'DAMADIAN']];
      people.forEach(([fig, txt], i) => {
        const x = 170 + i * 300, at = co - 0.5 + i * 0.15;
        v.photo(ctx, x, 470, 250, 360, { rot: (i - 1) * 0.05, at, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...fig, s: 1.1 }); });
        if (u > at + 0.2) v.pin(ctx, x, 280, i === 1 ? RED : P.lapis, 13);
        v.label(ctx, txt, x, 760, x, 680, tween(u, at + 0.2, at + 0.6), { mono: true, size: 20 });
      });
      for (const x of [320, 620]) v.headline(ctx, '+', x, 470, 80, { at: co + 0.2, font: v.FONT.block, color: RED });
    },
  },
  { // 51.26 "…helped transform medical imaging."
    start: 52.0, title: 'Nobel Prize, 2003', trans: 'swipe', source: 'NobelPrize.org',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('transform'), im = S.at('imaging');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 440, u, { color: 'rgba(236,213,122,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 440, { w: 360, h: 360, at: 0, enter: 'drop', border: 10 }, c => { const g = c.createRadialGradient(-50, -50, 10, 0, 0, 150); g.addColorStop(0, P.goldLight); g.addColorStop(1, P.goldDark); c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fillStyle = g; c.fill(); k.stroke(c, P.goldDeep, 5); c.font = '400 60px ArchivoBlack'; c.fillStyle = P.goldDeep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2003', 0, 0); });
      v.headline(ctx, 'Nobel Prize: Lauterbur *&* Mansfield', W / 2, 760, 44, { at: 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
      v.headline(ctx, 'Damadian was left out', W / 2, 860, 34, { at: 0.9, font: v.FONT.mono, color: v.VP.hi });
      void tr; void im;
    },
  },
  { // 54.48 "Today, MRI machines allow doctors to examine organs, muscles,…"
    start: 54.35, title: 'Today', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, td = S.at('Today'), or = S.at('organs'), mu = S.at('muscles');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe9ee'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, 560, 960, { w: 820, h: 620, ox: 460, oy: 580, at: 0, enter: 'up', border: 11 }, c => mriScanner(c, k, 1.0, { slide: tween(u, 0.2, 2.5, ease.inOut) }));
      v.cutout(ctx, 160, 1050, { w: 240, h: 460, ox: 120, oy: 440, at: 0.2, enter: 'left', border: 8 }, c => k.figure(c, 0, 0, { ...TECH, s: 1.4, armF: [-1.0, 0.6] }));
      v.label(ctx, 'ORGANS', 300, 140, 400, 420, tween(u, or - 0.1, or + 0.3), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'MUSCLES', 700, 140, 560, 420, tween(u, mu - 0.1, mu + 0.3), { color: BLUE, mono: true, size: 24 });
    },
  },
  { // 59.40 "…and the brain without using x-rays,…"
    start: 58.6, title: 'No X-Rays', trans: 'zoom', source: 'MRI uses no ionizing radiation',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, br = S.at('brain'), xr = S.at('x-rays');
      v.board(ctx, 'slate');
      ctx.save(); ctx.translate(W / 2 - 100, 470); brainSlice(ctx, k, 230, lerp(0.4, 0, tween(u, 0, br + 0.4))); ctx.restore();
      v.label(ctx, 'THE BRAIN', 760, 140, 480, 330, tween(u, br - 0.1, br + 0.3), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
      v.cutout(ctx, 790, 800, { w: 260, h: 260, at: xr - 0.4, enter: 'pop', border: 8 }, c => { c.fillStyle = '#0b1020'; c.fillRect(-110, -110, 220, 220); c.font = '400 170px ArchivoBlack'; c.fillStyle = '#9fd4ff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('X', 0, 0); });
      v.cross(ctx, 790, 800, 110, tween(u, xr, xr + 0.4));
      v.headline(ctx, 'no *X-rays*', 400, 980, 56, { at: xr, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 62.54 "…an invention that changed how medicine sees the human body."
    start: 62.4, title: 'How Medicine Sees', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ch = S.at('changed');
      v.board(ctx, 'cream');
      ctx.save(); ctx.translate(250, 450); brainSlice(ctx, k, 150, 1); ctx.restore();
      v.label(ctx, '1977', 250, 760, 250, 650, tween(u, 0.2, 0.6), { mono: true, size: 26 });
      v.arrow(ctx, 420, 450, 520, 450, tween(u, ch - 0.2, ch + 0.3), RED, 9, -0.3);
      ctx.save(); ctx.translate(700, 450); brainSlice(ctx, k, 150, 0); ctx.restore();
      v.label(ctx, 'TODAY', 700, 760, 700, 650, tween(u, ch + 0.2, ch + 0.6), { color: RED, mono: true, size: 26 });
      v.headline(ctx, '*changed* medicine', W / 2, 920, 60, { at: ch });
    },
  },
  { // 64.30 "…how medicine sees the human body."
    start: 64.85, title: 'Seeing Inside', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, se = S.at('sees'), bo = S.at('body');
      v.board(ctx, 'slate');
      S.cam(lerp(1.15, 1.0, tween(u, 0, 2.4, ease.inOut)), W / 2, 480);
      v.cutout(ctx, W / 2, 480, { w: 700, h: 500, at: 0, enter: 'drop', border: 11 }, c => eye(c, k, 1.0, S.t));
      k.stamp(ctx, 'SEEN', W / 2, 900, 80, tween(u, bo - 0.05, bo + 0.3), -0.12, RED);
      void se;
    },
  },
  { // 67.44 outro: "Every legend has a beginning."
    start: 67.3, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.15, maxW: 820 });
      const art = [c => { c.translate(0, -50); magnet(c, k, 0.35); }, c => { c.translate(0, -70); brainSlice(c, k, 60, 0); }, c => mriScanner(c, k, 0.27, { patient: false })];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 170, at: 0.5 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'rumble', gain: 0.25 }, { t: 1.2, type: 'slide', gain: 0.3 }, { t: 2.0, type: 'buzz', gain: 0.25 },
  { t: 3.0, type: 'swish', gain: 0.3 }, { t: 3.3, type: 'pop', gain: 0.35 }, { t: 4.4, type: 'marker', gain: 0.45 }, { t: 4.6, type: 'stamp', gain: 0.5 },
  { t: 6.6, type: 'hit', gain: 0.5 },
  { t: 9.9, type: 'marker', gain: 0.4 }, { t: 10.2, type: 'pin', gain: 0.4 }, { t: 10.5, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 10.9, type: 'swish', gain: 0.3 }, { t: 11.0, type: 'clank', gain: 0.35 }, { t: 12.9, type: 'marker', gain: 0.35 },
  { t: 14.1, type: 'buzz', gain: 0.3 }, { t: 14.5, type: 'whoosh', gain: 0.3 }, { t: 15.9, type: 'ding', gain: 0.35 },
  { t: 18.4, type: 'counter', gain: 0.4 }, { t: 18.7, type: 'paper', gain: 0.45 }, { t: 19.8, type: 'marker', gain: 0.4 },
  { t: 20.9, type: 'scan', gain: 0.35 }, { t: 21.2, type: 'marker', gain: 0.35 },
  { t: 23.4, type: 'swish', gain: 0.3 }, { t: 24.3, type: 'riser', gain: 0.3 },
  { t: 25.5, type: 'static', gain: 0.25 }, { t: 26.4, type: 'marker', gain: 0.35 }, { t: 27.5, type: 'sparkle', gain: 0.4 },
  { t: 28.7, type: 'reverse', gain: 0.3 }, { t: 29.45, type: 'hit', gain: 0.5 },
  { t: 30.5, type: 'scan', gain: 0.35 }, { t: 30.9, type: 'marker', gain: 0.35 },
  { t: 33.2, type: 'pen', gain: 0.4 }, { t: 33.7, type: 'pen', gain: 0.35, pitch: 1.2 }, { t: 34.2, type: 'pen', gain: 0.35 }, { t: 34.6, type: 'marker', gain: 0.4 },
  { t: 36.4, type: 'whoosh', gain: 0.35 }, { t: 36.9, type: 'zoom', gain: 0.35 }, { t: 38.3, type: 'stamp', gain: 0.5 },
  { t: 39.6, type: 'scan', gain: 0.35 }, { t: 40.5, type: 'marker', gain: 0.35 },
  { t: 43.1, type: 'thud', gain: 0.45 }, { t: 44.0, type: 'rumble', gain: 0.3 }, { t: 45.4, type: 'marker', gain: 0.4 },
  { t: 47.5, type: 'counter', gain: 0.4 }, { t: 47.9, type: 'static', gain: 0.25 }, { t: 48.3, type: 'tick', gain: 0.3 },
  { t: 49.7, type: 'pin', gain: 0.4 }, { t: 49.9, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 50.1, type: 'pin', gain: 0.35, pitch: 0.9 }, { t: 50.6, type: 'pop', gain: 0.35 },
  { t: 52.1, type: 'sparkle', gain: 0.35 }, { t: 52.5, type: 'gong', gain: 0.35 }, { t: 53.0, type: 'marker', gain: 0.35 },
  { t: 54.5, type: 'swish', gain: 0.3 }, { t: 55.0, type: 'buzz', gain: 0.3 }, { t: 57.5, type: 'marker', gain: 0.35 }, { t: 58.7, type: 'marker', gain: 0.35 },
  { t: 59.5, type: 'pop', gain: 0.35 }, { t: 61.2, type: 'buzzer', gain: 0.3 },
  { t: 62.5, type: 'swish', gain: 0.3 }, { t: 63.4, type: 'marker', gain: 0.4 },
  { t: 64.9, type: 'zoom', gain: 0.3 }, { t: 65.9, type: 'stamp', gain: 0.55 },
  { t: 67.5, type: 'strum', gain: 0.45 }, { t: 68.3, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'E', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 5.6, mood: 'groove' }, { from: 5.6, to: 9.2, mood: 'tense' },
    { from: 9.2, to: 28.5, mood: 'groove' }, { from: 28.5, to: 30.4, mood: 'tense' }, { from: 30.4, to: 49.6, mood: 'drive' },
    { from: 49.6, to: 54.35, mood: 'triumph' }, { from: 54.35, to: 67.3, mood: 'groove' }, { from: 67.3, to: 72.5, mood: 'end' },
  ],
};
