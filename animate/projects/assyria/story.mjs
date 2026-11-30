// "How the Assyrian Empire Fell" — OTTOMAN VOX: the empire whose name
// kingdoms feared, its armies and siege engines, its great capital Nineveh,
// and the siege of 612 BC by Babylonians and Medes that brought it down.
// Ottoman-miniature cutouts on a Vox research board: a lamassu (winged bull
// guardian), real maps with the Tigris and Euphrates, the empire spreading,
// marching armies converging on Nineveh, walls that crumble, a balance of power.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Neo-Assyrian Empire, c. 911–609 BC, heartland on the Tigris in northern
//   Iraq; capitals Assur, Nimrud (Kalhu), Nineveh (under Sennacherib, c. 700 BC).
// - At its height it ruled Mesopotamia, the Levant and for a time Egypt
//   (shown with today's countries, labelled "roughly"; Egypt left out).
// - Iron weapons, cavalry, a standing army and siege engines with battering
//   rams (Tiglath-Pileser III onward); palace gates guarded by lamassu.
// - Nineveh's walls ran about 12 km with 15 gates (Sennacherib).
// - 612 BC: Babylonians (Nabopolassar) and Medes (Cyaxares) besieged Nineveh;
//   the Babylonian Chronicle puts the siege at about three months; the city
//   fell; the last Assyrian king held out at Harran until 609 BC.
// - Afterwards the Neo-Babylonian Empire and the Medes divided the region.
// Sources: Britannica "Assyria", "Nineveh"; Babylonian Chronicle (ABC 3).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Assyrian Empire Fell',
  slug: 'assyria-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 52.4,
  voice: 'voice.mp3',
  seed: 612,
  captionChars: 18,
  hook: { text: 'An empire *FEARED*', label: 'ASSYRIA', until: 5.0, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 49.95 },
  freezes: [{ t: 35.5, dur: 0.85, label: 'NINEVEH, 612 BC.', y: 0.24 }],
};

// ---------- the cast ----------
const SOLDIER = { robe: '#a33a26', inner: '#ecd57a', sash: '#20408f', hat: 'cap', hatColor: '#8e9296', beard: 'long', beardColor: '#2a1d14', mustache: true };
const BABYLONIAN = { robe: '#2f6fb3', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'cap', hatColor: '#c9a227', beard: 'long', beardColor: '#2a1d14' };
const MEDE = { robe: '#3d8458', inner: '#f7eed6', sash: '#8a5a2a', hat: 'cap', hatColor: '#8a5a2a', beard: 'short', beardColor: '#3a2a20', mustache: true };
const RED = '#b8321e', BLUE = '#2f6fb3', GREEN = '#3d8458', STONE = '#d9cba6', STONE_D = '#b8a77e', BRICK = '#c69a62';
const bc = y => (y < 0 ? -y + ' BC' : 'AD ' + y);

