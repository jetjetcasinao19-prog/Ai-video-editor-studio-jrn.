// "The Great Wall Is Many Walls" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). People stay Ottoman miniatures in
// the dress of their own time (Warring States robes, Qin topknots, the emperor's
// bead crown, Ming helmets); the northern nomads are riders of the steppe, not
// monsters. The evidence is on the Vox desk: a patchwork of the seven Warring
// States, border walls rising, the map of the joined wall, the timeline to the
// Ming, and the "visible from space" myth.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): rival Chinese states built border walls from
// about the 7th century BC; in 221 BC the state of Qin conquered the others and
// its king became the first emperor, Qin Shi Huang, who linked older walls
// against raiders from the northern steppe; some earlier walls (e.g. Wei's) had
// been built against Qin itself; most of the wall seen in photos today is Ming
// (1368–1644) brickwork; it cannot be seen from orbit with the naked eye
// (UNESCO; Encyclopaedia Britannica; NASA).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Great Wall Is Many Walls',
  slug: 'great-wall-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 51.7,
  voice: 'voice.mp3',
  seed: 67,
  captionChars: 18,
  hook: { text: "It isn't *ONE* wall", label: 'THE GREAT WALL' },
  brandKit: '',
  outro: { at: 49.9 },
};

const ROBE = i => ({ robe: ['#3d6a4a', '#9a2a1e', '#2f5f8a', '#c9a227', '#6a4a7a'][i % 5], inner: '#efe6cf', sash: '#2a1c12', hat: 'topknot', hair: '#1a1a1a', skin: ['#e8c49a', '#ddb48a', '#f0d0a8'][i % 3] });
const QIN_SOLDIER = i => ({ robe: '#3a3a3a', robeP: 'stripes', robePc: '#4a4a4a', inner: '#9a2a1e', sash: '#9a2a1e', hat: 'topknot', hatColor: '#9a2a1e', hair: '#1a1a1a', skin: ['#e8c49a', '#ddb48a'][i % 2] });
const MING = i => ({ robe: '#9a2a1e', inner: '#2f5f8a', sash: '#2a1c12', hat: 'minghelm', skin: ['#e8c49a', '#ddb48a'][i % 2] });
const EMPEROR = { robe: '#1a1a1a', robeP: 'cintamani', robePc: '#c9a227', inner: '#9a2a1e', sash: '#c9a227', hat: 'mianguan', hair: '#1a1a1a', beard: 'short', beardColor: '#1a1a1a', skin: '#e8c49a' };
const RED = '#b3261a';
// the seven Warring States as a stylised patchwork (not to scale)
const STATES = [
  ['QIN', 140, 600, 300, 380, '#3a3a3a'], ['ZHAO', 440, 560, 260, 220, '#9a2a1e'], ['YAN', 700, 520, 240, 200, '#2f5f8a'],
  ['WEI', 440, 780, 200, 180, '#c9a227'], ['HAN', 640, 760, 140, 200, '#6a4a7a'], ['QI', 780, 720, 160, 260, '#3d6a4a'], ['CHU', 300, 980, 640, 200, '#b0532e'],
];
// the Ming wall, approximate line from Shanhaiguan to Jiayuguan
const MINGLINE = [[119.8, 40.0], [117.5, 40.6], [116.0, 40.36], [114.5, 40.6], [113.3, 40.3], [111.5, 39.7], [109.7, 38.3], [107.5, 37.8], [106.2, 38.5], [104.0, 37.5], [102.6, 37.9], [100.5, 38.9], [98.2, 39.8]];

