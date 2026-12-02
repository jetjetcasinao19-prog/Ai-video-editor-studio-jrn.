// OTTOMAN VOX — B-roll devices for the hook (and any quick insert).
//
// Why: YouTube Studio (Dec 2026) showed 84.2% of the channel's viewers (then How it Started)
// swiping away. The opening was one held picture for 2.5 s. Vox-style
// explainers open on a burst of B-roll: archive film, a magnifying glass on a
// detail, split panels, a scanner passing over a document, film strips, light
// leaks between cuts. These devices draw exactly that — on the same research
// desk, with the same Ottoman figures — so the hook moves every 0.5–0.8 s
// without leaving the style.
//
// Stories get them on S.v (bound to the scene: W, H, u and t are filled in):
//   S.v.film(ctx, draw, o)              archive film footage: gate weave, sprockets, scratches, sepia
//   S.v.lens(ctx, x, y, r, zoom, draw, o)  brass magnifying glass enlarging a detail
//   S.v.split(ctx, panels, o)           2–3 stacked panels slapping in one after another
//   S.v.scan(ctx, k, draw, o)           a scanner bar sweeps down and leaves the picture behind
//   S.v.leak(ctx, at, o)                a warm film light-leak washes over the plate
//   S.v.focus(ctx, k, draw)             focus pull: blurred → sharp
//   S.v.filmstrip(ctx, frames, o)       a strip of film frames scrolling across the plate
// `draw` is always (c, w, h) => paint the B-roll picture into a w×h area.
import { createCanvas } from '@napi-rs/canvas';
import { TAU, clamp, lerp, ease, rng } from '../../lib/core.mjs';
import * as kit from '../ottoman/kit.mjs';
import { VP, FONT } from './vox.mjs';

const OP = kit.P;
const pool = new Map();
function buf(key, w, h) {
  w = Math.max(2, Math.ceil(w)); h = Math.max(2, Math.ceil(h));
  let c = pool.get(key);
  if (!c || c.width !== w || c.height !== h) { c = createCanvas(w, h); pool.set(key, c); }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h);
  return c;
}
const TONE = {
  sepia: b => `sepia(0.85) contrast(1.18) brightness(${b.toFixed(3)}) saturate(0.9)`,
  bw: b => `grayscale(1) contrast(1.3) brightness(${b.toFixed(3)})`,
  color: b => `sepia(0.28) saturate(0.82) contrast(1.08) brightness(${b.toFixed(3)})`,
};
function sprockets(ctx, x, y, w, h, off, vertical, hole = '#efe4ca') {
  ctx.fillStyle = '#16120e'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = hole;
  const step = vertical ? 92 : 86, hw = vertical ? w * 0.46 : 34, hh = vertical ? 34 : h * 0.46;
  const n0 = Math.floor(-off / step) - 1, len = vertical ? h : w;
  for (let i = n0; i * step + off < len + step; i++) {
    const p = i * step + off;
    ctx.beginPath();
    if (vertical) ctx.roundRect(x + (w - hw) / 2, y + p, hw, hh, 6);
    else ctx.roundRect(x + p, y + (h - hh) / 2, hw, hh, 6);
    ctx.fill();
  }
}

