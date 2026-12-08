// "Play-Doh Was Made to Clean Walls" — 2.5D STICKMAN CARTOON remake of ../play-doh-vox (the ninth
// short), on the same voice-over and word timings. The host rolls a blob of putty across a sooty
// wall, coal smoke blackens Cincinnati's wallpaper, Kutol's putty rolls it clean, gas heat and
// washable wallpaper kill the business, Kay Zufall's nursery class turns it into a toy — and the last
// shot is the first shot again: "…has a beginning." → "Play-Doh was invented to clean your walls."
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in play-doh-vox): Kutol Products of Cincinnati sold a putty
// wallpaper cleaner from the 1930s for soot from coal heating; after WWII homes moved to gas and oil
// and washable vinyl wallpaper arrived; Kay Zufall, a nursery-school teacher and relative of the
// owners, read that children were modelling with wallpaper cleaner, tried it in class and suggested
// selling it as a toy; relaunched as Play-Doh in 1956 (Smithsonian; The Strong National Museum of Play).
import * as T from '../../styles/toon/remake.mjs';
import * as OLD from '../play-doh-vox/story.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'Play-Doh Was Made to Clean Walls',
  slug: 'play-doh-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 54.6,
  voice: '../play-doh-vox/voice.mp3',
  seed: 79,
  hook: { text: 'Play-Doh was invented to *CLEAN WALLS*', label: 'PLAY-DOH', y: 0.14 },
  brandKit: '',
  punch: ['walls.', 'black.', 'off.', 'anymore.', 'toy.', 'Play-Doh.', 'classic.'],
};

// ---- the cast ----
const KAY = { outfit: 'dress', coat: '#e05a8a', hair: 'bun', hairColor: '#7a4a2a', glasses: 'round', skin: 'white' };
const HOUSEWIFE = { outfit: 'dress', coat: '#4caa5a', hair: 'curly', hairColor: '#3a2a20', skin: 'white' };
const KUTOL = { outfit: 'suit', coat: '#3a3a3a', shirt: '#f4efe4', tie: '#e8c34a', hair: 'side', hairColor: '#2a1c14', mustache: 'thin', skin: 'white' };
const KID = i => ({ ...CAST.kid(i) });
const PUTTY = '#f2e8d0', DOUGH_COLS = ['#e84a3a', '#ffd43b', '#3f8fd8', '#4caa5a', '#9a5ac8'];

