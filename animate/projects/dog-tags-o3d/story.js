// "Where Dog Tags Came From" — 2.5D STICKMAN CARTOON (origin3d) remake of ../dog-tags-vox, on its voice-over (pauses
// trimmed, 1.08×). A Union soldier pinning a paper note with his name to his coat; the Civil War camp at dusk; notes
// before battle; a camp merchant selling metal badges; 1862, a New Yorker's offer of ID discs and the War Department's
// no; 1906, the aluminum disc the size of a half dollar; 1916, the second tag (one stays, one goes to the records);
// a tradition worn by soldiers of three eras — and back to the paper note of the first shot.
//
// Facts used on screen (checked, as in dog-tags-vox): in the American Civil War many soldiers pinned paper slips with
// their names to their coats before battle, and some bought metal ID badges from sutlers (camp merchants); in 1862
// John Kennedy of New York proposed ID discs for every soldier and the War Department turned it down; on 20 December
// 1906 General Orders No. 204 ordered an aluminum disc the size of a half dollar, stamped with the soldier's details;
// in July 1916 a second disc was added — one stays with the body, one goes to the records (U.S. Army Quartermaster
// Museum; Arlington National Cemetery).
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: 'Where Dog Tags Came From', slug: 'dog-tags-o3d', voice: 'voice.mp3', duration: 41.2,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  hook: 'BEFORE DOG TAGS…', hookB: 'PAPER NOTES ON THEIR COATS', question: 'Would you have trusted a paper note with your name?', thumbText: 'BEFORE DOG TAGS', thumbAt: 1.2,
  light: [[32.96, 'sunburst', 1.4]],
  hot: /own|paper|names|home|money|no\.|finally|aluminum|second|records|tradition/i,
  freeze: [[17.2, 'JOHN KENNEDY', 'New York, 1862', 1.0]],
  fx: [[2.36, 'punch', .3], [7.45, 'punch', .25], ['money.', 'fly:coin', .7], ['no.', 'stamp:REJECTED', .42], ['details.', 'sparkle', .8], [27.86, 'punch', .25], [28.4, 'punch', .25], ['tradition', 'sparkle', 1.2]],
  sources: [['1860s,', 'U.S. Army Quartermaster Museum'], ['1906,', 'General Orders No. 204 · Arlington National Cemetery']],
  palette: ['#1d2438', '#2a3a6a', '#c8a26a', '#f4ead0', '#9aa0a8', '#8e2a30'], paletteStrength: .2,
};

// ---- the cast ----
const SK = ['#f6dcc4', '#e2b48a', '#b07a50', '#f8efe4', '#7a5238'];
const UNION = (i) => ({ jacket: '#2a3a6a', inner: '#2a3a6a', leg: '#6a7a9a', belt: '#1d1816', hat: 'cap', hatColor: '#2a3a6a', skin: SK[i % 5], mustache: i % 3 === 1, face: ['', 'long', 'wide', 'small', ''][i % 5] });
const MERCHANT = { jacket: '#7a5a3a', inner: '#f4f0e6', hat: 'bowler', hatColor: '#3a2a20', mustache: true, face: 'wide' };
const INVENTOR = { jacket: '#2a2a2a', inner: '#f4f0e6', tie: '#8e2a30', hat: 'tophat', hatColor: '#1d1816', mustache: true, face: 'long' };
const OFFICIAL = { jacket: '#2a3a6a', inner: '#f4f0e6', tie: '#1d1816', mustache: true, age: true, glasses: true, face: 'wide' };
const CLERK = { jacket: '#5a5a4a', inner: '#f4f0e6', tie: '#3a3a3a', glasses: true, hair: '#3a2a20' };
const DOUGHBOY = { jacket: '#7a6a40', inner: '#7a6a40', leg: '#6a5a38', belt: '#4a3a22', hat: 'brodie', hatColor: '#5a5a3a', skin: '#e2b48a' };
const MODERN = { jacket: '#7a7458', inner: '#6a6448', leg: '#7a7458', belt: '#3a3a2a', hat: 'm1', hatColor: '#6a6a4a', skin: '#7a5238' };

