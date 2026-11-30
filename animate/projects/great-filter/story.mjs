// "The Great Filter: Why Is Space So Silent?" — OTTOMAN VOX: maybe there is
// a reason we haven't found intelligent life — an almost impossible barrier
// somewhere between the birth of life and star-faring civilizations. Is it
// behind us, or still ahead? Follows the Fermi Paradox short.
// Ottoman instruments on a Vox research board: a brass funnel that lets
// almost nothing through, a staircase from first life to the stars with a
// brick wall that moves between the steps, Robin Hanson's 1996 essay.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - "The Great Filter — Are We Almost Past It?", Robin Hanson, 1996.
// - Steps (approximate): simple life ≈ 3.7 billion years ago (earliest
//   evidence 3.5–3.7); complex cells ≈ 2 billion; animals ≈ 600 million;
//   humans ≈ 300,000 years; technology (radio) ≈ the last 100 years.
// - Nobody knows where (or whether) the filter is; no confirmed evidence of
//   extraterrestrial life.
// Sources: R. Hanson (1996); NASA Astrobiology; Britannica.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Great Filter: Why Is Space So Silent?',
  slug: 'great-filter-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 66.6,
  voice: 'voice.mp3',
  seed: 1996,
  captionChars: 18,
  hook: { text: 'Why is space *SILENT*?', label: 'THE GREAT FILTER', until: 4.6, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 64.15 },
  freezes: [{ t: 46.6, dur: 0.8, label: 'NOBODY KNOWS.', y: 0.24 }],
};

// ---------- the cast ----------
const ASTRONOMER = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#cfc6b4' };
const GOLD = '#ecd57a', GOLD_D = '#c9a227', RED = '#c4371f', LAPIS = '#20408f', TEAL = '#2a9c93', BRICK = '#c69a62';
const STEPS = [['SIMPLE', 'LIFE', '3.7 B YRS'], ['COMPLEX', 'CELLS', '2 B YRS'], ['ANIMALS', '', '600 M YRS'], ['HUMANS', '', '300,000 YRS'], ['TECH', '', '100 YRS'], ['THE', 'STARS', '???']];

// ---------- props (shared with earlier shorts) ----------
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

