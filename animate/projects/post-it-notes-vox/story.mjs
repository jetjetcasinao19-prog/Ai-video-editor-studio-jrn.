// "How Post-it Notes Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short in ../post-it-notes/: same voice and word timings). Spencer Silver and
// Art Fry stay Ottoman miniatures; the story is told on the Vox desk: a strength
// chart that comes out backwards, a note that peels and sticks, a falling
// bookmark under a magnifying glass, the 1977 test-market clipping, a map of
// Boise, a counter, a map of America.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Spencer Silver found the weak, reusable
// adhesive at 3M in 1968; Art Fry had the bookmark idea in church in 1974; 3M
// test-marketed "Press 'n Peel" pads in four cities in 1977 and it flopped; the
// 1978 "Boise Blitz" handed out free samples and about 90% of people who tried
// them said they would buy them; national launch as Post-it Notes in 1980
// (3M company history; Smithsonian Magazine).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Post-it Notes Started',
  slug: 'post-it-notes-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 54.4,
  voice: 'voice.mp3',
  seed: 31,
  captionChars: 18,
  hook: { text: 'This glue was a *FAILURE*', label: 'POST-IT NOTES' },
  brandKit: '',
  outro: { at: 52.1 },
};

const YEL = '#f4d63e';
const SILVER = { robe: '#3d8458', robeP: 'cintamani', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c4371f', hat: 'turban', hatColor: '#20408f', glasses: true, mustache: false };
const FRY = { robe: '#3f68bd', robeP: 'flowers', robePc: '#f7eed6', inner: '#e9be6e', sash: '#c4371f', hat: 'turban', hatColor: '#c4371f', mustache: true, beard: 'none' };
const BOISE = [-116.2, 43.62], STPAUL = [-93.09, 44.95];
// a wooden desk seen from above, with notes stuck on it (n of them visible by k)
function desk(c, k, w, h, n, seed = 3) {
  const P = k.P;
  c.fillStyle = '#9a6a3a'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(60,35,15,0.35)'; c.lineWidth = 2; for (let y = 20; y < h; y += 38) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y + 4); c.stroke(); }
  k.openBook(c, w * 0.3, h * 0.42, w * 0.36, h * 0.3, { cover: P.lapis });
  k.jar(c, w * 0.78, h * 0.5, 0.9, 'GLUE');
  for (let i = 0; i < n; i++) { const a = (i * 2.399 + seed) % TAU, r = (i * 53 % 100) / 100; k.stickyNote(c, w / 2 + Math.cos(a) * w * 0.38 * r, h / 2 + Math.sin(a) * h * 0.38 * r, 90, (i % 5 - 2) * 0.12, 0.3, [YEL, '#f7a8b8', '#9fd8e8', '#b8e08a'][i % 4]); }
}

export const scenes = [
  { // 0.02 "This glue was a failure." — the hook montage
    start: 0, title: 'Post-it Notes',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a Post-it note slaps onto the desk
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 760);
        v.cutout(ctx, W / 2, 760, { w: 560, h: 560, at: -0.1, enter: 'slap', border: 12, rot: -0.06 }, c => k.stickyNote(c, 0, 0, 500, 0, 0.5, YEL));
        S.fx.impact(ctx, u, 0, W / 2, 760, { r: 290, color: v.VP.ink });
      } },
      { at: 'glue', trans: 'flashcut', draw(ctx, u, S) { // archive film: the 3M lab
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8916a'; c.fillRect(0, h * 0.7, w, h * 0.3); k.alembic(c, w * 0.35, h * 0.72, 2.2, S.t, 1, P.goldLight); k.jar(c, w * 0.72, h * 0.72, 1.6, 'GLUE'); }, { tone: 'sepia', label: '3M LAB · 1968' });
      } },
      { at: 'failure', trans: 'slam', draw(ctx, u, S) { // the jar, stamped FAILURE
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 800);
        v.cutout(ctx, W / 2, 1000, { w: 420, h: 460, ox: 210, oy: 420, border: 12 }, c => k.jar(c, 0, 0, 2.3, 'GLUE'));
        k.stamp(ctx, 'FAILURE', W / 2, 780, 78, tween(u, 0.08, 0.4), -0.2, v.VP.red);
      } },
    ],
  },
  { // 2.28 "Now it's on desks everywhere."
    start: 2.2, title: 'On Every Desk', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ev = S.at('everywhere');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 500, 820, 700, { rot: 0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => desk(c, k, w, h, Math.floor(clamp((u - 0.1) / 1.8) * 22)));
      v.headline(ctx, 'On desks *everywhere*', W / 2, 1010, 70, { at: ev - 0.1, font: v.FONT.head });
    },
  },
  { // 4.68 "A 3M scientist, Spencer Silver, tries to make a super strong glue."
    start: 4.55, title: '3M · 1968', source: '3M company history',
    shots: [
      { trans: 'slide', draw(ctx, u, S) {
        const { k, P, W, v } = S, sp = S.at('Spencer');
        v.board(ctx, 'cream');
        S.cam(lerp(1.0, 1.08, tween(u, 0, 3.4)), W / 2, 600);
        v.photo(ctx, 430, 560, 560, 780, { rot: -0.03, caption: 'Spencer Silver, 3M' }, (c, w, h) => { c.fillStyle = '#e2d9c2'; c.fillRect(0, 0, w, h); k.alembic(c, w * 0.78, h * 0.8, 1.3, S.t, 1); k.figure(c, w * 0.4, h - 20, { ...SILVER, s: 2.0, armF: [1.2, 0.6], look: 0.4 }); });
        v.label(ctx, 'SPENCER SILVER', 720, 220, 470, 330, tween(u, sp, sp + 0.6), { size: 30 });
        v.counter(ctx, 790, 960, 1940, 1968, tween(u, 0.1, 0.8), { size: 96, comma: false, label: '3M · St. Paul' });
      } },
      { at: 'super', trans: 'slam', draw(ctx, u, S) { // the goal: a SUPER strong glue
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.bars(ctx, 140, 260, 680, 600, [0.95], ['GOAL'], tween(u, 0, 0.5), { valueText: () => 'SUPER STRONG' });
        v.headline(ctx, 'Goal: *super strong*', W / 2, 150, 70, { at: 0.05, font: v.FONT.head });
      } },
    ],
  },
  { // 9.72 "He makes the opposite."
    start: 9.6, title: 'The Opposite', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, op = S.at('opposite');
      S.fx.shake(ctx, u, op + 0.2, 8, 0.35);
      v.board(ctx, 'grid');
      v.bars(ctx, 140, 260, 680, 600, [0.95, 0.07], ['GOAL', 'RESULT'], tween(u, 0, op + 0.3), { focus: 1, valueText: (v, i) => ['SUPER STRONG', 'BARELY'][i] });
      v.headline(ctx, 'The *opposite*', W / 2, 150, 76, { at: op, font: v.FONT.head, color: v.VP.red });
    },
  },
  { // 11.18 "A glue so weak it peels off and sticks again."
    start: 11.05, title: 'Weak, But Sticky', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, W, v } = S, pe = S.at('peels'), st = S.at('sticks');
      v.board(ctx, 'kraft');
      const off = tween(u, pe - 0.1, pe + 0.4, ease.outCubic) * (1 - tween(u, st - 0.1, st + 0.3, ease.outBack));
      v.cutout(ctx, W / 2, 640, { w: 560, h: 460, border: 10, rot: -0.02 }, c => k.openBook(c, 0, 0, 500, 380, { cover: k.P.vermDark }));
      v.cutout(ctx, W / 2 + 120, 560 - off * 220, { w: 260, h: 260, border: 9, rot: 0.08 + off * 0.4, lift: off * 1.2 }, c => k.stickyNote(c, 0, 0, 230, 0, off * 0.8, YEL));
      v.label(ctx, 'PEELS OFF', 240, 230, 560, 340, tween(u, pe, pe + 0.4), { mono: true, size: 30, color: v.VP.red });
      v.label(ctx, 'STICKS AGAIN', 660, 1000, 600, 640, tween(u, st, st + 0.4), { mono: true, size: 30, color: v.VP.blue });
      v.headline(ctx, 'A *weak* glue', W / 2, 150, 72, { at: S.at('weak'), font: v.FONT.head });
    },
  },
  { // 15.14 "Years later, his co-worker Art Fry is singing in his church choir."
    start: 15.0, title: 'Art Fry · 1974',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yl = S.at('later');
        v.board(ctx, 'grid');
        S.cam(lerp(1.0, 1.25, tween(u, yl, yl + 1.0)), lerp(W / 2, 700, tween(u, yl, yl + 1.0)), 560);
        v.timeline(ctx, 100, 600, 800, 1966, 1976, tween(u, 0, 0.4), [{ y: 1968, text: 'the glue', k: tween(u, 0.05, 0.3) }, { y: 1974, text: 'the idea', k: tween(u, yl, yl + 0.4), color: v.VP.red }], { step: 1 });
      } },
      { at: 'Art', trans: 'stack', draw(ctx, u, S) { // Art Fry in the choir
        const { k, P, W, H, v } = S, ch = S.at('choir');
        v.dolly(ctx, [
          { z: 3, blur: 3, draw: c => { c.fillStyle = P.lapisDeep; c.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 5; i++) k.arch(c, 60 + i * 200, 120, 160, 520, P.lapis); } },
          { z: 1, draw: c => {
            for (let i = 0; i < 4; i++) v.cutout(c, 120 + i * 230, 1040, { w: 230, h: 460, ox: 115, oy: 440, border: 8 }, cc => k.figure(cc, 0, 0, { robe: ['#5a3b26', '#26221e', '#8f6c14', '#2f4a6b'][i], inner: '#f7eed6', hat: 'cap', hatColor: '#26221e', s: 1.3, armF: [1.2, 1.2], mood: 'happy' }));
            v.cutout(c, W / 2, 1080, { w: 420, h: 780, ox: 210, oy: 760, border: 12 }, cc => k.figure(cc, 0, 0, { ...FRY, s: 2.1, armF: [1.3, 1.3], hold: c3 => k.openBook(c3, 0, -10, 120, 80, { notes: true }), mood: 'happy', look: 0.2 }));
          } },
          { z: 0.6, blur: 3, draw: c => { for (let i = 0; i < 6; i++) k.musicNote(c, 80 + i * 170, 220 + (i % 2) * 120 - ((u * 60) % 120), 50); } },
        ], { from: [W / 2, H / 2, 1.0], to: [W / 2, H / 2 - 30, 1.1], a: 0, b: 3 });
        v.label(ctx, 'ART FRY, 3M', 760, 240, 560, 420, tween(u, 0.1, 0.6), { size: 30 });
        v.highlight(ctx, 330, 980, 360, 54, tween(u, ch - 0.6, ch));
      } },
    ],
  },
  { // 19.68 "His bookmarks keep falling out of his hymn book."
    start: 19.55, title: 'Falling Bookmarks', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fa = S.at('falling');
      const page = c => {
        v.board(c, 'cream');
        v.cutout(c, W / 2, 470, { w: 720, h: 460, border: 10 }, cc => k.openBook(cc, 0, 0, 660, 400, { notes: true, cover: P.vermDark }));
        const slips = [[300, 0], [420, 0.25], [560, 0.5], [660, 0.8]];
        slips.forEach(([x, d], i) => {
          const q = u - (fa - 0.25 + d); let y = 330, r = 0;
          if (q > 0) { y = 330 + q * q * 460 + q * 160; r = Math.sin(q * 7 + x) * 0.6 + q * 0.8; }
          if (y > 1150) return;
          c.save(); c.translate(x + (q > 0 ? Math.sin(q * 5 + x) * 60 : 0), y); c.rotate(r); k.rect(c, -16, -90, 32, 180, [P.verm, P.lapisLight, P.green, P.ochre][i], P.ink, 1.5); c.restore();
        });
      };
      page(ctx);
      v.lens(ctx, 300, 840, 150, 1.8, page, { k: tween(u, fa, fa + 0.3), sx: 340, sy: 700, angle: 2.4 });
      v.arrow(ctx, 860, 420, 760, 800, tween(u, fa + 0.2, fa + 0.6), v.VP.red, 9, -0.3);
      v.headline(ctx, 'Bookmarks keep *falling*', W / 2, 1010, 62, { at: fa, font: v.FONT.head });
    },
  },
  { // 22.50 "Then it clicks."
    start: 22.4, title: 'Then It Clicks', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, cl = S.at('clicks');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 560, u, { color: v.VP.hi, alpha: 0.18 });
      v.cutout(ctx, W / 2, 560, { w: 640, h: 420, border: 10 }, c => k.openBook(c, 0, 0, 600, 360, { notes: true, cover: P.vermDark }));
      v.cutout(ctx, W / 2 + 150, 420, { w: 200, h: 200, at: cl, enter: 'slap', border: 8, rot: 0.1 }, c => k.stickyNote(c, 0, 0, 170, 0, 0.3, YEL));
      S.fx.rings(ctx, u, cl + 0.1, W / 2 + 150, 420, { color: v.VP.hi });
      v.headline(ctx, 'It *clicks*', W / 2, 960, 100, { at: cl, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 24.24 "What if the bookmark could stick?"
    start: 24.1, title: 'What If?', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, P, v } = S, st = S.at('stick');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0.1, label: 'PAPER BOOKMARK', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.openBook(c, w / 2, h * 0.45, w * 0.6, h * 0.55, { notes: true }); const q = clamp((u - 0.6) / 1.4); k.rect(c, w * 0.62, h * 0.2 + q * h * 0.7, 26, 120, P.verm, P.ink, 1.5); v.cross(c, w * 0.85, h * 0.3, 60, tween(u, 1.4, 1.8)); } },
        { at: st - 0.5, label: 'STICKY BOOKMARK', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.openBook(c, w / 2, h * 0.45, w * 0.6, h * 0.55, { notes: true }); k.stickyNote(c, w * 0.66, h * 0.22, 90, 0.1, 0.2, YEL); v.circle(c, w * 0.66, h * 0.22, 80, 80, tween(u, st, st + 0.5), v.VP.red, 7); } },
      ], { gap: 22 });
    },
  },
  { // 27.86 "3M tests the sticky pads as Press 'n Peel."
    start: 27.75, title: "Press 'n Peel · 1977", trans: 'slide', source: '3M company history',
    draw(ctx, u, S) {
      const { k, W, v } = S, pr = S.at('Press'), te = S.at('tests');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 3.4)), W / 2, 520);
      v.clipping(ctx, W / 2, 470, 760, 600, { kind: 'news', masthead: 'Test Market Report', date: '1977 · FOUR U.S. CITIES', headline: "Press 'n Peel", headSize: 72, textSize: 30,
        lines: ['3M sticky note pads,', 'tested in four cities.', 'Sales: weak.'], hiLine: 0, hiK: tween(u, te, te + 0.5), circleLine: 2, circleK: tween(u, pr + 0.6, pr + 1.2), rot: -0.02, at: 0, enter: 'drop' });
      v.cutout(ctx, 790, 1000, { w: 240, h: 240, at: pr, enter: 'pop', border: 9, rot: 0.1 }, c => k.notePad(c, 0, 0, 180, 6, YEL));
    },
  },
  { // 31.46 "It flops."
    start: 31.35, title: 'It Flops', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, fl = S.at('flops');
      S.fx.shake(ctx, u, fl + 0.1, 10, 0.4);
      v.board(ctx, 'grid');
      v.line(ctx, 130, 260, 700, 560, [[0, 0.2], [0.35, 0.32], [0.6, 0.18], [1, 0.04]], tween(u, 0, fl + 0.3), { xLabels: [[0, 'LAUNCH'], [1, 'WEEKS LATER']] });
      k_stamp(S, ctx, 'FLOP', 720, 360, tween(u, fl, fl + 0.3));
    },
  },
  { // 32.84 "But 3M doesn't quit."
    start: 32.75, title: "3M Doesn't Quit", trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, qu = S.at('quit');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 300, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...SILVER, s: 2.0, face: 1, armF: [2.4, 0.4], mood: 'happy' }));
      v.cutout(ctx, 680, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0.12, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...FRY, s: 2.0, face: -1, armF: [0.4, 2.4], mood: 'happy' }));
      v.headline(ctx, "3M doesn't *quit*", W / 2, 170, 78, { at: qu - 0.3, font: v.FONT.head });
    },
  },
  { // 35.08 "In 1978, they flood Boise, Idaho with free samples."
    start: 34.95, title: 'Boise, Idaho · 1978',
    shots: [
      { trans: 'swipe', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1978');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 470, 1977, 1978, tween(u, yr - 0.3, yr + 0.4), { size: 190, comma: false, label: 'the Boise Blitz' });
      } },
      { at: 'flood', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) { // free samples rain on Boise
        const { k, W, H, v } = S, bo = S.at('Boise'), fr = S.at('free');
        S.cam(lerp(1.15, 1.0, tween(u, 0, 1.0, ease.outCubic)), W / 2, H / 2);
        const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-114, 44.5], span: 20, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: BOISE, name: 'Boise, Idaho', k: tween(u, bo - 0.2, bo + 0.3), dy: -64 }] });
        const [bx, by] = pr(BOISE);
        for (let i = 0; i < 14; i++) { const d = i * 0.09, q = u - d; if (q < 0) continue; const tx = bx + ((i * 97) % 380) - 190, ty = by + ((i * 53) % 200) - 60, y = lerp(-120, ty, ease.outBounce(clamp(q / 0.7))); v.cutout(ctx, tx, y, { w: 110, h: 110, border: 6, rot: (i % 5 - 2) * 0.15, jitter: 0.6 }, c => k.stickyNote(c, 0, 0, 90, 0, 0.3, [YEL, '#f7a8b8', '#9fd8e8'][i % 3])); }
        v.headline(ctx, '*Free* samples', W / 2, 1000, 72, { at: fr, font: v.FONT.head });
      } },
    ],
  },
  { // 39.50 "People love them."
    start: 39.4, title: 'People Love Them', trans: 'stack', source: 'Fortune; 3M company history',
    draw(ctx, u, S) {
      const { k, W, v } = S, lv = S.at('love');
      v.board(ctx, 'cork');
      for (let i = 0; i < 5; i++) v.cutout(ctx, 110 + i * 190, 1070, { w: 220, h: 440, ox: 110, oy: 420, at: i * 0.08, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { robe: ['#c4371f', '#20408f', '#3d8458', '#8f6c14', '#5a3b26'][i], inner: '#f7eed6', hat: i % 2 ? 'cap' : 'turban', hatColor: '#f7eed6', s: 1.25, armF: [lerp(0.3, 2.3, tween(u, lv, lv + 0.3)), 0.4], mood: 'happy' }));
      v.counter(ctx, W / 2, 360, 0, 90, tween(u, lv - 0.2, lv + 0.6), { size: 160, suffix: '%', label: 'said they would buy them' });
      S.fx.burst(ctx, u, lv + 0.2, W / 2, 520, { kind: 'hearts', n: 12 });
    },
  },
  { // 41.18 "Two years later, they hit stores across America as Post-it Notes."
    start: 41.05, title: 'Post-it Notes · 1980',
    shots: [
      { trans: 'push', source: 'Natural Earth', draw(ctx, u, S) { // a map of America lights up with stores
        const { W, H, v } = S, am = S.at('America'), st = S.at('stores');
        const cities = [[-74.0, 40.7, 'New York'], [-87.6, 41.9, 'Chicago'], [-118.2, 34.1, 'Los Angeles'], [-95.4, 29.8, 'Houston'], [-122.4, 37.8, 'San Francisco'], [-84.4, 33.7, 'Atlanta']];
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-97, 39], span: 58, detail: '110m', highlight: { 'United States of America': v.VP.hi },
          routes: cities.map(([lo, la], i) => ({ from: STPAUL, to: [lo, la], k: tween(u, st + i * 0.15, st + 0.8 + i * 0.15), bend: 0.2 })),
          cities: [{ at: STPAUL, name: '3M, St. Paul', k: tween(u, 0, 0.3) }, ...cities.map(([lo, la, n], i) => ({ at: [lo, la], name: n, k: tween(u, am - 0.4 + i * 0.12, am + i * 0.12) }))] });
        v.counter(ctx, W / 2, 1000, 1978, 1980, tween(u, 0, 0.6), { size: 100, comma: false });
      } },
      { at: 'Post', lead: 0.12, trans: 'seal', draw(ctx, u, S) { // the name
        const { k, W, v } = S;
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, 0.05, 0.06, 0.4, W / 2, 560);
        v.cutout(ctx, W / 2, 520, { w: 520, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.05 }, c => k.stickyNote(c, 0, 0, 470, 0, 0.4, YEL, 'Post-it\nNotes'));
        v.headline(ctx, '*Post-it Notes*', W / 2, 960, 92, { at: 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 45.26 "A failed glue turned desk icon."
    start: 45.15, title: 'Desk Icon',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, fd = S.at('failed');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 1000, { w: 420, h: 460, ox: 210, oy: 420, border: 12 }, c => k.jar(c, 0, 0, 2.3, 'GLUE'));
        k_stamp(S, ctx, 'FAILED', W / 2, 760, tween(u, fd, fd + 0.3));
        v.headline(ctx, 'A *failed* glue…', W / 2, 160, 74, { at: fd, font: v.FONT.head });
      } },
      { at: 'desk', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, ic = S.at('icon');
        v.board(ctx, 'kraft');
        v.photo(ctx, W / 2, 500, 820, 700, { rot: -0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => desk(c, k, w, h, 26, 9));
        v.headline(ctx, '…turned *desk icon*', W / 2, 1010, 72, { at: ic - 0.3, font: v.FONT.head });
      } },
    ],
  },
  { // 49.88 outro: "Every legend has a beginning."
    start: 49.75, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      for (let i = 0; i < 4; i++) v.cutout(ctx, 160 + i * 230, 1090, { w: 170, h: 170, at: 0.5 + i * 0.1, enter: 'slap', border: 8, rot: (i - 1.5) * 0.12 }, c => k.stickyNote(c, 0, 0, 140, 0, 0.3, [YEL, '#f7a8b8', '#9fd8e8', '#b8e08a'][i]));
    },
  },
];
function k_stamp(S, ctx, text, x, y, k) { S.k.stamp(ctx, text, x, y, 70, k, -0.2, S.VP.red); }

