// OTTOMAN VOX · 2.5D WORLD — flat 2D miniature characters living inside a lit
// 3D set, filmed by a camera that never stops moving.
//
// A small software 3D renderer drawn with the 2D canvas, so it runs in the same
// frame pipeline as everything else (no Blender, no GPU):
//   - perspective camera (position, target, lens) with cinematic moves
//   - geometry built from quads (boxes, columns, arches, domes, terrain…),
//     near-plane clipping, back-face culling, painter's sort
//   - lighting: ambient + one key light + warm "practical" point lights
//     (lamps, candles, windows) with distance falloff; atmospheric fog
//   - textures on any quad (Iznik tiles, carpets, maps, paper clippings)
//   - billboards: the Ottoman kit's 2D figures stand in the set as cut-outs,
//     tinted by the set's light, with a contact shadow and a cast shadow
//   - depth of field (far / mid / near layers blurred apart), bloom halos on
//     lamps, god rays through windows, dust in the light, colour grade
// World units are metres, y is up, the floor is y = 0.
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, ease, rng, TAU } from '../../lib/core.mjs';

// ---------- vectors ----------
export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
  rotY: (p, a, c = [0, 0, 0]) => { const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], z = p[2] - c[2]; return [c[0] + x * co + z * s, p[1], c[2] - x * s + z * co]; },
};
const { add, sub, mul, dot, cross, norm } = v3;

// ---------- colour ----------
const HEX = new Map();
export function rgbOf(c) {
  if (Array.isArray(c)) return c;
  if (HEX.has(c)) return HEX.get(c);
  let r = 128, g = 128, b = 128;
  if (typeof c === 'string' && c[0] === '#') { const h = c.length === 4 ? c.replace(/#(.)(.)(.)/, '#$1$1$2$2$3$3') : c; r = parseInt(h.slice(1, 3), 16); g = parseInt(h.slice(3, 5), 16); b = parseInt(h.slice(5, 7), 16); }
  else if (typeof c === 'string') { const m = c.match(/[\d.]+/g); if (m) [r, g, b] = m.map(Number); }
  const out = [r, g, b]; HEX.set(c, out); return out;
}
const css = (c, a = 1) => `rgba(${Math.round(clamp(c[0], 0, 255))},${Math.round(clamp(c[1], 0, 255))},${Math.round(clamp(c[2], 0, 255))},${a})`;
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- lighting presets ----------
// key: direction the light comes FROM (normalised), colours as [r,g,b] 0..1 multipliers
export const LIGHTS = {
  golden: { sky: ['#f2c37a', '#e8a35a', '#7a4a3a'], ambient: [0.42, 0.36, 0.34], key: { dir: [-0.55, 0.62, 0.55], color: [1.25, 0.98, 0.7] }, fog: '#d9a46a', fogD: 0.022, grade: ['#ffb86a', 0.1], tint: ['#ffb070', 0.12] },
  day: { sky: ['#bcdcf0', '#e6eef0', '#c9d4c8'], ambient: [0.55, 0.58, 0.62], key: { dir: [-0.4, 0.8, 0.45], color: [1.15, 1.08, 0.96] }, fog: '#d8e2e6', fogD: 0.016, grade: ['#fff2d6', 0.05], tint: ['#fff4dc', 0.06] },
  dusk: { sky: ['#3a3a6a', '#c86a5a', '#f0a868'], ambient: [0.34, 0.3, 0.42], key: { dir: [0.7, 0.25, 0.6], color: [1.2, 0.72, 0.52] }, fog: '#8a5a6a', fogD: 0.03, grade: ['#c06a8a', 0.12], tint: ['#e08a7a', 0.14] },
  night: { sky: ['#0c1024', '#1c2448', '#2a3258'], ambient: [0.16, 0.18, 0.3], key: { dir: [0.3, 0.7, -0.4], color: [0.42, 0.5, 0.78] }, fog: '#141a34', fogD: 0.045, grade: ['#2a3a7a', 0.16], tint: ['#5a6aaa', 0.2] },
  candle: { sky: ['#140c08', '#24160e', '#2c1a10'], ambient: [0.14, 0.1, 0.08], key: { dir: [0.2, 0.9, 0.3], color: [0.3, 0.24, 0.18] }, fog: '#1a100a', fogD: 0.06, grade: ['#ff9a3a', 0.12], tint: ['#ff9a4a', 0.2] },
  interior: { sky: ['#2a1e16', '#3a2a1e', '#4a3424'], ambient: [0.24, 0.2, 0.19], key: { dir: [-0.6, 0.55, 0.5], color: [0.82, 0.66, 0.48] }, fog: '#3a2818', fogD: 0.035, grade: ['#ffaa55', 0.1], tint: ['#ffb070', 0.14] },
};

// the cartoon skies of the toon mode (o.toon): bright painted gradients, cloud cover 0..1
export const TOON_SKY = {
  golden: { sky: ['#5f9fe0', '#f4c98e', '#f6a65e'], fog: '#f2c08a', clouds: 0.7 },
  day: { sky: ['#3f9be8', '#93cdf4', '#e4f3fb'], fog: '#cfe7f5', clouds: 1 },
  dusk: { sky: ['#463f92', '#e2766a', '#f8b874'], fog: '#c8807a', clouds: 0.55 },
  night: { sky: ['#101a46', '#22337a', '#3a4c92'], fog: '#26346a', clouds: 0.35 },
  candle: { sky: ['#2a1a10', '#3a2416', '#4a2e1a'], fog: '#3a2414' },
  interior: { sky: ['#4a3424', '#5e4230', '#6e4e38'], fog: '#5a3e2a' },
};
// puffy cartoon clouds: a union of circles with an ink outline and a flat shaded belly; they sit on
// the sky by the camera's heading, so they slide when the camera pans
function toonClouds(c, W, H, hz, f, Fpx, t, seed, cover) {
  const R = rng(seed + 77), yaw = Math.atan2(f[0], f[2]), n = Math.round(7 * cover), night = cover < 0.4;
  for (let i = 0; i < n; i++) {
    const ang = (R() - 0.5) * 2.4 + t * 0.004 * (1 + i % 3), wx = W / 2 + (ang - yaw) * Fpx * 0.9;
    const span = 2.4 * Fpx, x = ((wx % span) + span * 1.5) % span - span * 0.25;
    const y = hz - (0.18 + R() * 0.55) * H * 0.55, s = (0.6 + R() * 0.8) * W * 0.11;
    if (y < -s || x < -s * 3 || x > W + s * 3) { R(); R(); R(); continue; }
    const puffs = []; const m = 4 + Math.floor(R() * 3);
    for (let j = 0; j < m; j++) { const px = (j - (m - 1) / 2) * s * 0.62, py = -Math.sin((j + 0.5) / m * Math.PI) * s * (0.35 + R() * 0.3); puffs.push([x + px, y + py, s * (0.42 + 0.22 * Math.sin((j + 0.5) / m * Math.PI))]); }
    puffs.push([x, y + s * 0.12, s * 0.5]);
    c.save();
    c.fillStyle = '#1d1610'; for (const [a, b, r] of puffs) { c.beginPath(); c.arc(a, b, r + 3.5, 0, TAU); c.fill(); }
    c.fillStyle = night ? '#55649a' : '#ffffff'; for (const [a, b, r] of puffs) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }
    c.beginPath(); for (const [a, b, r] of puffs) { c.moveTo(a + r, b); c.arc(a, b, r, 0, TAU); } c.clip();
    c.fillStyle = night ? 'rgba(20,28,70,0.35)' : 'rgba(150,180,215,0.45)'; for (const [a, b, r] of puffs) { c.beginPath(); c.arc(a + r * 0.12, b + r * 0.42, r, 0, TAU); c.fill(); }
    c.restore();
  }
}

// ---------- the camera ----------
// cam: { pos:[x,y,z], target:[x,y,z], fov (vertical, degrees), roll }
export function cameraBasis(cam) {
  const f = norm(sub(cam.target, cam.pos));
  let r = norm(cross(f, [0, 1, 0])); if (!isFinite(r[0])) r = [1, 0, 0];
  let u = cross(r, f);
  if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll); const r2 = add(mul(r, c), mul(u, s)), u2 = add(mul(u, c), mul(r, -s)); r = r2; u = u2; }
  return { f, r, u };
}

// Where world points land on a W×H screen for a camera, without drawing anything
// (the same maths as renderWorld): p → [x, y] or null behind the camera.
export function projector(cam, W, H) {
  const { f, r, u } = cameraBasis(cam), Fpx = (H / 2) / Math.tan((cam.fov || 38) * Math.PI / 360);
  return p => { const d = sub(p, cam.pos), z = dot(d, f); return z > 0.12 ? [W / 2 + dot(d, r) * Fpx / z, H / 2 - dot(d, u) * Fpx / z] : null; };
}