// ---- 2D pictures ----
const note = (g, w, h, u) => {      // the paper note pinned to a coat
  g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 18) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x, 0, 8, h); }
  g.save(); g.translate(w / 2, h * .42); g.rotate(-.05); g.fillStyle = '#efe2c4'; g.strokeStyle = '#17110f'; g.lineWidth = 8; g.fillRect(-w * .36, -h * .14, w * .72, h * .28); g.strokeRect(-w * .36, -h * .14, w * .72, h * .28);
  g.fillStyle = '#17110f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic ${h * .036}px Georgia, serif`;
  ['My name is ___________', 'Company ___  ·  Regiment ___', 'Please tell my family'].forEach((s, i) => { const k = Math.min(1, Math.max(0, (u - i * .3) * 2.5)); g.globalAlpha = k; g.fillText(s, 0, -h * .07 + i * h * .065); }); g.globalAlpha = 1;
  g.fillStyle = '#c0c4c8'; g.strokeStyle = '#17110f'; g.lineWidth = 5; g.beginPath(); g.arc(-w * .3, -h * .12, w * .025, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillRect(-w * .3, -h * .13, w * .2, h * .008);   // the pin
  g.restore();
};
const disc = (g, w, h, u) => {      // 1906: the aluminum disc, the size of a half dollar, then stamped
  g.fillStyle = '#1d2438'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const r = w * .2, k = Math.min(1, u / .4);
  const coin = (x, y, col, txt) => { g.fillStyle = col; g.strokeStyle = '#17110f'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#f4ead0'; g.font = `${h * .022}px "Archivo Black"`; g.fillText(txt, x, y + r + h * .035); };
  coin(w * .27, h * .32, '#b8bcc4', 'HALF DOLLAR'); g.fillStyle = '#5a5e66'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('50¢', w * .27, h * .32);
  coin(w * .73 + (1 - k) * w * .5, h * .32, '#dfe3e8', 'ALUMINUM ID DISC'); g.fillStyle = '#e2b64a'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('=', w / 2, h * .32);
  if (u > 1.2) { const t = ['NAME', 'RANK', 'COMPANY', 'REGIMENT']; g.font = `${h * .028}px "Archivo Black"`; g.fillStyle = '#3a3e46';
    t.forEach((s, i) => { const kk = Math.min(1, Math.max(0, (u - 1.2 - i * .5) / .1)); if (kk) g.fillText(s, w * .73, h * .27 + i * h * .033); }); }
  g.fillStyle = '#f4ead0'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('U.S. ARMY · 1906', w / 2, h * .64);
  g.fillStyle = 'rgba(244,234,208,.7)'; g.font = `${h * .022}px "Archivo Black"`; g.fillText('General Orders No. 204', w / 2, h * .68);
};
const twoTags = (g, w, h, u) => {   // 1916: the second tag
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const r = w * .13;
  g.strokeStyle = '#6a6a6a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .2, h * .12); g.quadraticCurveTo(w / 2, h * .45, w * .8, h * .12); g.stroke();
  const tag = (x, y, n) => { g.fillStyle = '#dfe3e8'; g.strokeStyle = '#17110f'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#3a3e46'; g.font = `${h * .05}px "Archivo Black"`; g.fillText(n, x, y); };
  tag(w * .38, h * .4, '1'); const k = Math.min(1, Math.max(0, (u - .4) / .3)); if (k) tag(w * .62, h * .4 + (1 - k) * h * .4, '2');
  g.fillStyle = '#17110f'; g.font = `${h * .07}px "Archivo Black"`; g.fillText('1916', w / 2, h * .62); g.fillStyle = '#8e2a30'; g.font = `${h * .032}px "Archivo Black"`; g.fillText('A SECOND TAG', w / 2, h * .67);
};

// ---- the places ----
const CAMP_PROPS = [['tent', [-4, 0, -5], { color: 0xe8e0c8 }], ['tent', [-1, 0, -8], { color: 0xe8e0c8 }], ['tent', [3, 0, -7], { color: 0xe8e0c8 }], ['tent', [-7, 0, -9], { color: 0xe8e0c8 }],
  ['counter', [5.2, 0, -2.8], { w: 2.2 }], ['crate', [6.6, 0, -3.4]], ['barrel', [3.9, 0, -3.3]], ['sign', [5.2, 0, -4.4], { text: 'SUTLER', bg: '#7a5a3a' }], ['fence', [-8, 0, -2.5], { n: 10, color: 0x8a6a48 }], ['stones', [1.5, 0, 1]]];
export const sets = {
  camp: (W, S) => W.outdoor({ sky: 'dusk', ground: 'grass', groundOpts: { color: '#6a8a4a' }, mountains: true, town: null, smoke: [[-1, 1, -8], [-7, 1, -9]], birds: true, props: CAMP_PROPS,
    people: [
      { who: UNION(0), pos: [0, 0, -1], h: 2.3, act: t => t > 9.7 && t < 12 ? { ...W.walk(t, [[9.7, [0, -1]], [12, [-.6, -4.5]]]), expr: 'determined' } : { expr: t < 2.4 || t > 38.9 ? 'worried' : 'determined', hold: 'paper', arm: 'hold', react: [[.3, 'nod']] } },
      { who: UNION(1), pos: [-1.4, 0, -1.6], h: 2.3, act: t => t > 9.7 && t < 12 ? { ...W.walk(t, [[9.8, [-1.4, -1.6]], [12, [-2.2, -5.4]]]), expr: 'worried' } : { expr: 'worried', hold: 'pen', arm: 'hold' } },
      { who: UNION(2), pos: [1.5, 0, -1.8], h: 2.3, act: t => t > 9.7 && t < 12 ? { ...W.walk(t, [[9.9, [1.5, -1.8]], [12, [1.1, -5.6]]]), expr: 'sad' } : { expr: 'sad', hold: 'paper', arm: 'hold' } },
      { who: MERCHANT, pos: [5.2, 0, -3.4], h: 2.4, talk: true, act: t => ({ expr: 'grin', hold: 'coins', arm: t > 14.4 ? 'up' : 'present', react: [[14.5, 'hop']] }) },
      { who: UNION(3), pos: [4.6, 0, -1.6], h: 2.3, act: t => ({ expr: t < 14.4 ? 'think' : 'grin', hold: 'coins', arm: 'present' }) },
    ] }),
  office: (W, S) => LIB.office1930(W, { wall: '#9a8a6a', window: 'day', props: [['chandelier', [0, 4.2, -1]]],
    people: [
      { who: INVENTOR, pos: [-.6, 0, -1.2], h: 2.4, talk: true, act: t => ({ expr: t < 20.3 ? 'grin' : 'shock', hold: 'coins', arm: t < 20.3 ? 'present' : 'hang', bubble: t > 18 && t < 19.6 ? { text: 'A DISC FOR EVERY SOLDIER!', kind: 'say' } : null, react: [[20.9, 'doubletake']] }) },
      { who: OFFICIAL, pos: [.9, 0, -1.7], h: 2.5, act: t => ({ expr: t < 20.3 ? 'suspicious' : 'angry', arm: t < 20.3 ? 'hips' : 'point', bubble: t > 20.9 && t < 21.7 ? { text: 'NO.', kind: 'shout' } : null, react: [[20.9, 'shake']] }) },
    ] }),
  records: (W, S) => LIB.office1930(W, { wall: '#7a8a7a', window: 'day', props: [['cabinet', [1.4, 0, -3.2]], ['cabinet', [2.6, 0, -3.2]], ['papers', [-.6, 1.06, -2.2]]],
    people: [{ who: CLERK, pos: [.6, 0, -1.6], h: 2.4, act: t => ({ expr: t < 29.6 ? 'determined' : 'smile', hold: 'TAG', arm: 'present', react: [[27.86, 'hop'], [28.4, 'hop'], [28.95, 'hop'], [33.7, 'nod']] }) }] }),
  trench16: (W, S) => W.outdoor({ sky: 'day', ground: 'dirt', mountains: false, town: null, weather: 'mist', props: [['sandbags', [-4, 0, -2], { n: 14, rows: 2 }], ['wire', [-6, 0, -6], { n: 6 }]],
    people: [{ who: DOUGHBOY, pos: [0, 0, -1], h: 2.3, act: t => ({ expr: 'proud', hold: 'TAG', arm: 'present', react: [[32.3, 'nod']] }) }] }),
  eras: (W, S) => W.outdoor({ sky: 'golden', ground: 'grass', mountains: true, town: null, props: [['fence', [-6, 0, -4], { n: 30, color: 0xf4f0e6 }]],
    people: [
      { who: UNION(4), pos: [-.95, 0, -1.2], h: 2.3, act: t => ({ expr: 'proud', arm: 'hang', react: [[36.5, 'nod']] }) },
      { who: DOUGHBOY, pos: [0, 0, -1.4], h: 2.3, act: t => ({ expr: 'proud', arm: 'hang', react: [[36.8, 'nod']] }) },
      { who: MODERN, pos: [.95, 0, -1.2], h: 2.3, act: t => ({ expr: 'proud', hold: 'TAG', arm: 'present', react: [[37.1, 'nod']] }) },
    ] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 36 ? 'smile' : 'proud' }) }] }),
};

