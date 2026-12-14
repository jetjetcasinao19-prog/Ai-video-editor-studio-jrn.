// OTTOMAN VOX — Ottoman miniature painting, explained the way Vox explains.
// The figures and props are the Ottoman kit's 2D miniatures (styles/ottoman);
// this renderer shows them on a Vox research board: paper cutouts, halftone
// archive prints, highlighter, red marker, real maps with routes, charts,
// counters, parallax camera moves, chapter tags and highlighted captions.
// Read styles/ottomanvox/STYLE.md first.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { GlobalFonts, loadImage, createCanvas } from '@napi-rs/canvas';
import { TAU, clamp, ease, lerp, rng } from '../../lib/core.mjs';
import * as kit from '../ottoman/kit.mjs';
import { registerFonts as registerOttomanFonts } from '../ottoman/index.mjs';
import * as vox from './vox.mjs';
import * as broll from './broll.mjs';
import { VP, FONT } from './vox.mjs';
import * as w3 from './world3d.mjs';
import { SETS, TEX, mosqueLamp, cypress, house, mosque, galley, table, flask, bed } from './sets3d.mjs';
import { perform, POSES } from './actor.mjs';
import * as cin from './cinema.mjs';
import { LAYOUT, staticPage, crumple, headerTag, captions, groupLines, progress, outroText, sourceTag } from './page.mjs';
import { hookCard, hookUntil } from '../../lib/retention.mjs';
import { createFlow } from './flow.mjs';
import { createFinish } from '../../lib/finish.mjs';
import { TRANSITIONS } from '../../lib/transitions.mjs';
import { makeFx } from '../../lib/fx.mjs';
import { freezeAt, impacts, applyShake, freezeLabel, FREEZE_FILTER, expandShots } from '../../lib/stage.mjs';

// Hook card: the Vox look — cream words on an ink band, the accent word in
// highlighter yellow, a gold edge (Ottoman).
export const HOOK_THEME = { font: s => `900 ${s}px Franklin`, fill: '#fbf7ec', accent: '#ffd43b', stroke: '#1d1a17', band: '#1d1a17', bandEdge: '#c9a227', label: '#1d1a17' };

const require = createRequire(import.meta.url);
export function registerFonts() {
  registerOttomanFonts();
  const f = (pkg, file, name) => GlobalFonts.registerFromPath(path.join(path.dirname(require.resolve(pkg + '/package.json')), 'files', file), name);
  for (const w of [700, 800, 900]) f('@fontsource/libre-franklin', `libre-franklin-latin-${w}-normal.woff2`, 'Franklin');
  f('@fontsource/libre-franklin', 'libre-franklin-latin-500-italic.woff2', 'FranklinItalic');
  f('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2', 'PlexMono');
  f('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-700-normal.woff2', 'PlexMono');
  f('@fontsource/archivo-black', 'archivo-black-latin-400-normal.woff2', 'ArchivoBlack');
  f('@fontsource/caveat', 'caveat-latin-700-normal.woff2', 'Caveat');
}

