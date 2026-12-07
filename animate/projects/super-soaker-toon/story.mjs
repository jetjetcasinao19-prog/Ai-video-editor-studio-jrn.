// "A Rocket Scientist's Bathroom Accident" — 2.5D STICKMAN CARTOON remake of
// ../super-soaker-vox (the fourth short), on the same voice-over and word timings. The host
// opens in front of bathroom tiles holding the toy, a nozzle test blasts water across the
// room, a prototype meets years of "no", the box gets a new name, 27 million kids soak each
// other, and the last shot is the first shot again: "…has a beginning." → "A rocket
// scientist invented this toy…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in super-soaker-vox): Lonnie Johnson, a NASA/JPL
// engineer, was building a water-based heat pump in 1982 when a nozzle test on his bathroom
// sink shot water across the room; he built a prototype from PVC pipe and a soda bottle;
// Larami licensed it; it went on sale as the Power Drencher in 1990, was renamed Super Soaker,
// and sold about 27 million in its first three years (Smithsonian Magazine; The Henry Ford;
// Larami/Hasbro history).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../super-soaker-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: "A Rocket Scientist's Bathroom Accident",
  slug: 'super-soaker-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 53.0,
  voice: '../super-soaker-vox/voice.mp3',
  seed: 53,
  hook: { text: "A rocket scientist's *BATHROOM* accident", label: 'SUPER SOAKER', y: 0.14 },
  brandKit: '',
  punch: ['accident', 'Whoosh!', 'pushing.', 'yes.', 'Soaker.', 'generation.'],
};

// ---- the cast ----
const LONNIE = { outfit: 'tee', coat: '#3f8fd8', shirt: '#f4f4f0', hair: 'buzz', hairColor: '#1b1612', mustache: 'thick', glasses: 'square', skin: 'brown', belt: '#3a2a1a' };
const LONNIE_LAB = { ...LONNIE, outfit: 'labcoat', shirt: '#3f8fd8', tie: '#c4371f' };
const EXEC = (i = 0) => ({ ...CAST.suit(i), emotion: 'deadpan', glasses: i % 2 ? 'square' : null });
const LARAMI = { outfit: 'suit', coat: '#e8a33a', shirt: '#f4f4f0', tie: '#3f8fd8', hair: 'side', hairColor: '#5a3a22', mustache: 'thin' };
const KID = i => ({ ...CAST.kid(i), skin: ['white', 'tan', 'dark', 'light', 'brown'][i % 5] });
const NEON = '#5ad84a', ORANGE = '#ff8a2a';

