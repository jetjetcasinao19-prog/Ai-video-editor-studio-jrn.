// "The Marathon Myth" — 2.5D STICKMAN CARTOON (origin3d) remake of ../marathon-vox, on its voice-over (pauses trimmed,
// 1.08×). Modern marathon runners pounding a city street; 490 BC, the Persian army landing at Marathon; Athens sending
// Pheidippides to Sparta for help (map); the Athenians win; centuries later writers add a dramatic twist — a runner
// races to Athens, announces victory and drops; Herodotus never mentions that run; the 1879 poem; Michel Bréal's idea
// for the 1896 Olympics — and back to the modern runners of the first shot.
//
// Facts used on screen (checked, as in marathon-vox): in 490 BC a Persian army landed at Marathon, about 40 km from
// Athens; Athens sent the runner Pheidippides to Sparta (about 240 km) to ask for help (Herodotus, Histories
// 6.105–106); the Athenians won; the run from Marathon to Athens and the runner's death appear only in much later
// writers (Plutarch, Lucian, c. 100–170 AD) — Herodotus never mentions it; Robert Browning's 1879 poem "Pheidippides"
// made it famous ("Rejoice, we conquer!"); Michel Bréal proposed a Marathon-to-Athens race for the first modern
// Olympics in Athens, 1896 (Encyclopaedia Britannica; World Athletics).
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: 'The Marathon Myth', slug: 'marathon-o3d', voice: 'voice.mp3', duration: 42.55,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  hook: 'THE MARATHON MYTH', hookB: 'IT PROBABLY NEVER HAPPENED', question: 'Did you know the marathon story was probably a myth?', thumbText: 'THE MARATHON MYTH', thumbAt: 1.2,
  light: [[34.04, 'sunburst', 1.4]],
  hot: /battle|never|persian|runner|sparta|win|twist|dead|herodotus|rejoice|conquer|olympics|1896|earth/i,
  freeze: [[10.9, 'PHEIDIPPIDES', 'runner of Athens, 490 BC', 1.0]],
  fx: [[4.05, 'stamp:MYTH?', .55], [21.4, 'shake', .4], [35.8, 'confetti', 1.1]],
  sources: [['Pheidippides,', 'Herodotus, Histories 6.105–106'], ['Centuries', 'Plutarch · Lucian (c. 100–170 AD)'], ['Olympics', 'Encyclopaedia Britannica · World Athletics']],
  palette: ['#2a1d1a', '#a82a2a', '#e2b64a', '#f4ead0', '#3a5a8a', '#4f9a5a'], paletteStrength: .2,
};

// ---- the cast ----
const RUNNER = (i) => ({ jacket: ['#e85a8a', '#3a8ad8', '#f5c400', '#4f9a5a'][i % 4], inner: ['#e85a8a', '#3a8ad8', '#f5c400', '#4f9a5a'][i % 4], leg: '#1d1816', cap: i % 2 === 1, skin: ['#f6dcc4', '#7a5238', '#e2b48a', '#b07a50'][i % 4], hair: ['#3a2a20', '#1d1816', '#c9a24a', '#5a3a22'][i % 4] });
const PHEID = { jacket: '#f4ead0', inner: '#c8a26a', robe: 60, belt: '#5a3a22', skin: '#d8a878', hair: '#2a1c16', face: 'long' };
const GENERAL = { jacket: '#a82a2a', inner: '#c8a26a', robe: 70, hat: 'helmet', skin: '#e2b48a', mustache: true, face: 'wide' };
const WRITER = (i) => ({ jacket: ['#6a4a2a', '#3a5a5a'][i], robe: 170, skin: '#e2b48a', hair: ['#8a8a8a', '#3a2a20'][i], mustache: i === 0, age: i === 0 });
const POET = { jacket: '#2a2a2a', inner: '#f4f0e6', tie: '#1d1816', hair: '#8a8a8a', mustache: true, age: true, face: 'long' };
const BREAL = { jacket: '#3a3a4a', inner: '#f4f0e6', tie: '#8e2a30', hat: 'tophat', hatColor: '#1d1816', mustache: true, glasses: true, age: true };
const RUN1896 = (i) => ({ jacket: '#f4f0e6', inner: '#f4f0e6', leg: '#f4f0e6', skin: ['#e2b48a', '#f6dcc4'][i % 2], hair: '#2a1c16', mustache: i === 0 });

