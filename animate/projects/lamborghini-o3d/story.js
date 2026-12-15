// "Ferrari Insulted a Tractor Maker" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 2.
// Enzo's office (the insult); Lamborghini's tractor yard; the workshop where the Ferrari clutch is opened; the price
// gap; the 1963 car factory; a red sports car on the road; the two badges as words; the tractors still sold; loop.
// No logo or badge is drawn — the bull and the horse appear only as words.
//
// Facts (two sources each): Ferruccio Lamborghini made his fortune building tractors; his Ferrari's clutch kept
// failing; his mechanics found it was the same clutch as in one of his tractors; per test driver Valentino Balboni
// (Car and Driver) it cost 10 lire as a tractor part and 1,000 lire at Ferrari; Enzo Ferrari reportedly told him to
// stick to tractors — the exact words are DISPUTED legend, so the script says "the story goes"; Automobili
// Lamborghini was founded in 1963 in Sant'Agata Bolognese, under an hour's drive from Maranello; the first car, the
// 350 GT, came out in 1964; the badge is a raging bull vs Ferrari's prancing horse; Lamborghini Trattori still sells
// tractors. Sources: Car and Driver; Motor1; SlashGear; Discovery UK; RM Sotheby's.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, stamp } from '../brand-origins-kit.js';
export const meta = {
  title: 'Ferrari Insulted a Tractor Maker', slug: 'lamborghini-o3d', voice: 'voice.mp3', duration: 35.65,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /worst|tractor|lamborghini|clutch|10|1,000|furious|twist|1963|bull|horse|today/i,
  hook: "FERRARI'S WORST MISTAKE", hookB: 'HE MADE TRACTORS',
  rehook: [17.6, 'HERE’S THE TWIST'],
  pops: [[13.3, '10 LIRE', 1.0], [15.2, '1,000 LIRE', 1.2], [21.2, '1963', 1.1]],
  freeze: [[4.2, 'FERRUCCIO LAMBORGHINI', 'tractor maker', 1.0]],
  fx: [[15.6, 'shake', .4], [20.3, 'punch', .3], [27.1, 'sparkle', .5]],
  waitFor: [9.0, 11.2, 'WHAT’S INSIDE?'],
  sources: [[13.3, 'Car and Driver (Valentino Balboni)'], [19.0, 'Motor1 · SlashGear'], [21.2, 'Discovery UK']],
  series: 'BRAND ORIGINS', part: 2,
  cameo: { set: 'yard', pos: [5.4, 0, -4.2], h: .6 },
  question: 'Would you have insulted the tractor guy?',
  description: 'Ferruccio Lamborghini built tractors. His Ferrari kept burning its clutch — and inside was the same part he put in his tractors, at 100 times the price. The story goes, Enzo told him to stick to tractors. So he built his own car.',
  thumbText: "FERRARI'S WORST MISTAKE", thumbAt: 2.0,
  palette: ['#2a1d1a', '#c8402e', '#e2b64a', '#f4ead0', '#3a5a3a', '#5a4a3a'], paletteStrength: .16,
};

