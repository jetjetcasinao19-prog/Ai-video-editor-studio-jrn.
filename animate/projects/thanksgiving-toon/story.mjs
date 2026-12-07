// "A Nursery Rhyme Gave You Thanksgiving" — 2.5D STICKMAN CARTOON remake of ../thanksgiving-vox
// (the sixth short), on the same voice-over and word timings. A little lamb trots past the
// host, Sarah Josepha Hale writes and writes, four presidents ignore her, the country splits
// in the Civil War, one more letter reaches Lincoln, a calendar gets its last Thursday circled,
// and the whole country sits down to dinner — then the last shot is the first shot again:
// "…has a beginning." → "The woman who wrote Mary Had a Little Lamb…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in thanksgiving-vox): Sarah Josepha Hale wrote "Mary Had a
// Little Lamb" (1830) and edited Godey's Lady's Book (about 150,000 subscribers by 1860); she
// wrote to Presidents Taylor, Fillmore, Pierce and Buchanan; on 28 Sept 1863 she wrote to
// Lincoln, whose proclamation of 3 Oct 1863 set the last Thursday of November (26 Nov 1863)
// (National Archives; Library of Congress).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../thanksgiving-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'A Nursery Rhyme Gave You Thanksgiving',
  slug: 'thanksgiving-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 55.6,
  voice: '../thanksgiving-vox/voice.mp3',
  seed: 67,
  hook: { text: 'A nursery rhyme gave you *THANKSGIVING*', label: 'THANKSGIVING', y: 0.14 },
  brandKit: '',
  punch: ['Lamb', 'mess.', 'acted.', 'quit.', 'Lincoln.', 'shares.'],
};

// ---- the cast ----
const SARAH = { outfit: 'dress', coat: '#5a2e4a', hair: 'bun', hairColor: '#3a2a20', skin: 'white' };
const LINCOLN = { outfit: 'suit', coat: '#1b1612', shirt: '#f4efe4', tie: '#1b1612', hat: 'stovepipe', hatColor: '#1b1612', hair: 'short', hairColor: '#1b1612', beard: 'short', skin: 'white' };
const PRES = [ // Taylor, Fillmore, Pierce, Buchanan — four suits, four haircuts
  { outfit: 'suit', coat: '#2e3a5a', hair: 'bald', hairColor: '#8a8a8a', skin: 'white' },
  { outfit: 'suit', coat: '#3a3a3a', hair: 'side', hairColor: '#c9c4b4', skin: 'white' },
  { outfit: 'suit', coat: '#26221e', hair: 'curly', hairColor: '#2a1c14', skin: 'white' },
  { outfit: 'suit', coat: '#4a3a2a', hair: 'side', hairColor: '#eeeae0', skin: 'white' },
];
const UNION = i => ({ outfit: 'uniform', coat: '#2a3a6a', hat: 'kepi', hatColor: '#2a3a6a', belt: '#3a2a1a', emotion: 'determined' });
const REBEL = i => ({ outfit: 'uniform', coat: '#8a8a8a', hat: 'kepi', hatColor: '#8a8a8a', belt: '#3a2a1a', emotion: 'determined' });
const AUTUMN = ['#e8853a', '#d8382a', '#ffd43b', '#a8541c'];