// ---------- archive film ----------
// The picture as old newsreel footage: it weaves in the gate (12 jolts a
// second), flickers, gets scratches, hairs and dust, and is framed by black
// sprocket strips with an edge code. o: { tone: 'sepia'|'bw'|'color', gate=true,
// weave=1, scratches=1, label: 'ISTANBUL · 1554', key }
export function film(ctx, W, H, t, draw, o = {}) {
  const R = rng(Math.floor(t * 12 + 1e-6) * 7907 + (o.seed || 3));
  const gate = o.gate !== false, side = gate ? 70 : 0, iw = W - side * 2;
  const art = buf('film' + (o.key || ''), iw, H), ax = art.getContext('2d');
  draw(ax, iw, H);
  const wv = o.weave ?? 1, jx = (R() - 0.5) * 6 * wv, jy = (R() - 0.5) * 9 * wv;
  ctx.save();
  ctx.fillStyle = '#16120e'; ctx.fillRect(0, 0, W, H);
  ctx.filter = (TONE[o.tone || 'sepia'] || TONE.sepia)(0.9 + R() * 0.12);
  ctx.drawImage(art, side + jx, jy, iw, H);
  ctx.filter = 'none';
  // gate vignette: burnt corners of the projector gate
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(iw, H) * 0.42, W / 2, H / 2, Math.hypot(iw, H) * 0.56);
  g.addColorStop(0, 'rgba(20,14,8,0)'); g.addColorStop(1, 'rgba(20,14,8,0.72)');
  ctx.fillStyle = g; ctx.fillRect(side, 0, iw, H);
  // scratches (long, light), hairs and dust (dark)
  const sc = o.scratches ?? 1;
  ctx.lineCap = 'round';
  for (let i = 0; i < Math.round(3 * sc); i++) {
    if (R() < 0.35) continue;
    const x = side + R() * iw; ctx.strokeStyle = `rgba(250,240,215,${0.18 + R() * 0.3})`; ctx.lineWidth = 1 + R() * 1.6;
    ctx.beginPath(); ctx.moveTo(x, R() * H * 0.3); ctx.lineTo(x + (R() - 0.5) * 8, H * (0.6 + R() * 0.4)); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(25,18,10,0.7)'; ctx.strokeStyle = 'rgba(25,18,10,0.6)';
  for (let i = 0; i < Math.round(14 * sc); i++) { ctx.beginPath(); ctx.arc(side + R() * iw, R() * H, 0.8 + R() * 2.6, 0, TAU); ctx.fill(); }
  if (R() < 0.5 * sc) { const x = side + R() * iw, y = R() * H; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 20, y + 30, x - 15, y + 50, x + 10, y + 80); ctx.stroke(); }
  if (gate) {
    const off = jy - 30;
    sprockets(ctx, 0, 0, side, H, off, true); sprockets(ctx, W - side, 0, side, H, off, true);
    if (o.label) {
      ctx.save(); ctx.translate(W - side / 2 + 2, H * 0.72); ctx.rotate(-Math.PI / 2);
      ctx.font = FONT.mono(20); ctx.fillStyle = 'rgba(255,190,90,0.85)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.label + '  ▸  ' + String(Math.floor(t * 24) % 100).padStart(2, '0'), 0, 0); ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- magnifying glass ----------
// draw(c, W, H) paints the same picture you drew under the glass; inside the
// glass it is enlarged `zoom`× around (x, y). o: { k: grow-in 0→1, angle: the
// handle's direction (radians), sx, sy: the point the glass looks at (default x, y) }
export function lens(ctx, x, y, r, zoom, draw, o = {}, W = 940, H = 1060) {
  const k = o.k ?? 1; if (k <= 0) return;
  const rr = r * ease.outBack(clamp(k)), sx = o.sx ?? x, sy = o.sy ?? y, ang = o.angle ?? 0.85;
  ctx.save();
  // drop shadow of glass + handle on the desk
  ctx.save(); ctx.translate(14, 22); ctx.globalAlpha = 0.28; ctx.fillStyle = '#26180a';
  ctx.beginPath(); ctx.arc(x, y, rr + 14, 0, TAU); ctx.fill();
  ctx.translate(x, y); ctx.rotate(ang); ctx.fillRect(rr, -18, rr * 1.15, 36); ctx.restore();
  // handle: turned wood with a gold ferrule
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.roundRect(rr + 30, -19, rr * 1.1, 38, 18); kit.fillStroke(ctx, OP.brown || '#6b4226', OP.ink, 3);
  ctx.beginPath(); ctx.rect(rr + 4, -14, 34, 28); kit.fillStroke(ctx, OP.gold, OP.ink, 3);
  ctx.restore();
  // the enlarged picture
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.clip();
  ctx.fillStyle = VP.cream; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-sx, -sy);
  draw(ctx, W, H);
  ctx.restore();
  // glass: a soft inner shade and a glint
  const g = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.35, rr * 0.1, x, y, rr);
  g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,60,80,0.22)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, rr * 0.8, Math.PI * 1.12, Math.PI * 1.38); ctx.stroke();
  // brass rim
  ctx.beginPath(); ctx.arc(x, y, rr + 7, 0, TAU); kit.stroke(ctx, OP.goldDark, 18);
  ctx.beginPath(); ctx.arc(x, y, rr + 7, 0, TAU); kit.stroke(ctx, OP.goldLight, 5);
  ctx.beginPath(); ctx.arc(x, y, rr + 17, 0, TAU); kit.stroke(ctx, OP.ink, 2.5);
  ctx.restore();
}