// ---------- props drawn for this story ----------
// A brass funnel catching a rain of little worlds; almost none get through.
// Centre of the mouth at (0,0). flow 0..1 = how much has fallen in.
function funnel(c, k, s = 1, t = 0, flow = 1, through = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 0; i < 40; i++) { const f = ((t * 0.45 + i * 0.137) % 1); if (f > flow) continue; const x = ((i * 97) % 380) - 190, y = -420 + f * 440; const sq = Math.min(1, (y + 20) / 40); const xx = y > -20 ? x * (1 - clamp((y + 20) / 60)) : x;
    c.globalAlpha = y > 10 ? 0 : 1; k.circle(c, xx, y, 12, ['#2f78bd', '#3d8458', '#c9a227', '#c4371f'][i % 4], P.ink, 1.5); c.globalAlpha = 1; void sq; }
  c.beginPath(); c.moveTo(-230, 0); c.lineTo(230, 0); c.lineTo(30, 200); c.lineTo(30, 330); c.lineTo(-30, 330); c.lineTo(-30, 200); c.closePath(); k.fillStroke(c, P.gold, P.goldDeep, 4);
  c.beginPath(); c.ellipse(0, 0, 230, 40, 0, 0, TAU); k.fillStroke(c, '#3a2a14', P.goldDeep, 4);
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-200 + i * 20, 30 + i * 30); c.lineTo(200 - i * 20, 30 + i * 30); k.stroke(c, 'rgba(110,81,12,0.35)', 2); }
  c.fillStyle = k.pattern(c, 'cintamani', 'rgba(0,0,0,0)', 'rgba(255,240,200,0.25)', 28); c.beginPath(); c.moveTo(-226, 4); c.lineTo(226, 4); c.lineTo(28, 198); c.lineTo(-28, 198); c.closePath(); c.fill();
  if (through > 0) { const f = (t * 0.8) % 1; k.circle(c, 0, 340 + f * 200, 12, '#3d8458', P.ink, 1.5); }
  c.restore();
}
// The staircase from first life to the stars. o: { k (steps drawn), wall (index
// of the step the wall stands in front of, -1 none), wallK, us (step index of
// the "US" pin, -1 none), hi (step to highlight) }
function stairs(ctx, S, o = {}) {
  const { k, v } = S, VP = v.VP, n = STEPS.length;
  const sx = i => 30 + i * 148, top = i => 860 - i * 112;
  for (let i = 0; i < n; i++) {
    const a = clamp((o.k ?? 1) * (n + 1) - i); if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha *= clamp(a * 2); ctx.translate(0, (1 - ease.outBack(clamp(a))) * 60);
    const col = i === n - 1 ? '#20408f' : i === o.hi ? '#ffd43b' : '#f4eee0';
    k.rect(ctx, sx(i), top(i), 142, 940 - top(i), col, VP.ink, 3);
    ctx.font = v.FONT.bold(23); ctx.fillStyle = i === n - 1 ? '#fbf7ec' : VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(STEPS[i][0], sx(i) + 71, top(i) + 34); if (STEPS[i][1]) ctx.fillText(STEPS[i][1], sx(i) + 71, top(i) + 62);
    ctx.font = v.FONT.mono(17); ctx.fillStyle = i === n - 1 ? GOLD : VP.inkSoft; ctx.fillText(STEPS[i][2], sx(i) + 71, top(i) + 96);
    if (i === n - 1) for (let j = 0; j < 5; j++) k.star(ctx, sx(i) + 20 + j * 26, top(i) - 30 - (j % 2) * 24, 9, 0.9);
    ctx.restore();
  }
  if ((o.wall ?? -1) >= 0 && (o.wallK ?? 1) > 0) {
    const i = o.wall, x = sx(i) - 14, h = 940 - (top(i) - 170), wk = ease.outBounce(clamp(o.wallK ?? 1));
    ctx.save(); ctx.translate(x, lerp(-1200, 0, wk));
    for (let r = 0; r * 26 < h; r++) for (let c = 0; c < 2; c++) k.rect(ctx, c * 22 - (r % 2) * 11, 940 - (r + 1) * 26, 22, 26, r % 3 ? BRICK : '#b8895a', VP.ink, 1.5);
    ctx.restore();
  }
  if ((o.us ?? -1) >= 0) { const i = o.us; v.pin(ctx, sx(i) + 71, top(i) - 26, RED, 16); ctx.font = v.FONT.head(32); ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = VP.cream; ctx.strokeText('US', sx(i) + 71, top(i) - 62); ctx.fillText('US', sx(i) + 71, top(i) - 62); }
  return { sx, top };
}

