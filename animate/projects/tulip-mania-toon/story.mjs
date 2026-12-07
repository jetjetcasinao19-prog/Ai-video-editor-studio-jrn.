// "Named After a Turban" — 2.5D STICKMAN CARTOON remake of ../tulip-mania (the third short),
// on the same voice-over and word timings. The host stands in front of an Iznik tulip-tile
// wall, a sultan wears the flower on his turban, an ambassador smuggles bulbs to Vienna, the
// Dutch go wild, one bulb costs a canal house, the buyers vanish, and the last shot is the
// first shot again: "…most famous bubble." → "This flower was named after a turban."
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in tulip-mania): tulips were the Ottoman court's flower;
// Ogier de Busbecq, the Habsburg ambassador, sent bulbs and seeds from Istanbul to Vienna in
// the 1550s; "tulip" comes from Turkish tülbend (turban); Carolus Clusius planted them in
// Leiden's botanical garden in 1593; by early 1637 a Semper Augustus bulb was priced at
// 10,000 guilders, about the price of a grand Amsterdam canal house; the market collapsed in
// February 1637 (Busbecq, Turkish Letters; Hortus botanicus Leiden; Wikipedia, "Tulip mania").
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../tulip-mania/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'Named After a Turban',
  slug: 'tulip-mania-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 39.4,
  voice: '../tulip-mania/voice.mp3',
  seed: 41,
  hook: { text: 'Named after a *TURBAN*', label: 'TULIPS', y: 0.14 },
  brandKit: '',
  punch: ['turban.', 'wild.', 'guilders.', 'vanished.', 'crashed', 'bubble.'],
};

// ---- the cast ----
const SULTAN = { outfit: 'robe', coat: '#2a6a4a', pattern: 'dots', patternColor: '#e8c34a', hat: 'turban', hatColor: '#f4efe4', crest: '#d8382a', beard: 'short', hairColor: '#1b1612', mustache: 'thick', emotion: 'smug' };
const VIZIER = (i = 0) => ({ outfit: 'robe', coat: ['#8e2414', '#20408f'][i % 2], hat: i % 2 ? 'fez' : 'turban', hatColor: i % 2 ? '#c4371f' : '#e8dcc0', beard: i % 2 ? 'short' : 'long', hairColor: '#3a2a1a' });
const BUSBECQ = { outfit: 'coat', coat: '#5a2a6a', shirt: '#f4efe4', hat: 'beret', hatColor: '#1b1612', beard: 'short', hairColor: '#5a3a22', mustache: 'thin' };
const CLUSIUS = { outfit: 'robe', coat: '#2a4a2a', hat: 'scholar', hatColor: '#1b1612', beard: 'long', hairColor: '#9a9a9a' };
const DUTCH = (i = 0) => ({ outfit: 'coat', coat: ['#26221e', '#3a2a1a', '#2a2a3a', '#4a2a1a'][i % 4], shirt: '#f4f4f0', hat: ['tophat', 'fedora', 'tophat', 'beret'][i % 4], hatColor: '#1b1612', mustache: ['thin', null, 'thick', null][i % 4], beard: i % 3 === 0 ? 'short' : null, hairColor: ['#8a5a2a', '#c9a24a', '#5a3a22', '#2a1c14'][i % 4] });
const AUCTIONEER = { outfit: 'coat', coat: '#5a1f1f', shirt: '#f4f4f0', hat: 'tophat', hatColor: '#1b1612', mustache: 'handlebar', hairColor: '#3a2a1a', glasses: 'square' };
const RED = '#d8382a', STRIPE = '#f4efe4';

