// "The First Puck Was Made to Save Windows" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 9.
// March 3, 1875: engineer James Creighton brings hockey indoors at Montreal's Victoria Skating Rink; outdoors they
// used a ball, but indoors it would fly into the crowd and through the glass; the newspaper ad promises a flat round
// piece of wood so it can't leave the ice — the first puck; nine a side, about 40 spectators; Creighton's team wins
// 2–1; the game ends in a fight; two years later the first rules; the rink's size still matches NHL rinks; loop.
// No league or team logo is drawn.
//
// Facts (two sources each): the first organized indoor game was March 3, 1875 at the Victoria Skating Rink in Montreal,
// organized by James Creighton; the Montreal Gazette notice promised a flat, circular piece of wood to keep the ball
// from leaving the ice and endangering spectators; nine players a side; about 40 spectators; Creighton's team won 2–1;
// reports describe a fight/scuffle at the end; Creighton's rules were published in the Gazette in 1877; the rink's
// 200 × 85 ft surface matches the NHL standard. Sources: IIHF; Hockey Hall of Fame; Canadian Encyclopedia; CBC;
// Montreal Gazette archive; Smithsonian.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'The First Puck Was Made to Save Windows', slug: 'hockey-o3d', voice: 'voice.mp3', duration: 33.78,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /first|puck|windows|1875|creighton|indoors|victoria|montreal|ball|crowd|glass|newspaper|flat|wood|ice|40|won|fight|rules|nhl|rink/i,
  hook: 'THE PUCK SAVED WINDOWS', hookB: 'HOCKEY’S FIRST INDOOR GAME',
  rehook: [12.5, 'A BALL INDOORS?'],
  pops: [[3.8, 'MARCH 3, 1875', 1.0], [22.7, '40 FANS', .9]],
  freeze: [[6.0, 'CREIGHTON', 'young engineer', 1.0]],
  fx: [[15.6, 'shake', .5], [26.9, 'shake', .6], [26.9, 'stamp:FIGHT!', .5]],
  waitFor: [10.9, 26.2, 'WAIT FOR IT'],
  sources: [[3.8, 'IIHF · Hockey Hall of Fame'], [16.7, 'Montreal Gazette, 1875'], [29.4, 'Canadian Encyclopedia']],
  series: 'SPORTS ORIGINS', part: 9,
  cameo: { set: 'rink', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Would hockey work with a ball?',
  description: 'In 1875 James Creighton moved hockey indoors in Montreal — but a bouncing ball would smash the windows and hit the crowd. So the newspaper ad promised a flat, round piece of wood instead. The first puck. The game ended in a fight.',
  thumbText: 'THE PUCK SAVED WINDOWS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4f4f8', '#2f5d8a', '#5a4a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const CREIGHTON = { jacket: '#2f3a6a', inner: '#f4f0e6', hair: '#3a2a20', mustache: true, skin: '#f0c8a0', face: 'long' };
const PLAYER = i => ({ jacket: i % 2 ? '#8e2a30' : '#f4f0e6', inner: i % 2 ? '#f4f0e6' : '#2f3a6a', hat: 'cap', hatColor: i % 2 ? '#8e2a30' : '#2f3a6a', hair: ['#3a2a20', '#c8a060', '#8a4a2a', '#1d1816'][i], mustache: i === 2, skin: ['#f0c8a0', '#e8c098', '#f0d0b0', '#e8b890'][i] });
const ball = (g, w) => { const s = w * .0024; g.scale(s, s); g.beginPath(); g.arc(0, 0, 120, 0, 6.3); g.fillStyle = '#e8e0d0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); };
const stick = (g, w) => { const s = w * .0024; g.scale(s, s); g.rotate(-.5); g.fillStyle = '#a8602a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-20, -220); g.lineTo(10, -220); g.lineTo(20, 120); g.lineTo(110, 150); g.lineTo(100, 190); g.lineTo(-20, 170); g.closePath(); g.fill(); g.stroke(); };

const openCard = card({ bg: '#e8eef4', title: 'THE FIRST PUCK', sub: 'WAS MADE TO SAVE WINDOWS', draw: SP.puck });
const ballCard = versus({ title: 'A BALL INDOORS?', a: ['OUTSIDE', 'FINE', '#3a5a3a'], b: ['INSIDE', 'SMASH!', '#8e2a30'] });
const adCard = (g, w, h, u) => { card({ bg: '#e9dfc8', title: 'THE NEWSPAPER AD', sub: 'MONTREAL, MARCH 1875' })(g, w, h, u); g.save(); g.translate(w / 2, h * .56); g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 5;
  g.fillRect(-w * .4, -h * .14, w * .8, h * .28); g.strokeRect(-w * .4, -h * .14, w * .8, h * .28); g.fillStyle = INK; g.textAlign = 'center'; g.font = `${h * .022}px Georgia`;
  ['HOCKEY AT THE RINK TONIGHT', 'played with a flat, circular', 'piece of wood — so it', 'cannot leave the ice'].forEach((t, i) => g.fillText(t, 0, -h * .08 + i * h * .05)); g.restore(); };
const scoreCard = versus({ title: 'FINAL SCORE', a: ['CREIGHTON', '2', '#2f3a6a'], b: ['THE OTHERS', '1', '#8e2a30'] });
const rulesCard = card({ bg: '#f2ead8', title: 'THE FIRST RULES · 1877', sub: 'AND THE SAME RINK SIZE TODAY', draw: SP.letter });

export const sets = {
  rink: (W, S) => W.room({ w: 16, d: 12, h: 6, wall: '#8a6a4a', floor: 'marble', floorOpts: { color: '#e8f0f8', color2: '#c8d8e8' }, rug: false, window: 'night', lamp: true, grade: ['#ffd8a0', .08],
    props: [['chandelier', [0, 5, -2]], ['fence', [-6, 0, -4.6]], ['fence', [0, 0, -5]], ['fence', [6, 0, -4.6]], ['sign', [-5, 2.6, -5.6], { text: 'VICTORIA RINK' }]],
    crowds: [{ center: [0, 0, -5.4], n: 12, spread: [12, .8], era: '1860s', h: 2, exprs: ['happy', 'shock', 'grin'], cheer: [[24.4, 26.2]] }],
    people: [{ who: CREIGHTON, pos: [-1.2, 0, -1.6], h: 2.4, act: t => ({ expr: t < 12 ? 'proud' : t < 21 ? 'think' : t < 26.8 ? 'grin' : 'furious', arm: t < 12 ? 'present' : t < 21 ? 'chin' : t < 26.8 ? 'cheer' : 'up', hold: t > 21 ? HD(stick, 120) : undefined, react: [[24.7, 'jump']] }) },
      ...[0, 1, 2, 3].map(i => ({ who: PLAYER(i), pos: [[1.6, 0, -2.2], [-3, 0, -3], [3.4, 0, -3.4], [0, 0, -3.8]][i], h: 2.3, act: t => ({ expr: t > 26.8 ? ['furious', 'angry', 'furious', 'dizzy'][i] : 'determined', arm: t > 26.8 ? (t % .6 < .3 ? 'up' : 'point') : 'hang', hold: HD(stick, 120), react: [[27 + i * .15, 'jump']] }) }))] }),
  outside: (W, S) => W.outdoor({ sky: 'day', ground: 'snow', mountains: 0xe8eef4, snow: true, town: '1860s', townRadius: [14, 30],
    props: [['pine', [-4, 0, -4]], ['pine', [4.6, 0, -5]], ['sign', [3, 0, -2.4], { text: 'MONTREAL' }]],
    people: [...[0, 1].map(i => ({ who: PLAYER(i), pos: [-1.4 + i * 2.8, 0, -1.8], h: 2.3, act: t => ({ expr: 'happy', arm: 'present', hold: i ? HD(ball, 100) : HD(stick, 120) }) }))] }),
  window: (W, S) => W.room({ w: 8, d: 6, h: 4.4, wall: '#8a6a4a', floor: 'marble', floorOpts: { color: '#e8f0f8', color2: '#c8d8e8' }, rug: false, window: 'night', lamp: true,
    crowds: [{ center: [0, 0, -2.6], n: 6, spread: [6, .8], era: '1860s', h: 2, exprs: ['scared', 'shock', 'scared'], cheer: [] }],
    people: [{ who: CREIGHTON, pos: [0, 0, -1.2], h: 2.4, act: t => ({ expr: 'shock', arm: 'cover', hold: HD(ball, 90) }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The first puck was made to save windows.
  { at: 0, graphic: openCard },
  // You see, on March 3, 1875, a young engineer named James Creighton brought hockey indoors,
  { set: 'rink', at: 2.2, tr: ['scroll', .9, '1875', 'MONTREAL'], ...S.cam.drone({ points: [[0, 6, 9], [0, 4, 5], [-1, 2.4, 1.6]], look: [-1.2, 1.4, -1.6] }), cover: false },
  { set: 'rink', at: 5.5, ...S.cam.low({ target: [-1.2, H, -1.6], yaw: 25, d: 3 }), cover: false },
  // at the Victoria Skating Rink in Montreal.
  { set: 'rink', at: 8.2, ...S.cam.orbit({ target: [0, 1.4, -3], r: 6, from: 30, to: -15 }), cover: false },
  // Outside, people played with a ball.
  { set: 'outside', at: 10.9, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.8], d0: 6, d1: 4 }), cover: false },
  // But a bouncing ball indoors? That's flying into the crowd, and through the glass.
  { at: 12.5, tr: ['page', .4], graphic: ballCard },
  { set: 'window', at: 14.1, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.2], dir: [.1, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  // So the newspaper ad promised a flat, round piece of wood instead, so it couldn't leave the ice.
  { at: 16.4, tr: ['page', .4], graphic: adCard },
  // The first puck.
  { at: 21.0, graphic: openCard },
  // Nine players a side. 40 people watched.
  { set: 'rink', at: 21.5, tr: ['zoom', .3], ...S.cam.high({ target: [0, 1.2, -3], yaw: 0, d: 8 }), cover: false },
  { set: 'rink', at: 22.7, ...S.cam.drone({ points: [[4, 3, 0], [2, 2.6, -1], [0, 2.4, -1.6]], look: [0, 1.2, -5.4] }), cover: false },
  // Creighton's team won, 2 goals to 1.
  { at: 23.9, graphic: scoreCard },
  { set: 'rink', at: 25.0, ...S.cam.low({ target: [-1.2, H, -1.6], yaw: -20, d: 3 }), cover: false },
  // And then the game ended in a fight.
  { set: 'rink', at: 26.2, ...S.cam.high({ target: [.6, 1.2, -3], yaw: 20, d: 7 }), cover: false },
  // Two years later, he published the first rules.
  { at: 27.3, tr: ['page', .4], graphic: rulesCard },
  // And the size of that rink is still the size of NHL rinks.
  { set: 'host', at: 29.4, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'rink', at: 30.7, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 9, 10], [0, 7, 6], [0, 6, 3]], look: [0, 0, -3] }), cover: false },
  // And it all started with → back to the puck
  { at: 32.5, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[21.5, 22.7, 'NINE A SIDE', 'March 3, 1875']];
export const sfx = S => [
  [.1, 'hit', .6], [2.3, 'whoosh', .5], [5.6, 'ding', .5], [8.3, 'crowd', .4], [11.0, 'boing', .5], [12.6, 'boing', .5], [14.2, 'gasp', .5], [15.6, 'impact', .7], [16.0, 'splat', .3],
  [16.5, 'paper', .5], [17.8, 'typewriter', .5], [21.0, 'thud', .6], [21.6, 'whistle', .6], [22.8, 'crowd', .5], [24.0, 'buzzer', .6], [24.8, 'cheer', .6], [26.3, 'whistle', .7],
  [26.9, 'impact', .6], [27.2, 'thud', .5], [27.4, 'paper', .5], [29.5, 'whoosh', .5], [30.8, 'riser', .5], [32.6, 'hit', .6],
];
export const music = { era: 'ragtime', moods: [[0, 'warm'], [2.2, 'bright'], [12.5, 'tense'], [16.4, 'warm'], [21.0, 'big'], [26.2, 'tense'], [27.3, 'warm'], [30.7, 'big']], hits: [15.6] };
