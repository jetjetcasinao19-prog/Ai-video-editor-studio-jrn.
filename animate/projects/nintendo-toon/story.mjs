// "Nintendo Is 137 Years Old" — 2.5D STICKMAN CARTOON remake of ../nintendo-vox (the fifth
// short), on the same voice-over and word timings. The host throws Nintendo a 137th birthday,
// Fusajiro opens a little card shop in Kyoto, a new boss tries taxis and instant rice, the
// money runs out, a young engineer's toy arm saves the company, and the card shop grows into
// a giant — then the last shot is the first shot again: "…has a beginning." → "Nintendo is
// 137 years old…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in nintendo-vox): Fusajiro Yamauchi founded Nintendo in
// Kyoto in 1889 making hanafuda playing cards; Hiroshi Yamauchi became president in 1949; in
// the 1960s Nintendo tried a taxi company and instant rice; Gunpei Yokoi's extending arm became
// the Ultra Hand (1966), selling over a million; Yokoi later led the team behind the Game Boy
// (1989) (Nintendo company history; BBC).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../nintendo-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'Nintendo Is 137 Years Old',
  slug: 'nintendo-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 53.6,
  voice: '../nintendo-vox/voice.mp3',
  seed: 61,
  hook: { text: 'Nintendo is *137* years old', label: 'NINTENDO', y: 0.14 },
  brandKit: '',
  punch: ['137', 'cards.', 'broke.', 'toy.', 'million.', 'giant.'],
};

// ---- the cast ----
const FUSAJIRO = { outfit: 'robe', coat: '#2a3a5a', pattern: 'dots', patternColor: '#e8c34a', hair: 'short', hairColor: '#1b1612', mustache: 'thick', skin: 'light', belt: '#c4371f' };
const HIROSHI = { outfit: 'suit', coat: '#26221e', shirt: '#f4efe4', tie: '#d8382a', hair: 'side', hairColor: '#1b1612', glasses: 'square', skin: 'light', emotion: 'smug' };
const YOKOI = { outfit: 'labcoat', shirt: '#3f8fd8', hair: 'short', hairColor: '#1b1612', glasses: 'round', skin: 'light' };
const WORKER = i => ({ ...CAST.worker(i), skin: 'light', hairColor: '#1b1612' });
const KID = i => ({ ...CAST.kid(i), skin: ['light', 'tan', 'white', 'brown'][i % 4] });
const SAKURA = ['#ffc0d8', '#ffd8e8', '#ff9ec0', '#ffffff'];

// ---- hanafuda: the flower cards (motif 0 crane + sun, 1 cherry blossom, 2 full moon, 3 iris, 4 maple) ----
function hanafuda(c, x, y, s = 1, m = 0, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK;
  c.fillStyle = '#1b1612'; c.beginPath(); c.roundRect(-62, -96, 124, 192, 10); c.fill();
  c.fillStyle = '#f6efdc'; c.beginPath(); c.roundRect(-54, -88, 108, 176, 6); c.fill();
  c.lineWidth = 3;
  if (m === 0) { c.fillStyle = '#d8382a'; c.beginPath(); c.arc(0, -36, 34, 0, TAU); c.fill(); c.stroke(); // the sun
    c.fillStyle = '#3d8458'; for (const [px, py] of [[-22, 30], [10, 18], [30, 40]]) { c.beginPath(); c.ellipse(px, py, 26, 14, 0, 0, TAU); c.fill(); c.stroke(); } // the pine
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-10, 58, 24, 12, -0.3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8382a'; c.beginPath(); c.arc(-30, 46, 5, 0, TAU); c.fill(); } // the crane
  else if (m === 1) { c.strokeStyle = '#5a3a22'; c.lineWidth = 7; c.beginPath(); c.moveTo(-50, 70); c.quadraticCurveTo(-10, 0, 40, -70); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK;
    for (const [px, py] of [[-28, 34], [4, -6], [30, -50], [-6, 56], [22, 18]]) { c.fillStyle = '#ff9ec0'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(px + Math.cos(a) * 9, py + Math.sin(a) * 9, 7, 0, TAU); c.fill(); } c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill(); }
    c.fillStyle = '#d8382a'; c.fillRect(-40, -70, 26, 84); c.strokeRect(-40, -70, 26, 84); } // the poem ribbon
  else if (m === 2) { c.fillStyle = '#d8382a'; c.fillRect(-54, -88, 108, 110); c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(0, -30, 36, 0, TAU); c.fill(); c.stroke(); // the moon on a red sky
    c.fillStyle = '#1b1612'; c.beginPath(); c.moveTo(-54, 88); c.lineTo(-54, 20); c.quadraticCurveTo(0, -10, 54, 30); c.lineTo(54, 88); c.closePath(); c.fill(); } // the hill
  else if (m === 3) { c.strokeStyle = '#3d8458'; c.lineWidth = 6; for (const px of [-24, 0, 24]) { c.beginPath(); c.moveTo(px, 84); c.lineTo(px + 4, -20); c.stroke(); } c.lineWidth = 3; c.strokeStyle = INK;
    for (const [px, py] of [[-22, -30], [4, -46], [28, -24]]) { c.fillStyle = '#7a4ac8'; for (const a of [-0.6, 0.6, Math.PI]) { c.beginPath(); c.ellipse(px + Math.sin(a) * 10, py - Math.cos(a) * 10, 7, 14, a, 0, TAU); c.fill(); c.stroke(); } } }
  else { c.strokeStyle = '#5a3a22'; c.lineWidth = 6; c.beginPath(); c.moveTo(50, -84); c.quadraticCurveTo(-10, -20, -40, 80); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK;
    for (const [px, py] of [[20, -50], [-14, 0], [-30, 50], [24, 20]]) { c.fillStyle = '#e8501c'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 7 : 18; c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); } }
  c.restore();
}
const cardProp = m => (c, a) => { c.save(); c.rotate(0.12); hanafuda(c, 0, -56, 0.5, m); c.restore(); };
function cardFan(ctx, S, o = {}) { // five hanafuda fan out of the bottom of the frame
  const u = S.u - (o.at ?? 0); if (u < 0) return; const k = ease.outBack(clamp(u / 0.45)), x = o.x ?? 540, y = o.y ?? 1500, s = o.s ?? 1.9;
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.26 * k; ctx.save(); ctx.translate(x, y + (1 - k) * 600); ctx.rotate(a); hanafuda(ctx, 0, -190 * s * 0.55, s, i, 0); ctx.restore(); }
}
const riceProp = (c, a) => { c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a steaming bowl of instant rice
  c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -34, 30, Math.PI, 0); c.fill(); c.stroke();
  c.fillStyle = '#d8382a'; c.beginPath(); c.moveTo(-40, -34); c.lineTo(40, -34); c.quadraticCurveTo(36, 4, 0, 6); c.quadraticCurveTo(-36, 4, -40, -34); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f6efdc'; for (const px of [-20, 0, 20]) { c.beginPath(); c.arc(px, -18, 5, 0, TAU); c.fill(); }
  c.strokeStyle = '#a8743a'; c.lineWidth = 4; c.beginPath(); c.moveTo(10, -50); c.lineTo(50, -96); c.moveTo(20, -46); c.lineTo(62, -88); c.stroke(); c.restore(); };
