// "How X-Rays Started" — OTTOMAN VOX: Röntgen's covered tube, a screen that
// glowed across a dark lab, "X" for unknown, Anna Bertha's hand with her ring,
// and the first Nobel Prize in Physics. Ottoman-miniature cutouts on a Vox
// research board; the X-ray plates glow pale blue on black.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Wilhelm Conrad Röntgen, physicist, University of Würzburg, Germany.
// - 8 November 1895: experimenting with a cathode-ray tube covered in black
//   card, he saw a barium platinocyanide screen glow across the room.
// - He called the unknown rays "X" rays.
// - 22 December 1895: the X-ray photograph of his wife Anna Bertha's hand,
//   showing her bones and her ring.
// - X-rays were in hospital use within months (1896).
// - 1901: the first Nobel Prize in Physics (NobelPrize.org).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How X-Rays Started',
  slug: 'x-rays-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.6,
  voice: 'voice.mp3',
  seed: 97,
  captionChars: 18,
  hook: { text: 'Seeing *INSIDE* the body', label: 'X-RAYS', until: 5.4, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 57.1 },
  freezes: [{ t: 37.95, dur: 0.85, label: 'HER WEDDING RING.', y: 0.26 }],
};

// ---------- the cast ----------
const RONTGEN = { robe: '#2a2a30', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#2a1c12', beard: 'long', beardColor: '#2a1c12', mustache: true };
const BERTHA = { robe: '#5a2a3a', robeP: 'dots', robePc: '#c9a0b0', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#6b4a32', beard: 'none' };
const HEKIM = { robe: '#20408f', inner: '#ecd57a', sash: '#c4371f', hat: 'turban', hatColor: '#20408f', beard: 'long', beardColor: '#cfc6b4' };
const PATIENT = { robe: '#d6973a', inner: '#f8f2e2', sash: '#3d8458', hat: 'fez', hatColor: '#c4371f', beard: 'short' };
const DARK = '#0b1020', BONE = '#e8f2ff', GLOW = '#9fd4ff', FLUO = '#b8ff7a', RED = '#d7342a';

// ---------- props drawn for this story ----------
// An X-ray of a hand and forearm on its own dark plate is drawn by the caller;
// this paints the bones (and faint flesh). Wrist at (0,0), fingers up, ~520·s tall.
// o: { ring, fracture, flesh }
function handBones(c, k, s = 1, o = {}) {
  c.save(); c.scale(s, s);
  const bone = (x0, y0, x1, y1, w) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineCap = 'round'; c.lineWidth = w + 6; c.strokeStyle = 'rgba(159,212,255,0.35)'; c.stroke(); c.lineWidth = w; c.strokeStyle = BONE; c.stroke(); c.lineWidth = w * 0.35; c.strokeStyle = 'rgba(120,150,190,0.55)'; c.stroke(); };
  if (o.flesh !== false) {
    c.save(); c.globalAlpha = 0.22; c.fillStyle = GLOW;
    c.beginPath(); c.moveTo(-70, 260); c.lineTo(-80, 20); c.quadraticCurveTo(-120, -60, -150, -150); c.quadraticCurveTo(-170, -200, -140, -210); c.lineTo(-70, -120);
    c.lineTo(-80, -360); c.quadraticCurveTo(-60, -400, -40, -360); c.lineTo(-20, -420); c.quadraticCurveTo(0, -460, 20, -420); c.lineTo(36, -400); c.quadraticCurveTo(56, -440, 76, -396); c.lineTo(90, -330); c.quadraticCurveTo(116, -350, 124, -300); c.lineTo(110, -80); c.quadraticCurveTo(100, 0, 80, 20); c.lineTo(70, 260); c.closePath(); c.fill();
    c.restore();
  }
  // forearm: radius + ulna
  bone(-34, 260, -30, 10, 26); bone(34, 260, 30, 6, 22);
  if (o.fracture) { c.save(); c.strokeStyle = DARK; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, 130); c.lineTo(-30, 124); c.lineTo(-38, 140); c.lineTo(-14, 136); c.stroke(); c.restore(); }
  // carpals
  const R = rng(5); for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(-40 + (i % 4) * 26, -14 - Math.floor(i / 4) * 28, 14, 12, R(), 0, TAU); c.fillStyle = BONE; c.fill(); c.strokeStyle = 'rgba(120,150,190,0.6)'; c.lineWidth = 2; c.stroke(); }
  // thumb + four fingers: [base x, base y, angle, lengths]
  const digits = [[-60, -40, -0.75, [80, 60, 46]], [-46, -70, -0.12, [110, 64, 42, 32]], [-10, -76, -0.02, [118, 72, 46, 34]], [26, -72, 0.07, [112, 66, 44, 32]], [56, -62, 0.2, [96, 52, 36, 28]]];
  digits.forEach(([x, y, a, lens], d) => {
    let px = x, py = y;
    lens.forEach((L, j) => { const nx = px + Math.sin(a) * L, ny = py - Math.cos(a) * L; bone(px, py, nx, ny, j === 0 ? 16 : 13 - j); px = nx + Math.sin(a) * 5; py = ny - Math.cos(a) * 5; if (o.ring && d === 3 && j === 1) { const rx = (px + nx) / 2 - Math.sin(a) * 30, ry = (py + ny) / 2 + Math.cos(a) * 30; c.save(); c.translate(rx, ry); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 22, 9, 0, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.shadowColor = '#ffffff'; c.shadowBlur = 16; c.stroke(); c.restore(); } });
  });
  c.restore();
}
// A dark X-ray plate w×h with the bones on it (drawn into a photo).
function xrayPlate(c, k, w, h, o = {}) {
  const g = c.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h / 2, Math.max(w, h) * 0.7); g.addColorStop(0, '#1c2848'); g.addColorStop(1, DARK);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h * (o.wy ?? 0.78)); handBones(c, k, (o.s || 1) * h / 760, o); c.restore();
}
// A Crookes / cathode-ray tube on a stand. Centre of the bulb (0,0), ~ 360·s wide.
// covered: the black card sleeve; on 0..1: the tube is running.
function crookesTube(c, k, s = 1, o = {}) {
  const P = k.P, on = o.on || 0, t = o.t || 0; c.save(); c.scale(s, s);
  k.rect(c, -10, 60, 20, 160, '#7a4a2a', P.ink, 2.5); k.rect(c, -80, 210, 160, 24, '#5a3b26', P.ink, 3);
  const bulb = () => { c.beginPath(); c.moveTo(-180, -14); c.lineTo(-90, -24); c.bezierCurveTo(-40, -110, 120, -110, 160, -10); c.bezierCurveTo(170, 20, 150, 70, 110, 80); c.bezierCurveTo(40, 100, -60, 60, -90, 24); c.lineTo(-180, 14); c.closePath(); };
  bulb(); c.fillStyle = `rgba(200,235,220,${0.35 + 0.35 * on})`; c.fill(); k.stroke(c, P.ink, 3);
  if (on) { c.save(); bulb(); c.clip(); c.globalAlpha = 0.4 * on * (0.8 + 0.2 * Math.sin(t * 40)); c.fillStyle = FLUO; c.fillRect(40, -100, 140, 200); c.restore(); }
  k.rect(c, -200, -6, 30, 12, '#bfc4c8', P.ink, 2); k.rect(c, -40, -120, 10, 40, '#bfc4c8', P.ink, 2); // electrodes
  if (o.covered) { c.save(); bulb(); c.globalAlpha = 0.94; c.fillStyle = '#121214'; c.fill(); c.restore(); bulb(); k.stroke(c, P.ink, 4); c.font = '700 22px PlexMono'; c.fillStyle = '#5a5a60'; c.textAlign = 'center'; c.fillText('BLACK CARD', 30, 4); }
  c.restore();
}
// A Ruhmkorff induction coil with a spark gap. Base centre (0,0), ~ 320·s wide.
function coil(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0; c.save(); c.scale(s, s);
  k.rect(c, -170, -20, 340, 20, '#5a3b26', P.ink, 3);
  k.rect(c, -140, -130, 280, 110, '#2a2a30', P.ink, 3);
  for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(-130 + i * 11, -128); c.lineTo(-130 + i * 11, -22); k.stroke(c, '#b5651d', 3); }
  for (const x of [-60, 60]) { k.rect(c, x - 4, -220, 8, 90, '#bfc4c8', P.ink, 2); k.circle(c, x * 0.3, -220, 10, '#d9d9d2', P.ink, 2); }
  if (o.spark) { c.beginPath(); c.moveTo(-18, -220); const R = rng(Math.floor(t * 20)); for (let i = 1; i < 6; i++) c.lineTo(-18 + i * 6, -220 + (R() - 0.5) * 18); c.lineTo(18, -220); c.lineWidth = 4; c.strokeStyle = '#e8f6ff'; c.shadowColor = GLOW; c.shadowBlur = 14; c.stroke(); c.shadowBlur = 0; }
  c.restore();
}
// The fluorescent screen: a card painted with barium platinocyanide. Centre (0,0).
function glowScreen(c, k, w, h, glow) {
  const P = k.P;
  k.rect(c, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, '#5a3b26', P.ink, 3);
  c.fillStyle = '#d9e8c8'; c.fillRect(-w / 2, -h / 2, w, h);
  if (glow > 0) { c.save(); c.globalAlpha = glow; c.shadowColor = FLUO; c.shadowBlur = 60; c.fillStyle = FLUO; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }
  k.rect(c, -6, h / 2 + 10, 12, 120, '#5a3b26', P.ink, 2);
}
// A skeleton seen through a screen (for "see inside"). Feet (0,0), ~ 600·s tall.
function skeleton(c, k, s = 1, t = 0) {
  c.save(); c.scale(s, s);
  const b = (pts, w) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w + 6; c.strokeStyle = 'rgba(159,212,255,0.35)'; c.stroke(); c.lineWidth = w; c.strokeStyle = BONE; c.stroke(); };
  const sw = Math.sin(t * 6) * 18;
  c.beginPath(); c.ellipse(0, -560, 44, 54, 0, 0, TAU); c.fillStyle = BONE; c.fill();
  c.fillStyle = DARK; c.beginPath(); c.ellipse(-16, -566, 10, 12, 0, 0, TAU); c.ellipse(16, -566, 10, 12, 0, 0, TAU); c.fill();
  b([[0, -505], [0, -300]], 12);
  for (let i = 0; i < 6; i++) { const y = -480 + i * 28; b([[0, y], [-70 + i * 3, y + 20], [-62, y + 34]], 6); b([[0, y], [70 - i * 3, y + 20], [62, y + 34]], 6); }
  b([[-80, -490], [80, -490]], 9);
  b([[-80, -490], [-96 + sw * 0.3, -380], [-90 + sw, -280]], 10); b([[80, -490], [96 - sw * 0.3, -380], [90 - sw, -280]], 10);
  c.beginPath(); c.ellipse(0, -290, 66, 34, 0, 0, TAU); c.fillStyle = BONE; c.fill();
  b([[-36, -280], [-40 - sw * 0.5, -140], [-40 - sw, 0]], 13); b([[36, -280], [40 + sw * 0.5, -140], [40 + sw, 0]], 13);
  c.restore();
}
// A gold medal with a profile in relief. Centre (0,0), radius r.
function medal(c, k, r) {
  const P = k.P;
  c.beginPath(); c.moveTo(-r * 0.35, -r * 0.9); c.lineTo(-r * 0.55, -r * 2.2); c.lineTo(-r * 0.1, -r * 2.2); c.lineTo(0, -r * 0.95); c.lineTo(r * 0.1, -r * 2.2); c.lineTo(r * 0.55, -r * 2.2); c.lineTo(r * 0.35, -r * 0.9); c.closePath(); k.fillStroke(c, '#2f4a6b', P.ink, 3);
  const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, P.goldLight); g.addColorStop(1, P.goldDark);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = g; c.fill(); k.stroke(c, P.goldDeep, 5);
  k.circle(c, 0, 0, r * 0.86, null, P.goldDeep, 2);
  c.save(); c.scale(r / 200, r / 200); // a bearded profile facing left
  c.beginPath(); c.moveTo(40, 140); c.lineTo(40, 60); c.quadraticCurveTo(80, 30, 70, -40); c.quadraticCurveTo(60, -120, -10, -120); c.quadraticCurveTo(-70, -110, -70, -50); c.lineTo(-90, -20); c.lineTo(-70, -10); c.quadraticCurveTo(-80, 40, -40, 70); c.quadraticCurveTo(-20, 110, 0, 140); c.closePath();
  c.fillStyle = 'rgba(143,108,20,0.55)'; c.fill(); k.stroke(c, P.goldDeep, 3);
  c.restore();
}
// A lightbox on the wall showing a chest X-ray. Centre (0,0), w×h.
function lightbox(c, k, w, h) {
  const P = k.P;
  k.rect(c, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, '#c9cdd0', P.ink, 3);
  c.fillStyle = '#eef6ff'; c.fillRect(-w / 2, -h / 2, w, h);
  c.fillStyle = DARK; c.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
  c.save(); c.beginPath(); c.rect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); c.clip();
  c.strokeStyle = BONE; c.lineWidth = 8; c.beginPath(); c.moveTo(0, -h / 2 + 30); c.lineTo(0, h / 2 - 30); c.stroke();
  for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -h * 0.32 + i * h * 0.09); c.quadraticCurveTo(sd * w * 0.38, -h * 0.36 + i * h * 0.09, sd * w * 0.32, -h * 0.22 + i * h * 0.09); c.lineWidth = 6; c.strokeStyle = 'rgba(232,242,255,0.85)'; c.stroke(); }
  c.restore();
}

