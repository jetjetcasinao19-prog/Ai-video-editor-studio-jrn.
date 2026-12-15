// "Coke Sold 9 Drinks a Day" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 6.
// The hook: nine drinks a day, a whole first year; Pemberton's wine tonic sold as medicine (Atlanta, 1886); Atlanta
// bans alcohol; the new syrup in a brass kettle in his backyard; May 8 at Jacobs' Pharmacy, 5 cents a glass; the
// bookkeeper names it and writes the name by hand (shown as plain words, the real script logo is never drawn);
// year one: 9 a day, $50; Pemberton sells out and dies in 1888; today almost 2 billion a day; loop. No logo is drawn.
//
// Facts (two sources each): John Pemberton, an Atlanta pharmacist, sold "Pemberton's French Wine Coca" as a nerve
// tonic; Atlanta passed prohibition in 1886; he made a non-alcoholic syrup in a brass kettle in his backyard and on
// May 8, 1886 took it to Jacobs' Pharmacy, where it was sold mixed with carbonated water for 5 cents a glass; his
// bookkeeper Frank Robinson named it and wrote the name; first-year sales averaged 9 drinks a day, about $50 in
// total; Pemberton sold his remaining interest in 1888 and died that August; the company says about 1.9 billion
// drinks a day are now sold. Sources: The Coca-Cola Company history pages; EBSCO; MIT Lemelson; Atlanta Magazine;
// TodayIFoundOut.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'Coke Sold 9 Drinks a Day', slug: 'coca-cola-o3d', voice: 'voice.mp3', duration: 33.14,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /9|coca-cola|first|1886|medicine|banned|kettle|5|50|sad|1888|died|never|2|billion/i,
  hook: '9 DRINKS A DAY', hookB: "COKE'S TERRIBLE FIRST YEAR",
  rehook: [23.2, 'THE SAD PART'],
  pops: [[3.6, '1886', 1.1], [24.5, '1888', 1.0]],
  freeze: [[5.8, 'JOHN PEMBERTON', 'Atlanta pharmacist', 1.0]],
  fx: [[9.3, 'stamp:BANNED', .5], [22.3, 'money', .5], [31.0, 'confetti', .6]],
  waitFor: [13.4, 21.7, 'HOW MANY SOLD?'],
  sources: [[3.6, 'The Coca-Cola Company'], [21.2, 'Coca-Cola Co. · EBSCO'], [24.5, 'MIT Lemelson Center']],
  series: 'BRAND ORIGINS', part: 6,
  cameo: { set: 'pharmacy', pos: [-4.4, 0, -3.2], h: .6 },
  question: 'Would you have bought the whole company for $1,750?',
  description: 'In 1886, Atlanta pharmacist John Pemberton made a new syrup in a brass kettle and sold it at Jacobs’ Pharmacy for 5 cents a glass. Year one: about 9 drinks a day. He sold out in 1888 and never saw what came next.',
  thumbText: '9 DRINKS A DAY', thumbAt: 1.2,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a5a3a', '#5a3a2a'], paletteStrength: .16,
};

const PEM = { jacket: '#3a2a20', inner: '#f4f0e6', tie: '#1d1d1d', beard: '#9a9a90', mustache: true, hair: '#9a9a90', skin: '#f0c8a0', face: 'long' };
const BOOK = { jacket: '#4a4a3a', inner: '#f4f0e6', tie: '#8e2a30', glasses: true, hair: '#6a4a2a', skin: '#f0c8a0' };
const CLERK = { jacket: '#f4f0e6', inner: '#f4f0e6', tie: '#1d1d1d', hair: '#3a2a20', skin: '#f0c8a0', mustache: true };

const tallyCard = (g, w, h, u) => { card({ bg: '#e9dfc8', title: 'YEAR ONE', sub: 'ABOUT 9 DRINKS A DAY' })(g, w, h, u);
  for (let i = 0; i < 9; i++) { const k = Math.min(1, Math.max(0, (u - i * .09) / .15)); if (!k) continue; g.save(); g.translate(w * (.22 + (i % 5) * .14), h * (.47 + Math.floor(i / 5) * .16)); g.scale(k * .32, k * .32); OBJ.glass(g, w, h, u); g.restore(); } };
