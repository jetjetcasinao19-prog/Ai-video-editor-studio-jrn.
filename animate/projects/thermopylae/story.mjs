// "How 300 Spartans Held Thermopylae" — OTTOMAN VOX: Xerxes' Persian army
// marches on Greece in 480 BC; Leonidas, his 300 Spartans and other Greeks
// hold the narrow pass of Thermopylae for days, until a local man shows the
// Persians a mountain path; surrounded, they fight to the end — a lost battle
// that became one of the most famous stands in history.
// Ottoman-miniature cutouts on a Vox research board: Spartan hoplites and
// Persian Immortals, real maps (Xerxes' route), a top-down diagram of the pass
// that plays out the battle, the secret path drawn in red marker.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Battle of Thermopylae, 480 BC (late summer), Xerxes I's invasion of
//   Greece; the Persian army crossed the Hellespont at Abydos and came down
//   through Thrace, Macedon and Thessaly.
// - Leonidas I, king of Sparta, led about 7,000 Greeks including 300 Spartans.
// - Persian army: modern estimates around 100,000–150,000+ (Herodotus claimed
//   millions) — shown as "100,000+ (modern estimates)".
// - Thermopylae = "hot gates" (hot springs), a narrow pass between the
//   mountains and the Malian Gulf; the Greeks rebuilt the old Phocian wall.
// - The Greeks held for two days; on the third the Persians, guided by
//   Ephialtes of Trachis over the Anopaea path, came round behind them.
//   Leonidas sent most of the army away and stayed (300 Spartans, about 700
//   Thespians, 400 Thebans); they were overwhelmed.
// Sources: Herodotus, Histories VII; Britannica "Battle of Thermopylae".
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How 300 Spartans Held Thermopylae',
  slug: 'thermopylae-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.3,
  voice: 'voice.mp3',
  seed: 480,
  captionChars: 18,
  hook: { text: '300 vs an *EMPIRE*', label: 'THERMOPYLAE', until: 3.0, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 54.0 },
  freezes: [{ t: 30.9, dur: 0.85, label: 'THE TRAITOR.', y: 0.24 }],
};

