// OTTOMAN VOX — the Vox explainer toolkit, built for Ottoman miniatures.
//
// The figures, buildings, ships and seals stay exactly what they are in the
// Ottoman kit (flat gouache, thin ink outline, gold leaf: 2D Ottoman). What
// changes is how they are SHOWN — the way a Vox explainer shows archive
// material: cut out of the page with a white paper edge and laid on a desk
// (soft drop shadow, a little stop-motion jitter), held down with masking
// tape, printed as halftone archive photos, highlighted with a yellow marker,
// circled and arrowed in red, mapped with dashed routes on a real world map,
// counted with big numbers and charted on graph paper, while the camera
// glides across layers at different depths (parallax + depth of field).
//
// Stories get it as `S.v` (see styles/ottomanvox/STYLE.md for the full list):
//   S.v.cutout(ctx, x, y, o, draw)        paper cutout of anything you draw
//   S.v.photo(ctx, x, y, w, h, o, draw)   halftone archive photo with a white border
//   S.v.tape / pin                        masking tape, push pins
//   S.v.highlight(ctx, x, y, w, h, k)     yellow marker swipe (multiply)
//   S.v.circle / underline / arrow / cross / scribble   red marker, drawn on over k
//   S.v.headline(ctx, text, x, y, size, o) kinetic words, *accent* words highlighted
//   S.v.label(ctx, text, x, y, tx, ty, k) a callout tag with a leader line
//   S.v.counter(ctx, x, y, from, to, k, o) a big number counting up
//   S.v.bars / S.v.line                   charts drawn on graph paper
//   S.v.map(ctx, x, y, w, h, o)           real world map (Natural Earth), routes, cities → projector
//   S.v.clipping(ctx, x, y, w, h, o, k)   newspaper / pamphlet / Ottoman firman clipping
//   S.v.board(ctx, kind)                  desk backgrounds: cream grid, kraft, cork, slate, lapis, ebru
//   S.v.dolly(ctx, u, layers, cam)        parallax camera across depth layers (far ones blurred)
//   S.v.timeline(ctx, x, y, w, years, k)  a year ruler with ticks
//   S.v.chapter(ctx, num, title, k)       a full-plate Vox chapter card
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { TAU, clamp, lerp, ease, rng, noise1 } from '../../lib/core.mjs';
import * as kit from '../ottoman/kit.mjs';

const require = createRequire(import.meta.url);
const OP = kit.P;

// Vox desk colours, tuned to sit next to Ottoman pigments.
export const VP = {
  ink: '#1d1a17', inkSoft: '#4a443d', paper: '#f4eee0', cream: '#fbf7ec', board: '#ece4d0', grid: 'rgba(60,90,120,0.13)',
  kraft: '#c9a878', cork: '#b98c5a', slate: '#1f2430', hi: '#ffd43b', hiDeep: '#f2b705', red: '#d7342a', blue: '#2f6fb3',
  teal: '#2a9c93', grey: '#9a9488', shadow: 'rgba(38,26,12,0.38)', tape: 'rgba(238,226,192,0.86)',
  lapis: OP.lapis, gold: OP.gold, goldLight: OP.goldLight, verm: OP.verm,
};
export const FONT = {
  head: s => `900 ${s}px Franklin`, bold: s => `800 ${s}px Franklin`, text: s => `700 ${s}px Franklin`, italic: s => `500 ${s}px FranklinItalic`,
  mono: s => `700 ${s}px PlexMono`, monoLight: s => `500 ${s}px PlexMono`, block: s => `400 ${s}px ArchivoBlack`, hand: s => `700 ${s}px Caveat`, serif: s => `700 ${s}px Garamond`,
};

// ---------- small helpers ----------
const pool = new Map(); // reusable offscreen canvases (frames are drawn one after another per worker)
function buf(key, w, h) {
  w = Math.max(2, Math.ceil(w)); h = Math.max(2, Math.ceil(h));
  let c = pool.get(key);
  if (!c || c.width !== w || c.height !== h) { c = createCanvas(w, h); pool.set(key, c); }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h);
  return c;
}
// Stop-motion jitter: cut-out animation is re-placed by hand every 3rd frame,
// so nothing sits pixel-still. Changes 8× a second.
export function jitter(t, seed = 1, amt = 1) {
  const R = rng(Math.floor(t * 8 + 1e-6) * 7919 + seed * 104729);
  return [(R() - 0.5) * 2.2 * amt, (R() - 0.5) * 2.2 * amt, (R() - 0.5) * 0.008 * amt];
}
// Points along a polyline, cut at fraction k of its length.
function partial(pts, k) {
  if (k >= 1) return pts;
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(k); const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) {
    if (seg[i - 1] <= left) { out.push(pts[i]); left -= seg[i - 1]; }
    else { const f = left / seg[i - 1]; out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); left = 0; }
  }
  return out;
}
function polyline(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); }
// Enter animations for paper things: 'drop' (placed on the desk), 'slap',
// 'pop', 'left' | 'right' | 'up' | 'down' (slides in), 'none'.
function enter(o, u, W = 1000) {
  if (o.at == null || !o.enter || o.enter === 'none') return { k: 1, dx: 0, dy: 0, s: 1, r: 0, lift: 0 };
  if (u < o.at) return null; // visible from the frame it enters on (frame 0 included)
  const p = clamp((u - o.at) / (o.dur || 0.45));
  const e = ease.outBack(p), c = ease.outCubic(p);
  switch (o.enter) {
    case 'drop': return { k: p, dx: 0, dy: 0, s: lerp(1.22, 1, c), r: (1 - c) * 0.05, lift: 1 - c };
    case 'slap': return { k: p, dx: 0, dy: 0, s: lerp(1.7, 1, ease.outCubic(clamp(p * 1.6))), r: (1 - c) * -0.12, lift: 1 - c };
    case 'pop': return { k: p, dx: 0, dy: 0, s: e, r: 0, lift: (1 - c) * 0.6 };
    case 'left': return { k: p, dx: -(1 - e) * W, dy: 0, s: 1, r: (1 - c) * -0.06, lift: (1 - c) * 0.8 };
    case 'right': return { k: p, dx: (1 - e) * W, dy: 0, s: 1, r: (1 - c) * 0.06, lift: (1 - c) * 0.8 };
    case 'up': return { k: p, dx: 0, dy: (1 - e) * W * 1.2, s: 1, r: (1 - c) * 0.04, lift: (1 - c) * 0.8 };
    case 'down': return { k: p, dx: 0, dy: -(1 - e) * W * 1.2, s: 1, r: (1 - c) * -0.04, lift: (1 - c) * 0.8 };
    default: return { k: 1, dx: 0, dy: 0, s: 1, r: 0, lift: 0 };
  }
}

