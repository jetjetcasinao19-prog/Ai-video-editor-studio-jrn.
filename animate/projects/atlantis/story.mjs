// "Atlantis — How Did It Start?" — OTTOMAN VOX: Plato's story of a rich island
// power that sank in a day and a night, where it comes from (the dialogues
// Timaeus and Critias, c. 360 BC), the search for it, the Minoan / Santorini
// theory, and the open question: a memory of a real disaster, or a story Plato
// made up to teach a lesson?
// Atlantis is always shown as Plato's description or a legend, never as fact.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
// The painting is S.W × S.H (1000 × 1180): backgrounds fill all of it.
//
// Facts used on screen (checked):
// - Plato (c. 428–348 BC) told the story in Timaeus and Critias (c. 360 BC):
//   an island "beyond the Pillars of Heracles" (the Strait of Gibraltar), rich,
//   ruled by ten kings descended from Poseidon, its capital built as rings of
//   land and water around a central island with walls clad in metal
//   (orichalcum); it sank "in a single day and night". Critias breaks off as
//   Zeus gathers the gods to punish them.
// - Ignatius Donnelly, Atlantis: The Antediluvian World (1882), a bestseller.
// - The Minoan idea (K. T. Frost, 1909; Spyridon Marinatos, 1939): the Bronze
//   Age eruption of Thera (Santorini), around 1600 BC, hit the Minoans of Crete.
// - Many scholars read Atlantis as Plato's invention, a moral tale.
// - No confirmed archaeological evidence of Atlantis has been found.
// Sources: Plato, Timaeus 24e–25d and Critias 113c–121c; Encyclopaedia
// Britannica ("Atlantis"; "Minoan civilization"; "Thera").
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Atlantis: How Did It Start?',
  slug: 'atlantis-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 71.3,
  voice: 'voice.mp3',
  seed: 360,
  captionChars: 18,
  hook: { text: 'A city *LOST* at sea?', label: 'ATLANTIS', until: 3.2, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 68.9 },
  freezes: [{ t: 60.0, dur: 0.6, label: 'NO PROOF.', y: 0.24 }],
};

