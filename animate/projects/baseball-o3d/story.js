// "Baseball's Inventor Never Invented It" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 4.
// 1905: Albert Spalding wants baseball to be 100% American, not rounders; his commission; Abner Graves' letter naming
// Abner Doubleday, Cooperstown, 1839; the commission agrees; the problem — in 1839 Doubleday was a West Point cadet,
// his family had left Cooperstown, he never wrote about baseball; the Hall of Fame opens in Cooperstown in 1939; loop.
// No team or league logo is drawn.
//
// Facts (two sources each): sporting-goods magnate Albert Spalding pushed for a commission (the Mills Commission, formed
// 1905) to prove baseball was American, not derived from rounders; Abner Graves wrote that Abner Doubleday invented it
// in Cooperstown around 1839; the commission credited Doubleday in its report (Dec 1907, released 1908); Doubleday was
// at West Point in 1839, his family had left Cooperstown two years earlier, and he never mentioned baseball in his
// writings; the Hall of Fame opened in Cooperstown in 1939. Sources: American Heritage; SABR; Baseball-Reference;
// Wikipedia "Doubleday myth"; Battlefields.org; University of Utah thesis.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: "Baseball's Inventor Never Invented It", slug: 'baseball-o3d', voice: 'voice.mp3', duration: 34.9,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /never|1905|spalding|100|american|rounders|commission|graves|doubleday|cooperstown|1839|problem|west|point|1939|hall/i,
  hook: 'BASEBALL’S INVENTOR? FAKE', hookB: 'THE BASEBALL MYTH',
  rehook: [22.0, 'HERE’S THE PROBLEM'],
  pops: [[7.9, '100%', 1.0]],
  freeze: [[5.2, 'A. SPALDING', 'sporting goods tycoon', 1.0], [15.1, 'A. DOUBLEDAY', 'future Civil War general', 1.0]],
  fx: [[20.3, 'confetti', .4], [24.7, 'stamp:WRONG', .6], [28.6, 'shake', .4]],
  waitFor: [11.4, 22.5, 'WAIT FOR IT'],
  sources: [[3.1, 'Wikipedia: Doubleday myth'], [24.7, 'American Heritage'], [28.6, 'SABR · Baseball-Reference']],
  series: 'SPORTS ORIGINS', part: 4,
  cameo: { set: 'village', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Should the Hall of Fame move?',
  description: 'In 1905 Albert Spalding wanted proof baseball was 100% American. An old man’s letter named Abner Doubleday, Cooperstown, 1839 — and a commission agreed. But in 1839 Doubleday was a cadet at West Point.',
  thumbText: 'HE NEVER INVENTED IT', thumbAt: 1.3,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#2f5d8a', '#3a5a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const SPALDING = { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#8e2a30', hair: '#3a2a20', mustache: true, skin: '#f0c8a0', face: 'wide' };
const GRAVES = { jacket: '#4a3a2a', inner: '#e4dad0', hair: '#e8e4dc', beard: '#e8e4dc', glasses: true, skin: '#f0c8a0', face: 'long' };
const ABNER = { jacket: '#2f3a6a', inner: '#e2b64a', hat: 'cap', hatColor: '#2f3a6a', hair: '#3a2a20', skin: '#f0c8a0' };
const MEMBER = i => ({ jacket: ['#3a3a3a', '#2a3a2a', '#4a2a2a'][i], inner: '#f4f0e6', tie: '#1d1d1d', hair: ['#9a9a9a', '#3a2a20', '#c8a060'][i], skin: '#f0c8a0', beard: i === 0 ? '#9a9a9a' : undefined });
const KID = i => ({ jacket: ['#8e2a30', '#2f5d8a', '#3a5a3a'][i], inner: '#f4f0e6', hat: i === 1 ? 'cap' : undefined, hatColor: '#3a2a20', hair: ['#c8702a', '#3a2a20', '#e2b64a'][i], skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i] });

const ballCard = card({ bg: '#a8c890', title: 'BASEBALL’S INVENTOR?', sub: 'NEVER INVENTED IT', draw: SP.baseball, st: 'MYTH' });
const vsCard = versus({ title: 'WHO INVENTED IT?', a: ['ENGLAND', 'ROUNDERS', '#5a4a3a'], b: ['SPALDING SAYS', 'AMERICA!', '#2f5d8a'] });
const letterCard = card({ bg: '#e9dfc8', title: 'THE GRAVES LETTER', sub: 'DOUBLEDAY · 1839', draw: SP.letter });
const problemCard = versus({ title: 'WHERE WAS HE?', a: ['GRAVES SAYS', 'COOPERSTOWN', '#5a4a3a'], b: ['ACTUALLY', 'WEST POINT', '#8e2a30'] });
const hallCard = card({ bg: '#2f3a5a', title: 'HALL OF FAME · 1939', sub: 'BUILT IN COOPERSTOWN ANYWAY', color: '#f4ead0', subColor: GOLD, draw: SP.baseball, lines: false });

