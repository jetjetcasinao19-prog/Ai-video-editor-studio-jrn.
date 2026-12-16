// "The Great Wall Isn't One Wall" — 2.5D STICKMAN CARTOON (origin3d) remake of ../great-wall-vox, on its voice-over
// (pauses trimmed, 1.08×). A drone along the wall; the 600s BC and rival kingdoms building walls against each other
// (split screen); 221 BC, Qin conquers them all and its ruler becomes the first emperor; old walls joined into one
// system against raiders from the north (riders on the steppe); the twist — some walls were built to keep Qin out;
// tourists photographing the Ming brick wall; an astronaut who can't see it; a patchwork that became a symbol — and
// the last shot flies back to where the first began.
//
// Facts used on screen (checked, as in great-wall-vox): rival Chinese states built border walls from about the 7th
// century BC; in 221 BC Qin conquered the others and its king became the first emperor, Qin Shi Huang, who linked
// older walls against raiders from the northern steppe; some earlier walls (e.g. Wei's) had been built against Qin
// itself; most of the wall seen in photos today is Ming (1368–1644) brickwork; it cannot be seen from orbit with the
// naked eye (UNESCO; Encyclopaedia Britannica; NASA).
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: "The Great Wall Isn't One Wall", slug: 'great-wall-o3d', voice: 'voice.mp3', duration: 37.52,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  hook: 'NOT ONE WALL', hookB: 'NOT BUILT AT ONCE', question: 'Did you think the Great Wall was one wall?', thumbText: 'NOT ONE WALL', thumbAt: 1.2,
  light: [[30.02, 'sunburst', 1.4]],
  hot: /one|once|war|221|qin|emperor|system|twist|ming|no,|space|nation/i,
  freeze: [[15.55, 'QIN SHI HUANG', "China's first emperor, 221 BC", 1.0]],
  fx: [['conquers', 'punch', .3], ["can't", 'stamp:MYTH', 1.0], ['symbol', 'sparkle', 1.2]],
  sources: [['600s', 'Encyclopaedia Britannica · UNESCO'], ['space', 'NASA']],
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#5a8a3a', '#3a5a8a'], paletteStrength: .2,
};

// ---- the wall: the same path and hill heights the prop uses, so people can stand on top ----
const WP = [...Array(34)].map((_, i) => [Math.sin(i * .45) * 9, 10 - i * 5]);
const AMP = 2.2, BASE = (x, z) => AMP * (.5 + .5 * Math.sin(x * .13 + z * .09)), WH = 2.6;
const onWall = (i, k) => { const [x0, z0] = WP[i], [x1, z1] = WP[i + 1], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; return [x0 + (x1 - x0) * k, BASE(mx, mz) + WH, z0 + (z1 - z0) * k]; };
const T1 = onWall(1, .3), T2 = onWall(1, .62), TOWER = onWall(5, .0);

// ---- the cast ----
const SOLDIER = (col, i) => ({ jacket: col, inner: '#c8a26a', robe: 80, belt: '#3a2a20', hat: 'helmet', skin: ['#e8c49a', '#d8b088', '#f0d0a8'][i % 3], hair: '#1d1816' });
const BUILDER = (i) => ({ jacket: ['#8a7a5a', '#6a5a3a', '#9a8a6a'][i % 3], robe: 70, hat: 'cap', hatColor: '#5a4a3a', skin: ['#e8c49a', '#d8b088'][i % 2], hair: '#1d1816' });
const EMPEROR = { jacket: '#1d1816', inner: '#8e2a30', robe: 200, hat: 'crown', skin: '#e8c49a', hair: '#1d1816', mustache: true, face: 'long' };
const COURTIER = (i) => ({ jacket: ['#3a5a8a', '#5a3a6a', '#3a6a5a'][i % 3], robe: 190, hat: 'cap', hatColor: '#1d1816', skin: '#e8c49a', hair: '#1d1816' });
const TOURIST = (i) => ({ jacket: ['#e85a8a', '#3a8ad8', '#f5c400'][i % 3], hair: ['#3a2a20', '#c9a24a', '#1d1816'][i % 3], cap: i === 1, skin: ['#f6dcc4', '#e2b48a', '#7a5238'][i % 3] });
const ASTRO = { jacket: '#f4f0e6', inner: '#d8d8d8', leg: '#e8e8e8', hat: 'goggles', hatColor: '#c0c4c8', skin: '#e2b48a' };