// ---- textures ----
function tulipShape(c, x, y, s, col, o = {}) { // a 2D tulip: stem, two leaves, a three-pointed cup
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = o.stem || '#2a8a5a'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, s * 0.95); c.quadraticCurveTo(s * 0.06, s * 0.5, 0, s * 0.1); c.stroke();
  c.fillStyle = o.leaf || '#2f7a6a'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, s * 0.9); c.quadraticCurveTo(d * s * 0.55, s * 0.6, d * s * 0.42, s * 0.18); c.quadraticCurveTo(d * s * 0.18, s * 0.5, 0, s * 0.9); c.fill(); if (o.ink) { c.strokeStyle = INK; c.lineWidth = o.ink; c.stroke(); } }
  const droop = o.droop || 0; c.rotate(droop);
  c.beginPath(); c.moveTo(-s * 0.32, -s * 0.28); c.lineTo(-s * 0.16, -s * 0.06); c.lineTo(0, -s * 0.4); c.lineTo(s * 0.16, -s * 0.06); c.lineTo(s * 0.32, -s * 0.28); c.quadraticCurveTo(s * 0.36, s * 0.16, 0, s * 0.16); c.quadraticCurveTo(-s * 0.36, s * 0.16, -s * 0.32, -s * 0.28);
  c.fillStyle = col; c.fill(); if (o.stripes) { c.save(); c.clip(); c.strokeStyle = o.stripes; c.lineWidth = s * 0.05; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * s * 0.1, s * 0.2); c.quadraticCurveTo(i * s * 0.13, -s * 0.1, i * s * 0.08, -s * 0.45); c.stroke(); } c.restore(); }
  if (o.ink) { c.strokeStyle = INK; c.lineWidth = o.ink; c.stroke(); }
  c.restore();
}
const tileWall = S => T.tex(S, 'iznik-wall', 2048, 1080, (c, w, h) => { // Iznik tiles, a red tulip on each
  const t = 192; c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) {
    const k = ((x / t) + (y / t)) % 2;
    c.fillStyle = k ? '#eaf2f6' : '#f6f2e8'; c.fillRect(x, y, t, t);
    c.fillStyle = '#1f4fa0'; for (const [cx, cy] of [[x, y], [x + t, y], [x, y + t], [x + t, y + t]]) { c.beginPath(); c.arc(cx, cy, t * 0.2, 0, TAU); c.fill(); }
    c.fillStyle = '#2aa0b0'; for (const [cx, cy] of [[x, y], [x + t, y], [x, y + t], [x + t, y + t]]) { c.beginPath(); c.arc(cx, cy, t * 0.1, 0, TAU); c.fill(); }
    tulipShape(c, x + t / 2, y + t * 0.46, t * 0.62, k ? '#d23a2a' : '#c4371f', { leaf: '#1f6a8a' });
    c.strokeStyle = '#1f4fa0'; c.lineWidth = 6; c.strokeRect(x + 3, y + 3, t - 6, t - 6);
  }
});
const fieldTex = (S, key, cols) => T.tex(S, 'tulip-rows|' + key, 1024, 512, (c, w, h) => { // a painted bed of tulips for a flat card
  c.fillStyle = '#3a7a3a'; c.fillRect(0, 0, w, h);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) tulipShape(c, 32 + i * 64 + (r % 2) * 20, 70 + r * 92, 70, cols[(i + r) % cols.length], { ink: 3 });
});
const houseTex = S => T.tex(S, 'canal-house', 400, 900, (c, w, h) => { // a narrow Amsterdam canal house: brick, white windows, a green door
  c.fillStyle = '#9a3a24'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,20,10,0.35)'; c.lineWidth = 3;
  for (let y = 0; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.lineWidth = 7; c.strokeStyle = INK;
  for (let f = 0; f < 4; f++) for (let k = 0; k < 2; k++) { const x = w * (0.14 + k * 0.44), y = 60 + f * 180; c.fillStyle = '#f4f1ea'; c.fillRect(x, y, w * 0.3, 130); c.fillStyle = '#a8d0e8'; c.fillRect(x + 12, y + 12, w * 0.3 - 24, 106); c.strokeRect(x, y, w * 0.3, 130); c.beginPath(); c.moveTo(x + w * 0.15, y); c.lineTo(x + w * 0.15, y + 130); c.moveTo(x, y + 65); c.lineTo(x + w * 0.3, y + 65); c.stroke(); }
  c.fillStyle = '#2a6a4a'; c.fillRect(w * 0.36, h - 190, w * 0.28, 190); c.strokeRect(w * 0.36, h - 190, w * 0.28, 190);
  c.fillStyle = '#e8c34a'; c.beginPath(); c.arc(w * 0.6, h - 95, 8, 0, TAU); c.fill();
});

