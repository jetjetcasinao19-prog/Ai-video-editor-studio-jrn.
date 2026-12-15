// "Adidas vs Puma: Brothers at War" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 5.
// The hook: two brothers who never made up; the laundry-room shoe workshop (1920s); Jesse Owens' four golds (1936,
// shown as a medal and a counter — Owens is not drawn as a character); the war and the air-raid remark (legend);
// the 1948 split; Adi keeps the factory (Adidas = Adi + Dassler); Rudi crosses the river (Ruda → Puma); the town
// picks sides, "the town of bent necks"; loop. No logo, stripe or cat emblem is drawn.
//
// Facts (two sources each): Adolf "Adi" and Rudolf "Rudi" Dassler made sports shoes together from the 1920s, first in
// their mother's laundry room in Herzogenaurach; Jesse Owens won four gold medals at the 1936 Olympics wearing Dassler
// shoes; the family legend says that during an air raid Adi called the bombers "dirty bastards" and Rudi thought he
// meant him — DISPUTED, so the script says "the story goes"; in 1948 they split: Adi kept the factory (Adidas, from
// Adi Dassler), Rudi set up across the Aurach river (Ruda, renamed Puma); the town took sides and became known as
// "the town of bent necks". Sources: Wikipedia "Dassler brothers feud"; History.com; Mental Floss; TIME; Fortune.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'Adidas vs Puma: Brothers at War', slug: 'adidas-puma-o3d', voice: 'voice.mp3', duration: 34.07,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /adidas|puma|brothers|never|1920s|1936|4|gold|war|him|1948|split|river|ruda|side|necks/i,
  hook: 'TWO BROTHERS. NEVER MADE UP.', hookB: 'ADIDAS AND PUMA ARE BROTHERS',
  rehook: [13.6, 'THE STORY GOES…'],
  pops: [[8.6, '1936', 1.0]],
  freeze: [[3.7, 'ADI & RUDI DASSLER', 'brothers, shoemakers', 1.1]],
  fx: [[11.4, 'sparkle', .5], [17.8, 'shake', .5], [19.0, 'punch', .3]],
  waitFor: [12.7, 17.8, 'WAIT FOR IT'],
  sources: [[3.4, 'History.com · TIME'], [10.4, 'Wikipedia: Dassler brothers feud'], [31.8, 'Mental Floss · Fortune']],
  series: 'BRAND ORIGINS', part: 5,
  cameo: { set: 'town', pos: [6, 0, -5], h: .6 },
  question: 'Adi or Rudi — which side of the river are you on?',
  description: 'Adi and Rudi Dassler made shoes together in their mother’s laundry room. Jesse Owens won four golds in them. Then a fight split the company in two: Adidas on one side of the river, Puma on the other.',
  thumbText: 'BROTHERS AT WAR', thumbAt: 1.4,
  palette: ['#1d1d22', '#2f5d8a', '#e2b64a', '#f4ead0', '#8e2a30', '#3a6a3a'], paletteStrength: .16,
};

const ADI = { jacket: '#2f4a6a', inner: '#f4f0e6', tie: '#1d1d1d', hair: '#3a2a20', skin: '#f0c8a0', face: 'long' };
const RUDI = { jacket: '#6a2a2a', inner: '#f4f0e6', tie: '#1d1d1d', hair: '#1d1816', skin: '#e8c098', face: 'wide', mustache: true };
const MOM = { jacket: '#5a4a5a', inner: '#e4dad0', hair: '#9a9a9a', skin: '#f0c8a0' };