// The 2D affine [a, b, c, d, e, f] (canvas transform order) that best maps the
// points P onto Q (least squares): x' = a·x + c·y + e, y' = b·x + d·y + f.
export function fitAffine(P, Q) {
  let sxx = 0, sxy = 0, syy = 0, sx = 0, sy = 0, n = P.length;
  P.forEach(([x, y]) => { sxx += x * x; sxy += x * y; syy += y * y; sx += x; sy += y; });
  const M = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]];
  const solve = k => { // normal equations for one output coordinate
    const v = [0, 0, 0]; P.forEach(([x, y], i) => { const q = Q[i][k]; v[0] += x * q; v[1] += y * q; v[2] += q; });
    const A = M.map((row, i) => [...row, v[i]]);
    for (let c = 0; c < 3; c++) { let piv = c; for (let r2 = c + 1; r2 < 3; r2++) if (Math.abs(A[r2][c]) > Math.abs(A[piv][c])) piv = r2; [A[c], A[piv]] = [A[piv], A[c]]; for (let r2 = 0; r2 < 3; r2++) if (r2 !== c) { const m = A[r2][c] / A[c][c]; for (let k2 = c; k2 < 4; k2++) A[r2][k2] -= m * A[c][k2]; } }
    return [A[0][3] / A[0][0], A[1][3] / A[1][1], A[2][3] / A[2][2]];
  };
  const [a, c, e] = solve(0), [b, d, f] = solve(1);
  return [a, b, c, d, e, f];
}

// Cinematic moves. Every scene moves: never a locked-off shot.
//   o: { target:[x,y,z], dist (m), height (m above target), yaw (rad, 0 = looking down -z… from +z),
//        fov, amount (0..1 strength), arc (orbit radians), shake (handheld 0..1) }
// kind: 'push' (dolly in), 'pull', 'orbit', 'crane' (rise), 'drop', 'track' (sideways),
//       'drift' (slow push + slight orbit — the default), 'reveal' (pull back + rise), 'static'
export function move(kind = 'drift', o = {}, u = 0, d = 4) {
  const T = o.target || [0, 1.2, 0], dist = o.dist ?? 6, h = o.height ?? 0.6, yaw0 = o.yaw ?? 0, fov = o.fov ?? 38, amt = o.amount ?? 1;
  const k = ease.inOut(clamp(u / Math.max(0.5, d))), lin = clamp(u / Math.max(0.5, d));
  let D = dist, H = h, yaw = yaw0, side = 0, F = fov, whipK = null;
  if (kind === 'push') { D = lerp(dist * (1 + 0.35 * amt), dist, k); yaw = yaw0 + 0.06 * amt * (k - 0.5); }
  else if (kind === 'pull') { D = lerp(dist, dist * (1 + 0.4 * amt), k); }
  else if (kind === 'orbit') { yaw = yaw0 + (o.arc ?? 0.6) * amt * (k - 0.5); D = dist * (1 - 0.06 * Math.sin(Math.PI * k)); }
  else if (kind === 'crane') { H = lerp(h - 0.6 * amt * dist * 0.25, h + 0.9 * amt * dist * 0.35, k); D = dist * (1 - 0.1 * k); }
  else if (kind === 'drop') { H = lerp(h + 1.2 * amt * dist * 0.3, h, k); D = lerp(dist * 1.15, dist, k); }
  else if (kind === 'track') { side = lerp(-1, 1, k) * (o.span ?? dist * 0.35) * amt; }
  else if (kind === 'reveal') { D = lerp(dist * 0.55, dist, k); H = lerp(h * 0.6, h + dist * 0.25 * amt, k); }
  else if (kind === 'zoom') { F = lerp(fov * 1.25, fov * 0.8, k); }
  // ---- director's moves (CINEMA 2) ----
  else if (kind === 'whip') { // a whip pan: holds, then snaps round to the next subject in ~0.25 s
    const mid = o.mid ?? 0.5, sharp = o.sharp ?? 16, s0 = 1 / (1 + Math.exp(sharp * mid)), s1 = 1 / (1 + Math.exp(-sharp * (1 - mid)));
    const w = (1 / (1 + Math.exp(-sharp * (lin - mid))) - s0) / (s1 - s0); if (o.to) whipK = w; else { yaw = yaw0 + (o.arc ?? 1.1) * amt * w; D = dist * (1 - 0.04 * Math.sin(Math.PI * w)); }
  }
  else if (kind === 'dollyzoom') { // the "vertigo" move: dolly out while zooming in — the subject stays, the world stretches
    D = lerp(dist, dist * (1 + 1.3 * amt), k); F = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * dist / D) * 180 / Math.PI;
  }
  else if (kind === 'snap') { // drifts, then a fast snap-zoom punch at o.snapAt (seconds)
    const sk = ease.outCubic(clamp((u - (o.snapAt ?? d * 0.35)) / 0.14)); F = lerp(fov, fov * (1 - 0.38 * amt), sk); D = lerp(dist * 1.08, dist, lin);
  }
  else if (kind === 'arc') { yaw = yaw0 + (o.arc ?? 0.8) * amt * (k - 0.5); H = lerp(h - 0.3 * amt, h + 0.8 * amt, k); D = dist * (1 - 0.08 * k); }
  else if (kind === 'parallax') { side = lerp(-1, 1, k) * (o.span ?? dist * 0.3) * amt; } // slides sideways, keeps the subject centred
  else if (kind === 'fly') { const span = o.span ?? dist * 1.6; D = dist + span * (1 - k); H = h + (o.lift ?? 0.4) * (1 - k); } // a fly-through towards the subject
  else if (kind === 'rise') { H = lerp(h - 0.5, h + dist * 0.45 * amt, k); }
  else if (kind === 'handheld') { D = dist * (1 - 0.03 * lin); }
  else if (kind === 'path') { // keyframes: o.keys [{ u: 0..1, pos, target, fov }] — a Catmull-Rom spline through them
    const keys = o.keys, q = (o.ease === false ? lin : k);
    let i = 0; while (i < keys.length - 2 && q > keys[i + 1].u) i++;
    const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], e2 = keys[Math.min(keys.length - 1, i + 2)], tt = clamp((q - b.u) / Math.max(1e-4, c.u - b.u));
    const cr = (p0, p1, p2, p3) => p1.map((_, j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * tt + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * tt * tt + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * tt * tt * tt));
    let pos = cr(a.pos, b.pos, c.pos, e2.pos), target = cr(a.target || T, b.target || T, c.target || T, e2.target || T);
    const sh2 = o.shake ?? 0.25; if (sh2) { const t2 = u * 1.7, n = (x, y) => Math.sin(t2 * x + y) * 0.6 + Math.sin(t2 * x * 2.3 + y * 1.7) * 0.4; pos = add(pos, mul([n(1.1, 0.3), n(0.9, 1.2), n(0.7, 2.1)], 0.02 * sh2)); }
    return { pos, target, fov: lerp(b.fov ?? fov, c.fov ?? fov, tt), roll: lerp(b.roll ?? 0, c.roll ?? 0, tt) };
  }
  else if (kind !== 'static') { D = lerp(dist * 1.1, dist, lin); yaw = yaw0 + 0.12 * amt * (lin - 0.5); } // drift
  const dir = [Math.sin(yaw), 0, Math.cos(yaw)], right = [Math.cos(yaw), 0, -Math.sin(yaw)];
  let pos = add(add(T, mul(dir, D)), [0, H, 0]);
  pos = add(pos, mul(right, side));
  let target = add(T, mul(right, kind === 'parallax' ? 0 : side * 0.6));
  if (whipK != null) target = v3.lerp(target, o.to, whipK); // a whip pan: the camera stays, the view swings to o.to
  const sh = o.shake ?? (kind === 'handheld' ? 1.2 : 0.25);
  if (sh) { const t = u * 1.7; const n = (a, b) => Math.sin(t * a + b) * 0.6 + Math.sin(t * a * 2.3 + b * 1.7) * 0.4; pos = add(pos, mul([n(1.1, 0.3), n(0.9, 1.2), n(0.7, 2.1)], 0.025 * sh * dist / 5)); target = add(target, mul([n(0.8, 4.2), n(1.3, 0.7), 0], 0.02 * sh * dist / 5)); }
  return { pos, target, fov: F, roll: o.roll ?? (o.dutch ? o.dutch * (0.7 + 0.3 * k) : kind === 'orbit' ? 0.01 * Math.sin(u) : 0) };
}