// ---- transitions of this style (two pictures in, one out — same shape as lib/transitions.mjs) ----
export const OWN_TRANSITIONS = {
  // the next sheet slides in over the desk from the right, casting a shadow
  slide: { dur: 0.42, draw(ctx, A, B, e, W, H) {
    const k = ease.outCubic(e);
    ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#1d1a17'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.translate(W * (1 - k), 0); ctx.rotate((1 - k) * 0.05);
    ctx.shadowColor = 'rgba(30,18,6,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetX = -10; ctx.drawImage(B, 0, 0); ctx.restore();
  } },
  // the camera pans across the board to the next picture
  push: { dur: 0.38, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e);
    for (const [img, x0] of [[A, -k * W], [B, (1 - k) * W]]) {
      ctx.drawImage(img, x0, 0);
      ctx.save(); ctx.globalAlpha = 0.22 * Math.sin(Math.PI * e); ctx.drawImage(img, x0 + 26, 0); ctx.drawImage(img, x0 - 26, 0); ctx.restore();
    }
  } },
  // a fat highlighter stroke sweeps across and leaves the next picture behind it
  swipe: { dur: 0.5, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e), bw = 230, x = -bw + (W + bw * 2) * k;
    ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, x - bw / 2), H); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(x, H / 2); ctx.rotate(0.06);
    ctx.fillStyle = VP.hi; ctx.beginPath(); ctx.moveTo(-bw / 2, -H); for (let i = 0; i <= 20; i++) ctx.lineTo(-bw / 2 + Math.sin(i * 1.7) * 8, -H + i * H / 10); ctx.lineTo(bw / 2, H); for (let i = 20; i >= 0; i--) ctx.lineTo(bw / 2 + Math.sin(i * 2.3) * 8, -H + i * H / 10); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.strokeStyle = VP.hiDeep; ctx.lineWidth = 6; for (const f of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(bw * f, -H); ctx.lineTo(bw * f, H); ctx.stroke(); }
    ctx.restore();
  } },
  // ---- fast hook cuts (0.2–0.4 s): for B-roll montages, a new picture every 0.5–0.8 s ----
  // the next shot slams in from close up with a zoom blur, the old one is knocked back
  slam: { dur: 0.26, draw(ctx, A, B, e, W, H) {
    const k = ease.outCubic(e), s = lerp(1.6, 1, k);
    ctx.drawImage(A, 0, 0); ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = VP.ink; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(e * 4);
    for (let i = 3; i >= 0; i--) { ctx.save(); ctx.globalAlpha *= i ? 0.16 * (1 - k) : 1; const z = s * (1 + i * 0.06 * (1 - k)); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.drawImage(B, 0, 0); ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.abs(e - 0.8) * 6) * 0.5; ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } },
  // a hard cut hidden in a gold-white flash frame and a burst of warm light
  flashcut: { dur: 0.22, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.4 ? A : B, 0, 0);
    const f = e < 0.4 ? ease.inCubic(e / 0.4) : 1 - ease.outCubic((e - 0.4) / 0.6);
    broll.leak(ctx, W, H, e, 0, { dur: 1, from: 'right', strength: 0.9 });
    ctx.save(); ctx.globalAlpha = f * 0.92; ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } },
  // the next picture is tossed onto the pile like a print, then the camera pushes into it
  stack: { dur: 0.34, draw(ctx, A, B, e, W, H) {
    const k = ease.outBack(clamp(e / 0.75)), push = ease.inOut(clamp((e - 0.6) / 0.4)), s = lerp(0.84, 1, push);
    ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.25 * clamp(e * 2); ctx.fillStyle = VP.ink; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.translate(W / 2 + (1 - k) * W * 0.7, H / 2 + (1 - k) * H * 0.5); ctx.rotate((1 - k) * 0.5 + (1 - push) * 0.035); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(30,18,6,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 18;
    ctx.fillStyle = VP.cream; ctx.fillRect(-W / 2 - 16, -H / 2 - 16, W + 32, H + 32); ctx.shadowColor = 'transparent';
    ctx.drawImage(B, -W / 2, -H / 2); ctx.restore();
  } },
  // a warm film light-leak washes across; the next shot is under it when it clears
  leak: { dur: 0.42, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.globalAlpha = ease.inOut(clamp((e - 0.3) / 0.4)); ctx.drawImage(B, 0, 0); ctx.restore();
    broll.leak(ctx, W, H, e, 0, { dur: 1, from: 'left', strength: 1.0 });
  } },
  // the two shots flicker against each other three times (a nervous cut)
  strobe: { dur: 0.3, draw(ctx, A, B, e, W, H) {
    const step = Math.floor(e * 7), showB = step % 2 === 1 || e > 0.8;
    ctx.drawImage(showB ? B : A, (step % 3 - 1) * 10 * (1 - e), 0);
    if (step % 2 === 0 && e < 0.8) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  } },
  // the projector slips: the picture rolls up the gate, a black frame line, the next frame
  filmroll: { dur: 0.34, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e), bar = 46, y = -k * (H + bar), side = 70;
    ctx.fillStyle = '#16120e'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'sepia(0.5) contrast(1.1)';
    for (const [img, yy] of [[A, y], [B, y + H + bar]]) { ctx.drawImage(img, 0, yy); ctx.globalAlpha = 0.25 * Math.sin(Math.PI * e); ctx.drawImage(img, 0, yy - 40); ctx.drawImage(img, 0, yy + 40); ctx.globalAlpha = 1; }
    ctx.restore();
    ctx.fillStyle = '#16120e'; ctx.fillRect(0, 0, side * Math.sin(Math.PI * e), H); ctx.fillRect(W - side * Math.sin(Math.PI * e), 0, side, H);
  } },
  // a vertical whip pan: the board flies up and the next picture comes from below
  whipup: { dur: 0.3, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e), blur = Math.sin(Math.PI * e) * 240;
    for (const [img, y0] of [[A, -k * H], [B, (1 - k) * H]]) {
      ctx.drawImage(img, 0, y0);
      ctx.save(); for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.15; ctx.drawImage(img, 0, y0 + (i / 5 - 0.5) * blur); } ctx.restore();
    }
  } },
  // ---- cinematic joins for the 2.5D world (meta.layout = 'cinema'): few hard cuts, the camera keeps moving ----
  // a soft cross-dissolve; the new shot drifts in a touch larger
  dissolve: { dur: 0.6, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e); ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, H / 2); ctx.scale(1.04 - 0.04 * k, 1.04 - 0.04 * k); ctx.translate(-W / 2, -H / 2); ctx.drawImage(B, 0, 0); ctx.restore();
  } },
  // dip through a warm dark (a scene/time change)
  dip: { dur: 0.7, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.5 ? A : B, 0, 0);
    ctx.save(); ctx.globalAlpha = 1 - Math.abs(e * 2 - 1); ctx.fillStyle = '#120a05'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } },
  // a rack focus: the old shot blurs away, the new one comes into focus
  focus: { dur: 0.6, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e);
    ctx.save(); ctx.filter = `blur(${k * 18}px)`; ctx.drawImage(A, 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; ctx.filter = `blur(${(1 - k) * 18}px)`; ctx.drawImage(B, 0, 0); ctx.restore();
  } },
  // a bright warm light sweeps across like the sun through a window
  lightwipe: { dur: 0.55, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e); ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.globalAlpha = clamp((k - 0.35) / 0.3); ctx.drawImage(B, 0, 0); ctx.restore();
    const x = lerp(-W * 0.6, W * 1.6, k), g = ctx.createLinearGradient(x - 360, 0, x + 360, 0);
    g.addColorStop(0, 'rgba(255,236,190,0)'); g.addColorStop(0.5, `rgba(255,240,205,${0.85 * Math.sin(Math.PI * e)})`); g.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  } },
  // a gold Ottoman seal stamps the plate; the next picture opens out of it
  seal: { dur: 0.42, draw(ctx, A, B, e, W, H) {
    const cx = W / 2, cy = H * 0.62, land = ease.outBack(clamp(e / 0.35)), open = ease.inCubic(clamp((e - 0.4) / 0.6));
    ctx.drawImage(A, 0, 0);
    const r = lerp(150, Math.hypot(W, H) * 0.62, open);
    ctx.save(); lobedCircle(ctx, cx, cy, r, 12); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); const s = lerp(1.8, 1, land) * (1 + open * 6); ctx.scale(s, s); ctx.globalAlpha = 1 - open;
    lobedCircle(ctx, 0, 0, 150, 12); ctx.lineWidth = 16; ctx.strokeStyle = kit.P.gold; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = VP.ink; ctx.stroke();
    if (open < 0.05) { ctx.globalAlpha = clamp(e / 0.2); kit.seal(ctx, 0, 0, 120, '• '.repeat(12), '', 1, kit.P.verm); }
    ctx.restore();
  } },
  // ---- CINEMA 2 transitions: every one of them is a camera or a material, never a plain wipe ----
  // a horizontal whip pan with heavy motion blur: the world streaks past and lands on the next shot
  whippan: { dur: 0.32, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e), blur = Math.sin(Math.PI * e) * 420;
    for (const [img, x0] of [[A, -k * W], [B, (1 - k) * W]]) {
      ctx.drawImage(img, x0, 0);
      ctx.save(); for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.13; ctx.drawImage(img, x0 + (i / 7 - 0.5) * blur, 0); } ctx.restore();
    }
  } },
  // the camera flies INTO the middle of the old shot and out of the new one
  zoomthrough: { dur: 0.45, draw(ctx, A, B, e, W, H) {
    const out = e < 0.5, k = out ? ease.inCubic(e * 2) : ease.outCubic((e - 0.5) * 2), img = out ? A : B, z = out ? 1 + k * 2.4 : 3.4 - k * 2.4;
    for (let i = 4; i >= 0; i--) { ctx.save(); ctx.globalAlpha = i ? 0.14 * Math.sin(Math.PI * e) : 1; const zz = z * (1 + i * 0.05 * Math.sin(Math.PI * e)); ctx.translate(W / 2, H * 0.45); ctx.scale(zz, zz); ctx.translate(-W / 2, -H * 0.45); ctx.drawImage(img, 0, 0); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.abs(e - 0.5) * 5) * 0.6; ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } },
  // the next shot opens inside an Ottoman pointed arch (an ogee doorway) that grows to fill the frame
  archiris: { keep: 0.42, dur: 0.55, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e), s = lerp(0.02, 2.4, k), cx = W / 2, by = H * 0.78;
    ctx.drawImage(A, 0, 0);
    const arch = c => { const w2 = 260 * s, h = 700 * s; c.beginPath(); c.moveTo(cx - w2, by + 400 * s); c.lineTo(cx - w2, by - h * 0.55); c.bezierCurveTo(cx - w2, by - h * 0.9, cx - w2 * 0.3, by - h * 0.92, cx, by - h * 1.12); c.bezierCurveTo(cx + w2 * 0.3, by - h * 0.92, cx + w2, by - h * 0.9, cx + w2, by - h * 0.55); c.lineTo(cx + w2, by + 400 * s); c.closePath(); };
    ctx.save(); arch(ctx); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    ctx.save(); arch(ctx); ctx.lineWidth = 18 * Math.min(1, s); ctx.strokeStyle = kit.P.gold; ctx.stroke(); ctx.lineWidth = 5 * Math.min(1, s); ctx.strokeStyle = VP.ink; ctx.stroke(); ctx.restore();
  } },
  // Ottoman cloud bands (the miniature painters' "cintamani" clouds) roll across and carry the next shot in
  cloudwipe: { keep: 0.5, dur: 0.6, draw(ctx, A, B, e, W, H) {
    const k = ease.inOut(e), x = lerp(-W * 0.9, W * 1.9, k);
    ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, x - W * 0.35), H); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    const R = rng(7);
    for (let i = 0; i < 14; i++) { const cx = x - W * 0.35 + (R() - 0.3) * W * 0.7, cy = R() * H, sc = 2.6 + R() * 2.4; kit.cloud(ctx, cx, cy, sc, i, '#fbf3dc', kit.P.lapis); }
  } },
  // an ink drop lands and spreads; the next shot is inside the blot
  inkwash: { dur: 0.55, draw(ctx, A, B, e, W, H) {
    const k = ease.inCubic(e), r = lerp(10, Math.hypot(W, H) * 0.75, k), cx = W * 0.5, cy = H * 0.46;
    ctx.drawImage(A, 0, 0);
    const blot = (c, rr) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, wob = 1 + 0.12 * Math.sin(a * 5 + 1) + 0.08 * Math.sin(a * 9 + 2) + 0.05 * Math.sin(a * 17); const px = cx + Math.cos(a) * rr * wob, py = cy + Math.sin(a) * rr * wob; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
    ctx.save(); blot(ctx, r * 1.06); ctx.fillStyle = '#1d1610'; ctx.fill(); ctx.restore();
    ctx.save(); blot(ctx, r); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
  } },
  // a gust of smoke (cannon, fire, a battlefield) fills the frame and clears on the next shot
  smoke: { keep: 0.5, dur: 0.7, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.5 ? A : B, 0, 0);
    const dens = Math.sin(Math.PI * e), R = rng(19);
    ctx.save();
    for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, rr = (160 + R() * 260) * (0.6 + dens * 0.8), g = ctx.createRadialGradient(x, y, 0, x, y, rr), c = 90 + Math.round(R() * 60);
      g.addColorStop(0, `rgba(${c},${c - 6},${c - 12},${0.85 * dens})`); g.addColorStop(1, `rgba(${c},${c - 6},${c - 12},0)`); ctx.fillStyle = g; ctx.fillRect(x - rr + (e - 0.5) * 120, y - rr - e * 80, rr * 2, rr * 2); }
    ctx.restore();
  } },
  // palace curtains swing shut on the old shot and open on the new one
  curtain: { keep: 0.6, dur: 0.75, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.5 ? A : B, 0, 0);
    const k = e < 0.5 ? ease.inOut(e * 2) : 1 - ease.inOut((e - 0.5) * 2), cw = W / 2 * k + 20;
    for (const side of [-1, 1]) {
      ctx.save(); const x0 = side < 0 ? 0 : W - cw;
      const g = ctx.createLinearGradient(x0, 0, x0 + cw, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#6e1a10' : '#a8301c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + cw, 0); for (let y = 0; y <= H; y += 60) ctx.lineTo((side < 0 ? x0 + cw : x0) + Math.sin(y * 0.02 + e * 6) * 14 * side, y); ctx.lineTo(side < 0 ? x0 : x0 + cw, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = kit.P.gold; ctx.fillRect(side < 0 ? x0 + cw - 16 : x0, 0, 16, H); ctx.restore();
    }
    ctx.fillStyle = kit.P.goldDark; ctx.fillRect(0, 0, W, 46);
  } },
  // an anamorphic lens flare sweeps through and whites out the cut
  flare: { dur: 0.45, draw(ctx, A, B, e, W, H) {
    ctx.drawImage(e < 0.5 ? A : B, 0, 0);
    const k = Math.sin(Math.PI * e), y = H * lerp(0.35, 0.5, e), x = lerp(-W * 0.2, W * 1.2, e);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,180,100,0)'); g.addColorStop(clamp(x / W, 0.01, 0.99), `rgba(255,230,190,${k})`); g.addColorStop(1, 'rgba(255,180,100,0)');
    ctx.fillStyle = g; ctx.fillRect(0, y - 6 - 40 * k, W, 12 + 80 * k);
    const r = ctx.createRadialGradient(x, y, 0, x, y, 500 * k + 1); r.addColorStop(0, `rgba(255,240,210,${0.9 * k})`); r.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } },
};
const OTTOMAN_OWN = ['iris', 'wipe', 'unroll', 'flash'];
const TRANS = 0.42;
export const DEFAULT_TRANS = 'slide';
const CINEMA_TRANS = 'dissolve';
export const TRANS_SFX = {
  slide: { type: 'swish', gain: 0.45 }, push: { type: 'whoosh', gain: 0.4, lead: 0.05 }, swipe: { type: 'marker', gain: 0.4 },
  iris: { type: 'whoosh', gain: 0.3, lead: 0.1, pitch: 0.7 }, wipe: { type: 'slide', gain: 0.4 }, unroll: { type: 'paper', gain: 0.5 }, flash: { type: 'sparkle', gain: 0.5 },
  slam: { type: 'slam', gain: 0.38, lead: 0.02 }, flashcut: { type: 'snap', gain: 0.4 }, stack: { type: 'swish', gain: 0.45, pitch: 1.15 },
  leak: { type: 'whoosh', gain: 0.32, lead: 0.08, pitch: 1.25 }, strobe: { type: 'static', gain: 0.25 }, filmroll: { type: 'clack', gain: 0.4 },
  whipup: { type: 'whoosh', gain: 0.42, lead: 0.06, pitch: 1.1 }, seal: { type: 'stamp', gain: 0.42, lead: -0.08 },
  dissolve: { type: 'whoosh', gain: 0.18, lead: 0.1, pitch: 0.8 }, dip: { type: 'reverse', gain: 0.2, lead: 0.2 }, focus: { type: 'whoosh', gain: 0.16, pitch: 0.7 }, lightwipe: { type: 'sparkle', gain: 0.3, lead: 0.05 },
  whippan: { type: 'whoosh', gain: 0.5, lead: 0.08, pitch: 1.25 }, zoomthrough: { type: 'zoom', gain: 0.45, lead: 0.1 }, archiris: { type: 'chime', gain: 0.3, lead: 0.05 },
  cloudwipe: { type: 'airy', gain: 0.4, lead: 0.15 }, inkwash: { type: 'drip', gain: 0.45, lead: 0.02 }, smoke: { type: 'gust', gain: 0.45, lead: 0.2 },
  curtain: { type: 'cloth', gain: 0.5, lead: 0.1 }, flare: { type: 'shimmer', gain: 0.35, lead: 0.1 },
};

