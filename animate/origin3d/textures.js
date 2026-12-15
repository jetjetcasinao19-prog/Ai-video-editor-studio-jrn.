// Painted textures for walls, floors, roofs and ground. TEX[name](opts) → a repeating canvas texture.
//   brick plaster wood planks stone cobble roof tiles marble grass dirt sand snow asphalt carpet wallpaper iznik
import { THREE, canvasTex, rnd, TAU } from './lib.js';

const noise = (g, w, h, cols, n, r0, r1, a = 1) => { g.globalAlpha = a; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(r0, r1), rnd(r0, r1) * .7, rnd(TAU), 0, TAU); g.fill(); } g.globalAlpha = 1; };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const crack = (g, x, y, n = 5) => { g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { x += rnd(-14, 14); y += rnd(6, 16); g.lineTo(x, y); } g.stroke(); };

// hand-painted ground helpers (Dec 2026): soft colour clumps that wrap around the tile edges, grass blades, pebbles
const wrapFill = (g, w, h, x, y, r, paint) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue; paint(x + dx, y + dy); } };
const clumps = (g, w, h, n, rgb, r0, r1, a) => { for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h), r = rnd(r0, r1) * w / 1024; wrapFill(g, w, h, x, y, r, (cx, cy) => { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); }); } };
const rgbOf = (hex, k = 1) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(','); };
export const PAINT = {
  brick(g, w, h, o) { const c = o.color || '#a8523a'; g.fillStyle = o.mortar || '#c8b8a0'; g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 32, r++) for (let x = (r % 2) * -32; x < w; x += 64) { g.fillStyle = shade(c, rnd(.82, 1.12)); g.fillRect(x + 3, y + 3, 58, 26); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 3, y + 24, 58, 5); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, y + 3, 58, 4); }
    noise(g, w, h, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.06)'], 260, 2, 8); },
  plaster(g, w, h, o) { const c = o.color || '#e9d8b8'; g.fillStyle = c; g.fillRect(0, 0, w, h); noise(g, w, h, [shade(c, .9), shade(c, 1.06), shade(c, .95)], 500, 8, 40, .5);
    for (let i = 0; i < 3; i++) crack(g, rnd(w), rnd(h * .6)); g.fillStyle = 'rgba(90,60,30,.08)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(30, 80), rnd(20, 60), 0, 0, TAU); g.fill(); } },
  wood(g, w, h, o) { const c = o.color || '#a0683e', n = o.boards || 8, bw = h / n;
    for (let i = 0; i < n; i++) { g.fillStyle = shade(c, rnd(.85, 1.12)); g.fillRect(0, i * bw, w, bw - 3); g.strokeStyle = 'rgba(60,30,10,.22)'; g.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const y = i * bw + rnd(4, bw - 6); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd(-4, 4), w * .6, y + rnd(-4, 4), w, y); g.stroke(); }
      g.fillStyle = '#4a2a14'; g.fillRect(0, i * bw + bw - 3, w, 3); g.fillRect((i * 137) % w, i * bw, 3, bw); circleK(g, rnd(w), i * bw + bw / 2, rnd(3, 7)); } },
  planks(g, w, h, o) { g.save(); g.translate(w, 0); g.rotate(Math.PI / 2); PAINT.wood(g, h, w, o); g.restore(); },
  stone(g, w, h, o) { const c = o.color || '#9a9088'; g.fillStyle = shade(c, .7); g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 64, r++) for (let x = (r % 2) * -48; x < w; x += 96) { g.fillStyle = shade(c, rnd(.85, 1.15)); g.beginPath(); g.roundRect(x + 4, y + 4, 88 + rnd(-6, 6), 56, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 10, y + 8, 70, 6); }
    noise(g, w, h, ['rgba(0,0,0,.1)', 'rgba(255,255,255,.05)'], 300, 2, 7); },
  cobble(g, w, h, o) { const c = o.color || '#8a7f78', k = w / 1024; g.fillStyle = shade(c, .5); g.fillRect(0, 0, w, h);   // irregular stones, dark gaps, a lit top on each
    for (let y = 0, r = 0; y < h; y += 52 * k, r++) for (let x = (r % 2) * 34 * k; x < w; x += 68 * k) { const cx = x + rnd(-6, 6) * k, cy = y + rnd(-4, 4) * k, sw = rnd(52, 64) * k, sh = rnd(38, 48) * k, col = shade(c, rnd(.82, 1.18));
      wrapFill(g, w, h, cx, cy, sw, (px, py) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.roundRect(px - sw / 2 + 3 * k, py - sh / 2 + 4 * k, sw, sh, 15 * k); g.fill();
        g.fillStyle = col; g.beginPath(); g.roundRect(px - sw / 2, py - sh / 2, sw, sh, 15 * k); g.fill();
        const hl = g.createRadialGradient(px - sw * .2, py - sh * .25, 1, px - sw * .2, py - sh * .25, sw * .5); hl.addColorStop(0, 'rgba(255,255,255,.3)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.roundRect(px - sw / 2, py - sh / 2, sw, sh, 15 * k); g.fill(); }); }
    clumps(g, w, h, 26, '40,30,20', 80, 200, .2); },
  roof(g, w, h, o) { const c = o.color || '#a8452f'; g.fillStyle = shade(c, .6); g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 26, r++) for (let x = (r % 2) * -20; x < w; x += 40) { g.fillStyle = shade(c, rnd(.85, 1.15)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 38, y); g.lineTo(x + 38, y + 20); g.quadraticCurveTo(x + 19, y + 30, x, y + 20); g.fill(); } },
  tiles(g, w, h, o) { const a = o.color || '#e9ddc6', b = o.color2 || '#5b4650', n = o.n || 4, s = w / n;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { g.fillStyle = shade((x + y) % 2 ? a : b, rnd(.94, 1.04)); g.fillRect(x * s, y * s, s, s); g.strokeStyle = 'rgba(40,20,20,.4)'; g.lineWidth = 3; g.strokeRect(x * s, y * s, s, s); }
    noise(g, w, h, ['rgba(255,255,255,.1)'], 60, 10, 40, .6); },
  marble(g, w, h, o) { g.fillStyle = o.color || '#ece6dc'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,110,100,.25)'; for (let i = 0; i < 18; i++) { g.lineWidth = rnd(1, 3); g.beginPath(); let x = rnd(w), y = 0; g.moveTo(x, y); while (y < h) { x += rnd(-30, 30); y += rnd(20, 50); g.lineTo(x, y); } g.stroke(); } },
  grass(g, w, h, o) { const c = o.color || '#76b452', k = w / 1024; g.fillStyle = c; g.fillRect(0, 0, w, h);   // clumps of light and dark, thousands of blades, a few flowers
    clumps(g, w, h, 40, rgbOf(c, .72), 60, 170, .5); clumps(g, w, h, 30, rgbOf(c, 1.25), 50, 130, .4);
    noise(g, w, h, [shade(c, .86), shade(c, 1.1), shade(c, .78)], 1200, 3 * k, 9 * k, .7);
    g.lineCap = 'round'; for (let i = 0; i < 2800; i++) { const x = rnd(w), y = rnd(h), l = rnd(8, 22) * k, a = -Math.PI / 2 + rnd(-.45, .45); g.strokeStyle = [shade(c, .66), shade(c, 1.22), shade(c, .8), shade(c, 1.32)][i % 4]; g.lineWidth = rnd(1.6, 3.2) * k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + 3 * k, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    const nf = o.flowers ? 90 : 26; for (let i = 0; i < nf; i++) { g.fillStyle = ['#fff', '#ffd23a', '#e85a8a', '#fff6c0'][i % 4]; g.beginPath(); g.arc(rnd(w), rnd(h), 3.4 * k, 0, TAU); g.fill(); } },
  dirt(g, w, h, o) { const c = o.color || '#9a7048', k = w / 1024; g.fillStyle = c; g.fillRect(0, 0, w, h);   // clumps, pebbles with shadows, a few cracks
    clumps(g, w, h, 40, rgbOf(c, .78), 60, 180, .45); clumps(g, w, h, 30, rgbOf(c, 1.22), 50, 140, .35);
    noise(g, w, h, [shade(c, .85), shade(c, 1.12), shade(c, .75)], 1600, 2 * k, 8 * k);
    for (let i = 0; i < 240; i++) { const x = rnd(w), y = rnd(h), r = rnd(3, 9) * k; g.fillStyle = 'rgba(40,25,15,.3)'; g.beginPath(); g.ellipse(x + 2 * k, y + 3 * k, r, r * .7, 0, 0, TAU); g.fill(); g.fillStyle = shade(c, rnd(1.05, 1.35)); g.beginPath(); g.ellipse(x, y, r, r * .7, 0, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(50,32,18,.35)'; g.lineWidth = 2 * k; for (let i = 0; i < 24; i++) { let x = rnd(w), y = rnd(h); g.beginPath(); g.moveTo(x, y); for (let n = 0; n < 5; n++) { x += rnd(-30, 30) * k; y += rnd(-30, 30) * k; g.lineTo(x, y); } g.stroke(); } },
  sand(g, w, h, o) { const c = o.color || '#d9a05b', k = w / 1024; g.fillStyle = c; g.fillRect(0, 0, w, h);   // wind ripples + grains
    clumps(g, w, h, 30, rgbOf(c, 1.15), 80, 200, .45); clumps(g, w, h, 26, rgbOf(c, .8), 60, 160, .3);
    g.lineWidth = 3 * k; for (let y = 0; y < h; y += 26 * k) { g.strokeStyle = Math.round(y / (26 * k)) % 2 ? `rgba(${rgbOf(c, .7)},.35)` : `rgba(${rgbOf(c, 1.25)},.45)`; g.beginPath(); for (let x = 0; x <= w; x += 16 * k) g.lineTo(x, y + Math.sin(x / w * TAU * 3 + y * .3) * 6 * k + Math.sin(x / w * TAU) * 9 * k); g.stroke(); }
    noise(g, w, h, [shade(c, .9), shade(c, 1.1), shade(c, .82)], 1800, 1.5 * k, 5 * k); },
  snow(g, w, h) { g.fillStyle = '#eef3f8'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#dfe8f2', '#ffffff', '#d2deea'], 700, 6, 22, .8); g.fillStyle = 'rgba(160,190,230,.25)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(30, 70), rnd(6, 12), 0, 0, TAU); g.fill(); } },
  asphalt(g, w, h) { g.fillStyle = '#4a4a50'; g.fillRect(0, 0, w, h); noise(g, w, h, ['#55555c', '#404046', '#5e5e66'], 1600, 1, 4); g.strokeStyle = 'rgba(20,20,20,.4)'; for (let i = 0; i < 4; i++) crack(g, rnd(w), rnd(h)); },
  carpet(g, w, h, o) { const c = o.color || '#8e2a30'; g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = o.trim || '#e2b64a'; g.lineWidth = 10; g.strokeRect(40, 40, w - 80, h - 80); g.lineWidth = 4; g.strokeRect(70, 70, w - 140, h - 140);
    for (let i = 0; i < 6; i++) { g.save(); g.translate(w / 2, h / 2); g.rotate(i * Math.PI / 3); g.fillStyle = o.trim || '#e2b64a'; g.beginPath(); g.ellipse(0, -80, 18, 50, 0, 0, TAU); g.fill(); g.restore(); }
    noise(g, w, h, [shade(c, .85), shade(c, 1.1)], 900, 1, 4); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.ellipse(w / 2, h / 2, w * .3, h * .2, 0, 0, TAU); g.fill(); },
  wallpaper(g, w, h, o) { const c = o.color || '#c9a77a', c2 = o.color2 || 'rgba(255,255,255,.2)'; g.fillStyle = c; g.fillRect(0, 0, w, h);
    g.fillStyle = c2; for (let y = 32; y < h; y += 96) for (let x = (y / 96 % 2) * 48 + 24; x < w; x += 96) { for (let p = 0; p < 5; p++) { g.save(); g.translate(x, y); g.rotate(p * TAU / 5); g.beginPath(); g.ellipse(0, -12, 7, 13, 0, 0, TAU); g.fill(); g.restore(); } }
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 2, h); },
  stripes(g, w, h, o) { g.fillStyle = o.color || '#7a3b32'; g.fillRect(0, 0, w, h); g.fillStyle = o.color2 || 'rgba(255,255,255,.12)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h); noise(g, w, h, ['rgba(0,0,0,.05)'], 200, 10, 50, .5); },
  iznik(g, w, h) { const t = w / 2; g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) { g.fillStyle = '#1f4fa0'; for (const [cx, cy] of [[x, y], [x + t, y], [x, y + t], [x + t, y + t]]) { g.beginPath(); g.arc(cx, cy, t * .22, 0, TAU); g.fill(); }
      g.fillStyle = '#c4371f'; g.beginPath(); g.ellipse(x + t / 2, y + t / 2, t * .12, t * .2, 0, 0, TAU); g.fill(); g.fillStyle = '#2aa0b0'; g.beginPath(); g.arc(x + t / 2, y + t / 2 + t * .22, t * .06, 0, TAU); g.fill(); g.strokeStyle = '#1f4fa0'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, t - 4, t - 4); } },
};
function circleK(g, x, y, r) { g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, TAU); g.stroke(); }
/** TEX(name, repeat, opts) — a shared texture (made once per name + options) */
const cache = new Map();
export function TEX(name, repeat = [1, 1], o = {}) {
  const key = name + JSON.stringify(o) + repeat;
  const px = ['grass', 'dirt', 'sand', 'cobble'].includes(name) ? 1024 : 512;   // grounds fill the frame: paint them finer
  if (!cache.has(key)) cache.set(key, canvasTex(px, px, (g, w, h) => PAINT[name](g, w, h, o), repeat));
  return cache.get(key);
}
/** a wall texture with the corners and the floor line darkened (baked shading, no render cost) */
export function wallTex(name, repeat, o = {}) {
  return canvasTex(1024, 512, (g, w, h) => {
    const [c, gg] = [document.createElement('canvas'), null]; c.width = 512; c.height = 512; PAINT[name](c.getContext('2d'), 512, 512, o);
    for (let x = 0; x < repeat[0]; x++) g.drawImage(c, x * w / repeat[0], 0, w / repeat[0], h);
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.28)'); v.addColorStop(.18, 'rgba(0,0,0,0)'); v.addColorStop(.82, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    const hz = g.createLinearGradient(0, 0, w, 0); hz.addColorStop(0, 'rgba(0,0,0,.3)'); hz.addColorStop(.08, 'rgba(0,0,0,0)'); hz.addColorStop(.92, 'rgba(0,0,0,0)'); hz.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = hz; g.fillRect(0, 0, w, h);
  });
}
