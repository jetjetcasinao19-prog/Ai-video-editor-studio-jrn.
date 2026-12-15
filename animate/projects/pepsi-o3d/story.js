// "Pepsi Means Stomach Ache" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 7.
// The hook: Pepsi named after a stomach ache; Caleb Bradham's drugstore in New Bern, North Carolina (1893); customers
// call it Brad's Drink; 1898 renamed Pepsi-Cola, from dyspepsia; sold as a digestion aid; 24 states; after WWI sugar
// jumps from 3 to 28 cents a pound; he had bought a mountain of it; 1923 bankrupt, sold for $30,000; the name
// survives as Coke's biggest rival; loop. No logo or bottle label is drawn.
//
// Facts (two sources each): pharmacist Caleb Bradham first served "Brad's Drink" at his New Bern drugstore in 1893;
// on August 28, 1898 he renamed it Pepsi-Cola, from "dyspepsia" (indigestion), marketing it as a digestive aid —
// some sources say the name nods to pepsin, which it never contained; franchises in over 24 states; after World War I
// sugar rose from about 3 cents to 28 cents a pound and Bradham had stockpiled it at the high price; Pepsi-Cola went
// bankrupt on May 31, 1923 and its assets were sold for about $30,000. Sources: NC Dept. of Natural and Cultural
// Resources; NCpedia/NC Digital Collections; Wikipedia "Caleb Bradham"; Mental Floss; UNC.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'Pepsi Means Stomach Ache', slug: 'pepsi-o3d', voice: 'voice.mp3', duration: 32.43,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /pepsi|actually|stomach|1893|brad|1898|dyspepsia|digestion|24|sugar|3|28|mountain|1923|bankrupt|30,000|survived|rival/i,
  hook: 'PEPSI MEANS STOMACH ACHE', hookB: "PEPSI WAS CALLED BRAD'S DRINK",
  rehook: [19.2, 'THEN IT WENT WRONG'],
  pops: [[3.1, '1893', 1.1], [10.4, '1898', 1.0], [24.5, '1923', 1.0]],
  freeze: [[4.8, 'CALEB BRADHAM', 'pharmacist', 1.0]],
  fx: [[1.9, 'shake', .4], [25.9, 'stamp:BANKRUPT', .6], [29.3, 'sparkle', .5]],
  waitFor: [17.4, 25.9, 'WAIT FOR IT'],
  sources: [[3.1, 'NC Dept. of Natural and Cultural Resources'], [13.9, 'NCpedia · Wikipedia'], [24.5, 'UNC · Mental Floss']],
  series: 'BRAND ORIGINS', part: 7,
  cameo: { set: 'store', pos: [4.4, 0, -3.2], h: .6 },
  question: 'Would you buy a soda named after indigestion?',
  description: 'In 1893, pharmacist Caleb Bradham served “Brad’s Drink” in New Bern, North Carolina. In 1898 he renamed it Pepsi-Cola — from dyspepsia, an old word for an upset stomach. Then sugar prices went crazy.',
  thumbText: 'PEPSI MEANS STOMACH ACHE', thumbAt: 1.2,
  palette: ['#1d2a3a', '#2f5d8a', '#e2b64a', '#f4ead0', '#8e2a30', '#5a4a3a'], paletteStrength: .16,
};

const BRAD = { jacket: '#2a3a5a', inner: '#f4f0e6', tie: '#8e2a30', hair: '#2a1c16', mustache: true, skin: '#f0c8a0' };
const CUST = i => ({ jacket: ['#5a4a3a', '#3a5a4a', '#6a3a3a'][i], inner: '#e4dad0', hat: ['bowler', 'cap', undefined][i], hatColor: '#3a2a20', skin: ['#f0c8a0', '#d8a878', '#e8c098'][i] });

const acheCard = (g, w, h, u) => { card({ bg: '#c8d8b0', title: 'A STOMACH ACHE?', sub: 'THAT’S THE NAME' })(g, w, h, u);
  g.save(); g.translate(w / 2, h * .56); const s = w * .0026; g.scale(s, s); g.rotate(Math.sin(u * 9) * .04);
  g.beginPath(); g.ellipse(0, 0, 120, 140, 0, 0, 6.3); g.fillStyle = '#f0b8a0'; g.strokeStyle = INK; g.lineWidth = 9; g.fill(); g.stroke();
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 60, -40); g.lineTo(sx * 30, -20); g.lineTo(sx * 60, 0); g.stroke(); } g.beginPath(); g.moveTo(-50, 70); g.quadraticCurveTo(0, 30, 50, 70); g.stroke();
  for (let i = 0; i < 3; i++) { const a = u * 4 + i * 2.1; g.beginPath(); g.moveTo(Math.cos(a) * 160, Math.sin(a) * 170); g.lineTo(Math.cos(a) * 200, Math.sin(a) * 210); g.lineWidth = 12; g.strokeStyle = RED; g.stroke(); } g.restore(); };
const nameCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: '1898: A NEW NAME', sub: 'FROM AN OLD MEDICAL WORD' })(g, w, h, u);
  g.textAlign = 'center'; g.fillStyle = INK; g.font = `${h * .062}px "Archivo Black"`; g.fillText('DYS·PEPSI·A', w / 2, h * .52);
  if (u > .5) { g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.ellipse(w * .5, h * .505, w * .17, h * .05, 0, 0, 6.3); g.stroke(); }
  if (u > 1) { g.fillStyle = RED; g.font = `${h * .036}px "Archivo Black"`; g.fillText('= INDIGESTION', w / 2, h * .62); } };
const sugarCard = versus({ title: 'SUGAR, PER POUND', a: ['BEFORE', '3¢', '#3a5a3a'], b: ['AFTER WWI', '28¢', '#8e2a30'] });
const sackCard = card({ bg: '#e9dfc8', title: 'A MOUNTAIN OF SUGAR', sub: 'BOUGHT AT THE TOP', draw: OBJ.sugarSack, st: 'OOPS' });
const brokeCard = card({ bg: '#e9dfc8', title: '1923', sub: 'SOLD FOR $30,000', draw: OBJ.sugarSack, st: 'BANKRUPT' });

export const sets = {
  store: (W, S) => W.room({ w: 11, d: 8, h: 4.6, wallTex: 'stripes', wall: '#e8d8b0', wall2: 'rgba(40,80,160,.18)', floor: 'tiles', floorOpts: { color: '#f4f4f0', color2: '#2a2a2a', n: 8 }, window: 'day', lamp: true, grade: ['#ffb060', .1],
    props: [['counter', [0, 0, -2.6]], ['shelf', [-3.6, 0, -3.4]], ['shelf', [3.6, 0, -3.4]], ['stool', [-1.2, 0, -1.6]], ['stool', [1.2, 0, -1.6]], ['bottle', [-.5, 1.06, -2.6]], ['bottle', [.4, 1.06, -2.6]], ['sign', [0, 2.6, -3.6], { text: "BRAD'S DRINK" }]],
    people: [{ who: BRAD, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 2 ? 'worried' : t < 19 ? 'proud' : 'worried', arm: t < 2 ? 'cover' : t < 10 ? 'present' : 'point', hold: t > 5.4 && t < 10 ? 'glass' : undefined, react: [[9.5, 'hop']] }) },
      ...[0, 1, 2].map(i => ({ who: CUST(i), pos: [[-2.5, 0, -1.3], [2.5, 0, -1.3], [3.4, 0, -2.3]][i], h: 2.3, act: t => ({ expr: t < 8.6 ? 'smile' : 'laugh', arm: t > 8.6 && t < 10.2 ? 'cheer' : 'drink', hold: 'glass', react: [[9.6 + i * .1, 'hop']] }) }))] }),
  warehouse: (W, S) => W.room({ w: 14, d: 10, h: 6, wallTex: 'brick', wall: '#7a5a4a', floor: 'planks', lamp: true, dark: 0x3a3028,
    props: [...[-4, -2.4, 2.4, 4].flatMap(x => [['crate', [x, 0, -3.6]], ['crate', [x, .7, -3.6]], ['crate', [x, 1.4, -3.6]]]), ['sign', [0, 3, -4.6], { text: 'SUGAR' }], ['barrel', [-3.6, 0, -1.4]]],
    people: [{ who: BRAD, pos: [0, 0, -1.8], h: 2.4, act: t => ({ expr: t < 22.6 ? 'proud' : t < 24.3 ? 'worried' : 'cry', arm: t < 22.6 ? 'present' : t < 24.3 ? 'hang' : 'facepalm', pose: t > 25.8 ? 'slump' : undefined, react: [[22.5, 'doubletake']] }) }] }),
  city: (W, S) => LIB.modernCity(W, { crowds: [{ center: [0, 0, -1], n: 14, spread: [9, 3], era: 'modern', h: 2.2, exprs: ['happy', 'grin', 'smile'] }],
    props: [['billboard', [0, 0, -6], { draw: card({ bg: '#2f5d8a', title: 'THE NAME SURVIVED', color: '#f4ead0', lines: false }) }]] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: acheCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 20 ? 'suspicious' : 'shock', arm: t < 20 ? 'chin' : 'facepalm' }) }] }),
};

