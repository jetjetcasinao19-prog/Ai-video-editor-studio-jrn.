// "Wormholes: Shortcuts Through Space and Time?" — OTTOMAN VOX: general
// relativity bends space and time; the Einstein–Rosen bridge; a tunnel
// instead of billions of light-years; two mouths ageing differently could link
// different moments (Morris, Thorne & Yurtsever, 1988); none found, and holding
// one open needs exotic matter. Follows the Time Travel and Block Universe shorts.
// Ottoman illumination on a Vox research board: an illuminated page folded so
// two points touch, a gold grid bent by a star, two sheets of space joined by
// a tunnel, a flying carpet passing through, mouths with clocks, a jar of
// "exotic matter".
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - General relativity: Einstein, 1915 — mass and energy curve spacetime.
// - Einstein–Rosen bridge, 1935 (Physical Review 48); the name "wormhole":
//   John Wheeler, 1957.
// - Morris & Thorne (1988) traversable wormholes need "exotic matter" with
//   negative energy; Morris, Thorne & Yurtsever (1988), "Wormholes, Time
//   Machines, and the Weak Energy Condition": moving one mouth makes the two
//   ends age differently, linking different times.
// - No wormhole has ever been observed.
// Sources: Einstein (1915); Einstein & Rosen (1935); Wheeler (1957), Annals of Physics;
// Morris, Thorne & Yurtsever (1988), Phys. Rev. Lett. 61; NASA.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Wormholes: Shortcuts Through Space and Time?',
  slug: 'wormholes-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 64.8,
  voice: 'voice.mp3',
  seed: 1935,
  captionChars: 18,
  hook: { text: 'A *SHORTCUT* through space?', label: 'WORMHOLES', until: 4.8, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 62.4 },
  freezes: [{ t: 45.4, dur: 0.7, label: 'NONE FOUND.', y: 0.24 }],
};

// ---------- the cast ----------
const EINSTEIN = { robe: '#4a4f5a', inner: '#f4f1e8', sash: '#2a2e36', hat: 'cap', hatColor: '#e9e6df', beard: 'none', mustache: true };
const TRAVELER = { robe: '#2a9c93', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#2a1d14' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', CREAM = '#fbf7ec', INK = '#1d1a17';

// ---------- props (shared with earlier shorts) ----------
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
function starfield(ctx, S, n = 60) { for (let i = 0; i < n; i++) { const x = (i * 197) % 920 + 10, y = (i * 131) % 1040 + 10; S.k.star(ctx, x, y, 4 + (i % 4) * 2, 0.5 + 0.4 * Math.sin(S.t * 3 + i)); } }

// ---------- props drawn for this story ----------
// An illuminated page with two far-apart points A and B, folded so they touch.
// Centre (0,0), w × h; f 0..1 folds the bottom half up; pierce 0..1 draws a
// pencil through both points.
function foldedPage(c, k, w, h, f, pierce = 0) {
  const P = k.P;
  const half = (flip) => { k.rect(c, -w / 2, 0, w, h / 2, flip ? '#e9dcbc' : '#f4eee0', P.ink, 3); c.strokeStyle = P.gold; c.lineWidth = 3; c.strokeRect(-w / 2 + 16, 14, w - 32, h / 2 - 30); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-w * 0.35, 60 + i * 40); c.lineTo(w * 0.35, 60 + i * 40); k.stroke(c, 'rgba(60,40,20,0.2)', 2); } };
  c.save(); c.scale(1, -1); half(false); c.restore();
  k.circle(c, 0, -h * 0.36, 16, LAPIS, P.ink, 3); c.font = '400 44px ArchivoBlack'; c.fillStyle = LAPIS; c.textAlign = 'center'; c.fillText('A', 50, -h * 0.36 + 14);
  const sy = Math.cos(f * Math.PI);
  c.save(); c.scale(1, sy); half(sy < 0);
  c.restore();
  // B rides on the bottom half; once folded it lands right on top of A
  k.circle(c, 0, h * 0.36 * sy, 16, RED, P.ink, 3); c.font = '400 44px ArchivoBlack'; c.fillStyle = RED; c.textAlign = 'center'; c.fillText('B', -50, h * 0.36 * sy + 14);
  if (sy < 0) { c.save(); c.globalAlpha = clamp(-sy); k.circle(c, 0, -h * 0.36, 26, null, LAPIS, 4); c.font = '400 44px ArchivoBlack'; c.fillStyle = LAPIS; c.fillText('A', 50, -h * 0.36 + 14); c.font = '700 30px PlexMono'; c.fillStyle = INK; c.fillText('A and B touch', 0, -h * 0.36 + 80); c.restore(); }
  if (f < 0.5) { c.save(); c.setLineDash([16, 12]); c.strokeStyle = RED; c.lineWidth = 6; c.globalAlpha = 1 - f * 2; c.beginPath(); c.moveTo(0, -h * 0.36); c.bezierCurveTo(w * 0.45, -h * 0.1, -w * 0.45, h * 0.1, 0, h * 0.36 * sy); c.stroke(); c.restore(); }
  if (pierce > 0) { c.save(); c.translate(0, -h * 0.36); c.rotate(0.5); const L = 260; c.translate(0, -L * (1 - ease.outCubic(pierce))); k.rect(c, -10, -L, 20, L, P.ochre, P.ink, 2); c.beginPath(); c.moveTo(-10, 0); c.lineTo(0, 30); c.lineTo(10, 0); c.closePath(); k.fillStroke(c, '#e5bf95', P.ink, 2); c.restore(); }
}
// A gold grid of space bent down by a star (gravity). Centre (0,0), size s.
function gravityWell(c, k, s, depth, t = 0) {
  const n = 14, P = (x, z) => { const r = Math.hypot(x, z), d = depth * 220 / (1 + r * r * 6); return [x * s + z * s * 0.35, z * s * 0.45 + d]; };
  c.save(); c.strokeStyle = 'rgba(236,213,122,0.85)'; c.lineWidth = 2;
  for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1; c.beginPath(); for (let j = 0; j <= 40; j++) { const b = j / 40 * 2 - 1, [x, y] = P(a, b); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.beginPath(); for (let j = 0; j <= 40; j++) { const b = j / 40 * 2 - 1, [x, y] = P(b, a); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.restore();
  const [sx, sy] = P(0, 0); k.sun(c, sx, sy - 40, 60 * clamp(depth * 1.2), t, false);
}
// Two separate sheets of space (top and bottom) — optionally joined by a tunnel.
function twoSheets(c, r, join = 0, t = 0) {
  c.save(); c.strokeStyle = GOLD; c.lineWidth = 2.2;
  for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) { const f = i / 8, rr = lerp(r, r * 0.25, f * join), y = sg * (r * 0.9 - f * join * r * 0.6); c.globalAlpha = 0.85; c.beginPath(); c.ellipse(0, y, rr, rr * 0.22, 0, 0, TAU); c.stroke(); }
  c.restore();
  if (join > 0.6) { c.save(); c.globalAlpha = (join - 0.6) / 0.4; wormhole(c, r, 1, t); c.restore(); }
}

export const scenes = [
  { // 0.28 "What if the fastest way to travel across the universe"
    start: 0, title: 'Wormholes',
    draw(ctx, u, S) {
      const { k, W, v } = S, fa = S.at('fastest');
      v.board(ctx, 'space');
      starfield(ctx, S, 50);
      const p = ease.outBack(tween(u, -0.1, 0.35));
      ctx.save(); ctx.translate(W / 2, 380); ctx.scale(p, p); wormhole(ctx, 320, 1, S.t); ctx.restore();
      const y = lerp(120, 640, ease.inOut(tween(u, 0.3, 2.4)));
      v.cutout(ctx, W / 2, y, { w: 260, h: 160, ox: 130, oy: 100, at: 0, enter: 'none', border: 7 }, c => flyingCarpet(c, k, 0.55, S.t * 3, TRAVELER));
      v.label(ctx, 'SHORTCUT?', 790, 90, 640, 260, tween(u, fa, fa + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.90 "wasn't through space..."
    start: 2.45, title: 'The Long Way', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, sp = S.at('space');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 400); ctx.rotate(-0.2); galaxy(ctx, 260, S.t, 1, 3); ctx.restore();
      const pts = []; for (let i = 0; i <= 60; i++) { const f = i / 60; pts.push([lerp(80, 860, f), 260 + Math.sin(f * 9) * 120 + f * 120]); }
      v.marker(ctx, pts, tween(u, 0.1, 2.3, ease.linear), RED, 8);
      S.k.circle(ctx, 80, 260, 14, LAPIS, CREAM, 3); S.k.circle(ctx, 860, 380, 14, RED, CREAM, 3);
      v.headline(ctx, 'the *long* way', W / 2, 640, 70, { at: sp - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 4.30 "but through a shortcut hidden inside it?"
    start: 4.85, title: 'Fold the Page', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, sh = S.at('shortcut');
      v.board(ctx, 'kraft');
      ctx.save(); ctx.translate(W / 2, 560); foldedPage(ctx, k, 640, 600, ease.inOut(tween(u, sh - 0.2, sh + 0.9)), tween(u, sh + 1.0, sh + 1.4)); ctx.restore();
      v.headline(ctx, 'a *shortcut*', W / 2, 140, 76, { at: sh - 0.4 });
    },
  },
  { // 7.46 "Scientists call this possibility a wormhole."
    start: 7.3, title: 'A Wormhole', trans: 'zoom', source: 'Name: John Wheeler, 1957',
    draw(ctx, u, S) {
      const { W, v } = S, wo = S.at('wormhole');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 430); wormhole(ctx, 330, tween(u, 0, wo + 0.4, ease.linear), S.t); ctx.restore();
      v.headline(ctx, '*WORMHOLE*', W / 2, 920, 110, { at: wo - 0.2, font: v.FONT.block, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 10.40 "According to Einstein's General Theory of Relativity,"
    start: 10.3, title: 'General Relativity', trans: 'push', source: 'Einstein, 1915',
    draw(ctx, u, S) {
      const { k, W, v } = S, ge = S.at('general');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 420, 540, 660, { rot: -0.03, at: 0, enter: 'drop', caption: 'Albert Einstein', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 230, { ...EINSTEIN, s: 2.9, mood: 'happy', look: 0.2 }); });
      v.pin(ctx, W / 2, 100, RED, 16);
      k.stamp(ctx, '1915', 760, 820, 90, tween(u, ge - 0.1, ge + 0.2), -0.1, RED);
      v.headline(ctx, 'general *relativity*', W / 2, 960, 66, { at: ge + 0.2 });
    },
  },
  { // 13.82 "space and time can bend under gravity."
    start: 13.7, title: 'Space Bends', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, be = S.at('bend');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 400); gravityWell(ctx, k, 360, ease.outCubic(tween(u, be - 0.6, be + 0.6)), S.t); ctx.restore();
      v.headline(ctx, 'space can *bend*', W / 2, 900, 74, { at: be - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 17.20 "Some mathematical solutions suggest"
    start: 16.8, title: 'The Math', trans: 'push', source: 'Einstein & Rosen, Physical Review, 1935',
    draw(ctx, u, S) {
      const { W, v } = S, ma = S.at('mathematical');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 460, 700, 700, { kind: 'news', masthead: 'Physical Review', date: 'VOLUME 48 · 1935', headline: 'The Particle Problem\nin the General\nTheory of Relativity', lines: ['A. Einstein and N. Rosen', 'the "Einstein–Rosen bridge"'], hiLine: 1, hiK: tween(u, ma + 0.3, ma + 0.9), rot: -0.02, at: 0, enter: 'slap', headSize: 50, textSize: 28 });
    },
  },
  { // 19.60 "that two distant regions of spacetime"
    start: 19.45, title: 'Two Regions', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, di = S.at('distant');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 470); twoSheets(ctx, 330, 0, S.t); ctx.restore();
      S.k.circle(ctx, W / 2 + 200, 470 - 300, 14, LAPIS, CREAM, 3); S.k.circle(ctx, W / 2 + 200, 470 + 300, 14, RED, CREAM, 3);
      v.label(ctx, 'REGION A', 170, 110, W / 2 + 200, 170, tween(u, di - 0.3, di + 0.2), { color: LAPIS, mono: true, size: 24 });
      v.label(ctx, 'REGION B', 170, 900, W / 2 + 200, 770, tween(u, di, di + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 22.10 "could be connected through a tunnel-like structure."
    start: 21.95, title: 'A Tunnel', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, tu = S.at('tunnel-like');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 470); twoSheets(ctx, 330, ease.inOut(tween(u, 0.1, tu + 0.6)), S.t); ctx.restore();
      v.headline(ctx, 'a *tunnel*', W / 2, 930, 84, { at: tu - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 24.74 "Imagine traveling through that tunnel"
    start: 24.6, title: 'Through the Tunnel', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, tu = S.at('tunnel');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 470); wormhole(ctx, 360, 1, S.t); ctx.restore();
      const y = lerp(130, 810, ease.inOut(tween(u, 0.2, tu + 0.9)));
      v.cutout(ctx, W / 2, y, { w: 300, h: 180, ox: 150, oy: 110, at: 0, enter: 'none', border: 7 }, c => flyingCarpet(c, k, 0.62, S.t * 3, TRAVELER));
    },
  },
  { // 27.44 "instead of crossing billions of light-years."
    start: 27.3, title: 'Not Billions of Light-Years', trans: 'cut', source: 'NASA',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('billions');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 400, 0, 1000000000, tween(u, 0.05, bi + 0.5), { size: 92, label: 'light-years… and more', hi: false });
      v.cross(ctx, W / 2, 400, 380, tween(u, bi + 0.6, bi + 1.0), RED, 14);
      v.headline(ctx, 'skip the *distance*', W / 2, 760, 70, { at: bi + 0.7 });
    },
  },
  { // 29.50 "But here's where things become even more mysterious."
    start: 29.4, title: 'Even Stranger', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, my = S.at('mysterious');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 460, 380);
      ctx.save(); ctx.translate(W / 2, 460); wormhole(ctx, 300, 1, S.t); ctx.restore();
      v.headline(ctx, 'even more *mysterious*', W / 2, 920, 64, { at: my - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 33.14 "If the two ends of a wormhole experienced time differently,"
    start: 33.0, title: 'Two Ends, Two Times', trans: 'push', source: 'Morris, Thorne & Yurtsever, 1988',
    draw(ctx, u, S) {
      const { k, W, v } = S, di = S.at('differently');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); wormhole(ctx, 330, 1, S.t); ctx.restore();
      ctx.save(); ctx.translate(W / 2 + 280, 150); clock(ctx, k, 80, 2 + u * 0.4); ctx.restore();
      ctx.save(); ctx.translate(W / 2 + 280, 790); clock(ctx, k, 80, 2 + u * 2.6); ctx.restore();
      v.headline(ctx, 'END A', W / 2 + 280, 260, 34, { at: 0.3, font: v.FONT.block, color: '#8fb0ff' });
      v.headline(ctx, 'END B', W / 2 + 280, 900, 34, { at: 0.4, font: v.FONT.block, color: '#ff8a6e' });
      v.headline(ctx, 'time runs *differently*', W / 2 - 120, 470, 44, { at: di - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over', maxW: 380 });
    },
  },
  { // 36.98 "some theoretical models suggest"
    start: 36.75, title: 'A Time Machine Paper', trans: 'cut', source: 'Phys. Rev. Lett. 61, 1988',
    draw(ctx, u, S) {
      const { W, v } = S, th = S.at('theoretical');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 460, 700, 700, { kind: 'news', masthead: 'Physical Review Letters', date: 'VOLUME 61 · 1988', headline: 'Wormholes, Time\nMachines, and the\nWeak Energy Condition', lines: ['M. Morris, K. Thorne, U. Yurtsever'], hiLine: 0, hiK: tween(u, th, th + 0.6), rot: 0.02, at: 0, enter: 'slap', headSize: 48, textSize: 28 });
    },
  },
  { // 39.64 "it might create a pathway between different moments in time."
    start: 39.4, title: 'Between Moments', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, mo = S.at('moments');
      v.board(ctx, 'cream');
      const X = v.timeline(ctx, 100, 560, 740, 2020, 2050, tween(u, 0, 0.5), [{ y: 2026, text: 'exit', k: tween(u, mo - 0.4, mo), color: LAPIS }, { y: 2036, text: 'enter', k: tween(u, 0.3, 0.7), color: RED }], { step: 2 });
      v.arrow(ctx, X(2036), 470, X(2026), 470, tween(u, mo - 0.2, mo + 0.4), RED, 10, 0.6);
      v.headline(ctx, 'different *moments*', W / 2, 220, 74, { at: mo - 0.6 });
      void k;
    },
  },
  { // 42.14 "However, there's a problem."
    start: 42.0, title: 'A Problem', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, pr = S.at('problem');
      v.board(ctx, 'slate');
      ctx.save(); ctx.translate(W / 2, 430); wormhole(ctx, 280, 1, S.t); ctx.restore();
      k.stamp(ctx, 'PROBLEM', W / 2, 430, 120, tween(u, pr - 0.1, pr + 0.2), -0.1, RED);
    },
  },
  { // 44.10 "We have never discovered a real wormhole,"
    start: 43.9, title: 'None Found', trans: 'push', source: 'NASA',
    draw(ctx, u, S) {
      const { W, v } = S, ne = S.at('never'), re = S.at('real');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 470, 700, 640, { kind: 'ledger', masthead: 'Sky survey log', date: 'ALL OBSERVATIONS', headline: 'Wormholes', lines: ['Predicted by the math: yes', 'Observed: 0'], hiLine: 1, hiK: tween(u, re, re + 0.5), circleLine: 1, circleK: tween(u, ne, ne + 0.6), rot: -0.02, at: 0, enter: 'slap', headSize: 70, textSize: 32 });
    },
  },
  { // 46.70 "and keeping one open"
    start: 46.55, title: 'It Collapses', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, op = S.at('open');
      v.board(ctx, 'space');
      const pinch = ease.inCubic(tween(u, op + 0.1, op + 1.6));
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(lerp(1, 0.25, pinch), 1); wormhole(ctx, 330, 1, S.t); ctx.restore();
      v.headline(ctx, 'it would *collapse*', W / 2, 920, 70, { at: op + 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 48.76 "might require exotic conditions that we don't know how to create."
    start: 49.1, title: 'Exotic Matter', trans: 'zoom', source: 'Morris & Thorne, 1988',
    draw(ctx, u, S) {
      const { k, W, v } = S, cr = S.at('create');
      v.board(ctx, 'cork');
      S.fx.rays(ctx, W / 2, 470, u, { color: 'rgba(127,224,208,0.35)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 470, { w: 360, h: 460, at: 0, enter: 'drop', border: 11 }, c => { k.jar(c, 0, 120, 1.6, 'EXOTIC', 0); c.globalAlpha = 0.7 + 0.3 * Math.sin(S.t * 6); k.circle(c, 0, -10, 50, '#7fe0d0', null); });
      v.label(ctx, 'NEGATIVE ENERGY?', 760, 140, 560, 330, tween(u, 0.3, 0.7), { color: RED, mono: true, size: 24 });
      v.headline(ctx, 'we don’t know how to *make it*', W / 2, 920, 56, { at: cr - 0.8 });
    },
  },
  { // 52.28 "So, could wormholes become humanity's first time machines?"
    start: 52.15, title: 'A Time Machine?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ma = S.at('machines');
      v.board(ctx, 'lapis');
      ctx.save(); ctx.translate(W / 2, 450); wormhole(ctx, 320, 1, S.t); ctx.restore();
      ctx.save(); ctx.translate(W / 2, 450); clock(ctx, k, 110, 40 - u * 6); ctx.restore();
      v.headline(ctx, 'TIME *MACHINES*?', W / 2, 910, 84, { at: ma - 0.8, font: v.FONT.block, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 56.14 "For now, they're mathematical possibilities waiting for evidence."
    start: 56.0, title: 'Waiting for Evidence', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ev = S.at('evidence');
      v.board(ctx, 'slate');
      ctx.save(); ctx.font = v.FONT.hand(56); ctx.fillStyle = 'rgba(251,247,236,0.85)'; ctx.textAlign = 'center'; ctx.fillText('ds² = -c²dt² + dx² + ...', W / 2, 260); ctx.restore();
      v.cutout(ctx, W / 2, 620, { w: 560, h: 360, at: 0.2, enter: 'drop', border: 10, rot: 0.02 }, c => { k.rect(c, -260, -160, 520, 320, '#e6c98f', k.P.ink, 3); c.font = '400 40px ArchivoBlack'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('EVIDENCE', 0, -90); c.setLineDash([12, 10]); k.rect(c, -180, -50, 360, 160, null, 'rgba(60,40,20,0.6)', 4); });
      k.stamp(ctx, 'WAITING', W / 2, 660, 90, tween(u, ev - 0.1, ev + 0.2), -0.08, RED);
    },
  },
  { // 60.48 "Every legend has a beginning."
    start: 60.3, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); wormhole(c, 85, 1, S.t); }, c => { c.translate(0, 20); flyingCarpet(c, k, 0.42, S.t, TRAVELER); }, c => clock(c, k, 80, 10.1)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'gong', gain: 0.35 }, { t: 0.4, type: 'whoosh', gain: 0.35 }, { t: 1.6, type: 'marker', gain: 0.3 },
  { t: 2.5, type: 'marker', gain: 0.35 }, { t: 3.5, type: 'marker', gain: 0.35, pitch: 1.1 },
  { t: 4.9, type: 'paper', gain: 0.45 }, { t: 5.6, type: 'fold', gain: 0.4 }, { t: 6.6, type: 'pop', gain: 0.4 },
  { t: 7.35, type: 'zoom', gain: 0.3 }, { t: 9.3, type: 'hit', gain: 0.45 },
  { t: 10.35, type: 'shutter', gain: 0.35 }, { t: 11.7, type: 'stamp', gain: 0.5 },
  { t: 13.75, type: 'zoom', gain: 0.3 }, { t: 15.0, type: 'rumble', gain: 0.35 },
  { t: 16.85, type: 'slam', gain: 0.4 }, { t: 17.8, type: 'marker', gain: 0.35 },
  { t: 19.5, type: 'swish', gain: 0.3 }, { t: 19.8, type: 'pin', gain: 0.35 }, { t: 20.2, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 22.0, type: 'riser', gain: 0.25 }, { t: 23.2, type: 'sparkle', gain: 0.35 },
  { t: 24.65, type: 'whoosh', gain: 0.4 }, { t: 26.0, type: 'zoom', gain: 0.3 },
  { t: 27.35, type: 'counter', gain: 0.4 }, { t: 28.4, type: 'marker', gain: 0.45 },
  { t: 29.45, type: 'reverse', gain: 0.3 }, { t: 31.4, type: 'gong', gain: 0.3 },
  { t: 33.05, type: 'tick', gain: 0.35 }, { t: 33.6, type: 'tick', gain: 0.35, pitch: 1.4 },
  { t: 36.8, type: 'slam', gain: 0.4 }, { t: 37.3, type: 'marker', gain: 0.35 },
  { t: 39.45, type: 'swish', gain: 0.3 }, { t: 40.4, type: 'reverse', gain: 0.3 },
  { t: 42.05, type: 'hit', gain: 0.35 }, { t: 42.85, type: 'stamp', gain: 0.55 },
  { t: 43.95, type: 'slam', gain: 0.4 }, { t: 44.4, type: 'marker', gain: 0.4 }, { t: 45.3, type: 'buzzer', gain: 0.25 },
  { t: 46.6, type: 'rumble', gain: 0.4 }, { t: 48.0, type: 'boom', gain: 0.45 },
  { t: 49.15, type: 'zoom', gain: 0.3 }, { t: 49.6, type: 'bubble', gain: 0.3 }, { t: 50.6, type: 'marker', gain: 0.35 },
  { t: 52.2, type: 'reverse', gain: 0.3 }, { t: 54.7, type: 'hit', gain: 0.4 },
  { t: 56.05, type: 'pen', gain: 0.3 }, { t: 56.3, type: 'paper', gain: 0.35 }, { t: 59.2, type: 'stamp', gain: 0.5 },
  { t: 60.5, type: 'strum', gain: 0.45 }, { t: 61.4, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 84, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 7.3, mood: 'intro' }, { from: 7.3, to: 24.6, mood: 'groove' }, { from: 24.6, to: 29.4, mood: 'drive' },
    { from: 29.4, to: 42.0, mood: 'tense' }, { from: 42.0, to: 52.15, mood: 'sad' }, { from: 52.15, to: 60.3, mood: 'groove' },
    { from: 60.3, to: 64.8, mood: 'end' },
  ],
};
