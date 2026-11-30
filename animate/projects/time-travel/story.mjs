// "Is Time Travel Possible?" — OTTOMAN VOX: Einstein's 1905 special
// relativity, time dilation (the faster you go, the slower your clock), the
// future is reachable near light speed; the past — wormholes, Gödel's loops —
// remains a mystery. Ottoman illumination on a Vox research board: a gilded
// clock whose hands run forward and back, twins (one rides a flying carpet at
// near light speed, the other stays home and grows old), a stretched clock,
// a gold wormhole diagram, a loop through time.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - 1905: Einstein, "Zur Elektrodynamik bewegter Körper" (On the
//   Electrodynamics of Moving Bodies), Annalen der Physik — special relativity.
// - Time dilation: t' = t / sqrt(1 - v²/c²); confirmed by atomic clocks
//   (Hafele–Keating, 1971) and corrected for in GPS.
// - Speed of light 299,792 km/s. At 99% of c, 1 year for the traveller ≈ 7.1
//   years at home.
// - Einstein–Rosen bridge (wormhole), 1935. Kurt Gödel's rotating-universe
//   solution, 1949, allows closed loops in time.
// - No way to travel into the past has ever been found.
// Sources: Einstein (1905); Einstein & Rosen (1935), Phys. Rev. 48; Gödel (1949),
// Rev. Mod. Phys. 21; Hafele & Keating (1972), Science; NIST.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Is Time Travel Possible?',
  slug: 'time-travel-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 62.4,
  voice: 'voice.mp3',
  seed: 1905,
  captionChars: 18,
  hook: { text: 'Travel through *TIME*?', label: 'TIME TRAVEL', until: 4.4, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 60.0 },
  freezes: [{ t: 52.2, dur: 0.7, label: 'NEVER. (SO FAR)', y: 0.24 }],
};

// ---------- the cast ----------
const EINSTEIN = { robe: '#4a4f5a', inner: '#f4f1e8', sash: '#2a2e36', hat: 'cap', hatColor: '#e9e6df', beard: 'none', mustache: true };
const TRAVELER = { robe: '#2a9c93', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#2a1d14' };
const HOMEBODY = { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#2a1d14' };
const GODEL = { robe: '#3a3530', inner: '#f4f1e8', sash: '#26221e', hat: 'cap', hatColor: '#2a2622', beard: 'none', glasses: true };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', CREAM = '#fbf7ec', INK = '#1d1a17';

// ---------- props (shared with earlier shorts) ----------
// A spiral galaxy of gold dots, turning. Centre (0,0), radius r.
function galaxy(c, r, t = 0, k01 = 1, seed = 1) {
  c.save(); c.rotate(t * 0.25);
  const core = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.35); core.addColorStop(0, 'rgba(255,250,220,0.95)'); core.addColorStop(1, 'rgba(236,213,122,0)');
  c.fillStyle = core; c.beginPath(); c.arc(0, 0, r * 0.35, 0, TAU); c.fill();
  const n = Math.round(420 * k01);
  for (let i = 0; i < n; i++) {
    const arm = i % 2, f = (i * 0.618 + seed * 0.13) % 1, d = r * (0.08 + 0.92 * f), a = arm * Math.PI + f * 4.6 + Math.sin(i * 12.9898 + seed) * 0.35;
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.62, s = 1.2 + (1 - f) * 2.6;
    c.fillStyle = i % 5 ? `rgba(236,213,122,${0.55 + 0.4 * (1 - f)})` : 'rgba(255,255,255,0.9)';
    c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
  }
  c.restore();
}
// An Ottoman sand-glass. Centre (0,0). k01 = how much sand has run down.
function hourglass(c, k, s = 1, k01 = 0, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -140, -260, 280, 34, '#6a4a2a', P.ink, 3); k.rect(c, -140, 226, 280, 34, '#6a4a2a', P.ink, 3);
  for (const x of [-120, 120]) k.rect(c, x - 10, -226, 20, 452, P.goldDark, P.ink, 2);
  c.beginPath(); c.moveTo(-100, -226); c.quadraticCurveTo(-100, -40, -10, 0); c.quadraticCurveTo(-100, 40, -100, 226); c.lineTo(100, 226); c.quadraticCurveTo(100, 40, 10, 0); c.quadraticCurveTo(100, -40, 100, -226); c.closePath();
  c.fillStyle = 'rgba(220,235,245,0.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke();
  c.save(); c.clip();
  const top = lerp(-150, -8, k01); c.fillStyle = '#d9b65a'; c.beginPath(); c.moveTo(-100, top); c.lineTo(100, top); c.lineTo(10, 0); c.lineTo(-10, 0); c.closePath(); if (k01 < 1) c.fill();
  const pile = lerp(0, 150, k01); c.beginPath(); c.moveTo(-100, 226); c.lineTo(100, 226); c.lineTo(100, 226 - pile * 0.5); c.quadraticCurveTo(0, 226 - pile * 1.3, -100, 226 - pile * 0.5); c.closePath(); c.fill();
  if (k01 > 0 && k01 < 1) { c.fillStyle = '#d9b65a'; c.fillRect(-3, 0, 6, 226 - pile); }
  c.restore(); c.restore();
}
function starfield(ctx, S, n = 60) { for (let i = 0; i < n; i++) { const x = (i * 197) % 920 + 10, y = (i * 131) % 1040 + 10; S.k.star(ctx, x, y, 4 + (i % 4) * 2, 0.5 + 0.4 * Math.sin(S.t * 3 + i)); } }

