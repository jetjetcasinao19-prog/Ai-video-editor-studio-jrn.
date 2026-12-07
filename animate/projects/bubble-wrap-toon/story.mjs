// "Bubble Wrap Was Meant for Your Walls" — 2.5D STICKMAN CARTOON remake of ../bubble-wrap-vox
// (the first short), on the same voice-over and word timings. Big-headed stickmen act in
// cel-shaded 3D sets, the host from the logo opens and closes it, and the last shot is
// the first shot again, so the replay loops: "…has a beginning." → "This was supposed to
// go on your walls."
// u = seconds since the shot's scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in bubble-wrap-vox): Alfred Fielding and Marc Chavannes
// sealed two shower curtains together in 1957 in Hawthorne, New Jersey, and tried to sell
// it as textured wallpaper, then as greenhouse insulation; they founded Sealed Air in
// 1960; IBM announced the 1401 in 1959 and became their first big customer (Sealed Air
// company history; Smithsonian Magazine).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../bubble-wrap-vox/story.mjs';
const { clamp, lerp, ease, tween, TAU, CAST, act, shot, say } = T;

export const meta = {
  title: 'Bubble Wrap Was Meant for Your Walls',
  slug: 'bubble-wrap-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 56.7,
  voice: '../bubble-wrap-vox/voice.mp3',
  seed: 23,
  hook: { text: 'This was meant for your *WALLS*', label: 'BUBBLE WRAP', y: 0.14 },
  brandKit: '',
  punch: ['walls.', 'Nobody', 'flopped', "didn't.", { word: 'fragile.', after: 38 }, 'perfect.'],
};

// ---- the cast ----
const FIELDING = { outfit: 'labcoat', shirt: '#3f8fd8', hair: 'side', hairColor: '#3a2a1a', glasses: 'square', mustache: 'thin' };
const MARC = { outfit: 'suit', coat: '#7a4a2a', tie: '#e8c34a', hair: 'bald', mustache: 'thick', hairColor: '#2a1c14', glasses: 'round' };
const MARKETER = { outfit: 'suit', coat: '#2a4a6a', tie: '#d8382a', hat: 'fedora', hatColor: '#5a4a3a', hair: 'short' };
const IBMER = (i = 0) => ({ outfit: 'suit', coat: '#1f3a7a', tie: '#f4f4f0', hair: ['side', 'buzz', 'short'][i % 3], hairColor: '#2a1c14', glasses: i % 2 ? 'square' : null });

