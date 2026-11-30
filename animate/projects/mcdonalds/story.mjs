// "How McDonald's Started" — OTTOMAN VOX: a barbecue drive-in, a burger that
// outsold everything, a kitchen chalked out on a tennis court, the Speedee
// Service System, and a milkshake-mixer salesman. Ottoman-miniature cutouts on
// a Vox research board: timeline, real maps, a chart, a crossed-out menu.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - 1940: Richard "Dick" and Maurice "Mac" McDonald open McDonald's Bar-B-Q, a
//   drive-in with carhops, in San Bernardino, California.
// - About 80% of their sales were hamburgers (John F. Love, "McDonald's: Behind
//   the Arches", 1986).
// - 1948: they closed for three months and reopened (December 1948) with a
//   nine-item menu, a redesigned kitchen they first chalked out on a tennis
//   court, and the "Speedee Service System" (spelling: Speedee).
// - Ray Kroc sold Prince Castle Multimixer milkshake machines; visited in 1954;
//   opened his first McDonald's (as franchising agent) in Des Plaines, Illinois, 1955.
// - The golden arches first appeared on the 1953 Phoenix stand design.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: "How McDonald's Started",
  slug: 'mcdonalds-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 58.4,
  voice: 'voice.mp3',
  seed: 61,
  captionChars: 18,
  hook: { text: 'An *ACCIDENTAL* empire', label: "McDONALD'S", until: 5.0, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 56.0 },
  freezes: [{ t: 27.4, dur: 0.85, label: 'THE BURGER WON.', y: 0.28 }],
};

// ---------- the cast ----------
const DICK = { robe: '#f8f2e2', inner: '#ecd57a', sash: '#c4371f', hat: 'cap', hatColor: '#f8f2e2', beard: 'none', mood: 'happy' };
const MAC = { robe: '#f8f2e2', inner: '#ecd57a', sash: '#20408f', hat: 'cap', hatColor: '#f8f2e2', beard: 'none', mustache: true };
const KROC = { robe: '#2f3a4a', inner: '#f8f2e2', sash: '#c4371f', hat: 'cap', hatColor: '#26221e', beard: 'none' };
const CARHOP = { robe: '#c4371f', inner: '#f8f2e2', sash: '#f8f2e2', hat: 'cap', hatColor: '#c4371f', beard: 'none' };
const CREW = [
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#c4371f', hat: 'cap', hatColor: '#f8f2e2', beard: 'none' },
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#20408f', hat: 'cap', hatColor: '#f8f2e2', beard: 'short' },
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#3d8458', hat: 'cap', hatColor: '#f8f2e2', beard: 'none', mustache: true },
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#d6973a', hat: 'cap', hatColor: '#f8f2e2', beard: 'none' },
];
const RED = '#c8102e', YEL = '#f2b705';