// ---------- the world: a list of faces, sprites and lights ----------
export function createWorld(o = {}) {
  const w = {
    faces: [], sprites: [], lights: [], glows: [], emitters: [], smokes: [], spots: {},
    light: LIGHTS[o.light || 'golden'] || LIGHTS.golden, ink: o.ink ?? 0.35, seed: o.seed || 7,
    // --- primitives ---
    // a flat polygon (≥3 points, counter-clockwise seen from its front side)
    poly(pts, color, opt = {}) { w.faces.push({ pts, color: rgbOf(color), ...opt }); return w; },
    quad(a, b, c, d, color, opt = {}) { return w.poly([a, b, c, d], color, opt); },
    // a floor/ground rectangle on y = h, split into tiles (for light pools and sorting)
    ground(x0, z0, x1, z1, color, opt = {}) {
      const n = opt.tiles ?? 8, y = opt.y ?? 0, cA = rgbOf(color), cB = opt.color2 ? rgbOf(opt.color2) : null;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const xa = lerp(x0, x1, i / n), xb = lerp(x0, x1, (i + 1) / n), za = lerp(z0, z1, j / n), zb = lerp(z0, z1, (j + 1) / n);
        const col = cB && (i + j) % 2 ? cB : cA;
        const f = { pts: [[xa, y, zb], [xb, y, zb], [xb, y, za], [xa, y, za]], color: col, ground: true, ink: opt.ink ?? 0, ...opt };
        if (opt.tex) f.uv = opt.stretch ? [[i / n, (j + 1) / n], [(i + 1) / n, (j + 1) / n], [(i + 1) / n, j / n], [i / n, j / n]] : [[0, 1], [1, 1], [1, 0], [0, 0]];
        w.faces.push(f);
      }
      return w;
    },
    // an axis-aligned box: base centre (x, y, z), size [w, h, d], optional rotY (radians)
    box(base, size, color, opt = {}) {
      const [x, y, z] = base, [sw, sh, sd] = size, hw = sw / 2, hd = sd / 2, ry = opt.rotY || 0;
      const P = (dx, dy, dz) => v3.rotY([x + dx, y + dy, z + dz], ry, base);
      const c = rgbOf(color), top = opt.top ? rgbOf(opt.top) : c, side = opt.side ? rgbOf(opt.side) : c;
      const a = P(-hw, 0, hd), b = P(hw, 0, hd), cc = P(hw, 0, -hd), d = P(-hw, 0, -hd);
      const A = P(-hw, sh, hd), B = P(hw, sh, hd), C = P(hw, sh, -hd), D = P(-hw, sh, -hd);
      const fo = { ...opt }; delete fo.top; delete fo.side; delete fo.rotY;
      w.faces.push({ pts: [a, b, B, A], color: c, ...fo, tex: opt.frontTex || opt.tex, uv: opt.frontTex || opt.tex ? [[0, 1], [1, 1], [1, 0], [0, 0]] : undefined });
      w.faces.push({ pts: [b, cc, C, B], color: side, ...fo, tex: undefined });
      w.faces.push({ pts: [cc, d, D, C], color: c, ...fo, tex: undefined });
      w.faces.push({ pts: [d, a, A, D], color: side, ...fo, tex: undefined });
      if (!opt.noTop) w.faces.push({ pts: [A, B, C, D], color: top, ...fo, tex: opt.topTex, uv: opt.topTex ? [[0, 1], [1, 1], [1, 0], [0, 0]] : undefined });
      return w;
    },
    // a vertical cylinder (column): base centre, radius, height, n sides
    cyl(base, r, h, color, opt = {}) {
      const n = opt.n || 10, [x, y, z] = base, c = rgbOf(color);
      for (let i = 0; i < n; i++) {
        const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
        const p = (a, yy, rr = r) => [x + Math.cos(a) * rr, y + yy, z + Math.sin(a) * rr];
        w.faces.push({ pts: [p(a1, 0), p(a0, 0), p(a0, h), p(a1, h)], color: c, ink: 0.12, ...opt });
      }
      if (opt.cap !== false) w.faces.push({ pts: Array.from({ length: n }, (_, i) => [x + Math.cos(-i / n * TAU) * r, y + h, z + Math.sin(-i / n * TAU) * r]), color: opt.capColor ? rgbOf(opt.capColor) : c, ...opt });
      return w;
    },
    // a cone / spire
    cone(base, r, h, color, opt = {}) {
      const n = opt.n || 10, [x, y, z] = base, c = rgbOf(color), tip = [x, y + h, z];
      for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; w.faces.push({ pts: [[x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], tip], color: c, ink: 0.15, ...opt }); }
      return w;
    },
    // a hemispherical dome sitting on (x, y, z)
    dome(base, r, color, opt = {}) {
      const n = opt.n || 12, rings = opt.rings || 5, [x, y, z] = base, c = rgbOf(color), sq = opt.squash ?? 1;
      for (let j = 0; j < rings; j++) {
        const t0 = j / rings * Math.PI / 2, t1 = (j + 1) / rings * Math.PI / 2;
        for (let i = 0; i < n; i++) {
          const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
          const p = (a, t) => [x + Math.cos(a) * Math.cos(t) * r, y + Math.sin(t) * r * sq, z + Math.sin(a) * Math.cos(t) * r];
          w.faces.push({ pts: [p(a1, t0), p(a0, t0), p(a0, t1), p(a1, t1)], color: c, ink: 0.08, ...opt });
        }
      }
      if (opt.finial) w.cone([x, y + r * sq, z], r * 0.06, r * 0.35, opt.finial, { n: 6, emit: 0.2 });
      return w;
    },
    // an archway in the plane z = const (front faces +z), centre x, clear span, height to the crown,
    // depth (wall thickness); opt: { pier (width), top (wall above the crown), rotY, n }
    arch(x, z, span, h, thick, color, opt = {}) {
      const pw = opt.pier ?? 0.35, d = thick, c = rgbOf(color), ry = opt.rotY || 0, rad = span / 2, spring = h - rad, base = [x, 0, z];
      const R = p => v3.rotY(p, ry, base), topY = h + pw + (opt.top ?? 0.25), n = opt.n || 10, zf = z + d / 2;
      for (const sx of [-1, 1]) w.box(R([x + sx * (rad + pw / 2), 0, z]), [pw, spring, d], c, { rotY: ry, ink: 0.2 });
      const inner = a => [x + Math.cos(a) * rad, spring + Math.sin(a) * rad], outer = a => [x + Math.cos(a) * (rad + pw), spring + Math.sin(a) * (rad + pw)];
      for (let i = 0; i < n; i++) {
        const a0 = Math.PI - i / n * Math.PI, a1 = Math.PI - (i + 1) / n * Math.PI;
        const [ix0, iy0] = inner(a0), [ix1, iy1] = inner(a1), [ox0, oy0] = outer(a0), [ox1, oy1] = outer(a1);
        w.faces.push({ pts: [[ix0, iy0, zf], [ix1, iy1, zf], [ox1, oy1, zf], [ox0, oy0, zf]].map(R), color: c, ink: 0.16, ...opt });
        w.faces.push({ pts: [[ix1, iy1, z - d / 2], [ix0, iy0, z - d / 2], [ix0, iy0, zf], [ix1, iy1, zf]].map(R), color: mixc(c, [0, 0, 0], 0.18), ink: 0.08, double: true, ...opt });
      }
      // the spandrels: wall between the arch's curve and the flat top
      const left = [[x - rad - pw, topY, zf], [x - rad - pw, spring, zf]], right = [[x, topY, zf]];
      for (let i = 0; i <= n / 2; i++) { const a = Math.PI - i / (n / 2) * Math.PI / 2, [ox, oy] = outer(a); left.push([ox, oy, zf]); }
      left.push([x, topY, zf]);
      for (let i = 0; i <= n / 2; i++) { const a = Math.PI / 2 - i / (n / 2) * Math.PI / 2, [ox, oy] = outer(a); right.push([ox, oy, zf]); }
      right.push([x + rad + pw, topY, zf]);
      w.faces.push({ pts: left.map(R), color: c, ink: 0.15, ...opt }, { pts: right.map(R), color: c, ink: 0.15, ...opt });
      if (opt.band) w.box(R([x, topY - 0.12, z + d / 2 + 0.02]), [span + 2 * pw, 0.12, 0.06], opt.band, { rotY: ry, ink: 0.1 });
      return w;
    },
    // a heightfield: x0..x1, z0..z1, n×n cells; hf(x, z) → height; col(x, z, y) → colour
    terrain(x0, z0, x1, z1, n, hf, col, opt = {}) {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const xa = lerp(x0, x1, i / n), xb = lerp(x0, x1, (i + 1) / n), za = lerp(z0, z1, j / n), zb = lerp(z0, z1, (j + 1) / n);
        const pts = [[xa, hf(xa, zb), zb], [xb, hf(xb, zb), zb], [xb, hf(xb, za), za], [xa, hf(xa, za), za]];
        const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4;
        w.faces.push({ pts, color: rgbOf(col((xa + xb) / 2, (za + zb) / 2, cy)), ink: 0, ground: cy < 0.05 && opt.flatGround !== false, ...opt });
      }
      return w;
    },
    // a flat card (picture / paper / map) centred at c, size [w, h], facing direction yaw, tilted back by pitch
    // tex: a canvas (drawn once) — e.g. a clipping or a map; double-sided
    card(c, size, tex, opt = {}) {
      const [cw, ch] = size, yaw = opt.yaw || 0, pitch = opt.pitch || 0, roll = opt.roll || 0;
      const corners = [[-cw / 2, -ch / 2], [cw / 2, -ch / 2], [cw / 2, ch / 2], [-cw / 2, ch / 2]].map(([a, b]) => {
        let p = [a * Math.cos(roll) - b * Math.sin(roll), a * Math.sin(roll) + b * Math.cos(roll), 0];
        p = [p[0], p[1] * Math.cos(pitch), -p[1] * Math.sin(pitch)];
        p = v3.rotY(p, yaw);
        return add(c, p);
      });
      w.faces.push({ pts: corners, color: rgbOf(opt.color || '#f6efdc'), tex, uv: [[0, 1], [1, 1], [1, 0], [0, 0]], double: true, ink: opt.ink ?? 0.2, emit: opt.emit, card: true, shadow: opt.shadow ?? true });
      return w;
    },
    // a light: point light with colour, intensity and range; glow halo drawn on screen
    lamp(pos, color = '#ffb84a', o = {}) {
      w.lights.push({ pos, color: rgbOf(color).map(x => x / 255), i: o.i ?? 1.4, r: o.r ?? 3.2 });
      if (o.glow !== false) w.glows.push({ pos, color: rgbOf(color), size: o.size ?? 0.5, flick: o.flick ?? 1 });
      if (o.body !== false) w.emitters.push({ pos, color: rgbOf(color), size: o.bodySize ?? 0.06, flame: !!o.flame });
      return w;
    },
    // a 2D character standing in the set: draw(ctx, { talk, blink }) paints it with its feet at (0, 0)
    // at the kit's s = 1 scale (a figure is ~300 px tall at s = 1 → `h` metres).
    actor(at, draw, o = {}) { w.sprites.push({ at, draw, h: o.h ?? 1.75, shadow: o.shadow ?? true, tint: o.tint ?? 1, talk: o.talk, id: o.id, lift: o.lift || 0, width: o.width ?? 1, outline: o.outline, talkAmt: o.talkAmt || 0, blinkAmt: o.blinkAmt || 0, crowd: !!o.crowd }); return w; },
    // ---- CINEMA 2: crowds and armies, 3D titles, charts, routes, framed pictures, smoke ----
    // a crowd / an army of 2D figures: o { center:[x,z], size:[w,d], n, grid (ranks and files), cols, h, seed,
    //   height(x,z) (terrain), move(i, x, z) → [x, z] (marching), draw(c, f) — f.i = the member, f.phase = its own clock }
    crowd(o = {}) {
      const R = rng(o.seed || 5), n = o.n ?? 20, [cx, cz] = o.center || [0, -4], [sw, sd] = o.size || [6, 3];
      const cols = o.cols ?? Math.max(1, Math.round(Math.sqrt(n * sw / Math.max(0.1, sd)))), rows = Math.ceil(n / cols);
      for (let i = 0; i < n; i++) {
        let x, z;
        if (o.grid) { const r = Math.floor(i / cols), c = i % cols; x = cx + (cols > 1 ? (c / (cols - 1) - 0.5) * sw : 0) + (R() - 0.5) * 0.1; z = cz + (rows > 1 ? (r / (rows - 1) - 0.5) * sd : 0) + (R() - 0.5) * 0.1; }
        else { x = cx + (R() - 0.5) * sw; z = cz + (R() - 0.5) * sd; }
        if (o.move) [x, z] = o.move(i, x, z);
        const phase = R() * TAU, hh = (o.h ?? 1.7) * (0.93 + R() * 0.12);
        w.actor([x, o.height ? o.height(x, z) : 0, z], (c, f) => o.draw(c, { ...f, i, phase }), { h: hh, shadow: o.shadow ?? true, outline: o.outline, tint: o.tint ?? 1, crowd: true });
      }
      return w;
    },
    // a gilded plaque with words on it, standing in the set (a year, a name, a number): pos = bottom centre
    title3d(text, pos, o = {}) {
      const font = o.font || 'bold 140px serif', m = createCanvas(8, 8).getContext('2d'); m.font = font;
      const tw = Math.ceil(m.measureText(text).width) + 150, th = 230, ink = o.ink || '#1d1610', plate = o.plate || '#fbf3dc';
      const tex = texture('t3d|' + text + '|' + font + ink + plate, tw, th, (c, W, H) => {
        const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f2d98a'); g.addColorStop(0.5, '#c9a227'); g.addColorStop(1, '#8f6c14');
        c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = plate; c.fillRect(22, 22, W - 44, H - 44);
        c.strokeStyle = '#8f6c14'; c.lineWidth = 4; c.strokeRect(34, 34, W - 68, H - 68);
        for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { c.fillStyle = '#c9a227'; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); }
        c.fillStyle = ink; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 6);
      });
      const hM = o.size ?? 0.5, wM = hM * tw / th;
      return w.box(pos, [wM, hM, o.depth ?? 0.12], '#b8901e', { frontTex: tex, rotY: o.yaw || 0, ink: 0.35, emit: o.emit ?? 0.12, top: '#e0bc54' });
    },
    // a 3D bar chart rising out of the floor/table: base = left-front corner [x, y, z]; o { w, gap, maxH, k (0..1 grow), colors }
    bars3d(base, values, o = {}) {
      const bw = o.w ?? 0.34, gap = o.gap ?? 0.16, maxH = o.maxH ?? 1.6, mx = Math.max(...values, 1e-6), cols = o.colors || ['#c4371f', '#20408f', '#c9a227', '#2a9c93'];
      values.forEach((v, i) => {
        const k = ease.outBack(clamp(((o.k ?? 1) - i * 0.12) / 0.6)), hgt = Math.max(0.01, v / mx * maxH * k);
        w.box([base[0] + i * (bw + gap) + bw / 2, base[1], base[2]], [bw, hgt, bw], cols[i % cols.length], { ink: 0.4, top: mixc(rgbOf(cols[i % cols.length]), [255, 255, 255], 0.25) });
      });
      return w;
    },
    // a route drawn across the ground/map as a red ribbon that grows (k 0..1), with a glowing head:
    // pts [[x, z], …]; o { color, width, y (or height(x,z)), k }
    route3d(pts, o = {}) {
      const col = o.color || '#c4371f', wd = (o.width ?? 0.12) / 2, Y = (x, z) => (o.height ? o.height(x, z) : o.y ?? 0) + 0.03;
      const segs = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); total += l; }
      let left = total * clamp(o.k ?? 1), head = pts[0];
      for (let i = 1; i < pts.length && left > 0; i++) {
        const a = pts[i - 1], l = segs[i - 1], f = Math.min(1, left / l), b = [lerp(a[0], pts[i][0], f), lerp(a[1], pts[i][1], f)];
        const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * wd, nz = dx / L * wd;
        w.faces.push({ pts: [[a[0] - nx, Y(a[0], a[1]), a[1] - nz], [b[0] - nx, Y(b[0], b[1]), b[1] - nz], [b[0] + nx, Y(b[0], b[1]), b[1] + nz], [a[0] + nx, Y(a[0], a[1]), a[1] + nz]], color: rgbOf(col), double: true, ink: 0.3, emit: 0.35, bias: -0.4 });
        left -= l; head = b;
      }
      if (o.pin !== false && (o.k ?? 1) > 0) { w.cyl([head[0], Y(head[0], head[1]), head[1]], 0.07, 0.16, col, { n: 8, emit: 0.5, bias: -0.4 }); w.glows.push({ pos: [head[0], Y(head[0], head[1]) + 0.12, head[1]], color: rgbOf(col), size: 0.45, flick: 0.4 }); }
      return w;
    },
    // a picture in a gilded frame (on a wall, an easel or in the air): centre c, o { size:[w,h], yaw, pitch }
    frame(c, tex, o = {}) {
      const [fw, fh] = o.size || [1.2, 0.9], yaw = o.yaw || 0, back = v3.rotY([0, 0, -0.03], yaw);
      w.card(add(c, back), [fw + 0.16, fh + 0.16], null, { yaw, pitch: o.pitch, color: '#b8901e', ink: 0.4, emit: 0.1 });
      w.card(c, [fw, fh], tex, { yaw, pitch: o.pitch, ink: 0.3 });
      return w;
    },
    // a smoke plume (chimney, fire, cannon, incense): puffs that rise, drift and fade
    smoke(pos, o = {}) { w.smokes.push({ pos, color: rgbOf(o.color || '#6a625a'), size: o.size ?? 0.6, rise: o.rise ?? 2.2, drift: o.drift ?? [0.4, 0], n: o.n ?? 9, rate: o.rate ?? 0.35, alpha: o.alpha ?? 0.45 }); return w; },
    spot(name, at) { w.spots[name] = at; return w; },
  };
  return w;
}

