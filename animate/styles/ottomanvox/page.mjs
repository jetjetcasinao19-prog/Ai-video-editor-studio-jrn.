// The OTTOMAN VOX page: a research board on an ebru-marbled desk.
//   - thin ebru (Ottoman marbling) border all round the frame
//   - a cream board with faint graph-paper grid (the Vox explainer desk)
//   - header: a chapter tag (number chip + title on a torn paper strip, taped
//     on, a highlighter swipe behind the title) and the channel seal
//   - the painting, taped to the board with a soft shadow and a slim gold rule
//   - captions: big bold Franklin, the spoken word under a yellow highlighter
//   - footer: the progress is a dashed route across a little map strip with a
//     galley sailing along it, plus the channel handle in a lapis tag
import { createCanvas } from '@napi-rs/canvas';
import { TAU, clamp, lerp, rng, ease } from '../../lib/core.mjs';
import { fitSize, GAP } from '../../lib/retention.mjs';
import { ebru } from '../ottoman/page.mjs';
import * as kit from '../ottoman/kit.mjs';
import { VP, FONT, tape, highlight } from './vox.mjs';

export const LAYOUT = {
  W: 1080, H: 1920,
  header: { x: 40, y: 56, w: 1000, h: 118 },
  paint: { x: 40, y: 196, w: 1000, h: 1180 },
  caption: { x: 40, y: 1394, w: 1000, h: 186 },
  footer: { x: 40, y: 1600, w: 1000, h: 270 },
};

// Soft paper creases (a crumpled, flattened sheet) — overlaid on the painting
// and the board with 'soft-light'.
export function crumple(w, h, seed = 4, n = 22) {
  const cv = createCanvas(w, h), x = cv.getContext('2d'), R = rng(seed);
  x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    let px = R() * w, py = R() * h; const a = R() * TAU, L = 150 + R() * 500;
    const pts = [[px, py]];
    for (let k = 0; k < 6; k++) { px += Math.cos(a + (R() - 0.5) * 0.7) * L / 6; py += Math.sin(a + (R() - 0.5) * 0.7) * L / 6; pts.push([px, py]); }
    for (const [col, off, lw] of [['rgba(255,255,255,0.22)', -1.5, 3], ['rgba(0,0,0,0.2)', 1.5, 2.5]]) {
      x.beginPath(); pts.forEach(([a1, b1], j) => (j ? x.lineTo(a1 + off, b1 + off) : x.moveTo(a1 + off, b1 + off))); x.strokeStyle = col; x.lineWidth = lw; x.stroke();
    }
  }
  // broad facets of light and shade between the creases
  for (let i = 0; i < 30; i++) {
    const r = 80 + R() * 260, g = x.createRadialGradient(0, 0, 0, 0, 0, r), lt = R() < 0.5;
    g.addColorStop(0, lt ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.09)'); g.addColorStop(1, 'rgba(128,128,128,0)');
    x.save(); x.translate(R() * w, R() * h); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
  }
  return cv;
}

