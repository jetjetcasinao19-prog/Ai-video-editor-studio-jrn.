// "How OK Started" — 2.5D STICKMAN CARTOON remake of ../ok-vox (the thirteenth short), on the same
// voice-over and word timings. The host under a neon OK, a planet of OK speech bubbles, a Boston editor
// laughing at his own joke, the 1830s abbreviation fad, the Boston Morning Post of 23 March 1839 with
// "o.k." circled in red, ALL CORRECT corrected to OLL KORRECT, a graveyard of dead jokes that OK climbs
// out of, Van Buren literally running for re-election, a HELLO-my-name-is sticker that says OLD
// KINDERHOOK, the OK Clubs marching, the word winning the trophy, a researcher rewinding the timeline
// to the one newspaper joke — and the last shot is the first shot again: "…has a beginning." → "OK is…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in ok-vox): Boston papers of the 1830s joked with abbreviations of
// misspellings (O.W. "oll wright", K.Y. "know yuse", N.S. "nuff sed"); the Boston Morning Post of
// 23 March 1839 printed "o.k. — all correct"; in 1840 Martin Van Buren ("Old Kinderhook", from
// Kinderhook, NY) ran for re-election and supporters formed OK Clubs; he lost; Allen Walker Read traced
// it in the 1960s (Smithsonian; Merriam-Webster).
import * as T from '../../styles/toon/remake.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'How OK Started',
  slug: 'ok-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 59.0,
  voice: '../ok-vox/voice.mp3',
  seed: 101,
  hook: { text: 'OK started as a *JOKE*', label: 'OK', y: 0.14 },
  brandKit: '',
  punch: ['joke.', 'trend.', 'purpose.', 'fast.', "didn't.", 'Clubs.', 'wins.', 'says.'],
};

// ---- the cast ----
const EDITOR = { outfit: 'vest', coat: '#5a3a2a', shirt: '#f4efe4', hair: 'side', hairColor: '#3a2a1a', mustache: 'handlebar', emotion: 'smug' };
const VAN = { outfit: 'suit', coat: '#26221e', shirt: '#f4efe4', tie: '#f4efe4', hair: 'wild', hairColor: '#e8e2d4', beard: 'short', beardColor: '#e8e2d4' };
const READ = { outfit: 'suit', coat: '#6a6a6a', shirt: '#f4efe4', tie: '#3f8fd8', hair: 'side', hairColor: '#c8c8c8', glasses: 'square' };
const NEWSBOY = { ...CAST.kid(1), outfit: 'vest', coat: '#5a4a3a', shirt: '#f4efe4', hat: 'cap', hatColor: '#4a4a4a' };
const PAPER = '#efe6cf', GOLD = '#ffd43b', RED = '#d8281c', BLUE = '#3f8fd8';
const FAD = [['O.W.', 'oll wright'], ['K.Y.', 'know yuse'], ['N.S.', 'nuff sed']];

