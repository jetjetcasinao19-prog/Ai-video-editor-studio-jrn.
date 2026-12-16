// "The Leaning Tower Leaned Before It Was Finished" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 8.
// Construction began 1173 on soft clay, sand and shells; by 1178, at the third floor, it began to sink on one side;
// wars halted work for almost 100 years, letting the soil settle; later builders made the upper floors taller on the
// low side, so the tower curves like a banana; finished 199 years after it began (1372); closed in 1990, stabilized by
// removing soil and cables; loop.
//
// Facts (two sources each): History.com; Wikipedia; Mental Floss; EBSCO Research Starters; The Collector;
// Designing Buildings Wiki. 1173 start; lean by 1178 at floor 3; ~100-year pause (1178–1272); bell chamber 1372;
// closed 1990; soil extraction.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'The Leaning Tower Leaned Before It Was Finished', slug: 'pisa-o3d', voice: 'voice.mp3', duration: 32.27,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /leaning|tower|pisa|finished|1173|soft|clay|sand|shells|1178|three|floors|sink|war|100|pause|saved|settle|taller|tilt|curved|banana|199|1990|close|engineers|soil/i,
  hook: 'PISA LEANED EARLY', hookB: 'BEFORE IT WAS FINISHED',
  rehook: [12.8, 'THEN WAR SAVED IT'],
  pops: [[25.1, '199 YEARS', 1.0]],
  freeze: [],
  fx: [[11.7, 'shake', .4], [23.3, 'stamp:BANANA', .5], [29.1, 'stamp:CLOSED', .5]],
  waitFor: [8.2, 22.3, 'WAIT FOR IT'],
  sources: [[3.8, 'History.com'], [12.8, 'Mental Floss'], [26.9, 'Designing Buildings Wiki']],
  series: 'HISTORY’S STRANGEST', part: 8,
  cameo: { set: 'site', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Should they have straightened it?',
  description: 'Work on Pisa’s bell tower began in 1173 on soft ground. By the third floor it was already sinking. A war paused the work for almost 100 years — and that pause saved it. It took 199 years to finish.',
  thumbText: 'IT LEANED BEFORE IT WAS DONE', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a6a3a', '#2f5d8a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const MASON = i => ({ jacket: ['#8a6a4a', '#5a4a3a', '#a8743a'][i], inner: '#e8dcc0', hat: 'cap', hatColor: ['#c8a060', '#8a6a4a', '#5a4a3a'][i], hair: '#3a2a20', beard: i === 1 ? '#3a2a20' : undefined, skin: ['#e8b890', '#f0c8a0', '#d8a878'][i] });
const ENGINEER = { jacket: '#e2b64a', inner: '#f4f0e6', hat: 'cap', hatColor: '#e2b64a', hair: '#3a2a20', glasses: true, skin: '#f0c8a0' };
// the tower grows floor by floor (t → floors) and leans from 8.4 s
const tower = { name: 'tower', w: 6, h: 10, frame: false, live: true, light: true, pos: [0, 5, -7], draw: C((g, w, h, t) => { const s = w * .0017 * 1.4; g.scale(s, s); g.save(); g.translate(0, 230);
  const floors = t < 8.4 ? 3 : t < 18.5 ? 3 : Math.min(8, 3 + Math.floor((t - 18.5) * 1.2)), lean = t < 8.4 ? 0 : Math.min(.07, (t - 8.4) * .02) + (t > 29.7 ? -.012 : 0); g.rotate(lean);
  for (let i = 0; i < floors; i++) { const ww = i === 7 ? 70 : 90, y = -60 - i * 56, sk = t > 18.5 && i > 2 ? (i - 2) * -2.5 : 0; g.save(); g.rotate(sk * .006); g.beginPath(); g.rect(-ww, y, ww * 2, 56); g.fillStyle = '#f4f0e6'; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = -ww + 16; k < ww - 10; k += 26) g.fillRect(k, y + 12, 10, 34); g.restore(); }
  g.restore(); }) };

const openCard = card({ bg: '#e9dfc8', title: 'THE LEANING TOWER', sub: 'LEANED BEFORE IT WAS DONE', draw: HK.pisa });
const soilCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE GROUND', sub: 'SOFT · WET · SHIFTING' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`;
  [['CLAY', '#8a6a4a'], ['SAND', '#c8a060'], ['SHELLS', '#5a6a7a']].forEach(([t, c], i) => { if (u * 3 > i) { g.fillStyle = c; g.fillRect(w * .2, h * (.42 + i * .08), w * .6, h * .065); g.fillStyle = '#f4ead0'; g.fillText(t, w / 2, h * (.465 + i * .08)); } }); };
const pauseCard = versus({ title: 'THE LUCKY PAUSE', a: ['STOPPED', '~100 YEARS', '#5a4a3a'], b: ['THE SOIL', 'SETTLED', '#3a6a3a'] });
const bananaCard = card({ bg: '#2f3a5a', title: 'IT’S CURVED', sub: 'TALLER FLOORS ON THE LOW SIDE', color: '#f4ead0', subColor: GOLD, draw: HK.pisa, lines: false });
const yearsCard = versus({ title: 'BUILDING IT', a: ['STARTED', '1173', '#5a4a3a'], b: ['FINISHED', '1372', '#8e2a30'] });

