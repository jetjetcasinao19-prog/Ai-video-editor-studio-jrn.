// "Rugby's Origin Story Might Be Fake" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 7.
// The legend: 1823, Rugby School, William Webb Ellis catches the ball and runs with it; the problem: the story first
// appeared in 1876, four years after he died, from one old boy, Matthew Bloxam, who wasn't there and heard it from an
// unnamed source; nobody cared — the school put up a plaque and the World Cup trophy bears his name; loop. No logos.
//
// Facts (two sources each): the only source is Matthew Bloxam's 1876 letter to The Meteor (Rugby School's magazine),
// citing an unnamed informant; Webb Ellis died in 1872 in France; an 1895 Old Rugbeian Society inquiry found no
// evidence; a plaque at Rugby School (1895–1900) honours him; the Rugby World Cup trophy is the Webb Ellis Cup.
// Sources: World Rugby Museum; BBC; Rugby School; Britannica; World Rugby; Wikipedia "William Webb Ellis".
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: "Rugby's Origin Story Might Be Fake", slug: 'rugby-o3d', voice: 'voice.mp3', duration: 31.42,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /fake|legend|1823|webb|ellis|ran|rules|born|problem|1876|died|bloxam|wasn.t|never|plaque|trophy|cup/i,
  hook: 'RUGBY’S ORIGIN IS FAKE?', hookB: 'THE WEBB ELLIS MYTH',
  rehook: [14.6, 'HERE’S THE PROBLEM'],
  pops: [[4.7, '1823', 1.0]],
  freeze: [[6.6, 'W. WEBB ELLIS', 'Rugby School pupil', 1.0]],
  fx: [[12.6, 'shake', .4], [20.4, 'stamp:DIED 1872', .5], [26.7, 'stamp:NO', .5]],
  waitFor: [9.2, 26.7, 'WAIT FOR IT'],
  sources: [[3.6, 'World Rugby Museum'], [16.0, 'BBC · Britannica'], [27.5, 'Rugby School']],
  series: 'SPORTS ORIGINS', part: 7,
  cameo: { set: 'field', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Does it matter if the story is true?',
  description: 'The legend says that in 1823 a schoolboy named William Webb Ellis picked up the ball and ran. But the story first appeared in 1876 — four years after he died — from a man who wasn’t there. The World Cup trophy still bears his name.',
  thumbText: 'RUGBY’S ORIGIN IS FAKE?', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a6a3a', '#2f5d8a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const BOY = i => ({ jacket: ['#8e2a30', '#2f3a6a', '#3a5a3a', '#4a3a2a', '#2a2a30'][i], inner: '#f4f0e6', hat: i === 0 ? undefined : 'cap', hatColor: '#2a2a30', hair: ['#3a2a20', '#c8a060', '#8a4a2a', '#3a2a20', '#e2b64a'][i], skin: ['#f0c8a0', '#e8c098', '#f0d0b0', '#e8b890', '#f0c8a0'][i] });
const BLOXAM = { jacket: '#2a2a30', inner: '#f4f0e6', hair: '#e8e4dc', beard: '#e8e4dc', glasses: true, skin: '#f0c8a0', face: 'long' };

const openCard = card({ bg: '#a8c890', title: 'RUGBY’S ORIGIN STORY', sub: 'MIGHT BE FAKE', draw: SP.rugbyBall, st: 'MYTH?' });
const legendCard = versus({ title: 'THE LEGEND', a: ['THE RULE', 'KICK IT', '#5a4a3a'], b: ['WEBB ELLIS', 'RAN WITH IT', '#8e2a30'] });
const datesCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'CHECK THE DATES', sub: 'THE STORY CAME LATE' })(g, w, h, u); g.textAlign = 'center';
  [['1823', 'THE "RUN"', INK], ['1872', 'ELLIS DIES', '#5a4a3a'], ['1876', 'STORY APPEARS', RED]].forEach(([y, l, c], i) => { if (u * 3 > i) { g.fillStyle = c; g.font = `${h * .06}px "Archivo Black"`; g.fillText(y, w * .3, h * (.45 + i * .1)); g.font = `${h * .028}px "Archivo Black"`; g.textAlign = 'left'; g.fillText(l, w * .45, h * (.44 + i * .1)); g.textAlign = 'center'; } }); };
const sourceCard = versus({ title: 'THE ONLY SOURCE', a: ['BLOXAM', 'WASN’T THERE', '#5a4a3a'], b: ['HIS SOURCE', 'NO NAME', '#8e2a30'] });
const plaqueCard = card({ bg: '#e9dfc8', title: 'A PLAQUE ANYWAY', sub: 'RUGBY SCHOOL', draw: SP.plaque });
const cupCard = card({ bg: '#2f3a5a', title: 'THE WORLD CUP TROPHY', sub: 'NAMED AFTER HIM', color: '#f4ead0', subColor: GOLD, draw: SP.trophy, lines: false });

