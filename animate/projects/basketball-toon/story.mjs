// "Basketball Started With Peach Baskets" — 2.5D STICKMAN CARTOON remake of ../basketball-vox
// (the seventh short), on the same voice-over and word timings. The host drops a ball into a
// peach basket, snow buries Springfield, a boss hands James Naismith an impossible job, he
// nails two peach baskets ten feet up, writes 13 rules, the first game ends 1–0, a janitor
// climbs a ladder after every basket — and today the whole planet plays. The last shot is the
// first shot again: "…has a beginning." → "Basketball started with two peach baskets."
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in basketball-vox): James Naismith, a Canadian (born in
// Almonte, Ontario), taught at the YMCA training school in Springfield, Massachusetts; he
// nailed two peach baskets 10 feet up, wrote 13 rules, and the first game was played on
// 21 December 1891, nine a side, ending 1–0; a janitor fetched the ball with a ladder
// (Naismith Memorial Basketball Hall of Fame).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../basketball-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'Basketball Started With Peach Baskets',
  slug: 'basketball-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 53.0,
  voice: '../basketball-vox/voice.mp3',
  seed: 71,
  hook: { text: 'Basketball started with *PEACH BASKETS*', label: 'BASKETBALL', y: 0.14 },
  brandKit: '',
  punch: ['baskets.', 'Canadian.', 'rules.', 'nothing.', 'ladder', 'Earth.'],
};

// ---- the cast ----
const NAISMITH = { outfit: 'suit', coat: '#3a4a3a', shirt: '#f4efe4', tie: '#c4371f', hair: 'side', hairColor: '#3a2a1a', mustache: 'thick', skin: 'white' };
const BOSS = { outfit: 'suit', coat: '#26221e', shirt: '#f4efe4', tie: '#4a8ad8', hair: 'bald', hairColor: '#6a6a6a', mustache: 'handlebar', glasses: 'round', skin: 'white' };
const JANITOR = { outfit: 'apron', coat: '#5a6a7a', shirt: '#e8dcc0', hat: 'cap', hatColor: '#3a4a5a', mustache: 'thick', hairColor: '#8a8a8a' };
const GYMKID = i => ({ outfit: 'tee', coat: ['#c4371f', '#f4efe4', '#c4371f', '#f4efe4', '#c4371f'][i % 5], hair: ['short', 'side', 'buzz', 'curly', 'spiky'][i % 5], hairColor: ['#3a2a1a', '#8a5a2a', '#1b1612', '#c07a2a', '#3a2a1a'][i % 5], skin: ['white', 'light', 'tan', 'white', 'brown'][i % 5] });
const RED = i => ({ ...GYMKID(i), coat: '#c4371f' }), WHITE = i => ({ ...GYMKID(i + 1), coat: '#f4efe4' });