const shoeCard = card({ bg: '#e9dfc8', title: 'DASSLER SHOES', sub: 'MADE IN A LAUNDRY ROOM', draw: OBJ.sneaker });
const medalCard = (g, w, h, u) => { card({ bg: '#2f5d8a', title: '1936 OLYMPICS', sub: 'JESSE OWENS: 4 GOLDS', color: '#f4ead0', subColor: GOLD, lines: false })(g, w, h, u);
  for (let i = 0; i < 4; i++) { const k = Math.min(1, Math.max(0, (u - i * .22) / .2)); if (!k) continue; g.save(); g.translate(w * (.2 + i * .2), h * .56); g.scale(k * .55, k * .55); OBJ.medal(g, w, h, u + i); g.restore(); }
  g.fillStyle = '#f4ead0'; g.font = `${h * .028}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('IN DASSLER SHOES', w / 2, h * .74); };
const splitCard = versus({ title: '1948: THE SPLIT', a: ['ADI', 'ADIDAS', '#2f5d8a'], b: ['RUDI', 'PUMA', '#8e2a30'] });
const nameCard = (g, w, h, u) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; const k = Math.min(1, u / .5);
  g.fillStyle = INK; g.font = `${h * .07}px "Archivo Black"`; g.font = `${h * .06}px "Archivo Black"`; g.fillText('ADI', w * (.5 - .22 * k), h * .45); g.fillText('DASSLER', w * (.5 + .14 * k), h * .45);
  if (u > .4) { g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.ellipse(w * .28, h * .43, w * .1, h * .05, 0, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(w * .5, h * .43, w * .08, h * .05, 0, 0, 6.3); g.stroke(); }
  if (u > .8) { g.fillStyle = '#2f5d8a'; g.font = `${h * .08}px "Archivo Black"`; g.fillText('ADI + DAS', w / 2, h * .6); } };

export const sets = {
  laundry: (W, S) => W.room({ w: 8, d: 6, h: 3.8, wallTex: 'plaster', wall: '#c8b8a0', floor: 'planks', window: 'day', lamp: true, grade: ['#ffb060', .12],
    props: [['table', [0, 0, -2.2]], ['barrel', [-2.8, 0, -2.4]], ['shelf', [2.8, 0, -2.6]], ['papers', [-.4, 1.0, -2.2]], ['frame', [0, 2.5, -2.9], { w: 1.1, h: .8, draw: shoeCard }]],
    people: [
      { who: ADI, pos: [-.9, 0, -1.4], h: 2.4, act: t => ({ expr: t < 2 ? 'angry' : t < 12.5 ? 'determined' : 'angry', arm: t < 12.5 ? 'paint' : 'point', hold: t < 12.5 ? 'shoe' : undefined, turn: t < 2 ? .6 : 0 }) },
      { who: RUDI, pos: [.9, 0, -1.4], h: 2.4, act: t => ({ expr: t < 2 ? 'furious' : t < 12.5 ? 'grin' : 'furious', arm: t < 2 ? 'hips' : t < 12.5 ? 'present' : 'point', hold: t > 2.3 && t < 12.5 ? 'SHOES' : undefined, turn: t < 2 ? -.6 : 0, react: [[.4, 'shake']] }) },
      { who: MOM, pos: [2.6, 0, -2.0], h: 2.2, act: t => ({ expr: t < 7 ? 'smile' : 'worried', arm: 'hold', hold: 'cup' }) },
    ] }),
  shelter: (W, S) => W.room({ w: 7, d: 5, h: 3, wallTex: 'stone', wall: '#5a5a5a', floor: 'stone', dark: 0x2a2a30, lamp: true, grade: ['#4060a0', .18],
    props: [['candle', [0, .9, -2]], ['table', [0, 0, -2]], ['crate', [-2.4, 0, -1.8]], ['sandbags', [2.4, 0, -2]]],
    people: [
      { who: ADI, pos: [-1.1, 0, -1.2], h: 2.4, act: t => ({ expr: t < 15.6 ? 'scared' : 'angry', arm: t < 15.6 ? 'cover' : 'up', bubble: t > 15.6 && t < 16.9 ? { text: 'Those dirty…!', kind: 'shout' } : null, look: [0, 3, 0] }) },
      { who: RUDI, pos: [1.1, 0, -1.2], h: 2.4, act: t => ({ expr: t < 16.9 ? 'scared' : 'suspicious', arm: t < 16.9 ? 'cover' : 'hips', react: [[17.1, 'doubletake']], pop: t > 17.2 && t < 18 ? '?' : undefined }) },
    ] }),
  town: (W, S) => W.outdoor({ sky: 'day', ground: 'cobble', town: 'old', townRadius: [16, 34], trees: 4, birds: true, water: { size: [60, 6], pos: [0, .02, -4], color: 0x3a6a8a },
    props: [['model', [0, 0, -4], { name: 'stone_bridge', scale: .4, rot: 1.57 }], ['sign', [-4.4, 0, -1.6], { text: 'ADIDAS SIDE' }], ['sign', [4.4, 0, -6.6], { text: 'PUMA SIDE' }], ['lamppost', [-2.6, 0, -1.2]]],
    crowds: [{ center: [-3.6, 0, -1.4], n: 5, spread: [3, 1], era: '1930s', h: 2.2, exprs: ['suspicious', 'angry', 'smug'] }, { center: [3.6, 0, -7], n: 5, spread: [3, 1], era: '1930s', h: 2.2, exprs: ['suspicious', 'angry', 'smug'] }],
    people: [
      { who: ADI, pos: [-1.8, 0, -1.6], h: 2.4, act: t => ({ expr: 'smug', arm: 'hips', hold: t > 20.3 && t < 23 ? 'MY FACTORY' : undefined }) },
      { who: RUDI, pos: [1.8, 0, -6.6], h: 2.4, act: t => ({ expr: t < 23 ? 'angry' : 'smug', arm: t > 24.6 ? 'present' : 'hang', hold: t > 24.3 && t < 25.5 ? 'RUDA' : t >= 25.5 ? 'PUMA' : undefined, ...W.walk(t, [[22.9, [1.8, -1.6]], [24.2, [1.8, -6.6]]]) }) },
    ] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: shoeCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 30 ? 'suspicious' : 'smug', arm: t > 32 ? 'point' : 'chin' }) }] }),
};

const H = 1.5, MID = [0, H, -1.4];
export const shots = S => [
  // Adidas and Puma? Two brothers who never made up.
  { set: 'laundry', at: 0, ...S.cam.crash({ target: MID, dir: [0, .06, 1], d0: 9, d1: 5.2, fov: 46 }), cover: false },
  { set: 'laundry', at: 1.0, ...S.cam.ots({ over: [-.9, 1.9, -1.4], at: [.9, H, -1.4], side: -1 }), cover: false },
  // You see, in the 1920s Adi and Rudi Dassler made sports shoes together, in their mother's laundry room in Germany.
  { set: 'laundry', at: 2.3, tr: ['scroll', .9, '1920s', 'GERMANY'], ...S.cam.drone({ points: [[0, 3.4, 4], [0, 2.8, 2.4], [0, 2.2, .8]], look: [0, 1.2, -2.2] }), cover: false },
  { set: 'laundry', at: 5.1, ...S.cam.side({ target: [-.9, H, -1.4], yaw: -30, d: 3.2 }), cover: false },
  { set: 'laundry', at: 6.5, ...S.cam.high({ target: [0, 1.2, -1.8], yaw: -20, d: 4.2 }), cover: false },
  // In 1936, Jesse Owens won 4 Olympic gold medals in their shoes.
  { at: 8.4, graphic: medalCard },
  { at: 10.9, graphic: shoeCard },
  // Then the war came.
  { set: 'shelter', at: 12.7, tr: ['flash', .3], ...S.cam.push({ target: MID, d0: 5, d1: 3.4 }), shake: [13.0, .8, .4], cover: false },
  // The story goes, during an air raid, Adi cursed the enemy planes, and Rudi thought he meant him.
  { set: 'host', at: 13.6, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'shelter', at: 14.8, tr: ['whip', .28], ...S.cam.crash({ target: [-1.1, H, -1.2], dir: [-.2, .05, 1], d0: 4, d1: 2 }), cover: false },
  { set: 'shelter', at: 16.8, ...S.cam.crash({ target: [1.1, H, -1.2], dir: [.2, .05, 1], d0: 3.6, d1: 1.9 }), cover: false },
  // In 1948 they split the company in two.
  { at: 17.8, graphic: splitCard },
  // Adi kept the factory and named it Adidas, Adi plus Dassler.
  { set: 'town', at: 20.3, tr: ['whip', .28], ...S.cam.low({ target: [-1.8, H, -1.6], yaw: 20, d: 3.4 }), cover: false },
  { at: 21.9, graphic: nameCard },
  // Rudi crossed the river and started Ruda. Then he renamed it Puma.
  { set: 'town', at: 23.0, ...S.cam.drone({ points: [[6, 6, 6], [3, 4, 0], [1, 3, -2.6]], look: [1.8, 1.2, -5] }), cover: false },
  { set: 'town', at: 24.8, ...S.cam.push({ target: [1.8, H, -6.6], dir: [-.2, .05, 1], d0: 5, d1: 3 }), cover: false },
  // The whole town picked a side. People checked your shoes before they talked to you.
  { set: 'town', at: 25.9, tr: ['zoom', .3], ...S.cam.drone({ points: [[-12, 16, 12], [0, 15, 8], [10, 14, 6]], look: [0, 0, -4] }), cover: false },
  { set: 'town', at: 27.7, ...S.cam.macro({ target: [-3.6, .25, -1.4], yaw: 10, d: 2.6 }), cover: false },
  // Herzogenaurach got a nickname, the town of bent necks.
  { at: 29.3, graphic: card({ bg: '#e9dfc8', title: 'HERZOGENAURACH', sub: '“THE TOWN OF BENT NECKS”', draw: OBJ.sneaker, st: 'LOOK DOWN' }) },
  // So pick your sneakers carefully. Because → back to the brothers facing off, like the first shot
  { set: 'laundry', at: 31.9, tr: ['dissolve', .3], ...S.cam.crash({ target: MID, dir: [0, .06, 1], d0: 9, d1: 6, fov: 42 }), cover: false },
];
export const tags = [[20.3, 23.0, 'ADI', 'kept the factory'], [23.0, 25.9, 'RUDI', 'across the river']];
export const sfx = S => [
  [.2, 'impact', .7], [1.0, 'thud', .6], [2.4, 'paper', .5], [5.3, 'tick', .5], [6.0, 'pencil', .5], [8.6, 'trumpet', .6], [10.3, 'ding', .5], [10.9, 'cheer', .6],
  [12.7, 'thunder', .8], [13.6, 'riser', .5], [15.0, 'impact', .6], [15.8, 'scratch', .6], [17.1, 'gasp', .7], [18.0, 'stamp', .8], [19.0, 'hit', .7],
  [20.4, 'door', .5], [22.1, 'pencil', .5], [23.2, 'steps:stone', .6, 1.2], [25.6, 'ding', .6], [26.0, 'crowd', .6], [28.0, 'whoosh', .5], [29.4, 'paper', .5], [30.6, 'stamp', .7], [32.0, 'swell', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [2.3, 'warm'], [8.4, 'big'], [12.7, 'tense'], [20.3, 'warm'], [25.9, 'bright']], hits: [17.8] };