// ---- 2D pictures ----
const connect = (g, w, h, u) => {   // many old walls slide into one system; raiders' arrows from the north
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#17110f'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('MANY OLD WALLS', w / 2, h * .17); g.fillStyle = '#8e2a30'; g.fillText(u > 1.2 ? '→ ONE SYSTEM' : '', w / 2, h * .215);
  const k = Math.min(1, Math.max(0, (u - .3) / .9)), segs = [[.08, .42, -.12], [.25, .5, .09], [.42, .45, -.1], [.58, .52, .12], [.75, .47, -.08]];
  segs.forEach(([x, y, dy], i) => { const yy = h * (y + dy * (1 - k) - (y - .48) * k), x0 = w * x, x1 = w * (x + .19); g.strokeStyle = '#7a6e5e'; g.lineWidth = h * .03; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1 + (k > .95 ? w * .01 : 0), yy); g.stroke();
    g.fillStyle = '#7a6e5e'; for (let c = x0; c < x1; c += w * .025) g.fillRect(c, yy - h * .03, w * .012, h * .016); });
  if (u > 1.4) { g.fillStyle = '#8e2a30'; g.strokeStyle = '#17110f'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { const x = w * (.2 + i * .2), y = h * (.31 + Math.min(.1, (u - 1.4) * .2)); g.beginPath(); g.moveTo(x - w * .03, y - h * .04); g.lineTo(x + w * .03, y - h * .04); g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#17110f'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('RAIDERS FROM THE NORTH', w / 2, h * .265); }
  g.fillStyle = '#5a8a3a'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('CHINA', w / 2, h * .66);
};

// ---- the places ----
const raidersN = [0, 1, 2, 3, 4].map(i => ({ kind: 'horse', pos: [-6 + i * 3, 0, -40], h: 2.2, act: t => { const k = Math.min(1, Math.max(0, (t - 18.6) / 2.2)); return { x: -6 + i * 3, z: -40 + 30 * k - (i % 2) * 2, walk: k < 1 ? 3 : 0, rider: { jacket: ['#6a4a2a', '#4a3a2a', '#7a5a3a'][i % 3], hat: 'cap', hatColor: '#3a2a20', skin: '#d8b088' }, expr: 'angry' }; } }));
export const sets = {
  wall: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', groundOpts: { color: '#6a9a4a' }, mountains: true, town: null, birds: true, weather: 'mist',
    props: [['greatwall', [0, 0, 0], { pts: WP, amp: AMP, h: WH, every: 5 }], ['tree', [-6, 0, 4]], ['tree', [12, 0, -6]], ['tree', [-8, 0, -18]], ['bush', [2, 0, 8]], ['stones', [-3, 0, 6]]],
    people: [
      { who: TOURIST(0), pos: T1, h: 2.2, act: t => t > 23.8 && t < 28.5 ? { expr: 'grin', hold: 'phone', arm: 'hold', react: [[25.1, 'hop']] } : { hide: true } },
      { who: TOURIST(1), pos: T2, h: 2.2, act: t => t > 23.8 && t < 28.5 ? { expr: 'starstruck', arm: 'cheer', react: [[25.2, 'jump']] } : { hide: true } },
      { who: TOURIST(2), pos: [T2[0] + .4, T2[1], T2[2] - .9], h: 2.2, act: t => t > 23.8 && t < 28.5 ? { expr: 'happy', hold: 'phone', arm: 'hold' } : { hide: true } },
    ] }),
  kingdoms: (W, S) => W.outdoor({ sky: 'dusk', ground: 'dirt', mountains: true, town: null, smoke: [[-8, 1, -16], [9, 1, -20]],
    props: [['greatwall', [0, 0, 0], { pts: [[-14, -2.5], [-7, -2.8], [0, -2.4], [7, -2.9], [14, -2.6]], earth: true, amp: 0, h: 1.6 }], ['greatwall', [0, 0, 0], { pts: [[-14, -12], [-7, -12.4], [0, -11.8], [7, -12.3], [14, -12]], earth: true, amp: 0, h: 1.8 }],
      ['crate', [-3, 0, 1]], ['barrel', [3.4, 0, 1.2]], ['sign', [-4.2, 0, -1.4], { text: 'KINGDOM OF QI', bg: '#3a5a8a' }]],
    people: [
      ...[0, 1, 2].map(i => ({ who: SOLDIER('#3a5a8a', i), pos: [-1.6 + i * 1.6, 0, -1.2], h: 2.3, act: t => ({ expr: 'angry', hold: 'sword', arm: i === 1 ? 'up' : 'point', react: [[7.6 + i * .1, 'jump']] }) })),
      ...[0, 1, 2].map(i => ({ who: SOLDIER('#8e2a30', i + 1), pos: [-1.6 + i * 1.6, 1.8, -12.6], h: 2.3, act: t => ({ expr: 'furious', hold: 'sword', arm: 'point', react: [[7.7 + i * .1, 'hop']] }) })),
    ] }),
  buildA: (W, S) => W.outdoor({ sky: 'dusk', ground: 'dirt', mountains: true, town: null, props: [['greatwall', [0, 0, 0], { pts: [[-8, -2.4], [0, -2.2], [8, -2.4]], earth: true, amp: 0, h: 1.2 }], ['crate', [1.8, 0, -.8]]],
    people: [0, 1].map(i => ({ who: BUILDER(i), pos: [-.7 + i * 1.4, 0, -1.1], h: 2.3, act: t => ({ expr: 'determined', hold: 'brush', arm: 'paint', react: [[8.5 + i * .3, 'hop']] }) })) }),
  buildB: (W, S) => W.outdoor({ sky: 'golden', ground: 'sand', mountains: true, town: null, props: [['greatwall', [0, 0, 0], { pts: [[-8, -2.4], [0, -2.2], [8, -2.4]], earth: true, amp: 0, h: 1.2, color: 0xd8b888 }], ['barrel', [-1.8, 0, -.8]]],
    people: [0, 1].map(i => ({ who: BUILDER(i + 1), pos: [-.7 + i * 1.4, 0, -1.1], h: 2.3, act: t => ({ expr: 'angry', hold: 'brush', arm: 'paint', react: [[8.8 + i * .3, 'hop']] }) })) }),
  palace: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#8e2a30', wall2: 'rgba(226,182,74,.18)', floor: 'tiles', floorOpts: { color: '#2a1d1a', color2: '#e2b64a', n: 6 }, props: [['column', [-3.4, 0, -3.6], { h: 4.6, color: 0xb5232f }], ['column', [3.4, 0, -3.6], { h: 4.6, color: 0xb5232f }], ['chandelier', [0, 4.2, -1]], ['rug', [0, 0, -1], { w: 3, d: 5 }]],
    people: [
      { who: EMPEROR, pos: [0, 0, -2.6], h: 2.6, act: t => ({ expr: t < 13.6 ? 'smug' : 'proud', arm: t > 11.6 && t < 13.4 ? 'up' : 'hips', react: [[12.65, 'jump']] }) },
      ...[0, 1, 2, 3].map(i => ({ who: COURTIER(i), pos: [[-2.2, -1.2, 1.2, 2.2][i], 0, -.6 - (i % 2) * .4], h: 2.2, act: t => ({ expr: t > 13 ? 'starstruck' : 'worried', pose: t > 13.1 ? 'bow' : undefined, arm: 'hang' }) })),
    ] }),
  north: (W, S) => W.outdoor({ sky: 'golden', ground: 'grass', groundOpts: { color: '#9aa04a' }, mountains: true, town: null,
    props: [['greatwall', [0, 0, 0], { pts: [[-16, -6], [-8, -6.4], [0, -6], [8, -6.5], [16, -6]], earth: true, amp: 0, h: 2.4 }]], animals: raidersN,
    people: [0, 1].map(i => ({ who: SOLDIER('#1d1816', i), pos: [-1 + i * 2, 2.4, -6.3], h: 2.3, act: t => ({ expr: t < 19.4 ? 'suspicious' : 'shock', arm: t > 19.4 ? 'point' : 'hips', hold: 'sword', react: [[19.45, 'doubletake']] }) })) }),
  twist: (W, S) => W.outdoor({ sky: 'dusk', ground: 'dirt', mountains: true, town: null,
    props: [['greatwall', [0, 0, 0], { pts: [[-12, -3.4], [-4, -3.6], [4, -3.4], [12, -3.6]], earth: true, amp: 0, h: 2.2 }], ['sign', [1.8, 2.2, -3.3], { text: 'NO QIN!', bg: '#8e2a30' }]],
    people: [
      ...[0, 1].map(i => ({ who: BUILDER(i), pos: [-1.6 + i * 1.4, 2.2, -3.6], h: 2.3, act: t => ({ expr: 'laugh', arm: i ? 'point' : 'hips', react: [[21.4 + i * .2, 'hop']] }) })),
      ...[0, 1, 2].map(i => ({ who: SOLDIER('#1d1816', i), pos: [-1.4 + i * 1.4, 0, -.4], h: 2.3, act: t => ({ expr: i === 1 ? 'furious' : 'confused', hold: 'sword', arm: 'hang', pop: i === 1 && t > 22.9 ? '!' : null, react: [[22.95, 'shake']] }) })),
    ] }),
  space: (W, S) => W.space({ planetAt: [-14, 4, -70], people: [{ who: ASTRO, pos: [0, 0, 0], h: 2.4, act: t => ({ expr: t < 29.6 ? 'suspicious' : 'confused', arm: 'chin', pop: t > 30.2 && t < 31.6 ? '?' : null, react: [[29.3, 'shake']] }) }] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 21 ? 'wink' : 'smile' }) }] }),
};