// ---- 2D pictures ----
const herodotus = (g, w, h, u) => {   // what the oldest account says, and what it doesn't
  g.fillStyle = '#2a1d1a'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .46); g.rotate(-.02);
  g.fillStyle = '#efe2c4'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.fillRect(-w * .38, -h * .3, w * .76, h * .6); g.strokeRect(-w * .38, -h * .3, w * .76, h * .6);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17110f'; g.font = `${h * .036}px Georgia, serif`; g.fillText('HERODOTUS', 0, -h * .23); g.font = `italic ${h * .026}px Georgia, serif`; g.fillText('Histories, Book 6', 0, -h * .19);
  const row = (y, txt, ok, k) => { g.globalAlpha = k; g.textAlign = 'left'; g.font = `${h * .028}px "Archivo Black"`; g.fillStyle = '#17110f'; g.fillText(txt, -w * .32, y); g.textAlign = 'center'; g.font = `${h * .05}px "Archivo Black"`; g.fillStyle = ok ? '#2a7a3a' : '#b5232f'; g.fillText(ok ? '✓' : '✗', w * .28, y); g.globalAlpha = 1; };
  row(-h * .08, 'RUN TO SPARTA', true, Math.min(1, u / .3)); row(h * .02, 'ATHENS WINS', true, Math.min(1, Math.max(0, (u - .3) / .3))); row(h * .12, 'RUN TO ATHENS', false, Math.min(1, Math.max(0, (u - .7) / .3))); row(h * .2, 'RUNNER DIES', false, Math.min(1, Math.max(0, (u - 1) / .3)));
  g.restore();
};
const poem = (g, w, h, u) => {        // the 1879 poem's famous line
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#8e2a30'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('A POEM · 1879', w / 2, h * .2);
  g.fillStyle = '#17110f'; g.font = `italic ${h * .06}px Georgia, serif`; const k = Math.min(1, u / .6), s = '"Rejoice,', s2 = 'we conquer!"';
  g.fillText(s.slice(0, Math.ceil(s.length * Math.min(1, k * 2))), w / 2, h * .36); if (k > .5) g.fillText(s2.slice(0, Math.ceil(s2.length * (k - .5) * 2)), w / 2, h * .44);
  g.strokeStyle = '#17110f'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .2, h * .52); g.lineTo(w * .8, h * .52); g.stroke();
};
const olympics = (g, w, h, u) => {    // the 1896 poster
  g.fillStyle = '#f4ead0'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  const cols = ['#3a8ad8', '#17110f', '#d0202c', '#f5c400', '#2a9a4a'], k = Math.min(1, u / .5);
  cols.forEach((c, i) => { const x = w * (.32 + (i % 3) * .18 + (i > 2 ? .09 : 0)), y = h * (.3 + (i > 2 ? .06 : 0)); g.strokeStyle = c; g.lineWidth = 14; g.beginPath(); g.arc(x, y, w * .08, 0, Math.PI * 2 * k); g.stroke(); });
  g.fillStyle = '#17110f'; g.font = `${h * .04}px "Archivo Black"`; g.fillText('ATHENS 1896', w / 2, h * .5); g.fillStyle = '#8e2a30'; g.font = `${h * .028}px "Archivo Black"`; g.fillText('FIRST MODERN OLYMPICS', w / 2, h * .55);
  if (u > .7) { g.fillStyle = '#17110f'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('MARATHON → ATHENS', w / 2, h * .62); }
};

