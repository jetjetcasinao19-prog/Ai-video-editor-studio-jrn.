// "The Bermuda Triangle — How Did It Start?" — OTTOMAN VOX: the idea that a
// patch of the Atlantic swallows ships and planes, how the legend was built
// (E. V. W. Jones's AP story, 1950; Vincent Gaddis's "The Deadly Bermuda
// Triangle", Argosy, 1964; bestselling books), the famous case of Flight 19
// (1945), and what investigators found instead: weather, the Gulf Stream,
// navigation errors, human mistakes, busy sea lanes.
// Incidents are drawn as illustrations, never as exact places or counts.
// The voice-over is AI (Kokoro, am_michael) made from the owner's script.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - The triangle is usually drawn between Miami, Bermuda and San Juan
//   (Puerto Rico).
// - Edward Van Winkle Jones (Associated Press), September 1950: an AP story on
//   ships and planes lost off Florida, carried by many newspapers.
// - Vincent Gaddis, "The Deadly Bermuda Triangle", Argosy magazine,
//   February 1964 — the name.
// - Charles Berlitz, The Bermuda Triangle (1974), a bestseller; Larry Kusche,
//   The Bermuda Triangle Mystery — Solved (1975), checked the cases.
// - Flight 19: five U.S. Navy TBM Avenger torpedo bombers on a training flight
//   from Fort Lauderdale, 5 December 1945; 14 airmen lost. A PBM Mariner
//   search plane with 13 men was also lost that night. The drawn route is the
//   planned navigation exercise, roughly.
// - NOAA: the U.S. Navy and Coast Guard see no supernatural causes;
//   environmental factors (sudden storms, the fast Gulf Stream), heavy traffic
//   and human error explain most disappearances. The U.S. Board on Geographic
//   Names does not recognize the "Bermuda Triangle" as an official name.
// Sources: NOAA Ocean Service, "What is the Bermuda Triangle?"; U.S. Naval
// History and Heritage Command (Flight 19); Gaddis (1964); Kusche (1975).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Bermuda Triangle: How Did It Start?',
  slug: 'bermuda-triangle-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 75.2,
  voice: 'voice.mp3',
  seed: 1964,
  captionChars: 18,
  hook: { text: 'Ships that *VANISH*?', label: 'THE BERMUDA TRIANGLE', until: 3.0, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 72.7 },
  freezes: [{ t: 60.3, dur: 0.6, label: 'NOT OFFICIAL.', y: 0.24 }],
};

// ---------- the cast ----------
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', CREAM = '#fbf7ec', INK = '#1d1a17';
const MIAMI = [-80.19, 25.76], BERMUDA = [-64.78, 32.3], SANJUAN = [-66.11, 18.47], FTL = [-80.14, 26.12];
const TRI = [MIAMI, BERMUDA, SANJUAN];
// Flight 19's planned navigation exercise (roughly) and where it ended (unknown).
const F19 = [FTL, [-78.8, 25.95], [-77.4, 26.0], [-77.7, 27.15], FTL];
const TRIMAP = { center: [-72, 26], span: 34 };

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

