// "The Fall of Constantinople — How Did It Start?" — OTTOMAN VOX: 1453, the
// last Byzantine capital at the crossroads of Europe and Asia; Sultan Mehmed
// II's siege, the great cannons against the Theodosian Walls, a small garrison
// against a huge army; the breach on 29 May; the end of a thousand-year
// empire; Istanbul as the Ottoman capital; why it is called a turning point.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
// The painting is S.W × S.H (1000 × 1180): backgrounds fill all of it.
//
// Facts used on screen (checked):
// - Constantinople, dedicated by Constantine the Great in AD 330, capital of
//   the (Eastern Roman) Byzantine Empire; by 1453 the empire was little more
//   than the city and a few lands. It sits where Europe meets Asia, on the
//   Bosporus between the Black Sea and the Mediterranean.
// - Sultan Mehmed II (b. 1432), aged 21. Siege from 6 April to 29 May 1453
//   (about 53 days). Ottoman army est. 50,000–80,000; defenders about 7,000.
//   Last emperor: Constantine XI Palaiologos, killed in the final assault.
// - Orban's great bombard fired stone balls of roughly 500 kg; the Theodosian
//   land walls (5th century) ran about 6 km: a moat, an outer and an inner
//   wall.
// - 29 May 1453 was a Tuesday. The Hagia Sophia became a mosque; the city
//   became the Ottoman capital; "Istanbul" became its only official name in
//   1930.
// - Often taken as the end of the Middle Ages; Greek scholars carried texts to
//   Italy; Ottoman control of eastern trade is one reason (debated) Europeans
//   sought sea routes to Asia (Columbus 1492, da Gama 1498).
// Sources: Encyclopaedia Britannica ("Fall of Constantinople", "Mehmed II",
// "Walls of Constantinople"); Steven Runciman, The Fall of Constantinople
// 1453 (1965).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Fall of Constantinople: How Did It Start?',
  slug: 'constantinople-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 66.8,
  voice: 'voice.mp3',
  seed: 1453,
  captionChars: 18,
  hook: { text: 'One city *CHANGED* history?', label: 'THE FALL OF CONSTANTINOPLE', until: 3.2, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 64.4 },
  freezes: [{ t: 38.6, dur: 0.6, label: 'THE WALLS FALL.', y: 0.24 }],
};

// ---------- the cast ----------
const MEHMED = { robe: '#c4371f', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7f2e6', beard: 'short', beardColor: '#3a2a20' };
const EMPEROR = { robe: '#6b2a5e', inner: '#f7eed6', sash: '#c9a227', hat: 'crown', hatColor: '#c9a227', beard: 'long', beardColor: '#3a2a20' };
const JANISSARY = { robe: '#20408f', inner: '#f7eed6', sash: '#c4371f', hat: 'cap', hatColor: '#f7f2e6', beard: 'short', beardColor: '#3a2a20' };
const DEFENDER = { robe: '#6b2a5e', inner: '#e9d9b0', sash: '#c9a227', hat: 'cap', hatColor: '#8a8a8a', beard: 'short', beardColor: '#3a2a20' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17', PURPLE = '#6b2a5e', STONE = '#c9b98a', BRONZE = '#b5793a';
const CITY = [28.98, 41.01];

// ---------- props drawn for this story ----------
// A calendar page: weekday, day number, month and year. k pops it in.
function calPage(ctx, S, x, y, day, wk, k, o = {}) {
  if (k <= 0) return; const s = ease.outBack(clamp(k / 0.5));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -0.04);
  ctx.shadowColor = 'rgba(38,26,12,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#f7f2e6'; ctx.fillRect(-170, -210, 340, 420); ctx.shadowColor = 'transparent';
  ctx.fillStyle = RED; ctx.fillRect(-170, -210, 340, 80);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = S.v.FONT.head(42); ctx.fillStyle = CREAM; ctx.fillText(o.month || 'APRIL 1912', 0, -168);
  ctx.font = S.v.FONT.head(190); ctx.fillStyle = INK; ctx.fillText(String(day), 0, 20);
  ctx.font = S.v.FONT.mono(30); ctx.fillStyle = '#6a5a48'; ctx.fillText(wk, 0, 160);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-170, -210, 340, 420);
  ctx.restore();
}