// ---- 2D drawings ----
function big(c, text, x, y, size, fill = GOLD, rot = 0, font = 'Luckiest') { // inked cartoon lettering
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * 0.16; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore();
}
function burst(ctx, S, u, b0, b1, cy = 960) { // a turning sunburst backdrop
  ctx.fillStyle = b0; ctx.fillRect(0, 0, S.W, S.H);
  ctx.save(); ctx.translate(540, cy); ctx.rotate(u * 0.25); ctx.fillStyle = b1;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1700, i / 16 * TAU, (i + 0.5) / 16 * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function bubble(c, x, y, s, k, text = 'OK', col = BLUE) { // a speech bubble that pops in (k 0..1)
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s * k, s * k); c.lineJoin = 'round';
  c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 9;
  c.beginPath(); c.roundRect(-120, -74, 240, 148, 56); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-34, 70); c.lineTo(-66, 126); c.lineTo(18, 70); c.closePath(); c.fill(); c.stroke();
  c.fillRect(-30, 58, 44, 14);
  big(c, text, 0, 6, text.length > 3 ? 70 : 92, col);
  c.restore();
}
const SPOTS = [[190, 560, 'OK'], [880, 600, 'ok!'], [130, 980, 'O.K.'], [950, 1010, 'OK'], [250, 1440, 'okay'], [830, 1450, 'OK?'], [540, 450, 'OK!'], [540, 1560, 'ok'], [370, 760, 'OK'], [720, 1250, 'OK']];
function globe(ctx, S, u, o = {}) { // the planet, spinning, covered in OK speech bubbles
  burst(ctx, S, u, '#3f8fd8', '#5aa2e4', 1000);
  const R = o.r ?? 340, cx = 540, cy = 1000, spin = u * 0.22;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = '#7ac4f0'; ctx.fill(); ctx.clip();
  const LAND = [[0.1, -0.45, 0.42, 0.3], [0.55, 0.15, 0.3, 0.48], [-0.45, 0.25, 0.36, 0.3], [-0.2, -0.15, 0.22, 0.4], [0.95, -0.5, 0.3, 0.22], [1.45, 0.3, 0.38, 0.3], [1.2, -0.05, 0.2, 0.3]];
  ctx.fillStyle = '#5ab86a'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  for (const [lx, ly, w, h] of LAND) { const x = ((lx + spin) % 2 + 2) % 2 - 1; ctx.beginPath(); ctx.ellipse(cx + x * R * 1.2, cy + ly * R, w * R, h * R, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.35, cy - R * 0.4, R * 0.3, R * 0.16, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  const n = o.n ?? SPOTS.length;
  SPOTS.slice(0, n).forEach(([x, y, t], i) => bubble(ctx, x + Math.sin(u * 2 + i) * 8, y + Math.cos(u * 2.3 + i) * 8, 0.62 + (i % 3) * 0.12, ease.outBack(clamp((u - (o.at ?? 0) - i * (o.step ?? 0.16)) / 0.25)), t, [BLUE, RED, '#2a8a3a', '#9a5ac8'][i % 4]));
}
// the Boston Morning Post, 23 March 1839 — drawn in the paper's spirit, not a facsimile
const postTex = S => T.tex(S, 'post-1839', 1000, 1400, (c, w, h) => {
  c.fillStyle = PAPER; c.fillRect(0, 0, w, h);
  c.fillStyle = INK; c.textAlign = 'center';
  c.font = '900 84px Franklin'; c.fillText('BOSTON MORNING POST', w / 2, 120);
  c.fillRect(40, 150, w - 80, 7); c.font = '30px PlexMono'; c.fillText('SATURDAY, MARCH 23, 1839', w / 2, 196); c.fillRect(40, 216, w - 80, 3);
  c.fillStyle = 'rgba(27,22,18,0.42)';
  for (let col = 0; col < 3; col++) for (let i = 0; i < 34; i++) { if (col === 1 && i > 14 && i < 21) continue; const x = 50 + col * 310, y = 260 + i * 32; c.fillRect(x, y, 270 - ((i * 37 + col * 11) % 5) * 22, 12); }
  c.fillStyle = 'rgba(27,22,18,0.6)'; for (const x of [345, 655]) c.fillRect(x, 250, 3, 1100);
  c.fillStyle = PAPER; c.fillRect(250, 720, 500, 190);
  c.fillStyle = INK; c.font = '60px PlexMono'; c.fillText('o.k. — all', w / 2, 792); c.fillText('correct —', w / 2, 870);
});
function post(ctx, S, u, o = {}) { // the page, sliding in and zooming to the line; a red marker circle at o.circleAt
  ctx.fillStyle = '#2a2a34'; ctx.fillRect(0, 0, S.W, S.H);
  const tx = postTex(S), z = lerp(o.z0 ?? 0.95, o.z1 ?? 2.3, ease.inOut(clamp(u / (o.dur ?? 1.6)))), slide = 1 - ease.outBack(clamp(u / 0.35));
  ctx.save(); ctx.translate(540 + slide * 900, 960); ctx.rotate(-0.03 + slide * 0.3); ctx.scale(z, z); ctx.translate(-500, -lerp(700, 800, clamp((z - 0.95) / 1.35)));
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(14, 20, 1000, 1400); ctx.drawImage(tx, 0, 0);
  if (o.circleAt != null) { const k = clamp((S.u - o.circleAt) / 0.4); if (k > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(382, 774, 122, 60, -0.05, -1.2, -1.2 + TAU * 1.08 * ease.outCubic(k)); ctx.stroke(); } }
  ctx.restore();
}
function correction(ctx, S, u) { // ALL CORRECT → red pen → OLL KORRECT → O.K.
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, S.W, S.H);
  ctx.fillStyle = 'rgba(63,143,216,0.25)'; for (let y = 300; y < S.H; y += 70) ctx.fillRect(0, y, S.W, 3);
  ctx.fillStyle = 'rgba(216,40,28,0.35)'; ctx.fillRect(140, 0, 4, S.H);
  const words = [['ALL', 720, 'O'], ['CORRECT', 1040, 'K']];
  ctx.font = '900 190px Franklin'; ctx.textBaseline = 'alphabetic';
  words.forEach(([wd, y, fix], i) => {
    const k = ease.outBack(clamp((u - i * 0.25) / 0.3)); if (k <= 0) return;
    const W = Math.min(ctx.measureText(wd).width, 900), x0 = 540 - W / 2, fw = ctx.measureText(wd[0]).width * W / ctx.measureText(wd).width;
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(wd, x0, y, 900);
    const s = clamp((u - 0.85 - i * 0.3) / 0.2); // the red strike over the first letter
    if (s > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 - 10, y - 150); ctx.lineTo(x0 - 10 + (fw + 20) * s, y - 150 + 160 * s); ctx.stroke();
      const f = ease.outBack(clamp((u - 1.0 - i * 0.3) / 0.25)); if (f > 0) { ctx.save(); ctx.translate(x0 + fw / 2, y - 200); ctx.scale(f, f); ctx.rotate(-0.12); ctx.fillStyle = RED; ctx.font = '170px Caveat'; ctx.textAlign = 'center'; ctx.fillText(fix, 0, 0); ctx.restore(); } }
    ctx.restore();
  });
  const e = ease.outBack(clamp((u - 1.8) / 0.3)); if (e > 0) { ctx.save(); ctx.translate(540, 1590); ctx.scale(e, e); big(ctx, '= O.K.', 0, 0, 180, GOLD, -0.05); ctx.restore(); }
}
function fadCards(ctx, S, u) { // O.W. / K.Y. / N.S. — the joke abbreviations, popping in one by one
  burst(ctx, S, u, '#f2c230', '#f6d45a');
  FAD.forEach(([ab, said], i) => {
    const k = ease.outBack(clamp((u - 0.15 - i * 0.6) / 0.3)); if (k <= 0) return;
    const y = 560 + i * 310, rot = [-0.06, 0.05, -0.03][i];
    ctx.save(); ctx.translate(540, y); ctx.rotate(rot); ctx.scale(k * 0.9, k * 0.9);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-400, -130, 820, 280);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-420, -150, 820, 280, 24); ctx.fill(); ctx.stroke();
    big(ctx, ab, -200, -10, 150, [RED, BLUE, '#2a8a3a'][i]);
    ctx.fillStyle = INK; ctx.font = '100px Caveat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('“' + said + '”', 180, -10);
    ctx.restore();
  });
}
function grave(ctx, S, u, o = {}) { // dead jokes in a cartoon graveyard; o.ok: the OK stone that won't stay down
  const g = ctx.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, '#2a1c4a'); g.addColorStop(1, '#6a3a6a'); ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H);
  ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(820, 420, 110, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a1c4a'; ctx.beginPath(); ctx.arc(870, 390, 100, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a5a3a'; ctx.beginPath(); ctx.moveTo(0, 1360); ctx.quadraticCurveTo(540, 1240, 1080, 1360); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
  const stones = o.ok ? [['O.K.', 540, 0]] : FAD.map(([ab], i) => [ab, 220 + i * 320, i]);
  for (const [ab, x, i] of stones) {
    const k = o.ok ? 1 : ease.outBack(clamp((u - 0.1 - i * 0.35) / 0.3)); if (k <= 0) continue;
    const shake = o.ok ? Math.sin(u * 60) * 8 * clamp((u - 0.2) / 0.2) * (u < o.burst ? 1 : 0) : 0;
    ctx.save(); ctx.translate(x + shake, 1400 + (1 - k) * 300); ctx.lineJoin = 'round';
    ctx.fillStyle = '#9a9aa8'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-130, -260); ctx.arc(0, -260, 130, Math.PI, 0); ctx.lineTo(130, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '44px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('R.I.P.', 0, -300); ctx.font = '76px Luckiest'; ctx.fillText(ab, 0, -190);
    if (o.ok && u > o.burst) { ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-20, -390); ctx.lineTo(10, -300); ctx.lineTo(-15, -220); ctx.lineTo(20, -120); ctx.stroke(); }
    ctx.restore();
  }
  if (o.ok && u > o.burst) { // OK bursts out of the grave
    const k = ease.outBack(clamp((u - o.burst) / 0.35)); ctx.save(); ctx.translate(540, lerp(1300, 760, k)); ctx.scale(k, k); ctx.rotate(Math.sin(u * 5) * 0.05);
    big(ctx, 'OK', 0, 0, 330, GOLD); ctx.restore();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = 120 + (u - o.burst) * 900; ctx.fillStyle = i % 2 ? GOLD : '#fff'; ctx.beginPath(); ctx.arc(540 + Math.cos(a) * d, 900 + Math.sin(a) * d, 12, 0, TAU); ctx.fill(); }
  }
}
function nametag(ctx, S, u) { // HELLO my name is OLD KINDERHOOK — and the initials light up
  burst(ctx, S, u, '#3f8fd8', '#5aa2e4');
  const k = ease.outBack(clamp(u / 0.3)); ctx.save(); ctx.translate(540, 940); ctx.rotate(-0.05); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-430, -300, 880, 640);
  ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-450, -320, 900, 640, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '120px Luckiest'; ctx.fillText('HELLO', 0, -230); ctx.font = '50px Fredoka'; ctx.fillText('my name is', 0, -145);
  ctx.fillStyle = '#fff'; ctx.fillRect(-410, -100, 820, 380); ctx.strokeRect(-410, -100, 820, 380);
  const lit = clamp((u - 0.55) / 0.2);
  ctx.font = '120px Caveat'; ctx.fillStyle = INK; ctx.textAlign = 'left';
  const line = (txt, y) => { const W = ctx.measureText(txt).width, x0 = -W / 2, fw = ctx.measureText(txt[0]).width;
    if (lit > 0) { ctx.fillStyle = `rgba(255,212,59,${0.9 * lit})`; ctx.beginPath(); ctx.arc(x0 + fw / 2, y - 6, 70 * ease.outBack(lit), 0, TAU); ctx.fill(); }
    ctx.fillStyle = INK; ctx.fillText(txt, x0, y); };
  line('Old', 10); line('Kinderhook', 170);
  ctx.restore();
  const e = ease.outBack(clamp((u - 0.9) / 0.3)); if (e > 0) { ctx.save(); ctx.translate(540, 1560); ctx.scale(e, e); big(ctx, 'O.K.', 0, 0, 170, GOLD, 0.06); ctx.restore(); }
}
function trophy(ctx, S, u) { // the word takes the trophy
  burst(ctx, S, u, '#f2c230', '#f6d45a');
  const k = ease.outBack(clamp(u / 0.35)); ctx.save(); ctx.translate(540, 1080); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 12;
  ctx.fillStyle = '#e8a33a'; ctx.beginPath(); ctx.moveTo(-260, -380); ctx.lineTo(260, -380); ctx.quadraticCurveTo(250, 20, 0, 60); ctx.quadraticCurveTo(-250, 20, -260, -380); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 280, -260, 90, s > 0 ? -1.6 : 1.6 + Math.PI, s > 0 ? 1.4 : Math.PI - 1.4 + Math.PI, s < 0); ctx.stroke(); }
  ctx.fillStyle = '#c4832a'; ctx.fillRect(-50, 50, 100, 140); ctx.strokeRect(-50, 50, 100, 140); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-180, 190, 360, 90); ctx.strokeRect(-180, 190, 360, 90);
  big(ctx, 'OK', 0, -190, 200, '#fff');
  ctx.restore();
  for (let i = 0; i < 40; i++) { const x = (i * 263) % S.W, y = ((i * 151) % 900) - 200 + u * 700 * (0.7 + (i % 5) * 0.12); ctx.save(); ctx.translate(x, y % (S.H + 200)); ctx.rotate(u * 4 + i); ctx.fillStyle = [RED, BLUE, '#2a8a3a', '#fff', '#9a5ac8'][i % 5]; ctx.fillRect(-12, -6, 24, 12); ctx.restore(); }
}
function rewind(ctx, S, u) { // the researcher's timeline, rewound from the 1960s to one newspaper joke in 1839
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, S.W, S.H);
  const pan = 1400 * ease.inOut(clamp((u - 0.2) / 1.4));
  ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 880); ctx.lineTo(S.W, 880); ctx.stroke();
  const items = [['1839', 'one joke'], ['1840', 'OK Clubs'], ['1960s', 'the hunt']];
  items.forEach(([yr, what], i) => {
    const x = 540 + (i - 2) * 700 + pan;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, 880, 26, 0, TAU); ctx.fill();
    big(ctx, yr, x, 660, 130, i === 0 ? GOLD : '#fff');
    ctx.fillStyle = INK; ctx.font = '84px Caveat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(what, x, 790);
    if (i === 0) { const tx = postTex(S); ctx.save(); ctx.translate(x, 1160); ctx.rotate(-0.04); ctx.drawImage(tx, -130, -182, 260, 364); ctx.restore(); }
  });
  ctx.save(); ctx.globalAlpha = u < 1.6 ? 1 : clamp(1 - (u - 1.6) / 0.2); big(ctx, '⏪', 540, 500, 120, '#fff'); ctx.restore();
  const f = clamp((u - 1.7) / 0.35); if (f > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(540, 1160, 185, 235, -0.05, -1.2, -1.2 + TAU * 1.05 * ease.outCubic(f)); ctx.stroke(); }
}
function silly(ctx, S, u) { // OLL KORRECT, bouncing letter by letter
  burst(ctx, S, u, '#e05a8a', '#ea7aa2');
  const lines = [['OLL', 760], ['KORRECT', 1060]];
  lines.forEach(([wd, y], li) => [...wd].forEach((ch, i) => {
    const n = wd.length, x = 540 + (i - (n - 1) / 2) * 128, k = ease.outBack(clamp((u - 0.1 - (li * 3 + i) * 0.06) / 0.25));
    if (k <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(u * 9 + i + li) * 24); ctx.rotate(Math.sin(u * 7 + i * 1.7) * 0.18); ctx.scale(k, k); big(ctx, ch, 0, 0, 190, i === 0 ? GOLD : '#fff'); ctx.restore();
  }));
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const newsProp = (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = PAPER; c.fillRect(-6, -110, 96, 110); c.strokeRect(-6, -110, 96, 110);
  c.fillStyle = INK; c.font = '14px Luckiest'; c.textAlign = 'center'; c.fillText('MORNING POST', 42, -92); c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 6; i++) c.fillRect(4, -76 + i * 12, 74 - (i % 2) * 18, 4); c.restore(); };
