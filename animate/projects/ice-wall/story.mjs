// "The Antarctica Ice Wall Theory — What's Really There?" — OTTOMAN VOX:
// the claim (a flat world ringed by a wall of ice hiding lands beyond), then
// the science (a real continent at the South Pole under a huge ice sheet, ice
// cliffs that look like walls, decades of exploration, no evidence of a wall)
// and the real mysteries (buried lakes, life under the ice).
// The flat-Earth "ice wall" map is real geography drawn in an azimuthal
// projection centred on the North Pole — which is why Antarctica turns into a
// ring at the edge. The claim is always labelled as a claim on screen.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Antarctica: continent of ~14 million km² around the South Pole; ice sheet
//   about 1.9 km thick on average, up to ~4.8 km; ~90% of Earth's ice.
// - The Ross Ice Shelf front rises up to ~50 m above the sea; James Clark
//   Ross met it in 1841 and called it "the Barrier" (later the "Great Ice
//   Barrier"); his account: A Voyage of Discovery and Research (1847).
// - James Cook sailed around the Antarctic Ocean in 1772–75; ships and
//   satellites have circled and mapped it since.
// - Antarctic Treaty signed 1 December 1959 by 12 nations; about 70
//   permanent research stations today.
// - Lake Vostok lies under ~4 km of ice (~250 km long); hundreds of subglacial
//   lakes are known; microbes were found in subglacial Lake Whillans (2013).
// Sources: NASA; British Antarctic Survey; NSIDC; Antarctic Treaty Secretariat;
// Christner et al. (2014), Nature 512 (Lake Whillans).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';
import { Path2D } from '@napi-rs/canvas';

export const meta = {
  title: 'The Antarctica Ice Wall Theory: What’s Really There?',
  slug: 'ice-wall-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 67.8,
  voice: 'voice.mp3',
  seed: 1841,
  captionChars: 18,
  hook: { text: 'A WALL of ice around the *WORLD*?', label: 'THE ICE WALL THEORY', until: 4.2, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 65.45 },
  freezes: [{ t: 50.8, dur: 0.7, label: 'NO EVIDENCE.', y: 0.24 }],
};

