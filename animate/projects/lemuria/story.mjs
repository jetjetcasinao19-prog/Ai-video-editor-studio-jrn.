// "Lemuria — The Continent That Never Was" — OTTOMAN VOX: a lost continent in
// the Indian Ocean, where the idea came from (Philip Sclater's 1864 land
// bridge between India and Madagascar, named after the lemurs), how plate
// tectonics explained the same puzzle (India drifted away from Madagascar),
// and how the idea lived on as a legend.
// The sunken land is always labelled as a claim or a legend on screen.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Philip Lutley Sclater (1829–1913), zoologist. "The Mammals of Madagascar",
//   The Quarterly Journal of Science (1864): lemurs and their relatives live in
//   Madagascar and India, so he proposed a large sunken land joining them and
//   named it Lemuria, after the lemurs. Lorises (India, Sri Lanka) are lemur
//   relatives.
// - Alfred Wegener proposed continental drift in 1912; plate tectonics was
//   accepted in the 1960s. Plates move a few centimetres a year.
// - India and Madagascar were joined (part of Gondwana) and split about
//   88 million years ago; India then drifted north into Asia. The drift map is
//   schematic ("roughly").
// - Helena P. Blavatsky, The Secret Doctrine (1888), made Lemuria the home of an
//   ancient race; Frederick S. Oliver, A Dweller on Two Planets (1905), helped
//   start the Mount Shasta Lemurian legend.
// - The Indian Ocean floor is thin oceanic crust (basalt), not a sunken
//   continent. Small continental fragments do exist: the granite Seychelles,
//   and "Mauritia" under Mauritius (Ashwal et al., Nature Communications, 2017).
// Sources: Sclater (1864); USGS "This Dynamic Earth"; Ashwal et al. (2017);
// Ramaswamy, The Lost Land of Lemuria (2004).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Lemuria: The Lost Continent That Never Was',
  slug: 'lemuria-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 75.5,
  voice: 'voice.mp3',
  seed: 1864,
  captionChars: 18,
  hook: { text: 'A LOST *CONTINENT*?', label: 'THE LEGEND OF LEMURIA', until: 3.4, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 73.0 },
  freezes: [{ t: 59.0, dur: 0.6, label: 'NO EVIDENCE.', y: 0.24 }],
};