// a stretch of brick wall with crenellations and a watchtower
function brickWall(c, k, P, x, y, w, h, color = '#9a9a92', tower = true) {
  k.rect(c, x, y, w, h, color, P.ink, 3);
  for (let yy = y + 26; yy < y + h; yy += 26) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); k.stroke(c, 'rgba(42,28,18,0.35)', 2); }
  for (let xx = x; xx < x + w; xx += 44) k.rect(c, xx + 4, y - 30, 26, 30, color, P.ink, 2);
  if (tower) { const tx = x + w * 0.62; k.rect(c, tx, y - 170, 160, 170, color, P.ink, 3); for (let i = 0; i < 4; i++) k.rect(c, tx + 6 + i * 40, y - 200, 26, 30, color, P.ink, 2); k.arch(c, tx + 80, y - 60, 40, 70, '#3a3a3a'); }
}
function patchwork(c, k, P, u, o = {}) {
  STATES.forEach(([name, x, y, w, h, col], i) => {
    const q = o.allQin ? tween(u, o.allQin + i * 0.08, o.allQin + 0.3 + i * 0.08) : 0;
    const fill = q > 0 && i ? k.mixColor(col, '#3a3a3a', q) : col;
    k.rect(c, x, y, w, h, fill, P.ink, 3);
    c.fillStyle = '#f6efdc'; c.font = '400 34px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, x + w / 2, y + h / 2);
  });
  if (o.walls) { const q = o.walls; c.save(); c.strokeStyle = '#d8b878'; c.lineWidth = 12; c.setLineDash([16, 8]);
    [[440, 600, 440, 980], [700, 520, 700, 740], [440, 780, 780, 780], [300, 980, 940, 980], [640, 760, 640, 960]].forEach(([a, b, cc, d], i) => { const kk = clamp(q * 5 - i); if (kk <= 0) return; c.beginPath(); c.moveTo(a, b); c.lineTo(lerp(a, cc, kk), lerp(b, d, kk)); c.stroke(); });
    c.restore(); }
}
function rider(c, k, P, x, y, s, f = 1, t = 0, i = 0) {
  const g = Math.sin(t * 10 + i);
  c.save(); c.translate(x, y); c.scale(s * f, s);
  k.figure(c, -4, -50, { robe: ['#7a5a3a', '#5a6a4a', '#8a6a4a'][i % 3], inner: '#d8c9a8', sash: '#3a2a1a', hat: 'furcap', hatColor: '#8a5a3a', skin: '#d0a070', s: 0.62, face: 1, kneel: true, armF: [1.2, 0.4] });
  for (const [lx, ph] of [[-46, 0], [-30, 1.5], [30, 0.8], [46, 2.3]]) { c.save(); c.translate(lx, -50); c.rotate(Math.sin(t * 12 + ph + i) * 0.4); k.rect(c, -5, 0, 10, 50, '#6a4a2a', P.ink, 1.5); c.restore(); }
  k.ellipse(c, 0, -62, 62, 26, 0, '#8a5a3a', P.ink, 2);
  c.beginPath(); c.moveTo(48, -74); c.quadraticCurveTo(70, -110 + g * 3, 84, -106); c.lineTo(92, -92); c.quadraticCurveTo(76, -86, 62, -58); c.closePath(); k.fillStroke(c, '#8a5a3a', P.ink, 2);
  c.restore();
}
function chinaMap(ctx, S, u, o = {}) {
  const { W, H, v } = S, n = MINGLINE.length - 1, k0 = o.line ?? 0;
  return v.map(ctx, 0, 0, W, H, { style: 'vox', center: o.center || [108, 37], span: o.span || 30, highlight: { China: v.VP.hi },
    routes: MINGLINE.slice(0, -1).map((p, i) => ({ from: p, to: MINGLINE[i + 1], k: clamp(k0 * n - i), bend: 0, color: o.color || RED })), cities: o.cities || [] });
}

