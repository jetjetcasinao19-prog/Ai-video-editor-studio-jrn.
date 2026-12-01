// "The Bronze Age Collapse — How Did It Start?" — OTTOMAN VOX: around
// 1200 BC the great powers of the eastern Mediterranean (Hittites,
// Mycenaeans, Egypt and their trading partners) fell or weakened within a few
// generations. What they had (cities, bronze weapons, copper-and-tin trade),
// what broke (cities burned, kingdoms fell, trade stopped) and the causes
// historians weigh (drought, earthquakes, economic trouble, revolts, the
// "Sea Peoples") — one crisis setting off the next.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
// The painting is S.W × S.H (1000 × 1180): backgrounds fill all of it.
//
// Facts used on screen (checked):
// - The Late Bronze Age collapse, roughly 1200–1150 BC.
// - Bronze is copper alloyed with roughly 10% tin; copper came from Cyprus,
//   tin from far away; "oxhide" ingots like those on the Uluburun shipwreck
//   (c. 1300 BC, ~10 t of copper and ~1 t of tin).
// - Great powers: the Hittite Empire (capital Hattusa, abandoned c. 1180 BC),
//   the Mycenaean palace kingdoms of Greece (Lion Gate of Mycenae, c. 1250 BC;
//   Pylos burned c. 1180 BC), New Kingdom Egypt (survived, weakened).
// - Ugarit (Syrian coast) was destroyed c. 1185 BC; a letter from its last
//   king tells of enemy ships burning his cities (paraphrased on screen).
// - Ramesses III fought the "Sea Peoples" c. 1175 BC; the Medinet Habu reliefs
//   show their ships with bird-head prows and warriors in horned helmets or
//   feathered headdresses.
// - Causes discussed by historians: drought (pollen and sediment cores),
//   earthquakes, economic and trade breakdown, internal revolts, invasions —
//   a "systems collapse" (one crisis feeding the next). Afterwards Greece
//   lost writing (Linear B) for centuries.
// Sources: Eric H. Cline, 1177 B.C.: The Year Civilization Collapsed (2014);
// Encyclopaedia Britannica; Langgut et al. (2013), Tel Aviv 40 (pollen).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Bronze Age Collapse: How Did It Start?',
  slug: 'bronze-age-collapse-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 72.2,
  voice: 'voice.mp3',
  seed: 1177,
  captionChars: 18,
  hook: { text: 'Empires *VANISHING*?', label: 'THE BRONZE AGE COLLAPSE', until: 3.0, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 69.8 },
  freezes: [{ t: 34.9, dur: 0.6, label: 'COLLAPSE.', y: 0.24 }],
};

