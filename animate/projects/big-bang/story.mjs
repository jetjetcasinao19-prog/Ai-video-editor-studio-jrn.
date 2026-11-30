// "How the Universe Started: the Big Bang" — OTTOMAN VOX: before stars,
// planets and galaxies there was no universe as we know it; about 13.8
// billion years ago it began expanding from a hot, dense state; it cooled
// into particles, atoms, stars and galaxies — and what came before is still
// a mystery. Ottoman astronomers and their brass astrolabe on a Vox research
// board: gilded stars, painted planets, gold spiral galaxies, a cooling chart,
// a cosmic timeline, a 1949 radio clipping.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Age of the universe ≈ 13.8 billion years (Planck 2018: 13.79 ± 0.02).
// - It expanded and cooled from an extremely hot, dense state.
// - Particles in the first second; the first atoms ≈ 380,000 years later
//   (when the cosmic microwave background was released); first stars about
//   100–200 million years; the first galaxies within the first billion years.
// - "Big Bang": Fred Hoyle's phrase on BBC radio (Third Programme), 28 March 1949; the idea of an
//   expanding universe from a "primeval atom" goes back to Georges Lemaître (1927–31).
// - The astronomers shown are Ottoman (Taqi al-Din's Istanbul observatory,
//   1577) — the style's cast, standing in for "scientists"; no claim that
//   they knew of the Big Bang.
// Sources: NASA "Big Bang"; ESA Planck 2018; Britannica "Big-bang model".
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Universe Started: the Big Bang',
  slug: 'big-bang-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 55.1,
  voice: 'voice.mp3',
  seed: 138,
  captionChars: 18,
  hook: { text: 'Before *EVERYTHING*', label: 'THE BIG BANG', until: 5.2, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 52.7 },
  freezes: [{ t: 33.0, dur: 0.8, label: 'THE MYSTERY.', y: 0.24 }],
};

