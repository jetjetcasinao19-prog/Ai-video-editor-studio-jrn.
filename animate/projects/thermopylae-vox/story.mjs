// "The 300 Weren't Alone" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Greeks and Persians stay Ottoman
// miniatures, both drawn with dignity (no villain faces, no gore); the evidence
// is on the Vox desk: the map of Xerxes' march, a cross-section of the narrow
// pass, a waffle chart of 7,000 Greeks with the 300 Spartans and the 700
// Thespians picked out, the secret path, and who history remembers.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in 480 BC the Persian king Xerxes invaded
// Greece; about 7,000 Greeks held the narrow pass of Thermopylae, 300 of them
// Spartans under King Leonidas; the pass held for three days until Ephialtes, a
// local man, showed the Persians a mountain path (the Anopaea) around it;
// Leonidas sent most of the army away; the Spartans stayed, and so did about 700
// Thespians (Herodotus, Histories 7.202–228).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: "The 300 Weren't Alone",
  slug: 'thermopylae-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 58.6,
  voice: 'voice.mp3',
  seed: 47,
  captionChars: 18,
  hook: { text: "The 300 weren't *ALONE*", label: 'THERMOPYLAE' },
  brandKit: '',
  outro: { at: 56.8 },
};

const BRONZE = '#c08a3a';
const SPARTAN = i => ({ robe: ['#a8281c', '#952418', '#b43424'][i % 3], inner: '#ecd57a', hat: 'greekhelm', hatColor: BRONZE, crest: '#2a1c12', skin: '#d9a882' });
const GREEK = i => ({ robe: ['#d6973a', '#3d8458', '#8a7aa8', '#6a8aa8'][i % 4], inner: '#f8f2e2', hat: 'greekhelm', hatColor: '#b89a5a', crest: ['#f8f2e2', '#3a5a8a', '#c4371f'][i % 3], skin: ['#d9a882', '#c99a6e', '#e2b48a'][i % 3] });
const THESPIAN = i => ({ robe: ['#2f6a7a', '#28606e'][i % 2], inner: '#ecd57a', hat: 'greekhelm', hatColor: '#a8a8a0', crest: '#ecd57a', skin: ['#c99a6e', '#d9a882'][i % 2] });
const PERSIAN = i => ({ robe: ['#2f5f8a', '#5a3a7a', '#2f6a5a', '#7a5a2a'][i % 4], robeP: 'dots', hat: 'tiara', hatColor: ['#c9a227', '#e8dcc0', '#b0532e'][i % 3], beard: true, beardColor: '#2a1c12', skin: ['#c68a5e', '#b07a52', '#d0a070'][i % 3] });
const LEONIDAS = { robe: '#a8281c', robeP: 'stripes', robePc: '#c4371f', inner: '#c9a227', hat: 'greekhelm', hatColor: '#d8a848', crest: '#c4371f', beard: 'short', beardColor: '#3a2a1a', skin: '#d9a882' };
const XERXES = { robe: '#5a3a7a', robeP: 'dots', robePc: '#c9a227', inner: '#ecd57a', sash: '#c9a227', hat: 'tiara', hatColor: '#c9a227', beard: 'long', beardColor: '#2a1c12', skin: '#c68a5e' };
const LOCAL = { robe: '#7a6a4a', robeP: 'stripes', robePc: '#8a7a5a', inner: '#e8dcc0', hat: 'shorthair', hair: '#3a2a1a', beard: 'short', skin: '#c99a6e' };
const RED = '#b3261a', TEAL = '#2f6a7a';
const PASS = [22.53, 38.80], THESPIAE = [23.15, 38.30], SARDIS = [28.05, 38.49];