// ---- the hook's energy layer (meta.hookFx, on by default in this style) ----
// For the first seconds — the hook card, then the first beats — the plate
// never sits still: a small zoom punch on every spoken word, a colour-split
// kick and a warm light-leak on every cut. Turn it off with meta.hookFx = false,
// or tune it: meta.hookFx = { until: 4, punch: 0.035, split: 12, leak: 0.55 }.
export function hookWindow(meta, words) {
  if (meta.hookFx === false) return 0;
  const o = meta.hookFx || {};
  if (o.until) return o.until;
  const end = meta.hook ? hookUntil(meta.hook, words) : 1.8;
  return clamp(end + 1.4, 3, 5);
}
// ---- automatic hook montage (meta.hookMontage, on by default) ----
// A story whose first 3 s hold fewer than 3 cuts (every short made before the
// hook upgrade) gets B-roll cuts on its spoken words: the opening picture
// comes back as archive film, a close-up, a halftone print, under a
// magnifying glass — joined by the fast hook cuts. The story keeps its own
// timing (each piece draws the same scene, `u` runs on). A hand-made montage
// (shots: [...]) is never touched. meta.hookMontage = false turns it off.
const AUTO_TREAT = ['film', 'close', 'print', 'lens', 'none'];
const AUTO_TRANS = ['flashcut', 'slam', 'stack', 'whipup', 'leak'];
export function prepare(scenes, words, meta) {
  if (meta.hookFx === false || meta.hookMontage === false || !scenes.length) return scenes;
  const WIN = 3.0, have = scenes.filter(s => s.start > 0 && s.start <= WIN).length;
  if (have >= 3) return scenes;
  const starts = scenes.map(s => s.start), cuts = [];
  for (const w of words) {
    const c = +(w.start - 0.08).toFixed(3);
    if (c < 0.35 || c > WIN - 0.2) continue;
    if (starts.some(s => Math.abs(s - c) < 0.45) || (cuts.length && c - cuts[cuts.length - 1] < 0.5)) continue;
    cuts.push(c);
    if (have + cuts.length >= 4) break;
  }
  if (!cuts.length) return scenes;
  const out = []; let n = 0;
  scenes.forEach((sc, i) => {
    const end = i + 1 < scenes.length ? scenes[i + 1].start : meta.duration;
    const mine = cuts.filter(c => c > sc.start && c < end - 0.3);
    if (!mine.length) return out.push(sc);
    const origin = sc.origin ?? sc.start;
    out.push({ ...sc, origin });
    for (const c of mine) { out.push({ ...sc, start: c, origin, trans: AUTO_TRANS[n % AUTO_TRANS.length], transDur: undefined, treat: AUTO_TREAT[n % AUTO_TREAT.length], auto: true }); n++; }
  });
  return out;
}

// The hook's sounds, added by themselves: a reverse swell into the first cut
// after the hook card and a soft trailer hit on it (unless the story has its
// own sound there). Called by the engine (style.autoSfx).
export function autoSfx(project, own = []) {
  const { meta, story, words } = project;
  if (meta.autoSfx === false) return [];
  const busy = (a, b) => own.some(x => x.t >= a && x.t <= b && x.type !== 'marker');
  const out = [];
  // CINEMA 2 word punches: a light trailer hit under each punched word
  for (const t of punchTimes(meta, words)) if (!busy(t - 0.12, t + 0.12)) out.push({ t, type: 'hit', gain: meta.punchGain ?? 0.22, auto: true });
  if (meta.hookFx === false || !meta.hook) return out;
  const end = hookUntil(meta.hook, words), cut = story.scenes.find(s => s.start >= end - 0.4 && s.start > 0.8);
  if (!cut) return out;
  if (!busy(cut.start - 0.15, cut.start + 0.15)) out.push({ t: cut.start, type: 'hit', gain: 0.38, auto: true });
  if (!busy(cut.start - 1.1, cut.start - 0.3) && cut.start > 1) out.push({ t: cut.start - 0.95, type: 'reverse', gain: 0.24, auto: true });
  return out;
}

