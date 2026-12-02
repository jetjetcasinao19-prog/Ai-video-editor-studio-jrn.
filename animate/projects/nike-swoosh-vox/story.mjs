// "How the Nike Swoosh Started" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Phil Knight and Carolyn
// Davidson stay Ottoman miniatures; the evidence is on the Vox desk: a map of
// Portland, the wall of rejected sketches, the one stroke under a magnifying
// glass, Knight's verdict as a clipping, the $35 invoice, the 1983 ring and
// shares.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in 1971 Phil Knight taught accounting at
// Portland State University; his shoe company needed a logo and he hired
// design student Carolyn Davidson; he said "I don't love it, but maybe it
// will grow on me"; she billed 17.5 hours at $2 an hour = $35; in 1983 he gave
// her a gold swoosh ring with a diamond and 500 shares of Nike stock (Nike;
// Portland State University).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Nike Swoosh Started',
  slug: 'nike-swoosh-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 58.5,
  voice: 'voice.mp3',
  seed: 89,
  captionChars: 18,
  hook: { text: 'This logo cost *$35*', label: 'THE NIKE SWOOSH' },
  brandKit: '',
  outro: { at: 56.7 },
};

const KNIGHT = { robe: '#20408f', robeP: 'stripes', robePc: '#3f68bd', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#5a3a22' };
const CAROLYN = { robe: '#3d8458', robeP: 'flowers', robePc: '#f7eed6', inner: '#f8f2e2', sash: '#d6973a', hat: 'hotoz', hatColor: '#c4371f', veil: '#f8f2e2', hair: '#6b4a32' };
const PORTLAND = [-122.68, 45.52];

// a curved stroke (the swoosh), drawn up to k (0..1), centred, ~2w wide
function stroke(c, w, k = 1, color = '#1d1a17') {
  c.save(); c.fillStyle = color;
  c.beginPath(); c.moveTo(-w, -w * 0.05); c.bezierCurveTo(-w * 0.9, w * 0.55, -w * 0.2, w * 0.45, w, -w * 0.45); c.bezierCurveTo(-w * 0.1, w * 0.18, -w * 0.75, w * 0.32, -w, -w * 0.05); c.closePath();
  c.clip(); c.fillRect(-w * 1.1, -w, w * 2.2 * clamp(k), w * 2); c.restore();
}
function sketchSheet(c, k, i) {
  c.fillStyle = '#fbf7ec'; c.fillRect(-90, -70, 180, 140); c.strokeStyle = '#1d1a17'; c.lineWidth = 4;
  if (i === 0) { c.beginPath(); for (let j = 0; j < 5; j++) { const a = j * 4 * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); } c.closePath(); c.stroke(); }
  else if (i === 1) { for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(-50, j * 20); c.lineTo(50, j * 20 - 10); c.stroke(); } }
  else if (i === 2) { c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-36, 0); c.lineTo(36, 0); c.stroke(); }
  else if (i === 3) { c.beginPath(); c.moveTo(-50, 30); c.lineTo(0, -35); c.lineTo(50, 30); c.stroke(); }
  else if (i === 4) { c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(0, -60, 50, 0); c.quadraticCurveTo(0, 60, -50, 0); c.stroke(); }
  else stroke(c, 55);
}