const quillProp = (c, a) => { c.save(); c.rotate(-a + Math.PI); c.fillStyle = '#f4f4f0'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 40, 8, 34, 0.2, 0, TAU); c.fill(); c.stroke(); c.restore(); };

// ---- 3D: the newsroom and the campaign ----
const NEON = (w, S) => w.card([0, 2.65, -3.42], [1.5, 0.75], T.sign(S, 'ok-neon', 'OK', { kind: 'neon', color: '#ffd43b', w: 640, h: 320 }), { ink: 0 });
const MASTHEAD = (w, S, x = -0.6) => w.card([x, 2.55, -3.42], [2.2, 0.62], T.sign(S, 'masthead', 'MORNING POST', { kind: 'plank', w: 1024, h: 288 }), { ink: 0 });
const BANNER = (w, S, key, text, at = [0, 2.3, -3.2], size = [2.4, 0.7]) => w.card(at, size, T.sign(S, key, text, { kind: 'plank', w: 1024, h: 300 }), { ink: 0 });

// ---- stage marks and cameras ----
const ROOM = { set: 'room', table: false, light: 'interior' };
const DESK = { set: 'room', light: 'interior' };
const CU = (x, z, o = {}) => ({ target: [x, 1.35, z], dist: 3.6, height: 0.05, ...o });

