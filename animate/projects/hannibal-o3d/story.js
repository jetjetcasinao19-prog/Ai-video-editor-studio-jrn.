// "Hannibal's Promise" — 2.5D STICKMAN CARTOON (origin3d) remake of ../hannibal-vox, on its voice-over (pauses
// trimmed, 1.08×). Hannibal on a war elephant in the snowy Alps; then the promise: Carthage, a nine-year-old begging
// his father Hamilcar to take him to war and swearing never to be a friend of Rome; 218 BC, the march from Spain over
// the Alps into Italy with dozens of elephants (map, then the crossing); many don't survive; Cannae, a Roman army about
// twice his size crushed (pincer graphic); Rome itself never taken — and back to the elephant in the snow.
//
// Facts used on screen (checked, as in hannibal-vox): at nine Hannibal asked his father Hamilcar to take him to war;
// as Hannibal later told it (Polybius 3.11), Hamilcar agreed if he swore never to be a friend of Rome; in 218 BC
// Hannibal marched from Spain (New Carthage) over the Alps into Italy with 37 war elephants (Polybius 3.42); many men
// and animals died on the way; at Cannae in 216 BC he destroyed a Roman army of about 86,000 with about 50,000
// (Polybius 3.107–117); he never took Rome.
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: "Hannibal's Promise", slug: 'hannibal-o3d', voice: 'voice.mp3', duration: 39.94,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  hook: 'PROMISED AT AGE 9', hookB: 'ROME’S GREATEST ENEMY', question: 'Would you keep a promise you made at nine?', thumbText: 'PROMISED AT AGE 9', thumbAt: 1.2,
  light: [[31.95, 'sunburst', 1.4]],
  hot: /enemy|promise|nine|war|swear|never|rome|alps|elephants|survive|cannae|crushes|knees/i,
  freeze: [[2.9, 'HANNIBAL', 'age 9, Carthage', 1.0]],
  fx: [['crushes', 'shake', .5], ['elephants.', 'punch', .3], ['knees.', 'stamp:SO CLOSE', .45]],
  sources: [['told', 'Polybius 3.11'], ['218', 'Polybius 3.42'], ['Cannae,', 'Polybius 3.107–117']],
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#8a8a92', '#3a5a8a'], paletteStrength: .2,
};

// ---- the cast ----
const HANNIBAL = { jacket: '#8e2a30', inner: '#c8a26a', robe: 90, belt: '#3a2a20', hat: 'helmet', skin: '#a8744c', hair: '#1d1816', face: 'long' };
const KID = { jacket: '#8e2a30', inner: '#f4ead0', robe: 110, skin: '#a8744c', hair: '#1d1816', face: 'small' };
const HAMILCAR = { jacket: '#5a3a2a', inner: '#c8a26a', robe: 120, belt: '#3a2a20', hat: 'helmet', skin: '#a8744c', hair: '#3a3030', mustache: true, age: true, face: 'wide' };
const PUNIC = (i) => ({ jacket: ['#c8a26a', '#5a6a3a', '#7a4a2a'][i % 3], inner: '#8a6a3a', robe: 80, hat: i % 2 ? 'cap' : 'helmet', hatColor: '#5a3a22', belt: '#3a2a20', skin: ['#a8744c', '#e2b48a', '#7a5238'][i % 3], hair: '#1d1816' });
const ROMAN = (i) => ({ jacket: '#a82a2a', inner: '#c8a26a', robe: 70, hat: 'helmet', belt: '#5a3a22', skin: ['#f6dcc4', '#e2b48a'][i % 2] });

// ---- 2D pictures ----
const armies = (g, w, h, u) => {      // Cannae: about 86,000 Romans vs about 50,000, then the pincer
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#17110f'; g.font = `${h * .04}px "Archivo Black"`; 
  const k = Math.min(1, u / .6), close = Math.min(1, Math.max(0, (u - .9) / .9));
  for (let i = 0; i < 86; i++) { const x = w * (.22 + (i % 14) * .04), y = h * (.3 + Math.floor(i / 14) * .03); g.fillStyle = '#a82a2a'; g.globalAlpha = k; g.fillRect(x, y, w * .028, h * .018); }
  for (let i = 0; i < 50; i++) { const side = i % 3, a = (i / 50) * Math.PI, x = side === 0 ? w * (.2 + (i / 50) * .6) : w * (side === 1 ? .12 + .08 * close : .86 - .08 * close), y = side === 0 ? h * (.58 - .06 * close) : h * (.3 + (i / 50) * .26) + h * .06 * close;
    g.fillStyle = '#c8a26a'; g.strokeStyle = '#17110f'; g.lineWidth = 2; g.globalAlpha = k; g.fillRect(x, y, w * .026, h * .016); g.strokeRect(x, y, w * .026, h * .016); } g.globalAlpha = 1;
  g.font = `${h * .028}px "Archivo Black"`; g.fillStyle = '#a82a2a'; g.fillText('ROME: ABOUT 86,000', w / 2, h * .8); g.fillStyle = '#7a5a20'; g.fillText('HANNIBAL: ABOUT 50,000', w / 2, h * .84);
};