// ---- the places ----
const runnersOn = (t, i, t0, t1, z) => ({ x: -9 + ((t * 2.6 + i * 2.3) % 18), z, walk: 2.6, pose: 'run', arm: 'run', expr: ['determined', 'tired', 'grin', 'determined'][i % 4] });
export const sets = {
  city: (W, S) => LIB.modernCity(W, { props: [['sign', [3.6, 0, -1.8], { text: 'FINISH 26.2', bg: '#d0202c' }]],
    crowds: [{ center: [0, 0, -4.6], n: 14, spread: [16, 1.4], era: 'modern', cheer: [[0, 4.2], [36.9, 43]] }],
    people: [0, 1, 2, 3, 4].map(i => ({ who: RUNNER(i), pos: [0, 0, -.6 - (i % 3) * .7], h: 2.3, act: t => runnersOn(t, i, 0, 99, -.6 - (i % 3) * .7) })) }),
  marathon: (W, S) => W.outdoor({ sky: 'day', ground: 'sand', mountains: true, town: null, smoke: [[-10, 1, -14], [12, 1, -16]],
    props: [['boat', [-8, 0, -18], { scale: 2 }], ['boat', [2, 0, -22], { scale: 2 }], ['boat', [10, 0, -19], { scale: 2 }], ['stones', [3, 0, 1]], ['bush', [-4, 0, 2]]],
    crowds: [{ center: [0, 0, -9], n: 20, spread: [16, 3], era: 'persian', exprs: ['angry', 'smug', 'determined'] }, { center: [0, 0, -2.4], n: 12, spread: [12, 1.4], era: 'hoplite', exprs: ['determined', 'worried'], cheer: [[13.6, 14.6]] }],
    people: [{ who: GENERAL, pos: [0, 0, -.6], h: 2.5, act: t => ({ expr: t < 13.6 ? 'determined' : 'grin', arm: t < 13.6 ? 'point' : 'cheer', hold: 'sword', react: [[13.7, 'jump']] }) }] }),
  hills: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', mountains: true, town: null, props: [['tree', [-5, 0, -4]], ['tree', [6, 0, -8]], ['stones', [2, 0, 1]], ['bush', [-2.5, 0, -2]]],
    people: [{ who: PHEID, pos: [0, 0, -1], h: 2.3, act: t => t < 17.3 ? { x: 0, z: -1, walk: 2.4, pose: 'run', arm: 'run', expr: 'determined' } : { x: 0, z: -1, walk: 2.6, pose: 'run', arm: 'run', expr: 'tired', tremble: .5 } }] }),   // he runs on the spot; the camera tracks past
  study: (W, S) => W.room({ wallTex: 'plaster', wall: '#c8b898', floor: 'planks', window: 'night', props: [['desk', [0, 0, -2]], ['candle', [.6, 1.06, -2]], ['papers', [-.4, 1.06, -2]], ['shelf', [-3, 0, -3.6]]],
    people: [0, 1].map(i => ({ who: WRITER(i), pos: [-.8 + i * 1.6, 0, -1.2], h: 2.4, act: t => ({ expr: t < 16.2 ? 'think' : 'grin', hold: i ? 'scroll2' : 'pen', arm: i ? 'present' : 'paint', pop: i === 0 && t > 16.3 && t < 17.1 ? 'idea' : null, react: [[16.35, 'jump']] }) })) }),
  athens: (W, S) => W.outdoor({ sky: 'golden', ground: 'cobble', mountains: true, town: 'old', townRadius: [14, 30], props: [['column', [-4, 0, -6], { h: 5.6 }], ['column', [4, 0, -6], { h: 5.6 }], ['arch', [0, 0, -8], { w: 4, h: 5 }]],
    crowds: [{ center: [0, 0, -4.2], n: 14, spread: [12, 1.4], era: 'roman', exprs: ['surprised', 'happy'], cheer: [[20.3, 21.2]] }],
    people: [{ who: PHEID, pos: [0, 0, -1.4], h: 2.3, act: t => t < 19.9 ? { ...W.walk(t, [[17.4, [-6, -1.4]], [19.9, [0, -1.4]]]), walk: 2.6, pose: 'run', arm: 'run', expr: 'tired' }
      : t < 21.1 ? { expr: 'starstruck', arm: 'up', bubble: t > 20.0 && t < 21.0 ? { text: 'NIKE!', kind: 'shout' } : null } : { expr: 'sleepy', react: [[21.15, 'faint']] } }] }),
  victorian: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#4a5a4a', wall2: 'rgba(255,255,255,.1)', floor: 'carpet', floorOpts: { color: '#6a2a2a', trim: '#e2b64a' }, window: 'night', props: [['desk', [0, 0, -2]], ['candle', [.7, 1.06, -2]], ['shelf', [-3.2, 0, -3.6]], ['fireplace', [3, 0, -3.8]]],
    people: [{ who: POET, pos: [-.3, 0, -1.3], h: 2.5, act: t => ({ expr: t < 27.2 ? 'think' : 'starstruck', hold: 'pen', arm: t < 27.2 ? 'paint' : 'up', react: [[27.3, 'hop']] }) }] }),
  paris: (W, S) => LIB.street1860(W, { people: [{ who: BREAL, pos: [0, 0, -1.4], h: 2.5, talk: true, act: t => ({ expr: t < 32 ? 'smile' : 'grin', arm: t > 32 ? 'point' : 'hips', pop: t > 32.1 && t < 32.9 ? 'idea' : null, react: [[32.0, 'jump']] }) }] }),
  race1896: (W, S) => W.outdoor({ sky: 'day', ground: 'dirt', mountains: true, town: 'old', townRadius: [16, 30],
    crowds: [{ center: [0, 0, -4.6], n: 12, spread: [14, 1.4], era: 'old', cheer: [[34, 37]] }],
    people: [0, 1, 2].map(i => ({ who: RUN1896(i), pos: [0, 0, -1 - i * .6], h: 2.3, act: t => runnersOn(t, i, 0, 99, -1 - i * .6) })) }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 39 ? 'smug' : 'wink' }) }] }),
};