function ultraHand(c, ext, s = 1) { // lazy tongs: two scissor handles, a zigzag that stretches, a red grabber
  c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const n = 4, bar = 34, L = lerp(16, 60, clamp(ext)), hh = Math.sqrt(Math.max(4, bar * bar - (L / 2) * (L / 2))) * 0.62;
  const zig = sgn => { c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= n * 2; i++) c.lineTo(i * L / 2, (i % 2 ? hh : 0) * sgn); };
  for (const [w, col] of [[11, INK], [6, '#ffd43b']]) { c.lineWidth = w; c.strokeStyle = col; zig(1); c.stroke(); zig(-1); c.stroke(); }
  c.fillStyle = '#f4f0e4'; c.strokeStyle = INK; c.lineWidth = 4; for (const sy of [-1, 1]) { c.beginPath(); c.arc(-14, sy * 16, 12, 0, TAU); c.fill(); c.stroke(); }
  const ex = n * L; c.fillStyle = '#d8382a'; for (const sy of [-1, 1]) { c.beginPath(); c.moveTo(ex, sy * 4); c.quadraticCurveTo(ex + 24, sy * 22, ex + 30, sy * 6); c.lineTo(ex + 22, sy * 4); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
const handProp = ext => (c, a) => { c.save(); c.rotate(-0.55); ultraHand(c, ext, 1.1); c.restore(); };
function gameBoy(ctx, x, y, s, u) { // the handheld: grey shell, green screen, d-pad, two buttons
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
  ctx.fillStyle = '#cfcbc2'; ctx.beginPath(); ctx.moveTo(-250, -420); ctx.lineTo(250, -420); ctx.lineTo(250, 340); ctx.quadraticCurveTo(250, 420, 150, 420); ctx.lineTo(-250, 420); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a5a6a'; ctx.beginPath(); ctx.roundRect(-200, -370, 400, 330, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9bbc0f'; ctx.fillRect(-140, -330, 280, 250); ctx.lineWidth = 6; ctx.strokeRect(-140, -330, 280, 250);
  ctx.fillStyle = '#306230'; const drop = (u * 160) % 200; // a little block falling, as on a puzzle game
  for (const [bx, by] of [[-40, -110], [0, -110], [40, -110], [-80, -110], [0, -150], [40, -150], [80, -110]]) ctx.fillRect(bx - 18, by - 18, 36, 36);
  ctx.fillRect(-20 - 18, -330 + drop * 0.9 - 18 + 30, 36, 36); ctx.fillRect(18, -330 + drop * 0.9 - 18 + 30, 36, 36);
  ctx.fillStyle = '#26221e'; ctx.lineWidth = 6; ctx.fillRect(-170, 70, 110, 36); ctx.fillRect(-133, 33, 36, 110); // the d-pad
  ctx.fillStyle = '#a8285a'; for (const [bx, by] of [[110, 70], [180, 30]]) { ctx.beginPath(); ctx.arc(bx, by, 34, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#8a8a92'; for (const bx of [-50, 30]) { ctx.save(); ctx.translate(bx, 200); ctx.rotate(-0.45); ctx.beginPath(); ctx.roundRect(-36, -10, 72, 20, 10); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 8; for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(150 + i * 18, 320); ctx.rotate(-0.45); ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 40); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function brokeChart(ctx, S, at = 0) { // a Vox-style chart: the money line falls off a cliff
  const u = S.u - at; if (u < 0) return; const k = clamp(u / 0.9), pts = [[180, 980], [330, 900], [480, 960], [610, 1010], [740, 1180], [880, 1420]];
  ctx.save(); ctx.fillStyle = 'rgba(251,246,234,0.94)'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(120, 760, 840, 760, 26); ctx.fill(); ctx.stroke();
  ctx.font = '54px Luckiest'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('NINTENDO $$$', 540, 840);
  ctx.strokeStyle = '#c8c0ae'; ctx.lineWidth = 3; for (let y = 900; y <= 1460; y += 80) { ctx.beginPath(); ctx.moveTo(170, y); ctx.lineTo(920, y); ctx.stroke(); }
  const n = (pts.length - 1) * k, i0 = Math.floor(n); ctx.strokeStyle = '#d8382a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i <= i0; i++) ctx.lineTo(...pts[i]); let end = pts[i0];
  if (i0 < pts.length - 1) { const f = n - i0; end = [lerp(pts[i0][0], pts[i0 + 1][0], f), lerp(pts[i0][1], pts[i0 + 1][1], f)]; ctx.lineTo(...end); } ctx.stroke();
  const [ex, ey] = end, [px, py] = pts[Math.max(0, Math.min(pts.length - 2, i0))], ang = Math.atan2(ey - py, ex - px);
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang); ctx.fillStyle = '#d8382a'; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-20, -24); ctx.lineTo(-20, 24); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.restore();
}

// ---- textures ----
const wallTex = S => T.tex(S, 'hanafuda-wall', 2048, 1080, (c, w, h) => { // a red lacquer wall with flower cards pinned on it
  c.fillStyle = '#b8281c'; c.fillRect(0, 0, w, h); c.fillStyle = '#a2221a'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 30, h);
  for (let i = 0; i < 14; i++) hanafuda(c, 90 + (i % 7) * 300 + (i > 6 ? 150 : 0), i > 6 ? 760 : 330, 1.05, i % 5, Math.sin(i * 2.3) * 0.18);
});
const shojiTex = S => T.tex(S, 'shoji', 2048, 1080, (c, w, h) => { // paper screen walls in a wooden frame
  c.fillStyle = '#5a3a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6efdc';
  for (let x = 30; x < w; x += 340) for (let y = 30; y < h - 200; y += 130) c.fillRect(x, y, 140, 110), c.fillRect(x + 160, y, 140, 110);
  c.fillStyle = '#7a5032'; c.fillRect(0, h - 200, w, 200);
});
const shopTex = S => T.tex(S, 'card-shop', 1024, 940, (c, w, h) => { // the shop's front: dark wood, a paper window, an indigo curtain, a sign
  c.fillStyle = '#6a4428'; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = '#f6efdc'; for (let x = 70; x < 400; x += 110) for (let y = 330; y < 820; y += 120) c.fillRect(x, y, 90, 100);
  c.fillStyle = '#2a3a7a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(470 + i * 160, 300, 150, 300, 8); c.fill(); c.stroke(); }
  c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(700, 420, 52, 0, TAU); c.fill(); c.fillStyle = '#2a3a7a'; c.beginPath(); c.arc(700, 420, 30, 0, TAU); c.fill();
  c.fillStyle = '#26221e'; c.fillRect(470, 620, 470, 260);
  c.fillStyle = '#f2c230'; c.beginPath(); c.roundRect(110, 60, w - 220, 180, 14); c.fill(); c.stroke();
  c.font = '120px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#b8281c'; c.lineWidth = 14; c.strokeStyle = INK; c.strokeText('NINTENDO', w / 2, 156); c.fillText('NINTENDO', w / 2, 156);
});
const taxiTex = S => T.tex(S, 'taxi-side', 1024, 256, (c, w, h) => { // a checker stripe and two doors
  c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 40) for (let r = 0; r < 2; r++) { c.fillStyle = ((x / 40) + r) % 2 ? INK : '#fff'; c.fillRect(x, 100 + r * 40, 40, 40); }
  c.strokeStyle = INK; c.lineWidth = 6; for (const x of [330, 600]) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x, h - 10); c.stroke(); }
});
const boxTex = S => T.tex(S, 'ultra-box', 512, 512, (c, w, h) => { // the toy's box
  c.fillStyle = '#3f8fd8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.25)'; c.save(); c.translate(w / 2, h * 0.62); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, 320); c.lineTo(30, 320); c.closePath(); c.fill(); } c.restore();
  c.save(); c.translate(150, 340); c.rotate(-0.5); ultraHand(c, 0.8, 1.6); c.restore();
  c.font = '92px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const [t, y] of [['ULTRA', 80], ['HAND', 170]]) { c.lineWidth = 16; c.strokeStyle = INK; c.strokeText(t, w / 2, y); c.fillStyle = '#ffd43b'; c.fillText(t, w / 2, y); }
  c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
});

