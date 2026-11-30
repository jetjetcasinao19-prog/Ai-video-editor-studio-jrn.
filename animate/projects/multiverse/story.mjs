// "The Multiverse: Is Ours the Only Universe?" — OTTOMAN VOX: the idea that
// our universe may be one among many; universes with different physical
// conditions, different histories, different skies; theories that allow it;
// no confirmed evidence; one chapter in a bigger story.
// Ottoman-miniature cutouts on a Vox research board: universes as bubbles
// (and a sheet of bubble wrap — a nod to the channel's bubble-wrap short),
// a branching timeline, theory cards, an evidence file, a possibility meter,
// a library of books.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - The multiverse is a hypothesis: there is no confirmed observational evidence.
// - Ideas that allow multiple universes: the many-worlds interpretation of
//   quantum mechanics (Hugh Everett, 1957); eternal inflation, where
//   "bubble universes" keep forming (1980s, Linde, Vilenkin and others);
//   the string-theory "landscape" of possible vacua (2000s).
// - Other universes could have different physical constants/conditions.
// Sources: NASA; Britannica "Multiverse"; Everett (1957), Rev. Mod. Phys. 29, 454.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Multiverse: Is Ours the Only Universe?',
  slug: 'multiverse-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 58.8,
  voice: 'voice.mp3',
  seed: 500,
  captionChars: 18,
  hook: { text: 'Not the *ONLY* universe?', label: 'THE MULTIVERSE', until: 4.6, y: 0.86 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 56.45 },
  freezes: [{ t: 40.9, dur: 0.8, label: 'NOT CONFIRMED.', y: 0.24 }],
};

// ---------- the cast ----------
const ASTRONOMER = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'turban', hatColor: '#f7eed6', beard: 'long', beardColor: '#cfc6b4' };
const SULTAN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'crown', beard: 'long', beardColor: '#3a2a20', mustache: true };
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
// A brass astrolabe: rim with degree marks, a turning star map (rete), the
// sighting rule. Centre (0,0), radius r.
function astrolabe(c, k, r, t = 0) {
  const P = k.P;
  c.beginPath(); c.arc(0, -r - 22, 22, 0, TAU); k.stroke(c, P.goldDeep, 8);
  k.circle(c, 0, 0, r, P.gold, P.goldDeep, 4); k.circle(c, 0, 0, r * 0.86, '#d9b65a', P.goldDeep, 2);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 6 ? 0.05 : 0.1; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); c.lineTo(Math.cos(a) * r * (0.98 - l), Math.sin(a) * r * (0.98 - l)); k.stroke(c, P.goldDeep, i % 6 ? 1.5 : 3); }
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, r * 0.1 * i - r * 0.1, r * (0.35 + i * 0.07), 0, TAU); k.stroke(c, 'rgba(110,81,12,0.45)', 1.5); }
  c.save(); c.rotate(t * 0.3);
  c.beginPath(); c.arc(r * 0.12, 0, r * 0.52, 0, TAU); k.stroke(c, P.goldDeep, 6);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = r * (0.35 + (i % 3) * 0.12); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + 0.3) * d * 0.5, Math.sin(a + 0.3) * d * 0.5, Math.cos(a) * d, Math.sin(a) * d); k.stroke(c, P.goldDeep, 4); c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a + 0.12) * (d + 18), Math.sin(a + 0.12) * (d + 18)); k.stroke(c, P.verm, 4); }
  c.restore();
  c.save(); c.rotate(-0.5 + Math.sin(t * 0.7) * 0.2); k.rect(c, -r * 0.95, -8, r * 1.9, 16, '#b08a3a', P.goldDeep, 2); c.restore();
  k.circle(c, 0, 0, 12, P.goldLight, P.goldDeep, 2);
}

