// "The Army Under the Field" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). The 1974 farmers (work jackets and caps of
// their day), the archaeologists and the emperor (bead crown) stay Ottoman
// miniatures; the clay soldiers' faces really differ. The evidence is on the Vox
// desk: the map of Xi'an, the well shaft in a cut-away of the soil, the
// timeline of 2,000+ years, the counts, the heights.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in March 1974, during a drought, Yang Zhifa
// and his brothers were digging a well near Xi'an (Lintong) and found pieces of
// a life-size clay soldier; archaeologists recognised the find; the army had been
// buried for over 2,000 years (c. 210 BC); an estimated 8,000 soldiers plus
// horses and chariots were made for Qin Shi Huang, China's first emperor, to
// guard him after death; faces differ, and generals are the tallest figures
// (UNESCO; Emperor Qinshihuang's Mausoleum Site Museum).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Army Under the Field',
  slug: 'terracotta-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.6,
  voice: 'voice.mp3',
  seed: 71,
  captionChars: 18,
  hook: { text: 'Farmers dug up an *ARMY*', label: 'TERRACOTTA ARMY' },
  brandKit: '',
  outro: { at: 57.8 },
};

const CLAY = '#b08a6a', CLAY_D = '#8a6a50', SOIL = ['#a87a4a', '#8a6038', '#74502e', '#5e4026'];
const FARMER = i => ({ robe: ['#3a4a6a', '#4a5a5a', '#5a4a3a'][i % 3], robeP: 'stripes', robePc: '#2a3a5a', inner: '#d8d0c0', sash: '#2a2a2a', hat: i % 2 ? 'cap' : 'shorthair', hatColor: '#3a4a6a', hair: '#1a1a1a', skin: ['#d9a882', '#c99a6e', '#e2b48a'][i % 3] });
const WARRIOR = (i, o = {}) => ({ robe: CLAY, robeP: 'stripes', robePc: CLAY_D, inner: CLAY_D, sash: CLAY_D, hat: 'topknot', hatColor: CLAY_D, hair: '#6a5040', skin: CLAY, beard: i % 3 === 0 ? 'short' : undefined, beardColor: '#6a5040', mustache: i % 2 === 1, mustacheColor: '#6a5040', ...o });
const ARCH = { robe: '#5a6a4a', robeP: 'dots', robePc: '#6a7a5a', inner: '#efe6cf', sash: '#2a2a2a', hat: 'shorthair', hair: '#1a1a1a', skin: '#e2b48a' };
const EMPEROR = { robe: '#1a1a1a', robeP: 'cintamani', robePc: '#c9a227', inner: '#9a2a1e', sash: '#c9a227', hat: 'mianguan', hair: '#1a1a1a', beard: 'short', beardColor: '#1a1a1a', skin: '#e8c49a' };
const XIAN = [108.94, 34.34], LINTONG = [109.27, 34.38];
const RED = '#b3261a';

