// "The Fermi Paradox: Where Is Everybody?" — OTTOMAN VOX: billions of
// galaxies, billions of stars, countless planets — so why no sign of anyone
// else? Fermi's 1950 question, rare life, vast distances, civilizations that
// may not last, and no confirmed evidence yet.
// Ottoman astronomers and their instruments on a Vox research board: gold
// galaxies, painted planets, a radio dish listening to silence, a zoom out
// from Earth, a galaxy map with a crawling signal, an hourglass, a bar chart.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - The observable universe holds hundreds of billions to ~2 trillion
//   galaxies; the Milky Way has about 100–400 billion stars.
// - NASA's Kepler mission: planets are common — most stars likely have them.
// - Enrico Fermi asked "Where is everybody?" over lunch at Los Alamos in 1950.
// - Frank Drake's first radio search (Project Ozma) was in 1960; the Drake
//   equation dates from 1961.
// - The Milky Way is about 100,000 light-years across; nearest star system,
//   Alpha Centauri, ~4.2 light-years.
// - Ideas: Rare Earth (Ward & Brownlee, 2000); the "Great Filter" (Robin
//   Hanson, 1996).
// - Milky Way about 13.6 billion years old; human civilization (farming,
//   cities) about 10,000 years.
// - No confirmed evidence of extraterrestrial life so far.
// Sources: NASA; SETI Institute; E. Jones, "Where is everybody?" (Los Alamos, 1985).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Fermi Paradox: Where Is Everybody?',
  slug: 'fermi-paradox-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 61.1,
  voice: 'voice.mp3',
  seed: 1950,
  captionChars: 18,
  hook: { text: 'Where is *EVERYBODY*?', label: 'THE FERMI PARADOX', until: 3.6, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 58.7 },
  freezes: [{ t: 46.4, dur: 0.8, label: 'NOTHING. YET.', y: 0.24 }],
};

