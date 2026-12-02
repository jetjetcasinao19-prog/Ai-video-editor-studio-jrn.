// "How the Hollywood Sign Started" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). The hills, the developers and
// the stars stay Ottoman miniatures; the evidence is on the Vox desk: an
// 18-month counter, a map of Los Angeles, the Hollywoodland ad, the bulbs,
// the timeline that never ends, the 1949 repair that removed LAND, the
// price per letter, Alice Cooper's O, the 1978 sign.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): the HOLLYWOODLAND sign went up in 1923 to
// advertise a housing development and was meant to stand about 18 months; it
// was lit with about 4,000 bulbs; in 1949 the Hollywood Chamber of Commerce
// repaired it and removed LAND; by the 1970s it was a wreck; in 1978 donors
// paid about $27,700 per letter, Alice Cooper paying for an O, and a new sign
// went up (Hollywood Sign Trust).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Hollywood Sign Started',
  slug: 'hollywood-sign-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.8,
  voice: 'voice.mp3',
  seed: 61,
  captionChars: 18,
  hook: { text: 'It was meant to come *DOWN*', label: 'HOLLYWOOD SIGN' },
  brandKit: '',
  outro: { at: 58.1 },
};

const OLD = 'HOLLYWOODLAND', NEW = 'HOLLYWOOD';
const DEV = { robe: '#7a4a2a', robeP: 'stripes', robePc: '#e9be6e', inner: '#f7eed6', hat: 'turban', hatColor: '#3d8458', mustache: true };
const ALICE = { robe: '#1a1a1a', robeP: 'stripes', robePc: '#c4371f', inner: '#c4371f', sash: '#c9a227', hat: 'longhair', hair: '#111111', eyePaint: true };
const STARS = [
  { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', hat: 'turban', hatColor: '#ecd57a', plume: '#20408f', mustache: true },
  { robe: '#20408f', robeP: 'flowers', robePc: '#f7eed6', hat: 'hotoz', hatColor: '#c4371f', veil: '#f8f2e2', hair: '#c9a227' },
  { robe: '#3d8458', robeP: 'dots', robePc: '#ecd57a', hat: 'turban', hatColor: '#c4371f', beard: 'short' },
  { robe: '#a99ac6', robeP: 'flowers', robePc: '#f7eed6', hat: 'hotoz', hatColor: '#2a9c93', veil: '#f8f2e2', hair: '#3a2a20', skin: '#8a5a3c' },
];
const HOLLY = [-118.33, 34.13], LA = [-118.24, 34.05];

// the hills above Los Angeles with the sign on the big slope (w×h area)
function hillside(c, k, w, h, t, o = {}) {
  const P = k.P, sx = w / 940, sy = h / 1060;
  c.save(); c.scale(sx, sy);
  if (o.night) k.nightSky(c, -60, -60, 1060, 760, t); else k.goldSky(c, -60, -60, 1060, 760, t);
  if (!o.night) for (let i = 0; i < 3; i++) k.cloud(c, ((i * 360 + t * 16) % 1340) - 200, 90 + (i % 2) * 60, 1.0, i + 150);
  k.spongy(c, 470, 720, 1250, 470, o.night ? '#6a5f7a' : P.ochreLight, 7);
  k.spongy(c, 150, 760, 560, 240, o.night ? '#5d6e58' : P.sageLight, 9);
  k.spongy(c, 870, 760, 520, 220, o.night ? '#6a5a6a' : P.rose, 11);
  const R = rng(5); for (let i = 0; i < 30; i++) k.tuft(c, 200 + R() * 680, 420 + R() * 280, 0.9, o.night ? '#3f4d3a' : P.olive);
  k.hillLetters(c, 470, 540, o.size || ((o.text || NEW) === OLD ? 70 : 96), o.text || NEW, o.f || (() => ({})), t);
  c.fillStyle = o.night ? '#3f4d3a' : P.sage; c.fillRect(-60, 740, 1060, 400);
  if (o.palms !== false) for (const [x, ph] of [[70, 380], [880, 340]]) k.palm(c, x, 1040, ph, t, x);
  c.restore();
}

export const scenes = [
  { // 0.00 "The Hollywood sign was supposed to come down after a year and a half." — the hook montage
    start: 0, title: 'The Hollywood Sign',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the sign on its hill
        const { k, W, H, v } = S;
        S.cam(lerp(1.12, 1.05, tween(u, 0, 0.4, ease.outCubic)), W / 2, 400);
        hillside(ctx, k, W, H, S.t, { size: 108 });
        S.fx.flash(ctx, u, 0, { alpha: 0.4 });
      } },
      { at: 'sign', trans: 'flashcut', draw(ctx, u, S) { // archive film: 1923
        const { k, v } = S;
        v.film(ctx, (c, w, h) => hillside(c, k, w, h, S.t, { text: OLD, palms: false }), { tone: 'bw', label: 'LOS ANGELES · 1923' });
      } },
      { at: 'come', trans: 'slam', draw(ctx, u, S) { // …supposed to come down
        const { k, W, H, v } = S;
        hillside(ctx, k, W, H, S.t, { size: 108, f: i => ({ tilt: (i % 2 ? 1 : -1) * 0.5 * tween(u, 0.1 + i * 0.04, 0.6 + i * 0.04), drop: 140 * tween(u, 0.2 + i * 0.05, 0.8 + i * 0.05, ease.inCubic) }) });
        v.arrow(ctx, 820, 330, 820, 640, tween(u, 0.1, 0.5), v.VP.red, 12, 0);
      } },
      { at: 'year', trans: 'whipup', draw(ctx, u, S) { // the plan: 18 months
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 700, 0, 18, tween(u, 0, 0.8), { size: 260, label: 'months, the plan' });
      } },
    ],
  },
  { // 5.44 "1923, Los Angeles."
    start: 5.3, title: 'Los Angeles · 1923',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1923');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 560, 1900, 1923, tween(u, yr - 0.2, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'Los', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, an = S.at('Angeles');
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-118.3, 34.0], span: 2.2, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: LA, name: 'Los Angeles', k: tween(u, an - 0.2, an + 0.3), dy: 60 }, { at: HOLLY, name: 'Hollywood hills', k: tween(u, 0.6, 0.9), dy: -60 }] });
      } },
    ],
  },
  { // 9.08 "Developers are selling homes in the hills, in a neighborhood called Hollywoodland."
    start: 8.95, title: 'Hollywoodland',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ho = S.at('homes');
        v.board(ctx, 'kraft');
        v.clipping(ctx, 610, 470, 600, 640, { kind: 'news', masthead: 'Los Angeles Times', date: 'REAL ESTATE · 1923', headline: 'Homes in the\nHollywood Hills', headSize: 46, textSize: 28, lines: ['New lots for sale', 'in Hollywoodland.'], hiLine: 0, hiK: tween(u, ho, ho + 0.6), rot: 0.03, at: 0, enter: 'drop' });
        v.cutout(ctx, 220, 1080, { w: 360, h: 700, ox: 180, oy: 680, at: 0.1, enter: 'left', border: 11 }, c => k.figure(c, 0, 0, { ...DEV, s: 1.85, armF: [lerp(0.3, 2.0, tween(u, ho, ho + 0.4)), 0.4], mood: 'happy' }));
        v.label(ctx, 'THE DEVELOPERS', 230, 220, 230, 420, tween(u, 0.2, 0.7), { mono: true, size: 28 });
      } },
      { at: 'neighborhood', trans: 'push', draw(ctx, u, S) {
        const { k, W, H, v } = S, hl = S.at('Hollywoodland');
        const hill = c => hillside(c, k, W, H, S.t, { text: OLD });
        hill(ctx);
        v.lens(ctx, 660, 760, 170, 1.8, hill, { k: tween(u, hl, hl + 0.3), sx: 700, sy: 500, angle: 0.8 });
        v.label(ctx, 'HOLLYWOODLAND', 300, 860, 470, 560, tween(u, hl - 0.1, hl + 0.4), { color: v.VP.red, mono: true, size: 30 });
      } },
    ],
  },
  { // 14.52 "To get attention, they put up a giant ad on the hillside."
    start: 14.4, title: 'A Giant Ad', trans: 'whip', source: 'Hollywood Sign Trust',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, gi = S.at('giant'), hs = S.at('hillside');
      hillside(ctx, k, W, H, S.t, { text: OLD, f: i => ({ show: tween(u, 1.1 + i * 0.12, 1.4 + i * 0.12, ease.outBack) }) });
      v.headline(ctx, 'A *giant* ad', W / 2, 170, 84, { at: gi, font: v.FONT.head });
      v.label(ctx, '≈ 50 FT TALL LETTERS', 760, 820, 640, 560, tween(u, hs, hs + 0.5), { mono: true, size: 26, color: v.VP.red });
    },
  },
  { // 18.60 "Huge white letters, lit up at night."
    start: 18.5, title: 'Lit Up at Night', trans: 'flashcut', source: 'Hollywood Sign Trust',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, li = S.at('lit');
      const night = tween(u, li - 0.6, li);
      hillside(ctx, k, W, H, S.t, { text: OLD, night: night > 0.5, f: () => ({ lit: tween(u, li, li + 0.5) }) });
      v.cutout(ctx, W / 2, 960, { w: 760, h: 180, border: 0, jitter: 0.4, at: li, enter: 'up' }, c => { c.fillStyle = v.VP.cream; c.fillRect(-370, -80, 740, 160); });
      if (u > li) v.counter(ctx, W / 2, 950, 0, 4000, tween(u, li, li + 0.9), { size: 90, prefix: '≈', label: 'light bulbs' });
    },
  },
  { // 22.14 "But it never comes down."
    start: 22.0, title: 'It Never Comes Down', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ne = S.at('never');
      v.board(ctx, 'grid');
      v.timeline(ctx, 100, 520, 800, 1920, 1980, tween(u, 0, ne + 0.8), [{ y: 1923, text: 'up', k: tween(u, 0.1, 0.4) }, { y: 1925, text: 'planned down', k: tween(u, 0.3, 0.6) }], { step: 10 });
      v.cross(ctx, 100 + 800 * (5 / 60), 470, 50, tween(u, ne, ne + 0.3));
      v.arrow(ctx, 200, 640, 880, 640, tween(u, ne, ne + 0.9), v.VP.red, 10, -0.15);
      v.headline(ctx, 'It *never* comes down', W / 2, 1000, 72, { at: ne, font: v.FONT.head });
    },
  },
  { // 24.70 "Years later, it's falling apart."
    start: 24.6, title: 'Falling Apart', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, fa = S.at('falling');
      S.fx.shake(ctx, u, fa + 0.3, 8, 0.4);
      hillside(ctx, k, W, H, S.t, { text: OLD, f: i => ({ tilt: (i % 3 - 1) * 0.35 * tween(u, fa, fa + 0.6), drop: i === 0 ? 300 * tween(u, fa + 0.2, fa + 0.9, ease.inCubic) : (i % 4 === 2 ? 40 * tween(u, fa, fa + 0.5) : 0), color: '#d8d0bd' }) });
      v.headline(ctx, '*Falling* apart', W / 2, 170, 80, { at: fa, font: v.FONT.head });
    },
  },
  { // 27.70 "In 1949, the Hollywood Chamber of Commerce repairs it and removes the word land."
    start: 27.6, title: 'Hollywood · 1949', source: 'Hollywood Sign Trust',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1949'), ch = S.at('Chamber');
        v.board(ctx, 'kraft');
        v.counter(ctx, W / 2, 250, 1923, 1949, tween(u, yr - 0.1, yr + 0.7), { size: 140, comma: false });
        v.clipping(ctx, W / 2, 660, 760, 480, { kind: 'pamphlet', masthead: 'Hollywood Chamber of Commerce', date: '1949', headline: 'The sign will\nbe repaired', headSize: 50, textSize: 28, lines: ['…without the "LAND".'], hiLine: 0, hiK: tween(u, ch, ch + 0.6), rot: 0.02, at: ch - 0.3, enter: 'slap' });
      } },
      { at: 'repairs', trans: 'stack', draw(ctx, u, S) {
        const { k, W, H, v } = S;
        hillside(ctx, k, W, H, S.t, { text: OLD, f: i => ({ tilt: (i % 3 - 1) * 0.35 * (1 - tween(u, 0.1 + i * 0.05, 0.6 + i * 0.05, ease.outBack)) }) });
        v.label(ctx, 'REPAIRED', 760, 820, 640, 560, tween(u, 0.6, 1.0), { mono: true, size: 30 });
      } },
      { at: 'removes', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, H, v } = S, la = S.at('land');
        const gone = tween(u, la, la + 0.7, ease.inCubic);
        hillside(ctx, k, W, H, S.t, { text: OLD, f: i => (i >= 9 ? { drop: gone * 300, tilt: gone * (i - 10) * 0.4, show: 1 - gone } : {}) });
        v.circle(ctx, 760, 500, 150, 80, tween(u, 0.1, 0.5));
        v.headline(ctx, 'Goodbye, *LAND*', W / 2, 170, 80, { at: la - 0.2, font: v.FONT.head });
      } },
    ],
  },
  { // 34.98 "By the 1970s, it's a wreck."
    start: 34.9, title: 'A Wreck · 1970s', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, wr = S.at('wreck');
      S.fx.shake(ctx, u, wr + 0.1, 9, 0.35);
      hillside(ctx, k, W, H, S.t, { size: 108, f: i => ({ tilt: [0.4, -0.3, 0, 0.6, -0.5, 0, 0.3, -0.7, 0.2][i] * tween(u, 0, 0.8), drop: [0, 60, 0, 180, 0, 40, 0, 220, 0][i] * tween(u, 0.2, 1.0), color: '#cfc6b0' }) });
      v.counter(ctx, 260, 180, 1960, 1970, tween(u, 0, 0.5), { size: 90, comma: false, suffix: 's' });
      k.stamp(ctx, 'WRECK', 720, 880, 76, tween(u, wr, wr + 0.3), -0.15, v.VP.red);
    },
  },
  { // 38.02 "So, celebrities step in. Each donor pays for one letter."
    start: 37.9, title: 'Celebrities Step In', source: 'Hollywood Sign Trust (1978)',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, ce = S.at('celebrities');
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 500, u, { color: '#fff3c4', alpha: 0.12 });
        STARS.forEach((o, i) => v.cutout(ctx, 150 + i * 230, 1070, { w: 250, h: 500, ox: 125, oy: 480, at: ce - 0.2 + i * 0.1, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...o, s: 1.35, inner: '#f7eed6', mood: 'happy', armF: [1.6, 0.4] })));
        v.headline(ctx, 'Celebrities *step in*', W / 2, 200, 72, { at: ce, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'Each', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, le = S.at('letter');
        v.board(ctx, 'grid');
        [...NEW].forEach((ch, i) => v.cutout(ctx, 120 + i * 98, 470, { w: 110, h: 150, at: 0.1 + i * 0.12, enter: 'slap', border: 6, rot: (i % 2 ? 1 : -1) * 0.05 }, c => { c.font = '900 110px Deco'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = k.P.ink; c.strokeText(ch, 0, 8); c.fillStyle = '#fff'; c.fillText(ch, 0, 8); }));
        v.counter(ctx, W / 2, 820, 0, 27700, tween(u, le - 0.5, le + 0.4), { size: 130, prefix: '$', label: 'per letter' });
      } },
    ],
  },
  { // 43.28 "Rock star Alice Cooper pays for an O."
    start: 43.2, title: 'Alice Cooper', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, al = S.at('Alice'), o = S.at(/^O\.?$/);
      v.board(ctx, 'slate');
      v.cutout(ctx, 280, 1080, { w: 420, h: 800, ox: 210, oy: 780, at: 0, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...ALICE, s: 2.1, armF: [2.4, 0.4], mood: 'happy' }));
      v.label(ctx, 'ALICE COOPER', 260, 220, 280, 420, tween(u, al, al + 0.5), { size: 30 });
      v.cutout(ctx, 760, 560, { w: 300, h: 340, at: o - 0.2, enter: 'slap', border: 10 }, c => { c.font = '900 300px Deco'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = k.P.ink; c.strokeText('O', 0, 20); c.fillStyle = '#fff'; c.fillText('O', 0, 20); });
      v.circle(ctx, 760, 570, 190, 200, tween(u, o, o + 0.5), v.VP.hi);
    },
  },
  { // 46.72 "In 1978, a brand new sign goes up."
    start: 46.5, title: 'A New Sign · 1978', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, yr = S.at('1978'), up = S.at('goes');
      hillside(ctx, k, W, H, S.t, { size: 108, f: i => ({ show: tween(u, up - 0.5 + i * 0.07, up - 0.2 + i * 0.07, ease.outBack) }) });
      v.cutout(ctx, W / 2, 170, { w: 400, h: 150, border: 0, jitter: 0.4 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-190, -60, 380, 120); });
      v.counter(ctx, W / 2, 170, 1970, 1978, tween(u, yr - 0.2, yr + 0.6), { size: 100, comma: false });
    },
  },
  { // 50.54 "A real estate ad that became the symbol of the movies."
    start: 50.4, title: 'Symbol of the Movies',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, v } = S, sy = S.at('symbol');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0, label: '1923: A REAL ESTATE AD', draw: (c, w, h) => hillside(c, k, w, h * 2, S.t, { text: OLD, palms: false }) },
          { at: 1.0, label: 'TODAY: THE MOVIES', draw: (c, w, h) => hillside(c, k, w, h * 2, S.t, { night: true, palms: false, f: () => ({ lit: 1 }) }) },
        ], { gap: 22 });
      } },
      { at: 'symbol', trans: 'filmroll', draw(ctx, u, S) {
        const { k, v } = S;
        v.board(ctx, 'lapis');
        const frames = [(c, w, h) => hillside(c, k, w, h, S.t), (c, w, h) => hillside(c, k, w, h, S.t, { night: true, f: () => ({ lit: 1 }) }), (c, w, h) => hillside(c, k, w, h, S.t, { text: OLD })];
        v.filmstrip(ctx, frames, { y: 330, h: 300, speed: 380, label: 'THE MOVIES' });
        v.filmstrip(ctx, [...frames].reverse(), { y: 790, h: 300, speed: -340, at: 0.1 });
      } },
    ],
  },
  { // 55.92 outro
    start: 55.8, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 760, h: 240, at: 0.6, enter: 'up', border: 10 }, c => { c.font = '900 120px Deco'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = k.P.ink; c.strokeText(NEW, 0, 10); c.fillStyle = '#fff'; c.fillText(NEW, 0, 10); });
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'hit', gain: 0.4 }, { t: 2.0, type: 'crack', gain: 0.35 }, { t: 2.3, type: 'thud', gain: 0.3 }, { t: 3.2, type: 'counter', gain: 0.4 },
  { t: 5.6, type: 'counter', gain: 0.35 }, { t: 7.4, type: 'pin', gain: 0.4 },
  { t: 9.9, type: 'marker', gain: 0.35 }, { t: 12.7, type: 'zoom', gain: 0.3 },
  ...Array.from({ length: 13 }, (_, i) => ({ t: +(15.5 + i * 0.12).toFixed(2), type: 'clack', gain: 0.22 })), { t: 17.4, type: 'marker', gain: 0.35 },
  { t: 20.5, type: 'sparkle', gain: 0.45 }, { t: 20.9, type: 'counter', gain: 0.35 },
  { t: 22.5, type: 'buzzer', gain: 0.3 },
  { t: 25.1, type: 'crack', gain: 0.4 }, { t: 25.6, type: 'thud', gain: 0.5 },
  { t: 28.0, type: 'counter', gain: 0.4 }, { t: 29.5, type: 'marker', gain: 0.35 }, { t: 31.0, type: 'clank', gain: 0.35 }, { t: 33.3, type: 'rumble', gain: 0.35 },
  { t: 35.3, type: 'counter', gain: 0.3 }, { t: 37.0, type: 'stamp', gain: 0.5 },
  { t: 38.6, type: 'applause', gain: 0.3 }, { t: 41.8, type: 'counter', gain: 0.45 },
  { t: 43.6, type: 'strum', gain: 0.35 }, { t: 45.4, type: 'marker', gain: 0.45 },
  { t: 47.0, type: 'counter', gain: 0.35 }, { t: 49.5, type: 'sparkle', gain: 0.4 },
  { t: 51.6, type: 'whoosh', gain: 0.3 }, { t: 54.0, type: 'ding', gain: 0.4 },
  { t: 56.2, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'E', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 5.3, mood: 'intro' }, { from: 5.3, to: 22.0, mood: 'groove' }, { from: 22.0, to: 37.9, mood: 'sad' },
    { from: 37.9, to: 50.4, mood: 'drive' }, { from: 50.4, to: 55.8, mood: 'triumph' }, { from: 55.8, to: 59.8, mood: 'end' },
  ],
};