export const scenes = [
  { // 0.18 "Imagine doctors trying to find a broken bone…"
    start: 0, title: 'X-Rays',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bn = S.at('broken') - 0.5;
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.45)), W / 2, 460);
      v.photo(ctx, W / 2, 400, 640, 760, { rot: -0.03, at: -0.12, enter: 'slap', print: false, border: 14, tape: true }, (c, w, h) => xrayPlate(c, k, w, h, { fracture: true, s: 1.3, wy: 0.3 }));
      v.circle(ctx, 426, 540, 100, 60, tween(u, bn - 0.1, bn + 0.4), RED, 8);
      v.label(ctx, 'BROKEN BONE', 760, 360, 520, 520, tween(u, bn, bn + 0.5), { color: RED, mono: true, size: 26 });
    },
  },
  { // 3.08 "…without opening the human body."
    start: 2.45, title: 'The Problem', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, op = S.at('opening'), bd = S.at('body');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.9)), W / 2, 560);
      v.cutout(ctx, 300, 1000, { w: 320, h: 580, ox: 160, oy: 560, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HEKIM, s: 1.8, armF: [-1.3, 0.4], look: 0.3, mood: u > bd ? 'sad' : 'calm' }));
      v.cutout(ctx, 680, 1000, { w: 320, h: 580, ox: 160, oy: 560, at: 0.15, enter: 'right', border: 10 }, c => k.figure(c, 0, 0, { ...PATIENT, s: 1.8, face: -1, armF: [-1.0, 1.5], mood: 'sad' }));
      v.cutout(ctx, 480, 300, { w: 260, h: 140, at: op - 0.2, enter: 'pop', border: 7, rot: -0.4 }, c => { c.beginPath(); c.moveTo(-110, 0); c.lineTo(40, -10); c.quadraticCurveTo(110, -10, 110, 6); c.lineTo(40, 10); c.lineTo(-110, 10); c.closePath(); k.fillStroke(c, '#c9cdd0', P.ink, 3); });
      v.cross(ctx, 480, 300, 120, tween(u, op + 0.2, op + 0.6));
      v.label(ctx, 'NO WAY TO LOOK INSIDE', W / 2, 120, 680, 500, tween(u, bd - 0.1, bd + 0.5), { color: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 5.50 "Before this invention, that was a serious challenge."
    start: 5.4, title: 'Before 1895', trans: 'push', source: 'Vesalius, De humani corporis fabrica (1543)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, be = S.at('Before'), ch = S.at('challenge');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.6)), W / 2, 520);
      v.photo(ctx, W / 2, 520, 640, 840, { rot: 0.02, at: 0, enter: 'drop', caption: 'Anatomy book, 1543', print: { mode: 'duo', cell: 6, dark: '#3a2a1a', light: '#efe2c0' } }, (c, w, h) => {
        c.fillStyle = '#2a1c12'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h - 40);
        // an engraved skeleton (drawn dark on paper)
        c.globalCompositeOperation = 'source-over'; c.save(); c.scale(1, 1); skeleton(c, k, 1.15, 0); c.restore(); c.restore();
      });
      k.stamp(ctx, 'GUESSWORK', 700, 940, 60, tween(u, ch - 0.05, ch + 0.35), -0.14, RED);
      v.label(ctx, 'DRAWINGS, NOT SIGHT', 240, 120, 380, 300, tween(u, be + 0.4, be + 0.9), { mono: true, size: 24 });
    },
  },
  { // 9.26 "This is how x-rays started."
    start: 9.1, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('x-rays'), 0.05, 0.3);
      v.chapter(ctx, 1, '*X-rays*', tween(u, 0, 1.2));
    },
  },
  { // 11.62 "In 1895,…"
    start: 11.4, title: '1895', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1895');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1880) / 30 * 760;
      S.cam(lerp(1.0, 1.3, tween(u, yr, yr + 1.0, ease.inOut)), lerp(W / 2, X(1895), tween(u, yr, yr + 1.0, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1880, 1910, tween(u, 0, 0.5), [{ y: 1895, text: 'X-rays', k: tween(u, yr - 0.1, yr + 0.3), color: RED }, { y: 1901, text: 'Nobel', k: tween(u, yr + 0.4, yr + 0.7), color: P.lapis }], { step: 1 });
    },
  },
  { // 13.14 "…a German physicist named Wilhelm Conrad Röntgen…"
    start: 13.0, title: 'Wilhelm Röntgen', trans: 'slide', source: 'NobelPrize.org; University of Würzburg',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ph = S.at('physicist'), wr = S.at('Wilhelm');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.3)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Wilhelm Conrad Röntgen', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 10, { ...RONTGEN, s: 2.6, armF: [-0.5, 1.0], look: 0.1 });
      });
      v.label(ctx, 'PHYSICIST', 780, 240, 440, 330, tween(u, ph - 0.1, ph + 0.5), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'WÜRZBURG, GERMANY', 760, 900, 600, 760, tween(u, wr, wr + 0.5), { color: P.lapis, mono: true, size: 24 });
    },
  },
  { // 16.38 "…was experimenting with electrical equipment in his laboratory."
    start: 16.3, title: 'The Laboratory', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, el = S.at('electrical'), lb = S.at('laboratory');
      v.board(ctx, 'kraft');
      ctx.fillStyle = '#3a2e24'; ctx.fillRect(0, 0, W, 700); ctx.fillStyle = '#5a3b26'; ctx.fillRect(0, 700, W, 60);
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.9)), W / 2, 520);
      v.cutout(ctx, 300, 700, { w: 380, h: 300, ox: 190, oy: 270, at: 0.05, enter: 'up', border: 9 }, c => coil(c, k, 1.0, { spark: u > el - 0.2, t: S.t }));
      v.cutout(ctx, 660, 520, { w: 460, h: 380, ox: 230, oy: 150, at: 0.2, enter: 'drop', border: 9 }, c => crookesTube(c, k, 1.0, { on: u > el ? 1 : 0, t: S.t }));
      c2(ctx);
      function c2(c) { if (u > el - 0.2) { c.save(); c.strokeStyle = '#b5651d'; c.lineWidth = 5; c.beginPath(); c.moveTo(360, 480); c.bezierCurveTo(420, 380, 440, 520, 470, 510); c.stroke(); c.restore(); } }
      v.cutout(ctx, 180, 1050, { w: 300, h: 540, ox: 150, oy: 520, at: 0.3, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...RONTGEN, s: 1.65, armF: [-1.1, 0.5], look: 0.2 }));
      v.label(ctx, 'CATHODE-RAY TUBE', 720, 140, 660, 400, tween(u, el, el + 0.5), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'INDUCTION COIL', 600, 960, 330, 640, tween(u, lb - 0.2, lb + 0.4), { mono: true, size: 24 });
    },
  },
  { // 20.32 "Suddenly, he noticed something strange."
    start: 20.2, title: 'Something Strange', trans: 'cut', source: '8 November 1895',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('Suddenly'), st = S.at('strange');
      ctx.fillStyle = '#07090f'; ctx.fillRect(0, 0, W, H);
      const glow = tween(u, su + 0.3, st + 0.3);
      if (glow > 0) { const g = ctx.createRadialGradient(780, 380, 10, 780, 380, 260); g.addColorStop(0, `rgba(184,255,122,${0.55 * glow})`); g.addColorStop(1, 'rgba(184,255,122,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.globalAlpha = glow; ctx.fillStyle = FLUO; ctx.shadowColor = FLUO; ctx.shadowBlur = 40; ctx.fillRect(720, 320, 120, 120); ctx.restore(); }
      v.cutout(ctx, 260, 1040, { w: 340, h: 620, ox: 170, oy: 600, at: 0, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...RONTGEN, s: 1.95, look: lerp(0.2, -0.6, tween(u, st - 0.2, st + 0.3, ease.outBack)), armF: [-0.3, 0.6], mood: 'calm' }));
      S.fx.rings(ctx, u, st, 780, 380, { color: FLUO });
      v.label(ctx, 'A GLOW IN THE DARK', 640, 700, 780, 440, tween(u, st + 0.1, st + 0.6), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 23.40 "A nearby screen started glowing, even though the light was blocked."
    start: 23.3, title: 'The Glowing Screen', trans: 'push', source: 'Barium platinocyanide screen',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sc = S.at('screen'), gl = S.at('glowing'), bl = S.at('blocked');
      ctx.fillStyle = '#0d1018'; ctx.fillRect(0, 0, W, H);
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4)), W / 2, 520);
      v.cutout(ctx, 280, 560, { w: 460, h: 380, ox: 230, oy: 150, at: 0, enter: 'drop', border: 9 }, c => crookesTube(c, k, 1.0, { covered: true }));
      v.cutout(ctx, 760, 500, { w: 260, h: 420, ox: 130, oy: 180, at: sc - 0.2, enter: 'right', border: 9 }, c => glowScreen(c, k, 200, 300, tween(u, gl - 0.1, gl + 0.5) * (0.85 + 0.15 * Math.sin(S.t * 9))));
      const kr = tween(u, gl, gl + 0.8);
      if (kr > 0) { ctx.save(); ctx.setLineDash([16, 14]); ctx.lineDashOffset = -S.t * 60; ctx.strokeStyle = `rgba(159,212,255,${0.8 * kr})`; ctx.lineWidth = 5; for (const dy of [-50, 0, 50]) { ctx.beginPath(); ctx.moveTo(460, 560 + dy * 0.4); ctx.lineTo(lerp(460, 640, kr), 500 + dy); ctx.stroke(); } ctx.restore(); }
      v.label(ctx, 'LIGHT BLOCKED', 280, 860, 280, 600, tween(u, bl - 0.1, bl + 0.4), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'IT GLOWED ANYWAY', 760, 900, 760, 680, tween(u, gl + 0.2, gl + 0.7), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 27.52 "He discovered a completely new type of invisible radiation."
    start: 27.4, title: 'X for Unknown', trans: 'swipe', source: 'Röntgen, "On a New Kind of Rays" (Dec 1895)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, nw = S.at('new'), iv = S.at('invisible'), ra = S.at('radiation');
      v.board(ctx, 'slate');
      S.fx.punch(ctx, u, nw, 0.05, 0.3);
      const p = ease.outBack(tween(u, 0.1, 0.6));
      ctx.save(); ctx.translate(W / 2, 400); ctx.scale(p, p); ctx.font = v.FONT.block(420); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4f1e8'; ctx.shadowColor = GLOW; ctx.shadowBlur = 40; ctx.fillText('X', 0, 0); ctx.restore();
      v.headline(ctx, 'X = *unknown*', W / 2, 760, 70, { at: iv - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.headline(ctx, 'invisible rays', W / 2, 880, 44, { at: ra - 0.1, font: v.FONT.mono, color: GLOW });
    },
  },
  { // 31.66 "To test it, he placed his wife's hand near the equipment…"
    start: 31.5, title: "Anna Bertha's Hand", trans: 'slide', source: '22 December 1895',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wf = S.at("wife's"), hd = S.at('hand');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.12, tween(u, hd - 0.4, hd + 0.8, ease.inOut)), W / 2, 600);
      k.rect(ctx, 60, 760, W - 120, 36, '#5a3b26', P.ink, 3);
      v.cutout(ctx, 520, 470, { w: 460, h: 380, ox: 230, oy: 150, at: 0, enter: 'drop', border: 9 }, c => crookesTube(c, k, 0.95, { covered: true }));
      v.cutout(ctx, 520, 760, { w: 340, h: 60, ox: 170, oy: 50, at: 0.2, enter: 'up', border: 6 }, c => k.rect(c, -160, -40, 320, 36, '#2a2a30', P.ink, 2.5));
      v.cutout(ctx, 760, 1050, { w: 300, h: 540, ox: 150, oy: 520, at: wf - 0.3, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...BERTHA, s: 1.65, face: -1, armF: [lerp(-0.2, -1.4, tween(u, hd - 0.1, hd + 0.4, ease.outBack)), 0.6], look: 0.4 }));
      v.cutout(ctx, 200, 1050, { w: 300, h: 540, ox: 150, oy: 520, at: 0.1, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...RONTGEN, s: 1.65, armF: [-0.9, 0.7], look: 0.2 }));
      v.label(ctx, 'ANNA BERTHA RÖNTGEN', 680, 160, 760, 500, tween(u, wf, wf + 0.5), { color: RED, size: 24 });
      v.label(ctx, 'PHOTO PLATE', 300, 900, 450, 740, tween(u, hd + 0.4, hd + 0.9), { mono: true, size: 22 });
    },
  },
  { // 35.24 "…and captured an image showing her bones and wedding ring."
    start: 35.1, title: 'The First X-Ray Photo', trans: 'zoom', source: 'Röntgen, 22 December 1895',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, im = S.at('image'), bo = S.at('bones'), rg = S.at('ring');
      v.board(ctx, 'slate');
      S.cam(lerp(1.0, 1.14, tween(u, bo - 0.3, rg + 0.4, ease.inOut)), W / 2, 500);
      v.photo(ctx, W / 2, 520, 600, 860, { rot: 0.02, at: im - 0.3, enter: 'drop', caption: 'Hand mit Ringen, 1895', print: false, border: 16 }, (c, w, h) => xrayPlate(c, k, w, h, { ring: true, s: 1.05 }));
      v.label(ctx, 'BONES', 160, 800, 400, 700, tween(u, bo, bo + 0.5), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 26 });
      v.circle(ctx, 545, 490, 66, 52, tween(u, rg - 0.45, rg - 0.08), RED, 8);
    },
  },
  { // 38.90 "For the first time, doctors…"
    start: 38.8, title: 'For the First Time', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fi = S.at('first'), dc = S.at('doctors');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, 620, 380, u, { color: 'rgba(159,212,255,0.45)', alpha: 0.4 });
      v.cutout(ctx, 620, 400, { w: 300, h: 420, at: 0.05, enter: 'pop', border: 9 }, c => { c.save(); c.translate(-140, -200); xrayPlate(c, k, 280, 400, { fracture: true }); c.restore(); });
      v.cutout(ctx, 330, 1050, { w: 340, h: 620, ox: 170, oy: 600, at: 0.0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HEKIM, s: 1.95, armF: [-2.2, 0.2], look: -0.6, mood: 'happy' }));
      v.headline(ctx, 'the *first* time', 640, 900, 60, { at: fi, maxW: 520 });
      v.label(ctx, 'DOCTORS', 820, 140, 420, 470, tween(u, dc - 0.1, dc + 0.4), { mono: true, size: 26 });
    },
  },
  { // 41.04 "…a way to see inside the human body without surgery."
    start: 41.0, title: 'Without Surgery', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, si = S.at('inside'), su = S.at('surgery');
      v.board(ctx, 'kraft');
      const walk = tween(u, 0, 2.9);
      const px = lerp(-120, W + 120, walk), sx0 = 330, sx1 = 650;
      // the figure walks behind an X-ray screen: outside it is a person, inside it is a skeleton
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sx0, H); ctx.rect(sx1, 0, W - sx1, H); ctx.clip();
      k.figure(ctx, px, 980, { ...PATIENT, s: 2.0, walk: S.t * 7 }); ctx.restore();
      ctx.fillStyle = '#5a3b26'; ctx.fillRect(sx0 - 20, 160, 20, 860); ctx.fillRect(sx1, 160, 20, 860);
      ctx.save(); ctx.beginPath(); ctx.rect(sx0, 180, sx1 - sx0, 820); ctx.clip(); ctx.fillStyle = DARK; ctx.fillRect(sx0, 180, sx1 - sx0, 820); ctx.translate(px, 980); skeleton(ctx, k, 1.05, S.t); ctx.restore();
      ctx.strokeStyle = '#5a3b26'; ctx.lineWidth = 6; ctx.strokeRect(sx0, 180, sx1 - sx0, 820);
      v.label(ctx, 'SEE INSIDE', 820, 260, sx1 - 40, 360, tween(u, si - 0.1, si + 0.4), { color: P.lapis, mono: true, size: 26 });
      k.stamp(ctx, 'NO SURGERY', 470, 1010, 54, tween(u, su - 0.05, su + 0.3), -0.1, RED);
    },
  },
  { // 44.26 "His discovery transformed medical diagnosis…"
    start: 43.95, title: 'In Hospitals', trans: 'slide', source: 'Clinical X-rays from early 1896',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('transformed'), dg = S.at('diagnosis');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.3)), W / 2, 520);
      ctx.fillStyle = '#d9e2e6'; ctx.fillRect(0, 0, W, 720);
      v.cutout(ctx, 620, 380, { w: 480, h: 560, at: 0.05, enter: 'drop', border: 10 }, c => lightbox(c, k, 400, 480));
      v.cutout(ctx, 220, 1050, { w: 320, h: 580, ox: 160, oy: 560, at: 0.15, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HEKIM, s: 1.8, armF: [lerp(-0.4, -1.9, tween(u, tr, tr + 0.4, ease.outBack)), 0.3], look: -0.3, mood: 'happy' }));
      v.headline(ctx, 'in hospitals by *1896*', 640, 900, 52, { at: dg - 0.2, maxW: 560 });
    },
  },
  { // 47.42 "…and earned him the first Nobel Prize in physics in 1901."
    start: 47.3, title: 'Nobel Prize, 1901', trans: 'zoom', source: 'NobelPrize.org',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, nb = S.at('Nobel'), yr = S.at('1901');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 470, u, { color: 'rgba(236,213,122,0.45)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 520, { w: 460, h: 640, ox: 230, oy: 230, at: nb - 0.4, enter: 'drop', border: 10 }, c => medal(c, k, 180));
      v.headline(ctx, 'The *first* Nobel Prize in Physics', W / 2, 860, 52, { at: nb, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 860 });
      v.counter(ctx, W / 2, 120, 1895, 1901, tween(u, yr - 0.4, yr + 0.4), { size: 120, comma: false, color: v.VP.cream, hi: v.VP.red });
      S.fx.burst(ctx, u, yr + 0.2, W / 2, 520, { kind: 'stars', n: 18 });
    },
  },
  { // 51.40 "An accidental discovery that changed medicine forever."
    start: 51.3, title: 'Forever', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ac = S.at('accidental'), fo = S.at('forever');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4)), W / 2, 560);
      v.cutout(ctx, 240, 620, { w: 320, h: 460, at: 0.05, enter: 'drop', border: 9 }, c => { c.save(); c.translate(-150, -220); xrayPlate(c, k, 300, 440, { ring: true }); c.restore(); });
      v.label(ctx, '1895', 240, 1000, 240, 860, tween(u, ac - 0.2, ac + 0.3), { mono: true, size: 28 });
      k.stamp(ctx, 'ACCIDENT', 240, 260, 56, tween(u, ac - 0.05, ac + 0.3), -0.16, RED);
      v.arrow(ctx, 420, 620, 540, 620, tween(u, ac + 0.6, ac + 1.1), RED, 9, -0.3);
      v.cutout(ctx, 720, 620, { w: 360, h: 460, at: ac + 1.0, enter: 'pop', border: 9 }, c => lightbox(c, k, 300, 380));
      v.label(ctx, 'TODAY', 720, 1000, 720, 860, tween(u, fo - 0.4, fo), { mono: true, size: 28 });
      S.fx.rings(ctx, u, fo, 720, 620, { color: v.VP.hi });
    },
  },
  { // 55.44 outro: "Every legend has a beginning."
    start: 55.3, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.2, maxW: 820 });
      const art = [c => crookesTube(c, k, 0.42, { on: 1 }), c => { c.save(); c.translate(-80, -180); xrayPlate(c, k, 160, 210, { ring: true }); c.restore(); }, c => { c.translate(0, -60); medal(c, k, 60); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1120, { w: 210, h: 220, ox: 105, oy: 170, at: 0.5 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.15, type: 'static', gain: 0.2 }, { t: 2.6, type: 'crack', gain: 0.45 }, { t: 2.65, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'swish', gain: 0.3 }, { t: 3.3, type: 'pop', gain: 0.35 }, { t: 3.75, type: 'marker', gain: 0.4 }, { t: 4.3, type: 'buzzer', gain: 0.25 },
  { t: 5.5, type: 'scan', gain: 0.35 }, { t: 6.4, type: 'pen', gain: 0.3 }, { t: 7.9, type: 'stamp', gain: 0.55 },
  { t: 10.2, type: 'hit', gain: 0.5 },
  { t: 11.7, type: 'marker', gain: 0.4 }, { t: 12.2, type: 'pin', gain: 0.4 }, { t: 12.5, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 13.1, type: 'scan', gain: 0.35 }, { t: 13.6, type: 'pop', gain: 0.35 }, { t: 14.7, type: 'marker', gain: 0.35 },
  { t: 16.4, type: 'swish', gain: 0.3 }, { t: 17.5, type: 'buzz', gain: 0.35 }, { t: 17.7, type: 'crack', gain: 0.25, pitch: 1.4 }, { t: 18.5, type: 'marker', gain: 0.35 },
  { t: 20.3, type: 'rumble', gain: 0.25 }, { t: 21.0, type: 'reverse', gain: 0.35 }, { t: 22.0, type: 'sparkle', gain: 0.4 },
  { t: 23.4, type: 'swish', gain: 0.3 }, { t: 24.8, type: 'buzz', gain: 0.3 }, { t: 25.0, type: 'sparkle', gain: 0.3 }, { t: 26.6, type: 'marker', gain: 0.4 },
  { t: 27.5, type: 'hit', gain: 0.45 }, { t: 28.7, type: 'boom', gain: 0.45 }, { t: 29.8, type: 'marker', gain: 0.4 }, { t: 30.3, type: 'static', gain: 0.2 },
  { t: 31.6, type: 'swish', gain: 0.3 }, { t: 33.1, type: 'footsteps', gain: 0.3 }, { t: 33.5, type: 'pop', gain: 0.35 }, { t: 34.0, type: 'buzz', gain: 0.3 },
  { t: 35.4, type: 'shutter', gain: 0.45 }, { t: 35.8, type: 'scan', gain: 0.35 }, { t: 36.9, type: 'marker', gain: 0.4 }, { t: 37.85, type: 'ding', gain: 0.4 },
  { t: 38.9, type: 'sparkle', gain: 0.35 }, { t: 39.1, type: 'marker', gain: 0.35 }, { t: 40.1, type: 'pop', gain: 0.35 },
  { t: 41.1, type: 'footsteps', gain: 0.35 }, { t: 42.2, type: 'scan', gain: 0.3 }, { t: 43.04, type: 'stamp', gain: 0.55 },
  { t: 44.1, type: 'swish', gain: 0.3 }, { t: 45.0, type: 'click', gain: 0.4 }, { t: 46.2, type: 'marker', gain: 0.4 },
  { t: 47.5, type: 'reverse', gain: 0.35 }, { t: 48.5, type: 'gong', gain: 0.4 }, { t: 50.2, type: 'counter', gain: 0.4 }, { t: 50.4, type: 'applause', gain: 0.3 },
  { t: 51.5, type: 'stamp', gain: 0.5 }, { t: 52.8, type: 'pop', gain: 0.4 }, { t: 54.1, type: 'chime', gain: 0.4 },
  { t: 55.5, type: 'strum', gain: 0.45 }, { t: 56.3, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 9.1, mood: 'sad' }, { from: 9.1, to: 11.4, mood: 'tense' },
    { from: 11.4, to: 20.2, mood: 'groove' }, { from: 20.2, to: 27.4, mood: 'tense' }, { from: 27.4, to: 38.8, mood: 'drive' },
    { from: 38.8, to: 51.3, mood: 'groove' }, { from: 51.3, to: 55.3, mood: 'triumph' }, { from: 55.3, to: 59.6, mood: 'end' },
  ],
};