// ---- 3D props ----
const WALL = (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], wallTex(S), { ink: 0 });
const SHOJI = (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], shojiTex(S), { ink: 0 });
function pagoda(w, x, z, s = 1) { // five red storeys, dark roofs, a spire
  let y = 0; for (let i = 0; i < 5; i++) { const r = (1.0 - i * 0.13) * s, hgt = 0.55 * s;
    w.box([x, y, z], [r * 1.3, hgt, r * 1.3], '#c4371f', { ink: 0.8, top: '#a82a18' }); y += hgt;
    w.cone([x, y, z], r * 1.25, 0.32 * s, '#2a2a34', { n: 4, ink: 0.8 }); y += 0.12 * s; }
  w.cyl([x, y, z], 0.05 * s, 1.1 * s, '#c9a227', { n: 6, ink: 0.6 });
}
function torii(w, x, z, s = 1) {
  for (const dx of [-0.9, 0.9]) w.cyl([x + dx * s, 0, z], 0.11 * s, 2.5 * s, '#d8382a', { n: 8, ink: 0.9 });
  w.box([x, 2.45 * s, z], [2.8 * s, 0.2 * s, 0.24 * s], '#26221e', { ink: 0.9 }); w.box([x, 2.0 * s, z], [2.2 * s, 0.14 * s, 0.16 * s], '#d8382a', { ink: 0.9 });
}
function shop(w, S, x, z, grow = 0) { // the card shop; grow 0 → 1 stacks floors on until it is a tower
  const H = 2.2 + grow * 7.5;
  w.box([x, 0, z], [2.6, H, 1.2], grow > 0.02 ? '#c4371f' : '#6a4428', { ink: 1, frontTex: grow > 0.02 ? null : shopTex(S), top: '#3a3a44' });
  if (grow > 0.02) { w.card([x, 1.1, z + 0.62], [2.6, 2.2], shopTex(S), { ink: 1 }); for (let y = 2.6; y < H - 0.4; y += 0.9) w.box([x, y, z + 0.6], [2.2, 0.5, 0.04], '#9fd0f0', { ink: 0.8 }); w.card([x, H + 1.0, z], [2.6, 0.8], T.sign(S, 'giant', 'NINTENDO', { kind: 'board', bg: '#d8382a' }), { ink: 1 }); }
  w.box([x, H, z], [3.1, 0.16, 1.6], '#2a2a34', { ink: 1 }); w.cone([x, H + 0.16, z], 1.4, 0.5, '#2a2a34', { n: 4, ink: 1 });
}
function taxi(w, S, x, z) { // a boxy 1960s taxi, side-on
  w.box([x, 0.22, z], [2.3, 0.55, 1.0], '#f2c230', { ink: 1, top: '#f8d850', frontTex: taxiTex(S) });
  w.box([x - 0.1, 0.77, z], [1.25, 0.48, 0.94], '#f2c230', { ink: 1, top: '#f8d850' });
  w.box([x - 0.1, 0.82, z + 0.47], [1.05, 0.32, 0.02], '#9fd0f0', { ink: 0.8 });
  for (const dx of [-0.72, 0.72]) w.box([x + dx, 0, z + 0.42], [0.46, 0.46, 0.2], '#26221e', { ink: 0.9 });
  w.card([x - 0.1, 1.42, z], [0.62, 0.24], T.sign(S, 'taxi', 'TAXI', { kind: 'board', bg: '#d8382a', w: 512, h: 200 }), { ink: 1 });
}
function shelf(w, S, x = 0, z = -2.6) { // a toy-store shelf of Ultra Hand boxes
  w.box([x, 0, z], [2.6, 2.2, 0.5], '#c9965a', { ink: 1, top: '#d9a86a' });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) w.box([x - 0.93 + i * 0.62, 0.15 + r * 1.0, z + 0.3], [0.52, 0.8, 0.18], '#3f8fd8', { ink: 1, frontTex: boxTex(S) });
}
function cardStacks(w, x, z) { for (let i = 0; i < 6; i++) w.box([x + [-0.9, -0.62, 0.75, -0.9, 0.62, 0.9][i], 0.9, z - 0.25 + Math.floor(i / 3) * 0.4], [0.3, 0.1 + (i % 2) * 0.12, 0.2], ['#f6efdc', '#d8382a'][i % 2], { ink: 0.8 }); }