// ---- 2D drawings ----
function lamb(c, f = {}) { // a woolly lamb, feet at (0, 0), about 260 px tall; f.hop 0..1, f.step
  const hop = f.hop || 0, st = f.step || 0; c.save(); c.translate(0, -hop * 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = '#26221e'; for (const [lx, ph] of [[-70, 0], [-40, 1], [40, 0], [70, 1]]) { const sw = Math.sin(st + ph * Math.PI) * 10; c.fillRect(lx - 8 + sw, -90, 16, 90); }
  c.fillStyle = '#fbf6ea'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.cos(a) * 110, y = -150 + Math.sin(a) * 66; c.moveTo(x + 30, y); c.arc(x, y, 30, 0, TAU); } c.fill();
  c.beginPath(); c.ellipse(0, -150, 112, 68, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#26221e'; c.beginPath(); c.ellipse(118, -196, 42, 50, 0.3, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(92, -226, 30, 12, -0.6, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(100, -234, 20, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(130, -204, 11, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(133, -204, 5, 0, TAU); c.fill();
  c.restore();
}
function turkeyBird(c, f = {}) { // a live turkey, feet at (0, 0), about 300 px tall
  const st = f.step || 0; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.strokeStyle = '#e8a33a'; c.lineWidth = 9; for (const ph of [0, Math.PI]) { const sw = Math.sin(st + ph) * 22; c.beginPath(); c.moveTo(0, -100); c.lineTo(sw, 0); c.stroke(); } c.lineWidth = 6; c.strokeStyle = INK;
  const fan = ['#d8382a', '#e8853a', '#ffd43b', '#a8541c', '#d8382a', '#e8853a', '#ffd43b'];
  fan.forEach((col, i) => { const a = -Math.PI / 2 - 1.1 + i * 0.37; c.fillStyle = col; c.beginPath(); c.ellipse(-40 + Math.cos(a) * 80, -170 + Math.sin(a) * 80, 34, 70, a + Math.PI / 2, 0, TAU); c.fill(); c.stroke(); });
  c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(0, -150, 80, 64, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#8a5a3a'; c.beginPath(); c.ellipse(64, -230, 30, 36, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#ffd43b'; c.beginPath(); c.moveTo(90, -236); c.lineTo(118, -228); c.lineTo(90, -222); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d8382a'; c.beginPath(); c.ellipse(92, -206, 9, 18, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(70, -240, 10, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(73, -240, 5, 0, TAU); c.fill();
  c.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; }; // a prop held by someone facing left is drawn mirrored
const bookProp = (c, a) => { c.save(); c.rotate(0.08); if (mirrored(c)) { c.translate(33, 0); c.scale(-1, 1); c.translate(-33, 0); } c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // the rhyme book
  c.fillStyle = '#3f8fd8'; c.fillRect(-10, -96, 86, 104); c.strokeRect(-10, -96, 86, 104); c.fillStyle = '#fbf6ea'; c.fillRect(-4, -90, 74, 92);
  c.save(); c.translate(32, -30); c.scale(0.2, 0.2); lamb(c); c.restore();
  c.fillStyle = INK; c.font = '14px Luckiest'; c.textAlign = 'center'; c.fillText('MARY HAD A', 33, -70); c.fillText('LITTLE LAMB', 33, -56); c.restore(); };
const magProp = (c, a) => { c.save(); c.rotate(0.06); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // Godey's Lady's Book
  c.fillStyle = '#f2e0b8'; c.fillRect(-8, -112, 84, 118); c.strokeRect(-8, -112, 84, 118);
  c.fillStyle = '#c4371f'; c.fillRect(-8, -112, 84, 30); c.fillStyle = '#fbf6ea'; c.font = '17px Luckiest'; c.textAlign = 'center'; c.fillText("GODEY'S", 34, -90);
  c.fillStyle = '#5a2e4a'; c.beginPath(); c.arc(34, -62, 9, 0, TAU); c.fill(); c.beginPath(); c.moveTo(34, -54); c.lineTo(14, -10); c.lineTo(54, -10); c.closePath(); c.fill();
  c.fillStyle = INK; c.font = '11px Luckiest'; c.fillText("LADY'S BOOK", 34, 2); c.restore(); };
const letterProp = (c, a) => { c.save(); c.rotate(-0.1); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#fbf6ea'; c.fillRect(-6, -70, 96, 62); c.strokeRect(-6, -70, 96, 62); c.beginPath(); c.moveTo(-6, -70); c.lineTo(42, -36); c.lineTo(90, -70); c.stroke();
  c.fillStyle = '#c4371f'; c.beginPath(); c.arc(42, -36, 9, 0, TAU); c.fill(); c.stroke(); c.restore(); };
const quillProp = (c, a) => { c.save(); c.rotate(-0.4); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a goose quill
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, -70, 10, -150); c.quadraticCurveTo(40, -70, 0, 0); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(8, -140); c.stroke(); c.fillStyle = INK; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(0, 16); c.closePath(); c.fill(); c.restore(); };
function calendar(ctx, S, at = 0) { // November 1863 (the 1st was a Sunday); a red marker circles the 26th, the last Thursday
  const u = S.u - at, k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 905); ctx.scale(k * 0.86, k * 0.86); ctx.rotate(-0.03); ctx.translate(-540, -1010);
  ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(110, 560, 860, 900, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c4371f'; ctx.beginPath(); ctx.roundRect(110, 560, 860, 170, [24, 24, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.font = '86px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fbf6ea'; ctx.fillText('NOVEMBER 1863', 540, 650);
  ctx.font = '40px Luckiest'; ctx.fillStyle = INK; ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => ctx.fillText(d, 175 + i * 122, 775));
  ctx.font = '50px Luckiest'; for (let d = 1; d <= 30; d++) { const i = d - 1, col = i % 7, row = Math.floor(i / 7); ctx.fillStyle = col === 4 ? '#c4371f' : INK; ctx.fillText(String(d), 175 + col * 122, 860 + row * 120); }
  const cx = 175 + 4 * 122, cy = 860 + 3 * 120, p = clamp((S.u - (S.at('November') - 0.9)) / 0.6);
  if (p > 0) { ctx.strokeStyle = '#d8281c'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 40 * p; i++) { const a = -1.2 + i / 40 * TAU * 1.08; ctx.lineTo(cx + Math.cos(a) * (70 + i * 0.3), cy + Math.sin(a) * (58 + i * 0.2)); } ctx.stroke(); }
  ctx.restore();
}