// ---- 3D props ----
const TILES = (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], tileWall(S), { ink: 0 });
function tulip3(w, x, y, z, col, s = 1, o = {}) { // a 3D tulip: a stem, a cup and three petal tips
  w.cyl([x, y, z], 0.012 * s, 0.42 * s, '#2a8a5a', { n: 4, ink: 0.5 });
  const by = y + 0.42 * s; w.cyl([x, by, z], 0.06 * s, 0.09 * s, col, { n: 8, ink: 0.8 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.3; w.cone([x + Math.cos(a) * 0.035 * s, by + 0.09 * s, z + Math.sin(a) * 0.035 * s], 0.03 * s, 0.06 * s, o.tip || col, { n: 5, ink: 0.6 }); }
}
function bed(w, x0, z0, rows, cols, cs, step = 0.32) { // rows of 3D tulips in a garden bed
  w.card([x0 + (cols - 1) * step / 2, 0.012, z0 - (rows - 1) * step / 2], [cols * step + 0.2, rows * step + 0.2], null, { pitch: -Math.PI / 2, color: '#5a3a22', ink: 0.4 });
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) tulip3(w, x0 + i * step + (r % 2) * step / 2, 0, z0 - r * step, cs[(i + r) % cs.length], 1.1);
}
function canalHouse(w, S, x, z, o = {}) {
  const wd = o.w ?? 1.5, ht = o.h ?? 3.2, k = wd / 1.8; w.box([x, 0, z], [wd, ht, 1.4], o.col || '#9a3a24', { ink: 1, frontTex: houseTex(S), top: '#6a2a1a' });
  const zf = z + 0.71, steps = [[-0.9, 0], [-0.9, 0.35], [-0.6, 0.35], [-0.6, 0.7], [-0.3, 0.7], [-0.3, 1.05], [0.3, 1.05], [0.3, 0.7], [0.6, 0.7], [0.6, 0.35], [0.9, 0.35], [0.9, 0]];
  w.poly(steps.map(([dx, dy]) => [x + dx * k, ht + dy * k, zf]), o.col || '#9a3a24', { ink: 1 }); // the stepped gable
  w.box([x, ht + 0.6 * k, zf], [0.3, 0.3, 0.04], '#f4f1ea', { ink: 0.8 });
  if (o.sign) w.card([x, 2.0, zf + 0.04], [1.5, 0.48], T.sign(S, 'house-sign', o.sign, { kind: 'paper', bg: '#ffd43b', color: '#c4271f', w: 1024, h: 330 }), { ink: 1 });
}

// ---- hand props ----
const tulipProp = (col, o = {}) => (c, a) => { c.save(); c.rotate(0.12); tulipShape(c, 0, -66, 96, col, { ink: 3, ...o }); c.restore(); }; // upright from the hand, whatever the arm does
const RED_TULIP = tulipProp(RED), STRIPED = tulipProp(RED, { stripes: STRIPE }), WILTED = tulipProp('#a85a4a', { droop: 1.4, stem: '#7a7a3a', leaf: '#6a6a3a' });

