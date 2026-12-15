// "Corn Flakes Were an Accident" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 9.
// The hook: corn flakes were an accident; Dr. John Kellogg's health spa in Battle Creek (1894) and its bland food;
// his brother Will in the kitchen; cooked wheat left out overnight, rolled anyway → the first flakes; patients love
// them; Will tries corn; John refuses sugar, Will adds it; 1906 Will's own company, his signature on every box (shown
// as a plain scribble, the real signature logo is never drawn); the brothers sue over their own name; Will wins; loop.
//
// Facts (two sources each): Dr. John Harvey Kellogg ran the Battle Creek Sanitarium, a famous health spa, with a
// plain diet; in 1894 he and his younger brother Will Keith Kellogg left cooked wheat out, rolled it anyway and got
// flakes (Granose), the first flaked cereal; patients loved them; Will switched to corn; John objected to adding
// sugar; in 1906 Will founded the Battle Creek Toasted Corn Flake Company and put his signature on every box ("none
// genuine without this signature"); the brothers sued each other over the use of the Kellogg name and Will won.
// Sources: History Today; NPR (Howard Markel, "The Kelloggs"); MIT Lemelson; USC Scalar cereal history; Bentley
// Historical Library.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'Corn Flakes Were an Accident', slug: 'corn-flakes-o3d', voice: 'voice.mp3', duration: 31.31,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /corn|flakes|accident|1894|kellogg|bland|will|wheat|first|loved|sugar|1906|sued|won/i,
  hook: 'CORN FLAKES WERE AN ACCIDENT', hookB: 'THE KELLOGG BROTHERS SUED EACH OTHER',
  rehook: [19.2, 'BUT THEN…'],
  pops: [[2.3, '1894', 1.0], [21.9, '1906', 1.0]],
  freeze: [[2.6, 'DR. JOHN KELLOGG', 'ran the health spa', 1.0], [8.9, 'WILL KELLOGG', 'his little brother', 1.0]],
  fx: [[7.6, 'shake', .3], [15.3, 'sparkle', .5], [28.6, 'stamp:WILL WINS', .6]],
  waitFor: [10.5, 15.5, 'WAIT FOR IT'],
  sources: [[2.3, 'History Today · MIT Lemelson'], [14.7, 'NPR (Howard Markel)'], [26.4, 'USC Scalar · Bentley Library']],
  series: 'BRAND ORIGINS', part: 9,
  cameo: { set: 'kitchen', pos: [3.6, 0, -2.8], h: .6 },
  question: 'Team John (no sugar) or Team Will (sugar)?',
  description: 'In 1894 the Kellogg brothers left a batch of cooked wheat out at their health spa, rolled it anyway — and got the first flakes. Will added sugar, John hated it, and the brothers ended up suing each other over their own last name.',
  thumbText: 'AN ACCIDENT', thumbAt: .9,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a5a3a', '#c89a40'], paletteStrength: .16,
};

const JOHN = { jacket: '#f4f0e6', inner: '#f4f0e6', tie: '#1d1d1d', hair: '#f0ece4', beard: '#f0ece4', glasses: true, skin: '#f0c8a0', face: 'long' };
const WILL = { jacket: '#3a3a3a', inner: '#f4f0e6', tie: '#8e2a30', hair: '#8a8a8a', mustache: true, skin: '#f0c8a0', face: 'wide' };
const PATIENT = i => ({ jacket: ['#e8e4dc', '#d8d0c8', '#e4dad0'][i], inner: '#f4f0e6', hair: ['#6a4a2a', '#c8a060', '#3a2a20'][i], skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i] });

