// "How Rome Destroyed Carthage" — OTTOMAN VOX: the Phoenician city that
// challenged Rome, the three Punic Wars, Cato's "Carthago delenda est", the
// siege of 149–146 BC and the fall of the city; Rome rules the western
// Mediterranean. Ottoman-miniature cutouts on a Vox research board: the
// circular war harbour (cothon), real maps, a siege diagram, war cards.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Carthage: Phoenician city on the coast of today's Tunisia (near Tunis).
//   Its famous circular naval harbour (cothon) with an island in the middle.
// - Punic Wars: First 264–241 BC, Second 218–201 BC (Hannibal), Third 149–146 BC.
//   "Punic" comes from the Latin for Phoenician (Punicus).
// - Cato the Elder kept urging that Carthage must be destroyed ("Carthago
//   delenda est" is the later Latin form of his saying; Plutarch, Cato 27),
//   and showed the Senate fresh figs from Carthage.
// - 149 BC Rome besieged Carthage; the city held out about three years;
//   146 BC Scipio Aemilianus broke in, the city was taken and burned, and its
//   land became the Roman province of Africa.
// - After 146 BC Rome dominated the western Mediterranean (Italy, Sicily,
//   Sardinia, Corsica, much of Spain, Africa) — shown with today's countries,
//   labelled "roughly".
// Sources: Britannica "Punic Wars", "Carthage"; Polybius; Appian, Punica; Plutarch, Cato the Elder.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Rome Destroyed Carthage',
  slug: 'carthage-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 54.0,
  voice: 'voice.mp3',
  seed: 146,
  captionChars: 18,
  hook: { text: 'It challenged *ROME*', label: 'CARTHAGE', until: 4.6, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 51.6 },
  freezes: [{ t: 19.4, dur: 0.85, label: 'CARTHAGE MUST BE DESTROYED.', y: 0.24 }],
};

// ---------- the cast ----------
const HANNIBAL = { robe: '#6b2a5e', robeP: 'cintamani', robePc: '#c9a227', inner: '#ecd57a', sash: '#c9a227', hat: 'cap', hatColor: '#b08a3a', beard: 'short', beardColor: '#2a1d14', mustache: true };
const CATO = { robe: '#f1ece0', inner: '#f1ece0', sash: '#8e1f14', hat: 'cap', hatColor: '#cfc6b4', beard: 'none' };
const PUNIC = { robe: '#6b2a5e', inner: '#ecd57a', sash: '#c9a227', hat: 'cap', hatColor: '#3a2a20', beard: 'short', beardColor: '#2a1d14' };
const RED = '#b8281c', PURPLE = '#6b2a5e', GOLD = '#c9a227', BRICK = '#c69a62';
const bc = y => (y < 0 ? -y + ' BC' : 'AD ' + y);

