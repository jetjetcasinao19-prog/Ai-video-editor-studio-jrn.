// "How Video Games Started" — OTTOMAN VOX: Tennis for Two at Brookhaven's
// 1958 visitors' day: an oscilloscope, an analog computer built for physics,
// two hand controllers and a glowing dot; then Spacewar! and the arcades.
// Ottoman-miniature cutouts on a Vox research board.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - October 1958, Brookhaven National Laboratory, Upton, Long Island, New York:
//   physicist William Higginbotham, with technician Robert V. Dvorak, built
//   Tennis for Two for the lab's annual visitors' days.
// - It ran on a Donner Model 30 analog computer (built for physics calculations,
//   e.g. trajectories) and showed a side view of a court on a 5-inch oscilloscope.
// - Controllers: a box with a knob (angle) and a button (hit).
// - Hundreds of visitors lined up to play.
// - Spacewar! (1962) was written at MIT on a DEC PDP-1.
// - Arcade era: Computer Space (1971), Pong (1972).
// Sources: Brookhaven National Laboratory; Smithsonian.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Video Games Started',
  slug: 'video-games-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 67.6,
  voice: 'voice.mp3',
  seed: 181,
  captionChars: 18,
  hook: { text: 'Gaming began in a *SCIENCE LAB*', label: 'VIDEO GAMES', until: 7.3, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 65.1 },
  freezes: [{ t: 41.6, dur: 0.85, label: 'THEY LINED UP.', y: 0.26 }],
};

