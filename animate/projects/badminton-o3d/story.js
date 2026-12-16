// "Badminton Is Named After a Mansion" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 10.
// Shuttlecock games in Asia for centuries; 1860s British army officers in India add a net and make it a contest —
// played so much in Poona that it was called Poona; brought home to England; 1873 party at the Duke of Beaufort's
// country estate — Badminton House; guests call it "the Badminton game"; the name sticks; rules a few years later;
// Olympic sport today; loop. No logos.
//
// Facts (two sources each): shuttlecock games (e.g. jianzi, battledore and shuttlecock) are centuries old in Asia
// and Europe; British officers in India in the 1860s played a net version, known as Poona after the garrison town;
// in 1873 it was played at Badminton House, the Duke of Beaufort's Gloucestershire estate, and became known as "the
// Badminton game"; the first rules were drawn up in Poona in 1873 and codified in England in 1877/1893; Olympic
// medal sport since 1992. Sources: BWF; Britannica; Olympics.com; Badminton England; Smithsonian; Wikipedia.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'Badminton Is Named After a Mansion', slug: 'badminton-o3d', voice: 'voice.mp3', duration: 32.87,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /mansion|asia|shuttlecocks|centuries|1860s|british|officers|india|net|contest|poona|england|1873|party|duke|beaufort|estate|badminton|house|stuck|rules|olympic/i,
  hook: 'NAMED AFTER A MANSION', hookB: 'BADMINTON’S ORIGIN',
  rehook: [21.7, 'THE ESTATE’S NAME?'],
  pops: [[16.9, '1873', 1.0]],
  freeze: [],
  fx: [[14.5, 'stamp:POONA', .5], [23.0, 'confetti', .5]],
  waitFor: [11.4, 23.0, 'WAIT FOR IT'],
  sources: [[2.6, 'BWF · Britannica'], [16.9, 'Badminton England'], [29.5, 'Olympics.com']],
  series: 'SPORTS ORIGINS', part: 10,
  cameo: { set: 'lawn', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Would you rather play “Poona”?',
  description: 'British officers in India turned an old shuttlecock game into a contest — so popular in Poona it took the town’s name. Then in 1873 it was played at a party at the Duke of Beaufort’s estate: Badminton House. The name stuck.',
  thumbText: 'NAMED AFTER A MANSION', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a6a3a', '#2f5d8a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const OFFICER = i => ({ jacket: ['#8e2a30', '#c8a060', '#8e2a30'][i], inner: '#f4f0e6', hat: 'pickel', hatColor: '#f4ead0', hair: '#3a2a20', mustache: true, skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i] });
const PLAYER = i => ({ jacket: ['#c8402e', '#2f5d8a'][i], inner: '#f4f0e6', hair: ['#1d1816', '#3a2a20'][i], skin: ['#c89060', '#b88050'][i] });
const DUKE = { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#8e2a30', hat: 'tophat', hatColor: '#1d1d1d', hair: '#9a9a9a', beard: '#9a9a9a', skin: '#f0c8a0', face: 'wide' };
const GUEST = i => ({ jacket: ['#3a5a3a', '#8e5a7a', '#2f3a6a', '#c8a060'][i], inner: '#f4f0e6', hat: i === 2 ? 'bowler' : undefined, hatColor: '#1d1d1d', hair: ['#c8702a', '#e2b64a', '#3a2a20', '#8a4a2a'][i], skin: '#f0c8a0', dress: i === 1 || i === 3 });
const net = (g, w, h) => { g.fillStyle = 'rgba(244,240,230,.15)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f0e6'; g.lineWidth = 3; for (let x = 0; x <= w; x += w / 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += h / 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h * .14); };
const mansion = (g, w, h) => { const s = w * .0024; g.scale(s, s); g.fillStyle = '#e8dcc0'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.rect(-180, -60, 360, 160); g.fill(); g.stroke();
  g.fillStyle = '#c8b890'; g.beginPath(); g.moveTo(-70, -60); g.lineTo(0, -130); g.lineTo(70, -60); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5a4a3a'; for (let i = 0; i < 6; i++) { g.fillRect(-160 + i * 56, -30, 30, 44); g.fillRect(-160 + i * 56, 40, 30, 44); } g.fillRect(-20, 40, 40, 60); };

const openCard = card({ bg: '#e9dfc8', title: 'BADMINTON IS NAMED', sub: 'AFTER A MANSION', draw: mansion });
const oldCard = card({ bg: '#f2ead8', title: 'SHUTTLECOCK GAMES', sub: 'CENTURIES OLD IN ASIA', draw: SP.shuttle });
const poonaCard = versus({ title: 'FIRST NAME', a: ['THE TOWN', 'POONA', '#c8702a'], b: ['THE GAME', 'POONA!', '#8e2a30'] });
const houseCard = card({ bg: '#2f3a5a', title: 'BADMINTON HOUSE', sub: 'THE DUKE OF BEAUFORT’S ESTATE', color: '#f4ead0', subColor: GOLD, draw: mansion, lines: false });
const rulesCard = card({ bg: '#f2ead8', title: 'THE FIRST RULES', sub: 'TODAY: AN OLYMPIC SPORT', draw: SP.letter });

export const sets = {
  india: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', mountains: 0xc8a06a, birds: true,
    props: [['palm', [-4.4, 0, -4]], ['palm', [4.8, 0, -5]], ['tent', [-6, 0, -8]], ['tent', [5, 0, -9]], ['screen', [0, 1.6, -2.6], { w: 4, h: .8, draw: net }], ['sign', [-3, 0, -1.8], { text: 'POONA' }]],
    people: [...[0, 1, 2].map(i => ({ who: OFFICER(i), pos: [[-1.6, 0, -1.4], [1.6, 0, -4], [3, 0, -1.6]][i], h: 2.4, act: t => ({ expr: ['determined', 'grin', 'proud'][i], arm: t % 1.4 < .7 ? 'up' : 'present', hold: i < 2 ? HD(SP.racket, 120) : HD(SP.shuttle, 90), react: [[14.5 + i * .1, 'jump']] }) }))] }),
  asia: (W, S) => W.outdoor({ sky: 'day', ground: 'stone', town: 'old', townRadius: [14, 30], trees: 4,
    props: [['lamppost', [-3, 0, -2]], ['bush', [3.6, 0, -3]]],
    people: [...[0, 1].map(i => ({ who: PLAYER(i), pos: [-1.4 + i * 2.8, 0, -1.8], h: 2.2, act: t => ({ expr: 'happy', arm: t % 1 < .5 ? 'up' : 'present', hold: i ? HD(SP.shuttle, 90) : undefined, react: [[3 + i * .5, 'hop']] }) }))] }),
  ship: (W, S) => LIB.harbour(W, { people: [{ who: OFFICER(0), pos: [0, 0, -1.4], h: 2.4, act: t => ({ expr: 'proud', arm: 'wave', hold: HD(SP.racket, 120) }) }] }),
  lawn: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', birds: true, trees: 6,
    props: [['house', [0, 0, -14]], ['house', [-5, 0, -14]], ['house', [5, 0, -14]], ['screen', [0, 1.6, -2.8], { w: 4.4, h: .8, draw: net }], ['table', [-4.4, 0, -2.6]], ['bush', [4.6, 0, -3.4]], ['sign', [3.4, 0, -1.8], { text: 'BADMINTON HOUSE' }]],
    people: [{ who: DUKE, pos: [-2.4, 0, -1.4], h: 2.5, act: t => ({ expr: t < 22 ? 'smug' : 'proud', arm: t < 22 ? 'present' : 'point' }) },
      ...[0, 1, 2, 3].map(i => ({ who: GUEST(i), pos: [[1, 0, -1.6], [-1.2, 0, -4.2], [1.8, 0, -4.4], [3, 0, -2]][i], h: 2.3, act: t => ({ expr: t < 24 ? 'happy' : 'starstruck', arm: t % 1.2 < .6 ? 'up' : 'cheer', hold: i < 3 ? HD(SP.racket, 110) : undefined, react: [[24.4 + i * .1, 'jump']] }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Badminton is actually named after a mansion.
  { at: 0, graphic: openCard },
  // You see, people in Asia had played with shuttlecocks for centuries.
  { set: 'asia', at: 2.4, tr: ['whip', .28], ...S.cam.drone({ points: [[-6, 6, 9], [-2, 3.6, 4.6], [0, 2.4, 1.8]], look: [0, 1.4, -1.8] }), cover: false },
  { at: 4.4, graphic: oldCard },
  // In the 1860s, British army officers in India added a net and made it a contest.
  { set: 'india', at: 5.8, tr: ['scroll', .9, '1860s', 'INDIA'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 4.6, 6], [-1, 2.4, 1.8]], look: [-1, 1.5, -2] }), cover: false },
  { set: 'india', at: 8.4, ...S.cam.low({ target: [-1.6, H, -1.4], yaw: 25, d: 3.2 }), cover: false },
  { set: 'india', at: 9.8, ...S.cam.high({ target: [0, 1.4, -2.6], yaw: -15, d: 7 }), cover: false },
  // They played it so much in the town of Poona that it took the town's name. Poona.
  { set: 'india', at: 11.4, ...S.cam.low({ target: [3, H, -1.6], yaw: -25, d: 3.2 }), cover: false },
  { at: 13.0, graphic: poonaCard },
  // Then officers brought it home to England.
  { set: 'ship', at: 15.0, tr: ['whip', .28], ...S.cam.pull({ target: [0, H, -1.4], yaw: 15, d: 5 }), cover: false },
  // In 1873, it was played at a party on the Duke of Beaufort's country estate.
  { set: 'lawn', at: 16.7, tr: ['scroll', .9, '1873', 'ENGLAND'], ...S.cam.drone({ points: [[0, 9, 14], [0, 5, 7], [-1.6, 2.4, 2]], look: [-2.4, 1.5, -1.4] }), cover: false },
  { set: 'lawn', at: 19.4, ...S.cam.low({ target: [-2.4, H, -1.4], yaw: 25, d: 3 }), cover: false },
  // And the name of his estate? Badminton House.
  { set: 'host', at: 21.7, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 22.8, graphic: houseCard },
  // The guests loved it and called it the Badminton game.
  { set: 'lawn', at: 24.0, tr: ['zoom', .3], ...S.cam.high({ target: [.4, 1.3, -2.4], yaw: 15, d: 7.5 }), cover: false },
  // The name stuck. A few years later, the first official rules were written. Today it's an Olympic sport.
  { set: 'lawn', at: 26.3, ...S.cam.crash({ target: [1, H, -1.6], dir: [.1, .05, 1], d0: 5, d1: 3.4 }), cover: false },
  { at: 27.1, tr: ['page', .4], graphic: rulesCard },
  // So every match you play started with → back to the mansion
  { at: 30.9, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[5.9, 8.4, 'BRITISH OFFICERS', 'stationed in India'], [19.4, 21.7, 'DUKE OF BEAUFORT', 'the host']];
export const sfx = S => [
  [.1, 'hit', .6], [2.5, 'whoosh', .5], [3.0, 'hit', .4], [3.5, 'hit', .4], [4.5, 'paper', .5], [5.9, 'trumpet', .5], [8.5, 'hit', .5], [9.9, 'hit', .5], [11.5, 'whoosh', .5], [13.1, 'pop', .5],
  [14.5, 'stamp', .6], [15.1, 'shipbell', .6], [16.8, 'clink', .5], [19.5, 'laugh', .4], [21.7, 'riser', .5], [22.9, 'chime', .7], [24.1, 'applause', .5], [26.4, 'hit', .5], [27.2, 'paper', .5],
  [29.6, 'trumpet', .6], [31.0, 'hit', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'warm'], [2.4, 'calm'], [5.8, 'bright'], [15.0, 'warm'], [16.7, 'bright'], [21.7, 'tense'], [22.8, 'big'], [27.1, 'warm'], [29.5, 'big']], hits: [22.9] };
