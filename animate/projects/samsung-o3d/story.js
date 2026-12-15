// "Samsung Sold Dried Fish" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 4.
// The hook: dried fish and noodles; Lee Byung-chul's small trading shop in Daegu (1938); goods shipped to China; the
// name means three stars; the Korean War takes almost everything; he starts again — sugar 1953, cloth, insurance;
// electronics only in 1969; TVs, chips, phones; today; loop. No logo is drawn.
//
// Facts (two sources each): Lee Byung-chul founded Samsung Sanghoe in Daegu on 1 March 1938, aged 28, a small trading
// company dealing in dried fish, produce and its own noodles, exporting to China (Manchuria and Beijing); "Samsung"
// means three stars; the Korean War cost the company most of its assets, and Lee restarted with Cheil Sugar (1953),
// textiles (Cheil Industries, 1954) and insurance; Samsung Electronics was founded in 1969 and began with
// black-and-white TVs; Samsung is today one of the largest phone makers. Sources: Wikipedia "Samsung" and
// "Lee Byung-chul"; TechCrunch; GSMArena; EBSCO; What Hi-Fi; Android Authority.
import { LIB } from '../../origin3d/library.js';
import { card, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'Samsung Sold Dried Fish', slug: 'samsung-o3d', voice: 'voice.mp3', duration: 33.34,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /samsung|first|fish|noodles|1938|28|china|stars|war|sugar|1953|electronics|1969|tvs|phones/i,
  hook: 'SAMSUNG SOLD DRIED FISH', hookB: 'SAMSUNG STARTED WITH NOODLES',
  rehook: [25.3, 'WAIT… WHAT?'],
  pops: [[3.3, '1938', 1.1], [18.8, '1953', 1.0], [22.6, '1969', 1.1]],
  freeze: [[5.1, 'LEE BYUNG-CHUL', 'founder, age 28', 1.0]],
  fx: [[15.2, 'shake', .5], [27.8, 'sparkle', .5], [30.0, 'confetti', .6]],
  waitFor: [16.4, 22.6, 'WAIT FOR IT'],
  sources: [[3.3, 'Wikipedia: Lee Byung-chul'], [9.9, 'TechCrunch · GSMArena'], [22.6, 'EBSCO · What Hi-Fi']],
  series: 'BRAND ORIGINS', part: 4,
  cameo: { set: 'shop', pos: [4.6, 0, -3.8], h: .6 },
  question: 'What would you have guessed Samsung sold first?',
  description: 'In 1938, 28-year-old Lee Byung-chul opened a small trading shop in Daegu, Korea, selling dried fish, fruit, vegetables and his own noodles. The Korean War took almost everything. Electronics only came in 1969.',
  thumbText: 'SAMSUNG SOLD DRIED FISH', thumbAt: 1.6,
  palette: ['#1d2a3a', '#2f5d8a', '#e2b64a', '#f4ead0', '#8e2a30', '#5a4a3a'], paletteStrength: .16,
};

const LEE = { jacket: '#3a3a2e', inner: '#f4f0e6', tie: '#8e2a30', hair: '#1d1816', skin: '#e8c098', face: 'small' };
const LEE_OLD = { ...LEE, jacket: '#2a2a3a', hair: '#8a8a8a', glasses: true };
const BUYER = i => ({ jacket: ['#5a4a3a', '#3a5a4a', '#6a3a3a'][i], inner: '#e4dad0', hat: i === 1 ? 'cap' : undefined, hatColor: '#3a2a20', skin: ['#e8c098', '#e2b48a', '#f0c8a0'][i] });

const fishCard = card({ bg: '#a8c8d8', title: 'DRIED FISH', sub: 'SAMSUNG, 1938', draw: OBJ.fish });
const noodleCard = card({ bg: '#e9dfc8', title: 'AND NOODLES', sub: 'HIS OWN', draw: OBJ.noodles });
const starsCard = (g, w, h, u) => { card({ bg: '#1d2a3a', title: 'SAMSUNG', sub: 'MEANS “THREE STARS”', color: '#f4ead0', subColor: GOLD, lines: false })(g, w, h, u);
  for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (u - .2 - i * .2) / .2)); if (!k) continue; g.save(); g.translate(w * (.3 + i * .2), h * .55); g.scale(k, k); g.rotate(u * .5);
    g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? h * .025 : h * .06, a = j * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 7; g.fill(); g.stroke(); g.restore(); } };
const tvCard = card({ bg: '#c8b898', title: 'ELECTRONICS?', sub: 'NOT UNTIL 1969', draw: OBJ.crtTv, st: '31 YEARS LATER' });

