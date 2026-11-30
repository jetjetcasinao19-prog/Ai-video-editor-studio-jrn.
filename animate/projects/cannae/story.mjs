// "How Hannibal Beat Rome at Cannae" — OTTOMAN VOX: unstoppable Rome, the
// Carthaginian commander Hannibal Barca, the march over the Alps and the trap
// at Cannae (2 August 216 BC): the centre gave way, the flanks closed in, the
// cavalry sealed the back — the double envelopment still taught today.
// Ottoman-miniature cutouts on a Vox research board: real maps and a globe,
// a halftone portrait, an army counter, a top-down battle diagram that plays
// out the encirclement, a timeline of ancient battles.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Battle of Cannae, 2 August 216 BC, Apulia, south-east Italy, by the
//   Aufidus (Ofanto) river. Hannibal Barca led Carthage's army.
// - Hannibal crossed the Alps in 218 BC, setting out from New Carthage
//   (Cartagena, Spain) with an army that included war elephants.
// - Rome fielded about 80,000 men (Polybius gives ~86,000); Hannibal about
//   50,000 (≈40,000 infantry, 10,000 cavalry). Rome lost tens of thousands.
// - Tactic: a forward-bulging centre that fell back, African infantry on the
//   wings turning inward, cavalry closing the rear — a double envelopment.
// - Marathon 490 BC, Gaugamela 331 BC (timeline marks).
// Sources: Polybius, Histories III; Livy XXII; Britannica "Battle of Cannae".
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Hannibal Beat Rome at Cannae',
  slug: 'cannae-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 38.6,
  voice: 'voice.mp3',
  seed: 216,
  captionChars: 18,
  hook: { text: 'Rome was *UNSTOPPABLE*…', label: 'HANNIBAL VS ROME', until: 3.2, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 35.95 },
  freezes: [{ t: 24.35, dur: 0.8, label: 'THE TRAP WAS SET.', y: 0.24 }],
};