// ---------- the cast ----------
const SCLATER = { robe: '#2a2a30', inner: '#f7eed6', sash: '#6a5a48', beard: 'short', beardColor: '#5a4a3a' };
const SCHOLAR = { robe: '#20408f', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#8a7a6a' };
const SCHOLAR2 = { robe: '#6b2a5e', inner: '#f7eed6', sash: '#c4371f', hat: 'fez', hatColor: '#c4371f', beard: 'short', beardColor: '#3a2a20' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17';
// The imagined land bridge between Madagascar and India (a rough belt).
const BRIDGE = [[48, -16], [49, -13], [52, -8], [56, -4], [63, 0], [70, 4], [74, 9], [77, 8], [73, 1], [64, -5], [57, -11], [51, -18], [48, -22]];

// ---------- props drawn for this story ----------
// A book cover cut-out (title, author and year, a small picture).
function cover(c, S, w, h, col, title, by, art) {
  const { k } = S;
  k.rect(c, -w / 2, -h / 2, w, h, col, INK, 3); c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  c.font = S.v.FONT.head(26); c.fillStyle = col === '#f3e6c4' ? INK : CREAM; c.textAlign = 'center'; c.textBaseline = 'middle';
  title.split('\n').forEach((l, i) => c.fillText(l, 0, -h / 2 + 50 + i * 30));
  c.save(); c.translate(0, 40); art(c); c.restore();
  c.font = S.v.FONT.mono(16); c.fillText(by, 0, h / 2 - 34);
}

// The imagined Lemuria as a ghost land on a map projection pr: hatched, dashed
// outline. k fades it in; o.sink lowers it under ripples.
function landBridge(ctx, pr, k, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k) * (1 - 0.7 * clamp(o.sink || 0));
  ctx.beginPath(); BRIDGE.forEach((p, i) => { const [x, y] = pr(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
  ctx.fillStyle = o.color || 'rgba(214,176,106,0.75)'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(110,81,12,0.45)'; ctx.lineWidth = 3; for (let i = -40; i < 60; i++) { ctx.beginPath(); ctx.moveTo(i * 24, 0); ctx.lineTo(i * 24 + 700, 1100); ctx.stroke(); } ctx.restore();
  ctx.setLineDash([14, 10]); ctx.strokeStyle = o.line || RED; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
// The Indian Ocean with India moved back in time: f = 1 → about 88 million
// years ago (beside Madagascar, roughly), f = 0 → today. Returns { pr, india }.
function driftMap(ctx, S, x, y, w, h, f, o = {}) {
  const { v } = S, pr = v.projection(x, y, w, h, o.center || [62, -2], o.span || 80);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const sea = ctx.createLinearGradient(0, y, 0, y + h); sea.addColorStop(0, '#2a5aa8'); sea.addColorStop(1, '#1a3a80'); ctx.fillStyle = sea; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; for (let g = -60; g <= 60; g += 15) { const [, gy] = pr([0, g]); ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  const ind = new Set(['India', 'Sri Lanka']), ff = ease.inOut(clamp(f)), cen = [79, 22], dx = -22 * ff, dy = -33 * ff, rot = 0;
  const shape = (c, move) => { ctx.beginPath(); for (const poly of c.polys) for (const ring of poly) { ring.forEach(([lon, lat], i) => { let p = [lon, lat]; if (move) { const L = lon - cen[0], A = lat - cen[1], cr = Math.cos(rot), sr = Math.sin(rot); p = [cen[0] + L * cr - A * sr + dx, cen[1] + L * sr + A * cr + dy]; } const [px, py] = pr(p); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.closePath(); } };
  for (const c of v.atlas('110m')) { if (ind.has(c.name)) continue; shape(c, false); ctx.fillStyle = c.name === 'Madagascar' ? (o.mada || '#7fb069') : '#efe2c0'; ctx.fill(); ctx.strokeStyle = 'rgba(29,26,23,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  for (const c of v.atlas('110m')) if (ind.has(c.name)) { shape(c, true); ctx.fillStyle = o.india || '#e8a33a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
  return { pr, india: pr([cen[0] + dx, cen[1] + dy]), mada: pr([46.8, -19]) };
}
// A sea painting with an island city sinking (sink 0 → 1). night, glow.
function sunkenLand(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, sea = o.sea ?? 640, sink = clamp(o.sink || 0);
  if (o.night) { k.nightSky(ctx, 0, 0, W, sea + 20, t); k.moon(ctx, 760, 150, 50); for (let i = 0; i < 30; i++) k.star(ctx, (i * 197) % W, (i * 89) % (sea - 150), 3 + (i % 3) * 2, 0.5 + 0.4 * Math.sin(t * 3 + i)); }
  else k.goldSky(ctx, 0, 0, W, sea + 20, t);
  const iy = sea + sink * 470, hy = x => { const q = (x - 100) / 740; return iy + 40 - 600 * q * (1 - q); };
  ctx.beginPath(); ctx.moveTo(100, iy + 40); ctx.quadraticCurveTo(470, iy - 260, 840, iy + 40); ctx.closePath(); ctx.fillStyle = '#c9b98a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  // stepped temple in the middle
  const ty = hy(470);
  for (let i = 0; i < 4; i++) k.rect(ctx, 470 - 110 + i * 25, ty - (i + 1) * 40, 220 - i * 50, 40, i % 2 ? '#e9d9b0' : '#d6b06a', INK, 2);
  if (o.glow) { ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3); const g = ctx.createRadialGradient(470, ty - 190, 0, 470, ty - 190, 120); g.addColorStop(0, 'rgba(255,243,196,0.9)'); g.addColorStop(1, 'rgba(255,243,196,0)'); ctx.fillStyle = g; ctx.fillRect(350, ty - 310, 240, 240); ctx.restore(); }
  k.circle(ctx, 470, ty - 175, 14, GOLD, INK, 2);
  k.dome(ctx, 300, hy(300), 46, '#3f68bd'); k.dome(ctx, 640, hy(640), 52, '#c4371f'); k.dome(ctx, 720, hy(720), 34, '#20408f');
  k.cypress(ctx, 220, hy(220), 110, t, 1); k.cypress(ctx, 380, hy(380), 140, t, 2); k.cypress(ctx, 565, hy(565), 120, t, 3);
  k.waves(ctx, 0, sea, W, S.H - sea, t, '#20408f', '#3f68bd', 12, 26);
  if (o.galley) { ctx.save(); ctx.translate(lerp(80, 300, (t * 0.05) % 1), sea + 70); ctx.scale(0.35, 0.35); k.galley(ctx, 0, 0, 1, t); ctx.restore(); }
}
// A ring-tailed lemur (tail = true) or a slender loris (tail = false), sitting.
function lemur(c, S, o = {}) {
  const t = S.t, loris = o.loris, fur = loris ? '#9a7450' : '#a39d93', light = loris ? '#d8c0a0' : '#eeeae2';
  c.save(); c.lineCap = 'round';
  if (!loris) for (let i = 0; i < 12; i++) { const p = s => [70 + Math.sin(s * 3 + t * 1.5) * 40 * s, 70 - 260 * s]; const [x0, y0] = p(i / 12), [x1, y1] = p((i + 1) / 12); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = i % 2 ? '#1d1a17' : '#f7f2e6'; c.lineWidth = 24; c.stroke(); }
  c.beginPath(); c.ellipse(0, 30, 62, 82, 0, 0, TAU); c.fillStyle = fur; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.ellipse(0, 40, 34, 56, 0, 0, TAU); c.fillStyle = light; c.fill();
  for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(sg * 42, -112, 16, 20, sg * 0.4, 0, TAU); c.fillStyle = fur; c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(0, -78, 52, 46, 0, 0, TAU); c.fillStyle = loris ? fur : light; c.fill(); c.stroke();
  if (!loris) { c.beginPath(); c.moveTo(0, -60); c.lineTo(-10, -40); c.lineTo(10, -40); c.closePath(); c.fillStyle = INK; c.fill(); }
  const blink = (Math.sin(t * 1.3) > 0.97) ? 0.15 : 1;
  for (const sg of [-1, 1]) {
    c.beginPath(); c.ellipse(sg * 22, -84, 20, 22, 0, 0, TAU); c.fillStyle = loris ? '#4a3020' : INK; c.fill();
    c.beginPath(); c.ellipse(sg * 22, -84, 13, 14 * blink, 0, 0, TAU); c.fillStyle = loris ? '#e8c07a' : '#e8a33a'; c.fill();
    c.beginPath(); c.arc(sg * 22, -84, 6 * blink, 0, TAU); c.fillStyle = INK; c.fill();
  }
  if (loris) { c.beginPath(); c.moveTo(0, -118); c.lineTo(0, -60); c.strokeStyle = '#f7f2e6'; c.lineWidth = 6; c.stroke(); c.beginPath(); c.arc(0, -56, 6, 0, TAU); c.fillStyle = INK; c.fill(); }
  c.restore();
}
// Two plates pulling apart over the mantle (sep 0 → 1), a ridge of magma.
function plates(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, sep = clamp(o.sep ?? 0), gap = 30 + sep * 120, sh = sep * 90;
  const sky = ctx.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, '#9cc6e0'); sky.addColorStop(1, '#e8f4fb'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 420);
  const m = ctx.createLinearGradient(0, 560, 0, 1060); m.addColorStop(0, '#f0a83a'); m.addColorStop(1, '#c4371f'); ctx.fillStyle = m; ctx.fillRect(0, 540, W, S.H - 540);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 5;
  for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 120 + i * 90, s = t * 0.8 * sg; ctx.beginPath(); ctx.ellipse(470 + sg * 230, 820, r * 1.3, r * 0.8, 0, s, s + 1.4); ctx.stroke(); }
  ctx.fillStyle = '#3f68bd'; ctx.fillRect(0, 380, W, 60);
  for (const sg of [-1, 1]) {
    const x0 = sg < 0 ? -40 - sh : 470 + gap / 2 + sh, x1 = sg < 0 ? 470 - gap / 2 - sh : W + 40 + sh;
    k.rect(ctx, x0, 440, x1 - x0, 110, '#6a5a48', INK, 3);
    for (let j = 1; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x0, 440 + j * 36); ctx.lineTo(x1, 440 + j * 36); ctx.strokeStyle = 'rgba(29,26,23,0.3)'; ctx.lineWidth = 2; ctx.stroke(); }
    const cx = sg < 0 ? x0 + 220 : x1 - 220;
    ctx.beginPath(); ctx.moveTo(cx - 200, 440); ctx.quadraticCurveTo(cx, 300, cx + 200, 440); ctx.closePath(); ctx.fillStyle = '#7fb069'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    k.cypress(ctx, cx - 60, 395, 70, t, 2 + sg); k.dome(ctx, cx + 50, 385, 24, sg < 0 ? '#c4371f' : '#20408f');
  }
  ctx.beginPath(); ctx.moveTo(470 - gap / 2 - sh, 560); ctx.lineTo(470, 430 - 20 * Math.sin(t * 4)); ctx.lineTo(470 + gap / 2 + sh, 560); ctx.closePath(); ctx.fillStyle = '#ff7a2a'; ctx.fill();
}
// The ocean floor in cross-section: thick granite continent at the left, thin
// basalt ocean crust under the sea.
function seafloor(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W;
  ctx.fillStyle = '#9cc6e0'; ctx.fillRect(0, 0, W, 240);
  k.waves(ctx, 300, 240, W - 300, 440, t, '#20408f', '#3f68bd', 10, 22);
  const m = ctx.createLinearGradient(0, 760, 0, 1060); m.addColorStop(0, '#d8632a'); m.addColorStop(1, '#a8341a'); ctx.fillStyle = m; ctx.fillRect(0, 740, W, S.H - 740);
  ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(260, 200); ctx.quadraticCurveTo(300, 420, 360, 680); ctx.lineTo(360, 760); ctx.lineTo(260, 980); ctx.lineTo(0, 980); ctx.closePath(); ctx.fillStyle = '#d8cdb4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? 'rgba(196,55,31,0.35)' : 'rgba(29,26,23,0.3)'; ctx.fillRect((i * 53) % 280 + 10, 240 + ((i * 97) % 700), 6, 6); }
  ctx.fillStyle = '#3a3a40'; ctx.fillRect(300, 680, W - 300, 70);
  for (let x = 320; x < W; x += 34) { ctx.beginPath(); ctx.ellipse(x, 684, 18, 10, 0, Math.PI, TAU); ctx.fillStyle = '#4a4a52'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(300, 680, W - 300, 70);
  k.cypress(ctx, 80, 200, 90, t, 1); k.dome(ctx, 180, 200, 30, '#3f68bd');
}
// The 1864 article as a clipping.
function sclaterClip(ctx, S, x, y, w, h, o = {}) {
  S.v.clipping(ctx, x, y, w, h, { kind: 'news', masthead: 'The Quarterly Journal of Science', date: 'LONDON · 1864', headline: '“The Mammals\nof Madagascar”', lines: ['P. L. Sclater: a sunken land once', 'joined Madagascar and India.', 'He named it after the lemurs:', 'LEMURIA.'], hiLine: 3, hiK: o.hiK ?? 1, rot: o.rot ?? -0.02, at: o.at ?? 0, enter: o.enter || 'slap', headSize: o.headSize || 56, textSize: o.textSize || 30 });
}

const INDIAN = [62, -5];
const mapLand = (S, ctx, o = {}) => S.v.map(ctx, 0, 0, S.W, S.H, { center: o.center || INDIAN, span: o.span || 70, style: o.style || 'piri', t: S.t, ...o });

export const scenes = [
  { // 0.28 "What if an entire continent once existed in the Indian Ocean"
    start: 0, title: 'A Lost Continent?',
    draw(ctx, u, S) {
      const { v } = S, co = S.at('continent');
      ctx.save(); S.cam(lerp(1.35, 1.1, ease.inOut(tween(u, 0, 2.4))), 470, 420);
      const pr = mapLand(S, ctx, { compass: false });
      landBridge(ctx, pr, tween(u, 0, co + 0.3));
      ctx.restore();
      v.label(ctx, 'A LOST CONTINENT?', 470, 90, 470, 330, tween(u, co, co + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.72 "in the Indian Ocean,"
    start: 2.4, title: 'The Indian Ocean', trans: 'cut', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, oc = S.at('Ocean');
      v.board(ctx, 'space');
      v.globe(ctx, W / 2, 480, 400, { ...v.fly([{ at: 0, rotate: [10, 25] }, { at: 1.6, rotate: [70, -12] }]), style: 'earth', labels: [{ at: [75, -15], text: 'INDIAN OCEAN', k: tween(u, oc - 1.2, oc - 0.8), size: 30, color: CREAM }] });
      v.headline(ctx, 'the *Indian Ocean*', W / 2, 960, 70, { at: oc - 1.1, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 4.48 "but disappeared beneath the waves?"
    start: 4.45, title: 'Beneath the Waves', trans: 'zoom',
    draw(ctx, u, S) {
      const { v } = S, wa = S.at('waves');
      sunkenLand(ctx, S, { sink: 0.85 * ease.inOut(tween(u, 0.3, 2.3)), galley: true });
      v.label(ctx, 'GONE?', 700, 160, 470, 560, tween(u, wa - 0.2, wa + 0.2), { color: RED, mono: true, size: 30 });
    },
  },
  { // 6.86 "This is the story of Lemuria."
    start: 6.8, title: 'Lemuria', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, le = S.at('Lemuria');
      v.board(ctx, 'kraft');
      v.unfold(ctx, 70, 120, 800, 620, ease.outCubic(tween(u, 0, 0.9)), c => { const pr = S.v.map(c, 70, 120, 800, 620, { center: INDIAN, span: 70, style: 'piri', t: S.t, compass: false }); landBridge(c, pr, 1); });
      k.stamp(ctx, 'LEMURIA', W / 2, 860, 130, tween(u, le - 0.3, le), -0.06, RED);
    },
  },
  { // 9.18 "But how did it start?"
    start: 9.1, title: 'How Did It Start?', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, st = S.at('start');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 420, { w: 580, h: 580, at: 0, enter: 'pop', border: 12, rot: -0.03 }, c => { c.fillStyle = '#e9d9b0'; c.fillRect(-290, -290, 580, 580); c.save(); c.rotate(Math.sin(S.t * 2) * 0.15); v.compass(c, 0, 20, 200, { t: S.t }); c.restore(); });
      v.headline(ctx, 'how did it *start*?', W / 2, 900, 80, { at: st - 0.5 });
    },
  },
  { // 10.84 "In 1864,"
    start: 10.8, title: '1864', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S;
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 430, 1800, 1864, tween(u, 0, 0.8), { size: 230, comma: false, label: 'LONDON' });
      v.timeline(ctx, 70, 820, 800, 1800, 1900, tween(u, 0, 0.6), [{ y: 1864, text: 'the idea', k: tween(u, 0.6, 1.0) }], { step: 20 });
    },
  },
  { // 12.72 "zoologist Philip Sclater proposed a sunken land"
    start: 12.6, title: 'Philip Sclater', trans: 'push',
    draw(ctx, u, S) {
      const { k, v } = S, zo = S.at('zoologist'), pro = S.at('proposed');
      v.board(ctx, 'slate');
      v.photo(ctx, 330, 480, 440, 620, { rot: -0.03, at: 0, enter: 'drop', caption: 'Philip L. Sclater (1829–1913)', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h + 120, { ...SCLATER, s: 2.3, armF: [-1.0, 0.5], look: 0.2 });
      });
      v.label(ctx, 'ZOOLOGIST', 740, 420, 480, 400, tween(u, zo - 0.1, zo + 0.3), { color: RED, mono: true, size: 28 });
      v.cutout(ctx, 730, 760, { w: 300, h: 340, at: pro - 0.2, enter: 'up', border: 10, rot: 0.05 }, c => { c.fillStyle = '#efe4ca'; c.fillRect(-150, -170, 300, 340); c.save(); c.translate(0, 40); c.scale(0.95, 0.95); lemur(c, S); c.restore(); });
    },
  },
  { // 15.62 "bridge between India and Madagascar"
    start: 15.9, title: 'A Land Bridge', trans: 'zoom', source: 'Sclater (1864)',
    draw(ctx, u, S) {
      const { v } = S, br = S.at('bridge'), ind = S.at('India'), ma = S.at('Madagascar');
      const pr = mapLand(S, ctx, { style: 'atlas', highlight: { India: { color: '#e8a33a', k: tween(u, ind - 0.2, ind + 0.2) }, Madagascar: { color: '#7fb069', k: tween(u, ma - 0.2, ma + 0.2) } } });
      landBridge(ctx, pr, tween(u, br - 0.4, br + 0.6));
      const [ix, iy] = pr([78, 20]), [mx, my] = pr([46.8, -19]);
      v.label(ctx, 'INDIA', ix + 60, iy - 120, ix, iy, tween(u, ind, ind + 0.4), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'MADAGASCAR', mx + 40, my + 170, mx, my, tween(u, ma, ma + 0.4), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'A SUNKEN LAND BRIDGE?', 520, 560, ...pr([62, -3]), tween(u, br, br + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 18.26 "to explain similarities between certain animal species."
    start: 18.2, title: 'Similar Animals', trans: 'push', source: 'Sclater (1864)',
    draw(ctx, u, S) {
      const { W, v } = S, si = S.at('similarities'), sp = S.at('species');
      v.board(ctx, 'cork');
      v.cutout(ctx, 250, 450, { w: 360, h: 460, at: 0, enter: 'drop', border: 12, rot: -0.04 }, c => { c.fillStyle = '#c8dcae'; c.fillRect(-180, -230, 360, 460); c.save(); c.translate(-10, 60); lemur(c, S); c.restore(); });
      v.cutout(ctx, 690, 450, { w: 360, h: 460, at: si - 0.6, enter: 'drop', border: 12, rot: 0.04 }, c => { c.fillStyle = '#ecd39a'; c.fillRect(-180, -230, 360, 460); c.save(); c.translate(0, 60); lemur(c, S, { loris: true }); c.restore(); c.beginPath(); c.moveTo(-180, 150); c.quadraticCurveTo(0, 120, 180, 170); c.strokeStyle = '#5a3a20'; c.lineWidth = 16; c.stroke(); });
      v.label(ctx, 'MADAGASCAR · LEMUR', 250, 770, 250, 660, tween(u, 0.3, 0.7), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'INDIA · LORIS', 690, 770, 690, 660, tween(u, si, si + 0.4), { color: INK, mono: true, size: 22 });
      v.headline(ctx, '*related* animals', W / 2, 950, 70, { at: sp - 0.6 });
      if (u > si + 0.3) { ctx.save(); ctx.font = '900 110px Franklin'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = clamp((u - si - 0.3) * 3); ctx.fillText('≈', W / 2, 450); ctx.restore(); }
    },
  },
  { // 22.24 "He called it Lemuria."
    start: 21.9, title: 'He Called It Lemuria', trans: 'cut', source: 'P. L. Sclater, Quarterly Journal of Science (1864)',
    draw(ctx, u, S) {
      const { W, v } = S, le = S.at('Lemuria');
      v.board(ctx, 'cream');
      sclaterClip(ctx, S, W / 2, 470, 760, 820, { hiK: tween(u, le - 0.4, le + 0.2) });
    },
  },
  { // 24.24 "At the time, scientists didn't yet understand"
    start: 24.1, title: 'At the Time', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, un = S.at('understand');
      k.goldSky(ctx, 0, 0, W, S.H, t);
      ctx.fillStyle = '#c9a26a'; ctx.fillRect(0, 760, W, S.H - 760);
      k.rect(ctx, 290, 640, 360, 30, '#8a5a34', INK, 2); k.rect(ctx, 320, 670, 20, 100, '#8a5a34', INK, 2); k.rect(ctx, 600, 670, 20, 100, '#8a5a34', INK, 2);
      v.globe(ctx, W / 2, 470, 150, { rotate: [20 + t * 20, 15], style: 'piri', ring: true });
      k.figure(ctx, 190, 770, { ...SCHOLAR, s: 1.25, armF: [-1.2, 0.4], look: 0.4 });
      k.figure(ctx, 750, 770, { ...SCHOLAR2, s: 1.25, face: -1, armF: [-0.6, 0.8], look: 0.4 });
      for (let i = 0; i < 3; i++) { const qk = tween(u, un - 0.6 + i * 0.25, un - 0.2 + i * 0.25); if (qk <= 0) continue; ctx.save(); ctx.globalAlpha = clamp(qk * 2); ctx.font = '700 120px Garamond'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.fillText('?', [190, 470, 750][i], [350, 210, 350][i] + Math.sin(t * 3 + i) * 14); ctx.restore(); }
    },
  },
  { // 26.54 "how continents moved across Earth's surface."
    start: 26.4, title: 'How Do Continents Move?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, mo = S.at('moved');
      v.board(ctx, 'grid');
      const pr = v.map(ctx, 20, 140, 900, 620, { center: [20, 10], span: 340, style: 'vox', t: S.t, graticule: true });
      [[-100, 45], [-60, -12], [20, 5], [90, 50], [134, -25], [78, 21], [47, -19]].forEach(([lon, lat], i) => { const pk = tween(u, mo - 0.8 + i * 0.1, mo - 0.6 + i * 0.1); if (pk > 0) { const [x, y] = pr([lon, lat]); v.pin(ctx, x, y - 30 * (1 - ease.outBack(pk)), RED, 14); } });
      v.headline(ctx, 'continents *move*?', W / 2, 900, 80, { at: mo - 0.3 });
    },
  },
  { // 29.28 "But decades later,"
    start: 29.2, title: 'Decades Later', trans: 'whip', source: 'Wegener (1912); plate tectonics (1960s)',
    draw(ctx, u, S) {
      const { W, v } = S, de = S.at('decades'), la = S.at('later');
      v.board(ctx, 'cream');
      v.timeline(ctx, 60, 520, 820, 1850, 1980, 1, [
        { y: 1864, text: 'Sclater', k: 1 }, { y: 1912, text: 'Wegener', k: tween(u, de - 0.1, de + 0.3) }, { y: 1965, text: 'Plates', k: tween(u, la - 0.1, la + 0.3) },
      ], { step: 50, fmt: y => y === 1965 ? '1960s' : String(y) });
      v.headline(ctx, 'decades *later*', W / 2, 260, 80, { at: de - 0.3 });
    },
  },
  { // 31.00 "the theory of plate tectonics changed everything."
    start: 30.85, title: 'Plate Tectonics', trans: 'zoom', source: 'USGS, This Dynamic Earth',
    draw(ctx, u, S) {
      const { W, v } = S, te = S.at('tectonics'), ev = S.at('everything');
      plates(ctx, S, { sep: ease.inOut(tween(u, 0.2, 3.0)) });
      v.arrow(ctx, 380, 300, 160, 300, tween(u, te - 0.2, te + 0.3), RED, 12, 0);
      v.arrow(ctx, 560, 300, 780, 300, tween(u, te - 0.2, te + 0.3), RED, 12, 0);
      v.label(ctx, 'MAGMA RISES · PLATES SPREAD', 470, 640, 470, 500, tween(u, ev - 0.4, ev), { color: INK, mono: true, size: 24 });
      v.headline(ctx, 'plate *tectonics*', W / 2, 140, 76, { at: te - 0.5 });
    },
  },
  { // 34.28 "Scientists discovered that continents move"
    start: 33.9, title: 'India Beside Madagascar', trans: 'push', source: 'USGS (schematic, roughly)',
    draw(ctx, u, S) {
      const { W, v } = S;
      const m = driftMap(ctx, S, 0, 0, S.W, S.H, 1);
      v.label(ctx, 'INDIA', m.india[0] + 120, m.india[1] - 160, ...m.india, tween(u, 0.4, 0.8), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'MADAGASCAR', m.mada[0] - 60, m.mada[1] + 230, ...m.mada, tween(u, 0.6, 1.0), { color: INK, mono: true, size: 28 });
      v.headline(ctx, '~88 million years *ago*', W / 2, 120, 64, { at: 0.2 });
    },
  },
  { // 36.30 "slowly over millions of years,"
    start: 36.2, title: 'India Drifts North', trans: 'cut', source: 'USGS (schematic, roughly)',
    draw(ctx, u, S) {
      const { v } = S, f = 1 - tween(u, 0.1, 2.3, ease.linear);
      const m = driftMap(ctx, S, 0, 0, S.W, S.H, f);
      v.counter(ctx, 470, 130, 88, 0, tween(u, 0.1, 2.3, ease.linear), { size: 100, suffix: ' M', label: 'million years ago' });
      v.label(ctx, 'A FEW CM A YEAR', 700, 860, ...m.india, tween(u, 0.6, 1.0), { color: RED, mono: true, size: 26 });
    },
  },
  { // 38.86 "explaining many of those biological similarities"
    start: 38.75, title: 'Old Neighbours', trans: 'push', source: 'USGS (schematic, roughly)',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('biological');
      const m = driftMap(ctx, S, 0, 0, S.W, S.H, 1);
      for (const [p, loris, d] of [[m.mada, false, 0], [m.india, true, 0.3]]) v.cutout(ctx, p[0] + (loris ? 190 : -190), p[1] + (loris ? -90 : 40), { w: 190, h: 220, at: 0.1 + d, enter: 'pop', border: 8 }, c => { c.fillStyle = loris ? '#ecd39a' : '#c8dcae'; c.fillRect(-95, -110, 190, 220); c.save(); c.translate(0, 40); c.scale(0.55, 0.55); lemur(c, S, { loris }); c.restore(); });
      v.headline(ctx, 'once *neighbours*', W / 2, 120, 76, { at: bi - 0.6 });
    },
  },
  { // 41.52 "without needing a lost continent."
    start: 41.4, title: 'No Lost Continent Needed', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, lo = S.at('lost');
      const pr = mapLand(S, ctx, { style: 'atlas', compass: false });
      landBridge(ctx, pr, 1);
      const [cx, cy] = pr([62, -3]);
      v.cross(ctx, cx, cy, 260, tween(u, lo - 0.4, lo + 0.1), RED, 18);
      v.headline(ctx, 'no lost continent *needed*', W / 2, 960, 60, { at: lo - 0.2 });
    },
  },
  { // 44.42 "Yet Lemuria didn't disappear from popular imagination."
    start: 44.3, title: 'Popular Imagination', trans: 'marble',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, im = S.at('imagination');
      v.board(ctx, 'slate');
      k.figure(ctx, 190, 980, { ...SCHOLAR, s: 1.6, armF: [-0.4, 0.6], look: -0.3 });
      for (let i = 0; i < 3; i++) { const bk = tween(u, 0.2 + i * 0.2, 0.5 + i * 0.2); if (bk > 0) k.circle(ctx, 260 + i * 45, 690 - i * 60, (10 + i * 8) * ease.outBack(bk), CREAM, INK, 2); }
      v.cutout(ctx, 560, 470, { w: 640, h: 440, at: 0.7, enter: 'pop', border: 10, rot: 0.02 }, c => { c.save(); c.beginPath(); c.ellipse(0, 0, 300, 200, 0, 0, TAU); c.clip(); c.translate(-300 * 0.68, -220); c.scale(0.68, 0.68); sunkenLand(c, S, { night: true, glow: true, sea: 560 }); c.restore(); });
      v.headline(ctx, 'popular *imagination*', W / 2, 120, 70, { at: im - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' }); void t;
    },
  },
  { // 48.62 "Writers and mystical movements transformed the scientific hypothesis"
    start: 48.4, title: 'Writers and Mystics', trans: 'push', source: 'Blavatsky (1888); Oliver (1905)',
    draw(ctx, u, S) {
      const { k, W, v } = S, wr = S.at('Writers'), my = S.at('mystical'), hy = S.at('hypothesis');
      v.board(ctx, 'cork');
      v.cutout(ctx, 270, 450, { w: 280, h: 400, at: wr - 0.3, enter: 'drop', border: 8, rot: -0.05 }, c => cover(c, S, 280, 400, '#20408f', 'THE SECRET\nDOCTRINE', 'H. P. BLAVATSKY · 1888', c2 => { k.star(c2, 0, 0, 46, 1); c2.beginPath(); c2.arc(0, 0, 70, 0, TAU); c2.strokeStyle = GOLD; c2.lineWidth = 4; c2.stroke(); }));
      v.cutout(ctx, 670, 470, { w: 280, h: 400, at: my - 0.3, enter: 'drop', border: 8, rot: 0.05 }, c => cover(c, S, 280, 400, '#6b2a5e', 'A DWELLER ON\nTWO PLANETS', 'F. S. OLIVER · 1905', c2 => { c2.beginPath(); c2.moveTo(-80, 50); c2.lineTo(0, -60); c2.lineTo(80, 50); c2.closePath(); c2.fillStyle = '#e8f4fb'; c2.fill(); c2.strokeStyle = INK; c2.lineWidth = 2; c2.stroke(); }));
      v.label(ctx, 'MOUNT SHASTA LEGEND', 670, 760, 670, 640, tween(u, my + 0.4, my + 0.8), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'THEOSOPHY', 270, 760, 270, 640, tween(u, my + 0.1, my + 0.5), { color: INK, mono: true, size: 22 });
      v.headline(ctx, 'hypothesis → *legend*', W / 2, 920, 70, { at: hy - 0.4 });
    },
  },
  { // 53.08 "into stories of ancient civilizations and forgotten worlds."
    start: 52.4, title: 'Forgotten Worlds', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, v } = S, ci = S.at('civilizations'), fo = S.at('forgotten');
      ctx.save(); S.cam(lerp(1.2, 1.0, ease.inOut(tween(u, 0, 4.4))), 470, 520);
      sunkenLand(ctx, S, { night: true, glow: true, sink: ease.inOut(tween(u, fo - 0.4, fo + 1.6)) });
      ctx.restore();
      v.label(ctx, 'ANCIENT CIVILIZATIONS?', 470, 120, 470, 360, tween(u, ci - 0.2, ci + 0.2), { color: RED, mono: true, size: 26 });
      k.stamp(ctx, 'LEGEND', 760, 880, 90, tween(u, fo + 0.2, fo + 0.5), -0.12, RED);
    },
  },
  { // 57.02 "Today, there's no geological evidence for a lost continent"
    start: 56.85, title: 'No Evidence', trans: 'whip', source: 'USGS',
    draw(ctx, u, S) {
      const { k, W, v } = S, ge = S.at('geological'), ev = S.at('evidence');
      seafloor(ctx, S);
      v.label(ctx, 'CONTINENT · THICK GRANITE', 230, 100, 160, 600, tween(u, 0.2, 0.6), { color: INK, mono: true, size: 22 });
      v.label(ctx, 'OCEAN FLOOR · THIN BASALT', 640, 900, 640, 715, tween(u, ge - 0.2, ge + 0.2), { color: INK, mono: true, size: 24 });
      k.stamp(ctx, 'NO EVIDENCE', 640, 450, 90, tween(u, ev - 0.2, ev + 0.1), -0.1, RED);
      void W;
    },
  },
  { // 60.34 "called Lemuria as originally imagined."
    start: 60.0, title: 'Real Fragments', trans: 'push', source: 'Ashwal et al., Nature Communications (2017)',
    draw(ctx, u, S) {
      const { W, v } = S, or = S.at('originally');
      const pr = mapLand(S, ctx, { style: 'earth', center: [56, -8], span: 44, compass: false });
      const [sx, sy] = pr([55.45, -4.62]), [mx, my] = pr([57.55, -20.2]);
      v.circle(ctx, sx, sy, 50, 40, tween(u, 0.3, 0.8), RED, 7);
      v.circle(ctx, mx, my, 50, 40, tween(u, 0.9, 1.4), RED, 7);
      v.label(ctx, 'SEYCHELLES · OLD GRANITE', sx + 60, sy - 170, sx, sy, tween(u, 0.4, 0.8), { color: INK, mono: true, size: 22 });
      v.label(ctx, '“MAURITIA” · FOUND 2017', mx - 60, my + 170, mx, my, tween(u, 1.0, 1.4), { color: INK, mono: true, size: 22 });
      v.headline(ctx, 'small *fragments* — not a continent', W / 2, 960, 50, { at: or - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 64.24 "But its story reveals something fascinating..."
    start: 63.9, title: 'What the Story Reveals', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, re = S.at('reveals');
      v.board(ctx, 'kraft');
      sclaterClip(ctx, S, W / 2, 430, 640, 700, { at: 0, enter: 'none', rot: 0.02, headSize: 48, textSize: 26 });
      v.circle(ctx, W / 2 - 150, 610, 160, 50, tween(u, re - 0.2, re + 0.4), RED, 8);
      v.headline(ctx, 'its story *reveals*…', W / 2, 920, 74, { at: re - 0.4 });
    },
  },
  { // 67.00 "Sometimes, a scientific idea can become a legend of its own."
    start: 66.9, title: 'Idea to Legend', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, id = S.at('idea'), le = S.at('legend');
      v.board(ctx, 'cream');
      v.cutout(ctx, 240, 420, { w: 340, h: 440, at: id - 0.5, enter: 'drop', border: 10, rot: -0.05 }, c => { c.fillStyle = '#f2ecdd'; c.fillRect(-170, -220, 340, 440); c.save(); c.translate(0, -20); c.scale(0.6, 0.6); lemur(c, S); c.restore(); c.font = S.v.FONT.head(34); c.fillStyle = INK; c.textAlign = 'center'; c.fillText('AN IDEA · 1864', 0, 180); });
      v.arrow(ctx, 430, 420, 520, 420, tween(u, le - 0.6, le - 0.2), RED, 12, 0.2);
      v.cutout(ctx, 700, 420, { w: 340, h: 440, at: le - 0.3, enter: 'drop', border: 10, rot: 0.05 }, c => { c.save(); c.beginPath(); c.rect(-170, -220, 340, 440); c.clip(); c.translate(-470 * 0.5, -260); c.scale(0.5, 0.5); sunkenLand(c, S, { night: true, glow: true }); c.restore(); c.font = S.v.FONT.head(34); c.fillStyle = CREAM; c.textAlign = 'center'; c.fillText('A LEGEND', 0, 180); });
      v.headline(ctx, 'a legend of its *own*', W / 2, 860, 76, { at: le - 0.2 });
    },
  },
  { // 71.26 "Every legend has a beginning."
    start: 71.1, title: 'How It Started', trans: 'swipe', still: true,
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
        c => { const pr = S.v.map(c, -100, -105, 200, 210, { center: INDIAN, span: 70, style: 'piri', t: S.t, compass: false, graticule: false }); landBridge(c, pr, 1); },
        c => { c.fillStyle = '#c8dcae'; c.fillRect(-100, -105, 200, 210); c.save(); c.translate(0, 30); c.scale(0.5, 0.5); lemur(c, S); c.restore(); },
        c => { c.save(); c.translate(-470 * 0.25, -560 * 0.25 - 10); c.scale(0.25, 0.25); sunkenLand(c, S, { night: true, glow: true }); c.restore(); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'waves', gain: 0.4 }, { t: 0.4, type: 'pen', gain: 0.3 }, { t: 1.4, type: 'marker', gain: 0.35 },
  { t: 2.45, type: 'zoom', gain: 0.3 }, { t: 3.4, type: 'pin', gain: 0.35 },
  { t: 4.5, type: 'rumble', gain: 0.4 }, { t: 5.2, type: 'waves', gain: 0.45 }, { t: 5.8, type: 'bubble', gain: 0.35 },
  { t: 6.85, type: 'paper', gain: 0.4 }, { t: 7.8, type: 'stamp', gain: 0.6 },
  { t: 9.15, type: 'swish', gain: 0.35 }, { t: 9.6, type: 'chime', gain: 0.3 },
  { t: 10.85, type: 'counter', gain: 0.45 }, { t: 11.5, type: 'pin', gain: 0.35 },
  { t: 12.65, type: 'paper', gain: 0.4 }, { t: 12.8, type: 'pin', gain: 0.35 }, { t: 13.9, type: 'pop', gain: 0.35 },
  { t: 15.95, type: 'zoom', gain: 0.3 }, { t: 16.3, type: 'pin', gain: 0.35 }, { t: 17.0, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 17.3, type: 'marker', gain: 0.35 },
  { t: 18.25, type: 'paper', gain: 0.4 }, { t: 18.3, type: 'pop', gain: 0.3 }, { t: 19.3, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 20.4, type: 'marker', gain: 0.35 },
  { t: 21.95, type: 'slam', gain: 0.4 }, { t: 22.7, type: 'marker', gain: 0.45 },
  { t: 24.15, type: 'swish', gain: 0.3 }, { t: 25.5, type: 'pop', gain: 0.3 }, { t: 25.8, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 26.0, type: 'pop', gain: 0.3, pitch: 1.4 },
  { t: 26.45, type: 'paper', gain: 0.35 }, { t: 26.6, type: 'pin', gain: 0.3 }, { t: 26.9, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 27.2, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 29.25, type: 'swish', gain: 0.35 }, { t: 29.6, type: 'pin', gain: 0.35 }, { t: 30.05, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 30.9, type: 'rumble', gain: 0.45 }, { t: 31.6, type: 'swish', gain: 0.3 }, { t: 32.6, type: 'thud', gain: 0.4 },
  { t: 33.95, type: 'zoom', gain: 0.3 }, { t: 34.4, type: 'pin', gain: 0.3 },
  { t: 36.25, type: 'rumble', gain: 0.35 }, { t: 36.4, type: 'counter', gain: 0.4 },
  { t: 38.8, type: 'pop', gain: 0.35 }, { t: 39.1, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 41.45, type: 'swish', gain: 0.3 }, { t: 42.6, type: 'marker', gain: 0.5 },
  { t: 44.35, type: 'chime', gain: 0.35 }, { t: 45.1, type: 'bubble', gain: 0.3 }, { t: 45.4, type: 'sparkle', gain: 0.35 },
  { t: 48.5, type: 'paper', gain: 0.4 }, { t: 48.95, type: 'paper', gain: 0.4, pitch: 1.1 }, { t: 49.6, type: 'pin', gain: 0.3 }, { t: 51.4, type: 'marker', gain: 0.4 },
  { t: 52.45, type: 'zoom', gain: 0.3 }, { t: 53.9, type: 'sparkle', gain: 0.35 }, { t: 55.0, type: 'rumble', gain: 0.4 }, { t: 55.6, type: 'waves', gain: 0.4 }, { t: 55.8, type: 'stamp', gain: 0.5 },
  { t: 56.9, type: 'swish', gain: 0.3 }, { t: 57.3, type: 'pin', gain: 0.3 }, { t: 58.0, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 58.6, type: 'stamp', gain: 0.6 },
  { t: 60.05, type: 'zoom', gain: 0.3 }, { t: 60.4, type: 'marker', gain: 0.35 }, { t: 61.0, type: 'marker', gain: 0.35 },
  { t: 63.95, type: 'paper', gain: 0.35 }, { t: 64.6, type: 'marker', gain: 0.4 },
  { t: 66.95, type: 'swish', gain: 0.3 }, { t: 68.1, type: 'paper', gain: 0.35 }, { t: 69.1, type: 'swish', gain: 0.3 }, { t: 69.4, type: 'paper', gain: 0.35, pitch: 1.1 },
  { t: 71.3, type: 'strum', gain: 0.45 }, { t: 72.2, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 82, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 6.8, mood: 'intro' }, { from: 6.8, to: 24.1, mood: 'groove' }, { from: 24.1, to: 29.2, mood: 'tense' },
    { from: 29.2, to: 44.3, mood: 'drive' }, { from: 44.3, to: 56.85, mood: 'tense' }, { from: 56.85, to: 63.9, mood: 'drive' },
    { from: 63.9, to: 71.1, mood: 'triumph' }, { from: 71.1, to: 75.5, mood: 'end' },
  ],
};
