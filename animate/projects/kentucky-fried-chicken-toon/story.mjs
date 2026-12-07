// "Broke at 65: How KFC Started" — 2.5D STICKMAN CARTOON remake of ../kentucky-fried-chicken-vox (the
// eleventh short), on the same voice-over and word timings. An old man in a white suit holds a $105
// check outside his closed café; the 1930s roadside station, the fried chicken, the 1956 highway that
// skips Corbin, the empty café, the auction, the road trip with the recipe, a few cents a chicken,
// restaurant after restaurant, the $2 million sale, the face on the bucket — and the last shot is
// the first shot again: "…has a beginning." → "At 65, he lost his business…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in kentucky-fried-chicken-vox): Harland Sanders served chicken at
// his service station and café in Corbin, Kentucky, from the 1930s; the new Interstate 75 bypassed
// Corbin's US 25 traffic; he sold the café at auction in 1956 and, at 65, lived on a $105 Social
// Security check; he franchised his recipe for about 4–5 cents a chicken; over 600 outlets by 1963;
// sold the company in 1964 for $2 million (KFC history; Kentucky Historical Society).
import * as T from '../../styles/toon/remake.mjs';
import { toon } from '../../styles/toon/character.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'Broke at 65: How KFC Started',
  slug: 'kentucky-fried-chicken-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 57.4,
  voice: '../kentucky-fried-chicken-vox/voice.mp3',
  seed: 89,
  hook: { text: 'Broke at *65*', label: 'KENTUCKY FRIED CHICKEN', y: 0.14 },
  brandKit: '',
  punch: ['check.', 'station.', 'town.', 'disappear.', 'road.', 'works.', 'million.', 'Chicken.'],
};

// ---- the cast ----
const SANDERS = { outfit: 'suit', coat: '#f4f4f0', shirt: '#f4f4f0', tie: '#1b1612', hair: 'side', hairColor: '#eeeae0', glasses: 'square', mustache: 'thick', beard: 'short', beardColor: '#eeeae0' };
const YOUNG = { outfit: 'apron', coat: '#f4f4f0', shirt: '#4a8ad8', hair: 'side', hairColor: '#5a4a3a', mustache: 'thick' };
const OWNER = { ...CAST.chef(0), mustache: null, hairColor: '#2a1c14' };
const EXEC = i => CAST.suit(i);
const RED = '#c4371f', CREAM = '#fbf6ea', GOLD = '#ffd43b';