// ---- 2D pictures (pop-ups and the host's wall TV) ----
const semperPic = (c, w, h) => { // the Semper Augustus: red-and-white flames on a gold-framed velvet card
  c.fillStyle = '#4a1a2e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c34a'; c.lineWidth = 26; c.strokeRect(30, 30, w - 60, h - 60);
  const g = c.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h * 0.42, 420); g.addColorStop(0, 'rgba(255,230,160,0.45)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  tulipShape(c, w / 2, h * 0.36, 460, RED, { stripes: STRIPE, ink: 8 });
  c.font = '92px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = INK;
  c.strokeText('SEMPER AUGUSTUS', w / 2, h * 0.86); c.fillStyle = T.YELLOW; c.fillText('SEMPER AUGUSTUS', w / 2, h * 0.86);
};
const equalsPic = (c, w, h) => { // 1 tulip = 1 house
  c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h);
  tulipShape(c, w * 0.25, h * 0.42, 300, RED, { stripes: STRIPE, ink: 6 });
  c.font = '200px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = INK; c.strokeText('=', w * 0.5, h * 0.42); c.fillStyle = T.YELLOW; c.fillText('=', w * 0.5, h * 0.42);
  const hx = w * 0.76, hy = h * 0.6; c.fillStyle = '#9a3a24'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(hx - 90, hy); c.lineTo(hx - 90, hy - 260); c.lineTo(hx - 50, hy - 260); c.lineTo(hx - 50, hy - 300); c.lineTo(hx + 50, hy - 300); c.lineTo(hx + 50, hy - 260); c.lineTo(hx + 90, hy - 260); c.lineTo(hx + 90, hy); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#a8d0e8'; for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { c.fillRect(hx + d * 45 - 18, hy - 230 + i * 70, 36, 46); c.strokeRect(hx + d * 45 - 18, hy - 230 + i * 70, 36, 46); }
  c.font = '84px Luckiest'; c.lineWidth = 14; c.strokeText('1 BULB = 1 HOUSE', w / 2, h * 0.82); c.fillStyle = '#c4371f'; c.fillText('1 BULB = 1 HOUSE', w / 2, h * 0.82);
};

// ---- stage marks and cameras ----
const L2 = [-0.45, 0, 0.3], R2 = [0.45, 0, 0.3];
const TWO = (o = {}) => ({ target: [0, 1.2, 0.3], dist: 4.3, height: 0.15, ...o });
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o });
const OTT = { skyline: 'ottoman', ships: 'galley' };

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ set: 'room', table: false, light: 'day', move: { kind: 'snap', snapAt: 0.25, amount: 0.6 }, cam: { target: [0, 1.35, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: TILES, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] });