export const sets = {
  shop: (W, S) => W.room({ w: 11, d: 8, h: 4.6, wallTex: 'wood', wall: '#8a6a4a', floor: 'planks', window: 'day', lamp: true, grade: ['#ffb060', .12],
    props: [['counter', [0, 0, -2.6]], ['shelf', [-3.8, 0, -3.4]], ['shelf', [3.8, 0, -3.4]], ['barrel', [-2.6, 0, -1.6]], ['crate', [2.8, 0, -1.4]], ['crate', [3.4, .6, -1.6]],
      ['frame', [-2.2, 2.8, -3.9], { w: 1.2, h: .9, draw: fishCard }], ['frame', [2.2, 2.8, -3.9], { w: 1.2, h: .9, draw: noodleCard }], ['sign', [0, 2.2, -3.6], { text: 'SAMSUNG' }]],
    people: [{ who: LEE, pos: [0, 0, -3.2], h: 2.4, talk: true, act: t => ({ expr: t < 14 ? 'proud' : 'smile', arm: t < 3 ? 'present' : t < 12.5 ? 'point' : 'hips', hold: t > 8.5 && t < 12.4 ? 'DRIED FISH' : undefined, react: [[13.8, 'hop']] }) },
      ...[0, 1, 2].map(i => ({ who: BUYER(i), pos: [-1.8 + i * 1.8, 0, -.8], h: 2.3, act: t => ({ expr: ['grin', 'happy', 'smile'][i], arm: i === 1 ? 'hold' : 'hang', hold: i === 1 ? 'coins' : undefined, back: true }) }))] }),
  port: (W, S) => LIB.harbour(W, { sky: 'golden', props: [['crate', [-2, 0, -1.4]], ['crate', [-1, 0, -1.8]], ['barrel', [2, 0, -1.4]], ['sign', [3, 0, -2.4], { text: 'TO CHINA' }]],
    people: [{ who: LEE, pos: [0, 0, -2.2], h: 2.4, act: t => ({ expr: 'determined', arm: 'point', hold: 'NOODLES' }) }] }),
  war: (W, S) => W.outdoor({ sky: 'dusk', ground: 'dirt', town: 'old', townRadius: [14, 30], smoke: [[-6, 3, -10], [5, 3, -12], [0, 4, -16]], weather: 'mist',
    props: [['crate', [-2, 0, -1.4], { rot: .8 }], ['barrel', [1.8, 0, -1.6], { rot: 1.4 }], ['stones', [0, 0, -2.6]], ['fence', [-4, 0, -3]]],
    people: [{ who: LEE, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 16.3 ? 'cry' : 'determined', arm: t < 16.3 ? 'facepalm' : 'hips', pose: t < 16.3 ? 'slump' : undefined, react: [[16.6, 'hop']] }) }] }),
  mill: (W, S) => W.room({ w: 14, d: 10, h: 6, wallTex: 'brick', wall: '#9a6a4a', floor: 'planks', window: 'day', lamp: true,
    props: [['model', [0, 0, -3.8], { name: 'conveyor', scale: 1 }], ['crate', [-3.6, 0, -2.4]], ['crate', [-3.6, .7, -2.4]], ['shelf', [4.6, 0, -4]], ['sign', [-4.2, 2.6, -4.6], { text: 'SUGAR' }]],
    people: [{ who: LEE, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: 'proud', arm: 'present', hold: t < 19.3 ? 'SUGAR' : t < 20 ? 'CLOTH' : 'INSURANCE', react: [[17.9, 'hop'], [19.4, 'hop'], [20.1, 'hop']] }) }] }),
  tvlab: (W, S) => LIB.lab1980(W, { props: [['labbench', [0, 0, -2.6]], ['screen', [0, 2.5, -3.8], { w: 2.2, h: 1.4, draw: tvCard }], ['computer', [1.2, 1.0, -2.6]], ['shelf', [-4, 0, -3.6]]],
    people: [{ who: LEE_OLD, pos: [0, 0, -1.4], h: 2.4, act: t => ({ expr: t < 26.5 ? 'determined' : 'starstruck', arm: t < 26.5 ? 'chin' : 'up', hold: t > 27.7 ? 'phone' : undefined, react: [[27.8, 'jump']] }) }] }),
  city: (W, S) => LIB.modernCity(W, { crowds: [{ center: [0, 0, -1], n: 14, spread: [9, 3], era: 'modern', h: 2.2, exprs: ['happy', 'grin', 'smile', 'starstruck'] }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: fishCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 26.5 ? 'suspicious' : 'grin', arm: t < 26.5 ? 'chin' : 'point' }) }] }),
};

