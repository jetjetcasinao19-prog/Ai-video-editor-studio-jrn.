// "He Named the Big Bang — and Hated It" — 2.5D STICKMAN CARTOON remake of ../big-bang-vox (the
// twelfth short), on the same voice-over and word timings. A grumpy astronomer at a BBC microphone,
// a KABOOM, a priest-physicist in 1927 Belgium with a wild idea, galaxies rushing apart and back to one
// point, Einstein's verdict at the chalkboard, the 1949 broadcast with air quotes, the name that
// sticks, the 1965 horn antenna that hears leftover heat, Lemaître hearing the news — and the last
// shot is the first shot again: "…has a beginning." → "The man who named the Big Bang…"
// u = seconds since the shot started; S.at('word') = when that word is said.
//
// Facts used on screen (checked, as in big-bang-vox): Georges Lemaître, a Belgian priest and
// physicist, published an expanding universe in 1927 and later traced it to a single "primeval
// atom"; Einstein reportedly told him "your calculations are correct, but your physics is
// abominable" (Solvay, 1927, as Lemaître recalled); Fred Hoyle, a steady-state supporter, said "Big
// Bang" on BBC radio in March 1949; in 1965 Penzias and Wilson at Bell Labs (New Jersey) found the
// cosmic microwave background; Lemaître heard of it shortly before he died in June 1966 (AIP; NASA; BBC).
import * as T from '../../styles/toon/remake.mjs';
const { clamp, lerp, ease, TAU, INK, CAST, act, shot, say } = T;

export const meta = {
  title: 'He Named the Big Bang — and Hated It',
  slug: 'big-bang-toon',
  style: 'toon',
  width: 1080, height: 1920, fps: 30,
  duration: 55.3,
  voice: '../big-bang-vox/voice.mp3',
  seed: 97,
  hook: { text: 'He named it. He *HATED* it.', label: 'THE BIG BANG', y: 0.14 },
  brandKit: '',
  punch: ['it.', 'idea.', 'point.', 'abominable.', 'idea.', 'sticks.', 'universe.', 'doubter.'],
};

// ---- the cast ----
const HOYLE = { outfit: 'suit', coat: '#5a4a3a', shirt: '#f4efe4', tie: '#3f8fd8', hair: 'side', hairColor: '#3a2a1a', glasses: 'square', emotion: 'smug' };
const PRIEST = { outfit: 'robe', coat: '#1b1612', shirt: '#f4f4f0', hair: 'side', hairColor: '#2a1c14', glasses: 'round' };
const PRIEST_OLD = { ...PRIEST, hairColor: '#c8c8c8' };
const EINSTEIN = { outfit: 'suit', coat: '#7a7a7a', shirt: '#f4efe4', tie: '#2a2a2a', hair: 'messy', hairColor: '#eeeae0', mustache: 'thick', beardColor: '#eeeae0' };
const SCI = i => ({ ...CAST.engineer(i), outfit: 'suit', coat: ['#2e3a5a', '#3a3a3a'][i % 2], tie: '#c4371f' });
const SPACE = '#0e1030', SPACE2 = '#1c2050', GOLD = '#ffd43b', RED = '#d8281c';

