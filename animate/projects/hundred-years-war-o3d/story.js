// "The Hundred Years' War Lasted 116 Years" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 10.
// 1337: Edward III of England claims the French crown; France refuses; on-and-off war across five generations, with
// long truces, the 1360 Treaty of Brétigny and a royal marriage (Richard II–Isabella, 1396); longbows, Agincourt
// (1415), Joan of Arc; 1453 French victory at Castillon; England keeps only Calais; the name was coined by
// 19th-century French historians and rounds down; loop. No battle wounds are shown: banners, bows and maps.
//
// Facts (two sources each): World History Encyclopedia; History.com; Britannica; Wikipedia.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: "The Hundred Years' War Lasted 116 Years", slug: 'hundred-years-war-o3d', voice: 'voice.mp3', duration: 31.01,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /hundred|years|war|116|1337|edward|england|rightful|king|france|disagreed|fought|five|generations|breaks|treaty|wedding|longbow|agincourt|joan|arc|1453|castillon|calais|name|historians|1800s|rounded/i,
  hook: 'THE HUNDRED YEARS’ WAR', hookB: 'LASTED 116 YEARS',
  rehook: [24.7, 'AND THE NAME?'],
  pops: [[2.0, '116', 1.0]],
  freeze: [[4.0, 'EDWARD III', 'King of England', 1.0], [18.8, 'JOAN OF ARC', 'age 17 at Orléans', 1.0]],
  fx: [[9.4, 'shake', .4], [22.3, 'confetti', .4], [30.0, 'stamp:ROUNDED DOWN', .5]],
  waitFor: [11.3, 24.7, 'WAIT FOR IT'],
  sources: [[3.3, 'World History Encyclopedia'], [19.6, 'Britannica'], [26.8, 'History.com']],
  series: 'HISTORY’S STRANGEST', part: 10,
  cameo: { set: 'field', pos: [5.4, 0, -4.4], h: .6 },
  question: 'What should they have called it?',
  description: 'In 1337 England’s king claimed the French crown. They fought on and off for five generations, through truces, a royal wedding, Agincourt and Joan of Arc, until 1453. That’s 116 years — the name was made up in the 1800s.',
  thumbText: 'THE 100 YEARS’ WAR WAS 116', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#2f3a6a', '#3a5a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const EDWARD = { jacket: '#8e2a30', inner: '#e2b64a', robe: 190, cape: '#8e2a30', hat: 'crown', hatColor: '#e2b64a', beard: '#c8a060', hair: '#c8a060', skin: '#f0c8a0', face: 'long' };