const H = 1.5, WALK0 = [[4.6, 6.4, 15], [6.4, 6.0, 4], [6.6, 7.4, -6]], LOOK0 = [[5.5, 4.4, 4], [7, 4, -8], [5, 4, -22]];
export const shots = S => [
  // 0.00 The Great Wall of China isn't one wall, and it wasn't built at once.
  { set: 'wall', at: 0, ...S.cam.drone({ points: WALK0, look: LOOK0, fov: 50 }), dof: .15, cover: false },
  { set: 'wall', at: 1.48, tr: ['whip', .28], A: [[-17, 9, 8], [4, 3, -12], 46], B: [[-16, 10, 3], [4, 3, -20], 44], dof: .15, cover: false },
  { set: 'wall', at: 2.48, ...S.cam.low({ target: [TOWER[0], TOWER[1] + 1.5, TOWER[2]], yaw: -40, d: 13 }), dof: .15, cover: false },
  // 3.87 Around the 600s BC, China is split into rival kingdoms at war.
  { set: 'kingdoms', at: 3.87, tr: ['scroll', .95, '600s BC', 'RIVAL KINGDOMS'], ...S.cam.drone({ points: [[-6, 6, 9], [-2, 5, 5], [2, 4, 3]], look: [0, 1, -6] }), cover: false },
  { at: 5.55, graphic: S.G.map({ points: [[108.9, 34.3, 'Qin'], [118.3, 36.8, 'Qi'], [112.2, 30.4, 'Chu'], [116.4, 39.9, 'Yan'], [114.5, 36.6, 'Zhao'], [113.6, 34.7, 'Wei']], region: [98, 126, 24, 44], title: 'RIVAL KINGDOMS' }) },
  { set: 'kingdoms', at: 7.36, ...S.cam.crash({ target: [0, H, -1.2], dir: [.2, .1, 1], d0: 5.5, d1: 2.8 }), cover: false },
  // 8.12 They build walls against each other.
  { at: 8.12, tr: ['whipdown', .28], split: [{ set: 'buildA', A: [[.4, 1.6, 2.6], [0, H - .1, -1.1], 40], B: [[0, 1.6, 2.0], [0, H - .1, -1.1], 38] }, { set: 'buildB', A: [[-.4, 1.6, 2.6], [0, H - .1, -1.1], 40], B: [[0, 1.6, 2.0], [0, H - .1, -1.1], 38] }] },
  // 9.86 In 221 BC, one kingdom, Qin, conquers them all.
  { set: 'palace', at: 9.86, tr: ['scroll', .95, '221 BC', 'QIN'], ...S.cam.push({ target: [0, H, -2.6], d0: 7, d1: 5 }), cover: false },
  { set: 'palace', at: 12.24, ...S.cam.crash({ target: [0, H + .1, -2.6], dir: [0, .15, 1], d0: 5, d1: 2.6 }), cover: false },
  { set: 'palace', at: 12.95, ...S.cam.high({ target: [0, 1, -1.6], yaw: 0, d: 4 }), cover: false },
  // 13.57 Its ruler becomes China's first emperor.
  { set: 'palace', at: 13.57, A: [[2.6, .9, -.2], [0, H + .3, -2.6], 44], B: [[2.0, .8, -.6], [0, H + .3, -2.6], 40], speed: 1, cover: false },   // low from the side, past the courtiers
  // 16.04 He connects many old walls into one system to keep out raiders from the north.
  { at: 16.04, graphic: connect },
  { set: 'north', at: 18.67, tr: ['zoom', .3], A: [[0, 5.6, -2], [0, 1, -30], 52], B: [[0, 5.4, -3.2], [0, 1, -20], 48], speed: 1, cover: false },
  { set: 'north', at: 19.62, ...S.cam.crash({ target: [-1, 2.4 + H, -6.3], dir: [.3, .1, -1], d0: 5, d1: 2.6 }), cover: false },
  // 20.48 The twist?
  { set: 'studio', at: 20.48, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, 0], d0: 4, d1: 2.2 }), cover: false },
  // 21.10 Some of those walls were built to keep the Qin out.
  { set: 'twist', at: 21.1, tr: ['flash', .3], ...S.cam.orbit({ target: [0, 2, -2], r: 6.5, h: .6, from: -25, to: 10, fov: 48 }), cover: false },
  { set: 'twist', at: 22.75, ...S.cam.crash({ target: [0, H, -.4], dir: [.15, .1, 1], d0: 4.5, d1: 2.4 }), cover: false },
  // 23.84 Most of the wall you see in photos today was built much later by the Ming dynasty.
  { set: 'wall', at: 23.84, tr: ['zoom', .3], A: [[T1[0] - 2.6, T1[1] + 1.4, T1[2] + 3.6], [T1[0] + .2, T1[1] + 1.3, T1[2] - .6], 44], B: [[T1[0] - 2.1, T1[1] + 1.4, T1[2] + 3.0], [T1[0] + .2, T1[1] + 1.3, T1[2] - .6], 42], cover: false },
  { set: 'wall', at: 25.0, ...S.cam.macro({ target: [T1[0], T1[1] + 1.2, T1[2]], yaw: -20, d: 3.4 }), cover: false },
  { set: 'wall', at: 25.69, tr: ['scroll', .95, '1368–1644', 'MING DYNASTY'], ...S.cam.drone({ points: [[-10, 9, 0], [-8.5, 9.5, -4.5], [-6, 10, -9]], look: [[2, 4, -10], [4, 4, -22], [2, 4, -40]], fov: 50 }), dof: .15, cover: false },
  // 28.51 And no, you can't see it from space with just your eyes.
  { set: 'space', at: 28.51, tr: ['whip', .28], A: [[1.6, 1.7, 3.6], [0, H, 0], 44], B: [[1.2, 1.6, 2.8], [0, H, 0], 42], cover: false },
  { set: 'space', at: 29.9, ...S.cam.macro({ target: [0, H + .1, 0], yaw: 10, d: 3 }), cover: false },
  { set: 'space', at: 30.6, A: [[.6, 1.9, 1.6], [-14, 4, -70], 30], B: [[.6, 1.9, 1.4], [-14, 4, -70], 22], speed: 1, cover: false },
  // 31.61 A patchwork of enemy walls that became a symbol of a nation.
  { set: 'studio', at: 31.61, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'wall', at: 33.56, tr: ['dissolve', .35], ...S.cam.orbit({ target: [TOWER[0], TOWER[1] + 1, TOWER[2]], r: 16, h: 4, from: 40, to: 75, fov: 50 }), dof: .15, cover: false },
  // 35.49 Every legend has a beginning.  → back to where the first shot starts
  { set: 'wall', at: 35.49, tr: ['dissolve', .3], A: [[3.4, 6.8, 22], [5.5, 4.4, 4], 50], B: [[4.6, 6.4, 15], [5.5, 4.4, 4], 50], speed: 1, dof: .15, cover: false },
];

export const tags = [['Around', 'war.', 'ANCIENT CHINA', '600s BC'], ['Most', 'dynasty.', 'THE MING WALL', '1368–1644']];
export const sfx = S => [
  ['Wall', 'whoosh', .6], ['isn\'t', 'hit', .6], ['once.', 'pop', .6], ['600s', 'paper', .5], ['war.', 'impact', .6], ['build', 'thud', .5, null, -.4], [8.9, 'thud', .5, null, .4], ['221', 'stamp', .7],
  ['conquers', 'impact', .9], ['emperor.', 'gong', .8], ['connects', 'stone', .7], [17.7, 'stone', .6], ['raiders', 'gallop', .9, 1.6], ['north.', 'hit', .6], ['twist?', 'scratch', .6], ['Qin', 'boing', .5, null, 0],
  ['photos', 'camera', .8], [25.3, 'camera', .7], ['Ming', 'gong', .6], ["can't", 'buzzer', .6], ['space', 'whoosh', .5], ['symbol', 'swell', .7], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'big'], [3.9, 'tense'], [9.9, 'big'], [16, 'tense'], [20.5, 'bright'], [28.5, 'calm'], [31.6, 'big']], hits: [12.64] };
