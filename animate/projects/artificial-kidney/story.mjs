// "How the Artificial Kidney Started" — OTTOMAN VOX: Willem Kolff, a young
// doctor in occupied Kampen, builds a rotating-drum kidney from sausage-casing
// cellophane and scrap. Ottoman-miniature cutouts on a Vox research board:
// timeline, a real map, a filter diagram, a materials board.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Willem J. Kolff (1911–2009), physician at the hospital in Kampen, the
//   Netherlands, during the German occupation (1940–45).
// - 1943: his first rotating-drum artificial kidney was used on a patient. The
//   blood ran through cellophane tubing (sausage casing) wound round a drum
//   that turned in a bath of salt solution; waste passed out through the
//   cellophane.
// - Accounts of the build mention everyday and scrap parts (cans, a washing-
//   machine part, car and aircraft scrap). "Aircraft parts" is shown as told
//   in the voice-over and marked "as told".
// - It became the foundation of hemodialysis.
// Sources: Kidney International histories of dialysis; Kolff's own accounts.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Artificial Kidney Started',
  slug: 'artificial-kidney-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 57.8,
  voice: 'voice.mp3',
  seed: 113,
  captionChars: 18,
  hook: { text: 'Built from *SAUSAGE* skins', label: 'ARTIFICIAL KIDNEY', until: 5.35, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 55.3 },
  freezes: [{ t: 32.75, dur: 0.85, label: 'SAUSAGE SKINS.', y: 0.26 }],
};

