// "How Play-Doh Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Kay Zufall and the children stay
// Ottoman miniatures; the evidence is on the Vox desk: a map of Cincinnati,
// soot on the wallpaper, Kutol's cleaner under a magnifying glass, coal vs gas
// after the war, the sales crash, the article Kay read, the 1956 relaunch.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Kutol Products of Cincinnati sold a putty
// wallpaper cleaner from the 1930s for soot from coal heating; after WWII
// homes moved to gas and oil and washable vinyl wallpaper arrived; Kay Zufall,
// a nursery-school teacher and relative of the owners, read that children
// were modelling with wallpaper cleaner, tried it in class and suggested
// selling it as a toy; relaunched as Play-Doh in 1956 (off-white at first,
// colours from 1957) (Smithsonian; The Strong National Museum of Play).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Play-Doh Started',
  slug: 'play-doh-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.8,
  voice: 'voice.mp3',
  seed: 59,
  captionChars: 18,
  hook: { text: 'Made to clean your *WALLS*', label: 'PLAY-DOH' },
  brandKit: '',
  outro: { at: 54.7 },
};

const KAY = { robe: '#3d8458', robeP: 'flowers', robePc: '#f7eed6', inner: '#f8f2e2', sash: '#c4371f', hat: 'hotoz', hatColor: '#d6973a', veil: '#f8f2e2', hair: '#6b4a32' };
const MAID = { robe: '#8f98a3', robeP: 'stripes', robePc: '#7b838d', inner: '#f8f2e2', hat: 'hotoz', hatColor: '#20408f', veil: '#f8f2e2', hair: '#3a2a20' };
const KIDS = ['#f1d1a8', '#c68a5e', '#e2b48a', '#8a5a3c', '#f1d1a8', '#a86c45'];
const PUTTY = '#e9e0c8', COLORS = ['#c4371f', '#ecc53a', '#3f68bd', '#3d8458'];
const CINCI = [-84.51, 39.1];

// wallpaper with flowers; soot darkens it, a clean stripe can be rolled through it (x0..x1 of w)
function wall(c, k, w, h, soot = 0, clean = 0) {
  c.fillStyle = k.pattern(c, 'flowers', '#efe3c6', '#c9a46e', 44); c.fillRect(0, 0, w, h);
  if (soot > 0) { c.fillStyle = `rgba(40,34,30,${0.78 * soot})`; c.fillRect(0, 0, w, h); }
  if (clean > 0) { c.save(); c.beginPath(); c.rect(w * 0.3, 0, w * 0.22, h * clamp(clean)); c.clip(); c.fillStyle = k.pattern(c, 'flowers', '#efe3c6', '#c9a46e', 44); c.fillRect(0, 0, w, h); c.restore(); }
}

