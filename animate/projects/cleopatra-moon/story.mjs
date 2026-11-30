// "Cleopatra and the Moon" — OTTOMAN VOX: Cleopatra lived closer to the Moon
// landing than to the building of the Great Pyramid. Ottoman-miniature cutouts
// on a Vox research board: a real map of Egypt, a coin, a counter, a bar chart
// of the two gaps, a 2560 BC → 1969 AD timeline, Herodotus as a clipping.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Great Pyramid of Khufu (Cheops), finished c. 2560 BC (Britannica).
// - Cleopatra VII born 69 BC (winter 70/69 BC), died 10 August 30 BC (Plutarch; Britannica).
// - Apollo 11 landed 20 July 1969 (NASA).
// - Pyramid built → Cleopatra born ≈ 2,490 years; Cleopatra died → Moon ≈ 1,998 years.
// - Herodotus, Histories II.124 (c. 430 BC): Cheops built the great pyramid in twenty years.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Cleopatra Lived Closer to the Moon Landing',
  slug: 'cleopatra-moon-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 43.8,
  voice: 'voice.mp3',
  seed: 41,
  captionChars: 18,
  hook: { text: 'Cleopatra vs *THE MOON*', label: 'CLEOPATRA', until: 4.6, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 41.3 },
};

// ---------- the cast ----------
const WIG = '#1f1a24';
const CLEO = { robe: '#f8f2e2', inner: '#ecd57a', sash: '#20408f', hat: 'none', beard: 'none', shoes: '#c9a227' };
const VISITORS = [
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#c4371f', beard: 'none' },
  { robe: '#5a3b26', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#26221e', beard: 'short', beardColor: '#3a2a20' },
];
const WORKERS = [
  { robe: '#d6973a', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#f8f2e2', beard: 'short' },
  { robe: '#e9be6e', inner: '#f8f2e2', sash: '#20408f', hat: 'cap', hatColor: '#f8f2e2', beard: 'none' },
  { robe: '#a8703f', inner: '#f8f2e2', sash: '#3d8458', hat: 'cap', hatColor: '#f8f2e2', beard: 'short', beardColor: '#2a1c12' },
];

// Cleopatra as a big Egyptian bust: frontal shoulders, profile head facing
// right (as in Egyptian reliefs), braided black wig, gold diadem with the
// uraeus cobra, a usekh collar, and (crown) the horns + sun disc of Isis that
// she wears on the Dendera temple relief. Base at (0,0), ~650·s tall.
// mono: silver tones (for the coin).
function cleoBust(c, k, s = 1, o = {}) {
  const P = k.P, m = o.mono;
  const C = m
    ? { skin: '#cfcfc8', wig: '#8d8e8a', linen: '#e2e2dc', gold: '#bdbdb6', lapis: '#9c9d98', turq: '#b0b1ac', verm: '#a5a59f', ink: '#4a4a46', lip: '#a9a9a2' }
    : { skin: P.skin, wig: WIG, linen: P.white, gold: P.goldLight, lapis: P.lapis, turq: P.turq, verm: P.verm, ink: P.ink, lip: '#b8432e' };
  c.save(); c.scale(s, s);
  // linen dress
  c.beginPath(); c.moveTo(-240, 0); c.quadraticCurveTo(-235, -150, -120, -190); c.quadraticCurveTo(0, -214, 120, -190); c.quadraticCurveTo(235, -150, 240, 0); c.closePath();
  k.fillStroke(c, C.linen, C.ink, 4);
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 22, -150); c.quadraticCurveTo(i * 40, -80, i * 52, 0); k.stroke(c, 'rgba(120,100,80,0.32)', 2); }
  // neck
  c.beginPath(); c.moveTo(-30, -196); c.lineTo(-22, -310); c.lineTo(40, -310); c.lineTo(40, -196); c.closePath(); k.fillStroke(c, C.skin, C.ink, 3);
  // usekh collar: concentric bead bands
  const bands = [C.lapis, C.gold, C.turq, C.verm, C.gold, C.lapis];
  for (let i = bands.length - 1; i >= 0; i--) { const r = 56 + i * 22; c.beginPath(); c.ellipse(0, -204, r * 1.3, r, 0, 0, Math.PI); c.closePath(); k.fillStroke(c, bands[i], C.ink, 2.5); }
  c.beginPath(); c.ellipse(0, -204, 52, 34, 0, 0, Math.PI); c.closePath(); k.fillStroke(c, C.skin, C.ink, 2);
  for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI, r = 56 + 6 * 22; k.ellipse(c, Math.cos(a) * r * 1.3, -204 + Math.sin(a) * r + 8, 6, 11, a - Math.PI / 2, C.gold, C.ink, 1.5); }
  // face in profile, facing right
  c.beginPath();
  c.moveTo(-40, -300); c.lineTo(34, -304);
  c.quadraticCurveTo(60, -312, 60, -326); // chin
  c.quadraticCurveTo(70, -334, 66, -340); // lower lip
  c.quadraticCurveTo(62, -344, 68, -350); // mouth
  c.quadraticCurveTo(72, -358, 68, -364); // upper lip
  c.lineTo(86, -376); // nose tip
  c.quadraticCurveTo(76, -396, 66, -414); // bridge
  c.quadraticCurveTo(70, -432, 60, -452); // brow, forehead
  c.quadraticCurveTo(20, -500, -60, -470);
  c.quadraticCurveTo(-90, -400, -40, -300); c.closePath();
  k.fillStroke(c, C.skin, C.ink, 3.5);
  if (!m) { c.save(); c.globalAlpha = 0.3; k.ellipse(c, 40, -362, 18, 11, 0, P.rose, null); c.restore(); }
  // lips
  c.beginPath(); c.moveTo(56, -345); c.quadraticCurveTo(66, -352, 68, -350); c.quadraticCurveTo(70, -344, 66, -340); c.quadraticCurveTo(60, -341, 56, -345); k.fillStroke(c, C.lip, C.ink, 1.5);
  // wig: blunt bob, braids, beaded bands
  const wig = () => {
    c.beginPath(); c.moveTo(60, -452); c.quadraticCurveTo(44, -516, -40, -514);
    c.bezierCurveTo(-120, -506, -146, -430, -140, -350); c.lineTo(-138, -262); c.lineTo(-6, -262);
    c.lineTo(4, -318); c.quadraticCurveTo(14, -380, 22, -402); c.quadraticCurveTo(34, -440, 60, -452); c.closePath();
  };
  wig(); k.fillStroke(c, C.wig, C.ink, 3.5);
  c.save(); wig(); c.clip();
  for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(-150 + i * 11, -520); c.quadraticCurveTo(-140 + i * 11, -400, -150 + i * 11.5, -260); k.stroke(c, m ? 'rgba(220,220,214,0.4)' : 'rgba(120,110,160,0.42)', 2.2); }
  for (const by of [-300, -340]) for (let x = -138; x < 0; x += 13) k.circle(c, x, by, 3.4, C.gold, null);
  c.restore();
  c.beginPath(); c.moveTo(-6, -262); c.lineTo(-138, -262); k.stroke(c, C.gold, 6);
  // diadem + uraeus
  c.beginPath(); c.moveTo(58, -460); c.quadraticCurveTo(-30, -490, -142, -430); k.stroke(c, C.ink, 18); k.stroke(c, C.gold, 12);
  for (let i = 0; i < 9; i++) { const f = i / 8, x = lerp(50, -132, f), y = lerp(-462, -434, f) - Math.sin(f * Math.PI) * 26; k.circle(c, x, y, 3.2, C.verm, null); }
  c.beginPath(); c.moveTo(52, -462); c.quadraticCurveTo(76, -480, 66, -506); c.quadraticCurveTo(60, -520, 70, -530); k.stroke(c, C.ink, 11); k.stroke(c, C.gold, 7);
  k.ellipse(c, 72, -524, 10, 18, 0.25, C.gold, C.ink, 2.5); k.circle(c, 73, -522, 4, C.verm, C.ink, 1);
  // eye with a kohl wing, arched brow
  c.beginPath(); c.moveTo(30, -412); c.quadraticCurveTo(44, -424, 58, -414); c.quadraticCurveTo(44, -406, 30, -412); k.fillStroke(c, m ? '#e8e8e2' : P.white, C.ink, 2.5);
  k.circle(c, 48, -414, 5.5, C.ink, null);
  c.beginPath(); c.moveTo(32, -411); c.lineTo(14, -404); k.stroke(c, C.ink, 4);
  c.beginPath(); c.moveTo(26, -430); c.quadraticCurveTo(44, -442, 62, -430); k.stroke(c, C.ink, 4);
  // earring under the wig
  k.circle(c, -2, -246, 13, null, C.gold, 5); k.circle(c, -2, -228, 7, C.verm, C.ink, 1.5);
  // the Isis crown: cow horns + sun disc
  if (o.crown) {
    k.rect(c, -88, -548, 96, 30, C.gold, C.ink, 3);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(-40 + sd * 30, -548); c.quadraticCurveTo(-40 + sd * 120, -600, -40 + sd * 70, -690); k.stroke(c, C.ink, 13); k.stroke(c, m ? '#d7d7d0' : '#efe4c8', 8); }
    k.circle(c, -40, -620, 62, C.verm, C.gold, 7);
    if (!m) { c.save(); c.globalAlpha = 0.35; k.circle(c, -58, -640, 22, '#ffffff', null); c.restore(); }
  }
  c.restore();
}