// ---- textures ----
const tilesTex = S => T.tex(S, 'bath-tiles', 2048, 1080, (c, w, h) => { // pastel blue bathroom tiles with a fish border
  const t = 120; for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) { c.fillStyle = ((x + y) / t) % 2 ? '#bfe4f2' : '#d6eff8'; c.fillRect(x, y, t, t); }
  c.strokeStyle = '#f8fcff'; c.lineWidth = 8; for (let x = 0; x <= w; x += t) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += t) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.fillStyle = '#3f8fd8'; c.fillRect(0, h * 0.62, w, 70); // a border stripe with little fish
  for (let x = 40; x < w; x += 170) { c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(x, h * 0.62 + 35, 30, 18, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + 24, h * 0.62 + 35); c.lineTo(x + 48, h * 0.62 + 18); c.lineTo(x + 48, h * 0.62 + 52); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x - 14, h * 0.62 + 30, 4, 0, TAU); c.fill(); }
});
const boxTex = (S, name) => T.tex(S, 'toybox|' + name, 512, 512, (c, w, h) => { // the toy box: neon, a water burst, the name
  c.fillStyle = name === 'SUPER SOAKER' ? '#ffd43b' : '#5ad84a'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.save(); c.translate(w / 2, h * 0.55); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, 300); c.lineTo(30, 300); c.closePath(); c.fill(); } c.restore();
  soakerShape(c, w / 2 - 10, h * 0.6, 1.9);
  c.font = '84px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  name.split(' ').forEach((word, i) => { c.lineWidth = 16; c.strokeStyle = INK; c.strokeText(word, w / 2, 70 + i * 82); c.fillStyle = name === 'SUPER SOAKER' ? '#3f8fd8' : '#ff8a2a'; c.fillText(word, w / 2, 70 + i * 82); });
  c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
});
const machineTex = S => T.tex(S, 'heat-pump', 512, 384, (c, w, h) => { // the cooling system's front: gauges and a WATER label
  c.fillStyle = '#9aaab4'; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  for (const [x, y] of [[110, 120], [260, 120], [410, 120]]) { c.fillStyle = '#f4f4f0'; c.beginPath(); c.arc(x, y, 58, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34 * Math.cos(-0.6 + x / 200), y + 34 * Math.sin(-0.6 + x / 200)); c.stroke(); c.lineWidth = 8; }
  c.fillStyle = '#3f8fd8'; c.fillRect(60, 240, w - 120, 90); c.strokeRect(60, 240, w - 120, 90); c.fillStyle = '#fff'; c.font = '64px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H2O COOLER', w / 2, 290);
});
const mirrorTex = S => T.tex(S, 'bath-mirror', 256, 320, (c, w, h) => { // a pale-blue mirror with two shine streaks
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#a9d6ec'); g.addColorStop(1, '#6fa9cc'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.7)'; for (const [x, s] of [[40, 34], [120, 16]]) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + s, h); c.lineTo(x + s + 160, 0); c.lineTo(x + 160, 0); c.closePath(); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
});
function nozzleMacro(ctx, u) { // a flat close-up: the faucet, the homemade nozzle, a drip that turns into a jet
  const t = 160; for (let y = 0; y < 1920; y += t) for (let x = 0; x < 1080; x += t) { ctx.fillStyle = ((x + y) / t) % 2 ? '#bfe4f2' : '#d6eff8'; ctx.fillRect(x, y, t, t); }
  ctx.strokeStyle = '#f8fcff'; ctx.lineWidth = 10; for (let x = 0; x <= 1080; x += t) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = 0; y <= 1920; y += t) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
  const z = 1 + u * 0.05; ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK;
  ctx.fillStyle = '#f8f8f4'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-40, 1480); ctx.lineTo(1120, 1480); ctx.lineTo(1120, 1560); ctx.lineTo(-40, 1560); ctx.closePath(); ctx.fill(); ctx.stroke(); // the sink's rim
  ctx.fillStyle = '#e4f2f8'; ctx.beginPath(); ctx.moveTo(60, 1560); ctx.quadraticCurveTo(540, 2100, 1020, 1560); ctx.closePath(); ctx.fill(); ctx.stroke(); // the basin
  ctx.fillStyle = '#c8d0d8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(180, 1480); ctx.lineTo(180, 720); ctx.quadraticCurveTo(180, 620, 280, 620); ctx.lineTo(600, 620); ctx.quadraticCurveTo(680, 620, 680, 700); ctx.lineTo(680, 780); ctx.lineTo(560, 780); ctx.lineTo(560, 740); ctx.lineTo(300, 740); ctx.lineTo(300, 1480); ctx.closePath(); ctx.fill(); ctx.stroke(); // the faucet
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(205, 760, 20, 680); ctx.fillRect(300, 643, 260, 18);
  const shake = u > 0.7 ? Math.sin(u * 70) * 6 : 0; ctx.save(); ctx.translate(620 + shake, 780);
  ctx.fillStyle = '#ff8a2a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(26, 150); ctx.lineTo(-26, 150); ctx.closePath(); ctx.fill(); ctx.stroke(); // the homemade nozzle
  ctx.fillStyle = '#ffd43b'; ctx.fillRect(-80, -10, 160, 34); ctx.strokeRect(-80, -10, 160, 34); ctx.fillRect(-30, 150, 60, 26); ctx.strokeRect(-30, 150, 60, 26);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-50 + i * 6, 40 + i * 34); ctx.lineTo(50 - i * 6, 40 + i * 34); ctx.lineWidth = 6; ctx.stroke(); } ctx.lineWidth = 10;
  const d = clamp((u - 0.15) / 0.6, 0, 1), dy = 210 + ease.inQuad(d) * 520; // a drop swells, then falls
  ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(0, dy - 46); ctx.quadraticCurveTo(34, dy, 0, dy + 20); ctx.quadraticCurveTo(-34, dy, 0, dy - 46); ctx.fill(); ctx.stroke();
  ctx.restore(); ctx.restore();
}

