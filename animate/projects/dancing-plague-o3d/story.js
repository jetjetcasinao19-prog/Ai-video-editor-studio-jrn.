// "The City That Couldn't Stop Dancing" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 2.
// July 1518, Strasbourg: Frau Troffea dances in the street for days, no music, no joy; dozens join; up to ~400 by
// August; the council's cure is more dancing — a stage and hired musicians; it makes it worse; some reportedly
// collapse; the worst cases are taken to a shrine and it fades; cause unknown, mass stress (famine, disease) is the
// leading idea; loop. No deaths are shown: dancers only stumble and sit down.
//
// Facts (two sources each): History.com; National Geographic; Public Domain Review (John Waller); Wikipedia
// "Dancing plague of 1518"; Popular Science. Began July 14 1518; 50–400 dancers; stage in the horse/grain market,
// paid musicians; dancers taken to the shrine of St Vitus near Saverne; cause debated (mass psychogenic illness).
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: "The City That Couldn't Stop Dancing", slug: 'dancing-plague-o3d', voice: 'voice.mp3', duration: 32.28,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /1518|city|dancing|dance|strasbourg|troffea|music|smile|days|dozens|400|cure|stage|musicians|worse|collapsed|shrine|stopped|nobody|famine|disease/i,
  hook: 'A CITY COULDN’T STOP', hookB: 'DANCING',
  rehook: [14.9, 'THE CURE? MORE DANCING'],
  pops: [],
  freeze: [[5.7, 'FRAU TROFFEA', 'the first dancer', 1.0]],
  fx: [[19.1, 'shake', .4], [26.3, 'stamp:UNSOLVED', .5]],
  waitFor: [9.5, 22.3, 'WAIT FOR IT'],
  sources: [[3.8, 'History.com · Nat Geo'], [16.4, 'Public Domain Review'], [27.6, 'Popular Science']],
  series: 'HISTORY’S STRANGEST', part: 2,
  cameo: { set: 'street', pos: [5.4, 0, -4.4], h: .6 },
  question: 'What do you think caused it?',
  description: 'In July 1518 a woman in Strasbourg started dancing in the street and didn’t stop. Within weeks up to 400 people joined her. The city’s cure: a stage and hired musicians. It made things worse.',
  thumbText: 'THEY COULDN’T STOP DANCING', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a5a3a', '#5a4a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const TROFFEA = { jacket: '#8e2a30', inner: '#e8dcc0', dress: true, robe: 200, hair: '#8a4a2a', skin: '#f0c8a0' };
const TOWN = i => ({ jacket: ['#3a5a3a', '#5a4a3a', '#2f3a6a', '#7a5a3a', '#6a2a3a', '#4a4a3a'][i % 6], inner: '#e8dcc0', dress: i % 2 === 1, robe: i % 2 ? 190 : undefined, hat: ['cap', undefined, 'beret', undefined, 'bowler', 'cap'][i % 6], hatColor: ['#5a4a3a', '#e8dcc0', '#2a2a30', '#000', '#c8b890', '#3a3a2a'][i % 6], hair: ['#3a2a20', '#c8702a', '#5a3a22', '#e2b64a'][i % 4], skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i % 3], beard: i === 4 ? '#5a3a22' : undefined });
const COUNCIL = i => ({ jacket: ['#2a2a30', '#5a2a3a', '#2a3a2a'][i], inner: '#f4f0e6', robe: 180, hat: 'beret', hatColor: '#1d1d1d', hair: '#9a9a9a', beard: i === 0 ? '#9a9a9a' : undefined, skin: '#f0c8a0' });
const drum = (g, w) => { const s = w * .0024; g.scale(s, s); g.fillStyle = '#c8402e'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.rect(-90, -50, 180, 100); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -50, 90, 22, 0, 0, 6.3); g.fillStyle = '#f4ead0'; g.fill(); g.stroke(); };
const dance = (t, i) => ({ arm: ['cheer', 'up', 'wave', 'cheer'][Math.floor(t * 2 + i) % 4], react: [[Math.floor(t * 1.6 + i * .3) / 1.6, 'hop']] });

