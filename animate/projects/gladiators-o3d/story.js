// "Gladiators Started at a Funeral" — 2.5D STICKMAN CARTOON (origin3d) remake of ../gladiators-vox, on its voice-over
// (pauses trimmed, 1.08×). A roaring Colosseum, then the twist: it began at a funeral. Rome, 264 BC; Brutus Pera has
// died; his sons hold three pairs of armed fighters in the cattle market; a "munus", a duty owed to the dead; the
// fighters likely prisoners of war; rich families compete (3 pairs → 22 pairs); the games win the crowd; emperors
// fill the Colosseum — and the last shot returns to the arena of the first. No blood: cartoon sword-play only.
//
// Facts used on screen (checked, as in gladiators-vox): in 264 BC the sons of Decimus Junius Brutus Pera honoured him
// with three pairs of fighters in the Forum Boarium, Rome's cattle market (Livy, Periochae 16; Valerius Maximus
// 2.4.7); such a show was a "munus", a duty owed to the dead; the first fighters were probably prisoners of war;
// funeral games grew — 22 pairs in 216 BC (Livy 23.30); the Colosseum opened in AD 80.
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: 'Gladiators Started at a Funeral', slug: 'gladiators-o3d', voice: 'voice.mp3', duration: 37.87,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  hook: 'IT STARTED AT A FUNERAL', hookB: 'NOT ENTERTAINMENT', question: 'Did you know gladiator fights started at funerals?', thumbText: 'IT STARTED AT A FUNERAL', thumbAt: 1.2,
  light: [[30.3, 'sunburst', 1.4]],
  hot: /entertainment|funeral|died|new|munus|dead|prisoners|bigger|22|crowd|colosseum|famous/i,
  freeze: [[7.6, 'BRUTUS PERA', 'Roman nobleman, died 264 BC', 1.0]],
  fx: [['bigger', 'punch', .3], ['crowd.', 'confetti', .38], ['Colosseum,', 'sparkle', 1.0]],
  sources: [['264', 'Livy, Periochae 16 · Valerius Maximus 2.4.7'], ['22', 'Livy 23.30']],
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#c8a26a', '#3a5a8a'], paletteStrength: .2,
};

// ---- the cast ----
const FIGHTER = (i) => ({ jacket: ['#8a3a2a', '#3a5a8a', '#5a6a3a', '#7a4a6a', '#9a6a2a', '#3a6a6a'][i % 6], inner: '#c8a26a', robe: 70, belt: '#5a3a22', hat: 'helmet', skin: ['#e2b48a', '#b07a50', '#f6dcc4', '#7a5238'][i % 4] });
const SON = (i) => ({ jacket: '#3a3a3a', robe: 170, hair: ['#2a1c16', '#5a3a22'][i], face: ['long', 'wide'][i] });
const RICH = (col) => ({ jacket: col, robe: 180, hair: '#3a2a20', mustache: false, face: 'wide', age: true });
const EMPEROR = { jacket: '#6a2a5a', robe: 190, hat: 'crown', face: 'wide' };
const PRISONER = (i) => ({ jacket: '#8a7a5a', inner: '#8a7a5a', robe: 90, hair: ['#3a2a20', '#1d1816'][i], skin: ['#b07a50', '#e2b48a'][i] });

// ---- 2D pictures ----
const munus = (g, w, h, u) => {
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  const k = Math.min(1, u / .3); g.save(); g.translate(w / 2, h * .36); g.scale(.6 + .4 * k, .6 + .4 * k); g.fillStyle = '#17110f'; g.font = `${h * .1}px "Archivo Black"`; g.fillText('MVNVS', 0, 0); g.restore();
  g.fillStyle = '#8e2a30'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('(munus)', w / 2, h * .44);
  const k2 = Math.min(1, Math.max(0, (u - .7) / .3)); g.globalAlpha = k2; g.fillStyle = '#17110f'; g.font = `${h * .034}px "Archivo Black"`; g.fillText('A DUTY', w / 2, h * .53); g.fillText('OWED TO THE DEAD', w / 2, h * .575); g.globalAlpha = 1;
  g.strokeStyle = '#17110f'; g.lineWidth = 6; g.strokeRect(w * .1, h * .22, w * .8, h * .42);
};
const pairs = (g, w, h, u) => {      // 3 pairs → 22 pairs
  g.fillStyle = '#2a1d1a'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  const bar = (x, n, yr, k) => { const bh = h * .5 * n / 22 * k; g.fillStyle = '#e2b64a'; g.strokeStyle = '#17110f'; g.lineWidth = 6; g.fillRect(x - w * .12, h * .72 - bh, w * .24, bh); g.strokeRect(x - w * .12, h * .72 - bh, w * .24, bh);
    g.fillStyle = '#f4ead0'; g.font = `${h * .06}px "Archivo Black"`; g.fillText(String(Math.round(n * k)), x, h * .72 - bh - h * .045); g.font = `${h * .026}px "Archivo Black"`; g.fillText(yr, x, h * .77); g.fillText('PAIRS', x, h * .8); };
  bar(w * .3, 3, '264 BC', Math.min(1, u / .3)); bar(w * .7, 22, '216 BC', Math.min(1, Math.max(0, (u - .5) / .7)));
  g.fillStyle = '#f4ead0'; g.font = `${h * .035}px "Archivo Black"`; g.fillText('FIGHTERS AT ONE FUNERAL', w / 2, h * .12);
};

