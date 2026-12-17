// "The War That Lasted 38 Minutes" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 4.
// 25–27 Aug 1896: the pro-British Sultan of Zanzibar dies; his cousin Khalid bin Barghash takes the palace without
// British approval; ultimatum to leave by 9 a.m.; ~2,800–3,000 defenders and the old royal yacht; 9:02 five British
// warships open fire; palace burns, yacht sinks; flag down by about 9:40; Khalid flees to the German consulate; some
// historians say the whole affair took longer; loop. No casualties are shown: ships, smoke, a palace and a flag.
//
// Facts (two sources each): History Today; Historic UK; HowStuffWorks; Atlas Obscura; Forces News; Wikipedia.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'The War That Lasted 38 Minutes', slug: 'zanzibar-o3d', voice: 'voice.mp3', duration: 31.16,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /shortest|war|38|minutes|1896|sultan|zanzibar|khalid|throne|britain|ultimatum|9|refused|3,000|yacht|warships|fire|burned|sank|flag|german|consulate|morning/i,
  hook: 'THE SHORTEST WAR EVER', hookB: '38 MINUTES',
  rehook: [18.5, '9:02 A.M.'],
  pops: [[2.1, '38 MIN', 1.0]],
  freeze: [[8.0, 'KHALID', 'the new sultan', 1.0]],
  fx: [[19.8, 'shake', .6], [22.2, 'shake', .4], [23.6, 'stamp:OVER', .5]],
  waitFor: [10.4, 27.2, 'WAIT FOR IT'],
  sources: [[3.6, 'History Today · Historic UK'], [18.7, 'HowStuffWorks'], [27.4, 'Atlas Obscura']],
  series: 'HISTORY’S STRANGEST', part: 4,
  cameo: { set: 'palaceSet', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Can a war really be that short?',
  description: 'In August 1896 Zanzibar’s new sultan refused Britain’s order to leave the palace by 9 a.m. At 9:02 five warships opened fire. By about 9:40 the flag was down. The record books call it the shortest war in history.',
  thumbText: 'A WAR OF 38 MINUTES', thumbAt: 1.0,
  palette: ['#1d2a3a', '#c8402e', '#e2b64a', '#f4ead0', '#2f5d8a', '#3a6a5a'], paletteStrength: .16,
};
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const KHALID = { jacket: '#f4f0e6', inner: '#3a6a5a', robe: 200, hat: 'turban', hatColor: '#f4f0e6', beard: '#1d1816', hair: '#1d1816', skin: '#a8743a', face: 'long' };
const GUARD = i => ({ jacket: '#f4f0e6', inner: '#c8402e', robe: 180, hat: 'turban', hatColor: ['#c8402e', '#f4f0e6'][i % 2], skin: ['#8a5a32', '#a8743a', '#7a4a2a'][i % 3], beard: i === 1 ? '#1d1816' : undefined });
const ADMIRAL = { jacket: '#1d2a4a', inner: '#f4f0e6', hat: 'tophat', hatColor: '#1d1d1d', beard: '#e8e4dc', hair: '#e8e4dc', skin: '#f0c8a0', face: 'wide' };
const palaceCard = (fall) => ({ name: 'palace', w: 9, h: 9, frame: false, live: true, light: true, pos: [0, 4.5, -10], draw: C((g, w, h, t) => HK.palace(g, w * 1.05, h, fall ? Math.max(0, (t - 22.6) / 1.3) : 0)) });
const smokeCard = { name: 'smoke', w: 10, h: 6, frame: false, live: true, pos: [0, 5, -9.5], draw: (g, w, h, t) => { if (t < 19.8) return; for (let i = 0; i < 9; i++) { const k = ((t - 19.8) * .3 + i * .11) % 1; g.fillStyle = `rgba(60,60,64,${.55 * (1 - k)})`; g.beginPath(); g.arc(w * (.2 + .07 * i) + Math.sin(i * 3) * 20, h * (.9 - k * .8), w * (.05 + k * .08), 0, 6.3); g.fill(); } } };

const openCard = card({ bg: '#e9dfc8', title: 'THE SHORTEST WAR', sub: 'ZANZIBAR, 1896', draw: HK.clock });
const ultCard = card({ bg: '#2f3a5a', title: 'THE ULTIMATUM', sub: 'LEAVE THE PALACE BY 9 A.M.', color: '#f4ead0', subColor: GOLD, draw: HK.clock, lines: false });
const sidesCard = versus({ title: 'THE TWO SIDES', a: ['KHALID', '~3,000 MEN', '#3a6a5a'], b: ['BRITAIN', '5 WARSHIPS', '#1d2a4a'] });
const timeCard = versus({ title: 'THE WAR', a: ['STARTED', '9:02', '#5a4a3a'], b: ['ENDED', '9:40', '#8e2a30'] });

