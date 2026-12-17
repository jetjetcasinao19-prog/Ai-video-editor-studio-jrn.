// "The Christmas Truce of 1914" — 2.5D STICKMAN CARTOON (origin3d) remake of ../christmas-truce-vox, on its voice-over
// (pauses trimmed, 1.08×). Opens on a British and a German soldier shaking hands under a candle-lit tree in no man's
// land, then rewinds: December 1914, the Western Front, two snowy trenches, the Pope's appeal refused, carols from
// the German side, soldiers climbing out, handshakes, food, gifts, burials, a football match, furious generals, the
// order that it must never happen again — and the last shot returns to the handshake of the first.
//
// Facts used on screen (checked, as in christmas-truce-vox): on 7 December 1914 Pope Benedict XV asked for a
// Christmas truce and the warring governments refused; on Christmas Eve 1914 British troops on parts of the Western
// Front heard German soldiers singing carols, among them "Stille Nacht"; men met in no man's land, shook hands,
// exchanged food and gifts, buried their dead together and in some places played football; commanders ordered that
// it must not happen again, and it was never repeated on that scale (Imperial War Museums; BBC History).
// December 1914 uniforms: British khaki with peaked caps (steel helmets came in 1915); Germans in field grey with
// spiked helmets (Pickelhauben).
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: 'The Christmas Truce of 1914', slug: 'christmas-truce-o3d', voice: 'voice.mp3', duration: 39.92,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  hook: 'ENEMIES STOPPED FIGHTING', hookB: 'FOR CHRISTMAS, 1914', question: 'Would you have climbed out of the trench?', thumbText: 'ENEMIES STOPPED FIGHTING', thumbAt: 2.2,
  light: [[31.94, 'sunburst', 1.4]],
  hot: /enemies|stopped|christmas|no\.|singing|silent|night|soccer|furious|never|peace/i,
  freeze: [[19.0, 'STILLE NACHT', '"Silent Night", sung in German', .9]],
  fx: [[3.31, 'punch', .3], [9.39, 'shake', .3], ['no.', 'stamp:REFUSED', 1.3], ['soccer.', 'fly:star', 1.1], ['order', 'stamp:FORBIDDEN', 1.4], ['furious.', 'shake', .5], ['peace.', 'sparkle', 1.4]],
  sources: [['December', 'Imperial War Museums · BBC History'], ['Pope', 'Imperial War Museums']],
  palette: ['#10183a', '#2f4a8a', '#e8eef6', '#7a6a40', '#6a7066', '#e2b64a', '#b5232f'], paletteStrength: .2,
};

// ---- the cast ----
const BRIT = (i) => ({ jacket: '#7a6a40', inner: '#7a6a40', leg: '#6a5a38', belt: '#4a3a22', hat: 'cap', hatColor: '#6e5e38', skin: ['#f6dcc4', '#e2b48a', '#f8efe4', '#b07a50'][i % 4], mustache: i === 1, face: ['wide', '', 'long', 'small'][i % 4] });
const GERM = (i) => ({ jacket: '#6a7066', inner: '#6a7066', leg: '#5a6058', belt: '#2a2420', hat: 'pickel', hatColor: '#3a3a36', skin: ['#f8efe4', '#f6dcc4', '#e2b48a', '#f6dcc4'][i % 4], mustache: i === 1 || i === 3, face: ['long', 'wide', '', 'small'][i % 4] });
const GENERAL = (col, hat) => ({ jacket: col, inner: col, leg: col, hat, hatColor: hat === 'pickel' ? '#2a2a2a' : col, mustache: true, age: true, face: 'wide' });

// where the four pairs stand: in their trenches, then where they meet in no man's land
const XS = [-4.2, -1.4, 1.4, 4.2], BZ = 3.7, GZ = -12.4, MZ = -4.5;   // pair centres; in a pair the Briton stands left, the German right
const place = (W, t, x, zTrench, i) => t < 4 || t > 21.8 ? { x, z: MZ } : t < 19.2 + i * .15 ? { x, z: zTrench } : W.walk(t, [[19.2 + i * .15, [x, zTrench]], [21.8, [x, MZ]]]);
const SOCCER = t => t > 27.7 && t < 29.6;

