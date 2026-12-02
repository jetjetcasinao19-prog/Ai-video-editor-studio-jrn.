// "Crossing the Rubicon" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Caesar, the legion and the senators stay
// Ottoman miniatures; the evidence is on the Vox desk: the phrase card, the map
// of Gaul and northern Italy with the border river, the Senate's order, the
// January calendar, "the die is cast" labelled as Suetonius tells it (written
// long after), and the river's location shown as an open question.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in January 49 BC Julius Caesar, who had
// conquered Gaul, was ordered by the Senate to give up his army; a general
// bringing an army into Italy broke the law; the border was the small river
// Rubicon; he crossed with a single legion; Suetonius (Divus Julius 32) has him
// say "the die is cast"; civil war followed, Caesar won and became dictator;
// the ancient Rubicon's exact course is still debated (Encyclopaedia
// Britannica).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Crossing the Rubicon',
  slug: 'rubicon-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 58.9,
  voice: 'voice.mp3',
  seed: 89,
  captionChars: 18,
  hook: { text: 'It started with a *CRIME*', label: 'THE RUBICON' },
  brandKit: '',
  outro: { at: 57.1 },
};

const SKINS = ['#e2b48a', '#d9a882', '#c99a6e', '#f1d1a8'];
const CAESAR = { robe: '#9a2a1e', robeP: 'stripes', robePc: '#c9a24a', inner: '#c9a24a', sash: '#c9a24a', hat: 'wreath', hair: '#5a4a3a', skin: '#e2b48a' };
const LEGIONARY = i => ({ robe: '#9a2a1e', inner: '#b8a070', sash: '#5a3a1a', hat: 'greekhelm', hatColor: '#9a9a8a', crest: '#c4371f', skin: SKINS[i % 4] });
const SENATOR = i => ({ robe: '#efe9dc', robeP: 'stripes', robePc: '#e2dccc', inner: '#6a2a5a', sash: '#efe9dc', hat: i % 3 === 0 ? 'bald' : 'shorthair', hair: ['#cfcfcf', '#5a4a3a', '#3a2a20'][i % 3], skin: SKINS[i % 4] });
const RUBICON = [12.42, 44.12], RAVENNA = [12.2, 44.42], ARIMINUM = [12.57, 44.06], ROME = [12.5, 41.9];
const RED = '#b3261a';

// a narrow river across the plate, with banks
function riverScene(c, k, P, W, t, night = false) {
  if (night) k.nightSky(c, -20, -20, W + 40, 1340, t); else k.goldSky(c, -20, -20, W + 40, 1340, t);
  c.fillStyle = night ? '#3e4a34' : '#8aa068'; c.fillRect(-20, 760, W + 40, 600);
  c.beginPath(); c.moveTo(380, 760); c.bezierCurveTo(420, 900, 360, 1040, 440, 1300); c.lineTo(620, 1300); c.bezierCurveTo(540, 1040, 600, 900, 520, 760); c.closePath(); k.fillStroke(c, night ? '#2f4060' : '#5f8ab0', P.ink, 3);
  for (let i = 0; i < 6; i++) { c.beginPath(); const y = 820 + i * 80; c.moveTo(430 + Math.sin(t * 2 + i) * 10, y); c.lineTo(470 + Math.sin(t * 2 + i) * 10, y + 10); k.stroke(c, '#cfe0ea', 3); }
}
function dictCard(c, title, sense, k0 = 1) {
  c.fillStyle = '#fbf7ec'; c.fillRect(-420, -200, 840, 400); c.strokeStyle = '#2a2622'; c.lineWidth = 3; c.strokeRect(-420, -200, 840, 400);
  c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = 'italic 400 64px Garamond'; c.fillText(title, -370, -100);
  c.font = '400 32px Garamond'; c.fillText('(idiom)', -370, -30);
  c.save(); c.globalAlpha *= k0; c.font = '400 44px Garamond'; sense.forEach((l, i) => c.fillText(l, -370, 50 + i * 60)); c.restore();
}
function die(c, k, P, s, face = 5) {
  c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-60, -60, 120, 120, 18); k.fillStroke(c, '#efe6cf', P.ink, 4);
  const pts = { 5: [[-30, -30], [30, -30], [0, 0], [-30, 30], [30, 30]], 6: [[-30, -32], [30, -32], [-30, 0], [30, 0], [-30, 32], [30, 32]] }[face];
  pts.forEach(([x, y]) => k.circle(c, x, y, 10, '#2a2622', null));
  c.restore();
}
function italyMap(ctx, S, u, o = {}) {
  const { W, H, v } = S;
  return v.map(ctx, 0, 0, W, H, { style: 'vox', center: o.center || [12, 43.5], span: o.span || 9, detail: o.detail || '50m', highlight: o.highlight || { Italy: v.VP.hi }, routes: o.routes || [], cities: o.cities || [] });
}

