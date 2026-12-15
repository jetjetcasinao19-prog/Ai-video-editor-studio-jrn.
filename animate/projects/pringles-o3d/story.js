// "He's Buried in a Pringles Can" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 10.
// The hook: this man is buried in a Pringles can (Baur proudly holding a plain chip tube in his lab); bagged chips
// crush and go stale; 1966, Procter & Gamble chemist Fredric Baur; same curved shape, stacked in a tube; the tube
// becomes the can; he tells his kids to bury him in one, his son laughs; 2008, he dies at 89; the children keep the
// promise near Cincinnati (a calm, sunny cemetery, nothing grim); loop back to Baur with his can. No logo, mascot
// or label design is drawn — the can is a plain red tube marked CHIPS.
//
// Facts (two sources each): in 1966 Fredric Baur, an organic chemist at Procter & Gamble, came up with stacking
// uniform chips in a tube, and patented the Pringles can; he asked to be buried in one, which his son Larry said made
// him chuckle when it was first raised in the 1980s; Baur died on May 4, 2008, aged 89; his children buried part of
// his ashes in a Pringles can (the rest in an urn) at Arlington Memorial Gardens near Cincinnati, Ohio.
// Sources: TIME (June 2008); NPR; NBC News / AP; Toledo Blade; Snopes.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: "He's Buried in a Pringles Can", slug: 'pringles-o3d', voice: 'voice.mp3', duration: 31.53,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /buried|pringles|can|stale|1966|baur|same|stack|tube|crazy|proud|bury|laughed|2008|89|promise|ashes/i,
  hook: 'BURIED IN A PRINGLES CAN', hookB: 'HIS LAST WISH: A PRINGLES CAN',
  rehook: [15.0, 'THE CRAZY PART'],
  pops: [[5.1, '1966', 1.0], [22.4, '2008', 1.0]],
  freeze: [[8.1, 'FREDRIC BAUR', 'chemist, Procter & Gamble', 1.0]],
  fx: [[3.8, 'shake', .4], [14.4, 'sparkle', .5], [19.4, 'punch', .3]],
  waitFor: [15.0, 19.7, 'HIS LAST WISH'],
  sources: [[5.1, 'TIME (2008)'], [17.9, 'TIME · NPR'], [27.7, 'NBC News / AP · Toledo Blade']],
  series: 'BRAND ORIGINS', part: 10,
  cameo: { set: 'home', pos: [3.8, 0, -3], h: .6 },
  question: 'What would YOU want to be buried in?',
  description: 'In 1966, Procter & Gamble chemist Fredric Baur solved crushed, stale chips: same shape, stacked in a tube — the Pringles can. He was so proud he asked to be buried in one. In 2008, his children kept the promise.',
  thumbText: 'BURIED IN A PRINGLES CAN', thumbAt: 1.6,
  palette: ['#2a1d1a', '#c8402e', '#e2b64a', '#f4ead0', '#3a5a3a', '#5a4a3a'], paletteStrength: .16,
};

const BAUR = { jacket: '#f4f0e6', inner: '#e4e4ea', tie: '#2f5d8a', glasses: true, hair: '#5a4a3a', skin: '#f0c8a0', face: 'long' };
const BAUR_OLD = { ...BAUR, jacket: '#3a4a5a', hair: '#e8e4dc' };
const KID = i => ({ jacket: ['#3a5a3a', '#6a3a3a', '#3a4a6a'][i], inner: '#f4f0e6', hair: ['#6a4a2a', '#c8a060', '#3a2a20'][i], skin: ['#f0c8a0', '#f0d0b0', '#e8c098'][i] });

const canCard = card({ bg: '#e9dfc8', title: 'THE PRINGLES CAN', sub: 'HIS INVENTION', draw: OBJ.can });
const bagCard = card({ bg: '#c8d8b0', title: 'CHIPS IN BAGS', sub: 'CRUSHED AND STALE', draw: OBJ.chipBag, st: 'BROKEN' });
const stackCard = versus({ title: 'THE FIX', a: ['STEP 1', 'SAME SHAPE', '#c8402e'], b: ['STEP 2', 'STACK IT', '#2f5d8a'] });
const wishCard = card({ bg: '#1d2a3a', title: '“WHEN I DIE…”', sub: '“…BURY ME IN ONE”', color: '#f4ead0', subColor: GOLD, draw: OBJ.can, lines: false });
const promiseCard = card({ bg: '#e9dfc8', title: 'A PROMISE KEPT', sub: 'NEAR CINCINNATI, OHIO', draw: OBJ.can, st: 'KEPT', stampColor: '#2a7a3a' });

