// "A King Banned Golf" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 1.
// Scotland 1457: young Scots whacking balls on the links instead of archery; King James II's Act — football and golf
// "utterly cried down", targets set up, players punished; the ban repeated in 1471 and 1491; James IV buys clubs;
// the Act is golf's oldest written record in Scotland; loop back to the angry king.
//
// Facts (two sources each): the Scots Parliament of James II, Act of 6 March 1457, ordered archery practice
// ("wappenschaws") and that "fute-ball and golfe be utterly cryit doune and nocht usit", with punishment for players;
// it was restated in 1471 and 1491; James IV bought golf clubs in 1502; the 1457 Act is the earliest known written
// mention of golf in Scotland. Sources: National Library of Scotland; National Records of Scotland (ScotlandsPeople);
// University of Chicago Library; Golf Digest; Canadian Museum of History.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'A King Banned Golf', slug: 'golf-o3d', voice: 'voice.mp3', duration: 32.89,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /golf|banned|king|1457|england|archers|whack|law|cried|punished|no|1471|1491|clubs|oldest/i,
  hook: 'A KING BANNED GOLF', hookB: 'GOLF WAS ILLEGAL',
  rehook: [18.1, 'DID IT WORK?'],
  pops: [[21.4, '1471', .9], [23.3, '1491', .9]],
  freeze: [[11.3, 'KING JAMES II', 'of Scotland', 1.0]],
  fx: [[1.2, 'shake', .4], [14.9, 'stamp:BANNED', .6], [27.0, 'sparkle', .5]],
  waitFor: [7.2, 13.2, 'WAIT FOR IT'],
  sources: [[2.8, 'National Library of Scotland'], [14.4, 'National Records of Scotland'], [25.6, 'NLS: James IV buys clubs']],
  series: 'SPORTS ORIGINS', part: 1,
  cameo: { set: 'links', pos: [5.6, 0, -4.4], h: .6 },
  question: 'Would you have skipped archery for golf?',
  description: 'In 1457, Scotland’s King James II banned golf and football — young men were skipping archery practice. The ban had to be repeated twice, and a later king bought his own clubs. It’s golf’s oldest written record in Scotland.',
  thumbText: 'A KING BANNED GOLF', thumbAt: 1.0,
  palette: ['#1d2a1d', '#3a6a3a', '#e2b64a', '#f4ead0', '#8e2a30', '#2f5d8a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const KING = { jacket: '#8e2a30', inner: '#e2b64a', hair: '#8a4a2a', beard: '#8a4a2a', hat: 'crown', hatColor: '#e2b64a', skin: '#f0c8a0', face: 'wide' };
const KING4 = { ...KING, jacket: '#2f4a8a', hair: '#3a2a20', beard: '#3a2a20' };
const SCOT = i => ({ jacket: ['#3a5a3a', '#5a4a3a', '#2f5d8a'][i], inner: '#e4dad0', hat: i === 1 ? 'cap' : undefined, hatColor: '#3a3a5a', hair: ['#c8702a', '#3a2a20', '#e2b64a'][i], skin: ['#f0c8a0', '#f0d0b0', '#e8c098'][i] });
const ARCHER = { jacket: '#5a6a3a', inner: '#e4dad0', hat: 'cap', hatColor: '#3a4a2a', skin: '#f0c8a0' };

const golfCard = card({ bg: '#a8c890', title: 'GOLF', sub: 'BANNED IN 1457', draw: SP.golf, st: 'BANNED' });
const actCard = (g, w, h, u) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = INK; g.font = `${h * .045}px "Archivo Black"`; g.fillText('THE LAW OF 1457', w / 2, h * .29);
  g.font = `italic ${h * .036}px Georgia, serif`; ['“…that fute-ball', 'and golfe be', 'utterly cryit doune', 'and nocht usit.”'].forEach((t, i) => { if (u > i * .3) g.fillText(t, w / 2, h * (.4 + i * .06)); });
  g.font = `${h * .026}px "Archivo Black"`; g.fillStyle = RED; g.fillText('= CONDEMNED AND STOPPED', w / 2, h * .66); };