// ---- textures ----
const bubbles = (S, key = 'bub', tint = 'rgba(205,232,245,0.9)') => T.tex(S, 'bubbles|' + key, 512, 512, (c, w, h, S2) => { c.fillStyle = '#e6f4fb'; c.fillRect(0, 0, w, h); S2.k.bubbleSheet(c, 0, 0, w, h, 26, { tint }); });
const wallpaper = S => T.tex(S, 'bubble-wallpaper', 2048, 1080, (c, w, h, S2) => {
  c.fillStyle = '#f2d9a8'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#e8c98a'; for (let x = 0; x < w; x += 96) c.fillRect(x, 0, 36, h); // pastel stripes under the bubbles
  S2.k.bubbleSheet(c, 0, 0, w, h, 19, { tint: 'rgba(225,240,250,0.55)' });
});
const curtain = (S, col, key) => T.tex(S, 'curtain|' + key, 256, 384, (c, w, h) => {
  c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.55)';
  for (let y = 20; y < h; y += 46) for (let x = 20 + (y % 92 ? 23 : 0); x < w; x += 46) { c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 6; for (let x = 30; x < w; x += 52) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6, h); c.stroke(); }
});
const panel = (S, key, kind) => T.tex(S, 'ibm|' + key, 256, 512, (c, w, h) => { // the 1401's cabinet fronts
  c.fillStyle = '#6f8faa'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b1612'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  if (kind === 'tape') for (const y of [130, 300]) { c.fillStyle = '#e8ecef'; c.beginPath(); c.arc(w / 2, y, 70, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3a3a3a'; c.beginPath(); c.arc(w / 2, y, 22, 0, TAU); c.fill(); }
  else { c.fillStyle = '#2a3a4a'; c.fillRect(30, 60, w - 60, 150); for (let i = 0; i < 24; i++) { c.fillStyle = ['#ffd43b', '#ff6a5a', '#7ad87a', '#e8ecef'][i % 4]; c.beginPath(); c.arc(50 + (i % 6) * 32, 90 + Math.floor(i / 6) * 34, 9, 0, TAU); c.fill(); } c.fillStyle = '#e8ecef'; c.font = '48px Luckiest'; c.textAlign = 'center'; c.fillText('IBM', w / 2, 330); }
});
// the Sealed Air office front (2.6 × 3.0 m): bricks, a blue door, two windows
const brick = S => T.tex(S, 'office-brick', 520, 600, (c, w, h) => {
  c.fillStyle = '#c9845a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,40,20,0.35)'; c.lineWidth = 4;
  for (let y = 0; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 30) % 2 ? 0 : 30; x < w; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 30); c.stroke(); } }
  c.lineWidth = 8; c.strokeStyle = '#1b1612';
  c.fillStyle = '#3f6a8a'; c.fillRect(w * 0.365, h * 0.52, w * 0.27, h * 0.48); c.strokeRect(w * 0.365, h * 0.52, w * 0.27, h * 0.48);
  c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(w * 0.6, h * 0.78, 7, 0, TAU); c.fill();
  for (const u of [0.18, 0.82]) { c.fillStyle = '#bfe0f0'; c.fillRect(w * (u - 0.095), h * 0.47, w * 0.19, h * 0.2); c.strokeRect(w * (u - 0.095), h * 0.47, w * 0.19, h * 0.2); c.beginPath(); c.moveTo(w * u, h * 0.47); c.lineTo(w * u, h * 0.67); c.stroke(); }
});
const fragileTex = S => T.sign(S, 'fragile', 'FRAGILE', { kind: 'paper', bg: '#c9965a', color: '#c4271f', w: 768, h: 300 });

// ---- 3D props ----
const bubbleWall = (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], wallpaper(S), { ink: 0 });
function computer(w, S, x = 0, z = -2.4, o = {}) { // the IBM 1401: a tape drive, the processor, a printer
  const wrap = o.wrap ?? 0, sh = o.shake ? Math.sin(S.t * 60) * 0.02 * o.shake : 0;
  const parts = [[-0.78, 0.6, 1.6, 'tape'], [0, 0.75, 1.35, 'cpu'], [0.78, 0.6, 1.1, 'cpu']];
  for (const [dx, wd, ht, kind] of parts) {
    w.box([x + dx + sh, 0, z], [wd, ht, 0.7], wrap > 0.5 ? '#cfe8f4' : '#6f8faa', { ink: 0.9, frontTex: wrap > 0.5 ? bubbles(S, 'wrap') : panel(S, kind, kind), top: wrap > 0.5 ? '#e6f4fb' : '#8aa6bc' });
  }
}
function greenhouse(w, S, x = 0, z = -2.6, o = {}) {
  const tx = bubbles(S, 'gh', 'rgba(210,240,250,0.7)'), wl = 3.2, h = 1.8;
  w.box([x, 0, z], [wl, h, 2.2], '#cfeaf2', { ink: 0.9, frontTex: tx, noTop: true });
  const L = [x - wl / 2, h], R = [x + wl / 2, h], Rg = [x, h + 0.9], zf = z + 1.1, zb = z - 1.1, uv = [[0, 1], [1, 1], [1, 0], [0, 0]];
  w.poly([[L[0], L[1], zf], [Rg[0], Rg[1], zf], [Rg[0], Rg[1], zb], [L[0], L[1], zb]], '#d8f0f6', { ink: 0.9, tex: tx, uv }); // the two roof slopes
  w.poly([[Rg[0], Rg[1], zf], [R[0], R[1], zf], [R[0], R[1], zb], [Rg[0], Rg[1], zb]], '#c8e6ee', { ink: 0.9, tex: tx, uv });
  w.poly([[L[0], L[1], zf], [R[0], R[1], zf], [Rg[0], Rg[1], zf]], '#e0f4f8', { ink: 0.9 }); // the gable
  for (let i = 0; i < 5; i++) { const px = x - 1.2 + i * 0.6; w.cone([px, 0, z + 1.4], 0.18, o.wilt ? 0.25 : 0.55, o.wilt ? '#8a7a3a' : '#4caa5a', { n: 6, ink: 0.8 }); }
}
function crates(w, S, n = 6, at = [0, -3]) {
  for (let i = 0; i < n; i++) { const x = at[0] - (n - 1) * 0.45 + i * 0.9, z = at[1] - (i % 2) * 0.5, hh = 0.7 + (i % 3) * 0.12; w.box([x, 0, z], [0.8, hh, 0.8], '#c9965a', { ink: 0.9, frontTex: i % 2 ? bubbles(S, 'crate') : fragileTex(S), top: '#d9a86a' }); }
}
// a hand holding a sheet of bubble wrap
const sheetProp = (c, a) => { c.save(); c.rotate(-a + 0.3); c.fillStyle = 'rgba(205,235,250,0.92)'; c.strokeStyle = '#1b1612'; c.lineWidth = 3; c.fillRect(-12, -70, 86, 96); c.strokeRect(-12, -70, 86, 96); c.strokeStyle = 'rgba(60,100,140,0.6)'; c.lineWidth = 2; for (let y = -58; y < 20; y += 16) for (let x = 0; x < 70; x += 16) { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.stroke(); } c.restore(); };