// ---- textures ----
const autumnTex = S => T.tex(S, 'autumn-wall', 2048, 1080, (c, w, h) => { // an orange plaid wall with a garland of maple leaves
  c.fillStyle = '#e8853a'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(168,60,20,0.28)'; for (let x = 0; x < w; x += 180) c.fillRect(x, 0, 60, h); for (let y = 0; y < h; y += 180) c.fillRect(0, y, w, 60);
  c.fillStyle = 'rgba(255,220,120,0.25)'; for (let x = 90; x < w; x += 180) c.fillRect(x, 0, 12, h); for (let y = 90; y < h; y += 180) c.fillRect(0, y, w, 12);
  c.strokeStyle = '#5a3a22'; c.lineWidth = 8; c.beginPath(); for (let x = 0; x <= w; x += 20) c.lineTo(x, 200 + Math.sin(x / 340 * Math.PI) * 60); c.stroke();
  for (let i = 0; i < 18; i++) { const x = 60 + i * 115, y = 210 + Math.sin(x / 340 * Math.PI) * 60 + 30; c.save(); c.translate(x, y); c.rotate(Math.sin(i * 2.1) * 0.5); c.fillStyle = AUTUMN[i % 4]; c.strokeStyle = '#1b1612'; c.lineWidth = 4;
    c.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - Math.PI / 2, r = j % 2 ? 16 : 40; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
});
const flagTex = S => T.tex(S, 'flag-1863', 1024, 640, (c, w, h) => { // stars and stripes
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fbf6ea' : '#c4371f'; c.fillRect(0, i * h / 13, w, h / 13 + 1); }
  c.fillStyle = '#2a3a7a'; c.fillRect(0, 0, w * 0.42, h * 7 / 13); c.fillStyle = '#fbf6ea';
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { const x = 30 + i * 58 + (r % 2) * 28, y = 34 + r * 64; c.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - Math.PI / 2, rr = j % 2 ? 6 : 15; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
});
const deskSign = (S, name) => T.sign(S, 'pres|' + name, name.toUpperCase(), { kind: 'paper', w: 768, h: 200 });

// ---- 3D props ----
const WALL = (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], autumnTex(S), { ink: 0 });
function dinner(w, x = 0, z = -1.0, wide = 2.4) { // a table set for Thanksgiving: cloth, a roast turkey, pumpkins, a pie, candles
  for (const dx of [-wide / 2 + 0.15, wide / 2 - 0.15]) for (const dz of [-0.35, 0.35]) w.box([x + dx, 0, z + dz], [0.08, 0.82, 0.08], '#5a3a22', { ink: 0.8 });
  w.box([x, 0.82, z], [wide + 0.2, 0.08, 1.1], '#f4efe4', { ink: 1, top: '#fbf6ea' });
  w.cyl([x, 0.9, z], 0.42, 0.03, '#f8f8f4', { n: 14, ink: 0.8 }); w.dome([x, 0.93, z], 0.3, '#7a3a12', { squash: 0.75, ink: 0 });
  for (const s of [-1, 1]) { w.cyl([x + s * 0.27, 0.95, z + 0.12], 0.06, 0.16, '#6a3210', { n: 6, ink: 0.7 }); w.dome([x + s * 0.27, 1.1, z + 0.12], 0.07, '#fbf6ea', { ink: 0 }); }
  for (const [dx, r] of [[-0.85, 0.12], [-0.65, 0.09], [0.8, 0.13]]) w.dome([x + dx, 0.86, z - 0.2], r, '#d8641a', { squash: 0.8, ink: 0 });
  w.cyl([x + 0.65, 0.86, z + 0.2], 0.17, 0.06, '#a8642a', { n: 12, ink: 0.7, top: '#8a4a1a' });
  for (const dx of [-0.4, 0.4]) { w.cyl([x + dx, 0.86, z - 0.35], 0.025, 0.24, '#fbf6ea', { n: 6, ink: 0.6 }); w.lamp([x + dx, 1.14, z - 0.35], '#ffb24a', { i: 0.7, r: 2, size: 0.18, bodySize: 0.03, flame: true }); }
}
function desk(w, x = 0, z = -1.2) { // a writing desk with an inkpot, a candle and a pile of letters
  w.box([x, 0, z], [1.6, 0.78, 0.8], '#6a4428', { ink: 1, top: '#8a5a32' });
  w.cyl([x - 0.5, 0.78, z - 0.15], 0.06, 0.1, '#1b1612', { n: 8, ink: 0.7 });
  for (let i = 0; i < 4; i++) w.box([x + 0.35 + (i % 2) * 0.05, 0.78 + i * 0.025, z - 0.1], [0.4, 0.02, 0.28], '#fbf6ea', { ink: 0.6 });
  w.cyl([x - 0.62, 0.78, z + 0.2], 0.03, 0.22, '#fbf6ea', { n: 6, ink: 0.6 }); w.lamp([x - 0.62, 1.03, z + 0.2], '#ffb24a', { i: 0.8, r: 2.2, size: 0.2, bodySize: 0.03, flame: true });
}

// ---- stage marks and cameras ----
const L2 = [-0.45, 0, 0.3], R2 = [0.45, 0, 0.3];
const TWO = (o = {}) => ({ target: [0, 1.2, 0.3], dist: 4.3, height: 0.15, ...o });
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o });
const ROOM = { set: 'room', table: false, light: 'day' };
const STUDY = (o = {}) => ({ set: 'room', table: false, light: 'day', wall: '#d8c8a8', ...o });

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ ...ROOM, move: { kind: 'snap', snapAt: 0.25, amount: 0.6 }, cam: { target: [0, 1.35, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: WALL, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] });