export const scenes = [
  { // 0.02 "Play-Doh was invented to clean your walls." — the hook montage
    start: 0, title: 'Play-Doh',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: an open can of Play-Doh slaps down
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 840);
        v.cutout(ctx, W / 2, 860, { w: 560, h: 560, at: -0.1, enter: 'slap', border: 12 }, c => k.doughCan(c, 0, 100, 2.4, 'PLAY-DOH', '#ecc53a', '#c4371f', 1, '#c4371f'));
        S.fx.impact(ctx, u, 0, W / 2, 840, { r: 300, color: v.VP.ink });
      } },
      { at: 'invented', trans: 'flashcut', draw(ctx, u, S) { // archive film: a sooty wall being cleaned
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { wall(c, k, w, h, 1, clamp(u / 1.0)); k.figure(c, w * 0.42, h * 0.98, { ...MAID, s: 1.9, armF: [2.6, 0.4], hold: cc => k.dough(cc, 0, -6, 18, PUTTY) }); }, { tone: 'sepia', label: 'CINCINNATI · 1930s' });
      } },
      { at: 'clean', trans: 'slam', draw(ctx, u, S) { // a lens on the clean stripe
        const { k, W, v } = S;
        const w0 = c => { v.board(c, 'cream'); v.photo(c, W / 2, 760, 800, 560, { rot: 0.02, print: { mode: 'color', cell: 6 } }, (cc, w, h) => wall(cc, k, w, h, 1, 0.7 + u)); };
        w0(ctx);
        v.lens(ctx, 600, 760, 160, 1.9, w0, { k: tween(u, 0.05, 0.3), sx: 430, sy: 720, angle: 0.8 });
      } },
      { at: 'walls', trans: 'whipup', draw(ctx, u, S) { // dirty vs clean
        const { k, v } = S;
        v.board(ctx, 'cork');
        v.split(ctx, [{ at: 0, label: 'SOOT', draw: (c, w, h) => wall(c, k, w, h, 1) }, { at: 0.15, label: 'CLEAN', draw: (c, w, h) => wall(c, k, w, h, 0) }], { cols: true, gap: 22, area: [0, 440, S.W, 620] });
      } },
    ],
  },
  { // 3.98 "1930s, Cincinnati, Ohio."
    start: 3.85, title: 'Cincinnati · 1930s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1930s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1900, 1930, tween(u, yr - 0.2, yr + 0.6), { size: 200, comma: false, suffix: 's' });
      } },
      { at: 'Cincinnati', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, oh = S.at('Ohio');
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-83.5, 39.8], span: 9, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: CINCI, name: 'Cincinnati', k: tween(u, 0, 0.35), dy: -60 }] });
        v.headline(ctx, '*Ohio*', W / 2, 1000, 96, { at: oh, font: v.FONT.head });
      } },
    ],
  },
  { // 7.58 "Homes burn coal for heat, and the soot turns wallpaper black."
    start: 7.45, title: 'Coal Soot', trans: 'stack',
    shots: [{ draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('coal'), so = S.at('soot'), bl = S.at('black');
      v.board(ctx, 'cream');
      v.photo(ctx, 640, 480, 560, 640, { rot: 0.03, caption: 'Wallpaper, 1930s', print: { mode: 'color', cell: 6 } }, (c, w, h) => wall(c, k, w, h, tween(u, so, bl + 0.4)));
      v.cutout(ctx, 220, 1040, { w: 340, h: 560, ox: 170, oy: 540, at: 0.1, enter: 'up', border: 11 }, c => k.coalStove(c, 0, 0, 1.6, S.t, 1, 1));
      v.label(ctx, 'COAL', 220, 300, 220, 500, tween(u, co, co + 0.4), { mono: true, size: 34 });
      v.arrow(ctx, 300, 560, 470, 360, tween(u, so, so + 0.5), v.VP.red, 10, -0.3);
      v.label(ctx, 'SOOT', 760, 900, 640, 780, tween(u, so, so + 0.4), { color: v.VP.red, mono: true, size: 34 });
    } },
    { at: 'wallpaper', trans: 'zoom', draw(ctx, u, S) { // the wallpaper turns black, under a magnifying glass
      const { k, W, v } = S, bl = S.at('black');
      const page = c => { v.board(c, 'cream'); v.photo(c, W / 2, 540, 820, 760, { rot: -0.02, print: { mode: 'color', cell: 6 } }, (cc, w, h) => wall(cc, k, w, h, tween(u, 0, bl + 0.4))); };
      page(ctx);
      v.lens(ctx, 620, 560, 170, 2.0, page, { k: tween(u, 0.1, 0.4), sx: 520, sy: 500, angle: 0.8 });
      v.headline(ctx, 'Wallpaper turns *black*', W / 2, 1030, 66, { at: bl - 0.2, font: v.FONT.head });
    } }],
  },
  { // 12.40 "A soap company called Kutol sells a soft, doughy putty that rolls the dirt right off."
    start: 12.25, title: "Kutol's Putty", source: 'Kutol Products, Cincinnati',
    shots: [
      { trans: 'slide', draw(ctx, u, S) {
        const { k, W, v } = S, ku = S.at('Kutol');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 620, { w: 520, h: 560, at: 0, enter: 'drop', border: 12 }, c => k.doughCan(c, 0, 120, 2.6, 'KUTOL', '#3f68bd', '#c4371f', 0));
        v.label(ctx, 'WALLPAPER CLEANER', 760, 200, 640, 380, tween(u, ku, ku + 0.5), { mono: true, size: 28 });
        v.label(ctx, 'A SOAP COMPANY', 240, 1000, 380, 820, tween(u, 0.1, 0.5), { mono: true, size: 28, color: v.VP.red });
      } },
      { at: 'soft', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, pu = S.at('putty');
        const lump = c => { v.board(c, 'grid'); v.cutout(c, W / 2, 620, { w: 520, h: 400, border: 12 }, cc => k.dough(cc, 0, 0, 180, PUTTY, 0.25 + 0.15 * Math.sin(S.t * 3), 4)); };
        lump(ctx);
        v.lens(ctx, 640, 560, 160, 1.8, lump, { k: tween(u, pu - 0.3, pu), sx: 540, sy: 600, angle: 0.8 });
        v.headline(ctx, 'Soft, *doughy* putty', W / 2, 1000, 70, { at: 0.2, font: v.FONT.head });
      } },
      { at: 'rolls', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, of = S.at('off');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 560, 820, 760, { rot: -0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => { wall(c, k, w, h, 1, tween(u, 0, of + 0.4)); c.save(); c.translate(w * 0.41, h * tween(u, 0, of + 0.4)); k.dough(c, 0, 0, 40, '#4a4038', 0.2, 2); c.restore(); });
        v.headline(ctx, 'Rolls the dirt *off*', W / 2, 1030, 70, { at: of - 0.2, font: v.FONT.head });
      } },
    ],
  },
  { // 19.06 "Then, after World War II, homes switch from coal to gas and oil."
    start: 18.95, title: 'After World War II',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, ww = S.at('World');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1930, 1960, tween(u, 0, 0.5), [{ y: 1933, text: 'putty', k: tween(u, 0.1, 0.4) }, { y: 1945, text: 'war ends', k: tween(u, ww, ww + 0.4), color: v.VP.red }], { step: 5 });
      } },
      { at: 'switch', trans: 'whipup', draw(ctx, u, S) {
        const { k, v } = S, ga = S.at('gas');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0, label: 'COAL', draw: (c, w, h) => { c.fillStyle = '#d9cdb5'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.92); k.coalStove(c, 0, 0, 1.0, S.t, 1, 1); } },
          { at: ga - 0.2, label: 'GAS + OIL', draw: (c, w, h) => { c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(w * 0.2 + i * w * 0.1, h * 0.62, 14, 30 + 8 * Math.sin(S.t * 9 + i), 0, 0, TAU); c.fillStyle = '#3f68bd'; c.fill(); } k.rect(c, w * 0.15, h * 0.72, w * 0.7, 30, k.P.steel, k.P.ink, 2); } },
        ], { gap: 22 });
        v.cross(ctx, 470, 270, 180, tween(u, ga, ga + 0.3));
      } },
    ],
  },
  { // 24.26 "Washable wallpaper arrives."
    start: 24.15, title: 'Washable Wallpaper', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, wa = S.at('Washable');
      v.board(ctx, 'grid');
      v.photo(ctx, W / 2, 540, 760, 720, { rot: 0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => wall(c, k, w, h, 0));
      k.stamp(ctx, 'WASHABLE', W / 2, 960, 70, tween(u, wa, wa + 0.3), -0.12, v.VP.blue);
    },
  },
  { // 26.48 "Nobody needs the putty anymore."
    start: 26.35, title: 'Nobody Needs It', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('needs');
      S.fx.shake(ctx, u, ne + 0.3, 8, 0.35);
      v.board(ctx, 'grid');
      v.line(ctx, 130, 220, 700, 520, [[0, 0.3], [0.4, 0.7], [0.6, 0.66], [0.8, 0.25], [1, 0.05]], tween(u, 0, ne + 0.6), { xLabels: [[0, '1930s'], [0.6, '1945'], [1, '1950s']] });
      v.cutout(ctx, W / 2, 940, { w: 300, h: 300, border: 9 }, c => k.doughCan(c, 0, 80, 1.4, 'KUTOL', '#3f68bd', '#c4371f'));
      v.cross(ctx, W / 2, 900, 140, tween(u, ne, ne + 0.4));
    },
  },
  { // 29.14 "Then Kay Zufall, a nursery school teacher in the family, reads that kids are modeling with wallpaper cleaner."
    start: 28.9, title: 'Kay Zufall',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ka = S.at('Kay'), nu = S.at('nursery');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1080, { w: 440, h: 800, ox: 220, oy: 780, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...KAY, s: 2.15, armF: [lerp(0.3, 1.4, tween(u, ka, ka + 0.4, ease.outBack)), 0.4], mood: 'happy', look: 0.2 }));
        v.label(ctx, 'KAY ZUFALL', 240, 300, 470, 420, tween(u, ka + 0.2, ka + 0.7), { size: 30 });
        v.label(ctx, 'NURSERY-SCHOOL TEACHER', 720, 980, 600, 700, tween(u, nu, nu + 0.5), { mono: true, size: 24, color: v.VP.red });
      } },
      { at: 'reads', trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, mo = S.at('modeling'), cl = S.at('cleaner');
        const page = c => { v.board(c, 'grid'); v.clipping(c, W / 2, 560, 800, 700, { kind: 'news', masthead: 'The Newspaper', date: 'AN ARTICLE KAY READ', headline: 'Kids Model With\nWallpaper Cleaner', headSize: 54, textSize: 30, lines: ['Children at school are', 'making shapes with', 'the cleaning putty.'], hiLine: 1, hiK: tween(u, mo, mo + 0.5), rot: -0.02 }); };
        page(ctx);
        v.lens(ctx, 640, 520, 160, 1.7, page, { k: tween(u, cl - 0.3, cl), sx: W / 2, sy: 480, angle: 0.8 });
      } },
    ],
  },
  { // 35.98 "She tries it with her class. The kids love it."
    start: 35.85, title: 'Her Class', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, lo = S.at('love');
      v.board(ctx, 'cork');
      for (let i = 0; i < 4; i++) v.cutout(ctx, 150 + i * 240, 1070, { w: 250, h: 470, ox: 125, oy: 450, at: i * 0.08, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { robe: COLORS[i], inner: '#f7eed6', hat: 'cap', hatColor: '#f7eed6', s: 1.25, skin: KIDS[i], mood: 'happy', armF: [lerp(0.6, 2.4, tween(u, lo, lo + 0.3)), 0.5], hold: cc => k.dough(cc, 0, -6, 16, PUTTY, 0.2, i) }));
      for (let i = 0; i < 4; i++) v.cutout(ctx, 180 + i * 230, 420, { w: 170, h: 170, at: 0.3 + i * 0.15, enter: 'pop', border: 7 }, c => k.dough(c, 0, 0, 60, PUTTY, 0.3, i + 3));
      S.fx.burst(ctx, u, lo + 0.1, W / 2, 600, { kind: 'hearts', n: 12 });
      v.headline(ctx, 'The kids *love* it', W / 2, 180, 72, { at: lo - 0.2, font: v.FONT.head });
    },
  },
  { // 39.88 "Her idea? Sell it as a toy."
    start: 39.65, title: 'Her Idea', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, to = S.at('toy');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 560, { w: 460, h: 500, at: 0.05, enter: 'drop', border: 12 }, c => k.doughCan(c, 0, 110, 2.3, u > to ? 'A TOY!' : 'CLEANER', u > to ? '#ecc53a' : '#3f68bd', '#c4371f', 0));
      v.headline(ctx, 'Sell it as a *toy*', W / 2, 1010, 76, { at: to - 0.3, font: v.FONT.head });
      if (u > to) S.fx.burst(ctx, u, to, W / 2, 420, { kind: 'confetti' });
    },
  },
  { // 42.78 "In 1956, it's reborn with a new name."
    start: 42.6, title: 'Reborn · 1956', trans: 'push', source: 'Rainbow Crafts / Play-Doh history',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1956'), na = S.at('name');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 420, 1930, 1956, tween(u, yr - 0.1, yr + 0.6), { size: 190, comma: false });
      v.timeline(ctx, 100, 760, 800, 1930, 1960, tween(u, 0.2, 0.8), [{ y: 1933, text: 'cleaner', k: 1 }, { y: 1956, text: 'a toy', k: tween(u, yr, yr + 0.4), color: v.VP.red }], { step: 5 });
      v.headline(ctx, 'A new *name*', W / 2, 1010, 76, { at: na - 0.2, font: v.FONT.head });
    },
  },
  { // 46.66 "Play-Doh. A wall cleaner that became a childhood classic."
    start: 46.55, title: 'Play-Doh',
    shots: [
      { trans: 'seal', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, 0.05, 0.06, 0.4, W / 2, 560);
        for (let i = 0; i < 4; i++) v.cutout(ctx, 180 + i * 240, 620, { w: 240, h: 300, at: 0.1 + i * 0.08, enter: 'slap', border: 9, rot: (i - 1.5) * 0.08 }, c => k.doughCan(c, 0, 80, 1.15, 'PLAY-DOH', COLORS[i], '#f7eed6', 1, i ? COLORS[i] : PUTTY));
        v.headline(ctx, '*Play-Doh*', W / 2, 260, 120, { at: 0.05, font: v.FONT.block, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
        v.label(ctx, 'COLOURS FROM 1957', W / 2, 960, W / 2, 790, tween(u, 0.4, 0.8), { color: v.VP.hi, mono: true, size: 26 });
      } },
      { at: 'wall', trans: 'whipup', draw(ctx, u, S) {
        const { k, v } = S, ch = S.at('childhood');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0, label: 'A WALL CLEANER', draw: (c, w, h) => wall(c, k, w, h, 0.8, 0.8) },
          { at: ch - 0.4, label: 'A CHILDHOOD CLASSIC', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) k.dough(c, w * 0.15 + i * w * 0.23, h * 0.55, 60, COLORS[i], 0.3, i); } },
        ], { gap: 22 });
      } },
    ],
  },
  { // 52.52 outro
    start: 51.9, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      for (let i = 0; i < 4; i++) v.cutout(ctx, 200 + i * 230, 1080, { w: 170, h: 150, at: 0.5 + i * 0.1, enter: 'pop', border: 8 }, c => k.dough(c, 0, 0, 60, COLORS[i], 0.3, i));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.9, type: 'marker', gain: 0.35 }, { t: 2.5, type: 'swish', gain: 0.3 },
  { t: 4.1, type: 'counter', gain: 0.4 }, { t: 5.4, type: 'pin', gain: 0.4 },
  { t: 7.9, type: 'fire', gain: 0.35 }, { t: 9.9, type: 'marker', gain: 0.35 }, { t: 11.2, type: 'thud', gain: 0.3 },
  { t: 13.4, type: 'pin', gain: 0.35 }, { t: 15.6, type: 'zoom', gain: 0.3 }, { t: 17.8, type: 'swish', gain: 0.35 },
  { t: 20.2, type: 'counter', gain: 0.35 }, { t: 22.5, type: 'buzzer', gain: 0.3 },
  { t: 24.3, type: 'stamp', gain: 0.5 }, { t: 26.7, type: 'boom', gain: 0.35 }, { t: 27.0, type: 'marker', gain: 0.3 },
  { t: 29.3, type: 'pin', gain: 0.35 }, { t: 31.0, type: 'marker', gain: 0.35 }, { t: 33.7, type: 'marker', gain: 0.4 }, { t: 34.5, type: 'zoom', gain: 0.3 },
  { t: 36.2, type: 'pop', gain: 0.3 }, { t: 36.5, type: 'pop', gain: 0.3 }, { t: 38.4, type: 'ding', gain: 0.4 }, { t: 38.5, type: 'applause', gain: 0.25 },
  { t: 41.4, type: 'sparkle', gain: 0.4 }, { t: 41.6, type: 'pop', gain: 0.4 },
  { t: 43.0, type: 'counter', gain: 0.45 }, { t: 45.4, type: 'marker', gain: 0.4 },
  { t: 47.0, type: 'pop', gain: 0.3 }, { t: 47.1, type: 'pop', gain: 0.3 }, { t: 49.9, type: 'sparkle', gain: 0.4 },
  { t: 52.8, type: 'strum', gain: 0.45 },
].filter(s => s.gain > 0);

export const music = {
  kit: 'vox', bpm: 108, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 3.9, mood: 'intro' }, { from: 3.9, to: 18.9, mood: 'groove' }, { from: 18.9, to: 28.9, mood: 'sad' },
    { from: 28.9, to: 42.6, mood: 'drive' }, { from: 42.6, to: 51.9, mood: 'triumph' }, { from: 51.9, to: 56.8, mood: 'end' },
  ],
};
