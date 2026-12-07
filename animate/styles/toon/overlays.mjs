// 2.5D STICKMAN CARTOON — what sits on top of the picture.
//   - captions: one or two words a beat, big rounded cartoon type, white with a thick ink
//     outline, popping in about 60% down the frame; the punch words (meta.punch) turn
//     yellow and kick bigger
//   - a small round channel badge (the logo) in the top-right corner
//   - a progress bar along the bottom with a little stickman running at its tip
//   - the source credit and the handle in small outlined type
// No frame, no chapter tags: the picture is the show.
import path from 'node:path';
import { createRequire } from 'node:module';
import { GlobalFonts } from '@napi-rs/canvas';
import { TAU, clamp, ease } from '../../lib/core.mjs';

export const W = 1080, H = 1920;
export const INK = '#1b1612', YELLOW = '#ffd43b', WHITE = '#ffffff';
export const FONT = { cap: s => `${s}px Luckiest`, round: (s, w = 700) => `${w} ${s}px Fredoka` };
const CAP_Y = 1430, CAP_W = 900; // the lower third: heads in a mid shot sit above it. Rick sets his words higher (y 1250–1350), but his heads are small; ours fill close-ups, so ours stay lower (meta.captionY moves them)

const require = createRequire(import.meta.url);
let fontsDone = false;
export function registerFonts() {
  if (fontsDone) return; fontsDone = true;
  const f = (pkg, file, name) => GlobalFonts.registerFromPath(path.join(path.dirname(require.resolve(pkg + '/package.json')), 'files', file), name);
  f('@fontsource/luckiest-guy', 'luckiest-guy-latin-400-normal.woff2', 'Luckiest');
  for (const w of [500, 600, 700]) f('@fontsource/fredoka', `fredoka-latin-${w}-normal.woff2`, 'Fredoka');
}

const norm = w => String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
// one or two words a beat (a long word stands alone; a pause > 0.35 s or a full stop ends a beat)
export function beatLines(words, meta = {}) {
  const max = meta.captionWords ?? 2, chars = meta.captionChars ?? 13, out = [];
  let cur = [];
  for (const w of words) {
    const len = cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length;
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (cur.length >= max || len > chars || gap > 0.35 || /[.!?…,;:]$/.test(cur[cur.length - 1].w))) { out.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) out.push(cur);
  return out;
}

export function makeLayout(meta = {}, words = []) {
  const punch = new Set();
  for (const p of [].concat(meta.punch || [])) {
    if (typeof p === 'number') words.forEach(w => Math.abs(w.start - p) < 0.05 && punch.add(w.start));
    else if (p instanceof RegExp) words.forEach(w => p.test(w.w) && punch.add(w.start));
    else if (p && typeof p === 'object') { const w = words.find(x => x.start >= (p.after ?? 0) && norm(x.w) === norm(p.word)); if (w) punch.add(w.start); }
    else if (p) words.forEach(w => norm(w.w) === norm(p) && punch.add(w.start));
  }
  const capY = meta.captionY ?? CAP_Y;

  function captions(ctx, lines, t) {
    const line = lines.findLast(l => t >= l[0].start - 0.06 && t < l[l.length - 1].end + 0.25) || null;
    if (!line) return false;
    const text = line.map(w => w.w.replace(/[,;:]$/, '')).join(' ').toUpperCase();
    const hot = line.some(w => punch.has(w.start));
    let size = hot ? 150 : 128; ctx.font = FONT.cap(size);
    while (ctx.measureText(text).width > CAP_W && size > 64) { size -= 4; ctx.font = FONT.cap(size); }
    const p = clamp((t - (line[0].start - 0.06)) / 0.14), k = ease.outBack(p), idx = lines.indexOf(line);
    const rot = (idx % 3 - 1) * 0.035;
    ctx.save(); ctx.translate(W / 2, capY); ctx.rotate(rot); ctx.scale(0.55 + 0.45 * k, 0.55 + 0.45 * k);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // a soft drop shadow, a thick ink outline, then the fill
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(text, 6, 14);
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 6);
    // word by word: the hot words in yellow
    const parts = line.map(w => ({ w: w.w.replace(/[,;:]$/, '').toUpperCase(), hot: punch.has(w.start) }));
    const sp = ctx.measureText(' ').width, total = ctx.measureText(text).width;
    let x = -total / 2; ctx.textAlign = 'left';
    for (const pt of parts) {
      ctx.fillStyle = pt.hot ? YELLOW : WHITE; ctx.fillText(pt.w, x, 6);
      // a glossy highlight across the top of the letters
      ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.rect(x, -size * 0.5, ctx.measureText(pt.w).width, size * 0.32); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.fillText(pt.w, x, 6); ctx.restore();
      x += ctx.measureText(pt.w).width + sp;
    }
    ctx.restore();
    return true;
  }

  function outroText(ctx, text, q) {
    const e = ease.outBack(clamp(q / 0.35));
    ctx.save(); ctx.globalAlpha = clamp(q / 0.2); ctx.translate(W / 2, capY); ctx.scale(e, e); ctx.rotate(-0.03);
    let size = 96; ctx.font = FONT.cap(size); const up = text.toUpperCase();
    while (ctx.measureText(up).width > CAP_W && size > 40) { size -= 3; ctx.font = FONT.cap(size); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = INK; ctx.strokeText(up, 0, 6);
    ctx.fillStyle = YELLOW; ctx.fillText(up, 0, 6);
    ctx.restore();
  }

  // the channel badge: the round logo with a white ring and an ink edge, a little bob
  function frameOver(ctx, logo, t = 0) {
    if (!logo) return;
    const r = 62, x = W - 96, y = 118 + Math.sin(t * 2.2) * 2.5;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(x + 4, y + 7, r + 8, 0, TAU); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, TAU); ctx.fill();
    ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.drawImage(logo, x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }

  function headerTag() { /* the toon style has no chapter tags */ }

  function sourceTag(ctx, text, k = 1) {
    if (!text) return;
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.font = FONT.round(26, 600); ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round';
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(text.toUpperCase(), 40, H - 70);
    ctx.fillStyle = WHITE; ctx.fillText(text.toUpperCase(), 40, H - 70);
    ctx.restore();
  }

  // the progress bar: a thick rounded track at the bottom, yellow fill, a stickman running at the tip
  function progress(ctx, k, t = 0, handle = '') {
    const x0 = 40, x1 = W - 40, y = H - 34, kk = clamp(k), xe = x0 + (x1 - x0) * kk;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    if (kk > 0.002) { ctx.strokeStyle = YELLOW; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xe, y); ctx.stroke(); }
    runner(ctx, xe, y - 8, t);
    if (handle) {
      ctx.font = FONT.round(26, 600); ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round';
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(handle, x1, y - 22); ctx.fillStyle = WHITE; ctx.fillText(handle, x1, y - 22);
    }
    ctx.restore();
  }

  return { captions, outroText, frameOver, headerTag, sourceTag, progress };
}

