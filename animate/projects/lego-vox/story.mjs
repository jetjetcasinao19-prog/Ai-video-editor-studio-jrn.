// "How LEGO Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN short:
// same voice and word timings). Ole Kirk Christiansen stays an Ottoman
// miniature; the evidence is on the Vox desk: a map of Billund, the empty
// order book, the wooden duck, "leg godt", the 1942 fire, the British brick
// that inspired it, the 1958 patent with its tubes under a magnifying glass.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): carpenter Ole Kirk Christiansen began
// making wooden toys in Billund, Denmark, in 1932 during the Depression; he
// named the company LEGO in 1934 from "leg godt" ("play well"); the factory
// burned in 1942 and was rebuilt; from 1949 it made plastic "Automatic Binding
// Bricks", inspired by Kiddicraft's Self-Locking Bricks (UK); the stud-and-
// tube brick was patented on 28 January 1958 (LEGO Group history).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How LEGO Started',
  slug: 'lego-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.8,
  voice: 'voice.mp3',
  seed: 83,
  captionChars: 18,
  hook: { text: 'A carpenter out of *WORK*', label: 'LEGO' },
  brandKit: '',
  outro: { at: 58.45 },
};

const OLE = { robe: '#7a4a2a', robeP: 'dots', robePc: '#5e3a20', inner: '#e9d6b0', sash: '#3d8458', hat: 'shorthair', hair: '#5a3a22' };
const COLORS = ['#c4371f', '#ecc53a', '#3f68bd', '#3d8458', '#f4f1ea'];
const BILLUND = [9.11, 55.73];