const PHILIP = { jacket: '#2f3a6a', inner: '#e2b64a', robe: 190, cape: '#2f3a6a', hat: 'crown', hatColor: '#e2b64a', beard: '#3a2a20', hair: '#3a2a20', skin: '#f0c8a0', face: 'wide' };
const EN = i => ({ jacket: '#8e2a30', inner: '#f4f0e6', hat: 'helmet', hatColor: '#9a9aa4', beard: i % 2 ? '#5a3a22' : undefined, skin: ['#f0c8a0', '#e8b890', '#f0d0b0'][i % 3] });
const FR = i => ({ jacket: '#2f3a6a', inner: '#e2b64a', hat: 'helmet', hatColor: '#9a9aa4', mustache: i % 2 === 0, skin: ['#f0c8a0', '#e8b890', '#f0d0b0'][i % 3] });
const JOAN = { jacket: '#9a9aa4', inner: '#2f3a6a', hair: '#5a3a22', bob: true, skin: '#f0d0b0' };
const PROF = i => ({ jacket: ['#2a2a30', '#5a3a2a'][i], inner: '#f4f0e6', tie: '#2f3a6a', hair: '#9a9a9a', glasses: i === 0, beard: i === 1 ? '#9a9a9a' : undefined, skin: '#f0c8a0' });
const flagEN = (g, w, h) => { g.fillStyle = '#8e2a30'; g.fillRect(0, 0, w, h); g.fillStyle = '#e2b64a'; g.font = `${h * .5}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ENGLAND', w / 2, h / 2); };
const flagFR = (g, w, h) => { g.fillStyle = '#2f3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e2b64a'; g.font = `${h * .5}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRANCE', w / 2, h / 2); };

const openCard = card({ bg: '#e9dfc8', title: 'THE HUNDRED YEARS’ WAR', sub: 'LASTED 116 YEARS', draw: HK.calendar });
const claimCard = versus({ title: '1337', a: ['ENGLAND', 'MY CROWN!', '#8e2a30'], b: ['FRANCE', 'NO.', '#2f3a6a'] });
const breaksCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'ON AND OFF', sub: 'FIVE GENERATIONS' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`;
  [['LONG BREAKS', '#5a4a3a'], ['A PEACE TREATY', '#3a5a3a'], ['A ROYAL WEDDING', '#8e2a30']].forEach(([t, c], i) => { if (u * 3 > i) { g.fillStyle = c; g.fillText(t, w / 2, h * (.46 + i * .08)); } }); };
const endCard = versus({ title: '1453 · CASTILLON', a: ['FRANCE', 'WON', '#2f3a6a'], b: ['ENGLAND', 'CALAIS', '#8e2a30'] });
const nameCard = card({ bg: '#2f3a5a', title: 'THE NAME', sub: 'INVENTED IN THE 1800s', color: '#f4ead0', subColor: GOLD, draw: HK.calendar, lines: false });

export const sets = {
  thrones: (W, S) => W.room({ w: 13, d: 9, h: 5.4, wall: '#a89070', wallTex: 'stone', floor: 'stone', window: 'day', lamp: true, grade: ['#ffb060', .1], props: [['chandelier', [0, 4.4, -2]], ['chair', [-2.4, 0, -2.6]], ['chair', [2.4, 0, -2.6]], ['frame', [-2.4, 3, -4.3], { w: 1.2, h: .7, draw: flagEN }], ['frame', [2.4, 3, -4.3], { w: 1.2, h: .7, draw: flagFR }]],
    people: [{ who: EDWARD, pos: [-2, 0, -1.6], h: 2.5, talk: true, act: t => ({ expr: t < 8.4 ? 'smug' : 'furious', arm: t < 8.4 ? 'point' : 'up' }) }, { who: PHILIP, pos: [2, 0, -1.6], h: 2.5, act: t => ({ expr: t < 8.4 ? 'suspicious' : 'angry', arm: t < 8.4 ? 'hips' : 'point', flip: true }) }] }),
  field: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', mountains: 0x7a8a6a, trees: 5, birds: true, props: [['frame', [-4, 2.4, -5], { w: 1.4, h: .8, draw: flagEN }], ['frame', [4, 2.4, -5], { w: 1.4, h: .8, draw: flagFR }]],
    people: [...[0, 1, 2].map(i => ({ who: EN(i), pos: [-3.4 + i * .9, 0, -2 - (i % 2) * .6], h: 2.3, act: t => ({ expr: 'determined', arm: 'hold', hold: HD(HK.sword, 120) }) })),
      ...[0, 1, 2].map(i => ({ who: FR(i), pos: [1.6 + i * .9, 0, -2 - (i % 2) * .6], h: 2.3, act: t => ({ expr: 'determined', arm: 'hold', hold: HD(HK.sword, 120), flip: true }) })),
      { who: JOAN, pos: [3.2, 0, -1.2], h: 2.2, act: t => ({ hide: t < 18, expr: 'determined', arm: 'up', flip: true }) }] }),
  wedding: (W, S) => W.room({ w: 11, d: 8, h: 5, wall: '#d8c8a0', wallTex: 'stone', floor: 'marble', window: 'day', lamp: true, props: [['chandelier', [0, 4, -2]], ['candle', [-1, 0, -3]], ['candle', [1, 0, -3]]],
    people: [{ who: { ...EDWARD, beard: undefined, hair: '#c8702a' }, pos: [-.8, 0, -1.8], h: 2.5, act: t => ({ expr: 'love', arm: 'present' }) }, { who: { jacket: '#f4f0e6', inner: '#2f3a6a', dress: true, robe: 200, hat: 'crown', hatColor: '#e2b64a', hair: '#e2b64a', skin: '#f0d0b0' }, pos: [.8, 0, -1.8], h: 2.2, act: t => ({ expr: 'happy', arm: 'present', flip: true }) }] }),
  study: (W, S) => LIB.office1930(W, { props: [['desk', [0, 0, -2.4]], ['books', [-.6, 1, -2.4], { n: 3 }], ['shelf', [-3.6, 0, -3.4]], ['sign', [2.6, 0, -2.2], { text: 'PARIS 1800s' }]],
    people: [...[0, 1].map(i => ({ who: PROF(i), pos: [-1 + i * 2, 0, -1.6], h: 2.4, act: t => ({ expr: t < 29.4 ? 'think' : 'grin', arm: t < 29.4 ? 'paint' : 'shrug', hold: t < 29.4 ? 'pen' : undefined }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The Hundred Years' War lasted 116 years.
  { at: 0, graphic: openCard },
  // You see, in 1337, King Edward the Third of England said he was the rightful king of France.
  { set: 'thrones', at: 2.8, tr: ['scroll', .9, '1337', 'ENGLAND VS FRANCE'], ...S.cam.high({ target: [0, H, -1.6], yaw: 0, d: 8.5 }), cover: false },
  { set: 'thrones', at: 5.6, ...S.cam.low({ target: [-2, H, -1.6], yaw: 20, d: 3.2 }), cover: false },
  // France disagreed.
  { at: 8.3, graphic: claimCard },
  // So they fought. On and off. For five generations.
  { set: 'field', at: 9.1, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 8, 10], [0, 5, 5], [0, 2.6, 2]], look: [0, 1.4, -2.2] }), cover: false },
  // There were long breaks, a peace treaty, even a royal wedding.
  { at: 11.3, tr: ['page', .4], graphic: breaksCard },
  { set: 'wedding', at: 13.1, tr: ['dissolve', .3], ...S.cam.push({ target: [0, H, -1.8], d0: 5, d1: 3.4 }), cover: false },
  // Then they fought again.
  { set: 'field', at: 14.0, tr: ['whip', .28], ...S.cam.high({ target: [0, 1.4, -2.2], yaw: -15, d: 9 }), cover: false },
  // Along the way came the longbow, the Battle of Agincourt, and a teenage girl named Joan of Arc.
  { set: 'field', at: 15.8, ...S.cam.low({ target: [-2.5, H, -2.3], yaw: 25, d: 3.6 }), cover: false },
  { set: 'field', at: 18.0, ...S.cam.crash({ target: [3.2, 1.4, -1.2], dir: [-.2, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  // In 1453, France finally won at Castillon. England kept just one town, Calais.
  { at: 19.4, tr: ['page', .4], graphic: endCard },
  { set: 'thrones', at: 22.3, tr: ['whip', .28], ...S.cam.side({ target: [2, H, -1.6], yaw: -25, d: 3.4 }), cover: false },
  // And the name? Nobody back then called it that.
  { set: 'host', at: 24.7, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  // French historians made it up in the 1800s. And they rounded down.
  { set: 'study', at: 26.8, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 7, d1: 5.4 }), cover: false },
  { at: 28.3, graphic: nameCard },
  // So technically, → back to the opening card
  { at: 30.6, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[9.3, 11.3, 'ENGLAND VS FRANCE', 'on and off, 1337–1453']];
export const sfx = S => [
  [.1, 'gong', .5], [2.9, 'trumpet', .5], [5.7, 'ding', .4], [8.4, 'stamp', .5], [9.2, 'gallop', .6], [11.4, 'pop', .5], [12.0, 'pop', .5], [12.8, 'pop', .5], [13.2, 'bells', .5],
  [14.1, 'gallop', .5], [15.9, 'whoosh', .5], [18.1, 'trumpet', .6], [19.5, 'stamp', .5], [22.4, 'cheer', .5], [24.8, 'riser', .4], [26.9, 'pencil', .5], [28.4, 'paper', .5], [30.1, 'stamp', .5], [30.7, 'gong', .4],
];
export const music = { era: 'orchestral', moods: [[0, 'big'], [2.8, 'warm'], [9.1, 'tense'], [11.3, 'calm'], [14.0, 'big'], [19.4, 'bright'], [24.7, 'warm'], [30.6, 'big']], hits: [9.2] };