export const scenes = [
  { // 0.10 "Crossing the Rubicon means a point of no return. It started with a small river and a big crime." — the hook montage
    start: 0, title: 'A Point of No Return',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the river and a sandal stepping over it
        const { k, P, W } = S;
        riverScene(ctx, k, P, W, S.t);
        k.figure(ctx, lerp(240, 700, tween(u, 0, 0.6, ease.inOutCubic)), 1220, { ...LEGIONARY(0), s: 1.3, walk: S.t * 12 });
      } },
      { at: 'Rubicon', trans: 'flashcut', draw(ctx, u, S) { // archive film: the legion
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); for (let i = 0; i < 5; i++) k.figure(c, w * (0.12 + i * 0.19), h * 0.98, { ...LEGIONARY(i), s: 0.6, walk: S.t * 10 + i }); }, { tone: 'sepia', label: 'ITALY · 49 BC' });
      } },
      { at: 'means', trans: 'stack', draw(ctx, u, S) { // a stone marker by the river
        const { k, P, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 960, { w: 520, h: 420, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => { c.beginPath(); c.moveTo(-200, 160); c.lineTo(-180, -140); c.quadraticCurveTo(0, -200, 180, -140); c.lineTo(200, 160); c.closePath(); k.fillStroke(c, '#c9c2b0', P.ink, 4); c.fillStyle = '#2a2622'; c.font = '400 64px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RUBICON', 0, 10); });
      } },
      { at: 'point', trans: 'slam', draw(ctx, u, S) { // the idiom
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 880, h: 440, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => dictCard(c, 'Cross the Rubicon', ['a point of no return'], 1));
      } },
      { at: /^no$/, trans: 'seal', draw(ctx, u, S) { // no return
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 880, h: 440, at: 0, border: 12, rot: -0.02 }, c => dictCard(c, 'Cross the Rubicon', ['a point of no return'], 1));
        k.stamp(ctx, 'NO RETURN', W / 2, 920, 110, tween(u, 0.1, 0.4), -0.12, RED);
      } },
      { at: 'small', trans: 'whipup', draw(ctx, u, S) { // a small river and a big crime
        const { k, P, W, v } = S, cr = S.at('crime.');
        riverScene(ctx, k, P, W, S.t);
        v.label(ctx, 'A SMALL RIVER', 760, 600, 500, 880, tween(u, 0.2, 0.6), { mono: true, size: 30, color: '#2f5f8a' });
        k.stamp(ctx, 'A BIG CRIME', W / 2, 460, 100, tween(u, cr - 0.2, cr + 0.1), -0.1, RED);
      } },
    ],
  },
  { // 8.58 "49 BC."
    start: 7.9, title: '49 BC', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('49');
      v.board(ctx, 'grid');
      v.headline(ctx, '49 *BC*', W / 2, 860, 200, { at: yr - 0.3 });
    },
  },
  { // 10.90 "Julius Caesar has conquered Gaul."
    start: 10.6, title: 'Caesar in Gaul',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: -0.02, caption: 'Julius Caesar', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...CAESAR, s: 2.4, armF: [1.4, 0.3] }); });
      } },
      { at: 'conquered', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ga = S.at('Gaul.');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.6, ease.outCubic)), W / 2, H / 2);
        italyMap(ctx, S, u, { center: [6, 45], span: 16, highlight: { France: v.VP.hi, Belgium: v.VP.hi, Italy: '#e8dcc0' } });
        v.label(ctx, 'GAUL — CONQUERED', 420, 560, 420, 760, tween(u, ga - 0.3, ga), { mono: true, size: 30, color: RED });
      } },
    ],
  },
  { // 13.56 "Now the Senate orders him to give up his army."
    start: 13.3, title: 'The Senate’s Order', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ar = S.at('army.');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 4; i++) k.figure(ctx, 170 + i * 250, 1170, { ...SENATOR(i), s: 1.1, armF: i === 1 ? [2.0, 0.3] : [0.4, 0.4] });
      v.clipping(ctx, W / 2, 600, 700, 400, { kind: 'ledger', masthead: 'The Senate', date: 'ROME · 49 BC', headline: 'Give up\nyour army', headSize: 60, textSize: 26, lines: [], rot: -0.03, at: 0.2, enter: 'slap' });
      v.highlight(ctx, 330, 590, 420, 60, tween(u, ar - 0.4, ar));
    },
  },
  { // 16.84 "Bringing an army into Italy is against the law."
    start: 16.6, title: 'Against the Law', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, H, v } = S, la = S.at('law.');
      italyMap(ctx, S, u, { routes: [{ from: [10.8, 44.6], to: RUBICON, k: tween(u, 0.2, 1.4), bend: 0, color: RED }, { from: RUBICON, to: ROME, k: tween(u, 0.8, 2.0), bend: 0.1, color: '#9a2a1e' }], cities: [{ at: ROME, name: 'Rome', k: 1, dy: 60 }] });
      v.label(ctx, 'THE BORDER', 300, 520, 420, 700, tween(u, 0.4, 0.8), { mono: true, size: 30, color: RED });
      S.k.stamp(ctx, 'AGAINST THE LAW', W / 2, 1060, 80, tween(u, la - 0.2, la + 0.1), -0.1, RED);
    },
  },
  { // 20.04 "The border? A small river called the Rubicon."
    start: 19.8, title: 'A Small River',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, bo = S.at('border?');
        v.board(ctx, 'grid');
        v.headline(ctx, 'The *border*?', W / 2, 860, 130, { at: bo - 0.2 });
      } },
      { at: 'A', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ru = S.at('Rubicon.');
        S.cam(lerp(1.15, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        italyMap(ctx, S, u, { center: [12.3, 44.2], span: 1.2, detail: '10m', cities: [{ at: RAVENNA, name: 'Ravenna', k: 1, dy: -50 }, { at: ARIMINUM, name: 'Ariminum (Rimini)', k: 1, dy: 60 }, { at: RUBICON, name: 'Rubicon', k: tween(u, ru - 0.4, ru), dx: -150 }] });
      } },
    ],
  },
  { // 24.30 "In January, Caesar leads a single legion to its banks and crosses."
    start: 24.0, title: 'One Legion, at Night',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ja = S.at('January,');
        v.board(ctx, 'slate');
        v.cutout(ctx, W / 2, 860, { w: 480, h: 540, at: 0, enter: 'drop', border: 12, rot: -0.03 }, c => k.calendarPage(c, 0, 0, 420, 'JAN', '49 BC', 0, tween(u, ja, ja + 0.5)));
      } },
      { at: 'leads', trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, le = S.at('legion');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 6; i++) k.figure(ctx, 120 + i * 160, 1160, { ...LEGIONARY(i), s: 1.0, walk: S.t * 10 + i });
        v.counter(ctx, W / 2, 560, 0, 1, tween(u, le - 0.3, le + 0.1), { size: 160, comma: false, label: 'single legion' });
      } },
      { at: 'and', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, v } = S, cr = S.at('crosses.');
        riverScene(ctx, k, P, W, S.t, true);
        for (let i = 0; i < 4; i++) k.figure(ctx, lerp(120 + i * 60, 700 + i * 70, tween(u, i * 0.15, cr + 0.4 + i * 0.15, ease.inOutCubic)), 1180 + (i % 2) * 20, { ...LEGIONARY(i), s: 0.9, walk: S.t * 10 + i });
        v.headline(ctx, 'He *crosses*', W / 2, 480, 96, { at: cr - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 30.08 "According to the writer Suetonius, he says, The die is cast."
    start: 29.8, title: 'The Die Is Cast',
    shots: [
      { trans: 'push', source: 'Suetonius, Divus Julius 32', draw(ctx, u, S) {
        const { W, v } = S, su = S.at('Suetonius,');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 760, 600, { kind: 'pamphlet', masthead: 'Suetonius', date: 'LIFE OF CAESAR', headline: 'As Suetonius\ntells it…', headSize: 64, textSize: 28, lines: ['Written about 170 years later.'], hiLine: 0, hiK: tween(u, su, su + 0.6), rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: /^The$/, trans: 'seal', draw(ctx, u, S) {
        const { k, P, W, v } = S, ca = S.at('cast.');
        v.board(ctx, 'slate');
        ctx.save(); ctx.translate(W / 2 + lerp(-300, 0, tween(u, 0, 0.6, ease.outCubic)), 1040); ctx.rotate(tween(u, 0, 0.6) * TAU * 1.5); die(ctx, k, P, 2.2, 5); ctx.restore();
        v.headline(ctx, '"The die is *cast*."', W / 2, 520, 96, { at: ca - 0.6, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 35.14 "It's treason. Rome's civil war begins."
    start: 34.9, title: 'Civil War',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, tr = S.at('treason.');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1200, { w: 460, h: 720, ox: 230, oy: 700, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...CAESAR, s: 1.95, armF: [2.0, 0.3] }));
        k.stamp(ctx, 'TREASON', W / 2, 520, 120, tween(u, tr - 0.1, tr + 0.2), -0.1, RED);
      } },
      { at: 'civil', trans: 'zoom', draw(ctx, u, S) {
        const { W, v } = S, be = S.at('begins.');
        italyMap(ctx, S, u, { routes: [{ from: RUBICON, to: ROME, k: tween(u, 0, be + 0.4), bend: 0.15, color: RED }], cities: [{ at: RUBICON, name: 'Rubicon', k: 1, dy: -50 }, { at: ROME, name: 'Rome', k: 1, dy: 60 }] });
        S.k.stamp(ctx, 'CIVIL WAR', W / 2, 1080, 90, tween(u, be - 0.3, be), -0.1, RED);
      } },
    ],
  },
  { // 39.20 "Caesar wins and becomes dictator. Rome changes forever."
    start: 38.9, title: 'Dictator',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, di = S.at('dictator.');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: 0.02, caption: 'Caesar, dictator', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...CAESAR, s: 2.4, armF: [2.6, 0.3], mood: 'happy' }); });
        v.label(ctx, 'DICTATOR', W / 2, 1130, W / 2, 1080, tween(u, di - 0.3, di), { mono: true, size: 34, color: RED });
      } },
      { at: 'Rome', trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, fo = S.at('forever.');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 900, 880, -60, 0, tween(u, 0, 0.4), [{ y: -49, text: 'Rubicon', k: tween(u, 0.1, 0.3), color: RED }, { y: -44, text: 'dictator for life', k: tween(u, 0.3, 0.5) }, { y: -27, text: 'emperors', k: tween(u, 0.5, 0.7) }], { step: 10 });
        v.headline(ctx, 'Rome changes *forever*', W / 2, 600, 84, { at: fo - 0.5, maxW: 920 });
      } },
    ],
  },
  { // 44.52 "Today, historians still aren't sure exactly which river was the Rubicon."
    start: 44.2, title: 'Which River?',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
      const { W, H, v } = S, wh = S.at('which');
      italyMap(ctx, S, u, { center: [12.3, 44.2], span: 1.2, detail: '10m', cities: [{ at: RAVENNA, name: 'Ravenna', k: 1, dy: -50 }, { at: ARIMINUM, name: 'Rimini', k: 1, dy: 60 }] });
      [[300, 700], [520, 760], [720, 820]].forEach(([x, y], i) => { const q = tween(u, wh - 0.6 + i * 0.25, wh - 0.2 + i * 0.25); ctx.save(); ctx.globalAlpha *= q; ctx.font = '400 120px ArchivoBlack'; ctx.textAlign = 'center'; ctx.fillStyle = RED; ctx.fillText('?', x, y); ctx.restore(); });
      v.label(ctx, 'WHICH STREAM?', W / 2, 1100, W / 2, 900, tween(u, wh, wh + 0.4), { mono: true, size: 32, color: RED });
      } },
      { at: 'river', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, ru = S.at('Rubicon.');
        v.board(ctx, 'grid');
        ['Pisciatello', 'Fiumicino', 'Uso'].forEach((n, i) => v.cutout(ctx, 200 + i * 340, 860, { w: 300, h: 320, at: i * 0.15, enter: 'slap', border: 8, rot: (i - 1) * 0.05 }, c => { c.fillStyle = '#8aa068'; c.fillRect(-140, -150, 280, 300); c.beginPath(); c.moveTo(-20, -150); c.bezierCurveTo(30, -40, -40, 40, 10, 150); c.lineTo(50, 150); c.bezierCurveTo(0, 40, 70, -40, 20, -150); c.closePath(); k.fillStroke(c, '#5f8ab0', P.ink, 2); c.fillStyle = '#fbf7ec'; c.fillRect(-130, 90, 260, 50); c.fillStyle = '#2a2622'; c.font = '400 26px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 116); }));
        v.headline(ctx, 'Still *debated*', W / 2, 500, 90, { at: ru - 0.6 });
      } },
    ],
  },
  { // 49.78 "one small stream that became a phrase for no turning back."
    start: 49.6, title: 'No Turning Back',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'ONE SMALL STREAM', draw: (c, w, h) => { c.save(); c.translate(0, -560); riverScene(c, k, P, w, S.t); c.restore(); } },
          { at: be - 0.3, label: 'A PHRASE', draw: (c, w, h) => { c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2622'; c.font = 'italic 400 64px Garamond'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('"to cross the Rubicon"', w / 2, h / 2); } },
        ], { gap: 22, area: [0, 380, 1080, 800] });
      } },
      { at: 'no', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, v } = S, ba = S.at('back.');
        riverScene(ctx, k, P, W, S.t, true);
        k.figure(ctx, lerp(300, 720, tween(u, 0, 1.0, ease.inOutCubic)), 1220, { ...CAESAR, s: 1.2, walk: S.t * 10 });
        v.headline(ctx, 'No turning *back*', W / 2, 480, 96, { at: ba - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 55.34 outro
    start: 55.0, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 220, h: 220, at: 0.6, enter: 'pop', border: 10 }, c => die(c, k, P, 1.3, 6));
    },
  },
];

