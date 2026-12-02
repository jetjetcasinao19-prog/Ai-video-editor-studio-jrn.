// "The Christmas Truce of 1914" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). The British and German soldiers
// stay Ottoman miniatures in 1914 uniforms (peaked caps; spiked helmets); the
// evidence is on the Vox desk: the calendar, the map of the Western Front, a
// trench cross-section, the Pope's appeal, a plan of no man's land, the order
// from headquarters. u = seconds since the scene started; S.at('word') = when it's said.
//
// Facts used on screen (checked): on 7 December 1914 Pope Benedict XV asked for
// a Christmas truce and the warring governments refused; on Christmas Eve 1914
// British troops on parts of the Western Front heard German soldiers singing
// carols, among them "Stille Nacht"; men met in no man's land, shook hands,
// exchanged food and gifts, buried their dead together and in some places
// played football; commanders ordered that it must not happen again, and it was
// never repeated on that scale (Imperial War Museums; BBC History).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Christmas Truce of 1914',
  slug: 'christmas-truce-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.6,
  voice: 'voice.mp3',
  seed: 19,
  captionChars: 18,
  hook: { text: 'Enemies stopped for *CHRISTMAS*', label: 'THE CHRISTMAS TRUCE' },
  brandKit: '',
  outro: { at: 57.8 },
};

const KHAKI = '#8a7a4a', GREY = '#7d8070';
const SKINS = ['#f1d1a8', '#e2b48a', '#f1d1a8', '#d9a882', '#f1d1a8', '#e8c49a'];
const TOMMY = i => ({ robe: KHAKI, robeP: 'stripes', robePc: '#7c6e40', inner: '#b8a878', sash: '#5a4a2a', hat: 'servicecap', skin: SKINS[i % 6], mustache: i % 2 === 0 });
const FRITZ = i => ({ robe: GREY, robeP: 'stripes', robePc: '#6e7062', inner: '#a8aa98', sash: '#3a3a30', hat: 'pickelhaube', skin: SKINS[(i + 3) % 6], beard: i % 3 === 0 ? 'short' : undefined, mustache: i % 2 === 1 });
const GENERAL = { robe: '#5a5a3a', robeP: 'stripes', robePc: '#6e6e4a', inner: '#d8d0b0', sash: '#c4371f', hat: 'servicecap', skin: '#f1d1a8', mustache: true };
const POPE = { robe: '#f8f2e2', robeP: 'stripes', robePc: '#ece6d6', inner: '#f8f2e2', sash: '#c9a227', hat: 'zucchetto', hatColor: '#f8f2e2', skin: '#f1d1a8' };
// the Western Front, from the Belgian coast to the Swiss border (approximate)
const FRONT = [[2.75, 51.15], [2.9, 50.85], [2.95, 50.6], [2.8, 50.25], [2.9, 49.85], [3.5, 49.42], [4.5, 49.3], [5.4, 49.2], [6.4, 48.65], [7.0, 48.0], [7.25, 47.55]];
const YPRES = [2.885, 50.85];

// a frozen night field between two trenches (plate coordinates)
function field(c, k, P, W, t, o = {}) {
  k.nightSky(c, -20, -20, W + 40, 1340, t);
  if (o.moon !== false) k.moon(c, 820, 520, 46);
  c.fillStyle = '#d9dde3'; c.fillRect(-20, 860, W + 40, 520);
  c.fillStyle = '#bcc3cc'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(320 + (i % 3) * 200, 960 + Math.floor(i / 3) * 150, 60, 15, 0, 0, TAU); c.fill(); }
  k.barbedWire(c, 260, 460, 930, 46); k.barbedWire(c, 620, 820, 930, 46);
  k.trench(c, 100, 880, 300, 480); k.trench(c, 980, 880, 300, 480);
  if (o.snow) k.snow(c, 0, 0, W, 1300, t, 70);
}
// a round leather football
function ball(c, k, r) {
  k.circle(c, 0, 0, r, '#a8683a', k.P.ink, 4);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r, i * 2.1, i * 2.1 + 1.2); k.stroke(c, '#7a4a2a', 3); }
  c.beginPath(); c.moveTo(-r * 0.3, -r * 0.6); c.lineTo(r * 0.3, -r * 0.6); k.stroke(c, '#fbf7ec', 3);
}
// rising music notes
function notes(c, k, x, y, u, color) {
  for (let i = 0; i < 6; i++) {
    const q = (u * 0.6 + i / 6) % 1, nx = x + q * 240 * (i % 2 ? 1 : -1) + Math.sin(q * 8 + i) * 24, ny = y - q * 340;
    c.save(); c.globalAlpha *= 1 - q; c.translate(nx, ny);
    k.ellipse(c, 0, 0, 16, 12, -0.3, color, null); c.beginPath(); c.moveTo(14, -4); c.lineTo(14, -52); k.stroke(c, color, 4);
    c.restore();
  }
}
// a wrapped gift box
function gift(c, k, s, col) {
  c.save(); c.scale(s, s);
  k.rect(c, -60, -50, 120, 100, col, k.P.ink, 3); k.rect(c, -8, -50, 16, 100, '#ecd57a', null); k.rect(c, -60, -8, 120, 16, '#ecd57a', null);
  k.circle(c, -16, -58, 14, '#ecd57a', k.P.ink, 2); k.circle(c, 16, -58, 14, '#ecd57a', k.P.ink, 2);
  c.restore();
}

