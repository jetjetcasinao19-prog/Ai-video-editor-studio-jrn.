// "How the Chocolate Chip Cookie Started" — OTTOMAN VOX (rebuilt by hand from
// the 2D OTTOMAN short: same voice and word timings). Ruth Wakefield stays an
// Ottoman miniature; the myth-busting is done on the Vox desk: the "accident"
// clipping crossed out, a map of Whitman, her diploma, the chopped bar under a
// magnifying glass, the 1938 cookbook, the Nestlé package, the $1 she never got.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Ruth Wakefield ran the Toll House Inn in
// Whitman, Massachusetts; a 1924 graduate of the Framingham State Normal
// School (household arts) and a dietitian; she chopped a Nestlé semi-sweet
// bar into cookie dough; the recipe was printed in "Toll House Tried and True
// Recipes" (1938); Nestlé printed it on its packaging in exchange for $1 she
// said she never got, plus free chocolate for life; Nestlé sold chocolate
// morsels from 1939 (Smithsonian Magazine; Nestlé Toll House history).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Chocolate Chip Cookie Started',
  slug: 'chocolate-chip-cookie-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 55.4,
  voice: 'voice.mp3',
  seed: 53,
  captionChars: 18,
  hook: { text: 'Was it really an *ACCIDENT*?', label: 'CHOCOLATE CHIP COOKIES' },
  brandKit: '',
  outro: { at: 53.3 },
};

const RUTH = { robe: '#20408f', robeP: 'flowers', robePc: '#f7eed6', inner: '#f8f2e2', sash: '#c4371f', hat: 'hotoz', hatColor: '#c4371f', veil: '#f8f2e2', hair: '#4a3020' };
const ENVOY = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#e9be6e', hat: 'turban', hatColor: '#3d8458', plume: '#d6973a', beard: 'short', mustache: true };
const GUESTS = ['#f1d1a8', '#e2b48a', '#c68a5e', '#f1d1a8', '#a86c45'];
const WHITMAN = [-70.94, 42.08];

function tray(c, k, n = 6, r = 46) { const P = k.P; k.rect(c, -260, -120, 520, 240, '#9aa3ad', P.ink, 3); for (let i = 0; i < n; i++) k.cookie(c, -170 + (i % 3) * 170, -55 + Math.floor(i / 3) * 110, r, i * 0.7); }
function inn(c, k, w, h) {
  const P = k.P;
  c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#b7cfa6'; c.fillRect(0, h * 0.78, w, h * 0.22);
  k.house(c, w / 2, h * 0.8, w * 0.7, h * 0.4, { wall: '#f1ece0', roof: '#5a4a3a', window: '#3a4a5a' });
  k.rect(c, w / 2 - 130, h * 0.36, 260, 46, '#f7f2e6', P.ink, 2); c.font = `700 ${Math.round(h * 0.035)}px Garamond`; c.fillStyle = P.ink; c.textAlign = 'center'; c.fillText('TOLL HOUSE INN', w / 2, h * 0.36 + 32);
}
function chipBag(c, k) {
  const P = k.P;
  c.beginPath(); c.moveTo(-140, -200); c.lineTo(140, -200); c.lineTo(160, 200); c.lineTo(-160, 200); c.closePath(); k.fillStroke(c, '#c4371f', P.ink, 3);
  k.rect(c, -110, -150, 220, 90, '#f7f2e6', P.ink, 2); c.font = '400 34px ArchivoBlack'; c.fillStyle = P.ink; c.textAlign = 'center'; c.fillText('CHOCOLATE', 0, -110); c.fillText('CHIPS', 0, -72);
  for (let i = 0; i < 6; i++) k.chocChunk(c, -80 + (i % 3) * 80, 40 + Math.floor(i / 3) * 70, 1.2, i);
}