// ---------- props drawn for this story ----------
// One universe as a bubble: dark space inside, its own sky, a glassy rim.
// kind: 'ours' | 'heavy' (strong gravity: everything crushed together) |
// 'dark' (no stars formed) | 'strange' (other colours and shapes) | 'plain'
function universe(c, k, r, t = 0, kind = 'ours', seed = 1) {
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  const bg = { ours: '#0b1330', heavy: '#2a0d0d', dark: '#050608', strange: '#0d2a2a', plain: '#101830' }[kind] || '#0b1330';
  c.fillStyle = bg; c.fillRect(-r, -r, 2 * r, 2 * r);
  for (let i = 0; i < 26; i++) { const x = ((i * 97 + seed * 31) % 200 - 100) / 100 * r, y = ((i * 61 + seed * 17) % 200 - 100) / 100 * r; c.fillStyle = kind === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,240,200,0.7)'; c.fillRect(x, y, 2.5, 2.5); }
  if (kind === 'ours' || kind === 'plain') { c.save(); c.rotate(-0.3); galaxy(c, r * 0.75, t * 2, kind === 'ours' ? 1 : 0.6, seed); c.restore(); }
  if (kind === 'heavy') { point(c, 0, 0, r * 0.55, 1); c.save(); c.scale(0.35, 0.35); galaxy(c, r * 0.75, t * 5, 1, seed); c.restore(); }
  if (kind === 'strange') { c.save(); c.rotate(t * 0.4); for (let i = 0; i < 60; i++) { const a = i * 0.7, d = r * 0.1 + i * r * 0.012; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a); c.fillStyle = i % 3 ? '#7fe0d0' : '#ff7fb0'; c.fillRect(-5, -5, 10, 10); c.restore(); } c.restore(); }
  c.restore();
  const g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(160,200,230,0.35)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.lineWidth = Math.max(2, r * 0.04); c.strokeStyle = 'rgba(190,220,240,0.9)'; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.8, Math.PI * 1.1, Math.PI * 1.42); c.lineWidth = Math.max(2, r * 0.07); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.stroke();
}
// A row of books on a shelf (an Ottoman library). Shelf top-left (0,0), w wide.
function shelf(c, k, w, t = 0, hi = -1) {
  const P = k.P, cols = [P.verm, P.lapis, '#3d8458', P.ochre, '#6b2a5e', P.goldDark, '#2a9c93'];
  let x = 0, i = 0;
  while (x < w - 30) { const bw = 34 + ((i * 37) % 22), bh = 150 + ((i * 53) % 60); const col = cols[i % cols.length];
    k.rect(c, x, 200 - bh, bw, bh, col, P.ink, 2); k.rect(c, x + 4, 200 - bh + 16, bw - 8, 6, P.goldLight, null); k.rect(c, x + 4, 200 - 30, bw - 8, 6, P.goldLight, null);
    if (i === hi) { c.save(); c.translate(x + bw / 2, 200 - bh / 2); universe(c, k, bw * 0.38, t, 'ours', 3); c.restore(); }
    x += bw + 3; i++; }
  k.rect(c, -10, 200, w + 20, 22, '#6a4a2a', P.ink, 2.5);
}
// A meter from PROVEN to IMPOSSIBLE. Pivot (0,0), radius r. v: 0 (proven) … 1 (impossible).
function meter(c, k, r, val) {
  const P = k.P;
  c.beginPath(); c.arc(0, 0, r, Math.PI, TAU); c.closePath(); k.fillStroke(c, '#f8f4ea', P.ink, 4);
  const seg = [['#3d8458', 'PROVEN'], [GOLD_D, 'POSSIBLE'], [RED, 'IMPOSSIBLE']];
  seg.forEach(([col, lab], i) => { c.beginPath(); c.arc(0, 0, r * 0.88, Math.PI + i * Math.PI / 3, Math.PI + (i + 1) * Math.PI / 3); c.lineWidth = r * 0.14; c.strokeStyle = col; c.stroke();
    const a = Math.PI + (i + 0.5) * Math.PI / 3; c.save(); c.translate(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); c.rotate(a + Math.PI / 2); c.font = '700 26px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, 0, 0); c.restore(); });
  const a = Math.PI + val * Math.PI; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); k.stroke(c, P.ink, 10);
  k.circle(c, 0, 0, 22, P.gold, P.goldDeep, 3);
}

export const scenes = [
  { // 0.02 "What if our universe isn't the only universe"
    start: 0, title: 'The Multiverse',
    draw(ctx, u, S) {
      const { k, W, v } = S, ou = S.at('our');
      v.board(ctx, 'space');
      const p = ease.outBack(tween(u, -0.1, 0.35));
      ctx.save(); ctx.translate(W / 2, 400); ctx.scale(p, p); universe(ctx, k, 270, S.t, 'ours', 1); ctx.restore();
      v.label(ctx, 'OUR UNIVERSE', 760, 90, 620, 220, tween(u, ou, ou + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.12 "only universe that exists?"
    start: 2.45, title: 'The Only One?', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S;
      v.board(ctx, 'space');
      const z = lerp(1, 0.55, ease.inOut(tween(u, 0, 2.2)));
      ctx.save(); ctx.translate(W / 2, 430); ctx.scale(z, z);
      universe(ctx, k, 270, S.t, 'ours', 1);
      const others = [[-520, -300, 150, 'plain'], [540, -240, 180, 'strange'], [-560, 330, 170, 'heavy'], [520, 360, 140, 'dark'], [0, -620, 160, 'plain'], [-60, 640, 150, 'strange'], [-860, 30, 130, 'plain'], [860, 60, 150, 'heavy']];
      others.forEach(([x, y, r, kind], i) => { const p = ease.outBack(tween(u, 0.2 + i * 0.15, 0.55 + i * 0.15)); if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); universe(ctx, k, r, S.t + i, kind, i + 2); ctx.restore(); });
      ctx.restore();
      void v;
    },
  },
  { // 4.96 "Scientists have explored an extraordinary idea"
    start: 4.85, title: 'An Idea', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ex = S.at('extraordinary');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 620, 470, { w: 560, h: 460, at: 0.05, enter: 'drop', border: 10, rot: 0.03 }, c => {
        k.openBook(c, 0, 0, 520, 380, { cover: LAPIS });
        for (const [x, y, r, kind] of [[-130, -40, 70, 'ours'], [-170, 90, 40, 'plain'], [130, -60, 55, 'strange'], [150, 80, 50, 'heavy'], [-60, 120, 30, 'dark']]) { c.save(); c.translate(x, y); universe(c, k, r, S.t, kind, 4); c.restore(); }
      });
      v.cutout(ctx, 200, 1010, { w: 300, h: 700, ox: 150, oy: 680, at: 0.1, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...ASTRONOMER, s: 2.0, armF: [-1.0, 0.4], look: 1 }));
      v.headline(ctx, 'an *extraordinary* idea', 600, 860, 56, { at: ex - 0.3 });
    },
  },
  { // 7.72 "known as the multiverse theory."
    start: 7.6, title: 'Multiverse Theory', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, mu = S.at('multiverse');
      v.board(ctx, 'space');
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(120 + (i * 151) % 760, 180 + (i % 2) * 640 + (i * 37) % 80); universe(ctx, k, 60 + (i % 3) * 20, S.t + i, ['plain', 'strange', 'heavy', 'dark', 'ours', 'plain'][i], i); ctx.restore(); }
      v.headline(ctx, '*MULTIVERSE*', W / 2, 470, 118, { at: mu - 0.2, font: v.FONT.block, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      v.headline(ctx, 'multi = many', W / 2, 600, 50, { at: mu + 0.5, font: v.FONT.hand, color: GOLD });
    },
  },
  { // 10.66 "It suggests that our universe could be"
    start: 10.5, title: 'One Among Many', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ou = S.at('our'), on = S.at('one');
      v.board(ctx, 'grid');
      const z = lerp(2.4, 1, ease.inOut(tween(u, 0.1, 2.0)));
      ctx.save(); ctx.translate(W / 2, 520); ctx.scale(z, z); ctx.translate(-W / 2, -520);
      k.bubbleSheet(ctx, 80, 180, 780, 700, 38, { tint: 'rgba(215,235,245,0.5)' });
      ctx.save(); ctx.translate(W / 2 - 4, 520); universe(ctx, k, 40, S.t, 'ours', 1); ctx.restore();
      ctx.restore();
      v.circle(ctx, W / 2, 520, 70, 70, tween(u, on - 0.3, on + 0.3), RED, 8);
      v.label(ctx, 'OURS', 760, 140, W / 2 + 40, 480, tween(u, ou - 0.1, ou + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 13.26 "just one among many."
    start: 12.85, title: 'One Among Many', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ma = S.at('many');
      v.board(ctx, 'space');
      const n = Math.round(lerp(1, 80, ease.inCubic(tween(u, 0.1, ma + 0.4))));
      for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt(i) * 56; ctx.save(); ctx.translate(W / 2 + Math.cos(a) * d, 500 + Math.sin(a) * d * 1.1); universe(ctx, k, i ? 26 + (i % 4) * 4 : 50, S.t + i, i ? ['plain', 'strange', 'heavy', 'dark'][i % 4] : 'ours', i); ctx.restore(); }
      v.headline(ctx, 'one among *many*', W / 2, 990, 66, { at: ma - 0.6, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 15.58 "Imagine countless universes,"
    start: 15.45, title: 'Countless', trans: 'marble',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('countless');
      v.board(ctx, 'lapis');
      for (let i = 0; i < 40; i++) { const a = tween(u, 0.05 + i * 0.03, 0.35 + i * 0.03); if (a <= 0) continue; const x = (i * 211) % 900 + 20, y = (i * 137) % 1000 + 30, r = 30 + (i * 13) % 60; ctx.save(); ctx.translate(x, y); ctx.scale(ease.outBack(a), ease.outBack(a)); universe(ctx, k, r, S.t + i, ['plain', 'strange', 'heavy', 'dark', 'ours'][i % 5], i); ctx.restore(); }
      v.headline(ctx, '*COUNTLESS*', W / 2, 520, 110, { at: co - 0.2, font: v.FONT.block, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 17.70 "each potentially following different physical conditions."
    start: 17.6, title: 'Different Physics', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ph = S.at('physical');
      v.board(ctx, 'cork');
      [['heavy', 'STRONGER GRAVITY', -0.05], ['dark', 'NO STARS', 0.03], ['strange', 'OTHER LAWS?', -0.02]].forEach(([kind, lab, r], i) => {
        const x = 170 + i * 300, at = 0.1 + i * 0.35;
        v.cutout(ctx, x, 440, { w: 270, h: 340, at, enter: 'slap', border: 9, rot: r }, c => { c.fillStyle = '#f8f4ea'; c.fillRect(-135, -170, 270, 340); c.save(); c.translate(0, -30); universe(c, k, 105, S.t + i, kind, i + 5); c.restore(); c.font = '700 20px PlexMono'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.fillText(lab, 0, 135); });
        v.pin(ctx, x, 290, RED, 12);
      });
      v.headline(ctx, 'different *physical* conditions', W / 2, 860, 54, { at: ph - 0.4 });
    },
  },
  { // 21.50 "In one universe, history might have unfolded differently."
    start: 21.4, title: 'Another History', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, hi = S.at('history'), di = S.at('differently');
      v.board(ctx, 'cream');
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 12;
      const p1 = tween(u, 0.1, 0.8), p2 = tween(u, hi, di + 0.4);
      ctx.strokeStyle = '#1d1a17'; ctx.beginPath(); ctx.moveTo(80, 560); ctx.lineTo(lerp(80, 400, p1), 560); ctx.stroke();
      if (p1 >= 1) { ctx.beginPath(); ctx.moveTo(400, 560); ctx.quadraticCurveTo(520, 560, lerp(400, 700, p2), lerp(560, 400, p2)); ctx.stroke(); ctx.strokeStyle = RED; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(400, 560); ctx.quadraticCurveTo(520, 560, lerp(400, 700, p2), lerp(560, 760, p2)); ctx.stroke(); }
      ctx.restore();
      k.circle(ctx, 400, 560, 18, GOLD_D, '#1d1a17', 3);
      v.cutout(ctx, 810, 470, { w: 200, h: 330, ox: 100, oy: 310, at: hi + 0.3, enter: 'pop', border: 8 }, c => k.figure(c, 0, 0, { ...SULTAN, s: 0.95, face: -1 }));
      v.cutout(ctx, 810, 850, { w: 200, h: 330, ox: 100, oy: 310, at: di, enter: 'pop', border: 8, rot: 0.05 }, c => k.figure(c, 0, 0, { ...SULTAN, robe: '#20408f', sash: '#c4371f', s: 0.95, face: -1, mood: 'happy' }));
      v.headline(ctx, 'OUR HISTORY', 560, 360, 28, { at: hi + 0.4, font: v.FONT.mono, color: '#1d1a17' });
      v.headline(ctx, 'ANOTHER?', 560, 820, 28, { at: di + 0.2, font: v.FONT.mono, color: RED });
      v.headline(ctx, 'history *unfolded differently*', W / 2, 140, 54, { at: hi - 0.3 });
    },
  },
  { // 25.10 "In another, the stars and galaxies might look completely different."
    start: 25.0, title: 'Another Sky', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, an = S.at('another'), co = S.at('completely');
      v.board(ctx, 'slate');
      v.cutout(ctx, 250, 470, { w: 380, h: 460, at: 0.05, enter: 'left', border: 10, rot: -0.04 }, c => { c.translate(0, -20); universe(c, k, 170, S.t, 'ours', 2); c.font = '700 24px PlexMono'; c.fillStyle = '#fbf7ec'; c.textAlign = 'center'; c.fillText('OUR SKY', 0, 215); });
      v.cutout(ctx, 690, 470, { w: 380, h: 460, at: an + 0.2, enter: 'right', border: 10, rot: 0.04 }, c => { c.translate(0, -20); universe(c, k, 170, S.t, 'strange', 7); c.font = '700 24px PlexMono'; c.fillStyle = '#fbf7ec'; c.textAlign = 'center'; c.fillText('ANOTHER SKY?', 0, 215); });
      v.headline(ctx, 'the *stars* and galaxies', W / 2, 900, 60, { at: an + 0.6, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      void co;
    },
  },
  { // 27.82 "completely different."
    start: 27.5, title: 'Completely Different', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('completely');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(u * 0.1); universe(ctx, k, 330, S.t, 'strange', 7); ctx.restore();
      v.headline(ctx, '*completely* different', W / 2, 960, 64, { at: co - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 29.86 "Some scientific theories even allow"
    start: 29.75, title: 'The Theories', trans: 'whip', source: 'Everett 1957; Linde, Vilenkin 1980s',
    draw(ctx, u, S) {
      const { k, W, v } = S, th = S.at('theories');
      v.board(ctx, 'cork');
      [['MANY WORLDS', 'Everett, 1957', LAPIS], ['ETERNAL INFLATION', '1980s', RED], ['STRING LANDSCAPE', '2000s', TEAL]].forEach(([t1, t2, col], i) => {
        const y = 230 + i * 260, at = th - 0.5 + i * 0.25;
        v.cutout(ctx, W / 2 + (i % 2 ? 40 : -40), y, { w: 700, h: 200, at, enter: 'slap', border: 9, rot: (i - 1) * 0.03 }, c => { k.rect(c, -350, -100, 700, 200, '#f8f4ea', k.P.ink, 3); k.rect(c, -350, -100, 30, 200, col, k.P.ink, 3); c.font = '400 52px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t1, -300, -20); c.font = '700 28px PlexMono'; c.fillStyle = '#4a443d'; c.fillText(t2, -300, 50); });
      });
      v.headline(ctx, 'scientific *theories*', W / 2, 990, 60, { at: th - 0.2 });
    },
  },
  { // 31.74 "possibilities involving multiple universes."
    start: 32.2, title: 'Bubble Universes', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, mu = S.at('multiple');
      v.board(ctx, 'space');
      ctx.save(); ctx.translate(W / 2, 520); universe(ctx, k, 180, S.t, 'plain', 9);
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, g = ease.outBack(tween(u, 0.2 + i * 0.2, 0.7 + i * 0.2)); if (g <= 0) continue; const d = 180 + 90 * g; ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.scale(g, g); universe(ctx, k, 70, S.t + i, ['ours', 'strange', 'heavy', 'dark'][i % 4], i + 11); ctx.restore(); }
      ctx.restore();
      v.label(ctx, 'NEW UNIVERSES BUDDING OFF', 470, 110, 560, 330, tween(u, 0.6, 1.0), { color: RED, mono: true, size: 22 });
      v.headline(ctx, '*multiple* universes', W / 2, 960, 66, { at: mu - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 35.36 "But here's the mystery."
    start: 35.25, title: 'The Mystery', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, my = S.at('mystery');
      v.board(ctx, 'slate');
      S.fx.spotlight(ctx, u, 0, W / 2, 470, 360);
      v.cutout(ctx, W / 2, 470, { w: 520, h: 560, at: 0, enter: 'drop', border: 12 }, c => astrolabe(c, k, 220, S.t * 2));
      v.headline(ctx, 'the *mystery*', W / 2, 960, 84, { at: my - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
    },
  },
  { // 36.98 "We have no confirmed evidence"
    start: 36.9, title: 'The Evidence', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ev = S.at('evidence');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 700, h: 720, at: 0.05, enter: 'drop', border: 10, rot: -0.02 }, c => {
        k.rect(c, -330, -300, 660, 640, '#e6c98f', k.P.ink, 3); k.rect(c, -330, -340, 240, 50, '#e6c98f', k.P.ink, 3);
        c.font = '400 44px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.fillText('OTHER UNIVERSES', 0, -220);
        c.font = '700 26px PlexMono'; c.fillText('FILE: EVIDENCE', 0, -170);
        c.setLineDash([12, 10]); k.rect(c, -220, -110, 440, 340, null, 'rgba(60,40,20,0.6)', 4); c.setLineDash([]);
        c.font = '700 30px PlexMono'; c.fillStyle = 'rgba(60,40,20,0.6)'; c.fillText('(empty)', 0, 70);
      });
      v.headline(ctx, 'no confirmed *evidence*', W / 2, 960, 62, { at: ev - 0.4 });
    },
  },
  { // 38.62 "that other universes actually exist."
    start: 38.95, title: 'Not Confirmed', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ac = S.at('actually'), ex = S.at('exist');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 700, h: 720, at: 0, enter: 'none', border: 10, rot: -0.02 }, c => {
        k.rect(c, -330, -300, 660, 640, '#e6c98f', k.P.ink, 3); k.rect(c, -330, -340, 240, 50, '#e6c98f', k.P.ink, 3);
        c.font = '400 44px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.fillText('OTHER UNIVERSES', 0, -220);
        c.font = '700 26px PlexMono'; c.fillText('FILE: EVIDENCE', 0, -170);
        c.setLineDash([12, 10]); k.rect(c, -220, -110, 440, 340, null, 'rgba(60,40,20,0.6)', 4); c.setLineDash([]);
      });
      k.stamp(ctx, 'NOT CONFIRMED', W / 2, 560, 82, tween(u, ex - 0.1, ex + 0.2), -0.12, RED);
      v.headline(ctx, 'do they *exist*?', W / 2, 960, 64, { at: ac - 0.2 });
    },
  },
  { // 42.34 "The multiverse remains one of the most fascinating possibilities"
    start: 42.25, title: 'A Possibility', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, po = S.at('possibilities');
      v.board(ctx, 'grid');
      const val = lerp(0.05, 0.5, ease.outElastic(tween(u, po - 0.8, po + 0.4)));
      v.cutout(ctx, W / 2, 560, { w: 760, h: 440, ox: 380, oy: 360, at: 0.05, enter: 'drop', border: 10 }, c => meter(c, k, 330, val));
      v.headline(ctx, 'fascinating *possibility*', W / 2, 150, 62, { at: po - 0.6 });
    },
  },
  { // 46.00 "in modern cosmology."
    start: 45.95, title: 'Modern Cosmology', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, co = S.at('cosmology');
      v.board(ctx, 'lapis');
      ctx.save(); ctx.translate(W / 2, 480); universe(ctx, k, 300, S.t, 'ours', 6); ctx.restore();
      v.headline(ctx, 'modern *cosmology*', W / 2, 920, 70, { at: co - 0.3, color: '#fbf7ec', accentColor: '#1d1a17', hiBlend: 'source-over' });
      v.headline(ctx, 'the study of the whole universe', W / 2, 1010, 34, { at: co + 0.3, font: v.FONT.hand, color: GOLD });
    },
  },
  { // 47.92 "And perhaps our universe is only one chapter"
    start: 47.65, title: 'One Chapter', trans: 'page',
    draw(ctx, u, S) {
      const { k, W, v } = S, ch = S.at('chapter');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 470, { w: 820, h: 560, at: 0.05, enter: 'drop', border: 11, rot: -0.02 }, c => {
        k.openBook(c, 0, 0, 760, 500, { cover: '#6b2a5e' });
        c.font = '700 26px PlexMono'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.fillText('CHAPTER ONE', -190, -170);
        c.save(); c.translate(-190, 20); universe(c, k, 130, S.t, 'ours', 2); c.restore();
        c.fillText('CHAPTER TWO?', 190, -170); c.save(); c.translate(190, 20); c.globalAlpha = 0.5 * tween(u, ch, ch + 0.6); universe(c, k, 130, S.t, 'strange', 8); c.restore();
      });
      v.headline(ctx, 'one *chapter*', W / 2, 960, 76, { at: ch - 0.3 });
    },
  },
  { // 51.48 "in a much bigger story."
    start: 50.75, title: 'A Bigger Story', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, bi = S.at('bigger');
      v.board(ctx, 'kraft');
      const z = lerp(2.6, 1, ease.inOut(tween(u, 0.1, 2.4)));
      ctx.save(); ctx.translate(W / 2, 520); ctx.scale(z, z); ctx.translate(-W / 2, -520);
      for (let r = 0; r < 4; r++) { ctx.save(); ctx.translate(60, 120 + r * 240); shelf(ctx, k, 820, S.t, r === 1 ? 11 : -1); ctx.restore(); }
      ctx.restore();
      v.headline(ctx, 'a much *bigger* story', W / 2, 990, 64, { at: bi - 0.4 });
    },
  },
  { // 54.28 "Every legend has a beginning."
    start: 54.1, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => universe(c, k, 85, S.t, 'ours', 1), c => universe(c, k, 85, S.t, 'strange', 2), c => universe(c, k, 85, S.t, 'heavy', 3)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.05, type: 'bubble', gain: 0.4 }, { t: 0.15, type: 'sparkle', gain: 0.3 }, { t: 1.0, type: 'marker', gain: 0.3 },
  { t: 2.65, type: 'pop', gain: 0.3 }, { t: 2.8, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 2.95, type: 'pop', gain: 0.3, pitch: 1.4 }, { t: 3.1, type: 'pop', gain: 0.3, pitch: 0.9 }, { t: 3.25, type: 'pop', gain: 0.3, pitch: 1.1 }, { t: 3.6, type: 'riser', gain: 0.25 },
  { t: 4.9, type: 'page', gain: 0.4 }, { t: 6.5, type: 'marker', gain: 0.35 },
  { t: 7.65, type: 'zoom', gain: 0.3 }, { t: 8.6, type: 'hit', gain: 0.45 }, { t: 9.3, type: 'pen', gain: 0.3 },
  { t: 10.55, type: 'bubble', gain: 0.35 }, { t: 11.8, type: 'pin', gain: 0.3 }, { t: 12.9, type: 'marker', gain: 0.4 },
  { t: 13.0, type: 'riser', gain: 0.25 }, { t: 14.3, type: 'chime', gain: 0.35 },
  { t: 15.5, type: 'bubble', gain: 0.4 }, { t: 15.95, type: 'sparkle', gain: 0.35 },
  { t: 17.7, type: 'slam', gain: 0.4 }, { t: 18.05, type: 'slam', gain: 0.4, pitch: 1.1 }, { t: 18.4, type: 'slam', gain: 0.4, pitch: 1.2 }, { t: 19.6, type: 'marker', gain: 0.35 },
  { t: 21.5, type: 'marker', gain: 0.4 }, { t: 22.95, type: 'pop', gain: 0.35 }, { t: 23.9, type: 'scratch', gain: 0.3 }, { t: 24.0, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 25.1, type: 'swish', gain: 0.3 }, { t: 25.5, type: 'swish', gain: 0.3, pitch: 1.2 }, { t: 27.8, type: 'glitch', gain: 0.3 },
  { t: 29.8, type: 'stamp', gain: 0.4 }, { t: 30.1, type: 'stamp', gain: 0.4, pitch: 1.1 }, { t: 30.35, type: 'stamp', gain: 0.4, pitch: 1.2 },
  { t: 32.25, type: 'zoom', gain: 0.3 }, { t: 32.5, type: 'bubble', gain: 0.35 }, { t: 33.1, type: 'bubble', gain: 0.35, pitch: 1.2 },
  { t: 35.3, type: 'reverse', gain: 0.3 }, { t: 35.9, type: 'gong', gain: 0.35 },
  { t: 37.0, type: 'paper', gain: 0.45 }, { t: 38.3, type: 'marker', gain: 0.4 },
  { t: 40.65, type: 'stamp', gain: 0.55 }, { t: 40.7, type: 'buzzer', gain: 0.25 },
  { t: 42.3, type: 'clank', gain: 0.3 }, { t: 44.4, type: 'tick', gain: 0.35 }, { t: 45.0, type: 'ding', gain: 0.35 },
  { t: 46.0, type: 'zoom', gain: 0.3 }, { t: 46.4, type: 'sparkle', gain: 0.3 },
  { t: 47.7, type: 'page', gain: 0.45 }, { t: 50.5, type: 'marker', gain: 0.4 },
  { t: 50.8, type: 'whoosh', gain: 0.3 }, { t: 52.0, type: 'chime', gain: 0.35 },
  { t: 54.3, type: 'strum', gain: 0.45 }, { t: 55.2, type: 'sparkle', gain: 0.3 },
];

export const music = {
  kit: 'vox', bpm: 78, root: 'D', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 4.85, mood: 'intro' }, { from: 4.85, to: 15.45, mood: 'groove' }, { from: 15.45, to: 29.75, mood: 'drive' },
    { from: 29.75, to: 35.25, mood: 'groove' }, { from: 35.25, to: 42.25, mood: 'tense' }, { from: 42.25, to: 47.65, mood: 'drive' },
    { from: 47.65, to: 54.1, mood: 'sad' }, { from: 54.1, to: 58.8, mood: 'end' },
  ],
};