// ---- the places ----
export const sets = {
  alps: (W, S) => W.outdoor({ sky: 'day', ground: 'snow', mountains: true, town: null, weather: ['snow', 'mist'],
    props: [['pine', [-6, 0, -6]], ['pine', [7, 0, -9]], ['pine', [-9, 0, -14]], ['pine', [4, 0, -16]], ['stones', [2.6, 0, 1.5]], ['stones', [-3, 0, -3]]],
    animals: [{ kind: 'elephant', pos: [0, 0, -1.2], h: 3.4, act: t => ({ walk: t < 2 || t > 37.9 ? .6 : (t > 18.9 && t < 24.3 ? .7 : 0), rider: HANNIBAL, riderExpr: t > 24.3 && t < 27.2 ? 'sad' : 'determined', armor: '#8e2a30' }) },
      { kind: 'elephant', pos: [-4.5, 0, -6], h: 3.2, act: t => ({ walk: .6, rider: PUNIC(1), riderExpr: t > 24.3 && t < 27.2 ? 'sad' : 'worried', armor: '#5a6a3a' }) },
      { kind: 'elephant', pos: [4.8, 0, -9], h: 3.2, act: t => ({ walk: t > 24.3 && t < 27.2 ? 0 : .6, rider: PUNIC(2), riderExpr: 'worried', armor: '#7a4a2a' }) }],
    people: [0, 1, 2, 3].map(i => ({ who: PUNIC(i), pos: [[-2.4, 2.4, -1.6, 1.8][i], 0, [1.2, 1, -3.4, -4][i]], h: 2.3, act: t => ({ expr: t > 24.3 && t < 27.2 ? (i % 2 ? 'sad' : 'tired') : 'determined', walk: t > 24.3 && t < 27.2 ? 0 : 1, tremble: t > 24.3 && t < 27.2 ? .8 : 0, arm: t > 24.3 && t < 27.2 ? 'droop' : 'hang', pose: i === 2 && t > 25.4 && t < 27.2 ? 'slump' : undefined }) })) }),
  oath: (W, S) => W.outdoor({ sky: 'golden', ground: 'sand', mountains: false, town: 'old', townRadius: [16, 30], smoke: [[0, 1.2, -4]],
    props: [['column', [-3.2, 0, -5], { h: 5.4 }], ['column', [3.2, 0, -5], { h: 5.4 }], ['table', [0, 0, -3.8]], ['candle', [-.5, 1.06, -3.8]], ['candle', [.5, 1.06, -3.8]], ['palm', [-6, 0, -7], { h: 5.5 }], ['palm', [6.5, 0, -8], { h: 6 }]],
    fx: [[12.75, 'glow', [0, 1.4, -3.8], 1.6]],
    people: [
      { who: KID, pos: [-.75, 0, -2.2], h: 1.65, act: t => ({ expr: t < 9 ? 'starstruck' : t < 12.7 ? 'determined' : t < 15 ? 'angry' : 'determined', arm: t < 9 ? 'up' : t > 12.7 && t < 15.1 ? 'up' : 'hang', react: [[6.0, 'jump'], [6.6, 'hop'], [12.8, 'nod']] }) },
      { who: HAMILCAR, pos: [.85, 0, -2.6], h: 2.5, act: t => ({ expr: t < 10.9 ? 'suspicious' : t < 12.6 ? 'think' : 'proud', arm: t > 11.6 && t < 12.6 ? 'point' : 'hips', bubble: t > 11.7 && t < 12.6 ? { text: 'ON ONE CONDITION.', kind: 'say' } : null, react: [[11.0, 'nod']] }) },
    ] }),
  cannae: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', groundOpts: { color: '#8aa04a' }, mountains: true, town: null, smoke: [[-10, 1, -18], [10, 1, -20]],
    crowds: [{ center: [0, 0, -8], n: 22, spread: [16, 4], era: 'legion', exprs: ['shock', 'worried', 'shock', 'confused'] }, { center: [-9, 0, -4], n: 8, spread: [4, 5], era: 'punic', exprs: ['determined', 'grin'], cheer: [[31.4, 34]] }, { center: [9, 0, -4], n: 8, spread: [4, 5], era: 'punic', exprs: ['determined', 'grin'], cheer: [[31.4, 34]] }],
    animals: [{ kind: 'elephant', pos: [0, 0, -1.4], h: 3.4, act: t => ({ walk: 0, rider: HANNIBAL, riderExpr: t < 31.8 ? 'grin' : 'angry', armor: '#8e2a30' }) }] }),
  rome: (W, S) => W.outdoor({ sky: 'dusk', ground: 'dirt', mountains: true, town: 'old', townRadius: [14, 28],
    props: [['greatwall', [0, 0, 0], { pts: [[-16, -9], [-8, -9.3], [0, -9], [8, -9.4], [16, -9]], amp: 0, h: 3.4, every: 3, color: 0xc8b898 }], ['sign', [2.6, 0, -7.6], { text: 'ROMA', bg: '#a82a2a' }]],
    people: [
      ...[0, 1, 2].map(i => ({ who: ROMAN(i), pos: [-2 + i * 2, 3.4, -9.3], h: 2.2, act: t => ({ expr: t < 33.4 ? 'worried' : 'happy', arm: t > 33.6 ? 'cheer' : 'hang', react: [[33.7 + i * .1, 'hop']] }) })),
      { who: HANNIBAL, pos: [0, 0, -1.4], h: 2.5, act: t => ({ expr: t < 33.3 ? 'determined' : 'furious', arm: t < 33.3 ? 'point' : 'hips', react: [[33.5, 'shake']] }) },
    ] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 36 ? 'smug' : 'wink' }) }] }),
};