// Everything that never moves, drawn once.
export function staticPage(opts = {}) {
  const L = LAYOUT, cv = createCanvas(L.W, L.H), ctx = cv.getContext('2d'), R = rng(opts.seed || 11);
  ctx.drawImage(ebru(L.W / 2, L.H / 2, opts.seed || 11), 0, 0, L.W, L.H);
  // the board
  ctx.save(); ctx.shadowColor = 'rgba(20,12,4,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  ctx.fillStyle = VP.board; ctx.fillRect(18, 18, L.W - 36, L.H - 36); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(18, 18, L.W - 36, L.H - 36); ctx.clip();
  // graph paper grid
  ctx.strokeStyle = VP.grid; ctx.lineWidth = 1;
  for (let x = 18; x < L.W; x += 24) { ctx.globalAlpha = (x - 18) % 120 ? 0.45 : 0.9; ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, L.H); ctx.stroke(); }
  for (let y = 18; y < L.H; y += 24) { ctx.globalAlpha = (y - 18) % 120 ? 0.45 : 0.9; ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(L.W, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // fibres + creases
  for (let i = 0; i < 900; i++) { ctx.strokeStyle = `rgba(110,90,60,${0.04 + R() * 0.07})`; ctx.lineWidth = 0.8; const a = R() * L.W, b = R() * L.H; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + (R() - 0.5) * 26, b + (R() - 0.5) * 8); ctx.stroke(); }
  ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(crumple(L.W, L.H, 17, 26), 0, 0); ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(L.W / 2, L.H * 0.45, 400, L.W / 2, L.H / 2, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(90,60,30,0.28)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, L.W, L.H);
  ctx.restore();
  // gold + ink rules around the board edge (the manuscript's cetvel, slimmed)
  for (const [o, c, lw] of [[24, kit.P.gold, 4], [30, kit.P.ink, 1.2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.strokeRect(o, o, L.W - 2 * o, L.H - 2 * o); }
  // painting: shadow on the board, then gold/ink rules
  const PA = L.paint;
  ctx.save(); ctx.shadowColor = 'rgba(30,18,6,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 12;
  ctx.fillStyle = VP.cream; ctx.fillRect(PA.x - 10, PA.y - 10, PA.w + 20, PA.h + 20); ctx.restore();
  // header: logo roundel (right)
  const hd = L.header;
  kit.circle(ctx, hd.x + hd.w - 60, hd.y + hd.h / 2, 56, kit.P.lapis, kit.P.gold, 5);
  if (opts.logo) { ctx.save(); ctx.beginPath(); ctx.arc(hd.x + hd.w - 60, hd.y + hd.h / 2, 50, 0, TAU); ctx.clip(); ctx.drawImage(opts.logo, hd.x + hd.w - 110, hd.y + hd.h / 2 - 50, 100, 100); ctx.restore(); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kit.circle(ctx, hd.x + hd.w - 60 + Math.cos(a) * 64, hd.y + hd.h / 2 + Math.sin(a) * 64, 4, i % 2 ? kit.P.verm : kit.P.goldLight, kit.P.goldDeep, 1); }
  // footer: the route strip and the handle tag
  const ft = L.footer, ry = ft.y + 62;
  ctx.save(); ctx.strokeStyle = 'rgba(29,26,23,0.45)'; ctx.lineWidth = 4; ctx.setLineDash([3, 12]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(130, ry); ctx.bezierCurveTo(380, ry - 34, 680, ry + 34, 950, ry); ctx.stroke(); ctx.restore();
  kit.circle(ctx, 112, ry, 14, VP.cream, VP.ink, 3); kit.circle(ctx, 112, ry, 5, VP.ink, null);
  for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(112, ry - 26 * sgn); ctx.lineTo(112, ry - 16 * sgn); ctx.strokeStyle = VP.ink; ctx.lineWidth = 3; ctx.stroke(); }
  if (opts.handle) {
    ctx.font = FONT.bold(32); const tw = ctx.measureText(opts.handle).width + 70, cx = L.W / 2, cy = ft.y + 168;
    ctx.save(); ctx.shadowColor = 'rgba(30,18,6,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    ctx.fillStyle = kit.P.lapis; ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 32, tw, 64, 32); ctx.fill(); ctx.restore();
    ctx.strokeStyle = kit.P.goldLight; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(cx - tw / 2 + 6, cy - 26, tw - 12, 52, 26); ctx.stroke();
    ctx.fillStyle = kit.P.goldLight; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(opts.handle, cx, cy + 2);
    for (const sgn of [-1, 1]) { kit.tulip(ctx, cx + sgn * (tw / 2 + 50), cy + 34, 0.95, sgn < 0 ? kit.P.verm : kit.P.lapisLight); kit.carnation(ctx, cx + sgn * (tw / 2 + 110), cy + 34, 1.0, sgn < 0 ? kit.P.ochre : kit.P.verm); }
  }
  return cv;
}

// Chapter tag in the header: a number chip and the title on a torn paper
// strip with tape; when the title changes the strip slaps on and a
// highlighter swipes behind the words.
export function headerTag(ctx, num, text, k = 1) {
  const hd = LAYOUT.header, cy = hd.y + hd.h / 2, e = ease.outBack(clamp(k / 0.6));
  const x0 = hd.x + 8;
  ctx.save();
  // number chip
  ctx.save(); ctx.translate(x0 + 52, cy); ctx.rotate(-0.04); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(30,18,6,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  ctx.fillStyle = VP.ink; ctx.beginPath(); ctx.roundRect(-50, -40, 100, 80, 10); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.font = FONT.mono(44); ctx.fillStyle = VP.hi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(num).padStart(2, '0'), 0, 3);
  ctx.restore();
  // title strip
  let size = 54; ctx.font = FONT.head(size);
  const maxW = 700; const T = text.toUpperCase();
  while (ctx.measureText(T).width > maxW && size > 26) { size -= 2; ctx.font = FONT.head(size); }
  const tw = ctx.measureText(T).width, sx = x0 + 120;
  ctx.save(); ctx.translate(sx + (1 - e) * 40, cy); ctx.rotate(0.012);
  ctx.shadowColor = 'rgba(30,18,6,0.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  const R = rng(text.length * 7 + 3);
  ctx.beginPath(); ctx.moveTo(0, -44);
  for (let i = 1; i <= 16; i++) ctx.lineTo(i * (tw + 50) / 16, -44 + (R() - 0.5) * 6);
  ctx.lineTo(tw + 50 + 6, 0); ctx.lineTo(tw + 50, 44);
  for (let i = 15; i >= 0; i--) ctx.lineTo(i * (tw + 50) / 16, 44 + (R() - 0.5) * 6);
  ctx.closePath(); ctx.fillStyle = VP.cream; ctx.fill(); ctx.shadowColor = 'transparent';
  highlight(ctx, 16, -size * 0.36, tw + 18, size * 0.74, clamp((k - 0.25) / 0.35), VP.hi, text.length);
  ctx.fillStyle = VP.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(T, 25, 3);
  ctx.restore();
  tape(ctx, sx + 4, cy - 34, 90, -0.7);
  ctx.restore();
}

// Progress: the dashed route fills in red with a galley sailing along it.
export function progress(ctx, k, t = 0) {
  const ry = LAYOUT.footer.y + 62, P0 = [130, ry], C1 = [380, ry - 34], C2 = [680, ry + 34], P3 = [950, ry];
  const at = f => [0, 1].map(i => (1 - f) ** 3 * P0[i] + 3 * (1 - f) ** 2 * f * C1[i] + 3 * (1 - f) * f * f * C2[i] + f ** 3 * P3[i]);
  k = clamp(k);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = VP.red; ctx.lineWidth = 7;
  ctx.beginPath(); for (let i = 0; i <= 50; i++) { const [x, y] = at(k * i / 50); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  const [x, y] = at(k), [x2, y2] = at(Math.min(1, k + 0.01));
  ctx.translate(x, y - 10 + Math.sin(t * 4) * 2); ctx.rotate(Math.atan2(y2 - y, x2 - x) * 0.6 + Math.sin(t * 3) * 0.04); ctx.scale(0.2, 0.2);
  kit.galley(ctx, 0, 0, 1, t);
  ctx.restore();
  kit.seal(ctx, 968, ry, 22, '·····', '', 1);
}

// Word-by-word captions: one big bold line, the word being spoken sits under
// a yellow highlighter swipe (the Vox signature), said words ink, coming
// words faint. Kept inside x 120–960 (YouTube's buttons sit on the right).
export const CAPTION_SAFE_W = 840;
export function captions(ctx, lines, t) {
  const cp = LAYOUT.caption;
  const line = lines.findLast(l => t >= l[0].start - 0.15 && t < l[l.length - 1].end + 0.35) || null;
  if (!line) return false;
  const font = s => FONT.head(s);
  const size = fitSize(ctx, line.map(w => w.w), font, CAPTION_SAFE_W, 86, 60);
  const space = size * GAP;
  const rows = [[]]; let w = 0;
  for (const word of line) { const ww = ctx.measureText(word.w).width; if (w + ww > CAPTION_SAFE_W + 0.5 && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push({ ...word, ww }); w += ww + space; }
  const lh = size * 1.12, y0 = cp.y + cp.h / 2 - (rows.length - 1) * lh / 2;
  const fadeIn = clamp((t - (line[0].start - 0.15)) / 0.12);
  const cur = line.findLast(x => t >= x.start);
  ctx.save(); ctx.textBaseline = 'middle'; ctx.globalAlpha = fadeIn;
  rows.forEach((row, ri) => {
    const total = row.reduce((s, x) => s + x.ww, 0) + space * (row.length - 1);
    let x = LAYOUT.W / 2 - total / 2;
    for (const word of row) {
      const active = cur && word.start === cur.start && t < word.end + 0.3, said = t >= word.start;
      const k = active ? ease.outBack(clamp((t - word.start) / 0.16)) : 0;
      if (active) highlight(ctx, x - 10, y0 + ri * lh - size * 0.44, word.ww + 20, size * 0.88, clamp((t - word.start) / 0.12), VP.hi, Math.round(word.start * 100));
      ctx.save(); ctx.translate(x + word.ww / 2, y0 + ri * lh - k * 6); ctx.scale(1 + k * 0.05, 1 + k * 0.05);
      ctx.textAlign = 'center';
      ctx.fillStyle = said ? VP.ink : 'rgba(29,26,23,0.32)';
      ctx.fillText(word.w, 0, 3);
      ctx.restore();
      x += word.ww + space;
    }
  });
  ctx.restore();
  return true;
}

// Closing line (the call to action) in the caption area.
export function outroText(ctx, text, q) {
  const cp = LAYOUT.caption, e = ease.outBack(clamp(q / 0.4));
  ctx.save(); ctx.globalAlpha = clamp(q / 0.25); ctx.translate(cp.x + cp.w / 2, cp.y + cp.h / 2); ctx.scale(e, e);
  let size = 60; ctx.font = FONT.head(size);
  while (ctx.measureText(text).width > CAPTION_SAFE_W && size > 30) { size -= 2; ctx.font = FONT.head(size); }
  const w = ctx.measureText(text).width;
  highlight(ctx, -w / 2 - 14, -size * 0.44, w + 28, size * 0.88, clamp((q - 0.3) / 0.4), VP.hi, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = VP.ink; ctx.fillText(text, 0, 3);
  ctx.restore();
}

// "SOURCE: …" credit, bottom-left of the painting (Vox cites everything).
export function sourceTag(ctx, text, k = 1) {
  if (!text || k <= 0) return;
  const PA = LAYOUT.paint;
  ctx.save(); ctx.globalAlpha = clamp(k * 3);
  ctx.font = FONT.monoLight(19); const s = 'SOURCE: ' + text.toUpperCase(), w = Math.min(PA.w - 40, ctx.measureText(s).width + 24);
  ctx.fillStyle = 'rgba(251,247,236,0.92)'; ctx.fillRect(PA.x + 14, PA.y + PA.h - 46, w, 32);
  ctx.fillStyle = VP.inkSoft; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, PA.x + 26, PA.y + PA.h - 29, PA.w - 64);
  ctx.restore();
}

export { groupLines } from '../../lib/captions.mjs';