// ---------- halftone print (Vox archive look) ----------
// Turns the drawing in `src` into a printed halftone: ink dots sized by
// darkness on a staggered screen, highlights left as clean paper.
//   mode 'duo'   (default for photos) two colours: `dark` dots on `light` paper
//   mode 'color' (keeps the Ottoman pigments) the colours are printed pale,
//                like a cheap four-colour reproduction, with ink dots on top
// o: { mode, cell=6, dark, light, contrast, keepLines=true }
export function halftone(src, o = {}) {
  const w = src.width, h = src.height, cell = o.cell || 6, dark = o.dark || VP.ink, light = o.light || '#efe6cf', mode = o.mode || 'duo';
  const sx = src.getContext('2d'), d = sx.getImageData(0, 0, w, h).data;
  const out = buf('ht' + (o.key || ''), w, h), x = out.getContext('2d');
  // the paper (silhouette of the drawing)
  x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = light; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'source-atop';
  if (mode === 'color') { x.globalAlpha = 0.62; x.drawImage(src, 0, 0); x.globalAlpha = 1; }
  x.fillStyle = dark;
  const contrast = o.contrast ?? 1.25, top = mode === 'color' ? 0.62 : 0.9;
  x.beginPath();
  for (let yy = 0, row = 0; yy < h + cell; yy += cell * 0.866, row++) {
    for (let xx = (row % 2) * cell / 2; xx < w + cell; xx += cell) {
      const px = Math.min(w - 1, xx | 0), py = Math.min(h - 1, yy | 0), i = (py * w + px) * 4;
      if (d[i + 3] < 40) continue;
      const lum = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      const dk = clamp((top - lum) * contrast) ** 1.25; // paper-white highlights, dense shadows
      if (dk < 0.03) continue;
      const r = cell * 0.6 * Math.sqrt(dk);
      x.moveTo(xx + r, yy); x.arc(xx, yy, r, 0, TAU);
    }
  }
  if (mode === 'color') x.globalAlpha = 0.7;
  x.fill(); x.globalAlpha = 1;
  // keep the ink outlines crisp (figures stay readable at phone size)
  if (o.keepLines !== false) {
    const lines = buf('htl' + (o.key || ''), w, h), lx = lines.getContext('2d');
    const id = lx.createImageData(w, h), q = id.data;
    for (let i = 0; i < d.length; i += 4) { const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; if (lum < 70 && d[i + 3] > 120) q[i + 3] = 255; }
    lx.putImageData(id, 0, 0); lx.globalCompositeOperation = 'source-in'; lx.fillStyle = dark; lx.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over'; x.drawImage(lines, 0, 0);
  }
  x.globalCompositeOperation = 'source-over';
  return out;
}

// ---------- paper cutout ----------
// Draw anything with draw(c) (local coords: (0,0) = o.ox, o.oy inside a
// w×h sheet), and it is cut out of paper: a white die-cut edge `border` px
// wide, a soft drop shadow (bigger while it is lifted), stop-motion jitter,
// and an optional halftone `print` treatment. Placed with its origin at x, y.
// o: { w, h, ox, oy, border=9, edge=VP.cream, shadow=1, lift=0, rot=0, scale=1,
//      jitter=1, seed, print: false|{dark, light, cell}, at, enter, dur, u, t, alpha, key }
export function cutout(ctx, x, y, o, draw) {
  const w = o.w || 400, h = o.h || 400, ox = o.ox ?? w / 2, oy = o.oy ?? h / 2, bd = o.border ?? 9, pad = bd + 4;
  const en = enter(o, o.u ?? 0);
  if (!en) return;
  const key = o.key || `${w}x${h}`;
  const art = buf('art' + key, w + pad * 2, h + pad * 2), ax = art.getContext('2d');
  ax.translate(pad + ox, pad + oy); draw(ax); ax.setTransform(1, 0, 0, 1, 0, 0);
  let src = art;
  if (o.print) src = halftone(art, { mode: 'color', ...(o.print === true ? {} : o.print), key });
  const cut = buf('cut' + key, w + pad * 2, h + pad * 2), cx = cut.getContext('2d');
  if (bd > 0) { // dilate the silhouette = the white paper edge left by the scissors
    const n = 14, R = rng(o.seed || 3);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = bd * (0.82 + R() * 0.3); cx.drawImage(src, Math.cos(a) * rr, Math.sin(a) * rr); }
    cx.drawImage(src, 0, 0);
    cx.globalCompositeOperation = 'source-in'; cx.fillStyle = o.edge || VP.cream; cx.fillRect(0, 0, cut.width, cut.height);
    cx.globalCompositeOperation = 'source-over';
  }
  cx.drawImage(src, 0, 0);
  const [jx, jy, jr] = o.jitter === 0 ? [0, 0, 0] : jitter(o.t ?? 0, o.seed || 1, o.jitter ?? 1);
  const lift = clamp((o.lift || 0) + en.lift, 0, 1.5), sh = o.shadow ?? 1;
  ctx.save();
  ctx.translate(x + en.dx + jx, y + en.dy + jy); ctx.rotate((o.rot || 0) + en.r + jr); ctx.scale((o.scale || 1) * en.s, (o.scale || 1) * en.s);
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
  if (sh) { ctx.shadowColor = `rgba(38,26,12,${0.34 * sh})`; ctx.shadowBlur = 10 + lift * 34; ctx.shadowOffsetX = 3 + lift * 10; ctx.shadowOffsetY = 6 + lift * 26; }
  ctx.drawImage(cut, -ox - pad, -oy - pad);
  ctx.restore();
}

// ---------- archive photo ----------
// A printed photo/engraving: the drawing is clipped to w×h, printed as a
// halftone (or a duotone/sepia), framed by a white border with a caption
// strip, taped to the desk. o: { rot, border=18, caption, print, tape=true,
// tint, at, enter, u, t, seed }
export function photo(ctx, x, y, w, h, o, draw) {
  const bd = o.border ?? 18, capH = o.caption ? 54 : 0;
  const en = enter(o, o.u ?? 0);
  if (!en) return;
  const key = 'ph' + w + 'x' + h;
  const art = buf(key, w, h), ax = art.getContext('2d');
  ax.save(); ax.beginPath(); ax.rect(0, 0, w, h); ax.clip(); draw(ax, w, h); ax.restore();
  let img = art;
  if (o.print !== false) img = halftone(art, { cell: 6, dark: '#2a2118', light: '#efe4ca', ...(o.print || {}), key });
  const [jx, jy, jr] = jitter(o.t ?? 0, o.seed || 5, o.jitter ?? 1);
  ctx.save();
  ctx.translate(x + en.dx + jx, y + en.dy + jy); ctx.rotate((o.rot || 0) + en.r + jr); ctx.scale(en.s, en.s);
  ctx.shadowColor = 'rgba(38,26,12,0.36)'; ctx.shadowBlur = 14 + en.lift * 30; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 8 + en.lift * 20;
  ctx.fillStyle = '#f7f2e6'; ctx.fillRect(-w / 2 - bd, -h / 2 - bd, w + bd * 2, h + bd * 2 + capH);
  ctx.shadowColor = 'transparent';
  ctx.drawImage(img, -w / 2, -h / 2);
  if (o.tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = o.tint; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); }
  ctx.strokeStyle = 'rgba(40,30,20,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h);
  if (o.caption) { ctx.fillStyle = VP.ink; ctx.font = FONT.hand(40); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.caption, 0, h / 2 + bd + capH / 2 - 6); }
  if (o.tape !== false) { tape(ctx, -w / 2 + 10, -h / 2 - bd + 4, 120, -0.6); tape(ctx, w / 2 - 10, -h / 2 - bd + 4, 120, 0.6); }
  ctx.restore();
}

