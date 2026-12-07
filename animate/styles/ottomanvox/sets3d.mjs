// Ready-made 3D sets for the OTTOMAN VOX 2.5D world (world3d.mjs).
// Each set builds its geometry into a world, places named stage spots for the
// 2D characters, picks a lighting preset and suggests a camera. Every set is
// lit like a film set: one key light, warm practical lights (lamps, candles,
// lanterns, windows) and fog for depth.
//
//   divan     an Ottoman palace hall: İznik-tiled walls, an arcade of arches,
//             columns, hanging mosque lamps, a carpet, light beams from windows
//   street    an old Istanbul street at dusk: wooden houses with overhanging
//             upper floors, lanterns, cobbles, a domed mosque and minarets at the end
//   study     a scholar's desk in 3D — the Vox research desk made real: papers,
//             maps and clippings lying on the table, books, an oil lamp, shelves
//   maproom   a war-council table with a big map on it, tokens and candles
//   landscape rolling hills, fields, a river, cypresses, distant mountains
//   harbor    a quay at dusk, galleys on the water, a skyline of domes
//   camp      an army camp at night: tents, a campfire
//   room      a plain room (any era): walls, a window with light, a table
//   lab       an old laboratory: glassware, coloured liquids, bottle shelves, a flame, steam
//   ward      a long 1800s hospital ward: iron beds, tall bright windows
//   theater   a surgical amphitheatre: tiers of onlookers round the table, a skylight
//   forum     a Roman forum: temple front, colonnades, the speakers' platform
//   battlefield two armies in ranks with spears and banners, smoke, embers
//   workshop  an inventor's workshop: workbench, pegboard of tools, hanging lamp
//   city      a terrace over the Bosphorus at dusk: domes, minarets, galleys
// Each set has `amb` — the ambience bed the soundtrack lays under it.
//
// set(name, w, o) → { cam: suggested move options, light, rays, dust }
import { clamp, lerp, rng, TAU } from '../../lib/core.mjs';
import * as kit from '../ottoman/kit.mjs';
import { texture, v3 } from './world3d.mjs';

const P = kit.P;