// a slice of the field with the soil beneath (plate coordinates)
function cutaway(c, k, P, W, t, ground = 600, o = {}) {
  k.goldSky(c, -20, -20, W + 40, ground + 40, t);
  if (o.sun) k.sun(c, 860, 360, 70, t, false);
  for (let i = 0; i < 4; i++) { c.fillStyle = SOIL[i]; c.fillRect(-20, ground + i * 160, W + 40, i === 3 ? 600 : 160); }
  const R = rng(3); c.fillStyle = 'rgba(40,20,10,0.25)'; for (let i = 0; i < 140; i++) c.fillRect(R() * W, ground + 20 + R() * 640, 6 + R() * 10, 3);
  c.beginPath(); c.moveTo(-20, ground); c.lineTo(W + 20, ground); k.stroke(c, P.ink, 3);
  if (o.crops) for (let x = 20; x < W; x += 38) { c.beginPath(); c.moveTo(x, ground); c.lineTo(x + Math.sin(t * 2 + x) * 3, ground - 40 * o.crops); k.stroke(c, '#c9a227', 3); }
}
function shaft(c, k, P, x, ground, d, w = 120) {
  c.fillStyle = '#3a2416'; c.fillRect(x - w / 2, ground, w, d);
  c.beginPath(); c.moveTo(x - w / 2, ground); c.lineTo(x - w / 2, ground + d); c.lineTo(x + w / 2, ground + d); c.lineTo(x + w / 2, ground); k.stroke(c, P.ink, 2.5);
}
function buriedRow(c, k, y, k1 = 1, n = 9, s = 0.62, gx = 112, x0 = 70) {
  for (let i = 0; i < n; i++) { const q = clamp(k1 * (n + 2) - i); if (q <= 0) continue; c.save(); c.globalAlpha *= Math.min(1, q); k.figure(c, x0 + i * gx, y, { ...WARRIOR(i), s, armF: [0.3, 0.6] }); c.restore(); }
}
function clayHorse(c, k, P, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const lx of [-46, -30, 30, 46]) k.rect(c, lx - 6, -54, 12, 54, CLAY_D, P.ink, 1.5);
  k.ellipse(c, 0, -66, 64, 28, 0, CLAY, P.ink, 2);
  c.beginPath(); c.moveTo(48, -78); c.quadraticCurveTo(70, -118, 86, -112); c.lineTo(94, -96); c.quadraticCurveTo(76, -90, 62, -60); c.closePath(); k.fillStroke(c, CLAY, P.ink, 2);
  c.restore();
}
function chariot(c, k, P, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  k.rect(c, -60, -110, 120, 70, '#7a5a3a', P.ink, 2); k.circle(c, 0, -40, 44, null, P.ink, 5);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(0, -40); c.lineTo(Math.cos(a) * 44, -40 + Math.sin(a) * 44); k.stroke(c, P.ink, 2); }
  c.beginPath(); c.moveTo(60, -70); c.lineTo(200, -90); k.stroke(c, '#5a3a1a', 6);
  c.restore();
}
// a clay head fragment
function clayHead(c, k, P, r, i = 0) {
  k.circle(c, 0, 0, r, CLAY, P.ink, 4);
  c.beginPath(); c.arc(0, -r * 0.2, r * 0.95, Math.PI * 1.1, Math.PI * 1.9); c.lineTo(0, -r * 1.25); c.closePath(); k.fillStroke(c, CLAY_D, P.ink, 3);
  k.circle(c, -r * 0.35, -r * 0.05, r * 0.08, '#4a3020', null); k.circle(c, r * 0.35, -r * 0.05, r * 0.08, '#4a3020', null);
  c.beginPath(); c.moveTo(-r * 0.3, r * 0.45); c.quadraticCurveTo(0, r * 0.55, r * 0.3, r * 0.45); k.stroke(c, '#4a3020', 4);
  if (i % 2) { c.beginPath(); c.moveTo(-r * 0.35, r * 0.3); c.quadraticCurveTo(0, r * 0.2, r * 0.35, r * 0.3); k.stroke(c, '#6a5040', 8); }
  c.beginPath(); c.moveTo(r * 0.6, -r * 0.7); c.lineTo(r * 0.2, r * 0.1); c.lineTo(r * 0.5, r * 0.8); k.stroke(c, 'rgba(42,28,18,0.6)', 3);
}