// ---------- props (shared with the Cannae and Assyria shorts) ----------
// ---------- props drawn for this story ----------
// Roman scutum (curved rectangular shield) with gold wings and thunderbolts. Centre (0,0), 160×240·s.
function scutum(c, k, s = 1, col = RED) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-80, -120, 160, 240, 18); k.fillStroke(c, col, P.ink, 4);
  c.beginPath(); c.roundRect(-68, -108, 136, 216, 12); k.stroke(c, P.gold, 4);
  for (const sg of [-1, 1]) {
    c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(sg * 36, -58, sg * 60, -92); c.quadraticCurveTo(sg * 46, -44, sg * 58, -22); c.quadraticCurveTo(sg * 30, -12, 0, 0); k.fillStroke(c, P.goldLight, P.goldDeep, 1.5);
    c.beginPath(); c.moveTo(sg * 4, 22); c.lineTo(sg * 22, 46); c.lineTo(sg * 8, 50); c.lineTo(sg * 28, 92); k.stroke(c, P.goldLight, 5);
  }
  k.circle(c, 0, 0, 26, P.gold, P.goldDeep, 3); k.circle(c, 0, 0, 11, P.goldLight, P.goldDeep, 2);
  c.restore();
}
// A legionary behind his shield: helmet with a red crest, face, spear. Shield centre (0,0).
function legionary(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(60, 160); c.lineTo(110, -260); k.stroke(c, '#6a4a2a', 6);
  c.beginPath(); c.moveTo(110, -260); c.lineTo(102, -230); c.lineTo(118, -228); c.closePath(); k.fillStroke(c, '#c9cdd0', P.ink, 1.5);
  k.circle(c, 0, -150, 34, '#e5bf95', P.ink, 2);
  c.fillStyle = P.ink; c.beginPath(); c.arc(-11, -152, 3.5, 0, TAU); c.arc(11, -152, 3.5, 0, TAU); c.fill();
  c.save(); c.translate(0, -166);
  c.beginPath(); c.arc(0, 0, 42, Math.PI, TAU); c.closePath(); k.fillStroke(c, '#c08a3e', P.ink, 3);
  for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 30, 0); c.lineTo(sg * 40, 36); c.lineTo(sg * 26, 40); c.lineTo(sg * 20, 0); k.fillStroke(c, '#c08a3e', P.ink, 2); }
  c.beginPath(); c.moveTo(-46, 0); c.lineTo(46, 0); c.lineTo(50, 8); c.lineTo(-50, 8); c.closePath(); k.fillStroke(c, '#a8732e', P.ink, 2);
  c.beginPath(); c.moveTo(-36, -40); c.quadraticCurveTo(0, -112 + Math.sin(t * 3) * 3, 36, -40); c.quadraticCurveTo(0, -64, -36, -40); k.fillStroke(c, RED, P.ink, 2);
  for (let i = 1; i < 6; i++) { const f = i / 6, x = lerp(-30, 30, f); c.beginPath(); c.moveTo(x, -48 - Math.sin(f * Math.PI) * 14); c.lineTo(x * 0.9, -62 - Math.sin(f * Math.PI) * 32); k.stroke(c, '#8e1f14', 1.5); }
  c.restore();
  scutum(c, k, 1);
  c.restore();
}
// The aquila: Rome's eagle standard with an SPQR plaque. Pole foot at (0,0), ~ 620·s tall.
function aquila(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -520); k.stroke(c, '#6a4a2a', 10);
  c.beginPath(); c.roundRect(-90, -330, 180, 90, 8); k.fillStroke(c, RED, P.gold, 5);
  c.font = '400 52px ArchivoBlack'; c.fillStyle = P.goldLight; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SPQR', 0, -283);
  for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) { c.save(); c.translate(sg * (30 + i * 16), -222 + i * 2); c.rotate(sg * (0.5 + i * 0.12)); c.beginPath(); c.ellipse(0, 0, 7, 16, 0, 0, TAU); k.fillStroke(c, '#5f9a4a', P.ink, 1); c.restore(); }
  c.beginPath(); c.roundRect(-70, -380, 140, 26, 6); k.fillStroke(c, P.gold, P.goldDeep, 2);
  const fl = Math.sin(t * 2.2) * 0.04;
  c.save(); c.translate(0, -440);
  for (const sg of [-1, 1]) {
    c.save(); c.rotate(sg * fl);
    c.beginPath(); c.moveTo(0, 10); c.lineTo(sg * 40, -40); c.lineTo(sg * 110, -110); c.lineTo(sg * 100, -60); c.lineTo(sg * 128, -60); c.lineTo(sg * 104, -26); c.lineTo(sg * 120, -16); c.lineTo(sg * 80, 4); c.lineTo(sg * 36, 30); c.closePath(); k.fillStroke(c, P.gold, P.goldDeep, 2.5);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sg * (30 + i * 18), 0 - i * 10); c.lineTo(sg * (60 + i * 16), -40 - i * 14); k.stroke(c, P.goldDeep, 1.5); }
    c.restore();
  }
  c.beginPath(); c.ellipse(0, 0, 30, 52, 0, 0, TAU); k.fillStroke(c, P.goldLight, P.goldDeep, 2.5);
  k.circle(c, 14, -62, 22, P.goldLight, P.goldDeep, 2.5);
  c.beginPath(); c.moveTo(32, -66); c.quadraticCurveTo(50, -60, 36, -50); c.lineTo(30, -58); c.closePath(); k.fillStroke(c, P.gold, P.goldDeep, 1.5);
  c.fillStyle = P.ink; c.beginPath(); c.arc(20, -66, 3.5, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-16, 46); c.lineTo(-8, 66); c.moveTo(16, 46); c.lineTo(8, 66); k.stroke(c, P.goldDeep, 4);
  c.restore();
  c.restore();
}
// A war elephant in miniature style, facing right, feet at y = 0, ~ 360·s long.
function elephant(c, k, s = 1, walk = 0) {
  const P = k.P, grey = '#8d8a86', dark = '#6f6c69'; c.save(); c.scale(s, s);
  const leg = (x, ph, col) => { const sw = Math.sin(walk + ph) * 12; c.beginPath(); c.moveTo(x - 20, -110); c.lineTo(x + 20, -110); c.lineTo(x + 18 + sw, 0); c.lineTo(x - 18 + sw, 0); c.closePath(); k.fillStroke(c, col, P.ink, 2.5); };
  leg(-70, Math.PI, dark); leg(80, 0, dark);
  c.beginPath(); c.moveTo(-150, -170); c.quadraticCurveTo(-175, -120, -168, -70); k.stroke(c, P.ink, 4);
  c.beginPath(); c.ellipse(0, -160, 160, 92, 0, 0, TAU); k.fillStroke(c, grey, P.ink, 3);
  leg(-100, 0, grey); leg(50, Math.PI, grey);
  // caparison (saddle cloth) with a gold border
  c.beginPath(); c.moveTo(-110, -236); c.quadraticCurveTo(0, -268, 100, -236); c.lineTo(110, -130); c.quadraticCurveTo(0, -112, -120, -130); c.closePath();
  c.fillStyle = k.pattern(c, 'cintamani', RED, P.goldLight, 34); c.fill(); c.lineWidth = 6; c.strokeStyle = P.gold; c.stroke(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke();
  // head, ear, trunk, tusk
  k.circle(c, 150, -190, 66, grey, P.ink, 3);
  c.beginPath(); c.ellipse(118, -186, 42, 60, -0.2, 0, TAU); k.fillStroke(c, dark, P.ink, 2.5);
  c.beginPath(); c.moveTo(196, -170); c.quadraticCurveTo(236, -110, 214, -40 + Math.sin(walk * 0.5) * 6); c.quadraticCurveTo(206, -20, 224, -14); c.lineTo(230, -26); c.quadraticCurveTo(214, -28, 222, -44); c.quadraticCurveTo(248, -110, 206, -186); c.closePath(); k.fillStroke(c, grey, P.ink, 2.5);
  c.beginPath(); c.moveTo(186, -150); c.quadraticCurveTo(222, -132, 240, -150); c.quadraticCurveTo(220, -142, 192, -140); c.closePath(); k.fillStroke(c, '#f7eed6', P.ink, 1.5);
  c.fillStyle = P.ink; c.beginPath(); c.arc(168, -206, 5, 0, TAU); c.fill();
  c.restore();
}
// A stretch of mud-brick city wall with two towers and an arched gate.
// Centre bottom (0,0), w × h. fall 0..1 knocks the blocks down.
function cityWall(c, k, w, h, fall = 0, t = 0) {
  const P = k.P, bw = 46, bh = 26, cols = Math.ceil(w / bw), rows = Math.ceil(h / bh);
  c.save();
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const x = -w / 2 + i * bw + (r % 2) * bw / 2 - bw / 2, y = -(r + 1) * bh;
    const gate = Math.abs(x + bw / 2) < 70 && r < rows * 0.55; if (gate) continue;
    const seed = (r * 31 + i * 17) % 97 / 97, f = clamp((fall - seed * 0.5) / 0.5);
    c.save(); c.translate(x + bw / 2 + f * (seed - 0.5) * 160, y + bh / 2 + f * f * (h - y) * 0.9); c.rotate(f * (seed - 0.5) * 3);
    k.rect(c, -bw / 2, -bh / 2, bw, bh, r % 3 ? BRICK : '#b8895a', P.ink, 1.5);
    c.restore();
  }
  for (let i = 0; i < cols; i += 2) { const x = -w / 2 + i * bw, f = clamp((fall - 0.1) / 0.4); c.save(); c.translate(0, f * f * h); k.rect(c, x, -rows * bh - 26, bw, 26, '#b8895a', P.ink, 1.5); c.restore(); }
  c.beginPath(); c.moveTo(-60, 0); c.lineTo(-60, -h * 0.45); c.quadraticCurveTo(0, -h * 0.62, 60, -h * 0.45); c.lineTo(60, 0); k.fillStroke(c, fall > 0.4 ? '#2a2118' : '#3a2a1a', P.ink, 3);
  void t; c.restore();
}

