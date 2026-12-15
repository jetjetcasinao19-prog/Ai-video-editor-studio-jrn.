// "Toyota Started With a Loom" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 8.
// The hook: a wooden loom; Sakichi Toyoda, a carpenter's son obsessed with weaving machines; his first patent (1891,
// a wooden hand loom); power looms; 1924 the Type G automatic loom that never stops; 1929 Platt Brothers of England
// buy the rights; son Kiichiro starts a car department inside the loom works; 1936 Toyoda → Toyota, 8 strokes for
// luck; the loom company still exists; loop. No logo or emblem is drawn.
//
// Facts (two sources each): Sakichi Toyoda, a carpenter's son, got his first patent in 1891 for a wooden hand loom;
// he then built power looms; the Type G automatic loom (1924) changed shuttles without stopping; in 1929 Platt
// Brothers of Oldham, England, paid about £100,000 for the rights; his son Kiichiro set up an automobile department
// inside Toyoda Automatic Loom Works (1933); in 1936 the name became "Toyota" — 8 strokes in katakana, a lucky
// number, and a clearer sound; Toyota Industries still makes looms. Sources: Toyota UK magazine and global.toyota;
// Japan Patent Office; Wikipedia "History of Toyota"; Hagerty; ABC News.
import { LIB } from '../../origin3d/library.js';
import { card, versus, OBJ, INK, RED, GOLD } from '../brand-origins-kit.js';
export const meta = {
  title: 'Toyota Started With a Loom', slug: 'toyota-o3d', voice: 'voice.mp3', duration: 36.15,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /toyota|first|loom|1891|patent|1924|masterpiece|stopping|1929|platt|fortune|car|toyoda|1936|8|luck|exists/i,
  hook: "TOYOTA'S FIRST INVENTION", hookB: 'TOYOTA STARTED WITH A LOOM',
  rehook: [24.7, 'WAIT… TOYODA?'],
  pops: [[6.4, '1891', 1.0], [11.4, '1924', 1.0], [16.5, '1929', 1.0]],
  freeze: [[2.7, 'SAKICHI TOYODA', 'inventor', 1.0]],
  fx: [[13.1, 'sparkle', .5], [19.5, 'money', .6], [31.6, 'confetti', .5]],
  waitFor: [9.9, 16.1, 'THE MASTERPIECE'],
  sources: [[6.4, 'Japan Patent Office'], [18.1, 'Toyota UK · Hagerty'], [28.7, 'global.toyota']],
  series: 'BRAND ORIGINS', part: 8,
  cameo: { set: 'works', pos: [-5, 0, -4.2], h: .6 },
  question: 'Did you know Toyota still makes looms?',
  description: 'Before cars, the Toyoda family built weaving looms. In 1929 a British firm paid a fortune for Sakichi Toyoda’s automatic loom — and his son Kiichiro used it to start making cars. In 1936 they changed one letter.',
  thumbText: "TOYOTA'S FIRST INVENTION", thumbAt: 1.4,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a5a3a', '#5a4a3a'], paletteStrength: .16,
};

const SAKICHI = { jacket: '#3a3a2e', inner: '#e4dad0', hair: '#2a2a2a', mustache: true, skin: '#e8c098', face: 'long' };
const KIICHIRO = { jacket: '#2a2a3a', inner: '#f4f0e6', tie: '#8e2a30', glasses: true, hair: '#1d1816', skin: '#e8c098' };
const PLATT = { jacket: '#3a3a3a', inner: '#f4f0e6', tie: '#2f5d8a', hat: 'bowler', hatColor: '#1d1816', mustache: true, skin: '#f0c8a0', face: 'wide' };