// ---------- the cast ----------
const PERSIAN = { robe: '#c8a23a', robeP: 'dots', robePc: '#7a3a8a', inner: '#7a3a8a', sash: '#2f6fb3', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#2a1d14', mustache: true };
const LOCAL = { robe: '#6a5a48', inner: '#d8c9a8', sash: '#3a3530', hat: 'cap', hatColor: '#4a4038', beard: 'short', beardColor: '#3a2a20' };
const RED = '#b8281c', BLUE = '#2f6fb3', BRONZE = '#c08a3e', BRONZE_D = '#8f6224', PERS = '#c8a23a';
const bc = y => (y < 0 ? -y + ' BC' : 'AD ' + y);
const spear = h => { h.beginPath(); h.moveTo(0, 70); h.lineTo(0, -300); h.strokeStyle = '#6a4a2a'; h.lineWidth = 5; h.stroke(); };

// ---------- props drawn for this story ----------
// A Spartan hoplite, front view: red cloak, bronze helmet with a crest, round
// bronze shield with the Λ (Lakedaimon), spear. Feet at y = 0, ~ 380·s tall.
function hoplite(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0; c.save(); c.scale(s, s);
  // cloak
  c.beginPath(); c.moveTo(-60, -280); c.quadraticCurveTo(-110, -150, -100 + Math.sin(t * 3) * 6, -30); c.lineTo(100 + Math.sin(t * 3 + 1) * 6, -30); c.quadraticCurveTo(110, -150, 60, -280); c.closePath(); k.fillStroke(c, RED, P.ink, 2.5);
  // spear
  c.beginPath(); c.moveTo(70, 10); c.lineTo(70, -420); k.stroke(c, '#6a4a2a', 6);
  c.beginPath(); c.moveTo(70, -450); c.lineTo(62, -414); c.lineTo(78, -414); c.closePath(); k.fillStroke(c, '#c9cdd0', P.ink, 1.5);
  // legs with greaves, tunic, cuirass
  for (const x of [-22, 22]) { k.rect(c, x - 13, -110, 26, 104, '#e5bf95', P.ink, 2); k.rect(c, x - 15, -86, 30, 70, BRONZE, P.ink, 2); k.rect(c, x - 16, -8, 32, 8, '#5a3a20', P.ink, 1.5); }
  c.beginPath(); c.moveTo(-52, -170); c.lineTo(52, -170); c.lineTo(58, -106); c.lineTo(-58, -106); c.closePath(); k.fillStroke(c, '#a8281c', P.ink, 2);
  for (let i = -4; i <= 4; i++) k.rect(c, i * 12 - 5, -118, 10, 22, BRONZE, P.ink, 1);
  c.beginPath(); c.moveTo(-46, -270); c.lineTo(46, -270); c.lineTo(52, -168); c.lineTo(-52, -168); c.closePath(); k.fillStroke(c, BRONZE, P.ink, 2.5);
  c.beginPath(); c.moveTo(-24, -240); c.quadraticCurveTo(0, -224, 24, -240); c.moveTo(-28, -205); c.quadraticCurveTo(0, -192, 28, -205); k.stroke(c, BRONZE_D, 2);
  k.circle(c, 62, -232, 15, '#e5bf95', P.ink, 2);
  // head: Corinthian helmet with eye slits and a red horsehair crest
  c.save(); c.translate(0, -320);
  c.beginPath(); c.moveTo(-30, 46); c.lineTo(-34, -10); c.quadraticCurveTo(0, -52, 34, -10); c.lineTo(30, 46); c.lineTo(10, 50); c.lineTo(6, 14); c.lineTo(-6, 14); c.lineTo(-10, 50); c.closePath(); k.fillStroke(c, BRONZE, P.ink, 2.5);
  c.fillStyle = P.ink; c.beginPath(); c.moveTo(-24, -2); c.lineTo(-4, 0); c.lineTo(-4, 10); c.lineTo(-22, 8); c.closePath(); c.moveTo(24, -2); c.lineTo(4, 0); c.lineTo(4, 10); c.lineTo(22, 8); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-4, -40); c.lineTo(-4, -60); c.quadraticCurveTo(0, -66, 4, -60); c.lineTo(4, -40); k.fillStroke(c, BRONZE_D, P.ink, 1.5);
  c.beginPath(); c.moveTo(-40, -70); c.quadraticCurveTo(0, -112 + Math.sin(t * 4) * 3, 44, -66); c.quadraticCurveTo(58, -30, 50, -10); c.quadraticCurveTo(10, -76, -40, -58); c.closePath(); k.fillStroke(c, RED, P.ink, 2);
  c.restore();
  // shield (hoplon) with Λ
  if (o.shield !== false) {
    c.save(); c.translate(-46, -190); c.rotate(o.shieldRot || 0);
    k.circle(c, 0, 0, 92, BRONZE, P.ink, 3); k.circle(c, 0, 0, 78, '#d7a34a', BRONZE_D, 2);
    c.beginPath(); c.moveTo(-40, 44); c.lineTo(0, -48); c.lineTo(40, 44); k.stroke(c, RED, 16);
    c.restore();
  }
  c.restore();
}
// A shield lying on the ground (after the battle). Centre (0,0).
function fallenShield(c, k, s = 1, crack = 0) {
  const P = k.P; c.save(); c.scale(s, s * 0.55);
  k.circle(c, 0, 0, 120, BRONZE, P.ink, 4); k.circle(c, 0, 0, 102, '#d7a34a', BRONZE_D, 3);
  c.beginPath(); c.moveTo(-52, 58); c.lineTo(0, -62); c.lineTo(52, 58); k.stroke(c, RED, 20);
  if (crack > 0) { c.globalAlpha = clamp(crack * 2); c.beginPath(); c.moveTo(10, -110); c.lineTo(-10, -40); c.lineTo(20, 10); c.lineTo(-6, 70); c.lineTo(10, 110); k.stroke(c, P.ink, 5); }
  c.restore();
}
// The pass at Thermopylae seen from above (west on the left): sea (the
// Malian Gulf) along the top, mountains along the bottom, the narrow road in
// between with the Phocian wall. o: { persians, waves, path, rear, fall, t, labels }
function passDiagram(ctx, S, o = {}) {
  const { v } = S, VP = v.VP, t = S.t;
  const coastY = x => 330 + 70 * Math.exp(-(((x - 470) / 140) ** 2)) + Math.sin(x / 40) * 6;
  const hillY = x => 640 - 90 * Math.exp(-(((x - 470) / 150) ** 2)) + Math.sin(x / 55) * 8;
  // sea
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(940, 0); for (let x = 940; x >= 0; x -= 10) ctx.lineTo(x, coastY(x)); ctx.closePath();
  ctx.fillStyle = '#8fc0dc'; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = (i * 137) % 900 + 20 + Math.sin(t + i) * 6, y = 40 + (i * 71) % 260; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 8, x + 20, y); ctx.quadraticCurveTo(x + 30, y + 8, x + 40, y); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#2f6a9a'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= 940; x += 10) x ? ctx.lineTo(x, coastY(x)) : ctx.moveTo(x, coastY(x)); ctx.stroke(); ctx.restore();
  // mountains: contour lines + hatching
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 1060); for (let x = 0; x <= 940; x += 10) ctx.lineTo(x, hillY(x)); ctx.lineTo(940, 1060); ctx.closePath();
  ctx.fillStyle = '#b79a6a'; ctx.fill(); ctx.clip();
  for (let r = 1; r < 7; r++) { ctx.strokeStyle = `rgba(90,60,30,${0.25 + r * 0.05})`; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= 940; x += 10) { const y = hillY(x) + r * 55 + Math.sin(x / 70 + r) * 12; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= 940; x += 10) x ? ctx.lineTo(x, hillY(x)) : ctx.moveTo(x, hillY(x)); ctx.stroke(); ctx.restore();
  // the Phocian wall across the narrowest point
  const wx = 540; ctx.save(); ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 14; ctx.setLineDash([16, 6]); ctx.beginPath(); ctx.moveTo(wx, coastY(wx) + 4); ctx.lineTo(wx, hillY(wx) - 4); ctx.stroke(); ctx.restore();
  const tok = (x, y, col, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fillRect(x - 11, y - 8, 22, 16); ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.strokeRect(x - 11, y - 8, 22, 16); ctx.restore(); };
  // Greeks: a phalanx in front of the wall
  const fall = o.fall || 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, gone = clamp(fall * 1.6 - (i % 7) / 10); tok(470 + c * 24, 438 + r * 22, BLUE, 1 - gone); }
  // Persians pour in from the west, in waves against the phalanx
  const n = Math.round(70 * clamp(o.persians ?? 0)), wv = o.waves ? Math.max(0, Math.sin(t * 5)) * 30 : 0;
  for (let i = 0; i < n; i++) { const col = i % 7, row = Math.floor(i / 7), x = 420 - row * 36 - (i % 2) * 10 + (row < 3 ? wv : 0) + fall * 70, y = 432 + col * 18 + Math.sin(i * 7.3) * 4; tok(x, y, PERS); }
  // the secret path over the mountains to the Greek rear
  if ((o.path ?? 0) > 0) {
    const pts = []; for (let i = 0; i <= 40; i++) { const f = i / 40; pts.push([lerp(160, 760, f), lerp(660, 560, f) + Math.sin(f * Math.PI) * 300]); }
    v.marker(ctx, pts, o.path, RED, 9);
  }
  // Persians behind the Greeks
  const rear = o.rear || 0; for (let i = 0; i < 24; i++) { const a = clamp(rear * 1.5 - i / 30); if (a <= 0) continue; tok(lerp(800, 600 + (i % 4) * 28, a), 430 + Math.floor(i / 4) * 20, PERS, a); }
  if (o.labels !== false) {
    const lab = (s, x, y, col) => { ctx.save(); ctx.font = v.FONT.mono(24); ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = VP.cream; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); };
    lab('MALIAN GULF', 470, 130, '#2f6a9a'); lab('MOUNTAINS', 470, 880, '#5a3a20'); lab('WALL', wx + 52, 380, '#6a5a48');
    if ((o.persians ?? 0) > 0.2) lab('PERSIANS', 180, 400, '#8f6c14');
    lab('GREEKS', 506, 570, BLUE);
  }
}
// A stone stele with a Spartan shield carved on it. Base centre (0,0).
function stele(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-120, 0); c.lineTo(-100, -440); c.quadraticCurveTo(0, -500, 100, -440); c.lineTo(120, 0); c.closePath(); k.fillStroke(c, '#d8d2c2', P.ink, 3);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-80, -380 + i * 12); c.lineTo(80, -380 + i * 12); k.stroke(c, 'rgba(90,80,60,0.45)', 2); }
  k.circle(c, 0, -210, 80, '#c9c2ae', P.ink, 2.5);
  c.beginPath(); c.moveTo(-36, -170); c.lineTo(0, -255); c.lineTo(36, -170); k.stroke(c, RED, 12);
  for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) { c.save(); c.translate(sg * (40 + i * 10), -100 + i * 4); c.rotate(sg * (0.6 + i * 0.1)); c.beginPath(); c.ellipse(0, 0, 6, 15, 0, 0, TAU); k.fillStroke(c, '#5f9a4a', P.ink, 1); c.restore(); }
  k.rect(c, -140, -10, 280, 30, '#bfb8a6', P.ink, 2.5);
  c.restore();
}

