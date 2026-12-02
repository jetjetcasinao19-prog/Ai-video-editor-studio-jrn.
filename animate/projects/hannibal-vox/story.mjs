// "A Boy's Oath Against Rome" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Hannibal, Hamilcar, the Carthaginians and
// the Romans stay Ottoman miniatures; the evidence is on the Vox desk: the map of
// the western Mediterranean, the oath as Polybius reports Hannibal telling it,
// the march from Spain over the Alps, the elephant count, the army sizes at
// Cannae. Losses in the Alps are shown as figures fading into snow, never bodies.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): at nine Hannibal asked his father Hamilcar to
// take him to war; as Hannibal later told it (Polybius 3.11), Hamilcar agreed if
// he swore never to be a friend of Rome; in 218 BC Hannibal marched from Spain
// (New Carthage) over the Alps into Italy with 37 war elephants (Polybius
// 3.42); many men and animals died on the way; at Cannae in 216 BC he destroyed
// a Roman army of about 86,000 with about 50,000 (Polybius 3.107–117); he never
// took Rome.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: "A Boy's Oath Against Rome",
  slug: 'hannibal-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.2,
  voice: 'voice.mp3',
  seed: 73,
  captionChars: 18,
  hook: { text: 'A promise made at *NINE*', label: 'HANNIBAL' },
  brandKit: '',
  outro: { at: 54.4 },
};

const PUNIC = (i = 0, o = {}) => ({ robe: ['#5a2a5a', '#2f5f8a', '#9a2a1e'][i % 3], inner: '#d8b878', sash: '#c9a227', hat: 'shorthair', hair: '#2a1c12', beard: 'short', beardColor: '#2a1c12', skin: ['#b07a52', '#c68a5e', '#a86c45'][i % 3], ...o });
const BOY = { robe: '#efe6cf', robeP: 'stripes', robePc: '#e2dccc', inner: '#5a2a5a', sash: '#5a2a5a', hat: 'shorthair', hair: '#2a1c12', skin: '#c68a5e' };
const HANNIBAL = PUNIC(0, { robe: '#5a2a5a', robeP: 'dots', robePc: '#c9a227', hat: 'greekhelm', hatColor: '#c9a227', crest: '#9a2a1e' });
const HAMILCAR = PUNIC(1, { robe: '#2f5f8a', robeP: 'stripes', robePc: '#c9a227', beard: 'long', beardColor: '#5a4a3a' });
const ROMAN = i => ({ robe: '#9a2a1e', inner: '#c9a24a', sash: '#5a3a1a', hat: 'greekhelm', hatColor: '#c9a24a', crest: '#2a1c12', skin: ['#e2b48a', '#d9a882'][i % 2] });
const CARTHAGE = [10.32, 36.85], NEWCARTHAGE = [-0.98, 37.6], ALPS = [6.9, 45.1], PO = [9.2, 45.2], CANNAE = [16.13, 41.31], ROME = [12.5, 41.9];
const RED = '#b3261a';

