// "The Slinky Was Built for a Warship" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 11 (round 4, Dec 2026).
// The hook: the Slinky was meant to fix a warship (Richard James on a Navy dock, a grey cruiser behind him); 1943, he builds
// springs to keep ship gauges steady at sea; he knocks one off a shelf; it doesn't fall, it walks, step by step, to the floor;
// he races home to Betty, who finds the name in a dictionary; the crazy part: 1945, a Philadelphia store before Christmas,
// nobody notices; he sets up a ramp, lets it walk, 400 sold in 90 minutes; today Slinkys walk down stairs all over America;
// loop back to the warship. No logo or packaging design is drawn: the toy is a plain steel coil.
// No main character or host (owner's rule, Dec 2026): every set is built with the story's own people.
//
// Facts (two sources each): Richard James, a naval engineer in Philadelphia, was working in 1943 on tension springs to
// steady sensitive ship instruments at sea when one fell from a shelf and "walked"; his wife Betty picked the name "Slinky"
// from a dictionary; in November 1945 they demonstrated it at Gimbels in Philadelphia and sold 400 in 90 minutes.
// Sources: Wikipedia "Slinky" and "Richard T. James"; PBS American Experience "The Slinky"; Time "Slinky at 70".
// Voice: the original Michael+Puck narrator (voice_energetic.py 1.22, am_michael:.5,am_puck:.5), tighten.py --speed 1.1.
// Blender props (animate/blender/props.py): slinky, slinky_arch, staircase, plus the existing warship.
import { LIB } from '../../origin3d/library.js';
import { card, versus, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'The Slinky Was Built for a Warship', slug: 'slinky-o3d', voice: 'voice.mp3', duration: 32.45,
  pace: 1.3, pulse: .03, punch: .12, camSpeed: 1.9, energy: 1.2,
  hot: /slinky|warship|1943|navy|springs|knocked|walked|step|floor|betty|name|crazy|1945|christmas|nobody|ramp|boom|hundred|minutes|stairs/i,
  hook: 'BUILT FOR A WARSHIP', hookB: 'THE TOY THAT WALKED BY ACCIDENT',
  rehook: [17.38, 'THE CRAZY PART'],
  pops: [[2.0, '1943', 1.0], [18.84, '1945', 1.0], [26.0, '400 SOLD', 1.3]],
  freeze: [[3.08, 'RICHARD JAMES', 'Navy engineer, Philadelphia', 1.0]],
  fx: [[7.46, 'shake', .4], [10.24, 'sticker:shock', 1.1], [16.79, 'sparkle', .6], [23.06, 'sticker:what', 1.0], [25.5, 'boom:BOOM!', .9], [26.56, 'money', 1.0]],
  waitFor: [17.38, 23.4, 'NOBODY NOTICED'],
  sources: [[2.0, 'PBS American Experience'], [14.7, 'Wikipedia · Time'], [18.8, 'PBS · Time (Slinky at 70)']],
  series: 'BRAND ORIGINS', part: 11,
  question: 'Did YOU ever walk a Slinky down the stairs?',
  description: 'In 1943, Navy engineer Richard James was building springs to steady ship gauges at sea. One fell off a shelf and walked. His wife Betty named it Slinky, and in 1945 they sold 400 in 90 minutes in Philadelphia.',
  thumbText: 'BUILT FOR A WARSHIP', thumbAt: 1.4,
  palette: ['#1d2633', '#8e2a30', '#e2b64a', '#f4ead0', '#5a7080', '#c8ccd2'], paletteStrength: .14,
};

