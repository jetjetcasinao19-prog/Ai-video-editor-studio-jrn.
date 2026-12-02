// OTTOMAN VOX · CINEMA layout (meta.layout = 'cinema') — the picture fills the
// whole 1080×1920 frame (made for the 2.5D world: 3D sets, 2D characters), and
// the Vox graphics sit on top of it like a film's titles:
//   - a thin gold-and-ink illuminated frame with rumi corner ornaments
//   - a small chapter tag (number chip + title on a torn paper strip) top-left
//   - big captions low in the frame: cream words with a thick ink outline, the
//     spoken word on a yellow highlighter swipe (the Vox signature)
//   - a slim progress line along the bottom edge with a little galley sailing it
//   - the source credit and the channel handle in small mono type
import { TAU, clamp, ease, rng, lerp } from '../../lib/core.mjs';
import { fitSize, GAP } from '../../lib/retention.mjs';
import * as kit from '../ottoman/kit.mjs';
import { VP, FONT, tape, highlight } from './vox.mjs';

export const CINEMA = {
  W: 1080, H: 1920,
  paint: { x: 0, y: 0, w: 1080, h: 1920 },
  header: { x: 44, y: 70 },
  caption: { y: 1440, h: 220 },
};
export const CAPTION_SAFE_W = 860;

