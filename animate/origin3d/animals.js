// Animals in the same flat cartoon style as the cast (thick ink, round eyes, deadpan lids).
// drawAnimal(c, kind, o) on a 1024 × 1024 canvas, feet on row 976, facing right (room above for a rider or antlers).
//   kind: horse | dog | cat | reindeer | bird | elephant (war elephant, o.rider and o.armor allowed)
//   o: { t, walk (strides per second, 0 = standing), expr: deadpan|happy|shock|angry|sleepy, color, rider: who (horse only), rudolph: true, blink }
import { drawPerson } from './chars.js';
const INK = '#17110f', TAU = Math.PI * 2;
const paint = (c, fill, w = 9) => { if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
const ell = (c, x, y, rx, ry, r, fill, w) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); paint(c, fill, w); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export const ANIMAL_CANVAS = [1024, 1024], ANIMAL_FEET = 976;
const FEET0 = 720;

const KINDS = {
  horse: { color: '#8a5a32', body: [300, 120], bodyY: 400, leg: 290, neck: [140, -150], head: [120, 64], ear: 'point', tail: 'long', mane: '#3a2418', hoof: '#2a1d1a' },
  reindeer: { color: '#9a6a42', body: [250, 105], bodyY: 430, leg: 260, neck: [110, -130], head: [100, 56], ear: 'point', tail: 'short', antlers: true, hoof: '#2a1d1a', belly: '#e8d8c0' },
  dog: { color: '#c8884a', body: [200, 90], bodyY: 520, leg: 170, neck: [70, -80], head: [92, 78], ear: 'flop', tail: 'wag', paw: true, belly: '#f0dcc0' },
  cat: { color: '#e8a050', body: [170, 76], bodyY: 560, leg: 140, neck: [56, -70], head: [84, 74], ear: 'cat', tail: 'curl', paw: true, stripes: true, whiskers: true },
};
function eyeA(c, x, y, r, o) {
  const shut = o.blink > .5 || o.expr === 'happy' || o.expr === 'sleepy';
  if (shut) { c.beginPath(); if (o.expr === 'happy') c.arc(x, y + r * .5, r * .8, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, y - r * .7, r, Math.PI * .25, Math.PI * .75); paint(c, null, 9); return; }
  ell(c, x, y, r, r, 0, '#fff', 7);
  c.beginPath(); c.arc(x + r * .3, y + (o.expr === 'shock' ? 0 : r * .25), r * (o.expr === 'shock' ? .25 : .38), 0, TAU); c.fillStyle = INK; c.fill();
  if (o.expr === 'deadpan' || o.expr === 'angry' || !o.expr) { c.save(); c.translate(x, y); c.rotate(o.expr === 'angry' ? .35 : -.08); c.beginPath(); c.moveTo(-r * 1.1, -r * .05); c.lineTo(r * 1.1, -r * .05); paint(c, null, 9); c.restore(); }
}
export function drawAnimal(c, kind, o = {}) {
  c.save(); c.translate(0, ANIMAL_FEET - FEET0); try { drawAnimal0(c, kind, o); } finally { c.restore(); }
}
function drawAnimal0(c, kind, o) {
  if (kind === 'bird') return drawBird(c, o);
  if (kind === 'elephant') return drawElephant(c, o);
  const K = { ...KINDS[kind] }, col = o.color || K.color, t = o.t || 0, wk = o.walk || 0, ph = t * TAU * (wk || 0);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const bx = 470, by = K.bodyY + (wk ? -Math.abs(Math.sin(ph)) * 10 : Math.sin(t * 2) * 3), [bw, bh] = K.body;
  // legs: back pair darker, front pair over the body edge
  const legX = [bx - bw * .62, bx + bw * .55], hoofY = FEET0;
  const leg = (x, s, far) => { const sw = wk ? Math.sin(ph + s) * 40 : 0, top = [x, by + bh * .4], knee = [x + sw * .5, (top[1] + hoofY) / 2 + 10], foot = [x + sw, hoofY - (wk ? Math.max(0, Math.sin(ph + s)) * 24 : 0)];
    for (const [w, st] of [[44, INK], [30, far ? shade(col, .78) : col]]) { c.beginPath(); c.moveTo(...top); c.quadraticCurveTo(...knee, ...foot); c.lineWidth = w; c.strokeStyle = st; c.stroke(); }
    if (K.paw) ell(c, foot[0] + 10, foot[1], 28, 16, 0, far ? shade(col, .78) : col, 8); else { c.beginPath(); c.roundRect(foot[0] - 18, foot[1] - 14, 38, 26, 6); paint(c, K.hoof, 7); } };
  leg(legX[0] + 26, Math.PI, true); leg(legX[1] - 20, 0, true);
  // tail
  c.beginPath(); const tx = bx - bw * .95, ty = by - bh * .2, wag = Math.sin(t * (K.tail === 'wag' ? 14 : 3)) * (K.tail === 'wag' ? .5 : .15);
  if (K.tail === 'long') { c.save(); c.translate(tx, ty); c.rotate(.5 + wag); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-70, 40, -60, 170, -20, 230); c.bezierCurveTo(-10, 160, 30, 80, 20, 0); paint(c, K.mane, 8); c.restore(); }
  else if (K.tail === 'short') ell(c, tx + 8, ty, 30, 22, -.4, '#f4ece0', 7);
  else { c.save(); c.translate(tx + 10, ty); c.rotate(-1 + wag); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-30, -90, K.tail === 'curl' ? 60 : -10, -170, K.tail === 'curl' ? 40 : -30, -150); c.lineWidth = 34; c.strokeStyle = INK; c.stroke(); c.lineWidth = 20; c.strokeStyle = col; c.stroke(); c.restore(); }
  // body
  ell(c, bx, by, bw, bh, 0, col, 10);
  if (K.belly) { c.save(); c.beginPath(); c.ellipse(bx, by, bw - 5, bh - 5, 0, 0, TAU); c.clip(); ell(c, bx + 10, by + bh * .75, bw * .75, bh * .5, 0, K.belly, 0); c.restore(); }
  if (K.stripes) { c.save(); c.beginPath(); c.ellipse(bx, by, bw - 5, bh - 5, 0, 0, TAU); c.clip(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(bx + i * 50 - 10, by - bh); c.quadraticCurveTo(bx + i * 50 + 14, by - bh * .3, bx + i * 50, by); c.lineWidth = 16; c.strokeStyle = shade(col, .72); c.stroke(); } c.restore(); }
  leg(legX[0], 0, false); leg(legX[1], Math.PI, false);
  // a rider on the horse (any cast member)
  if (o.rider && kind === 'horse') { c.save(); c.translate(bx - 384 * .62 + 30, by - bh * .75 - 840 * .62 + (wk ? -Math.abs(Math.sin(ph)) * 8 : 0)); c.scale(.62, .62); drawPerson(c, o.rider, { t, expr: o.riderExpr || 'smug', arm: 'reins', noLegs: true, ...(o.riderOpts || {}) }); c.restore(); }
  // neck + head
  const [nx, ny] = K.neck, hx = bx + bw * .78 + nx, hy = by - bh * .3 + ny + (wk ? Math.sin(ph * 2) * 6 : Math.sin(t * 1.6) * 4), [hw, hh] = K.head;
  for (const [w, st] of [[K.body[1] * .9 + 18, INK], [K.body[1] * .9, col]]) { c.beginPath(); c.moveTo(bx + bw * .55, by - bh * .1); c.quadraticCurveTo(bx + bw * .85, by - bh * .6, hx - hw * .3, hy); c.lineWidth = w; c.strokeStyle = st; c.stroke(); }
  if (K.mane) { c.beginPath(); c.moveTo(bx + bw * .45, by - bh * .7); c.quadraticCurveTo(bx + bw * .7, by - bh * 1.5, hx - hw * .5, hy - hh * .9); c.quadraticCurveTo(bx + bw * .9, by - bh * .9, bx + bw * .62, by - bh * .35); paint(c, K.mane, 8); }
  // ears / antlers (behind the head)
  if (K.antlers) for (const s of [-1, 1]) { const ax = hx - hw * .35 + s * 24, ay = hy - hh * .8; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax - 20 + s * 10, ay - 120); c.moveTo(ax - 8 + s * 4, ay - 50); c.lineTo(ax - 60, ay - 80); c.moveTo(ax - 14 + s * 7, ay - 90); c.lineTo(ax + 30, ay - 130); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#d8c09a'; c.stroke(); }
  const ear = (dx) => { c.save(); c.translate(hx - hw * .3 + dx, hy - hh * .75); if (K.ear === 'flop') { c.rotate(.5 + Math.sin(t * 5) * .08); ell(c, -10, 40, 26, 56, .3, shade(col, .72), 8); } else { c.beginPath(); c.moveTo(-26, 10); c.lineTo(K.ear === 'cat' ? -6 : 0, K.ear === 'cat' ? -66 : -76); c.lineTo(26, 10); paint(c, col, 8); } c.restore(); };
  ear(-26); ear(22);
  ell(c, hx, hy, hw, hh, kind === 'horse' || kind === 'reindeer' ? -.35 : 0, col, 10);
  if (kind === 'horse' || kind === 'reindeer') { ell(c, hx + hw * .75, hy + hh * .45, hw * .48, hh * .62, -.3, shade(col, 1.15), 9); c.beginPath(); c.arc(hx + hw * 1.02, hy + hh * .35, 7, 0, TAU); c.fillStyle = INK; c.fill(); }
  else { ell(c, hx + hw * .62, hy + hh * .3, hw * .45, hh * .42, 0, kind === 'cat' ? '#fff3e6' : shade(col, 1.15), 8); }
  const nose = kind === 'reindeer' && o.rudolph ? ['#e8202c', 24] : kind === 'horse' || kind === 'reindeer' ? null : ['#3a2420', kind === 'cat' ? 12 : 20];
  if (nose) { ell(c, hx + hw * (kind === 'reindeer' ? 1.15 : .95), hy + hh * (kind === 'reindeer' ? .15 : .12), nose[1], nose[1] * .8, 0, nose[0], 6); if (o.rudolph) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,60,60,.35)'; c.beginPath(); c.arc(hx + hw * 1.15, hy + hh * .15, 54 + Math.sin(t * 6) * 6, 0, TAU); c.fill(); c.restore(); } }
  if (K.whiskers) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + hw * .8, hy + hh * .35 + s * 8); c.lineTo(hx + hw * 1.35, hy + hh * .3 + s * 24); paint(c, null, 4); }
  // mouth
  c.beginPath(); const mx = hx + hw * (kind === 'horse' || kind === 'reindeer' ? .85 : .55), my = hy + hh * (kind === 'horse' || kind === 'reindeer' ? .78 : .62);
  if (o.expr === 'happy') { c.moveTo(mx - 24, my - 4); c.quadraticCurveTo(mx, my + 20, mx + 24, my - 6); } else if (o.expr === 'shock') c.ellipse(mx, my + 6, 12, 16, 0, 0, TAU); else { c.moveTo(mx - 20, my + 4); c.lineTo(mx + 18, my); }
  paint(c, o.expr === 'shock' ? '#5a1620' : null, 7);
  eyeA(c, hx + hw * (kind === 'horse' || kind === 'reindeer' ? .05 : .05), hy - hh * .18, kind === 'cat' ? 22 : 20, o);
  c.restore();
}
function drawBird(c, o) {
  const t = o.t || 0, fly = o.fly ?? true, flap = fly ? Math.sin(t * 16) : 0, col = o.color || '#5a9ae8';
  c.save(); c.translate(512, fly ? 380 + Math.sin(t * 3) * 14 : 600); c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.rotate(-.4 - flap * .7); c.beginPath(); c.ellipse(-60, -40, 120, 44, -.5, 0, TAU); paint(c, shade(col, .8), 9); c.restore();
  ell(c, 0, 0, 120, 84, 0, col, 10); ell(c, 30, 34, 70, 40, 0, '#f4ece0', 0);
  c.beginPath(); c.moveTo(-110, -10); c.lineTo(-200, -40); c.lineTo(-190, 30); c.closePath(); paint(c, shade(col, .8), 9);
  ell(c, 90, -50, 66, 62, 0, col, 10); c.beginPath(); c.moveTo(146, -54); c.lineTo(210, -40); c.lineTo(146, -24); c.closePath(); paint(c, '#f0a020', 8);
  eyeA(c, 104, -62, 18, o);
  c.save(); c.rotate(.3 + flap * .8); c.beginPath(); c.ellipse(-30, -60, 110, 40, -.6, 0, TAU); paint(c, shade(col, 1.1), 9); c.restore();
  if (!fly) for (const x of [-20, 30]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 120); c.lineTo(x + 20, 120); paint(c, null, 8); }
  c.restore();
}