const H = 1.5;
export const shots = S => [
  // 0.00 The marathon is named after a battle, and its famous story probably never happened.
  { set: 'city', at: 0, ...S.cam.crash({ target: [0, 1.4, -1.3], dir: [.4, .1, 1], d0: 8, d1: 4, fov: 46 }), cover: false },
  { set: 'city', at: 1.46, ...S.cam.low({ target: [0, 1.2, -1.3], yaw: 40, d: 4 }), cover: false },
  { set: 'marathon', at: 2.0, tr: ['whip', .28], ...S.cam.drone({ points: [[-6, 6, 8], [-2, 4, 5], [1, 3, 3]], look: [0, 1.2, -6] }), cover: false },
  { set: 'studio', at: 3.0, tr: ['flash', .25], ...S.cam.crash({ target: [0, H, 0], d0: 4, d1: 2.2 }), cover: false },
  // 4.58 490 BC, Greece. A huge Persian army lands at Marathon near Athens.
  { set: 'marathon', at: 4.58, tr: ['scroll', .95, '490 BC', 'MARATHON'], ...S.cam.drone({ points: [[8, 9, 6], [2, 7, 0], [-3, 5, -4]], look: [[0, 1, -14], [0, 1, -12], [0, 1, -9]] }), cover: false },
  { set: 'marathon', at: 7.13, A: [[1.5, 6.5, 5.5], [0, 1, -9], 48], B: [[.5, 7.2, 4.5], [0, 1, -10], 46], speed: 1, cover: false },
  { at: 8.1, graphic: S.G.map({ points: [[23.97, 38.15, 'Marathon'], [23.73, 37.98, 'Athens']], route: true, region: [23.0, 24.6, 37.5, 38.6], title: 'ABOUT 40 KM' }) },
  // 9.55 Athens sends a runner, Pheidippides, to Sparta to ask for help.
  { set: 'hills', at: 9.55, tr: ['zoom', .3], A: [[-2.4, 1.4, 4.4], [0, 1.4, -1], 44], B: [[2.4, 1.4, 4.0], [0, 1.4, -1], 42], speed: 1, cover: false },
  { at: 11.45, graphic: S.G.map({ points: [[23.73, 37.98, 'Athens'], [22.43, 37.07, 'Sparta']], route: true, region: [20.6, 25, 35.6, 39.4], title: 'ABOUT 240 KM' }) },
  // 12.98 The Athenians win the battle.
  { set: 'marathon', at: 12.98, ...S.cam.crash({ target: [0, H, -.6], dir: [-.2, .1, 1], d0: 5, d1: 2.6 }), cover: false },
  // 14.52 Centuries later, writers add a dramatic twist.
  { set: 'study', at: 14.52, tr: ['scroll', .95, 'c. 100 AD', 'CENTURIES LATER'], ...S.cam.push({ target: [0, H, -1.4], d0: 5.4, d1: 3.6 }), cover: false },
  { set: 'study', at: 16.21, ...S.cam.dutch({ target: [-.8, H, -1.2], yaw: 0, d: 3.2 }), cover: false },
  // 17.31 A runner races from Marathon to Athens, announces the victory, and drops dead.
  { set: 'hills', at: 17.31, tr: ['whip', .28], ...S.cam.fpv({ target: [0, 1.3, -1], yaw: 80, d: 3.2 }), cover: false },
  { set: 'athens', at: 18.83, ...S.cam.orbit({ target: [-1, 1.4, -1.4], r: 5, from: -20, to: 10, fov: 46 }), cover: false },
  { set: 'athens', at: 19.85, ...S.cam.crash({ target: [0, H, -1.4], dir: [.1, .1, 1], d0: 4.4, d1: 2.4 }), cover: false },
  { set: 'athens', at: 20.98, ...S.cam.high({ target: [0, .6, -1.4], yaw: 0, d: 4 }), cover: false },
  // 21.73 The oldest account, by Herodotus, never mentions that run.
  { at: 21.73, graphic: herodotus },
  // 24.81 In 1879, a poem makes the legend famous: "Rejoice, we conquer!"
  { set: 'victorian', at: 24.81, tr: ['scroll', .95, '1879', 'A POEM'], ...S.cam.push({ target: [-.3, H, -1.3], d0: 5, d1: 3.4 }), cover: false },
  { set: 'victorian', at: 26.98, ...S.cam.crash({ target: [-.3, H + .05, -1.3], dir: [.2, .1, 1], d0: 4, d1: 2.2 }), cover: false },
  { at: 27.99, graphic: poem },
  // 29.69 Then a French scholar, Michel Bréal, suggests a race from Marathon to Athens for the first modern Olympics in 1896.
  { set: 'paris', at: 29.69, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.4], d0: 5, d1: 3.4 }), cover: false },
  { set: 'paris', at: 31.9, ...S.cam.low({ target: [0, H, -1.4], yaw: -20, d: 3 }), cover: false },
  { set: 'race1896', at: 32.86, tr: ['zoom', .3], ...S.cam.side({ target: [0, 1.4, -1.6], yaw: 0, d: 6 }), cover: false },
  { at: 34.57, graphic: olympics },
  // 36.88 A battle legend that became the most famous race on earth.
  { set: 'studio', at: 36.88, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'city', at: 38.35, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 1.6, 5], [0, 4, 8], [0, 9, 12]], look: [[0, 1.3, -1], [0, 1.5, -3], [0, 2, -10]] }), cover: false },
  // 40.73 Every legend has a beginning.  → back to the runners of the first shot
  { set: 'city', at: 40.73, tr: ['dissolve', .3], A: [[.4 * 5.5 / 1.08, 1.4 + .1 * 5.5 / 1.08, -1.3 + 5.5 / 1.08], [0, 1.4, -1.3], 46], B: [[.4 * 8 / 1.08, 1.4 + .1 * 8 / 1.08, -1.3 + 8 / 1.08], [0, 1.4, -1.3], 46], speed: 1, cover: false },
];