const H = 1.5, B0 = [0, H, -1.6];
export const shots = S => [
  // Pepsi was actually named after a stomach ache.
  { at: 0, graphic: acheCard },
  { set: 'store', at: 1.3, tr: ['zoom', .3], ...S.cam.crash({ target: B0, dir: [.1, .06, 1], d0: 6.6, d1: 3.6, fov: 40 }), cover: false },
  // You see, in 1893 a pharmacist named Caleb Bradham mixed a new soda at his drugstore in North Carolina.
  { set: 'store', at: 2.1, tr: ['scroll', .9, '1893', 'NEW BERN, N.C.'], ...S.cam.drone({ points: [[0, 4.2, 5], [0, 3.2, 2.6], [0, 2.4, .6]], look: [0, 1.4, -3] }), cover: false },
  { set: 'store', at: 4.4, ...S.cam.low({ target: B0, yaw: 20, d: 3.2 }), cover: false },
  { set: 'store', at: 5.9, ...S.cam.side({ target: B0, yaw: 35, d: 3.4 }), cover: false },
  // Customers called it Brad's Drink.
  { set: 'store', at: 8.0, ...S.cam.high({ target: [0, 1.2, -1.6], yaw: 25, d: 4.8 }), cover: false },
  { at: 9.4, graphic: card({ bg: '#e9dfc8', title: "BRAD'S DRINK", sub: 'THE FIRST NAME', draw: OBJ.glass }) },
  // In 1898 he renamed it Pepsi-Cola, from dyspepsia, an old word for an upset stomach.
  { set: 'store', at: 10.2, tr: ['whip', .28], ...S.cam.orbit({ target: B0, r: 4.4, from: -30, to: 10 }), cover: false },
  { at: 12.3, graphic: nameCard },
  // He sold it as a digestion aid. It took off, in over 24 states.
  { set: 'store', at: 15.7, tr: ['whip', .28], ...S.cam.side({ target: [2.5, H, -1.3], yaw: -25, d: 3.6 }), cover: false },
  { at: 17.4, graphic: S.G.counter({ title: 'FRANCHISES', from: 1, to: 24, dur: 1, label: 'STATES' }) },
  // Then World War One ended, and sugar went from 3 cents a pound to 28.
  { set: 'host', at: 19.2, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 20.8, graphic: sugarCard },
  // Bradham had bought a mountain of it at the top.
  { set: 'warehouse', at: 22.6, tr: ['whip', .28], ...S.cam.pull({ target: [0, H, -1.8], yaw: 10, d: 4.4 }), cover: false },
  { at: 23.6, graphic: sackCard },
  // In 1923, Pepsi went bankrupt and sold for 30,000 dollars.
  { set: 'warehouse', at: 24.3, ...S.cam.crash({ target: [0, H, -1.8], dir: [-.15, .1, 1], d0: 5, d1: 2.2 }), grade: ['#506080', .3], cover: false },
  { at: 26.6, graphic: brokeCard },
  // But the name survived, and became the biggest rival Coke ever had.
  { set: 'city', at: 28.3, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 12, 16], [0, 6, 8], [0, 3.4, 3]], look: [0, 2.4, -6] }), cover: false },
  { set: 'city', at: 30.0, ...S.cam.low({ target: [0, 1.4, -1], yaw: -15, d: 4 }), cover: false },
  // Which is why → back to the stomach ache
  { at: 31.4, tr: ['dissolve', .3], graphic: acheCard },
];
export const tags = [[2.6, 4.4, 'BRADHAM’S PHARMACY', 'New Bern, N.C.']];
export const sfx = S => [
  [.1, 'boing', .6], [1.3, 'impact', .6], [2.2, 'paper', .5], [5.6, 'pour', .6], [6.4, 'clink', .5], [8.7, 'laugh', .6], [9.5, 'ding', .6], [10.3, 'whoosh', .5],
  [12.4, 'pencil', .6], [13.9, 'ding', .6], [16.7, 'gulp', .6], [17.6, 'tick', .5], [18.6, 'cheer', .6], [19.2, 'riser', .5], [21.6, 'ding', .5], [22.5, 'register', .8],
  [23.3, 'thud', .7], [25.9, 'stamp', .8], [26.0, 'subdrop', .6], [27.3, 'coins', .5], [28.4, 'crowd', .6], [29.3, 'swell', .5], [31.5, 'boing', .4],
];
export const music = { era: 'ragtime', moods: [[0, 'warm'], [2.1, 'bright'], [19.2, 'tense'], [24.3, 'calm'], [28.3, 'big']], hits: [22.5] };