// Cleopatra as a full figure: the kit figure, then an Egyptian wig, diadem,
// uraeus and collar drawn on top in the figure's own coordinates.
function queen(c, k, o = {}) {
  const P = k.P, s = o.s || 1, f = o.face || 1;
  k.figure(c, 0, 0, { ...CLEO, ...o });
  c.save(); c.scale(s * f, s);
  const bands = [P.lapis, P.goldLight, P.turq, P.goldLight];
  for (let i = bands.length - 1; i >= 0; i--) { const r = 12 + i * 6; c.beginPath(); c.ellipse(0, -246, r * 1.5, r, 0, 0, Math.PI); c.closePath(); k.fillStroke(c, bands[i], P.ink, 1.2); }
  c.translate(0, -280); c.scale(1.35, 1.35); c.rotate((o.look || 0) * 0.12);
  const wig = () => { c.beginPath(); c.moveTo(17, -12); c.quadraticCurveTo(10, -28, -10, -25); c.quadraticCurveTo(-28, -20, -27, 2); c.lineTo(-26, 24); c.lineTo(-8, 24); c.lineTo(-8, 6); c.quadraticCurveTo(-9, -8, -1, -11); c.closePath(); };
  wig(); k.fillStroke(c, WIG, P.ink, 1.4);
  c.save(); wig(); c.clip(); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-26 + i * 6, -26); c.lineTo(-28 + i * 6, 26); k.stroke(c, 'rgba(120,110,160,0.45)', 1); } c.restore();
  c.beginPath(); c.moveTo(-8, 24); c.lineTo(-26, 24); k.stroke(c, P.goldLight, 2);
  c.beginPath(); c.moveTo(16, -13); c.quadraticCurveTo(-6, -21, -27, -8); k.stroke(c, P.goldLight, 3.2);
  c.beginPath(); c.moveTo(14, -14); c.quadraticCurveTo(21, -22, 17, -29); k.stroke(c, P.gold, 2.6); k.circle(c, 17, -30, 2.4, P.verm, P.ink, 0.8);
  k.circle(c, -4, 21, 3, null, P.goldLight, 1.4);
  c.restore();
}

// The Great Pyramid, two faces seen from a corner. Base centre (0,0), 600·s
// wide, 380·s tall. built 0..1 = how much is built (a flat top + ramp when < 1).
function pyramid(c, k, s = 1, o = {}) {
  const P = k.P, built = o.built ?? 1;
  const L = [-300, 0], F = [90, 22], R = [300, -8], A = [60, -380];
  const at = (p, q, f) => [lerp(p[0], q[0], f), lerp(p[1], q[1], f)];
  c.save(); c.scale(s, s);
  const lit = o.pale ? '#f1e3bf' : P.ochreLight, dark = o.pale ? '#d9c391' : P.ochre;
  const top = built;
  const face = (p, q, col) => {
    const pts = top >= 1 ? [p, q, A] : [p, q, at(q, A, top), at(p, A, top)];
    k.poly(c, pts, col, P.ink, 3.5);
    c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    for (let i = 1; i < 16; i++) { const f = i / 16; if (f > top) break; const a = at(p, A, f), b = at(q, A, f); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); k.stroke(c, 'rgba(110,70,30,0.45)', 1.6); }
    const Rr = rng(o.seed || 4);
    for (let i = 0; i < 40; i++) { const f = Rr() * top * 0.95, g = Rr(), a = at(p, A, f), b = at(q, A, f), x = lerp(a[0], b[0], g), y = lerp(a[1], b[1], g); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18 / 16 * 22); k.stroke(c, 'rgba(110,70,30,0.32)', 1.4); }
    c.restore();
  };
  face(L, F, lit); face(F, R, dark);
  if (top < 1) { // the flat working platform + a mud-brick ramp
    const a = at(L, A, top), b = at(F, A, top), d = at(R, A, top), e = [a[0] + d[0] - b[0], a[1] + d[1] - b[1]];
    k.poly(c, [a, b, d, e], '#f4e7c4', P.ink, 2.5);
    k.poly(c, [[-430, 30], [-300, 30], [a[0] + 20, a[1] + 6], [a[0] - 30, a[1] + 2]], P.brownLight, P.ink, 3);
    for (let i = 1; i < 8; i++) { const f = i / 8; c.beginPath(); c.moveTo(lerp(-430, a[0] - 30, f), lerp(30, a[1] + 2, f)); c.lineTo(lerp(-300, a[0] + 20, f), lerp(30, a[1] + 6, f)); k.stroke(c, 'rgba(60,30,10,0.4)', 1.5); }
  }
  c.restore();
}