// ---------- props drawn for this story ----------
// Lamassu: the winged bull with a bearded human head that guarded Assyrian
// palace gates. Side view facing right, hooves on y = 0, ~ 420·s long.
function lamassu(c, k, s = 1, crack = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  const leg = (x, w = 34) => { c.beginPath(); c.rect(x - w / 2, -120, w, 120); k.fillStroke(c, STONE_D, P.ink, 2.5); k.rect(c, x - w / 2 - 3, -16, w + 6, 16, '#7a6a48', P.ink, 2); };
  leg(-150); leg(-100);
  // tail
  c.beginPath(); c.moveTo(-175, -200); c.quadraticCurveTo(-205, -140, -196, -80); k.stroke(c, P.ink, 4); k.circle(c, -196, -74, 10, '#4a3b2a', P.ink, 1.5);
  // wing (behind the body), rows of feathers sweeping back and up
  c.beginPath(); c.moveTo(-10, -230); c.quadraticCurveTo(-120, -330, -230, -400); c.lineTo(-250, -370); c.quadraticCurveTo(-200, -300, -150, -250); c.lineTo(-170, -228); c.closePath(); k.fillStroke(c, STONE, P.ink, 2.5);
  for (let i = 1; i < 7; i++) { const f = i / 7; c.beginPath(); c.moveTo(lerp(-10, -150, f), lerp(-232, -252, f)); c.quadraticCurveTo(lerp(-80, -190, f), lerp(-300, -320, f), lerp(-120, -236, f), lerp(-350, -392, f)); k.stroke(c, STONE_D, 2); }
  // body
  c.beginPath(); c.moveTo(-180, -230); c.quadraticCurveTo(-190, -130, -160, -110); c.lineTo(100, -110); c.quadraticCurveTo(130, -170, 110, -240); c.closePath(); k.fillStroke(c, STONE, P.ink, 3);
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-150 + i * 60, -200); c.quadraticCurveTo(-130 + i * 60, -160, -150 + i * 60, -130); k.stroke(c, STONE_D, 1.5); }
  leg(40); leg(80); leg(110, 30);
  // head: tall horned cap, long curled beard
  c.beginPath(); c.moveTo(96, -250); c.lineTo(96, -330); c.quadraticCurveTo(130, -340, 160, -320); c.lineTo(168, -300); c.lineTo(160, -290); c.lineTo(166, -278); c.lineTo(150, -262); c.lineTo(150, -250); c.closePath(); k.fillStroke(c, STONE, P.ink, 2.5);
  c.fillStyle = P.ink; c.beginPath(); c.ellipse(144, -306, 6, 3.5, 0, 0, TAU); c.fill();
  k.rect(c, 90, -396, 70, 66, STONE_D, P.ink, 2.5);
  for (const y of [-382, -366, -350]) { c.beginPath(); c.moveTo(92, y); c.quadraticCurveTo(125, y - 8, 158, y); k.stroke(c, P.gold, 3); }
  k.rect(c, 86, -404, 78, 10, P.gold, P.goldDeep, 2);
  c.beginPath(); c.moveTo(96, -268); c.lineTo(150, -268); c.lineTo(156, -168); c.lineTo(100, -176); c.closePath(); k.fillStroke(c, '#4a3b2a', P.ink, 2);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) k.circle(c, 106 + i * 14 + (r % 2) * 5, -258 + r * 19, 6, '#6a553a', P.ink, 1);
  for (let r = 0; r < 4; r++) k.circle(c, 92, -320 + r * 18, 8, '#4a3b2a', P.ink, 1);
  if (crack > 0) { c.save(); c.globalAlpha = clamp(crack * 2); c.strokeStyle = P.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(20, -240); c.lineTo(0, -200); c.lineTo(30, -170); c.lineTo(5, -120); c.moveTo(-60, -230); c.lineTo(-80, -180); c.lineTo(-50, -150); c.stroke(); c.restore(); }
  c.restore();
}
// Assyrian siege engine: a wicker-covered battering ram on six wheels with a
// turret. Facing right, wheels on y = 0, ~ 420·s long. push 0..1 drives the ram.
function siegeEngine(c, k, s = 1, push = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(100, -110); c.lineTo(190 + push * 60, -110); k.stroke(c, '#6a4a2a', 18);
  c.beginPath(); c.moveTo(190 + push * 60, -126); c.lineTo(232 + push * 60, -110); c.lineTo(190 + push * 60, -94); c.closePath(); k.fillStroke(c, '#9aa0a4', P.ink, 2);
  c.beginPath(); c.moveTo(-170, -40); c.lineTo(-160, -180); c.lineTo(120, -180); c.lineTo(140, -40); c.closePath(); k.fillStroke(c, '#b08a54', P.ink, 3);
  for (let y = -165; y < -45; y += 16) { c.beginPath(); c.moveTo(-162, y); c.lineTo(132, y); k.stroke(c, '#8a6a3a', 1.5); }
  k.rect(c, -50, -300, 100, 120, '#b08a54', P.ink, 3);
  for (let i = 0; i < 4; i++) k.rect(c, -50 + i * 28, -318, 16, 18, '#b08a54', P.ink, 2);
  k.rect(c, -8, -270, 16, 40, '#2a2118', null);
  for (const x of [-120, -20, 80]) { k.circle(c, x, -36, 36, '#6a4a2a', P.ink, 3); k.circle(c, x, -36, 10, '#3a2a1a', P.ink, 1.5); }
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
// Clay tablet with cuneiform wedges. Centre (0,0), ~ 240×320·s.
function tablet(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s); c.rotate(-0.05);
  c.beginPath(); c.roundRect(-120, -160, 240, 320, 26); k.fillStroke(c, '#c9a878', P.ink, 3);
  for (let r = 0; r < 10; r++) { c.beginPath(); c.moveTo(-100, -130 + r * 28); c.lineTo(100, -130 + r * 28); k.stroke(c, '#a8865a', 1); for (let i = 0; i < 7; i++) { const x = -92 + i * 28 + ((r * 7 + i * 3) % 5) * 2, y = -122 + r * 28; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12, y + 4); c.lineTo(x, y + 9); c.closePath(); c.fillStyle = '#6a4a2a'; c.fill(); if ((r + i) % 3 === 0) { c.beginPath(); c.moveTo(x + 14, y - 2); c.lineTo(x + 18, y + 14); k.stroke(c, '#6a4a2a', 2); } } }
  c.restore();
}
// A pair of scales; tilt > 0 drops the right pan. Pivot at (0,0).
function scales(c, k, tilt, left, right) {
  const P = k.P, a = tilt * 0.4, L = 280;
  c.save();
  c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 440); k.stroke(c, P.goldDeep, 12); k.rect(c, -120, 430, 240, 30, P.gold, P.goldDeep, 3);
  c.save(); c.rotate(a); c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); k.stroke(c, P.gold, 14); c.restore();
  k.circle(c, 0, 0, 20, P.goldLight, P.goldDeep, 3);
  for (const [sg, text, col] of [[-1, left, RED], [1, right, BLUE]]) {
    const ex = sg * L * Math.cos(a), ey = sg * L * Math.sin(a);
    c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 90, ey + 170); c.moveTo(ex, ey); c.lineTo(ex + 90, ey + 170); k.stroke(c, P.goldDeep, 3);
    c.beginPath(); c.ellipse(ex, ey + 176, 110, 24, 0, 0, Math.PI); c.closePath(); k.fillStroke(c, P.gold, P.goldDeep, 3);
    c.font = '400 34px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#fbf7ec'; c.strokeText(text, ex, ey + 130); c.fillStyle = col; c.fillText(text, ex, ey + 130);
  }
  c.restore();
}