const FERRUCCIO = { jacket: '#6a4a2e', inner: '#f4f0e6', tie: '#c8402e', hair: '#2a1c16', skin: '#e8b890', face: 'wide' };
const ENZO = { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#1d1d1d', hair: '#e8e4dc', glasses: true, skin: '#f0c8a0', face: 'long' };
const MECH = i => ({ jacket: ['#2f5d8a', '#3a4a5a'][i], inner: '#e4dad0', hat: 'cap', hatColor: '#2a2a30', skin: ['#f0c8a0', '#d8a878'][i] });

const tractorCard = card({ bg: '#8ab0d0', title: 'LAMBORGHINI TRACTORS', sub: 'ITALY · 1950s', draw: OBJ.tractor });
const clutchCard = card({ bg: '#e9dfc8', title: 'THE FERRARI CLUTCH…', sub: '…WAS A TRACTOR CLUTCH', draw: OBJ.clutch, st: 'SAME PART' });
const priceCard = versus({ title: 'THE SAME CLUTCH', a: ['TRACTOR', '10 LIRE', '#3a5a3a'], b: ['FERRARI', '1,000 LIRE', '#c8402e'] });
const driveCard = (g, w, h, u) => { card({ bg: '#e9dfc8', title: 'HIS NEW FACTORY', sub: 'LESS THAN AN HOUR FROM FERRARI' })(g, w, h, u);
  const k = Math.min(1, u / .9); g.strokeStyle = '#17110f'; g.lineWidth = 10; g.setLineDash([26, 18]); g.beginPath(); g.moveTo(w * .2, h * .6); g.quadraticCurveTo(w * .5, h * .38, w * (.2 + .6 * k), h * (.6 - .02 * k)); g.stroke(); g.setLineDash([]);
  for (const [x, t, c] of [[.2, 'LAMBORGHINI', '#c8402e'], [.8, 'FERRARI', '#2a2a30']]) { g.fillStyle = c; g.beginPath(); g.arc(w * x, h * .6, h * .022, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#17110f'; g.font = `${h * .026}px "Archivo Black"`; g.textAlign = 'center'; g.fillText(t, w * x, h * .66); } };
const badgeCard = versus({ title: 'TWO BADGES', a: ['LAMBORGHINI', 'RAGING BULL', '#c8402e'], b: ['FERRARI', 'PRANCING HORSE', '#2a2a30'] });
const stillCard = card({ bg: '#a8c890', title: 'LAMBORGHINI TRACTORS', sub: 'STILL ON SALE TODAY', draw: OBJ.tractor, st: 'STILL SOLD', stampColor: '#2a7a3a' });

export const sets = {
  office: (W, S) => LIB.office1930(W, { wall: '#d8c8a8', grade: ['#ff9a50', .12], props: [['officedesk', [.8, 0, -2.8]], ['cabinet', [-3.8, 0, -3.6]], ['frame', [.8, 2.7, -4.3], { w: 1.3, h: .9, draw: card({ bg: '#2a2a30', title: 'RACING', color: '#e2b64a', lines: false }) }]],
    people: [
      { who: ENZO, pos: [.9, 0, -3.0], h: 2.4, act: t => ({ expr: t < 18.6 ? 'smug' : t < 21 ? 'laugh' : 'smug', arm: t > 18.6 && t < 21 ? 'point' : 'hips', bubble: t > 19.3 && t < 21 ? { text: 'Stick to tractors!', kind: 'shout' } : null }) },
      { who: FERRUCCIO, pos: [-1.1, 0, -1.6], h: 2.4, act: t => ({ expr: t < 15.6 ? 'shock' : t < 19.3 ? 'angry' : t < 21 ? 'furious' : 'determined', arm: t > 15.6 && t < 19 ? 'point' : 'hang', react: [[1.4, 'doubletake'], [20.4, 'shake']] }) },
    ] }),
  yard: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', town: 'village', townRadius: [16, 34], trees: 8, mountains: 0x7a8a6a, birds: true,
    props: [['billboard', [0, 0, -5], { draw: tractorCard }], ['barrel', [-3, 0, -2.4]], ['crate', [3.2, 0, -2.2]], ['fence', [-5, 0, -4]], ['sign', [3.6, 0, -4.4], { text: 'TRATTORI' }]],
    people: [{ who: FERRUCCIO, pos: [0, 0, -1.8], h: 2.4, act: t => ({ expr: t < 7 ? 'proud' : 'grin', arm: t < 6 ? 'present' : 'hips', hold: t > 5.6 ? 'coins' : undefined, react: [[5.8, 'hop']] }) }] }),
  garage: (W, S) => W.room({ wallTex: 'brick', wall: '#8a5a3a', floor: 'stone', window: 'day', lamp: true, grade: ['#ffb060', .1],
    props: [['model', [0, 0, -2.6], { name: 'car_1920s', scale: 1.2, rot: .5 }], ['labbench', [-3.4, 0, -3.4]], ['shelf', [3.8, 0, -3.8]], ['crate', [2.4, 0, -1.6]]],
    people: [{ who: FERRUCCIO, pos: [-1.8, 0, -1.4], h: 2.4, act: t => ({ expr: t < 10.5 ? 'suspicious' : t < 12.6 ? 'shock' : 'angry', arm: t < 10.5 ? 'chin' : 'point', react: [[11.3, 'doubletake']] }) },
      ...[0, 1].map(i => ({ who: MECH(i), pos: [1.2 + i * 1.3, 0, -1.6 - i * .4], h: 2.3, act: t => ({ expr: t < 10.4 ? 'determined' : 'surprised', arm: t < 10.4 ? 'paint' : 'present', hold: i ? 'pen' : 'GEAR', pose: i ? undefined : 'crouch' }) }))] }),
  factory: (W, S) => W.outdoor({ sky: 'day', ground: 'asphalt', town: null, trees: 6, mountains: true, birds: true,
    props: [['model', [0, 0, -14], { name: 'factory', scale: 1.4 }], ['sign', [-3.4, 0, -4], { text: 'EST. 1963' }], ['flowerpot', [3, 0, -3]]],
    traffic: [{ a: [-30, 0, -3], b: [30, 0, -3], n: 3, kind: 'car' }],
    people: [{ who: FERRUCCIO, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 25.9 ? 'determined' : 'proud', arm: t < 25 ? 'point' : 'cheer', react: [[27.2, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: tractorCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 32 ? 'smug' : 'grin', arm: t > 30.9 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, F0 = [-1.1, H, -1.6];
export const shots = S => [
  // Ferrari's worst mistake? Insulting a tractor maker named Lamborghini.
  { set: 'office', at: 0, ...S.cam.crash({ target: F0, dir: [-.15, .06, 1], d0: 6.2, d1: 2.8, fov: 40 }), cover: false },
  { set: 'office', at: 1.3, ...S.cam.ots({ over: [-1.1, 1.9, -1.6], at: [.9, H, -3], side: 1 }), cover: false },
  { set: 'office', at: 2.5, ...S.cam.low({ target: F0, yaw: -20, d: 3.2 }), cover: false },
  // You see, Ferruccio Lamborghini got rich building tractors in Italy.
  { set: 'yard', at: 3.5, tr: ['scroll', .9, 'ITALY', '1950s'], ...S.cam.drone({ points: [[-8, 8, 10], [-3, 4.4, 5.4], [0, 2.4, 2]], look: [0, 1.6, -2] }), cover: false },
  { at: 5.7, graphic: tractorCard },
  // He bought a Ferrari, but its clutch kept burning out.
  { set: 'garage', at: 6.9, tr: ['whip', .28], ...S.cam.push({ target: [0, .9, -2.6], d0: 6, d1: 4.2 }), cover: false },
  { set: 'garage', at: 8.0, ...S.cam.side({ target: [0, .9, -2.6], yaw: 40, d: 4.6 }), cover: false },
  // So his own mechanics opened it up.
  { set: 'garage', at: 9.0, ...S.cam.high({ target: [.8, 1.2, -2], yaw: 0, d: 5 }), cover: false },
  // Inside was the same clutch he put in his tractors.
  { at: 10.6, graphic: clutchCard },
  { set: 'garage', at: 12.1, ...S.cam.crash({ target: [-1.8, H, -1.4], dir: [-.2, .05, 1], d0: 4.8, d1: 2.2 }), cover: false },
  // His price, 10 lire. Ferrari's price, 1,000.
  { at: 12.8, graphic: priceCard },
  // Furious, he went straight to Enzo Ferrari.
  { set: 'office', at: 15.6, tr: ['whip', .28], ...S.cam.follow({ from: [-3.6, 0, -1.6], to: [-1.1, 0, -1.6], offset: [.4, 2.2, 5], look: [0, 1.4, 0] }), cover: false },
  { set: 'office', at: 16.9, ...S.cam.side({ target: [.9, H, -3], yaw: 20, d: 3.8 }), cover: false },
  // And here's the twist. The story goes, Enzo told him to stick to tractors.
  { set: 'host', at: 17.6, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'office', at: 18.6, tr: ['whip', .28], ...S.cam.low({ target: [.9, H, -3], yaw: 15, d: 3.2 }), cover: false },
  { set: 'office', at: 20.2, ...S.cam.crash({ target: F0, dir: [-.4, .05, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // In 1963, Ferruccio opened his own car factory, less than an hour from Ferrari.
  { set: 'factory', at: 21.0, tr: ['scroll', .9, '1963', "SANT'AGATA"], ...S.cam.drone({ points: [[0, 9, 14], [0, 5, 7], [0, 2.6, 2.4]], look: [0, 2, -10] }), cover: false },
  { set: 'factory', at: 23.0, ...S.cam.orbit({ target: [0, H, -1.6], r: 4.4, from: -30, to: 10 }), cover: false },
  { at: 24.4, graphic: driveCard },
  // A year later, his first car hit the road.
  { set: 'factory', at: 25.9, tr: ['zoom', .3], A: [[-7, 3.2, 5], [0, .8, -3], 50], B: [[7, 3.2, 5], [0, .8, -3], 50], cover: false },
  // His badge? A raging bull, against Ferrari's prancing horse.
  { at: 27.9, graphic: badgeCard },
  // And those tractors? You can still buy one today.
  { set: 'yard', at: 30.9, tr: ['whip', .28], ...S.cam.spin({ target: [0, H, -1.8], yaw: 0, d: 4.4 }), cover: false },
  { at: 31.8, graphic: stillCard },
  // So every Lamborghini on the road started with → back to the office, like the first shot
  { set: 'office', at: 33.1, tr: ['dissolve', .3], A: [[-1.1 - .15 * 4.4 / 1.0129, H + .06 * 4.4 / 1.0129, -1.6 + 4.4 / 1.0129], F0, 40], B: [[-1.1 - .15 * 6.2 / 1.0129, H + .06 * 6.2 / 1.0129, -1.6 + 6.2 / 1.0129], F0, 40], speed: 1, cover: false },
];
export const tags = [[16.9, 18.0, 'ENZO FERRARI', 'Maranello']];
export const sfx = S => [
  [.2, 'whoosh', .6], [1.3, 'gasp', .6], [3.0, 'impact', .7], [5.8, 'coins', .6], [7.0, 'honk', .6], [8.6, 'scratch', .6],
  [9.1, 'clink', .6], [10.7, 'gasp', .7], [11.4, 'stamp', .7], [13.3, 'ding', .6], [15.2, 'register', .8], [15.6, 'thud', .7], [16.2, 'steps:wood', .6, 1.2],
  [17.6, 'riser', .5], [19.4, 'laugh', .7], [20.3, 'impact', .7], [21.2, 'paper', .5], [22.4, 'hit', .4], [26.0, 'whoosh', .7], [26.6, 'honk', .5],
  [28.5, 'hit', .6], [30.0, 'gallop', .5], [31.0, 'boing', .5], [32.0, 'stamp', .7], [33.2, 'swell', .5],
];
export const music = { era: 'jazz', moods: [[0, 'tense'], [3.5, 'warm'], [9.0, 'tense'], [17.6, 'tense'], [21.0, 'big'], [30.9, 'bright']], hits: [20.3] };