// A limestone block on a wooden sledge. Bottom centre (0,0).
function block(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -90, -12, 180, 14, P.brown, P.ink, 2.5);
  k.poly(c, [[-80, -12], [80, -12], [80, -110], [-80, -110]], '#efe1b8', P.ink, 3);
  k.poly(c, [[-80, -110], [80, -110], [104, -128], [-56, -128]], '#f8eecf', P.ink, 2.5);
  k.poly(c, [[80, -12], [104, -30], [104, -128], [80, -110]], '#d8c495', P.ink, 2.5);
  c.restore();
}

// A date palm. Base at (x, base).
function palm(c, k, x, base, h, t = 0, seed = 1) {
  const P = k.P; c.save(); c.translate(x, base);
  c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(h * 0.12, -h * 0.5, 4, -h); c.lineTo(18, -h); c.quadraticCurveTo(h * 0.14 + 16, -h * 0.5, 10, 0); c.closePath(); k.fillStroke(c, P.brownLight, P.ink, 2.5);
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-6, -h * (0.1 + i * 0.1)); c.lineTo(16, -h * (0.12 + i * 0.1)); k.stroke(c, P.brown, 2); }
  const sway = Math.sin(t * 1.3 + seed) * 0.05;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.42 + sway, L = h * 0.55;
    c.save(); c.translate(11, -h); c.rotate(a);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -L * 0.25, L, L * 0.25); c.quadraticCurveTo(L * 0.5, L * 0.05, 0, 0); k.fillStroke(c, i % 2 ? P.green : P.greenDark, P.ink, 2);
    c.restore();
  }
  c.restore();
}

// Apollo 11's lunar module "Eagle": gold-foil descent stage, grey ascent
// stage, four legs with footpads. Footpads at y 0, ~400·s tall.
function lunarModule(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 92, -130); c.lineTo(sd * 180, -14); k.stroke(c, P.ink, 12); k.stroke(c, '#b9bdc0', 7);
    c.beginPath(); c.moveTo(sd * 110, -96); c.lineTo(sd * 60, -84); k.stroke(c, P.ink, 7); k.stroke(c, '#b9bdc0', 3.5);
    k.ellipse(c, sd * 184, -8, 38, 11, 0, '#c9cdd0', P.ink, 3);
  }
  c.beginPath(); c.moveTo(-24, -86); c.lineTo(-12, -40); c.lineTo(12, -40); c.lineTo(24, -86); k.fillStroke(c, '#7d8186', P.ink, 2.5); // descent engine bell
  k.poly(c, [[-124, -112], [-104, -214], [104, -214], [124, -112], [100, -82], [-100, -82]], P.goldLight, P.ink, 4);
  c.save(); c.beginPath(); c.moveTo(-124, -112); c.lineTo(-104, -214); c.lineTo(104, -214); c.lineTo(124, -112); c.lineTo(100, -82); c.lineTo(-100, -82); c.closePath(); c.clip();
  const R = rng(17);
  for (let i = 0; i < 46; i++) { const x = -120 + R() * 240, y = -214 + R() * 132; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 34, y + (R() - 0.5) * 22); k.stroke(c, R() < 0.5 ? P.goldDark : '#fff4c0', 1.6); }
  c.restore();
  k.poly(c, [[-94, -214], [-104, -292], [-56, -346], [62, -346], [104, -292], [94, -214]], '#d9dcde', P.ink, 4);
  k.poly(c, [[-56, -346], [62, -346], [52, -368], [-46, -368]], '#c2c6c9', P.ink, 3);
  for (const sd of [-1, 1]) k.poly(c, [[sd * 10, -316], [sd * 52, -316], [sd * 40, -286]], P.night, P.ink, 2.5);
  k.rect(c, -24, -270, 48, 46, '#bfc4c8', P.ink, 2.5);
  for (const sd of [-1, 1]) { k.rect(c, sd * 104 - 9, -300, 18, 18, '#9aa0a5', P.ink, 2); c.beginPath(); c.moveTo(sd * 113, -291); c.lineTo(sd * 132, -291); k.stroke(c, P.ink, 3); }
  c.beginPath(); c.moveTo(40, -368); c.lineTo(70, -410); k.stroke(c, P.ink, 3);
  c.beginPath(); c.ellipse(76, -418, 22, 10, -0.5, 0, TAU); k.fillStroke(c, '#e6e8e9', P.ink, 2.5);
  if (o.flame) { c.save(); c.globalAlpha = o.flame; c.beginPath(); c.moveTo(-14, -40); c.quadraticCurveTo(0, 30, 14, -40); k.fillStroke(c, '#fff3c4', P.goldLight, 2); c.restore(); }
  c.restore();
}