// ---- 2D drawings ----
function space(ctx, S, u, o = {}) { // deep space with twinkling stars
  const g = ctx.createRadialGradient(540, 900, 100, 540, 900, 1300); g.addColorStop(0, o.core || SPACE2); g.addColorStop(1, SPACE); ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H);
  for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(i * 7.3 + u * 2.5)); ctx.fillStyle = i % 9 ? '#fff' : GOLD; const r = i % 7 ? 3 : 6; ctx.beginPath(); ctx.arc((i * 211) % S.W, (i * 137) % S.H, r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function galaxy(c, r = 60, col = '#9a7aff', spin = 0) { // a little spiral galaxy, centred
  c.save(); c.rotate(spin); c.lineCap = 'round';
  for (let arm = 0; arm < 2; arm++) { c.strokeStyle = col; c.lineWidth = r * 0.22; c.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20, a = arm * Math.PI + t * 3.4, rr = t * r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.75); } c.stroke(); }
  c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill(); c.restore();
}
function kaboom(ctx, S, u, text = 'BIG BANG!') { // a comic explosion
  ctx.fillStyle = SPACE; ctx.fillRect(0, 0, S.W, S.H);
  const k = ease.outBack(clamp(u / 0.3));
  ctx.save(); ctx.translate(540, 900); ctx.rotate(u * 0.4);
  for (const [r, col] of [[900, RED], [700, '#ff8a2a'], [480, GOLD], [260, '#fff6d0']]) { ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, rr = r * k * (i % 2 ? 0.62 : 1); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); ctx.rotate(-0.08); ctx.font = '190px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 36; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(text, 0, 0); ctx.restore();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = 200 + u * 1400; ctx.fillStyle = i % 2 ? GOLD : '#fff'; ctx.beginPath(); ctx.arc(540 + Math.cos(a) * d, 900 + Math.sin(a) * d, 12, 0, TAU); ctx.fill(); }
}
function universe(ctx, S, u, spread, dot, core) { // galaxies flying apart (spread) and the first point (dot 0..1)
  space(ctx, S, u, { core: core || SPACE2 });
  const G = [[-1, -1.2, '#9a7aff'], [1, -0.9, '#5ab8f0'], [-0.6, 0.5, '#ff8aa8'], [0.8, 0.9, GOLD], [0, -0.1, '#8ae0a0'], [-1.2, 1.4, '#5ab8f0'], [1.3, 0.1, '#ff8aa8'], [0.2, 1.6, '#9a7aff']];
  G.forEach(([x, y, col], i) => { ctx.save(); ctx.translate(540 + x * 260 * spread, 900 + y * 300 * spread); galaxy(ctx, 80 + (i % 3) * 24, col, u * (0.6 + i * 0.1)); ctx.restore(); });
  if (dot > 0) { ctx.save(); ctx.translate(540, 900); ctx.fillStyle = '#fff6d0'; ctx.shadowColor = GOLD; ctx.shadowBlur = 60; ctx.beginPath(); ctx.arc(0, 0, 26 * dot + 6 * Math.sin(u * 12), 0, TAU); ctx.fill(); ctx.restore(); }
}
function mic(c) { // a 1940s broadcast microphone on a floor stand, foot at (0, 0), ~420 px tall
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7;
  c.fillStyle = '#3a3a40'; c.beginPath(); c.ellipse(0, -8, 80, 18, 0, 0, TAU); c.fill(); c.stroke(); c.fillRect(-7, -330, 14, 322); c.strokeRect(-7, -330, 14, 322);
  c.fillStyle = '#c8ccd0'; c.beginPath(); c.roundRect(-46, -440, 92, 120, 30); c.fill(); c.stroke(); c.strokeStyle = '#6a6a70'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-34, -420 + i * 18); c.lineTo(34, -420 + i * 18); c.stroke(); }
  c.fillStyle = '#1b1612'; c.fillRect(-40, -380, 80, 26); c.fillStyle = '#fff'; c.font = '22px Luckiest'; c.textAlign = 'center'; c.fillText('BBC', 0, -360);
  c.restore();
}
function horn(c) { // a horn antenna on a turntable, foot at (0, 0), ~380 px tall, mouth facing the viewer's left
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8;
  c.fillStyle = '#8a8a8a'; c.fillRect(-150, -40, 300, 40); c.strokeRect(-150, -40, 300, 40);
  c.fillStyle = '#e8e4dc'; c.beginPath(); c.moveTo(140, -120); c.lineTo(-170, -380); c.lineTo(-210, -120); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d0ccc4'; c.beginPath(); c.moveTo(140, -120); c.lineTo(180, -150); c.lineTo(180, -90); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b8b4ac'; c.beginPath(); c.ellipse(-190, -250, 34, 136, 0.15, 0, TAU); c.fill(); c.stroke();
  for (const x of [-100, 60]) { c.fillStyle = '#8a8a8a'; c.fillRect(x, -120, 20, 80); c.strokeRect(x, -120, 20, 80); }
  c.restore();
}
function waves(ctx, S, u, o = {}) { // a faint hiss coming from everywhere
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const y = 420 + i * 140, a = 0.25 + 0.35 * Math.abs(Math.sin(i + u * 3)); ctx.strokeStyle = `rgba(255,170,90,${a})`; ctx.lineWidth = 10; ctx.beginPath(); for (let x = 0; x <= S.W; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.03 + u * 6 + i) * 22); ctx.stroke(); }
  ctx.restore();
}
const mirrored = c => { const m = c.getTransform ? c.getTransform() : null; return !!m && m.a * m.d - m.b * m.c < 0; };
const unmirror = (c, cx) => { if (mirrored(c)) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } };
const chalkProp = (c, a) => { c.save(); c.rotate(-a + Math.PI); c.fillStyle = '#f4f4f0'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-5, 0, 10, 34); c.strokeRect(-5, 0, 10, 34); c.restore(); };
const letterProp = (c, a) => { c.save(); c.rotate(-a + 0.15 + Math.PI / 2); unmirror(c, 40); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#efe6cf'; c.fillRect(-6, -100, 90, 100); c.strokeRect(-6, -100, 90, 100);
  c.fillStyle = INK; c.font = '15px Luckiest'; c.textAlign = 'center'; c.fillText('BELL LABS', 39, -80); c.fillStyle = 'rgba(27,22,18,0.5)'; for (let i = 0; i < 5; i++) c.fillRect(4, -64 + i * 12, 70 - (i % 2) * 16, 4); c.restore(); };

