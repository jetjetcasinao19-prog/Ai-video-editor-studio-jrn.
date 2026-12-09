// Draw the 2D cast (styles/toon/character.mjs — the channel's own character sheet) frame by frame
// as transparent PNG cut-outs, for the real-3D renderer to stand in its lit sets.
//
//   node blender/sprites.mjs <job.json>
//
// job = { fps, scale, words: 'path/words.json', out: 'dir', only: [frame…]?,
//         actors: [{ name, who: {cast}, frames: [g0, g1], seed, face,
//                    poses: [[t, 'hips']], moods: [[t, 'smug']], looks: [[t, -0.3]],
//                    reacts: [[t, 'jump', amt]], walks: [[t0, t1, face]], turns: [[t, face]],
//                    talk: [[a, b]], holds: [[t, 'check' | null]], wear: [[t, {glasses: 'shades'}]] }] }
// Times are seconds on the voice's clock. Frame g is drawn at t = (g - 1) / fps and saved as
// <out>/<name>/<gggg>.png. The canvas is UNITS (480 × 460 figure units, feet at (240, 420)) × scale.
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { clamp, lerp, ease, TAU } from '../lib/core.mjs';
import { toon, INK } from '../styles/toon/character.mjs';
import { props as P } from '../styles/toon/remake.mjs';
import { registerFonts } from '../styles/toon/overlays.mjs';
import { POSES, viseme } from '../styles/ottomanvox/actor.mjs';

export const UNITS = { w: 480, h: 460, footX: 240, footY: 420, height: 282 };  // height: feet → top of a bare head

