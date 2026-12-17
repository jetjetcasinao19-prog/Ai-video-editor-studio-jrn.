// ---------- stick figure character ----------
const HEAD = '#f6f2ea', HEAD_SH = '#dcd5ca';
const PAL = {
  red: ['#e0392f', '#f6f1e8'], blue: ['#2f63c9', '#f6f1e8'], yellow: ['#f2b52a', '#f2b52a'],
  green: ['#3fa35b', '#3fa35b'], navy: ['#2a3f8f', '#f6f1e8'], purple: ['#7a4bc4', '#7a4bc4'],
};
function limbPts(ox, oy, side, a1, a2, l1, l2) {
  const ex = ox + side * Math.sin(a1) * l1, ey = oy + Math.cos(a1) * l1;
  const b = a1 + a2; const hx = ex + side * Math.sin(b) * l2, hy = ey + Math.cos(b) * l2;
  return [[ox, oy], [ex, ey], [hx, hy], b];
}
// clothes on the limbs: sleeves, trousers and bare skin read as real people while keeping the bold 2D ink.
// Off per figure with clothes:false, or for a whole reel with window.CHAR = { clothes: false }.
const CHAR = Object.assign({ clothes: true }, (typeof window !== 'undefined' && window.CHAR) || {});
function limbStroke(ctx, p, w, col, n = 3) { ctx.beginPath(); ctx.moveTo(...p[0]); for (let i = 1; i < n; i++) ctx.lineTo(...p[i]); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function clothLimb(ctx, p, col, w, upperOnly) {
  const q = upperOnly ? [p[0], [(p[0][0] + p[1][0] * 2) / 3 * 1, (p[0][1] + p[1][1] * 2) / 3]] : p, n = upperOnly ? 2 : 3;
  limbStroke(ctx, q, w + .016, INK, n); limbStroke(ctx, q, w, col, n);
  ctx.save(); ctx.translate(-w * .18, -w * .1); limbStroke(ctx, q, w * .28, 'rgba(255,255,255,.18)', n); ctx.restore();
  ctx.save(); ctx.translate(w * .22, w * .12); limbStroke(ctx, q, w * .3, 'rgba(10,5,20,.2)', n); ctx.restore();
}
function limbLooks(o, cols) {
  const k = o.outfit, skin = HEAD;
  const jacket = k === 'suit' ? (o.jacket || '#2e3442') : k === 'labcoat' ? (o.jacket || '#f7f7f4') : k === 'uniform' ? (o.jacket || '#25407a') : k === 'hoodie' ? (o.jacket || cols[0]) : cols[0];
  const arm = o.sleeve || (k === 'dress' ? skin : jacket), short = k === 'tee' || k === 'dress' || o.shortSleeves;
  const legs = o.pants || (k === 'dress' || o.skirt ? skin : k === 'suit' || k === 'uniform' ? jacket : k === 'labcoat' ? '#3b4150' : '#3c4a66');
  return { arm, short, legs, skin };
}
function drawStick(ctx, o) {
  if (o.live != null || o.talk) o = liveFigure(o);
  if (o.gait) { const g = o.gait; o = Object.assign({}, o, { legs: o.legs || g.legs, arms: o.arms || g.arms, bob: (o.bob || 0) + g.bob, lean: (o.lean || 0) + g.lean, squash: (o.squash || 1) * (g.squash || 1), profile: true }); }
  const s = o.s || 400, flip = o.flip || 1;
  const sil = o.sil; // silhouette colour or undefined
  const lw = .017, limbW = .028;
  const ink = sil || INK;
  const bounce = o.bob || 0;
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  // contact shadow
  if (o.shadow !== false && !sil) {
    const ss = o.shadowScale || 1; if (typeof softShadow === 'function') { softShadow(ctx, s * .03 * ss, 0, s * .26 * ss, s * .045 * ss, .42); softShadow(ctx, 0, 0, s * .12 * ss, s * .02 * ss, .4); }
    else { ctx.save(); ctx.scale(s, s); ellipse(ctx, 0, 0, .2 * ss, .035 * ss); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill(); ctx.restore(); }
  }
  ctx.scale(s * flip, s * (o.squash || 1)); ctx.scale(1, 1);
  ctx.rotate(o.lean || 0);
  ctx.translate(0, bounce);
  const legs = o.legs || { L: [.12, -.05], R: [.12, -.05] };
  const arms = o.arms || { L: [.35, -.15], R: [.35, -.15] };
  const hipY = -.3, shY = -.535;
  const dressed = !sil && CHAR.clothes && o.clothes !== false, LK = dressed ? limbLooks(o, o.cols || PAL.red) : null;
  // legs
  const legP = {};
  for (const [k, side] of [['L', -1], ['R', 1]]) {
    const [a1, a2] = legs[k];
    const p = limbPts(side * .055, hipY, side, a1, a2, .155, .155); legP[k] = p;
    if (dressed) clothLimb(ctx, p, LK.legs, LK.legs === LK.skin ? .03 : .05);
    else { ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]);
    ctx.lineWidth = limbW; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    ellipse(ctx, p[2][0] + (o.profile ? .022 : side * .022), p[2][1] + .004, dressed ? .048 : .042, dressed ? .025 : .022, 0); ctx.fillStyle = sil || o.shoes || (dressed ? '#2e2420' : ink); ctx.fill();
    if (dressed && !o.shoes) { ctx.lineWidth = .01; ctx.strokeStyle = INK; ctx.stroke(); }
    if (o.shoes && !sil) { ctx.lineWidth = .01; ctx.strokeStyle = INK; ctx.stroke(); ellipse(ctx, p[2][0] + (o.profile ? .03 : side * .03), p[2][1] - .006, .014, .006); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill(); }
  }
  // torso (bean)
  const tw = .25, tTop = -.62, tBot = -.27;
  const torso = () => { ctx.beginPath(); ctx.roundRect(-tw / 2, tTop, tw, tBot - tTop, [.1, .1, .12, .12]); };
  const cols = o.cols || PAL.red;
  if (sil) { torso(); ctx.fillStyle = sil; ctx.fill(); }
  else {
    torso(); ctx.fillStyle = cols[0]; ctx.fill();
    if (cols[1] !== cols[0]) {
      ctx.save(); torso(); ctx.clip(); ctx.fillStyle = cols[1];
      for (let i = 0; i < 6; i++) ctx.fillRect(-tw, tTop + .035 + i * .07, tw * 2, .035);
      ctx.restore();
    }
    if (o.outfit) drawOutfit(ctx, o, torso, tw, tTop, tBot, lw);
    if (o.vest) { ctx.save(); torso(); ctx.clip(); ctx.fillStyle = o.vest; ctx.fillRect(-tw / 2 - .01, tTop, .07, 1); ctx.fillRect(tw / 2 - .06, tTop, .07, 1); ctx.restore(); }
    if (o.belt !== false && !o.outfit) { ctx.save(); torso(); ctx.clip(); ctx.fillStyle = '#4a2c1c'; ctx.fillRect(-tw, -.34, tw * 2, .035); ctx.fillStyle = '#e8c04a'; ctx.fillRect(-.022, -.343, .044, .041); ctx.restore(); }
    shadeShape(ctx, torso, 1, .18, .38, [-tw / 2, tTop, tw, tBot - tTop]);
    if (dressed) { ctx.save(); torso(); ctx.clip(); const cg = ctx.createLinearGradient(-tw / 2, 0, tw / 2, 0); cg.addColorStop(0, 'rgba(255,248,230,.18)'); cg.addColorStop(.5, 'rgba(255,248,230,0)'); ctx.fillStyle = cg; ctx.fillRect(-tw, tTop, tw * 2, 1);
      const ng = ctx.createLinearGradient(0, tTop, 0, tTop + .07); ng.addColorStop(0, 'rgba(10,5,20,.35)'); ng.addColorStop(1, 'rgba(10,5,20,0)'); ctx.fillStyle = ng; ctx.fillRect(-tw, tTop, tw * 2, .07);
      ctx.beginPath(); ctx.moveTo(-.05, tBot - .02); ctx.quadraticCurveTo(-.02, tBot - .08, -.04, tBot - .13); ctx.moveTo(.06, tBot - .015); ctx.quadraticCurveTo(.035, tBot - .07, .05, tBot - .11); ctx.lineWidth = .006; ctx.strokeStyle = 'rgba(10,5,20,.22)'; ctx.stroke(); ctx.restore(); }
    torso(); fillStroke(ctx, null, lw);
  }
  // arms
  const handP = {};
  for (const [k, side] of [['L', -1], ['R', 1]]) {
    const al = o.armLen || 1;
    let a1, a2;
    if (arms[k].ik) [a1, a2] = ik(side, side * .1, shY, arms[k].ik[0], arms[k].ik[1], .14 * al, .13 * al, arms[k].bend || 1);
    else [a1, a2] = arms[k];
    const p = limbPts(side * .1, shY, side, a1, a2, .14 * al, .13 * al); handP[k] = p;
    if (o.propBehind) o.propBehind(ctx, k, p[2], p[3], side);
    if (dressed) { if (LK.short) clothLimb(ctx, p, LK.skin, .03); clothLimb(ctx, p, LK.short ? (LK.arm === LK.skin ? LK.skin : LK.arm) : LK.arm, LK.arm === LK.skin ? .03 : .048, LK.short && LK.arm !== LK.skin); }
    else { ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.lineTo(...p[2]);
    ctx.lineWidth = limbW; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    if (o.prop) o.prop(ctx, k, p[2], p[3], side);
    if (dressed) { circle(ctx, p[2][0], p[2][1], .034); ctx.fillStyle = HEAD; ctx.fill(); ctx.lineWidth = .011; ctx.strokeStyle = INK; ctx.stroke(); circle(ctx, p[2][0] + .008, p[2][1] + .008, .02); ctx.fillStyle = 'rgba(120,100,90,.18)'; ctx.fill(); }
    else { circle(ctx, p[2][0], p[2][1], .03); ctx.fillStyle = ink; ctx.fill(); }
  }
  // head
  const hr = .19, hx = 0, hy = -.765;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0); ctx.translate(-hx, -hy);
  if (sil) { circle(ctx, hx, hy, hr); ctx.fillStyle = sil; ctx.fill(); }
  else {
    circle(ctx, hx, hy, hr); ctx.fillStyle = HEAD; ctx.fill();
    ctx.save(); circle(ctx, hx, hy, hr); ctx.clip(); circle(ctx, hx - .05, hy - .045, hr * 1.02); ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.beginPath(); ctx.arc(hx, hy, hr + .01, 0, TAU); ctx.arc(hx - .045, hy - .04, hr * 1.0, 0, TAU, true); ctx.fillStyle = HEAD_SH; ctx.fill(); ctx.restore();
    if (CHAR.clothes && o.clothes !== false) { ctx.save(); circle(ctx, hx, hy, hr); ctx.clip(); const hg = ctx.createRadialGradient(hx - hr * .4, hy - hr * .45, hr * .05, hx, hy, hr * 1.1); hg.addColorStop(0, 'rgba(255,255,255,.55)'); hg.addColorStop(.45, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(120,90,110,.16)'); ctx.fillStyle = hg; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
      ellipse(ctx, hx + (o.face && o.face.turn || 0) * .06, hy + hr * .98, hr * .6, hr * .12); ctx.fillStyle = 'rgba(90,60,70,.12)'; ctx.fill(); ctx.restore(); }
    if (o.blush) { ellipse(ctx, hx - .1, hy + .06, .035, .02); ellipse(ctx, hx + .1, hy + .06, .035, .02); ctx.fillStyle = 'rgba(240,120,120,.35)'; ctx.fill(); }
    const fl = (o.face || {}).flush;
    if (fl) { ctx.save(); circle(ctx, hx, hy, hr); ctx.clip(); const g = ctx.createLinearGradient(0, hy - hr, 0, hy + hr); const c = fl === 'green' ? '90,190,90' : fl === 'blue' ? '110,150,230' : '235,60,50'; g.addColorStop(0, `rgba(${c},${(o.face.flushAmt || .75)})`); g.addColorStop(.75, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2); ctx.restore(); }
    if (o.rim) { ctx.save(); circle(ctx, hx, hy, hr); ctx.clip(); ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.arc(hx - .025, hy + .012, hr * .97, 0, TAU, true); ctx.fillStyle = o.rim; ctx.fill(); ctx.restore(); }
    if (o.hair) drawHair(ctx, o.hair, hx, hy, hr, o.hairCol || '#3a2418', lw, o.t || 0);
  }
  // hat
  const hat = o.hat || 'bandana';
  if (!sil) {
    if (hat === 'bandana') drawBandana(ctx, hx, hy, hr, o.hatCol || '#d8312b', o.dotCol || '#fff', lw);
    else if (hat === 'sailor') drawSailorHat(ctx, hx, hy, hr, lw);
    else if (hat === 'captain') drawCaptainHat(ctx, hx, hy, hr, lw);
    else if (hat !== 'none' && HATS[hat]) HATS[hat](ctx, hx, hy, hr, lw, o);
  }
  if (!sil) { circle(ctx, hx, hy, hr); fillStroke(ctx, null, lw); }
  // face
  drawFace(ctx, hx, hy, hr, o.face || {}, o, sil);
  if (!sil) drawFaceExtras(ctx, hx, hy, hr, o.face || {}, o, lw);
  ctx.restore();
  ctx.restore();
}
function drawBandana(ctx, hx, hy, hr, col, dot, lw) {
  const cut = hy - hr * .18;
  const shape = () => {
    ctx.beginPath(); ctx.arc(hx, hy, hr + .006, Math.PI + .52, -.52 + 0);
    ctx.quadraticCurveTo(hx + hr * .2, cut + .05, hx, cut + .03);
    ctx.quadraticCurveTo(hx - hr * .5, cut + .02, hx - hr * .86, cut + .02); ctx.closePath();
  };
  // knot tails (left side)
  ctx.beginPath(); ctx.moveTo(hx - hr * .85, cut - .01); ctx.quadraticCurveTo(hx - hr * 1.35, cut + .02, hx - hr * 1.32, cut + .12); ctx.lineTo(hx - hr * 1.12, cut + .05); ctx.closePath(); fillStroke(ctx, col, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .85, cut - .01); ctx.quadraticCurveTo(hx - hr * 1.45, cut - .06, hx - hr * 1.5, cut + .03); ctx.lineTo(hx - hr * 1.2, cut + .01); ctx.closePath(); fillStroke(ctx, col, lw);
  shape(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); shape(); ctx.clip();
  ctx.fillStyle = dot; const r = rng(7);
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) { circle(ctx, hx + i * .055 + (j % 2) * .027, hy - hr + .03 + j * .045, .012); ctx.fill(); }
  ctx.fillStyle = 'rgba(40,0,30,.18)'; ctx.fillRect(hx + hr * .35, hy - hr - .02, hr, hr);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, hx - hr * .35, hy - hr * .78, hr * .25, hr * .08, -.3); ctx.fill();
  ctx.restore();
  shape(); fillStroke(ctx, null, lw);
  circle(ctx, hx - hr * .9, cut + .0, .03); fillStroke(ctx, col, lw);
}
function drawSailorHat(ctx, hx, hy, hr, lw) {
  const top = hy - hr * .78;
  ctx.beginPath(); ctx.moveTo(hx - hr * .85, top + .02); ctx.quadraticCurveTo(hx - hr * .75, top - .2, hx, top - .21); ctx.quadraticCurveTo(hx + hr * .75, top - .2, hx + hr * .85, top + .02); ctx.closePath(); fillStroke(ctx, '#f8f8f6', lw);
  rrect(ctx, hx - hr * .95, top - .015, hr * 1.9, .05, .02); fillStroke(ctx, '#2a4f9e', lw);
  ctx.save(); ctx.beginPath(); ctx.moveTo(hx - hr * .85, top + .02); ctx.quadraticCurveTo(hx - hr * .7, top - .12, hx, top - .13); ctx.quadraticCurveTo(hx + hr * .7, top - .12, hx + hr * .85, top + .02); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(30,40,80,.12)'; ctx.fillRect(hx + hr * .3, top - .2, hr, .3); ctx.restore();
}
function drawCaptainHat(ctx, hx, hy, hr, lw) {
  const top = hy - hr * .7;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.35, top + .02); ctx.quadraticCurveTo(hx - hr * .6, top - .2, hx, top - .07); ctx.quadraticCurveTo(hx + hr * .6, top - .2, hx + hr * 1.35, top + .02); ctx.quadraticCurveTo(hx, top + .06, hx - hr * 1.35, top + .02); fillStroke(ctx, '#2b2230', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.2, top + .0); ctx.quadraticCurveTo(hx, top + .04, hx + hr * 1.2, top); ctx.lineWidth = .012; ctx.strokeStyle = '#e8c04a'; ctx.stroke();
}
function drawFace(ctx, hx, hy, hr, f, o, sil) {
  const turn = f.turn || 0;
  const ex = .072, ey = hy - .005, er = f.eyeR || .042;
  const look = f.look || [0, 0];
  const patch = o.patch; // {pos:-1..1, lift:0..1}
  const kind = f.eyes || 'normal';
  const glow = sil && o.eyesGlow;
  if (sil && !glow) return;
  for (const side of [-1, 1]) {
    const x = hx + side * ex + turn * .06, y = ey;
    // covered by patch?
    if (patch && Math.abs(patch.pos - side) < .35 && (patch.lift || 0) < .35) continue;
    const blink = f.blink || 0;
    const k = (f.eyesL && side < 0) ? f.eyesL : (f.eyesR && side > 0) ? f.eyesR : kind;
    ctx.lineWidth = .015; ctx.strokeStyle = glow ? '#fff' : INK; ctx.lineCap = 'round';
    if (k === 'squint') {
      ctx.beginPath(); ctx.moveTo(x - side * .035, y - .03); ctx.lineTo(x + side * .03, y); ctx.lineTo(x - side * .035, y + .03); ctx.stroke(); continue;
    }
    if (k === 'happy') { ctx.beginPath(); ctx.arc(x, y + .015, .032, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue; }
    if (k === 'spiral') {
      ctx.beginPath(); const rot = (o.t || 0) * 9 * side;
      for (let a = 0; a < 14; a += .3) { const r = .004 + a * .0032; const px = x + Math.cos(a + rot) * r, py = y + Math.sin(a + rot) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.lineWidth = .011; ctx.stroke(); continue;
    }
    if (k === 'heart') { const pulse = 1 + .12 * Math.sin((o.t || 0) * 14); ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse); ctx.beginPath(); ctx.moveTo(0, .035); ctx.bezierCurveTo(-.06, -.005, -.035, -.055, 0, -.025); ctx.bezierCurveTo(.035, -.055, .06, -.005, 0, .035); fillStroke(ctx, '#ff3b5c', .012); ctx.restore(); continue; }
    if (k === 'star') { star5(ctx, x, y, .045, (o.t || 0) * 2, '#ffd23a'); continue; }
    if (k === 'dollar') { circle(ctx, x, y, er * 1.15); fillStroke(ctx, '#fff', .013); utext(ctx, '$', x, y + .004, .07, '#2f9a4a', INK, .008); continue; }
    if (k === 'closed') { ctx.beginPath(); ctx.arc(x, y - .01, .03, Math.PI * .15, Math.PI * .85); ctx.stroke(); continue; }
    if (k === 'cry') { ctx.beginPath(); ctx.arc(x, y - .01, .03, Math.PI * .15, Math.PI * .85); ctx.stroke(); const tt = (o.t || 0) * 2.2; for (let j = 0; j < 3; j++) { const ph = (tt + j / 3 + (side > 0 ? .5 : 0)) % 1; sweatDrop(ctx, x + side * .01, y + .03 + ph * .16, .018 * (1 - ph * .3), 1 - ph); } continue; }
    if (k === 'x') { const xc = glow ? '#fff' : INK; line(ctx, x - .03, y - .03, x + .03, y + .03, .018, xc); line(ctx, x + .03, y - .03, x - .03, y + .03, .018, xc); continue; }
    let r = k === 'wide' || k === 'shock' ? er * 1.3 : er;
    const pr = k === 'shock' ? r * .16 : k === 'wide' ? r * .3 : (f.pupil || .45) * r;
    ctx.save();
    ellipse(ctx, x, y, r, r * (1 - blink * .92)); ctx.fillStyle = glow ? '#fff' : '#fff'; ctx.fill();
    if (!glow) { ctx.lineWidth = .013; ctx.strokeStyle = INK; ctx.stroke(); }
    ellipse(ctx, x, y, r, r * (1 - blink * .92)); ctx.clip();
    const px = x + look[0] * r * .45, py = y + look[1] * r * .45;
    circle(ctx, px, py, pr); ctx.fillStyle = INK; ctx.fill();
    if (pr > .012) { circle(ctx, px - pr * .35, py - pr * .35, pr * .3); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (k === 'angry') { ctx.fillStyle = sil || HEAD; ctx.beginPath(); ctx.moveTo(x - r - .01, y - r - .01); ctx.lineTo(x + r + .01, y - r - .01); ctx.lineTo(x + r + .01, y - r * (side > 0 ? .1 : .65)); ctx.lineTo(x - r - .01, y - r * (side > 0 ? .65 : .1)); ctx.closePath(); ctx.fill(); }
    if (k === 'smug' || k === 'half') { ctx.fillStyle = sil || HEAD; ctx.fillRect(x - r - .01, y - r - .01, r * 2 + .02, r * (k === 'half' ? .9 : 1.05)); line(ctx, x - r, y - r * (k === 'half' ? .1 : -.05), x + r, y - r * (k === 'half' ? .1 : -.05), .014); }
    ctx.restore();
  }
  if (glow) return;
  // brows
  if (f.brow !== false) {
    const by = ey - .07 - (f.browUp || 0) * .03; const ba = f.browAng || 0;
    for (const side of [-1, 1]) {
      const x = hx + side * ex + turn * .06; const up = (f.browOne && side === f.browOne) ? .03 : 0;
      ctx.save(); ctx.translate(x, by - up); ctx.rotate(side * ba);
      ctx.beginPath(); ctx.moveTo(-.03, .006); ctx.quadraticCurveTo(0, -.01, .03, .006); ctx.lineWidth = .014; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    }
  }
  // mouth
  const mx = hx + turn * .06, my = hy + .085; const m = f.mouth || 'smile';
  ctx.lineWidth = .014; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (m === 'smile') { ctx.beginPath(); ctx.arc(mx, my - .04, .045, .5, Math.PI - .5); ctx.stroke(); }
  else if (m === 'flat') { line(ctx, mx - .03, my, mx + .03, my, .014); }
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(mx, my + .04, .04, Math.PI + .6, -.6); ctx.stroke(); }
  else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - .035, my + .005); ctx.quadraticCurveTo(mx + .01, my + .02, mx + .045, my - .02); ctx.stroke(); }
  else if (m === 'shout' || m === 'jaw' || m === 'talk') {
    const open = m === 'talk' ? (o.talkOpen || 0) : 1;
    if (m === 'talk' && open < .08) { ctx.beginPath(); ctx.arc(mx, my - .04, .045, .5, Math.PI - .5); ctx.stroke(); }
    else {
      const w = m === 'jaw' ? .05 : .055, h = (m === 'jaw' ? .13 : m === 'shout' ? .075 : .02 + .05 * open);
      const mp = () => { ctx.beginPath(); ctx.moveTo(mx - w, my - .01); ctx.quadraticCurveTo(mx, my - .03, mx + w, my - .01); ctx.quadraticCurveTo(mx + w * 1.05, my + h, mx, my + h * 1.05); ctx.quadraticCurveTo(mx - w * 1.05, my + h, mx - w, my - .01); ctx.closePath(); };
      mp(); ctx.fillStyle = '#5a1620'; ctx.fill(); ctx.save(); mp(); ctx.clip();
      ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - .03, w * 2, .022 + h * .08);
      ellipse(ctx, mx, my + h * 1.0, w * .65, h * .35); ctx.fillStyle = '#ef6f7c'; ctx.fill(); ctx.restore();
      mp(); ctx.lineWidth = .013; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  else if (m === 'tongue') { ctx.beginPath(); ctx.arc(mx, my - .04, .045, .45, Math.PI - .45); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx - .018, my + .002); ctx.quadraticCurveTo(mx - .02, my + .05, mx + .002, my + .05); ctx.quadraticCurveTo(mx + .022, my + .05, mx + .02, my + .002); fillStroke(ctx, '#ef6f7c', .011); }
  else if (m === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = mx - .045 + i * .01125, yy = my + Math.sin(i * 1.6 + (o.t || 0) * 12) * .008; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  else if (m === 'o') { ellipse(ctx, mx, my + .005, .02, .026); fillStroke(ctx, '#5a1e24', .012); }
  else if (m === 'grin' || m === 'teeth') {
    const w = m === 'teeth' ? .06 : .058, h = m === 'teeth' ? .045 : .042;
    const mp = () => { ctx.beginPath(); if (m === 'grin') { ctx.moveTo(mx - w, my - .015); ctx.quadraticCurveTo(mx, my - .005, mx + w, my - .015); ctx.quadraticCurveTo(mx + w * .8, my + h * 1.5, mx, my + h * 1.3); ctx.quadraticCurveTo(mx - w * .8, my + h * 1.5, mx - w, my - .015); ctx.closePath(); } else ctx.roundRect(mx - w / 2 * 1.4, my - h / 2, w * 1.4, h, .012); };
    mp(); ctx.fillStyle = m === 'grin' ? '#7a2630' : '#fff'; ctx.fill(); ctx.save(); mp(); ctx.clip();
    if (m === 'teeth') { line(ctx, mx - w, my, mx + w, my, .008); for (let i = -2; i <= 2; i++) line(ctx, mx + i * .017, my - h, mx + i * .017, my + h, .008); }
    else { ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - .03, w * 2, .03); ellipse(ctx, mx, my + h * 1.25, w * .5, h * .45); ctx.fillStyle = '#e8707a'; ctx.fill(); }
    ctx.restore(); mp(); ctx.lineWidth = .013; ctx.strokeStyle = INK; ctx.stroke();
  }
  // patch
  if (patch) {
    const side = patch.pos, lift = patch.lift || 0;
    const px = hx + side * ex + turn * .06, py = ey - lift * .1 - (1 - side * side) * .1;
    // strap
    ctx.beginPath(); ctx.moveTo(hx - hr * .98, hy - hr * .28 - (lift * .02)); ctx.quadraticCurveTo(px, py - .04, hx + hr * .98, hy - hr * .35 - lift * .02);
    ctx.lineWidth = .011; ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, px, py, .052, .046, side * .1); fillStroke(ctx, '#1e1a20', .012);
    ellipse(ctx, px - .015, py - .017, .016, .008, -.4); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  }
}
// common poses (angle pairs)
const POSE = {
  idle: { arms: { L: [.3, -.1], R: [.3, -.1] }, legs: { L: [.1, -.04], R: [.1, -.04] } },
  handsUp: { arms: { L: [2.5, .3], R: [2.5, .3] }, legs: { L: [.2, -.1], R: [.2, -.1] } },
  hips: { arms: { L: [.9, -2.2], R: [.9, -2.2] }, legs: { L: [.14, -.04], R: [.14, -.04] } },
};

