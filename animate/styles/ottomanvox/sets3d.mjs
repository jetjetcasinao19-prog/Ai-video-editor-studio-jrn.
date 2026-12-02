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
export const SETS = {
  divan: { light: 'interior', build(w, o = {}, S) {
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
  street: { light: 'dusk', build(w, o = {}, S) {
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
    mosque(w, 0, -52, 1.3);
    w.spot('center', [0, 0, 0]).spot('left', [-0.7, 0, 0.3]).spot('right', [0.7, 0, 0.1]).spot('far', [0, 0, -8]);
    return { cam: { target: [0, 1.4, -2], dist: 7, height: 0.3, fov: 42 }, rays: false, dust: 0.3 };
  } },
  study: { light: 'interior', build(w, o = {}, S) {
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
  maproom: { light: 'candle', build(w, o = {}, S) {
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
  landscape: { light: 'golden', build(w, o = {}, S) {
    const R = rng(o.seed || 21), hf = (x, z) => { const far = clamp((-z - 6) / 40), flat = clamp((Math.hypot(x, z) - 4) / 8); return (Math.sin(x * 0.18 + 1) * 1.2 + Math.sin(z * 0.23) * 0.9 + Math.sin((x + z) * 0.11) * 1.4) * (0.25 + far * 1.6) * (o.hills ?? 1) * flat; }; // the stage (≈4 m round the centre) stays flat
    const river = o.river ? (x, z) => Math.abs(x - Math.sin(z * 0.12) * 3 - (o.riverX ?? 4)) < 0.9 : () => false;
    w.terrain(-36, -60, 36, 14, o.n ?? 26, (x, z) => (river(x, z) ? -0.15 : Math.max(0, hf(x, z))), (x, z, y) => (river(x, z) ? [70, 110, 140] : y > 2.5 ? [150, 150, 110] : ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 ? [156, 180, 108] : [196, 176, 98])), { ink: 0 });
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; w.cone([Math.sin(a) * 90, -2, -Math.cos(a) * 90], 18 + R() * 10, 22 + R() * 16, i % 2 ? '#8a8aa0' : '#9a9ab0', { n: 6, ink: 0.05 }); }
    for (let i = 0; i < (o.trees ?? 10); i++) { const x = (R() - 0.5) * 30, z = -R() * 30; cypress(w, x, z, 3 + R() * 2, i); }
    w.spot('center', [0, Math.max(0, hf(0, 0)), 0]).spot('hill', [6, Math.max(0, hf(6, -10)), -10]);
    w.height = (x, z) => Math.max(0, hf(x, z));
    return { cam: { target: [0, 1.4, -2], dist: 9, height: 1.2, fov: 42 }, rays: false, dust: 0.2, sun: true };
  } },
  harbor: { light: 'dusk', build(w, o = {}, S) {
    const t = S ? S.t : 0;
    w.ground(-30, -6, 30, 8, '#8a7a62', { tiles: 6 });
    for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) { const z0 = -6 - j * 12, z1 = z0 - 12, x0 = -42 + i * 6; const sh = Math.sin(t * 1.3 + i * 0.7 + j) * 0.5 + 0.5; w.poly([[x0, -0.2, z0], [x0 + 6, -0.2, z0], [x0 + 6, -0.2, z1], [x0, -0.2, z1]], [60 + sh * 18, 92 + sh * 18, 120 + sh * 20], { ground: true, ink: 0 }); }
    w.box([0, -0.2, -6.4], [60, 0.4, 0.8], '#9a8a72', { ink: 0.2 });
    galley(w, -6, -14, 1, t, {}); galley(w, 5, -20, 1.1, t, { sail: '#e0c89a' });
    mosque(w, -10, -70, 1.4); mosque(w, 18, -78, 1.1);
    for (let i = 0; i < 12; i++) w.box([-40 + i * 7, 0, -60], [5, 3 + (i % 3) * 2, 4], ['#c98a4a', '#b8644a', '#d6b06a'][i % 3], { ink: 0.1 });
    for (const lx of [-8, 0, 8]) { w.cyl([lx, 0, -5.6], 0.06, 2.6, '#2a1c12', { n: 5 }); w.lamp([lx, 2.65, -5.6], '#ffb24a', { i: 0.9, r: 3.5, size: 0.5 }); }
    w.spot('center', [0, 0, -3]).spot('left', [-0.7, 0, -2.8]).spot('right', [0.7, 0, -2.8]);
    return { cam: { target: [0, 1.4, -6], dist: 8, height: 0.6, fov: 42 }, rays: false, dust: 0.15 };
  } },
  camp: { light: 'night', build(w, o = {}, S) {
    w.ground(-30, -40, 30, 12, '#3e4a34', { tiles: 8 });
    const R = rng(o.seed || 13);
    for (let i = 0; i < 10; i++) { const x = [-7, -3.6, 3.6, 7][i % 4] + (R() - 0.5) * 1.5, z = -6.5 - Math.floor(i / 4) * 6 - (R() * 2); w.cone([x, 0, z], 1.5, 2.3, i % 2 ? '#d8cdb0' : '#c8b890', { n: 6, ink: 0.3 }); }
    // campfire: logs + firelight
    for (let i = 0; i < 4; i++) w.box([Math.cos(i) * 0.2, 0, Math.sin(i) * 0.2], [0.7, 0.1, 0.1], '#4a2a18', { rotY: i * 0.8, ink: 0.3 });
    w.lamp([0, 0.22, 0], '#ff8a2a', { i: 2.4, r: 4.5, size: 0.9, bodySize: 0.16, flick: 2, flame: true });
    w.spot('fireL', [-0.65, 0, -0.35]).spot('fireR', [0.65, 0, -0.35]).spot('fire', [0, 0, 0]).spot('back', [0, 0, -1.8]);
    return { cam: { target: [0, 1.0, 0], dist: 5.5, height: 0.5, fov: 40 }, rays: false, dust: 0.4, stars: true };
  } },
  room: { light: 'interior', build(w, o = {}, S) {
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