const school = (o = {}) => ({ sky: 'day', ground: 'grass', town: 'old', townRadius: [16, 30], trees: 6, birds: true, ...o });
export const sets = {
  field: (W, S) => W.outdoor(school({ props: [['house', [0, 0, -13]], ['house', [-7, 0, -12]], ['tree', [6, 0, -7]], ['fence', [-5, 0, -4]], ['sign', [4, 0, -3], { text: 'RUGBY SCHOOL' }]],
    people: [{ who: BOY(0), pos: [0, 0, -1.6], h: 2.2, act: t => t < 10.7 ? ({ expr: 'determined', arm: 'hang' }) : ({ expr: t < 13 ? 'grin' : 'proud', arm: 'present', hold: HD(SP.rugbyBall, 120), pos: [-(t - 10.7) * 1.4 % 5, 0, -1.6], react: [[10.7, 'jump']] }) },
      ...[1, 2, 3, 4].map(i => ({ who: BOY(i), pos: [[-2.6, 0, -3], [2.6, 0, -2.6], [-1.2, 0, -4.4], [1.6, 0, -4.6]][i - 1], h: 2.1, act: t => ({ expr: t < 11 ? 'happy' : t < 14 ? 'shock' : 'furious', arm: t < 11 ? 'cheer' : t < 14 ? 'cover' : 'point', react: [[12.6 + i * .1, 'jump']] }) }))] })),
  study: (W, S) => LIB.office1930(W, { wall: '#c8b890', window: 'night', props: [['desk', [0, 0, -2.4]], ['candle', [.8, 1.0, -2.4]], ['books', [-.6, 1.0, -2.4], { n: 3 }], ['shelf', [-3.6, 0, -3.4]]],
    people: [{ who: BLOXAM, pos: [0, 0, -1.5], h: 2.4, act: t => ({ expr: t < 23.8 ? 'smug' : 'wink', arm: t < 23 ? 'paint' : 'shrug', hold: t < 23 ? 'pen' : 'paper', pose: t < 23 ? 'sit' : undefined }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 27 ? 'suspicious' : 'smug', arm: t < 27 ? 'chin' : 'point' }) }] }),
  stadium: (W, S) => W.outdoor(school({ town: undefined, trees: 0, props: [['billboard', [0, 0, -9], { draw: cupCard }]],
    crowds: [{ center: [0, 0, -3], n: 14, spread: [10, 2.6], era: 'modern', h: 2.1, exprs: ['starstruck', 'grin', 'happy'], cheer: [[28, 30.4]] }] })),
};
const H = 1.4;
export const shots = S => [
  // Rugby's origin story might actually be fake.
  { at: 0, graphic: openCard },
  { set: 'host', at: 1.3, tr: ['zoom', .3], ...S.cam.crash({ target: [0, 1.5, -.6], dir: [.1, .05, 1], d0: 4, d1: 2.4 }), cover: false },
  // You see, the legend says that in 1823, a schoolboy named William Webb Ellis was playing football at Rugby School in England.
  { set: 'field', at: 2.6, tr: ['scroll', .9, '1823', 'RUGBY, ENGLAND'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 4.6, 6], [0, 2.4, 2]], look: [0, 1.3, -1.6] }), cover: false },
  { set: 'field', at: 6.0, ...S.cam.low({ target: [0, H, -1.6], yaw: 20, d: 3 }), cover: false },
  { set: 'field', at: 8.5, ...S.cam.orbit({ target: [0, 1.2, -3], r: 6, from: 30, to: 0 }), cover: false },
  // He caught the ball, and instead of kicking it, he ran with it.
  { set: 'field', at: 10.2, ...S.cam.side({ target: [-1.4, H, -1.6], yaw: 35, d: 4.4 }), cover: false },
  // Against the rules. A new sport was born.
  { at: 12.6, graphic: legendCard },
  // But here's the problem.
  { set: 'host', at: 14.6, tr: ['page', .4], ...S.cam.push({ target: [0, 1.5, -.6], d0: 4, d1: 2.6 }), cover: false },
  // That story first appeared in 1876, four years after Webb Ellis died.
  { at: 15.6, graphic: datesCard },
  // It came from one old student, Matthew Bloxam, who wasn't there.
  { set: 'study', at: 20.6, tr: ['whip', .28], ...S.cam.push({ target: [0, 1.3, -1.5], d0: 5, d1: 3 }), cover: false },
  { set: 'study', at: 22.4, ...S.cam.side({ target: [0, 1.3, -1.5], yaw: 30, d: 3 }), cover: false },
  // He heard it from someone he never named.
  { at: 23.8, graphic: sourceCard },
  // Did that stop anyone? No.
  { set: 'host', at: 25.5, tr: ['whip', .28], ...S.cam.crash({ target: [0, 1.5, -.6], dir: [-.1, .05, 1], d0: 3.6, d1: 2.2 }), cover: false },
  // The school put up a plaque.
  { at: 26.8, graphic: plaqueCard },
  // And the Rugby World Cup trophy is named after him.
  { set: 'stadium', at: 28.0, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 8, 12], [0, 5, 7], [0, 3, 3]], look: [0, 1.6, -5] }), cover: false },
  { at: 29.1, graphic: cupCard },
  // Which is why → back to the opening card
  { at: 30.3, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[20.8, 22.4, 'MATTHEW BLOXAM', 'old student, 1876']];
export const sfx = S => [
  [.1, 'whistle', .6], [1.4, 'whoosh', .5], [2.7, 'crowd', .4], [6.1, 'ding', .5], [8.6, 'whoosh', .5], [10.3, 'thud', .5], [10.7, 'gallop', .5], [12.7, 'gasp', .6], [13.8, 'cheer', .5],
  [14.6, 'riser', .5], [15.7, 'paper', .5], [17.6, 'stamp', .5], [20.4, 'gong', .5], [20.7, 'clock', .4], [22.5, 'pencil', .5], [23.9, 'buzzer', .6], [25.6, 'whoosh', .5], [26.7, 'stamp', .7],
  [26.9, 'stone', .5], [28.1, 'crowd', .6], [29.2, 'trumpet', .6], [30.4, 'whistle', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'warm'], [2.6, 'bright'], [10.2, 'big'], [14.6, 'tense'], [25.5, 'warm'], [28.0, 'big']], hits: [14.6] };