// An Apollo astronaut in the white suit, gold visor, backpack. Feet at (0,0),
// ~330·s tall. armUp 0..1 raises the right arm (to plant the flag).
function astronaut(c, k, s = 1, o = {}) {
  const P = k.P, W2 = '#f2f1ec', G = '#c8c9c4';
  c.save(); c.scale(s, s);
  k.rect(c, -66, -268, 44, 120, '#dcdcd6', P.ink, 3); // backpack (behind)
  for (const sd of [-1, 1]) { // legs + boots
    c.beginPath(); c.roundRect(sd * 30 - 24, -128, 48, 112, 18); k.fillStroke(c, W2, P.ink, 3);
    c.beginPath(); c.roundRect(sd * 30 - 28, -26, 58, 28, 10); k.fillStroke(c, G, P.ink, 3);
    c.beginPath(); c.moveTo(sd * 30 - 22, -80); c.lineTo(sd * 30 + 22, -80); k.stroke(c, '#bdbcb5', 2);
  }
  c.beginPath(); c.roundRect(-56, -262, 112, 150, 28); k.fillStroke(c, W2, P.ink, 3.5); // torso
  k.rect(c, -36, -220, 72, 40, '#d3d2cc', P.ink, 2.5); // chest control box
  [[P.verm, -22], [P.lapis, -4], [P.goldLight, 14]].forEach(([col, x]) => k.circle(c, x, -200, 6, col, P.ink, 1.2));
  k.rect(c, -50, -168, 100, 12, '#bdbcb5', P.ink, 2);
  // flag patch on the left shoulder
  k.rect(c, -52, -250, 26, 17, P.white, P.ink, 1.5); k.rect(c, -52, -250, 11, 9, P.lapis, null);
  for (let i = 0; i < 3; i++) k.rect(c, -41, -248 + i * 5.5, 15, 2.4, P.verm, null);
  // arms
  const arm = (sx, a1, a2) => {
    const ex = sx + Math.sin(a1) * 62, ey = -246 + Math.cos(a1) * 62, hx = ex + Math.sin(a1 + a2) * 56, hy = ey + Math.cos(a1 + a2) * 56;
    c.beginPath(); c.moveTo(sx, -246); c.lineTo(ex, ey); c.lineTo(hx, hy); k.stroke(c, P.ink, 34); k.stroke(c, W2, 28);
    k.circle(c, hx, hy, 15, G, P.ink, 2.5);
  };
  arm(-52, 0.25, 0.35);
  const up = clamp(o.armUp ?? 0);
  arm(52, lerp(-0.25, -2.3, up), lerp(-0.3, 0.5, up));
  // helmet + gold visor
  k.circle(c, 0, -306, 54, W2, P.ink, 3.5);
  c.beginPath(); c.ellipse(6, -304, 40, 36, 0, 0, TAU);
  const g = c.createLinearGradient(-30, -340, 40, -270); g.addColorStop(0, '#fff2b0'); g.addColorStop(0.45, P.gold); g.addColorStop(1, P.goldDeep);
  c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 3);
  c.beginPath(); c.moveTo(-14, -326); c.quadraticCurveTo(4, -338, 24, -330); k.stroke(c, 'rgba(255,255,255,0.8)', 5);
  c.restore();
}

// The Apollo 11 flag on its pole with the horizontal rod. Pole foot at (0,0).
function flag(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -380); k.stroke(c, P.ink, 9); k.stroke(c, '#d9d9d2', 5);
  c.beginPath(); c.moveTo(0, -372); c.lineTo(210, -372); k.stroke(c, P.ink, 7); k.stroke(c, '#d9d9d2', 3);
  const wave = x => Math.sin(x / 34) * 7 * (x / 210);
  c.save(); c.beginPath(); c.moveTo(0, -372);
  for (let x = 0; x <= 210; x += 10) c.lineTo(x, -372 + wave(x));
  for (let x = 210; x >= 0; x -= 10) c.lineTo(x, -242 + wave(x)); c.closePath();
  c.fillStyle = P.white; c.fill(); c.clip();
  for (let i = 0; i < 13; i += 2) { c.beginPath(); for (let x = 0; x <= 210; x += 10) c.lineTo(x, -372 + i * 10 + wave(x)); for (let x = 210; x >= 0; x -= 10) c.lineTo(x, -362 + i * 10 + wave(x)); c.fillStyle = P.verm; c.fill(); }
  c.fillStyle = P.lapis; c.fillRect(0, -380, 92, 78);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) k.circle(c, 9 + q * 18 + (r % 2) * 9, -364 + r * 17, 2.6, P.white, null);
  c.restore();
  c.beginPath(); c.moveTo(0, -372); for (let x = 0; x <= 210; x += 10) c.lineTo(x, -372 + wave(x)); c.lineTo(210, -242 + wave(210)); for (let x = 210; x >= 0; x -= 10) c.lineTo(x, -242 + wave(x)); k.stroke(c, P.ink, 2.5);
  c.restore();
}

// Grey lunar ground with craters, from y down to the bottom of the painting.
function moonGround(c, k, W, H, y, seed = 3) {
  const P = k.P, R = rng(seed);
  c.beginPath(); c.moveTo(-40, y); for (let x = -40; x <= W + 40; x += 40) c.lineTo(x, y + Math.sin(x / 130 + seed) * 16); c.lineTo(W + 40, H + 40); c.lineTo(-40, H + 40); c.closePath();
  k.fillStroke(c, '#a9a8a2', P.ink, 3);
  for (let i = 0; i < 16; i++) {
    const cx = R() * W, cy = y + 40 + R() * (H - y), r = 14 + R() * 50 * ((cy - y) / (H - y) + 0.4);
    k.ellipse(c, cx, cy, r, r * 0.32, 0, '#8f8e88', P.ink, 2); k.ellipse(c, cx + r * 0.1, cy + r * 0.06, r * 0.7, r * 0.2, 0, '#9d9c96', null);
  }
  for (let i = 0; i < 120; i++) k.circle(c, R() * W, y + 20 + R() * (H - y), 1.5 + R() * 2, R() < 0.5 ? '#c4c3bd' : '#83827c', null);
}
function earth(c, k, r) {
  const P = k.P;
  k.circle(c, 0, 0, r, P.lapisLight, P.ink, 3);
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  k.blob(c, -r * 0.2, -r * 0.1, r * 0.45, 5, 0.4, 12, P.green, P.ink, 1.5);
  k.blob(c, r * 0.45, r * 0.4, r * 0.3, 8, 0.4, 12, P.sage, P.ink, 1.5);
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-r * 0.5 + i * r * 0.35, -r * 0.55 + i * r * 0.34, r * 0.35, r * 0.07, -0.3, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); }
  c.fillStyle = 'rgba(10,15,40,0.55)'; c.beginPath(); c.arc(r * 0.5, 0, r * 1.05, -Math.PI / 2, Math.PI / 2); c.fill(); // night side
  c.restore();
}
function blackSky(c, k, W, H, t, seed = 5) {
  c.fillStyle = '#0c0f1c'; c.fillRect(0, 0, W, H);
  const R = rng(seed); for (let i = 0; i < 90; i++) k.star(c, R() * W, R() * H, 2 + R() * 4, 0.45 + 0.4 * Math.sin(t * 2 + i));
}
// The silver coin: Cleopatra's profile struck in metal, beaded rim.
function coin(c, k, r) {
  const P = k.P;
  k.circle(c, 0, 0, r, '#c9c9c2', P.ink, 4);
  k.circle(c, 0, 0, r * 0.9, '#bebeb7', '#8a8a84', 2);
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; k.circle(c, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.025, '#e2e2dc', '#7c7c76', 1); }
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.clip(); c.translate(-r * 0.12, r * 1.3); cleoBust(c, k, r / 320, { mono: true }); c.restore();
  c.save(); c.globalAlpha = 0.16; c.beginPath(); c.arc(-r * 0.35, -r * 0.4, r * 0.3, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.restore();
}
// The Apollo bootprint: ridged tread pressed into grey dust.
function bootprint(c, k, w, h) {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#bdbcb6'); g.addColorStop(1, '#7f7e78');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const R = rng(23); for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)'; c.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); }
  c.save(); c.translate(w / 2, h / 2); c.rotate(-0.35);
  const sole = () => { c.beginPath(); c.ellipse(0, -h * 0.17, w * 0.2, h * 0.24, 0, Math.PI, TAU); c.lineTo(w * 0.17, h * 0.2); c.quadraticCurveTo(0, h * 0.36, -w * 0.17, h * 0.2); c.closePath(); };
  sole(); c.fillStyle = '#6d6c66'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#4a4944'; c.stroke();
  c.save(); sole(); c.clip();
  for (let i = -12; i <= 12; i++) { c.fillStyle = i % 2 ? '#9a9993' : '#55544f'; c.fillRect(-w * 0.3, i * h * 0.03, w * 0.6, h * 0.013); }
  c.restore(); c.restore();
}