export const scenes = [
  { // 0.00 "The woman who wrote Mary Had a Little Lamb"
    start: 0, title: 'Thanksgiving',
    shots: [
      OPEN,
      { at: 'Mary', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: 'push', cam: { target: [0.1, 1.2, -1.6], dist: 3.3, height: 0.1 }, dof: 0.45,
        build: w => { WALL(w, S); const x = lerp(-1.6, -0.35, ease.outCubic(clamp(u / 0.8))); w.actor([x, 0, -1.2], c => lamb(c, { hop: Math.abs(Math.sin(u * 9)) * (u < 0.8 ? 1 : 0.3), step: u * 14 }), { h: 0.55 }); },
        actors: [act([0.45, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'smug', talk: true, hold: bookProp })] })) },
    ],
  },
  { // 3.06 "is the reason you get Thanksgiving."
    start: 2.95, title: 'The Reason', trans: 'smack',
    ...shot({ ...ROOM, move: { kind: 'push', amount: 0.6 }, cam: { target: [0, 1.25, -1.2], dist: 4.2, height: 0.35 }, dof: 0.35, build: (w, S) => { WALL(w, S); dinner(w); },
      weather: { kind: 'leaves', amount: 0.6 },
      actors: [act([-0.75, 0, -1.75], KIDA(), { pose: 'cheer', mood: 'laugh' }), act([0, 0, -1.8], CAST.host, { pose: 'present', mood: 'happy', react: [{ at: 'Thanksgiving', kind: 'jump' }] }), act([0.75, 0, -1.75], { ...CAST.woman(1), face: -1 }, { pose: 'cheer', mood: 'happy' })] },
      (ctx, u, S) => say(ctx, S, 'The *reason*', { at: S.at('reason') - 0.15, y: 380 })),
  },
  { // 5.54 "Her name? Sarah Josepha Hale."
    start: 5.4, title: 'Sarah Josepha Hale', trans: 'pop',
    shots: [
      shot({ ...ROOM, move: { kind: 'snap', snapAt: 0.1, amount: 0.4 }, cam: CU(0.2, -1.6, { dist: 2.5, target: [0.2, 1.5, -1.6] }), dof: 0.5, build: WALL,
        actors: [act([0.2, 0, -1.6], CAST.host, { pose: 'think', mood: 'confused', talk: true })] },
        (ctx, u, S) => say(ctx, S, 'Her *name*?', { at: 0.05, y: 380 })),
      { at: 'Sarah', trans: 'smack', ...shot(STUDY({ move: 'push', cam: { target: [0, 1.2, -1.5], dist: 3.8, height: 0.55 }, dof: 0.4, build: (w, S) => desk(w, 0, -1.2),
        actors: [act([0, 0, -1.9], SARAH, { pose: 'write', mood: 'determined' })],
        cards: [{ at: 0, name: 'Sarah Josepha Hale', sub: 'writer · editor', from: 0.05, dur: 1.7 }] })) },
    ],
  },
  { // 8.98 "In the 1800s, Thanksgiving was a mess."
    start: 8.85, title: 'The 1800s: A Mess', trans: 'smack',
    ...shot((u, S) => ({ ...ROOM, move: 'handheld', cam: { target: [0, 1.25, -1.2], dist: 4.4, height: 0.35, roll: 0.03 }, dof: 0.35,
      build: w => { WALL(w, S); dinner(w); const x = lerp(1.6, -1.8, (u * 0.45) % 1); w.actor([x, 0, -0.2], c => { c.scale(-1, 1); turkeyBird(c, { step: u * 18 }); }, { h: 0.7 }); },
      actors: [act([-0.75, 0, -1.75], { ...CAST.suit(0), face: 1 }, { pose: 'point', mood: 'angry', talk: true }), act([0.75, 0, -1.75], { ...CAST.woman(2), face: -1 }, { pose: 'halt', mood: 'furious', react: [{ at: 'mess', kind: 'shake' }] })] }),
      (ctx, u, S) => { T.count(ctx, S, 1800, { from: 1700, at: 0.1, dur: 0.5, y: 380, suffix: 's' }); T.stamp(ctx, S, 'MESS!', { at: S.at('mess') - 0.05, y: 600, rot: -0.14 }); }),
  },
  { // 12.32 "Every state picked its own day. Many didn't celebrate it at all."
    start: 12.2, title: 'Every State, Its Own Day', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { T.screen(ctx, S, OLD.scenes, { t: S.t, pose: 'present', mood: 'deadpan', talk: true, key: 'states' }); say(ctx, S, 'Its *own* day', { at: S.at('own') - 0.15, y: 330 }); } },
      { at: 'Many', trans: 'smack', ...shot({ ...ROOM, wall: '#9aa0b4', move: 'push', cam: { target: [0, 1.3, -1.4], dist: 3.6, height: 0.15 }, dof: 0.45,
        actors: [act([0, 0, -1.4], CAST.suit(1), { pose: 'fold', mood: 'tired', react: [{ at: 'all', kind: 'shake' }] })] },
        (ctx, u, S) => { say(ctx, S, 'Not at *all*', { at: S.at('all') - 0.2, y: 380 }); T.stamp(ctx, S, 'NO THANKS', { at: S.at('celebrate'), y: 620, size: 110, rot: 0.1 }); }) },
    ],
  },
  { // 17.10 "Sarah ran one of America's most popular magazines."
    start: 16.9, title: "Godey's Lady's Book", trans: 'pop',
    ...shot(STUDY({ move: 'push', cam: { target: [0, 1.45, -1.4], dist: 3.0, height: 0.1 }, dof: 0.5,
      build: (w, S) => { w.box([-0.9, 0, -2.3], [1.2, 0.75, 0.6], '#6a4428', { ink: 1, top: '#8a5a32' }); for (let i = 0; i < 4; i++) w.box([-1.3 + i * 0.27, 0.75, -2.3], [0.22, 0.12 + (i % 3) * 0.1, 0.3], '#f2e0b8', { ink: 0.8, top: '#c4371f' }); },
      actors: [act([-0.15, 0, -1.4], SARAH, { pose: 'hold', mood: 'smug', hold: magProp, react: [{ at: 'popular', kind: 'nod' }] })] }),
      (ctx, u, S) => { say(ctx, S, "*Godey's* Lady's Book", { at: 0.05, y: 330, size: 80 }); T.count(ctx, S, 150000, { from: 0, at: S.at('popular') - 0.4, dur: 0.8, y: 520, comma: true, size: 120, suffix: '+' }); }),
  },
  { // 20.74 "She used it to push for one national day of thanks."
    start: 20.6, title: 'One National Day', trans: 'smack',
    ...shot(STUDY({ move: { kind: 'snap', snapAt: 0.95, amount: 0.4 }, cam: { target: [0, 1.4, -1.6], dist: 3.8, height: 0.15 }, dof: 0.45, flare: 0.7,
      build: (w, S) => w.card([0, 2.1, -3.3], [2.6, 1.62], flagTex(S), { ink: 1 }),
      actors: [act([0, 0, -1.6], SARAH, { pose: 'raise', mood: 'determined', talk: false, react: [{ at: 'national', kind: 'jump' }] })] }),
      (ctx, u, S) => say(ctx, S, 'One national *day of thanks*', { at: S.at('national') - 0.2, y: 380 })),
  },
  { // 24.98 "She wrote to presidents, Taylor, Fillmore, Pierce, Buchanan. None of them acted."
    start: 24.85, title: 'Four Presidents', trans: 'smack',
    shots: [
      shot(STUDY({ move: 'push', cam: { target: [0, 1.3, -1.4], dist: 3.4, height: 0.2 }, dof: 0.45, build: (w, S) => desk(w, 0, -1.2),
        actors: [act([0, 0, -1.9], SARAH, { pose: 'hold', mood: 'happy', hold: letterProp })] }),
        (ctx, u, S) => say(ctx, S, 'Dear *Mr. President*', { at: S.at('presidents') - 0.2, y: 380 })),
      ...['Taylor', 'Fillmore', 'Pierce', 'Buchanan'].map((name, i) => ({ at: name, trans: i % 2 ? 'pop' : 'smack', ...shot({ ...ROOM, wall: ['#e8e0c8', '#d8e0e8', '#e8d8d0', '#d8e8d8'][i], move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.3, -1.6], dist: 3.3, height: 0.2, yaw: [0.1, -0.1, 0.08, -0.06][i] }, dof: 0.45,
        build: (w, S) => { w.box([0, 0, -1.2], [1.5, 0.8, 0.7], '#6a4428', { ink: 1, top: '#8a5a32' }); w.card([0, 0.55, -0.84], [1.1, 0.29], deskSign(S, name), { ink: 1 }); w.box([0.4, 0.8, -1.2], [0.3, 0.02, 0.22], '#fbf6ea', { ink: 0.6 }); },
        actors: [act([0, 0, -1.8], PRES[i], { pose: ['fold', 'shrug', 'facepalm', 'fold'][i], mood: ['tired', 'deadpan', 'tired', 'smug'][i], react: [{ at: 0.2, kind: 'shake' }] })] },
        (ctx, u, S) => T.stamp(ctx, S, ['NOPE', 'NO', 'ZZZ', 'NAH'][i], { at: 0.35, y: 520, x: 540 + (i % 2 ? -60 : 60), rot: i % 2 ? 0.14 : -0.14, size: 130 })) })),
      { at: 'None', trans: 'boom', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#c4371f', '#a8281c'] }); } },
    ],
  },
  { // 31.82 "She didn't quit."
    start: 31.7, title: "She Didn't Quit", trans: 'smack',
    ...shot(STUDY({ move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: { target: [0, 1.5, -1.4], dist: 3.0, height: 0.1 }, dof: 0.5, flare: 0.8,
      actors: [act([0, 0, -1.4], SARAH, { pose: 'fist', mood: 'determined', react: [{ at: 'quit', kind: 'jump' }] })] }),
      (ctx, u, S) => say(ctx, S, "She didn't *quit*", { at: 0, y: 380 })),
  },
  { // 32.74 "The country is torn apart by the Civil War."
    start: 32.7, title: 'The Civil War', trans: 'boom',
    ...shot({ set: 'landscape', hills: 0.5, trees: 4, light: 'dusk', move: 'push', cam: { target: [0, 1.2, -1], dist: 6.4, height: 0.3 }, dof: 0.25,
      weather: { kind: 'ash', amount: 0.7 },
      build: w => { w.smoke([-1.5, 0.2, -3], { size: 1.2, rise: 0.5, alpha: 0.7, rate: 0.8 }); w.smoke([1.6, 0.2, -3.5], { size: 1.1, rise: 0.5, alpha: 0.7, rate: 0.8 }); },
      crowds: [{ center: [-1.6, -2.4], size: [1.8, 2], n: 7, who: i => UNION(i) }, { center: [1.6, -2.4], size: [1.8, 2], n: 7, who: i => ({ ...REBEL(i), face: -1 }) }],
      actors: [act([-0.75, 0, -0.4], UNION(0), { pose: 'point', mood: 'furious' }), act([0.75, 0, -0.4], { ...REBEL(0), face: -1 }, { pose: 'point', mood: 'furious' })] },
      (ctx, u, S) => { say(ctx, S, 'The *Civil War*', { at: S.at('Civil') - 0.2, y: 380 }); if (S.u > S.at('torn') - 0.1) { ctx.save(); ctx.strokeStyle = '#1b1612'; ctx.lineWidth = 14; ctx.lineJoin = 'round'; const k = clamp((S.u - S.at('torn') + 0.1) / 0.3); ctx.beginPath(); for (let i = 0; i <= 12 * k; i++) ctx.lineTo(540 + (i % 2 ? 30 : -30), 500 + i * 110); ctx.stroke(); ctx.restore(); } }),
  },
  { // 35.70 "She writes one more letter to Abraham Lincoln."
    start: 35.6, title: 'One More Letter · 1863', trans: 'smack',
    shots: [
      shot(STUDY({ light: 'candle', move: 'push', cam: { target: [0, 1.25, -1.4], dist: 3.4, height: 0.25 }, dof: 0.45, build: (w, S) => desk(w, 0, -1.2),
        actors: [act([0, 0, -1.9], SARAH, { pose: 'write', mood: 'determined' })] }),
        (ctx, u, S) => { T.count(ctx, S, 1863, { from: 1850, at: 0.1, dur: 0.5, y: 380 }); say(ctx, S, 'One more *letter*', { at: S.at('letter') - 0.3, y: 540, size: 80 }); }),
      { at: 'Abraham', trans: 'boom', ...shot({ ...ROOM, wall: '#e8e0c8', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: { target: [0, 1.55, -1.6], dist: 3.9, height: 0.1 }, dof: 0.45, flare: 0.8,
        build: (w, S) => w.card([0, 2.1, -3.3], [2.6, 1.62], flagTex(S), { ink: 1 }),
        actors: [act([0, 0, -1.6], LINCOLN, { pose: 'hold', mood: 'think', hold: letterProp })],
        cards: [{ at: 0, name: 'Abraham Lincoln', sub: 'President · 1863', from: 'Abraham', dur: 1.2 }] }) },
    ],
  },
  { // 39.50 "Days later, Lincoln declares a national Thanksgiving,"
    start: 39.4, title: 'Lincoln Declares', trans: 'smack',
    shots: [
      shot({ ...ROOM, wall: '#e8e0c8', move: 'push', cam: { target: [0, 1.4, -1.6], dist: 3.9, height: 0.15 }, dof: 0.45,
        build: (w, S) => w.card([0, 2.1, -3.3], [2.6, 1.62], flagTex(S), { ink: 1 }),
        actors: [act([0, 0, -1.6], LINCOLN, { pose: 'write', mood: 'determined' })] },
        (ctx, u, S) => say(ctx, S, 'Days *later*', { at: S.at('later') - 0.2, y: 380 })),
      { at: 'declares', trans: 'boom', ...shot({ set: 'street', light: 'day', lit: 0, skyline: 'town', ships: 'none', move: { kind: 'snap', snapAt: 0.1, amount: 0.4 }, cam: { target: [0, 1.65, -0.8], dist: 5.6, height: 0.7 }, dof: 0.3, flare: 0.9,
        weather: { kind: 'petals', amount: 1.3, colors: ['#c4371f', '#fbf6ea', '#2a3a7a', '#ffd43b'] },
        build: (w, S) => { w.box([0, 0, -1.2], [1.3, 0.6, 0.9], '#c4371f', { ink: 1, top: '#8a5a32' }); w.card([0, 0.3, -0.74], [1.3, 0.6], flagTex(S), { ink: 1 }); },
        crowds: [{ center: [0, 0.35], size: [3.6, 0.7], n: 8, who: i => ({ ...CAST.crowd(i), face: -1, s: 0.85 }) }],
        actors: [act([0, 0.6, -1.2], LINCOLN, { pose: 'raise', mood: 'happy', talk: false })] },
        (ctx, u, S) => say(ctx, S, 'A national *Thanksgiving*', { at: S.at('national') - 0.2, y: 330 })) },
    ],
  },
  { // 43.62 "the last Thursday in November."
    start: 43.5, title: 'The Last Thursday', trans: 'smack',
    draw(ctx, u, S) {
      ctx.fillStyle = '#e8853a'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 1000); ctx.rotate(u * 0.25); ctx.fillStyle = '#f29a4a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
      calendar(ctx, S, 0); say(ctx, S, 'The last *Thursday*', { at: S.at('last') - 0.2, y: 360 });
    },
  },
  { // 46.42 "One woman, one pen,"
    start: 46.3, title: 'One Woman, One Pen', trans: 'smack',
    ...shot(STUDY({ light: 'candle', move: { kind: 'push', amount: 0.6 }, cam: { target: [0, 1.5, -1.4], dist: 2.9, height: 0.1 }, dof: 0.5, flare: 0.7,
      actors: [act([0, 0, -1.4], SARAH, { pose: 'hold', mood: 'smug', hold: quillProp, react: [{ at: 'pen', kind: 'nod' }] })] }),
      (ctx, u, S) => say(ctx, S, 'One woman, one *pen*', { at: S.at('woman') - 0.2, y: 380 })),
  },
  { // 49.24 "and a holiday the whole country shares."
    start: 49.2, title: 'A Holiday We Share', trans: 'circle',
    ...shot({ set: 'landscape', hills: 0.4, trees: 5, light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.25, -1.4], dist: 5.4, height: 0.7 }, dof: 0.3, flare: 0.6,
      weather: { kind: 'leaves', amount: 1.0 }, build: w => dinner(w, 0, -1.0, 2.6),
      crowds: [{ center: [0, -3.2], size: [6, 1.6], n: 9, who: i => ({ ...CAST.crowd(i), s: 0.9 }) }],
      actors: [act([-0.9, 0, -1.8], SARAH, { pose: 'cheer', mood: 'laugh' }), act([-0.3, 0, -1.85], CAST.kid(2), { pose: 'cheer', mood: 'laugh' }), act([0.3, 0, -1.85], LINCOLN, { pose: 'wave', mood: 'happy' }), act([0.9, 0, -1.8], { ...CAST.host, face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'shares', kind: 'jump' }] })] },
      (ctx, u, S) => say(ctx, S, 'The whole country *shares*', { at: S.at('whole') - 0.2, y: 380 })),
  },
  // 51.82 "Every legend has a beginning." — the loop: back to the autumn wall, exactly as the video starts
  T.loop({ shots: [shot({ ...ROOM, move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: WALL, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] })] }, { start: 51.7, title: 'Thanksgiving', trans: 'circle' }),
];
function KIDA() { return { ...CAST.kid(0), face: 1 }; }

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.9, type: 'pop', gain: 0.35 }, { t: 1.1, type: 'boing', gain: 0.3 }, { t: 1.5, type: 'boing', gain: 0.25 }, { t: 2.0, type: 'squeak', gain: 0.3 },
  { t: 3.0, type: 'whoosh', gain: 0.3 }, { t: 3.2, type: 'ding', gain: 0.3 }, { t: 4.1, type: 'cheer', gain: 0.4 }, { t: 4.2, type: 'sparkle', gain: 0.3 },
  { t: 5.45, type: 'zip', gain: 0.3 }, { t: 5.7, type: 'squeak', gain: 0.3 }, { t: 6.5, type: 'pop', gain: 0.35 }, { t: 6.6, type: 'zip', gain: 0.25 },
  { t: 8.9, type: 'whoosh', gain: 0.35 }, { t: 9.0, type: 'counter', gain: 0.3 }, { t: 9.8, type: 'honk', gain: 0.35 }, { t: 10.6, type: 'flop', gain: 0.3 }, { t: 11.2, type: 'slam', gain: 0.45 }, { t: 11.3, type: 'glass', gain: 0.3 },
  { t: 12.25, type: 'whoosh', gain: 0.3 }, { t: 14.4, type: 'pop', gain: 0.3 }, { t: 14.95, type: 'slam', gain: 0.35 }, { t: 15.6, type: 'buzzer', gain: 0.25 },
  { t: 16.95, type: 'pop', gain: 0.3 }, { t: 18.3, type: 'counter', gain: 0.35 }, { t: 19.3, type: 'ding', gain: 0.3 },
  { t: 20.65, type: 'whoosh', gain: 0.3 }, { t: 22.4, type: 'slideup', gain: 0.35 }, { t: 23.5, type: 'cheer', gain: 0.3 },
  { t: 24.9, type: 'zip', gain: 0.3 }, { t: 25.4, type: 'pop', gain: 0.25 },
  { t: 26.35, type: 'whoosh', gain: 0.3 }, { t: 26.7, type: 'slam', gain: 0.35 }, { t: 27.15, type: 'whoosh', gain: 0.3 }, { t: 27.5, type: 'slam', gain: 0.35 },
  { t: 27.95, type: 'whoosh', gain: 0.3 }, { t: 28.3, type: 'slam', gain: 0.35 }, { t: 28.75, type: 'whoosh', gain: 0.3 }, { t: 29.1, type: 'slam', gain: 0.35 },
  { t: 30.15, type: 'boom', gain: 0.35 }, { t: 30.6, type: 'buzzer', gain: 0.35 },
  { t: 31.75, type: 'hit', gain: 0.4 }, { t: 32.3, type: 'ding', gain: 0.3 },
  { t: 32.75, type: 'boom', gain: 0.45 }, { t: 34.0, type: 'crack', gain: 0.45 }, { t: 35.2, type: 'hit', gain: 0.3 },
  { t: 35.65, type: 'whoosh', gain: 0.25 }, { t: 35.8, type: 'counter', gain: 0.3 }, { t: 37.3, type: 'zip', gain: 0.3 }, { t: 38.3, type: 'boom', gain: 0.35 }, { t: 38.4, type: 'pop', gain: 0.3 },
  { t: 39.45, type: 'whoosh', gain: 0.3 }, { t: 41.55, type: 'boom', gain: 0.4 }, { t: 41.7, type: 'cheer', gain: 0.45 }, { t: 42.9, type: 'sparkle', gain: 0.35 },
  { t: 43.55, type: 'pop', gain: 0.35 }, { t: 44.4, type: 'zip', gain: 0.35 }, { t: 44.85, type: 'squeak', gain: 0.35 }, { t: 45.6, type: 'ding', gain: 0.4 },
  { t: 46.35, type: 'whoosh', gain: 0.3 }, { t: 48.35, type: 'sparkle', gain: 0.35 },
  { t: 49.25, type: 'whoosh', gain: 0.3 }, { t: 50.4, type: 'cheer', gain: 0.45 }, { t: 50.9, type: 'ding', gain: 0.35 },
  { t: 51.75, type: 'pop', gain: 0.3 }, { t: 52.1, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 116, root: 'F', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 2.95, mood: 'intro' }, { from: 2.95, to: 12.2, mood: 'groove' }, { from: 12.2, to: 16.9, mood: 'tense' },
    { from: 16.9, to: 24.85, mood: 'drive' }, { from: 24.85, to: 31.7, mood: 'sad' }, { from: 31.7, to: 39.4, mood: 'tense' },
    { from: 39.4, to: 51.7, mood: 'triumph' }, { from: 51.7, to: 55.6, mood: 'groove' },
  ],
};
