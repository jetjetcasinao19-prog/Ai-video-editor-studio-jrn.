// "The Hollywood Sign Was Meant to Come Down" — 2.5D STICKMAN CARTOON remake of ../hollywood-sign-vox
// (the tenth short), on the same voice-over and word timings. The host stands under the sign on the
// hill, the letters tip over, developers sell lots in the hills, a giant ad goes up and lights up,
// it never comes down, it rots, LAND drops off in 1949, it's a wreck by the 70s, celebrities buy a
// letter each, a rock star buys an O, a new sign rises in 1978, searchlights sweep it — and the last
// shot is the first shot again: "…has a beginning." → "The Hollywood sign was supposed to come down…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in hollywood-sign-vox): the HOLLYWOODLAND sign went up in 1923 to
// advertise a housing development and was meant to stand about 18 months; it was lit with about
// 4,000 bulbs; in 1949 the Hollywood Chamber of Commerce repaired it and removed LAND; by the 1970s
// it was a wreck; in 1978 donors paid about $27,700 per letter, Alice Cooper paying for an O, and a
// new sign went up (Hollywood Sign Trust).
import * as T from '../../styles/toon/remake.mjs';
import { toon } from '../../styles/toon/character.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'The Hollywood Sign Was Meant to Come Down',
  slug: 'hollywood-sign-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 58.6,
  voice: '../hollywood-sign-vox/voice.mp3',
  seed: 83,
  hook: { text: 'Hollywood sign: meant to *COME DOWN*', label: 'HOLLYWOOD SIGN', y: 0.14 },
  brandKit: '',
  punch: ['down.', 'half.', 'night.', 'apart.', 'land.', 'wreck.', 'O.', 'movies.'],
};

// ---- the cast ----
const DEV = { outfit: 'suit', coat: '#c9a24a', shirt: '#f4efe4', tie: '#c4371f', hat: 'fedora', mustache: 'thin', hairColor: '#2a1c14', skin: 'white' };
const DEV2 = { outfit: 'suit', coat: '#5a3a2a', shirt: '#f4efe4', tie: '#3f8fd8', hat: 'bowler', hairColor: '#1b1612', mustache: 'thick' };
const CHAMBER = { outfit: 'suit', coat: '#2e3a5a', shirt: '#f4efe4', tie: '#e8c34a', hair: 'bald', hairColor: '#6a6a6a', glasses: 'round' };
const STAR = i => [
  { outfit: 'dress', coat: '#d8281c', hair: 'curly', hairColor: '#e8c34a', glasses: 'shades' },
  { outfit: 'suit', coat: '#f4f4f0', shirt: '#1b1612', tie: '#1b1612', hair: 'side', hairColor: '#1b1612', glasses: 'shades' },
  { outfit: 'dress', coat: '#9a5ac8', hair: 'long', hairColor: '#1b1612', glasses: 'shades' },
  { outfit: 'jacket', coat: '#3f8fd8', shirt: '#f4f4f0', hair: 'messy', hairColor: '#8a5a2a', glasses: 'shades' },
][i % 4];
const ROCKER = { outfit: 'jacket', coat: '#1b1612', shirt: '#d8281c', hair: 'long', hairColor: '#1b1612', emotion: 'smug' };
const SKY = '#7ec4f0', HILL = '#b8a46a', HILL2 = '#8a9a58', GOLD = '#ffd43b';

