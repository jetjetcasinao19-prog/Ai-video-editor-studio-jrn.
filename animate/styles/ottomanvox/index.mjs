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
import { SETS, TEX, mosqueLamp, cypress, house, mosque, galley, table } from './sets3d.mjs';
import * as cin from './cinema.mjs';
import { LAYOUT, staticPage, crumple, headerTag, captions, groupLines, progress, outroText, sourceTag } from './page.mjs';
import { hookCard, hookUntil } from '../../lib/retention.mjs';
import { createFinish } from '../../lib/finish.mjs';
import { TRANSITIONS } from '../../lib/transitions.mjs';
import { makeFx } from '../../lib/fx.mjs';
import { freezeAt, impacts, applyShake, freezeLabel, FREEZE_FILTER } from '../../lib/stage.mjs';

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
  if (meta.hookFx === false || meta.autoSfx === false || !meta.hook) return [];
  const end = hookUntil(meta.hook, words), cut = story.scenes.find(s => s.start >= end - 0.4 && s.start > 0.8);
  if (!cut) return [];
  const busy = (a, b) => own.some(x => x.t >= a && x.t <= b && x.type !== 'marker');
  const out = [];
  if (!busy(cut.start - 0.15, cut.start + 0.15)) out.push({ t: cut.start, type: 'hit', gain: 0.38, auto: true });
  if (!busy(cut.start - 1.1, cut.start - 0.3) && cut.start > 1) out.push({ t: cut.start - 0.95, type: 'reverse', gain: 0.24, auto: true });
  return out;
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
    headline: (ctx, text, x, y, size, o = {}) => vox.headline(ctx, text, x, y, size, { u: S.u, ...o }),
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
  return {
    LIGHTS: w3.LIGHTS, SETS, TEX, v3: w3.v3, pieces: { mosqueLamp, cypress, house, mosque, galley, table },
    world: (o = {}) => w3.createWorld({ seed: 7, ...o }),
    move: (kind, o = {}) => w3.move(kind, o, S.u, S.d),
    texture: w3.texture, live: w3.liveTexture,
    render: (ctx, world, cam, o = {}) => w3.renderWorld(ctx, S.W, S.H, world, cam, { t: S.t, ...o }),
    shot(ctx, o = {}) {
      const set = SETS[o.set] || null;
      const world = w3.createWorld({ light: o.light || (set && set.light) || 'golden', seed: o.seed || 7, ink: o.ink });
      const info = set ? set.build(world, o, S) || {} : {};
      if (o.build) o.build(world, S);
      (o.actors || []).forEach((a, i) => {
        const at = spotOf(world, a.at || 'center'), pos = a.offset ? w3.v3.add(at, a.offset) : at;
        world.actor(pos, (c, f) => a.draw(c, f), { h: a.h, shadow: a.shadow, tint: a.tint, outline: a.outline, lift: a.lift, width: a.width,
          talkAmt: a.talk ? S.talk(a.talk === true ? 1 : a.talk) : 0, blinkAmt: a.blink === false ? 0 : S.blink(i + (a.seed || 0)) });
      });
      const cam = o.camera || w3.move(o.move || 'drift', { ...(info.cam || {}), ...(o.cam || {}) }, S.u, S.d);
      const view = w3.renderWorld(ctx, S.W, S.H, world, cam, { t: S.t, dof: o.dof ?? 0.55, rays: o.rays === undefined ? info.rays : o.rays, dust: o.dust ?? info.dust, sun: o.sun ?? info.sun, stars: o.stars ?? info.stars, focus: o.focus, fog: o.fog, vignette: o.vignette, bloom: o.bloom, backdrop: o.backdrop, grade: o.grade });
      view.world = world; view.spot = n => world.spots[n];
      (o.labels || []).forEach(l => { const p = view.project(spotOf(world, l.at)); if (!p) return; vox.label(ctx, l.text, p[0] + (l.dx ?? 0), p[1] + (l.dy ?? -170), p[0], p[1], l.k ?? 1, { mono: true, size: l.size ?? 30, color: l.color }); });
      return view;
    },
  };
}

// A flat, unfussy finish for the full-frame 2.5D picture (the 3D set has its own light,
// fog and grade): no line boil on the set, smooth 30 fps camera, a little grain.
const CINEMA_FINISH = { boil: 0, twos: false, bleed: 0.05, gold: 0.4, grain: 0.05, flicker: 0.006, breathe: 0, light: 0.05, paper: { tone: [252, 248, 240], fibres: 0.03, clouds: 5, grit: 6, foxing: 0 } };