// ---- 2D drawings ----
function burst(ctx, S, u, col, ray) { ctx.fillStyle = col; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 860); ctx.rotate(u * 0.3); ctx.fillStyle = ray; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore(); }
function drumstick(c, s = 1, rot = 0) { // a fried drumstick, centred
  c.save(); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8;
  c.fillStyle = '#f4efe4'; c.beginPath(); c.roundRect(40, -14, 110, 28, 14); c.fill(); c.stroke(); for (const y of [-20, 20]) { c.beginPath(); c.arc(150, y, 20, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = '#d88a2a'; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, r = (i % 2 ? 78 : 88) * (1 + 0.25 * Math.cos(a)); c.lineTo(-20 + Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.85); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f2b04a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-60 + (i % 3) * 40, -24 + Math.floor(i / 3) * 40, 10, 0, TAU); c.fill(); }
  c.restore();
}
function check(c, amount = '$105.00', from = 'SOCIAL SECURITY') { // a government check, centred, 720 × 330
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.fillStyle = '#dff0d8'; c.beginPath(); c.roundRect(-360, -165, 720, 330, 18); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(42,106,58,0.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-340, -140 + i * 34); c.lineTo(340, -140 + i * 34); c.stroke(); }
  c.fillStyle = '#2a6a3a'; c.font = '40px Luckiest'; c.textAlign = 'left'; c.fillText(from, -320, -100); c.font = '30px Luckiest'; c.fillText('PAY TO: H. SANDERS', -320, 0);
  c.fillStyle = INK; c.font = '86px Luckiest'; c.textAlign = 'right'; c.fillText(amount, 320, 110); c.restore();
}
function car(c, col = '#3f8fd8', u = 0) { // a rounded 1950s car, wheels on y = 0, ~520 px long
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8; c.fillStyle = col;
  c.beginPath(); c.moveTo(-260, -40); c.quadraticCurveTo(-260, -110, -170, -115); c.lineTo(-110, -115); c.quadraticCurveTo(-70, -210, 40, -210); c.quadraticCurveTo(120, -210, 150, -120); c.lineTo(230, -110); c.quadraticCurveTo(270, -100, 262, -40); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#cfe8f6'; c.beginPath(); c.moveTo(-80, -120); c.quadraticCurveTo(-50, -185, 30, -188); c.lineTo(30, -120); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(50, -120); c.lineTo(50, -188); c.quadraticCurveTo(110, -185, 125, -120); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d8dde2'; c.fillRect(-268, -50, 30, 16); c.strokeRect(-268, -50, 30, 16); c.fillRect(240, -50, 30, 16); c.strokeRect(240, -50, 30, 16);
  for (const x of [-160, 160]) { c.save(); c.translate(x, -36); c.rotate(u * 9); c.fillStyle = '#26221e'; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8dde2'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(-3, -18, 6, 36); c.restore(); }
  c.restore();
}
function shopIcon(c, col = RED) { // a small roadside restaurant, foot at (0, 0), ~170 px wide
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = CREAM; c.fillRect(-80, -100, 160, 100); c.strokeRect(-80, -100, 160, 100);
  c.fillStyle = col; c.beginPath(); c.moveTo(-95, -96); for (let i = 0; i <= 6; i++) { c.lineTo(-95 + i * 31.7, -96 + (i % 2 ? 22 : 0)); } c.lineTo(95, -130); c.lineTo(-95, -130); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#3f8fd8'; c.fillRect(-60, -70, 40, 36); c.strokeRect(-60, -70, 40, 36); c.fillStyle = '#8a5a32'; c.fillRect(20, -70, 36, 70); c.strokeRect(20, -70, 36, 70); c.restore();
}
function bucket(c) { // a striped chicken bucket, foot at (0, 0), ~300 px tall, with a blank round badge
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 9;
  c.beginPath(); c.moveTo(-150, -300); c.lineTo(150, -300); c.lineTo(115, 0); c.lineTo(-115, 0); c.closePath(); c.save(); c.clip();
  for (let i = -4; i < 4; i++) { c.fillStyle = i % 2 ? RED : CREAM; c.fillRect(i * 40, -300, 40, 300); } c.restore(); c.stroke();
  for (let i = 0; i < 4; i++) { c.save(); c.translate(-90 + i * 60, -310); drumstick(c, 0.55, -1.3 + i * 0.6); c.restore(); }
  c.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const checkProp = (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 50); c.translate(55, -40); c.scale(0.16, 0.16); check(c); c.restore(); };
const legProp = (c, a) => { c.save(); c.translate(20, -20); drumstick(c, 0.28, -0.8); c.restore(); };
const recipeProp = (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#efe6cf'; c.fillRect(-6, -110, 96, 110); c.strokeRect(-6, -110, 96, 110);
  c.fillStyle = RED; c.font = '16px Luckiest'; c.textAlign = 'center'; c.fillText('SECRET', 42, -88); c.fillText('RECIPE', 42, -70); c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 4; i++) c.fillRect(6, -54 + i * 12, 70, 4); c.restore(); };
