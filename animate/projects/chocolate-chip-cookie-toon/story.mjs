// "The Chocolate Chip Cookie Was No Accident" — 2.5D STICKMAN CARTOON remake of
// ../chocolate-chip-cookie-vox (the eighth short), on the same voice-over and word timings. The host
// holds up a cookie, the "accident" story gets stamped BUSTED, Ruth Wakefield runs the Toll House
// Inn, chops a chocolate bar into her dough on purpose, writes the cookbook, takes a deal for one
// dollar she never got and free chocolate for life — and the last shot is the first shot again:
// "…has a beginning." → "You've heard the chocolate chip cookie was an accident."
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in chocolate-chip-cookie-vox): Ruth Wakefield ran the Toll
// House Inn in Whitman, Massachusetts, and was a trained dietitian (Framingham State Normal School,
// household arts, 1924); she chopped a semi-sweet chocolate bar into cookie dough; the recipe was in
// "Toll House Tried and True Recipes" (1938); Nestlé printed it on its packaging for $1 she said
// she never got, plus free chocolate for life; Nestlé sold chocolate morsels from 1939
// (Smithsonian Magazine; Nestlé Toll House history).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../chocolate-chip-cookie-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'The Chocolate Chip Cookie Was No Accident',
  slug: 'chocolate-chip-cookie-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 53.0,
  voice: '../chocolate-chip-cookie-vox/voice.mp3',
  seed: 73,
  hook: { text: 'The chocolate chip cookie was *NO ACCIDENT*', label: 'COOKIES', y: 0.14 },
  brandKit: '',
  punch: ['accident.', "wasn't.", 'dietitian.', 'hit.', 'dollar,', 'life.', 'classic.'],
};

// ---- the cast ----
const RUTH = { outfit: 'apron', coat: '#f4f4f0', shirt: '#4a8ad8', hair: 'curly', hairColor: '#3a2a20', skin: 'white' };
const RUTH_CHEF = { ...RUTH, hat: 'chef' };
const EXEC = { outfit: 'suit', coat: '#2e3a5a', shirt: '#f4efe4', tie: '#c4371f', hair: 'side', hairColor: '#6a6a6a', mustache: 'thick', glasses: 'round', skin: 'white' };
const DINER = i => ({ ...CAST.crowd(i) });

// ---- 2D drawings ----
const CHOC = '#5a3218', DOUGH = '#e8b46a';
function cookie(c, r = 100, bite = false) { // a golden cookie with chocolate chips; bite: a bite out of the top right
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(4, r * 0.07); c.beginPath();
  if (bite) { c.arc(0, 0, r, -0.3, TAU - 1.1); c.arc(r * 0.62, -r * 0.6, r * 0.34, 2.4, 5.6, true); c.closePath(); } else c.arc(0, 0, r, 0, TAU);
  c.fillStyle = DOUGH; c.fill(); c.stroke(); c.save(); c.clip();
  c.fillStyle = 'rgba(180,110,40,0.35)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4) * r * 0.6, Math.sin(i * 2.4) * r * 0.6, r * 0.12, 0, TAU); c.fill(); }
  c.fillStyle = CHOC; for (let i = 0; i < 9; i++) { const a = i * 2.39 + 0.5, d = r * (0.2 + (i % 4) * 0.18); c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 0.11, r * 0.09, a, 0, TAU); c.fill(); }
  c.restore(); c.restore();
}
function chocBar(c, w = 220, broken = 0) { // a semi-sweet bar; broken 0..1 breaks it into chunks
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5; const h = w * 0.45;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -w / 2 + i * w / 4 + broken * (i - 1.5) * 18, y = -h + j * h / 2 + broken * (j - 0.5) * 18; c.fillStyle = CHOC; c.fillRect(x, y, w / 4, h / 2); c.strokeRect(x, y, w / 4, h / 2); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(x + 6, y + 6, w / 4 - 12, 8); }
  c.restore();
}
function bowl(c, stir = 0) { // a mixing bowl of dough with chunks, a wooden spoon
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = DOUGH; c.beginPath(); c.ellipse(0, -120, 120, 30, 0, 0, TAU); c.fill();
  c.fillStyle = CHOC; for (let i = 0; i < 7; i++) { const a = i * 0.9 + stir; c.fillRect(Math.cos(a) * 80 - 8, -126 + Math.sin(a) * 18, 16, 12); }
  c.save(); c.translate(Math.cos(stir) * 40, -130); c.rotate(-0.5 + Math.sin(stir) * 0.2); c.fillStyle = '#c8924a'; c.fillRect(-7, -170, 14, 170); c.strokeRect(-7, -170, 14, 170); c.restore();
  c.fillStyle = '#4a8ad8'; c.beginPath(); c.moveTo(-130, -120); c.quadraticCurveTo(-120, 0, 0, 0); c.quadraticCurveTo(120, 0, 130, -120); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 8; c.beginPath(); c.arc(0, -120, 100, 0.4, 1.0); c.stroke(); c.restore();
}
function dollar(c, w = 300) { // a one-dollar bill
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; const h = w * 0.43;
  c.fillStyle = '#b8d4a0'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = '#4a7a3a'; c.lineWidth = 4; c.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  c.fillStyle = '#4a7a3a'; c.beginPath(); c.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, TAU); c.fill();
  c.font = `${Math.round(h * 0.4)}px Luckiest`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', -w * 0.36, -h * 0.22); c.fillText('1', w * 0.36, h * 0.22);
  c.fillStyle = '#b8d4a0'; c.font = `${Math.round(h * 0.34)}px Luckiest`; c.fillText('$', 0, 4); c.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const cookieProp = (c, a) => { c.save(); c.translate(30, -40); cookie(c, 44, true); c.restore(); };