export const scenes = [
  { // 0.00 "This flower was named after a turban."
    start: 0, title: 'Tulips',
    shots: [
      OPEN,
      { at: 'named', trans: 'smack', ...shot({ set: 'room', table: false, light: 'day', move: 'push', cam: CU(0.38, -1.6, { yaw: 0.2, dist: 2.1 }), dof: 0.45, build: TILES,
        actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'smug', talk: true, hold: RED_TULIP })] }) },
      { at: 'turban', trans: 'pop', ...shot({ set: 'divan', light: 'day', ...OTT, move: { kind: 'snap', snapAt: 0.1, amount: 0.45 }, cam: CU(0, 0.6, { dist: 3.0, target: [0, 1.6, 0.6] }), dof: 0.5,
        actors: [act([0, 0, 0.6], SULTAN, { pose: 'pointUp', mood: 'smug', react: [{ at: 0.1, kind: 'pop' }] })] }) },
    ],
  },
  { // 2.88 "The tulip was the Ottomans' flower."
    start: 2.55, title: "The Sultan's Flower", trans: 'smack',
    shots: [
      shot({ set: 'divan', light: 'day', ...OTT, move: 'crane', cam: { target: [0, 1.4, 0.2], dist: 6.2, height: 0.3 }, dof: 0.35,
        actors: [act([0, 0, 0.2], SULTAN, { pose: 'hold', mood: 'smug', hold: RED_TULIP }), act([-1.0, 0, -0.4], VIZIER(0), { pose: 'bow', mood: 'happy' }), act([1.0, 0, -0.4], { ...VIZIER(1), face: -1 }, { pose: 'bow', mood: 'happy' })] },
        (ctx, u, S) => say(ctx, S, "The Ottomans' *flower*", { at: S.at('Ottomans') - 0.15, y: 380 })),
    ],
  },
  { // 5.14 "Sultans filled palace gardens with it and wore it on their turbans."
    start: 5.0, title: 'Palace Gardens', trans: 'pop',
    shots: [
      shot({ set: 'landscape', hills: 0.4, trees: 6, light: 'day', move: 'push', cam: { target: [0, 1.05, -0.6], dist: 4.4, height: 0.4 }, dof: 0.3,
        build: w => { bed(w, -1.7, 0.4, 3, 6, [RED, '#ffd43b', '#e0405a']); bed(w, 0.45, 0.4, 3, 6, [RED, '#9a5ac8', '#ff8a3a']); },
        actors: [act([0.2, 0, -1.4], SULTAN, { pose: 'present', mood: 'happy', walk: { to: [-0.5, 0, -1.4], at: 0, dur: 2.0 } })] }),
      { at: 'wore', trans: 'smack', ...shot({ set: 'landscape', hills: 0.4, trees: 6, light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: CU(0, -0.4, { dist: 3.0, yaw: 0.15, target: [0, 1.5, -0.4] }), dof: 0.5,
        actors: [act([0, 0, -0.4], SULTAN, { pose: 'pointUp', mood: 'smug', react: [{ at: 'turbans', kind: 'nod' }] })] },
        (ctx, u, S) => say(ctx, S, 'On their *turbans*', { at: S.at('turbans') - 0.2, y: 330 })) },
    ],
  },
  { // 9.00 "In the 1550s, a Habsburg ambassador sent bulbs from Istanbul to Vienna."
    start: 8.9, title: 'The Ambassador', trans: 'circle',
    shots: [
      shot({ set: 'divan', light: 'day', ...OTT, move: 'push', cam: TWO({ target: [0, 1.25, 0.4], dist: 4.5 }), dof: 0.4,
        actors: [act([-0.45, 0, 0.4], BUSBECQ, { pose: 'bow', mood: 'happy' }), act([0.45, 0, 0.4], { ...SULTAN, face: -1 }, { pose: 'hold', mood: 'smug', hold: RED_TULIP })] },
        (ctx, u, S) => T.count(ctx, S, 1550, { from: 1500, at: 0.15, dur: 0.5, y: 400, suffix: 's' })),
      { at: 'Habsburg', trans: 'smack', ...shot({ set: 'divan', light: 'day', ...OTT, move: 'push', cam: CU(-0.45, 0.4, { yaw: -0.15 }), dof: 0.5,
        actors: [act([-0.45, 0, 0.4], BUSBECQ, { pose: 'hold', mood: 'wow', hold: T.props.bag }), act([0.45, 0, 0.4], { ...SULTAN, face: -1 }, { pose: 'present', mood: 'smug' })],
        cards: [{ at: 0, name: 'Ogier de Busbecq', sub: 'Habsburg ambassador', from: 0.05, dur: 1.3 }] }) },
      { at: 'bulbs', trans: 'pop', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t }); } },
    ],
  },
  { // 13.94 "Europe named them after the Turkish word for turban."
    start: 13.85, title: 'Tülbend', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { T.screen(ctx, S, OLD.scenes, { t: S.t, pose: 'present', mood: 'deadpan', talk: true, build: TILES, key: 'tulbend' }); } },
      { at: 'turban', trans: 'pop', ...shot({ set: 'divan', light: 'day', ...OTT, move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: CU(0, 0.6, { dist: 3.0, yaw: -0.12, target: [0, 1.5, 0.6] }), dof: 0.5,
        actors: [act([0, 0, 0.6], SULTAN, { pose: 'pointUp', mood: 'laugh', react: [{ at: 0.05, kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'Tülbend → *tulip*', { at: 0.05, y: 330 })) },
    ],
  },
  { // 17.22 "In 1593, a botanist planted them in Leiden."
    start: 17.1, title: 'Leiden · 1593', trans: 'smack',
    shots: [
      shot((u, S) => { const g = ease.outBack(clamp((u - S.at('planted')) / 0.6)); return { set: 'landscape', hills: 0.3, trees: 4, light: 'day', move: 'push', cam: { target: [0, 1.0, -0.4], dist: 4.0, height: 0.3 }, dof: 0.35,
        build: w => { w.card([0, 0.012, 0.2], [2.6, 1.0], null, { pitch: -Math.PI / 2, color: '#5a3a22', ink: 0.4 }); for (let i = 0; i < 4; i++) if (g > 0.01) tulip3(w, -0.75 + i * 0.5, 0, 0.3, [RED, '#ffd43b', '#e0405a', '#9a5ac8'][i], g); },
        actors: [act([0.15, 0, -0.5], CLUSIUS, { pose: 'kneel', mood: 'happy' })],
        cards: [{ at: 0, name: 'Carolus Clusius', sub: 'botanist, Leiden', from: 'botanist', dur: 1.4 }] }; },
        (ctx, u, S) => T.count(ctx, S, 1593, { from: 1550, at: 0.1, dur: 0.5, y: 400 })),
      { at: 'Leiden', trans: 'smack', ...shot({ set: 'landscape', hills: 0.3, trees: 4, light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.0, -0.6], dist: 6.0, height: 0.5 }, dof: 0.3,
        build: w => { bed(w, -1.6, 0.2, 3, 5, [RED, '#ffd43b']); bed(w, 0.4, 0.2, 3, 5, ['#e0405a', '#9a5ac8']); },
        actors: [act([0, 0, -1.2], CLUSIUS, { pose: 'present', mood: 'smug' })] }) },
    ],
  },
  { // 20.78 "Then the Dutch went wild."
    start: 20.7, title: 'Tulip Fever', trans: 'boom',
    ...shot({ set: 'street', light: 'day', lit: 0, skyline: 'town', move: 'handheld', cam: { target: [0, 1.3, 0], dist: 5.2, height: 0.2, roll: -0.05 }, dof: 0.35, weather: { kind: 'petals', amount: 1.3 },
      crowds: [{ center: [0, -3], size: [5, 2], n: 6, who: i => DUTCH(i + 1) }],
      actors: [act([-0.8, 0, 0], DUTCH(0), { pose: 'cheer', mood: 'laugh', react: [{ at: 'wild', kind: 'jump' }] }), act([0, 0, 0.2], DUTCH(1), { pose: 'hold', mood: 'wow', hold: RED_TULIP, react: [{ at: 'Dutch', kind: 'jump' }] }),
        act([0.8, 0, 0], { ...DUTCH(2), face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'went', kind: 'jump' }] })] }),
  },
  { // 22.62 "By 1637, one rare bulb was priced at 10,000 guilders."
    start: 22.5, title: 'By 1637', trans: 'smack',
    shots: [
      shot({ set: 'study', light: 'day', move: 'push', cam: { target: [0, 1.3, 1.2], dist: 3.6, height: 0.15 }, dof: 0.4,
        actors: [act([0, 0, 1.2], DUTCH(3), { pose: 'hold', mood: 'smug', hold: STRIPED })] },
        (ctx, u, S) => T.count(ctx, S, 1637, { from: 1593, at: 0.15, dur: 0.6, y: 400 })),
      { at: 'rare', trans: 'pop', draw(ctx, u, S) { T.insert(ctx, S, semperPic, { at: 0, key: 'semper', bg: ['#7a2a4a', '#5a1f3a'] }); } },
      { at: '10,000', trans: 'smack', ...shot({ set: 'study', light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: CU(0, 1.2, { dist: 2.8, target: [0, 1.45, 1.2] }), dof: 0.5,
        actors: [act([0, 0, 1.2], DUTCH(3), { pose: 'cower', mood: 'wow', react: [{ at: 0.05, kind: 'jump' }] })] },
        (ctx, u, S) => { T.count(ctx, S, 10000, { from: 0, at: 0, dur: 0.5, y: 400, comma: true }); if (S.u > S.at('guilders') - 0.1) say(ctx, S, '*guilders*', { at: S.at('guilders') - 0.1, y: 560 }); }) },
    ],
  },
  { // 27.28 "About the cost of a canal house in Amsterdam."
    start: 27.15, title: 'A Canal House', trans: 'circle',
    shots: [
      { draw(ctx, u, S) { T.screen(ctx, S, equalsPic, { pose: 'present', mood: 'deadpan', talk: true, build: TILES, key: 'equals' }); } },
      { at: 'canal', trans: 'smack', ...shot((u, S) => ({ set: 'street', light: 'day', lit: 0, skyline: 'town', move: 'rise', cam: { target: [0, 2.2, -1.6], dist: 7.4, height: 0.15 }, dof: 0.3,
        build: w => { canalHouse(w, S, 0, -3.0, { sign: 'FOR SALE: 1 TULIP' }); canalHouse(w, S, -1.6, -3.1, { h: 3.6 }); canalHouse(w, S, 1.6, -3.1, { h: 2.9 }); },
        actors: [act([-0.5, 0, -0.9], DUTCH(0), { pose: 'hold', mood: 'smug', hold: STRIPED }), act([0.5, 0, -0.9], { ...DUTCH(2), face: -1 }, { pose: 'present', mood: 'wow' })] })) },
    ],
  },
  { // 30.14 "Then in February, the buyers vanished."
    start: 30.0, title: 'February 1637', trans: 'smack',
    shots: [
      shot({ set: 'room', light: 'day', wall: '#8a3a2a', move: 'push', cam: { target: [-0.1, 1.3, -0.6], dist: 4.6, height: 0.2 }, dof: 0.35,
        actors: [act([-0.6, 0, -1.65], AUCTIONEER, { pose: 'hold', mood: 'happy', talk: true, hold: STRIPED }),
          act([0.25, 0, 0.1], { ...DUTCH(1), face: -1 }, { pose: 'raise', mood: 'happy' }), act([0.8, 0, 0.4], { ...DUTCH(2), face: -1 }, { pose: 'raise', mood: 'wow' })] },
        (ctx, u, S) => say(ctx, S, '*February* 1637', { at: S.at('February') - 0.15, y: 330 })),
      { at: 'vanished', trans: 'pop', ...shot({ set: 'room', light: 'day', wall: '#8a3a2a', move: { kind: 'snap', snapAt: 0.1, amount: 0.3 }, cam: { target: [-0.1, 1.3, -0.6], dist: 4.6, height: 0.2 }, dof: 0.35,
        build: w => { w.smoke([0.25, 0.8, 0.1], { color: '#ffffff', size: 0.6, rise: 0.5, alpha: 0.7, rate: 0.6 }); w.smoke([0.8, 0.8, 0.4], { color: '#ffffff', size: 0.6, rise: 0.5, alpha: 0.7, rate: 0.6 }); },
        actors: [act([-0.6, 0, -1.65], AUCTIONEER, { pose: 'shrug', mood: 'confused', react: [{ at: 0.1, kind: 'flinch' }] })] }) },
    ],
  },
  { // 32.48 "Prices crashed in days."
    start: 32.35, title: 'The Crash', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#9ad0ff', '#6ab4f0'] }); } },
      { at: 'days', trans: 'smack', ...shot({ set: 'street', light: 'day', lit: 0, skyline: 'town', move: { kind: 'drop', amount: 0.6 }, cam: TWO({ dist: 3.6 }), dof: 0.45, look: 'cold', weather: { kind: 'rain', amount: 1, wind: 0.3 },
        actors: [act([0, 0, 0.3], DUTCH(0), { pose: 'hold', mood: 'sad', hold: WILTED })] }) },
    ],
  },
  { // 34.18 "The flower named after a turban became history's most famous bubble."
    start: 34.1, title: 'The First Bubble', trans: 'circle',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.35, -1.4], dist: 2.7, height: 0.1 }, dof: 0.4, build: TILES,
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'hold', mood: 'deadpan', talk: true, hold: RED_TULIP, react: [{ at: 'turban', kind: 'nod' }] })] }),
      { at: 'became', trans: 'pop', draw(ctx, u, S) { T.screen(ctx, S, OLD.scenes, { t: S.t, pose: 'present', mood: 'smug', talk: true, build: TILES, key: 'bubble' }); } },
    ],
  },
  // 37.88 "bubble." — the loop: back to the tile wall, exactly as the video starts
  T.loop({ shots: [shot({ set: 'room', table: false, light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: TILES, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] })] }, { start: 37.75, title: 'Tulips', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.92, type: 'zip', gain: 0.3 }, { t: 1.86, type: 'pop', gain: 0.45 }, { t: 2.0, type: 'sparkle', gain: 0.3 },
  { t: 2.6, type: 'whoosh', gain: 0.3 }, { t: 3.9, type: 'ding', gain: 0.3 },
  { t: 5.05, type: 'pop', gain: 0.3 }, { t: 7.15, type: 'zip', gain: 0.3 }, { t: 7.8, type: 'boing', gain: 0.3 },
  { t: 8.95, type: 'whoosh', gain: 0.3 }, { t: 9.2, type: 'counter', gain: 0.3 }, { t: 10.4, type: 'pop', gain: 0.3 }, { t: 11.7, type: 'pop', gain: 0.4 }, { t: 12.4, type: 'slideup', gain: 0.3 },
  { t: 13.9, type: 'zip', gain: 0.3 }, { t: 16.1, type: 'pop', gain: 0.35 }, { t: 16.3, type: 'ding', gain: 0.35 },
  { t: 17.15, type: 'whoosh', gain: 0.25 }, { t: 17.3, type: 'counter', gain: 0.3 }, { t: 19.3, type: 'pop', gain: 0.3 }, { t: 19.5, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 20.1, type: 'sparkle', gain: 0.3 },
  { t: 20.72, type: 'cheer', gain: 0.35 }, { t: 21.4, type: 'boing', gain: 0.35 },
  { t: 22.55, type: 'slam', gain: 0.3 }, { t: 22.8, type: 'counter', gain: 0.3 }, { t: 24.25, type: 'sparkle', gain: 0.4 }, { t: 25.5, type: 'coins', gain: 0.45 }, { t: 26.1, type: 'honk', gain: 0.3 },
  { t: 27.2, type: 'whoosh', gain: 0.25 }, { t: 28.15, type: 'pop', gain: 0.35 }, { t: 28.9, type: 'ding', gain: 0.3 },
  { t: 30.05, type: 'zip', gain: 0.3 }, { t: 30.5, type: 'hit', gain: 0.3 }, { t: 31.5, type: 'whoosh', gain: 0.4 }, { t: 31.55, type: 'pop', gain: 0.35 }, { t: 31.7, type: 'pop', gain: 0.3, pitch: 1.3 },
  { t: 32.4, type: 'slidedown', gain: 0.4 }, { t: 32.75, type: 'crack', gain: 0.35 }, { t: 33.3, type: 'flop', gain: 0.4 },
  { t: 34.15, type: 'zip', gain: 0.25 }, { t: 35.95, type: 'pop', gain: 0.35 }, { t: 37.85, type: 'pop', gain: 0.45 }, { t: 38.0, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 118, root: 'D', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 2.55, mood: 'intro' }, { from: 2.55, to: 13.85, mood: 'groove' }, { from: 13.85, to: 20.7, mood: 'groove' },
    { from: 20.7, to: 30.0, mood: 'drive' }, { from: 30.0, to: 32.35, mood: 'tense' }, { from: 32.35, to: 34.1, mood: 'sad' },
    { from: 34.1, to: 37.75, mood: 'end' }, { from: 37.75, to: 39.4, mood: 'groove' },
  ],
};