// ---- the places ----
// the crowd sits row by row round the back of the oval: seat rows at radius 12.6 (y 2.8) and 14.0 (y 4.7)
const CHEER = [[0, 2.8], [26.2, 28.4], [29.4, 38]];
const STANDS = [[12.6, 2.8], [14.0, 4.7]].flatMap(([r, y]) => [...Array(9)].map((_, k) => { const a = (130 + k * 12.5) * Math.PI / 180; return { center: [Math.sin(a) * r, y, Math.cos(a) * r + .15], n: 4, spread: [2.4, .25], era: 'roman', cheer: CHEER }; }));
const fight = (t, i, on) => on ? { expr: i % 2 ? 'determined' : 'angry', hold: 'sword', arm: Math.sin(t * 5 + i) > 0 ? 'point' : 'up', pose: Math.sin(t * 3 + i) > .5 ? 'crouch' : undefined, react: [[Math.floor(t * 1.5) / 1.5 + i * .1, i % 2 ? 'flinch' : 'hop']] } : { hide: true };
export const sets = {
  arena: (W, S) => W.outdoor({ sky: 'day', ground: 'sand', groundOpts: { color: '#d8b880' }, mountains: false, town: null, birds: true,
    props: [['colosseum', [0, 0, 0], { r: 17 }]],
    crowds: STANDS,
    people: [
      { who: FIGHTER(0), pos: [-.8, 0, -1], h: 2.4, act: t => fight(t, 0, t < 2.8 || t > 26.1) },
      { who: FIGHTER(1), pos: [.8, 0, -1.2], h: 2.4, act: t => fight(t, 1, t < 2.8 || t > 26.1) },
      { who: EMPEROR, pos: [0, 4.7, -13.6], h: 2.5, act: t => ({ expr: t > 29 ? 'grin' : 'smug', arm: t > 29.4 ? 'wave' : 'hips' }) },
      { who: RICH('#e2b64a'), pos: [4, 2.8, -12.4], h: 2.4, act: t => ({ expr: 'grin', arm: t > 26.2 && t < 28.4 ? 'up' : 'hang', hold: 'coins' }) },
    ] }),
  forum: (W, S) => W.outdoor({ sky: 'golden', ground: 'cobble', mountains: false, town: 'old', townRadius: [22, 40], smoke: [[-3, 1, -7]],
    props: [['column', [-6, 0, -7], { h: 6 }], ['column', [-3.6, 0, -7], { h: 6 }], ['column', [3.6, 0, -7], { h: 6 }], ['column', [6, 0, -7], { h: 6 }], ['arch', [0, 0, -9], { w: 4, h: 5 }],
      ['fence', [-7, 0, -8.4], { n: 36, color: 0x8a6a48 }], ['table', [0, 0, -5.4]], ['sign', [0, 1.06, -5.7], { text: 'BRUTUS PERA', bg: '#2a2a2a' }], ['candle', [-.7, 1.06, -5.4]], ['candle', [.7, 1.06, -5.4]], ['crate', [6.4, 0, -1]], ['barrel', [-6.2, 0, -1.4]]],
    crowds: [{ center: [0, 0, -4.3], n: 12, spread: [10, 1.2], era: 'roman', exprs: ['sad', 'worried', 'sad', 'think'] }],
    people: [
      { who: SON(0), pos: [-1.2, 0, -3.6], h: 2.4, act: t => ({ expr: t < 9.8 ? 'sad' : 'determined', arm: t > 9.9 && t < 11.6 ? 'up' : 'hang' }) },
      { who: SON(1), pos: [1.2, 0, -3.7], h: 2.4, act: t => ({ expr: t < 9.8 ? 'cry' : 'determined', arm: t > 9.9 && t < 11.6 ? 'point' : 'hang' }) },
      ...[0, 1, 2, 3, 4, 5].map(i => ({ who: FIGHTER(i), pos: [[-3.2, -2.1, -.55, .55, 2.1, 3.2][i], 0, -1.1], h: 2.3, act: t => fight(t, i, t > 12.8 && t < 15.1) })),
      ...[0, 1].map(i => ({ who: PRISONER(i), pos: [-5, 0, .4 + i * .3], h: 2.3, act: t => t > 18.3 && t < 20.5 ? { ...W.walk(t, [[18.3, [-5 + i * .9, .6 + i * .3]], [20.5, [1.5 + i * .9, .6 + i * .3]]]), expr: 'worried', arm: 'droop' } : { hide: true } })),
      { who: { ...FIGHTER(2), jacket: '#5a3a2a' }, pos: [-6, 0, .9], h: 2.4, act: t => t > 18.3 && t < 20.5 ? { ...W.walk(t, [[18.3, [-6.4, 1.2]], [20.5, [.2, 1.2]]]), expr: 'determined', hold: 'sword', arm: 'hold' } : { hide: true } },
    ] }),
  villa: (W, S) => W.room({ wallTex: 'marble', wall: '#e8dcc8', floor: 'tiles', floorOpts: { color: '#e8e0d0', color2: '#8e2a30', n: 6 }, window: 'day', props: [['column', [-3, 0, -3.6], { h: 4.6 }], ['column', [3, 0, -3.6], { h: 4.6 }], ['flowerpot', [2, 0, -2.8]]],
    people: [{ who: RICH('#e2b64a'), pos: [0, 0, -1.4], h: 2.5, act: t => ({ expr: 'smug', arm: 'up', bubble: t > 21.2 && t < 23.6 ? { text: 'BIGGER GAMES!', kind: 'shout' } : null, react: [[21.5, 'hop']] }) }] }),
  villa2: (W, S) => W.room({ wallTex: 'marble', wall: '#c8d8e8', floor: 'tiles', floorOpts: { color: '#e0e4e8', color2: '#3a5a8a', n: 6 }, window: 'day', props: [['column', [-3, 0, -3.6], { h: 4.6 }], ['column', [3, 0, -3.6], { h: 4.6 }]],
    people: [{ who: RICH('#3a6a9a'), pos: [0, 0, -1.4], h: 2.5, act: t => ({ expr: 'furious', arm: 'point', bubble: t > 22 && t < 23.6 ? { text: 'EVEN BIGGER!', kind: 'shout' } : null, react: [[22.2, 'jump']] }) }] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 34 ? 'suspicious' : 'wink' }) }] }),
};