// ---- 2D drawings ----
function peachBasket(c, f = {}) { // a woven peach basket, open side up, bottom at (0, 0), ~220 px wide; f.ball: a ball sits in it
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  if (f.ball) { c.save(); c.translate(0, -150); ball(c, 70); c.restore(); }
  c.fillStyle = '#c8924a'; c.beginPath(); c.moveTo(-110, -150); c.lineTo(110, -150); c.lineTo(80, 0); c.lineTo(-80, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(90,50,20,0.7)'; c.lineWidth = 4; for (let i = 1; i < 5; i++) { const y = -i * 30, k = (150 + y) / 150; c.beginPath(); c.moveTo(-80 - 30 * (1 - k) - 0, y); c.lineTo(80 + 30 * (1 - k), y); c.stroke(); }
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 30, -150); c.lineTo(i * 22, 0); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 8; c.fillStyle = '#a8742a'; c.beginPath(); c.ellipse(0, -150, 112, 20, 0, 0, TAU); c.fill(); c.stroke();
  if (f.ball) { c.save(); c.beginPath(); c.ellipse(0, -150, 104, 14, 0, Math.PI, TAU); c.clip(); c.translate(0, -150); ball(c, 70); c.restore(); }
  c.restore();
}
function ball(c, r = 40) { // the 1891 ball: a brown leather soccer ball with laces
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, r * 0.1);
  c.fillStyle = '#b5763e'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.strokeStyle = 'rgba(60,30,10,0.6)'; c.lineWidth = Math.max(2, r * 0.06);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r, -r * 0.6 + i * r * 0.6); c.quadraticCurveTo(0, -r * 0.2 + i * r * 0.6, r, -r * 0.6 + i * r * 0.6); c.stroke(); }
  c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); c.restore();
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.42, r * 0.26, r * 0.14, -0.6, 0, TAU); c.fill(); c.restore();
}
function ladder(c, h = 520) { // a wooden step ladder, feet at (0, 0)
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7; c.fillStyle = '#c8924a';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 70, 0); c.lineTo(s * 40, -h); c.lineTo(s * 40 + s * 16, -h); c.lineTo(s * 70 + s * 16, 0); c.closePath(); c.fill(); c.stroke(); }
  for (let i = 1; i < 6; i++) { const y = -i * h / 6, x = 70 - 30 * i / 6 + 8; c.fillRect(-x, y - 8, 2 * x, 16); c.strokeRect(-x, y - 8, 2 * x, 16); }
  c.restore();
}
function mapleLeaf(c, r = 80, col = '#d8281c') {
  c.save(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
  const pts = [[0, -1], [0.18, -0.62], [0.42, -0.72], [0.36, -0.34], [0.78, -0.48], [0.66, -0.18], [0.92, -0.02], [0.5, 0.18], [0.56, 0.42], [0.1, 0.32], [0.06, 0.72], [-0.06, 0.72], [-0.1, 0.32], [-0.56, 0.42], [-0.5, 0.18], [-0.92, -0.02], [-0.66, -0.18], [-0.78, -0.48], [-0.36, -0.34], [-0.42, -0.72], [-0.18, -0.62]];
  pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath(); c.fill(); c.stroke(); c.restore();
}
const ballProp = (c, a) => { c.save(); c.translate(30, -30); ball(c, 34); c.restore(); };
const hammerProp = (c, a) => { c.save(); c.rotate(-0.5); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#8a5a32'; c.fillRect(-5, -90, 10, 96); c.strokeRect(-5, -90, 10, 96); c.fillStyle = '#6a6a72'; c.fillRect(-24, -104, 48, 22); c.strokeRect(-24, -104, 48, 22); c.restore(); };
const rulesProp = (c, a) => { c.save(); c.rotate(0.06); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#fbf6ea'; c.fillRect(-6, -128, 92, 132); c.strokeRect(-6, -128, 92, 132);
  c.fillStyle = INK; c.font = '15px Luckiest'; c.textAlign = 'center'; c.fillText('13 RULES', 40, -108); c.fillStyle = 'rgba(27,22,18,0.6)'; for (let i = 0; i < 7; i++) c.fillRect(6, -94 + i * 13, 64 - (i % 3) * 10, 4); c.restore(); };

// a scoreboard card: RED 1 – 0 WHITE (the 1–0 pops in on "One")
function scoreboard(ctx, S, at) {
  const u = S.u - at, k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 720); ctx.scale(k, k); ctx.rotate(-0.03);
  ctx.fillStyle = '#26221e'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-430, -260, 860, 520, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a342c'; ctx.beginPath(); ctx.roundRect(-400, -230, 860 - 60, 460, 20); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '64px Luckiest'; ctx.fillStyle = '#ff6a4a'; ctx.fillText('RED', -220, -150); ctx.fillStyle = '#fbf6ea'; ctx.fillText('WHITE', 220, -150);
  const on = S.u > S.at('One') - 0.05; ctx.font = '250px Luckiest'; ctx.fillStyle = on ? '#ffd43b' : '#5a5248';
  ctx.fillText(on ? '1' : '?', -220, 40); ctx.fillText(on ? '0' : '?', 220, 40); ctx.fillStyle = '#fbf6ea'; ctx.fillText('–', 0, 30);
  ctx.font = '40px Luckiest'; ctx.fillStyle = '#c8bfa8'; ctx.fillText('DEC 21, 1891', 0, 200); ctx.restore();
}
// a page from a desk calendar: DECEMBER 21, 1891
function calendarPage(ctx, S, at) {
  const u = S.u - at, k = ease.outBack(clamp(u / 0.35)); if (u < 0) return; ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); ctx.rotate(0.05);
  ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-230, -250, 460, 500, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c4371f'; ctx.beginPath(); ctx.roundRect(-230, -250, 460, 120, [22, 22, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fbf6ea'; ctx.font = '62px Luckiest'; ctx.fillText('DECEMBER', 0, -190);
  ctx.fillStyle = INK; ctx.font = '230px Luckiest'; ctx.fillText('21', 0, 30); ctx.font = '60px Luckiest'; ctx.fillText('1891', 0, 190); ctx.restore();
}

