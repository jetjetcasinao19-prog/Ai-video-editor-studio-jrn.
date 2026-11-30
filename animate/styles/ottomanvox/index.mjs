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
import { VP, FONT } from './vox.mjs';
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
};
const OTTOMAN_OWN = ['iris', 'wipe', 'unroll', 'flash'];
const TRANS = 0.42;
export const DEFAULT_TRANS = 'slide';
export const TRANS_SFX = {
  slide: { type: 'swish', gain: 0.45 }, push: { type: 'whoosh', gain: 0.4, lead: 0.05 }, swipe: { type: 'marker', gain: 0.4 },
  iris: { type: 'whoosh', gain: 0.3, lead: 0.1, pitch: 0.7 }, wipe: { type: 'slide', gain: 0.4 }, unroll: { type: 'paper', gain: 0.5 }, flash: { type: 'sparkle', gain: 0.5 },
};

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
    globe: (ctx, cx, cy, r, o = {}) => vox.globe(ctx, cx, cy, r, { t: S.t, ...o }),
    country: (ctx, names, x, y, size, o = {}) => vox.country(ctx, names, x, y, size, o),
    fly: (keys, e) => vox.fly(S.u, keys, e),
    board: (ctx, kind) => vox.board(ctx, S.W, S.H, kind),
    dolly: (ctx, layers, cam) => vox.dolly(ctx, S.u, S.W, S.H, layers, cam),
    chapter: (ctx, num, title, k) => vox.chapter(ctx, S.W, S.H, num, title, k),
    jitter: (seed = 1, amt = 1) => vox.jitter(S.t, seed, amt),
  };
}

export async function createRenderer(project) {
  registerFonts();
  const { story, words, meta, dir } = project;
  const brand = meta.brand || {};
  let logo = null;
  if (brand.logo && fs.existsSync(path.resolve(dir, brand.logo))) logo = await loadImage(fs.readFileSync(path.resolve(dir, brand.logo)));
  const page = staticPage({ seed: meta.seed || 11, handle: brand.handle, logo });
  const PA = LAYOUT.paint;
  const lines = groupLines(words, meta.captionChars || 18);
  const hookEnd = meta.hook ? hookUntil(meta.hook, words) : 0;
  const scenes = story.scenes.map((s, i, a) => ({ ...s, end: i + 1 < a.length ? a[i + 1].start : meta.duration }));
  // chapter numbers: a new number each time the header title changes
  let num = 0; scenes.forEach((s, i) => { if (!i || s.title !== scenes[i - 1].title) num++; s.num = num; });
  const findWord = (re, after = 0) => { const w = words.find(x => x.start >= after - 0.05 && re.test(x.w)); return w ? w.start : null; };
  const finish = createFinish(meta, PA.w, PA.h, meta.width, meta.height);
  const creases = meta.crumple === false ? null : crumple(PA.w, PA.h, (meta.seed || 11) + 5, 16);
  const paintCv = createCanvas(PA.w, PA.h);
  const bufA = createCanvas(PA.w, PA.h), bufB = createCanvas(PA.w, PA.h);
  const fx = makeFx({ ink: VP.ink, paper: VP.cream, accent: VP.red, gold: kit.P.gold, light: '#fff3c4', colors: [VP.hi, VP.red, kit.P.lapis, kit.P.gold, kit.P.turq, VP.cream] }, PA.w, PA.h);
  const shakes = impacts(meta, story.sfx);
  const TO = { ink: VP.ink, paper: VP.cream, accent: VP.red, gold: kit.P.gold, colors: [kit.P.lapis, VP.hi, VP.red, kit.P.gold, VP.cream, kit.P.turq], doorFill: palaceDoor, tileBack: 'rgba(29,26,23,0.9)', dripColor: VP.ink, flashColor: '#fff6d0', bladeEdge: 'rgba(255,212,59,0.8)', seed: meta.seed || 11 };

  function drawScene(ctx, sc, t) {
    const u = t - sc.start;
    const S = {
      W: PA.w, H: PA.h, t, u, d: sc.end - sc.start, k: kit, P: kit.P, VP, logo, fx,
      at: w => { const g = findWord(w instanceof RegExp ? w : new RegExp('^' + w, 'i'), sc.start); return g == null ? 0 : g - sc.start; },
      cam(z = 1, cx = PA.w / 2, cy = PA.h / 2, rot = 0) { ctx.translate(PA.w / 2, PA.h / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy); },
    };
    S.v = bindVox(S);
    ctx.save(); if (finish && !sc.still) finish.breathe(ctx, u, S.d); sc.draw(ctx, u, S); ctx.restore();
  }
  const into = (buf, sc, t) => { const c = buf.getContext('2d'); c.save(); c.clearRect(0, 0, PA.w, PA.h); drawScene(c, sc, t); c.restore(); return buf; };

  return function frame(main, t) {
    main.drawImage(page, 0, 0);
    const rt = t, fz = freezeAt(meta, t);
    t = fz ? fz.t : finish ? finish.time(t) : t;
    const i = Math.max(0, scenes.findLastIndex(s => t >= s.start));
    const sc = scenes[i], prev = scenes[i - 1];
    const type = sc.trans || DEFAULT_TRANS;
    const two = !OTTOMAN_OWN.includes(type) && (OWN_TRANSITIONS[type] || TRANSITIONS[type]);
    const kTrans = prev ? (t - sc.start) / (sc.transDur || (two ? two.dur : TRANS)) : 1;

    const ctx = paintCv.getContext('2d'); ctx.save(); ctx.clearRect(0, 0, PA.w, PA.h);
    applyShake(ctx, shakes, t, PA.w, PA.h);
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
    if (finish) finish.painting(paintCv, fz ? fz.t : rt);
    if (creases) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.7; ctx.drawImage(creases, 0, 0); ctx.restore(); }
    if (fz) main.filter = FREEZE_FILTER;
    main.drawImage(paintCv, PA.x, PA.y); main.filter = 'none';
    // slim gold + ink rules, tape at the top corners (the plate is taped to the board)
    for (const [o, c, lw] of [[-6, kit.P.gold, 4], [-1, VP.ink, 1.5]]) { main.strokeStyle = c; main.lineWidth = lw; main.strokeRect(PA.x + o, PA.y + o, PA.w - 2 * o, PA.h - 2 * o); }
    vox.tape(main, PA.x + 30, PA.y + 4, 150, -0.7); vox.tape(main, PA.x + PA.w - 30, PA.y + 4, 150, 0.7);
    if (sc.over) { main.save(); main.translate(PA.x, PA.y); sc.over(main, t - sc.start, { W: PA.w, H: PA.h, k: kit, P: kit.P, VP, v: vox }); main.restore(); }

    t = rt;
    sourceTag(main, sc.source, (t - sc.start) / 0.3);
    if (fz) freezeLabel(main, PA, fz, t, HOOK_THEME);
    headerTag(main, sc.num, sc.title, prev && prev.title !== sc.title ? (t - sc.start) / 0.5 : 1);
    hookCard(main, meta.hook, t, hookEnd, PA, HOOK_THEME);
    const spoke = captions(main, lines, t);
    if (!spoke && meta.outro && t >= meta.outro.at) outroText(main, meta.outro.text, t - meta.outro.at);
    progress(main, t / meta.duration, t);
    if (finish) finish.frame(main, t);
  };
}