// ---------- rendering ----------
const POOL = new Map();
function buf(key, W, H) {
  const id = key + W + 'x' + H; let c = POOL.get(id);
  if (!c) { c = createCanvas(W, H); POOL.set(id, c); }
  return c;
}
// clip a camera-space polygon to z > near
function clipNear(ps, near) {
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length], ia = a[2] > near, ib = b[2] > near;
    if (ia) out.push(a);
    if (ia !== ib) { const t = (near - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), near, a[3] != null ? lerp(a[3], b[3], t) : undefined, a[4] != null ? lerp(a[4], b[4], t) : undefined]); }
  }
  return out;
}
// draw one image triangle mapped onto a screen triangle (affine)
function texTri(ctx, img, s0, s1, s2, d0, d1, d2) {
  const [x0, y0] = s0, [x1, y1] = s1, [x2, y2] = s2, [u0, v0] = d0, [u1, v1] = d1, [u2, v2] = d2;
  const den = x0 * (y2 - y1) - x1 * y2 + x2 * y1 + (x1 - x2) * y0; if (Math.abs(den) < 1e-6) return;
  const a = -(y0 * (u2 - u1) - y1 * u2 + y2 * u1 + (y1 - y2) * u0) / den, b = (y1 * v2 + y0 * (v1 - v2) - y2 * v1 + (y2 - y1) * v0) / den;
  const c = (x0 * (u2 - u1) - x1 * u2 + x2 * u1 + (x1 - x2) * u0) / den, d = -(x1 * v2 + x0 * (v1 - v2) - x2 * v1 + (x2 - x1) * v0) / den;
  const e = (x0 * (y2 * u1 - y1 * u2) + y0 * (x1 * u2 - x2 * u1) + (x2 * y1 - x1 * y2) * u0) / den, f = (x0 * (y2 * v1 - y1 * v2) + y0 * (x1 * v2 - x2 * v1) + (x2 * y1 - x1 * y2) * v0) / den;
  ctx.save();
  // grow the clip triangle by ~0.6 px to hide seams
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3, g = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 0.7, p[1] + dy / l * 0.7]; };
  const [q0, q1, q2] = [d0, d1, d2].map(g);
  ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, d, e, f); ctx.drawImage(img, 0, 0);
  ctx.restore();
}