// ---- 2D drawings ----
function blob(c, r = 60, col = PUTTY, squash = 0) { // a lumpy ball of putty
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(4, r * 0.08); c.fillStyle = col; c.beginPath();
  for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = r * (1 + Math.sin(i * 2.7) * 0.07); c.lineTo(Math.cos(a) * rr * (1 + squash * 0.4), Math.sin(a) * rr * (1 - squash * 0.4)); }
  c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.35, r * 0.25, r * 0.13, -0.6, 0, TAU); c.fill(); c.restore();
}
function can(c, label = 'PLAY-DOH', col = '#ffd43b', lid = '#d8281c', sub = '') { // a cardboard can, bottom at (0, 0), ~300 px tall
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7;
  c.fillStyle = col; c.beginPath(); c.moveTo(-110, -250); c.lineTo(110, -250); c.lineTo(110, 0); c.quadraticCurveTo(0, 26, -110, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = lid; c.beginPath(); c.ellipse(0, -250, 112, 26, 0, 0, TAU); c.fill(); c.stroke(); c.fillRect(-112, -270, 224, 20); c.strokeRect(-112, -270, 224, 20);
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(0, -130, 92, 58, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${label.length > 7 ? 36 : 46}px Luckiest`; c.fillText(label, 0, sub ? -142 : -130); if (sub) { c.font = '22px Luckiest'; c.fillText(sub, 0, -108); }
  c.restore();
}
function stove(c, gas = false) { // a pot-belly coal stove, or (gas) a white enamel gas heater
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7;
  if (!gas) { c.fillStyle = '#3a3a40'; c.beginPath(); c.ellipse(0, -150, 110, 140, 0, 0, TAU); c.fill(); c.stroke(); c.fillRect(-30, -420, 60, 140); c.strokeRect(-30, -420, 60, 140);
    c.fillStyle = '#ff8a2a'; c.beginPath(); c.roundRect(-50, -150, 100, 60, 10); c.fill(); c.stroke(); c.fillStyle = '#ffd43b'; c.fillRect(-36, -136, 72, 30);
    c.fillStyle = '#3a3a40'; for (const s of [-1, 1]) { c.fillRect(s * 70 - 10, -20, 20, 20); } }
  else { c.fillStyle = '#f4f4f0'; c.beginPath(); c.roundRect(-110, -300, 220, 300, 18); c.fill(); c.stroke(); c.fillStyle = '#3a3a40'; c.fillRect(-80, -250, 160, 150); c.strokeRect(-80, -250, 160, 150);
    c.fillStyle = '#4a8ad8'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-60 + i * 30, -110); c.quadraticCurveTo(-50 + i * 30, -150, -60 + i * 30, -170); c.quadraticCurveTo(-70 + i * 30, -150, -60 + i * 30, -110); c.fill(); }
    c.fillStyle = '#c4371f'; c.beginPath(); c.arc(70, -50, 14, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
function sculpts(c, u = 0) { // what the kids made: a snowman, a worm, a star, a cat
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.save(); c.translate(-170, 0); blob(c, 46, '#ffd43b'); c.translate(0, -70); blob(c, 34, '#ffd43b'); c.fillStyle = INK; c.beginPath(); c.arc(-10, -6, 5, 0, TAU); c.arc(10, -6, 5, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#4caa5a'; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(-60 + i * 6, -14 + Math.sin(i * 0.8 + u * 4) * 10); for (let i = 20; i >= 0; i--) c.lineTo(-60 + i * 6, 14 + Math.sin(i * 0.8 + u * 4) * 10); c.closePath(); c.fill(); c.stroke();
  c.save(); c.translate(130, -30); c.fillStyle = '#e84a3a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore();
  c.restore();
}
function salesChart(ctx, S, at) { // a sales line that falls off a cliff
  const u = S.u - at, k = ease.outBack(clamp(u / 0.35)); if (u < 0) return; ctx.save(); ctx.translate(540, 760); ctx.scale(k, k);
  ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-400, -280, 800, 560, 22); ctx.fill(); ctx.stroke();
  ctx.font = '50px Luckiest'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('PUTTY SALES', 0, -210);
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-330, -160); ctx.lineTo(-330, 220); ctx.lineTo(340, 220); ctx.stroke();
  const pts = [[-320, -40], [-220, -80], [-120, -60], [-20, -110], [80, 40], [180, 150], [300, 200]], p = clamp(u / 0.9);
  ctx.strokeStyle = '#d8281c'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => { if (i / (pts.length - 1) <= p) (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); }); ctx.stroke(); ctx.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const blobProp = (c, a) => { c.save(); c.translate(24, -24); blob(c, 30); c.restore(); };
const newsProp = (c, a) => { c.save(); c.rotate(0.05); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#efe6cf'; c.fillRect(-14, -120, 110, 120); c.strokeRect(-14, -120, 110, 120); c.fillStyle = INK; c.font = '14px Luckiest'; c.textAlign = 'center'; c.fillText('KIDS MODEL', 41, -100); c.fillText('WITH PUTTY!', 41, -84);
  c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 5; i++) c.fillRect(-4, -70 + i * 14, 90 - (i % 2) * 20, 5); c.restore(); };
const spongeProp = (c, a) => { c.save(); c.rotate(-0.3); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#ffd43b'; c.beginPath(); c.roundRect(-6, -50, 60, 40, 8); c.fill(); c.stroke(); c.restore(); };

// ---- textures ----
const wallpaperTex = (S, key, soot) => T.tex(S, 'wallpaper-' + key, 2048, 1080, (c, w, h) => { // flowered 1930s wallpaper; soot 0..1 blackens it from the top
  c.fillStyle = '#f2d8a8'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 128) { c.fillStyle = 'rgba(200,120,80,0.25)'; c.fillRect(x, 0, 18, h); }
  for (let y = 60; y < h; y += 150) for (let x = 60 + (y / 150 % 2) * 64; x < w; x += 128) { c.fillStyle = '#d8605a'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 12, 0, TAU); c.fill(); } c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
  if (soot > 0) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(30,26,24,${0.95 * soot})`); g.addColorStop(0.6, `rgba(30,26,24,${0.75 * soot})`); g.addColorStop(1, `rgba(30,26,24,${0.35 * soot})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
});
const SOOT = [0, 0.35, 0.7, 1];
const wallAt = (S, soot) => { const i = SOOT.reduce((b, v, j) => (Math.abs(v - soot) < Math.abs(SOOT[b] - soot) ? j : b), 0); return wallpaperTex(S, String(i), SOOT[i]); };
const chalkTex = S => T.tex(S, 'nursery-board', 2048, 1080, (c, w, h) => { // a nursery classroom: chalkboard, ABC strip, paintings
  c.fillStyle = '#f4e6c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a4a3a'; c.fillRect(w * 0.25, h * 0.3, w * 0.5, h * 0.4); c.strokeStyle = '#8a5a32'; c.lineWidth = 24; c.strokeRect(w * 0.25, h * 0.3, w * 0.5, h * 0.4);
  c.fillStyle = '#f4f4f0'; c.font = '90px Luckiest'; c.textAlign = 'center'; c.fillText('A  B  C', w / 2, h * 0.5); c.font = '60px Luckiest'; c.fillText('1 + 1 = 2', w / 2, h * 0.62);
  'ABCDEFGHIJKLMN'.split('').forEach((ch, i) => { c.fillStyle = DOUGH_COLS[i % 5]; c.fillRect(30 + i * 145, 40, 120, 120); c.fillStyle = '#fbf6ea'; c.font = '90px Luckiest'; c.fillText(ch, 90 + i * 145, 135); });
  for (const [x, col] of [[150, '#e84a3a'], [1700, '#3f8fd8']]) { c.fillStyle = '#fbf6ea'; c.fillRect(x, h * 0.35, 200, 240); c.fillStyle = col; c.beginPath(); c.arc(x + 100, h * 0.35 + 110, 60, 0, TAU); c.fill(); }
});

// ---- 3D props ----
const WALL = (w, S, soot = 0) => w.card([0, 2.2, -3.42], [11, 4.4], wallAt(S, soot), { ink: 0 });
const CLASS = (w, S) => w.card([0, 2.2, -3.42], [11, 4.4], chalkTex(S), { ink: 0 });
function clean(w, S, x0, x1, y = 1.6, z = -3.38) { if (x1 > x0 + 0.01) w.card([(x0 + x1) / 2, y, z], [x1 - x0, 0.42], wallpaperTex(S, '0', 0), { ink: 0 }); } // a clean stripe rolled across a sooty wall
function kidTable(w, z = -1.2) { w.box([0, 0, z], [2.2, 0.55, 0.8], '#e8c34a', { ink: 1, top: '#f2d35a' }); }

// ---- stage marks and cameras ----
const HOME = { set: 'room', table: false, light: 'day' };
const CU = (x, z, o = {}) => ({ target: [x, 1.35, z], dist: 3.0, height: 0.05, ...o });

// the opening: the host rolls a blob across a sooty wall and leaves a clean stripe
const OPEN = shot((u, S) => ({ ...HOME, move: { kind: 'snap', snapAt: 0.25, amount: 0.35 }, cam: { target: [0, 1.4, -2.2], dist: 4.0, height: 0.15, yaw: -0.08 }, dof: 0.3,
  build: w => { WALL(w, S, 1); const x = lerp(-1.4, 0.2, clamp((u - 0.4) / 1.6)); clean(w, S, -1.4, x, 1.15); },
  actors: [act([0.45, 0, -2.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'deadpan', talk: true, hold: blobProp })] }));

export const scenes = [
  { // 0.02 "Play-Doh was invented to clean your walls."
    start: 0, title: 'Play-Doh', shots: [OPEN,
      { at: 'clean', trans: 'smack', ...shot((u, S) => { const x = lerp(-1.2, 0.5, clamp(u / 1.4)); return { ...HOME, move: { kind: 'push', amount: 0.3 }, cam: { target: [-0.2, 1.15, -3.0], dist: 2.4, height: 0.05 }, dof: 0.4,
        build: w => { WALL(w, S, 1); clean(w, S, -1.6, x, 1.15); w.actor([x + 0.1, 0.95, -2.95], c => { c.rotate(u * 6); blob(c, 90); }, { h: 0.4 }); } }; },
        (ctx, u, S) => T.stamp(ctx, S, 'CLEAN!', { at: 0.6, y: 600, size: 130, rot: -0.1, color: '#2a8a3a' })) },
    ],
  },
  { // 3.98 "1930s, Cincinnati, Ohio."
    start: 3.85, title: 'Cincinnati, Ohio', trans: 'boom',
    ...shot({ set: 'street', light: 'dusk', lit: 1, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.8, -1.2], dist: 5.8, height: 0.5 }, dof: 0.3,
      weather: { kind: 'ash', amount: 0.8 },
      build: w => { for (const [x, z] of [[-1.3, -3.6], [0.9, -4.2], [1.8, -3.2]]) w.smoke([x, 2.6, z], { size: 0.9, rise: 0.8, alpha: 0.8, rate: 0.9 }); },
      actors: [act([0.55, 0, -1.4], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] },
      (ctx, u, S) => { T.count(ctx, S, 1930, { from: 1900, at: 0.05, dur: 0.5, y: 360, suffix: 's' }); say(ctx, S, '*Cincinnati*, Ohio', { at: S.at('Cincinnati') - 0.2, y: 520, size: 80 }); }),
  },
  { // 7.58 "Homes burn coal for heat, and the soot turns wallpaper black."
    start: 7.45, title: 'Coal Soot', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...HOME, light: 'candle', move: 'push', cam: { target: [0, 1.3, -1.6], dist: 4.2, height: 0.25 }, dof: 0.4,
        build: w => { WALL(w, S, 0.35); w.actor([-0.75, 0, -2.4], c => stove(c), { h: 1.5 }); w.smoke([-0.75, 1.55, -2.4], { size: 0.7, rise: 0.7, alpha: 0.85, rate: 1.2 }); },
        actors: [act([0.45, 0, -1.7], { ...HOUSEWIFE, face: -1 }, { pose: 'cower', mood: 'worried', react: [{ at: 'heat', kind: 'shake' }] })] }),
        (ctx, u, S) => say(ctx, S, 'Burn *coal*', { at: S.at('coal') - 0.2, y: 360 })),
      { at: 'soot', trans: 'smack', ...shot((u, S) => ({ ...HOME, move: { kind: 'snap', snapAt: 1.0, amount: 0.4 }, cam: { target: [0, 1.6, -2.4], dist: 4.4, height: 0.1 }, dof: 0.35,
        build: w => { WALL(w, S, u < 0.4 ? 0.35 : u < 0.8 ? 0.7 : 1); },
        actors: [act([0, 0, -2.0], HOUSEWIFE, { pose: 'facepalm', mood: 'tired', react: [{ at: 'black', kind: 'shake' }] })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'BLACK!', { at: S.at('black') - 0.05, y: 520, size: 140, rot: -0.12 })) },
    ],
  },
  { // 12.38 "A soap company called Kutol sells a soft, doughy putty that rolls the dirt right off."
    start: 12.3, title: 'Kutol', trans: 'boom',
    shots: [
      shot({ set: 'workshop', light: 'day', move: 'push', cam: { target: [0, 1.4, -1.4], dist: 4.2, height: 0.25 }, dof: 0.35,
        build: w => w.actor([-0.4, 0, -1.5], c => can(c, 'KUTOL', '#3f8fd8', '#1b1612', 'WALLPAPER CLEANER'), { h: 0.9 }),
        actors: [act([0.45, 0, -1.8], { ...KUTOL, face: -1 }, { pose: 'present', mood: 'smug', talk: true })],
        cards: [{ at: 0, name: 'Kutol Products', sub: 'soap company · Cincinnati', from: 'Kutol', dur: 1.4 }] }),
      { at: 'soft', trans: 'pop', draw(ctx, u, S) {
        ctx.fillStyle = '#3f8fd8'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 860); ctx.rotate(u * 0.25); ctx.fillStyle = '#4f9fe8'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 880); ctx.scale(k, k); blob(ctx, 250, PUTTY, Math.abs(Math.sin(u * 5)) * 0.45); ctx.restore();
        say(ctx, S, 'Soft, *doughy* putty', { at: 0.05, y: 360 });
      } },
      { at: 'rolls', trans: 'smack', ...shot((u, S) => ({ ...HOME, move: 'push', cam: { target: [-0.2, 1.5, -2.4], dist: 4.2, height: 0.1 }, dof: 0.35,
        build: w => { WALL(w, S, 1); clean(w, S, -1.4, lerp(-1.4, 0.4, clamp(u / 1.3)), 1.1); },
        actors: [act([lerp(-0.9, 0.55, clamp(u / 1.3)), 0, -2.9], HOUSEWIFE, { pose: 'hold', mood: 'happy', hold: blobProp })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'CLEAN!', { at: S.at('off') - 0.05, y: 520, size: 130, rot: 0.12, color: '#2a8a3a' })) },
    ],
  },
  { // 19.06 "Then, after World War II, homes switch from coal to gas and oil."
    start: 18.95, title: 'After the War', trans: 'smack',
    shots: [
      shot({ ...HOME, move: 'push', cam: { target: [0, 1.3, -1.6], dist: 4.0, height: 0.2 }, dof: 0.4, build: (w, S) => WALL(w, S, 0.35),
        actors: [act([0, 0, -1.7], CAST.host, { pose: 'present', mood: 'deadpan', talk: true })] },
        (ctx, u, S) => T.count(ctx, S, 1945, { from: 1939, at: S.at('World') - 0.2, dur: 0.5, y: 380 })),
      { at: 'switch', trans: 'smack', ...shot((u, S) => { const g = u > S.at('gas') - 0.05; return { ...HOME, move: { kind: 'snap', snapAt: S.at('gas') + 0.02, amount: 0.35 }, cam: { target: [0, 1.2, -1.8], dist: 4.2, height: 0.25 }, dof: 0.4,
        build: w => { WALL(w, S, 0); w.actor([-0.45, 0, -2.2], c => stove(c, g), { h: g ? 1.0 : 1.5 }); if (!g) w.smoke([-0.45, 1.55, -2.2], { size: 0.6, rise: 0.6, alpha: 0.8, rate: 1 }); },
        actors: [act([0.45, 0, -1.8], { ...HOUSEWIFE, face: -1 }, { pose: g ? 'cheer' : 'point', mood: g ? 'happy' : 'tired' })] }; },
        (ctx, u, S) => say(ctx, S, 'Coal → *gas*', { at: S.at('coal') - 0.15, y: 360 })) },
    ],
  },
  { // 24.26 "Washable wallpaper arrives."
    start: 24.15, title: 'Washable Wallpaper', trans: 'pop',
    ...shot((u, S) => ({ ...HOME, move: 'push', cam: { target: [0, 1.45, -2.4], dist: 4.0, height: 0.1 }, dof: 0.35, flare: 0.6,
      build: w => { WALL(w, S, 0); },
      actors: [act([0.1, 0, -2.6], HOUSEWIFE, { pose: 'hold', mood: 'happy', hold: spongeProp, react: [{ at: 'arrives', kind: 'nod' }] })] }),
      (ctx, u, S) => { say(ctx, S, '*Washable* wallpaper', { at: 0.05, y: 360 }); for (let i = 0; i < 5; i++) { const t = (S.u * 1.5 + i * 0.3) % 1; ctx.save(); ctx.globalAlpha = 1 - t; ctx.fillStyle = '#fff'; ctx.translate(300 + i * 130, 900 - t * 120); ctx.rotate(t * 3); ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = j % 2 ? 8 : 26; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); } }),
  },
  { // 26.48 "Nobody needs the putty anymore."
    start: 26.35, title: 'Nobody Needs It', trans: 'boom',
    shots: [
      { draw(ctx, u, S) {
        ctx.fillStyle = '#9aa0b4'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 760); ctx.rotate(u * 0.2); ctx.fillStyle = '#a8aec2'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        salesChart(ctx, S, 0); T.stamp(ctx, S, 'NOBODY', { at: 0.15, y: 1170, size: 120, rot: -0.1 });
      } },
      { at: 'Then', trans: 'smack', ...shot({ set: 'workshop', light: 'dusk', move: { kind: 'push', amount: 0.3 }, cam: CU(0, -1.6, { dist: 2.9 }), dof: 0.5,
        actors: [act([0, 0, -1.6], KUTOL, { pose: 'facepalm', mood: 'sad' })] }) },
    ],
  },
  { // 29.14 "Kay Zufall, a nursery school teacher in the family, reads that kids are modeling with wallpaper cleaner."
    start: 29.0, title: 'Kay Zufall', trans: 'pop',
    shots: [
      shot({ ...HOME, move: 'push', cam: { target: [0, 1.35, -1.8], dist: 3.8, height: 0.2 }, dof: 0.4, build: CLASS,
        actors: [act([0, 0, -1.8], KAY, { pose: 'wave', mood: 'happy' })],
        cards: [{ at: 0, name: 'Kay Zufall', sub: 'nursery school teacher', from: 'Kay', dur: 2.0 }] }),
      { at: 'reads', trans: 'smack', ...shot({ ...HOME, move: 'push', cam: CU(-0.1, -1.8, { dist: 3.9 }), dof: 0.45, build: CLASS,
        actors: [act([-0.35, 0, -1.8], KAY, { pose: 'hold', mood: 'surprised', hold: newsProp, react: [{ at: 'modeling', kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'Kids are *modeling*', { at: S.at('kids') - 0.2, y: 360 })) },
    ],
  },
  { // 35.98 "She tries it with her class. The kids love it."
    start: 35.85, title: 'The Kids Love It', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...HOME, move: 'push', cam: { target: [0, 1.0, -1.4], dist: 4.4, height: 0.45 }, dof: 0.35, build: w => { CLASS(w, S); kidTable(w); w.actor([0, 0.55, -1.1], c => sculpts(c, u), { h: 0.45 }); },
        actors: [act([-0.6, 0, -1.85], KID(0), { pose: 'present', mood: 'happy' }), act([0, 0, -2.05], { ...KAY }, { pose: 'hips', mood: 'smug' }), act([0.6, 0, -1.85], { ...KID(1), face: -1 }, { pose: 'hold', mood: 'wow', hold: blobProp })] })),
      { at: 'love', trans: 'boom', ...shot({ ...HOME, move: { kind: 'snap', snapAt: 0.05, amount: 0.35 }, cam: { target: [0, 1.15, -1.5], dist: 4.6, height: 0.3 }, dof: 0.35, flare: 0.7,
        weather: { kind: 'petals', amount: 1.2, colors: DOUGH_COLS },
        build: CLASS,
        actors: [act([-0.66, 0, -1.6], KID(2), { pose: 'cheer', mood: 'laugh' }), act([-0.22, 0, -1.8], KID(0), { pose: 'cheer', mood: 'wow' }), act([0.22, 0, -1.8], KID(3), { pose: 'cheer', mood: 'laugh' }), act([0.66, 0, -1.6], { ...KID(1), face: -1 }, { pose: 'cheer', mood: 'happy' })] },
        (ctx, u, S) => T.stamp(ctx, S, 'LOVE IT!', { at: 0.1, y: 520, size: 130, rot: -0.12, color: '#e05a8a' })) },
    ],
  },
  { // 39.76 "Her idea? Sell it as a toy."
    start: 39.65, title: 'Sell It as a Toy', trans: 'smack',
    ...shot({ ...HOME, move: { kind: 'snap', snapAt: 1.2, amount: 0.4 }, cam: CU(0, -1.8, { dist: 3.4 }), dof: 0.45, build: CLASS,
      actors: [act([-0.1, 0, -1.8], KAY, { pose: 'pointUp', mood: 'smug', react: [{ at: 'toy', kind: 'jump' }] })] },
      (ctx, u, S) => { say(ctx, S, 'Her *idea*?', { at: 0.05, y: 360 }); T.bulb(ctx, S, { at: S.at('idea') + 0.05, x: 820, y: 620, s: 0.7 }); T.stamp(ctx, S, 'A TOY!', { at: S.at('toy') - 0.05, y: 1180, size: 130, rot: -0.1 }); }),
  },
  { // 42.66 "In 1956, it's reborn with a new name. Play-Doh."
    start: 42.55, title: 'Reborn · 1956', trans: 'boom',
    shots: [
      shot((u, S) => ({ set: 'workshop', light: 'day', move: 'push', cam: { target: [0, 1.2, -1.4], dist: 3.8, height: 0.2 }, dof: 0.4,
        build: w => { w.box([0.3, 0, -1.6], [0.7, 0.55, 0.6], '#8a5a32', { ink: 1, top: '#a8743a' }); w.actor([0.3, 0.55, -1.6], c => { const k = clamp((u - 1.2) / 0.5); if (k < 1) can(c, 'KUTOL', '#3f8fd8', '#1b1612', 'WALLPAPER CLEANER'); else can(c, 'NEW NAME?', '#fbf6ea', '#3f8fd8'); }, { h: 0.95 }); },
        actors: [act([-0.42, 0, -1.8], KUTOL, { pose: 'present', mood: 'wow' })] }),
        (ctx, u, S) => T.count(ctx, S, 1956, { from: 1946, at: 0.1, dur: 0.6, y: 380 })),
      { at: 'Play', trans: 'boom', draw(ctx, u, S) {
        ctx.fillStyle = '#ffd43b'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 820); ctx.rotate(u * 0.3); ctx.fillStyle = '#ffe36a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 1080); ctx.scale(k * 1.6, k * 1.6); can(ctx, 'PLAY-DOH', '#ffd43b', '#d8281c', '1956'); ctx.restore();
        DOUGH_COLS.forEach((col, i) => { const kk = ease.outBack(clamp((u - 0.15 - i * 0.06) / 0.3)); if (kk <= 0) return; ctx.save(); ctx.translate(200 + i * 170, 1260 - Math.sin(i * 1.3) * 40); ctx.scale(kk, kk); blob(ctx, 60, col); ctx.restore(); });
      } },
    ],
  },
  { // 47.14 "A wall cleaner that became a childhood classic."
    start: 47.05, title: 'A Childhood Classic', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...HOME, move: { kind: 'push', amount: 0.4 }, cam: { target: [-0.1, 1.5, -2.4], dist: 4.0, height: 0.1 }, dof: 0.35,
        build: w => { WALL(w, S, 1); clean(w, S, -1.4, lerp(-1.4, 0.3, clamp(u / 1.2)), 1.1); },
        actors: [act([0.5, 0, -2.7], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'smug', talk: true, hold: blobProp })] }),
        (ctx, u, S) => say(ctx, S, 'A *wall cleaner*', { at: 0.05, y: 360 })),
      { at: 'became', trans: 'boom', ...shot({ set: 'landscape', hills: 0.4, trees: 5, light: 'day', move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.2, -1.4], dist: 5.4, height: 0.5 }, dof: 0.3, flare: 0.7,
        weather: { kind: 'petals', amount: 1.4, colors: DOUGH_COLS },
        build: w => { kidTable(w, -1.0); DOUGH_COLS.forEach((col, i) => w.actor([-0.8 + i * 0.4, 0.55, -1.0], c => blob(c, 70, col), { h: 0.2 })); },
        crowds: [{ center: [0, -3.4], size: [6, 1.4], n: 9, who: i => ({ ...CAST.kid(i), s: 0.8 }) }],
        actors: [act([-0.7, 0, -1.9], KAY, { pose: 'cheer', mood: 'laugh' }), act([0, 0, -2.0], KID(2), { pose: 'cheer', mood: 'wow' }), act([0.7, 0, -1.9], { ...CAST.host, face: -1 }, { pose: 'cheer', mood: 'laugh', react: [{ at: 'classic', kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'A childhood *classic*', { at: S.at('childhood') - 0.25, y: 360 })) },
    ],
  },
  // 52.52 "Every legend has a beginning." — the loop: back to the sooty wall, exactly as the video starts
  T.loop({ shots: [shot((u, S) => ({ ...HOME, move: { kind: 'pull', amount: 0.5 }, cam: { target: [0, 1.4, -2.2], dist: 4.32 / 1.2, height: 0.15, yaw: -0.08 }, dof: 0.3,
    build: w => WALL(w, S, 1),
    actors: [act([0.45, 0, -2.6], { ...CAST.host, face: -1 }, { pose: 'hold', mood: 'deadpan', talk: true, hold: blobProp })] }))] }, { start: 52.4, title: 'Play-Doh', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 0.5, type: 'squeak', gain: 0.3 }, { t: 1.0, type: 'flop', gain: 0.3 }, { t: 1.8, type: 'zip', gain: 0.3 }, { t: 2.4, type: 'sparkle', gain: 0.35 },
  { t: 3.9, type: 'boom', gain: 0.35 }, { t: 4.0, type: 'counter', gain: 0.3 }, { t: 5.2, type: 'pop', gain: 0.3 },
  { t: 7.5, type: 'whoosh', gain: 0.3 }, { t: 8.3, type: 'crack', gain: 0.3 }, { t: 9.9, type: 'whoosh', gain: 0.3 }, { t: 11.1, type: 'slam', gain: 0.45 }, { t: 11.2, type: 'buzzer', gain: 0.3 },
  { t: 12.35, type: 'boom', gain: 0.35 }, { t: 13.3, type: 'ding', gain: 0.3 }, { t: 14.7, type: 'pop', gain: 0.3 }, { t: 15.2, type: 'flop', gain: 0.35 }, { t: 15.7, type: 'flop', gain: 0.3 },
  { t: 16.5, type: 'whoosh', gain: 0.3 }, { t: 16.7, type: 'zip', gain: 0.35 }, { t: 17.8, type: 'slam', gain: 0.4 }, { t: 17.9, type: 'sparkle', gain: 0.4 },
  { t: 19.0, type: 'whoosh', gain: 0.3 }, { t: 19.8, type: 'counter', gain: 0.3 }, { t: 21.0, type: 'whoosh', gain: 0.3 }, { t: 22.45, type: 'pop', gain: 0.35 }, { t: 22.5, type: 'ding', gain: 0.3 },
  { t: 24.2, type: 'pop', gain: 0.3 }, { t: 24.6, type: 'squeak', gain: 0.35 }, { t: 25.2, type: 'sparkle', gain: 0.4 },
  { t: 26.4, type: 'boom', gain: 0.35 }, { t: 26.6, type: 'slidedown', gain: 0.4 }, { t: 27.5, type: 'slam', gain: 0.4 }, { t: 27.9, type: 'flop', gain: 0.3 },
  { t: 29.05, type: 'pop', gain: 0.3 }, { t: 29.7, type: 'ding', gain: 0.3 }, { t: 32.65, type: 'whoosh', gain: 0.3 }, { t: 33.6, type: 'boing', gain: 0.35 },
  { t: 35.9, type: 'whoosh', gain: 0.3 }, { t: 36.7, type: 'squeak', gain: 0.3 }, { t: 37.8, type: 'boom', gain: 0.4 }, { t: 37.9, type: 'cheer', gain: 0.5 },
  { t: 39.7, type: 'whoosh', gain: 0.3 }, { t: 40.0, type: 'ding', gain: 0.4 }, { t: 41.55, type: 'slam', gain: 0.4 },
  { t: 42.6, type: 'boom', gain: 0.35 }, { t: 42.8, type: 'counter', gain: 0.35 }, { t: 43.8, type: 'zip', gain: 0.3 }, { t: 46.6, type: 'boom', gain: 0.45 }, { t: 46.8, type: 'cheer', gain: 0.5 }, { t: 46.85, type: 'sparkle', gain: 0.4 },
  { t: 47.1, type: 'whoosh', gain: 0.3 }, { t: 48.0, type: 'squeak', gain: 0.3 }, { t: 49.3, type: 'boom', gain: 0.4 }, { t: 50.7, type: 'cheer', gain: 0.45 },
  { t: 52.45, type: 'pop', gain: 0.3 }, { t: 52.9, type: 'squeak', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 118, root: 'D', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 3.85, mood: 'intro' }, { from: 3.85, to: 12.3, mood: 'tense' }, { from: 12.3, to: 18.95, mood: 'groove' },
    { from: 18.95, to: 29.0, mood: 'sad' }, { from: 29.0, to: 42.55, mood: 'drive' }, { from: 42.55, to: 52.4, mood: 'triumph' }, { from: 52.4, to: 54.6, mood: 'groove' },
  ],
};
