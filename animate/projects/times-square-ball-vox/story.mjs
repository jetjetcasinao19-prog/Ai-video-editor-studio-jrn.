// "How the Times Square Ball Drop Started" — OTTOMAN VOX (rebuilt by hand from
// the 2D OTTOMAN short: same voice and word timings). Adolph Ochs, the crowds
// and the sailors stay Ottoman miniatures; the evidence is on the Vox desk: a
// map of Times Square, the street renamed, the fireworks ban, a harbour time
// ball, the 700-pound ball with 100 bulbs, the timeline to today.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): The New York Times moved into the Times
// Tower in 1904 and Longacre Square was renamed Times Square; Adolph Ochs
// threw New Year's Eve fireworks from the roof until the city banned them;
// harbour "time balls" dropped at an exact hour so ships could set their
// chronometers; on 31 Dec 1907 a 700-pound iron-and-wood ball with 100 light
// bulbs dropped at midnight (Times Square Alliance; New York Times).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Times Square Ball Drop Started',
  slug: 'times-square-ball-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.0,
  voice: 'voice.mp3',
  seed: 97,
  captionChars: 18,
  hook: { text: 'Because fireworks got *BANNED*', label: 'TIMES SQUARE BALL' },
  brandKit: '',
  outro: { at: 57.0 },
};

const OCHS = { robe: '#2a2f45', robeP: 'stripes', robePc: '#3f4760', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#6a5a4a', mustache: true };
const CAPTAIN = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c9a227', hat: 'cap', hatColor: '#20408f', beard: 'short' };
const SKINS = ['#f1d1a8', '#c68a5e', '#8a5a3c', '#e2b48a', '#a86c45', '#f1d1a8'];
const FW = ['#ecd57a', '#c4371f', '#6cc3b8', '#f8f2e2', '#a99ac6'];
const TSQ = [-73.9855, 40.758];

// the Times Tower (base at 0,0), with a pole and the ball at height bh (0 top .. 1 bottom of pole)
function tower(c, k, s = 1, ball = null, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-90, 0); c.lineTo(-70, -620); c.lineTo(70, -620); c.lineTo(90, 0); c.closePath(); k.fillStroke(c, '#d9cdb5', P.ink, 3);
  for (let y = -580; y < -20; y += 46) for (const x of [-48, -16, 16, 48]) k.rect(c, x - 9, y, 18, 26, '#5a6a7a', P.ink, 1);
  k.rect(c, -80, -650, 160, 30, '#b9ad94', P.ink, 2); c.beginPath(); c.moveTo(0, -650); c.lineTo(0, -900); k.stroke(c, P.ink, 6);
  if (ball != null) k.timeBall(c, 0, lerp(-880, -680, ball), 44, t, 1, 100);
  c.restore();
}
function nightCity(c, k, W, H, t) {
  k.nightSky(c, -20, -20, W + 40, H + 40, t);
  for (let i = 0; i < 9; i++) { const x = i * W / 8 - 40, h = 260 + (i * 97) % 300; k.rect(c, x, H - h, 100, h, '#1c2236', '#0d1020', 2); for (let y = H - h + 20; y < H - 20; y += 40) for (const dx of [20, 60]) { c.fillStyle = (i * 7 + y) % 3 ? '#ffe07a' : '#2a3048'; c.fillRect(x + dx, y, 14, 18); } }
}
function clockFace(c, k, r, hours, mins) {
  const P = k.P; k.circle(c, 0, 0, r, '#fbf7ec', P.ink, 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82); c.lineTo(Math.sin(a) * r * 0.94, -Math.cos(a) * r * 0.94); k.stroke(c, P.ink, 4); }
  const ha = (hours % 12 + mins / 60) / 12 * TAU, ma = mins / 60 * TAU;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ha) * r * 0.5, -Math.cos(ha) * r * 0.5); k.stroke(c, P.ink, 10);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ma) * r * 0.78, -Math.cos(ma) * r * 0.78); k.stroke(c, P.ink, 6);
  k.circle(c, 0, 0, 10, P.verm, P.ink, 2);
}
function crowd(c, k, W, base, n, t, s = 0.8) { for (let i = 0; i < n; i++) k.figure(c, 40 + (i * W / n) + ((i * 37) % 30), base + (i % 3) * 30, { robe: ['#2a2f45', '#5a2e4a', '#3d6b4f', '#7a4a2a', '#20408f'][i % 5], inner: '#f7eed6', hat: i % 2 ? 'bowler' : 'cap', hatColor: '#2a2622', s, skin: SKINS[i % 6], armF: [i % 3 ? 2.4 : 0.4, 0.4], bob: Math.sin(t * 6 + i) * 4 }); }