const tonicCard = card({ bg: '#5a2a2a', title: 'FRENCH WINE COCA', sub: 'SOLD AS MEDICINE', color: '#f4ead0', subColor: GOLD, draw: OBJ.jug, lines: false });
const kettleCard = card({ bg: '#c8d8b0', title: 'A BRASS KETTLE', sub: 'IN HIS BACKYARD', draw: OBJ.kettle });
const glassCard = card({ bg: '#e9dfc8', title: 'SYRUP + SODA WATER', sub: '5 CENTS A GLASS', draw: OBJ.glass, st: '5¢' });
const nameCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'HIS BOOKKEEPER', sub: 'NAMED IT AND WROTE IT BY HAND' })(g, w, h, u);
  const k = Math.min(1, u / 1.0); g.save(); g.translate(w / 2, h * .55); g.fillStyle = INK; g.font = `italic ${h * .06}px Georgia, serif`; g.textAlign = 'center'; const s = 'Coca-Cola'; const tw = g.measureText(s).width;
  g.save(); g.beginPath(); g.rect(-tw / 2, -h * .08, tw * k, h * .12); g.clip(); g.fillText(s, 0, 0); g.restore();
  g.translate(-tw / 2 + tw * k, -h * .01); g.rotate(.6); g.fillStyle = '#5a3a2a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-6, -h * .09, 12, h * .09); g.fill(); g.stroke(); g.restore(); };
const yearCard = versus({ title: 'YEAR ONE TOTAL', a: ['PER DAY', '9 DRINKS', '#3a5a3a'], b: ['ALL YEAR', '$50', '#8e2a30'] });
const todayCard = versus({ title: 'TODAY', a: ['1886', '9 A DAY', '#5a4a3a'], b: ['NOW', '~2 BILLION', '#8e2a30'] });

export const sets = {
  pharmacy: (W, S) => W.room({ w: 11, d: 8, h: 4.6, wallTex: 'wallpaper', wall: '#7a3b32', floor: 'tiles', floorOpts: { color: '#f0ece4', color2: '#2a2a2a', n: 8 }, window: 'day', lamp: true, grade: ['#ffb060', .12],
    props: [['counter', [0, 0, -2.6]], ['shelf', [-3.6, 0, -3.4]], ['shelf', [3.6, 0, -3.4]], ['stool', [-1.2, 0, -1.6]], ['stool', [1.2, 0, -1.6]], ['bottle', [.6, 1.06, -2.6]], ['sign', [0, 2.6, -3.6], { text: "JACOBS' PHARMACY" }],
      ['frame', [-2.4, 2.8, -3.9], { w: 1.1, h: .8, draw: glassCard }]],
    people: [{ who: PEM, pos: [-.6, 0, -1.2], h: 2.4, act: t => ({ expr: t < 2.3 ? 'sad' : t < 18 ? 'proud' : t < 22.8 ? 'worried' : 'sad', arm: t < 2.3 ? 'droop' : t < 18 ? 'present' : 'hang', hold: t > 13.4 && t < 15.6 ? 'SYRUP' : undefined, react: [[.6, 'shake'], [16.0, 'hop']] }) },
      { who: CLERK, pos: [.9, 0, -3.1], h: 2.3, act: t => ({ expr: t < 16 ? 'smile' : 'grin', arm: t > 15.9 && t < 18 ? 'drink' : 'hold', hold: 'glass', react: [[17.4, 'nod']] }) },
      { who: BOOK, pos: [2.6, 0, -1.6], h: 2.3, act: t => ({ expr: t > 18 && t < 20.3 ? 'proud' : 'smile', arm: t > 18 && t < 20.3 ? 'paint' : 'hang', hold: 'pen', react: [[18.6, 'hop']] }) }] }),
  street: (W, S) => LIB.street1860(W, { props: [['lamppost', [-3, 0, -1]], ['sign', [2.4, 0, -2], { text: 'NO ALCOHOL', bg: '#e8c8a8' }], ['barrel', [-1.8, 0, -1.6]]],
    people: [{ who: PEM, pos: [0, 0, -1.8], h: 2.4, act: t => ({ expr: t < 9.3 ? 'smug' : 'shock', arm: t < 9.3 ? 'present' : 'facepalm', hold: t < 9.3 ? 'TONIC' : undefined, react: [[9.4, 'doubletake']] }) }] }),
  yard: (W, S) => W.outdoor({ sky: 'golden', ground: 'grass', town: '1860s', townRadius: [14, 30], trees: 6, birds: true, smoke: [[0, 1.2, -2.6]],
    props: [['fence', [-4, 0, -4]], ['table', [0, 0, -2.6]], ['billboard', [3.4, 0, -4.4], { draw: kettleCard }], ['barrel', [2.4, 0, -1.6]]],
    people: [{ who: PEM, pos: [-.8, 0, -1.8], h: 2.4, act: t => ({ expr: t < 11.6 ? 'think' : 'determined', arm: 'paint', hold: 'cup', react: [[12.4, 'nod']] }) }] }),
  city: (W, S) => LIB.modernCity(W, { crowds: [{ center: [0, 0, -1], n: 16, spread: [9, 3], era: 'modern', h: 2.2, exprs: ['happy', 'grin', 'smile', 'starstruck'], cheer: [[30.5, 32]] }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: tallyCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 24 ? 'sad' : 'deadpan', arm: 'hang' }) }] }),
};