export const sets = {
  lab: (W, S) => LIB.lab1980(W, { props: [['labbench', [0, 0, -2.6]], ['chalkboard', [2.8, 0, -3.8]], ['shelf', [-4, 0, -3.6]], ['frame', [0, 2.8, -4.3], { w: 1.3, h: 1.0, draw: canCard }], ['frame', [-2.2, 2.8, -4.3], { w: 1, h: .8, draw: bagCard }]],
    people: [{ who: BAUR, pos: [0, 0, -1.4], h: 2.4, talk: true, act: t => t < 2.6 || t > 30 ? { expr: 'proud', arm: 'present', hold: 'CHIPS' }
      : t < 5 ? { expr: 'disgust', arm: 'shrug', react: [[3.8, 'shake']] } : t < 9.6 ? { expr: 'think', arm: 'chin' } : t < 13.2 ? { expr: 'determined', arm: 'paint', hold: 'pen' } : { expr: 'starstruck', arm: 'cheer', hold: 'CHIPS', react: [[13.8, 'jump']] } }] }),
  home: (W, S) => LIB.homeNight(W, { props: [['sofa', [0, 0, -2.6]], ['frame', [0, 2.6, -3.6], { w: 1.1, h: .8, draw: canCard }]],
    people: [{ who: BAUR_OLD, pos: [-.8, 0, -1.6], h: 2.4, act: t => ({ expr: t < 19.9 ? 'proud' : 'smug', arm: t < 19.9 ? 'point' : 'hips', hold: t > 16.5 && t < 19.8 ? 'CHIPS' : undefined, bubble: t > 18.5 && t < 19.8 ? { text: 'Bury me in one!', kind: 'say' } : null }) },
      ...[0, 1].map(i => ({ who: KID(i), pos: [1.2 + i * 1.2, 0, -1.4 - i * .3], h: 2.2, act: t => ({ expr: t < 20.9 ? 'surprised' : i ? 'smile' : 'laugh', arm: t > 20.9 && !i ? 'cheer' : 'hang', react: [[21.0, 'hop']] }) }))] }),
  rest: (W, S) => W.outdoor({ sky: 'golden', ground: 'grass', groundOpts: { color: '#7a9a5a' }, trees: 10, birds: true, mountains: 0x8a9a7a, weather: 'leaves',
    props: [['stones', [0, 0, -2.6]], ['flowerpot', [-.6, 0, -2.3]], ['flowerpot', [.6, 0, -2.3]], ['bush', [-3.6, 0, -3]], ['bush', [3.8, 0, -3.4]], ['tree', [-6, 0, -6]]],
    people: [...[0, 1, 2].map(i => ({ who: KID(i), pos: [-1.6 + i * 1.6, 0, -1.2], h: 2.3, act: t => ({ expr: t < 27.5 ? 'sad' : 'smile', arm: i === 1 && t < 29 ? 'hold' : 'hang', hold: i === 1 && t < 29 ? 'CHIPS' : undefined, back: t < 27, react: [[28.0, 'nod']] }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: canCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 16 ? 'smug' : 'shock', arm: t < 16 ? 'hips' : 'cover' }) }] }),
};

const H = 1.5, B0 = [0, H, -1.4];
export const shots = S => [
  // This man is actually buried in a Pringles can.
  { set: 'lab', at: 0, ...S.cam.crash({ target: B0, dir: [.12, .06, 1], d0: 6, d1: 2.8, fov: 40 }), cover: false },
  { set: 'lab', at: 1.5, ...S.cam.low({ target: B0, yaw: 20, d: 3.2 }), cover: false },
  // You see, chips in bags crush and go stale.
  { at: 2.6, graphic: bagCard },
  { set: 'lab', at: 4.0, ...S.cam.side({ target: B0, yaw: -30, d: 3.2 }), cover: false },
  // In 1966, a chemist at Procter and Gamble named Fredric Baur had a fix.
  { set: 'lab', at: 4.9, tr: ['scroll', .9, '1966', 'CINCINNATI, OHIO'], ...S.cam.drone({ points: [[-6, 5, 7], [-2, 3.4, 3.6], [0, 2.4, 1.6]], look: [0, 1.5, -1.6] }), cover: false },
  { set: 'lab', at: 7.4, ...S.cam.orbit({ target: B0, r: 4.2, from: 30, to: -10 }), cover: false },
  // Make every chip the exact same curved shape, and stack them in a tube.
  { at: 9.7, graphic: stackCard },
  { at: 12.1, graphic: card({ bg: '#c8d8e8', title: 'STACKED IN A TUBE', draw: OBJ.can }) },
  // His tube became the Pringles can.
  { set: 'lab', at: 13.2, ...S.cam.crash({ target: B0, dir: [-.15, .06, 1], d0: 5, d1: 2.4 }), cover: false },
  { at: 14.2, graphic: canCard },
  // But here's the crazy part. He was so proud of it, he told his kids, when I die, bury me in one.
  { set: 'host', at: 15.0, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'home', at: 16.4, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 6, d1: 4 }), cover: false },
  { set: 'home', at: 17.9, ...S.cam.low({ target: [-.8, H, -1.6], yaw: 20, d: 3.2 }), cover: false },
  { at: 18.6, graphic: wishCard },
  // When he first said it, his son laughed.
  { set: 'home', at: 19.9, ...S.cam.crash({ target: [1.2, 1.4, -1.4], dir: [.2, .06, 1], d0: 4, d1: 2.1 }), cover: false },
  // Then in 2008, Fredric Baur died, at 89. His children kept the promise.
  { set: 'rest', at: 21.8, tr: ['dissolve', .4], ...S.cam.drone({ points: [[0, 9, 14], [0, 5, 7], [0, 2.6, 2.4]], look: [0, 1.2, -2.4] }), speed: 1, cover: false },
  { set: 'rest', at: 24.8, ...S.cam.pull({ target: [0, 1.3, -1.6], yaw: 160, d: 3.6 }), speed: 1, cover: false },
  // They bought a can, and buried part of his ashes in it, near Cincinnati, Ohio.
  { set: 'rest', at: 26.6, ...S.cam.high({ target: [0, .4, -2.6], yaw: 0, d: 4 }), speed: 1, cover: false },
  { at: 28.6, graphic: promiseCard },
  // And that's why → back to Baur in his lab with his can, like the first shot
  { set: 'lab', at: 30.4, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0108, H + .06 * 4.4 / 1.0108, -1.4 + 4.4 / 1.0108], B0, 40], B: [[.12 * 6 / 1.0108, H + .06 * 6 / 1.0108, -1.4 + 6 / 1.0108], B0, 40], speed: 1, cover: false },
];
export const tags = [[21.8, 24.6, 'FREDRIC BAUR', '1918 – 2008']];
export const sfx = S => [
  [.2, 'whoosh', .5], [1.1, 'gasp', .5], [2.7, 'scratch', .5], [3.8, 'splat', .5], [5.0, 'paper', .5], [6.6, 'ding', .4], [9.5, 'chime', .5], [10.5, 'pop', .5], [12.2, 'tick', .5],
  [13.3, 'impact', .5], [14.3, 'sparkle', .6], [15.0, 'riser', .5], [16.5, 'clock', .4], [19.3, 'boing', .5], [21.0, 'laugh', .7], [21.9, 'bells', .4], [26.7, 'chime', .4], [28.7, 'stamp', .5], [30.5, 'swell', .5],
];
export const music = { era: 'pluck', moods: [[0, 'bright'], [2.6, 'warm'], [9.5, 'bright'], [15.0, 'tense'], [16.4, 'warm'], [21.8, 'calm'], [28.6, 'warm']], hits: [14.3] };
