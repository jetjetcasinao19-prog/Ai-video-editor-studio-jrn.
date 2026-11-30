// "How the Computer Mouse Started" — OTTOMAN VOX: Douglas Engelbart's idea,
// Bill English's 1964 wooden prototype with two metal wheels, and the 1968
// "Mother of All Demos". Ottoman-miniature cutouts on a Vox research board:
// timeline, a real map, an X-ray of the underside, a projected demo screen.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Douglas Engelbart, Stanford Research Institute (SRI), Menlo Park, California.
// - 1964: the first prototype, built by his engineer Bill English: a carved
//   wooden shell, one button, and two perpendicular metal wheels (X and Y).
// - 9 December 1968, San Francisco: the public demo later nicknamed "the Mother
//   of All Demos" (mouse, windows, hypertext links, video conferencing).
// - Sources: SRI International; Doug Engelbart Institute; Computer History Museum.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Computer Mouse Started',
  slug: 'computer-mouse-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 52.0,
  voice: 'voice.mp3',
  seed: 83,
  captionChars: 18,
  hook: { text: 'The first mouse was *WOOD*', label: 'COMPUTER MOUSE', until: 4.7, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 49.7 },
  freezes: [{ t: 26.6, dur: 0.9, label: 'NOT PLASTIC.', y: 0.28 }],
};

