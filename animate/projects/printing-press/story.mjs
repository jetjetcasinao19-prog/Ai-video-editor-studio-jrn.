// "How the Printing Press Started" — OTTOMAN VOX: a scribe's months of copying,
// Gutenberg's reusable metal letters in Mainz, the press, the 42-line Bible,
// and printing spreading across Europe. Ottoman-miniature cutouts on a Vox
// research board: timeline, real maps, mirrored type, a counter, a galley.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Johannes Gutenberg, goldsmith of Mainz, developed movable metal type and a
//   screw press c. 1440–1450 (Britannica).
// - Hand copying: a book could take a scribe months; valuable books were often
//   chained to library desks.
// - The Gutenberg Bible (the 42-line Bible), finished c. 1455; about 180
//   copies were printed (Britannica; British Library).
// - By 1500 presses worked in some 250+ European towns and had printed an
//   estimated 20 million volumes (Febvre & Martin, The Coming of the Book).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Printing Press Started',
  slug: 'printing-press-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 55.8,
  voice: 'voice.mp3',
  seed: 71,
  captionChars: 18,
  hook: { text: 'One book took *MONTHS*', label: 'PRINTING PRESS', until: 4.8, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 53.4 },
  freezes: [{ t: 37.9, dur: 0.9, label: 'THE 42-LINE BIBLE.', y: 0.26 }],
};

