// "Napoleon Wasn't Short" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 6.
// Recorded at death (1821) as 5 ft 2 in French units (pieds/pouces); the French inch (~2.71 cm) was longer than the
// English inch (2.54 cm), so ~5 ft 6–7 in — about average or a little above for a Frenchman of the time; the "short"
// image comes from British caricature, above all James Gillray's "Little Boney"; Napoleon pressed Britain to curb the
// cartoons; it didn't; his tall Imperial Guard made him look smaller; loop. No real painting or cartoon is copied.
//
// Facts (two sources each): History.com; National Geographic; HowStuffWorks; The Collector; Aspects of History.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: "Napoleon Wasn't Short", slug: 'napoleon-o3d', voice: 'voice.mp3', duration: 30.75,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /napoleon|short|1821|doctor|five|two|french|inch|english|six|seven|average|tall|britain|gillray|tiny|tantrums|little|boney|furious|cartoons|guards/i,
  hook: 'NAPOLEON WASN’T SHORT', hookB: 'THE MYTH OF LITTLE BONEY',
  rehook: [15.9, 'SO WHO STARTED IT?'],
  pops: [[12.1, '5′7″', 1.0]],
  freeze: [[17.6, 'J. GILLRAY', 'British cartoonist', 1.0]],
  fx: [[8.2, 'shake', .3], [25.6, 'stamp:IGNORED', .5]],
  waitFor: [6.6, 22.6, 'WAIT FOR IT'],
  sources: [[3.8, 'History.com · Nat Geo'], [12.9, 'HowStuffWorks'], [21.5, 'Aspects of History']],
  series: 'HISTORY’S STRANGEST', part: 6,
  cameo: { set: 'court', pos: [5, 0, -4.4], h: .6 },
  question: 'Who else got history’s worst nickname?',
  description: 'Napoleon was measured at five foot two — in French inches, which were longer. In English units he was about five foot six or seven, average for his time. British cartoonists made him “Little Boney,” and the myth stuck.',
  thumbText: 'NAPOLEON WASN’T SHORT', thumbAt: 1.0,
  palette: ['#1d2a3a', '#2f3a6a', '#e2b64a', '#f4ead0', '#8e2a30', '#5a4a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const NAP = { jacket: '#2f3a6a', inner: '#f4f0e6', belt: '#f4f0e6', hat: 'tophat', hatColor: '#1d1d24', hair: '#3a2a20', skin: '#f0d0b0', face: 'wide' };
const NAPB = { ...NAP, hat: undefined };
const GUARD = i => ({ jacket: '#2f3a6a', inner: '#f4f0e6', hat: 'tophat', hatColor: '#1d1d1d', mustache: true, hair: '#3a2a20', skin: ['#f0c8a0', '#e8c098'][i] });
const DOCTOR = { jacket: '#2a2a30', inner: '#f4f0e6', hair: '#9a9a9a', glasses: true, skin: '#f0c8a0', face: 'long' };
const GILLRAY = { jacket: '#5a3a2a', inner: '#f4f0e6', hair: '#c8a060', skin: '#f0c8a0', face: 'long' };
const tiny = (g, w, h, u) => { const s = w * .0017; g.scale(s, s); g.save(); g.translate(0, 40); g.scale(.55, .55); g.beginPath(); g.arc(0, -150, 110, 0, 6.3); g.fillStyle = '#f0d0b0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke();
  g.beginPath(); g.moveTo(-180, -200); g.quadraticCurveTo(0, -380, 180, -200); g.quadraticCurveTo(0, -250, -180, -200); g.fillStyle = '#1d1d24'; g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-40, -150, 10, 0, 6.3); g.arc(40, -150, 10, 0, 6.3); g.fill();
  g.lineWidth = 10; g.beginPath(); g.moveTo(-40, -95); g.quadraticCurveTo(0, -120 + Math.sin(u * 20) * 10, 40, -95); g.stroke(); g.beginPath(); g.rect(-60, -40, 120, 160); g.fillStyle = '#2f3a6a'; g.fill(); g.stroke(); g.restore(); };

const openCard = card({ bg: '#e9dfc8', title: 'NAPOLEON', sub: 'WASN’T SHORT', draw: HK.bicorne });
const inchCard = versus({ title: 'ONE INCH', a: ['FRENCH', '2.71 CM', '#2f3a6a'], b: ['ENGLISH', '2.54 CM', '#8e2a30'] });
const heightCard = versus({ title: 'HIS HEIGHT', a: ['FRENCH', '5′2″', '#5a4a3a'], b: ['ENGLISH', '≈5′7″', '#2f5d8a'] });
const boneyCard = card({ bg: '#2f3a5a', title: '“LITTLE BONEY”', sub: 'HOW BRITAIN DREW HIM', color: '#f4ead0', subColor: GOLD, draw: tiny, lines: false });