const H = 1.5, ELEPHANT = [0, 3.5, -1.2], KIDF = [-.75, 1.05, -2.2], DAD = [.85, H, -2.6];
export const shots = S => [
  // 0.00 Rome's greatest enemy made his promise when he was nine years old.
  { set: 'alps', at: 0, ...S.cam.crash({ target: ELEPHANT, dir: [.35, .05, 1], d0: 13, d1: 7.5, fov: 44 }), cover: false },
  { set: 'alps', at: 1.26, ...S.cam.low({ target: ELEPHANT, yaw: 30, d: 7.5 }), cover: false },
  { set: 'oath', at: 2.23, tr: ['flash', .3], ...S.cam.crash({ target: KIDF, dir: [-.2, .05, 1], d0: 4, d1: 1.8 }), cover: false },
  // 4.24 Carthage, North Africa.
  { at: 4.24, graphic: S.G.map({ points: [[10.3, 36.85, 'Carthage']], region: [-2, 22, 30, 46], title: 'NORTH AFRICA' }) },
  // 5.72 Hannibal begs his father, the general Hamilcar, to take him to war.
  { set: 'oath', at: 5.72, tr: ['zoom', .3], ...S.cam.orbit({ target: [0, 1.3, -2.4], r: 4.4, from: -25, to: 10, fov: 44 }) },
  { set: 'oath', at: 7.54, ...S.cam.crash({ target: DAD, dir: [.25, .1, 1], d0: 4.5, d1: 2.3 }), cover: false },
  { set: 'oath', at: 8.2, ...S.cam.low({ target: KIDF, yaw: -20, d: 2.6 }), cover: false },
  // 9.33 As Hannibal later told it, his father agreed on one condition:
  { set: 'oath', at: 9.33, ...S.cam.side({ target: [0, 1.3, -2.4], yaw: 0, d: 5 }), cover: false },
  { set: 'oath', at: 11.31, ...S.cam.push({ target: DAD, dir: [.3, .05, 1], d0: 3.6, d1: 2.6 }), cover: false },
  // 12.72 swear never to be a friend of Rome.
  { set: 'oath', at: 12.72, ...S.cam.dollyZoom({ target: KIDF, d0: 1.8, d1: 4, fov0: 46 }), cover: false },
  { set: 'oath', at: 14.0, ...S.cam.high({ target: [0, 1.2, -3], yaw: 0, d: 4.5 }), cover: false },
  // 14.99 He keeps that promise.
  { set: 'oath', at: 14.99, A: [[-1.6, 1.4, .4], KIDF, 40], B: [[-1.2, 1.3, -.1], KIDF, 38], cover: false },
  // 16.19 218 BC. Now a general, Hannibal marches an army from Spain over the snowy Alps into Italy,
  { set: 'alps', at: 16.19, tr: ['scroll', .95, '218 BC', 'THE MARCH'], ...S.cam.drone({ points: [[-12, 12, 18], [-6, 8, 10], [-2, 5, 6]], look: [0, 1.5, -4] }), cover: false },
  { set: 'alps', at: 17.77, ...S.cam.crash({ target: ELEPHANT, dir: [-.3, .05, 1], d0: 12, d1: 7.4 }), cover: false },
  { at: 19.36, graphic: S.G.map({ points: [[-.98, 37.6, 'Spain'], [7, 45.5, 'Alps'], [12.5, 41.9, 'Italy']], route: true, region: [-6, 18, 34, 50], title: '218 BC · THE MARCH' }) },
  { set: 'alps', at: 21.29, A: [[13, 6, 9], [0, 2, -5], 50], B: [[11, 7, 6], [0, 2, -6], 48], speed: 1, dof: .2, cover: false },
  // 22.51 with dozens of war elephants.
  { set: 'alps', at: 22.51, ...S.cam.side({ target: [0, 2.2, -5], yaw: 0, d: 10 }), cover: false },
  { set: 'alps', at: 23.6, ...S.cam.low({ target: [.8, 3, -1.2], yaw: 50, d: 8.5 }), cover: false },
  // 24.31 Many soldiers and elephants don't survive the crossing.
  { set: 'alps', at: 24.31, tr: ['dissolve', .35], A: [[3, 2.6, 6], [0, 1.4, -2], 50], B: [[2.4, 2.2, 5], [0, 1.2, -2], 48], speed: 1, cover: false },
  { set: 'alps', at: 25.94, A: [[-3.5, 2.2, 7], [0, 1.6, -2.5], 50], B: [[-4.5, 3, 9.5], [0, 1.8, -3], 52], speed: 1, cover: false },
  // 27.13 Two years later, at Cannae, he crushes a Roman army about twice the size of his own,
  { set: 'cannae', at: 27.13, tr: ['scroll', .95, '216 BC', 'CANNAE'], ...S.cam.drone({ points: [[0, 14, 16], [0, 9, 10], [0, 5, 6]], look: [0, 1, -6] }), cover: false },
  { set: 'cannae', at: 28.77, ...S.cam.crash({ target: [0, 3.2, -1.4], dir: [.2, .05, 1], d0: 8, d1: 4.4 }), cover: false },
  { at: 29.44, graphic: armies },
  // 31.85 but he never takes the city of Rome itself.
  { set: 'rome', at: 31.85, tr: ['whip', .28], A: [[3, 1.8, 4.6], [-.6, 2.8, -7], 52], B: [[2.4, 1.7, 3.8], [-.6, 3, -8], 50], cover: false },
  { set: 'rome', at: 33.31, ...S.cam.crash({ target: [0, H, -1.4], dir: [.1, .05, 1], d0: 4, d1: 2.2 }), cover: false },
  // 34.32 A child's promise that nearly brought Rome to its knees.
  { set: 'studio', at: 34.32, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'oath', at: 36.15, tr: ['dissolve', .35], ...S.cam.drone({ points: [[0, 1.6, 1.4], [0, 3.6, 4], [0, 8, 8]], look: [[-.6, 1.1, -2.2], [0, 1.4, -3], [0, 2, -10]] }), cover: false },
  // 37.95 Every legend has a beginning.  → back to the elephant of the first shot
  { set: 'alps', at: 37.95, tr: ['dissolve', .3], A: [[.35 * 10 / 1.06, 3.5 + .05 * 10 / 1.06, -1.2 + 10 / 1.06], ELEPHANT, 44], B: [[.35 * 13 / 1.06, 3.5 + .05 * 13 / 1.06, -1.2 + 13 / 1.06], ELEPHANT, 44], speed: 1, cover: false },
];