// ---------- the cast ----------
const KOLFF = { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#2f4a6b', hat: 'cap', hatColor: '#6b4a32', beard: 'none' };
const PATIENT = { robe: '#9fb8c8', inner: '#f8f2e2', sash: '#5a6b7a', hat: 'cap', hatColor: '#3a2a20', beard: 'short', beardColor: '#6b5a4a' };
const SKEPTIC = { robe: '#2f3a4a', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#8a8780', beard: 'short', beardColor: '#cfc6b4', glasses: true };
const PEOPLE = [
  { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', beard: 'short' },
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'none' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#8e2414', hat: 'fez', hatColor: '#c4371f', beard: 'long', beardColor: '#cfc6b4' },
  { robe: '#a99ac6', inner: '#f8f2e2', sash: '#d6973a', hat: 'cap', hatColor: '#5a3b26', beard: 'none' },
  { robe: '#d6973a', inner: '#f8f2e2', sash: '#20408f', hat: 'turban', hatColor: '#20408f', beard: 'none', mustache: true },
  { robe: '#5a3b26', inner: '#f8f2e2', sash: '#3d8458', hat: 'cap', hatColor: '#c4371f', beard: 'short' },
];
const BLOOD = '#a3121e', CELLO = 'rgba(220,235,240,0.7)', BATH = '#9fc8d8', ENAMEL = '#eef0ec', WOOD = '#b07a45', ALU = '#b9bec4', RED = '#d7342a';

// ---------- props drawn for this story ----------
// Kolff's rotating-drum kidney: a wooden slatted drum wound with cellophane
// tubing full of blood, half sunk in an enamel bath of salt solution, turned
// by a motor. Bath bottom centre (0,0), ~ 700·s wide.
function drumKidney(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0, spin = (o.spin ?? 1) * t * 1.4; c.save(); c.scale(s, s);
  // stand
  for (const x of [-300, 300]) k.rect(c, x - 12, -360, 24, 360, '#5a3b26', P.ink, 3);
  // bath (back half)
  c.beginPath(); c.moveTo(-320, -170); c.lineTo(320, -170); c.lineTo(290, 0); c.lineTo(-290, 0); c.closePath(); k.fillStroke(c, ENAMEL, P.ink, 4);
  c.fillStyle = BATH; c.fillRect(-300, -140, 600, 120);
  // drum: side view, slats scrolling with the spin
  const dy = -230, R = 150, L = 520;
  k.rect(c, -L / 2, dy - R, L, R * 2, WOOD, P.ink, 4);
  c.save(); c.beginPath(); c.rect(-L / 2, dy - R, L, R * 2); c.clip();
  for (let i = 0; i < 12; i++) { const y = dy - R + ((i * 26 + spin * 60) % (R * 2)); c.beginPath(); c.moveTo(-L / 2, y); c.lineTo(L / 2, y); k.stroke(c, '#7a4f2a', 3); }
  // cellophane tubing wound round the drum (blood inside)
  for (let i = 0; i < 18; i++) { const x = -L / 2 + 16 + i * 28.5; c.beginPath(); c.moveTo(x, dy - R); c.lineTo(x + 10, dy + R); c.lineWidth = 14; c.strokeStyle = o.blood === false ? CELLO : BLOOD; c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.4)'; c.stroke(); }
  c.restore();
  for (const x of [-L / 2, L / 2]) { c.beginPath(); c.ellipse(x, dy, 22, R, 0, 0, TAU); k.fillStroke(c, '#8a5a34', P.ink, 3); }
  k.rect(c, L / 2 + 20, dy - 8, 60, 16, '#8a8780', P.ink, 2.5); // axle
  // the bath's front lip over the lower drum
  c.save(); c.globalAlpha = 0.55; c.fillStyle = BATH; c.fillRect(-300, -140, 600, 120); c.restore();
  c.beginPath(); c.moveTo(-320, -170); c.lineTo(320, -170); k.stroke(c, P.ink, 4);
  // motor
  k.rect(c, 330, -330, 110, 90, '#3d4a3a', P.ink, 3); k.circle(c, 385, -285, 20, '#8a8780', P.ink, 2.5);
  c.beginPath(); c.moveTo(340, -260); c.lineTo(L / 2 + 70, dy); k.stroke(c, P.ink, 5);
  // tubes to and from the patient
  c.beginPath(); c.moveTo(-L / 2, dy - 60); c.bezierCurveTo(-L / 2 - 80, dy - 140, -L / 2 - 60, dy - 220, -L / 2 - 140, dy - 240); k.stroke(c, P.ink, 12); k.stroke(c, BLOOD, 7);
  c.restore();
}
// A kidney (bean shape) with its artery, vein and ureter. Centre (0,0), ~ 260·s tall.
function kidney(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  if (o.flip) c.scale(-1, 1);
  c.beginPath(); c.moveTo(40, -120); c.bezierCurveTo(-90, -150, -110, 150, 30, 130); c.bezierCurveTo(90, 120, 70, 60, 40, 30); c.bezierCurveTo(20, 10, 20, -10, 40, -30); c.bezierCurveTo(80, -60, 100, -110, 40, -120); c.closePath();
  k.fillStroke(c, o.failed ? '#7a6a62' : '#a0433a', P.ink, 4);
  c.save(); c.clip(); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(30, 0); c.lineTo(-80 + i * 8, -110 + i * 44); k.stroke(c, 'rgba(255,200,190,0.35)', 3); } c.restore();
  c.beginPath(); c.moveTo(40, -12); c.lineTo(130, -30); k.stroke(c, P.ink, 12); k.stroke(c, '#c4371f', 7); // artery
  c.beginPath(); c.moveTo(40, 6); c.lineTo(130, 10); k.stroke(c, P.ink, 12); k.stroke(c, '#20408f', 7); // vein
  c.beginPath(); c.moveTo(36, 26); c.quadraticCurveTo(60, 100, 50, 190); k.stroke(c, P.ink, 9); k.stroke(c, '#e9be6e', 5); // ureter
  c.restore();
}
// A tin can (orange juice can). Base centre (0,0), ~ 160·s tall.
function tinCan(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -55, -160, 110, 160, ALU, P.ink, 3);
  k.rect(c, -55, -120, 110, 70, '#e9952b', P.ink, 2);
  for (const y of [-160, 0]) { c.beginPath(); c.ellipse(0, y, 55, 12, 0, 0, TAU); k.fillStroke(c, '#d0d4d8', P.ink, 2.5); }
  c.font = '700 22px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JUICE', 0, -85);
  c.restore();
}
// A roll of cellophane sausage casing, flattened tube unrolling to the right. Centre (0,0).
function celloRoll(c, k, s = 1, unroll = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  const L = 420 * unroll;
  c.beginPath(); c.moveTo(0, -24); c.bezierCurveTo(L * 0.3, -50, L * 0.6, 10, L, -20); c.lineTo(L, 20); c.bezierCurveTo(L * 0.6, 50, L * 0.3, -10, 0, 24); c.closePath();
  c.fillStyle = CELLO; c.fill(); k.stroke(c, 'rgba(80,110,130,0.8)', 2.5);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.3, -20, L * 0.6, 30, L, 0); k.stroke(c, 'rgba(255,255,255,0.9)', 3);
  k.circle(c, 0, 0, 70, 'rgba(220,235,240,0.85)', P.ink, 3); k.circle(c, 0, 0, 52, null, 'rgba(80,110,130,0.6)', 2); k.circle(c, 0, 0, 34, null, 'rgba(80,110,130,0.6)', 2); k.circle(c, 0, 0, 18, '#d8c495', P.ink, 2);
  c.restore();
}
// A bent, riveted aluminium panel from an aircraft. Centre (0,0), ~ 360·s wide.
function aircraftPanel(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-180, -60); c.lineTo(150, -90); c.quadraticCurveTo(190, -20, 170, 70); c.lineTo(-160, 90); c.quadraticCurveTo(-200, 20, -180, -60); c.closePath();
  const g = c.createLinearGradient(-180, -90, 180, 90); g.addColorStop(0, '#dfe3e6'); g.addColorStop(0.5, ALU); g.addColorStop(1, '#8a9096');
  c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 3.5);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 10; q++) k.circle(c, -150 + q * 32, -40 + r * 50 + q * -2, 3.5, '#6e7378', null);
  c.beginPath(); c.moveTo(-60, -70); c.lineTo(-40, -20); c.lineTo(-70, 20); k.stroke(c, '#4a4f54', 3); // a crack
  c.restore();
}
// A modern dialysis machine. Base centre (0,0), ~ 260·s wide, 600 tall.
function dialysisMachine(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-130, -600, 260, 560, 20); k.fillStroke(c, '#eef2f4', P.ink, 4);
  k.rect(c, -100, -570, 200, 130, '#1f3040', P.ink, 3);
  c.beginPath(); for (let x = 0; x <= 180; x += 6) { const y = Math.sin((x + t * 120) / 14) * 12; x ? c.lineTo(-90 + x, -500 + y) : c.moveTo(-90, -500 + y); } c.strokeStyle = '#7cf2a0'; c.lineWidth = 3; c.stroke();
  k.circle(c, -50, -360, 40, '#c9cdd0', P.ink, 3); c.save(); c.translate(-50, -360); c.rotate(t * 4); k.rect(c, -6, -36, 12, 72, '#8a8f94', P.ink, 2); c.restore();
  k.rect(c, 40, -420, 50, 160, '#d9e8f0', P.ink, 2.5); // filter (dialyzer)
  c.beginPath(); c.moveTo(-50, -320); c.bezierCurveTo(-50, -250, 65, -280, 65, -260); k.stroke(c, BLOOD, 6);
  for (const x of [-100, 100]) { k.circle(c, x, -24, 22, '#5a5f64', P.ink, 2.5); }
  c.restore();
}
// The filter diagram: blood (red cells + waste dots) flowing through a membrane;
// waste crosses into the bath. Drawn in w×h from (0,0). p = flow phase, filter 0..1.
function filterDiagram(c, k, w, h, t, filter, title = '') {
  const P = k.P, mid = h / 2;
  c.fillStyle = BATH; c.fillRect(0, mid + 30, w, h - mid - 30); c.fillRect(0, 0, w, mid - 70);
  k.rect(c, 0, mid - 70, w, 100, '#f2d6d2', P.ink, 2.5);
  c.setLineDash([10, 8]); for (const y of [mid - 70, mid + 30]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); k.stroke(c, 'rgba(80,110,130,0.9)', 3); } c.setLineDash([]);
  const R = rng(13);
  for (let i = 0; i < 14; i++) { const x = (R() * w + t * 120) % w; k.ellipse(c, x, mid - 20 + (R() - 0.5) * 50, 16, 10, 0, BLOOD, P.ink, 1.5); }
  for (let i = 0; i < 18; i++) { const x0 = (R() * w + t * 120) % w, crossed = R() < filter; const y = crossed ? mid + 60 + R() * (h - mid - 90) : mid - 20 + (R() - 0.5) * 60; k.circle(c, x0, y, 6, '#e9b22b', P.ink, 1.2); }
}