const H = 1.5, DUEL = [0, H - .1, -1.1];
export const shots = S => [
  // 0.00 Gladiator fights didn't start as entertainment.
  { set: 'arena', at: 0, ...S.cam.crash({ target: DUEL, dir: [.1, .15, 1], d0: 9, d1: 3.6, fov: 44 }), cover: false },
  { set: 'arena', at: 1.1, ...S.cam.low({ target: DUEL, yaw: 30, d: 3 }), cover: false },
  { set: 'arena', at: 1.75, ...S.cam.drone({ points: [[0, 2, 4], [0, 6, 8], [0, 12, 12]], look: [[0, 1.4, -1], [0, 2, -4], [0, 2, -10]] }), cover: false },
  // 2.66 They started at a funeral.
  { set: 'forum', at: 2.66, tr: ['flash', .3], ...S.cam.push({ target: [0, 1.4, -5], d0: 7, d1: 5 }), cover: false },
  // 4.27 264 BC, Rome.
  { set: 'forum', at: 4.27, tr: ['scroll', .95, '264 BC', 'ROME'], ...S.cam.drone({ points: [[-10, 9, 12], [-4, 7, 8], [0, 5, 5]], look: [0, 1, -5] }), tilt: .5, cover: false },
  // 6.22 A powerful man, Brutus Pera, has died.
  { set: 'forum', at: 6.22, A: [[0, 2, .4], [0, 2.05, -5.7], 44], B: [[0, 2, -.8], [0, 2.1, -5.7], 42], speed: 1, cover: false },   // between the sons to the funeral table
  { set: 'forum', at: 8.45, ...S.cam.side({ target: [0, H, -3.6], yaw: 0, d: 5 }) },
  // 9.03 To honor him, his sons hold something new in the city's cattle market,
  { set: 'forum', at: 9.03, ...S.cam.crash({ target: [0, H, -3.6], dir: [0, .1, 1], d0: 6, d1: 3.4 }) },
  { set: 'forum', at: 11.55, ...S.cam.wide({ target: [0, 1.2, -2.5], yaw: -30, d: 4 }), cover: false },
  // 12.85 armed men fighting in pairs.
  { set: 'forum', at: 12.85, tr: ['whip', .28], ...S.cam.spin({ target: [0, 1.2, -1.1], yaw: 0, d: 5 }), cover: false },
  { set: 'forum', at: 14.1, ...S.cam.low({ target: [-2.6, H, -1.1], yaw: 20, d: 3 }), fast: .14, cover: false },
  // 14.92 The Romans called it a munus, a duty owed to the dead.
  { at: 14.92, graphic: munus },
  // 18.32 The fighters were likely prisoners of war.
  { set: 'forum', at: 18.32, tr: ['whip', .28], A: [[-1, 1.4, 5.6], [-1.5, 1.3, .8], 46], B: [[1, 1.4, 5.2], [1, 1.3, .8], 44], speed: 1, cover: false },
  { set: 'forum', at: 19.65, ...S.cam.side({ target: [.6, H, .8], yaw: 0, d: 4.6 }), cover: false },
  // 20.39 Soon, rich families compete with bigger funeral games.
  { at: 20.39, tr: ['whipdown', .28], split: [{ set: 'villa', A: [[0, 1.6, 2.4], [0, H, -1.4], 38], B: [[0, 1.55, 1.8], [0, H, -1.4], 36] }, { set: 'villa2', A: [[.5, 1.5, 2.2], [0, H, -1.4], 38], B: [[.2, 1.5, 1.6], [0, H, -1.4], 36] }] },
  // 23.59 One funeral has 22 pairs.
  { at: 23.59, graphic: pairs },
  // 25.78 The games become a way to win the crowd.
  { set: 'arena', at: 25.78, tr: ['zoom', .3], ...S.cam.orbit({ target: [3, 2.8, -12.6], r: 6, h: .4, from: -15, to: 15, fov: 46 }), cover: false },
  { set: 'arena', at: 27.0, ...S.cam.low({ target: [0, 3.4, -13.4], yaw: 0, d: 6 }), cover: false },
  // 28.25 Centuries later, emperors fill giant arenas like the Colosseum,
  { set: 'arena', at: 28.25, tr: ['scroll', .95, 'AD 80', 'CENTURIES LATER'], ...S.cam.drone({ points: [[0, 30, 34], [16, 26, 18], [22, 18, 2]], look: [0, 3, 0], fov: 52 }), tilt: .45, cover: false },
  { set: 'arena', at: 30.37, ...S.cam.crash({ target: [0, 4.7 + H, -13.6], dir: [0, .05, 1], d0: 9, d1: 3.6 }), cover: false },
  // 31.82 a funeral ritual that became Rome's most famous show.
  { set: 'studio', at: 31.82, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'arena', at: 34.28, tr: ['zoom', .3], ...S.cam.spin({ target: DUEL, yaw: 0, d: 6 }), cover: false },
  // 35.63 Every legend has a beginning.  → back to the duel of the first shot
  { set: 'arena', at: 35.63, A: [[.1 * 9 / 1.016, H - .1 + .15 * 9 / 1.016, -1.1 + 9 / 1.016], DUEL, 44], B: [[.1 * 9.6 / 1.016, H - .1 + .15 * 9.6 / 1.016, -1.1 + 9.6 / 1.016], DUEL, 44], speed: 1, cover: false },
];

