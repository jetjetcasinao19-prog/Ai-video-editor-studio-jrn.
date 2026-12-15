// "Nokia Sold Rubber Boots" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 3.
// The hook: rubber boots and toilet paper; Idestam's pulp mill on a Finnish river (1865); the second mill by the
// town of Nokia; the merger with rubber and cable works (boots, tires, cables, toilet paper, gas masks); the turn:
// cables carry calls → radios → phones; the 1990s bet on mobile; 1 in 3 phones by 2000; loop. No logo is drawn.
//
// Facts (two sources each): Fredrik Idestam, a mining engineer, founded a groundwood pulp mill on the Tammerkoski
// rapids, Tampere, in 1865, and a second mill near the town of Nokia in 1868 — the name comes from there; Nokia
// merged with Finnish Rubber Works and Finnish Cable Works (Nokia Corporation, 1967), making boots, tires, cables,
// toilet paper and gas masks for the Finnish army; in the 1990s it sold off other businesses to focus on mobile
// phones; by 2000 it had about a third of world handset sales. Sources: Wikipedia "History of Nokia"; finland.fi;
// Science Museum Group; TechSpot; Silicon Canals; Museum Centre Vapriikki (toilet paper rolls).
import { LIB } from '../../origin3d/library.js';
import { card, OBJ, INK, RED } from '../brand-origins-kit.js';
export const meta = {
  title: 'Nokia Sold Rubber Boots', slug: 'nokia-o3d', voice: 'voice.mp3', duration: 34.47,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /rubber|toilet|nokia|1865|boots|gas|turn|calls|phones|2000|3/i,
  hook: 'NOKIA SOLD RUBBER BOOTS', hookB: 'NOKIA MADE TOILET PAPER',
  rehook: [20.2, 'HERE’S THE TURN'],
  pops: [[3.4, '1865', 1.1]],
  freeze: [[5.6, 'FREDRIK IDESTAM', 'mining engineer', 1.0]],
  fx: [[16.7, 'punch', .3], [21.8, 'bulb', .5], [30.6, 'confetti', .6]],
  waitFor: [13.9, 21.8, 'WAIT FOR IT'],
  sources: [[3.4, 'Wikipedia: History of Nokia'], [16.7, 'finland.fi · Science Museum Group'], [30.5, 'Silicon Canals']],
  series: 'BRAND ORIGINS', part: 3,
  cameo: { set: 'mill', pos: [-6, 0, -5], h: .6 },
  question: 'Did you ever own a Nokia that just would not break?',
  description: 'Nokia started in 1865 as a paper mill in Finland. Then came rubber boots, tires, cables, toilet paper and gas masks. Cables carry calls — and in the 1990s Nokia bet everything on mobile phones.',
  thumbText: 'NOKIA SOLD RUBBER BOOTS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#2f5d8a', '#e2b64a', '#f4ead0', '#3a6a3a', '#8e2a30'], paletteStrength: .16,
};

const IDESTAM = { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#1d1d1d', beard: '#6a4a2a', mustache: true, hat: 'bowler', hatColor: '#1d1816', skin: '#f0c8a0', face: 'long' };
const WORKER = i => ({ jacket: ['#3a5a3a', '#5a4a3a', '#2f5d8a'][i], inner: '#e4dad0', hat: 'cap', hatColor: '#3a2a20', skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i] });
const BIZ = { jacket: '#2a3a5a', inner: '#f4f0e6', tie: '#2f5d8a', hair: '#c8a060', skin: '#f0c8a0', glasses: true };

const bootCard = card({ bg: '#a8c8d8', title: 'RUBBER BOOTS?', sub: 'NOKIA', draw: OBJ.boot });
const paperCard = card({ bg: '#e9dfc8', title: 'TOILET PAPER?', sub: 'ALSO NOKIA', draw: OBJ.paperRoll });
const listCard = (g, w, h, u) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = INK; g.font = `${h * .05}px "Archivo Black"`; g.fillText('NOKIA MADE…', w / 2, h * .27);
  ['BOOTS', 'TIRES', 'CABLES', 'TOILET PAPER', 'GAS MASKS'].forEach((t, i) => { const k = Math.min(1, Math.max(0, (u - i * .45) / .2)); if (!k) return; g.save(); g.translate(w / 2, h * (.35 + i * .082)); g.scale(k, k); g.rotate((i % 2 ? 1 : -1) * .03);
    g.fillStyle = i === 4 ? RED : '#2f5d8a'; g.beginPath(); g.roundRect(-w * .34, -h * .035, w * .68, h * .07, 14); g.fill(); g.fillStyle = '#f4ead0'; g.font = `${h * .036}px "Archivo Black"`; g.fillText(t, 0, h * .013); g.restore(); }); };
