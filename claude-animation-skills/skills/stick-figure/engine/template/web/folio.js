// ---------- FOLIO: The Origin of Things host (main character) + walk/run cycles ----------
// drawFolio(ctx, { x, y, s, flip, t, view: 'front'|'side'|'back', face: { eyes, mouth, look, brow, blink }, arms, legs,
//                  gait: walk(t)|run(t)|..., lean, bob, squash, headTilt, prop, shadow, live, talk, scroll })
// Same rig conventions as drawStick: feet at (x, y), s = height in px, arms/legs = [outward angle, bend] per side or { ik }.
// Expressions from the model sheet: face.eyes 'smug' | 'think' | 'excited' | 'determined' (+ normal, wide, shock, happy,
// closed, worried, spiral, star, x); face.mouth 'smile' | 'smirk' | 'o' | 'open' | 'grin' | 'frown' | 'flat' | 'wavy' | 'shout' | 'talk'.
const FOLIO = {
  hair: '#3b2418', hairHi: '#5a3826', skin: '#fbe7cf', skinSh: '#ecd0b2', coat: '#7a2626', coatSh: '#5c1a1c', collar: '#6a1f22',
  cuff: '#9a3a32', shirt: '#f3ead8', gold: '#e0a92e', goldSh: '#a8741a', belt: '#4a2c1c', pants: '#2a1d1a', boot: '#4a2e22', bootSh: '#33201a',
  paper: '#f0d49e', paperSh: '#c9a26a', glove: '#ffffff', ink: '#221c22',
};
// ---------- gaits (work for drawStick and drawFolio) ----------
// rig angles: leg/arm [a1, a2] where a1 is measured outward per side. A profile swing of phi (forward = facing direction)
// is a1 = side * phi; a knee/elbow bend k backward/forward is a2 = -side * k / +side * k.
function _leg(side, phi, knee) { return [side * phi, -side * knee]; }
function _arm(side, psi, elbow, out = .1) { return [side * psi + out, side * elbow]; }
// a gait returns { legs, arms, bob, lean, squash, profile, swing } — spread it into the figure options
function gait(t, o = {}) {
  const sp = o.speed || 8.5, p = t * sp, A = o.stride ?? .5, K = o.knee ?? .95, armA = o.armSwing ?? .55, el = o.elbow ?? .35, B = o.bounce ?? .014;
  const leg = off => { const q = p + off, phi = A * Math.sin(q); const swing = Math.max(0, Math.cos(q)); return { phi, knee: .06 + K * Math.pow(swing, 1.6) }; };
  const L = leg(0), R = leg(Math.PI);
  return {
    legs: { L: _leg(-1, L.phi, L.knee), R: _leg(1, R.phi, R.knee) },
    arms: { L: _arm(-1, -armA * Math.sin(p), el + .25 * Math.max(0, -Math.sin(p))), R: _arm(1, armA * Math.sin(p), el + .25 * Math.max(0, Math.sin(p))) },
    bob: -B * Math.cos(2 * p) + (o.lift || 0), lean: o.lean ?? .04, squash: 1 - (o.squashAmt ?? 0) * Math.max(0, -Math.cos(2 * p)) ** 4,
    profile: true, swing: Math.sin(p), phase: p,
  };
}
const walk = (t, o = {}) => gait(t, Object.assign({ speed: 8.5, stride: .48, knee: .9, armSwing: .5, elbow: .35, bounce: .014, lean: .04 }, o));
const strut = (t, o = {}) => gait(t, Object.assign({ speed: 7.5, stride: .42, knee: .7, armSwing: .25, elbow: .2, bounce: .02, lean: -.03 }, o));
const sneak = (t, o = {}) => gait(t, Object.assign({ speed: 6, stride: .55, knee: 1.4, armSwing: .2, elbow: 1.3, bounce: .02, lean: .14, lift: .03 }, o));
const run = (t, o = {}) => { const g = gait(t, Object.assign({ speed: 15, stride: .95, knee: 1.9, armSwing: 1.05, elbow: 1.45, bounce: .035, lean: .2, squashAmt: .06 }, o)); g.bob -= .02; return g; };
const sprint = (t, o = {}) => run(t, Object.assign({ speed: 19, stride: 1.1, knee: 2.1, lean: .3 }, o));
// on-the-spot: nervous jog, a jump with anticipation + squash, a cartoon "scramble" (legs a blur before take-off)
function jumpPose(k) { // k: 0..1 through the jump
  if (k < .25) { const a = k / .25; return { legs: { L: _leg(-1, .1, .9 * a), R: _leg(1, .1, .9 * a) }, arms: { L: _arm(-1, -.6 * a, .4), R: _arm(1, -.6 * a, .4) }, bob: .06 * a, squash: 1 - .12 * a, lean: .1 * a }; }
  const a = clamp((k - .25) / .75), air = Math.sin(a * Math.PI);
  return { legs: { L: _leg(-1, .3 * air, 1.2 * air), R: _leg(1, -.2 * air, .9 * air) }, arms: { L: [2.7, .3], R: [2.7, .3] }, bob: -.35 * air, squash: 1 + .1 * air * (a < .5 ? 1 : -.4), lean: -.05 };
}
function scramble(t) { const g = run(t, { speed: 34, stride: .9, knee: 2.2, armSwing: 1.2 }); g.bob = -.01; g.lean = -.12; return g; }
// smooth step-along helper: x position for a walker that starts at x0 and moves at v px/s, with the cycle locked to the distance
const stepX = (x0, v, t) => x0 + v * t;