// ---------- the cast ----------
const HANNIBAL = { robe: '#6b2a5e', robeP: 'cintamani', robePc: '#c9a227', inner: '#ecd57a', sash: '#c9a227', hat: 'cap', hatColor: '#b08a3a', beard: 'short', beardColor: '#2a1d14', mustache: true };
const RED = '#c4371f', BLUE = '#2f6fb3', AFR = '#173a73', GOLD = '#c9a227';
const CARTHAGE = [10.32, 36.85], CANNAE = [16.13, 41.31], NEW_CARTHAGE = [-0.98, 37.6];
const bc = y => (y < 0 ? -y + ' BC' : 'AD ' + y);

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
// The battle seen from above, on graph paper. p: 0 → 1 plays the whole manoeuvre.
function cannaeDiagram(ctx, S, p) {
  const { v, t } = S, VP = v.VP;
  const p1 = ease.inOut(clamp(p / 0.5)), p2 = ease.inOut(clamp((p - 0.3) / 0.45)), p3 = ease.inOut(clamp((p - 0.55) / 0.42));
  const tok = (x, y, col, a = 0, w = 26, h = 17) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore(); };
  // the Aufidus river along the left
  ctx.save(); ctx.lineCap = 'round';
  for (const [lw, col] of [[34, 'rgba(255,255,255,0.8)'], [26, '#6aa6d6']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let y = -20; y <= 1080; y += 20) { const x = 44 + Math.sin(y / 95) * 18; y > -20 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.translate(92, 860); ctx.rotate(-Math.PI / 2); ctx.font = v.FONT.mono(20); ctx.fillStyle = '#2f6a9a'; ctx.textAlign = 'left'; ctx.fillText('AUFIDUS RIVER', 0, 0);
  ctx.restore();
  // Rome: a deep block that pushes up and gets squeezed
  const top = lerp(660, 500, p1), gx = lerp(30, 25, p2), gy = lerp(30, 25, p2);
  for (let r = 0; r < 7; r++) for (let col = 0; col < 14; col++) { const j = Math.sin(t * 7 + r * 3 + col) * 1.2 * p2; tok(470 + (col - 6.5) * gx + j, top + r * gy, RED, 0, 22, 15); }
  // Hannibal's centre: bulges forward, then gives way into a U
  for (let i = 0; i < 17; i++) { const x = lerp(190, 750, i / 16), f = (x - 470) / 280; tok(x, 560 - lerp(-70, 140, p1) * (1 - f * f), BLUE, -f * 0.5 * p1); }
  // African veterans on both wings turn in on the Roman sides
  for (const sg of [-1, 1]) for (let r = 0; r < 6; r++) for (let col = 0; col < 2; col++) {
    const x0 = 470 + sg * (330 + col * 30), y0 = 470 + r * 26, x1 = 470 + sg * (232 + col * 30), y1 = 512 + r * 26;
    tok(lerp(x0, x1, p2), lerp(y0, y1, p2), AFR, sg * p2 * 0.15, 22, 15);
  }
  // cavalry rides round the outside and closes the back
  for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) {
    const a = lerp(-0.4, 1, p3), sx = 470 + sg * 380, sy = 240 + i * 26;
    const x = a < 0.5 ? lerp(sx, 470 + sg * 420, a * 2) : lerp(470 + sg * 420, 470 + sg * (40 + i * 34), (a - 0.5) * 2), y = a < 0.5 ? lerp(sy, 760, a * 2) : lerp(760, 780 + (i % 2) * 22, (a - 0.5) * 2);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a < 0.5 ? Math.PI / 2 : sg * -Math.PI + Math.PI); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -11); ctx.lineTo(-12, 11); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  // movement arrows, each only while that move is happening
  if (p < 0.55) v.arrow(ctx, 470, 760, 470, 600, clamp(p / 0.2) * (1 - clamp((p - 0.45) / 0.1)), RED, 9, 0);
  if (p > 0.3 && p < 0.85) for (const sg of [-1, 1]) v.arrow(ctx, 470 + sg * 400, 440, 470 + sg * 290, 600, clamp((p - 0.3) / 0.2) * (1 - clamp((p - 0.75) / 0.1)), BLUE, 8, sg * 0.3, 3 + sg);
  if (p > 0.55) for (const sg of [-1, 1]) v.arrow(ctx, 470 + sg * 420, 300, 470 + sg * 120, 820, clamp((p - 0.55) / 0.25) * (1 - clamp((p - 0.92) / 0.08)), GOLD, 8, sg * -0.45, 7 + sg);
  // labels
  const lab = (text, x, y, col, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = v.FONT.head(34); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 7; ctx.strokeStyle = VP.cream; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); };
  lab('ROME', 470, top + 7 * gy + 30, RED);
  lab('HANNIBAL', 470, lerp(470, 370, p1), BLUE);
  lab('CAVALRY', 470, 860, '#8f6c14', clamp((p - 0.8) / 0.1));
}