// meta.punch: the words that land hardest (a number, a name, the twist) — each gets a quick zoom kick on
// the picture and a light hit underneath. Entries: 'word' (every time it is said, punctuation ignored),
// a RegExp, a time in seconds, or { word, after } (the first time it is said after `after` seconds).
export function punchTimes(meta, words = []) {
  const norm = w => String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
  const out = [];
  for (const p of [].concat(meta.punch || [])) {
    if (typeof p === 'number') out.push(p);
    else if (p instanceof RegExp) words.forEach(w => p.test(w.w) && out.push(w.start));
    else if (p && typeof p === 'object') { const w = words.find(x => x.start >= (p.after ?? 0) && norm(x.w) === norm(p.word)); if (w) out.push(w.start); }
    else if (p) words.forEach(w => norm(w.w) === norm(p) && out.push(w.start));
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

// CINEMA 2 ambience: the sound of each place under the voice — a palace hall, a street, the sea, a battle.
// Every 3D set names its bed (SETS[name].amb); a probe pass finds which set each scene films. A scene's
// own `amb` wins; meta.ambience = false turns it off, or give the beds yourself ([{ from, to, type, gain }]).
export function ambience(project) {
  const { story, meta, words } = project;
  if (meta.ambience === false || (meta.layout !== 'cinema' && !meta.ambience)) return [];
  if (Array.isArray(meta.ambience)) return meta.ambience;
  const sc = story.scenes, tiny = createCanvas(8, 8), c = tiny.getContext('2d');
  const noop = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : noop), apply: () => noop });
  const beds = [];
  sc.forEach((s, i) => {
    const end = i + 1 < sc.length ? sc[i + 1].start : meta.duration;
    let amb = s.amb;
    if (amb == null) {
      const o0 = s.origin ?? s.start, t = (s.start + end) / 2, sets = [];
      const S = { W: 1080, H: 1920, t, u: t - o0, d: end - o0, k: kit, P: kit.P, VP, logo: null, fx: noop, words, at: () => 0, cam() {}, talk: () => 0, blink: () => 0 };
      S.v = noop;
      S.d3 = new Proxy({ SETS, TEX, POSES, LIGHTS: w3.LIGHTS, LOOKS: w3.LOOKS, v3: w3.v3, texture: () => tiny, live: () => tiny, mapXZ: () => [0, 0],
        shot(ctx, o = {}) { sets.push(o.amb || (SETS[o.set] && SETS[o.set].amb)); return { project: () => null, world: { spots: {}, sprites: [] }, spot: () => [0, 0, 0] }; } },
      { get: (o, k) => (k in o ? o[k] : noop) });
      try { s.draw(c, S.u, S); } catch { /* a probe only: drawing code that needs the real renderer just stops here */ }
      amb = sets.find(Boolean) || null;
    }
    if (!amb) return;
    const last = beds[beds.length - 1];
    if (last && last.type === amb && Math.abs(last.to - s.start) < 0.05) last.to = end;
    else beds.push({ from: s.start, to: end, type: amb, gain: meta.ambienceGain ?? 0.5 });
  });
  // a short overlap so neighbouring places cross-fade instead of cutting
  return beds.map((b, i) => ({ ...b, from: Math.max(0, b.from - (i ? 0.25 : 0)), to: Math.min(meta.duration, b.to + 0.25) }));
}