function stack(c, k, n, t = 1, w = 160) {
  for (let i = 0; i < n; i++) { const q = clamp(t * n - i), y = -i * w * 0.42 - (1 - ease.outBounce(q)) * 400; if (q <= 0) continue; k.brick(c, (i % 2 ? -w * 0.25 : w * 0.25), y, w, COLORS[i % COLORS.length], 4); }
}
function workshop(c, k, w, h, t) {
  const P = k.P;
  c.fillStyle = '#d9c9a6'; c.fillRect(0, 0, w, h); c.fillStyle = '#8b5a33'; c.fillRect(0, h * 0.72, w, h * 0.28);
  for (let x = 0; x < w; x += 60) { c.strokeStyle = 'rgba(90,55,25,0.25)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h * 0.72); c.stroke(); }
  k.rect(c, w * 0.12, h * 0.56, w * 0.76, 30, '#a8784a', P.ink, 2); for (const x of [0.16, 0.82]) k.rect(c, w * x, h * 0.56 + 30, 18, h * 0.16, '#8b5a33', P.ink, 1.5);
  for (let i = 0; i < 4; i++) k.rect(c, w * 0.2 + i * w * 0.16, h * 0.2, 14, 90, P.grey, P.ink, 1.5);
}

export const scenes = [
  { // 0.08 "Lego started with a carpenter who was running out of work." — the hook montage
    start: 0, title: 'LEGO',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: bricks slam into a stack
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 820);
        v.cutout(ctx, W / 2, 1000, { w: 560, h: 620, ox: 280, oy: 520, border: 12 }, c => stack(c, k, 5, 1, 240));
        S.fx.impact(ctx, u, 0, W / 2, 780, { r: 320, color: v.VP.ink });
      } },
      { at: 'with', trans: 'flashcut', draw(ctx, u, S) { // archive film: the carpenter's workshop
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { workshop(c, k, w, h, S.t); k.figure(c, w * 0.5, h * 0.98, { ...OLE, s: 2.0, armF: [lerp(1.0, 1.6, Math.abs(Math.sin(S.t * 5))), 0.6] }); }, { tone: 'sepia', label: 'BILLUND · 1932' });
      } },
      { at: 'carpenter', trans: 'slam', draw(ctx, u, S) { // a carpenter
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 1100, { w: 440, h: 660, ox: 220, oy: 640, border: 12 }, c => k.figure(c, 0, 0, { ...OLE, s: 1.8, armF: [1.8, 0.4], mood: 'calm' }));
        v.label(ctx, 'A CARPENTER', 250, 520, 430, 640, tween(u, 0.1, 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'who', trans: 'strobe', draw(ctx, u, S) { // the order book is empty
        const { W, v } = S;
        const book = c => { v.board(c, 'cream'); v.clipping(c, W / 2, 760, 760, 520, { kind: 'ledger', headline: 'ORDERS · 1932', headSize: 50, textSize: 34, lines: ['houses ........ 0', 'furniture ..... 0', 'ladders ....... 0'], rot: -0.03 }); };
        book(ctx);
        v.lens(ctx, 640, 780, 160, 1.8, book, { k: tween(u, 0.05, 0.3), sx: 560, sy: 760, angle: 0.8 });
      } },
      { at: 'work', trans: 'seal', draw(ctx, u, S) { // OUT OF WORK
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.photo(ctx, W / 2, 760, 760, 520, { rot: 0.02, print: { mode: 'duo', cell: 6 } }, (c, w, h) => workshop(c, k, w, h, S.t));
        k.stamp(ctx, 'OUT OF WORK', W / 2, 1050, 66, tween(u, 0.1, 0.4), -0.12, v.VP.red);
      } },
    ],
  },
  { // 5.44 "1932, Billund, Denmark."
    start: 5.3, title: 'Billund, Denmark · 1932',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1932');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1900, 1932, tween(u, yr - 0.1, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'Billund', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [10, 56], span: 7, detail: '50m', highlight: { Denmark: v.VP.red }, lift: u > 0.5 ? ['Denmark'] : [], cities: [{ at: BILLUND, name: 'Billund', k: tween(u, 0.1, 0.5), dy: -60 }] });
      } },
    ],
  },
  { // 8.94 "The Great Depression hits. Work dries up for Ole Kirk Kristiansen."
    start: 8.8, title: 'The Great Depression',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, hi = S.at('hits');
        S.fx.shake(ctx, u, hi, 9, 0.4);
        v.board(ctx, 'cork');
        v.clipping(ctx, W / 2, 520, 780, 620, { kind: 'news', masthead: 'The Daily Paper', date: '1930s', headline: 'THE GREAT\nDEPRESSION', headSize: 76, textSize: 30, lines: ['No work, no money,', 'no orders.'], hiLine: 0, hiK: tween(u, hi, hi + 0.5), rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'Ole', trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1080, { w: 440, h: 800, ox: 220, oy: 780, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...OLE, s: 2.15, armF: [0.2, 0.2], mood: 'sad', look: 0.4 }));
        v.label(ctx, 'OLE KIRK CHRISTIANSEN', W / 2, 190, W / 2, 360, tween(u, 0.1, 0.5), { size: 28 });
      } },
    ],
  },
  { // 14.48 "So he starts carving wooden toys instead. Wooden ducks, yo-yos."
    start: 14.1, title: 'Wooden Toys',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, ca = S.at('carving');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 300, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...OLE, s: 2.0, armF: [lerp(1.0, 1.6, Math.abs(Math.sin(S.t * 6))), 0.6], mood: 'happy' }));
        v.cutout(ctx, 760, 700, { w: 360, h: 300, at: ca - 0.2, enter: 'pop', border: 10 }, c => k.woodenDuck(c, 0, 0, 1.6, S.t, 0));
        S.fx.burst(ctx, u, ca + 0.2, 700, 700, { kind: 'paper', n: 10, colors: ['#d9b27c'] });
        v.headline(ctx, 'Carving *wooden toys*', W / 2, 170, 70, { at: ca, font: v.FONT.head });
      } },
      { at: /^Wooden/, trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, yo = S.at('yo');
        v.board(ctx, 'grid');
        v.cutout(ctx, lerp(-200, 380, tween(u, 0, 0.9, ease.outCubic)), 600, { w: 460, h: 380, border: 11 }, c => k.woodenDuck(c, 0, 0, 2.0, S.t, u * 3));
        v.cutout(ctx, 780, 620, { w: 240, h: 320, at: yo - 0.2, enter: 'down', border: 10 }, c => { c.beginPath(); c.moveTo(0, -150); c.lineTo(0, -20 + Math.sin(S.t * 6) * 30); c.strokeStyle = '#3a2a20'; c.lineWidth = 3; c.stroke(); k.circle(c, 0, Math.sin(S.t * 6) * 30, 70, COLORS[0], k.P.ink, 3); k.circle(c, 0, Math.sin(S.t * 6) * 30, 30, COLORS[1], k.P.ink, 2); });
        v.label(ctx, 'WOODEN DUCK', 260, 920, 360, 760, tween(u, 0.3, 0.7), { mono: true, size: 28 });
        v.label(ctx, 'YO-YO', 800, 920, 780, 800, tween(u, yo, yo + 0.4), { mono: true, size: 28 });
      } },
    ],
  },
  { // 20.36 "In 1934, he names his company Lego, from the Danish words, leg godt, meaning play well."
    start: 20.1, title: '"Play Well" · 1934', source: 'LEGO Group history',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1934');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1928, 1940, tween(u, 0, 0.5), [{ y: 1932, text: 'toys', k: tween(u, 0.1, 0.3) }, { y: 1935, text: '1934: the name', k: tween(u, yr, yr + 0.3), color: v.VP.red }], { step: 1 });
      } },
      { at: 'Lego', trans: 'seal', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, 0.05, 0.06, 0.4, W / 2, 520);
        v.cutout(ctx, W / 2, 520, { w: 760, h: 360, at: 0, enter: 'slap', border: 14, rot: -0.04 }, c => { c.fillStyle = '#c4371f'; c.fillRect(-360, -160, 720, 320); c.font = '400 190px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#1d1a17'; c.strokeText('LEGO', 0, 12); c.fillStyle = '#ffd43b'; c.fillText('LEGO', 0, 12); });
        v.label(ctx, 'FROM DANISH', W / 2, 960, W / 2, 720, tween(u, 0.6, 1.0), { color: v.VP.hi, mono: true, size: 30 });
      } },
      { at: /^leg$/i, trans: 'whipup', draw(ctx, u, S) {
        const { W, v } = S, pw = S.at('play');
        v.board(ctx, 'grid');
        v.headline(ctx, '*LEG* + *GODT*', W / 2, 380, 120, { at: 0.05, font: v.FONT.block });
        v.arrow(ctx, W / 2, 470, W / 2, 620, tween(u, pw - 0.6, pw - 0.2), v.VP.red, 10, 0);
        v.headline(ctx, '"*play well*"', W / 2, 760, 110, { at: pw - 0.2, font: v.FONT.head });
      } },
    ],
  },
  { // 29.28 "Then, in 1942, his factory burns to the ground."
    start: 28.6, title: 'The Fire · 1942',
    shots: [
      { trans: 'cut', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1942');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1934, 1942, tween(u, yr - 0.1, yr + 0.5), { size: 220, comma: false });
      } },
      { at: 'factory', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, bu = S.at('burns');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 560, 820, 720, { rot: -0.02, caption: 'The factory, 1942', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); k.factory(c, w / 2, h * 0.85, w * 0.7, h * 0.4, S.t, true); });
        S.fx.burst(ctx, u, bu, W / 2, 620, { kind: 'sparks', n: 40 });
        S.fx.burst(ctx, u, bu + 0.1, W / 2, 620, { kind: 'smoke', n: 16 });
        if (u > bu) { ctx.save(); ctx.globalAlpha = tween(u, bu, bu + 0.6) * 0.5; ctx.fillStyle = '#c4371f'; ctx.fillRect(0, 0, W, 1060); ctx.restore(); }
        k.stamp(ctx, 'BURNED', W / 2, 990, 80, tween(u, bu + 0.3, bu + 0.6), -0.12, v.VP.red);
      } },
    ],
  },
  { // 33.28 "He rebuilds."
    start: 33.15, title: 'He Rebuilds', trans: 'burn',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('rebuilds');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 900, { w: 760, h: 520, ox: 380, oy: 480, at: re - 0.2, enter: 'up', border: 12 }, c => k.factory(c, 0, 0, 640, 360, S.t, false));
      v.headline(ctx, 'He *rebuilds*', W / 2, 200, 86, { at: re, font: v.FONT.head });
    },
  },
  { // 34.90 "In 1949, the company starts making a new kind of toy. Plastic bricks that stack together, inspired by a British toy."
    start: 34.7, title: 'Plastic Bricks · 1949', source: 'LEGO Group history; Kiddicraft (UK)',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1949');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1942, 1949, tween(u, yr - 0.1, yr + 0.5), { size: 220, comma: false });
      } },
      { at: 'new', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, st = S.at('stack');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 1000, { w: 520, h: 760, ox: 260, oy: 640, border: 12 }, c => stack(c, k, 6, tween(u, 0.2, st + 0.8), 220));
        v.headline(ctx, '*Plastic* bricks', W / 2, 170, 86, { at: S.at('Plastic') - 0.1, font: v.FONT.head });
      } },
      { at: 'inspired', trans: 'whipup', draw(ctx, u, S) {
        const { k, v } = S, br = S.at('British');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: br - 0.3, label: 'KIDDICRAFT, UK (1947)', draw: (c, w, h) => { c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.7); stack(c, k, 3, 1, 150); } },
          { at: 0.1, label: 'LEGO, DENMARK (1949)', draw: (c, w, h) => { c.fillStyle = '#efe0c8'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.7); stack(c, k, 3, 1, 150); } },
        ], { gap: 22 });
      } },
    ],
  },
  { // 43.90 "In 1958, they patent the brick we know today, with tubes inside that make it click and hold."
    start: 43.65, title: 'The Patent · 1958', source: 'Danish patent, 28 January 1958',
    shots: [
      { trans: 'slide', draw(ctx, u, S) {
        const { k, W, v } = S, pa = S.at('patent');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 520, 780, 700, { kind: 'pamphlet', masthead: 'Patent', date: '28 JANUARY 1958', headline: 'Toy Building\nBrick', headSize: 62, textSize: 30, lines: ['Godtfred Kirk Christiansen', 'stud-and-tube coupling'], hiLine: 1, hiK: tween(u, pa, pa + 0.6), rot: -0.02, at: 0, enter: 'drop' });
        v.counter(ctx, 800, 1010, 1949, 1958, tween(u, 0.1, 0.7), { size: 90, comma: false });
      } },
      { at: 'tubes', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, cl = S.at('click');
        const bricks = c => { v.board(c, 'cream'); v.cutout(c, W / 2, 600, { w: 760, h: 460, border: 12 }, cc => { k.brick(cc, 0, -60, 640, COLORS[0], 4, true); }); };
        bricks(ctx);
        v.lens(ctx, 620, 680, 170, 2.0, bricks, { k: tween(u, 0.1, 0.4), sx: W / 2, sy: 640, angle: 0.8 });
        v.headline(ctx, '*CLICK*', W / 2, 990, 110, { at: cl - 0.1, font: v.FONT.block });
        if (u > cl) S.fx.rings(ctx, u, cl, W / 2, 600, { color: v.VP.hi });
      } },
    ],
  },
  { // 50.84 "A carpenter's side project."
    start: 50.5, title: "A Carpenter's Side Project", trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, si = S.at('side');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 520, 760, 720, { rot: 0.02, caption: 'Billund, 1930s', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { workshop(c, k, w, h, S.t); k.figure(c, w * 0.4, h * 0.98, { ...OLE, s: 1.9, armF: [1.4, 0.6], mood: 'happy' }); c.save(); c.translate(w * 0.72, h * 0.52); k.woodenDuck(c, 0, 0, 0.9, S.t); c.restore(); });
      v.headline(ctx, 'A *side project*', W / 2, 1010, 74, { at: si - 0.3, font: v.FONT.head });
    },
  },
  { // 52.60 "Now found in homes around the world."
    start: 52.6, title: 'Around the World', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, wo = S.at('world');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [10, 20], span: 300, detail: '110m', t: S.t, cities: [{ at: BILLUND, name: 'Billund', k: tween(u, 0, 0.3) }] });
      [[-74, 40.7], [139.7, 35.7], [-46.6, -23.5], [77.2, 28.6], [151.2, -33.9], [-0.1, 51.5], [28.0, -26.2], [-99.1, 19.4], [121.5, 31.2], [37.6, 55.75]].forEach((p, i) => { const q = tween(u, 0.3 + i * 0.12, 0.6 + i * 0.12, ease.outBack); if (q > 0) { const [x, y] = pr(p); ctx.save(); ctx.translate(x, y); ctx.scale(q, q); k.brick(ctx, 0, 0, 60, COLORS[i % 5], 2); ctx.restore(); } });
      v.cutout(ctx, W / 2, 150, { w: 820, h: 130, border: 0, jitter: 0.5 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-400, -60, 800, 120); });
      v.headline(ctx, 'Homes around the *world*', W / 2, 150, 66, { at: wo - 0.5, font: v.FONT.head });
    },
  },
  { // 56.48 outro
    start: 56.3, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1100, { w: 300, h: 300, ox: 150, oy: 250, at: 0.6, enter: 'up', border: 10 }, c => stack(c, k, 3, 1, 140));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'clack', gain: 0.45 }, { t: 0.15, type: 'clack', gain: 0.4 }, { t: 2.9, type: 'zoom', gain: 0.25 },
  { t: 5.6, type: 'counter', gain: 0.4 }, { t: 7.5, type: 'pin', gain: 0.4 },
  { t: 9.9, type: 'thud', gain: 0.5 }, { t: 12.5, type: 'pin', gain: 0.35 },
  { t: 15.0, type: 'knock', gain: 0.3 }, { t: 15.4, type: 'knock', gain: 0.3 }, { t: 15.8, type: 'knock', gain: 0.3 }, { t: 18.5, type: 'pop', gain: 0.3 }, { t: 19.1, type: 'pop', gain: 0.3 },
  { t: 20.6, type: 'counter', gain: 0.35 }, { t: 24.3, type: 'marker', gain: 0.35 }, { t: 25.3, type: 'clack', gain: 0.3 }, { t: 26.7, type: 'marker', gain: 0.45 },
  { t: 29.3, type: 'counter', gain: 0.35 }, { t: 31.2, type: 'fire', gain: 0.5 }, { t: 31.5, type: 'boom', gain: 0.4 },
  { t: 33.5, type: 'knock', gain: 0.4 }, { t: 33.75, type: 'knock', gain: 0.4 },
  { t: 35.0, type: 'counter', gain: 0.35 }, ...[38.4, 38.6, 38.8, 39.0, 39.2, 39.4].map(t => ({ t, type: 'clack', gain: 0.3 })), { t: 42.5, type: 'marker', gain: 0.35 },
  { t: 45.2, type: 'marker', gain: 0.4 }, { t: 47.5, type: 'zoom', gain: 0.3 }, { t: 48.9, type: 'clack', gain: 0.6 }, { t: 49.5, type: 'ding', gain: 0.35 },
  { t: 51.5, type: 'marker', gain: 0.35 }, ...[53.3, 53.5, 53.7, 53.9, 54.1].map(t => ({ t, type: 'clack', gain: 0.22 })),
  { t: 56.7, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 106, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 5.3, mood: 'sad' }, { from: 5.3, to: 14.1, mood: 'sad' }, { from: 14.1, to: 28.6, mood: 'groove' }, { from: 28.6, to: 34.7, mood: 'tense' },
    { from: 34.7, to: 50.5, mood: 'drive' }, { from: 50.5, to: 56.3, mood: 'triumph' }, { from: 56.3, to: 59.8, mood: 'end' },
  ],
};