// ---------- the cast ----------
const PLATO = { robe: '#f7f2e6', inner: '#d8cdb4', sash: '#20408f', beard: 'long', beardColor: '#cfcfcf' };
const KING = { robe: '#20408f', inner: '#f7eed6', sash: '#c9a227', hat: 'crown', hatColor: '#c9a227', beard: 'short', beardColor: '#3a2a20' };
const DIGGER = { robe: '#8a6a4a', inner: '#e9d9b0', sash: '#c4371f', hat: 'cap', hatColor: '#6a5a48' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17', ORI = '#d9874a';
const PILLARS = [-5.6, 36.0], SANTORINI = [25.43, 36.42], KNOSSOS = [25.16, 35.30], ATHENS = [23.73, 37.98];

// ---------- props drawn for this story ----------
// Plato's capital seen from above: rings of land and water around a central
// island, a canal to the sea, metal-clad walls. Ring widths follow Critias
// (in stadia). o: tilt (squash for perspective), sink 0 → 1, ghost (dashed only),
// k (rings appear from the centre out).
const RINGS = [[1.0, 'w'], [0.778, 'l'], [0.556, 'w'], [0.407, 'l'], [0.259, 'w'], [0.185, 'i']];
function ringCity(ctx, S, cx, cy, R, o = {}) {
  const { k } = S, t = S.t, tilt = o.tilt ?? 1, kk = o.k ?? 1, sink = clamp(o.sink || 0);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, tilt);
  if (o.ghost) {
    ctx.setLineDash([14, 10]); ctx.strokeStyle = o.ghostColor || CREAM; ctx.lineWidth = 4 / tilt;
    for (const [f] of RINGS) { ctx.beginPath(); ctx.arc(0, 0, R * f, 0, TAU); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, TAU); ctx.fillStyle = '#7fb069'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  RINGS.forEach(([f, kind], i) => {
    const show = clamp(kk * RINGS.length - (RINGS.length - 1 - i)); if (show <= 0 && kind !== 'w') return;
    ctx.beginPath(); ctx.arc(0, 0, R * f, 0, TAU);
    ctx.fillStyle = kind === 'w' ? '#2f68bd' : kind === 'i' ? '#e9d9b0' : '#9cc06a'; ctx.fill();
    ctx.strokeStyle = kind === 'w' ? INK : ORI; ctx.lineWidth = kind === 'w' ? 2 : 6; ctx.stroke();
    if (kind === 'w') { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.arc(0, 0, R * f * (0.9 + j * 0.02) - ((t * 6) % 10), j, j + 0.8); ctx.stroke(); } ctx.restore(); }
    if (kind === 'l' && show > 0) { const r0 = R * f * 0.86, n = Math.round(R * f / 9); for (let j = 0; j < n; j++) { const a = j / n * TAU, r = r0 + (j % 2) * R * 0.03; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a); ctx.globalAlpha = show; ctx.fillStyle = j % 3 ? '#f7f2e6' : RED; ctx.fillRect(-5, -5, 10, 10); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(-5, -5, 10, 10); ctx.restore(); } }
  });
  // the canal to the sea (south)
  ctx.fillStyle = '#2f68bd'; ctx.fillRect(-R * 0.035, R * 0.185, R * 0.07, R * 0.95); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-R * 0.035, R * 0.185, R * 0.07, R * 0.95);
  // temple of Poseidon on the central island
  if (kk > 0.9) { ctx.fillStyle = GOLD; ctx.fillRect(-R * 0.08, -R * 0.05, R * 0.16, R * 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-R * 0.08, -R * 0.05, R * 0.16, R * 0.1); for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.arc(-R * 0.065 + j * R * 0.026, -R * 0.065, R * 0.009, 0, TAU); ctx.fillStyle = CREAM; ctx.fill(); ctx.stroke(); } }
  if (sink > 0) { ctx.beginPath(); ctx.arc(0, 0, R * 1.15, 0, TAU); ctx.fillStyle = `rgba(20,40,100,${0.85 * sink})`; ctx.fill(); }
  ctx.restore();
  if (o.galleys) for (let j = 0; j < 3; j++) { const p = ((t * 0.08 + j / 3) % 1); ctx.save(); ctx.translate(cx, cy + lerp(R * 1.1, R * 0.3, p) * tilt); ctx.rotate(-Math.PI / 2); ctx.scale(0.16, 0.16); k.galley(ctx, 0, 0, 1, t); ctx.restore(); }
}
// A Greek temple, side view, standing on `base`, width w.
function greekTemple(c, x, base, w, o = {}) {
  const h = w * 0.55, col = o.color || '#f7f2e6';
  c.save(); c.translate(x, base);
  c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2;
  c.fillRect(-w / 2, -w * 0.06, w, w * 0.06); c.strokeRect(-w / 2, -w * 0.06, w, w * 0.06);
  for (let i = 0; i < 6; i++) { const cx = -w / 2 + w * 0.1 + i * w * 0.16; c.fillRect(cx - w * 0.03, -h, w * 0.06, h - w * 0.06); c.strokeRect(cx - w * 0.03, -h, w * 0.06, h - w * 0.06); }
  c.fillRect(-w * 0.52, -h - w * 0.06, w * 1.04, w * 0.06); c.strokeRect(-w * 0.52, -h - w * 0.06, w * 1.04, w * 0.06);
  c.beginPath(); c.moveTo(-w * 0.52, -h - w * 0.06); c.lineTo(0, -h - w * 0.26); c.lineTo(w * 0.52, -h - w * 0.06); c.closePath(); c.fillStyle = o.roof || GOLD; c.fill(); c.stroke();
  c.restore();
}
// Atlantis from the side as a miniature painting: an island with ringed walls,
// a temple on the hill, the sea. o: storm, night, sink 0 → 1, quake (shake),
// wave 0 → 1 (a huge wave rising), cracks 0 → 1.
function islandCity(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H, sea = o.sea ?? 700, sink = clamp(o.sink || 0);
  if (o.storm || o.night) { const g = ctx.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, o.storm ? '#1d2230' : '#0b1330'); g.addColorStop(1, o.storm ? '#5a4a58' : '#20408f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sea + 20); if (o.night) { k.moon(ctx, 800, 160, 50); for (let i = 0; i < 40; i++) k.star(ctx, (i * 197) % W, (i * 89) % (sea - 200), 3 + (i % 3) * 2, 0.5 + 0.4 * Math.sin(t * 3 + i)); } }
  else { k.goldSky(ctx, 0, 0, W, sea + 20, t); if (o.sun) k.sun(ctx, 800, 170, 70, t, true); }
  if (o.storm) { for (let i = 0; i < 5; i++) k.cloud(ctx, 120 + i * 200 + Math.sin(t * 0.6 + i) * 20, 120 + (i % 2) * 70, 2.3, i + 2, '#5a5468', '#2a2a40'); const fl = (t * 0.9) % 1.9; if (fl < 0.12) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.beginPath(); ctx.moveTo(300, 180); ctx.lineTo(260, 330); ctx.lineTo(300, 330); ctx.lineTo(240, 520); ctx.strokeStyle = GOLD; ctx.lineWidth = 9; ctx.stroke(); } }
  ctx.save();
  const iy = sea + sink * 420, dx = o.quake ? Math.sin(t * 60) * 6 * o.quake : 0;
  ctx.translate(dx, 0);
  const hy = x => { const q = (x - 80) / (W - 160); return iy + 40 - 640 * q * (1 - q); };
  ctx.beginPath(); ctx.moveTo(80, iy + 40); ctx.quadraticCurveTo(W / 2, iy - 280, W - 80, iy + 40); ctx.closePath(); ctx.fillStyle = '#c9b98a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  // ringed walls on the hillside
  for (let r = 0; r < 3; r++) { const y0 = iy - 10 - r * 40, x0 = 180 + r * 90, x1 = W - 180 - r * 90; ctx.beginPath(); ctx.moveTo(x0, hy(x0)); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, hy(x1)); ctx.strokeStyle = ORI; ctx.lineWidth = 7; ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const x = 160 + i * 85; if (Math.abs(x - W / 2) < 80) continue; k.house(ctx, x, hy(x) + 4, 46, 44, { wall: i % 2 ? '#f7f2e6' : '#e9d9b0', roof: RED }); }
  greekTemple(ctx, W / 2, hy(W / 2) + 2, 170);
  k.cypress(ctx, 250, hy(250), 90, t, 1); k.cypress(ctx, W - 240, hy(W - 240), 110, t, 2);
  if (o.cracks > 0) { ctx.save(); ctx.translate(W / 2 - 200, iy - 120); ctx.scale(1.4, 1.0); k.cracks(ctx, o.cracks, 7, 4); ctx.restore(); }
  ctx.restore();
  k.waves(ctx, 0, sea, W, H - sea, t, '#20408f', '#3f68bd', 12, 26);
  if (o.wave > 0) { const wk = ease.inOut(clamp(o.wave)), top = lerp(sea, sea - 520, wk); ctx.save(); ctx.globalAlpha = 0.92; k.waves(ctx, 0, top, W * 0.55, sea - top + 10, t * 2, '#1a3a80', '#3f68bd', 14, 36); ctx.beginPath(); for (let x = 0; x <= W * 0.55; x += 20) ctx.lineTo(x, top + Math.sin(x / 30 + t * 6) * 10); ctx.strokeStyle = '#e8f4fb'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
}
// A volcano island erupting (k 0 → 1): ash cloud, lava, glowing sea.
function volcano(ctx, S, k, o = {}) {
  const { k: K } = S, t = S.t, W = S.W, H = S.H, sea = 720;
  const g = ctx.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, '#2a1a20'); g.addColorStop(1, '#c46a2a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sea + 20);
  ctx.beginPath(); ctx.moveTo(120, sea + 20); ctx.lineTo(W / 2 - 90, 380); ctx.lineTo(W / 2 + 90, 380); ctx.lineTo(W - 120, sea + 20); ctx.closePath(); ctx.fillStyle = '#4a3a30'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const e = clamp(k);
  if (e > 0) {
    for (let i = 0; i < 26; i++) { const p = ((t * 0.25 + i / 26) % 1), r = 40 + p * 200 * e, x = W / 2 + Math.sin(i * 2.1) * p * 260 * e, y = 380 - p * 520 * e; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = `rgba(${70 + i % 3 * 20},${60 + i % 3 * 15},${60},${0.75 * (1 - p * 0.6)})`; ctx.fill(); }
    ctx.strokeStyle = '#ff7a2a'; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const p = ((t * 0.6 + i / 5) % 1); ctx.beginPath(); ctx.moveTo(W / 2 - 40 + i * 20, 385); ctx.quadraticCurveTo(W / 2 + (i - 2) * 80, 300 - 200 * e, W / 2 + (i - 2) * 160 * p, 380 + p * 300); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 80 + i * 50, 390); ctx.lineTo(W / 2 - 150 + i * 90, sea); ctx.strokeStyle = 'rgba(255,122,42,0.8)'; ctx.lineWidth = 6; ctx.stroke(); }
  }
  K.waves(ctx, 0, sea, W, H - sea, t, '#3a2a40', '#c46a2a', 12, 26);
}
// An archaeology trench: soil layers, a digger with a brush, a sieve.
function trench(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, H = S.H;
  const sky = ctx.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(1, '#f3e6c4'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 380);
  const L = [[360, '#8a6a3a'], [470, '#a87a4a'], [600, '#7a5a3a'], [760, '#6a5a48'], [920, '#5a4a3a']];
  L.forEach(([y, c], i) => { ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 25) ctx.lineTo(x, y + Math.sin(x / 70 + i) * 8); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(29,26,23,0.4)'; ctx.lineWidth = 2; ctx.stroke(); });
  ctx.fillStyle = 'rgba(29,26,23,0.25)'; ctx.fillRect(220, 360, 560, 640); ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.strokeRect(220, 360, 560, 640); ctx.setLineDash([]);
  for (let x = 220; x <= 780; x += 80) { ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x, 1000); ctx.strokeStyle = 'rgba(251,247,236,0.3)'; ctx.lineWidth = 2; ctx.stroke(); }
  k.figure(ctx, 470, 1000, { ...DIGGER, s: 1.6, kneel: true, armF: [-0.4 + Math.sin(t * 8) * 0.3, 0.6], look: 0.6 });
  for (let i = 0; i < 6; i++) { const p = ((t * 0.9 + i / 6) % 1); ctx.beginPath(); ctx.arc(560 + p * 40, 960 - p * 60, 4, 0, TAU); ctx.fillStyle = `rgba(168,122,74,${1 - p})`; ctx.fill(); }
}
// Plato's dialogues as a pamphlet clipping.
function platoClip(ctx, S, x, y, w, h, o = {}) {
  S.v.clipping(ctx, x, y, w, h, { kind: 'pamphlet', masthead: 'Plato · Timaeus & Critias', date: 'ATHENS · c. 360 BC', headline: 'Atlantis', lines: ['A rich island power', '“beyond the Pillars of Heracles”,', 'ruled by ten kings.'], hiLine: o.hiLine ?? 1, hiK: o.hiK ?? 1, rot: o.rot ?? -0.02, at: o.at ?? 0, enter: o.enter || 'slap', headSize: o.headSize || 80, textSize: o.textSize || 30 });
}