export const scenes = [
  { // 0.02 "What if there's a reason we haven't discovered intelligent life"
    start: 0, title: 'The Great Filter',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('reason');
      v.board(ctx, 'space');
      starfield(ctx, S, 50);
      const p = ease.outBack(tween(u, -0.1, 0.35));
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(p, p); funnel(ctx, k, 1.05, S.t, 1); ctx.restore();
      v.label(ctx, 'THE FILTER', 770, 120, 640, 460, tween(u, re, re + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 1.74 "discovered intelligent life beyond Earth?"
    start: 2.45, title: 'Beyond Earth', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ea = S.at('Earth');
      v.board(ctx, 'space');
      starfield(ctx, S, 60);
      for (let i = 0; i < 3; i++) { const f = ((u * 0.5 + i / 3) % 1); ctx.beginPath(); ctx.arc(W / 2, 470, 150 + f * 420, 0, TAU); ctx.strokeStyle = `rgba(236,213,122,${(1 - f) * 0.5})`; ctx.lineWidth = 5; ctx.stroke(); }
      ctx.save(); ctx.translate(W / 2, 470); earth(ctx, k, 150); ctx.restore();
      v.headline(ctx, 'beyond *Earth*?', W / 2, 900, 76, { at: ea - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 5.14 "Scientists have explored a frightening possibility"
    start: 5.0, title: 'A Frightening Idea', trans: 'push', source: 'R. Hanson, 1996',
    draw(ctx, u, S) {
      const { W, v } = S, fr = S.at('frightening');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 440, 720, 640, { kind: 'pamphlet', masthead: 'An essay', date: 'ROBIN HANSON · 1996', headline: 'The Great Filter —\nAre We Almost\nPast It?', lines: ['Why does dead matter so', 'rarely become life that', 'spreads to the stars?', '(paraphrased)'], hiLine: 1, hiK: tween(u, fr, fr + 0.6), rot: -0.02, at: 0, enter: 'slap', headSize: 54, textSize: 26 });
      v.headline(ctx, 'a *frightening* idea', W / 2, 920, 68, { at: fr - 0.3 });
    },
  },
  { // 8.62 "called the Great Filter Theory."
    start: 8.55, title: 'Great Filter Theory', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, gr = S.at('Great');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 300); funnel(ctx, k, 0.8, S.t, 1); ctx.restore();
      v.headline(ctx, 'GREAT *FILTER*', W / 2, 800, 110, { at: gr - 0.2, font: v.FONT.block, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      v.headline(ctx, 'theory', W / 2, 920, 60, { at: gr + 0.6, font: v.FONT.hand, color: GOLD });
    },
  },
  { // 11.32 "It suggests that somewhere between the birth of life"
    start: 11.2, title: 'The Steps', trans: 'push', source: 'NASA Astrobiology',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('birth');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: tween(u, 0.1, 2.6, ease.linear), hi: u > bi ? 0 : -1 });
      v.headline(ctx, 'the birth of *life*', W / 2, 110, 66, { at: bi - 0.2 });
    },
  },
  { // 14.60 "and the rise of advanced civilizations,"
    start: 14.0, title: 'To the Stars', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ri = S.at('rise');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, hi: u > ri + 0.6 ? 4 : 3 });
      v.arrow(ctx, 90, 780, 820, 120, tween(u, ri - 0.2, ri + 1.0), RED, 10, -0.15);
      v.headline(ctx, 'advanced *civilizations*', W / 2, 110, 60, { at: ri });
    },
  },
  { // 17.20 "there may be an almost impossible barrier."
    start: 16.95, title: 'The Barrier', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ba = S.at('barrier');
      S.fx.shake(ctx, u, ba - 0.4, 10, 0.4);
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, wall: 3, wallK: tween(u, ba - 1.0, ba - 0.4) });
      k.stamp(ctx, 'BARRIER', W / 2, 160, 110, tween(u, ba - 0.1, ba + 0.2), -0.08, RED);
    },
  },
  { // 21.00 "Perhaps creating simple life is extremely rare."
    start: 20.85, title: 'Is It Life Itself?', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, si = S.at('simple'), ra = S.at('rare');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, wall: 0, wallK: tween(u, 0.1, 0.6), hi: 0 });
      v.cutout(ctx, 320, 420, { w: 320, h: 260, at: si - 0.3, enter: 'pop', border: 9, rot: 0.05 }, c => { c.fillStyle = '#2f6a8a'; c.fillRect(-160, -130, 320, 260); for (let i = 0; i < 9; i++) { const x = ((i * 89) % 260) - 130, y = ((i * 53) % 200) - 100; c.save(); c.translate(x + Math.sin(S.t * 2 + i) * 6, y); c.beginPath(); c.ellipse(0, 0, 22, 14, i, 0, TAU); c.fillStyle = 'rgba(160,220,140,0.85)'; c.fill(); c.strokeStyle = '#1d1a17'; c.lineWidth = 2; c.stroke(); k.circle(c, 4, 0, 5, '#3d8458', null); c.restore(); } });
      v.headline(ctx, 'simple life: *rare*?', W / 2, 140, 62, { at: ra - 0.6 });
    },
  },
  { // 24.86 "Perhaps intelligent beings struggle to survive"
    start: 24.75, title: 'Is It Us?', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('struggle');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, wall: 4, wallK: tween(u, 0.1, 0.6), hi: 3 });
      v.cutout(ctx, 260, 330, { w: 200, h: 420, ox: 100, oy: 400, at: 0.3, enter: 'pop', border: 8 }, c => k.figure(c, 0, 0, { ...ASTRONOMER, s: 1.15, armF: [-0.4, 1.6], look: 1, mood: 'sad' }));
      v.headline(ctx, '*struggle* to survive', 600, 130, 50, { at: st - 0.3 });
    },
  },
  { // 27.56 "their own technological progress."
    start: 27.4, title: 'Our Own Progress', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, te = S.at('technological');
      v.board(ctx, 'kraft');
      S.fx.rays(ctx, W / 2, 500, u, { color: 'rgba(215,52,42,0.3)', alpha: 0.35 });
      for (let i = 0; i < 3; i++) k.factory(ctx, 190 + i * 280, 760, 220, 240, S.t + i, true);
      ctx.fillStyle = `rgba(60,20,10,${0.35 * tween(u, te, te + 1.2)})`; ctx.fillRect(0, 0, W, 1060);
      v.headline(ctx, 'their own *progress*', W / 2, 950, 68, { at: te - 0.3, hi: '#f4a39b' });
    },
  },
  { // 30.38 "Or perhaps civilizations disappear"
    start: 30.3, title: 'Gone Quiet', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, di = S.at('disappear');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 470); planet(ctx, k, 230, '#3d6a5a', 'scales', false);
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 228, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(0,0,20,0.55)'; ctx.beginPath(); ctx.arc(110, 0, 250, 0, TAU); ctx.fill();
      for (let i = 0; i < 40; i++) { const gone = tween(u, di - 0.2 + i * 0.02, di + 0.1 + i * 0.02); const x = 40 + (i * 37) % 170, y = -170 + (i * 53) % 340; ctx.fillStyle = `rgba(255,220,120,${(1 - gone) * (0.6 + 0.4 * Math.sin(S.t * 6 + i))})`; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, TAU); ctx.fill(); }
      ctx.restore(); ctx.restore();
      v.headline(ctx, 'they *disappear*', W / 2, 930, 74, { at: di - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 32.62 "before they can explore the stars."
    start: 32.55, title: 'Before the Stars', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, st = S.at('stars');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, wall: 5, wallK: tween(u, 0.2, 0.7), hi: 4 });
      v.headline(ctx, 'never reach the *stars*', W / 2, 120, 58, { at: st - 0.6 });
    },
  },
  { // 36.24 "But here's the biggest mystery."
    start: 36.1, title: 'The Biggest Mystery', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, my = S.at('mystery');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, 30 + 4 * 148 + 71, 860 - 4 * 112 - 40, 260);
      stairs(ctx, S, { k: 1, us: 4 });
      v.headline(ctx, 'the biggest *mystery*', W / 2, 120, 64, { at: my - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      void k;
    },
  },
  { // 38.86 "Has humanity already passed this barrier?"
    start: 38.75, title: 'Behind Us?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, pa = S.at('passed');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, us: 4, wall: 1, wallK: tween(u, 0.1, 0.6) });
      v.headline(ctx, 'BEHIND US?', 330, 160, 70, { at: pa - 0.4, font: v.FONT.block, color: '#3d8458' });
    },
  },
  { // 42.46 "Or is the greatest challenge still waiting ahead?"
    start: 42.3, title: 'Ahead of Us?', trans: 'cut',
    draw(ctx, u, S) {
      const { W, v } = S, ah = S.at('ahead');
      v.board(ctx, 'grid');
      stairs(ctx, S, { k: 1, us: 4, wall: 5, wallK: tween(u, 0.2, 0.7) });
      v.headline(ctx, 'AHEAD?', 330, 160, 90, { at: ah - 1.2, font: v.FONT.block, color: RED });
    },
  },
  { // 46.30 "Nobody knows."
    start: 46.15, title: 'Nobody Knows', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, no = S.at('Nobody');
      v.board(ctx, 'cork');
      v.cutout(ctx, 260, 470, { w: 340, h: 420, at: 0, enter: 'slap', border: 9, rot: -0.05 }, c => { k.rect(c, -170, -210, 340, 420, '#f4eee0', k.P.ink, 3); c.font = '400 54px ArchivoBlack'; c.fillStyle = '#3d8458'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BEHIND', 0, -40); c.fillText('US?', 0, 30); });
      v.cutout(ctx, 680, 470, { w: 340, h: 420, at: 0.15, enter: 'slap', border: 9, rot: 0.05 }, c => { k.rect(c, -170, -210, 340, 420, '#f4eee0', k.P.ink, 3); c.font = '400 54px ArchivoBlack'; c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AHEAD', 0, -40); c.fillText('OF US?', 0, 30); });
      v.headline(ctx, 'nobody *knows*', W / 2, 900, 80, { at: no - 0.2 });
    },
  },
  { // 47.98 "The universe may be filled with possibilities,"
    start: 47.8, title: 'Possibilities', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, po = S.at('possibilities');
      v.board(ctx, 'space');
      deepField(ctx, S, 60, lerp(1.3, 0.85, ease.inOut(tween(u, 0, 3.1))));
      v.headline(ctx, 'filled with *possibilities*', W / 2, 500, 64, { at: po - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 51.02 "but the Great Filter asks one terrifying question."
    start: 50.95, title: 'One Question', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, te = S.at('terrifying');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 430, 380);
      ctx.save(); ctx.translate(W / 2, 360); funnel(ctx, k, 0.9, S.t, 1); ctx.restore();
      v.headline(ctx, 'one *terrifying* question', W / 2, 930, 62, { at: te - 0.4, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 55.34 "What if most civilizations never make it far enough"
    start: 55.2, title: 'Never Make It', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('never');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.2); galaxy(ctx, 420, S.t * 0.5, 1, 7); ctx.restore();
      for (let i = 0; i < 24; i++) { const a = i * 2.39996, d = 60 + Math.sqrt(i / 24) * 380, x = W / 2 + Math.cos(a) * d, y = 470 + Math.sin(a) * d * 0.62; const off = tween(u, ne - 0.3 + i * 0.06, ne + i * 0.06); k.circle(ctx, x, y, 9, off > 0.5 ? '#4a443d' : '#7fe0d0', '#fbf7ec', 2); if (off < 0.5) { ctx.beginPath(); ctx.arc(x, y, 16 + 6 * Math.sin(S.t * 6 + i), 0, TAU); ctx.strokeStyle = 'rgba(127,224,208,0.5)'; ctx.lineWidth = 2; ctx.stroke(); } }
      v.headline(ctx, 'never *make it*', W / 2, 950, 76, { at: ne - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 58.08 "far enough to be discovered?"
    start: 58.0, title: 'Never Found', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, di = S.at('discovered');
      v.board(ctx, 'space');
      starfield(ctx, S, 40);
      ctx.save(); ctx.translate(W / 2, 430); funnel(ctx, k, 0.95, S.t, 1, 0); ctx.restore();
      ctx.save(); ctx.translate(W / 2, 960); earth(ctx, k, 70); ctx.restore();
      v.label(ctx, 'US?', 760, 860, W / 2 + 50, 940, tween(u, di - 0.3, di + 0.1), { color: RED, mono: true, size: 30 });
      v.headline(ctx, 'to be *discovered*?', W / 2, 90, 62, { at: di - 0.6, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 62.06 "Every legend has a beginning."
    start: 61.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => { c.translate(0, -50); funnel(c, k, 0.32, S.t, 1); }, c => earth(c, k, 80), c => { c.fillStyle = '#0b1330'; c.fillRect(-100, -100, 200, 200); galaxy(c, 90, S.t, 1, 2); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'reverse', gain: 0.3 }, { t: 0.3, type: 'hit', gain: 0.45 }, { t: 0.9, type: 'marker', gain: 0.3 },
  { t: 2.5, type: 'static', gain: 0.25 }, { t: 3.7, type: 'chime', gain: 0.3 },
  { t: 5.05, type: 'slam', gain: 0.45 }, { t: 6.6, type: 'marker', gain: 0.45 },
  { t: 8.6, type: 'zoom', gain: 0.3 }, { t: 8.9, type: 'boom', gain: 0.45 },
  { t: 11.3, type: 'clack', gain: 0.3 }, { t: 11.7, type: 'clack', gain: 0.3, pitch: 1.1 }, { t: 12.1, type: 'clack', gain: 0.3, pitch: 1.2 }, { t: 12.5, type: 'clack', gain: 0.3, pitch: 1.3 }, { t: 12.9, type: 'clack', gain: 0.3, pitch: 1.4 }, { t: 13.3, type: 'clack', gain: 0.3, pitch: 1.5 },
  { t: 14.6, type: 'marker', gain: 0.4 }, { t: 15.8, type: 'ding', gain: 0.3 },
  { t: 17.0, type: 'riser', gain: 0.25 }, { t: 18.9, type: 'slam', gain: 0.6 }, { t: 19.35, type: 'stamp', gain: 0.55 },
  { t: 21.0, type: 'slam', gain: 0.45 }, { t: 21.5, type: 'bubble', gain: 0.3 }, { t: 23.0, type: 'marker', gain: 0.35 },
  { t: 24.9, type: 'slam', gain: 0.45 }, { t: 26.2, type: 'marker', gain: 0.35 },
  { t: 27.45, type: 'rumble', gain: 0.4 }, { t: 28.2, type: 'alarm', gain: 0.2 },
  { t: 30.35, type: 'swish', gain: 0.3 }, { t: 31.6, type: 'glitch', gain: 0.3 },
  { t: 32.75, type: 'slam', gain: 0.45 }, { t: 34.2, type: 'marker', gain: 0.35 },
  { t: 36.2, type: 'reverse', gain: 0.3 }, { t: 36.9, type: 'pin', gain: 0.4 },
  { t: 38.9, type: 'slam', gain: 0.4 }, { t: 40.0, type: 'pop', gain: 0.35 },
  { t: 42.5, type: 'slam', gain: 0.45 }, { t: 43.7, type: 'pop', gain: 0.35 },
  { t: 46.2, type: 'stamp', gain: 0.45 }, { t: 46.35, type: 'stamp', gain: 0.45, pitch: 1.1 },
  { t: 47.85, type: 'zoom', gain: 0.3 }, { t: 49.6, type: 'sparkle', gain: 0.3 },
  { t: 51.0, type: 'gong', gain: 0.35 }, { t: 53.0, type: 'marker', gain: 0.4 },
  { t: 55.25, type: 'swish', gain: 0.3 }, { t: 56.8, type: 'glitch', gain: 0.3 },
  { t: 58.05, type: 'riser', gain: 0.25 }, { t: 59.3, type: 'hit', gain: 0.45 },
  { t: 62.1, type: 'strum', gain: 0.45 }, { t: 63.0, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 78, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 5.0, mood: 'intro' }, { from: 5.0, to: 16.95, mood: 'tense' }, { from: 16.95, to: 36.1, mood: 'drive' },
    { from: 36.1, to: 47.8, mood: 'tense' }, { from: 47.8, to: 55.2, mood: 'groove' }, { from: 55.2, to: 61.9, mood: 'sad' },
    { from: 61.9, to: 66.6, mood: 'end' },
  ],
};