export const sets = {
  deathbed: (W, S) => W.room({ w: 9, d: 7, h: 4.2, wall: '#c8b890', wallTex: 'wallpaper', floor: 'planks', window: 'day', lamp: true, grade: ['#ffb060', .12], props: [['candle', [1.6, 0, -3]], ['shelf', [-3, 0, -3]], ['sign', [2.6, 0, -2.4], { text: 'ST HELENA 1821' }]],
    people: [{ who: DOCTOR, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: 'think', arm: 'hold', hold: HD(HK.ruler, 150) }) }] }),
  court: (W, S) => W.room({ w: 12, d: 9, h: 5.4, wall: '#d8c8a0', floor: 'marble', window: 'day', lamp: true, grade: ['#ffb060', .1], props: [['chandelier', [0, 4.4, -2]], ['frame', [-3, 3, -4.3], { w: 1.2, h: 1, draw: openCard }], ['cushion', [3.6, 0, -3.6]]],
    people: [{ who: NAPB, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 22.6 ? (t < 9 ? 'smug' : 'proud') : t < 25.6 ? 'furious' : 'angry', arm: t < 22.6 ? 'hold' : 'point', hold: t < 22.6 ? HD(HK.bicorne, 140) : undefined, react: [[22.7, 'jump']] }) },
      ...[0, 1].map(i => ({ who: GUARD(i), pos: [-1.8 + i * 3.6, 0, -2.2], h: 3.0, act: t => ({ expr: 'deadpan', arm: 'hang' }) }))] }),
  studio: (W, S) => LIB.street1860(W, { sky: 'day', traffic: [], walkers: [], props: [['easel', [0, 0, -2.2]], ['table', [2.4, 0, -2]], ['sign', [-2.6, 0, -2.4], { text: 'LONDON' }]],
    people: [{ who: GILLRAY, pos: [-1.2, 0, -1.4], h: 2.4, act: t => ({ expr: t < 20 ? 'smug' : 'laugh', arm: 'paint', hold: 'brush' }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Napoleon wasn't short.
  { at: 0, graphic: openCard },
  { set: 'court', at: 1.0, tr: ['zoom', .3], ...S.cam.low({ target: [0, H, -1.6], yaw: 15, d: 3.2 }), cover: false },
  // You see, when Napoleon died in 1821, his doctor measured him at five foot two.
  { set: 'deathbed', at: 1.9, tr: ['scroll', .9, '1821', 'ST HELENA'], ...S.cam.push({ target: [0, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { set: 'deathbed', at: 4.6, ...S.cam.side({ target: [0, H, -1.6], yaw: 30, d: 3.2 }), cover: false },
  // But that was in French inches. And a French inch was longer than an English inch.
  { set: 'host', at: 6.6, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 7.9, graphic: inchCard },
  // Converted, Napoleon was about five foot six or seven.
  { at: 10.2, tr: ['page', .4], graphic: heightCard },
  // That was average, maybe even a little tall, for a Frenchman back then.
  { set: 'court', at: 12.9, tr: ['whip', .28], ...S.cam.orbit({ target: [0, 1.6, -2], r: 5.5, from: 30, to: -10 }), cover: false },
  { set: 'court', at: 14.6, ...S.cam.low({ target: [0, H, -1.6], yaw: -20, d: 3 }), cover: false },
  // So where did short come from? Britain.
  { set: 'host', at: 15.9, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -.6], dir: [.1, .05, 1], d0: 3.6, d1: 2.2 }), cover: false },
  // Cartoonist James Gillray drew him as a tiny, angry man throwing tantrums. They called him Little Boney.
  { set: 'studio', at: 17.4, tr: ['whip', .28], ...S.cam.push({ target: [-.6, H, -1.8], d0: 5.4, d1: 3.4 }), cover: false },
  { at: 19.6, graphic: boneyCard },
  // Napoleon was furious and demanded that Britain stop the cartoons. It didn't.
  { set: 'court', at: 22.6, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.6], dir: [.1, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  { set: 'studio', at: 25.4, ...S.cam.side({ target: [-1.2, H, -1.4], yaw: -25, d: 3.2 }), cover: false },
  // And standing next to his extra tall guards didn't help.
  { set: 'court', at: 26.0, ...S.cam.high({ target: [0, 1.6, -2], yaw: 0, d: 7 }), cover: false },
  // So next time someone says otherwise, tell them → back to the opening card
  { at: 28.5, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[2.1, 4.6, 'HIS DOCTOR', 'measured in French units']];
export const sfx = S => [
  [.1, 'trumpet', .5], [1.1, 'ding', .4], [2.0, 'clock', .4], [4.7, 'tick', .5], [6.7, 'whoosh', .4], [8.0, 'pop', .5], [10.3, 'pop', .5], [12.2, 'ding', .6], [13.0, 'whoosh', .4],
  [16.0, 'riser', .4], [17.5, 'pencil', .5], [19.7, 'laugh', .5], [22.7, 'stamp', .5], [23.3, 'buzzer', .4], [25.5, 'laugh', .5], [26.1, 'steps:wood', .4], [28.6, 'trumpet', .5],
];
export const music = { era: 'baroque', moods: [[0, 'big'], [1.9, 'calm'], [6.6, 'warm'], [12.9, 'bright'], [15.9, 'tense'], [19.6, 'bright'], [22.6, 'tense'], [28.5, 'big']], hits: [12.1] };