const bowlCard = card({ bg: '#c8d8e8', title: 'CORN FLAKES', sub: 'AN ACCIDENT', draw: OBJ.cerealBowl });
const potCard = card({ bg: '#e9dfc8', title: 'COOKED WHEAT', sub: 'LEFT OUT ALL NIGHT', draw: OBJ.wheatPot, st: 'FORGOTTEN' });
const flakeCard = card({ bg: '#f2ead8', title: 'THE FIRST FLAKES', sub: 'ROLLED, THEN TOASTED', draw: OBJ.cerealBowl, st: 'EUREKA', stampColor: '#2a7a3a' });
const sugarCard = versus({ title: 'SUGAR?', a: ['JOHN', 'NO!', '#3a5a3a'], b: ['WILL', 'YES!', '#8e2a30'] });
const boxCard = (g, w, h, u) => { card({ bg: '#e9dfc8', title: '1906: HIS OWN COMPANY', sub: 'HIS SIGNATURE ON EVERY BOX' })(g, w, h, u);
  g.save(); g.translate(w / 2, h * .57); const k = Math.min(1, u / .35); g.scale(k, k); g.fillStyle = '#e8b040'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.rect(-w * .2, -h * .16, w * .4, h * .32); g.fill(); g.stroke();
  g.fillStyle = '#f4ead0'; g.fillRect(-w * .16, -h * .12, w * .32, h * .09); g.strokeRect(-w * .16, -h * .12, w * .32, h * .09); g.fillStyle = INK; g.font = `${h * .028}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('CORN FLAKES', 0, -h * .065);
  const p = Math.min(1, Math.max(0, (u - .4) / .8)); g.strokeStyle = '#2a2a6a'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 40 * p; i++) { const x = -w * .14 + i * w * .007, y = h * .06 + Math.sin(i * .9) * h * .018; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); };
const courtCard = versus({ title: 'BROTHER vs BROTHER', a: ['JOHN', 'SUES', '#3a5a3a'], b: ['WILL', 'SUES', '#8e2a30'] });

export const sets = {
  spa: (W, S) => W.room({ w: 14, d: 10, h: 6, wallTex: 'plaster', wall: '#e8e4dc', floor: 'tiles', floorOpts: { color: '#f4f4f0', color2: '#c8c8c0' }, window: 'day', lamp: true, grade: ['#a0c0e0', .1],
    props: [['table', [-2.4, 0, -2.4]], ['table', [2.4, 0, -2.4]], ['chair', [-2.4, 0, -1.6]], ['chair', [2.4, 0, -1.6]], ['plant', [-5.4, 0, -4]], ['sign', [0, 3.4, -4.6], { text: 'BATTLE CREEK SANITARIUM' }]],
    crowds: [{ center: [0, 0, -2.6], n: 6, spread: [8, 1.2], era: '1860s', h: 2.2, exprs: ['tired', 'sad', 'disgust', 'tired'], cheer: [[16.6, 18]] }],
    people: [{ who: JOHN, pos: [0, 0, -1.2], h: 2.4, act: t => ({ expr: t < 7 ? 'proud' : t < 16.5 ? 'smug' : t < 19.3 ? 'happy' : 'angry', arm: t < 7 ? 'present' : t < 19.3 ? 'hips' : 'point', hold: t > 7 && t < 9 ? 'cup' : undefined, react: [[19.7, 'shake']] }) }] }),
  kitchen: (W, S) => W.room({ w: 9, d: 7, h: 4, wallTex: 'tiles', wall: '#e8e0d0', floor: 'tiles', floorOpts: { color: '#f0ece4', color2: '#2a2a2a', n: 8 }, window: 'snownight', lamp: true, grade: ['#ffb060', .1],
    props: [['table', [0, 0, -2.2]], ['shelf', [-3.2, 0, -2.8]], ['barrel', [3, 0, -2]], ['candle', [.8, 1.0, -2.2]], ['frame', [0, 2.6, -3.4], { w: 1.2, h: .9, draw: potCard }]],
    people: [{ who: WILL, pos: [-.8, 0, -1.4], h: 2.4, act: t => ({ expr: t < 12.6 ? 'tired' : t < 14.7 ? 'think' : t < 18.5 ? 'starstruck' : 'smug', arm: t < 12.6 ? 'hang' : t < 14.7 ? 'paint' : t < 18.5 ? 'cheer' : 'hips', hold: t > 12.6 && t < 14.7 ? 'brush' : undefined, react: [[14.9, 'jump'], [18.6, 'hop']] }) },
      { who: JOHN, pos: [1.2, 0, -1.6], h: 2.4, act: t => ({ hide: t < 19, expr: 'angry', arm: 'point', bubble: t > 19.6 && t < 20.6 ? { text: 'No sugar!', kind: 'shout' } : null }) }] }),
  plant: (W, S) => W.room({ w: 16, d: 12, h: 7, wallTex: 'brick', wall: '#8a5a3a', floor: 'planks', window: 'day', lamp: true,
    props: [['model', [0, 0, -4.4], { name: 'conveyor', scale: 1.2 }], ['crate', [-4.6, 0, -2]], ['crate', [-4.6, .7, -2]], ['crate', [4.6, 0, -2]], ['billboard', [0, 0, -5.6], { draw: boxCard }]],
    crowds: [{ center: [0, 0, -3], n: 5, spread: [8, 1], era: '1860s', h: 2.2, exprs: ['happy', 'determined', 'smile'] }],
    people: [{ who: WILL, pos: [0, 0, -1.2], h: 2.4, act: t => ({ expr: 'proud', arm: t < 25 ? 'present' : 'paint', hold: t > 25 ? 'pen' : undefined, react: [[22.0, 'jump']] }) }] }),
  court: (W, S) => LIB.office1930(W, { wall: '#c8b890', props: [['table', [0, 0, -3]], ['shelf', [-4, 0, -3.6]], ['books', [0, 1.0, -3]]],
    people: [{ who: JOHN, pos: [-1.3, 0, -1.4], h: 2.4, act: t => ({ expr: t < 28.3 ? 'furious' : 'cry', arm: t < 28.3 ? 'point' : 'facepalm', turn: .5 }) },
      { who: WILL, pos: [1.3, 0, -1.4], h: 2.4, act: t => ({ expr: t < 28.3 ? 'angry' : 'laugh', arm: t < 28.3 ? 'point' : 'cheer', turn: -.5, react: [[28.6, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: bowlCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 20 ? 'suspicious' : 'smug', arm: 'chin' }) }] }),
};

const H = 1.5;
export const shots = S => [
  // Corn flakes were an accident.
  { at: 0, graphic: bowlCard },
  // You see, in 1894 Doctor John Kellogg ran a famous health spa in Battle Creek, Michigan.
  { set: 'spa', at: 1.4, tr: ['scroll', .9, '1894', 'BATTLE CREEK, MICHIGAN'], ...S.cam.drone({ points: [[0, 5, 7], [0, 3.6, 3.6], [0, 2.4, 1.4]], look: [0, 1.5, -1.6] }), cover: false },
  { set: 'spa', at: 3.6, ...S.cam.low({ target: [0, H, -1.2], yaw: 20, d: 3.2 }), cover: false },
  { set: 'spa', at: 5.0, ...S.cam.high({ target: [0, 1.2, -2.4], yaw: -20, d: 6 }), cover: false },
  // The food was bland. Very bland.
  { set: 'spa', at: 7.0, ...S.cam.side({ target: [0, H, -1.2], yaw: 35, d: 3.4 }), cover: false },
  { set: 'spa', at: 8.0, ...S.cam.wide({ target: [0, 1.3, -2.6], yaw: 0, d: 6 }), cover: false },
  // His little brother Will worked in the kitchen.
  { set: 'kitchen', at: 8.8, tr: ['whip', .28], ...S.cam.push({ target: [-.8, H, -1.4], d0: 5, d1: 3 }), cover: false },
  // One night they left a batch of cooked wheat sitting out.
  { set: 'kitchen', at: 10.5, ...S.cam.drone({ points: [[3, 3.4, 3], [1, 2.6, 1], [0, 2.4, -.6]], look: [0, 2.4, -3.4] }), cover: false },
  { at: 11.4, graphic: potCard },
  // Instead of throwing it away, they rolled it anyway.
  { set: 'kitchen', at: 12.6, ...S.cam.side({ target: [-.8, H, -1.4], yaw: -30, d: 3.2 }), cover: false },
  { set: 'kitchen', at: 13.8, ...S.cam.high({ target: [-.8, H, -1.4], yaw: 20, d: 3.6 }), cover: false },
  // Out came the first flakes ever.
  { at: 14.7, graphic: flakeCard },
  // Toast them, and patients loved them.
  { set: 'spa', at: 16.1, tr: ['whip', .28], ...S.cam.fpv({ target: [0, H, -2.6], yaw: 10, d: 5 }), cover: false },
  // Will tried corn. Even better.
  { set: 'kitchen', at: 17.6, tr: ['whip', .28], ...S.cam.crash({ target: [-.8, H, -1.4], dir: [-.1, .06, 1], d0: 4.6, d1: 2.2 }), cover: false },
  // But John refused to add sugar. Will added it anyway.
  { set: 'host', at: 19.2, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 19.9, graphic: sugarCard },
  { set: 'kitchen', at: 21.0, ...S.cam.ots({ over: [1.2, 1.9, -1.6], at: [-.8, H, -1.4], side: 1 }), cover: false },
  // In 1906 he started his own cereal company and signed every box.
  { set: 'plant', at: 21.7, tr: ['scroll', .9, '1906', 'HIS OWN COMPANY'], ...S.cam.drone({ points: [[-8, 6, 9], [-3, 4, 4], [0, 2.4, 1.6]], look: [0, 1.6, -3] }), cover: false },
  { at: 24.0, graphic: boxCard },
  // The brothers even sued each other, over their own last name. But Will won.
  { set: 'court', at: 25.8, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.4], d0: 7, d1: 5 }), cover: false },
  { at: 26.8, graphic: courtCard },
  { set: 'court', at: 28.2, ...S.cam.crash({ target: [1.3, H, -1.4], dir: [.2, .06, 1], d0: 4.2, d1: 2.1 }), cover: false },
  // So every bowl you pour exists because → back to the bowl
  { at: 29.0, tr: ['dissolve', .3], graphic: bowlCard },
];
export const tags = [[25.8, 28.2, 'IN COURT', 'over the Kellogg name']];
export const sfx = S => [
  [.1, 'boing', .5], [.4, 'pop', .4], [1.5, 'paper', .5], [3.7, 'ding', .5], [7.6, 'thud', .5], [8.3, 'thud', .6], [8.9, 'whoosh', .5], [10.5, 'clock', .5],
  [11.5, 'creak', .5], [12.6, 'scratch', .5], [14.0, 'tick', .5], [14.8, 'chime', .7], [15.4, 'sparkle', .6], [16.2, 'crowd', .6], [16.8, 'cheer', .6], [17.9, 'pop', .6],
  [18.6, 'ding', .6], [19.2, 'riser', .5], [20.2, 'buzzer', .6], [21.0, 'pour', .6], [22.0, 'paper', .5], [24.4, 'pencil', .6], [25.8, 'gong', .6], [27.0, 'hit', .6], [28.6, 'stamp', .8], [29.1, 'swell', .5],
];
export const music = { era: 'ragtime', moods: [[0, 'bright'], [1.4, 'calm'], [10.5, 'tense'], [14.7, 'bright'], [19.2, 'tense'], [21.7, 'big'], [25.8, 'tense'], [28.3, 'bright']], hits: [14.8] };