function corner(ctx, x, y, sx, sy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  ctx.strokeStyle = kit.P.gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 70); ctx.quadraticCurveTo(0, 0, 70, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, 54); ctx.quadraticCurveTo(14, 14, 54, 14); ctx.stroke();
  ctx.fillStyle = kit.P.goldLight; ctx.beginPath(); ctx.arc(14, 14, 7, 0, TAU); ctx.fill();
  for (const [a, b] of [[34, 0], [0, 34]]) { ctx.beginPath(); ctx.ellipse(a + 8, b + 8, 9, 4, a ? 0 : Math.PI / 2, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// the frame drawn over the picture every frame (cheap)
export function frameOver(ctx, logo = null) {
  const { W, H } = CINEMA;
  // soft top + bottom shading so the titles and captions read on any picture
  const gt = ctx.createLinearGradient(0, 0, 0, 260); gt.addColorStop(0, 'rgba(12,8,4,0.55)'); gt.addColorStop(1, 'rgba(12,8,4,0)');
  ctx.fillStyle = gt; ctx.fillRect(0, 0, W, 260);
  const gb = ctx.createLinearGradient(0, H - 640, 0, H); gb.addColorStop(0, 'rgba(12,8,4,0)'); gb.addColorStop(0.55, 'rgba(12,8,4,0.42)'); gb.addColorStop(1, 'rgba(12,8,4,0.7)');
  ctx.fillStyle = gb; ctx.fillRect(0, H - 640, W, 640);
  for (const [o, c, lw] of [[16, kit.P.gold, 3], [22, 'rgba(29,22,16,0.8)', 1.2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.strokeRect(o, o, W - 2 * o, H - 2 * o); }
  corner(ctx, 26, 26, 1, 1); corner(ctx, W - 26, 26, -1, 1); corner(ctx, 26, H - 26, 1, -1); corner(ctx, W - 26, H - 26, -1, -1);
  if (logo) channelSeal(ctx, logo);
}
// the channel logo top-right, a round seal with a gold ring (like the board layout's seal)
export const SEAL = { x: CINEMA.W - 112, y: 112, r: 64 };
export function channelSeal(ctx, logo) {
  const { x, y, r } = SEAL;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  ctx.fillStyle = kit.P.goldDark || kit.P.gold; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.drawImage(logo, x - r, y - r, 2 * r, 2 * r); ctx.restore();
  ctx.strokeStyle = kit.P.goldLight || kit.P.gold; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, TAU); ctx.stroke();
  ctx.restore();
}

// chapter tag, top-left, smaller than the board layout's
export function headerTag(ctx, num, text, k = 1) {
  const hd = CINEMA.header, e = ease.outBack(clamp(k / 0.6));
  ctx.save(); ctx.translate(hd.x, hd.y);
  ctx.save(); ctx.translate(40, 34); ctx.rotate(-0.04); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.fillStyle = VP.ink; ctx.beginPath(); ctx.roundRect(-38, -30, 76, 60, 8); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.font = FONT.mono(34); ctx.fillStyle = VP.hi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(num).padStart(2, '0'), 0, 2);
  ctx.restore();
  let size = 40; ctx.font = FONT.head(size); const T = text.toUpperCase();
  while (ctx.measureText(T).width > 620 && size > 22) { size -= 2; ctx.font = FONT.head(size); }
  const tw = ctx.measureText(T).width, sx = 92;
  ctx.save(); ctx.translate(sx + (1 - e) * 30, 34); ctx.rotate(0.01);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  const R = rng(text.length * 7 + 3);
  ctx.beginPath(); ctx.moveTo(0, -32); for (let i = 1; i <= 14; i++) ctx.lineTo(i * (tw + 40) / 14, -32 + (R() - 0.5) * 5);
  ctx.lineTo(tw + 46, 0); ctx.lineTo(tw + 40, 32); for (let i = 13; i >= 0; i--) ctx.lineTo(i * (tw + 40) / 14, 32 + (R() - 0.5) * 5);
  ctx.closePath(); ctx.fillStyle = VP.cream; ctx.fill(); ctx.shadowColor = 'transparent';
  highlight(ctx, 12, -size * 0.36, tw + 16, size * 0.74, clamp((k - 0.25) / 0.35), VP.hi, text.length, 'source-over');
  ctx.fillStyle = VP.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(T, 20, 2);
  ctx.restore();
  tape(ctx, sx + 2, 8, 70, -0.7);
  ctx.restore();
}

// big captions with an ink outline over the picture; the spoken word on a highlighter
export function captions(ctx, lines, t) {
  const cp = CINEMA.caption;
  const line = lines.findLast(l => t >= l[0].start - 0.15 && t < l[l.length - 1].end + 0.35) || null;
  if (!line) return false;
  const font = s => FONT.head(s);
  const size = fitSize(ctx, line.map(w => w.w), font, CAPTION_SAFE_W, 92, 62);
  const space = size * GAP, rows = [[]]; let w = 0;
  for (const word of line) { const ww = ctx.measureText(word.w).width; if (w + ww > CAPTION_SAFE_W + 0.5 && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push({ ...word, ww }); w += ww + space; }
  const lh = size * 1.14, y0 = cp.y + cp.h / 2 - (rows.length - 1) * lh / 2;
  const fadeIn = clamp((t - (line[0].start - 0.15)) / 0.12), cur = line.findLast(x => t >= x.start);
  ctx.save(); ctx.textBaseline = 'middle'; ctx.globalAlpha = fadeIn; ctx.lineJoin = 'round';
  rows.forEach((row, ri) => {
    const total = row.reduce((s, x) => s + x.ww, 0) + space * (row.length - 1);
    let x = CINEMA.W / 2 - total / 2;
    for (const word of row) {
      const active = cur && word.start === cur.start && t < word.end + 0.3, said = t >= word.start;
      const k = active ? ease.outBack(clamp((t - word.start) / 0.16)) : 0;
      if (active) highlight(ctx, x - 12, y0 + ri * lh - size * 0.46, word.ww + 24, size * 0.92, clamp((t - word.start) / 0.12), VP.hi, Math.round(word.start * 100), 'source-over');
      ctx.save(); ctx.translate(x + word.ww / 2, y0 + ri * lh - k * 8); ctx.scale(1 + k * 0.06, 1 + k * 0.06); ctx.textAlign = 'center';
      if (!active) { ctx.lineWidth = size * 0.16; ctx.strokeStyle = 'rgba(18,12,6,0.92)'; ctx.strokeText(word.w, 0, 3); }
      ctx.fillStyle = active ? VP.ink : said ? VP.cream : 'rgba(251,247,236,0.55)';
      ctx.fillText(word.w, 0, 3);
      ctx.restore();
      x += word.ww + space;
    }
  });
  ctx.restore();
  return true;
}

export function outroText(ctx, text, q) {
  const cp = CINEMA.caption, e = ease.outBack(clamp(q / 0.4));
  ctx.save(); ctx.globalAlpha = clamp(q / 0.25); ctx.translate(CINEMA.W / 2, cp.y + cp.h / 2); ctx.scale(e, e);
  let size = 62; ctx.font = FONT.head(size);
  while (ctx.measureText(text).width > CAPTION_SAFE_W && size > 30) { size -= 2; ctx.font = FONT.head(size); }
  const w = ctx.measureText(text).width;
  highlight(ctx, -w / 2 - 14, -size * 0.46, w + 28, size * 0.92, clamp((q - 0.3) / 0.4), VP.hi, 5, 'source-over');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = VP.ink; ctx.fillText(text, 0, 3);
  ctx.restore();
}

// progress: a slim line along the bottom edge, a galley sailing it; the handle above
export function progress(ctx, k, t = 0, handle = '') {
  const { W, H } = CINEMA, y = H - 58, x0 = 70, x1 = W - 70;
  k = clamp(k);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(251,247,236,0.35)'; ctx.lineWidth = 4; ctx.setLineDash([2, 10]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = VP.hi; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, k), y); ctx.stroke();
  ctx.translate(lerp(x0, x1, k), y - 8 + Math.sin(t * 4) * 2); ctx.rotate(Math.sin(t * 3) * 0.05); ctx.scale(0.17, 0.17); kit.galley(ctx, 0, 0, 1, t);
  ctx.restore();
  if (handle) { ctx.save(); ctx.font = FONT.mono(24); ctx.fillStyle = 'rgba(251,247,236,0.8)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(handle, W / 2, y - 44); ctx.restore(); }
}

export function sourceTag(ctx, text, k = 1) {
  if (!text || k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 3);
  ctx.font = FONT.monoLight(19); const s = 'SOURCE: ' + text.toUpperCase(), w = Math.min(980, ctx.measureText(s).width + 24);
  ctx.fillStyle = 'rgba(251,247,236,0.88)'; ctx.fillRect(50, CINEMA.caption.y - 70, w, 32);
  ctx.fillStyle = VP.inkSoft; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, 62, CINEMA.caption.y - 53, 960);
  ctx.restore();
}
