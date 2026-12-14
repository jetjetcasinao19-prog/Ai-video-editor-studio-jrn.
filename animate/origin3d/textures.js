// Painted textures for walls, floors, roofs and ground. TEX[name](opts) → a repeating canvas texture.
//   brick plaster wood planks stone cobble roof tiles marble grass dirt sand snow asphalt carpet wallpaper iznik
import { THREE, canvasTex, rnd, TAU } from './lib.js';

const noise = (g, w, h, cols, n, r0, r1, a = 1) => { g.globalAlpha = a; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(r0, r1), rnd(r0, r1) * .7, rnd(TAU), 0, TAU); g.fill(); } g.globalAlpha = 1; };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const crack = (g, x, y, n = 5) => { g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { x += rnd(-14, 14); y += rnd(6, 16); g.lineTo(x, y); } g.stroke(); };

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
  cobble(g, w, h, o) { const c = o.color || '#8a7f78'; g.fillStyle = shade(c, .6); g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 30) for (let x = (y / 30 % 2) * 18; x < w; x += 36) { g.fillStyle = shade(c, rnd(.8, 1.2)); g.beginPath(); g.ellipse(x + 18, y + 15, 16, 12, rnd(-.3, .3), 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.ellipse(x + 14, y + 11, 8, 4, 0, 0, TAU); g.fill(); } },
  roof(g, w, h, o) { const c = o.color || '#a8452f'; g.fillStyle = shade(c, .6); g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 26, r++) for (let x = (r % 2) * -20; x < w; x += 40) { g.fillStyle = shade(c, rnd(.85, 1.15)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 38, y); g.lineTo(x + 38, y + 20); g.quadraticCurveTo(x + 19, y + 30, x, y + 20); g.fill(); } },
  tiles(g, w, h, o) { const a = o.color || '#e9ddc6', b = o.color2 || '#5b4650', n = o.n || 4, s = w / n;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { g.fillStyle = shade((x + y) % 2 ? a : b, rnd(.94, 1.04)); g.fillRect(x * s, y * s, s, s); g.strokeStyle = 'rgba(40,20,20,.4)'; g.lineWidth = 3; g.strokeRect(x * s, y * s, s, s); }
    noise(g, w, h, ['rgba(255,255,255,.1)'], 60, 10, 40, .6); },
  marble(g, w, h, o) { g.fillStyle = o.color || '#ece6dc'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,110,100,.25)'; for (let i = 0; i < 18; i++) { g.lineWidth = rnd(1, 3); g.beginPath(); let x = rnd(w), y = 0; g.moveTo(x, y); while (y < h) { x += rnd(-30, 30); y += rnd(20, 50); g.lineTo(x, y); } g.stroke(); } },
  grass(g, w, h, o) { const c = o.color || '#76b452'; g.fillStyle = c; g.fillRect(0, 0, w, h); noise(g, w, h, [shade(c, .86), shade(c, 1.1), shade(c, .78)], 700, 4, 16, .7);
    g.lineWidth = 2; for (let i = 0; i < 1400; i++) { const x = rnd(w), y = rnd(h); g.strokeStyle = i % 2 ? shade(c, .7) : shade(c, 1.18); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(5, 11)); g.stroke(); }
    if (o.flowers) for (let i = 0; i < 40; i++) { g.fillStyle = ['#fff', '#ffd23a', '#e85a8a'][i % 3]; g.beginPath(); g.arc(rnd(w), rnd(h), 3, 0, TAU); g.fill(); } },
  dirt(g, w, h, o) { const c = o.color || '#9a7048'; g.fillStyle = c; g.fillRect(0, 0, w, h); noise(g, w, h, [shade(c, .85), shade(c, 1.12), shade(c, .75)], 900, 2, 12); },
  sand(g, w, h, o) { PAINT.dirt(g, w, h, { color: o.color || '#d9a05b' }); },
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
  if (!cache.has(key)) cache.set(key, canvasTex(512, 512, (g, w, h) => PAINT[name](g, w, h, o), repeat));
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