export const scenes = [
  { // 0.00 "What if I told you Cleopatra lived closer to…"
    start: 0, title: 'Cleopatra',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cl = S.at('Cleopatra'), cs = S.at('closer');
      v.board(ctx, 'lapis');
      S.cam(lerp(1.08, 1.0, tween(u, 0, 2.8)), W / 2, 560);
      S.fx.rays(ctx, 420, 360, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.5 });
      v.cutout(ctx, 430, 1010, { w: 620, h: 900, ox: 330, oy: 880, at: -0.12, enter: 'slap', border: 13, rot: -0.02 }, c => cleoBust(c, k, 1.18, { crown: true }));
      v.label(ctx, 'CLEOPATRA VII', 760, 250, 560, 470, tween(u, cl - 0.1, cl + 0.6), { color: P.verm, size: 30 });
      v.headline(ctx, 'closer to…', 720, 900, 60, { at: cs, font: v.FONT.hand, color: v.VP.cream, maxW: 420 });
    },
  },
  { // 2.92 "…the first moon landing…"
    start: 2.45, title: 'The Moon Landing', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mo = S.at('moon');
      v.board(ctx, 'slate');
      S.cam(lerp(1.0, 1.14, tween(u, 0, 1.8)), W / 2, 520);
      v.photo(ctx, W / 2, 520, 720, 760, { rot: 0.03, at: 0, enter: 'drop', caption: 'Bootprint, Sea of Tranquility', print: { mode: 'duo', cell: 6 } }, (c, w, h) => bootprint(c, k, w, h));
      v.label(ctx, 'THE MOON', 700, 960, 520, 640, tween(u, mo - 0.1, mo + 0.5), { color: v.VP.red, mono: true, size: 32 });
    },
  },
  { // 4.70 "…than to the construction of the Great Pyramids?"
    start: 4.65, title: 'The Great Pyramid', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, con = S.at('construction'), py = S.at('Pyramids');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.4)), W / 2, 600);
      v.cutout(ctx, W / 2 + 40, 720, { w: 900, h: 560, ox: 470, oy: 450, at: 0, enter: 'up', border: 12 }, c => {
        k.goldSky(c, -470, -450, 900, 470, S.t);
        k.sun(c, 260, -330, 46, S.t, false);
        k.poly(c, [[-470, 20], [430, 20], [430, 110], [-470, 110]], P.ochreLight, P.ink, 2);
        pyramid(c, k, 1.1, { built: 0.72, seed: 6 });
      });
      // the workers haul a block up to the ramp
      const pull = tween(u, con - 0.2, py + 0.6);
      v.cutout(ctx, lerp(150, 290, pull), 1000, { w: 760, h: 380, ox: 380, oy: 360, at: 0.15, enter: 'left', border: 10 }, c => {
        block(c, k, 1.0);
        c.beginPath(); c.moveTo(90, -60); c.lineTo(330, -170); k.stroke(c, P.brown, 4);
        WORKERS.forEach((wk, i) => k.figure(c, 150 + i * 80, 0, { ...wk, s: 0.95, walk: S.t * 6 + i, armF: [-1.4, 0.2], armB: [-1.2, 0.3], look: -0.2 }));
      });
      v.circle(ctx, W / 2 + 50, 470, 300, 230, tween(u, py - 0.05, py + 0.55));
    },
  },
  { // 7.18 "Yes, the famous Egyptian queen was born…"
    start: 7.1, title: 'Queen of Egypt', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, eg = S.at('Egyptian'), qu = S.at('queen');
      const ALX = [29.92, 31.2];
      S.cam(lerp(1.25, 1.0, tween(u, 0, 1.5, ease.outCubic)), W / 2, H / 2);
      const pr = v.map(ctx, 0, 0, W, H, { center: [30.5, 28.2], span: 15, detail: '50m', style: 'piri', highlight: { Egypt: P.ochreLight },
        cities: [{ at: ALX, name: 'Alexandria', k: tween(u, eg - 0.2, eg + 0.3), dy: -64 }],
        labels: [{ at: [29.5, 25.5], text: 'EGYPT', k: tween(u, 0.3, 0.8), size: 48 }] });
      const [ax, ay] = pr(ALX);
      v.cutout(ctx, ax + 210, ay + 470, { w: 300, h: 560, ox: 150, oy: 540, at: qu - 0.15, enter: 'pop', border: 10 }, c => queen(c, k, { s: 1.75, armF: [lerp(0.1, -1.0, tween(u, qu + 0.2, qu + 0.6, ease.outBack)), 0.4], mood: 'calm', look: 0 }));
      v.arrow(ctx, ax + 140, ay + 140, ax + 14, ay + 14, tween(u, qu + 0.3, qu + 0.8), v.VP.red, 8, 0.3);
    },
  },
  { // 10.26 "…around 69 BC,"
    start: 10.1, title: '69 BC', trans: 'slide', source: 'Plutarch; Britannica',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bc = S.at('69');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2)), W / 2, 520);
      v.cutout(ctx, 330, 470, { w: 520, h: 520, at: 0, enter: 'drop', border: 12, rot: lerp(-0.25, -0.05, tween(u, 0, 0.8, ease.outBack)) }, c => coin(c, k, 240));
      v.label(ctx, 'SILVER COIN', 640, 150, 470, 290, tween(u, 0.35, 0.9), { mono: true, size: 26 });
      v.counter(ctx, 640, 860, 0, 69, tween(u, bc - 0.1, bc + 0.6), { size: 170, suffix: ' BC', comma: false, label: 'Cleopatra is born' });
    },
  },
  { // 12.16 "…thousands of years after the Great Pyramid was built."
    start: 12.05, title: 'Giza', trans: 'push', source: 'Britannica, "Pyramids of Giza"',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, py = S.at('Pyramid'), bu = S.at('built');
      v.dolly(ctx, [
        { z: 2.4, blur: 2, draw: c => { k.goldSky(c, -200, -200, W + 400, 760, S.t); k.sun(c, 780, 260, 60, S.t, false); } },
        { z: 1, draw: c => {
          k.poly(c, [[-200, 700], [W + 200, 700], [W + 200, H + 200], [-200, H + 200]], P.ochreLight, P.ink, 2);
        } },
        { z: 0.6, blur: 3, draw: c => { palm(c, k, 70, H + 60, 520, S.t, 1); palm(c, k, W - 40, H + 120, 600, S.t, 2); } },
      ], { from: [W / 2 - 80, H / 2 + 40, 1.0], to: [W / 2 + 30, H / 2 - 40, 1.22], a: 0, b: 3.2 });
      // the three Giza pyramids as cutouts on the plain (Khufu = the big one)
      v.cutout(ctx, 760, 760, { w: 420, h: 300, ox: 210, oy: 270, at: 0.15, enter: 'up', border: 9 }, c => pyramid(c, k, 0.62, { seed: 8 }));
      v.cutout(ctx, 160, 790, { w: 300, h: 220, ox: 150, oy: 200, at: 0.3, enter: 'up', border: 8 }, c => pyramid(c, k, 0.42, { seed: 9 }));
      v.cutout(ctx, 450, 820, { w: 720, h: 520, ox: 360, oy: 470, at: 0.0, enter: 'up', border: 12 }, c => pyramid(c, k, 1.12, { seed: 7 }));
      v.label(ctx, 'KHUFU · c. 2560 BC', 470, 220, 470, 400, tween(u, py - 0.1, py + 0.6), { color: v.VP.ink, size: 30 });
      v.underline(ctx, 280, 262, 380, tween(u, bu, bu + 0.4));
    },
  },
  { // 15.38 "The Great Pyramid was already around 2,500 years old…"
    start: 15.3, title: '2,500 Years Old', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, n = S.at('2,500'), ol = S.at('old');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, n - 0.3, ol + 0.4, ease.inOut)), W / 2, 640);
      v.photo(ctx, W / 2, 380, 760, 520, { rot: -0.03, at: 0, enter: 'drop', caption: 'The Great Pyramid of Giza', print: { mode: 'color', cell: 7 } }, (c, w, h) => {
        k.goldSky(c, 0, 0, w, h * 0.7, S.t); c.fillStyle = P.ochreLight; c.fillRect(0, h * 0.66, w, h);
        c.translate(w / 2, h * 0.8); pyramid(c, k, 0.95, { seed: 2 });
      });
      v.counter(ctx, W / 2, 830, 0, 2500, tween(u, n - 0.5, n + 0.9), { size: 190, label: 'years old' });
      S.fx.impact(ctx, u, n + 0.9, W / 2, 830, { r: 340, color: v.VP.red });
    },
  },
  { // 19.08 "…when Cleopatra was alive."
    start: 18.3, title: 'Already Ancient', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cl = S.at('Cleopatra'), al = S.at('alive');
      v.dolly(ctx, [
        { z: 2.2, blur: 2, draw: c => { k.goldSky(c, -300, -300, W + 600, 900, S.t); k.cloud(c, 200, 160, 1.4, 4); k.cloud(c, 760, 260, 1.1, 7); } },
        { z: 1, draw: c => {
          k.poly(c, [[-300, 820], [W + 300, 820], [W + 300, H + 300], [-300, H + 300]], P.ochreLight, P.ink, 2);
          c.save(); c.translate(620, 860); pyramid(c, k, 1.65, { seed: 5 }); c.restore();
          v.cutout(c, 250, 1000, { w: 330, h: 620, ox: 165, oy: 600, at: cl - 0.25, enter: 'left', border: 11 }, cc => queen(cc, k, { s: 1.95, look: lerp(0, -1.1, tween(u, cl + 0.3, cl + 0.8, ease.outBack)), armF: [lerp(0.1, -1.7, tween(u, al - 0.2, al + 0.3, ease.outBack)), 0.3], mood: 'happy' }));
        } },
        { z: 0.6, blur: 3, draw: c => { palm(c, k, W - 60, H + 200, 820, S.t, 3); } },
      ], { from: [W / 2 + 60, H / 2 - 80, 1.18], to: [W / 2 - 20, H / 2 + 20, 1.0], a: 0, b: 3.0 });
      v.label(ctx, 'ALREADY ANCIENT', 640, 160, 610, 380, tween(u, al - 0.1, al + 0.5), { color: v.VP.red, size: 32 });
    },
  },
  { // 21.44 "But here's the crazy part."
    start: 21.35, title: 'The Crazy Part', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('crazy'), 0.06, 0.3);
      v.chapter(ctx, 2, 'The *crazy* part', tween(u, 0, 1.2));
    },
  },
  { // 22.92 "The first humans landed on the moon…"
    start: 22.85, title: 'Apollo 11', trans: 'zoom', source: 'NASA, 20 July 1969',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, la = S.at('landed'), mo = S.at('moon');
      const down = tween(u, 0, la - 0.85 + 0.85, ease.outCubic);
      S.fx.shake(ctx, u, la + 0.05, 9, 0.35);
      blackSky(ctx, k, W, H, S.t, 6);
      v.cutout(ctx, 760, 230, { w: 260, h: 260, at: 0.1, enter: 'pop', border: 9 }, c => earth(c, k, 110));
      moonGround(ctx, k, W, H, 770, 4);
      const ly = lerp(380, 900, down);
      v.cutout(ctx, 420, ly, { w: 480, h: 500, ox: 240, oy: 470, border: 11, jitter: 0.6 }, c => lunarModule(c, k, 1.08, { flame: down < 1 ? 0.6 + 0.4 * Math.sin(S.t * 40) : 0 }));
      S.fx.burst(ctx, u, la + 0.05, 420, 905, { kind: 'dust', n: 26, colors: ['#c4c3bd', '#a9a8a2', '#e3e2dc'] });
      v.label(ctx, 'EAGLE', 760, 560, 560, 640, tween(u, mo - 0.2, mo + 0.4), { color: v.VP.red, mono: true, size: 30 });
    },
  },
  { // 25.14 "…in 1969,"
    start: 25.0, title: '1969', trans: 'cut', source: 'NASA',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1969');
      blackSky(ctx, k, W, H, S.t, 9);
      moonGround(ctx, k, W, H, 820, 7);
      S.cam(lerp(1.1, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, 700);
      v.cutout(ctx, 600, 1010, { w: 300, h: 460, ox: 30, oy: 420, at: 0, enter: 'down', border: 9 }, c => flag(c, k, 1.0, S.t));
      v.cutout(ctx, 330, 1020, { w: 340, h: 460, ox: 170, oy: 430, at: 0.12, enter: 'up', border: 11 }, c => astronaut(c, k, 1.15, { armUp: tween(u, 0.3, 0.9, ease.outBack) }));
      v.counter(ctx, W / 2, 230, 1900, 1969, tween(u, yr - 0.35, yr + 0.5), { size: 200, comma: false, color: v.VP.cream, hi: v.VP.red, label: '' });
    },
  },
  { // 26.94 "…only about 2,000 years after Cleopatra died."
    start: 26.85, title: 'The Two Gaps', trans: 'swipe', source: 'Britannica; NASA',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, n = S.at('2,000'), di = S.at('died');
      v.board(ctx, 'cream');
      const g = tween(u, 0.1, n + 0.4);
      v.bars(ctx, 150, 260, 640, 560, [2490, 1998], ['PYRAMID → CLEO', 'CLEO → MOON'], g, { focus: 1, colors: [v.VP.grey, v.VP.red], valueText: (x, i) => (i ? '~2,000' : '~2,500') });
      v.cutout(ctx, 310, 780, { w: 200, h: 150, ox: 100, oy: 130, at: 0.3, enter: 'pop', border: 7 }, c => pyramid(c, k, 0.3));
      v.cutout(ctx, 629, 790, { w: 190, h: 220, ox: 95, oy: 200, at: n - 0.2, enter: 'pop', border: 7 }, c => lunarModule(c, k, 0.45));
      v.label(ctx, 'DIED 30 BC', 760, 120, 640, 250, tween(u, di - 0.2, di + 0.4), { mono: true, size: 26 });
      v.headline(ctx, 'Cleopatra was *closer to us*', W / 2, 980, 54, { at: di + 0.1, maxW: 860 });
    },
  },
  { // 30.60 "Think about that. To Cleopatra,…"
    start: 30.5, title: 'The Timeline', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, th = S.at('Think'), cl = S.at('Cleopatra');
      v.board(ctx, 'grid');
      const X0 = 80, X1 = 860, Y = 600, X = yr => X0 + (yr + 2560) / (1969 + 2560) * (X1 - X0);
      const kr = tween(u, 0, 0.7, ease.outCubic);
      S.cam(lerp(1.0, 1.28, tween(u, cl - 0.3, cl + 0.6, ease.inOut)), lerp(W / 2, X(-30), tween(u, cl - 0.3, cl + 0.6, ease.inOut)), 560);
      ctx.save(); ctx.strokeStyle = v.VP.ink; ctx.lineCap = 'round'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(lerp(X0, X1, kr), Y); ctx.stroke();
      for (let yr = -2500; yr <= 1969; yr += 250) { const x = X(yr); if (x > lerp(X0, X1, kr)) break; const big = yr % 1000 === 0; ctx.lineWidth = big ? 4 : 2; ctx.beginPath(); ctx.moveTo(x, Y - (big ? 18 : 9)); ctx.lineTo(x, Y + (big ? 18 : 9)); ctx.stroke(); }
      ctx.restore();
      // halfway mark (c. 295 BC): Cleopatra sits on the Moon's side of it
      const hx = X((-2560 + 1969) / 2), hk = tween(u, th, th + 0.4);
      if (hk > 0) { ctx.save(); ctx.globalAlpha = hk; ctx.setLineDash([14, 10]); ctx.strokeStyle = v.VP.inkSoft; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, Y - 300); ctx.lineTo(hx, Y + 240); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        v.headline(ctx, 'HALFWAY', hx, Y + 280, 30, { at: th, font: v.FONT.mono, color: v.VP.inkSoft }); }
      const pins = [[-2560, '2560 BC', 0.25, c => pyramid(c, k, 0.24)], [-69, '69 BC', 0.45, c => { c.translate(0, 10); cleoBust(c, k, 0.26, { crown: true }); }], [1969, '1969', 0.65, c => lunarModule(c, k, 0.34)]];
      pins.forEach(([yr, txt, at, art], i) => {
        const x = X(yr), mk = tween(u, at, at + 0.4); if (mk <= 0) return;
        v.cutout(ctx, x, Y - 40, { w: 190, h: 200, ox: 95, oy: 190, at, enter: 'drop', border: 7 }, art);
        v.pin(ctx, x, Y, i === 1 ? v.VP.red : P.lapis, 15);
        v.headline(ctx, txt, x, Y + 70, 40, { at, font: v.FONT.head, maxW: 260 });
      });
      // the two gaps
      const gap = (a, b, y, txt, kk, col) => { if (kk <= 0) return; const xa = X(a), xb = lerp(X(a), X(b), kk); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xa, y + 20); ctx.lineTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb, y + 20); ctx.stroke(); ctx.restore(); if (kk >= 1) v.headline(ctx, txt, (X(a) + X(b)) / 2, y + 50, 36, { at: 0, font: v.FONT.mono, color: col }); };
      gap(-2560, -69, Y + 150, '≈2,500 YRS', tween(u, th + 0.1, th + 0.7), v.VP.inkSoft);
      gap(-30, 1969, Y + 150, '≈2,000', tween(u, th + 0.4, th + 1.0), v.VP.red);
      v.circle(ctx, X(-69), Y - 140, 110, 130, tween(u, cl, cl + 0.5));
    },
  },
  { // 33.18 "…the pyramids were already ancient history,"
    start: 33.15, title: 'Ancient History', trans: 'slide', source: 'Herodotus, Histories II.124',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, an = S.at('ancient');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.8)), W / 2, 480);
      v.clipping(ctx, 430, 440, 700, 700, { kind: 'pamphlet', masthead: 'Histories, Book II', date: 'HERODOTUS · c. 430 BC', headline: 'Cheops', headSize: 70, textSize: 32,
        lines: ['built the great', 'pyramid in twenty', 'years — written 360', 'years before', 'Cleopatra was born.'], hiLine: 2, hiK: tween(u, 0.4, 1.0), circleLine: 0, circleK: 0, rot: -0.025, at: 0, enter: 'drop' });
      v.cutout(ctx, 780, 1040, { w: 280, h: 520, ox: 140, oy: 500, at: 0.2, enter: 'right', border: 10 }, c => queen(c, k, { s: 1.6, face: -1, look: 0.5, armF: [-1.1, 0.5], hold: cc => k.parcel(cc, 0, -6, 46, 34, 0, P.paperLight), mood: 'calm' }));
      k.stamp(ctx, 'ANCIENT', 470, 800, 74, tween(u, an - 0.05, an + 0.35), -0.14, v.VP.red);
    },
  },
  { // 36.16 "…just like Cleopatra is ancient history to us today."
    start: 36.05, title: 'To Us Today', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cl = S.at('Cleopatra'), an = S.at('ancient'), td = S.at('today');
      v.board(ctx, 'cream');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 1.0, ease.outCubic)), W / 2, 520);
      ctx.fillStyle = '#5b2a2a'; ctx.fillRect(0, 0, W, 860); // museum wall
      ctx.fillStyle = k.pattern(ctx, 'cintamani', '#5b2a2a', 'rgba(236,213,122,0.12)', 60); ctx.fillRect(0, 0, W, 860);
      ctx.fillStyle = '#8a6a48'; ctx.fillRect(0, 860, W, H - 860);
      v.photo(ctx, 360, 400, 470, 560, { rot: 0, at: 0, enter: 'drop', border: 26, caption: 'Cleopatra VII, 69–30 BC', print: { mode: 'color', cell: 6 }, tape: false }, (c, w, h) => {
        c.fillStyle = P.lapis; c.fillRect(0, 0, w, h); c.translate(w / 2 - 10, h + 20); cleoBust(c, k, 0.78, { crown: true });
      });
      k.rect(ctx, 120, 100, 480, 600, null, P.gold, 10);
      VISITORS.forEach((vi, i) => v.cutout(ctx, 640 + i * 170, 1020, { w: 240, h: 470, ox: 120, oy: 450, at: 0.15 + i * 0.12, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...vi, s: 1.45, face: -1, look: -0.4, armF: i === 0 ? [lerp(0, -1.5, tween(u, cl, cl + 0.4, ease.outBack)), -0.6] : [-0.1, 0.6], hold: i === 0 ? cc => k.rect(cc, -12, -22, 24, 40, '#1d1a17', P.ink, 2) : null, mood: 'happy' })));
      if (u > cl && u < cl + 0.12) S.fx.flash(ctx, u, cl, { color: '#ffffff' });
      k.stamp(ctx, 'ANCIENT HISTORY', 360, 520, 52, tween(u, an - 0.05, an + 0.35), -0.16, v.VP.red);
      v.label(ctx, 'US, TODAY', 760, 200, 700, 560, tween(u, td - 0.2, td + 0.4), { color: P.lapis, mono: true, size: 28 });
    },
  },
  { // 39.60 outro: "Every legend has a beginning."
    start: 39.5, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.2, maxW: 820 });
      const art = [c => pyramid(c, k, 0.26), c => { c.translate(0, 10); cleoBust(c, k, 0.27, { crown: true }); }, c => lunarModule(c, k, 0.4)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1160, { w: 200, h: 220, ox: 100, oy: 210, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.15, type: 'strum', gain: 0.35 }, { t: 1.05, type: 'marker', gain: 0.4 }, { t: 2.1, type: 'pen', gain: 0.3 },
  { t: 3.0, type: 'scan', gain: 0.35 }, { t: 3.35, type: 'marker', gain: 0.45 },
  { t: 5.0, type: 'footsteps', gain: 0.35 }, { t: 5.3, type: 'rumble', gain: 0.3 }, { t: 6.05, type: 'marker', gain: 0.5 },
  { t: 7.7, type: 'pin', gain: 0.4 }, { t: 8.36, type: 'pop', gain: 0.35 }, { t: 8.85, type: 'pop', gain: 0.45 }, { t: 9.3, type: 'marker', gain: 0.35 },
  { t: 10.2, type: 'coins', gain: 0.45 }, { t: 10.25, type: 'counter', gain: 0.5 }, { t: 10.95, type: 'ding', gain: 0.35 },
  { t: 12.25, type: 'wind', gain: 0.3 }, { t: 13.85, type: 'marker', gain: 0.45 }, { t: 14.5, type: 'pen', gain: 0.35 },
  { t: 15.4, type: 'scan', gain: 0.35 }, { t: 16.6, type: 'counter', gain: 0.55 }, { t: 18.0, type: 'hit', gain: 0.5 },
  { t: 18.15, type: 'swish', gain: 0.4 }, { t: 19.3, type: 'zil', gain: 0.35 }, { t: 20.2, type: 'marker', gain: 0.45 },
  { t: 20.4, type: 'reverse', gain: 0.4 }, { t: 21.86, type: 'hit', gain: 0.55 },
  { t: 22.95, type: 'riser', gain: 0.35 }, { t: 23.95, type: 'thud', gain: 0.6 }, { t: 24.7, type: 'marker', gain: 0.4 },
  { t: 25.05, type: 'thud', gain: 0.45 }, { t: 25.0, type: 'counter', gain: 0.5 }, { t: 25.75, type: 'ding', gain: 0.4 },
  { t: 26.95, type: 'swish', gain: 0.35 }, { t: 27.4, type: 'pop', gain: 0.4 }, { t: 29.3, type: 'marker', gain: 0.4 }, { t: 29.6, type: 'pen', gain: 0.35 },
  { t: 30.75, type: 'pin', gain: 0.45 }, { t: 31.0, type: 'pin', gain: 0.4, pitch: 1.2 }, { t: 31.2, type: 'pin', gain: 0.4, pitch: 0.9 }, { t: 32.0, type: 'marker', gain: 0.5 },
  { t: 33.4, type: 'paper', gain: 0.45 }, { t: 33.8, type: 'marker', gain: 0.4 }, { t: 34.56, type: 'stamp', gain: 0.55 },
  { t: 36.4, type: 'footsteps', gain: 0.3 }, { t: 36.52, type: 'shutter', gain: 0.5 }, { t: 37.36, type: 'stamp', gain: 0.6 }, { t: 38.3, type: 'pop', gain: 0.35 },
  { t: 39.6, type: 'strum', gain: 0.45 }, { t: 40.2, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'D', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 15.3, mood: 'groove' }, { from: 15.3, to: 20.9, mood: 'drive' },
    { from: 20.9, to: 22.85, mood: 'tense' }, { from: 22.85, to: 30.5, mood: 'drive' }, { from: 30.5, to: 33.15, mood: 'tense' },
    { from: 33.15, to: 39.5, mood: 'groove' }, { from: 39.5, to: 43.8, mood: 'end' },
  ],
};
