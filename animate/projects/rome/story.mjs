// "How Rome Started" — OTTOMAN VOX: the legend of Romulus and Remus, the
// she-wolf, 753 BC, kingdom → republic → empire under Augustus, and what Rome
// left behind (with an Ottoman footnote: the sultans' title "Caesar of Rome").
// Ottoman-miniature cutouts on a Vox research board: the Capitoline Wolf, real
// maps, a three-band timeline, the Twelve Tables, an aqueduct, the Colosseum.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Legend (Livy, Ab Urbe Condita): the twins Romulus and Remus, set adrift
//   on the Tiber and nursed by a she-wolf; Romulus became Rome's first king.
// - Traditional founding date: 21 April 753 BC (Varro's reckoning).
// - Kingdom 753–509 BC; Republic 509–27 BC; Empire from 27 BC under Augustus.
// - At its greatest extent (AD 117, Trajan) the empire circled the Mediterranean.
// - Roman law (the Twelve Tables, c. 450 BC), aqueducts and arches, Latin.
// - After 1453 Ottoman sultans used the title Kayser-i Rûm, "Caesar of Rome".
// Sources: Britannica; Livy.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Rome Started',
  slug: 'rome-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 66.0,
  voice: 'voice.mp3',
  seed: 151,
  captionChars: 18,
  hook: { text: 'Raised by a *WOLF*', label: 'ROME', until: 6.2, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 63.5 },
  freezes: [{ t: 22.3, dur: 0.85, label: 'RAISED BY A WOLF.', y: 0.26 }],
};