// ---------- the cast ----------
const ASTRONOMER = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#cfc6b4' };
const ASSISTANT = { robe: '#8e2414', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#2a1d14' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f';

// ---------- props drawn for this story ----------
// A bright point: the hot, dense beginning. r = size of the glow.
function point(ctx, x, y, r, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, '#fff3c4'); g.addColorStop(0.45, 'rgba(255,190,80,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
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
// A painted planet with a pattern and optional ring. Centre (0,0).
function planet(c, k, r, col, pat, ring = false) {
  const P = k.P;
  if (ring) { c.save(); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, r * 1.9, Math.PI, TAU); c.lineWidth = r * 0.28; c.strokeStyle = P.goldLight; c.stroke(); c.restore(); }
  k.circle(c, 0, 0, r, col, P.ink, 2.5);
  c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip(); c.fillStyle = k.pattern(c, pat, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.3)', Math.max(14, r * 0.5)); c.fillRect(-r, -r, 2 * r, 2 * r);
  const sh = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(1, 'rgba(0,0,20,0.45)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
  if (ring) { c.save(); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, r * 1.9, 0, Math.PI); c.lineWidth = r * 0.28; c.strokeStyle = P.goldLight; c.stroke(); c.restore(); }
}
// A brass astrolabe: rim with degree marks, a turning star map (rete), the
// sighting rule. Centre (0,0), radius r.
function astrolabe(c, k, r, t = 0) {
  const P = k.P;
  c.beginPath(); c.arc(0, -r - 22, 22, 0, TAU); k.stroke(c, P.goldDeep, 8);
  k.circle(c, 0, 0, r, P.gold, P.goldDeep, 4); k.circle(c, 0, 0, r * 0.86, '#d9b65a', P.goldDeep, 2);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 6 ? 0.05 : 0.1; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); c.lineTo(Math.cos(a) * r * (0.98 - l), Math.sin(a) * r * (0.98 - l)); k.stroke(c, P.goldDeep, i % 6 ? 1.5 : 3); }
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, r * 0.1 * i - r * 0.1, r * (0.35 + i * 0.07), 0, TAU); k.stroke(c, 'rgba(110,81,12,0.45)', 1.5); }
  c.save(); c.rotate(t * 0.3);
  c.beginPath(); c.arc(r * 0.12, 0, r * 0.52, 0, TAU); k.stroke(c, P.goldDeep, 6);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = r * (0.35 + (i % 3) * 0.12); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + 0.3) * d * 0.5, Math.sin(a + 0.3) * d * 0.5, Math.cos(a) * d, Math.sin(a) * d); k.stroke(c, P.goldDeep, 4); c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a + 0.12) * (d + 18), Math.sin(a + 0.12) * (d + 18)); k.stroke(c, P.verm, 4); }
  c.restore();
  c.save(); c.rotate(-0.5 + Math.sin(t * 0.7) * 0.2); k.rect(c, -r * 0.95, -8, r * 1.9, 16, '#b08a3a', P.goldDeep, 2); c.restore();
  k.circle(c, 0, 0, 12, P.goldLight, P.goldDeep, 2);
}
// A thermometer; level 0..1, colour from hot red to cold blue.
function thermometer(c, k, level, hot = 1) {
  const P = k.P, col = hot > 0.5 ? '#d7342a' : '#2f6fb3';
  c.beginPath(); c.roundRect(-34, -380, 68, 400, 34); k.fillStroke(c, '#f8f4ea', P.ink, 4);
  k.circle(c, 0, 50, 62, col, P.ink, 4);
  c.fillStyle = col; c.fillRect(-18, 20 - 360 * level, 36, 360 * level + 20);
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(34, -340 + i * 40); c.lineTo(i % 2 ? 50 : 62, -340 + i * 40); k.stroke(c, P.ink, 3); }
}
// An atom: a nucleus with orbits. Centre (0,0).
function atom(c, k, r, t = 0) {
  const P = k.P;
  for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * Math.PI / 3); c.beginPath(); c.ellipse(0, 0, r, r * 0.36, 0, 0, TAU); k.stroke(c, LAPIS, 4); const a = t * 3 + i * 2; k.circle(c, Math.cos(a) * r, Math.sin(a) * r * 0.36, r * 0.09, '#2f6fb3', P.ink, 2); c.restore(); }
  for (let i = 0; i < 5; i++) k.circle(c, Math.cos(i * 2.4) * r * 0.1, Math.sin(i * 2.4) * r * 0.1, r * 0.11, i % 2 ? RED : GOLD_D, P.ink, 2);
}
// Background stars that can fade out (k01 = how many are left).
function starfield(ctx, S, k01 = 1, n = 60) {
  for (let i = 0; i < n; i++) { const left = clamp(k01 * n - i); if (left <= 0) continue; const x = (i * 197) % 920 + 10, y = (i * 131) % 1040 + 10, tw = 0.6 + 0.4 * Math.sin(S.t * 3 + i); S.k.star(ctx, x, y, 5 + (i % 4) * 2.5, left * tw); }
}

