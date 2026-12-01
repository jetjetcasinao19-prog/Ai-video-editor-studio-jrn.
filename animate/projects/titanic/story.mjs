// "The Titanic — How Did It Start?" — OTTOMAN VOX: the "unsinkable" liner,
// how it was built (Harland & Wolff, Belfast, 1909, for the White Star Line),
// the maiden voyage (Southampton, 10 April 1912), the iceberg (14 April), the
// sinking (15 April) and what changed afterwards (inquiries, SOLAS 1914,
// lifeboats for all, the International Ice Patrol).
// The ship is drawn in code (side view), not copied from any film.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Keel laid 31 March 1909 at Harland & Wolff, Belfast; launched 31 May 1911.
//   Built for the White Star Line (red swallowtail flag with a white star).
// - About 269 m (882 ft 9 in) long, the largest ship afloat in 1912; four
//   funnels (the fourth for ventilation); 16 watertight compartments.
//   The Shipbuilder (1911) called the Olympic-class ships "practically
//   unsinkable".
// - Maiden voyage from Southampton on Wednesday 10 April 1912, calling at
//   Cherbourg and Queenstown (now Cobh), bound for New York.
// - Struck an iceberg at about 11:40 pm on 14 April 1912, ~600 km south-east
//   of Newfoundland; sank at about 2:20 am on 15 April. About 2,224 people on
//   board; more than 1,500 died. 20 lifeboats with room for about 1,178.
// - U.S. Senate and British inquiries (1912); SOLAS convention (London, 1914):
//   lifeboat places for everyone on board, 24-hour radio watch; the
//   International Ice Patrol (1914).
// - Wreck found in 1985, about 3,800 m deep.
// Sources: Encyclopaedia Britannica; NOAA (RMS Titanic); U.S. Senate inquiry
// (1912); British Wreck Commissioner's inquiry (1912); IMO (SOLAS history).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Titanic: How Did It Start?',
  slug: 'titanic-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 64.8,
  voice: 'voice.mp3',
  seed: 1912,
  captionChars: 18,
  hook: { text: 'The *UNSINKABLE* ship?', label: 'THE TITANIC', until: 3.3, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 62.4 },
  freezes: [{ t: 35.0, dur: 0.6, label: '11:40 PM.', y: 0.24 }],
};

