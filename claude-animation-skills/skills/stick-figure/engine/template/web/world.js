// ---------- world kit: city, roads, cars, nature, animals, weather ----------
// Everything is drawn in world pixels (the 1080x1920 frame before the camera). Use with applyCam(ctx, cam, depth).
const _pats = new WeakMap();
function cachedPattern(ctx, key, w, h, draw) {
  let m = _pats.get(ctx); if (!m) { m = {}; _pats.set(ctx, m); }
  if (!m[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); m[key] = ctx.createPattern(c, 'repeat'); }
  return m[key];
}
function brickPattern(ctx, col = '#b5523b', mortar = '#e3cdb3') {
  return cachedPattern(ctx, 'brick2' + col + mortar, 240, 120, (c, w, h) => {
    c.fillStyle = tone(mortar, -.2); c.fillRect(0, 0, w, h); const R = rng(9);
    const row = (y, off) => {
      for (let x = -60 + off; x < w + 60; x += 60) {
        const b = tone(col, (R() - .5) * .26), g = c.createLinearGradient(0, y + 2, 0, y + 28);
        g.addColorStop(0, tone(b, .1)); g.addColorStop(1, tone(b, -.14)); c.fillStyle = g;
        c.beginPath(); c.roundRect(x + 2.5, y + 2.5, 55, 25, 2.5); c.fill();
        c.fillStyle = 'rgba(255,240,220,.18)'; c.fillRect(x + 3, y + 3, 54, 2);
        c.fillStyle = 'rgba(20,8,8,.25)'; c.fillRect(x + 3, y + 25, 54, 2.5); c.fillRect(x + 55, y + 3, 2.5, 24);
        for (let k = 0; k < 20; k++) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.09)'; c.fillRect(x + 3 + R() * 52, y + 3 + R() * 22, 1 + R() * 2.5, 1 + R() * 2); }
        if (R() < .14) { c.fillStyle = 'rgba(30,15,10,.25)'; c.beginPath(); c.arc(x + 4 + R() * 50, y + 4 + R() * 20, 2 + R() * 3, 0, TAU); c.fill(); }
      }
    };
    for (let r = 0; r < 4; r++) row(r * 30, r % 2 ? 30 : 0);
  });
}
function fillBricks(ctx, x, y, w, h, col, mortar, scale = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = brickPattern(ctx, col, mortar); ctx.fillRect(0, 0, w / scale + 1, h / scale + 1); ctx.restore();
}
// ---------- realism kit: one soft key light from the upper left, thin soft outlines, textures, contact shadows ----------
// Backgrounds read as lit, solid 3D sets while the characters keep their bold 2D ink. Tune per reel with
// window.REAL = { line: .4, ink: 'rgba(...)' } in shots.js (line 1 brings back the old full-ink outlines).
const REAL = Object.assign({ line: .4, ink: 'rgba(24,18,30,.55)' }, (typeof window !== 'undefined' && window.REAL) || {});
function fsr(ctx, fill, lw = 6) { fillStroke(ctx, fill, lw * REAL.line, REAL.ink); }
function rgbOf(c) {
  if (c && c[0] === '#') return hex2rgb(c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c);
  const m = String(c).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
}
// tone(c, k): k > 0 lightens toward white, k < 0 darkens toward black
function tone(c, k) { const v = rgbOf(c), to = k < 0 ? 0 : 255, a = Math.abs(k); return `rgb(${v.map(x => Math.round(x + (to - x) * a)).join(',')})`; }
function rgba(c, a) { return `rgba(${rgbOf(c).join(',')},${a})`; }
function vband(ctx, x, y, w, h, c0, c1) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
function hband(ctx, x, y, w, h, c0, c1) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
function softShadow(ctx, x, y, rx, ry, a = .35) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.max(.01, ry) / Math.max(.01, rx));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(15,10,20,${a})`); g.addColorStop(.5, `rgba(15,10,20,${a * .55})`); g.addColorStop(1, 'rgba(15,10,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
}
// speckle textures (concrete, asphalt, grime, foliage) cached as repeating tiles
function noisePat(ctx, key, o = {}) {
  const size = o.size || 256;
  return cachedPattern(ctx, 'nz' + key, size, size, (c, w, h) => {
    const R = rng(o.seed || 3), n = o.n || 2600, lo = o.lo ?? 0, hi = o.hi ?? 255, a = o.a ?? .18, r0 = o.r0 ?? .6, r1 = o.r1 ?? 2.2;
    for (let i = 0; i < n; i++) { const v = lo + (hi - lo) * R() | 0, r = r0 + R() * (r1 - r0); c.fillStyle = `rgba(${v},${v},${v},${a * (.4 + R() * .6)})`; c.fillRect(R() * w, R() * h, r, r * (.6 + R() * .8)); }
  });
}
function texture(ctx, x, y, w, h, key, o = {}) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = noisePat(ctx, key, o); ctx.fillRect(x, y, w, h); ctx.restore(); }
// car-paint style gloss over a shape: sky reflection on top, a sharp horizon line, dark ground reflection below
function glossOver(ctx, shape, y0, y1, o = {}) {
  ctx.save(); shape(); ctx.clip(); const h = y1 - y0, hz = o.horizon ?? .44;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.12, 'rgba(255,255,255,.2)'); g.addColorStop(hz - .03, 'rgba(255,255,255,.06)');
  g.addColorStop(hz, 'rgba(15,15,35,.32)'); g.addColorStop(Math.min(.95, hz + .25), 'rgba(15,10,30,.12)'); g.addColorStop(1, 'rgba(8,4,16,.48)');
  ctx.fillStyle = g; ctx.fillRect(-2000, y0 - 2, 4000, h + 4);
  const lr = ctx.createLinearGradient(-300, 0, 300, 0); lr.addColorStop(0, 'rgba(255,248,225,.12)'); lr.addColorStop(1, 'rgba(10,5,25,.2)'); ctx.fillStyle = lr; ctx.fillRect(-2000, y0 - 2, 4000, h + 4);
  if (o.spec !== false) { ctx.globalCompositeOperation = 'lighter'; ellipse(ctx, o.specX ?? -40, y0 + h * .22, o.specW ?? 170, Math.max(3, h * .045)); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill(); }
  ctx.restore();
}
// glass: sky reflection at the top, the dark interior below, a soft diagonal glare
function glassFill(ctx, y0, y1, night, base) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  if (night) { g.addColorStop(0, '#3a4470'); g.addColorStop(1, '#151a30'); }
  else { g.addColorStop(0, '#e3f2fa'); g.addColorStop(.35, base || '#9ccbe0'); g.addColorStop(.62, '#4b6c82'); g.addColorStop(1, '#22303e'); }
  ctx.fillStyle = g; ctx.fill();
}
// ---------- skies ----------
function drawSkyStops(ctx, stops, y0 = -600, y1 = 1300) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c));
  ctx.fillStyle = g; ctx.fillRect(-2500, y0 - 2500, 6080, y1 - y0 + 5000);
  // atmosphere: bright haze at the horizon, a soft glow on the sun side
  const hz = stops[stops.length - 1][1], top = rgbOf(stops[0][1]), dark = top[0] + top[1] + top[2] < 240, r = y1 - y0;
  vband(ctx, -2500, y1 - r * .4, 6080, r * .4, rgba(tone(hz, .3), 0), rgba(tone(hz, .3), dark ? .2 : .55));
  ctx.fillStyle = rgba(tone(hz, .3), dark ? .2 : .55); ctx.fillRect(-2500, y1, 6080, 2500);
  const sg = ctx.createRadialGradient(-60, y0 + r * .2, 0, -60, y0 + r * .2, r * .9);
  sg.addColorStop(0, dark ? 'rgba(170,185,255,.14)' : 'rgba(255,246,220,.32)'); sg.addColorStop(1, 'rgba(255,246,220,0)');
  ctx.fillStyle = sg; ctx.fillRect(-2500, y0 - 2500, 6080, r + 5000);
}
const SKIES = {
  day: [[0, '#2e8fe6'], [.6, '#8fd0f6'], [1, '#e9f6fb']],
  golden: [[0, '#3b6fc9'], [.45, '#f6a65c'], [.8, '#ffd59a'], [1, '#fff1cf']],
  sepia: [[0, '#8fb3c9'], [.7, '#e9d6b0'], [1, '#f5ead2']],
  night: [[0, '#0b1230'], [.6, '#24306b'], [1, '#5a4a7a']],
  storm: [[0, '#3c4658'], [.7, '#77808f'], [1, '#a9aeb5']],
};
function drawStars(ctx, t, n = 60, y1 = 900, seed = 4) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * 1500 - 200, y = R() * y1 - 300, a = .4 + .6 * Math.abs(Math.sin(t * (1 + R() * 2) + i)); circle(ctx, x, y, 1.5 + R() * 2.5); ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.fill(); } }
function drawGodRays(ctx, x, y, t, a = .25, n = 9, len = 2200) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y);
  for (let i = 0; i < n; i++) { const ang = Math.PI * .25 + i / n * Math.PI * .5 + Math.sin(t * .3 + i) * .02; const w = .035 + (i % 3) * .015; const g = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len); g.addColorStop(0, `rgba(255,240,200,${a})`); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang - w) * len, Math.sin(ang - w) * len); ctx.lineTo(Math.cos(ang + w) * len, Math.sin(ang + w) * len); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawBird(ctx, x, y, s, t, ph = 0, col = INK) { const f = Math.sin(t * 9 + ph); ctx.beginPath(); ctx.moveTo(x - s, y - f * s * .5); ctx.quadraticCurveTo(x - s * .5, y - s * .35 - f * s * .2, x, y); ctx.quadraticCurveTo(x + s * .5, y - s * .35 - f * s * .2, x + s, y - f * s * .5); ctx.lineWidth = Math.max(2, s * .16); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
function drawFlock(ctx, x, y, t, n = 5, s = 22, vx = 40) { for (let i = 0; i < n; i++) drawBird(ctx, x + t * vx + i * s * 2.2, y + Math.abs(i - n / 2) * s * .9 + Math.sin(t * 2 + i) * 6, s * (1 - i * .05), t, i * 1.3); }
// ---------- city ----------
function drawSkyline(ctx, base, o = {}) {
  const R = rng(o.seed || 21), col = o.col || '#7c93b8', win = o.win || 'rgba(255,240,190,.55)', x0 = o.x0 ?? -600, x1 = o.x1 ?? 1700;
  const hmax = o.h || 520, hazeCol = o.hazeCol || tone(col, .5), lit0 = tone(col, .12), side = tone(col, -.24);
  let x = x0;
  while (x < x1) {
    const w = 70 + R() * 130, h = hmax * (.35 + R() * .75); const top = base - h, d = w * .16;
    // side face away from the light, then the lit front face
    ctx.fillStyle = side; path(ctx, [[x + w, top], [x + w + d, top + d * .3], [x + w + d, base + 4], [x + w, base + 4]]); ctx.fill();
    vband(ctx, x, top, w, h + 4, lit0, col);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, top, w, 3);
    ctx.fillStyle = col;
    if (R() < .3) { vband(ctx, x + w * .3, top - h * .12, w * .4, h * .12, lit0, col); if (R() < .5) { ctx.fillStyle = side; ctx.fillRect(x + w * .47, top - h * .32, w * .06, h * .2); } }
    if (R() < .35) { const tx = x + w * (.2 + R() * .5); ctx.fillStyle = side; ctx.fillRect(tx, top - 40, 30, 28); ctx.fillRect(tx + 2, top - 12, 3, 12); ctx.fillRect(tx + 25, top - 12, 3, 12); ctx.beginPath(); ctx.moveTo(tx - 3, top - 40); ctx.lineTo(tx + 15, top - 58); ctx.lineTo(tx + 33, top - 40); ctx.fill(); }
    if (o.windows !== false) {
      for (let wy = top + 18; wy < base - 20; wy += 34) for (let wx = x + 10; wx < x + w - 14; wx += 22) {
        if (R() < (o.lit ?? .35)) { ctx.fillStyle = win; ctx.fillRect(wx, wy, 9, 14); }
        else { ctx.fillStyle = 'rgba(20,25,45,.22)'; ctx.fillRect(wx, wy, 9, 14); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(wx, wy, 9, 4); }
      }
    }
    x += w + 4 + R() * 10;
  }
  // aerial perspective: haze thickens toward the street
  vband(ctx, x0 - 50, base - hmax * 1.15, x1 - x0 + 300, hmax * 1.15 + 6, rgba(hazeCol, 0), rgba(hazeCol, o.fog ?? .42));
}
// a facade: o = { brick, mortar, rows, cols, lit, awning:[c1,c2], sign:'DELI', signCol, fireEscape, cornice, night, door }
function drawBuilding(ctx, x, base, w, h, o = {}) {
  const top = base - h, R = rng(o.seed || (x * 7 + h) | 0), brick = o.brick || '#b5523b', trim = o.trim || '#e8dcc4', night = !!o.night;
  // wall: bricks, grime, key light from the upper left, sky light on top, darker toward the street
  ctx.fillStyle = brick; ctx.fillRect(x, top, w, h);
  if (!o.plain) fillBricks(ctx, x, top, w, h, brick, o.mortar || '#e3cdb3', o.brickScale || .7);
  texture(ctx, x, top, w, h, 'grime', { n: 2600, lo: 0, hi: 70, a: .1, r0: 1, r1: 6, seed: 12 });
  hband(ctx, x, top, w, h, night ? 'rgba(60,70,120,.12)' : 'rgba(255,236,200,.18)', night ? 'rgba(8,8,25,.45)' : 'rgba(25,15,45,.28)');
  vband(ctx, x, top, w, h * .5, night ? 'rgba(8,8,25,.35)' : 'rgba(255,255,255,.08)', 'rgba(255,255,255,0)');
  vband(ctx, x, base - 380, w, 380, 'rgba(20,10,20,0)', 'rgba(20,10,20,.34)');
  hband(ctx, x, top, 24, h, 'rgba(255,240,220,.14)', 'rgba(255,240,220,0)'); hband(ctx, x + w - 24, top, 24, h, 'rgba(20,10,30,0)', 'rgba(20,10,30,.3)');
  // floor ledges (stone bands) with a cast shadow under each
  const rows = o.rows || Math.max(2, Math.floor((h - 260) / 150)), cols = o.cols || Math.max(2, Math.floor(w / 130));
  for (let r = 1; r < rows; r++) { const ly = top + 70 + r * 150 - 30; ctx.fillStyle = tone(trim, -.05); ctx.fillRect(x, ly, w, 7); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x, ly, w, 2); vband(ctx, x, ly + 7, w, 16, 'rgba(15,8,20,.3)', 'rgba(15,8,20,0)'); }
  // cornice: lit top, face, dark underside, dentils, and its shadow on the wall
  if (o.cornice !== false) {
    vband(ctx, x, top + 20, w, 70, 'rgba(15,8,20,.5)', 'rgba(15,8,20,0)');
    ctx.fillStyle = tone(trim, .15); ctx.fillRect(x - 14, top - 18, w + 28, 9);
    vband(ctx, x - 14, top - 9, w + 28, 23, tone(trim, .02), tone(trim, -.2));
    ctx.fillStyle = tone(trim, -.45); ctx.fillRect(x - 10, top + 14, w + 20, 6);
    for (let i = 0; i < w / 40; i++) { const dx = x + 6 + i * 40; vband(ctx, dx, top + 20, 16, 16, tone(trim, -.04), tone(trim, -.28)); ctx.fillStyle = 'rgba(15,8,20,.32)'; ctx.fillRect(dx + 16, top + 22, 6, 18); }
    ctx.lineWidth = 1.5; ctx.strokeStyle = REAL.ink; ctx.strokeRect(x - 14, top - 18, w + 28, 32);
  }
  const gw = w / cols, ww = gw * .5, wh = 90;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + c * gw + (gw - ww) / 2, wy = top + 70 + r * 150; const lit = R() < (o.lit ?? (night ? .6 : .15));
    // stone lintel and its shadow
    vband(ctx, wx - 12, wy - 22, ww + 24, 14, tone(trim, .12), tone(trim, -.1)); ctx.fillStyle = 'rgba(15,8,20,.28)'; ctx.fillRect(wx - 10, wy - 8, ww + 20, 6);
    // the reveal: the window sits back in the wall
    ctx.fillStyle = tone(brick, -.6); ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
    rrect(ctx, wx, wy, ww, wh, 1);
    if (lit) { const lg = ctx.createRadialGradient(wx + ww / 2, wy + wh * .4, 4, wx + ww / 2, wy + wh * .4, wh); lg.addColorStop(0, night ? '#ffe7a8' : '#fff6d4'); lg.addColorStop(1, night ? '#e0912f' : '#e9c27a'); ctx.fillStyle = lg; ctx.fill(); }
    else glassFill(ctx, wy, wy + wh, night, '#86b4cf');
    if (lit && R() < .5) { ctx.fillStyle = R() < .5 ? 'rgba(190,60,60,.55)' : 'rgba(60,110,190,.5)'; ctx.fillRect(wx, wy, ww * .28, wh); ctx.fillRect(wx + ww * .72, wy, ww * .28, wh); }
    if (!lit) { ctx.save(); rrect(ctx, wx, wy, ww, wh, 1); ctx.clip(); ctx.fillStyle = 'rgba(40,35,50,.35)'; ctx.fillRect(wx + ww * .55, wy + wh * .5, ww, wh); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(wx + ww * .15, wy + wh); ctx.lineTo(wx + ww * .65, wy); ctx.stroke(); ctx.restore(); }
    // inner shadow from the recess (light from the upper left)
    vband(ctx, wx, wy, ww, 16, 'rgba(10,8,20,.5)', 'rgba(10,8,20,0)'); hband(ctx, wx, wy, 12, wh, 'rgba(10,8,20,.4)', 'rgba(10,8,20,0)');
    // painted sash and muntins
    const sash = night ? '#cfc6b8' : '#f2ede4'; ctx.lineWidth = 4; ctx.strokeStyle = sash; ctx.strokeRect(wx + 2, wy + 2, ww - 4, wh - 4);
    line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 3.5, sash); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 4.5, sash);
    // sill: a ledge that sticks out, light on top, shadow and rain streaks under it
    ctx.fillStyle = tone(trim, .18); ctx.fillRect(wx - 14, wy + wh + 5, ww + 28, 5);
    vband(ctx, wx - 14, wy + wh + 10, ww + 28, 9, tone(trim, -.06), tone(trim, -.32));
    vband(ctx, wx - 12, wy + wh + 19, ww + 24, 22, 'rgba(15,8,20,.32)', 'rgba(15,8,20,0)');
    vband(ctx, wx + 4, wy + wh + 19, ww - 8, 70, 'rgba(35,25,20,.12)', 'rgba(35,25,20,0)');
  }
  if (o.fireEscape) {
    const fx = x + w * .12, fw = w * .5, metal = '#24242b';
    const fe = (ox, oy, col, k) => { for (let r = 0; r < rows; r++) { const fy = top + 70 + r * 150 + 110 + oy; line(ctx, fx + ox, fy, fx + fw + ox, fy, 6 * k, col); for (let i = 0; i <= 8; i++) line(ctx, fx + i * fw / 8 + ox, fy, fx + i * fw / 8 + ox, fy - 36, 2.5 * k, col); line(ctx, fx + ox, fy - 36, fx + fw + ox, fy - 36, 3 * k, col); if (r < rows - 1) { line(ctx, fx + fw * .1 + ox, fy, fx + fw * .55 + ox, fy + 150 - 36, 5 * k, col); for (let s = 1; s < 7; s++) { const q = s / 7; line(ctx, fx + fw * (.1 + .45 * q) + ox - 14, fy + (150 - 36) * q, fx + fw * (.1 + .45 * q) + ox + 14, fy + (150 - 36) * q, 2 * k, col); } } } };
    fe(16, 22, 'rgba(10,6,14,.28)', 1.2); fe(0, 0, metal, 1);
    for (let r = 0; r < rows; r++) { const fy = top + 70 + r * 150 + 110; line(ctx, fx, fy - 2, fx + fw, fy - 2, 1.5, 'rgba(255,255,255,.25)'); }
  }
  // street level: storefront glass with a lit interior, awning, sign, recessed door
  const sy = base - 200;
  ctx.fillStyle = tone(trim, -.1); ctx.fillRect(x + 8, sy + 70, w - 16, 130);
  rrect(ctx, x + 20, sy + 80, w - 40, 120, 2);
  if (night) { const ng = ctx.createLinearGradient(0, sy + 80, 0, sy + 200); ng.addColorStop(0, '#ffe2a0'); ng.addColorStop(1, '#e8963e'); ctx.fillStyle = ng; ctx.fill(); }
  else {
    glassFill(ctx, sy + 80, sy + 200, false, '#6f93a8');
    ctx.save(); rrect(ctx, x + 20, sy + 80, w - 40, 120, 2); ctx.clip();
    const ig = ctx.createRadialGradient(x + w * .5, sy + 150, 5, x + w * .5, sy + 150, w * .5); ig.addColorStop(0, 'rgba(255,220,150,.45)'); ig.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = ig; ctx.fillRect(x, sy + 80, w, 120);
    for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(30,25,35,.35)'; ctx.fillRect(x + 30, sy + 120 + k * 28, w - 60, 4); }
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x + w * .3, base); ctx.lineTo(x + w * .45, sy + 80); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + w * .5, base); ctx.lineTo(x + w * .6, sy + 80); ctx.stroke(); ctx.restore();
  }
  ctx.lineWidth = 5; ctx.strokeStyle = '#2b2a30'; ctx.strokeRect(x + 20, sy + 80, w - 40, 120); line(ctx, x + w / 2, sy + 80, x + w / 2, sy + 200, 4, '#2b2a30');
  if (o.awning) {
    const [a, b] = o.awning, shape = () => path(ctx, [[x + 10, sy], [x + w - 10, sy], [x + w + 20, sy + 70], [x - 20, sy + 70]]);
    vband(ctx, x - 10, sy + 70, w + 20, 60, 'rgba(15,8,20,.45)', 'rgba(15,8,20,0)');
    ctx.save(); shape(); ctx.clip(); for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 2 ? a : b; ctx.fillRect(x - 30 + i * 40, sy - 5, 40, 80); } vband(ctx, x - 30, sy - 5, w + 60, 80, 'rgba(255,250,235,.28)', 'rgba(20,10,30,.25)'); ctx.restore();
    shape(); fsr(ctx, null, 5);
    for (let i = 0; i < w / 40 + 1; i++) { const cx = x - 20 + i * 40 + 20; ctx.beginPath(); ctx.arc(cx, sy + 70, 20, 0, Math.PI); ctx.fillStyle = tone(i % 2 ? a : b, -.18); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = REAL.ink; ctx.stroke(); }
  }
  if (o.sign) {
    const sc = o.signCol || '#1f3d2b'; softShadow(ctx, x + w / 2 + 10, sy - 12, w * .38, 14, .35);
    rrect(ctx, x + w * .15, sy - 85, w * .7, 70, 6); const pg = ctx.createLinearGradient(0, sy - 85, 0, sy - 15); pg.addColorStop(0, tone(sc, .18)); pg.addColorStop(1, tone(sc, -.25)); ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = tone(sc, -.55); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x + w * .15 + 6, sy - 82, w * .7 - 12, 3);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowOffsetY = 3; ctx.shadowBlur = 3; text(ctx, o.sign, x + w / 2, sy - 50, 44, o.signText || '#ffe7a3', null, 0, 'Poppins', 700); ctx.restore();
    if (night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = o.signText || '#ffe7a3'; ctx.shadowBlur = 30; text(ctx, o.sign, x + w / 2, sy - 50, 44, o.signText || '#ffe7a3', null, 0, 'Poppins', 700); ctx.restore(); }
  }
  if (o.door !== false) {
    const dc = o.doorCol || '#5a3420', dx = x + w - 110;
    ctx.fillStyle = 'rgba(10,6,14,.6)'; ctx.fillRect(dx - 6, sy + 64, 82, 136);
    rrect(ctx, dx, sy + 70, 70, 130, 2); const dg = ctx.createLinearGradient(dx, 0, dx + 70, 0); dg.addColorStop(0, tone(dc, .12)); dg.addColorStop(1, tone(dc, -.3)); ctx.fillStyle = dg; ctx.fill(); fsr(ctx, null, 4);
    for (const py of [sy + 82, sy + 140]) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeRect(dx + 10, py, 50, 46); ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.strokeRect(dx + 11, py + 1, 50, 46); }
    vband(ctx, dx, sy + 70, 70, 18, 'rgba(10,6,14,.45)', 'rgba(10,6,14,0)');
    circle(ctx, dx + 58, sy + 140, 5); const kg = ctx.createRadialGradient(dx + 56, sy + 138, 1, dx + 58, sy + 140, 6); kg.addColorStop(0, '#fff3b0'); kg.addColorStop(1, '#a07a1a'); ctx.fillStyle = kg; ctx.fill();
  }
  ctx.lineWidth = 2; ctx.strokeStyle = REAL.ink; ctx.strokeRect(x, top, w, h);
}
function drawSidewalk(ctx, y0, y1, x0 = -800, x1 = 1900, col = '#c9c3ba') {
  const dy = y1 - y0;
  vband(ctx, x0, y0, x1 - x0, dy, tone(col, -.1), tone(col, .05));
  texture(ctx, x0, y0, x1 - x0, dy, 'conc', { n: 5200, lo: 40, hi: 255, a: .14, r0: .8, r1: 2.6, seed: 5 });
  const R = rng(17); for (let i = 0; i < 12; i++) softShadow(ctx, x0 + R() * (x1 - x0), y0 + R() * dy, 40 + R() * 110, 6 + R() * 16, .07);
  // slab joints run toward a vanishing point above the street
  const vx = 540, vy = y0 - 1500, f = dy / (y1 - vy);
  for (let x = Math.floor(x0 / 180) * 180; x < x1; x += 180) { const xt = x + (vx - x) * f; line(ctx, x, y1, xt, y0, 3, 'rgba(60,50,55,.3)'); line(ctx, x + 3, y1, xt + 2, y0, 1.5, 'rgba(255,255,255,.2)'); }
  const ym = y0 + dy * .42; line(ctx, x0, ym, x1, ym, 2.5, 'rgba(60,50,55,.24)'); line(ctx, x0, ym + 3, x1, ym + 3, 1.5, 'rgba(255,255,255,.16)');
  vband(ctx, x0, y0, x1 - x0, Math.min(46, dy * .3), 'rgba(20,12,24,.32)', 'rgba(20,12,24,0)');
}
function drawCurb(ctx, y, x0 = -800, x1 = 1900) {
  ctx.fillStyle = '#cfc9c0'; ctx.fillRect(x0, y, x1 - x0, 7);
  vband(ctx, x0, y + 7, x1 - x0, 19, '#a7a198', '#7c766f');
  texture(ctx, x0, y, x1 - x0, 26, 'curb', { n: 1600, lo: 30, hi: 230, a: .18, seed: 8 });
  for (let x = Math.floor(x0 / 220) * 220; x < x1; x += 220) line(ctx, x, y + 1, x, y + 25, 2, 'rgba(40,35,40,.35)');
  vband(ctx, x0, y + 26, x1 - x0, 16, 'rgba(10,8,14,.45)', 'rgba(10,8,14,0)');
}
// road seen from the side: lane dashes scroll with `scroll` (pixels)
function drawRoad(ctx, y0, y1, scroll = 0, o = {}) {
  const x0 = o.x0 ?? -800, x1 = o.x1 ?? 1900, dy = y1 - y0;
  const rc = o.cols || (o.wet ? ['#2b2f3a', '#1d2029'] : ['#55575f', '#3c3e46']); vband(ctx, x0, y0, x1 - x0, dy, rc[0], rc[1]);
  texture(ctx, x0, y0, x1 - x0, dy, 'asph', { n: 9000, lo: 0, hi: 255, a: .17, r0: .8, r1: 2.6, seed: 21 });
  // worn tyre tracks: darker oily lanes with polished edges
  for (const k of [.27, .73]) { const g = ctx.createLinearGradient(0, y0 + dy * (k - .09), 0, y0 + dy * (k + .09)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.35, 'rgba(10,8,14,.18)'); g.addColorStop(.5, 'rgba(255,255,255,.04)'); g.addColorStop(.65, 'rgba(10,8,14,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y0 + dy * (k - .09), x1 - x0, dy * .18); }
  const R = rng(5);
  for (let i = 0; i < 5; i++) { const px = x0 + R() * (x1 - x0), pw = 120 + R() * 200, py = y0 + R() * dy * .7, ph = 20 + R() * dy * .25; ctx.fillStyle = 'rgba(15,12,20,.16)'; ctx.fillRect(px, py, pw, ph); ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph); }
  for (let i = 0; i < 6; i++) softShadow(ctx, x0 + R() * (x1 - x0), y0 + R() * dy, 30 + R() * 50, 5 + R() * 8, .16);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.6; for (let i = 0; i < 7; i++) { let cx = x0 + R() * (x1 - x0), cy = y0 + R() * dy; ctx.beginPath(); ctx.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += 15 + R() * 25; cy += (R() - .5) * 14; ctx.lineTo(cx, cy); } ctx.stroke(); }
  vband(ctx, x0, y0, x1 - x0, Math.min(30, dy * .12), 'rgba(10,6,14,.35)', 'rgba(10,6,14,0)');
  const my = (y0 + y1) / 2, dash = o.dash || 140, gap = o.gap || 110, off = ((scroll % (dash + gap)) + dash + gap) % (dash + gap);
  if (o.center !== false) { ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = o.lineCol || '#f6d34a'; for (let x = x0 - off; x < x1; x += dash + gap) { rrect(ctx, x, my - 7, dash, 14, 3); ctx.fill(); } ctx.globalAlpha = 1; ctx.beginPath(); ctx.rect(x0, my - 8, x1 - x0, 16); ctx.clip(); ctx.fillStyle = noisePat(ctx, 'asph', { n: 9000, lo: 0, hi: 255, a: .17, r0: .8, r1: 2.6, seed: 21 }); ctx.fillRect(x0, my - 8, x1 - x0, 16); ctx.restore(); }
  if (o.crosswalk != null) { ctx.fillStyle = 'rgba(240,240,235,.85)'; for (let i = 0; i < 6; i++) ctx.fillRect(o.crosswalk + i * 46, y0 + 8, 26, dy - 16); }
  if (o.manhole != null) { const mx = o.manhole, mmy = my + dy * .25; ellipse(ctx, mx, mmy, 60, 18); const mg = ctx.createRadialGradient(mx - 15, mmy - 5, 4, mx, mmy, 60); mg.addColorStop(0, '#5a5a62'); mg.addColorStop(1, '#2a2a30'); ctx.fillStyle = mg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.stroke(); for (let k = -2; k <= 2; k++) line(ctx, mx + k * 18, mmy - 12, mx + k * 18, mmy + 12, 1.5, 'rgba(0,0,0,.35)'); }
  if (o.wet) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R2 = rng(8); for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(255,${200 + R2() * 50 | 0},${120 + R2() * 100 | 0},.10)`; ctx.fillRect(x0 + R2() * (x1 - x0), y0 + 10, 30 + R2() * 40, dy - 20); } vband(ctx, x0, y0, x1 - x0, dy, 'rgba(180,200,255,.08)', 'rgba(180,200,255,0)'); ctx.restore(); }
}
// ---------- cars (side view, facing right; dir -1 faces left) ----------
// o = { kind: 'taxi' | 'sedan' | 'old' | 'fin', col, dist (px travelled -> wheel spin), speed (0..1 streaks), driver:{...stick opts}, sign:'TAXI', lights, night, bounce, squash }
function drawCar(ctx, x, y, s, t, o = {}) {
  const kind = o.kind || 'sedan', dir = o.dir || 1, col = o.col || (kind === 'taxi' ? '#ffc61a' : kind === 'old' ? '#1d1c22' : '#3f7fd8');
  const old = kind === 'old', fin = kind === 'fin';
  const wr = old ? 52 : 46, wx = old ? [-118, 128] : fin ? [-150, 150] : [-135, 138];
  const spin = (o.dist || 0) / (wr * s) * dir;
  const bob = o.bounce != null ? o.bounce : Math.sin(t * 13 + x * .01) * 2 * (o.speed || .3);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  softShadow(ctx, 20, 4, old ? 270 : 290, 30, .45); softShadow(ctx, 0, 0, old ? 190 : 215, 9, .55);
  if (o.speed > .2) { for (let i = 0; i < 6; i++) { const yy = -150 + i * 22, l = 120 + (i * 53 % 90); line(ctx, -260 - l * (o.speed), yy, -240, yy, 6, `rgba(255,255,255,${.5 * o.speed})`); } }
  ctx.save(); ctx.translate(0, -wr + bob); if (o.squash) ctx.scale(1 + (1 - o.squash) * .5, o.squash); if (o.tilt) ctx.rotate(o.tilt);
  const lw = 6;
  if (old) {
    // running board, fenders, tall cabin, brass radiator
    rrect(ctx, -200, -10, 380, 16, 6); fsr(ctx, '#2c2a30', lw);
    for (const fx of wx) { ctx.beginPath(); ctx.arc(fx, 0, wr + 14, Math.PI, 0); ctx.lineTo(fx + wr + 26, 6); ctx.lineTo(fx - wr - 26, 6); ctx.closePath(); fsr(ctx, col, lw); }
    rrect(ctx, 40, -95, 150, 75, 10); fsr(ctx, col, lw);
    rrect(ctx, 180, -110, 30, 95, 6); fsr(ctx, '#d9a84a', lw); for (let i = 0; i < 5; i++) line(ctx, 186, -100 + i * 18, 204, -100 + i * 18, 3, '#8a6420');
    rrect(ctx, -190, -230, 240, 215, 14); fsr(ctx, col, lw); glossOver(ctx, () => rrect(ctx, -190, -230, 240, 215, 14), -230, -15, { horizon: .5, specX: -70, specW: 100 });
    rrect(ctx, -200, -245, 260, 22, 8); fsr(ctx, mix(col, '#000000', .3), lw);
    for (const [wx0, ww] of [[-170, 95], [-60, 90]]) { rrect(ctx, wx0, -210, ww, 80, 6); fsr(ctx, o.night ? '#ffd98a' : '#bfe3f2', lw); ctx.save(); rrect(ctx, wx0, -210, ww, 80, 6); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx0 + ww * .2, -130); ctx.lineTo(wx0 + ww * .6, -210); ctx.stroke(); ctx.restore(); }
    circle(ctx, 200, -130, 18); fsr(ctx, '#f2e6b8', lw);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(-180, -222, 220, 10);
  } else {
    const L = fin ? 290 : 240;
    const body = () => { ctx.beginPath(); ctx.moveTo(-L + 10, -30); ctx.quadraticCurveTo(-L, -95, -L + 30, -110); if (fin) { ctx.lineTo(-L + 20, -150); ctx.lineTo(-L + 90, -115); } ctx.lineTo(L - 70, -118); ctx.quadraticCurveTo(L, -110, L - 5, -45); ctx.quadraticCurveTo(L, -10, L - 30, -5); ctx.lineTo(-L + 30, -5); ctx.quadraticCurveTo(-L + 8, -10, -L + 10, -30); ctx.closePath(); };
    const cab = () => { ctx.beginPath(); if (fin) { ctx.moveTo(-140, -116); ctx.lineTo(-90, -185); ctx.lineTo(70, -185); ctx.lineTo(120, -116); } else { ctx.moveTo(-170, -116); ctx.quadraticCurveTo(-140, -205, -80, -210); ctx.lineTo(50, -210); ctx.quadraticCurveTo(100, -205, 140, -116); } ctx.closePath(); };
    cab(); fsr(ctx, col, lw); glossOver(ctx, cab, -212, -112, { spec: false, horizon: .9 });
    body(); fsr(ctx, col, lw);
    ctx.save(); body(); ctx.clip();
    if (kind === 'taxi') { for (let i = 0; i < 22; i++) { ctx.fillStyle = i % 2 ? '#1a1a1f' : '#f7f2e2'; ctx.fillRect(-L + 30 + i * 20, -78, 20, 10); ctx.fillStyle = i % 2 ? '#f7f2e2' : '#1a1a1f'; ctx.fillRect(-L + 30 + i * 20, -68, 20, 10); } }
    if (o.stripe) { ctx.fillStyle = o.stripe; ctx.fillRect(-L, -70, L * 2, 14); }
    ctx.restore(); glossOver(ctx, body, -122, -4, { horizon: .42, specW: L * .7 }); body(); fsr(ctx, null, lw);
    // windows
    const winCol = o.night ? '#2a3050' : '#a9dcef';
    ctx.beginPath(); if (fin) { ctx.moveTo(-125, -122); ctx.lineTo(-84, -176); ctx.lineTo(-10, -176); ctx.lineTo(-10, -122); } else { ctx.moveTo(-150, -122); ctx.quadraticCurveTo(-125, -192, -80, -196); ctx.lineTo(-25, -196); ctx.lineTo(-25, -122); } ctx.closePath(); glassFill(ctx, -198, -120, o.night); fsr(ctx, null, lw - 1);
    ctx.beginPath(); if (fin) { ctx.moveTo(0, -122); ctx.lineTo(0, -176); ctx.lineTo(64, -176); ctx.lineTo(105, -122); } else { ctx.moveTo(-10, -122); ctx.lineTo(-10, -196); ctx.lineTo(45, -196); ctx.quadraticCurveTo(90, -190, 120, -122); } ctx.closePath(); glassFill(ctx, -198, -120, o.night); fsr(ctx, null, lw - 1);
    if (o.driver) { ctx.save(); ctx.beginPath(); ctx.rect(-10, -200, 140, 80); ctx.clip(); drawStick(ctx, Object.assign({ s: 170, shadow: false, arms: { L: [1.3, -.6], R: [1.4, -.5] } }, o.driver, { x: 45, y: -122 + 170 * .58, flip: 1 })); ctx.restore(); }
    if (o.passenger) { ctx.save(); ctx.beginPath(); ctx.rect(-160, -200, 140, 80); ctx.clip(); drawStick(ctx, Object.assign({ s: 160, shadow: false }, o.passenger, { x: -85, y: -122 + 160 * .58, flip: 1 })); ctx.restore(); }
    if (o.face) { const f = o.face, look = f.look || [0, 0]; for (const ex of [30, 82]) { ellipse(ctx, ex, -160, 24, (f.wide ? 30 : 24) * (1 - (f.blink || 0) * .9)); fsr(ctx, '#fff', 5); circle(ctx, ex + 8 + look[0] * 8, -158 + look[1] * 8, f.wide ? 8 : 11); ctx.fillStyle = INK; ctx.fill(); } if (f.brow) { line(ctx, 10, -196 - f.brow * 8, 50, -192, 6); line(ctx, 64, -192, 104, -196 - f.brow * 8, 6); } if (f.mouth) { ctx.beginPath(); ctx.ellipse(L - 50, -40, 34, f.mouth === 'open' ? 22 : 8, 0, 0, TAU); fsr(ctx, '#5a1620', 5); } }
    ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-120, -128); ctx.lineTo(-95, -180); ctx.moveTo(10, -128); ctx.lineTo(35, -185); ctx.stroke(); ctx.restore();
    line(ctx, -18, -122, -18, -10, 4); line(ctx, 110, -110, 110, -10, 4, 'rgba(34,28,34,.6)');
    rrect(ctx, -60, -98, 30, 7, 3); ctx.fillStyle = '#d6d9de'; ctx.fill(); rrect(ctx, 60, -98, 30, 7, 3); ctx.fill();
    rrect(ctx, L - 20, -60, 28, 26, 8); fsr(ctx, '#c9ccd2', 4); rrect(ctx, -L - 6, -58, 26, 24, 8); fsr(ctx, '#c9ccd2', 4);
    ellipse(ctx, L - 22, -82, 14, 11); fsr(ctx, '#fff7cc', 4); rrect(ctx, -L + 12, -92, 14, 22, 4); fsr(ctx, '#e0392f', 4);
    if (kind === 'taxi' || o.sign) { rrect(ctx, -60, -246, 120, 38, 8); fsr(ctx, '#fff8e0', lw); text(ctx, o.sign || 'TAXI', 0, -226, 28, '#1a1a1f', null, 0, 'Poppins', 700); if (o.night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 40; rrect(ctx, -60, -246, 120, 38, 8); ctx.fillStyle = 'rgba(255,240,150,.4)'; ctx.fill(); ctx.restore(); } }
    if (o.label) text(ctx, o.label, -60, -48, 30, '#1a1a1f', null, 0, 'Poppins', 700);
    for (const fx of wx) { ctx.beginPath(); ctx.arc(fx, 0, wr + 10, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#1a161c'; ctx.fill(); }
  }
  ctx.restore();
  // wheels (do not bob with the body)
  for (const fx of wx) drawWheel(ctx, fx, -wr, wr, spin, old);
  if (o.lights || o.night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lx = old ? 210 : 245, ly = old ? -wr - 130 : -wr - 82; const g = ctx.createRadialGradient(lx, ly, 5, lx + 260, ly + 30, 420); g.addColorStop(0, 'rgba(255,245,200,.85)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly - 8); ctx.lineTo(lx + 620, ly - 120); ctx.lineTo(lx + 620, ly + 160); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function drawWheel(ctx, x, y, r, spin, spokes = false) {
  ctx.save(); ctx.translate(x, y);
  circle(ctx, 0, 0, r); const tg = ctx.createRadialGradient(-r * .2, -r * .25, r * .3, 0, 0, r); tg.addColorStop(0, '#3a373e'); tg.addColorStop(.75, '#232026'); tg.addColorStop(1, '#121014'); ctx.fillStyle = tg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .8, Math.PI * 1.05, Math.PI * 1.7); ctx.lineWidth = r * .08; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke();
  ctx.rotate(spin);
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .88, Math.sin(a) * r * .88); ctx.lineTo(Math.cos(a) * r * .99, Math.sin(a) * r * .99); ctx.stroke(); }
  if (spokes) { circle(ctx, 0, 0, r * .72); const sg = ctx.createRadialGradient(-r * .2, -r * .2, 2, 0, 0, r * .72); sg.addColorStop(0, '#f1e3bd'); sg.addColorStop(1, '#b69c66'); ctx.fillStyle = sg; ctx.fill(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; line(ctx, 0, 0, Math.cos(a) * r * .7, Math.sin(a) * r * .7, 5, '#7a5a2e'); line(ctx, 1, -1, Math.cos(a) * r * .7 + 1, Math.sin(a) * r * .7 - 1, 1.5, 'rgba(255,240,200,.5)'); } circle(ctx, 0, 0, r * .18); ctx.fillStyle = '#c9a032'; ctx.fill(); }
  else {
    circle(ctx, 0, 0, r * .6); ctx.fillStyle = '#16141a'; ctx.fill();
    circle(ctx, 0, 0, r * .56); const mg = ctx.createRadialGradient(-r * .2, -r * .25, 2, 0, 0, r * .56); mg.addColorStop(0, '#f7f8fa'); mg.addColorStop(.6, '#b9bec7'); mg.addColorStop(1, '#6d727c'); ctx.fillStyle = mg; ctx.fill();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ellipse(ctx, Math.cos(a) * r * .32, Math.sin(a) * r * .32, r * .11, r * .075, a); ctx.fillStyle = '#2a2a30'; ctx.fill(); }
    circle(ctx, 0, 0, r * .14); ctx.fillStyle = '#e8ebf0'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.stroke();
  }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ellipse(ctx, x - r * .3, y - r * .45, r * .25, r * .08, -.6); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); ctx.restore();
}
// ---------- street furniture ----------
// round metal and painted props: shade them like cylinders lit from the left
function cyl(ctx, x0, x1, col) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, tone(col, -.2)); g.addColorStop(.25, tone(col, .38)); g.addColorStop(.45, tone(col, .08)); g.addColorStop(1, tone(col, -.55)); return g; }
function drawStreetLamp(ctx, x, base, h = 620, lit = 0) {
  softShadow(ctx, x + 60, base + 2, 110, 12, .42);
  const c = '#2c3a36';
  rrect(ctx, x - 12, base - h, 24, h, 6); ctx.fillStyle = cyl(ctx, x - 12, x + 12, c); ctx.fill(); fsr(ctx, null, 4);
  rrect(ctx, x - 26, base - 40, 52, 40, 6); ctx.fillStyle = cyl(ctx, x - 26, x + 26, c); ctx.fill(); fsr(ctx, null, 4);
  rrect(ctx, x - 18, base - 62, 36, 24, 4); ctx.fillStyle = cyl(ctx, x - 18, x + 18, c); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, base - h); ctx.quadraticCurveTo(x + 10, base - h - 70, x + 90, base - h - 60); ctx.lineWidth = 12; ctx.strokeStyle = tone(c, -.3); ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = tone(c, .35); ctx.beginPath(); ctx.moveTo(x - 3, base - h); ctx.quadraticCurveTo(x + 7, base - h - 72, x + 88, base - h - 64); ctx.stroke();
  path(ctx, [[x + 60, base - h - 62], [x + 120, base - h - 62], [x + 106, base - h - 30], [x + 74, base - h - 30]]);
  const lg = ctx.createLinearGradient(0, base - h - 62, 0, base - h - 30); lg.addColorStop(0, lit ? '#fff8d0' : '#e9efec'); lg.addColorStop(1, lit ? '#ffd56a' : '#9aa7a2'); ctx.fillStyle = lg; ctx.fill(); fsr(ctx, null, 4);
  if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + 90, base - h - 30, 5, x + 90, base - h + 200, 520); g.addColorStop(0, `rgba(255,220,140,${.45 * lit})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 70, base - h - 30); ctx.lineTo(x + 110, base - h - 30); ctx.lineTo(x + 420, base); ctx.lineTo(x - 240, base); ctx.closePath(); ctx.fill(); const p = ctx.createRadialGradient(x + 90, base - h - 40, 2, x + 90, base - h - 40, 90); p.addColorStop(0, `rgba(255,240,190,${.7 * lit})`); p.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = p; ctx.fillRect(x - 10, base - h - 140, 200, 200); ctx.restore(); }
}
function drawTrafficLight(ctx, x, base, state = 'red', h = 560) {
  softShadow(ctx, x + 50, base + 2, 90, 10, .4);
  rrect(ctx, x - 10, base - h, 20, h, 4); ctx.fillStyle = cyl(ctx, x - 10, x + 10, '#3a3d44'); ctx.fill(); fsr(ctx, null, 4);
  softShadow(ctx, x + 14, base - h - 90, 50, 120, .25);
  rrect(ctx, x - 40, base - h - 210, 80, 220, 14); ctx.fillStyle = cyl(ctx, x - 40, x + 40, '#2a2c33'); ctx.fill(); fsr(ctx, null, 4);
  ['red', 'yellow', 'green'].forEach((c, i) => {
    const on = c === state, cy = base - h - 170 + i * 68, hue = { red: '#ff3b3b', yellow: '#ffcc22', green: '#33dd66' }[c];
    circle(ctx, x, cy, 29); ctx.fillStyle = '#121216'; ctx.fill();
    circle(ctx, x, cy, 25); const g = ctx.createRadialGradient(x - 7, cy - 8, 2, x, cy, 25); g.addColorStop(0, on ? '#ffffff' : tone(hue, -.55)); g.addColorStop(.35, on ? hue : tone(hue, -.65)); g.addColorStop(1, on ? tone(hue, -.3) : tone(hue, -.8)); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(x, cy, 31, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = 7; ctx.strokeStyle = '#1b1c21'; ctx.stroke();
    if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(x, cy, 10, x, cy, 120); gg.addColorStop(0, rgba(hue, .45)); gg.addColorStop(1, rgba(hue, 0)); ctx.fillStyle = gg; ctx.fillRect(x - 130, cy - 130, 260, 260); ctx.restore(); }
  });
}
function drawHydrant(ctx, x, base, s = 1) {
  softShadow(ctx, x + 40 * s, base + 2, 80 * s, 10 * s, .45);
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const c = '#d33029';
  rrect(ctx, -34, -110, 68, 110, 10); ctx.fillStyle = cyl(ctx, -34, 34, c); ctx.fill(); fsr(ctx, null, 4);
  ctx.beginPath(); ctx.arc(0, -110, 34, Math.PI, 0); ctx.fillStyle = cyl(ctx, -34, 34, c); ctx.fill(); fsr(ctx, null, 4);
  rrect(ctx, -8, -152, 16, 14, 3); ctx.fillStyle = cyl(ctx, -8, 8, '#b8b8c0'); ctx.fill();
  rrect(ctx, -54, -80, 108, 26, 8); ctx.fillStyle = cyl(ctx, -54, 54, '#c02a24'); ctx.fill(); fsr(ctx, null, 4);
  for (const ex of [-60, 48]) { rrect(ctx, ex, -76, 12, 18, 3); ctx.fillStyle = cyl(ctx, ex, ex + 12, '#b8b8c0'); ctx.fill(); }
  rrect(ctx, -44, -10, 88, 14, 4); ctx.fillStyle = cyl(ctx, -44, 44, '#a82420'); ctx.fill(); fsr(ctx, null, 3);
  texture(ctx, -40, -150, 80, 150, 'rust', { n: 500, lo: 20, hi: 90, a: .25, r0: 1, r1: 3, seed: 61, size: 128 });
  ctx.restore();
}
function drawTrashCan(ctx, x, base, s = 1) {
  softShadow(ctx, x + 40 * s, base + 2, 90 * s, 12 * s, .42);
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const c = '#7c8a8e';
  path(ctx, [[-50, -150], [50, -150], [42, 0], [-42, 0]]); ctx.fillStyle = cyl(ctx, -50, 50, c); ctx.fill(); fsr(ctx, null, 4);
  for (let i = -2; i <= 2; i++) { line(ctx, i * 18, -140, i * 16, -8, 3, 'rgba(0,0,0,.25)'); line(ctx, i * 18 + 3, -140, i * 16 + 3, -8, 1.5, 'rgba(255,255,255,.18)'); }
  vband(ctx, -50, -150, 100, 30, 'rgba(10,8,14,.35)', 'rgba(10,8,14,0)');
  rrect(ctx, -58, -165, 116, 20, 6); ctx.fillStyle = cyl(ctx, -58, 58, '#93a2a6'); ctx.fill(); fsr(ctx, null, 4);
  ctx.restore();
}
function drawMailbox(ctx, x, base) {
  softShadow(ctx, x + 45, base + 2, 90, 12, .42); const c = '#2b5fb5';
  rrect(ctx, x - 50, base - 170, 100, 150, 30); ctx.fillStyle = cyl(ctx, x - 50, x + 50, c); ctx.fill(); fsr(ctx, null, 4);
  rrect(ctx, x - 36, base - 140, 72, 16, 5); ctx.fillStyle = '#132c58'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x - 34, base - 125, 68, 2);
  for (const lx of [x - 44, x + 24]) { rrect(ctx, lx, base - 20, 20, 20, 3); ctx.fillStyle = cyl(ctx, lx, lx + 20, '#1d4180'); ctx.fill(); }
}
// ---------- nature ----------
function drawTree(ctx, x, base, s = 1, t = 0, o = {}) {
  softShadow(ctx, x + 50 * s, base + 4, 240 * s, 28 * s, .4);
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const sway = Math.sin(t * 1.3 + x * .01) * .03;
  const trunk = o.trunk || '#6e4a30', R0 = rng((o.seed || 3) * 17 + 5);
  const tp = () => { ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-14, -150, -18, -270); ctx.lineTo(18, -270); ctx.quadraticCurveTo(14, -150, 28, 0); ctx.closePath(); };
  tp(); const bg = ctx.createLinearGradient(-24, 0, 28, 0); bg.addColorStop(0, tone(trunk, .2)); bg.addColorStop(.45, trunk); bg.addColorStop(1, tone(trunk, -.5)); ctx.fillStyle = bg; ctx.fill(); fsr(ctx, null, 5);
  ctx.save(); tp(); ctx.clip(); for (let i = 0; i < 9; i++) { const bx = -16 + R0() * 34; ctx.beginPath(); ctx.moveTo(bx, 0); for (let k = 1; k < 8; k++) ctx.lineTo(bx + (R0() - .5) * 6, -k * 36); ctx.lineWidth = 1.5 + R0() * 2; ctx.strokeStyle = 'rgba(30,15,10,.3)'; ctx.stroke(); } ctx.restore();
  for (const [bx, by, l] of [[-60, -250, 7], [55, -270, 6], [-10, -330, 6]]) { ctx.beginPath(); ctx.moveTo(0, -180); ctx.quadraticCurveTo(bx * .4, -220, bx, by); ctx.lineWidth = l * 2; ctx.strokeStyle = tone(trunk, -.25); ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = l * .7; ctx.strokeStyle = tone(trunk, .12); ctx.stroke(); }
  ctx.rotate(sway); const R = rng(o.seed || 3); const blobs = []; for (let i = 0; i < 9; i++) blobs.push([(R() - .5) * 220, -300 - R() * 200, 70 + R() * 50]);
  const leaf = o.leaf || (o.autumn ? '#e08a2a' : '#4a9a3e'), deep = tone(leaf, -.58), dark = tone(leaf, -.3), lit = tone(leaf, .3), hi = tone(tone(leaf, .45), 0);
  // canopy mass: dark interior first, then each leaf cluster lit from the upper left, then leaf dabs
  ctx.beginPath(); blobs.forEach(b => { ctx.moveTo(b[0] + b[2] * .9, b[1]); ctx.arc(b[0], b[1], b[2] * .9, 0, TAU); }); ctx.fillStyle = deep; ctx.fill();
  const order = blobs.slice().sort((a, b) => b[1] - a[1]);
  for (const b of order) { const g = ctx.createRadialGradient(b[0] - b[2] * .35, b[1] - b[2] * .4, b[2] * .1, b[0], b[1], b[2] * 1.05); g.addColorStop(0, lit); g.addColorStop(.5, leaf); g.addColorStop(.85, rgba(dark, .6)); g.addColorStop(1, rgba(dark, 0)); circle(ctx, b[0], b[1], b[2] * .95); ctx.fillStyle = g; ctx.fill(); }
  const RD = rng((o.seed || 3) * 31 + 7), tones = [deep, dark, leaf, lit, hi];
  for (const b of order) for (let k = 0; k < 72; k++) {
    const a = RD() * TAU, d = Math.sqrt(RD()) * b[2] * 1.04, dx = Math.cos(a) * d, dyy = Math.sin(a) * d;
    const light = -(dx + dyy) / (b[2] * 1.41) * .5 + .5; let ti = Math.round(light * 3.2 + (RD() - .5) * 1.4); ti = Math.max(0, Math.min(4, ti));
    ellipse(ctx, b[0] + dx, b[1] + dyy, 6 + RD() * 6, 3.5 + RD() * 4, RD() * TAU); ctx.fillStyle = tones[ti]; ctx.fill();
  }
    { let y0 = 1e9, y1 = -1e9; blobs.forEach(b => { y0 = Math.min(y0, b[1] - b[2]); y1 = Math.max(y1, b[1] + b[2]); }); ctx.save(); ctx.beginPath(); blobs.forEach(b => { ctx.moveTo(b[0] + b[2] * .92, b[1]); ctx.arc(b[0], b[1], b[2] * .92, 0, TAU); }); ctx.clip(); vband(ctx, -400, y0, 800, y1 - y0, rgba(deep, 0), rgba(deep, .5)); ctx.restore(); }
  if (o.fruit) { blobs.slice(0, 6).forEach(b => { circle(ctx, b[0] + b[2] * .3, b[1] + b[2] * .2, 11); const fg = ctx.createRadialGradient(b[0] + b[2] * .3 - 4, b[1] + b[2] * .2 - 4, 1, b[0] + b[2] * .3, b[1] + b[2] * .2, 11); fg.addColorStop(0, tone(o.fruit, .5)); fg.addColorStop(1, tone(o.fruit, -.25)); ctx.fillStyle = fg; ctx.fill(); }); }
  ctx.restore();
}
function drawGrass(ctx, y, x0, x1, t, o = {}) {
  const R = rng(o.seed || 11), h = o.h || 60, dens = o.dens || 9, gr = o.ground || '#5cb85c', depth = o.depth || 400;
  vband(ctx, x0, y, x1 - x0, depth, tone(gr, .06), tone(gr, -.28));
  texture(ctx, x0, y, x1 - x0, depth, 'grassnz', { n: 6000, lo: 0, hi: 160, a: .16, r0: 1, r1: 4, seed: 33 });
  const R3 = rng((o.seed || 11) + 99); for (let i = 0; i < 16; i++) { ellipse(ctx, x0 + R3() * (x1 - x0), y + R3() * depth, 60 + R3() * 140, 10 + R3() * 24); ctx.fillStyle = R3() < .5 ? 'rgba(255,255,200,.07)' : 'rgba(10,40,10,.09)'; ctx.fill(); }
  vband(ctx, x0, y - 4, x1 - x0, 26, 'rgba(10,30,10,.0)', 'rgba(10,30,10,.22)');
  const cols = [o.dark || tone(gr, -.3), tone(gr, -.12), o.light || tone(gr, .2), tone(gr, .35)];
  for (let x = x0; x < x1; x += dens) {
    const hh = h * (.5 + R() * .8), lean = Math.sin(t * 2 + x * .02) * 10 * (o.wind ?? 1) + (R() - .5) * 10, ci = (R() * 4) | 0;
    ctx.beginPath(); ctx.moveTo(x - 2.6, y + 6); ctx.quadraticCurveTo(x + lean * .3 - 1, y - hh * .5, x + lean, y - hh); ctx.quadraticCurveTo(x + lean * .3 + 1, y - hh * .5, x + 2.6, y + 6); ctx.closePath(); ctx.fillStyle = cols[ci]; ctx.fill();
    if (o.flowers && R() < .04) { const fx = x + lean, fy = y - hh; for (let k = 0; k < 5; k++) { circle(ctx, fx + Math.cos(k * 1.256) * 9, fy + Math.sin(k * 1.256) * 9, 7); ctx.fillStyle = ['#fff', '#ffd23a', '#ff7aa8'][(x / dens | 0) % 3]; ctx.fill(); } circle(ctx, fx, fy, 5); ctx.fillStyle = '#f29a1a'; ctx.fill(); }
  }
}
function drawMountains(ctx, base, o = {}) {
  const layers = o.layers || [['#6d7fa8', 520, 1], ['#5a6d96', 420, 2], ['#4a5d84', 300, 3]], sky = o.sky || '#cfe6f5';
  layers.forEach(([col, h, seed], li) => {
    const R = rng(seed * 13), pts = [[-900, base + 10]]; let x = -900;
    while (x < 2000) { x += 160 + R() * 220; pts.push([x, base - h * (.45 + R() * .55)]); x += 120 + R() * 160; pts.push([x, base - h * (.1 + R() * .3)]); }
    pts.push([2000, base + 10]);
    const c = mix(col, sky, (o.haze ?? .35) * (layers.length - 1 - li) / Math.max(1, layers.length - 1));
    path(ctx, pts); const mg = ctx.createLinearGradient(0, base - h, 0, base); mg.addColorStop(0, tone(c, .1)); mg.addColorStop(1, tone(c, -.08)); ctx.fillStyle = mg; ctx.fill();
    ctx.save(); path(ctx, pts); ctx.clip();
    texture(ctx, -900, base - h - 10, 2900, h + 20, 'rock', { n: 4000, lo: 0, hi: 255, a: .1, r0: 1, r1: 5, seed: 44 });
    for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; if (p[1] < base - h * .6) { const q = pts[i + 1]; path(ctx, [[p[0], p[1]], [p[0] + (q[0] - p[0]) * .9, p[1] + (q[1] - p[1]) * .9], [p[0] + 40, p[1] + 900]]); ctx.fillStyle = 'rgba(20,20,55,.2)'; ctx.fill();
      for (let k = 0; k < 4; k++) { const gx = p[0] + (k - 1.5) * 30; line(ctx, gx, p[1] + 30 + k * 10, gx + (k - 1.5) * 40, p[1] + 260, 3, 'rgba(20,20,50,.12)'); }
      if (o.snow !== false) { path(ctx, [[p[0] - 60, p[1] + 70], [p[0], p[1] - 2], [p[0] + 55, p[1] + 60], [p[0] + 25, p[1] + 48], [p[0], p[1] + 75], [p[0] - 25, p[1] + 50]]); const sg = ctx.createLinearGradient(p[0] - 60, 0, p[0] + 55, 0); sg.addColorStop(0, '#ffffff'); sg.addColorStop(.55, '#eef4fb'); sg.addColorStop(1, '#b9c8de'); ctx.fillStyle = sg; ctx.fill(); } } }
    vband(ctx, -900, base - h * .45, 2900, h * .45 + 12, rgba(sky, 0), rgba(sky, .5));
    ctx.restore();
    path(ctx, pts); ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(tone(c, -.3), .5); ctx.stroke();
  });
}
function drawRock(ctx, x, base, s = 1, seed = 1, col = '#9a96a0') {
  const R = rng(seed); const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; pts.push([x + Math.cos(a) * s * (90 + R() * 30), base + Math.sin(a) * s * (60 + R() * 40)]); }
  path(ctx, pts); fsr(ctx, col, 5);
  ctx.save(); path(ctx, pts); ctx.clip(); ctx.fillStyle = 'rgba(30,20,40,.25)'; ctx.fillRect(x + s * 20, base - s * 120, s * 150, s * 130); ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, x - s * 35, base - s * 55, s * 30, s * 12, -.4); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(x - s * 10, base - s * 60); ctx.lineTo(x + s * 5, base - s * 35); ctx.lineTo(x - s * 5, base - s * 15); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,20,30,.5)'; ctx.stroke();
}
function drawRowboat(ctx, x, y, s, t, col = '#c0562e') { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 5 * s); ctx.rotate(Math.sin(t * 1.5) * .03); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-170, -50); ctx.lineTo(170, -50); ctx.quadraticCurveTo(150, 20, 100, 25); ctx.lineTo(-100, 25); ctx.quadraticCurveTo(-150, 20, -170, -50); fsr(ctx, col, 6); rrect(ctx, -175, -62, 350, 16, 6); fsr(ctx, '#e8c48a', 5); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-100, 0, 200, 22); ctx.fillStyle = 'rgba(255,255,255,.7)'; ellipse(ctx, 0, 28, 210, 10); ctx.fill(); ctx.restore(); }
// ---------- animals ----------
function drawPigeon(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip || 1), s);
  const peck = o.fly ? 0 : Math.max(0, Math.sin(t * 6 + (o.ph || 0))) ** 6;
  if (o.fly) { const f = Math.sin(t * 22 + (o.ph || 0)); ellipse(ctx, 0, -40, 46, 26); fillStroke(ctx, '#9aa3b2', 5); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-10, -50); ctx.quadraticCurveTo(-20, -50 - 80 * f * d, -60, -60 - 70 * f); ctx.lineTo(15, -48); ctx.closePath(); fillStroke(ctx, '#b4bcc8', 5); } circle(ctx, 42, -58, 20); fillStroke(ctx, '#7f8798', 5); circle(ctx, 48, -62, 4); ctx.fillStyle = INK; ctx.fill(); path(ctx, [[60, -58], [74, -54], [60, -50]]); fillStroke(ctx, '#e8a33a', 3); ctx.restore(); return; }
  line(ctx, -6, -10, -10, 10, 5, '#e2725b'); line(ctx, 8, -10, 10, 10, 5, '#e2725b');
  ctx.beginPath(); ctx.moveTo(-60, -40); ctx.quadraticCurveTo(-40, -75, 10, -60); ctx.quadraticCurveTo(45, -30, 10, -8); ctx.quadraticCurveTo(-35, -5, -60, -40); fillStroke(ctx, '#9aa3b2', 5);
  ctx.beginPath(); ctx.moveTo(-50, -45); ctx.quadraticCurveTo(-20, -62, 10, -45); ctx.quadraticCurveTo(-15, -30, -50, -45); fillStroke(ctx, '#b4bcc8', 4);
  ctx.save(); ctx.translate(20, -55); ctx.rotate(peck * 1.1); circle(ctx, 14, -16, 19); fillStroke(ctx, '#7f8798', 5); ctx.fillStyle = 'rgba(110,200,150,.6)'; ellipse(ctx, 4, -2, 12, 8); ctx.fill(); circle(ctx, 20, -20, 4); ctx.fillStyle = INK; ctx.fill(); path(ctx, [[30, -16], [44, -12], [30, -8]]); fillStroke(ctx, '#e8a33a', 3); ctx.restore();
  ctx.restore();
}
function drawDog(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip || 1), s); const run = o.run ? t * 14 : 0, col = o.col || '#d9a066';
  for (const [lx, ph] of [[-55, 0], [-30, Math.PI], [40, Math.PI], [62, 0]]) { const a = o.run ? Math.sin(run + ph) * .5 : 0; ctx.save(); ctx.translate(lx, -50); ctx.rotate(a); line(ctx, 0, 0, 0, 48, 14); line(ctx, 0, 0, 0, 48, 7, col); ctx.restore(); }
  const wag = Math.sin(t * 18) * .5; ctx.save(); ctx.translate(-78, -78); ctx.rotate(-.8 + wag); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -40, 10, -60); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
  rrect(ctx, -90, -100, 175, 62, 30); fillStroke(ctx, col, 6); ellipse(ctx, -20, -70, 30, 18); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  circle(ctx, 95, -118, 42); fillStroke(ctx, col, 6); ellipse(ctx, 130, -105, 26, 18); fillStroke(ctx, mix(col, '#ffffff', .4), 5); circle(ctx, 152, -110, 8); ctx.fillStyle = INK; ctx.fill();
  circle(ctx, 104, -128, 8); ctx.fillStyle = INK; ctx.fill(); circle(ctx, 101, -131, 3); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.save(); ctx.translate(72, -140); ctx.rotate(.5 + Math.sin(t * 9) * .1); ellipse(ctx, 0, 22, 16, 30); fillStroke(ctx, mix(col, '#000000', .3), 5); ctx.restore();
  if (o.tongue !== false) { ellipse(ctx, 135, -84, 9, 14); fillStroke(ctx, '#ef6f7c', 4); }
  rrect(ctx, 66, -98, 50, 12, 5); fillStroke(ctx, o.collar || '#e0392f', 4);
  ctx.restore();
}
// ---------- weather ----------
function drawRain(ctx, t, amt = 1, wind = .25, x0 = -200, x1 = 1300, y0 = -300, y1 = 2200) {
  const R = rng(31); ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  const n = 160 * amt; for (let i = 0; i < n; i++) { const sp = 1800 + R() * 900, x = x0 + R() * (x1 - x0), ph = R(); const y = y0 + ((ph * (y1 - y0) + t * sp) % (y1 - y0)); const xx = x + (y - y0) * wind; ctx.moveTo(xx, y); ctx.lineTo(xx - wind * 50, y - 50); }
  ctx.stroke(); ctx.restore();
}
function drawSplashes(ctx, t, y, x0 = -100, x1 = 1200, n = 26) { const R = rng(41); ctx.save(); ctx.strokeStyle = 'rgba(210,230,255,.7)'; ctx.lineWidth = 3; for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), ph = (t * 2.2 + R()) % 1; ctx.globalAlpha = 1 - ph; ellipse(ctx, x, y + R() * 300, 8 + ph * 30, 3 + ph * 8); ctx.stroke(); } ctx.restore(); }
function drawSnow(ctx, t, amt = 1, x0 = -200, x1 = 1300, y0 = -300, y1 = 2200) { const R = rng(51); ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 140 * amt; i++) { const sp = 80 + R() * 140, r = 3 + R() * 7, x = x0 + R() * (x1 - x0) + Math.sin(t * 1.5 + i) * 30, y = y0 + ((R() * (y1 - y0) + t * sp) % (y1 - y0)); circle(ctx, x, y, r); ctx.fill(); } }
function drawMotes(ctx, t, n = 40, a = .5) { const R = rng(61); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = R() * 1300 - 100 + Math.sin(t * .4 + i) * 40, y = R() * 2000 - 50 - ((t * 20 * (1 + R())) % 300); circle(ctx, x, y, 2 + R() * 4); ctx.fillStyle = `rgba(255,240,200,${a * (.3 + .7 * Math.abs(Math.sin(t + i)))})`; ctx.fill(); } ctx.restore(); }
// raining money: bills flutter down from t0 (shot time)
function drawMoneyRain(ctx, t, n = 22, x0 = -100, x1 = 1200, y0 = -300, speed = 380, seed = 71) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0) + Math.sin(t * 2.5 + i) * 60, y = y0 + R() * 600 + t * speed * (.7 + R() * .5), rot = Math.sin(t * 3 + i) * .9; if (R() < .3) drawCoin(ctx, x, y, 26, t * 8 + i); else drawBill(ctx, x, y, 1.1, rot); }
}
// background walkers on a sidewalk line: wraps across [x0, x1]
const CROWD_LOOKS = [
  { cols: PAL.blue, hair: 'part', hairCol: '#3a2418' }, { cols: ['#ff8a3d', '#ff8a3d'], hair: 'ponytail', hairCol: '#7a4a2c' }, { outfit: 'suit', jacket: '#3b3f4a', tie: '#2f63c9', hat: 'none', hair: 'slick', hairCol: '#222' },
  { cols: PAL.green, hat: 'cap', hatCol: '#e0392f' }, { outfit: 'hoodie', jacket: '#7a4bc4', hair: 'curly', hairCol: '#2a1a12' }, { outfit: 'dress', cols: PAL.purple, hair: 'long', hairCol: '#c98a3a' },
  { cols: PAL.navy, hat: 'beanie', hatCol: '#2f9a4a' }, { outfit: 'tee', cols: ['#e0392f', '#e0392f'], hair: 'spiky', hairCol: '#e8b24a' },
];
function drawCrowd(ctx, y, t, o = {}) {
  const R = rng(o.seed || 81), n = o.n || 6, x0 = o.x0 ?? -200, x1 = o.x1 ?? 1300, s = o.s || 300;
  const list = []; for (let i = 0; i < n; i++) { const sp = (40 + R() * 70) * (R() < .5 ? -1 : 1) * (o.speed ?? 1); const look = CROWD_LOOKS[(R() * CROWD_LOOKS.length) | 0]; const span = x1 - x0; let x = ((R() * span + t * sp) % span + span) % span + x0; list.push({ x, sp, look, ss: s * (.85 + R() * .3), phone: R() < .3, dy: R() * (o.depth || 0) }); }
  list.sort((a, b) => a.dy - b.dy);
  for (const p of list) { const tt = t * 1.4 + p.x * .01; const g = walk(tt, { speed: 8 + (p.ss % 3) }); drawStick(ctx, Object.assign({ hat: 'none', belt: false }, p.look, { x: p.x, y: y + p.dy, s: p.ss, flip: p.sp > 0 ? 1 : -1, t, gait: g, arms: p.phone ? { L: g.arms.L, R: [1.2, -1.9] } : undefined, face: { eyes: 'normal', mouth: p.phone ? 'flat' : 'smile', look: [p.phone ? .4 : .7, p.phone ? .6 : 0] }, prop: p.phone ? HOLD.phone() : null, alpha: o.alpha })); }
}
// (the old helpers swung both legs the same way; these use the proper gait from folio.js)
const walkLegsW = (t, sp = 9, amp = .5) => gait(t, { speed: sp, stride: amp }).legs;
const walkArmsW = (t, sp = 9, amp = .5) => gait(t, { speed: sp, armSwing: amp }).arms;