// The Hagia Sophia: big dome on a square base, half-domes, buttresses;
// minarets 0 → 1 rise around it (after 1453). Base at y, width w.
function hagiaSophia(c, x, y, w, minarets = 0) {
  c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 3;
  const B = '#d8a878';
  c.fillStyle = B; c.fillRect(-w / 2, -w * 0.35, w, w * 0.35); c.strokeRect(-w / 2, -w * 0.35, w, w * 0.35);
  for (const sg of [-1, 1]) { c.beginPath(); c.arc(sg * w * 0.28, -w * 0.35, w * 0.17, Math.PI, TAU); c.fillStyle = '#8a9aa8'; c.fill(); c.stroke(); }
  c.fillStyle = B; c.fillRect(-w * 0.22, -w * 0.5, w * 0.44, w * 0.15); c.strokeRect(-w * 0.22, -w * 0.5, w * 0.44, w * 0.15);
  c.beginPath(); c.arc(0, -w * 0.5, w * 0.24, Math.PI, TAU); c.fillStyle = '#8a9aa8'; c.fill(); c.stroke();
  for (let i = 0; i < 10; i++) { c.fillStyle = '#fff3c4'; c.fillRect(-w * 0.2 + i * w * 0.042, -w * 0.48, w * 0.02, w * 0.05); }
  c.beginPath(); c.moveTo(0, -w * 0.74); c.lineTo(0, -w * 0.8); c.stroke();
  const m = clamp(minarets);
  if (m > 0) for (const sg of [-1, 1]) for (const d of [0.56, 0.68]) { const h = w * 0.9 * ease.outCubic(m); c.fillStyle = '#e9d9b0'; c.fillRect(sg * w * d - w * 0.025, -h, w * 0.05, h); c.strokeRect(sg * w * d - w * 0.025, -h, w * 0.05, h); c.beginPath(); c.moveTo(sg * w * d - w * 0.03, -h); c.lineTo(sg * w * d, -h - w * 0.1); c.lineTo(sg * w * d + w * 0.03, -h); c.closePath(); c.fillStyle = '#8a9aa8'; c.fill(); c.stroke(); }
  c.restore();
}
// The city from the sea: shore walls with towers, the Hagia Sophia, houses,
// cypresses. o: dusk, flag ('byz' | 'ott'), minarets, smoke.
function skyline(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H, sea = o.sea ?? 760;
  if (o.dusk) { const g = ctx.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#e8a33a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sea + 20); } else k.goldSky(ctx, 0, 0, W, sea + 20, t);
  ctx.beginPath(); ctx.moveTo(0, sea - 120); ctx.quadraticCurveTo(W / 2, sea - 300, W, sea - 140); ctx.lineTo(W, sea); ctx.lineTo(0, sea); ctx.closePath(); ctx.fillStyle = '#c9b48a'; ctx.fill();
  for (let i = 0; i < 9; i++) { const x = 40 + i * 115, hy = sea - 150 - Math.sin(i / 8 * Math.PI) * 120; if (Math.abs(x - 520) < 150) continue; k.house(ctx, x, hy + 60, 80, 60 + (i % 3) * 20, { wall: i % 2 ? '#f3e6c4' : '#e9d9b0', roof: '#b8492a' }); }
  hagiaSophia(ctx, 520, sea - 170, 360, o.minarets || 0);
  for (const x of [120, 860]) k.cypress(ctx, x, sea - 110, 120, t, x);
  ctx.fillStyle = STONE; ctx.fillRect(0, sea - 90, W, 90); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-4, sea - 90, W + 8, 90);
  for (let x = 0; x < W; x += 50) { ctx.fillStyle = STONE; ctx.fillRect(x, sea - 112, 28, 22); ctx.strokeRect(x, sea - 112, 28, 22); }
  for (const x of [60, 300, 700, 940]) { k.rect(ctx, x - 40, sea - 170, 80, 170, '#bba878', INK, 3); if (o.flag) { ctx.fillStyle = '#6a5a48'; ctx.fillRect(x - 3, sea - 260, 6, 90); ctx.beginPath(); for (let i = 0; i <= 10; i++) ctx.lineTo(x + 3 + i * 7, sea - 258 + Math.sin(i * 0.8 - t * 6) * 4); for (let i = 10; i >= 0; i--) ctx.lineTo(x + 3 + i * 7, sea - 222 + Math.sin(i * 0.8 - t * 6) * 4); ctx.closePath(); ctx.fillStyle = o.flag === 'ott' ? RED : PURPLE; ctx.fill(); ctx.stroke(); if (o.flag === 'byz') { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + 38, sea - 240, 9, 0, TAU); ctx.fill(); } } }
  if (o.smoke) for (let i = 0; i < 8; i++) { const q = ((t * 0.3 + i / 8) % 1); ctx.beginPath(); ctx.arc(150 + i * 100 + Math.sin(q * 5 + i) * 30, sea - 200 - q * 500, 30 + q * 60, 0, TAU); ctx.fillStyle = `rgba(70,60,60,${0.45 * (1 - q)})`; ctx.fill(); }
  k.waves(ctx, 0, sea, W, H - sea, t, '#20408f', '#3f68bd', 12, 26);
  if (o.galleys) for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(180 + i * 300 + Math.sin(t * 0.5 + i) * 20, sea + 120 + (i % 2) * 120); ctx.scale(0.4, 0.4); k.galley(ctx, 0, 0, 1, t); ctx.restore(); }
}
// The city as a plan: a triangle of land with the Golden Horn (north), the
// Bosporus (east), the Sea of Marmara (south) and the land walls (west).
// o: camp 0 → 1 (Ottoman tents along the walls), ships, chain, breach.
function cityPlan(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  ctx.fillStyle = '#2f68bd'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; for (let y = 20; y < H; y += 40) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x / 40 + t + y) * 4); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(W, 120); ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#9cc06a'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(560, 120); ctx.quadraticCurveTo(700, 140, 760, 330); ctx.lineTo(820, 120); ctx.lineTo(W, 120); ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#9cc06a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  // the peninsula
  const P = [[160, 260], [600, 300], [870, 520], [820, 650], [560, 820], [190, 900]];
  ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(0, 900); ctx.lineTo(0, 260); ctx.closePath(); ctx.fillStyle = '#e9d9b0'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9cc06a'; ctx.fillRect(0, 260, 150, 640); ctx.strokeRect(-4, 260, 154, 640);
  for (let i = 0; i < 40; i++) { const x = 230 + (i * 97) % 560, y = 330 + (i * 61) % 480; if (y > 300 + (x - 160) * 0.1 && y < 880 - (x - 190) * 0.6) { ctx.fillStyle = i % 4 ? '#f7f2e6' : '#b8492a'; ctx.fillRect(x, y, 14, 14); ctx.strokeStyle = 'rgba(29,26,23,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, 14, 14); } }
  hagiaSophia(ctx, 760, 560, 90, o.minarets || 0);
  // land walls: three lines
  for (const [dx, col, lw] of [[-22, '#2f68bd', 10], [-8, STONE, 12], [8, STONE, 18]]) { ctx.beginPath(); ctx.moveTo(165 + dx, 262); ctx.lineTo(195 + dx, 898); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
  for (let i = 0; i < 10; i++) { const y = 280 + i * 62, x = 168 + (y - 262) * 0.047; k.rect(ctx, x - 6, y - 10, 30, 22, '#bba878', INK, 2); }
  if (o.breach) { const y = 600, x = 168 + (y - 262) * 0.047; ctx.beginPath(); ctx.arc(x + 8, y, 30 * clamp(o.breach), 0, TAU); ctx.fillStyle = '#4a3a30'; ctx.fill(); S.v.arrow(ctx, 40, y, x + 60, y, clamp(o.breach), RED, 12, 0); }
  const cp = clamp(o.camp || 0); if (cp > 0) for (let i = 0; i < 12; i++) { const kk = clamp(cp * 12 - i); if (kk <= 0) continue; const x = 30 + (i % 3) * 38, y = 300 + Math.floor(i / 3) * 150 + (i % 2) * 40; ctx.save(); ctx.translate(x, y); ctx.scale(kk, kk); ctx.beginPath(); ctx.moveTo(-18, 14); ctx.lineTo(0, -16); ctx.lineTo(18, 14); ctx.closePath(); ctx.fillStyle = i % 2 ? RED : CREAM; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  if (o.ships) for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(lerp(W + 80, 300 + i * 130, ease.outCubic(clamp(o.ships))), 980 + (i % 2) * 70); ctx.scale(0.22, 0.22); k.galley(ctx, 0, 0, 1, t); ctx.restore(); }
  if (o.chain) { ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(620, 290); ctx.lineTo(770, 140); ctx.stroke(); ctx.restore(); }
}
// Orban's great bombard on its wooden bed, muzzle to the right. fire 0 → 1.
function bombard(c, S, fire = 0) {
  const t = S.t;
  c.save(); c.lineJoin = 'round';
  c.fillStyle = '#6a4a2a'; c.fillRect(-300, 30, 560, 50); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-300, 30, 560, 50);
  for (const x of [-220, 160]) { c.beginPath(); c.arc(x, 100, 40, 0, TAU); c.fillStyle = '#5a3a20'; c.fill(); c.stroke(); }
  c.beginPath(); c.moveTo(-300, -40); c.lineTo(-60, -50); c.lineTo(-60, 40); c.lineTo(-300, 30); c.closePath(); c.fillStyle = BRONZE; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-60, -70); c.lineTo(280, -70); c.lineTo(280, 60); c.lineTo(-60, 60); c.closePath(); c.fillStyle = BRONZE; c.fill(); c.stroke();
  for (const x of [-40, 60, 160, 260]) { c.fillStyle = '#8a5a2a'; c.fillRect(x, -76, 16, 142); c.strokeRect(x, -76, 16, 142); }
  c.beginPath(); c.ellipse(280, -5, 14, 66, 0, 0, TAU); c.fillStyle = '#2a1a10'; c.fill(); c.stroke();
  const f = clamp(fire);
  if (f > 0 && f < 1) { for (let i = 0; i < 12; i++) { const a = (i / 12 - 0.5) * 1.2, r = 60 + f * 260; c.beginPath(); c.arc(300 + Math.cos(a) * r * 0.6, -5 + Math.sin(a) * r * 0.4, 30 + f * 50, 0, TAU); c.fillStyle = `rgba(${i % 2 ? 255 : 120},${i % 2 ? 140 : 110},${i % 2 ? 60 : 100},${0.85 * (1 - f)})`; c.fill(); } }
  c.restore();
}
// The Theodosian land walls in cross-section: moat, outer wall, inner wall.
function wallSection(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  k.goldSky(ctx, 0, 0, W, H, t);
  ctx.fillStyle = '#a89068'; ctx.fillRect(0, 860, W, H - 860);
  ctx.fillStyle = '#2f68bd'; ctx.fillRect(80, 860, 200, 110); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(80, 860, 200, 110);
  k.rect(ctx, 280, 800, 40, 60, STONE, INK, 3);
  k.rect(ctx, 440, 640, 80, 220, STONE, INK, 3); k.rect(ctx, 420, 560, 120, 90, '#bba878', INK, 3);
  k.rect(ctx, 650, 480, 110, 380, STONE, INK, 3); k.rect(ctx, 620, 360, 170, 130, '#bba878', INK, 3);
  for (const [x, w, y] of [[420, 120, 560], [620, 170, 360]]) for (let i = 0; i < Math.floor(w / 30); i++) { ctx.fillStyle = '#bba878'; ctx.fillRect(x + i * 30, y - 24, 18, 24); ctx.strokeRect(x + i * 30, y - 24, 18, 24); }
  for (let y = 500; y < 860; y += 30) { ctx.beginPath(); ctx.moveTo(650, y); ctx.lineTo(760, y); ctx.strokeStyle = 'rgba(184,73,42,0.6)'; ctx.lineWidth = 4; ctx.stroke(); }
  if (o.hit > 0) { const h = clamp(o.hit); ctx.beginPath(); ctx.arc(lerp(-50, 470, h), lerp(300, 600, h), 26, 0, TAU); ctx.fillStyle = '#8a8a8a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); if (h >= 1) { ctx.save(); ctx.translate(430, 560); k.cracks(ctx, 1, 4, 4); ctx.restore(); } }
}

export const scenes = [
  { // 0.26 "What if I told you that the fall of just one city"
    start: 0, title: 'One City',
    draw(ctx, u, S) {
      const { v } = S, ci = S.at('city');
      ctx.save(); S.cam(lerp(1.3, 1.08, ease.inOut(tween(u, 0, 2.4))), 520, 520);
      skyline(ctx, S, { dusk: true, flag: 'byz', galleys: true });
      ctx.restore();
      v.label(ctx, 'ONE CITY', 520, 110, 520, 360, tween(u, ci - 0.2, ci + 0.2), { color: RED, mono: true, size: 30 });
    },
  },
  { // 2.86 "helped change the course of world history?"
    start: 2.4, title: 'World History', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, hi = S.at('history?');
      v.board(ctx, 'space');
      const pr = v.globe(ctx, W / 2, 520, 420, { ...v.fly([{ at: 0, rotate: [-20, 20] }, { at: 2.0, rotate: [29, 38] }]), style: 'earth', cities: [{ at: CITY, name: 'Constantinople', k: tween(u, 1.4, 1.8), color: RED }] });
      if (u > 1.8) { const p = pr(CITY); S.fx.rings(ctx, u, 1.8, p[0], p[1], { color: GOLD }); }
      v.headline(ctx, 'world *history*', W / 2, 1060, 76, { at: hi - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 5.84 "In 1453,"
    start: 5.5, title: '1453', trans: 'whip', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1453,');
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 420, 1400, 1453, tween(u, 0, yr + 0.6), { size: 230, comma: false, label: 'THE YEAR' });
      v.timeline(ctx, 80, 860, 840, 1300, 1600, tween(u, 0, 0.6), [{ y: 1453, text: 'the siege', k: tween(u, yr + 0.5, yr + 0.9) }], { step: 50 });
    },
  },
  { // 7.52 "Constantinople was the capital of the Byzantine Empire"
    start: 7.4, title: 'Capital of Byzantium', trans: 'zoom', source: 'Natural Earth; Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, ca = S.at('capital'), by = S.at('Byzantine');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [27, 40], span: 22, style: 'piri', t: S.t, compass: false, cities: [{ at: CITY, name: 'Constantinople', k: tween(u, 0, 0.4), color: PURPLE }] });
      const [x, y] = pr(CITY); v.circle(ctx, x, y, 80, 60, tween(u, ca - 0.3, ca + 0.3), PURPLE, 8);
      v.label(ctx, 'CAPITAL OF THE BYZANTINE EMPIRE', S.W / 2, 1100, x, y + 60, tween(u, by - 0.2, by + 0.2), { color: PURPLE, mono: true, size: 24 });
      v.label(ctx, 'BY 1453: THE CITY AND A FEW LANDS', S.W / 2, 110, x, y - 60, tween(u, by + 0.6, by + 1.0), { color: INK, mono: true, size: 22 });
    },
  },
  { // 11.14 "and one of the most important cities on Earth."
    start: 10.3, title: 'Where Europe Meets Asia', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { v } = S, im = S.at('important');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [29, 41], span: 16, style: 'earth', t: S.t, compass: false, routes: [{ from: [20, 43], to: [38, 40], via: [CITY], k: tween(u, 0.2, 1.4), icon: 'arrow', color: GOLD_D, lw: 8 }, { from: [31, 44.5], to: [25, 37], via: [CITY], k: tween(u, 0.6, 1.8), icon: 'ship', color: RED, lw: 8 }] });
      const [x, y] = pr(CITY);
      v.label(ctx, 'EUROPE', 200, 160, 200, 160, tween(u, 0.4, 0.8), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'ASIA', 800, 860, 800, 860, tween(u, 0.6, 1.0), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'BLACK SEA ↔ MEDITERRANEAN', S.W / 2, 1110, x, y, tween(u, im - 0.2, im + 0.2), { color: RED, mono: true, size: 24 });
    },
  },
  { // 13.94 "But a powerful enemy was approaching."
    start: 13.7, title: 'An Enemy Approaches', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, ap = S.at('approaching.');
      k.goldSky(ctx, 0, 0, W, S.H, t); ctx.fillStyle = '#c9a26a'; ctx.fillRect(0, 760, W, S.H - 760);
      k.hills?.(ctx, W, 600, 4, undefined, t);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = ((i * 150 + t * 60 + r * 60) % (W + 300)) - 150, y = 900 + r * 90; k.figure(ctx, x, y, { ...JANISSARY, s: 0.6 + r * 0.12, walk: t * 6 + i + r }); }
      for (let i = 0; i < 3; i++) { const x = ((i * 380 + t * 60 + 100) % (W + 300)) - 150; ctx.fillStyle = '#6a5a48'; ctx.fillRect(x, 640, 6, 260); ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo(x + 6 + j * 10, 650 + Math.sin(j * 0.8 - t * 6) * 6); for (let j = 10; j >= 0; j--) ctx.lineTo(x + 6 + j * 10, 710 + Math.sin(j * 0.8 - t * 6) * 6); ctx.closePath(); ctx.fillStyle = i % 2 ? '#2a7a3a' : RED; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
      v.headline(ctx, 'an enemy *approaching*', W / 2, 200, 70, { at: ap - 0.6 });
    },
  },
  { // 16.48 "The Ottoman Empire,"
    start: 16.3, title: 'The Ottoman Empire', trans: 'zoom', source: 'Natural Earth (1453 lands, roughly)',
    draw(ctx, u, S) {
      const { v } = S, ot = S.at('Ottoman');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [28, 41], span: 26, style: 'atlas', t: S.t, compass: false, spread: [{ names: ['Turkey', 'Bulgaria', 'Macedonia'], color: 'rgba(196,55,31,0.6)', k: tween(u, ot - 0.2, 2.4), from: 'Edirne' }] });
      const [x, y] = pr(CITY); v.circle(ctx, x, y, 40, 30, 1, PURPLE, 6);
      v.label(ctx, 'OTTOMAN LANDS · ROUGHLY', S.W / 2, 1110, ...pr([33, 39]), tween(u, ot + 0.6, ot + 1.0), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'SURROUNDED', S.W / 2, 110, x, y - 40, tween(u, 1.6, 2.0), { color: PURPLE, mono: true, size: 24 });
    },
  },
  { // 18.20 "led by Sultan Mehmed II, wanted to capture the city."
    start: 18.9, title: 'Sultan Mehmed II', trans: 'push', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { k, v } = S, ca = S.at('capture');
      v.board(ctx, 'slate');
      v.photo(ctx, 360, 520, 460, 660, { rot: -0.03, at: 0, enter: 'drop', caption: 'Sultan Mehmed II, aged 21', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 130, { ...MEHMED, s: 2.4, armF: [-1.0, 0.4], look: 0.3 }); });
      v.label(ctx, 'CAPTURE THE CITY', 790, 900, 560, 700, tween(u, ca - 0.2, ca + 0.2), { color: RED, mono: true, size: 26 });
    },
  },
  { // 21.72 "For weeks, Ottoman forces surrounded Constantinople,"
    start: 21.5, title: 'The Siege', trans: 'cut', source: 'Encyclopaedia Britannica (siege 6 April – 29 May 1453)',
    draw(ctx, u, S) {
      const { v } = S, we = S.at('weeks,'), su = S.at('surrounded');
      cityPlan(ctx, S, { camp: tween(u, su - 0.6, su + 1.0), ships: tween(u, su - 0.2, su + 1.4), chain: true });
      v.label(ctx, 'LAND WALLS', 260, 1060, 180, 700, tween(u, 0.3, 0.7), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'GOLDEN HORN', 720, 230, 700, 200, tween(u, 0.5, 0.9), { color: INK, mono: true, size: 22 });
      v.label(ctx, '6 APRIL – 29 MAY · ~53 DAYS', 560, 1110, 560, 1110, tween(u, we, we + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 25.38 "using enormous cannons to bombard"
    start: 25.2, title: 'Enormous Cannons', trans: 'push', source: 'Encyclopaedia Britannica (Orban’s bombard)',
    draw(ctx, u, S) {
      const { W, v } = S, bo = S.at('bombard');
      v.board(ctx, 'kraft');
      ctx.save(); S.fx.shake(ctx, u, bo, 12, 0.5); ctx.translate(W / 2 - 60, 560); ctx.scale(1.2, 1.2); bombard(ctx, S, tween(u, bo, bo + 0.8)); ctx.restore();
      if (u > bo) { const f = tween(u, bo, bo + 0.6); ctx.beginPath(); ctx.arc(lerp(820, 1100, f), lerp(550, 400, f), 26, 0, TAU); ctx.fillStyle = '#8a8a8a'; ctx.fill(); }
      v.label(ctx, '~500 KG STONE BALLS', W / 2, 240, 800, 540, tween(u, 0.4, 0.8), { color: RED, mono: true, size: 26 });
      v.headline(ctx, 'enormous *cannons*', W / 2, 1000, 76, { at: 0.6 });
    },
  },
  { // 27.46 "its massive defensive walls."
    start: 27.3, title: 'The Theodosian Walls', trans: 'cut', source: 'Encyclopaedia Britannica ("Walls of Constantinople")',
    draw(ctx, u, S) {
      const { v } = S, wa = S.at('walls.');
      ctx.save(); S.fx.shake(ctx, u, 1.0, 10, 0.4); wallSection(ctx, S, { hit: tween(u, 0.3, 1.0, ease.linear) }); ctx.restore();
      v.label(ctx, 'MOAT', 180, 1080, 180, 920, tween(u, wa - 0.4, wa), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'OUTER WALL', 480, 1080, 480, 760, tween(u, wa - 0.2, wa + 0.2), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'INNER WALL', 800, 1080, 705, 700, tween(u, wa, wa + 0.4), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'THEODOSIAN WALLS · ~6 KM', 500, 110, 700, 360, tween(u, 0.2, 0.6), { color: RED, mono: true, size: 24 });
    },
  },
  { // 29.78 "The Byzantine defenders fought desperately, but their numbers were limited."
    start: 29.7, title: 'Outnumbered', trans: 'push', source: 'Runciman (1965) (estimates)',
    draw(ctx, u, S) {
      const { k, W, v } = S, de = S.at('defenders'), nu = S.at('numbers');
      v.board(ctx, 'cream');
      const n1 = 7, n2 = 60;
      for (let i = 0; i < n1; i++) { const kk = tween(u, de - 0.3 + i * 0.05, de + i * 0.05); if (kk <= 0) continue; ctx.save(); ctx.globalAlpha = kk; k.figure(ctx, 120 + i * 60, 400, { ...DEFENDER, s: 0.45 }); ctx.restore(); }
      for (let i = 0; i < n2; i++) { const kk = tween(u, nu - 0.6 + i * 0.012, nu - 0.3 + i * 0.012); if (kk <= 0) continue; ctx.save(); ctx.globalAlpha = kk; k.figure(ctx, 100 + (i % 15) * 56, 660 + Math.floor(i / 15) * 90, { ...JANISSARY, s: 0.36 }); ctx.restore(); }
      v.label(ctx, '~7,000 DEFENDERS', 760, 300, 520, 360, tween(u, de, de + 0.4), { color: PURPLE, mono: true, size: 24 });
      v.label(ctx, '50,000–80,000 OTTOMANS (EST.)', W / 2, 1080, W / 2, 960, tween(u, nu, nu + 0.4), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'EACH FIGURE ≈ 1,000', W / 2, 130, W / 2, 130, tween(u, de + 0.6, de + 1.0), { color: INK, mono: true, size: 20 });
    },
  },
  { // 34.40 "On May 29, 1453,"
    start: 33.9, title: '29 May 1453', trans: 'whip', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, d = S.at('29,');
      v.board(ctx, 'slate');
      calPage(ctx, S, W / 2, 470, 29, 'TUESDAY', tween(u, d - 0.4, d + 0.1), { month: 'MAY 1453' });
      v.headline(ctx, 'the final *assault*', W / 2, 960, 70, { at: d + 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 37.12 "Ottoman forces finally broke through."
    start: 37.0, title: 'They Broke Through', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, br = S.at('broke');
      cityPlan(ctx, S, { camp: 1, ships: 1, chain: true, breach: tween(u, br - 0.4, br + 0.3) });
      v.label(ctx, 'THE WALLS ARE BREACHED', 560, 1110, 200, 640, tween(u, br, br + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 39.82 "Constantinople fell,"
    start: 39.8, title: 'Constantinople Falls', trans: 'push', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, fe = S.at('fell,');
      skyline(ctx, S, { dusk: true, flag: u > fe + 0.3 ? 'ott' : 'byz', smoke: true });
      v.label(ctx, 'THE LAST EMPEROR, CONSTANTINE XI, DIES', 520, 110, 520, 300, tween(u, fe + 0.4, fe + 0.8), { color: INK, mono: true, size: 20 });
    },
  },
  { // 41.34 "ending the Byzantine Empire after more than a thousand years of history."
    start: 42.3, title: 'A Thousand Years', trans: 'zoom', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, th = S.at('thousand');
      v.board(ctx, 'cream');
      v.timeline(ctx, 80, 640, 840, 300, 1500, tween(u, 0, 0.6), [{ y: 330, text: 'Constantine', k: tween(u, 0.2, 0.6) }, { y: 1453, text: 'the fall', k: tween(u, 0.6, 1.0) }], { step: 200, fmt: y => 'AD ' + y });
      v.counter(ctx, W / 2, 360, 0, 1123, tween(u, th - 1.0, th + 0.4), { size: 110, suffix: ' YEARS', label: 'AD 330 → 1453' });
      v.headline(ctx, 'more than a *thousand* years', W / 2, 960, 62, { at: th - 0.3 });
    },
  },
  { // 45.96 "The city later became the center of the Ottoman Empire"
    start: 45.8, title: 'The New Ottoman Capital', trans: 'push', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, ce = S.at('center');
      skyline(ctx, S, { flag: 'ott', minarets: tween(u, 0.2, 1.6), galleys: true });
      v.label(ctx, 'HAGIA SOPHIA BECOMES A MOSQUE', 520, 110, 520, 330, tween(u, 0.4, 0.8), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'THE OTTOMAN CAPITAL', 520, 1110, 520, 760, tween(u, ce - 0.2, ce + 0.2), { color: RED, mono: true, size: 26 });
    },
  },
  { // 49.16 "and is known today as Istanbul."
    start: 48.6, title: 'Istanbul', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, is = S.at('Istanbul.');
      v.board(ctx, 'space');
      v.globe(ctx, W / 2, 480, 400, { rotate: [29, 38], style: 'earth', cities: [{ at: CITY, name: 'Istanbul', k: tween(u, is - 0.4, is), color: RED }] });
      v.headline(ctx, '*Istanbul*', W / 2, 1000, 100, { at: is - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
      v.label(ctx, 'ITS ONLY OFFICIAL NAME SINCE 1930', W / 2, 1110, W / 2, 1110, tween(u, is + 0.3, is + 0.7), { color: INK, mono: true, size: 20 });
    },
  },
  { // 51.60 "But here's what makes this event extraordinary..."
    start: 51.4, title: 'Extraordinary', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, ex = S.at('extraordinary…');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 440, { w: 560, h: 560, at: 0, enter: 'pop', border: 12, rot: 0.03 }, c => { c.fillStyle = LAPIS; c.fillRect(-280, -280, 560, 560); c.save(); c.rotate(S.t * 0.6); v.compass(c, 0, 0, 200, { t: S.t, style: 'night' }); c.restore(); });
      v.headline(ctx, 'what makes it *extraordinary*', W / 2, 940, 62, { at: ex - 0.6 });
    },
  },
  { // 54.74 "Its fall became a major turning point in European and world history,"
    start: 54.6, title: 'A Turning Point', trans: 'push', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, tu = S.at('turning');
      v.board(ctx, 'cream');
      const mid = 520, k1 = ease.outCubic(tween(u, 0.1, 1.0)), k2 = ease.outCubic(tween(u, tu - 0.2, tu + 0.6));
      ctx.fillStyle = '#8a7a6a'; ctx.fillRect(mid - 440 * k1, 420, 440 * k1, 120); ctx.fillStyle = LAPIS; ctx.fillRect(mid, 420, 440 * k2, 120);
      ctx.font = v.FONT.head(34); ctx.fillStyle = CREAM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (k1 > 0.8) ctx.fillText('MIDDLE AGES', mid - 220, 482); if (k2 > 0.8) ctx.fillText('EARLY MODERN', mid + 220, 482);
      ctx.fillStyle = RED; ctx.fillRect(mid - 6, 360, 12, 240);
      v.label(ctx, '1453', mid, 300, mid, 360, tween(u, tu - 0.4, tu), { color: RED, mono: true, size: 30 });
      v.label(ctx, 'OFTEN SEEN AS THE END OF THE MIDDLE AGES', W / 2, 700, mid, 600, tween(u, tu + 0.4, tu + 0.8), { color: INK, mono: true, size: 22 });
      v.headline(ctx, 'a *turning point*', W / 2, 960, 80, { at: tu - 0.3 });
    },
  },
  { // 59.02 "influencing trade, politics, and exploration."
    start: 58.9, title: 'Trade, Politics, Exploration', trans: 'zoom', source: 'Encyclopaedia Britannica (influence debated)',
    draw(ctx, u, S) {
      const { v } = S, tr = S.at('trade,'), po = S.at('politics,'), ex = S.at('exploration.');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [10, 20], span: 170, style: 'piri', t: S.t, compass: false, routes: [{ path: 'silkRoad', k: tween(u, tr - 0.6, tr + 0.4), color: GOLD_D, icon: 'none' }, { from: [-9.14, 38.72], to: [75, 12], via: [[-18, 10], [10, -36], [40, -20], [55, 5]], k: tween(u, po, ex + 1.0, ease.linear), icon: 'ship', color: RED }, { from: [-9.14, 38.72], to: [-75, 22], via: [[-30, 28]], k: tween(u, po + 0.2, ex + 0.9, ease.linear), icon: 'ship', color: LAPIS }] });
      const [x, y] = pr(CITY); v.circle(ctx, x, y, 40, 30, 1, RED, 6);
      v.label(ctx, 'TRADE', 420, 150, x, y, tween(u, tr, tr + 0.3), { color: GOLD_D, mono: true, size: 28 });
      v.label(ctx, 'POLITICS', 760, 260, x + 10, y, tween(u, po, po + 0.3), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'EXPLORATION · 1492 · 1498', 500, 1110, ...pr([10, -36]), tween(u, ex, ex + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 62.62 "Every legend has a beginning."
    start: 62.45, title: 'How It Started', trans: 'swipe', still: true,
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
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.178); skyline(c, S, { dusk: true, flag: 'byz' }); c.restore(); },
        c => { c.fillStyle = '#c9a26a'; c.fillRect(-100, -105, 200, 210); c.save(); c.scale(0.3, 0.3); bombard(c, S, 0); c.restore(); },
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.178); skyline(c, S, { flag: 'ott', minarets: 1 }); c.restore(); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 230 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'waves', gain: 0.35 }, { t: 0.3, type: 'gong', gain: 0.3 }, { t: 2.2, type: 'marker', gain: 0.35 },
  { t: 2.45, type: 'zoom', gain: 0.3 }, { t: 4.2, type: 'boom', gain: 0.4 },
  { t: 5.55, type: 'swish', gain: 0.35 }, { t: 5.8, type: 'counter', gain: 0.45 },
  { t: 7.45, type: 'zoom', gain: 0.3 }, { t: 8.5, type: 'marker', gain: 0.4 }, { t: 9.5, type: 'pin', gain: 0.3 },
  { t: 10.35, type: 'swish', gain: 0.3 }, { t: 10.6, type: 'whoosh', gain: 0.3 }, { t: 11.6, type: 'pin', gain: 0.3 },
  { t: 13.75, type: 'footsteps', gain: 0.5 }, { t: 14.6, type: 'boom', gain: 0.35 },
  { t: 16.35, type: 'zoom', gain: 0.3 }, { t: 16.6, type: 'pen', gain: 0.35 },
  { t: 18.95, type: 'paper', gain: 0.4 }, { t: 20.1, type: 'gong', gain: 0.4 },
  { t: 21.55, type: 'swish', gain: 0.3 }, { t: 22.7, type: 'pop', gain: 0.3 }, { t: 23.2, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 23.7, type: 'waves', gain: 0.35 },
  { t: 25.25, type: 'slam', gain: 0.4 }, { t: 26.8, type: 'boom', gain: 0.8 },
  { t: 27.35, type: 'whoosh', gain: 0.4 }, { t: 28.3, type: 'crack', gain: 0.55 }, { t: 28.35, type: 'thud', gain: 0.5 },
  { t: 29.75, type: 'swish', gain: 0.3 }, { t: 30.4, type: 'sword', gain: 0.4 }, { t: 32.6, type: 'crowd', gain: 0.35 },
  { t: 33.95, type: 'swish', gain: 0.35 }, { t: 34.5, type: 'page', gain: 0.4 }, { t: 35.6, type: 'boom', gain: 0.35 },
  { t: 37.05, type: 'rumble', gain: 0.45 }, { t: 38.3, type: 'crack', gain: 0.6 }, { t: 38.4, type: 'crowd', gain: 0.4 },
  { t: 39.85, type: 'fire', gain: 0.35 }, { t: 40.7, type: 'gong', gain: 0.45 },
  { t: 42.35, type: 'zoom', gain: 0.3 }, { t: 43.0, type: 'counter', gain: 0.4 },
  { t: 45.85, type: 'swish', gain: 0.3 }, { t: 46.4, type: 'chime', gain: 0.35 },
  { t: 48.65, type: 'zoom', gain: 0.3 }, { t: 50.1, type: 'pin', gain: 0.4 },
  { t: 51.45, type: 'swish', gain: 0.35 }, { t: 52.8, type: 'sparkle', gain: 0.35 },
  { t: 54.65, type: 'slide', gain: 0.3 }, { t: 55.9, type: 'stamp', gain: 0.5 },
  { t: 58.95, type: 'zoom', gain: 0.3 }, { t: 59.4, type: 'coins', gain: 0.35 }, { t: 60.6, type: 'pin', gain: 0.3 }, { t: 61.2, type: 'waves', gain: 0.35 },
  { t: 62.7, type: 'strum', gain: 0.45 }, { t: 63.6, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 86, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 5.5, mood: 'intro' }, { from: 5.5, to: 13.7, mood: 'groove' }, { from: 13.7, to: 39.8, mood: 'drive' },
    { from: 39.8, to: 45.8, mood: 'sad' }, { from: 45.8, to: 62.45, mood: 'triumph' }, { from: 62.45, to: 66.8, mood: 'end' },
  ],
};
