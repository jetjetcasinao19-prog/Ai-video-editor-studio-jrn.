// ---------- compositor: shots, transitions, captions, grade ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const WARP = window.WARP || null;
function warpMap(x, from, to) { const A = WARP.anchors; if (x <= A[0][from]) return x - A[0][from] + A[0][to]; for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1][from]) { const k = (x - A[i][from]) / (A[i + 1][from] - A[i][from]); return A[i][to] + k * (A[i + 1][to] - A[i][to]); } const L = A[A.length - 1]; return x - L[from] + L[to]; }
const toOld = t => WARP ? warpMap(t, 1, 0) : t, toNew = t => WARP ? warpMap(t, 0, 1) : t;
const DUR = WARP ? WARP.new_end + 0.6 : SHOTS[SHOTS.length - 1].end;
window.SHOT_SPANS = SHOTS.map((s, i) => [i === 0 ? 0 : toNew(s.start), i === SHOTS.length - 1 ? DUR : toNew(s.end)]);   // the first shot always starts at frame 0 (toNew(0) can be negative when the trimmed voice starts earlier)
const TOTAL_FRAMES = Math.round(DUR * FPS);
let GRADE_TMP = null, GLOW = null;

// grain tiles
const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

// captions: 1-3 word chunks
const CHUNKS = (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 2 || (cur.text + ' ' + w.w).length > 13 || /[.,?!]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .5 ? n.s : c.e + .25; });
  return ch;
})();
const BEATS = CHUNKS.map(c => c.s); // caption chunk onsets drive the camera's beat pulse
// caption style: all lowercase, no punctuation (hyphens become spaces; letters, digits and % stay)
const capText = s => s.toLowerCase().replace(/[-\u2013\u2014]/g, ' ').replace(/[^\p{L}\p{N}% ]/gu, '').replace(/\s+/g, ' ').trim();
// caption look (override in shots.js): CAPTION = { y, size, hi, emph: ['yellow', ...], emphCol, upper }
const CAP = Object.assign({ y: 1345, size: 78, hi: '#ffe14d', emph: [], emphCol: '#4dd2ff', upper: false, style: 'pop' }, window.CAPTION || {});
function drawCaption(ctx, t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  if (CAP.style === 'plain') {
    const k = clamp((t - c.s) / .1); const sc = .82 + .18 * backOut(k);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, CAP.y); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
    text(ctx, capText(c.text), 0, 0, 70, '#fff', '#111', 13, 'Poppins', 700);
    ctx.shadowColor = 'transparent'; text(ctx, capText(c.text), 0, 0, 70, '#fff', '#111', 0, 'Poppins', 700);
    ctx.restore(); return;
  }
  const ci = CHUNKS.indexOf(c), y = (typeof CAPTION_Y_AT === 'function' && CAPTION_Y_AT(t)) || CAP.y;
  const words = c.words.map(w => ({ w, s: CAP.upper ? capText(w.w).toUpperCase() : capText(w.w) })).filter(x => x.s);
  if (!words.length) return;
  const size = CAP.size * (words.reduce((a, x) => a + x.s.length, 0) > 11 ? .86 : 1);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `700 ${size}px Poppins`;
  const gap = size * .28, ws = words.map(x => ctx.measureText(x.s).width), total = ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const k = clamp((t - c.s) / .12), sc = .7 + .3 * backOut(k), tilt = (ci % 2 ? 1 : -1) * .035 * (1 - k * .6);
  ctx.translate(540, y); ctx.rotate(tilt); ctx.scale(sc, sc);
  let x = -total / 2;
  words.forEach((wd, i) => {
    const on = t >= wd.w.s && (i === words.length - 1 || t < words[i + 1].w.s);
    const em = CAP.emph.some(e => capText(e) === capText(wd.w.w)) || /\d/.test(wd.s);
    const kk = clamp((t - wd.w.s) / .1), bump = on ? 1 + .14 * (1 - Math.abs(kk * 2 - 1)) + .06 : 1;
    const cx = x + ws[i] / 2; ctx.save(); ctx.translate(cx, on ? -6 : 0); ctx.scale(bump, bump);
    const col = em ? CAP.emphCol : on ? CAP.hi : '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = size * .1;
    text(ctx, wd.s, 0, 0, size, col, '#0f0d12', size * .22, 'Poppins', 700);
    ctx.shadowColor = 'transparent'; text(ctx, wd.s, 0, 0, size, col, '#0f0d12', 0, 'Poppins', 700);
    ctx.restore(); x += ws[i] + gap;
  });
  ctx.restore();
}
function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore();
}
function blit(src, dx, blur) {
  // horizontal motion blur by averaging shifted copies
  const n = blur > 2 ? 9 : 1;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = dx + off; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - W, 0); if (x < 0) out.drawImage(src, x + W, 0); }
  out.restore();
}
// editing: every shot breathes (a slow push-in across the shot) and every hard cut lands with a small settle punch.
// Per reel: window.EDIT = { breathe: .03, cutPunch: .06 }; per shot: { breathe: 0, cutPunch: 0 }.
const ED = Object.assign({ breathe: .03, cutPunch: .06 }, window.EDIT || {});
// draw the shot buffer moved, zoomed and rolled about the frame centre, with horizontal smear (whips) or soft blur (zooms, spins)
function composite(dx, dy, zs, rot, hblur, soft) {
  const n = hblur > 2 ? 9 : 1, c = Math.cos(rot) * zs, sn = Math.sin(rot) * zs;
  out.save(); if (soft > 2) out.filter = `blur(${(soft / 10).toFixed(1)}px)`;
  for (let k = 0; k < n; k++) {
    const off = n > 1 ? (k / (n - 1) - .5) * hblur : 0; out.globalAlpha = 1 / (k + 1);
    out.setTransform(c, sn, -sn, c, 540 + dx + off, 960 + dy); out.drawImage(buf, -540, -960);
    if (dx + off > 0) out.drawImage(buf, -540 - W, -960); if (dx + off < 0) out.drawImage(buf, -540 + W, -960);
    if (dy > 0) out.drawImage(buf, -540, -960 - H); if (dy < 0) out.drawImage(buf, -540, -960 + H);
  }
  out.restore(); out.filter = 'none';
}
function renderFrame(f) {
  const tNew = f / FPS; const t = Math.min(toOld(tNew), SHOTS[SHOTS.length - 1].end - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  const WT = .2; // whip half-length (6 frames)
  out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  let dx = 0, blur = 0, done = false;
  // outgoing whip
  if (s.tr === 'whip' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT); dx = -p * 420; blur = p * 260; }
  const prev = SHOTS[i - 1];
  if (prev && prev.tr === 'whip' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT); dx = p * 420; blur = p * 260; }
  window.T_NEW = tNew; window.SHOT_T = t;
  const prevCut = !!(prev && (!prev.tr || prev.tr === 'cut'));
  RC = rickCam(i, t - s.start, s.end - s.start, tNew, s, prevCut, BEATS, s.breathe ?? ED.breathe, s.cutPunch ?? ED.cutPunch);
  renderShot(bctx, i, t);
  RC = RC0;
  // zoom / flash transitions
  let zs = 1, fl = 0;
  const ZT = .22;
  if (s.tr === 'zoom' && i < SHOTS.length - 1 && t > s.end - ZT) { const p = easeIn((t - (s.end - ZT)) / ZT); zs = 1 + p * .5; blur = Math.max(blur, p * 40); }
  if (prev && prev.tr === 'zoom' && t < s.start + ZT) { const p = 1 - easeOut((t - s.start) / ZT); zs = 1 - p * .25 + 0; blur = Math.max(blur, p * 40); zs = 1 + p * .35; }
  if (s.tr === 'flash' && i < SHOTS.length - 1 && t > s.end - .1) fl = (t - (s.end - .1)) / .1;
  // spin: a fast roll + zoom through the cut; whipUp: a vertical whip; smash: a white hit and a shake on the new shot
  let rot = 0, dy = 0, soft = 0;
  if (s.tr === 'spin' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT); rot = p * .28; zs = Math.max(zs, 1 + p * .55); soft = p * 45; }
  if (prev && prev.tr === 'spin' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT); rot = -p * .28; zs = Math.max(zs, 1 + p * .55); soft = Math.max(soft, p * 45); }
  if (s.tr === 'whipUp' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT); dy = -p * 760; soft = p * 50; }
  if (prev && prev.tr === 'whipUp' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT); dy = p * 760; soft = Math.max(soft, p * 50); }
  // shake: jitter plus blur on both sides of the cut
  if (s.tr === 'shake' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT), sh = shake(t, 46 * p, 4); dx += sh[0]; dy += sh[1]; soft = Math.max(soft, p * 35); zs = Math.max(zs, 1 + p * .08); }
  if (prev && prev.tr === 'shake' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT), sh = shake(t, 46 * p, 4); dx += sh[0]; dy += sh[1]; soft = Math.max(soft, p * 35); zs = Math.max(zs, 1 + p * .08); }
  if (s.tr === 'smash' && i < SHOTS.length - 1 && t > s.end - .05) fl = 1;
  if (prev && prev.tr === 'smash' && t < s.start + .3) { const k = (t - s.start) / .3, kf = clamp((t - s.start) / .14); fl = Math.max(fl, (1 - kf) * (1 - kf) * .9); const sh = shake(t, 26 * (1 - k), 3); dx += sh[0]; dy += sh[1]; }
  // shot life: slow push across the shot, and a settle punch on a plain cut
  const sk = clamp((t - s.start) / Math.max(.1, s.end - s.start));
  // (with the auto camera on, breathe and the cut punch live inside it instead, so the picture is never scaled as a bitmap)
  const rickOn = RICK.on && s.rick !== false;
  let life = rickOn ? 1 : 1 + (s.breathe ?? ED.breathe) * ease(sk);
  if (!rickOn && prevCut) life += (s.cutPunch ?? ED.cutPunch) * (1 - easeOut(clamp((t - s.start) / .24)));
  zs *= life;
  if (prev && prev.tr === 'flash' && t < s.start + .25) fl = Math.max(fl, 1 - (t - s.start) / .25);
  const gr = Object.assign({ sat: 1.12, contrast: 1.06, sepia: 0, bright: 1, warm: .05, glow: .24, vignette: .28 }, window.GRADE || {}, s.grade || {});
  const zoomTr = (s.tr === 'zoom' || (prev && prev.tr === 'zoom'));
  composite(dx, dy, zs, rot, zoomTr ? 0 : blur, Math.max(soft, zoomTr ? blur : 0));
  // colour grade in place (one filtered copy)
  if (!GRADE_TMP) { GRADE_TMP = document.createElement('canvas'); GRADE_TMP.width = W; GRADE_TMP.height = H; GLOW = document.createElement('canvas'); GLOW.width = W / 4; GLOW.height = H / 4; }
  const gt = GRADE_TMP.getContext('2d'); gt.globalCompositeOperation = 'copy'; gt.filter = `saturate(${gr.sat}) contrast(${gr.contrast}) sepia(${gr.sepia}) brightness(${gr.bright})`; gt.drawImage(canvas, 0, 0); gt.filter = 'none';
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalCompositeOperation = 'copy'; out.drawImage(GRADE_TMP, 0, 0); out.restore();
  // glow: bright parts bloom softly
  if (gr.glow > 0) { const gc = GLOW.getContext('2d'); gc.globalCompositeOperation = 'copy'; gc.filter = 'brightness(.55) contrast(2.4) blur(7px)'; gc.drawImage(canvas, 0, 0, W / 4, H / 4); gc.filter = 'none'; out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalCompositeOperation = 'lighter'; out.globalAlpha = gr.glow; out.drawImage(GLOW, 0, 0, W, H); out.restore(); }
  // grade: split tone (warm highlights, cool shadows) + vignette + grain
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  if (gr.warm) { out.globalCompositeOperation = 'soft-light'; const st = out.createLinearGradient(0, 0, 0, H); st.addColorStop(0, `rgba(255,190,110,${gr.warm * 2})`); st.addColorStop(1, `rgba(40,110,160,${gr.warm * 2})`); out.fillStyle = st; out.fillRect(0, 0, W, H); out.globalCompositeOperation = 'source-over'; }
  const g = out.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,5,20,${gr.vignette})`); out.fillStyle = g; out.fillRect(0, 0, W, H);
  if (fl > 0) { out.fillStyle = `rgba(255,255,255,${clamp(fl)})`; out.fillRect(0, 0, W, H); }
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = (gr.grain ?? .045); const grn = grains[((f % 4) + 4) % 4]; const pat = out.createPattern(grn, 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(-256, -256, W + 512, H + 512);
  out.restore();
  drawCaption(out, tNew);
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .97) => canvas.toDataURL('image/jpeg', q);