// ---------- props drawn for this story ----------
// The 1948 hamburger: bun, patty, ketchup, mustard, onion, two pickles.
// Bottom centre (0,0), ~ 300·s wide.
function burger(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  if (o.paper) { c.beginPath(); c.moveTo(-190, 20); c.lineTo(190, 20); c.lineTo(160, -60); c.lineTo(-160, -60); c.closePath(); k.fillStroke(c, '#f4eedd', P.ink, 3); }
  c.beginPath(); c.ellipse(0, -18, 150, 30, 0, 0, TAU); k.fillStroke(c, '#d79a4e', P.ink, 3.5); // bottom bun
  c.beginPath(); c.moveTo(-160, -50); for (let x = -160; x <= 160; x += 20) c.quadraticCurveTo(x + 10, -30 + Math.sin(x) * 6, x + 20, -50); c.lineTo(160, -80); c.lineTo(-160, -80); c.closePath(); k.fillStroke(c, '#5a2e1a', P.ink, 3.5); // patty
  for (let i = 0; i < 18; i++) k.circle(c, -140 + i * 16, -64 + Math.sin(i * 2) * 6, 3, '#3a1a10', null);
  c.beginPath(); c.moveTo(-150, -84); for (let x = -150; x <= 150; x += 25) c.quadraticCurveTo(x + 12, -66, x + 25, -86); c.lineTo(150, -92); c.lineTo(-150, -92); c.closePath(); k.fillStroke(c, '#c4371f', P.ink, 2); // ketchup
  c.beginPath(); c.moveTo(-140, -92); for (let x = -140; x <= 140; x += 30) c.quadraticCurveTo(x + 15, -76, x + 30, -94); c.lineTo(140, -98); c.lineTo(-140, -98); c.closePath(); k.fillStroke(c, '#e9b22b', P.ink, 2); // mustard
  for (const x of [-60, 60]) { k.ellipse(c, x, -100, 34, 10, 0, '#7d9a3a', P.ink, 2); for (let i = -2; i <= 2; i++) k.circle(c, x + i * 10, -100, 2, '#c9d98a', null); } // pickles
  c.beginPath(); c.moveTo(-160, -98); c.bezierCurveTo(-150, -230, 150, -230, 160, -98); c.closePath(); k.fillStroke(c, '#e0a24f', P.ink, 3.5); // top bun
  c.beginPath(); c.moveTo(-110, -170); c.bezierCurveTo(-60, -200, 20, -205, 70, -190); k.stroke(c, 'rgba(255,240,200,0.6)', 8);
  const R = rng(3); for (let i = 0; i < 16; i++) k.ellipse(c, -100 + R() * 200, -120 - R() * 70, 5, 2.5, R() * 3, '#f8ecd0', null);
  c.restore();
}
// A 1940s drive-in stand: octagonal-ish booth, big rooftop sign. Base (0,0), ~620·s wide.
function driveIn(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  const sign = o.sign || 'BAR-B-Q';
  k.poly(c, [[-300, 0], [300, 0], [300, -230], [-300, -230]], '#f4ead2', P.ink, 4);
  for (let i = 0; i < 5; i++) k.rect(c, -270 + i * 112, -200, 90, 120, 'rgba(160,200,215,0.85)', P.ink, 3);
  k.poly(c, [[-340, -230], [340, -230], [300, -280], [-300, -280]], o.roof || '#c4371f', P.ink, 4);
  k.rect(c, -300, -40, 600, 40, o.roof || '#c4371f', P.ink, 3);
  // the rooftop sign
  k.rect(c, -8, -400, 16, 130, P.ink, P.ink, 1);
  k.rect(c, -260, -470, 520, 96, '#1d1a17', P.ink, 4);
  for (let i = 0; i < 20; i++) k.circle(c, -250 + i * 26.3, -462, 4, P.goldLight, null);
  c.font = `900 50px Franklin`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.goldLight; c.fillText("McDONALD'S", 0, -430);
  k.rect(c, -150, -372, 300, 52, o.roof || '#c4371f', P.ink, 3);
  c.font = `400 34px ArchivoBlack`; c.fillStyle = '#f8f2e2'; c.fillText(sign, 0, -344);
  if (o.closed) k.stamp(c, 'CLOSED', 0, -130, 70, o.closed, -0.15, RED);
  c.restore();
}
// The 1953 stand with the two golden arches through the slanted roof. Base (0,0), ~640·s wide.
function archStand(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  for (const x of [-180, 180]) { c.beginPath(); c.moveTo(x - 70, 0); c.bezierCurveTo(x - 70, -420, x + 70, -420, x + 70, 0); c.lineWidth = 40; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 32; c.strokeStyle = YEL; c.stroke(); }
  k.poly(c, [[-300, 0], [300, 0], [300, -210], [-300, -170]], '#f8f2e2', P.ink, 4);
  c.save(); c.beginPath(); c.moveTo(-300, 0); c.lineTo(300, 0); c.lineTo(300, -210); c.lineTo(-300, -170); c.closePath(); c.clip();
  for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f8f2e2' : RED; c.fillRect(-300 + i * 37.5, -70, 37.5, 70); } c.restore();
  for (let i = 0; i < 4; i++) k.rect(c, -260 + i * 135, -170 - i * 8, 110, 90, 'rgba(160,200,215,0.85)', P.ink, 3);
  k.poly(c, [[-320, -170], [320, -215], [320, -240], [-320, -190]], '#d9d4c8', P.ink, 3);
  c.restore();
}
// A rounded 1940s sedan, wheels on y=0, ~460·s long, facing right.
function car(c, k, s = 1, color = '#2f6fb3') {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-230, -40); c.quadraticCurveTo(-232, -110, -150, -120); c.quadraticCurveTo(-100, -200, 20, -200); c.quadraticCurveTo(110, -200, 140, -125); c.quadraticCurveTo(230, -120, 232, -60); c.lineTo(232, -30); c.lineTo(-230, -30); c.closePath(); k.fillStroke(c, color, P.ink, 4);
  c.beginPath(); c.moveTo(-120, -122); c.quadraticCurveTo(-80, -185, 10, -185); c.lineTo(10, -122); c.closePath(); k.fillStroke(c, 'rgba(180,215,230,0.9)', P.ink, 3);
  c.beginPath(); c.moveTo(26, -122); c.lineTo(26, -185); c.quadraticCurveTo(100, -185, 120, -122); c.closePath(); k.fillStroke(c, 'rgba(180,215,230,0.9)', P.ink, 3);
  k.rect(c, -236, -48, 472, 14, '#d9d9d2', P.ink, 2.5);
  k.circle(c, 222, -84, 14, '#fff3c4', P.ink, 2.5);
  for (const x of [-140, 140]) { k.circle(c, x, -24, 44, '#1d1a17', P.ink, 3); k.circle(c, x, -24, 22, '#d9d9d2', P.ink, 2); }
  c.restore();
}
// Prince Castle "Multimixer": five spindles, five steel cups. Base (0,0), ~300·s wide.
function multimixer(c, k, s = 1, t = 0, on = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -160, -30, 320, 30, '#5f8f7a', P.ink, 3);
  k.rect(c, -20, -300, 40, 270, '#5f8f7a', P.ink, 3);
  c.beginPath(); c.roundRect(-170, -360, 340, 70, 30); k.fillStroke(c, '#6fa08a', P.ink, 3.5);
  for (let i = 0; i < 5; i++) {
    const x = -130 + i * 65, j = on ? Math.sin(t * 50 + i) * 2 : 0;
    c.beginPath(); c.moveTo(x, -290); c.lineTo(x + j, -150); k.stroke(c, '#9aa0a5', 5);
    c.beginPath(); c.moveTo(x - 24, -170); c.lineTo(x + 24, -170); c.lineTo(x + 18, -40); c.lineTo(x - 18, -40); c.closePath(); k.fillStroke(c, '#c9cdd0', P.ink, 2.5);
    c.beginPath(); c.moveTo(x - 14, -150); c.lineTo(x + 14, -150); k.stroke(c, 'rgba(255,255,255,0.7)', 3);
  }
  c.restore();
}
// A stopwatch, centre (0,0), radius r; hand turns with p (0..1 = one lap).
function stopwatch(c, k, r, p) {
  const P = k.P;
  k.rect(c, -14, -r - 34, 28, 26, '#c9c9c2', P.ink, 3); k.circle(c, 0, -r - 44, 14, '#c9c9c2', P.ink, 3);
  k.circle(c, 0, 0, r, '#e9e9e2', P.ink, 6); k.circle(c, 0, 0, r * 0.86, '#fbf7ec', P.ink, 2);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, L = i % 5 ? 0.06 : 0.14; c.beginPath(); c.moveTo(Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82); c.lineTo(Math.sin(a) * r * (0.82 - L), -Math.cos(a) * r * (0.82 - L)); k.stroke(c, P.ink, i % 5 ? 2 : 4); }
  const a = p * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * r * 0.74, -Math.cos(a) * r * 0.74); k.stroke(c, RED, 7); k.circle(c, 0, 0, 10, RED, P.ink, 2);
}
// A tray with a burger and fries, for the carhop.
function tray(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -70, -6, 140, 10, '#c9c9c2', P.ink, 2);
  c.save(); c.translate(-30, -6); burger(c, k, 0.22); c.restore();
  k.poly(c, [[30, -6], [62, -6], [66, -46], [26, -46]], RED, P.ink, 2);
  for (let i = 0; i < 5; i++) k.rect(c, 30 + i * 7, -62 + (i % 2) * 6, 5, 22, '#f2c14e', P.ink, 1);
  c.restore();
}
// Chalk layout of the new kitchen on the tennis court (top view). Centre (0,0).
function chalkKitchen(w, h) {
  const lines = [
    [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]],
    [[-w / 2 + 40, h / 2 - 100], [w / 2 - 40, h / 2 - 100]],
    [[-w / 2 + 40, -h / 2 + 50], [-w / 2 + 300, -h / 2 + 50], [-w / 2 + 300, -h / 2 + 170], [-w / 2 + 40, -h / 2 + 170], [-w / 2 + 40, -h / 2 + 50]],
    [[-w / 2 + 340, -h / 2 + 50], [-w / 2 + 520, -h / 2 + 50], [-w / 2 + 520, -h / 2 + 170], [-w / 2 + 340, -h / 2 + 170], [-w / 2 + 340, -h / 2 + 50]],
    [[w / 2 - 200, -h / 2 + 50], [w / 2 - 40, -h / 2 + 50], [w / 2 - 40, -h / 2 + 260], [w / 2 - 200, -h / 2 + 260], [w / 2 - 200, -h / 2 + 50]],
    [[-w / 2 + 40, 20], [w / 2 - 240, 20], [w / 2 - 240, 120], [-w / 2 + 40, 120], [-w / 2 + 40, 20]],
  ];
  return lines;
}