export const scenes = [
  { // 0.14 "Before the stars,"
    start: 0, title: 'The Big Bang',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('stars');
      v.board(ctx, 'space');
      starfield(ctx, S, 1 - tween(u, 0.9, 1.5));
      const p = ease.outBack(tween(u, -0.1, 0.35)), out = tween(u, 1.0, 1.5);
      ctx.save(); ctx.translate(W / 2, 400); ctx.scale(p * (1 - out * 0.9), p * (1 - out * 0.9)); ctx.globalAlpha = 1 - out; k.sun(ctx, 0, 0, 170, S.t, true); ctx.restore();
      v.label(ctx, 'STARS', 760, 110, 600, 260, tween(u, st - 0.2, st + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 1.58 "before the planets,"
    start: 1.5, title: 'Before the Planets', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, pl = S.at('planets');
      v.board(ctx, 'space');
      const out = tween(u, 1.1, 1.5);
      [[W / 2 - 220, 330, 110, '#c4371f', 'tiles', false], [W / 2 + 170, 470, 150, '#c9a227', 'stripes', true], [W / 2 - 120, 680, 80, '#3f68bd', 'scales', false]].forEach(([x, y, r, col, pat, ring], i) => {
        const p = ease.outBack(tween(u, 0.02 + i * 0.1, 0.35 + i * 0.1)) * (1 - out);
        if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); planet(ctx, k, r, col, pat, ring); ctx.restore();
      });
      v.label(ctx, 'PLANETS', 740, 120, 640, 330, tween(u, pl - 0.2, pl + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 3.10 "before even the galaxies,"
    start: 3.0, title: 'Before the Galaxies', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ga = S.at('galaxies');
      v.board(ctx, 'space');
      starfield(ctx, S, 0.5, 40);
      const p = ease.outBack(tween(u, 0, 0.5)), shrink = tween(u, ga + 0.9, ga + 1.4);
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(p * (1 - shrink), p * (1 - shrink)); ctx.rotate(-0.3); galaxy(ctx, 400, S.t * 2, 1); ctx.restore();
      v.label(ctx, 'GALAXIES', 760, 120, 600, 300, tween(u, ga - 0.2, ga + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 5.56 "there was no universe as we know it."
    start: 5.4, title: 'Nothing We Know', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, no = S.at('no'), un = S.at('universe');
      v.board(ctx, 'space');
      ctx.fillStyle = `rgba(0,0,0,${0.55 * tween(u, 0, 0.8)})`; ctx.fillRect(0, 0, W, 1060);
      point(ctx, W / 2, 470, 40 + 10 * Math.sin(S.t * 5), tween(u, 1.4, 2.2));
      v.headline(ctx, 'no *universe*', W / 2, 260, 96, { at: no - 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      v.headline(ctx, 'as we know it', W / 2, 760, 54, { at: un + 0.5, font: v.FONT.hand, color: GOLD });
    },
  },
  { // 9.04 "Scientists believe that"
    start: 8.9, title: 'Scientists', trans: 'push', source: 'Istanbul observatory of Taqi al-Din, 1577 (redrawn)',
    draw(ctx, u, S) {
      const { k, W, v } = S, sc = S.at('Scientists');
      v.board(ctx, 'lapis');
      v.cutout(ctx, 640, 430, { w: 400, h: 440, at: 0.05, enter: 'drop', border: 11 }, c => astrolabe(c, k, 170, S.t));
      v.cutout(ctx, 250, 1010, { w: 320, h: 740, ox: 160, oy: 720, at: sc - 0.2, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...ASTRONOMER, s: 2.1, armF: [-1.1, 0.3], look: 1 }));
      v.label(ctx, 'ASTRONOMERS', 660, 820, 330, 640, tween(u, sc + 0.3, sc + 0.7), { color: RED, mono: true, size: 26 });
    },
  },
  { // 10.38 "around 13.8 billion years ago,"
    start: 10.25, title: '13.8 Billion Years', trans: 'cut', source: 'ESA Planck, 2018',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('billion');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 400, 0, 13.8, tween(u, 0.1, bi + 0.4), { size: 210, decimals: 1, label: 'billion years ago' });
      v.timeline(ctx, 100, 800, 740, 0, 14, tween(u, 0.4, 1.4), [{ y: 13.8, text: 'Big Bang', k: tween(u, bi + 0.3, bi + 0.7), color: RED }], { step: 1, fmt: y => y + ' B' });
    },
  },
  { // 13.38 "the universe began expanding"
    start: 13.25, title: 'Expanding', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, ex = S.at('expanding');
      S.fx.flash(ctx, u, ex - 0.15, { color: '#fff6d0' });
      v.board(ctx, 'space');
      const g = 0.06 + 1.6 * ease.outCubic(tween(u, ex - 0.2, ex + 1.6));
      S.fx.rays(ctx, W / 2, 500, u, { color: 'rgba(255,200,90,0.35)', alpha: 0.5 * (1 - tween(u, ex + 0.4, ex + 1.6)) });
      for (let i = 0; i < 70; i++) { const a = i * 2.39996, d = Math.sqrt(i / 70) * 360 * g; const x = W / 2 + Math.cos(a) * d, y = 500 + Math.sin(a) * d; if (y < -20 || y > 1080) continue; ctx.save(); ctx.translate(x, y); ctx.scale(0.12, 0.12); galaxy(ctx, 160, S.t + i, 0.35, i); ctx.restore(); }
      point(ctx, W / 2, 500, lerp(60, 300, tween(u, ex - 0.2, ex + 0.5)), 1 - tween(u, ex + 0.4, ex + 1.4));
      S.fx.rings(ctx, u, ex - 0.1, W / 2, 500, { color: GOLD });
    },
  },
  { // 15.26 "from an extremely hot and dense state."
    start: 15.2, title: 'Hot and Dense', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ho = S.at('hot'), de = S.at('dense');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 260, 640, { w: 220, h: 640, ox: 110, oy: 440, at: 0, enter: 'up', border: 10 }, c => thermometer(c, k, ease.outCubic(tween(u, 0.2, ho + 0.3)), 1));
      S.fx.burst(ctx, u, ho, 260, 260, { kind: 'sparks', n: 18 });
      k.stamp(ctx, 'HOT', 640, 330, 130, tween(u, ho - 0.1, ho + 0.2), -0.1, RED);
      ctx.save(); ctx.translate(640, 700); for (let i = 0; i < 90; i++) { const a = i * 2.39996, d = Math.sqrt(i / 90) * 150 * lerp(1.4, 1, tween(u, de - 0.4, de)); k.circle(ctx, Math.cos(a) * d, Math.sin(a) * d, 13, i % 3 ? GOLD_D : RED, '#1d1a17', 1.5); } ctx.restore();
      k.stamp(ctx, 'DENSE', 640, 930, 90, tween(u, de - 0.05, de + 0.25), 0.06, '#1d1a17');
    },
  },
  { // 18.60 "This idea became known as"
    start: 17.95, title: 'A Name', trans: 'push', source: 'BBC radio, March 1949',
    draw(ctx, u, S) {
      const { W, v } = S, id = S.at('idea'), kn = S.at('known');
      v.board(ctx, 'cork');
      v.clipping(ctx, W / 2, 500, 720, 760, { kind: 'news', masthead: 'Radio talk', date: 'BBC · 28 MARCH 1949', headline: 'A "Big Bang"', lines: ['Astronomer Fred Hoyle, speaking', 'on BBC radio, describes a universe', 'that began in one moment as', 'a "big bang" — and', 'the name stuck.'], hiLine: 3, hiK: tween(u, kn - 0.3, kn + 0.3), circleLine: 0, circleK: tween(u, id + 0.2, id + 0.8), rot: -0.02, at: 0, enter: 'slap', headSize: 70, textSize: 26 });
    },
  },
  { // 20.44 "the Big Bang Theory."
    start: 20.25, title: 'The Big Bang Theory', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, bb = S.at('Big');
      S.fx.punch(ctx, u, bb + 0.4, 0.08, 0.4, W / 2, 470);
      v.board(ctx, 'space');
      starfield(ctx, S, 1);
      point(ctx, W / 2, 470, 260 + 20 * Math.sin(S.t * 4), tween(u, 0, 0.4));
      S.fx.burst(ctx, u, bb + 0.4, W / 2, 470, { kind: 'stars', n: 30, speed: 1.3 });
      v.headline(ctx, 'BIG *BANG*', W / 2, 470, 150, { at: bb - 0.1, font: v.FONT.block, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      v.headline(ctx, 'theory', W / 2, 640, 70, { at: bb + 0.6, font: v.FONT.hand, color: GOLD });
    },
  },
  { // 22.54 "As the universe expanded, it cooled."
    start: 22.4, title: 'It Cooled', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('cooled');
      v.board(ctx, 'grid');
      const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40; pts.push([x, 0.95 * Math.exp(-x * 4.2) + 0.04]); }
      v.line(ctx, 140, 220, 520, 560, pts, tween(u, 0.1, co + 0.4, ease.linear), { color: '#2f6fb3', xLabels: [[0, 'START'], [1, 'TODAY']], yLabels: [[0.9, 'HOT'], [0.1, 'COLD']] });
      v.cutout(ctx, 800, 680, { w: 180, h: 600, ox: 90, oy: 440, at: 0, enter: 'right', border: 9 }, c => thermometer(c, k, lerp(0.95, 0.12, ease.inOut(tween(u, 0.3, co + 0.4))), tween(u, co - 0.3, co) > 0.5 ? 0 : 1));
      v.headline(ctx, 'it *cooled*', W / 2, 980, 76, { at: co - 0.2, hi: '#9cc6e8' });
    },
  },
  { // 25.50 "Particles formed, followed by atoms,"
    start: 25.35, title: 'Particles and Atoms', trans: 'slide', source: 'NASA',
    draw(ctx, u, S) {
      const { k, W, v } = S, pa = S.at('Particles'), at = S.at('atoms');
      v.board(ctx, 'grid');
      v.cutout(ctx, 260, 430, { w: 360, h: 420, at: pa - 0.1, enter: 'pop', border: 10, rot: -0.04 }, c => { c.fillStyle = '#0b1330'; c.fillRect(-180, -210, 360, 420); for (let i = 0; i < 70; i++) { const x = ((i * 97) % 320) - 160 + Math.sin(S.t * 6 + i) * 6, y = ((i * 61) % 380) - 190 + Math.cos(S.t * 5 + i) * 6; k.circle(c, x, y, 6, i % 3 ? '#ecd57a' : '#c4371f', null); } });
      v.cutout(ctx, 680, 430, { w: 360, h: 420, at: at - 0.15, enter: 'pop', border: 10, rot: 0.04 }, c => { c.fillStyle = '#f8f4ea'; c.fillRect(-180, -210, 360, 420); atom(c, k, 140, S.t); });
      v.headline(ctx, 'PARTICLES', 260, 720, 44, { at: pa, font: v.FONT.block, color: RED });
      v.headline(ctx, 'ATOMS', 680, 720, 44, { at: at, font: v.FONT.block, color: LAPIS });
      v.headline(ctx, 'first second', 260, 790, 34, { at: pa + 0.3, font: v.FONT.mono, color: '#4a443d' });
      v.headline(ctx, '380,000 years', 680, 790, 34, { at: at + 0.3, font: v.FONT.mono, color: '#4a443d' });
    },
  },
  { // 28.12 "stars, and eventually entire galaxies."
    start: 28.0, title: 'Stars and Galaxies', trans: 'zoom', source: 'NASA',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('stars'), ga = S.at('galaxies');
      v.board(ctx, 'space');
      for (let i = 0; i < 14; i++) { const a = tween(u, st - 0.2 + i * 0.04, st + 0.2 + i * 0.04); k.star(ctx, 90 + (i * 173) % 760, 90 + (i * 97) % 300, 12 + (i % 3) * 6, a); }
      const p = ease.outBack(tween(u, ga - 0.6, ga));
      ctx.save(); ctx.translate(W / 2, 600); ctx.scale(p, p); ctx.rotate(-0.25); galaxy(ctx, 380, S.t * 2, tween(u, ga - 0.6, ga + 0.6), 3); ctx.restore();
      v.label(ctx, 'FIRST STARS · 100–200 MILLION YRS', 470, 470, 470, 330, tween(u, st, st + 0.4), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'entire *galaxies*', W / 2, 980, 72, { at: ga - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 32.28 "But here's the mystery."
    start: 32.15, title: 'The Mystery', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, my = S.at('mystery');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 470, 380);
      v.cutout(ctx, W / 2, 470, { w: 520, h: 560, at: 0, enter: 'drop', border: 12 }, c => astrolabe(c, k, 220, S.t * 2));
      v.headline(ctx, 'the *mystery*', W / 2, 960, 84, { at: my - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 34.02 "What caused the Big Bang?"
    start: 33.9, title: 'What Caused It?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ca = S.at('caused');
      v.board(ctx, 'space');
      starfield(ctx, S, 0.6, 40);
      point(ctx, 620, 560, 170 + 10 * Math.sin(S.t * 4), 1);
      v.arrow(ctx, 160, 260, 520, 500, tween(u, ca - 0.1, ca + 0.4), RED, 10, 0.25);
      v.headline(ctx, 'CAUSE?', 200, 200, 64, { at: ca - 0.2, font: v.FONT.block, color: RED });
      v.headline(ctx, 'what *caused* it', W / 2, 960, 70, { at: ca - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 36.36 "And what, if anything, existed before it?"
    start: 36.25, title: 'Before It?', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, an = S.at('anything'), be = S.at('before');
      v.board(ctx, 'cream');
      const X = v.timeline(ctx, 430, 560, 440, 0, 14, tween(u, 0, 0.6), [{ y: 0, text: 'Big Bang', k: tween(u, 0.2, 0.6), color: RED }], { step: 1, fmt: y => (y ? y + ' B YRS' : '') });
      ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = '#9a9488'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(60, 560); ctx.lineTo(X(0) - 20, 560); ctx.stroke(); ctx.restore();
      v.scribble(ctx, 70, 420, 330, 280, tween(u, an - 0.2, be + 0.6), '#1d1a17', 10);
      v.headline(ctx, 'before?', 230, 760, 74, { at: be - 0.1, font: v.FONT.hand, color: RED });
      v.headline(ctx, 'if *anything*…', W / 2, 220, 74, { at: an - 0.3 });
    },
  },
  { // 40.32 "Scientists are still searching for answers."
    start: 40.15, title: 'Still Searching', trans: 'whip', source: 'Istanbul observatory of Taqi al-Din, 1577 (redrawn)',
    draw(ctx, u, S) {
      const { k, W, v } = S, se = S.at('searching');
      v.board(ctx, 'lapis');
      starfield(ctx, S, 1, 50);
      v.cutout(ctx, 220, 1010, { w: 300, h: 700, ox: 150, oy: 680, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...ASTRONOMER, s: 2.0, armF: [-1.8, -0.3], look: 1 }));
      v.cutout(ctx, 520, 820, { w: 320, h: 340, at: 0.15, enter: 'drop', border: 10 }, c => astrolabe(c, k, 130, S.t));
      v.cutout(ctx, 790, 1010, { w: 260, h: 620, ox: 130, oy: 600, at: 0.3, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...ASSISTANT, s: 1.75, face: -1, armF: [-1.4, 0.2], look: -1, hold: h => { k.rect(h, -6, -60, 12, 60, '#f7eed6', k.P.ink, 1.5); } }));
      v.headline(ctx, 'still *searching*', W / 2, 140, 76, { at: se - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 43.36 "The story of everything we know may have started with an event"
    start: 43.2, title: 'The Story of Everything', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ev = S.at('everything');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 820, h: 560, at: 0.05, enter: 'drop', border: 11, rot: -0.02 }, c => {
        k.openBook(c, 0, 0, 760, 500, { cover: '#20408f' });
        c.save(); c.translate(-190, 0); c.beginPath(); c.rect(-160, -220, 320, 440); c.clip(); c.fillStyle = '#0b1330'; c.fillRect(-160, -220, 320, 440); galaxy(c, 140, S.t * 2, 1, 5); c.restore();
        c.save(); c.translate(190, 0); c.beginPath(); c.rect(-160, -220, 320, 440); c.clip(); c.fillStyle = '#0b1330'; c.fillRect(-160, -220, 320, 440); point(c, 0, 0, 120, 1); c.restore();
      });
      v.headline(ctx, 'the story of *everything*', W / 2, 960, 66, { at: ev - 0.4 });
    },
  },
  { // 46.76 "we still don't fully understand."
    start: 46.65, title: 'Not Fully Understood', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, un = S.at('understand'), fu = S.at('fully');
      v.board(ctx, 'space');
      starfield(ctx, S, 1, 50);
      point(ctx, W / 2, 470, 220 + 12 * Math.sin(S.t * 4), 1);
      v.circle(ctx, W / 2, 470, 240, 240, tween(u, fu - 0.3, fu + 0.4), RED, 10);
      v.headline(ctx, 'not fully understood', W / 2, 860, 64, { at: un - 0.6, font: v.FONT.hand, color: RED });
    },
  },
  { // 50.54 "Every legend has a beginning."
    start: 50.35, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); galaxy(c, 90, S.t, 1, 2); }, c => astrolabe(c, k, 80, S.t), c => planet(c, k, 60, '#c9a227', 'stripes', true)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'gong', gain: 0.35 }, { t: 0.15, type: 'sparkle', gain: 0.3 }, { t: 1.1, type: 'reverse', gain: 0.25 },
  { t: 1.55, type: 'pop', gain: 0.35 }, { t: 1.65, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 1.75, type: 'pop', gain: 0.35, pitch: 1.4 }, { t: 2.7, type: 'swish', gain: 0.3 },
  { t: 3.1, type: 'sparkle', gain: 0.35 }, { t: 4.5, type: 'reverse', gain: 0.3 },
  { t: 5.5, type: 'rumble', gain: 0.25 }, { t: 6.9, type: 'chime', gain: 0.3 },
  { t: 9.0, type: 'swish', gain: 0.3 }, { t: 9.2, type: 'tick', gain: 0.3 },
  { t: 10.3, type: 'counter', gain: 0.45 }, { t: 12.2, type: 'pin', gain: 0.35 },
  { t: 13.3, type: 'riser', gain: 0.3 }, { t: 14.05, type: 'boom', gain: 0.6 }, { t: 14.1, type: 'zoom', gain: 0.35 },
  { t: 15.3, type: 'pop', gain: 0.3 }, { t: 15.85, type: 'sizzle', gain: 0.35 }, { t: 15.9, type: 'stamp', gain: 0.5 }, { t: 16.8, type: 'stamp', gain: 0.45, pitch: 0.9 },
  { t: 18.0, type: 'slam', gain: 0.4 }, { t: 18.3, type: 'static', gain: 0.2 }, { t: 19.0, type: 'marker', gain: 0.35 }, { t: 19.5, type: 'marker', gain: 0.4 },
  { t: 20.3, type: 'reverse', gain: 0.3 }, { t: 20.85, type: 'boom', gain: 0.5 }, { t: 21.0, type: 'hit', gain: 0.4 },
  { t: 22.5, type: 'swish', gain: 0.3 }, { t: 23.0, type: 'marker', gain: 0.35 }, { t: 24.3, type: 'ding', gain: 0.3 },
  { t: 25.45, type: 'pop', gain: 0.35 }, { t: 25.6, type: 'bubble', gain: 0.25 }, { t: 27.15, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 28.1, type: 'sparkle', gain: 0.35 }, { t: 29.9, type: 'riser', gain: 0.25 }, { t: 30.45, type: 'chime', gain: 0.35 },
  { t: 32.2, type: 'reverse', gain: 0.3 }, { t: 32.8, type: 'gong', gain: 0.35 },
  { t: 33.95, type: 'swish', gain: 0.3 }, { t: 34.2, type: 'marker', gain: 0.4 },
  { t: 36.3, type: 'page', gain: 0.35 }, { t: 37.0, type: 'marker', gain: 0.45 }, { t: 38.5, type: 'pin', gain: 0.3 },
  { t: 40.2, type: 'swish', gain: 0.3 }, { t: 40.4, type: 'tick', gain: 0.3 }, { t: 41.4, type: 'chime', gain: 0.3 },
  { t: 43.3, type: 'page', gain: 0.4 }, { t: 44.1, type: 'sparkle', gain: 0.3 },
  { t: 46.7, type: 'zoom', gain: 0.3 }, { t: 47.9, type: 'marker', gain: 0.45 },
  { t: 50.5, type: 'strum', gain: 0.45 }, { t: 51.4, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 76, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 8.9, mood: 'intro' }, { from: 8.9, to: 13.25, mood: 'tense' }, { from: 13.25, to: 22.4, mood: 'drive' },
    { from: 22.4, to: 32.15, mood: 'groove' }, { from: 32.15, to: 43.2, mood: 'tense' }, { from: 43.2, to: 50.35, mood: 'sad' },
    { from: 50.35, to: 55.1, mood: 'end' },
  ],
};