export const scenes = [
  { // 0.02 "The Times Square ball drop exists because fireworks got banned." — the hook montage
    start: 0, title: 'The Times Square Ball',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the glowing ball
        const { k, W, H, v } = S;
        nightCity(ctx, k, W, H, S.t);
        S.cam(lerp(1.08, 1.02, tween(u, 0, 0.4, ease.outCubic)), W / 2, 560);
        k.timeBall(ctx, W / 2, 760, 200, S.t, 1, 100);
        S.fx.rays(ctx, W / 2, 760, u, { color: '#ffe07a', alpha: 0.15 });
      } },
      { at: 'Square', trans: 'whip', draw(ctx, u, S) { // archive film: the tower
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); c.translate(w / 2, h); tower(c, k, 1.0, 0.1, S.t); }, { tone: 'bw', label: 'TIMES SQUARE · 1907' });
      } },
      { at: 'drop', trans: 'slam', draw(ctx, u, S) { // the drop
        const { k, W, H, v } = S;
        nightCity(ctx, k, W, H, S.t);
        const y = lerp(520, 880, tween(u, 0, 1.0, ease.inCubic));
        S.fx.speedLines(ctx, u, 0, 1.2, { dir: Math.PI / 2, color: '#ffe07a' });
        k.timeBall(ctx, W / 2, y, 140, S.t, 1, 100);
      } },
      { at: 'because', trans: 'flashcut', draw(ctx, u, S) { // the fireworks
        const { k, W, H } = S;
        nightCity(ctx, k, W, H, S.t);
        for (let i = 0; i < 5; i++) k.fireworks(ctx, 180 + i * 160, 420 + (i % 2) * 160, 130, clamp((u - i * 0.12) / 0.9), FW[i], i + 3);
      } },
      { at: 'banned', trans: 'seal', draw(ctx, u, S) { // BANNED
        const { k, W, H, v } = S;
        nightCity(ctx, k, W, H, S.t);
        for (let i = 0; i < 3; i++) k.fireworks(ctx, 260 + i * 260, 560, 130, 0.6, FW[i], i + 3);
        v.cross(ctx, W / 2, 560, 360, tween(u, 0.05, 0.4));
        k.stamp(ctx, 'BANNED', W / 2, 950, 100, tween(u, 0.1, 0.4), -0.15, v.VP.red);
      } },
    ],
  },
  { // 5.90 "1904, New York."
    start: 5.8, title: 'New York · 1904',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1904');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1880, 1904, tween(u, yr - 0.1, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'New', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-73.98, 40.72], span: 0.9, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: TSQ, name: 'Times Square', k: tween(u, 0.1, 0.4), dy: -60 }] });
      } },
    ],
  },
  { // 8.38 "The New York Times moves into a brand new tower."
    start: 8.15, title: 'The Times Tower', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, ti = S.at('Times'), to = S.at('tower');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 560, 1080, { w: 360, h: 960, ox: 180, oy: 930, at: to - 0.6, enter: 'up', border: 12 }, c => tower(c, k, 1.0, null, S.t));
      v.clipping(ctx, 230, 360, 340, 300, { kind: 'news', masthead: 'The New York Times', date: '1904', headline: 'Our new\nhome', headSize: 36, textSize: 22, lines: [], rot: -0.06, at: ti - 0.3, enter: 'slap' });
      v.label(ctx, 'TIMES TOWER, 1904', 820, 380, 620, 500, tween(u, to, to + 0.5), { mono: true, size: 26, color: v.VP.red });
    },
  },
  { // 11.96 "The area gets renamed Times Square."
    start: 11.75, title: 'Times Square', trans: 'whip', source: 'NYC, April 1904',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('renamed'), sq = S.at('Square');
      v.board(ctx, 'grid');
      const sign = (y, text, at, col) => v.cutout(ctx, W / 2, y, { w: 760, h: 180, at, enter: 'slap', border: 12, rot: -0.03 }, c => { c.fillStyle = col; c.fillRect(-360, -70, 720, 140); c.font = '400 60px ArchivoBlack'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 6); });
      sign(380, 'LONGACRE SQUARE', 0, '#3d6b4f');
      v.cross(ctx, W / 2, 380, 220, tween(u, re, re + 0.4));
      sign(720, 'TIMES SQUARE', sq - 0.4, '#20408f');
    },
  },
  { // 15.26 "To celebrate New Year's Eve, the newspaper's owner, Adolph Ochs, sets off fireworks from the roof."
    start: 15.1, title: "New Year's Eve",
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, ev = S.at('Eve');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 560, { w: 560, h: 620, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => k.calendarPage(c, 0, 0, 480, 'DEC', '31', 0, tween(u, ev, ev + 0.5)));
      } },
      { at: 'Adolph', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 600, 780, { rot: 0.02, caption: 'Adolph Ochs', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...OCHS, s: 2.5, armF: [1.0, 0.4] }); });
        v.label(ctx, "THE TIMES' OWNER", W / 2, 1010, W / 2, 900, tween(u, 0.2, 0.6), { mono: true, size: 28, color: v.VP.red });
      } },
      { at: 'fireworks', trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, H } = S;
        nightCity(ctx, k, W, H, S.t);
        ctx.save(); ctx.translate(W / 2, H); tower(ctx, k, 1.05, null, S.t); ctx.restore();
        for (let i = 0; i < 4; i++) k.fireworks(ctx, W / 2 + (i - 1.5) * 200, 160 + (i % 2) * 90, 120, clamp((u - i * 0.2) / 0.9), FW[i], i + 7);
      } },
    ],
  },
  { // 21.88 "Huge crowds show up."
    start: 21.8, title: 'Huge Crowds', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, hu = S.at('Huge');
      nightCity(ctx, k, W, H, S.t);
      for (let r = 0; r < 3; r++) crowd(ctx, k, W, 720 + r * 130, 9, S.t + r, 0.7 + r * 0.15);
      v.headline(ctx, '*Huge* crowds', W / 2, 200, 90, { at: hu, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 24.22 "Then the city bans the fireworks."
    start: 24.2, title: 'Fireworks Banned', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ba = S.at('bans');
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 520, 780, 600, { kind: 'news', masthead: 'City Notice', date: 'NEW YORK', headline: 'Fireworks\nBanned', headSize: 76, textSize: 30, lines: ['No more fireworks', 'over Times Square.'], hiLine: 0, hiK: tween(u, ba, ba + 0.6), rot: -0.02, at: 0, enter: 'slap' });
      k.stamp(ctx, 'BANNED', W / 2, 990, 90, tween(u, ba + 0.3, ba + 0.6), -0.15, v.VP.red);
    },
  },
  { // 27.48 "So Ochs needs a new idea. He borrows one from sailors."
    start: 27.1, title: 'A New Idea',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, id = S.at('idea');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1080, { w: 440, h: 800, ox: 220, oy: 780, border: 12 }, c => k.figure(c, 0, 0, { ...OCHS, s: 2.15, armF: [1.8, 0.3], look: 0.4 }));
        v.headline(ctx, 'A new *idea*', W / 2, 180, 86, { at: id - 0.3, font: v.FONT.head });
      } },
      { at: 'sailors', trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S;
        v.board(ctx, 'lapis');
        k.waves(ctx, 0, 760, W, 300, S.t, P.water, P.waterLight);
        v.cutout(ctx, W / 2, 760, { w: 760, h: 520, ox: 380, oy: 420, at: 0, enter: 'right', border: 11, jitter: 0.6 }, c => k.galley(c, 0, 0, 1.2, S.t, cc => k.figure(cc, 0, 0, { ...CAPTAIN, s: 0.7 })));
        v.label(ctx, 'SAILORS', W / 2, 200, W / 2, 360, tween(u, 0.1, 0.5), { color: v.VP.hi, mono: true, size: 34 });
      } },
    ],
  },
  { // 32.00 "For decades, ships set their clocks by watching time balls drop from towers at an exact time."
    start: 31.9, title: 'Time Balls', source: 'Time balls in harbours, from 1833',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, cl = S.at('clocks');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 560, { w: 560, h: 560, at: 0, enter: 'drop', border: 12 }, c => clockFace(c, k, 240, 11, lerp(40, 58, clamp(u / 2.4))));
        v.label(ctx, "SHIPS' CLOCKS", W / 2, 1010, W / 2, 840, tween(u, cl, cl + 0.4), { mono: true, size: 30 });
      } },
      { at: /^balls/, trans: 'zoom', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, dr = S.at('drop');
        k.goldSky(ctx, -20, -20, W + 40, H + 40, S.t); k.waves(ctx, 0, 820, W, 240, S.t, P.water, P.waterLight);
        k.rect(ctx, W / 2 - 60, 360, 120, 460, '#d9cdb5', P.ink, 3); ctx.beginPath(); ctx.moveTo(W / 2, 360); ctx.lineTo(W / 2, 120); k.stroke(ctx, P.ink, 6);
        k.circle(ctx, W / 2, lerp(140, 330, tween(u, dr, dr + 0.5, ease.inCubic)), 46, '#c4371f', P.ink, 3);
        v.label(ctx, 'TIME BALL', 780, 300, W / 2 + 50, 200, tween(u, 0.1, 0.5), { color: v.VP.red, mono: true, size: 30 });
        v.arrow(ctx, 260, 160, 260, 360, tween(u, dr, dr + 0.5), v.VP.red, 9, 0);
      } },
      { at: 'exact', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 560, { w: 560, h: 560, border: 12 }, c => clockFace(c, k, 240, 12, 0));
        v.headline(ctx, 'An *exact* time', W / 2, 1000, 80, { at: 0.1, font: v.FONT.head });
      } },
    ],
  },
  { // 39.26 "On December 31st, 1907, a 700-pound ball of iron and wood, covered in 100 light bulbs, drops at midnight."
    start: 38.9, title: 'Dec 31, 1907', source: 'Times Square Alliance',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, yr = S.at('1907');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 320, 560, { w: 460, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 400, 'DEC', '31'));
        v.counter(ctx, 790, 580, 1904, 1907, tween(u, yr - 0.1, yr + 0.5), { size: 120, comma: false });
      } },
      { at: '700', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ir = S.at('iron');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 520, { w: 520, h: 520, border: 12 }, c => { k.circle(c, 0, 0, 220, '#6f6a62', k.P.ink, 5); c.save(); c.beginPath(); c.arc(0, 0, 220, 0, TAU); c.clip(); for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 50, -220); c.lineTo(i * 50, 220); k.stroke(c, '#8b5a33', 18); } c.restore(); });
        v.counter(ctx, W / 2, 960, 0, 700, tween(u, 0, 0.6), { size: 120, suffix: ' lb', comma: false });
        v.label(ctx, 'IRON + WOOD', 820, 250, 700, 400, tween(u, ir, ir + 0.4), { mono: true, size: 28, color: v.VP.red });
      } },
      { at: 'covered', trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, li = S.at('light');
        v.board(ctx, 'slate');
        k.timeBall(ctx, W / 2, 520, 240, S.t, tween(u, 0, 0.5), 100);
        v.counter(ctx, W / 2, 940, 0, 100, tween(u, li - 0.5, li + 0.2), { size: 120, label: 'light bulbs', color: '#fbf7ec', hi: false });
      } },
      { at: 'drops', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, H, v } = S, mi = S.at('midnight');
        nightCity(ctx, k, W, H, S.t);
        ctx.save(); ctx.translate(W / 2, H + 40); tower(ctx, k, 1.05, tween(u, 0, mi + 0.3, ease.inCubic), S.t); ctx.restore();
        if (u > mi + 0.3) for (let i = 0; i < 3; i++) k.fireworks(ctx, 200 + i * 300, 200, 110, clamp((u - mi - 0.3 - i * 0.1) / 0.8), FW[i + 1], i);
        v.cutout(ctx, 860, 860, { w: 200, h: 200, at: mi - 0.2, enter: 'pop', border: 8 }, c => clockFace(c, k, 80, 12, 0));
      } },
    ],
  },
  { // 49.30 "A party trick now watched by millions every year."
    start: 48.9, title: 'Watched by Millions',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, H, v } = S, mi = S.at('millions');
        nightCity(ctx, k, W, H, S.t);
        k.timeBall(ctx, W / 2, 260, 110, S.t, 1, 100);
        for (let r = 0; r < 3; r++) crowd(ctx, k, W, 760 + r * 120, 10, S.t + r, 0.6 + r * 0.15);
        v.headline(ctx, 'Watched by *millions*', W / 2, 520, 76, { at: mi - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'every', trans: 'whipup', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1900, 2030, tween(u, 0, 0.5), [{ y: 1907, text: 'first drop', k: tween(u, 0.1, 0.3) }, { y: 2026, text: 'every year', k: tween(u, 0.4, 0.7), color: v.VP.red }], { step: 10 });
        v.arrow(ctx, 160, 680, 840, 680, tween(u, 0.2, 1.0), v.VP.red, 10, -0.2);
      } },
    ],
  },
  { // 54.42 outro
    start: 54.2, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 260, h: 260, at: 0.6, enter: 'pop', border: 10 }, c => { c.fillStyle = '#16141a'; c.fillRect(-110, -110, 220, 220); k.timeBall(c, 0, 0, 80, S.t, 1, 100); });
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'sparkle', gain: 0.4 }, { t: 1.3, type: 'zoom', gain: 0.4 }, { t: 2.4, type: 'boom', gain: 0.35 }, { t: 2.7, type: 'crack', gain: 0.3 }, { t: 4.3, type: 'stamp', gain: 0.5 },
  { t: 6.1, type: 'counter', gain: 0.35 }, { t: 7.3, type: 'pin', gain: 0.35 },
  { t: 9.5, type: 'swish', gain: 0.35 }, { t: 10.8, type: 'pin', gain: 0.35 },
  { t: 12.7, type: 'marker', gain: 0.4 }, { t: 13.5, type: 'slam', gain: 0.35 },
  { t: 16.3, type: 'marker', gain: 0.35 }, { t: 18.3, type: 'pin', gain: 0.3 }, { t: 20.0, type: 'boom', gain: 0.35 }, { t: 20.4, type: 'crack', gain: 0.3 }, { t: 20.9, type: 'boom', gain: 0.3 },
  { t: 22.0, type: 'crowd', gain: 0.45 },
  { t: 25.2, type: 'marker', gain: 0.4 }, { t: 25.6, type: 'stamp', gain: 0.5 },
  { t: 28.6, type: 'ding', gain: 0.3 }, { t: 30.7, type: 'waves', gain: 0.35 },
  { t: 33.6, type: 'tick', gain: 0.4 }, { t: 34.0, type: 'tick', gain: 0.4 }, { t: 35.6, type: 'thud', gain: 0.35 }, { t: 37.4, type: 'bell', gain: 0.4 },
  { t: 39.4, type: 'counter', gain: 0.35 }, { t: 42.0, type: 'clank', gain: 0.4 }, { t: 46.3, type: 'sparkle', gain: 0.45 },
  { t: 47.4, type: 'riser', gain: 0.3 }, { t: 48.0, type: 'gong', gain: 0.4 }, { t: 48.3, type: 'boom', gain: 0.35 }, { t: 48.5, type: 'applause', gain: 0.35 },
  { t: 51.3, type: 'crowd', gain: 0.35 },
  { t: 54.6, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 5.8, mood: 'intro' }, { from: 5.8, to: 24.2, mood: 'groove' }, { from: 24.2, to: 27.1, mood: 'sad' },
    { from: 27.1, to: 38.9, mood: 'tense' }, { from: 38.9, to: 54.2, mood: 'triumph' }, { from: 54.2, to: 59, mood: 'end' },
  ],
};