export const sets = {
  palaceSet: (W, S) => W.outdoor({ sky: 'day', ground: 'sand', water: { size: [80, 30], pos: [0, .01, -24], color: 0x2f8aa0 }, birds: true, cards: [palaceCard(true), smokeCard],
    props: [['palm', [-5, 0, -5]], ['palm', [5.4, 0, -6]], ['palm', [-6, 0, -9]], ['sign', [3.4, 0, -2.4], { text: 'ZANZIBAR' }]],
    people: [{ who: KHALID, pos: [0, 0, -2.2], h: 2.5, act: t => ({ hide: t > 24.2, expr: t < 13 ? 'smug' : t < 19.8 ? 'determined' : 'scared', arm: t < 13 ? 'present' : t < 19.8 ? 'hips' : 'cover', react: [[19.9, 'jump']] }) },
      ...[0, 1, 2].map(i => ({ who: GUARD(i), pos: [[-2.6, 0, -3.2], [2.6, 0, -3.4], [-1.2, 0, -4.4]][i], h: 2.3, act: t => ({ hide: t > 21, expr: t < 19.8 ? 'determined' : 'scared', arm: t < 19.8 ? 'hang' : 'cover' }) }))] }),
  fleet: (W, S) => LIB.harbour(W, { props: [['boat', [-6, 0, -12], { color: 0x3a3a44 }], ['boat', [-1, 0, -14], { color: 0x3a3a44 }], ['boat', [4, 0, -12.5], { color: 0x3a3a44 }], ['boat', [8, 0, -15], { color: 0x3a3a44 }], ['boat', [-10, 0, -15], { color: 0x3a3a44 }]],
    people: [{ who: ADMIRAL, pos: [0, 0, -1.4], h: 2.5, talk: true, act: t => ({ expr: t < 18 ? 'smug' : 'determined', arm: t < 18 ? 'present' : 'point' }) }] }),
  consulate: (W, S) => LIB.street1860(W, { sky: 'day', traffic: [], props: [['sign', [2, 0, -2.4], { text: 'CONSULATE' }]],
    people: [{ who: KHALID, pos: [0, 0, -1.6], h: 2.5, act: t => ({ expr: 'nervous', arm: 'droop', pos: [-3 + (t - 24.4) * 1.6, 0, -1.6] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 29.8 ? 'think' : 'smug', arm: t < 29.8 ? 'chin' : 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The shortest war in history lasted 38 minutes.
  { at: 0, graphic: openCard },
  // You see, in August 1896, the Sultan of Zanzibar suddenly died.
  { set: 'palaceSet', at: 2.7, tr: ['scroll', .9, 'AUGUST 1896', 'ZANZIBAR'], ...S.cam.drone({ points: [[-8, 9, 12], [-3, 5, 6], [0, 3, 2]], look: [0, 2.4, -6] }), cover: false },
  { set: 'host', at: 5.5, tr: ['dissolve', .3], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.8 }), cover: false },
  // His cousin Khalid grabbed the throne without Britain's approval.
  { set: 'palaceSet', at: 7.6, tr: ['whip', .28], ...S.cam.low({ target: [0, H, -2.2], yaw: 20, d: 3.2 }), cover: false },
  // Britain gave him an ultimatum. Leave the palace by 9 a.m.
  { set: 'fleet', at: 10.4, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.4], d0: 6, d1: 3.4 }), cover: false },
  { at: 11.9, graphic: ultCard },
  // Khalid refused. He locked himself inside with almost 3,000 defenders and one old royal yacht.
  { set: 'palaceSet', at: 13.3, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -2.2], dir: [.1, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  { at: 15.4, graphic: sidesCard },
  // At 9:02, five British warships opened fire.
  { set: 'fleet', at: 18.5, tr: ['whip', .28], ...S.cam.high({ target: [0, 0, -13], yaw: 0, d: 14 }), cover: false },
  // The palace burned. The yacht sank.
  { set: 'palaceSet', at: 20.9, tr: ['zoom', .3], ...S.cam.high({ target: [0, 2.4, -7], yaw: 0, d: 10 }), cover: false },
  // And by 9:40, the flag came down.
  { set: 'palaceSet', at: 22.6, ...S.cam.pull({ target: [0, 3, -10], yaw: 0, d: 13 }), cover: false },
  { at: 23.6, graphic: timeCard },
  // Khalid slipped out the back and ran to the German consulate.
  { set: 'consulate', at: 24.4, tr: ['whip', .28], ...S.cam.side({ target: [0, H, -1.6], yaw: 25, d: 5 }), cover: false },
  // Some historians say the fighting really took all morning.
  { set: 'host', at: 27.2, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -.6], dir: [-.1, .05, 1], d0: 3.6, d1: 2.2 }), cover: false },
  // But the record books still say → back to the opening card
  { at: 29.8, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[10.6, 11.9, 'ROYAL NAVY', 'five warships']];
export const sfx = S => [
  [.1, 'clock', .5], [2.8, 'shipbell', .5], [5.6, 'gong', .4], [7.7, 'trumpet', .4], [10.5, 'shipbell', .5], [12.0, 'tick', .5], [13.4, 'door', .5], [15.5, 'stamp', .5], [18.6, 'clock', .5],
  [19.8, 'impact', .8], [20.3, 'thunder', .6], [21.0, 'impact', .6], [22.0, 'splat', .3], [22.7, 'subdrop', .5], [23.7, 'stamp', .6], [24.5, 'steps:stone', .5], [27.3, 'riser', .4], [29.9, 'clock', .5],
];
export const music = { era: 'march', moods: [[0, 'tense'], [2.7, 'warm'], [10.4, 'tense'], [18.5, 'big'], [24.4, 'bright'], [27.2, 'calm'], [29.8, 'tense']], hits: [19.8] };
