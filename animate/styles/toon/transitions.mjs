// 2.5D STICKMAN CARTOON — cartoon transitions (two pictures in, one out — the same shape as
// lib/transitions.mjs). Each has its own sound in index.mjs → TRANS_SFX.
import { TAU, clamp, ease } from '../../lib/core.mjs';
const INK = '#1b1612', YELLOW = '#ffd43b';

function burst(ctx, x, y, r, n, fill, rot = 0) { // a comic starburst
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, rr = i % 2 ? r * 0.62 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
}
function speedLines(ctx, W, H, k, seed = 1, dir = 1) {
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const y = ((i * 977 + seed * 131) % 1000) / 1000 * H, x = ((i * 613 + seed * 71) % 1000) / 1000 * W, L = 180 + (i % 5) * 90; ctx.lineWidth = 3 + (i % 3) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L * dir, y); ctx.stroke(); }
  ctx.restore();
}

export const TOON_TRANSITIONS = {
  // the new shot bounces in from small with a white flash ring (the default cut on a beat)
  pop: { dur: 0.24, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(A, 0, 0);
    const k = ease.outBack(e), z = 0.82 + 0.18 * k;
    ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.rotate((1 - k) * 0.05); ctx.translate(-W / 2, -H * 0.45);
    ctx.globalAlpha = clamp(e * 3); ctx.drawImage(B, 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = (1 - e) * 0.7; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } },
  // a comic POW burst fills the frame, the next shot is behind it
  boom: { keep: 0.3, dur: 0.42, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.5 ? A : B, 0, 0);
    const k = e < 0.5 ? ease.outBack(e * 2) : 1 - ease.inCubic((e - 0.5) * 2), r = Math.hypot(W, H) * 0.62 * k;
    if (r > 2) { burst(ctx, W / 2, H * 0.45, r, 14, YELLOW, e * 0.6); burst(ctx, W / 2, H * 0.45, r * 0.62, 10, '#ff7a2a', -e * 0.8); burst(ctx, W / 2, H * 0.45, r * 0.32, 8, '#ffffff', e); }
  } },
  // the old cartoon iris: a black circle closes on the old shot and opens on the new one
  circle: { keep: 0.45, dur: 0.6, draw(ctx, A, B, e, W, H) {
    const img = e < 0.5 ? A : B, k = e < 0.5 ? 1 - ease.inCubic(e * 2) : ease.outCubic((e - 0.5) * 2), R = Math.hypot(W, H) * 0.6 * k;
    ctx.fillStyle = '#0b0806'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 0.42, Math.max(0.1, R), 0, TAU); ctx.clip(); ctx.drawImage(img, 0, 0); ctx.restore();
    ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(W / 2, H * 0.42, Math.max(0.1, R), 0, TAU); ctx.stroke(); ctx.restore();
  } },
  // a sideways smack with speed lines: the new shot slams in from the right and wobbles
  smack: { dur: 0.3, draw(ctx, A, B, e, W, H) {
    const k = ease.outBack(e), x = (1 - k) * W;
    ctx.drawImage(A, -k * W * 0.35, 0);
    ctx.save(); ctx.translate(x, 0); ctx.drawImage(B, 0, 0); ctx.restore();
    speedLines(ctx, W, H, Math.sin(Math.PI * e) * 0.8, 3, -1);
  } },
  // the picture spins away like a slapstick hit and the new one lands
  spin: { dur: 0.36, draw(ctx, A, B, e, W, H) {
    const out = e < 0.5, k = out ? ease.inCubic(e * 2) : ease.outBack((e - 0.5) * 2), img = out ? A : B;
    ctx.fillStyle = YELLOW; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H * 0.45); const z = out ? 1 - k * 0.9 : 0.1 + 0.9 * k; ctx.rotate(out ? k * 2.4 : (1 - k) * -2.4); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45); ctx.drawImage(img, 0, 0); ctx.restore();
  } },
  // a hand-drawn ink scribble covers the frame and is wiped off the new shot
  scribble: { keep: 0.3, dur: 0.5, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.5 ? A : B, 0, 0);
    const k = e < 0.5 ? e * 2 : 1 - (e - 0.5) * 2, n = Math.ceil(k * 14);
    ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 170;
    ctx.beginPath(); for (let i = 0; i < n; i++) { const y = -80 + i * (H + 160) / 13, x0 = i % 2 ? W + 120 : -120; ctx[i ? 'lineTo' : 'moveTo'](x0, y); ctx.lineTo(W - x0, y + 60); } ctx.stroke(); ctx.restore();
  } },
};

// ---- Rick's Clips scene changes (measured: content/research/ricks-clips-style-spec.md) ----
// He almost never hard-cuts. His most common change is a short moving dissolve: both pictures
// slide the same way while they cross, so it reads as one camera flight. `glide` is that
// (0.3 s ≈ 9 frames). `whipblur` is his speed whip: a sideways rush with motion blur.
const smear = (ctx, img, x, n, step, a) => { // a cheap horizontal motion blur: n faint copies
  for (let i = 0; i < n; i++) { ctx.globalAlpha = a / n * (i ? 1 : 1.6); ctx.drawImage(img, x - i * step, 0); }
};
TOON_TRANSITIONS.glide = { dur: 0.3, draw(ctx, A, B, e, W, H) {
  const k = ease.inOut(e), d = W * 0.06;
  ctx.save(); ctx.drawImage(A, -k * d, 0);
  ctx.globalAlpha = k; ctx.translate(W / 2, H * 0.45); const z = 1.04 - 0.04 * k; ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45);
  ctx.drawImage(B, (1 - k) * d, 0); ctx.restore();
} };
TOON_TRANSITIONS.whipblur = { dur: 0.34, draw(ctx, A, B, e, W, H) {
  const k = ease.inOut(e), x = -k * W, blur = Math.sin(Math.PI * e) * 90;
  ctx.save(); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  smear(ctx, A, x, 6, -blur / 6, 1); smear(ctx, B, x + W, 6, -blur / 6, 1); ctx.restore();
} };

export const TOON_TRANS_SFX = {
  glide: { type: 'whoosh', gain: 0.16, lead: 0.08, pitch: 0.85 }, whipblur: { type: 'swish', gain: 0.38, pitch: 1.1 },
  pop: { type: 'pop', gain: 0.42, pitch: 1.1 }, boom: { type: 'boom', gain: 0.4, lead: 0.02 }, circle: { type: 'whoosh', gain: 0.3, lead: 0.1, pitch: 0.75 },
  smack: { type: 'slam', gain: 0.42, lead: 0.02 }, spin: { type: 'swish', gain: 0.5, pitch: 1.3 }, scribble: { type: 'scratch', gain: 0.4, lead: 0.05 },
};
