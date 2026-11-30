// "How World War I Started" — OTTOMAN VOX: rival empires and alliances, the
// shots in Sarajevo on 28 June 1914, the July Crisis, and dominoes falling
// into a world war that ended four empires — the Ottoman Empire among them.
// Ottoman-miniature cutouts on a Vox research board: real maps (modern
// borders as a stand-in), alliance chart, calendar pages, a domino chain.
// The assassination is shown without violence (a stamp and an empty hat).
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - 28 June 1914, Sarajevo (Bosnia, then part of Austria-Hungary): Archduke
//   Franz Ferdinand and his wife Sophie were shot by Gavrilo Princip, 19.
// - 28 July 1914: Austria-Hungary declared war on Serbia.
// - 1 August Germany declared war on Russia; 3 August on France;
//   4 August Britain declared war after Germany invaded Belgium.
// - Triple Entente (France, Russia, Britain) vs Central Powers (Germany,
//   Austria-Hungary; the Ottoman Empire joined in late October/November 1914).
// - Armistice 11 November 1918. Four empires ended: German, Austro-Hungarian,
//   Russian and Ottoman; new states included Poland, Czechoslovakia and Yugoslavia.
// Sources: Imperial War Museums; Britannica.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How World War I Started',
  slug: 'world-war-1-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 69.4,
  voice: 'voice.mp3',
  seed: 191,
  captionChars: 18,
  hook: { text: 'One shot. A *WORLD WAR*.', label: 'WORLD WAR I', until: 4.5, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 67.0 },
  freezes: [{ t: 27.0, dur: 0.85, label: '28 JUNE 1914.', y: 0.26 }],
};