// ---- the sign (2D, feet at (0, 0); ~165 px a letter, 300 px tall) ----
// o: tilt[i] (radians), drop[i] (0..1: the letter falls off), hide (Set of indexes), rise (0..1: the
// letters rise up from the ground), lit (0..1: bulbs), wreck (0..1: grimy, holed), fresh (shine)
function signWord(c, text, o = {}) {
  const n = text.length, step = 165, x0 = -(n - 1) * step / 2;
  c.save(); c.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    if (o.hide && o.hide.has(i)) continue;
    const ch = text[i], x = x0 + i * step, dr = o.drop ? (o.drop[i] || 0) : 0, rise = o.rise != null ? clamp(o.rise * 1.6 - i * 0.05) : 1;
    if (dr >= 1 || rise <= 0) continue;
    // the scaffold behind each letter
    c.strokeStyle = '#6a5a4a'; c.lineWidth = 6;
    for (const dx of [-45, 0, 45]) { c.beginPath(); c.moveTo(x + dx, -40 - 230 * rise); c.lineTo(x + dx, 0); c.stroke(); }
    c.beginPath(); c.moveTo(x - 45, -20); c.lineTo(x + 45, -120 * rise); c.moveTo(x + 45, -20); c.lineTo(x - 45, -120 * rise); c.stroke();
    c.save(); c.translate(x, -40 + 230 * (1 - rise) + dr * dr * 700); c.rotate((o.tilt ? o.tilt[i] || 0 : 0) + dr * (i % 2 ? 1.6 : -1.6)); c.globalAlpha = 1 - dr * 0.6;
    c.font = '900 250px Franklin'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.scale(0.78, 1);
    const wr = o.wreck || 0, body = wr ? `rgb(${Math.round(lerp(251, 170, wr))},${Math.round(lerp(246, 150, wr))},${Math.round(lerp(234, 120, wr))})` : '#fbf6ea';
    c.lineWidth = 16; c.strokeStyle = INK; c.strokeText(ch, 0, 0); c.fillStyle = body; c.fillText(ch, 0, 0);
    if (wr > 0) { c.fillStyle = `rgba(27,22,18,${0.75 * wr})`; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(Math.sin(i * 3 + k * 1.7) * 40, -60 - k * 45, 9 + (k % 2) * 7, 0, TAU); c.fill(); } }
    if (o.lit) { c.fillStyle = `rgba(255,236,150,${o.lit})`; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(-50 + (k % 3) * 50, -30 - Math.floor(k / 3) * 70, 9, 0, TAU); c.fill(); } }
    if (o.fresh) { c.fillStyle = `rgba(255,255,255,${0.7 * o.fresh})`; c.fillRect(-60, -190, 18, 140); }
    c.restore();
  }
  c.restore();
}
// the sign drawn big across the frame, on a dry hill under a sky (2D insert shots)
function signScene(ctx, S, text, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, S.H); const night = o.night || 0;
  g.addColorStop(0, night ? '#0c1024' : SKY); g.addColorStop(0.55, night ? '#2a3258' : '#cfe8f6'); ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H);
  if (night) { ctx.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(i * 7.1 + S.t * 2)); ctx.fillRect((i * 197) % S.W, (i * 113) % 820, 4, 4); } ctx.globalAlpha = 1; }
  if (o.before) o.before(ctx);
  ctx.fillStyle = night ? '#3a3a3a' : HILL2; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-20, 1050); ctx.quadraticCurveTo(300, 700, 620, 760); ctx.quadraticCurveTo(900, 800, 1100, 690); ctx.lineTo(1100, 1950); ctx.lineTo(-20, 1950); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = night ? '#2a2a2a' : HILL; ctx.beginPath(); ctx.moveTo(-20, 1300); ctx.quadraticCurveTo(500, 1100, 1100, 1250); ctx.lineTo(1100, 1950); ctx.lineTo(-20, 1950); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 9; i++) { ctx.fillStyle = night ? '#1b2a1b' : '#5a7a3a'; ctx.beginPath(); ctx.arc((i * 131 + 40) % 1080, 1180 + (i % 3) * 70, 34 + (i % 2) * 14, 0, TAU); ctx.fill(); ctx.stroke(); }
  const sc = o.scale ?? Math.min(1.3, 800 / (text.length * 165));
  ctx.save(); ctx.translate(540 + (o.dx || 0), o.y ?? 1080); ctx.scale(sc, sc); signWord(ctx, text, o); ctx.restore();
}
function palm(c, s = 1) { // a palm tree, foot at (0, 0)
  c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#9a6a3a';
  c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-30, -200, 10, -400); c.lineTo(26, -400); c.quadraticCurveTo(-10, -200, 12, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4caa5a'; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; c.save(); c.translate(18, -400); c.rotate(a + Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(60, -40, 150, 30); c.quadraticCurveTo(70, 0, 0, 0); c.fill(); c.stroke(); c.restore(); }
  c.restore();
}
function calendar(ctx, S, at, months) { // a tear-off calendar that flips through the months
  const u = S.u - at; if (u < 0) return; const k = ease.outBack(clamp(u / 0.3)), m = Math.min(months, Math.floor(u * 14) + 1);
  ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); ctx.rotate(-0.04); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
  ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.roundRect(-260, -260, 520, 560, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d8281c'; ctx.beginPath(); ctx.roundRect(-260, -260, 520, 130, [26, 26, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '70px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MONTH', 0, -192);
  ctx.fillStyle = INK; ctx.font = '260px Luckiest'; ctx.fillText(String(m), 0, 60);
  ctx.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const lotSign = (c, a) => { c.save(); c.rotate(-a + 0.1 + Math.PI / 2); unmirror(c, 50); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#8a5a32'; c.fillRect(-4, -40, 8, 70);
  c.fillStyle = '#fbf6ea'; c.fillRect(-10, -120, 120, 80); c.strokeRect(-10, -120, 120, 80); c.fillStyle = '#d8281c'; c.font = '24px Luckiest'; c.textAlign = 'center'; c.fillText('LOTS', 50, -88); c.fillText('FOR SALE', 50, -58); c.restore(); };
const guitar = (c, a) => { c.save(); c.rotate(-a + 0.6); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#d8281c';
  c.beginPath(); c.ellipse(0, 40, 30, 38, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#6a4a2a'; c.fillRect(-5, -80, 10, 90); c.strokeRect(-5, -80, 10, 90); c.fillStyle = INK; c.beginPath(); c.arc(0, 40, 9, 0, TAU); c.fill(); c.restore(); };
const checkProp = (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 50); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#d8f0d0'; c.fillRect(-6, -60, 120, 56); c.strokeRect(-6, -60, 120, 56);
  c.fillStyle = INK; c.font = '22px Luckiest'; c.textAlign = 'center'; c.fillText('$27,700', 54, -26); c.restore(); };

// ---- 3D: a painted hillside backdrop (16 × 8 m card at z = -7), the sign painted on it ----
// o: the signWord options + houses (true) + night; pass liveKey when the sign moves (repainted each frame)
const LETTER_M = 0.36, PPM = 192;
function paintHill(c, W, H, text, o = {}) {
  const Y = y => (8 - y) * PPM, X = x => W / 2 + x * PPM, night = !!o.night;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, night ? '#0c1024' : SKY); g.addColorStop(0.7, night ? '#2a3258' : '#d8eef8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 10;
  // far hills, the sign hill, the near slope
  c.fillStyle = night ? '#2a3046' : '#a8b8c8'; c.beginPath(); c.moveTo(0, Y(2.6)); for (let x = -8; x <= 8; x += 0.5) c.lineTo(X(x), Y(2.6 + Math.sin(x * 0.7) * 0.5 + Math.sin(x * 1.9) * 0.15)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = night ? '#3a3a34' : HILL; c.beginPath(); c.moveTo(0, Y(1.0)); c.bezierCurveTo(X(-5), Y(2.2), X(-3), Y(3.7), X(0.3), Y(3.6)); c.bezierCurveTo(X(3.5), Y(3.5), X(5), Y(2.0), W, Y(1.3)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = night ? '#2a3424' : HILL2; c.beginPath(); c.moveTo(0, Y(0.9)); c.bezierCurveTo(X(-3), Y(1.3), X(2), Y(0.7), W, Y(1.1)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 16; i++) { const x = -7.6 + i * 1.0 + Math.sin(i * 2.3) * 0.3, y = (i % 3 ? 1.55 : 2.4) + Math.sin(i * 1.7) * 0.25; c.fillStyle = night ? '#1b2a1b' : '#5a7a3a'; c.beginPath(); c.arc(X(x), Y(y), 22 + (i % 3) * 8, 0, TAU); c.fill(); c.stroke(); }
  if (o.houses) for (const [x, y, col] of [[-3.6, 1.15, '#fbf6ea'], [-1.4, 1.0, '#f2d8a8'], [1.6, 1.05, '#e8f0f4'], [3.8, 1.2, '#fbf6ea']]) {
    c.fillStyle = col; c.fillRect(X(x) - 60, Y(y) - 70, 120, 70); c.strokeRect(X(x) - 60, Y(y) - 70, 120, 70); c.fillStyle = '#c4573a'; c.beginPath(); c.moveTo(X(x) - 74, Y(y) - 66); c.lineTo(X(x), Y(y) - 118); c.lineTo(X(x) + 74, Y(y) - 66); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3f8fd8'; c.fillRect(X(x) - 34, Y(y) - 52, 26, 24); c.strokeRect(X(x) - 34, Y(y) - 52, 26, 24); }
  if (text) { const k = LETTER_M * PPM / 165; c.save(); c.translate(X(0), Y(2.05)); c.scale(k, k); signWord(c, text, o); c.restore(); }
}
function HILLSIDE(w, S, text = null, o = {}, liveKey = null) {
  const paint = (c, W, H) => paintHill(c, W, H, text, o);
  const tex = liveKey ? T.live(S, 'hill-' + liveKey, 16 * PPM, 8 * PPM, paint) : T.tex(S, 'hill-' + (text || '') + JSON.stringify(o), 16 * PPM, 8 * PPM, paint);
  w.card([0, 4, -7], [16, 8], tex, { ink: 0 });
  if (o.lit) for (let i = 0; i < 5; i++) w.lamp([(i - 2) * 0.9, 2.3, -6.6], '#ffe7a0', { i: 0.7 * o.lit, r: 2.6, size: 0.9, body: false });
}

// ---- stage marks and cameras ----
const HILLS = (o = {}) => ({ set: 'landscape', hills: 0.25, trees: 0, light: 'day', ...o });
const WIDE = (o = {}) => ({ target: [0, 1.7, -2.2], dist: 9.5, height: 0.12, ...o });
const CU = (x, z, o = {}) => ({ target: [x, 1.35, z], dist: 3.0, height: 0.05, ...o });

// the opening: the host under the sign, deadpan
const OPEN = shot((u, S) => ({ ...HILLS(), move: { kind: 'snap', snapAt: 0.25, amount: 0.35 }, cam: WIDE({ yaw: -0.05 }), dof: 0.15,
  build: (w, S) => HILLSIDE(w, S, 'HOLLYWOOD'),
  actors: [act([0.55, 0, -1.2], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] }));

export const scenes = [
  { // 0.0 "The Hollywood sign was supposed to come down after a year and a half."
    start: 0, title: 'The Hollywood Sign', shots: [OPEN,
      { at: 'down', trans: 'smack', draw(ctx, u, S) { // the letters tip over like dominoes
        const tilt = Array.from({ length: 9 }, (_, i) => -ease.inCubic(clamp((u - i * 0.07) / 0.45)) * 1.45);
        signScene(ctx, S, 'HOLLYWOOD', { tilt, y: 1080 }); T.stamp(ctx, S, 'TEMPORARY!', { at: 0.35, y: 1640, size: 110, rot: -0.1 });
      } },
      { at: 'year', trans: 'pop', draw(ctx, u, S) {
        ctx.fillStyle = '#3f8fd8'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 820); ctx.rotate(u * 0.25); ctx.fillStyle = '#4f9fe8'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        calendar(ctx, S, 0, 18); say(ctx, S, '*18* months. Tops.', { at: S.at('half') - 0.3, y: 330, size: 96 });
      } },
    ],
  },
  { // 5.4 "1923, Los Angeles."
    start: 5.3, title: 'Los Angeles · 1923', trans: 'boom',
    ...shot((u, S) => ({ ...HILLS({ light: 'golden' }), move: { kind: 'push', amount: 0.5 }, cam: WIDE({ target: [0, 1.4, -2.4], dist: 8.0, height: 0.3 }), dof: 0.2, weather: { kind: 'leaves', amount: 0.3 },
      build: w => { HILLSIDE(w, S); for (const [x, z, s] of [[-1.7, -2.2, 1.0], [1.8, -2.6, 1.15], [-3.4, -4.6, 0.9], [3.6, -5.2, 0.8]]) w.actor([x, 0, z], c => palm(c), { h: 2.6 * s }); },
      actors: [act([0.2, 0, -1.4], CAST.host, { pose: 'present', mood: 'deadpan', talk: true })] }),
      (ctx, u, S) => { T.count(ctx, S, 1923, { from: 1890, at: 0.05, dur: 0.5, y: 380 }); say(ctx, S, '*Los Angeles*', { at: S.at('Los') - 0.2, y: 560, size: 92 }); }),
  },
  { // 9.1 "Developers are selling homes in the hills, in a neighborhood called Hollywoodland."
    start: 8.95, title: 'Hollywoodland', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...HILLS(), move: 'push', cam: WIDE({ target: [0, 1.4, -2.0], dist: 5.4, height: 0.25 }), dof: 0.3,
        build: w => HILLSIDE(w, S, null, { houses: true }),
        actors: [act([-0.55, 0, -1.6], DEV, { pose: 'hold', mood: 'smug', talk: true, hold: lotSign }), act([0.55, 0, -1.8], { ...DEV2, face: -1 }, { pose: 'present', mood: 'happy' })],
        cards: [{ at: 0, name: 'The developers', sub: 'selling lots in the hills', from: 'Developers', dur: 1.6 }] }),
        (ctx, u, S) => say(ctx, S, 'Homes in the *hills*', { at: S.at('homes') - 0.2, y: 360 })),
      { at: 'neighborhood', trans: 'boom', draw(ctx, u, S) {
        signScene(ctx, S, 'HOLLYWOODLAND', { rise: clamp(u / 0.8), y: 1060 });
        say(ctx, S, 'Holly*wood*land', { at: S.at('Hollywoodland') - 0.15, y: 420, size: 110 });
      } },
    ],
  },
  { // 14.5 "To get attention, they put up a giant ad on the hillside."
    start: 14.4, title: 'A Giant Ad', trans: 'pop',
    shots: [
      shot({ ...HILLS(), move: { kind: 'snap', snapAt: 0.9, amount: 0.4 }, cam: CU(0, -1.6, { dist: 3.3 }), dof: 0.45, build: (w, S) => HILLSIDE(w, S),
        actors: [act([-0.1, 0, -1.6], DEV, { pose: 'pointUp', mood: 'smug', talk: true, react: [{ at: 'attention', kind: 'jump' }] })] },
        (ctx, u, S) => T.bulb(ctx, S, { at: S.at('attention') + 0.05, x: 820, y: 640, s: 0.7 })),
      { at: 'giant', trans: 'smack', ...shot((u, S) => ({ ...HILLS(), move: { kind: 'pull', amount: 0.6 }, cam: WIDE({ dist: 10.5, height: 0.2 }), dof: 0.1,
        build: w => HILLSIDE(w, S, 'HOLLYWOODLAND', { rise: clamp(u / 0.7) }, 'giant'),
        crowds: [{ center: [0, -2.6], size: [5, 0.8], n: 6, who: i => ({ ...CAST.worker(i), s: 0.55 }) }] }),
        (ctx, u, S) => T.stamp(ctx, S, 'GIANT AD', { at: 0.25, y: 520, size: 140, rot: -0.12 })) },
    ],
  },
  { // 18.6 "Huge white letters, lit up at night."
    start: 18.5, title: 'Lit Up at Night', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { // the scale gag: tiny workers under one huge H
        ctx.fillStyle = SKY; ctx.fillRect(0, 0, S.W, S.H); ctx.fillStyle = HILL; ctx.fillRect(0, 1450, S.W, 470); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 1450); ctx.lineTo(S.W, 1450); ctx.stroke();
        const k = ease.outBack(clamp(u / 0.4)); ctx.save(); ctx.translate(540, 1480); ctx.scale(3.4 * k, 3.4 * k); signWord(ctx, 'H'); ctx.restore();
        for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(250 + i * 280, 1560); toon(ctx, 0, 0, { ...CAST.worker(i), s: 0.9, face: i ? -1 : 1, emotion: 'wow', look: -0.6 }); ctx.restore(); }
        say(ctx, S, '*Huge* white letters', { at: 0.05, y: 330 });
      } },
      { at: 'lit', trans: 'flash', draw(ctx, u, S) {
        const on = clamp((u - 0.1) / 0.3); signScene(ctx, S, 'HOLLYWOODLAND', { night: 1, lit: on, y: 1060 });
        T.count(ctx, S, 4000, { from: 0, at: 0.2, dur: 0.7, y: 470, comma: true, suffix: ' bulbs', size: 120 });
      } },
    ],
  },
  { // 22.1 "But it never comes down."
    start: 22.0, title: 'It Never Comes Down', trans: 'smack',
    ...shot((u, S) => ({ ...HILLS(), move: { kind: 'push', amount: 0.4 }, cam: { target: [0.1, 1.5, -1.6], dist: 4.6, height: 0.1 }, dof: 0.3, weather: { kind: 'leaves', amount: 0.9 },
      build: w => HILLSIDE(w, S, 'HOLLYWOODLAND'),
      actors: [act([0.2, 0, -1.6], { ...CAST.host, face: -1 }, { pose: 'hips', mood: 'deadpan', talk: true, react: [{ at: 'never', kind: 'nod' }] })] }),
      (ctx, u, S) => { T.count(ctx, S, 1932, { from: 1924, at: 0.1, dur: 2.2, y: 380 }); T.stamp(ctx, S, 'NEVER', { at: S.at('never') - 0.05, y: 1180, size: 140, rot: -0.1 }); }),
  },
  { // 24.7 "Years later, it's falling apart."
    start: 24.6, title: 'Falling Apart', trans: 'boom',
    shots: [
      { draw(ctx, u, S) {
        const tilt = [0.12, -0.08, 0.2, 0.05, -0.15, 0.3, 0.1, -0.1, 0.22, -0.3, 0.08, 0.18, -0.12].map(v => v * clamp(u / 0.8));
        signScene(ctx, S, 'HOLLYWOODLAND', { tilt, wreck: 0.5 + 0.3 * clamp(u / 1.5), drop: { 12: clamp((u - 1.1) / 0.6) }, y: 1060 });
        T.stamp(ctx, S, 'FALLING APART', { at: S.at('falling') - 0.05, y: 480, size: 100, rot: 0.08 });
      } },
    ],
  },
  { // 26.6 "In 1949, the Hollywood Chamber of Commerce repairs it and removes the word land."
    start: 26.5, title: 'Hollywood · 1949', trans: 'smack',
    shots: [
      shot({ ...HILLS(), move: 'push', cam: { target: [0, 1.35, -1.6], dist: 4.4, height: 0.2 }, dof: 0.35, build: (w, S) => { HILLSIDE(w, S, 'HOLLYWOODLAND', { wreck: 0.7, tilt: [0.12, -0.08, 0.2, 0.05, -0.15, 0.3, 0.1, -0.1, 0.22, -0.3, 0.08, 0.18, -0.12] }); },
        actors: [act([0, 0, -1.6], CHAMBER, { pose: 'present', mood: 'determined', talk: true })],
        cards: [{ at: 1, name: 'Hollywood Chamber', sub: 'of Commerce', from: 'Chamber', dur: 2.0 }] },
        (ctx, u, S) => T.count(ctx, S, 1949, { from: 1932, at: S.at('1949') - 0.15, dur: 0.5, y: 380 })),
      { at: 'repairs', trans: 'pop', ...shot((u, S) => ({ ...HILLS(), move: 'push', cam: CU(0.1, -1.6, { dist: 4.3 }), dof: 0.45, build: (w, S) => HILLSIDE(w, S),
        actors: [act([-0.42, 0, -1.6], CAST.worker(1), { pose: 'fist', mood: 'determined' }), act([0.42, 0, -1.7], { ...CAST.worker(2), face: -1 }, { pose: 'hold', mood: 'happy', hold: T.props.paper })] })) },
      { at: 'removes', trans: 'smack', draw(ctx, u, S) { // LAND drops off the end
        const tl = S.at('land') - 0.15, drop = Object.fromEntries([9, 10, 11, 12].map((i, j) => [i, clamp((u - tl - j * 0.08) / 0.5)]));
        signScene(ctx, S, 'HOLLYWOODLAND', { drop, y: 1060 });
        say(ctx, S, 'Bye-bye, *LAND*', { at: S.at('word') - 0.1, y: 420, size: 110 });
      } },
    ],
  },
  { // 35.0 "By the 1970s, it's a wreck."
    start: 34.9, title: 'A Wreck · 1970s', trans: 'boom',
    ...shot((u, S) => ({ ...HILLS({ light: 'dusk' }), move: { kind: 'snap', snapAt: 2.0, amount: 0.4 }, cam: WIDE({ dist: 8.6 }), dof: 0.15, weather: { kind: 'ash', amount: 0.6 },
      build: w => HILLSIDE(w, S, 'HOLLYWOOD', { wreck: 1, tilt: [0.2, -0.3, 0.1, 0.45, -0.2, 0.3, 1.2, -0.15, 0.35], drop: { 6: 0.55 } }),
      actors: [act([0.6, 0, -1.3], { ...CAST.host, face: -1 }, { pose: 'facepalm', mood: 'tired' })] }),
      (ctx, u, S) => { T.count(ctx, S, 1970, { from: 1950, at: 0.05, dur: 0.5, y: 380, suffix: 's' }); T.stamp(ctx, S, 'WRECK!', { at: S.at('wreck') - 0.05, y: 600, size: 150, rot: -0.12 }); }),
  },
  { // 38.0 "So, celebrities step in."
    start: 37.9, title: 'Celebrities Step In', trans: 'pop',
    ...shot({ ...HILLS(), move: { kind: 'snap', snapAt: 0.55, amount: 0.4 }, cam: { target: [0, 1.3, -1.6], dist: 5.7, height: 0.3 }, dof: 0.35, flare: 0.8,
      weather: { kind: 'petals', amount: 1.2, colors: [GOLD, '#fff3a0', '#ffffff'] },
      build: (w, S) => HILLSIDE(w, S),
      actors: [act([-0.66, 0, -1.6], STAR(0), { pose: 'wave', mood: 'smug' }), act([-0.22, 0, -1.85], STAR(1), { pose: 'hips', mood: 'smug' }), act([0.22, 0, -1.85], { ...STAR(2), face: -1 }, { pose: 'cheer', mood: 'happy' }), act([0.66, 0, -1.6], { ...STAR(3), face: -1 }, { pose: 'present', mood: 'smug' })] },
      (ctx, u, S) => T.stamp(ctx, S, 'STARS!', { at: S.at('celebrities') + 0.2, y: 520, size: 140, rot: -0.12, color: '#c9a227' })),
  },
  { // 40.4 "Each donor pays for one letter."
    start: 40.3, title: 'One Letter Each', trans: 'smack',
    shots: [
      shot({ ...HILLS(), move: 'push', cam: CU(0, -1.6, { dist: 3.9 }), dof: 0.45, build: (w, S) => HILLSIDE(w, S),
        actors: [act([-0.3, 0, -1.6], STAR(1), { pose: 'hold', mood: 'smug', hold: checkProp, react: [{ at: 'pays', kind: 'nod' }] })] },
        (ctx, u, S) => say(ctx, S, '*$27,700* a letter', { at: S.at('pays') - 0.2, y: 360, size: 92 })),
      { at: 'letter', trans: 'pop', draw(ctx, u, S) {
        ctx.fillStyle = GOLD; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 820); ctx.rotate(u * 0.3); ctx.fillStyle = '#ffe36a'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 1400); ctx.lineTo(120, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        'HOLLYWOOD'.split('').forEach((ch, i) => { const k = ease.outBack(clamp((u - i * 0.06) / 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(150 + (i % 3) * 390, 620 + Math.floor(i / 3) * 360); ctx.scale(k * 0.95, k * 0.95); ctx.rotate(Math.sin(i * 2.1) * 0.1); signWord(ctx, ch); ctx.font = '48px Luckiest'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('$', 0, 60); ctx.restore(); });
      } },
    ],
  },
  { // 43.3 "Rock star Alice Cooper pays for an O."
    start: 43.2, title: 'Alice Cooper', trans: 'boom',
    shots: [
      shot({ ...HILLS({ light: 'dusk' }), move: { kind: 'push', amount: 0.4 }, cam: CU(0, -1.6, { dist: 3.9 }), dof: 0.45, build: (w, S) => HILLSIDE(w, S),
        actors: [act([0, 0, -1.6], ROCKER, { pose: 'hold', mood: 'smug', hold: guitar, react: [{ at: 'Cooper', kind: 'jump' }] })],
        cards: [{ at: 0, name: 'Alice Cooper', sub: 'rock star', from: 'Alice', dur: 1.8 }] }),
      { at: 'O', trans: 'smack', draw(ctx, u, S) {
        ctx.fillStyle = '#1b1612'; ctx.fillRect(0, 0, S.W, S.H); ctx.save(); ctx.translate(540, 900); ctx.rotate(u * 0.4); ctx.fillStyle = '#d8281c'; for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-140, 1400); ctx.lineTo(140, 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
        const k = ease.outBack(clamp(u / 0.3)); ctx.save(); ctx.translate(540, 1220); ctx.scale(3.2 * k, 3.2 * k); signWord(ctx, 'O', { fresh: 1 }); ctx.restore();
        T.stamp(ctx, S, 'SOLD!', { at: 0.3, y: 1440, size: 130, rot: -0.1, color: GOLD });
      } },
    ],
  },
  { // 46.6 "In 1978, a brand new sign goes up."
    start: 46.5, title: 'A New Sign · 1978', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...HILLS(), move: 'push', cam: WIDE({ dist: 9.0 }), dof: 0.1, build: w => HILLSIDE(w, S, 'HOLLYWOOD', { wreck: 1, tilt: [0.2, -0.3, 0.1, 0.45, -0.2, 0.3, 1.2, -0.15, 0.35], drop: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i, clamp((u - 0.4 - i * 0.05) / 0.5)])) }, 'down'),
        crowds: [{ center: [0, -2.5], size: [5, 0.8], n: 6, who: i => ({ ...CAST.worker(i), s: 0.55 }) }] }),
        (ctx, u, S) => T.count(ctx, S, 1978, { from: 1970, at: 0.05, dur: 0.5, y: 380 })),
      { at: 'brand', trans: 'boom', ...shot((u, S) => ({ ...HILLS(), move: { kind: 'pull', amount: 0.5 }, cam: WIDE({ dist: 9.0 }), dof: 0.1, flare: 0.9,
        weather: { kind: 'petals', amount: 1.0, colors: [GOLD, '#ffffff', '#d8281c', '#3f8fd8'] },
        build: w => HILLSIDE(w, S, 'HOLLYWOOD', { rise: clamp((u - 0.1) / 1.0), fresh: clamp((u - 1.2) / 0.3) }, 'rise'),
        actors: [act([-0.7, 0, -1.3], STAR(0), { pose: 'cheer', mood: 'laugh' }), act([0.7, 0, -1.3], { ...ROCKER, face: -1 }, { pose: 'cheer', mood: 'laugh' })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'BRAND NEW', { at: S.at('goes') - 0.05, y: 560, size: 120, rot: -0.1, color: '#2a8a3a' })) },
    ],
  },
  { // 50.5 "A real estate ad that became the symbol of the movies."
    start: 50.4, title: 'Symbol of the Movies', trans: 'smack',
    shots: [
      shot({ ...HILLS(), move: 'push', cam: CU(0, -1.6, { dist: 3.9 }), dof: 0.45, build: (w, S) => HILLSIDE(w, S),
        actors: [act([-0.25, 0, -1.6], DEV, { pose: 'hold', mood: 'smug', talk: true, hold: lotSign })] },
        (ctx, u, S) => say(ctx, S, 'A *real estate* ad', { at: 0.05, y: 360 })),
      { at: 'became', trans: 'boom', draw(ctx, u, S) { // premiere night: searchlights sweep the sign
        signScene(ctx, S, 'HOLLYWOOD', { night: 1, lit: 1, fresh: 1, y: 1060, before: c => {
          for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + Math.sin(S.t * 1.3 + i * 1.7) * 0.5; c.save(); c.translate(150 + i * 260, 1500); c.rotate(a + Math.PI / 2); const g = c.createLinearGradient(0, 0, 0, -1500); g.addColorStop(0, 'rgba(255,244,200,0.55)'); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-120, -1600); c.lineTo(120, -1600); c.lineTo(20, 0); c.closePath(); c.fill(); c.restore(); }
        } });
        say(ctx, S, 'Symbol of the *movies*', { at: S.at('symbol') - 0.2, y: 420, size: 100 });
        const k = ease.outBack(clamp((u - 0.5) / 0.35)); if (k > 0) { ctx.save(); ctx.translate(540, 1560); ctx.scale(k, k); ctx.rotate(-0.08); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 8; // a clapperboard
          ctx.fillStyle = '#26221e'; ctx.fillRect(-170, -70, 340, 200); ctx.strokeRect(-170, -70, 340, 200); ctx.save(); ctx.translate(-170, -70); ctx.rotate(-0.25 * Math.max(0, Math.sin(u * 6))); ctx.fillStyle = '#26221e'; ctx.fillRect(0, -50, 340, 50); ctx.strokeRect(0, -50, 340, 50); ctx.fillStyle = '#fbf6ea'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 68, -50); ctx.lineTo(54 + i * 68, -50); ctx.lineTo(34 + i * 68, 0); ctx.lineTo(0 + i * 68, 0); ctx.closePath(); ctx.fill(); } ctx.restore();
          ctx.fillStyle = '#fbf6ea'; ctx.font = '54px Luckiest'; ctx.textAlign = 'center'; ctx.fillText('ACTION!', 0, 60); ctx.restore(); }
      } },
    ],
  },
  // 55.9 "Every legend has a beginning." — the loop: back under the sign, exactly as the video starts
  T.loop({ shots: [OPEN] }, { start: 55.75, title: 'The Hollywood Sign', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 1.95, type: 'whoosh', gain: 0.3 }, { t: 2.1, type: 'clank', gain: 0.4 }, { t: 2.3, type: 'slam', gain: 0.4 }, { t: 2.95, type: 'pop', gain: 0.3 }, { t: 3.2, type: 'zip', gain: 0.3 },
  { t: 5.35, type: 'boom', gain: 0.35 }, { t: 5.45, type: 'counter', gain: 0.3 }, { t: 7.2, type: 'pop', gain: 0.3 },
  { t: 9.0, type: 'whoosh', gain: 0.3 }, { t: 9.3, type: 'ding', gain: 0.3 }, { t: 11.85, type: 'boom', gain: 0.35 }, { t: 12.0, type: 'zip', gain: 0.35 }, { t: 12.8, type: 'sparkle', gain: 0.4 },
  { t: 14.45, type: 'pop', gain: 0.3 }, { t: 15.0, type: 'boing', gain: 0.35 }, { t: 15.35, type: 'ding', gain: 0.4 }, { t: 16.15, type: 'whoosh', gain: 0.35 }, { t: 16.4, type: 'slam', gain: 0.45 },
  { t: 18.55, type: 'boing', gain: 0.35 }, { t: 20.45, type: 'shutter', gain: 0.4 }, { t: 20.6, type: 'counter', gain: 0.35 }, { t: 21.0, type: 'sparkle', gain: 0.4 },
  { t: 22.05, type: 'whoosh', gain: 0.3 }, { t: 22.2, type: 'counter', gain: 0.3 }, { t: 22.45, type: 'slam', gain: 0.45 },
  { t: 24.65, type: 'boom', gain: 0.35 }, { t: 25.2, type: 'scratch', gain: 0.4 }, { t: 25.75, type: 'slam', gain: 0.4 }, { t: 26.0, type: 'clank', gain: 0.35 },
  { t: 26.55, type: 'whoosh', gain: 0.3 }, { t: 27.6, type: 'counter', gain: 0.3 }, { t: 29.4, type: 'ding', gain: 0.3 }, { t: 30.5, type: 'pop', gain: 0.3 }, { t: 30.7, type: 'knock', gain: 0.35 },
  { t: 32.1, type: 'whoosh', gain: 0.3 }, { t: 33.3, type: 'slidedown', gain: 0.4 }, { t: 33.8, type: 'clank', gain: 0.4 },
  { t: 34.95, type: 'boom', gain: 0.35 }, { t: 35.1, type: 'counter', gain: 0.3 }, { t: 36.95, type: 'slam', gain: 0.45 }, { t: 37.0, type: 'buzzer', gain: 0.3 },
  { t: 37.95, type: 'pop', gain: 0.3 }, { t: 38.6, type: 'sparkle', gain: 0.45 }, { t: 38.7, type: 'cheer', gain: 0.4 },
  { t: 40.35, type: 'whoosh', gain: 0.3 }, { t: 40.9, type: 'ding', gain: 0.35 }, { t: 41.9, type: 'pop', gain: 0.35 }, { t: 42.1, type: 'sparkle', gain: 0.35 },
  { t: 43.25, type: 'boom', gain: 0.35 }, { t: 44.2, type: 'boing', gain: 0.35 }, { t: 45.5, type: 'slam', gain: 0.45 }, { t: 45.8, type: 'cheer', gain: 0.4 },
  { t: 46.55, type: 'whoosh', gain: 0.3 }, { t: 46.7, type: 'counter', gain: 0.35 }, { t: 47.1, type: 'clank', gain: 0.35 }, { t: 48.15, type: 'boom', gain: 0.45 }, { t: 48.4, type: 'zip', gain: 0.35 }, { t: 49.5, type: 'sparkle', gain: 0.4 }, { t: 49.7, type: 'cheer', gain: 0.5 },
  { t: 50.45, type: 'whoosh', gain: 0.3 }, { t: 52.35, type: 'boom', gain: 0.4 }, { t: 52.9, type: 'snap', gain: 0.35 }, { t: 54.0, type: 'cheer', gain: 0.45 },
  { t: 55.8, type: 'pop', gain: 0.3 }, { t: 56.3, type: 'boing', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 120, root: 'F', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 5.3, mood: 'intro' }, { from: 5.3, to: 22.0, mood: 'groove' }, { from: 22.0, to: 37.9, mood: 'sad' },
    { from: 37.9, to: 46.5, mood: 'drive' }, { from: 46.5, to: 55.75, mood: 'triumph' }, { from: 55.75, to: 58.6, mood: 'groove' },
  ],
};