// ---- stage marks and cameras ----
const L2 = [-0.45, 0, 0.3], R2 = [0.45, 0, 0.3];
const TWO = (o = {}) => ({ target: [0, 1.2, 0.3], dist: 4.3, height: 0.15, ...o });
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o });
const ROOM = { set: 'room', table: false, light: 'day' };
const KYOTO = (o = {}) => ({ set: 'landscape', hills: 0.3, trees: 0, light: 'day', weather: { kind: 'petals', amount: 0.8, colors: SAKURA }, ...o });

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ ...ROOM, move: { kind: 'snap', snapAt: 0.25, amount: 0.6 }, cam: { target: [0, 1.35, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: WALL, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] });

export const scenes = [
  { // 0.00 "Nintendo is 137 years old,"
    start: 0, title: 'Nintendo',
    shots: [
      OPEN,
      { at: '137', trans: 'smack', ...shot({ ...ROOM, move: 'push', cam: CU(0.38, -1.6, { yaw: 0.2, dist: 2.5, target: [0.38, 1.45, -1.6] }), dof: 0.45, build: WALL,
        actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'smug', talk: true, hold: cardProp(0) })] },
        (ctx, u, S) => T.count(ctx, S, 137, { from: 1, at: 0.05, dur: 0.9, y: 640 })) },
      { at: 'years', trans: 'pop', ...shot({ ...ROOM, move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: { target: [0.2, 1.6, -1.6], dist: 4.1, height: 0.1 }, dof: 0.4, build: WALL,
        weather: { kind: 'petals', amount: 1.4, colors: ['#ffd43b', '#3f8fd8', '#d8382a', '#4caa5a'] },
        actors: [act([0.2, 0, -1.6], { ...CAST.host, hat: 'party', hatColor: '#3f8fd8' }, { pose: 'cheer', mood: 'laugh', talk: true, react: [{ at: 0.05, kind: 'jump' }] })] }) },
    ],
  },
  { // 3.26 "and it started with playing cards."
    start: 3.2, title: 'It Started With Cards', trans: 'smack',
    ...shot({ ...ROOM, move: 'push', cam: { target: [0, 1.5, -1.6], dist: 3.6, height: 0.1 }, dof: 0.45, build: WALL,
      actors: [act([0, 0, -1.6], CAST.host, { pose: 'present', mood: 'happy', talk: true, react: [{ at: 'playing', kind: 'nod' }] })] },
      (ctx, u, S) => cardFan(ctx, S, { at: S.at('playing') - 0.15, y: 1640, s: 1.7 })),
  },
  { // 7.32 "Kyoto, Japan. Fusajiro Yamauchi"
    start: 7.2, title: 'Kyoto, Japan · 1889', trans: 'circle',
    shots: [
      shot((u, S) => KYOTO({ move: { kind: 'rise', amount: 0.5 }, cam: { target: [0, 2.2, -4], dist: 8.0, height: 0.15 }, dof: 0.2, flare: 0.6,
        build: w => { pagoda(w, 1.3, -7, 1.1); torii(w, -1.3, -4.6); pagoda(w, -3.5, -10, 0.8); } }),
        (ctx, u, S) => { say(ctx, S, 'Kyoto, *Japan*', { at: 0.05, y: 330 }); T.count(ctx, S, 1889, { from: 1850, at: 0.4, dur: 0.6, y: 520, size: 150 }); }),
      { at: 'Fusajiro', trans: 'smack', ...shot({ set: 'room', light: 'day', wall: '#e8d8b8', move: 'push', cam: { target: [-0.6, 1.3, -1.4], dist: 3.6, height: 0.2 }, dof: 0.4,
        build: (w, S) => { SHOJI(w, S); cardStacks(w, -0.6, -0.8); },
        actors: [act([-0.6, 0, -1.75], { ...FUSAJIRO, face: 1 }, { pose: 'wave', mood: 'happy' })],
        cards: [{ at: 0, name: 'Fusajiro Yamauchi', sub: 'card maker, Kyoto', from: 0.05, dur: 1.6 }] }) },
    ],
  },
  { // 9.98 "opens a small shop making Japanese playing cards."
    start: 10.45, title: 'Hanafuda', trans: 'smack',
    shots: [
      shot((u, S) => KYOTO({ move: 'push', cam: { target: [0, 1.4, -2.2], dist: 5.4, height: 0.2, yaw: 0.08 }, dof: 0.3,
        build: w => { shop(w, S, 0, -2.6); pagoda(w, 3.5, -9, 0.9); },
        actors: [act([-1.05, 0, -1.6], FUSAJIRO, { pose: 'present', mood: 'happy', react: [{ at: 'shop', kind: 'nod' }] })] })),
      { at: 'Japanese', trans: 'pop', draw(ctx, u, S) { // flat: the cards themselves, fanned on a red lacquer tray
        ctx.fillStyle = '#b8281c'; ctx.fillRect(0, 0, S.W, S.H); ctx.fillStyle = '#a2221a'; for (let x = 0; x < S.W; x += 64) ctx.fillRect(x, 0, 30, S.H);
        cardFan(ctx, S, { at: 0, y: 1250, s: 3.0 }); say(ctx, S, '*Hanafuda*', { at: 0.1, y: 360 }); say(ctx, S, 'flower cards', { at: 0.35, y: 470, size: 70 }); } },
    ],
  },
  { // 14.02 "Decades later, a new boss, Hiroshi Yamauchi, wants more than cards."
    start: 13.9, title: 'A New Boss · 1949', trans: 'smack',
    shots: [
      shot({ set: 'room', light: 'day', wall: '#e8d8b8', move: 'push', cam: { target: [-0.6, 1.3, -1.4], dist: 3.8, height: 0.2 }, dof: 0.4,
        build: (w, S) => { SHOJI(w, S); cardStacks(w, -0.6, -0.8); }, weather: { kind: 'leaves', amount: 0.7 },
        actors: [act([-0.6, 0, -1.75], { ...FUSAJIRO, hair: 'bald', beard: 'long', beardColor: '#eeeae0', mustache: 'thick' }, { pose: 'idle', mood: 'tired' })] },
        (ctx, u, S) => T.count(ctx, S, 1949, { from: 1889, at: 0.1, dur: 1.0, y: 420 })),
      { at: 'boss', trans: 'boom', ...shot({ ...ROOM, wall: '#26221e', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: { target: [0, 1.45, -1.4], dist: 3.6, height: 0.1 }, dof: 0.45, flare: 0.9,
        actors: [act([0, 0, -1.4], HIROSHI, { pose: 'hips', mood: 'smug', react: [{ at: 0.1, kind: 'nod' }] })],
        cards: [{ at: 0, name: 'Hiroshi Yamauchi', sub: 'the new boss · 1949', from: 'Hiroshi', dur: 1.6 }] }) },
      { at: 'wants', trans: 'smack', ...shot({ ...ROOM, wall: '#26221e', move: 'push', cam: CU(0, -1.4, { dist: 2.6, target: [0, 1.5, -1.4] }), dof: 0.5,
        actors: [act([0, 0, -1.4], HIROSHI, { pose: 'pointUp', mood: 'determined', talk: false })] },
        (ctx, u, S) => say(ctx, S, 'More than *cards*', { at: S.at('more') - 0.1, y: 400 })) },
    ],
  },
  { // 19.24 "Nintendo tries a taxi company."
    start: 19.1, title: 'A Taxi Company', trans: 'whip',
    ...shot((u, S) => ({ set: 'street', light: 'day', lit: 0, skyline: 'modern', ships: 'none', move: 'track', cam: { target: [0, 1.0, -0.5], dist: 6.0, height: 0.25 }, dof: 0.3,
      build: w => taxi(w, S, 0.45, -1.6),
      actors: [act([-0.5, 0, 0.3], HIROSHI, { pose: 'present', mood: 'smug', react: [{ at: 'taxi', kind: 'nod' }] })] }),
      (ctx, u, S) => say(ctx, S, 'A *taxi* company', { at: S.at('taxi') - 0.15, y: 360 })),
  },
  { // 21.70 "Instant rice."
    start: 21.6, title: 'Instant Rice', trans: 'smack',
    ...shot({ ...ROOM, wall: '#f2e0a8', move: { kind: 'snap', snapAt: 0.1, amount: 0.4 }, cam: { target: [0, 1.45, -1.4], dist: 2.9, height: 0.1 }, dof: 0.5,
      actors: [act([0, 0, -1.4], HIROSHI, { pose: 'hold', mood: 'happy', hold: riceProp })] },
      (ctx, u, S) => say(ctx, S, 'Instant *rice*', { at: 0.05, y: 380 })),
  },
  { // 22.96 "None of it lasts."
    start: 22.85, title: 'None of It Lasts', trans: 'boom',
    ...shot({ ...ROOM, wall: '#9aa0b4', move: 'handheld', cam: { target: [0, 1.4, -1.4], dist: 3.6, height: 0.1, roll: 0.04 }, dof: 0.45,
      actors: [act([0, 0, -1.4], HIROSHI, { pose: 'facepalm', mood: 'sad', react: [{ at: 'lasts', kind: 'flinch' }] })] },
      (ctx, u, S) => { T.stamp(ctx, S, 'FLOP!', { at: S.at('None') - 0.05, y: 520, rot: -0.16 }); T.stamp(ctx, S, 'FLOP!', { at: S.at('lasts') - 0.1, y: 780, x: 640, rot: 0.12, size: 120 }); }),
  },
  { // 24.48 "By the mid-1960s, Nintendo is close to going broke."
    start: 24.4, title: 'Close to Broke', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { T.screen(ctx, S, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.scale(1.04, 1.04); c.translate(-540, -1140); brokeChart(c, { u: S.u + 0.3 }, 0); c.restore(); },
          { pose: 'present', mood: 'worried', talk: true, key: 'broke', ph: 1060 }); say(ctx, S, 'Mid-*1960s*', { at: S.at('mid') - 0.1, y: 330 }); } },
      { at: 'close', trans: 'smack', ...shot({ ...ROOM, wall: '#9aa0b4', light: 'night', move: { kind: 'push', amount: 0.6 }, cam: { target: [0, 1.4, -1.4], dist: 3.8, height: 0.15 }, dof: 0.45,
        actors: [act([0, 0, -1.4], HIROSHI, { pose: 'shrug', mood: 'worried', react: [{ at: 'broke', kind: 'shake' }] })] },
        (ctx, u, S) => T.stamp(ctx, S, 'BROKE?', { at: S.at('broke') - 0.05, y: 560, rot: -0.16 })) },
    ],
  },
  { // 28.78 "Then the boss visits a card factory and spots a young engineer,"
    start: 28.7, title: 'The Card Factory', trans: 'circle',
    shots: [
      shot((u, S) => ({ set: 'workshop', move: 'track', cam: { target: [0, 1.25, -0.6], dist: 5.8, height: 0.3 }, dof: 0.3,
        build: w => { for (let i = 0; i < 3; i++) { w.box([-1.6 + i * 1.6, 0, -2.2], [1.2, 0.85, 0.8], '#8a9aa6', { ink: 1, top: '#f6efdc' }); cardStacks(w, -1.6 + i * 1.6 + 0.25, -2.2); } },
        actors: [act([-0.8, 0, -1.5], WORKER(0), { pose: 'write', mood: 'tired' }), act([0.9, 0, -1.5], WORKER(1), { pose: 'write', mood: 'tired' }), act([0, 0, -0.2], HIROSHI, { pose: 'fold', mood: 'deadpan' })] })),
      { at: 'spots', trans: 'smack', ...shot((u, S) => ({ set: 'workshop', move: { kind: 'snap', snapAt: 0.15, amount: 0.5 }, cam: { target: [0, 1.45, -0.6], dist: 3.9, height: 0.1 }, dof: 0.5,
        actors: [act([0.35, 0, -0.6], { ...YOKOI, face: -1 }, { pose: 'hold', mood: 'laugh', hold: handProp(0.5 + 0.45 * Math.sin(u * 5)) })] }),
        (ctx, u, S) => say(ctx, S, 'A young *engineer*', { at: S.at('engineer') - 0.15, y: 380 })) },
    ],
  },
  { // 32.90 "Gunpei Yokoi, playing with an arm he built for fun."
    start: 32.8, title: 'Gunpei Yokoi', trans: 'smack',
    ...shot((u, S) => ({ set: 'workshop', move: 'orbit', cam: { target: [0, 1.4, 0.3], dist: 3.6, height: 0.15, arc: 0.4 }, dof: 0.45,
      build: w => w.lamp && w.lamp([0.9, 1.9, -0.4], '#ffd27a', { i: 1.4, r: 3, size: 0.3 }),
      actors: [act([0.35, 0, 0.3], { ...YOKOI, face: -1 }, { pose: 'hold', mood: 'laugh', hold: handProp(0.5 + 0.5 * Math.sin(u * 4.5)), react: [{ at: 'fun', kind: 'jump' }] })],
      cards: [{ at: 0, name: 'Gunpei Yokoi', sub: 'young engineer', from: 0.05, dur: 1.6 }] }),
      (ctx, u, S) => say(ctx, S, 'Built for *fun*', { at: S.at('built') - 0.1, y: 380 })),
  },
  { // 36.45 "He tells him, turn it into a toy."
    start: 36.35, title: 'Turn It Into a Toy', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'workshop', move: 'push', cam: TWO({ dist: 4.6, target: [0, 1.35, 0.3] }), dof: 0.4,
        actors: [act(L2, HIROSHI, { pose: 'point', mood: 'determined', talk: true }), act(R2, { ...YOKOI, face: -1 }, { pose: 'shrug', mood: 'surprised' })] })),
      { at: 'turn', trans: 'smack', ...shot((u, S) => ({ set: 'workshop', move: { kind: 'snap', snapAt: 0.4, amount: 0.4 }, cam: TWO({ dist: 5.0, target: [0, 1.45, 0.3], yaw: 0.1 }), dof: 0.45,
        actors: [act(L2, HIROSHI, { pose: 'pointUp', mood: 'laugh', talk: true }), act(R2, { ...YOKOI, face: -1 }, { pose: 'cheer', mood: 'wow', react: [{ at: 'toy', kind: 'jump' }] })] }),
        (ctx, u, S) => { say(ctx, S, '"Turn it into a *toy*"', { at: S.at('turn') - 0.1, y: 360 }); T.bulb(ctx, S, { at: S.at('toy') - 0.1, x: 860, y: 560, s: 0.65 }); }) },
    ],
  },
  { // 39.44 "The Ultra Hand sells over a million."
    start: 39.35, title: 'Ultra Hand · 1966', trans: 'boom',
    shots: [
      shot((u, S) => ({ set: 'room', table: false, light: 'day', wall: '#f4efe4', move: 'push', cam: { target: [0, 1.3, -1.6], dist: 4.6, height: 0.2 }, dof: 0.35, flare: 0.7,
        build: w => shelf(w, S), weather: { kind: 'petals', amount: 0.9, colors: ['#ffd43b', '#3f8fd8', '#d8382a'] },
        actors: [act([0.4, 0, -1.4], { ...KID(1), face: -1 }, { pose: 'hold', mood: 'laugh', hold: handProp(0.5 + 0.5 * Math.sin(u * 6)) })] }),
        (ctx, u, S) => { say(ctx, S, '*Ultra Hand*', { at: 0.05, y: 330 }); T.count(ctx, S, 1966, { from: 1949, at: 0.25, dur: 0.5, y: 470, size: 120 }); }),
      { at: 'million', trans: 'smack', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#3f8fd8', '#2a6ab8'] }); } },
    ],
  },
  { // 42.46 "And that engineer? He later led the team behind the Game Boy,"
    start: 42.35, title: 'That Engineer?', trans: 'smack',
    shots: [
      shot({ ...ROOM, wall: '#26221e', light: 'night', move: { kind: 'push', amount: 0.6 }, cam: CU(0, -1.4, { dist: 3.0, target: [0, 1.45, -1.4] }), dof: 0.5, flare: 0.8,
        actors: [act([0, 0, -1.4], YOKOI, { pose: 'think', mood: 'smug', react: [{ at: 'engineer', kind: 'nod' }] })] },
        (ctx, u, S) => say(ctx, S, 'That *engineer*?', { at: S.at('engineer') - 0.1, y: 380 })),
      { at: 'later', trans: 'smack', ...shot({ set: 'lab', light: 'day', move: 'push', cam: { target: [0, 1.3, 0.7], dist: 4.8, height: 0.2 }, dof: 0.35,
        actors: [act([-0.85, 0, 0.9], CAST.engineer(1), { pose: 'write', mood: 'happy' }), act([0, 0, 1.0], { ...YOKOI, hairColor: '#4a4a4a' }, { pose: 'present', mood: 'smug', talk: false }), act([0.85, 0, 0.9], { ...CAST.engineer(2), face: -1 }, { pose: 'think', mood: 'think' })] },
        (ctx, u, S) => say(ctx, S, 'He led the *team*', { at: S.at('team') - 0.2, y: 360 })) },
      { at: 'Game', trans: 'boom', draw(ctx, u, S) { // flat: the handheld spins in on a sunburst
        ctx.fillStyle = '#ffd43b'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 1000); ctx.rotate(u * 0.3); ctx.fillStyle = '#ffb52e'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 1050); ctx.rotate((1 - k) * -0.8); gameBoy(ctx, 0, 0, 0.95 * k, u); ctx.restore();
        say(ctx, S, 'The *Game Boy*', { at: 0.05, y: 330 }); T.count(ctx, S, 1989, { from: 1966, at: 0.3, dur: 0.5, y: 1620, size: 120 }); } },
    ],
  },
  { // 47.04 "a card shop that became a gaming giant."
    start: 46.95, title: 'A Gaming Giant', trans: 'smack',
    shots: [
      shot((u, S) => KYOTO({ move: 'push', cam: { target: [0, 1.4, -2.2], dist: 5.4, height: 0.2, yaw: 0.08 }, dof: 0.3,
        build: w => { shop(w, S, 0, -2.6); pagoda(w, 3.5, -9, 0.9); },
        actors: [act([-1.05, 0, -1.6], FUSAJIRO, { pose: 'wave', mood: 'happy' })] }),
        (ctx, u, S) => say(ctx, S, 'A card *shop*', { at: 0.05, y: 360 })),
      { at: 'became', trans: 'smack', ...shot((u, S) => { const g = ease.outBack(clamp((u - 0.15) / 0.9)); return KYOTO({ move: { kind: 'push', amount: 0.15 }, cam: { target: [0, 1.6 + g * 3.8, -2.2], dist: 6.4 + g * 8.5, height: 0.1 }, dof: 0.25, flare: 0.9,
        weather: { kind: 'petals', amount: 1.3, colors: ['#ffd43b', '#3f8fd8', '#d8382a', '#ff9ec0'] },
        build: w => { shop(w, S, 0, -2.6, g); pagoda(w, 3.5, -9, 0.9); },
        actors: [act([-1.0, 0, -1.2], FUSAJIRO, { pose: 'cheer', mood: 'wow' }), act([-0.1, 0, -0.9], HIROSHI, { pose: 'cheer', mood: 'laugh' }), act([0.85, 0, -1.2], { ...YOKOI, face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'giant', kind: 'jump' }] })] }); },
        (ctx, u, S) => say(ctx, S, 'A gaming *giant*', { at: S.at('gaming') - 0.15, y: 360 })) },
    ],
  },
  // 51.32 "Every legend has a beginning." — the loop: back to the hanafuda wall, exactly as the video starts
  T.loop({ shots: [shot({ ...ROOM, move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: WALL, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] })] }, { start: 51.2, title: 'Nintendo', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.8, type: 'zip', gain: 0.3 }, { t: 0.9, type: 'counter', gain: 0.35 }, { t: 2.4, type: 'pop', gain: 0.4 }, { t: 2.45, type: 'cheer', gain: 0.35 }, { t: 2.5, type: 'honk', gain: 0.3 },
  { t: 3.25, type: 'whoosh', gain: 0.3 }, { t: 4.75, type: 'slideup', gain: 0.35 }, { t: 5.0, type: 'sparkle', gain: 0.3 },
  { t: 7.25, type: 'whoosh', gain: 0.35 }, { t: 7.6, type: 'counter', gain: 0.3 }, { t: 8.9, type: 'pop', gain: 0.3 }, { t: 9.05, type: 'zip', gain: 0.25 },
  { t: 10.5, type: 'whoosh', gain: 0.3 }, { t: 11.1, type: 'ding', gain: 0.3 }, { t: 11.75, type: 'pop', gain: 0.4 }, { t: 11.85, type: 'slideup', gain: 0.3 },
  { t: 13.95, type: 'zip', gain: 0.3 }, { t: 14.0, type: 'counter', gain: 0.3 }, { t: 15.2, type: 'slam', gain: 0.45 }, { t: 15.85, type: 'pop', gain: 0.3 }, { t: 17.15, type: 'whoosh', gain: 0.3 }, { t: 17.4, type: 'ding', gain: 0.3 },
  { t: 19.15, type: 'whoosh', gain: 0.45 }, { t: 19.6, type: 'honk', gain: 0.45 }, { t: 20.3, type: 'honk', gain: 0.3 },
  { t: 21.65, type: 'pop', gain: 0.35 }, { t: 21.9, type: 'sizzle', gain: 0.3 },
  { t: 22.9, type: 'boom', gain: 0.35 }, { t: 22.95, type: 'slam', gain: 0.4 }, { t: 23.3, type: 'slam', gain: 0.35 }, { t: 23.6, type: 'buzzer', gain: 0.3 },
  { t: 24.45, type: 'whoosh', gain: 0.3 }, { t: 24.7, type: 'pop', gain: 0.3 }, { t: 26.45, type: 'slidedown', gain: 0.45 }, { t: 27.5, type: 'slam', gain: 0.4 }, { t: 27.6, type: 'crack', gain: 0.35 },
  { t: 28.75, type: 'whoosh', gain: 0.3 }, { t: 30.2, type: 'hit', gain: 0.25 }, { t: 31.1, type: 'zip', gain: 0.4 }, { t: 31.3, type: 'squeak', gain: 0.35 },
  { t: 32.85, type: 'pop', gain: 0.3 }, { t: 34.9, type: 'squeak', gain: 0.3 }, { t: 35.3, type: 'squeak', gain: 0.25 }, { t: 35.75, type: 'boing', gain: 0.4 },
  { t: 36.4, type: 'whoosh', gain: 0.25 }, { t: 37.7, type: 'pop', gain: 0.3 }, { t: 38.2, type: 'ding', gain: 0.45 }, { t: 38.3, type: 'sparkle', gain: 0.35 },
  { t: 39.4, type: 'boom', gain: 0.35 }, { t: 39.6, type: 'cheer', gain: 0.3 }, { t: 40.0, type: 'counter', gain: 0.3 }, { t: 41.25, type: 'coins', gain: 0.45 }, { t: 41.3, type: 'pop', gain: 0.35 },
  { t: 42.4, type: 'whoosh', gain: 0.3 }, { t: 42.8, type: 'ding', gain: 0.25 }, { t: 43.9, type: 'zip', gain: 0.3 },
  { t: 45.65, type: 'boom', gain: 0.35 }, { t: 45.75, type: 'sparkle', gain: 0.45 }, { t: 46.1, type: 'counter', gain: 0.3 },
  { t: 47.0, type: 'whoosh', gain: 0.3 }, { t: 48.35, type: 'slideup', gain: 0.5 }, { t: 48.6, type: 'boom', gain: 0.3 }, { t: 49.6, type: 'cheer', gain: 0.4 }, { t: 49.7, type: 'ding', gain: 0.35 },
  { t: 51.25, type: 'pop', gain: 0.3 }, { t: 51.6, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 120, root: 'D', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 3.2, mood: 'intro' }, { from: 3.2, to: 13.9, mood: 'groove' }, { from: 13.9, to: 19.1, mood: 'drive' },
    { from: 19.1, to: 22.85, mood: 'groove' }, { from: 22.85, to: 28.7, mood: 'sad' }, { from: 28.7, to: 36.35, mood: 'tense' },
    { from: 36.35, to: 51.2, mood: 'triumph' }, { from: 51.2, to: 53.6, mood: 'groove' },
  ],
};