// ---- the people (no host): Richard, Betty, shoppers, kids today ----
const RICH = { jacket: '#22314a', inner: '#e8e4d8', tie: '#8e2a30', hair: '#3a2a20', skin: '#f0c8a0', face: 'long' };
const BETTY = { jacket: '#b04a5a', inner: '#f4ead0', hair: '#6a3a22', skin: '#f2cfa8', earrings: true };
const SHOP = i => ({ jacket: ['#5a3a2a', '#2f4a5a', '#6a2a3a', '#3a5a3a', '#4a3a5a'][i % 5], inner: '#f0e8d8', hair: ['#3a2a20', '#c8a060', '#6a4a2a', '#2a2020', '#8a5a3a'][i % 5], skin: ['#f0c8a0', '#e8c098', '#c89070', '#f2d0b0', '#a87050'][i % 5] });
const KID = i => ({ jacket: ['#e2a63a', '#3a7ac0'][i], inner: '#ffffff', hair: ['#6a4a2a', '#2a2020'][i], skin: ['#f0c8a0', '#b07850'][i] });

// ---- the coil, drawn (the 2D cards and what a hand holds) ----
const STEEL = '#c8ccd2', STEEL_D = '#5a6068';
function ring(g, x, y, rx, ry, a) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.3); g.lineWidth = 7; g.strokeStyle = STEEL_D; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = STEEL; g.stroke(); g.restore(); }
// a coil standing on end
const coilUp = (g, w) => { const s = w * .0026; g.scale(s, s); for (let i = 0; i < 26; i++) ring(g, 0, 90 - i * 7, 120, 30, 0); };
// a coil walking down three steps, step after step
const coilWalk = (g, w, h, u) => {
  const s = w * .0024; g.scale(s, s);
  for (let i = 0; i < 4; i++) { g.beginPath(); g.rect(-260 + i * 120, -120 + i * 80, 520 - i * 120, 80); g.fillStyle = ['#a8784a', '#9a6a40', '#8c5e38', '#7e5230'][i]; g.strokeStyle = INK; g.lineWidth = 8; g.fill(); g.stroke(); }
  const k = u * 1.25, j = Math.floor(k) % 3, p = k - Math.floor(k), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
  const A = [-200 + j * 120, -120 + j * 80], B = [-80 + j * 120, -40 + j * 80], N = 22, top = 150 * Math.sin(Math.PI * e) + 40;
  for (let n = 0; n < N; n++) {
    // rings bunch at the step it leaves and gather at the step it lands on as it flips over
    const q = n / (N - 1), sq = q < 1 - e ? q * .35 / Math.max(.05, 1 - e) * (1 - e) : 1 - (1 - q) * .35 / Math.max(.05, e) * e;
    const x = A[0] + (B[0] - A[0]) * sq, y = A[1] + (B[1] - A[1]) * sq - top * Math.sin(Math.PI * sq), dx = (B[0] - A[0]), dy = (B[1] - A[1]) - top * Math.PI * Math.cos(Math.PI * sq);
    ring(g, x, y - 10, 46, 14, Math.atan2(dy, dx) + Math.PI / 2);
  }
};
const coilHold = (c) => { c.save(); c.scale(.45, .45); for (let i = 0; i < 12; i++) ring(c, 0, 40 - i * 8, 60, 15, 0); c.restore(); };

const navyCard = card({ bg: '#d8dfe6', title: 'U.S. NAVY, 1943', sub: 'SPRINGS TO STEADY SHIP GAUGES', draw: coilUp });
const walkCard = card({ bg: '#e9dfc8', title: 'IT WALKED!', sub: 'STEP, STEP, STEP', draw: coilWalk, lines: false });
const nameCard = card({ bg: '#1d2633', title: '“SLINKY”', sub: 'BETTY FOUND IT IN A DICTIONARY', color: '#f4ead0', subColor: GOLD, draw: coilUp, lines: false });
const flopCard = card({ bg: '#e9dfc8', title: 'PHILADELPHIA, 1945', sub: 'NOBODY NOTICED', draw: coilUp, stamp: 'IGNORED', stampColor: RED });
const salesCard = versus({ title: 'ONE RAMP LATER', a: ['BEFORE', '0 SOLD', '#8e2a30'], b: ['90 MINUTES', '400 SOLD', '#2a7a3a'] });
const stairsCard = card({ bg: '#e8eef2', title: 'ALL OVER AMERICA', sub: 'DOWN EVERY STAIRCASE', draw: coilWalk, lines: false });

