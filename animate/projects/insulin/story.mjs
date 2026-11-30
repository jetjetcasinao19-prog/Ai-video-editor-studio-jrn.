// "How Insulin Started" — OTTOMAN VOX: Banting, Best, Macleod and Collip in
// Toronto, 1921–22, and Leonard Thompson, 14, the first successful patient.
// Ottoman-miniature cutouts on a Vox research board: timeline, portraits,
// a pancreas, a flask that clears, a calendar page, a crowd.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Before insulin, type 1 diabetes had no effective treatment; doctors used
//   near-starvation diets.
// - 1921, University of Toronto: surgeon Frederick Banting and student Charles
//   Best, in Professor J. J. R. Macleod's lab, made extracts of the pancreas.
// - Biochemist James Collip purified the extract.
// - Leonard Thompson, 14, Toronto General Hospital: first injection 11 January
//   1922; the first successful treatment, with Collip's purer extract,
//   23 January 1922.
// - Mass production began in 1923; Banting, Best and Collip sold the patent to
//   the University of Toronto for $1 each.
// Sources: University of Toronto (Discovery and Early Development of Insulin);
// NobelPrize.org (1923).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Insulin Started',
  slug: 'insulin-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 63.0,
  voice: 'voice.mp3',
  seed: 137,
  captionChars: 18,
  hook: { text: 'Its first patient was *14*', label: 'INSULIN', until: 6.9, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 60.5 },
  freezes: [{ t: 50.45, dur: 0.85, label: 'IT WORKED.', y: 0.26 }],
};