export const tags = [['490', 'Athens.', 'MARATHON', '490 BC']];
export const sfx = S => [
  [.05, 'crowd', .8, 3], ['battle,', 'impact', .6], [4.05, 'stamp', .8], ['490', 'paper', .5], ['Persian', 'gong', .6], ['lands', 'thud', .6], ['runner,', 'steps:stone', .7, 1.8], ['help.', 'pop', .6],
  ['win', 'cheer', .8, 1.2], ['writers', 'pencil', .6], ['twist.', 'ding', .7], ['races', 'steps:stone', .8, 2.4], ['victory,', 'cheer', .7, 1], ['dead.', 'thud', .8], [23.7, 'stamp', .8],
  ['poem', 'pencil', .6], ['Rejoice,', 'swell', .6], ['French', 'chime', .5], ['suggests', 'ding', .7], ['Olympics', 'bells', .7], [35.8, 'cheer', .8, 1.4], ['earth.', 'swell', .6], [41.08, 'crowd', .5, 1.4],
];
export const music = { era: 'orchestral', moods: [[0, 'big'], [3, 'tense'], [9.5, 'bright'], [14.5, 'warm'], [17.3, 'tense'], [21.7, 'calm'], [24.8, 'warm'], [29.7, 'bright'], [36.9, 'big']], hits: [21.33] };
