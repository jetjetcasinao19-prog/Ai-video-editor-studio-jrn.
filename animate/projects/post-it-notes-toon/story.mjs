// "This Glue Was a Failure" — 2.5D STICKMAN CARTOON remake of ../post-it-notes-vox (the
// second short), on the same voice-over and word timings. The host opens in front of a wall
// of sticky notes, Spencer Silver's glue fails upward, Art Fry loses his bookmarks in the
// choir, and the last shot is the first shot again: "…has a beginning." → "This glue was a
// failure."
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in post-it-notes-vox): Spencer Silver made the weak,
// reusable adhesive at 3M in 1968; Art Fry had the bookmark idea in his church choir in
// 1974; 3M test-marketed "Press 'n Peel" in 1977, it flopped; the 1978 "Boise Blitz" gave
// free samples in Boise, Idaho; Post-it Notes went on sale across the US in 1980
// (3M company history; Smithsonian Magazine).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../post-it-notes-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'This Glue Was a Failure',
  slug: 'post-it-notes-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 52.3,
  voice: '../post-it-notes-vox/voice.mp3',
  seed: 31,
  hook: { text: 'This glue was a *FAILURE*', label: 'POST-IT NOTES', y: 0.14 },
  brandKit: '',
  punch: ['failure.', 'opposite.', 'clicks.', 'flops.', 'quit.', 'icon.'],
};

// ---- the cast ----
const SPENCER = { outfit: 'labcoat', shirt: '#4caa5a', hair: 'side', hairColor: '#5a3a22', glasses: 'square', tie: '#2e3a5a' };
const ART = { outfit: 'suit', coat: '#3a5a8a', shirt: '#f4efe4', tie: '#e8c34a', hair: 'short', hairColor: '#3a2a1a', glasses: 'square', mustache: null };
const ART_CHOIR = { ...ART, outfit: 'robe', coat: '#7a1f3a', pattern: null, tie: null };
const CHOIR = (i = 0) => ({ outfit: 'robe', coat: '#7a1f3a', hair: ['bun', 'bald', 'curly', 'long'][i % 4], hairColor: ['#8a5a2a', '#6a6a6a', '#1b1612', '#c9a24a'][i % 4] });
const SELLER = { outfit: 'suit', coat: '#c4371f', tie: '#ffd43b', hat: 'fedora', hatColor: '#3a2a1a', hair: 'short', mustache: 'thin' };
const YEL = '#ffe45c';