function lobedCircle(ctx, cx, cy, r, lobes = 12) {
  ctx.beginPath();
  for (let i = 0; i <= lobes * 8; i++) {
    const a = i / (lobes * 8) * TAU, rr = r * (1 + 0.06 * Math.abs(Math.sin(a * lobes / 2)));
    i ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function palaceDoor(ctx, x, y, w, h, side) {
  ctx.fillStyle = kit.P.lapisDeep; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.fillStyle = kit.pattern(ctx, 'cintamani', kit.P.lapis, kit.P.goldLight, 46); ctx.translate(x, y); ctx.fillRect(w * 0.1, h * 0.06, w * 0.8, h * 0.4); ctx.fillRect(w * 0.1, h * 0.52, w * 0.8, h * 0.42); ctx.restore();
  ctx.strokeStyle = kit.P.gold; ctx.lineWidth = 8; ctx.strokeRect(x + w * 0.1, y + h * 0.06, w * 0.8, h * 0.4); ctx.strokeRect(x + w * 0.1, y + h * 0.52, w * 0.8, h * 0.42);
  const kx = side < 0 ? x + w - 46 : x + 46;
  kit.circle(ctx, kx, y + h * 0.49, 22, null, kit.P.gold, 6);
}

// A quick zoom punch on every spoken word in the hook (alternating a little
// left / right of centre), like an editor cutting on the beat.
function beatPunch(ctx, t, beats, amt, W, H) {
  let z = 1, cx = W / 2;
  beats.forEach((b, i) => { const p = (t - b) / 0.24; if (p >= 0 && p < 1) { z += amt * (1 - ease.outCubic(p)); cx = W / 2 + (i % 2 ? 40 : -40); } });
  if (z === 1) return;
  ctx.translate(cx, H * 0.45); ctx.scale(z, z); ctx.translate(-cx, -H * 0.45);
}
// On every cut in the hook: a red/blue colour split that snaps back in 0.16 s
// and a warm light-leak over the new shot.
function cutKick(ctx, cv, tmp, t, cuts, o, W, H) {
  for (const [i, c] of cuts.entries()) {
    const p = t - c;
    if (o.split && p >= 0 && p < 0.16) {
      const amt = o.split * (1 - p / 0.16), tx = tmp.getContext('2d');
      for (const [col, dx] of [['rgb(255,60,60)', amt], ['rgb(60,200,255)', -amt]]) {
        tx.globalCompositeOperation = 'copy'; tx.drawImage(cv, 0, 0);
        tx.globalCompositeOperation = 'multiply'; tx.fillStyle = col; tx.fillRect(0, 0, W, H); tx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.42; ctx.drawImage(tmp, dx, 0); ctx.restore();
      }
    }
    if (o.leak && p >= 0 && p < 0.5) broll.leak(ctx, W, H, p, 0, { dur: 0.5, from: i % 2 ? 'left' : 'right', strength: o.leak });
  }
}

// The Vox kit bound to one scene + frame, handed to storyboards as S.v.
function bindVox(S) {
  const seedOf = (x, y) => Math.round(Math.abs(x) * 3 + Math.abs(y) * 7) + 1;
  return {
    ...vox, VP, FONT,
    cutout: (ctx, x, y, o, draw) => vox.cutout(ctx, x, y, { u: S.u, t: S.t, seed: seedOf(x, y), ...o }, draw),
    photo: (ctx, x, y, w, h, o, draw) => vox.photo(ctx, x, y, w, h, { u: S.u, t: S.t, seed: seedOf(x, y), ...o }, draw),
    clipping: (ctx, x, y, w, h, o = {}) => vox.clipping(ctx, x, y, w, h, { u: S.u, t: S.t, ...o }),
    headline: (ctx, text, x, y, size, o = {}) => vox.headline(ctx, text, x, y, size, { u: S.u, ...o, ...((S.skin && S.skin.headline) || {}) }),
    map: (ctx, x, y, w, h, o = {}) => vox.map(ctx, x, y, w, h, { t: S.t, ...o }),
    board: (ctx, kind) => vox.board(ctx, S.W, S.H, kind),
    dolly: (ctx, layers, cam) => vox.dolly(ctx, S.u, S.W, S.H, layers, cam),
    chapter: (ctx, num, title, k) => vox.chapter(ctx, S.W, S.H, num, title, k),
    jitter: (seed = 1, amt = 1) => vox.jitter(S.t, seed, amt),
    // B-roll devices (broll.mjs)
    film: (ctx, draw, o = {}) => broll.film(ctx, S.W, S.H, S.t, draw, o),
    lens: (ctx, x, y, r, zoom, draw, o = {}) => broll.lens(ctx, x, y, r, zoom, draw, o, S.W, S.H),
    split: (ctx, panels, o = {}) => broll.split(ctx, S.W, S.H, S.u, panels, o),
    scan: (ctx, k, draw, o = {}) => broll.scan(ctx, S.W, S.H, k, draw, o),
    leak: (ctx, at, o = {}) => broll.leak(ctx, S.W, S.H, S.u, at, o),
    focus: (ctx, k, draw) => broll.focus(ctx, S.W, S.H, k, draw),
    filmstrip: (ctx, frames, o = {}) => broll.filmstrip(ctx, S.W, S.H, S.u, frames, o),
  };
}

// The 2.5D world bound to one scene + frame, handed to storyboards as S.d3:
//   S.d3.shot(ctx, { set, light, actors, labels, move, cam, dof, … }) — one call: a lit 3D set,
//     2D characters on its stage spots, a camera that moves for the whole shot, Vox labels pinned
//     to 3D points. Returns the view: { project([x,y,z]) → [x, y, depth], spot(name) }.
//   S.d3.world() / S.d3.move(kind, o) / S.d3.render(ctx, world, cam, o) — build a world by hand.
// See STYLE.md → "The 2.5D world".
function bindD3(S) {
  const spotOf = (world, a) => (typeof a === 'string' ? world.spots[a] || [0, 0, 0] : a || [0, 0, 0]);
  const tOf = at => (at == null ? 0 : typeof at === 'number' ? at : typeof at === 'object' && !(at instanceof RegExp) ? tOf(at.word) + (at.delay || 0) : S.at(at));
  // the camera of a shot at time uu: a move (string or { kind, …options }), the set's suggestion, o.cam overrides,
  // plus impact jolts on o.hits ([word | seconds | { at, amt }])
  const shotCam = (o, info, uu) => {
    if (o.camera) return typeof o.camera === 'function' ? o.camera(uu) : o.camera;
    const mv = typeof o.move === 'object' && o.move ? o.move : { kind: o.move || 'drift' };
    let cam = w3.move(mv.kind || 'drift', { ...(info.cam || {}), ...(o.cam || {}), ...mv }, uu, S.d);
    for (const h of o.hits || []) {
      const at = tOf(h && h.at != null ? h.at : h), amt = (h && h.amt) ?? 1, d = uu - at; if (d < 0 || d > 0.7) continue;
      const e = Math.exp(-d * 8) * amt * 0.07, n = k => Math.sin(d * 52 + k) + 0.5 * Math.sin(d * 91 + k * 2);
      cam = { ...cam, pos: [cam.pos[0] + n(1) * e, cam.pos[1] + n(2.3) * e, cam.pos[2] + n(4.1) * e * 0.5], target: [cam.target[0] + n(3.7) * e * 1.6, cam.target[1] + n(5.2) * e * 1.6, cam.target[2]], roll: (cam.roll || 0) + n(6.6) * e * 0.25 };
    }
    return cam;
  };
  // lightning / muzzle flashes / explosions: o.flash [word | seconds | { at, amt, color }]
  const flashOf = o => {
    let v = 0, col = null;
    for (const f of [].concat(o.flash || [])) {
      const d = S.u - tOf(f && f.at != null ? f.at : f), amt = (f && f.amt) ?? 1; if (d < 0 || d > 0.8) continue;
      const k = (d < 0.05 ? 1 : d < 0.1 ? 0.25 : d < 0.16 ? 0.85 : 0.35) * Math.exp(-d * 5) * amt; if (k > v) { v = k; col = f && f.color; }
    }
    return { v, col };
  };
  const figureActor = (a, st) => (c, f) => {
    c.save(); c.globalAlpha *= st.xf.alpha; c.rotate(st.xf.rot * Math.sign(st.face || 1)); c.scale(st.xf.sx, st.xf.sy);
    const fig = { ...st.fig, blink: st.fig.blink || f.blink };
    if (a.who) (S.figure || kit.figure)(c, 0, 0, { ...a.who, ...fig, s: 1 });
    else a.draw(c, { ...f, ...fig, fig });
    c.restore();
  };
  return {
    LIGHTS: w3.LIGHTS, LOOKS: w3.LOOKS, SETS, TEX, v3: w3.v3, POSES, pieces: { mosqueLamp, cypress, house, mosque, galley, table, flask, bed },
    world: (o = {}) => w3.createWorld({ seed: 7, ...o }),
    move: (kind, o = {}) => w3.move(kind, o, S.u, S.d),
    texture: w3.texture, live: w3.liveTexture,
    render: (ctx, world, cam, o = {}) => w3.renderWorld(ctx, S.W, S.H, world, cam, { ...(S.renderOpts || {}), t: S.t, ...o }),
    // a character's name card (the "this is Philip" beat): a highlighted name with a red-pen arrow to them
    nameCard: (ctx, x, y, name, sub, k = 1) => (S.nameCard || nameCard)(ctx, S.W, x, y, name, sub, k),
    // a [lon, lat] on the maproom's map table → [x, z] in the world (for route3d, tokens, labels):
    // o = the same { center, span } given to S.v.map for the table's texture (1200 × 840 by default)
    mapXZ: (ll, o = {}) => { const tw = o.tw ?? 1200, th = o.th ?? 840, [px, py] = vox.projection(0, 0, tw, th, o.center, o.span)(ll); return [(px / tw - 0.5) * (o.w ?? 4.0), (py / th - 0.5) * (o.d ?? 2.8)]; },
    // An OTTOMAN VOX storyboard (another story's scenes, drawn for the 940 × 1060 plate) painted
    // into a live texture, to hang in the 3D world as 2D B-roll — on a frame, an easel, the desk.
    // Remakes of a VOX short on the same voice show the old short's own pictures this way:
    //   const tex = S.d3.vox(OLD.scenes, { key: 'wall' })            // the old picture at this moment
    //   S.d3.vox(OLD.scenes, { t: 12.4 })                            // …or at any time of the old short
    // o { t (absolute, default now), key, w, h (default 940 × 1060) }
    vox(scenes, o = {}) {
      const W = o.w ?? 940, H = o.h ?? 1060, t = o.t ?? S.t;
      let list = VOXCACHE.get(scenes);
      if (!list) { const ex = expandShots(scenes, S.words); list = ex.map((s, i) => ({ ...s, end: i + 1 < ex.length ? ex[i + 1].start : Infinity })); VOXCACHE.set(scenes, list); }
      const sc = list[Math.max(0, list.findLastIndex(s => t >= s.start))];
      return w3.liveTexture('vox-' + (o.key || 'plate'), W, H, c => {
        const o0 = sc.origin ?? sc.start, u = t - o0;
        const findWord = re => { const w = S.words.find(x => x.start >= o0 - 0.05 && re.test(x.w)); return w ? w.start : null; };
        const P = { ...S, W, H, t, u, d: Math.min(sc.end, 1e4) - o0,
          fx: voxFx(W, H),
          at: w => { const g = findWord(w instanceof RegExp ? w : new RegExp('^' + w, 'i')); return g == null ? 0 : g - o0; },
          cam(z = 1, cx = W / 2, cy = H / 2, rot = 0) { c.translate(W / 2, H / 2); c.rotate(rot); c.scale(z, z); c.translate(-cx, -cy); } };
        P.v = bindVox(P);
        c.fillStyle = VP.cream; c.fillRect(0, 0, W, H);
        c.save(); sc.draw(c, u, P); c.restore();
      });
    },
    shot(ctx, o = {}) {
      if (S.shotDefaults) o = { ...S.shotDefaults, ...o };
      const set = SETS[o.set] || null;
      const world = w3.createWorld({ light: o.light || (set && set.light) || 'golden', seed: o.seed || 7, ink: o.ink });
      const info = set ? set.build(world, o, S) || {} : {};
      if (o.build) o.build(world, S);
      // crowds of the kit's figures: o.crowds [{ center, size, n, grid, march:[dx, dz] m/s, who: opts | (i) => opts }]
      (o.crowds || []).forEach((cr, ci) => world.crowd({ seed: 50 + ci, ...cr, height: cr.height || world.height,
        move: cr.march ? (i, x, z) => [x + cr.march[0] * S.u, z + cr.march[1] * S.u] : cr.move,
        draw: (c, f) => (S.figure || kit.figure)(c, 0, 0, { ...(typeof cr.who === 'function' ? cr.who(f.i) : cr.who || {}), blink: f.blink, walk: cr.march ? S.u * 8 + f.phase : null, bob: Math.sin(S.t * 2 + f.phase) * 1.5 }) }));
      const cam = shotCam(o, info, S.u), cb = w3.v3.norm(w3.v3.sub(cam.target, cam.pos)), camRight = w3.v3.norm([-cb[2], 0, cb[0]]);
      (o.actors || []).forEach((a, i) => {
        const st = perform(S, { ...a, i, perf: { face: a.who && a.who.face, ...(a.perf || {}) } }, n => spotOf(world, n), camRight);
        world.actor(st.pos, figureActor(a, st), { h: a.h, shadow: a.shadow, tint: a.tint, outline: a.outline, lift: st.lift, width: a.width,
          talkAmt: a.talk ? S.talk(a.talk === true || typeof a.talk === 'object' ? 1 : a.talk) : 0, blinkAmt: st.fig.blink });
      });
      const fl = flashOf(o);
      const ro = { ...(S.renderOpts || {}), t: S.t, dof: o.dof ?? 0.55, rays: o.rays === undefined ? info.rays : o.rays, dust: o.dust ?? info.dust, sun: o.sun ?? info.sun, stars: o.stars ?? info.stars, focus: o.focus, fog: o.fog, vignette: o.vignette, bloom: o.bloom, backdrop: o.backdrop, grade: o.grade,
        weather: o.weather === undefined ? info.weather : o.weather, flare: o.flare ?? info.flare ?? 0.5, look: o.look, flash: fl.v, flashColor: fl.col };
      // motion blur: when the camera moves fast (a whip, a snap, a hit), several sub-frames are blended
      let view, n = 1;
      if (o.blur !== false) {
        const c2 = shotCam(o, info, S.u + 1 / 30), Fpx = (S.H / 2) / Math.tan((cam.fov || 38) * Math.PI / 360);
        const f1 = w3.v3.norm(w3.v3.sub(c2.target, c2.pos)), ang = Math.acos(clamp(w3.v3.dot(cb, f1), -1, 1));
        const px = ang * Fpx + Math.abs((c2.fov || 38) - (cam.fov || 38)) / (cam.fov || 38) * S.H * 0.5 + w3.v3.len(w3.v3.sub(c2.pos, cam.pos)) * Fpx / Math.max(1, w3.v3.len(w3.v3.sub(cam.target, cam.pos)));
        n = px > 14 ? Math.min(7, Math.ceil(px / 12)) : 1;
      }
      // The world is drawn once and smeared: each sub-frame camera moves a grid of
      // points around the focus by a 2D affine (pan → shift, zoom/dolly → scale,
      // roll → turn), and copies of the picture are blended along those. Drawing the
      // world n times instead cost seconds a frame on busy sets (crowds, theaters).
      let smeared = false;
      if (n > 1) {
        const tmp = blurBuf(S.W, S.H), tc = tmp.getContext('2d');
        tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, S.W, S.H);
        const { r: cr, u: cu } = w3.cameraBasis(cam), sp = 0.3 * w3.v3.len(w3.v3.sub(cam.target, cam.pos));
        const grid = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([a, b]) => w3.v3.add(cam.target, w3.v3.add(w3.v3.mul(cr, a * sp), w3.v3.mul(cu, b * sp))));
        const P = grid.map(w3.projector(cam, S.W, S.H)), mats = [];
        for (let j = 0; j < n && P.every(Boolean); j++) {
          const Q = grid.map(w3.projector(shotCam(o, info, S.u + (j / (n - 1) - 0.5) * (0.8 / 30)), S.W, S.H));
          if (!Q.every(Boolean)) { mats.length = 0; break; }
          mats.push(w3.fitAffine(P, Q));
        }
        if (mats.length === n) {
          view = w3.renderWorld(tc, S.W, S.H, world, cam, ro);
          ctx.drawImage(tmp, 0, 0); // the sharp picture underneath fills any edge a shifted copy leaves open
          mats.forEach((m, j) => { ctx.save(); ctx.globalAlpha = 1 / (j + 2); ctx.transform(...m); ctx.drawImage(tmp, 0, 0); ctx.restore(); });
          smeared = true;
        }
      }
      if (n > 1 && !smeared) { // a camera point behind the lens: draw every sub-frame
        const tmp = blurBuf(S.W, S.H), tc = tmp.getContext('2d');
        for (let j = 0; j < n; j++) {
          const uu = S.u + (j / (n - 1) - 0.5) * (0.8 / 30), cj = shotCam(o, info, uu);
          tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, S.W, S.H);
          const v = w3.renderWorld(tc, S.W, S.H, world, cj, ro); if (j === Math.floor(n / 2)) view = v;
          ctx.save(); ctx.globalAlpha = 1 / (j + 1); ctx.drawImage(tmp, 0, 0); ctx.restore();
        }
      } else view = w3.renderWorld(ctx, S.W, S.H, world, cam, ro);
      view.world = world; view.spot = n2 => world.spots[n2]; view.blurred = n; view.smeared = smeared;
      (o.labels || []).forEach(l => { const p = view.project(spotOf(world, l.at)); if (!p) return; vox.label(ctx, l.text, p[0] + (l.dx ?? 0), p[1] + (l.dy ?? -170), p[0], p[1], l.k ?? 1, { mono: true, size: l.size ?? 30, color: l.color }); });
      // name cards pinned to a character: o.cards [{ at (spot | xyz | actor index), name, sub, from (word | s), dur }]
      (o.cards || []).forEach(cd => {
        const t0 = tOf(cd.from ?? 0), k = clamp((S.u - t0) / 0.35) * (1 - clamp((S.u - t0 - (cd.dur ?? 2.2)) / 0.3)); if (k <= 0) return;
        const at = typeof cd.at === 'number' ? world.sprites[cd.at]?.at : spotOf(world, cd.at), p = at && view.project(w3.v3.add(at, [0, cd.y ?? 1.9, 0]));
        if (p) (S.nameCard || nameCard)(ctx, S.W, p[0], p[1], cd.name, cd.sub, k);
      });
      // cinemascope bars for the big moments: o.bars 0..1 (or true)
      const bars = o.bars === true ? 1 : o.bars || 0;
      if (bars > 0) { const bh = S.H * 0.1 * ease.inOut(clamp(bars)); ctx.save(); ctx.fillStyle = '#050302'; ctx.fillRect(0, 0, S.W, bh); ctx.fillRect(0, S.H - bh, S.W, bh); ctx.restore(); }
      return view;
    },
  };
}
const VOXCACHE = new WeakMap(), VOXFX = new Map();
function voxFx(W, H) { const k = W + 'x' + H; if (!VOXFX.has(k)) VOXFX.set(k, makeFx({ ink: VP.ink, paper: VP.cream, accent: VP.red, gold: kit.P.gold, light: '#fff3c4', colors: [VP.hi, VP.red, kit.P.lapis, kit.P.gold, kit.P.turq, VP.cream] }, W, H)); return VOXFX.get(k); }
const BLUR = new Map();
function blurBuf(W, H) { const k = W + 'x' + H; if (!BLUR.has(k)) BLUR.set(k, createCanvas(W, H)); return BLUR.get(k); }
// "This is Philip." — a cream tag with the name on a yellow highlighter, a thin subtitle, a red-pen arrow down to the head
function nameCard(ctx, W, x, y, name, sub, k) {
  const e = ease.outBack(clamp(k)), up = 150, tx = clamp(x, 220, W - 220), ty = Math.max(150, y - up);
  ctx.save(); ctx.globalAlpha *= clamp(k * 2);
  // the red-pen arrow
  ctx.strokeStyle = '#c4371f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const ak = clamp(k * 1.6), ex = lerp(tx, x, ak), ey = lerp(ty + 40, y - 18, ak);
  ctx.beginPath(); ctx.moveTo(tx, ty + 40); ctx.quadraticCurveTo(tx + (x - tx) * 0.2 + 30, (ty + 40 + y) / 2, ex, ey); ctx.stroke();
  if (ak > 0.95) { const a = Math.atan2(y - 18 - ty, x - tx); ctx.beginPath(); ctx.moveTo(x - Math.cos(a - 0.5) * 22, y - 18 - Math.sin(a - 0.5) * 22); ctx.lineTo(x, y - 18); ctx.lineTo(x - Math.cos(a + 0.5) * 22, y - 18 - Math.sin(a + 0.5) * 22); ctx.stroke(); }
  ctx.translate(tx, ty); ctx.scale(e, e); ctx.rotate(-0.03);
  ctx.font = FONT.head(52); const nw = ctx.measureText(name.toUpperCase()).width; ctx.font = FONT.mono(24); const sw = sub ? ctx.measureText(sub.toUpperCase()).width : 0;
  const bw = Math.max(nw, sw) + 56, bh = sub ? 124 : 84;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = VP.cream; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.shadowColor = 'transparent';
  vox.highlight(ctx, -nw / 2 - 10, -bh / 2 + 14, nw + 20, 56, clamp(k * 1.4), VP.hi, name.length, 'source-over');
  ctx.fillStyle = VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT.head(52); ctx.fillText(name.toUpperCase(), 0, -bh / 2 + 44);
  if (sub) { ctx.font = FONT.mono(24); ctx.fillStyle = VP.inkSoft; ctx.fillText(sub.toUpperCase(), 0, bh / 2 - 26); }
  vox.tape(ctx, -bw / 2 + 10, -bh / 2, 70, -0.6);
  ctx.restore();
}

