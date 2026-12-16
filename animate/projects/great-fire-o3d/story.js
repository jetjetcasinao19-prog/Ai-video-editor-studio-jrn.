// "The Great Fire of London Started in a Bakery" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 9.
// 2 Sept 1666: Thomas Farriner, the king's baker, goes to bed with his oven not fully out; ~1 a.m. his family wakes
// to smoke and escapes over the roof; their maid dies (the first recorded victim); tightly packed timber houses, a dry
// summer, a strong east wind; Lord Mayor Bloodworth dismisses it; four days later most of the City is gone, ~100,000
// homeless; in 1986 London's bakers formally apologized; loop. Handled with care: the maid is mentioned, not shown.
//
// Facts (two sources each): London Museum; Royal Museums Greenwich; The Gazette; History.com; History Hit;
// Wikipedia "Thomas Farriner". Bakers' 1986 apology: History.com; Bakers' Company plaque erected 1986.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'The Great Fire of London Started in a Bakery', slug: 'great-fire-o3d', voice: 'voice.mp3', duration: 31.16,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /great|fire|london|bakery|1666|farriner|baker|king|oven|smoke|roof|wooden|dry|wind|flames|lord|mayor|nothing|four|days|gone|100,000|homes|1986|apologized|320/i,
  hook: 'LONDON BURNED', hookB: 'BECAUSE OF A BAKERY',
  rehook: [13.8, 'THEN THE WIND CAME'],
  pops: [],
  freeze: [[4.4, 'T. FARRINER', 'baker to the king', 1.0]],
  fx: [[18.5, 'stamp:NOT WORRIED', .5], [28.2, 'stamp:SORRY', .5]],
  waitFor: [9.2, 25.7, 'WAIT FOR IT'],
  sources: [[2.8, 'London Museum'], [18.5, 'The Gazette'], [26.3, 'History.com']],
  series: 'HISTORY’S STRANGEST', part: 9,
  cameo: { set: 'lane', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Should the bakers have said sorry?',
  description: 'On September 2, 1666, the king’s baker went to bed without putting out his oven. Four days later most of London was gone and about 100,000 people were homeless. London’s bakers finally apologized — in 1986.',
  thumbText: 'LONDON BURNED FROM A BAKERY', thumbAt: 1.0,
  palette: ['#1d2a3a', '#e8402e', '#e2b64a', '#f4ead0', '#5a4a3a', '#2f3a6a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const BAKER = { jacket: '#f4f0e6', inner: '#f4f0e6', hat: 'cap', hatColor: '#f4f0e6', mustache: true, hair: '#5a3a22', skin: '#f0c8a0', face: 'wide' };
const FAM = i => ({ jacket: ['#8e2a30', '#3a5a3a'][i], inner: '#e8dcc0', dress: i === 0, robe: i === 0 ? 190 : undefined, hair: ['#c8702a', '#5a3a22'][i], skin: '#f0d0b0' });
const MAYOR = { jacket: '#8e2a30', inner: '#f4f0e6', robe: 190, cape: '#5a1a2a', hat: 'tophat', hatColor: '#1d1d1d', hair: '#9a9a9a', mustache: true, skin: '#f0c8a0', face: 'wide' };
const MODERN = i => ({ jacket: '#f4f0e6', inner: '#f4f0e6', hat: 'cap', hatColor: '#f4f0e6', hair: ['#3a2a20', '#c8a060', '#1d1816'][i], skin: ['#f0c8a0', '#e8c098', '#a8743a'][i] });
const flames = (from, xs) => ({ name: 'fl', w: 14, h: 6, frame: false, live: true, pos: [0, 3, -6], draw: (g, w, h, t) => { if (t < from) return; const k = Math.min(1, (t - from) / 3); xs.forEach((x, i) => { g.save(); g.translate(w * x, h * .75); const s = (.9 + k * 1.6) * (1 + Math.sin(t * 7 + i) * .08); g.scale(s, s); HK.flame(g, w * .22, h, t + i); g.restore(); }); } });

const openCard = card({ bg: '#e9dfc8', title: 'THE GREAT FIRE', sub: 'STARTED IN A BAKERY', draw: HK.bread });
const whyCard = (g, w, h, u) => { card({ bg: '#2f3a5a', title: 'PERFECT FOR FIRE', sub: 'LONDON, 1666', color: '#f4ead0', subColor: GOLD, lines: false })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`;
  ['WOODEN HOUSES', 'DRY SUMMER', 'STRONG WIND'].forEach((t, i) => { if (u * 3 > i) { g.fillStyle = i === 2 ? GOLD : '#f4ead0'; g.fillText(t, w / 2, h * (.46 + i * .08)); } }); };
const lossCard = versus({ title: 'FOUR DAYS LATER', a: ['THE CITY', 'MOSTLY GONE', '#8e2a30'], b: ['HOMELESS', '~100,000', '#5a4a3a'] });
const sorryCard = versus({ title: 'THE APOLOGY', a: ['THE FIRE', '1666', '#8e2a30'], b: ['THE SORRY', '1986', '#2f5d8a'] });

export const sets = {
  bakery: (W, S) => W.room({ w: 9, d: 7, h: 4, wall: '#a8805a', wallTex: 'brick', floor: 'planks', window: 'night', lamp: true, grade: ['#ff8040', .18], props: [['fireplace', [0, 0, -3]], ['table', [2.6, 0, -2]], ['shelf', [-3, 0, -3]], ['candle', [2.6, 1, -2]]],
    cards: [{ w: 1.2, h: 1.2, frame: false, live: true, pos: [0, .9, -2.1], draw: C((g, w, h, t) => HK.flame(g, w * (t < 9 ? .35 : 1), h, t)) }],
    people: [{ who: BAKER, pos: [-1.4, 0, -1.6], h: 2.4, act: t => ({ expr: t < 7.8 ? 'tired' : t < 9.2 ? 'sleepy' : 'shock', arm: t < 7.8 ? 'hold' : t < 9.2 ? 'droop' : 'cover', hold: t < 7.8 ? HD(HK.bread, 120) : undefined, hide: t > 7.9 && t < 9.2 }) }] }),
  lane: (W, S) => LIB.street1860(W, { sky: 'night', traffic: [], walkers: [], grade: ['#ff6020', .25], cards: [flames(11.0, [.2, .45, .7, .9])], props: [['sign', [-2.4, 0, -2.4], { text: 'PUDDING LANE' }]],
    people: [{ who: BAKER, pos: [-1, 0, -1.6], h: 2.4, act: t => ({ expr: 'scared', arm: 'cover', react: [[11.6, 'jump']] }) }, ...[0, 1].map(i => ({ who: FAM(i), pos: [.8 + i * 1.4, 0, -1.8], h: 2.1, act: t => ({ expr: 'scared', arm: 'cover' }) }))] }),
  mayor: (W, S) => LIB.street1860(W, { sky: 'night', traffic: [], walkers: [], grade: ['#ff6020', .2], cards: [flames(17, [.85])],
    people: [{ who: MAYOR, pos: [0, 0, -1.6], h: 2.5, act: t => ({ expr: 'smug', arm: 'shrug', bubble: t > 19.8 && t < 21.2 ? { text: 'Pish!', kind: 'speech' } : null }) }] }),
  ruins: (W, S) => LIB.street1860(W, { sky: 'golden', traffic: [], walkers: [], grade: ['#504040', .35], cards: [flames(0, [.15, .5, .8])],
    crowds: [{ center: [0, 0, -2], n: 8, spread: [8, 1.6], era: '1860s', h: 2.1, exprs: ['sad', 'cry', 'tired'], cheer: [] }] }),
  modern: (W, S) => LIB.modernCity(W, { props: [['sign', [2.6, 0, -2.4], { text: 'PUDDING LANE' }]],
    people: [...[0, 1, 2].map(i => ({ who: MODERN(i), pos: [-1.8 + i * 1.8, 0, -1.6], h: 2.3, act: t => ({ expr: ['embarrassed', 'smile', 'embarrassed'][i], arm: i === 1 ? 'hold' : 'present', hold: i === 1 ? HD(HK.bread, 120) : undefined }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The Great Fire of London started in a bakery.
  { at: 0, graphic: openCard },
  // You see, on September 2nd, 1666, Thomas Farriner, baker to the king, went to bed.
  { set: 'bakery', at: 2.2, tr: ['scroll', .9, 'SEPT 2, 1666', 'LONDON'], ...S.cam.push({ target: [-1.4, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { set: 'bakery', at: 5.5, ...S.cam.side({ target: [-1.4, H, -1.6], yaw: 30, d: 3.4 }), cover: false },
  // But his oven wasn't fully out.
  { set: 'bakery', at: 7.9, ...S.cam.crash({ target: [0, 1, -2.1], dir: [.1, .1, 1], d0: 4, d1: 2.4 }), cover: false },
  // Around 1 a.m., his family woke up to smoke. They escaped across the roof.
  { set: 'lane', at: 9.2, tr: ['whip', .28], ...S.cam.low({ target: [0, H, -1.6], yaw: 15, d: 4.4 }), cover: false },
  { set: 'lane', at: 11.5, ...S.cam.high({ target: [0, 2, -4], yaw: 10, d: 9 }), cover: false },
  // Their maid didn't make it.
  { set: 'host', at: 12.8, tr: ['dissolve', .3], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 3 }), grade: ['#506080', .3], cover: false },
  // London's streets were packed with wooden houses after a dry summer. A strong wind pushed the flames.
  { set: 'lane', at: 13.8, tr: ['whip', .28], ...S.cam.orbit({ target: [0, 2, -4], r: 8, from: 30, to: -10 }), cover: false },
  { at: 15.3, graphic: whyCard },
  // The Lord Mayor took one look and said it was nothing to worry about.
  { set: 'mayor', at: 18.5, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 5, d1: 3 }), cover: false },
  // Four days later, most of the city was gone. About 100,000 people lost their homes.
  { set: 'ruins', at: 21.4, tr: ['dissolve', .3], ...S.cam.drone({ points: [[0, 9, 12], [0, 6, 7], [0, 3, 3]], look: [0, 1.4, -3] }), cover: false },
  { at: 23.3, graphic: lossCard },
  // And in 1986, London's bakers finally apologized. 320 years later.
  { set: 'modern', at: 25.7, tr: ['scroll', .9, '1986', 'LONDON'], ...S.cam.low({ target: [0, H, -1.6], yaw: 15, d: 5 }), cover: false },
  { at: 28.2, graphic: sorryCard },
  // So remember, → back to the opening card
  { at: 30.4, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[9.4, 11.5, 'THE FARRINERS', 'escaped over the roof']];
export const sfx = S => [
  [.1, 'bells', .5], [2.3, 'clock', .4], [5.6, 'creak', .4], [8.0, 'swell', .4], [9.3, 'gasp', .6], [11.6, 'thud', .4], [12.9, 'swell', .3], [13.9, 'riser', .5], [15.4, 'pop', .5],
  [16.9, 'pop', .5], [18.4, 'pop', .5], [18.6, 'stamp', .5], [21.5, 'bells', .4], [23.4, 'stamp', .5], [25.8, 'paper', .4], [28.3, 'stamp', .6], [30.5, 'bells', .5],
];
export const music = { era: 'baroque', moods: [[0, 'tense'], [2.2, 'calm'], [9.2, 'tense'], [12.8, 'calm'], [13.8, 'big'], [21.4, 'calm'], [25.7, 'bright'], [30.4, 'tense']], hits: [9.3] };