const loomCard = card({ bg: '#e9dfc8', title: 'A WOODEN LOOM', sub: "TOYOTA'S FIRST INVENTION", draw: OBJ.loom });
const patentCard = card({ bg: '#f2ead8', title: 'PATENT · 1891', sub: 'WOODEN HAND LOOM', draw: OBJ.loom, st: 'GRANTED', stampColor: '#2a7a3a' });
const typeG = card({ bg: '#c8d8b0', title: 'TYPE G · 1924', sub: 'NEVER STOPS TO CHANGE THREAD', draw: OBJ.loom, st: 'AUTOMATIC' });
const dealCard = versus({ title: '1929: THE DEAL', a: ['SELLS', 'TOYODA', '#8e2a30'], b: ['BUYS', 'PLATT BROS.', '#2f5d8a'] });
const carCard = card({ bg: '#e9dfc8', title: 'A CAR DEPARTMENT', sub: 'INSIDE THE LOOM FACTORY', draw: OBJ.car1936 });
const nameCard = versus({ title: '1936: ONE LETTER', a: ['TOYODA', '10 STROKES', '#5a4a3a'], b: ['TOYOTA', '8 STROKES', '#8e2a30'] });
const strokesCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'TOYOTA IN JAPANESE', sub: '8 BRUSH STROKES' })(g, w, h, u);
  g.strokeStyle = INK; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const k = Math.min(1, Math.max(0, (u - i * .14) / .12)); if (!k) continue; const x = w * (.2 + (i % 4) * .2), y = h * (.48 + Math.floor(i / 4) * .14);
    g.lineWidth = 16; g.beginPath(); g.moveTo(x - w * .05, y - h * .04); g.lineTo(x - w * .05 + w * .1 * k, y + h * .04 * k); g.stroke(); g.fillStyle = RED; g.font = `${h * .024}px "Archivo Black"`; g.textAlign = 'center'; g.fillText(String(i + 1), x, y + h * .075); } };
const luckCard = (g, w, h, u) => { card({ bg: '#1d2a3a', title: '8 = LUCK', sub: 'IN JAPANESE TRADITION', color: '#f4ead0', subColor: GOLD, lines: false })(g, w, h, u);
  const k = Math.min(1, u / .4); g.save(); g.translate(w / 2, h * .56); g.scale(k, k); g.rotate(Math.sin(u * 3) * .05); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 10; g.font = `${h * .2}px "Archivo Black"`; g.textAlign = 'center'; g.strokeText('8', 0, h * .07); g.fillText('8', 0, h * .07); g.restore(); };