// ---------- the cast ----------
const HIGGINBOTHAM = { robe: '#3a4656', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#8a7a68', beard: 'none', glasses: true };
const DVORAK = { robe: '#5a6b4a', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#3a2a20', beard: 'none' };
const VISITORS = [
  { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'cap', hatColor: '#2a1c12', beard: 'none' },
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'short' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#8e2414', hat: 'turban', hatColor: '#f8f2e2', beard: 'none' },
  { robe: '#a99ac6', inner: '#f8f2e2', sash: '#d6973a', hat: 'cap', hatColor: '#5a3b26', beard: 'none' },
  { robe: '#d6973a', inner: '#f8f2e2', sash: '#20408f', hat: 'fez', hatColor: '#c4371f', beard: 'none', mustache: true },
  { robe: '#5a3b26', inner: '#f8f2e2', sash: '#3d8458', hat: 'cap', hatColor: '#c4371f', beard: 'short' },
];
const RED = '#d7342a', SCREEN = '#0b1410', PHOS = '#7cf2a0', BEIGE = '#d8d2c2', STEEL = '#8a9096';

// ---------- props drawn for this story ----------
// Where the ball is at time t (side view): x -1..1 rally, y bounce height 0..1.
function ballAt(t) {
  const per = 2.4, ph = (t % per) / per, dir = Math.floor(t / per) % 2 ? -1 : 1;
  const x = dir * lerp(-0.85, 0.85, ph);
  const b = (ph * 2) % 1, y = Math.sin(b * Math.PI) * (ph < 0.5 ? 0.9 : 0.55);
  return [x, y];
}
// The oscilloscope: round green screen, court line, net, glowing ball with trail.
// Centre (0,0), radius r of the screen.
function scope(c, k, r, t, o = {}) {
  const P = k.P;
  if (o.case !== false) { c.beginPath(); c.roundRect(-r * 1.35, -r * 1.3, r * 2.7, r * 2.6, r * 0.2); k.fillStroke(c, '#3a3f46', P.ink, 4); for (let i = 0; i < 3; i++) k.circle(c, -r * 0.7 + i * r * 0.7, r * 1.1, r * 0.1, '#c9cdd0', P.ink, 2); }
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = SCREEN; c.fill(); k.stroke(c, P.ink, 4);
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.96, 0, TAU); c.clip();
  c.strokeStyle = 'rgba(124,242,160,0.12)'; c.lineWidth = 1; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * r / 4, -r); c.lineTo(i * r / 4, r); c.moveTo(-r, i * r / 4); c.lineTo(r, i * r / 4); c.stroke(); }
  c.shadowColor = PHOS; c.shadowBlur = r * 0.12; c.strokeStyle = PHOS; c.lineWidth = r * 0.03;
  const gy = r * 0.45; c.beginPath(); c.moveTo(-r * 0.85, gy); c.lineTo(r * 0.85, gy); c.stroke();
  c.beginPath(); c.moveTo(0, gy); c.lineTo(0, gy - r * 0.18); c.stroke();
  if (o.ball !== false) {
    for (let j = 6; j >= 0; j--) { const [bx, by] = ballAt(t - j * 0.04); c.globalAlpha = 1 - j / 7; c.beginPath(); c.arc(bx * r * 0.8, gy - by * r * 0.75, r * 0.045, 0, TAU); c.fillStyle = PHOS; c.fill(); }
    c.globalAlpha = 1;
  }
  c.restore();
}
// A Donner-style analog computer: cabinet, patch panel with cables, meters.
function analogComputer(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -240, -420, 480, 420, BEIGE, P.ink, 4);
  k.rect(c, -220, -400, 440, 200, '#2a2622', P.ink, 3);
  const R = rng(5); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) k.circle(c, -190 + i * 54, -370 + j * 46, 7, '#c9a227', P.ink, 1.2);
  for (let i = 0; i < 6; i++) { const a = [-190 + Math.floor(R() * 8) * 54, -370 + Math.floor(R() * 4) * 46], b = [-190 + Math.floor(R() * 8) * 54, -370 + Math.floor(R() * 4) * 46]; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 60, b[0], b[1]); k.stroke(c, [RED, '#20408f', '#3d8458', '#d6973a'][i % 4], 4); }
  for (let i = 0; i < 4; i++) { const x = -160 + i * 107; k.circle(c, x, -130, 38, '#f4f1e8', P.ink, 3); c.save(); c.translate(x, -130); c.rotate(-1 + Math.sin(t * 2 + i) * 0.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -30); k.stroke(c, RED, 3); c.restore(); }
  for (let i = 0; i < 8; i++) k.circle(c, -190 + i * 54, -50, 12, '#3a3a40', P.ink, 2);
  c.restore();
}
// A Tennis for Two controller: small box with a knob and a button. Centre (0,0).
function controller(c, k, s = 1, press = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-90, -50, 180, 100, 14); k.fillStroke(c, '#5a5f64', P.ink, 3);
  k.circle(c, -36, 0, 30, '#c9cdd0', P.ink, 3); c.beginPath(); c.moveTo(-36, 0); c.lineTo(-36, -26); k.stroke(c, P.ink, 4);
  k.circle(c, 44, 0 + press * 4, 18, RED, P.ink, 3);
  c.beginPath(); c.moveTo(0, 50); c.quadraticCurveTo(20, 110, -40, 150); k.stroke(c, P.ink, 5);
  c.restore();
}
// A DEC PDP-1 with Spacewar! on its round CRT. Base centre (0,0).
function pdp1(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -260, -460, 280, 460, '#c9c3b2', P.ink, 4); for (let i = 0; i < 18; i++) k.circle(c, -230 + (i % 6) * 40, -400 + Math.floor(i / 6) * 40, 7, (Math.floor(t * 3) + i) % 4 ? '#3a3a3a' : '#e9b22b', P.ink, 1.2);
  k.rect(c, 40, -380, 220, 260, '#3a3f46', P.ink, 4);
  c.beginPath(); c.arc(150, -250, 90, 0, TAU); c.fillStyle = SCREEN; c.fill(); k.stroke(c, P.ink, 3);
  c.save(); c.beginPath(); c.arc(150, -250, 86, 0, TAU); c.clip(); c.translate(150, -250);
  const R = rng(3); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(200,255,220,0.7)'; c.fillRect((R() - 0.5) * 170, (R() - 0.5) * 170, 2, 2); }
  c.shadowColor = PHOS; c.shadowBlur = 8; c.fillStyle = PHOS; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill();
  for (const [ph, sd] of [[0, 1], [Math.PI, -1]]) { const a = t * 0.8 + ph, x = Math.cos(a) * 55, y = Math.sin(a) * 40; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2 * sd); c.beginPath(); c.moveTo(0, -12); c.lineTo(7, 10); c.lineTo(-7, 10); c.closePath(); c.strokeStyle = PHOS; c.lineWidth = 2; c.stroke(); c.restore(); }
  c.restore();
  k.rect(c, 20, -100, 260, 100, BEIGE, P.ink, 3);
  c.restore();
}
// An upright arcade cabinet. Base (0,0), ~ 200·s wide.
function arcade(c, k, s = 1, col = '#c4371f', t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-100, 0); c.lineTo(-100, -420); c.lineTo(-60, -460); c.lineTo(100, -460); c.lineTo(100, 0); c.closePath(); k.fillStroke(c, col, P.ink, 4);
  k.rect(c, -80, -440, 160, 50, '#1d1a17', P.ink, 2); c.font = '400 26px ArchivoBlack'; c.fillStyle = '#f2b705'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARCADE', 0, -414);
  k.rect(c, -80, -380, 160, 140, SCREEN, P.ink, 3);
  c.save(); c.beginPath(); c.rect(-80, -380, 160, 140); c.clip(); c.fillStyle = PHOS; const bx = Math.sin(t * 3) * 60, by = Math.cos(t * 2.2) * 50; c.fillRect(-70, -330, 6, 40); c.fillRect(64, -330 + Math.sin(t * 3) * 20, 6, 40); c.fillRect(bx - 4, -310 + by * 0.6 - 4, 8, 8); c.restore();
  c.beginPath(); c.moveTo(-90, -230); c.lineTo(90, -230); c.lineTo(100, -180); c.lineTo(-100, -180); c.closePath(); k.fillStroke(c, '#2a2622', P.ink, 3);
  k.circle(c, -40, -205, 12, '#f2b705', P.ink, 2); k.circle(c, 30, -205, 10, '#2f6fb3', P.ink, 2); k.circle(c, 60, -205, 10, '#3d8458', P.ink, 2);
  c.restore();
}
// A modern game controller. Centre (0,0), ~ 260·s wide.
function gamepad(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-120, -40); c.quadraticCurveTo(0, -70, 120, -40); c.quadraticCurveTo(170, 60, 110, 80); c.quadraticCurveTo(60, 70, 40, 30); c.lineTo(-40, 30); c.quadraticCurveTo(-60, 70, -110, 80); c.quadraticCurveTo(-170, 60, -120, -40); c.closePath(); k.fillStroke(c, '#2a2a30', P.ink, 3);
  k.rect(c, -90, -14, 50, 16, '#8a9096', null); k.rect(c, -73, -31, 16, 50, '#8a9096', null);
  [[70, -24, RED], [94, 0, '#3d8458'], [46, 0, '#2f6fb3'], [70, 24, '#f2b705']].forEach(([x, y, col]) => k.circle(c, x, y, 10, col, P.ink, 1.5));
  c.restore();
}