export const scenes = [
  { // 0.04 "The Nike swoosh cost $35." — the hook montage
    start: 0, title: 'The Nike Swoosh',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a sneaker with the mark
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.08, 1.02, tween(u, 0, 0.4, ease.outCubic)), W / 2, 600);
        v.cutout(ctx, W / 2, 820, { w: 820, h: 440, at: -0.1, enter: 'slap', border: 12, rot: -0.05 }, c => { k.sneaker(c, 0, 0, 2.6, '#f4f1ea'); c.save(); c.translate(0, 10); stroke(c, 150); c.restore(); });
        S.fx.impact(ctx, u, 0, W / 2, 800, { r: 320, color: v.VP.ink });
      } },
      { at: 'swoosh', trans: 'flashcut', draw(ctx, u, S) { // archive film: the sketchbook
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); stroke(c, 230, clamp(u / 0.4)); c.restore(); }, { tone: 'sepia', label: 'PORTLAND · 1971' });
      } },
      { at: 'cost', trans: 'slam', draw(ctx, u, S) { // $35
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 760, 0, 35, tween(u, 0, 0.6), { size: 300, prefix: '$', label: 'for the logo' });
      } },
      { at: 1.7, trans: 'whipup', draw(ctx, u, S) { // the invoice, under a magnifying glass
        const { W, v } = S;
        const inv = c => { v.board(c, 'cream'); v.clipping(c, W / 2, 760, 760, 500, { kind: 'ledger', headline: 'INVOICE', headSize: 56, textSize: 34, lines: ['logo design ...... 17.5 h', 'rate ............. $2/h', 'TOTAL ............ $35.00'], hiLine: 2, hiK: 1, rot: -0.03 }); };
        inv(ctx);
        v.lens(ctx, 640, 840, 150, 1.8, inv, { k: tween(u, 0.1, 0.35), sx: 600, sy: 880, angle: 0.8 });
      } },
      { at: 2.55, trans: 'seal', draw(ctx, u, S) { // PAID
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 760, { w: 760, h: 420, border: 12, rot: 0.03 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-360, -190, 720, 380); stroke(c, 260); });
        k.stamp(ctx, 'PAID $35', W / 2, 1040, 70, tween(u, 0.1, 0.4), -0.12, v.VP.red);
      } },
    ],
  },
  { // 4.12 "1971, Portland, Oregon."
    start: 4.0, title: 'Portland, Oregon · 1971',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1971');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1950, 1971, tween(u, yr - 0.1, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'Portland', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, or = S.at('Oregon');
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-121.5, 44.6], span: 8, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: PORTLAND, name: 'Portland', k: tween(u, 0, 0.35), dy: -60 }] });
        v.headline(ctx, '*Oregon*', W / 2, 1000, 90, { at: or, font: v.FONT.head });
      } },
    ],
  },
  { // 7.60 "Phil Knight is teaching accounting at Portland State University."
    start: 7.45, title: 'Phil Knight', trans: 'stack', source: 'Portland State University',
    draw(ctx, u, S) {
      const { k, W, v } = S, ph = S.at('Phil'), ac = S.at('accounting'), un = S.at('University');
      v.board(ctx, 'kraft');
      k.rect(ctx, 380, 200, 560, 380, '#2f3a33', k.P.brown, 10);
      ctx.font = '700 48px Caveat'; ctx.fillStyle = '#f4f1ea'; ctx.textAlign = 'left'; ctx.fillText('ACCOUNTING 101', 420, 270);
      ctx.font = '700 36px Caveat'; ['assets   = 1,200', 'debts    =   450', 'equity   =   750'].forEach((l, i) => ctx.fillText(l, 430, 340 + i * 60));
      v.cutout(ctx, 260, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...KNIGHT, s: 2.0, armF: [lerp(0.4, 2.0, tween(u, ac, ac + 0.4)), 0.4], look: 0.3 }));
      v.label(ctx, 'PHIL KNIGHT', 300, 200, 260, 420, tween(u, ph, ph + 0.4), { size: 30 });
      v.label(ctx, 'PORTLAND STATE UNIVERSITY', 680, 860, 660, 600, tween(u, un - 0.4, un + 0.1), { mono: true, size: 24, color: v.VP.red });
    },
  },
  { // 11.24 "His shoe company needs a logo, fast."
    start: 11.1, title: 'A Logo, Fast', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, lo = S.at('logo'), fa = S.at('fast');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 560, { w: 820, h: 440, at: 0, enter: 'drop', border: 12 }, c => k.sneaker(c, 0, 0, 2.6, '#f4f1ea'));
      v.cutout(ctx, W / 2 + 40, 520, { w: 260, h: 160, at: lo - 0.1, enter: 'pop', border: 0, jitter: 0.6 }, c => { c.strokeStyle = v.VP.red; c.lineWidth = 6; c.setLineDash([16, 12]); c.strokeRect(-110, -60, 220, 120); c.setLineDash([]); c.font = '400 54px ArchivoBlack'; c.fillStyle = v.VP.red; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOGO?', 0, 4); });
      v.headline(ctx, 'Needs a logo, *fast*', W / 2, 1000, 72, { at: fa - 0.3, font: v.FONT.head });
    },
  },
  { // 14.62 "He hires a graphic design student, Carolyn Davidson."
    start: 14.35, title: 'Carolyn Davidson', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, gr = S.at('graphic'), ca = S.at('Carolyn');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 520, 600, 780, { rot: -0.03, caption: 'Carolyn Davidson', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...CAROLYN, s: 2.5, armF: [1.4, 0.4], hold: cc => k.quill(cc, 0, -6, 0.6, -0.4), mood: 'happy' }); });
      v.label(ctx, 'GRAPHIC DESIGN STUDENT', W / 2, 1010, W / 2, 900, tween(u, gr, gr + 0.4), { mono: true, size: 28, color: v.VP.red });
      v.highlight(ctx, 280, 925, 440, 50, tween(u, ca, ca + 0.4));
    },
  },
  { // 18.38 "She sketches idea after idea. One looks like motion, a simple curved stroke."
    start: 18.1, title: 'Idea After Idea',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cork');
        for (let i = 0; i < 9; i++) { const at = 0.1 + i * 0.25; if (u < at) continue; v.cutout(ctx, 180 + (i % 3) * 300, 300 + Math.floor(i / 3) * 280, { w: 210, h: 170, at, enter: 'slap', border: 8, rot: ((i * 5) % 7 - 3) * 0.05 }, c => sketchSheet(c, k, i % 5)); if (u > at + 0.2) v.pin(ctx, 180 + (i % 3) * 300, 225 + Math.floor(i / 3) * 280, v.VP.red, 10); }
        v.headline(ctx, 'Idea after *idea*', W / 2, 1060, 66, { at: 1.4, font: v.FONT.head });
      } },
      { at: 'One', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, mo = S.at('motion');
        const wall = c => { v.board(c, 'cork'); for (let i = 0; i < 6; i++) v.cutout(c, 180 + (i % 3) * 300, 380 + Math.floor(i / 3) * 360, { w: 230, h: 190, border: 8, rot: ((i * 5) % 7 - 3) * 0.05 }, cc => sketchSheet(cc, k, i)); };
        wall(ctx);
        v.lens(ctx, 780, 740, 190, 2.0, wall, { k: tween(u, 0.1, 0.4), sx: 780, sy: 740, angle: 2.4 });
        v.label(ctx, 'MOTION', 300, 1000, 640, 780, tween(u, mo, mo + 0.4), { color: v.VP.red, mono: true, size: 32 });
      } },
      { at: 'simple', trans: 'whipup', draw(ctx, u, S) {
        const { W, v } = S, st = S.at('stroke');
        v.board(ctx, 'cream');
        ctx.save(); ctx.translate(W / 2, 540); stroke(ctx, 360, tween(u, 0.05, 0.9)); ctx.restore();
        v.headline(ctx, 'A simple *curved stroke*', W / 2, 960, 66, { at: st - 0.4, font: v.FONT.head });
      } },
    ],
  },
  { // 24.84 "Knight's reaction? I don't love it, but maybe it will grow on me."
    start: 24.7, title: "Knight's Reaction", source: 'Phil Knight, as quoted by Nike',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, lo = S.at('love');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 260, 1080, { w: 400, h: 760, ox: 200, oy: 740, border: 12 }, c => k.figure(c, 0, 0, { ...KNIGHT, s: 2.0, armF: [0.6, 0.4], mood: u > lo ? 'sad' : 'calm', look: 0.4 }));
        v.clipping(ctx, 700, 520, 460, 520, { kind: 'news', masthead: 'His verdict', date: '1971', headline: '“I don’t\nlove it…”', headSize: 52, textSize: 28, lines: ['…but maybe it', 'will grow on me.'], hiLine: 0, hiK: 0, rot: 0.04, at: lo - 0.5, enter: 'slap' });
      } },
      { at: 'maybe', trans: 'zoom', draw(ctx, u, S) {
        const { W, v } = S, gr = S.at('grow');
        v.board(ctx, 'grid');
        ctx.save(); ctx.translate(W / 2, 560); const z = lerp(0.4, 1.3, tween(u, gr - 0.2, gr + 0.8, ease.outBack)); ctx.scale(z, z); stroke(ctx, 300); ctx.restore();
        v.headline(ctx, '…maybe it will *grow on me*', W / 2, 1000, 60, { at: gr - 0.3, font: v.FONT.head, maxW: 880 });
      } },
    ],
  },
  { // 30.36 "She sends him a bill for $35."
    start: 30.1, title: 'The Bill: $35', trans: 'flashcut', source: 'Nike company history',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('bill');
      v.board(ctx, 'cream');
      v.clipping(ctx, W / 2, 520, 780, 640, { kind: 'ledger', headline: 'INVOICE · C. DAVIDSON', headSize: 44, textSize: 36, lines: ['logo design ...... 17.5 h', 'rate ............. $2/h', 'TOTAL ............ $35.00'], hiLine: 2, hiK: tween(u, bi, bi + 0.6), rot: -0.02, at: 0, enter: 'drop' });
      v.counter(ctx, W / 2, 1000, 0, 35, tween(u, bi, bi + 0.6), { size: 120, prefix: '$' });
    },
  },
  { // 33.00 "The swoosh goes on the shoes. The company becomes Nike, one of the biggest sports brands on Earth."
    start: 32.9, title: 'On the Shoes',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, sh = S.at('shoes');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 600, { w: 820, h: 440, border: 12 }, c => { k.sneaker(c, 0, 0, 2.6, '#f4f1ea'); const q = tween(u, sh - 0.5, sh, ease.outBack); if (q > 0) { c.save(); c.translate(0, 10 - (1 - q) * 300); c.rotate((1 - q) * 0.4); stroke(c, 150, 1, '#c4371f'); c.restore(); } });
        if (u > sh) S.fx.impact(ctx, u, sh, W / 2, 610, { r: 200, color: v.VP.ink });
      } },
      { at: 'company', trans: 'seal', draw(ctx, u, S) {
        const { W, v } = S, ni = S.at('Nike');
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, ni, 0.06, 0.4, W / 2, 520);
        v.headline(ctx, '*NIKE*', W / 2, 520, 200, { at: ni - 0.2, font: v.FONT.block, color: '#fbf7ec' });
        v.label(ctx, 'FORMERLY BLUE RIBBON SPORTS', W / 2, 820, W / 2, 640, tween(u, ni, ni + 0.5), { color: v.VP.hi, mono: true, size: 26 });
      } },
      { at: 'biggest', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { k, W, H, v } = S;
        const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [10, 20], span: 300, detail: '110m', t: S.t, cities: [{ at: PORTLAND, name: 'Portland', k: tween(u, 0, 0.3) }] });
        [[-74, 40.7], [139.7, 35.7], [-46.6, -23.5], [77.2, 28.6], [-0.1, 51.5], [28.0, -26.2], [121.5, 31.2], [151.2, -33.9]].forEach((p, i) => { const q = tween(u, 0.2 + i * 0.1, 0.5 + i * 0.1, ease.outBack); if (q > 0) { const [x, y] = pr(p); ctx.save(); ctx.translate(x, y); ctx.scale(q * 0.35, q * 0.35); stroke(ctx, 90, 1, '#c4371f'); ctx.restore(); } });
      } },
    ],
  },
  { // 40.96 "In 1983, Knight surprises her with a gold swoosh ring with a diamond and shares of Nike stock."
    start: 40.6, title: 'A Gift · 1983', source: 'Nike company history',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1983');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1970, 1990, tween(u, 0, 0.5), [{ y: 1971, text: 'the sketch', k: tween(u, 0.1, 0.3) }, { y: 1983, text: 'the gift', k: tween(u, yr, yr + 0.3), color: v.VP.red }], { step: 2 });
      } },
      { at: 'gold', trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, di = S.at('diamond');
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 540, u, { color: '#ffd43b', alpha: 0.18 });
        v.cutout(ctx, W / 2, 560, { w: 520, h: 520, at: 0, enter: 'pop', border: 12 }, c => { c.beginPath(); c.arc(0, 40, 170, 0, TAU); c.lineWidth = 40; c.strokeStyle = '#c9a227'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ffe07a'; c.stroke(); c.save(); c.translate(0, -150); stroke(c, 110, 1, '#c9a227'); c.restore(); if (u > di - 0.2) { c.beginPath(); c.moveTo(60, -160); c.lineTo(85, -185); c.lineTo(110, -160); c.lineTo(85, -130); c.closePath(); c.fillStyle = '#e8f4ff'; c.fill(); c.strokeStyle = '#1d1a17'; c.lineWidth = 3; c.stroke(); } });
        if (u > di) S.fx.burst(ctx, u, di, W / 2 + 85, 410, { kind: 'stars', n: 10 });
        v.label(ctx, 'GOLD + A DIAMOND', W / 2, 1000, W / 2, 840, tween(u, di, di + 0.4), { color: v.VP.hi, mono: true, size: 30 });
      } },
      { at: 'shares', trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 540, 780, 600, { kind: 'pamphlet', masthead: 'Nike, Inc.', date: '1983', headline: 'Stock\nCertificate', headSize: 70, textSize: 32, lines: ['Carolyn Davidson', 'shares of common stock'], hiLine: 0, hiK: tween(u, 0.2, 0.7), rot: -0.02, at: 0, enter: 'slap' });
        v.counter(ctx, W / 2, 980, 0, 500, tween(u, 0.1, 0.8), { size: 110, label: 'shares of Nike stock' });
      } },
    ],
  },
  { // 47.62 "A $35 sketch, now one of the most famous logos ever."
    start: 47.5, title: 'A $35 Sketch',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, v } = S, sk = S.at('sketch');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0, label: '1971: A $35 SKETCH', draw: (c, w, h) => { c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.strokeStyle = '#1d1a17'; stroke(c, 160); } },
          { at: sk, label: 'TODAY: A FAMOUS LOGO', draw: (c, w, h) => { c.fillStyle = '#1d1a17'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); stroke(c, 200, 1, '#fbf7ec'); } },
        ], { gap: 22 });
      } },
      { at: 'famous', trans: 'filmroll', draw(ctx, u, S) {
        const { k, v } = S;
        v.board(ctx, 'lapis');
        const frames = [(c, w, h) => { c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); stroke(c, 120); }, (c, w, h) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.6); k.sneaker(c, 0, 0, 1.2, '#f4f1ea'); stroke(c, 70); }, (c, w, h) => { c.fillStyle = '#1d1a17'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); stroke(c, 120, 1, '#fbf7ec'); }];
        v.filmstrip(ctx, frames, { y: 330, h: 300, speed: 380, label: 'ONE OF THE MOST FAMOUS LOGOS' });
        v.filmstrip(ctx, [...frames].reverse(), { y: 790, h: 300, speed: -340, at: 0.1 });
      } },
    ],
  },
  { // 54.12 outro
    start: 53.9, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 420, h: 240, at: 0.6, enter: 'up', border: 10 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-190, -100, 380, 200); stroke(c, 140); });
    },
  },
];