export const scenes = [
  { // 0.00 "The Great Wall of China isn't one wall, and it wasn't built at once." — the hook montage
    start: 0, title: 'Not One Wall',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the wall
        const { k, P, W } = S;
        k.goldSky(ctx, -20, -20, W + 40, 1340, S.t); k.hills(ctx, W, 820, 3, ['#a8b878', '#8aa068', '#6a8a58'], S.t);
        S.cam(lerp(1.1, 1.02, tween(u, 0, 0.5, ease.outCubic)), W / 2, 900);
        brickWall(ctx, k, P, -20, 900, W + 40, 260);
      } },
      { at: 'Wall', trans: 'flashcut', draw(ctx, u, S) { // archive film
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); k.hills(c, w, h * 0.55, 2, ['#a8a8a0', '#909088', '#787870'], S.t); brickWall(c, k, P, -10, h * 0.7, w + 20, h * 0.2); }, { tone: 'bw', label: 'THE GREAT WALL' });
      } },
      { at: "isn't", trans: 'slam', draw(ctx, u, S) { // many walls
        const { k, P, W, v } = S;
        v.board(ctx, 'grid');
        for (let i = 0; i < 6; i++) { const q = tween(u, i * 0.1, 0.3 + i * 0.1); if (q <= 0) continue; ctx.save(); ctx.globalAlpha *= q; brickWall(ctx, k, P, 80 + (i % 2) * 460, 560 + Math.floor(i / 2) * 210, 420, 90, ['#a8784a', '#9a9a92', '#b8a070'][i % 3], false); ctx.restore(); }
      } },
      { at: 'wall,', trans: 'stack', draw(ctx, u, S) { // not one wall
        const { W, v } = S;
        v.board(ctx, 'kraft');
        v.headline(ctx, 'ONE wall?', W / 2, 880, 140, { at: 0, color: v.VP.ink });
        v.cross(ctx, W / 2, 880, 340, tween(u, 0.2, 0.6));
      } },
      { at: 'built', trans: 'whipup', draw(ctx, u, S) { // built over centuries
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 900, 880, -700, 1700, tween(u, 0, 0.5), [{ y: -650, text: 'first walls', k: tween(u, 0.1, 0.3) }, { y: -221, text: 'Qin', k: tween(u, 0.25, 0.45) }, { y: 1500, text: 'Ming', k: tween(u, 0.4, 0.6), color: RED }], { step: 400 });
        v.headline(ctx, 'Not built at *once*', W / 2, 600, 86, { at: 0.1 });
      } },
    ],
  },
  { // 5.50 "Around the 600s BC, China is split into rival kingdoms at war."
    start: 5.2, title: 'Rival Kingdoms',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('600s');
        v.board(ctx, 'grid');
        v.headline(ctx, '600s *BC*', W / 2, 860, 180, { at: yr - 0.2 });
      } },
      { at: 'split', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, wa = S.at('war.');
        v.board(ctx, 'kraft');
        patchwork(ctx, k, P, u);
        v.headline(ctx, 'Rival *kingdoms*', W / 2, 460, 86, { at: 0.2 });
        k.stamp(ctx, 'AT WAR', 800, 1120, 70, tween(u, wa - 0.2, wa + 0.1), -0.1, v.VP.red);
      } },
    ],
  },
  { // 10.82 "They build walls against each other."
    start: 10.6, title: 'Walls of Earth', trans: 'slam',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, wa = S.at('walls');
      v.board(ctx, 'kraft');
      patchwork(ctx, k, P, u, { walls: tween(u, wa - 0.3, wa + 1.4) });
      v.headline(ctx, 'Walls against each *other*', W / 2, 460, 74, { at: wa - 0.2, maxW: 940 });
    },
  },
  { // 13.28 "In 221 BC, one kingdom, Qin, conquers them all."
    start: 13.1, title: 'Qin Conquers All',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('221');
        v.board(ctx, 'grid');
        v.headline(ctx, '221 *BC*', W / 2, 860, 190, { at: yr - 0.2 });
      } },
      { at: 'one', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, al = S.at('all.');
        v.board(ctx, 'kraft');
        patchwork(ctx, k, P, u, { walls: 1, allQin: al - 1.0 });
        v.headline(ctx, '*Qin* conquers all', W / 2, 460, 84, { at: 0.3 });
      } },
    ],
  },
  { // 18.40 "Its ruler becomes China's first emperor."
    start: 18.2, title: 'The First Emperor', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, em = S.at('emperor');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 840, 620, 700, { rot: -0.02, caption: 'Qin Shi Huang', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...EMPEROR, s: 2.4, armF: [1.0, 0.3] }); });
      v.label(ctx, "CHINA'S FIRST EMPEROR", W / 2, 1130, W / 2, 1080, tween(u, em - 0.3, em + 0.1), { mono: true, size: 30, color: v.VP.red });
    },
  },
  { // 21.62 "He connects many old walls into one system to keep out raiders from the north."
    start: 21.4, title: 'One Long Wall',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, sy = S.at('system');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        chinaMap(ctx, S, u, { line: tween(u, 0.2, sy + 0.4), color: '#c9a227' });
        v.label(ctx, 'ONE SYSTEM', 760, 1080, 640, 760, tween(u, sy - 0.2, sy + 0.2), { mono: true, size: 32, color: RED });
      } },
      { at: 'keep', trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, no = S.at('north.');
        k.goldSky(ctx, -20, -20, W + 40, 1340, S.t); ctx.fillStyle = '#c9b88a'; ctx.fillRect(-20, 700, W + 40, 600);
        brickWall(ctx, k, P, -20, 1000, W + 40, 180, '#a8784a', false);
        for (let i = 0; i < 4; i++) rider(ctx, k, P, 160 + i * 240, 900 - (i % 2) * 40, 1.1, i % 2 ? -1 : 1, S.t, i);
        v.label(ctx, 'RAIDERS FROM THE NORTH', W / 2, 420, W / 2, 700, tween(u, no - 0.4, no), { mono: true, size: 30, color: RED });
      } },
    ],
  },
  { // 27.42 "The twist? Some of those walls were built to keep the Qin out."
    start: 27.1, title: 'Built to Keep Qin Out',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S, tw = S.at('twist');
        v.board(ctx, 'grid');
        v.headline(ctx, 'The *twist*?', W / 2, 860, 140, { at: tw - 0.2 });
      } },
      { at: 'Some', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, qi = S.at(/^Qin$/);
        v.board(ctx, 'kraft');
        patchwork(ctx, k, P, u, { walls: 1 });
        ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(440, 600); ctx.lineTo(440, 980); ctx.stroke(); ctx.restore();
        v.label(ctx, 'BUILT TO KEEP QIN OUT', 760, 460, 450, 760, tween(u, qi - 0.6, qi - 0.2), { mono: true, size: 30, color: RED });
      } },
    ],
  },
  { // 32.14 "Most of the wall you see in photos today was built much later by the Ming dynasty."
    start: 32.0, title: 'The Ming Wall',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, v } = S, ph = S.at('photos');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 820, 760, 600, { rot: 0.02, caption: 'The wall in photos today', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.hills(c, w, h * 0.5, 4, ['#a8b878', '#8aa068', '#6a8a58'], 0); brickWall(c, k, P, -10, h * 0.62, w + 20, h * 0.28); });
        v.label(ctx, 'TODAY', W / 2, 1110, W / 2, 1100, tween(u, ph, ph + 0.4), { mono: true, size: 30, color: RED });
      } },
      { at: 'much', trans: 'push', source: 'Ming dynasty, 1368–1644', draw(ctx, u, S) {
        const { k, W, v } = S, mi = S.at('Ming');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 900, 880, -300, 1700, tween(u, 0, 0.5), [{ y: -221, text: 'Qin', k: tween(u, 0.1, 0.3) }, { y: 1368, text: 'Ming', k: tween(u, mi - 0.2, mi + 0.2), color: RED }], { step: 200 });
        v.headline(ctx, 'Built much *later*', W / 2, 600, 86, { at: 0.1 });
        v.cutout(ctx, 220, 1170, { w: 260, h: 300, ox: 130, oy: 290, at: mi - 0.2, enter: 'pop', border: 8 }, c => k.figure(c, 0, 0, { ...MING(0), s: 0.95 }));
      } },
    ],
  },
  { // 37.90 "And no, you can't see it from space with just your eyes."
    start: 37.7, title: 'Not From Space', trans: 'zoom', source: 'NASA',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, sp = S.at('space'), ey = S.at('eyes.');
      k.nightSky(ctx, -20, -20, W + 40, 1340, S.t);
      k.circle(ctx, W / 2, 1300, 520, '#2f5f8a', P.ink, 4); k.circle(ctx, W / 2 - 120, 1000, 120, '#3d6a4a', null);
      ctx.save(); ctx.translate(W / 2, 600); ctx.beginPath(); ctx.moveTo(-200, 0); ctx.quadraticCurveTo(0, -130, 200, 0); ctx.quadraticCurveTo(0, 130, -200, 0); ctx.closePath(); k.fillStroke(ctx, '#fbf7ec', P.ink, 5); k.circle(ctx, 0, 0, 70, '#2f5f8a', P.ink, 3); k.circle(ctx, 0, 0, 30, '#1a1410', null); ctx.restore();
      v.cross(ctx, W / 2, 600, 240, tween(u, sp, sp + 0.4));
      v.label(ctx, 'NOT WITH THE NAKED EYE', W / 2, 860, W / 2, 760, tween(u, ey - 0.4, ey), { mono: true, size: 30, color: '#ecd57a' });
    },
  },
  { // 42.10 "A patchwork of enemy walls that became a symbol of a nation."
    start: 41.9, title: 'A Patchwork Wall',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A PATCHWORK OF ENEMY WALLS', draw: (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) brickWall(c, k, P, 30 + (i % 2) * (w / 2), 60 + Math.floor(i / 2) * 150, w / 2 - 60, 60, ['#a8784a', '#9a9a92'][i % 2], false); } },
          { at: be - 0.3, label: 'A SYMBOL OF A NATION', draw: (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); k.hills(c, w, h * 0.45, 5, ['#a8b878', '#8aa068', '#6a8a58'], 0); brickWall(c, k, P, -10, h * 0.66, w + 20, h * 0.24); } },
        ], { gap: 22, area: [0, 380, 1080, 800] });
      } },
      { at: 'symbol', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, v } = S, na = S.at('nation.');
        k.goldSky(ctx, -20, -20, W + 40, 1340, S.t); k.hills(ctx, W, 760, 6, ['#a8b878', '#8aa068', '#6a8a58'], S.t);
        S.fx.rays(ctx, W / 2, 700, u, { color: '#ecd57a', alpha: 0.16 });
        S.cam(lerp(1.0, 1.08, tween(u, 0, 2.5)), W / 2, 900);
        brickWall(ctx, k, P, -20, 900, W + 40, 240);
        v.headline(ctx, 'A symbol of a *nation*', W / 2, 460, 80, { at: na - 0.5, color: v.VP.ink });
      } },
    ],
  },
  { // 47.56 outro
    start: 47.3, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 420, h: 200, at: 0.6, enter: 'pop', border: 10 }, c => brickWall(c, k, P, -190, 10, 380, 70, '#9a9a92', false));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'thud', gain: 0.35 }, { t: 0.5, type: 'shutter', gain: 0.35 }, { t: 1.1, type: 'thud', gain: 0.3 }, { t: 1.4, type: 'thud', gain: 0.3 }, { t: 2.2, type: 'marker', gain: 0.4 }, { t: 3.7, type: 'tick', gain: 0.3 },
  { t: 5.6, type: 'gong', gain: 0.3 }, { t: 8.0, type: 'paper', gain: 0.35 }, { t: 9.8, type: 'stamp', gain: 0.45 },
  { t: 11.0, type: 'thud', gain: 0.35 }, { t: 11.6, type: 'thud', gain: 0.3 }, { t: 12.2, type: 'thud', gain: 0.3 },
  { t: 13.5, type: 'gong', gain: 0.35 }, { t: 16.2, type: 'sword', gain: 0.35 }, { t: 17.4, type: 'stamp', gain: 0.4 },
  { t: 18.5, type: 'shutter', gain: 0.3 }, { t: 20.4, type: 'gong', gain: 0.35 },
  { t: 21.8, type: 'pin', gain: 0.35 }, { t: 23.9, type: 'pen', gain: 0.35 }, { t: 25.0, type: 'hooves', gain: 0.45 },
  { t: 27.4, type: 'ding', gain: 0.35 }, { t: 28.6, type: 'marker', gain: 0.4 }, { t: 30.5, type: 'stamp', gain: 0.4 },
  { t: 32.3, type: 'shutter', gain: 0.35 }, { t: 35.0, type: 'tick', gain: 0.3 }, { t: 36.4, type: 'pop', gain: 0.35 },
  { t: 38.1, type: 'whoosh', gain: 0.3 }, { t: 39.5, type: 'marker', gain: 0.4 },
  { t: 42.2, type: 'swish', gain: 0.3 }, { t: 44.6, type: 'swish', gain: 0.3 }, { t: 45.3, type: 'riser', gain: 0.3 }, { t: 46.1, type: 'gong', gain: 0.35 },
  { t: 47.6, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 5.2, mood: 'intro' }, { from: 5.2, to: 18.2, mood: 'tense' }, { from: 18.2, to: 32.0, mood: 'drive' },
    { from: 32.0, to: 41.9, mood: 'groove' }, { from: 41.9, to: 47.3, mood: 'triumph' }, { from: 47.3, to: 51.7, mood: 'end' },
  ],
};