// ---- 2D shapes and hand props ----
function soakerShape(c, x, y, s = 1) { // the toy: a neon body, an orange tank on top, a yellow pump under the barrel
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
  c.fillStyle = ORANGE; c.beginPath(); c.ellipse(-6, -34, 44, 22, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = NEON; c.beginPath(); c.moveTo(-70, -14); c.lineTo(70, -14); c.lineTo(84, -4); c.lineTo(70, 6); c.lineTo(-20, 6); c.lineTo(-30, 40); c.lineTo(-56, 40); c.lineTo(-50, 6); c.lineTo(-70, 6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd43b'; c.fillRect(6, 8, 50, 16); c.strokeRect(6, 8, 50, 16);
  c.restore();
}
const soakerProp = (c, a) => { c.save(); c.rotate(0.05); soakerShape(c, 30, -16, 0.9); c.restore(); };
const protoProp = (c, a) => { c.save(); c.rotate(0.05); c.strokeStyle = INK; c.lineWidth = 3; // PVC pipe and a soda bottle
  c.fillStyle = '#f4f4f0'; c.fillRect(-40, -22, 120, 16); c.strokeRect(-40, -22, 120, 16); c.fillRect(-36, -6, 14, 40); c.strokeRect(-36, -6, 14, 40);
  c.fillStyle = 'rgba(120,200,140,0.85)'; c.beginPath(); c.ellipse(10, -46, 30, 18, 0, 0, TAU); c.fill(); c.stroke(); c.fillRect(36, -52, 12, 12); c.strokeRect(36, -52, 12, 12); c.restore(); };
const wrenchProp = (c, a) => { c.save(); c.rotate(-a + 0.4); c.fillStyle = '#b8bec4'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-5, -60, 10, 56); c.strokeRect(-5, -60, 10, 56); c.beginPath(); c.arc(0, -66, 12, 0.6, TAU - 0.6); c.fill(); c.stroke(); c.restore(); };
function drips(ctx, S, x, y, at = 0) { // drenched: drops falling off someone
  for (let i = 0; i < 10; i++) { const p = ((S.u - at) * 1.2 + i * 0.1) % 1; if (S.u < at) return; const dx = x + Math.sin(i * 4.1) * 120, dy = y + p * 380; ctx.fillStyle = '#9fd8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dx, dy - 16); ctx.quadraticCurveTo(dx + 10, dy, dx, dy + 6); ctx.quadraticCurveTo(dx - 10, dy, dx, dy - 16); ctx.fill(); ctx.stroke(); }
}

// ---- 3D props ----
const TILES = (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], tilesTex(S), { ink: 0 });
function sink(w, S, x = -0.6, z = -2.9) { // a pedestal sink, a faucet, a mirror
  w.cyl([x, 0, z], 0.12, 0.75, '#f4f4f0', { n: 10, ink: 0.8 });
  w.box([x, 0.75, z], [0.8, 0.14, 0.5], '#f8f8f4', { ink: 1, top: '#d8eef8' });
  w.cyl([x, 0.89, z - 0.17], 0.03, 0.2, '#c8d0d8', { n: 6, ink: 0.8 }); w.box([x, 1.05, z - 0.17], [0.05, 0.05, 0.22], '#c8d0d8', { ink: 0.8 });
  w.box([x, 1.25, -3.38], [0.75, 0.9, 0.04], '#c9a227', { ink: 1 }); w.card([x, 1.7, -3.34], [0.64, 0.78], mirrorTex(S), { ink: 0.6 });
}
const tub = (w, x = 1.5, z = -2.7) => { w.box([x, 0, z], [1.6, 0.55, 0.8], '#f8f8f4', { ink: 1, top: '#bfe4f2' }); };
function heatPump(w, S, x = 0, z = -1.9) {
  w.box([x, 0.95, z], [1.0, 0.75, 0.6], '#9aaab4', { ink: 1, frontTex: machineTex(S), top: '#b4c0c8' });
  for (const dx of [-0.35, 0.35]) w.cyl([x + dx, 1.7, z], 0.05, 0.6, '#c8d0d8', { n: 6, ink: 0.7 });
  w.box([x - 0.35, 2.3, z - 0.02], [0.75, 0.1, 0.1], '#c8d0d8', { ink: 0.7 });
}
function rocket(w, x, z, lift = 0) { // a NASA rocket on its pad
  const y = lift; w.box([x, 0, z], [1.6, 0.25, 1.6], '#8a8a8a', { ink: 0.8, top: '#9a9a9a' });
  w.cyl([x, 0.25 + y, z], 0.32, 2.6, '#f4f4f0', { n: 12, ink: 0.9 }); w.cyl([x, 1.3 + y, z], 0.33, 0.3, '#3f8fd8', { n: 12, ink: 0.6 });
  w.cone([x, 2.85 + y, z], 0.32, 0.8, '#d8382a', { n: 12, ink: 0.9 });
  for (const a of [0, TAU / 3, 2 * TAU / 3]) { const cx = Math.sin(a), cz = Math.cos(a); w.poly([[x + cx * 0.3, 0.25 + y, z + cz * 0.3], [x + cx * 0.75, 0.25 + y, z + cz * 0.75], [x + cx * 0.3, 1.0 + y, z + cz * 0.3]], '#d8382a', { ink: 0.9, double: true }); }
  if (lift > 0) { w.lamp([x, 0.1 + y, z], '#ff9a2a', { i: 2, r: 4, size: 1.2, bodySize: 0.2, flame: true }); w.smoke([x, 0.2, z], { color: '#f4f0ea', size: 1.0, rise: 0.4, alpha: 0.8, rate: 1.0 }); }
}
function shelf(w, S, name, x = 0, z = -2.6) { // a toy-store shelf of boxes
  w.box([x, 0, z], [2.6, 2.2, 0.5], '#c9965a', { ink: 1, top: '#d9a86a' });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) w.box([x - 0.93 + i * 0.62, 0.15 + r * 1.0, z + 0.3], [0.52, 0.8, 0.18], '#5ad84a', { ink: 1, frontTex: boxTex(S, name) });
}