const tuscany = (o = {}) => ({ sky: 'day', ground: 'grass', town: 'old', townRadius: [18, 34], trees: 6, birds: true, ...o });
export const sets = {
  site: (W, S) => W.outdoor(tuscany({ cards: [tower], props: [['crate', [3, 0, -2.6]], ['crate', [3.6, 0, -3.2]], ['stones', [-3, 0, -2.6]], ['sign', [-3.4, 0, -1.6], { text: 'PISA' }]],
    people: [...[0, 1, 2].map(i => ({ who: MASON(i), pos: [[-1.8, 0, -2.6], [1.8, 0, -2.4], [0, 0, -1.4]][i], h: 2.3, act: t => ({ expr: t < 10.8 ? ['happy', 'proud', 'determined'][i] : t < 18.5 ? ['shock', 'scared', 'confused'][i] : 'think', arm: t < 10.8 ? ['hold', 'hips', 'point'][i] : t < 18.5 ? 'cover' : 'chin', react: [[11.7 + i * .1, 'jump']] }) }))] })),
  war: (W, S) => W.outdoor(tuscany({ props: [['tent', [-3, 0, -5]], ['tent', [3, 0, -6]], ['sandbags', [0, 0, -3.4]]],
    people: [...[0, 1].map(i => ({ who: { jacket: ['#8e2a30', '#2f3a6a'][i], inner: '#c8b890', hat: 'helmet', hatColor: '#9a9aa4', beard: '#3a2a20', skin: '#f0c8a0' }, pos: [-.9 + i * 1.8, 0, -1.6], h: 2.4, act: t => ({ expr: 'furious', arm: 'hold', hold: HD(HK.sword, 120), flip: i === 1 }) }))] })),
  modern: (W, S) => W.outdoor(tuscany({ cards: [tower], props: [['sign', [-3.4, 0, -1.6], { text: 'CLOSED 1990' }], ['fence', [0, 0, -3.6]]],
    people: [{ who: ENGINEER, pos: [2, 0, -1.6], h: 2.4, act: t => ({ expr: t < 30.6 ? 'worried' : 'proud', arm: t < 30.6 ? 'chin' : 'present' }) }] })),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The Leaning Tower of Pisa started leaning before it was finished.
  { at: 0, graphic: openCard },
  // You see, construction began in 1173.
  { set: 'site', at: 2.8, tr: ['scroll', .9, '1173', 'PISA, ITALY'], ...S.cam.drone({ points: [[-8, 8, 10], [-3, 5, 4], [0, 3, 1.6]], look: [0, 2.6, -6] }), cover: false },
  // But the ground was soft. Clay, sand and shells.
  { at: 6.1, graphic: soilCard },
  // In 1178, after just three floors, the tower began to sink on one side.
  { set: 'site', at: 8.2, tr: ['scroll', .9, '1178', '3 FLOORS'], ...S.cam.low({ target: [0, 3.5, -7], yaw: 25, d: 12 }), cover: false },
  { set: 'site', at: 10.6, ...S.cam.side({ target: [1.8, H, -2.4], yaw: -25, d: 3.6 }), cover: false },
  // Then war broke out, and work stopped for almost 100 years.
  { set: 'war', at: 12.8, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 6.4, d1: 5 }), cover: false },
  { at: 14.4, graphic: pauseCard },
  // That pause actually saved it. The soil had time to settle.
  { set: 'host', at: 15.9, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  // When builders came back, they made the new floors taller on the low side to hide the tilt.
  { set: 'site', at: 18.5, tr: ['whip', .28], ...S.cam.orbit({ target: [0, 3.4, -7], r: 10, from: 30, to: -5 }), cover: false },
  // So the tower is actually curved, like a banana.
  { at: 22.3, graphic: bananaCard },
  // It took 199 years to finish.
  { at: 24.5, tr: ['page', .4], graphic: yearsCard },
  // By 1990, it leaned so much it had to close. Engineers dug out soil and pulled it back.
  { set: 'modern', at: 26.7, tr: ['scroll', .9, '1990', 'CLOSED'], ...S.cam.push({ target: [0, 3, -7], d0: 15, d1: 12 }), cover: false },
  { set: 'modern', at: 29.7, ...S.cam.side({ target: [2, H, -1.6], yaw: -25, d: 3.6 }), cover: false },
  // So remember, → back to the opening card
  { at: 31.7, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[2.9, 6.1, 'THE MASONS', 'bell tower for the cathedral']];
export const sfx = S => [
  [.1, 'bells', .5], [2.9, 'stone', .5], [4.0, 'stone', .4], [6.2, 'pop', .5], [8.3, 'creak', .6], [11.7, 'subdrop', .6], [11.9, 'gasp', .5], [12.9, 'trumpet', .5], [14.5, 'clock', .5],
  [16.0, 'riser', .4], [18.6, 'stone', .5], [20.0, 'stone', .4], [22.4, 'boing', .5], [23.4, 'stamp', .6], [24.6, 'pop', .5], [26.8, 'creak', .5], [29.2, 'stamp', .6], [30.8, 'chime', .5], [31.8, 'bells', .5],
];
export const music = { era: 'baroque', moods: [[0, 'warm'], [2.8, 'bright'], [8.2, 'tense'], [12.8, 'big'], [15.9, 'warm'], [22.3, 'bright'], [26.7, 'tense'], [30.4, 'warm']], hits: [11.7] };