export const scenes = [
  { // 0.00 "In 1974, farmers digging a well in China hit something strange." — the hook montage
    start: 0, title: 'Something Strange',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a clay soldier
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 900, u, { color: '#e8c49a', alpha: 0.14 });
        v.cutout(ctx, W / 2, 1200, { w: 420, h: 640, ox: 210, oy: 620, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...WARRIOR(0), s: 1.75 }));
      } },
      { at: 0.82, trans: 'slam', draw(ctx, u, S) { // 1974
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 880, 1960, 1974, tween(u, 0, 0.5), { size: 220, comma: false });
      } },
      { at: 'farmers', trans: 'flashcut', draw(ctx, u, S) { // archive film: farmers
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { cutaway(c, k, P, w, S.t, h * 0.62, { crops: 0.4 }); for (let i = 0; i < 3; i++) k.figure(c, w * (0.25 + i * 0.25), h * 0.62, { ...FARMER(i), s: 0.6 }); }, { tone: 'bw', label: 'CHINA · 1974' });
      } },
      { at: 'well', trans: 'stack', draw(ctx, u, S) { // the well shaft
        const { k, P, W, v } = S;
        cutaway(ctx, k, P, W, S.t, 560);
        shaft(ctx, k, P, W / 2, 560, lerp(100, 520, tween(u, 0, 0.8)));
        v.label(ctx, 'A WELL', 800, 480, W / 2 + 60, 700, tween(u, 0.1, 0.4), { mono: true, size: 30, color: RED });
      } },
      { at: 'hit', trans: 'zoom', draw(ctx, u, S) { // something strange
        const { k, P, W, v } = S, st = S.at('strange');
        cutaway(ctx, k, P, W, S.t, 560);
        shaft(ctx, k, P, W / 2, 560, 520);
        ctx.save(); ctx.translate(W / 2, 1040); clayHead(ctx, k, P, 60, 1); ctx.restore();
        ctx.save(); ctx.font = '400 160px ArchivoBlack'; ctx.textAlign = 'center'; ctx.fillStyle = '#ecd57a'; ctx.globalAlpha *= tween(u, st - 0.2, st + 0.1); ctx.fillText('?', 820, 940); ctx.restore();
      } },
    ],
  },
  { // 6.46 "March, 1974."
    start: 6.2, title: 'March 1974', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1974.');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 860, { w: 480, h: 540, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 420, 'MAR', '1974', 0, tween(u, yr, yr + 0.5)));
    },
  },
  { // 8.72 "A village near Xi'an. A drought."
    start: 8.5, title: 'A Village, a Drought',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, xi = S.at("Xi'an.");
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [106, 35], span: 42, highlight: { China: v.VP.hi }, cities: [{ at: XIAN, name: "Xi'an", k: tween(u, xi - 0.3, xi + 0.1), dy: -60 }] });
      } },
      { at: 'drought', trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, v } = S;
        k.goldSky(ctx, -20, -20, W + 40, 1340, S.t); k.sun(ctx, 800, 420, 110, S.t, false);
        ctx.fillStyle = '#c9a878'; ctx.fillRect(-20, 760, W + 40, 600);
        const R = rng(9); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4; for (let i = 0; i < 28; i++) { let x = R() * W, y = 780 + R() * 400; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (R() - 0.5) * 120; y += R() * 60; ctx.lineTo(x, y); } ctx.stroke(); }
        k.stamp(ctx, 'DROUGHT', W / 2, 600, 110, tween(u, 0.1, 0.4), -0.1, v.VP.red);
      } },
    ],
  },
  { // 11.98 "Yang Zhifa and his brothers are digging for water."
    start: 11.7, title: 'Digging for Water', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, ya = S.at('Yang'), wa = S.at('water.');
      cutaway(ctx, k, P, W, S.t, 760, { crops: 0.3 });
      shaft(ctx, k, P, W / 2, 760, lerp(80, 360, tween(u, 0, 3)));
      for (let i = 0; i < 3; i++) k.figure(ctx, 240 + i * 300, 760, { ...FARMER(i), s: 1.0, armF: [1.8 + Math.sin(S.t * 6 + i) * 0.3, 0.6] });
      v.label(ctx, 'YANG ZHIFA & BROTHERS', W / 2, 400, 240, 520, tween(u, ya, ya + 0.4), { mono: true, size: 28, color: RED });
      v.label(ctx, 'LOOKING FOR WATER', W / 2, 1120, W / 2, 1060, tween(u, wa - 0.3, wa + 0.1), { mono: true, size: 28, color: '#ecd57a' });
    },
  },
  { // 15.56 "Instead, they find pieces of a life-size clay soldier."
    start: 15.3, title: 'Pieces of a Soldier',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, pi = S.at('pieces');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 3; i++) v.cutout(ctx, 220 + i * 320, 880, { w: 260, h: 260, at: pi - 0.4 + i * 0.15, enter: 'slap', border: 10, rot: (i - 1) * 0.08 }, c => { if (i === 1) clayHead(c, k, P, 90, 0); else { c.beginPath(); c.moveTo(-80, -40); c.lineTo(60, -70); c.lineTo(90, 30); c.lineTo(-40, 80); c.closePath(); k.fillStroke(c, CLAY, P.ink, 4); } });
        v.headline(ctx, 'Pieces of *clay*', W / 2, 500, 90, { at: 0.2 });
      } },
      { at: 'life-size', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        k.figure(ctx, 380, 1160, { ...FARMER(0), s: 1.45 });
        k.figure(ctx, 700, 1160, { ...WARRIOR(1), s: 1.5 });
        k.measureRod(ctx, 900, 560, 1160, tween(u, 0.1, 0.8));
        v.headline(ctx, '*Life-size*', W / 2, 460, 100, { at: 0.05 });
      } },
    ],
  },
  { // 20.20 "Archaeologists arrive, and they realize what it is."
    start: 20.0, title: 'The Archaeologists', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('realize');
      v.board(ctx, 'cream');
      v.cutout(ctx, 330, 1180, { w: 400, h: 720, ox: 200, oy: 700, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...ARCH, s: 1.95, armF: [1.4, 0.3] }));
      v.cutout(ctx, 760, 820, { w: 340, h: 340, at: 0.3, enter: 'pop', border: 10 }, c => clayHead(c, k, k.P, 120, 1));
      v.lens(ctx, 760, 820, 130, 1.6, c => { c.save(); c.translate(760, 820); clayHead(c, k, k.P, 120, 1); c.restore(); }, { k: tween(u, re - 0.3, re) });
      v.label(ctx, 'ARCHAEOLOGISTS', W / 2, 420, 330, 520, tween(u, 0.2, 0.6), { mono: true, size: 30, color: RED });
    },
  },
  { // 24.46 "Buried for over 2,000 years is an army."
    start: 24.2, title: 'Buried 2,000 Years',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, ye = S.at('years');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 900, 880, -300, 2000, tween(u, 0, 0.5), [{ y: -210, text: 'buried', k: tween(u, 0.1, 0.3) }, { y: 1974, text: 'found', k: tween(u, 0.3, 0.5), color: RED }], { step: 500 });
        v.counter(ctx, W / 2, 600, 0, 2000, tween(u, 0.3, ye + 0.3), { size: 150, prefix: '>', comma: true, label: 'years underground' });
      } },
      { at: 'is', trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, v } = S, ar = S.at('army.');
        cutaway(ctx, k, P, W, S.t, 460);
        for (let r = 0; r < 3; r++) buriedRow(ctx, k, 760 + r * 180, tween(u, 0.1 + r * 0.15, ar + 0.4 + r * 0.15), 9, 0.55, 112, 80);
        k.stamp(ctx, 'AN ARMY', W / 2, 360, 100, tween(u, ar - 0.2, ar + 0.1), -0.1, v.VP.red);
      } },
    ],
  },
  { // 29.16 "An estimated 8,000 clay soldiers plus horses and war chariots"
    start: 29.0, title: '8,000 Soldiers',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, ei = S.at('8,000');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 0, 8000, tween(u, ei - 0.3, ei + 0.6), { size: 150, prefix: '≈', comma: true, label: 'clay soldiers' });
        for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const q = tween(u, ei - 0.3 + (r * 10 + i) * 0.02, ei + (r * 10 + i) * 0.02); if (q <= 0) continue; k.figure(ctx, 80 + i * 102 + (r % 2) * 40, 820 + r * 100, { ...WARRIOR(i + r), s: 0.42 }); }
      } },
      { at: 'plus', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, ch = S.at('chariots');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 3; i++) v.cutout(ctx, 200 + i * 340, 900, { w: 300, h: 240, at: i * 0.15, enter: 'pop', border: 8 }, c => clayHorse(c, k, P, 0, 90, 1.5));
        v.cutout(ctx, W / 2, 1110, { w: 520, h: 200, at: ch - 0.3, enter: 'slap', border: 8 }, c => chariot(c, k, P, -60, 80, 1.2));
        v.headline(ctx, 'Horses and *chariots*', W / 2, 500, 80, { at: 0.1 });
      } },
    ],
  },
  { // 34.38 "made for China's first emperor, Qin Shi Huang, to guard him after death."
    start: 34.2, title: 'For the First Emperor',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, qi = S.at('Qin');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 820, 620, 700, { rot: -0.02, caption: 'Qin Shi Huang', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...EMPEROR, s: 2.4, armF: [1.0, 0.3] }); });
        v.label(ctx, "CHINA'S FIRST EMPEROR", W / 2, 1130, W / 2, 1080, tween(u, qi - 0.3, qi + 0.1), { mono: true, size: 30, color: RED });
      } },
      { at: 'to', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, de = S.at('death.');
        v.board(ctx, 'slate');
        S.cam(lerp(1.0, 1.06, tween(u, 0, 2)), W / 2, 900);
        for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) k.figure(ctx, 100 + i * 148 + (r % 2) * 50, 820 + r * 150, { ...WARRIOR(i + r), s: 0.62 + r * 0.1 });
        v.headline(ctx, 'To guard him after *death*', W / 2, 520, 76, { at: de - 0.6, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 940 });
      } },
    ],
  },
  { // 40.08 "Each soldier has its own face."
    start: 39.9, title: 'Each Has a Face', trans: 'slam',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fa = S.at('face.');
      v.board(ctx, 'grid');
      for (let i = 0; i < 6; i++) v.cutout(ctx, 220 + (i % 3) * 320, 700 + Math.floor(i / 3) * 330, { w: 280, h: 300, at: i * 0.1, enter: 'pop', border: 8 }, c => clayHead(c, k, P, 100, i));
      v.headline(ctx, 'Its own *face*', W / 2, 460, 90, { at: fa - 0.4 });
    },
  },
  { // 42.68 "Generals stand tallest."
    start: 42.5, title: 'Generals Stand Tallest', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, ta = S.at('tallest');
      v.board(ctx, 'cream');
      k.figure(ctx, 260, 1160, { ...WARRIOR(1), s: 1.3 });
      k.figure(ctx, 540, 1160, { ...WARRIOR(2), s: 1.3 });
      k.figure(ctx, 820, 1160, { ...WARRIOR(3, { robe: '#9a7a5a', hat: 'topknot', beard: 'long' }), s: 1.6 * lerp(0.9, 1, tween(u, ta - 0.3, ta + 0.2)) });
      v.label(ctx, 'A GENERAL', 820, 460, 820, 540, tween(u, ta - 0.2, ta + 0.2), { mono: true, size: 32, color: RED });
    },
  },
  { // 45.02 "All this time, the army was guarding him right under the farmer's fields."
    start: 44.8, title: 'Under the Fields',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, ti = S.at('time,');
        v.board(ctx, 'grid');
        v.headline(ctx, 'All this *time*…', W / 2, 860, 110, { at: ti - 0.3 });
      } },
      { at: 'right', trans: 'zoom', draw(ctx, u, S) {
        const { k, P, W, v } = S, fi = S.at('fields.');
        cutaway(ctx, k, P, W, S.t, 560, { crops: 1, sun: true });
        for (let i = 0; i < 3; i++) k.figure(ctx, 200 + i * 320, 560, { ...FARMER(i), s: 0.7 });
        for (let r = 0; r < 2; r++) buriedRow(ctx, k, 900 + r * 200, 1, 9, 0.55, 112, 80);
        v.label(ctx, "THE FARMERS' FIELDS", W / 2, 330, W / 2, 420, tween(u, fi - 0.4, fi), { mono: true, size: 30, color: RED });
      } },
    ],
  },
  { // 50.82 "A search for water that uncovered an emperor's army."
    start: 50.6, title: 'A Search for Water',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, un = S.at('uncovered');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A SEARCH FOR WATER', draw: (c, w, h) => { cutaway(c, k, P, w, S.t, h * 0.4); shaft(c, k, P, w / 2, h * 0.4, h * 0.5, 80); } },
          { at: un - 0.3, label: "AN EMPEROR'S ARMY", draw: (c, w, h) => { c.fillStyle = SOIL[1]; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) k.figure(c, 70 + i * (w - 140) / 7, h - 6, { ...WARRIOR(i), s: 0.55 }); } },
        ], { gap: 22, area: [0, 380, 1080, 800] });
      } },
      { at: 'an', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, ar = S.at('army.');
        v.board(ctx, 'lapis');
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ecd57a', alpha: 0.16 });
        for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) k.figure(ctx, 100 + i * 148 + (r % 2) * 50, 820 + r * 150, { ...WARRIOR(i + r), s: 0.62 + r * 0.1 });
        v.headline(ctx, "An emperor's *army*", W / 2, 520, 86, { at: ar - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 55.64 outro
    start: 55.4, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 240, h: 240, at: 0.6, enter: 'pop', border: 10 }, c => clayHead(c, k, P, 80, 1));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'thud', gain: 0.35 }, { t: 0.85, type: 'counter', gain: 0.3 }, { t: 1.8, type: 'shutter', gain: 0.35 }, { t: 2.7, type: 'scratch', gain: 0.35 }, { t: 3.6, type: 'clank', gain: 0.45 }, { t: 4.6, type: 'ding', gain: 0.3 },
  { t: 6.5, type: 'paper', gain: 0.35 },
  { t: 9.5, type: 'pin', gain: 0.35 }, { t: 10.7, type: 'stamp', gain: 0.45 },
  { t: 12.4, type: 'scratch', gain: 0.35 }, { t: 13.2, type: 'scratch', gain: 0.3 }, { t: 14.0, type: 'scratch', gain: 0.3 },
  { t: 16.3, type: 'clank', gain: 0.4 }, { t: 17.4, type: 'slam', gain: 0.35 },
  { t: 20.3, type: 'footsteps', gain: 0.3 }, { t: 22.2, type: 'ding', gain: 0.4 },
  { t: 25.2, type: 'tick', gain: 0.3 }, { t: 27.7, type: 'stamp', gain: 0.5 }, { t: 27.9, type: 'gong', gain: 0.3 },
  { t: 29.8, type: 'counter', gain: 0.4 }, { t: 32.2, type: 'hooves', gain: 0.35 }, { t: 33.3, type: 'clank', gain: 0.3 },
  { t: 34.6, type: 'shutter', gain: 0.3 }, { t: 37.7, type: 'footsteps', gain: 0.3 },
  { t: 40.2, type: 'pop', gain: 0.3 }, { t: 40.5, type: 'pop', gain: 0.3 }, { t: 40.8, type: 'pop', gain: 0.3 },
  { t: 43.5, type: 'riser', gain: 0.25 },
  { t: 45.3, type: 'tick', gain: 0.3 }, { t: 47.4, type: 'whoosh', gain: 0.3 },
  { t: 51.0, type: 'swish', gain: 0.3 }, { t: 52.6, type: 'swish', gain: 0.3 }, { t: 54.1, type: 'gong', gain: 0.35 },
  { t: 55.7, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 6.2, mood: 'intro' }, { from: 6.2, to: 20.0, mood: 'tense' }, { from: 20.0, to: 39.9, mood: 'triumph' },
    { from: 39.9, to: 50.6, mood: 'groove' }, { from: 50.6, to: 55.4, mood: 'triumph' }, { from: 55.4, to: 59.6, mood: 'end' },
  ],
};
