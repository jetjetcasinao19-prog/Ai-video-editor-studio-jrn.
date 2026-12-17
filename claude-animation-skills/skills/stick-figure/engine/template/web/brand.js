// ---------- Brand Origins in the stick figure skill ----------
// Draws the Brand Origins stories (animate/projects/<slug>-o3d/story.js) with the stick figure kit: the same sets, cast,
// camera moves (crash, orbit, drone, push, low, high, side, spin, fpv, over the shoulder, follow), picture cards and
// timing, but every person is a stick figure and the world is painted in true perspective by the kit's 2D painter:
// textured rooms with window light, towns of real boxes with lit windows, mountains that turn with the camera, soft
// contact shadows, haze, depth of field on close shots, and Blender-rendered props (web/models) where they exist.
// On top of each camera move the kit's "Rick's clip" camera adds its beat pulse and handheld drift (camera.js).
// tools/brand2stick.js turns a story into an example reel; the story itself is never edited.
(() => {
  // ---- small 3D maths ----
  const A3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], S3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const M3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], D3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const L3 = a => Math.hypot(a[0], a[1], a[2]), N3 = a => { const l = L3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const LP3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const D2R = Math.PI / 180, lp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const ease3 = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  const hash = (i, s = 0) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
  const strHash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };

  // ---- colours ----
  const col = c => typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c;
  const rgbA = c => { c = col(c) || '#888888'; if (c[0] === '#') { if (c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [136, 136, 136]; };
  const rgbS = a => `rgb(${a.map(v => Math.round(cl(v, 0, 255))).join(',')})`;
  const cmix = (a, b, k) => { const A = rgbA(a), B = rgbA(b); return rgbS(A.map((v, i) => v + (B[i] - v) * k)); };
  const shade = (c, k) => k < 0 ? cmix(c, '#000000', -k) : cmix(c, '#ffffff', k);

  // ---- the camera: the 2.5D studio's moves, ported unchanged (metres; y up; +z is "in front") ----
  const fromDir = (target, dir, d, h = 0) => A3(A3(target, M3(N3(dir), d)), [0, h, 0]);
  function catmull(points) {   // a Catmull-Rom curve read by arc length, like three.js getPointAt
    const P = points, n = P.length; if (n === 1) return () => P[0];
    const ext = [S3(M3(P[0], 2), P[1]), ...P, S3(M3(P[n - 1], 2), P[n - 2])];
    const at = u => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, [p0, p1, p2, p3] = [ext[i], ext[i + 1], ext[i + 2], ext[i + 3]];
      const t2 = t * t, t3 = t2 * t; return [0, 1, 2].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)); };
    const N = 120, cum = [0]; let prev = at(0); for (let i = 1; i <= N; i++) { const q = at(i / N); cum.push(cum[i - 1] + L3(S3(q, prev))); prev = q; }
    return k => { const L = cum[N] * cl(k); let i = 1; while (i < N && cum[i] < L) i++; const f = (L - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return at((i - 1 + f) / N); };
  }
  function makeCamPresets(SPD) {
    const cam = {
      orbit: ({ target, r = 4, h = .2, from = -30, to = 30, fov = 40, roll = 0 }) => ({ kind: 'orbit', path: k => { const a = lp(from, to, k) * D2R; return { p: A3(target, [Math.sin(a) * r, h, Math.cos(a) * r]), l: target, fov, roll }; } }),
      dollyZoom: ({ target, dir = [0, 0, 1], d0 = 3, d1 = 6, fov0 = 50, h = 0 }) => ({ kind: 'dollyZoom', path: k => { const d = lp(d0, d1, k); return { p: fromDir(target, dir, d, h), l: target, fov: 2 * Math.atan(Math.tan(fov0 * Math.PI / 360) * d0 / d) / D2R, roll: 0 }; } }),
      crash: ({ target, dir = [0, 0, 1], d0 = 6, d1 = 1.8, fov = 38, h = 0 }) => ({ kind: 'crash', path: k => { const e = k < .2 ? 1 - (1 - k / .2) ** 3 : 1 + (k - .2) * .05; return { p: fromDir(target, dir, lp(d0, d1, Math.min(e, 1.04)), h), l: target, fov, roll: (1 - Math.min(1, k / .2)) * .05 }; } }),
      drone: ({ points, look, fov = 50, roll = .04 }) => { const curve = catmull(points), lc = look && Array.isArray(look[0]) ? catmull(look) : null;
        return { kind: 'drone', path: k => { const e = smooth(k), p = curve(e); return { p, l: lc ? lc(e) : look ? look : A3(curve(Math.min(1, e + .05)), [0, -1, 0]), fov, roll: Math.sin(e * Math.PI) * roll }; } }; },
      push: ({ target, dir = [0, 0, 1], d0 = 5, d1 = 3.6, fov = 40, h = .1 }) => ({ kind: 'push', path: k => ({ p: fromDir(target, dir, lp(d0, d1, 1 - (1 - k) ** 2), h), l: target, fov, roll: 0 }) }),
      follow: ({ from, to, offset = [0, 1.5, 7], look = [0, 1.2, 0], fov = 42, roll = 0 }) => ({ kind: 'follow', path: k => { const p = LP3(from, to, k); return { p: A3(p, offset), l: A3(p, look), fov, roll }; } }),
      ots: ({ over, at, side = 1, d = 1.4, fov = 36, drift = .15 }) => ({ kind: 'ots', path: k => { let back = S3(over, at); back = N3([back[0], 0, back[2]]); const sv = M3([-back[2], 0, back[0]], side * .55);
        return { p: A3(A3(A3(over, M3(back, d - k * drift)), sv), [0, .25, 0]), l: at, fov, roll: 0 }; } }),
    };
    const ring = (T, yaw, d, h) => { const a = yaw * D2R; return A3(T, [Math.sin(a) * d, h, Math.cos(a) * d]); };
    const ANGLE = {
      wide: (T, y, d) => k => ({ p: ring(T, y + 28 - 22 * k, Math.max(6, d * 2.3) * (1 - .12 * k), 1.6), l: A3(T, [0, -.35, 0]), fov: 66, roll: 0 }),
      low: (T, y, d) => k => ({ p: ring(T, y - 38 + 14 * k, d * (.95 - .2 * k), .32 - T[1]), l: A3(T, [0, .3, 0]), fov: 60, roll: 0 }),
      macro: (T, y, d) => k => ({ p: ring(T, y + 10 - 6 * k, Math.max(1.05, d * .42) * (1 - .1 * k), .03), l: A3(T, [0, .02, 0]), fov: 32, roll: .02 }),
      high: (T, y, d) => k => ({ p: ring(T, y + 52 - 18 * k, d * 1.35, 3.1 - .4 * k), l: T, fov: 50, roll: 0 }),
      dutch: (T, y, d) => k => ({ p: ring(T, y - 18, d * (.9 - .25 * k), .05), l: T, fov: 42, roll: .21 - .06 * k }),
      side: (T, y, d) => k => ({ p: ring(T, y + 74 - 24 * k, d * 1.05, .1), l: T, fov: 44, roll: 0 }),
      pull: (T, y, d) => k => ({ p: ring(T, y - 6, d * (.6 + 1.1 * (1 - (1 - k) ** 3)), .2 + .9 * k), l: T, fov: 50, roll: 0 }),
      spin: (T, y, d) => k => ({ p: ring(T, y - 90 + 180 * smooth(k), d * 1.1, .6), l: T, fov: 46, roll: .05 * Math.sin(k * Math.PI) }),
      fpv: (T, y, d) => k => ({ p: ring(T, y + 4, Math.max(4, d * 2.6) * (1 - .72 * k), .45 - T[1] + 1.0 * k), l: A3(T, [0, -.2 + .2 * k, 0]), fov: 72 - 22 * k, roll: .06 * Math.sin(k * 6) }),
    };
    for (const [n, f] of Object.entries(ANGLE)) cam[n] = ({ target, yaw = 0, d = 3.5 }) => { const g = f(target, yaw, d); return { kind: n, path: k => g(n === 'spin' || n === 'pull' || n === 'fpv' ? k : (k - .5) * SPD + .5) }; };
    return cam;
  }
  // a pinhole camera (vertical field of view, 9:16): world point -> camera space [x right, y up, z forward] -> screen
  function makeCam(q) {
    const p = q.p, f = N3(S3(q.l, p)); let r = X3(f, [0, 1, 0]); if (L3(r) < 1e-4) r = [1, 0, 0]; r = N3(r); const u = X3(r, f);
    const F = 960 / Math.tan((q.fov || 42) * Math.PI / 360);
    const cs = X => { const d = S3(X, p); return [D3(d, r), D3(d, u), D3(d, f)]; };
    const sc = c => [540 + c[0] / c[2] * F, 960 - c[1] / c[2] * F];
    return { p, f, r, u, F, roll: q.roll || 0, fov: q.fov, l: q.l, cs, sc, pr: X => { const c = cs(X); return c[2] > .05 ? sc(c) : null; }, dist: L3(S3(q.l, p)) };
  }
  const NEAR = .12;
  function clipNear(P) {   // camera-space polygon, clipped to z >= NEAR
    const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a); if (ia !== ib) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push(LP3(a, b, k)); } }
    return out;
  }
  function poly(ctx, C, pts, fill, stroke, lw) {   // world polygon
    const q = clipNear(pts.map(C.cs)); if (q.length < 3) return false;
    ctx.beginPath(); q.forEach((c, i) => { const s = C.sc(c); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); } return true;
  }
  function seg3(ctx, C, a, b) {   // world line segment into the current path (clipped)
    let A = C.cs(a), B = C.cs(b); if (A[2] < NEAR && B[2] < NEAR) return; if (A[2] < NEAR) A = LP3(A, B, (NEAR - A[2]) / (B[2] - A[2])); else if (B[2] < NEAR) B = LP3(B, A, (NEAR - B[2]) / (A[2] - B[2]));
    const s = C.sc(A), e = C.sc(B); ctx.moveTo(s[0], s[1]); ctx.lineTo(e[0], e[1]);
  }
  const facing = (C, pts) => { const n = X3(S3(pts[1], pts[0]), S3(pts[2], pts[0])), c = M3(A3(A3(pts[0], pts[1]), A3(pts[2], pts[3] || pts[2])), .25); return D3(n, S3(C.p, c)) > 0; };
  // a box (w × h × d, standing on y, turned ry) with lit faces; deco(face, at) draws on a face: at(u, v) -> screen point
  const SUN = N3([-.45, .8, .55]);
  function box(ctx, C, cx, cy, cz, w, h, d, ry, colr, deco, o = {}) {
    const cs = Math.cos(ry || 0), sn = Math.sin(ry || 0), P = (x, y, z) => [cx + x * cs + z * sn, cy + y, cz - x * sn + z * cs];
    const v = [P(-w / 2, 0, d / 2), P(w / 2, 0, d / 2), P(w / 2, h, d / 2), P(-w / 2, h, d / 2), P(-w / 2, 0, -d / 2), P(w / 2, 0, -d / 2), P(w / 2, h, -d / 2), P(-w / 2, h, -d / 2)];
    const faces = { front: [0, 1, 2, 3], right: [1, 5, 6, 2], back: [5, 4, 7, 6], left: [4, 0, 3, 7], top: [3, 2, 6, 7] };
    const base = col(colr);
    for (const [name, ix] of Object.entries(faces)) {
      const pts = ix.map(i => v[i]); if (!facing(C, pts)) continue;
      const n = N3(X3(S3(pts[1], pts[0]), S3(pts[2], pts[0]))), lit = cl(D3(n, SUN) * .5 + .55, .25, 1.05);
      const fc = o.faceCol && o.faceCol[name] || (name === 'top' && o.top ? col(o.top) : base);
      poly(ctx, C, pts, shade(fc, (lit - .75) * .9), o.edge === false ? null : 'rgba(25,18,22,.55)', o.lw || Math.max(1, 2.2 * C.F / Math.max(1, L3(S3(pts[0], C.p))) / 300));
      if (deco) deco(name, (u, vv) => { const a = LP3(pts[0], pts[1], u), b = LP3(pts[3], pts[2], u); return LP3(a, b, vv); }, pts);
    }
  }
  // a picture mapped onto a world quad (affine from three corners, fine for small or far-off quads)
  const pics = new Map();
  function picture(ctx, C, pts, draw, u, key, pw = 360) {
    const sTL = C.pr(pts[3]), sTR = C.pr(pts[2]), sBL = C.pr(pts[0]); if (!sTL || !sTR || !sBL) return;
    const asp = L3(S3(pts[1], pts[0])) / Math.max(.01, L3(S3(pts[3], pts[0]))), cw = pw, ch = Math.round(pw / asp);
    let cv = pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; pics.set(key, cv); }
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); try { draw(g, cw, ch, u); } catch (e) { }
    ctx.save(); ctx.transform((sTR[0] - sTL[0]) / cw, (sTR[1] - sTL[1]) / cw, (sBL[0] - sTL[0]) / ch, (sBL[1] - sTL[1]) / ch, sTL[0], sTL[1]); ctx.drawImage(cv, 0, 0); ctx.restore();
  }

  // ---- the world stubs a story's sets are built with (W.room / W.outdoor / W.walk and the LIB sets) ----
  function walk(t, pts, { stride = .9 } = {}) {
    if (t <= pts[0][0]) return { x: pts[0][1][0], z: pts[0][1][1] };
    for (let i = 1; i < pts.length; i++) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; if (t <= t1) { const k = (t - t0) / (t1 - t0), sp = Math.hypot(b[0] - a[0], b[1] - a[1]) / (t1 - t0);
      let dist = 0; for (let j = 1; j < i; j++) dist += Math.hypot(pts[j][1][0] - pts[j - 1][1][0], pts[j][1][1] - pts[j - 1][1][1]); dist += Math.hypot(b[0] - a[0], b[1] - a[1]) * k;
      return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, walk: sp / stride, walkPhase: dist / (stride * 2), flip: b[0] < a[0] }; } }
    const e = pts[pts.length - 1][1], d = pts[pts.length - 2][1]; return { x: e[0], z: e[1], flip: e[0] < d[0] };
  }
  const W0 = { room: o => ({ kind: 'room', o: o || {} }), outdoor: o => ({ kind: 'outdoor', o: o || {} }), walk, MODELS: {} };
  const Wst = new Proxy(W0, { get: (t, k) => k in t ? t[k] : (o => ({ kind: 'outdoor', o: o || {} })) });

  // ---- skies, grounds, walls ----
  const SKY = { day: ['#3f8fe0', '#9fd2f2', '#eaf5f8'], golden: ['#4a72c4', '#f2a868', '#ffe2b0'], dusk: ['#2a2c6a', '#c0607a', '#f4a070'], night: ['#0a1030', '#26306a', '#4a4070'],
    storm: ['#3c4658', '#77808f', '#a9aeb5'], sepia: ['#8fb3c9', '#e9d6b0', '#f5ead2'], snow: ['#9aaabb', '#d0d8e0', '#eef0f2'] };
  const GROUND = { grass: '#6aa84f', dirt: '#b08a5a', sand: '#e0c890', asphalt: '#5a5a60', cobble: '#8a8478', stone: '#9a9488', snow: '#eef0f4', mud: '#7a5a3a', tiles: '#c8c0b0' };
  const FLOOR = { planks: '#a5743e', wood: '#a5743e', tiles: '#e8e8e0', stone: '#8e8a80', carpet: '#8e2a30', concrete: '#9a9a98', marble: '#e6e2da' };
  const WALL = { brick: '#a5583e', plaster: '#d8ccb0', wood: '#8a5a34', wallpaper: '#7a3b32', stripes: '#e8d8b0', tiles: '#dfe6e2', stone: '#9a948a', iznik: '#e8eef0' };

  function drawRoom(ctx, C, o, t, ents) {
    const w = o.w || 12, d = o.d || 9, h = o.h || 5, x0 = -w / 2, x1 = w / 2, zb = -d / 2, zf = Math.max(d / 2, 14);
    const wallC = col(o.wall) || WALL[o.wallTex] || '#c8b890', fl = o.floorOpts || {}, floorC = col(fl.color) || FLOOR[o.floor] || '#a5743e';
    // ceiling, side walls, back wall, floor (the room is open towards the camera)
    poly(ctx, C, [[x0, h, zf], [x1, h, zf], [x1, h, zb], [x0, h, zb]], shade(wallC, -.55));
    for (const [x, sgn] of [[x0, 1], [x1, -1]]) { const pts = [[x, 0, zf], [x, 0, zb], [x, h, zb], [x, h, zf]]; if (poly(ctx, C, pts, shade(wallC, -.16))) wallDeco(ctx, C, o, x, sgn, zb, zf, h, wallC); }
    poly(ctx, C, [[x0, 0, zb], [x1, 0, zb], [x1, h, zb], [x0, h, zb]], wallC); backDeco(ctx, C, o, x0, x1, zb, h, wallC, t);
    floorDraw(ctx, C, o.floor, x0, x1, zb, zf, floorC, col(fl.color2), fl.n);
    // contact darkening where the walls meet the floor (ambient occlusion)
    for (const [a, b] of [[[x0, 0, zb], [x1, 0, zb]], [[x0, 0, zb], [x0, 0, zf]], [[x1, 0, zb], [x1, 0, zf]]]) { ctx.beginPath(); seg3(ctx, C, a, b); ctx.strokeStyle = 'rgba(20,10,10,.35)'; ctx.lineWidth = 10; ctx.stroke(); }
    if (o.lamp) ents.push(lampEnt(C, [0, h - .7, -1.2], t));
  }
  function wallDeco(ctx, C, o, x, sgn, zb, zf, h, wallC) {
    ctx.save(); ctx.beginPath(); if (!clipQuad(ctx, C, [[x, 0, zf], [x, 0, zb], [x, h, zb], [x, h, zf]])) { ctx.restore(); return; }
    ctx.beginPath(); texLines(ctx, C, o.wallTex, (u, v) => [x, v * h, lp(zb, zf, u)], (zf - zb), h); ctx.strokeStyle = 'rgba(40,20,15,.22)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  function backDeco(ctx, C, o, x0, x1, zb, h, wallC, t) {
    const z = zb + .01;
    ctx.save(); ctx.beginPath(); if (clipQuad(ctx, C, [[x0, 0, z], [x1, 0, z], [x1, h, z], [x0, h, z]])) {
      if (o.wallTex === 'stripes' || o.wallTex === 'wallpaper') { const c2 = o.wall2 || 'rgba(255,255,255,.1)'; for (let x = x0; x < x1; x += .6) poly(ctx, C, [[x, 0, z], [x + .3, 0, z], [x + .3, h, z], [x, h, z]], c2); }
      ctx.beginPath(); texLines(ctx, C, o.wallTex, (u, v) => [lp(x0, x1, u), v * h, z], x1 - x0, h); ctx.strokeStyle = 'rgba(40,20,15,.24)'; ctx.lineWidth = 2.2; ctx.stroke();
      // skirting board and a picture rail
      poly(ctx, C, [[x0, 0, z], [x1, 0, z], [x1, .18, z], [x0, .18, z]], shade(wallC, -.35)); poly(ctx, C, [[x0, h * .62, z], [x1, h * .62, z], [x1, h * .62 + .06, z], [x0, h * .62 + .06, z]], shade(wallC, -.2));
    }
    ctx.restore();
    if (o.window) windowDraw(ctx, C, o.window, -3.4, -1.2, 1.4, 3.8, zb + .02, t);
  }
  function clipQuad(ctx, C, pts) { const q = clipNear(pts.map(C.cs)); if (q.length < 3) return false; q.forEach((c, i) => { const s = C.sc(c); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.clip(); return true; }
  function texLines(ctx, C, tex, P, U, V) {   // brick courses, boards or tiles over a wall (U × V metres)
    if (tex === 'brick' || tex === 'stone') { const rh = tex === 'brick' ? .24 : .5, bw = tex === 'brick' ? .5 : .9; for (let y = rh, r = 0; y < V; y += rh, r++) { seg3(ctx, C, P(0, y / V), P(1, y / V)); for (let x = (r % 2) * bw / 2; x < U; x += bw) seg3(ctx, C, P(x / U, (y - rh) / V), P(x / U, y / V)); } }
    else if (tex === 'wood') { for (let x = 0; x < U; x += .32) seg3(ctx, C, P(x / U, 0), P(x / U, 1)); }
    else if (tex === 'tiles' || tex === 'iznik') { for (let x = 0; x < U; x += .4) seg3(ctx, C, P(x / U, 0), P(x / U, 1)); for (let y = 0; y < V; y += .4) seg3(ctx, C, P(0, y / V), P(1, y / V)); }
  }
  function floorDraw(ctx, C, kind, x0, x1, zb, zf, c1, c2, n) {
    poly(ctx, C, [[x0, 0, zf], [x1, 0, zf], [x1, 0, zb], [x0, 0, zb]], c1);
    ctx.save(); ctx.beginPath(); clipQuad(ctx, C, [[x0, 0, zf], [x1, 0, zf], [x1, 0, zb], [x0, 0, zb]]);
    if (kind === 'tiles') { const s = (x1 - x0) / (n || 14); for (let x = x0, i = 0; x < x1; x += s, i++) for (let z = zb, j = 0; z < zf; z += s, j++) if ((i + j) % 2) poly(ctx, C, [[x, .001, z], [x + s, .001, z], [x + s, .001, z + s], [x, .001, z + s]], c2 || shade(c1, -.25)); }
    else if (kind === 'planks' || kind === 'wood' || !kind) { ctx.beginPath(); for (let x = x0, i = 0; x < x1; x += .22, i++) { seg3(ctx, C, [x, 0, zb], [x, 0, zf]); for (let z = zb + (i % 3) * .7; z < zf; z += 2.1) seg3(ctx, C, [x, 0, z], [x + .22, 0, z]); } ctx.strokeStyle = 'rgba(60,30,10,.35)'; ctx.lineWidth = 2; ctx.stroke();
      for (let x = x0, i = 0; x < x1; x += .22, i++) if (hash(i, 3) > .6) poly(ctx, C, [[x, .001, zb], [x + .22, .001, zb], [x + .22, .001, zf], [x, .001, zf]], 'rgba(255,230,190,.06)'); }
    else if (kind === 'stone') { ctx.beginPath(); for (let z = zb, r = 0; z < zf; z += .6, r++) { seg3(ctx, C, [x0, 0, z], [x1, 0, z]); for (let x = x0 + (r % 2) * .45; x < x1; x += .9) seg3(ctx, C, [x, 0, z], [x, 0, z + .6]); } ctx.strokeStyle = 'rgba(40,30,20,.3)'; ctx.lineWidth = 2; ctx.stroke(); }
    else if (kind === 'carpet') { poly(ctx, C, [[x0 + .6, .002, zf], [x1 - .6, .002, zf], [x1 - .6, .002, zb + .6], [x0 + .6, .002, zb + .6]], null, 'rgba(230,190,90,.5)', 5); }
    // a soft pool of light in the middle of the floor
    const c = C.pr([0, 0, -1]); if (c) { const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 700); g.addColorStop(0, 'rgba(255,240,210,.16)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(-500, -500, 2100, 2900); }
    ctx.restore();
  }
  function windowDraw(ctx, C, kind, wx0, wx1, wy0, wy1, z, t) {
    const sky = kind === 'snownight' ? ['#0e1838', '#2a3a6a'] : kind === 'city' ? ['#5fa0e0', '#cfe6f4'] : kind === 'night' ? ['#0a1030', '#2a3060'] : ['#5aa8ee', '#d8f0fa'];
    const a = C.pr([wx0, wy1, z]), b = C.pr([wx0, wy0, z]); if (!a || !b) return;
    ctx.save(); ctx.beginPath(); clipQuad(ctx, C, [[wx0, wy0, z], [wx1, wy0, z], [wx1, wy1, z], [wx0, wy1, z]]);
    const g = ctx.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(-500, -500, 2100, 2900);
    if (kind === 'city') for (let i = 0; i < 7; i++) { const bx = lp(wx0, wx1, i / 7), bh = .4 + hash(i, 9) * 1.1; poly(ctx, C, [[bx, wy0, z], [bx + (wx1 - wx0) / 7, wy0, z], [bx + (wx1 - wx0) / 7, wy0 + bh, z], [bx, wy0 + bh, z]], '#7d93ba'); }
    if (kind === 'snownight') for (let i = 0; i < 40; i++) { const sx = lp(wx0, wx1, hash(i, 1)), sy = wy1 - ((hash(i, 2) * (wy1 - wy0) + t * .4) % (wy1 - wy0)); const s = C.pr([sx, sy, z]); if (s) { ctx.fillStyle = '#fff'; ctx.fillRect(s[0], s[1], 3, 3); } }
    if (kind !== 'snownight' && kind !== 'night') { const cx = C.pr([lp(wx0, wx1, .7), lp(wy0, wy1, .3), z]); if (cx) for (let i = 0; i < 2; i++) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(cx[0] + i * 40, cx[1] - i * 50, 60, 20, 0, 0, TAU); ctx.fill(); } }
    ctx.restore();
    // frame and cross bars
    ctx.beginPath(); for (const [p, q] of [[[wx0, wy0], [wx1, wy0]], [[wx1, wy0], [wx1, wy1]], [[wx1, wy1], [wx0, wy1]], [[wx0, wy1], [wx0, wy0]], [[(wx0 + wx1) / 2, wy0], [(wx0 + wx1) / 2, wy1]], [[wx0, (wy0 + wy1) / 2], [wx1, (wy0 + wy1) / 2]]]) seg3(ctx, C, [p[0], p[1], z], [q[0], q[1], z]);
    ctx.strokeStyle = '#f4ece0'; ctx.lineWidth = Math.max(3, 9 * 6 / Math.max(2, C.dist)); ctx.stroke();
    // the light shaft: the window thrown onto the floor
    if (kind !== 'snownight' && kind !== 'night') { const sh = [.55, -1, 1.05], f = y => [wx0 + sh[0] * y, 0, z + sh[2] * y], g2 = y => [wx1 + sh[0] * y, 0, z + sh[2] * y];
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; poly(ctx, C, [[wx0, wy1, z], [wx1, wy1, z], g2(wy1), f(wy1)], 'rgba(255,235,190,.07)'); poly(ctx, C, [f(wy0), g2(wy0), g2(wy1), f(wy1)], 'rgba(255,230,180,.13)'); ctx.restore(); }
  }
  function lampEnt(C, P, t) { const c = C.cs(P); return { d: c[2], draw(ctx) { const s = C.pr(P); if (!s) return; const r = 1400 / Math.max(.5, c[2]); line(ctx, s[0], s[1] - r * .8, s[0], s[1] - 2000, Math.max(2, r * .03), '#2a2420');
    ctx.beginPath(); ctx.moveTo(s[0] - r * .35, s[1]); ctx.lineTo(s[0] + r * .35, s[1]); ctx.lineTo(s[0] + r * .15, s[1] - r * .3); ctx.lineTo(s[0] - r * .15, s[1] - r * .3); ctx.closePath(); ctx.fillStyle = '#2f3a36'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], r * 3); g.addColorStop(0, 'rgba(255,220,150,.45)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(s[0] - r * 3, s[1] - r * 3, r * 6, r * 6); ctx.restore(); } }; }

  // ---- outdoors: sky, mountains that turn with the camera, ground, road, water, town ----
  function horizonY(C) { const hf = N3([C.f[0], 0, C.f[2]]); const s = C.sc(C.cs(A3(C.p, M3(hf, 5000)))); return s[1]; }
  function yawOfColumn(C, x) { const dir = A3(M3(C.f, C.F), M3(C.r, x - 540)); return Math.atan2(dir[0], dir[2]); }
  function drawOutdoor(ctx, C, o, t, set) {
    const sky = SKY[o.sky] || SKY.day, hy = horizonY(C), fog = sky[2];
    const g = ctx.createLinearGradient(0, hy - 1500, 0, hy); g.addColorStop(0, sky[0]); g.addColorStop(.6, sky[1]); g.addColorStop(1, sky[2]); ctx.fillStyle = g; ctx.fillRect(-600, -1200, 2300, hy + 1200 + 2);
    if (o.sky === 'night') drawStars(ctx, t, 60, hy - 100);
    // the sun (a fixed direction in the world) and clouds on the sky dome
    const sunDir = N3(o.sky === 'golden' || o.sky === 'dusk' ? [-.6, .18, -.8] : [-.35, .55, -.75]), sc = C.cs(A3(C.p, M3(sunDir, 1000)));
    if (sc[2] > 0 && o.sky !== 'night') { const s = C.sc(sc); drawSun(ctx, s[0], s[1], 70, t, o.sky === 'golden' ? 1 : .8); }
    if (o.sky !== 'night') for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .004, el = .08 + hash(i, 4) * .22, d = N3([Math.sin(a), el, Math.cos(a)]), c = C.cs(A3(C.p, M3(d, 900))); if (c[2] < 50) continue; const s = C.sc(c); drawCloud(ctx, s[0], s[1], 60 + hash(i, 5) * 70, i, o.sky === 'dusk' ? .7 : .9); }
    // two mountain ridges sampled per screen column by the direction they lie in
    if (o.mountains !== false) for (const [layer, amp, colr] of [[0, .05, o.mountains && typeof o.mountains !== 'boolean' ? cmix(col(o.mountains), fog, .45) : cmix('#7a8aa8', fog, .35)], [1, .03, o.mountains && typeof o.mountains !== 'boolean' ? cmix(col(o.mountains), fog, .15) : cmix('#6a7a68', fog, .25)]]) {
      if (!o.mountains && layer === 0 && !(o.ground === 'grass' || o.ground === 'dirt' || o.town === 'village')) continue;
      ctx.beginPath(); ctx.moveTo(-500, hy + 2); for (let x = -500; x <= 1600; x += 14) { const a = yawOfColumn(C, x), e = amp * (.55 + .45 * Math.sin(a * 3 + layer * 2) + .3 * Math.sin(a * 7.3 + 1 + layer) + .15 * Math.sin(a * 17 + layer)); ctx.lineTo(x, hy - Math.tan(e) * C.F); }
      ctx.lineTo(1600, hy + 2); ctx.closePath(); ctx.fillStyle = colr; ctx.fill();
    }
    // the ground: fog at the horizon, the ground's own colour close up
    const gc = col(o.groundColor) || GROUND[o.ground] || GROUND.grass, gg = ctx.createLinearGradient(0, hy, 0, hy + 900); gg.addColorStop(0, cmix(gc, fog, .55)); gg.addColorStop(.25, cmix(gc, fog, .15)); gg.addColorStop(1, shade(gc, -.08));
    ctx.fillStyle = gg; ctx.fillRect(-600, hy, 2300, 3000);
    groundTex(ctx, C, o, gc, t, set);
    if (o.road) { const zc = -6, rw = o.roadW || 6, rc = o.road === 'cobble' ? '#8a8276' : '#4a4a50'; poly(ctx, C, [[-120, .005, zc + rw / 2], [120, .005, zc + rw / 2], [120, .005, zc - rw / 2], [-120, .005, zc - rw / 2]], rc);
      ctx.beginPath(); if (o.road === 'cobble') { for (let x = -40; x < 40; x += .5) seg3(ctx, C, [x, .006, zc - rw / 2], [x, .006, zc + rw / 2]); ctx.strokeStyle = 'rgba(40,30,20,.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      else { for (let x = -60; x < 60; x += 3) seg3(ctx, C, [x, .006, zc], [x + 1.6, .006, zc]); ctx.strokeStyle = '#f2d24a'; ctx.lineWidth = 4; ctx.stroke(); }
      for (const zz of [zc + rw / 2, zc - rw / 2]) poly(ctx, C, [[-120, .03, zz + .25], [120, .03, zz + .25], [120, .03, zz], [-120, .03, zz]], '#b8b2a6'); }
    if (o.water) { const [sx, sz] = o.water.size || [60, 20], [px, py, pz] = o.water.pos || [0, .02, -20], wc = col(o.water.color) || '#3a7aa8';
      poly(ctx, C, [[px - sx / 2, py, pz + sz / 2], [px + sx / 2, py, pz + sz / 2], [px + sx / 2, py, pz - sz / 2], [px - sx / 2, py, pz - sz / 2]], wc);
      ctx.beginPath(); for (let i = 0; i < 60; i++) { const x = px - sx / 2 + hash(i, 6) * sx, z = pz - sz / 2 + hash(i, 7) * sz, k = Math.sin(t * 1.5 + i) * .4; seg3(ctx, C, [x + k, py + .01, z], [x + k + 1.2, py + .01, z]); } ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke(); }
    return { hy, fog };
  }
  function groundTex(ctx, C, o, gc, t, set) {
    const R = set.cache.tufts || (set.cache.tufts = Array.from({ length: 420 }, (_, i) => [(hash(i, 11) - .5) * 44, -hash(i, 12) * 30 + 8, hash(i, 13)]));
    const kind = o.ground || 'grass';
    for (const [x, z, r] of R) { const c = C.cs([x, 0, z]); if (c[2] < .4 || c[2] > 26) continue; const s = C.sc(c), k = C.F / c[2];
      if (s[0] < -60 || s[0] > 1140 || s[1] > 2000) continue;
      if (kind === 'grass') { const hh = .14 * k, ww = .05 * k; ctx.fillStyle = shade(gc, r * .3 - .2); ctx.beginPath(); ctx.moveTo(s[0] - ww, s[1]); ctx.lineTo(s[0] - ww * .3, s[1] - hh); ctx.lineTo(s[0], s[1] - hh * .3); ctx.lineTo(s[0] + ww * .4, s[1] - hh * .9); ctx.lineTo(s[0] + ww, s[1]); ctx.fill(); }
      else if (kind === 'cobble' || kind === 'stone') { ctx.fillStyle = shade(gc, r * .2 - .1); ctx.beginPath(); ctx.ellipse(s[0], s[1], .22 * k, .22 * k * cl(Math.abs(C.f[1]) + .25, .2, 1), 0, 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = shade(gc, r * .25 - .15); ctx.fillRect(s[0], s[1], Math.max(1, .05 * k), Math.max(1, .03 * k)); }
    }
  }
  // the town: a ring of real boxes (houses, shops, towers) with lit windows and roofs, built once per set
  const TOWN = { modern: { h: [8, 30], c: ['#8ea2c0', '#c8ccd2', '#6a7f9e', '#b8a890', '#5a6a80'], roof: 'flat', win: 'glass' }, old: { h: [5, 11], c: ['#b5735a', '#c8a27a', '#9a5a40', '#d8c4a0'], roof: 'gable', win: 'old' },
    '1860s': { h: [6, 12], c: ['#9a5a40', '#a5694a', '#8c5a3c', '#b07a5a'], roof: 'flat', win: 'old' }, village: { h: [3.5, 6], c: ['#e8dcc4', '#d8c8a8', '#f0e6d0', '#c8b898'], roof: 'gable', win: 'old' },
    dutch: { h: [7, 12], c: ['#8a4a32', '#6a3a2a', '#9a5a3a'], roof: 'gable', win: 'old' }, ottoman: { h: [4, 8], c: ['#f0ebe0', '#e8dccc'], roof: 'flat', win: 'old' } };
  function townEnts(C, o, set, hy, fog) {
    const style = TOWN[o.town] || TOWN.old, [r0, r1] = o.townRadius || [16, 34];
    const B = set.cache.town || (set.cache.town = (() => { const out = []; const n = Math.round((r0 + r1) * 1.2); for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(i, 21) * .2, r = lp(r0, r1, hash(i, 22));
      out.push({ x: Math.sin(a) * r, z: Math.cos(a) * r - 2, ry: a + Math.PI, w: 4 + hash(i, 23) * 5, d: 4 + hash(i, 24) * 4, h: lp(style.h[0], style.h[1], hash(i, 25) ** 1.4), c: style.c[i % style.c.length], i }); } return out; })());
    return B.map(b => { const c = C.cs([b.x, b.h / 2, b.z]); if (c[2] < -b.w) return null; const dist = L3(S3([b.x, 0, b.z], C.p));
      return { d: c[2], far: true, draw(ctx) {
        const fc = cmix(b.c, fog, cl((dist - 10) / 80, 0, .6));
        box(ctx, C, b.x, 0, b.z, b.w, b.h, b.d, b.ry, fc, (face, at) => { if (face === 'top') return; const L = face === 'front' || face === 'back' ? b.w : b.d, cols = Math.max(1, Math.floor(L / 1.6)), rows = Math.max(1, Math.floor((b.h - 1) / (style.win === 'glass' ? 1.6 : 2.4)));
          if (dist > 70) return; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u0 = (i + .3) / cols, u1 = (i + .7) / cols, v0 = (j + .35) / (rows + .3), v1 = (j + .8) / (rows + .3);
            const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; poly(ctx, C, q, hash(b.i * 31 + i * 7 + j, 9) > .7 ? 'rgba(255,230,160,.85)' : style.win === 'glass' ? 'rgba(170,200,230,.9)' : 'rgba(60,70,90,.85)'); }
          if (face === 'front' && style.win !== 'glass') poly(ctx, C, [at(.42, 0), at(.58, 0), at(.58, .9 / b.h * 2.2), at(.42, .9 / b.h * 2.2)], '#4a3020'); }, { edge: dist < 60 });
        if (style.roof === 'gable') { const cs = Math.cos(b.ry), sn = Math.sin(b.ry), P = (x, y, z) => [b.x + x * cs + z * sn, y, b.z - x * sn + z * cs], rh = b.w * .35, rc = cmix('#8e3a2a', fog, cl((dist - 10) / 80, 0, .6));
          const L = [P(-b.w / 2 - .2, b.h, b.d / 2 + .2), P(0, b.h + rh, b.d / 2 + .2), P(0, b.h + rh, -b.d / 2 - .2), P(-b.w / 2 - .2, b.h, -b.d / 2 - .2)], Rr = [P(b.w / 2 + .2, b.h, b.d / 2 + .2), P(0, b.h + rh, b.d / 2 + .2), P(0, b.h + rh, -b.d / 2 - .2), P(b.w / 2 + .2, b.h, -b.d / 2 - .2)];
          poly(ctx, C, L, shade(rc, -.1), 'rgba(25,18,22,.4)', 1.5); poly(ctx, C, Rr, shade(rc, .05), 'rgba(25,18,22,.4)', 1.5);
          for (const zz of [b.d / 2, -b.d / 2]) poly(ctx, C, [P(-b.w / 2, b.h, zz), P(b.w / 2, b.h, zz), P(0, b.h + rh, zz)], fc); }
      } }; }).filter(Boolean);
  }

  // ---- the cast: stick figures with the story's clothes, faces and gestures ----
  const FACE = { proud: ['smug', 'grin', .1], determined: ['normal', 'flat', .35], smile: ['normal', 'smile', 0], starstruck: ['star', 'grin', 0], grin: ['happy', 'grin', 0], angry: ['angry', 'frown', .45],
    smug: ['smug', 'smirk', .15], laugh: ['happy', 'teeth', 0], happy: ['happy', 'smile', 0], shock: ['shock', 'o', -.2], worried: ['normal', 'wavy', -.35], calm: ['half', 'smile', 0], think: ['normal', 'flat', -.1],
    surprised: ['wide', 'o', -.25], suspicious: ['squint', 'flat', .25], sad: ['normal', 'frown', -.4], furious: ['angry', 'shout', .55], tired: ['half', 'flat', -.1], scared: ['wide', 'wavy', -.4], cry: ['cry', 'frown', -.4],
    disgust: ['squint', 'tongue', .2], confused: ['normal', 'wavy', -.2], deadpan: ['half', 'flat', 0], excited: ['wide', 'grin', -.1], neutral: ['normal', 'smile', 0] };
  function face(expr, t, seed) { const f = FACE[expr] || FACE.neutral, o = { eyes: f[0], mouth: f[1], browAng: f[2] };
    if (expr === 'think') o.look = [.7, -.7]; else if (expr === 'suspicious' || expr === 'smug') o.look = [Math.sin(t * .7 + seed) > 0 ? .6 : -.6, 0]; return o; }
  function arms(kind, t, seed) {
    const w = Math.sin(t * 7 + seed);
    switch (kind) {
      case 'present': return { L: [.3, -.1], R: [1.35 + .05 * w, .7] };
      case 'point': return { L: [.3, -.15], R: [1.62, -.08] };
      case 'cheer': case 'up': return { L: [2.55 + .1 * w, .25], R: [2.55 - .1 * w, .25] };
      case 'hips': return { L: [.9, -2.2], R: [.9, -2.2] };
      case 'paint': return { L: [.3, -.1], R: [1.25 + .3 * w, .9] };
      case 'hold': return { L: [.3, -.1], R: [.95, 1.25] };
      case 'facepalm': return { L: [.3, -.1], R: [2.15, 2.45] };
      case 'chin': return { L: [.95, -1.9], R: [.85, 2.55] };
      case 'cover': return { L: [2.2, 2.3], R: [2.2, 2.3] };
      case 'shrug': return { L: [.75, 1.7], R: [.75, 1.7] };
      case 'drink': return { L: [.3, -.1], R: [1.1, 2.35] };
      case 'run': return { L: [.9 + .7 * w, 1.2], R: [.9 - .7 * w, 1.2] };
      case 'droop': return { L: [.08, 0], R: [.08, 0] };
      case 'wave': return { L: [.3, -.1], R: [2.3 + .3 * w, .45] };
      default: return { L: [.3 + .03 * w, -.1], R: [.3 - .03 * w, -.1] };
    }
  }
  const smallThing = (draw) => HOLD.at(draw);
  function holdProp(h) {
    if (!h) return undefined;
    if (/^[A-Z0-9 .,!?'’&-]+$/.test(h) && h.length > 1) return HOLD.sign(h.length > 14 ? h.slice(0, 14) : h);
    switch (h) {
      case 'phone': return HOLD.phone();
      case 'coins': return smallThing(c => { for (let i = 0; i < 3; i++) { circle(c, -.02 + i * .03, -.02 - i * .018, .03); fillStroke(c, '#f2c23a', .008); } });
      case 'pen': case 'pencil': return smallThing(c => { c.rotate(-.6); rrect(c, -.008, -.12, .016, .14, .004); fillStroke(c, '#f2b52a', .006); });
      case 'paper': case 'book': case 'letter': return HOLD.swatch(h === 'book' ? '#8e2a30' : '#f4f0e6');
      case 'cup': case 'glass': case 'bottle': return smallThing(c => { rrect(c, -.03, -.09, .06, .09, .012); fillStroke(c, h === 'glass' ? 'rgba(200,230,255,.85)' : h === 'bottle' ? '#2a7a4a' : '#f4f0e6', .007); });
      case 'shoe': return smallThing(c => { c.beginPath(); c.moveTo(-.07, -.01); c.lineTo(.07, -.01); c.quadraticCurveTo(.08, -.06, .02, -.06); c.lineTo(-.06, -.09); c.closePath(); fillStroke(c, '#f4f0e6', .007); });
      case 'brush': return HOLD.roller();
      default: return HOLD.sign(String(h).toUpperCase().slice(0, 12));
    }
  }
  const HAIRS = ['slick', 'part', 'curly', 'spiky', 'slick', 'part'], HATK = { cap: 'cap', top: 'top', bowler: 'bowler', hardhat: 'hardhat', beanie: 'beanie', cowboy: 'cowboy', chef: 'beanie', crown: 'crown', police: 'police', chauffeur: 'chauffeur' };
  function looks(who = {}, seed = 1) {
    const o = { hat: 'none', belt: false, live: seed };
    const jacket = col(who.jacket), inner = col(who.inner);
    if (who.coat === 'lab' || who.outfit === 'labcoat') o.outfit = 'labcoat';
    else if (who.dress || who.outfit === 'dress') { o.outfit = 'dress'; o.cols = [jacket || '#7a4a6a', jacket || '#7a4a6a']; }
    else if (who.tie || (jacket && inner)) { o.outfit = 'suit'; o.jacket = jacket || '#2e3442'; if (who.tie) o.tie = col(who.tie); }
    else { o.outfit = 'tee'; o.cols = [jacket || PAL.blue[0], jacket || PAL.blue[0]]; }
    o.hairCol = col(who.hair) || '#2a1a12'; o.hair = who.hairStyle || (who.hair === undefined ? 'slick' : HAIRS[seed % HAIRS.length]);
    if (/^#?(e|f|d)[0-9a-f]/i.test(o.hairCol.replace('#', '')) && who.age !== 'young') o.hair = seed % 2 ? 'part' : 'bald';
    if (who.hat) { o.hat = HATK[who.hat] || 'cap'; o.hatCol = col(who.hatColor) || '#2a2a30'; }
    if (who.glasses) o.glasses = typeof who.glasses === 'string' ? who.glasses : 'round';
    if (who.mustache) o.mustache = typeof who.mustache === 'string' ? who.mustache : 'walrus';
    if (who.beard) { o.beard = true; o.beardCol = o.hairCol; }
    o.shoes = '#2a1e18'; return o;
  }
  const ERA = { modern: ['#3f7fd8', '#e0392f', '#2fb5a0', '#f2b52a', '#7a4bc4', '#3fa35b', '#e87a3a'], '1930s': ['#5b6470', '#6a4a32', '#4a5a4a', '#3a3a48', '#7a5a3a'], '1860s': ['#4a3a32', '#5a4a3a', '#3a3a3a', '#6a5040'], old: ['#5b6470', '#6a4a32', '#7a5a3a'] };
  function crowdPeople(cr, k) {
    const n = cr.n || 8, [sx, sz] = cr.spread || [8, 2], pal = ERA[cr.era] || ERA.modern, out = [];
    for (let i = 0; i < n; i++) { const s = k * 100 + i + 1, x = cr.center[0] + (hash(s, 1) - .5) * sx, z = cr.center[2] + (hash(s, 2) - .5) * sz, jac = pal[i % pal.length];
      const who = cr.era === 'modern' ? { jacket: jac } : { jacket: jac, inner: '#e8e0d0', tie: hash(s, 3) > .5 ? '#2a2a30' : undefined, hat: hash(s, 4) > .5 ? 'cap' : undefined, hatColor: '#3a3430' };
      const ex = (cr.exprs || ['happy'])[i % (cr.exprs || ['happy']).length];
      out.push({ who, pos: [x, 0, z], h: (cr.h || 2.2) * (.9 + hash(s, 5) * .16), crowd: true, act: t => { const ch = (cr.cheer || []).some(([a, b]) => t >= a && t <= b); return { expr: ch ? 'laugh' : ex, arm: ch ? 'cheer' : hash(s, 6) > .7 ? 'hips' : 'hang', react: ch ? [[Math.floor(t * 2.2 + hash(s, 7)) / 2.2, 'hop']] : [] }; } });
    }
    return out;
  }
  function reactOffset(react, t) {
    let dy = 0, dx = 0, tilt = 0, sq = 1;
    for (const [at, kind] of react || []) { const k = t - at; if (k < 0 || k > .7) continue;
      if (kind === 'hop') { const p = k / .35; if (p < 1) { dy -= Math.sin(p * Math.PI) * .08; sq = 1 + .06 * Math.sin(p * Math.PI); } }
      else if (kind === 'jump') { const p = k / .55; if (p < 1) dy -= Math.sin(p * Math.PI) * .2; }
      else if (kind === 'doubletake') { tilt += Math.sin(k * 30) * .14 * (1 - k / .7); dx += Math.sin(k * 26) * .02; }
      else if (kind === 'shake') { dx += Math.sin(k * 60) * .025 * (1 - k / .7); }
      else if (kind === 'nod') { tilt += Math.sin(k * 18) * .1 * (1 - k / .7); }
      else if (kind === 'flinch') { dx -= .04 * Math.sin(Math.min(1, k / .2) * Math.PI / 2) * (1 - k / .7); sq = .96; } }
    return { dx, dy, tilt, sq };
  }
  function personEnt(C, P, t, seed) {
    const a = (P.act ? P.act(t) : null) || {}; if (a.hide) return null;
    const x = a.x ?? P.pos[0], z = a.z ?? P.pos[2], y = P.pos[1] || 0, h = (P.h || 2.4) * (a.scale || 1);
    const c = C.cs([x, y, z]); if (c[2] < .45) return null;
    const sp = C.sc(c), s = h * C.F / c[2] / .97; if (sp[0] < -s || sp[0] > 1080 + s || s < 6) return null;
    const dirW = a.flip || P.flip ? -1 : 1, sx = C.pr([x + dirW * .5, y, z]); let flip = sx ? Math.sign(sx[0] - sp[0]) || 1 : 1;
    const ro = reactOffset(a.react, t), L = P._looks || (P._looks = looks(P.who, seed));
    const pop = a.pop != null ? backOut(cl(a.pop)) : 1;
    const opts = Object.assign({}, L, { x: sp[0] + ro.dx * s, y: sp[1] + ro.dy * s, s: s * pop, flip, t, face: face(a.expr, t, seed), arms: arms(a.arm, t, seed), headTilt: ro.tilt + (a.expr === 'think' ? .08 : 0), squash: ro.sq,
      prop: holdProp(a.hold), talk: !!(P.talk && a.talk !== false), shadowScale: 1 });
    if (a.pose === 'crouch') { opts.squash = .78; opts.legs = { L: [.9, -1.6], R: [.9, -1.6] }; }
    if (a.pose === 'sit') { opts.legs = { L: [1.5, -1.5], R: [1.4, -1.5] }; opts.y += s * .18; }
    if (a.walk > .05) { opts.gait = walk2(a.walkPhase || t, a.walk); opts.flip = sx ? flip : 1; }
    const hx = opts.x, hyy = opts.y - .765 * opts.s, hr = .19 * opts.s;
    // someone right by the lens who isn't what the camera looks at is a soft dark shape in front (an over-the-shoulder shoulder)
    const fg = !P.crowd && c[2] < 2.6 && L3(S3([x, h * .62, z], C.l)) > 1.1;
    return { d: c[2], person: !P.crowd && !fg, crowd: !!P.crowd, head: [hx, hyy, hr], foot: [sp[0], sp[1]], s, draw(ctx) {
      // a soft contact shadow lying on the floor, squashed by the camera's height
      const ry = cl(Math.abs(C.p[1] - y) / Math.max(1, c[2]), .12, .6);
      softShadow(ctx, opts.x + s * .05, sp[1], s * .3, s * .3 * ry, .38);
      if (fg) { ctx.save(); ctx.filter = `blur(${Math.round(cl(26 - c[2] * 10, 8, 22))}px) brightness(.55) saturate(.6)`; drawStick(ctx, Object.assign(opts, { shadow: false })); ctx.restore(); }
      else drawStick(ctx, Object.assign(opts, { shadow: false }));
      if (a.bubble && a.bubble.text) { const m = ctx.getTransform(), X = hx + flip * hr * 1.1, Y = hyy - hr * 1.3; BUBBLES.push([m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f, a.bubble, t, hr * Math.hypot(m.a, m.b)]); }
    } };
  }
  const walk2 = (ph, sp) => (typeof walk === 'function' ? window.walk : null) ? window.walk(ph * 1.5, { speed: 8.5 * cl(sp, .6, 1.8) }) : null;
  const BUBBLES = [];
  function speech(ctx, x, y, b, t, hr) {
    const sz = cl(hr * .5, 34, 60), shout = b.kind === 'shout'; ctx.save(); ctx.font = `700 ${sz}px Poppins`; const w = Math.min(760, ctx.measureText(b.text).width + sz * 1.2), hh = sz * 1.7;
    let bx = cl(x - w * .2, 30, 1050 - w), by = cl(y - hh, 150, 1150); y = Math.max(y, by + hh + 20);
    if (shout) { burst(ctx, bx + w / 2, by + hh / 2, w * .62, 14, '#fff', 3, .82); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
    else { rrect(ctx, bx, by, w, hh, hh * .45); fillStroke(ctx, '#fff', 6); ctx.beginPath(); ctx.moveTo(bx + w * .25, by + hh - 3); ctx.lineTo(x, y + hr * .4); ctx.lineTo(bx + w * .42, by + hh - 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); }
    text(ctx, b.text, bx + w / 2, by + hh / 2 + 2, sz, INK, INK, 0, 'Poppins', 700); ctx.restore();
  }

  // ---- props: 3D boxes for furniture, drawn pictures for signs, Blender sprites (web/models) for models ----
  const SPR = window.SPRITES || {}, IMG = {}; let pending = 0;
  window.BRAND_READY = new Promise(res => { const names = Object.keys(SPR); if (!names.length) return res(); for (const n of names) for (let i = 0; i < (SPR[n].views || 8); i++) { pending++; const im = new Image(); im.onload = im.onerror = () => { if (--pending === 0) res(); }; im.src = `models/${n}_${i}.png`; (IMG[n] = IMG[n] || [])[i] = im; } });
  function spriteEnt(C, name, pos, o) {
    const m = SPR[name], ims = IMG[name]; if (!m || !ims) return null;
    const sc = (o.scale || 1), c = C.cs(pos); if (c[2] < .5) return null;
    return { d: c[2] + (m.d || 2) * sc * .3, draw(ctx) {
      const yaw = Math.atan2(C.p[0] - pos[0], C.p[2] - pos[2]) - (o.rot || o.ry || 0), n = m.views || 8, i = ((Math.round(yaw / TAU * n) % n) + n) % n, im = ims[i]; if (!im || !im.width) return;
      const v = m.view[i], s = C.sc(c), k = C.F / c[2] * sc / v.ppm;
      softShadow(ctx, s[0], s[1], (m.w || 3) * sc * C.F / c[2] * .55, (m.w || 3) * sc * C.F / c[2] * .55 * cl(Math.abs(C.p[1]) / c[2], .1, .6), .4);
      ctx.drawImage(im, s[0] - v.ax * k, s[1] - v.ay * k, im.width * k, im.height * k);
    } };
  }
  function billboardEnt(C, pos, hM, nativeH, fn, o = {}) {   // a kit drawing standing in the world, hM metres tall
    const c = C.cs(pos); if (c[2] < .4) return null; const s = C.sc(c), k = hM * C.F / c[2] / nativeH; if (k * nativeH < 3) return null;
    return { d: c[2] + (o.back || 0), far: o.far, draw(ctx) { ctx.save(); ctx.translate(s[0], s[1]); ctx.scale(k * (o.flip || 1), k); fn(ctx); ctx.restore(); } };
  }
  function propEnts(C, list, t, set, fog) {
    const out = [];
    list.forEach(([name, pos, o = {}], i) => {
      const [x, y, z] = pos, ry = o.ry || o.rot || 0, tint = col(o.color), dist = L3(S3(pos, C.p)), k = `${set.name}:${i}`;
      const B = (w, h, d, colr, deco, oo) => { const c = C.cs([x, y + h / 2, z]); if (c[2] < -Math.max(w, d)) return; out.push({ d: c[2], draw(ctx) { if (o.contact !== false && y < .05) { const s = C.pr([x, 0, z]); if (s) softShadow(ctx, s[0], s[1], w * C.F / Math.max(.5, C.cs([x, 0, z])[2]) * .62, w * C.F / Math.max(.5, C.cs([x, 0, z])[2]) * .62 * cl(Math.abs(C.p[1]) / Math.max(1, dist), .1, .6), .36); } box(ctx, C, x, y, z, w, h, d, ry, colr, deco, oo); } }); };
      const PIC = (w, h, yc, draw, frameCol) => { const cs = Math.cos(ry), sn = Math.sin(ry), P = (dx, dy) => [x + dx * cs, yc + dy, z - dx * sn + .03]; const c = C.cs([x, yc, z]); if (c[2] < .3) return;
        out.push({ d: c[2] - .02, draw(ctx) { const q = [P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)]; if (frameCol) poly(ctx, C, [P(-w / 2 - .08, -h / 2 - .08), P(w / 2 + .08, -h / 2 - .08), P(w / 2 + .08, h / 2 + .08), P(-w / 2 - .08, h / 2 + .08)], frameCol); picture(ctx, C, q, draw, t, k, Math.round(cl(w * 260, 200, 720))); } }); };
      switch (name) {
        case 'crate': B(.9, .9, .9, tint || '#b07a45', (f, at) => { if (f === 'top') return; ctx2(at, (c2, a) => { c2.beginPath(); for (const v of [.33, .66]) { const p = C.pr(a(0, v)), q = C.pr(a(1, v)); if (p && q) { c2.moveTo(p[0], p[1]); c2.lineTo(q[0], q[1]); } } c2.strokeStyle = 'rgba(60,30,10,.5)'; c2.lineWidth = 2; c2.stroke(); }); }); break;
        case 'barrel': { const e = billboardEnt(C, pos, 1.15, 166, c2 => drawBarrel(c2, 0, 0, 1, 0)); e && out.push(e); break; }
        case 'shelf': case 'books': case 'cabinet': {
          const sh = name === 'shelf', w = sh ? 1.8 : name === 'books' ? .5 : .9, h = sh ? 2.3 : name === 'books' ? .3 : 1.5, d = sh ? .45 : .6;
          B(w, h, d, tint || (name === 'cabinet' ? '#7a7f86' : '#7a4a28'), (f, at) => { if (f !== 'front') return; ctx2(at, (c2, a) => {
            if (name === 'cabinet') { for (const v of [.33, .66]) { const p = C.pr(a(.05, v)), q = C.pr(a(.95, v)); if (p && q) line(c2, p[0], p[1], q[0], q[1], 2, 'rgba(20,20,20,.5)'); } return; }
            const rows = sh ? 4 : 1; for (let r = 0; r < rows; r++) { let u = .06; let j = 0; while (u < .9) { const bw = .05 + hash(i * 50 + r * 9 + j, 4) * .07, bh = .55 + hash(i * 50 + r * 9 + j, 5) * .35;
              const v0 = (r + .08) / rows, v1 = (r + .08 + bh * .8) / rows; const q = [a(u, v0), a(u + bw, v0), a(u + bw, v1), a(u, v1)]; poly(c2, C, q, ['#b5232f', '#2f5d8a', '#e2b64a', '#3a6a3a', '#f4ead0', '#6a3a7a'][(r * 3 + j) % 6], 'rgba(20,10,10,.4)', 1); u += bw + .01; j++; } } }); }); break; }
        case 'frame': PIC(o.w || 1.1, o.h || .8, y || 2.6, o.draw || ((g, w, h) => { g.fillStyle = '#6a8a7a'; g.fillRect(0, 0, w, h); }), '#5a3a20'); break;
        case 'billboard': { const w = o.w || 4.2, h = o.h || 3; const c = C.cs([x, 2, z]); if (c[2] > .3) out.push({ d: c[2] + .3, draw(ctx) { for (const dx of [-w * .35, w * .35]) { ctx.beginPath(); seg3(ctx, C, [x + dx, 0, z - .05], [x + dx, 1.6, z - .05]); ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = Math.max(2, .12 * C.F / c[2]); ctx.stroke(); } } }); PIC(w, h, 1.6 + h / 2, o.draw || ((g, w2, h2) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, w2, h2); }), '#2a2420'); break; }
        case 'sign': { const txt = o.text || ''; const c = C.cs([x, 1, z]); if (c[2] > .3) out.push({ d: c[2] + .05, draw(ctx) { ctx.beginPath(); seg3(ctx, C, [x, 0, z], [x, 1.3, z]); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = Math.max(2, .1 * C.F / c[2]); ctx.stroke(); } });
          PIC(Math.max(1.2, txt.length * .14), .6, 1.55, (g, w, h) => { g.fillStyle = col(o.bg) || '#f4ead0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2420'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = col(o.color) || '#2a2420'; let fs = h * .5; g.font = `${fs}px "Archivo Black", Poppins`; while (g.measureText(txt).width > w * .86) g.font = `${fs *= .9}px "Archivo Black", Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * .54); }); break; }
        case 'table': { B(1.6, .07, .9, tint || '#8a5a34', null); const c = C.cs([x, .4, z]); if (c[2] > .3) out.push({ d: c[2] + .2, draw(ctx) { ctx.beginPath(); for (const [dx, dz] of [[-.7, -.38], [.7, -.38], [-.7, .38], [.7, .38]]) seg3(ctx, C, [x + dx, 0, z + dz], [x + dx, .75, z + dz]); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = Math.max(2, .07 * C.F / c[2]); ctx.stroke(); } }); out[out.length - 2].d = c[2] - .1; out[out.length - 2].draw = (draw0 => ctx => draw0(ctx))(out[out.length - 2].draw); box2(out, C, x, .75, z, 1.6, .07, .9, ry, tint || '#8a5a34'); break; }
        case 'counter': B(2.6, 1.05, .8, tint || '#7a4a2a', null, { top: '#d8ccb0' }); break;
        case 'labbench': B(2.2, .95, .85, '#e8e8e0', null, { top: '#2a2a30' }); for (let j = 0; j < 3; j++) { const e = billboardEnt(C, [x - .6 + j * .55, .95, z], .32, 100, c2 => { c2.beginPath(); c2.moveTo(-20, -100); c2.lineTo(20, -100); c2.lineTo(34, 0); c2.lineTo(-34, 0); c2.closePath(); c2.fillStyle = ['rgba(120,220,160,.8)', 'rgba(120,180,255,.8)', 'rgba(255,160,200,.8)'][j]; c2.fill(); c2.lineWidth = 6; c2.strokeStyle = INK; c2.stroke(); }, { back: -.5 }); e && out.push(e); } break;
        case 'officedesk': case 'hostdesk': case 'desk': B(name === 'hostdesk' ? 2.6 : 1.8, .78, .85, tint || '#6a4228', (f, at) => { if (f !== 'front') return; ctx2(at, (c2, a) => { for (const u of [.12, .88]) { const p = C.pr(a(u, .55)); if (p) { circle(c2, p[0], p[1], 4); c2.fillStyle = '#e2b64a'; c2.fill(); } } }); }, { top: '#4a2e1c' }); break;
        case 'stool': B(.45, .72, .45, tint || '#c8402e', null, { top: '#e0392f' }); break;
        case 'chair': B(.55, .48, .55, tint || '#6a4228'); B(.55, .5, .08, tint || '#6a4228'); out[out.length - 1].d += .2; break;
        case 'papers': B(.45, .06, .32, '#f4f0e6', null, { top: '#ffffff' }); break;
        case 'computer': B(.42, .38, .4, '#d8d0b8', (f, at) => { if (f !== 'front') return; poly(ctxRef.c, C, [at(.12, .2), at(.88, .2), at(.88, .85), at(.12, .85)], '#2a6a5a'); }); break;
        case 'screen': PIC(o.w || 2, o.h || 1.2, y || 1.8, o.draw || ((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a4a8a'); gr.addColorStop(1, '#6ab0e0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), '#1a1a1e'); break;
        case 'chalkboard': PIC(2.6, 1.4, 2.1, (g, w, h) => { g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(w * .1, h * (.2 + j * .15)); for (let u = .1; u < .8; u += .05) g.lineTo(w * u, h * (.2 + j * .15) + Math.sin(u * 40 + j) * 6); g.stroke(); } }, '#7a5a3a'); break;
        case 'bottle': { const e = billboardEnt(C, pos, .35, 100, c2 => { rrect(c2, -14, -70, 28, 70, 8); fillStroke(c2, tint || '#2a7a4a', 5); rrect(c2, -6, -100, 12, 32, 4); fillStroke(c2, tint || '#2a7a4a', 5); }); e && out.push(e); break; }
        case 'candle': { const e = billboardEnt(C, pos, .3, 100, c2 => { rrect(c2, -10, -70, 20, 70, 4); fillStroke(c2, '#f4ead0', 4); c2.save(); c2.globalCompositeOperation = 'lighter'; const g = c2.createRadialGradient(0, -90, 0, 0, -90, 90); g.addColorStop(0, 'rgba(255,200,100,.8)'); g.addColorStop(1, 'rgba(255,200,100,0)'); c2.fillStyle = g; c2.fillRect(-90, -180, 180, 180); c2.restore(); }); e && out.push(e); break; }
        case 'radio': B(.5, .32, .25, '#7a4a2a', (f, at) => { if (f !== 'front') return; const p = C.pr(at(.3, .5)); if (p) { circle(ctxRef.c, p[0], p[1], 6); ctxRef.c.fillStyle = '#e8d8b0'; ctxRef.c.fill(); } }); break;
        case 'plant': case 'flowerpot': case 'bush': case 'pine': case 'tree': case 'xmastree': {
          if (name === 'tree' || name === 'pine' || name === 'xmastree') { const hM = o.h || (name === 'xmastree' ? 2.4 : 5.5); const e = billboardEnt(C, pos, hM, 570, c2 => name === 'tree' ? drawTree(c2, 0, 0, 1, t, { seed: i + 1 }) : pine(c2, name === 'xmastree', t)); e && out.push(e); }
          else { const e = billboardEnt(C, pos, name === 'bush' ? 1.1 : .9, 100, c2 => { if (name !== 'bush') { c2.beginPath(); c2.moveTo(-26, -40); c2.lineTo(26, -40); c2.lineTo(20, 0); c2.lineTo(-20, 0); c2.closePath(); c2.fillStyle = '#b5603a'; c2.fill(); c2.lineWidth = 4; c2.strokeStyle = INK; c2.stroke(); }
            for (let j = 0; j < 6; j++) { c2.beginPath(); c2.ellipse((j - 2.5) * 12, name === 'bush' ? -40 - (j % 2) * 18 : -62 - (j % 3) * 10, name === 'bush' ? 36 : 18, name === 'bush' ? 30 : 26, (j - 2.5) * .3, 0, TAU); c2.fillStyle = j % 2 ? '#3f8a3a' : '#4fa04a'; c2.fill(); }
            if (name === 'flowerpot') for (let j = 0; j < 3; j++) { circle(c2, (j - 1) * 18, -90 + (j % 2) * 8, 9); c2.fillStyle = ['#e0392f', '#ffd23a', '#e85ac8'][j]; c2.fill(); } }); e && out.push(e); }
          break; }
        case 'fence': { const len = o.w || 6; const c = C.cs(pos); if (c[2] > -len) out.push({ d: c[2], draw(ctx) { ctx.beginPath(); for (let u = 0; u <= len; u += 1.2) seg3(ctx, C, [x + u - len / 2, 0, z], [x + u - len / 2, 1.1, z]); for (const yy of [.45, .9]) seg3(ctx, C, [x - len / 2, yy, z], [x + len / 2, yy, z]); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = Math.max(2, .1 * C.F / Math.max(1, c[2])); ctx.stroke(); } }); break; }
        case 'stones': case 'sandbags': { const e = billboardEnt(C, pos, .7, 100, c2 => { for (let j = 0; j < 5; j++) { c2.beginPath(); c2.ellipse((j - 2) * 30, -20 - (j % 2) * 28, 34, 22, 0, 0, TAU); c2.fillStyle = name === 'stones' ? ['#9a96a0', '#8a8690', '#aaa6ae'][j % 3] : '#c8b088'; c2.fill(); c2.lineWidth = 4; c2.strokeStyle = INK; c2.stroke(); } }); e && out.push(e); break; }
        case 'lamppost': { const e = billboardEnt(C, pos, 4.4, 688, c2 => drawStreetLamp(c2, 0, 0, 620, 0)); e && out.push(e); break; }
        case 'rug': { const c = C.cs(pos); out.push({ d: 999 - .1, floor: true, draw(ctx) { poly(ctx, C, [[x - 1.6, .004, z + 1], [x + 1.6, .004, z + 1], [x + 1.6, .004, z - 1], [x - 1.6, .004, z - 1]], tint || '#8e2a30', '#e2b64a', 4); } }); break; }
        case 'neon': PIC(o.w || 2, .6, y || 3, (g, w, h) => { g.fillStyle = '#1a1020'; g.fillRect(0, 0, w, h); g.shadowColor = '#ff5ac8'; g.shadowBlur = 18; g.fillStyle = '#ffb0e8'; g.font = `${h * .5}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text || 'OPEN', w / 2, h / 2); }); break;
        case 'sofa': B(2.2, .5, .9, tint || '#2f5d8a'); B(2.2, .5, .22, tint || '#2f5d8a'); break;
        case 'fireplace': B(1.8, 1.4, .5, '#8a4a32', (f, at) => { if (f !== 'front') return; const q = [at(.25, 0), at(.75, 0), at(.75, .6), at(.25, .6)]; poly(ctxRef.c, C, q, '#1a0a08'); const p = C.pr(at(.5, .2)); if (p) { ctxRef.c.save(); ctxRef.c.globalCompositeOperation = 'lighter'; const g = ctxRef.c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 160); g.addColorStop(0, `rgba(255,160,60,${.7 + .2 * Math.sin(t * 13)})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctxRef.c.fillStyle = g; ctxRef.c.fillRect(p[0] - 160, p[1] - 160, 320, 320); ctxRef.c.restore(); } }); break;
        case 'phone': B(.25, .1, .2, '#1d1d1d'); break;
        case 'model': { const e = spriteEnt(C, o.name, pos, o) || modelStandIn(C, o.name, pos, o, t, i); if (e) Array.isArray(e) ? out.push(...e) : out.push(e); break; }
        default: B(.7, .7, .7, tint || '#9a7a5a');
      }
    });
    return out;
  }
  // a tiny helper: decorations are drawn with the context the box is drawn with
  const ctxRef = { c: null };
  function ctx2(at, fn) { fn(ctxRef.c, at); }
  function box2(out, C, x, y, z, w, h, d, ry, c) { /* (table top drawn after its legs) */ const e = out[out.length - 2]; const c0 = C.cs([x, y, z]); e.d = c0[2] - .05; e.draw = ctx => box(ctx, C, x, y, z, w, h, d, ry, c, null, { top: shade(c, .1) }); }
  function pine(c2, lights, t) { for (let j = 0; j < 4; j++) { const w = 200 - j * 40, y0 = -80 - j * 110; c2.beginPath(); c2.moveTo(-w, y0 + 60); c2.lineTo(0, y0 - 140); c2.lineTo(w, y0 + 60); c2.closePath(); c2.fillStyle = j % 2 ? '#2f6a3a' : '#3a7a44'; c2.fill(); c2.lineWidth = 8; c2.strokeStyle = INK; c2.stroke(); }
    rrect(c2, -26, -80, 52, 80, 6); fillStroke(c2, '#6e4a30', 8); if (lights) for (let j = 0; j < 14; j++) { circle(c2, (hash(j, 1) - .5) * 260 * (1 - hash(j, 2) * .6), -100 - hash(j, 2) * 380, 12); c2.fillStyle = ['#ffd23a', '#e0392f', '#5ab0ff'][j % 3]; c2.globalAlpha = .6 + .4 * Math.sin(t * 5 + j); c2.fill(); c2.globalAlpha = 1; } }
  // models with no Blender picture yet: drawn stand-ins of the same size
  function modelStandIn(C, name, pos, o, t, i) {
    const sc = o.scale || 1, [x, y, z] = pos;
    switch (name) {
      case 'car_1920s': return billboardEnt(C, pos, 1.9 * sc, 298, c2 => drawCar(c2, 0, 0, 1, t, { kind: 'old', col: '#7a1d1d' }));
      case 'factory': { const out = []; const c = C.cs([x, 4, z]); if (c[2] < -10) return null; out.push({ d: c[2], far: true, draw(ctx) { box(ctx, C, x, 0, z, 16 * sc, 7 * sc, 9 * sc, o.rot || 0, '#a5583e', (f, at) => { if (f !== 'front') return; for (let j = 0; j < 7; j++) poly(ctx, C, [at(.06 + j * .13, .35), at(.13 + j * .13, .35), at(.13 + j * .13, .75), at(.06 + j * .13, .75)], 'rgba(255,220,150,.8)'); });
        for (let j = 0; j < 3; j++) box(ctx, C, x - 5 * sc + j * 5 * sc, 7 * sc, z - 2 * sc, .9 * sc, 5 * sc, .9 * sc, 0, '#7a3a2a'); for (let j = 0; j < 3; j++) for (let p2 = 0; p2 < 4; p2++) { const s = C.pr([x - 5 * sc + j * 5 * sc, 12.2 * sc + p2 * 1.2 + ((t * .8 + p2 * .3) % 1.2), z - 2 * sc]); if (s) { const r = 900 * sc / Math.max(1, c[2]) * (1 + p2 * .3); ctx.globalAlpha = .55 - p2 * .1; puff(ctx, s[0] + p2 * r * .3, s[1], r, t, '#e8e4dc', j * 4 + p2); ctx.globalAlpha = 1; } } } }); return out; }
      case 'conveyor': { const c = C.cs([x, .8, z]); if (c[2] < -4) return null; return { d: c[2], draw(ctx) { box(ctx, C, x, 0, z, 6 * sc, .85 * sc, 1.1 * sc, o.rot || 0, '#5a6270', null, { top: '#2a2a2e' }); for (let j = 0; j < 4; j++) { const u = ((t * .35 + j / 4) % 1) * 5.4 - 2.7; box(ctx, C, x + u * sc, .85 * sc, z, .55 * sc, .45 * sc, .55 * sc, 0, '#c89a5a'); } } }; }
      case 'stone_bridge': return billboardEnt(C, pos, 5 * sc, 300, c2 => { c2.beginPath(); c2.moveTo(-700, 0); c2.lineTo(-700, -300); c2.lineTo(700, -300); c2.lineTo(700, 0); c2.lineTo(380, 0); c2.quadraticCurveTo(0, -460, -380, 0); c2.closePath(); c2.fillStyle = '#9a948a'; c2.fill(); c2.lineWidth = 10; c2.strokeStyle = INK; c2.stroke(); c2.beginPath(); for (let yy = -60; yy > -300; yy -= 60) { c2.moveTo(-700, yy); c2.lineTo(700, yy); } c2.strokeStyle = 'rgba(40,30,20,.3)'; c2.lineWidth = 4; c2.stroke(); }, { far: true });
      case 'warship': return billboardEnt(C, pos, 8 * sc, 680, c2 => drawShip(c2, 0, 0, 1, t, { hull: '#5a6270', stripe: '#3a4048', sail: '#c8ccd2' }), { far: true });
      case 'slinky': case 'slinky_arch': return billboardEnt(C, pos, (name === 'slinky' ? .35 : .55) * sc, 100, c2 => { const arch = name === 'slinky_arch', n = 26; for (let j = 0; j < n; j++) { const u = j / (n - 1), px = arch ? (u - .5) * 220 : 0, py = arch ? -Math.sin(u * Math.PI) * 100 : -j * 3.6; c2.beginPath(); c2.ellipse(px, py, 34, 12, arch ? (u - .5) * 2.2 : 0, 0, TAU); c2.strokeStyle = j % 2 ? '#c8ccd2' : '#9aa0a8'; c2.lineWidth = 6; c2.stroke(); } });
      case 'staircase': { const n = 8, c = C.cs(pos); if (c[2] < -3) return null; return { d: c[2], draw(ctx) { for (let j = 0; j < n; j++) box(ctx, C, x, 0, z - j * .35 * sc, 1.6 * sc, (j + 1) * .25 * sc, .35 * sc, o.rot || 0, '#8a5a34', null, { top: '#b07a45' }); } }; }
      default: return billboardEnt(C, pos, 1 * sc, 100, c2 => { rrect(c2, -50, -100, 100, 100, 10); fillStroke(c2, '#9a7a5a', 6); });
    }
  }
  // the channel's running gag: the same orange cat hides somewhere in every short
  function catEnt(C, cm, t) { return billboardEnt(C, cm.pos, cm.h || .6, 100, c2 => { const tail = Math.sin(t * 3) * .4; c2.lineCap = 'round'; c2.beginPath(); c2.moveTo(30, -20); c2.quadraticCurveTo(70, -40 + tail * 30, 60, -80); c2.strokeStyle = '#e08a3a'; c2.lineWidth = 12; c2.stroke();
    c2.beginPath(); c2.ellipse(0, -30, 40, 30, 0, 0, TAU); c2.fillStyle = '#e08a3a'; c2.fill(); c2.lineWidth = 5; c2.strokeStyle = INK; c2.stroke(); circle(c2, -20, -75, 28); c2.fillStyle = '#e08a3a'; c2.fill(); c2.stroke();
    for (const s of [-1, 1]) { c2.beginPath(); c2.moveTo(-20 + s * 22, -90); c2.lineTo(-20 + s * 18, -118); c2.lineTo(-20 + s * 4, -100); c2.closePath(); c2.fill(); c2.stroke(); line(c2, -20 + s * 10, -78, -20 + s * 10, -72, 5, INK); } }, { flip: cm.flip ? -1 : 1 }); }

  // ---- traffic and walkers ----
  function trafficEnts(C, list, t) {
    const out = []; (list || []).forEach((tr, j) => { const n = tr.n || 3, a = tr.a, b = tr.b, L = L3(S3(b, a)), sp = tr.kind === 'ship' ? 2.5 : tr.kind === 'carriage' ? 4 : 9;
      for (let i = 0; i < n; i++) { const u = ((i / n + t * sp / L + hash(j, i) * .1) % 1 + 1) % 1, p = LP3(a, b, u), back = i % 2 && tr.kind !== 'ship'; const q = back ? LP3(b, a, u) : p; const pos = [q[0], 0, q[2] + (back ? 1.6 : 0)];
        const s1 = C.pr(pos), s2 = C.pr(A3(pos, M3(N3(S3(b, a)), back ? -1 : 1))); const dir = s1 && s2 ? Math.sign(s2[0] - s1[0]) || 1 : 1;
        const kind = tr.kind || 'car', colr = ['#3f7fd8', '#e0392f', '#f2b52a', '#2fb5a0', '#ececec'][(i + j) % 5];
        const e = kind === 'ship' ? billboardEnt(C, pos, 8, 680, c2 => drawShip(c2, 0, 0, 1, t, { flip: dir }), { far: true }) : kind === 'bus' ? billboardEnt(C, pos, 3.2, 300, c2 => { c2.scale(dir, 1); rrect(c2, -420, -300, 840, 260, 30); fillStroke(c2, '#f2b52a', 8); for (let w = 0; w < 6; w++) { rrect(c2, -380 + w * 125, -270, 100, 90, 10); fillStroke(c2, '#bfe0f0', 6); } for (const wx of [-260, 260]) drawWheel(c2, wx, -40, 50, t * 8 * dir); })
          : billboardEnt(C, pos, kind === 'carriage' ? 2.3 : 1.45, kind === 'carriage' ? 298 : 256, c2 => drawCar(c2, 0, 0, 1, t, { kind: kind === 'carriage' ? 'old' : 'sedan', col: kind === 'carriage' ? '#2a2420' : colr, dir }));
        e && out.push(e); } });
    return out;
  }
  function walkerPeople(list) {
    const out = []; (list || []).forEach((wk, j) => { const n = wk.n || 4, pal = ERA[wk.era] || ERA.modern; for (let i = 0; i < n; i++) { const s = j * 50 + i + 3, sp = 1.1 + hash(s, 1) * .5, L = L3(S3(wk.b, wk.a)), back = i % 2 === 1;
      out.push({ who: { jacket: pal[i % pal.length], inner: wk.era === 'modern' ? undefined : '#e8e0d0' }, pos: wk.a, h: 2.2, crowd: true, act: t => { const u = ((hash(s, 2) + t * sp / L) % 1 + 1) % 1, p = back ? LP3(wk.b, wk.a, u) : LP3(wk.a, wk.b, u); return { x: p[0], z: p[2] + (back ? -.8 : 0), walk: sp / .9, walkPhase: t * sp / 1.8, flip: back ? wk.b[0] > wk.a[0] : wk.b[0] < wk.a[0], expr: 'neutral' }; } }); } });
    return out;
  }

  // ---- one frame of a set shot ----
  const SETS = {}, LAYER = { c: null };
  function stage(ctx, C, depth, g) { applyCam(ctx, { x: 540, y: 960, z: 1, r: 0 }, depth); ctx.translate(540, 960); ctx.rotate(C.roll); ctx.translate(-540 + g[0], -960 + g[1]); }
  function drawSet(ctx, setName, q, t, opts = {}) {
    const set = SETS[setName]; if (!set) { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); return { faces: [] }; }
    const o = set.o; let C = makeCam(q); ctxRef.c = ctx;
    // stick figure heads are big: when the camera comes so close that the main face would fill the frame, widen the lens
    // just enough to keep the whole head in the picture (the move itself, a crash or a push, still plays)
    let big = 0; for (const P of o.people || []) { const a = (P.act ? P.act(t) : null) || {}; if (a.hide) continue; const x = a.x ?? P.pos[0], z = a.z ?? P.pos[2], h = (P.h || 2.4) * (a.scale || 1);
      const c = C.cs([x, P.pos[1] || 0, z]); if (c[2] < .45 || (c[2] < 2.6 && L3(S3([x, h * .62, z], C.l)) > 1.1)) continue; if (Math.abs(C.sc(c)[0] - 540) > 600) continue; big = Math.max(big, .19 * h * C.F / c[2] / .97); }
    if (big > 255) C = makeCam({ ...q, fov: 2 * Math.atan(Math.tan((q.fov || 42) * Math.PI / 360) * big / 255) / D2R });
    // gather everything that stands in the scene
    let env = null; const ents = [];
    const people = [...(o.people || []), ...(o.crowds || []).flatMap(crowdPeople), ...walkerPeople(o.walkers)];
    people.forEach((P, i) => { const e = personEnt(C, P, t, i + 1 + strHash(setName) % 7); e && ents.push(e); });
    const pe = ents.filter(e => e.person || e.crowd);
    // keep faces whole and off the caption line: the frame turns a little towards a face that is being cut (smooth: a weighted sum)
    let gx = 0, gy = 0, wsum = 0;
    for (const e of pe) { const [hx, hy, hr] = e.head; if (hr < 22 || hr > 640) continue; const w = hr * hr * (e.person ? 3 : .2);
      const nx = hx - hr < 40 ? 40 - (hx - hr) : hx + hr > 1040 ? 1040 - (hx + hr) : 0, ny = hy - hr < 130 ? 130 - (hy - hr) : (hy + hr > 1250 && hy - hr < 1440) ? 1250 - (hy + hr) : 0;
      gx += cl(nx, -260, 260) * w; gy += cl(ny, -420, 420) * w; wsum += w; }
    const guard = opts.guard === false || !wsum ? [0, 0] : [gx / wsum, gy / wsum];
    if (opts.fx) { guard[0] += opts.fx[0]; guard[1] += opts.fx[1]; }
    // the background pass (blurred on close shots: depth of field), then everything in front of the focus, sharp
    const focus = C.dist, blur = cl(2.4 / Math.max(.8, focus) * 3.2 - .6, 0, 4.5) * (opts.dof ?? 1);
    const bgc = LAYER.c || (LAYER.c = document.createElement('canvas')); bgc.width = W; bgc.height = H; const bg = bgc.getContext('2d'); ctxRef.c = bg;
    stage(bg, C, .7, guard);
    if (set.kind === 'room') drawRoom(bg, C, o, t, ents); else { env = drawOutdoor(bg, C, o, t, set); if (o.town) ents.push(...townEnts(C, o, set, env.hy, env.fog)); }
    if (set.kind !== 'room' && o.trees) { const T = set.cache.trees || (set.cache.trees = Array.from({ length: typeof o.trees === 'number' ? o.trees : 6 }, (_, i) => { const a = hash(i, 31) * TAU; let r = 7 + hash(i, 32) * 16; const p = [Math.sin(a) * r, 0, Math.cos(a) * r - 3]; if (Math.abs(p[0]) < 4 && p[2] > -6) p[2] = -9 - hash(i, 33) * 6; return p; }));
      T.forEach((p, i) => { const e = billboardEnt(C, p, 5 + hash(i, 34) * 2.5, 570, c2 => drawTree(c2, 0, 0, 1, t, { seed: i + 2 }), { far: true }); e && ents.push(e); }); }
    ents.push(...propEnts(C, o.props || [], t, set, env && env.fog), ...trafficEnts(C, o.traffic, t));
    if (set.cameo) { const e = catEnt(C, set.cameo, t); e && ents.push(e); }
    if (o.smoke) for (const [sx, sy, sz] of o.smoke) for (let p2 = 0; p2 < 5; p2++) { const k = (t * .25 + p2 / 5) % 1, e = billboardEnt(C, [sx + k * 2, sy + k * 8, sz], 3 + k * 4, 100, c2 => { c2.globalAlpha = .5 * (1 - k); puff(c2, 0, -50, 50, t, '#e8e4dc', p2); }, { far: true }); e && ents.push(e); }
    const floors = ents.filter(e => e.floor), rest = ents.filter(e => !e.floor).sort((a, b) => b.d - a.d);
    for (const e of floors) e.draw(bg);
    const cut = focus * 1.7 + 1.5;
    for (const e of rest) if (e.d > cut || e.far) { ctxRef.c = bg; e.draw(bg); }
    // haze over the far pass, strongest at the horizon
    if (env) { bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalCompositeOperation = 'source-atop'; const hz = bg.createLinearGradient(0, env.hy - 500, 0, env.hy + 300); const f = rgbA(env.fog); hz.addColorStop(0, `rgba(${f},0)`); hz.addColorStop(.75, `rgba(${f},.28)`); hz.addColorStop(1, `rgba(${f},.08)`); bg.fillStyle = hz; bg.fillRect(0, 0, W, H); bg.restore(); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (blur > .7) ctx.filter = `blur(${blur.toFixed(1)}px)`; ctx.drawImage(bgc, 0, 0); ctx.filter = 'none'; ctx.restore();
    ctxRef.c = ctx; stage(ctx, C, 1, guard);
    BUBBLES.length = 0; for (const e of rest) if (!(e.d > cut || e.far)) e.draw(ctx);
    // the set's own colour grade, and weather
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const gr = o.grade; if (gr && gr[1]) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = cl(gr[1] * 2.2, 0, .6); ctx.fillStyle = col(gr[0]); ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (o.weather === 'mist') { const m = ctx.createLinearGradient(0, 600, 0, 1500); m.addColorStop(0, 'rgba(230,235,240,0)'); m.addColorStop(.5, 'rgba(230,235,240,.35)'); m.addColorStop(1, 'rgba(230,235,240,.1)'); ctx.fillStyle = m; ctx.fillRect(0, 0, W, H); }
    if (o.weather === 'leaves') for (let i = 0; i < 18; i++) { const x = (hash(i, 1) * 1300 + t * 60 * (1 + hash(i, 2))) % 1300 - 100, y = (hash(i, 3) * 2100 + t * 140 * (1 + hash(i, 4))) % 2100 - 100; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = ['#d8822a', '#c8402e', '#e2b64a'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 16, 8, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (o.weather === 'snow' || o.window === 'snownight' && set.kind !== 'room') drawSnow(ctx, t, .6);
    if (o.birds && set.kind !== 'room') drawFlock(ctx, -300 + ((t * 40) % 1500), 260 + 60 * Math.sin(t * .3), t, 5, 16, 0);
    for (const [x, y, b, tt, hr] of BUBBLES) speech(ctx, x, y, b, tt, hr);
    ctx.restore();
    return { faces: pe.filter(e => e.person).map(e => [e.head[0] + guard[0], e.head[1] + guard[1], e.head[2]]), C };
  }

  // ---- the overlays the 2.5D studio puts on top (hook, pops, freeze cards, rehook, tags, sources, badges, stickers) ----
  let META = {}, STORY = {}, SEG = [], TEND = 0, AT = null, Wd = [];
  const HOT = '#ffd23a';
  function drawOverlays(ctx, t, sh) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (META.hook && t < (META.hookDur ?? 1.6)) { const k = clamp(t / .18), out = clamp((t - (META.hookDur ?? 1.6) + .2) / .2); ctx.save(); ctx.translate(540, 360); ctx.rotate(-.035); ctx.scale(backOut(k) * (1 - out * .2), backOut(k) * (1 - out * .2)); ctx.globalAlpha = 1 - out;
      wrapText(ctx, META.hook, 0, 0, 96, 900, '#fff', HOT); ctx.restore(); }
    if (META.series && t < 2.6) badge(ctx, META.series, 70, HOT, t);
    if (META.part && (t < 2.6 || t > TEND - 1.6)) badge(ctx, 'PART ' + META.part, META.series ? 132 : 70, '#fdf6e8', t < 2.6 ? t : t - (TEND - 1.6));
    for (const [w, txt, d] of STORY.pops) if (t >= w && t < w + d) { const u = t - w; popText(ctx, txt, 540, 560, 150, u, 0, { out: d - .2, col: HOT, rot: -.04, box: null }); }
    if (STORY.rehook && t >= STORY.rehook[0] && t < STORY.rehook[0] + 1.2) { const u = t - STORY.rehook[0], k = backOut(clamp(u / .2)); ctx.save(); ctx.translate(540, 520); ctx.rotate(-.06); ctx.scale(k, k);
      rrect(ctx, -470, -80, 940, 160, 24); fillStroke(ctx, '#e0392f', 8); text(ctx, STORY.rehook[1], 0, 6, 92, '#fff', INK, 14, 'Poppins', 700); ctx.restore(); }
    for (const [s, e, name, sub] of STORY.tags) if (t > s && t < e) { const u = t - s, k = easeOut(clamp(u / .25)) * (1 - easeIn(clamp((t - e + .25) / .25))); ctx.save(); ctx.translate(lp(-500, 60, k), 250);
      rrect(ctx, 0, 0, 640, 130, 18); fillStroke(ctx, '#fdf6e8', 6); ctx.font = '700 54px Poppins'; ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.fillText(name, 30, 64); ctx.font = '700 34px Poppins'; ctx.fillStyle = '#b5232f'; ctx.fillText(sub || '', 30, 108); ctx.restore(); }
    for (const [w, txt, d] of STORY.sources) if (t > w && t < w + d) { ctx.save(); ctx.globalAlpha = clamp((t - w) / .2) * clamp((w + d - t) / .3); ctx.font = '700 30px Poppins'; const tw = ctx.measureText('Source: ' + txt).width; rrect(ctx, 40, 1560, tw + 40, 54, 14); ctx.fillStyle = 'rgba(15,12,18,.6)'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('Source: ' + txt, 60, 1597); ctx.restore(); }
    if (STORY.wait && t > STORY.wait[0] && t < STORY.wait[1]) { const k = (t - STORY.wait[0]) / (STORY.wait[1] - STORY.wait[0]); ctx.save(); ctx.translate(1040, 250); rrect(ctx, -420, 0, 420, 110, 20); fillStroke(ctx, '#111', 6); ctx.font = '700 40px Poppins'; ctx.textAlign = 'center'; ctx.fillStyle = HOT; ctx.fillText(STORY.wait[2], -210, 60); ctx.fillStyle = HOT; ctx.fillRect(-400, 82, 380 * (1 - k), 12); ctx.restore(); }
    if (sh && sh.place && t - sh.t < 1.6) { const u = t - sh.t, k = backOut(clamp(u / .25)) * (1 - easeIn(clamp((u - 1.3) / .3))); ctx.save(); ctx.translate(540, 300); ctx.scale(k, k); rrect(ctx, -330, -70, 660, 140, 16); fillStroke(ctx, '#fdf6e8', 6);
      text(ctx, sh.place.filter(Boolean).join(' · '), 0, 6, 62, INK, INK, 0, 'Poppins', 700); ctx.restore(); }
    for (const [w, kind, d] of STORY.fx) if (t >= w && t < w + d && !/^(shake|punch|zoom)$/.test(kind)) { try { GFX.overlayFx(ctx, W, H, kind, t - w, 1.4, !!(sh && sh.graphic)); } catch (e) { } }
    const fr = STORY.freeze.find(([w, , , d]) => t >= w && t < w + d); if (fr) { const u = t - fr[0], k = backOut(clamp(u / .2)); ctx.save(); ctx.translate(540, 1050); ctx.rotate(-.04); ctx.scale(k, k);
      rrect(ctx, -440, -110, 880, 220, 24); fillStroke(ctx, '#fdf6e8', 8); let fs = 78; ctx.font = `700 ${fs}px Poppins`; while (ctx.measureText(fr[1]).width > 800) ctx.font = `700 ${fs *= .92}px Poppins`; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(fr[1], 0, -6); ctx.font = '700 44px Poppins'; ctx.fillStyle = '#b5232f'; ctx.fillText(fr[2] || '', 0, 64); ctx.restore(); }
    if (META.question && t > TEND - 2.2) { const u = t - (TEND - 2.2), k = backOut(clamp(u / .25)); ctx.save(); ctx.translate(540, 330); ctx.scale(k, k); wrapText(ctx, META.question, 0, 0, 62, 900, '#fff', null, true); ctx.restore(); }
    ctx.restore();
  }
  function badge(ctx, s, y, c, u) { const k = easeOut(clamp(u / .25)); ctx.save(); ctx.globalAlpha = k; ctx.font = '700 40px Poppins'; const w = ctx.measureText(s).width + 44; rrect(ctx, 40 - (1 - k) * 60, y, w, 56, 14); fillStroke(ctx, c, 5); ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(s, 62 - (1 - k) * 60, y + 42); ctx.restore(); }
  function wrapText(ctx, s, x, y, size, maxW, fill, hot, box) {
    ctx.font = `700 ${size}px Poppins`; const words = String(s).split(/\s+/), lines = []; let cur = '';
    for (const w of words) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur);
    const lh = size * 1.12, y0 = y - (lines.length - 1) * lh / 2;
    if (box) { const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 60; rrect(ctx, x - bw / 2, y0 - lh * .8, bw, lh * lines.length + lh * .5, 24); ctx.fillStyle = 'rgba(15,12,18,.72)'; ctx.fill(); }
    lines.forEach((l, i) => text(ctx, l, x, y0 + i * lh, size, hot && i === lines.length - 1 && lines.length > 1 ? hot : fill, INK, box ? 0 : size * .2, 'Poppins', 700));
  }

  // ---- shots ----
  const PQ = a => ({ p: a[0], l: a[1], fov: a[2] ?? 42, roll: a[3] ?? 0 });
  const mixQ = (a, b, k) => ({ p: LP3(a.p, b.p, k), l: LP3(a.l, b.l, k), fov: lp(a.fov, b.fov, k), roll: lp(a.roll, b.roll, k) });
  function camAt(sh, t) {
    const k = (t - sh.t) / Math.max(.1, sh.end - sh.t);
    if (sh.path) return sh.path(cl(k));
    if (sh.A) { const A = PQ(sh.A), B0 = PQ(sh.B || sh.A), sp = sh.speed ?? STORY.SPD, B = mixQ(A, B0, sp), kk = cl(k);
      const m = mixQ(A, B, sh.ease === 'out' ? 1 - (1 - kk) ** 2 : sh.ease === 'linear' ? kk : .35 * kk + .65 * smooth(kk));
      if (!sh.hold && L3(S3(A.p, B.p)) < .15 && Math.abs(A.fov - B.fov) < 1) m.fov *= 1 - .07 * smooth(kk); return m; }
    return { p: [0, 1.6, 5], l: [0, 1.2, 0], fov: 50, roll: 0 };
  }
  const TR = { whip: 'whip', scroll: 'whipUp', dissolve: 'flash', page: 'spin', zoom: 'zoom', flash: 'flash', door: 'smash', match: 'zoom', cut: 'cut' };
  const STRONG = new Set(['crash', 'drone', 'orbit', 'spin', 'fpv', 'follow', 'dollyZoom']);
  const gfxCanvas = { c: null };
  function drawShot(ctx, i, lt, t) {
    const sh = SEG[i];
    // freeze frames hold the picture (and its camera) while the name card is up
    const fr = STORY.freeze.find(([w, , , d]) => t >= w && t < w + d), tt = fr ? fr[0] : t;
    // shake / punch effects
    let fx = [0, 0], zoom = 1; for (const [w, kind, d] of STORY.fx) if (t >= w && t < w + d) { const u = t - w; const sk = GFX.FX_SHAKE(kind, u); fx[0] += sk[0]; fx[1] += sk[1]; zoom *= GFX.FX_PUNCH(kind, u); }
    if (STORY.rehook && t >= STORY.rehook[0] && t < STORY.rehook[0] + .5) zoom *= 1 + .08 * Math.sin(Math.PI * (t - STORY.rehook[0]) / .5);
    ctx.save(); if (zoom !== 1) { ctx.translate(540, 960); ctx.scale(zoom, zoom); ctx.translate(-540, -960); }
    if (sh.graphic) {
      const g = gfxCanvas.c || (gfxCanvas.c = document.createElement('canvas')); g.width = W; g.height = H; const gc = g.getContext('2d');
      try { sh.graphic(gc, W, H, tt - sh.t); } catch (e) { gc.fillStyle = '#efe2c4'; gc.fillRect(0, 0, W, H); }
      applyCam(ctx, { x: 540, y: 960, z: 1, r: 0 }, 1); ctx.translate(540 + fx[0], 960 + fx[1]); ctx.scale(1.04, 1.04); ctx.drawImage(g, -540, -960); ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else {
      const q = camAt(sh, tt);
      const r = drawSet(ctx, sh.set, q, tt, { fx, dof: sh.dof });
      if (fr) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.75)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (sh.kind && STRONG.has(sh.kind) && tt - sh.t < .35 && (sh.kind === 'crash' || sh.kind === 'fpv')) speedLines(ctx, 540, 900, tt, 1 - (tt - sh.t) / .35);
      LAST.faces = r.faces;
    }
    ctx.restore();
    drawOverlays(ctx, t, sh);
  }
  const LAST = { faces: [] };

  // ---- the entry point: shots.js calls brandReel(story) and then pushes BRAND_SHOT(i) once per shot ----
  window.brandReel = function (story) {
    const meta = story.meta || {}; META = meta;
    Wd = (window.BRAND_WORDS || []).map(w => ({ w: w.w, start: w.s ?? w.start, end: w.e ?? w.end }));
    const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
    AT = (w, n = 0, after = 0) => { let hits = Wd.filter(x => x.start >= after - .01 && norm(x.w) === norm(w)); if (!hits[n]) hits = Wd.filter(x => x.start >= after - .01 && norm(x.w).startsWith(norm(w))); if (!hits[n]) throw new Error('word not found: ' + w); return hits[n].start; };
    const tm = v => typeof v === 'string' ? AT(v) : v;
    const SPD = meta.camSpeed ?? 1.6; STORY.SPD = SPD;
    const S = { cam: makeCamPresets(SPD), G: GFX.G, INSERT: GFX.INSERT, at: AT, meta, W: Wst, V: (x, y, z) => [x, y, z], clamp: cl, smooth, TAU, variant: 'A', lang: 'en',
      talk: () => 0, eo: x => x >= 1 ? 1 : 1 - Math.pow(2, -9 * Math.max(0, x)) };
    for (const [k, f] of Object.entries(story.sets || {})) { const d = f(Wst, S) || { kind: 'outdoor', o: {} }; SETS[k] = { name: k, kind: d.kind, o: d.o || {}, cache: {} }; }
    if (meta.cameo && SETS[meta.cameo.set]) SETS[meta.cameo.set].cameo = meta.cameo;
    const lastWord = Wd.length ? Wd[Wd.length - 1].end : 10; TEND = Math.max(meta.duration || 0, lastWord + .5);
    SEG = story.shots(S).map(s => ({ ...s, t: typeof s.at === 'string' ? AT(s.at, s.n || 0, s.after || 0) - (s.lead ?? .08) : s.at }));
    SEG.forEach((s, i) => { s.end = i + 1 < SEG.length ? SEG[i + 1].t : TEND; if (s.tr && s.tr[0] === 'scroll' && (s.tr[2] || s.tr[3])) s.place = [s.tr[2], s.tr[3]]; });
    // transitions: the studio's incoming transition becomes the outgoing one of the shot before (the kit's convention)
    SEG.forEach((s, i) => { if (!i) return; const p = SEG[i - 1]; let tr = s.tr ? TR[s.tr[0]] || 'whip' : (s.set !== p.set || s.graphic || p.graphic) ? (s.graphic || p.graphic ? 'zoom' : 'whip') : 'cut'; p.trOut = tr; });
    STORY.pops = (meta.pops || []).map(([w, txt, d = 1.3]) => [tm(w), txt, d]);
    STORY.freeze = (meta.freeze || []).map(([w, n, s2, d = 1.1]) => [tm(w), n, s2, d]);
    STORY.rehook = meta.rehook ? [tm(meta.rehook[0]), meta.rehook[1]] : null;
    STORY.fx = (meta.fx || []).map(([w, k, d = 1]) => [tm(w), k, d]);
    STORY.sources = (meta.sources || []).map(([w, s2, d = 2.5]) => [tm(w), s2, d]);
    STORY.wait = meta.waitFor ? [tm(meta.waitFor[0]), tm(meta.waitFor[1]), meta.waitFor[2] || 'WAIT FOR IT'] : null;
    STORY.tags = (story.tags || []).map(([s, e, n, sub]) => [tm(s), tm(e), n, sub]);
    STORY.sfx = typeof story.sfx === 'function' ? story.sfx(S) : (story.sfx || []); STORY.music = story.music || {};
    // the Rick's clip camera: a strong 3D move already carries the shot, so those shots keep only its beat pulse and drift
    window.BRAND_SHOT = i => { const s = SEG[i]; const strong = s.path && STRONG.has(s.kind || '') || (s.path && s.path.kind && STRONG.has(s.path.kind));
      return { start: s.t, end: s.end, tr: s.trOut || 'cut', move: s.graphic ? undefined : strong ? 'hold' : undefined, focus: [540, 960], draw: (ctx, lt, t) => drawShot(ctx, i, lt, t) }; };
    SEG.forEach(s => { if (s.path) { /* spread kept the preset's kind */ } });
    window.BRAND = { SEG, SETS, STORY, META, cues, check, LAST, count: SEG.length };
  };
  // presets keep their kind on the shot (the story spreads { kind, path } into it)
  // ---- sound cues for tools/brandaudio.py (times in the reference voice's seconds) ----
  function cues() {
    const r = x => Math.round(x * 1000) / 1000;
    return { dur: r(TEND), cuts: SEG.slice(1).map(s => [r(s.t), SEG[SEG.indexOf(s) - 1].trOut || 'cut']),
      sfx: STORY.sfx.map(([w, name, g = .6, d]) => { let tt = 0; try { tt = typeof w === 'string' ? AT(w) : w; } catch (e) { return null; } return [r(tt), name, g, d ?? null]; }).filter(Boolean),
      pops: STORY.pops.map(p => r(p[0])), freeze: STORY.freeze.map(f => r(f[0])), rehook: STORY.rehook ? r(STORY.rehook[0]) : null, fx: STORY.fx.map(([w, k]) => [r(w), k]),
      music: { era: STORY.music.era || 'modern', moods: (STORY.music.moods || [[0, 'bright']]).map(([w, m]) => [r(typeof w === 'string' ? AT(w) : w), m]), hits: (STORY.music.hits || []).map(w => r(typeof w === 'string' ? AT(w) : w)) } };
  }
  // ---- a frame check: faces cut by the frame, faces under the captions, a dark or empty frame ----
  function check(t, capOn) {
    const out = []; const f = LAST.faces || [];
    for (const [x, y, r] of f) { if (r < 30) continue; if (x > 0 && x < 1080 && y > 0 && y < 1920 && (x - r * .7 < 0 || x + r * .7 > 1080 || y - r * .7 < 0 || y + r * .7 > 1920)) out.push('face cut'); if (capOn && y + r > 1290 && y - r < 1410) out.push('caption on face'); }
    return out;
  }
})();