export const sets = {
  office: (W, S) => LIB.office1930(W, { props: [['officedesk', [0, 0, -2.6]], ['shelf', [-3.8, 0, -3.6]], ['crate', [3.4, 0, -2.4]], ['frame', [0, 2.8, -4.3], { w: 1.3, h: .9, draw: ballCard }]],
    people: [{ who: SPALDING, pos: [0, 0, -1.6], h: 2.4, talk: true, act: t => ({ expr: t < 9 ? 'determined' : 'smug', arm: t < 7 ? 'point' : t < 10 ? 'up' : 'present', hold: HD(SP.baseball, 110), react: [[7.9, 'hop']] }) }] }),
  board: (W, S) => LIB.office1930(W, { wall: '#c8b890', props: [['table', [0, 0, -3.8], { w: 3.6 }], ['papers', [0, 1.0, -3.8]], ['candle', [-1.2, 1.0, -3.8]]],
    people: [...[0, 1, 2].map(i => ({ who: MEMBER(i), pos: [-1.8 + i * 1.8, 0, -2.4], h: 2.3, act: t => ({ expr: t < 19.4 ? 'think' : t < 22 ? 'proud' : 'shock', arm: t < 19.4 ? 'chin' : t < 22 ? 'cheer' : 'facepalm', react: [[19.6 + i * .1, 'nod']] }) }))] }),
  porch: (W, S) => LIB.homeNight(W, { props: [['sofa', [0, 0, -2.6]], ['candle', [1.4, .9, -2.4]]],
    people: [{ who: GRAVES, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: 'proud', arm: t < 13 ? 'paint' : 'present', hold: t < 13 ? 'pen' : 'paper', pose: t < 13 ? 'sit' : undefined }) }] }),
  village: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', town: '1860s', townRadius: [14, 30], trees: 7, birds: true, water: { size: [60, 20], pos: [0, .01, -22], color: 0x3a6a8a },
    props: [['fence', [-4.4, 0, -3]], ['sign', [3.6, 0, -2.4], { text: 'COOPERSTOWN' }], ['stones', [0, 0, -3.4]]],
    people: [{ who: ABNER, pos: [0, 0, -1.6], h: 2.4, act: t => ({ hide: t > 22, expr: 'proud', arm: 'present', hold: HD(SP.baseball, 110) }) },
      ...[0, 1, 2].map(i => ({ who: KID(i), pos: [[-2.4, 0, -2.4], [2.4, 0, -2.6], [-1, 0, -4]][i], h: 2.0, act: t => ({ expr: ['grin', 'laugh', 'happy'][i], arm: 'cheer' }) }))] }),
  westpoint: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', town: 'old', townRadius: [14, 30], mountains: 0x7a8a7a, trees: 6,
    props: [['house', [0, 0, -12]], ['sign', [-3, 0, -2.4], { text: 'WEST POINT' }], ['lamppost', [3, 0, -2]]],
    people: [{ who: ABNER, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: 'determined', arm: 'hang', hold: 'sword' }) }, ...[-2, 2].map(x => ({ who: ABNER, pos: [x, 0, -2.6], h: 2.3, act: t => ({ expr: 'determined', arm: 'hang', hold: 'sword' }) }))] }),
  hall: (W, S) => LIB.street1860(W, { traffic: [], walkers: [], props: [['sign', [0, 2.2, -3], { text: 'HALL OF FAME' }], ['lamppost', [-3, 0, -1.4]]],
    crowds: [{ center: [0, 0, -1.4], n: 12, spread: [8, 2.4], era: '1930s', h: 2.2, exprs: ['happy', 'grin', 'starstruck'], cheer: [[31.5, 33.5]] }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: ballCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 23 ? 'suspicious' : 'smug', arm: t < 23 ? 'chin' : 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Baseball's official inventor never invented it.
  { at: 0, graphic: ballCard },
  { set: 'village', at: 1.2, tr: ['zoom', .3], ...S.cam.crash({ target: [0, H, -1.6], dir: [.1, .05, 1], d0: 5, d1: 2.6 }), cover: false },
  // You see, in 1905 a sporting goods tycoon named Albert Spalding wanted proof that baseball was 100 percent American.
  { set: 'office', at: 2.2, tr: ['scroll', .9, '1905', 'AMERICA'], ...S.cam.push({ target: [0, H, -1.6], d0: 6.4, d1: 3.6 }), cover: false },
  { set: 'office', at: 5.0, ...S.cam.low({ target: [0, H, -1.6], yaw: 20, d: 3.2 }), cover: false },
  { set: 'office', at: 7.6, ...S.cam.crash({ target: [0, H, -1.6], dir: [-.2, .05, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // Not a copy of rounders, an English game.
  { at: 8.5, graphic: vsCard },
  // So he set up a commission.
  { set: 'board', at: 10.3, tr: ['whip', .28], ...S.cam.high({ target: [0, H, -2.4], yaw: 0, d: 7.5 }), cover: false },
  // Then a letter arrived from an old man named Abner Graves.
  { set: 'porch', at: 11.4, tr: ['whip', .28], ...S.cam.push({ target: [0, 1.3, -1.6], d0: 5, d1: 3 }), cover: false },
  { at: 13.2, graphic: letterCard },
  // He said he saw Abner Doubleday invent baseball in Cooperstown, New York, in 1839.
  { set: 'village', at: 15.0, tr: ['scroll', .9, '1839?', 'COOPERSTOWN'], ...S.cam.drone({ points: [[-8, 7, 10], [-3, 4, 5], [0, 2.4, 2]], look: [0, 1.4, -2] }), cover: false },
  { set: 'village', at: 17.2, ...S.cam.orbit({ target: [0, H, -1.6], r: 4.6, from: 30, to: -10 }), cover: false },
  // The commission agreed. Doubleday became the father of baseball.
  { set: 'board', at: 19.4, ...S.cam.side({ target: [0, H, -2.4], yaw: 20, d: 5.6 }), cover: false },
  { set: 'village', at: 20.3, ...S.cam.low({ target: [0, H, -1.6], yaw: -20, d: 3 }), cover: false },
  // But here's the problem. In 1839, Doubleday was a cadet at West Point.
  { set: 'host', at: 22.0, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'westpoint', at: 23.0, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 6, 8], [0, 3.6, 4], [0, 2.4, 1.6]], look: [0, 1.4, -2] }), cover: false },
  { at: 24.6, graphic: problemCard },
  // His family had left Cooperstown two years earlier.
  { set: 'village', at: 26.3, tr: ['dissolve', .3], ...S.cam.pull({ target: [0, H, -2], yaw: 10, d: 5 }), grade: ['#506080', .3], cover: false },
  // And Doubleday never wrote a word about baseball.
  { set: 'westpoint', at: 28.6, ...S.cam.crash({ target: [0, H, -1.6], dir: [.15, .06, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // But in 1939, the Hall of Fame opened in Cooperstown anyway.
  { set: 'hall', at: 30.5, tr: ['zoom', .3], ...S.cam.pull({ target: [0, 1.8, -2], yaw: 0, d: 6.5 }), cover: false, },
  { at: 32.3, graphic: hallCard },
  // All because → back to the opening card
  { at: 33.9, tr: ['dissolve', .3], graphic: ballCard },
];
export const tags = [[11.6, 13.2, 'ABNER GRAVES', 'wrote the letter']];
export const sfx = S => [
  [.1, 'hit', .6], [1.2, 'cheer', .4], [2.3, 'paper', .5], [5.0, 'ding', .5], [7.9, 'trumpet', .6], [8.6, 'hit', .6], [10.4, 'gong', .5], [11.5, 'pencil', .6], [13.3, 'paper', .6],
  [15.1, 'paper', .5], [17.3, 'whoosh', .5], [19.5, 'stamp', .6], [20.4, 'cheer', .6], [22.0, 'riser', .5], [23.1, 'trumpet', .5], [24.8, 'buzzer', .7], [26.4, 'clock', .5],
  [28.7, 'impact', .6], [30.6, 'crowd', .6], [31.6, 'cheer', .7], [32.4, 'ding', .5], [34.0, 'swell', .5],
];
export const music = { era: 'ragtime', moods: [[0, 'warm'], [2.2, 'bright'], [11.4, 'warm'], [19.4, 'big'], [22.0, 'tense'], [30.5, 'bright']], hits: [24.8] };