function elephant(c, k, P, x, y, s, f = 1, t = 0, o = {}) {
  const g = Math.sin(t * 5);
  c.save(); c.translate(x, y); c.scale(s * f, s);
  const grey = o.color || '#8a8a8a', dark = '#6a6a6a';
  for (const [lx, ph] of [[-60, 0], [-30, 1.6], [34, 0.8], [62, 2.4]]) { c.save(); c.translate(lx, -70); c.rotate(Math.sin(t * 5 + ph) * 0.12 * (o.walk ?? 1)); k.rect(c, -14, 0, 28, 72, ph > 1 ? dark : grey, P.ink, 2); c.restore(); }
  k.ellipse(c, 0, -110, 100, 62, 0, grey, P.ink, 2.5);
  c.beginPath(); c.moveTo(-96, -120); c.quadraticCurveTo(-116, -90, -104, -60); k.stroke(c, P.ink, 3);
  k.circle(c, 96, -140, 46, grey, P.ink, 2.5);
  c.beginPath(); c.moveTo(126, -128); c.quadraticCurveTo(160 + g * 6, -80, 140, -30 + g * 4); c.quadraticCurveTo(136, -20, 128, -28); c.quadraticCurveTo(140, -80, 112, -112); c.closePath(); k.fillStroke(c, grey, P.ink, 2);
  c.beginPath(); c.moveTo(112, -116); c.quadraticCurveTo(144, -110, 150, -96); k.stroke(c, '#f3ead8', 6);
  k.ellipse(c, 70, -138, 30, 40, -0.2, dark, P.ink, 2);
  k.circle(c, 110, -152, 4, P.ink, null);
  if (o.rider !== false) { k.rect(c, -50, -186, 90, 20, o.cloth || '#9a2a1e', P.ink, 2); k.figure(c, 0, -176, { ...PUNIC(1), s: 0.42, kneel: true, armF: [1.0, 0.4] }); }
  c.restore();
}
function medMap(ctx, S, u, o = {}) {
  const { W, H, v } = S;
  return v.map(ctx, 0, 0, W, H, { style: 'vox', center: o.center || [7, 41], span: o.span || 22, highlight: o.highlight || { Italy: '#e8c97a', Tunisia: v.VP.hi, Spain: '#d8b878' }, routes: o.routes || [], cities: o.cities || [] });
}
function snowPeaks(c, k, P, W, y) {
  for (let i = 0; i < 6; i++) { const x = -60 + i * 220, h = 320 + (i % 3) * 90; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 140, y - h); c.lineTo(x + 280, y); c.closePath(); k.fillStroke(c, '#8a96a6', P.ink, 3); c.beginPath(); c.moveTo(x + 95, y - h * 0.68); c.lineTo(x + 140, y - h); c.lineTo(x + 185, y - h * 0.68); c.lineTo(x + 140, y - h * 0.6); c.closePath(); k.fillStroke(c, '#f6f6f2', P.ink, 2); }
}

