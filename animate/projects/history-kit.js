// Shared 2D pictures for the HISTORY'S STRANGEST series (origin3d shorts). Plain drawings only: no logo, no real
// artwork copied. Builds on the Brand Origins kit (card, versus, stamp). Each object is drawn around 0,0.
export { card, versus, stamp, INK, PAPER, RED, GOLD, CREAM } from './brand-origins-kit.js';
import { INK, RED, GOLD } from './brand-origins-kit.js';
const P = (g, fill, lw = 9) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = lw; g.fill(); g.stroke(); };
const S = (g, w, k = .0017) => { const s = w * k; g.scale(s, s); };
const T = (g, t, x, y, px, c = INK) => { g.fillStyle = c; g.font = `${px}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
export const HK = {
  emu(g, w, h, u = 0) { S(g, w); g.translate(0, 55); const b = Math.sin(u * 14) * 10;
    g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, 60); g.lineTo(-40 + b, 200); g.moveTo(30, 60); g.lineTo(40 - b, 200); g.stroke();
    g.beginPath(); g.ellipse(0, 0, 150, 100, 0, 0, 6.3); P(g, '#5a4636'); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(-110 + (i * 47) % 220, -60 + (i * 31) % 110, 18, 8, .4, 0, 6.3); g.fill(); }
    g.beginPath(); g.moveTo(90, -40); g.quadraticCurveTo(140, -120, 120, -200); g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#6a8aa0'; g.stroke();
    g.beginPath(); g.ellipse(130, -215, 34, 28, 0, 0, 6.3); P(g, '#6a8aa0'); g.beginPath(); g.moveTo(160, -222); g.lineTo(210, -212); g.lineTo(160, -204); P(g, '#c8a060', 6);
    g.fillStyle = '#c8402e'; g.beginPath(); g.arc(138, -222, 9, 0, 6.3); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(140, -222, 4, 0, 6.3); g.fill(); },
  wheat(g, w) { S(g, w); g.strokeStyle = '#c8a060'; g.lineWidth = 8; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 40, 200); g.quadraticCurveTo(i * 50, 0, i * 70, -120); g.stroke();
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(i * 64 + (k % 2 ? 14 : -14), -100 + k * 26, 12, 22, k % 2 ? .5 : -.5, 0, 6.3); P(g, '#e2b64a', 4); } } },
  ammo(g, w) { S(g, w); g.beginPath(); g.rect(-180, -80, 360, 180); P(g, '#5a6a3a'); T(g, '10,000', 0, 0, 70, '#f4ead0'); T(g, 'ROUNDS', 0, 60, 34, '#f4ead0'); },
  tank(g, w, h, u = 0) { S(g, w, .0013); const k = Math.min(1, Math.max(0, (u - .5) * 3));
    g.beginPath(); g.rect(-150, -200, 300, 360); P(g, '#7a4a2a'); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; for (let y = -160; y < 160; y += 60) { g.beginPath(); g.moveTo(-150, y); g.lineTo(150, y); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = -180; y < 160; y += 30) { g.beginPath(); g.arc(-140, y, 4, 0, 6.3); g.arc(140, y, 4, 0, 6.3); g.fill(); }
    g.beginPath(); g.ellipse(0, -200, 150, 30, 0, 0, 6.3); P(g, '#8a5a3a'); g.fillStyle = '#5a3a1a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-90 + i * 60, 160 + (i % 2) * 6, 16, 50 * (.4 + .6 * ((i * .37 + u) % 1)), 0, 0, 6.3); g.fill(); }
    if (k > 0) { g.fillStyle = '#4a2a10'; g.beginPath(); g.ellipse(0, 200, 160 + 160 * k, 40 + 20 * k, 0, 0, 6.3); g.fill(); } },
  wave(g, w, h, u = 0) { S(g, w); g.beginPath(); g.moveTo(-260, 200); for (let x = -260; x <= 260; x += 20) g.lineTo(x, -40 - Math.sin(x / 60 + u * 6) * 40 - (x + 260) * .35); g.lineTo(260, 200); g.closePath(); P(g, '#5a3010'); g.fillStyle = 'rgba(255,220,160,.25)'; g.beginPath(); g.ellipse(80, -120, 60, 14, -.3, 0, 6.3); g.fill(); },
  palace(g, w, h, u = 0) { S(g, w); g.beginPath(); g.rect(-220, -60, 440, 220); P(g, '#e8dcc0'); g.beginPath(); g.rect(-60, -180, 120, 120); P(g, '#e8dcc0');
    g.fillStyle = '#5a4a3a'; for (let i = 0; i < 7; i++) { g.fillRect(-200 + i * 60, -20, 28, 44); g.fillRect(-200 + i * 60, 70, 28, 44); } g.fillRect(-30, -150, 60, 60);
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -180); g.lineTo(0, -280); g.stroke(); g.fillStyle = '#c8402e'; g.beginPath(); g.rect(0, -280, 80 * (1 - Math.min(1, u)), 50); g.fill(); },
  clock(g, w, h, u = 0) { S(g, w); g.beginPath(); g.arc(0, 0, 180, 0, 6.3); P(g, '#f4ead0', 12); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * .5236); g.fillStyle = INK; g.fillRect(-5, -170, 10, 26); g.restore(); }
    const a = -1.5708 + u * 6.283 * .63; g.strokeStyle = RED; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 140, Math.sin(a) * 140); g.stroke(); g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -90); g.stroke(); g.beginPath(); g.arc(0, 0, 14, 0, 6.3); P(g, INK, 2); },
  eiffel(g, w) { S(g, w, .0013); g.fillStyle = '#7a5a3a'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-170, 220); g.quadraticCurveTo(-60, 40, -26, -230); g.lineTo(26, -230); g.quadraticCurveTo(60, 40, 170, 220); g.lineTo(100, 220); g.quadraticCurveTo(0, 110, -100, 220); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.rect(-110, 60, 220, 22); P(g, '#8a6a4a', 6); g.beginPath(); g.rect(-60, -70, 120, 18); P(g, '#8a6a4a', 6); g.beginPath(); g.moveTo(0, -230); g.lineTo(0, -300); g.stroke();
    g.strokeStyle = 'rgba(244,234,208,.5)'; g.lineWidth = 3; for (let y = -200; y < 200; y += 30) { g.beginPath(); g.moveTo(-20 - (y + 230) * .3, y); g.lineTo(20 + (y + 230) * .3, y + 30); g.stroke(); } },
  radio(g, w, h, u = 0) { S(g, w); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 200); g.lineTo(0, -60); g.stroke(); g.beginPath(); g.arc(0, -70, 20, 0, 6.3); P(g, RED, 6);
    for (let i = 0; i < 3; i++) { const r = 60 + ((u * 120 + i * 50) % 150); g.strokeStyle = `rgba(232,64,46,${Math.min(1, 1.4 - r / 210)})`; g.lineWidth = 22; g.beginPath(); g.arc(0, -70, r, -2.4, -.74); g.stroke(); } },
  bicorne(g, w) { S(g, w); g.beginPath(); g.moveTo(-230, 40); g.quadraticCurveTo(0, -200, 230, 40); g.quadraticCurveTo(0, -20, -230, 40); P(g, '#1d1d24'); g.beginPath(); g.arc(-40, -40, 26, 0, 6.3); P(g, '#2f5d8a', 5); g.beginPath(); g.arc(-40, -40, 15, 0, 6.3); P(g, '#f4f0e6', 4); g.beginPath(); g.arc(-40, -40, 7, 0, 6.3); P(g, RED, 3); },
  ruler(g, w, h, u = 0) { S(g, w); g.beginPath(); g.rect(-60, -230, 120, 460); P(g, '#e2b64a'); g.strokeStyle = INK; g.lineWidth = 4; for (let i = 0; i <= 23; i++) { g.beginPath(); g.moveTo(-60, -230 + i * 20); g.lineTo(i % 5 ? -36 : -14, -230 + i * 20); g.stroke(); } },
  hornHelmet(g, w) { S(g, w); g.beginPath(); g.moveTo(-90, -60); g.quadraticCurveTo(-170, -80, -190, -210); g.quadraticCurveTo(-140, -110, -60, -100); P(g, '#f4ead0'); g.beginPath(); g.moveTo(90, -60); g.quadraticCurveTo(170, -80, 190, -210); g.quadraticCurveTo(140, -110, 60, -100); P(g, '#f4ead0');
    g.beginPath(); g.arc(0, 0, 130, Math.PI, 0); g.lineTo(130, 40); g.lineTo(-130, 40); g.closePath(); P(g, '#9a9aa4'); g.beginPath(); g.rect(-140, 30, 280, 30); P(g, '#7a7a84'); },
  plainHelmet(g, w) { S(g, w); g.beginPath(); g.arc(0, 0, 130, Math.PI, 0); g.lineTo(130, 40); g.lineTo(-130, 40); g.closePath(); P(g, '#8a8a94'); g.beginPath(); g.rect(-12, -130, 24, 170); P(g, '#7a7a84', 5); g.beginPath(); g.rect(-140, 30, 280, 26); P(g, '#7a7a84');
    g.beginPath(); g.moveTo(-90, 56); g.lineTo(-30, 56); g.lineTo(-20, 110); g.lineTo(20, 110); g.lineTo(30, 56); g.lineTo(90, 56); g.lineTo(80, 130); g.lineTo(-80, 130); g.closePath(); P(g, '#7a7a84'); g.fillStyle = INK; g.beginPath(); g.ellipse(-50, 92, 22, 14, 0, 0, 6.3); g.ellipse(50, 92, 22, 14, 0, 0, 6.3); g.fill(); },
  pisa(g, w, h, u = 0) { S(g, w, .0012); g.save(); g.translate(0, 230); g.rotate(.09 + Math.min(1, u) * .03); for (let i = 0; i < 8; i++) { const ww = i === 7 ? 70 : 90, y = -60 - i * 56; g.beginPath(); g.rect(-ww, y, ww * 2, 56); P(g, '#f4f0e6', 7); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = -ww + 16; k < ww - 10; k += 26) g.fillRect(k, y + 12, 10, 34); } g.restore();
    g.beginPath(); g.rect(-240, 228, 480, 16); P(g, '#8aa060', 5); },
  bread(g, w) { S(g, w); g.beginPath(); g.ellipse(0, 0, 200, 110, 0, 0, 6.3); P(g, '#c8823a'); g.strokeStyle = '#8a5020'; g.lineWidth = 10; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 70 - 40, -60); g.lineTo(i * 70 + 30, 50); g.stroke(); } },
  flame(g, w, h, u = 0) { S(g, w); const f = (s, c) => { g.beginPath(); g.moveTo(0, 140 * s); g.bezierCurveTo(-150 * s, 60 * s, -60 * s, -80 * s, 0 + Math.sin(u * 9) * 20 * s, -220 * s); g.bezierCurveTo(60 * s, -80 * s, 150 * s, 60 * s, 0, 140 * s); P(g, c, 8 * s); }; f(1, '#e8402e'); f(.66, '#e2b64a'); f(.33, '#f4ead0'); },
  sword(g, w) { S(g, w); g.rotate(-.6); g.beginPath(); g.rect(-14, -240, 28, 330); P(g, '#c8c8d0'); g.beginPath(); g.rect(-70, 90, 140, 22); P(g, GOLD); g.beginPath(); g.rect(-12, 112, 24, 90); P(g, '#5a3a22'); },
  calendar(g, w, h, u = 0) { S(g, w); g.beginPath(); g.roundRect(-180, -170, 360, 340, 18); P(g, '#f4ead0'); g.beginPath(); g.rect(-180, -170, 360, 70); P(g, RED); T(g, 'YEARS', 0, -135, 40, '#f4ead0'); T(g, String(Math.round(100 + 16 * Math.min(1, u * 1.4))), 0, 40, 140); },
};