// ---------- desk things ----------
export function tape(ctx, x, y, w = 140, rot = 0, color = VP.tape) {
  const h = w * 0.3, R = rng(Math.round(x * 13 + y * 7 + w));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  for (let i = 1; i <= 6; i++) ctx.lineTo(-w / 2 + (i % 2 ? 4 : 0) * (R() + 0.4), -h / 2 + i * h / 6);
  ctx.lineTo(w / 2, h / 2);
  for (let i = 5; i >= 0; i--) ctx.lineTo(w / 2 - (i % 2 ? 4 : 0) * (R() + 0.4), -h / 2 + i * h / 6);
  ctx.closePath();
  ctx.shadowColor = 'rgba(38,26,12,0.18)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
  ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.globalAlpha *= 0.25; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { const yy = -h / 2 + (i + 0.5) * h / 4; ctx.beginPath(); ctx.moveTo(-w / 2 + 6, yy); ctx.lineTo(w / 2 - 6, yy + (R() - 0.5) * 2); ctx.stroke(); }
  ctx.restore();
}
export function pin(ctx, x, y, color = VP.red, r = 14) {
  ctx.save();
  ctx.shadowColor = 'rgba(38,26,12,0.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 7;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.fillStyle = kit.shade(color, -0.18); ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
  ctx.restore();
}

// ---------- highlighter + red marker ----------
// Yellow marker swipe over [x, x+w] growing left→right with k (multiplied, so
// the ink under it stays black — exactly like a real highlighter).
export function highlight(ctx, x, y, w, h, k, color = VP.hi, seed = 1, blend = 'multiply') {
  if (k <= 0) return;
  const R = rng(seed), ww = w * clamp(k), tilt = (R() - 0.5) * 0.02;
  ctx.save(); ctx.translate(x, y + h / 2); ctx.rotate(tilt);
  ctx.globalCompositeOperation = blend; ctx.globalAlpha *= blend === 'multiply' ? 0.9 : 1;
  ctx.beginPath(); ctx.moveTo(-4, -h / 2 + 3);
  ctx.quadraticCurveTo(ww * 0.5, -h / 2 - 2 + R() * 3, ww + 3, -h / 2 + 2);
  ctx.lineTo(ww + 6 * (R() + 0.3), h / 2 - 2); ctx.quadraticCurveTo(ww * 0.5, h / 2 + 2 - R() * 3, -2, h / 2 - 1); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  // streaks: the felt tip leaves darker edges and lighter lanes
  ctx.globalAlpha *= 0.25; ctx.strokeStyle = VP.hiDeep; ctx.lineWidth = 2;
  for (const f of [-0.42, 0.44]) { ctx.beginPath(); ctx.moveTo(0, h * f); ctx.lineTo(ww, h * f + (R() - 0.5) * 2); ctx.stroke(); }
  ctx.restore();
}
// A rough marker line through pts, drawn on over k (two passes = hand-made).
export function marker(ctx, pts, k, color = VP.red, lw = 8, seed = 1) {
  if (k <= 0) return;
  const R = rng(seed);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color;
  for (let pass = 0; pass < 2; pass++) {
    const off = pass ? [(R() - 0.5) * lw * 0.35, (R() - 0.5) * lw * 0.35] : [0, 0];
    polyline(ctx, partial(pts, k).map(([x, y]) => [x + off[0], y + off[1]]));
    ctx.globalAlpha = pass ? 0.45 : 0.92; ctx.lineWidth = pass ? lw * 0.55 : lw; ctx.stroke();
  }
  ctx.restore();
}
// Hand-drawn ellipse that overshoots its start (like a real circled word).
export function circle(ctx, x, y, rx, ry, k, color = VP.red, lw = 8, seed = 2) {
  const R = rng(seed), pts = [], a0 = -2.1 + R() * 0.4;
  for (let i = 0; i <= 64; i++) {
    const f = i / 64, a = a0 + f * TAU * 1.12, wob = 1 + (noise1(f * 5, seed) * 0.05) + f * 0.06;
    pts.push([x + Math.cos(a) * rx * wob, y + Math.sin(a) * ry * wob]);
  }
  marker(ctx, pts, k, color, lw, seed);
}
export function underline(ctx, x, y, w, k, color = VP.red, lw = 8, seed = 3) {
  const pts = []; for (let i = 0; i <= 20; i++) { const f = i / 20; pts.push([x + f * w, y + Math.sin(f * 7 + seed) * 3 + f * 4]); }
  marker(ctx, pts, k, color, lw, seed);
}
// Curved arrow from (x0,y0) to (x1,y1): the shaft draws first, then the head.
export function arrow(ctx, x0, y0, x1, y1, k, color = VP.red, lw = 8, bend = 0.25, seed = 4) {
  if (k <= 0) return;
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend, pts = [];
  for (let i = 0; i <= 30; i++) { const f = i / 30; pts.push([(1 - f) ** 2 * x0 + 2 * (1 - f) * f * mx + f * f * x1, (1 - f) ** 2 * y0 + 2 * (1 - f) * f * my + f * f * y1]); }
  marker(ctx, pts, clamp(k / 0.8), color, lw, seed);
  const hk = clamp((k - 0.75) / 0.25); if (hk <= 0) return;
  const a = Math.atan2(y1 - pts[27][1], x1 - pts[27][0]), L = lw * 4.2 * ease.outBack(hk);
  marker(ctx, [[x1 - Math.cos(a - 0.5) * L, y1 - Math.sin(a - 0.5) * L], [x1, y1], [x1 - Math.cos(a + 0.5) * L, y1 - Math.sin(a + 0.5) * L]], 1, color, lw, seed + 1);
}
export function cross(ctx, x, y, s, k, color = VP.red, lw = 10, seed = 5) {
  marker(ctx, [[x - s, y - s], [x + s, y + s * 0.9]], clamp(k * 2), color, lw, seed);
  marker(ctx, [[x + s, y - s * 0.95], [x - s * 0.9, y + s]], clamp(k * 2 - 1), color, lw, seed + 1);
}
// Zig-zag scribble that blacks something out (redaction by hand).
export function scribble(ctx, x, y, w, h, k, color = VP.ink, lw = 9, seed = 6) {
  const R = rng(seed), pts = [], n = Math.max(4, Math.round(w / 22));
  for (let i = 0; i <= n; i++) pts.push([x + i * w / n + (R() - 0.5) * 6, y + (i % 2 ? h : 0) + (R() - 0.5) * 6]);
  marker(ctx, pts, k, color, lw, seed);
}