// ---- props for the hands (on top of the kit's paper, scroll, sword, mug, bag, …) ----
const RED = '#c4371f';
function drumstick(c, s = 1, rot = 0) {
  c.save(); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8;
  c.fillStyle = '#f4efe4'; c.beginPath(); c.roundRect(40, -14, 110, 28, 14); c.fill(); c.stroke(); for (const y of [-20, 20]) { c.beginPath(); c.arc(150, y, 20, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = '#d88a2a'; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, r = (i % 2 ? 78 : 88) * (1 + 0.25 * Math.cos(a)); c.lineTo(-20 + Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.85); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f2b04a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-60 + (i % 3) * 40, -24 + Math.floor(i / 3) * 40, 10, 0, TAU); c.fill(); }
  c.restore();
}
function check(c, amount = '$105.00', from = 'SOCIAL SECURITY', to = 'PAY TO: H. SANDERS') {
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.fillStyle = '#dff0d8'; c.beginPath(); c.roundRect(-360, -165, 720, 330, 18); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(42,106,58,0.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-340, -140 + i * 34); c.lineTo(340, -140 + i * 34); c.stroke(); }
  c.fillStyle = '#2a6a3a'; c.font = '40px Luckiest'; c.textAlign = 'left'; c.fillText(from, -320, -100); c.font = '30px Luckiest'; c.fillText(to, -320, 0);
  c.fillStyle = INK; c.font = '86px Luckiest'; c.textAlign = 'right'; c.fillText(amount, 320, 110); c.restore();
}
const mirrored = c => { const m = c.getTransform(); return m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
function tulipShape(c, x, y, s, col, o = {}) { // a 2D tulip: stem, two leaves, a three-pointed cup (o.stripes, o.droop)
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = o.stem || '#2a8a5a'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, s * 0.95); c.quadraticCurveTo(s * 0.06, s * 0.5, 0, s * 0.1); c.stroke();
  c.fillStyle = o.leaf || '#2f7a6a'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, s * 0.9); c.quadraticCurveTo(d * s * 0.55, s * 0.6, d * s * 0.42, s * 0.18); c.quadraticCurveTo(d * s * 0.18, s * 0.5, 0, s * 0.9); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  c.rotate(o.droop || 0);
  c.beginPath(); c.moveTo(-s * 0.32, -s * 0.28); c.lineTo(-s * 0.16, -s * 0.06); c.lineTo(0, -s * 0.4); c.lineTo(s * 0.16, -s * 0.06); c.lineTo(s * 0.32, -s * 0.28); c.quadraticCurveTo(s * 0.36, s * 0.16, 0, s * 0.16); c.quadraticCurveTo(-s * 0.36, s * 0.16, -s * 0.32, -s * 0.28);
  c.fillStyle = col; c.fill(); if (o.stripes) { c.save(); c.clip(); c.strokeStyle = o.stripes; c.lineWidth = s * 0.05; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * s * 0.1, s * 0.2); c.quadraticCurveTo(i * s * 0.13, -s * 0.1, i * s * 0.08, -s * 0.45); c.stroke(); } c.restore(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore();
}
function hanafudaShape(c, x, y, s = 1, m = 0) { // a flower card: black rim, cream face, a sun / blossom / moon / iris / maple motif
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  c.fillStyle = '#1b1612'; c.fillRect(-62, -96, 124, 192); c.fillStyle = '#f6efdc'; c.fillRect(-54, -88, 108, 176);
  if (m % 3 === 0) { c.fillStyle = '#d8382a'; c.beginPath(); c.arc(0, -30, 34, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3d8458'; c.beginPath(); c.ellipse(-10, 40, 34, 16, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (m % 3 === 1) { c.fillStyle = '#ff9ec0'; for (const [px, py] of [[-20, 30], [6, -10], [26, -50], [20, 30]]) { c.beginPath(); c.arc(px, py, 16, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = '#d8382a'; c.fillRect(-40, -70, 22, 70); }
  else { c.fillStyle = '#d8382a'; c.fillRect(-54, -88, 108, 110); c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(0, -30, 32, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#1b1612'; c.fillRect(-54, 40, 108, 48); }
  c.restore();
}
function soakerShape(c, x, y, s = 1) { // the pump-action water gun: neon body, orange tank on top, yellow pump under the barrel
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
  c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(-6, -34, 44, 22, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#5ad84a'; c.beginPath(); c.moveTo(-70, -14); c.lineTo(70, -14); c.lineTo(84, -4); c.lineTo(70, 6); c.lineTo(-20, 6); c.lineTo(-30, 40); c.lineTo(-56, 40); c.lineTo(-50, 6); c.lineTo(-70, 6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd43b'; c.fillRect(6, 8, 50, 16); c.strokeRect(6, 8, 50, 16);
  c.restore();
}
function cookieShape(c, x, y, r, seed = 0) { // a golden chocolate chip cookie: lumpy rim, darker crust, dark chunks
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, k = r * (1 + 0.06 * Math.sin(a * 5 + seed)); i ? c.lineTo(Math.cos(a) * k, Math.sin(a) * k) : c.moveTo(Math.cos(a) * k, Math.sin(a) * k); }
  c.closePath(); c.fillStyle = '#d9a35a'; c.fill(); c.stroke(); c.fillStyle = 'rgba(160,96,40,0.35)'; c.beginPath(); c.arc(r * 0.15, r * 0.15, r * 0.7, 0, TAU); c.fill();
  c.fillStyle = '#3e2214'; for (const [px, py] of [[-0.45, -0.3], [0.2, -0.5], [0.5, 0.1], [-0.1, 0.15], [-0.5, 0.4], [0.25, 0.55]]) { c.beginPath(); c.moveTo((px - 0.13) * r, (py + 0.09) * r); c.lineTo(px * r, (py - 0.13) * r); c.lineTo((px + 0.13) * r, (py + 0.09) * r); c.closePath(); c.fill(); }
  c.restore();
}
const tulipProp = (col, o = {}) => c => { c.save(); c.rotate(0.12); tulipShape(c, 0, -66, 96, col, o); c.restore(); }; // upright from the hand
export const PROPS = {
  tulip: tulipProp('#d8382a'),
  striped: tulipProp('#d8382a', { stripes: '#f4efe4' }),
  wilted: tulipProp('#a85a4a', { droop: 1.4, stem: '#7a7a3a', leaf: '#6a6a3a' }),
  bulb: (c) => { c.save(); c.translate(18, -30); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a tulip bulb
    c.fillStyle = '#b07a4a'; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(26, -6, 20, 14); c.quadraticCurveTo(0, 26, -20, 14); c.quadraticCurveTo(-26, -6, 0, -30); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(70,40,20,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(8, 0, 6, 20); c.stroke(); c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(-9, 0, -7, 19); c.stroke();
    c.strokeStyle = '#e8dcc0'; c.lineWidth = 3; for (const x of [-8, 0, 8]) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x * 1.3, 28); c.stroke(); } c.restore(); },

  ...P,
  flag: P.flag(),  // the kit's flag is a maker (colour → prop): a red flag on a pole
  bottle: (c, a) => { c.save(); c.rotate(-a + 0.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a generic glass soda bottle, no logo
    c.fillStyle = '#5a2a1a'; c.beginPath(); c.moveTo(-13, 4); c.lineTo(-15, -30); c.quadraticCurveTo(-10, -44, -14, -52); c.lineTo(-5, -70); c.lineTo(-5, -80); c.lineTo(5, -80);
    c.lineTo(5, -70); c.lineTo(14, -52); c.quadraticCurveTo(10, -44, 15, -30); c.lineTo(13, 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c8ccd0'; c.fillRect(-6, -86, 12, 7); c.strokeRect(-6, -86, 12, 7);
    c.fillStyle = '#d8281c'; c.fillRect(-15, -38, 30, 16); c.strokeRect(-15, -38, 30, 16);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-9, -66, 3, 60); c.restore(); },
  brush: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.85); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a paintbrush, red paint on the tip
    c.fillStyle = '#c4832a'; c.fillRect(-4, -8, 8, 62); c.strokeRect(-4, -8, 8, 62); c.fillStyle = '#c8ccd0'; c.fillRect(-5, 54, 10, 12); c.strokeRect(-5, 54, 10, 12);
    c.fillStyle = '#d8281c'; c.beginPath(); c.moveTo(-5, 66); c.quadraticCurveTo(-6, 84, 0, 92); c.quadraticCurveTo(6, 84, 5, 66); c.closePath(); c.fill(); c.stroke(); c.restore(); },
  check: (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 50); c.translate(55, -40); c.scale(0.16, 0.16); check(c); c.restore(); },
  pledge: (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 50); c.translate(55, -40); c.scale(0.16, 0.16); check(c, '$27,700', 'ONE LETTER', 'PAY TO: SAVE THE SIGN'); c.restore(); },  // a Hollywood sign donor's check
  leg: (c) => { c.save(); c.translate(20, -20); drumstick(c, 0.28, -0.8); c.restore(); },
  recipe: (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#efe6cf'; c.fillRect(-6, -110, 96, 110); c.strokeRect(-6, -110, 96, 110);
    c.fillStyle = RED; c.font = '16px Luckiest'; c.textAlign = 'center'; c.fillText('SECRET', 42, -88); c.fillText('RECIPE', 42, -70); c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 4; i++) c.fillRect(6, -54 + i * 12, 70, 4); c.restore(); },
  pan: (c, a) => { c.save(); c.rotate(-a + Math.PI / 2 + 0.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#3a3a40'; c.fillRect(-4, -8, 60, 12); c.strokeRect(-4, -8, 60, 12);
    c.beginPath(); c.ellipse(100, -2, 46, 16, 0, 0, TAU); c.fill(); c.stroke(); c.save(); c.translate(100, -16); drumstick(c, 0.16, 0.3); c.restore(); c.restore(); },
  gavel: (c, a) => { c.save(); c.rotate(-a + Math.PI); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#8a5a32'; c.fillRect(-4, 0, 8, 80); c.strokeRect(-4, 0, 8, 80); c.fillRect(-22, 72, 44, 26); c.strokeRect(-22, 72, 44, 26); c.restore(); },
  recipeup: (c) => { c.save(); unmirror(c, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#efe6cf'; c.fillRect(-48, -122, 96, 112); c.strokeRect(-48, -122, 96, 112);
    c.fillStyle = RED; c.font = '18px Luckiest'; c.textAlign = 'center'; c.fillText('SECRET', 0, -98); c.fillText('RECIPE', 0, -78); c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 4; i++) c.fillRect(-34, -62 + i * 12, 68, 4); c.restore(); },
  cane: (c) => { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 92); c.stroke(); c.strokeStyle = '#8a5a32'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 92); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(-9, -4, 9, 0, Math.PI, true); c.stroke(); c.strokeStyle = '#8a5a32'; c.lineWidth = 5; c.beginPath(); c.arc(-9, -4, 9, 0, Math.PI, true); c.stroke(); c.restore(); },
  hymn: (c, a) => { c.save(); c.rotate(-a + 0.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a hymn book with two paper bookmarks
    c.fillStyle = '#f4efe4'; c.fillRect(4, -84, 12, 30); c.strokeRect(4, -84, 12, 30); c.fillRect(24, -80, 12, 26); c.strokeRect(24, -80, 12, 26);
    c.fillStyle = '#7a1f2a'; c.fillRect(-10, -62, 56, 70); c.strokeRect(-10, -62, 56, 70); c.fillStyle = '#e8c34a'; c.fillRect(-2, -50, 40, 5); c.fillRect(-2, -8, 40, 5); c.restore(); },
  pad: (c, a) => { c.save(); c.rotate(-a + 0.15); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a pad of yellow sticky notes
    c.fillStyle = '#e8c840'; c.fillRect(-8, -50, 58, 58); c.fillStyle = '#ffe45c'; c.fillRect(-8, -56, 58, 58); c.strokeRect(-8, -56, 58, 58);
    c.strokeStyle = 'rgba(40,30,20,0.6)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, -38 + i * 12); c.lineTo(30 + i * 4, -38 + i * 12); c.stroke(); } c.restore(); },
  glue: (c, a) => { c.save(); c.rotate(-a + 0.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a glue bottle
    c.fillStyle = '#f4f4f0'; c.fillRect(-14, -58, 30, 60); c.strokeRect(-14, -58, 30, 60);
    c.fillStyle = '#d8382a'; c.beginPath(); c.moveTo(-10, -58); c.lineTo(12, -58); c.lineTo(1, -84); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd43b'; c.fillRect(-14, -42, 30, 20); c.strokeRect(-14, -42, 30, 20); c.restore(); },
  flask: (c, a) => { c.save(); c.rotate(-a + 0.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a lab flask of green liquid
    c.fillStyle = 'rgba(220,240,245,0.9)'; c.beginPath(); c.moveTo(-6, -80); c.lineTo(10, -80); c.lineTo(10, -54); c.lineTo(34, 0); c.lineTo(-30, 0); c.lineTo(-6, -54); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5ac878'; c.beginPath(); c.moveTo(-18, -26); c.lineTo(22, -26); c.lineTo(34, 0); c.lineTo(-30, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); },
  soaker: (c) => { c.save(); unmirror(c, 0); c.rotate(0.05); soakerShape(c, 30, -16, 0.9); c.restore(); },
  proto: (c) => { c.save(); c.rotate(0.05); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // PVC pipe + a soda bottle
    c.fillStyle = '#f4f4f0'; c.fillRect(-40, -22, 120, 16); c.strokeRect(-40, -22, 120, 16); c.fillRect(-36, -6, 14, 40); c.strokeRect(-36, -6, 14, 40);
    c.fillStyle = 'rgba(120,200,140,0.9)'; c.beginPath(); c.ellipse(10, -46, 30, 18, 0, 0, TAU); c.fill(); c.stroke(); c.fillRect(36, -52, 12, 12); c.strokeRect(36, -52, 12, 12); c.restore(); },
  wrench: (c, a) => { c.save(); c.rotate(-a + 0.4); c.lineJoin = 'round'; c.fillStyle = '#b8bec4'; c.strokeStyle = INK; c.lineWidth = 3;
    c.fillRect(-5, -60, 10, 56); c.strokeRect(-5, -60, 10, 56); c.beginPath(); c.arc(0, -66, 14, 0.9, Math.PI * 2 + 0.25); c.closePath(); c.fill(); c.stroke(); c.restore(); },
  card: (c) => { c.save(); c.rotate(0.12); hanafudaShape(c, 0, -56, 0.45, 0); c.restore(); },
  cards: (c) => { c.save(); for (let i = 0; i < 4; i++) { c.save(); c.rotate(-0.5 + i * 0.32); hanafudaShape(c, 0, -62, 0.4, i); c.restore(); } c.restore(); },
  arm: (c) => { c.save(); unmirror(c, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // the extending toy arm, stretched out
    for (let i = 0; i < 4; i++) { const x = 6 + i * 26; c.fillStyle = '#f4f4f0'; for (const d of [-1, 1]) { c.save(); c.translate(x + 13, -16); c.rotate(d * 0.5); c.fillRect(-16, -3, 32, 6); c.strokeRect(-16, -3, 32, 6); c.restore(); } }
    c.fillStyle = '#d8382a'; c.fillRect(-14, -24, 20, 16); c.strokeRect(-14, -24, 20, 16); c.fillRect(-10, -8, 10, 24); c.strokeRect(-10, -8, 10, 24);
    c.fillStyle = '#3f8fd8'; c.beginPath(); c.moveTo(112, -28); c.lineTo(126, -34); c.lineTo(126, -22); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(112, -6); c.lineTo(126, 0); c.lineTo(126, -12); c.closePath(); c.fill(); c.stroke(); c.restore(); },
  handheld: (c) => { c.save(); c.rotate(0.08); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a grey handheld game
    c.fillStyle = '#c8c4bc'; c.fillRect(-4, -80, 52, 82); c.strokeRect(-4, -80, 52, 82); c.fillStyle = '#8a9a5a'; c.fillRect(4, -72, 36, 30); c.strokeRect(4, -72, 36, 30);
    c.fillStyle = '#26221e'; c.fillRect(8, -30, 14, 4); c.fillRect(13, -35, 4, 14); c.fillStyle = '#a8205a'; c.beginPath(); c.arc(34, -26, 4, 0, TAU); c.arc(42, -32, 4, 0, TAU); c.fill(); c.restore(); },
  rice: (c) => { c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#f8f6ee'; c.beginPath(); c.arc(20, -30, 22, Math.PI, 0); c.fill(); c.stroke();
    c.fillStyle = '#c4371f'; c.beginPath(); c.moveTo(-4, -30); c.lineTo(44, -30); c.quadraticCurveTo(40, -2, 20, -2); c.quadraticCurveTo(0, -2, -4, -30); c.fill(); c.stroke(); c.restore(); },
  pen: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.85); c.fillStyle = '#26221e'; c.fillRect(-3, 0, 6, 46); c.fillStyle = '#e8c34a'; c.fillRect(-3, 40, 6, 6); c.restore(); },
  quill: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.85); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a feather pen, nib down
    c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(-20, 46, -6, 96); c.quadraticCurveTo(16, 52, 0, 6); c.fill(); c.stroke();
    c.strokeStyle = '#8a7a5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -4); c.lineTo(-4, 94); c.stroke(); c.fillStyle = INK; c.fillRect(-2, -12, 4, 9); c.restore(); },
  letter: (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 44); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a sealed envelope
    c.fillStyle = '#f2e6c6'; c.fillRect(-6, -70, 100, 64); c.strokeRect(-6, -70, 100, 64); c.beginPath(); c.moveTo(-6, -70); c.lineTo(44, -36); c.lineTo(94, -70); c.stroke();
    c.fillStyle = '#b01e24'; c.beginPath(); c.arc(44, -36, 8, 0, TAU); c.fill(); c.restore(); },
  scroll: (c) => { c.save(); unmirror(c, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // the proclamation, held up
    c.fillStyle = '#f2e6c6'; c.fillRect(-50, -132, 100, 120); c.strokeRect(-50, -132, 100, 120);
    c.fillStyle = '#c9a24a'; c.fillRect(-56, -142, 112, 12); c.strokeRect(-56, -142, 112, 12); c.fillRect(-56, -18, 112, 12); c.strokeRect(-56, -18, 112, 12);
    c.fillStyle = RED; c.font = '15px Luckiest'; c.textAlign = 'center'; c.fillText('PROCLAMATION', 0, -110); c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 5; i++) c.fillRect(-36, -94 + i * 13, 72, 4);
    c.fillStyle = '#b01e24'; c.beginPath(); c.arc(28, -34, 9, 0, TAU); c.fill(); c.restore(); },
  magazine: (c, a) => { c.save(); c.rotate(-a + 0.2); unmirror(c, 18); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a 19th-century magazine
    c.fillStyle = '#f4ead2'; c.fillRect(-12, -86, 62, 84); c.strokeRect(-12, -86, 62, 84); c.strokeStyle = '#c43c46'; c.strokeRect(-6, -80, 50, 72);
    c.fillStyle = '#3c221e'; c.font = '11px Luckiest'; c.textAlign = 'center'; c.fillText("LADY'S", 19, -66); c.fillText('BOOK', 19, -54);
    c.fillStyle = '#c43c46'; c.beginPath(); c.moveTo(13, -44); c.lineTo(25, -44); c.lineTo(32, -16); c.lineTo(6, -16); c.closePath(); c.fill(); c.fillStyle = '#f0d6be'; c.beginPath(); c.arc(19, -48, 6, 0, TAU); c.fill(); c.restore(); },
  ball: (c) => { c.save(); c.translate(26, -30); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // an 1890s leather soccer ball: brown panels, a laced seam
    c.fillStyle = '#9a5a2e'; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#5a321a'; c.lineWidth = 2.5; for (const a of [0.3, 1.9, 3.5, 5.0]) { c.beginPath(); c.arc(Math.cos(a) * 46, Math.sin(a) * 46, 36, a + Math.PI - 0.7, a + Math.PI + 0.7); c.stroke(); }
    c.strokeStyle = '#f0e2c0'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-6, -20 + i * 6); c.lineTo(6, -17 + i * 6); c.stroke(); }
    c.fillStyle = 'rgba(255,240,210,0.45)'; c.beginPath(); c.ellipse(-12, -14, 9, 5, -0.6, 0, TAU); c.fill(); c.restore(); },
  hammer: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.95); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a claw hammer, head up
    c.fillStyle = '#b07a46'; c.fillRect(-5, -6, 10, 84); c.strokeRect(-5, -6, 10, 84);
    c.fillStyle = '#6a6e74'; c.beginPath(); c.moveTo(-30, 70); c.lineTo(20, 70); c.lineTo(20, 92); c.lineTo(-30, 92); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(20, 74); c.quadraticCurveTo(40, 76, 44, 96); c.lineTo(36, 96); c.quadraticCurveTo(32, 84, 20, 88); c.fill(); c.stroke(); c.restore(); },
  basket: (c) => { c.save(); unmirror(c, 0); c.translate(0, -40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a woven peach basket, open side up
    c.fillStyle = '#d8a860'; c.beginPath(); c.moveTo(-58, -34); c.lineTo(58, -34); c.lineTo(42, 34); c.lineTo(-42, 34); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#a8763a'; c.lineWidth = 2.5; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 13, -34); c.lineTo(i * 10, 34); c.stroke(); }
    for (const y of [-14, 6, 24]) { c.beginPath(); c.moveTo(-54 + (y + 34) * 0.23, y); c.lineTo(54 - (y + 34) * 0.23, y); c.stroke(); }
    c.fillStyle = '#c4924a'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-62, -40, 124, 10); c.strokeRect(-62, -40, 124, 10); c.restore(); },
  rules: (c) => { c.save(); unmirror(c, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // the typed page of 13 rules, held up
    c.fillStyle = '#f6f0e0'; c.fillRect(-50, -140, 100, 132); c.strokeRect(-50, -140, 100, 132);
    c.fillStyle = '#1b1612'; c.font = '13px Luckiest'; c.textAlign = 'center'; c.fillText('BASKET BALL', 0, -122);
    c.fillStyle = 'rgba(27,22,18,0.55)'; for (let i = 0; i < 13; i++) c.fillRect(-38, -110 + i * 7.6, (i * 37) % 3 ? 76 : 58, 3); c.restore(); },
  cookie: (c) => { c.save(); unmirror(c, 0); c.translate(22, -30); cookieShape(c, 0, 0, 30, 1); c.restore(); }, // one chocolate chip cookie
  tray: (c) => { c.save(); unmirror(c, 0); c.translate(0, -26); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a cookie sheet held flat, cookies on it
    c.fillStyle = '#9aa3ad'; c.beginPath(); c.moveTo(-92, 0); c.lineTo(92, 0); c.lineTo(80, 16); c.lineTo(-80, 16); c.closePath(); c.fill(); c.stroke();
    for (const x of [-62, -21, 20, 61]) { c.save(); c.translate(x, -4); c.scale(1, 0.55); cookieShape(c, 0, 0, 19, x); c.restore(); } c.restore(); },
  cookbook: (c) => { c.save(); unmirror(c, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // the red 1938 cookbook, cover out
    c.fillStyle = '#8e2414'; c.fillRect(-46, -134, 92, 124); c.strokeRect(-46, -134, 92, 124); c.fillStyle = '#f4ecd8'; c.fillRect(-36, -122, 72, 44); c.strokeRect(-36, -122, 72, 44);
    c.fillStyle = '#3c221e'; c.font = '12px Luckiest'; c.textAlign = 'center'; c.fillText('TOLL HOUSE', 0, -104); c.font = '9px Luckiest'; c.fillText('TRIED AND TRUE', 0, -92); c.fillText('RECIPES', 0, -83);
    cookieShape(c, 0, -46, 20, 2); c.restore(); },
  dollar: (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a one-dollar bill
    c.fillStyle = '#cfe0c0'; c.fillRect(-4, -48, 92, 40); c.strokeRect(-4, -48, 92, 40); c.strokeStyle = '#3a6a3a'; c.lineWidth = 2; c.strokeRect(2, -42, 80, 28);
    c.fillStyle = '#2f5a2f'; c.font = '16px Luckiest'; c.textAlign = 'center'; c.fillText('1', 12, -22); c.fillText('1', 72, -22); c.beginPath(); c.ellipse(42, -28, 13, 10, 0, 0, TAU); c.fill(); c.restore(); },
  chipbag: (c) => { c.save(); unmirror(c, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a bag of chocolate chips, held up
    c.fillStyle = '#c4371f'; c.beginPath(); c.moveTo(-40, -132); c.lineTo(40, -132); c.lineTo(46, -10); c.lineTo(-46, -10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f7f2e6'; c.fillRect(-32, -118, 64, 34); c.strokeRect(-32, -118, 64, 34); c.fillStyle = '#3c221e'; c.font = '11px Luckiest'; c.textAlign = 'center'; c.fillText('CHOCOLATE', 0, -104); c.fillText('CHIPS', 0, -91);
    c.fillStyle = '#4a2a18'; for (const [x, y] of [[-20, -60], [4, -66], [22, -52], [-8, -40], [16, -30], [-24, -28]]) { c.beginPath(); c.moveTo(x - 7, y + 5); c.lineTo(x, y - 7); c.lineTo(x + 7, y + 5); c.closePath(); c.fill(); } c.restore(); },
  spoon: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.9); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a wooden spoon, bowl up
    c.fillStyle = '#c89a5a'; c.fillRect(-4, -4, 8, 70); c.strokeRect(-4, -4, 8, 70); c.beginPath(); c.ellipse(0, 82, 13, 18, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); },
  knife: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.9); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a chef's knife, blade up
    c.fillStyle = '#3a2a1e'; c.fillRect(-5, -6, 10, 34); c.strokeRect(-5, -6, 10, 34);
    c.fillStyle = '#d8dde2'; c.beginPath(); c.moveTo(-7, 28); c.lineTo(9, 28); c.lineTo(5, 104); c.lineTo(-7, 88); c.closePath(); c.fill(); c.stroke(); c.restore(); },
  shovel: (c, a) => { c.save(); c.rotate(-a + Math.PI * 0.95); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a coal shovel, a heap of coal on the blade
    c.fillStyle = '#a87a46'; c.fillRect(-5, -40, 10, 120); c.strokeRect(-5, -40, 10, 120); c.fillRect(-14, -52, 28, 12); c.strokeRect(-14, -52, 28, 12);
    c.fillStyle = '#5a5e64'; c.beginPath(); c.moveTo(-26, 80); c.lineTo(26, 80); c.lineTo(22, 132); c.quadraticCurveTo(0, 142, -22, 132); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1e1c1c'; for (const [x, y, r] of [[-10, 100, 9], [6, 96, 10], [-2, 112, 9], [12, 114, 7], [-14, 118, 7]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.restore(); },
  putty: (c) => { c.save(); unmirror(c, 0); c.translate(24, -32); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a lumpy ball of off-white putty
    c.fillStyle = '#efe4c8'; c.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * TAU, r = 30 * (1 + Math.sin(i * 2.7) * 0.07); c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(60,50,40,0.5)'; c.beginPath(); c.ellipse(8, 10, 12, 6, 0.4, 0, TAU); c.fill(); // the soot it picked up
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-10, -12, 8, 5, -0.6, 0, TAU); c.fill(); c.restore(); },
  dough: (c) => { c.save(); unmirror(c, 0); c.translate(26, -40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a tub of bright modelling dough, a red ball on top
    c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(-26, -16); c.lineTo(26, -16); c.lineTo(22, 30); c.lineTo(-22, 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e84a3a'; c.fillRect(-24, -2, 48, 14); c.strokeRect(-24, -2, 48, 14);
    c.beginPath(); c.arc(0, -24, 18, 0, TAU); c.fill(); c.stroke(); c.restore(); },
  presscam: (c) => { c.save(); unmirror(c, 0); c.translate(30, -44); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // an old press camera with a flash dish
    c.fillStyle = '#2a2a30'; c.beginPath(); c.roundRect(-26, -18, 52, 38, 5); c.fill(); c.stroke();
    c.fillStyle = '#4a4a52'; c.fillRect(-10, -26, 20, 8); c.strokeRect(-10, -26, 20, 8);
    c.fillStyle = '#6a6e76'; c.beginPath(); c.arc(6, 2, 13, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#9ac2e0'; c.beginPath(); c.arc(6, 2, 7, 0, TAU); c.fill();
    c.fillStyle = '#d8dce2'; c.beginPath(); c.arc(-26, -34, 17, 0, TAU); c.fill(); c.stroke(); // the flash reflector
    c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(-26, -34, 6, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-26, -17); c.lineTo(-20, -16); c.stroke(); c.restore(); },
  megaphone: (c) => { c.save(); unmirror(c, 0); c.translate(26, -34); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a director's megaphone
    c.fillStyle = '#f2ede0'; c.beginPath(); c.moveTo(-8, -8); c.lineTo(46, -26); c.lineTo(46, 26); c.lineTo(-8, 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c8302a'; c.beginPath(); c.moveTo(22, -17); c.lineTo(32, -21); c.lineTo(32, 21); c.lineTo(22, 17); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(46, 0, 6, 26, 0, 0, TAU); c.fillStyle = '#d8d2c2'; c.fill(); c.stroke(); c.restore(); },
  guitar: (c) => { c.save(); unmirror(c, 0); c.translate(14, -8); c.rotate(-0.75); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; // a red electric guitar
    c.fillStyle = '#7a4a26'; c.fillRect(-5, -96, 10, 70); c.strokeRect(-5, -96, 10, 70);
    c.fillStyle = '#2a2420'; c.beginPath(); c.roundRect(-8, -114, 16, 20, 4); c.fill(); c.stroke();
    c.fillStyle = '#d0302a'; c.beginPath(); c.ellipse(0, 18, 28, 26, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, -14, 20, 18, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#d0302a'; c.fillRect(-18, -6, 36, 14); // smooth the waist
    c.fillStyle = '#f4f0e6'; c.beginPath(); c.ellipse(6, 10, 12, 16, 0.3, 0, TAU); c.fill();
    c.fillStyle = '#d8d8dc'; c.fillRect(-9, -4, 18, 5); c.fillRect(-9, 16, 18, 5); c.restore(); },
};

// ---- the acting: what a timeline says at time t ----
const last = (list, t, d) => { let v = d; for (const [at, x] of list || []) if (at <= t + 1e-6) v = x; return v; };
const poseOf = p => (typeof p === 'string' ? POSES[p] || POSES.idle : { ...POSES.idle, ...(p || {}) });
const lerpArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function blink(t, seed = 0) { const per = 2.7 + ((seed * 0.731) % 1) * 1.6, ph = (t + seed * 1.37) % per; return ph < 0.13 ? 1 : 0; }

// the figure options + the 2D transform for one actor at time t
export function stateAt(a, t, words) {
  const seed = a.seed ?? 1;
  // pose: each change swings in over 0.22 s with a little overshoot
  const poses = a.poses?.length ? a.poses : [[-1e9, 'idle']];
  let i = -1; for (let k = 0; k < poses.length; k++) if (poses[k][0] <= t + 1e-6) i = k;
  let pose;
  if (i < 0) pose = poseOf(poses[0][1]);
  else {
    const to = poseOf(poses[i][1]), from = poseOf(i > 0 ? poses[i - 1][1] : poses[i][1]);
    const k = clamp(ease.outBack(clamp((t - poses[i][0]) / 0.22)), 0, 1.12);
    pose = { armF: lerpArm(from.armF, to.armF, k), armB: lerpArm(from.armB, to.armB, k), lean: lerp(from.lean || 0, to.lean || 0, k), wave: k > 0.5 ? to.wave : from.wave, kneel: k > 0.5 ? to.kneel : from.kneel };
  }
  const breathe = Math.sin(t * 2.1 + seed) * 0.03, sway = Math.sin(t * 0.7 + seed * 2) * 0.04;
  const armF = [...pose.armF], armB = [...pose.armB];
  armF[0] += breathe + (pose.wave ? Math.sin(t * 14) * 0.35 * pose.wave : 0);
  armB[0] -= breathe;
  // facing: walks face the way they go, turns flip through a squash
  let face = a.face ?? 1, walk = null, squash = 1;
  for (const [t0, f] of a.turns || []) if (t >= t0) { const k = clamp((t - t0) / 0.18); face = k < 0.5 ? face : f; squash = Math.min(squash, Math.abs(Math.cos(k * Math.PI))); }
  for (const [t0, t1, f] of a.walks || []) if (t >= t0 && t < t1) { walk = (t - t0) * 9; if (f) face = f; }
  // look: tween between keys
  const looks = a.looks || [];
  let look = 0;
  if (looks.length) {
    let j = 0; while (j + 1 < looks.length && looks[j + 1][0] <= t) j++;
    if (t <= looks[0][0]) look = looks[0][1];
    else if (j + 1 < looks.length) look = lerp(looks[j][1], looks[j + 1][1], ease.inOut(clamp((t - looks[j][0]) / Math.max(0.15, looks[j + 1][0] - looks[j][0]))));
    else look = looks[j][1];
  }
  // gaze: the eyes slide between keys (glances at another actor and back to the camera)
  const gazes = a.gazes || [];
  let gaze = a.gaze ?? 0;
  if (gazes.length) {
    let j = 0; while (j + 1 < gazes.length && gazes[j + 1][0] <= t) j++;
    if (t <= gazes[0][0]) gaze = gazes[0][1];
    else { const k = clamp((t - gazes[j][0]) / 0.12); gaze = lerp(j ? gazes[j - 1][1] : gazes[0][1], gazes[j][1], ease.inOut(k)); }
  }
  // reactions
  let sx = 1, sy = 1, rot = (pose.lean || 0) + sway * 0.25, lift = 0, bob = 0, shake = 0;
  for (const [t0, kind, amt0] of a.reacts || []) {
    const d = t - t0, amt = amt0 ?? 1; if (d < 0 || d > 1.2) continue;
    if (kind === 'jump') { // squash and stretch: a crouch, stretched on the way up and down, round at the top, a squash on landing and a settle
      const k = clamp(d / 0.5); lift += Math.sin(Math.PI * k) * 60 * amt;
      const st = d < 0.07 ? -0.14 * Math.sin(Math.PI * d / 0.07) : d < 0.5 ? 0.13 * Math.abs(Math.cos(Math.PI * k)) * clamp((d - 0.07) / 0.05)
        : d < 0.74 ? -0.15 * Math.sin(Math.PI * (d - 0.5) / 0.24) : d < 0.9 ? 0.04 * Math.sin(Math.PI * (d - 0.74) / 0.16) : 0;
      sy *= 1 + st * amt; sx /= 1 + st * amt * 0.8;
    }
    else if (kind === 'pop') { const k = clamp(d / 0.35); const s = 1 + Math.sin(Math.PI * k) * 0.12 * amt * (1 - k); sx /= s; sy *= s; }
    else if (kind === 'shake') look += Math.sin(d * 28) * 0.5 * amt * (1 - clamp(d / 0.7));
    else if (kind === 'nod') look += Math.sin(d * 16) * 0.35 * amt * (1 - clamp(d / 0.8));
    else if (kind === 'tremble') { bob += Math.sin(d * 60) * 2 * amt * (1 - clamp(d / 1.2)); rot += Math.sin(d * 47) * 0.015 * amt; }
    else if (kind === 'flinch') { const k = clamp(d / 0.4); rot -= Math.sin(Math.PI * k) * 0.12 * amt; sy *= 1 - Math.sin(Math.PI * k) * 0.06; }
    else if (kind === 'lean') rot += ease.outBack(clamp(d / 0.3)) * 0.12 * amt;
    else if (kind === 'fist') shake = Math.max(shake, amt * (1 - clamp(d / 1.0)));
  }
  if (shake) armF[0] += Math.sin(t * 30) * 0.12 * shake;
  // face: mood, blink, lip-sync, things worn
  const talking = (a.talk || []).some(([x, y]) => t >= x - 0.02 && t < y + 0.03);
  const wear = {}; for (const [at, w] of a.wear || []) if (at <= t) Object.assign(wear, w);
  const holdName = last(a.holds, t, null);
  const fig = {
    ...a.who, ...wear, armF, armB, look, gaze, emotion: last(a.moods, t, a.who.emotion || 'neutral'), kneel: pose.kneel,
    walk, bob, face: face * squash || 0.02, blink: a.blink === false ? 0 : blink(t, seed + 1),
    mouth: talking ? viseme(words, t, 1) : null,
  };
  if (holdName && PROPS[holdName]) fig.hold = PROPS[holdName];
  for (const k of Object.keys(fig)) if (fig[k] === undefined || fig[k] === null) delete fig[k];
  return { fig, xf: { sx, sy, rot, lift } };
}

// ---- cartoon effects drawn round the figure (Dec 2026, from the Rick's Clips study) ----
// a.react(t, kind): sweat (drops fly off), steam (red face, puffs from the head), speed (motion lines behind),
// zzz (floating Zs), shock (lines burst round the head), idea (a light bulb pops up), hearts, anger (a red vein mark)
export const FX = { sweat: 0.9, steam: 1.2, speed: 0.8, zzz: 2.4, shock: 0.6, idea: 1.1, hearts: 1.5, anger: 1.0 };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function inkFill(c, fill, w = 3.5) { c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = w; c.stroke(); }
function drop(c, x, y, s, ang) {
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -s * 1.5);
  c.quadraticCurveTo(s * 1.1, 0, 0, s); c.quadraticCurveTo(-s * 1.1, 0, 0, -s * 1.5); inkFill(c, '#9fd6f2', 2.6);
  c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-s * 0.3, -s * 0.1, s * 0.18, s * 0.32, 0, 0, TAU); c.fill(); c.restore();
}
function heart(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.45);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); inkFill(c, '#e8374a', 3);
}
export function drawFx(ctx, a, t, fig) {
  const f = Math.sign(fig.face || 1) || 1, hy = fig.kneel ? -182 : -224, hr = 58;
  for (const [t0, kind, amt0] of a.reacts || []) {
    const d = t - t0, dur = FX[kind]; if (!dur || d < 0 || d > dur) continue;
    const k = d / dur, amt = amt0 ?? 1, fade = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    ctx.save(); ctx.globalAlpha = fade; ctx.lineJoin = ctx.lineCap = 'round';
    if (kind === 'sweat') {
      for (let i = 0; i < 3; i++) {
        const ang = (i - 1) * 0.55 + f * 0.25, r = hr + 8 + 110 * k;
        const x = Math.sin(ang) * r, y = hy - Math.cos(ang) * r * 0.85 + 170 * k * k;
        drop(ctx, x, y, 11 * amt, ang + k * 1.2);
      }
    } else if (kind === 'steam') {
      ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = 0.42 * fade * amt;
      ctx.fillStyle = '#ff3b2a'; ctx.beginPath(); ctx.arc(0, hy, hr + 2, 0, TAU); ctx.fill(); ctx.restore();
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        const p = (d * 1.8 + i / 3) % 1, x = side * (34 + 26 * p) + Math.sin(p * 9 + i) * 6, y = hy - hr - 6 - 95 * p;
        ctx.globalAlpha = fade * Math.sin(Math.PI * Math.min(1, p * 1.2));
        ctx.beginPath(); ctx.arc(x, y, (9 + 18 * p) * amt, 0, TAU); inkFill(ctx, '#f4f4f2', 3);
      }
    } else if (kind === 'speed') {
      const g = Math.floor(t * 15);
      for (let i = 0; i < 8; i++) {
        const y = -40 - 230 * rnd(i + 3), len = (70 + 110 * rnd(i + g * 7)) * amt, x0 = -f * (56 + 18 * rnd(i + 9));
        ctx.strokeStyle = INK; ctx.lineWidth = 3 + 3 * rnd(i + 1); ctx.globalAlpha = fade * (0.6 + 0.4 * rnd(g + i));
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - f * len, y); ctx.stroke();
      }
      ctx.globalAlpha = fade * 0.9;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-f * (40 + i * 34 + k * 40), -8 - i * 4, (16 - i * 3) * (1 - k * 0.5), 0, TAU); inkFill(ctx, '#e9e2d2', 2.5); }
    } else if (kind === 'zzz') {
      ctx.font = '40px Luckiest'; ctx.textAlign = 'center';
      for (let i = 0; i < 3; i++) {
        const p = (d * 0.55 + i / 3) % 1, x = f * (38 + 60 * p), y = hy - hr - 6 - 66 * p, sz = 0.55 + 0.55 * p;
        ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz); ctx.rotate(-0.2 * f); ctx.globalAlpha = fade * Math.sin(Math.PI * p);
        ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeText('Z', 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText('Z', 0, 0); ctx.restore();
      }
    } else if (kind === 'shock') {
      const pop = ease.outBack(Math.min(1, k * 3));
      for (let i = 0; i < 9; i++) {
        const ang = -Math.PI / 2 + (i - 4) * 0.36, r0 = hr + 14 + 6 * pop, r1 = r0 + (20 + 12 * (i % 2)) * pop * amt;
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r0, hy + Math.sin(ang) * r0); ctx.lineTo(Math.cos(ang) * r1, hy + Math.sin(ang) * r1); ctx.stroke();
      }
    } else if (kind === 'idea') {
      const pop = ease.outBack(Math.min(1, k * 4)) * amt, y = hy - hr - 64;
      ctx.save(); ctx.translate(f * 6, y); ctx.scale(pop, pop);
      const glow = 0.5 + 0.5 * Math.sin(d * 18);
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU, r0 = 40, r1 = 52 + 8 * glow; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 - 6); ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1 - 6); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, -8, 26, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(10, 22); ctx.lineTo(-10, 22); ctx.closePath(); inkFill(ctx, '#fff2a0', 4);
      ctx.beginPath(); ctx.roundRect(-11, 22, 22, 14, 3); inkFill(ctx, '#9a9a9a', 3);
      ctx.restore();
    } else if (kind === 'hearts') {
      for (let i = 0; i < 3; i++) {
        const p = Math.min(1, Math.max(0, (d - i * 0.18) / (dur - 0.36))); if (p <= 0) continue;
        const x = (i - 1) * 34 + Math.sin(p * 8 + i) * 10, y = hy - hr - 10 - 110 * p;
        ctx.globalAlpha = fade * Math.min(1, (1 - p) * 3); heart(ctx, x, y, (12 + 6 * Math.sin(p * 14)) * amt);
      }
    } else if (kind === 'anger') {
      const pulse = 1 + 0.18 * Math.sin(d * 22), x = f * 36, y = hy - 40;
      ctx.save(); ctx.translate(x, y); ctx.scale(pulse * amt, pulse * amt); ctx.strokeStyle = '#d8231f'; ctx.lineWidth = 6;
      for (let q = 0; q < 4; q++) { ctx.save(); ctx.rotate(q * Math.PI / 2); ctx.beginPath(); ctx.moveTo(5, -16); ctx.quadraticCurveTo(5, -5, 16, -5); ctx.stroke(); ctx.restore(); }
      ctx.restore();
    }
    ctx.restore();
  }
}