const H = 1.5, PIN = [0, H - .2, -1];
export const shots = S => [
  // 0.00 Before dog tags, soldiers had to make their own.
  { set: 'camp', at: 0, ...S.cam.crash({ target: PIN, dir: [.15, .1, 1], d0: 6.5, d1: 2.8, fov: 40 }), cover: false },
  { set: 'camp', at: 1.43, ...S.cam.macro({ target: [.5, 1.15, -1], yaw: -12, d: 3.4 }), cover: false },
  { set: 'camp', at: 2.3, ...S.cam.wide({ target: [0, 1.2, -1.5], yaw: 25, d: 3 }), cover: false },
  // 2.82 1860s, the American Civil War.
  { set: 'camp', at: 2.82, tr: ['scroll', .95, '1860s', 'THE CIVIL WAR'], ...S.cam.drone({ points: [[-8, 3, 7], [-4, 5, 4], [0, 7.5, 2]], look: [[-2, 1, -4], [0, 1, -5], [0, .5, -7]] }), tilt: .5, cover: false },
  // 5.27 Before big battles, many soldiers pin paper notes with their names to their coats,
  { set: 'camp', at: 5.27, ...S.cam.low({ target: [0, H, -1.4], yaw: -10, d: 4.5 }) },
  { set: 'camp', at: 7.37, tr: ['match', .3], ...S.cam.push({ target: [1.5, H - .1, -1.8], dir: [.4, .05, 1], d0: 3.6, d1: 2.4 }) },
  { at: 8.43, graphic: note },
  // 9.72 so they can be identified if they don't come home.
  { set: 'camp', at: 9.72, tr: ['dissolve', .35], A: [[0, 1.2, 3.4], [-.4, 1.4, -4], 46], B: [[0, 1.5, 2.6], [-.4, 1.6, -5], 44], speed: 1, cover: false },
  // 12.04 Some buy metal ID badges from camp merchants with their own money.
  { set: 'camp', at: 12.04, tr: ['whip', .28], ...S.cam.orbit({ target: [5, H, -2.5], r: 4.5, from: -20, to: 15, fov: 44 }), cover: false },
  { set: 'camp', at: 14.45, ...S.cam.crash({ target: [5.2, H + .05, -3.4], dir: [.45, .1, 1], d0: 4.4, d1: 2.6 }), cover: false },
  // 15.75 In 1862, a New Yorker offers to make ID discs for every soldier.
  { set: 'office', at: 15.75, tr: ['scroll', .95, '1862', 'NEW YORK'], ...S.cam.push({ target: [-.6, H, -1.2], d0: 5.2, d1: 3.4 }) },
  { set: 'office', at: 18.0, ...S.cam.side({ target: [.1, H, -1.4], yaw: 0, d: 4.5 }), dof: .4 },
  // 20.22 The War Department says no.
  { set: 'office', at: 20.22, ...S.cam.crash({ target: [.9, H + .05, -1.7], dir: [.2, .05, 1], d0: 4.5, d1: 2.1 }), cover: false },
  // 21.87 Finally, in 1906,
  { set: 'office', at: 21.87, tr: ['scroll', .95, '1906', 'FINALLY'], ...S.cam.dutch({ target: [-.6, H, -1.2], yaw: -10, d: 3.6 }), cover: false },
  // 23.35 the U.S. Army orders an aluminum disc about the size of a half dollar stamped with each soldier's details.
  { at: 23.35, graphic: disc },
  { set: 'records', at: 27.1, tr: ['zoom', .3], ...S.cam.crash({ target: [.6, H - .1, -1.6], dir: [-.3, .1, 1], d0: 4.4, d1: 2.4 }) },   // stamping the details
  // 29.57 In 1916, they add a second tag.
  { at: 29.57, tr: ['flash', .3], graphic: twoTags },
  // 32.15 One stays with the soldier, one goes to the records.
  { at: 32.15, tr: ['whipdown', .28], split: [{ set: 'trench16', A: [[.4, 1.6, 2.2], [0, H, -1], 38], B: [[.2, 1.6, 1.6], [0, H, -1], 36] }, { set: 'records', A: [[-.2, 1.6, 1.8], [.6, H, -1.6], 38], B: [[.1, 1.6, 1.3], [.6, H, -1.6], 36] }] },
  // 34.78 A homemade paper note became a tradition every soldier wears.
  { set: 'studio', at: 34.78, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'eras', at: 36.2, tr: ['zoom', .3], ...S.cam.orbit({ target: [0, H - .2, -1.3], r: 7, from: -22, to: 12, fov: 46 }), cover: false },
  // 38.93 Every legend has a beginning.  → back to the paper note of the first shot
  { set: 'camp', at: 38.93, tr: ['dissolve', .3], A: [[.15 * 4.6 / 1.017, H - .2 + .1 * 4.6 / 1.017, -1 + 4.6 / 1.017], PIN, 40], B: [[.15 * 6.5 / 1.017, H - .2 + .1 * 6.5 / 1.017, -1 + 6.5 / 1.017], PIN, 40], speed: 1, cover: false },
];

export const tags = [['1860s,', 'War.', 'THE CIVIL WAR', '1861–1865']];
export const sfx = S => [
  ['dog', 'clink', .7], ['own.', 'pop', .6], ['battles,', 'impact', .4, null, -.6], ['pin', 'pencil', .6], ['names', 'paper', .6], ["don't", 'subdrop', .5],
  ['buy', 'register', .7], ['money.', 'coins', .8], ['1862,', 'typewriter', .5, .7], ['discs', 'clink', .7], ['no.', 'stamp', .9], ['Finally,', 'swell', .5], ['aluminum', 'clink', .8],
  ['stamped', 'stamp', .6], [27.9, 'stamp', .5], [28.4, 'stamp', .5], ['second', 'clink', .8], ['stays', 'pop', .5], ['records.', 'paper', .6], ['tradition', 'chime', .6], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [2.8, 'warm'], [9.7, 'calm'], [12, 'bright'], [20.2, 'tense'], [21.9, 'bright'], [34.7, 'big']], hits: [21.43] };