// ---- 2D pictures ----
const appeal = (g, w, h, u) => {   // the Pope's appeal (no portrait: the papal keys)
  g.fillStyle = '#2a2018'; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .35);
  g.save(); g.translate(w / 2, h * .48 + (1 - k) * h * .3); g.rotate(-.04 * (1 - k)); g.fillStyle = '#efe2c4'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.fillRect(-w * .4, -h * .32, w * .8, h * .64); g.strokeRect(-w * .4, -h * .32, w * .8, h * .64);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17110f'; g.font = `${h * .028}px "Archivo Black"`; g.fillText('ROME · 7 DECEMBER 1914', 0, -h * .25);
  g.font = `${h * .05}px "Archivo Black"`; g.fillText('AN APPEAL', 0, -h * .16); g.fillText('FOR A', 0, -h * .1); g.fillStyle = '#b5232f'; g.fillText('CHRISTMAS', 0, -h * .03); g.fillText('TRUCE', 0, h * .035);
  g.strokeStyle = 'rgba(23,17,15,.35)'; g.lineWidth = 5; for (let y = h * .1; y < h * .24; y += h * .028) { g.beginPath(); g.moveTo(-w * .3, y); g.lineTo(w * .3 * Math.min(1, u * 1.5 - (y / h - .1) * 4), y); g.stroke(); }
  g.fillStyle = '#e2b64a'; g.strokeStyle = '#17110f'; g.lineWidth = 6; g.beginPath(); g.arc(w * .27, h * .25, w * .07, 0, Math.PI * 2); g.fill(); g.stroke();   // a wax seal with crossed keys
  g.strokeStyle = '#7a5a10'; g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * .27 - s * w * .045, h * .25 - w * .045); g.lineTo(w * .27 + s * w * .045, h * .25 + w * .045); g.stroke(); }
  g.restore();
};
const order = (g, w, h, u) => {    // the order from headquarters
  g.fillStyle = '#3a3a30'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .46); g.rotate(.03);
  g.fillStyle = '#f4efe0'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.fillRect(-w * .4, -h * .3, w * .8, h * .6); g.strokeRect(-w * .4, -h * .3, w * .8, h * .6);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17110f'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('HEADQUARTERS · ORDER', 0, -h * .23);
  g.font = `${h * .042}px "Archivo Black"`; ['NO FRATERNISING', 'WITH THE ENEMY.', 'IT MUST NEVER', 'HAPPEN AGAIN.'].forEach((s, i) => { const kk = Math.min(1, Math.max(0, (u - i * .22) / .2)); g.globalAlpha = kk; g.fillText(s, 0, -h * .11 + i * h * .07); }); g.globalAlpha = 1;
  g.restore();
};