// a tiny stickman sprinting (feet at x, y)
export function runner(ctx, x, y, t, s = 0.9) {
  const ph = t * 16, sw = Math.sin(ph), lift = Math.abs(Math.cos(ph)) * 3;
  ctx.save(); ctx.translate(x, y - lift); ctx.scale(s, s);
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hip = [0, -20], sh = [3, -36];
  const leg = d => { ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(hip[0] + d * 8, hip[1] + 10 - Math.abs(d) * 2); ctx.lineTo(hip[0] + d * 12 - 2, 0); ctx.stroke(); };
  leg(sw); leg(-sw);
  ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(...sh); ctx.stroke();
  const arm = d => { ctx.beginPath(); ctx.moveTo(sh[0], sh[1] + 2); ctx.lineTo(sh[0] - d * 8, sh[1] + 10); ctx.lineTo(sh[0] - d * 4 + 6, sh[1] + 16); ctx.stroke(); };
  arm(sw); arm(-sw);
  ctx.fillStyle = WHITE; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(6, -48, 10, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(10, -49, 1.8, 2.6, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// "This is Philip." in the cartoon look: a yellow tag with an ink outline and a bouncing arrow down to them
export function nameCard(ctx, W2, x, y, name, sub, k) {
  const e = ease.outBack(clamp(k)), tx = clamp(x, 220, W2 - 220), ty = Math.max(170, y - 170);
  ctx.save(); ctx.globalAlpha *= clamp(k * 2);
  ctx.translate(tx, ty); ctx.scale(e, e); ctx.rotate(-0.04);
  ctx.font = FONT.cap(60); const nw = ctx.measureText(name.toUpperCase()).width; ctx.font = FONT.round(28, 600); const sw = sub ? ctx.measureText(sub.toUpperCase()).width : 0;
  const bw = Math.max(nw, sw) + 60, bh = sub ? 128 : 92;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-bw / 2 + 6, -bh / 2 + 9, bw, bh, 24); ctx.fill();
  ctx.fillStyle = YELLOW; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT.cap(60); ctx.fillText(name.toUpperCase(), 0, -bh / 2 + 52);
  if (sub) { ctx.font = FONT.round(28, 600); ctx.fillText(sub.toUpperCase(), 0, bh / 2 - 26); }
  // the arrow: a fat ink triangle under the tag, bobbing
  const bob = Math.sin(k * 12) * 4;
  ctx.fillStyle = YELLOW; ctx.beginPath(); ctx.moveTo(-18, bh / 2 + 8 + bob); ctx.lineTo(18, bh / 2 + 8 + bob); ctx.lineTo(0, bh / 2 + 36 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// the hook card: big outlined cartoon words, no band — the first line pops over the picture
export const HOOK_THEME = { font: s => `${s}px Luckiest`, fill: '#ffffff', accent: YELLOW, stroke: INK, strokeW: 0.2, band: 'rgba(0,0,0,0)', bandEdge: 'rgba(0,0,0,0)', chip: YELLOW, chipEdge: INK, label: INK };