export const scenes = [
  { // 0.22 "An enormous Persian army was marching"
    start: 0, title: 'Thermopylae',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, en = S.at('enormous');
      v.dolly(ctx, [
        { z: 2.4, blur: 3, draw: c => { v.board(c, 'kraft'); for (let i = 0; i < 12; i++) k.figure(c, 20 + i * 82, 520, { ...PERSIAN, s: 0.7, walk: S.t * 8 + i, hold: spear }); } },
        { z: 1.5, draw: c => { for (let i = 0; i < 7; i++) v.cutout(c, 40 + i * 150, 660, { w: 150, h: 380, ox: 75, oy: 360, at: 0.04 * i, enter: 'up', border: 7 }, cc => k.figure(cc, 0, 0, { ...PERSIAN, s: 1.05, walk: S.t * 8 + i * 1.7, hold: spear })); } },
        { z: 1, draw: c => { for (let i = 0; i < 4; i++) v.cutout(c, 110 + i * 240, 820, { w: 240, h: 560, ox: 120, oy: 540, at: 0.1 + i * 0.07, enter: 'up', border: 9 }, cc => k.figure(cc, 0, 0, { ...PERSIAN, s: 1.55, walk: S.t * 8 + i * 2.3, hold: spear })); } },
      ], { from: [W / 2 + 70, H / 2, 1.06], to: [W / 2 - 50, H / 2, 1.0], a: 0, b: 2.4 });
      v.label(ctx, 'PERSIA', 760, 100, 640, 230, tween(u, en + 0.6, en + 1.0), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.20 "marching to conquer Greece,"
    start: 2.45, title: 'To Conquer Greece', trans: 'zoom', source: 'Natural Earth · Herodotus VII',
    draw(ctx, u, S) {
      const { W, H, v } = S, gr = S.at('Greece');
      v.map(ctx, 0, 0, W, H, { center: [32, 38], span: 34, style: 'night', graticule: false,
        spread: [{ names: 'persianEmpire', color: PERS, k: tween(u, 0, 1.4), from: 'Sardis', reach: 1400, pattern: 'dots' }],
        highlight: { Greece: { color: BLUE, k: tween(u, gr - 0.3, gr + 0.2) } },
        routes: [{ path: 'xerxes480', k: tween(u, 0.2, 2.0, ease.linear), color: RED, lw: 8, march: { n: 4, s: 0.15, gap: 40, robe: PERS, hat: 'turban', flagColor: RED } }],
        cities: [{ at: 'Sardis', name: 'SARDIS', k: tween(u, 0, 0.4), size: 24, dy: 46 }] });
      v.headline(ctx, 'to conquer *GREECE*', W / 2, 980, 62, { at: gr - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 4.70 "but standing in its way"
    start: 4.6, title: 'Standing in Its Way', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('standing');
      S.fx.shake(ctx, u, st + 0.15, 9, 0.4);
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 560, 420);
      v.cutout(ctx, W / 2 + 40, 1010, { w: 460, h: 860, ox: 240, oy: 840, at: st - 0.25, enter: 'slap', border: 12 }, c => hoplite(c, k, 1.9, { t: S.t }));
      v.headline(ctx, 'in its *way*', W / 2, 120, 76, { at: st + 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 6.06 "was a small force of Greek warriors."
    start: 6.85, title: 'A Small Force', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, sm = S.at('small'), gw = S.at('warriors');
      v.board(ctx, 'grid');
      ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(120 + i * 240, 820); ctx.scale(2.05, 2.05); k.figure(ctx, 0, 0, { ...PERSIAN, s: 1, robe: '#3a3530', robeP: null, inner: '#3a3530', sash: '#3a3530', hatColor: '#3a3530', hold: spear }); ctx.restore(); } ctx.restore();
      for (let i = 0; i < 5; i++) v.cutout(ctx, 300 + i * 85, 960, { w: 110, h: 220, ox: 55, oy: 210, at: 0.05 + i * 0.08, enter: 'up', border: 6 }, c => hoplite(c, k, 0.5, { t: S.t + i }));
      v.headline(ctx, 'a *small* force', W / 2, 70, 66, { at: sm - 0.9 });
      void gw;
    },
  },
  { // 9.28 "Led by King Leonidas,"
    start: 9.05, title: 'King Leonidas', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, le = S.at('Leonidas');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 460, 600, 760, { rot: -0.03, at: 0, enter: 'drop', caption: 'Leonidas I, king of Sparta', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); c.translate(w / 2 + 30, h + 330); hoplite(c, k, 2.6, { t: S.t, shield: false }); });
      v.pin(ctx, W / 2, 90, RED, 16);
      v.headline(ctx, 'KING *LEONIDAS*', W / 2, 960, 74, { at: le - 0.3 });
    },
  },
  { // 10.82 "three hundred Spartans"
    start: 10.65, title: '300 Spartans', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, th = S.at('three');
      v.board(ctx, 'grid');
      for (let i = 0; i < 300; i++) { const at = 0.05 + i * 0.0035; if (u < at) continue; const p = ease.outBack(clamp((u - at) / 0.15)), x = 110 + (i % 20) * 38, y = 330 + Math.floor(i / 20) * 42;
        ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fillStyle = BRONZE; ctx.fill(); ctx.strokeStyle = '#1d1a17'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-7, 7); ctx.lineTo(0, -8); ctx.lineTo(7, 7); ctx.strokeStyle = RED; ctx.lineWidth = 3.5; ctx.stroke(); ctx.restore(); }
      v.counter(ctx, W / 2, 170, 0, 300, tween(u, th - 0.1, th + 0.9), { size: 140, label: 'Spartans' });
    },
  },
  { // 12.12 "joined other Greek soldiers"
    start: 12.0, title: 'Other Greeks', trans: 'slide', source: 'Natural Earth · Herodotus VII',
    draw(ctx, u, S) {
      const { W, H, v } = S, jo = S.at('joined');
      const go = (from, i) => ({ from, to: 'Thermopylae', k: tween(u, 0.1 + i * 0.15, 1.2 + i * 0.15), color: BLUE, lw: 6, bend: 0.12 });
      v.map(ctx, 0, 0, W, H, { center: [22.8, 38.1], span: 5.2, style: 'atlas', detail: '50m', graticule: false,
        routes: [go('Sparta', 0), go('Corinth', 1), go('Thespiae', 2), go('Thebes', 3)],
        cities: [{ at: 'Sparta', name: 'SPARTA', k: 1, color: RED, size: 28 }, { at: 'Corinth', name: 'CORINTH', k: tween(u, 0.3, 0.7), size: 22, dx: 60, dy: 30 }, { at: 'Thebes', name: 'THEBES', k: tween(u, 0.5, 0.9), size: 22, dx: 70, dy: 0 }, { at: 'Thermopylae', name: 'THERMOPYLAE', k: tween(u, 0.9, 1.3), color: BLUE, pulse: true, size: 26 }] });
      v.counter(ctx, W / 2, 960, 0, 7000, tween(u, jo, jo + 1.2), { size: 90, prefix: '≈ ', label: 'Greeks in all' });
    },
  },
  { // 14.38 "to defend a narrow mountain pass"
    start: 14.4, title: 'A Narrow Pass', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, na = S.at('narrow');
      S.cam(lerp(1.0, 1.25, ease.inOut(tween(u, 0, 1.9))), 520, 500);
      v.board(ctx, 'grid');
      passDiagram(ctx, S, { labels: true });
      v.arrow(ctx, 600, 330, 600, 420, tween(u, na - 0.1, na + 0.3), RED, 8, 0, 1);
      v.arrow(ctx, 600, 640, 600, 560, tween(u, na - 0.1, na + 0.3), RED, 8, 0, 2);
      v.headline(ctx, '*NARROW*', 720, 490, 46, { at: na + 0.2, font: v.FONT.block, color: RED });
      void W;
    },
  },
  { // 15.86 "called Thermopylae."
    start: 16.3, title: 'Thermopylae', trans: 'cut', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, th = S.at('Thermopylae');
      const cam = v.fly([{ at: 0, center: [23.5, 38.6], span: 9 }, { at: 1.2, center: 'Thermopylae', span: 2.6 }]);
      v.map(ctx, 0, 0, W, H, { ...cam, style: 'earth', detail: '50m', graticule: false, compass: { k: tween(u, 0.1, 0.5), x: 830, y: 950, r: 50 },
        cities: [{ at: 'Thermopylae', name: 'THERMOPYLAE', k: tween(u, 0, 0.4), pulse: true, color: RED, size: 40 }],
        labels: [{ at: [22.53, 38.5], text: '"HOT GATES"', k: tween(u, th + 0.3, th + 0.7), size: 34, color: '#fbf7ec' }] });
    },
  },
  { // 18.28 "In 480 BC,"
    start: 18.1, title: '480 BC', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('480');
      v.board(ctx, 'cream');
      k.stamp(ctx, '480 BC', W / 2, 460, 170, tween(u, yr - 0.15, yr + 0.15), -0.08, RED);
      v.cutout(ctx, 200, 940, { w: 160, h: 320, ox: 80, oy: 300, at: 0.05, enter: 'up', border: 7, rot: -0.04 }, c => hoplite(c, k, 0.72, { t: S.t }));
      v.cutout(ctx, 740, 940, { w: 170, h: 340, ox: 85, oy: 320, at: 0.15, enter: 'up', border: 7, rot: 0.04 }, c => k.figure(c, 0, 0, { ...PERSIAN, s: 0.95, face: -1, hold: spear }));
      v.headline(ctx, 'vs', W / 2, 820, 80, { at: yr + 0.4, font: v.FONT.block, color: RED });
    },
  },
  { // 19.32 "the Persian army arrived."
    start: 19.8, title: 'The Persians Arrive', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ar = S.at('arrived');
      v.board(ctx, 'grid');
      passDiagram(ctx, S, { persians: tween(u, 0.1, ar - 0.8 + 1.0, ease.linear) });
      S.fx.burst(ctx, u, ar - 0.3, 260, 470, { kind: 'dust', n: 20 });
      v.headline(ctx, 'the Persians *arrived*', W / 2, 990, 58, { at: ar - 0.3 });
    },
  },
  { // 22.22 "Despite being heavily outnumbered,"
    start: 22.1, title: 'Outnumbered', trans: 'whip', source: 'Modern estimates; Herodotus claimed millions',
    draw(ctx, u, S) {
      const { W, v } = S, ou = S.at('outnumbered');
      v.board(ctx, 'grid');
      v.bars(ctx, 150, 220, 640, 620, [7000, 100000], ['GREEKS', 'PERSIANS'], tween(u, 0.2, ou + 0.4), { focus: 1, valueText: n => (n >= 100000 ? '100,000+' : '≈ 7,000') });
      v.headline(ctx, 'heavily *outnumbered*', W / 2, 960, 62, { at: ou - 0.3 });
    },
  },
  { // 24.38 "the Greeks held their position for days,"
    start: 24.2, title: 'They Held', trans: 'push', source: 'Herodotus VII',
    draw(ctx, u, S) {
      const { k, W, v } = S, he = S.at('held'), da = S.at('days');
      v.board(ctx, 'grid');
      passDiagram(ctx, S, { persians: 1, waves: true });
      for (let i = 0; i < 2; i++) { const at = da - 0.5 + i * 0.35; if (u > at) k.stamp(ctx, i ? 'DAY 2' : 'DAY 1', 240 + i * 300, 980, 56, tween(u, at, at + 0.25), -0.06 + i * 0.1, RED); }
      v.circle(ctx, 506, 480, 90, 80, tween(u, he - 0.1, he + 0.4), RED, 8);
      void W;
    },
  },
  { // 27.50 "but a local man revealed"
    start: 27.3, title: 'A Local Man', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, lo = S.at('local'), re = S.at('revealed');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, 380, 560, 360);
      v.cutout(ctx, 380, 1020, { w: 330, h: 720, ox: 165, oy: 700, at: lo - 0.3, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...LOCAL, s: 2.1, armF: [lerp(0.4, -1.0, tween(u, re - 0.3, re, ease.outBack)), 0.3], look: 1 }));
      v.cutout(ctx, 790, 1010, { w: 260, h: 600, ox: 130, oy: 580, at: lo, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...PERSIAN, s: 1.7, face: -1, look: -1, hold: spear }));
      v.label(ctx, 'EPHIALTES', 640, 180, 420, 330, tween(u, lo + 0.3, lo + 0.7), { color: RED, mono: true, size: 28 });
    },
  },
  { // 28.90 "a secret mountain path to the Persians."
    start: 29.2, title: 'The Secret Path', trans: 'zoom', source: 'Herodotus VII',
    draw(ctx, u, S) {
      const { W, v } = S, se = S.at('secret'), pa = S.at('path');
      v.board(ctx, 'grid');
      passDiagram(ctx, S, { persians: 1, path: tween(u, se - 0.2, pa + 1.0, ease.linear) });
      v.headline(ctx, '*SECRET* PATH', 470, 990, 64, { at: se - 0.1, font: v.FONT.block, hi: '#f4a39b' });
      void W;
    },
  },
  { // 32.20 "The Greek defenders were eventually surrounded."
    start: 32.05, title: 'Surrounded', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, su = S.at('surrounded');
      S.fx.punch(ctx, u, su + 0.2, 0.08, 0.45, 520, 480);
      v.board(ctx, 'grid');
      passDiagram(ctx, S, { persians: 1, path: 1, rear: tween(u, 0.2, su + 0.2, ease.linear) });
      v.circle(ctx, 540, 480, 230, 110, tween(u, su, su + 0.5), RED, 10);
      k.stamp(ctx, 'SURROUNDED', W / 2, 990, 80, tween(u, su + 0.3, su + 0.6), -0.06, RED);
    },
  },
  { // 35.36 "Leonidas and many of his warriors"
    start: 35.2, title: 'Leonidas Stays', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, le = S.at('Leonidas');
      v.board(ctx, 'kraft');
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(184,40,28,0.3)', alpha: 0.4 });
      for (let i = 0; i < 4; i++) v.cutout(ctx, 120 + i * 233, 1010, { w: 190, h: 420, ox: 95, oy: 400, at: 0.35 + i * 0.08, enter: 'up', border: 7 }, c => hoplite(c, k, 0.95, { t: S.t + i }));
      v.cutout(ctx, W / 2, 860, { w: 430, h: 820, ox: 225, oy: 800, at: le - 0.2, enter: 'slap', border: 12 }, c => hoplite(c, k, 1.8, { t: S.t, shieldRot: -0.1 }));
    },
  },
  { // 37.04 "refused to retreat."
    start: 37.0, title: 'No Retreat', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, rf = S.at('refused'), rt = S.at('retreat');
      v.board(ctx, 'grid');
      ctx.save(); ctx.font = v.FONT.block(132); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const p = ease.outBack(clamp((u - (rf - 0.1)) / 0.3));
      if (p > 0) { ctx.translate(W / 2, 330); ctx.scale(p, p); ctx.fillStyle = '#1d1a17'; ctx.fillText('RETREAT', 0, 0); } ctx.restore();
      v.cross(ctx, W / 2, 330, 300, tween(u, rt - 0.1, rt + 0.3), RED, 18);
      v.cutout(ctx, W / 2, 1020, { w: 330, h: 560, ox: 170, oy: 540, at: 0, enter: 'up', border: 9 }, c => hoplite(c, k, 1.25, { t: S.t }));
      v.headline(ctx, 'refused', 230, 620, 70, { at: rf - 0.1, font: v.FONT.hand, color: RED });
    },
  },
  { // 39.32 "They fought until the defense"
    start: 39.1, title: 'They Fought', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('fought');
      for (const h of [fo, fo + 0.6, fo + 1.1]) S.fx.shake(ctx, u, h, 7, 0.25);
      v.board(ctx, 'slate');
      ctx.save(); ctx.strokeStyle = '#d8cdb4'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const f = ((u * 1.4 + i * 0.137) % 1), x = (i * 173) % 1000 - 60 + f * 260, y = -60 + f * 900; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 36, y + 120); ctx.stroke(); } ctx.restore();
      for (let i = 0; i < 3; i++) v.cutout(ctx, 200 + i * 270, 1010, { w: 260, h: 560, ox: 130, oy: 540, at: 0.05 + i * 0.1, enter: 'up', border: 9 }, c => hoplite(c, k, 1.25, { t: S.t + i, shieldRot: -0.5 + Math.sin(S.t * 6 + i) * 0.08 }));
      v.headline(ctx, 'they *fought*', W / 2, 130, 74, { at: fo - 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 40.96 "was finally overwhelmed."
    start: 40.9, title: 'Overwhelmed', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ov = S.at('overwhelmed');
      v.board(ctx, 'grid');
      passDiagram(ctx, S, { persians: 1, path: 1, rear: 1, fall: tween(u, 0.1, ov + 0.6, ease.linear) });
      S.fx.burst(ctx, u, ov, 506, 480, { kind: 'dust', n: 26 });
      k.stamp(ctx, 'OVERWHELMED', W / 2, 990, 74, tween(u, ov + 0.1, ov + 0.4), -0.05, RED);
    },
  },
  { // 43.42 "The Greeks lost the battle,"
    start: 43.25, title: 'Lost', trans: 'burn',
    draw(ctx, u, S) {
      const { k, W, v } = S, lo = S.at('lost');
      v.board(ctx, 'kraft');
      S.fx.spotlight(ctx, u, 0, W / 2, 620, 380);
      v.cutout(ctx, W / 2, 620, { w: 560, h: 380, at: 0.05, enter: 'drop', border: 10, rot: 0.05 }, c => fallenShield(c, k, 2.0, tween(u, lo, lo + 0.4)));
      v.headline(ctx, 'they *lost*', W / 2, 960, 74, { at: lo - 0.2 });
    },
  },
  { // 45.36 "but their resistance became one of the most famous stories"
    start: 45.3, title: 'Remembered', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('resistance'), fa = S.at('famous');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, W / 2, 400, u, { color: 'rgba(201,162,39,0.4)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 860, { w: 360, h: 620, ox: 180, oy: 590, at: 0, enter: 'up', border: 11 }, c => stele(c, k, 1.15));
      v.headline(ctx, 'their *resistance*', W / 2, 110, 70, { at: re - 0.2 });
      S.fx.burst(ctx, u, fa, W / 2, 320, { kind: 'petals', n: 24 });
    },
  },
  { // 48.34 "in ancient military history."
    start: 48.2, title: 'Military History', trans: 'slide',
    draw(ctx, u, S) {
      const { W, v } = S, an = S.at('ancient');
      v.board(ctx, 'cream');
      const X = v.timeline(ctx, 80, 640, 780, -520, -180, tween(u, 0, 0.8), [
        { y: -480, text: 'Thermopylae', k: tween(u, an - 0.4, an + 0.1), color: RED },
        { y: -331, text: 'Gaugamela', k: tween(u, 0.5, 0.9), color: '#9a9488' },
        { y: -216, text: 'Cannae', k: tween(u, 0.8, 1.2), color: '#9a9488' },
      ], { step: 20, fmt: bc });
      v.circle(ctx, X(-480), 590, 115, 80, tween(u, an + 0.2, an + 0.8), RED, 9);
      v.headline(ctx, 'military *history*', W / 2, 230, 78, { at: an - 0.3 });
    },
  },
  { // 51.66 "Every legend has a beginning."
    start: 51.5, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.translate(0, 95); hoplite(c, k, 0.42, { t: 0 }); }, c => fallenShield(c, k, 0.7), c => { c.translate(0, 95); k.figure(c, 0, 0, { ...PERSIAN, s: 0.55, hold: spear }); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'footsteps', gain: 0.5 }, { t: 0.1, type: 'rumble', gain: 0.4 }, { t: 0.9, type: 'hooves', gain: 0.3 }, { t: 2.0, type: 'marker', gain: 0.3 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 3.4, type: 'pin', gain: 0.35 }, { t: 3.6, type: 'marker', gain: 0.35 },
  { t: 4.75, type: 'slam', gain: 0.55 }, { t: 5.0, type: 'sword', gain: 0.35 },
  { t: 6.9, type: 'pop', gain: 0.3 }, { t: 7.1, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 7.3, type: 'pop', gain: 0.3, pitch: 1.4 },
  { t: 9.1, type: 'shutter', gain: 0.35 }, { t: 9.7, type: 'marker', gain: 0.4 },
  { t: 10.75, type: 'counter', gain: 0.45 }, { t: 11.9, type: 'ding', gain: 0.3 },
  { t: 12.1, type: 'swish', gain: 0.3 }, { t: 12.6, type: 'pin', gain: 0.3 }, { t: 13.0, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 13.3, type: 'counter', gain: 0.35 },
  { t: 14.5, type: 'zoom', gain: 0.3 }, { t: 14.6, type: 'marker', gain: 0.4 }, { t: 15.0, type: 'marker', gain: 0.35, pitch: 1.2 },
  { t: 16.4, type: 'swish', gain: 0.3 }, { t: 16.9, type: 'pin', gain: 0.4 },
  { t: 18.2, type: 'reverse', gain: 0.3 }, { t: 18.3, type: 'stamp', gain: 0.55 }, { t: 19.0, type: 'sword', gain: 0.35 },
  { t: 19.9, type: 'footsteps', gain: 0.45 }, { t: 20.0, type: 'rumble', gain: 0.4 }, { t: 20.5, type: 'hooves', gain: 0.3 },
  { t: 22.2, type: 'clack', gain: 0.3 }, { t: 23.3, type: 'hit', gain: 0.4 },
  { t: 24.3, type: 'slam', gain: 0.4 }, { t: 24.8, type: 'marker', gain: 0.35 }, { t: 25.6, type: 'stamp', gain: 0.45 }, { t: 25.95, type: 'stamp', gain: 0.45, pitch: 1.1 },
  { t: 27.4, type: 'reverse', gain: 0.3 }, { t: 28.0, type: 'marker', gain: 0.35 },
  { t: 29.3, type: 'marker', gain: 0.45 }, { t: 30.2, type: 'marker', gain: 0.4, pitch: 1.1 },
  { t: 32.2, type: 'footsteps', gain: 0.4 }, { t: 33.8, type: 'marker', gain: 0.4 }, { t: 34.1, type: 'boom', gain: 0.5 }, { t: 34.25, type: 'stamp', gain: 0.5 },
  { t: 35.3, type: 'sword', gain: 0.4 }, { t: 35.4, type: 'slam', gain: 0.5 },
  { t: 37.1, type: 'stamp', gain: 0.4 }, { t: 38.1, type: 'marker', gain: 0.5 },
  { t: 39.2, type: 'sword', gain: 0.4 }, { t: 39.35, type: 'clank', gain: 0.4 }, { t: 39.9, type: 'clank', gain: 0.4, pitch: 1.1 }, { t: 40.4, type: 'clank', gain: 0.4, pitch: 0.9 },
  { t: 41.0, type: 'rumble', gain: 0.4 }, { t: 41.6, type: 'boom', gain: 0.5 }, { t: 41.95, type: 'stamp', gain: 0.45 },
  { t: 43.3, type: 'fire', gain: 0.3 }, { t: 43.8, type: 'crack', gain: 0.45 },
  { t: 45.4, type: 'reverse', gain: 0.3 }, { t: 46.3, type: 'hit', gain: 0.4 }, { t: 47.3, type: 'sparkle', gain: 0.35 },
  { t: 48.3, type: 'swish', gain: 0.3 }, { t: 48.7, type: 'pin', gain: 0.3 }, { t: 49.0, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 49.3, type: 'pin', gain: 0.3, pitch: 1.4 }, { t: 49.5, type: 'marker', gain: 0.4 },
  { t: 51.7, type: 'strum', gain: 0.45 }, { t: 52.6, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 90, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 9.05, mood: 'tense' }, { from: 9.05, to: 18.1, mood: 'groove' },
    { from: 18.1, to: 27.3, mood: 'drive' }, { from: 27.3, to: 35.2, mood: 'tense' }, { from: 35.2, to: 43.25, mood: 'drive' },
    { from: 43.25, to: 48.2, mood: 'sad' }, { from: 48.2, to: 51.5, mood: 'triumph' }, { from: 51.5, to: 56.3, mood: 'end' },
  ],
};