export const scenes = [
  { // 0.00 "You've heard the chocolate chip cookie was an accident." — the hook montage
    start: 0, title: 'Chocolate Chip Cookies',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a cookie slaps on the desk
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 840);
        v.cutout(ctx, W / 2, 820, { w: 560, h: 560, at: -0.1, enter: 'slap', border: 12 }, c => k.cookie(c, 0, 0, 250, 0.3));
        S.fx.impact(ctx, u, 0, W / 2, 820, { r: 310, color: v.VP.ink });
      } },
      { at: 'chocolate', trans: 'flashcut', draw(ctx, u, S) { // archive film: the oven
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); k.oven(c, w / 2, h * 0.9, 2.0, S.t, clamp(u / 0.5)); }, { tone: 'sepia', label: 'WHITMAN · 1930s' });
      } },
      { at: 'cookie', trans: 'slam', draw(ctx, u, S) { // the legend, as it is usually told
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 760, 820, 520, { kind: 'news', masthead: 'The Usual Story', date: 'AS YOU HEARD IT', headline: 'A Happy Accident', headSize: 64, textSize: 32, lines: ['The chocolate "didn’t melt"', 'and a classic was born…'], hiLine: 0, hiK: tween(u, 0.1, 0.6), rot: -0.02 });
      } },
      { at: 'accident', trans: 'whipup', draw(ctx, u, S) { // ACCIDENT?
        const { k, W, v } = S;
        const desk = c => { v.board(c, 'cream'); v.cutout(c, W / 2, 800, { w: 560, h: 560, border: 12 }, cc => k.cookie(cc, 0, 0, 250, 0.8)); };
        desk(ctx);
        v.lens(ctx, 620, 760, 170, 1.9, desk, { k: tween(u, 0.05, 0.3), sx: 520, sy: 740, angle: 0.8 });
        k.stamp(ctx, 'ACCIDENT?', W / 2, 520, 64, tween(u, 0.3, 0.6), -0.15, v.VP.red);
      } },
    ],
  },
  { // 3.52 "It wasn't."
    start: 3.45, title: "It Wasn't", trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, wa = S.at('wasn');
      S.fx.shake(ctx, u, wa + 0.1, 9, 0.35);
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 560, 820, 520, { kind: 'news', masthead: 'The Usual Story', date: 'AS YOU HEARD IT', headline: 'A Happy Accident', headSize: 64, textSize: 32, lines: ['The chocolate "didn’t melt"', 'and a classic was born…'], rot: -0.02 });
      v.cross(ctx, W / 2, 560, 300, tween(u, wa, wa + 0.3));
      k.stamp(ctx, 'MYTH', W / 2, 960, 90, tween(u, wa + 0.2, wa + 0.5), -0.12, v.VP.red);
    },
  },
  { // 5.04 "1930s, Whitman, Massachusetts."
    start: 4.95, title: 'Whitman, Mass. · 1930s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1930s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1900, 1930, tween(u, yr - 0.2, yr + 0.6), { size: 200, comma: false, suffix: 's' });
      } },
      { at: 'Whitman', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ma = S.at('Massachusetts');
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-71.2, 42.1], span: 4.5, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: WHITMAN, name: 'Whitman', k: tween(u, 0, 0.35), dy: -60 }, { at: [-71.06, 42.36], name: 'Boston', k: tween(u, ma, ma + 0.4) }] });
        v.headline(ctx, '*Massachusetts*', W / 2, 1000, 78, { at: ma, font: v.FONT.head });
      } },
    ],
  },
  { // 8.34 "Ruth Wakefield runs a popular restaurant called the Toll House Inn."
    start: 8.2, title: 'The Toll House Inn', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, ru = S.at('Ruth'), to = S.at('Toll');
      v.board(ctx, 'cream');
      v.photo(ctx, 620, 460, 620, 560, { rot: 0.03, caption: 'Toll House Inn', print: { mode: 'color', cell: 6 } }, (c, w, h) => inn(c, k, w, h));
      v.cutout(ctx, 230, 1080, { w: 380, h: 740, ox: 190, oy: 720, at: ru - 0.2, enter: 'left', border: 11 }, c => k.figure(c, 0, 0, { ...RUTH, s: 1.95, armF: [lerp(0.2, 1.6, tween(u, to, to + 0.4, ease.outBack)), 0.4], mood: 'happy', look: -0.3 }));
      v.label(ctx, 'RUTH WAKEFIELD', 220, 240, 230, 420, tween(u, ru, ru + 0.5), { size: 28 });
      v.headline(ctx, 'A *popular* restaurant', 640, 1000, 56, { at: S.at('popular'), font: v.FONT.head, maxW: 720 });
    },
  },
  { // 12.62 "She's a trained dietitian. She knows exactly what she's doing."
    start: 12.5, title: 'A Trained Dietitian',
    shots: [
      { trans: 'slide', source: 'Framingham State Normal School, 1924', draw(ctx, u, S) {
        const { W, v } = S, di = S.at('dietitian');
        v.board(ctx, 'kraft');
        v.clipping(ctx, W / 2, 520, 760, 620, { kind: 'pamphlet', masthead: 'Framingham Normal School', date: 'HOUSEHOLD ARTS · 1924', headline: 'Diploma', headSize: 70, textSize: 30, lines: ['Ruth Graves (Wakefield)', 'trained dietitian'], hiLine: 1, hiK: tween(u, di - 0.2, di + 0.5), rot: 0.02, at: 0, enter: 'drop' });
      } },
      { at: 'exactly', trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, do_ = S.at('doing');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 520, 740, 720, { kind: 'ledger', headline: 'RECIPE CARD', headSize: 46, textSize: 32, lines: ['butter ........ 1 cup', 'sugars ........ 1½ cups', 'eggs .......... 2', 'flour ......... 2¼ cups', 'chocolate ..... ?'], circleLine: 4, circleK: tween(u, do_ - 0.4, do_ + 0.3), rot: -0.02, at: 0, enter: 'slap' });
        v.headline(ctx, 'She knows *exactly*', W / 2, 1010, 70, { at: 0.05, font: v.FONT.head });
      } },
    ],
  },
  { // 17.36 "She chops up a bar of Nestlé chocolate and mixes the pieces into her cookie dough."
    start: 17.2, title: 'Chopped Chocolate',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, ch = S.at('chops'), ne = S.at('Nestl');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 560, { w: 820, h: 360, at: 0, enter: 'drop', border: 12 }, c => k.chocBar(c, 0, 0, 720, 0, '', tween(u, ch, ch + 1.6)));
        for (let i = 0; i < 6; i++) if (u > ch + 0.3 + i * 0.2) v.cutout(ctx, 220 + i * 120, 900, { w: 100, h: 100, border: 5, rot: i, jitter: 0.6 }, c => k.chocChunk(c, 0, 0, 2, i));
        v.label(ctx, 'NESTLÉ SEMI-SWEET BAR', 620, 250, 560, 420, tween(u, ne, ne + 0.5), { mono: true, size: 30 });
      } },
      { at: 'mixes', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, dg = S.at('dough');
        const bowlDesk = c => { v.board(c, 'cream'); v.cutout(c, W / 2, 700, { w: 640, h: 420, border: 12 }, cc => { k.bowl(cc, 0, 60, 2.6, S.t, '#e4c793', false); for (let i = 0; i < 9; i++) k.chocChunk(cc, -140 + (i * 37) % 280, -10 + (i * 23) % 60, 1.3, i + S.t); }); };
        bowlDesk(ctx);
        v.lens(ctx, 640, 620, 170, 2.0, bowlDesk, { k: tween(u, 0.3, 0.6), sx: 540, sy: 680, angle: 0.8 });
        v.headline(ctx, 'Into the *dough*', W / 2, 200, 76, { at: dg - 0.2, font: v.FONT.head });
      } },
    ],
  },
  { // 22.62 "The cookies are a hit."
    start: 22.4, title: 'A Hit', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, hi = S.at('hit');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 400, { w: 620, h: 340, at: 0, enter: 'drop', border: 12 }, c => tray(c, k));
      for (let i = 0; i < 5; i++) v.cutout(ctx, 120 + i * 210, 1070, { w: 220, h: 440, ox: 110, oy: 420, at: 0.2 + i * 0.07, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { robe: ['#c4371f', '#20408f', '#3d8458', '#8f6c14', '#5a2e4a'][i], inner: '#f7eed6', hat: i % 2 ? 'cap' : 'turban', hatColor: '#f7eed6', s: 1.2, skin: GUESTS[i], mood: 'happy', armF: [lerp(0.4, 2.3, tween(u, hi, hi + 0.3)), 0.4], hold: cc => k.cookie(cc, 0, -4, 14) }));
      S.fx.burst(ctx, u, hi + 0.1, W / 2, 560, { kind: 'hearts', n: 12 });
      v.headline(ctx, 'A *hit*', W / 2, 690, 96, { at: hi, font: v.FONT.block });
    },
  },
  { // 24.82 "In 1938, she puts the recipe in her cookbook."
    start: 24.6, title: 'The Cookbook · 1938', trans: 'swipe', source: '“Toll House Tried and True Recipes” (1938)',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1938'), cb = S.at('cookbook');
      v.board(ctx, 'grid');
      v.counter(ctx, 790, 200, 1930, 1938, tween(u, yr - 0.2, yr + 0.5), { size: 100, comma: false });
      v.cutout(ctx, 380, 620, { w: 560, h: 700, at: 0.2, enter: 'drop', border: 12, rot: -0.04 }, c => { k.rect(c, -250, -320, 500, 640, '#8e2414', k.P.ink, 3); k.rect(c, -200, -260, 400, 180, '#f4ecd8', k.P.ink, 2); c.font = '700 40px Garamond'; c.fillStyle = k.P.ink; c.textAlign = 'center'; c.fillText('Toll House', 0, -190); c.font = '700 28px Garamond'; c.fillText('Tried and True', 0, -150); c.fillText('Recipes', 0, -116); k.cookie(c, 0, 120, 110); });
      v.label(ctx, 'THE RECIPE, PRINTED', 800, 900, 560, 760, tween(u, cb - 0.3, cb + 0.3), { color: v.VP.red, mono: true, size: 26 });
    },
  },
  { // 28.64 "Then Nestlé makes her a deal. The recipe and the Toll House name printed on their packaging."
    start: 28.3, title: 'The Deal', source: 'Nestlé Toll House history',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, de = S.at('deal');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 300, 1080, { w: 380, h: 740, ox: 190, oy: 720, border: 11 }, c => k.figure(c, 0, 0, { ...RUTH, s: 1.95, armF: [lerp(0.4, 1.3, tween(u, de, de + 0.3)), 0.4], mood: 'happy' }));
        v.cutout(ctx, 700, 1080, { w: 380, h: 740, ox: 190, oy: 720, at: 0, enter: 'right', border: 11 }, c => k.figure(c, 0, 0, { ...ENVOY, s: 1.95, face: -1, armF: [lerp(0.4, 1.3, tween(u, de, de + 0.3)), 0.4], mood: 'happy' }));
        v.label(ctx, 'NESTLÉ', 760, 230, 700, 340, tween(u, 0.2, 0.6), { mono: true, size: 34 });
        v.headline(ctx, 'A *deal*', W / 2, 160, 90, { at: de - 0.2, font: v.FONT.head });
      } },
      { at: 'recipe', trans: 'stack', draw(ctx, u, S) { // the package
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 560, { w: 820, h: 440, at: 0, enter: 'drop', border: 12 }, c => k.chocBar(c, 0, 0, 760, 0, ''));
        v.label(ctx, 'NESTLÉ SEMI-SWEET', 520, 230, 480, 400, tween(u, 0, 0.4), { mono: true, size: 30 });
        v.label(ctx, 'THE RECIPE: ON THE BACK', 360, 960, 380, 700, tween(u, 0.1, 0.5), { mono: true, size: 30 });
      } },
      { at: 'printed', trans: 'whipup', draw(ctx, u, S) { // on the back: the recipe and the name
        const { W, v } = S, pa = S.at('packaging');
        const back = c => { v.board(c, 'grid'); v.clipping(c, W / 2, 540, 780, 760, { kind: 'news', masthead: 'On the package', date: 'BACK OF THE BAR', headline: 'Toll House\nCookies', headSize: 58, textSize: 28, lines: ['Ruth Wakefield’s recipe', '1 cup butter, 2 eggs…', 'chop the bar into bits'], hiLine: 0, hiK: tween(u, 0.1, 0.6), rot: 0.02 }); };
        back(ctx);
        v.lens(ctx, 640, 420, 160, 1.7, back, { k: tween(u, pa - 0.4, pa), sx: W / 2, sy: 400, angle: 0.8 });
      } },
    ],
  },
  { // 35.54 "Her payment? One dollar, which she said she never got."
    start: 35.4, title: 'Her Payment?',
    shots: [
      { trans: 'cut', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'slate');
        v.headline(ctx, 'Her *payment?*', W / 2, 520, 110, { at: 0.05, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'One', trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S, ne = S.at('never');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 500, 0, 1, tween(u, 0, 0.4), { size: 300, prefix: '$', label: 'for the recipe' });
        v.cross(ctx, W / 2, 500, 260, tween(u, ne, ne + 0.4));
        v.label(ctx, 'SHE SAID SHE NEVER GOT IT', W / 2, 980, W / 2, 760, tween(u, ne + 0.2, ne + 0.6), { color: v.VP.red, mono: true, size: 30 });
      } },
    ],
  },
  { // 40.58 "And free chocolate for life."
    start: 40.1, title: 'Free Chocolate for Life', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, li = S.at('life');
      v.board(ctx, 'kraft');
      const n = Math.floor(clamp((u - 0.2) / 2.2) * 12);
      for (let i = 0; i < n; i++) v.cutout(ctx, 200 + (i % 3) * 340, 340 + Math.floor(i / 3) * 170, { w: 320, h: 150, border: 7, rot: (i % 3 - 1) * 0.08, jitter: 0.5 }, c => k.chocBar(c, 0, 0, 280, 0, 'FREE'));
      v.headline(ctx, 'Free chocolate *for life*', W / 2, 1020, 64, { at: li - 0.3, font: v.FONT.head, maxW: 880 });
    },
  },
  { // 43.12 "Soon, Nestlé starts selling chocolate chips,"
    start: 43.0, title: 'Chocolate Chips', trans: 'push', source: 'Nestlé morsels, 1939',
    draw(ctx, u, S) {
      const { k, W, v } = S, ch = S.at('chips');
      v.board(ctx, 'grid');
      v.cutout(ctx, 360, 640, { w: 420, h: 520, at: 0.05, enter: 'up', border: 12, rot: -0.05 }, c => chipBag(c, k));
      v.counter(ctx, 800, 420, 1938, 1939, tween(u, 0.2, 0.7), { size: 100, comma: false });
      S.fx.burst(ctx, u, ch, 360, 420, { kind: 'coins', n: 14, colors: ['#4a2a18', '#6b3e22'] });
      v.label(ctx, 'CHOCOLATE CHIPS', 800, 860, 520, 640, tween(u, ch, ch + 0.4), { color: v.VP.red, mono: true, size: 28 });
    },
  },
  { // 46.46 "a chef's plan that became an American classic."
    start: 46.3, title: 'An American Classic', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, v } = S, cl = S.at('classic');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0.05, label: "A CHEF'S PLAN", draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.28, h - 10, { ...RUTH, s: 1.3, armF: [1.4, 0.4], mood: 'happy' }); c.save(); c.translate(w * 0.7, h * 0.55); c.scale(0.6, 0.6); tray(c, k); c.restore(); } },
        { at: 0.9, label: 'AN AMERICAN CLASSIC', draw: (c, w, h) => { c.fillStyle = '#1f4f86'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) k.cookie(c, 80 + i * (w - 160) / 6, h * 0.5 + (i % 2) * 40, 52, i); } },
      ], { gap: 22 });
      v.highlight(ctx, 240, 590, 470, 50, tween(u, cl, cl + 0.4));
    },
  },
  { // 50.80 outro
    start: 50.6, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      for (let i = 0; i < 3; i++) v.cutout(ctx, 260 + i * 280, 1080, { w: 220, h: 220, at: 0.5 + i * 0.1, enter: 'slap', border: 9 }, c => k.cookie(c, 0, 0, 90, i));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.6, type: 'marker', gain: 0.35 }, { t: 2.6, type: 'stamp', gain: 0.45 },
  { t: 3.7, type: 'buzzer', gain: 0.35 }, { t: 3.9, type: 'stamp', gain: 0.5 },
  { t: 5.2, type: 'counter', gain: 0.4 }, { t: 6.5, type: 'pin', gain: 0.4 },
  { t: 8.6, type: 'swish', gain: 0.35 }, { t: 11.0, type: 'pop', gain: 0.35 },
  { t: 13.3, type: 'marker', gain: 0.4 }, { t: 15.9, type: 'marker', gain: 0.4 },
  ...[17.4, 17.7, 18.0, 18.3, 18.6].map(t => ({ t, type: 'knock', gain: 0.3 })), { t: 18.6, type: 'pin', gain: 0.3 },
  { t: 20.4, type: 'zoom', gain: 0.3 }, { t: 21.5, type: 'marker', gain: 0.35 },
  { t: 23.6, type: 'applause', gain: 0.35 }, { t: 23.65, type: 'ding', gain: 0.4 },
  { t: 25.0, type: 'counter', gain: 0.4 }, { t: 27.0, type: 'page', gain: 0.4 },
  { t: 30.0, type: 'hit', gain: 0.35 }, { t: 31.2, type: 'paper', gain: 0.35 }, { t: 34.0, type: 'zoom', gain: 0.3 },
  { t: 36.8, type: 'counter', gain: 0.45 }, { t: 38.9, type: 'buzzer', gain: 0.35 },
  ...[40.6, 40.8, 41.0, 41.2, 41.4, 41.6].map(t => ({ t, type: 'pop', gain: 0.25 })), { t: 41.85, type: 'sparkle', gain: 0.35 },
  { t: 43.5, type: 'counter', gain: 0.35 }, { t: 45.3, type: 'coins', gain: 0.35 },
  { t: 48.0, type: 'marker', gain: 0.35 }, { t: 49.2, type: 'ding', gain: 0.4 },
  { t: 51.0, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 3.4, mood: 'intro' }, { from: 3.4, to: 4.9, mood: 'tense' }, { from: 4.9, to: 22.4, mood: 'groove' },
    { from: 22.4, to: 35.4, mood: 'drive' }, { from: 35.4, to: 40.1, mood: 'sad' }, { from: 40.1, to: 50.6, mood: 'triumph' }, { from: 50.6, to: 55.4, mood: 'end' },
  ],
};