// The triangle on a map projection pr: edges drawn in turn (k 0 → 1), then a
// red wash. o.pulse makes the edge throb.
function triangle(ctx, pr, k, o = {}) {
  if (k <= 0) return;
  const P = TRI.map(pr), kk = clamp(k) * 3;
  if (k >= 1) { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = `rgba(196,55,31,${0.18 + (o.pulse ? 0.1 * Math.sin(o.t * 4) : 0)})`; ctx.fill(); }
  ctx.save(); ctx.setLineDash([16, 10]); ctx.strokeStyle = RED; ctx.lineWidth = o.lw || 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(...P[0]);
  for (let i = 0; i < 3; i++) { const f = clamp(kk - i); if (f <= 0) break; const a = P[i], b = P[(i + 1) % 3]; ctx.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); }
  ctx.stroke(); ctx.restore();
}
// A TBM Avenger torpedo bomber, side-on, nose to the right. Centre (0,0).
function avenger(c, t = 0, o = {}) {
  const body = o.color || '#4a5a78';
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-150, -6); c.quadraticCurveTo(-60, -30, 70, -26); c.quadraticCurveTo(120, -22, 130, -4); c.quadraticCurveTo(120, 18, 60, 20); c.lineTo(-120, 8); c.closePath(); c.fillStyle = body; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(-10, -26); c.quadraticCurveTo(20, -56, 70, -28); c.closePath(); c.fillStyle = '#bcd8e2'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-150, -6); c.lineTo(-170, -58); c.lineTo(-130, -54); c.lineTo(-112, -10); c.closePath(); c.fillStyle = body; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(10, 6, 90, 14, 0.05, 0, TAU); c.fillStyle = '#3a4a68'; c.fill(); c.stroke();
  c.beginPath(); c.arc(-60, 0, 13, 0, TAU); c.fillStyle = CREAM; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.save(); c.translate(-60, 0); c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; c.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); } c.closePath(); c.fillStyle = LAPIS; c.fill(); c.restore();
  c.save(); c.translate(134, -4); c.scale(1, Math.abs(Math.sin(t * 40)) * 0.9 + 0.1); c.fillStyle = 'rgba(29,26,23,0.6)'; c.fillRect(-4, -40, 8, 80); c.restore();
  c.restore();
}
// The sea as a miniature painting. o: storm, night, ship {x,k (visible)},
// plane {x,y,k}, tri (red triangle on the water, 0 → 1), calm sun.
function seaScene(ctx, S, o = {}) {
  const { k } = S, t = S.t, W = 940, sea = o.sea ?? 600;
  if (o.storm) {
    const g = ctx.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, '#1d2230'); g.addColorStop(1, '#4a5468'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sea + 20);
    for (let i = 0; i < 5; i++) k.cloud(ctx, 100 + i * 190 + Math.sin(t * 0.5 + i) * 20, 120 + (i % 2) * 70, 2.2, i + 2, '#5a6478', '#2a3040');
    const fl = (t * 0.9) % 2.3; if (fl < 0.12) { ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, 1060); ctx.restore(); ctx.beginPath(); ctx.moveTo(620, 160); ctx.lineTo(580, 300); ctx.lineTo(620, 300); ctx.lineTo(560, sea); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.stroke(); }
    for (let i = 0; i < 60; i++) { const x = (i * 157 + t * 300) % W, y = (i * 97 + t * 900) % sea; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 30); ctx.strokeStyle = 'rgba(200,210,230,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
  } else if (o.night) { k.nightSky(ctx, 0, 0, W, sea + 20, t); k.moon(ctx, 760, 140, 46); }
  else { k.goldSky(ctx, 0, 0, W, sea + 20, t); if (o.sun) k.sun(ctx, 760, 170, 70, t, true); }
  if (o.plane && o.plane.k > 0) { ctx.save(); ctx.globalAlpha = clamp(o.plane.k); ctx.translate(o.plane.x, o.plane.y); ctx.scale(o.plane.s || 0.8, o.plane.s || 0.8); avenger(ctx, t); ctx.restore(); }
  k.waves(ctx, 0, sea, W, 1060 - sea, t * (o.storm ? 2.2 : 1), o.storm ? '#1a2a50' : '#20408f', o.storm ? '#3a5080' : '#3f68bd', 12, o.storm ? 40 : 26);
  if (o.tri > 0) { const P = [[470, sea + 70], [860, sea + 420], [80, sea + 420]]; ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(...P[0]); const kk = clamp(o.tri) * 3; for (let i = 0; i < 3; i++) { const f = clamp(kk - i); if (f <= 0) break; const a = P[i], b = P[(i + 1) % 3]; ctx.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } ctx.stroke(); ctx.restore(); }
  if (o.ship && o.ship.k > 0) { const sk = clamp(o.ship.k), sy = sea + 140 + (1 - sk) * 60; ctx.save(); ctx.globalAlpha = sk; ctx.translate(o.ship.x ?? 470, sy); ctx.rotate(Math.sin(t * (o.storm ? 3 : 1.4)) * (o.storm ? 0.12 : 0.04)); ctx.scale(o.ship.s || 0.7, o.ship.s || 0.7); k.galley(ctx, 0, 0, 1, t); ctx.restore();
    if (sk < 1) for (let i = 0; i < 3; i++) { const r = ((t * 0.7 + i / 3) % 1); ctx.beginPath(); ctx.ellipse(o.ship.x ?? 470, sea + 200, 60 + r * 220, 14 + r * 50, 0, 0, TAU); ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - r) * (1 - sk)})`; ctx.lineWidth = 3; ctx.stroke(); } }
}
// A tag that pops in: ink box with a gold word and a cream note.
function tag(ctx, S, name, note, x, y, k, o = {}) {
  if (k <= 0) return; const s = ease.outBack(clamp(k / 0.4)), w = o.w || 600;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -0.02);
  ctx.fillStyle = o.bg || INK; ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 100, 10); ctx.fill();
  ctx.font = S.v.FONT.head(40); ctx.fillStyle = GOLD; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, -w / 2 + 24, -2);
  if (note) { ctx.font = S.v.FONT.mono(20); ctx.fillStyle = CREAM; ctx.textAlign = 'right'; ctx.fillText(note, w / 2 - 24, 2); }
  ctx.restore();
}
const triMap = (S, ctx, o = {}) => S.v.map(ctx, 0, 0, 940, 1060, { ...TRIMAP, style: 'earth', t: S.t, compass: false, ...o });

export const scenes = [
  { // 0.24 "What if a part of the ocean became so mysterious"
    start: 0, title: 'A Mysterious Sea',
    draw(ctx, u, S) {
      const { v } = S, my = S.at('mysterious');
      ctx.save(); S.cam(lerp(1.3, 1.1, ease.inOut(tween(u, 0, 2.4))), 470, 560);
      seaScene(ctx, S, { night: true, sea: 520, tri: tween(u, 0.1, my + 0.4), ship: { x: 470, k: 1, s: 0.6 } });
      ctx.restore();
      v.label(ctx, 'MYSTERIOUS?', 700, 160, 470, 640, tween(u, my, my + 0.4), { color: RED, mono: true, size: 30 });
    },
  },
  { // 3.14 "that ships and aircraft were believed to"
    start: 2.4, title: 'Ships and Aircraft', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, sh = S.at('ships'), ai = S.at('aircraft');
      seaScene(ctx, S, { sun: true, ship: { x: 300, k: 1, s: 0.75 }, plane: { x: lerp(1100, 520, ease.outCubic(tween(u, ai - 0.6, ai + 0.8))), y: 260, k: 1, s: 0.9 } });
      v.label(ctx, 'SHIPS', 160, 470, 300, 700, tween(u, sh - 0.1, sh + 0.3), { color: INK, mono: true, size: 28 });
      v.label(ctx, 'AIRCRAFT', 760, 110, 560, 250, tween(u, ai, ai + 0.4), { color: INK, mono: true, size: 28 });
    },
  },
  { // 5.00 "disappear without a trace?"
    start: 4.85, title: 'Without a Trace', trans: 'push',
    draw(ctx, u, S) {
      const { v } = S, di = S.at('disappear'), tr = S.at('trace');
      const fade = 1 - tween(u, di + 0.1, tr + 0.6);
      seaScene(ctx, S, { sun: false, ship: { x: 470, k: fade, s: 0.8 }, plane: { x: 620, y: 240, k: fade, s: 0.8 } });
      v.label(ctx, 'NO TRACE?', 470, 120, 470, 800, tween(u, tr - 0.2, tr + 0.2), { color: RED, mono: true, size: 32 });
    },
  },
  { // 7.06 "This is the story of the Bermuda Triangle."
    start: 6.9, title: 'The Bermuda Triangle', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, tri = S.at('Triangle');
      const pr = triMap(S, ctx, { ...v.fly([{ at: 0, center: [-60, 30], span: 90 }, { at: 1.6, ...TRIMAP }]), style: 'piri', cities: [{ at: MIAMI, name: 'Miami', k: tween(u, 0.9, 1.3) }, { at: BERMUDA, name: 'Bermuda', k: tween(u, 1.1, 1.5) }, { at: SANJUAN, name: 'San Juan', k: tween(u, 1.3, 1.7) }] });
      triangle(ctx, pr, tween(u, tri - 0.7, tri + 0.3), { t: S.t, pulse: true });
      v.headline(ctx, 'the *Bermuda Triangle*', W / 2, 960, 72, { at: tri - 0.6 });
    },
  },
  { // 10.12 "But how did it start?"
    start: 9.95, title: 'How Did It Start?', trans: 'whip',
    draw(ctx, u, S) {
      const { W, v } = S, st = S.at('start');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 420, { w: 580, h: 580, at: 0, enter: 'pop', border: 12, rot: 0.03 }, c => { c.fillStyle = '#1a2a50'; c.fillRect(-290, -290, 580, 580); c.save(); c.rotate(Math.sin(S.t * 7) * 0.6 + S.t * 2); v.compass(c, 0, 0, 200, { t: S.t, style: 'night' }); c.restore(); });
      v.headline(ctx, 'how did it *start*?', W / 2, 900, 80, { at: st - 0.5 });
    },
  },
  { // 11.76 "The mystery became widely known in 1950,"
    start: 11.7, title: '1950', trans: 'cut',
    draw(ctx, u, S) {
      const { v } = S, yr = S.at('1950');
      v.board(ctx, 'cream');
      v.counter(ctx, 470, 430, 1900, 1950, tween(u, yr - 0.9, yr), { size: 230, comma: false, label: 'WIDELY KNOWN' });
      v.timeline(ctx, 70, 820, 800, 1900, 2000, tween(u, 0, 0.6), [{ y: 1950, text: 'the story', k: tween(u, yr, yr + 0.4) }], { step: 20 });
    },
  },
  { // 15.04 "when journalist Edward Van Winkle Jones wrote about unusual"
    start: 14.2, title: 'Edward Van Winkle Jones', trans: 'push', source: 'Associated Press (1950)',
    draw(ctx, u, S) {
      const { W, v } = S, jo = S.at('journalist'), un = S.at('unusual');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 440, 740, 740, { kind: 'news', masthead: 'The Associated Press', date: 'SEPTEMBER 1950', headline: 'Ships and planes\nlost off Florida', lines: ['A story by E. V. W. Jones,', 'printed in papers across', 'the country.'], hiLine: 0, hiK: tween(u, un - 0.3, un + 0.4), rot: -0.02, at: 0, enter: 'slap', headSize: 60, textSize: 32 });
      v.label(ctx, 'JOURNALIST · E. V. W. JONES', W / 2, 920, W / 2, 780, tween(u, jo, jo + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 18.88 "disappearances in the Atlantic Ocean."
    start: 18.6, title: 'The Atlantic Ocean', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, v } = S, at = S.at('Atlantic');
      v.board(ctx, 'space');
      v.globe(ctx, W / 2, 480, 400, { ...v.fly([{ at: 0, rotate: [-20, 10] }, { at: 1.8, rotate: [-65, 27] }]), style: 'earth', labels: [{ at: [-45, 30], text: 'ATLANTIC OCEAN', k: tween(u, at - 0.3, at + 0.2), size: 30, color: CREAM }] });
      v.headline(ctx, 'the *Atlantic*', W / 2, 960, 72, { at: at - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over' });
    },
  },
  { // 22.02 "Then, in 1964, writer Vincent Gaddis"
    start: 21.5, title: '1964', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1964'), wr = S.at('writer');
      v.board(ctx, 'grid');
      v.timeline(ctx, 70, 420, 800, 1940, 1980, 1, [{ y: 1950, text: 'Jones', k: 1 }, { y: 1964, text: 'Gaddis', k: tween(u, yr, yr + 0.4) }], { step: 10 });
      k.stamp(ctx, '1964', W / 2, 700, 150, tween(u, yr + 0.2, yr + 0.5), -0.08, RED);
      v.headline(ctx, 'a *writer*', W / 2, 960, 70, { at: wr - 0.3 });
    },
  },
  { // 24.06 "Vincent Gaddis popularized the name Bermuda Triangle in an article"
    start: 23.8, title: 'The Deadly Bermuda Triangle', trans: 'push', source: 'V. Gaddis, Argosy (February 1964)',
    draw(ctx, u, S) {
      const { k, W, v } = S, ga = S.at('Gaddis'), na = S.at('name'), tr = S.at('Triangle');
      v.board(ctx, 'cork');
      v.cutout(ctx, W / 2, 440, { w: 480, h: 660, at: 0, enter: 'drop', border: 10, rot: -0.03 }, c => {
        k.rect(c, -240, -330, 480, 660, '#c4371f', INK, 3);
        c.font = '900 90px Franklin'; c.fillStyle = CREAM; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARGOSY', 0, -260);
        c.font = '700 22px PlexMono'; c.fillText('FEBRUARY 1964', 0, -200);
        c.save(); c.translate(0, 40); c.fillStyle = '#20408f'; c.fillRect(-200, -130, 400, 260); seaMini(c, S); c.restore();
        c.font = '900 40px Franklin'; c.fillStyle = CREAM; ['THE DEADLY', 'BERMUDA', 'TRIANGLE'].forEach((l, i) => c.fillText(l, 0, 220 + i * 44 - 30));
      });
      v.label(ctx, 'VINCENT GADDIS', 760, 830, 620, 700, tween(u, ga - 0.1, ga + 0.3), { color: INK, mono: true, size: 26 });
      v.circle(ctx, W / 2, 680, 230, 70, tween(u, na, tr + 0.3), RED, 8);
      v.headline(ctx, 'the *name*', W / 2, 960, 74, { at: na - 0.2 });
    },
  },
  { // 28.22 "describing strange incidents in the region."
    start: 28.0, title: 'Strange Incidents', trans: 'zoom',
    draw(ctx, u, S) {
      const { v } = S, st = S.at('strange'), re = S.at('region');
      const pr = triMap(S, ctx, { style: 'piri' });
      triangle(ctx, pr, 1, { t: S.t, pulse: true });
      [[-74, 27], [-70, 24], [-68, 29], [-76, 24.5], [-71, 21], [-67, 26], [-73, 30]].forEach(([lon, lat], i) => { const pk = tween(u, st - 0.6 + i * 0.25, st - 0.3 + i * 0.25); if (pk <= 0) return; const [x, y] = pr([lon, lat]); ctx.save(); ctx.translate(x, y); ctx.scale(ease.outBack(clamp(pk * 2)), ease.outBack(clamp(pk * 2))); ctx.font = '900 64px Franklin'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 0); ctx.restore(); });
      v.label(ctx, 'REPORTED CASES (ILLUSTRATION)', 470, 110, ...pr([-71, 27]), tween(u, re - 0.4, re), { color: INK, mono: true, size: 22 });
    },
  },
  { // 31.94 "Stories of missing ships, vanished aircraft,"
    start: 31.8, title: 'Missing Ships, Vanished Planes', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, sh = S.at('ships'), ai = S.at('aircraft');
      v.board(ctx, 'cork');
      v.cutout(ctx, 260, 420, { w: 380, h: 340, at: sh - 0.5, enter: 'drop', border: 10, rot: -0.05 }, c => { c.fillStyle = '#20408f'; c.fillRect(-190, -170, 380, 340); c.save(); c.scale(0.55, 0.55); k.galley(c, 0, 40, 1, S.t); c.restore(); });
      v.cutout(ctx, 680, 520, { w: 380, h: 340, at: ai - 0.5, enter: 'drop', border: 10, rot: 0.05 }, c => { c.fillStyle = '#9cc6e0'; c.fillRect(-190, -170, 380, 340); c.save(); c.scale(0.9, 0.9); avenger(c, S.t); c.restore(); });
      k.stamp(ctx, 'MISSING', 260, 540, 70, tween(u, sh, sh + 0.3), -0.15, RED);
      k.stamp(ctx, 'VANISHED', 680, 640, 70, tween(u, ai, ai + 0.3), 0.1, RED);
      v.headline(ctx, '*stories*', W / 2, 140, 80, { at: 0 });
    },
  },
  { // 34.62 "and unexplained events quickly captured the world's imagination."
    start: 35.3, title: 'The World’s Imagination', trans: 'cut', source: 'Berlitz (1974); Kusche (1975)',
    draw(ctx, u, S) {
      const { W, v } = S, ca = S.at('captured'), im = S.at('imagination');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 300, 450, { w: 300, h: 430, at: 0, enter: 'drop', border: 8, rot: -0.05 }, c => cover(c, S, 300, 430, '#1d1a17', 'THE BERMUDA\nTRIANGLE', 'C. BERLITZ · 1974', c2 => { c2.save(); c2.scale(0.5, 0.5); c2.fillStyle = '#20408f'; c2.fillRect(-200, -130, 400, 260); seaMini(c2, S); c2.restore(); }));
      v.cutout(ctx, 650, 500, { w: 300, h: 430, at: ca - 0.3, enter: 'drop', border: 8, rot: 0.05 }, c => cover(c, S, 300, 430, '#f3e6c4', 'THE BERMUDA\nTRIANGLE\nMYSTERY —\nSOLVED', 'L. KUSCHE · 1975', () => {}));
      v.label(ctx, 'BESTSELLER', 300, 760, 300, 640, tween(u, 0.4, 0.8), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'CHECKED THE CASES', 650, 820, 650, 690, tween(u, ca + 0.3, ca + 0.7), { color: INK, mono: true, size: 22 });
      v.headline(ctx, 'the world’s *imagination*', W / 2, 140, 66, { at: im - 0.5 });
    },
  },
  { // 38.74 "One famous case was Flight 19, a group of five"
    start: 38.6, title: 'Flight 19', trans: 'push', source: 'U.S. Naval History and Heritage Command',
    draw(ctx, u, S) {
      const { W, v } = S, fl = S.at('Flight'), fi = S.at('five');
      seaScene(ctx, S, { sea: 760 });
      for (let i = 0; i < 5; i++) { const pk = tween(u, fl - 0.6 + i * 0.15, fl + 0.2 + i * 0.15); if (pk <= 0) continue; ctx.save(); ctx.translate(lerp(1100, 300 + (i % 2) * 180 + i * 60, ease.outCubic(pk)), 300 + i * 85 + Math.sin(S.t * 2 + i) * 6); ctx.scale(0.65, 0.65); avenger(ctx, S.t); ctx.restore(); }
      v.label(ctx, 'FLIGHT 19 · 5 DEC 1945', 470, 120, 560, 380, tween(u, fl + 0.3, fl + 0.7), { color: INK, mono: true, size: 26 });
      v.counter(ctx, 820, 880, 0, 5, tween(u, fi - 0.4, fi + 0.1), { size: 110, label: 'TBM AVENGERS' });
      void W;
    },
  },
  { // 42.34 "U.S. Navy aircraft that disappeared during a training mission in 1945."
    start: 42.4, title: 'The Training Flight', trans: 'zoom', source: 'U.S. Naval History and Heritage Command (route roughly)',
    draw(ctx, u, S) {
      const { k, v } = S, di = S.at('disappeared'), tr = S.at('training'), yr = S.at('1945');
      const pr = v.map(ctx, 0, 0, 940, 1060, { center: [-78.6, 27], span: 7, style: 'earth', t: S.t, compass: false, cities: [{ at: FTL, name: 'Fort Lauderdale', k: 1 }], routes: [{ from: F19[0], to: F19[3], via: F19.slice(1, 3), k: tween(u, 0.2, tr - 0.2, ease.linear), icon: 'plane', color: GOLD }] });
      const lk = tween(u, di - 0.3, di + 1.2, ease.linear), a = pr(F19[3]), b = pr([-79.2, 29.3]);
      if (lk > 0) { ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(lerp(a[0], b[0], lk), lerp(a[1], b[1], lk)); ctx.stroke(); ctx.restore(); }
      if (lk >= 1) { ctx.font = '900 90px Franklin'; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', b[0], b[1] - 10 + Math.sin(S.t * 4) * 6); }
      v.label(ctx, 'TRAINING ROUTE (ROUGHLY)', 470, 940, ...pr([-77.5, 26.3]), tween(u, tr - 0.3, tr + 0.1), { color: INK, mono: true, size: 22 });
      v.label(ctx, '14 AIRMEN LOST', 300, 110, ...b, tween(u, yr - 0.6, yr - 0.2), { color: RED, mono: true, size: 26 });
      k.stamp(ctx, '1945', 760, 160, 100, tween(u, yr - 0.1, yr + 0.2), -0.1, RED);
    },
  },
  { // 46.46 "But here's the surprising part."
    start: 46.3, title: 'The Surprising Part', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, su = S.at('surprising');
      v.board(ctx, 'grid');
      k.stamp(ctx, 'FACT CHECK', W / 2, 400, 120, tween(u, su - 0.6, su - 0.3), -0.06, '#2a7a3a');
      v.headline(ctx, 'the *surprising* part', W / 2, 700, 76, { at: su - 0.3 });
    },
  },
  { // 49.36 "Investigations suggest that ordinary factors"
    start: 49.2, title: 'Investigations', trans: 'push', source: 'NOAA Ocean Service',
    draw(ctx, u, S) {
      const { W, v } = S, inv = S.at('Investigations'), or = S.at('ordinary');
      const pr = triMap(S, ctx, { style: 'atlas' });
      triangle(ctx, pr, 1, { t: S.t });
      const [cx, cy] = pr([-72, 25.5]), mx = lerp(260, cx, ease.inOut(tween(u, 0.1, 1.2))), my = lerp(800, cy, ease.inOut(tween(u, 0.1, 1.2)));
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 150, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); ctx.strokeStyle = GOLD_D; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx + 106, my + 106); ctx.lineTo(mx + 230, my + 230); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
      v.headline(ctx, '*ordinary* factors', W / 2, 140, 76, { at: or - 0.4 });
      void inv;
    },
  },
  { // 52.18 "like severe weather,"
    start: 52.0, title: 'Severe Weather', trans: 'cut', source: 'NOAA Ocean Service',
    draw(ctx, u, S) {
      const { v } = S, we = S.at('weather');
      seaScene(ctx, S, { storm: true, ship: { x: 470, k: 1, s: 0.7 } });
      tag(ctx, S, 'SUDDEN STORMS', '', 470, 120, tween(u, we - 0.4, we), { w: 520 });
    },
  },
  { // 53.80 "navigation errors, and human mistakes can explain many incidents."
    start: 53.7, title: 'Navigation and Human Error', trans: 'push', source: 'NOAA Ocean Service',
    draw(ctx, u, S) {
      const { W, v } = S, na = S.at('navigation'), hu = S.at('human'), ex = S.at('explain');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 330, { w: 500, h: 460, at: 0, enter: 'pop', border: 10, rot: 0.02 }, c => { c.fillStyle = '#e9d9b0'; c.fillRect(-250, -230, 500, 460); c.save(); c.rotate(Math.sin(S.t * 2.5) * 0.9); v.compass(c, 0, 10, 160, { t: S.t }); c.restore(); });
      tag(ctx, S, 'NAVIGATION ERRORS', '', W / 2, 650, tween(u, na - 0.2, na + 0.2), { w: 640 });
      tag(ctx, S, 'HUMAN MISTAKES', '', W / 2, 770, tween(u, hu - 0.2, hu + 0.2), { w: 640, rot: 0.02 });
      tag(ctx, S, 'GULF STREAM', 'FAST CURRENT', W / 2, 890, tween(u, ex - 0.2, ex + 0.2), { w: 640, bg: LAPIS });
      tag(ctx, S, 'BUSY SEA LANES', '', W / 2, 1010, tween(u, ex + 0.6, ex + 1.0), { w: 640, rot: 0.01 });
    },
  },
  { // 58.26 "And the U.S. government does not recognize the Bermuda Triangle"
    start: 57.9, title: 'Not an Official Name', trans: 'whip', source: 'NOAA; U.S. Board on Geographic Names',
    draw(ctx, u, S) {
      const { k, W, v } = S, go = S.at('government'), re = S.at('recognize');
      v.board(ctx, 'cream');
      v.clipping(ctx, W / 2, 440, 740, 640, { kind: 'news', masthead: 'U.S. Board on Geographic Names', date: 'OFFICIAL PLACE NAMES', headline: '“Bermuda Triangle”', lines: ['Not an official name.', '(as reported by NOAA)'], hiLine: 0, hiK: tween(u, re - 0.2, re + 0.5), rot: -0.02, at: 0, enter: 'slap', headSize: 56, textSize: 34 });
      k.stamp(ctx, 'NOT OFFICIAL', W / 2, 880, 110, tween(u, re + 0.3, re + 0.6), -0.08, RED);
      void go;
    },
  },
  { // 62.46 "as an unusually dangerous region."
    start: 61.6, title: 'Not Unusually Dangerous', trans: 'zoom', source: 'NOAA Ocean Service',
    draw(ctx, u, S) {
      const { W, v } = S, da = S.at('dangerous');
      const pr = triMap(S, ctx, { style: 'atlas', ...v.fly([{ at: 0, ...TRIMAP }, { at: 3.0, center: [-70, 28], span: 60 }]) });
      triangle(ctx, pr, 1, { t: S.t, lw: 5 });
      ctx.save(); ctx.setLineDash([4, 10]); ctx.strokeStyle = 'rgba(29,26,23,0.5)'; ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) { const a = pr([-80 + i * 3, 25 + (i % 3) * 3]), b = pr([-20 + i * 2, 35 + (i % 4) * 4]); ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 60, ...b); ctx.stroke(); }
      ctx.restore();
      v.cross(ctx, ...pr([-70, 25.5]), 120, tween(u, da - 0.2, da + 0.3), RED, 14);
      v.headline(ctx, 'not unusually *dangerous*', W / 2, 960, 62, { at: da - 0.6 });
      v.label(ctx, 'ONE OF THE BUSIEST SEAS', 470, 110, ...pr([-62, 31]), tween(u, 0.3, 0.7), { color: INK, mono: true, size: 22 });
    },
  },
  { // 65.40 "So how did an ordinary stretch of ocean"
    start: 65.2, title: 'An Ordinary Stretch of Ocean', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, or = S.at('ordinary');
      seaScene(ctx, S, { sun: true, ship: { x: lerp(260, 640, tween(u, 0, 2.7)), k: 1, s: 0.75 } });
      v.headline(ctx, 'an *ordinary* ocean', W / 2, 140, 72, { at: or - 0.3 });
    },
  },
  { // 68.28 "become one of the world's greatest mysteries?"
    start: 67.9, title: 'A Great Mystery', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, gr = S.at('greatest');
      v.board(ctx, 'slate');
      const pr = v.map(ctx, 70, 160, 800, 560, { ...TRIMAP, style: 'night', t: S.t, compass: false });
      triangle(ctx, pr, 1, { t: S.t, pulse: true });
      S.fx.rings(ctx, u, gr - 0.2, ...pr([-70.5, 25.5]), { color: RED });
      v.headline(ctx, 'the world’s greatest *mysteries*?', W / 2, 900, 62, { at: gr - 0.4, color: CREAM, accentColor: INK, hiBlend: 'source-over', maxW: 860 });
    },
  },
  { // 70.96 "Every legend has a beginning."
    start: 70.8, title: 'How It Started', trans: 'swipe', still: true,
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
        c => { const pr = S.v.map(c, -100, -105, 200, 210, { ...TRIMAP, style: 'piri', t: S.t, compass: false, graticule: false }); triangle(c, pr, 1, { t: S.t, lw: 4 }); },
        c => { c.fillStyle = '#9cc6e0'; c.fillRect(-100, -105, 200, 210); c.save(); c.scale(0.55, 0.55); avenger(c, S.t); c.restore(); },
        c => { c.fillStyle = '#20408f'; c.fillRect(-100, -105, 200, 210); c.save(); c.scale(0.5, 0.8); seaMini(c, S); c.restore(); },
      ];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, c => { c.save(); c.beginPath(); c.rect(-100, -105, 200, 210); c.clip(); a(c); c.restore(); }));
    },
  },
];

// A small stormy sea with a galley and a red triangle (for covers). Centre (0,0), ~400×260.
function seaMini(c, S) {
  const t = S.t, k = S.k;
  c.fillStyle = '#2a3040'; c.fillRect(-200, -130, 400, 130);
  k.waves(c, -200, 0, 400, 130, t, '#1a2a50', '#3a5080', 8, 18);
  c.save(); c.translate(0, 20); c.rotate(Math.sin(t * 3) * 0.1); c.scale(0.3, 0.3); k.galley(c, 0, 0, 1, t); c.restore();
  c.setLineDash([10, 6]); c.strokeStyle = RED; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -110); c.lineTo(170, 110); c.lineTo(-170, 110); c.closePath(); c.stroke(); c.setLineDash([]);
}

export const sfx = [
  { t: 0.05, type: 'waves', gain: 0.4 }, { t: 0.3, type: 'wind', gain: 0.3 }, { t: 1.8, type: 'marker', gain: 0.35 },
  { t: 2.45, type: 'swish', gain: 0.3 }, { t: 3.2, type: 'pin', gain: 0.3 }, { t: 3.4, type: 'whoosh', gain: 0.4 },
  { t: 4.9, type: 'wind', gain: 0.35 }, { t: 5.5, type: 'reverse', gain: 0.35 }, { t: 6.2, type: 'bubble', gain: 0.3 },
  { t: 6.95, type: 'zoom', gain: 0.3 }, { t: 7.9, type: 'pin', gain: 0.3 }, { t: 8.1, type: 'pin', gain: 0.3, pitch: 1.2 }, { t: 8.3, type: 'pin', gain: 0.3, pitch: 1.4 }, { t: 8.6, type: 'marker', gain: 0.45 },
  { t: 10.0, type: 'swish', gain: 0.35 }, { t: 10.3, type: 'tick', gain: 0.3 },
  { t: 11.75, type: 'counter', gain: 0.45 }, { t: 13.7, type: 'pin', gain: 0.35 },
  { t: 14.25, type: 'slam', gain: 0.4 }, { t: 14.6, type: 'typewriter', gain: 0.35 }, { t: 17.8, type: 'marker', gain: 0.35 },
  { t: 18.65, type: 'zoom', gain: 0.3 }, { t: 19.9, type: 'pin', gain: 0.35 },
  { t: 21.55, type: 'swish', gain: 0.35 }, { t: 22.2, type: 'pin', gain: 0.35 }, { t: 22.5, type: 'stamp', gain: 0.55 },
  { t: 23.85, type: 'paper', gain: 0.4 }, { t: 24.5, type: 'pin', gain: 0.3 }, { t: 25.9, type: 'marker', gain: 0.45 },
  { t: 28.05, type: 'zoom', gain: 0.3 }, { t: 28.7, type: 'pop', gain: 0.3 }, { t: 29.2, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 29.7, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 30.2, type: 'pop', gain: 0.3, pitch: 1.1 },
  { t: 31.85, type: 'paper', gain: 0.35 }, { t: 32.2, type: 'paper', gain: 0.35, pitch: 1.1 }, { t: 32.65, type: 'stamp', gain: 0.5 }, { t: 33.4, type: 'paper', gain: 0.35, pitch: 1.2 }, { t: 33.9, type: 'stamp', gain: 0.5 },
  { t: 35.35, type: 'paper', gain: 0.4 }, { t: 36.0, type: 'paper', gain: 0.4, pitch: 1.1 }, { t: 36.8, type: 'pin', gain: 0.3 },
  { t: 38.65, type: 'swish', gain: 0.3 }, { t: 39.4, type: 'whoosh', gain: 0.4 }, { t: 41.6, type: 'counter', gain: 0.4 },
  { t: 42.45, type: 'zoom', gain: 0.3 }, { t: 43.7, type: 'whoosh', gain: 0.3 }, { t: 44.2, type: 'static', gain: 0.3 }, { t: 45.2, type: 'marker', gain: 0.35 }, { t: 45.8, type: 'stamp', gain: 0.55 },
  { t: 46.35, type: 'scratch', gain: 0.3 }, { t: 47.5, type: 'stamp', gain: 0.5 },
  { t: 49.25, type: 'swish', gain: 0.3 }, { t: 49.6, type: 'slide', gain: 0.3 },
  { t: 52.05, type: 'thunder', gain: 0.5 }, { t: 52.3, type: 'rain', gain: 0.35 },
  { t: 53.75, type: 'swish', gain: 0.3 }, { t: 53.9, type: 'pin', gain: 0.35 }, { t: 54.85, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 56.1, type: 'pin', gain: 0.35, pitch: 1.4 }, { t: 56.9, type: 'pin', gain: 0.35, pitch: 1.6 },
  { t: 57.95, type: 'slam', gain: 0.4 }, { t: 60.3, type: 'marker', gain: 0.4 }, { t: 60.6, type: 'stamp', gain: 0.6 },
  { t: 61.65, type: 'zoom', gain: 0.3 }, { t: 63.4, type: 'marker', gain: 0.5 },
  { t: 65.25, type: 'waves', gain: 0.35 }, { t: 65.9, type: 'chime', gain: 0.3 },
  { t: 67.95, type: 'rumble', gain: 0.35 }, { t: 69.0, type: 'sparkle', gain: 0.35 },
  { t: 71.0, type: 'strum', gain: 0.45 }, { t: 71.9, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 84, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 6.9, mood: 'intro' }, { from: 6.9, to: 31.8, mood: 'groove' }, { from: 31.8, to: 46.3, mood: 'tense' },
    { from: 46.3, to: 65.2, mood: 'drive' }, { from: 65.2, to: 70.8, mood: 'triumph' }, { from: 70.8, to: 75.2, mood: 'end' },
  ],
};