export const sets = {
  // 1943: a Navy dock with a grey cruiser, Richard holding a test spring
  dock: (W, S) => LIB.harbour(W, { props: [['model', [3, 0, -16], { name: 'warship', scale: .55, rot: .35 }], ['crate', [-3.4, 0, -1.8]], ['crate', [-3.4, .7, -1.8]], ['barrel', [3.6, 0, -1.6]], ['frame', [-2.4, 0, -3.2], { w: 1.2, h: .9, draw: navyCard }]],
    people: [{ who: RICH, pos: [0, 0, -1.4], h: 2.4, act: t => t < 1.8 || t > 30.9 ? { expr: 'proud', arm: 'present', hold: coilHold } : { expr: 'determined', arm: 'point', react: [[1.35, 'nod']] } },
      { who: SHOP(3), pos: [-5, 0, -4.4], h: 2.2, act: t => ({ x: -5 + ((t * .8) % 10), z: -4.4, walk: .9, expr: 'smile', arm: 'hang' }) }] }),
  // the workshop: springs on the bench, a shelf, the coil that falls and walks
  shop: (W, S) => LIB.office1930(W, { props: [['model', [1.2, 1.02, -2.6], { name: 'slinky', scale: 1.6 }], ['model', [-1.2, 0, -1.2], { name: 'slinky_arch', scale: 1.8, rot: .3 }], ['frame', [0, 2.7, -4.3], { w: 1.2, h: .9, draw: navyCard }]],
    people: [{ who: RICH, pos: [-.2, 0, -1.6], h: 2.4, talk: false, act: t => t < 7.4 ? { expr: 'think', arm: 'chin' } : t < 8.4 ? { expr: 'surprised', arm: 'cover', react: [[7.46, 'flinch']] }
      : t < 10.2 ? { expr: 'shock', arm: 'point', react: [[9.9, 'doubletake']] } : { expr: 'starstruck', arm: 'cheer', react: [[10.24, 'jump'], [12.22, 'hop']], pop: t < 11 ? '!' : null } }] }),
  // home: Richard races in, Betty flips through a dictionary and finds the name
  home: (W, S) => LIB.homeNight(W, { props: [['books', [2.6, 1.0, -3.2]], ['frame', [0, 2.6, -4.3], { w: 1.1, h: .8, draw: nameCard }]],
    people: [{ who: RICH, pos: [-1.0, 0, -1.6], h: 2.4, act: t => t < 13.6 ? { x: -4 + Math.min(1, (t - 12.6) / 1) * 3, z: -1.6, walk: 2.4, expr: 'grin', arm: 'run' } : { expr: t < 16.7 ? 'grin' : 'starstruck', arm: t < 16.7 ? 'present' : 'cheer', hold: t < 16.7 ? coilHold : undefined, react: [[16.8, 'jump']] } },
      { who: BETTY, pos: [1.1, 0, -1.6], h: 2.3, act: t => ({ expr: t < 14.6 ? 'surprised' : t < 16.7 ? 'think' : 'laugh', arm: t > 14.6 && t < 16.7 ? 'hold' : t > 16.7 ? 'cheer' : 'hang', hold: t > 14.6 && t < 16.7 ? 'book' : undefined,
        bubble: t > 16.75 && t < 17.4 ? { text: 'SLINKY!', kind: 'shout' } : null, react: [[16.8, 'hop']] }) }] }),
  // 1945, a Philadelphia store before Christmas: shoppers walk past, then the ramp, then a crowd
  store: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2f4a3a', floor: 'planks', floorOpts: { color: '#7a5236' }, window: 'snownight', grade: ['#ff9050', .14],
    props: [['counter', [0, 0, -2.8], { w: 4 }], ['xmastree', [-4.2, 0, -3.4]], ['shelf', [4.4, 0, -3.8]], ['sign', [2.6, 0, -3.6], { text: 'TOYS' }], ['model', [-.6, 1.05, -2.8], { name: 'slinky', scale: 1.4 }], ['model', [.7, 1.05, -2.8], { name: 'slinky', scale: 1.4 }], ['frame', [0, 2.8, -4.3], { w: 1.2, h: .9, draw: flopCard }]],
    people: [{ who: RICH, pos: [0, 0, -3.5], h: 2.3, act: t => t < 23.8 ? { expr: t < 22.8 ? 'smile' : 'sad', arm: t < 22.8 ? 'present' : 'hang' } : { expr: t < 25.4 ? 'determined' : 'starstruck', arm: t < 25.4 ? 'point' : 'cheer', react: [[25.5, 'jump']] } },
      ...[0, 1, 2, 3].map(i => ({ who: SHOP(i), pos: [-5 + i * 3, 0, -1.2 - (i % 2) * .5], h: 2.2,
        act: t => t < 24.6 ? { x: ((-6 + i * 3.3 + (t - 18.6) * 1.3) % 12) - 6, z: -1.2 - (i % 2) * .5, walk: 1.4, expr: 'deadpan', arm: 'hang' }
          : { x: -2.4 + i * 1.6, z: -1.3 - (i % 2) * .4, expr: 'starstruck', arm: i % 2 ? 'cheer' : 'point', react: [[25.5 + i * .08, 'jump']], pop: t < 26.2 ? '!' : null } }))] }),
  // today: a family staircase with a Slinky walking down it, two kids cheering
  stairs: (W, S) => W.room({ wallTex: 'plaster', wall: '#e8e2d4', floor: 'planks', floorOpts: { color: '#9a6a44' }, window: 'day', grade: ['#ffd0a0', .1],
    props: [['model', [.4, 0, -3.6], { name: 'staircase', scale: 1.5 }], ['model', [.4, 1.5, -2.2], { name: 'slinky_arch', scale: 2.2, rot: -1.57 }], ['plant', [-3.6, 0, -3.2]], ['rug', [0, .01, -1.2]]],
    people: [0, 1].map(i => ({ who: KID(i), pos: [-1.8 + i * 3.6, 0, -1.2], h: 1.8, act: t => ({ expr: t < 29.4 ? 'surprised' : 'laugh', arm: t < 29.4 ? 'point' : 'cheer', react: [[29.16 + i * .1, 'hop']] }) })) }),
};