export function drawActor(ctx, a, t, words, scale) {
  const { fig, xf } = stateAt(a, t, words);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(UNITS.footX, UNITS.footY - xf.lift);
  ctx.rotate(xf.rot);
  ctx.scale(xf.sx, xf.sy);
  toon(ctx, 0, 0, fig);
  drawFx(ctx, a, t, fig);
  ctx.restore();
}

export function run(job) {
  registerFonts();
  const words = job.words ? JSON.parse(fs.readFileSync(job.words, 'utf8')).words : [];
  const fps = job.fps || 30;
  let n = 0;
  for (const a of job.actors) {
    const scale = (job.scale || 2.2) * (a.res || 1);   // a.res: sharper for close-ups
    const W = Math.round(UNITS.w * scale), H = Math.round(UNITS.h * scale);
    const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');
    const dir = path.join(job.out, a.name);
    fs.mkdirSync(dir, { recursive: true });
    const frames = job.only ? job.only.filter(g => g >= a.frames[0] && g <= a.frames[1]) : null;
    for (let g = a.frames[0]; g <= a.frames[1]; g++) {
      if (frames && !frames.includes(g)) continue;
      const file = path.join(dir, String(g).padStart(4, '0') + '.png');
      if (!job.force && fs.existsSync(file)) continue;
      ctx.clearRect(0, 0, W, H);
      drawActor(ctx, a, (g - 1) / fps, words, scale);
      fs.writeFileSync(file, canvas.toBuffer('image/png'));
      n++;
    }
  }
  return n;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const job = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const n = run(job);
  console.log(`sprites: ${n} frames`);
}