// A flat, unfussy finish for the full-frame 2.5D picture (the 3D set has its own light,
// fog and grade): no line boil on the set, smooth 30 fps camera, a little grain.
const CINEMA_FINISH = { boil: 0, twos: false, bleed: 0.05, gold: 0.4, grain: 0.05, flicker: 0.006, breathe: 0, light: 0.05, paper: { tone: [252, 248, 240], fibres: 0.03, clouds: 5, grit: 6, foxing: 0 } };

// A skin re-dresses this renderer for another style on the same engine (styles/toon: the 2.5D STICKMAN
// CARTOON): { figure (the cast), kit (S.k for 2D storyboards), render (world render options, e.g. { toon }),
// layout (frameOver, sourceTag, headerTag, captions, outroText, progress), lines(words, meta), hookTheme,
// hookBox, finish, trans (the default transition), nameCard, fonts() }.
export async function createRenderer(project, skin = null) {
  registerFonts(); if (skin && skin.fonts) skin.fonts();
  const { story, words, meta, dir } = project;
  const brand = meta.brand || {};
  let logo = null;
  if (brand.logo && fs.existsSync(path.resolve(dir, brand.logo))) logo = await loadImage(fs.readFileSync(path.resolve(dir, brand.logo)));
  const CIN = meta.layout === 'cinema';
  const page = CIN ? null : staticPage({ seed: meta.seed || 11, handle: brand.handle, logo });
  const PA = CIN ? cin.CINEMA.paint : LAYOUT.paint;
  const lines = skin && skin.lines ? skin.lines(words, meta) : groupLines(words, meta.captionChars || 18);
  const HT = (skin && skin.hookTheme) || HOOK_THEME, SKIT = skin && (skin.kit || (skin.figure && { ...kit, figure: skin.figure }));
  const hookEnd = meta.hook ? hookUntil(meta.hook, words) : 0;
  const scenes = story.scenes.map((s, i, a) => ({ ...s, end: i + 1 < a.length ? a[i + 1].start : meta.duration }));
  for (const s of scenes) if (s.origin != null) s.origEnd = Math.max(...scenes.filter(x => x.origin === s.origin && x.title === s.title).map(x => x.end));
  // chapter numbers: a new number each time the header title changes
  let num = 0; scenes.forEach((s, i) => { if (!i || s.title !== scenes[i - 1].title) num++; s.num = num; });
  const findWord = (re, after = 0) => { const w = words.find(x => x.start >= after - 0.05 && re.test(x.w)); return w ? w.start : null; };
  let fmeta = CIN && meta.finish === undefined ? { ...meta, finish: (skin && skin.finish) || CINEMA_FINISH } : meta;
  if (meta.flow && fmeta.finish !== false) fmeta = { ...fmeta, finish: { ...(fmeta.finish || {}), twos: false } }; // FLOW: every frame is a new drawing
  const finish = createFinish(fmeta, PA.w, PA.h, meta.width, meta.height);
  const creases = CIN || meta.crumple === false ? null : crumple(PA.w, PA.h, (meta.seed || 11) + 5, 16);
  const paintCv = createCanvas(PA.w, PA.h);
  const bufA = createCanvas(PA.w, PA.h), bufB = createCanvas(PA.w, PA.h);
  const fx = makeFx({ ink: VP.ink, paper: VP.cream, accent: VP.red, gold: kit.P.gold, light: '#fff3c4', colors: [VP.hi, VP.red, kit.P.lapis, kit.P.gold, kit.P.turq, VP.cream] }, PA.w, PA.h);
  const shakes = impacts(meta, story.sfx);
  // hook energy layer: word beats + cuts inside the hook window
  const hookFx = { punch: 0.035, split: 12, leak: 0.55, ...(meta.hookFx || {}) };
  const hookEnd2 = hookWindow(meta, words);
  const beats = hookEnd2 ? words.filter((w, i) => i && w.start < hookEnd2).map(w => w.start) : [];
  const cuts = hookEnd2 ? scenes.filter((s, i) => i && s.start < hookEnd2).map(s => s.start) : [];
  const punches = punchTimes(meta, words);
  const chromaCv = createCanvas(PA.w, PA.h);
  const TO = { ink: VP.ink, paper: VP.cream, accent: VP.red, gold: kit.P.gold, colors: [kit.P.lapis, VP.hi, VP.red, kit.P.gold, VP.cream, kit.P.turq], doorFill: palaceDoor, tileBack: 'rgba(29,26,23,0.9)', dripColor: VP.ink, flashColor: '#fff6d0', bladeEdge: 'rgba(255,212,59,0.8)', seed: meta.seed || 11 };

  // Fast cuts (meta.transSpeed, default 0.55): every transition runs at about
  // half its catalogue length, 0.14–0.32 s, so the new picture is in by the
  // time its word is spoken (scenes start ~0.1 s before their word). An
  // explicit transDur on a scene is kept as written. Accurate: when a scene
  // was cut on (not before) its first word, its transition gets shorter still
  // (down to 0.12 s) so the new picture is half in when that word starts.
  const SPEED = meta.transSpeed ?? (CIN ? 0.85 : 0.55);
  const transLen = (sc, two) => {
    if (sc._len) return sc._len;
    if (sc.transDur) return (sc._len = sc.transDur);
    let len = SPEED === 1 ? (two ? two.dur : TRANS) : clamp((two ? two.dur : TRANS) * SPEED, 0.14, 0.32);
    if (two && two.keep) len = Math.max(len, two.keep); // a material transition (curtains, clouds, smoke) needs time to read
    const w = words.find(x => x.start >= sc.start - 0.02);
    if (SPEED !== 1 && w && w.start - sc.start < 1 && w.start - sc.start < len / 2) len = clamp(2 * (w.start - sc.start) + 0.04, 0.12, len);
    return (sc._len = len);
  };
  function drawScene(ctx, sc, t) {
    if (sc.treat && sc.treat !== 'none') return treated(ctx, sc, t);
    const o0 = sc.origin ?? sc.start, u = t - o0;
    const S = {
      W: PA.w, H: PA.h, t, u, d: (sc.origEnd ?? sc.end) - o0, k: SKIT || kit, P: kit.P, VP, logo, fx, words,
      figure: skin && skin.figure, renderOpts: skin && skin.render, nameCard: skin && skin.nameCard, shotDefaults: skin && skin.shot, skin,
      at: w => { const g = findWord(w instanceof RegExp ? w : new RegExp('^' + w, 'i'), o0); return g == null ? 0 : g - o0; },
      cam(z = 1, cx = PA.w / 2, cy = PA.h / 2, rot = 0) { ctx.translate(PA.w / 2, PA.h / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy); },
      // the voice drives the characters: a mouth that opens on every spoken syllable, eyes that blink
      talk(gain = 1) { const w = words.find(x => t >= x.start && t < x.end); return w ? gain * (0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 24))) : 0; },
      blink(seed = 0) { const per = 2.7 + ((seed * 0.731) % 1) * 1.6, ph = (t + seed * 1.37) % per; return ph < 0.13 ? 1 : 0; },
    };
    S.v = bindVox(S);
    S.d3 = bindD3(S);
    ctx.save(); if (finish && !sc.still) finish.breathe(ctx, u, S.d); sc.draw(ctx, u, S); ctx.restore();
  }
  // automatic hook montage: the scene drawn as usual, then shown as B-roll
  const treatCv = createCanvas(PA.w, PA.h);
  const focalY = meta.hook && (meta.hook.y ?? 0.2) > 0.5 ? PA.h * 0.36 : PA.h * 0.64;
  function treated(ctx, sc, t) {
    const c = treatCv.getContext('2d'); c.save(); c.clearRect(0, 0, PA.w, PA.h); drawScene(c, { ...sc, treat: null }, t); c.restore();
    const u = t - sc.start, W = PA.w, H = PA.h;
    if (sc.treat === 'film') broll.film(ctx, W, H, t, (cc, w, h) => cc.drawImage(treatCv, (w - W) / 2, 0), { tone: 'color', label: (sc.title || '').toUpperCase().slice(0, 22) });
    else if (sc.treat === 'close') { const z = 1.42 + 0.08 * clamp(u / 0.8); ctx.save(); ctx.translate(W / 2, focalY); ctx.scale(z, z); ctx.rotate(0.012); ctx.translate(-W / 2, -focalY); ctx.drawImage(treatCv, 0, 0); ctx.restore(); }
    else if (sc.treat === 'print') { vox.board(ctx, W, H, 'kraft'); vox.photo(ctx, W / 2, H / 2 - 24, W * 0.84, H * 0.8, { rot: -0.03, t, u, seed: 9, print: { mode: 'color', cell: 6 } }, cc => cc.drawImage(treatCv, -W * 0.08, -H * 0.08)); }
    else if (sc.treat === 'lens') { ctx.drawImage(treatCv, 0, 0); broll.lens(ctx, W * 0.56, focalY, 190, 1.9, cc => cc.drawImage(treatCv, 0, 0), { k: clamp(u / 0.25), sx: W / 2, sy: focalY, angle: 0.75 }, W, H); }
    else ctx.drawImage(treatCv, 0, 0);
  }
  const into = (buf, sc, t) => { const c = buf.getContext('2d'); c.save(); c.clearRect(0, 0, PA.w, PA.h); drawScene(c, sc, t); c.restore(); return buf; };

  const flow = skin ? null : createFlow(meta.flow ? { ...meta, flow: { paintW: PA.w, paintH: PA.h, captionY: CIN ? 1340 : 1480, hostSize: CIN ? 1.9 : 1.4, ...(meta.flow === true ? {} : meta.flow) } } : meta, words, scenes.slice(1).map(s => s.start));

  function frame(main, t) {
    if (flow) { main.save(); flow.pan(main, t); } // FLOW: the whole page floats, not only the picture
    if (page) main.drawImage(page, 0, 0); else { main.fillStyle = '#120a05'; main.fillRect(0, 0, meta.width, meta.height); }
    const rt = t, fz = freezeAt(meta, t);
    t = fz ? fz.t : finish ? finish.time(t) : t;
    const i = Math.max(0, scenes.findLastIndex(s => t >= s.start));
    const sc = scenes[i], prev = scenes[i - 1];
    let type = sc.trans || (CIN ? (skin && skin.trans) || CINEMA_TRANS : DEFAULT_TRANS);
    if (flow && type === 'cut') type = 'dissolve'; // no hard cuts
    const two = !OTTOMAN_OWN.includes(type) && ((skin && skin.transitions && skin.transitions[type]) || OWN_TRANSITIONS[type] || TRANSITIONS[type]);
    const kTrans = prev ? (t - sc.start) / (flow && sc.trans === 'cut' ? 0.25 : transLen(sc, two)) : 1;

    const ctx = paintCv.getContext('2d'); ctx.save(); ctx.clearRect(0, 0, PA.w, PA.h);
    applyShake(ctx, shakes, t, PA.w, PA.h);
    if (beats.length && hookFx.punch && !fz) beatPunch(ctx, t, beats, hookFx.punch, PA.w, PA.h);
    if (punches.length && !fz) beatPunch(ctx, t, punches, meta.punchAmt ?? 0.07, PA.w, PA.h); // meta.punch: the words that land
    if (skin && skin.camFx && !fz) skin.camFx(ctx, t, PA.w, PA.h); // a skin's own camera on top (the toon zoom rhythm)
    if (flow && !fz) flow.camera(ctx, t, PA.w, PA.h);
    if (kTrans < 1 && prev && two) two.draw(ctx, into(bufA, prev, t), into(bufB, sc, t), clamp(kTrans), PA.w, PA.h, { ...TO, t });
    else if (kTrans < 1 && prev && type !== 'cut') {
      drawScene(ctx, prev, t);
      const e = ease.inOut(clamp(kTrans));
      ctx.save();
      if (type === 'iris') { lobedCircle(ctx, PA.w / 2, PA.h / 2, e * PA.h * 0.82); ctx.clip(); }
      else if (type === 'wipe') { ctx.beginPath(); ctx.rect(0, 0, PA.w * e, PA.h); ctx.clip(); }
      else if (type === 'unroll') { ctx.beginPath(); ctx.rect(0, 0, PA.w, PA.h * e); ctx.clip(); }
      drawScene(ctx, sc, t);
      ctx.restore();
      ctx.save();
      if (type === 'iris') { lobedCircle(ctx, PA.w / 2, PA.h / 2, e * PA.h * 0.82); kit.stroke(ctx, kit.P.gold, 8); kit.stroke(ctx, kit.P.ink, 2); }
      else if (type === 'wipe') { ctx.fillStyle = VP.hi; ctx.fillRect(PA.w * e - 8, 0, 16, PA.h); }
      else if (type === 'unroll') { const y = PA.h * e; ctx.fillStyle = kit.P.paperDark; ctx.fillRect(0, y - 14, PA.w, 28); ctx.fillStyle = kit.P.goldDark; ctx.fillRect(0, y - 3, PA.w, 6); }
      else if (type === 'flash') { ctx.globalAlpha = 1 - Math.abs(kTrans * 2 - 1); ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, 0, PA.w, PA.h); }
      ctx.restore();
    } else drawScene(ctx, sc, t);
    ctx.restore();
    if (cuts.length && !fz) cutKick(ctx, paintCv, chromaCv, t, cuts, hookFx, PA.w, PA.h);
    if (finish) finish.painting(paintCv, fz ? fz.t : rt);
    if (creases) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.7; ctx.drawImage(creases, 0, 0); ctx.restore(); }
    if (fz) main.filter = FREEZE_FILTER;
    main.drawImage(paintCv, PA.x, PA.y); main.filter = 'none';
    if (CIN) ((skin && skin.layout && skin.layout.frameOver) || cin.frameOver)(main, logo, t);
    else {
      // slim gold + ink rules, tape at the top corners (the plate is taped to the board)
      for (const [o, c, lw] of [[-6, kit.P.gold, 4], [-1, VP.ink, 1.5]]) { main.strokeStyle = c; main.lineWidth = lw; main.strokeRect(PA.x + o, PA.y + o, PA.w - 2 * o, PA.h - 2 * o); }
      vox.tape(main, PA.x + 30, PA.y + 4, 150, -0.7); vox.tape(main, PA.x + PA.w - 30, PA.y + 4, 150, 0.7);
    }
    if (sc.over) { main.save(); main.translate(PA.x, PA.y); sc.over(main, t - sc.start, { W: PA.w, H: PA.h, k: kit, P: kit.P, VP, v: vox }); main.restore(); }

    t = rt;
    const L = { ...(CIN ? cin : { sourceTag, headerTag, captions, outroText, progress }), ...((skin && skin.layout) || {}) };
    L.sourceTag(main, sc.source, (t - sc.start) / 0.3);
    if (fz) freezeLabel(main, PA, fz, t, HT);
    L.headerTag(main, sc.num, sc.title, prev && prev.title !== sc.title ? (t - sc.start) / 0.5 : 1);
    if (flow) main.restore();
    hookCard(main, meta.hook, t, hookEnd, (skin && skin.hookBox) || (CIN ? { x: 40, y: 150, w: 1000, h: 1180 } : PA), HT);
    if (flow) flow.host(main, t);
    const spoke = flow ? flow.captions(main, t) : L.captions(main, lines, t);
    if (!spoke && !flow && meta.outro && t >= meta.outro.at) L.outroText(main, meta.outro.text, t - meta.outro.at);
    L.progress(main, t / meta.duration, t, CIN ? brand.handle : undefined);
    if (finish) finish.frame(main, t);
  }
  return flow ? flow.loop(frame) : frame;
}