// ---- textures ----
const NOTE_COLS = [YEL, YEL, YEL, '#ff9ec4', YEL, '#8fd3ff', YEL, '#b6f08a', '#ffb35c'];
function stickyNote(c, x, y, s, col, rot, seed) { // one sticky note: a square, a curled corner, a few scribbles
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(-s / 2 + 5, -s / 2 + 8, s, s);
  c.fillStyle = col; c.fillRect(-s / 2, -s / 2, s, s);
  c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(-s / 2, -s / 2, s, s * 0.14); // the sticky strip
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.moveTo(s / 2, s / 2 - s * 0.22); c.lineTo(s / 2 - s * 0.22, s / 2); c.lineTo(s / 2, s / 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,30,20,0.55)'; c.lineWidth = Math.max(2, s * 0.03); c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const yy = -s * 0.12 + i * s * 0.2, len = s * (0.35 + ((seed * 7 + i * 3) % 5) * 0.08); c.beginPath(); c.moveTo(-s * 0.32, yy); for (let k = 1; k <= 6; k++) c.lineTo(-s * 0.32 + len * k / 6, yy + Math.sin(k * 2 + seed + i) * s * 0.025); c.stroke(); }
  c.strokeStyle = 'rgba(27,22,18,0.6)'; c.lineWidth = Math.max(2, s * 0.02); c.strokeRect(-s / 2, -s / 2, s, s);
  c.restore();
}
const noteWall = S => T.tex(S, 'note-wall', 2048, 1080, (c, w, h) => { // the opening wall: pastel teal, covered in notes
  c.fillStyle = '#9fd3c7'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 48, h);
  let n = 0; for (let y = 70; y < h + 60; y += 150) for (let x = 60 + ((y / 150) % 2) * 70; x < w + 60; x += 160) { const r = Math.sin(n * 12.9898) * 43758.5453, f = r - Math.floor(r); stickyNote(c, x + (f - 0.5) * 30, y + (f - 0.5) * 24, 118, NOTE_COLS[n % NOTE_COLS.length], (f - 0.5) * 0.26, n); n++; }
});
const noteTex = (S, col = YEL, key = 'y') => T.tex(S, 'note|' + key, 256, 256, (c, w) => stickyNote(c, w / 2, w / 2, w * 0.96, col, 0, 3));
const monitorTex = S => T.tex(S, 'monitor', 512, 384, (c, w, h) => { // a 1980s office monitor framed in notes
  c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#26324a'; c.fillRect(48, 40, w - 96, h - 96);
  c.fillStyle = '#7ad87a'; c.font = '30px monospace'; for (let i = 0; i < 5; i++) c.fillRect(80, 70 + i * 40, 120 + (i * 53) % 180, 12);
  [[30, 30, -0.2], [w - 34, 40, 0.18], [40, h - 60, 0.15], [w - 40, h - 70, -0.12], [w / 2, 22, 0.05]].forEach(([x, y, r], i) => stickyNote(c, x, y, 92, NOTE_COLS[i * 2 % NOTE_COLS.length], r, i));
  c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
});
const stainedGlass = S => T.tex(S, 'church-wall', 2048, 1080, (c, w, h) => { // a stone wall with three bright windows
  c.fillStyle = '#e2d6bc'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,100,70,0.35)'; c.lineWidth = 4;
  for (let y = 0; y < h; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 70) % 2 ? 0 : 70; x < w; x += 140) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 70); c.stroke(); } }
  const cols = ['#e0405a', '#3f8fd8', '#ffd43b', '#4caa5a', '#9a5ac8', '#ff8a3a'];
  [w * 0.22, w * 0.5, w * 0.78].forEach((cx, k) => {
    const ww = 250, top = 150, bot = 820, path = () => { c.beginPath(); c.moveTo(cx - ww / 2, bot); c.lineTo(cx - ww / 2, top + ww / 2); c.arc(cx, top + ww / 2, ww / 2, Math.PI, 0); c.lineTo(cx + ww / 2, bot); c.closePath(); };
    c.save(); path(); c.clip(); let n = k * 5;
    for (let y = top; y < bot; y += 62) for (let x = cx - ww / 2; x < cx + ww / 2; x += 62) { c.fillStyle = cols[n++ % cols.length]; c.fillRect(x, y, 62, 62); }
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(cx - ww / 2, top, ww * 0.3, bot - top);
    c.strokeStyle = INK; c.lineWidth = 7; for (let y = top; y < bot; y += 62) { c.beginPath(); c.moveTo(cx - ww / 2, y); c.lineTo(cx + ww / 2, y); c.stroke(); } for (let x = cx - ww / 2; x < cx + ww / 2; x += 62) { c.beginPath(); c.moveTo(x, top); c.lineTo(x, bot); c.stroke(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = 16; path(); c.stroke();
  });
});
const padsTex = S => T.tex(S, 'pads-front', 512, 256, (c, w, h) => { // a stall front stacked with pads
  c.fillStyle = '#c9965a'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) stickyNote(c, 50 + (i % 6) * 82, 70 + Math.floor(i / 6) * 110, 74, NOTE_COLS[i % NOTE_COLS.length], ((i * 37) % 10 - 5) * 0.02, i);
  c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
});
const storeFront = S => T.tex(S, 'store-front', 520, 600, (c, w, h) => { // the 1980 shop: white boards, a big window full of pads, a red door
  c.fillStyle = '#f4efe4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,80,60,0.25)'; c.lineWidth = 4; for (let y = 0; y < h; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.lineWidth = 8; c.strokeStyle = INK;
  c.fillStyle = '#bfe0f0'; c.fillRect(w * 0.06, h * 0.45, w * 0.56, h * 0.36); c.strokeRect(w * 0.06, h * 0.45, w * 0.56, h * 0.36);
  for (let i = 0; i < 8; i++) stickyNote(c, w * 0.12 + (i % 4) * w * 0.13, h * 0.53 + Math.floor(i / 4) * h * 0.15, 58, NOTE_COLS[(i * 3) % NOTE_COLS.length], (i % 3 - 1) * 0.1, i);
  c.fillStyle = '#c4371f'; c.fillRect(w * 0.68, h * 0.48, w * 0.24, h * 0.52); c.strokeRect(w * 0.68, h * 0.48, w * 0.24, h * 0.52);
  c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(w * 0.72, h * 0.76, 7, 0, TAU); c.fill();
});
const glueLabel = S => T.sign(S, 'glue-label', 'SUPER GLUE', { kind: 'paper', bg: '#ffd43b', color: '#c4271f', w: 512, h: 360 });

// ---- 3D props ----
const wallOf = tex => (w, S) => w.card([0, 2.2, -3.42], [8.4, 4.4], tex(S), { ink: 0 });
const NOTEWALL = wallOf(noteWall), CHURCH = wallOf(stainedGlass);
function glueBottle(w, S, x, y, z, s = 1) {
  w.cyl([x, y, z], 0.1 * s, 0.3 * s, '#f4f4f0', { n: 12, ink: 0.9 });
  w.cone([x, y + 0.3 * s, z], 0.1 * s, 0.16 * s, '#d8382a', { n: 12, ink: 0.9 });
  w.card([x, y + 0.15 * s, z + 0.105 * s], [0.18 * s, 0.13 * s], glueLabel(S), { ink: 1 });
}
function desk(w, S) { // the office desk of the room set (table at −0.6, −0.8, 0.9 m): a monitor in notes, a pad
  w.box([-0.6, 0.9, -1.15], [0.12, 0.12, 0.12], '#3a3a40', { ink: 0.8 });
  w.box([-0.6, 1.02, -1.2], [0.86, 0.62, 0.14], '#d8d2c4', { ink: 1, frontTex: monitorTex(S), top: '#c8c2b4' });
  w.card([-0.15, 0.905, -0.55], [0.2, 0.2], noteTex(S), { pitch: -Math.PI / 2, ink: 1 });
}
// a note lying on the lab bench that peels up and sticks back down (lift 0..1)
function peelNote(w, S, lift, x = 0, z = 0.1, s = 0.36, y = 0.955) {
  const th = lift * 1.35, p = -Math.PI / 2 + th, zh = z + s / 2;
  w.card([x, y + (s / 2) * Math.cos(p), zh + (s / 2) * Math.sin(p)], [s, s], noteTex(S), { pitch: p, ink: 1 });
}
function stall(w, S, sign) {
  w.box([-0.3, 0, -0.6], [1.5, 0.95, 0.6], '#c9965a', { ink: 1, frontTex: padsTex(S), top: '#d9a86a' });
  for (const sx of [-1, 1]) w.cyl([-0.3 + sx * 0.7, 0.95, -0.6], 0.04, 1.2, '#6a4a2a', { n: 5 });
  w.card([-0.3, 2.3, -0.6], [1.7, 0.55], T.sign(S, 'pnp', sign, { kind: 'plank', w: 1024, h: 330 }), { ink: 1 });
}

// ---- hand props ----
const glueProp = (c, a) => { c.save(); c.rotate(-a + 0.2); c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#f4f4f0'; c.fillRect(-14, -58, 30, 60); c.strokeRect(-14, -58, 30, 60);
  c.fillStyle = '#d8382a'; c.beginPath(); c.moveTo(-10, -58); c.lineTo(12, -58); c.lineTo(1, -84); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd43b'; c.fillRect(-14, -42, 30, 20); c.strokeRect(-14, -42, 30, 20); c.restore(); };
const padProp = (c, a) => { c.save(); c.rotate(-a + 0.15); c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#e8c840'; c.fillRect(-8, -50, 58, 58); c.fillStyle = YEL; c.fillRect(-8, -56, 58, 58); c.strokeRect(-8, -56, 58, 58);
  c.strokeStyle = 'rgba(40,30,20,0.6)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, -38 + i * 12); c.lineTo(30 + i * 4, -38 + i * 12); c.stroke(); } c.restore(); };
const hymnProp = (c, a) => { c.save(); c.rotate(-a + 0.2); c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#f4efe4'; c.fillRect(4, -84, 12, 30); c.strokeRect(4, -84, 12, 30); c.fillRect(24, -80, 12, 26); c.strokeRect(24, -80, 12, 26); // two paper bookmarks
  c.fillStyle = '#7a1f2a'; c.fillRect(-10, -62, 56, 70); c.strokeRect(-10, -62, 56, 70); c.fillStyle = '#e8c34a'; c.fillRect(-2, -50, 40, 5); c.fillRect(-2, -8, 40, 5); c.restore(); };

// ---- 2D overlays ----
function slips(ctx, S, at = 0) { // the bookmarks tumbling out of the hymn book
  for (let i = 0; i < 9; i++) {
    const p = S.u - at - i * 0.11; if (p < 0) continue;
    const x = S.W / 2 + 60 + Math.sin(i * 2.1) * 230 + Math.sin(p * 4 + i) * 50, y = 760 + p * 640 + (i % 3) * 30; if (y > 1700) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(p * 5 + i) * 0.7); ctx.fillStyle = '#f4efe4'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(-24, -50, 48, 100); ctx.strokeRect(-24, -50, 48, 100); ctx.restore();
  }
}
function bulb(ctx, S, at = 0, x = 790, y = 380) { // the idea: a light bulb pops on above his head
  const u = S.u - at; if (u < 0) return; const k = ease.outBack(clamp(u / 0.3));
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.strokeStyle = T.YELLOW; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + u * 0.8, r0 = 112, r1 = 150 + 14 * Math.sin(u * 12 + i); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.fillStyle = '#fff3a0'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -10, 78, 0.75 * Math.PI, 0.25 * Math.PI); ctx.lineTo(30, 80); ctx.lineTo(-30, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-32, 80, 64, 40); ctx.strokeRect(-32, 80, 64, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-30, -38, 14, 26, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
function stamp(ctx, S, text, at = 0, x = 540, y = 560, rot = -0.14) { // a red rubber stamp that slams down
  const u = S.u - at; if (u < 0) return; const k = clamp(u / 0.14), sc = lerp(2.4, 1, ease.outCubic(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.25 + 0.75 * k;
  ctx.font = '150px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(text).width;
  ctx.strokeStyle = '#d8281c'; ctx.lineWidth = 16; ctx.strokeRect(-tw / 2 - 40, -100, tw + 80, 190);
  ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.strokeText(text, 0, 6); ctx.fillStyle = '#d8281c'; ctx.fillText(text, 0, 6); ctx.restore();
}

// ---- stage marks and cameras ----
const L2 = [-0.45, 0, 0.3], R2 = [0.45, 0, 0.3];
const TWO = (o = {}) => ({ target: [0, 1.2, 0.3], dist: 4.3, height: 0.15, ...o });
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 1.95, height: 0.05, ...o });
const LABSP = [0.3, 0, 0.9]; // Spencer in front of the lab bench (it runs z −0.8…0.4)
const L2L = [-0.45, 0, 0.9], R2L = [0.45, 0, 0.9];

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ set: 'room', table: false, light: 'day', move: { kind: 'snap', snapAt: 0.25, amount: 0.6 }, cam: { target: [0, 1.35, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: NOTEWALL, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] });

export const scenes = [
  { // 0.02 "This glue was a failure." — three pictures in two seconds
    start: 0, title: 'Post-it Notes',
    shots: [
      OPEN,
      { at: 'was', trans: 'smack', ...shot({ set: 'room', table: false, light: 'day', move: 'push', cam: CU(0.38, -1.6, { yaw: 0.2 }), dof: 0.45, build: NOTEWALL,
        actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'smug', talk: true, hold: glueProp })] }) },
      { at: 'failure', trans: 'pop', ...shot((u, S) => ({ set: 'room', light: 'day', move: { kind: 'push', amount: 0.5 }, cam: { target: [-0.6, 1.1, -0.7], dist: 1.65, height: 0.2, roll: -0.05 }, dof: 0.5,
        build: w => glueBottle(w, S, -0.6, 0.9, -0.7), hits: [0.08] }), (ctx, u, S) => stamp(ctx, S, 'FAIL', 0.1, 540, 900)) },
    ],
  },
  { // 2.28 "Now it's on desks everywhere."
    start: 2.2, title: 'On Every Desk', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'room', light: 'day', wall: '#cfe0e8', move: 'push', cam: { target: [-0.1, 1.2, -0.8], dist: 4.2, height: 0.2, yaw: 0.1 }, dof: 0.35,
        build: w => desk(w, S), actors: [act([0.4, 0, -0.4], { ...CAST.suit(1), face: -1 }, { pose: 'point', mood: 'happy', react: [{ at: 'desks', kind: 'nod' }] })] })),
      { at: 'everywhere', trans: 'pop', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t }); } },
    ],
  },
  { // 4.68 "A 3M scientist, Spencer Silver, tries to make a super strong glue."
    start: 4.55, title: '3M · 1968', trans: 'smack',
    shots: [
      shot({ set: 'lab', light: 'day', move: 'push', cam: { target: [0.1, 1.35, 0.7], dist: 4.4, height: 0.2 }, dof: 0.35,
        actors: [act(LABSP, { ...SPENCER, face: -1 }, { pose: 'hold', mood: 'happy', hold: T.props.paper })] },
        (ctx, u, S) => T.count(ctx, S, 1968, { from: 1900, at: S.at('scientist') - 0.2, dur: 0.5, y: 420 })),
      { at: 'Spencer', trans: 'smack', ...shot({ set: 'lab', light: 'day', move: 'push', cam: CU(0.3, 0.9, { yaw: 0.15 }), dof: 0.5,
        actors: [act(LABSP, { ...SPENCER, face: -1 }, { pose: 'present', mood: 'smug' })],
        cards: [{ at: 0, name: 'Spencer Silver', sub: '3M scientist', from: 0.05, dur: 1.4 }] }) },
      { at: 'super', trans: 'pop', ...shot({ set: 'lab', light: 'day', move: { kind: 'snap', snapAt: 0.1, amount: 0.45 }, cam: { target: [0.2, 1.3, 0.9], dist: 3.6, height: 0.1 }, dof: 0.45,
        actors: [act(LABSP, { ...SPENCER, face: -1 }, { pose: 'fist', mood: 'determined', react: [{ at: 'strong', kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'Super *strong* glue', { at: 0.05, y: 380 })) },
    ],
  },
  { // 9.72 "He makes the opposite."
    start: 9.6, title: 'The Opposite', trans: 'smack',
    ...shot({ set: 'lab', light: 'day', move: { kind: 'drop', amount: 0.6 }, cam: { target: [0.2, 1.3, 0.9], dist: 3.4, height: 0.1, roll: 0.06 }, dof: 0.45,
      actors: [act(LABSP, { ...SPENCER, face: -1 }, { pose: 'shrug', mood: 'confused', react: [{ at: 'opposite', kind: 'flinch' }] })] },
      (ctx, u, S) => say(ctx, S, 'The *opposite*', { at: S.at('opposite') - 0.15, y: 380 })),
  },
  { // 11.18 "A glue so weak it peels off and sticks again."
    start: 11.05, title: 'Weak, But Sticky', trans: 'pop',
    shots: [
      shot({ set: 'lab', light: 'day', move: 'push', cam: CU(0.3, 0.9, { yaw: -0.12 }), dof: 0.5,
        actors: [act(LABSP, { ...SPENCER, face: -1 }, { pose: 'point', mood: 'confused', talk: false, react: [{ at: 'weak', kind: 'lean' }] })] }),
      { at: 'peels', trans: 'smack', ...shot((u, S) => { const up = ease.inOut(clamp((u - 0.05) / 0.45)), down = ease.outBack(clamp((u - (S.at('sticks') - 0.1)) / 0.3)), bob = 0.25 * Math.sin(clamp((u - S.at('again')) / 0.5) * Math.PI);
        return { set: 'lab', light: 'day', move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.08, 0.05], dist: 1.5, height: 0.55 }, dof: 0.55,
          build: w => peelNote(w, S, clamp(up - down + bob, 0, 1)) }; }) },
      { at: 'again', lead: -0.45, trans: 'pop', ...shot({ set: 'lab', light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: CU(0.3, 0.9, { yaw: 0.15, dist: 2.8 }), dof: 0.5,
        actors: [act(LABSP, { ...SPENCER, face: -1 }, { pose: 'cheer', mood: 'wow', react: [{ at: 0.05, kind: 'jump' }] })] }) },
    ],
  },
  { // 15.14 "Years later, his co-worker Art Fry is singing in his church choir."
    start: 15.0, title: 'Art Fry · 1974', trans: 'circle',
    shots: [
      shot({ set: 'room', table: false, wall: '#e2d6bc', light: 'day', move: 'push', cam: { target: [0, 1.4, -1.6], dist: 5.2, height: 0.25 }, dof: 0.3, build: CHURCH,
        actors: [act([-0.8, 0, -1.9], CHOIR(0), { pose: 'hold', mood: 'happy', talk: true, hold: hymnProp }), act([0.8, 0, -1.9], { ...CHOIR(1), face: -1 }, { pose: 'hold', mood: 'happy', talk: true, hold: hymnProp }),
          act([0, 0, -1.5], ART_CHOIR, { pose: 'hold', mood: 'happy', talk: true, hold: hymnProp })] },
        (ctx, u, S) => T.count(ctx, S, 1974, { from: 1968, at: 0.1, dur: 0.5, y: 420 })),
      { at: 'Art', trans: 'smack', ...shot({ set: 'room', table: false, wall: '#e2d6bc', light: 'day', move: 'push', cam: CU(0, -1.5, { yaw: 0.12 }), dof: 0.5, build: CHURCH,
        actors: [act([0, 0, -1.5], ART_CHOIR, { pose: 'hold', mood: 'happy', talk: true, hold: hymnProp })],
        cards: [{ at: 0, name: 'Art Fry', sub: '3M chemist', from: 0.05, dur: 1.4 }] }) },
      { at: 'choir', trans: 'pop', ...shot({ set: 'room', table: false, wall: '#e2d6bc', light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.5, -1.7], dist: 5.8, height: 0.3, yaw: -0.1 }, dof: 0.3, build: CHURCH,
        actors: [0, 1, 2, 3].map(i => act([-1.2 + i * 0.8, 0, -2.1 + (i % 2) * 0.25], i === 1 ? ART_CHOIR : CHOIR(i), { pose: i % 2 ? 'hold' : 'raise', mood: 'laugh', talk: true, hold: hymnProp })) }) },
    ],
  },
  { // 19.68 "His bookmarks keep falling out of his hymn book."
    start: 19.55, title: 'Falling Bookmarks', trans: 'smack',
    shots: [
      shot({ set: 'room', table: false, wall: '#e2d6bc', light: 'day', move: 'push', cam: CU(0, -1.5, { yaw: -0.15, dist: 2.2 }), dof: 0.5, build: CHURCH,
        actors: [act([0, 0, -1.5], ART_CHOIR, { pose: 'hold', mood: 'happy', talk: true, hold: hymnProp })] }),
      { at: 'falling', trans: 'smack', ...shot({ set: 'room', table: false, wall: '#e2d6bc', light: 'day', move: 'handheld', cam: CU(0, -1.5, { yaw: 0.1, dist: 2.4, roll: 0.06 }), dof: 0.5, build: CHURCH,
        actors: [act([0, 0, -1.5], ART_CHOIR, { pose: 'beg', mood: 'furious', react: [{ at: 0.1, kind: 'shake' }, { at: 'book', kind: 'shake' }] })] },
        (ctx, u, S) => slips(ctx, S, 0)) },
    ],
  },
  { // 22.50 "Then it clicks."
    start: 22.4, title: 'Then It Clicks', trans: 'boom',
    ...shot((u, S) => ({ set: 'room', table: false, wall: '#e2d6bc', light: 'day', move: { kind: 'snap', snapAt: 0.55, amount: 0.45 }, cam: CU(0, -1.5, { dist: 2.8 }), dof: 0.5, build: CHURCH,
      flash: u > S.at('clicks') ? 0.8 * clamp(1 - (u - S.at('clicks')) / 0.35) : 0, flashColor: '255,240,170',
      actors: [act([0, 0, -1.5], ART_CHOIR, { pose: 'pointUp', mood: 'wow', react: [{ at: 'clicks', kind: 'jump' }] })] }),
      (ctx, u, S) => bulb(ctx, S, S.at('clicks') - 0.1, 820, 330)),
  },
  { // 24.24 "What if the bookmark could stick?"
    start: 24.1, title: 'What If?', trans: 'pop',
    shots: [
      shot((u, S) => ({ set: 'room', light: 'day', wall: '#cfe0e8', move: 'push', cam: { target: [-0.6, 1.3, -1.3], dist: 3.0, height: 0.15 }, dof: 0.4,
        build: w => { w.box([-0.75, 0.9, -0.75], [0.5, 0.07, 0.36], '#7a1f2a', { ink: 1, top: '#7a1f2a' }); },
        actors: [act([-0.6, 0, -1.75], ART, { pose: 'think', mood: 'think' })] }),
        (ctx, u, S) => say(ctx, S, 'What if it could *stick*?', { at: S.at('What') - 0.1, y: 380 })),
      { at: 'stick', trans: 'smack', ...shot((u, S) => { const k = ease.outBack(clamp((u - 0.1) / 0.3));
        return { set: 'room', light: 'day', wall: '#cfe0e8', move: { kind: 'push', amount: 0.4 }, cam: { target: [-0.7, 1.05, -0.75], dist: 1.25, height: 0.45 }, dof: 0.55, hits: [0.1],
          build: w => { w.box([-0.75, 0.9, -0.75], [0.5, 0.07, 0.36], '#7a1f2a', { ink: 1, top: '#efe6d0' }); w.card([-0.62, 0.97 + 0.09 * k, -0.6], [0.16, 0.16 * k + 0.001], noteTex(S), { ink: 1 }); } }; }) },
    ],
  },
  { // 27.86 "3M tests the sticky pads as Press 'n Peel."
    start: 27.75, title: "Press 'n Peel · 1977", trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'street', light: 'day', lit: 0, move: 'crane', cam: { target: [-0.2, 1.35, -0.8], dist: 4.6, height: 0.3 }, dof: 0.35,
        build: w => stall(w, S, "PRESS 'N PEEL"), actors: [act([-0.3, 0, -1.1], SELLER, { pose: 'hold', mood: 'happy', talk: false, hold: padProp })] }),
        (ctx, u, S) => T.count(ctx, S, 1977, { from: 1974, at: S.at('tests') - 0.1, dur: 0.4, y: 1180 })),
      { at: 'Press', trans: 'pop', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#ff9ec4', '#ff7ab0'] }); } },
    ],
  },
  { // 31.46 "It flops."
    start: 31.35, title: 'It Flops', trans: 'smack',
    ...shot((u, S) => ({ set: 'street', light: 'day', lit: 0, move: 'pull', cam: { target: [-0.1, 1.3, -0.9], dist: 4.6, height: 0.3 }, dof: 0.35, look: 'cold', weather: { kind: 'rain', amount: 0.8, wind: 0.3 },
      build: w => stall(w, S, "PRESS 'N PEEL"),
      actors: [act([-0.3, 0, -1.1], SELLER, { pose: 'facepalm', mood: 'sad', react: [{ at: 'flops', kind: 'flinch' }] }),
        act([1.4, 0, 0.5], { ...CAST.suit(2), face: -1 }, { mood: 'deadpan', walk: { to: [-1.8, 0, 0.5], at: 0, dur: 1.2 } })] })),
  },
  { // 32.84 "But 3M doesn't quit."
    start: 32.75, title: "3M Doesn't Quit", trans: 'circle',
    shots: [
      shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.35, -1.4], dist: 2.7, height: 0.1 }, dof: 0.4, build: NOTEWALL,
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'shrug', mood: 'deadpan', talk: true, react: [{ at: "doesn't", kind: 'nod' }] })] }),
      { at: 'quit', trans: 'boom', ...shot({ set: 'lab', light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.45 }, cam: TWO({ dist: 4.3, target: [0, 1.25, 0.9], yaw: 0.05 }), dof: 0.45, flare: 0.8,
        actors: [act(L2L, SPENCER, { pose: 'fold', mood: 'determined' }), act(R2L, { ...ART, face: -1 }, { pose: 'fold', mood: 'determined' })] }) },
    ],
  },
  { // 35.08 "In 1978, they flood Boise, Idaho with free samples."
    start: 34.95, title: 'Boise, Idaho · 1978', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'street', light: 'day', move: 'crane', cam: { target: [0, 1.6, -4], dist: 7.5, height: 0.6 }, dof: 0.35, lit: 0,
        crowds: [{ center: [0, -6], size: [4, 8], n: 7, march: [0, 0.6], who: CAST.crowd }],
        build: w => w.card([0, 2.55 + 0.3 * (1 - ease.outBack(clamp((u - S.at('Boise') + 1.3) / 0.4))), -3.0], [2.4, 0.62], T.sign(S, 'boise', 'BOISE, IDAHO', { kind: 'board', bg: '#2a6a4a', w: 1200, h: 310 }), { ink: 1 }) }),
        (ctx, u, S) => T.count(ctx, S, 1978, { from: 1977, at: S.at('1978') - 0.1, dur: 0.3, y: 820 })),
      { at: 'Boise', trans: 'smack', ...shot({ set: 'street', light: 'day', lit: 0, move: 'push', cam: TWO({ dist: 4.6, height: 0.2 }), dof: 0.4, weather: { kind: 'petals', amount: 1.2, colors: [YEL, YEL, '#ff9ec4', '#8fd3ff'] },
        crowds: [{ center: [0, -3.5], size: [5, 2], n: 6, who: CAST.crowd }],
        actors: [act(L2, CAST.worker(1), { pose: 'hold', mood: 'happy', talk: false, hold: padProp }), act(R2, { ...CAST.woman(2), face: -1 }, { pose: 'beg', mood: 'wow' })] }) },
      { at: 'samples', trans: 'pop', ...shot({ set: 'street', light: 'day', lit: 0, move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: CU(0.45, 0.3, { yaw: 0.15, dist: 3.0 }), dof: 0.5, weather: { kind: 'petals', amount: 0.8, colors: [YEL, YEL, '#ff9ec4'] },
        actors: [act(R2, { ...CAST.woman(2), face: -1 }, { pose: 'hold', mood: 'laugh', hold: padProp, react: [{ at: 0.05, kind: 'jump' }] })] }) },
    ],
  },
  { // 39.50 "People love them."
    start: 39.4, title: 'People Love Them', trans: 'pop',
    ...shot({ set: 'street', light: 'day', lit: 0, move: 'orbit', cam: { target: [0, 1.25, 0.1], dist: 5.0, height: 0.2, arc: 0.3 }, dof: 0.35, weather: { kind: 'petals', amount: 1.4, colors: [YEL, '#ff9ec4', '#8fd3ff', '#b6f08a'] },
      actors: [act([-0.9, 0, 0], CAST.worker(0), { pose: 'cheer', mood: 'laugh', react: [{ at: 'love', kind: 'jump' }] }), act([0, 0, -0.2], CAST.woman(2), { pose: 'hold', mood: 'laugh', hold: padProp, react: [{ at: 'love', kind: 'jump' }] }),
        act([0.9, 0, 0], { ...CAST.suit(0), face: -1 }, { pose: 'cheer', mood: 'happy', react: [{ at: 'them', kind: 'jump' }] })] }),
  },
  { // 41.18 "Two years later, they hit stores across America as Post-it Notes."
    start: 41.05, title: 'Post-it Notes · 1980', trans: 'smack',
    shots: [
      shot((u, S) => ({ set: 'street', light: 'day', lit: 0, move: 'rise', cam: { target: [0, 1.8, -2.4], dist: 6.0, height: 0.2 }, dof: 0.3,
        build: w => { w.box([0, 0, -3.6], [2.6, 3.0, 1.2], '#f4efe4', { ink: 1, top: '#c4371f', frontTex: storeFront(S) }); w.card([0, 2.55, -2.97], [2.4, 0.62], T.sign(S, 'store', 'POST-IT NOTES', { kind: 'board', bg: '#c4371f' }), { ink: 1 }); },
        actors: [act([-0.6, 0, -1.4], SPENCER, { pose: 'cheer', mood: 'laugh', react: [{ at: 'stores', kind: 'jump' }] }), act([0.6, 0, -1.4], { ...ART, face: -1 }, { pose: 'present', mood: 'happy' })] }),
        (ctx, u, S) => T.count(ctx, S, 1980, { from: 1978, at: S.at('Two') - 0.1, dur: 0.4, y: 430 })),
      { at: 'America', trans: 'pop', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#8fd3ff', '#5ab8f0'] }); } },
      { at: 'Post-it', trans: 'smack', ...shot({ set: 'room', table: false, light: 'day', move: 'push', cam: { target: [0, 1.35, -1.4], dist: 2.6, height: 0.1 }, dof: 0.4, build: NOTEWALL,
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'hold', mood: 'happy', talk: true, hold: padProp, react: [{ at: 0.1, kind: 'jump' }] })] }) },
    ],
  },
  { // 45.26 "A failed glue turned desk icon."
    start: 45.15, title: 'Desk Icon', trans: 'pop',
    shots: [
      shot((u, S) => ({ set: 'lab', light: 'day', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.15, 0.05], dist: 1.6, height: 0.35, roll: 0.04 }, dof: 0.5,
        build: w => glueBottle(w, S, 0, 0.95, 0.05) }),
        (ctx, u, S) => say(ctx, S, 'A failed *glue*', { at: S.at('failed') - 0.1, y: 380 })),
      { at: 'turned', trans: 'smack', ...shot((u, S) => ({ set: 'room', light: 'day', wall: '#cfe0e8', move: 'push', cam: { target: [-0.1, 1.2, -0.8], dist: 4.2, height: 0.2, yaw: -0.1 }, dof: 0.35,
        build: w => desk(w, S), actors: [act([0.4, 0, -0.4], { ...CAST.woman(0), face: -1 }, { pose: 'present', mood: 'happy' })] })) },
      { at: 'icon', trans: 'boom', ...shot({ set: 'room', table: false, light: 'day', move: { kind: 'snap', snapAt: 0.05, amount: 0.4 }, cam: { target: [0, 1.35, -1.4], dist: 3.3, height: 0.1 }, dof: 0.4, build: NOTEWALL, flare: 0.7,
        weather: { kind: 'petals', amount: 0.8, colors: [YEL, YEL, '#ff9ec4'] },
        actors: [act([0, 0, -1.4], CAST.host, { pose: 'cheer', mood: 'laugh', react: [{ at: 0.05, kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'Desk *icon*', { at: 0, y: 300 })) },
    ],
  },
  // 49.88 "Every legend has a beginning." — the loop: back to the note wall, exactly as the video starts
  T.loop({ shots: [shot({ set: 'room', table: false, light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: NOTEWALL, actors: [act([0.38, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'pointBack', mood: 'deadpan', talk: true })] })] }, { start: 49.75, title: 'Post-it Notes', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.5, type: 'zip', gain: 0.3 }, { t: 1.12, type: 'slam', gain: 0.4 }, { t: 1.2, type: 'buzzer', gain: 0.25 },
  { t: 2.25, type: 'slideup', gain: 0.3 }, { t: 3.05, type: 'pop', gain: 0.4 },
  { t: 4.6, type: 'zip', gain: 0.3 }, { t: 5.1, type: 'counter', gain: 0.3 }, { t: 5.95, type: 'pop', gain: 0.3 }, { t: 7.92, type: 'boing', gain: 0.35 }, { t: 8.5, type: 'hit', gain: 0.35 },
  { t: 10.15, type: 'slidedown', gain: 0.4 }, { t: 10.3, type: 'honk', gain: 0.25 },
  { t: 12.3, type: 'squeak', gain: 0.35 }, { t: 13.3, type: 'pop', gain: 0.35 }, { t: 13.65, type: 'squeak', gain: 0.3, pitch: 1.2 }, { t: 14.2, type: 'boing', gain: 0.3 },
  { t: 15.05, type: 'whoosh', gain: 0.3 }, { t: 15.2, type: 'counter', gain: 0.3 }, { t: 16.55, type: 'pop', gain: 0.3 }, { t: 18.55, type: 'sparkle', gain: 0.35 },
  { t: 20.55, type: 'slidedown', gain: 0.35 }, { t: 20.9, type: 'flop', gain: 0.3 }, { t: 21.6, type: 'honk', gain: 0.3 },
  { t: 22.9, type: 'ding', gain: 0.45 }, { t: 23.0, type: 'sparkle', gain: 0.35 },
  { t: 24.2, type: 'zip', gain: 0.3 }, { t: 26.05, type: 'pop', gain: 0.4 }, { t: 26.2, type: 'squeak', gain: 0.3 },
  { t: 27.8, type: 'slideup', gain: 0.3 }, { t: 28.15, type: 'counter', gain: 0.3 }, { t: 29.85, type: 'pop', gain: 0.35 },
  { t: 31.5, type: 'flop', gain: 0.45 }, { t: 31.7, type: 'slidedown', gain: 0.35 },
  { t: 33.88, type: 'hit', gain: 0.4 },
  { t: 35.1, type: 'counter', gain: 0.3 }, { t: 36.35, type: 'zip', gain: 0.35 }, { t: 37.3, type: 'pop', gain: 0.25 }, { t: 38.3, type: 'pop', gain: 0.35 },
  { t: 39.5, type: 'cheer', gain: 0.35 }, { t: 39.8, type: 'boing', gain: 0.3 },
  { t: 41.2, type: 'counter', gain: 0.3 }, { t: 42.5, type: 'ding', gain: 0.35 }, { t: 43.25, type: 'pop', gain: 0.35 }, { t: 44.4, type: 'coins', gain: 0.35 },
  { t: 45.3, type: 'squeak', gain: 0.3 }, { t: 46.4, type: 'flop', gain: 0.3 }, { t: 47.2, type: 'zip', gain: 0.3 }, { t: 48.6, type: 'sparkle', gain: 0.4 }, { t: 48.7, type: 'cheer', gain: 0.25 },
  { t: 50.3, type: 'pop', gain: 0.3 }, { t: 50.6, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 122, root: 'G', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 2.2, mood: 'intro' }, { from: 2.2, to: 9.6, mood: 'groove' }, { from: 9.6, to: 15.0, mood: 'tense' },
    { from: 15.0, to: 22.4, mood: 'groove' }, { from: 22.4, to: 31.35, mood: 'drive' }, { from: 31.35, to: 32.8, mood: 'sad' },
    { from: 32.8, to: 39.4, mood: 'drive' }, { from: 39.4, to: 49.75, mood: 'triumph' }, { from: 49.75, to: 52.3, mood: 'groove' },
  ],
};