const againCard = versus({ title: 'BANNED AGAIN…', a: ['AGAIN', '1471', '#5a4a3a'], b: ['AND AGAIN', '1491', '#8e2a30'] });
const clubsCard = card({ bg: '#e9dfc8', title: 'KING JAMES IV', sub: 'BOUGHT HIMSELF GOLF CLUBS', draw: SP.golf, st: 'HYPOCRITE?' });
const recordCard = card({ bg: '#f2ead8', title: 'THE OLDEST RECORD', sub: 'OF GOLF IN SCOTLAND IS… A BAN', draw: SP.target });

export const sets = {
  hall: (W, S) => W.room({ w: 13, d: 9, h: 6, wallTex: 'stone', wall: '#8a8478', floor: 'stone', window: 'day', lamp: true, grade: ['#ffb060', .12],
    props: [['chair', [0, 0, -3.4]], ['frame', [-3.4, 3, -4.3], { w: .9, h: 1.4, draw: card({ bg: '#8e2a30', lines: false }) }], ['frame', [3.4, 3, -4.3], { w: .9, h: 1.4, draw: card({ bg: '#2f5d8a', lines: false }) }], ['candle', [-2, 1, -3]], ['frame', [0, 3.6, -4.4], { w: 1.4, h: 1.0, draw: actCard }]],
    people: [{ who: KING, pos: [0, 0, -2.4], h: 2.5, talk: true, act: t => ({ expr: t < 12 ? 'angry' : t < 18 ? 'furious' : t < 24 ? 'angry' : 'shock', arm: t < 12 ? 'point' : t < 18 ? 'up' : 'hips', hold: t > 12.4 && t < 15 ? 'scroll2' : undefined, react: [[.9, 'shake'], [14.9, 'hop']] }) }] }),
  links: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', groundOpts: { color: '#6a9a4a' }, mountains: 0x8a9aa0, trees: 5, birds: true, water: { size: [80, 30], pos: [0, .01, -26], color: 0x3a6a8a },
    props: [['sign', [3.4, 0, -6], { text: 'NO GOLF' }], ['fence', [-5, 0, -4]], ['stones', [-2.4, 0, -3]], ['bush', [4.6, 0, -3]]],
    people: [...[0, 1, 2].map(i => ({ who: SCOT(i), pos: [-2 + i * 2, 0, -1.6 - (i % 2) * .6], h: 2.3, act: t => ({ expr: t < 9.6 ? ['grin', 'laugh', 'happy'][i] : t < 17 ? 'shock' : 'smug', arm: t < 13 ? 'paint' : 'cover', hold: HD(SP.golf), react: [[9.3 + i * .15, 'hop']] }) }))] }),
  range: (W, S) => W.outdoor({ sky: 'golden', ground: 'grass', town: 'old', townRadius: [16, 30], trees: 4,
    props: [['billboard', [0, 0, -6], { draw: card({ bg: '#e9dfc8', draw: SP.target, lines: false }) }], ['fence', [-4, 0, -3]]],
    people: [...[-1.6, 1.6].map((x, i) => ({ who: ARCHER, pos: [x, 0, -1.4], h: 2.3, act: t => ({ expr: 'tired', arm: 'present', hold: 'sword', back: true }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: golfCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 19 ? 'suspicious' : 'smug', arm: t < 19 ? 'chin' : 'point' }) }] }),
  court: (W, S) => W.room({ w: 11, d: 8, h: 5, wallTex: 'wallpaper', wall: '#3a4a6a', floor: 'planks', window: 'day', lamp: true,
    props: [['table', [0, 0, -2.6]], ['shelf', [-3.6, 0, -3.4]], ['crate', [3, 0, -2.6]]],
    people: [{ who: KING4, pos: [0, 0, -1.6], h: 2.5, act: t => ({ expr: t < 26 ? 'smug' : 'grin', arm: t < 26 ? 'present' : 'paint', hold: HD(SP.golf), react: [[25.7, 'hop']] }) }] }),
};
const H = 1.6, K0 = [0, H, -2.4];
export const shots = S => [
  // Golf was actually banned by a king.
  { set: 'hall', at: 0, ...S.cam.crash({ target: K0, dir: [.1, .04, 1], d0: 6.4, d1: 3, fov: 40 }), cover: false },
  { set: 'hall', at: 1.0, ...S.cam.low({ target: K0, yaw: 20, d: 3.4 }), cover: false },
  // You see, in 1457 Scotland was always at war with England. And war needed archers.
  { set: 'range', at: 1.7, tr: ['scroll', .9, '1457', 'SCOTLAND'], ...S.cam.drone({ points: [[-8, 7, 10], [-3, 4, 5], [0, 2.4, 2]], look: [0, 1.6, -3] }), cover: false },
  { set: 'range', at: 4.6, ...S.cam.side({ target: [1.6, H, -1.4], yaw: 30, d: 3.6 }), cover: false },
  { at: 5.9, graphic: card({ bg: '#e9dfc8', title: 'WAR NEEDED ARCHERS', draw: SP.target }) },
  // But young Scots kept skipping archery practice to whack a ball across the fields with sticks.
  { set: 'links', at: 7.2, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 6, 9], [0, 3.6, 5], [0, 2.2, 2.2]], look: [0, 1.4, -2] }), cover: false },
  { set: 'links', at: 9.1, ...S.cam.low({ target: [0, 1.2, -2.2], yaw: -25, d: 3.6 }), cover: false },
  { set: 'links', at: 10.2, ...S.cam.side({ target: [-2, H, -1.6], yaw: 35, d: 3.2 }), cover: false },
  // So King James the Second passed a law.
  { set: 'hall', at: 11.2, tr: ['whip', .28], ...S.cam.push({ target: K0, d0: 6, d1: 3.6 }), cover: false },
  // Football and golf were to be utterly cried down.
  { at: 13.2, graphic: actCard },
  // Archery targets went up instead, and anyone caught playing was punished.
  { set: 'range', at: 15.1, tr: ['zoom', .3], ...S.cam.push({ target: [0, 1.8, -5.6], d0: 7, d1: 4.6 }), cover: false },
  { set: 'links', at: 16.4, ...S.cam.crash({ target: [0, H, -2.2], dir: [.2, .1, 1], d0: 5, d1: 2.6 }), cover: false },
  // Did it work? No.
  { set: 'host', at: 18.1, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  // Parliament had to ban it again in 1471. And again in 1491.
  { at: 19.6, graphic: againCard },
  { set: 'links', at: 22.0, tr: ['whip', .28], ...S.cam.orbit({ target: [0, H, -2], r: 5, from: 30, to: -20 }), cover: false },
  // Then the next king, James the Fourth, bought himself a set of golf clubs.
  { set: 'court', at: 24.1, tr: ['scroll', .9, '1502', 'JAMES IV'], ...S.cam.push({ target: [0, H, -1.6], d0: 6, d1: 3.4 }), cover: false },
  { at: 25.8, graphic: clubsCard },
  // That ban is the oldest written mention of golf in Scotland.
  { at: 27.4, graphic: recordCard },
  { set: 'hall', at: 28.9, ...S.cam.high({ target: K0, yaw: -25, d: 4.4 }), cover: false },
  // So golf's oldest record exists only because → back to the angry king, like the first shot
  { set: 'hall', at: 30.0, tr: ['dissolve', .3], A: [[.1 * 4.6 / 1.0058, H + .04 * 4.6 / 1.0058, -2.4 + 4.6 / 1.0058], K0, 40], B: [[.1 * 6.4 / 1.0058, H + .04 * 6.4 / 1.0058, -2.4 + 6.4 / 1.0058], K0, 40], speed: 1, cover: false },
];
export const tags = [[7.2, 11.0, 'THE LINKS', 'Scotland, 1450s']];
export const sfx = S => [
  [.2, 'gong', .6], [1.0, 'impact', .6], [1.8, 'paper', .5], [4.6, 'whoosh', .4], [6.0, 'thud', .6], [7.3, 'whoosh', .6], [9.3, 'tick', .6], [9.7, 'whistle', .5], [10.3, 'laugh', .6],
  [11.3, 'trumpet', .6], [13.3, 'paper', .5], [14.9, 'stamp', .8], [15.2, 'thud', .6], [16.5, 'gasp', .6], [18.1, 'riser', .5], [19.0, 'buzzer', .6], [20.0, 'stamp', .6], [21.4, 'hit', .5], [23.3, 'hit', .6],
  [24.2, 'paper', .5], [25.7, 'coins', .6], [26.9, 'boing', .5], [27.5, 'chime', .6], [30.1, 'swell', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [1.7, 'warm'], [7.2, 'bright'], [11.2, 'tense'], [18.1, 'tense'], [24.1, 'bright']], hits: [14.9] };