// ---- 3D: walls painted on the room's back wall ----
const studioTex = S => T.tex(S, 'bbc-studio', 2048, 1080, (c, w, h) => { // padded studio wall with an ON AIR light
  c.fillStyle = '#6a5a7a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(27,22,18,0.35)'; c.lineWidth = 6;
  for (let x = 0; x < w; x += 128) for (let y = 0; y < h; y += 128) { c.fillStyle = (x / 128 + y / 128) % 2 ? '#7a6a8a' : '#6a5a7a'; c.fillRect(x + 6, y + 6, 116, 116); }
  c.fillStyle = '#1b1612'; c.fillRect(w / 2 - 230, 120, 460, 150); c.fillStyle = RED; c.fillRect(w / 2 - 210, 140, 420, 110); c.fillStyle = '#fff'; c.font = '96px Luckiest'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', w / 2, 200);
});
const boardTex = (S, key, lines) => T.tex(S, 'board-' + key, 2048, 1080, (c, w, h) => { // a lecture hall chalkboard
  c.fillStyle = '#d9c7a4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a4a3a'; c.fillRect(w * 0.12, h * 0.18, w * 0.76, h * 0.55); c.strokeStyle = '#8a5a32'; c.lineWidth = 28; c.strokeRect(w * 0.12, h * 0.18, w * 0.76, h * 0.55);
  c.fillStyle = 'rgba(244,244,240,0.9)'; c.font = '70px Caveat'; c.textAlign = 'left'; lines.forEach((l, i) => c.fillText(l, w * 0.17, h * 0.3 + i * 95));
});
const STUDIO = (w, S) => w.card([0, 2.2, -3.42], [11, 4.4], studioTex(S), { ink: 0 });
const BOARD = (w, S) => w.card([0, 2.2, -3.42], [11, 4.4], boardTex(S, 'solvay', ['v = H · r', 'R(t) → 0', 'λ ≠ 0  ?', 'Gμν + Λgμν = 8πG Tμν']), { ink: 0 });

// ---- stage marks and cameras ----
const ROOM = { set: 'room', table: false, light: 'interior' };
const CU = (x, z, o = {}) => ({ target: [x, 1.35, z], dist: 3.8, height: 0.05, ...o });

// the opening: the grumpy astronomer at the BBC microphone
const OPEN = shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: 0.25, amount: 0.35 }, cam: { target: [0, 1.4, -2.0], dist: 4.6, height: 0.12, yaw: -0.06 }, dof: 0.35,
  build: w => { STUDIO(w, S); w.actor([-0.55, 0, -2.1], c => mic(c), { h: 1.5 }); },
  actors: [act([0.25, 0, -2.2], { ...HOYLE, face: -1 }, { pose: 'fold', mood: 'smug', talk: true })] }));