// ---------- props drawn for this story ----------
// A gilded Ottoman clock. Centre (0,0), radius r. hours: position of the hour
// hand in hours (minute hand follows). sx stretches it sideways (dilation).
function clock(c, k, r, hours, o = {}) {
  const P = k.P; c.save(); c.scale(o.sx || 1, 1);
  for (let j = 0; j < 24; j++) { const a = j / 24 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.lineTo(Math.cos(a + 0.13) * r * 1.13, Math.sin(a + 0.13) * r * 1.13); c.lineTo(Math.cos(a + 0.26) * r * 0.95, Math.sin(a + 0.26) * r * 0.95); c.closePath(); c.fillStyle = j % 2 ? P.gold : P.goldLight; c.fill(); }
  k.circle(c, 0, 0, r, o.face || '#f7eed6', P.goldDeep, 5);
  c.beginPath(); c.arc(0, 0, r * 0.86, 0, TAU); c.strokeStyle = P.gold; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; c.beginPath(); c.moveTo(Math.cos(a) * r * (big ? 0.7 : 0.78), Math.sin(a) * r * (big ? 0.7 : 0.78)); c.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84); k.stroke(c, big ? P.lapis : P.ink, big ? 5 : 1.5); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.circle(c, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.035, i % 3 ? P.goldDark : P.verm, null); }
  const ha = hours / 12 * TAU - Math.PI / 2, ma = hours * TAU - Math.PI / 2;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha) * r * 0.45, Math.sin(ha) * r * 0.45); k.stroke(c, P.ink, r * 0.06);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma) * r * 0.72, Math.sin(ma) * r * 0.72); k.stroke(c, P.verm, r * 0.035);
  k.circle(c, 0, 0, r * 0.06, P.gold, P.goldDeep, 2);
  c.restore();
}
// A flying carpet seen from the side, with an optional rider. Centre (0,0).
function flyingCarpet(c, k, s = 1, t = 0, rider = null) {
  const P = k.P; c.save(); c.scale(s, s);
  if (rider) k.figure(c, 10, -6, { ...rider, s: 0.8, kneel: true });
  c.beginPath(); for (let i = 0; i <= 20; i++) { const x = -200 + i * 20, y = Math.sin(t * 6 + i * 0.6) * 8; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  for (let i = 20; i >= 0; i--) { const x = -200 + i * 20, y = Math.sin(t * 6 + i * 0.6) * 8 + 26; c.lineTo(x, y); }
  c.closePath(); c.fillStyle = k.pattern(c, 'cintamani', P.verm, P.goldLight, 26); c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke();
  c.beginPath(); for (let i = 0; i <= 20; i++) { const x = -200 + i * 20, y = Math.sin(t * 6 + i * 0.6) * 8 + 4; i ? c.lineTo(x, y) : c.moveTo(x, y); } k.stroke(c, P.gold, 4);
  for (const x of [-206, 206]) for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(x, 4 + j * 6); c.lineTo(x + (x < 0 ? -16 : 16), 8 + j * 6 + Math.sin(t * 8 + j) * 3); k.stroke(c, P.goldDark, 2); }
  c.restore();
}
// A wormhole drawn as the classic diagram: two sheets of space joined by a throat.
function wormhole(c, r, b = 1, t = 0) {
  c.save(); c.strokeStyle = GOLD; c.lineWidth = 2.5;
  const rings = Math.round(12 * b);
  for (let i = 0; i < rings; i++) {
    const f = i / 11, rr = lerp(r, r * 0.16, Math.pow(f, 0.55)), y = lerp(-r * 0.9, -r * 0.06, f * f);
    c.globalAlpha = 0.9; c.beginPath(); c.ellipse(0, y, rr, rr * 0.22, 0, 0, TAU); c.stroke();
    c.beginPath(); c.ellipse(0, -y, rr, rr * 0.22, 0, 0, TAU); c.stroke();
  }
  if (b > 0.6) for (let j = 0; j < 12; j++) { const a = j / 12 * TAU + t * 0.2; c.beginPath(); for (let i = 0; i <= 22; i++) { const f = Math.abs(i / 11 - 1), rr = lerp(r, r * 0.16, Math.pow(1 - f, 0.55)), sgn = i < 11 ? -1 : 1, y = sgn * lerp(r * 0.06, r * 0.9, f * f); const x = Math.cos(a) * rr, yy = y + Math.sin(a) * rr * 0.22; i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.globalAlpha = 0.5; c.stroke(); }
  c.restore();
}

export const scenes = [
  { // 0.28 "What if you could travel into the future"
    start: 0, title: 'Time Travel',
    draw(ctx, u, S) {
      const { k, W, v } = S, fu = S.at('future');
      v.board(ctx, 'lapis');
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(236,213,122,0.3)', alpha: 0.4 });
      const p = ease.outBack(tween(u, -0.1, 0.35));
      ctx.save(); ctx.translate(W / 2, 380); ctx.scale(p, p); clock(ctx, k, 250, 10 + Math.pow(tween(u, 0.2, 2.45), 2) * 30); ctx.restore();
      v.label(ctx, 'FUTURE →', 780, 90, 680, 240, tween(u, fu - 0.2, fu + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.02 "or even return to the past?"
    start: 2.45, title: 'Or the Past?', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, pa = S.at('past');
      v.board(ctx, 'slate');
      ctx.save(); ctx.translate(W / 2, 400); clock(ctx, k, 250, 40 - Math.pow(tween(u, 0, 2.3), 1.5) * 34, { face: '#e6dcc4' }); ctx.restore();
      v.arrow(ctx, 720, 150, 640, 260, tween(u, pa - 0.4, pa), RED, 9, 0.6);
      v.label(ctx, '← PAST', 180, 120, 330, 240, tween(u, pa - 0.2, pa + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 4.86 "It sounds like science fiction,"
    start: 4.75, title: 'Science Fiction?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, fi = S.at('fiction');
      v.board(ctx, 'lapis');
      starfield(ctx, S, 40);
      v.cutout(ctx, lerp(-200, W / 2, ease.outCubic(tween(u, 0, 0.8))), 520 + Math.sin(S.t * 2) * 14, { w: 520, h: 360, ox: 260, oy: 240, at: 0, enter: 'none', border: 10 }, c => flyingCarpet(c, k, 1.1, S.t, TRAVELER));
      v.headline(ctx, 'science *fiction*?', W / 2, 900, 74, { at: fi - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 6.72 "but physics suggests something fascinating."
    start: 6.6, title: 'Physics', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ph = S.at('physics');
      v.board(ctx, 'slate');
      ctx.save(); ctx.font = v.FONT.hand(84); ctx.fillStyle = CREAM; ctx.textAlign = 'center'; const txt = "t' = t / sqrt(1 - v²/c²)"; const n = Math.round(txt.length * tween(u, ph - 0.1, ph + 1.2, ease.linear)); ctx.fillText(txt.slice(0, n), W / 2, 450); ctx.restore();
      v.underline(ctx, 140, 500, 660, tween(u, ph + 1.0, ph + 1.4), GOLD, 8);
      v.headline(ctx, '*physics* says…', W / 2, 220, 80, { at: ph - 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 9.64 "In 1905,"
    start: 9.45, title: '1905', trans: 'push', source: 'Annalen der Physik, 1905',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1905');
      v.board(ctx, 'cork');
      v.clipping(ctx, W / 2, 460, 700, 700, { kind: 'news', masthead: 'Annalen der Physik', date: 'BAND 17 · 1905', headline: 'Zur Elektrodynamik\nbewegter Körper', lines: ['On the Electrodynamics of', 'Moving Bodies — A. Einstein'], hiLine: 0, hiK: tween(u, 0.6, 1.2), rot: -0.02, at: 0, enter: 'slap', headSize: 54, textSize: 28 });
      k.stamp(ctx, '1905', 760, 880, 100, tween(u, yr - 0.1, yr + 0.2), -0.1, RED);
    },
  },
  { // 10.98 "Albert Einstein introduced his Special Theory of Relativity."
    start: 10.9, title: 'Albert Einstein', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('relativity');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 440, 560, 700, { rot: 0.03, at: 0, enter: 'drop', caption: 'Albert Einstein, 1905 (age 26)', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 240, { ...EINSTEIN, s: 3.0, mood: 'happy', look: 0.1 }); });
      v.pin(ctx, W / 2, 100, RED, 16);
      v.headline(ctx, 'special *relativity*', W / 2, 960, 66, { at: re - 0.6 });
    },
  },
  { // 14.92 "It revealed that time isn't the same for everyone."
    start: 14.8, title: 'Not the Same', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, sa = S.at('same');
      v.board(ctx, 'cream');
      ctx.save(); ctx.translate(250, 440); clock(ctx, k, 170, 3 + u * 2.2); ctx.restore();
      ctx.save(); ctx.translate(690, 440); clock(ctx, k, 170, 3 + u * 0.6); ctx.restore();
      v.headline(ctx, 'YOU', 250, 680, 44, { at: 0.3, font: v.FONT.block, color: TEAL });
      v.headline(ctx, 'ME', 690, 680, 44, { at: 0.4, font: v.FONT.block, color: RED });
      v.headline(ctx, 'time isn’t the *same*', W / 2, 900, 66, { at: sa - 0.6 });
    },
  },
  { // 18.38 "The faster you travel through space,"
    start: 18.2, title: 'The Faster You Go', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, fa = S.at('faster');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      S.fx.speedLines(ctx, u, 0, 3, { dir: -1, color: 'rgba(236,213,122,0.6)' });
      v.cutout(ctx, W / 2, 470, { w: 560, h: 380, ox: 280, oy: 250, at: 0, enter: 'right', border: 10 }, c => flyingCarpet(c, k, 1.2, S.t * 3, TRAVELER));
      v.headline(ctx, 'the *faster* you go', W / 2, 900, 70, { at: fa - 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 20.52 "the slower time passes for you"
    start: 20.45, title: 'Your Clock Slows', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, sl = S.at('slower');
      v.board(ctx, 'space');
      v.cutout(ctx, 280, 830, { w: 420, h: 300, ox: 210, oy: 200, at: 0, enter: 'left', border: 9 }, c => flyingCarpet(c, k, 0.95, S.t * 3, TRAVELER));
      ctx.save(); ctx.translate(280, 380); clock(ctx, k, 170, 2 + u * 0.3); ctx.restore();
      ctx.save(); ctx.translate(690, 380); clock(ctx, k, 170, 2 + u * 3); ctx.restore();
      v.headline(ctx, 'SLOW', 280, 600, 48, { at: sl - 0.2, font: v.FONT.block, color: TEAL });
      v.headline(ctx, 'HOME: FAST', 690, 600, 40, { at: sl, font: v.FONT.block, color: RED });
    },
  },
  { // 22.90 "compared with someone who remains behind."
    start: 22.85, title: 'The Twin Left Behind', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, be = S.at('behind');
      v.board(ctx, 'kraft');
      const age = tween(u, 0.1, be + 0.3);
      v.cutout(ctx, 290, 1010, { w: 320, h: 720, ox: 160, oy: 700, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...HOMEBODY, s: 2.0, beard: age > 0.5 ? 'long' : 'short', beardColor: age > 0.5 ? '#d8d2c2' : '#2a1d14', mood: age > 0.5 ? 'sad' : 'calm', look: 1 }));
      v.cutout(ctx, 690, 1010, { w: 300, h: 680, ox: 150, oy: 660, at: 0.1, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...TRAVELER, s: 1.9, face: -1, mood: 'happy', look: -1 }));
      v.label(ctx, 'STAYED: OLDER', 180, 150, 290, 330, tween(u, be - 0.2, be + 0.2), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'TRAVELED: YOUNGER', 700, 210, 690, 360, tween(u, be, be + 0.4), { color: TEAL, mono: true, size: 24 });
    },
  },
  { // 25.10 "This phenomenon is called time dilation."
    start: 24.95, title: 'Time Dilation', trans: 'zoom', source: 'Hafele & Keating, 1971',
    draw(ctx, u, S) {
      const { k, W, v } = S, di = S.at('dilation');
      v.board(ctx, 'grid');
      ctx.save(); ctx.translate(W / 2, 420); clock(ctx, k, 220, 4 + u * 0.4, { sx: lerp(1, 1.7, ease.outBack(tween(u, di - 0.3, di + 0.5))) }); ctx.restore();
      v.headline(ctx, 'TIME *DILATION*', W / 2, 820, 90, { at: di - 0.4, font: v.FONT.block });
      v.headline(ctx, 'proven with atomic clocks', W / 2, 940, 40, { at: di + 0.4, font: v.FONT.hand, color: RED });
    },
  },
  { // 27.74 "In theory, traveling close to the speed of light"
    start: 27.4, title: 'Near Light Speed', trans: 'push', source: 'NIST',
    draw(ctx, u, S) {
      const { W, v } = S, li = S.at('light');
      v.board(ctx, 'space');
      S.fx.speedLines(ctx, u, 0, 3, { dir: -1, color: 'rgba(255,255,255,0.5)' });
      v.counter(ctx, W / 2, 450, 0, 299792, tween(u, 0.05, li + 0.3), { size: 120, label: 'km per second · the speed of light', color: CREAM, hi: false });
      v.headline(ctx, 'the speed of *light*', W / 2, 850, 70, { at: li - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 30.58 "could allow you to move into the future."
    start: 30.45, title: 'Into the Future', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, fu = S.at('future');
      v.board(ctx, 'cream');
      v.cutout(ctx, 250, 470, { w: 360, h: 420, at: 0.05, enter: 'slap', border: 9, rot: -0.04 }, c => { k.rect(c, -180, -210, 360, 420, '#f4eee0', k.P.ink, 3); c.font = '700 26px PlexMono'; c.fillStyle = TEAL; c.textAlign = 'center'; c.fillText('ON THE CARPET', 0, -150); c.font = '400 110px ArchivoBlack'; c.fillStyle = INK; c.fillText('1', 0, 40); c.font = '700 30px PlexMono'; c.fillText('YEAR', 0, 110); });
      v.cutout(ctx, 690, 470, { w: 360, h: 420, at: 0.5, enter: 'slap', border: 9, rot: 0.04 }, c => { k.rect(c, -180, -210, 360, 420, '#f4eee0', k.P.ink, 3); c.font = '700 26px PlexMono'; c.fillStyle = RED; c.textAlign = 'center'; c.fillText('AT HOME', 0, -150); c.font = '400 110px ArchivoBlack'; c.fillStyle = INK; c.fillText('7', 0, 40); c.font = '700 30px PlexMono'; c.fillText('YEARS', 0, 110); });
      v.arrow(ctx, 430, 470, 510, 470, tween(u, 0.4, 0.7), RED, 9, 0);
      v.headline(ctx, 'at 99% of light speed', W / 2, 790, 44, { at: 0.6, font: v.FONT.hand, color: RED });
      v.headline(ctx, 'into the *future*', W / 2, 920, 70, { at: fu - 0.4 });
    },
  },
  { // 33.02 "But what about traveling into the past?"
    start: 32.9, title: 'The Past?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, pa = S.at('past');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 440, 330);
      ctx.save(); ctx.translate(W / 2, 440); clock(ctx, k, 230, 20 - u * 8, { face: '#e6dcc4' }); ctx.restore();
      v.headline(ctx, 'into the *past*?', W / 2, 880, 80, { at: pa - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 35.12 "Scientists have explored possibilities involving wormholes,"
    start: 35.0, title: 'Wormholes', trans: 'zoom', source: 'Einstein & Rosen, 1935',
    draw(ctx, u, S) {
      const { W, v } = S, wo = S.at('wormholes');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 470); wormhole(ctx, 360, tween(u, 0.2, wo + 0.6, ease.linear), S.t); ctx.restore();
      v.label(ctx, 'EINSTEIN–ROSEN BRIDGE · 1935', 470, 90, 470, 200, tween(u, wo - 0.2, wo + 0.3), { color: RED, mono: true, size: 22 });
      v.headline(ctx, '*wormholes*', W / 2, 940, 84, { at: wo - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 39.16 "mysterious tunnels that could connect distant points in spacetime."
    start: 38.95, title: 'A Shortcut', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('connect'), sp = S.at('spacetime');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 470); wormhole(ctx, 360, 1, S.t); ctx.restore();
      k.star(ctx, W / 2 - 300, 120, 26, 1); k.star(ctx, W / 2 - 300, 820, 26, 1);
      const f = tween(u, co - 0.3, sp + 0.4); const y = lerp(130, 810, ease.inOut(f));
      v.cutout(ctx, W / 2, y, { w: 260, h: 160, ox: 130, oy: 100, at: 0, enter: 'none', border: 7 }, c => flyingCarpet(c, k, 0.55, S.t * 3, TRAVELER));
      v.label(ctx, 'HERE', 160, 210, W / 2 - 300, 130, tween(u, 0.2, 0.6), { color: GOLD_D, mono: true, size: 24 });
      v.label(ctx, 'FAR AWAY', 160, 920, W / 2 - 300, 810, tween(u, 0.4, 0.8), { color: GOLD_D, mono: true, size: 24 });
    },
  },
  { // 43.16 "Some mathematical solutions even suggest"
    start: 43.05, title: 'Gödel’s Universe', trans: 'push', source: 'K. Gödel, Rev. Mod. Phys., 1949',
    draw(ctx, u, S) {
      const { k, W, v } = S, ma = S.at('mathematical');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 440, 540, 660, { rot: -0.03, at: 0, enter: 'drop', caption: 'Kurt Gödel, 1949', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 230, { ...GODEL, s: 2.9, look: 0.2 }); });
      v.pin(ctx, W / 2, 120, RED, 16);
      v.headline(ctx, 'a rotating universe', W / 2, 870, 50, { at: ma + 0.3, font: v.FONT.hand, color: RED });
      v.headline(ctx, '*mathematical* solutions', W / 2, 970, 58, { at: ma - 0.3 });
    },
  },
  { // 45.86 "unusual paths through time."
    start: 45.45, title: 'A Loop in Time', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, pa = S.at('paths');
      v.board(ctx, 'grid');
      const loop = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU; loop.push([W / 2 + Math.cos(a) * 320, 470 + Math.sin(a) * 220 + Math.sin(a * 2) * 40]); }
      v.marker(ctx, loop, tween(u, 0.1, pa + 0.7, ease.linear), RED, 12);
      const a = u * 1.6; ctx.save(); ctx.translate(W / 2 + Math.cos(a) * 320, 470 + Math.sin(a) * 220 + Math.sin(a * 2) * 40); clock(ctx, k, 60, 6 + u * 2); ctx.restore();
      v.headline(ctx, 'a *loop* in time', W / 2, 880, 74, { at: pa - 0.3 });
    },
  },
  { // 47.98 "But here's the mystery..."
    start: 47.85, title: 'The Mystery', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, my = S.at('mystery');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 470, 360);
      v.cutout(ctx, W / 2, 480, { w: 400, h: 640, at: 0, enter: 'drop', border: 12 }, c => hourglass(c, k, 1.05, 0.5, S.t));
      v.headline(ctx, 'the *mystery*', W / 2, 960, 80, { at: my - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 49.68 "We have never discovered a way to travel into the past."
    start: 49.55, title: 'Never Found', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('never'), pa = S.at('past');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 470, 700, 700, { kind: 'ledger', masthead: 'Record of journeys', date: 'ALL OF HISTORY', headline: 'Trips in time', lines: ['Into the future (slightly): yes', 'Into the past: 0 confirmed'], hiLine: 1, hiK: tween(u, pa - 0.4, pa + 0.2), circleLine: 0, circleK: tween(u, ne, ne + 0.6), rot: -0.02, at: 0, enter: 'slap', headSize: 66, textSize: 30 });
      k.stamp(ctx, 'NEVER', W / 2, 900, 110, tween(u, ne - 0.1, ne + 0.2), -0.08, RED);
    },
  },
  { // 53.24 "Time travel remains"
    start: 53.1, title: 'Time Travel Remains', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('remains');
      v.board(ctx, 'lapis');
      ctx.save(); ctx.translate(W / 2, 430); clock(ctx, k, 240, 3 + Math.sin(u * 3) * 2); ctx.restore();
      v.headline(ctx, 'time travel *remains*…', W / 2, 900, 68, { at: re - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 55.40 "greatest scientific mysteries."
    start: 55.25, title: 'Still a Mystery', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, gr = S.at('greatest');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.2); galaxy(ctx, 420, S.t, 1, 4); ctx.restore();
      const p = ease.outBack(tween(u, 0.1, 0.6)); ctx.save(); ctx.translate(W / 2, 470); ctx.scale(p * 0.8, p * 0.8); clock(ctx, k, 160, 6 + Math.sin(u * 2) * 3); ctx.restore();
      v.headline(ctx, 'one of the *greatest* mysteries', W / 2, 940, 58, { at: gr - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 58.06 "Every legend has a beginning."
    start: 57.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => clock(c, k, 80, 10.2), c => { c.translate(0, 20); flyingCarpet(c, k, 0.42, S.t, TRAVELER); }, c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); wormhole(c, 85, 1, S.t); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'gong', gain: 0.35 }, { t: 0.2, type: 'tick', gain: 0.35 }, { t: 1.0, type: 'zoom', gain: 0.3 }, { t: 1.6, type: 'marker', gain: 0.3 },
  { t: 2.5, type: 'reverse', gain: 0.35 }, { t: 3.6, type: 'marker', gain: 0.35 },
  { t: 4.8, type: 'whoosh', gain: 0.35 }, { t: 5.6, type: 'sparkle', gain: 0.3 },
  { t: 6.7, type: 'pen', gain: 0.3 }, { t: 7.9, type: 'marker', gain: 0.35 },
  { t: 9.5, type: 'slam', gain: 0.45 }, { t: 9.7, type: 'stamp', gain: 0.5 },
  { t: 10.95, type: 'shutter', gain: 0.35 }, { t: 13.2, type: 'marker', gain: 0.4 },
  { t: 14.85, type: 'tick', gain: 0.35 }, { t: 15.35, type: 'tick', gain: 0.35, pitch: 1.3 }, { t: 16.5, type: 'marker', gain: 0.35 },
  { t: 18.25, type: 'whoosh', gain: 0.4 }, { t: 18.6, type: 'zoom', gain: 0.3 },
  { t: 20.5, type: 'tick', gain: 0.3 }, { t: 21.2, type: 'tick', gain: 0.3, pitch: 0.8 }, { t: 21.6, type: 'ding', gain: 0.3 },
  { t: 22.9, type: 'pop', gain: 0.3 }, { t: 23.9, type: 'marker', gain: 0.4 },
  { t: 25.0, type: 'zoom', gain: 0.3 }, { t: 26.6, type: 'hit', gain: 0.4 },
  { t: 27.45, type: 'whoosh', gain: 0.35 }, { t: 29.4, type: 'counter', gain: 0.4 },
  { t: 30.5, type: 'stamp', gain: 0.4 }, { t: 30.95, type: 'stamp', gain: 0.4, pitch: 1.1 }, { t: 31.9, type: 'chime', gain: 0.3 },
  { t: 32.95, type: 'reverse', gain: 0.35 }, { t: 34.2, type: 'gong', gain: 0.3 },
  { t: 35.05, type: 'zoom', gain: 0.3 }, { t: 37.6, type: 'riser', gain: 0.25 },
  { t: 39.0, type: 'whoosh', gain: 0.3 }, { t: 40.5, type: 'sparkle', gain: 0.35 },
  { t: 43.1, type: 'shutter', gain: 0.35 }, { t: 44.0, type: 'marker', gain: 0.35 },
  { t: 45.5, type: 'zoom', gain: 0.3 }, { t: 46.4, type: 'marker', gain: 0.45 },
  { t: 47.9, type: 'reverse', gain: 0.3 }, { t: 48.8, type: 'tick', gain: 0.35 },
  { t: 49.6, type: 'slam', gain: 0.4 }, { t: 50.2, type: 'stamp', gain: 0.55 },
  { t: 53.15, type: 'zoom', gain: 0.3 }, { t: 55.4, type: 'hit', gain: 0.4 },
  { t: 58.1, type: 'strum', gain: 0.45 }, { t: 59.0, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 86, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 4.75, mood: 'intro' }, { from: 4.75, to: 14.8, mood: 'groove' }, { from: 14.8, to: 32.9, mood: 'drive' },
    { from: 32.9, to: 47.85, mood: 'tense' }, { from: 47.85, to: 53.1, mood: 'sad' }, { from: 53.1, to: 57.9, mood: 'triumph' },
    { from: 57.9, to: 62.4, mood: 'end' },
  ],
};