// ---------- the cast ----------
const GUTENBERG = { robe: '#7a2e22', robeP: 'dots', robePc: '#c99a6b', inner: '#ecd57a', sash: '#2a1c12', hat: 'cap', hatColor: '#5a3b26', beard: 'long', beardColor: '#6b4a32', mustache: true };
const MONK = { robe: '#4a3a2c', inner: '#7a6a58', sash: '#2a1c12', hat: 'cap', hatColor: '#4a3a2c', beard: 'none' };
const PRINTERS = [
  { robe: '#3d6b4f', inner: '#f8f2e2', sash: '#2a1c12', hat: 'cap', hatColor: '#3a2a20', beard: 'short' },
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#8f6c14', hat: 'cap', hatColor: '#1d1a17', beard: 'none', mustache: true },
];
const READERS = [
  { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', beard: 'short' },
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'none' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#8e2414', hat: 'fez', hatColor: '#c4371f', beard: 'long', beardColor: '#cfc6b4' },
  { robe: '#a99ac6', inner: '#f8f2e2', sash: '#d6973a', hat: 'cap', hatColor: '#5a3b26', beard: 'none' },
  { robe: '#d6973a', inner: '#f8f2e2', sash: '#20408f', hat: 'turban', hatColor: '#20408f', beard: 'none', mustache: true },
];
const OAK = '#8a5a34', OAK_D = '#5a3b26', INKBLK = '#1d1a17', RUB = '#b3261e';

// ---------- props drawn for this story ----------
// Gutenberg's wooden screw press. Feet at y 0, ~640·s tall, ~460·s wide.
// pull 0..1 swings the bar and lowers the platen; sheet: a printed page lies on the bed.
function press(c, k, s = 1, o = {}) {
  const P = k.P, pull = clamp(o.pull || 0); c.save(); c.scale(s, s);
  for (const x of [-200, 160]) k.rect(c, x, -640, 40, 640, OAK, P.ink, 3.5); // uprights
  k.rect(c, -220, -660, 440, 50, OAK_D, P.ink, 3.5); // head
  k.rect(c, -220, -430, 440, 40, OAK_D, P.ink, 3); // cross beam with the nut
  // the big wooden screw
  k.rect(c, -18, -610, 36, 220 + pull * 50, '#a8703f', P.ink, 3);
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-18, -600 + i * 24 + pull * 5); c.lineTo(18, -588 + i * 24 + pull * 5); k.stroke(c, P.ink, 2); }
  // the bar (swings round as it is pulled)
  const ang = lerp(-0.2, 0.9, pull);
  c.save(); c.translate(0, -470); c.rotate(ang); c.scale(Math.cos(ang * 0.6), 1);
  k.rect(c, 0, -10, 230, 20, OAK_D, P.ink, 3); k.circle(c, 230, 0, 14, OAK, P.ink, 3); c.restore();
  // platen
  const py = -370 + pull * 70;
  k.rect(c, -110, py, 220, 34, '#c9a878', P.ink, 3);
  // bed, tympan, carriage
  k.rect(c, -240, -270, 480, 40, OAK, P.ink, 3.5);
  k.rect(c, -150, -296, 300, 26, '#3a3530', P.ink, 2.5); // type forme
  if (o.sheet) { k.rect(c, -140, -302, 280, 10, '#f4ead2', P.ink, 2); }
  k.rect(c, -240, -230, 40, 230, OAK, P.ink, 3); k.rect(c, 200, -230, 40, 230, OAK, P.ink, 3);
  k.rect(c, -220, -60, 440, 26, OAK_D, P.ink, 3);
  c.restore();
}
// A metal sort: a type block with a raised, mirrored letter. Bottom centre (0,0), h tall.
function sort(c, k, ch, h, o = {}) {
  const P = k.P, w = h * 0.55;
  c.save();
  k.rect(c, -w / 2, -h, w, h, '#8f949a', P.ink, 2.5);
  k.rect(c, -w / 2, -h, w, h * 0.12, '#b5bac0', P.ink, 2);
  c.beginPath(); c.moveTo(-w / 2, -h * 0.3); c.lineTo(w / 2, -h * 0.3); k.stroke(c, '#6e7378', 2); // the nick
  c.translate(0, -h * 0.58); c.scale(-1, 1); // letters are cast backwards
  c.font = `700 ${Math.round(h * 0.52)}px Garamond`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = o.inked ? INKBLK : '#5c6166'; c.fillText(ch, 0, 0);
  c.restore();
}
// A scribe's slanted desk with an open manuscript; desk top centre (0,0).
function scribeDesk(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  for (const x of [-120, 110]) k.rect(c, x, 0, 16, 220, OAK_D, P.ink, 2.5);
  c.beginPath(); c.moveTo(-160, 20); c.lineTo(160, -30); c.lineTo(170, -10); c.lineTo(-150, 40); c.closePath(); k.fillStroke(c, OAK, P.ink, 3);
  c.save(); c.translate(0, 0); c.rotate(-0.155);
  k.rect(c, -130, -14, 260, 16, '#f4ead2', P.ink, 2);
  const n = Math.floor((o.lines ?? 1) * 6);
  for (let i = 0; i < 6; i++) { c.globalAlpha = i < n ? 0.7 : 0.15; k.rect(c, -118 + (i % 2) * 130, -10 + Math.floor(i / 2) * 3, 100, 2, INKBLK, null); }
  c.globalAlpha = 1;
  k.rect(c, -126, -14, 18, 12, RUB, null); // red initial
  c.restore();
  k.rect(c, 120, -46, 18, 22, INKBLK, P.ink, 2); // inkpot
  c.restore();
}
// A quill pen, nib at (0,0).
function quill(c, k, s = 1, rot = -0.6) {
  const P = k.P; c.save(); c.scale(s, s); c.rotate(rot);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-20, -120, 10, -260); c.quadraticCurveTo(40, -140, 0, 0); k.fillStroke(c, '#f4f1e8', P.ink, 2.5);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(8, -240); k.stroke(c, '#bdb6a6', 2);
  c.restore();
}
// A fat hand-copied book chained to the desk. Centre (0,0).
function chainedBook(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -170, -120, 340, 240, '#6b2a1c', P.ink, 4);
  k.rect(c, -150, -100, 300, 200, null, P.goldLight, 4);
  for (const [x, y] of [[-150, -100], [150, -100], [-150, 100], [150, 100]]) k.circle(c, x, y, 14, P.goldLight, P.ink, 2);
  k.circle(c, 0, 0, 40, P.goldLight, P.ink, 3); k.circle(c, 0, 0, 20, RUB, P.ink, 2);
  k.rect(c, 170, -30, 26, 60, P.goldDark, P.ink, 2.5); // clasp
  for (let i = 0; i < 7; i++) { const x = 196 + i * 30, y = 40 + i * 26 + Math.sin(t * 2 + i) * 3; c.beginPath(); c.ellipse(x, y, 18, 10, 0.7, 0, TAU); c.lineWidth = 7; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#8f949a'; c.stroke(); }
  c.restore();
}
// A Gutenberg Bible page: two columns of black text, a red-and-blue initial. Drawn in w×h.
function biblePage(c, k, w, h) {
  const P = k.P;
  c.fillStyle = '#f1e6c8'; c.fillRect(0, 0, w, h);
  const R = rng(42), colW = w * 0.36, x0 = w * 0.1, x1 = w * 0.54, top = h * 0.1, lh = (h * 0.78) / 42;
  for (const cx of [x0, x1]) for (let i = 0; i < 42; i++) {
    const y = top + i * lh; let x = cx;
    while (x < cx + colW - 6) { const ww = 6 + R() * 22; if (x + ww > cx + colW) break; c.fillStyle = INKBLK; c.fillRect(x, y, ww, lh * 0.55); x += ww + 4; }
  }
  k.rect(c, x0, top, lh * 5, lh * 5, RUB, null); k.rect(c, x0 + 6, top + 6, lh * 5 - 12, lh * 5 - 12, P.lapis, null);
  c.font = `700 ${Math.round(lh * 4)}px Garamond`; c.fillStyle = P.goldLight; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('I', x0 + lh * 2.5, top + lh * 2.6);
  // vine border in the margin
  c.beginPath(); c.moveTo(w * 0.05, h * 0.08); c.bezierCurveTo(w * 0.02, h * 0.4, w * 0.08, h * 0.6, w * 0.04, h * 0.92); k.stroke(c, P.green, 3);
  for (let i = 0; i < 8; i++) { const y = h * (0.12 + i * 0.1); k.ellipse(c, w * 0.05 + (i % 2 ? 10 : -10), y, 10, 5, i % 2 ? 0.6 : -0.6, i % 3 ? P.green : RUB, P.ink, 1); }
}
// A stack of n books. Bottom centre (0,0).
function books(c, k, n, s = 1) {
  const P = k.P, cols = [RUB, '#20408f', '#3d6b4f', '#8a5a34', '#5a3b26', '#c9a227'], R = rng(n + 3);
  c.save(); c.scale(s, s);
  for (let i = 0; i < n; i++) { const w = 200 + R() * 60, x = (R() - 0.5) * 30; k.rect(c, x - w / 2, -36 * (i + 1), w, 34, cols[i % cols.length], P.ink, 2.5); k.rect(c, x - w / 2 + 12, -36 * (i + 1) + 12, w - 24, 4, P.goldLight, null); }
  c.restore();
}
// Two leather ink balls on handles, centre (0,0).
function inkBalls(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 40, 0); c.rotate(sd * 0.3); k.rect(c, -8, -110, 16, 80, OAK, P.ink, 2); c.beginPath(); c.ellipse(0, -10, 44, 28, 0, Math.PI, TAU); c.closePath(); k.fillStroke(c, '#3a2a20', P.ink, 2.5); c.restore(); }
  c.restore();
}