export const scenes = [
  { // 0.00 "In the middle of World War I, enemies stopped fighting for Christmas." — the hook montage
    start: 0, title: 'The Christmas Truce',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a lit Christmas tree on the parapet
        const { k, P, W } = S;
        field(ctx, k, P, W, S.t, { moon: false, snow: true });
        S.cam(lerp(1.1, 1.02, tween(u, 0, 0.5, ease.outCubic)), W / 2, 820);
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ffe07a', alpha: 0.14 });
        k.candleTree(ctx, W / 2, 1260, 3.6, S.t, 1);
      } },
      { at: 'World', trans: 'flashcut', draw(ctx, u, S) { // archive film: the trench
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#cfcab8'; c.fillRect(0, 0, w, h); k.trench(c, w / 2, h * 0.55, w * 0.9, h * 0.45); for (let i = 0; i < 3; i++) k.figure(c, w * (0.3 + i * 0.2), h * 0.92, { ...TOMMY(i), s: 0.55 }); }, { tone: 'bw', label: 'WESTERN FRONT · 1914' });
      } },
      { at: /^I,/, trans: 'slam', draw(ctx, u, S) { // the year
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 900, 1910, 1914, tween(u, 0, 0.6), { size: 230, comma: false, label: 'World War I' });
      } },
      { at: 'enemies', trans: 'stack', draw(ctx, u, S) { // enemies
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, 300, 1260, { w: 360, h: 640, ox: 180, oy: 620, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...TOMMY(0), s: 1.75, face: 1 }));
        v.cutout(ctx, 780, 1260, { w: 360, h: 640, ox: 180, oy: 620, at: 0.1, enter: 'right', border: 10 }, c => k.figure(c, 0, 0, { ...FRITZ(1), s: 1.75, face: -1 }));
        v.label(ctx, 'BRITISH', 300, 600, 300, 680, tween(u, 0.2, 0.5), { mono: true, size: 30 });
        v.label(ctx, 'GERMAN', 780, 600, 780, 680, tween(u, 0.3, 0.6), { mono: true, size: 30 });
      } },
      { at: /^Christmas/, trans: 'seal', draw(ctx, u, S) { // a truce
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        k.candleTree(ctx, W / 2, 1180, 2.6, S.t, 1);
        k.stamp(ctx, 'TRUCE', W / 2, 560, 120, tween(u, 0.2, 0.5), -0.1, v.VP.red);
      } },
    ],
  },
  { // 6.00 "December 1914."
    start: 5.8, title: 'December 1914', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1914.');
      v.board(ctx, 'grid');
      v.cutout(ctx, 330, 880, { w: 480, h: 540, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 420, 'DEC', '1914'));
      v.headline(ctx, 'Winter of *1914*', 790, 880, 80, { at: yr - 0.3, maxW: 420 });
    },
  },
  { // 7.14 "The Western Front."
    start: 7.0, title: 'The Western Front', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, fr = S.at('Front');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 1.0, ease.outCubic)), W / 2, H / 2);
      const n = FRONT.length - 1, k0 = tween(u, fr - 0.6, fr + 1.0);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [4.6, 49.6], span: 7, detail: '50m', highlight: { France: v.VP.hi, Belgium: '#e8c97a' },
        routes: FRONT.slice(0, -1).map((p, i) => ({ from: p, to: FRONT[i + 1], k: clamp(k0 * n - i), bend: 0, color: v.VP.red })),
        cities: [{ at: YPRES, name: 'Ypres', k: tween(u, fr + 0.4, fr + 0.8), dx: 120 }] });
      v.label(ctx, 'THE FRONT LINE', 760, 1130, 640, 1000, tween(u, fr + 0.3, fr + 0.7), { mono: true, size: 30, color: v.VP.red });
    },
  },
  { // 10.10 "British and German soldiers face each other from muddy, freezing trenches."
    start: 9.9, title: 'Face to Face',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, ge = S.at('German');
        field(ctx, k, P, W, S.t);
        for (let i = 0; i < 3; i++) { k.figure(ctx, 70 + i * 70, 900, { ...TOMMY(i), s: 0.65 }); k.figure(ctx, 1010 - i * 70, 900, { ...FRITZ(i), s: 0.65, face: -1 }); }
        v.label(ctx, 'BRITISH', 200, 600, 160, 780, tween(u, 0.1, 0.4), { mono: true, size: 30, color: v.VP.hi });
        v.label(ctx, 'GERMAN', 880, 600, 920, 780, tween(u, ge, ge + 0.4), { mono: true, size: 30, color: v.VP.hi });
        v.arrow(ctx, 330, 820, 750, 820, tween(u, ge + 0.3, ge + 0.9), '#fbf7ec', 8, 0);
      } },
      { at: 'muddy', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, fr = S.at('freezing');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 900, { w: 880, h: 560, at: 0, enter: 'slap', border: 12 }, c => { c.fillStyle = '#5a4a3a'; c.fillRect(-420, -260, 840, 520); k.trench(c, 0, -120, 760, 380); k.snow(c, -420, -260, 840, 520, S.t, 50); });
        v.headline(ctx, 'Muddy, *freezing*', W / 2, 500, 86, { at: fr - 0.3 });
      } },
    ],
  },
  { // 14.96 "Earlier that month, the Pope asked for a Christmas truce. Leaders said no."
    start: 14.8, title: 'A Plea From Rome',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, mo = S.at('month');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 480, h: 540, at: 0, enter: 'slap', border: 12, rot: 0.03 }, c => k.calendarPage(c, 0, 0, 420, 'DEC', '7', 0, tween(u, mo, mo + 0.5)));
        v.label(ctx, '7 DECEMBER 1914', W / 2, 520, W / 2, 620, tween(u, 0.3, 0.7), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'Pope', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, tr = S.at('truce');
        v.board(ctx, 'cream');
        v.photo(ctx, 330, 880, 480, 640, { rot: -0.03, caption: 'Pope Benedict XV', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...POPE, s: 2.0, armF: [1.6, 0.3] }); });
        v.clipping(ctx, 790, 880, 420, 520, { kind: 'ledger', masthead: 'Appeal', date: 'ROME', headline: 'A Christmas\nTruce', headSize: 40, textSize: 22, lines: ['Let the guns', 'fall silent', 'on Christmas.'], hiLine: 0, hiK: tween(u, tr, tr + 0.5), rot: 0.04, at: 0.3, enter: 'slap' });
      } },
      { at: 'Leaders', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, no = S.at('no.');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 880, 760, 620, { kind: 'ledger', masthead: 'Appeal', date: 'ROME · 1914', headline: 'A Christmas\nTruce', headSize: 70, textSize: 32, lines: ['Let the guns fall silent.'], rot: -0.02, at: 0, enter: 'slap' });
        k.stamp(ctx, 'REFUSED', W / 2, 960, 110, tween(u, no - 0.1, no + 0.2), -0.15, v.VP.red);
      } },
    ],
  },
  { // 20.80 "But on Christmas Eve, the British hear something from the German side."
    start: 20.6, title: 'Christmas Eve',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ev = S.at('Eve');
        v.board(ctx, 'slate');
        v.cutout(ctx, W / 2, 880, { w: 480, h: 540, at: 0, enter: 'drop', border: 12, rot: -0.03 }, c => k.calendarPage(c, 0, 0, 420, 'DEC', '24', 0, tween(u, ev, ev + 0.5)));
        v.headline(ctx, 'Christmas *Eve*', W / 2, 500, 86, { at: ev - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: /^British/, trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, he = S.at('hear'), si = S.at('side');
        field(ctx, k, P, W, S.t);
        for (let i = 0; i < 3; i++) k.figure(ctx, 70 + i * 70, 900, { ...TOMMY(i), s: 0.65, look: 0.4 });
        v.circle(ctx, 920, 860, 130, tween(u, si - 0.4, si));
        v.label(ctx, 'THE GERMAN SIDE', 760, 600, 900, 760, tween(u, si - 0.2, si + 0.2), { mono: true, size: 30, color: v.VP.hi });
        ctx.save(); ctx.font = '400 120px ArchivoBlack'; ctx.textAlign = 'center'; ctx.fillStyle = '#fbf7ec'; ctx.globalAlpha *= tween(u, he, he + 0.3); ctx.fillText('?', 280, 720); ctx.restore();
      } },
    ],
  },
  { // 24.98 "Singing. Silent night."
    start: 24.8, title: 'Stille Nacht',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, v } = S, si = S.at('Singing');
        field(ctx, k, P, W, S.t, { snow: true });
        k.candleTree(ctx, 920, 880, 1.2, S.t, 1); k.candleTree(ctx, 780, 890, 0.9, S.t + 1, 1);
        if (u > si) notes(ctx, k, 880, 760, u - si, '#fbf7ec');
        v.headline(ctx, 'Singing', W / 2, 520, 96, { at: si - 0.2, color: v.VP.cream });
      } },
      { at: 'Silent', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, ni = S.at('night');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 880, { w: 760, h: 620, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-360, -290, 720, 580); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-320, -160 + i * 34); c.lineTo(320, -160 + i * 34); k.stroke(c, '#2a2622', 2); } c.fillStyle = '#2a2622'; c.font = 'italic 400 72px Garamond'; c.textAlign = 'center'; c.fillText('Stille Nacht', 0, 120); c.font = '400 40px Garamond'; c.fillText('Heilige Nacht', 0, 190); });
        v.label(ctx, '"SILENT NIGHT"', W / 2, 1130, W / 2, 1060, tween(u, ni, ni + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 28.26 "Soon soldiers climb out and meet in no man's land, the deadly ground between the trenches."
    start: 28.1, title: "No Man's Land",
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W } = S, cl = S.at('climb'), me = S.at('meet');
        field(ctx, k, P, W, S.t, { snow: true });
        for (let i = 0; i < 3; i++) {
          const q = tween(u, me - 0.6 + i * 0.1, me + 0.8 + i * 0.1, ease.inOutCubic), up = tween(u, cl, cl + 0.5);
          k.figure(ctx, lerp(90 + i * 60, 420 + i * 30, q), lerp(900, 860, up) + (q > 0 ? 0 : 0), { ...TOMMY(i), s: 0.7, armF: [q * 1.2, 0.3] });
          k.figure(ctx, lerp(990 - i * 60, 660 - i * 30, q), lerp(900, 860, up), { ...FRITZ(i), s: 0.7, face: -1, armF: [q * 1.2, 0.3] });
        }
      } },
      { at: 'no', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, de = S.at('deadly');
        v.board(ctx, 'grid');
        k.rect(ctx, 120, 560, 120, 700, '#8a7a4a', k.P.ink, 3); k.rect(ctx, 840, 560, 120, 700, '#7d8070', k.P.ink, 3);
        ctx.save(); ctx.globalAlpha *= tween(u, 0.1, 0.5); ctx.fillStyle = 'rgba(179,38,26,0.18)'; ctx.fillRect(250, 560, 580, 700); ctx.restore();
        for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(260, 580 + i * 100); ctx.lineTo(820, 580 + i * 100); ctx.setLineDash([12, 10]); k.stroke(ctx, '#2a2622', 2); ctx.setLineDash([]); }
        v.label(ctx, 'BRITISH', 180, 500, 180, 560, 1, { mono: true, size: 26 });
        v.label(ctx, 'GERMAN', 900, 500, 900, 560, 1, { mono: true, size: 26 });
        v.headline(ctx, "NO MAN'S LAND", W / 2, 900, 64, { at: 0.2, maxW: 520, color: v.VP.red });
        k.stamp(ctx, 'DEADLY', W / 2, 1100, 70, tween(u, de, de + 0.3), -0.1, v.VP.red);
      } },
    ],
  },
  { // 34.46 "They shake hands, share food, swap gifts,"
    start: 34.3, title: 'Gifts in the Snow',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, ha = S.at('hands');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1260, { w: 760, h: 680, ox: 380, oy: 660, at: 0, enter: 'up', border: 12 }, c => { k.figure(c, -170, 0, { ...TOMMY(0), s: 1.7, armF: [1.4, 0.3], mood: 'happy' }); k.figure(c, 170, 0, { ...FRITZ(1), s: 1.7, face: -1, armF: [1.4, 0.3], mood: 'happy' }); });
        v.headline(ctx, 'They shake *hands*', W / 2, 500, 86, { at: ha - 0.3 });
      } },
      { at: 'share', trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S, sw = S.at('swap');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'FOOD', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.bowl(c, w / 2, h * 0.75, 1.6, S.t, '#c68a5e', true); } },
          { at: sw - 0.4, label: 'GIFTS', draw: (c, w, h) => { c.fillStyle = '#d8e4dc'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { c.save(); c.translate(w * (0.25 + i * 0.25), h * 0.6); gift(c, k, 1.1, ['#c4371f', '#20408f', '#3d6b4f'][i]); c.restore(); } } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
    ],
  },
  { // 38.34 "bury their dead together."
    start: 38.2, title: 'Side by Side', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, to = S.at('together');
      field(ctx, k, P, W, S.t, { snow: true });
      for (let i = 0; i < 5; i++) { const x = 280 + i * 130; k.rect(ctx, x - 6, 960, 12, 90, '#8b5a33', P.ink, 2); k.rect(ctx, x - 30, 980, 60, 12, '#8b5a33', P.ink, 2); }
      for (let i = 0; i < 2; i++) { k.figure(ctx, 200 + i * 70, 1150, { ...TOMMY(i), s: 0.7, mood: 'sad' }); k.figure(ctx, 880 - i * 70, 1150, { ...FRITZ(i), s: 0.7, face: -1, mood: 'sad' }); }
      v.headline(ctx, 'Side by *side*', W / 2, 560, 86, { at: to - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 40.58 "In some places, they even play soccer."
    start: 40.4, title: 'A Game of Football', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, pl = S.at('play');
      field(ctx, k, P, W, S.t);
      const q = ((u - pl) * 0.8 % 1 + 1) % 1, bx = u > pl ? lerp(380, 700, Math.abs(q * 2 - 1)) : 540, by = 1080 - Math.sin(q * Math.PI) * 160;
      k.figure(ctx, 330, 1180, { ...TOMMY(0), s: 0.85, armF: [0.8, 1.2], bob: Math.sin(S.t * 8) * 6 });
      k.figure(ctx, 760, 1180, { ...FRITZ(2), s: 0.85, face: -1, armF: [0.8, 1.2], bob: Math.sin(S.t * 8 + 1) * 6 });
      ctx.save(); ctx.translate(bx, by); ctx.rotate(S.t * 4); ball(ctx, k, 40); ctx.restore();
      v.label(ctx, 'IN SOME PLACES', W / 2, 560, W / 2, 660, tween(u, 0.3, 0.7), { mono: true, size: 32, color: v.VP.hi });
    },
  },
  { // 43.32 "The generals are furious. They order it never to happen again."
    start: 43.2, title: 'Orders From Headquarters',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, fu = S.at('furious');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1280, { w: 440, h: 800, ox: 220, oy: 780, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...GENERAL, s: 2.1, armF: [2.6, 0.3], mood: 'wow' }));
        v.headline(ctx, 'The generals are *furious*', W / 2, 480, 76, { at: fu - 0.3, maxW: 900 });
      } },
      { at: 'order', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ag = S.at('again.');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 880, 780, 680, { kind: 'ledger', masthead: 'Headquarters', date: 'ORDER', headline: 'No more\ntruces', headSize: 76, textSize: 32, lines: ['This must never', 'happen again.'], hiLine: 0, hiK: tween(u, ag - 0.7, ag), rot: -0.02, at: 0, enter: 'slap' });
        k.stamp(ctx, 'ORDER', 800, 1060, 80, tween(u, 0.4, 0.7), -0.15, v.VP.red);
      } },
    ],
  },
  { // 47.88 "It never happens on that scale again."
    start: 47.7, title: 'Never Again', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, sc = S.at('scale');
      v.board(ctx, 'grid');
      v.timeline(ctx, 100, 900, 880, 1914, 1919, tween(u, 0, 0.5), [{ y: 1914, text: 'the truce', k: tween(u, 0.1, 0.3), color: v.VP.red }, { y: 1915, text: '', k: tween(u, 0.4, 0.6) }, { y: 1916, text: '', k: tween(u, 0.5, 0.7) }, { y: 1917, text: '', k: tween(u, 0.6, 0.8) }, { y: 1918, text: 'war ends', k: tween(u, 0.7, 0.9) }], { step: 1 });
      v.headline(ctx, 'Never on that *scale* again', W / 2, 560, 76, { at: sc - 0.4, maxW: 900 });
    },
  },
  { // 50.94 "One silent night when enemies chose peace."
    start: 50.8, title: 'One Silent Night',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, ni = S.at('night');
        field(ctx, k, P, W, S.t, { snow: true, moon: false });
        k.candleTree(ctx, W / 2, 1060, 2.0, S.t, 1);
        v.headline(ctx, 'One silent *night*', W / 2, 560, 86, { at: ni - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'enemies', trans: 'zoom', draw(ctx, u, S) {
        const { k, P, W, v } = S, pe = S.at('peace');
        field(ctx, k, P, W, S.t, { snow: true, moon: false });
        S.cam(lerp(1.0, 1.08, tween(u, 0, 3)), W / 2, 960);
        k.figure(ctx, 450, 1180, { ...TOMMY(0), s: 1.0, armF: [1.4, 0.3], mood: 'happy' });
        k.figure(ctx, 630, 1180, { ...FRITZ(1), s: 1.0, face: -1, armF: [1.4, 0.3], mood: 'happy' });
        v.headline(ctx, 'Enemies chose *peace*', W / 2, 560, 86, { at: pe - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 55.90 outro
    start: 55.7, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1180, { w: 260, h: 320, ox: 130, oy: 300, at: 0.6, enter: 'pop', border: 10 }, c => { c.fillStyle = '#1c2236'; c.fillRect(-130, -300, 260, 320); k.candleTree(c, 0, 0, 1.3, S.t, 1); });
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'chime', gain: 0.35 }, { t: 0.6, type: 'shutter', gain: 0.35 }, { t: 1.1, type: 'counter', gain: 0.3 }, { t: 2.4, type: 'slam', gain: 0.35 }, { t: 4.1, type: 'stamp', gain: 0.5 }, { t: 4.3, type: 'bell', gain: 0.3 },
  { t: 6.1, type: 'paper', gain: 0.35 },
  { t: 8.0, type: 'marker', gain: 0.4 }, { t: 8.8, type: 'pin', gain: 0.35 },
  { t: 10.6, type: 'swish', gain: 0.3 }, { t: 12.4, type: 'splat', gain: 0.25 },
  { t: 15.5, type: 'marker', gain: 0.35 }, { t: 16.3, type: 'shutter', gain: 0.3 }, { t: 17.6, type: 'paper', gain: 0.35 }, { t: 19.5, type: 'stamp', gain: 0.55 },
  { t: 21.5, type: 'marker', gain: 0.35 }, { t: 23.8, type: 'pin', gain: 0.3 },
  { t: 25.0, type: 'chime', gain: 0.4 }, { t: 26.3, type: 'chime', gain: 0.3 },
  { t: 28.6, type: 'footsteps', gain: 0.4 }, { t: 30.5, type: 'marker', gain: 0.35 }, { t: 31.9, type: 'stamp', gain: 0.4 },
  { t: 34.6, type: 'hit', gain: 0.3 }, { t: 35.9, type: 'pop', gain: 0.35 }, { t: 37.2, type: 'pop', gain: 0.35 },
  { t: 38.4, type: 'bell', gain: 0.35 },
  { t: 42.0, type: 'thud', gain: 0.35 }, { t: 42.6, type: 'thud', gain: 0.3 },
  { t: 43.3, type: 'slam', gain: 0.35 }, { t: 45.4, type: 'stamp', gain: 0.5 },
  { t: 48.0, type: 'tick', gain: 0.3 }, { t: 49.1, type: 'marker', gain: 0.35 },
  { t: 51.2, type: 'chime', gain: 0.35 }, { t: 54.0, type: 'sparkle', gain: 0.4 },
  { t: 56.0, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 84, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 5.8, mood: 'intro' }, { from: 5.8, to: 20.6, mood: 'tense' }, { from: 20.6, to: 43.2, mood: 'triumph' },
    { from: 43.2, to: 50.8, mood: 'sad' }, { from: 50.8, to: 55.7, mood: 'triumph' }, { from: 55.7, to: 59.6, mood: 'end' },
  ],
};
