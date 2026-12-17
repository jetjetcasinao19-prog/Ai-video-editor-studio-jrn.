// Shared 2D pictures for the BRAND ORIGINS series (origin3d shorts). Plain drawings only: no company logo,
// wordmark or mascot is ever drawn — brand names appear as plain words.
// Every picture is (g, w, h, u) => void, u = seconds since the picture appeared.
export const INK = '#17110f', PAPER = '#f2ead8', RED = '#8e2a30', GOLD = '#e2b64a', CREAM = '#f4ead0';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eo = k => 1 - (1 - clamp(k)) ** 3;
const font = (g, px) => { g.font = `${px}px "Archivo Black"`; };

export function stamp(g, w, h, u, text, { at = .55, x = .5, y = .7, color = '#b5232f', rot = -.14, size = .05 } = {}) {
  if (u < at) return; const s = Math.max(1, 2.2 - (u - at) / .12); g.save(); g.translate(w * x, h * y); g.rotate(rot); g.scale(s, s);
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 8; font(g, h * size); g.textAlign = 'center';
  const tw = g.measureText(text).width; g.strokeRect(-tw / 2 - 20, -h * size * .9, tw + 40, h * size * 1.4); g.fillText(text, 0, h * size * .3); g.restore();
}
// a card: background, a drawn object that pops in, a title over it and a line under it, an optional stamp
export const card = ({ bg = PAPER, title, sub, color = INK, subColor = RED, draw, stamp: st, stampColor, lines = true } = {}) => (g, w, h, u) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (lines) for (let y = h * .08; y < h; y += h * .035) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(0, y, w, 2); }
  if (draw) { const k = eo(u / .35); g.save(); g.translate(w / 2, h * .55); g.scale(.75 + .25 * k, .75 + .25 * k); g.rotate((1 - k) * -.15); draw(g, w, h, u); g.restore(); }
  g.textAlign = 'center';
  if (title) { g.fillStyle = color; let px = h * .05; font(g, px); while (g.measureText(title).width > w * .82) font(g, px *= .92); g.fillText(title, w / 2, h * .29); }
  if (sub) { g.fillStyle = subColor; let px = h * .03; font(g, px); while (g.measureText(sub).width > w * .82) font(g, px *= .92); g.fillText(sub, w / 2, h * .335); }
  if (st) stamp(g, w, h, u, st, { color: stampColor });
};
// two prices / numbers side by side, the second slams in
export const versus = ({ title, a, b, bg = PAPER } = {}) => (g, w, h, u) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  if (title) { g.fillStyle = INK; let px = h * .045; font(g, px); while (g.measureText(title).width > w * .86) font(g, px *= .92); g.fillText(title, w / 2, h * .29); }
  const box = (x, [label, val, col], k) => { if (k <= 0) return; g.save(); g.translate(x, h * .5); g.scale(k, k);
    g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-w * .2, -h * .12, w * .4, h * .24, 24); g.fill(); g.stroke();
    g.fillStyle = CREAM; let lp = h * .028; font(g, lp); while (g.measureText(label).width > w * .38) font(g, lp *= .9); g.fillText(label, 0, -h * .06); let px = h * .07; font(g, px); while (g.measureText(val).width > w * .36) font(g, px *= .9); g.fillText(val, 0, h * .05); g.restore(); };
  box(w * .27, a, eo(u / .3)); box(w * .73, b, u > .5 ? Math.max(1, 1.6 - (u - .5) / .15 * .6) * eo((u - .5) / .12) : 0);
};
// the objects (drawn around 0,0 — card() moves the origin to the middle of the picture)
const P = (g, fill, lw = 9) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = lw; g.fill(); g.stroke(); };
export const OBJ = {
  tractor(g, w, h, u) { const s = w * .0024; g.scale(s, s); const r = (u * 3) % 6.28;
    g.beginPath(); g.roundRect(-120, -90, 200, 90, 12); P(g, '#d0442c'); g.beginPath(); g.roundRect(-40, -170, 110, 90, 10); P(g, '#d0442c');
    g.beginPath(); g.rect(-25, -158, 80, 55); P(g, '#bfe0f0', 6); g.beginPath(); g.rect(-110, -150, 18, 62); P(g, '#3a3a3a', 6);
    for (const [x, y, rr] of [[-80, 10, 55], [80, -5, 85]]) { g.beginPath(); g.arc(x, y, rr, 0, 6.3); P(g, '#2a2a2a'); g.beginPath(); g.arc(x, y, rr * .5, 0, 6.3); P(g, '#e2b64a', 6);
      g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.rotate(1.57); g.beginPath(); g.moveTo(0, 0); g.lineTo(rr * .5, 0); g.stroke(); } g.restore(); } },
  clutch(g, w, h, u) { const R = w * .22; g.rotate(u * .6); g.beginPath(); g.arc(0, 0, R, 0, 6.3); P(g, '#9a9aa4'); g.beginPath(); g.arc(0, 0, R * .78, 0, 6.3); P(g, '#c8c8d0', 6);
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * .5236); g.beginPath(); g.rect(R * .45, -R * .05, R * .3, R * .1); P(g, '#7a7a84', 4); g.restore(); }
    g.beginPath(); g.arc(0, 0, R * .22, 0, 6.3); P(g, '#5a5a64', 6); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.047); g.beginPath(); g.arc(0, R * .13, R * .03, 0, 6.3); g.fillStyle = INK; g.fill(); g.restore(); } },
  paperRoll(g, w) { const s = w * .0024; g.scale(s, s); g.beginPath(); g.rect(-120, -110, 200, 220); P(g, '#f8f6f0'); g.beginPath(); g.ellipse(80, 0, 40, 110, 0, 0, 6.3); P(g, '#efece4'); g.beginPath(); g.ellipse(80, 0, 14, 40, 0, 0, 6.3); P(g, '#b8a88a', 6);
    g.beginPath(); g.moveTo(-120, 110); g.lineTo(-120, 190); g.lineTo(-40, 190); g.lineTo(-40, 110); P(g, '#f8f6f0', 7); },
  boot(g, w) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-60, -150); g.lineTo(40, -150); g.lineTo(40, 40); g.quadraticCurveTo(140, 40, 150, 100); g.lineTo(150, 130); g.lineTo(-70, 130); g.lineTo(-70, 0); g.closePath(); P(g, '#2f6a3a');
    g.beginPath(); g.rect(-75, 120, 232, 26); P(g, '#1d1d1d', 7); g.beginPath(); g.rect(-60, -150, 100, 26); P(g, '#3f7a4a', 6); },
  brickPhone(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.rotate(Math.sin(u * 3) * .05); g.beginPath(); g.roundRect(-70, -170, 140, 340, 30); P(g, '#3a3f48'); g.beginPath(); g.rect(-50, -140, 100, 80); P(g, '#a8c890', 6);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.beginPath(); g.roundRect(-48 + c * 34, -30 + r * 40, 28, 28, 6); P(g, '#c8ccd4', 4); } g.beginPath(); g.rect(40, -230, 14, 64); P(g, '#2a2a30', 5); },
  fish(g, w, h, u) { const s = w * .0026; g.scale(s, s); for (const [y, c] of [[-60, '#c8a070'], [20, '#b89060'], [100, '#d0aa7a']]) { g.save(); g.translate(Math.sin(u * 2 + y) * 6, y);
    g.beginPath(); g.ellipse(0, 0, 130, 34, 0, 0, 6.3); P(g, c, 7); g.beginPath(); g.moveTo(120, 0); g.lineTo(175, -34); g.lineTo(175, 34); g.closePath(); P(g, c, 7); g.beginPath(); g.arc(-90, -6, 7, 0, 6.3); g.fillStyle = INK; g.fill(); g.restore(); } },
  noodles(g, w) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-140, 0); g.quadraticCurveTo(0, 170, 140, 0); g.closePath(); P(g, '#e8e0d0'); g.strokeStyle = '#d8a850'; g.lineWidth = 7;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-110 + i * 35, 5); g.bezierCurveTo(-90 + i * 35, -120, -40 + i * 30, -60, -20 + i * 30, -190); g.stroke(); } g.beginPath(); g.rect(-150, -12, 300, 18); P(g, '#8e2a30', 6); },
  crtTv(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.roundRect(-150, -120, 300, 230, 22); P(g, '#6a4a2a'); g.beginPath(); g.roundRect(-120, -95, 190, 165, 30); P(g, '#2a2f2a', 7);
    g.fillStyle = `rgba(220,230,220,${.3 + .2 * Math.sin(u * 9)})`; g.fillRect(-105, -80, 160, 135); for (const y of [-40, 20]) { g.beginPath(); g.arc(105, y, 14, 0, 6.3); P(g, '#c8c0a8', 5); }
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, -120); g.lineTo(-80, -200); g.moveTo(10, -120); g.lineTo(60, -200); g.stroke(); },
  sneaker(g, w, h, u, col = '#f4f0e6') { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-160, 40); g.lineTo(-150, -40); g.quadraticCurveTo(-70, -60, -30, -110); g.lineTo(60, -110); g.quadraticCurveTo(90, -30, 160, -10); g.quadraticCurveTo(190, 10, 185, 45); g.closePath(); P(g, col);
    g.beginPath(); g.rect(-165, 40, 355, 28); P(g, '#2a2a2a', 7); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-20 + i * 18, -90 + i * 16); g.lineTo(40 + i * 18, -96 + i * 16); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-140 + i * 55, 68); g.lineTo(-130 + i * 55, 90); g.lineWidth = 8; g.stroke(); } },
  medal(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.rotate(Math.sin(u * 2.5) * .12); g.beginPath(); g.moveTo(-50, -200); g.lineTo(-10, -60); g.lineTo(10, -60); g.lineTo(50, -200); P(g, '#2f5d8a', 7);
    g.beginPath(); g.arc(0, 20, 90, 0, 6.3); P(g, '#e2b64a'); g.beginPath(); g.arc(0, 20, 62, 0, 6.3); P(g, '#f0cc60', 6); g.fillStyle = INK; font(g, 70); g.textAlign = 'center'; g.fillText('1', 0, 44); },
  kettle(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-150, -60); g.lineTo(150, -60); g.lineTo(120, 110); g.quadraticCurveTo(0, 150, -120, 110); g.closePath(); P(g, '#b8862e');
    g.beginPath(); g.rect(-160, -80, 320, 26); P(g, '#c8963e', 7); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(0, -80, 150, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    for (let i = 0; i < 3; i++) { const p = (u * .7 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - p)})`; g.lineWidth = 10; g.beginPath(); g.moveTo(-50 + i * 50, -110 - p * 120); g.quadraticCurveTo(-20 + i * 50, -150 - p * 120, -50 + i * 50, -190 - p * 120); g.stroke(); } },
  jug(g, w) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-60, -170); g.lineTo(60, -170); g.lineTo(60, -120); g.quadraticCurveTo(140, -80, 130, 40); g.quadraticCurveTo(120, 150, 0, 150); g.quadraticCurveTo(-120, 150, -130, 40); g.quadraticCurveTo(-140, -80, -60, -120); g.closePath(); P(g, '#d8c8a8');
    g.beginPath(); g.rect(-90, -20, 180, 80); P(g, '#f4ead0', 6); g.fillStyle = '#5a2a1a'; font(g, 30); g.textAlign = 'center'; g.fillText('SYRUP', 0, 32); g.beginPath(); g.rect(-30, -200, 60, 34); P(g, '#7a5a3a', 6); },
  glass(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-90, -150); g.lineTo(90, -150); g.lineTo(65, 150); g.lineTo(-65, 150); g.closePath(); P(g, 'rgba(220,235,245,.6)');
    g.beginPath(); g.moveTo(-82, -90); g.lineTo(82, -90); g.lineTo(65, 145); g.lineTo(-65, 145); g.closePath(); g.fillStyle = '#4a2214'; g.fill();
    for (let i = 0; i < 9; i++) { const p = (u * .8 + i / 9) % 1; g.beginPath(); g.arc(-50 + (i * 37) % 100, 130 - p * 210, 6, 0, 6.3); g.fillStyle = 'rgba(255,240,220,.6)'; g.fill(); } },
  sugarSack(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-120, -120); g.quadraticCurveTo(0, -170, 120, -120); g.quadraticCurveTo(150, 40, 120, 150); g.lineTo(-120, 150); g.quadraticCurveTo(-150, 40, -120, -120); P(g, '#e8dcc0');
    g.fillStyle = INK; font(g, 52); g.textAlign = 'center'; g.fillText('SUGAR', 0, 30); g.font = '28px Georgia'; g.fillText('100 LB', 0, 80); },
  loom(g, w, h, u) { const s = w * .0024; g.scale(s, s); g.beginPath(); g.rect(-170, -140, 340, 26); P(g, '#8a5a2e'); g.beginPath(); g.rect(-170, 90, 340, 26); P(g, '#8a5a2e');
    for (const x of [-170, 144]) { g.beginPath(); g.rect(x, -140, 26, 256); P(g, '#7a4a24'); } g.strokeStyle = 'rgba(60,40,30,.8)'; g.lineWidth = 3;
    for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(-130 + i * 12.5, -114); g.lineTo(-130 + i * 12.5, 90); g.stroke(); }
    const done = (u * 40) % 200; g.fillStyle = '#c8402e'; g.fillRect(-135, 90 - done, 270, done); g.strokeStyle = 'rgba(255,255,255,.25)'; for (let y = 90; y > 90 - done; y -= 8) { g.beginPath(); g.moveTo(-135, y); g.lineTo(135, y); g.stroke(); }
    const sx = Math.sin(u * 7) * 120; g.beginPath(); g.ellipse(sx, 80 - done, 30, 10, 0, 0, 6.3); P(g, '#e2b64a', 5); },
  car1936(g, w, h, u) { const s = w * .0024; g.scale(s, s); g.beginPath(); g.moveTo(-180, 40); g.lineTo(-170, -20); g.quadraticCurveTo(-90, -40, -60, -110); g.quadraticCurveTo(20, -140, 90, -100); g.quadraticCurveTo(170, -50, 185, 40); g.closePath(); P(g, '#2a2a30');
    g.beginPath(); g.moveTo(-40, -95); g.quadraticCurveTo(20, -120, 70, -92); g.lineTo(60, -40); g.lineTo(-50, -40); g.closePath(); P(g, '#9ac0d8', 6);
    for (const x of [-110, 120]) { g.save(); g.translate(x, 45); g.rotate(u * 4); g.beginPath(); g.arc(0, 0, 42, 0, 6.3); P(g, '#1d1d1d'); g.beginPath(); g.arc(0, 0, 18, 0, 6.3); P(g, '#c8c8c8', 5); g.restore(); } },
  cerealBowl(g, w, h, u) { const s = w * .0026; g.scale(s, s); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = (i % 7) * 18; g.save(); g.translate(Math.cos(a) * r * 1.4, -30 + Math.sin(a) * r * .4 - Math.max(0, 1 - u * 2) * (200 - i * 5)); g.rotate(a);
    g.beginPath(); g.ellipse(0, 0, 26, 16, 0, 0, 6.3); P(g, '#e8b040', 4); g.restore(); } g.beginPath(); g.moveTo(-170, -20); g.quadraticCurveTo(0, 220, 170, -20); g.closePath(); P(g, '#f4f0e6'); g.beginPath(); g.ellipse(0, -20, 170, 26, 0, 0, 6.3); P(g, '#e8e0d0', 6); },
  wheatPot(g, w, h, u) { const s = w * .0026; g.scale(s, s); g.beginPath(); g.moveTo(-150, -60); g.lineTo(150, -60); g.lineTo(130, 120); g.quadraticCurveTo(0, 150, -130, 120); g.closePath(); P(g, '#7a7a84');
    g.beginPath(); g.ellipse(0, -60, 150, 30, 0, 0, 6.3); P(g, '#c8a060', 7); for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(-120 + (i * 53) % 240, -64 + (i % 3) * 6, 10, 5, i, 0, 6.3); g.fillStyle = '#a88040'; g.fill(); }
    for (let i = 0; i < 3; i++) { const p = (u * .4 + i / 3) % 1; g.fillStyle = `rgba(120,140,90,${.5 * p})`; g.beginPath(); g.arc(-60 + i * 60, -110 - p * 60, 10 + p * 18, 0, 6.3); g.fill(); } },
  can(g, w, h, u) { const s = w * .0017; g.translate(0, h * .04); g.scale(s, s); g.beginPath(); g.rect(-75, -190, 150, 380); P(g, '#c8402e'); g.beginPath(); g.ellipse(0, -190, 75, 20, 0, 0, 6.3); P(g, '#d8d8de', 7); g.beginPath(); g.ellipse(0, 190, 75, 20, 0, 0, 3.14); P(g, '#a8a8b0', 7);
    g.fillStyle = '#f4ead0'; g.fillRect(-75, -40, 150, 70); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-75, -40, 150, 70); g.fillStyle = INK; font(g, 30); g.textAlign = 'center'; g.fillText('CHIPS', 0, 8);
    for (let i = 0; i < 5; i++) { const lift = Math.max(0, Math.min(1, u * 1.5 - i * .15)); g.save(); g.translate(0, -200 - i * 14 - lift * 22); g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(0, -28, 60, 0); g.quadraticCurveTo(0, 14, -60, 0); P(g, '#e8c060', 4); g.restore(); } },
  chipBag(g, w, h, u) { const s = w * .002; g.translate(0, h * .03); g.scale(s, s); g.beginPath(); g.moveTo(-120, -160); g.lineTo(120, -160); g.lineTo(140, 160); g.lineTo(-140, 160); g.closePath(); P(g, '#5a8a3a');
    g.fillStyle = '#f4ead0'; font(g, 40); g.textAlign = 'center'; g.fillText('CHIPS', 0, -20); for (let i = 0; i < 8; i++) { g.save(); g.translate(-90 + i * 26, 175 + (i % 3) * 8); g.rotate(i); g.beginPath(); g.moveTo(-14, 0); g.lineTo(0, -10); g.lineTo(12, 4); g.closePath(); P(g, '#e8c060', 3); g.restore(); } },
};