export const sfx = [
  { t: 0.1, type: 'splash', gain: 0.3 }, { t: 0.65, type: 'shutter', gain: 0.35 }, { t: 1.95, type: 'slam', gain: 0.35 }, { t: 2.5, type: 'stamp', gain: 0.5 }, { t: 4.9, type: 'whoosh', gain: 0.3 }, { t: 6.9, type: 'stamp', gain: 0.5 },
  { t: 8.6, type: 'gong', gain: 0.3 },
  { t: 10.9, type: 'shutter', gain: 0.3 }, { t: 12.4, type: 'pin', gain: 0.35 },
  { t: 14.0, type: 'paper', gain: 0.35 }, { t: 15.6, type: 'marker', gain: 0.35 },
  { t: 17.2, type: 'pen', gain: 0.35 }, { t: 19.1, type: 'stamp', gain: 0.5 },
  { t: 20.1, type: 'ding', gain: 0.3 }, { t: 22.8, type: 'pin', gain: 0.35 },
  { t: 24.5, type: 'paper', gain: 0.3 }, { t: 25.7, type: 'footsteps', gain: 0.4 }, { t: 28.6, type: 'splash', gain: 0.45 },
  { t: 30.9, type: 'page', gain: 0.35 }, { t: 32.9, type: 'clack', gain: 0.4 }, { t: 33.6, type: 'gong', gain: 0.35 },
  { t: 35.3, type: 'stamp', gain: 0.55 }, { t: 37.0, type: 'sword', gain: 0.35 }, { t: 37.7, type: 'boom', gain: 0.3 },
  { t: 39.3, type: 'shutter', gain: 0.3 }, { t: 40.6, type: 'applause', gain: 0.3 }, { t: 42.9, type: 'gong', gain: 0.3 },
  { t: 45.2, type: 'pin', gain: 0.3 }, { t: 47.1, type: 'pop', gain: 0.3 }, { t: 47.4, type: 'pop', gain: 0.3 },
  { t: 49.9, type: 'swish', gain: 0.3 }, { t: 51.7, type: 'swish', gain: 0.3 }, { t: 53.3, type: 'splash', gain: 0.3 },
  { t: 55.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 7.9, mood: 'intro' }, { from: 7.9, to: 24.0, mood: 'tense' }, { from: 24.0, to: 34.9, mood: 'drive' },
    { from: 34.9, to: 44.2, mood: 'triumph' }, { from: 44.2, to: 55.0, mood: 'groove' }, { from: 55.0, to: 58.9, mood: 'end' },
  ],
};
