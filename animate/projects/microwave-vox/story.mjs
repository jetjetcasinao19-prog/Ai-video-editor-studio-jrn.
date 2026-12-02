// "How the Microwave Oven Started" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Percy Spencer and the onlookers
// stay Ottoman miniatures; the evidence is on the Vox desk: the map of
// Massachusetts, his school record, the radar lab, a magnetron under the lens,
// the melted bar, the egg test, the patent, the 6-foot, 750-pound first oven,
// and the $2 bonus.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Percy Spencer, a self-taught Raytheon engineer
// who left school early, was working near an active magnetron for radar sets in
// the mid-1940s (Waltham, Massachusetts) when a chocolate bar in his pocket
// melted; he then tested popcorn and an egg; Raytheon filed the patent in 1945
// (US 2,495,429, "Method of Treating Foodstuffs"); the first microwave oven,
// sold from 1947, stood almost 6 feet tall and weighed about 750 pounds; Spencer
// got the standard $2 patent bonus Raytheon paid its inventors (Smithsonian
// Magazine; Lemelson-MIT; Raytheon).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Microwave Oven Started',
  slug: 'microwave-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 55.9,
  voice: 'voice.mp3',
  seed: 53,
  captionChars: 18,
  hook: { text: 'Because of a *MELTED* candy bar', label: 'MICROWAVE OVEN' },
  brandKit: '',
  outro: { at: 54.0 },
};