// ---------- the cast ----------
const ASTRONOMER = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#cfc6b4' };
const ASSISTANT = { robe: '#8e2414', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#f7eed6', beard: 'short', beardColor: '#2a1d14' };
const FERMI = { robe: '#3a3f4a', inner: '#f4f1e8', sash: '#2a2e36', hat: 'cap', hatColor: '#2a2622', beard: 'none' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93';

// ---------- props (shared with the Big Bang short) ----------
// ---------- props drawn for this story ----------
// A bright point: the hot, dense beginning. r = size of the glow.
function point(ctx, x, y, r, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, '#fff3c4'); g.addColorStop(0.45, 'rgba(255,190,80,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// A spiral galaxy of gold dots, turning. Centre (0,0), radius r.
function galaxy(c, r, t = 0, k01 = 1, seed = 1) {
  c.save(); c.rotate(t * 0.25);
  const core = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.35); core.addColorStop(0, 'rgba(255,250,220,0.95)'); core.addColorStop(1, 'rgba(236,213,122,0)');
  c.fillStyle = core; c.beginPath(); c.arc(0, 0, r * 0.35, 0, TAU); c.fill();
  const n = Math.round(420 * k01);
  for (let i = 0; i < n; i++) {
    const arm = i % 2, f = (i * 0.618 + seed * 0.13) % 1, d = r * (0.08 + 0.92 * f), a = arm * Math.PI + f * 4.6 + Math.sin(i * 12.9898 + seed) * 0.35;
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.62, s = 1.2 + (1 - f) * 2.6;
    c.fillStyle = i % 5 ? `rgba(236,213,122,${0.55 + 0.4 * (1 - f)})` : 'rgba(255,255,255,0.9)';
    c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
  }
  c.restore();
}
// A painted planet with a pattern and optional ring. Centre (0,0).
function planet(c, k, r, col, pat, ring = false) {
  const P = k.P;
  if (ring) { c.save(); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, r * 1.9, Math.PI, TAU); c.lineWidth = r * 0.28; c.strokeStyle = P.goldLight; c.stroke(); c.restore(); }
  k.circle(c, 0, 0, r, col, P.ink, 2.5);
  c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip(); c.fillStyle = k.pattern(c, pat, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.3)', Math.max(14, r * 0.5)); c.fillRect(-r, -r, 2 * r, 2 * r);
  const sh = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(1, 'rgba(0,0,20,0.45)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
  if (ring) { c.save(); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, r * 1.9, 0, Math.PI); c.lineWidth = r * 0.28; c.strokeStyle = P.goldLight; c.stroke(); c.restore(); }
}

// ---------- props drawn for this story ----------
// A radio dish listening to the sky. Base centre (0,0).
function dish(c, k, s = 1, tilt = -0.5) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-90, 0); c.lineTo(-20, -170); c.lineTo(20, -170); c.lineTo(90, 0); c.closePath(); k.fillStroke(c, '#d8d2c2', P.ink, 3);
  for (const y of [-60, -120]) { c.beginPath(); c.moveTo(-70 + (y + 60) * -0.3, y); c.lineTo(70 - (y + 60) * -0.3, y); k.stroke(c, P.ink, 2); }
  c.save(); c.translate(0, -190); c.rotate(tilt);
  c.beginPath(); c.ellipse(0, 0, 200, 70, 0, Math.PI, TAU); c.quadraticCurveTo(0, 90, -200, 0); c.closePath(); k.fillStroke(c, '#efe9dc', P.ink, 3);
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 50, -Math.sqrt(Math.max(0, 1 - (i * 50 / 200) ** 2)) * 70); c.quadraticCurveTo(i * 30, 30, i * 10, 60); k.stroke(c, 'rgba(60,50,40,0.4)', 1.5); }
  c.beginPath(); c.moveTo(-120, -20); c.lineTo(0, -170); c.lineTo(120, -20); k.stroke(c, P.ink, 3); k.circle(c, 0, -175, 12, P.verm, P.ink, 2);
  c.restore(); c.restore();
}
// An Ottoman sand-glass. Centre (0,0). k01 = how much sand has run down.
function hourglass(c, k, s = 1, k01 = 0, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -140, -260, 280, 34, '#6a4a2a', P.ink, 3); k.rect(c, -140, 226, 280, 34, '#6a4a2a', P.ink, 3);
  for (const x of [-120, 120]) k.rect(c, x - 10, -226, 20, 452, P.goldDark, P.ink, 2);
  c.beginPath(); c.moveTo(-100, -226); c.quadraticCurveTo(-100, -40, -10, 0); c.quadraticCurveTo(-100, 40, -100, 226); c.lineTo(100, 226); c.quadraticCurveTo(100, 40, 10, 0); c.quadraticCurveTo(100, -40, 100, -226); c.closePath();
  c.fillStyle = 'rgba(220,235,245,0.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = P.ink; c.stroke();
  c.save(); c.clip();
  const top = lerp(-150, -8, k01); c.fillStyle = '#d9b65a'; c.beginPath(); c.moveTo(-100, top); c.lineTo(100, top); c.lineTo(10, 0); c.lineTo(-10, 0); c.closePath(); if (k01 < 1) c.fill();
  const pile = lerp(0, 150, k01); c.beginPath(); c.moveTo(-100, 226); c.lineTo(100, 226); c.lineTo(100, 226 - pile * 0.5); c.quadraticCurveTo(0, 226 - pile * 1.3, -100, 226 - pile * 0.5); c.closePath(); c.fill();
  if (k01 > 0 && k01 < 1) { c.fillStyle = '#d9b65a'; c.fillRect(-3, 0, 6, 226 - pile); }
  c.restore(); c.restore();
}
// Earth for the zoom out: a small blue-green planet. Centre (0,0).
function earth(c, k, r) {
  k.circle(c, 0, 0, r, '#2f78bd', k.P.ink, 2.5);
  c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip();
  c.fillStyle = '#5f9a4a'; for (const [x, y, a, b] of [[-0.3, -0.2, 0.35, 0.25], [0.3, 0.15, 0.3, 0.4], [-0.1, 0.45, 0.25, 0.15], [0.45, -0.45, 0.2, 0.15]]) { c.beginPath(); c.ellipse(x * r, y * r, a * r, b * r, 0.4, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(0, -0.9 * r, 0.5 * r, 0.14 * r, 0, 0, TAU); c.fill();
  const sh = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(1, 'rgba(0,0,20,0.45)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
function starfield(ctx, S, n = 60) { for (let i = 0; i < n; i++) { const x = (i * 197) % 920 + 10, y = (i * 131) % 1040 + 10; S.k.star(ctx, x, y, 4 + (i % 4) * 2, 0.5 + 0.4 * Math.sin(S.t * 3 + i)); } }
// A deep field of small galaxies.
function deepField(ctx, S, n = 40, z = 1) {
  for (let i = 0; i < n; i++) { const x = 470 + (((i * 211) % 940) - 470) * z, y = 530 + (((i * 137) % 1060) - 530) * z; ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.scale(0.18 + (i % 5) * 0.05, (0.18 + (i % 5) * 0.05) * (0.5 + (i % 3) * 0.2)); galaxy(ctx, 160, S.t + i, 0.5, i); ctx.restore(); }
}

export const scenes = [
  { // 0.00 "There are billions of galaxies"
    start: 0, title: 'The Fermi Paradox',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('billions');
      v.board(ctx, 'space');
      const z = lerp(1.6, 1, ease.outCubic(tween(u, 0, 2.4)));
      deepField(ctx, S, 46, z);
      const p = ease.outBack(tween(u, -0.1, 0.35));
      ctx.save(); ctx.translate(W / 2, 420); ctx.scale(p, p); ctx.rotate(-0.3); galaxy(ctx, 300, S.t * 2, 1, 3); ctx.restore();
      v.label(ctx, 'GALAXIES', 760, 100, 620, 300, tween(u, bi + 0.6, bi + 1.0), { color: RED, mono: true, size: 28 });
    },
  },
  { // 3.76 "each containing billions of stars"
    start: 2.45, title: 'Billions of Stars', trans: 'zoom', source: 'NASA',
    draw(ctx, u, S) {
      const { W, v } = S, st = S.at('stars');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(lerp(1, 1.8, ease.inOut(tween(u, 0, 2.6))), lerp(1, 1.8, ease.inOut(tween(u, 0, 2.6)))); ctx.rotate(-0.3); galaxy(ctx, 300, S.t * 2, 1, 3); ctx.restore();
      v.counter(ctx, W / 2, 900, 100, 400, tween(u, st - 0.9, st + 0.5), { size: 96, prefix: '100–', suffix: ' BILLION', label: 'stars in our galaxy alone', color: '#fbf7ec', hi: false });
    },
  },
  { // 5.66 "and potentially countless planets."
    start: 5.1, title: 'Countless Planets', trans: 'cut', source: 'NASA Kepler',
    draw(ctx, u, S) {
      const { k, W, v } = S, pl = S.at('planets');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      point(ctx, W / 2, 440, 90, 1);
      [[150, '#c4371f', 'tiles', 16, false], [230, '#2f78bd', 'scales', 22, false], [320, '#c9a227', 'stripes', 34, true], [420, '#3d8458', 'dots', 18, false]].forEach(([d, col, pat, r, ring], i) => {
        const a = tween(u, 0.1 + i * 0.25, 0.4 + i * 0.25); if (a <= 0) return; const ang = S.t * (0.9 - i * 0.15) + i * 1.7;
        ctx.save(); ctx.strokeStyle = 'rgba(236,213,122,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(W / 2, 440, d, d * 0.38, 0, 0, TAU); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(W / 2 + Math.cos(ang) * d, 440 + Math.sin(ang) * d * 0.38); ctx.scale(ease.outBack(a), ease.outBack(a)); planet(ctx, S.k, r * 1.6, col, pat, ring); ctx.restore();
      });
      v.headline(ctx, 'countless *planets*', W / 2, 860, 70, { at: pl - 0.5, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      v.headline(ctx, 'most stars have them', W / 2, 960, 40, { at: pl + 0.2, font: v.FONT.hand, color: GOLD });
      void k;
    },
  },
  { // 8.82 "So here's a question that has puzzled scientists for decades."
    start: 8.7, title: 'A Question', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, qu = S.at('question'), pu = S.at('puzzled'), de = S.at('decades');
      v.board(ctx, 'lapis');
      starfield(ctx, S, 50);
      v.cutout(ctx, 260, 1010, { w: 320, h: 740, ox: 160, oy: 720, at: 0, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...ASTRONOMER, s: 2.1, armF: [lerp(-1.6, -2.4, tween(u, pu - 0.2, pu + 0.2)), lerp(0.2, 1.8, tween(u, pu - 0.2, pu + 0.2))], look: 1 }));
      v.cutout(ctx, 720, 1010, { w: 260, h: 620, ox: 130, oy: 600, at: 0.2, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...ASSISTANT, s: 1.75, face: -1, armF: [-1.2, 0.3], look: -1 }));
      v.headline(ctx, 'a *question*', W / 2, 160, 84, { at: qu - 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      k.stamp(ctx, 'SINCE 1950', 690, 400, 60, tween(u, de - 0.1, de + 0.2), 0.08, RED);
    },
  },
  { // 12.74 "If the universe is so enormous,"
    start: 12.6, title: 'So Enormous', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, en = S.at('enormous');
      v.board(ctx, 'space');
      const z = Math.exp(lerp(Math.log(1), Math.log(0.02), ease.inCubic(tween(u, 0.3, 2.6))));
      if (z < 0.4) { ctx.save(); ctx.globalAlpha = tween(u, 1.2, 2.2); ctx.translate(W / 2, 520); ctx.rotate(-0.3); galaxy(ctx, 380, S.t * 2, 1, 3); ctx.restore(); }
      ctx.save(); ctx.translate(W / 2, 520); ctx.scale(z, z); earth(ctx, k, 260); ctx.restore();
      v.label(ctx, 'YOU ARE HERE', 760, 160, W / 2 + 6, 516, tween(u, 0.1, 0.5) * (1 - tween(u, 2.2, 2.6)), { color: RED, mono: true, size: 26 });
      v.headline(ctx, 'so *enormous*', W / 2, 950, 76, { at: en - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 15.64 "why haven't we found evidence"
    start: 15.5, title: 'Listening', trans: 'cut', source: 'SETI Institute',
    draw(ctx, u, S) {
      const { k, W, v } = S, fo = S.at('found');
      v.board(ctx, 'space');
      starfield(ctx, S, 50);
      for (let i = 0; i < 3; i++) { const f = ((u * 0.6 + i / 3) % 1); ctx.save(); ctx.translate(470, 610); ctx.rotate(-0.5); ctx.beginPath(); ctx.arc(0, -120, 80 + f * 520, -Math.PI * 0.75, -Math.PI * 0.25); ctx.strokeStyle = `rgba(236,213,122,${(1 - f) * 0.7})`; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
      v.cutout(ctx, 470, 1010, { w: 520, h: 520, ox: 260, oy: 480, at: 0, enter: 'up', border: 11 }, c => dish(c, k, 1.05));
      v.headline(ctx, 'why no *evidence*?', W / 2, 140, 72, { at: fo - 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 17.28 "of extraterrestrial civilizations?"
    start: 17.2, title: 'No Signal', trans: 'cut', source: 'SETI Institute',
    draw(ctx, u, S) {
      const { k, W, v } = S, ci = S.at('civilizations');
      v.board(ctx, 'grid');
      const pts = []; for (let i = 0; i <= 60; i++) { const x = i / 60; pts.push([x, 0.45 + 0.03 * Math.sin(i * 7.1 + S.t * 9) * Math.cos(i * 3.3)]); }
      v.line(ctx, 120, 260, 700, 420, pts, tween(u, 0.1, 1.6, ease.linear), { color: TEAL, xLabels: [[0, '1960'], [1, 'TODAY']], yLabels: [[0.9, 'SIGNAL'], [0.1, 'NOISE']] });
      k.stamp(ctx, 'NO SIGNAL', W / 2, 820, 96, tween(u, ci + 0.3, ci + 0.6), -0.08, RED);
      v.headline(ctx, 'alien *civilizations*?', W / 2, 980, 58, { at: ci - 0.3 });
    },
  },
  { // 20.26 "This mystery is known as"
    start: 20.1, title: 'Enrico Fermi', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, my = S.at('mystery');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 480, 600, 760, { rot: -0.03, at: 0, enter: 'drop', caption: 'Enrico Fermi, physicist', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 260, { ...FERMI, s: 3.2, mood: 'calm', look: 0.2 }); });
      v.pin(ctx, W / 2, 110, RED, 16);
      v.headline(ctx, 'this *mystery*', W / 2, 980, 70, { at: my - 0.2 });
    },
  },
  { // 21.96 "the Fermi Paradox."
    start: 21.85, title: 'Where Is Everybody?', trans: 'cut', source: 'E. Jones, Los Alamos, 1985',
    draw(ctx, u, S) {
      const { W, v } = S, fe = S.at('Fermi');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 430, 720, 560, { kind: 'news', masthead: 'Los Alamos', date: 'LUNCH TABLE · SUMMER 1950', headline: '"Where is\neverybody?"', lines: ['— Enrico Fermi'], rot: -0.02, at: 0, enter: 'slap', headSize: 76, textSize: 30 });
      v.headline(ctx, 'the FERMI *PARADOX*', W / 2, 900, 74, { at: fe - 0.2 });
    },
  },
  { // 24.18 "Some theories suggest intelligent life could be extremely rare."
    start: 24.05, title: 'Rare Earth?', trans: 'push', source: 'Ward & Brownlee, 2000',
    draw(ctx, u, S) {
      const { k, W, v } = S, ra = S.at('rare'), li = S.at('life');
      v.board(ctx, 'space');
      for (let i = 0; i < 30; i++) { const x = 110 + (i % 6) * 144, y = 150 + Math.floor(i / 6) * 150, a = tween(u, 0.05 + i * 0.03, 0.3 + i * 0.03); if (a <= 0) continue; ctx.save(); ctx.translate(x, y); ctx.scale(ease.outBack(a), ease.outBack(a));
        if (i === 14) earth(ctx, k, 50); else planet(ctx, k, 46, ['#8a8478', '#a8765a', '#6f6c69', '#c9b98a'][i % 4], ['dots', 'scales', 'stripes', 'tiles'][i % 4], i % 7 === 0); ctx.restore(); }
      v.circle(ctx, 110 + 2 * 144, 150 + 2 * 150, 70, 70, tween(u, li - 0.1, li + 0.4), RED, 8);
      v.headline(ctx, 'intelligent *life*?', W / 2, 960, 74, { at: li - 0.5, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      void ra;
    },
  },
  { // 26.72 "extremely rare."
    start: 26.55, title: 'Just Us?', trans: 'zoom', source: 'Ward & Brownlee, 2000',
    draw(ctx, u, S) {
      const { k, W, v } = S, ra = S.at('rare');
      v.board(ctx, 'space');
      starfield(ctx, S, 50);
      const z = lerp(1, 1.4, ease.inOut(tween(u, 0, 2.0)));
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(z, z); earth(ctx, k, 230); ctx.restore();
      v.label(ctx, 'RARE EARTH?', 760, 120, W / 2 + 120, 330, tween(u, 0.2, 0.6), { color: RED, mono: true, size: 28 });
      v.headline(ctx, 'extremely *rare*', W / 2, 960, 74, { at: ra - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 28.76 "Others propose that civilizations might exist,"
    start: 28.65, title: 'Out There?', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ex = S.at('exist');
      v.board(ctx, 'space');
      starfield(ctx, S, 50);
      ctx.save(); ctx.translate(W / 2, 520); planet(ctx, k, 240, '#3d6a5a', 'scales', false);
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 238, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(0,0,20,0.55)'; ctx.beginPath(); ctx.arc(120, 0, 260, 0, TAU); ctx.fill();
      for (let i = 0; i < 40; i++) { const a = tween(u, ex - 0.6 + i * 0.02, ex - 0.3 + i * 0.02); const x = 40 + (i * 37) % 180, y = -180 + (i * 53) % 360; ctx.fillStyle = `rgba(255,220,120,${a * (0.6 + 0.4 * Math.sin(S.t * 6 + i))})`; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, TAU); ctx.fill(); }
      ctx.restore(); ctx.restore();
      v.label(ctx, 'LIGHTS?', 780, 200, 640, 450, tween(u, ex, ex + 0.4), { color: RED, mono: true, size: 28 });
      v.headline(ctx, 'they might *exist*', W / 2, 960, 70, { at: ex - 0.5, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 31.58 "but are simply too far away for us to detect."
    start: 31.45, title: 'Too Far Away', trans: 'zoom', source: 'NASA',
    draw(ctx, u, S) {
      const { k, W, v } = S, fa = S.at('far'), de = S.at('detect');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.2); galaxy(ctx, 420, S.t * 0.5, 1, 7); ctx.restore();
      const A = [W / 2 + 210, 560], B = [W / 2 - 280, 300];
      k.circle(ctx, A[0], A[1], 10, '#2f78bd', '#fbf7ec', 3); k.circle(ctx, B[0], B[1], 10, TEAL, '#fbf7ec', 3);
      const f = tween(u, fa - 0.4, de + 0.8, ease.linear) * 0.35;
      ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = '#7fe0d0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(lerp(B[0], A[0], f), lerp(B[1], A[1], f)); ctx.stroke(); ctx.restore();
      v.label(ctx, 'US', 860, 700, A[0], A[1], tween(u, 0.1, 0.5), { color: '#2f6fb3', mono: true, size: 26 });
      v.label(ctx, 'THEM?', 150, 150, B[0], B[1], tween(u, 0.3, 0.7), { color: TEAL, mono: true, size: 26 });
      v.counter(ctx, W / 2, 940, 0, 100000, tween(u, fa - 0.2, fa + 1.0), { size: 84, suffix: ' LY', label: 'across our galaxy (light-years)', color: '#fbf7ec', hi: false });
    },
  },
  { // 34.88 "And there's an even stranger possibility."
    start: 34.75, title: 'Stranger Still', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('stranger');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 470, 360);
      v.cutout(ctx, W / 2, 480, { w: 400, h: 640, at: 0.05, enter: 'drop', border: 12 }, c => hourglass(c, k, 1.05, 0.05, S.t));
      v.headline(ctx, 'even *stranger*', W / 2, 960, 80, { at: st - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 37.84 "Advanced civilizations may not survive long enough"
    start: 37.7, title: 'The Great Filter', trans: 'cut', source: 'Robin Hanson, 1996',
    draw(ctx, u, S) {
      const { k, W, v } = S, su = S.at('survive');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 480, { w: 400, h: 640, at: 0, enter: 'none', border: 12 }, c => hourglass(c, k, 1.05, lerp(0.05, 0.95, tween(u, 0, 2.3, ease.linear)), S.t));
      v.label(ctx, 'THE GREAT FILTER', 760, 160, 600, 330, tween(u, 0.3, 0.7), { color: RED, mono: true, size: 24 });
      v.headline(ctx, 'may not *survive*', W / 2, 960, 74, { at: su - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 40.40 "to explore the galaxy."
    start: 40.0, title: 'Not Long Enough', trans: 'push', source: 'NASA; approximate',
    draw(ctx, u, S) {
      const { W, v } = S, ga = S.at('galaxy');
      v.board(ctx, 'grid');
      v.bars(ctx, 150, 220, 640, 600, [13600000000, 10000], ['MILKY WAY', 'CIVILIZATION'], tween(u, 0.1, 1.2), { focus: 0, colors: [LAPIS, RED], valueText: n => (n > 1e9 ? '13.6 BILLION YRS' : '~10,000 YRS') });
      v.arrow(ctx, 720, 560, 640, 790, tween(u, 1.3, 1.8), RED, 8, -0.3);
      v.headline(ctx, 'too short?', 760, 520, 44, { at: 1.4, font: v.FONT.hand, color: RED });
      void ga;
    },
  },
  { // 43.28 "But so far, we have no confirmed evidence"
    start: 43.1, title: 'The Evidence', trans: 'push', source: 'NASA; SETI Institute',
    draw(ctx, u, S) {
      const { k, W, v } = S, ev = S.at('evidence'), li = S.at('life');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 480, 720, 760, { kind: 'ledger', masthead: 'Search log', date: 'SINCE 1960', headline: 'Alien life', lines: ['Radio signals checked: many', 'Confirmed alien signals: 0', 'Confirmed alien life: 0'], hiLine: 2, hiK: tween(u, 1.6, 2.2), circleLine: 1, circleK: tween(u, ev - 0.2, ev + 0.4), rot: -0.02, at: 0, enter: 'slap', headSize: 70, textSize: 30 });
    },
  },
  { // 46.12 "extraterrestrial life."
    start: 45.75, title: 'None Confirmed', trans: 'cut', source: 'NASA; SETI Institute',
    draw(ctx, u, S) {
      const { k, W, v } = S, li = S.at('life');
      S.fx.punch(ctx, u, li + 0.15, 0.06, 0.4, W / 2, 500);
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 480, 720, 760, { kind: 'ledger', masthead: 'Search log', date: 'SINCE 1960', headline: 'Alien life', lines: ['Radio signals checked: many', 'Confirmed alien signals: 0', 'Confirmed alien life: 0'], hiLine: 2, hiK: 1, circleLine: 1, circleK: 1, rot: -0.02, at: 0, enter: 'none', headSize: 70, textSize: 30 });
      k.stamp(ctx, 'NONE CONFIRMED', W / 2, 600, 82, tween(u, li + 0.05, li + 0.35), -0.1, RED);
    },
  },
  { // 48.48 "Perhaps the greatest mystery isn't how big the universe is,"
    start: 48.35, title: 'How Big', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('big');
      v.board(ctx, 'space');
      deepField(ctx, S, 60, lerp(1.4, 0.8, ease.inOut(tween(u, 0, 4.2))));
      v.headline(ctx, 'how *BIG* it is', W / 2, 500, 96, { at: bi - 0.3, font: v.FONT.block, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 52.88 "but whether anyone else is out there."
    start: 52.6, title: 'Anyone Out There?', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, an = S.at('anyone'), ou = S.at('out');
      v.board(ctx, 'lapis');
      starfield(ctx, S, 70);
      ctx.save(); ctx.translate(W / 2, 360); earth(ctx, k, 120); ctx.restore();
      v.cutout(ctx, 300, 1010, { w: 320, h: 720, ox: 160, oy: 700, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...ASTRONOMER, s: 2.05, armF: [-2.2, -0.2], look: 1 }));
      v.headline(ctx, 'anyone *out there*?', 640, 700, 60, { at: an - 0.2, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      void ou;
    },
  },
  { // 56.56 "Every legend has a beginning."
    start: 56.4, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); galaxy(c, 90, S.t, 1, 2); }, c => { c.translate(0, 90); dish(c, k, 0.42); }, c => earth(c, k, 80)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'sparkle', gain: 0.35 }, { t: 0.1, type: 'riser', gain: 0.2 }, { t: 1.4, type: 'marker', gain: 0.3 },
  { t: 2.5, type: 'zoom', gain: 0.3 }, { t: 4.0, type: 'counter', gain: 0.45 },
  { t: 5.2, type: 'pop', gain: 0.3 }, { t: 5.45, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 5.7, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 5.95, type: 'pop', gain: 0.3, pitch: 0.9 }, { t: 7.4, type: 'chime', gain: 0.3 },
  { t: 8.8, type: 'swish', gain: 0.3 }, { t: 9.3, type: 'pop', gain: 0.3 }, { t: 11.2, type: 'stamp', gain: 0.5 },
  { t: 12.7, type: 'reverse', gain: 0.3 }, { t: 14.1, type: 'zoom', gain: 0.35 },
  { t: 15.55, type: 'static', gain: 0.25 }, { t: 16.5, type: 'marker', gain: 0.35 },
  { t: 17.3, type: 'static', gain: 0.25 }, { t: 18.6, type: 'buzzer', gain: 0.25 }, { t: 18.7, type: 'stamp', gain: 0.5 },
  { t: 20.15, type: 'shutter', gain: 0.35 }, { t: 20.7, type: 'marker', gain: 0.35 },
  { t: 21.9, type: 'slam', gain: 0.45 }, { t: 22.4, type: 'marker', gain: 0.45 },
  { t: 24.1, type: 'pop', gain: 0.3 }, { t: 24.4, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 25.8, type: 'marker', gain: 0.45 }, { t: 26.0, type: 'ding', gain: 0.3 },
  { t: 28.7, type: 'swish', gain: 0.3 }, { t: 30.3, type: 'sparkle', gain: 0.35 },
  { t: 31.5, type: 'zoom', gain: 0.3 }, { t: 32.3, type: 'counter', gain: 0.4 }, { t: 33.6, type: 'pin', gain: 0.3 },
  { t: 34.8, type: 'reverse', gain: 0.3 }, { t: 35.5, type: 'gong', gain: 0.35 },
  { t: 37.8, type: 'tick', gain: 0.35 }, { t: 39.6, type: 'marker', gain: 0.4 },
  { t: 40.05, type: 'clack', gain: 0.3 }, { t: 41.3, type: 'marker', gain: 0.4 }, { t: 41.6, type: 'thud', gain: 0.35 },
  { t: 43.15, type: 'slam', gain: 0.4 }, { t: 45.3, type: 'marker', gain: 0.4 }, { t: 46.85, type: 'stamp', gain: 0.55 },
  { t: 48.4, type: 'zoom', gain: 0.3 }, { t: 50.6, type: 'hit', gain: 0.4 },
  { t: 52.65, type: 'swish', gain: 0.3 }, { t: 53.1, type: 'sparkle', gain: 0.3 }, { t: 54.6, type: 'chime', gain: 0.35 },
  { t: 56.6, type: 'strum', gain: 0.45 }, { t: 57.5, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 80, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 8.7, mood: 'intro' }, { from: 8.7, to: 20.1, mood: 'tense' }, { from: 20.1, to: 34.75, mood: 'groove' },
    { from: 34.75, to: 43.1, mood: 'tense' }, { from: 43.1, to: 48.35, mood: 'sad' }, { from: 48.35, to: 56.4, mood: 'drive' },
    { from: 56.4, to: 61.1, mood: 'end' },
  ],
};