// Render the world to ctx (W×H). Returns { project(p) → [x, y, depth] | null, cam }.
// o: { dof 0..1, focus (metres; default: distance to the target), rays: { from:[x,y,z] world | 'key', strength },
//      dust: 0..1, grade: true, vignette: 0..1, t (time), sky: true, bloom: 0..1 }
export function renderWorld(ctx, W, H, world, cam, o = {}) {
  const t = o.t || 0, L = world.light, { f, r, u } = cameraBasis(cam);
  const Fpx = (H / 2) / Math.tan((cam.fov || 38) * Math.PI / 360), near = 0.12;
  const toCam = p => { const d = sub(p, cam.pos); return [dot(d, r), dot(d, u), dot(d, f)]; };
  const proj = c => [W / 2 + c[0] * Fpx / c[2], H / 2 - c[1] * Fpx / c[2]];
  const project = p => { const c = toCam(p); return c[2] > near ? [...proj(c), c[2]] : null; };
  const focus = o.focus ?? v3.len(sub(cam.target, cam.pos));
  const dof = o.dof ?? 0.6;
  // o.toon: the 2.5D STICKMAN CARTOON look (styles/toon) — flat cel-banded light, brighter shadows,
  // saturated colours, thick ink edges, a painted cartoon sky with puffy outlined clouds, half the fog
  const TOON = o.toon ? (o.toon === true ? {} : o.toon) : null, lname = TOON ? Object.keys(LIGHTS).find(k => LIGHTS[k] === L) : null;
  const keyDir = norm(L.key.dir), fogC = rgbOf(TOON && TOON_SKY[lname] ? TOON_SKY[lname].fog : L.fog);
  // toon light is cleaner: the key and fill keep only half their colour cast (no amber soup indoors)
  const neutral = c => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(x => lerp(x, m, 0.55)); };
  const keyCol = TOON ? neutral(L.key.color).map(x => Math.max(x, 0.85)) : L.key.color;
  const amb = TOON ? neutral(L.ambient).map(x => x * 1.35 + 0.12) : L.ambient, fogD = (o.fog ?? L.fogD) * (TOON ? 0.45 : 1);
  const flick = i => 1 + 0.06 * Math.sin(t * 13 + i * 2.1) + 0.04 * Math.sin(t * 29 + i);

  // layers for depth of field
  const far = buf('far', W, H), mid = buf('mid', W, H), nearL = buf('near', W, H);
  const fc = far.getContext('2d'), mc = mid.getContext('2d'), nc = nearL.getContext('2d');
  for (const c of [fc, mc, nc]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
  const layerOf = z => (dof <= 0 ? mc : z > focus * 1.7 ? fc : z < focus * 0.55 ? nc : mc);

  // sky (screen space, into the far layer): horizon from the camera's pitch
  const hz = H / 2 - Math.tan(Math.asin(clamp(f[1], -0.99, 0.99))) * Fpx;
  if (o.sky !== false) {
    const [s0, s1, s2] = (TOON && TOON_SKY[lname] ? TOON_SKY[lname].sky : L.sky).map(rgbOf);
    const g = fc.createLinearGradient(0, hz - H * 0.9, 0, hz + 40);
    g.addColorStop(0, css(s0)); g.addColorStop(0.75, css(s1)); g.addColorStop(1, css(s2));
    fc.fillStyle = g; fc.fillRect(0, 0, W, H);
    if (TOON && TOON.clouds !== false && TOON_SKY[lname] && TOON_SKY[lname].clouds) toonClouds(fc, W, H, hz, f, Fpx, t, world.seed, TOON_SKY[lname].clouds);
    if (o.stars || L === LIGHTS.night) { const R = rng(world.seed + 3); fc.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { fc.globalAlpha = (0.3 + R() * 0.6) * (0.75 + 0.25 * Math.sin(t * 2 + i)); fc.fillRect(R() * W, R() * Math.max(10, hz), 2, 2); } fc.globalAlpha = 1; }
    if (o.sun) { const sp = project(add(cam.pos, mul(norm(L.key.dir), 400))); if (sp) { const sg = fc.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], 320); sg.addColorStop(0, 'rgba(255,246,214,0.95)'); sg.addColorStop(0.12, 'rgba(255,230,170,0.75)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); fc.fillStyle = sg; fc.fillRect(0, 0, W, H); } }
  }
  if (o.backdrop) o.backdrop(fc, { W, H, horizon: hz, project });

  // shade a face colour
  const shadeOf = (fa, n, ctr, z) => {
    let lr = amb[0], lg = amb[1], lb = amb[2];
    let nd = Math.max(0, dot(n, keyDir)) * (fa.ground ? 0.9 : 1);
    if (TOON) nd = nd > 0.42 ? 0.95 : nd > 0.12 ? 0.62 : 0.3; // three flat bands: lit, half, shadow
    lr += keyCol[0] * nd; lg += keyCol[1] * nd; lb += keyCol[2] * nd;
    world.lights.forEach((l, i) => {
      const v = sub(l.pos, ctr), dist = v3.len(v) || 1, ndl = fa.double ? Math.abs(dot(n, v)) / dist : Math.max(0, dot(n, v) / dist);
      const att = l.i * flick(i) / (1 + (dist / l.r) ** 2);
      lr += l.color[0] * att * (0.25 + 0.75 * ndl); lg += l.color[1] * att * (0.25 + 0.75 * ndl); lb += l.color[2] * att * (0.25 + 0.75 * ndl);
    });
    const e = fa.emit || 0;
    let c = [fa.color[0] * lerp(lr, 1, e), fa.color[1] * lerp(lg, 1, e), fa.color[2] * lerp(lb, 1, e)];
    // soft tone map (keeps lamp-lit pools from blowing out)
    c = c.map(x => 255 * (1 - Math.exp(-x / 255 * 1.25)) / (1 - Math.exp(-1.25)));
    if (TOON) { const m = (c[0] + c[1] + c[2]) / 3, k = TOON.sat ?? 1.3; c = c.map(x => m + (x - m) * k); }
    const fg = 1 - Math.exp(-fogD * Math.max(0, z - 1.5));
    return { c: mixc(c, fogC, clamp(fg * (1 - e * 0.5), 0, 0.92)), light: [lr, lg, lb], fog: fg };
  };

  // build the draw list
  const items = [];
  for (const fa of world.faces) {
    const n = norm(cross(sub(fa.pts[1], fa.pts[0]), sub(fa.pts[2], fa.pts[0])));
    const ctr = mul(fa.pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / fa.pts.length);
    const toEye = sub(cam.pos, ctr);
    let nn = n;
    if (dot(n, toEye) < 0) { if (!fa.double) continue; nn = mul(n, -1); }
    const cs = fa.pts.map((p, i) => { const c = toCam(p); if (fa.uv) c.push(fa.uv[i][0], fa.uv[i][1]); return c; });
    const cl = clipNear(cs, near); if (cl.length < 3) continue;
    const z = cl.reduce((s, c) => s + c[2], 0) / cl.length;
    items.push({ kind: 'face', fa, n: nn, ctr, cl, z: z + (fa.bias ?? (fa.card ? -0.25 : 0)), zmax: Math.max(...cl.map(c => c[2])) });
  }
  for (const sp of world.sprites) { const c = toCam(sp.at); if (c[2] <= near + 0.2) continue; items.push({ kind: 'sprite', sp, c, z: c[2] - 0.08 }); }
  // ground first (it never hides anything standing on it), then the rest far → near
  const ground = items.filter(i => i.kind === 'face' && i.fa.ground).sort((a, b) => b.z - a.z);
  const rest = items.filter(i => !(i.kind === 'face' && i.fa.ground)).sort((a, b) => b.z - a.z);

  const drawFace = (ctx2, it) => {
    const { fa, cl, z } = it, sc = cl.map(proj), sh = shadeOf(fa, it.n, it.ctr, z);
    if (fa.tex) {
      const tw = fa.tex.width, th = fa.tex.height;
      ctx2.save();
      if (cl.length >= 3 && cl[0][3] != null) {
        for (let i = 1; i < cl.length - 1; i++) texTri(ctx2, fa.tex, [cl[0][3] * tw, cl[0][4] * th], [cl[i][3] * tw, cl[i][4] * th], [cl[i + 1][3] * tw, cl[i + 1][4] * th], sc[0], sc[i], sc[i + 1]);
      }
      // light the texture: multiply by the light colour, then fog over it
      ctx2.beginPath(); sc.forEach(([x, y], i) => (i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y))); ctx2.closePath();
      const e = fa.emit || 0, lc = sh.light.map(x => clamp(lerp(x, 1, e), 0, 1.6));
      ctx2.globalCompositeOperation = 'multiply'; ctx2.fillStyle = css(lc.map(x => Math.min(1, x) * 255)); ctx2.fill();
      ctx2.globalCompositeOperation = 'lighter'; const over = lc.map(x => Math.max(0, x - 1) * 120); if (over.some(x => x > 2)) { ctx2.fillStyle = css(over, 0.5); ctx2.fill(); }
      ctx2.globalCompositeOperation = 'source-over'; if (sh.fog > 0.02) { ctx2.fillStyle = css(fogC, clamp(sh.fog, 0, 0.9)); ctx2.fill(); }
      const ti = TOON ? Math.max(fa.ink ?? world.ink, 0.85) : fa.ink ?? world.ink;
      if (ti) { ctx2.strokeStyle = `rgba(29,22,16,${ti * (1 - sh.fog)})`; ctx2.lineWidth = TOON ? 2.6 : 1.4; ctx2.lineJoin = 'round'; ctx2.stroke(); }
      ctx2.restore();
      return;
    }
    ctx2.beginPath(); sc.forEach(([x, y], i) => (i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y))); ctx2.closePath();
    ctx2.fillStyle = css(sh.c); ctx2.fill();
    const ink = TOON && !fa.ground ? Math.max(fa.ink ?? world.ink, 0.8) : fa.ink ?? world.ink;
    if (ink > 0) { ctx2.strokeStyle = `rgba(29,22,16,${ink * (1 - sh.fog) * 0.9})`; ctx2.lineWidth = TOON ? 2.4 : 1.3; ctx2.lineJoin = 'round'; ctx2.stroke(); }
    else { ctx2.strokeStyle = css(sh.c); ctx2.lineWidth = 0.8; ctx2.stroke(); } // hide seams between tiles
  };

  // a sprite (2D character) drawn as a lit cut-out with contact + cast shadow
  // Each figure is painted into the smallest of a few buffer sizes: re-using one
  // big 1200×1500 buffer made the canvas copy all of it (7 MB) for every figure.
  const SBW = 1200, SBH = 1500, TIERW = [64, 128, 256, 512, SBW], TIERH = [96, 192, 384, 768, SBH];
  const spriteBufFor = (w, h) => { const tw = TIERW.find(v => v >= w + 2) || SBW, th = TIERH.find(v => v >= h + 2) || SBH; return buf('sprite', tw, th); };
  // A canvas filter (blur, brightness) runs over the whole clip area, not just
  // what is drawn: 10–30 ms per filtered draw on a full-frame layer, which made a
  // crowd of 100 figures cost 10–17 s a frame. Clipping each filtered draw to its
  // own box keeps it under 0.1 ms.
  const clipBox = (c2, x0, y0, x1, y1) => { c2.beginPath(); c2.rect(Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0) + 1, Math.ceil(y1 - y0) + 1); c2.clip(); };
  const drawSprite = (ctx2, it, shadowOnly = false) => {
    const { sp, c } = it, z = c[2], ppm = Fpx / z, k = ppm * sp.h / 300; // px per kit unit
    const feet = proj(c);
    if (shadowOnly) {
      if (!sp.shadow) return;
      // contact shadow: a soft ellipse on the floor
      const rw = 0.42 * sp.width, pts = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return project(add(sp.at, [Math.cos(a) * rw, 0.01, Math.sin(a) * rw * 0.7])); });
      if (pts.every(Boolean)) { const bl = Math.max(1, 6 * k), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); ctx2.save(); clipBox(ctx2, Math.min(...xs) - 3 * bl, Math.min(...ys) - 3 * bl, Math.max(...xs) + 3 * bl, Math.max(...ys) + 3 * bl); ctx2.beginPath(); pts.forEach(([x, y], i) => (i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y))); ctx2.closePath(); ctx2.fillStyle = 'rgba(20,12,6,0.42)'; ctx2.filter = `blur(${bl}px)`; ctx2.fill(); ctx2.restore(); }
      return;
    }
    const kk = Math.min(k, SBW / (340 * sp.width), SBH / 400), up = k / kk; // render at kk, blit ×up
    const sw = Math.ceil(340 * kk * sp.width), shh = Math.ceil(400 * kk);
    if (sw < 4 || shh < 4) return;
    const sx = sc => sc.getContext('2d');
    const spriteBuf = spriteBufFor(sw, shh), o2 = sx(spriteBuf); o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, sw + 2, shh + 2);
    o2.save(); o2.translate(sw / 2, shh - 6 * kk); o2.scale(kk, kk);
    sp.draw(o2, { talk: sp.talkAmt || 0, blink: sp.blinkAmt || 0 });
    o2.restore();
    // light the cut-out: a wash of the set's light colour + a rim from the key side
    if (sp.tint) {
      o2.save(); o2.globalCompositeOperation = 'source-atop';
      const [tc, ta] = L.tint; o2.globalAlpha = ta * sp.tint * (TOON ? 0.2 : 1); o2.fillStyle = tc; o2.fillRect(0, 0, sw, shh);
      const kx = dot(keyDir, r) > 0 ? 1 : -1, rim = o2.createLinearGradient(kx > 0 ? sw : 0, 0, kx > 0 ? sw * 0.55 : sw * 0.45, 0);
      rim.addColorStop(0, css(L.key.color.map(x => Math.min(255, x * 230)), 0.38)); rim.addColorStop(1, 'rgba(255,255,255,0)');
      o2.globalAlpha = sp.tint * (TOON ? 0.5 : 1); o2.fillStyle = rim; o2.fillRect(0, 0, sw, shh);
      // practical lights nearby warm the figure
      let warm = 0; world.lights.forEach(l => { warm += l.i / (1 + (v3.len(sub(l.pos, add(sp.at, [0, 1, 0]))) / l.r) ** 2); });
      if (warm > 0.05) { o2.globalAlpha = clamp(warm * 0.22, 0, 0.35) * sp.tint * (TOON ? 0.35 : 1); o2.fillStyle = '#ffb45a'; o2.fillRect(0, 0, sw, shh); }
      // fog
      const fg = 1 - Math.exp(-fogD * Math.max(0, z - 1.5)); if (fg > 0.02) { o2.globalAlpha = clamp(fg, 0, 0.85); o2.fillStyle = css(fogC); o2.fillRect(0, 0, sw, shh); }
      o2.restore();
    }
    // cast shadow: the silhouette laid on the floor away from the key light
    if (sp.shadow && keyDir[1] > 0.05) {
      const sd = norm([-keyDir[0], 0, -keyDir[2]]), len = sp.h * clamp(0.5 / keyDir[1], 0.4, 1.6);
      const A = project(add(sp.at, [0, 0.01, 0])), B = project(add(sp.at, add(mul(sd, len), [0, 0.01, 0]))), Cc = project(add(sp.at, add(mul(cross([0, 1, 0], sd), 0.5 * sp.width), [0, 0.01, 0])));
      if (A && B && Cc) {
        // map sprite (feet-centre, head-centre, feet-right) → floor points
        const fx = sw / 2, fy = shh - 6 * kk, hy = fy - 300 * kk, rx = fx + 150 * kk;
        const den = (fy - hy), bl = Math.max(1, 3 * k);
        // affine: (x, y) → A + (x - fx)/(rx - fx)·(C - A) + (fy - y)/den·(B - A)
        const ax = (Cc[0] - A[0]) / (rx - fx), ay = (Cc[1] - A[1]) / (rx - fx), bx = -(B[0] - A[0]) / den, by = -(B[1] - A[1]) / den;
        const ex = A[0] - ax * fx - bx * fy, ey = A[1] - ay * fx - by * fy;
        const cx = [0, sw, 0, sw].map((u, i) => ax * u + bx * (i < 2 ? 0 : shh) + ex), cy = [0, sw, 0, sw].map((u, i) => ay * u + by * (i < 2 ? 0 : shh) + ey);
        ctx2.save(); clipBox(ctx2, Math.min(...cx) - 3 * bl, Math.min(...cy) - 3 * bl, Math.max(...cx) + 3 * bl, Math.max(...cy) + 3 * bl);
        ctx2.globalAlpha = 0.28; ctx2.filter = `brightness(0) blur(${bl}px)`;
        ctx2.transform(ax, ay, bx, by, ex, ey);
        ctx2.drawImage(spriteBuf, 0, 0, sw, shh, 0, 0, sw, shh);
        ctx2.restore();
      }
    }
    const DW = sw * up, DH = shh * up, dx0 = feet[0] - DW / 2, dy0 = feet[1] - (shh - 6 * kk) * up - sp.lift * ppm, ow = sp.outline ?? clamp((TOON ? 3.2 : 2.2) * k, 1.2, TOON ? 9 : 6);
    const np = sp.crowd && k < 0.3 ? 4 : 8;
    if (ow > 0.5) { ctx2.save(); clipBox(ctx2, dx0 - ow - 1, dy0 - ow - 1, dx0 + DW + ow + 1, dy0 + DH + ow + 1); ctx2.filter = 'brightness(0)'; ctx2.globalAlpha = 0.9; for (let i = 0; i < np; i++) { const a = i / np * TAU; ctx2.drawImage(spriteBuf, 0, 0, sw, shh, dx0 + Math.cos(a) * ow, dy0 + Math.sin(a) * ow, DW, DH); } ctx2.restore(); }
    ctx2.drawImage(spriteBuf, 0, 0, sw, shh, dx0, dy0, DW, DH);
  };

  for (const it of ground) drawFace(layerOf(it.z), it);
  for (const it of rest) if (it.kind === 'sprite') drawSprite(layerOf(it.z), it, true);
  for (const it of rest) { const L2 = layerOf(it.z); if (it.kind === 'face') drawFace(L2, it); else drawSprite(L2, it); }

  // composite the depth layers with blur
  const bf = dof * 9, bn = dof * 14;
  ctx.save();
  ctx.filter = bf > 0.3 ? `blur(${bf}px)` : 'none'; ctx.drawImage(far, 0, 0);
  ctx.filter = 'none'; ctx.drawImage(mid, 0, 0);
  ctx.filter = bn > 0.3 ? `blur(${bn}px)` : 'none'; ctx.drawImage(nearL, 0, 0);
  ctx.filter = 'none';
  ctx.restore();

  // smoke plumes: soft puffs that rise, swell, drift and thin out
  world.smokes.forEach((sm, si) => {
    for (let j = 0; j < sm.n; j++) {
      const a = (t * sm.rate + j / sm.n + si * 0.37) % 1, wob = Math.sin(t * 1.3 + j * 2.1) * 0.15;
      const p = project([sm.pos[0] + sm.drift[0] * a * sm.rise + wob, sm.pos[1] + a * sm.rise, sm.pos[2] + sm.drift[1] * a * sm.rise]);
      if (!p) continue;
      const R = (sm.size * (0.4 + a * 1.4)) * Fpx / p[2], al = sm.alpha * Math.min(1, a * 6) * (1 - a);
      const fg = 1 - Math.exp(-fogD * Math.max(0, p[2] - 1.5)), c = mixc(sm.color, fogC, clamp(fg, 0, 0.8));
      const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R); g.addColorStop(0, css(c, al)); g.addColorStop(0.6, css(c, al * 0.55)); g.addColorStop(1, css(c, 0));
      ctx.fillStyle = g; ctx.fillRect(p[0] - R, p[1] - R, R * 2, R * 2);
    }
  });
  // lamp bodies + bloom halos
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  world.glows.forEach((g, i) => {
    const p = project(g.pos); if (!p) return;
    const fl = 1 + 0.08 * Math.sin(t * 11 + i * 1.7) * g.flick, R = g.size * Fpx / p[2] * fl * (1 + (o.bloom ?? 0.6));
    const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
    gr.addColorStop(0, css(g.color, 0.55)); gr.addColorStop(0.25, css(g.color, 0.22)); gr.addColorStop(1, css(g.color, 0));
    ctx.fillStyle = gr; ctx.fillRect(p[0] - R, p[1] - R, R * 2, R * 2);
  });
  ctx.restore();
  world.emitters.forEach((e, i) => {
    const p = project(e.pos); if (!p) return; const R = Math.max(1.5, e.size * Fpx / p[2]);
    ctx.save();
    if (e.flame) { // a flickering flame: three licking tongues, orange outside, yellow-white core
      for (const [sc, col, ph] of [[1.25, 'rgba(230,90,20,0.9)', 0], [0.95, 'rgba(255,160,40,0.95)', 1.3], [0.55, 'rgba(255,240,180,1)', 2.1]]) {
        const h = R * 2.2 * sc * (1 + 0.15 * Math.sin(t * 17 + ph + i)), wv = Math.sin(t * 9 + ph) * R * 0.25;
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(p[0] - R * 0.7 * sc, p[1] + R * 0.6); ctx.quadraticCurveTo(p[0] - R * 0.8 * sc, p[1] - h * 0.4, p[0] + wv, p[1] - h); ctx.quadraticCurveTo(p[0] + R * 0.8 * sc, p[1] - h * 0.4, p[0] + R * 0.7 * sc, p[1] + R * 0.6); ctx.closePath(); ctx.fill();
      }
    } else { ctx.fillStyle = css(mixc(e.color, [255, 255, 255], 0.55)); ctx.beginPath(); ctx.ellipse(p[0], p[1], R * 0.75, R, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  });

  // god rays through windows / from the sun, and dust floating in them
  if (o.rays) {
    const src = o.rays.from === 'key' || !o.rays.from ? project(add(cam.pos, mul(keyDir, 400))) : project(o.rays.from);
    const [sx0, sy0] = src ? src : [W * (dot(keyDir, r) > 0 ? 1.1 : -0.1), -H * 0.2];
    const R = rng(world.seed + 11), st = o.rays.strength ?? 0.5;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < (o.rays.n ?? 7); i++) {
      const a = Math.atan2(H * 0.9 - sy0, W / 2 - sx0) + (R() - 0.5) * 0.9, spread = 0.02 + R() * 0.05, Lr = Math.hypot(W, H) * 1.3;
      const pulse = 0.65 + 0.35 * Math.sin(t * (0.4 + R() * 0.5) + i);
      const g = ctx.createLinearGradient(sx0, sy0, sx0 + Math.cos(a) * Lr, sy0 + Math.sin(a) * Lr);
      g.addColorStop(0, `rgba(255,236,190,${0.32 * st * pulse})`); g.addColorStop(0.6, `rgba(255,220,160,${0.1 * st * pulse})`); g.addColorStop(1, 'rgba(255,210,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx0 + Math.cos(a - spread) * Lr, sy0 + Math.sin(a - spread) * Lr); ctx.lineTo(sx0 + Math.cos(a + spread) * Lr, sy0 + Math.sin(a + spread) * Lr); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  if (o.dust) {
    const R = rng(world.seed + 23), n = Math.round(90 * o.dust);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
      const p = project([cam.target[0] + (R() - 0.5) * 8 + Math.sin(t * 0.3 + i) * 0.3, 0.3 + R() * 3.2 + ((t * 0.08 + R()) % 1) * 0.6, cam.target[2] + (R() - 0.5) * 8]);
      if (!p) continue; const sz = clamp(0.012 * Fpx / p[2], 0.8, 5), a = 0.35 + 0.35 * Math.sin(t * 2 + i);
      ctx.fillStyle = `rgba(255,236,196,${a})`; ctx.beginPath(); ctx.arc(p[0], p[1], sz, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  // weather: rain, snow, embers, ash, petals (tulip petals — our signature; o.weather.colors recolours them: confetti, sticky notes), leaves, fireflies
  if (o.weather) {
    const wx = typeof o.weather === 'string' ? { kind: o.weather } : o.weather, kind = wx.kind, amt = wx.amount ?? 1, R = rng(world.seed + 41);
    const n = Math.round((kind === 'rain' ? 260 : kind === 'fireflies' ? 40 : 140) * amt), wind = wx.wind ?? 0.3, c0 = cam.target;
    ctx.save(); if (kind === 'embers' || kind === 'fireflies' || kind === 'sparks') ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const bx = c0[0] + (R() - 0.5) * 10, bz = c0[2] + (R() - 0.5) * 10, ph = R(), sp = 0.6 + R() * 0.8;
      if (kind === 'rain') {
        const y = 6 - ((t * 9 * sp + ph * 6) % 6), p0 = project([bx + wind * y * 0.1, y, bz]), p1 = project([bx + wind * (y + 0.35) * 0.1, y + 0.35, bz]);
        if (!p0 || !p1) continue; ctx.strokeStyle = `rgba(200,215,235,${0.22 + 0.25 * R()})`; ctx.lineWidth = clamp(0.02 * Fpx / p0[2], 0.6, 2.4);
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      } else if (kind === 'snow' || kind === 'ash') {
        const y = 5 - ((t * 0.6 * sp + ph * 5) % 5), p = project([bx + Math.sin(t * 1.4 + i) * 0.25 + wind * (5 - y) * 0.2, y, bz]); if (!p) continue;
        ctx.fillStyle = kind === 'snow' ? `rgba(255,255,255,${0.55 + 0.4 * R()})` : `rgba(90,84,78,${0.45 + 0.3 * R()})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], clamp(0.025 * Fpx / p[2], 0.8, 7), 0, TAU); ctx.fill();
      } else if (kind === 'embers' || kind === 'sparks') {
        const src = wx.from || [c0[0], 0.2, c0[2]], life = (t * (kind === 'sparks' ? 1.6 : 0.45) * sp + ph) % 1;
        const p = project([src[0] + (R() - 0.5) * (kind === 'sparks' ? 3 : 2.5) * life + Math.sin(t * 2 + i) * 0.2, src[1] + life * (kind === 'sparks' ? 1.5 : 3.2), src[2] + (R() - 0.5) * 2 * life]); if (!p) continue;
        const a = (1 - life) * (0.6 + 0.4 * Math.sin(t * 20 + i)), r = clamp(0.02 * Fpx / p[2], 0.8, 5);
        ctx.fillStyle = `rgba(255,${150 + Math.round(R() * 80)},60,${a})`; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
      } else if (kind === 'petals' || kind === 'leaves') {
        const y = 5 - ((t * 0.5 * sp + ph * 5) % 5), p = project([bx + Math.sin(t * 0.9 + i) * 0.5 + wind * (5 - y) * 0.4, y, bz]); if (!p) continue;
        const r = clamp(0.05 * Fpx / p[2], 1.5, 16), rot = t * (1 + R()) + i;
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot); ctx.scale(1, Math.abs(Math.sin(t * 2.3 + i)) * 0.8 + 0.2);
        ctx.fillStyle = wx.colors ? wx.colors[i % wx.colors.length] : kind === 'petals' ? ['#e0405a', '#f07a8a', '#c4371f', '#f3d36a'][i % 4] : ['#b8742a', '#8a5a1e', '#c99a3a'][i % 3];
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
      } else if (kind === 'fireflies') {
        const p = project([bx + Math.sin(t * 0.5 + i) * 0.6, 0.5 + R() * 2 + Math.sin(t * 0.8 + i * 3) * 0.3, bz]); if (!p) continue;
        const a = Math.max(0, Math.sin(t * 2.2 + i * 1.7)), r = clamp(0.035 * Fpx / p[2], 1, 6);
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3); g.addColorStop(0, `rgba(230,255,140,${a})`); g.addColorStop(1, 'rgba(230,255,140,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - r * 3, p[1] - r * 3, r * 6, r * 6);
      }
    }
    ctx.restore();
    if (kind === 'rain') { ctx.save(); ctx.fillStyle = 'rgba(40,50,70,0.12)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  // anamorphic lens flares on the brightest lamps: a long thin horizontal streak + a few ghosts
  if (o.flare) {
    const st = o.flare === true ? 1 : o.flare;
    const lit = world.glows.map(g => ({ g, p: project(g.pos) })).filter(x => x.p && x.p[0] > -50 && x.p[0] < W + 50 && x.p[1] > -50 && x.p[1] < H + 50).sort((a, b) => a.p[2] - b.p[2]).slice(0, 3);
    if (o.sun) { const sp = project(add(cam.pos, mul(norm(L.key.dir), 400))); if (sp && sp[0] > -W * 0.3 && sp[0] < W * 1.3 && sp[1] > -H * 0.2 && sp[1] < H) lit.unshift({ g: { size: 3 }, p: [sp[0], sp[1], 12] }); } // the sun flares too
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const { g, p } of lit) {
      const I = clamp(g.size * 4 / p[2], 0.15, 1) * st * (1 + 0.08 * Math.sin(t * 9)), len = W * 0.9 * I;
      const gr = ctx.createLinearGradient(p[0] - len, 0, p[0] + len, 0); gr.addColorStop(0, 'rgba(255,190,120,0)'); gr.addColorStop(0.5, `rgba(255,220,170,${0.55 * I})`); gr.addColorStop(1, 'rgba(255,190,120,0)');
      ctx.fillStyle = gr; ctx.fillRect(p[0] - len, p[1] - 2.5, len * 2, 5);
      // the soft body of the streak and a halo round the source
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(len / 40, (6 + 16 * I) * (W / 1080) / 40);
      const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 40); sg.addColorStop(0, `rgba(255,214,160,${0.55 * I})`); sg.addColorStop(0.3, `rgba(255,180,120,${0.18 * I})`); sg.addColorStop(1, 'rgba(255,160,100,0)');
      ctx.fillStyle = sg; ctx.fillRect(-40, -40, 80, 80); ctx.restore();
      const hr = 110 * I * (W / 1080), hg = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], hr); hg.addColorStop(0, `rgba(255,236,200,${0.45 * I})`); hg.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = hg; ctx.fillRect(p[0] - hr, p[1] - hr, hr * 2, hr * 2);
      ctx.fillStyle = `rgba(140,190,255,${0.12 * I})`; ctx.fillRect(p[0] - len * 0.6, p[1] - 0.8, len * 1.2, 1.6);
      for (const [f, r0, c] of [[0.45, 26, '255,170,90'], [0.75, 14, '140,200,255'], [1.25, 40, '255,210,140']]) {
        const gx = lerp(p[0], W / 2, f * 2), gy = lerp(p[1], H / 2, f * 2), rr = r0 * I * (W / 1080);
        const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, rr); gg.addColorStop(0, `rgba(${c},${0.16 * I})`); gg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gg; ctx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2);
      }
    }
    ctx.restore();
  }
  // lightning / a muzzle flash / an explosion lighting the frame (o.flash 0..1)
  if (o.flash > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(${o.flashColor || '210,225,255'},${clamp(o.flash) * 0.75})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // colour grade + vignette (cinematic)
  if (o.grade !== false && L.grade) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = L.grade[1] * (TOON ? 1.1 : 2.2); ctx.fillStyle = L.grade[0]; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const vg = o.vignette ?? 0.5;
  if (vg) { const g = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(12,6,2,${0.55 * vg})`); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }

  // film looks (o.look): warm | cold | noir | sepia | bleach | teal | blood | dream
  if (o.look && LOOKS[o.look]) LOOKS[o.look](ctx, W, H);
  return { project, cam, focus, Fpx };
}

// ---------- film looks: cheap whole-frame grades (composite ops only, no pixel loops) ----------
const fillOp = (ctx, W, H, op, color, a) => { ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); };
export const LOOKS = {
  warm: (c, W, H) => { fillOp(c, W, H, 'soft-light', '#ff9a40', 0.5); fillOp(c, W, H, 'multiply', '#ffe2c0', 0.35); },
  cold: (c, W, H) => { fillOp(c, W, H, 'saturation', '#808080', 0.3); fillOp(c, W, H, 'multiply', '#b4ccf0', 0.55); },
  noir: (c, W, H) => { fillOp(c, W, H, 'saturation', '#808080', 1); fillOp(c, W, H, 'overlay', '#404040', 0.4); },
  sepia: (c, W, H) => { fillOp(c, W, H, 'saturation', '#808080', 0.9); fillOp(c, W, H, 'multiply', '#e8c494', 0.6); fillOp(c, W, H, 'soft-light', '#b8782a', 0.4); },
  bleach: (c, W, H) => { fillOp(c, W, H, 'saturation', '#808080', 0.6); fillOp(c, W, H, 'overlay', '#9a9a9a', 0.35); },
  teal: (c, W, H) => { fillOp(c, W, H, 'multiply', '#7cbede', 0.6); fillOp(c, W, H, 'soft-light', '#ff9a50', 0.3); },     // teal shadows, orange skin
  blood: (c, W, H) => { fillOp(c, W, H, 'saturation', '#808080', 0.55); fillOp(c, W, H, 'multiply', '#ff9a88', 0.6); },
  dream: (c, W, H) => { fillOp(c, W, H, 'screen', '#f0d8ff', 0.16); fillOp(c, W, H, 'soft-light', '#e0a0d0', 0.35); },
};

// ---------- textures (drawn once, cached) ----------
const TEX = new Map();
export function texture(key, w, h, paint) {
  let c = TEX.get(key);
  if (!c) { c = createCanvas(w, h); paint(c.getContext('2d'), w, h); TEX.set(key, c); }
  return c;
}
// a fresh (uncached) canvas for textures that animate (maps with growing routes…)
export function liveTexture(key, w, h, paint) {
  const c = buf('live-' + key, w, h), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); paint(x, w, h); return c;
}