export const tags = [['Carthage,', 'war.', 'CARTHAGE', 'about 238 BC'], ['Two', 'own,', 'CANNAE', '216 BC']];
export const sfx = S => [
  [.05, 'trumpet', .7], ['enemy', 'hit', .6], ['promise', 'chime', .5], ['nine', 'pop', .6], ['Carthage,', 'paper', .5], ['begs', 'boing', .5], ['Hamilcar,', 'gong', .4], ['war.', 'impact', .6],
  ['condition:', 'subdrop', .5], ['swear', 'swell', .8], ['Rome.', 'thud', .7], ['218', 'whoosh', .5], ['marches', 'steps:snow', .8, 2.4], ['elephants.', 'trumpet', .9], ["don't", 'subdrop', .6],
  ['Cannae,', 'gong', .6], ['crushes', 'impact', .9], ['twice', 'pop', .6], [32.13, 'buzzer', .5], ['itself.', 'thud', .6], ['knees.', 'stamp', .8], ['legend', 'trumpet', .6],
];
export const music = { era: 'orchestral', moods: [[0, 'big'], [2.2, 'warm'], [12.7, 'tense'], [16.2, 'big'], [24.3, 'calm'], [27.1, 'big'], [31.8, 'tense'], [34.3, 'warm']], hits: [28.85] };