// ---------- the cast ----------
const WORKER = { robe: '#4a4a52', inner: '#d8cdb4', sash: '#6a5a48', hat: 'cap', hatColor: '#2a2a30' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17', BUFF = '#d9a441';
const SOUTHAMPTON = [-1.40, 50.90], CHERBOURG = [-1.62, 49.64], QUEENSTOWN = [-8.29, 51.85], NEWYORK = [-74.0, 40.7], WRECK = [-49.95, 41.73];

// ---------- props drawn for this story ----------
// The liner, side view, bow to the right, waterline at y = 0, ~800 px long.
// o: lights (portholes lit), smoke, dry (show red hull below the waterline),
// plating 0..1 (hull plates added from stern to bow; ribs show behind).
function liner(c, t = 0, o = {}) {
  const plating = o.plating ?? 1;
  c.save(); c.lineJoin = 'round';
  // masts and aerial
  c.strokeStyle = INK; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-330, -150); c.lineTo(-345, -360); c.moveTo(300, -110); c.lineTo(285, -370); c.stroke();
  c.lineWidth = 1.5; c.beginPath(); c.moveTo(-345, -350); c.lineTo(285, -362); c.stroke();
  // funnels (raked), fourth one too
  if (plating >= 1) for (let i = 0; i < 4; i++) {
    const x = -210 + i * 120;
    c.beginPath(); c.moveTo(x - 24, -160); c.lineTo(x - 40, -310); c.lineTo(x + 8, -310); c.lineTo(x + 24, -160); c.closePath(); c.fillStyle = BUFF; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(x - 37, -285); c.lineTo(x - 40, -310); c.lineTo(x + 8, -310); c.lineTo(x + 10, -285); c.closePath(); c.fillStyle = INK; c.fill();
    if (o.smoke && i < 3) for (let j = 0; j < 5; j++) { const p = ((t * 0.5 + j / 5) % 1); c.beginPath(); c.arc(x - 16 - p * 160, -320 - p * 110, 14 + p * 34, 0, TAU); c.fillStyle = `rgba(80,70,60,${0.35 * (1 - p)})`; c.fill(); }
  }
  // superstructure
  if (plating >= 1) {
    c.fillStyle = '#f7f2e6'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.rect(-300, -160, 560, 50); c.fill(); c.stroke();
    for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(-280 + i * 34, -168, 13, 6, 0, 0, TAU); c.fillStyle = '#f7f2e6'; c.fill(); c.lineWidth = 1.5; c.stroke(); }
    c.fillStyle = 'rgba(29,26,23,0.65)'; for (let i = 0; i < 26; i++) c.fillRect(-290 + i * 21, -142, 10, 10);
  }
  // hull: ribs first, then plates up to `plating`
  const hull = () => { c.beginPath(); c.moveTo(-400, -60); c.quadraticCurveTo(-420, -110, -380, -112); c.lineTo(390, -112); c.lineTo(410, -110); c.lineTo(370, 40); c.lineTo(-370, 40); c.quadraticCurveTo(-400, 20, -400, -60); c.closePath(); };
  if (plating < 1) { c.strokeStyle = INK; c.lineWidth = 4; for (let x = -390; x <= 390; x += 26) { c.beginPath(); c.moveTo(x, -112); c.lineTo(x * 0.96, 40); c.stroke(); } c.beginPath(); c.moveTo(-400, 40); c.lineTo(400, 40); c.stroke(); }
  c.save(); if (plating < 1) { c.beginPath(); c.rect(-430, -130, 860 * plating, 200); c.clip(); }
  hull(); c.fillStyle = '#1d1a17'; c.fill();
  if (o.dry) { c.save(); hull(); c.clip(); c.fillStyle = '#9a2a1a'; c.fillRect(-430, 0, 860, 60); c.restore(); }
  c.strokeStyle = INK; c.lineWidth = 3; hull(); c.stroke();
  c.fillStyle = '#f7f2e6'; c.fillRect(-392, -112, 790, 6);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(-360 + i * 24 + r * 12, -82 + r * 30, 4, 0, TAU); c.fillStyle = o.lights ? `rgba(255,220,130,${0.8 + 0.2 * Math.sin(t * 3 + i)})` : '#d8cdb4'; c.fill(); }
  c.restore();
  c.restore();
}
// An iceberg: jagged white peaks; o.under shows the bigger hidden part.
function iceberg(c, s = 1, o = {}) {
  c.save(); c.scale(s, s);
  if (o.under) { c.beginPath(); c.moveTo(-230, 0); c.lineTo(-290, 160); c.lineTo(-120, 330); c.lineTo(160, 300); c.lineTo(300, 120); c.lineTo(230, 0); c.closePath(); c.fillStyle = 'rgba(200,230,245,0.35)'; c.fill(); }
  c.beginPath(); c.moveTo(-200, 0); c.lineTo(-150, -120); c.lineTo(-90, -100); c.lineTo(-40, -260); c.lineTo(20, -180); c.lineTo(70, -220); c.lineTo(140, -90); c.lineTo(200, 0); c.closePath();
  const g = c.createLinearGradient(0, -260, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b8dcef'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4a7aa0'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(-40, -260); c.lineTo(-20, -40); c.moveTo(70, -220); c.lineTo(60, -40); c.strokeStyle = 'rgba(74,122,160,0.4)'; c.lineWidth = 2; c.stroke();
  c.restore();
}
// Night or dusk sea painting with stars; returns the sea line.
function nightSea(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = S.W, sea = o.sea ?? 640;
  if (o.dusk) { const g = ctx.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#e8a33a'); ctx.fillStyle = g; ctx.fillRect(-100, -300, W + 200, sea + 320); }
  else { k.nightSky(ctx, -100, -300, W + 200, sea + 320, t); for (let i = 0; i < 50; i++) k.star(ctx, (i * 197) % W, (i * 89) % (sea - 60), 2 + (i % 3) * 2, 0.5 + 0.4 * Math.sin(t * 3 + i)); }
  return sea;
}
const seaOver = (ctx, S, sea, o = {}) => S.k.waves(ctx, 0, sea, S.W, S.H - sea, S.t, o.c1 || '#0b1a40', o.c2 || '#20408f', 12, 22);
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
// A clock face showing h:m.
function clockFace(ctx, x, y, r, h, m, k = 1) {
  if (k <= 0) return; const s = ease.outBack(clamp(k / 0.5));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#f7f2e6'; ctx.fill(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82); ctx.lineTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92); ctx.lineWidth = i % 3 ? 3 : 7; ctx.stroke(); }
  const ha = ((h % 12) + m / 60) / 12 * TAU, ma = m / 60 * TAU;
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * r * 0.5, -Math.cos(ha) * r * 0.5); ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * r * 0.78, -Math.cos(ma) * r * 0.78); ctx.lineWidth = 7; ctx.strokeStyle = RED; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
// The White Star Line flag: a red swallowtail with a white star, waving.
function whiteStarFlag(ctx, S, x, y, w, k = 1) {
  if (k <= 0) return; const t = S.t, h = w * 0.6;
  ctx.save(); ctx.translate(x, y); ctx.scale(ease.outBack(clamp(k)), ease.outBack(clamp(k)));
  ctx.fillStyle = '#8a7a6a'; ctx.fillRect(-14, -h / 2 - 20, 14, h * 2.2);
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) { const f = i / 20, X = f * w; ctx.lineTo(X, -h / 2 + Math.sin(f * 5 - t * 5) * 14 * f); }
  ctx.lineTo(w * 0.72, Math.sin(3.6 - t * 5) * 10);
  for (let i = 20; i >= 0; i--) { const f = i / 20, X = f * w; ctx.lineTo(X, h / 2 + Math.sin(f * 5 - t * 5) * 14 * f); }
  ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.translate(w * 0.32, Math.sin(1.6 - t * 5) * 5); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? h * 0.16 : h * 0.38; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  ctx.restore();
}
// The shipyard: a tall steel gantry with the hull growing inside (k 0 → 1).
function shipyard(ctx, S, k, o = {}) {
  const { k: K } = S, t = S.t, W = S.W, H = S.H;
  const sky = ctx.createLinearGradient(0, 0, 0, 760); sky.addColorStop(0, '#9aa8b8'); sky.addColorStop(1, '#e9d9b0'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) K.cloud(ctx, 120 + i * 240, 120 + (i % 2) * 50, 1.6, i + 4, '#d8cdb4', '#8a7a6a');
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(0, 760, W, H - 760);
  ctx.save(); ctx.translate(470, 700); ctx.scale(0.95, 0.95); liner(ctx, t, { plating: k, dry: true }); ctx.restore();
  ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 7;
  for (let i = 0; i <= 8; i++) { const x = 40 + i * 107; ctx.beginPath(); ctx.moveTo(x, 760); ctx.lineTo(x, 200); ctx.stroke(); }
  ctx.lineWidth = 3; for (let j = 0; j < 7; j++) { const y = 220 + j * 80; ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(896, y); ctx.stroke(); for (let i = 0; i < 8; i++) { const x = 40 + i * 107; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 107, y + 80); ctx.stroke(); } }
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(20, 200); ctx.lineTo(920, 200); ctx.stroke();
  const cx = 200 + ((t * 40) % 560); ctx.beginPath(); ctx.moveTo(cx, 200); ctx.lineTo(cx, 330 + Math.sin(t * 2) * 20); ctx.lineWidth = 3; ctx.stroke(); K.rect(ctx, cx - 30, 330 + Math.sin(t * 2) * 20, 60, 16, '#6a5a48', INK, 2);
  for (let i = 0; i < 4; i++) K.figure(ctx, 120 + i * 210, 790, { ...WORKER, s: 0.5, walk: t * 5 + i, face: i % 2 ? -1 : 1 });
}
// The wreck on the sea floor, dark blue water, a few particles drifting.
function wreck(ctx, S, o = {}) {
  const t = S.t, W = S.W, H = S.H;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1a40'); g.addColorStop(1, '#02060f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.moveTo(0, 820); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 820 + Math.sin(x / 90) * 14); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(560, 800); ctx.rotate(0.06); ctx.scale(0.7, 0.7); ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.rect(-60, -400, 520, 520); ctx.clip(); liner(ctx, 0, {}); ctx.restore();
  ctx.save(); ctx.translate(200, 830); ctx.rotate(-0.15); ctx.scale(0.5, 0.5); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.rect(-430, -400, 380, 520); ctx.clip(); liner(ctx, 0, {}); ctx.restore();
  ctx.fillStyle = 'rgba(160,100,50,0.25)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = (i * 197 + t * 8) % W, y = (i * 131 - t * 12 + 2000) % H; ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, TAU); ctx.fillStyle = 'rgba(220,230,255,0.35)'; ctx.fill(); }
  if (o.light) { const lg = ctx.createRadialGradient(560, 600, 0, 560, 600, 420); lg.addColorStop(0, 'rgba(255,240,200,0.25)'); lg.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); }
}
// A checklist line that ticks itself.
function check(ctx, S, text, x, y, k) {
  if (k <= 0) return; const s = ease.outBack(clamp(k / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2a7a3a'; ctx.beginPath(); ctx.roundRect(-30, -30, 60, 60, 8); ctx.fill();
  ctx.strokeStyle = CREAM; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-3, 12); ctx.lineTo(16, -12); ctx.stroke();
  ctx.font = S.v.FONT.head(40); ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, 54, 2);
  ctx.restore();
}