// ---------- drawing ----------
function _pathSmooth(ctx, pts, tips) {
  ctx.beginPath(); const n = pts.length; const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(pts[n - 1], pts[0]); ctx.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mm = mid(p, q); if (tips && tips[i]) { ctx.lineTo(p[0], p[1]); ctx.lineTo(mm[0], mm[1]); } else ctx.quadraticCurveTo(p[0], p[1], mm[0], mm[1]); }
  ctx.closePath();
}
// hair: front three-quarter, swept up and to his left with a lock over the forehead; [x, y, tip] in head radii
const HAIR_FRONT = [[-.95, .78, 1], [-.72, .38], [-1.22, .28, 1], [-1.0, -.08], [-1.38, -.48, 1], [-.98, -.72], [-.9, -1.12, 1], [-.32, -1.08], [.32, -1.78, 1], [.42, -1.12], [1.02, -1.02, 1], [.92, -.72], [1.18, -.42, 1], [.92, -.36], [.74, -.58], [.56, -.22, 1], [.3, -.56], [.02, -.14, 1], [-.28, -.46], [-.52, .1, 1], [-.6, .42]];
const HAIR_SIDE = [[-1.05, .7, 1], [-.85, .35], [-1.35, .22, 1], [-1.05, -.15], [-1.45, -.55, 1], [-.95, -.78], [-.95, -1.2, 1], [-.35, -1.05], [.25, -1.72, 1], [.35, -1.1], [.95, -.98, 1], [.8, -.7], [.95, -.4, 1], [.6, -.5], [.4, -.2, 1], [.15, -.5], [-.15, -.15], [-.35, .3], [-.6, .55]];
const HAIR_BACK = [[-1.05, .7, 1], [-.75, .5], [-1.35, .35, 1], [-1.05, .05], [-1.45, -.35, 1], [-1.0, -.6], [-1.1, -1.1, 1], [-.5, -.95], [-.25, -1.4, 1], [.05, -1.0], [.5, -1.6, 1], [.45, -1.0], [1.05, -1.05, 1], [.95, -.62], [1.4, -.35, 1], [1.05, -.1], [1.35, .35, 1], [.95, .4], [1.0, .75, 1], [.55, .55], [.3, .85, 1], [0, .6], [-.3, .9, 1], [-.5, .58]];
function drawFolioHair(ctx, view, hx, hy, hr, sway, lw) {
  const pts0 = view === 'side' ? HAIR_SIDE : view === 'back' ? HAIR_BACK : HAIR_FRONT;
  const pts = pts0.map(([x, y, tip]) => { const w = tip ? 1 : .4; return [hx + (x + sway[0] * w * (y < 0 ? .6 : 1)) * hr, hy + (y + sway[1] * w) * hr]; });
  const tips = pts0.map(p => !!p[2]);
  _pathSmooth(ctx, pts, tips); ctx.fillStyle = FOLIO.hair; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = FOLIO.ink; ctx.lineJoin = 'round'; ctx.stroke();
  // strand lines + a soft highlight
  ctx.save(); _pathSmooth(ctx, pts, tips); ctx.clip();
  ctx.strokeStyle = FOLIO.hairHi; ctx.lineWidth = lw * .55; ctx.lineCap = 'round';
  for (const [a, b, c, d] of [[-.6, -.7, -.1, -1.0], [.0, -.9, .3, -1.4], [-.9, -.2, -1.2, -.5], [.4, -.95, .8, -1.0]]) { ctx.beginPath(); ctx.moveTo(hx + a * hr, hy + b * hr); ctx.quadraticCurveTo(hx + (a + c) / 2 * hr, hy + (b + d) / 2 * hr - .1 * hr, hx + c * hr, hy + d * hr); ctx.stroke(); }
  ctx.restore();
}
// the folded paper scrap tucked into his hair (left side)
function drawFolioPaper(ctx, x, y, r, lw, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.35 * flip);
  path(ctx, [[-r * .55, r * .35], [r * .1, -r * .7], [r * .6, r * .25]]); fillStroke(ctx, FOLIO.paper, lw * .8);
  path(ctx, [[r * .1, -r * .7], [r * .6, r * .25], [r * .2, r * .1]]); ctx.fillStyle = FOLIO.paperSh; ctx.fill(); ctx.lineWidth = lw * .6; ctx.strokeStyle = FOLIO.ink; ctx.stroke();
  ctx.restore();
}
function drawFolioFace(ctx, hx, hy, hr, f, o, view) {
  const t = o.t || 0, lw = .011, side = view === 'side';
  const look = f.look || [0, 0], turn = side ? .62 : (f.turn ?? .22);
  const eyes = f.eyes || 'normal', blink = f.blink || 0;
  const ex = side ? [hx + hr * .55] : [hx + hr * (turn - .42), hx + hr * (turn + .42)];
  const ey = hy + hr * .05, gr = hr * .27;
  // brows
  const browUp = f.browUp || 0, ang = f.brow ?? ({ determined: .5, smug: -.2, think: -.25, worried: -.4, excited: -.2, shock: -.1 }[eyes] || 0);
  ex.forEach((x, i) => {
    const sd = side ? 1 : (i ? 1 : -1); const one = (f.browOne === sd) ? .08 * hr / hr : 0;
    const raise = eyes === 'smug' && sd === -1 ? .35 : eyes === 'think' && sd === 1 ? .3 : 0;
    const by = ey - gr - hr * (.22 + raise * .5 + browUp * .2 + one);
    ctx.save(); ctx.translate(x, by); ctx.rotate(-sd * ang * (eyes === 'worried' ? -1 : 1) * (side ? -1 : 1));
    ctx.beginPath(); ctx.moveTo(-gr * .95, gr * .12); ctx.quadraticCurveTo(0, -gr * .28, gr * .95, gr * .05); ctx.lineWidth = hr * .11; ctx.strokeStyle = FOLIO.ink; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  });
  // eyes inside round glasses
  ex.forEach((x, i) => {
    const sd = side ? 1 : (i ? 1 : -1);
    const big = eyes === 'excited' || eyes === 'wide' || eyes === 'shock';
    const er = gr * (big ? .72 : .62), pr = eyes === 'shock' ? er * .16 : big ? er * .34 : gr * .26;
    let lx = look[0], ly = look[1];
    if (eyes === 'think') { lx = look[0] || .7; ly = look[1] || -.7; } if (eyes === 'excited') { ly = look[1] || -.55; }
    if (eyes === 'smug' || eyes === 'determined') lx = look[0] || .8;
    const px = x + lx * er * .55, py = ey + ly * er * .55;
    ctx.lineWidth = lw; ctx.strokeStyle = FOLIO.ink; ctx.lineCap = 'round';
    if (eyes === 'happy' || eyes === 'closed') { ctx.beginPath(); ctx.arc(x, ey + (eyes === 'happy' ? er * .3 : 0), er * .7, eyes === 'happy' ? Math.PI * 1.1 : .15 * Math.PI, eyes === 'happy' ? Math.PI * 1.9 : .85 * Math.PI); ctx.lineWidth = hr * .08; ctx.stroke(); }
    else if (eyes === 'spiral') { ctx.beginPath(); for (let a = 0; a < 12; a += .3) { const r = .003 + a * er * .07; const qx = x + Math.cos(a + t * 9 * sd) * r, qy = ey + Math.sin(a + t * 9 * sd) * r; a ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); } ctx.lineWidth = hr * .06; ctx.stroke(); }
    else if (eyes === 'x') { line(ctx, x - er * .6, ey - er * .6, x + er * .6, ey + er * .6, hr * .08); line(ctx, x + er * .6, ey - er * .6, x - er * .6, ey + er * .6, hr * .08); }
    else if (eyes === 'star') star5(ctx, x, ey, er * .9, t * 2, '#ffd23a');
    else {
      const open = 1 - blink * .95;
      ellipse(ctx, x, ey, er, er * open); ctx.fillStyle = big ? '#fff' : FOLIO.skin; ctx.fill(); if (big) { ctx.lineWidth = hr * .045; ctx.strokeStyle = FOLIO.ink; ctx.stroke(); }
      ctx.save(); ellipse(ctx, x, ey, er, er * open); ctx.clip();
      circle(ctx, px, py, pr); ctx.fillStyle = FOLIO.ink; ctx.fill(); circle(ctx, px - pr * .35, py - pr * .35, pr * .3); ctx.fillStyle = '#fff'; ctx.fill();
      if (!big && blink > .5) { ctx.fillStyle = FOLIO.skin; ctx.fillRect(x - er * 1.2, ey - er * 1.2, er * 2.4, er * 2.4); line(ctx, x - er * .8, ey, x + er * .8, ey, hr * .06); }
      // lids: smug = heavy half lid, determined = flat angry lid, think = slight
      const lid = eyes === 'smug' ? .45 : eyes === 'determined' ? .5 : eyes === 'think' ? .2 : eyes === 'worried' ? .15 : 0;
      if (lid) { ctx.fillStyle = FOLIO.skin; ctx.beginPath(); const tilt = eyes === 'determined' ? sd * er * .5 : eyes === 'worried' ? -sd * er * .4 : 0; ctx.moveTo(x - er * 1.2, ey - er * 1.3); ctx.lineTo(x + er * 1.2, ey - er * 1.3); ctx.lineTo(x + er * 1.2, ey - er + er * 2 * lid + tilt); ctx.lineTo(x - er * 1.2, ey - er + er * 2 * lid - tilt); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - er * 1.2, ey - er + er * 2 * lid - tilt); ctx.lineTo(x + er * 1.2, ey - er + er * 2 * lid + tilt); ctx.lineWidth = hr * .07; ctx.stroke(); }
      ctx.restore();
    }
    // round wire glasses
    circle(ctx, x, ey, gr); ctx.lineWidth = hr * .055; ctx.strokeStyle = FOLIO.ink; ctx.stroke();
    ctx.save(); ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(x, ey, gr * .78, Math.PI * 1.15, Math.PI * 1.45); ctx.lineWidth = hr * .05; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  });
  if (!side) line(ctx, ex[0] + gr, ey - gr * .2, ex[1] - gr, ey - gr * .2, hr * .05);
  else line(ctx, ex[0] - gr, ey - gr * .1, hx - hr * .2, ey - gr * .3, hr * .045);
  // mouth
  const m = f.mouth || (o.talkOpen > .08 ? 'talk' : 'smile'), mx = side ? hx + hr * .62 : hx + hr * (turn + .02), my = hy + hr * .55, mw = hr * .2;
  ctx.lineWidth = hr * .07; ctx.strokeStyle = FOLIO.ink; ctx.lineCap = 'round';
  if (m === 'smile') { ctx.beginPath(); ctx.arc(mx, my - mw * .6, mw, .5, Math.PI - .5); ctx.stroke(); }
  else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - mw, my); ctx.quadraticCurveTo(mx + mw * .2, my + mw * .4, mx + mw * 1.1, my - mw * .35); ctx.stroke(); }
  else if (m === 'flat') line(ctx, mx - mw * .7, my, mx + mw * .7, my, hr * .07);
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(mx, my + mw * .7, mw * .7, Math.PI + .7, -.7); ctx.stroke(); }
  else if (m === 'o') { ellipse(ctx, mx, my + mw * .1, mw * .35, mw * .4); fillStroke(ctx, '#7a2630', hr * .06); }
  else if (m === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = mx - mw + i * mw / 4, yy = my + Math.sin(i * 1.6 + t * 12) * mw * .15; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  else {
    const open = m === 'talk' ? (o.talkOpen || 0) : m === 'shout' ? 1.3 : m === 'grin' ? .55 : 1;
    const w = mw * (m === 'grin' ? 1.25 : 1), h = mw * (.35 + .9 * open);
    const mp = () => { ctx.beginPath(); ctx.moveTo(mx - w, my - mw * .15); ctx.quadraticCurveTo(mx, my - mw * (m === 'grin' ? .05 : .3), mx + w, my - mw * .15); ctx.quadraticCurveTo(mx + w * .9, my + h, mx, my + h); ctx.quadraticCurveTo(mx - w * .9, my + h, mx - w, my - mw * .15); ctx.closePath(); };
    mp(); ctx.fillStyle = '#5a1620'; ctx.fill(); ctx.save(); mp(); ctx.clip();
    if (m === 'grin') { ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - mw * .4, w * 2, mw * .45); }
    ellipse(ctx, mx, my + h * .95, w * .6, h * .42); ctx.fillStyle = '#e8707a'; ctx.fill(); ctx.restore();
    mp(); ctx.lineWidth = hr * .06; ctx.stroke();
  }
}
function drawFolio(ctx, o) {
  if (o.live != null || o.talk) o = liveFigure(o);
  if (o.gait) { const g = o.gait; o = Object.assign({}, o, { legs: o.legs || g.legs, arms: o.arms || g.arms, bob: (o.bob || 0) + g.bob, lean: (o.lean || 0) + g.lean, squash: (o.squash || 1) * (g.squash || 1), swing: g.swing, view: o.view || 'side' }); }
  const s = o.s || 600, flip = o.flip || 1, view = o.view || 'front', side = view === 'side', back = view === 'back';
  const lw = .014, t = o.t || 0, ink = o.sil || FOLIO.ink, sil = o.sil;
  ctx.save(); ctx.translate(o.x, o.y); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.shadow !== false && !sil) { ctx.save(); ctx.scale(s, s); ellipse(ctx, 0, 0, .17 * (1 - Math.min(.5, -Math.min(0, o.bob || 0) * 2)), .03); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * flip, s * (o.squash || 1)); ctx.rotate(o.lean || 0); ctx.translate(0, o.bob || 0);
  const hipY = -.43, shY = -.635, hipW = side ? .02 : .04, shW = side ? .02 : .085;
  const legs = o.legs || { L: [.06, -.03], R: [.06, -.03] }, arms = o.arms || { L: [.25, -.25], R: [.25, -.25] };
  const sway = o.hairSway || [-(o.swing || 0) * .06 - (o.lean || 0) * .4, Math.max(0, -(o.bob || 0)) * 2];
  // --- legs + boots
  const drawLeg = (k, sd) => {
    const p = limbPts(sd * hipW, hipY, sd, legs[k][0], legs[k][1], .2, .2);
    ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]); ctx.lineWidth = .026; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineWidth = .016; ctx.strokeStyle = sil || FOLIO.pants; ctx.stroke();
    // boot: shaft along the lower shin + a foot pointing forward (side) or out (front)
    const [kx, ky] = p[1], [fx, fy] = p[2], bx = lerp(kx, fx, .3), by = lerp(ky, fy, .3);
    const ang = Math.atan2(fy - by, fx - bx);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang - Math.PI / 2);
    const L = Math.hypot(fx - bx, fy - by);
    rrect(ctx, -.028, -.012, .056, L + .012, .012); fillStroke(ctx, sil || FOLIO.boot, lw * .9);
    rrect(ctx, -.033, -.02, .066, .028, .01); fillStroke(ctx, sil || FOLIO.bootSh, lw * .8);
    ctx.restore();
    const toe = side || o.profile ? 1 : sd;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.max(-.5, Math.min(.5, (ang - Math.PI / 2) * .5)));
    ctx.beginPath(); ctx.moveTo(-toe * .03, -.035); ctx.lineTo(toe * .02, -.035); ctx.quadraticCurveTo(toe * .075, -.03, toe * .075, -.004); ctx.lineTo(toe * .075, .008); ctx.lineTo(-toe * .035, .008); ctx.closePath(); fillStroke(ctx, sil || FOLIO.boot, lw * .9);
    line(ctx, -toe * .035, .004, toe * .074, .004, .009, sil || FOLIO.bootSh); ctx.restore();
  };
  // far leg first in side view
  const legOrder = side ? (flip > 0 ? [['L', -1], ['R', 1]] : [['R', 1], ['L', -1]]) : [['L', -1], ['R', 1]];
  drawLeg(...legOrder[0]);
  // far arm (side view) behind the body
  const drawArm = (k, sd, front) => {
    let a1, a2; if (arms[k].ik) [a1, a2] = ik(sd, sd * shW, shY, arms[k].ik[0], arms[k].ik[1], .13, .125, arms[k].bend || 1); else [a1, a2] = arms[k];
    const p = limbPts(sd * shW, shY, sd, a1, a2, .13, .125);
    if (o.propBehind) o.propBehind(ctx, k, p[2], p[3], sd);
    // forearm: thin, skin coloured
    ctx.beginPath(); ctx.moveTo(...p[1]); ctx.lineTo(...p[2]); ctx.lineWidth = .028; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .014; ctx.strokeStyle = sil || FOLIO.skin; ctx.stroke();
    // sleeve: burgundy upper arm with a rolled cuff at the elbow
    ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineWidth = .048; ctx.strokeStyle = ink; ctx.stroke(); ctx.lineWidth = .03; ctx.strokeStyle = sil || (front ? FOLIO.coat : FOLIO.coatSh); ctx.stroke();
    const cx = lerp(p[0][0], p[1][0], .88), cy = lerp(p[0][1], p[1][1], .88), ca = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ca); rrect(ctx, -.018, -.03, .04, .06, .012); fillStroke(ctx, sil || FOLIO.cuff, lw * .8); ctx.restore();
    if (o.prop) o.prop(ctx, k, p[2], p[3], sd);
    circle(ctx, p[2][0], p[2][1], .03); fillStroke(ctx, sil || FOLIO.glove, lw);
    if (!sil) { circle(ctx, p[2][0] - .008, p[2][1] - .01, .01); ctx.fillStyle = 'rgba(220,225,240,.9)'; ctx.fill(); }
  };
  if (side) drawArm(flip > 0 ? 'L' : 'R', flip > 0 ? -1 : 1, false);
  else if (back) { drawArm('L', -1, true); drawArm('R', 1, true); }
  // --- torso: cropped coat with a big flared collar, gold button, belt with a scroll holster
  const tw = side ? .12 : .165, bw = side ? .115 : .15, tTop = -.66, tBot = -.455;
  const coat = () => { ctx.beginPath(); ctx.moveTo(-tw / 2, tTop + .02); ctx.quadraticCurveTo(-tw / 2 - .005, tBot + .02, -bw / 2, tBot); ctx.lineTo(bw / 2, tBot + .01); ctx.quadraticCurveTo(tw / 2 + .005, tBot + .02, tw / 2, tTop + .02); ctx.quadraticCurveTo(0, tTop - .015, -tw / 2, tTop + .02); ctx.closePath(); };
  // belt + legs top
  rrect(ctx, -bw / 2 + .005, tBot - .005, bw - .01, .03, .008); fillStroke(ctx, sil || FOLIO.belt, lw);
  if (!sil) { rrect(ctx, -.016, tBot - .002, .032, .024, .005); fillStroke(ctx, FOLIO.gold, lw * .6); }
  coat(); fillStroke(ctx, sil || FOLIO.coat, lw);
  if (!sil) {
    ctx.save(); coat(); ctx.clip(); ctx.fillStyle = 'rgba(40,0,10,.28)'; ctx.fillRect(tw * .12, tTop - .05, tw, .3); ctx.fillStyle = 'rgba(255,220,200,.12)'; ctx.fillRect(-tw / 2, tTop, tw * .18, .3);
    if (!back) { // open V showing the shirt and neck, lapels
      const vx = side ? .03 : 0; path(ctx, [[vx - .035, tTop], [vx + .035, tTop], [vx + .008, tTop + .12]]); ctx.fillStyle = FOLIO.shirt; ctx.fill();
      ctx.beginPath(); ctx.moveTo(vx - .035, tTop); ctx.lineTo(vx + .006, tTop + .13); ctx.lineTo(vx + .045, tTop + .005); ctx.lineWidth = lw * .8; ctx.strokeStyle = FOLIO.ink; ctx.stroke();
      line(ctx, vx + .006, tTop + .13, vx - .01, tBot, lw * .7, 'rgba(34,28,34,.6)');
    }
    ctx.restore(); coat(); fillStroke(ctx, null, lw);
    if (!back) { circle(ctx, (side ? .035 : .008), tTop + .135, .014); fillStroke(ctx, FOLIO.gold, lw * .6); circle(ctx, (side ? .031 : .004), tTop + .131, .004); ctx.fillStyle = '#fff3c0'; ctx.fill(); }
  }
  // neck
  if (!back) line(ctx, side ? .02 : 0, tTop - .005, side ? .03 : .005, tTop - .05, .03, sil || FOLIO.skin);
  // collar flaps (flared, pointing up and out)
  if (!sil) for (const sd of (side ? [-1] : [-1, 1])) { ctx.beginPath(); ctx.moveTo(sd * .012 + (side ? .02 : 0), tTop + .005); ctx.lineTo(sd * (side ? .07 : .085), tTop - .085); ctx.lineTo(sd * (side ? .085 : .1), tTop + .03); ctx.quadraticCurveTo(sd * .06, tTop + .05, sd * .03 + (side ? .02 : 0), tTop + .07); ctx.closePath(); fillStroke(ctx, FOLIO.collar, lw); }
  // scroll on the hip holster
  if (o.scroll !== false && !sil) { const hxs = side ? -.06 : -.07, hys = tBot + .03; ctx.save(); ctx.translate(hxs, hys); ctx.rotate(side ? .25 + (o.swing || 0) * .2 : -.35); rrect(ctx, -.018, -.005, .036, .1, .008); fillStroke(ctx, FOLIO.paper, lw * .7); for (const yy of [-.012, .095]) { rrect(ctx, -.022, yy, .044, .02, .006); fillStroke(ctx, FOLIO.gold, lw * .6); } rrect(ctx, -.024, .03, .048, .016, .004); fillStroke(ctx, FOLIO.belt, lw * .5); ctx.restore(); }
  drawLeg(...legOrder[1]);
  // --- head
  const hr = .16, hx = side ? .02 : 0, hy = -.8;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0); ctx.translate(-hx, -hy);
  circle(ctx, hx, hy, hr); fillStroke(ctx, sil || FOLIO.skin, lw);
  if (!sil) { ctx.save(); circle(ctx, hx, hy, hr); ctx.clip(); ctx.beginPath(); ctx.arc(hx, hy, hr + .01, 0, TAU); ctx.arc(hx + .03, hy - .025, hr * 1.02, 0, TAU, true); ctx.fillStyle = FOLIO.skinSh; ctx.fill(); ctx.restore(); }
  if (o.blush || (o.face && o.face.blush)) { for (const sd of [-1, 1]) { ellipse(ctx, hx + sd * hr * .55 + hr * .2, hy + hr * .42, hr * .18, hr * .1); ctx.fillStyle = 'rgba(240,120,120,.35)'; ctx.fill(); } }
  if (!back && !sil) drawFolioFace(ctx, hx, hy, hr, o.face || {}, o, view);
  drawFolioHair(ctx, side ? 'side' : back ? 'back' : 'front', hx, hy, hr, sway, lw);
  if (!sil && !back) drawFolioPaper(ctx, hx - hr * (side ? .55 : .72), hy - hr * (side ? .55 : .5), hr * .62, lw);
  if (back && !sil) drawFolioPaper(ctx, hx + hr * .65, hy - hr * .7, hr * .55, lw, -1);
  ctx.restore();
  // near arm on top
  if (side) drawArm(flip > 0 ? 'R' : 'L', flip > 0 ? 1 : -1, true);
  else if (!back) { drawArm('L', -1, true); drawArm('R', 1, true); }
  ctx.restore();
}
// Folio's signature props: the gold-capped scroll and the measuring tape that unrolls from it
const FHOLD = {
  scroll: (which = 'R', ang = -.4) => HOLD.at(c => { c.rotate(ang); rrect(c, -.022, -.12, .044, .14, .01); fillStroke(c, FOLIO.paper, .01); for (const yy of [-.135, .01]) { rrect(c, -.028, yy, .056, .026, .008); fillStroke(c, FOLIO.gold, .008); } }, which),
  spyglass: (which = 'R') => HOLD.at((c, a, side) => { c.rotate(-side * 1.35); rrect(c, -.02, -.2, .04, .2, .008); fillStroke(c, FOLIO.paper, .01); rrect(c, -.026, -.215, .052, .03, .008); fillStroke(c, FOLIO.gold, .008); circle(c, 0, -.215, .018); c.fillStyle = 'rgba(160,220,255,.8)'; c.fill(); }, which),
  tape: (len = .35, t = 0) => (c, k, h, a, side) => { if (k !== 'R') return; c.save(); c.translate(h[0], h[1]); c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= 12; i++) { const u = i / 12; c.lineTo(-side * u * len, Math.sin(u * 5 + t * 6) * .03 + u * .02); } c.lineWidth = .04; c.strokeStyle = FOLIO.ink; c.stroke(); c.lineWidth = .028; c.strokeStyle = FOLIO.paper; c.stroke(); for (let i = 1; i < 12; i++) { const u = i / 12; const x = -side * u * len, y = Math.sin(u * 5 + t * 6) * .03 + u * .02; line(c, x, y - .01, x, y + .002, .004, FOLIO.paperSh); } c.restore(); },
};
