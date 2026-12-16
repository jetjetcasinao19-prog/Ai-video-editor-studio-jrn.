// "Boston's Deadly Molasses Wave" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 3.
// Jan 15 1919, Boston's North End: a 50-ft tank holding 2.3 million gallons of molasses bursts on a warm day; a wave up
// to 25 ft high moves at 35 mph; it wrecks the elevated railway and pushes buildings off foundations; 21 people die;
// rescuers wade for days, the harbor stays brown for months; the tank had leaked from the start and was painted brown
// to hide it; loop. Handled with care: nobody is shown hurt — people run, the wave is a brown wall.
//
// Facts (two sources each): City of Boston (boston.gov); History.com; NBC News; Mental Floss; Atlas Obscura;
// Wikipedia. 2.3 million gallons; ~35 mph; up to 25 ft; 21 dead, ~150 injured; tank built 1915, leaked, painted brown.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: "Boston's Deadly Molasses Wave", slug: 'molasses-flood-o3d', voice: 'voice.mp3', duration: 34.34,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /1919|wave|molasses|boston|tank|2\.3|million|gallons|rumble|burst|25|35|miles|faster|train|buildings|21|harbor|brown|leaked|painted|hide/i,
  hook: 'A WAVE OF MOLASSES', hookB: 'HIT BOSTON',
  rehook: [12.1, 'THEN THE TANK BURST'],
  pops: [[16.7, '35 MPH', 1.0]],
  freeze: [],
  fx: [[12.6, 'shake', .7], [19.1, 'shake', .5], [30.2, 'stamp:COVER-UP', .5]],
  waitFor: [8.8, 26.8, 'WAIT FOR IT'],
  sources: [[3.6, 'City of Boston'], [13.1, 'History.com · NBC News'], [28.1, 'Mental Floss']],
  series: 'HISTORY’S STRANGEST', part: 3,
  cameo: { set: 'street', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Could you outrun a 35 mph wave?',
  description: 'On January 15, 1919, a tank holding 2.3 million gallons of molasses burst in Boston’s North End. A brown wave up to 25 feet high tore through the streets at 35 mph. The tank had leaked for years — its owners painted it brown to hide it.',
  thumbText: 'A 35 MPH WAVE OF MOLASSES', thumbAt: 1.0,
  palette: ['#1d2a3a', '#5a3010', '#e2b64a', '#f4ead0', '#8e2a30', '#5a4a3a'], paletteStrength: .16,
};
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const BOS = i => ({ jacket: ['#3a3a3a', '#5a4a3a', '#2f3a6a', '#7a5a3a', '#4a3a2a'][i], inner: '#f4f0e6', hat: ['cap', 'bowler', undefined, 'cap', 'bowler'][i], hatColor: '#2a2a2a', dress: i === 2, hair: ['#3a2a20', '#5a3a22', '#c8702a', '#1d1816', '#9a9a9a'][i], mustache: i === 1 || i === 4, skin: ['#f0c8a0', '#e8c098', '#f0d0b0', '#e8b890', '#f0c8a0'][i] });
const RESCUER = i => ({ jacket: '#2f3a6a', inner: '#f4f0e6', hat: 'cap', hatColor: '#f4f0e6', hair: '#3a2a20', skin: ['#f0c8a0', '#e8b890'][i] });
const tankCardP = { name: 'tank', w: 5, h: 6, frame: false, live: true, light: true, pos: [0, 3, -9], draw: C((g, w, h, t) => HK.tank(g, w, h, t < 12.6 ? 0 : (t - 12.6) * .6 + .5)) };
const waveCardP = { name: 'wave', w: 16, h: 6, frame: false, live: true, light: true, pos: [0, 3, -10], draw: C((g, w, h, t) => HK.wave(g, w * .9, h, t)) };
const moveWave = from => (t, set) => { const m = set.objs.wave?.mesh; if (!m) return; const k = Math.max(0, t - from); m.position.z = Math.min(-5, -10 + k * 2.2); m.visible = t > from; };

const openCard = card({ bg: '#e9dfc8', title: 'BOSTON, 1919', sub: 'A WAVE OF MOLASSES', draw: HK.wave });
const tankInfo = versus({ title: 'THE TANK', a: ['HEIGHT', '5 STORIES', '#5a4a3a'], b: ['INSIDE', '2.3M GAL', '#8e2a30'] });
const speedCard = versus({ title: 'THE WAVE', a: ['HEIGHT', 'UP TO 25 FT', '#5a3010'], b: ['SPEED', '35 MPH', '#8e2a30'] });
const coverCard = card({ bg: '#2f3a5a', title: 'IT LEAKED FROM DAY ONE', sub: 'SO THEY PAINTED IT BROWN', color: '#f4ead0', subColor: GOLD, draw: HK.tank, lines: false });