const pops = (from, n, gap, gain = 0.35) => Array.from({ length: n }, (_, i) => ({ t: +(from + i * gap).toFixed(3), type: 'pop', gain, pitch: 1 + (i % 4) * 0.12 }));
export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.3, type: 'stamp', gain: 0.5 },
  ...pops(2.5, 10, 0.17, 0.3), { t: 3.2, type: 'sparkle', gain: 0.3 },
  { t: 6.1, type: 'marker', gain: 0.4 }, { t: 5.0, type: 'counter', gain: 0.35 }, { t: 8.3, type: 'riser', gain: 0.25 },
  { t: 10.3, type: 'buzzer', gain: 0.35 },
  { t: 12.4, type: 'rip', gain: 0.35 }, { t: 13.4, type: 'pop', gain: 0.45 }, { t: 13.75, type: 'marker', gain: 0.35 },
  { t: 15.5, type: 'counter', gain: 0.35 }, { t: 17.6, type: 'strum', gain: 0.3 }, { t: 18.3, type: 'marker', gain: 0.35 },
  { t: 20.4, type: 'paper', gain: 0.4 }, { t: 20.9, type: 'flop', gain: 0.3 },
  { t: 23.0, type: 'ding', gain: 0.5 }, { t: 23.05, type: 'pop', gain: 0.5 },
  { t: 26.1, type: 'marker', gain: 0.45 }, { t: 25.0, type: 'scratch', gain: 0 },
  { t: 28.3, type: 'marker', gain: 0.35 }, { t: 29.9, type: 'pop', gain: 0.4 }, { t: 30.6, type: 'marker', gain: 0.4 },
  { t: 31.6, type: 'thud', gain: 0.5 }, { t: 31.7, type: 'stamp', gain: 0.45 },
  { t: 33.9, type: 'hit', gain: 0.4 },
  { t: 35.2, type: 'counter', gain: 0.45 }, ...pops(36.4, 10, 0.09, 0.28), { t: 36.9, type: 'pin', gain: 0.45 },
  { t: 39.8, type: 'applause', gain: 0.35 }, { t: 39.9, type: 'counter', gain: 0.4 },
  { t: 42.6, type: 'whoosh', gain: 0.3 }, { t: 43.4, type: 'pin', gain: 0.35 },
  { t: 46.4, type: 'stamp', gain: 0.45 }, { t: 48.7, type: 'sparkle', gain: 0.35 },
  { t: 50.3, type: 'strum', gain: 0.45 }, ...pops(50.3, 4, 0.1, 0.3),
].filter(s => s.gain > 0);

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 2.2, mood: 'intro' }, { from: 2.2, to: 9.6, mood: 'groove' }, { from: 9.6, to: 15.0, mood: 'sad' }, { from: 15.0, to: 22.4, mood: 'groove' },
    { from: 22.4, to: 31.3, mood: 'drive' }, { from: 31.3, to: 34.9, mood: 'tense' }, { from: 34.9, to: 49.7, mood: 'triumph' }, { from: 49.7, to: 54.4, mood: 'end' },
  ],
};