// ---------- the cast ----------
const WAKER = { robe: '#6b2a5e', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#3a2a20' };
const HITTITE = { robe: '#8a2a2a', inner: '#e9d9b0', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'short', beardColor: '#1d1a17' };
const MYCENAEAN = { robe: '#20408f', inner: '#f7eed6', sash: '#c4371f', hat: 'cap', hatColor: '#c9a227', beard: 'long', beardColor: '#3a2a20' };
const EGYPTIAN = { robe: '#f7f2e6', inner: '#e9d9b0', sash: '#20408f', hat: 'crown', hatColor: '#c4371f' };
const REBEL = { robe: '#6a5a48', inner: '#d8cdb4', sash: '#c4371f', hat: 'cap', hatColor: '#4a3a30' };
const DIGGER = { robe: '#8a6a4a', inner: '#e9d9b0', sash: '#c4371f', hat: 'cap', hatColor: '#6a5a48' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17', BRONZE = '#b5793a', COPPER = '#c0703a';
const MYCENAE = [22.76, 37.73], PYLOS = [21.70, 37.03], HATTUSA = [34.62, 40.02], UGARIT = [35.78, 35.60], THEBES = [32.60, 25.72], CYPRUS = [33.2, 35.05], TROY = [26.24, 39.96], KNOSSOS = [25.16, 35.30], BABYLON = [44.42, 32.54];
const POWERS = [[HATTUSA, 'HITTITES'], [MYCENAE, 'MYCENAEANS'], [THEBES, 'EGYPT'], [UGARIT, 'UGARIT'], [CYPRUS, 'CYPRUS']];
const MAP = { center: [30, 34], span: 26 };

// ---------- props drawn for this story ----------
const emap = (S, ctx, o = {}) => S.v.map(ctx, 0, 0, S.W, S.H, { ...MAP, style: 'piri', t: S.t, compass: false, ...o });
// A kingdom tag on the map at projected point p. gone 0 → 1 crosses it out and fades it.
function realm(ctx, S, p, name, k, gone = 0) {
  if (k <= 0) return; const s = ease.outBack(clamp(k / 0.5));
  ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(s, s); ctx.globalAlpha = 1 - 0.55 * clamp(gone);
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = S.v.FONT.head(34); const w = ctx.measureText(name).width + 30;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-w / 2, -76, w, 50, 8); ctx.fill();
  ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, 0, -50);
  ctx.restore();
  if (gone > 0) { S.v.cross(ctx, p[0], p[1] - 50, 70, gone, RED, 10); if (gone > 0.4) for (let i = 0; i < 6; i++) { const q = ((S.t * 0.6 + i / 6) % 1); ctx.beginPath(); ctx.arc(p[0] + Math.sin(i * 2 + S.t) * 14, p[1] - 10 - q * 160, 10 + q * 26, 0, TAU); ctx.fillStyle = `rgba(60,50,45,${0.5 * (1 - q)})`; ctx.fill(); } }
}
// An "oxhide" copper ingot (four-legged slab) or a round tin bun.
function ingot(c, x, y, s = 1, color = COPPER, tin = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tin) { c.beginPath(); c.ellipse(0, 0, 50, 26, 0, 0, TAU); c.fillStyle = '#b8c0c8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  else { c.beginPath(); c.moveTo(-90, -40); c.quadraticCurveTo(0, -20, 90, -40); c.lineTo(70, 0); c.lineTo(90, 40); c.quadraticCurveTo(0, 20, -90, 40); c.lineTo(-70, 0); c.closePath(); c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(-50, -18); c.quadraticCurveTo(0, -6, 50, -18); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 4; c.stroke(); }
  c.restore();
}
// A bronze sword pointing up, hilt at (0,0).
function sword(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-14, 0); c.lineTo(-10, -240); c.lineTo(0, -280); c.lineTo(10, -240); c.lineTo(14, 0); c.closePath(); c.fillStyle = BRONZE; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(0, -10); c.lineTo(0, -250); c.strokeStyle = 'rgba(255,240,200,0.5)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#4a3a30'; c.fillRect(-36, 0, 72, 14); c.strokeRect(-36, 0, 72, 14); c.fillRect(-8, 14, 16, 60); c.strokeRect(-8, 14, 16, 60);
  c.beginPath(); c.arc(0, 82, 14, 0, TAU); c.fillStyle = GOLD_D; c.fill(); c.stroke();
  c.restore();
}
// The Lion Gate of Mycenae: big stone blocks, a lintel, the relief triangle
// with two lions flanking a column. o.cracks 0 → 1, o.fire.
function lionGate(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  k.goldSky(ctx, 0, 0, W, H, t);
  ctx.fillStyle = '#b8a888'; ctx.fillRect(0, 900, W, H - 900);
  const block = (x, y, w, h) => { ctx.fillStyle = '#c9b98a'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); };
  for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) { const x = (r % 2 ? -60 : 0) + i * 200, y = 900 - (r + 1) * 90; if (x > 330 && x < 640) continue; block(x, y, 190 + (i % 2) * 20, 90); }
  ctx.fillStyle = '#2a2018'; ctx.fillRect(380, 560, 240, 340);
  block(330, 500, 340, 70);
  ctx.beginPath(); ctx.moveTo(360, 500); ctx.lineTo(500, 250); ctx.lineTo(640, 500); ctx.closePath(); ctx.fillStyle = '#d8c8a0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#a89868'; ctx.beginPath(); ctx.moveTo(485, 490); ctx.lineTo(475, 360); ctx.lineTo(525, 360); ctx.lineTo(515, 490); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(500 + sg * 70, 440); ctx.scale(sg, 1); ctx.beginPath(); ctx.moveTo(-20, 50); ctx.lineTo(-30, -10); ctx.quadraticCurveTo(-10, -70, 20, -60); ctx.lineTo(30, -30); ctx.lineTo(10, 0); ctx.lineTo(14, 50); ctx.closePath(); ctx.fillStyle = '#a89868'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (o.cracks > 0) { ctx.save(); ctx.translate(250, 450); ctx.scale(1.6, 1.4); k.cracks(ctx, o.cracks, 3, 4); ctx.restore(); }
}
// A walled city at dusk or burning: walls, towers, houses; fire 0 → 1.
function city(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H, fire = clamp(o.fire || 0);
  const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, fire > 0 ? '#2a1a20' : '#e8a33a'); g.addColorStop(1, fire > 0 ? '#c4371f' : '#f7e0a0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (fire <= 0) k.sun(ctx, 820, 170, 70, t, true);
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(0, 860, W, H - 860);
  for (let i = 0; i < 7; i++) { const x = 90 + i * 140, h = 120 + (i % 3) * 50; k.house(ctx, x, 700, 110, h, { wall: i % 2 ? '#e9d9b0' : '#d6b06a', roof: o.ruin ? '#6a5a48' : RED }); }
  if (!o.ruin) { ctx.fillStyle = '#c9b98a'; ctx.fillRect(0, 700, W, 170); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-4, 700, W + 8, 170); for (let x = 0; x < W; x += 60) { ctx.fillStyle = '#c9b98a'; ctx.fillRect(x, 670, 34, 30); ctx.strokeRect(x, 670, 34, 30); } for (const x of [120, 500, 880]) { k.rect(ctx, x - 50, 580, 100, 290, '#bba878', INK, 3); } ctx.fillStyle = '#2a2018'; ctx.fillRect(460, 760, 80, 110); }
  else { for (let i = 0; i < 9; i++) { const x = 40 + i * 110; k.rect(ctx, x, 800 - (i % 3) * 40, 70, 70 + (i % 3) * 40, '#a89868', INK, 2); } ctx.fillStyle = 'rgba(40,30,25,0.35)'; ctx.fillRect(0, 0, W, H); }
  if (o.people) for (let i = 0; i < 6; i++) k.figure(ctx, 100 + i * 160 + Math.sin(t + i) * 10, 980, { robe: ['#20408f', '#6b2a5e', '#c4371f'][i % 3], inner: '#f7eed6', sash: GOLD_D, s: 0.7, walk: t * 5 + i, face: i % 2 ? -1 : 1 });
  if (fire > 0) for (let i = 0; i < 14; i++) { const x = 60 + i * 70, base = 700 + (i % 2) * 20, h = (80 + (i * 37) % 90) * fire * (0.8 + 0.2 * Math.sin(t * 9 + i)); ctx.beginPath(); ctx.moveTo(x - 30, base); ctx.quadraticCurveTo(x - 20, base - h * 0.6, x, base - h); ctx.quadraticCurveTo(x + 20, base - h * 0.6, x + 30, base); ctx.closePath(); ctx.fillStyle = i % 2 ? 'rgba(255,122,42,0.9)' : 'rgba(236,213,122,0.9)'; ctx.fill(); for (let j = 0; j < 3; j++) { const q = ((t * 0.4 + j / 3 + i * 0.13) % 1); ctx.beginPath(); ctx.arc(x + Math.sin(q * 6 + i) * 20, base - h - q * 380, 20 + q * 50, 0, TAU); ctx.fillStyle = `rgba(50,40,40,${0.45 * (1 - q)})`; ctx.fill(); } }
}
// Dry cracked earth under a hot sun with a dead tree.
function drought(ctx, S) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#f0a83a'); g.addColorStop(1, '#f7e0a0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 620);
  k.sun(ctx, W / 2, 230, 110, t, true); S.fx.rays(ctx, W / 2, 230, t, { color: 'rgba(255,200,100,0.5)', alpha: 0.4 });
  ctx.fillStyle = '#c9a26a'; ctx.fillRect(0, 600, W, H - 600);
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4;
  for (let i = 0; i < 40; i++) { const x = (i * 197) % W, y = 640 + (i * 131) % (H - 660); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + (i % 3) * 20, y + 10 - (i % 4) * 8); ctx.lineTo(x + 60, y + 40); ctx.stroke(); }
  ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(760, 900); ctx.lineTo(760, 640); ctx.moveTo(760, 720); ctx.lineTo(680, 640); ctx.moveTo(760, 690); ctx.lineTo(840, 600); ctx.stroke();
}
// A Sea Peoples ship: bird-head prow and stern, round shields, horned helmets.
function seaShip(c, S, s = 1) {
  const t = S.t;
  c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-220, -10); c.quadraticCurveTo(0, 60, 220, -10); c.lineTo(200, -30); c.lineTo(-200, -30); c.closePath(); c.fillStyle = '#6a4a2a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  for (const sg of [-1, 1]) { c.save(); c.translate(sg * 210, -20); c.scale(sg, 1); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -60, 10, -110); c.quadraticCurveTo(40, -120, 50, -100); c.lineTo(20, -95); c.quadraticCurveTo(40, -50, 20, 0); c.closePath(); c.fillStyle = '#6a4a2a'; c.fill(); c.stroke(); c.beginPath(); c.arc(28, -104, 4, 0, TAU); c.fillStyle = CREAM; c.fill(); c.restore(); }
  c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -220); c.stroke(); c.beginPath(); c.moveTo(-90, -200); c.lineTo(90, -200); c.lineTo(80, -80); c.lineTo(-80, -80); c.closePath(); c.fillStyle = '#e9d9b0'; c.fill(); c.stroke();
  for (let i = 0; i < 6; i++) { const x = -150 + i * 60; c.beginPath(); c.arc(x, -48, 12, Math.PI, TAU); c.fillStyle = '#c9b98a'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 12, -56); c.quadraticCurveTo(x - 20, -74, x - 10, -80); c.moveTo(x + 12, -56); c.quadraticCurveTo(x + 20, -74, x + 10, -80); c.strokeStyle = CREAM; c.lineWidth = 3; c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, -30, 16, 0, TAU); c.fillStyle = i % 2 ? GOLD_D : RED; c.fill(); c.stroke(); }
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-130 + i * 60, 0); c.lineTo(-150 + i * 60 + Math.sin(t * 4 + i) * 20, 60); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); }
  c.restore();
}
// A row of dominoes falling one after another (k 0 → 1).
function dominoes(ctx, S, labels, k) {
  const n = labels.length, W = S.W;
  for (let i = 0; i < n; i++) {
    const f = ease.inOut(clamp(k * (n + 1) - i)), x = 100 + i * ((W - 420) / (n - 1)), y = 860;
    ctx.save(); ctx.translate(x, y); ctx.rotate(f * 1.15);
    ctx.fillStyle = i === n - 1 ? RED : INK; ctx.fillRect(-40, -300, 80, 300); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 4; ctx.strokeRect(-40, -300, 80, 300);
    ctx.save(); ctx.translate(0, -150); ctx.rotate(-Math.PI / 2); ctx.font = S.v.FONT.head(30); ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(labels[i], 0, 2); ctx.restore();
    ctx.restore();
  }
}
// An archaeology trench with a digger at work.
function trench(ctx, S) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  const sky = ctx.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(1, '#f3e6c4'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 380);
  [[360, '#8a6a3a'], [470, '#a87a4a'], [600, '#7a5a3a'], [760, '#6a5a48'], [920, '#5a4a3a']].forEach(([y, c], i) => { ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 25) ctx.lineTo(x, y + Math.sin(x / 70 + i) * 8); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(29,26,23,0.4)'; ctx.lineWidth = 2; ctx.stroke(); });
  ctx.fillStyle = 'rgba(29,26,23,0.25)'; ctx.fillRect(220, 360, 560, 640); ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.strokeRect(220, 360, 560, 640); ctx.setLineDash([]);
  k.rect(ctx, 300, 820, 90, 60, '#c9b98a', INK, 2); k.rect(ctx, 600, 700, 140, 30, '#a89868', INK, 2);
  k.figure(ctx, 480, 1000, { ...DIGGER, s: 1.6, armF: [-0.4 + Math.sin(t * 8) * 0.3, 0.6], look: 0.6 });
}
// A clay tablet with wedge (cuneiform-style) marks; k writes the lines.
function tablet(c, w, h, k = 1) {
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 26); c.fillStyle = '#c9a26a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  for (let r = 0; r < 8; r++) { const n = Math.floor(9 * clamp(k * 8 - r)); for (let i = 0; i < n; i++) { const x = -w / 2 + 40 + i * (w - 80) / 9, y = -h / 2 + 50 + r * (h - 90) / 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y - 6); c.lineTo(x + 14, y + 6); c.closePath(); c.fillStyle = '#6a4a2a'; c.fill(); c.fillRect(x + 12, y - 2, 12, 4); } }
}