function ik(side, sx, sy, tx, ty, l1, l2, bend = 1) {
  let vx = tx - sx, vy = ty - sy; let d = Math.hypot(vx, vy);
  const md = (l1 + l2) * .999; if (d > md) d = md; d = Math.max(d, Math.abs(l1 - l2) + 1e-4);
  const at = Math.atan2(side * vx, vy);
  const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const be = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return [at + bend * al, -bend * (Math.PI - be)];
}
function sparkle(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .08; ctx.strokeStyle = 'rgba(255,230,120,.9)'; ctx.stroke(); ctx.restore();
}
function drawChest(ctx, x, y, s, open = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // gold pile
  if (open > 0) { ctx.beginPath(); ctx.ellipse(0, -150, 120, 50 * open, 0, Math.PI, 0); fillStroke(ctx, '#f2c230', 5); for (let i = 0; i < 9; i++) { circle(ctx, -90 + i * 22, -152 - (i % 3) * 12 * open, 13); fillStroke(ctx, '#ffd84a', 3); } }
  rrect(ctx, -140, -150, 280, 150, 10); fillStroke(ctx, '#9a5a2a', 6);
  ctx.save(); rrect(ctx, -140, -150, 280, 150, 10); ctx.clip(); ctx.fillStyle = 'rgba(40,10,0,.25)'; ctx.fillRect(40, -160, 200, 200); ctx.restore();
  for (const bx of [-110, 90]) { rrect(ctx, bx, -150, 22, 150, 4); fillStroke(ctx, '#d9a84a', 4); }
  rrect(ctx, -22, -110, 44, 46, 6); fillStroke(ctx, '#e8c04a', 4);
  // lid (open, tilted back)
  ctx.save(); ctx.translate(0, -150);
  ctx.beginPath(); ctx.moveTo(-145, 0); ctx.lineTo(145, 0); ctx.lineTo(150, -70 * open - 8); ctx.quadraticCurveTo(0, -120 * open - 10, -150, -70 * open - 8); ctx.closePath(); fillStroke(ctx, '#8a4f24', 6);
  ctx.restore();
  ctx.restore();
}