export const scenes = [
  { // 0.02 "Imagine a world where copying just one book…"
    start: 0, title: 'The Printing Press',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bk = S.at('book');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.6)), W / 2, 500);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 900, { w: 620, h: 860, ox: 310, oy: 830, at: -0.12, enter: 'slap', border: 13 }, c => press(c, k, 1.25, { pull: 0.5 + 0.5 * Math.sin(S.t * 2.2), sheet: true }));
      v.label(ctx, 'GUTENBERG PRESS', 740, 120, 560, 260, tween(u, bk - 0.3, bk + 0.3), { color: RUB, mono: true, size: 28 });
    },
  },
  { // 2.64 "…could take months,"
    start: 2.6, title: 'By Hand', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mo = S.at('months');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 2.2)), W / 2, 560);
      v.cutout(ctx, 430, 900, { w: 700, h: 640, ox: 350, oy: 600, at: 0, enter: 'drop', border: 11 }, c => {
        c.save(); c.translate(80, -230); scribeDesk(c, k, 1.3, { lines: tween(u, 0, 2.2) }); c.restore();
        k.figure(c, -200, 0, { ...MONK, s: 1.7, armF: [-1.5, 0.3], hold: cc => quill(cc, k, 0.35, -0.3 + Math.sin(S.t * 14) * 0.08), look: 0.5, mood: 'calm' });
      });
      v.headline(ctx, '*Months*', 700, 220, 110, { at: mo - 0.1, font: v.FONT.block, color: v.VP.ink });
      v.headline(ctx, 'for one book', 700, 320, 40, { at: mo + 0.2, font: v.FONT.mono, color: v.VP.inkSoft });
    },
  },
  { // 4.88 "…until one man changed everything."
    start: 4.8, title: 'One Man', trans: 'push', source: 'Posthumous portrait type, 16th c. (no portrait from life survives)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mn = S.at('man'), ev = S.at('everything');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 560, 420);
      v.photo(ctx, W / 2, 540, 620, 840, { rot: -0.02, at: 0, enter: 'drop', caption: 'Johannes Gutenberg', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 10, { ...GUTENBERG, s: 2.6, armF: [-0.4, 1.1], hold: cc => sort(cc, k, 'G', 60), look: 0.15 });
      });
      v.label(ctx, 'ONE MAN', 760, 1000, 560, 800, tween(u, mn - 0.1, mn + 0.4), { color: RUB, mono: true, size: 30 });
      S.fx.rings(ctx, u, ev, W / 2, 400, { color: v.VP.hi });
    },
  },
  { // 8.02 "This is how the printing press revolutionized the world."
    start: 7.9, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('press'), 0.05, 0.3);
      v.chapter(ctx, 1, 'The *printing press*', tween(u, 0, 1.2));
    },
  },
  { // 11.70 "Around 1450,"
    start: 11.6, title: 'c. 1450', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1450');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.3, tween(u, yr, yr + 1.1, ease.inOut)), lerp(W / 2, 90 + 50 / 100 * 760, tween(u, yr, yr + 1.1, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1400, 1500, tween(u, 0, 0.5), [{ y: 1450, text: 'Movable type', k: tween(u, yr - 0.1, yr + 0.3), color: RUB }], { step: 10 });
      v.circle(ctx, 90 + 0.5 * 760, 570, 100, 90, tween(u, yr + 0.3, yr + 0.8));
    },
  },
  { // 13.26 "…a German inventor named Johannes Gutenberg…"
    start: 13.15, title: 'Mainz', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ge = S.at('German'), jg = S.at('Johannes');
      const MZ = [8.27, 50.0];
      S.cam(lerp(1.0, 1.15, tween(u, ge, jg + 0.6, ease.inOut)), W / 2, H / 2);
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [9.5, 50.2], span: 13, detail: '50m', highlight: { Germany: P.ochreLight },
        cities: [{ at: MZ, name: 'Mainz', k: tween(u, ge - 0.1, ge + 0.4), dy: -64 }] });
      const [mx, my] = pr(MZ);
      v.cutout(ctx, mx + 260, my + 470, { w: 320, h: 580, ox: 160, oy: 560, at: jg - 0.2, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...GUTENBERG, s: 1.8, face: -1, armF: [lerp(0, -1.2, tween(u, jg + 0.2, jg + 0.6, ease.outBack)), 0.4], mood: 'happy' }));
      v.arrow(ctx, mx + 170, my + 150, mx + 12, my + 12, tween(u, jg + 0.3, jg + 0.8), v.VP.red, 8, 0.3);
    },
  },
  { // 15.96 "…developed a printing system using reusable metal letters."
    start: 15.9, title: 'Metal Letters', trans: 'slide', source: 'Britannica, "Gutenberg"',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('reusable'), me = S.at('metal'), le = S.at('letters');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.15, tween(u, 0, 3.9)), W / 2, 520);
      const word = 'BIBLIA';
      [...word].forEach((ch, i) => v.cutout(ctx, 160 + i * 124, 560, { w: 140, h: 240, ox: 70, oy: 230, at: 0.1 + i * 0.1, enter: 'drop', border: 6, rot: (i % 2 ? 0.03 : -0.03) }, c => sort(c, k, ch, 210, { inked: u > le })));
      v.label(ctx, 'CAST BACKWARDS', 300, 160, 210, 340, tween(u, 0.8, 1.3), { mono: true, size: 24 });
      v.underline(ctx, 100, 600, 760, tween(u, me - 0.1, me + 0.4));
      v.headline(ctx, '*Reusable*', W / 2, 760, 80, { at: re, font: v.FONT.block, color: v.VP.ink });
      // the same letters come back: an arrow loops from the page back to the case
      v.arrow(ctx, 760, 900, 220, 900, tween(u, re + 0.3, re + 1.0), RUB, 8, 0.6);
      v.headline(ctx, 'print → clean → set again', W / 2, 1000, 34, { at: re + 0.6, font: v.FONT.mono, color: v.VP.inkSoft });
    },
  },
  { // 20.02 "Before this, many books had to be copied by hand,…"
    start: 19.9, title: 'Before This', trans: 'spin',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ha = S.at('hand');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3)), W / 2, 560);
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(0, 0, W, 640);
      for (let i = 0; i < 3; i++) { k.arch(ctx, 170 + i * 300, 600, 220, 480, '#3a2e24'); }
      [0, 1, 2].forEach(i => v.cutout(ctx, 170 + i * 300, 1000, { w: 300, h: 520, ox: 150, oy: 500, at: 0.05 + i * 0.12, enter: 'up', border: 8 }, c => {
        c.save(); c.translate(60, -200); scribeDesk(c, k, 0.7, { lines: tween(u, 0.3 + i * 0.3, 3.5) }); c.restore();
        k.figure(c, -60, 0, { ...MONK, s: 1.2, armF: [-1.4, 0.3], hold: cc => quill(cc, k, 0.25, -0.3 + Math.sin(S.t * 12 + i) * 0.1), look: 0.5 });
      }));
      v.label(ctx, 'COPIED BY HAND', W / 2, 120, W / 2, 300, tween(u, ha - 0.1, ha + 0.4), { color: RUB, mono: true, size: 28 });
    },
  },
  { // 23.22 "…making them expensive and difficult to produce."
    start: 22.9, title: 'Expensive', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('expensive'), di = S.at('difficult');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.2)), W / 2, 520);
      v.cutout(ctx, 400, 560, { w: 640, h: 520, ox: 300, oy: 250, at: 0, enter: 'drop', border: 11, rot: -0.04 }, c => chainedBook(c, k, 1.15, S.t));
      S.fx.burst(ctx, u, ex, 400, 560, { kind: 'coins', n: 22 });
      v.label(ctx, 'CHAINED TO THE DESK', 640, 1000, 640, 840, tween(u, ex + 0.3, ex + 0.8), { color: v.VP.ink, mono: true, size: 26 });
      k.stamp(ctx, 'RARE', 700, 210, 80, tween(u, di - 0.05, di + 0.3), 0.14, RUB);
    },
  },
  { // 26.34 "But Gutenberg changed the game."
    start: 26.2, title: 'The Press', trans: 'tear',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ch = S.at('changed');
      v.board(ctx, 'slate');
      S.fx.shake(ctx, u, ch + 0.25, 12, 0.35);
      const pull = tween(u, ch - 0.1, ch + 0.25, ease.inCubic) * (1 - tween(u, ch + 0.7, ch + 1.3));
      v.cutout(ctx, W / 2, 1020, { w: 640, h: 900, ox: 320, oy: 870, at: 0, enter: 'up', border: 12 }, c => press(c, k, 1.32, { pull, sheet: true }));
      S.fx.impact(ctx, u, ch + 0.25, W / 2, 620, { r: 300, color: v.VP.hi });
      v.headline(ctx, 'changed the *game*', W / 2, 120, 64, { at: ch + 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 28.78 "His invention allowed printers to produce many…"
    start: 28.7, title: 'The Printers', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pr = S.at('printers');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#6b5a4a'; ctx.fillRect(0, 0, W, 700); ctx.fillStyle = k.pattern(ctx, 'dots', '#6b5a4a', 'rgba(0,0,0,0.12)', 18); ctx.fillRect(0, 0, W, 700);
      ctx.fillStyle = '#8a6a48'; ctx.fillRect(0, 700, W, H);
      const pull = Math.max(0, Math.sin(S.t * 3.2));
      v.cutout(ctx, 500, 960, { w: 520, h: 760, ox: 260, oy: 740, at: 0, enter: 'drop', border: 10 }, c => press(c, k, 1.05, { pull, sheet: true }));
      v.cutout(ctx, 160, 1000, { w: 260, h: 500, ox: 130, oy: 480, at: pr - 0.25, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...PRINTERS[0], s: 1.5, armF: [lerp(-1.6, -1.1, Math.sin(S.t * 6) * 0.5 + 0.5), 0.4], hold: cc => inkBalls(cc, k, 0.5), mood: 'happy' }));
      v.cutout(ctx, 800, 1000, { w: 260, h: 500, ox: 130, oy: 480, at: pr - 0.1, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...PRINTERS[1], s: 1.5, face: -1, armF: [lerp(-1.4, -0.6, pull), 0.3], look: 0.2 }));
      v.label(ctx, 'INKER', 160, 300, 170, 520, tween(u, pr, pr + 0.5), { mono: true, size: 24 });
      v.label(ctx, 'PULLER', 800, 300, 790, 520, tween(u, pr + 0.2, pr + 0.7), { mono: true, size: 24 });
    },
  },
  { // 31.28 "…copies of the same book much faster."
    start: 31.2, title: 'Many Copies', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, co = S.at('copies'), fa = S.at('faster');
      v.board(ctx, 'grid');
      S.fx.speedLines(ctx, u, fa - 0.2, fa + 1.0, { dir: 0, color: 'rgba(29,26,23,0.25)' });
      const n = Math.floor(lerp(0, 22, tween(u, co - 0.3, fa + 0.3, ease.outCubic)));
      for (let i = 0; i < n; i++) { const R = rng(i + 9); v.cutout(ctx, 470 + (R() - 0.5) * 30, 900 - i * 14, { w: 420, h: 120, at: 0, border: 0, rot: (R() - 0.5) * 0.08, jitter: 0, shadow: 0.6 }, c => { k.rect(c, -190, -40, 380, 80, '#f4ead2', P.ink, 2); for (let j = 0; j < 4; j++) k.rect(c, -160, -26 + j * 14, 320, 5, 'rgba(29,26,23,0.5)', null); }); }
      v.headline(ctx, 'The same page,\n*again and again*', W / 2, 220, 66, { at: co - 0.1, maxW: 860 });
    },
  },
  { // 34.34 "Around 1455, his workshop…"
    start: 33.9, title: 'c. 1455', trans: 'slide', source: 'Britannica; British Library',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1455'), ws = S.at('workshop');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.3)), W / 2, 560);
      v.counter(ctx, W / 2, 180, 1450, 1455, tween(u, yr - 0.2, yr + 0.5), { size: 150, comma: false, label: 'Mainz' });
      v.photo(ctx, W / 2, 660, 760, 560, { rot: 0.02, at: 0.15, enter: 'drop', caption: "Gutenberg's workshop, Mainz", print: { mode: 'color', cell: 7 } }, (c, w, h) => {
        c.fillStyle = '#6b5a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a6a48'; c.fillRect(0, h * 0.7, w, h);
        c.save(); c.translate(w * 0.38, h - 10); press(c, k, 0.72, { pull: 0.4, sheet: true }); c.restore();
        k.figure(c, w * 0.75, h - 10, { ...GUTENBERG, s: 1.4, face: -1, armF: [-0.9, 0.7], hold: cc => k.rect(cc, -30, -20, 60, 40, '#f4ead2', P.ink, 1.5) });
        k.figure(c, w * 0.12, h - 10, { ...PRINTERS[0], s: 1.2, armF: [-1.3, 0.4] });
      });
    },
  },
  { // 36.76 "…produced the famous Gutenberg Bible."
    start: 36.6, title: 'The Gutenberg Bible', trans: 'zoom', source: 'Britannica; British Library',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bi = S.at('Bible');
      v.board(ctx, 'slate');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.8)), W / 2, 520);
      v.photo(ctx, 400, 540, 560, 800, { rot: -0.02, at: 0, enter: 'drop', caption: 'Gutenberg Bible, c. 1455', print: false, border: 14 }, (c, w, h) => biblePage(c, k, w, h));
      v.label(ctx, '42 LINES A PAGE', 760, 300, 560, 380, tween(u, bi - 0.6, bi - 0.1), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
      v.label(ctx, '~180 COPIES', 760, 820, 600, 740, tween(u, bi + 0.1, bi + 0.6), { color: RUB, mono: true, size: 28 });
    },
  },
  { // 39.64 "Suddenly, spreading knowledge became easier,…"
    start: 39.5, title: 'Across Europe', trans: 'push', source: 'Natural Earth; Febvre & Martin, The Coming of the Book',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sp = S.at('spreading'), ea = S.at('easier');
      const MZ = [8.27, 50.0];
      const DEST = [[12.34, 45.44, 'Venice'], [2.35, 48.86, 'Paris'], [12.5, 41.9, 'Rome'], [19.94, 50.06, 'Kraków'], [-0.13, 51.5, 'London'], [-3.7, 40.42, 'Madrid'], [4.9, 52.37, 'Amsterdam'], [28.98, 41.01, 'Istanbul']];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [12, 46], span: 46, detail: '50m', highlight: { Germany: P.ochreLight },
        routes: DEST.map(([lon, lat], i) => ({ from: MZ, to: [lon, lat], k: tween(u, sp - 0.3 + i * 0.12, sp + 0.4 + i * 0.12), bend: 0.18, color: RUB, lw: 5 })),
        cities: [{ at: MZ, name: 'Mainz', k: 1, dy: -60 }, ...DEST.map(([lon, lat, name], i) => ({ at: [lon, lat], name, k: tween(u, sp + 0.2 + i * 0.12, sp + 0.5 + i * 0.12), dy: -50 }))] });
      v.headline(ctx, '250+ towns by *1500*', W / 2, 990, 56, { at: ea - 0.2, maxW: 860 });
    },
  },
  { // 42.62 "…books became more accessible,…"
    start: 42.5, title: '20 Million Books', trans: 'swipe', source: 'Febvre & Martin, The Coming of the Book (estimate)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bo = S.at('books'), ac = S.at('accessible');
      v.board(ctx, 'cream');
      [0, 1, 2, 3].forEach(i => v.cutout(ctx, 150 + i * 215, 1010, { w: 270, h: 520, ox: 135, oy: 500, at: bo - 0.1 + i * 0.1, enter: 'up', border: 8 }, c => books(c, k, 6 + i * 2 + Math.floor(tween(u, bo, ac + 0.8) * 3), 0.85)));
      v.counter(ctx, W / 2, 260, 0, 20, tween(u, bo - 0.1, ac + 0.5), { size: 118, suffix: ' MILLION', comma: false, label: 'books printed by 1500' });
    },
  },
  { // 44.60 "…and information could travel further than ever before."
    start: 44.4, title: 'Further', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('travel'), fu = S.at('further');
      v.board(ctx, 'lapis');
      k.waves(ctx, 0, 700, W, H - 700, S.t, P.lapis, P.lapisLight, 20, 30);
      const x = lerp(-150, W + 80, tween(u, 0, 3.3));
      v.cutout(ctx, x, 820, { w: 520, h: 340, ox: 260, oy: 300, border: 9, jitter: 0.6 }, c => k.galley(c, 0, 0, 0.95, S.t, cc => { cc.save(); cc.translate(-40, -18); books(cc, k, 3, 0.5); cc.restore(); }, Math.sin(S.t * 2) * 0.04));
      const R = rng(5);
      for (let i = 0; i < 10; i++) { const at = tr - 0.3 + i * 0.12, p = tween(u, at, at + 1.6); if (p <= 0 || p >= 1) continue; const px = lerp(80 + R() * 200, 700 + R() * 260, p), py = lerp(600, 120 + R() * 200, p) + Math.sin(p * 9 + i) * 30; v.cutout(ctx, px, py, { w: 110, h: 80, border: 4, rot: Math.sin(S.t * 3 + i) * 0.6, jitter: 0 }, c => { k.rect(c, -44, -30, 88, 60, '#f4ead2', P.ink, 2); for (let j = 0; j < 3; j++) k.rect(c, -34, -18 + j * 14, 68, 4, 'rgba(29,26,23,0.5)', null); }); }
      v.headline(ctx, 'further than *ever*', W / 2, 160, 66, { at: fu, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 47.78 "One invention helped change how humanity shared ideas."
    start: 47.7, title: 'Shared Ideas', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, hu = S.at('humanity'), id = S.at('ideas');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.15, 1.0, tween(u, 0, 3.5, ease.inOut)), W / 2, 600);
      v.cutout(ctx, W / 2, 700, { w: 460, h: 640, ox: 230, oy: 620, at: 0, enter: 'drop', border: 10 }, c => press(c, k, 0.9, { pull: 0.5 + 0.5 * Math.sin(S.t * 2.6), sheet: true }));
      READERS.forEach((rd, i) => { const x = 100 + i * 185, at = hu - 0.4 + i * 0.1; v.cutout(ctx, x, 1040, { w: 200, h: 380, ox: 100, oy: 360, at, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...rd, s: 1.1, face: i < 2 ? 1 : -1, armF: [-1.0, 1.0], hold: cc => k.rect(cc, -22, -30, 44, 34, '#f4ead2', P.ink, 1.5), look: 0.4, mood: 'happy' })); });
      S.fx.rings(ctx, u, id, W / 2, 340, { color: v.VP.hi });
      k.stamp(ctx, 'IDEAS', W / 2, 140, 84, tween(u, id - 0.05, id + 0.35), -0.12, RUB);
    },
  },
  { // 51.72 outro: "Every legend has a beginning."
    start: 51.6, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.1, maxW: 820 });
      const art = [c => quill(c, k, 0.7, 0.4), c => sort(c, k, 'G', 170), c => books(c, k, 4, 0.7)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1160, { w: 210, h: 220, ox: 105, oy: 205, at: 0.5 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.4, type: 'clank', gain: 0.3 }, { t: 1.4, type: 'page', gain: 0.35 },
  { t: 2.7, type: 'pen', gain: 0.4 }, { t: 3.4, type: 'counter', gain: 0.4 }, { t: 3.7, type: 'tick', gain: 0.3 },
  { t: 4.9, type: 'scan', gain: 0.35 }, { t: 5.5, type: 'marker', gain: 0.35 }, { t: 6.45, type: 'chime', gain: 0.4 },
  { t: 9.0, type: 'hit', gain: 0.5 },
  { t: 11.95, type: 'marker', gain: 0.4 }, { t: 12.3, type: 'pin', gain: 0.4 },
  { t: 13.3, type: 'pin', gain: 0.45 }, { t: 14.6, type: 'pop', gain: 0.35 }, { t: 15.3, type: 'marker', gain: 0.35 },
  { t: 16.0, type: 'clack', gain: 0.4 }, { t: 16.5, type: 'clank', gain: 0.3 }, { t: 17.75, type: 'ding', gain: 0.35 }, { t: 18.4, type: 'marker', gain: 0.4 },
  { t: 20.1, type: 'pen', gain: 0.4 }, { t: 21.0, type: 'page', gain: 0.35 }, { t: 22.4, type: 'marker', gain: 0.35 },
  { t: 23.0, type: 'thud', gain: 0.45 }, { t: 23.6, type: 'coins', gain: 0.5 }, { t: 24.62, type: 'stamp', gain: 0.55 },
  { t: 25.6, type: 'reverse', gain: 0.35 }, { t: 27.35, type: 'boom', gain: 0.55 }, { t: 27.4, type: 'clank', gain: 0.4 },
  { t: 28.8, type: 'swish', gain: 0.35 }, { t: 29.9, type: 'pop', gain: 0.35 }, { t: 30.3, type: 'clank', gain: 0.3 },
  { t: 31.3, type: 'paper', gain: 0.4 }, { t: 31.8, type: 'counter', gain: 0.45 }, { t: 32.96, type: 'whoosh', gain: 0.4 },
  { t: 34.6, type: 'counter', gain: 0.4 }, { t: 36.0, type: 'scan', gain: 0.35 },
  { t: 36.8, type: 'page', gain: 0.45 }, { t: 37.3, type: 'marker', gain: 0.4 }, { t: 38.6, type: 'pop', gain: 0.35 },
  { t: 40.0, type: 'whoosh', gain: 0.35 }, { t: 41.3, type: 'pin', gain: 0.35 }, { t: 41.6, type: 'marker', gain: 0.4 },
  { t: 42.6, type: 'thud', gain: 0.4 }, { t: 42.9, type: 'counter', gain: 0.45 }, { t: 43.9, type: 'ding', gain: 0.35 },
  { t: 44.5, type: 'waves', gain: 0.35 }, { t: 45.4, type: 'paper', gain: 0.35 }, { t: 45.74, type: 'swish', gain: 0.35 },
  { t: 48.0, type: 'crowd', gain: 0.3 }, { t: 49.5, type: 'page', gain: 0.35 }, { t: 50.42, type: 'stamp', gain: 0.6 },
  { t: 51.75, type: 'strum', gain: 0.45 }, { t: 52.6, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 7.9, mood: 'sad' }, { from: 7.9, to: 11.6, mood: 'tense' },
    { from: 11.6, to: 19.9, mood: 'groove' }, { from: 19.9, to: 26.2, mood: 'sad' }, { from: 26.2, to: 39.5, mood: 'drive' },
    { from: 39.5, to: 47.7, mood: 'groove' }, { from: 47.7, to: 51.6, mood: 'triumph' }, { from: 51.6, to: 55.8, mood: 'end' },
  ],
};