// ---- textures ----
const gymTex = S => T.tex(S, 'gym-1891', 2048, 1080, (c, w, h) => { // a brick gym wall under a wooden running track with a rail
  c.fillStyle = '#b8643a'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(80,30,10,0.45)'; c.lineWidth = 5; for (let y = 0; y < h; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 46) % 2 ? 0 : 60; x < w; x += 120) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 46); c.stroke(); } }
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h * 0.26); // the track's face
  c.fillStyle = '#8a5a32'; c.fillRect(0, h * 0.26, w, 26); c.fillRect(0, h * 0.08, w, 18);
  for (let x = 20; x < w; x += 70) { c.fillRect(x, h * 0.08, 12, h * 0.18); }
  c.fillStyle = '#cfe2ee'; for (const x of [260, 900, 1540]) { c.fillRect(x, h * 0.42, 240, 300); c.strokeStyle = '#5a3a22'; c.lineWidth = 14; c.strokeRect(x, h * 0.42, 240, 300); c.beginPath(); c.moveTo(x + 120, h * 0.42); c.lineTo(x + 120, h * 0.42 + 300); c.moveTo(x, h * 0.42 + 150); c.lineTo(x + 240, h * 0.42 + 150); c.stroke();
    c.fillStyle = '#fbfbff'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(x + 15 + ((i * 67) % 210), h * 0.42 + 15 + ((i * 113) % 270), 6, 0, TAU); c.fill(); } c.fillStyle = '#cfe2ee'; }
});
const canadaTex = S => T.tex(S, 'canada-card', 1024, 640, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8281c'; c.fillRect(0, 0, w * 0.25, h); c.fillRect(w * 0.75, 0, w * 0.25, h); c.save(); c.translate(w / 2, h / 2 + 10); mapleLeaf(c, 200); c.restore(); c.strokeStyle = INK; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); });
const ymcaSign = S => T.sign(S, 'ymca-1891', 'YMCA TRAINING SCHOOL', { kind: 'wood', w: 1024, h: 200 });

// ---- 3D props ----
const GYMWALL = (w, S) => w.card([0, 2.2, -3.42], [11, 4.4], gymTex(S), { ink: 0 });
const BASKET_Y = 3.05, HX = 1.25; // ten feet; the hoops stand ±1.25 m from the middle
function hoop(w, x, z = -3.2, f = {}) { w.actor([x, BASKET_Y - 0.62, z], c => peachBasket(c, f), { h: 0.62 }); }
function gym(w, S, f = {}) { GYMWALL(w, S); if (f.baskets !== false) { hoop(w, -HX, -3.2, { ball: f.ballIn }); hoop(w, HX, -3.2); } }
function tenFeet(w, x, z = -3.1) { w.box([x, 0, z], [0.05, BASKET_Y, 0.05], '#ffd43b', { ink: 1 }); for (const y of [0, BASKET_Y - 0.04]) w.box([x - 0.15, y, z], [0.3, 0.05, 0.05], '#ffd43b', { ink: 1 }); }

// ---- stage marks and cameras ----
const GYM = { set: 'room', table: false, light: 'day', floor: '#c8924a' };
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o });

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot((u, S) => ({ ...GYM, move: { kind: 'snap', snapAt: 0.25, amount: 0.35 }, cam: { target: [0, 1.2, -1.6], dist: 4.0, height: 0.15, yaw: 0.08 }, dof: 0.3,
  build: w => { GYMWALL(w, S); w.actor([-0.35, 0, -1.2], c => peachBasket(c, { ball: u > 1.05 }), { h: 0.85 }); if (u > 0.55 && u < 1.05) { const k = (u - 0.55) / 0.5; w.actor([-0.35, 1.8 - 1.2 * k * k, -1.2], c => ball(c, 60), { h: 0.3 }); } },
  actors: [act([0.35, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] }));

export const scenes = [
  { // 0.02 "Basketball started with two peach baskets."
    start: 0, title: 'Basketball',
    shots: [
      OPEN,
      { at: 'two', trans: 'smack', ...shot({ ...GYM, move: 'push', cam: { target: [0, 0.75, -1.4], dist: 2.9, height: 0.35 }, dof: 0.5,
        build: (w, S) => { GYMWALL(w, S); w.actor([-0.45, 0, -1.4], c => peachBasket(c), { h: 0.55 }); w.actor([0.45, 0, -1.4], c => peachBasket(c), { h: 0.55 }); } },
        (ctx, u, S) => { T.count(ctx, S, 2, { from: 0, at: 0.05, dur: 0.3, y: 560, size: 200 }); }) },
    ],
  },
  { // 4.42 "Springfield, Massachusetts."
    start: 4.3, title: 'Springfield, Mass.', trans: 'boom',
    ...shot({ set: 'street', light: 'day', lit: 0, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.6, -0.8], dist: 5.6, height: 0.5 }, dof: 0.3,
      weather: { kind: 'snow', amount: 1.2 },
      build: (w, S) => { w.box([-0.4, 0, -2.6], [0.12, 2.2, 0.12], '#5a3a22', { ink: 1 }); w.card([-0.1, 2.4, -2.5], [1.9, 0.37], ymcaSign(S), { ink: 1 }); },
      actors: [act([0.6, 0, -1.2], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] },
      (ctx, u, S) => say(ctx, S, '*Springfield*, Mass.', { at: 0.05, y: 360 })),
  },
  { // 6.30 "It's winter. Too cold to play outside."
    start: 6.2, title: "It's Winter", trans: 'smack',
    shots: [
      shot({ set: 'landscape', hills: 0.5, trees: 6, light: 'day', move: 'handheld', cam: { target: [0, 1.2, -1], dist: 5.0, height: 0.4 }, dof: 0.3,
        weather: { kind: 'snow', amount: 2.2 },
        actors: [act([-0.5, 0, -1.2], GYMKID(0), { pose: 'cower', mood: 'scared' }), act([0.5, 0, -1.2], { ...GYMKID(3), face: -1 }, { pose: 'cower', mood: 'worried' })] },
        (ctx, u, S) => say(ctx, S, "It's *winter*", { at: 0.05, y: 360 })),
      { at: 'cold', trans: 'pop', ...shot({ set: 'landscape', hills: 0.5, trees: 6, light: 'day', move: { kind: 'snap', snapAt: 0.1, amount: 0.45 }, cam: CU(0, -1.2, { dist: 3.0 }), dof: 0.5,
        weather: { kind: 'snow', amount: 2.6 },
        actors: [act([0, 0, -1.2], { ...GYMKID(1), hat: 'beanie', hatColor: '#4a8ad8' }, { pose: 'cower', mood: 'tired', react: [{ at: 'outside', kind: 'shake' }] })] },
        (ctx, u, S) => T.stamp(ctx, S, 'TOO COLD', { at: S.at('outside') - 0.1, y: 560, rot: -0.1 })) },
    ],
  },
  { // 9.50 "A young gym teacher, James Naismith, gets a challenge from his boss."
    start: 9.4, title: 'James Naismith', trans: 'smack',
    shots: [
      shot({ ...GYM, move: 'push', cam: { target: [0, 1.3, -1.6], dist: 3.6, height: 0.2 }, dof: 0.45, build: (w, S) => gym(w, S, { baskets: false }),
        actors: [act([0, 0, -1.6], NAISMITH, { pose: 'hips', mood: 'happy', react: [{ at: 'James', kind: 'nod' }] })],
        cards: [{ at: 0, name: 'James Naismith', sub: 'gym teacher · 1891', from: 'James', dur: 1.6 }] }),
      { at: 'challenge', trans: 'smack', ...shot({ ...GYM, move: { kind: 'snap', snapAt: 0.35, amount: 0.4 }, cam: { target: [0, 1.25, -1.5], dist: 5.0, height: 0.15 }, dof: 0.4, build: (w, S) => gym(w, S, { baskets: false }),
        actors: [act([-0.45, 0, -1.5], NAISMITH, { pose: 'idle', mood: 'surprised' }), act([0.45, 0, -1.5], { ...BOSS, face: -1 }, { pose: 'point', mood: 'smug', talk: true, react: [{ at: 'boss', kind: 'nod' }] })] }) },
    ],
  },
  { // 14.10 "Invent an indoor game to keep his students active."
    start: 13.95, title: 'The Challenge', trans: 'smack',
    shots: [
      shot({ ...GYM, move: 'push', cam: CU(0.1, -1.5, { dist: 2.9 }), dof: 0.5, build: (w, S) => gym(w, S, { baskets: false }),
        actors: [act([0.1, 0, -1.5], { ...BOSS, face: -1 }, { pose: 'raise', mood: 'angry', talk: true })] },
        (ctx, u, S) => say(ctx, S, 'Invent an *indoor game*', { at: S.at('indoor') - 0.25, y: 360 })),
      { at: 'students', trans: 'boom', ...shot((u, S) => ({ ...GYM, move: 'handheld', cam: { target: [0, 1.15, -1.2], dist: 5.8, height: 0.35, roll: 0.04 }, dof: 0.35,
        build: w => { gym(w, S, { baskets: false }); const x = lerp(-1.6, 1.6, (u * 0.9) % 1), y = Math.abs(Math.sin(u * 7)) * 0.8; w.actor([x, y, -0.8], c => ball(c, 60), { h: 0.24 }); },
        actors: [act([-0.68, 0, -1.6], RED(0), { pose: 'cheer', mood: 'laugh' }), act([-0.23, 0, -1.9], WHITE(1), { pose: 'march', mood: 'happy' }), act([0.23, 0, -1.9], RED(2), { pose: 'wave', mood: 'laugh' }), act([0.68, 0, -1.6], { ...WHITE(3), face: -1 }, { pose: 'cheer', mood: 'wow' })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'BOUNCING OFF THE WALLS', { at: 0.15, y: 520, size: 66, rot: 0.06 })) },
    ],
  },
  { // 17.58 "Fun fact, Naismith wasn't even American. He was Canadian."
    start: 17.45, title: 'Fun Fact', trans: 'pop',
    shots: [
      { draw(ctx, u, S) { T.screen(ctx, S, OLD.scenes, { t: S.t, pose: 'present', mood: 'smug', talk: true, key: 'funfact' }); say(ctx, S, '*Fun* fact', { at: 0.05, y: 330 }); } },
      { at: 'American', trans: 'smack', ...shot({ ...GYM, move: { kind: 'push', amount: 0.5 }, cam: CU(0, -1.5, { dist: 2.9 }), dof: 0.5, build: (w, S) => gym(w, S, { baskets: false }),
        actors: [act([0, 0, -1.5], NAISMITH, { pose: 'shrug', mood: 'confused' })] },
        (ctx, u, S) => T.stamp(ctx, S, 'NOT AMERICAN', { at: 0.1, y: 520, size: 96, rot: -0.1 })) },
      { at: 'Canadian', trans: 'boom', ...shot({ ...GYM, wall: '#f4efe4', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: { target: [0, 1.55, -1.6], dist: 3.8, height: 0.1 }, dof: 0.45, flare: 0.8,
        weather: { kind: 'leaves', amount: 0.8 },
        build: (w, S) => w.card([0, 2.15, -3.3], [2.6, 1.62], canadaTex(S), { ink: 1 }),
        actors: [act([0, 0, -1.6], { ...NAISMITH, hat: 'beanie', hatColor: '#d8281c' }, { pose: 'salute', mood: 'happy' })] },
        (ctx, u, S) => say(ctx, S, 'He was *Canadian*', { at: 0, y: 360 })) },
    ],
  },
  { // 21.90 "He grabs a soccer ball."
    start: 21.65, title: 'A Soccer Ball', trans: 'smack',
    ...shot({ ...GYM, move: { kind: 'snap', snapAt: 0.25, amount: 0.45 }, cam: CU(0, -1.5, { dist: 3.4 }), dof: 0.5, build: (w, S) => gym(w, S, { baskets: false }),
      actors: [act([-0.3, 0, -1.5], NAISMITH, { pose: 'hold', mood: 'determined', hold: ballProp, react: [{ at: 'soccer', kind: 'nod' }] })] },
      (ctx, u, S) => say(ctx, S, 'A *soccer* ball', { at: S.at('soccer') - 0.2, y: 360 })),
  },
  { // 23.46 "He nails two peach baskets ten feet up."
    start: 23.2, title: 'Ten Feet Up', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...GYM, move: 'push', cam: { target: [-0.8, 2.3, -2.4], dist: 4.4, height: 0.25, yaw: -0.12 }, dof: 0.35,
        build: w => { gym(w, S, { baskets: false }); hoop(w, -HX, -3.2); w.actor([-0.65, 0, -2.6], c => ladder(c, 640), { h: 1.75 }); },
        actors: [act([-0.65, 1.2, -2.75], { ...NAISMITH, face: -1 }, { pose: 'hold', mood: 'determined', hold: hammerProp })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'BANG!', { at: 0.3, y: 520, x: 380, size: 100, rot: -0.2 })),
      { at: 'ten', trans: 'pop', ...shot({ ...GYM, move: { kind: 'pull', amount: 0.3 }, cam: { target: [-0.6, 1.6, -1.6], dist: 6.6, height: 0.1 }, dof: 0.2, build: (w, S) => { gym(w, S); tenFeet(w, -HX + 0.4); },
        actors: [act([-0.1, 0, -1.6], NAISMITH, { pose: 'pointUp', mood: 'smug' })] },
        (ctx, u, S) => { T.count(ctx, S, 10, { from: 0, at: 0.05, dur: 0.4, y: 420, size: 150, suffix: ' FEET' });
        }) },
    ],
  },
  { // 26.24 "He writes 13 rules."
    start: 26.0, title: 'Thirteen Rules', trans: 'smack',
    ...shot({ ...GYM, wall: '#e8dcc0', move: 'push', cam: { target: [0, 1.4, -1.5], dist: 3.0, height: 0.15 }, dof: 0.5,
      build: (w, S) => { w.box([0, 0, -1.2], [1.4, 0.78, 0.7], '#6a4428', { ink: 1, top: '#8a5a32' }); for (let i = 0; i < 3; i++) w.box([0.3, 0.78 + i * 0.02, -1.1], [0.36, 0.02, 0.26], '#fbf6ea', { ink: 0.6 }); },
      actors: [act([-0.2, 0, -1.8], NAISMITH, { pose: 'hold', mood: 'smug', hold: rulesProp, react: [{ at: 'rules', kind: 'nod' }] })] },
      (ctx, u, S) => T.count(ctx, S, 13, { from: 1, at: S.at('13') - 0.15, dur: 0.6, y: 420, size: 200, suffix: ' RULES' })),
  },
  { // 28.52 "Then the class plays the very first game. December 21st."
    start: 28.35, title: 'The First Game', trans: 'boom',
    shots: [
      shot((u, S) => ({ ...GYM, move: 'handheld', cam: { target: [0, 1.5, -1.6], dist: 6.8, height: 0.35 }, dof: 0.25, flare: 0.6,
        build: w => { gym(w, S); const p = (u * 0.7) % 1, x = lerp(1.8, -1.8, p), y = 0.9 + Math.sin(p * Math.PI) * 1.6; w.actor([x, y, -1.4], c => ball(c, 60), { h: 0.24 }); },
        actors: [act([-0.8, 0, -1.5], RED(0), { pose: 'raise', mood: 'happy' }), act([-0.27, 0, -1.8], WHITE(1), { pose: 'raise', mood: 'determined' }), act([0.27, 0, -1.8], RED(2), { pose: 'point', mood: 'laugh' }), act([0.8, 0, -1.5], { ...WHITE(3), face: -1 }, { pose: 'cheer', mood: 'wow' })] }),
        (ctx, u, S) => say(ctx, S, 'The very *first game*', { at: S.at('first') - 0.3, y: 360 })),
      { at: 'December', trans: 'pop', draw(ctx, u, S) {
        ctx.fillStyle = '#c4371f'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 900); ctx.rotate(u * 0.25); ctx.fillStyle = '#d8483a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        calendarPage(ctx, S, 0);
      } },
    ],
  },
  { // 33.32 "Nine players a side."
    start: 33.2, title: 'Nine a Side', trans: 'smack',
    ...shot({ ...GYM, move: { kind: 'pull', amount: 0.4 }, cam: { target: [0, 1.2, -1.6], dist: 6.6, height: 0.5 }, dof: 0.2, build: (w, S) => gym(w, S),
      crowds: [{ center: [-0.85, -2.2], size: [1.1, 1.4], n: 9, who: i => RED(i) }, { center: [0.85, -2.2], size: [1.1, 1.4], n: 9, who: i => ({ ...WHITE(i), face: -1 }) }] },
      (ctx, u, S) => { T.count(ctx, S, 9, { from: 0, at: 0.05, dur: 0.4, y: 420, size: 150, suffix: ' v 9' }); }),
  },
  { // 35.06 "And the final score? One to nothing."
    start: 34.95, title: 'The Final Score', trans: 'smack',
    shots: [
      shot({ ...GYM, move: { kind: 'snap', snapAt: 0.2, amount: 0.4 }, cam: CU(0.1, -1.5, { dist: 2.9 }), dof: 0.5, build: (w, S) => gym(w, S, { baskets: false }),
        actors: [act([0.1, 0, -1.5], CAST.host, { pose: 'think', mood: 'confused', talk: true })] },
        (ctx, u, S) => say(ctx, S, 'The final *score*?', { at: 0.05, y: 360 })),
      { at: 'One', trans: 'boom', draw(ctx, u, S) {
        ctx.fillStyle = '#4a8ad8'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 820); ctx.rotate(u * 0.25); ctx.fillStyle = '#5a9ae8'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        scoreboard(ctx, S, 0); T.stamp(ctx, S, 'THAT\'S IT', { at: S.at('nothing') - 0.05, y: 1170, size: 100, rot: -0.1 });
      } },
    ],
  },
  { // 38.12 "Plus, in those early games, every time someone scored, a janitor had to climb a ladder to get the ball back."
    start: 37.95, title: "The Janitor's Ladder", trans: 'smack',
    shots: [
      shot((u, S) => ({ ...GYM, move: 'push', cam: { target: [-0.55, 1.75, -2.2], dist: 6.0, height: 0.2, yaw: -0.1 }, dof: 0.35,
        build: w => { gym(w, S, { baskets: false }); const sc = S.at('scored') - 0.5; hoop(w, -HX, -3.2, { ball: u > sc + 0.5 });
          if (u > sc && u < sc + 0.5) { const k = (u - sc) / 0.5; w.actor([lerp(-0.2, -HX, k), 1.4 + Math.sin(k * Math.PI) * 1.4 + k * 0.9, -2.6], c => ball(c, 60), { h: 0.24 }); } },
        actors: [act([-0.1, 0, -2.1], { ...RED(2), face: -1 }, { pose: 'raise', mood: 'happy', react: [{ at: 'scored', kind: 'jump' }] })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'SCORE!', { at: S.at('scored') + 0.05, y: 560, x: 620, size: 110, rot: 0.12 })),
      { at: 'janitor', trans: 'pop', ...shot({ ...GYM, move: { kind: 'snap', snapAt: 0.1, amount: 0.4 }, cam: CU(0, -1.5, { dist: 2.9 }), dof: 0.5, build: (w, S) => gym(w, S, { baskets: false }),
        actors: [act([0, 0, -1.5], JANITOR, { pose: 'facepalm', mood: 'tired' })],
        cards: [{ at: 0, name: 'The Janitor', sub: 'unsung hero', from: 0.05, dur: 1.0 }] }) },
      { at: 'climb', trans: 'smack', ...shot((u, S) => { const k = ease.inOut(clamp(u / 1.3)); return { ...GYM, move: 'push', cam: { target: [-0.8, 1.6 + k * 0.9, -2.4], dist: 4.8, height: 0.1, yaw: -0.12 }, dof: 0.35,
        build: w => { gym(w, S, { baskets: false }); hoop(w, -HX, -3.2, { ball: u < S.at('back') - S.at('climb') }); w.actor([-0.65, 0, -2.6], c => ladder(c, 640), { h: 1.75 }); },
        actors: [act([-0.65, k * 1.15, -2.75], { ...JANITOR, face: -1 }, { pose: k < 1 ? 'march' : 'raise', mood: 'tired', react: [{ at: 'back', kind: 'nod' }] })] }; },
        (ctx, u, S) => say(ctx, S, 'Every. *Single*. Time.', { at: S.at('ladder') - 0.2, y: 330, size: 84 })) },
    ],
  },
  { // 44.96 "Those 13 rules became one of the most popular sports on Earth."
    start: 44.85, title: 'A Game for the World', trans: 'boom',
    shots: [
      shot({ ...GYM, wall: '#e8dcc0', move: { kind: 'push', amount: 0.5 }, cam: CU(0, -1.5, { dist: 2.4 }), dof: 0.5,
        actors: [act([0, 0, -1.5], NAISMITH, { pose: 'hold', mood: 'happy', hold: rulesProp })] },
        (ctx, u, S) => say(ctx, S, 'Those *13 rules*', { at: 0.05, y: 360 })),
      { at: 'most', trans: 'boom', ...shot({ set: 'city', light: 'dusk', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.4, -1.2], dist: 6.4, height: 0.5 }, dof: 0.25, flare: 0.9,
        weather: { kind: 'petals', amount: 1.4, colors: ['#ff8a3a', '#ffd43b', '#fbf6ea', '#4a8ad8'] },
        crowds: [{ center: [0, -3.2], size: [6.4, 1.6], n: 11, who: i => ({ ...CAST.crowd(i), s: 0.9 }) }],
        actors: [act([-0.9, 0, -1.6], RED(0), { pose: 'cheer', mood: 'laugh' }), act([-0.3, 0, -1.7], NAISMITH, { pose: 'cheer', mood: 'happy' }), act([0.3, 0, -1.7], WHITE(2), { pose: 'cheer', mood: 'wow' }), act([0.9, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'Earth', kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'Most popular on *Earth*', { at: S.at('popular') - 0.25, y: 360 })) },
    ],
  },
  // 50.58 "Every legend has a beginning." — the loop: back to the gym, exactly as the video starts
  T.loop({ shots: [shot((u, S) => ({ ...GYM, move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.2, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: 0.08 }, dof: 0.3,
    build: w => { GYMWALL(w, S); w.actor([-0.35, 0, -1.2], c => peachBasket(c, { ball: false }), { h: 0.85 }); },
    actors: [act([0.35, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] }))] }, { start: 50.45, title: 'Basketball', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.6, type: 'whoosh', gain: 0.25 }, { t: 1.05, type: 'pop', gain: 0.4 }, { t: 1.5, type: 'ding', gain: 0.3 },
  { t: 1.45, type: 'zip', gain: 0.3 }, { t: 1.55, type: 'counter', gain: 0.3 },
  { t: 4.35, type: 'boom', gain: 0.35 }, { t: 4.5, type: 'whoosh', gain: 0.3 },
  { t: 6.25, type: 'whoosh', gain: 0.3 }, { t: 7.45, type: 'pop', gain: 0.3 }, { t: 8.3, type: 'slam', gain: 0.35 }, { t: 8.4, type: 'squeak', gain: 0.3 },
  { t: 9.45, type: 'zip', gain: 0.3 }, { t: 10.7, type: 'ding', gain: 0.3 }, { t: 12.2, type: 'whoosh', gain: 0.3 }, { t: 12.9, type: 'honk', gain: 0.3 },
  { t: 14.0, type: 'whoosh', gain: 0.3 }, { t: 15.9, type: 'boom', gain: 0.35 }, { t: 16.1, type: 'boing', gain: 0.35 }, { t: 16.5, type: 'boing', gain: 0.3 }, { t: 16.9, type: 'boing', gain: 0.25 }, { t: 16.2, type: 'slam', gain: 0.35 },
  { t: 17.5, type: 'pop', gain: 0.3 }, { t: 18.95, type: 'zip', gain: 0.3 }, { t: 19.05, type: 'slam', gain: 0.35 }, { t: 20.55, type: 'boom', gain: 0.4 }, { t: 20.7, type: 'cheer', gain: 0.35 },
  { t: 21.7, type: 'whoosh', gain: 0.3 }, { t: 22.4, type: 'squeak', gain: 0.3 },
  { t: 23.25, type: 'whoosh', gain: 0.3 }, { t: 23.5, type: 'hit', gain: 0.4 }, { t: 23.75, type: 'hit', gain: 0.4 }, { t: 24.0, type: 'hit', gain: 0.4 }, { t: 24.85, type: 'slideup', gain: 0.35 }, { t: 25.3, type: 'ding', gain: 0.35 },
  { t: 26.05, type: 'zip', gain: 0.3 }, { t: 26.5, type: 'counter', gain: 0.35 }, { t: 27.2, type: 'ding', gain: 0.35 },
  { t: 28.4, type: 'boom', gain: 0.35 }, { t: 28.6, type: 'cheer', gain: 0.4 }, { t: 30.0, type: 'boing', gain: 0.3 }, { t: 31.7, type: 'pop', gain: 0.35 }, { t: 32.0, type: 'ding', gain: 0.3 },
  { t: 33.25, type: 'whoosh', gain: 0.3 }, { t: 33.35, type: 'counter', gain: 0.3 },
  { t: 35.0, type: 'whoosh', gain: 0.3 }, { t: 35.5, type: 'squeak', gain: 0.3 }, { t: 36.55, type: 'boom', gain: 0.45 }, { t: 37.0, type: 'buzzer', gain: 0.35 },
  { t: 38.0, type: 'whoosh', gain: 0.3 }, { t: 40.3, type: 'whoosh', gain: 0.3 }, { t: 40.75, type: 'pop', gain: 0.4 }, { t: 40.9, type: 'cheer', gain: 0.35 },
  { t: 41.55, type: 'pop', gain: 0.3 }, { t: 41.7, type: 'flop', gain: 0.3 }, { t: 42.4, type: 'zip', gain: 0.3 }, { t: 42.7, type: 'squeak', gain: 0.3 }, { t: 43.1, type: 'squeak', gain: 0.3 }, { t: 43.6, type: 'boing', gain: 0.3 },
  { t: 44.9, type: 'boom', gain: 0.35 }, { t: 47.45, type: 'boom', gain: 0.4 }, { t: 47.6, type: 'cheer', gain: 0.5 }, { t: 49.05, type: 'sparkle', gain: 0.4 },
  { t: 50.5, type: 'pop', gain: 0.3 }, { t: 50.9, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 120, root: 'G', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 4.3, mood: 'intro' }, { from: 4.3, to: 9.4, mood: 'tense' }, { from: 9.4, to: 17.45, mood: 'groove' },
    { from: 17.45, to: 28.35, mood: 'drive' }, { from: 28.35, to: 37.95, mood: 'triumph' }, { from: 37.95, to: 44.85, mood: 'groove' },
    { from: 44.85, to: 50.45, mood: 'triumph' }, { from: 50.45, to: 53.0, mood: 'groove' },
  ],
};