// ---------- the cast ----------
const ROMULUS = { robe: '#b3261e', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#3a2a20', beard: 'short', beardColor: '#3a2a20' };
const REMUS = { robe: '#20408f', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#3a2a20', beard: 'short', beardColor: '#5a3b26' };
const AUGUSTUS = { robe: '#f4f1e8', inner: '#e4ddcc', sash: '#6b2a6b', hat: 'cap', hatColor: '#6b4a32', beard: 'none' };
const MEHMED = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', plume: '#20408f', beard: 'short', beardColor: '#3a2a20', mustache: true };
const BRONZE = '#8a6a3a', BRONZE_L = '#b08a4a', BRONZE_D = '#5a4220', RED = '#d7342a', MARBLE = '#f1ede4', PURPLE = '#6b2a6b';

// ---------- props drawn for this story ----------
// The Capitoline Wolf: a bronze she-wolf with the twins beneath. Paws at y 0, ~ 620·s wide.
function wolf(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  const g = c.createLinearGradient(-300, -360, 300, 0); g.addColorStop(0, BRONZE_L); g.addColorStop(0.6, BRONZE); g.addColorStop(1, BRONZE_D);
  k.rect(c, -320, 0, 640, 40, '#8a8278', P.ink, 3); // plinth
  // legs
  for (const [x, w] of [[-220, 34], [-150, 30], [140, 32], [210, 36]]) { c.beginPath(); c.moveTo(x - w / 2, -180); c.lineTo(x - w / 2 + 4, -10); c.lineTo(x + w / 2 + 10, 0); c.lineTo(x + w / 2, -180); c.closePath(); c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 3); }
  // body
  c.beginPath(); c.moveTo(-260, -200); c.bezierCurveTo(-260, -300, -100, -310, 40, -300); c.bezierCurveTo(160, -296, 250, -290, 260, -220); c.bezierCurveTo(262, -160, 180, -140, 60, -150); c.bezierCurveTo(-60, -150, -200, -130, -240, -160); c.closePath(); c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 4);
  // mane curls
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(170 - i * 22, -270 - (i % 2) * 8, 12, 0, Math.PI * 1.6); k.stroke(c, BRONZE_D, 3); }
  // teats
  for (let i = 0; i < 5; i++) k.circle(c, -100 + i * 40, -150, 7, BRONZE, P.ink, 1.5);
  // tail
  c.beginPath(); c.moveTo(-250, -230); c.bezierCurveTo(-320, -220, -320, -100, -290, -40); k.stroke(c, P.ink, 22); k.stroke(c, BRONZE, 16);
  // head (turned towards the viewer, ears up, mouth open)
  c.beginPath(); c.moveTo(220, -280); c.bezierCurveTo(250, -360, 330, -360, 350, -300); c.lineTo(400, -270); c.lineTo(395, -250); c.lineTo(340, -244); c.bezierCurveTo(320, -220, 260, -220, 220, -250); c.closePath(); c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 4);
  k.poly(c, [[262, -340], [270, -392], [296, -350]], BRONZE, P.ink, 3); k.poly(c, [[300, -350], [318, -396], [330, -346]], BRONZE, P.ink, 3);
  k.circle(c, 318, -312, 7, P.ink, null);
  c.beginPath(); c.moveTo(352, -262); c.lineTo(396, -262); k.stroke(c, P.ink, 3);
  // the twins underneath, reaching up
  if (o.twins !== false) for (const [x, f] of [[-70, 1], [40, -1]]) k.figure(c, x, 0, { robe: '#e8c9a0', inner: '#e8c9a0', sash: '#e8c9a0', hat: 'cap', hatColor: '#5a3b26', beard: 'none', s: 0.42, kneel: true, face: f, armF: [-2.6, 0.3], look: -0.6 });
  c.restore();
}
// A reed basket with the twins, bobbing on the river. Centre (0,0).
function basket(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s); c.rotate(Math.sin(t * 2) * 0.05);
  for (const x of [-30, 30]) { k.circle(c, x, -40, 26, P.skin, P.ink, 2.5); k.ellipse(c, x, -54, 22, 12, 0, '#5a3b26', P.ink, 1.5); k.circle(c, x + 6, -40, 3, P.ink, null); }
  c.beginPath(); c.moveTo(-130, -30); c.quadraticCurveTo(0, 0, 130, -30); c.lineTo(110, 40); c.quadraticCurveTo(0, 60, -110, 40); c.closePath(); k.fillStroke(c, '#c9a35a', P.ink, 3.5);
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-110 + i * 27, -24 + Math.abs(i - 4) * 2); c.lineTo(-100 + i * 25, 46); k.stroke(c, '#8a6a2a', 2.5); }
  for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-120, -10 + j * 18); c.quadraticCurveTo(0, 18 + j * 18, 120, -10 + j * 18); k.stroke(c, '#8a6a2a', 2); }
  c.restore();
}
// Round thatched huts on a hill (the first settlement). Base (0,0), ~ 600·s wide.
function huts(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-340, 0); c.quadraticCurveTo(0, -200, 340, 0); c.closePath(); k.fillStroke(c, P.sage, P.ink, 3);
  for (const [x, y, sc] of [[-170, -70, 0.8], [0, -130, 1], [170, -70, 0.85], [-60, -60, 0.7]]) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    k.rect(c, -60, -70, 120, 70, '#b08a5a', P.ink, 3);
    c.beginPath(); c.moveTo(-80, -64); c.quadraticCurveTo(0, -170, 80, -64); c.closePath(); k.fillStroke(c, '#d6b46a', P.ink, 3);
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-70 + i * 28, -70); c.lineTo(-40 + i * 16, -130); k.stroke(c, '#a8823a', 2); }
    k.rect(c, -16, -46, 32, 46, '#3a2a20', P.ink, 2);
    c.restore();
  }
  c.restore();
}
// The Colosseum facade: three tiers of arches on an elliptical wall. Base (0,0), ~ 720·s wide.
function colosseum(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-360, 0); c.lineTo(-360, -340); c.quadraticCurveTo(0, -400, 360, -340); c.lineTo(360, 0); c.closePath(); k.fillStroke(c, '#e4d6b8', P.ink, 4);
  for (let tier = 0; tier < 3; tier++) for (let i = 0; i < 9; i++) { const x = -320 + i * 80, y = -30 - tier * 100 - Math.sin((i / 8) * Math.PI) * 10; k.arch(c, x + 20, y, 46, 80, '#5a4a3a'); }
  for (let tier = 1; tier < 4; tier++) { c.beginPath(); c.moveTo(-360, -tier * 100 + 6); c.quadraticCurveTo(0, -tier * 100 - 30, 360, -tier * 100 + 6); k.stroke(c, P.ink, 3); }
  c.restore();
}
// A Roman aqueduct (two tiers of arches). Base (0,0), ~ 760·s wide.
function aqueduct(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -380, -360, 760, 360, '#d9c9a4', P.ink, 4);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-340 + i * 126, 0); c.lineTo(-340 + i * 126, -120); c.arc(-290 + i * 126, -120, 50, Math.PI, 0); c.lineTo(-240 + i * 126, 0); c.closePath(); c.fillStyle = '#e8eef0'; c.fill(); k.stroke(c, P.ink, 3); }
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-360 + i * 63, -200); c.lineTo(-360 + i * 63, -270); c.arc(-335 + i * 63, -270, 25, Math.PI, 0); c.lineTo(-310 + i * 63, -200); c.closePath(); c.fillStyle = '#e8eef0'; c.fill(); k.stroke(c, P.ink, 2.5); }
  k.rect(c, -380, -380, 760, 24, '#a8bfcf', P.ink, 3);
  c.restore();
}
// A bronze law tablet (the Twelve Tables). Centre (0,0), w×h.
function lawTablet(c, k, w, h, n = 12) {
  const P = k.P;
  k.rect(c, -w / 2, -h / 2, w, h, BRONZE, P.ink, 4);
  k.rect(c, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, null, BRONZE_D, 2);
  c.font = `400 ${Math.round(h * 0.08)}px ArchivoBlack`; c.fillStyle = BRONZE_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LEX', 0, -h / 2 + 44);
  const R = rng(n); for (let i = 0; i < n; i++) { const y = -h / 2 + 90 + i * ((h - 120) / n); c.fillStyle = 'rgba(60,40,10,0.55)'; c.fillRect(-w / 2 + 30, y, (w - 60) * (0.6 + R() * 0.4), 6); }
}
// A legion standard: pole, eagle, SPQR plaque. Base (0,0), ~ 520·s tall.
function standard(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -520); k.stroke(c, P.ink, 12); k.stroke(c, '#8a6a3a', 8);
  k.rect(c, -90, -360, 180, 110, '#b3261e', P.ink, 3); c.font = '400 52px ArchivoBlack'; c.fillStyle = P.goldLight; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SPQR', 0, -304);
  c.beginPath(); c.moveTo(0, -520); c.lineTo(-90, -580); c.lineTo(-30, -560); c.lineTo(0, -600); c.lineTo(30, -560); c.lineTo(90, -580); c.closePath(); k.fillStroke(c, P.gold, P.ink, 3);
  k.circle(c, 0, -470, 30, P.goldLight, P.ink, 3);
  c.restore();
}
// A laurel wreath. Centre (0,0), radius r.
function laurel(c, k, r) {
  const P = k.P;
  for (let i = 0; i < 22; i++) { const a = Math.PI * 0.65 + i / 22 * Math.PI * 1.7, x = Math.cos(a) * r, y = Math.sin(a) * r; for (const sd of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2 + sd * 0.7); c.beginPath(); c.ellipse(0, -12, 5, 14, 0, 0, TAU); k.fillStroke(c, sd > 0 ? '#c9a227' : '#e0c050', P.ink, 1.2); c.restore(); } }
}
// The Roman Empire at its greatest extent (modern countries as a stand-in).
const EMPIRE = ['Italy', 'Spain', 'Portugal', 'France', 'United Kingdom', 'Belgium', 'Switzerland', 'Austria', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro', 'Albania', 'North Macedonia', 'Greece', 'Bulgaria', 'Romania', 'Turkey', 'Cyprus', 'Syria', 'Lebanon', 'Israel', 'Jordan', 'Egypt', 'Libya', 'Tunisia', 'Algeria', 'Morocco', 'Hungary'];

export const scenes = [
  { // 0.02 "Imagine building a city that would eventually control…"
    start: 0, title: 'Rome',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ci = S.at('city');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.45)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(176,138,74,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 40, 640, { w: 880, h: 560, ox: 420, oy: 480, at: -0.12, enter: 'slap', border: 13 }, c => wolf(c, k, 1.05));
      v.label(ctx, 'THE CAPITOLINE WOLF', 640, 70, 540, 230, tween(u, ci - 0.2, ci + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 2.94 "…one of the largest empires in history."
    start: 2.45, title: 'A Giant Empire', trans: 'zoom', source: 'Natural Earth; extent c. AD 117 (Trajan)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, la = S.at('largest'), em = S.at('empires');
      const hk = tween(u, la - 0.3, em + 0.6);
      const hl = {}; EMPIRE.forEach((n, i) => { if (hk > i / EMPIRE.length) hl[n] = '#b3261e'; });
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.5, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [16, 40], span: 52, detail: '110m', highlight: hl, cities: [{ at: [12.5, 41.9], name: 'Rome', k: tween(u, 0, 0.4), dy: -58 }] });
      v.headline(ctx, 'around the *Mediterranean*', W / 2, 990, 50, { at: em, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 6.34 "But according to legend,…"
    start: 6.2, title: 'The Legend', trans: 'slide', source: 'Livy, Ab Urbe Condita',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, le = S.at('legend'), st = S.at('story');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 480, 760, 640, { kind: 'pamphlet', masthead: 'Ab Urbe Condita', date: 'LIVY · c. 27 BC', headline: 'From the Founding\nof the City', headSize: 50, textSize: 28, lines: ['the twins, the river,', 'the she-wolf,', 'and the first king'], hiLine: 1, hiK: tween(u, st, st + 0.5), rot: -0.02, at: 0, enter: 'drop' });
      k.stamp(ctx, 'LEGEND', 720, 920, 74, tween(u, le - 0.05, le + 0.3), -0.14, RED);
    },
  },
  { // 8.72 "…its story began with two abandoned brothers."
    start: 8.6, title: 'Two Brothers', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tw = S.at('two'), ab = S.at('abandoned');
      v.board(ctx, 'lapis');
      k.waves(ctx, 0, 620, W, H - 620, S.t, P.lapis, P.lapisLight, 20, 30);
      v.cutout(ctx, lerp(260, 620, tween(u, 0, 3)), 640, { w: 340, h: 220, border: 9, jitter: 0.6 }, c => basket(c, k, 1.1, S.t));
      v.headline(ctx, '*two* brothers', W / 2, 200, 74, { at: tw - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.label(ctx, 'ABANDONED', 760, 360, lerp(260, 620, tween(u, 0, 3)), 560, tween(u, ab, ab + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 11.84 "This is how Rome started."
    start: 11.6, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('Rome'), 0.05, 0.3);
      v.chapter(ctx, 1, '*Rome*', tween(u, 0, 1.2));
    },
  },
  { // 14.82 "According to Roman mythology, twins named…"
    start: 14.6, title: 'Roman Myth', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, my = S.at('mythology'), tw = S.at('twins');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.4)), W / 2, 560);
      v.photo(ctx, W / 2, 520, 760, 760, { rot: 0.02, at: 0, enter: 'drop', caption: 'The she-wolf and the twins', print: { mode: 'duo', cell: 6, dark: '#3a2a1a', light: '#efe2c0' } }, (c, w, h) => { c.fillStyle = '#e4d6b8'; c.fillRect(0, 0, w, h); c.translate(w / 2 - 20, h - 120); wolf(c, k, 0.95); });
      v.label(ctx, 'MYTH', 160, 120, 300, 320, tween(u, my - 0.1, my + 0.4), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'TWINS', 780, 1000, 520, 840, tween(u, tw - 0.1, tw + 0.4), { mono: true, size: 26 });
    },
  },
  { // 17.28 "Romulus and Remus were abandoned near the Tiber River…"
    start: 17.0, title: 'The Tiber', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ro = S.at('Romulus'), re = S.at('Remus'), ti = S.at('Tiber');
      v.board(ctx, 'lapis');
      k.waves(ctx, 0, 560, W, H - 560, S.t, P.lapis, P.lapisLight, 26, 30);
      ctx.fillStyle = P.sage; ctx.fillRect(0, 380, W, 180); for (let i = 0; i < 12; i++) k.tuft(ctx, 40 + i * 80, 540, 2, P.greenDark);
      k.cypress(ctx, 140, 540, 260, S.t, 1); k.cypress(ctx, 820, 540, 300, S.t, 2);
      v.cutout(ctx, lerp(180, 600, tween(u, 0, 3.7)), 700, { w: 340, h: 220, border: 9, jitter: 0.6 }, c => basket(c, k, 1.1, S.t));
      const bx = lerp(180, 600, tween(u, 0, 3.7));
      v.label(ctx, 'ROMULUS', 200, 200, bx - 30, 640, tween(u, ro - 0.1, ro + 0.3), { color: RED, size: 26 });
      v.label(ctx, 'REMUS', 760, 200, bx + 30, 640, tween(u, re - 0.1, re + 0.3), { color: P.lapis, size: 26 });
      v.headline(ctx, 'the river *Tiber*', W / 2, 1000, 54, { at: ti - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 20.54 "…and raised by a she-wolf."
    start: 20.7, title: 'The She-Wolf', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('she-wolf');
      v.board(ctx, 'kraft');
      S.fx.rays(ctx, W / 2, 480, u, { color: 'rgba(176,138,74,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 30, 820, { w: 880, h: 560, ox: 420, oy: 480, at: 0, enter: 'drop', border: 12 }, c => wolf(c, k, 1.05));
      v.headline(ctx, 'raised by a *she-wolf*', W / 2, 160, 62, { at: 0.15 });
      S.fx.rings(ctx, u, wo, W / 2 + 280, 460, { color: v.VP.hi });
    },
  },
  { // 23.00 "As adults, they decided to build a city of their own."
    start: 22.85, title: 'A City of Their Own', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ad = S.at('adults'), bu = S.at('build');
      v.board(ctx, 'cream');
      k.goldSky(ctx, 0, 0, W, 560, S.t);
      ctx.fillStyle = P.sage; ctx.fillRect(0, 520, W, 560);
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.9)), W / 2, 560);
      for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(110 + i * 240, 600); ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(0, -180 - (i % 2) * 40, 160, 0); ctx.closePath(); k.fillStroke(ctx, i % 2 ? P.sageLight : P.olive, P.ink, 2); ctx.restore(); }
      v.cutout(ctx, 300, 1040, { w: 300, h: 600, ox: 150, oy: 580, at: ad - 0.2, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...ROMULUS, s: 1.85, armF: [lerp(-0.3, -1.4, tween(u, bu, bu + 0.4, ease.outBack)), 0.4] }));
      v.cutout(ctx, 660, 1040, { w: 300, h: 600, ox: 150, oy: 580, at: ad, enter: 'right', border: 10 }, c => k.figure(c, 0, 0, { ...REMUS, s: 1.85, face: -1, armF: [-0.6, 0.8] }));
      v.label(ctx, 'THE SEVEN HILLS', W / 2, 140, W / 2, 470, tween(u, bu - 0.2, bu + 0.3), { color: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 26.96 "But the brothers argued,…"
    start: 26.8, title: 'The Quarrel', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ar = S.at('argued');
      v.board(ctx, 'kraft');
      S.fx.shake(ctx, u, ar, 8, 0.4);
      v.cutout(ctx, 300, 1040, { w: 300, h: 600, ox: 150, oy: 580, at: 0, border: 10 }, c => k.figure(c, 0, 0, { ...ROMULUS, s: 1.85, armF: [-1.5, -0.3], mood: 'sad', look: 0.2 }));
      v.cutout(ctx, 660, 1040, { w: 300, h: 600, ox: 150, oy: 580, at: 0, border: 10 }, c => k.figure(c, 0, 0, { ...REMUS, s: 1.85, face: -1, armF: [-1.5, -0.3], mood: 'sad', look: 0.2 }));
      S.fx.impact(ctx, u, ar, W / 2, 500, { r: 160, color: RED });
      v.label(ctx, 'WHICH HILL?', W / 2, 160, W / 2, 380, tween(u, ar + 0.2, ar + 0.6), { color: RED, mono: true, size: 26 });
    },
  },
  { // 28.36 "…and Romulus eventually became the city's legendary founder."
    start: 28.4, title: 'Romulus', trans: 'push', source: 'Legend: Romulus, first king of Rome',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ro = S.at('Romulus'), fo = S.at('founder');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(201,162,39,0.4)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 1040, { w: 340, h: 680, ox: 170, oy: 660, at: 0, enter: 'up', border: 11 }, c => { k.figure(c, 0, 0, { ...ROMULUS, s: 2.2, armF: [-1.0, 0.4], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(0, -200); k.stroke(cc, P.goldDark, 7); }, mood: 'happy' }); c.save(); c.translate(6, -590); laurel(c, k, 38); c.restore(); });
      v.label(ctx, 'FIRST KING (LEGEND)', 760, 160, 600, 420, tween(u, ro + 0.2, ro + 0.6), { color: RED, mono: true, size: 22 });
      k.stamp(ctx, 'FOUNDER', 240, 300, 60, tween(u, fo - 0.05, fo + 0.3), -0.14, RED);
    },
  },
  { // 32.64 "The traditional founding date…"
    start: 31.9, title: '21 April', trans: 'slide', source: "Varro's reckoning",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('traditional'), da = S.at('date');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 520, { w: 520, h: 600, at: 0, enter: 'drop', border: 10, rot: -0.03 }, c => {
        k.rect(c, -230, -270, 460, 540, '#f8f4ea', P.ink, 3); k.rect(c, -230, -270, 460, 130, '#b3261e', P.ink, 3);
        c.font = '400 60px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('APRIL', 0, -205);
        c.font = '400 220px ArchivoBlack'; c.fillStyle = P.ink; c.fillText('21', 0, 40);
      });
      v.headline(ctx, 'the *traditional* date', W / 2, 960, 54, { at: tr });
      void da;
    },
  },
  { // 34.38 "…was 753 BC."
    start: 34.3, title: '753 BC', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('753');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 460, 0, 753, tween(u, yr - 0.3, yr + 0.8), { size: 220, suffix: ' BC', comma: false, label: 'Rome is founded' });
      v.cutout(ctx, W / 2, 1000, { w: 520, h: 260, ox: 260, oy: 240, at: yr + 0.5, enter: 'up', border: 9 }, c => huts(c, k, 0.7));
    },
  },
  { // 37.04 "What started as a small settlement in central Italy…"
    start: 36.8, title: 'A Small Settlement', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('small'), it = S.at('Italy');
      const ROM = [12.5, 41.9];
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [12.8, 42.6], span: 9, detail: '50m', highlight: { Italy: P.ochreLight }, cities: [{ at: ROM, name: 'Rome', k: tween(u, 0, 0.4), dy: -60 }], labels: [{ at: [13.6, 43.6], text: 'ITALY', k: tween(u, it - 0.2, it + 0.3), size: 44 }] });
      const [rx, ry] = pr(ROM);
      v.cutout(ctx, rx + 230, ry + 300, { w: 460, h: 240, ox: 230, oy: 220, at: sm - 0.2, enter: 'up', border: 9 }, c => huts(c, k, 0.62));
      v.arrow(ctx, rx + 140, ry + 120, rx + 12, ry + 12, tween(u, sm + 0.3, sm + 0.7), RED, 8, 0.3);
    },
  },
  { // 39.70 "…gradually grew into a powerful kingdom,…"
    start: 40.4, title: 'The Kingdom', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ki = S.at('kingdom');
      v.board(ctx, 'grid');
      const X0 = 80, X1 = 860, X = yr => X0 + (yr + 753) / (753 + 476) * (X1 - X0), Y = 600;
      ctx.save(); ctx.strokeStyle = 'rgba(29,26,23,0.35)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(X1, Y); ctx.stroke(); ctx.restore();
      ctx.font = v.FONT.mono(24); ctx.fillStyle = v.VP.inkSoft; ctx.textAlign = 'left'; ctx.fillText('753 BC', X0, Y - 90); ctx.textAlign = 'right'; ctx.fillText('AD 476', X1, Y - 90); ctx.textAlign = 'left';
      const band = (a, b, col, txt, kk) => { if (kk <= 0) return; ctx.save(); ctx.globalAlpha = kk; ctx.fillStyle = col; ctx.fillRect(X(a), Y - 60, (X(b) - X(a)) * kk, 120); ctx.restore(); if (kk > 0.8) v.headline(ctx, txt, (X(a) + X(b)) / 2, Y + 110, 28, { at: 0, font: v.FONT.mono, color: v.VP.ink, maxW: 300 }); };
      band(-753, -509, '#c9a227', 'KINGDOM 753–509 BC', tween(u, 0.1, 0.9));
      v.cutout(ctx, X(-631), 400, { w: 200, h: 160, at: 0.5, enter: 'pop', border: 7 }, c => { k.poly(c, [[-70, 40], [70, 40], [80, -40], [40, 0], [0, -60], [-40, 0], [-80, -40]], P.gold, P.ink, 3); });
      v.headline(ctx, 'a powerful *kingdom*', W / 2, 160, 56, { at: Math.min(0.3, ki - 0.1) });
    },
  },
  { // 43.18 "…then a republic,…"
    start: 43.1, title: 'The Republic', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('republic');
      v.board(ctx, 'grid');
      const X0 = 80, X1 = 860, X = yr => X0 + (yr + 753) / (753 + 476) * (X1 - X0), Y = 600;
      ctx.save(); ctx.strokeStyle = 'rgba(29,26,23,0.35)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(X1, Y); ctx.stroke(); ctx.restore();
      ctx.font = v.FONT.mono(24); ctx.fillStyle = v.VP.inkSoft; ctx.textAlign = 'left'; ctx.fillText('753 BC', X0, Y - 90); ctx.textAlign = 'right'; ctx.fillText('AD 476', X1, Y - 90); ctx.textAlign = 'left';
      ctx.fillStyle = '#c9a227'; ctx.fillRect(X(-753), Y - 60, X(-509) - X(-753), 120);
      const kk = tween(u, re - 0.4, re + 0.4); ctx.fillStyle = '#b3261e'; ctx.fillRect(X(-509), Y - 60, (X(-27) - X(-509)) * kk, 120);
      v.headline(ctx, 'KINGDOM', (X(-753) + X(-509)) / 2, Y + 110, 26, { at: 0, font: v.FONT.mono });
      if (kk > 0.8) v.headline(ctx, 'REPUBLIC 509–27 BC', (X(-509) + X(-27)) / 2, Y + 110, 28, { at: 0, font: v.FONT.mono });
      v.cutout(ctx, X(-268), 470, { w: 240, h: 400, ox: 120, oy: 380, at: re - 0.2, enter: 'up', border: 8 }, c => standard(c, k, 0.62));
      v.headline(ctx, 'then a *republic*', W / 2, 900, 56, { at: re - 0.1 });
    },
  },
  { // 44.60 "…and eventually an empire in 27 BC…"
    start: 45.0, title: 'The Empire', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, em = S.at('empire'), yr = S.at('27');
      v.board(ctx, 'grid');
      const X0 = 80, X1 = 860, X = yr2 => X0 + (yr2 + 753) / (753 + 476) * (X1 - X0), Y = 600;
      ctx.save(); ctx.strokeStyle = 'rgba(29,26,23,0.35)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(X1, Y); ctx.stroke(); ctx.restore();
      ctx.font = v.FONT.mono(24); ctx.fillStyle = v.VP.inkSoft; ctx.textAlign = 'left'; ctx.fillText('753 BC', X0, Y - 90); ctx.textAlign = 'right'; ctx.fillText('AD 476', X1, Y - 90); ctx.textAlign = 'left';
      ctx.fillStyle = '#c9a227'; ctx.fillRect(X(-753), Y - 60, X(-509) - X(-753), 120);
      ctx.fillStyle = '#b3261e'; ctx.fillRect(X(-509), Y - 60, X(-27) - X(-509), 120);
      const kk = tween(u, em - 0.3, em + 0.5); ctx.fillStyle = PURPLE; ctx.fillRect(X(-27), Y - 60, (X(476) - X(-27)) * kk, 120);
      v.headline(ctx, 'EMPIRE FROM 27 BC', (X(-27) + X(476)) / 2, Y + 110, 26, { at: em, font: v.FONT.mono });
      v.circle(ctx, X(-27), Y, 60, 90, tween(u, yr, yr + 0.4), v.VP.hi, 7);
      v.counter(ctx, W / 2, 260, 0, 27, tween(u, yr - 0.3, yr + 0.4), { size: 140, suffix: ' BC', comma: false });
    },
  },
  { // 48.04 "…under Augustus."
    start: 47.2, title: 'Augustus', trans: 'zoom', source: 'Augustus of Prima Porta (statue type)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, au = S.at('Augustus');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(107,42,107,0.5)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 1040, { w: 360, h: 720, ox: 180, oy: 700, at: 0, enter: 'up', border: 11 }, c => { k.figure(c, 0, 0, { ...AUGUSTUS, s: 2.35, armF: [lerp(-0.4, -2.5, tween(u, au - 0.3, au + 0.2, ease.outBack)), 0.2], look: -0.2 }); c.save(); c.translate(6, -630); laurel(c, k, 40); c.restore(); });
      v.label(ctx, 'FIRST EMPEROR', 760, 160, 560, 420, tween(u, au, au + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 50.20 "Rome would go on to shape law,…"
    start: 49.9, title: 'Law', trans: 'slide', source: 'The Twelve Tables, c. 450 BC',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sh = S.at('shape'), la = S.at('law');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.5)), W / 2, 520);
      [0, 1, 2].forEach(i => v.cutout(ctx, 200 + i * 270, 560, { w: 240, h: 380, at: 0.02 + i * 0.12, enter: 'drop', border: 8, rot: (i - 1) * 0.04 }, c => lawTablet(c, k, 210, 340, 10)));
      v.headline(ctx, '*law*', W / 2, 160, 90, { at: Math.min(0.4, la - 0.1), font: v.FONT.block });
      v.label(ctx, 'THE TWELVE TABLES', W / 2, 960, W / 2, 760, tween(u, la + 0.3, la + 0.7), { mono: true, size: 24 });
      void sh;
    },
  },
  { // 52.60 "…architecture, language,…"
    start: 52.45, title: 'Arches and Latin', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ar = S.at('architecture'), la = S.at('language');
      v.board(ctx, 'cream');
      k.goldSky(ctx, 0, 0, W, 500, S.t);
      v.cutout(ctx, W / 2, 620, { w: 840, h: 440, ox: 420, oy: 400, at: ar - 0.3, enter: 'up', border: 10 }, c => aqueduct(c, k, 1.05));
      v.label(ctx, 'AQUEDUCTS & ARCHES', 240, 100, 340, 320, tween(u, ar, ar + 0.4), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'LATIN → *Spanish, French, Italian…*', W / 2, 860, 38, { at: la - 0.1, maxW: 880 });
    },
  },
  { // 54.40 "…and civilization for centuries."
    start: 55.0, title: 'For Centuries', trans: 'zoom', source: 'Ottoman title Kayser-i Rûm, from 1453',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ce = S.at('centuries');
      v.board(ctx, 'lapis');
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(236,213,122,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 1040, { w: 360, h: 700, ox: 180, oy: 680, at: 0.1, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...MEHMED, s: 2.2, armF: [-0.6, 1.0], hold: cc => k.tulip(cc, 0, 0, 0.9, P.verm), look: 0.1 }));
      v.headline(ctx, '1453: the sultan becomes *“Caesar of Rome”*', W / 2, 140, 40, { at: 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
      v.label(ctx, 'KAYSER-İ RÛM', 760, 920, 560, 640, tween(u, ce - 0.4, ce), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 57.56 "From a small settlement to a legendary empire,…"
    start: 57.4, title: 'Hut to Empire', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('small'), em = S.at('empire');
      v.board(ctx, 'cream');
      k.goldSky(ctx, 0, 0, W, 500, S.t);
      v.cutout(ctx, 220, 720, { w: 380, h: 220, ox: 190, oy: 200, at: 0, enter: 'drop', border: 9 }, c => huts(c, k, 0.55));
      v.label(ctx, '753 BC', 220, 880, 220, 760, tween(u, sm - 0.1, sm + 0.3), { mono: true, size: 22 });
      v.arrow(ctx, 390, 620, 470, 620, tween(u, sm + 0.4, sm + 0.9), RED, 9, -0.3);
      v.cutout(ctx, 700, 760, { w: 520, h: 340, ox: 260, oy: 320, at: em - 0.6, enter: 'pop', border: 10 }, c => colosseum(c, k, 0.66));
      v.label(ctx, 'EMPIRE', 700, 900, 700, 790, tween(u, em - 0.2, em + 0.2), { color: RED, mono: true, size: 22 });
    },
  },
  { // 61.58 outro: "…every legend has a beginning."
    start: 61.4, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.2, maxW: 820 });
      const art = [c => wolf(c, k, 0.26, { twins: false }), c => { c.translate(0, -60); laurel(c, k, 60); }, c => colosseum(c, k, 0.24)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.4, type: 'wind', gain: 0.25 }, { t: 1.3, type: 'marker', gain: 0.35 },
  { t: 3.0, type: 'whoosh', gain: 0.3 }, { t: 3.6, type: 'drip', gain: 0.25 }, { t: 4.3, type: 'drip', gain: 0.25, pitch: 1.2 }, { t: 5.0, type: 'marker', gain: 0.4 },
  { t: 6.3, type: 'paper', gain: 0.45 }, { t: 7.0, type: 'stamp', gain: 0.55 },
  { t: 8.7, type: 'waves', gain: 0.35 }, { t: 9.2, type: 'marker', gain: 0.35 }, { t: 9.5, type: 'drip', gain: 0.3 },
  { t: 12.7, type: 'hit', gain: 0.5 },
  { t: 14.7, type: 'scan', gain: 0.35 }, { t: 15.6, type: 'marker', gain: 0.35 }, { t: 16.6, type: 'marker', gain: 0.35, pitch: 1.2 },
  { t: 17.1, type: 'waves', gain: 0.4 }, { t: 17.3, type: 'pop', gain: 0.3 }, { t: 18.1, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 19.9, type: 'marker', gain: 0.35 },
  { t: 21.3, type: 'thud', gain: 0.45 }, { t: 21.75, type: 'marker', gain: 0.4 },
  { t: 23.0, type: 'swish', gain: 0.3 }, { t: 23.3, type: 'footsteps', gain: 0.3 }, { t: 24.6, type: 'marker', gain: 0.35 },
  { t: 27.46, type: 'hit', gain: 0.5 }, { t: 27.7, type: 'marker', gain: 0.35 },
  { t: 28.5, type: 'swish', gain: 0.3 }, { t: 29.0, type: 'sparkle', gain: 0.35 }, { t: 31.24, type: 'stamp', gain: 0.55 },
  { t: 32.0, type: 'page', gain: 0.4 }, { t: 33.0, type: 'marker', gain: 0.35 },
  { t: 34.4, type: 'counter', gain: 0.45 }, { t: 35.4, type: 'ding', gain: 0.35 }, { t: 35.9, type: 'pop', gain: 0.35 },
  { t: 36.9, type: 'whoosh', gain: 0.3 }, { t: 37.9, type: 'pop', gain: 0.35 }, { t: 38.5, type: 'marker', gain: 0.35 },
  { t: 40.5, type: 'swish', gain: 0.3 }, { t: 42.1, type: 'pop', gain: 0.4 }, { t: 42.3, type: 'zil', gain: 0.3 },
  { t: 43.4, type: 'marker', gain: 0.4 }, { t: 43.7, type: 'slam', gain: 0.35 },
  { t: 45.3, type: 'marker', gain: 0.4 }, { t: 46.7, type: 'counter', gain: 0.4 },
  { t: 47.3, type: 'whoosh', gain: 0.3 }, { t: 48.5, type: 'gong', gain: 0.4 },
  { t: 50.0, type: 'stamp', gain: 0.35 }, { t: 51.3, type: 'clank', gain: 0.4 }, { t: 51.6, type: 'clank', gain: 0.35, pitch: 1.2 },
  { t: 52.6, type: 'swish', gain: 0.3 }, { t: 53.0, type: 'marker', gain: 0.35 }, { t: 53.7, type: 'pen', gain: 0.35 },
  { t: 55.1, type: 'zoom', gain: 0.3 }, { t: 55.4, type: 'strum', gain: 0.35 }, { t: 55.5, type: 'marker', gain: 0.35 },
  { t: 57.5, type: 'swish', gain: 0.3 }, { t: 58.9, type: 'marker', gain: 0.35 }, { t: 59.6, type: 'pop', gain: 0.4 }, { t: 60.0, type: 'applause', gain: 0.3 },
  { t: 61.6, type: 'strum', gain: 0.45 }, { t: 62.4, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 11.6, mood: 'groove' }, { from: 11.6, to: 14.6, mood: 'tense' },
    { from: 14.6, to: 26.8, mood: 'sad' }, { from: 26.8, to: 31.9, mood: 'tense' }, { from: 31.9, to: 45.0, mood: 'drive' },
    { from: 45.0, to: 57.4, mood: 'triumph' }, { from: 57.4, to: 61.4, mood: 'groove' }, { from: 61.4, to: 66.0, mood: 'end' },
  ],
};