export const sets = {
  street: (W, S) => LIB.street1860(W, { sky: 'day', props: [['lamppost', [-3, 0, -1]], ['lamppost', [3.5, 0, -1]], ['sign', [-2.6, 0, -2.6], { text: 'COMMERCIAL ST.' }]], cards: [tankCardP, waveCardP], tick: moveWave(12.8),
    people: [...[0, 1, 2, 3, 4].map(i => ({ who: BOS(i), pos: [[-2, 0, -1.6], [.4, 0, -1.4], [2.4, 0, -2], [-3.4, 0, -3.2], [3.6, 0, -3.4]][i], h: 2.3,
      act: t => (t < 11 ? { expr: ['happy', 'smile', 'happy', 'grin', 'smile'][i], arm: ['wave', 'hips', 'present', 'hang', 'hips'][i] } : t < 12.6 ? { expr: 'confused', arm: 'chin' } : { expr: 'scared', arm: 'cover', react: [[12.7 + i * .1, 'jump']] }) }))] }),
  rail: (W, S) => LIB.railway(W, { cards: [waveCardP], tick: moveWave(18.6),
    people: [{ who: BOS(1), pos: [2.4, 0, -1.2], h: 2.3, act: t => ({ expr: t < 19 ? 'shock' : 'scared', arm: 'cover' }) }] }),
  cleanup: (W, S) => LIB.harbour(W, { grade: ['#6a4020', .35],
    people: [...[0, 1].map(i => ({ who: RESCUER(i), pos: [-1.6 + i * 3, 0, -1.6], h: 2.3, act: t => ({ expr: 'tired', arm: t % 1.6 < .8 ? 'droop' : 'hold' }) }))] }),
  office: (W, S) => LIB.office1930(W, { props: [['officedesk', [0, 0, -2.6]], ['papers', [0, 1.06, -2.6]], ['frame', [0, 2.8, -4.3], { w: 1.3, h: .9, draw: coverCard }]],
    people: [{ who: { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#5a3010', hair: '#9a9a9a', glasses: true, skin: '#f0c8a0', face: 'long' }, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 29.6 ? 'think' : 'suspicious', arm: t < 29.6 ? 'chin' : 'point', hold: 'paper' }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'worried', arm: 'chin' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // In 1919, a wave of molasses swept through Boston.
  { at: 0, graphic: openCard },
  { set: 'street', at: 1.6, tr: ['zoom', .3], ...S.cam.low({ target: [0, 2.6, -9], yaw: 10, d: 9 }), cover: false },
  // You see, in the North End stood a giant tank, five stories tall, holding 2.3 million gallons of molasses.
  { set: 'street', at: 3.2, tr: ['scroll', .9, 'NORTH END', 'BOSTON, MASS.'], ...S.cam.drone({ points: [[-8, 9, 10], [-3, 6, 4], [0, 3, 1]], look: [0, 3, -9] }), cover: false },
  { at: 6.4, graphic: tankInfo },
  // On January 15th, a warm winter day, people heard a deep rumble.
  { set: 'street', at: 8.8, tr: ['whip', .28], ...S.cam.side({ target: [0, H, -1.6], yaw: 25, d: 5 }), cover: false },
  { set: 'street', at: 10.8, ...S.cam.crash({ target: [.4, H, -1.4], dir: [.1, .05, 1], d0: 4, d1: 2.4 }), cover: false },
  // Then the tank burst.
  { set: 'street', at: 12.1, ...S.cam.low({ target: [0, 3, -9], yaw: -10, d: 8 }), cover: false },
  // A brown wave up to 25 feet high rushed through the streets at 35 miles per hour. Faster than anyone could run.
  { set: 'street', at: 13.1, ...S.cam.high({ target: [0, 1.2, -4], yaw: 15, d: 8.5 }), cover: false },
  { at: 15.2, graphic: speedCard },
  { set: 'street', at: 17.5, ...S.cam.high({ target: [0, 1.6, -4], yaw: 0, d: 10 }), cover: false },
  // It knocked a train off its tracks and pushed buildings off their foundations.
  { set: 'street', at: 19.0, ...S.cam.orbit({ target: [0, 1.6, -3], r: 8, from: 35, to: 10 }), cover: false },
  // 21 people died.
  { set: 'host', at: 22.2, tr: ['dissolve', .3], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 3 }), grade: ['#506080', .3], cover: false },
  // Rescuers waded through it for days, and the harbor stayed brown for months.
  { set: 'cleanup', at: 23.4, tr: ['dissolve', .3], ...S.cam.drone({ points: [[0, 6, 8], [0, 4, 4.6], [0, 2.4, 2]], look: [0, 1.4, -2] }), cover: false },
  { set: 'cleanup', at: 25.3, ...S.cam.side({ target: [0, H, -1.6], yaw: -25, d: 6 }), cover: false },
  // Investigators later learned the tank had leaked from the start. The owners just painted it brown to hide it.
  { set: 'office', at: 26.8, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { at: 29.6, graphic: coverCard },
  // That's why Boston remembers how, in 1919, → back to the opening card
  { at: 31.6, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[23.6, 25.3, 'RESCUERS', 'sailors, police, firemen']];
export const sfx = S => [
  [.1, 'subdrop', .5], [1.7, 'creak', .5], [3.3, 'whoosh', .4], [6.5, 'pop', .5], [8.9, 'crowd', .4], [10.9, 'thunder', .4], [12.2, 'impact', .8], [12.6, 'subdrop', .7], [13.2, 'pour', .7],
  [15.3, 'pop', .5], [17.6, 'gasp', .5], [19.1, 'impact', .6], [19.6, 'thud', .5], [22.3, 'swell', .3], [23.5, 'pour', .4], [26.9, 'paper', .5], [29.7, 'stamp', .6], [31.7, 'subdrop', .4],
];
export const music = { era: 'ragtime', moods: [[0, 'tense'], [3.2, 'warm'], [8.8, 'calm'], [12.1, 'tense'], [22.2, 'calm'], [26.8, 'tense'], [31.6, 'calm']], hits: [12.2] };