// ---------- split panels ----------
// 2–3 stacked panels slap in one after another from alternating sides — a
// quick compare or three B-roll pictures on one plate.
// panels: [{ at, draw(c, w, h), label, from: 'left'|'right'|'up'|'down' }]
// o: { gap=18, rot=0.012, cols: false (side by side instead of stacked),
//      area: [x, y, w, h] (default the whole plate — keep it below the hook card) }
export function split(ctx, W, H, u, panels, o = {}) {
  const [ax0, ay0, aw, ah] = o.area || [0, 0, W, H], n = panels.length, g = o.gap ?? 18, cols = !!o.cols;
  const pw = cols ? (aw - g * (n + 1)) / n : aw - g * 2, ph = cols ? ah - g * 2 : (ah - g * (n + 1)) / n;
  panels.forEach((p, i) => {
    const at = p.at ?? i * 0.18; if (u < at) return;
    const q = clamp((u - at) / 0.32), e = ease.outBack(q), c = ease.outCubic(q);
    const from = p.from || (cols ? (i % 2 ? 'down' : 'up') : (i % 2 ? 'right' : 'left')), far = (1 - e) * (from === 'left' || from === 'right' ? W * 0.9 : H);
    const dx = from === 'left' ? -far : from === 'right' ? far : 0, dy = from === 'up' ? -far : from === 'down' ? far : 0;
    const px = cols ? ax0 + g + pw / 2 + i * (pw + g) : ax0 + aw / 2, py = cols ? ay0 + ah / 2 : ay0 + g + ph / 2 + i * (ph + g);
    const art = buf('split' + i, pw, ph), ax = art.getContext('2d');
    ax.save(); ax.beginPath(); ax.rect(0, 0, pw, ph); ax.clip(); p.draw(ax, pw, ph); ax.restore();
    ctx.save();
    ctx.translate(px + dx, py + dy); ctx.rotate((i % 2 ? -1 : 1) * (o.rot ?? 0.012) + (1 - c) * (from === 'left' || from === 'up' ? -0.06 : 0.06));
    ctx.shadowColor = 'rgba(38,26,12,0.4)'; ctx.shadowBlur = 16 + (1 - c) * 26; ctx.shadowOffsetY = 8 + (1 - c) * 18;
    ctx.fillStyle = VP.cream; ctx.fillRect(-pw / 2 - 8, -ph / 2 - 8, pw + 16, ph + 16);
    ctx.shadowColor = 'transparent';
    ctx.drawImage(art, -pw / 2, -ph / 2);
    if (p.label) {
      ctx.font = FONT.mono(28); const lw = ctx.measureText(p.label).width + 34;
      ctx.fillStyle = VP.ink; ctx.fillRect(-pw / 2 + 14, -ph / 2 + 14, lw, 46);
      ctx.fillStyle = VP.hi; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(p.label, -pw / 2 + 31, -ph / 2 + 38);
    }
    ctx.restore();
  });
}