// ---------- the cast ----------
const BANTING = { robe: '#3a4656', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#3a2a20', beard: 'none' };
const BEST = { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#20408f', hat: 'cap', hatColor: '#6b4a32', beard: 'none' };
const MACLEOD = { robe: '#26221e', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#8a8780', beard: 'none', mustache: true, glasses: true };
const COLLIP = { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#3d8458', hat: 'cap', hatColor: '#2a1c12', beard: 'none', glasses: true };
const LEONARD = { robe: '#9fb8c8', inner: '#f8f2e2', sash: '#5a6b7a', hat: 'cap', hatColor: '#8a5a34', beard: 'none' };
const DOCTOR = { robe: '#20408f', inner: '#ecd57a', sash: '#c4371f', hat: 'turban', hatColor: '#20408f', beard: 'long', beardColor: '#cfc6b4' };
const CROWD = [
  { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', beard: 'short' },
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'none' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#8e2414', hat: 'fez', hatColor: '#c4371f', beard: 'long', beardColor: '#cfc6b4' },
  { robe: '#a99ac6', inner: '#f8f2e2', sash: '#d6973a', hat: 'cap', hatColor: '#5a3b26', beard: 'none' },
  { robe: '#d6973a', inner: '#f8f2e2', sash: '#20408f', hat: 'turban', hatColor: '#20408f', beard: 'none', mustache: true },
  { robe: '#5a3b26', inner: '#f8f2e2', sash: '#3d8458', hat: 'cap', hatColor: '#c4371f', beard: 'short' },
];
const RED = '#d7342a', GLASS = 'rgba(210,232,240,0.6)', AMBER = '#d9a441';

// ---------- props drawn for this story ----------
// A 1920s insulin vial: glass, rubber stopper, paper label. Base centre (0,0), ~ 300·s tall.
function vial(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-70, 0); c.lineTo(-70, -200); c.quadraticCurveTo(-70, -230, -36, -236); c.lineTo(-36, -262); c.lineTo(36, -262); c.lineTo(36, -236); c.quadraticCurveTo(70, -230, 70, -200); c.lineTo(70, 0); c.closePath();
  c.fillStyle = GLASS; c.fill();
  c.save(); c.clip(); c.fillStyle = o.cloudy ? 'rgba(200,180,120,0.75)' : 'rgba(240,230,190,0.55)'; c.fillRect(-80, -150, 160, 160); c.restore();
  c.beginPath(); c.moveTo(-70, 0); c.lineTo(-70, -200); c.quadraticCurveTo(-70, -230, -36, -236); c.lineTo(-36, -262); c.lineTo(36, -262); c.lineTo(36, -236); c.quadraticCurveTo(70, -230, 70, -200); c.lineTo(70, 0); c.closePath(); k.stroke(c, P.ink, 3.5);
  k.rect(c, -42, -292, 84, 34, '#8e2414', P.ink, 3); k.rect(c, -46, -270, 92, 12, '#c9cdd0', P.ink, 2);
  k.rect(c, -62, -170, 124, 96, '#f4ead2', P.ink, 2.5);
  c.font = '700 26px Garamond'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('INSULIN', 0, -136);
  c.font = '500 14px PlexMono'; c.fillText('TORONTO', 0, -104);
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(-58, -220, 12, 210);
  c.restore();
}
// A glass syringe with a steel needle. Needle tip at (0,0), pointing left. ~ 420·s long.
function syringe(c, k, s = 1, push = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(90, -4); c.lineTo(90, 4); c.closePath(); k.fillStroke(c, '#c9cdd0', P.ink, 2);
  k.rect(c, 90, -12, 24, 24, '#b9bec4', P.ink, 2);
  k.rect(c, 114, -30, 200, 60, GLASS, P.ink, 3);
  const fill = lerp(180, 30, clamp(push));
  k.rect(c, 116, -26, fill, 52, 'rgba(240,230,190,0.75)', null);
  for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(114 + i * 25, -30); c.lineTo(114 + i * 25, -18); k.stroke(c, P.ink, 1.5); }
  k.rect(c, 114 + fill, -26, 14, 52, '#5a5a60', P.ink, 2);
  c.beginPath(); c.moveTo(128 + fill, 0); c.lineTo(340, 0); k.stroke(c, P.ink, 8); k.stroke(c, '#8a8f94', 4);
  k.rect(c, 330, -34, 16, 68, '#c9cdd0', P.ink, 2.5); k.rect(c, 300, -44, 10, 88, '#c9cdd0', P.ink, 2);
  c.restore();
}
// The pancreas: a long lobed organ with its islets. Centre (0,0), ~ 520·s wide.
function pancreas(c, k, s = 1, islets = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-250, 30); c.bezierCurveTo(-260, -60, -150, -80, -80, -40); c.bezierCurveTo(0, -10, 120, -70, 220, -60); c.bezierCurveTo(270, -50, 270, 0, 220, 10); c.bezierCurveTo(120, 30, 20, 40, -60, 70); c.bezierCurveTo(-150, 110, -240, 100, -250, 30); c.closePath();
  k.fillStroke(c, '#e8b48a', P.ink, 4);
  c.save(); c.clip(); const R = rng(5); for (let i = 0; i < 60; i++) k.circle(c, -250 + R() * 500, -80 + R() * 180, 6 + R() * 8, 'rgba(200,130,90,0.35)', null);
  if (islets > 0) { c.globalAlpha = islets; const R2 = rng(9); for (let i = 0; i < 14; i++) { const x = -220 + R2() * 430, y = -40 + R2() * 90; k.circle(c, x, y, 10, '#f2b705', P.ink, 1.5); } }
  c.restore();
  c.beginPath(); c.moveTo(-200, 40); c.bezierCurveTo(-60, 10, 80, -10, 230, -26); k.stroke(c, 'rgba(160,80,50,0.6)', 4);
  c.restore();
}
// A lab flask; clear 0..1 (cloudy brown → clear). Base centre (0,0), ~ 300·s tall.
function flask(c, k, s = 1, clear = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  const shape = () => { c.beginPath(); c.moveTo(-30, -280); c.lineTo(-30, -180); c.lineTo(-130, -20); c.quadraticCurveTo(-140, 0, -110, 0); c.lineTo(110, 0); c.quadraticCurveTo(140, 0, 130, -20); c.lineTo(30, -180); c.lineTo(30, -280); c.closePath(); };
  shape(); c.fillStyle = GLASS; c.fill();
  c.save(); shape(); c.clip();
  const r = Math.round(lerp(150, 245, clear)), g = Math.round(lerp(110, 238, clear)), b = Math.round(lerp(60, 200, clear));
  c.fillStyle = `rgba(${r},${g},${b},${lerp(0.9, 0.6, clear)})`; c.fillRect(-150, -110, 300, 120);
  if (clear < 0.95) { const R = rng(4); for (let i = 0; i < 30; i++) { c.globalAlpha = 1 - clear; k.circle(c, -110 + R() * 220, -100 + R() * 95, 3 + R() * 4, '#6b4a2a', null); } c.globalAlpha = 1; }
  c.restore();
  shape(); k.stroke(c, P.ink, 3.5);
  k.rect(c, -38, -300, 76, 24, '#c9a878', P.ink, 2.5);
  c.restore();
}
// A hospital bed with a figure lying or sitting up. Base centre (0,0).
function bed(c, k, s = 1, fig, sit = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -260, -140, 520, 40, '#f4f1e8', P.ink, 3); k.rect(c, -270, -160, 30, 160, '#8a8f94', P.ink, 2.5); k.rect(c, 240, -230, 30, 230, '#8a8f94', P.ink, 2.5);
  c.save(); c.translate(lerp(60, -110, sit), -138); c.rotate(lerp(-Math.PI / 2, -0.08, sit)); k.figure(c, 0, 0, { ...fig, s: 1.0, kneel: sit > 0.35, mood: sit > 0.5 ? 'happy' : 'calm', armF: sit > 0.5 ? [-2.3, 0.3] : [0.1, 0.4] }); c.restore();
  k.rect(c, lerp(-60, -60, sit), -150, 310, 30, '#cfe0e8', P.ink, 2.5); // blanket
  c.restore();
}

export const scenes = [
  { // 0.00 "Imagine a time when being diagnosed…"
    start: 0, title: 'Insulin',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, di = S.at('diagnosed');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.5)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(217,164,65,0.45)', alpha: 0.4 });
      v.cutout(ctx, 380, 610, { w: 340, h: 520, ox: 170, oy: 480, at: -0.12, enter: 'slap', border: 12, rot: -0.04 }, c => vial(c, k, 1.6));
      v.cutout(ctx, 650, 430, { w: 520, h: 160, ox: 30, oy: 80, at: 0.15, enter: 'right', border: 9, rot: 0.3 }, c => syringe(c, k, 1.1, 0));
      v.label(ctx, 'INSULIN, 1922', 720, 70, 450, 200, tween(u, di - 0.2, di + 0.3), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.26 "…with type 1 diabetes often meant there was no effective treatment."
    start: 2.5, title: 'Before 1922', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ty = S.at('type'), no = S.at('no');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 4.4)), W / 2, 560);
      v.cutout(ctx, 260, 1040, { w: 320, h: 620, ox: 160, oy: 600, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...LEONARD, s: 1.9, mood: 'sad', look: 0.4 }));
      v.cutout(ctx, 680, 560, { w: 360, h: 260, at: 0.3, enter: 'pop', border: 9 }, c => { k.ellipse(c, 0, 0, 150, 60, 0, '#f4f1e8', P.ink, 3); k.ellipse(c, 0, -4, 110, 40, 0, '#ecebe2', P.ink, 1.5); k.circle(c, -20, -6, 14, '#7d9a3a', P.ink, 1.5); });
      v.label(ctx, 'TYPE 1 DIABETES', 700, 140, 300, 420, tween(u, ty - 0.1, ty + 0.4), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'STARVATION DIETS', 700, 860, 680, 620, tween(u, ty + 0.8, ty + 1.3), { mono: true, size: 22 });
      k.stamp(ctx, 'NO CURE', 700, 360, 62, tween(u, no - 0.05, no + 0.3), -0.14, RED);
    },
  },
  { // 7.32 "Then, a group of researchers…"
    start: 6.9, title: 'A Group', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gr = S.at('group'), re = S.at('researchers');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 760);
      [BANTING, BEST, MACLEOD, COLLIP].forEach((f, i) => v.cutout(ctx, 130 + i * 225, 1000, { w: 220, h: 480, ox: 110, oy: 460, at: gr - 0.3 + i * 0.12, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...f, s: 1.45, face: i < 2 ? 1 : -1, look: 0.2 })));
      v.headline(ctx, 'a group of *researchers*', W / 2, 150, 62, { at: re - 0.1 });
    },
  },
  { // 9.66 "…made a discovery that changed everything."
    start: 9.6, title: 'A Discovery', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, di = S.at('discovery'), ev = S.at('everything');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 470, u, { color: 'rgba(242,183,5,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 760, { w: 360, h: 420, ox: 180, oy: 380, at: di - 0.4, enter: 'drop', border: 10 }, c => flask(c, k, 1.1, 1));
      k.stamp(ctx, 'DISCOVERY', W / 2, 160, 70, tween(u, di - 0.05, di + 0.3), -0.12, RED);
      S.fx.rings(ctx, u, ev, W / 2, 560, { color: v.VP.hi });
    },
  },
  { // 12.76 "This is how insulin started."
    start: 12.6, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('insulin'), 0.05, 0.3);
      v.chapter(ctx, 1, '*Insulin*', tween(u, 0, 1.2));
    },
  },
  { // 15.92 "In 1921,…"
    start: 15.8, title: '1921', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1921');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1919) / 5 * 760;
      S.cam(lerp(1.0, 1.15, tween(u, yr, yr + 1.0, ease.inOut)), lerp(W / 2, X(1921.5), tween(u, yr, yr + 1.0, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1919, 1924, tween(u, 0, 0.5), [{ y: 1921, text: 'Toronto', k: tween(u, yr - 0.1, yr + 0.3), color: RED }, { y: 1922, text: 'First patient', k: tween(u, yr + 0.4, yr + 0.7), color: P.lapis }, { y: 1923, text: 'Nobel', k: tween(u, yr + 0.6, yr + 0.9), color: v.VP.inkSoft }], { step: 1 });
    },
  },
  { // 17.42 "…a Canadian surgeon named Frederick Banting…"
    start: 17.3, title: 'Frederick Banting', trans: 'slide', source: 'University of Toronto',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('surgeon'), fb = S.at('Frederick');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.2)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Frederick Banting', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...BANTING, s: 2.6, armF: [-0.5, 1.0] }); });
      v.label(ctx, 'CANADIAN SURGEON', 760, 240, 440, 330, tween(u, su - 0.1, su + 0.4), { color: v.VP.ink, size: 26 });
      v.label(ctx, 'AGE 29', 780, 900, 600, 760, tween(u, fb + 0.3, fb + 0.8), { mono: true, size: 24 });
    },
  },
  { // 19.70 "…teamed up with medical student Charles Best at the University of Toronto."
    start: 20.5, title: 'Charles Best', trans: 'push', source: 'University of Toronto',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, st = S.at('student'), cb = S.at('Charles'), to = S.at('Toronto');
      v.board(ctx, 'cork');
      v.photo(ctx, 260, 450, 380, 560, { rot: -0.04, at: 0, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...BANTING, s: 1.7 }); });
      v.photo(ctx, 680, 450, 380, 560, { rot: 0.05, at: cb - 0.3, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...BEST, s: 1.7, face: -1 }); });
      v.pin(ctx, 260, 170, P.lapis, 14); if (u > cb - 0.1) v.pin(ctx, 680, 170, RED, 14);
      v.label(ctx, 'BANTING', 260, 820, 260, 740, 1, { mono: true, size: 22 });
      v.label(ctx, 'BEST, MEDICAL STUDENT, 22', 680, 820, 680, 740, tween(u, st, st + 0.5), { color: RED, mono: true, size: 20 });
      v.headline(ctx, 'University of *Toronto*', W / 2, 990, 50, { at: to - 0.2 });
    },
  },
  { // 24.86 "With the guidance of Professor John Macleod,…"
    start: 24.8, title: 'J. J. R. Macleod', trans: 'slide', source: 'NobelPrize.org',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gu = S.at('guidance'), pr = S.at('Professor');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.7)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: 0.03, at: 0, enter: 'drop', caption: 'John J. R. Macleod', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...MACLEOD, s: 2.6, armF: [-0.6, 1.0] }); });
      v.label(ctx, 'PROFESSOR', 780, 240, 440, 330, tween(u, pr - 0.1, pr + 0.4), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'IT WAS HIS LAB', 760, 900, 600, 760, tween(u, gu + 0.2, gu + 0.7), { mono: true, size: 24 });
    },
  },
  { // 27.64 "…they began experimenting with extracts from the pancreas."
    start: 27.5, title: 'The Pancreas', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('extracts'), pa = S.at('pancreas');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 380, { w: 760, h: 340, at: 0, enter: 'drop', border: 10 }, c => pancreas(c, k, 1.3, tween(u, pa, pa + 0.6)));
      v.label(ctx, 'PANCREAS', 160, 120, 300, 340, tween(u, pa - 0.1, pa + 0.3), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'ISLET CELLS', 780, 120, 640, 360, tween(u, pa + 0.3, pa + 0.7), { color: v.VP.hiDeep, text: v.VP.ink, mono: true, size: 22 });
      v.cutout(ctx, W / 2, 1010, { w: 300, h: 360, ox: 150, oy: 330, at: ex - 0.3, enter: 'up', border: 9 }, c => flask(c, k, 0.95, 0));
      v.label(ctx, 'EXTRACT', 760, 840, 560, 880, tween(u, ex, ex + 0.4), { mono: true, size: 22 });
    },
  },
  { // 31.18 "But they faced one major challenge,…"
    start: 31.1, title: 'One Challenge', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('challenge'), 0.05, 0.3);
      v.chapter(ctx, 2, 'One major *challenge*', tween(u, 0, 1.2));
    },
  },
  { // 33.66 "…making the extract pure enough for human treatment."
    start: 33.5, title: 'Not Pure Enough', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pu = S.at('pure'), hu = S.at('human');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 3.8)), W / 2, 560);
      v.cutout(ctx, W / 2, 800, { w: 420, h: 480, ox: 210, oy: 440, at: 0, enter: 'drop', border: 10 }, c => flask(c, k, 1.3, 0));
      v.label(ctx, 'CLOUDY', 200, 260, 380, 640, tween(u, pu - 0.2, pu + 0.3), { color: RED, mono: true, size: 26 });
      k.stamp(ctx, 'TOO IMPURE', W / 2, 160, 66, tween(u, pu + 0.1, pu + 0.45), -0.12, RED);
      v.headline(ctx, 'not safe for *humans*', W / 2, 1000, 50, { at: hu - 0.1 });
    },
  },
  { // 37.38 "That's when biochemist James Collip joined the team…"
    start: 37.3, title: 'James Collip', trans: 'slide', source: 'University of Toronto',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bi = S.at('biochemist'), jo = S.at('joined');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.6)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'James Bertram Collip', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...COLLIP, s: 2.6, armF: [-0.8, 0.9], hold: cc => flask(cc, k, 0.18, 0.5) }); });
      v.label(ctx, 'BIOCHEMIST', 780, 240, 440, 330, tween(u, bi - 0.1, bi + 0.4), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'JOINS THE TEAM', 760, 900, 600, 760, tween(u, jo - 0.1, jo + 0.4), { color: P.lapis, mono: true, size: 24 });
    },
  },
  { // 40.16 "…and helped purify it."
    start: 39.9, title: 'Purified', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pu = S.at('purify');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 820, { w: 420, h: 480, ox: 210, oy: 440, at: 0, enter: 'drop', border: 10 }, c => flask(c, k, 1.3, tween(u, pu - 0.4, pu + 0.8, ease.inOut)));
      S.fx.burst(ctx, u, pu + 0.6, W / 2, 620, { kind: 'sparks', n: 18 });
      k.stamp(ctx, 'PURIFIED', W / 2, 170, 76, tween(u, pu + 0.5, pu + 0.85), -0.12, RED);
    },
  },
  { // 42.52 "In January 1922,…"
    start: 42.3, title: 'January 1922', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ja = S.at('January'), yr = S.at('1922');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 520, { w: 620, h: 680, at: 0, enter: 'drop', border: 10, rot: -0.02 }, c => {
        k.rect(c, -280, -320, 560, 640, '#f8f4ea', P.ink, 3); k.rect(c, -280, -320, 560, 110, RED, P.ink, 3);
        c.font = '400 54px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JANUARY 1922', 0, -265);
        c.font = '700 26px PlexMono'; c.fillStyle = P.ink;
        for (let d = 1; d <= 31; d++) { const idx = d - 1, col = idx % 7, row = Math.floor(idx / 7); c.fillText(String(d), -240 + col * 80, -160 + row * 90); }
      });
      const idx = 23 - 1, cx = W / 2 - 240 + (idx % 7) * 80, cy = 520 - 160 + Math.floor(idx / 7) * 90;
      v.circle(ctx, cx, cy, 42, 36, tween(u, yr, yr + 0.5), RED, 7);
      void ja;
    },
  },
  { // 44.70 "…a 14-year-old boy named Leonard Thompson…"
    start: 44.6, title: 'Leonard Thompson', trans: 'slide', source: 'Toronto General Hospital',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bo = S.at('boy'), le = S.at('Leonard');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4ecef'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, W / 2, 900, { w: 640, h: 440, ox: 320, oy: 400, at: 0, enter: 'up', border: 10 }, c => bed(c, k, 1.05, LEONARD, 0));
      v.label(ctx, 'LEONARD THOMPSON, 14', W / 2, 160, W / 2 - 60, 640, tween(u, le - 0.1, le + 0.4), { color: RED, size: 26 });
      v.label(ctx, 'TORONTO GENERAL HOSPITAL', W / 2, 1010, W / 2, 920, tween(u, bo, bo + 0.5), { mono: true, size: 20 });
    },
  },
  { // 47.08 "…became the first person to receive insulin treatment…"
    start: 47.0, title: 'The First Injection', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('receive'), in2 = S.at('insulin');
      v.board(ctx, 'slate');
      v.cutout(ctx, 260, 760, { w: 300, h: 440, ox: 150, oy: 420, at: 0, enter: 'drop', border: 10 }, c => vial(c, k, 1.3));
      v.cutout(ctx, 640, 420, { w: 560, h: 180, ox: 40, oy: 90, at: 0.15, enter: 'right', border: 9, rot: 0.15 }, c => syringe(c, k, 1.2, tween(u, in2 - 0.2, in2 + 0.6)));
      v.headline(ctx, 'the *first* person', W / 2, 140, 64, { at: 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.label(ctx, '23 JANUARY 1922', 720, 900, 560, 470, tween(u, re - 0.1, re + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 49.80 "…treatment successfully."
    start: 49.3, title: 'Success', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('successfully');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4ecef'; ctx.fillRect(0, 0, W, 760);
      S.fx.rays(ctx, W / 2 - 80, 560, u, { color: 'rgba(242,183,5,0.35)', alpha: 0.35 });
      v.cutout(ctx, W / 2, 900, { w: 640, h: 520, ox: 320, oy: 480, at: 0, enter: 'up', border: 10 }, c => bed(c, k, 1.05, LEONARD, tween(u, su - 0.3, su + 0.6, ease.outBack)));
      k.stamp(ctx, 'SUCCESS', W / 2, 170, 80, tween(u, su + 0.05, su + 0.4), -0.12, RED);
    },
  },
  { // 52.00 "The discovery transformed diabetes care…"
    start: 51.8, title: 'Mass Production', trans: 'whip', source: 'Commercial insulin from 1923',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('transformed');
      v.board(ctx, 'grid');
      const n = Math.floor(lerp(1, 15, tween(u, 0, tr + 0.8, ease.outCubic)));
      for (let i = 0; i < n; i++) { const x = 140 + (i % 5) * 165, y = 420 + Math.floor(i / 5) * 270; v.cutout(ctx, x, y, { w: 160, h: 250, ox: 80, oy: 230, at: i * 0.05, enter: 'pop', border: 6 }, c => vial(c, k, 0.72)); }
      v.headline(ctx, 'made by the *million* from 1923', W / 2, 1010, 44, { at: tr, maxW: 880 });
    },
  },
  { // 55.04 "…and gave millions of people new hope."
    start: 54.4, title: 'New Hope', trans: 'zoom', source: 'University of Toronto: patent sold for $1',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mi = S.at('millions'), ho = S.at('hope');
      v.board(ctx, 'cream');
      S.cam(lerp(1.2, 1.0, tween(u, 0, 3.0, ease.inOut)), W / 2, 560);
      for (let i = 0; i < 18; i++) { const gx = i % 6, gy = Math.floor(i / 6), at = mi - 0.5 + (Math.abs(gx - 2.5) + gy) * 0.07; v.cutout(ctx, 100 + gx * 148, 380 + gy * 230, { w: 130, h: 220, ox: 65, oy: 210, at, enter: 'pop', border: 5 }, c => k.figure(c, 0, 0, { ...CROWD[i % CROWD.length], s: 0.7, face: i % 2 ? 1 : -1, mood: 'happy' })); }
      v.label(ctx, 'PATENT SOLD FOR $1', 300, 100, 300, 160, tween(u, 0.2, 0.7), { color: P.lapis, mono: true, size: 24 });
      k.stamp(ctx, 'HOPE', 760, 120, 74, tween(u, ho - 0.05, ho + 0.3), -0.12, RED);
    },
  },
  { // 58.38 outro: "Every legend has a beginning."
    start: 58.2, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.2, maxW: 820 });
      const art = [c => vial(c, k, 0.6), c => flask(c, k, 0.55, 1), c => { c.translate(0, -60); pancreas(c, k, 0.36, 1); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.5 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'glass', gain: 0.35 }, { t: 1.6, type: 'marker', gain: 0.35 },
  { t: 2.6, type: 'swish', gain: 0.3 }, { t: 3.1, type: 'marker', gain: 0.4 }, { t: 4.0, type: 'pop', gain: 0.3 }, { t: 4.95, type: 'stamp', gain: 0.55 },
  { t: 7.0, type: 'swish', gain: 0.3 }, { t: 8.2, type: 'pop', gain: 0.3 }, { t: 8.4, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 8.6, type: 'pop', gain: 0.3, pitch: 0.9 },
  { t: 9.7, type: 'stamp', gain: 0.5 }, { t: 10.0, type: 'bubble', gain: 0.35 }, { t: 11.0, type: 'sparkle', gain: 0.35 },
  { t: 13.8, type: 'hit', gain: 0.5 },
  { t: 16.1, type: 'marker', gain: 0.4 }, { t: 16.5, type: 'pin', gain: 0.4 }, { t: 16.7, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 17.4, type: 'scan', gain: 0.35 }, { t: 17.9, type: 'marker', gain: 0.35 },
  { t: 20.6, type: 'slam', gain: 0.3 }, { t: 21.3, type: 'pin', gain: 0.4 }, { t: 21.8, type: 'marker', gain: 0.35 }, { t: 23.8, type: 'marker', gain: 0.35 },
  { t: 24.9, type: 'scan', gain: 0.35 }, { t: 26.0, type: 'marker', gain: 0.35 },
  { t: 27.6, type: 'swish', gain: 0.3 }, { t: 29.1, type: 'glass', gain: 0.35 }, { t: 30.0, type: 'marker', gain: 0.4 }, { t: 30.4, type: 'sparkle', gain: 0.3 },
  { t: 31.3, type: 'reverse', gain: 0.3 }, { t: 32.5, type: 'hit', gain: 0.5 },
  { t: 33.6, type: 'glass', gain: 0.35 }, { t: 34.6, type: 'marker', gain: 0.4 }, { t: 34.9, type: 'stamp', gain: 0.5 }, { t: 35.9, type: 'buzzer', gain: 0.25 },
  { t: 37.4, type: 'scan', gain: 0.35 }, { t: 37.9, type: 'marker', gain: 0.35 },
  { t: 40.0, type: 'bubble', gain: 0.4 }, { t: 41.4, type: 'stamp', gain: 0.55 }, { t: 41.5, type: 'ding', gain: 0.35 },
  { t: 42.4, type: 'page', gain: 0.4 }, { t: 43.2, type: 'marker', gain: 0.45 },
  { t: 44.7, type: 'swish', gain: 0.3 }, { t: 46.3, type: 'marker', gain: 0.35 },
  { t: 47.1, type: 'glass', gain: 0.35 }, { t: 49.1, type: 'click', gain: 0.35 },
  { t: 49.4, type: 'swish', gain: 0.3 }, { t: 50.4, type: 'stamp', gain: 0.55 },
  { t: 51.9, type: 'pop', gain: 0.3 }, { t: 52.3, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 52.7, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 53.5, type: 'marker', gain: 0.35 },
  { t: 54.5, type: 'zoom', gain: 0.3 }, { t: 55.3, type: 'applause', gain: 0.3 }, { t: 57.0, type: 'stamp', gain: 0.55 },
  { t: 58.4, type: 'strum', gain: 0.45 }, { t: 59.2, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.5, mood: 'intro' }, { from: 2.5, to: 6.9, mood: 'sad' }, { from: 6.9, to: 12.6, mood: 'groove' },
    { from: 12.6, to: 15.8, mood: 'tense' }, { from: 15.8, to: 31.1, mood: 'groove' }, { from: 31.1, to: 37.3, mood: 'tense' },
    { from: 37.3, to: 47.0, mood: 'drive' }, { from: 47.0, to: 58.2, mood: 'triumph' }, { from: 58.2, to: 63.0, mood: 'end' },
  ],
};