// ---------- the cast ----------
const ENGELBART = { robe: '#3a4656', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#3a2a20', beard: 'none' };
const ENGLISH = { robe: '#5a6b4a', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#6b4a32', beard: 'none', glasses: true };
const USER = { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', beard: 'short' };
const AUDIENCE = ['#2f4a6b', '#5a3b26', '#3d6b4f', '#26221e', '#7a2e22', '#4a5a6a'];
const WOOD = '#b07a45', WOOD_D = '#7a4f2a', WOOD_L = '#d4a06a', STEEL = '#9aa0a6', SCREEN = '#123020', PHOS = '#7cf2a0', RED = '#c8102e';

// ---------- props drawn for this story ----------
// The 1964 prototype seen from above at an angle: a carved wooden box, a red
// button, the cord. Centre of the base (0,0), ~ 300·s wide.
function woodMouse(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  // cord (the "tail")
  if (o.cord !== false) { c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(10, -260, 140, -260, 120, -380); k.stroke(c, P.ink, 12); k.stroke(c, '#5a5650', 8); }
  // front + side faces
  k.poly(c, [[-150, -20], [150, -20], [150, 40], [-150, 40]], WOOD_D, P.ink, 4);
  k.poly(c, [[150, -20], [190, -60], [190, 0], [150, 40]], '#6a4424', P.ink, 4);
  // top face
  const top = [[-150, -20], [150, -20], [190, -60], [190, -160], [-110, -160], [-150, -120]];
  k.poly(c, top, WOOD, P.ink, 4);
  c.save(); c.beginPath(); top.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-170, -150 + i * 16); c.bezierCurveTo(-60, -170 + i * 16, 60, -130 + i * 16, 200, -150 + i * 16); k.stroke(c, i % 2 ? WOOD_L : WOOD_D, 2); }
  c.restore();
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-150, -10 + i * 9); c.lineTo(150, -10 + i * 9); k.stroke(c, 'rgba(60,30,10,0.35)', 1.5); }
  // the red button near the front-right corner
  k.poly(c, [[90, -40], [150, -40], [170, -60], [110, -60]], RED, P.ink, 3);
  k.poly(c, [[90, -40], [150, -40], [150, -30], [90, -30]], '#8e0a1e', P.ink, 2);
  c.restore();
}
// The underside: two metal wheels at right angles (one reads X, one reads Y).
// Centre (0,0), ~ 420·s wide. spin = wheel rotation.
function mouseUnderside(c, k, s = 1, spin = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-210, -150, 420, 300, 24); k.fillStroke(c, WOOD, P.ink, 4);
  c.save(); c.beginPath(); c.roundRect(-210, -150, 420, 300, 24); c.clip();
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-220, -140 + i * 26); c.bezierCurveTo(-60, -160 + i * 26, 80, -120 + i * 26, 220, -140 + i * 26); k.stroke(c, i % 2 ? WOOD_L : WOOD_D, 2); } c.restore();
  const wheel = (x, y, horiz) => {
    c.save(); c.translate(x, y); if (!horiz) c.rotate(Math.PI / 2);
    k.rect(c, -96, -40, 192, 80, '#2a2622', P.ink, 3); // slot
    c.beginPath(); c.ellipse(0, 0, 80, 26, 0, 0, TAU); k.fillStroke(c, STEEL, P.ink, 3);
    for (let i = 0; i < 10; i++) { const a = spin + i * 0.63, x2 = Math.cos(a) * 76; if (Math.sin(a) > 0) { c.beginPath(); c.moveTo(x2, -22); c.lineTo(x2, 22); k.stroke(c, '#6e7378', 2.5); } }
    k.rect(c, -110, -6, 22, 12, '#c9cdd0', P.ink, 2); k.rect(c, 88, -6, 22, 12, '#c9cdd0', P.ink, 2); // axle
    c.restore();
  };
  wheel(-60, -40, true); wheel(110, 40, false);
  for (const [x, y] of [[-180, -120], [180, -120], [-180, 120], [180, 120]]) { k.circle(c, x, y, 9, '#c9cdd0', P.ink, 2); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); k.stroke(c, P.ink, 2); }
  c.restore();
}
// A grey plastic mouse, top view, for comparison. Centre (0,0), ~ 200·s long.
function plasticMouse(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -120); c.bezierCurveTo(80, -120, 90, -20, 80, 40); c.bezierCurveTo(70, 120, -70, 120, -80, 40); c.bezierCurveTo(-90, -20, -80, -120, 0, -120); c.closePath();
  k.fillStroke(c, o.color || '#d9d6cc', P.ink, 4);
  c.beginPath(); c.moveTo(0, -120); c.lineTo(0, -40); k.stroke(c, P.ink, 3);
  c.beginPath(); c.moveTo(-82, -40); c.quadraticCurveTo(0, -30, 82, -40); k.stroke(c, P.ink, 3);
  if (o.wheel) { c.beginPath(); c.roundRect(-9, -100, 18, 44, 8); k.fillStroke(c, '#4a4a4a', P.ink, 2); }
  if (o.cord !== false) { c.beginPath(); c.moveTo(0, -120); c.quadraticCurveTo(10, -170, -20, -210); k.stroke(c, P.ink, 7); k.stroke(c, '#8a8780', 4); }
  if (o.glow) { c.save(); c.globalAlpha = 0.6; k.circle(c, 0, 90, 10, '#ff4040', null); c.restore(); }
  c.restore();
}
// A 1960s display console: CRT in a cabinet, a keyboard. Bottom centre (0,0), ~ 520·s wide.
function console60s(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0; c.save(); c.scale(s, s);
  k.rect(c, -260, -520, 520, 380, '#c9c3b2', P.ink, 4);
  c.beginPath(); c.roundRect(-210, -480, 420, 300, 40); k.fillStroke(c, '#2a2622', P.ink, 4);
  c.beginPath(); c.roundRect(-190, -462, 380, 264, 34); c.fillStyle = SCREEN; c.fill();
  c.save(); c.beginPath(); c.roundRect(-190, -462, 380, 264, 34); c.clip();
  const R = rng(4); for (let i = 0; i < 9; i++) { c.fillStyle = PHOS; c.globalAlpha = 0.8; c.fillRect(-160, -440 + i * 26, 60 + R() * 240, 9); } c.globalAlpha = 1;
  if (o.cursor) { const [cx, cy] = o.cursor; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 22, cy + 30); c.lineTo(cx + 9, cy + 28); c.lineTo(cx + 2, cy + 40); c.closePath(); c.fillStyle = PHOS; c.fill(); }
  c.restore();
  k.rect(c, -280, -140, 560, 30, '#a9a291', P.ink, 3);
  c.beginPath(); c.moveTo(-250, -110); c.lineTo(250, -110); c.lineTo(280, 0); c.lineTo(-280, 0); c.closePath(); k.fillStroke(c, '#d8d2c2', P.ink, 3.5);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 12; q++) k.rect(c, -240 + q * 40 + r * 6, -98 + r * 24, 30, 18, '#f4f0e4', P.ink, 1.5);
  c.restore();
}
// A mainframe cabinet with two tape reels. Bottom centre (0,0), ~ 240·s wide, ~600 tall.
function mainframe(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -120, -600, 240, 600, '#d9d4c4', P.ink, 4);
  for (const y of [-470, -300]) { k.circle(c, 0, y, 76, '#3a3a3a', P.ink, 3); c.save(); c.translate(0, y); c.rotate(t * (y < -400 ? 1.5 : -1.2)); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); k.rect(c, -10, 14, 20, 50, '#bdbdb6', null); } c.restore(); k.circle(c, 0, y, 14, '#bdbdb6', P.ink, 2); }
  for (let i = 0; i < 8; i++) k.circle(c, -80 + i * 23, -170, 6, i % 3 ? '#e9b22b' : RED, P.ink, 1.2);
  k.rect(c, -100, -140, 200, 120, '#c9c3b2', P.ink, 2.5);
  c.restore();
}
// A punched card, w×h, centre (0,0).
function punchCard(c, k, w, h, seed = 1) {
  const P = k.P;
  c.beginPath(); c.moveTo(-w / 2 + 30, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.lineTo(-w / 2, -h / 2 + 30); c.closePath(); k.fillStroke(c, '#efe4c4', P.ink, 3);
  const R = rng(seed);
  for (let col = 0; col < 40; col++) for (let row = 0; row < 10; row++) {
    const x = -w / 2 + 30 + col * (w - 50) / 40, y = -h / 2 + 30 + row * (h - 50) / 10;
    c.font = `500 ${Math.round(h / 22)}px PlexMono`; c.fillStyle = 'rgba(90,70,40,0.55)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(row), x, y);
    if (R() < 0.12) k.rect(c, x - 4, y - 8, 8, 16, '#2a2622', null);
  }
}

export const scenes = [
  { // 0.00 "Imagine using a computer without a mouse."
    start: 0, title: 'The Computer Mouse',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ms = S.at('mouse');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.9)), W / 2, 500);
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(212,160,106,0.5)', alpha: 0.4 });
      v.cutout(ctx, W / 2 + 20, 600, { w: 760, h: 840, ox: 360, oy: 560, at: -0.12, enter: 'slap', border: 13, rot: -0.05 }, c => woodMouse(c, k, 1.85));
      v.label(ctx, 'THE 1964 MOUSE', 260, 140, 380, 330, tween(u, ms - 0.3, ms + 0.3), { color: RED, mono: true, size: 28 });
    },
  },
  { // 3.36 "Sounds difficult, right?"
    start: 2.45, title: 'Without One', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, di = S.at('difficult'), ri = S.at('right');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 1.8)), W / 2, 560);
      v.cutout(ctx, 560, 900, { w: 620, h: 600, ox: 310, oy: 560, at: 0, enter: 'drop', border: 10 }, c => console60s(c, k, 1.05));
      v.cutout(ctx, 170, 1000, { w: 280, h: 520, ox: 140, oy: 500, at: 0.1, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...USER, s: 1.55, armF: [lerp(-1.0, -1.5, Math.abs(Math.sin(S.t * 9))), 0.6], mood: u > di ? 'sad' : 'calm', look: 0.3 }));
      S.fx.shake(ctx, u, ri, 5, 0.3);
      k.stamp(ctx, 'NO MOUSE', 600, 160, 64, tween(u, di - 0.05, di + 0.35), -0.14, RED);
    },
  },
  { // 4.80 "But there was a time when this invention didn't even exist."
    start: 4.7, title: 'Before the Mouse', trans: 'push', source: 'Computer History Museum',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ti = S.at('time'), ex = S.at('exist');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.4)), W / 2, 560);
      [0, 1, 2].forEach(i => v.cutout(ctx, 170 + i * 300, 760, { w: 270, h: 660, ox: 135, oy: 630, at: 0.05 + i * 0.12, enter: 'up', border: 9 }, c => mainframe(c, k, 1.0, S.t)));
      v.cutout(ctx, W / 2, 940, { w: 640, h: 300, at: ti - 0.1, enter: 'slap', border: 9, rot: -0.04 }, c => punchCard(c, k, 600, 260, 3));
      v.label(ctx, 'PUNCHED CARDS', 760, 140, 560, 820, tween(u, ti + 0.2, ti + 0.7), { mono: true, size: 26 });
      v.cross(ctx, W / 2, 420, 110, tween(u, ex - 0.1, ex + 0.4));
    },
  },
  { // 8.26 "This is how the computer mouse started."
    start: 8.1, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('mouse'), 0.05, 0.3);
      v.chapter(ctx, 1, 'The *computer mouse*', tween(u, 0, 1.2));
    },
  },
  { // 10.80 "Back in the 1960s, an American inventor named…"
    start: 10.7, title: '1960s', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1960s'), am = S.at('American');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1950) / 30 * 760;
      S.cam(lerp(1.0, 1.25, tween(u, yr, yr + 1.2, ease.inOut)), lerp(W / 2, X(1965), tween(u, yr, yr + 1.2, ease.inOut)), 560);
      v.highlight(ctx, X(1960), 560, X(1970) - X(1960), 120, tween(u, yr, yr + 0.6));
      v.timeline(ctx, 90, 620, 760, 1950, 1980, tween(u, 0, 0.5), [{ y: 1964, text: 'Prototype', k: tween(u, am, am + 0.3), color: RED }, { y: 1968, text: 'Demo', k: tween(u, am + 0.25, am + 0.55), color: P.lapis }], { step: 2 });
    },
  },
  { // 13.76 "…Douglas Engelbart…"
    start: 13.6, title: 'Douglas Engelbart', trans: 'slide', source: 'SRI International; Doug Engelbart Institute',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, dg = S.at('Douglas'), wa = S.at('wanted');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.7)), W / 2, 560);
      v.photo(ctx, 390, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Douglas Engelbart', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        c.save(); c.translate(w * 0.8, h - 10); console60s(c, k, 0.55); c.restore();
        k.figure(c, w * 0.38, h - 10, { ...ENGELBART, s: 2.35, armF: [-0.8, 0.9], hold: cc => woodMouse(cc, k, 0.14, { cord: false }), look: 0.1, mood: 'calm' });
      });
      v.label(ctx, 'INVENTOR', 780, 220, 450, 360, tween(u, dg - 0.1, dg + 0.5), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'SRI, MENLO PARK', 780, 880, 600, 760, tween(u, wa - 0.2, wa + 0.4), { color: P.lapis, mono: true, size: 24 });
    },
  },
  { // 15.86 "…wanted to make computers easier for people to use."
    start: 16.25, title: 'Easier to Use', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ea = S.at('easier'), pe = S.at('people');
      v.board(ctx, 'slate');
      const move = tween(u, 0.1, ea + 0.4, ease.inOut);
      const cur = [lerp(-150, 60, move), lerp(-260, -330, move)];
      v.cutout(ctx, W / 2, 820, { w: 640, h: 620, ox: 320, oy: 580, at: 0, enter: 'drop', border: 10 }, c => console60s(c, k, 1.12, { cursor: cur }));
      v.headline(ctx, '*easier*', W / 2, 120, 96, { at: ea, font: v.FONT.block, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.headline(ctx, 'point, don’t type', W / 2, 230, 44, { at: pe, font: v.FONT.mono, color: v.VP.hi });
    },
  },
  { // 18.70 "In 1964,…"
    start: 18.55, title: '1964', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1964');
      const MP = [-122.18, 37.45];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-121.6, 37.6], span: 5, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        cities: [{ at: MP, name: 'Menlo Park (SRI)', k: tween(u, 0, 0.4), dx: 90, dy: 60 }, { at: [-122.42, 37.77], name: 'San Francisco', k: tween(u, 0.3, 0.7), dx: 60, dy: -70 }] });
      v.counter(ctx, W / 2, 900, 1960, 1964, tween(u, yr - 0.2, yr + 0.5), { size: 150, comma: false });
    },
  },
  { // 20.18 "…his team built the first working prototype of the computer mouse."
    start: 20.1, title: 'The Prototype', trans: 'slide', source: 'Built by engineer Bill English, 1964',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tm = S.at('team'), pr = S.at('prototype'), ms = S.at('mouse');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 4.0)), W / 2, 640);
      k.rect(ctx, 40, 760, W - 80, 40, WOOD_D, P.ink, 3);
      v.cutout(ctx, 230, 1000, { w: 280, h: 520, ox: 140, oy: 500, at: tm - 0.2, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...ENGLISH, s: 1.55, armF: [lerp(-1.0, -1.4, Math.abs(Math.sin(S.t * 8))), 0.5], hold: cc => { k.rect(cc, -4, -40, 8, 46, '#8a8780', P.ink, 1.5); }, look: 0.5, mood: 'happy' }));
      const built = tween(u, tm, pr + 0.5);
      v.cutout(ctx, 600, 780, { w: 460, h: 420, ox: 230, oy: 290, at: tm, enter: 'pop', border: 10, scale: lerp(0.7, 1, built) }, c => woodMouse(c, k, 1.05 , { cord: built > 0.6 }));
      if (u > tm + 0.3 && u < pr + 0.6) S.fx.burst(ctx, u, tm + 0.3, 600, 700, { kind: 'dust', n: 18, colors: [WOOD_L, WOOD, '#e9d3b0'] });
      v.label(ctx, 'BILL ENGLISH, ENGINEER', 300, 200, 230, 520, tween(u, tm, tm + 0.6), { mono: true, size: 24 });
      v.label(ctx, 'FIRST WORKING PROTOTYPE', 640, 1000, 620, 820, tween(u, pr - 0.1, pr + 0.5), { color: RED, mono: true, size: 24 });
      S.fx.rings(ctx, u, ms, 600, 700, { color: v.VP.hi });
    },
  },
  { // 24.24 "But here's the surprising part."
    start: 24.15, title: 'The Surprise', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('surprising'), 0.05, 0.3);
      v.chapter(ctx, 2, 'The *surprising* part', tween(u, 0, 1.2));
    },
  },
  { // 25.86 "It wasn't made of plastic."
    start: 25.8, title: 'Not Plastic', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wa = S.at("wasn't"), pl = S.at('plastic');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 540, { w: 420, h: 560, at: 0, enter: 'drop', border: 11, rot: 0.06 }, c => plasticMouse(c, k, 1.9, { wheel: true }));
      v.cross(ctx, W / 2, 520, 220, tween(u, pl - 0.1, pl + 0.4));
      v.headline(ctx, '*plastic?*', W / 2, 980, 80, { at: wa, font: v.FONT.block });
    },
  },
  { // 27.66 "Its original design had a wooden shell…"
    start: 27.6, title: 'A Wooden Shell', trans: 'swipe', source: 'Computer History Museum',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('wooden'), sh = S.at('shell');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.18, tween(u, wo - 0.3, sh + 0.5, ease.inOut)), W / 2, 560);
      v.cutout(ctx, W / 2, 700, { w: 760, h: 760, ox: 360, oy: 520, at: 0, enter: 'up', border: 12 }, c => woodMouse(c, k, 1.8));
      v.label(ctx, 'CARVED WOOD', 760, 180, 520, 480, tween(u, wo - 0.1, wo + 0.5), { color: RED, size: 30 });
      v.circle(ctx, W / 2 + 40, 580, 340, 210, tween(u, sh, sh + 0.5), RED, 8);
    },
  },
  { // 29.76 "…and two metal wheels underneath."
    start: 29.75, title: 'Two Metal Wheels', trans: 'spin', source: 'Computer History Museum',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tw = S.at('two'), me = S.at('metal'), un = S.at('underneath');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 520, { w: 900, h: 680, at: 0, enter: 'drop', border: 12 }, c => mouseUnderside(c, k, 2.0, S.t * 3));
      v.label(ctx, 'X WHEEL', 220, 120, 340, 440, tween(u, tw, tw + 0.5), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 28 });
      v.label(ctx, 'Y WHEEL', 760, 980, 690, 600, tween(u, me, me + 0.5), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 28 });
      v.arrow(ctx, 160, 940, 460, 940, tween(u, un - 0.1, un + 0.3), RED, 8, 0);
      v.arrow(ctx, 880, 860, 880, 620, tween(u, un + 0.1, un + 0.5), RED, 8, 0);
    },
  },
  { // 32.72 "In 1968,…"
    start: 32.55, title: '1968', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1968');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 400, 1964, 1968, tween(u, yr - 0.2, yr + 0.6), { size: 200, comma: false });
      v.clipping(ctx, W / 2, 800, 640, 280, { kind: 'pamphlet', masthead: 'Fall Joint Computer Conference', date: 'SAN FRANCISCO · 9 DECEMBER 1968', headline: 'Session for 90 minutes', headSize: 34, at: yr + 0.2, enter: 'slap', rot: -0.03, tape: true });
    },
  },
  { // 34.16 "…Engelbart publicly demonstrated his invention,…"
    start: 34.1, title: 'The Demo', trans: 'zoom', source: 'Doug Engelbart Institute',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('demonstrated'), iv = S.at('invention');
      ctx.fillStyle = '#1a1a22'; ctx.fillRect(0, 0, W, H);
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.9)), W / 2, 480);
      // projected screen
      const lit = tween(u, 0, 0.5);
      ctx.save(); ctx.globalAlpha = lit; ctx.fillStyle = '#dfe9e2'; ctx.fillRect(130, 80, 680, 460); ctx.restore();
      if (lit > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(130, 80, 680, 460); ctx.clip();
        ctx.fillStyle = SCREEN; ctx.fillRect(140, 90, 330, 440);
        const R = rng(6); for (let i = 0; i < 12; i++) { ctx.fillStyle = PHOS; ctx.fillRect(160, 110 + i * 34, 60 + R() * 220, 10); }
        ctx.fillStyle = '#b9b2a3'; ctx.fillRect(480, 90, 320, 440);
        ctx.save(); ctx.translate(640, 520); k.figure(ctx, 0, 0, { ...ENGELBART, s: 1.4, look: 0.1 }); ctx.restore();
        ctx.restore();
      }
      // audience heads, back view
      for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = 40 + i * 110 + (row % 2) * 55, y = 880 + row * 70; k.circle(ctx, x, y, 34, AUDIENCE[(i + row) % AUDIENCE.length], P.ink, 2.5); k.rect(ctx, x - 50, y + 20, 100, 90, AUDIENCE[(i + row + 2) % AUDIENCE.length], P.ink, 2.5); }
      // Engelbart at his console, lower left
      v.cutout(ctx, 200, 820, { w: 300, h: 480, ox: 150, oy: 460, at: de - 0.3, enter: 'up', border: 9 }, c => { k.figure(c, 0, 0, { ...ENGELBART, s: 1.35, armF: [-0.9, 0.9], hold: cc => woodMouse(cc, k, 0.12, { cord: false }), look: -0.4 }); });
      v.label(ctx, 'ABOUT 1,000 PEOPLE', 700, 720, 700, 880, tween(u, iv - 0.2, iv + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 37.08 "…showing the world a new way to interact with computers."
    start: 37.0, title: 'A New Way', trans: 'slide', source: 'The "Mother of All Demos", 9 Dec 1968',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('world'), nw = S.at('new'), it = S.at('interact');
      v.board(ctx, 'slate');
      S.cam(lerp(1.05, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, 520);
      const sx = 120, sy = 120, sw = 700, sh = 520;
      ctx.fillStyle = '#1d1a17'; ctx.fillRect(sx - 14, sy - 14, sw + 28, sh + 28);
      ctx.fillStyle = SCREEN; ctx.fillRect(sx, sy, sw, sh);
      // two windows
      ctx.strokeStyle = PHOS; ctx.lineWidth = 3; ctx.strokeRect(sx + 30, sy + 30, 340, 460); ctx.strokeRect(sx + 400, sy + 30, 270, 220);
      const R = rng(9); for (let i = 0; i < 11; i++) { ctx.fillStyle = PHOS; ctx.globalAlpha = 0.8; ctx.fillRect(sx + 50, sy + 60 + i * 38, 60 + R() * 220, 9); } ctx.globalAlpha = 1;
      // a link that gets clicked
      const click = tween(u, nw - 0.2, nw + 0.2);
      ctx.fillStyle = click > 0.9 ? v.VP.hi : PHOS; ctx.fillRect(sx + 50, sy + 250, 160, 12);
      if (click > 0.9) { ctx.strokeStyle = v.VP.hi; ctx.strokeRect(sx + 400, sy + 280, 270, 210); for (let i = 0; i < 4; i++) { ctx.fillStyle = v.VP.hi; ctx.fillRect(sx + 420, sy + 310 + i * 40, 160 + i * 10, 9); } }
      const mv = tween(u, 0, nw - 0.2, ease.inOut), cx = lerp(sx + 560, sx + 130, mv), cy = lerp(sy + 120, sy + 262, mv);
      ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -26); ctx.lineTo(-10, -26); ctx.closePath(); ctx.fillStyle = PHOS; ctx.fill(); ctx.restore(); // Engelbart's "bug" pointer
      v.label(ctx, 'THE "BUG" (POINTER)', 700, 760, cx, cy, tween(u, wo - 0.2, wo + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      v.label(ctx, 'CLICK → LINK', 260, 760, sx + 130, sy + 262, tween(u, nw + 0.2, nw + 0.7), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'windows · links · *video call*', W / 2, 960, 40, { at: it, font: v.FONT.mono, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 40.44 "That simple wooden device helped shape the way we use computers today."
    start: 40.3, title: 'Today', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wd = S.at('wooden'), sh = S.at('shape'), td = S.at('today');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4.4)), W / 2, 560);
      v.cutout(ctx, 260, 640, { w: 420, h: 420, ox: 200, oy: 260, at: 0.05, enter: 'drop', border: 10 }, c => woodMouse(c, k, 0.95));
      v.label(ctx, '1964', 260, 180, 260, 330, tween(u, wd - 0.2, wd + 0.4), { mono: true, size: 28 });
      v.arrow(ctx, 430, 560, 600, 560, tween(u, sh - 0.2, sh + 0.3), RED, 9, -0.3);
      v.cutout(ctx, 740, 620, { w: 300, h: 440, at: sh, enter: 'pop', border: 10 }, c => plasticMouse(c, k, 1.4, { wheel: true, color: '#3a3a3a', glow: true }));
      v.label(ctx, 'TODAY', 740, 980, 740, 820, tween(u, td - 0.2, td + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 44.94 "From a wooden box to an essential computer tool,…"
    start: 44.75, title: 'Essential', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bx = S.at('box'), es = S.at('essential'), tl = S.at('tool');
      v.board(ctx, 'kraft');
      const items = [
        [1964, c => woodMouse(c, k, 0.65, { cord: false })],
        ['1980s', c => plasticMouse(c, k, 1.0, { color: '#e3dccb' })],
        ['TODAY', c => plasticMouse(c, k, 1.0, { wheel: true, color: '#3a3a3a', glow: true, cord: false })],
      ];
      items.forEach(([yr, art], i) => {
        const x = 160 + i * 310, at = (i === 0 ? bx - 0.3 : bx + 0.1 + i * 0.25);
        v.cutout(ctx, x, 560, { w: 280, h: 320, at, enter: 'up', border: 9 }, art);
        v.headline(ctx, String(yr), x, 790, 40, { at, font: v.FONT.mono, color: v.VP.ink });
      });
      v.arrow(ctx, 100, 900, 840, 900, tween(u, bx, es + 0.3), RED, 9, 0);
      k.stamp(ctx, 'ESSENTIAL', W / 2, 200, 74, tween(u, tl - 0.05, tl + 0.35), -0.12, RED);
    },
  },
  { // 48.22 outro: "…every legend has a beginning."
    start: 47.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => woodMouse(c, k, 0.42, { cord: false }), c => { c.translate(0, -40); mouseUnderside(c, k, 0.32, 0); }, c => plasticMouse(c, k, 0.62, { wheel: true, color: '#3a3a3a', cord: false })];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 170, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'click', gain: 0.4 }, { t: 2.3, type: 'click', gain: 0.4, pitch: 1.2 },
  { t: 3.0, type: 'clack', gain: 0.35 }, { t: 3.56, type: 'stamp', gain: 0.45 }, { t: 4.2, type: 'buzzer', gain: 0.25 },
  { t: 4.8, type: 'static', gain: 0.2 }, { t: 5.3, type: 'slam', gain: 0.35 }, { t: 7.0, type: 'marker', gain: 0.45 },
  { t: 9.4, type: 'hit', gain: 0.5 },
  { t: 11.1, type: 'marker', gain: 0.4 }, { t: 12.55, type: 'pin', gain: 0.4 }, { t: 12.8, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 13.7, type: 'scan', gain: 0.35 }, { t: 13.8, type: 'pop', gain: 0.3 }, { t: 14.9, type: 'marker', gain: 0.35 },
  { t: 16.3, type: 'glitch', gain: 0.2 }, { t: 16.45, type: 'click', gain: 0.45 }, { t: 17.2, type: 'ding', gain: 0.35 },
  { t: 18.6, type: 'pin', gain: 0.4 }, { t: 18.75, type: 'counter', gain: 0.45 },
  { t: 20.3, type: 'knock', gain: 0.35 }, { t: 20.7, type: 'knock', gain: 0.3, pitch: 1.2 }, { t: 21.4, type: 'pop', gain: 0.4 }, { t: 21.9, type: 'marker', gain: 0.4 }, { t: 23.2, type: 'sparkle', gain: 0.35 },
  { t: 24.7, type: 'hit', gain: 0.5 },
  { t: 25.9, type: 'pop', gain: 0.35 }, { t: 26.55, type: 'buzzer', gain: 0.35 },
  { t: 27.7, type: 'swish', gain: 0.35 }, { t: 29.05, type: 'knock', gain: 0.4 }, { t: 29.35, type: 'marker', gain: 0.45 },
  { t: 30.1, type: 'clank', gain: 0.4 }, { t: 30.5, type: 'marker', gain: 0.35 }, { t: 31.3, type: 'slide', gain: 0.3 },
  { t: 32.75, type: 'counter', gain: 0.45 }, { t: 33.0, type: 'slam', gain: 0.4 },
  { t: 34.2, type: 'crowd', gain: 0.35 }, { t: 35.1, type: 'shutter', gain: 0.3 }, { t: 36.0, type: 'applause', gain: 0.3 },
  { t: 37.1, type: 'click', gain: 0.4 }, { t: 37.8, type: 'click', gain: 0.5 }, { t: 38.0, type: 'ding', gain: 0.35 }, { t: 38.6, type: 'marker', gain: 0.35 },
  { t: 41.0, type: 'marker', gain: 0.35 }, { t: 42.2, type: 'whoosh', gain: 0.35 }, { t: 42.4, type: 'pop', gain: 0.4 }, { t: 43.9, type: 'click', gain: 0.4 },
  { t: 45.0, type: 'pop', gain: 0.35 }, { t: 45.6, type: 'pop', gain: 0.35, pitch: 1.15 }, { t: 45.9, type: 'pop', gain: 0.35, pitch: 1.3 }, { t: 47.14, type: 'stamp', gain: 0.6 },
  { t: 48.25, type: 'strum', gain: 0.45 }, { t: 49.0, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'E', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 8.1, mood: 'sad' }, { from: 8.1, to: 10.7, mood: 'tense' },
    { from: 10.7, to: 24.15, mood: 'groove' }, { from: 24.15, to: 25.8, mood: 'tense' }, { from: 25.8, to: 32.55, mood: 'drive' },
    { from: 32.55, to: 40.3, mood: 'triumph' }, { from: 40.3, to: 47.9, mood: 'groove' }, { from: 47.9, to: 52.0, mood: 'end' },
  ],
};