const H = 1.5, FISH0 = [-2.2, 2.8, -3.8];
export const shots = S => [
  // Samsung's first business? Dried fish and noodles.
  { at: 0, graphic: fishCard },
  { at: 1.2, graphic: noodleCard },
  // You see, in 1938 a 28 year old named Lee Byung-chul opened a small trading shop in Daegu, Korea.
  { set: 'shop', at: 2.4, tr: ['scroll', .9, '1938', 'DAEGU, KOREA'], ...S.cam.drone({ points: [[0, 4.2, 5], [0, 3.2, 2.6], [0, 2.4, .6]], look: [0, 1.4, -3] }), cover: false },
  { set: 'shop', at: 4.7, ...S.cam.crash({ target: [0, H, -3.2], dir: [.1, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  { set: 'shop', at: 6.6, ...S.cam.high({ target: [0, 1.2, -2.4], yaw: 20, d: 4.6 }), cover: false },
  // He shipped dried fish, fruit, vegetables and his own noodles all the way to China.
  { set: 'port', at: 8.5, tr: ['whip', .28], ...S.cam.drone({ points: [[-8, 6, 8], [-3, 3.4, 4], [0, 2.2, 1.6]], look: [0, 1.4, -2.2] }), cover: false },
  { set: 'port', at: 10.4, ...S.cam.orbit({ target: [0, H, -2.2], r: 3.6, from: 10, to: 40 }), cover: false },
  { set: 'port', at: 11.7, A: [[2, 3, 2], [0, 1, -26], 50], B: [[-2, 3.4, 2], [0, 1, -26], 46], cover: false },
  // He named it Samsung. It means three stars.
  { at: 12.4, graphic: starsCard },
  // Then the Korean War took almost everything.
  { set: 'war', at: 14.5, tr: ['flash', .3], ...S.cam.pull({ target: [0, H, -1.6], yaw: 10, d: 4 }), shake: [15.2, .6, .5], cover: false },
  // So he started again. Sugar, in 1953. Then cloth. Then insurance.
  { set: 'war', at: 16.4, ...S.cam.low({ target: [0, H, -1.6], yaw: -20, d: 3 }), cover: false },
  { set: 'mill', at: 17.6, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 6, d1: 3.6 }), cover: false },
  { set: 'mill', at: 19.4, ...S.cam.side({ target: [0, H, -1.6], yaw: 20, d: 3.6 }), cover: false },
  { at: 20.0, graphic: S.G.timeline({ title: 'START AGAIN', items: [[1938, 'FISH'], [1953, 'SUGAR'], [1969, 'TVs']] }) },
  // But no electronics. Not until 1969, more than 30 years later.
  { set: 'tvlab', at: 21.9, tr: ['scroll', .9, '1969', 'ELECTRONICS'], ...S.cam.drone({ points: [[0, 4, 6], [0, 3, 3.4], [0, 2.4, 1.6]], look: [0, 2.2, -3.6] }), cover: false },
  { at: 23.7, graphic: tvCard },
  // Wait, a noodle trader making TVs? Then came chips, then phones.
  { set: 'host', at: 25.3, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'tvlab', at: 26.9, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.4], dir: [-.1, .06, 1], d0: 5, d1: 2.3 }), cover: false },
  // Today, Samsung is one of the biggest phone makers on the planet.
  { set: 'city', at: 28.3, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 14, 18], [0, 7, 9], [0, 3, 3]], look: [0, 1.6, -2] }), cover: false },
  { set: 'city', at: 30.0, ...S.cam.fpv({ target: [0, H, -1], yaw: 15, d: 4 }), cover: false },
  // So the phone in your hand all started with → back to the fish picture on the shop wall
  { set: 'shop', at: 31.2, tr: ['dissolve', .3], ...S.cam.push({ target: FISH0, d0: 4, d1: 1.7, h: -.2 }), cover: false },
];
export const tags = [[8.5, 12.3, 'EXPORTS', 'to China']];
export const sfx = S => [
  [.1, 'splat', .5], [1.2, 'pop', .6], [2.4, 'paper', .5], [4.0, 'ding', .5], [6.1, 'door', .6], [7.5, 'register', .6], [8.6, 'shipbell', .7], [11.7, 'whoosh', .6],
  [12.9, 'chime', .6], [13.8, 'sparkle', .6], [14.5, 'thunder', .7], [15.2, 'impact', .8], [16.4, 'subdrop', .5], [17.9, 'pop', .6], [19.5, 'pop', .6], [20.2, 'pop', .6],
  [21.0, 'buzzer', .5], [22.6, 'paper', .5], [23.8, 'stamp', .7], [25.3, 'boing', .6], [26.9, 'whoosh', .6], [27.3, 'tick', .5], [27.8, 'ding', .6], [28.4, 'crowd', .6], [31.3, 'swell', .5],
];
export const music = { era: 'pluck', moods: [[0, 'bright'], [2.4, 'warm'], [14.5, 'tense'], [16.4, 'calm'], [21.9, 'warm'], [26.9, 'big'], [28.3, 'bright']], hits: [15.2] };