const SPENCER = { robe: '#ece6d6', robeP: 'stripes', robePc: '#d8d0bc', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#7a6a5a' };
const ONLOOK = [
  { robe: '#2a2f45', robeP: 'dots', robePc: '#4c5270', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#3a2a1a' },
  { robe: '#3d6b4f', robeP: 'stripes', robePc: '#5a8a6a', inner: '#f7eed6', sash: '#c9a227', hat: 'shorthair', hair: '#6a4a2a' },
  { robe: '#7a4a2a', robeP: 'dots', robePc: '#9a6a4a', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#2a1c12' },
  { robe: '#5a2e4a', robeP: 'stripes', robePc: '#7a4e6a', inner: '#f7eed6', sash: '#c9a227', hat: 'shorthair', hair: '#4a3020' },
];
const SKINS = ['#e2b48a', '#a86c45', '#f1d1a8', '#c68a5e'];
const WALTHAM = [-71.24, 42.38];

// a lab wall: tiled lower half, cream upper, a bench
function lab(c, k, P, W, H) {
  c.fillStyle = '#e9e2cf'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#b9c2cc'; c.fillRect(0, H * 0.55, W, H * 0.45);
  for (let y = H * 0.55; y < H; y += 60) for (let x = (y / 60) % 2 ? 0 : -40; x < W; x += 80) { c.strokeStyle = '#9aa4b0'; c.lineWidth = 2; c.strokeRect(x, y, 80, 60); }
}

export const scenes = [
  { // 0.00 "The microwave oven was invented because of a melted candy bar." — the hook montage
    start: 0, title: 'A Melted Candy Bar',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the first microwave oven, glowing
        const { k, P, W, v } = S;
        v.board(ctx, 'slate');
        S.cam(lerp(1.08, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 620);
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ffd98a', alpha: 0.16 });
        k.bigOven(ctx, W / 2, 1300, 1.45, 1, S.t);
      } },
      { at: 'oven', trans: 'stack', draw(ctx, u, S) { // the oven on the desk
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 880, { w: 680, h: 460, at: 0, enter: 'slap', border: 12, rot: 0.03 }, c => k.smallOven(c, 0, 0, 3.2, 1, S.t));
      } },
      { at: 'invented', trans: 'flashcut', draw(ctx, u, S) { // archive film: the lab
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { lab(c, k, k.P, w, h); k.magnetron(c, w * 0.32, h * 0.5, 120, S.t, 1); k.figure(c, w * 0.7, h - 10, { ...SPENCER, s: 1.8, face: -1, armF: [1.2, 0.3] }); }, { tone: 'bw', label: 'RAYTHEON LAB · 1940s' });
      } },
      { at: 'because', trans: 'slam', draw(ctx, u, S) { // the magnetron under the lens
        const { k, P, W, v } = S;
        const base = c => { v.board(c, 'grid'); k.magnetron(c, W / 2, 860, 220, S.t, 1); };
        base(ctx);
        v.lens(ctx, 660, 780, 210, 1.9, base, { k: tween(u, 0.05, 0.3), sx: 560, sy: 830, angle: 0.8 });
      } },
      { at: 'melted', trans: 'stack', draw(ctx, u, S) { // the bar melts
        const { k, W, v } = S, ba = S.at('bar');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 860, { w: 760, h: 420, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => k.candyBar(c, 0, 0, 2.2, tween(u, 0.1, ba + 0.4), 0, S.t, ''));
        v.headline(ctx, 'A *melted* bar', W / 2, 560, 86, { at: 0.1 });
      } },
    ],
  },
  { // 4.94 "1940s, Massachusetts."
    start: 4.8, title: 'Massachusetts · 1940s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1940s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 760, 1900, 1940, tween(u, yr - 0.1, yr + 0.6), { size: 230, comma: false, suffix: 's' });
        v.underline(ctx, W / 2 - 280, 890, 560, tween(u, yr + 0.5, yr + 0.9));
      } },
      { at: 'Massachusetts', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.15, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-71.6, 42.2], span: 5, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: WALTHAM, name: 'Waltham, Mass.', k: tween(u, 0.2, 0.5), dy: -60 }] });
      } },
    ],
  },
  { // 8.02 "Percy Spencer, an engineer who never went past grammar school,"
    start: 7.9, title: 'Percy Spencer',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, en = S.at('engineer');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 880, 620, 740, { rot: 0.02, caption: 'Percy Spencer', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...SPENCER, s: 2.5, armF: [0.8, 0.3] }); });
        v.label(ctx, 'ENGINEER', W / 2, 470, W / 2, 540, tween(u, en, en + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'never', trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S, gr = S.at('grammar');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 780, 700, { kind: 'ledger', masthead: 'School Record', date: 'P. SPENCER', headline: 'Education', headSize: 60, textSize: 40, lines: ['Grammar school', 'High school', 'College'], hiLine: 0, hiK: tween(u, gr, gr + 0.5), rot: -0.02, at: 0, enter: 'slap' });
        v.cross(ctx, W / 2, 1050, 200, tween(u, gr + 0.5, gr + 0.9));
        v.label(ctx, 'SELF-TAUGHT', W / 2, 470, W / 2, 540, tween(u, gr + 0.3, gr + 0.7), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 11.96 "is working on radar at Raytheon."
    start: 11.8, title: 'Radar at Raytheon', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ra = S.at('radar'), ry = S.at('Raytheon');
      v.board(ctx, 'slate');
      k.radarDish(ctx, 330, 1220, 1.6, S.t);
      v.cutout(ctx, 760, 880, { w: 420, h: 420, at: ra - 0.2, enter: 'pop', border: 12 }, c => k.radarScope(c, 0, 0, 180, S.t, [[0.4, 0.3], [-0.5, 0.2], [0.1, -0.6]]));
      v.headline(ctx, 'RADAR', W / 2, 500, 110, { at: ra - 0.2, color: v.VP.cream });
      v.label(ctx, 'RAYTHEON, WARTIME RADAR', W / 2, 640, W / 2, 700, tween(u, ry, ry + 0.4), { mono: true, size: 28, color: v.VP.hi });
    },
  },
  { // 14.50 "He's standing next to a magnetron, the tube that powers radar."
    start: 14.4, title: 'The Magnetron',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, ma = S.at('magnetron');
        lab(ctx, k, P, W, H);
        k.magnetron(ctx, 330, 860, 170, S.t, 1);
        v.cutout(ctx, 780, 1260, { w: 360, h: 760, ox: 180, oy: 740, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...SPENCER, s: 2.0, face: -1, armF: [0.5, 0.3] }));
        v.label(ctx, 'MAGNETRON', 330, 500, 330, 680, tween(u, ma, ma + 0.4), { mono: true, size: 34, color: v.VP.red });
      } },
      { at: 'tube', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, po = S.at('powers');
        const base = c => { v.board(c, 'grid'); k.magnetron(c, W / 2, 860, 240, S.t, 1); };
        base(ctx);
        v.lens(ctx, 420, 760, 220, 1.8, base, { k: tween(u, 0.05, 0.3), sx: 500, sy: 840, angle: 2.3 });
        v.label(ctx, 'IT MAKES MICROWAVES', W / 2, 1130, W / 2, 1060, tween(u, po, po + 0.4), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 18.76 "Then he notices the candy bar in his pocket has melted."
    start: 18.6, title: 'A Melted Pocket',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, no = S.at('notices');
        lab(ctx, k, P, W, H);
        k.magnetron(ctx, 220, 760, 130, S.t, 1);
        k.waveRays(ctx, 330, 760, 640, 900, tween(u, 0, 1.0), S.t, 3);
        v.cutout(ctx, 760, 1270, { w: 380, h: 780, ox: 190, oy: 760, at: 0, border: 10 }, c => k.figure(c, 0, 0, { ...SPENCER, s: 2.05, face: -1, armF: [1.6, 0.4], look: 0.5 }));
        v.circle(ctx, 740, 950, 90, tween(u, no + 0.2, no + 0.6));
      } },
      { at: 'candy', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, me = S.at('melted');
        const base = c => { c.fillStyle = '#ece6d6'; c.fillRect(0, 0, W, 1920); for (let x = 0; x < W; x += 36) { c.fillStyle = '#d8d0bc'; c.fillRect(x, 0, 14, 1920); } v.cutout(c, W / 2, 900, { w: 640, h: 360, border: 12, rot: -0.04 }, cc => k.candyBar(cc, 0, 0, 1.9, tween(u, me - 1.0, me + 0.4), 0, S.t, '')); };
        base(ctx);
        v.lens(ctx, 640, 820, 230, 1.7, base, { k: tween(u, 0.1, 0.35), sx: 560, sy: 880, angle: 0.8 });
        v.label(ctx, 'IN HIS POCKET', W / 2, 470, W / 2, 530, tween(u, 0.4, 0.8), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 23.22 "Most people would shrug. He gets curious."
    start: 23.1, title: 'He Gets Curious',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, sh = S.at('shrug');
        v.board(ctx, 'cream');
        ONLOOK.forEach((o, i) => v.cutout(ctx, 160 + i * 250, 1240, { w: 230, h: 560, ox: 115, oy: 540, at: i * 0.1, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...o, s: 1.45, skin: SKINS[i], armF: u > sh ? [2.6, 2.6] : [0.4, 0.4], mood: 'calm' })));
        v.headline(ctx, 'Most people *shrug*', W / 2, 520, 84, { at: sh - 0.3 });
      } },
      { at: 'He', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, cu = S.at('curious');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 1280, { w: 460, h: 800, ox: 230, oy: 780, border: 12 }, c => k.figure(c, 0, 0, { ...SPENCER, s: 2.15, armF: [2.0, 0.3], look: 0.4 }));
        ctx.save(); ctx.font = '400 160px ArchivoBlack'; ctx.textAlign = 'center'; ctx.fillStyle = v.VP.red; ctx.globalAlpha *= tween(u, cu, cu + 0.3); ctx.fillText('?', 820, 760 + Math.sin(S.t * 4) * 10); ctx.restore();
        v.headline(ctx, 'He gets *curious*', W / 2, 520, 90, { at: cu - 0.3 });
      } },
    ],
  },
  { // 26.86 "He aims the tube at an egg. It explodes."
    start: 26.7, title: 'The Egg Test',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, ai = S.at('aims'), eg = S.at('egg');
        lab(ctx, k, P, W, H);
        k.magnetron(ctx, 220, 860, 140, S.t, 1);
        k.waveRays(ctx, 340, 860, 720, 940, tween(u, ai, ai + 1.0), S.t, 3);
        k.egg(ctx, 790, 1080, 1.8, tween(u, eg, eg + 0.6), 0);
        v.label(ctx, 'AN EGG', 790, 560, 790, 760, tween(u, eg, eg + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'It', trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, ex = S.at('explodes');
        lab(ctx, k, P, W, H);
        S.fx.speedLines(ctx, u, 0, 1.0, { dir: 0, color: '#ffd98a' });
        k.egg(ctx, W / 2, 1020, 2.4, 1, tween(u, ex, ex + 0.5, ease.outCubic));
        k.stamp(ctx, 'POP!', W / 2, 560, 120, tween(u, ex, ex + 0.25), -0.12, v.VP.red);
      } },
    ],
  },
  { // 30.64 "He realizes these waves can cook food."
    start: 30.5, title: 'Waves That Cook', trans: 'stack',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, wa = S.at('waves'), co = S.at('cook');
      v.board(ctx, 'grid');
      k.magnetron(ctx, 220, 900, 130, S.t, 1);
      k.waveRays(ctx, 320, 900, 680, 900, tween(u, wa - 0.2, wa + 0.6), S.t, 3);
      v.cutout(ctx, 820, 900, { w: 300, h: 300, at: co - 0.3, enter: 'pop', border: 10 }, c => { k.bowl(c, 0, 40, 1.4, S.t, P.white, true); });
      v.label(ctx, 'MICROWAVES', 500, 1130, 500, 960, tween(u, wa, wa + 0.4), { mono: true, size: 32, color: v.VP.red });
      v.headline(ctx, 'Waves can *cook* food', W / 2, 520, 84, { at: co - 0.3 });
    },
  },
  { // 34.08 "Raytheon patents it and the first microwave oven goes on sale."
    start: 33.9, title: 'Patented, Then Sold', source: 'US Patent 2,495,429 (filed 1945)',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, pa = S.at('patents');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 860, 800, 720, { kind: 'ledger', masthead: 'United States Patent Office', date: 'FILED 1945', headline: 'Method of\nTreating\nFoodstuffs', headSize: 62, textSize: 30, lines: ['Inventor: Percy L. Spencer', 'Assignee: Raytheon'], hiLine: 1, hiK: tween(u, pa, pa + 0.6), rot: -0.02, at: 0, enter: 'slap' });
        k.stamp(ctx, 'PATENT', 780, 1060, 80, tween(u, pa + 0.2, pa + 0.5), -0.15, v.VP.red);
      } },
      { at: 'first', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, sa = S.at('sale');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1260, { w: 420, h: 900, ox: 210, oy: 870, at: 0, enter: 'up', border: 12 }, c => k.bigOven(c, 0, 0, 1.45, tween(u, 0.3, 0.8), S.t));
        v.label(ctx, 'ON SALE · 1947', 860, 520, 720, 640, tween(u, sa - 0.2, sa + 0.2), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 38.08 "Almost six feet tall, about 750 pounds."
    start: 37.9, title: 'Six Feet, 750 Pounds',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, si = S.at('six');
        v.board(ctx, 'grid');
        k.bigOven(ctx, 600, 1260, 1.45, 0.6, S.t);
        k.measureRod(ctx, 300, 1260 - 560 * 1.45, 1260, tween(u, si - 0.2, si + 0.7));
        v.counter(ctx, 300, 520, 0, 6, tween(u, si, si + 0.6), { size: 90, suffix: ' ft', label: 'almost', comma: false });
      } },
      { at: 'about', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, po = S.at('750');
        v.board(ctx, 'cream');
        k.balance(ctx, W / 2, 1260, 2.2, -0.3 * tween(u, po - 0.2, po + 0.8, ease.outBack));
        v.cutout(ctx, W / 2 - 200, 900 + 60 * tween(u, po - 0.2, po + 0.8), { w: 220, h: 300, ox: 110, oy: 290, at: 0, enter: 'drop', border: 8 }, c => k.bigOven(c, 0, 0, 0.5, 0.6, S.t));
        v.counter(ctx, W / 2, 520, 0, 750, tween(u, po - 0.1, po + 0.6), { size: 130, suffix: ' lb', label: 'about', comma: false });
      } },
    ],
  },
  { // 42.10 "His reward for the patent? The same $2 bonus Raytheon gave every inventor on staff."
    start: 41.9, title: 'The Reward',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, re = S.at('reward');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 960, { w: 620, h: 520, at: 0, enter: 'slap', border: 12 }, c => k.chest(c, 0, 160, 1.5, tween(u, re, re + 0.8), 0));
        v.headline(ctx, 'His *reward*?', W / 2, 520, 96, { at: re - 0.2 });
      } },
      { at: 'The', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, tw = S.at(/^\$2$/);
        v.board(ctx, 'grid');
        k.coin(ctx, W / 2, 900, 220 * tween(u, tw - 0.2, tw + 0.2, ease.outBack), S.t * 2, '$2');
        v.counter(ctx, W / 2, 520, 0, 2, tween(u, tw - 0.1, tw + 0.3), { size: 150, prefix: '$', comma: false });
        v.label(ctx, 'STANDARD PATENT BONUS', W / 2, 1130, W / 2, 1060, tween(u, tw + 0.4, tw + 0.8), { mono: true, size: 28, color: v.VP.red });
      } },
      { at: 'every', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, inv = S.at('inventor');
        v.board(ctx, 'cream');
        ONLOOK.forEach((o, i) => { v.cutout(ctx, 160 + i * 250, 1240, { w: 230, h: 560, ox: 115, oy: 540, at: inv - 0.4 + i * 0.12, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...o, s: 1.45, skin: SKINS[i], armF: [1.8, 0.2] })); if (u > inv - 0.2 + i * 0.12) k.coin(ctx, 160 + i * 250, 700, 50, S.t * 2 + i, '$2'); });
        v.headline(ctx, 'Every inventor', W / 2, 500, 84, { at: 0.05 });
      } },
    ],
  },
  { // 48.20 "A melted snack, now in kitchens everywhere."
    start: 48.0, title: 'In Kitchens Everywhere',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 860, { w: 760, h: 420, at: 0, enter: 'slap', border: 12, rot: 0.03 }, c => k.candyBar(c, 0, 0, 2.2, 1, 0, S.t, ''));
        v.headline(ctx, 'A melted *snack*', W / 2, 520, 86, { at: 0.1 });
      } },
      { at: 'now', trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S;
        v.board(ctx, 'cork');
        v.split(ctx, [0, 1, 2, 3].map(i => ({ at: 0.08 + i * 0.18, draw: (c, w, h) => { c.fillStyle = ['#ecd57a', '#a8c6c0', '#e8b4a0', '#c9bede'][i]; c.fillRect(0, 0, w, h); c.fillStyle = '#b98a55'; c.fillRect(0, h * 0.72, w, h * 0.28); k.smallOven(c, w / 2, h * 0.5, 1.2 + (i % 2) * 0.1, 1, S.t + i); } })), { cols: true, gap: 16, area: [0, 640, 1080, 560] });
        v.headline(ctx, 'In kitchens *everywhere*', 540, 520, 76, { at: 0.5, maxW: 880 });
      } },
    ],
  },
  { // 51.96 outro
    start: 51.8, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 300, h: 200, at: 0.6, enter: 'pop', border: 10 }, c => k.smallOven(c, 0, 0, 1.3, 1, S.t));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'buzz', gain: 0.3 }, { t: 1.4, type: 'shutter', gain: 0.35 }, { t: 1.9, type: 'slam', gain: 0.35 }, { t: 3.0, type: 'sizzle', gain: 0.35 },
  { t: 5.0, type: 'counter', gain: 0.35 }, { t: 6.4, type: 'pin', gain: 0.35 },
  { t: 8.2, type: 'shutter', gain: 0.3 }, { t: 10.0, type: 'marker', gain: 0.4 }, { t: 11.6, type: 'pen', gain: 0.35 },
  { t: 12.0, type: 'scan', gain: 0.35 }, { t: 13.0, type: 'blink', gain: 0.3 },
  { t: 15.6, type: 'buzz', gain: 0.3 }, { t: 17.2, type: 'zoom', gain: 0.3 },
  { t: 19.2, type: 'marker', gain: 0.35 }, { t: 21.4, type: 'sizzle', gain: 0.4 },
  { t: 24.0, type: 'flop', gain: 0.35 }, { t: 25.6, type: 'ding', gain: 0.4 },
  { t: 27.0, type: 'buzz', gain: 0.3 }, { t: 28.3, type: 'pin', gain: 0.3 }, { t: 29.2, type: 'splat', gain: 0.55 }, { t: 29.25, type: 'boom', gain: 0.3 },
  { t: 31.7, type: 'buzz', gain: 0.25 }, { t: 32.6, type: 'pop', gain: 0.4 },
  { t: 34.4, type: 'marker', gain: 0.4 }, { t: 34.8, type: 'stamp', gain: 0.55 }, { t: 35.6, type: 'thud', gain: 0.4 }, { t: 37.2, type: 'ding', gain: 0.4 },
  { t: 38.4, type: 'tick', gain: 0.35 }, { t: 40.0, type: 'counter', gain: 0.35 }, { t: 40.9, type: 'thud', gain: 0.35 },
  { t: 42.4, type: 'door', gain: 0.35 }, { t: 44.3, type: 'coins', gain: 0.35 }, { t: 46.6, type: 'coins', gain: 0.3 },
  { t: 48.3, type: 'sizzle', gain: 0.3 }, { t: 49.8, type: 'pop', gain: 0.35 }, { t: 50.6, type: 'ding', gain: 0.4 },
  { t: 52.0, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 108, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 4.8, mood: 'intro' }, { from: 4.8, to: 18.6, mood: 'groove' }, { from: 18.6, to: 30.5, mood: 'tense' },
    { from: 30.5, to: 41.9, mood: 'triumph' }, { from: 41.9, to: 48.0, mood: 'sad' }, { from: 48.0, to: 51.8, mood: 'triumph' }, { from: 51.8, to: 55.9, mood: 'end' },
  ],
};