export const scenes = [
  { // 0.02 "Rome's greatest enemy made his promise when he was nine years old." — the hook montage
    start: 0, title: 'A Promise at Nine',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a war elephant
        const { k, P, W, v } = S;
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ecd57a', alpha: 0.14 });
        elephant(ctx, k, P, W / 2 - 40, 1160, 2.3, 1, S.t);
      } },
      { at: 'greatest', trans: 'flashcut', draw(ctx, u, S) { // archive film: the army
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); snowPeaks(c, k, P, w, h * 0.7); c.fillStyle = '#e8ece8'; c.fillRect(0, h * 0.7, w, h * 0.3); elephant(c, k, P, w * 0.3, h * 0.95, 0.8, 1, S.t); elephant(c, k, P, w * 0.72, h * 0.95, 0.7, 1, S.t + 1); }, { tone: 'sepia', label: 'THE ALPS · 218 BC' });
      } },
      { at: 'made', trans: 'slam', draw(ctx, u, S) { // the promise
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 940, 720, 520, { kind: 'ledger', masthead: 'An Oath', date: 'CARTHAGE', headline: 'Never a friend\nof Rome', headSize: 58, textSize: 28, lines: ['— a promise'], rot: -0.03, at: 0, enter: 'slap' });
      } },
      { at: 'when', trans: 'stack', draw(ctx, u, S) { // a boy
        const { k, W, v } = S, ni = S.at('nine');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 1180, { w: 340, h: 560, ox: 170, oy: 540, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...BOY, s: 1.35, armF: [1.4, 0.3] }));
        v.counter(ctx, 760, 780, 0, 9, tween(u, ni - 0.3, ni + 0.2), { size: 220, comma: false, label: 'years old' });
      } },
    ],
  },
  { // 6.34 "Carthage, North Africa."
    start: 6.1, title: 'Carthage', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H } = S, ca = S.at('Carthage');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
      medMap(ctx, S, u, { center: [9, 38], span: 14, cities: [{ at: CARTHAGE, name: 'Carthage', k: tween(u, ca - 0.1, ca + 0.3), dy: -60 }] });
    },
  },
  { // 8.88 "Hannibal begs his father, the general Hamilcar, to take him to war."
    start: 8.6, title: 'Take Me With You',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, be = S.at('begs');
        v.board(ctx, 'cream');
        v.cutout(ctx, 300, 1180, { w: 320, h: 520, ox: 160, oy: 500, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...BOY, s: 1.25, armF: [2.0, 0.3], look: 0.4 }));
        v.cutout(ctx, 760, 1180, { w: 400, h: 760, ox: 200, oy: 740, at: 0.15, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...HAMILCAR, s: 1.95, face: -1, armF: [0.6, 0.3] }));
        v.label(ctx, 'HANNIBAL, 9', 300, 520, 300, 660, tween(u, be - 0.2, be + 0.2), { mono: true, size: 30, color: RED });
      } },
      { at: 'Hamilcar', trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, wa = S.at('war.');
        v.board(ctx, 'kraft');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: -0.02, caption: 'Hamilcar Barca', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...HAMILCAR, s: 2.4, armF: [1.0, 0.3] }); });
        v.label(ctx, 'A CARTHAGINIAN GENERAL', W / 2, 1130, W / 2, 1080, tween(u, wa - 0.4, wa), { mono: true, size: 28, color: RED });
      } },
    ],
  },
  { // 13.60 "As Hannibal later told it, his father agreed on one condition, swear never to be a friend of Rome."
    start: 13.4, title: 'The Oath',
    shots: [
      { trans: 'push', source: 'Polybius, Histories 3.11', draw(ctx, u, S) {
        const { W, v } = S, to = S.at('told');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 760, 620, { kind: 'pamphlet', masthead: 'Polybius · Histories', date: 'BOOK 3', headline: 'As Hannibal\nlater told it…', headSize: 64, textSize: 30, lines: ['His own account,', 'years later.'], hiLine: 0, hiK: tween(u, to, to + 0.5), rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'condition', trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'cream');
        v.headline(ctx, 'One *condition*', W / 2, 860, 110, { at: 0.05 });
      } },
      { at: 'swear', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ro = S.at('Rome.');
        v.board(ctx, 'slate');
        k.rect(ctx, 320, 900, 440, 260, '#c9b88a', k.P.ink, 3);
        k.figure(ctx, 440, 1180, { ...BOY, s: 1.0, armF: [2.4, 0.3] }); k.figure(ctx, 680, 1180, { ...HAMILCAR, s: 1.3, face: -1, armF: [1.6, 0.3] });
        v.headline(ctx, 'Never be a friend of *Rome*', W / 2, 520, 78, { at: ro - 0.8, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 920 });
      } },
    ],
  },
  { // 21.18 "He keeps that promise."
    start: 20.9, title: 'He Keeps It', trans: 'seal',
    draw(ctx, u, S) {
      const { W, v } = S, pr = S.at('promise.');
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 880, 720, 520, { kind: 'ledger', masthead: 'An Oath', date: 'CARTHAGE', headline: 'Never a friend\nof Rome', headSize: 58, textSize: 28, lines: ['— a promise'], rot: 0.02, at: 0 });
      S.k.stamp(ctx, 'KEPT', W / 2, 920, 140, tween(u, pr - 0.2, pr + 0.1), -0.12, '#2f7f3a');
    },
  },
  { // 23.30 "218 BC. Now a general, Hannibal marches an army from Spain"
    start: 23.0, title: 'From Spain, 218 BC',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('218');
        v.board(ctx, 'grid');
        v.headline(ctx, '218 *BC*', W / 2, 860, 190, { at: yr - 0.2 });
      } },
      { at: 'general,', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: 0.02, caption: 'Hannibal, now a general', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...HANNIBAL, s: 2.4, armF: [1.6, 0.3] }); });
      } },
      { at: 'from', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H } = S, sp = S.at('Spain');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.6, ease.outCubic)), W / 2, H / 2);
        medMap(ctx, S, u, { routes: [{ from: NEWCARTHAGE, to: ALPS, k: tween(u, sp - 0.2, sp + 1.0), bend: 0.25, color: RED }], cities: [{ at: NEWCARTHAGE, name: 'Spain', k: tween(u, sp - 0.3, sp), dy: 60 }] });
      } },
    ],
  },
  { // 28.74 "over the snowy Alps into Italy, with dozens of war elephants."
    start: 29.2, title: 'Over the Alps',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, v } = S, al = S.at('Alps'), it = S.at('Italy,');
        k.goldSky(ctx, -20, -20, W + 40, 1340, S.t);
        snowPeaks(ctx, k, P, W, 1000); ctx.fillStyle = '#eef0ec'; ctx.fillRect(-20, 1000, W + 40, 300);
        k.snow(ctx, 0, 0, W, 1200, S.t, 70);
        for (let i = 0; i < 4; i++) k.figure(ctx, 120 + i * 120 + u * 40, 1140, { ...PUNIC(i), s: 0.7 });
        elephant(ctx, k, P, 760 + u * 30, 1170, 0.9, 1, S.t);
        v.label(ctx, 'THE ALPS', W / 2, 420, 420, 640, tween(u, 0, 0.4), { mono: true, size: 32, color: RED });
        v.label(ctx, '→ ITALY', 900, 560, 900, 560, tween(u, it - 0.3, it), { mono: true, size: 30 });
      } },
      { at: 'dozens', trans: 'slam', source: 'Polybius 3.42', draw(ctx, u, S) {
        const { k, P, W, v } = S, el = S.at('elephants.');
        v.board(ctx, 'grid');
        const n = Math.round(37 * tween(u, 0, el + 0.4));
        for (let i = 0; i < n; i++) { const x = 140 + (i % 8) * 110, y = 760 + Math.floor(i / 8) * 95; elephant(ctx, k, P, x, y, 0.28, 1, S.t + i, { rider: false }); }
        v.counter(ctx, W / 2, 560, 0, 37, tween(u, 0, el + 0.4), { size: 140, comma: false, label: 'war elephants' });
      } },
    ],
  },
  { // 33.98 "Many soldiers and elephants don't survive the crossing."
    start: 33.8, title: 'The Cost of the Crossing', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, su = S.at('survive');
      k.goldSky(ctx, -20, -20, W + 40, 1340, S.t);
      snowPeaks(ctx, k, P, W, 1000); ctx.fillStyle = '#eef0ec'; ctx.fillRect(-20, 1000, W + 40, 300);
      k.snow(ctx, 0, 0, W, 1200, S.t, 120);
      const fade = tween(u, su - 0.6, su + 1.2);
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha *= i % 2 ? 1 - fade : 1; k.figure(ctx, 100 + i * 170, 1150, { ...PUNIC(i), s: 0.75 }); ctx.restore(); }
      ctx.save(); ctx.globalAlpha *= 1 - fade; elephant(ctx, k, P, 840, 1180, 0.8, 1, S.t, { walk: 0.2 }); ctx.restore();
      v.headline(ctx, "Many don't *survive*", W / 2, 460, 84, { at: su - 0.4 });
    },
  },
  { // 37.74 "Two years later, at Cannae, he crushes a Roman army about twice the size of his own,"
    start: 37.5, title: 'Cannae, 216 BC',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ca = S.at('Cannae');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        medMap(ctx, S, u, { center: [12.5, 42.5], span: 10, routes: [{ from: ALPS, to: PO, k: 1, bend: 0, color: RED }, { from: PO, to: CANNAE, k: tween(u, 0, ca + 0.4), bend: 0.2, color: RED }], cities: [{ at: CANNAE, name: 'Cannae · 216 BC', k: tween(u, ca - 0.2, ca + 0.2), dy: -60 }] });
      } },
      { at: 'crushes', trans: 'slam', source: 'Polybius 3.107–117', draw(ctx, u, S) {
        const { W, v } = S, tw = S.at('twice');
        v.board(ctx, 'cream');
        v.bars(ctx, 200, 600, 680, 460, [86, 50], ['ROME', 'HANNIBAL'], tween(u, 0, tw + 0.3), { focus: 0, valueText: (val) => `≈${Math.round(val)},000` });
        v.headline(ctx, 'Nearly *twice* his size', W / 2, 440, 80, { at: tw - 0.4 });
      } },
    ],
  },
  { // 43.60 "but he never takes the city of Rome itself."
    start: 43.4, title: 'Rome Holds', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ro = S.at('Rome');
      medMap(ctx, S, u, { center: [12.5, 42.5], span: 10, cities: [{ at: ROME, name: 'Rome', k: 1, dy: -60 }, { at: CANNAE, name: 'Cannae', k: 1, dy: 60 }] });
      k.stamp(ctx, 'NEVER TAKEN', W / 2, 1100, 84, tween(u, ro - 0.1, ro + 0.2), -0.1, RED);
    },
  },
  { // 47.12 "A child's promise that nearly brought Rome to its knees."
    start: 46.9, title: 'A Child’s Promise',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, ne = S.at('nearly');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: "A CHILD'S PROMISE", draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...BOY, s: 1.1, armF: [2.4, 0.3] }); } },
          { at: ne - 0.3, label: 'AN ARMY OVER THE ALPS', draw: (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); snowPeaks(c, k, P, w, h); elephant(c, k, P, w * 0.3, h - 4, 0.7, 1, S.t); elephant(c, k, P, w * 0.7, h - 4, 0.6, 1, S.t + 1); } },
        ], { gap: 22, area: [0, 380, 1080, 800] });
      } },
      { at: 'brought', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, v } = S, kn = S.at('knees.');
        v.board(ctx, 'lapis');
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ecd57a', alpha: 0.14 });
        elephant(ctx, k, P, W / 2 - 40, 1180, 2.0 + tween(u, 0, 2) * 0.15, 1, S.t);
        v.headline(ctx, 'Rome to its *knees*', W / 2, 460, 90, { at: kn - 0.6, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 52.34 outro
    start: 52.1, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1100, { w: 320, h: 240, ox: 160, oy: 200, at: 0.6, enter: 'pop', border: 10 }, c => elephant(c, k, P, -10, 0, 0.72, 1, S.t));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'thud', gain: 0.4 }, { t: 0.5, type: 'shutter', gain: 0.35 }, { t: 1.5, type: 'paper', gain: 0.35 }, { t: 2.6, type: 'pop', gain: 0.3 }, { t: 3.9, type: 'counter', gain: 0.35 },
  { t: 6.4, type: 'pin', gain: 0.35 }, { t: 7.3, type: 'waves', gain: 0.25 },
  { t: 9.1, type: 'footsteps', gain: 0.3 }, { t: 10.9, type: 'shutter', gain: 0.3 },
  { t: 13.7, type: 'page', gain: 0.35 }, { t: 16.5, type: 'ding', gain: 0.35 }, { t: 17.9, type: 'gong', gain: 0.35 }, { t: 19.8, type: 'marker', gain: 0.4 },
  { t: 21.8, type: 'stamp', gain: 0.5 },
  { t: 23.4, type: 'gong', gain: 0.3 }, { t: 26.2, type: 'shutter', gain: 0.3 }, { t: 28.3, type: 'pin', gain: 0.3 },
  { t: 29.4, type: 'footsteps', gain: 0.35 }, { t: 29.8, type: 'whoosh', gain: 0.3 }, { t: 31.5, type: 'counter', gain: 0.35 }, { t: 32.7, type: 'thud', gain: 0.35 },
  { t: 34.2, type: 'whoosh', gain: 0.35 }, { t: 35.8, type: 'heartbeat', gain: 0.35 },
  { t: 38.9, type: 'pin', gain: 0.35 }, { t: 39.8, type: 'sword', gain: 0.4 }, { t: 41.4, type: 'counter', gain: 0.3 },
  { t: 45.2, type: 'stamp', gain: 0.5 },
  { t: 47.3, type: 'swish', gain: 0.3 }, { t: 49.1, type: 'swish', gain: 0.3 }, { t: 50.8, type: 'gong', gain: 0.35 },
  { t: 52.4, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'E', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 6.1, mood: 'intro' }, { from: 6.1, to: 23.0, mood: 'tense' }, { from: 23.0, to: 37.5, mood: 'drive' },
    { from: 37.5, to: 46.9, mood: 'triumph' }, { from: 46.9, to: 52.1, mood: 'tense' }, { from: 52.1, to: 56.2, mood: 'end' },
  ],
};