export const scenes = [
  { // 0.02 "What if I told you video games once ran on a machine…"
    start: 0, title: 'Video Games',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ga = S.at('games');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.45)), W / 2, 380);
      S.fx.rays(ctx, W / 2, 340, u, { color: 'rgba(124,242,160,0.35)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 360, { w: 680, h: 660, at: -0.12, enter: 'slap', border: 12, rot: -0.03 }, c => scope(c, k, 230, S.t));
      v.label(ctx, 'TENNIS FOR TWO, 1958', 700, 60, 560, 160, tween(u, ga - 0.3, ga + 0.2), { color: RED, mono: true, size: 22 });
    },
  },
  { // 2.30 "…originally designed for scientific calculations?"
    start: 2.45, title: 'A Science Machine', trans: 'whip', source: 'Donner Model 30 analog computer',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('designed'), sc = S.at('scientific');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, W / 2, 620, { w: 620, h: 520, ox: 310, oy: 500, at: 0, enter: 'up', border: 10 }, c => analogComputer(c, k, 1.1, S.t));
      v.label(ctx, 'BUILT FOR PHYSICS', W / 2, 60, W / 2, 200, tween(u, de, de + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 4.74 "…scientific calculations?"
    start: 4.7, title: 'Physics Maths', trans: 'push', source: 'Analog computers solved trajectories',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sc = S.at('scientific');
      v.board(ctx, 'slate');
      const lines = ['x(t) = v·cos θ · t', 'y(t) = v·sin θ · t − ½gt²', 'drag, bounce…'];
      lines.forEach((ln, i) => { const kk = tween(u, 0.1 + i * 0.5, 0.6 + i * 0.5); if (kk <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(80, 180 + i * 150, 820 * kk, 130); ctx.clip(); ctx.font = v.FONT.hand(64); ctx.fillStyle = '#f4f1e8'; ctx.textBaseline = 'middle'; ctx.fillText(ln, 100, 245 + i * 150); ctx.restore(); });
      ctx.save(); ctx.strokeStyle = v.VP.hi; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const f = i / 30; if (f > tween(u, 0.6, 2.2)) break; const x = 140 + f * 700, y = 900 - Math.sin(f * Math.PI) * 200; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      v.label(ctx, 'SCIENTIFIC CALCULATIONS', W / 2, 1010, W / 2, 900, tween(u, sc, sc + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 7.56 "The story begins in 1958…"
    start: 7.3, title: '1958', trans: 'tear',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1958');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 440, 1940, 1958, tween(u, 0.05, Math.max(0.8, yr + 0.5)), { size: 220, comma: false });
      v.headline(ctx, 'the story *begins*', W / 2, 720, 56, { at: 0.2 });
    },
  },
  { // 9.58 "…at Brookhaven National Laboratory in New York."
    start: 9.5, title: 'Brookhaven Lab', trans: 'zoom', source: 'Natural Earth; Upton, Long Island',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, br = S.at('Brookhaven'), ny = S.at('New');
      const BNL = [-72.87, 40.87];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-73.4, 41.0], span: 3.2, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        cities: [{ at: BNL, name: 'Brookhaven Lab', k: tween(u, br - 0.2, br + 0.3), dy: -64 }, { at: [-74.0, 40.71], name: 'New York City', k: tween(u, ny - 0.2, ny + 0.3), dx: -40, dy: 64 }] });
    },
  },
  { // 13.42 "A physicist named William Higginbotham…"
    start: 13.3, title: 'William Higginbotham', trans: 'slide', source: 'Brookhaven National Laboratory',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ph = S.at('physicist'), wi = S.at('William');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.8)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'William Higginbotham', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...HIGGINBOTHAM, s: 2.6, armF: [-0.5, 1.0] }); });
      v.label(ctx, 'PHYSICIST', 780, 240, 440, 330, tween(u, ph - 0.1, ph + 0.4), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'HEAD OF INSTRUMENTATION', 740, 900, 600, 760, tween(u, wi + 0.4, wi + 0.9), { mono: true, size: 20 });
    },
  },
  { // 15.66 "…wanted to make the laboratory's public exhibition more exciting."
    start: 16.1, title: "Visitors' Day", trans: 'push', source: "Brookhaven's annual visitors' days",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pu = S.at('public'), ex = S.at('exciting');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, W, 760);
      for (let i = 0; i < 3; i++) v.cutout(ctx, 180 + i * 290, 420, { w: 220, h: 200, at: 0.05 + i * 0.1, enter: 'drop', border: 7, rot: (i - 1) * 0.03 }, c => { k.rect(c, -90, -70, 180, 140, '#f4f1e8', P.ink, 2.5); for (let j = 0; j < 5; j++) k.rect(c, -70, -50 + j * 22, 100 + (j % 2) * 30, 8, 'rgba(29,26,23,0.4)', null); });
      VISITORS.slice(0, 4).forEach((vi, i) => v.cutout(ctx, 150 + i * 230, 1040, { w: 200, h: 380, ox: 100, oy: 360, at: pu - 0.2 + i * 0.1, enter: 'up', border: 7 }, c => k.figure(c, 0, 0, { ...vi, s: 1.15, mood: 'sad', look: 0.4 })));
      k.stamp(ctx, 'BORING?', W / 2, 640, 60, tween(u, ex - 0.4, ex), -0.12, RED);
    },
  },
  { // 20.00 "So, with help from technician Robert Dvorak,…"
    start: 19.9, title: 'Robert Dvorak', trans: 'slide', source: 'Brookhaven National Laboratory',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, te = S.at('technician'), ro = S.at('Robert');
      v.board(ctx, 'cream');
      v.photo(ctx, 380, 560, 600, 840, { rot: 0.03, at: 0, enter: 'drop', caption: 'Robert V. Dvorak', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...DVORAK, s: 2.6, armF: [-1.0, 0.8], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(30, -40); k.stroke(cc, '#c9a227', 5); } }); });
      v.label(ctx, 'TECHNICIAN', 780, 240, 440, 330, tween(u, te - 0.1, te + 0.4), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'BUILT IT IN ~3 WEEKS', 760, 900, 600, 760, tween(u, ro + 0.5, ro + 1.0), { color: RED, mono: true, size: 20 });
    },
  },
  { // 23.02 "…he created something unusual."
    start: 22.9, title: 'Something Unusual', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, un = S.at('unusual');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 480, u, { color: 'rgba(124,242,160,0.4)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 480, { w: 600, h: 580, at: 0, enter: 'drop', border: 11 }, c => scope(c, k, 200, S.t, { ball: u > un - 0.2 }));
      S.fx.rings(ctx, u, un, W / 2, 480, { color: PHOS });
      v.headline(ctx, 'something *unusual*', W / 2, 960, 56, { at: un - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 25.44 "It was called Tennis for Two."
    start: 25.3, title: 'Tennis for Two', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, te = S.at('Tennis');
      v.board(ctx, 'grid');
      v.headline(ctx, '*Tennis* for Two', W / 2, 420, 110, { at: te - 0.2, font: v.FONT.block, maxW: 900 });
      ctx.save(); ctx.strokeStyle = PHOS; ctx.shadowColor = PHOS; ctx.shadowBlur = 10; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = 140 + i * 20, y = 760 - Math.sin(i / 40 * Math.PI) * 180; if (i / 40 > tween(u, te, te + 1.2)) break; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      ctx.fillStyle = v.VP.ink; ctx.fillRect(130, 760, 820, 6); ctx.fillRect(536, 700, 8, 66);
    },
  },
  { // 28.50 "Instead of a television, the game used a small oscilloscope screen…"
    start: 28.4, title: 'No Television', trans: 'cut', source: 'A 5-inch oscilloscope screen',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tv = S.at('television'), os = S.at('oscilloscope');
      v.board(ctx, 'cream');
      v.cutout(ctx, 260, 420, { w: 360, h: 320, at: 0, enter: 'drop', border: 9 }, c => { k.rect(c, -150, -120, 300, 230, '#8a5a34', P.ink, 4); k.rect(c, -120, -96, 200, 170, '#4a5058', P.ink, 3); k.circle(c, 115, -40, 14, '#c9a227', P.ink, 2); k.circle(c, 115, 10, 14, '#c9a227', P.ink, 2); c.beginPath(); c.moveTo(-40, -120); c.lineTo(-80, -180); c.moveTo(20, -120); c.lineTo(60, -180); k.stroke(c, P.ink, 4); });
      v.cross(ctx, 260, 420, 150, tween(u, tv, tv + 0.4));
      v.label(ctx, 'NOT A TV', 260, 700, 260, 580, tween(u, tv + 0.2, tv + 0.6), { mono: true, size: 22 });
      v.cutout(ctx, 700, 520, { w: 420, h: 420, at: os - 0.3, enter: 'pop', border: 9 }, c => scope(c, k, 140, S.t));
      v.label(ctx, 'OSCILLOSCOPE', 700, 860, 700, 720, tween(u, os, os + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 32.06 "…connected to an analog computer."
    start: 32.0, title: 'Wired Together', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, an = S.at('analog');
      v.board(ctx, 'grid');
      v.cutout(ctx, 290, 900, { w: 520, h: 460, ox: 260, oy: 440, at: 0, enter: 'up', border: 9 }, c => analogComputer(c, k, 0.95, S.t));
      v.cutout(ctx, 760, 520, { w: 300, h: 300, at: 0.1, enter: 'drop', border: 8 }, c => scope(c, k, 100, S.t));
      ctx.save(); ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(420, 520); ctx.bezierCurveTo(560, 420, 560, 640, 620, 560); ctx.stroke(); ctx.restore();
      v.label(ctx, 'ANALOG COMPUTER', 290, 260, 290, 470, tween(u, an - 0.1, an + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 34.88 "Two players used controllers…"
    start: 34.7, title: 'Two Players', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pl = S.at('players'), co = S.at('controllers');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, W / 2, 300, { w: 300, h: 300, at: 0, enter: 'drop', border: 8 }, c => scope(c, k, 100, S.t));
      [0, 1].forEach(i => v.cutout(ctx, i ? 780 : 200, 1040, { w: 280, h: 520, ox: 140, oy: 500, at: pl - 0.3 + i * 0.12, enter: i ? 'right' : 'left', border: 9 }, c => k.figure(c, 0, 0, { ...VISITORS[i], s: 1.6, face: i ? -1 : 1, armF: [-1.0, 0.4], hold: cc => controller(cc, k, 0.35, Math.abs(Math.sin(S.t * 6 + i))), mood: 'happy', look: -0.3 })));
      v.cutout(ctx, W / 2, 700, { w: 300, h: 260, at: co - 0.2, enter: 'pop', border: 8 }, c => controller(c, k, 1.1, Math.abs(Math.sin(S.t * 6))));
      v.label(ctx, 'KNOB = ANGLE, BUTTON = HIT', W / 2, 940, W / 2, 760, tween(u, co + 0.2, co + 0.6), { color: RED, mono: true, size: 20 });
    },
  },
  { // 36.70 "…to hit a glowing dot back and forth across a digital tennis court."
    start: 37.0, title: 'The Glowing Dot', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gl = S.at('glowing'), co = S.at('court');
      v.board(ctx, 'slate');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.9)), W / 2, 480);
      v.cutout(ctx, W / 2, 480, { w: 900, h: 880, at: 0, enter: 'drop', border: 12 }, c => scope(c, k, 330, S.t, { case: false }));
      v.label(ctx, 'THE BALL', 820, 900, W / 2, 400, tween(u, gl, gl + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      v.label(ctx, 'THE NET', 200, 900, W / 2, 600, tween(u, co - 0.2, co + 0.2), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 41.16 "Visitors loved it."
    start: 40.9, title: 'Visitors Loved It', trans: 'push', source: 'Hundreds lined up to play',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, lo = S.at('loved');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, 160, 520, { w: 240, h: 240, at: 0, enter: 'drop', border: 8 }, c => scope(c, k, 80, S.t));
      VISITORS.forEach((vi, i) => v.cutout(ctx, 260 + i * 120, 1040 - (i % 2) * 20, { w: 170, h: 360, ox: 85, oy: 340, at: 0.05 + i * 0.08, enter: 'up', border: 6 }, c => k.figure(c, 0, 0, { ...vi, s: 1.05, face: -1, mood: 'happy', look: -0.2 })));
      k.stamp(ctx, 'A HIT', 640, 400, 74, tween(u, lo, lo + 0.35), -0.12, RED);
    },
  },
  { // 43.06 "But here's the surprising part."
    start: 42.9, title: 'The Surprise', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('surprising'), 0.05, 0.3);
      v.chapter(ctx, 2, 'The *surprising* part', tween(u, 0, 1.2));
    },
  },
  { // 45.06 "Higginbotham never imagined…"
    start: 44.9, title: 'Never Imagined', trans: 'slide', source: 'He never patented it',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ne = S.at('never'), im = S.at('imagined');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 320, 1040, { w: 340, h: 640, ox: 170, oy: 620, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HIGGINBOTHAM, s: 2.0, armF: [-1.6, -0.6], armB: [-1.6, -0.6], look: 0.2 }));
      v.cutout(ctx, 720, 420, { w: 340, h: 300, at: im - 0.3, enter: 'pop', border: 9 }, c => { k.blob(c, 0, 0, 120, 4, 0.2, 14, '#f8f4ea', P.ink, 3); c.font = '400 90px ArchivoBlack'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 4); });
      v.label(ctx, 'NO PATENT', 720, 760, 720, 560, tween(u, ne + 0.4, ne + 0.8), { color: RED, mono: true, size: 24 });
    },
  },
  { // 47.06 "…it would help inspire an entire entertainment industry."
    start: 47.0, title: 'An Industry', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ins = S.at('inspire'), en = S.at('entertainment');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 480, u, { color: 'rgba(242,183,5,0.4)', alpha: 0.4 });
      v.cutout(ctx, 220, 900, { w: 240, h: 500, ox: 120, oy: 480, at: ins - 0.3, enter: 'up', border: 8 }, c => arcade(c, k, 1.0, '#c4371f', S.t));
      v.cutout(ctx, 520, 760, { w: 300, h: 200, at: ins, enter: 'pop', border: 8 }, c => gamepad(c, k, 1.0));
      v.cutout(ctx, 800, 900, { w: 240, h: 500, ox: 120, oy: 480, at: en - 0.2, enter: 'up', border: 8 }, c => arcade(c, k, 1.0, '#20408f', S.t + 1));
      v.headline(ctx, 'an *entire industry*', W / 2, 200, 62, { at: en - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 50.42 "Other developers continued experimenting,…"
    start: 50.3, title: 'Experimenting', trans: 'push', source: 'MIT, on a DEC PDP-1',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('developers'), ex = S.at('experimenting');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, W / 2 + 60, 900, { w: 620, h: 520, ox: 310, oy: 500, at: 0, enter: 'up', border: 10 }, c => pdp1(c, k, 1.0, S.t));
      [0, 1].forEach(i => v.cutout(ctx, i ? 880 : 110, 1040, { w: 200, h: 420, ox: 100, oy: 400, at: de - 0.2 + i * 0.12, enter: i ? 'right' : 'left', border: 7 }, c => k.figure(c, 0, 0, { ...VISITORS[i + 3], s: 1.25, face: i ? -1 : 1, armF: [-1.1, 0.4], look: 0.2 })));
      v.headline(ctx, 'others kept *experimenting*', W / 2, 150, 52, { at: ex - 0.2, maxW: 880 });
    },
  },
  { // 53.80 "…leading to games like Spacewar!…"
    start: 52.85, title: 'Spacewar! (1962)', trans: 'zoom', source: 'Steve Russell and friends, MIT, 1962',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sp = S.at('Spacewar');
      ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H);
      const R = rng(9); for (let i = 0; i < 120; i++) { ctx.fillStyle = `rgba(200,255,220,${0.3 + R() * 0.6})`; ctx.fillRect(R() * W, R() * H, 2, 2); }
      ctx.save(); ctx.translate(W / 2, 500); ctx.shadowColor = PHOS; ctx.shadowBlur = 20; ctx.fillStyle = PHOS; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
      for (const [ph, sd] of [[0, 1], [Math.PI, -1]]) { const a = S.t * 0.9 + ph, x = Math.cos(a) * 300, y = Math.sin(a) * 200; ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2 * sd); ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(20, 30); ctx.lineTo(-20, 30); ctx.closePath(); ctx.strokeStyle = PHOS; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); if ((Math.floor(S.t * 2) + (sd > 0 ? 0 : 1)) % 3 === 0) { ctx.fillRect(x * 0.7, y * 0.7, 6, 6); } }
      ctx.restore();
      v.headline(ctx, '*Spacewar!* · 1962', W / 2, 960, 64, { at: sp - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 55.08 "…and eventually the Arcade Era."
    start: 55.2, title: 'The Arcade Era', trans: 'push', source: 'Computer Space (1971), Pong (1972)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ar = S.at('Arcade');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 400, u, { color: 'rgba(242,183,5,0.4)', alpha: 0.4 });
      ['#c4371f', '#20408f', '#3d8458', '#6b2a6b'].forEach((col, i) => v.cutout(ctx, 150 + i * 230, 960, { w: 220, h: 500, ox: 110, oy: 480, at: ar - 0.6 + i * 0.12, enter: 'up', border: 8 }, c => arcade(c, k, 0.95, col, S.t + i)));
      v.headline(ctx, 'the *arcade* era', W / 2, 200, 70, { at: ar - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 57.60 "From a tiny glowing dot came a worldwide gaming revolution."
    start: 57.5, title: 'From a Dot', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ti = S.at('tiny'), wo = S.at('worldwide'), re = S.at('revolution');
      const grow = 0;
      if (grow < 1) { ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H); }
      ctx.save(); ctx.shadowColor = PHOS; ctx.shadowBlur = 30; ctx.fillStyle = PHOS; ctx.beginPath(); ctx.arc(W / 2, 480, 18 + 6 * Math.sin(S.t * 6), 0, TAU); ctx.fill(); ctx.restore();
      v.label(ctx, 'ONE GLOWING DOT', W / 2, 200, W / 2, 460, tween(u, ti, ti + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 59.90 "…a worldwide gaming revolution."
    start: 59.8, title: 'Worldwide', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('worldwide'), re = S.at('revolution');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 25], span: 330, detail: '110m' });
      const R = rng(4), pts = [[-118, 34], [-74, 41], [-0.1, 51.5], [2.3, 48.8], [13.4, 52.5], [28.98, 41.01], [37.6, 55.7], [31, 30], [77, 28], [121, 31], [139.7, 35.7], [103.8, 1.35], [151, -34], [-46, -23], [28, -26], [-99, 19], [126.9, 37.5], [55.3, 25.2], [3.4, 6.5], [-79, 43.6]];
      pts.forEach((pp, i) => { const at = 0.05 + i * 0.07 + R() * 0.05; if (u < at) return; const [x, y] = pr(pp), p2 = ease.outBack(clamp((u - at) / 0.3)); ctx.save(); ctx.translate(x, y); ctx.scale(p2, p2); ctx.shadowColor = PHOS; ctx.shadowBlur = 10; k.circle(ctx, 0, 0, 9, PHOS, P.ink, 1.5); ctx.restore(); });
      v.headline(ctx, 'a *worldwide* revolution', W / 2, 960, 56, { at: Math.min(0.2, wo), color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      void re;
    },
  },
  { // 63.22 outro: "Every legend has a beginning."
    start: 62.1, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.8, maxW: 820 });
      const art = [c => { c.translate(0, -90); scope(c, k, 55, 0); }, c => { c.translate(0, -100); controller(c, k, 0.8); }, c => arcade(c, k, 0.4, '#c4371f', 0)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 1.0 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'click', gain: 0.4 }, { t: 1.5, type: 'click', gain: 0.35, pitch: 1.3 }, { t: 2.0, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'swish', gain: 0.3 }, { t: 3.0, type: 'buzz', gain: 0.25 }, { t: 4.0, type: 'marker', gain: 0.35 }, { t: 5.3, type: 'marker', gain: 0.4 },
  { t: 7.4, type: 'counter', gain: 0.45 }, { t: 9.0, type: 'ding', gain: 0.3 },
  { t: 9.6, type: 'whoosh', gain: 0.3 }, { t: 10.2, type: 'pin', gain: 0.4 }, { t: 12.2, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 13.4, type: 'scan', gain: 0.35 }, { t: 13.6, type: 'marker', gain: 0.35 },
  { t: 16.2, type: 'swish', gain: 0.3 }, { t: 17.3, type: 'crowd', gain: 0.25 }, { t: 18.6, type: 'stamp', gain: 0.45 },
  { t: 20.0, type: 'scan', gain: 0.35 }, { t: 21.1, type: 'marker', gain: 0.35 },
  { t: 23.0, type: 'zoom', gain: 0.3 }, { t: 23.98, type: 'sparkle', gain: 0.35 }, { t: 24.1, type: 'click', gain: 0.4 },
  { t: 25.4, type: 'hit', gain: 0.45 }, { t: 26.4, type: 'click', gain: 0.35 }, { t: 27.2, type: 'click', gain: 0.35, pitch: 1.3 },
  { t: 28.5, type: 'static', gain: 0.25 }, { t: 29.0, type: 'marker', gain: 0.4 }, { t: 30.9, type: 'pop', gain: 0.35 },
  { t: 32.1, type: 'swish', gain: 0.3 }, { t: 33.0, type: 'marker', gain: 0.35 }, { t: 33.5, type: 'buzz', gain: 0.25 },
  { t: 34.8, type: 'swish', gain: 0.3 }, { t: 35.7, type: 'pop', gain: 0.35 }, { t: 36.1, type: 'click', gain: 0.4 }, { t: 36.5, type: 'marker', gain: 0.35 },
  { t: 37.1, type: 'zoom', gain: 0.3 }, { t: 37.4, type: 'click', gain: 0.4 }, { t: 38.6, type: 'click', gain: 0.4, pitch: 1.3 }, { t: 39.8, type: 'click', gain: 0.4 },
  { t: 41.0, type: 'crowd', gain: 0.4 }, { t: 41.54, type: 'stamp', gain: 0.55 }, { t: 41.8, type: 'applause', gain: 0.35 },
  { t: 43.1, type: 'reverse', gain: 0.3 }, { t: 44.0, type: 'hit', gain: 0.5 },
  { t: 45.0, type: 'swish', gain: 0.3 }, { t: 45.8, type: 'pop', gain: 0.35 }, { t: 46.2, type: 'marker', gain: 0.35 },
  { t: 47.1, type: 'zoom', gain: 0.3 }, { t: 47.4, type: 'pop', gain: 0.35 }, { t: 48.2, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 49.0, type: 'marker', gain: 0.35 },
  { t: 50.4, type: 'swish', gain: 0.3 }, { t: 51.7, type: 'marker', gain: 0.35 },
  { t: 52.9, type: 'whoosh', gain: 0.35 }, { t: 53.8, type: 'glitch', gain: 0.3 }, { t: 54.2, type: 'zoom', gain: 0.3 },
  { t: 55.3, type: 'swish', gain: 0.3 }, { t: 55.9, type: 'pop', gain: 0.35 }, { t: 56.1, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 56.3, type: 'pop', gain: 0.35, pitch: 1.4 },
  { t: 57.6, type: 'click', gain: 0.4 }, { t: 59.3, type: 'riser', gain: 0.3 }, { t: 61.34, type: 'hit', gain: 0.45 }, { t: 61.4, type: 'sparkle', gain: 0.35 },
  { t: 63.3, type: 'strum', gain: 0.45 }, { t: 64.1, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 108, root: 'E', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 7.3, mood: 'groove' }, { from: 7.3, to: 22.9, mood: 'groove' },
    { from: 22.9, to: 34.7, mood: 'drive' }, { from: 34.7, to: 42.9, mood: 'triumph' }, { from: 42.9, to: 44.9, mood: 'tense' },
    { from: 44.9, to: 57.5, mood: 'drive' }, { from: 57.5, to: 62.1, mood: 'triumph' }, { from: 62.1, to: 67.6, mood: 'end' },
  ],
};