export const scenes = [
  { // 0.28 "Imagine waking up one day and discovering"
    start: 0, title: 'Imagine Waking Up',
    draw(ctx, u, S) {
      const { k, v } = S, di = S.at('discovering');
      ctx.save(); S.cam(lerp(1.35, 1.1, ease.inOut(tween(u, 0, 2.4))), 500, 560);
      city(ctx, S, { fire: tween(u, di - 0.4, di + 0.6) * 0.6 });
      k.figure(ctx, 500, 1050, { ...WAKER, s: 1.9, look: 0.3, armF: [-1.6, 0.3] });
      ctx.restore();
      v.label(ctx, 'SMOKE ON THE HORIZON', 500, 120, 500, 520, tween(u, di, di + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 3.08 "the world's most powerful civilizations"
    start: 2.4, title: 'The Great Powers', trans: 'zoom', source: 'Natural Earth; Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, po = S.at('powerful');
      const pr = emap(S, ctx, v.fly([{ at: 0, center: [30, 34], span: 40 }, { at: 1.4, ...MAP }]));
      POWERS.forEach(([p, n], i) => realm(ctx, S, pr(p), n, tween(u, po - 0.4 + i * 0.25, po + i * 0.25)));
    },
  },
  { // 4.96 "are disappearing one after another."
    start: 5.6, title: 'Disappearing', trans: 'cut', source: 'Natural Earth; Cline (2014)',
    draw(ctx, u, S) {
      const pr = emap(S, ctx, { style: 'piri' });
      POWERS.forEach(([p, n], i) => realm(ctx, S, pr(p), n, 1, tween(u, 0.1 + i * 0.4, 0.5 + i * 0.4)));
    },
  },
  { // 8.18 "This actually happened around 1200 BC."
    start: 8.1, title: 'Around 1200 BC', trans: 'whip', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1200');
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 420, 0, 1200, tween(u, 0.3, yr + 0.6), { size: 180, comma: false, suffix: ' BC', label: 'AROUND' });
      v.timeline(ctx, 80, 860, 840, -1600, -1000, tween(u, 0, 0.6), [{ y: -1200, text: 'collapse', k: tween(u, yr + 0.2, yr + 0.6) }], { step: 100, fmt: y => -y + ' BC' });
    },
  },
  { // 11.48 "It became known as the Bronze Age Collapse."
    start: 11.4, title: 'The Bronze Age Collapse', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, br = S.at('Bronze'), co = S.at('Collapse.');
      v.board(ctx, 'kraft');
      ingot(ctx, 230, 330, 1.2); ctx.font = '900 70px Franklin'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('+', 420, 350); ingot(ctx, 560, 330, 1.3, null, true); ctx.fillText('=', 700, 350);
      sword(ctx, 840, 470, 0.9, 0.2);
      v.label(ctx, 'COPPER ~90% + TIN ~10% = BRONZE', W / 2, 620, W / 2, 400, tween(u, br - 0.6, br - 0.2), { color: INK, mono: true, size: 24 });
      v.headline(ctx, 'the Bronze Age *Collapse*', W / 2, 900, 74, { at: br - 0.2 });
      if (u > co) { ctx.save(); ctx.translate(W / 2 - 300, 860); k.cracks(ctx, tween(u, co, co + 0.6), 5, 5); ctx.restore(); }
    },
  },
  { // 14.46 "For centuries,"
    start: 14.4, title: 'For Centuries', trans: 'push', source: 'Encyclopaedia Britannica (dates approximate)',
    draw(ctx, u, S) {
      const { W, v } = S;
      v.board(ctx, 'grid');
      const X = y => 120 + (y + 1700) / 700 * 780;
      ctx.font = v.FONT.mono(22); ctx.fillStyle = INK; ctx.textAlign = 'center';
      for (let y = -1700; y <= -1000; y += 100) { ctx.fillText(-y + ' BC', X(y), 860); ctx.fillRect(X(y) - 1, 820, 2, 14); }
      [['HITTITE EMPIRE', -1650, -1180, RED], ['MYCENAEAN GREECE', -1600, -1100, LAPIS], ['NEW KINGDOM EGYPT', -1550, -1070, GOLD_D]].forEach(([n, a, b, c], i) => { const kk = ease.outCubic(tween(u, 0.2 + i * 0.3, 1.4 + i * 0.3)); if (kk <= 0) return; const y = 320 + i * 150; ctx.fillStyle = c; ctx.fillRect(X(a), y, (X(b) - X(a)) * kk, 80); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(X(a), y, (X(b) - X(a)) * kk, 80); ctx.fillStyle = CREAM; ctx.font = v.FONT.head(30); ctx.textAlign = 'left'; ctx.fillText(n, X(a) + 16, y + 52); });
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(-1200), 260); ctx.lineTo(X(-1200), 800); ctx.stroke(); ctx.restore();
      v.headline(ctx, 'for *centuries*', W / 2, 140, 76, { at: 0.1 });
    },
  },
  { // 17.16 "like the Hittites, Mycenaeans, and ancient Egyptians"
    start: 17.2, title: 'Hittites, Mycenaeans, Egyptians', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, hi = S.at('Hittites,'), my = S.at('Mycenaeans,'), eg = S.at('Egyptians');
      k.goldSky(ctx, 0, 0, W, S.H, S.t); ctx.fillStyle = '#c9a26a'; ctx.fillRect(0, 820, W, S.H - 820);
      [[HITTITE, 'HITTITES', hi], [MYCENAEAN, 'MYCENAEANS', my], [EGYPTIAN, 'EGYPTIANS', eg]].forEach(([fig, n, t0], i) => { const kk = tween(u, t0 - 0.3, t0 + 0.1); if (kk <= 0) return; const x = 180 + i * 320; ctx.save(); ctx.globalAlpha = clamp(kk * 2); k.figure(ctx, x, 820 + (1 - ease.outBack(kk)) * 60, { ...fig, s: 1.5, face: i === 2 ? -1 : 1 }); ctx.restore(); v.label(ctx, n, x, 960, x, 820, tween(u, t0, t0 + 0.3), { color: INK, mono: true, size: 26 }); });
    },
  },
  { // 20.12 "dominated the ancient world."
    start: 20.0, title: 'They Dominated', trans: 'zoom', source: 'Natural Earth (empires roughly)',
    draw(ctx, u, S) {
      const { v } = S, wo = S.at('world.');
      const pr = emap(S, ctx, { style: 'atlas', spread: [{ names: ['Turkey'], color: 'rgba(196,55,31,0.55)', k: tween(u, 0, 1.4), from: HATTUSA }, { names: ['Greece'], color: 'rgba(32,64,143,0.55)', k: tween(u, 0.3, 1.6), from: MYCENAE }, { names: ['Egypt'], color: 'rgba(201,162,39,0.6)', k: tween(u, 0.6, 1.9), from: THEBES }] });
      POWERS.slice(0, 3).forEach(([p, n]) => realm(ctx, S, pr(p), n, 1));
      v.label(ctx, 'ROUGHLY — TODAY’S BORDERS', S.W / 2, 1110, S.W / 2, 1110, tween(u, wo - 0.4, wo), { color: INK, mono: true, size: 22 });
    },
  },
  { // 22.62 "They built impressive cities,"
    start: 22.5, title: 'Impressive Cities', trans: 'push', source: 'Lion Gate of Mycenae, c. 1250 BC',
    draw(ctx, u, S) {
      const { v } = S, ci = S.at('cities,');
      ctx.save(); S.cam(lerp(1.15, 1.0, ease.inOut(tween(u, 0, 1.8))), 500, 520); lionGate(ctx, S); ctx.restore();
      v.label(ctx, 'LION GATE · MYCENAE', 500, 120, 500, 300, tween(u, ci - 0.3, ci + 0.1), { color: INK, mono: true, size: 26 });
    },
  },
  { // 24.38 "developed weapons,"
    start: 24.3, title: 'Bronze Weapons', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, we = S.at('weapons,');
      v.board(ctx, 'slate');
      sword(ctx, W / 2 - 80, 700, 1.6, -0.5 * ease.outBack(tween(u, 0, 0.6)));
      sword(ctx, W / 2 + 80, 700, 1.6, 0.5 * ease.outBack(tween(u, 0, 0.6)));
      S.fx.impact(ctx, u, 0.45, W / 2, 380, { r: 140, color: GOLD });
      v.headline(ctx, 'bronze *weapons*', W / 2, 1000, 74, { at: we - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 25.36 "and controlled important trade routes."
    start: 26.3, title: 'Trade Routes', trans: 'zoom', source: 'Uluburun shipwreck (c. 1300 BC)',
    draw(ctx, u, S) {
      const { v } = S, ro = S.at('routes.');
      const pr = emap(S, ctx, { routes: [{ from: CYPRUS, to: MYCENAE, via: [[28, 36]], k: tween(u, 0, 1.2), icon: 'ship', color: COPPER }, { from: UGARIT, to: THEBES, via: [[33, 31.8]], k: tween(u, 0.2, 1.4), icon: 'ship', color: COPPER }, { from: CYPRUS, to: TROY, via: [[29, 38]], k: tween(u, 0.4, 1.6), icon: 'ship', color: COPPER }] });
      v.label(ctx, 'COPPER FROM CYPRUS · TIN FROM AFAR', S.W / 2, 1100, ...pr(CYPRUS), tween(u, ro - 0.5, ro), { color: INK, mono: true, size: 22 });
    },
  },
  { // 27.90 "But suddenly, everything began to change."
    start: 27.9, title: 'Everything Changed', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ch = S.at('change.');
      const pr = emap(S, ctx, {});
      ctx.save(); ctx.globalAlpha = 0.55 * tween(u, 0.3, ch + 0.2); ctx.fillStyle = '#2a1a20'; ctx.fillRect(0, 0, W, S.H); ctx.restore();
      POWERS.forEach(([p, n]) => realm(ctx, S, pr(p), n, 1));
      ctx.save(); ctx.translate(120, 300); ctx.scale(2.2, 2.2); k.cracks(ctx, tween(u, ch - 0.6, ch + 0.2), 11, 3); ctx.restore();
      v.headline(ctx, 'everything *changed*', W / 2, 1060, 70, { at: ch - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 30.98 "Cities were destroyed,"
    start: 30.8, title: 'Cities Destroyed', trans: 'cut', source: 'Cline (2014): Ugarit c. 1185 BC',
    draw(ctx, u, S) {
      const { v } = S, de = S.at('destroyed,');
      ctx.save(); S.fx.shake(ctx, u, de, 8, 0.5); city(ctx, S, { fire: tween(u, 0, de + 0.7) }); ctx.restore();
      v.label(ctx, 'UGARIT · c. 1185 BC', 500, 120, 500, 560, tween(u, de - 0.2, de + 0.2), { color: RED, mono: true, size: 26 });
    },
  },
  { // 32.42 "kingdoms weakened,"
    start: 32.3, title: 'Kingdoms Weakened', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, we = S.at('weakened,');
      v.board(ctx, 'slate');
      const f = ease.inOut(tween(u, we - 0.3, we + 0.6));
      ctx.save(); ctx.translate(W / 2, lerp(420, 760, f)); ctx.rotate(f * 0.9);
      ctx.beginPath(); ctx.moveTo(-160, 80); ctx.lineTo(-170, -60); ctx.lineTo(-90, 10); ctx.lineTo(0, -100); ctx.lineTo(90, 10); ctx.lineTo(170, -60); ctx.lineTo(160, 80); ctx.closePath(); ctx.fillStyle = GOLD_D; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      for (const x of [-100, 0, 100]) k.circle(ctx, x, 40, 16, RED, INK, 2);
      ctx.restore();
      v.headline(ctx, 'kingdoms *weakened*', W / 2, 1040, 74, { at: we - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 33.72 "trade networks collapsed."
    start: 33.6, title: 'Trade Collapsed', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, co = S.at('collapsed.');
      const pr = emap(S, ctx, { routes: [{ from: CYPRUS, to: MYCENAE, via: [[28, 36]], k: 1, icon: 'none', color: COPPER }, { from: UGARIT, to: THEBES, via: [[33, 31.8]], k: 1, icon: 'none', color: COPPER }, { from: CYPRUS, to: TROY, via: [[29, 38]], k: 1, icon: 'none', color: COPPER }] });
      [[28, 36], [33, 31.8], [29, 38]].forEach((p, i) => v.cross(ctx, ...pr(p), 50, tween(u, co - 0.6 + i * 0.15, co - 0.3 + i * 0.15), RED, 10));
      v.headline(ctx, 'trade *collapsed*', W / 2, 1080, 74, { at: co - 0.4 });
    },
  },
  { // 35.72 "So what caused this disaster?"
    start: 35.6, title: 'What Caused It?', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, di = S.at('disaster?');
      v.board(ctx, 'kraft');
      ctx.save(); ctx.font = '700 340px Garamond'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = tween(u, 0, 0.4); ctx.fillText('?', W / 2, 480 + Math.sin(S.t * 3) * 10); ctx.restore();
      v.headline(ctx, 'what caused this *disaster*?', W / 2, 960, 66, { at: di - 0.6 });
    },
  },
  { // 37.82 "Historians believe several factors may have contributed:"
    start: 37.7, title: 'Several Factors', trans: 'push', source: 'Cline (2014)',
    draw(ctx, u, S) {
      const { W, v } = S, fa = S.at('factors');
      v.board(ctx, 'cork');
      const cards = [[200, 300], [500, 240], [800, 320], [320, 640], [700, 660]];
      ctx.strokeStyle = RED; ctx.lineWidth = 3; const lk = tween(u, fa + 0.2, fa + 1.2);
      for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) { if ((i + j) % 2) continue; const [a, b] = [cards[i], cards[j]]; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(lerp(a[0], b[0], lk), lerp(a[1], b[1], lk)); ctx.stroke(); }
      cards.forEach(([x, y], i) => v.cutout(ctx, x, y, { w: 200, h: 150, at: fa - 0.4 + i * 0.12, enter: 'pop', border: 8, rot: (i % 2 ? 0.05 : -0.05) }, c => { c.fillStyle = '#f7f2e6'; c.fillRect(-100, -75, 200, 150); c.font = '700 90px Garamond'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 6); }));
      cards.forEach(([x, y]) => { if (u > fa - 0.2) v.pin(ctx, x, y - 60, RED, 12); });
      v.headline(ctx, 'several *factors*', W / 2, 1000, 76, { at: fa - 0.3 });
    },
  },
  { // 41.20 "devastating droughts,"
    start: 41.1, title: 'Drought', trans: 'cut', source: 'Langgut et al. (2013): pollen cores',
    draw(ctx, u, S) {
      const { v } = S;
      drought(ctx, S);
      v.label(ctx, 'DROUGHT', 500, 1060, 500, 900, tween(u, 0.3, 0.6), { color: RED, mono: true, size: 32 });
    },
  },
  { // 42.56 "earthquakes,"
    start: 42.4, title: 'Earthquakes', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S;
      ctx.save(); S.fx.shake(ctx, u, 0.1, 14, 0.9); lionGate(ctx, S, { cracks: tween(u, 0.1, 0.8) }); ctx.restore();
      v.label(ctx, 'EARTHQUAKES', 500, 120, 500, 400, tween(u, 0.1, 0.4), { color: RED, mono: true, size: 32 });
    },
  },
  { // 43.52 "economic instability,"
    start: 43.4, title: 'Economic Trouble', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S;
      v.board(ctx, 'kraft');
      for (let i = 0; i < 6; i++) { const f = ease.inCubic(tween(u, 0.2 + i * 0.08, 1.0 + i * 0.08)); ingot(ctx, 300 + (i % 3) * 200 + f * (i % 2 ? 120 : -120), lerp(780 - Math.floor(i / 3) * 90, 1100, f), 1.0, COPPER); }
      v.headline(ctx, 'economic *instability*', W / 2, 220, 66, { at: 0.1 });
    },
  },
  { // 45.04 "internal rebellions,"
    start: 44.9, title: 'Rebellions', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t;
      city(ctx, S, { fire: 0.3 });
      for (let i = 0; i < 7; i++) { const x = 80 + i * 140; k.figure(ctx, x, 1060, { ...REBEL, s: 1.1, armF: [-2.6 + Math.sin(t * 6 + i) * 0.2, 0.4], face: i % 2 ? -1 : 1, hold: cc => { cc.beginPath(); cc.arc(0, -20, 12 + Math.sin(t * 10 + i) * 3, 0, TAU); cc.fillStyle = '#ff7a2a'; cc.fill(); } }); }
      v.label(ctx, 'REVOLTS', W / 2, 120, W / 2, 600, tween(u, 0.2, 0.5), { color: RED, mono: true, size: 32 });
    },
  },
  { // 46.60 "and invasions by mysterious groups known as the Sea Peoples."
    start: 46.5, title: 'The Sea Peoples', trans: 'push', source: 'Medinet Habu reliefs (Ramesses III, c. 1175 BC)',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, se = S.at('Sea');
      const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#5a4a58'); g.addColorStop(1, '#e8a33a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, S.H);
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(lerp(-300, 220 + i * 280, ease.outCubic(tween(u, i * 0.3, 2.4 + i * 0.3))), 640 + i * 150 + Math.sin(t * 2 + i) * 6); ctx.scale(0.8 + i * 0.15, 0.8 + i * 0.15); seaShip(ctx, S); ctx.restore(); if (i === 0) k.waves(ctx, 0, 650, W, S.H - 650, t, '#20408f', '#3f68bd', 12, 26); }
      v.label(ctx, '“THE SEA PEOPLES”', W / 2, 120, 420, 520, tween(u, se - 0.4, se), { color: RED, mono: true, size: 30 });
      v.label(ctx, 'BIRD-HEAD PROWS · HORNED HELMETS', W / 2, 260, 620, 600, tween(u, se + 0.3, se + 0.7), { color: INK, mono: true, size: 22 });
    },
  },
  { // 50.04 "One crisis triggered another, bringing powerful civilizations to their knees."
    start: 50.0, title: 'One Crisis After Another', trans: 'cut', source: 'Cline (2014): a "systems collapse"',
    draw(ctx, u, S) {
      const { W, v } = S, tr = S.at('triggered'), kn = S.at('knees.');
      v.board(ctx, 'grid');
      dominoes(ctx, S, ['DROUGHT', 'FAMINE', 'REVOLT', 'INVASION', 'COLLAPSE'], tween(u, tr - 0.3, kn - 0.2, ease.linear));
      v.headline(ctx, 'one crisis, then *another*', W / 2, 200, 66, { at: tr - 0.4 });
    },
  },
  { // 54.96 "But here's the most fascinating part..."
    start: 54.5, title: 'The Fascinating Part', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, fa = S.at('fascinating');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 440, { w: 560, h: 420, at: 0.1, enter: 'pop', border: 10, rot: -0.03 }, c => { c.save(); c.translate(-280, -210); c.scale(0.56, 0.356); lionGate(c, S); c.restore(); });
      v.headline(ctx, 'the most *fascinating* part', W / 2, 920, 70, { at: fa - 0.4 });
    },
  },
  { // 57.30 "A world that had thrived for centuries"
    start: 57.2, title: 'Thriving for Centuries', trans: 'push',
    draw(ctx, u, S) {
      const { v } = S, th = S.at('thrived');
      city(ctx, S, { people: true });
      v.label(ctx, 'THRIVING · c. 1300 BC', 500, 120, 500, 560, tween(u, th - 0.2, th + 0.2), { color: INK, mono: true, size: 26 });
    },
  },
  { // 59.74 "was transformed within just a few generations."
    start: 59.7, title: 'A Few Generations', trans: 'marble', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, ge = S.at('generations.');
      city(ctx, S, { ruin: true });
      v.label(ctx, 'RUINS · c. 1150 BC', 500, 120, 500, 760, tween(u, 0.2, 0.6), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'GREECE LOSES WRITING FOR CENTURIES', W / 2, 1080, W / 2, 960, tween(u, ge - 0.2, ge + 0.2), { color: INK, mono: true, size: 22 });
    },
  },
  { // 62.76 "And even today, historians are still investigating"
    start: 62.6, title: 'Still Investigating', trans: 'push',
    draw(ctx, u, S) {
      const { v } = S, hi = S.at('historians');
      trench(ctx, S);
      v.label(ctx, 'STILL DIGGING', 500, 120, 640, 700, tween(u, hi - 0.4, hi), { color: RED, mono: true, size: 28 });
    },
  },
  { // 64.96 "exactly why it happened."
    start: 65.0, title: 'Why?', trans: 'cut', source: 'Ugarit letter RS 18.147 (paraphrased); Cline (2014)',
    draw(ctx, u, S) {
      const { W, v } = S, wh = S.at('why');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 420, { w: 600, h: 420, at: 0, enter: 'drop', border: 10, rot: -0.02 }, c => { c.fillStyle = '#e9d9b0'; c.fillRect(-300, -210, 600, 420); tablet(c, 520, 340, tween(u, 0, 1.5)); });
      v.label(ctx, 'UGARIT: “ENEMY SHIPS CAME… MY CITIES WERE BURNED” (PARAPHRASED)', W / 2, 720, W / 2, 600, tween(u, 0.4, 0.8), { color: INK, mono: true, size: 18 });
      v.headline(ctx, 'exactly *why*?', W / 2, 960, 86, { at: wh - 0.3 });
    },
  },
  { // 68.04 "Every legend has a beginning."
    start: 67.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.178); lionGate(c, S); c.restore(); },
        c => { c.fillStyle = '#c9a26a'; c.fillRect(-100, -105, 200, 210); ingot(c, 0, -30, 0.8); sword(c, 0, 90, 0.5, 0.3); },
        c => { c.fillStyle = '#e8a33a'; c.fillRect(-100, -105, 200, 210); c.save(); c.translate(0, 40); seaShip(c, S, 0.4); c.restore(); S.k.waves(c, -100, 50, 200, 60, S.t, '#20408f', '#3f68bd', 8, 14); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 230 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'wind', gain: 0.35 }, { t: 0.4, type: 'crowd', gain: 0.2 }, { t: 2.3, type: 'fire', gain: 0.35 },
  { t: 2.45, type: 'zoom', gain: 0.3 }, { t: 3.9, type: 'pin', gain: 0.3 }, { t: 4.15, type: 'pin', gain: 0.3, pitch: 1.1 }, { t: 4.4, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 4.65, type: 'pin', gain: 0.3, pitch: 1.3 }, { t: 4.9, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 5.75, type: 'marker', gain: 0.4 }, { t: 6.15, type: 'marker', gain: 0.4 }, { t: 6.55, type: 'marker', gain: 0.4 }, { t: 6.95, type: 'marker', gain: 0.4 }, { t: 7.35, type: 'marker', gain: 0.4 },
  { t: 8.15, type: 'swish', gain: 0.35 }, { t: 8.5, type: 'counter', gain: 0.45 }, { t: 10.0, type: 'pin', gain: 0.3 },
  { t: 11.45, type: 'clank', gain: 0.4 }, { t: 12.0, type: 'clank', gain: 0.35, pitch: 1.2 }, { t: 13.3, type: 'crack', gain: 0.5 },
  { t: 14.45, type: 'swish', gain: 0.3 }, { t: 14.7, type: 'slide', gain: 0.3 },
  { t: 17.25, type: 'gong', gain: 0.3 }, { t: 17.3, type: 'pop', gain: 0.3 }, { t: 18.25, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 19.55, type: 'pop', gain: 0.3, pitch: 1.4 },
  { t: 20.05, type: 'zoom', gain: 0.3 }, { t: 20.4, type: 'pen', gain: 0.3 },
  { t: 22.55, type: 'swish', gain: 0.3 }, { t: 23.3, type: 'thud', gain: 0.4 },
  { t: 24.35, type: 'sword', gain: 0.5 }, { t: 24.75, type: 'clank', gain: 0.4 },
  { t: 26.35, type: 'waves', gain: 0.35 }, { t: 26.8, type: 'coins', gain: 0.35 },
  { t: 27.95, type: 'swish', gain: 0.35 }, { t: 29.3, type: 'crack', gain: 0.5 }, { t: 29.5, type: 'rumble', gain: 0.4 },
  { t: 30.85, type: 'fire', gain: 0.5 }, { t: 31.3, type: 'boom', gain: 0.5 },
  { t: 32.35, type: 'swish', gain: 0.3 }, { t: 32.9, type: 'clank', gain: 0.45 },
  { t: 33.65, type: 'paper', gain: 0.3 }, { t: 33.95, type: 'snap', gain: 0.4 }, { t: 34.15, type: 'snap', gain: 0.4, pitch: 1.2 }, { t: 34.35, type: 'snap', gain: 0.4, pitch: 1.4 },
  { t: 35.65, type: 'swish', gain: 0.35 }, { t: 36.3, type: 'reverse', gain: 0.3 },
  { t: 37.75, type: 'paper', gain: 0.35 }, { t: 38.8, type: 'pin', gain: 0.3 }, { t: 39.0, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 39.2, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 41.15, type: 'sizzle', gain: 0.35 }, { t: 42.45, type: 'rumble', gain: 0.6 }, { t: 42.6, type: 'crack', gain: 0.5 },
  { t: 43.45, type: 'coins', gain: 0.45 }, { t: 44.0, type: 'clank', gain: 0.4 },
  { t: 44.95, type: 'crowd', gain: 0.45 }, { t: 45.4, type: 'fire', gain: 0.35 },
  { t: 46.55, type: 'waves', gain: 0.4 }, { t: 47.3, type: 'boom', gain: 0.4 }, { t: 48.8, type: 'gong', gain: 0.4 },
  { t: 50.05, type: 'swish', gain: 0.3 }, { t: 50.6, type: 'knock', gain: 0.45 }, { t: 51.3, type: 'knock', gain: 0.45, pitch: 1.1 }, { t: 52.0, type: 'knock', gain: 0.45, pitch: 1.2 }, { t: 52.7, type: 'knock', gain: 0.45, pitch: 1.3 }, { t: 53.4, type: 'thud', gain: 0.55 },
  { t: 54.55, type: 'swish', gain: 0.35 }, { t: 55.6, type: 'chime', gain: 0.3 },
  { t: 57.25, type: 'crowd', gain: 0.25 }, { t: 59.75, type: 'wind', gain: 0.4 }, { t: 61.4, type: 'marker', gain: 0.35 },
  { t: 62.65, type: 'swish', gain: 0.3 }, { t: 63.5, type: 'scan', gain: 0.25 },
  { t: 65.05, type: 'paper', gain: 0.35 }, { t: 66.3, type: 'stamp', gain: 0.45 },
  { t: 68.1, type: 'strum', gain: 0.45 }, { t: 68.9, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 84, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 8.1, mood: 'tense' }, { from: 8.1, to: 27.9, mood: 'groove' }, { from: 27.9, to: 50.0, mood: 'drive' },
    { from: 50.0, to: 57.2, mood: 'tense' }, { from: 57.2, to: 62.6, mood: 'sad' }, { from: 62.6, to: 67.9, mood: 'triumph' },
    { from: 67.9, to: 72.2, mood: 'end' },
  ],
};