export const scenes = [
  { // 0.10 "Rome was once considered unstoppable,"
    start: 0, title: 'Battle of Cannae',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, un = S.at('unstoppable');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 2.45)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 330, u, { color: 'rgba(201,162,39,0.35)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 470, { w: 330, h: 700, ox: 165, oy: 660, at: -0.1, enter: 'slap', border: 12, rot: -0.02 }, c => aquila(c, k, 1.02, S.t));
      for (let i = 0; i < 4; i++) v.cutout(ctx, 150 + i * 213, 620, { w: 200, h: 380, at: 0.04 + i * 0.09, enter: 'up', border: 9, rot: (i - 1.5) * 0.02 }, c => { c.translate(-8, 60); legionary(c, k, 0.66, S.t + i); });
      v.label(ctx, 'ROME', 760, 110, 560, 160, tween(u, un - 0.3, un + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 3.28 "but in 216 BC,"
    start: 2.45, title: '216 BC', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, yr = S.at('216');
      const cam = v.fly([{ at: 0, center: [12, 40], span: 70 }, { at: 2.0, center: [12, 39], span: 30 }]);
      v.map(ctx, 0, 0, W, H, { ...cam, style: 'atlas', detail: '50m', graticule: false, names: ['Italy', 'Tunisia', 'Spain'], nameSize: 24,
        cities: [{ at: 'Rome', name: 'ROME', k: tween(u, 0.2, 0.7), pulse: true, color: RED }, { at: CARTHAGE, name: 'CARTHAGE', k: tween(u, 0.5, 1.0), pulse: true, color: BLUE, dy: 50 }] });
      k.stamp(ctx, '216 BC', W / 2, 860, 110, tween(u, yr - 0.1, yr + 0.25), -0.08, RED);
    },
  },
  { // 4.74 "one commander"
    start: 4.6, title: 'One Commander', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, on = S.at('one');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 560, 380);
      v.cutout(ctx, W / 2, 1010, { w: 360, h: 760, ox: 180, oy: 740, at: 0, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...HANNIBAL, s: 2.25, armF: [lerp(0.3, -0.5, tween(u, 0.6, 1.0, ease.outBack)), 0.8], look: 0.4 }));
      v.headline(ctx, '*one* commander', W / 2, 140, 76, { at: on - 0.15, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 6.04 "made the impossible happen."
    start: 6.45, title: 'The Impossible', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, im = S.at('impossible'), ha = S.at('happen');
      v.board(ctx, 'grid');
      S.fx.punch(ctx, u, ha, 0.06, 0.35, W / 2, 500);
      ctx.save(); ctx.font = v.FONT.block(120); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const full = ctx.measureText('IMPOSSIBLE').width, imw = ctx.measureText('IM').width, x0 = W / 2 - full / 2, pk = ease.outBack(clamp((u - (im - 0.2)) / 0.3));
      if (pk > 0) { ctx.translate(W / 2, 500); ctx.scale(pk, pk); ctx.translate(-W / 2, -500); ctx.fillStyle = v.VP.ink; ctx.fillText('IMPOSSIBLE', x0, 500); }
      ctx.restore();
      v.cross(ctx, x0 + imw / 2, 500, imw * 0.62, tween(u, ha - 0.25, ha + 0.15), RED, 16);
      v.headline(ctx, 'possible.', W / 2 + 120, 660, 70, { at: ha, font: v.FONT.hand, color: RED });
      v.cutout(ctx, 760, 900, { w: 220, h: 300, at: im - 0.3, enter: 'right', border: 9, rot: 0.12 }, c => { c.translate(0, 0); scutum(c, k, 0.95, RED); });
      v.underline(ctx, x0, 590, full, tween(u, im + 0.1, im + 0.5), v.VP.hi, 12);
    },
  },
  { // 8.60 "His name was Hannibal Barca."
    start: 8.5, title: 'Hannibal Barca', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ha = S.at('Hannibal'), ba = S.at('Barca');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 470, 620, 780, { rot: -0.03, at: 0, enter: 'drop', caption: 'Hannibal Barca, 247 – c. 183 BC', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 240, { ...HANNIBAL, s: 3.1, armF: [0.1, 0.4], look: -0.2 });
      });
      v.pin(ctx, W / 2, 90, RED, 16);
      v.circle(ctx, W / 2, 330, 190, 220, tween(u, ha - 0.15, ha + 0.4), RED, 9);
      v.headline(ctx, 'HANNIBAL *BARCA*', W / 2, 960, 74, { at: ha - 0.2 });
      void ba;
    },
  },
  { // 11.12 "Leading the Carthaginian army,"
    start: 11.0, title: 'Carthage', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, ca = S.at('Carthaginian');
      v.board(ctx, 'space');
      const cam = v.fly([{ at: 0, rotate: [30, 25] }, { at: 1.6, rotate: [11, 34] }]);
      v.globe(ctx, W / 2, 470, 400, { ...cam, style: 'earth', highlight: { Tunisia: { color: BLUE, k: tween(u, ca - 0.1, ca + 0.4) } },
        cities: [{ at: CARTHAGE, name: 'CARTHAGE', k: tween(u, ca, ca + 0.5), color: BLUE, dy: 56 }] });
      v.headline(ctx, 'the *Carthaginian* army', W / 2, 960, 58, { at: ca - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 13.04 "Hannibal marched against Rome"
    start: 12.9, title: 'Over the Alps', trans: 'slide', source: 'Natural Earth · Polybius',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ma = S.at('marched');
      v.map(ctx, 0, 0, W, H, { center: [7, 42], span: 26, style: 'earth', detail: '50m', graticule: false,
        routes: [{ from: NEW_CARTHAGE, to: 'Rome', via: [[0.8, 40.9], [2.6, 42.5], [4.7, 43.9], [6.6, 45.0], [7.7, 45.1], [9.6, 45.0], [12.1, 43.2]], k: tween(u, 0.05, 2.15, ease.linear), color: GOLD, march: { n: 5, s: 0.2, gap: 50, robe: '#6b2a5e', hat: 'cap', flagColor: BLUE } }],
        cities: [{ at: NEW_CARTHAGE, name: 'NEW CARTHAGE', k: 1, dy: 46, size: 26 }, { at: 'Rome', name: 'ROME', k: tween(u, 1.9, 2.3), color: RED }],
        labels: [{ at: [6.9, 46.4], text: 'ALPS · 218 BC', k: tween(u, ma + 0.2, ma + 0.6), size: 30 }] });
      v.cutout(ctx, lerp(-60, 210, tween(u, 0, 2.2, ease.linear)), 1010, { w: 520, h: 330, ox: 250, oy: 310, at: 0, enter: 'none', border: 10 }, c => elephant(c, k, 1.0, S.t * 6));
    },
  },
  { // 14.44 "with a bold strategy"
    start: 15.1, title: 'A Bold Strategy', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, bo = S.at('bold'), st = S.at('strategy');
      v.board(ctx, 'cork');
      v.cutout(ctx, 560, 420, { w: 620, h: 520, at: 0, enter: 'drop', border: 10, rot: 0.03 }, c => {
        c.fillStyle = '#f4eee0'; c.fillRect(-310, -260, 620, 520);
        c.strokeStyle = 'rgba(60,90,120,0.15)'; c.lineWidth = 1; for (let x = -300; x < 310; x += 30) { c.beginPath(); c.moveTo(x, -260); c.lineTo(x, 260); c.stroke(); } for (let y = -250; y < 260; y += 30) { c.beginPath(); c.moveTo(-310, y); c.lineTo(310, y); c.stroke(); }
      });
      v.pin(ctx, 560, 180, RED, 14);
      const arc = []; for (let i = 0; i <= 30; i++) { const f = i / 30 * 2 - 1; arc.push([560 + f * 230, 380 + 90 * (1 - f * f)]); }
      v.marker(ctx, arc, tween(u, 0.2, 1.2), BLUE, 12);
      v.arrow(ctx, 560, 640, 560, 500, tween(u, bo, bo + 0.4), RED, 10, 0);
      for (const sg of [-1, 1]) v.arrow(ctx, 560 + sg * 270, 330, 560 + sg * 170, 540, tween(u, st, st + 0.5), BLUE, 9, sg * 0.35, 5 + sg);
      v.cutout(ctx, 170, 1010, { w: 300, h: 640, ox: 150, oy: 620, at: 0.1, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HANNIBAL, s: 1.9, armF: [lerp(0.2, -1.4, tween(u, 0.6, 1.0, ease.outBack)), 0.2], look: 1 }));
      v.headline(ctx, 'a *bold* strategy', 600, 880, 66, { at: bo - 0.1 });
    },
  },
  { // 15.98 "that would change military history."
    start: 16.95, title: 'Military History', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, hi = S.at('history');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 780, h: 520, at: 0, enter: 'slap', border: 10, rot: -0.02 }, c => {
        k.openBook(c, 0, 0, 700, 440, { cover: '#3a2a20' });
        c.font = '400 40px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.fillText('CANNAE', -170, -150);
        c.font = '700 22px PlexMono'; c.fillText('216 BC', -170, -112);
        c.save(); c.translate(175, 10); c.scale(0.5, 0.5); c.strokeStyle = BLUE; c.lineWidth = 10; c.beginPath(); for (let i = 0; i <= 20; i++) { const f = i / 10 - 1; i ? c.lineTo(f * 220, -60 + 80 * f * f) : c.moveTo(f * 220, -60 + 80 * f * f); } c.stroke();
        c.fillStyle = RED; c.fillRect(-120, -10, 240, 90); c.restore();
      });
      v.highlight(ctx, W / 2 - 300, 300, 260, 60, tween(u, 0.3, 0.7));
      v.headline(ctx, 'military *history*', W / 2, 900, 72, { at: hi - 0.2 });
    },
  },
  { // 18.52 "At the Battle of Cannae,"
    start: 18.4, title: 'Cannae', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ca = S.at('Cannae');
      const cam = v.fly([{ at: 0, center: [13, 42], span: 16 }, { at: 1.3, center: CANNAE, span: 7 }]);
      v.map(ctx, 0, 0, W, H, { ...cam, style: 'atlas', detail: '50m', graticule: false, focus: 'Italy', focusK: tween(u, 0, 0.6), compass: { k: tween(u, 0.1, 0.6), x: 820, y: 130, r: 52 },
        cities: [{ at: CANNAE, name: 'CANNAE', k: tween(u, ca - 0.3, ca + 0.2), pulse: true, color: RED, size: 40 }, { at: 'Rome', name: 'ROME', k: 1, size: 26 }] });
      k.stamp(ctx, '2 AUG 216 BC', W / 2, 920, 70, tween(u, ca + 0.3, ca + 0.6), -0.06, RED);
    },
  },
  { // 19.98 "Rome sent a massive army to crush him."
    start: 19.9, title: 'A Massive Army', trans: 'push', source: 'Polybius, Histories III',
    draw(ctx, u, S) {
      const { k, W, v } = S, ma = S.at('massive'), cr = S.at('crush');
      S.fx.shake(ctx, u, cr, 10, 0.5);
      v.board(ctx, 'grid');
      for (let r = 0; r < 8; r++) for (let col = 0; col < 11; col++) {
        const i = r * 11 + col, at = 0.1 + i * 0.016; if (u < at) continue;
        const p = ease.outBack(clamp((u - at) / 0.2));
        ctx.save(); ctx.translate(95 + col * 75, 380 + r * 72); ctx.scale(p * 0.24, p * 0.24); scutum(ctx, k, 1, RED); ctx.restore();
      }
      v.counter(ctx, W / 2, 180, 0, 80000, tween(u, ma - 0.4, ma + 1.2), { size: 130, prefix: '≈ ', label: 'Roman soldiers' });
      v.headline(ctx, 'to *crush* him', W / 2, 1000, 62, { at: cr - 0.1, hi: '#f4a39b' });
    },
  },
  { // 22.90 "But Hannibal had other plans."
    start: 22.8, title: 'Other Plans', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, pl = S.at('plans');
      v.board(ctx, 'slate');
      v.cutout(ctx, 640, 400, { w: 440, h: 360, at: 0.2, enter: 'drop', border: 9, rot: 0.06, print: true }, c => { c.fillStyle = '#f4eee0'; c.fillRect(-220, -180, 440, 360); c.save(); c.scale(0.42, 0.42); c.translate(-470, -560); cannaeDiagram(c, S, 0.95); c.restore(); });
      v.tape(ctx, 640, 230, 150, -0.1);
      S.cam(lerp(1, 1.08, tween(u, 0.8, 2.2)), W / 2, 560);
      v.cutout(ctx, 300, 1040, { w: 470, h: 980, ox: 235, oy: 960, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...HANNIBAL, s: 2.9, armF: [-0.2, lerp(0.6, 1.4, tween(u, pl - 0.3, pl))], look: 1, mood: 'happy' }));
      v.headline(ctx, 'other *plans*', 640, 760, 64, { at: pl - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 25.18 "He allowed the Roman forces to push forward"
    start: 25.1, title: 'The Trap', trans: 'push', source: 'Polybius · Livy',
    draw(ctx, u, S) {
      const { v } = S, pu = S.at('push');
      v.board(ctx, 'grid');
      cannaeDiagram(ctx, S, lerp(0.02, 0.45, tween(u, 0.1, pu + 0.8, ease.linear)));
      v.headline(ctx, 'let them *push*', 470, 990, 60, { at: pu - 0.2 });
    },
  },
  { // 27.48 "while his army gradually surrounded them."
    start: 27.4, title: 'Surrounded', trans: 'cut', still: true, source: 'Polybius · Livy',
    draw(ctx, u, S) {
      const { v } = S, gr = S.at('gradually');
      v.board(ctx, 'grid');
      cannaeDiagram(ctx, S, lerp(0.45, 0.88, tween(u, 0, 2.0, ease.linear)));
      v.headline(ctx, '*gradually*', 470, 990, 60, { at: gr - 0.2 });
    },
  },
  { // 29.26 "surrounded them."
    start: 29.2, title: 'Surrounded', trans: 'cut', still: true, source: 'Polybius · Livy',
    draw(ctx, u, S) {
      const { k, v, W } = S, su = S.at('surrounded');
      S.fx.punch(ctx, u, su + 0.3, 0.08, 0.5, W / 2, 560);
      v.board(ctx, 'grid');
      cannaeDiagram(ctx, S, lerp(0.88, 1, tween(u, 0, 0.6)));
      v.circle(ctx, 470, 600, 360, 270, tween(u, su, su + 0.6), RED, 10);
      k.stamp(ctx, 'SURROUNDED', W / 2, 990, 84, tween(u, su + 0.35, su + 0.65), -0.06, RED);
    },
  },
  { // 30.84 "What followed became one of the most famous military victories"
    start: 30.7, title: 'Famous Victory', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fa = S.at('famous');
      v.board(ctx, 'kraft');
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(201,162,39,0.4)', alpha: 0.45 });
      [[150, 920, -0.9], [790, 940, 0.8], [600, 1010, 1.6]].forEach(([x, y, r], i) => v.cutout(ctx, x, y, { w: 200, h: 270, at: 0.3 + i * 0.12, enter: 'drop', border: 8, rot: r }, c => scutum(c, k, 0.95, RED)));
      v.cutout(ctx, W / 2, 1000, { w: 380, h: 780, ox: 190, oy: 760, at: 0, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...HANNIBAL, s: 2.1, armF: [lerp(0.2, -2.4, tween(u, fa - 0.5, fa - 0.1, ease.outBack)), -0.2], mood: 'happy', look: 0 }));
      v.headline(ctx, 'most *famous*', W / 2, 105, 80, { at: fa - 0.2 });
      S.fx.burst(ctx, u, fa, W / 2, 300, { kind: 'paper', n: 26 });
    },
  },
  { // 33.48 "victories in ancient history."
    start: 33.3, title: 'Ancient History', trans: 'slide',
    draw(ctx, u, S) {
      const { W, v } = S, an = S.at('ancient');
      v.board(ctx, 'cream');
      v.timeline(ctx, 80, 660, 780, -500, -100, tween(u, 0, 0.9), [
        { y: -490, text: 'Marathon', k: tween(u, 0.4, 0.8), color: v.VP.grey },
        { y: -331, text: 'Gaugamela', k: tween(u, 0.7, 1.1), color: v.VP.grey },
        { y: -216, text: 'Cannae', k: tween(u, an - 0.3, an + 0.2), color: RED },
      ], { step: 20, fmt: bc });
      v.circle(ctx, 634, 590, 110, 80, tween(u, an + 0.2, an + 0.8), RED, 9);
      v.cutout(ctx, 634, 900, { w: 380, h: 300, at: an - 0.1, enter: 'up', border: 9, rot: -0.04, print: true }, c => { c.fillStyle = '#f4eee0'; c.fillRect(-190, -150, 380, 300); c.save(); c.scale(0.4, 0.4); c.translate(-470, -600); cannaeDiagram(c, S, 1); c.restore(); });
      v.tape(ctx, 634, 752, 120, 0.06);
      v.headline(ctx, 'ancient *history*', W / 2, 220, 80, { at: an - 0.3 });
    },
  },
  { // 35.95 outro
    start: 35.75, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      const art = [c => { c.translate(0, 110); aquila(c, k, 0.32, S.t); }, c => { c.translate(-10, -10); elephant(c, k, 0.4, 0); }, c => scutum(c, k, 0.62)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.7 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.15, type: 'hooves', gain: 0.25 }, { t: 0.3, type: 'thud', gain: 0.35 }, { t: 1.5, type: 'marker', gain: 0.35 },
  { t: 2.55, type: 'swish', gain: 0.3 }, { t: 2.8, type: 'pin', gain: 0.35 }, { t: 3.2, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 3.5, type: 'stamp', gain: 0.55 },
  { t: 4.7, type: 'reverse', gain: 0.3 }, { t: 5.5, type: 'marker', gain: 0.35 },
  { t: 6.5, type: 'pop', gain: 0.35 }, { t: 7.0, type: 'marker', gain: 0.45 }, { t: 7.3, type: 'hit', gain: 0.4 },
  { t: 8.55, type: 'shutter', gain: 0.35 }, { t: 9.4, type: 'marker', gain: 0.4 },
  { t: 11.6, type: 'pop', gain: 0.35 }, { t: 12.0, type: 'pin', gain: 0.3 },
  { t: 13.0, type: 'footsteps', gain: 0.35 }, { t: 13.6, type: 'rumble', gain: 0.3 }, { t: 15.0, type: 'pin', gain: 0.35 },
  { t: 15.3, type: 'marker', gain: 0.4 }, { t: 15.75, type: 'marker', gain: 0.35, pitch: 1.15 }, { t: 16.2, type: 'marker', gain: 0.35, pitch: 1.3 },
  { t: 17.0, type: 'page', gain: 0.45 }, { t: 17.3, type: 'marker', gain: 0.35 },
  { t: 18.5, type: 'zoom', gain: 0.3 }, { t: 19.0, type: 'pin', gain: 0.4 }, { t: 19.5, type: 'stamp', gain: 0.5 },
  { t: 20.0, type: 'clack', gain: 0.3 }, { t: 20.3, type: 'counter', gain: 0.45 }, { t: 21.7, type: 'slam', gain: 0.55 },
  { t: 23.2, type: 'paper', gain: 0.35 }, { t: 23.9, type: 'strum', gain: 0.35, pitch: 0.9 },
  { t: 25.3, type: 'marker', gain: 0.35 }, { t: 26.5, type: 'crowd', gain: 0.25 },
  { t: 27.6, type: 'marker', gain: 0.4 }, { t: 28.5, type: 'hooves', gain: 0.35 },
  { t: 29.3, type: 'marker', gain: 0.45 }, { t: 29.6, type: 'boom', gain: 0.5 }, { t: 29.9, type: 'stamp', gain: 0.55 },
  { t: 30.8, type: 'reverse', gain: 0.3 }, { t: 32.4, type: 'hit', gain: 0.45 }, { t: 32.6, type: 'applause', gain: 0.25 },
  { t: 33.4, type: 'swish', gain: 0.3 }, { t: 33.8, type: 'pin', gain: 0.3 }, { t: 34.1, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 34.4, type: 'ding', gain: 0.35 }, { t: 34.8, type: 'marker', gain: 0.4 },
  { t: 35.9, type: 'strum', gain: 0.45 }, { t: 36.6, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 8.5, mood: 'tense' }, { from: 8.5, to: 15.1, mood: 'groove' },
    { from: 15.1, to: 18.4, mood: 'drive' }, { from: 18.4, to: 22.8, mood: 'tense' }, { from: 22.8, to: 25.1, mood: 'sad' },
    { from: 25.1, to: 30.7, mood: 'drive' }, { from: 30.7, to: 35.75, mood: 'triumph' }, { from: 35.75, to: 38.6, mood: 'end' },
  ],
};