const callCard = card({ bg: '#2a3a4a', title: 'CABLES CARRY CALLS', sub: 'RADIOS → PHONES', color: '#f4ead0', subColor: '#e2b64a', draw: OBJ.brickPhone, lines: false });
const shareCard = (g, w, h, u) => { g.fillStyle = '#1d2a3a'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#f4ead0'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('BY 2000', w / 2, h * .27);
  for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (u - i * .2) / .2)); g.save(); g.translate(w * (.25 + i * .25), h * .5); g.scale(k, k); g.globalAlpha = i === 1 ? 1 : .35; OBJ.brickPhone(g, w * .7, h, u); g.restore(); }
  g.globalAlpha = 1; g.fillStyle = '#e2b64a'; g.font = `${h * .06}px "Archivo Black"`; g.fillText('1 IN 3 PHONES', w / 2, h * .74); g.fillStyle = '#f4ead0'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('ON EARTH WAS A NOKIA', w / 2, h * .785); };

export const sets = {
  mill: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', groundOpts: { color: '#7a9a5a' }, town: 'old', townRadius: [20, 40], mountains: 0x7a8a9a, birds: true, smoke: [[2, 6, -14]],
    water: { size: [80, 10], pos: [0, .02, -8], color: 0x3a6a8a },
    props: [['model', [4, 0, -24], { name: 'factory', scale: .8 }], ['pine', [-5, 0, -3]], ['pine', [5.4, 0, -3.6]], ['pine', [-7, 0, -6]], ['sign', [-2.6, 0, -2.6], { text: 'NOKIA' }], ['crate', [2.4, 0, -1.8]]],
    people: [{ who: IDESTAM, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 8.6 ? 'determined' : 'proud', arm: t < 7 ? 'point' : t < 12 ? 'present' : 'hips', react: [[12.0, 'hop']] }) }] }),
  works: (W, S) => W.room({ w: 14, d: 10, h: 6, wallTex: 'brick', wall: '#7a5a4a', floor: 'planks', window: 'day', lamp: true, grade: ['#c08050', .1],
    props: [['shelf', [-5, 0, -4.2]], ['shelf', [5, 0, -4.2]], ['crate', [-2.6, 0, -2.6]], ['crate', [2.8, 0, -2.4]], ['barrel', [4.4, 0, -1.6]], ['model', [0, 0, -4], { name: 'conveyor', scale: 1 }],
      ['frame', [-2.6, 3, -4.7], { w: 1.3, h: 1.0, draw: bootCard }], ['frame', [2.6, 3, -4.7], { w: 1.3, h: 1.0, draw: paperCard }]],
    people: [...[0, 1, 2].map(i => ({ who: WORKER(i), pos: [-2 + i * 2, 0, -2.2 + (i % 2) * .5], h: 2.3, act: t => ({ expr: ['grin', 'proud', 'smile'][i], hold: ['BOOTS', 'CABLE', 'TIRE'][i], arm: 'present', react: [[16.7 + i * .45, 'hop']] }) }))] }),
  lab: (W, S) => LIB.lab1980(W, { props: [['labbench', [0, 0, -2.6]], ['radio', [-.8, 1.0, -2.6]], ['computer', [.9, 1.0, -2.6]], ['shelf', [-4, 0, -3.6]]],
    people: [{ who: BIZ, pos: [0, 0, -1.4], h: 2.4, act: t => ({ expr: t < 23 ? 'think' : 'starstruck', arm: t < 23 ? 'chin' : 'up', hold: t > 24 ? 'phone' : undefined, react: [[23.3, 'jump']], pop: t > 21.6 && t < 22.6 ? 'idea' : undefined }) }] }),
  city: (W, S) => LIB.modernCity(W, { crowds: [{ center: [0, 0, -1], n: 14, spread: [9, 3], era: 'modern', h: 2.2, exprs: ['happy', 'grin', 'smile', 'starstruck'] }],
    people: [{ who: BIZ, pos: [0, 0, -2], h: 2.4, act: t => ({ expr: 'proud', hold: 'phone', arm: t > 30 ? 'cheer' : 'hold', react: [[30.6, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: bootCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 21 ? 'smug' : 'grin', arm: t > 20.4 && t < 21.6 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, BOOT0 = [-2.6, 3, -4.6];
export const shots = S => [
  // Rubber boots? Toilet paper? That was Nokia.
  { at: 0, graphic: bootCard },
  { at: .8, graphic: paperCard },
  { set: 'works', at: 1.6, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 5, 6], [0, 3.4, 3], [0, 2.4, 1]], look: [0, 1.6, -3] }), cover: false },
  // You see, in 1865 a mining engineer named Fredrik Idestam built a paper mill on a river in Finland.
  { set: 'mill', at: 2.4, tr: ['scroll', .9, '1865', 'FINLAND'], ...S.cam.drone({ points: [[-10, 9, 12], [-4, 5, 6], [0, 2.4, 2]], look: [0, 1.6, -2] }), cover: false },
  { set: 'mill', at: 4.8, ...S.cam.low({ target: [0, H, -1.6], yaw: 20, d: 3.4 }), cover: false },
  { set: 'mill', at: 6.5, A: [[-3, 3, 4], [4, 2.4, -24], 44], B: [[0, 3.4, 4], [4, 2.4, -24], 40], cover: false },
  { set: 'mill', at: 8.0, A: [[-6, 2, 1], [0, .4, -8], 52], B: [[6, 2, 1], [0, .4, -8], 52], cover: false },
  // Three years later he built a second mill, next to a little town called Nokia. The town gave the company its name.
  { set: 'mill', at: 8.9, tr: ['whip', .28], ...S.cam.orbit({ target: [0, H, -1.6], r: 4.6, from: 40, to: 0 }), cover: false },
  { set: 'mill', at: 11.3, ...S.cam.high({ target: [0, H, -1.6], yaw: -30, d: 4 }), cover: false },
  { at: 12.4, graphic: card({ bg: '#e9dfc8', title: 'THE TOWN OF NOKIA', sub: 'GAVE THE COMPANY ITS NAME', st: 'NOKIA' }) },
  // Then Nokia teamed up with a rubber factory and a cable factory.
  { set: 'works', at: 13.9, tr: ['zoom', .3], ...S.cam.push({ target: [0, H, -2], d0: 7, d1: 4.6 }), cover: false },
  { set: 'works', at: 15.3, ...S.cam.high({ target: [0, 1, -3.6], yaw: 0, d: 5 }), cover: false },
  // Boots, tires, cables, toilet paper, even gas masks for the army.
  { at: 16.7, graphic: listCard },
  // But here's the turn. Cables carry calls.
  { set: 'host', at: 20.2, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 21.1, graphic: callCard },
  // So Nokia started making radios, then phones.
  { set: 'lab', at: 22.2, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.4], dir: [.1, .06, 1], d0: 5.6, d1: 2.4 }), cover: false },
  { set: 'lab', at: 23.9, ...S.cam.macro({ target: [-.8, 1.1, -2.6], yaw: 15, d: 2.5 }), cover: false },
  // In the 1990s, it sold off almost everything else and bet it all on mobile phones.
  { set: 'works', at: 24.6, tr: ['scroll', .9, '1990s', 'ALL IN ON PHONES'], ...S.cam.pull({ target: [0, H, -2], yaw: 0, d: 4.4 }), cover: false },
  { set: 'city', at: 27.0, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 9, 14], [0, 5, 8], [0, 2.6, 3]], look: [0, 1.6, -2] }), cover: false },
  // By 2000, about 1 in 3 phones on Earth was a Nokia.
  { at: 29.3, graphic: shareCard },
  { set: 'city', at: 31.0, ...S.cam.low({ target: [0, H, -2], yaw: -15, d: 3.4 }), cover: false },
  // So the phone that never broke started with → back to the rubber boot on the works wall, like the opening card
  { set: 'works', at: 32.4, tr: ['dissolve', .3], ...S.cam.push({ target: BOOT0, d0: 4.2, d1: 1.9, h: -.2 }), cover: false },
];
export const tags = [[13.9, 16.4, 'NOKIA CORPORATION', 'rubber + cable works']];
export const sfx = S => [
  [.1, 'boing', .6], [.8, 'paper', .6], [2.0, 'impact', .7], [3.4, 'paper', .5], [6.5, 'creak', .5], [8.0, 'pour', .4], [12.0, 'chime', .6], [12.6, 'stamp', .7],
  [13.9, 'whoosh', .6], [15.3, 'clink', .5], [16.7, 'pop', .5], [17.2, 'pop', .5], [17.6, 'pop', .5], [18.1, 'pop', .5], [18.6, 'pop', .6],
  [20.2, 'riser', .5], [21.2, 'ding', .7], [22.4, 'whoosh', .6], [23.4, 'sparkle', .6], [24.6, 'paper', .5], [27.0, 'crowd', .6], [29.4, 'hit', .6], [30.6, 'cheer', .7], [32.5, 'swell', .5],
];
export const music = { era: 'pluck', moods: [[0, 'bright'], [2.4, 'calm'], [13.9, 'warm'], [20.2, 'tense'], [22.2, 'big'], [29.3, 'bright']], hits: [21.1] };