export const scenes = [
  { // 0.0 "The man who named the Big Bang didn't even believe in it."
    start: 0, title: 'The Big Bang', shots: [OPEN,
      { at: 'Big', trans: 'flash', draw(ctx, u, S) { kaboom(ctx, S, u); } },
      { at: 'didn\'t', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: 1.3, amount: 0.4 }, cam: CU(0.1, -2.2, { dist: 3.4 }), dof: 0.45, build: w => STUDIO(w, S),
        actors: [act([0.1, 0, -2.2], HOYLE, { pose: 'halt', mood: 'angry', react: [{ at: 'believe', kind: 'shake' }] })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'NOPE.', { at: S.at('believe') - 0.05, y: 1640, size: 130, rot: -0.1 })) },
    ],
  },
  { // 5.2 "1927, Belgium."
    start: 5.1, title: 'Belgium · 1927', trans: 'boom',
    ...shot({ set: 'street', light: 'day', lit: 0.2, skyline: 'town', ships: 'none', move: { kind: 'push', amount: 0.5 }, cam: { target: [0, 1.8, -1.2], dist: 5.8, height: 0.45 }, dof: 0.3,
      actors: [act([0.5, 0, -1.4], { ...CAST.host, face: -1 }, { pose: 'present', mood: 'deadpan', talk: true })] },
      (ctx, u, S) => { T.count(ctx, S, 1927, { from: 1900, at: 0.05, dur: 0.5, y: 360 }); say(ctx, S, '*Belgium*', { at: S.at('Belgium') - 0.2, y: 520, size: 96 }); }),
  },
  { // 8.2 "Georges Lemaître, a Catholic priest and physicist, has a wild idea."
    start: 8.05, title: 'Georges Lemaître', trans: 'smack',
    shots: [
      shot({ set: 'study', light: 'interior', move: 'push', cam: { target: [0, 1.4, 1.1], dist: 3.8, height: 0.1 }, dof: 0.45,
        actors: [act([0, 0, 1.1], PRIEST, { pose: 'present', mood: 'happy' })],
        cards: [{ at: 0, name: 'Georges Lemaître', sub: 'priest · physicist', from: 'Georges', dur: 2.2 }] }),
      { at: 'has', trans: 'pop', ...shot({ set: 'study', light: 'interior', move: { kind: 'snap', snapAt: 0.1, amount: 0.45 }, cam: { target: [0, 1.4, 1.1], dist: 3.2, height: 0.05 }, dof: 0.5,
        actors: [act([0, 0, 1.1], PRIEST, { pose: 'pointUp', mood: 'wow', react: [{ at: 'wild', kind: 'jump' }] })] },
        (ctx, u, S) => { T.bulb(ctx, S, { at: S.at('wild') - 0.05, x: 820, y: 620, s: 0.75 }); say(ctx, S, 'A *wild* idea', { at: S.at('wild') - 0.1, y: 360 }); }) },
    ],
  },
  { // 13.4 "The universe is expanding, and it all began from one tiny point."
    start: 13.25, title: 'An Expanding Universe', trans: 'boom',
    shots: [
      { draw(ctx, u, S) { universe(ctx, S, u, 0.45 + clamp(u / 2.4) * 1.1, 0); say(ctx, S, 'The universe is *expanding*', { at: 0.1, y: 330, size: 88 }); } },
      { at: 'began', trans: 'pop', draw(ctx, u, S) { // run it backwards: everything falls into one point
        const back = ease.inOut(clamp(u / 1.3)); universe(ctx, S, u + 2.6, 1.55 * (1 - back * 0.98), back > 0.92 ? ease.outBack(clamp((back - 0.92) / 0.08)) : 0, '#3a1c50');
        say(ctx, S, '⏪ Rewind', { at: 0.05, y: 330, size: 80 });
      } },
    ],
  },
  { // 19.6 "Einstein reportedly told him, 'Your math is correct, but your physics is abominable.'"
    start: 19.4, title: "Einstein's Verdict", trans: 'smack',
    shots: [
      shot((u, S) => ({ ...ROOM, move: 'push', cam: { target: [0, 1.35, -2.0], dist: 4.6, height: 0.15 }, dof: 0.4, build: w => BOARD(w, S),
        actors: [act([-0.5, 0, -2.0], PRIEST, { pose: 'hold', mood: 'happy', hold: chalkProp }), act([0.5, 0, -2.1], { ...EINSTEIN, face: -1 }, { pose: 'think', mood: 'deadpan', talk: true })],
        cards: [{ at: 1, name: 'Albert Einstein', sub: 'physicist', from: 'Einstein', dur: 1.6 }] }),
        (ctx, u, S) => T.stamp(ctx, S, 'MATH: CORRECT', { at: S.at('correct') - 0.05, y: 560, size: 100, rot: -0.08, color: '#2a8a3a' })),
      { at: 'but', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: S.at('abominable') + 0.02, amount: 0.45 }, cam: CU(0.5, -2.1, { dist: 3.4 }), dof: 0.5, build: w => BOARD(w, S),
        actors: [act([0.5, 0, -2.1], EINSTEIN, { pose: 'point', mood: 'angry', talk: true })] }),
        (ctx, u, S) => T.stamp(ctx, S, 'PHYSICS: ABOMINABLE', { at: S.at('abominable') - 0.05, y: 560, size: 78, rot: 0.08 })) },
      { at: 'abominable', trans: 'pop', ...shot((u, S) => ({ ...ROOM, move: { kind: 'push', amount: 0.3 }, cam: CU(-0.5, -2.0, { dist: 3.4 }), dof: 0.5, build: w => BOARD(w, S),
        actors: [act([-0.5, 0, -2.0], PRIEST, { pose: 'facepalm', mood: 'sad' })] })) },
    ],
  },
  { // 26.0 "In 1949, astronomer Fred Hoyle, who thinks the universe has no beginning,"
    start: 25.9, title: 'Fred Hoyle · 1949', trans: 'boom',
    shots: [
      shot({ set: 'study', light: 'interior', move: 'push', cam: { target: [0, 1.4, 1.1], dist: 3.9, height: 0.1 }, dof: 0.45,
        actors: [act([0, 0, 1.1], HOYLE, { pose: 'hips', mood: 'smug', talk: true })],
        cards: [{ at: 0, name: 'Fred Hoyle', sub: 'astronomer', from: 'Fred', dur: 1.8 }] },
        (ctx, u, S) => T.count(ctx, S, 1949, { from: 1927, at: 0.1, dur: 0.5, y: 360 })),
      { at: 'no', trans: 'pop', draw(ctx, u, S) { // no beginning, no end: a line that runs off both edges
        space(ctx, S, u);
        const p = ease.outCubic(clamp(u / 0.6)); ctx.strokeStyle = GOLD; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540 - 700 * p, 900); ctx.lineTo(540 + 700 * p, 900); ctx.stroke();
        for (const s of [-1, 1]) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(540 + s * 700 * p, 900); ctx.lineTo(540 + s * (700 * p - 60), 860); ctx.lineTo(540 + s * (700 * p - 60), 940); ctx.closePath(); ctx.fill(); }
        say(ctx, S, 'No *beginning*', { at: 0.05, y: 600, size: 110 }); say(ctx, S, 'Always there', { at: 0.4, y: 1180, size: 80 });
      } },
    ],
  },
  { // 31.4 "calls it on BBC Radio, this Big Bang idea."
    start: 31.3, title: 'On BBC Radio', trans: 'smack',
    shots: [
      shot((u, S) => ({ ...ROOM, move: 'push', cam: { target: [0, 1.4, -2.0], dist: 4.4, height: 0.12 }, dof: 0.4, build: w => { STUDIO(w, S); w.actor([-0.5, 0, -2.1], c => mic(c), { h: 1.5 }); },
        actors: [act([0.2, 0, -2.2], { ...HOYLE, face: -1 }, { pose: 'present', mood: 'smug', talk: true })] }),
        (ctx, u, S) => say(ctx, S, 'Live on *BBC Radio*', { at: S.at('BBC') - 0.2, y: 360 })),
      { at: 'this', trans: 'pop', draw(ctx, u, S) { // air quotes
        ctx.fillStyle = '#6a5a7a'; ctx.fillRect(0, 0, S.W, S.H);
        const k = ease.outBack(clamp(u / 0.3)); ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); ctx.rotate(-0.05);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-430, -170, 860, 340, 60); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-200, 168); ctx.lineTo(-260, 290); ctx.lineTo(-100, 168); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = '150px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('“BIG BANG”', 0, 10); ctx.restore();
        say(ctx, S, '*Sarcasm*, live', { at: 0.4, y: 1640, size: 84 });
      } },
    ],
  },
  { // 36.0 "The name sticks."
    start: 35.9, title: 'The Name Sticks', trans: 'smack',
    draw(ctx, u, S) {
      space(ctx, S, u); ctx.save(); ctx.translate(540, 900); galaxy(ctx, 260, '#9a7aff', u * 0.4); ctx.restore();
      const k = clamp((u - 0.2) / 0.2), sc = lerp(2.2, 1, ease.outCubic(k)); if (k > 0) { ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = 0.3 + 0.7 * k;
        ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-380, -110, 760, 220, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '150px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BIG BANG', 0, 10); ctx.restore(); }
      T.stamp(ctx, S, 'IT STUCK', { at: S.at('sticks') - 0.05, y: 1640, size: 120, rot: 0.1 });
    },
  },
  { // 37.9 "In 1965, two American scientists detect faint leftover heat from the early universe."
    start: 37.75, title: 'Leftover Heat · 1965', trans: 'boom',
    shots: [
      shot({ set: 'landscape', hills: 0.4, trees: 4, light: 'day', move: { kind: 'push', amount: 0.4 }, cam: { target: [0, 1.4, -1.6], dist: 6.0, height: 0.35 }, dof: 0.3,
        build: w => w.actor([0.2, 0, -3.0], c => horn(c), { h: 2.6 }),
        actors: [act([-0.75, 0, -1.4], SCI(0), { pose: 'point', mood: 'wow' }), act([0.85, 0, -1.4], { ...SCI(1), face: -1 }, { pose: 'think', mood: 'worried' })] },
        (ctx, u, S) => { T.count(ctx, S, 1965, { from: 1949, at: 0.1, dur: 0.5, y: 360 }); say(ctx, S, 'Two *American* scientists', { at: S.at('two') - 0.2, y: 520, size: 80 }); }),
      { at: 'faint', trans: 'pop', draw(ctx, u, S) {
        space(ctx, S, u, { core: '#4a2a3a' }); waves(ctx, S, u);
        say(ctx, S, 'Leftover *heat*', { at: 0.05, y: 330, size: 110 });
        T.stamp(ctx, S, 'THE ECHO OF THE BANG', { at: S.at('early') - 0.1, y: 1640, size: 72, rot: -0.06, color: GOLD });
      } },
    ],
  },
  { // 44.7 "Lemaître hears the news shortly before he dies."
    start: 44.55, title: 'Lemaître Hears the News', trans: 'smack',
    ...shot({ set: 'study', light: 'candle', move: { kind: 'push', amount: 0.25 }, cam: { target: [0, 1.35, 1.1], dist: 3.9, height: 0.1 }, dof: 0.5, weather: { kind: 'fireflies', amount: 0.4 },
      actors: [act([0, 0, 1.1], PRIEST_OLD, { pose: 'hold', mood: 'happy', hold: letterProp, react: [{ at: 'news', kind: 'nod' }] })] },
      (ctx, u, S) => say(ctx, S, 'He *heard* the news', { at: S.at('hears') - 0.2, y: 360, size: 86 })),
  },
  { // 48.3 "A priest's idea, named by its biggest doubter."
    start: 48.2, title: 'Idea and Name', trans: 'pop',
    shots: [
      shot({ set: 'study', light: 'interior', move: 'push', cam: { target: [0, 1.4, 1.1], dist: 3.6, height: 0.05 }, dof: 0.45,
        actors: [act([0, 0, 1.1], PRIEST, { pose: 'pointUp', mood: 'smug' })] },
        (ctx, u, S) => { T.bulb(ctx, S, { at: 0.1, x: 820, y: 620, s: 0.75 }); say(ctx, S, 'A *priest\'s* idea', { at: 0.05, y: 360 }); }),
      { at: 'named', trans: 'smack', ...shot((u, S) => ({ ...ROOM, move: { kind: 'snap', snapAt: S.at('doubter') + 0.02, amount: 0.45 }, cam: CU(0.1, -2.2, { dist: 3.6 }), dof: 0.45, build: w => STUDIO(w, S),
        actors: [act([0.1, 0, -2.2], HOYLE, { pose: 'fold', mood: 'angry' })] }),
        (ctx, u, S) => { say(ctx, S, 'Its biggest *doubter*', { at: 0.05, y: 360, size: 88 }); T.stamp(ctx, S, 'NOT A FAN', { at: S.at('doubter') - 0.05, y: 640, size: 120, rot: -0.1 }); }) },
    ],
  },
  // 53.1 "Every legend has a beginning." — the loop: back at the BBC microphone, exactly as the video starts
  T.loop({ shots: [OPEN] }, { start: 52.95, title: 'The Big Bang', trans: 'circle' }),
];

