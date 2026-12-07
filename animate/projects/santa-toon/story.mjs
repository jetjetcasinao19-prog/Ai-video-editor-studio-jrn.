// "How Santa Became Red" — 2.5D STICKMAN CARTOON remake of ../santa-vox (the fourteenth short), on
// the same voice-over and word timings. The host with a soda bottle asking the question, Santa's coat
// splashed red, MYTH stamped, the 1823 poem, a jolly plump Santa, eight reindeer counted across the moon,
// Thomas Nast at his drawing board, a Harper's Weekly cover, the coat turning red down a row of
// drawings, red postcards from before 1931, Sundblom hired and painting, a 33-year billboard, a planet in
// love, the company's own "not us", luck, and the recipe poem + pen + soda = Santa — and the last shot is
// the first shot again: "…has a beginning." → "Coca-Cola made Santa red?"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in santa-vox): "A Visit from St. Nicholas" (Troy Sentinel, 1823) —
// "chubby and plump, a right jolly old elf", eight reindeer; Thomas Nast drew Santa for Harper's Weekly
// from 1863, red in colour by "Merry Old Santa Claus" (1881); red Santas appeared on postcards and in
// other ads before 1931; Coca-Cola hired Haddon Sundblom in 1931, his Santa ran until 1964; Coca-Cola
// says it did not invent the red Santa (Coca-Cola Company; Library of Congress). The soda bottle is a
// generic drawing — no company logo.
import * as T from '../../styles/toon/remake.mjs';
import { toon } from '../../styles/toon/character.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'How Santa Became Red',
  slug: 'santa-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 54.0,
  voice: '../santa-vox/voice.mp3',
  seed: 103,
  hook: { text: 'Did Coca-Cola make Santa *RED*?', label: 'SANTA CLAUS', y: 0.14 },
  brandKit: '',
  punch: ['myth.', 'reindeer.', 'red.', 'too.', 'ads.', 'love.', 'luck.', 'know.'],
};

// ---- the cast ----
const SANTA = CAST.santa;
const NAST = { outfit: 'suit', coat: '#3a3a3a', shirt: '#f4efe4', tie: '#1b1612', hair: 'side', hairColor: '#2a1c14', beard: 'short', mustache: 'thick' };
const SUNDBLOM = { outfit: 'vest', coat: '#4a6a8a', shirt: '#f4efe4', hair: 'side', hairColor: '#c8a060', emotion: 'happy' };
const EXEC = { ...CAST.suit(0), coat: '#26221e', tie: '#d8281c' };
const POET = { outfit: 'coat', coat: '#2a2a3a', shirt: '#f4efe4', hair: 'curly', hairColor: '#6a4a2a' };
const RED = '#d8281c', GOLD = '#ffd43b', CREAM = '#fbf6ea', NIGHT = '#141a3a', GREEN = '#2a8a3a';