export const scenes = [
  { // 0.00 "Imagine if doctors could create a machine…"
    start: 0, title: 'The Artificial Kidney',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ma = S.at('machine');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.45)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(159,200,216,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 30, 600, { w: 900, h: 560, ox: 440, oy: 470, at: -0.12, enter: 'slap', border: 13, rot: -0.03 }, c => drumKidney(c, k, 0.98, { t: S.t }));
      v.label(ctx, 'ROTATING DRUM, 1943', 640, 80, 470, 280, tween(u, ma - 0.3, ma + 0.3), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.54 "…that does the job of one of your organs."
    start: 2.45, title: 'One Organ', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, jo = S.at('job'), or = S.at('organs');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.9)), W / 2, 480);
      v.cutout(ctx, 290, 470, { w: 360, h: 460, at: 0, enter: 'drop', border: 10, rot: -0.05 }, c => kidney(c, k, 1.3, { flip: true }));
      v.cutout(ctx, 650, 470, { w: 360, h: 460, at: 0.12, enter: 'drop', border: 10, rot: 0.05 }, c => kidney(c, k, 1.3));
      v.label(ctx, 'KIDNEYS', W / 2, 90, W / 2, 300, tween(u, jo - 0.2, jo + 0.3), { color: v.VP.ink, size: 32 });
      v.headline(ctx, 'they *clean the blood*', W / 2, 860, 60, { at: or - 0.2, maxW: 860 });
    },
  },
  { // 5.48 "Sounds impossible, right?"
    start: 5.35, title: 'Impossible?', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, im = S.at('impossible');
      v.board(ctx, 'kraft');
      S.fx.punch(ctx, u, im, 0.05, 0.3);
      v.cutout(ctx, 300, 1040, { w: 340, h: 640, ox: 170, oy: 620, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...SKEPTIC, s: 2.0, armF: [lerp(-0.3, -1.6, tween(u, im, im + 0.3, ease.outBack)), -0.4], mood: 'sad', look: 0.2 }));
      v.cutout(ctx, 700, 520, { w: 320, h: 420, at: 0.1, enter: 'pop', border: 9 }, c => kidney(c, k, 1.1));
      k.stamp(ctx, 'IMPOSSIBLE', 640, 860, 62, tween(u, im + 0.05, im + 0.4), -0.14, RED);
    },
  },
  { // 7.48 "This is how the artificial kidney started."
    start: 7.35, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('kidney'), 0.05, 0.3);
      v.chapter(ctx, 1, 'The *artificial kidney*', tween(u, 0, 1.2));
    },
  },
  { // 11.08 "During World War II, a Dutch doctor named…"
    start: 10.9, title: 'World War II', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ww = S.at('World'), du = S.at('Dutch');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1935) / 15 * 760;
      v.highlight(ctx, X(1939), 560, X(1945) - X(1939), 120, tween(u, ww, ww + 0.6), '#c9c3b2');
      v.timeline(ctx, 90, 620, 760, 1935, 1950, tween(u, 0, 0.5), [{ y: 1943, text: 'Artificial kidney', k: tween(u, du, du + 0.3), color: RED }], { step: 1 });
      v.headline(ctx, 'World War II · 1939–1945', W / 2, 420, 40, { at: ww + 0.2, font: v.FONT.mono, color: v.VP.inkSoft });
    },
  },
  { // 13.50 "…Willem Kolff wanted to…"
    start: 13.35, title: 'Willem Kolff', trans: 'slide', source: 'Kolff (1911–2009)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wk = S.at('Willem');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.3)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Willem Johan Kolff', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 10, { ...KOLFF, s: 2.6, armF: [-0.5, 1.0], look: 0.1 });
      });
      v.label(ctx, 'DOCTOR', 780, 240, 440, 330, tween(u, wk - 0.1, wk + 0.5), { color: v.VP.ink, size: 32 });
      v.label(ctx, 'AGE 32 IN 1943', 780, 900, 600, 760, tween(u, wk + 0.5, wk + 1.0), { mono: true, size: 24 });
    },
  },
  { // 14.98 "…help patients whose kidneys could no longer clean their blood."
    start: 15.65, title: 'Kidney Failure', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ki = S.at('kidneys'), cl = S.at('clean'), bl = S.at('blood');
      v.board(ctx, 'cream');
      v.cutout(ctx, 260, 500, { w: 340, h: 440, at: 0, enter: 'drop', border: 9 }, c => kidney(c, k, 1.2, { failed: u > ki }));
      v.cross(ctx, 260, 480, 120, tween(u, cl - 0.1, cl + 0.3));
      v.cutout(ctx, 690, 520, { w: 340, h: 600, ox: 170, oy: 300, at: 0.2, enter: 'right', border: 9 }, c => k.figure(c, 0, 280, { ...PATIENT, s: 1.8, face: -1, mood: 'sad', look: 0.4 }));
      v.headline(ctx, 'waste stays in the *blood*', W / 2, 920, 52, { at: bl - 0.2, maxW: 860 });
      const R = rng(4); for (let i = 0; i < 16; i++) { const at = cl + i * 0.05; if (u > at) k.circle(ctx, 560 + R() * 260, 420 + R() * 300, 7, '#e9b22b', P.ink, 1.2); }
    },
  },
  { // 18.98 "In 1943, while working in the Netherlands under Nazi occupation,…"
    start: 18.8, title: 'Kampen, 1943', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1943'), ne = S.at('Netherlands'), oc = S.at('occupation');
      const KAM = [5.91, 52.555];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [5.6, 52.2], span: 6, detail: '50m', highlight: { Netherlands: u > oc ? '#b9b4a8' : P.ochreLight },
        cities: [{ at: KAM, name: 'Kampen', k: tween(u, ne - 0.2, ne + 0.3), dy: -64 }] });
      v.counter(ctx, W / 2, 900, 1940, 1943, tween(u, yr - 0.2, yr + 0.5), { size: 130, comma: false });
      v.label(ctx, 'OCCUPIED 1940–1945', 300, 120, 470, 520, tween(u, oc - 0.1, oc + 0.4), { color: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 23.22 "…he developed a working artificial kidney."
    start: 23.15, title: 'A Working Kidney', trans: 'slide', source: 'Kampen hospital, 1943',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('developed'), wo = S.at('working');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 740);
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.2)), W / 2, 560);
      v.cutout(ctx, 560, 900, { w: 760, h: 520, ox: 380, oy: 470, at: 0, enter: 'up', border: 10 }, c => drumKidney(c, k, 0.82, { t: S.t, spin: u > wo ? 1 : 0 }));
      v.cutout(ctx, 150, 1050, { w: 260, h: 520, ox: 130, oy: 500, at: de - 0.3, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...KOLFF, s: 1.55, armF: [lerp(-0.4, -1.4, tween(u, wo, wo + 0.4, ease.outBack)), 0.4], mood: 'happy' }));
      v.label(ctx, 'IT WORKED', 620, 140, 600, 420, tween(u, wo + 0.2, wo + 0.7), { color: RED, size: 30 });
    },
  },
  { // 26.46 "But here's the surprising part."
    start: 26.4, title: 'The Surprise', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('surprising'), 0.05, 0.3);
      v.chapter(ctx, 2, 'The *surprising* part', tween(u, 0, 1.2));
    },
  },
  { // 28.24 "His machine was partly built using ordinary materials,…"
    start: 28.15, title: 'Ordinary Materials', trans: 'cut', source: "Kolff's own accounts",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bu = S.at('built'), or = S.at('ordinary');
      v.board(ctx, 'cork');
      const items = [
        [200, 360, c => tinCan(c, k, 1.2), 'TIN CANS'],
        [640, 340, c => { k.rect(c, -150, -20, 300, 30, WOOD, P.ink, 3); k.rect(c, -150, 20, 300, 30, WOOD, P.ink, 3); k.rect(c, -150, 60, 300, 30, WOOD, P.ink, 3); }, 'WOODEN SLATS'],
        [260, 760, c => celloRoll(c, k, 0.9, 0.6), 'CELLOPHANE'],
        [680, 780, c => { k.rect(c, -110, -150, 220, 220, ENAMEL, P.ink, 3); k.circle(c, 0, -40, 70, '#c9d6dc', P.ink, 3); }, 'WASHING-MACHINE TUB'],
      ];
      items.forEach(([x, y, art, txt], i) => {
        const at = bu - 0.5 + i * 0.15;
        v.cutout(ctx, x, y, { w: 360, h: 300, at, enter: 'slap', border: 8, rot: (i % 2 ? 0.06 : -0.05) }, art);
        if (u > at + 0.2) { v.pin(ctx, x, y - 140, i % 2 ? RED : P.lapis, 13); v.label(ctx, txt, x, y + 170, x, y + 110, tween(u, at + 0.2, at + 0.6), { mono: true, size: 20 }); }
      });
      v.headline(ctx, '*ordinary* things', W / 2, 1010, 56, { at: or, maxW: 860 });
    },
  },
  { // 31.84 "…including cellophane tubing…"
    start: 31.8, title: 'Sausage Casing', trans: 'zoom', source: 'Cellophane sausage casing, 1943',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ce = S.at('cellophane');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 1.8)), W / 2, 500);
      v.cutout(ctx, 320, 500, { w: 820, h: 300, ox: 140, oy: 150, at: 0, enter: 'drop', border: 10 }, c => celloRoll(c, k, 1.4, tween(u, 0, ce + 0.6, ease.outCubic)));
      v.label(ctx, 'MADE FOR SAUSAGES', 700, 160, 520, 470, tween(u, ce - 0.1, ce + 0.4), { color: RED, mono: true, size: 26 });
      v.headline(ctx, 'lets *waste* through, keeps blood in', W / 2, 860, 44, { at: ce + 0.4, maxW: 880 });
    },
  },
  { // 33.68 "…and parts from a damaged aircraft."
    start: 33.6, title: 'Aircraft Scrap', trans: 'whip', source: 'As told in accounts of the build',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pa = S.at('parts'), ai = S.at('aircraft');
      v.board(ctx, 'kraft');
      S.fx.shake(ctx, u, pa + 0.1, 6, 0.3);
      v.cutout(ctx, W / 2, 470, { w: 760, h: 420, at: pa - 0.2, enter: 'slap', border: 11, rot: -0.08 }, c => aircraftPanel(c, k, 1.9));
      v.label(ctx, 'SCRAP FROM A DAMAGED AIRCRAFT', W / 2, 900, W / 2, 640, tween(u, ai - 0.1, ai + 0.4), { color: v.VP.ink, mono: true, size: 24 });
      v.headline(ctx, 'as told', W / 2, 990, 32, { at: ai + 0.4, font: v.FONT.hand, color: v.VP.inkSoft });
    },
  },
  { // 36.48 "The machine used a rotating drum to help filter waste from the blood."
    start: 36.4, title: 'How It Worked', trans: 'push', source: 'Diffusion through cellophane into a salt bath',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ro = S.at('rotating'), fi = S.at('filter'), wa = S.at('waste');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 470, { w: 900, h: 460, ox: 450, oy: 400, at: 0, enter: 'drop', border: 10 }, c => drumKidney(c, k, 0.82, { t: S.t }));
      v.label(ctx, 'ROTATING DRUM', 200, 80, 330, 220, tween(u, ro - 0.1, ro + 0.4), { color: RED, mono: true, size: 22 });
      ctx.save(); ctx.translate(90, 640); v.cutout(ctx, 380, 180, { w: 790, h: 380, at: fi - 0.4, enter: 'up', border: 8 }, c => { c.save(); c.translate(-380, -180); filterDiagram(c, k, 760, 360, S.t, tween(u, fi, wa + 1.2)); c.restore(); }); ctx.restore();
      v.label(ctx, 'WASTE OUT', 820, 1000, 760, 930, tween(u, wa, wa + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 41.04 "His invention became the foundation for modern dialysis machines,…"
    start: 40.9, title: 'Modern Dialysis', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fo = S.at('foundation'), di = S.at('dialysis');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.06, tween(u, 0, 3.9)), W / 2, 560);
      v.cutout(ctx, 260, 760, { w: 480, h: 340, ox: 240, oy: 300, at: 0, enter: 'drop', border: 9 }, c => drumKidney(c, k, 0.5, { t: S.t }));
      v.label(ctx, '1943', 260, 300, 260, 440, tween(u, 0.3, 0.8), { mono: true, size: 28 });
      v.arrow(ctx, 460, 640, 580, 640, tween(u, fo - 0.2, fo + 0.3), RED, 9, -0.3);
      v.cutout(ctx, 730, 960, { w: 320, h: 680, ox: 160, oy: 640, at: di - 0.4, enter: 'up', border: 10 }, c => dialysisMachine(c, k, 1.0, S.t));
      v.label(ctx, 'TODAY', 730, 160, 730, 300, tween(u, di, di + 0.4), { color: RED, mono: true, size: 28 });
      k.stamp(ctx, 'FOUNDATION', 260, 960, 50, tween(u, fo - 0.05, fo + 0.3), -0.12, RED);
    },
  },
  { // 44.98 "…helping countless people with kidney failure."
    start: 44.85, title: 'Countless People', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, co = S.at('countless'), fa = S.at('failure');
      v.board(ctx, 'cream');
      S.cam(lerp(1.25, 1.0, tween(u, 0, 3.0, ease.inOut)), W / 2, 560);
      const R = rng(9);
      for (let i = 0; i < 18; i++) {
        const gx = i % 6, gy = Math.floor(i / 6), at = co - 0.4 + (Math.abs(gx - 2.5) + gy) * 0.08;
        v.cutout(ctx, 100 + gx * 148, 330 + gy * 240, { w: 130, h: 220, ox: 65, oy: 210, at, enter: 'pop', border: 5, rot: (R() - 0.5) * 0.1 }, c => k.figure(c, 0, 0, { ...PEOPLE[i % PEOPLE.length], s: 0.7, face: i % 2 ? 1 : -1, mood: 'happy' }));
      }
      v.headline(ctx, 'with *kidney failure*', W / 2, 1010, 52, { at: fa - 0.3, maxW: 860 });
    },
  },
  { // 48.06 "One doctor's idea…"
    start: 47.95, title: 'One Doctor', trans: 'push', source: 'Kolff (1911–2009)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, on = S.at('One'), id = S.at('idea');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 500, 400);
      v.cutout(ctx, W / 2, 1000, { w: 360, h: 700, ox: 180, oy: 680, at: 0, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...KOLFF, s: 2.3, armF: [lerp(-0.3, -2.3, tween(u, id, id + 0.4, ease.outBack)), 0.2], mood: 'happy', look: -0.2 }));
      v.headline(ctx, '*one* doctor', W / 2, 110, 70, { at: on, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      S.fx.rings(ctx, u, id, W / 2 + 120, 360, { color: v.VP.hi });
    },
  },
  { // 49.38 "…changed the future of medical technology."
    start: 49.3, title: 'The Future', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fu = S.at('future'), te = S.at('technology');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.6)), W / 2, 560);
      v.cutout(ctx, 280, 720, { w: 520, h: 360, ox: 260, oy: 320, at: 0, enter: 'drop', border: 9 }, c => drumKidney(c, k, 0.55, { t: S.t }));
      k.rect(ctx, 100, 720, 360, 60, '#d9d2c2', P.ink, 3); // a museum plinth
      v.label(ctx, 'KAMPEN, 1943', 280, 900, 280, 790, tween(u, 0.3, 0.8), { mono: true, size: 24 });
      v.cutout(ctx, 730, 900, { w: 300, h: 640, ox: 150, oy: 620, at: fu - 0.3, enter: 'up', border: 9 }, c => dialysisMachine(c, k, 0.95, S.t));
      k.stamp(ctx, 'THE FUTURE', W / 2, 160, 70, tween(u, te - 0.05, te + 0.3), -0.12, RED);
    },
  },
  { // 53.22 outro: "Every legend has a beginning."
    start: 52.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.translate(0, -20); kidney(c, k, 0.55); }, c => { c.translate(0, 30); drumKidney(c, k, 0.22, { t: 0 }); }, c => tinCan(c, k, 0.9)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 170, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'rumble', gain: 0.2 }, { t: 1.4, type: 'bubble', gain: 0.35 },
  { t: 2.5, type: 'swish', gain: 0.3 }, { t: 2.6, type: 'pop', gain: 0.35 }, { t: 2.75, type: 'pop', gain: 0.35, pitch: 1.15 }, { t: 4.0, type: 'marker', gain: 0.4 },
  { t: 5.7, type: 'buzzer', gain: 0.3 }, { t: 5.8, type: 'stamp', gain: 0.5 },
  { t: 8.5, type: 'hit', gain: 0.5 },
  { t: 11.1, type: 'marker', gain: 0.4 }, { t: 12.5, type: 'pin', gain: 0.4 },
  { t: 13.4, type: 'scan', gain: 0.35 }, { t: 13.6, type: 'marker', gain: 0.35 },
  { t: 15.8, type: 'heartbeat', gain: 0.3 }, { t: 17.2, type: 'marker', gain: 0.45 }, { t: 17.4, type: 'drip', gain: 0.3 },
  { t: 18.9, type: 'counter', gain: 0.4 }, { t: 21.0, type: 'pin', gain: 0.4 }, { t: 22.1, type: 'rumble', gain: 0.3 },
  { t: 23.3, type: 'swish', gain: 0.3 }, { t: 24.0, type: 'clank', gain: 0.35 }, { t: 24.6, type: 'ding', gain: 0.35 },
  { t: 26.5, type: 'reverse', gain: 0.3 }, { t: 27.0, type: 'hit', gain: 0.5 },
  { t: 28.2, type: 'slam', gain: 0.3 }, { t: 28.9, type: 'pin', gain: 0.35 }, { t: 29.1, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 29.3, type: 'pin', gain: 0.35, pitch: 0.9 }, { t: 30.1, type: 'marker', gain: 0.4 },
  { t: 31.9, type: 'rip', gain: 0.3 }, { t: 32.2, type: 'marker', gain: 0.4 },
  { t: 33.7, type: 'clank', gain: 0.45 }, { t: 34.9, type: 'marker', gain: 0.35 },
  { t: 36.5, type: 'whoosh', gain: 0.3 }, { t: 37.4, type: 'marker', gain: 0.4 }, { t: 38.9, type: 'bubble', gain: 0.4 }, { t: 39.3, type: 'drip', gain: 0.35 },
  { t: 41.0, type: 'swish', gain: 0.3 }, { t: 42.1, type: 'stamp', gain: 0.5 }, { t: 43.0, type: 'pop', gain: 0.4 }, { t: 43.6, type: 'ding', gain: 0.35 },
  { t: 45.0, type: 'pop', gain: 0.35 }, { t: 45.3, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 45.6, type: 'pop', gain: 0.35, pitch: 0.9 }, { t: 46.4, type: 'applause', gain: 0.3 },
  { t: 48.1, type: 'reverse', gain: 0.3 }, { t: 48.9, type: 'sparkle', gain: 0.4 },
  { t: 49.4, type: 'swish', gain: 0.3 }, { t: 51.5, type: 'stamp', gain: 0.55 },
  { t: 53.25, type: 'strum', gain: 0.45 }, { t: 54.0, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 7.35, mood: 'groove' }, { from: 7.35, to: 10.9, mood: 'tense' },
    { from: 10.9, to: 23.15, mood: 'sad' }, { from: 23.15, to: 26.4, mood: 'groove' }, { from: 26.4, to: 28.15, mood: 'tense' },
    { from: 28.15, to: 40.9, mood: 'drive' }, { from: 40.9, to: 52.9, mood: 'triumph' }, { from: 52.9, to: 57.8, mood: 'end' },
  ],
};