const H = 1.5, R0 = [0, H, -1.4];
export const shots = S => [
  // The Slinky was supposed to fix a warship!
  { set: 'dock', at: 0, ...S.cam.crash({ target: R0, dir: [.14, .05, 1], d0: 6.5, d1: 2.8, fov: 40 }), cover: false },
  { set: 'dock', at: 1.2, ...S.cam.drone({ points: [[-7, 3.2, 4], [-3, 2.4, 1.6], [1.5, 2.2, 1.2]], look: [3, 2.4, -16] }), cover: false },
  // In 1943, Navy engineer Richard James was building springs to keep ship gauges steady at sea.
  { set: 'dock', at: 2.6, ...S.cam.low({ target: R0, yaw: 25, d: 3.2 }), cover: false },
  { at: 4.0, graphic: navyCard },
  { set: 'shop', at: 5.3, tr: ['whip', .28], ...S.cam.push({ target: [-.2, H, -1.6], d0: 5.5, d1: 3.4 }), cover: false },
  // Then he knocked one off a shelf.
  { set: 'shop', at: 7.15, ...S.cam.crash({ target: [-.2, H, -1.6], dir: [-.2, .05, 1], d0: 4.6, d1: 2.2 }), shake: [7.46, .4, .05], cover: false },
  // And you won't believe it. It didn't fall. It walked!
  { set: 'shop', at: 8.45, ...S.cam.orbit({ target: [-1.2, .5, -1.2], r: 2.6, h: .6, from: 35, to: -15 }), cover: false },
  { at: 10.2, graphic: walkCard },
  // Step, step, step, all the way down to the floor.
  { set: 'shop', at: 11.5, ...S.cam.side({ target: [-.2, H, -1.6], yaw: -30, d: 3.2 }), cover: false },
  // Richard raced home and showed his wife, Betty.
  { set: 'home', at: 12.55, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 6, d1: 4.2 }), cover: false },
  // She flipped through a dictionary and found the perfect name. Slinky!
  { set: 'home', at: 14.6, ...S.cam.low({ target: [1.1, 1.4, -1.6], yaw: -20, d: 3 }), cover: false },
  { set: 'home', at: 16.0, ...S.cam.crash({ target: [1.1, 1.4, -1.6], dir: [-.15, .05, 1], d0: 4.4, d1: 2.1 }), cover: false },
  { at: 16.75, graphic: nameCard },
  // But here's the crazy part. In 1945, they took it to a Philadelphia store, right before Christmas,
  { set: 'store', at: 17.35, tr: ['page', .4], ...S.cam.drone({ points: [[-6, 4.6, 7], [-2, 3.2, 3.6], [0, 2.4, 1.8]], look: [0, 1.4, -2.8] }), cover: false },
  { set: 'store', at: 19.6, ...S.cam.side({ target: [0, H, -2.4], yaw: 30, d: 3.6 }), cover: false },
  { set: 'store', at: 21.1, ...S.cam.high({ target: [0, 1.0, -2], yaw: 0, d: 4.2 }), cover: false },
  // and nobody noticed.
  { at: 22.8, graphic: flopCard },
  // So Richard set up a ramp and let it walk. Boom!
  { set: 'store', at: 23.75, ...S.cam.push({ target: [0, H, -3.4], d0: 5, d1: 3.2 }), cover: false },
  { set: 'store', at: 25.45, ...S.cam.crash({ target: [0, H, -2.2], dir: [.18, .06, 1], d0: 5.5, d1: 2.8 }), shake: [25.5, .4, .06], cover: false },
  // Four hundred sold in ninety minutes.
  { at: 26.3, graphic: salesCard },
  // Today, you'll find Slinkys walking down stairs all over America.
  { set: 'stairs', at: 27.75, tr: ['whip', .28], ...S.cam.drone({ points: [[-4.5, 2.6, 4], [-1.5, 2.2, 2], [.6, 2.0, .8]], look: [.4, 1.4, -2.6] }), cover: false },
  { set: 'stairs', at: 29.1, ...S.cam.low({ target: [.4, 1.2, -2.4], yaw: 15, d: 3 }), cover: false },
  { at: 30.0, graphic: stairsCard },
  // And it all started because → back to Richard and the warship, like the first shot
  { set: 'dock', at: 30.9, tr: ['dissolve', .3], ...S.cam.push({ target: R0, dir: [.14, .05, 1], d0: 6, d1: 4.4 }), speed: 1, cover: false },
];
export const tags = [[2.6, 5.2, 'RICHARD JAMES', 'U.S. Navy engineer'], [14.6, 16.6, 'BETTY JAMES', 'named the Slinky']];
export const sfx = S => [
  [.2, 'whoosh', .5], [1.3, 'impact', .4], [2.0, 'paper', .4], [4.1, 'ding', .4], [7.46, 'squeak', .6], [8.1, 'thud', .4], [9.9, 'gasp', .5], [10.47, 'slidedown', .5],
  [12.22, 'bonk', .45], [12.6, 'whoosh', .4], [15.0, 'paper', .5], [16.79, 'tada', .5], [17.4, 'riser', .5], [21.2, 'bells', .35], [23.1, 'scratch', .5],
  [24.4, 'tick', .5], [25.5, 'impact', .6], [26.56, 'cash', .55], [27.8, 'whoosh', .4], [29.2, 'boing', .45], [30.95, 'swell', .5],
];
export const music = { era: 'pluck', moods: [[0, 'bright'], [7.2, 'tense'], [10.2, 'bright'], [17.4, 'tense'], [23.8, 'bright'], [27.8, 'warm']], hits: [10.24, 25.5] };