// a war elephant facing right: thick legs, big ear, curling trunk, tusks; o.rider rides on its back, o.armor a red blanket
function drawElephant(c, o) {
  const t = o.t || 0, wk = o.walk || 0, ph = t * TAU * wk, col = o.color || '#8a8a92', dk = shade(col, .78), bob = wk ? -Math.abs(Math.sin(ph)) * 8 : Math.sin(t * 1.6) * 3;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.translate(0, bob);
  const leg = (x, s, far) => { const sw = wk ? Math.sin(ph + s) * 26 : 0; c.beginPath(); c.roundRect(x - 40 + sw * .4, 470, 80, 250 - (wk ? Math.max(0, Math.sin(ph + s)) * 18 : 0), 24); paint(c, far ? dk : col, 10); ell(c, x + sw * .4, 712 - (wk ? Math.max(0, Math.sin(ph + s)) * 18 : 0), 46, 14, 0, shade(col, .6), 7); };
  leg(300, Math.PI, true); leg(560, 0, true);
  c.beginPath(); c.moveTo(220, 440); c.quadraticCurveTo(170, 420, 150, 520); paint(c, null, 0); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();   // tail
  ell(c, 430, 420, 260, 175, 0, col, 10);   // body
  if (o.armor !== false) { c.beginPath(); c.moveTo(300, 280); c.lineTo(560, 280); c.lineTo(590, 470); c.lineTo(270, 470); c.closePath(); paint(c, o.armor || '#8e2a30', 9); for (let x = 290; x < 580; x += 40) ell(c, x, 470, 12, 12, 0, '#e2b64a', 5); }
  leg(360, 0, false); leg(610, Math.PI, false);
  ell(c, 690, 370, 130, 120, 0, col, 10);   // head
  c.beginPath(); c.moveTo(770, 420); c.bezierCurveTo(840, 470, 830, 600, 800 + Math.sin(t * 3) * 12, 660); c.bezierCurveTo(780, 690, 830, 700, 840, 670); c.lineWidth = 64; c.strokeStyle = INK; c.stroke(); c.lineWidth = 46; c.strokeStyle = col; c.stroke();   // trunk
  c.beginPath(); c.moveTo(740, 450); c.quadraticCurveTo(810, 520, 880, 480); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#f4f0e6'; c.stroke();   // tusk
  ell(c, 610, 380, 100, 130, -.2, dk, 10);   // ear
  ell(c, 730, 340, 16, o.blink ? 3 : 18, 0, INK, 0); ell(c, 735, 334, 5, 5, 0, '#fff', 0);   // eye
  c.restore();
  if (o.rider) { c.save(); c.translate(430 - 384 * .55, 250 + bob - 840 * .55); c.scale(.55, .55); drawPerson(c, o.rider, { t, expr: o.riderExpr || 'determined', arm: 'point', noLegs: true }); c.restore(); }
}