// a round hoplite shield with a letter
function shield(c, k, r, color, letter, rim = '#c9a227') {
  k.circle(c, 0, 0, r, color, k.P.ink, 6); k.circle(c, 0, 0, r * 0.88, null, rim, r * 0.08);
  c.fillStyle = '#f6e8c0'; c.font = `400 ${Math.round(r * 1.1)}px ArchivoBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, 0, r * 0.06);
}
// cross-section of the pass: mountain left, sea right, a narrow road between
function passSection(c, k, P, W, u, o = {}) {
  k.goldSky(c, -20, -20, W + 40, 1340, 0);
  c.beginPath(); c.moveTo(-20, 1300); c.lineTo(-20, 560); c.lineTo(180, 480); c.lineTo(360, 620); c.lineTo(430, 940); c.lineTo(430, 1300); c.closePath(); k.fillStroke(c, '#8a7a5a', P.ink, 4);
  c.fillStyle = '#c9b88a'; c.fillRect(430, 940, 180, 360);
  k.waves(c, 610, 960, W - 590, 340, 0, P.water, P.waterLight);
  if (o.label !== false) { c.save(); c.globalAlpha *= tween(u, 0.3, 0.7); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(430, 900); c.lineTo(610, 900); c.stroke(); c.restore(); }
}
// waffle chart: 70 squares, each ≈100 men; spartans / thespians highlighted
function waffle(c, k, x, y, sp, th, k0 = 1) {
  for (let i = 0; i < 70; i++) {
    if (i / 70 > k0) break;
    const cx = x + (i % 10) * 82, cy = y + Math.floor(i / 10) * 82;
    const col = i < sp ? RED : i < sp + th ? TEAL : '#d8cfb6';
    k.rect(c, cx, cy, 70, 70, col, k.P.ink, 2);
  }
}

export const scenes = [
  { // 0.04 "Everyone remembers the 300 Spartans, but they weren't alone." — the hook montage
    start: 0, title: 'They Weren’t Alone',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a Spartan shield
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 1000, u, { color: '#ecd57a', alpha: 0.14 });
        ctx.save(); ctx.translate(W / 2, 1000); ctx.rotate(-0.1 + u * 0.08); shield(ctx, k, 300 * tween(u, 0, 0.3, ease.outBack), '#a8281c', 'Λ'); ctx.restore();
      } },
      { at: 'remembers', trans: 'flashcut', draw(ctx, u, S) { // archive film: the phalanx
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); for (let i = 0; i < 5; i++) k.figure(c, w * (0.12 + i * 0.19), h * 0.98, { ...SPARTAN(i), s: 0.6 }); }, { tone: 'sepia', label: 'SPARTA · 480 BC' });
      } },
      { at: '300', trans: 'slam', draw(ctx, u, S) { // 300
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 760, 0, 300, tween(u, 0, 0.6), { size: 220, comma: false, label: 'Spartans' });
        for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(180 + i * 180, 1120); shield(ctx, k, 70, '#a8281c', 'Λ'); ctx.restore(); }
      } },
      { at: /^Spartans,/, trans: 'whip', draw(ctx, u, S) { // a Spartan
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 1290, { w: 440, h: 760, ox: 220, oy: 740, at: 0, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...SPARTAN(0), s: 2.0, armF: [1.2, 0.3] }));
      } },
      { at: 'but', trans: 'stack', draw(ctx, u, S) { // others step in
        const { k, W, v } = S, al = S.at('alone');
        v.board(ctx, 'kraft');
        const row = [SPARTAN(0), GREEK(0), THESPIAN(0), GREEK(1), SPARTAN(1)];
        row.forEach((o, i) => v.cutout(ctx, 140 + i * 200, 1260, { w: 190, h: 500, ox: 95, oy: 480, at: i === 0 || i === 4 ? 0 : 0.3 + i * 0.1, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...o, s: 1.2 })));
        k.stamp(ctx, 'NOT ALONE', W / 2, 640, 100, tween(u, al - 0.2, al + 0.1), -0.1, v.VP.red);
      } },
    ],
  },
  { // 5.62 "480 BC."
    start: 5.4, title: 'Greece, 480 BC', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('480');
      v.board(ctx, 'grid');
      v.headline(ctx, '480 *BC*', W / 2, 860, 200, { at: yr - 0.2 });
    },
  },
  { // 7.38 "Persian King Xerxes invades Greece with a massive army."
    start: 7.1, title: 'Xerxes Invades',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'King Xerxes of Persia', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...XERXES, s: 2.5, armF: [1.4, 0.3] }); });
      } },
      { at: 'invades', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, gr = S.at('Greece');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [25.2, 39.6], span: 9, highlight: { Greece: v.VP.hi }, routes: [{ from: SARDIS, to: [26.5, 40.3], k: tween(u, 0, 0.6), bend: -0.1, color: RED }, { from: [26.5, 40.3], to: PASS, k: tween(u, 0.5, gr + 0.6), bend: 0.2, color: RED }], cities: [{ at: PASS, name: 'Thermopylae', k: tween(u, gr, gr + 0.3), dy: -60 }] });
      } },
      { at: 'massive', trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) k.figure(ctx, 70 + i * 160 + (r % 2) * 80, 1000 + r * 120, { ...PERSIAN(i + r), s: 0.7 + r * 0.12, face: -1 });
        v.headline(ctx, 'A *massive* army', W / 2, 540, 90, { at: 0.05 });
      } },
    ],
  },
  { // 11.42 "About 7,000 Greeks block a narrow mountain pass called Thermopylae."
    start: 11.2, title: 'The Hot Gates',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, gr = S.at('Greeks');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 560, 0, 7000, tween(u, 0.1, gr + 0.2), { size: 150, prefix: '≈', comma: true, label: 'Greeks' });
        waffle(ctx, k, 130, 760, 0, 0, tween(u, 0.1, gr + 0.4));
        v.label(ctx, 'EACH SQUARE ≈ 100 MEN', W / 2, 670, W / 2, 670, tween(u, gr, gr + 0.4), { mono: true, size: 26 });
      } },
      { at: 'narrow', trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, th = S.at('Thermopylae.');
        passSection(ctx, k, P, W, u);
        for (let i = 0; i < 3; i++) k.figure(ctx, 455 + i * 55, 1040, { ...GREEK(i), s: 0.5 });
        v.label(ctx, 'MOUNTAINS', 200, 680, 200, 560, tween(u, 0.2, 0.5), { mono: true, size: 28 });
        v.label(ctx, 'SEA', 850, 820, 850, 950, tween(u, 0.3, 0.6), { mono: true, size: 28 });
        v.label(ctx, 'THE NARROW PASS', 520, 700, 520, 890, tween(u, 0.4, 0.8), { mono: true, size: 30, color: RED });
        v.headline(ctx, 'THERMOPYLAE', W / 2, 560, 70, { at: th - 0.4, color: v.VP.cream });
      } },
    ],
  },
  { // 16.72 "Only 300 of them are Spartans, led by King Leonidas."
    start: 16.5, title: 'King Leonidas',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, sp = S.at('Spartans,');
        v.board(ctx, 'grid');
        waffle(ctx, k, 130, 700, Math.round(3 * tween(u, sp - 0.6, sp)), 0, 1);
        v.headline(ctx, 'Only *300* Spartans', W / 2, 520, 86, { at: sp - 0.8 });
        v.label(ctx, '3 OF 70 SQUARES', W / 2, 640, 200, 720, tween(u, sp, sp + 0.4), { mono: true, size: 26, color: RED });
      } },
      { at: 'led', trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: 0.02, caption: 'King Leonidas of Sparta', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LEONIDAS, s: 2.5, armF: [0.8, 0.3] }); });
      } },
    ],
  },
  { // 21.36 "For three days, the pass holds."
    start: 21.1, title: 'Three Days', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, th = S.at('three'), ho = S.at('holds');
      passSection(ctx, k, P, W, u, { label: false });
      for (let i = 0; i < 3; i++) k.figure(ctx, 455 + i * 55, 1040, { ...SPARTAN(i), s: 0.5 });
      for (let i = 0; i < 3; i++) v.cutout(ctx, 260 + i * 280, 560, { w: 220, h: 180, at: th - 0.2 + i * 0.25, enter: 'slap', border: 8 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-100, -80, 200, 160); c.fillStyle = '#2a2622'; c.font = '400 40px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DAY ' + (i + 1), 0, 4); });
      k.stamp(ctx, 'HOLDS', W / 2, 780, 100, tween(u, ho, ho + 0.3), -0.1, v.VP.red);
    },
  },
  { // 24.20 "Then a local man named Ephialtes shows the Persians a secret path around the mountains,"
    start: 24.0, title: 'The Secret Path',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ep = S.at('Ephialtes');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.03, caption: 'Ephialtes', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LOCAL, s: 2.5, armF: [1.8, 0.3] }); });
        v.label(ctx, 'A LOCAL MAN', W / 2, 470, W / 2, 540, tween(u, ep - 0.3, ep + 0.1), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'shows', trans: 'zoom', draw(ctx, u, S) {
        const { k, P, W, v } = S, pa = S.at('path'), mo = S.at('mountains,');
        v.board(ctx, 'grid');
        ctx.fillStyle = '#d8c49a'; ctx.fillRect(100, 560, 880, 680); ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.strokeRect(100, 560, 880, 680);
        for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(140 + i * 90, 900); ctx.lineTo(180 + i * 90, 820); ctx.lineTo(220 + i * 90, 900); k.fillStroke(ctx, '#8a7a5a', P.ink, 2); }
        ctx.fillStyle = '#7aa8c0'; ctx.fillRect(100, 1080, 880, 160);
        k.rect(ctx, 480, 1010, 120, 60, RED, P.ink, 2);
        v.label(ctx, 'GREEKS', 540, 1180, 540, 1040, 1, { mono: true, size: 24, color: RED });
        ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = '#5a3a7a'; ctx.lineWidth = 8; ctx.beginPath();
        const q = tween(u, pa - 0.4, mo + 0.4), pts = [[920, 1040], [880, 760], [700, 640], [420, 650], [260, 760], [300, 1000]];
        const n = Math.max(1, Math.floor(q * (pts.length - 1) * 10)); for (let i = 0; i <= n; i++) { const f = i / 10, a = Math.min(pts.length - 2, Math.floor(f)), r = f - a; const x = lerp(pts[a][0], pts[a + 1][0], r), y = lerp(pts[a][1], pts[a + 1][1], r); ctx[i ? 'lineTo' : 'moveTo'](x, y); }
        ctx.stroke(); ctx.restore();
        v.label(ctx, 'THE SECRET PATH', 560, 480, 640, 640, tween(u, pa, pa + 0.4), { mono: true, size: 30, color: '#5a3a7a' });
      } },
    ],
  },
  { // 30.44 "the Greeks are about to be surrounded."
    start: 30.2, title: 'Surrounded', trans: 'slam',
    draw(ctx, u, S) {
      const { k, W, v } = S, su = S.at('surrounded');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 3; i++) k.figure(ctx, 440 + i * 100, 1060, { ...GREEK(i), s: 0.8 });
      for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5, q = tween(u, su - 0.8 + i * 0.1, su - 0.2 + i * 0.1); v.arrow(ctx, 540 + Math.cos(a) * 480, 940 + Math.sin(a) * 360, 540 + Math.cos(a) * lerp(480, 220, q), 940 + Math.sin(a) * lerp(360, 160, q), q, '#5a3a7a', 10, 0); }
      v.headline(ctx, '*Surrounded*', W / 2, 500, 90, { at: su - 0.3 });
    },
  },
  { // 33.30 "Leonidas sends most of the army away,"
    start: 33.0, title: 'He Sends Them Home', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, aw = S.at('away');
      v.board(ctx, 'grid');
      const out = tween(u, aw - 0.8, aw + 0.6);
      for (let i = 0; i < 70; i++) { const cx = 130 + (i % 10) * 82, cy = 640 + Math.floor(i / 10) * 82; const keep = i < 3 || (i >= 3 && i < 10); ctx.save(); if (!keep) { ctx.globalAlpha *= 1 - out; ctx.translate(0, out * 140); } k.rect(ctx, cx, cy, 70, 70, i < 3 ? RED : i < 10 ? TEAL : '#d8cfb6', k.P.ink, 2); ctx.restore(); }
      v.headline(ctx, 'Most are sent *away*', W / 2, 500, 80, { at: aw - 0.4 });
    },
  },
  { // 36.00 "but the Spartans stay, and so do about 700 soldiers from a small city called Thespiae."
    start: 35.8, title: 'The 700 of Thespiae',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, st = S.at('stay,');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 3; i++) v.cutout(ctx, 260 + i * 280, 1260, { w: 240, h: 560, ox: 120, oy: 540, at: i * 0.1, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...SPARTAN(i), s: 1.4 }));
        k.stamp(ctx, 'THEY STAY', W / 2, 560, 100, tween(u, st - 0.2, st + 0.1), -0.1, v.VP.red);
      } },
      { at: 'about', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, se = S.at('700');
        v.board(ctx, 'grid');
        waffle(ctx, k, 130, 700, 3, Math.round(7 * tween(u, se - 0.2, se + 0.4)), 1);
        v.counter(ctx, W / 2, 540, 0, 700, tween(u, se - 0.2, se + 0.4), { size: 130, prefix: '≈', comma: false, color: TEAL });
        v.label(ctx, 'THESPIANS', W / 2, 650, W / 2, 650, tween(u, se + 0.3, se + 0.7), { mono: true, size: 28, color: TEAL });
      } },
      { at: 'from', trans: 'zoom', source: 'Herodotus, Histories 7.222', draw(ctx, u, S) {
        const { W, H, v } = S, th = S.at('Thespiae');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [22.9, 38.55], span: 1.8, detail: '10m', highlight: { Greece: v.VP.hi }, routes: [{ from: THESPIAE, to: PASS, k: tween(u, 0.2, th + 0.4), bend: 0.2, color: TEAL }], cities: [{ at: THESPIAE, name: 'Thespiae', k: tween(u, th - 0.3, th), dy: 60 }, { at: PASS, name: 'Thermopylae', k: 1, dy: -60 }] });
      } },
    ],
  },
  { // 42.96 "They fight to the very end."
    start: 42.7, title: 'To the Very End', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, en = S.at('end.');
      k.goldSky(ctx, -20, -20, W + 40, 1340, S.t);
      ctx.save(); ctx.globalAlpha *= 0.35 * tween(u, 0, 2.5); ctx.fillStyle = '#7a1a10'; ctx.fillRect(0, 0, W, 1400); ctx.restore();
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(240 + i * 300, 1000); shield(ctx, k, 110, i === 1 ? TEAL : '#a8281c', i === 1 ? 'Θ' : 'Λ'); ctx.restore(); }
      v.headline(ctx, 'To the very *end*', W / 2, 560, 90, { at: en - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 45.66 "History mostly remembers the Spartans,"
    start: 45.4, title: 'Who History Remembers', trans: 'stack',
    draw(ctx, u, S) {
      const { k, v } = S, sp = S.at('Spartans,');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0.05, label: 'REMEMBERED · 300 SPARTANS', draw: (c, w, h) => { c.fillStyle = '#ecd57a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) k.figure(c, w * (0.1 + i * 0.2), h - 4, { ...SPARTAN(i), s: 0.9 }); } },
        { at: sp - 0.3, label: 'FORGOTTEN · 700 THESPIANS', draw: (c, w, h) => { c.fillStyle = '#9aa0a6'; c.fillRect(0, 0, w, h); c.save(); c.filter = 'grayscale(0.8)'; for (let i = 0; i < 5; i++) k.figure(c, w * (0.1 + i * 0.2), h - 4, { ...THESPIAN(i), s: 0.9 }); c.restore(); } },
      ], { gap: 22, area: [0, 440, 1080, 860] });
    },
  },
  { // 48.66 "a defeat that became the most famous last stand in history."
    start: 48.5, title: 'The Most Famous Last Stand',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, de = S.at('defeat');
        v.board(ctx, 'grid');
        ctx.save(); ctx.translate(W / 2, 960); shield(ctx, k, 220, '#a8281c', 'Λ'); ctx.restore();
        k.stamp(ctx, 'A DEFEAT', W / 2, 560, 100, tween(u, de - 0.1, de + 0.2), -0.1, v.VP.red);
      } },
      { at: 'became', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, st = S.at('stand');
        v.board(ctx, 'lapis');
        S.fx.rays(ctx, W / 2, 1000, u, { color: '#ecd57a', alpha: 0.16 });
        S.cam(lerp(1.0, 1.08, tween(u, 0, 2.5)), W / 2, 1000);
        for (let i = 0; i < 5; i++) k.figure(ctx, 140 + i * 200, 1270, { ...(i === 2 ? THESPIAN(0) : SPARTAN(i)), s: 1.15 });
        v.headline(ctx, 'The most famous last *stand*', W / 2, 560, 72, { at: st - 0.6, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 940 });
      } },
    ],
  },
  { // 53.96 outro
    start: 53.7, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1100, { w: 260, h: 260, at: 0.6, enter: 'pop', border: 10 }, c => shield(c, k, 100, '#a8281c', 'Λ'));
    },
  },
];

export const sfx = [
  { t: 0.04, type: 'clank', gain: 0.4 }, { t: 0.45, type: 'shutter', gain: 0.35 }, { t: 1.3, type: 'counter', gain: 0.3 }, { t: 2.8, type: 'footsteps', gain: 0.3 }, { t: 4.0, type: 'stamp', gain: 0.5 },
  { t: 5.7, type: 'gong', gain: 0.35 },
  { t: 7.5, type: 'shutter', gain: 0.3 }, { t: 8.6, type: 'pin', gain: 0.35 }, { t: 9.9, type: 'footsteps', gain: 0.4 },
  { t: 11.6, type: 'counter', gain: 0.35 }, { t: 13.4, type: 'slam', gain: 0.35 }, { t: 15.4, type: 'marker', gain: 0.35 },
  { t: 17.0, type: 'pop', gain: 0.35 }, { t: 18.9, type: 'shutter', gain: 0.3 },
  { t: 21.5, type: 'sword', gain: 0.35 }, { t: 22.2, type: 'sword', gain: 0.3 }, { t: 23.0, type: 'stamp', gain: 0.5 },
  { t: 25.3, type: 'shutter', gain: 0.3 }, { t: 26.3, type: 'pen', gain: 0.35 }, { t: 28.1, type: 'footsteps', gain: 0.3 },
  { t: 30.5, type: 'slam', gain: 0.35 }, { t: 31.8, type: 'heartbeat', gain: 0.4 },
  { t: 34.9, type: 'whoosh', gain: 0.3 },
  { t: 36.8, type: 'stamp', gain: 0.5 }, { t: 38.9, type: 'counter', gain: 0.35 }, { t: 41.6, type: 'pin', gain: 0.35 },
  { t: 43.1, type: 'sword', gain: 0.35 }, { t: 44.3, type: 'gong', gain: 0.4 },
  { t: 45.8, type: 'swish', gain: 0.3 }, { t: 47.4, type: 'swish', gain: 0.3 },
  { t: 48.8, type: 'stamp', gain: 0.45 }, { t: 51.6, type: 'riser', gain: 0.3 }, { t: 52.3, type: 'gong', gain: 0.35 },
  { t: 54.0, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 5.4, mood: 'intro' }, { from: 5.4, to: 21.1, mood: 'tense' }, { from: 21.1, to: 33.0, mood: 'drive' },
    { from: 33.0, to: 45.4, mood: 'sad' }, { from: 45.4, to: 53.7, mood: 'triumph' }, { from: 53.7, to: 58.6, mood: 'end' },
  ],
};