const knifeProp = (c, a) => { c.save(); c.rotate(-0.9); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#3a2a1a'; c.fillRect(-6, -40, 12, 44); c.strokeRect(-6, -40, 12, 44); c.fillStyle = '#d8dce0'; c.beginPath(); c.moveTo(-6, -40); c.lineTo(10, -130); c.lineTo(6, -40); c.closePath(); c.fill(); c.stroke(); c.restore(); };
const diplomaProp = (c, a) => { c.save(); c.rotate(0.05); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#fbf6ea'; c.fillRect(-10, -100, 104, 80); c.strokeRect(-10, -100, 104, 80); c.strokeStyle = '#c9a227'; c.strokeRect(-4, -94, 92, 68);
  c.fillStyle = INK; c.font = '13px Luckiest'; c.textAlign = 'center'; c.fillText('DIPLOMA', 42, -76); c.fillText('DIETITIAN', 42, -60); c.fillStyle = '#c4371f'; c.beginPath(); c.arc(70, -36, 10, 0, TAU); c.fill(); c.restore(); };
const bookProp = (c, a) => { c.save(); c.rotate(0.06); unmirror(c, 38); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#c4371f'; c.fillRect(-8, -120, 92, 120); c.strokeRect(-8, -120, 92, 120); c.fillStyle = '#fbf6ea'; c.fillRect(0, -108, 76, 40);
  c.fillStyle = INK; c.font = '14px Luckiest'; c.textAlign = 'center'; c.fillText('TOLL HOUSE', 38, -92); c.fillText('RECIPES', 38, -76);
  c.save(); c.translate(38, -36); cookie(c, 22); c.restore(); c.restore(); };
const dollarProp = (c, a) => { c.save(); c.translate(36, -30); c.rotate(-0.2); dollar(c, 110); c.restore(); };
const barProp = (c, a) => { c.save(); c.translate(36, -10); c.rotate(-0.15); chocBar(c, 110); c.restore(); };

// a bag of chocolate chips (flat, for the shelf)
function chipBag(c, label = 'CHOCOLATE CHIPS') {
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = '#c4371f'; c.beginPath(); c.moveTo(-90, -260); c.lineTo(90, -260); c.lineTo(100, 0); c.lineTo(-100, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fbf6ea'; c.fillRect(-70, -220, 140, 70); c.strokeRect(-70, -220, 140, 70);
  c.fillStyle = INK; c.font = '26px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; const [l1, l2] = label.split(' ').reduce((a, w, i, arr) => (i < arr.length / 2 ? [a[0] + ' ' + w, a[1]] : [a[0], a[1] + ' ' + w]), ['', '']); c.fillText(l1.trim(), 0, -198); c.fillText(l2.trim(), 0, -170);
  c.fillStyle = CHOC; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-60 + i * 24, -70); c.quadraticCurveTo(-50 + i * 24, -110, -40 + i * 24, -70); c.closePath(); c.fill(); }
  c.restore();
}
// the newspaper clipping of the myth: "OOPS! THE COOKIE ACCIDENT"
function clipping(ctx, S, at) {
  const u = S.u - at, k = ease.outBack(clamp(u / 0.35)); if (u < 0) return; ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); ctx.rotate(-0.05);
  ctx.fillStyle = '#efe6cf'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-380, -300, 760, 600, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '46px Luckiest'; ctx.fillText('THE DAILY RUMOR', 0, -240);
  ctx.fillRect(-340, -205, 680, 6); ctx.font = '84px Luckiest'; ctx.fillText('OOPS!', 0, -130); ctx.font = '52px Luckiest'; ctx.fillText('COOKIE INVENTED', 0, -55); ctx.fillText('BY ACCIDENT', 0, 5);
  ctx.save(); ctx.translate(-170, 160); cookie(ctx, 90); ctx.restore(); ctx.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(-40, 90 + i * 28, 360 - (i % 3) * 40, 10);
  ctx.restore();
}