export const scenes = [
  { // 0.02 "Imagine starting a small restaurant…"
    start: 0, title: "McDonald's",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('small');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.6)), W / 2, 480);
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(242,183,5,0.55)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 690, { w: 860, h: 560, ox: 430, oy: 500, at: -0.12, enter: 'slap', border: 13, rot: -0.03 }, c => burger(c, k, 2.4, { paper: true }));
      v.label(ctx, 'THE 1948 BURGER', 720, 140, 600, 300, tween(u, sm - 0.2, sm + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.14 "…and accidentally creating…"
    start: 2.6, title: 'A Small Start', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ac = S.at('accidentally');
      v.board(ctx, 'grid');
      S.cam(lerp(1.5, 1.0, tween(u, 0, 2.2, ease.inOut)), W / 2, 640);
      v.cutout(ctx, W / 2, 780, { w: 420, h: 380, ox: 210, oy: 350, at: 0, enter: 'drop', border: 9 }, c => driveIn(c, k, 0.6));
      v.label(ctx, 'SMALL', 760, 380, 600, 540, tween(u, 0.25, 0.8), { color: v.VP.ink, mono: true, size: 30 });
      k.stamp(ctx, 'OOPS', 260, 300, 70, tween(u, ac + 0.2, ac + 0.55), -0.18, RED);
    },
  },
  { // 4.20 "…one of the biggest fast food empires in history."
    start: 4.15, title: 'An Empire', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bg = S.at('biggest'), hi = S.at('history');
      S.cam(lerp(1.2, 1.0, tween(u, 0, 1.6, ease.outCubic)), W / 2, H / 2);
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 28], span: 330, detail: '110m' });
      const R = rng(8), cities = [[-118, 34], [-87, 42], [-74, 41], [-99, 19], [-46, -23], [-0.1, 51.5], [2.3, 48.8], [13.4, 52.5], [37.6, 55.7], [31, 30], [28, -26], [77, 28], [121, 31], [139.7, 35.7], [151, -34], [103.8, 1.35], [55.3, 25.2], [-79, 43.6], [126.9, 37.5], [-58, -34.6], [3.4, 6.5], [100.5, 13.7], [-3.7, 40.4], [12.5, 41.9]];
      cities.forEach(([lon, lat], i) => {
        const at = bg - 0.4 + i * 0.07 + R() * 0.05; if (u < at) return;
        const [x, y] = pr([lon, lat]), p = ease.outBack(clamp((u - at) / 0.3));
        ctx.save(); ctx.translate(x, y); ctx.scale(p, p); v.pin(ctx, 0, 0, i % 3 ? RED : YEL, 13); ctx.restore();
      });
      v.headline(ctx, 'Biggest *fast-food* empire', W / 2, 860, 58, { at: hi - 0.2, maxW: 860, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 7.88 "This is how McDonald's started."
    start: 7.8, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('started'), 0.05, 0.3);
      v.chapter(ctx, 1, 'How it *started*', tween(u, 0, 1.2));
    },
  },
  { // 10.26 "In 1940,"
    start: 10.1, title: '1940', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1940');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.3, tween(u, yr, yr + 1.0, ease.inOut)), lerp(W / 2, 90 + (1940 - 1930) / 30 * 760, tween(u, yr, yr + 1.0, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1930, 1960, tween(u, 0, 0.6), [{ y: 1940, text: 'The drive-in', k: tween(u, yr - 0.1, yr + 0.3), color: RED }], { step: 2 });
      v.circle(ctx, 90 + 10 / 30 * 760, 570, 100, 90, tween(u, yr + 0.3, yr + 0.8));
    },
  },
  { // 11.62 "…two brothers, Richard and Maurice McDonald,…"
    start: 11.55, title: 'Dick & Mac', trans: 'slide', source: "McDonald's corporate history",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ri = S.at('Richard'), ma = S.at('Maurice');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3)), W / 2, 560);
      v.photo(ctx, W / 2, 560, 800, 780, { rot: 0.02, at: 0, enter: 'drop', caption: 'Richard & Maurice McDonald', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h - 30); driveIn(c, k, 0.95); c.restore();
        c.fillStyle = 'rgba(216,205,180,0.55)'; c.fillRect(0, h - 240, w, 240);
        k.figure(c, w / 2 - 150, h - 20, { ...DICK, s: 1.9, look: 0.1, armF: [-0.3, 0.9] });
        k.figure(c, w / 2 + 150, h - 20, { ...MAC, s: 2.0, face: -1, look: 0.1, armF: [-0.2, 0.8] });
      });
      v.label(ctx, 'DICK', 200, 200, 330, 560, tween(u, ri - 0.1, ri + 0.5), { color: RED, size: 34 });
      v.label(ctx, 'MAC', 760, 200, 630, 560, tween(u, ma - 0.1, ma + 0.5), { color: P.lapis, size: 34 });
    },
  },
  { // 14.62 "…opened a small drive-in restaurant in San Bernardino, California."
    start: 14.55, title: 'San Bernardino', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sb = S.at('San'), dr = S.at('drive-in');
      const SB = [-117.29, 34.11];
      S.cam(lerp(1.0, 1.2, tween(u, sb - 0.3, sb + 1.0, ease.inOut)), W / 2, H / 2 - 60);
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-117.9, 34.1], span: 8, detail: '50m', highlight: { 'United States of America': '#efe4c6' },
        cities: [{ at: SB, name: 'San Bernardino', k: tween(u, sb - 0.2, sb + 0.3), dy: -64 }, { at: [-118.24, 34.05], name: 'Los Angeles', k: tween(u, 0.2, 0.6), dx: -40, dy: 54 }],
        labels: [{ at: [-119.3, 35.9], text: 'CALIFORNIA', k: tween(u, 0.3, 0.8), size: 36 }] });
      const [sx, sy] = pr(SB);
      v.cutout(ctx, 690, 400, { w: 420, h: 380, ox: 210, oy: 350, at: dr - 0.2, enter: 'down', border: 9 }, c => driveIn(c, k, 0.6));
      v.arrow(ctx, 640, 460, sx + 6, sy - 14, tween(u, sb + 0.2, sb + 0.7), v.VP.red, 8, 0.3);
    },
  },
  { // 18.88 "At first, they served barbecue and other meals…"
    start: 18.8, title: 'Bar-B-Q', trans: 'slide', source: "John F. Love, McDonald's: Behind the Arches (1986)",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bq = S.at('barbecue'), ot = S.at('other');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.8)), W / 2, 500);
      v.clipping(ctx, W / 2, 500, 720, 860, { kind: 'pamphlet', masthead: "McDonald's Bar-B-Q", date: 'MENU · 25 ITEMS', headline: 'Barbecue', headSize: 60, textSize: 30,
        lines: ['Pork sandwich', 'Beef sandwich', 'Ribs & fries', 'Tamales', 'Peanut butter & jelly', 'Hamburger', 'Pie', 'Coffee'], hiLine: 0, hiK: tween(u, bq - 0.1, bq + 0.4), circleLine: 5, circleK: 0, rot: -0.02, at: 0, enter: 'drop' });
      v.scribble(ctx, 690, 560, 120, 60, tween(u, ot, ot + 0.6), v.VP.red, 6);
    },
  },
  { // 21.80 "…to customers arriving by car."
    start: 21.6, title: 'Carhops', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ar = S.at('arriving'), cr = S.at('car');
      v.board(ctx, 'grid');
      ctx.fillStyle = '#6b6b66'; ctx.fillRect(0, 820, W, H - 820);
      for (let i = 0; i < 6; i++) k.rect(ctx, 60 + i * 160, 900, 90, 10, '#f2c14e', null);
      v.cutout(ctx, W / 2 + 160, 640, { w: 680, h: 520, ox: 340, oy: 500, at: 0, enter: 'drop', border: 10 }, c => driveIn(c, k, 0.95));
      const drive = tween(u, ar - 0.6, cr + 0.1, ease.outCubic);
      v.cutout(ctx, lerp(-260, 330, drive), 1000, { w: 520, h: 260, ox: 260, oy: 230, border: 9, jitter: 0.5 }, c => car(c, k, 1.0));
      v.cutout(ctx, 700, 1010, { w: 220, h: 400, ox: 110, oy: 380, at: cr - 0.3, enter: 'right', border: 8 }, c => k.figure(c, 0, 0, { ...CARHOP, s: 1.3, face: -1, armF: [-1.6, 0.4], hold: cc => tray(cc, k, 0.8), mood: 'happy', walk: u < cr + 0.2 ? S.t * 7 : null }));
      v.label(ctx, 'CARHOP', 840, 520, 720, 650, tween(u, cr, cr + 0.5), { color: RED, mono: true, size: 26 });
    },
  },
  { // 24.00 "But they noticed something."
    start: 23.95, title: 'They Noticed', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('something'), 0.05, 0.3);
      v.chapter(ctx, 2, 'They *noticed* something', tween(u, 0, 1.2));
    },
  },
  { // 25.82 "Hamburgers were becoming their biggest seller."
    start: 25.75, title: 'Biggest Seller', trans: 'cut', source: "John F. Love, McDonald's: Behind the Arches (1986)",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, hb = S.at('Hamburgers'), sl = S.at('seller');
      v.board(ctx, 'cream');
      v.bars(ctx, 160, 300, 620, 520, [80, 20], ['HAMBURGERS', 'EVERYTHING ELSE'], tween(u, hb - 0.1, sl + 0.3), { focus: 0, colors: [RED, v.VP.grey], valueText: v2 => `~${v2}%` });
      v.cutout(ctx, 330, 760, { w: 240, h: 160, ox: 120, oy: 130, at: hb + 0.2, enter: 'pop', border: 8 }, c => burger(c, k, 0.62));
      v.headline(ctx, 'of their *sales*', W / 2, 990, 50, { at: sl, maxW: 820 });
    },
  },
  { // 28.36 "So in 1948, they completely changed their business."
    start: 28.3, title: '1948', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1948'), ch = S.at('changed');
      v.board(ctx, 'kraft');
      S.fx.shake(ctx, u, ch + 0.1, 8, 0.3);
      v.cutout(ctx, W / 2, 780, { w: 760, h: 620, ox: 380, oy: 580, at: 0, enter: 'up', border: 11 }, c => driveIn(c, k, 1.1, { closed: tween(u, ch - 0.05, ch + 0.3) }));
      v.counter(ctx, W / 2, 140, 1940, 1948, tween(u, yr - 0.3, yr + 0.5), { size: 150, comma: false });
      v.label(ctx, 'CLOSED 3 MONTHS', 720, 960, 600, 700, tween(u, ch + 0.4, ch + 0.9), { mono: true, size: 26 });
    },
  },
  { // 32.44 "They simplified the menu,…"
    start: 31.4, title: 'Nine Items', trans: 'swipe', source: "John F. Love, McDonald's: Behind the Arches (1986)",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, si = S.at('simplified'), mn = S.at('menu');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.6)), W / 2, 500);
      v.clipping(ctx, W / 2, 470, 720, 760, { kind: 'pamphlet', masthead: "McDonald's", date: 'DECEMBER 1948', headline: 'New menu', headSize: 56, textSize: 30,
        lines: ['Hamburger 15¢', 'Cheeseburger', 'Fries', 'Pie', 'Milk', 'Coffee', 'Root beer', 'Orange', 'Coke'], hiLine: 0, hiK: tween(u, mn, mn + 0.5), rot: 0.02, at: 0, enter: 'drop', seed: 5 });
      v.cutout(ctx, 760, 980, { w: 300, h: 220, ox: 150, oy: 200, at: si - 0.2, enter: 'pop', border: 9, rot: -0.1 }, c => { k.circle(c, 0, -100, 92, '#fbf7ec', P.ink, 4); c.font = '400 92px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = RED; c.fillText('9', 0, -100); });
      v.label(ctx, '25 → 9 ITEMS', 220, 960, 540, 1010, tween(u, si + 0.3, si + 0.8), { color: RED, mono: true, size: 26 });
    },
  },
  { // 34.28 "…redesigned the kitchen,…"
    start: 34.05, title: 'Tennis-Court Kitchen', trans: 'zoom', source: "John F. Love, McDonald's: Behind the Arches (1986)",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, rd = S.at('redesigned');
      ctx.fillStyle = '#2f6b4f'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = k.pattern(ctx, 'dots', '#2f6b4f', 'rgba(255,255,255,0.05)', 10); ctx.fillRect(0, 0, W, H);
      S.cam(lerp(1.15, 1.0, tween(u, 0, 2.2, ease.outCubic)), W / 2, 520);
      const lines = chalkKitchen(800, 640);
      ctx.save(); ctx.translate(W / 2, 500);
      lines.forEach((pts, i) => v.marker(ctx, pts, tween(u, rd - 0.2 + i * 0.22, rd + 0.3 + i * 0.22), '#f4f1e8', 7, i + 2));
      const tags = [[-270, -210, 'GRILL'], [-90, -210, 'FRIES'], [280, -50, 'SHAKES'], [-70, 70, 'COUNTER']];
      tags.forEach(([x, y, txt], i) => { const kk = tween(u, rd + 0.4 + i * 0.22, rd + 0.7 + i * 0.22); if (kk > 0) { ctx.globalAlpha = kk; ctx.font = v.FONT.hand(46); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4f1e8'; ctx.fillText(txt, x, y); ctx.globalAlpha = 1; } });
      ctx.restore();
      v.cutout(ctx, 160, 1060, { w: 220, h: 400, ox: 110, oy: 380, at: 0.1, enter: 'left', border: 8 }, c => k.figure(c, 0, 0, { ...MAC, s: 1.3, armF: [-1.2, 0.3], hold: cc => k.rect(cc, -4, -30, 8, 34, '#f4f1e8', P.ink, 1.5) }));
      v.label(ctx, 'CHALK ON A TENNIS COURT', W / 2 + 60, 960, W / 2, 830, tween(u, 0.3, 0.8), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 35.68 "…and introduced a system that made preparing food faster and more efficient."
    start: 36.3, title: 'The System', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sy = S.at('system'), fa = S.at('faster'), ef = S.at('efficient');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.8)), W / 2, 560);
      k.rect(ctx, 30, 760, W - 60, 40, '#c9c9c2', P.ink, 3);
      const stations = ['GRILL', 'DRESS', 'FRIES', 'SHAKES'];
      CREW.forEach((cr, i) => {
        const x = 130 + i * 225;
        v.cutout(ctx, x, 760, { w: 200, h: 380, ox: 100, oy: 360, at: 0.05 + i * 0.1, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...cr, s: 1.2, armF: [lerp(-0.6, -1.2, Math.sin(S.t * 8 + i) * 0.5 + 0.5), 0.6], mood: 'happy' }));
        v.headline(ctx, stations[i], x, 850, 30, { at: 0.2 + i * 0.1, font: v.FONT.mono, color: v.VP.inkSoft });
      });
      // a burger travels down the line
      const p = ((u - sy + 0.2) * 0.9) % 1;
      if (u > sy - 0.2) { ctx.save(); ctx.translate(lerp(110, 850, p), 760); burger(ctx, k, 0.25); ctx.restore(); }
      v.arrow(ctx, 120, 960, 820, 960, tween(u, fa - 0.2, fa + 0.4), v.VP.red, 9, 0);
      v.headline(ctx, 'faster', 300, 1020, 44, { at: fa, font: v.FONT.block, color: v.VP.red });
      v.headline(ctx, 'efficient', 650, 1020, 44, { at: ef, font: v.FONT.block, color: v.VP.red });
      v.cutout(ctx, 760, 220, { w: 300, h: 340, at: 0.2, enter: 'pop', border: 9 }, c => stopwatch(c, k, 120, (S.t * 0.5) % 1));
    },
  },
  { // 40.26 "They called it the Speedee Service System."
    start: 40.1, title: 'Speedee Service', trans: 'swipe', source: "McDonald's corporate history",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sp = S.at('Speedee');
      v.board(ctx, 'slate');
      S.fx.speedLines(ctx, u, sp - 0.1, sp + 1.6, { dir: 0, color: 'rgba(242,183,5,0.5)' });
      S.fx.punch(ctx, u, sp, 0.06, 0.3);
      v.headline(ctx, 'The *Speedee*\nService System', W / 2, 420, 92, { at: sp - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 860 });
      v.cutout(ctx, W / 2, 940, { w: 300, h: 320, ox: 150, oy: 300, at: sp + 0.4, enter: 'up', border: 9 }, c => { c.translate(0, -140); stopwatch(c, k, 110, tween(u, sp + 0.4, sp + 1.8)); });
    },
  },
  { // 43.00 "Then, a traveling salesman named Ray Kroc…"
    start: 42.9, title: 'Ray Kroc', trans: 'slide', source: 'Prince Castle Multimixer; Kroc visited in 1954',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sa = S.at('salesman'), rk = S.at('Ray');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.7)), W / 2, 560);
      v.photo(ctx, 340, 560, 560, 820, { rot: -0.03, at: 0, enter: 'drop', caption: 'Ray Kroc, 1954', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 20, { ...KROC, s: 2.3, armF: [-0.8, 0.9], hold: cc => k.parcel(cc, 0, -10, 70, 56, 1, P.brown), mood: 'happy', look: 0.1 });
      });
      v.cutout(ctx, 760, 920, { w: 340, h: 400, ox: 170, oy: 380, at: sa - 0.1, enter: 'pop', border: 9, rot: 0.06 }, c => multimixer(c, k, 0.95, S.t));
      v.label(ctx, 'MILKSHAKE-MIXER SALESMAN', 560, 120, 360, 330, tween(u, sa - 0.1, sa + 0.6), { color: RED, size: 24 });
      v.label(ctx, 'MULTIMIXER', 780, 440, 760, 600, tween(u, rk, rk + 0.5), { mono: true, size: 24 });
    },
  },
  { // 45.62 "…saw the potential and helped expand the business across America."
    start: 45.55, title: 'Across America', trans: 'push', source: 'Natural Earth; first Kroc store: Des Plaines, IL, 1955',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('expand'), am = S.at('America');
      const DP = [-87.88, 42.03];
      const DEST = [[-74, 40.7], [-80.2, 25.8], [-95.4, 29.8], [-104.99, 39.74], [-122.3, 47.6], [-118.24, 34.05], [-84.39, 33.75], [-90.2, 38.6], [-112.07, 33.45], [-71.06, 42.36], [-93.27, 44.98]];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.3, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-96, 37.5], span: 62, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        routes: DEST.map((d, i) => ({ from: DP, to: d, k: tween(u, ex - 0.2 + i * 0.1, ex + 0.5 + i * 0.1), bend: 0.15, color: RED, lw: 5 })),
        cities: [{ at: DP, name: 'Des Plaines, 1955', k: tween(u, 0.2, 0.7), dy: -64 }] });
      v.headline(ctx, 'Across *America*', W / 2, 990, 64, { at: am - 0.1, maxW: 820 });
    },
  },
  { // 49.72 "And that's how a small restaurant became a global fast food icon."
    start: 49.6, title: 'Global Icon', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('small'), gl = S.at('global'), ic = S.at('icon');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4.3)), W / 2, 560);
      v.cutout(ctx, 220, 900, { w: 330, h: 300, ox: 165, oy: 280, at: 0.05, enter: 'drop', border: 8 }, c => driveIn(c, k, 0.45));
      v.label(ctx, '1940', 220, 480, 220, 640, tween(u, sm - 0.2, sm + 0.4), { mono: true, size: 28 });
      v.arrow(ctx, 360, 800, 470, 720, tween(u, sm + 0.5, sm + 1.0), v.VP.red, 9, -0.35);
      const grow = tween(u, sm + 0.7, gl, ease.outBack);
      v.cutout(ctx, 680, 1000, { w: 520, h: 560, ox: 260, oy: 540, border: 11, scale: lerp(0.3, 1, grow), alpha: grow > 0 ? 1 : 0 }, c => archStand(c, k, 0.78));
      k.stamp(ctx, 'ICON', 660, 240, 90, tween(u, ic - 0.05, ic + 0.35), -0.16, RED);
    },
  },
  { // 54.24 outro: "Every legend has a beginning."
    start: 54.0, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => burger(c, k, 0.55), c => driveIn(c, k, 0.27), c => multimixer(c, k, 0.5, 0, 0)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1160, { w: 210, h: 220, ox: 105, oy: 205, at: 0.7 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.15, type: 'sizzle', gain: 0.4 }, { t: 1.3, type: 'marker', gain: 0.35 },
  { t: 2.7, type: 'pop', gain: 0.35 }, { t: 3.2, type: 'stamp', gain: 0.45 }, { t: 3.4, type: 'scratch', gain: 0.25 },
  { t: 4.5, type: 'pin', gain: 0.35 }, { t: 4.9, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 5.4, type: 'pin', gain: 0.3, pitch: 0.9 }, { t: 6.6, type: 'ding', gain: 0.3 },
  { t: 8.9, type: 'hit', gain: 0.5 },
  { t: 10.3, type: 'marker', gain: 0.4 }, { t: 10.7, type: 'pin', gain: 0.4 },
  { t: 11.65, type: 'scan', gain: 0.35 }, { t: 12.4, type: 'pop', gain: 0.35 }, { t: 13.1, type: 'pop', gain: 0.35, pitch: 1.15 },
  { t: 15.3, type: 'swish', gain: 0.35 }, { t: 16.6, type: 'pin', gain: 0.45 }, { t: 17.0, type: 'marker', gain: 0.4 },
  { t: 18.9, type: 'paper', gain: 0.45 }, { t: 20.2, type: 'marker', gain: 0.45 }, { t: 21.1, type: 'pen', gain: 0.35 },
  { t: 21.9, type: 'rumble', gain: 0.35 }, { t: 22.95, type: 'knock', gain: 0.3 }, { t: 22.7, type: 'footsteps', gain: 0.3 },
  { t: 24.66, type: 'hit', gain: 0.5 },
  { t: 25.85, type: 'counter', gain: 0.45 }, { t: 27.4, type: 'ding', gain: 0.35 },
  { t: 28.6, type: 'counter', gain: 0.4 }, { t: 30.75, type: 'stamp', gain: 0.6 }, { t: 30.9, type: 'door', gain: 0.25 },
  { t: 31.5, type: 'paper', gain: 0.4 }, { t: 32.4, type: 'pop', gain: 0.45 }, { t: 33.3, type: 'marker', gain: 0.4 },
  { t: 34.1, type: 'whoosh', gain: 0.35 }, { t: 34.3, type: 'pen', gain: 0.4 }, { t: 34.9, type: 'pen', gain: 0.35, pitch: 1.2 }, { t: 35.5, type: 'pen', gain: 0.35 },
  { t: 36.4, type: 'clack', gain: 0.35 }, { t: 36.4, type: 'sizzle', gain: 0.35 }, { t: 38.0, type: 'marker', gain: 0.4 }, { t: 39.2, type: 'ding', gain: 0.35 },
  { t: 40.9, type: 'zoom', gain: 0.4 }, { t: 41.0, type: 'hit', gain: 0.45 }, { t: 41.4, type: 'tick', gain: 0.4 },
  { t: 43.0, type: 'scan', gain: 0.35 }, { t: 44.0, type: 'pop', gain: 0.4 }, { t: 44.2, type: 'buzz', gain: 0.25 }, { t: 45.0, type: 'marker', gain: 0.35 },
  { t: 45.6, type: 'swish', gain: 0.35 }, { t: 47.3, type: 'whoosh', gain: 0.35 }, { t: 48.7, type: 'marker', gain: 0.4 },
  { t: 50.5, type: 'marker', gain: 0.4 }, { t: 51.2, type: 'riser', gain: 0.3 }, { t: 52.94, type: 'stamp', gain: 0.6 }, { t: 53.1, type: 'applause', gain: 0.3 },
  { t: 54.3, type: 'strum', gain: 0.45 }, { t: 55.0, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 112, root: 'E', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 7.8, mood: 'groove' }, { from: 7.8, to: 10.1, mood: 'tense' },
    { from: 10.1, to: 23.95, mood: 'groove' }, { from: 23.95, to: 25.75, mood: 'tense' }, { from: 25.75, to: 42.9, mood: 'drive' },
    { from: 42.9, to: 49.6, mood: 'groove' }, { from: 49.6, to: 54.0, mood: 'triumph' }, { from: 54.0, to: 58.4, mood: 'end' },
  ],
};