// ---------- textures (cached) ----------
export const TEX = {
  iznik: () => texture('iznik', 256, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1d3f8f'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.save(); c.translate(w / 2, h / 2);
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#1d3f8f'; c.beginPath(); c.ellipse(0, -70, 26, 50, 0, 0, TAU); c.fill(); c.fillStyle = '#2a9c93'; c.beginPath(); c.ellipse(0, -66, 12, 30, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.save(); c.rotate(Math.PI / 4); kit.tulip(c, 0, -60, 0.9, '#c4371f'); c.restore(); }
    c.fillStyle = '#c4371f'; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    c.restore();
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { c.fillStyle = '#2a9c93'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); }
  }),
  marble: () => texture('marble', 256, 256, (c, w, h) => {
    c.fillStyle = '#e8e0d0'; c.fillRect(0, 0, w, h); const R = rng(5);
    c.strokeStyle = 'rgba(120,110,100,0.28)'; c.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { c.beginPath(); let x = R() * w, y = 0; c.moveTo(x, y); while (y < h) { x += (R() - 0.5) * 40; y += 20 + R() * 20; c.lineTo(x, y); } c.stroke(); }
    c.strokeStyle = 'rgba(80,60,40,0.4)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }),
  carpet: () => texture('carpet', 512, 768, (c, w, h) => {
    c.fillStyle = '#8e2414'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#20408f'; c.fillRect(0, 0, w, 60); c.fillRect(0, h - 60, w, 60); c.fillRect(0, 0, 60, h); c.fillRect(w - 60, 0, 60, h);
    c.strokeStyle = '#ecd57a'; c.lineWidth = 6; c.strokeRect(66, 66, w - 132, h - 132); c.strokeRect(20, 20, w - 40, h - 40);
    c.fillStyle = '#c9a227'; c.beginPath(); c.moveTo(w / 2, h * 0.2); c.lineTo(w * 0.8, h / 2); c.lineTo(w / 2, h * 0.8); c.lineTo(w * 0.2, h / 2); c.closePath(); c.fill();
    c.fillStyle = '#20408f'; c.beginPath(); c.moveTo(w / 2, h * 0.3); c.lineTo(w * 0.68, h / 2); c.lineTo(w / 2, h * 0.7); c.lineTo(w * 0.32, h / 2); c.closePath(); c.fill();
    c.fillStyle = '#ecd57a'; c.beginPath(); c.arc(w / 2, h / 2, 40, 0, TAU); c.fill();
    for (let i = 0; i < 14; i++) { kit.carnation(c, 110 + (i % 2) * (w - 220), 120 + Math.floor(i / 2) * 85, 0.7, '#ecd57a'); }
    for (let x = 0; x < w; x += 16) { c.fillStyle = '#efe2c0'; c.fillRect(x, -2, 4, 10); c.fillRect(x, h - 8, 4, 10); }
  }),
  planks: () => texture('planks', 256, 256, (c, w, h) => {
    const R = rng(8);
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#7a4a2a', '#865434', '#6e4224', '#8a5a36'][i]; c.fillRect(0, i * 64, w, 64); c.strokeStyle = 'rgba(40,20,8,0.5)'; c.lineWidth = 2; c.strokeRect(0, i * 64, w, 64); for (let k = 0; k < 6; k++) { c.strokeStyle = 'rgba(40,20,8,0.18)'; c.beginPath(); const y = i * 64 + 8 + R() * 48; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y + 2); c.stroke(); } }
  }),
  plaster: () => texture('plaster', 256, 256, (c, w, h) => {
    c.fillStyle = '#d9c7a4'; c.fillRect(0, 0, w, h); const R = rng(4);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '120,95,60'},${0.04 + R() * 0.05})`; c.beginPath(); c.arc(R() * w, R() * h, 4 + R() * 18, 0, TAU); c.fill(); }
  }),
  cobble: () => texture('cobble', 256, 256, (c, w, h) => {
    c.fillStyle = '#5a5048'; c.fillRect(0, 0, w, h); const R = rng(6);
    for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -16 : 0; x < w; x += 32) { c.fillStyle = `rgb(${120 + R() * 30},${110 + R() * 25},${98 + R() * 20})`; c.beginPath(); c.roundRect(x + 2, y + 2, 28, 28, 8); c.fill(); }
  }),
  books: () => texture('books', 512, 256, (c, w, h) => {
    c.fillStyle = '#3a2416'; c.fillRect(0, 0, w, h); const R = rng(9), cols = ['#8e2414', '#20408f', '#3d6b4f', '#6a4a7a', '#c9a227', '#7a4a2a', '#2a9c93'];
    for (const row of [0, 1]) { let x = 6; while (x < w - 10) { const bw = 14 + R() * 18, bh = 90 + R() * 26; c.fillStyle = cols[Math.floor(R() * cols.length)]; c.fillRect(x, row * 128 + 120 - bh, bw, bh); c.fillStyle = 'rgba(236,213,122,0.7)'; c.fillRect(x + 2, row * 128 + 120 - bh + 12, bw - 4, 3); x += bw + 2; } c.fillStyle = '#5a3a22'; c.fillRect(0, row * 128 + 120, w, 8); }
  }),
  bottles: () => texture('bottles', 512, 256, (c, w, h) => {
    c.fillStyle = '#3a2416'; c.fillRect(0, 0, w, h); const R = rng(31), cols = ['#2a9c93', '#c9a227', '#8e2414', '#3d6b4f', '#20408f', '#d8cdb8', '#7a4a7a'];
    for (const row of [0, 1]) { c.fillStyle = '#5a3a22'; c.fillRect(0, row * 128 + 118, w, 10); let x = 8; while (x < w - 20) { const bw = 16 + R() * 20, bh = 40 + R() * 56, col = cols[Math.floor(R() * cols.length)];
      c.fillStyle = col; c.globalAlpha = 0.85; c.beginPath(); c.roundRect(x, row * 128 + 118 - bh, bw, bh, 5); c.fill(); c.fillRect(x + bw * 0.3, row * 128 + 118 - bh - 12, bw * 0.4, 14); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 3, row * 128 + 118 - bh + 6, 3, bh - 14); c.fillStyle = '#efe2c0'; c.fillRect(x + 2, row * 128 + 118 - bh * 0.55, bw - 4, 10); x += bw + 6 + R() * 8; } }
  }),
  pegboard: () => texture('pegboard', 512, 256, (c, w, h) => {
    c.fillStyle = '#9a7a52'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,24,10,0.5)'; for (let y = 12; y < h; y += 24) for (let x = 12; x < w; x += 24) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); }
    c.strokeStyle = '#2a2220'; c.lineCap = 'round';
    for (const [x, y, l, a, lw] of [[60, 40, 120, 0.2, 9], [150, 30, 100, 1.5, 7], [240, 50, 140, 1.2, 6], [330, 40, 110, 1.57, 10], [420, 60, 120, 0.9, 8], [90, 160, 90, 1.57, 6], [200, 150, 120, 0.4, 5], [380, 170, 80, 1.57, 12]]) { c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l * 0.2, y + Math.sin(a) * l); c.stroke(); }
    c.strokeStyle = '#6a6a6a'; c.lineWidth = 6; for (const [x, y, r] of [[470, 190, 30], [300, 200, 22]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)); c.stroke(); } }
  }),
  windows: (lit = 0.35) => texture('windows' + lit, 256, 512, (c, w, h) => {
    const R = rng(9); c.fillStyle = '#d8e2ea'; c.fillRect(0, 0, w, h);
    for (let y = 18; y < h - 20; y += 38) for (let x = 16; x < w - 20; x += 40) { c.fillStyle = R() < lit ? '#ffe9a8' : '#5a7aa0'; c.fillRect(x, y, 26, 26); c.strokeStyle = '#1b1612'; c.lineWidth = 3; c.strokeRect(x, y, 26, 26); }
  }),
  checker: () => texture('checker', 256, 256, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#4a3c30' : '#cbbda4'; c.fillRect(x * 64, y * 64, 64, 64); } }),
  paving: () => texture('paving', 256, 256, (c, w, h) => {
    c.fillStyle = '#b8a888'; c.fillRect(0, 0, w, h); const R = rng(12);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -48 : 0; x < w; x += 96) { c.fillStyle = `rgb(${190 + R() * 25},${175 + R() * 22},${145 + R() * 20})`; c.fillRect(x + 2, y + 2, 92, 60); }
  }),
  brick: () => texture('brick', 256, 256, (c, w, h) => {
    c.fillStyle = '#6a4a3a'; c.fillRect(0, 0, w, h); const R = rng(14);
    for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { c.fillStyle = `rgb(${150 + R() * 30},${80 + R() * 20},${60 + R() * 15})`; c.fillRect(x + 2, y + 2, 60, 28); }
  }),
  canvasCloth: () => texture('cloth', 128, 128, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,90,50,0.25)'; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } }),
};

// ---------- reusable pieces ----------
export function mosqueLamp(w, x, y, z, color = '#ffc25a', o = {}) {
  w.cyl([x, y - 0.18, z], 0.12, 0.22, '#c9a227', { n: 8, ink: 0.1, emit: 0.4 });
  w.lamp([x, y - 0.05, z], color, { i: o.i ?? 1.2, r: o.r ?? 3.4, size: 0.55, bodySize: 0.09 });
  w.poly([[x - 0.01, y + 0.05, z], [x + 0.01, y + 0.05, z], [x + 0.01, y + 1.4, z], [x - 0.01, y + 1.4, z]], '#2a1c12', { double: true, ink: 0 });
}
export function cypress(w, x, z, h = 4, seed = 1) {
  w.cyl([x, 0, z], 0.08, 0.4, '#5a3a22', { n: 5 });
  w.cone([x, 0.3, z], 0.55 * h / 4, h * 0.6, '#24573a', { n: 7, ink: 0.12 });
  w.cone([x, 0.3 + h * 0.35, z], 0.42 * h / 4, h * 0.65, '#2d6a45', { n: 7, ink: 0.12 });
}
export function house(w, x, z, o = {}) {
  const wid = o.w ?? 3, dep = o.d ?? 3, f1 = o.h1 ?? 2.6, f2 = o.h2 ?? 2.4, face = o.face ?? 1, col = o.color || '#c98a4a', R = rng(o.seed || 3);
  const out = face * 0.5; // the upper floor juts out over the street (cumba)
  w.box([x, 0, z], [dep, f1, wid], col, { ink: 0.35 });
  w.box([x + out, f1, z], [dep + Math.abs(out) * 2 * 0.5, f2, wid + 0.2], o.upper || '#a86a3a', { ink: 0.35 });
  // hipped roof
  w.cone([x + out, f1 + f2, z], Math.max(dep, wid) * 0.78, 1.3, o.roof || '#8e3a24', { n: 4, ink: 0.3 });
  // windows facing the street (lit at night)
  const fx = x + face * (dep / 2 + Math.abs(out) * 0.5 + 0.02) + out * 0.5, lit = o.lit ?? 0;
  for (let i = 0; i < 2; i++) for (const [yy, hh] of [[f1 + 0.6, 1.1], [0.9, 1.0]]) {
    const zz = z - wid / 4 + i * wid / 2, xx = yy > f1 ? fx : x + face * (dep / 2 + 0.02);
    const on = R() < lit;
    w.poly(face > 0 ? [[xx, yy, zz + 0.35], [xx, yy, zz - 0.35], [xx, yy + hh, zz - 0.35], [xx, yy + hh, zz + 0.35]] : [[xx, yy, zz - 0.35], [xx, yy, zz + 0.35], [xx, yy + hh, zz + 0.35], [xx, yy + hh, zz - 0.35]], on ? '#ffcf7a' : '#3a2a22', { emit: on ? 1 : 0, ink: 0.4 });
    if (on && i === 0 && yy > f1) w.lamp([xx + face * 0.4, yy + 0.5, zz], '#ffb45a', { i: 0.7, r: 2.4, glow: false, body: false });
  }
  if (o.door !== false) w.poly(face > 0 ? [[x + face * (dep / 2 + 0.02), 0, z + 0.45], [x + face * (dep / 2 + 0.02), 0, z - 0.45], [x + face * (dep / 2 + 0.02), 1.9, z - 0.45], [x + face * (dep / 2 + 0.02), 1.9, z + 0.45]] : [[x + face * (dep / 2 + 0.02), 0, z - 0.45], [x + face * (dep / 2 + 0.02), 0, z + 0.45], [x + face * (dep / 2 + 0.02), 1.9, z + 0.45], [x + face * (dep / 2 + 0.02), 1.9, z - 0.45]], '#4a2a18', { ink: 0.5 });
}
export function mosque(w, x, z, s = 1, o = {}) {
  const c = o.color || '#d8cdb8';
  w.box([x, 0, z], [8 * s, 4 * s, 8 * s], c, { ink: 0.25 });
  w.cyl([x, 4 * s, z], 2.6 * s, 0.8 * s, c, { n: 14 });
  w.dome([x, 4.8 * s, z], 2.6 * s, o.dome || '#8a9aa6', { n: 16, rings: 6, finial: '#c9a227' });
  for (const sx of [-1, 1]) { w.box([x + sx * 3 * s, 4 * s, z + 2.6 * s], [1.6 * s, 1 * s, 1.6 * s], c, { ink: 0.2 }); w.dome([x + sx * 3 * s, 5 * s, z + 2.6 * s], 0.8 * s, o.dome || '#8a9aa6', { n: 10, rings: 4 }); }
  for (const [mx, mz] of o.minarets || [[-5.2, 4.2], [5.2, 4.2]]) {
    w.cyl([x + mx * s, 0, z + mz * s], 0.45 * s, 12 * s, c, { n: 10 });
    w.cyl([x + mx * s, 8.5 * s, z + mz * s], 0.7 * s, 0.25 * s, c, { n: 10 });
    w.cone([x + mx * s, 12 * s, z + mz * s], 0.5 * s, 3 * s, o.dome || '#8a9aa6', { n: 10 });
  }
}
// What stands on the horizon of the street, harbor and city sets: o.skyline =
//   'ottoman' (domes and minarets — the default), 'modern' (towers with lit windows), 'town' (houses,
//   a church spire, a water tower), 'none', or a function (w) => { … } that builds your own.
function horizon(w, o, z, ottoman) {
  const k = o.skyline ?? 'ottoman';
  if (typeof k === 'function') return k(w, z);
  if (k === 'ottoman') return ottoman();
  const R = rng(17);
  if (k === 'modern') {
    for (let i = 0; i < 22; i++) { const x = -70 + i * 6.6 + R() * 2, zz = z - R() * 14, h = 8 + R() * 22, wd = 4 + R() * 3; w.box([x, 0, zz], [wd, h, 4], ['#9ab0c4', '#b8c4cc', '#8a9aac', '#c4b8a8'][i % 4], { ink: 0.3, frontTex: TEX.windows(0.25 + R() * 0.3) }); }
    w.cyl([8, 0, z - 6], 0.8, 30, '#c4ccd4', { n: 8 }); w.cone([8, 30, z - 6], 0.8, 8, '#c4ccd4', { n: 8 });
  } else if (k === 'town') {
    for (let i = 0; i < 16; i++) { const x = -48 + i * 6.2 + R() * 2, zz = z + R() * 6, h = 3 + R() * 2.5, wd = 4 + R() * 1.5;
      w.box([x, 0, zz], [wd, h, 4], ['#e8d8b8', '#c98a6a', '#a8c4d8', '#e8c46a', '#f0efe8'][i % 5], { ink: 0.4 });
      w.poly([[x - wd / 2 - 0.3, h, zz + 2.1], [x + wd / 2 + 0.3, h, zz + 2.1], [x, h + 2, zz + 2.1]], ['#a8382a', '#5a4a6a', '#3a5a7a'][i % 3], { ink: 0.6 }); }
    w.box([-12, 0, z - 4], [3, 10, 3], '#f0efe8', { ink: 0.5 }); w.cone([-12, 10, z - 4], 2.2, 7, '#5a4a6a', { n: 4, ink: 0.5 }); // the church spire
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.cyl([22 + dx * 1.6, 0, z - 6 + dz * 1.6], 0.15, 9, '#7a7a7a', { n: 4 });
    w.cyl([22, 9, z - 6], 2.6, 3.2, '#c4ccd4', { n: 12, ink: 0.5 }); w.cone([22, 12.2, z - 6], 2.8, 1.6, '#8a9aa6', { n: 12, ink: 0.5 }); // the water tower
  }
}
// a steamship (o.ships = 'steamer' on the harbor and city sets)
export function steamer(w, x, z, s = 1, t = 0, o = {}) {
  const bob = Math.sin(t * 1.4 + x) * 0.04;
  w.box([x, -0.35 + bob, z], [2.2 * s, 1.1 * s, 8 * s], o.hull || '#2a2a34', { ink: 0.5, top: '#b8a888' });
  w.box([x, 0.75 * s + bob, z + 0.6 * s], [1.8 * s, 1.0 * s, 3.2 * s], '#f4f0e6', { ink: 0.5 });
  w.cyl([x, 1.75 * s + bob, z + 0.2 * s], 0.32 * s, 1.6 * s, o.funnel || '#c4371f', { n: 8, ink: 0.5 });
  w.cyl([x, 3.2 * s + bob, z + 0.2 * s], 0.34 * s, 0.25 * s, '#1b1612', { n: 8 });
  if (w.smoke && o.smoke !== false) w.smoke([x, 3.5 * s + bob, z + 0.2 * s], { color: '#8a8a8a', size: 0.7 * s, rise: 4, alpha: 0.35, n: 6 });
}
const ships = (w, o, list, t) => { const k = o.ships ?? 'galley'; if (k === 'none' || k === false) return; for (const [x, z, sc, so] of list) (k === 'steamer' ? steamer : galley)(w, x, z, sc, t, so || {}); };

export function galley(w, x, z, s = 1, t = 0, o = {}) {
  const bob = Math.sin(t * 1.5 + x) * 0.05;
  w.box([x, -0.3 + bob, z], [1.6 * s, 0.7 * s, 7 * s], o.hull || '#5a3a22', { ink: 0.4, top: '#7a5a3a' });
  w.cyl([x, 0.4 + bob, z], 0.08 * s, 5 * s, '#4a2a18', { n: 5 });
  w.poly([[x, 1.2 * s + bob, z + 1.8 * s], [x, 1.2 * s + bob, z - 1.8 * s], [x, 4.6 * s + bob, z - 0.2 * s]], o.sail || '#efe2c0', { double: true, ink: 0.4 });
}
export function table(w, x, z, wid, dep, h = 0.92, o = {}) {
  w.box([x, h - 0.08, z], [wid, 0.08, dep], o.color || '#7a4a2a', { topTex: o.topTex || TEX.planks(), ink: 0.4 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.box([x + dx * (wid / 2 - 0.1), 0, z + dz * (dep / 2 - 0.1)], [0.09, h - 0.08, 0.09], '#5a3420', { ink: 0.3 });
  return h;
}

// ---------- the sets ----------
// a flask / bottle of coloured liquid (glows a little)
export function flask(w, x, y, z, color = '#2a9c93', s = 1) {
  w.cyl([x, y, z], 0.07 * s, 0.14 * s, color, { n: 8, emit: 0.35, ink: 0.3 });
  w.cone([x, y + 0.14 * s, z], 0.07 * s, 0.12 * s, '#d8e8e8', { n: 8, ink: 0.3 });
  w.cyl([x, y + 0.24 * s, z], 0.02 * s, 0.08 * s, '#d8e8e8', { n: 6, ink: 0.3 });
}
// a hospital bed (iron frame, white sheet, pillow): x, z, facing +x (head at -x)
export function bed(w, x, z, o = {}) {
  const hd = o.flip ? 1 : -1; // the head end: -1 = left (−x), 1 = right (+x)
  w.box([x, 0, z], [2.0, 0.5, 0.95], '#2a2a2a', { ink: 0.4 });
  w.box([x, 0.5, z], [1.95, 0.14, 0.92], o.sheet || '#efeae0', { ink: 0.3, top: '#f6f2ea' });
  w.box([x + hd * 0.75, 0.64, z], [0.4, 0.12, 0.6], '#fbf8f2', { ink: 0.3 });
  w.box([x + hd * 1.0, 0, z], [0.05, 1.0, 0.95], '#2a2a2a', { ink: 0.3 });
}

export const SETS = {
  divan: { amb: 'palace', light: 'interior', build(w, o = {}, S) {
    w.ground(-7, -6, 7, 8, '#e8e0d0', { tiles: 10, tex: TEX.marble() });
    w.card([0, 0.012, 0.6], [3.2, 4.6], TEX.carpet(), { pitch: Math.PI / 2, ink: 0.25, color: '#8e2414' });
    // back wall: tiled dado, plaster above, three arches with bright windows behind
    w.box([0, 0, -5.4], [14, 1.4, 0.3], '#f4efe2', { frontTex: TEX.iznik(), ink: 0.3 });
    w.box([0, 1.4, -5.4], [14, 4.6, 0.3], '#c8b08a', { frontTex: TEX.plaster(), ink: 0.3 });
    for (const ax of [-3.2, 0, 3.2]) {
      w.poly([[ax - 0.9, 1.5, -5.22], [ax + 0.9, 1.5, -5.22], [ax + 0.9, 3.2, -5.22], [ax, 3.9, -5.22], [ax - 0.9, 3.2, -5.22]], '#fff1c8', { emit: 1, ink: 0.4 });
      w.lamp([ax, 2.7, -4.6], '#ffe2a8', { i: 0.55, r: 3.2, glow: true, size: 1.2, body: false, flick: 0 });
    }
    // arcade in front of the back wall
    for (const ax of [-3.2, 0, 3.2]) w.arch(ax, -3.9, 2.2, 3.8, 0.4, '#d8c6a4', { pier: 0.38, top: 0.6, band: '#c9a227' });
    // side colonnades
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -3 + i * 2.4; w.cyl([sx * 4.6, 0, z], 0.24, 4.2, '#d8cdb8', { n: 10 }); w.box([sx * 4.6, 4.2, z], [0.7, 0.3, 0.7], '#c9a227', { ink: 0.2 }); }
    // side walls with tile dado
    for (const sx of [-1, 1]) { w.box([sx * 6.2, 0, 0], [0.3, 1.4, 14], '#f4efe2', { ink: 0.2 }); w.box([sx * 6.2, 1.4, 0], [0.3, 4.6, 14], '#d9c7a4', { ink: 0.2 }); }
    // a low divan (sofa) along the back, cushions
    w.box([0, 0, -3.0], [4.2, 0.42, 0.9], '#8e2414', { top: '#a8301c', ink: 0.35 });
    for (let i = 0; i < 5; i++) w.box([-1.7 + i * 0.85, 0.42, -3.3], [0.7, 0.45, 0.22], ['#c9a227', '#20408f'][i % 2], { ink: 0.3 });
    // hanging mosque lamps
    for (const [lx, lz] of [[-2, -1], [2, -1], [0, 1.6], [-3.4, 2.4], [3.4, 2.4]]) mosqueLamp(w, lx, 3.0, lz);
    w.spot('center', [0, 0, 0.6]).spot('left', [-0.7, 0, 0.8]).spot('right', [0.7, 0, 0.8]).spot('throne', [0, 0.42, -2.9]).spot('back', [0, 0, -2.2]).spot('front', [0, 0, 2.2]);
    return { cam: { target: [0, 1.3, 0], dist: 6.5, height: 0.4, fov: 40 }, rays: { from: [0, 3, -5.6], strength: 0.55 }, dust: 0.8 };
  } },
  street: { amb: 'street', light: 'dusk', build(w, o = {}, S) {
    const t = S ? S.t : 0, lit = o.lit ?? 0.6;
    w.ground(-4, -40, 4, 10, '#7a6a5a', { tiles: 6, tex: TEX.cobble() });
    w.ground(-30, -60, -4, 10, '#6a5a4a', { tiles: 4 }); w.ground(4, -60, 30, 10, '#6a5a4a', { tiles: 4 });
    const cols = ['#c98a4a', '#b8644a', '#8a9aa6', '#d6b06a', '#9a6a8a', '#c4703a'];
    for (let i = 0; i < 7; i++) {
      const z = 4 - i * 5.2;
      house(w, -6, z, { face: 1, color: cols[i % 6], upper: cols[(i + 2) % 6], seed: i + 1, lit, w: 4.4 });
      house(w, 6, z - 2.2, { face: -1, color: cols[(i + 3) % 6], upper: cols[(i + 5) % 6], seed: i + 11, lit, w: 4.4 });
    }
    for (let i = 0; i < 4; i++) { const z = 2 - i * 8, sx = i % 2 ? 3.3 : -3.3; w.cyl([sx, 0, z], 0.06, 3, '#2a1c12', { n: 5 }); w.lamp([sx, 3.05, z], '#ffb24a', { i: 1.0, r: 4, size: 0.5 }); }
    horizon(w, o, -52, () => mosque(w, 0, -52, 1.3));
    w.spot('center', [0, 0, 0]).spot('left', [-0.7, 0, 0.3]).spot('right', [0.7, 0, 0.1]).spot('far', [0, 0, -8]);
    return { cam: { target: [0, 1.4, -2], dist: 7, height: 0.3, fov: 42 }, rays: false, dust: 0.3 };
  } },
  study: { amb: 'room', light: 'interior', build(w, o = {}, S) {
    w.ground(-6, -5, 6, 6, '#6e4224', { tiles: 8, tex: TEX.planks() });
    w.box([0, 0, -3.6], [12, 5, 0.3], '#d9c7a4', { frontTex: TEX.plaster(), ink: 0.2 });
    // shelves of books on the back wall
    for (const sx of [-2.6, 2.6]) w.box([sx, 0.3, -3.3], [2.6, 3.2, 0.5], '#3a2416', { frontTex: TEX.books(), ink: 0.4 });
    // a window with light
    w.poly([[-0.9, 1.6, -3.43], [0.9, 1.6, -3.43], [0.9, 3.4, -3.43], [0, 3.9, -3.43], [-0.9, 3.4, -3.43]], '#fff1c8', { emit: 1, ink: 0.5 });
    const h = table(w, 0, 0, 3.2, 1.8, 0.92, {});
    // papers lying on the desk: o.papers [{ tex, at: [x, z], size: [w, h], yaw }]
    (o.papers || []).forEach((p, i) => w.card([p.at[0], h + 0.004 + i * 0.002, p.at[1]], p.size || [0.8, 1.0], p.tex, { pitch: Math.PI / 2, yaw: p.yaw || 0, ink: 0.15 }));
    // books and an oil lamp on the desk
    w.box([-1.2, h, -0.5], [0.5, 0.12, 0.7], '#20408f', { ink: 0.4, top: '#2a4a9a' }); w.box([-1.2, h + 0.12, -0.45], [0.46, 0.1, 0.62], '#8e2414', { ink: 0.4 });
    w.cyl([1.25, h, -0.45], 0.12, 0.08, '#c9a227', { n: 8, emit: 0.3 });
    w.lamp([1.25, h + 0.2, -0.45], '#ffb84a', { i: 1.6, r: 2.6, size: 0.5, bodySize: 0.05 });
    w.spot('desk', [0, h, 0]).spot('behind', [0, 0, -1.3]).spot('left', [-0.9, 0, 1.2]).spot('right', [0.9, 0, 1.2]);
    return { cam: { target: [0, h + 0.1, 0], dist: 3.2, height: 1.4, fov: 40 }, rays: { from: [0, 3.2, -3.6], strength: 0.45 }, dust: 0.9 };
  } },
  maproom: { amb: 'candle', light: 'candle', build(w, o = {}, S) {
    w.ground(-6, -6, 6, 6, '#3a2416', { tiles: 8, tex: TEX.planks() });
    const h = table(w, 0, 0, 4.2, 3.0, 0.95, { color: '#5a3420' });
    if (o.mapTex) w.card([0, h + 0.006, 0], [4.0, 2.8], o.mapTex, { pitch: Math.PI / 2, ink: 0.2 });
    for (const [cx, cz] of [[-2.3, -1.7], [2.3, -1.7], [-2.3, 1.7], [2.3, 1.7]]) { w.cyl([cx, h, cz], 0.05, 0.25, '#efe2c0', { n: 6 }); w.lamp([cx, h + 0.32, cz], '#ffa53a', { i: 1.3, r: 2.8, size: 0.45, bodySize: 0.04 }); }
    // tokens: o.tokens [{ at:[u, v] (0..1 on the map), color, flag }]
    (o.tokens || []).forEach(tk => { const x = (tk.at[0] - 0.5) * 4.0, z = (tk.at[1] - 0.5) * 2.8; w.cyl([x, h, z], 0.07, 0.16, tk.color || '#c4371f', { n: 8, ink: 0.3 }); if (tk.flag) { w.cyl([x, h + 0.16, z], 0.008, 0.35, '#2a1c12', { n: 4 }); w.poly([[x, h + 0.38, z], [x + 0.22, h + 0.44, z], [x, h + 0.5, z]], tk.color || '#c4371f', { double: true }); } });
    w.mapToWorld = (u, v) => [(u - 0.5) * 4.0, h + 0.02, (v - 0.5) * 2.8];
    w.spot('north', [0, 0, -2.2]).spot('south', [0, 0, 2.2]).spot('west', [-2.8, 0, 0]).spot('east', [2.8, 0, 0]);
    return { cam: { target: [0, h, 0], dist: 4.2, height: 2.6, fov: 40 }, rays: false, dust: 0.5 };
  } },
  landscape: { amb: 'country', light: 'golden', build(w, o = {}, S) {
    const R = rng(o.seed || 21), hf = (x, z) => { const far = clamp((-z - 6) / 40), flat = clamp((Math.hypot(x, z) - 4) / 8); return (Math.sin(x * 0.18 + 1) * 1.2 + Math.sin(z * 0.23) * 0.9 + Math.sin((x + z) * 0.11) * 1.4) * (0.25 + far * 1.6) * (o.hills ?? 1) * flat; }; // the stage (≈4 m round the centre) stays flat
    const G = o.grass; // o.grass: three [r,g,b] field colours (the toon skin's green meadows); o.peaks: two colours for the far mountains
    const river = o.river ? (x, z) => Math.abs(x - Math.sin(z * 0.12) * 3 - (o.riverX ?? 4)) < 0.9 : () => false;
    w.terrain(-36, -60, 36, 14, o.n ?? 26, (x, z) => (river(x, z) ? -0.15 : Math.max(0, hf(x, z))), (x, z, y) => (river(x, z) ? [70, 110, 140] : y > 2.5 ? (G ? G[2] : [150, 150, 110]) : ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 ? (G ? G[0] : [156, 180, 108]) : (G ? G[1] : [196, 176, 98]))), { ink: 0 });
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; w.cone([Math.sin(a) * 90, -2, -Math.cos(a) * 90], 18 + R() * 10, 22 + R() * 16, o.peaks ? o.peaks[i % 2] : i % 2 ? '#8a8aa0' : '#9a9ab0', { n: 6, ink: 0.05 }); }
    for (let i = 0; i < (o.trees ?? 10); i++) { const x = (R() - 0.5) * 30, z = -R() * 30; cypress(w, x, z, 3 + R() * 2, i); }
    w.spot('center', [0, Math.max(0, hf(0, 0)), 0]).spot('hill', [6, Math.max(0, hf(6, -10)), -10]);
    w.height = (x, z) => Math.max(0, hf(x, z));
    return { cam: { target: [0, 1.4, -2], dist: 9, height: 1.2, fov: 42 }, rays: false, dust: 0.2, sun: true };
  } },
  harbor: { amb: 'sea', light: 'dusk', build(w, o = {}, S) {
    const t = S ? S.t : 0;
    w.ground(-30, -6, 30, 8, '#8a7a62', { tiles: 6 });
    for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) { const z0 = -6 - j * 12, z1 = z0 - 12, x0 = -42 + i * 6; const sh = Math.sin(t * 1.3 + i * 0.7 + j) * 0.5 + 0.5; w.poly([[x0, -0.2, z0], [x0 + 6, -0.2, z0], [x0 + 6, -0.2, z1], [x0, -0.2, z1]], [60 + sh * 18, 92 + sh * 18, 120 + sh * 20], { ground: true, ink: 0 }); }
    w.box([0, -0.2, -6.4], [60, 0.4, 0.8], '#9a8a72', { ink: 0.2 });
    ships(w, o, [[-6, -14, 1], [5, -20, 1.1, { sail: '#e0c89a' }]], t);
    horizon(w, o, -70, () => { mosque(w, -10, -70, 1.4); mosque(w, 18, -78, 1.1); });
    for (let i = 0; i < 12; i++) w.box([-40 + i * 7, 0, -60], [5, 3 + (i % 3) * 2, 4], ['#c98a4a', '#b8644a', '#d6b06a'][i % 3], { ink: 0.1 });
    for (const lx of [-8, 0, 8]) { w.cyl([lx, 0, -5.6], 0.06, 2.6, '#2a1c12', { n: 5 }); w.lamp([lx, 2.65, -5.6], '#ffb24a', { i: 0.9, r: 3.5, size: 0.5 }); }
    w.spot('center', [0, 0, -3]).spot('left', [-0.7, 0, -2.8]).spot('right', [0.7, 0, -2.8]);
    return { cam: { target: [0, 1.4, -6], dist: 8, height: 0.6, fov: 42 }, rays: false, dust: 0.15 };
  } },
  camp: { amb: 'night', light: 'night', build(w, o = {}, S) {
    w.ground(-30, -40, 30, 12, '#3e4a34', { tiles: 8 });
    const R = rng(o.seed || 13);
    for (let i = 0; i < 10; i++) { const x = [-7, -3.6, 3.6, 7][i % 4] + (R() - 0.5) * 1.5, z = -6.5 - Math.floor(i / 4) * 6 - (R() * 2); w.cone([x, 0, z], 1.5, 2.3, i % 2 ? '#d8cdb0' : '#c8b890', { n: 6, ink: 0.3 }); }
    // campfire: logs + firelight
    for (let i = 0; i < 4; i++) w.box([Math.cos(i) * 0.2, 0, Math.sin(i) * 0.2], [0.7, 0.1, 0.1], '#4a2a18', { rotY: i * 0.8, ink: 0.3 });
    w.lamp([0, 0.22, 0], '#ff8a2a', { i: 2.4, r: 4.5, size: 0.9, bodySize: 0.16, flick: 2, flame: true });
    w.spot('fireL', [-0.65, 0, -0.35]).spot('fireR', [0.65, 0, -0.35]).spot('fire', [0, 0, 0]).spot('back', [0, 0, -1.8]);
    return { cam: { target: [0, 1.0, 0], dist: 5.5, height: 0.5, fov: 40 }, rays: false, dust: 0.4, stars: true };
  } },
  // ---- CINEMA 2 sets ----
  // lab: an old laboratory — benches of glassware with coloured liquids, shelves of bottles, a flame, steam
  lab: { light: 'interior', amb: 'lab', build(w, o = {}, S) {
    w.ground(-6, -5, 6, 6, '#4a3a2e', { tiles: 8, tex: TEX.checker() });
    w.box([0, 0, -3.6], [12, 5, 0.3], '#c8b08a', { frontTex: TEX.plaster(), ink: 0.2 });
    for (const sx of [-2.4, 2.4]) w.box([sx, 0.4, -3.3], [2.8, 2.8, 0.45], '#3a2416', { frontTex: TEX.bottles(), ink: 0.4 });
    w.poly([[-0.7, 1.7, -3.43], [0.7, 1.7, -3.43], [0.7, 3.5, -3.43], [0, 3.95, -3.43], [-0.7, 3.5, -3.43]], '#e8f0ff', { emit: 1, ink: 0.5 });
    const h = table(w, 0, -0.2, 3.0, 1.2, 0.95, { color: '#5a3420' });
    const R = rng(o.seed || 17), cols = ['#2a9c93', '#c9a227', '#8e2414', '#3d6b4f', '#7a4a7a'];
    for (let i = 0; i < 7; i++) flask(w, -1.3 + i * 0.42 + (R() - 0.5) * 0.08, h, -0.45 + (R() - 0.5) * 0.3, cols[i % 5], 0.9 + R() * 0.5);
    // a microscope and a flame
    w.box([0.95, h, 0.1], [0.18, 0.04, 0.22], '#2a2a2a', { ink: 0.4 }); w.cyl([0.95, h + 0.04, 0.05], 0.03, 0.32, '#3a3a3a', { n: 6 }); w.cyl([0.95, h + 0.3, 0.1], 0.045, 0.12, '#c9a227', { n: 6 });
    w.cyl([-0.9, h, 0.15], 0.05, 0.08, '#6a6a6a', { n: 6 }); w.lamp([-0.9, h + 0.16, 0.15], '#6ab0ff', { i: 0.9, r: 2.2, size: 0.3, bodySize: 0.035, flame: true });
    w.smoke([-0.4, h + 0.35, -0.45], { color: '#e8e0d8', size: 0.25, rise: 1.4, alpha: 0.25, rate: 0.25 });
    w.lamp([0, 3.4, 0.4], '#ffcf8a', { i: 1.2, r: 4, size: 0.5, bodySize: 0.07 });
    w.spot('bench', [0, h, -0.2]).spot('behind', [0, 0, -1.4]).spot('center', [0, 0, 0.9]).spot('left', [-0.75, 0, 0.9]).spot('right', [0.75, 0, 0.9]);
    return { cam: { target: [0, 1.25, 0.2], dist: 4.6, height: 0.5, fov: 40 }, rays: { from: [0, 3.3, -3.6], strength: 0.4 }, dust: 0.7, flare: 0.6 };
  } },
  // ward: a long 1800s hospital ward — two rows of iron beds, tall bright windows, a lamp
  ward: { light: 'day', amb: 'ward', build(w, o = {}, S) {
    w.ground(-5, -24, 5, 6, '#7a6a56', { tiles: 6, tex: TEX.planks() });
    for (const sx of [-1, 1]) {
      w.box([sx * 3.3, 0, -9], [0.3, 5, 30], '#a9b09a', { ink: 0.2 });
      for (let i = 0; i < 7; i++) {
        const z = 3 - i * 3.4; bed(w, sx * 2.1, z, { flip: sx > 0, sheet: i % 3 === 1 ? '#e8e2d2' : undefined });
        w.poly([[-sx * 3.13, 1.5, z + 0.7 * sx], [-sx * 3.13, 1.5, z - 0.7 * sx], [-sx * 3.13, 4.0, z - 0.7 * sx], [-sx * 3.13, 4.0, z + 0.7 * sx]].map(p => [-p[0], p[1], p[2]]), '#f4f8ff', { emit: 1, ink: 0.4, double: true });
        if (sx < 0) w.lamp([-2.6, 2.7, z], '#eef4ff', { i: 0.45, r: 3, glow: true, size: 0.8, body: false, flick: 0 });
      }
    }
    w.box([0, 4.9, -9], [6.9, 0.2, 30], '#9a9a88', { ink: 0.1 });
    w.lamp([0, 3.8, 1], '#ffd08a', { i: 0.8, r: 3.5, size: 0.4, bodySize: 0.06 });
    w.spot('center', [0, 0, 0.5]).spot('left', [-0.7, 0, 0.6]).spot('right', [0.7, 0, 0.6]).spot('bedL', [-2.1, 0.64, -0.4]).spot('bedR', [2.1, 0.64, -0.4]).spot('far', [0, 0, -8]);
    return { cam: { target: [0, 1.3, -1.5], dist: 6.5, height: 0.4, fov: 42 }, rays: { from: [-4.2, 3.5, -2], strength: 0.5 }, dust: 0.6 };
  } },
  // theater: a surgical amphitheatre under a skylight dome — tiers of benches rising round the operating table
  theater: { light: 'interior', amb: 'theater', build(w, o = {}, S) {
    w.ground(-9, -9, 9, 6, '#7a6a5a', { tiles: 8, tex: TEX.planks() });
    const tiers = o.tiers ?? 5;
    for (let j = 0; j < tiers; j++) {
      const r = 3.4 + j * 0.9, y = j * 0.5, n = 11;
      for (let i = 0; i < n; i++) { const a0 = Math.PI * (1 + i / n), a1 = Math.PI * (1 + (i + 1) / n), am = (a0 + a1) / 2; w.box([Math.cos(am) * r, 0, Math.sin(am) * r - 0.5], [r * Math.PI / n + 0.05, y + 0.45, 0.85], j % 2 ? '#7a4a2a' : '#6a4024', { rotY: -am - Math.PI / 2, ink: 0.3, top: '#8a5a36' }); }
    }
    w.cyl([0, 0, -0.6], 0.25, 0.75, '#5a3420', { n: 8 }); w.box([0, 0.75, -0.6], [2.0, 0.12, 0.8], '#8a5a36', { ink: 0.4, top: '#efe6d6' });
    w.cyl([0, 7.2, -1.5], 3.0, 0.1, '#fff4dc', { n: 16, emit: 1 }); w.lamp([0, 6.6, -1.2], '#fff0d0', { i: 1.6, r: 7, size: 1.6, body: false, flick: 0 });
    if (o.audience !== false) {
      const R = rng(o.seed || 9);
      w.crowd({ n: o.audience ?? 14, seed: 11, center: [0, -5.2], size: [7.5, 1.2], h: 1.7, draw: (c, f) => ((S && S.figure) || kit.figure)(c, 0, 0, { robe: ['#2a2a2a', '#3a3a4a', '#4a3a2a'][f.i % 3], inner: '#efe6d6', hat: ['shorthair', 'bald', 'stovepipe'][f.i % 3], hatColor: '#2a2420', beard: f.i % 3 ? 'none' : 'short', s: 1, look: Math.sin(f.phase) * 0.3, blink: f.blink }), height: (x, z) => clamp((Math.hypot(x, z + 0.5) - 3.4) / 0.9, 0, tiers - 1) * 0.5 + 0.45 });
    }
    w.spot('center', [0, 0, 0.7]).spot('table', [0, 0.87, -0.6]).spot('surgeon', [0, 0, -1.3]).spot('left', [-0.8, 0, 0.4]).spot('right', [0.8, 0, 0.4]);
    return { cam: { target: [0, 1.4, -0.6], dist: 6.2, height: 0.9, fov: 44 }, rays: { from: [0, 7, -1.5], strength: 0.6 }, dust: 0.8 };
  } },
  // forum: a Roman forum — a temple front with columns and a pediment, colonnades, a speaker's platform
  forum: { light: 'golden', amb: 'street', build(w, o = {}, S) {
    w.ground(-14, -22, 14, 8, '#c8b898', { tiles: 8, tex: TEX.paving() });
    const tz = -11, cw = '#e8dcc4';
    for (let i = 0; i < 4; i++) w.box([0, i * 0.3, tz + 2.4 - i * 0.5], [10 - i * 0.3, 0.3, 4], '#d8ccb4', { ink: 0.2 });
    for (let i = 0; i < 6; i++) w.cyl([-4 + i * 1.6, 1.2, tz + 1.0], 0.32, 5.6, cw, { n: 12 });
    w.box([0, 6.8, tz + 0.4], [10.2, 0.8, 2.6], '#e2d6be', { ink: 0.25 });
    w.poly([[-5.1, 7.6, tz + 1.72], [5.1, 7.6, tz + 1.72], [0, 9.6, tz + 1.72]], '#ddd0b6', { ink: 0.4 });
    w.box([0, 1.2, tz - 0.8], [9.6, 5.6, 0.4], '#cdbd9f', { ink: 0.2 });
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) w.cyl([sx * 6.5, 0, -6 + i * 2.6], 0.26, 4.6, cw, { n: 10 });
    for (const sx of [-1, 1]) w.box([sx * 6.5, 4.6, 0], [0.9, 0.5, 13.5], '#e2d6be', { ink: 0.2 });
    w.box([0, 0, -2.6], [3.2, 0.6, 1.6], '#cdbd9f', { ink: 0.3, top: '#ddd0b6' }); // the rostra
    w.box([3.6, 0, -4.2], [0.9, 1.4, 0.9], '#d8ccb4', { ink: 0.3 }); // a statue plinth
    w.spot('center', [0, 0, 0.4]).spot('left', [-0.7, 0, 0.5]).spot('right', [0.7, 0, 0.5]).spot('rostra', [0, 0.6, -2.6]).spot('plinth', [3.6, 1.4, -4.2]);
    return { cam: { target: [0, 1.5, -1], dist: 7.5, height: 0.6, fov: 42 }, rays: false, dust: 0.3, sun: true, flare: 0.5 };
  } },
  // battlefield: an open field with two armies in ranks, banners, smoke drifting, embers
  battlefield: { light: 'dusk', amb: 'battle', build(w, o = {}, S) {
    const hf = (x, z) => Math.max(0, (Math.sin(x * 0.15) * 0.8 + Math.sin(z * 0.2 + 1) * 0.6) * clamp((Math.hypot(x, z) - 6) / 10));
    w.terrain(-40, -60, 40, 12, 22, hf, (x, z, y) => (y > 1.2 ? [120, 116, 84] : [104, 112, 70]), { ink: 0 });
    for (let i = 0; i < 8; i++) { const a = -0.8 + i * 0.23; w.cone([Math.sin(a) * 80, -2, -Math.cos(a) * 80], 16, 18, '#7a7488', { n: 6, ink: 0.05 }); }
    const armies = o.armies ?? [{ center: [-4.5, -9], size: [5, 3], n: 24, robe: '#9a2a1e', hat: 'greekhelm', crest: '#c4371f' }, { center: [4.5, -11], size: [5, 3], n: 24, robe: '#20408f', hat: 'helmet', hatColor: '#5e6a44' }];
    const t = S ? S.t : 0, mu = S ? S.u ?? 0 : 0; // the banners wave on the clock; the ranks march from the shot's start
    armies.forEach((A, ai) => {
      w.crowd({ grid: true, seed: 30 + ai, n: A.n, center: A.center, size: A.size, h: 1.7, height: hf, move: A.march ? (i, x, z) => [x + A.march[0] * mu, z + A.march[1] * mu] : null,
        draw: (c, f) => ((S && S.figure) || kit.figure)(c, 0, 0, { robe: A.robe, inner: '#b8a070', sash: '#5a3a1a', hat: A.hat, hatColor: A.hatColor || '#9a9a8a', crest: A.crest, face: A.face ?? (ai ? -1 : 1), walk: A.march ? t * 8 + f.phase : null, armF: [0.3, 0.2], blink: f.blink,
          hold: (h) => { h.save(); h.rotate(-0.15); h.fillStyle = '#4a2a18'; h.fillRect(-2, -120, 4, 170); h.fillStyle = '#9a9a9a'; h.beginPath(); h.moveTo(-6, -120); h.lineTo(0, -142); h.lineTo(6, -120); h.fill(); h.restore(); } }) });
      for (const bx of [-1.6, 1.6]) { const x = A.center[0] + bx, z = A.center[1] - A.size[1] / 2 - 0.5; w.cyl([x, hf(x, z), z], 0.03, 3.4, '#3a2416', { n: 5 }); w.card([x + (ai ? -0.35 : 0.35), hf(x, z) + 3.0, z], [0.7, 0.5], null, { color: A.robe, ink: 0.4, yaw: Math.sin(t * 3 + bx) * 0.3 }); }
    });
    if (o.smoke !== false) for (const [x, z] of [[-9, -16], [1, -20], [8, -14], [-2, -26]]) w.smoke([x, hf(x, z), z], { color: '#5a524a', size: 2.2, rise: 6, alpha: 0.35, n: 8, rate: 0.12, drift: [0.6, 0] });
    w.spot('center', [0, 0, 0.5]).spot('left', [-0.7, 0, 0.6]).spot('right', [0.7, 0, 0.6]).spot('far', [0, 0, -8]);
    w.height = hf;
    return { cam: { target: [0, 1.4, -2], dist: 7.5, height: 0.8, fov: 44 }, rays: false, dust: 0.2, sun: true, weather: o.weather ?? { kind: 'embers', amount: 0.4, from: [0, 0.4, -6] } };
  } },
  // workshop: an inventor's workshop — a workbench, a pegboard of tools, gears, a hanging lamp
  workshop: { light: 'interior', amb: 'workshop', build(w, o = {}, S) {
    w.ground(-6, -5, 6, 6, '#5a4a3a', { tiles: 8, tex: TEX.planks() });
    w.box([0, 0, -3.6], [12, 5, 0.3], '#8a6a52', { frontTex: TEX.brick(), ink: 0.2 });
    w.box([0, 1.2, -3.42], [4.4, 1.8, 0.05], '#9a7a52', { frontTex: TEX.pegboard(), ink: 0.4 });
    w.poly([[2.8, 1.6, -3.43], [4.4, 1.6, -3.43], [4.4, 3.4, -3.43], [2.8, 3.4, -3.43]], '#fff1c8', { emit: 1, ink: 0.5 });
    const h = table(w, 0, -1.6, 4.0, 1.1, 0.95, { color: '#6a4424' });
    w.box([-1.2, h, -1.6], [0.5, 0.25, 0.35], '#3a3a3a', { ink: 0.4 }); // a vice
    w.cyl([1.1, h, -1.7], 0.18, 0.06, '#8a8a8a', { n: 12 }); w.cyl([1.45, h, -1.5], 0.12, 0.05, '#c9a227', { n: 10 });
    w.cyl([0, 3.2, -0.4], 0.01, 1.4, '#2a2a2a', { n: 4 }); w.cone([0, 2.95, -0.4], 0.3, 0.25, '#2a4a3a', { n: 10, ink: 0.3 });
    w.lamp([0, 2.9, -0.4], '#ffcf7a', { i: 1.8, r: 3.4, size: 0.45, bodySize: 0.06 });
    w.spot('bench', [0, h, -1.6]).spot('behind', [0, 0, -2.55]).spot('center', [0, 0, 0.4]).spot('left', [-0.7, 0, 0.5]).spot('right', [0.7, 0, 0.5]);
    return { cam: { target: [0, 1.3, -0.6], dist: 5.0, height: 0.4, fov: 40 }, rays: { from: [3.6, 3.2, -3.6], strength: 0.45 }, dust: 0.9 };
  } },
  // city: a terrace above the Bosphorus at dusk — a balustrade, the sea, a skyline of domes and minarets
  city: { light: 'dusk', amb: 'city', build(w, o = {}, S) {
    const t = S ? S.t : 0;
    w.ground(-6, -2.2, 6, 4, '#a89878', { tiles: 6, tex: TEX.paving() });
    for (let i = 0; i < 11; i++) w.cyl([-5 + i, 0, -2.0], 0.07, 0.9, '#d8ccb4', { n: 6 });
    w.box([0, 0.9, -2.0], [11, 0.12, 0.3], '#e2d6be', { ink: 0.3 });
    for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) { const z0 = -2.2 - j * 14, x0 = -56 + i * 7; const sh = Math.sin(t * 1.1 + i * 0.9 + j * 1.3) * 0.5 + 0.5; w.poly([[x0, -1.2, z0], [x0 + 7, -1.2, z0], [x0 + 7, -1.2, z0 - 14], [x0, -1.2, z0 - 14]], [50 + sh * 20, 70 + sh * 20, 110 + sh * 30], { ink: 0, ground: true }); }
    horizon(w, o, -82, () => { mosque(w, -14, -80, 1.6); mosque(w, 12, -92, 1.3); mosque(w, 34, -84, 1.0, { dome: '#7a8a96' }); });
    const R = rng(5); for (let i = 0; i < 26; i++) { const x = -60 + i * 4.8, z = -74 - R() * 10; w.box([x, -1.2, z], [3.6, 2 + R() * 5, 3], ['#c98a4a', '#b8644a', '#d6b06a', '#9a8a7a'][i % 4], { ink: 0.05 }); if (R() < 0.5) w.lamp([x, 1 + R() * 3, z + 1.6], '#ffc46a', { i: 0.2, r: 2, size: 0.35, body: false }); }
    ships(w, o, [[-8, -30, 1.4], [9, -44, 1.2, { sail: '#e0c89a' }]], t);
    cypress(w, -4.6, -1.4, 3.6, 3); cypress(w, 4.8, -1.2, 3.2, 4);
    w.lamp([-3.2, 1.9, -1.8], '#ffb24a', { i: 0.9, r: 3, size: 0.45 }); w.cyl([-3.2, 0, -1.8], 0.05, 1.85, '#2a1c12', { n: 5 });
    w.spot('center', [0, 0, 0.4]).spot('left', [-0.7, 0, 0.5]).spot('right', [0.7, 0, 0.5]).spot('rail', [0, 0, -1.5]);
    return { cam: { target: [0, 1.4, -1], dist: 5.5, height: 0.5, fov: 42 }, rays: false, dust: 0.2, sun: true, flare: 0.8 };
  } },
  room: { amb: 'room', light: 'interior', build(w, o = {}, S) {
    const wall = o.wall || '#d9c7a4';
    w.ground(-6, -5, 6, 6, o.floor || '#8a6a4a', { tiles: 8, tex: o.floorTex === false ? undefined : TEX.planks() });
    w.box([0, 0, -3.6], [12, 4.4, 0.3], wall, { frontTex: TEX.plaster(), ink: 0.2 });
    for (const sx of [-1, 1]) w.box([sx * 5.6, 0, 0], [0.3, 4.4, 12], wall, { ink: 0.2 });
    w.poly([[1.4, 1.4, -3.43], [3.2, 1.4, -3.43], [3.2, 3.2, -3.43], [1.4, 3.2, -3.43]], '#fff1c8', { emit: 1, ink: 0.5 });
    w.lamp([2.3, 2.3, -3.0], '#ffe2a8', { i: 0.8, r: 3.5, glow: true, size: 1.0, body: false, flick: 0 });
    const h = o.table === false ? 0 : table(w, -0.6, -0.8, 2.2, 1.2, 0.9, {});
    w.spot('center', [0, 0, 0.6]).spot('left', [-0.7, 0, 0.6]).spot('right', [0.7, 0, 0.6]).spot('table', [-0.6, h, -0.8]);
    return { cam: { target: [0, 1.3, 0], dist: 5.6, height: 0.3, fov: 40 }, rays: { from: [2.3, 3, -3.6], strength: 0.45 }, dust: 0.7 };
  } },
};