// the opening: the host under a neon OK
const OPEN = shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: 0.2, amount: 0.35 }, cam: { target: [0, 1.6, -2.2], dist: 4.4, height: 0.12, yaw: -0.05 }, dof: 0.35,
  build: w => NEON(w, S),
  actors: [act([0.2, 0, -2.2], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'smug', talk: true })] }));

export const scenes = [
  { // 0.0 "OK is one of the most used words on earth, and it started as a joke."
    start: 0, title: 'OK', shots: [OPEN,
      { at: 'most', trans: 'pop', draw(ctx, u, S) { globe(ctx, S, u, { step: 0.14 }); } },
      { at: 'and', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: S.at('joke') + 0.02, amount: 0.4 }, cam: CU(0, -2.2, { dist: 3.9 }), dof: 0.45, build: w => MASTHEAD(w, S, 0),
        actors: [act([0, 0, -2.2], EDITOR, { pose: 'cheer', mood: 'happy', react: [{ at: 'joke', kind: 'jump' }] })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'A JOKE', { at: S.at('joke') - 0.05, y: 1640, size: 140, rot: -0.1 })) },
    ],
  },
  { // 6.9 "1830s, Boston."
    start: 6.8, title: 'Boston · 1830s', trans: 'boom',
    ...shot({ set: 'street', light: 'day', lit: 0.1, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.8, -1.2], dist: 5.8, height: 0.45 }, dof: 0.3,
      actors: [act([0.5, 0, -1.4], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] },
      (ctx, u, S) => { T.count(ctx, S, 1830, { from: 1800, at: 0.05, dur: 0.5, y: 360, suffix: 's' }); say(ctx, S, '*Boston*', { at: S.at('Boston') - 0.2, y: 520, size: 100 }); }),
  },
  { // 9.5 "Newspapers have a trend. Joke abbreviations of misspelled words."
    start: 9.4, title: 'A Newspaper Trend', trans: 'smack',
    shots: [
      shot({ set: 'street', light: 'day', lit: 0.1, skyline: 'town', ships: 'none', move: { kind: 'snap', snapAt: 1.1, amount: 0.4 }, cam: { target: [0, 1.3, -1.0], dist: 4.4, height: 0.2 }, dof: 0.4,
        actors: [act([0, 0, -1.0], NEWSBOY, { pose: 'raise', mood: 'happy', talk: true, hold: newsProp })],
        crowds: [{ center: [0, -2.8], size: [3.2, 0.8], n: 5, march: [0.6, 0], who: i => ({ ...CAST.crowd(i), emotion: 'happy' }) }] },
        (ctx, u, S) => { say(ctx, S, '*Newspapers*', { at: 0.05, y: 360, size: 100 }); T.stamp(ctx, S, 'NEW TREND', { at: S.at('trend') - 0.05, y: 1640, size: 120, rot: 0.08, color: BLUE }); }),
      { at: 'Joke', trans: 'pop', draw(ctx, u, S) { fadCards(ctx, S, u); say(ctx, S, 'Joke *abbreviations*', { at: 0.05, y: 330, size: 84 }); T.stamp(ctx, S, 'MISSPELLED', { at: S.at('misspelled') - 0.05, y: 1760, size: 90, rot: -0.06 }); } },
    ],
  },
  { // 14.6 "On March 23rd, 1839, the Boston Morning Post prints OK,"
    start: 14.5, title: 'Boston Morning Post · 1839', trans: 'boom',
    shots: [
      shot((u, S) => ({ ...DESK, move: 'push', cam: { target: [-0.6, 1.25, -1.4], dist: 4.8, height: 0.2 }, dof: 0.4,
        actors: [act([-0.6, 0, -1.6], EDITOR, { pose: 'write', mood: 'smug', hold: quillProp })] }),
        (ctx, u, S) => { T.count(ctx, S, 1839, { from: 1830, at: 0.05, dur: 0.5, y: 360 }); say(ctx, S, '*March 23*', { at: S.at('March') - 0.1, y: 520, size: 96 }); }),
      { at: 'the', trans: 'whip', draw(ctx, u, S) { post(ctx, S, u, { circleAt: S.at('OK') - 0.05, dur: 1.5 }); T.stamp(ctx, S, 'O.K.', { at: S.at('OK') + 0.2, y: 1660, size: 150, rot: -0.08 }); } },
    ],
  },
  { // 20.4 "short for All Correct, spelled wrong on purpose."
    start: 20.35, title: '“Oll Korrect”', trans: 'pop',
    shots: [
      { draw(ctx, u, S) { correction(ctx, S, u); } },
      { at: 'spelled', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: S.at('purpose') + 0.02, amount: 0.45 }, cam: CU(0, -2.2, { dist: 3.8 }), dof: 0.5, build: w => MASTHEAD(w, S, 0),
        actors: [act([0, 0, -2.2], EDITOR, { pose: 'hold', mood: 'smug', hold: newsProp, react: [{ at: 'purpose', kind: 'nod' }] })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'ON PURPOSE', { at: S.at('purpose') - 0.05, y: 1640, size: 120, rot: 0.08 })) },
    ],
  },
  { // 25.5 "Most of these jokes died fast."
    start: 25.4, title: 'Most Jokes Died', trans: 'smack',
    draw(ctx, u, S) { grave(ctx, S, u); say(ctx, S, 'Jokes *died* fast', { at: 0.05, y: 360, size: 100 }); },
  },
  { // 28.0 "OK didn't."
    start: 27.9, title: "OK Didn't", trans: 'pop',
    draw(ctx, u, S) { grave(ctx, S, u, { ok: true, burst: S.at('didn\'t') + 0.05 }); T.stamp(ctx, S, 'NOT DEAD', { at: S.at('didn\'t') + 0.3, y: 1660, size: 130, rot: -0.08, color: '#2a8a3a' }); },
  },
  { // 30.0 "In 1840, President Martin Van Buren runs for re-election."
    start: 29.9, title: 'Van Buren · 1840', trans: 'boom',
    shots: [
      shot((u, S) => ({ set: 'street', light: 'day', lit: 0.1, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.5, -1.8], dist: 4.6, height: 0.2 }, dof: 0.35,
        build: w => BANNER(w, S, 'van-1840', 'VAN BUREN 1840', [0, 2.55, -2.6], [2.0, 0.58]),
        actors: [act([0, 0, -1.8], VAN, { pose: 'wave', mood: 'happy', talk: false })],
        cards: [{ at: 1, name: 'Martin Van Buren', sub: '8th U.S. president', from: 'President', dur: 1.8 }] }),
        (ctx, u, S) => T.count(ctx, S, 1840, { from: 1839, at: 0.05, dur: 0.4, y: 1640 })),
      { at: 'runs', trans: 'whippan', ...shot({ set: 'landscape', hills: 0.5, trees: 5, light: 'day', move: { kind: 'push', amount: 0.6 }, cam: { target: [0, 1.3, -1.2], dist: 4.6, height: 0.25, yaw: 0.2 }, dof: 0.35,
        actors: [act([0, 0, -1.2], VAN, { pose: 'march', mood: 'determined' })] },
        (ctx, u, S) => say(ctx, S, 'He *runs* for re-election', { at: 0.05, y: 360, size: 84 })) },
    ],
  },
  { // 34.2 "His nickname? Old Kinderhook, after his hometown in New York."
    start: 34.15, title: 'Old Kinderhook', trans: 'smack',
    shots: [
      shot({ set: 'landscape', hills: 0.5, trees: 5, light: 'day', move: { kind: 'snap', snapAt: 0.3, amount: 0.45 }, cam: { target: [0, 1.4, -1.2], dist: 3.4, height: 0.05 }, dof: 0.5,
        actors: [act([0, 0, -1.2], VAN, { pose: 'shrug', mood: 'worried' })] },
        (ctx, u, S) => say(ctx, S, 'His *nickname*?', { at: 0.05, y: 360, size: 100 })),
      { at: 'Old', trans: 'pop', draw(ctx, u, S) { nametag(ctx, S, u); } },
      { at: 'after', trans: 'whip', ...shot((u, S) => ({ set: 'landscape', hills: 0.6, trees: 6, light: 'day', move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.4, -1.6], dist: 4.6, height: 0.25 }, dof: 0.35,
        build: w => { w.card([-0.35, 1.45, -2.3], [1.1, 0.36], T.sign(S, 'kinderhook', 'KINDERHOOK, N.Y.', { kind: 'plank', w: 1024, h: 330 }), { ink: 1 }); w.cyl([-0.35, 0, -2.32], 0.05, 1.25, '#6a4a2a', { n: 6 }); },
        actors: [act([0.62, 0, -1.6], { ...VAN, face: -1 }, { pose: 'point', mood: 'happy', talk: false })] }),
        (ctx, u, S) => say(ctx, S, 'His hometown in *New York*', { at: 0.05, y: 360, size: 82 })) },
    ],
  },
  { // 39.1 "His fans form OK Clubs."
    start: 39.0, title: 'The OK Clubs', trans: 'boom',
    ...shot((u, S) => ({ set: 'street', light: 'day', lit: 0.1, skyline: 'town', ships: 'none', move: { kind: 'snap', snapAt: S.at('Clubs') + 0.02, amount: 0.35 }, cam: { target: [0, 1.6, -2.0], dist: 5.4, height: 0.3 }, dof: 0.3,
      build: w => BANNER(w, S, 'ok-club', 'O.K. CLUB', [0, 2.6, -3.0], [1.9, 0.6]),
      crowds: [{ center: [0, -2.1], size: [2.6, 1.0], n: 7, march: [0, 0.3], who: i => ({ ...CAST.crowd(i), emotion: 'happy' }) }] }),
      (ctx, u, S) => { [[200, 980, 'OK!'], [880, 940, 'O.K.!'], [560, 1180, 'OK!']].forEach(([x, y, t], i) => bubble(ctx, x, y, 0.7, ease.outBack(clamp((u - 0.5 - i * 0.25) / 0.25)), t, [RED, BLUE, '#2a8a3a'][i])); T.stamp(ctx, S, 'O.K. CLUBS', { at: S.at('Clubs') - 0.05, y: 1640, size: 120, rot: -0.06 }); }),
  },
  { // 42.3 "Van Buren loses, but the word wins."
    start: 42.2, title: 'The Word Wins', trans: 'smack',
    shots: [
      shot({ set: 'street', light: 'dusk', lit: 0.3, skyline: 'town', ships: 'none', move: { kind: 'snap', snapAt: 0.55, amount: 0.45 }, cam: { target: [0, 1.4, -1.8], dist: 3.4, height: 0.05 }, dof: 0.5, weather: { kind: 'rain', amount: 0.5 },
        actors: [act([0, 0, -1.8], VAN, { pose: 'facepalm', mood: 'sad' })] },
        (ctx, u, S) => T.stamp(ctx, S, 'LOST', { at: S.at('loses') - 0.05, y: 1640, size: 160, rot: -0.1 })),
      { at: 'but', trans: 'pop', draw(ctx, u, S) { trophy(ctx, S, u); say(ctx, S, 'The *word* wins', { at: 0.05, y: 360, size: 104 }); T.stamp(ctx, S, 'WINNER', { at: S.at('wins') - 0.05, y: 1660, size: 130, rot: 0.08, color: '#2a8a3a' }); } },
    ],
  },
  { // 46.2 "In the 1960s, a language researcher traced it back to that one newspaper joke."
    start: 46.1, title: 'Traced Back · 1960s', trans: 'boom',
    shots: [
      shot({ set: 'study', light: 'interior', move: 'push', cam: { target: [0, 1.4, 1.1], dist: 3.8, height: 0.1 }, dof: 0.45,
        actors: [act([0, 0, 1.1], READ, { pose: 'hold', mood: 'deadpan', hold: newsProp, react: [{ at: 'researcher', kind: 'nod' }] })],
        cards: [{ at: 0, name: 'Allen Walker Read', sub: 'language researcher', from: 'language', dur: 1.6 }] },
        (ctx, u, S) => T.count(ctx, S, 1960, { from: 1840, at: 0.05, dur: 0.5, y: 360, suffix: 's' })),
      { at: 'traced', trans: 'whip', draw(ctx, u, S) { rewind(ctx, S, u); say(ctx, S, 'Traced *back*', { at: 0.05, y: 330, size: 100 }); T.stamp(ctx, S, 'FOUND IT', { at: S.at('joke') - 0.05, y: 1640, size: 100, rot: -0.06 }); } },
    ],
  },
  { // 51.7 "A silly spelling joke that the whole world now says."
    start: 51.55, title: 'The Whole World Says It', trans: 'pop',
    shots: [
      { draw(ctx, u, S) { silly(ctx, S, u); say(ctx, S, 'A *silly* spelling joke', { at: 0.05, y: 360, size: 84 }); } },
      { at: 'the', trans: 'zoom', draw(ctx, u, S) { globe(ctx, S, u + 3, { at: -3, step: 0.12, r: lerp(240, 360, ease.outCubic(clamp(u / 0.8))) }); say(ctx, S, 'The *whole world*', { at: 0.05, y: 330, size: 100 }); } },
    ],
  },
  // 56.8 "Every legend has a beginning." — the loop: back under the neon OK, exactly as the video starts
  T.loop({ shots: [OPEN] }, { start: 56.65, title: 'OK', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 1.2, type: 'pop', gain: 0.35 }, { t: 1.4, type: 'sparkle', gain: 0.3 }, { t: 2.2, type: 'pop', gain: 0.25 }, { t: 3.85, type: 'whoosh', gain: 0.3 }, { t: 5.4, type: 'slam', gain: 0.4 }, { t: 5.45, type: 'stamp', gain: 0.4 },
  { t: 6.85, type: 'boom', gain: 0.35 }, { t: 7.0, type: 'counter', gain: 0.3 }, { t: 7.9, type: 'pop', gain: 0.3 },
  { t: 9.45, type: 'whoosh', gain: 0.3 }, { t: 9.6, type: 'paper', gain: 0.35 }, { t: 10.5, type: 'stamp', gain: 0.4 }, { t: 11.45, type: 'pop', gain: 0.35 }, { t: 12.15, type: 'pop', gain: 0.3 }, { t: 12.75, type: 'pop', gain: 0.3 }, { t: 12.85, type: 'stamp', gain: 0.35 },
  { t: 14.55, type: 'boom', gain: 0.35 }, { t: 14.7, type: 'counter', gain: 0.3 }, { t: 15.0, type: 'pen', gain: 0.3 }, { t: 17.3, type: 'whoosh', gain: 0.35 }, { t: 17.4, type: 'swish', gain: 0.3 }, { t: 18.9, type: 'marker', gain: 0.4 }, { t: 19.15, type: 'stamp', gain: 0.4 },
  { t: 20.4, type: 'pop', gain: 0.3 }, { t: 21.25, type: 'marker', gain: 0.35 }, { t: 21.55, type: 'marker', gain: 0.3 }, { t: 22.2, type: 'ding', gain: 0.35 }, { t: 23.0, type: 'whoosh', gain: 0.3 }, { t: 23.95, type: 'slam', gain: 0.35 }, { t: 24.0, type: 'stamp', gain: 0.35 },
  { t: 25.45, type: 'whoosh', gain: 0.3 }, { t: 25.6, type: 'thud', gain: 0.35 }, { t: 25.95, type: 'thud', gain: 0.35 }, { t: 26.3, type: 'thud', gain: 0.35 }, { t: 26.8, type: 'flop', gain: 0.35 },
  { t: 27.95, type: 'pop', gain: 0.3 }, { t: 28.1, type: 'rumble', gain: 0.35 }, { t: 28.5, type: 'crack', gain: 0.45 }, { t: 28.55, type: 'boing', gain: 0.4 }, { t: 28.7, type: 'sparkle', gain: 0.4 }, { t: 28.8, type: 'stamp', gain: 0.4 },
  { t: 29.95, type: 'boom', gain: 0.35 }, { t: 30.1, type: 'counter', gain: 0.25 }, { t: 31.4, type: 'ding', gain: 0.3 }, { t: 32.4, type: 'zip', gain: 0.35 }, { t: 32.6, type: 'footsteps', gain: 0.3 },
  { t: 34.2, type: 'whoosh', gain: 0.3 }, { t: 34.5, type: 'squeak', gain: 0.3 }, { t: 35.3, type: 'pop', gain: 0.35 }, { t: 35.85, type: 'ding', gain: 0.35 }, { t: 36.2, type: 'boing', gain: 0.3 }, { t: 36.72, type: 'whoosh', gain: 0.3 }, { t: 37.9, type: 'pop', gain: 0.25 },
  { t: 39.05, type: 'boom', gain: 0.3 }, { t: 39.2, type: 'crowd', gain: 0.3 }, { t: 39.6, type: 'pop', gain: 0.3 }, { t: 39.85, type: 'pop', gain: 0.3 }, { t: 40.1, type: 'pop', gain: 0.3 }, { t: 40.85, type: 'stamp', gain: 0.4 },
  { t: 42.25, type: 'whoosh', gain: 0.25 }, { t: 42.75, type: 'slam', gain: 0.4 }, { t: 42.8, type: 'buzzer', gain: 0.35 }, { t: 43.3, type: 'flop', gain: 0.3 }, { t: 43.9, type: 'pop', gain: 0.35 }, { t: 44.0, type: 'applause', gain: 0.3 }, { t: 44.7, type: 'stamp', gain: 0.4 }, { t: 44.75, type: 'ding', gain: 0.35 },
  { t: 46.15, type: 'boom', gain: 0.3 }, { t: 46.3, type: 'counter', gain: 0.3 }, { t: 47.7, type: 'paper', gain: 0.3 }, { t: 48.55, type: 'reverse', gain: 0.3 }, { t: 48.6, type: 'scratch', gain: 0.35 }, { t: 50.3, type: 'marker', gain: 0.4 }, { t: 50.6, type: 'stamp', gain: 0.4 },
  { t: 51.6, type: 'pop', gain: 0.3 }, { t: 51.7, type: 'boing', gain: 0.35 }, { t: 52.3, type: 'squeak', gain: 0.3 }, { t: 53.8, type: 'zoom', gain: 0.35 }, { t: 54.0, type: 'pop', gain: 0.25 }, { t: 54.4, type: 'pop', gain: 0.25 }, { t: 54.8, type: 'sparkle', gain: 0.35 },
  { t: 56.7, type: 'pop', gain: 0.3 }, { t: 57.0, type: 'boing', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 116, root: 'G', scale: 'major', gain: 0.3,
  sections: [
    { from: 0, to: 6.8, mood: 'intro' }, { from: 6.8, to: 25.4, mood: 'groove' }, { from: 25.4, to: 27.9, mood: 'sad' }, { from: 27.9, to: 42.2, mood: 'drive' },
    { from: 42.2, to: 43.9, mood: 'sad' }, { from: 43.9, to: 46.1, mood: 'triumph' }, { from: 46.1, to: 51.55, mood: 'tense' }, { from: 51.55, to: 59.0, mood: 'groove' },
  ],
};