// ---- 2D drawings ----
function big(c, text, x, y, size, fill = GOLD, rot = 0) { // inked cartoon lettering
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px Luckiest`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * 0.16; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore();
}
function burst(ctx, S, u, b0, b1, cy = 960) {
  ctx.fillStyle = b0; ctx.fillRect(0, 0, S.W, S.H);
  ctx.save(); ctx.translate(540, cy); ctx.rotate(u * 0.25); ctx.fillStyle = b1;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1700, i / 16 * TAU, (i + 0.5) / 16 * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function bottle(c, s = 1) { // a generic glass soda bottle, base at (0, 0), ~300 px tall at s = 1
  c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8;
  c.fillStyle = '#5a2a1a'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-56, -120); c.quadraticCurveTo(-40, -170, -52, -200); c.lineTo(-20, -260); c.lineTo(-18, -300); c.lineTo(18, -300); c.lineTo(20, -260); c.lineTo(52, -200); c.quadraticCurveTo(40, -170, 56, -120); c.lineTo(50, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8ccd0'; c.fillRect(-22, -318, 44, 22); c.strokeRect(-22, -318, 44, 22);
  c.fillStyle = RED; c.fillRect(-56, -150, 112, 64); c.strokeRect(-56, -150, 112, 64);
  c.fillStyle = '#fff'; c.font = '34px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SODA', 0, -116);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-36, -260, 10, 230);
  c.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const bottleProp = (c, a) => { c.save(); c.rotate(-a); unmirror(c, 0); c.translate(0, 52); bottle(c, 0.3); c.restore(); };
const quillProp = (c, a) => { c.save(); c.rotate(-a + Math.PI); c.fillStyle = '#f4f4f0'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 40, 8, 34, 0.2, 0, TAU); c.fill(); c.stroke(); c.restore(); };
const brushProp = (c, a) => { c.save(); c.rotate(-a + Math.PI); c.fillStyle = '#c4832a'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-4, 0, 8, 70); c.strokeRect(-4, 0, 8, 70); c.fillStyle = RED; c.beginPath(); c.ellipse(0, 78, 7, 14, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); };

function splash(ctx, S, u) { // Santa's coat: brown… then a bucket of red sloshes over it
  burst(ctx, S, u, '#f2c230', '#f6d45a');
  const k = clamp((u - 0.25) / 0.25), coat = k >= 1 ? RED : '#8a6a4a';
  ctx.save(); ctx.translate(540, 1500); toon(ctx, 0, 0, { ...SANTA, coat, s: 2.4, emotion: k >= 1 ? 'wow' : 'happy' }); ctx.restore();
  if (k > 0 && k < 1) { ctx.fillStyle = RED; for (let i = 0; i < 14; i++) { const a = -1.2 + i * 0.18; ctx.beginPath(); ctx.arc(540 + Math.cos(a) * 520 * k, 700 + Math.sin(a) * 200 + 900 * k * k, 40 - i, 0, TAU); ctx.fill(); } }
  if (k >= 1) for (let i = 0; i < 8; i++) { const x = 300 + i * 70, y = 1000 + ((u - 0.5) * 400 + i * 40) % 500; ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(x, y, 10, 18, 0, 0, TAU); ctx.fill(); }
}
function poem(ctx, S, u) { // the 1823 newspaper poem
  burst(ctx, S, u, '#3f6aa8', '#4f7ab8');
  const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 980); ctx.rotate(-0.04); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-370, -470, 760, 960);
  ctx.fillStyle = '#efe6cf'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.fillRect(-390, -490, 760, 960); ctx.strokeRect(-390, -490, 760, 960);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '40px PlexMono'; ctx.fillText('TROY SENTINEL · 1823', -10, -420);
  ctx.fillRect(-350, -395, 680, 5);
  ctx.font = '78px Caveat'; ctx.fillText('A Visit from', -10, -300); ctx.font = '96px Caveat'; ctx.fillText('St. Nicholas', -10, -200);
  ctx.fillStyle = 'rgba(27,22,18,0.4)'; for (let i = 0; i < 12; i++) ctx.fillRect(-310 + (i % 2) * 30, -110 + i * 46, 560 - (i % 3) * 70, 12);
  ctx.restore();
  const q = clamp((u - 1.2) / 0.3); if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(150, 1420, 820, 150, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '62px Caveat'; ctx.textAlign = 'center'; ctx.fillText('“chubby and plump…”', 560, 1515); ctx.restore(); }
}
function sky(ctx, S, u) { // eight reindeer across the moon, counted one by one
  const g = ctx.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, NIGHT); g.addColorStop(1, '#3a2a6a'); ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H);
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(i * 5.1 + u * 3)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc((i * 223) % S.W, (i * 131) % 1400, i % 6 ? 3 : 6, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(540, 960, 330, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8e2f0'; ctx.beginPath(); ctx.moveTo(0, 1600); ctx.quadraticCurveTo(540, 1480, 1080, 1600); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
  const x0 = lerp(1250, -260, clamp(u / 2.8)), y0 = 980 - Math.sin(u * 1.2) * 60;
  ctx.save(); ctx.translate(540, 980); ctx.scale(1.7, 1.7); ctx.translate(-540, -980);
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  const shown = Math.min(8, Math.floor(clamp((u - 0.05) / 1.3) * 8 + 0.0001));
  for (let i = 0; i < 8; i++) { const x = x0 + (i % 2) * 34 - Math.floor(i / 2) * 120 - 140, y = y0 - 70 + (i % 2) * 34 + Math.sin(u * 10 + i) * 6;
    if (i >= shown) continue;
    ctx.beginPath(); ctx.ellipse(x, y, 40, 18, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 6; for (const lx of [-22, 22]) { ctx.beginPath(); ctx.moveTo(x + lx, y + 10); ctx.lineTo(x + lx + Math.sin(u * 14 + i) * 10, y + 40); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - 34, y - 6); ctx.lineTo(x - 52, y - 34); ctx.stroke(); ctx.beginPath(); ctx.arc(x - 56, y - 38, 10, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 54, y - 46); ctx.lineTo(x - 48, y - 66); ctx.lineTo(x - 40, y - 72); ctx.stroke(); }
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 - 100, y0 - 50); ctx.lineTo(x0 + 60, y0 - 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0 + 40, y0 - 30); ctx.lineTo(x0 + 200, y0 - 30); ctx.quadraticCurveTo(x0 + 220, y0 + 20, x0 + 180, y0 + 20); ctx.lineTo(x0 + 40, y0 + 20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x0 + 150, y0 - 52, 22, 0, TAU); ctx.fill();
  ctx.restore();
  if (shown > 0) { const k = ease.outBack(clamp((u - (shown - 1) * 1.3 / 8) / 0.15)); ctx.save(); ctx.translate(540, 1720); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); big(ctx, shown + ' reindeer', 0, 0, 120, GOLD); ctx.restore(); }
}
function harpers(ctx, S, u) { // a Harper's Weekly cover with an ink-drawn Santa (black and white)
  burst(ctx, S, u, '#6a5a4a', '#7a6a5a');
  const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 1000); ctx.rotate(0.04); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-370, -500, 760, 1000);
  ctx.fillStyle = '#efe6cf'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.fillRect(-390, -520, 760, 1000); ctx.strokeRect(-390, -520, 760, 1000);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '900 76px Franklin'; ctx.fillText("HARPER'S WEEKLY", -10, -430); ctx.fillRect(-350, -405, 680, 5);
  ctx.font = '32px PlexMono'; ctx.fillText('A JOURNAL OF CIVILIZATION', -10, -365);
  ctx.save(); ctx.translate(-10, 360); ctx.filter = 'grayscale(1) contrast(1.4)'; toon(ctx, 0, 0, { ...SANTA, coat: '#9a9a9a', s: 1.9, emotion: 'happy' }); ctx.restore();
  ctx.restore();
}
function coatRow(ctx, S, u) { // Nast's Santa over the years: the coat warms up from tan to red
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, S.W, S.H);
  const COLS = ['#a89a80', '#a8784a', '#b8583a', '#c43a26', RED];
  COLS.forEach((col, i) => {
    const k = ease.outBack(clamp((u - i * 0.38) / 0.25)); if (k <= 0) return;
    const x = 200 + i * 170, y = 1200 + (i % 2) * 40;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-82, -360, 164, 400); ctx.strokeRect(-82, -360, 164, 400);
    ctx.save(); ctx.beginPath(); ctx.rect(-82, -360, 164, 400); ctx.clip(); toon(ctx, 0, 20, { ...SANTA, coat: col, s: 0.85, emotion: i === 4 ? 'happy' : 'deadpan' }); ctx.restore();
    ctx.restore();
  });
  const yr = Math.round(lerp(1863, 1881, clamp(u / 1.8)));
  big(ctx, String(yr), 540, 700, 170, yr >= 1881 ? RED : '#fff');
}
function postcards(ctx, S, u) { // red Santas on old postcards, fanned out — before any soda ad
  burst(ctx, S, u, '#2a6a3a', '#3a7a4a');
  for (let i = 0; i < 3; i++) {
    const k = ease.outBack(clamp((u - i * 0.25) / 0.3)); if (k <= 0) continue;
    ctx.save(); ctx.translate(540 + (i - 1) * 250, 1050 - Math.abs(i - 1) * 40); ctx.rotate((i - 1) * 0.22); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-190, -290, 400, 600);
    ctx.fillStyle = '#efe6cf'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillRect(-210, -310, 400, 600); ctx.strokeRect(-210, -310, 400, 600);
    ctx.fillStyle = ['#b8d0e8', '#f0d0a0', '#d0e8c0'][i]; ctx.fillRect(-190, -290, 360, 460);
    ctx.save(); ctx.beginPath(); ctx.rect(-190, -290, 360, 460); ctx.clip(); toon(ctx, -10, 160, { ...SANTA, s: 1.25, face: i === 2 ? -1 : 1 }); ctx.restore();
    ctx.fillStyle = INK; ctx.font = '44px Caveat'; ctx.textAlign = 'center'; ctx.fillText(['Merry Christmas', 'Season’s Greetings', 'A Joyful Noel'][i], -10, 235);
    ctx.restore();
  }
}
function billboard(ctx, S, u) { // the warm, smiling ad Santa — and the years it ran
  burst(ctx, S, u, '#c4281c', '#d43a2a');
  const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
  ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-440, -420, 880, 700, 30); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-440, -420, 880, 700, 30); ctx.clip(); toon(ctx, -110, 380, { ...SANTA, s: 2.1, emotion: 'happy' }); ctx.restore();
  ctx.save(); ctx.translate(290, 250); bottle(ctx, 1.1); ctx.restore();
  ctx.restore();
  const yr = Math.round(lerp(1931, 1964, ease.inOut(clamp((u - 0.4) / 2.2))));
  big(ctx, yr >= 1964 ? '33 YEARS!' : String(yr), 540, 1590, yr >= 1964 ? 130 : 150, yr >= 1964 ? GOLD : '#fff', yr >= 1964 ? -0.05 : 0);
}
function hearts(ctx, S, u) { // the world falls in love
  burst(ctx, S, u, '#e05a8a', '#ea7aa2', 1000);
  const R = 320; ctx.save(); ctx.beginPath(); ctx.arc(540, 1000, R, 0, TAU); ctx.fillStyle = '#7ac4f0'; ctx.fill(); ctx.clip();
  ctx.fillStyle = '#5ab86a'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  for (const [lx, ly, w, h] of [[0.1, -0.45, 0.42, 0.3], [0.55, 0.15, 0.3, 0.48], [-0.45, 0.25, 0.36, 0.3], [-0.2, -0.15, 0.22, 0.4], [1.2, -0.05, 0.3, 0.3]]) { const x = ((lx + u * 0.22) % 2 + 2) % 2 - 1; ctx.beginPath(); ctx.ellipse(540 + x * R * 1.2, 1000 + ly * R, w * R, h * R, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(540, 1000, R, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + u * 0.4, k = ease.outBack(clamp((u - i * 0.12) / 0.3)), d = 460 + Math.sin(u * 3 + i) * 20; if (k <= 0) continue;
    ctx.save(); ctx.translate(540 + Math.cos(a) * d, 1000 + Math.sin(a) * d * 0.95); ctx.scale(k * (1 + 0.1 * Math.sin(u * 8 + i)), k * (1 + 0.1 * Math.sin(u * 8 + i))); heart(ctx, 46); ctx.restore(); }
}
function heart(c, r) { c.fillStyle = RED; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.6, -r * 1.3, 0, -r * 0.4); c.bezierCurveTo(r * 0.6, -r * 1.3, r * 1.6, -r * 0.2, 0, r * 0.9); c.fill(); c.stroke(); }
function luck(ctx, S, u) { // "just luck": a slot machine lands on three red coats
  burst(ctx, S, u, '#2a8a3a', '#3a9a4a');
  ctx.save(); ctx.translate(540, 1000); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 12;
  ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.roundRect(-420, -380, 840, 680, 50); ctx.fill(); ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-380, -480, 760, 120, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '84px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LUCKY!', 0, -418);
  const COLS = ['#8a6a4a', '#3f8fd8', GREEN, '#9a5ac8', RED];
  for (let i = 0; i < 3; i++) {
    const stop = 0.5 + i * 0.35, spinning = u < stop, idx = spinning ? Math.floor(u * 22 + i * 3) % COLS.length : 4;
    ctx.fillStyle = '#fff'; ctx.fillRect(-360 + i * 245, -300, 230, 420); ctx.strokeRect(-360 + i * 245, -300, 230, 420);
    ctx.save(); ctx.beginPath(); ctx.rect(-360 + i * 245, -300, 230, 420); ctx.clip(); toon(ctx, -245 + i * 245, 140 + (spinning ? (u * 2600) % 200 - 100 : 0), { ...SANTA, coat: COLS[idx], s: 0.95, emotion: spinning ? 'wow' : 'happy' }); ctx.restore();
  }
  ctx.fillStyle = '#6a6a6a'; ctx.fillRect(440, -200, 30, 260); ctx.strokeRect(440, -200, 30, 260); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(455, -220 + clamp(u / 0.3) * 120, 40, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function recipe(ctx, S, u) { // poem + pen + soda ad = Santa
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, S.W, S.H);
  ctx.fillStyle = 'rgba(63,143,216,0.2)'; for (let y = 300; y < S.H; y += 70) ctx.fillRect(0, y, S.W, 3);
  const items = [[S.at('poem'), 'poem'], [S.at('cartoonist'), 'pen'], [S.at('soda'), 'soda']];
  items.forEach(([at, kind], i) => {
    const k = ease.outBack(clamp((u - at + 0.1) / 0.3)); if (k <= 0) return;
    const x = 260 + i * 280, y = 900;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate([-0.1, 0.06, -0.04][i]);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 115, 0, TAU); ctx.fill(); ctx.stroke();
    if (kind === 'poem') { ctx.fillStyle = '#efe6cf'; ctx.fillRect(-60, -80, 120, 160); ctx.strokeRect(-60, -80, 120, 160); ctx.fillStyle = 'rgba(27,22,18,0.5)'; for (let j = 0; j < 6; j++) ctx.fillRect(-44, -60 + j * 22, 88 - (j % 2) * 20, 6); }
    if (kind === 'pen') { ctx.rotate(0.6); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-14, -100, 28, 170); ctx.strokeRect(-14, -100, 28, 170); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-14, 70); ctx.lineTo(14, 70); ctx.lineTo(0, 110); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (kind === 'soda') { ctx.translate(0, 110); bottle(ctx, 0.7); }
    ctx.restore();
    if (i < 2) big(ctx, '+', x + 140, y, 80, '#fff');
  });
  ctx.save(); ctx.fillStyle = INK; ctx.font = '56px Caveat'; ctx.textAlign = 'center'; [['a poem', 260], ['a cartoonist', 540], ['a soda ad', 820]].forEach(([t, x], i) => { if (u > items[i][0]) ctx.fillText(t, x, 1110); }); ctx.restore();
}

// ---- 3D: walls painted on the room's back wall ----
const easelTex = S => T.tex(S, 'santa-easel', 600, 760, (c, w, h) => { c.fillStyle = '#d0e8f0'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); toon(c, w / 2, h - 30, { ...SANTA, s: 1.9, emotion: 'happy' }); c.restore(); c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(0, 0, w, h); });
const EASEL = (w, S, at = [-0.55, 1.35, -2.1]) => { w.card(at, [0.75, 0.95], easelTex(S), { ink: 1 }); w.cyl([at[0] - 0.25, 0, at[2] - 0.02], 0.03, at[1] - 0.4, '#6a4a2a', { n: 5 }); w.cyl([at[0] + 0.25, 0, at[2] - 0.02], 0.03, at[1] - 0.4, '#6a4a2a', { n: 5 }); };
const adTex = S => T.tex(S, 'soda-ad-wall', 2048, 1080, (c, w, h) => { c.fillStyle = '#d9c7a4'; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(w / 2 - 230, 330, 460, 230); c.fillStyle = '#fff'; c.font = '140px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ADS', w / 2, 450); });
const ADWALL = (w, S) => w.card([0, 2.2, -3.42], [11, 4.4], adTex(S), { ink: 0 });

// ---- stage marks and cameras ----
const ROOM = { set: 'room', table: false, light: 'interior' };
const CU = (x, z, o = {}) => ({ target: [x, 1.35, z], dist: 3.6, height: 0.05, ...o });

// the opening: the host holding up a soda bottle, eyebrow raised
const OPEN = shot({ ...ROOM, move: { kind: 'snap', snapAt: 0.2, amount: 0.35 }, cam: { target: [0, 1.4, -2.2], dist: 4.3, height: 0.1, yaw: -0.05 }, dof: 0.4, weather: { kind: 'snow', amount: 0.3 },
  build: w => w.actor([-0.5, 0, -2.3], c => bottle(c, 1), { h: 1.6 }),
  actors: [act([0.3, 0, -2.2], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'smug', talk: true })] });

export const scenes = [
  { // 0.0 "Coca-Cola made Santa red? That's a myth."
    start: 0, title: 'Santa Claus', shots: [OPEN,
      { at: 'Santa', trans: 'pop', draw(ctx, u, S) { splash(ctx, S, u); } },
      { at: 'That\'s', trans: 'smack', ...shot({ ...ROOM, move: { kind: 'snap', snapAt: 1.0, amount: 0.45 }, cam: CU(0.1, -2.2, { dist: 3.4 }), dof: 0.5,
        actors: [act([0.1, 0, -2.2], CAST.host, { pose: 'halt', mood: 'deadpan', talk: true })] },
        (ctx, u, S) => T.stamp(ctx, S, 'MYTH', { at: S.at('myth') - 0.05, y: 1640, size: 170, rot: -0.1 })) },
    ],
  },
  { // 4.0 "1823."
    start: 3.9, title: '1823', trans: 'boom',
    ...shot({ set: 'study', light: 'candle', move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.4, 1.1], dist: 3.8, height: 0.1 }, dof: 0.45,
      actors: [act([0, 0, 1.1], POET, { pose: 'write', mood: 'happy', hold: quillProp })] },
      (ctx, u, S) => T.count(ctx, S, 1823, { from: 1800, at: 0.05, dur: 0.5, y: 360 })),
  },
  { // 5.7 "A poem called A Visit from St. Nicholas describes him as jolly and plump,"
    start: 5.6, title: 'A Visit from St. Nicholas', trans: 'pop',
    shots: [
      { draw(ctx, u, S) { poem(ctx, S, u); say(ctx, S, 'A *poem*', { at: 0.05, y: 330, size: 100 }); } },
      { at: 'describes', trans: 'smack', ...shot({ set: 'room', light: 'interior', table: false, move: { kind: 'snap', snapAt: 1.25, amount: 0.4 }, cam: { target: [0, 1.2, -2.0], dist: 5.6, height: 0.1 }, dof: 0.45, weather: { kind: 'snow', amount: 0.3 },
        actors: [act([0, 0, -2.0], { ...SANTA, coat: '#8a6a4a' }, { pose: 'hips', mood: 'happy', talk: true, react: [{ at: 'jolly', kind: 'jump' }, { at: 'plump', kind: 'shake' }] })] },
        (ctx, u, S) => say(ctx, S, '*Jolly* and *plump*', { at: S.at('jolly') - 0.15, y: 360, size: 104 })) },
    ],
  },
  { // 10.8 "flying a sleigh with eight reindeer."
    start: 10.7, title: 'Eight Reindeer', trans: 'pop',
    draw(ctx, u, S) { sky(ctx, S, u); say(ctx, S, 'A flying *sleigh*', { at: 0.05, y: 330, size: 100 }); },
  },
  { // 13.7 "In the 1860s, cartoonist Thomas Nast starts drawing Santa for Harper's Weekly."
    start: 13.6, title: 'Thomas Nast · 1860s', trans: 'boom',
    shots: [
      shot({ set: 'study', light: 'interior', move: 'push', cam: { target: [0, 1.4, 1.1], dist: 3.8, height: 0.1 }, dof: 0.45,
        actors: [act([0, 0, 1.1], NAST, { pose: 'write', mood: 'happy', hold: quillProp })],
        cards: [{ at: 0, name: 'Thomas Nast', sub: 'cartoonist', from: 'Thomas', dur: 1.6 }] },
        (ctx, u, S) => T.count(ctx, S, 1860, { from: 1823, at: 0.05, dur: 0.5, y: 360, suffix: 's' })),
      { at: 'starts', trans: 'pop', draw(ctx, u, S) { harpers(ctx, S, u); } },
    ],
  },
  { // 19.5 "Over the years, his Santa's coat turns red."
    start: 19.45, title: 'The Coat Turns Red', trans: 'smack',
    draw(ctx, u, S) { coatRow(ctx, S, u); say(ctx, S, 'The coat turns *red*', { at: 0.05, y: 330, size: 86 }); },
  },
  { // 22.8 "Long before Coke, other artists were painting Santa in red too."
    start: 22.7, title: 'Red Before Coke', trans: 'boom',
    shots: [
      shot((u, S) => ({ ...ROOM, move: 'push', cam: { target: [0, 1.4, -2.0], dist: 4.4, height: 0.12 }, dof: 0.4, build: w => EASEL(w, S),
        actors: [act([0.45, 0, -2.0], { ...CAST.artist(0), face: -1 }, { pose: 'point', mood: 'smug', hold: brushProp })] }),
        (ctx, u, S) => say(ctx, S, 'Long *before* the soda', { at: 0.05, y: 360, size: 84 })),
      { at: 'painting', trans: 'pop', draw(ctx, u, S) { postcards(ctx, S, u); say(ctx, S, 'Red, *too*', { at: 0.05, y: 330, size: 110 }); T.stamp(ctx, S, 'BEFORE 1931', { at: S.at('too') - 0.05, y: 1660, size: 110, rot: -0.07 }); } },
    ],
  },
  { // 26.9 "Then, in 1931, Coca-Cola hires artist Haddon Sundblom to paint Santa for its ads."
    start: 26.8, title: '1931', trans: 'boom',
    shots: [
      { draw(ctx, u, S) { burst(ctx, S, u, '#c4281c', '#d43a2a'); const k = ease.outBack(clamp((u - 0.2) / 0.35)); ctx.save(); ctx.translate(540, 1400); ctx.scale(k * 2.2, k * 2.2); ctx.rotate(Math.sin(u * 6) * 0.05); bottle(ctx, 1); ctx.restore();
        T.count(ctx, S, 1931, { from: 1881, at: 0.05, dur: 0.6, y: 360 }); } },
      { at: 'hires', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: 'push', cam: { target: [0, 1.4, -2.0], dist: 4.4, height: 0.12 }, dof: 0.4, build: w => ADWALL(w, S),
        actors: [act([-0.45, 0, -2.0], EXEC, { pose: 'present', mood: 'happy', talk: false }), act([0.45, 0, -2.0], { ...SUNDBLOM, face: -1 }, { pose: 'wave', mood: 'happy' })],
        cards: [{ at: 2, name: 'Haddon Sundblom', sub: 'illustrator', from: 'Haddon', dur: 1.8 }] })) },
      { at: 'paint', trans: 'pop', ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: S.at('ads') + 0.02, amount: 0.4 }, cam: { target: [0, 1.35, -2.0], dist: 4.7, height: 0.1 }, dof: 0.45, build: w => EASEL(w, S, [-0.45, 1.35, -2.1]),
        actors: [act([0.4, 0, -2.0], { ...SUNDBLOM, face: -1 }, { pose: 'point', mood: 'happy', hold: brushProp })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'FOR THE ADS', { at: S.at('ads') - 0.05, y: 1640, size: 120, rot: -0.08 })) },
    ],
  },
  { // 34.1 "His warm, smiling Santa runs for over 30 years,"
    start: 34.0, title: 'A Warm, Smiling Santa', trans: 'pop',
    draw(ctx, u, S) { billboard(ctx, S, u); },
  },
  { // 37.7 "and the world falls in love."
    start: 37.6, title: 'The World Falls in Love', trans: 'pop',
    draw(ctx, u, S) { hearts(ctx, S, u); say(ctx, S, 'The world falls in *love*', { at: 0.6, y: 330, size: 78 }); },
  },
  { // 41.2 "Even Coca-Cola says it didn't invent him."
    start: 41.1, title: 'Not Us', trans: 'smack',
    ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: S.at('invent') + 0.02, amount: 0.45 }, cam: CU(0, -2.2, { dist: 3.6 }), dof: 0.5, build: w => ADWALL(w, S),
      actors: [act([0, 0, -2.2], EXEC, { pose: 'halt', mood: 'deadpan', talk: true, react: [{ at: 'didn\'t', kind: 'shake' }] })] }),
      (ctx, u, S) => T.stamp(ctx, S, 'NOT OUR IDEA', { at: S.at('invent') - 0.05, y: 1640, size: 110, rot: -0.08 })),
  },
  { // 43.9 "The red? That's just luck."
    start: 43.85, title: 'Just Luck', trans: 'pop',
    draw(ctx, u, S) { luck(ctx, S, u); say(ctx, S, 'The *red*?', { at: 0.05, y: 280, size: 100 }); T.stamp(ctx, S, 'JUST LUCK', { at: S.at('luck') - 0.05, y: 1660, size: 120, rot: 0.07, color: GOLD }); },
  },
  { // 46.3 "A poem, a cartoonist, and a soda ad built the Santa we know."
    start: 46.2, title: 'The Recipe', trans: 'smack',
    shots: [
      { draw(ctx, u, S) { recipe(ctx, S, u); } },
      { at: 'built', trans: 'boom', ...shot({ set: 'street', light: 'night', lit: 1, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.4, -1.4], dist: 4.4, height: 0.15 }, dof: 0.4, weather: { kind: 'snow', amount: 0.6 },
        actors: [act([0, 0, -1.4], SANTA, { pose: 'cheer', mood: 'happy', talk: false, react: [{ at: 'know', kind: 'jump' }] })] },
        (ctx, u, S) => say(ctx, S, 'The Santa *we know*', { at: 0.05, y: 360, size: 96 })) },
    ],
  },
  // 52.0 "Every legend has a beginning." — the loop: the host and the soda bottle, exactly as the video starts
  T.loop({ shots: [OPEN] }, { start: 51.85, title: 'Santa Claus', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 1.1, type: 'pop', gain: 0.3 }, { t: 1.35, type: 'splash', gain: 0.45 }, { t: 1.6, type: 'squeak', gain: 0.3 }, { t: 2.0, type: 'whoosh', gain: 0.3 }, { t: 2.95, type: 'buzzer', gain: 0.35 }, { t: 3.0, type: 'stamp', gain: 0.45 },
  { t: 3.95, type: 'boom', gain: 0.35 }, { t: 4.1, type: 'counter', gain: 0.3 }, { t: 4.6, type: 'pen', gain: 0.3 },
  { t: 5.65, type: 'page', gain: 0.35 }, { t: 7.0, type: 'chime', gain: 0.3 }, { t: 8.15, type: 'whoosh', gain: 0.3 }, { t: 9.2, type: 'boing', gain: 0.4 }, { t: 9.9, type: 'boing', gain: 0.3 }, { t: 9.95, type: 'squeak', gain: 0.25 },
  { t: 10.75, type: 'sparkle', gain: 0.35 }, { t: 11.2, type: 'bell', gain: 0.3 }, { t: 11.6, type: 'bell', gain: 0.25 }, { t: 12.1, type: 'ding', gain: 0.35 },
  { t: 13.65, type: 'boom', gain: 0.35 }, { t: 13.8, type: 'counter', gain: 0.3 }, { t: 15.0, type: 'pen', gain: 0.3 }, { t: 16.45, type: 'pop', gain: 0.3 }, { t: 16.6, type: 'paper', gain: 0.35 }, { t: 17.9, type: 'ding', gain: 0.3 },
  { t: 19.5, type: 'whoosh', gain: 0.3 }, { t: 19.6, type: 'pop', gain: 0.25 }, { t: 20.0, type: 'pop', gain: 0.25 }, { t: 20.35, type: 'pop', gain: 0.25 }, { t: 20.75, type: 'pop', gain: 0.25 }, { t: 21.1, type: 'pop', gain: 0.3 }, { t: 21.7, type: 'sparkle', gain: 0.35 },
  { t: 22.75, type: 'boom', gain: 0.3 }, { t: 23.3, type: 'swish', gain: 0.3 }, { t: 24.75, type: 'pop', gain: 0.3 }, { t: 25.0, type: 'paper', gain: 0.3 }, { t: 25.9, type: 'stamp', gain: 0.4 },
  { t: 26.85, type: 'boom', gain: 0.35 }, { t: 27.0, type: 'counter', gain: 0.3 }, { t: 27.1, type: 'pop', gain: 0.35 }, { t: 28.2, type: 'bubble', gain: 0.3 }, { t: 29.5, type: 'whoosh', gain: 0.3 }, { t: 30.0, type: 'ding', gain: 0.3 },
  { t: 31.8, type: 'pop', gain: 0.3 }, { t: 32.2, type: 'swish', gain: 0.3 }, { t: 32.9, type: 'stamp', gain: 0.4 },
  { t: 34.05, type: 'pop', gain: 0.35 }, { t: 34.3, type: 'sparkle', gain: 0.3 }, { t: 34.5, type: 'counter', gain: 0.35 }, { t: 36.7, type: 'ding', gain: 0.4 }, { t: 36.75, type: 'stamp', gain: 0.35 },
  { t: 37.65, type: 'pop', gain: 0.3 }, { t: 38.0, type: 'chime', gain: 0.3 }, { t: 39.8, type: 'applause', gain: 0.3 }, { t: 40.0, type: 'sparkle', gain: 0.3 },
  { t: 41.15, type: 'whoosh', gain: 0.3 }, { t: 42.45, type: 'buzzer', gain: 0.3 }, { t: 42.8, type: 'stamp', gain: 0.4 }, { t: 42.85, type: 'slam', gain: 0.35 },
  { t: 43.9, type: 'pop', gain: 0.3 }, { t: 44.0, type: 'clank', gain: 0.3 }, { t: 44.4, type: 'click', gain: 0.3 }, { t: 44.75, type: 'click', gain: 0.3 }, { t: 45.1, type: 'click', gain: 0.3 }, { t: 45.25, type: 'coins', gain: 0.4 }, { t: 45.3, type: 'stamp', gain: 0.35 },
  { t: 46.25, type: 'whoosh', gain: 0.25 }, { t: 46.45, type: 'pop', gain: 0.3 }, { t: 47.2, type: 'pop', gain: 0.3 }, { t: 48.5, type: 'pop', gain: 0.3 }, { t: 49.1, type: 'boom', gain: 0.3 }, { t: 49.3, type: 'bell', gain: 0.3 }, { t: 50.7, type: 'sparkle', gain: 0.35 },
  { t: 51.9, type: 'pop', gain: 0.3 }, { t: 52.3, type: 'boing', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 120, root: 'F', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 3.9, mood: 'intro' }, { from: 3.9, to: 13.6, mood: 'groove' }, { from: 13.6, to: 26.8, mood: 'drive' },
    { from: 26.8, to: 41.1, mood: 'triumph' }, { from: 41.1, to: 46.2, mood: 'tense' }, { from: 46.2, to: 54.0, mood: 'groove' },
  ],
};