// ---------- the cast ----------
const ROSS = { robe: '#20408f', inner: '#f7eed6', sash: '#c9a227', hat: 'cap', hatColor: '#1d1a17', beard: 'short', beardColor: '#6a5a48' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', CREAM = '#fbf7ec', INK = '#1d1a17', ICE = '#e8f4fb', ICE_D = '#9cc6e0';
const STATIONS = [['McMurdo', 166.67, -77.85], ['South Pole', 0, -90], ['Vostok', 106.8, -78.46], ['Palmer', -64.05, -64.77], ['Rothera', -68.13, -67.57], ['Concordia', 123.35, -75.1], ['Halley', -26.2, -75.6], ['Casey', 110.53, -66.28], ['Mawson', 62.87, -67.6]];

// ---------- props drawn for this story ----------
// A towering ice cliff over the sea, painted in miniature style, with a tiny
// galley for scale. Fills the painting.
function iceCliff(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = 940;
  const sky = ctx.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, o.night ? '#0b1330' : '#9cc6e0'); sky.addColorStop(1, o.night ? '#20408f' : '#e8f4fb');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 1060);
  if (o.aurora) { for (let b = 0; b < 3; b++) { ctx.save(); ctx.globalAlpha = 0.45 * o.aurora; ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 120 + b * 60 + Math.sin(x / 90 + t * 0.8 + b) * 40; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } for (let x = W; x >= 0; x -= 20) { const y = 260 + b * 60 + Math.sin(x / 70 + t + b) * 50; ctx.lineTo(x, y); } ctx.closePath(); ctx.fillStyle = b % 2 ? 'rgba(127,224,160,0.8)' : 'rgba(90,200,190,0.8)'; ctx.fill(); ctx.restore(); } }
  // the cliff face with layered snow bands
  const top = o.top ?? 330;
  ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, top + Math.sin(x * 0.05) * 6 + (x % 90 === 0 ? -8 : 0)); ctx.lineTo(W, 760); ctx.lineTo(0, 760); ctx.closePath();
  const g = ctx.createLinearGradient(0, top, 0, 760); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, ICE); g.addColorStop(1, ICE_D); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4a7aa0'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 1; i < 9; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const y = top + i * 48 + Math.sin(x / 60 + i) * 5; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = 'rgba(74,122,160,0.35)'; ctx.lineWidth = 2; ctx.stroke(); }
  for (let i = 0; i < 14; i++) { const x = 30 + i * 68; ctx.beginPath(); ctx.moveTo(x, top + 20); ctx.lineTo(x + 8, 740); ctx.strokeStyle = 'rgba(74,122,160,0.25)'; ctx.lineWidth = 3; ctx.stroke(); }
  k.waves(ctx, 0, 760, W, 300, t, '#20408f', '#3f68bd', 12, 26);
  if (o.galley !== false) { ctx.save(); ctx.translate(lerp(120, 720, ((t * 0.04) % 1)), 800); ctx.scale(0.35, 0.35); k.galley(ctx, 0, 0, 1, t); ctx.restore(); }
}
// The flat-Earth "ice wall" map: real coastlines in an azimuthal equidistant
// projection centred on the North Pole (Antarctica becomes the outer ring).
// tilt squashes it into a disc in perspective; wall raises the rim.
function flatMap(ctx, S, cx, cy, R, o = {}) {
  const { v } = S, tilt = o.tilt ?? 1, wall = o.wall ?? 0;
  const P = (lon, lat) => { const r = (90 - lat) / 180 * R, a = (lon - 90) * Math.PI / 180 + (o.spin || 0); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * tilt]; };
  const rim = (h, back) => { ctx.beginPath(); ctx.ellipse(cx, cy, R, R * tilt, 0, back ? Math.PI : 0, back ? TAU : Math.PI); ctx.ellipse(cx, cy - h, R, R * tilt, 0, back ? TAU : Math.PI, back ? Math.PI : 0, true); ctx.closePath(); };
  if (wall > 0) { const h = wall * 160; rim(h, true); ctx.fillStyle = '#c4dff0'; ctx.fill(); ctx.strokeStyle = '#4a7aa0'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * tilt, 0, 0, TAU); ctx.fillStyle = '#20408f'; ctx.fill();
  let antarctica = null;
  for (const c of v.atlas('110m')) {
    if (c.name === 'Antarctica') { antarctica = c; continue; }
    ctx.beginPath();
    for (const poly of c.polys) for (const ring of poly) { ring.forEach(([lon, lat], i) => { const [x, y] = P(lon, lat); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }
    ctx.fillStyle = '#efe2c0'; ctx.fill(); ctx.strokeStyle = 'rgba(110,81,12,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  }
  // Antarctica: in this projection it is stretched into a ring around the edge —
  // the outer circle minus its coastline (points at the pole itself are dropped).
  if (antarctica) {
    const coast = new Path2D();
    for (const poly of antarctica.polys) { const pts = poly[0].filter(([, lat]) => lat > -89); pts.forEach(([lon, lat], i) => { const [x, y] = P(lon, lat); i ? coast.lineTo(x, y) : coast.moveTo(x, y); }); coast.closePath(); }
    const ringPath = new Path2D(); ringPath.ellipse(cx, cy, R, R * tilt, 0, 0, TAU); ringPath.addPath(coast);
    ctx.fillStyle = o.hiAnt ? '#ffffff' : ICE; ctx.fill(ringPath, 'evenodd');
    ctx.strokeStyle = o.hiAnt ? RED : 'rgba(74,122,160,0.8)'; ctx.lineWidth = o.hiAnt ? 3 : 1.5; ctx.stroke(coast);
  }
  ctx.save(); ctx.strokeStyle = 'rgba(236,213,122,0.4)'; ctx.lineWidth = 1.5; for (let lat = 60; lat > -90; lat -= 30) { const r = (90 - lat) / 180 * R; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * tilt, 0, 0, TAU); ctx.stroke(); } ctx.restore();
  if (wall > 0) { const h = wall * 160; rim(h, false); const g = ctx.createLinearGradient(0, cy - h, 0, cy + R * tilt); g.addColorStop(0, '#ffffff'); g.addColorStop(1, ICE_D); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4a7aa0'; ctx.lineWidth = 2.5; ctx.stroke(); }
}
// Cross-section of Antarctica: bedrock, the ice sheet on top, and (lake 0..1)
// a lake buried under the ice; life 0..1 adds microbes in the water.
function iceSection(ctx, S, o = {}) {
  const { k } = S, W = 940, t = S.t;
  ctx.fillStyle = '#0b1330'; ctx.fillRect(0, 0, W, 1060);
  k.waves(ctx, 0, 600, 140, 460, t, '#20408f', '#3f68bd', 10, 22); k.waves(ctx, 800, 600, 140, 460, t, '#20408f', '#3f68bd', 10, 22);
  ctx.beginPath(); ctx.moveTo(0, 1060); ctx.lineTo(0, 760); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 760 + Math.sin(x / 70) * 30 + Math.sin(x / 23) * 8); ctx.lineTo(W, 1060); ctx.closePath(); ctx.fillStyle = '#6a5a48'; ctx.fill();
  const iceTop = x => 600 - Math.sin((x - 100) / 740 * Math.PI) * 360 * (o.ice ?? 1);
  ctx.beginPath(); ctx.moveTo(100, 620); for (let x = 100; x <= 840; x += 10) ctx.lineTo(x, Math.min(620, iceTop(x))); for (let x = 840; x >= 100; x -= 20) ctx.lineTo(x, 760 + Math.sin(x / 70) * 30 + Math.sin(x / 23) * 8); ctx.closePath();
  const g = ctx.createLinearGradient(0, 240, 0, 800); g.addColorStop(0, '#ffffff'); g.addColorStop(1, ICE_D); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4a7aa0'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 1; i < 8; i++) { ctx.beginPath(); for (let x = 140; x <= 800; x += 20) { const y = lerp(iceTop(x), 760, i / 8); x > 140 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = 'rgba(74,122,160,0.25)'; ctx.lineWidth = 2; ctx.stroke(); }
  if ((o.lake ?? 0) > 0) { ctx.save(); ctx.globalAlpha = clamp(o.lake * 2); ctx.beginPath(); ctx.ellipse(470, 740, 170 * o.lake, 34, 0, 0, TAU); ctx.fillStyle = '#2a9c93'; ctx.fill(); ctx.strokeStyle = '#1d6a64'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    if ((o.life ?? 0) > 0) for (let i = 0; i < 14; i++) { const x = 330 + (i * 37) % 280 + Math.sin(t * 3 + i) * 6, y = 730 + Math.sin(i * 2.3) * 14; ctx.globalAlpha = clamp(o.life * 2); ctx.beginPath(); ctx.ellipse(x, y, 7, 3.5, i, 0, TAU); ctx.fillStyle = '#c6f5a0'; ctx.fill(); ctx.globalAlpha = 1; } }
}

export const scenes = [
  { // 0.26 "What if the world had a giant wall of ice"
    start: 0, title: 'The Ice Wall Theory',
    draw(ctx, u, S) {
      const { W, v } = S, wa = S.at('wall');
      S.cam(lerp(1.15, 1.0, tween(u, 0, 2.45)), W / 2, 400);
      iceCliff(ctx, S, { top: lerp(560, 300, ease.outBack(tween(u, -0.1, 0.6))) });
      v.label(ctx, 'A WALL OF ICE?', 760, 110, 640, 300, tween(u, wa, wa + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.36 "hiding something beyond it?"
    start: 2.45, title: 'Beyond It?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, be = S.at('beyond');
      iceCliff(ctx, S, { top: 520, galley: false });
      ctx.save(); const fog = ctx.createLinearGradient(0, 0, 0, 520); fog.addColorStop(0, 'rgba(20,25,40,0.95)'); fog.addColorStop(1, 'rgba(20,25,40,0.1)'); ctx.fillStyle = fog; ctx.fillRect(0, 0, W, 520); ctx.restore();
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(S.t * 2 + i); ctx.fillStyle = '#6a7a9a'; ctx.beginPath(); ctx.ellipse(200 + i * 270, 380, 140, 60, 0, Math.PI, TAU); ctx.fill(); ctx.restore(); }
      v.headline(ctx, 'what’s *beyond*?', W / 2, 200, 76, { at: be - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 4.44 "This is the idea behind the famous Antarctica Ice Wall Theory."
    start: 4.4, title: 'The Claim', trans: 'zoom', source: 'Natural Earth (azimuthal projection)',
    draw(ctx, u, S) {
      const { k, W, v } = S, th = S.at('theory');
      v.board(ctx, 'kraft');
      const p = ease.outBack(tween(u, 0, 0.6));
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(p, p); ctx.translate(-W / 2, -470); flatMap(ctx, S, W / 2, 470, 400, { spin: u * 0.05 }); ctx.restore();
      k.stamp(ctx, 'THE CLAIM', W / 2, 930, 96, tween(u, th - 0.3, th), -0.08, RED);
    },
  },
  { // 8.68 "Some people believe Antarctica isn't simply a frozen continent,"
    start: 8.6, title: 'Antarctica as a Ring', trans: 'push', source: 'Natural Earth (azimuthal projection)',
    draw(ctx, u, S) {
      const { W, v } = S, an = S.at('Antarctica');
      v.board(ctx, 'kraft');
      flatMap(ctx, S, W / 2, 470, 400, { hiAnt: u > an - 0.2 });
      v.label(ctx, 'ANTARCTICA?', 780, 100, 820, 300, tween(u, an, an + 0.4), { color: RED, mono: true, size: 26 });
      v.headline(ctx, 'a map *projection*', W / 2, 960, 56, { at: an + 0.8, font: v.FONT.hand, color: RED });
    },
  },
  { // 12.72 "but a massive wall surrounding the entire world."
    start: 12.6, title: 'A Wall Around the World?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, wa = S.at('wall');
      v.board(ctx, 'slate');
      flatMap(ctx, S, W / 2, 560, 400, { tilt: lerp(1, 0.42, ease.inOut(tween(u, 0, 1.2))), wall: ease.outBack(tween(u, wa - 0.4, wa + 0.6)), hiAnt: true });
      v.headline(ctx, 'a *wall* around the world?', W / 2, 140, 62, { at: wa - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 16.32 "According to this theory, something mysterious could exist beyond the ice."
    start: 16.2, title: 'Something Beyond?', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, my = S.at('mysterious');
      v.board(ctx, 'slate');
      ctx.save(); ctx.fillStyle = 'rgba(40,50,80,0.9)'; ctx.fillRect(0, 0, W, 330); ctx.restore();
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.3 + 0.2 * Math.sin(S.t * 1.5 + i); ctx.fillStyle = '#7a8ab0'; ctx.beginPath(); ctx.ellipse(100 + i * 190, 300, 120, 70 + (i % 2) * 30, 0, Math.PI, TAU); ctx.fill(); ctx.restore(); }
      flatMap(ctx, S, W / 2, 640, 400, { tilt: 0.42, wall: 1, hiAnt: true });
      v.headline(ctx, 'something *mysterious*?', W / 2, 960, 60, { at: my - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 20.72 "Some even claim there are hidden lands that the public has never seen."
    start: 20.6, title: 'Hidden Lands?', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, hi = S.at('hidden'), se = S.at('seen');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 450, { w: 700, h: 600, at: 0.05, enter: 'drop', border: 11, rot: -0.03 }, c => {
        k.rect(c, -340, -290, 680, 580, '#e9d9b0', k.P.ink, 3);
        k.blob(c, -60, 30, 170, 7, 0.35, 16, '#c9b98a', k.P.ink, 3); k.blob(c, 180, -150, 80, 11, 0.4, 12, '#c9b98a', k.P.ink, 2.5);
        c.font = '700 34px Garamond'; c.fillStyle = '#6a4a2a'; c.textAlign = 'center'; c.fillText('Terra Incognita', -60, 40);
        c.setLineDash([10, 8]); c.strokeStyle = RED; c.lineWidth = 4; c.beginPath(); c.moveTo(-300, 240); c.quadraticCurveTo(-100, 160, -60, 60); c.stroke(); c.setLineDash([]);
        k.cypress(c, 260, 260, 60, S.t, 1);
      });
      k.stamp(ctx, 'CLAIM', W / 2 + 120, 760, 96, tween(u, hi, hi + 0.3), -0.12, RED);
      v.headline(ctx, '“hidden lands”', W / 2, 960, 64, { at: se - 1.4 });
    },
  },
  { // 25.10 "But here's what science actually tells us."
    start: 25.0, title: 'What Science Says', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, sc = S.at('science');
      v.board(ctx, 'grid');
      k.stamp(ctx, 'FACT CHECK', W / 2, 400, 120, tween(u, sc - 0.2, sc + 0.1), -0.06, '#2a7a3a');
      v.headline(ctx, 'what *science* says', W / 2, 700, 76, { at: sc - 0.1 });
    },
  },
  { // 28.04 "Antarctica is a real continent surrounding the South Pole,"
    start: 27.9, title: 'A Real Continent', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, so = S.at('South');
      v.board(ctx, 'space');
      v.globe(ctx, W / 2, 470, 400, { rotate: [lerp(20, 0, ease.inOut(tween(u, 0, 2.6))), lerp(-20, -80, ease.inOut(tween(u, 0, 2.6)))], style: 'earth', highlight: { Antarctica: { color: '#ffffff', k: tween(u, 0.6, 1.2) } }, cities: [{ at: [0, -90], name: 'SOUTH POLE', k: tween(u, so - 0.2, so + 0.3), color: RED }] });
      v.headline(ctx, 'a real *continent*', W / 2, 960, 70, { at: 0.3, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 31.68 "covered by an enormous ice sheet."
    start: 30.85, title: 'The Ice Sheet', trans: 'cut', source: 'British Antarctic Survey',
    draw(ctx, u, S) {
      const { W, v } = S, sh = S.at('sheet');
      iceSection(ctx, S, { ice: ease.outCubic(tween(u, 0.05, sh + 0.3)) });
      v.counter(ctx, W / 2, 150, 0, 4.8, tween(u, sh - 0.6, sh + 0.4), { size: 90, decimals: 1, suffix: ' KM', label: 'thickest ice (average 1.9 km)', color: CREAM, hi: false });
    },
  },
  { // 33.72 "Its ice cliffs can look like gigantic walls,"
    start: 33.6, title: 'Cliffs Like Walls', trans: 'push', source: 'NSIDC',
    draw(ctx, u, S) {
      const { W, v } = S, wa = S.at('walls');
      iceCliff(ctx, S, { top: 330 });
      v.label(ctx, 'UP TO ~50 M ABOVE THE SEA', 470, 130, 470, 330, tween(u, wa - 0.6, wa - 0.2), { color: RED, mono: true, size: 24 });
      v.headline(ctx, 'they *look* like walls', W / 2, 960, 64, { at: wa - 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 36.50 "especially along certain coastlines."
    start: 36.35, title: 'The Barrier', trans: 'cut', source: 'J. C. Ross, A Voyage of Discovery and Research (1847)',
    draw(ctx, u, S) {
      const { W, v } = S, co = S.at('coastlines');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 470, 700, 700, { kind: 'pamphlet', masthead: 'Explorers’ notes', date: 'JAMES CLARK ROSS · 1841', headline: '“The\nBarrier”', lines: ['Ross met a wall of ice along', 'the coast — today the Ross Ice Shelf.'], hiLine: 1, hiK: tween(u, co - 0.6, co), rot: -0.02, at: 0, enter: 'slap', headSize: 64, textSize: 30 });
    },
  },
  { // 39.40 "Scientists have explored, mapped, and studied the continent for decades."
    start: 39.3, title: 'Mapped and Studied', trans: 'zoom', source: 'Antarctic Treaty Secretariat',
    draw(ctx, u, S) {
      const { W, v } = S, ma = S.at('mapped');
      v.board(ctx, 'space');
      v.globe(ctx, W / 2, 450, 380, { rotate: [0, -82], style: 'atlas', highlight: { Antarctica: '#ffffff' }, cities: STATIONS.map(([n, lon, lat], i) => ({ at: [lon, lat], k: tween(u, ma - 0.6 + i * 0.12, ma - 0.3 + i * 0.12), color: RED })) });
      v.headline(ctx, '~70 research *stations*', W / 2, 950, 64, { at: ma, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 41.34 "and studied the continent for decades."
    start: 41.4, title: 'The Antarctic Treaty', trans: 'push', source: 'Antarctic Treaty Secretariat',
    draw(ctx, u, S) {
      const { k, W, v } = S, de = S.at('decades');
      v.board(ctx, 'cork');
      v.clipping(ctx, W / 2, 440, 700, 640, { kind: 'news', masthead: 'The Antarctic Treaty', date: 'WASHINGTON · 1 DECEMBER 1959', headline: 'A continent\nfor science', lines: ['Signed by 12 nations', 'Research stations ever since'], hiLine: 0, hiK: tween(u, 0.3, 0.8), rot: 0.02, at: 0, enter: 'slap', headSize: 60, textSize: 30 });
      k.stamp(ctx, '1959', 760, 860, 90, tween(u, de - 0.2, de + 0.1), -0.1, RED);
    },
  },
  { // 43.66 "There is no credible evidence that Antarctica forms a wall around a flat Earth"
    start: 43.5, title: 'No Wall', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, fl = S.at('flat');
      v.board(ctx, 'grid');
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(0.75, 0.75); ctx.translate(-W / 2, -470); flatMap(ctx, S, W / 2, 470, 400, { hiAnt: true }); ctx.restore();
      v.cross(ctx, W / 2, 470, 320, tween(u, fl - 0.3, fl + 0.3), RED, 18);
      v.headline(ctx, 'no *credible* evidence', W / 2, 930, 66, { at: 0.4 });
    },
  },
  { // 47.86 "or hides unknown continents beyond the edge."
    start: 46.2, title: 'Sailed All the Way Around', trans: 'zoom', source: 'James Cook, 1772–75',
    draw(ctx, u, S) {
      const { W, v } = S, ed = S.at('edge');
      v.board(ctx, 'space');
      const ring = []; for (let i = 0; i <= 12; i++) ring.push([i * 30 - 180, -60]);
      v.globe(ctx, W / 2, 450, 380, { rotate: [0, -75], style: 'earth', highlight: { Antarctica: '#ffffff' }, routes: [{ from: [-180, -60], to: [180, -60], via: ring.slice(1, -1), k: tween(u, 0.1, 2.6, ease.linear), color: GOLD, icon: 'ship', alt: 0.01 }] });
      v.headline(ctx, 'ships sail *all the way around*', W / 2, 940, 54, { at: 0.5, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
      void ed;
    },
  },
  { // 49.98 "beyond the edge."
    start: 49.0, title: 'No Edge', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ed = S.at('edge');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 450, { w: 700, h: 600, at: 0, enter: 'none', border: 11, rot: -0.03 }, c => { k.rect(c, -340, -290, 680, 580, '#e9d9b0', k.P.ink, 3); k.blob(c, -60, 30, 170, 7, 0.35, 16, '#c9b98a', k.P.ink, 3); c.font = '700 34px Garamond'; c.fillStyle = '#6a4a2a'; c.textAlign = 'center'; c.fillText('Terra Incognita', -60, 40); });
      k.stamp(ctx, 'NO EVIDENCE', W / 2, 460, 100, tween(u, ed - 0.3, ed), -0.1, RED);
    },
  },
  { // 51.64 "But its frozen landscapes,"
    start: 51.5, title: 'Real Mysteries', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, la = S.at('landscapes');
      iceCliff(ctx, S, { top: 430, galley: false });
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(60 + i * 230, 440); ctx.lineTo(150 + i * 230, 200 + (i % 2) * 60); ctx.lineTo(260 + i * 230, 440); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#4a7aa0'; ctx.lineWidth = 3; ctx.stroke(); }
      v.headline(ctx, 'frozen *landscapes*', W / 2, 960, 68, { at: la - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 53.68 "buried lakes,"
    start: 53.6, title: 'Buried Lakes', trans: 'cut', source: 'British Antarctic Survey',
    draw(ctx, u, S) {
      const { W, v } = S, la = S.at('lakes');
      iceSection(ctx, S, { lake: ease.outCubic(tween(u, la - 0.2, la + 0.8)) });
      v.label(ctx, 'LAKE VOSTOK · ~4 KM UNDER THE ICE', 470, 130, 470, 720, tween(u, la + 0.3, la + 0.7), { color: RED, mono: true, size: 22 });
    },
  },
  { // 54.64 "and unexplored subglacial environments still hold fascinating scientific mysteries."
    start: 55.9, title: 'Life Under the Ice', trans: 'zoom', source: 'Christner et al., Nature, 2014',
    draw(ctx, u, S) {
      const { W, v } = S, my = S.at('mysteries');
      ctx.save(); S.cam(lerp(1, 1.6, ease.inOut(tween(u, 0, 2.6))), 470, 730);
      iceSection(ctx, S, { lake: 1, life: tween(u, 0.4, 1.0) });
      ctx.restore();
      v.label(ctx, 'MICROBES FOUND · LAKE WHILLANS, 2013', 470, 120, 470, 300, tween(u, 0.8, 1.2), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'scientific *mysteries*', W / 2, 960, 66, { at: my - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 60.22 "Sometimes, the real world is mysterious enough."
    start: 60.05, title: 'Mysterious Enough', trans: 'marble',
    draw(ctx, u, S) {
      const { W, v } = S, en = S.at('enough');
      iceCliff(ctx, S, { top: 470, night: true, aurora: tween(u, 0, 1.2), galley: false });
      v.headline(ctx, 'the *real* world', W / 2, 960, 74, { at: en - 1.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 63.46 "Every legend has a beginning."
    start: 63.3, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.save(); c.scale(0.21, 0.21); c.translate(-470, -560); iceCliff(c, S, { top: 330, galley: false }); c.restore(); }, c => { c.save(); c.scale(0.21, 0.21); c.translate(-470, -530); iceSection(c, S, { lake: 1 }); c.restore(); }, c => { c.save(); c.scale(0.21, 0.21); c.translate(-470, -470); flatMap(c, S, 470, 470, 400, {}); c.restore(); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'rumble', gain: 0.4 }, { t: 0.2, type: 'wind', gain: 0.35 }, { t: 1.7, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'reverse', gain: 0.3 }, { t: 3.5, type: 'wind', gain: 0.3 },
  { t: 4.45, type: 'zoom', gain: 0.3 }, { t: 7.4, type: 'stamp', gain: 0.55 },
  { t: 8.65, type: 'swish', gain: 0.3 }, { t: 9.8, type: 'marker', gain: 0.4 }, { t: 10.6, type: 'pen', gain: 0.3 },
  { t: 12.65, type: 'rumble', gain: 0.35 }, { t: 13.4, type: 'crack', gain: 0.45 }, { t: 14.0, type: 'thud', gain: 0.45 },
  { t: 16.25, type: 'wind', gain: 0.35 }, { t: 18.1, type: 'reverse', gain: 0.25 },
  { t: 20.65, type: 'paper', gain: 0.4 }, { t: 22.35, type: 'stamp', gain: 0.55 },
  { t: 25.05, type: 'scratch', gain: 0.3 }, { t: 26.0, type: 'stamp', gain: 0.5 },
  { t: 27.95, type: 'zoom', gain: 0.3 }, { t: 30.4, type: 'pin', gain: 0.4 },
  { t: 30.9, type: 'rumble', gain: 0.3 }, { t: 32.1, type: 'counter', gain: 0.4 },
  { t: 33.65, type: 'waves', gain: 0.35 }, { t: 35.2, type: 'marker', gain: 0.35 },
  { t: 36.4, type: 'slam', gain: 0.4 }, { t: 37.3, type: 'marker', gain: 0.4 },
  { t: 39.35, type: 'zoom', gain: 0.3 }, { t: 40.0, type: 'pin', gain: 0.3 }, { t: 40.3, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 40.6, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 41.45, type: 'slam', gain: 0.4 }, { t: 42.2, type: 'stamp', gain: 0.5 },
  { t: 43.55, type: 'swish', gain: 0.3 }, { t: 47.1, type: 'marker', gain: 0.5 },
  { t: 46.25, type: 'waves', gain: 0.3 }, { t: 47.6, type: 'zoom', gain: 0.25 },
  { t: 49.05, type: 'paper', gain: 0.35 }, { t: 50.4, type: 'stamp', gain: 0.6 },
  { t: 51.55, type: 'wind', gain: 0.35 }, { t: 53.65, type: 'bubble', gain: 0.35 }, { t: 54.5, type: 'drip', gain: 0.3 },
  { t: 55.95, type: 'zoom', gain: 0.3 }, { t: 57.0, type: 'sparkle', gain: 0.35 },
  { t: 60.1, type: 'chime', gain: 0.35 }, { t: 61.2, type: 'sparkle', gain: 0.3 },
  { t: 63.5, type: 'strum', gain: 0.45 }, { t: 64.4, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 80, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 4.4, mood: 'intro' }, { from: 4.4, to: 25.0, mood: 'tense' }, { from: 25.0, to: 43.5, mood: 'groove' },
    { from: 43.5, to: 51.5, mood: 'drive' }, { from: 51.5, to: 60.05, mood: 'triumph' }, { from: 60.05, to: 63.3, mood: 'sad' },
    { from: 63.3, to: 67.8, mood: 'end' },
  ],
};