// ---------- scanner ----------
// A glowing scanner bar sweeps from the top; the picture is there only where
// it has passed (k 0→1). Pair it with the `scan` sound. Returns the bar's y.
export function scan(ctx, W, H, k, draw, o = {}) {
  const y = lerp(-20, H + 20, clamp(k));
  const art = buf('scan', W, H), ax = art.getContext('2d'); draw(ax, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, Math.max(0, y)); ctx.clip(); ctx.drawImage(art, 0, 0);
  // fresh scan lines just behind the bar
  ctx.globalAlpha = 0.25; ctx.fillStyle = VP.ink; for (let yy = Math.max(0, y - 160); yy < y; yy += 5) ctx.fillRect(0, yy, W, 1.5);
  ctx.restore();
  if (k <= 0 || k >= 1) return y;
  ctx.save();
  const g = ctx.createLinearGradient(0, y - 90, 0, y + 10);
  g.addColorStop(0, 'rgba(255,236,150,0)'); g.addColorStop(0.85, 'rgba(255,236,150,0.55)'); g.addColorStop(1, 'rgba(255,236,150,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 90, W, 100);
  ctx.fillStyle = o.color || VP.hi; ctx.shadowColor = VP.hi; ctx.shadowBlur = 24; ctx.fillRect(0, y - 3, W, 6);
  ctx.restore();
  return y;
}

// ---------- light leak ----------
// Warm film light (orange, gold, a touch of red) washes across the plate and
// fades — the classic "between two B-roll shots" glow. ~0.5 s from `at`.
// o: { dur=0.55, from: 'left'|'right'|'top', strength=1 }
export function leak(ctx, W, H, u, at, o = {}) {
  const d = o.dur || 0.55, p = (u - at) / d;
  if (p < 0 || p > 1) return;
  const a = Math.sin(Math.PI * p) * (o.strength ?? 1), from = o.from || 'left';
  const travel = lerp(-0.35, 1.35, ease.inOut(p));
  const cx = from === 'top' ? W * 0.5 : (from === 'left' ? travel : 1 - travel) * W, cy = from === 'top' ? travel * H : H * 0.4;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const [dx, dy, r, col] of [[0, 0, 0.75, [255, 122, 26]], [0.22, -0.18, 0.5, [255, 212, 59]], [-0.2, 0.25, 0.42, [224, 64, 42]], [0.05, 0.05, 0.22, [255, 246, 214]]]) {
    const x = cx + dx * W, y = cy + dy * H, rr = r * Math.max(W, H);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, `rgba(${col},${(0.85 * a).toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// ---------- focus pull ----------
// The picture starts soft (and a hair bigger) and racks into focus as k → 1.
export function focus(ctx, W, H, k, draw) {
  const art = buf('focus', W, H), ax = art.getContext('2d'); draw(ax, W, H);
  const q = 1 - ease.outCubic(clamp(k)), s = 1 + q * 0.07;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  if (q > 0.01) ctx.filter = `blur(${(q * 18).toFixed(1)}px)`;
  ctx.drawImage(art, 0, 0); ctx.filter = 'none'; ctx.restore();
}

// ---------- film strip ----------
// A strip of film frames slides across the plate: several B-roll pictures at
// once. frames: [(c, w, h) => …] (repeated to fill the strip).
// o: { y=H/2, h=330, speed=260 (px/s), rot=-0.06, tone='color', at, t, label }
export function filmstrip(ctx, W, H, u, frames, o = {}) {
  if (o.at != null && u < o.at) return;
  const uu = u - (o.at || 0), fh = o.h || 330, fw = fh * 1.25, band = 46, gap = 16, y = o.y ?? H / 2;
  const enterK = ease.outCubic(clamp(uu / 0.35)), x0 = lerp(W * 0.9, 0, enterK) - uu * (o.speed ?? 260);
  const n = Math.ceil((W * 1.6) / (fw + gap)) + 2, first = Math.floor(-x0 / (fw + gap)) - 1;
  ctx.save(); ctx.translate(W / 2, y); ctx.rotate(o.rot ?? -0.06); ctx.translate(-W / 2, -(fh / 2 + band));
  ctx.shadowColor = 'rgba(30,18,6,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#16120e'; ctx.fillRect(-W * 0.3, 0, W * 1.6, fh + band * 2); ctx.shadowColor = 'transparent';
  sprockets(ctx, -W * 0.3, 0, W * 1.6, band, (x0 % 86) - W * 0.3, false);
  sprockets(ctx, -W * 0.3, fh + band, W * 1.6, band, (x0 % 86) - W * 0.3, false);
  for (let i = first; i < first + n; i++) {
    const fx = x0 + i * (fw + gap); if (fx > W * 1.3 || fx + fw < -W * 0.3) continue;
    const j = ((i % frames.length) + frames.length) % frames.length;
    const art = buf('strip' + j, fw, fh), ax = art.getContext('2d');
    ax.save(); ax.beginPath(); ax.rect(0, 0, fw, fh); ax.clip(); frames[j](ax, fw, fh); ax.restore();
    ctx.filter = (TONE[o.tone || 'color'] || TONE.color)(1); ctx.drawImage(art, fx, band); ctx.filter = 'none';
  }
  if (o.label) { ctx.font = FONT.mono(18); ctx.fillStyle = 'rgba(255,190,90,0.85)'; ctx.textBaseline = 'middle'; ctx.fillText(o.label, 40, fh + band * 1.5); }
  ctx.restore();
}