export const tags = [['264', 'Rome.', 'ROME', '264 BC'], ['Centuries', 'Colosseum,', 'THE COLOSSEUM', 'opened AD 80']];
export const sfx = S => [
  [.1, 'crowd', .9, 2.6], ['fights', 'clink', .7], ['entertainment.', 'cheer', .6], ['funeral.', 'subdrop', .8], ['died.', 'thud', .6], ['honor', 'swell', .5], ['new', 'ding', .6],
  ['armed', 'clink', .8], [13.4, 'clink', .7], [13.9, 'clink', .7], [14.3, 'clink', .7], ['munus,', 'stamp', .7], ['prisoners', 'steps:stone', .6, 1.6], ['compete', 'hit', .6], ['bigger', 'boing', .6],
  ['22', 'pop', .7], ['crowd.', 'cheer', .9, 1.8], ['emperors', 'crowd', .9, 3], ['Colosseum,', 'applause', .7, 1.5], ['famous', 'swell', .6], [34.4, 'clink', .6], [34.9, 'clink', .6], ['legend', 'cheer', .6, 1.5],
];
export const music = { era: 'orchestral', moods: [[0, 'big'], [2.6, 'calm'], [9, 'tense'], [14.9, 'calm'], [20.4, 'bright'], [28.2, 'big']], hits: [3.7] };