export const sets = {
  shed: (W, S) => W.room({ w: 9, d: 7, h: 4.2, wallTex: 'wood', wall: '#8a6a4a', floor: 'planks', window: 'day', lamp: true, grade: ['#ffb060', .12],
    props: [['table', [0, 0, -2.4]], ['shelf', [-3.2, 0, -3]], ['barrel', [3, 0, -2.2]], ['papers', [.3, 1.0, -2.4]], ['frame', [0, 2.6, -3.4], { w: 1.4, h: 1.0, draw: loomCard }], ['frame', [-2.4, 2.6, -3.4], { w: .9, h: .7, draw: patentCard }]],
    people: [{ who: SAKICHI, pos: [0, 0, -1.4], h: 2.4, act: t => ({ expr: t < 6 ? 'determined' : t < 9 ? 'proud' : 'grin', arm: t < 6 ? 'paint' : t < 9 ? 'present' : 'point', hold: t < 6 ? 'pen' : t < 9 ? 'PATENT' : undefined, react: [[7.4, 'jump']] }) }] }),
  works: (W, S) => W.room({ w: 16, d: 12, h: 7, wallTex: 'brick', wall: '#8a5a3a', floor: 'planks', window: 'day', lamp: true,
    props: [['model', [0, 0, -4.4], { name: 'conveyor', scale: 1.2 }], ...[-4.6, -1.6, 1.6, 4.6].map(x => ['billboard', [x, 0, -5.2], { draw: typeG }]), ['crate', [-5, 0, -1.6]], ['crate', [5, 0, -1.6]], ['sign', [0, 4, -5.6], { text: 'TOYODA LOOM WORKS' }]],
    crowds: [{ center: [0, 0, -2.6], n: 6, spread: [8, 1], era: '1930s', h: 2.2, exprs: ['determined', 'happy', 'smile'] }],
    people: [{ who: SAKICHI, pos: [0, 0, -1], h: 2.4, act: t => ({ expr: t < 13 ? 'determined' : 'starstruck', arm: t < 13 ? 'point' : 'cheer', react: [[13.2, 'jump']] }) },
      { who: KIICHIRO, pos: [1.8, 0, -1.4], h: 2.4, act: t => ({ hide: t < 20.5, expr: t < 24 ? 'determined' : 'proud', arm: t < 22 ? 'point' : 'present', hold: t > 21.6 && t < 24 ? 'coins' : undefined }) }] }),
  office: (W, S) => LIB.office1930(W, { props: [['officedesk', [0, 0, -2.4]], ['papers', [0, 1.06, -2.4]]],
    people: [{ who: SAKICHI, pos: [-1.1, 0, -1.6], h: 2.4, act: t => ({ expr: t < 19.4 ? 'smile' : 'starstruck', arm: t < 19.4 ? 'present' : 'cheer', react: [[19.5, 'jump']] }) },
      { who: PLATT, pos: [1.1, 0, -1.6], h: 2.4, act: t => ({ expr: 'proud', arm: t < 19.4 ? 'hold' : 'present', hold: t < 19.4 ? 'paper' : 'coins' }) }] }),
  garage: (W, S) => W.room({ wallTex: 'brick', wall: '#7a5a4a', floor: 'stone', window: 'day', lamp: true, grade: ['#ffb060', .1],
    props: [['model', [.6, 0, -2.6], { name: 'car_1920s', scale: 1.2, rot: .5 }], ['labbench', [-3.4, 0, -3.4]], ['shelf', [3.8, 0, -3.8]], ['frame', [-3.4, 2.6, -4.3], { w: 1.2, h: .9, draw: loomCard }]],
    people: [{ who: KIICHIRO, pos: [-1.6, 0, -1.4], h: 2.4, act: t => ({ expr: t < 24 ? 'determined' : 'proud', arm: t < 23 ? 'paint' : 'present', hold: t < 23 ? 'pen' : undefined, react: [[23.4, 'hop']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: loomCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 26 ? 'suspicious' : 'smug', arm: t < 26 ? 'chin' : 'point' }) }] }),
};

const H = 1.5, LOOM0 = [0, 2.6, -3.35];
export const shots = S => [
  // Toyota's first invention? A wooden loom.
  { at: 0, graphic: loomCard },
  { set: 'shed', at: 1.3, tr: ['zoom', .3], ...S.cam.crash({ target: [0, H, -1.4], dir: [.1, .06, 1], d0: 5.4, d1: 2.6, fov: 40 }), cover: false },
  // You see, Sakichi Toyoda was a carpenter's son in Japan, obsessed with weaving machines.
  { set: 'shed', at: 2.1, tr: ['scroll', .9, 'JAPAN', '1880s'], ...S.cam.drone({ points: [[0, 3.6, 4.4], [0, 2.8, 2.4], [0, 2.2, .8]], look: [0, 1.4, -2] }), cover: false },
  { set: 'shed', at: 4.4, ...S.cam.high({ target: [0, H, -1.4], yaw: -25, d: 3.8 }), cover: false },
  { set: 'shed', at: 5.4, ...S.cam.side({ target: [0, H, -1.4], yaw: 30, d: 3.4 }), cover: false },
  // In 1891 he got his first patent, a wooden hand loom.
  { set: 'shed', at: 6.3, ...S.cam.low({ target: [0, H, -1.4], yaw: -20, d: 3.2 }), cover: false },
  { at: 7.6, graphic: patentCard },
  // Then power looms. Then in 1924, his masterpiece.
  { set: 'works', at: 9.9, tr: ['whip', .28], ...S.cam.drone({ points: [[-8, 6, 8], [-3, 4, 4], [0, 2.4, 2]], look: [0, 1.6, -4] }), cover: false },
  { set: 'works', at: 11.6, ...S.cam.orbit({ target: [0, H, -1], r: 4.6, from: 30, to: -20 }), cover: false },
  // An automatic loom that changed its own thread without ever stopping.
  { at: 13.2, graphic: typeG },
  { set: 'works', at: 14.8, ...S.cam.fpv({ target: [0, 1.6, -4.6], yaw: 0, d: 6 }), cover: false },
  // In 1929, a British loom giant, Platt Brothers, paid a fortune for the rights.
  { set: 'office', at: 16.3, tr: ['scroll', .9, '1929', 'OLDHAM, ENGLAND'], ...S.cam.push({ target: [0, H, -1.6], d0: 6.4, d1: 4.4 }), cover: false },
  { at: 18.0, graphic: dealCard },
  { set: 'office', at: 19.4, ...S.cam.crash({ target: [-1.1, H, -1.6], dir: [-.2, .06, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // His son Kiichiro used that money to start a car department, inside the loom factory.
  { set: 'garage', at: 20.6, tr: ['whip', .28], ...S.cam.push({ target: [-1.6, H, -1.4], d0: 5, d1: 3 }), cover: false },
  { set: 'garage', at: 22.4, ...S.cam.pull({ target: [-.4, 1.2, -2], yaw: 20, d: 4 }), cover: false },
  { at: 23.6, graphic: carCard },
  // Wait, why Toyota and not Toyoda? In 1936 they changed one letter.
  { set: 'host', at: 24.7, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 26.4, graphic: nameCard },
  // Toyota takes 8 strokes to write in Japanese, and 8 means luck.
  { at: 29.0, graphic: strokesCard },
  { at: 30.5, graphic: luckCard },
  // And the loom company? It still exists.
  { set: 'works', at: 32.0, tr: ['zoom', .3], ...S.cam.high({ target: [0, 1.4, -3], yaw: 0, d: 7 }), cover: false },
  { at: 33.0, graphic: card({ bg: '#c8d8b0', title: 'THE LOOM COMPANY', sub: 'STILL EXISTS TODAY', draw: OBJ.loom, st: 'STILL HERE', stampColor: '#2a7a3a' }) },
  // So every Toyota you see traces back to → back to the wooden loom on the shed wall
  { set: 'shed', at: 33.9, tr: ['dissolve', .3], ...S.cam.push({ target: LOOM0, d0: 4.2, d1: 1.9, h: -.2 }), cover: false },
];
export const tags = [[20.8, 23.5, 'KIICHIRO TOYODA', 'Sakichi’s son'], [16.6, 18.0, 'PLATT BROTHERS', 'Oldham, England']];
export const sfx = S => [
  [.1, 'tick', .5], [.5, 'tick', .5], [1.3, 'impact', .6], [2.2, 'paper', .5], [4.5, 'pencil', .5], [6.4, 'paper', .5], [7.8, 'stamp', .8], [9.9, 'whoosh', .6],
  [10.4, 'clock', .5], [11.4, 'hit', .6], [13.2, 'chime', .7], [14.8, 'whoosh', .6], [16.4, 'paper', .5], [18.4, 'clink', .5], [19.5, 'coins', .8], [20.7, 'whoosh', .5],
  [22.5, 'honk', .6], [23.7, 'ding', .5], [24.7, 'riser', .5], [26.6, 'pencil', .5], [28.0, 'pop', .6], [29.1, 'pencil', .6], [30.6, 'gong', .6], [31.6, 'sparkle', .6], [33.2, 'stamp', .7], [34.0, 'swell', .5],
];
export const music = { era: 'pluck', moods: [[0, 'calm'], [2.1, 'warm'], [9.9, 'big'], [16.3, 'bright'], [24.7, 'tense'], [26.4, 'bright']], hits: [19.5] };