const openCard = card({ bg: '#e9dfc8', title: 'STRASBOURG, 1518', sub: 'NOBODY COULD STOP DANCING', draw: drum });
const countCard = versus({ title: 'IT SPREAD', a: ['JULY', '1 WOMAN', '#5a4a3a'], b: ['AUGUST', 'UP TO 400', '#8e2a30'] });
const cureCard = card({ bg: '#2f3a5a', title: 'THE CURE?', sub: 'A STAGE AND PAID MUSICIANS', color: '#f4ead0', subColor: GOLD, draw: drum, lines: false });
const whyCard = versus({ title: 'WHAT CAUSED IT?', a: ['NOBODY', 'KNOWS', '#5a4a3a'], b: ['BEST GUESS', 'STRESS', '#8e2a30'] });

const old = (o = {}) => ({ sky: 'day', ground: 'cobble', town: 'old', townRadius: [12, 28], birds: true, ...o });
export const sets = {
  street: (W, S) => W.outdoor(old({ props: [['lamppost', [-3.6, 0, -2]], ['barrel', [3.6, 0, -2.4]], ['crate', [4.2, 0, -3]], ['sign', [-2.4, 0, -4.2], { text: 'STRASBOURG' }]],
    people: [{ who: TROFFEA, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 22 ? 'closed' : 'tired', ...(t < 25 ? dance(t, 0) : { arm: 'droop' }) }) },
      ...[0, 1, 2, 3, 4, 5].map(i => ({ who: TOWN(i), pos: [[-2.4, 0, -2.6], [2.2, 0, -2.4], [-1.2, 0, -4.2], [1.4, 0, -4.4], [-3.6, 0, -4.6], [3.4, 0, -4.8]][i], h: 2.3,
        act: t => (t < 10.6 + i * .3 ? { expr: ['shock', 'confused', 'worried', 'shock', 'suspicious', 'scared'][i], arm: 'cover' } : t < 25 ? { expr: ['dizzy', 'closed', 'tired', 'dizzy', 'closed', 'tired'][i], ...dance(t, i) } : { expr: 'tired', arm: 'droop' }) }))] })),
  stage: (W, S) => W.outdoor(old({ props: [['table', [0, 0, -2.6], { w: 4 }], ['table', [0, 0, -3.4], { w: 4 }], ['lamppost', [-4, 0, -2]], ['sign', [3.6, 0, -1.8], { text: 'HORSE MARKET' }]],
    people: [...[0, 1, 2].map(i => ({ who: COUNCIL(i), pos: [-4.2 + i * .9, 0, -.8], h: 2.3, act: t => ({ expr: t < 19 ? 'proud' : 'shock', arm: t < 19 ? 'present' : 'facepalm' }) })),
      ...[0, 1].map(i => ({ who: TOWN(i + 2), pos: [3 + i * 1.2, 0, -1.2], h: 2.2, act: t => ({ expr: 'happy', arm: 'hold', hold: HD(drum, 110) }) })),
      ...[0, 1, 2].map(i => ({ who: TOWN(i), pos: [-1.2 + i * 1.2, 1, -3], h: 2.2, act: t => ({ expr: t < 19 ? 'closed' : 'dizzy', ...dance(t, i) }) }))] })),
  shrine: (W, S) => W.outdoor({ sky: 'golden', ground: 'grass', mountains: 0x7a8a6a, trees: 0, pines: 10, birds: true,
    props: [['arch', [0, 0, -4.6]], ['column', [-2.2, 0, -4]], ['column', [2.2, 0, -4]], ['candle', [-.6, 0, -3.6]], ['candle', [.6, 0, -3.6]]],
    people: [...[0, 1, 2].map(i => ({ who: TOWN(i), pos: [-1.6 + i * 1.6, 0, -2], h: 2.3, act: t => ({ expr: t < 24.6 ? 'tired' : 'closed', ...(t < 24.6 ? dance(t * .5, i) : { arm: 'droop' }) }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 27 ? 'think' : 'smug', arm: t < 27 ? 'chin' : 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // In 1518, an entire city couldn't stop dancing.
  { at: 0, graphic: openCard },
  { set: 'street', at: 1.5, tr: ['zoom', .3], ...S.cam.orbit({ target: [0, 1.3, -3], r: 6, from: 25, to: -10 }), cover: false },
  // You see, that July, in Strasbourg, a woman named Frau Troffea stepped into the street and started to dance.
  { set: 'street', at: 3.4, tr: ['scroll', .9, 'JULY 1518', 'STRASBOURG'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 4.6, 6], [0, 2.4, 2]], look: [0, 1.4, -1.6] }), cover: false },
  { set: 'street', at: 5.6, ...S.cam.low({ target: [0, H, -1.6], yaw: 20, d: 3 }), cover: false },
  // No music. No smile. She kept going for days.
  { set: 'street', at: 8.4, ...S.cam.crash({ target: [0, 1.9, -1.6], dir: [.1, .05, 1], d0: 4, d1: 2.4 }), cover: false },
  { set: 'street', at: 9.5, ...S.cam.side({ target: [0, H, -1.6], yaw: -35, d: 3.6 }), cover: false },
  // Within weeks, dozens joined her. By August, as many as 400 people were dancing in the streets.
  { set: 'street', at: 10.6, ...S.cam.high({ target: [0, 1.2, -3.2], yaw: 10, d: 8 }), cover: false },
  { at: 12.6, graphic: countCard },
  // The city's cure? More dancing. They built a stage and hired musicians to keep everyone moving.
  { set: 'stage', at: 14.9, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 6, 8], [0, 4, 4.6], [0, 2.8, 2]], look: [0, 2, -3] }), cover: false },
  { at: 16.4, graphic: cureCard },
  { set: 'stage', at: 17.9, ...S.cam.low({ target: [3.6, H, -1.2], yaw: -20, d: 3.2 }), cover: false },
  // It made things worse. Some dancers reportedly collapsed and never got up.
  { set: 'stage', at: 19.1, ...S.cam.crash({ target: [-3.3, H, -.8], dir: [.2, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  { set: 'street', at: 20.0, tr: ['dissolve', .3], ...S.cam.pull({ target: [0, 1.2, -3], yaw: 10, d: 7 }), grade: ['#506080', .3], cover: false },
  // Finally, the worst cases were taken to a shrine, and slowly, the dancing stopped.
  { set: 'shrine', at: 22.3, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 7, 10], [0, 4, 5], [0, 2.4, 1.6]], look: [0, 1.6, -3] }), cover: false },
  { set: 'shrine', at: 24.5, ...S.cam.low({ target: [0, H, -2], yaw: 15, d: 4 }), cover: false },
  // What caused it? Nobody knows for sure. Many historians blame stress from famine and disease.
  { set: 'host', at: 26.0, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 27.6, graphic: whyCard },
  // So remember, in 1518, → back to the opening card
  { at: 30.1, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[16.6, 17.9, 'CITY COUNCIL', 'Strasbourg, 1518']];
export const sfx = S => [
  [.1, 'bells', .5], [1.6, 'steps:stone', .5], [3.5, 'whoosh', .4], [5.7, 'ding', .4], [8.5, 'gasp', .5], [9.6, 'steps:stone', .5], [10.7, 'crowd', .4], [12.7, 'pop', .5], [14.9, 'trumpet', .5],
  [16.5, 'whoosh', .4], [18.0, 'clink', .4], [19.2, 'thud', .6], [20.1, 'swell', .4], [22.4, 'bells', .5], [24.6, 'chime', .5], [26.1, 'riser', .4], [27.7, 'paper', .5], [30.2, 'bells', .5],
];
export const music = { era: 'baroque', moods: [[0, 'warm'], [3.4, 'calm'], [10.6, 'bright'], [14.9, 'big'], [19.1, 'tense'], [22.3, 'calm'], [26.0, 'tense'], [30.1, 'warm']], hits: [19.1] };