// ---------- props drawn for this story ----------
// Carthage's circular war harbour seen from above: the rectangular merchant
// harbour, the channel, the round naval harbour with ship sheds and the
// admiral's island in the middle. Centre of the round harbour at (0,0).
function cothon(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.fillStyle = '#d9c08a'; c.fillRect(-340, -330, 680, 760);
  c.strokeStyle = 'rgba(120,90,40,0.25)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(-340, -330 + i * 26); c.lineTo(340, -330 + i * 26 + 10); c.stroke(); }
  // merchant harbour and channel to the sea
  c.beginPath(); c.rect(-150, 250, 300, 140); c.rect(-40, 180, 80, 80); c.rect(-30, 380, 60, 60); c.fillStyle = OP_LAPIS; c.fill(); c.strokeStyle = P.ink; c.lineWidth = 3; c.stroke();
  // round naval harbour
  k.circle(c, 0, 0, 230, OP_LAPIS, P.ink, 3);
  c.save(); c.beginPath(); c.arc(0, 0, 228, 0, TAU); c.clip(); k.waves(c, -230, -230, 460, 460, t, OP_LAPIS, '#3f68bd', 12, 22); c.restore();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; c.save(); c.rotate(a); k.rect(c, 196, -6, 34, 12, '#e8d9b0', P.ink, 1); c.restore(); }
  // the island with the admiral's tower and its own ship sheds
  k.circle(c, 0, 0, 92, '#d9c08a', P.ink, 3);
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; c.save(); c.rotate(a); k.rect(c, 92, -5, 26, 10, '#e8d9b0', P.ink, 1); c.restore(); }
  k.circle(c, 0, 0, 40, '#efe2c0', P.ink, 2.5); k.circle(c, 0, 0, 18, PURPLE, P.goldDeep, 2);
  // galleys rowing round the harbour
  for (let i = 0; i < 5; i++) { const a = t * 0.35 + i / 5 * TAU, r = 160; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(a + Math.PI / 2); c.beginPath(); c.ellipse(0, 0, 9, 30, 0, 0, TAU); k.fillStroke(c, PURPLE, P.ink, 1.5); for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(-9, j * 9); c.lineTo(-20, j * 9 + 3); c.moveTo(9, j * 9); c.lineTo(20, j * 9 + 3); k.stroke(c, P.ink, 1.2); } c.restore(); }
  c.restore();
}
const OP_LAPIS = '#20408f';
// A Roman stone inscription. Centre (0,0), w × h.
function inscription(c, k, w, h, lines) {
  const P = k.P;
  c.save(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 10; c.shadowOffsetY = 6;
  k.rect(c, -w / 2, -h / 2, w, h, '#e4ddcc', P.ink, 3); c.shadowColor = 'transparent';
  k.rect(c, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, null, '#9a9180', 2);
  c.font = '700 62px Garamond'; c.fillStyle = '#3a3128'; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * 80));
  c.restore();
}
// The siege seen from above: the sea, the city on its peninsula behind three
// walls, Roman camps and ships closing in. o: { ring, breach, captured, t }
function siegeMap(ctx, S, o = {}) {
  const { v } = S, VP = v.VP, t = S.t;
  ctx.fillStyle = '#8fc0dc'; ctx.fillRect(0, 0, 940, 1060);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = (i * 151) % 880 + 30 + Math.sin(t + i) * 5, y = 60 + (i * 97) % 940; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 8, x + 20, y); ctx.quadraticCurveTo(x + 30, y + 8, x + 40, y); ctx.stroke(); } ctx.restore();
  // the mainland along the left and bottom, the peninsula reaching up-right
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 1060); ctx.lineTo(0, 120); ctx.quadraticCurveTo(160, 180, 240, 420); ctx.quadraticCurveTo(330, 300, 560, 270); ctx.quadraticCurveTo(780, 260, 820, 420); ctx.quadraticCurveTo(840, 600, 640, 700); ctx.quadraticCurveTo(470, 760, 420, 1060); ctx.closePath();
  ctx.fillStyle = '#d9c08a'; ctx.fill(); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  // city
  ctx.save(); ctx.beginPath(); ctx.ellipse(580, 470, 190, 150, -0.2, 0, TAU); ctx.fillStyle = o.captured ? `rgb(${Math.round(lerp(231, 200, o.captured))},${Math.round(lerp(215, 70, o.captured))},${Math.round(lerp(176, 50, o.captured))})` : '#e7d7b0'; ctx.fill();
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 40; i++) { const a = i * 2.39, r = 30 + (i * 37) % 130; ctx.fillStyle = 'rgba(120,90,50,0.55)'; ctx.fillRect(580 + Math.cos(a) * r - 7, 470 + Math.sin(a) * r * 0.75 - 7, 14, 14); }
  ctx.save(); ctx.translate(640, 560); ctx.scale(0.18, 0.18); cothon(ctx, S.k, 1, t); ctx.restore();
  // the land walls across the isthmus (three lines)
  for (let w = 0; w < 3; w++) { const br = o.breach || 0; ctx.save(); ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 9; ctx.setLineDash(br > 0.3 && w === 0 ? [30, 18] : []); ctx.beginPath(); ctx.moveTo(330 - w * 26, 330 + w * 10); ctx.quadraticCurveTo(300 - w * 26, 520, 420 - w * 20, 680 + w * 14); ctx.stroke(); ctx.restore(); }
  const tok = (x, y, col, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fillRect(x - 11, y - 8, 22, 16); ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.strokeRect(x - 11, y - 8, 22, 16); ctx.restore(); };
  // Roman camps on the land side, Roman ships on the sea side
  const ring = o.ring || 0;
  for (let i = 0; i < 26; i++) { const a = clamp(ring * 1.4 - i / 30); const y = 300 + i * 16, x = 150 + (i % 3) * 30 + Math.sin(i) * 8; tok(lerp(-40, x, a), y, RED, a); }
  for (let i = 0; i < 12; i++) { const a = clamp(ring * 1.4 - 0.2 - i / 20); const ang = -1.6 + i * 0.28, x = 580 + Math.cos(ang) * 330, y = 470 + Math.sin(ang) * 280; if (a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(0, 0, 9, 26, 0, 0, TAU); ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } }
  // breakthrough: legionaries pour into the city
  const br = o.breach || 0; for (let i = 0; i < 30; i++) { const a = clamp(br * 1.5 - i / 40); if (a <= 0) continue; const f = ease.outCubic(a), x = lerp(220, 480 + (i % 6) * 40, f), y = lerp(500, 380 + Math.floor(i / 6) * 40, f); tok(x, y, RED, a); }
  const lab = (s, x, y, col) => { ctx.save(); ctx.font = v.FONT.mono(24); ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = VP.cream; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); };
  lab('CARTHAGE', 580, 360, PURPLE); lab('MEDITERRANEAN', 720, 120, '#2f6a9a'); if (ring > 0.3) lab('ROMAN CAMPS', 120, 270, RED);
}

export const scenes = [
  { // 0.00 "There was once a powerful city that challenged Rome"
    start: 0, title: 'Carthage',
    draw(ctx, u, S) {
      const { k, W, v } = S, po = S.at('powerful');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.15, 1.0, tween(u, 0, 2.45)), W / 2, 360);
      v.cutout(ctx, W / 2, 390, { w: 720, h: 620, at: -0.12, enter: 'slap', border: 12, rot: -0.03 }, c => { c.translate(0, -40); cothon(c, k, 0.82, S.t); });
      v.label(ctx, 'WAR HARBOUR', 760, 90, 600, 220, tween(u, po - 0.2, po + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 2.06 "challenged Rome for control of the ancient world."
    start: 2.45, title: 'Rome vs Carthage', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, co = S.at('control');
      v.map(ctx, 0, 0, W, H, { center: [12, 39], span: 30, style: 'piri', graticule: false,
        routes: [{ from: 'Rome', to: [11.4, 38.4], k: tween(u, 0.2, 1.0), color: RED, lw: 9, bend: 0.1 }, { from: 'Carthage', to: [11.0, 38.0], k: tween(u, 0.3, 1.1), color: PURPLE, lw: 9, bend: -0.1 }],
        cities: [{ at: 'Rome', name: 'ROME', k: tween(u, 0, 0.4), color: RED, pulse: true, size: 32 }, { at: 'Carthage', name: 'CARTHAGE', k: tween(u, 0.15, 0.55), color: PURPLE, pulse: true, size: 32, dy: 52 }] });
      S.fx.impact(ctx, u, 1.1, W * 0.47, H * 0.53, { r: 120, color: '#ffd43b' });
      k.stamp(ctx, 'VS', W * 0.47, H * 0.53, 90, tween(u, 1.05, 1.3), -0.1, '#1d1a17');
      void co;
    },
  },
  { // 5.64 "Its name was Carthage."
    start: 5.5, title: 'Its Name', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, ca = S.at('Carthage');
      v.board(ctx, 'cream');
      v.country(ctx, 'Tunisia', W / 2 - 40, 440, 600, { k: tween(u, 0.05, 0.7, ease.linear), color: PURPLE, label: "TODAY'S TUNISIA", pattern: 'cintamani' });
      v.label(ctx, 'CARTHAGE', 760, 140, 560, 220, tween(u, ca - 0.3, ca + 0.2), { color: RED, mono: true, size: 30 });
      v.headline(ctx, '*CARTHAGE*', W / 2, 960, 96, { at: ca - 0.2, font: v.FONT.block });
    },
  },
  { // 8.24 "For decades, Rome and Carthage fought"
    start: 8.1, title: 'Rivals', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('fought');
      v.board(ctx, 'slate');
      v.cutout(ctx, 250, 760, { w: 300, h: 560, at: 0.05, enter: 'left', border: 10 }, c => { c.translate(-10, 140); legionary(c, k, 1.0, S.t); });
      v.cutout(ctx, 700, 1010, { w: 320, h: 720, ox: 160, oy: 700, at: 0.15, enter: 'right', border: 10 }, c => k.figure(c, 0, 0, { ...PUNIC, s: 2.05, face: -1, look: -1, armF: [-0.6, 0.6] }));
      S.fx.impact(ctx, u, fo, W / 2, 520, { r: 140, color: '#ffd43b' });
      v.headline(ctx, 'ROME  vs  *CARTHAGE*', W / 2, 140, 62, { at: 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 10.62 "in three major wars,"
    start: 10.45, title: 'Three Wars', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, th = S.at('three');
      v.board(ctx, 'cream');
      v.timeline(ctx, 80, 640, 780, -270, -140, tween(u, 0, 0.6), [
        { y: -264, text: 'War I', k: tween(u, th - 0.3, th), color: RED },
        { y: -218, text: 'War II', k: tween(u, th, th + 0.3), color: RED },
        { y: -149, text: 'War III', k: tween(u, th + 0.3, th + 0.6), color: RED },
      ], { step: 10, fmt: bc });
      v.counter(ctx, W / 2, 240, 0, 3, tween(u, th - 0.2, th + 0.6), { size: 160, label: 'major wars' });
    },
  },
  { // 12.56 "known as the Punic Wars."
    start: 12.45, title: 'The Punic Wars', trans: 'push', source: 'Britannica',
    draw(ctx, u, S) {
      const { k, W, v } = S, pu = S.at('Punic');
      v.board(ctx, 'kraft');
      [['I', '264–241 BC', -0.05], ['II', '218–201 BC', 0.03], ['III', '149–146 BC', -0.02]].forEach(([n, d, r], i) => v.cutout(ctx, 170 + i * 300, 470, { w: 260, h: 360, at: 0.05 + i * 0.15, enter: 'slap', border: 9, rot: r }, c => {
        k.rect(c, -130, -180, 260, 360, '#f4eee0', k.P.ink, 3); k.rect(c, -130, -180, 260, 90, i === 2 ? RED : PURPLE, k.P.ink, 3);
        c.font = '400 120px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 40);
        c.font = '700 26px PlexMono'; c.fillStyle = '#f4eee0'; c.fillText(d, 0, -134);
      }));
      v.headline(ctx, 'the *PUNIC* wars', W / 2, 860, 80, { at: pu - 0.3 });
      v.headline(ctx, 'punic = phoenician', W / 2, 970, 40, { at: pu + 0.3, font: v.FONT.hand, color: RED });
    },
  },
  { // 15.10 "But Rome wanted to make sure its greatest rival"
    start: 14.9, title: 'Cato the Elder', trans: 'whip', source: 'Plutarch, Cato the Elder',
    draw(ctx, u, S) {
      const { k, W, v } = S, wa = S.at('wanted'), ri = S.at('rival');
      v.board(ctx, 'cork');
      v.cutout(ctx, 360, 1010, { w: 380, h: 800, ox: 190, oy: 780, at: 0, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...CATO, s: 2.3, armF: [lerp(0.3, -1.3, tween(u, wa, wa + 0.4, ease.outBack)), 0.3], look: 1, hold: h => { k.circle(h, 0, -6, 15, '#6b3a5a', k.P.ink, 2); k.circle(h, 14, -14, 13, '#7a4a6a', k.P.ink, 2); } }));
      v.label(ctx, 'CATO THE ELDER', 690, 230, 430, 330, tween(u, 0.3, 0.8), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'FIGS FROM CARTHAGE', 700, 620, 520, 520, tween(u, ri - 0.4, ri), { color: PURPLE, mono: true, size: 22 });
    },
  },
  { // 17.76 "would never threaten it again."
    start: 17.6, title: 'Delenda Est', trans: 'cut', source: 'Plutarch, Cato the Elder 27',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('never');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 440, { w: 800, h: 360, at: 0.05, enter: 'slap', border: 10, rot: -0.02 }, c => inscription(c, k, 780, 340, ['CARTHAGO', 'DELENDA EST']));
      v.underline(ctx, W / 2 - 230, 540, 460, tween(u, ne - 0.2, ne + 0.4), RED, 12);
      v.headline(ctx, 'Carthage must be destroyed', W / 2, 760, 58, { at: ne + 0.1, font: v.FONT.hand, color: RED });
    },
  },
  { // 20.74 "In 149 BC,"
    start: 20.45, title: '149 BC', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('149');
      v.board(ctx, 'grid');
      siegeMap(ctx, S, { ring: 0 });
      k.stamp(ctx, '149 BC', W / 2, 860, 150, tween(u, yr - 0.15, yr + 0.15), -0.08, RED);
    },
  },
  { // 22.44 "Roman forces surrounded Carthage."
    start: 22.3, title: 'The Siege', trans: 'cut', source: 'Appian, Punica',
    draw(ctx, u, S) {
      const { v } = S, su = S.at('surrounded');
      siegeMap(ctx, S, { ring: tween(u, 0.1, su + 0.8, ease.linear) });
      v.circle(ctx, 580, 470, 300, 260, tween(u, su + 0.2, su + 0.8), RED, 10);
    },
  },
  { // 25.12 "For three years,"
    start: 24.95, title: 'Three Years', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ye = S.at('years');
      v.board(ctx, 'kraft');
      [149, 148, 147].forEach((y, i) => {
        const at = 0.05 + i * 0.45, off = i < 2 ? tween(u, at + 0.5, at + 0.9) : 0;
        if (u < at) return;
        v.cutout(ctx, W / 2 + off * 700, 470 + off * 120, { w: 420, h: 500, at, enter: 'drop', border: 10, rot: (i - 1) * 0.04 + off * 0.6 }, c => {
          k.rect(c, -200, -240, 400, 480, '#f8f4ea', k.P.ink, 3); k.rect(c, -200, -240, 400, 110, RED, k.P.ink, 3);
          c.font = '400 52px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SIEGE', 0, -185);
          c.font = '400 120px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.fillText(String(y), 0, 30); c.font = '700 34px PlexMono'; c.fillText('BC', 0, 130);
        });
      });
      v.counter(ctx, W / 2, 940, 0, 3, tween(u, ye - 0.3, ye + 0.6), { size: 110, suffix: ' YEARS' });
    },
  },
  { // 26.36 "the Carthaginians resisted the Roman siege."
    start: 26.3, title: 'Resisted', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('resisted');
      S.fx.shake(ctx, u, re + 0.2, 8, 0.3);
      v.board(ctx, 'kraft');
      v.cutout(ctx, 640, 1010, { w: 560, h: 760, ox: 280, oy: 740, at: 0, enter: 'none', border: 10 }, c => { cityWall(c, k, 520, 600, 0); for (let i = 0; i < 3; i++) k.figure(c, -160 + i * 160, -600, { ...PUNIC, s: 0.75, armF: [-1.2 + Math.sin(S.t * 5 + i) * 0.3, 0.4] }); });
      v.cutout(ctx, 200, 1010, { w: 300, h: 560, ox: 150, oy: 540, at: 0.1, enter: 'left', border: 9 }, c => { c.translate(0, -230); legionary(c, k, 0.95, S.t); });
      S.fx.burst(ctx, u, re + 0.2, 420, 520, { kind: 'sparks', n: 18 });
      v.headline(ctx, 'they *resisted*', W / 2, 110, 74, { at: re - 0.2 });
    },
  },
  { // 29.46 "but in 146 BC,"
    start: 29.2, title: '146 BC', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('146');
      v.board(ctx, 'cream');
      v.timeline(ctx, 120, 700, 700, -152, -144, tween(u, 0, 0.5), [
        { y: -149, text: 'Siege begins', k: tween(u, 0.1, 0.4), color: '#9a9488' },
        { y: -146, text: 'The end', k: tween(u, yr - 0.2, yr + 0.2), color: RED },
      ], { step: 1, fmt: bc });
      k.stamp(ctx, '146 BC', W / 2, 330, 160, tween(u, yr - 0.1, yr + 0.2), -0.07, RED);
    },
  },
  { // 30.84 "Rome finally broke through."
    start: 31.55, title: 'Broke Through', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, br = S.at('broke');
      S.fx.shake(ctx, u, br + 0.1, 12, 0.5);
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 900, { w: 900, h: 700, ox: 450, oy: 680, at: 0, enter: 'none', border: 11 }, c => cityWall(c, k, 860, 620, tween(u, br - 0.2, br + 0.9, ease.linear)));
      for (let i = 0; i < 4; i++) { const a = tween(u, br + 0.3 + i * 0.12, br + 0.8 + i * 0.12); if (a > 0) v.cutout(ctx, lerp(-150, 150 + i * 200, ease.outCubic(a)), 1010, { w: 220, h: 400, ox: 110, oy: 380, at: 0, enter: 'none', border: 8 }, c => { c.translate(0, -190); legionary(c, k, 0.66, S.t + i); }); }
      S.fx.burst(ctx, u, br + 0.1, W / 2, 600, { kind: 'dust', n: 36, speed: 1.3 });
    },
  },
  { // 34.04 "The city was captured,"
    start: 33.9, title: 'Captured', trans: 'cut', source: 'Appian, Punica',
    draw(ctx, u, S) {
      const { k, W, v } = S, ca = S.at('captured');
      siegeMap(ctx, S, { ring: 1, breach: tween(u, 0, ca + 0.4, ease.linear), captured: tween(u, ca, ca + 0.6) });
      k.stamp(ctx, 'CAPTURED', W / 2, 900, 100, tween(u, ca + 0.1, ca + 0.4), -0.06, RED);
      void v;
    },
  },
  { // 35.50 "its power destroyed,"
    start: 35.4, title: 'Destroyed', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, de = S.at('destroyed');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 470, { w: 720, h: 620, at: 0, enter: 'none', border: 12, rot: -0.03 }, c => { c.translate(0, -40); cothon(c, k, 0.82, S.t); c.fillStyle = `rgba(20,10,5,${0.55 * tween(u, de - 0.3, de + 0.6)})`; c.fillRect(-360, -360, 720, 720); });
      for (let i = 0; i < 4; i++) S.fx.burst(ctx, u, 0.1 + i * 0.25, 220 + i * 170, 420 + (i % 2) * 120, { kind: 'sparks', n: 16 });
      S.fx.burst(ctx, u, de, W / 2, 400, { kind: 'smoke', n: 24 });
      v.headline(ctx, 'power *destroyed*', W / 2, 960, 70, { at: de - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 37.22 "and its independence came to an end."
    start: 37.1, title: 'Province of Africa', trans: 'burn', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, in_ = S.at('independence'), en = S.at('end');
      const f = tween(u, en - 0.4, en + 0.3);
      v.map(ctx, 0, 0, W, H, { center: [10.5, 35.5], span: 12, style: 'atlas', detail: '50m', graticule: false,
        highlight: { Tunisia: { color: f > 0.5 ? RED : PURPLE, k: 1 } }, names: { Tunisia: f > 0.5 ? 'PROVINCE OF AFRICA' : 'CARTHAGE' }, nameSize: 28,
        cities: [{ at: 'Carthage', k: 1, color: f > 0.5 ? RED : PURPLE, pulse: true }] });
      v.headline(ctx, 'its *independence*', W / 2, 960, 66, { at: in_ - 0.3 });
    },
  },
  { // 40.24 "One of the greatest rivals in ancient history had fallen,"
    start: 40.1, title: 'A Rival Falls', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ri = S.at('rivals'), fa = S.at('fallen');
      v.board(ctx, 'cork');
      const tip = ease.inCubic(tween(u, fa - 0.4, fa + 0.1));
      ctx.save(); ctx.translate(W / 2, 980); ctx.rotate(tip * 0.35); ctx.translate(-W / 2, -980);
      v.photo(ctx, W / 2, 470, 560, 720, { rot: -0.03, at: 0, enter: 'drop', caption: 'Hannibal, Carthage’s greatest general', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 220, { ...HANNIBAL, s: 2.9, look: -0.2 }); });
      ctx.restore();
      v.cross(ctx, W / 2, 470, 250, tween(u, fa - 0.1, fa + 0.3), RED, 16);
      v.headline(ctx, 'greatest *rivals*', W / 2, 980, 66, { at: ri - 0.3 });
    },
  },
  { // 44.34 "and Rome emerged"
    start: 43.95, title: 'Rome Emerged', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, em = S.at('emerged');
      v.board(ctx, 'kraft');
      S.fx.rays(ctx, W / 2, 360, u, { color: 'rgba(201,162,39,0.4)', alpha: 0.45 });
      v.cutout(ctx, W / 2, lerp(1100, 760, ease.outBack(tween(u, em - 0.4, em + 0.2))), { w: 330, h: 700, ox: 165, oy: 660, at: 0, enter: 'none', border: 12 }, c => aquila(c, k, 1.02, S.t));
      v.headline(ctx, 'Rome *emerged*', W / 2, 980, 76, { at: em - 0.2 });
    },
  },
  { // 45.64 "as the dominant power in the western Mediterranean."
    start: 45.5, title: 'Western Mediterranean', trans: 'cut', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, me = S.at('Mediterranean');
      const rome = ['Italy', 'Spain', 'Tunisia', 'France'];
      v.map(ctx, 0, 0, W, H, { center: [6, 40], span: 30, style: 'piri', graticule: false,
        spread: [{ names: ['Italy', 'Spain', 'Tunisia'], color: RED, k: tween(u, 0.1, 2.0, ease.linear), from: 'Rome', reach: 1100 }],
        labels: [{ at: [6, 37.7], text: 'WESTERN MEDITERRANEAN', k: tween(u, me - 0.2, me + 0.3), size: 30, color: '#fbf7ec' }],
        cities: [{ at: 'Rome', name: 'ROME', k: 1, color: RED, size: 30 }] });
      v.headline(ctx, 'roughly, by 146 BC', W / 2, 990, 40, { at: 0.6, font: v.FONT.hand, color: '#fbf7ec' });
      void rome;
    },
  },
  { // 49.46 "Every legend has a beginning."
    start: 49.3, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => cothon(c, k, 0.25, S.t), c => { c.translate(0, 110); aquila(c, k, 0.32, S.t); }, c => { c.translate(-10, -10); elephant(c, k, 0.4, 0); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.2, type: 'waves', gain: 0.3 }, { t: 1.2, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 2.9, type: 'pin', gain: 0.35 }, { t: 3.1, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 3.55, type: 'hit', gain: 0.45 }, { t: 3.6, type: 'stamp', gain: 0.45 },
  { t: 5.6, type: 'paper', gain: 0.45 }, { t: 6.5, type: 'marker', gain: 0.4 },
  { t: 8.2, type: 'swish', gain: 0.35 }, { t: 8.5, type: 'sword', gain: 0.35 }, { t: 10.1, type: 'slam', gain: 0.5 },
  { t: 10.5, type: 'counter', gain: 0.4 }, { t: 10.7, type: 'pin', gain: 0.3 }, { t: 11.0, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 11.3, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 12.5, type: 'stamp', gain: 0.4 }, { t: 12.65, type: 'stamp', gain: 0.4, pitch: 1.1 }, { t: 12.8, type: 'stamp', gain: 0.4, pitch: 1.2 }, { t: 13.4, type: 'marker', gain: 0.4 },
  { t: 15.0, type: 'swish', gain: 0.3 }, { t: 15.6, type: 'pop', gain: 0.35 }, { t: 17.0, type: 'pin', gain: 0.3 },
  { t: 17.65, type: 'slam', gain: 0.5 }, { t: 18.0, type: 'marker', gain: 0.45 },
  { t: 20.5, type: 'zoom', gain: 0.3 }, { t: 20.75, type: 'stamp', gain: 0.55 },
  { t: 22.4, type: 'footsteps', gain: 0.4 }, { t: 23.0, type: 'waves', gain: 0.3 }, { t: 23.5, type: 'marker', gain: 0.45 },
  { t: 25.0, type: 'page', gain: 0.4 }, { t: 25.5, type: 'page', gain: 0.4 }, { t: 25.95, type: 'page', gain: 0.4 }, { t: 25.7, type: 'counter', gain: 0.35 },
  { t: 26.4, type: 'clank', gain: 0.35 }, { t: 27.25, type: 'thud', gain: 0.5 }, { t: 27.4, type: 'sword', gain: 0.35 },
  { t: 29.3, type: 'pin', gain: 0.3 }, { t: 29.6, type: 'stamp', gain: 0.55 },
  { t: 31.6, type: 'rumble', gain: 0.4 }, { t: 32.4, type: 'boom', gain: 0.55 }, { t: 32.8, type: 'footsteps', gain: 0.4 },
  { t: 34.0, type: 'marker', gain: 0.35 }, { t: 34.6, type: 'stamp', gain: 0.5 },
  { t: 35.45, type: 'fire', gain: 0.45 }, { t: 36.0, type: 'rumble', gain: 0.35 },
  { t: 37.2, type: 'swish', gain: 0.3 }, { t: 38.6, type: 'stamp', gain: 0.45 },
  { t: 40.2, type: 'shutter', gain: 0.3 }, { t: 42.9, type: 'marker', gain: 0.45 }, { t: 43.1, type: 'thud', gain: 0.45 },
  { t: 44.0, type: 'reverse', gain: 0.3 }, { t: 44.6, type: 'hit', gain: 0.45 },
  { t: 45.6, type: 'zoom', gain: 0.3 }, { t: 46.4, type: 'pin', gain: 0.3 }, { t: 47.3, type: 'marker', gain: 0.4 },
  { t: 49.5, type: 'strum', gain: 0.45 }, { t: 50.4, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 90, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 8.1, mood: 'groove' }, { from: 8.1, to: 14.9, mood: 'drive' },
    { from: 14.9, to: 22.3, mood: 'tense' }, { from: 22.3, to: 31.55, mood: 'drive' }, { from: 31.55, to: 37.1, mood: 'tense' },
    { from: 37.1, to: 43.95, mood: 'sad' }, { from: 43.95, to: 49.3, mood: 'triumph' }, { from: 49.3, to: 54.0, mood: 'end' },
  ],
};