export async function createRenderer(project) {
  registerFonts();
  const { story, words, meta, dir } = project;
  const brand = meta.brand || {};
  let logo = null;
  if (brand.logo && fs.existsSync(path.resolve(dir, brand.logo))) logo = await loadImage(fs.readFileSync(path.resolve(dir, brand.logo)));
  const CIN = meta.layout === 'cinema';
  const page = CIN ? null : staticPage({ seed: meta.seed || 11, handle: brand.handle, logo });
  const PA = CIN ? cin.CINEMA.paint : LAYOUT.paint;
  const lines = groupLines(words, meta.captionChars || 18);
  const hookEnd = meta.hook ? hookUntil(meta.hook, words) : 0;
  const scenes = story.scenes.map((s, i, a) => ({ ...s, end: i + 1 < a.length ? a[i + 1].start : meta.duration }));
  for (const s of scenes) if (s.origin != null) s.origEnd = Math.max(...scenes.filter(x => x.origin === s.origin && x.title === s.title).map(x => x.end));
  // chapter numbers: a new number each time the header title changes
  let num = 0; scenes.forEach((s, i) => { if (!i || s.title !== scenes[i - 1].title) num++; s.num = num; });
  const findWord = (re, after = 0) => { const w = words.find(x => x.start >= after - 0.05 && re.test(x.w)); return w ? w.start : null; };
  const finish = createFinish(CIN && meta.finish === undefined ? { ...meta, finish: CINEMA_FINISH } : meta, PA.w, PA.h, meta.width, meta.height);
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
    const w = words.find(x => x.start >= sc.start - 0.02);
    if (SPEED !== 1 && w && w.start - sc.start < 1 && w.start - sc.start < len / 2) len = clamp(2 * (w.start - sc.start) + 0.04, 0.12, len);
    return (sc._len = len);
  };
  function drawScene(ctx, sc, t) {
    if (sc.treat && sc.treat !== 'none') return treated(ctx, sc, t);
    const o0 = sc.origin ?? sc.start, u = t - o0;
    const S = {
      W: PA.w, H: PA.h, t, u, d: (sc.origEnd ?? sc.end) - o0, k: kit, P: kit.P, VP, logo, fx,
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

  return function frame(main, t) {
    if (page) main.drawImage(page, 0, 0); else { main.fillStyle = '#120a05'; main.fillRect(0, 0, meta.width, meta.height); }
    const rt = t, fz = freezeAt(meta, t);
    t = fz ? fz.t : finish ? finish.time(t) : t;
    const i = Math.max(0, scenes.findLastIndex(s => t >= s.start));
    const sc = scenes[i], prev = scenes[i - 1];
    const type = sc.trans || (CIN ? CINEMA_TRANS : DEFAULT_TRANS);
    const two = !OTTOMAN_OWN.includes(type) && (OWN_TRANSITIONS[type] || TRANSITIONS[type]);
    const kTrans = prev ? (t - sc.start) / transLen(sc, two) : 1;

    const ctx = paintCv.getContext('2d'); ctx.save(); ctx.clearRect(0, 0, PA.w, PA.h);
    applyShake(ctx, shakes, t, PA.w, PA.h);
    if (beats.length && hookFx.punch && !fz) beatPunch(ctx, t, beats, hookFx.punch, PA.w, PA.h);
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
    if (CIN) cin.frameOver(main, logo);
    else {
      // slim gold + ink rules, tape at the top corners (the plate is taped to the board)
      for (const [o, c, lw] of [[-6, kit.P.gold, 4], [-1, VP.ink, 1.5]]) { main.strokeStyle = c; main.lineWidth = lw; main.strokeRect(PA.x + o, PA.y + o, PA.w - 2 * o, PA.h - 2 * o); }
      vox.tape(main, PA.x + 30, PA.y + 4, 150, -0.7); vox.tape(main, PA.x + PA.w - 30, PA.y + 4, 150, 0.7);
    }
    if (sc.over) { main.save(); main.translate(PA.x, PA.y); sc.over(main, t - sc.start, { W: PA.w, H: PA.h, k: kit, P: kit.P, VP, v: vox }); main.restore(); }

    t = rt;
    const L = CIN ? cin : { sourceTag, headerTag, captions, outroText, progress };
    L.sourceTag(main, sc.source, (t - sc.start) / 0.3);
    if (fz) freezeLabel(main, PA, fz, t, HOOK_THEME);
    L.headerTag(main, sc.num, sc.title, prev && prev.title !== sc.title ? (t - sc.start) / 0.5 : 1);
    hookCard(main, meta.hook, t, hookEnd, CIN ? { x: 40, y: 150, w: 1000, h: 1180 } : PA, HOOK_THEME);
    const spoke = L.captions(main, lines, t);
    if (!spoke && meta.outro && t >= meta.outro.at) L.outroText(main, meta.outro.text, t - meta.outro.at);
    L.progress(main, t / meta.duration, t, CIN ? brand.handle : undefined);
    if (finish) finish.frame(main, t);
  };
}