export const sfx = [
  { t: 0.05, type: 'boing', gain: 0.35 }, { t: 1.4, type: 'boom', gain: 0.55 }, { t: 1.45, type: 'crash', gain: 0.4 }, { t: 2.0, type: 'whoosh', gain: 0.3 }, { t: 3.3, type: 'buzzer', gain: 0.35 }, { t: 3.35, type: 'slam', gain: 0.4 },
  { t: 5.15, type: 'boom', gain: 0.35 }, { t: 5.3, type: 'counter', gain: 0.3 }, { t: 6.5, type: 'pop', gain: 0.3 },
  { t: 8.1, type: 'whoosh', gain: 0.3 }, { t: 8.4, type: 'ding', gain: 0.3 }, { t: 11.6, type: 'pop', gain: 0.3 }, { t: 11.65, type: 'boing', gain: 0.35 }, { t: 11.7, type: 'ding', gain: 0.4 },
  { t: 13.3, type: 'boom', gain: 0.35 }, { t: 13.6, type: 'whoosh', gain: 0.35 }, { t: 14.8, type: 'sparkle', gain: 0.3 }, { t: 16.3, type: 'slidedown', gain: 0.35 }, { t: 17.6, type: 'zip', gain: 0.3 }, { t: 18.1, type: 'pop', gain: 0.4 },
  { t: 19.45, type: 'whoosh', gain: 0.3 }, { t: 19.8, type: 'ding', gain: 0.3 }, { t: 22.15, type: 'slam', gain: 0.4 }, { t: 22.2, type: 'ding', gain: 0.35 }, { t: 23.3, type: 'whoosh', gain: 0.3 }, { t: 24.35, type: 'slam', gain: 0.45 }, { t: 24.4, type: 'buzzer', gain: 0.35 }, { t: 24.9, type: 'flop', gain: 0.3 },
  { t: 25.95, type: 'boom', gain: 0.35 }, { t: 26.1, type: 'counter', gain: 0.3 }, { t: 28.0, type: 'ding', gain: 0.3 }, { t: 30.1, type: 'pop', gain: 0.3 }, { t: 30.2, type: 'zip', gain: 0.35 },
  { t: 31.35, type: 'whoosh', gain: 0.3 }, { t: 32.0, type: 'ding', gain: 0.3 }, { t: 33.5, type: 'pop', gain: 0.35 }, { t: 33.7, type: 'boing', gain: 0.3 }, { t: 34.3, type: 'squeak', gain: 0.3 },
  { t: 35.95, type: 'whoosh', gain: 0.3 }, { t: 36.15, type: 'slam', gain: 0.45 }, { t: 36.4, type: 'sparkle', gain: 0.35 },
  { t: 37.8, type: 'boom', gain: 0.35 }, { t: 37.95, type: 'counter', gain: 0.3 }, { t: 39.5, type: 'ding', gain: 0.3 }, { t: 41.2, type: 'pop', gain: 0.3 }, { t: 41.3, type: 'sparkle', gain: 0.4 }, { t: 43.0, type: 'slam', gain: 0.35 },
  { t: 44.6, type: 'whoosh', gain: 0.25 }, { t: 45.5, type: 'ding', gain: 0.3 },
  { t: 48.25, type: 'pop', gain: 0.3 }, { t: 48.4, type: 'ding', gain: 0.35 }, { t: 50.2, type: 'whoosh', gain: 0.3 }, { t: 51.6, type: 'slam', gain: 0.45 }, { t: 51.7, type: 'buzzer', gain: 0.3 },
  { t: 53.0, type: 'pop', gain: 0.3 }, { t: 53.4, type: 'boing', gain: 0.3 },
];

export const music = {
  kit: 'toon', bpm: 112, root: 'E', scale: 'minor', gain: 0.3,
  sections: [
    { from: 0, to: 5.1, mood: 'intro' }, { from: 5.1, to: 19.4, mood: 'groove' }, { from: 19.4, to: 25.9, mood: 'tense' },
    { from: 25.9, to: 37.75, mood: 'drive' }, { from: 37.75, to: 44.55, mood: 'triumph' }, { from: 44.55, to: 48.2, mood: 'sad' }, { from: 48.2, to: 55.3, mood: 'groove' },
  ],
};