const H = 1.5, PEM0 = [-.6, H, -1.2];
export const shots = S => [
  // 9 drinks a day. That was Coca-Cola's whole first year.
  { at: 0, graphic: tallyCard },
  { set: 'pharmacy', at: 1.0, tr: ['zoom', .3], ...S.cam.crash({ target: PEM0, dir: [.15, .06, 1], d0: 5.6, d1: 2.6, fov: 40 }), cover: false },
  // You see, in 1886 an Atlanta pharmacist named John Pemberton sold a wine tonic as medicine.
  { set: 'street', at: 2.6, tr: ['scroll', .9, '1886', 'ATLANTA'], ...S.cam.drone({ points: [[-8, 7, 10], [-3, 4, 5], [0, 2.4, 2]], look: [0, 1.6, -1.8] }), cover: false },
  { set: 'street', at: 4.8, ...S.cam.side({ target: [0, H, -1.8], yaw: -25, d: 3.4 }), cover: false },
  { at: 6.8, graphic: tonicCard },
  // Then Atlanta banned alcohol.
  { set: 'street', at: 8.7, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.8], dir: [-.2, .05, 1], d0: 4.6, d1: 2.2 }), cover: false },
  // So he made a new syrup without the wine, in a brass kettle in his backyard.
  { set: 'yard', at: 10.2, tr: ['zoom', .3], ...S.cam.drone({ points: [[4, 5, 6], [1, 3, 3], [0, 2.2, .8]], look: [-.4, 1.2, -2] }), cover: false },
  { at: 12.1, graphic: kettleCard },
  // On May 8, he carried a jug of it to Jacobs' Pharmacy.
  { set: 'pharmacy', at: 13.4, tr: ['door', .5], ...S.cam.follow({ from: [-3.6, 0, -1.2], to: [-.6, 0, -1.2], offset: [.4, 2, 5], look: [0, 1.4, 0] }), cover: false },
  { set: 'pharmacy', at: 14.9, ...S.cam.high({ target: [0, 1.4, -2.4], yaw: 15, d: 4.8 }), cover: false },
  // Mixed with soda water, 5 cents a glass.
  { set: 'pharmacy', at: 15.9, ...S.cam.side({ target: [.9, H, -3.1], yaw: -20, d: 3.6 }), cover: false },
  { at: 17.2, graphic: glassCard },
  // His bookkeeper named it, and wrote the name by hand.
  { at: 18.0, graphic: nameCard },
  // Year one? About 9 drinks a day. 50 dollars, total.
  { set: 'pharmacy', at: 20.3, tr: ['whip', .28], A: [[0, 3.8, 3.8], [0, 1.2, -2], 56], B: [[0, 3.2, 5.6], [0, 1.2, -2], 56], cover: false },
  { at: 21.9, graphic: yearCard },
  // But here's the sad part. In 1888, Pemberton sold his share and died that same year. He never saw what happened next.
  { set: 'host', at: 23.2, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'pharmacy', at: 24.3, tr: ['dissolve', .3], ...S.cam.pull({ target: PEM0, yaw: -10, d: 3 }), grade: ['#506080', .3], cover: false },
  { at: 26.3, graphic: card({ bg: '#e9dfc8', title: '1888', sub: 'HE SOLD HIS SHARE', draw: OBJ.jug, st: 'SOLD' }) },
  { set: 'pharmacy', at: 27.8, ...S.cam.high({ target: PEM0, yaw: 30, d: 4 }), grade: ['#506080', .35], cover: false },
  // Today, people drink almost 2 billion a day.
  { set: 'city', at: 29.6, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 14, 18], [0, 7, 9], [0, 3, 3]], look: [0, 1.6, -2] }), cover: false },
  { at: 30.7, graphic: todayCard },
  // And all of it started with → back to the nine glasses
  { at: 31.7, tr: ['dissolve', .3], graphic: tallyCard },
];
export const tags = [[13.4, 15.9, "JACOBS' PHARMACY", 'May 8, 1886'], [18.2, 20.2, 'FRANK ROBINSON', 'bookkeeper']];
export const sfx = S => [
  [.1, 'pop', .5], [.4, 'pop', .4], [.7, 'pop', .4], [1.0, 'impact', .6], [2.6, 'paper', .5], [5.8, 'ding', .5], [7.0, 'pour', .6], [9.3, 'stamp', .8],
  [10.3, 'whoosh', .6], [12.2, 'pour', .5], [13.4, 'door', .6], [15.0, 'clink', .6], [16.0, 'pour', .6], [17.3, 'register', .7], [18.1, 'pencil', .6],
  [20.4, 'clock', .5], [21.2, 'ding', .5], [22.3, 'coins', .6], [23.2, 'subdrop', .6], [26.4, 'paper', .6], [29.7, 'crowd', .6], [30.9, 'cheer', .7], [31.8, 'swell', .5],
];
export const music = { era: 'ragtime', moods: [[0, 'warm'], [8.7, 'tense'], [10.2, 'warm'], [13.4, 'bright'], [23.2, 'calm'], [29.6, 'big']], hits: [9.3] };