// ---- stage marks (the heads are big: two people stand ~0.9 m apart; a 9:16 frame is narrow) ----
const L2 = [-0.45, 0, 0.3], R2 = [0.45, 0, 0.3];
const TWO = (o = {}) => ({ target: [0, 1.2, 0.3], dist: 4.3, height: 0.15, ...o }); // a two-shot at the marks
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o }); // a head-and-shoulders close-up

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ set: 'room', table: false, light: 'day', move: { kind: 'snap', snapAt: 0.25, amount: 0.6 }, cam: { target: [0, 1.35, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: bubbleWall, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] });

export const scenes = [
  { // 0.00 "This was supposed to go on your walls." — three cuts in two seconds
    start: 0, title: 'Bubble Wrap',
    shots: [
      OPEN,
      { at: 'supposed', trans: 'smack', ...shot({ set: 'room', table: false, light: 'day', move: 'push', cam: CU(0.38, -1.6, { yaw: 0.2, amount: 0.4 }), dof: 0.45, build: bubbleWall,
        actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'shrug', mood: 'smug', talk: true, react: [{ at: 'go', kind: 'nod' }] })] }) },
      { at: 'walls', trans: 'pop', ...shot({ set: 'room', table: false, light: 'day', move: { kind: 'zoom', amount: 0.5 }, cam: { target: [-0.8, 1.9, -3.4], dist: 1.8, height: 0.0 }, dof: 0.2, build: bubbleWall }) },
    ],
  },
  { // 2.64 "Hawthorne, New Jersey."
    start: 2.45, title: 'Hawthorne', trans: 'smack',
    ...shot((u, S) => ({ set: 'street', light: 'day', move: 'crane', cam: { target: [0, 1.6, -4], dist: 7.5, height: 0.6 }, dof: 0.35, lit: 0,
      crowds: [{ center: [0, -6], size: [4, 8], n: 7, march: [0, 0.6], who: CAST.crowd }],
      build: w => w.card([0, 2.55 + 0.3 * (1 - ease.outBack(clamp(u / 0.4))), -3.0], [2.4, 0.62], T.sign(S, 'hawthorne', 'HAWTHORNE, N.J.', { kind: 'board', bg: '#2a6a4a', w: 1200, h: 310 }), { ink: 1 }) }),
      (ctx, u, S) => T.count(ctx, S, 1957, { from: 1900, at: S.at('Jersey') - 0.3, dur: 0.5, y: 820 })),
  },
  { // 4.66 "Two engineers, Alfred Fielding and Marc Chavannes,"
    start: 4.55, title: 'Two Engineers', trans: 'pop',
    shots: [
      shot({ set: 'workshop', move: 'push', cam: TWO(), dof: 0.4,
        actors: [act(L2, FIELDING, { pose: 'wave', mood: 'happy', enter: 'pop' }), act(R2, { ...MARC, face: -1 }, { pose: 'hips', mood: 'smug', enter: 'pop' })] }),
      { at: 'Alfred', trans: 'smack', ...shot({ set: 'workshop', move: 'push', cam: CU(-0.45, 0.3, { yaw: -0.15 }), dof: 0.5,
        actors: [act(L2, FIELDING, { pose: 'present', mood: 'happy', talk: true }), act(R2, { ...MARC, face: -1 }, { pose: 'hips', mood: 'smug' })],
        cards: [{ at: 0, name: 'Alfred Fielding', sub: 'engineer', from: 0.05, dur: 1.6 }] }) },
      { at: 'Marc', trans: 'smack', ...shot({ set: 'workshop', move: 'push', cam: CU(0.45, 0.3, { yaw: 0.15 }), dof: 0.5,
        actors: [act(L2, FIELDING, { pose: 'idle', mood: 'happy' }), act(R2, { ...MARC, face: -1 }, { pose: 'salute', mood: 'smug' })],
        cards: [{ at: 1, name: 'Marc Chavannes', sub: 'engineer', from: 0.05, dur: 1.8 }] }) },
    ],
  },
  { // 7.92 "heat-sealed two plastic shower curtains together."
    start: 7.8, title: 'Two Curtains', trans: 'smack',
    shots: [
      shot({ set: 'workshop', move: 'orbit', cam: TWO({ arc: 0.4 }), dof: 0.4,
        actors: [act(L2, FIELDING, { pose: 'hold', mood: 'determined', hold: T.props.sheet('#5ab0e0') }), act(R2, { ...MARC, face: -1 }, { pose: 'hold', mood: 'determined', hold: T.props.sheet('#f07a9a') })] }),
      { at: 'heat', trans: 'pop', ...shot((u, S) => { const iz = -1.95 + 0.7 * clamp((u - 0.15) / 1.6); return { set: 'workshop', move: { kind: 'snap', snapAt: 0.2, amount: 0.5 }, cam: { target: [0, 0.95, -1.6], dist: 2.3, height: 1.25 }, dof: 0.4,
        weather: { kind: 'sparks', amount: 0.7, from: [0.05, 1.05, iz] },
        build: w => { w.card([-0.28, 0.962, -1.6], [0.9, 0.75], curtain(S, '#5ab0e0', 'a'), { pitch: -Math.PI / 2, ink: 1 }); w.card([0.28, 0.968, -1.6], [0.9, 0.75], curtain(S, '#f07a9a', 'b'), { pitch: -Math.PI / 2, ink: 1 });
          w.box([0.05, 0.97, iz], [0.22, 0.12, 0.34], '#c4371f', { ink: 1, top: '#e85a3a' }); w.cyl([0.05, 1.09, iz], 0.03, 0.18, '#3a3a3a', { n: 5 }); w.lamp([0.05, 1.05, iz + 0.2], '#ff7a3a', { i: 0.5, r: 0.8, size: 0.3 }); },
        actors: [act([-0.55, 0, -2.45], FIELDING, { pose: 'point', mood: 'determined' }), act([0.6, 0, -2.45], { ...MARC, face: -1 }, { pose: 'hold', mood: 'wow' })] }; }) },
      { at: 'curtains', trans: 'smack', ...shot({ set: 'workshop', move: 'push', cam: TWO({ dist: 3.9 }), dof: 0.45,
        actors: [act(L2, FIELDING, { pose: 'cheer', mood: 'happy', react: [{ at: 'together', kind: 'jump' }] }), act(R2, { ...MARC, face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'together', kind: 'jump' }] })] }) },
    ],
  },
  { // 11.12 "Air gets trapped inside. Tiny bubbles."
    start: 11.0, title: 'Air, Trapped', trans: 'pop',
    shots: [
      shot((u, S) => ({ set: 'workshop', move: { kind: 'push', amount: 1.2 }, cam: { target: [0, 0.97, -1.6], dist: 1.3, height: 0.85 }, dof: 0.6,
        build: w => w.card([0, 0.965, -1.6], [1.7, 1.0], bubbles(S, 'macro'), { pitch: -Math.PI / 2, ink: 1 }) })),
      { at: 'Tiny', trans: 'smack', ...shot({ set: 'workshop', move: { kind: 'snap', snapAt: 0.1, amount: 0.4 }, cam: TWO({ dist: 3.9, target: [0, 1.25, 0.3] }), dof: 0.5,
        actors: [act(L2, FIELDING, { pose: 'cower', mood: 'wow', react: [{ at: 0.05, kind: 'jump' }] }), act(R2, { ...MARC, face: -1 }, { pose: 'beg', mood: 'surprised', react: [{ at: 0.1, kind: 'jump' }] })] }) },
    ],
  },
  { // 14.78 "Their big idea? Textured wallpaper."
    start: 14.6, title: 'Idea 1: Wallpaper', trans: 'circle',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.3, -1.6], dist: 4.6, height: 0.2 }, dof: 0.35, build: bubbleWall,
        actors: [act([-0.5, 0, -1.6], FIELDING, { pose: 'present', mood: 'happy', talk: true }), act([0.5, 0, -1.5], { ...MARC, face: -1 }, { pose: 'present', mood: 'smug' })] },
        (ctx, u, S) => say(ctx, S, 'Idea #1: *wallpaper*', { at: S.at('Textured') - 0.2, y: 380 })),
    ],
  },
  { // 17.92 "Nobody bought it."
    start: 17.8, title: 'Nobody Bought It', trans: 'smack',
    ...shot((u, S) => ({ set: 'street', light: 'day', lit: 0, move: 'pull', cam: { target: [-0.1, 1.3, -0.9], dist: 4.6, height: 0.3 }, dof: 0.35, look: 'cold',
      crowds: [{ center: [0.3, -2.8], size: [2.6, 0.8], n: 5, march: [1.1, 0], who: i => ({ ...CAST.crowd(i), emotion: 'deadpan' }) }],
      build: w => { w.box([-0.3, 0, -0.6], [1.5, 0.95, 0.6], '#c9965a', { ink: 1, frontTex: bubbles(S, 'stall'), top: '#d9a86a' });
        for (const sx of [-1, 1]) w.cyl([-0.3 + sx * 0.7, 0.95, -0.6], 0.04, 1.2, '#6a4a2a', { n: 5 });
        w.card([-0.3, 2.3, -0.6], [1.7, 0.55], T.sign(S, 'shop', 'BUBBLE WALLPAPER', { kind: 'plank', w: 1024, h: 330 }), { ink: 1 }); },
      actors: [act([-0.3, 0, -1.1], FIELDING, { pose: 'present', mood: 'sad', react: [{ at: 'bought', kind: 'flinch' }] }),
        act([1.3, 0, 0.2], { ...CAST.woman(1), face: -1 }, { mood: 'deadpan', walk: { to: [-1.6, 0, 0.2], at: 0, dur: 2.2 } })] })),
  },
  { // 19.24 "So they tried again. Greenhouse insulation."
    start: 19.1, title: 'Idea 2: Greenhouses', trans: 'pop',
    shots: [
      shot((u, S) => ({ set: 'landscape', hills: 0.5, trees: 5, light: 'day', move: 'push', cam: { target: [0, 1.5, -1.6], dist: 6.0, height: 0.4, yaw: 0.12 }, dof: 0.3,
        build: w => greenhouse(w, S, 0, -3.4),
        actors: [act([-0.62, 0, -0.4], FIELDING, { pose: 'point', mood: 'determined' }), act([0.62, 0, -0.4], { ...MARC, face: -1 }, { pose: 'fold', mood: 'determined' })] }),
        (ctx, u, S) => say(ctx, S, 'Idea #2: *greenhouses*', { at: S.at('Greenhouse') - 0.2, y: 380 })),
    ],
  },
  { // 22.70 "That flopped too."
    start: 22.55, title: 'It Flopped', trans: 'smack',
    ...shot((u, S) => ({ set: 'landscape', hills: 0.5, trees: 5, light: 'day', move: { kind: 'drop', amount: 0.8 }, cam: { target: [0, 1.35, -1.5], dist: 5.4, height: 0.5, yaw: -0.1 }, dof: 0.3, look: 'cold',
      weather: { kind: 'rain', amount: 1, wind: 0.3 }, build: w => greenhouse(w, S, 0, -3.4, { wilt: true }),
      actors: [act([-0.6, 0, -0.5], FIELDING, { pose: 'facepalm', mood: 'sad' }), act([0.6, 0, -0.5], { ...MARC, face: -1 }, { pose: 'shrug', mood: 'sad' })] })),
  },
  { // 24.38 "Most people would quit here. They didn't."
    start: 24.25, title: 'The Crossroads', trans: 'circle',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.35, -1.4], dist: 2.7, height: 0.1 }, dof: 0.4, build: bubbleWall,
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'shrug', mood: 'deadpan', talk: true, react: [{ at: 'quit', kind: 'nod' }] })] }),
      { at: "didn't", trans: 'boom', ...shot({ set: 'workshop', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: TWO({ dist: 3.9, target: [0, 1.25, 0.3], height: 0.0, yaw: 0.05 }), dof: 0.45, flare: 0.8,
        actors: [act(L2, FIELDING, { pose: 'fold', mood: 'determined' }), act(R2, { ...MARC, face: -1 }, { pose: 'fold', mood: 'determined' })] }) },
    ],
  },
  { // 27.46 "They started a company. Sealed Air."
    start: 27.35, title: 'Sealed Air', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'street', light: 'day', lit: 0, move: 'rise', cam: { target: [0, 1.8, -2.4], dist: 6.0, height: 0.2 }, dof: 0.3,
        build: w => { w.box([0, 0, -3.6], [2.6, 3.0, 1.2], '#c9845a', { ink: 1, top: '#8a3a2a', frontTex: brick(S) }); w.card([0, 2.55, -2.97], [2.4, 0.62], T.sign(S, 'sealedair', 'SEALED AIR', { kind: 'board', bg: '#c4371f' }), { ink: 1 }); },
        actors: [act([-0.6, 0, -1.4], FIELDING, { pose: 'cheer', mood: 'laugh', react: [{ at: 'Sealed', kind: 'jump' }] }), act([0.6, 0, -1.4], { ...MARC, face: -1 }, { pose: 'present', mood: 'happy' })] }),
        (ctx, u, S) => T.count(ctx, S, 1960, { from: 1957, at: S.at('Sealed') - 0.1, dur: 0.4, y: 430 })),
    ],
  },
  { // 30.68 "Then a marketer on their team spotted a problem."
    start: 30.55, title: 'A Problem Spotted', trans: 'pop',
    shots: [
      shot({ set: 'room', light: 'day', move: 'push', cam: { target: [0, 1.3, 0.6], dist: 3.0, height: 0.1 }, dof: 0.4,
        actors: [act('center', MARKETER, { pose: 'hold', mood: 'think', hold: T.props.paper })],
        cards: [{ at: 0, name: 'The marketer', sub: 'Sealed Air', from: 'marketer', dur: 1.6 }] }),
      { at: 'spotted', trans: 'smack', ...shot({ set: 'room', light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: { ...CU(0, 0.6, { dist: 2.3 }), roll: 0.08 }, dof: 0.5,
        actors: [act('center', MARKETER, { pose: 'pointUp', mood: 'wow', react: [{ at: 0.02, kind: 'jump' }] })] }) },
    ],
  },
  { // 33.72 "IBM was about to ship its new 1401 computer."
    start: 33.6, title: 'IBM 1401 · 1959', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'room', table: false, wall: '#cfd8de', light: 'day', move: 'orbit', cam: { target: [0, 1.15, -2.2], dist: 6.0, height: 0.3, arc: 0.5 }, dof: 0.3,
        build: w => computer(w, S, 0, -2.7),
        actors: [act([-0.8, 0, -1.4], IBMER(0), { pose: 'present', mood: 'smug' }), act([0.8, 0, -1.4], { ...IBMER(1), face: -1 }, { pose: 'fold', mood: 'smug' })] }),
        (ctx, u, S) => T.count(ctx, S, 1401, { from: 1000, at: S.at('1401') - 0.15, dur: 0.6, y: 520 })),
    ],
  },
  { // 37.86 "And computers were fragile, very fragile."
    start: 37.75, title: 'Fragile', trans: 'pop',
    shots: [
      shot((u, S) => ({ set: 'room', table: false, wall: '#cfd8de', light: 'day', move: 'handheld', cam: { target: [0, 1.1, -2.2], dist: 4.4, height: 0.3, roll: -0.06 }, dof: 0.35,
        build: w => computer(w, S, 0, -2.7, { shake: S.u > S.at('fragile') ? 1 : 0 }),
        actors: [act([0.55, 0, -1.3], { ...IBMER(2), face: -1 }, { pose: 'cower', mood: 'scared' })], hits: ['fragile'] })),
      { at: 'very', trans: 'smack', ...shot((u, S) => ({ set: 'room', table: false, light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.5 }, cam: { target: [0, 0.5, -1.2], dist: 3.6, height: 0.25, roll: 0.12 }, dof: 0.4, look: 'warm',
        build: w => w.box([0, 0, -1.2], [1.0, 0.75, 0.8], '#c9965a', { ink: 1, frontTex: fragileTex(S), top: '#d9a86a' }), hits: [0.05, 'fragile.'] })) },
    ],
  },
  { // 41.94 "The bubbles were perfect."
    start: 41.45, title: 'The Perfect Fit', trans: 'boom',
    ...shot((u, S) => ({ set: 'room', table: false, wall: '#cfd8de', light: 'day', move: 'push', cam: { target: [0, 1.15, -2.1], dist: 6.2, height: 0.3 }, dof: 0.3, flare: 0.8, weather: { kind: 'petals', amount: 0.5 },
      build: w => computer(w, S, 0, -2.7, { wrap: 1 }),
      actors: [act([-0.8, 0, -1.35], FIELDING, { pose: 'cheer', mood: 'laugh', react: [{ at: 'perfect', kind: 'jump' }] }), act([0.8, 0, -1.35], { ...MARKETER, face: -1 }, { pose: 'present', mood: 'smug' })] })),
  },
  { // 44.06 "IBM became their first big customer."
    start: 43.95, title: 'First Big Customer', trans: 'smack',
    shots: [
      shot({ set: 'room', light: 'day', move: 'push', cam: { target: [0, 1.25, 0.5], dist: 3.4, height: 0.1 }, dof: 0.4,
        actors: [act([-0.45, 0, 0.5], FIELDING, { pose: 'halt', mood: 'happy' }), act([0.45, 0, 0.5], { ...IBMER(0), face: -1 }, { pose: 'halt', mood: 'happy' })] },
        (ctx, u, S) => say(ctx, S, 'First big *customer*', { at: S.at('customer') - 0.4, y: 380 })),
    ],
  },
  { // 46.84 "Today you know it as bubble wrap,"
    start: 46.7, title: 'Today', trans: 'pop',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.35, -1.4], dist: 2.6, height: 0.1 }, dof: 0.4, build: bubbleWall,
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'hold', mood: 'happy', talk: true, hold: sheetProp, react: [{ at: 'bubble', kind: 'jump' }] })] }),
    ],
  },
  { // 49.28 "a failed wallpaper that now protects packages all over the world."
    start: 49.2, title: 'All Over the World', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'harbor', light: 'day', move: 'rise', cam: { target: [0, 1.3, -2.8], dist: 6.4, height: 0.5 }, dof: 0.3,
        build: w => crates(w, S, 5, [0, -3.4]),
        actors: [act([-0.65, 0, -1.6], CAST.worker(0), { pose: 'hold', mood: 'happy', hold: T.props.paper }), act([0.65, 0, -1.6], { ...CAST.worker(2), face: -1 }, { pose: 'present', mood: 'happy' })] })),
      { at: 'packages', trans: 'boom', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t }); } },
      { at: 'world', trans: 'smack', ...shot({ set: 'city', light: 'day', move: 'pull', cam: { target: [0, 1.3, 0.2], dist: 4.4, height: 0.5 }, dof: 0.25, flare: 0.8,
        actors: [act('center', CAST.host, { pose: 'present', mood: 'smug', talk: true })] }) },
    ],
  },
  // 54.52 "Every legend has a beginning." — the loop: back to the bubble wall, exactly as the video starts
  T.loop({ shots: [shot({ set: 'room', table: false, light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: bubbleWall, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] })] }, { start: 54.4, title: 'Bubble Wrap', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.62, type: 'zip', gain: 0.3 }, { t: 1.72, type: 'pop', gain: 0.45 }, { t: 1.85, type: 'squeak', gain: 0.4 },
  { t: 2.6, type: 'slideup', gain: 0.3 }, { t: 5.0, type: 'pop', gain: 0.3 }, { t: 5.3, type: 'pop', gain: 0.3 },
  { t: 9.95, type: 'sizzle', gain: 0.5 }, { t: 10.3, type: 'honk', gain: 0.3 },
  { t: 11.6, type: 'squeak', gain: 0.3 }, { t: 12.1, type: 'squeak', gain: 0.25, pitch: 1.2 }, { t: 13.2, type: 'boing', gain: 0.35 },
  { t: 16.15, type: 'ding', gain: 0.35 }, { t: 18.3, type: 'slidedown', gain: 0.4 }, { t: 18.6, type: 'buzzer', gain: 0.25 },
  { t: 21.1, type: 'ding', gain: 0.3 }, { t: 22.8, type: 'flop', gain: 0.45 }, { t: 23.2, type: 'slidedown', gain: 0.35 },
  { t: 26.4, type: 'hit', gain: 0.4 }, { t: 29.2, type: 'cheer', gain: 0.25 }, { t: 29.3, type: 'ding', gain: 0.35 },
  { t: 32.55, type: 'honk', gain: 0.35 }, { t: 35.4, type: 'counter', gain: 0.35 },
  { t: 38.6, type: 'crack', gain: 0.4 }, { t: 40.3, type: 'glass', gain: 0.35 }, { t: 40.35, type: 'boing', gain: 0.3 },
  { t: 42.8, type: 'sparkle', gain: 0.4 }, { t: 43.0, type: 'cheer', gain: 0.25 }, { t: 45.7, type: 'coins', gain: 0.4 },
  { t: 47.6, type: 'squeak', gain: 0.3 }, { t: 47.9, type: 'pop', gain: 0.35 }, { t: 48.2, type: 'pop', gain: 0.3, pitch: 1.2 },
  { t: 49.5, type: 'zip', gain: 0.3 }, { t: 52.6, type: 'slideup', gain: 0.3 },
  { t: 55.0, type: 'pop', gain: 0.3 }, { t: 55.3, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 120, root: 'F', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 17.8, mood: 'groove' }, { from: 17.8, to: 24.3, mood: 'sad' },
    { from: 24.3, to: 30.5, mood: 'drive' }, { from: 30.5, to: 41.4, mood: 'tense' }, { from: 41.4, to: 54.4, mood: 'triumph' }, { from: 54.4, to: 56.7, mood: 'groove' },
  ],
};
