// "A Wave of Syrup Flooded Boston" — SAMPLE of the Dec 2026 crew pass (energetic cartoon voice, US comparisons,
// more action). Facts as in molasses-flood-o3d (City of Boston, History.com, NBC News, Mental Floss). 2.3 million
// gallons ≈ 3.5 Olympic pools (660,000 gal each); a 35 mph wave beats Usain Bolt's ~28 mph top speed (NBC News).
// Handled with care: nobody is shown hurt — people run, the wave is a brown wall.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'A Wave of Syrup Flooded Boston', slug: 'molasses-flood-v2-o3d', voice: 'voice.mp3', duration: 31.3,
  pace: 1.25, pulse: .03, punch: .14, camSpeed: 2,
  hot: /giant|wave|syrup|flooded|american|boston|1919|tank|five|million|gallons|molasses|olympic|pools|goo|boom|rips|twenty-five|roars|thirty-five|faster|sprinter|train|buildings|craziest|leaked|painted|brown|hide/i,
  hook: 'A WAVE OF SYRUP', hookB: 'FLOODED A U.S. CITY',
  rehook: [12.7, 'BOOM!'],
  pops: [[17.1, '35 MPH', 1.0]],
  freeze: [],
  fx: [[12.9, 'shake', .8], [20.1, 'shake', .5], [28.4, 'stamp:COVER-UP', .5]],
  waitFor: [10.0, 24.9, 'WAIT FOR IT'],
  sources: [[3.5, 'City of Boston'], [14.4, 'History.com · NBC News'], [26.3, 'Mental Floss']],
  series: 'HISTORY’S STRANGEST', part: 3,
  cameo: { set: 'street', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Could you outrun it?',
  description: 'Boston, January 15, 1919: a tank holding 2.3 million gallons of molasses burst. A brown wave up to 25 feet high tore down the street at 35 mph — faster than an Olympic sprinter. The tank had leaked for years.',
  thumbText: 'A 35 MPH WAVE OF SYRUP', thumbAt: 1.0,
  palette: ['#1d2a3a', '#5a3010', '#e2b64a', '#f4ead0', '#8e2a30', '#5a4a3a'], paletteStrength: .14,
};
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const BOS = i => ({ jacket: ['#3a3a3a', '#5a4a3a', '#2f3a6a', '#7a5a3a', '#4a3a2a'][i], inner: '#f4f0e6', hat: ['cap', 'bowler', undefined, 'cap', 'bowler'][i], hatColor: '#2a2a2a', dress: i === 2, hair: ['#3a2a20', '#5a3a22', '#c8702a', '#1d1816', '#9a9a9a'][i], mustache: i === 1 || i === 4, skin: ['#f0c8a0', '#e8c098', '#f0d0b0', '#e8b890', '#f0c8a0'][i] });
const RESCUER = i => ({ jacket: '#2f3a6a', inner: '#f4f0e6', hat: 'cap', hatColor: '#f4f0e6', hair: '#3a2a20', skin: ['#f0c8a0', '#e8b890'][i] });
const tankCardP = { name: 'tank', w: 5, h: 6, frame: false, live: true, light: true, pos: [0, 3, -9], draw: C((g, w, h, t) => HK.tank(g, w * 1.3, h, t < 12.9 ? 0 : (t - 12.9) * .6 + .5)) };
const waveCardP = { name: 'wave', w: 16, h: 6, frame: false, live: true, light: true, pos: [0, 3, -10], draw: C((g, w, h, t) => HK.wave(g, w * .9, h, t)) };
const moveWave = from => (t, set) => { const m = set.objs.wave?.mesh; if (!m) return; const k = Math.max(0, t - from); m.position.z = Math.min(-5, -10 + k * 2.2); m.visible = t > from; };
const run = (x0, i, from) => t => t < from ? x0 : x0 + (i % 2 ? 1 : -1) * Math.min(5, (t - from) * (2.4 + i * .3));