export const scenes = [
  { // 0.22 "The world believed this ship was impossible to sink"
    start: 0, title: 'Unsinkable?',
    draw(ctx, u, S) {
      const { v } = S, im = S.at('impossible');
      ctx.save(); S.cam(lerp(1.2, 1.05, ease.inOut(tween(u, 0, 2.4))), 470, 380);
      const sea = nightSea(ctx, S, { dusk: true, sea: 470 });
      ctx.save(); ctx.translate(470, sea + 20); ctx.scale(0.9, 0.9); liner(ctx, S.t, { smoke: true }); ctx.restore();
      seaOver(ctx, S, sea + 20, { c1: '#20408f', c2: '#3f68bd' });
      ctx.restore();
      v.label(ctx, '“UNSINKABLE”?', 700, 100, 560, 330, tween(u, im, im + 0.4), { color: RED, mono: true, size: 30 });
    },
  },
  { // 3.58 "until one iceberg"
    start: 2.4, title: 'One Iceberg', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, ic = S.at('iceberg');
      const sea = nightSea(ctx, S, { sea: 620 });
      ctx.save(); ctx.translate(lerp(980, 640, ease.outCubic(tween(u, 0, 2.0))), sea + 10); iceberg(ctx, 1.3); ctx.restore();
      ctx.save(); ctx.translate(lerp(-100, 180, tween(u, 0, 2.0, ease.linear)), sea + 10); ctx.scale(0.4, 0.4); liner(ctx, S.t, { lights: true, smoke: true }); ctx.restore();
      seaOver(ctx, S, sea + 10);
      v.label(ctx, 'ONE ICEBERG', 640, 120, 640, 330, tween(u, ic - 0.2, ic + 0.2), { color: INK, mono: true, size: 30 });
    },
  },
  { // 4.52 "changed history forever."
    start: 4.4, title: 'History Changed', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('forever');
      v.board(ctx, 'cream');
      calPage(ctx, S, W / 2, 400, 15, 'MONDAY', tween(u, 0, 0.5));
      k.stamp(ctx, '1912', W / 2 + 160, 600, 90, tween(u, fo - 0.3, fo), -0.12, RED);
      v.headline(ctx, 'history, *forever*', W / 2, 880, 76, { at: fo - 0.5 });
    },
  },
  { // 6.52 "But how did the Titanic become one of the most famous ships ever built?"
    start: 6.4, title: 'How Did It Start?', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, ti = S.at('Titanic'), bu = S.at('built');
      v.board(ctx, 'lapis');
      ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(W / 2, 470); ctx.scale(1.0, 1.0);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; for (let x = -470; x < 470; x += 30) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 400); ctx.stroke(); } for (let y = -400; y < 400; y += 30) { ctx.beginPath(); ctx.moveTo(-470, y); ctx.lineTo(470, y); ctx.stroke(); }
      ctx.restore();
      ctx.save(); ctx.translate(W / 2, 640); ctx.scale(1.0, 1.0);
      const dk = ease.outCubic(tween(u, 0, 1.6));
      ctx.beginPath(); ctx.rect(-440, -420, 880 * dk, 520); ctx.clip();
      liner(ctx, S.t, { dry: true }); ctx.restore();
      v.label(ctx, 'OLYMPIC-CLASS LINER', 700, 760, 600, 600, tween(u, 1.0, 1.4), { color: INK, mono: true, size: 22 });
      v.headline(ctx, 'TITANIC', W / 2, 120, 120, { at: ti - 0.3, font: v.FONT.block, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
      v.headline(ctx, 'how was it *built*?', W / 2, 900, 70, { at: bu - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 10.78 "In 1909, construction began"
    start: 10.6, title: '1909', trans: 'cut', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, yr = S.at('1909'), co = S.at('construction');
      v.board(ctx, 'cream');
      v.counter(ctx, 470, 400, 1900, 1909, tween(u, 0, yr + 0.5), { size: 230, comma: false, label: 'KEEL LAID · 31 MARCH' });
      v.timeline(ctx, 80, 820, 780, 1908, 1913, tween(u, 0, 0.6), [{ y: 1909, text: 'keel', k: tween(u, co - 0.2, co + 0.2) }, { y: 1911, text: 'launch', k: tween(u, co + 0.1, co + 0.5) }, { y: 1912, text: 'voyage', k: tween(u, co + 0.4, co + 0.8) }], { step: 1 });
    },
  },
  { // 12.96 "at the Harland and Wolff shipyard in Belfast, Ireland."
    start: 13.1, title: 'Harland & Wolff, Belfast', trans: 'push', source: 'Harland & Wolff; Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, be = S.at('Belfast');
      shipyard(ctx, S, lerp(0.15, 1, tween(u, 0, 3.6, ease.inOut)));
      v.label(ctx, 'HARLAND & WOLFF', 470, 90, 470, 200, tween(u, 0.1, 0.5), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'BELFAST · 1909–1911', 470, 940, 470, 790, tween(u, be - 0.2, be + 0.2), { color: RED, mono: true, size: 28 });
    },
  },
  { // 17.00 "Designed for the White Star Line,"
    start: 16.9, title: 'The White Star Line', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, wh = S.at('White');
      v.board(ctx, 'slate');
      whiteStarFlag(ctx, S, 230, 400, 520, tween(u, wh - 0.5, wh));
      v.headline(ctx, 'the *White Star* Line', W / 2, 880, 74, { at: wh - 0.2, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 19.12 "the Titanic was built to represent luxury,"
    start: 19.0, title: 'Luxury', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, t = S.t, lu = S.at('luxury');
      k.goldSky(ctx, 0, 0, W, S.H, t);
      // a glass dome with a chandelier, carpet and a carved balustrade
      ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 260, 330, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = 'rgba(233,244,251,0.8)'; ctx.fill(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 10; ctx.stroke();
      for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(W / 2, 260); ctx.lineTo(W / 2 + Math.cos(a) * 330, 260 + Math.sin(a) * 330); ctx.lineWidth = 4; ctx.stroke(); }
      for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.arc(W / 2, 260, 110 * i, Math.PI, TAU); ctx.stroke(); }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(W / 2, 260); ctx.lineTo(W / 2, 380); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 4; ctx.stroke();
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.3, x = W / 2 + Math.cos(a) * 110, y = 420 + Math.sin(a) * 26; ctx.beginPath(); ctx.moveTo(W / 2, 390); ctx.quadraticCurveTo((W / 2 + x) / 2, 440, x, y); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 3; ctx.stroke(); k.circle(ctx, x, y + 14, 10, '#fff3c4', GOLD_D, 2); }
      ctx.fillStyle = '#8a2a2a'; ctx.fillRect(0, 760, W, S.H - 760); ctx.fillStyle = '#6a5a48'; ctx.fillRect(0, 740, W, 24);
      for (let x = 30; x < W; x += 60) { k.rect(ctx, x, 620, 18, 120, '#d6b06a', INK, 2); } k.rect(ctx, 0, 600, W, 24, '#c9a227', INK, 2);
      v.label(ctx, 'LUXURY', 470, 960, 470, 450, tween(u, lu - 0.2, lu + 0.2), { color: INK, mono: true, size: 32 });
    },
  },
  { // 21.68 "engineering, and human ambition."
    start: 21.5, title: 'Engineering and Ambition', trans: 'cut', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, en = S.at('engineering'), am = S.at('ambition');
      v.board(ctx, 'grid');
      ctx.save(); ctx.translate(W / 2, 640); ctx.scale(1.05, 1.05); liner(ctx, S.t, { dry: true }); ctx.restore();
      ctx.save(); ctx.translate(W / 2, 640); ctx.scale(1.05, 1.05); for (let i = 1; i < 16; i++) { const x = -400 + i * 50; const kk = tween(u, en - 0.2 + i * 0.03, en + i * 0.03); if (kk <= 0) continue; ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, 40 - 150 * kk); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.stroke(); } ctx.restore();
      v.label(ctx, '16 WATERTIGHT COMPARTMENTS', 470, 900, 470, 670, tween(u, en + 0.4, en + 0.8), { color: RED, mono: true, size: 24 });
      v.counter(ctx, W / 2, 140, 0, 269, tween(u, am - 0.6, am + 0.2), { size: 100, suffix: ' M', label: 'largest ship afloat (1912)' });
    },
  },
  { // 24.10 "On April 10, 1912, it began its maiden voyage from"
    start: 23.7, title: 'The Maiden Voyage', trans: 'push', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S, ma = S.at('maiden');
      v.board(ctx, 'kraft');
      calPage(ctx, S, 260, 330, 10, 'WEDNESDAY', tween(u, 0.1, 0.6), { rot: -0.06 });
      v.cutout(ctx, 600, 700, { w: 560, h: 360, at: ma - 0.7, enter: 'up', border: 10, rot: 0.03 }, c => { const g = c.createLinearGradient(0, -180, 0, 60); g.addColorStop(0, '#9cc6e0'); g.addColorStop(1, '#e8f4fb'); c.fillStyle = g; c.fillRect(-280, -180, 560, 360); c.save(); c.translate(lerp(-40, 60, tween(u, ma - 0.7, ma + 2, ease.linear)), 80); c.scale(0.55, 0.55); liner(c, S.t, { smoke: true }); c.restore(); S.k.waves(c, -280, 90, 560, 90, S.t, '#20408f', '#3f68bd', 10, 18); });
      v.headline(ctx, 'the *maiden* voyage', W / 2, 980, 66, { at: ma - 0.3 });
    },
  },
  { // 28.02 "Southampton, England, toward New York."
    start: 28.0, title: 'Southampton to New York', trans: 'zoom', source: 'Natural Earth; Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { v } = S, so = S.at('Southampton'), ny = S.at('York');
      const pr = v.map(ctx, 0, 0, S.W, S.H, { center: [-36, 46], span: 92, style: 'piri', t: S.t, compass: false,
        cities: [{ at: SOUTHAMPTON, name: 'Southampton', k: tween(u, 0, 0.4), dy: -50 }, { at: CHERBOURG, name: 'Cherbourg', k: tween(u, 0.6, 1.0), dy: 30 }, { at: QUEENSTOWN, name: 'Queenstown', k: tween(u, 0.9, 1.3), dx: -120, dy: -10 }, { at: NEWYORK, name: 'New York', k: tween(u, ny - 0.3, ny), dx: 40 }],
        routes: [{ from: WRECK, to: NEWYORK, k: tween(u, ny - 0.6, ny + 0.2), icon: 'none', color: 'rgba(251,247,236,0.7)' }, { from: SOUTHAMPTON, to: WRECK, via: [CHERBOURG, QUEENSTOWN], k: tween(u, so - 0.2, 2.9, ease.linear), icon: 'ship', color: RED }] });
      v.label(ctx, 'PLANNED', 300, 1000, ...pr([-62, 41.3]), tween(u, ny, ny + 0.4), { color: INK, mono: true, size: 22 });
    },
  },
  { // 31.10 "But just four days later, disaster struck."
    start: 31.0, title: 'Four Days Later', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, fo = S.at('four'), di = S.at('disaster');
      v.board(ctx, 'cream');
      const day = 10 + Math.min(4, Math.floor(tween(u, fo - 0.1, fo + 0.9, ease.linear) * 4.999));
      calPage(ctx, S, W / 2, 400, day, ['WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'][day - 10], 1);
      S.k.stamp(ctx, 'DISASTER', W / 2, 760, 110, tween(u, di - 0.1, di + 0.2), -0.08, RED);
    },
  },
  { // 34.34 "The Titanic collided with an iceberg in the North Atlantic."
    start: 33.9, title: 'The Iceberg', trans: 'cut', source: 'U.S. Senate inquiry (1912)',
    draw(ctx, u, S) {
      const { v } = S, co = S.at('collided'), na = S.at('North');
      ctx.save(); S.fx.shake(ctx, u, co, 10, 0.6);
      const sea = nightSea(ctx, S, { sea: 640 });
      ctx.save(); ctx.translate(lerp(200, 420, ease.outCubic(tween(u, 0, co + 0.4))), sea + 10); ctx.scale(0.8, 0.8); liner(ctx, S.t, { lights: true, smoke: true }); ctx.restore();
      ctx.save(); ctx.translate(800, sea + 14); iceberg(ctx, 1.25); ctx.restore();
      seaOver(ctx, S, sea + 10);
      ctx.restore();
      S.fx.impact(ctx, u, co, 760, sea - 40, { r: 160, color: '#ffffff' });
      v.label(ctx, 'NORTH ATLANTIC · 14 APRIL', 470, 110, 470, 300, tween(u, na - 0.3, na + 0.1), { color: RED, mono: true, size: 26 });
    },
  },
  { // 38.04 "On April 15, 1912,"
    start: 37.9, title: '2:20 AM', trans: 'push', source: 'Encyclopaedia Britannica',
    draw(ctx, u, S) {
      const { W, v } = S;
      v.board(ctx, 'slate');
      calPage(ctx, S, 270, 420, 15, 'MONDAY', tween(u, 0.1, 0.6), { rot: -0.05 });
      clockFace(ctx, 690, 430, 190, 2, Math.round(lerp(0, 20, tween(u, 0.6, 1.8))), tween(u, 0.4, 0.9));
      v.headline(ctx, 'about *2:20 AM*', W / 2, 880, 74, { at: 1.0, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 40.94 "the ship disappeared beneath the ocean,"
    start: 40.3, title: 'Beneath the Ocean', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, oc = S.at('ocean');
      const sea = nightSea(ctx, S, { sea: 620 }), sk = ease.inOut(tween(u, 0, 2.6));
      ctx.save(); ctx.translate(470 + 200, sea + 20 + sk * 420); ctx.rotate(lerp(0.12, 0.6, sk)); ctx.translate(-200, 0); ctx.scale(0.85, 0.85); liner(ctx, S.t, { lights: sk < 0.5 }); ctx.restore();
      seaOver(ctx, S, sea + 10);
      v.label(ctx, 'GONE', 470, 140, 470, 600, tween(u, oc, oc + 0.4), { color: RED, mono: true, size: 32 });
    },
  },
  { // 43.06 "taking more than 1,500 lives with it."
    start: 42.9, title: 'More Than 1,500 Lives', trans: 'marble', source: 'U.S. Senate and British inquiries (1912)',
    draw(ctx, u, S) {
      const { W, v } = S, t = S.t, li = S.at('lives');
      v.board(ctx, 'slate');
      for (let i = 0; i < 60; i++) { const kk = tween(u, 0.1 + i * 0.02, 0.4 + i * 0.02); if (kk <= 0) continue; const x = 110 + (i % 12) * 65, y = 560 + Math.floor(i / 12) * 60; ctx.save(); ctx.globalAlpha = kk; ctx.beginPath(); ctx.ellipse(x, y - 14 + Math.sin(t * 6 + i) * 2, 6, 11, 0, 0, TAU); ctx.fillStyle = '#ffd27a'; ctx.fill(); ctx.fillStyle = CREAM; ctx.fillRect(x - 6, y, 12, 30); ctx.restore(); }
      v.counter(ctx, W / 2, 260, 0, 1500, tween(u, 0.6, li + 0.2), { size: 170, prefix: '', suffix: '+', label: 'lives lost', color: CREAM, hi: false });
      v.label(ctx, '20 LIFEBOATS · ROOM FOR ~1,178 OF ~2,224', W / 2, 960, W / 2, 900, tween(u, li + 0.3, li + 0.7), { color: RED, mono: true, size: 22 });
    },
  },
  { // 46.42 "Its tragic sinking changed maritime history forever,"
    start: 46.3, title: 'The Inquiries', trans: 'push', source: 'U.S. Senate inquiry; British Wreck Commissioner’s inquiry (1912)',
    draw(ctx, u, S) {
      const { W, v } = S, ma = S.at('maritime');
      v.board(ctx, 'cork');
      v.clipping(ctx, 300, 420, 460, 560, { kind: 'news', masthead: 'U.S. Senate', date: 'WASHINGTON · 1912', headline: 'Inquiry into\nthe loss of\nthe Titanic', lines: ['Hearings begin', 'days after the sinking.'], hiLine: 0, hiK: 1, rot: -0.04, at: 0, enter: 'slap', headSize: 44, textSize: 26 });
      v.clipping(ctx, 650, 520, 460, 560, { kind: 'news', masthead: 'Board of Trade', date: 'LONDON · 1912', headline: 'British Wreck\nCommissioner’s\ninquiry', lines: ['Calls for lifeboats', 'for everyone on board.'], hiLine: 0, hiK: tween(u, ma - 0.2, ma + 0.4), rot: 0.04, at: 0.6, enter: 'slap', headSize: 44, textSize: 26 });
      v.headline(ctx, 'maritime history *changed*', W / 2, 950, 60, { at: ma - 0.3 });
    },
  },
  { // 50.24 "leading to major improvements in international ship safety."
    start: 50.1, title: 'SOLAS, 1914', trans: 'zoom', source: 'IMO (SOLAS 1914); U.S. Coast Guard (International Ice Patrol)',
    draw(ctx, u, S) {
      const { W, v } = S, im = S.at('improvements'), sa = S.at('safety');
      v.board(ctx, 'cream');
      v.headline(ctx, 'SOLAS · 1914', W / 2, 140, 90, { at: 0, font: v.FONT.block });
      v.label(ctx, 'SAFETY OF LIFE AT SEA', W / 2, 250, W / 2, 250, tween(u, 0.2, 0.6), { color: INK, mono: true, size: 24 });
      check(ctx, S, 'Lifeboats for everyone', 140, 440, tween(u, im - 0.2, im + 0.2));
      check(ctx, S, '24-hour radio watch', 140, 560, tween(u, im + 0.4, im + 0.8));
      check(ctx, S, 'International Ice Patrol', 140, 680, tween(u, sa - 0.4, sa));
      v.headline(ctx, 'ship *safety*', W / 2, 900, 70, { at: sa - 0.3 });
    },
  },
  { // 53.84 "A ship built to showcase human greatness"
    start: 53.7, title: 'Human Greatness', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, gr = S.at('greatness');
      ctx.save(); S.cam(lerp(1.0, 1.15, ease.inOut(tween(u, 0, 3.3))), 470, 520);
      const sea = nightSea(ctx, S, { dusk: true, sea: 620 });
      S.fx.rays(ctx, 470, 300, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.4 });
      ctx.save(); ctx.translate(470, sea + 20); ctx.scale(1.0, 1.0); liner(ctx, S.t, { smoke: true, lights: true }); ctx.restore();
      seaOver(ctx, S, sea + 20, { c1: '#20408f', c2: '#3f68bd' });
      ctx.restore();
      v.headline(ctx, 'human *greatness*', W / 2, 950, 74, { at: gr - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 56.00 "became a reminder that even the greatest creations have limits."
    start: 57.0, title: 'Even the Greatest Have Limits', trans: 'marble', source: 'NOAA (wreck found 1985)',
    draw(ctx, u, S) {
      const { W, v } = S, li = S.at('limits');
      wreck(ctx, S, { light: true });
      v.label(ctx, 'WRECK FOUND 1985 · ~3,800 M DEEP', W / 2, 120, 560, 640, tween(u, 0.3, 0.7), { color: INK, mono: true, size: 22 });
      v.headline(ctx, 'even the greatest have *limits*', W / 2, 960, 56, { at: li - 0.6, color: CREAM, accentColor: INK, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 60.56 "Every legend has a beginning."
    start: 60.4, title: 'How It Started', trans: 'swipe', still: true,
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
        c => { const g = c.createLinearGradient(0, -105, 0, 105); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#e8a33a'); c.fillStyle = g; c.fillRect(-100, -105, 200, 210); c.save(); c.translate(0, 40); c.scale(0.22, 0.22); liner(c, S.t, { smoke: true }); c.restore(); c.fillStyle = '#20408f'; c.fillRect(-100, 45, 200, 60); },
        c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -105, 200, 210); c.save(); c.translate(0, 40); c.scale(0.45, 0.45); iceberg(c, 1, { under: true }); c.restore(); c.fillStyle = 'rgba(32,64,143,0.7)'; c.fillRect(-100, 40, 200, 70); },
        c => { c.fillStyle = '#4a4a52'; c.fillRect(-100, -105, 200, 210); whiteStarFlag(c, S, -70, -10, 150, 1); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'waves', gain: 0.35 }, { t: 0.4, type: 'boom', gain: 0.3 }, { t: 1.8, type: 'marker', gain: 0.35 },
  { t: 2.45, type: 'wind', gain: 0.35 }, { t: 3.9, type: 'rumble', gain: 0.35 },
  { t: 4.45, type: 'paper', gain: 0.35 }, { t: 5.3, type: 'stamp', gain: 0.55 },
  { t: 6.45, type: 'swish', gain: 0.35 }, { t: 6.9, type: 'pen', gain: 0.3 }, { t: 7.0, type: 'slam', gain: 0.35 },
  { t: 10.65, type: 'counter', gain: 0.45 }, { t: 12.3, type: 'pin', gain: 0.3 }, { t: 12.6, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 12.9, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 13.15, type: 'clank', gain: 0.4 }, { t: 14.0, type: 'hit', gain: 0.35 }, { t: 14.8, type: 'clank', gain: 0.35 }, { t: 15.6, type: 'hit', gain: 0.3 },
  { t: 16.95, type: 'zoom', gain: 0.3 }, { t: 17.4, type: 'wind', gain: 0.3 },
  { t: 19.05, type: 'swish', gain: 0.3 }, { t: 20.6, type: 'chime', gain: 0.35 }, { t: 20.9, type: 'sparkle', gain: 0.3 },
  { t: 21.55, type: 'slam', gain: 0.35 }, { t: 21.8, type: 'pin', gain: 0.25 }, { t: 22.8, type: 'counter', gain: 0.4 },
  { t: 23.75, type: 'paper', gain: 0.4 }, { t: 26.3, type: 'boom', gain: 0.3 },
  { t: 28.05, type: 'zoom', gain: 0.3 }, { t: 28.7, type: 'pin', gain: 0.3 }, { t: 29.0, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 30.0, type: 'pin', gain: 0.3, pitch: 1.4 },
  { t: 31.05, type: 'swish', gain: 0.35 }, { t: 31.5, type: 'page', gain: 0.35 }, { t: 31.75, type: 'page', gain: 0.35 }, { t: 32.0, type: 'page', gain: 0.35 }, { t: 32.25, type: 'page', gain: 0.35 }, { t: 32.6, type: 'stamp', gain: 0.6 },
  { t: 33.95, type: 'wind', gain: 0.35 }, { t: 34.8, type: 'crack', gain: 0.6 }, { t: 34.9, type: 'rumble', gain: 0.5 },
  { t: 37.95, type: 'tick', gain: 0.35 }, { t: 38.6, type: 'tick', gain: 0.35 }, { t: 39.3, type: 'tick', gain: 0.35 },
  { t: 40.35, type: 'rumble', gain: 0.4 }, { t: 41.2, type: 'waves', gain: 0.4 }, { t: 42.0, type: 'bubble', gain: 0.35 },
  { t: 42.95, type: 'bell', gain: 0.3 }, { t: 43.8, type: 'counter', gain: 0.3 },
  { t: 46.35, type: 'paper', gain: 0.4 }, { t: 46.95, type: 'paper', gain: 0.4, pitch: 1.1 }, { t: 48.0, type: 'marker', gain: 0.35 },
  { t: 50.15, type: 'zoom', gain: 0.3 }, { t: 50.9, type: 'ding', gain: 0.35 }, { t: 51.5, type: 'ding', gain: 0.35, pitch: 1.2 }, { t: 52.3, type: 'ding', gain: 0.35, pitch: 1.4 },
  { t: 53.75, type: 'swish', gain: 0.3 }, { t: 55.3, type: 'sparkle', gain: 0.35 },
  { t: 57.05, type: 'bubble', gain: 0.3 }, { t: 58.5, type: 'rumble', gain: 0.25 },
  { t: 60.6, type: 'strum', gain: 0.45 }, { t: 61.5, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 76, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 6.4, mood: 'intro' }, { from: 6.4, to: 31.0, mood: 'groove' }, { from: 31.0, to: 42.9, mood: 'tense' },
    { from: 42.9, to: 50.1, mood: 'sad' }, { from: 50.1, to: 57.0, mood: 'triumph' }, { from: 57.0, to: 60.4, mood: 'sad' },
    { from: 60.4, to: 64.8, mood: 'end' },
  ],
};