// ---------- the cast ----------
const FRANZ = { robe: '#7fa0c4', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#3a3f4a', beard: 'none', mustache: true };
const PRINCIP = { robe: '#3a3530', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#2a2622', beard: 'none' };
const SULTAN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'fez', hatColor: '#c4371f', beard: 'short', beardColor: '#cfc6b4', mustache: true };
const RED = '#d7342a', GREY = '#8a8478', ENTENTE = '#2f6fb3', CENTRAL = '#8e2414', OTTO = '#3d8458';

// ---------- props drawn for this story ----------
// The archduke's open touring car (side view). Wheels on y=0, ~ 560·s long.
function touringCar(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-280, -40); c.lineTo(-270, -120); c.lineTo(-120, -130); c.lineTo(-90, -170); c.lineTo(60, -170); c.lineTo(80, -130); c.lineTo(250, -120); c.quadraticCurveTo(290, -110, 290, -60); c.lineTo(290, -40); c.closePath(); k.fillStroke(c, '#26221e', P.ink, 4);
  k.rect(c, 200, -150, 80, 30, '#3a3530', P.ink, 2);
  c.beginPath(); c.moveTo(-60, -170); c.lineTo(-40, -230); c.lineTo(60, -230); k.stroke(c, '#8a8f94', 4);
  for (const x of [-190, 190]) { k.circle(c, x, -40, 52, '#1d1a17', P.ink, 3); k.circle(c, x, -40, 30, '#c9cdd0', P.ink, 2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.moveTo(x, -40); c.lineTo(x + Math.cos(a) * 30, -40 + Math.sin(a) * 30); k.stroke(c, '#8a8f94', 1.5); } }
  for (const x of [-250, 260]) { c.beginPath(); c.moveTo(x, -120); c.lineTo(x, -210); k.stroke(c, P.ink, 3); k.rect(c, x, -210, 40, 26, '#f2d24a', P.ink, 1.5); k.rect(c, x, -197, 40, 13, '#1d1a17', null); }
  c.restore();
}
// The archduke's plumed helmet (green feathers), lying on its side. Centre (0,0).
function plumedHat(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, 90, 40, 0, Math.PI, TAU); c.closePath(); k.fillStroke(c, '#3a3f4a', P.ink, 3);
  k.rect(c, -95, -6, 190, 14, '#c9a227', P.ink, 2);
  for (let i = 0; i < 9; i++) { c.save(); c.translate(-10 + i * 4, -30); c.rotate(-1.2 + i * 0.28); c.beginPath(); c.ellipse(0, -40, 10, 46, 0, 0, TAU); k.fillStroke(c, '#5f9a6a', P.ink, 1.5); c.restore(); }
  c.restore();
}
// One domino with a label. Base centre (0,0); tip = fall angle (0 upright … 1.4 flat).
function domino(c, k, x, y, h, tip, label, col = '#f4f1e8') {
  const P = k.P, w = h * 0.45;
  c.save(); c.translate(x, y); c.rotate(tip);
  c.beginPath(); c.roundRect(-w / 2, -h, w, h, 8); k.fillStroke(c, col, P.ink, 3);
  c.beginPath(); c.moveTo(-w / 2 + 6, -h / 2); c.lineTo(w / 2 - 6, -h / 2); k.stroke(c, P.ink, 2);
  for (const yy of [-h * 0.75, -h * 0.25]) k.circle(c, 0, yy, 6, P.ink, null);
  if (label) { c.save(); c.translate(0, -h - 20); c.rotate(-tip); c.font = '700 22px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 0); c.restore(); }
  c.restore();
}
// A chain of dominoes; each topples after the previous one. Start x0, spacing dx, k01 0..1.
function dominoChain(c, k, x0, y, dx, h, labels, k01, cols = []) {
  const n = labels.length;
  for (let i = n - 1; i >= 0; i--) { const f = clamp(k01 * (n + 1) - i); domino(c, k, x0 + i * dx, y, h, ease.inCubic(f) * 1.25, labels[i], cols[i] || '#f4f1e8'); }
}
// A calendar page. Centre (0,0).
function calendarPage(c, k, month, day, col = RED) {
  const P = k.P;
  k.rect(c, -230, -270, 460, 540, '#f8f4ea', P.ink, 3); k.rect(c, -230, -270, 460, 130, col, P.ink, 3);
  c.font = '400 58px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(month, 0, -205);
  c.font = '400 220px ArchivoBlack'; c.fillStyle = P.ink; c.fillText(String(day), 0, 40);
}

// Modern countries standing in for the 1914 powers.
const AH = ['Austria', 'Hungary', 'Czechia', 'Slovakia', 'Croatia', 'Bosnia and Herz.', 'Slovenia'];
const hl = (list, col) => Object.fromEntries(list.map(n => [n, col]));

export const scenes = [
  { // 0.00 "One assassination changed the course of world history."
    start: 0, title: 'World War I',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, as = S.at('assassination');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.45)), W / 2, 380);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(215,52,42,0.3)', alpha: 0.35 });
      v.cutout(ctx, W / 2, 420, { w: 820, h: 340, at: -0.12, enter: 'slap', border: 12, rot: -0.03 }, c => { c.translate(0, 120); touringCar(c, k, 1.25); });
      v.label(ctx, 'SARAJEVO, 1914', 740, 70, 600, 220, tween(u, as - 0.1, as + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 1.84 "…the course of world history."
    start: 2.45, title: 'World History', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, hi = S.at('history');
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 25], span: 330, detail: '110m', highlight: hl(['Bosnia and Herz.'], RED) });
      S.fx.rings(ctx, u, 0.3, W * 0.53, H * 0.27, { color: RED });
      S.fx.rings(ctx, u, 1.0, W * 0.53, H * 0.27, { color: RED });
      k.stamp(ctx, 'HISTORY', W / 2, 900, 74, tween(u, hi - 0.05, hi + 0.3), -0.12, RED);
    },
  },
  { // 4.62 "But how did the death of one man…"
    start: 4.5, title: 'One Man', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, on = S.at('one'), ma = S.at('man');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 560, 360);
      v.cutout(ctx, W / 2, 1000, { w: 340, h: 680, ox: 170, oy: 660, at: 0, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...FRANZ, s: 2.2, armF: [-0.4, 0.8] }));
      v.headline(ctx, '*one* man', W / 2, 150, 80, { at: on - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      void ma;
    },
  },
  { // 6.36 "…turn a European crisis into a world war?"
    start: 6.6, title: 'Crisis to War', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cr = S.at('crisis'), wa = S.at('war?');
      v.board(ctx, 'kraft');
      dominoChain(ctx, k, 140, 760, 130, 220, ['1', '2', '3', '4', '5', '6'], tween(u, cr - 0.2, wa + 0.4));
      v.headline(ctx, 'a *crisis*…', 300, 200, 60, { at: cr - 0.2 });
      v.headline(ctx, '…a *world war*', 640, 340, 60, { at: wa - 0.4 });
    },
  },
  { // 10.84 "The story begins in 1914,…"
    start: 10.7, title: '1914', trans: 'tear',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1914');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 460, 1900, 1914, tween(u, 0.05, yr + 0.6), { size: 220, comma: false });
      v.headline(ctx, 'Europe, *1914*', W / 2, 720, 60, { at: 0.3 });
    },
  },
  { // 13.72 "…when Europe was already divided by rival empires,…"
    start: 13.6, title: 'Rival Empires', trans: 'zoom', source: 'Natural Earth (modern borders as a guide)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, di = S.at('divided'), em = S.at('empires');
      const kk = tween(u, di - 0.3, em + 0.5);
      const h2 = {}; if (kk > 0.1) Object.assign(h2, hl(['Germany'], CENTRAL)); if (kk > 0.3) Object.assign(h2, hl(AH, '#c9a227')); if (kk > 0.5) Object.assign(h2, hl(['Russia'], ENTENTE)); if (kk > 0.7) Object.assign(h2, hl(['France', 'United Kingdom'], '#6fa8dc')); if (kk > 0.9) Object.assign(h2, hl(['Turkey'], OTTO));
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [20, 48], span: 42, detail: '110m', highlight: h2,
        labels: [{ at: [10.4, 51.2], text: 'GERMANY', k: tween(u, 0.1, 0.4), size: 22 }, { at: [17, 47.6], text: 'AUSTRIA-HUNGARY', k: tween(u, 0.4, 0.7), size: 20 }, { at: [40, 56], text: 'RUSSIA', k: tween(u, 0.7, 1.0), size: 26 }, { at: [2.5, 46.5], text: 'FRANCE', k: tween(u, 1.0, 1.3), size: 22 }, { at: [33, 39.5], text: 'OTTOMAN EMPIRE', k: tween(u, 1.3, 1.6), size: 20 }] });
      v.headline(ctx, 'rival *empires*', W / 2, 1000, 56, { at: em - 0.1 });
    },
  },
  { // 16.92 "…nationalism, and competing alliances."
    start: 16.8, title: 'Two Alliances', trans: 'slide', source: 'Britannica',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, na = S.at('nationalism'), al = S.at('alliances');
      v.board(ctx, 'cork');
      v.clipping(ctx, 270, 470, 400, 520, { kind: 'pamphlet', masthead: 'Triple Entente', date: 'ALLIES', headline: 'France\nRussia\nBritain', headSize: 46, rot: -0.04, at: al - 0.7, enter: 'slap', tape: false, seed: 3 });
      v.clipping(ctx, 700, 470, 400, 520, { kind: 'pamphlet', masthead: 'Central Powers', date: 'ALLIES', headline: 'Germany\nAustria-\nHungary', headSize: 46, rot: 0.04, at: al - 0.4, enter: 'slap', tape: false, seed: 5 });
      v.pin(ctx, 270, 220, ENTENTE, 14); v.pin(ctx, 700, 220, CENTRAL, 14);
      v.headline(ctx, 'VS', W / 2, 480, 70, { at: al, font: v.FONT.block, color: RED });
      v.label(ctx, 'NATIONALISM', W / 2, 920, W / 2, 800, tween(u, na - 0.1, na + 0.4), { color: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 20.26 "On June 28,…"
    start: 20.1, title: '28 June 1914', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 520, { w: 520, h: 600, at: 0, enter: 'drop', border: 10, rot: -0.03 }, c => calendarPage(c, k, 'JUNE', 28));
    },
  },
  { // 21.78 "…Archduke Franz Ferdinand, heir to the Austro-Hungarian throne,…"
    start: 21.65, title: 'Franz Ferdinand', trans: 'slide', source: 'Imperial War Museums',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ar = S.at('Archduke'), he = S.at('heir');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4.2)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Archduke Franz Ferdinand', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...FRANZ, s: 2.6, armF: [-0.5, 1.0] }); c.save(); c.translate(w / 2 + 6, h - 10 - 2.6 * 330); plumedHat(c, k, 0.7); c.restore(); });
      v.label(ctx, 'ARCHDUKE', 780, 240, 440, 330, tween(u, ar, ar + 0.4), { color: v.VP.ink, size: 28 });
      v.label(ctx, 'HEIR TO THE THRONE', 760, 900, 600, 760, tween(u, he, he + 0.4), { color: '#c9a227', text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 26.10 "…was assassinated in Sarajevo…"
    start: 25.9, title: 'Sarajevo', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, as = S.at('assassinated'), sa = S.at('Sarajevo');
      const SJ = [18.41, 43.86];
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [18.2, 44.3], span: 6, detail: '50m', highlight: hl(['Bosnia and Herz.'], P.ochreLight), cities: [{ at: SJ, name: 'Sarajevo', k: tween(u, sa - 0.2, sa + 0.3), dy: -64 }] });
      const [sx, sy] = pr(SJ);
      v.cutout(ctx, sx, sy + 300, { w: 320, h: 200, at: as - 0.2, enter: 'drop', border: 8, rot: -0.2 }, c => plumedHat(c, k, 1.1));
      S.fx.impact(ctx, u, as + 0.2, sx, sy, { r: 160, color: RED });
    },
  },
  { // 27.82 "…by Gavrilo Princip."
    start: 27.7, title: 'Gavrilo Princip', trans: 'slide', source: 'Princip was 19',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ga = S.at('Gavrilo');
      v.board(ctx, 'cream');
      v.photo(ctx, 380, 560, 600, 840, { rot: 0.03, at: 0, enter: 'drop', caption: 'Gavrilo Princip', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...PRINCIP, s: 2.6, armF: [-0.2, 0.8] }); });
      v.label(ctx, 'AGE 19', 780, 240, 440, 330, tween(u, ga, ga + 0.4), { color: RED, mono: true, size: 26 });
      v.label(ctx, 'BOSNIAN SERB', 780, 900, 600, 760, tween(u, ga + 0.5, ga + 0.9), { mono: true, size: 22 });
    },
  },
  { // 30.54 "Austria-Hungary blamed Serbia…"
    start: 30.4, title: 'Blame', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bl = S.at('blamed'), se = S.at('Serbia');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [18.5, 45.5], span: 12, detail: '50m', highlight: { ...hl(AH, '#c9a227'), Serbia: tween(u, se - 0.2, se) > 0 ? RED : '#f3e6c4' } });
      const [ax, ay] = pr([16.4, 47.5]), [sx, sy] = pr([20.9, 44.0]);
      v.arrow(ctx, ax, ay, sx, sy, tween(u, bl - 0.1, se + 0.2), RED, 10, 0.3);
      v.label(ctx, 'AUSTRIA-HUNGARY', 300, 180, ax, ay, tween(u, 0.1, 0.5), { mono: true, size: 22 });
      v.label(ctx, 'SERBIA', 760, 900, sx, sy, tween(u, se, se + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 32.74 "…and declared war on July 28."
    start: 32.6, title: '28 July 1914', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('declared');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 330, 520, { w: 520, h: 600, at: 0, enter: 'drop', border: 10, rot: -0.04, scale: 0.8 }, c => calendarPage(c, k, 'JULY', 28));
      v.clipping(ctx, 720, 560, 440, 560, { kind: 'news', masthead: 'The Evening Courier', date: '28 JULY 1914', headline: 'WAR\nDECLARED', headSize: 66, textSize: 22, rot: 0.04, at: de - 0.1, enter: 'slap', seed: 8 });
    },
  },
  { // 35.96 "Then the alliances and decisions of major powers…"
    start: 35.8, title: 'The Alliances', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, al = S.at('alliances'), pu = S.at('pulled');
      v.board(ctx, 'kraft');
      dominoChain(ctx, k, 110, 820, 150, 230, ['AUSTRIA', 'SERBIA', 'RUSSIA', 'GERMANY', 'FRANCE', 'BRITAIN'], tween(u, al - 0.2, pu + 1.0), ['#c9a227', RED, ENTENTE, CENTRAL, '#6fa8dc', '#6fa8dc']);
      v.headline(ctx, 'the *alliances* pull', W / 2, 200, 60, { at: al - 0.1 });
    },
  },
  { // 38.72 "…pulled more countries into the conflict."
    start: 39.0, title: 'More Countries', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mo = S.at('more'), co = S.at('conflict');
      const kk = tween(u, mo - 0.6, co + 0.6);
      const list = [['Serbia', RED], ['Russia', ENTENTE], ['Germany', CENTRAL], ['France', '#6fa8dc'], ['Belgium', '#6fa8dc'], ['United Kingdom', '#6fa8dc']];
      const h2 = { ...hl(AH, '#c9a227') }; list.forEach(([n, col], i) => { if (kk > i / list.length) h2[n] = col; });
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [20, 48], span: 42, detail: '110m', highlight: h2 });
      v.headline(ctx, 'more countries *pulled in*', W / 2, 1000, 50, { at: co - 0.4, maxW: 880 });
    },
  },
  { // 41.90 "Germany declared war on Russia and France."
    start: 41.8, title: 'Germany Declares', trans: 'push', source: '1 August (Russia), 3 August (France)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ru = S.at('Russia'), fr = S.at('France');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [20, 51], span: 46, detail: '110m', highlight: { Germany: CENTRAL, Russia: ENTENTE, France: '#6fa8dc' } });
      const [gx, gy] = pr([10.4, 51.2]), [rx, ry] = pr([33, 55]), [fx, fy] = pr([2.5, 47]);
      v.arrow(ctx, gx, gy, rx, ry, tween(u, ru - 0.3, ru + 0.3), RED, 10, -0.2);
      v.arrow(ctx, gx, gy, fx, fy, tween(u, fr - 0.3, fr + 0.3), RED, 10, 0.2);
      v.label(ctx, '1 AUG', rx, ry - 140, rx, ry, tween(u, ru, ru + 0.4), { color: RED, mono: true, size: 22 });
      v.label(ctx, '3 AUG', fx + 40, fy + 160, fx, fy, tween(u, fr, fr + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 45.12 "Britain entered the war on August 4…"
    start: 44.95, title: '4 August 1914', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, br = S.at('Britain'), au = S.at('August');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 520, { w: 520, h: 600, at: au - 0.4, enter: 'drop', border: 10, rot: 0.03 }, c => calendarPage(c, k, 'AUGUST', 4, ENTENTE));
      v.headline(ctx, '*Britain* enters', W / 2, 960, 60, { at: br - 0.1 });
    },
  },
  { // 47.12 "…after Germany invaded Belgium."
    start: 47.4, title: 'Belgium', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, inv = S.at('invaded'), be = S.at('Belgium');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [5.0, 50.5], span: 9, detail: '50m', highlight: { Germany: CENTRAL, Belgium: tween(u, be - 0.2, be) > 0 ? RED : P.ochreLight, 'United Kingdom': '#6fa8dc', France: '#f3e6c4' } });
      const [gx, gy] = pr([8.5, 50.6]), [bx, by] = pr([4.5, 50.6]), [ux, uy] = pr([0.5, 51.8]);
      v.arrow(ctx, gx, gy, bx, by, tween(u, inv - 0.3, inv + 0.3), RED, 12, 0.1);
      v.arrow(ctx, ux, uy, bx - 40, by - 40, tween(u, be + 0.3, be + 0.9), ENTENTE, 10, -0.3);
      v.label(ctx, 'BELGIUM INVADED', 700, 900, bx, by, tween(u, be, be + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 50.24 "What began as a regional crisis…"
    start: 50.1, title: 'Regional to Global', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('regional');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [20, 30], span: 260, detail: '110m', highlight: hl(['Bosnia and Herz.'], RED) });
      const [sx, sy] = pr([18.4, 43.9]);
      for (let i = 0; i < 4; i++) S.fx.rings(ctx, u, re - 0.4 + i * 0.45, sx, sy, { color: RED, r: 200 + i * 120 });
      v.headline(ctx, 'from a *regional* crisis', W / 2, 1000, 50, { at: re - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 52.56 "…had become World War I."
    start: 52.5, title: 'World War I', trans: 'tear', source: 'The Ottoman Empire joined the Central Powers, late 1914',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('World');
      v.board(ctx, 'slate');
      v.headline(ctx, '*World War I*', W / 2, 300, 110, { at: wo - 0.1, font: v.FONT.block, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 900 });
      v.cutout(ctx, W / 2, 1040, { w: 340, h: 640, ox: 170, oy: 620, at: wo + 0.4, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...SULTAN, s: 1.9, armF: [-0.6, 0.9], look: 0.1 }));
      v.label(ctx, 'THE OTTOMANS JOIN, LATE 1914', W / 2, 520, W / 2, 620, tween(u, wo + 0.8, wo + 1.2), { color: OTTO, mono: true, size: 20 });
    },
  },
  { // 55.60 "The conflict lasted until 1918…"
    start: 55.4, title: '1914–1918', trans: 'push', source: 'Armistice, 11 November 1918',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1918');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 420, 1914, 1918, tween(u, 0.1, yr + 0.5), { size: 220, comma: false });
      v.headline(ctx, 'four *years*', W / 2, 700, 60, { at: yr + 0.2 });
    },
  },
  { // 58.56 "…and reshaped borders, governments,…"
    start: 58.3, title: 'Four Empires Fall', trans: 'zoom', source: 'German, Austro-Hungarian, Russian and Ottoman empires',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bo = S.at('borders'), go = S.at('governments');
      v.board(ctx, 'cream');
      const empires = [['GERMAN EMPIRE', CENTRAL], ['AUSTRIA-HUNGARY', '#c9a227'], ['RUSSIAN EMPIRE', ENTENTE], ['OTTOMAN EMPIRE', OTTO]];
      empires.forEach(([name, col], i) => { const y = 220 + i * 190, at = bo - 0.4 + i * 0.35; v.cutout(ctx, W / 2, y, { w: 760, h: 140, at, enter: 'slap', border: 8, rot: (i % 2 ? 0.02 : -0.02) }, c => { k.rect(c, -360, -60, 720, 120, col, P.ink, 3); c.font = '400 46px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 0, 4); }); v.cross(ctx, W / 2, y, 300, tween(u, go - 0.2 + i * 0.25, go + 0.2 + i * 0.25)); });
      v.headline(ctx, 'four empires *fell*', W / 2, 1010, 54, { at: go });
    },
  },
  { // 61.20 "…and the future of nations around the world."
    start: 61.1, title: 'New Nations', trans: 'push', source: 'Natural Earth; post-war states',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, na = S.at('nations'), wo = S.at('world');
      const pts = [[19.1, 52.2, 'Poland'], [15.5, 49.8, 'Czechoslovakia'], [20.5, 44.0, 'Yugoslavia'], [25, 58.6, 'Estonia'], [24.6, 56.9, 'Latvia'], [23.9, 55.2, 'Lithuania'], [25.7, 61.9, 'Finland'], [35, 39, 'Turkey (1923)']];
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [24, 50], span: 34, detail: '110m' });
      pts.forEach(([lon, lat, name], i) => { const at = na - 0.8 + i * 0.15; if (u < at) return; const [x, y] = pr([lon, lat]); v.pin(ctx, x, y, i === 7 ? OTTO : RED, 12); ctx.font = v.FONT.mono(20); ctx.fillStyle = v.VP.ink; ctx.textAlign = 'center'; ctx.fillText(name, x, y - 24); });
      v.headline(ctx, 'new *nations*', W / 2, 1000, 60, { at: na - 0.2 });
      void wo;
    },
  },
  { // 65.06 outro: "Every legend has a beginning."
    start: 64.5, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.5, maxW: 820 });
      const art = [c => { c.translate(0, -60); touringCar(c, k, 0.32); }, c => { c.translate(0, -90); plumedHat(c, k, 0.8); }, c => { dominoChain(c, k, -60, -20, 50, 120, ['', '', ''], 0.4); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.8 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.36, type: 'thud', gain: 0.4 }, { t: 1.4, type: 'marker', gain: 0.35 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 3.18, type: 'stamp', gain: 0.55 },
  { t: 4.6, type: 'swish', gain: 0.3 }, { t: 5.7, type: 'marker', gain: 0.4 },
  { t: 7.5, type: 'clack', gain: 0.4 }, { t: 7.9, type: 'clack', gain: 0.4, pitch: 1.1 }, { t: 8.3, type: 'clack', gain: 0.4, pitch: 1.2 }, { t: 8.7, type: 'clack', gain: 0.4, pitch: 1.3 }, { t: 9.1, type: 'clack', gain: 0.4, pitch: 1.4 }, { t: 9.5, type: 'boom', gain: 0.4 },
  { t: 10.8, type: 'counter', gain: 0.45 }, { t: 12.5, type: 'ding', gain: 0.3 },
  { t: 13.7, type: 'whoosh', gain: 0.3 }, { t: 14.6, type: 'pop', gain: 0.3 }, { t: 15.0, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 15.4, type: 'pop', gain: 0.3, pitch: 0.9 }, { t: 15.8, type: 'pop', gain: 0.3, pitch: 1.3 },
  { t: 17.8, type: 'slam', gain: 0.35 }, { t: 18.1, type: 'slam', gain: 0.35, pitch: 1.1 }, { t: 18.5, type: 'hit', gain: 0.4 },
  { t: 20.2, type: 'page', gain: 0.4 }, { t: 21.7, type: 'scan', gain: 0.35 }, { t: 21.9, type: 'marker', gain: 0.35 }, { t: 23.9, type: 'marker', gain: 0.35 },
  { t: 26.0, type: 'zoom', gain: 0.3 }, { t: 26.4, type: 'crack', gain: 0.5 }, { t: 26.6, type: 'thud', gain: 0.45 }, { t: 27.3, type: 'pin', gain: 0.35 },
  { t: 27.8, type: 'scan', gain: 0.35 }, { t: 28.4, type: 'marker', gain: 0.35 },
  { t: 30.5, type: 'whoosh', gain: 0.3 }, { t: 31.3, type: 'marker', gain: 0.45 }, { t: 31.8, type: 'buzzer', gain: 0.3 },
  { t: 32.7, type: 'page', gain: 0.35 }, { t: 32.8, type: 'stamp', gain: 0.5 }, { t: 33.2, type: 'rumble', gain: 0.35 },
  { t: 36.4, type: 'clack', gain: 0.4 }, { t: 36.9, type: 'clack', gain: 0.4, pitch: 1.1 }, { t: 37.4, type: 'clack', gain: 0.4, pitch: 1.2 }, { t: 37.9, type: 'clack', gain: 0.4, pitch: 1.3 }, { t: 38.4, type: 'clack', gain: 0.4, pitch: 1.4 }, { t: 38.9, type: 'clack', gain: 0.4, pitch: 1.5 },
  { t: 39.1, type: 'whoosh', gain: 0.3 }, { t: 40.48, type: 'boom', gain: 0.45 },
  { t: 41.9, type: 'marker', gain: 0.4 }, { t: 43.2, type: 'marker', gain: 0.4, pitch: 1.1 }, { t: 43.8, type: 'marker', gain: 0.4, pitch: 1.2 },
  { t: 45.0, type: 'page', gain: 0.4 }, { t: 46.4, type: 'gong', gain: 0.35 },
  { t: 47.5, type: 'zoom', gain: 0.3 }, { t: 48.3, type: 'rumble', gain: 0.4 }, { t: 48.7, type: 'marker', gain: 0.4 },
  { t: 50.2, type: 'zoom', gain: 0.3 }, { t: 51.2, type: 'reverse', gain: 0.35 },
  { t: 53.0, type: 'boom', gain: 0.55 }, { t: 53.7, type: 'gong', gain: 0.35 }, { t: 54.0, type: 'zil', gain: 0.3 },
  { t: 55.5, type: 'counter', gain: 0.45 }, { t: 57.4, type: 'tick', gain: 0.3 },
  { t: 58.4, type: 'swish', gain: 0.3 }, { t: 58.8, type: 'slam', gain: 0.35 }, { t: 59.2, type: 'slam', gain: 0.35, pitch: 1.1 }, { t: 59.6, type: 'slam', gain: 0.35, pitch: 1.2 }, { t: 60.0, type: 'slam', gain: 0.35, pitch: 1.3 }, { t: 60.4, type: 'marker', gain: 0.4 },
  { t: 61.2, type: 'whoosh', gain: 0.3 }, { t: 61.4, type: 'pin', gain: 0.3 }, { t: 61.7, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 62.0, type: 'pin', gain: 0.3, pitch: 0.9 }, { t: 62.3, type: 'pin', gain: 0.3 }, { t: 62.6, type: 'pin', gain: 0.3, pitch: 1.2 },
  { t: 65.1, type: 'strum', gain: 0.45 }, { t: 65.9, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 88, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 2.45, mood: 'intro' }, { from: 2.45, to: 10.7, mood: 'tense' }, { from: 10.7, to: 20.1, mood: 'groove' },
    { from: 20.1, to: 30.4, mood: 'tense' }, { from: 30.4, to: 50.1, mood: 'drive' }, { from: 50.1, to: 58.3, mood: 'tense' },
    { from: 58.3, to: 64.5, mood: 'sad' }, { from: 64.5, to: 69.4, mood: 'end' },
  ],
};