// ---- the places ----
const people = (W) => [
  ...XS.map((x0, i) => ({ who: BRIT(i), pos: [x0 - .55, 0, BZ], h: 2.3, act: t => {
    const x = x0 - .55, p = place(W, t, x, BZ, i), meet = t < 4 || t > 21.8;
    if (SOCCER(t)) return { x: x + Math.sin(t * 3 + i) * .9, z: -4.5 + Math.cos(t * 2.4 + i) * .6, walk: 1.2, expr: 'happy', pose: 'run', arm: 'run', react: [[28.3 + i * .2, 'jump']] };
    if (meet && i === 1) return { ...p, expr: t > 1.7 && t < 2.5 ? 'angry' : 'happy', arm: 'present', react: [[2.5, 'hop']] };
    if (meet && t > 24.9 && t < 26.4 && i === 2) return { ...p, expr: 'grin', hold: 'bottle', arm: 'hold' };
    if (meet && t > 25.7 && t < 26.4 && i === 3) return { ...p, expr: 'happy', hold: 'book', arm: 'present' };
    if (meet && t > 26.4 && t < 27.7) return { ...p, expr: 'sad', pose: i > 1 ? 'bow' : undefined, arm: 'bow' };
    if (meet) return { ...p, expr: t > 34.7 ? 'smile' : 'happy', arm: i === 1 ? 'present' : 'hang' };
    if (t > 14.4 && i === 1) return { ...p, expr: t < 16.4 ? 'surprised' : 'starstruck', arm: 'chin', pop: t > 16.3 && t < 17.2 ? '?' : null };
    return { ...p, expr: i % 2 ? 'worried' : 'tired', tremble: .5, arm: 'droop' }; } })),
  ...XS.map((x0, i) => ({ who: GERM(i), pos: [x0 + .55, 0, GZ], h: 2.3, act: t => {
    const x = x0 + .55, p = place(W, t, x, GZ, i), meet = t < 4 || t > 21.8;
    if (SOCCER(t)) return { x: x + Math.cos(t * 2.8 + i) * .9, z: -4.6 + Math.sin(t * 2.1 + i) * .6, walk: 1.2, expr: 'grin', pose: 'run', arm: 'run', react: [[28.5 + i * .2, 'hop']] };
    if (meet && i === 1) return { ...p, expr: t > 1.7 && t < 2.5 ? 'angry' : 'happy', arm: 'present', react: [[2.5, 'hop']] };
    if (meet && t > 24.9 && t < 26.4 && i === 2) return { ...p, expr: 'happy', hold: 'cup', arm: 'hold' };
    if (meet && t > 25.7 && t < 26.4 && i === 3) return { ...p, expr: 'starstruck', hold: 'coins', arm: 'present' };
    if (meet && t > 26.4 && t < 27.7) return { ...p, expr: 'sad', pose: i > 1 ? 'bow' : undefined, arm: 'bow' };
    if (meet) return { ...p, expr: t > 34.7 ? 'smile' : 'happy', arm: i === 1 ? 'present' : 'hang' };
    if (t > 17.4 && t < 19.3) return { ...p, expr: 'smile', talk: .4 + .4 * Math.abs(Math.sin(t * 6 + i)), arm: i === 1 ? 'up' : 'hang', bubble: i === 1 && t < 18.9 ? { text: 'STILLE NACHT…', kind: 'say' } : null };
    return { ...p, expr: 'tired', tremble: .5, arm: 'droop' }; } })),
];
const FRONT_PROPS = [
  ['sandbags', [-7, 0, 3], { n: 24, rows: 2 }], ['sandbags', [-7, 0, -11.8], { n: 24, rows: 2 }],
  ['wire', [-12, 0, -8], { n: 5 }], ['wire', [3.2, 0, -8.4], { n: 5 }], ['wire', [-11, 0, -1.2], { n: 4 }], ['wire', [5, 0, -.8], { n: 4 }],
  ['xmastree', [0, 0, -6.6]], ['xmastree', [-3.2, .5, -12.3]], ['xmastree', [3.4, .5, -12.3]],
  ['candle', [-.4, .5, -12], {}], ['candle', [1.6, .5, -12], {}], ['candle', [-1.8, .5, 3.2], {}],
  ['cross', [6.6, 0, -5.6]], ['cross', [7.4, 0, -6.1]], ['cross', [8.2, 0, -5.6]],
  ['ball', [0, 0, -3.4], { bounce: 5 }], ['crate', [-4.4, 0, 4.2]], ['barrel', [4.2, 0, 4.3]], ['stones', [-1.5, 0, -7]], ['stones', [2.8, 0, -1.6]],
];
export const sets = {
  front: (W, S) => W.outdoor({ sky: 'night', ground: 'snow', mountains: false, town: null, weather: ['snow', 'mist'], lit: 0, smoke: [[-9, 1, 6], [8, 1, -16]],
    props: FRONT_PROPS, people: people(W), amb: 'wind' }),
  hq: (W, S) => LIB.office1930(W, { window: 'snownight', props: [['candle', [1.8, 1.06, -2.6]]],
    people: [{ who: GENERAL('#4a5a3a', 'cap'), pos: [0, 0, -1.2], h: 2.5, act: t => t < 20 ? { expr: t < 14 ? 'smug' : 'determined', arm: t < 14 ? 'hips' : 'point', bubble: t > 13.9 && t < 14.5 ? { text: 'NO.', kind: 'shout' } : null, react: [[13.95, 'shake']] }
      : { expr: 'furious', arm: 'point', bubble: t > 30.1 && t < 31 ? { text: 'NEVER AGAIN!', kind: 'shout' } : null, react: [[29.7, 'shake'], [30.45, 'hop']] } }] }),
  hq2: (W, S) => LIB.office1930(W, { wall: '#8a9088', window: 'snownight',
    people: [{ who: GENERAL('#5a6058', 'pickel'), pos: [0, 0, -1.2], h: 2.5, act: t => ({ expr: 'furious', arm: 'point', react: [[29.8, 'doubletake'], [30.5, 'shake']] }) }] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 34 ? 'sad' : 'smile', react: [[33.0, 'shake']] }) }] }),
};

