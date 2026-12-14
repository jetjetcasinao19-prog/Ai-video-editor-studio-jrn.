// OTTOMAN VOX "FLOW" — one continuous, fast video that loops. Opt in per story:
//   meta.flow = true                      the defaults below
//   meta.flow = { host: ['turban', 'crashed'], loop: 0.5, captionY: 1340, zoom: false }
// Measured from the reference shorts the owner studies (Rick's Clips, 3 videos:
// 3.3–3.7 words/s, no pause over 0.15 s, 1–2 word captions about 70% down, no
// hard cuts, the picture never still). Only the technique is borrowed.
//   - captions: one or two words, white with an ink outline, swapped on the word (punch words gold)
//   - the zoom rhythm: the picture snaps in and out on the caption beats and keeps pushing
//   - a handheld drift, and every frame is a new drawing (no animating "on twos")
//   - no hard cuts: a 'cut' becomes a 0.25 s dissolve
//   - the host from the logo peeks up from the corner on the words in `host`
//   - loop: the last half second travels into the first frame; there is no outro card
import { createCanvas } from '@napi-rs/canvas';
import { clamp, ease } from '../../lib/core.mjs';
import { toon, HOST } from '../toon/character.mjs';
import { zoomPlan, applyZoom } from '../toon/zoom.mjs';
import { beatLines } from '../toon/overlays.mjs';

export const FLOW_DEFAULTS = { captionY: 1340, hostSize: 1.4, loop: 0.5, host: [], hostDur: 1.1, drift: 20, page: 22, zoom: { levels: [1, 1.05, 1.01, 1.07, 1.02, 1.06], push: 0.012, landing: 0.04, sway: 90 } };

const norm = w => String(w).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');

export function createFlow(meta, words, cuts) {
  if (!meta.flow) return null;
  const o = { ...FLOW_DEFAULTS, ...(meta.flow === true ? {} : meta.flow) };
  const W = meta.width, H = meta.height;
  const lines = beatLines(words, { captionWords: 2, captionChars: 13 });
  const punch = new Set([].concat(meta.punch || []).map(p => norm(p.word ?? p)));
  const zoomAt = o.zoom === false ? null : zoomPlan({ captionWords: 2, captionChars: 13, zoomBeat: o.zoom }, words, cuts, o.paintW || W, o.paintH || H);
  // the host's entrances: seconds, or the first time a word is said
  const peeks = [].concat(o.host || []).map(h => typeof h === 'number' ? h : words.find(w => norm(w.w).startsWith(norm(h)))?.start).filter(x => x != null);

  function captions(ctx, t) {
    const i = lines.findLastIndex(l => t >= l[0].start - 0.04);
    if (i < 0 || t > lines[i][lines[i].length - 1].end + 0.3) return false;
    const line = lines[i], text = line.map(w => w.w.replace(/[,;:]$/, '')).join(' ');
    let size = 92;
    ctx.save(); ctx.font = `900 ${size}px Franklin`;
    while (ctx.measureText(text).width > 900 && size > 56) ctx.font = `900 ${size -= 4}px Franklin`;
    const k = ease.outBack(clamp((t - line[0].start + 0.04) / 0.1));
    ctx.translate(W / 2, o.captionY); ctx.scale(0.88 + 0.12 * k, 0.88 + 0.12 * k);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.17; ctx.strokeStyle = '#1d1a17'; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = line.some(w => punch.has(norm(w.w))) ? '#ffd43b' : '#ffffff'; ctx.fillText(text, 0, 0);
    ctx.restore();
    return true;
  }

  // the host peeks up from the bottom-left corner, under the captions
  function host(ctx, t) {
    const at = peeks.find(p => t >= p && t < p + o.hostDur);
    if (at == null) return false;
    const u = t - at, up = ease.outBack(clamp(u / 0.22)) * (1 - ease.inCubic(clamp((u - o.hostDur + 0.2) / 0.2)));
    toon(ctx, 160, H + 20 + (1 - up) * 340 * o.hostSize, { ...HOST, s: o.hostSize, emotion: u < 0.5 ? 'deadpan' : 'smug' });
    return true;
  }

  // the last `o.loop` seconds travel from the ending into frame 0
  function loop(frame) {
    if (!o.loop) return frame;
    const first = createCanvas(W, H), last = createCanvas(W, H);
    let ready = false;
    const paint = (cv, t) => { const c = cv.getContext('2d'); c.save(); c.clearRect(0, 0, W, H); frame(c, t); c.restore(); };
    const place = (ctx, img, z, alpha) => { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.drawImage(img, -W / 2, -H * 0.45); ctx.restore(); };
    return function looped(main, t) {
      const from = meta.duration - o.loop;
      if (t <= from) return frame(main, t);
      if (!ready) { paint(first, 0); ready = true; }
      paint(last, t);
      const k = ease.inOut(clamp((t - from) / o.loop));
      place(main, last, 1 + 0.22 * k, 1);
      place(main, first, 1.16 - 0.16 * k, k);
    };
  }

  // the camera: the zoom rhythm, plus a handheld drift that never stops
  function camera(ctx, t, w, h) {
    if (zoomAt) applyZoom(ctx, zoomAt, t);
    const a = o.drift;
    if (!a) return;
    const z = 1 + (2.2 * a) / w;
    ctx.translate(w / 2 + a * Math.sin(t * 2.6), h / 2 + a * 0.8 * Math.cos(t * 2.1)); ctx.scale(z, z); ctx.rotate(0.006 * Math.sin(t * 1.7)); ctx.translate(-w / 2, -h / 2);
  }

  // the whole page floats a little too (captions and the hook card stay put)
  function pan(ctx, t) {
    const a = o.page;
    if (!a) return;
    const z = 1 + (2.4 * a) / W;
    ctx.translate(W / 2 + a * Math.sin(t * 2.3 + 1), H / 2 + a * Math.cos(t * 1.9)); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  }

  return { captions, host, loop, lines, peeks, camera, pan };
}