// ---------- upgrades: life, hair, hats, outfits, face extras, held props ----------
function sweatDrop(ctx, x, y, s, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * .8, y + s * .2, x, y + s * .7); ctx.quadraticCurveTo(x - s * .8, y + s * .2, x, y - s);
  ctx.fillStyle = '#7fd0ff'; ctx.fill(); ctx.lineWidth = s * .18; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
}
// talking: mouth flaps while the voice-over speaks a word (global WORDS, new-time clock window.T_NEW)
function talkOpen(t) {
  if (typeof WORDS === 'undefined') return 0;
  const w = WORDS.find(w => t >= w.s && t < w.e - .03); if (!w) return 0;
  const k = t - w.s; return clamp(.35 + .65 * Math.abs(Math.sin(k * 17 + w.s * 3)));
}
// o.live = seed: blinks every 2-4 s and breathes; o.talk: lip-sync to the narration
function liveFigure(o) {
  const t = window.T_NEW != null ? window.T_NEW : (o.t || 0);
  const r = { ...o, face: { ...(o.face || {}) } };
  if (o.live != null) {
    const seed = o.live || 1, per = 2.4 + (seed * 7.31 % 1.6), ph = (t + seed * 1.7) % per;
    if (ph < .12 && !r.face.blink) r.face.blink = 1;
    r.bob = (o.bob || 0) + Math.sin(t * 2.6 + seed) * .006;
  }
  if (o.talk) { r.talkOpen = talkOpen(t); if (!r.face.mouth || r.face.mouth === 'smile') r.face.mouth = 'talk'; }
  r.live = null; r.talk = false; r.t = o.t != null ? o.t : t;
  return r;
}
function drawHair(ctx, kind, hx, hy, hr, col, lw, t) {
  ctx.save(); ctx.lineJoin = 'round';
  const top = hy - hr;
  const fs = (fill) => fillStroke(ctx, fill, lw);
  if (kind === 'spiky') {
    ctx.beginPath(); ctx.moveTo(hx - hr * .98, hy - hr * .2);
    const n = 7; for (let i = 0; i <= n; i++) { const a = Math.PI + .25 + i / n * (Math.PI - .5); const r1 = hr * (i % 2 ? 1.02 : 1.38); ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); }
    ctx.lineTo(hx + hr * .98, hy - hr * .2); ctx.quadraticCurveTo(hx, hy - hr * .62, hx - hr * .98, hy - hr * .2); fs(col);
  } else if (kind === 'part' || kind === 'slick') {
    ctx.beginPath(); ctx.arc(hx, hy, hr * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(hx + hr * .6, hy - hr * .55, hx + hr * .1, hy - hr * .62); ctx.quadraticCurveTo(hx - hr * .5, hy - hr * .35, hx - hr * 1.0, hy - hr * .05); ctx.closePath(); fs(col);
    ctx.beginPath(); ctx.moveTo(hx - hr * .3, top + .01); ctx.quadraticCurveTo(hx - hr * .1, hy - hr * .6, hx + hr * .5, hy - hr * .6); ctx.lineWidth = .008; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();
  } else if (kind === 'curly' || kind === 'afro') {
    const big = kind === 'afro' ? 1.5 : 1.12; const n = kind === 'afro' ? 11 : 9; ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = Math.PI * (1.02 + i / (n - 1) * .96); const cx = hx + Math.cos(a) * hr * big * .92, cy = hy - hr * (big - 1) * .4 + Math.sin(a) * hr * big * .92; ctx.moveTo(cx + hr * .3, cy); ctx.arc(cx, cy, hr * (kind === 'afro' ? .42 : .3), 0, TAU); }
    ctx.lineWidth = lw * 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); for (let i = 0; i < n; i++) { const a = Math.PI * (1.02 + i / (n - 1) * .96); const cx = hx + Math.cos(a) * hr * big * .92, cy = hy - hr * (big - 1) * .4 + Math.sin(a) * hr * big * .92; ctx.moveTo(cx - hr * .05, cy - hr * .08); ctx.arc(cx - hr * .08, cy - hr * .08, hr * .09, 0, TAU); } ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
  } else if (kind === 'ponytail' || kind === 'bun') {
    if (kind === 'ponytail') { const sw = Math.sin(t * 5) * .06; ctx.beginPath(); ctx.moveTo(hx - hr * .7, hy - hr * .7); ctx.quadraticCurveTo(hx - hr * 1.7, hy - hr * .5 + sw, hx - hr * 1.5 + sw, hy + hr * .5); ctx.quadraticCurveTo(hx - hr * 1.2, hy - hr * .2, hx - hr * .55, hy - hr * .45); ctx.closePath(); fs(col); }
    else { circle(ctx, hx, hy - hr * 1.12, hr * .38); fs(col); }
    ctx.beginPath(); ctx.arc(hx, hy, hr * 1.04, Math.PI * 1.0, Math.PI * 2.0); ctx.quadraticCurveTo(hx + hr * .4, hy - hr * .65, hx - hr * .2, hy - hr * .55); ctx.quadraticCurveTo(hx - hr * .7, hy - hr * .45, hx - hr * 1.04, hy); ctx.closePath(); fs(col);
    rrect(ctx, hx - hr * .85, hy - hr * .82, hr * .25, hr * .14, .01); fs('#ff5fa2');
  } else if (kind === 'long') {
    ctx.beginPath(); ctx.moveTo(hx - hr * 1.05, hy + hr * 1.1); ctx.lineTo(hx - hr * 1.08, hy - hr * .1); ctx.arc(hx, hy, hr * 1.08, Math.PI, 0); ctx.lineTo(hx + hr * 1.05, hy + hr * 1.1); ctx.quadraticCurveTo(hx + hr * .85, hy + hr * .2, hx + hr * .7, hy - hr * .5); ctx.quadraticCurveTo(hx, hy - hr * .7, hx - hr * .7, hy - hr * .5); ctx.quadraticCurveTo(hx - hr * .85, hy + hr * .2, hx - hr * 1.05, hy + hr * 1.1); fs(col);
  } else if (kind === 'mohawk') {
    ctx.beginPath(); ctx.moveTo(hx - hr * .25, hy - hr * .9); for (let i = 0; i <= 4; i++) { const xx = hx - hr * .3 + i * hr * .15; ctx.lineTo(xx, top - hr * .55 + (i % 2) * hr * .2); } ctx.lineTo(hx + hr * .3, hy - hr * .9); ctx.closePath(); fs(col);
  } else if (kind === 'bald') {
    ellipse(ctx, hx - hr * .3, hy - hr * .6, hr * .22, hr * .1, -.5); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  }
  ctx.restore();
}
const HATS = {
  cap(ctx, hx, hy, hr, lw, o) { const c = o.hatCol || '#2f63c9'; ctx.beginPath(); ctx.arc(hx, hy - hr * .1, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); fillStroke(ctx, c, lw); ctx.beginPath(); ctx.moveTo(hx + hr * .6, hy - hr * .32); ctx.quadraticCurveTo(hx + hr * 1.5, hy - hr * .38, hx + hr * 1.55, hy - hr * .2); ctx.quadraticCurveTo(hx + hr * 1.1, hy - hr * .14, hx + hr * .4, hy - hr * .2); ctx.closePath(); fillStroke(ctx, c, lw); circle(ctx, hx, hy - hr * 1.1, hr * .1); fillStroke(ctx, c, lw * .8); if (o.capText) utext(ctx, o.capText, hx - hr * .05, hy - hr * .58, hr * .38, '#fff', INK, 0, 'Poppins', 700); },
  cowboy(ctx, hx, hy, hr, lw, o) { const c = o.hatCol || '#a5683a'; ctx.beginPath(); ctx.moveTo(hx - hr * 1.7, hy - hr * .55); ctx.quadraticCurveTo(hx, hy - hr * .2, hx + hr * 1.7, hy - hr * .55); ctx.quadraticCurveTo(hx + hr * 1.3, hy - hr * .35, hx, hy - hr * .32); ctx.quadraticCurveTo(hx - hr * 1.3, hy - hr * .35, hx - hr * 1.7, hy - hr * .55); fillStroke(ctx, c, lw); ctx.beginPath(); ctx.moveTo(hx - hr * .8, hy - hr * .5); ctx.quadraticCurveTo(hx - hr * .85, hy - hr * 1.5, hx - hr * .2, hy - hr * 1.3); ctx.quadraticCurveTo(hx, hy - hr * 1.15, hx + hr * .2, hy - hr * 1.3); ctx.quadraticCurveTo(hx + hr * .85, hy - hr * 1.5, hx + hr * .8, hy - hr * .5); ctx.closePath(); fillStroke(ctx, c, lw); rrect(ctx, hx - hr * .8, hy - hr * .72, hr * 1.6, hr * .18, .01); fillStroke(ctx, '#3a2418', lw * .7); },
  top(ctx, hx, hy, hr, lw, o) { const c = o.hatCol || '#25212a'; rrect(ctx, hx - hr * 1.3, hy - hr * .78, hr * 2.6, hr * .2, .02); fillStroke(ctx, c, lw); rrect(ctx, hx - hr * .75, hy - hr * 1.95, hr * 1.5, hr * 1.25, .02); fillStroke(ctx, c, lw); rrect(ctx, hx - hr * .75, hy - hr * 1.0, hr * 1.5, hr * .2, 0); fillStroke(ctx, o.bandCol || '#c0392b', lw * .7); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(hx - hr * .6, hy - hr * 1.9, hr * .18, hr * .85); },
  bowler(ctx, hx, hy, hr, lw, o) { const c = o.hatCol || '#2b2523'; ctx.beginPath(); ctx.ellipse(hx, hy - hr * .72, hr * 1.35, hr * .2, 0, 0, TAU); fillStroke(ctx, c, lw); ctx.beginPath(); ctx.arc(hx, hy - hr * .78, hr * .82, Math.PI, 0); ctx.closePath(); fillStroke(ctx, c, lw); rrect(ctx, hx - hr * .82, hy - hr * .95, hr * 1.64, hr * .16, 0); fillStroke(ctx, '#5a4a40', lw * .6); ellipse(ctx, hx - hr * .35, hy - hr * 1.3, hr * .2, hr * .1, -.4); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill(); },
  beanie(ctx, hx, hy, hr, lw, o) { const c = o.hatCol || '#e0392f'; ctx.beginPath(); ctx.arc(hx, hy - hr * .2, hr * 1.02, Math.PI, 0); ctx.closePath(); fillStroke(ctx, c, lw); rrect(ctx, hx - hr * 1.06, hy - hr * .45, hr * 2.12, hr * .3, .02); fillStroke(ctx, mix(c, '#000000', .15), lw); circle(ctx, hx, hy - hr * 1.28, hr * .2); fillStroke(ctx, '#fff', lw); },
  crown(ctx, hx, hy, hr, lw) { path(ctx, [[hx - hr * .8, hy - hr * .65], [hx - hr * .85, hy - hr * 1.45], [hx - hr * .4, hy - hr * 1.05], [hx, hy - hr * 1.6], [hx + hr * .4, hy - hr * 1.05], [hx + hr * .85, hy - hr * 1.45], [hx + hr * .8, hy - hr * .65]]); fillStroke(ctx, '#ffd23a', lw); for (const dx of [-.5, 0, .5]) { circle(ctx, hx + hr * dx, hy - hr * .85, hr * .1); fillStroke(ctx, dx ? '#3fa0e8' : '#e0392f', lw * .6); } },
  hardhat(ctx, hx, hy, hr, lw) { ctx.beginPath(); ctx.arc(hx, hy - hr * .3, hr * .98, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#ffc21a', lw); rrect(ctx, hx - hr * 1.25, hy - hr * .38, hr * 2.5, hr * .18, .02); fillStroke(ctx, '#ffc21a', lw); rrect(ctx, hx - hr * .12, hy - hr * 1.28, hr * .24, hr * .9, .01); fillStroke(ctx, '#ffd84a', lw * .7); },
  chauffeur(ctx, hx, hy, hr, lw, o) { const c = o.hatCol || '#22262e'; ctx.beginPath(); ctx.moveTo(hx - hr * 1.05, hy - hr * .55); ctx.quadraticCurveTo(hx - hr * 1.2, hy - hr * 1.25, hx, hy - hr * 1.25); ctx.quadraticCurveTo(hx + hr * 1.25, hy - hr * 1.25, hx + hr * 1.05, hy - hr * .55); ctx.closePath(); fillStroke(ctx, c, lw); rrect(ctx, hx - hr * .95, hy - hr * .7, hr * 1.9, hr * .2, .01); fillStroke(ctx, o.bandCol || '#ffd23a', lw * .7); ctx.beginPath(); ctx.moveTo(hx - hr * .3, hy - hr * .52); ctx.quadraticCurveTo(hx + hr * .7, hy - hr * .55, hx + hr * 1.25, hy - hr * .3); ctx.lineTo(hx + hr * .3, hy - hr * .38); ctx.closePath(); fillStroke(ctx, '#111', lw * .8); if (o.badge !== false) { star5(ctx, hx, hy - hr * 1.0, hr * .16, 0, '#e8c04a'); } },
  police(ctx, hx, hy, hr, lw, o) { HATS.chauffeur(ctx, hx, hy, hr, lw, { hatCol: '#1d2d5a', bandCol: '#111827' }); },
  grad(ctx, hx, hy, hr, lw) { path(ctx, [[hx - hr * 1.3, hy - hr * 1.05], [hx, hy - hr * 1.35], [hx + hr * 1.3, hy - hr * 1.05], [hx, hy - hr * .78]]); fillStroke(ctx, '#202028', lw); ctx.beginPath(); ctx.arc(hx, hy - hr * .55, hr * .7, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#202028', lw); line(ctx, hx, hy - hr * 1.05, hx + hr * 1.1, hy - hr * .5, lw, '#ffd23a'); },
};
function drawOutfit(ctx, o, torso, tw, tTop, tBot, lw) {
  const k = o.outfit; ctx.save(); torso(); ctx.clip();
  if (k === 'suit' || k === 'labcoat') {
    const jacket = o.jacket || (k === 'labcoat' ? '#f7f7f4' : '#2e3442');
    ctx.fillStyle = jacket; ctx.fillRect(-tw, tTop, tw * 2, 1);
    path(ctx, [[-.06, tTop], [.06, tTop], [0, tTop + .15]]); ctx.fillStyle = k === 'labcoat' ? (o.cols || PAL.blue)[0] : '#f7f5ef'; ctx.fill();
    if (k === 'suit') { path(ctx, [[-.014, tTop + .015], [.014, tTop + .015], [.022, tTop + .2], [0, tTop + .23], [-.022, tTop + .2]]); fillStroke(ctx, o.tie || '#d8312b', .008); }
    else { ctx.fillStyle = (o.cols || PAL.blue)[0]; ctx.fillRect(-.012, tTop + .1, .024, 1); rrect(ctx, .03, tTop + .12, .06, .06, .008); fillStroke(ctx, '#ecebe6', .007); line(ctx, .045, tTop + .1, .045, tTop + .13, .008, '#2f63c9'); line(ctx, .065, tTop + .095, .065, tTop + .13, .008, '#e0392f'); }
    ctx.beginPath(); ctx.moveTo(-.06, tTop); ctx.lineTo(-.008, tTop + .18); ctx.lineTo(-.03, tBot); ctx.moveTo(.06, tTop); ctx.lineTo(.008, tTop + .18); ctx.lineTo(.03, tBot); ctx.lineWidth = .009; ctx.strokeStyle = INK; ctx.stroke();
    for (const by of [.22, .28]) { circle(ctx, .0, tTop + by, .009); ctx.fillStyle = INK; ctx.fill(); }
  } else if (k === 'hoodie') {
    ctx.fillStyle = o.jacket || (o.cols || PAL.red)[0]; ctx.fillRect(-tw, tTop, tw * 2, 1);
    rrect(ctx, -.075, tBot - .11, .15, .07, .03); fillStroke(ctx, 'rgba(0,0,0,.12)', .008);
    line(ctx, -.03, tTop + .02, -.035, tTop + .1, .007, '#fff'); line(ctx, .03, tTop + .02, .035, tTop + .1, .007, '#fff');
    if (o.logo) utext(ctx, o.logo, 0, tTop + .14, .055, '#fff', INK, 0, 'Poppins', 700);
  } else if (k === 'uniform') {
    ctx.fillStyle = o.jacket || '#25407a'; ctx.fillRect(-tw, tTop, tw * 2, 1);
    for (const sx of [-.065, .065]) { rrect(ctx, sx - .035, tTop + .07, .07, .045, .008); fillStroke(ctx, 'rgba(0,0,0,.12)', .007); }
    star5(ctx, -.065, tTop + .05, .025, 0, '#f2c230'); for (const by of [.08, .15, .22]) { circle(ctx, 0, tTop + by, .008); ctx.fillStyle = '#f2c230'; ctx.fill(); }
    line(ctx, 0, tTop, 0, tBot, .006, 'rgba(0,0,0,.35)');
  } else if (k === 'dress') {
    ctx.fillStyle = (o.cols || PAL.purple)[0]; ctx.fillRect(-tw, tTop, tw * 2, 1);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 9; i++) { circle(ctx, -.09 + (i % 3) * .09 + (Math.floor(i / 3) % 2) * .045, tTop + .05 + Math.floor(i / 3) * .1, .012); ctx.fill(); }
  } else if (k === 'tee') {
    ctx.fillStyle = (o.cols || PAL.red)[0]; ctx.fillRect(-tw, tTop, tw * 2, 1);
    if (o.logo) utext(ctx, o.logo, 0, tTop + .14, .06, '#fff', INK, .006, 'Poppins', 700);
  }
  ctx.restore();
  if (k === 'dress') { const sk = () => { ctx.beginPath(); ctx.moveTo(-tw / 2 + .01, -.34); ctx.lineTo(tw / 2 - .01, -.34); ctx.lineTo(tw / 2 + .07, -.2); ctx.quadraticCurveTo(0, -.17, -tw / 2 - .07, -.2); ctx.closePath(); }; sk(); fillStroke(ctx, (o.cols || PAL.purple)[0], lw); }
}
function drawFaceExtras(ctx, hx, hy, hr, f, o, lw) {
  const turn = f.turn || 0, ex = .072, ey = hy - .005, mx = hx + turn * .06, my = hy + .085;
  if (o.freckles) { ctx.fillStyle = 'rgba(170,90,60,.55)'; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { circle(ctx, hx + sd * (.07 + i * .014) + turn * .06, hy + .045 + (i % 2) * .01, .005); ctx.fill(); } }
  if (o.beard) { ctx.beginPath(); ctx.moveTo(hx - hr * .92, hy + hr * .05); ctx.quadraticCurveTo(hx - hr * .8, hy + hr * 1.25, hx, hy + hr * 1.3); ctx.quadraticCurveTo(hx + hr * .8, hy + hr * 1.25, hx + hr * .92, hy + hr * .05); ctx.quadraticCurveTo(hx + hr * .5, hy + hr * .55, mx, my + .03); ctx.quadraticCurveTo(hx - hr * .5, hy + hr * .55, hx - hr * .92, hy + hr * .05); fillStroke(ctx, o.beardCol || o.hairCol || '#5a3a24', lw); }
  if (o.mustache) {
    const c = o.mustacheCol || o.hairCol || '#3a2418', curl = o.mustache === 'handlebar';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx, my - .022); ctx.quadraticCurveTo(mx + sd * .04, my - .04, mx + sd * .075, my - .012); if (curl) ctx.quadraticCurveTo(mx + sd * .1, my - .03, mx + sd * .09, my - .05); ctx.quadraticCurveTo(mx + sd * .05, my - .005, mx, my - .01); ctx.closePath(); fillStroke(ctx, c, lw * .7); }
  }
  if (o.glasses) {
    const g = o.glasses; ctx.lineWidth = .012; ctx.strokeStyle = INK;
    for (const sd of [-1, 1]) {
      const x = hx + sd * ex + turn * .06;
      if (g === 'shades') { ctx.beginPath(); ctx.moveTo(x - .055, ey - .035); ctx.lineTo(x + .055, ey - .035); ctx.quadraticCurveTo(x + .05, ey + .045, x, ey + .04); ctx.quadraticCurveTo(x - .05, ey + .045, x - .055, ey - .035); fillStroke(ctx, '#15141a', .012); ctx.beginPath(); ctx.moveTo(x - .035, ey - .02); ctx.lineTo(x - .012, ey + .02); ctx.lineWidth = .007; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke(); }
      else if (g === 'square') { rrect(ctx, x - .052, ey - .04, .104, .08, .012); fillStroke(ctx, 'rgba(190,230,255,.18)', .012); }
      else { circle(ctx, x, ey, .052); fillStroke(ctx, 'rgba(190,230,255,.18)', .012); }
    }
    line(ctx, hx - ex + .052 + turn * .06, ey - .01, hx + ex - .052 + turn * .06, ey - .01, .011);
  }
  if (o.earring) { circle(ctx, hx + hr * .98, hy + hr * .3, .014); fillStroke(ctx, '#ffd23a', .006); }
}
// held props: prop: HOLD.phone(), HOLD.sign('TAXI'), ... (drawn at the right hand)
const HOLD = {
  at(fn, which = 'R') { return (c, k, h, a, side) => { if (k !== which) return; c.save(); c.translate(h[0], h[1]); fn(c, a, side); c.restore(); }; },
  phone(glow = true) { return HOLD.at(c => { c.rotate(-.2); rrect(c, -.025, -.075, .05, .09, .01); fillStroke(c, '#25262e', .008); rrect(c, -.019, -.068, .038, .07, .006); c.fillStyle = glow ? '#7fd8ff' : '#333'; c.fill(); }); },
  sign(str, col = '#ffd23a') { return HOLD.at(c => { line(c, 0, 0, 0, -.32, .016, '#8a5a2c'); rrect(c, -.13, -.44, .26, .14, .015); fillStroke(c, col, .01); utext(c, str, 0, -.37, .06, INK, null, 0, 'Poppins', 700); }); },
  bill(n = 1) { return HOLD.at(c => { for (let i = 0; i < n; i++) { c.save(); c.rotate(-.5 + i * .25); drawBill(c, 0, -.04, .0011); c.restore(); } }); },
  whistle() { return HOLD.at(c => { rrect(c, -.03, -.02, .06, .03, .012); fillStroke(c, '#c0c6d0', .007); }); },
  briefcase(which = 'R') { return HOLD.at(c => { rrect(c, -.07, .0, .14, .1, .012); fillStroke(c, '#6a3d22', .009); rrect(c, -.025, -.018, .05, .025, .008); fillStroke(c, null, .008); }, which); },
  umbrella(col = '#e0392f') { return HOLD.at(c => { line(c, 0, .02, 0, -.42, .01); c.beginPath(); c.moveTo(-.2, -.36); c.quadraticCurveTo(0, -.62, .2, -.36); for (let i = 4; i >= 0; i--) { const x = -.2 + i * .1; c.quadraticCurveTo(x + .05, -.39, x, -.36); } c.closePath(); fillStroke(c, col, .01); }); },
  binoculars() { return HOLD.at(c => { for (const dx of [-.025, .025]) { rrect(c, dx - .02, -.06, .04, .07, .01); fillStroke(c, '#2a2a30', .008); } }); },
  roller(col = '#ffd23a') { return HOLD.at(c => { line(c, 0, 0, 0, -.18, .014, '#8a5a2c'); line(c, 0, -.18, .08, -.2, .01, '#9aa0aa'); rrect(c, .04, -.25, .16, .07, .02); fillStroke(c, col, .01); }); },
  swatch(col) { return HOLD.at(c => { c.rotate(-.15); rrect(c, -.05, -.14, .1, .14, .01); fillStroke(c, '#fff', .008); rrect(c, -.04, -.13, .08, .09, .006); c.fillStyle = col; c.fill(); }); },
  gavel() { return HOLD.at((c, a, side) => { c.rotate(side * .3); line(c, 0, .02, 0, -.2, .016, '#7a4521'); rrect(c, -.06, -.26, .12, .06, .015); fillStroke(c, '#8a4f24', .01); }); },
};
function utext(ctx, str, x, y, size, fill, stroke, sw = 0, font = 'Poppins', weight = 700) { ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100); text(ctx, str, 0, 0, 100, fill, stroke || INK, sw ? sw * 100 / size : 0, font, weight); ctx.restore(); }
function drawBill(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -70, -32, 140, 64, 6); fillStroke(ctx, '#8fcf8a', 5); rrect(ctx, -60, -24, 120, 48, 4); fillStroke(ctx, null, 2.5, '#3f8a45');
  ellipse(ctx, 0, 0, 20, 22); fillStroke(ctx, '#bfe8b5', 3, '#3f8a45'); utext(ctx, '$', 0, 2, 30, '#2f7a3a', null, 0, 'Poppins', 700);
  for (const sx of [-48, 48]) utext(ctx, '100', sx, -12, 13, '#2f7a3a', null, 0, 'Poppins', 700);
  ctx.restore();
}
function drawCoin(ctx, x, y, r, spin = 0) {
  const w = Math.max(.12, Math.abs(Math.cos(spin)));
  ctx.save(); ctx.translate(x, y); ctx.scale(w, 1);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#f6c23a', r * .14); circle(ctx, 0, 0, r * .72); fillStroke(ctx, '#ffd96a', r * .08, '#c98f1a');
  if (w > .4) utext(ctx, '$', 0, r * .05, r * .9, '#c98f1a', null, 0, 'Poppins', 700);
  ctx.restore();
}