const H = 1.5, PAIR = [-1.4, H - .05, -4.5];
export const shots = S => [
  // 0.00 In the middle of World War I, enemies stopped fighting for Christmas.
  { set: 'front', at: 0, ...S.cam.crash({ target: PAIR, dir: [0, .1, 1], d0: 7, d1: 3.6, fov: 40 }), cover: false, dof: 1 },
  { at: 1.75, split: [{ set: 'front', A: [[-2.6, 1.6, -2.2], [-1.95, H, -4.5], 34], B: [[-2.4, 1.6, -2.5], [-1.95, H, -4.5], 32] }, { set: 'front', A: [[-.2, 1.6, -2.2], [-.85, H, -4.5], 34], B: [[-.4, 1.6, -2.5], [-.85, H, -4.5], 32] }] },
  { set: 'front', at: 2.6, ...S.cam.pull({ target: [-1.4, 1.4, -4.5], yaw: 25, d: 4.2 }), cover: false },
  // 3.92 December 1914.
  { set: 'front', at: 3.92, tr: ['scroll', .95, '1914', 'DECEMBER'], ...S.cam.drone({ points: [[0, 3, 8], [0, 6, 4], [0, 8, -1]], look: [0, 0, -9] }), cover: false },
  // 4.98 The Western Front.
  { at: 4.98, graphic: S.G.map({ points: [[2.88, 50.85, 'Ypres'], [2.88, 50.69, 'Armentières'], [2.35, 48.86, 'Paris'], [4.35, 50.85, 'Brussels']], region: [-2, 9, 46.5, 53], title: 'THE WESTERN FRONT, 1914' }) },
  // 6.46 British and German soldiers face each other from muddy, freezing trenches.
  { set: 'front', at: 6.46, tr: ['zoom', .35], A: [[-3.5, 2.6, 8.2], [-.5, 1.5, 3.6], 50], B: [[-2, 5.2, 7.4], [0, .8, -7], 52], speed: 1, tilt: .55, dof: .3, cover: false },   // a crane up over the British trench to no man's land
  { set: 'front', at: 8.62, ...S.cam.low({ target: [.85, H, BZ], yaw: -15, d: 2.6 }), shake: [8.7, .4, .03] },
  // 10.38 Earlier that month, the Pope asked for a Christmas truce.
  { at: 10.38, graphic: appeal },
  // 13.31 Leaders said no.
  { set: 'hq', at: 13.31, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.2], d0: 5.5, d1: 2.6 }) },
  // 14.43 But on Christmas Eve, the British hear something from the German side.
  { set: 'front', at: 14.43, tr: ['flash', .3], ...S.cam.push({ target: [-1.95, H, BZ], dir: [.2, .05, 1], d0: 4.4, d1: 2.6 }) },
  { set: 'front', at: 16.0, ...S.cam.macro({ target: [-1.95, H, BZ], yaw: 20, d: 3 }) },
  // 17.53 Singing. Silent night.
  { set: 'front', at: 17.53, tr: ['whip', .28], A: [[1.2, 1.4, -8.8], [0, 1.6, GZ], 44, .03], B: [[-.6, 1.5, -9.6], [0, 1.6, GZ], 40, 0], dof: 1 },
  { set: 'front', at: 18.48, A: [[1.6, .95, -10.4], [1.6, .75, -12], 40], B: [[1.5, .95, -10.9], [1.6, .75, -12], 36], rack: [[0, [1.6, .75, -12]], [.45, [.85, H, GZ]]], cover: false },   // the candle on the German parapet
  // 19.15 Soon soldiers climb out and meet in no man's land,
  { set: 'front', at: 19.15, tr: ['zoom', .3], ...S.cam.high({ target: [-1, .8, -1], yaw: 40, d: 9 }), tilt: .5, cover: false },
  { set: 'front', at: 20.76, ...S.cam.side({ target: [0, H, -4.5], yaw: 0, d: 6 }) },
  // 22.10 the deadly ground between the trenches.
  { set: 'front', at: 22.1, A: [[9, .45, -1.5], [0, 1, -4.5], 62, .05], B: [[4.5, .6, -2.4], [0, 1.1, -4.5], 56, 0], speed: 1, cover: false, kind: 'fpv' },   // low across the mud
  // 24.03 They shake hands, share food, swap gifts, bury their dead together.
  { set: 'front', at: 24.03, ...S.cam.crash({ target: PAIR, dir: [.3, .1, 1], d0: 5.5, d1: 3 }), cover: false },
  { set: 'front', at: 24.95, A: [[2.6, 1.5, -1.9], [1.4, H - .1, -4.5], 40], B: [[2.2, 1.5, -2.3], [1.4, H - .1, -4.5], 38], cover: false },
  { set: 'front', at: 25.71, ...S.cam.dutch({ target: [4.2, H - .1, -4.5], yaw: -10, d: 3.2 }), cover: false },
  { set: 'front', at: 26.45, tr: ['dissolve', .35], A: [[10, 3.2, -1.2], [6.2, 1, -5.4], 46], B: [[9.4, 2.7, -1.8], [6.2, 1, -5.4], 44], speed: 1, cover: false },
  // 27.76 In some places, they even play soccer.
  { set: 'front', at: 27.76, tr: ['whip', .28], ...S.cam.spin({ target: [0, 1.1, -4.5], yaw: 0, d: 5.5 }), cover: false },
  { set: 'front', at: 28.9, A: [[2.6, .35, -1.6], [0, .9, -4.2], 60, -.08], B: [[1.6, .4, -1.9], [0, 1, -4.2], 56, 0], fast: .14, cover: false },
  // 29.58 The generals are furious.
  { at: 29.58, tr: ['whipdown', .28], split: [{ set: 'hq', A: [[0, 1.6, 2.6], [0, H, -1.2], 38], B: [[0, 1.55, 1.9], [0, H, -1.2], 36] }, { set: 'hq2', A: [[.6, 1.5, 2.4], [0, H, -1.2], 38], B: [[.3, 1.5, 1.8], [0, H, -1.2], 36] }] },
  // 31.10 They order it never to happen again.
  { at: 31.1, graphic: order },
  // 32.73 It never happens on that scale again.
  { set: 'studio', at: 32.73, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'front', at: 33.5, ...S.cam.pull({ target: [0, 1.2, -8], yaw: 180, d: 5 }), handheld: .4, cover: false },
  // 34.78 One silent night when enemies chose peace.
  { set: 'front', at: 34.78, tr: ['dissolve', .4], ...S.cam.drone({ points: [[.6, 1.6, -1], [1, 4, 1], [1.5, 9, 4]], look: [[-.2, 1.4, -4.5], [0, 1.6, -5], [0, 6, -20]] }), cover: false },
  { set: 'front', at: 36.25, ...S.cam.orbit({ target: PAIR, r: 5, h: .2, from: -25, to: -8, fov: 38 }), cover: false },
  // 37.89 Every legend has a beginning.  → back to the handshake of the first shot
  { set: 'front', at: 37.89, tr: ['dissolve', .3], A: [[-1.4, H - .05 + 4.0 * .0995, -4.5 + 4.0 * .995], PAIR, 40], B: [[-1.4, H - .05 + 6.6 * .0995, -4.5 + 6.6 * .995], PAIR, 40], speed: 1, cover: false },   // pulls back to where the first shot starts
];

export const tags = [['British', 'trenches.', 'THE WESTERN FRONT', 'December 1914']];
export const sfx = S => [
  ['enemies', 'hit', .7], ['stopped', 'pop', .6], ['Christmas.', 'bells', .7], ['December', 'whoosh', .5], ['Western', 'pop', .6], ['muddy,', 'splat', .6], ['freezing', 'whoosh', .4],
  ['Pope', 'paper', .7], ['no.', 'stamp', .9], ['something', 'gasp', .5], ['Singing.', 'chime', .6], ['Silent', 'bells', .5], ['climb', 'steps:snow', .8, 2.2], ['deadly', 'subdrop', .6],
  ['shake', 'clink', .6], ['share', 'pour', .6], ['swap', 'sparkle', .6], ['soccer.', 'cheer', .8, 1.6], [28.4, 'boing', .5], [28.95, 'boing', .5], ['furious.', 'thud', .9], ['order', 'typewriter', .7, .9],
  ['scale', 'subdrop', .6], ['peace.', 'swell', .7], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'warm'], [6.4, 'tense'], [17.5, 'calm'], [24, 'warm'], [27.7, 'bright'], [29.5, 'tense'], [34.7, 'calm']], hits: [29.81] };