export const scenes = [
  { // 0.28 "What if one of the greatest civilizations in history"
    start: 0, title: 'A Lost Civilization?',
    draw(ctx, u, S) {
      const { W, v } = S, gr = S.at('greatest');
      v.board(ctx, 'lapis');
      ringCity(ctx, S, W / 2, 470, lerp(520, 400, ease.inOut(tween(u, 0, 2.4))), { galleys: true });
      v.label(ctx, 'THE GREATEST?', 760, 80, 560, 400, tween(u, gr, gr + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.84 "disappeared beneath the ocean?"
    start: 2.4, title: 'Beneath the Ocean', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, oc = S.at('ocean');
      islandCity(ctx, S, { night: true, sink: 0.3 * ease.inOut(tween(u, 0.2, 2.7)) });
      v.label(ctx, 'GONE?', 500, 120, 500, 640, tween(u, oc - 0.2, oc + 0.2), { color: RED, mono: true, size: 32 });
    },
  },
  { // 5.26 "Over 2,000 years ago,"
    start: 5.1, title: 'Over 2,000 Years Ago', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, ye = S.at('years');
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 400, 0, 2000, tween(u, 0.2, ye + 0.3), { size: 200, suffix: '+', label: 'YEARS AGO' });
      v.timeline(ctx, 80, 860, 840, -500, 2000, tween(u, 0, 0.6), [{ y: -360, text: 'Plato', k: tween(u, ye, ye + 0.4) }, { y: 2026, text: 'today', k: tween(u, ye + 0.2, ye + 0.6) }], { step: 500, fmt: y => y < 0 ? -y + ' BC' : y === 0 ? '0' : 'AD ' + y });
    },
  },
  { // 7.38 "the Greek philosopher Plato told a story"
    start: 7.2, title: 'Plato', trans: 'push',
    draw(ctx, u, S) {
      const { k, v } = S, ph = S.at('philosopher'), st = S.at('story');
      v.board(ctx, 'slate');
      v.photo(ctx, 350, 520, 460, 660, { rot: -0.03, at: 0, enter: 'drop', caption: 'Plato (c. 428–348 BC)', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h + 130, { ...PLATO, s: 2.4, armF: [-1.1, 0.4], look: 0.2 });
      });
      v.label(ctx, 'GREEK PHILOSOPHER', 760, 300, 520, 400, tween(u, ph, ph + 0.4), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'A STORY', 790, 760, 560, 700, tween(u, st - 0.1, st + 0.3), { color: INK, mono: true, size: 26 });
    },
  },
  { // 9.46 "about a powerful island civilization called Atlantis."
    start: 10.3, title: 'Timaeus and Critias', trans: 'cut', source: 'Plato, Timaeus 24e–25d; Critias',
    draw(ctx, u, S) {
      const { W, v } = S, at = S.at('Atlantis');
      v.board(ctx, 'kraft');
      platoClip(ctx, S, W / 2, 520, 760, 800, { hiK: tween(u, at - 0.6, at) });
    },
  },
  { // 14.86 "Atlantis was wealthy,"
    start: 13.3, title: 'Rings of Land and Water', trans: 'zoom', source: 'Plato, Critias 113c–117e (as described)',
    draw(ctx, u, S) {
      const { W, v } = S, we = S.at('wealthy');
      v.board(ctx, 'lapis');
      ringCity(ctx, S, W / 2, 500, 420, { k: tween(u, 0, 1.6) });
      v.label(ctx, 'RINGS OF LAND AND WATER', W / 2, 60, W / 2, 140, tween(u, 0.6, 1.0), { color: INK, mono: true, size: 24 });
      v.label(ctx, 'WALLS CLAD IN METAL', 780, 1000, 760, 760, tween(u, we - 0.3, we + 0.1), { color: RED, mono: true, size: 24 });
      v.headline(ctx, '*wealthy*', W / 2, 1090, 70, { at: we - 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 16.72 "technologically advanced,"
    start: 16.6, title: 'Advanced', trans: 'push', source: 'Plato, Critias (as described)',
    draw(ctx, u, S) {
      const { W, v } = S, ad = S.at('advanced');
      v.board(ctx, 'lapis');
      ctx.save(); S.cam(lerp(1.4, 1.7, tween(u, 0, 2.4)), W / 2, 640);
      ringCity(ctx, S, W / 2, 500, 420, { galleys: true });
      ctx.restore();
      v.label(ctx, 'HARBOURS · CANALS · SHIPS', W / 2, 110, W / 2, 400, tween(u, ad - 0.3, ad + 0.1), { color: INK, mono: true, size: 24 });
      v.headline(ctx, '*advanced*', W / 2, 1090, 70, { at: ad - 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 18.16 "and ruled by powerful kings."
    start: 18.9, title: 'Ten Kings', trans: 'cut', source: 'Plato, Critias 113e–114c',
    draw(ctx, u, S) {
      const { k, W, v } = S, ki = S.at('kings');
      k.goldSky(ctx, 0, 0, W, S.H, S.t);
      ctx.fillStyle = '#c9a26a'; ctx.fillRect(0, 800, W, S.H - 800);
      for (let i = 0; i < 10; i++) { const kk = tween(u, -0.2 + i * 0.07, 0.1 + i * 0.07); if (kk <= 0) continue; const x = 100 + (i % 5) * 200, y = i < 5 ? 560 : 860; ctx.save(); ctx.globalAlpha = kk; k.figure(ctx, x, y, { ...KING, s: i < 5 ? 0.95 : 1.15, robe: i % 2 ? '#20408f' : '#6b2a5e', face: i % 2 ? -1 : 1 }); ctx.restore(); }
      v.label(ctx, '10 KINGS · SONS OF POSEIDON', W / 2, 110, W / 2, 280, tween(u, ki - 0.4, ki), { color: INK, mono: true, size: 26 });
    },
  },
  { // 20.54 "But something went terribly wrong."
    start: 20.5, title: 'Something Went Wrong', trans: 'whip',
    draw(ctx, u, S) {
      const { k, v } = S, wr = S.at('wrong');
      islandCity(ctx, S, { storm: tween(u, 0, 0.6) > 0.5, sun: u < 0.3 });
      k.stamp(ctx, 'TERRIBLY WRONG', S.W / 2, 940, 90, tween(u, wr - 0.2, wr + 0.1), -0.08, RED);
      void v;
    },
  },
  { // 22.80 "Plato claimed that Atlantis eventually fell out of favor with the gods"
    start: 22.7, title: 'Out of Favour with the Gods', trans: 'push', source: 'Plato, Critias 121a–c',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, go = S.at('gods');
      const g = ctx.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, '#1d2230'); g.addColorStop(1, '#5a4a58'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, S.H);
      for (let i = 0; i < 6; i++) k.cloud(ctx, 100 + i * 170, 220 + (i % 2) * 80, 2.6, i + 3, '#6a6478', '#2a2a40');
      const ek = ease.outBack(tween(u, go - 0.8, go)); if (ek > 0) { ctx.save(); ctx.translate(W / 2, 360); ctx.scale(ek, ek); ctx.beginPath(); ctx.ellipse(0, 0, 150, 70, 0, 0, TAU); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fillStyle = LAPIS; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); S.fx.rays(ctx, W / 2, 360, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.4 }); }
      ringCity(ctx, S, W / 2, 900, 360, { tilt: 0.32 });
      v.label(ctx, 'ZEUS GATHERS THE GODS (CRITIAS)', W / 2, 1100, W / 2, 470, tween(u, go + 0.1, go + 0.5), { color: RED, mono: true, size: 22 });
      void t;
    },
  },
  { // 27.04 "and was destroyed by catastrophic earthquakes and floods,"
    start: 26.8, title: 'Earthquakes and Floods', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, ea = S.at('earthquakes'), fl = S.at('floods');
      ctx.save(); S.fx.shake(ctx, u, ea, 12, 1.2);
      islandCity(ctx, S, { storm: true, quake: tween(u, ea - 0.2, ea + 0.3), cracks: tween(u, ea - 0.1, ea + 0.6), wave: tween(u, fl - 0.4, fl + 0.6) });
      ctx.restore();
      v.label(ctx, 'EARTHQUAKES', 300, 120, 400, 520, tween(u, ea - 0.1, ea + 0.3), { color: RED, mono: true, size: 28 });
      v.label(ctx, 'FLOODS', 760, 120, 300, 360, tween(u, fl - 0.1, fl + 0.3), { color: LAPIS, mono: true, size: 28 });
    },
  },
  { // 29.88 "sinking beneath the sea in a single day and night."
    start: 29.8, title: 'A Single Day and Night', trans: 'push', source: 'Plato, Timaeus 25c–d',
    draw(ctx, u, S) {
      const { W, v } = S, da = S.at('day'), ni = S.at('night');
      islandCity(ctx, S, { night: u > ni - 0.2, sink: ease.inOut(tween(u, 0.4, 3.6)) });
      const dk = tween(u, da - 0.3, ni + 0.3); if (dk > 0) { ctx.save(); ctx.translate(W / 2, 180); ctx.scale(ease.outBack(clamp(dk * 2)), ease.outBack(clamp(dk * 2))); ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fillStyle = '#f7f2e6'; ctx.fill(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 12; ctx.stroke(); ctx.save(); ctx.rotate(-Math.PI / 2 + dk * Math.PI); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 104, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#0b1330'; ctx.fill(); ctx.restore(); S.k.sun(ctx, -50, -20, 26, S.t, false); S.k.moon(ctx, 50, 30, 22); ctx.restore(); }
      v.label(ctx, '“IN A SINGLE DAY AND NIGHT”', W / 2, 360, W / 2, 300, tween(u, ni, ni + 0.4), { color: INK, mono: true, size: 24 });
    },
  },
  { // 33.52 "Since then, explorers, historians, and researchers have searched"
    start: 33.4, title: 'The Search', trans: 'zoom', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, ex = S.at('explorers'), hi = S.at('historians'), re = S.at('researchers');
      const sites = [[PILLARS, 'Pillars of Heracles', ex], [[-27.9, 38.7], 'Azores', ex + 0.3], [[-15.6, 28.1], 'Canaries', hi], [SANTORINI, 'Santorini', hi + 0.3], [[-79.3, 25.7], 'Bimini', re], [[14.4, 35.9], 'Malta', re + 0.3]];
      v.map(ctx, 0, 0, S.W, S.H, { center: [-25, 33], span: 125, style: 'piri', t: S.t, compass: false, cities: sites.map(([at, name, t0], i) => ({ at, name, k: tween(u, t0 - 0.2, t0 + 0.2), ...[{ dx: 10, dy: -40 }, { dx: -60, dy: -36 }, { dy: 36 }, { dx: 20, dy: 36 }, { dy: -36 }, { dy: 84 }][i] })) });
      v.label(ctx, 'A FEW SUGGESTED SITES', S.W / 2, 1100, S.W / 2, 1100, tween(u, re + 0.6, re + 1.0), { color: RED, mono: true, size: 24 });
    },
  },
  { // 37.60 "for clues that might reveal its location."
    start: 37.4, title: 'Clues', trans: 'push', source: 'I. Donnelly, Atlantis: The Antediluvian World (1882)',
    draw(ctx, u, S) {
      const { k, W, v } = S, lo = S.at('location');
      v.board(ctx, 'cork');
      platoClip(ctx, S, 330, 470, 520, 620, { at: 0, enter: 'none', rot: -0.05, headSize: 60, textSize: 22 });
      v.cutout(ctx, 740, 560, { w: 340, h: 480, at: 0.2, enter: 'drop', border: 8, rot: 0.05 }, c => {
        k.rect(c, -170, -240, 340, 480, '#3a2a20', INK, 3); c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(-155, -225, 310, 450);
        c.font = '900 30px Franklin'; c.fillStyle = GOLD; c.textAlign = 'center'; c.textBaseline = 'middle'; ['ATLANTIS', 'THE ANTEDILUVIAN', 'WORLD'].forEach((l, i) => c.fillText(l, 0, -170 + i * 38));
        c.save(); c.translate(0, 40); ringCity(c, S, 0, 0, 90); c.restore();
        c.font = '700 18px PlexMono'; c.fillText('I. DONNELLY · 1882', 0, 200);
      });
      const mx = lerp(200, 400, ease.inOut(tween(u, 0, 2.4))), my = 520;
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 130, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 16; ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 92, my + 92); ctx.lineTo(mx + 200, my + 200); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 28; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
      v.label(ctx, 'A BESTSELLER · 1882', 740, 940, 740, 800, tween(u, 0.6, 1.0), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'where was *it*?', W / 2, 1100, 66, { at: lo - 0.4 });
    },
  },
  { // 40.16 "Some theories connect Atlantis to the ancient Minoan civilization"
    start: 40.0, title: 'The Minoans', trans: 'zoom', source: 'Encyclopaedia Britannica ("Minoan civilization")',
    draw(ctx, u, S) {
      const { v } = S, mi = S.at('Minoan'), th = S.at('theories');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { ...v.fly([{ at: 0, center: [20, 37], span: 30 }, { at: 1.6, center: [25.2, 36.0], span: 7 }]), style: 'earth', t: S.t, compass: false, cities: [{ at: KNOSSOS, name: 'Knossos', k: tween(u, mi - 0.3, mi) }, { at: SANTORINI, name: 'Santorini', k: tween(u, mi + 0.4, mi + 0.8), dy: -36 }, { at: ATHENS, name: 'Athens', k: tween(u, th, th + 0.4) }] });
      const [cx, cy] = pr([24.9, 35.2]);
      v.circle(ctx, cx, cy, 330, 120, tween(u, mi - 0.2, mi + 0.4), RED, 8);
      v.label(ctx, 'MINOAN CRETE · BRONZE AGE', S.W / 2, 1100, cx, cy + 100, tween(u, mi + 0.1, mi + 0.5), { color: INK, mono: true, size: 24 });
    },
  },
  { // 44.70 "and the volcanic eruption of Santorini."
    start: 44.5, title: 'Thera Erupts', trans: 'cut', source: 'Encyclopaedia Britannica ("Thera")',
    draw(ctx, u, S) {
      const { v } = S, er = S.at('eruption');
      ctx.save(); S.fx.shake(ctx, u, er, 10, 0.8);
      volcano(ctx, S, tween(u, er - 0.6, er + 0.6));
      ctx.restore();
      v.label(ctx, 'THERA (SANTORINI) · c. 1600 BC', S.W / 2, 1100, S.W / 2, 400, tween(u, er, er + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 47.36 "But here's the mystery..."
    start: 47.2, title: 'The Mystery', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, my = S.at('mystery…');
      v.board(ctx, 'kraft');
      ringCity(ctx, S, W / 2, 480, 300, { ghost: true, ghostColor: INK });
      ctx.save(); ctx.font = '700 300px Garamond'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = tween(u, my - 0.3, my + 0.2); ctx.fillText('?', W / 2, 500 + Math.sin(S.t * 3) * 10); ctx.restore();
      v.headline(ctx, 'the *mystery*', W / 2, 1000, 80, { at: my - 0.3 });
    },
  },
  { // 48.54 "Was Atlantis based on a real civilization destroyed by nature,"
    start: 49.4, title: 'A Real Disaster?', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, re = S.at('real'), na = S.at('nature,');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 470, { w: 700, h: 560, at: 0, enter: 'drop', border: 12, rot: -0.02 }, c => { c.save(); c.beginPath(); c.rect(-350, -280, 700, 560); c.clip(); c.translate(-350, -280); c.scale(0.7, 0.475); volcano(c, S, 1); c.restore(); });
      v.headline(ctx, 'a *real* disaster?', W / 2, 900, 80, { at: re - 0.3 });
      v.label(ctx, 'DESTROYED BY NATURE?', W / 2, 1080, W / 2, 760, tween(u, na - 0.3, na + 0.1), { color: RED, mono: true, size: 26 });
    },
  },
  { // 53.78 "or was it simply a fictional story created by Plato?"
    start: 53.6, title: 'Or a Story by Plato?', trans: 'push', source: 'Encyclopaedia Britannica ("Atlantis")',
    draw(ctx, u, S) {
      const { k, W, v } = S, fi = S.at('fictional'), pl = S.at('Plato?');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 470, { w: 640, h: 600, at: 0, enter: 'drop', border: 12, rot: 0.02 }, c => {
        c.fillStyle = '#e9d9b0'; c.fillRect(-320, -300, 640, 600);
        k.figure(c, -120, 280, { ...PLATO, s: 1.7, armF: [-0.5 + Math.sin(S.t * 6) * 0.15, 0.6], look: 0.5 });
        k.rect(c, 20, 60, 260, 170, '#f3e6c4', INK, 2); c.strokeStyle = 'rgba(29,26,23,0.5)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const w = 200 * clamp(tween(u, 0.3 + i * 0.4, 0.7 + i * 0.4)); c.beginPath(); c.moveTo(50, 95 + i * 28); c.lineTo(50 + w, 95 + i * 28); c.stroke(); }
      });
      v.headline(ctx, 'a story by *Plato*?', W / 2, 900, 80, { at: pl - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
      v.label(ctx, 'A MORAL TALE? (MANY SCHOLARS)', W / 2, 1080, W / 2, 770, tween(u, fi, fi + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 56.66 "To this day, no confirmed archaeological evidence"
    start: 56.5, title: 'No Confirmed Evidence', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ev = S.at('evidence');
      trench(ctx, S);
      k.stamp(ctx, 'NO CONFIRMED EVIDENCE', W / 2, 220, 70, tween(u, ev - 0.2, ev + 0.1), -0.06, RED);
    },
  },
  { // 60.40 "has proven Atlantis existed."
    start: 60.6, title: 'Existed?', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, ex = S.at('existed.');
      v.board(ctx, 'lapis');
      ringCity(ctx, S, W / 2, 480, 380, { ghost: true });
      ctx.save(); ctx.font = '700 260px Garamond'; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = tween(u, ex - 0.4, ex); ctx.fillText('?', W / 2, 500); ctx.restore();
      v.headline(ctx, 'did it *exist*?', W / 2, 1000, 80, { at: ex - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 62.46 "And its legend continues to capture the world's imagination."
    start: 63.2, title: 'The Legend Lives On', trans: 'marble',
    draw(ctx, u, S) {
      const { W, v } = S, im = S.at('imagination.');
      v.board(ctx, 'space');
      v.globe(ctx, W / 2, 480, 340, { rotate: [-20 + S.t * 8, 30], style: 'earth' });
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + S.t * 0.4, r = 400 + Math.sin(S.t * 2 + i) * 20; S.k.star(ctx, W / 2 + Math.cos(a) * r, 480 + Math.sin(a) * r * 0.9, 10 + (i % 3) * 4, 0.6 + 0.4 * Math.sin(S.t * 4 + i)); }
      v.headline(ctx, 'the world’s *imagination*', W / 2, 1000, 70, { at: im - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 67.06 "Every legend has a beginning."
    start: 66.9, title: 'How It Started', trans: 'swipe', still: true,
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
        c => { c.fillStyle = LAPIS; c.fillRect(-100, -105, 200, 210); ringCity(c, S, 0, 0, 80); },
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.18); islandCity(c, S, { night: true }); c.restore(); },
        c => { c.save(); c.translate(-100, -105); c.scale(0.2, 0.18); volcano(c, S, 1); c.restore(); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 230 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'waves', gain: 0.35 }, { t: 0.4, type: 'chime', gain: 0.3 }, { t: 1.1, type: 'marker', gain: 0.35 },
  { t: 2.45, type: 'rumble', gain: 0.4 }, { t: 3.2, type: 'waves', gain: 0.45 }, { t: 4.3, type: 'bubble', gain: 0.35 },
  { t: 5.15, type: 'swish', gain: 0.35 }, { t: 5.4, type: 'counter', gain: 0.45 }, { t: 6.5, type: 'pin', gain: 0.35 },
  { t: 7.25, type: 'paper', gain: 0.4 }, { t: 7.7, type: 'pin', gain: 0.35 }, { t: 9.1, type: 'pen', gain: 0.3 },
  { t: 10.35, type: 'slam', gain: 0.4 }, { t: 11.9, type: 'marker', gain: 0.4 },
  { t: 13.35, type: 'zoom', gain: 0.3 }, { t: 13.8, type: 'pop', gain: 0.3 }, { t: 14.2, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 14.6, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 15.5, type: 'coins', gain: 0.4 },
  { t: 16.65, type: 'swish', gain: 0.3 }, { t: 17.1, type: 'sparkle', gain: 0.35 },
  { t: 18.95, type: 'gong', gain: 0.35 }, { t: 19.3, type: 'pin', gain: 0.3 },
  { t: 20.55, type: 'thunder', gain: 0.45 }, { t: 21.7, type: 'stamp', gain: 0.55 },
  { t: 22.75, type: 'wind', gain: 0.4 }, { t: 25.3, type: 'boom', gain: 0.45 }, { t: 26.2, type: 'pin', gain: 0.3 },
  { t: 26.85, type: 'thunder', gain: 0.4 }, { t: 28.4, type: 'rumble', gain: 0.6 }, { t: 28.5, type: 'crack', gain: 0.5 }, { t: 29.3, type: 'waves', gain: 0.55 },
  { t: 29.85, type: 'waves', gain: 0.4 }, { t: 31.0, type: 'bubble', gain: 0.4 }, { t: 32.3, type: 'chime', gain: 0.3 },
  { t: 33.45, type: 'zoom', gain: 0.3 }, { t: 34.2, type: 'pin', gain: 0.3 }, { t: 34.5, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 35.2, type: 'pin', gain: 0.3, pitch: 1.3 }, { t: 35.5, type: 'pin', gain: 0.3, pitch: 1.4 }, { t: 36.0, type: 'pin', gain: 0.3, pitch: 1.5 }, { t: 36.4, type: 'pin', gain: 0.3, pitch: 1.6 },
  { t: 37.45, type: 'paper', gain: 0.4 }, { t: 37.7, type: 'slide', gain: 0.3 },
  { t: 40.05, type: 'zoom', gain: 0.3 }, { t: 42.7, type: 'marker', gain: 0.4 }, { t: 43.4, type: 'pin', gain: 0.3 },
  { t: 44.55, type: 'rumble', gain: 0.5 }, { t: 45.2, type: 'boom', gain: 0.6 },
  { t: 47.25, type: 'swish', gain: 0.35 }, { t: 47.9, type: 'reverse', gain: 0.35 },
  { t: 49.45, type: 'paper', gain: 0.35 }, { t: 50.4, type: 'pin', gain: 0.3 }, { t: 52.2, type: 'marker', gain: 0.35 },
  { t: 53.65, type: 'paper', gain: 0.35 }, { t: 54.0, type: 'pen', gain: 0.35 }, { t: 55.6, type: 'pin', gain: 0.3 },
  { t: 56.55, type: 'scratch', gain: 0.3 }, { t: 57.2, type: 'scan', gain: 0.25 }, { t: 59.7, type: 'stamp', gain: 0.6 },
  { t: 60.65, type: 'swish', gain: 0.3 }, { t: 61.6, type: 'reverse', gain: 0.3 },
  { t: 63.25, type: 'chime', gain: 0.35 }, { t: 64.6, type: 'sparkle', gain: 0.35 },
  { t: 67.1, type: 'strum', gain: 0.45 }, { t: 67.9, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 80, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 5.1, mood: 'intro' }, { from: 5.1, to: 20.5, mood: 'groove' }, { from: 20.5, to: 33.4, mood: 'tense' },
    { from: 33.4, to: 47.2, mood: 'drive' }, { from: 47.2, to: 60.6, mood: 'tense' }, { from: 60.6, to: 66.9, mood: 'triumph' },
    { from: 66.9, to: 71.3, mood: 'end' },
  ],
};