export const scenes = [
  { // 0.00 "There was once an empire so powerful"
    start: 0, title: 'The Assyrian Empire',
    draw(ctx, u, S) {
      const { k, W, v } = S, po = S.at('powerful');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 2.45)), W / 2, 360);
      S.fx.rays(ctx, W / 2, 300, u, { color: 'rgba(201,162,39,0.35)', alpha: 0.4 });
      v.cutout(ctx, W / 2 + 20, 600, { w: 760, h: 560, ox: 400, oy: 520, at: -0.12, enter: 'slap', border: 12, rot: -0.02 }, c => lamassu(c, k, 1.22));
      v.label(ctx, 'LAMASSU', 760, 110, 640, 210, tween(u, po - 0.3, po + 0.2), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.24 "that entire kingdoms feared its name."
    start: 2.45, title: 'Feared', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ki = S.at('kingdoms'), fe = S.at('feared');
      const near = ['Egypt', 'Israel', 'Jordan', 'Syria', 'Lebanon', 'Iran', 'Turkey', 'Armenia', 'Saudi Arabia', 'Cyprus'];
      v.map(ctx, 0, 0, W, H, { center: [41, 33], span: 30, style: 'night', graticule: false,
        highlight: Object.fromEntries(near.map((n, i) => [n, { color: '#5f6f9a', k: tween(u, ki - 0.4 + i * 0.05, ki + i * 0.05) }])),
        cities: [{ at: 'Nineveh', name: 'ASSYRIA', k: tween(u, fe - 0.2, fe + 0.3), pulse: true, color: RED, size: 34 }] });
      S.fx.rings(ctx, u, fe, W * 0.53, H * 0.37, { color: RED });
      k.stamp(ctx, 'FEARED', W / 2, 900, 96, tween(u, fe + 0.4, fe + 0.7), -0.08, RED);
    },
  },
  { // 5.76 "It was called the Assyrian Empire."
    start: 5.6, title: 'Assyria', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, as = S.at('Assyrian');
      v.board(ctx, 'cream');
      v.country(ctx, 'assyrianEmpire', W / 2, 440, 560, { k: tween(u, 0.05, 0.75, ease.linear), color: RED, label: 'ROUGHLY, c. 670 BC', pattern: 'tiles', detail: '110m' });
      v.headline(ctx, 'the *ASSYRIAN* empire', W / 2, 930, 70, { at: as - 0.3 });
    },
  },
  { // 9.22 "For centuries, Assyria dominated the ancient Near East"
    start: 8.95, title: 'Centuries', trans: 'slide', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, ce = S.at('centuries'), ne = S.at('Near');
      v.map(ctx, 0, 0, W, H, { center: [40, 33.5], span: 26, style: 'earth', graticule: false,
        spread: [{ names: 'assyrianEmpire', color: RED, k: tween(u, 0.3, 3.0, ease.linear), from: 'Assur', reach: 900, pattern: 'tiles' }],
        routes: [{ path: 'tigris', k: 1, lw: 7 }, { path: 'euphrates', k: 1, lw: 7 }],
        cities: [{ at: 'Assur', name: 'ASSUR', k: tween(u, 0.1, 0.5), size: 26, dx: -70, dy: 10 }, { at: 'Nineveh', name: 'NINEVEH', k: tween(u, 0.3, 0.7), size: 26, dy: -46 }],
        labels: [{ at: [41, 27.5], text: 'NEAR EAST', k: tween(u, ne - 0.2, ne + 0.2), size: 38 }] });
      v.counter(ctx, W / 2, 940, 0, 300, tween(u, ce - 0.1, ce + 1.0), { size: 110, prefix: '~', suffix: ' YEARS', label: 'c. 911–609 BC' });
    },
  },
  { // 12.44 "through powerful armies,"
    start: 12.3, title: 'Powerful Armies', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ar = S.at('armies');
      v.dolly(ctx, [
        { z: 2.2, blur: 3, draw: c => { v.board(c, 'kraft'); } },
        { z: 1.4, draw: c => { for (let i = 0; i < 6; i++) v.cutout(c, 60 + i * 170, 600, { w: 170, h: 420, ox: 85, oy: 400, at: 0.05 + i * 0.05, enter: 'up', border: 7 }, cc => k.figure(cc, 0, 0, { ...SOLDIER, s: 1.15, walk: S.t * 8 + i, hold: h => { h.beginPath(); h.moveTo(0, 60); h.lineTo(0, -300); k.stroke(h, '#6a4a2a', 5); } })); } },
        { z: 1, draw: c => { for (let i = 0; i < 4; i++) v.cutout(c, 120 + i * 240, 1010, { w: 240, h: 600, ox: 120, oy: 580, at: 0.15 + i * 0.08, enter: 'up', border: 9 }, cc => { k.figure(cc, 0, 0, { ...SOLDIER, s: 1.65, walk: S.t * 8 + i * 2 }); k.circle(cc, 50, -230, 64, '#c9a227', k.P.ink, 3); k.circle(cc, 50, -230, 22, '#8f6c14', k.P.ink, 2); }); } },
      ], { from: [W / 2 + 60, H / 2, 1.05], to: [W / 2 - 60, H / 2, 1.12], a: 0, b: 1.8 });
      v.headline(ctx, 'powerful *armies*', W / 2, 120, 70, { at: ar - 0.4 });
    },
  },
  { // 14.14 "military innovation,"
    start: 14.0, title: 'Innovation', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, inn = S.at('innovation');
      const hit = inn + 0.35, push = u < hit ? clamp((u - 0.2) / (hit - 0.2)) * 0.2 : Math.max(0, 1 - (u - hit) * 3) * 1;
      S.fx.shake(ctx, u, hit + 0.1, 8, 0.35);
      v.board(ctx, 'grid');
      v.cutout(ctx, 830, 760, { w: 300, h: 640, ox: 150, oy: 620, at: 0, enter: 'none', border: 10 }, c => cityWall(c, k, 260, 580, 0));
      v.cutout(ctx, lerp(300, 360, ease.outCubic(tween(u, 0, 0.6))), 760, { w: 640, h: 460, ox: 310, oy: 420, at: 0, enter: 'left', border: 11 }, c => siegeEngine(c, k, 1.3, push));
      S.fx.burst(ctx, u, hit + 0.05, 700, 620, { kind: 'dust', n: 18 });
      v.label(ctx, 'SIEGE ENGINE', 230, 230, 300, 420, tween(u, inn - 0.1, inn + 0.3), { color: RED, mono: true, size: 26 });
    },
  },
  { // 15.52 "and ruthless expansion."
    start: 15.45, title: 'Expansion', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, ex = S.at('expansion');
      const go = (to, i) => ({ from: 'Nineveh', to, k: tween(u, 0.2 + i * 0.15, 1.3 + i * 0.15), color: RED, bend: (i % 2 ? -0.18 : 0.18), lw: 8 });
      v.map(ctx, 0, 0, W, H, { center: [39, 33], span: 30, style: 'night', graticule: false,
        spread: [{ names: 'assyrianEmpire', color: RED, k: 1, from: 'Nineveh', reach: 1200 }],
        routes: [go('Memphis', 0), go('Jerusalem', 1), go('Damascus', 2), go([43.38, 38.5], 3), go('Babylon', 4), go([48.5, 32.0], 5)],
        cities: [{ at: 'Nineveh', k: 1, color: '#f7eed6' }] });
      v.headline(ctx, '*ruthless* expansion', W / 2, 960, 66, { at: ex - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 17.70 "Its capital, Nineveh,"
    start: 17.6, title: 'Nineveh', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ni = S.at('Nineveh');
      const cam = v.fly([{ at: 0, center: [42, 34], span: 22 }, { at: 1.4, center: 'Nineveh', span: 6 }]);
      v.map(ctx, 0, 0, W, H, { ...cam, style: 'atlas', detail: '50m', graticule: false, routes: [{ path: 'tigris', k: 1, lw: 10 }],
        cities: [{ at: 'Nineveh', name: 'NINEVEH', k: tween(u, ni - 0.3, ni + 0.2), pulse: true, color: RED, size: 42 }, { at: 'Assur', name: 'ASSUR', k: 1, size: 24 }],
        labels: [{ at: [44.2, 35.0], text: 'TIGRIS', k: tween(u, 0.6, 1.0), size: 30, color: '#2f6a9a' }], compass: { k: tween(u, 0.1, 0.6), x: 830, y: 950, r: 52 } });
      k.stamp(ctx, 'CAPITAL', 300, 920, 70, tween(u, 0.1, 0.4), -0.1, RED);
    },
  },
  { // 19.30 "was one of the greatest cities"
    start: 19.2, title: 'Walls of Nineveh', trans: 'push', source: 'Britannica',
    draw(ctx, u, S) {
      const { k, W, v } = S, gr = S.at('greatest');
      v.board(ctx, 'kraft');
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1060 * clamp(u / 0.8 + 0.25)); ctx.clip();
      v.cutout(ctx, W / 2, 860, { w: 900, h: 520, ox: 450, oy: 500, at: 0, enter: 'up', border: 11 }, c => cityWall(c, k, 860, 470, 0));
      ctx.restore();
      v.counter(ctx, W / 2, 180, 0, 12, tween(u, 0.2, 1.0), { size: 130, suffix: ' KM', label: 'of city walls' });
      v.label(ctx, '15 GATES', 760, 330, W / 2 + 40, 640, tween(u, gr - 0.2, gr + 0.3), { color: RED, mono: true, size: 28 });
    },
  },
  { // 20.78 "of the ancient world."
    start: 21.0, title: 'Greatest City', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, wo = S.at('world');
      v.board(ctx, 'cork');
      v.cutout(ctx, 290, 640, { w: 480, h: 420, ox: 260, oy: 400, at: 0, enter: 'left', border: 10, rot: -0.03 }, c => lamassu(c, k, 0.78));
      v.cutout(ctx, 700, 520, { w: 300, h: 380, at: 0.15, enter: 'drop', border: 10, rot: 0.06 }, c => tablet(c, k, 1.05));
      v.pin(ctx, 700, 350, RED, 14);
      v.label(ctx, 'LIBRARY OF ASHURBANIPAL', 600, 130, 700, 330, tween(u, 0.4, 0.9), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'the ancient *world*', W / 2, 960, 70, { at: wo - 0.5 });
    },
  },
  { // 23.02 "But even the strongest empires have enemies."
    start: 22.9, title: 'Enemies', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, en = S.at('enemies');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 520, 420);
      v.cutout(ctx, W / 2, 780, { w: 560, h: 460, ox: 300, oy: 430, at: 0, enter: 'drop', border: 10 }, c => lamassu(c, k, 0.95, tween(u, en, en + 0.4)));
      v.cutout(ctx, lerp(-160, 130, ease.outBack(tween(u, en - 0.5, en))), 1040, { w: 260, h: 620, ox: 130, oy: 600, at: 0, enter: 'none', border: 9 }, c => k.figure(c, 0, 0, { ...BABYLONIAN, s: 1.75, look: 1, armF: [-0.6, 0.6] }));
      v.cutout(ctx, lerp(1100, 810, ease.outBack(tween(u, en - 0.35, en + 0.15))), 1040, { w: 260, h: 620, ox: 130, oy: 600, at: 0, enter: 'none', border: 9 }, c => k.figure(c, 0, 0, { ...MEDE, s: 1.75, face: -1, look: -1, armF: [-0.6, 0.6] }));
      v.headline(ctx, 'even empires have *enemies*', W / 2, 140, 60, { at: 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 26.54 "In 612 BC,"
    start: 26.4, title: '612 BC', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('612');
      v.board(ctx, 'cream');
      v.timeline(ctx, 90, 600, 760, -950, -550, tween(u, 0, 0.7), [
        { y: -911, text: 'Empire rises', k: tween(u, 0.3, 0.7), color: '#9a9488' },
        { y: -612, text: 'Nineveh', k: tween(u, yr - 0.2, yr + 0.3), color: RED },
      ], { step: 25, fmt: bc });
      v.circle(ctx, 90 + 338 / 400 * 760, 550, 120, 80, tween(u, yr + 0.3, yr + 0.9), RED, 9);
      v.headline(ctx, '612 *BC*', W / 2, 220, 110, { at: yr - 0.1, font: v.FONT.block });
    },
  },
  { // 28.32 "a powerful alliance of Babylonians and Medes"
    start: 28.25, title: 'The Alliance', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ba = S.at('Babylonian'), me = S.at('Medes');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 250, 800, { w: 340, h: 700, ox: 170, oy: 680, at: ba - 0.4, enter: 'slap', border: 11, rot: -0.03 }, c => k.figure(c, 0, 0, { ...BABYLONIAN, s: 1.95, armF: [-0.3, 0.4], look: 1 }));
      v.cutout(ctx, 690, 800, { w: 340, h: 700, ox: 170, oy: 680, at: me - 0.35, enter: 'slap', border: 11, rot: 0.03 }, c => k.figure(c, 0, 0, { ...MEDE, s: 1.95, face: -1, armF: [-0.3, 0.4], look: -1 }));
      v.headline(ctx, 'BABYLONIANS', 250, 880, 46, { at: ba - 0.2, color: BLUE, font: v.FONT.block });
      v.headline(ctx, 'MEDES', 690, 880, 46, { at: me - 0.1, color: GREEN, font: v.FONT.block });
      v.headline(ctx, '+', W / 2, 480, 130, { at: me - 0.3, color: RED, font: v.FONT.block });
      v.headline(ctx, 'a powerful *alliance*', W / 2, 990, 56, { at: 0.1 });
    },
  },
  { // 30.98 "attacked Nineveh."
    start: 30.85, title: 'The Attack', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, ni = S.at('Nineveh');
      v.map(ctx, 0, 0, W, H, { center: [45.5, 34.4], span: 10, style: 'atlas', detail: '50m', graticule: false,
        routes: [{ path: 'tigris', k: 1, lw: 8 }, { path: 'euphrates', k: 1, lw: 8 },
          { from: 'Babylon', to: 'Nineveh', via: [[44.0, 33.6], [43.7, 34.7], [43.35, 35.6]], k: tween(u, 0, 1.6, ease.linear), color: BLUE, march: { n: 4, s: 0.19, gap: 46, robe: BLUE, flagColor: BLUE } },
          { from: 'Ecbatana', to: 'Nineveh', via: [[46.5, 35.4], [44.8, 36.1]], k: tween(u, 0.1, 1.7, ease.linear), color: GREEN, march: { n: 4, s: 0.19, gap: 46, robe: GREEN, flagColor: GREEN } }],
        cities: [{ at: 'Nineveh', name: 'NINEVEH', k: 1, color: RED, pulse: true, size: 34 }, { at: 'Babylon', name: 'BABYLON', k: 1, size: 26, dy: 46 }, { at: 'Ecbatana', name: 'MEDES', k: 1, size: 26, dy: 46 }] });
      void ni;
    },
  },
  { // 32.94 "After a fierce siege,"
    start: 32.8, title: 'The Siege', trans: 'cut', source: 'Babylonian Chronicle',
    draw(ctx, u, S) {
      const { k, W, v } = S, si = S.at('siege');
      const hits = [0.3, 0.75, 1.2], push = hits.reduce((m, h) => Math.max(m, u > h ? Math.max(0, 1 - (u - h) * 4) : clamp((u - h + 0.3) / 0.3) * 0.2), 0);
      for (const h of hits) S.fx.shake(ctx, u, h, 7, 0.25);
      v.board(ctx, 'kraft');
      S.fx.rays(ctx, 720, 400, u, { color: 'rgba(215,90,40,0.35)', alpha: 0.4 });
      v.cutout(ctx, 720, 840, { w: 420, h: 760, ox: 210, oy: 740, at: 0, enter: 'none', border: 10 }, c => cityWall(c, k, 380, 700, 0));
      v.cutout(ctx, 300, 840, { w: 520, h: 380, ox: 260, oy: 350, at: 0, enter: 'none', border: 11 }, c => siegeEngine(c, k, 1.02, push));
      for (const h of hits) S.fx.burst(ctx, u, h + 0.05, 540, 690, { kind: 'dust', n: 14 });
      S.fx.burst(ctx, u, 0.2, 720, 200, { kind: 'sparks', n: 20 });
      v.label(ctx, '≈ 3 MONTHS', 260, 200, 300, 520, tween(u, si - 0.1, si + 0.3), { color: RED, mono: true, size: 28 });
    },
  },
  { // 34.44 "the legendary city fell."
    start: 34.4, title: 'Nineveh Falls', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, fe = S.at('fell');
      S.fx.shake(ctx, u, fe, 12, 0.6);
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 900, { w: 900, h: 760, ox: 450, oy: 740, at: 0, enter: 'none', border: 11 }, c => cityWall(c, k, 860, 680, tween(u, fe - 0.4, fe + 0.9, ease.linear)));
      S.fx.burst(ctx, u, fe, W / 2, 700, { kind: 'dust', n: 40, speed: 1.4 });
      S.fx.burst(ctx, u, fe + 0.1, W / 2, 600, { kind: 'smoke', n: 18 });
      k.stamp(ctx, 'FALLEN', W / 2, 220, 120, tween(u, fe + 0.25, fe + 0.55), -0.1, RED);
    },
  },
  { // 36.64 "The empire that once conquered countless kingdoms"
    start: 36.55, title: 'Countless Kingdoms', trans: 'burn', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, co = S.at('countless');
      const names = ['Israel', 'Lebanon', 'Jordan', 'Palestine', 'Syria', 'Kuwait', 'Cyprus', 'Iraq'];
      v.map(ctx, 0, 0, W, H, { center: [39.5, 33.5], span: 20, style: 'piri', graticule: false,
        highlight: Object.fromEntries(names.map((n, i) => [n, { color: RED, k: tween(u, 0.1 + i * 0.22, 0.4 + i * 0.22) }])),
        names: ['Israel', 'Lebanon', 'Jordan', 'Syria', 'Iraq'], nameSize: 22 });
      v.headline(ctx, '*countless* kingdoms', W / 2, 950, 70, { at: co - 0.3 });
    },
  },
  { // 39.30 "was finally brought to its knees,"
    start: 39.4, title: 'Brought to Its Knees', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, kn = S.at('knees');
      v.board(ctx, 'slate');
      const drop = ease.outBounce(tween(u, kn - 0.4, kn + 0.3));
      ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(drop * 0.22); ctx.translate(-W / 2, -760 + drop * 80);
      v.cutout(ctx, W / 2, 760, { w: 760, h: 560, ox: 400, oy: 520, at: 0, enter: 'none', border: 12 }, c => lamassu(c, k, 1.15, tween(u, 0.2, kn)));
      ctx.restore();
      S.fx.burst(ctx, u, kn, W / 2, 820, { kind: 'dust', n: 26 });
      v.headline(ctx, 'brought to its *knees*', W / 2, 150, 66, { at: kn - 0.6, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 41.60 "and its collapse changed"
    start: 41.9, title: 'Collapse', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, co = S.at('collapse'), ch = S.at('changed');
      const bab = ['Iraq', 'Syria', 'Lebanon', 'Israel', 'Palestine', 'Jordan', 'Kuwait'], med = ['Iran', 'Armenia', 'Azerbaijan'];
      v.map(ctx, 0, 0, W, H, { center: [44, 34], span: 30, style: 'atlas', graticule: false,
        highlight: { ...Object.fromEntries(bab.map(n => [n, { color: BLUE, k: tween(u, ch - 0.2, ch + 0.3) }])), ...Object.fromEntries(med.map(n => [n, { color: GREEN, k: tween(u, ch + 0.1, ch + 0.6) }])) },
        cities: [{ at: 'Babylon', name: 'BABYLON', k: tween(u, ch, ch + 0.4), color: BLUE, dy: 50 }, { at: 'Ecbatana', name: 'MEDES', k: tween(u, ch + 0.2, ch + 0.6), color: GREEN, dy: 50 }] });
      v.cross(ctx, W * 0.46, H * 0.36, 90, tween(u, co - 0.1, co + 0.3), RED, 14);
    },
  },
  { // 43.56 "the balance of power across the ancient world."
    start: 43.5, title: 'Balance of Power', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ba = S.at('balance'), wo = S.at('world');
      v.board(ctx, 'cream');
      const tilt = lerp(-1, 1, ease.outBack(tween(u, ba - 0.1, ba + 0.9)));
      v.cutout(ctx, W / 2, 360, { w: 780, h: 700, ox: 390, oy: 120, at: 0, enter: 'drop', border: 10 }, c => scales(c, k, tilt, 'ASSYRIA', 'BABYLON'));
      v.headline(ctx, 'the balance of *power*', W / 2, 960, 66, { at: ba - 0.2 });
      void wo;
    },
  },
  { // 47.88 "Every legend has a beginning."
    start: 47.7, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.translate(-10, 90); lamassu(c, k, 0.38); }, c => tablet(c, k, 0.55), c => { c.translate(-10, 70); siegeEngine(c, k, 0.4); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'rumble', gain: 0.35 }, { t: 1.6, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 3.3, type: 'pin', gain: 0.3 }, { t: 3.9, type: 'boom', gain: 0.35 }, { t: 4.4, type: 'stamp', gain: 0.55 },
  { t: 5.7, type: 'paper', gain: 0.45 }, { t: 7.0, type: 'marker', gain: 0.4 },
  { t: 9.0, type: 'swish', gain: 0.3 }, { t: 9.3, type: 'counter', gain: 0.45 }, { t: 11.9, type: 'pin', gain: 0.3 },
  { t: 12.35, type: 'footsteps', gain: 0.45 }, { t: 12.6, type: 'sword', gain: 0.3 }, { t: 13.2, type: 'marker', gain: 0.3 },
  { t: 14.1, type: 'clank', gain: 0.3 }, { t: 14.95, type: 'slam', gain: 0.55 }, { t: 15.0, type: 'crack', gain: 0.3 },
  { t: 15.6, type: 'marker', gain: 0.35 }, { t: 15.9, type: 'marker', gain: 0.35, pitch: 1.15 }, { t: 16.2, type: 'marker', gain: 0.35, pitch: 1.3 }, { t: 16.6, type: 'hit', gain: 0.4 },
  { t: 17.7, type: 'zoom', gain: 0.3 }, { t: 18.7, type: 'pin', gain: 0.4 }, { t: 17.8, type: 'stamp', gain: 0.45 },
  { t: 19.3, type: 'counter', gain: 0.4 }, { t: 20.0, type: 'pin', gain: 0.3 },
  { t: 21.1, type: 'paper', gain: 0.35 }, { t: 21.4, type: 'pin', gain: 0.35 }, { t: 21.7, type: 'marker', gain: 0.35 },
  { t: 23.0, type: 'reverse', gain: 0.3 }, { t: 24.7, type: 'swish', gain: 0.35 }, { t: 25.1, type: 'crack', gain: 0.45 },
  { t: 26.5, type: 'page', gain: 0.4 }, { t: 26.9, type: 'pin', gain: 0.3 }, { t: 27.0, type: 'marker', gain: 0.4 },
  { t: 28.8, type: 'stamp', gain: 0.5 }, { t: 29.8, type: 'stamp', gain: 0.5, pitch: 1.1 }, { t: 30.4, type: 'pop', gain: 0.35 },
  { t: 30.9, type: 'hooves', gain: 0.4 }, { t: 31.5, type: 'footsteps', gain: 0.35 },
  { t: 33.1, type: 'thud', gain: 0.5 }, { t: 33.55, type: 'thud', gain: 0.5, pitch: 1.1 }, { t: 34.0, type: 'thud', gain: 0.5, pitch: 1.2 }, { t: 33.3, type: 'fire', gain: 0.3 },
  { t: 34.9, type: 'rumble', gain: 0.45 }, { t: 35.42, type: 'boom', gain: 0.55 },
  { t: 37.2, type: 'pin', gain: 0.25 }, { t: 37.9, type: 'counter', gain: 0.4 },
  { t: 40.6, type: 'slam', gain: 0.5 }, { t: 41.3, type: 'rumble', gain: 0.3 },
  { t: 42.0, type: 'marker', gain: 0.45 }, { t: 42.9, type: 'pop', gain: 0.35 }, { t: 43.3, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 43.6, type: 'clank', gain: 0.3 }, { t: 44.3, type: 'thud', gain: 0.4 }, { t: 45.0, type: 'ding', gain: 0.3 },
  { t: 47.9, type: 'strum', gain: 0.45 }, { t: 48.8, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 86, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 8.95, mood: 'tense' }, { from: 8.95, to: 17.6, mood: 'drive' },
    { from: 17.6, to: 22.9, mood: 'groove' }, { from: 22.9, to: 32.8, mood: 'tense' }, { from: 32.8, to: 36.55, mood: 'drive' },
    { from: 36.55, to: 47.7, mood: 'sad' }, { from: 47.7, to: 52.4, mood: 'end' },
  ],
};