const openCard = card({ bg: '#e9dfc8', title: 'BOSTON, 1919', sub: 'A GIANT WAVE OF SYRUP', draw: HK.wave });
const poolCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: '2.3 MILLION GALLONS', sub: 'MORE THAN 3 OLYMPIC POOLS' })(g, w, h, u); g.save(); g.translate(w / 2, h * .55); for (let i = 0; i < 3; i++) if (u * 3.2 > i) { g.fillStyle = '#5a3010'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-w * .36, -h * .1 + i * h * .07, w * .72, h * .055); g.strokeRect(-w * .36, -h * .1 + i * h * .07, w * .72, h * .055); } g.restore(); };
const speedCard = versus({ title: 'WHO WINS?', a: ['THE WAVE', '35 MPH', '#5a3010'], b: ['OLYMPIC SPRINTER', '~28 MPH', '#2f5d8a'] });
const coverCard = card({ bg: '#2f3a5a', title: 'IT LEAKED FOR YEARS', sub: 'SO THEY PAINTED IT BROWN', color: '#f4ead0', subColor: GOLD, draw: HK.tank, lines: false });

export const sets = {
  street: (W, S) => LIB.street1860(W, { sky: 'day', props: [['lamppost', [-3, 0, -1]], ['lamppost', [3.5, 0, -1]], ['sign', [-2.6, 0, -2.6], { text: 'COMMERCIAL ST.' }]], cards: [tankCardP, waveCardP], tick: moveWave(13.1),
    people: [...[0, 1, 2, 3, 4].map(i => ({ who: BOS(i), pos: [[-2, 0, -1.6], [.4, 0, -1.4], [2.4, 0, -2], [-3.4, 0, -3.2], [3.6, 0, -3.4]][i], h: 2.3,
      act: t => (t < 11.7 ? { expr: ['happy', 'smile', 'happy', 'grin', 'smile'][i], arm: ['wave', 'hips', 'present', 'hang', 'hips'][i] }
        : t < 12.9 ? { expr: 'confused', arm: 'chin', still: true }
        : { expr: 'scared', arm: 'cover', x: run([-2, .4, 2.4, -3.4, 3.6][i], i, 13.3 + i * .1)(t), walk: true, flip: i % 2 === 0, react: [[13 + i * .1, 'jump']] }) }))] }),
  rail: (W, S) => LIB.railway(W, { grade: ['#6a4020', .2], people: [{ who: BOS(1), pos: [2.4, 0, -1.2], h: 2.3, act: t => ({ expr: 'scared', arm: 'cover', x: run(2.4, 1, 20)(t), walk: t > 20 }) }] }),
  cleanup: (W, S) => LIB.harbour(W, { grade: ['#6a4020', .35],
    people: [...[0, 1].map(i => ({ who: RESCUER(i), pos: [-1.6 + i * 3, 0, -1.6], h: 2.3, act: t => ({ expr: 'tired', arm: t % 1.2 < .6 ? 'droop' : 'hold', x: -1.6 + i * 3 + Math.sin(t * 1.4 + i) * .4, walk: true }) }))] }),
  office: (W, S) => LIB.office1930(W, { props: [['officedesk', [0, 0, -2.6]], ['papers', [0, 1.06, -2.6]], ['frame', [0, 2.8, -4.3], { w: 1.3, h: .9, draw: coverCard }]],
    people: [{ who: { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#5a3010', hair: '#9a9a9a', glasses: true, skin: '#f0c8a0', face: 'long' }, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 27.3 ? 'suspicious' : 'angry', arm: t < 27.3 ? 'chin' : 'point', hold: 'paper', react: [[25.5, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 24 ? 'worried' : 'shock', arm: t < 24 ? 'chin' : 'point', react: [[24.9, 'jump']] }) }] }),
};
const H = 1.5;
export const shots = S => [
  // A giant wave of syrup flooded an American city!
  { at: 0, graphic: openCard },
  { set: 'street', at: 1.4, tr: ['zoom', .3], ...S.cam.low({ target: [0, 2.6, -9], yaw: 10, d: 9 }), cover: false },
  // Boston, 1919.
  { set: 'street', at: 2.9, tr: ['scroll', .9, '1919', 'BOSTON, MASS.'], ...S.cam.drone({ points: [[-8, 9, 10], [-3, 6, 4], [0, 3, 1]], look: [0, 3, -9] }), cover: false },
  // Picture a steel tank five stories tall, packed with two point three million gallons of molasses.
  { set: 'street', at: 4.1, ...S.cam.low({ target: [0, 3.4, -9], yaw: -20, d: 7 }), cover: false },
  { set: 'street', at: 6.6, ...S.cam.orbit({ target: [0, 3, -9], r: 9, from: 30, to: -15 }), cover: false },
  // That's more than three Olympic pools of sticky goo.
  { at: 8.9, graphic: poolCard },
  // January fifteenth. A warm day.
  { set: 'street', at: 11.1, tr: ['whip', .28], ...S.cam.side({ target: [0, H, -1.6], yaw: 25, d: 5 }), cover: false },
  // Then, boom! The tank rips open.
  { set: 'street', at: 12.6, ...S.cam.low({ target: [0, 3, -9], yaw: -10, d: 8 }), cover: false },
  // A brown wave, twenty-five feet high, roars down the street at thirty-five miles per hour.
  { set: 'street', at: 14.0, ...S.cam.high({ target: [0, 1.6, -4], yaw: 0, d: 10 }), cover: false },
  { set: 'street', at: 15.7, ...S.cam.crash({ target: [.4, H, -1.4], dir: [.1, .05, 1], d0: 4.4, d1: 2.6 }), cover: false },
  { set: 'street', at: 16.9, ...S.cam.orbit({ target: [0, 1.6, -3], r: 8, from: 35, to: 10 }), cover: false },
  // Faster than an Olympic sprinter!
  { at: 18.4, graphic: speedCard },
  // It knocks a train off its tracks. It shoves buildings off their foundations.
  { set: 'rail', at: 19.9, tr: ['whip', .28], ...S.cam.side({ target: [0, 1.6, -3], yaw: 30, d: 7 }), cover: false },
  { set: 'street', at: 21.4, ...S.cam.high({ target: [0, 2, -6], yaw: 15, d: 11 }), cover: false },
  // Twenty-one people lost their lives.
  { set: 'cleanup', at: 23.2, tr: ['dissolve', .3], ...S.cam.drone({ points: [[0, 6, 8], [0, 4, 4.6], [0, 2.4, 2]], look: [0, 1.4, -2] }), grade: ['#506080', .3], cover: false },
  // And the craziest part? The tank had leaked for years.
  { set: 'host', at: 24.8, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -.6], dir: [.1, .05, 1], d0: 3.6, d1: 2.2 }), cover: false },
  // The owners just painted it brown to hide the leaks.
  { set: 'office', at: 27.2, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { at: 28.4, graphic: coverCard },
  // That's why Boston never forgets the day → back to the opening card
  { at: 29.9, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[23.4, 24.8, 'RESCUERS', 'sailors, police, firemen']];
export const sfx = S => [
  [.1, 'subdrop', .6], [1.5, 'creak', .5], [3.0, 'whoosh', .5], [4.2, 'creak', .5], [9.0, 'pour', .5], [11.2, 'crowd', .4], [12.0, 'thunder', .5], [12.7, 'impact', .9], [12.9, 'subdrop', .8],
  [13.3, 'pour', .8], [14.1, 'gasp', .6], [15.8, 'whoosh', .5], [17.0, 'riser', .4], [18.5, 'pop', .6], [20.0, 'impact', .7], [20.3, 'thud', .6], [21.5, 'impact', .6], [23.3, 'swell', .3],
  [24.9, 'riser', .4], [27.3, 'paper', .5], [28.5, 'stamp', .6], [30.0, 'subdrop', .4],
];
export const music = { era: 'ragtime', moods: [[0, 'tense'], [2.9, 'bright'], [11.1, 'calm'], [12.7, 'tense'], [23.2, 'calm'], [24.8, 'tense'], [29.9, 'calm']], hits: [12.7] };