// ---------- type ----------
function tokens(line) {
  let on = false;
  return line.split(/\s+/).filter(Boolean).map(w => {
    const opens = w.startsWith('*'), closes = /\*[.,!?:;]*$/.test(w) && (w.length > 1 || !opens);
    const accent = on || opens; if (opens) on = true; if (closes) on = false;
    return { w: w.replace(/\*/g, ''), accent };
  });
}
// Kinetic headline: words pop in one after another (o.at, o.stagger), *accent*
// words get a highlighter swipe once they land. o: { at=0, u, stagger=0.09,
// maxW=820, align='center', color, font, upper, hi=VP.hi, lh=1.12 }
export function headline(ctx, text, x, y, size, o = {}) {
  const u = o.u ?? 1e9, at = o.at ?? 0, st = o.stagger ?? 0.09, maxW = o.maxW ?? 820, font = o.font || FONT.head;
  ctx.save(); ctx.font = font(size); ctx.textBaseline = 'middle';
  const lines = [[]]; let lw = 0; const space = ctx.measureText(' ').width;
  for (const line of String(o.upper ? text.toUpperCase() : text).split('\n')) {
    if (lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    for (const tk of tokens(line)) {
      const ww = ctx.measureText(tk.w).width;
      if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push({ ...tk, ww }); lw += ww + space;
    }
  }
  const lh = size * (o.lh || 1.12); let n = 0;
  lines.forEach((line, li) => {
    const total = line.reduce((s, tk) => s + tk.ww, 0) + space * (line.length - 1);
    let xx = o.align === 'left' ? x : x - total / 2; const yy = y + (li - (lines.length - 1) / 2) * lh;
    for (const tk of line) {
      const p = clamp((u - at - n * st) / 0.28); n++;
      if (p > 0) {
        if (tk.accent) highlight(ctx, xx - 8, yy - size * 0.42, tk.ww + 16, size * 0.86, clamp((u - at - n * st - 0.12) / 0.22), o.hi || VP.hi, n, o.hiBlend);
        const e = ease.outBack(p);
        ctx.save(); ctx.translate(xx + tk.ww / 2, yy + (1 - e) * size * 0.35); ctx.scale(lerp(0.7, 1, e), lerp(0.7, 1, e)); ctx.globalAlpha *= clamp(p * 2.5);
        ctx.textAlign = 'center';
        if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = size * (o.strokeW ?? 0.16); ctx.strokeStyle = o.stroke; ctx.strokeText(tk.w, 0, 0); }
        ctx.fillStyle = tk.accent && o.accentColor ? o.accentColor : (o.color || VP.ink); ctx.fillText(tk.w, 0, 0);
        ctx.restore();
      }
      xx += tk.ww + space;
    }
  });
  ctx.restore();
}
// A callout: a dot pops on the target (tx, ty), a leader line draws to the
// tag at (x, y), then the tag pops. o: { color, text, size=30, mono }
export function label(ctx, text, x, y, tx, ty, k, o = {}) {
  if (k <= 0) return;
  const size = o.size || 30, bg = o.color || VP.ink, fg = o.text || VP.cream;
  const dk = ease.outBack(clamp(k / 0.25)), lk = clamp((k - 0.15) / 0.4), bk = ease.outBack(clamp((k - 0.45) / 0.4));
  ctx.save();
  ctx.beginPath(); ctx.arc(tx, ty, 9 * dk, 0, TAU); ctx.fillStyle = bg; ctx.fill();
  ctx.beginPath(); ctx.arc(tx, ty, 16 * dk, 0, TAU); ctx.strokeStyle = bg; ctx.lineWidth = 3; ctx.stroke();
  if (lk > 0) { ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(lerp(tx, x, lk), lerp(ty, y, lk)); ctx.strokeStyle = bg; ctx.lineWidth = 3.5; ctx.stroke(); }
  if (bk > 0) {
    ctx.font = (o.mono ? FONT.mono : FONT.bold)(size); const w = ctx.measureText(text).width + size * 1.1, h = size * 1.7;
    ctx.translate(x, y); ctx.scale(bk, bk);
    ctx.shadowColor = 'rgba(38,26,12,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 6); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  }
  ctx.restore();
}
// A big number that counts up. o: { size=150, prefix, suffix, label, decimals,
// color, comma=true, hi (highlight behind when done) }
export function counter(ctx, x, y, from, to, k, o = {}) {
  if (k <= 0) return;
  const v = lerp(from, to, ease.outCubic(clamp(k))), dec = o.decimals || 0;
  let s = v.toFixed(dec); if (o.comma !== false) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  s = (o.prefix || '') + s + (o.suffix || '');
  const size = o.size || 150, pk = ease.outBack(clamp(k / 0.2));
  ctx.save(); ctx.translate(x, y); ctx.scale(pk, pk);
  ctx.font = FONT.block(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width;
  if (o.hi !== false) highlight(ctx, -w / 2 - 18, -size * 0.36, w + 36, size * 0.78, clamp((k - 0.85) / 0.15), o.hi || VP.hi, 9);
  ctx.fillStyle = o.color || VP.ink; ctx.fillText(s, 0, 4);
  if (o.label) { ctx.font = FONT.mono(Math.round(size * 0.2)); ctx.fillStyle = VP.inkSoft; ctx.fillText(o.label.toUpperCase(), 0, size * 0.62); }
  ctx.restore();
}

// ---------- charts on graph paper ----------
function graphPaper(ctx, x, y, w, h, step = 40) {
  ctx.save();
  ctx.shadowColor = 'rgba(38,26,12,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
  ctx.fillStyle = VP.cream; ctx.fillRect(x, y, w, h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(47,111,179,0.16)'; ctx.lineWidth = 1;
  for (let gx = x; gx <= x + w; gx += step / 4) { ctx.globalAlpha = Math.round((gx - x) / (step / 4)) % 4 ? 0.5 : 1; ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (let gy = y; gy <= y + h; gy += step / 4) { ctx.globalAlpha = Math.round((gy - y) / (step / 4)) % 4 ? 0.5 : 1; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  ctx.restore();
}
// Bar chart: bars grow one after another. o: { colors, focus (index in red),
// valueText(v,i), paper=true, max }
export function bars(ctx, x, y, w, h, values, labels, k, o = {}) {
  if (o.paper !== false) graphPaper(ctx, x - 30, y - 40, w + 60, h + 120);
  const n = values.length, gap = w / n * 0.28, bw = w / n - gap, max = o.max || Math.max(...values);
  const base = y + h;
  ctx.save();
  values.forEach((v, i) => {
    const p = ease.outBack(clamp(k * (n * 0.5 + 1) - i * 0.5)), bh = h * (v / max) * p, bx = x + gap / 2 + i * (bw + gap);
    const col = (o.colors && o.colors[i]) || (o.focus === i ? VP.red : o.focus != null ? VP.grey : VP.lapis);
    if (bh > 0) {
      ctx.shadowColor = 'rgba(38,26,12,0.3)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4;
      ctx.fillStyle = col; ctx.fillRect(bx, base - bh, bw, bh); ctx.shadowColor = 'transparent';
      ctx.fillStyle = kit.pattern(ctx, 'cintamani', col, 'rgba(255,255,255,0.18)', 34); ctx.fillRect(bx, base - bh, bw, bh);
      ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.strokeRect(bx, base - bh, bw, bh);
    }
    if (p > 0.8) {
      ctx.font = FONT.head(Math.min(54, bw * 0.4)); ctx.fillStyle = VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(o.valueText ? o.valueText(v, i) : String(v), bx + bw / 2, base - bh - 10);
    }
    if (labels && labels[i]) { ctx.font = FONT.mono(Math.min(26, bw * 0.2)); ctx.fillStyle = VP.inkSoft; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(labels[i], bx + bw / 2, base + 14); }
  });
  ctx.beginPath(); ctx.moveTo(x - 10, base); ctx.lineTo(x + w + 10, base); ctx.strokeStyle = VP.ink; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}
// Line chart drawn on over k, with a leading dot, a halftone area under it
// and optional x labels. pts = [[0..1, 0..1], …] (x across, y up).
// o: { color, xLabels:[[x01,'1636'],…], yLabels, fill=true, paper=true, lw=7 }
// Returns a function (x01, y01) → [px, py] to place notes on the chart.
export function line(ctx, x, y, w, h, pts, k, o = {}) {
  if (o.paper !== false) graphPaper(ctx, x - 40, y - 40, w + 80, h + 110);
  const P = ([a, b]) => [x + a * w, y + h - b * h];
  const all = pts.map(P), cur = partial(all, k), color = o.color || VP.red;
  ctx.save();
  // axes
  ctx.strokeStyle = VP.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + h); ctx.lineTo(x + w + 10, y + h); ctx.stroke();
  for (const [a, s] of o.xLabels || []) { const [px] = P([a, 0]); ctx.font = FONT.mono(24); ctx.fillStyle = VP.inkSoft; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(s, px, y + h + 14); ctx.beginPath(); ctx.moveTo(px, y + h); ctx.lineTo(px, y + h + 8); ctx.stroke(); }
  for (const [b, s] of o.yLabels || []) { const [, py] = P([0, b]); ctx.font = FONT.mono(22); ctx.fillStyle = VP.inkSoft; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(s, x - 14, py); }
  if (cur.length > 1) {
    if (o.fill !== false) { // halftone area under the curve
      ctx.save(); ctx.beginPath(); ctx.moveTo(cur[0][0], y + h); cur.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(cur[cur.length - 1][0], y + h); ctx.closePath(); ctx.clip();
      ctx.fillStyle = kit.pattern(ctx, 'dots', 'rgba(0,0,0,0)', color, 12); ctx.globalAlpha = 0.5; ctx.fillRect(x, y - 20, w, h + 20); ctx.restore();
    }
    marker(ctx, cur, 1, color, o.lw || 7, 11);
    const [hx, hy] = cur[cur.length - 1];
    ctx.beginPath(); ctx.arc(hx, hy, 11, 0, TAU); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy, 19 + Math.sin(k * 40) * 2, 0, TAU); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
  return (a, b) => P([a, b]);
}

// ---------- maps (Natural Earth via world-atlas) ----------
const ATLAS = {};
function atlas(detail) {
  if (ATLAS[detail]) return ATLAS[detail];
  const topo = require('topojson-client');
  const file = require.resolve(`world-atlas/countries-${detail}.json`);
  const w = JSON.parse(fs.readFileSync(file, 'utf8'));
  const fc = topo.feature(w, w.objects.countries);
  ATLAS[detail] = fc.features.map(f => ({ id: f.id, name: f.properties.name, polys: f.geometry ? (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) : [] }));
  return ATLAS[detail];
}
// Mercator projection for a map placed at x, y, w × h. center = [lon, lat],
// span = degrees of longitude across the width.
export function projection(x, y, w, h, center = [20, 40], span = 60) {
  const mY = lat => Math.log(Math.tan(Math.PI / 4 + clamp(lat, -84, 84) * Math.PI / 360)) * 180 / Math.PI;
  const s = w / span, cy = mY(center[1]);
  const f = ([lon, lat]) => { let d = lon - center[0]; while (d > 180) d -= 360; while (d < -180) d += 360; return [x + w / 2 + d * s, y + h / 2 - (mY(lat) - cy) * s]; };
  f.scale = s; return f;
}
const pathCache = new Map();
function countryPaths(detail, pr, key) {
  if (pathCache.has(key)) return pathCache.get(key);
  const out = atlas(detail).map(c => {
    const p = new Path2D();
    for (const poly of c.polys) for (const ring of poly) {
      let prev = null;
      ring.forEach((pt, i) => {
        const q = pr(pt);
        if (!i || (prev && Math.abs(q[0] - prev[0]) > pr.scale * 180)) p.moveTo(q[0], q[1]); else p.lineTo(q[0], q[1]);
        prev = q;
      });
      p.closePath();
    }
    return { id: c.id, name: c.name, path: p };
  });
  if (pathCache.size > 40) pathCache.clear();
  pathCache.set(key, out);
  return out;
}
// Draw a map. o: { center:[lon,lat], span, detail:'110m'|'50m', style:'piri'|'vox',
//   t (for the waves), highlight:{ 'Turkey': VP.red, … } (names or ids),
//   lift: [names] (highlighted countries rise as paper cutouts),
//   routes:[{ from:[lon,lat], to:[lon,lat], k, color, bend, ship }],
//   cities:[{ at:[lon,lat], name, k, dx, dy }], graticule=true, labels:[{at, text, k, size}] }
// Returns the projection so you can place your own things on the map.
export function map(ctx, x, y, w, h, o = {}) {
  const detail = o.detail || '110m', pr = projection(x, y, w, h, o.center, o.span);
  const key = [detail, x, y, w, h, o.center, o.span].join(',');
  const paths = countryPaths(detail, pr, key);
  const piri = (o.style || 'piri') === 'piri';
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  // sea
  if (piri) kit.waves(ctx, x, y, w, h, o.t || 0, OP.lapis, OP.lapisLight, 10, 30);
  else { ctx.fillStyle = '#c9dbe3'; ctx.fillRect(x, y, w, h); }
  if (o.graticule !== false) {
    ctx.strokeStyle = piri ? 'rgba(236,213,122,0.35)' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]);
    for (let lon = -180; lon <= 180; lon += 10) { const a = pr([lon, -80]), b = pr([lon, 80]); if (a[0] < x - 5 || a[0] > x + w + 5) continue; ctx.beginPath(); ctx.moveTo(a[0], y); ctx.lineTo(b[0], y + h); ctx.stroke(); }
    for (let lat = -80; lat <= 80; lat += 10) { const a = pr([o.center?.[0] ?? 0, lat]); if (a[1] < y - 5 || a[1] > y + h + 5) continue; ctx.beginPath(); ctx.moveTo(x, a[1]); ctx.lineTo(x + w, a[1]); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  const hl = o.highlight || {}, lifted = new Set(o.lift || []);
  const colorOf = c => hl[c.name] ?? hl[c.id];
  // land: one paper layer with an ink coast, a gold rule inside it (Piri Reis)
  ctx.save(); ctx.shadowColor = 'rgba(10,15,40,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  ctx.fillStyle = piri ? OP.paperLight : VP.cream;
  for (const c of paths) if (!lifted.has(c.name)) ctx.fill(c.path);
  ctx.restore();
  for (const c of paths) {
    const col = colorOf(c);
    if (col && !lifted.has(c.name)) { ctx.fillStyle = col; ctx.fill(c.path); ctx.fillStyle = kit.pattern(ctx, 'dots', 'rgba(0,0,0,0)', 'rgba(255,255,255,0.22)', 14); ctx.fill(c.path); }
    ctx.strokeStyle = piri ? 'rgba(143,108,20,0.75)' : 'rgba(120,110,95,0.55)'; ctx.lineWidth = 1.4; ctx.stroke(c.path);
  }
  // lifted countries: paper cutouts floating off the map
  for (const c of paths) if (lifted.has(c.name)) {
    const col = colorOf(c) || VP.red;
    ctx.save(); ctx.translate(-4, -8);
    ctx.shadowColor = 'rgba(10,10,20,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 14;
    ctx.strokeStyle = VP.cream; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(c.path); ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; ctx.fill(c.path); ctx.fillStyle = kit.pattern(ctx, 'cintamani', 'rgba(0,0,0,0)', 'rgba(255,255,255,0.28)', 30); ctx.fill(c.path);
    ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.stroke(c.path);
    ctx.restore();
  }
  ctx.restore();
  // routes
  for (const r of o.routes || []) route(ctx, pr(r.from), pr(r.to), r.k ?? 1, r, o.t || 0);
  for (const c of o.cities || []) city(ctx, pr(c.at), c.name, c.k ?? 1, c);
  for (const l of o.labels || []) { const [lx, ly] = pr(l.at); if ((l.k ?? 1) > 0) headline(ctx, l.text, lx, ly, l.size || 34, { u: (l.k ?? 1) * 10, at: 0, stagger: 0, font: FONT.mono, color: l.color || (piri ? OP.goldDark : VP.inkSoft) }); }
  return pr;
}
function route(ctx, [x0, y0], [x1, y1], k, r, t) {
  if (k <= 0) return;
  const bend = r.bend ?? 0.2, mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend, pts = [];
  for (let i = 0; i <= 60; i++) { const f = i / 60; pts.push([(1 - f) ** 2 * x0 + 2 * (1 - f) * f * mx + f * f * x1, (1 - f) ** 2 * y0 + 2 * (1 - f) * f * my + f * f * y1]); }
  const cur = partial(pts, k), col = r.color || VP.red;
  ctx.save(); ctx.lineCap = 'round';
  polyline(ctx, cur); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = (r.lw || 7) + 6; ctx.stroke();
  polyline(ctx, cur); ctx.strokeStyle = col; ctx.lineWidth = r.lw || 7; ctx.setLineDash([20, 12]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]);
  const [hx, hy] = cur[cur.length - 1], [px, py] = cur[Math.max(0, cur.length - 3)], a = Math.atan2(hy - py, hx - px);
  if (r.ship) { ctx.translate(hx, hy - 8); ctx.scale(Math.cos(a) < 0 ? -0.16 : 0.16, 0.16); kit.galley(ctx, 0, 0, 1, t); }
  else if (k < 1) { ctx.beginPath(); ctx.arc(hx, hy, 10, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = VP.cream; ctx.lineWidth = 3; ctx.stroke(); }
  else { ctx.translate(hx, hy); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-20, -13); ctx.lineTo(-20, 13); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}
function city(ctx, [x, y], name, k, o) {
  if (k <= 0) return;
  const p = ease.outBack(clamp(k / 0.5));
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.scale(p, p); ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fillStyle = o.color || VP.ink; ctx.fill(); ctx.strokeStyle = VP.cream; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  if (name && k > 0.3) {
    const q = ease.outBack(clamp((k - 0.3) / 0.5)), size = o.size || 30;
    ctx.font = FONT.bold(size); const w = ctx.measureText(name).width + 26, h = size * 1.5;
    ctx.translate(o.dx ?? 0, o.dy ?? -46); ctx.scale(q, q);
    ctx.shadowColor = 'rgba(20,15,10,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = VP.cream; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, 0, 2);
  }
  ctx.restore();
}

// ---------- document clippings ----------
function tornRect(ctx, x, y, w, h, seed, edges = 'tb') {
  const R = rng(seed), j = () => (R() - 0.5) * 9;
  ctx.beginPath(); ctx.moveTo(x, y);
  for (let i = 1; i <= 24; i++) ctx.lineTo(x + i * w / 24, y + (edges.includes('t') ? j() : 0));
  for (let i = 1; i <= 30; i++) ctx.lineTo(x + w + (edges.includes('r') ? j() : 0), y + i * h / 30);
  for (let i = 23; i >= 0; i--) ctx.lineTo(x + i * w / 24, y + h + (edges.includes('b') ? j() : 0));
  for (let i = 29; i >= 1; i--) ctx.lineTo(x + (edges.includes('l') ? j() : 0), y + i * h / 30);
  ctx.closePath();
}
// A clipping at centre (x, y), w × h. o: { kind: 'news'|'pamphlet'|'firman'|'ledger',
//   masthead, headline, date, lines:[...], hiLine, hiK (0..1 highlight),
//   circleLine, circleK, rot, at, enter, u, t, seed }
export function clipping(ctx, x, y, w, h, o = {}) {
  const en = enter(o, o.u ?? 0);
  if (!en) return;
  const kind = o.kind || 'news', seed = o.seed || 7;
  const [jx, jy, jr] = jitter(o.t ?? 0, seed, o.jitter ?? 1);
  ctx.save(); ctx.translate(x + en.dx + jx, y + en.dy + jy); ctx.rotate((o.rot || 0) + en.r + jr); ctx.scale(en.s, en.s);
  const x0 = -w / 2, y0 = -h / 2, paper = kind === 'firman' ? '#f3e6c4' : kind === 'pamphlet' ? '#eadcbc' : '#f2ecdd';
  ctx.save(); ctx.shadowColor = 'rgba(38,26,12,0.38)'; ctx.shadowBlur = 16 + en.lift * 30; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 9 + en.lift * 20;
  tornRect(ctx, x0, y0, w, h, seed, o.edges || 'tblr'); ctx.fillStyle = paper; ctx.fill(); ctx.restore();
  ctx.save(); tornRect(ctx, x0, y0, w, h, seed, o.edges || 'tblr'); ctx.clip();
  // age: darker towards the edges
  const g = ctx.createRadialGradient(0, 0, Math.min(w, h) * 0.2, 0, 0, Math.max(w, h) * 0.7); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(150,110,60,0.25)');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  const pad = 34; let yy = y0 + pad;
  const lineY = [];
  if (kind === 'firman') {
    // tughra (the sultan's monogram) in gold at the top, calligraphy lines below, a seal
    ctx.save(); ctx.translate(0, yy + 70); ctx.strokeStyle = OP.goldDark; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [rx, ry, sx] of [[80, 46, -40], [60, 34, -50], [40, 22, -58]]) { ctx.beginPath(); ctx.ellipse(sx, 10, rx, ry, -0.2, 0.4, TAU - 0.2); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 26, 50); ctx.lineTo(16 + i * 26, -60); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-120, 52); ctx.quadraticCurveTo(40, 70, 150, 20); ctx.stroke();
    ctx.restore(); yy += 170;
    const R = rng(seed + 1);
    while (yy < y0 + h - 70) {
      const lw = w - pad * 2 - R() * 60; lineY.push([x0 + pad, yy, lw]);
      ctx.beginPath(); ctx.moveTo(x0 + pad, yy);
      for (let xx = 0; xx < lw; xx += 14) ctx.quadraticCurveTo(x0 + pad + xx + 7, yy - 10 - R() * 12, x0 + pad + xx + 14, yy + (R() - 0.5) * 5);
      ctx.strokeStyle = VP.ink; ctx.lineWidth = 3; ctx.stroke();
      for (let k = 0; k < lw / 60; k++) { ctx.beginPath(); ctx.arc(x0 + pad + R() * lw, yy - 16 - R() * 6, 2.5, 0, TAU); ctx.fillStyle = VP.ink; ctx.fill(); }
      yy += 46;
    }
    kit.seal(ctx, w / 2 - 80, h / 2 - 80, 50, '· DIVAN · DIVAN ', 'MÜHÜR', 1);
  } else {
    if (o.masthead) {
      ctx.fillStyle = VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      let s = 58; ctx.font = FONT.serif(s); while (ctx.measureText(o.masthead).width > w - pad * 2 && s > 24) { s -= 2; ctx.font = FONT.serif(s); }
      ctx.fillText(o.masthead, 0, yy); yy += s + 10;
      ctx.fillRect(x0 + pad, yy, w - pad * 2, 3); yy += 8;
      if (o.date) { ctx.font = FONT.monoLight(18); ctx.fillText(o.date, 0, yy); yy += 26; }
      ctx.fillRect(x0 + pad, yy, w - pad * 2, 1.5); yy += 16;
    }
    if (o.headline) {
      ctx.fillStyle = VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const size = o.headSize || 44; ctx.font = (kind === 'pamphlet' ? FONT.serif : FONT.head)(size);
      for (const ln of o.headline.split('\n')) { ctx.fillText(ln, 0, yy); yy += size * 1.08; }
      yy += 12;
    }
    const lines = o.lines || [], R = rng(seed + 2), size = o.textSize || 24;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let i = 0;
    while (yy < y0 + h - pad) {
      const text = lines[i];
      if (text) { ctx.font = kind === 'pamphlet' || kind === 'ledger' ? FONT.serif(size + 2) : FONT.text(size); ctx.fillStyle = VP.ink; ctx.fillText(text, x0 + pad, yy + size / 2); lineY.push([x0 + pad, yy + size / 2, ctx.measureText(text).width]); }
      else { const lw = (w - pad * 2) * (0.6 + R() * 0.4); ctx.fillStyle = 'rgba(40,34,28,0.28)'; ctx.fillRect(x0 + pad, yy + size * 0.3, lw, size * 0.42); lineY.push([x0 + pad, yy + size / 2, lw]); }
      yy += size * 1.5; i++;
    }
  }
  ctx.restore();
  // highlight / circle on a chosen line (drawn on top of the ink)
  if (o.hiLine != null && lineY[o.hiLine]) { const [lx, ly, lw] = lineY[o.hiLine]; highlight(ctx, lx - 6, ly - 16, lw + 12, 32, o.hiK ?? 1, VP.hi, seed); }
  if (o.circleLine != null && lineY[o.circleLine]) { const [lx, ly, lw] = lineY[o.circleLine]; circle(ctx, lx + lw / 2, ly, lw / 2 + 26, 34, o.circleK ?? 1, VP.red, 6, seed); }
  if (o.tape !== false) { tape(ctx, x0 + 40, y0 + 6, 130, -0.5); tape(ctx, -x0 - 40, -y0 - 6, 130, -0.5); }
  ctx.restore();
}

// ---------- backgrounds ----------
const bgCache = new Map();
function bgTexture(kind, W, H) {
  const key = kind + W + 'x' + H;
  if (bgCache.has(key)) return bgCache.get(key);
  const cv = createCanvas(W, H), x = cv.getContext('2d'), R = rng(kind.length * 31 + 7);
  const base = { cream: VP.board, grid: VP.cream, kraft: VP.kraft, cork: VP.cork, slate: VP.slate, lapis: OP.lapisDeep }[kind] || VP.board;
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  // cloudy pulp / fibre texture shared by all papers
  for (let i = 0; i < 160; i++) {
    const r = 40 + R() * 160, g = x.createRadialGradient(0, 0, 0, 0, 0, r), dark = R() < 0.5;
    g.addColorStop(0, dark ? 'rgba(60,40,20,0.05)' : 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.save(); x.translate(R() * W, R() * H); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore();
  }
  if (kind === 'kraft' || kind === 'cream') for (let i = 0; i < W * H / 900; i++) { x.strokeStyle = `rgba(${kind === 'kraft' ? '70,45,20' : '110,90,60'},${0.06 + R() * 0.08})`; x.lineWidth = 0.8; const a = R() * W, b = R() * H; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (R() - 0.5) * 30, b + (R() - 0.5) * 8); x.stroke(); }
  if (kind === 'cork') for (let i = 0; i < W * H / 60; i++) { x.fillStyle = R() < 0.5 ? 'rgba(90,55,25,0.35)' : 'rgba(230,190,140,0.3)'; x.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 3); }
  if (kind === 'grid') { x.strokeStyle = VP.grid; x.lineWidth = 1; for (let gx = 0; gx < W; gx += 20) { x.globalAlpha = gx % 100 ? 0.5 : 1; x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); } for (let gy = 0; gy < H; gy += 20) { x.globalAlpha = gy % 100 ? 0.5 : 1; x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); } x.globalAlpha = 1; }
  if (kind === 'slate') for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(255,255,255,${0.02 + R() * 0.04})`; x.lineWidth = 2 + R() * 10; x.beginPath(); const a = R() * W, b = R() * H; x.moveTo(a, b); x.quadraticCurveTo(a + 80, b - 30, a + 200 * R(), b + 40 * R()); x.stroke(); }
  if (kind === 'lapis') { x.save(); x.globalAlpha = 0.18; x.fillStyle = kit.pattern(x, 'cintamani', OP.lapisDeep, OP.goldLight, 60); x.fillRect(0, 0, W, H); x.restore(); }
  // vignette
  const v = x.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, kind === 'slate' || kind === 'lapis' ? 'rgba(0,0,0,0.45)' : 'rgba(90,60,30,0.22)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  bgCache.set(key, cv);
  return cv;
}
// kind: 'cream' (desk paper) | 'grid' (graph paper) | 'kraft' | 'cork' | 'slate' (dark Vox board) | 'lapis' (Ottoman night blue)
export function board(ctx, W, H, kind = 'cream') {
  ctx.drawImage(bgTexture(kind, W + 400, H + 400), -200, -200);
}

// ---------- camera ----------
// Parallax dolly: layers = [{ z, draw(ctx), blur }] (z = 1 is the action
// plane, z > 1 farther away = moves less, z < 1 closer = moves more and is
// often cut by the frame). cam = { from:[x, y, zoom], to:[x, y, zoom], a, b,
// ease }. Far layers can be blurred (depth of field): blur = px.
export function dolly(ctx, u, W, H, layers, cam = {}) {
  const k = (cam.ease || ease.inOut)(clamp((u - (cam.a ?? 0)) / Math.max(0.01, (cam.b ?? 4) - (cam.a ?? 0))));
  const f = cam.from || [W / 2, H / 2, 1], t = cam.to || f;
  const cx = lerp(f[0], t[0], k), cy = lerp(f[1], t[1], k), z = lerp(f[2] ?? 1, t[2] ?? 1, k);
  for (const L of [...layers].sort((a, b) => b.z - a.z)) {
    const d = L.z || 1, zz = 1 + (z - 1) / d;
    const place = c => { c.translate(W / 2, H / 2); c.scale(zz, zz); c.translate(-W / 2 - (cx - W / 2) / d, -H / 2 - (cy - H / 2) / d); };
    if (L.blur) {
      const b = buf('dolly' + d, W, H), bx = b.getContext('2d');
      place(bx); L.draw(bx);
      ctx.save(); ctx.filter = `blur(${L.blur}px)`; ctx.drawImage(b, 0, 0); ctx.filter = 'none'; ctx.restore();
    } else { ctx.save(); place(ctx); L.draw(ctx); ctx.restore(); }
  }
}

// ---------- timeline ruler ----------
// years = [{ y: 1554, text: 'Busbecq', k }] placed on a ruler from y0 to y1.
export function timeline(ctx, x, y, w, from, to, k, marks = [], o = {}) {
  const X = yr => x + (yr - from) / (to - from) * w, kk = clamp(k);
  ctx.save();
  ctx.strokeStyle = VP.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * kk, y); ctx.stroke();
  const step = o.step || 10;
  for (let yr = Math.ceil(from / step) * step; yr <= to; yr += step) {
    const px = X(yr); if (px > x + w * kk) break;
    const big = yr % (step * 5) === 0;
    ctx.lineWidth = big ? 4 : 2; ctx.beginPath(); ctx.moveTo(px, y - (big ? 18 : 9)); ctx.lineTo(px, y + (big ? 18 : 9)); ctx.stroke();
    if (big) { ctx.font = FONT.mono(24); ctx.fillStyle = VP.inkSoft; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(String(yr), px, y + 26); }
  }
  for (const m of marks) {
    const mk = m.k ?? 1; if (mk <= 0) continue;
    const px = X(m.y), p = ease.outBack(clamp(mk / 0.5));
    ctx.save(); ctx.translate(px, y); ctx.scale(p, p);
    ctx.fillStyle = m.color || VP.red; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.strokeStyle = VP.cream; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = FONT.head(46); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = VP.ink; ctx.fillText(String(m.y), 0, -28);
    if (m.text) { ctx.font = FONT.mono(24); ctx.fillStyle = VP.inkSoft; ctx.fillText(m.text.toUpperCase(), 0, -82); }
    ctx.restore();
  }
  ctx.restore();
  return X;
}

// ---------- chapter card ----------
// Full-plate Vox chapter card on the slate board: a huge number in gold
// leaf (it catches the gold sheen of the finish) and the title highlighted.
export function chapter(ctx, W, H, num, title, k, o = {}) {
  board(ctx, W, H, o.board || 'slate');
  const p = ease.outBack(clamp(k / 0.35));
  ctx.save(); ctx.translate(W / 2, H * 0.4); ctx.scale(p, p);
  ctx.font = FONT.block(300); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 10; ctx.strokeStyle = OP.goldDeep; ctx.strokeText(String(num), 0, 0);
  const g = ctx.createLinearGradient(0, -150, 0, 150); g.addColorStop(0, OP.goldLight); g.addColorStop(1, OP.gold); ctx.fillStyle = g; ctx.fillText(String(num), 0, 0);
  ctx.restore();
  headline(ctx, title, W / 2, H * 0.68, 76, { u: k * 3, at: 0.25, color: VP.cream, maxW: W - 140, upper: true, accentColor: VP.ink, hiBlend: 'source-over' });
}