// ---- textures ----
const kitchenTex = S => T.tex(S, 'tollhouse-kitchen', 2048, 1080, (c, w, h) => { // a 1930s kitchen: blue-and-white tiles, a shelf of jars, a wall clock
  c.fillStyle = '#f2cf86'; c.fillRect(0, 0, w, h);
  for (let y = h * 0.5; y < h; y += 70) for (let x = 0; x < w; x += 70) { c.fillStyle = ((x + y) / 70) % 2 ? '#f4efe2' : '#4a7ab8'; c.fillRect(x, y, 70, 70); }
  c.fillStyle = '#c4371f'; c.fillRect(0, h * 0.5 - 24, w, 24);
  c.fillStyle = '#8a5a32'; c.fillRect(0, h * 0.3, w, 22); const jars = ['#e8b46a', '#c4371f', '#fbf6ea', '#5a3218', '#e8c34a'];
  for (let i = 0; i < 16; i++) { const x = 60 + i * 125; c.fillStyle = jars[i % 5]; c.fillRect(x, h * 0.3 - 90, 70, 90); c.strokeStyle = '#1b1612'; c.lineWidth = 6; c.strokeRect(x, h * 0.3 - 90, 70, 90); c.fillStyle = '#c9a227'; c.fillRect(x - 4, h * 0.3 - 104, 78, 16); }
  c.fillStyle = '#fbf6ea'; c.strokeStyle = '#1b1612'; c.lineWidth = 10; c.beginPath(); c.arc(w * 0.5, h * 0.12, 70, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(w * 0.5, h * 0.12); c.lineTo(w * 0.5, h * 0.12 - 50); c.moveTo(w * 0.5, h * 0.12); c.lineTo(w * 0.5 + 36, h * 0.12 + 10); c.stroke();
});
const innSign = S => T.sign(S, 'toll-house-inn', 'TOLL HOUSE INN', { kind: 'wood', w: 1024, h: 220 });

// ---- 3D props ----
const KWALL = (w, S) => w.card([0, 2.2, -3.42], [11, 4.4], kitchenTex(S), { ink: 0 });
function counter(w, x = 0, z = -1.1, wide = 1.8) { w.box([x, 0, z], [wide, 0.9, 0.7], '#8a5a32', { ink: 1, top: '#e8dcc0' }); }
function onCounter(w, x, z, draw, h) { w.actor([x, 0.9, z], draw, { h }); }

// ---- stage marks and cameras ----
const KITCHEN = { set: 'room', table: false, light: 'day' };
const CU = (x, z, o = {}) => ({ target: [x, 1.3, z], dist: 2.9, height: 0.05, ...o });

// ---- the opening shot (and the ending: the video loops back into it) ----
const OPEN = shot({ ...KITCHEN, move: { kind: 'snap', snapAt: 0.25, amount: 0.35 }, cam: { target: [0, 1.3, -1.6], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: KWALL, actors: [act([0.05, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'deadpan', talk: true, hold: cookieProp })] });

export const scenes = [
  { // 0.00 "You've heard the chocolate chip cookie was an accident."
    start: 0, title: 'Cookies',
    shots: [
      OPEN,
      { at: 'accident', trans: 'smack', draw(ctx, u, S) {
        ctx.fillStyle = '#e8c34a'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 760); ctx.rotate(u * 0.25); ctx.fillStyle = '#f2d35a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        clipping(ctx, S, 0);
      } },
    ],
  },
  { // 3.52 "It wasn't."
    start: 3.4, title: "It Wasn't", trans: 'boom',
    draw(ctx, u, S) {
      ctx.fillStyle = '#e8c34a'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 760); ctx.rotate((u + 3.4) * 0.25); ctx.fillStyle = '#f2d35a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
      clipping(ctx, S, -1); T.stamp(ctx, S, 'BUSTED', { at: 0.15, y: 760, size: 190, rot: -0.18 });
    },
  },
  { // 5.04 "1930s, Whitman, Massachusetts."
    start: 4.9, title: 'Whitman, Mass.', trans: 'smack',
    ...shot({ set: 'street', light: 'day', lit: 0, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.7, -1.0], dist: 5.8, height: 0.5 }, dof: 0.3,
      weather: { kind: 'leaves', amount: 0.7 },
      build: (w, S) => { w.box([-0.35, 0, -2.6], [0.12, 2.3, 0.12], '#5a3a22', { ink: 1 }); w.card([-0.05, 2.5, -2.5], [1.9, 0.41], innSign(S), { ink: 1 }); },
      actors: [act([0.6, 0, -1.3], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] },
      (ctx, u, S) => { T.count(ctx, S, 1930, { from: 1900, at: 0.05, dur: 0.5, y: 360, suffix: 's' }); say(ctx, S, '*Whitman*, Mass.', { at: S.at('Whitman') - 0.2, y: 520, size: 80 }); }),
  },
  { // 8.34 "Ruth Wakefield runs a popular restaurant called the Toll House Inn."
    start: 8.2, title: 'Ruth Wakefield', trans: 'pop',
    shots: [
      shot({ ...KITCHEN, move: 'push', cam: { target: [0, 1.3, -1.6], dist: 3.6, height: 0.2 }, dof: 0.45, build: (w, S) => { KWALL(w, S); counter(w, 0, -2.4, 2.4); },
        actors: [act([0, 0, -1.7], RUTH, { pose: 'hips', mood: 'smug', react: [{ at: 'Ruth', kind: 'nod' }] })],
        cards: [{ at: 0, name: 'Ruth Wakefield', sub: 'restaurant owner', from: 'Ruth', dur: 1.6 }] }),
      { at: 'called', trans: 'boom', ...shot({ set: 'street', light: 'dusk', lit: 1, skyline: 'town', ships: 'none', move: { kind: 'pull', amount: 0.4 }, cam: { target: [0, 1.7, -1.4], dist: 6.2, height: 0.5 }, dof: 0.3, flare: 0.6,
        build: (w, S) => { w.box([0, 0, -3.2], [3.0, 2.8, 1.2], '#f4efe4', { ink: 1, top: '#5a3a22' }); w.card([0, 2.3, -2.58], [2.2, 0.48], innSign(S), { ink: 1 }); for (const x of [-0.9, 0.9]) w.lamp([x, 1.3, -2.55], '#ffd88a', { i: 0.8, r: 2.4, size: 0.5, bodySize: 0.12 }); },
        crowds: [{ center: [0, -1.7], size: [2.6, 0.8], n: 6, who: DINER }] },
        (ctx, u, S) => say(ctx, S, 'The *Toll House* Inn', { at: S.at('Toll') - 0.25, y: 360 })) },
    ],
  },
  { // 12.62 "She's a trained dietitian. She knows exactly what she's doing."
    start: 12.5, title: 'A Trained Dietitian', trans: 'smack',
    shots: [
      shot({ ...KITCHEN, move: { kind: 'snap', snapAt: 0.3, amount: 0.4 }, cam: CU(-0.1, -1.6, { dist: 3.4 }), dof: 0.45, build: KWALL,
        actors: [act([-0.35, 0, -1.6], RUTH, { pose: 'hold', mood: 'smug', hold: diplomaProp, react: [{ at: 'dietitian', kind: 'nod' }] })] },
        (ctx, u, S) => say(ctx, S, 'A trained *dietitian*', { at: S.at('trained') - 0.2, y: 360 })),
      { at: 'knows', trans: 'pop', ...shot({ ...KITCHEN, move: { kind: 'push', amount: 0.5 }, cam: CU(0, -1.6, { dist: 3.5, target: [0, 1.45, -1.6] }), dof: 0.5, build: KWALL,
        actors: [act([0, 0, -1.6], RUTH_CHEF, { pose: 'fold', mood: 'determined', react: [{ at: 'exactly', kind: 'nod' }] })] },
        (ctx, u, S) => say(ctx, S, 'She knows *exactly*', { at: S.at('exactly') - 0.25, y: 360 })) },
    ],
  },
  { // 17.28 "She chops up a bar of Nestlé chocolate and mixes the pieces into her cookie dough."
    start: 17.2, title: 'Chop, Chop', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...KITCHEN, move: 'push', cam: { target: [0, 1.3, -1.4], dist: 3.4, height: 0.4 }, dof: 0.45,
        build: w => { KWALL(w, S); counter(w, 0, -1.2, 2.0); onCounter(w, 0.3, -1.0, c => chocBar(c, 260, clamp((u - 0.4) / 0.8)), 0.35); },
        actors: [act([-0.35, 0, -1.85], RUTH_CHEF, { pose: 'hold', mood: 'determined', hold: knifeProp })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'CHOP!', { at: S.at('chops') + 0.05, y: 520, x: 700, size: 110, rot: 0.15 })),
      { at: 'mixes', trans: 'pop', ...shot((u, S) => ({ ...KITCHEN, move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.15, -1.4], dist: 3.0, height: 0.5 }, dof: 0.5,
        build: w => { KWALL(w, S); counter(w, 0, -1.2, 2.0); onCounter(w, 0.25, -1.0, c => bowl(c, u * 6), 0.55); },
        actors: [act([-0.35, 0, -1.85], RUTH_CHEF, { pose: 'present', mood: 'happy' })] }),
        (ctx, u, S) => say(ctx, S, 'Into the *dough*', { at: S.at('dough') - 0.3, y: 360 })) },
    ],
  },
  { // 22.52 "The cookies are a hit."
    start: 22.4, title: 'A Hit', trans: 'boom',
    ...shot({ ...KITCHEN, wall: '#e8d8c0', move: { kind: 'snap', snapAt: 0.9, amount: 0.4 }, cam: { target: [0, 1.3, -1.4], dist: 5.4, height: 0.35 }, dof: 0.35, flare: 0.6,
      weather: { kind: 'petals', amount: 1.0, colors: [DOUGH, CHOC, '#fbf6ea'] },
      build: KWALL,
      actors: [act([-0.66, 0, -1.6], { ...DINER(0), }, { pose: 'cheer', mood: 'laugh' }), act([0, 0, -1.9], { ...DINER(1) }, { pose: 'cheer', mood: 'wow' }), act([0.66, 0, -1.6], { ...DINER(2), face: -1 }, { pose: 'cheer', mood: 'happy', react: [{ at: 'hit', kind: 'jump' }] })] },
      (ctx, u, S) => T.stamp(ctx, S, 'A HIT!', { at: S.at('hit') - 0.05, y: 520, size: 140, rot: -0.12 })),
  },
  { // 24.72 "In 1938, she puts the recipe in her cookbook."
    start: 24.6, title: 'The Cookbook · 1938', trans: 'smack',
    ...shot({ ...KITCHEN, move: 'push', cam: CU(-0.1, -1.6, { dist: 3.4 }), dof: 0.45, build: KWALL,
      actors: [act([-0.38, 0, -1.6], RUTH, { pose: 'hold', mood: 'smug', hold: bookProp, react: [{ at: 'cookbook', kind: 'nod' }] })] },
      (ctx, u, S) => { T.count(ctx, S, 1938, { from: 1930, at: 0.1, dur: 0.5, y: 360 }); say(ctx, S, 'Her *cookbook*', { at: S.at('cookbook') - 0.3, y: 540, size: 80 }); }),
  },
  { // 28.44 "Then Nestlé makes her a deal."
    start: 28.3, title: 'The Deal', trans: 'smack',
    ...shot({ ...KITCHEN, wall: '#d8e0e8', move: { kind: 'snap', snapAt: 0.6, amount: 0.4 }, cam: { target: [0, 1.25, -1.5], dist: 4.6, height: 0.15 }, dof: 0.4, build: KWALL,
      actors: [act([-0.45, 0, -1.5], RUTH, { pose: 'point', mood: 'think' }), act([0.45, 0, -1.5], { ...EXEC, face: -1 }, { pose: 'present', mood: 'smug', talk: true, react: [{ at: 'deal', kind: 'nod' }] })] },
      (ctx, u, S) => say(ctx, S, 'A *deal*', { at: S.at('deal') - 0.25, y: 360 })),
  },
  { // 30.24 "The recipe and the Toll House name printed on their packaging."
    start: 30.2, title: 'On the Package', trans: 'smack',
    shots: [
      shot({ ...KITCHEN, wall: '#d8e0e8', move: 'push', cam: CU(0.1, -1.5, { dist: 3.0 }), dof: 0.5, build: KWALL,
        actors: [act([0.35, 0, -1.5], { ...EXEC, face: -1 }, { pose: 'hold', mood: 'smug', hold: bookProp })] },
        (ctx, u, S) => say(ctx, S, 'The *recipe*', { at: 0.05, y: 360 })),
      { at: 'printed', trans: 'boom', draw(ctx, u, S) { T.insert(ctx, S, OLD.scenes, { at: 0, t: S.t, bg: ['#c4371f', '#a8281c'] }); } },
    ],
  },
  { // 35.54 "Her payment? One dollar, which she said she never got."
    start: 35.4, title: 'One Dollar', trans: 'smack',
    shots: [
      shot({ ...KITCHEN, move: { kind: 'snap', snapAt: 0.15, amount: 0.4 }, cam: CU(0, -1.6, { dist: 3.0 }), dof: 0.5, build: KWALL,
        actors: [act([0, 0, -1.6], RUTH, { pose: 'beg', mood: 'confused' })] },
        (ctx, u, S) => say(ctx, S, 'Her *payment*?', { at: 0.05, y: 360 })),
      { at: 'One', trans: 'pop', draw(ctx, u, S) {
        ctx.fillStyle = '#4caa5a'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 820); ctx.rotate(u * 0.25); ctx.fillStyle = '#5aba6a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 800 + Math.sin(u * 3) * 14); ctx.rotate(-0.08 + Math.sin(u * 2) * 0.04); ctx.scale(k, k); dollar(ctx, 760); ctx.restore();
        T.stamp(ctx, S, 'NEVER PAID', { at: S.at('never') - 0.05, y: 1170, size: 110, rot: -0.1 });
      } },
    ],
  },
  { // 40.26 "And free chocolate for life."
    start: 40.1, title: 'Free Chocolate for Life', trans: 'boom',
    ...shot((u, S) => ({ ...KITCHEN, move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.35, -1.6], dist: 3.6, height: 0.2 }, dof: 0.4, flare: 0.7,
      build: w => { KWALL(w, S); for (let i = 0; i < 7; i++) { const x = -0.66 + i * 0.22, y = 3.0 - (((u * 1.1 + i * 0.37) % 1.2) / 1.2) * 3.1; w.actor([x, y, -1.2 - (i % 2) * 0.6], c => { c.rotate(i + u * 2); chocBar(c, 200); }, { h: 0.34 }); } },
      actors: [act([0, 0, -1.6], RUTH, { pose: 'cheer', mood: 'laugh', react: [{ at: 'life', kind: 'jump' }] })] }),
      (ctx, u, S) => say(ctx, S, 'Free chocolate *for life*', { at: S.at('free') - 0.2, y: 360 })),
  },
  { // 43.12 "Soon, Nestlé starts selling chocolate chips,"
    start: 43.0, title: 'Chocolate Chips · 1939', trans: 'smack',
    ...shot({ set: 'street', light: 'day', lit: 0, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.4, -1.6], dist: 4.6, height: 0.3 }, dof: 0.35,
      build: (w, S) => { w.box([0, 0, -2.6], [2.6, 0.9, 0.6], '#8a5a32', { ink: 1, top: '#e8dcc0' }); for (let i = 0; i < 5; i++) w.actor([-1.0 + i * 0.5, 0.9, -2.5], c => chipBag(c), { h: 0.42 });
        w.box([0, 1.9, -2.95], [2.8, 0.05, 0.4], '#8a5a32', { ink: 1 }); for (let i = 0; i < 5; i++) w.actor([-1.0 + i * 0.5, 1.95, -2.9], c => chipBag(c), { h: 0.42 }); },
      actors: [act([0.5, 0, -1.4], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'wow', talk: true })] },
      (ctx, u, S) => say(ctx, S, 'Chocolate *chips* · 1939', { at: S.at('selling') - 0.1, y: 330 })),
  },
  { // 46.46 "a chef's plan that became an American classic."
    start: 46.4, title: 'An American Classic', trans: 'boom',
    shots: [
      shot({ ...KITCHEN, move: { kind: 'snap', snapAt: 0.3, amount: 0.4 }, cam: CU(0, -1.6, { dist: 3.5, target: [0, 1.45, -1.6] }), dof: 0.5, build: KWALL,
        actors: [act([0, 0, -1.6], RUTH_CHEF, { pose: 'pointUp', mood: 'smug' })] },
        (ctx, u, S) => say(ctx, S, "A chef's *plan*", { at: S.at('chef') - 0.2, y: 360 })),
      { at: 'became', trans: 'boom', ...shot((u, S) => ({ set: 'city', light: 'dusk', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.6, -1.4], dist: 6.2, height: 0.5 }, dof: 0.25, flare: 0.9,
        weather: { kind: 'petals', amount: 1.3, colors: ['#c4371f', '#fbf6ea', '#2a3a7a', DOUGH] },
        build: w => w.actor([0, 2.75 + Math.sin(u * 2) * 0.05, -2.6], c => { c.rotate(u * 0.4); cookie(c, 140); }, { h: 1.1 }),
        crowds: [{ center: [0, -3.4], size: [6, 1.4], n: 10, who: i => ({ ...CAST.crowd(i), s: 0.9 }) }],
        actors: [act([-0.7, 0, -1.6], RUTH_CHEF, { pose: 'cheer', mood: 'laugh' }), act([0, 0, -1.8], DINER(3), { pose: 'cheer', mood: 'wow' }), act([0.7, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'classic', kind: 'jump' }] })] }),
        (ctx, u, S) => say(ctx, S, 'An *American classic*', { at: S.at('American') - 0.25, y: 360 })) },
    ],
  },
  // 50.80 "Every legend has a beginning." — the loop: back to the kitchen, exactly as the video starts
  T.loop({ shots: [shot({ ...KITCHEN, move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.3, -1.6], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: KWALL, actors: [act([0.05, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'deadpan', talk: true, hold: cookieProp })] })] }, { start: 50.65, title: 'Cookies', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.7, type: 'pop', gain: 0.3 }, { t: 2.1, type: 'whoosh', gain: 0.3 }, { t: 2.2, type: 'honk', gain: 0.35 },
  { t: 3.42, type: 'boom', gain: 0.4 }, { t: 3.6, type: 'slam', gain: 0.5 }, { t: 3.7, type: 'buzzer', gain: 0.35 },
  { t: 4.95, type: 'whoosh', gain: 0.3 }, { t: 5.05, type: 'counter', gain: 0.3 }, { t: 6.4, type: 'pop', gain: 0.3 },
  { t: 8.25, type: 'pop', gain: 0.3 }, { t: 8.4, type: 'zip', gain: 0.3 }, { t: 10.3, type: 'boom', gain: 0.35 }, { t: 10.4, type: 'cheer', gain: 0.3 },
  { t: 12.55, type: 'whoosh', gain: 0.3 }, { t: 13.3, type: 'ding', gain: 0.35 }, { t: 14.6, type: 'pop', gain: 0.3 }, { t: 15.0, type: 'squeak', gain: 0.3 },
  { t: 17.25, type: 'whoosh', gain: 0.3 }, { t: 17.45, type: 'hit', gain: 0.4 }, { t: 17.7, type: 'hit', gain: 0.4 }, { t: 17.95, type: 'hit', gain: 0.4 }, { t: 18.2, type: 'hit', gain: 0.35 },
  { t: 19.75, type: 'pop', gain: 0.3 }, { t: 20.2, type: 'flop', gain: 0.3 }, { t: 21.0, type: 'flop', gain: 0.3 },
  { t: 22.45, type: 'boom', gain: 0.35 }, { t: 23.55, type: 'slam', gain: 0.4 }, { t: 23.6, type: 'cheer', gain: 0.45 },
  { t: 24.65, type: 'whoosh', gain: 0.3 }, { t: 24.85, type: 'counter', gain: 0.3 }, { t: 27.1, type: 'ding', gain: 0.35 },
  { t: 28.35, type: 'whoosh', gain: 0.3 }, { t: 29.9, type: 'ding', gain: 0.35 },
  { t: 30.25, type: 'whoosh', gain: 0.3 }, { t: 32.8, type: 'boom', gain: 0.35 }, { t: 33.0, type: 'sparkle', gain: 0.35 },
  { t: 35.45, type: 'whoosh', gain: 0.3 }, { t: 35.7, type: 'squeak', gain: 0.3 }, { t: 36.75, type: 'pop', gain: 0.4 }, { t: 36.9, type: 'ding', gain: 0.35 }, { t: 38.75, type: 'slam', gain: 0.45 }, { t: 38.85, type: 'buzzer', gain: 0.35 },
  { t: 40.15, type: 'boom', gain: 0.4 }, { t: 40.6, type: 'sparkle', gain: 0.35 }, { t: 41.8, type: 'cheer', gain: 0.45 },
  { t: 43.05, type: 'whoosh', gain: 0.3 }, { t: 44.4, type: 'ding', gain: 0.35 },
  { t: 46.45, type: 'whoosh', gain: 0.3 }, { t: 47.85, type: 'boom', gain: 0.4 }, { t: 48.0, type: 'cheer', gain: 0.5 }, { t: 49.2, type: 'sparkle', gain: 0.4 },
  { t: 50.7, type: 'pop', gain: 0.3 }, { t: 51.1, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 112, root: 'C', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 3.4, mood: 'intro' }, { from: 3.4, to: 8.2, mood: 'tense' }, { from: 8.2, to: 22.4, mood: 'groove' },
    { from: 22.4, to: 30.2, mood: 'drive' }, { from: 30.2, to: 40.1, mood: 'sad' }, { from: 40.1, to: 50.65, mood: 'triumph' }, { from: 50.65, to: 53.0, mood: 'groove' },
  ],
};