const panProp = (c, a) => { c.save(); c.rotate(-a + Math.PI / 2 + 0.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#3a3a40'; c.fillRect(-4, -8, 60, 12); c.strokeRect(-4, -8, 60, 12);
  c.beginPath(); c.ellipse(100, -2, 46, 16, 0, 0, TAU); c.fill(); c.stroke(); c.save(); c.translate(100, -16); drumstick(c, 0.16, 0.3); c.restore(); c.restore(); };
const gavelProp = (c, a) => { c.save(); c.rotate(-a + Math.PI); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#8a5a32'; c.fillRect(-4, 0, 8, 80); c.strokeRect(-4, 0, 8, 80); c.fillRect(-22, 72, 44, 26); c.strokeRect(-22, 72, 44, 26); c.restore(); };

// ---- 3D: the roadside café ----
const facadeTex = (S, closed) => T.tex(S, 'cafe-front-' + (closed ? 1 : 0), 1024, 640, (c, w, h) => {
  c.fillStyle = '#f4efe4'; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, h - 90, w, 90);
  c.strokeStyle = INK; c.lineWidth = 12; c.lineJoin = 'round';
  for (const x of [90, 650]) { c.fillStyle = closed ? '#8a5a32' : '#9fd0ee'; c.fillRect(x, 170, 280, 230); c.strokeRect(x, 170, 280, 230); if (!closed) { c.beginPath(); c.moveTo(x + 140, 170); c.lineTo(x + 140, 400); c.stroke(); } else { c.strokeStyle = '#5a3a1a'; c.lineWidth = 18; c.beginPath(); c.moveTo(x, 200); c.lineTo(x + 280, 370); c.moveTo(x, 370); c.lineTo(x + 280, 200); c.stroke(); c.strokeStyle = INK; c.lineWidth = 12; } }
  c.fillStyle = '#8a5a32'; c.fillRect(420, 220, 180, 330); c.strokeRect(420, 220, 180, 330);
  if (closed) { c.save(); c.translate(510, 330); c.rotate(-0.1); c.fillStyle = CREAM; c.fillRect(-110, -40, 220, 80); c.strokeRect(-110, -40, 220, 80); c.fillStyle = RED; c.font = '58px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLOSED', 0, 4); c.restore(); }
});
function CAFE(w, S, o = {}) {
  w.box([0, 0, -3.3], [3.6, 2.3, 1.4], '#f4efe4', { ink: 1, top: RED, frontTex: facadeTex(S, o.closed) });
  w.card([0, 2.75, -2.55], [2.8, 0.7], T.sign(S, 'sanders-cafe', "SANDERS CAFÉ", { kind: 'plank' }), { ink: 0 });
  if (!o.noPumps) for (const x of [-2.2, 2.2]) { w.box([x, 0, -2.2], [0.42, 1.2, 0.34], RED, { ink: 1 }); w.dome([x, 1.2, -2.2], 0.2, '#f4efe4', { n: 8, rings: 3 }); }
}
const ROAD = (o = {}) => ({ set: 'landscape', hills: 0.35, trees: 6, light: 'day', ...o });

// ---- stage marks and cameras ----
const CU = (x, z, o = {}) => ({ target: [x, 1.35, z], dist: 3.6, height: 0.05, ...o });

// the opening: an old man in a white suit outside his closed café, holding a check
const OPEN = shot((u, S) => ({ ...ROAD({ light: 'dusk' }), move: { kind: 'snap', snapAt: 0.25, amount: 0.35 }, cam: { target: [0, 1.4, -1.6], dist: 5.2, height: 0.15, yaw: -0.06 }, dof: 0.3, weather: { kind: 'leaves', amount: 0.5 },
  build: w => CAFE(w, S, { closed: true }),
  actors: [act([0.15, 0, -1.4], SANDERS, { pose: 'hold', mood: 'sad', hold: checkProp })] }),
  (ctx, u, S) => T.count(ctx, S, 65, { from: 40, at: 0.05, dur: 0.4, y: 560, size: 220 }));

export const scenes = [
  { // 0.0 "At 65, he lost his business and was living on a $105 Social Security check."
    start: 0, title: 'Broke at 65', shots: [OPEN,
      { at: 'lost', trans: 'smack', ...shot((u, S) => ({ ...ROAD({ light: 'dusk' }), move: 'push', cam: { target: [0, 1.6, -2.6], dist: 3.6, height: 0.05 }, dof: 0.35, build: w => CAFE(w, S, { closed: true, noPumps: true }) }),
        (ctx, u, S) => T.stamp(ctx, S, 'LOST IT ALL', { at: 0.3, y: 1640, size: 100, rot: -0.1 })) },
      { at: 'living', trans: 'pop', draw(ctx, u, S) {
        burst(ctx, S, u, '#4caa5a', '#5ab86a');
        const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 900); ctx.scale(1.25 * k, 1.25 * k); ctx.rotate(-0.06); check(ctx); ctx.restore();
        say(ctx, S, 'A month. *That\'s it.*', { at: S.at('Social') - 0.1, y: 1240, size: 90 });
      } },
    ],
  },
  { // 7.8 "1930s, Corbin, Kentucky."
    start: 7.6, title: 'Corbin, Kentucky', trans: 'boom',
    ...shot((u, S) => ({ ...ROAD(), move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.6, -2.0], dist: 7.0, height: 0.35 }, dof: 0.25,
      build: w => { CAFE(w, S); w.actor([-0.9 + u * 0.3, 0, -1.2], c => car(c, '#4caa5a', u), { h: 0.9 }); },
      actors: [act([1.2, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] }),
      (ctx, u, S) => { T.count(ctx, S, 1930, { from: 1900, at: 0.05, dur: 0.5, y: 360, suffix: 's' }); say(ctx, S, 'Corbin, *Kentucky*', { at: S.at('Corbin') - 0.2, y: 520, size: 86 }); }),
  },
  { // 10.9 "Harland Sanders serves fried chicken to travelers at his roadside service station."
    start: 10.75, title: 'Harland Sanders', trans: 'smack',
    shots: [
      shot({ set: 'workshop', light: 'day', move: 'push', cam: CU(0, -0.5, { dist: 3.8 }), dof: 0.4,
        actors: [act([0, 0, -0.5], YOUNG, { pose: 'hold', mood: 'happy', talk: false, hold: panProp })],
        cards: [{ at: 0, name: 'Harland Sanders', sub: 'cook · service station owner', from: 'Harland', dur: 1.8 }] }),
      { at: 'fried', trans: 'pop', draw(ctx, u, S) {
        burst(ctx, S, u, GOLD, '#ffe36a');
        const k = ease.outBack(clamp(u / 0.3)); ctx.save(); ctx.translate(540, 900); ctx.scale(2.4 * k, 2.4 * k); drumstick(ctx, 1, Math.sin(u * 4) * 0.12); ctx.restore();
        for (let i = 0; i < 6; i++) { const t = (u * 1.2 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - t; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); const x = 380 + i * 64; ctx.moveTo(x, 640 - t * 200); ctx.quadraticCurveTo(x + 24, 600 - t * 200, x, 560 - t * 200); ctx.stroke(); ctx.restore(); }
        say(ctx, S, 'Fried *chicken*', { at: 0.05, y: 360 });
      } },
      { at: 'roadside', trans: 'smack', ...shot((u, S) => ({ ...ROAD(), move: { kind: 'pull', amount: 0.4 }, cam: { target: [0, 1.4, -2.0], dist: 6.2, height: 0.3 }, dof: 0.25, build: w => { CAFE(w, S); w.actor([-1.7, 0, -1.4], c => car(c, '#d8382a', 0), { h: 0.85 }); },
        actors: [act([0.75, 0, -1.6], { ...CAST.woman(1), face: -1 }, { pose: 'hold', mood: 'happy', hold: legProp }), act([0.25, 0, -1.8], CAST.suit(2), { pose: 'hold', mood: 'laugh', hold: legProp })] })) },
    ],
  },
  { // 16.3 "Then, in 1956, plans are announced for a new highway that will skip his town."
    start: 16.2, title: 'A New Highway · 1956', trans: 'boom',
    shots: [
      shot({ set: 'workshop', light: 'day', move: 'push', cam: CU(0, -0.5, { dist: 3.9 }), dof: 0.45,
        actors: [act([-0.1, 0, -0.5], { ...SANDERS, coat: '#f4f4f0' }, { pose: 'hold', mood: 'worried', hold: T.props.paper, react: [{ at: 'announced', kind: 'shake' }] })] },
        (ctx, u, S) => T.count(ctx, S, 1956, { from: 1930, at: S.at('1956') - 0.15, dur: 0.5, y: 360 })),
      { at: 'highway', trans: 'pop', draw(ctx, u, S) { // the map: the new highway bends round Corbin
        ctx.fillStyle = '#e8dcb8'; ctx.fillRect(0, 0, S.W, S.H); ctx.strokeStyle = 'rgba(138,110,70,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.moveTo(0, i * 100); ctx.lineTo(S.W, i * 100 + 40); ctx.stroke(); }
        ctx.lineCap = 'round'; ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(540, 1600); ctx.stroke(); // the old road through town
        ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, 950, 46, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '64px Luckiest'; ctx.textAlign = 'center'; ctx.fillText('CORBIN', 540, 1060);
        const p = clamp(u / 0.9), pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = lerp(300, 1600, t), x = 540 + Math.sin(t * Math.PI) * 330 * Math.min(1, t * 3, (1 - t) * 3) + 60; pts.push([x, y]); }
        ctx.strokeStyle = '#3f8fd8'; ctx.lineWidth = 34; ctx.beginPath(); pts.forEach(([x, y], i) => { if (i / 40 <= p) (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); }); ctx.stroke();
        say(ctx, S, 'A new *highway*', { at: 0.05, y: 230, size: 90 });
        T.stamp(ctx, S, 'SKIPPED!', { at: S.at('skip') - 0.05, x: 640, y: 640, size: 110, rot: -0.12 });
      } },
    ],
  },
  { // 22.8 "Customers disappear."
    start: 22.6, title: 'Customers Disappear', trans: 'smack',
    ...shot((u, S) => ({ ...ROAD({ light: 'dusk' }), move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.3, -1.8], dist: 5.6, height: 0.3 }, dof: 0.3, weather: { kind: 'leaves', amount: 1.2 },
      build: w => CAFE(w, S), crowds: u < 0.4 ? [{ center: [0, -1.2], size: [3.2, 0.6], n: 5, who: i => CAST.crowd(i) }] : [],
      actors: [act([0.6, 0, -1.9], { ...SANDERS, hairColor: '#9a9a9a', beardColor: '#9a9a9a' }, { pose: 'shrug', mood: 'sad' })] }),
      (ctx, u, S) => T.stamp(ctx, S, 'EMPTY', { at: 0.5, y: 520, size: 150, rot: -0.1 })),
  },
  { // 24.4 "He sells the café."
    start: 24.3, title: 'He Sells the Café', trans: 'pop',
    ...shot((u, S) => ({ ...ROAD({ light: 'dusk' }), move: { kind: 'snap', snapAt: 0.6, amount: 0.4 }, cam: { target: [0, 1.35, -1.6], dist: 4.4, height: 0.2 }, dof: 0.35, build: w => CAFE(w, S, { closed: true, noPumps: true }),
      actors: [act([-0.45, 0, -1.5], CAST.suit(1), { pose: 'hold', mood: 'smug', hold: gavelProp }), act([0.45, 0, -1.6], { ...SANDERS, face: -1 }, { pose: 'facepalm', mood: 'sad' })] }),
      (ctx, u, S) => T.stamp(ctx, S, 'SOLD', { at: S.at('café') - 0.1, y: 520, size: 160, rot: -0.12 })),
  },
  { // 26.2 "Most people would retire."
    start: 26.1, title: 'Most Would Retire', trans: 'smack',
    ...shot({ set: 'room', table: false, light: 'day', move: 'push', cam: CU(0, -1.8, { dist: 4.0 }), dof: 0.4,
      actors: [act([0, 0, -1.8], CAST.host, { pose: 'fold', mood: 'deadpan', talk: true })] },
      (ctx, u, S) => say(ctx, S, 'Most would *retire*', { at: 0.05, y: 360 })),
  },
  { // 27.9 "Instead, he takes his recipe on the road."
    start: 27.75, title: 'On the Road', trans: 'boom',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: { kind: 'snap', snapAt: 0.9, amount: 0.45 }, cam: CU(-0.1, -1.8, { dist: 3.9 }), dof: 0.45,
        actors: [act([-0.3, 0, -1.8], SANDERS, { pose: 'hold', mood: 'determined', hold: recipeProp, react: [{ at: 'recipe', kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, '*Instead*', { at: 0.05, y: 360 })),
      { at: 'on', trans: 'whip', ...shot((u, S) => ({ ...ROAD(), move: { kind: 'track', amount: 0.6 }, cam: { target: [0, 1.0, -1.2], dist: 5.4, height: 0.3 }, dof: 0.3,
        build: w => { w.box([0, 0, -1.2], [30, 0.02, 1.4], '#5a5a5a', { ink: 0 }); for (let i = -6; i <= 6; i++) w.box([i * 2 - (u * 3) % 2, 0.02, -1.2], [0.8, 0.01, 0.1], '#f4f4f0', { ink: 0 }); w.actor([0, 0, -1.1], c => { car(c, '#f4f4f0', u); c.save(); c.beginPath(); c.rect(-78, -186, 200, 64); c.clip(); toon(c, 10, -15, { ...SANDERS, s: 0.55 }); c.restore(); }, { h: 1.1 }); } }),
        (ctx, u, S) => say(ctx, S, 'Recipe on the *road*', { at: 0.05, y: 360 })) },
    ],
  },
  { // 31.4 "He drives from restaurant to restaurant, cooking for the owners."
    start: 31.3, title: 'Restaurant to Restaurant', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { // the route hops from restaurant to restaurant
        burst(ctx, S, u, '#8ac85a', '#9ad66a');
        const spots = [[240, 1350], [780, 1180], [300, 860], [800, 620], [380, 420]], p = u / 0.55;
        ctx.setLineDash([24, 18]); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); spots.forEach(([x, y], i) => { if (i <= p) (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); }); ctx.stroke(); ctx.setLineDash([]);
        spots.forEach(([x, y], i) => { const k = ease.outBack(clamp((u - i * 0.55) / 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(x, y + 60); ctx.scale(k * 1.4, k * 1.4); shopIcon(ctx, [RED, '#3f8fd8', '#e8a33a', '#9a5ac8', '#4caa5a'][i]); ctx.restore(); });
        const seg = Math.min(4, Math.floor(p)), f = clamp(p - seg), a = spots[seg], b = spots[Math.min(4, seg + 1)]; ctx.save(); ctx.translate(lerp(a[0], b[0], f), lerp(a[1], b[1], f) - 30); ctx.scale(0.35, 0.35); car(ctx, '#f4f4f0', u); ctx.restore();
      } },
      { at: 'cooking', trans: 'smack', ...shot({ set: 'workshop', light: 'day', move: 'push', cam: { target: [0, 1.3, -0.5], dist: 4.4, height: 0.2 }, dof: 0.4,
        actors: [act([-0.45, 0, -0.5], SANDERS, { pose: 'hold', mood: 'smug', talk: true, hold: panProp }), act([0.45, 0, -0.6], { ...OWNER, face: -1 }, { pose: 'cheer', mood: 'wow', react: [{ at: 'owners', kind: 'jump' }] })] }) },
    ],
  },
  { // 35.5 "They pay him a few cents for every chicken they sell."
    start: 35.4, title: 'A Few Cents a Chicken', trans: 'pop',
    draw(ctx, u, S) {
      burst(ctx, S, u, '#3f8fd8', '#4f9fe8');
      const k = ease.outBack(clamp(u / 0.3)); ctx.save(); ctx.translate(330, 900); ctx.scale(1.6 * k, 1.6 * k); drumstick(ctx, 1, -0.3); ctx.restore();
      ctx.save(); ctx.font = '150px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.globalAlpha = clamp((u - 0.3) / 0.2); ctx.strokeText('=', 600, 900); ctx.fillText('=', 600, 900); ctx.restore();
      const kc = ease.outBack(clamp((u - S.at('cents') + 0.1) / 0.3)); if (kc > 0) { ctx.save(); ctx.translate(820, 900); ctx.scale(kc, kc); ctx.rotate(Math.sin(u * 3) * 0.1); ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 118, 0, TAU); ctx.stroke(); ctx.fillStyle = '#fbe0b0'; ctx.font = '150px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('¢', 0, 10); ctx.restore(); }
      say(ctx, S, '*A few cents* a chicken', { at: S.at('few') - 0.2, y: 380, size: 90 });
      for (let i = 0; i < 6; i++) { const t = ((u - S.at('every')) * 1.4 + i / 6) % 1; if (u < S.at('every')) break; ctx.save(); ctx.translate(140 + i * 160, 1180 + t * 600); ctx.rotate(t * 6); ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
    },
  },
  { // 38.8 "It works. Restaurant after restaurant signs up."
    start: 38.7, title: 'It Works', trans: 'smack',
    shots: [
      shot({ set: 'workshop', light: 'day', move: { kind: 'snap', snapAt: 0.15, amount: 0.45 }, cam: CU(0, -0.5, { dist: 3.9 }), dof: 0.45, flare: 0.6,
        actors: [act([0, 0, -0.5], SANDERS, { pose: 'cheer', mood: 'laugh' })] },
        (ctx, u, S) => T.stamp(ctx, S, 'IT WORKS!', { at: 0.15, y: 520, size: 140, rot: -0.12, color: '#2a8a3a' })),
      { at: 'Restaurant', trans: 'pop', draw(ctx, u, S) {
        burst(ctx, S, u, '#e05a5a', '#e86a6a');
        for (let i = 0; i < 20; i++) { const k = ease.outBack(clamp((u - i * 0.07) / 0.25)); if (k <= 0) continue; ctx.save(); ctx.translate(150 + (i % 4) * 260, 640 + Math.floor(i / 4) * 230); ctx.scale(k * 0.95, k * 0.95); shopIcon(ctx, [RED, '#3f8fd8', '#e8a33a', '#9a5ac8', '#4caa5a'][i % 5]); ctx.restore(); }
        T.count(ctx, S, 600, { from: 1, at: 0.1, dur: 1.4, y: 380, suffix: '+', size: 170 });
      } },
    ],
  },
  { // 42.6 "In 1964, he sells the company for $2 million."
    start: 42.5, title: 'Sold · 1964', trans: 'boom',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.3, -1.6], dist: 4.4, height: 0.2 }, dof: 0.4,
        actors: [act([-0.45, 0, -1.6], SANDERS, { pose: 'present', mood: 'smug' }), act([0.45, 0, -1.7], { ...EXEC(0), face: -1 }, { pose: 'hold', mood: 'happy', hold: T.props.bag })] },
        (ctx, u, S) => T.count(ctx, S, 1964, { from: 1956, at: 0.1, dur: 0.5, y: 360 })),
      { at: 'company', trans: 'smack', draw(ctx, u, S) {
        burst(ctx, S, u, '#2a8a3a', '#3a9a4a');
        for (let i = 0; i < 14; i++) { const t = (u * 0.9 + i / 14) % 1; ctx.save(); ctx.translate((i * 157) % 1080, -80 + t * 2000); ctx.rotate(Math.sin(i + u * 3) * 0.6); ctx.fillStyle = '#9ad69a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(-60, -30, 120, 60); ctx.strokeRect(-60, -30, 120, 60); ctx.fillStyle = '#2a6a3a'; ctx.font = '40px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); }
        T.count(ctx, S, 2000000, { from: 0, at: 0.05, dur: 0.8, y: 860, prefix: '$', comma: true, size: 150 });
      } },
    ],
  },
  { // 47.6 "A man who started over at 65 became the face of Kentucky Fried Chicken."
    start: 46.3, title: 'Started Over at 65', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...ROAD({ light: 'golden' }), move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.35, -1.6], dist: 4.6, height: 0.2 }, dof: 0.35, build: w => CAFE(w, S, { noPumps: true }),
        actors: [act([0.1, 0, -1.6], SANDERS, { pose: 'hips', mood: 'smug', react: [{ at: 'over', kind: 'nod' }] })] }),
        (ctx, u, S) => say(ctx, S, 'A man who *started over*', { at: 0.05, y: 360 })),
      { at: 'over', trans: 'smack', ...shot((u, S) => ({ ...ROAD({ light: 'golden' }), move: { kind: 'snap', snapAt: 0.6, amount: 0.4 }, cam: CU(0, -1.6, { dist: 3.9 }), dof: 0.45, flare: 0.7, build: w => CAFE(w, S, { noPumps: true }),
        actors: [act([0, 0, -1.6], SANDERS, { pose: 'cheer', mood: 'laugh' })] }),
        (ctx, u, S) => T.count(ctx, S, 65, { from: 40, at: 0.1, dur: 0.4, y: 420, size: 200 })) },
      { at: 'became', trans: 'boom', draw(ctx, u, S) { // the face on the bucket
        burst(ctx, S, u, RED, '#d84a3a');
        const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 1420); ctx.scale(2.6 * k, 2.6 * k); bucket(ctx);
        ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -150, 78, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(0, -150, 74, 0, TAU); ctx.clip(); toon(ctx, 0, 60, { ...SANDERS, s: 0.95, emotion: 'happy' }); ctx.restore(); ctx.restore();
        say(ctx, S, 'The *face* of the brand', { at: S.at('face') - 0.2, y: 330, size: 92 });
      } },
      { at: 'Kentucky', trans: 'pop', ...shot((u, S) => ({ ...ROAD({ light: 'golden' }), move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.4, -1.6], dist: 6.0, height: 0.3 }, dof: 0.3, flare: 0.8,
        weather: { kind: 'petals', amount: 1.2, colors: [GOLD, RED, CREAM] }, build: w => CAFE(w, S),
        crowds: [{ center: [0, -2.15], size: [3.6, 0.3], n: 6, who: i => CAST.crowd(i) }],
        actors: [act([0, 0, -1.2], SANDERS, { pose: 'wave', mood: 'laugh' })] })) },
    ],
  },
  // 54.8 "Every legend has a beginning." — the loop: back outside the closed café, exactly as the video starts
  T.loop({ shots: [OPEN] }, { start: 54.6, title: 'Broke at 65', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.3, type: 'counter', gain: 0.3 }, { t: 1.55, type: 'slam', gain: 0.45 }, { t: 1.9, type: 'buzzer', gain: 0.3 }, { t: 3.35, type: 'pop', gain: 0.35 }, { t: 5.0, type: 'flop', gain: 0.3 },
  { t: 7.65, type: 'boom', gain: 0.35 }, { t: 7.8, type: 'counter', gain: 0.3 }, { t: 8.4, type: 'zip', gain: 0.3 }, { t: 9.3, type: 'pop', gain: 0.3 },
  { t: 10.8, type: 'whoosh', gain: 0.3 }, { t: 11.2, type: 'ding', gain: 0.3 }, { t: 12.45, type: 'pop', gain: 0.35 }, { t: 12.6, type: 'sizzle', gain: 0.4 }, { t: 14.35, type: 'whoosh', gain: 0.3 }, { t: 14.6, type: 'zip', gain: 0.3 },
  { t: 16.25, type: 'boom', gain: 0.35 }, { t: 16.9, type: 'counter', gain: 0.3 }, { t: 19.2, type: 'crack', gain: 0.3 }, { t: 20.05, type: 'pop', gain: 0.3 }, { t: 20.1, type: 'zip', gain: 0.35 }, { t: 20.9, type: 'slam', gain: 0.45 },
  { t: 22.65, type: 'whoosh', gain: 0.3 }, { t: 23.1, type: 'slidedown', gain: 0.4 }, { t: 23.2, type: 'slam', gain: 0.4 },
  { t: 24.35, type: 'pop', gain: 0.3 }, { t: 24.9, type: 'hammer', gain: 0.45 }, { t: 25.0, type: 'slam', gain: 0.45 },
  { t: 26.15, type: 'whoosh', gain: 0.3 }, { t: 26.9, type: 'flop', gain: 0.3 },
  { t: 27.8, type: 'boom', gain: 0.35 }, { t: 29.2, type: 'boing', gain: 0.35 }, { t: 29.6, type: 'whoosh', gain: 0.4 }, { t: 29.8, type: 'zip', gain: 0.35 },
  { t: 31.35, type: 'whoosh', gain: 0.3 }, { t: 31.6, type: 'pop', gain: 0.3 }, { t: 32.15, type: 'pop', gain: 0.3 }, { t: 32.7, type: 'pop', gain: 0.3 }, { t: 33.8, type: 'sizzle', gain: 0.4 }, { t: 34.4, type: 'cheer', gain: 0.35 },
  { t: 35.45, type: 'pop', gain: 0.3 }, { t: 36.3, type: 'ding', gain: 0.4 }, { t: 37.0, type: 'counter', gain: 0.3 },
  { t: 38.75, type: 'boom', gain: 0.4 }, { t: 38.9, type: 'cheer', gain: 0.45 }, { t: 40.25, type: 'pop', gain: 0.3 }, { t: 40.6, type: 'counter', gain: 0.35 }, { t: 41.7, type: 'sparkle', gain: 0.4 },
  { t: 42.55, type: 'boom', gain: 0.35 }, { t: 42.7, type: 'counter', gain: 0.3 }, { t: 44.75, type: 'boom', gain: 0.45 }, { t: 44.8, type: 'counter', gain: 0.4 }, { t: 45.9, type: 'cheer', gain: 0.5 },
  { t: 46.05, type: 'whoosh', gain: 0.3 }, { t: 48.7, type: 'ding', gain: 0.3 }, { t: 50.05, type: 'boom', gain: 0.45 }, { t: 50.2, type: 'sparkle', gain: 0.45 }, { t: 53.2, type: 'cheer', gain: 0.45 },
  { t: 54.65, type: 'pop', gain: 0.3 }, { t: 55.1, type: 'flop', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 116, root: 'G', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 7.6, mood: 'sad' }, { from: 7.6, to: 16.2, mood: 'groove' }, { from: 16.2, to: 27.75, mood: 'tense' },
    { from: 27.75, to: 38.7, mood: 'drive' }, { from: 38.7, to: 54.6, mood: 'triumph' }, { from: 54.6, to: 57.4, mood: 'sad' },
  ],
};