export const sfx = [
  { t: 0.04, type: 'slam', gain: 0.4 }, { t: 0.9, type: 'counter', gain: 0.45 }, { t: 1.8, type: 'zoom', gain: 0.25 }, { t: 2.65, type: 'stamp', gain: 0.45 },
  { t: 4.3, type: 'counter', gain: 0.4 }, { t: 5.9, type: 'pin', gain: 0.4 },
  { t: 7.9, type: 'pin', gain: 0.35 }, { t: 8.7, type: 'pen', gain: 0.3 }, { t: 9.8, type: 'marker', gain: 0.35 },
  { t: 12.5, type: 'pop', gain: 0.35 }, { t: 13.3, type: 'tick', gain: 0.4 }, { t: 13.6, type: 'tick', gain: 0.4 },
  { t: 15.2, type: 'marker', gain: 0.35 }, { t: 16.7, type: 'marker', gain: 0.35 },
  ...Array.from({ length: 9 }, (_, i) => ({ t: +(18.25 + i * 0.25).toFixed(2), type: 'paper', gain: 0.22 })), { t: 21.6, type: 'zoom', gain: 0.3 }, { t: 23.0, type: 'pen', gain: 0.4 },
  { t: 26.5, type: 'buzzer', gain: 0.25 }, { t: 28.8, type: 'sparkle', gain: 0.35 },
  { t: 31.2, type: 'counter', gain: 0.45 },
  { t: 33.8, type: 'slam', gain: 0.45 }, { t: 36.4, type: 'hit', gain: 0.4 }, { t: 38.0, type: 'whoosh', gain: 0.3 },
  { t: 41.0, type: 'counter', gain: 0.3 }, { t: 43.4, type: 'sparkle', gain: 0.45 }, { t: 45.0, type: 'ding', gain: 0.4 }, { t: 46.4, type: 'counter', gain: 0.4 },
  { t: 49.3, type: 'pin', gain: 0.35 }, { t: 51.6, type: 'whoosh', gain: 0.3 },
  { t: 54.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 108, root: 'E', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 4.0, mood: 'intro' }, { from: 4.0, to: 24.7, mood: 'groove' }, { from: 24.7, to: 30.1, mood: 'tense' },
    { from: 30.1, to: 40.6, mood: 'drive' }, { from: 40.6, to: 53.9, mood: 'triumph' }, { from: 53.9, to: 58.5, mood: 'end' },
  ],
};