// ---- stage marks and cameras ----
const L2 = [-0.45, 0, 0.3], R2 = [0.45, 0, 0.3];
const TWO = (o = {}) => ({ target: [0, 1.2, 0.3], dist: 4.3, height: 0.15, ...o });
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o });
const BATH = { set: 'room', table: false, light: 'day', wall: '#d6eff8', floor: '#e8eef2' };

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ ...BATH, move: { kind: 'snap', snapAt: 0.25, amount: 0.6 }, cam: { target: [0, 1.35, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: TILES, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] });

export const scenes = [
  { // 0.02 "A rocket scientist invented this toy by accident"
    start: 0, title: 'Super Soaker',
    shots: [
      OPEN,
      { at: 'invented', trans: 'smack', ...shot({ ...BATH, move: 'push', cam: CU(0.38, -1.6, { yaw: 0.2, dist: 2.3 }), dof: 0.45, build: TILES,
        actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'smug', talk: true, hold: soakerProp })] }) },
      { at: 'accident', trans: 'pop', draw(ctx, u, S) { nozzleMacro(ctx, 0.1); T.spray(ctx, S, { from: [640, 970], to: [1160, 1320], at: 0.02, arc: -260, width: 46 }); } },
    ],
  },
  { // 2.96 "in his bathroom."
    start: 2.85, title: 'In His Bathroom', trans: 'smack',
    ...shot((u, S) => ({ ...BATH, move: 'crane', cam: { target: [-0.2, 1.25, -2.2], dist: 4.2, height: 0.3, yaw: 0.1 }, dof: 0.3, build: w => { TILES(w, S); sink(w, S); tub(w); },
      actors: [act([-0.6, 0, -2.3], LONNIE, { pose: 'hold', mood: 'happy', hold: wrenchProp, react: [{ at: 'bathroom', kind: 'nod' }] })] })),
  },
  { // 4.62 "In 1982, Lonnie Johnson, an engineer who worked on NASA missions,"
    start: 4.5, title: 'Lonnie Johnson · 1982', trans: 'smack',
    shots: [
      shot({ set: 'lab', light: 'day', move: 'push', cam: { target: [0, 1.35, 0.7], dist: 4.4, height: 0.2 }, dof: 0.35,
        actors: [act([0.3, 0, 0.9], { ...LONNIE_LAB, face: -1 }, { pose: 'present', mood: 'happy' })] },
        (ctx, u, S) => T.count(ctx, S, 1982, { from: 1950, at: 0.15, dur: 0.5, y: 400 })),
      { at: 'Lonnie', trans: 'smack', ...shot({ set: 'lab', light: 'day', move: 'push', cam: CU(0.3, 0.9, { dist: 2.4, yaw: 0.15 }), dof: 0.5,
        actors: [act([0.3, 0, 0.9], { ...LONNIE_LAB, face: -1 }, { pose: 'salute', mood: 'smug' })],
        cards: [{ at: 0, name: 'Lonnie Johnson', sub: 'NASA engineer', from: 0.05, dur: 1.6 }] }) },
      { at: 'NASA', trans: 'boom', ...shot((u, S) => ({ set: 'landscape', hills: 0.3, trees: 0, light: 'day', move: { kind: 'rise', amount: 0.6 }, cam: { target: [0, 2.2, -3], dist: 8.5, height: 0.1 }, dof: 0.2, flare: 0.8,
        build: w => rocket(w, 0, -3, Math.max(0, u - 0.2) * Math.max(0, u - 0.2) * 1.6),
        actors: [act([-0.8, 0, -1.4], LONNIE_LAB, { pose: 'cheer', mood: 'wow', react: [{ at: 0.3, kind: 'jump' }] })] })) },
    ],
  },
  { // 9.56 "is building a cooling system that runs on water."
    start: 9.45, title: 'Cooling With Water', trans: 'pop',
    shots: [
      shot((u, S) => ({ set: 'workshop', move: 'orbit', cam: { target: [0.25, 1.4, -1.6], dist: 4.6, height: 0.2, arc: 0.3 }, dof: 0.35, build: w => heatPump(w, S, 0, -1.6),
        actors: [act([1.0, 0, -1.7], { ...LONNIE, face: -1 }, { pose: 'hold', mood: 'determined', hold: wrenchProp })] })),
      { at: 'water', trans: 'pop', ...shot((u, S) => ({ set: 'workshop', move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: { target: [0, 1.3, -1.6], dist: 2.6, height: 0.2 }, dof: 0.45, build: w => heatPump(w, S, 0, -1.6) }),
        (ctx, u, S) => say(ctx, S, 'Runs on *water*', { at: 0, y: 360 })) },
    ],
  },
  { // 13.02 "He tests a homemade nozzle on his bathroom sink."
    start: 12.9, title: 'The Bathroom Test', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...BATH, move: 'push', cam: { target: [-0.2, 1.25, -2.4], dist: 3.8, height: 0.2 }, dof: 0.4, build: w => { TILES(w, S); sink(w, S); },
        actors: [act([0.1, 0, -2.4], { ...LONNIE, face: -1 }, { pose: 'hold', mood: 'think', hold: wrenchProp })] })),
      { at: 'nozzle', trans: 'smack', draw(ctx, u, S) { nozzleMacro(ctx, u); say(ctx, S, 'Homemade *nozzle*', { at: 0, y: 360 }); } },
    ],
  },
  { // 16.38 "Whoosh! A blast of water shoots across the room."
    start: 16.3, title: 'Whoosh!', trans: 'boom',
    shots: [
      shot((u, S) => ({ ...BATH, move: 'handheld', cam: { target: [-0.1, 1.3, -2.2], dist: 4.6, height: 0.2, roll: -0.05 }, dof: 0.35, build: w => { TILES(w, S); sink(w, S); tub(w); },
        actors: [act([0.0, 0, -2.3], { ...LONNIE, face: -1 }, { pose: 'cower', mood: 'surprised', react: [{ at: 0.05, kind: 'jump' }, { at: 'blast', kind: 'shake' }] })] }),
        (ctx, u, S) => { T.spray(ctx, S, { from: [330, 900], to: [1120, 520], at: 0.02, arc: -140, width: 38 }); }),
      { at: 'shoots', trans: 'smack', ...shot((u, S) => ({ ...BATH, move: { kind: 'zoom', amount: 0.5 }, cam: { target: [0.25, 1.4, -2.0], dist: 5.6, height: 0.35, yaw: -0.15 }, dof: 0.3, build: w => { TILES(w, S); sink(w, S); tub(w); },
        actors: [act([0.85, 0, -1.6], { ...LONNIE, face: -1 }, { pose: 'shrug', mood: 'wow', react: [{ at: 'room', kind: 'flinch' }] })] }),
        (ctx, u, S) => { T.spray(ctx, S, { from: [-40, 880], to: [1120, 760], at: 0, arc: -220, width: 40 }); drips(ctx, S, 860, 760, 0.4); }) },
    ],
  },
  { // 20.28 "This would make an amazing water gun."
    start: 20.15, title: 'The Idea', trans: 'pop',
    ...shot({ ...BATH, move: { kind: 'snap', snapAt: 0.6, amount: 0.4 }, cam: CU(0, -2.0, { dist: 2.8, target: [0, 1.45, -2.0] }), dof: 0.5, build: TILES,
      actors: [act([0, 0, -2.0], LONNIE, { pose: 'pointUp', mood: 'wow', react: [{ at: 'amazing', kind: 'jump' }] })] },
      (ctx, u, S) => { T.bulb(ctx, S, { at: S.at('amazing') - 0.2, x: 820, y: 330 }); say(ctx, S, 'An amazing *water gun*', { at: S.at('water') - 0.15, y: 560 }); }),
  },
  { // 22.94 "He builds a prototype,"
    start: 22.85, title: 'The Prototype', trans: 'smack',
    ...shot({ set: 'workshop', move: 'push', cam: { target: [0, 1.35, 0.3], dist: 2.9, height: 0.1 }, dof: 0.45,
      actors: [act([0, 0, 0.3], LONNIE, { pose: 'hold', mood: 'happy', hold: protoProp, react: [{ at: 'prototype', kind: 'jump' }] })],
      cards: [{ at: 0, name: 'The prototype', sub: 'PVC pipe + a soda bottle', from: 'prototype', dur: 1.5 }] }),
  },
  { // 24.76 "but it takes years to get a toy company on board. He keeps pushing."
    start: 24.65, title: 'Years of "No"', trans: 'smack',
    shots: [
      shot({ set: 'room', light: 'day', wall: '#d8d0e8', move: 'push', cam: { target: [-0.2, 1.3, -0.9], dist: 4.4, height: 0.2 }, dof: 0.35,
        actors: [act([-0.6, 0, -1.65], EXEC(0), { pose: 'fold', mood: 'deadpan', react: [{ at: 'years', kind: 'shake' }] }), act([0.45, 0, -0.3], { ...LONNIE, face: -1 }, { pose: 'hold', mood: 'happy', hold: protoProp })] },
        (ctx, u, S) => T.stamp(ctx, S, 'NO!', { at: S.at('years') - 0.1, y: 520 })),
      { at: 'company', trans: 'smack', ...shot({ set: 'room', light: 'day', wall: '#e8d0c8', move: 'push', cam: { target: [-0.2, 1.3, -0.9], dist: 4.4, height: 0.2, yaw: 0.1 }, dof: 0.35,
        actors: [act([-0.6, 0, -1.65], EXEC(1), { pose: 'halt', mood: 'angry', react: [{ at: 0.1, kind: 'shake' }] }), act([0.45, 0, -0.3], { ...LONNIE, face: -1 }, { pose: 'hold', mood: 'sad', hold: protoProp })] },
        (ctx, u, S) => { T.stamp(ctx, S, 'NOPE', { at: 0.1, y: 480, rot: 0.12 }); T.stamp(ctx, S, 'NO!', { at: 0.5, y: 700, x: 380, rot: -0.2, size: 110 }); }) },
      { at: 'keeps', trans: 'boom', ...shot({ set: 'workshop', move: { kind: 'snap', snapAt: 0.1, amount: 0.4 }, cam: TWO({ target: [0, 1.55, 0.3], dist: 3.8 }), dof: 0.45, flare: 0.7,
        actors: [act([0, 0, 0.3], LONNIE, { pose: 'fist', mood: 'determined', react: [{ at: 'pushing', kind: 'jump' }] })] }) },
    ],
  },
  { // 29.48 "Finally, a company called Larami says yes."
    start: 29.35, title: 'Larami Says Yes', trans: 'circle',
    shots: [
      shot({ set: 'room', light: 'day', wall: '#f2e0a8', move: 'push', cam: TWO({ dist: 4.2 }), dof: 0.4,
        actors: [act(L2, LONNIE, { pose: 'hold', mood: 'worried', hold: protoProp }), act(R2, { ...LARAMI, face: -1 }, { pose: 'think', mood: 'think' })],
        cards: [{ at: 1, name: 'Larami', sub: 'toy company', from: 'Larami', dur: 1.4 }] }),
      { at: 'yes', trans: 'boom', ...shot({ set: 'room', light: 'day', wall: '#f2e0a8', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: TWO({ dist: 4.8, target: [0, 1.4, 0.3] }), dof: 0.45, weather: { kind: 'petals', amount: 1.2, colors: ['#5ad84a', '#ffd43b', '#ff8a2a', '#3f8fd8'] },
        actors: [act(L2, LONNIE, { pose: 'halt', mood: 'laugh', react: [{ at: 0.05, kind: 'jump' }] }), act(R2, { ...LARAMI, face: -1 }, { pose: 'halt', mood: 'happy' })] },
        (ctx, u, S) => say(ctx, S, 'Larami says *YES*', { at: 0, y: 360 })) },
    ],
  },
  { // 33.08 "In 1990, it hits stores as the Power Drencher."
    start: 32.95, title: 'Power Drencher · 1990', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'room', table: false, light: 'day', wall: '#f4efe4', move: 'push', cam: { target: [0, 1.3, -1.6], dist: 4.4, height: 0.2 }, dof: 0.35, build: w => shelf(w, S, 'POWER DRENCHER'),
        actors: [act([0.55, 0, -1.2], { ...KID(1), face: -1 }, { pose: 'cheer', mood: 'wow', react: [{ at: 'stores', kind: 'jump' }] })] }),
        (ctx, u, S) => T.count(ctx, S, 1990, { from: 1982, at: 0.15, dur: 0.5, y: 400 })),
      { at: 'Power', trans: 'pop', ...shot((u, S) => ({ set: 'room', table: false, light: 'day', wall: '#f4efe4', move: { kind: 'push', amount: 0.5 }, cam: { target: [-0.31, 1.55, -2.3], dist: 1.6, height: 0.1 }, dof: 0.5, build: w => shelf(w, S, 'POWER DRENCHER') })) },
    ],
  },
  { // 37.08 "Then it gets a new name, the Super Soaker."
    start: 36.95, title: 'A New Name', trans: 'smack',
    shots: [
      shot({ set: 'room', light: 'day', wall: '#d8e8f4', move: 'push', cam: TWO({ dist: 4.0 }), dof: 0.4,
        actors: [act(L2, LONNIE, { pose: 'think', mood: 'think' }), act(R2, { ...LARAMI, face: -1 }, { pose: 'present', mood: 'smug', talk: true })] },
        (ctx, u, S) => say(ctx, S, 'A new *name*', { at: S.at('name') - 0.2, y: 360 })),
      { at: 'Super', trans: 'boom', ...shot((u, S) => ({ set: 'room', table: false, light: 'day', wall: '#f4efe4', move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: { target: [0, 1.3, -1.6], dist: 4.8, height: 0.2 }, dof: 0.35, flare: 0.8,
        build: w => shelf(w, S, 'SUPER SOAKER'), weather: { kind: 'petals', amount: 0.9, colors: ['#ffd43b', '#3f8fd8', '#5ad84a'] },
        actors: [act([0.35, 0, -1.4], { ...KID(1), face: -1 }, { pose: 'hold', mood: 'laugh', hold: soakerProp, react: [{ at: 0.05, kind: 'jump' }] })] })) },
    ],
  },
  { // 40.40 "In three years, Larami sells about 27 million of them."
    start: 40.3, title: 'About 27 Million', trans: 'pop',
    shots: [
      shot({ set: 'landscape', hills: 0.4, trees: 6, light: 'day', move: 'push', cam: { target: [0, 1.15, 0], dist: 5.0, height: 0.3 }, dof: 0.3,
        crowds: [{ center: [0, -4], size: [6, 3], n: 8, who: i => ({ ...KID(i + 2), s: 0.8 }) }],
        actors: [act([-0.7, 0, 0.2], KID(0), { pose: 'hold', mood: 'laugh', hold: soakerProp }), act([0.7, 0, 0.2], { ...KID(3), face: -1 }, { pose: 'hold', mood: 'laugh', hold: soakerProp })] },
        (ctx, u, S) => { T.spray(ctx, S, { from: [330, 1060], to: [760, 960], at: 0.3, arc: -150, width: 22 }); T.spray(ctx, S, { from: [760, 1060], to: [320, 980], at: 0.6, arc: -120, width: 22 }); }),
      { at: '27', trans: 'smack', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#5ad84a', '#3fb83a'] }); } },
    ],
  },
  { // 45.44 "A science experiment that soaked a whole generation."
    start: 45.35, title: 'A Soaked Generation', trans: 'smack',
    shots: [
      shot({ set: 'lab', light: 'day', move: 'push', cam: { target: [0.1, 1.35, 0.7], dist: 3.6, height: 0.2 }, dof: 0.4,
        actors: [act([0.3, 0, 0.9], { ...LONNIE_LAB, face: -1 }, { pose: 'hold', mood: 'smug', hold: soakerProp })] },
        (ctx, u, S) => say(ctx, S, 'A science *experiment*', { at: S.at('science') - 0.15, y: 360 })),
      { at: 'soaked', trans: 'smack', ...shot({ set: 'street', light: 'day', lit: 0, move: 'orbit', cam: { target: [0, 1.15, 0.2], dist: 5.2, height: 0.2, arc: 0.3 }, dof: 0.35,
        actors: [act([-0.8, 0, 0.1], KID(4), { pose: 'hold', mood: 'laugh', hold: soakerProp }), act([0, 0, 0.4], KID(2), { pose: 'cower', mood: 'laugh', react: [{ at: 0.2, kind: 'shake' }] }), act([0.8, 0, 0.1], { ...KID(1), face: -1 }, { pose: 'hold', mood: 'laugh', hold: soakerProp })] },
        (ctx, u, S) => { T.spray(ctx, S, { from: [250, 1040], to: [560, 960], at: 0.05, arc: -130, width: 22 }); T.spray(ctx, S, { from: [860, 1040], to: [560, 940], at: 0.25, arc: -110, width: 22 }); drips(ctx, S, 540, 860, 0.4); }) },
      { at: 'generation', trans: 'pop', ...shot({ ...BATH, move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: { target: [0, 1.4, -1.4], dist: 3.2, height: 0.1 }, dof: 0.4, build: TILES,
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'shrug', mood: 'deadpan', talk: true })] },
        (ctx, u, S) => drips(ctx, S, 540, 640, 0)) },
    ],
  },
  // 50.64 "Every legend has a beginning." — the loop: back to the bathroom tiles, exactly as the video starts
  T.loop({ shots: [shot({ ...BATH, move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: TILES, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] })] }, { start: 50.5, title: 'Super Soaker', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.98, type: 'zip', gain: 0.3 }, { t: 2.4, type: 'whoosh', gain: 0.45 }, { t: 2.5, type: 'honk', gain: 0.3 },
  { t: 2.9, type: 'squeak', gain: 0.3 }, { t: 4.55, type: 'zip', gain: 0.3 }, { t: 4.7, type: 'counter', gain: 0.3 }, { t: 5.95, type: 'pop', gain: 0.3 },
  { t: 8.3, type: 'boom', gain: 0.45 }, { t: 8.5, type: 'whoosh', gain: 0.35 },
  { t: 9.5, type: 'pop', gain: 0.3 }, { t: 10.6, type: 'hit', gain: 0.25 }, { t: 11.8, type: 'pop', gain: 0.35 }, { t: 11.95, type: 'ding', gain: 0.3 },
  { t: 12.95, type: 'zip', gain: 0.3 }, { t: 14.0, type: 'squeak', gain: 0.35 },
  { t: 16.35, type: 'whoosh', gain: 0.55 }, { t: 16.4, type: 'boom', gain: 0.35 }, { t: 17.4, type: 'slideup', gain: 0.3 }, { t: 18.35, type: 'whoosh', gain: 0.4 }, { t: 19.3, type: 'flop', gain: 0.35 },
  { t: 20.2, type: 'pop', gain: 0.25 }, { t: 20.7, type: 'ding', gain: 0.45 }, { t: 21.5, type: 'sparkle', gain: 0.35 },
  { t: 22.9, type: 'zip', gain: 0.3 }, { t: 23.5, type: 'boing', gain: 0.35 },
  { t: 25.1, type: 'slam', gain: 0.4 }, { t: 25.3, type: 'buzzer', gain: 0.3 }, { t: 26.4, type: 'slam', gain: 0.35 }, { t: 26.8, type: 'slam', gain: 0.3 }, { t: 28.1, type: 'hit', gain: 0.4 },
  { t: 29.4, type: 'whoosh', gain: 0.25 }, { t: 30.9, type: 'pop', gain: 0.3 }, { t: 31.9, type: 'cheer', gain: 0.35 }, { t: 32.0, type: 'ding', gain: 0.4 },
  { t: 33.0, type: 'zip', gain: 0.3 }, { t: 33.15, type: 'counter', gain: 0.3 }, { t: 35.5, type: 'pop', gain: 0.35 },
  { t: 37.0, type: 'whoosh', gain: 0.25 }, { t: 38.85, type: 'pop', gain: 0.45 }, { t: 39.0, type: 'sparkle', gain: 0.4 },
  { t: 40.35, type: 'whoosh', gain: 0.3 }, { t: 40.7, type: 'squeak', gain: 0.3 }, { t: 42.6, type: 'counter', gain: 0.4 }, { t: 43.6, type: 'coins', gain: 0.4 },
  { t: 45.4, type: 'zip', gain: 0.3 }, { t: 47.15, type: 'whoosh', gain: 0.4 }, { t: 47.5, type: 'honk', gain: 0.3 }, { t: 48.35, type: 'flop', gain: 0.3 },
  { t: 50.55, type: 'pop', gain: 0.3 }, { t: 50.9, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 124, root: 'A', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 2.85, mood: 'intro' }, { from: 2.85, to: 12.9, mood: 'groove' }, { from: 12.9, to: 16.3, mood: 'tense' },
    { from: 16.3, to: 22.85, mood: 'drive' }, { from: 22.85, to: 24.65, mood: 'groove' }, { from: 24.65, to: 28.0, mood: 'sad' },
    { from: 28.0, to: 32.95, mood: 'drive' }, { from: 32.95, to: 50.5, mood: 'triumph' }, { from: 50.5, to: 53.0, mood: 'groove' },
  ],
};
