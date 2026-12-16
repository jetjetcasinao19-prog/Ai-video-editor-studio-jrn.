// ---------- world kit: city, roads, cars, nature, animals, weather ----------
// Everything is drawn in world pixels (the 1080x1920 frame before the camera). Use with applyCam(ctx, cam, depth).
const _pats = new WeakMap();
function cachedPattern(ctx, key, w, h, draw) {
  let m = _pats.get(ctx); if (!m) { m = {}; _pats.set(ctx, m); }
  if (!m[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); m[key] = ctx.createPattern(c, 'repeat'); }
  return m[key];
}
function brickPattern(ctx, col = '#b5523b', mortar = '#e3cdb3') {
  return cachedPattern(ctx, 'brick' + col + mortar, 120, 60, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h); const R = rng(9);
    const row = (y, off) => { for (let x = -60 + off; x < w + 60; x += 60) { c.fillStyle = mix(col, R() < .5 ? '#000000' : '#ffffff', R() * .14); c.fillRect(x + 2, y + 2, 56, 26); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 2, y + 2, 56, 4); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 2, y + 24, 56, 4); } };
    row(0, 0); row(30, 30);
  });
}
function fillBricks(ctx, x, y, w, h, col, mortar, scale = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = brickPattern(ctx, col, mortar); ctx.fillRect(0, 0, w / scale + 1, h / scale + 1); ctx.restore();
}
// ---------- skies ----------
function drawSkyStops(ctx, stops, y0 = -600, y1 = 1300) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c));
  ctx.fillStyle = g; ctx.fillRect(-2500, y0 - 2500, 6080, y1 - y0 + 5000);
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
  let x = x0;
  while (x < x1) {
    const w = 70 + R() * 130, h = (o.h || 520) * (.35 + R() * .75); const top = base - h;
    ctx.fillStyle = col; ctx.fillRect(x, top, w, h + 4);
    if (R() < .3) { ctx.fillRect(x + w * .3, top - h * .12, w * .4, h * .12); if (R() < .5) { ctx.fillRect(x + w * .47, top - h * .32, w * .06, h * .2); } }
    if (R() < .35) { const tx = x + w * (.2 + R() * .5); ctx.fillRect(tx, top - 40, 30, 28); ctx.fillRect(tx + 2, top - 12, 3, 12); ctx.fillRect(tx + 25, top - 12, 3, 12); ctx.beginPath(); ctx.moveTo(tx - 3, top - 40); ctx.lineTo(tx + 15, top - 58); ctx.lineTo(tx + 33, top - 40); ctx.fill(); }
    if (o.windows !== false) { ctx.fillStyle = win; for (let wy = top + 18; wy < base - 20; wy += 34) for (let wx = x + 10; wx < x + w - 14; wx += 22) if (R() < (o.lit ?? .35)) ctx.fillRect(wx, wy, 9, 14); ctx.fillStyle = col; }
    x += w + 4 + R() * 10;
  }
}
// a facade: o = { brick, mortar, rows, cols, lit, awning:[c1,c2], sign:'DELI', signCol, fireEscape, cornice, night, door }
function drawBuilding(ctx, x, base, w, h, o = {}) {
  const top = base - h, R = rng(o.seed || (x * 7 + h) | 0);
  rrect(ctx, x, top, w, h, 0); fillStroke(ctx, o.brick || '#b5523b', 6);
  if (o.plain) { ctx.fillStyle = o.brick; ctx.fillRect(x, top, w, h); } else fillBricks(ctx, x + 3, top + 3, w - 6, h - 6, o.brick || '#b5523b', o.mortar || '#e3cdb3', o.brickScale || .7);
  ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, h); ctx.clip(); const sg = ctx.createLinearGradient(x, 0, x + w, 0); sg.addColorStop(0, 'rgba(255,240,220,.10)'); sg.addColorStop(1, 'rgba(30,10,40,.22)'); ctx.fillStyle = sg; ctx.fillRect(x, top, w, h); ctx.restore();
  // cornice
  if (o.cornice !== false) { rrect(ctx, x - 14, top - 10, w + 28, 30, 4); fillStroke(ctx, o.trim || '#e8dcc4', 5); for (let i = 0; i < w / 40; i++) { rrect(ctx, x + 6 + i * 40, top + 20, 16, 16, 2); fillStroke(ctx, o.trim || '#e8dcc4', 3); } }
  const rows = o.rows || Math.max(2, Math.floor((h - 260) / 150)), cols = o.cols || Math.max(2, Math.floor(w / 130));
  const gw = w / cols, ww = gw * .5, wh = 90;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + c * gw + (gw - ww) / 2, wy = top + 70 + r * 150; const lit = R() < (o.lit ?? (o.night ? .6 : .15));
    rrect(ctx, wx - 8, wy - 8, ww + 16, wh + 22, 3); fillStroke(ctx, o.trim || '#e8dcc4', 4);
    rrect(ctx, wx, wy, ww, wh, 2); fillStroke(ctx, lit ? (o.night ? '#ffd98a' : '#fff1bf') : (o.night ? '#1d2440' : '#6f9fc4'), 4);
    if (!lit) { ctx.save(); rrect(ctx, wx, wy, ww, wh, 2); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + ww * .2, wy + wh); ctx.lineTo(wx + ww * .7, wy); ctx.stroke(); ctx.restore(); }
    else if (R() < .5) { ctx.fillStyle = R() < .5 ? 'rgba(200,60,60,.45)' : 'rgba(60,120,200,.4)'; ctx.fillRect(wx, wy, ww * .3, wh); ctx.fillRect(wx + ww * .7, wy, ww * .3, wh); }
    line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 3); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 3);
  }
  if (o.fireEscape) { const fx = x + w * .12, fw = w * .5; for (let r = 0; r < rows; r++) { const fy = top + 70 + r * 150 + 110; line(ctx, fx, fy, fx + fw, fy, 6, '#2a2a30'); for (let i = 0; i <= 8; i++) line(ctx, fx + i * fw / 8, fy, fx + i * fw / 8, fy - 36, 3, '#2a2a30'); line(ctx, fx, fy - 36, fx + fw, fy - 36, 3, '#2a2a30'); if (r < rows - 1) line(ctx, fx + fw * .1, fy, fx + fw * .55, fy + 150 - 36, 5, '#2a2a30'); } }
  // street level shop
  const sy = base - 200;
  if (o.awning) { const [a, b] = o.awning; ctx.save(); path(ctx, [[x + 10, sy], [x + w - 10, sy], [x + w + 20, sy + 70], [x - 20, sy + 70]]); ctx.clip(); for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 2 ? a : b; ctx.fillRect(x - 30 + i * 40, sy - 5, 40, 80); } ctx.restore(); path(ctx, [[x + 10, sy], [x + w - 10, sy], [x + w + 20, sy + 70], [x - 20, sy + 70]]); fillStroke(ctx, null, 5); for (let i = 0; i < w / 40 + 1; i++) { ctx.beginPath(); ctx.arc(x - 20 + i * 40 + 20, sy + 70, 20, 0, Math.PI); ctx.fillStyle = i % 2 ? a : b; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } }
  if (o.sign) { rrect(ctx, x + w * .15, sy - 85, w * .7, 70, 8); fillStroke(ctx, o.signCol || '#1f3d2b', 5); text(ctx, o.sign, x + w / 2, sy - 50, 44, o.signText || '#ffe7a3', INK, 0, 'Poppins', 700); if (o.night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = o.signText || '#ffe7a3'; ctx.shadowBlur = 30; text(ctx, o.sign, x + w / 2, sy - 50, 44, o.signText || '#ffe7a3', null, 0, 'Poppins', 700); ctx.restore(); } }
  rrect(ctx, x + 20, sy + 80, w - 40, 120, 4); fillStroke(ctx, o.night ? '#ffcf7a' : '#3f5f78', 5);
  if (!o.night) { ctx.save(); rrect(ctx, x + 20, sy + 80, w - 40, 120, 4); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x + w * .3, base); ctx.lineTo(x + w * .45, sy + 80); ctx.stroke(); ctx.restore(); }
  if (o.door !== false) { rrect(ctx, x + w - 110, sy + 70, 70, 130, 4); fillStroke(ctx, o.doorCol || '#5a3420', 5); circle(ctx, x + w - 52, sy + 140, 5); ctx.fillStyle = '#e8c04a'; ctx.fill(); }
}
function drawSidewalk(ctx, y0, y1, x0 = -800, x1 = 1900, col = '#c9c3ba') {
  ctx.fillStyle = col; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = 'rgba(80,70,70,.35)'; ctx.lineWidth = 3;
  for (let x = Math.floor(x0 / 160) * 160; x < x1; x += 160) line(ctx, x, y0, x - 40, y1, 3, 'rgba(80,70,70,.3)');
  line(ctx, x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, 3, 'rgba(80,70,70,.25)');
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x0, y0, x1 - x0, 6);
}
function drawCurb(ctx, y, x0 = -800, x1 = 1900) { ctx.fillStyle = '#a8a29a'; ctx.fillRect(x0, y, x1 - x0, 26); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x0, y, x1 - x0, 6); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x0, y + 22, x1 - x0, 6); }
// road seen from the side: lane dashes scroll with `scroll` (pixels)
function drawRoad(ctx, y0, y1, scroll = 0, o = {}) {
  const x0 = o.x0 ?? -800, x1 = o.x1 ?? 1900;
  const g = ctx.createLinearGradient(0, y0, 0, y1); const rc = o.cols || (o.wet ? ['#2b2f3a', '#1d2029'] : ['#4a4c55', '#3a3c44']); g.addColorStop(0, rc[0]); g.addColorStop(1, rc[1]); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const R = rng(5); ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 140; i++) { ctx.fillRect(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 3 + R() * 5, 2); }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const cx = x0 + R() * (x1 - x0), cy = y0 + R() * (y1 - y0); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 30, cy + 8); ctx.lineTo(cx + 50, cy - 4); ctx.stroke(); }
  const my = (y0 + y1) / 2, dash = o.dash || 140, gap = o.gap || 110, off = ((scroll % (dash + gap)) + dash + gap) % (dash + gap);
  ctx.fillStyle = o.lineCol || '#f6d34a';
  if (o.center !== false) for (let x = x0 - off; x < x1; x += dash + gap) { rrect(ctx, x, my - 7, dash, 14, 4); ctx.fill(); }
  if (o.crosswalk != null) { ctx.fillStyle = 'rgba(245,245,240,.92)'; for (let i = 0; i < 6; i++) ctx.fillRect(o.crosswalk + i * 46 - (y1 - y0) * .0, y0 + 8, 26, y1 - y0 - 16); }
  if (o.manhole != null) { ellipse(ctx, o.manhole, my + (y1 - y0) * .25, 60, 18); fillStroke(ctx, '#3a3a40', 4); }
  if (o.wet) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R2 = rng(8); for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(255,${200 + R2() * 50 | 0},${120 + R2() * 100 | 0},.10)`; ctx.fillRect(x0 + R2() * (x1 - x0), y0 + 10, 30 + R2() * 40, y1 - y0 - 20); } ctx.restore(); }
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
  ellipse(ctx, 0, 2, old ? 230 : 250, 16); ctx.fillStyle = 'rgba(20,10,20,.28)'; ctx.fill();
  if (o.speed > .2) { for (let i = 0; i < 6; i++) { const yy = -150 + i * 22, l = 120 + (i * 53 % 90); line(ctx, -260 - l * (o.speed), yy, -240, yy, 6, `rgba(255,255,255,${.5 * o.speed})`); } }
  ctx.save(); ctx.translate(0, -wr + bob); if (o.squash) ctx.scale(1 + (1 - o.squash) * .5, o.squash); if (o.tilt) ctx.rotate(o.tilt);
  const lw = 6;
  if (old) {
    // running board, fenders, tall cabin, brass radiator
    rrect(ctx, -200, -10, 380, 16, 6); fillStroke(ctx, '#2c2a30', lw);
    for (const fx of wx) { ctx.beginPath(); ctx.arc(fx, 0, wr + 14, Math.PI, 0); ctx.lineTo(fx + wr + 26, 6); ctx.lineTo(fx - wr - 26, 6); ctx.closePath(); fillStroke(ctx, col, lw); }
    rrect(ctx, 40, -95, 150, 75, 10); fillStroke(ctx, col, lw);
    rrect(ctx, 180, -110, 30, 95, 6); fillStroke(ctx, '#d9a84a', lw); for (let i = 0; i < 5; i++) line(ctx, 186, -100 + i * 18, 204, -100 + i * 18, 3, '#8a6420');
    rrect(ctx, -190, -230, 240, 215, 14); fillStroke(ctx, col, lw);
    rrect(ctx, -200, -245, 260, 22, 8); fillStroke(ctx, mix(col, '#000000', .3), lw);
    for (const [wx0, ww] of [[-170, 95], [-60, 90]]) { rrect(ctx, wx0, -210, ww, 80, 6); fillStroke(ctx, o.night ? '#ffd98a' : '#bfe3f2', lw); ctx.save(); rrect(ctx, wx0, -210, ww, 80, 6); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx0 + ww * .2, -130); ctx.lineTo(wx0 + ww * .6, -210); ctx.stroke(); ctx.restore(); }
    circle(ctx, 200, -130, 18); fillStroke(ctx, '#f2e6b8', lw);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(-180, -222, 220, 10);
  } else {
    const L = fin ? 290 : 240;
    const body = () => { ctx.beginPath(); ctx.moveTo(-L + 10, -30); ctx.quadraticCurveTo(-L, -95, -L + 30, -110); if (fin) { ctx.lineTo(-L + 20, -150); ctx.lineTo(-L + 90, -115); } ctx.lineTo(L - 70, -118); ctx.quadraticCurveTo(L, -110, L - 5, -45); ctx.quadraticCurveTo(L, -10, L - 30, -5); ctx.lineTo(-L + 30, -5); ctx.quadraticCurveTo(-L + 8, -10, -L + 10, -30); ctx.closePath(); };
    const cab = () => { ctx.beginPath(); if (fin) { ctx.moveTo(-140, -116); ctx.lineTo(-90, -185); ctx.lineTo(70, -185); ctx.lineTo(120, -116); } else { ctx.moveTo(-170, -116); ctx.quadraticCurveTo(-140, -205, -80, -210); ctx.lineTo(50, -210); ctx.quadraticCurveTo(100, -205, 140, -116); } ctx.closePath(); };
    cab(); fillStroke(ctx, col, lw);
    body(); fillStroke(ctx, col, lw);
    ctx.save(); body(); ctx.clip();
    const sh = ctx.createLinearGradient(0, -120, 0, -5); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(30,10,30,.3)'); ctx.fillStyle = sh; ctx.fillRect(-L, -130, L * 2, 130);
    if (kind === 'taxi') { for (let i = 0; i < 22; i++) { ctx.fillStyle = i % 2 ? '#1a1a1f' : '#f7f2e2'; ctx.fillRect(-L + 30 + i * 20, -78, 20, 10); ctx.fillStyle = i % 2 ? '#f7f2e2' : '#1a1a1f'; ctx.fillRect(-L + 30 + i * 20, -68, 20, 10); } }
    if (o.stripe) { ctx.fillStyle = o.stripe; ctx.fillRect(-L, -70, L * 2, 14); }
    ctx.restore(); body(); fillStroke(ctx, null, lw);
    // windows
    const winCol = o.night ? '#2a3050' : '#a9dcef';
    ctx.beginPath(); if (fin) { ctx.moveTo(-125, -122); ctx.lineTo(-84, -176); ctx.lineTo(-10, -176); ctx.lineTo(-10, -122); } else { ctx.moveTo(-150, -122); ctx.quadraticCurveTo(-125, -192, -80, -196); ctx.lineTo(-25, -196); ctx.lineTo(-25, -122); } ctx.closePath(); fillStroke(ctx, winCol, lw - 1);
    ctx.beginPath(); if (fin) { ctx.moveTo(0, -122); ctx.lineTo(0, -176); ctx.lineTo(64, -176); ctx.lineTo(105, -122); } else { ctx.moveTo(-10, -122); ctx.lineTo(-10, -196); ctx.lineTo(45, -196); ctx.quadraticCurveTo(90, -190, 120, -122); } ctx.closePath(); fillStroke(ctx, winCol, lw - 1);
    if (o.driver) { ctx.save(); ctx.beginPath(); ctx.rect(-10, -200, 140, 80); ctx.clip(); drawStick(ctx, Object.assign({ s: 170, shadow: false, arms: { L: [1.3, -.6], R: [1.4, -.5] } }, o.driver, { x: 45, y: -122 + 170 * .58, flip: 1 })); ctx.restore(); }
    if (o.passenger) { ctx.save(); ctx.beginPath(); ctx.rect(-160, -200, 140, 80); ctx.clip(); drawStick(ctx, Object.assign({ s: 160, shadow: false }, o.passenger, { x: -85, y: -122 + 160 * .58, flip: 1 })); ctx.restore(); }
    if (o.face) { const f = o.face, look = f.look || [0, 0]; for (const ex of [30, 82]) { ellipse(ctx, ex, -160, 24, (f.wide ? 30 : 24) * (1 - (f.blink || 0) * .9)); fillStroke(ctx, '#fff', 5); circle(ctx, ex + 8 + look[0] * 8, -158 + look[1] * 8, f.wide ? 8 : 11); ctx.fillStyle = INK; ctx.fill(); } if (f.brow) { line(ctx, 10, -196 - f.brow * 8, 50, -192, 6); line(ctx, 64, -192, 104, -196 - f.brow * 8, 6); } if (f.mouth) { ctx.beginPath(); ctx.ellipse(L - 50, -40, 34, f.mouth === 'open' ? 22 : 8, 0, 0, TAU); fillStroke(ctx, '#5a1620', 5); } }
    ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-120, -128); ctx.lineTo(-95, -180); ctx.moveTo(10, -128); ctx.lineTo(35, -185); ctx.stroke(); ctx.restore();
    line(ctx, -18, -122, -18, -10, 4); line(ctx, 110, -110, 110, -10, 4, 'rgba(34,28,34,.6)');
    rrect(ctx, -60, -98, 30, 7, 3); ctx.fillStyle = '#d6d9de'; ctx.fill(); rrect(ctx, 60, -98, 30, 7, 3); ctx.fill();
    rrect(ctx, L - 20, -60, 28, 26, 8); fillStroke(ctx, '#c9ccd2', 4); rrect(ctx, -L - 6, -58, 26, 24, 8); fillStroke(ctx, '#c9ccd2', 4);
    ellipse(ctx, L - 22, -82, 14, 11); fillStroke(ctx, '#fff7cc', 4); rrect(ctx, -L + 12, -92, 14, 22, 4); fillStroke(ctx, '#e0392f', 4);
    if (kind === 'taxi' || o.sign) { rrect(ctx, -60, -246, 120, 38, 8); fillStroke(ctx, '#fff8e0', lw); text(ctx, o.sign || 'TAXI', 0, -226, 28, '#1a1a1f', null, 0, 'Poppins', 700); if (o.night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 40; rrect(ctx, -60, -246, 120, 38, 8); ctx.fillStyle = 'rgba(255,240,150,.4)'; ctx.fill(); ctx.restore(); } }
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
  circle(ctx, 0, 0, r); fillStroke(ctx, '#232127', 6);
  ctx.rotate(spin);
  ctx.strokeStyle = '#3b3840'; ctx.lineWidth = 5; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .86, Math.sin(a) * r * .86); ctx.lineTo(Math.cos(a) * r * .98, Math.sin(a) * r * .98); ctx.stroke(); }
  if (spokes) { circle(ctx, 0, 0, r * .72); fillStroke(ctx, '#d9c9a0', 5); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; line(ctx, 0, 0, Math.cos(a) * r * .7, Math.sin(a) * r * .7, 5, '#8a6a3a'); } circle(ctx, 0, 0, r * .18); fillStroke(ctx, '#b8902a', 4); }
  else { circle(ctx, 0, 0, r * .58); fillStroke(ctx, '#c9ccd4', 5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ellipse(ctx, Math.cos(a) * r * .32, Math.sin(a) * r * .32, r * .1, r * .07, a); ctx.fillStyle = '#7d828c'; ctx.fill(); } circle(ctx, 0, 0, r * .14); fillStroke(ctx, '#eef0f4', 3); }
  ctx.restore();
  ellipse(ctx, x - r * .3, y - r * .45, r * .25, r * .1, -.6); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
}
// ---------- street furniture ----------
function drawStreetLamp(ctx, x, base, h = 620, lit = 0) {
  rrect(ctx, x - 12, base - h, 24, h, 6); fillStroke(ctx, '#2c3a36', 5); rrect(ctx, x - 26, base - 40, 52, 40, 6); fillStroke(ctx, '#2c3a36', 5);
  ctx.beginPath(); ctx.moveTo(x, base - h); ctx.quadraticCurveTo(x + 10, base - h - 70, x + 90, base - h - 60); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#2c3a36'; ctx.stroke();
  path(ctx, [[x + 60, base - h - 62], [x + 120, base - h - 62], [x + 106, base - h - 30], [x + 74, base - h - 30]]); fillStroke(ctx, lit ? '#fff1b0' : '#d8e0dc', 5);
  if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + 90, base - h - 30, 5, x + 90, base - h + 200, 520); g.addColorStop(0, `rgba(255,220,140,${.45 * lit})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 70, base - h - 30); ctx.lineTo(x + 110, base - h - 30); ctx.lineTo(x + 420, base); ctx.lineTo(x - 240, base); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function drawTrafficLight(ctx, x, base, state = 'red', h = 560) {
  rrect(ctx, x - 10, base - h, 20, h, 4); fillStroke(ctx, '#3a3d44', 5); rrect(ctx, x - 40, base - h - 210, 80, 220, 14); fillStroke(ctx, '#2a2c33', 5);
  ['red', 'yellow', 'green'].forEach((c, i) => { const on = c === state; circle(ctx, x, base - h - 170 + i * 68, 26); fillStroke(ctx, on ? { red: '#ff3b3b', yellow: '#ffcc22', green: '#33dd66' }[c] : '#4a4c52', 4); if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, base - h - 170 + i * 68, 10, x, base - h - 170 + i * 68, 110); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 120, base - h - 290 + i * 68, 240, 240); ctx.restore(); } });
}
function drawHydrant(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -34, -110, 68, 110, 12); fillStroke(ctx, '#d8312b', 5); ctx.beginPath(); ctx.arc(0, -110, 34, Math.PI, 0); fillStroke(ctx, '#d8312b', 5); rrect(ctx, -54, -80, 108, 26, 10); fillStroke(ctx, '#c02a24', 5); rrect(ctx, -44, -10, 88, 14, 5); fillStroke(ctx, '#a82420', 4); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-22, -130, 10, 110); ctx.restore(); }
function drawTrashCan(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); path(ctx, [[-50, -150], [50, -150], [42, 0], [-42, 0]]); fillStroke(ctx, '#7c8a8e', 5); for (let i = -2; i <= 2; i++) line(ctx, i * 18, -140, i * 16, -8, 3, 'rgba(0,0,0,.25)'); rrect(ctx, -58, -165, 116, 20, 6); fillStroke(ctx, '#8f9ea2', 5); ctx.restore(); }
function drawMailbox(ctx, x, base) { rrect(ctx, x - 50, base - 170, 100, 150, 30); fillStroke(ctx, '#2b5fb5', 5); rrect(ctx, x - 36, base - 140, 72, 16, 5); fillStroke(ctx, '#1d4180', 4); rrect(ctx, x - 44, base - 20, 20, 20, 3); fillStroke(ctx, '#1d4180', 4); rrect(ctx, x + 24, base - 20, 20, 20, 3); fillStroke(ctx, '#1d4180', 4); }
// ---------- nature ----------
function drawTree(ctx, x, base, s = 1, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const sway = Math.sin(t * 1.3 + x * .01) * .03;
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-14, -150, -18, -260); ctx.lineTo(18, -260); ctx.quadraticCurveTo(14, -150, 26, 0); ctx.closePath(); fillStroke(ctx, o.trunk || '#7a4a2c', 6);
  line(ctx, -2, -180, -60, -250, 10); line(ctx, -2, -180, -60, -250, 5, o.trunk || '#7a4a2c');
  ctx.rotate(sway); const R = rng(o.seed || 3); const blobs = []; for (let i = 0; i < 9; i++) blobs.push([(R() - .5) * 220, -300 - R() * 200, 70 + R() * 50]);
  const leaf = o.leaf || (o.autumn ? '#e8912e' : '#4caf50');
  ctx.beginPath(); blobs.forEach(b => { ctx.moveTo(b[0] + b[2], b[1]); ctx.arc(b[0], b[1], b[2], 0, TAU); }); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = leaf; ctx.fill();
  ctx.beginPath(); blobs.forEach(b => { ctx.moveTo(b[0] + b[2] * .4, b[1] + b[2] * .2); ctx.arc(b[0] + b[2] * .25, b[1] + b[2] * .3, b[2] * .6, 0, TAU); }); ctx.fillStyle = 'rgba(20,60,30,.22)'; ctx.fill();
  ctx.beginPath(); blobs.forEach(b => { ctx.moveTo(b[0] - b[2] * .1, b[1] - b[2] * .3); ctx.arc(b[0] - b[2] * .3, b[1] - b[2] * .3, b[2] * .35, 0, TAU); }); ctx.fillStyle = 'rgba(255,255,200,.25)'; ctx.fill();
  if (o.fruit) { ctx.fillStyle = o.fruit; blobs.slice(0, 6).forEach(b => { circle(ctx, b[0] + b[2] * .3, b[1] + b[2] * .2, 12); ctx.fill(); }); }
  ctx.restore();
}
function drawGrass(ctx, y, x0, x1, t, o = {}) {
  const R = rng(o.seed || 11), h = o.h || 60, dens = o.dens || 9;
  ctx.fillStyle = o.ground || '#5cb85c'; ctx.fillRect(x0, y, x1 - x0, o.depth || 400);
  ctx.lineCap = 'round';
  for (let x = x0; x < x1; x += dens) {
    const hh = h * (.5 + R() * .8), lean = Math.sin(t * 2 + x * .02) * 10 * (o.wind ?? 1) + (R() - .5) * 10;
    ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.quadraticCurveTo(x + lean * .3, y - hh * .5, x + lean, y - hh); ctx.lineWidth = 5; ctx.strokeStyle = R() < .5 ? (o.dark || '#3f9a46') : (o.light || '#7fd06e'); ctx.stroke();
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
    path(ctx, pts); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = mix(c, '#000000', .25); ctx.stroke();
    ctx.save(); path(ctx, pts); ctx.clip();
    for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; if (p[1] < base - h * .6) { const q = pts[i + 1]; path(ctx, [[p[0], p[1]], [p[0] + (q[0] - p[0]) * .9, p[1] + (q[1] - p[1]) * .9], [p[0], p[1] + 900]]); ctx.fillStyle = 'rgba(20,20,50,.16)'; ctx.fill(); if (o.snow !== false) { path(ctx, [[p[0] - 60, p[1] + 70], [p[0], p[1] - 2], [p[0] + 55, p[1] + 60], [p[0] + 25, p[1] + 48], [p[0], p[1] + 75], [p[0] - 25, p[1] + 50]]); ctx.fillStyle = '#f7fbff'; ctx.fill(); } } }
    ctx.restore();
  });
}
function drawRock(ctx, x, base, s = 1, seed = 1, col = '#9a96a0') {
  const R = rng(seed); const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; pts.push([x + Math.cos(a) * s * (90 + R() * 30), base + Math.sin(a) * s * (60 + R() * 40)]); }
  path(ctx, pts); fillStroke(ctx, col, 5);
  ctx.save(); path(ctx, pts); ctx.clip(); ctx.fillStyle = 'rgba(30,20,40,.25)'; ctx.fillRect(x + s * 20, base - s * 120, s * 150, s * 130); ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, x - s * 35, base - s * 55, s * 30, s * 12, -.4); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(x - s * 10, base - s * 60); ctx.lineTo(x + s * 5, base - s * 35); ctx.lineTo(x - s * 5, base - s * 15); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,20,30,.5)'; ctx.stroke();
}
function drawRowboat(ctx, x, y, s, t, col = '#c0562e') { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 5 * s); ctx.rotate(Math.sin(t * 1.5) * .03); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-170, -50); ctx.lineTo(170, -50); ctx.quadraticCurveTo(150, 20, 100, 25); ctx.lineTo(-100, 25); ctx.quadraticCurveTo(-150, 20, -170, -50); fillStroke(ctx, col, 6); rrect(ctx, -175, -62, 350, 16, 6); fillStroke(ctx, '#e8c48a', 5); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-100, 0, 200, 22); ctx.fillStyle = 'rgba(255,255,255,.7)'; ellipse(ctx, 0, 28, 210, 10); ctx.fill(); ctx.restore(); }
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
  for (const p of list) { const tt = t * 1.4 + p.x * .01; drawStick(ctx, Object.assign({ hat: 'none', belt: false }, p.look, { x: p.x, y: y + p.dy, s: p.ss, flip: p.sp > 0 ? 1 : -1, t, legs: walkLegsW(tt), arms: p.phone ? { L: [.4 - Math.sin(tt * 9) * .4, -.3], R: [1.2, -1.9] } : walkArmsW(tt), bob: -Math.abs(Math.sin(tt * 9)) * .012, face: { eyes: 'normal', mouth: p.phone ? 'flat' : 'smile', look: [p.phone ? .4 : .7, p.phone ? .6 : 0] }, prop: p.phone ? HOLD.phone() : null, alpha: o.alpha })); }
}
const walkLegsW = (t, sp = 9, amp = .5) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArmsW = (t, sp = 9, amp = .5) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });
