// "How Nintendo Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Fusajiro, Hiroshi Yamauchi and Gunpei
// Yokoi stay Ottoman miniatures; the evidence is on the Vox desk: a 137-year
// counter, hanafuda cards, a map of Kyoto, a timeline to 1949, the failed
// taxi and rice ventures crossed out, the factory under a magnifying glass,
// the Ultra Hand and its million sales, the Game Boy.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Fusajiro Yamauchi founded Nintendo in Kyoto
// in 1889 making hanafuda playing cards; Hiroshi Yamauchi became president in
// 1949; in the 1960s Nintendo tried a taxi company and instant rice; Gunpei
// Yokoi's extending arm became the Ultra Hand (1966), selling over a million;
// Yokoi later led the team behind the Game Boy (1989) (Nintendo history; BBC).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Nintendo Started',
  slug: 'nintendo-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 55.4,
  voice: 'voice.mp3',
  seed: 41,
  captionChars: 18,
  hook: { text: 'Nintendo is *137* years old', label: 'NINTENDO' },
  brandKit: '',
  outro: { at: 53.3 },
};

const FUSAJIRO = { robe: '#7a4a2a', robeP: 'flowers', robePc: '#e9be6e', inner: '#f7eed6', sash: '#20408f', hat: 'turban', hatColor: '#3d8458', beard: 'long', beardColor: '#cfc6b4' };
const HIROSHI = { robe: '#20408f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#e9be6e', sash: '#c4371f', hat: 'turban', hatColor: '#c4371f', glasses: true };
const YOKOI = { robe: '#d6973a', robeP: 'dots', robePc: '#8e2414', inner: '#f7eed6', sash: '#3d8458', hat: 'turban', hatColor: '#2a9c93', mustache: false };
const KYOTO = [135.77, 35.01];

// ---- props ----
// a hanafuda card (flower card): motif 0 pine+crane sun, 1 blossom, 2 moon, 3 iris, 4 maple
function card(c, k, m = 0, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -60, -95, 120, 190, '#1d1a17', P.ink, 2); k.rect(c, -54, -89, 108, 178, '#f4ecd8', P.ink, 1.5);
  if (m === 0) { k.circle(c, 0, -30, 34, P.verm, P.ink, 2); k.rect(c, -40, 30, 80, 12, P.green, P.ink, 1.5); k.cypress(c, -20, 70, 90, 0, 2); }
  else if (m === 1) { for (let i = 0; i < 5; i++) k.flower(c, -30 + (i % 3) * 30, -50 + Math.floor(i / 3) * 40, 14, P.pink); k.rect(c, -40, 20, 80, 20, P.verm, P.ink, 1.5); }
  else if (m === 2) { c.fillStyle = P.verm; c.fillRect(-54, -89, 108, 90); k.circle(c, 0, -30, 36, '#f4ecd8', P.ink, 2); k.hills(c, 108, 40, 3); }
  else if (m === 3) { for (let i = 0; i < 3; i++) k.tulip(c, -30 + i * 30, 70, 1.0, P.lav); }
  else { for (let i = 0; i < 6; i++) k.flower(c, -36 + (i % 3) * 36, -40 + Math.floor(i / 3) * 50, 16, P.verm); }
  c.restore();
}
function taxi(c, k) {
  const P = k.P;
  c.beginPath(); c.moveTo(-200, 0); c.lineTo(-190, -70); c.lineTo(-120, -80); c.lineTo(-80, -140); c.lineTo(90, -140); c.lineTo(140, -80); c.lineTo(200, -70); c.lineTo(205, 0); c.closePath(); k.fillStroke(c, '#e0a93a', P.ink, 3);
  k.rect(c, -70, -130, 70, 46, '#bfe0ee', P.ink, 2); k.rect(c, 10, -130, 70, 46, '#bfe0ee', P.ink, 2);
  k.rect(c, -30, -172, 60, 30, P.white, P.ink, 2); c.font = '700 18px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.fillText('TAXI', 0, -151);
  for (const x of [-120, 120]) { k.circle(c, x, 4, 34, '#2a2622', P.ink, 2); k.circle(c, x, 4, 14, P.grey, P.ink, 1.5); }
}
function riceBowl(c, k) {
  const P = k.P;
  c.beginPath(); c.arc(0, -10, 130, 0, Math.PI); c.closePath(); k.fillStroke(c, P.white, P.ink, 3);
  c.save(); c.beginPath(); c.arc(0, -10, 130, 0, Math.PI); c.clip(); c.fillStyle = k.pattern(c, 'tiles', P.white, P.lapisLight, 30); c.fillRect(-130, 60, 260, 60); c.restore();
  c.beginPath(); c.ellipse(0, -10, 130, 40, 0, Math.PI, TAU); k.fillStroke(c, '#f7f3e8', P.ink, 2.5);
  for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(-100 + (i * 37) % 200, -30 - (i * 13) % 26, 9, 5, i, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.stroke(); }
  for (const dx of [-30, 20]) { c.beginPath(); c.moveTo(dx, -40); c.lineTo(dx + 140, -200); k.stroke(c, P.brown, 7); }
}
// the Ultra Hand: a lattice arm that stretches (ext 0..1), a grabber at the end
function ultraHand(c, k, ext = 0.5) {
  const P = k.P, n = 5, L = 70, a = lerp(1.1, 0.35, ext), dx = Math.cos(a) * L, dy = Math.sin(a) * L;
  k.rect(c, -40, -26, 46, 52, P.verm, P.ink, 2.5); k.rect(c, -50, 20, 22, 70, '#f4f1ea', P.ink, 2);
  for (let i = 0; i < n; i++) for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(i * dx, sg * dy * 0.5); c.lineTo((i + 1) * dx, -sg * dy * 0.5); k.stroke(c, '#f4f1ea', 10); c.beginPath(); c.moveTo(i * dx, sg * dy * 0.5); c.lineTo((i + 1) * dx, -sg * dy * 0.5); k.stroke(c, P.ink, 2); }
  const ex = n * dx; k.circle(c, ex + 26, -20, 22, P.verm, P.ink, 2); k.circle(c, ex + 26, 20, 22, P.verm, P.ink, 2);
  return ex;
}
function gameBoy(c, k) {
  const P = k.P;
  c.beginPath(); c.roundRect(-150, -240, 300, 480, [16, 16, 70, 16]); k.fillStroke(c, '#cfcabf', P.ink, 3);
  k.rect(c, -115, -200, 230, 190, '#5b5a66', P.ink, 2); k.rect(c, -80, -175, 160, 140, '#9bbc0f', P.ink, 2);
  c.fillStyle = '#306230'; for (let i = 0; i < 4; i++) c.fillRect(-60 + i * 30, -80, 20, 20);
  c.fillStyle = '#2a2622'; c.fillRect(-100, 60, 70, 22); c.fillRect(-76, 36, 22, 70);
  k.circle(c, 60, 80, 22, P.vermDark, P.ink, 2); k.circle(c, 110, 50, 22, P.vermDark, P.ink, 2);
}
function shop(c, k, w, h, t) {
  const P = k.P;
  c.fillStyle = '#e7dcc2'; c.fillRect(0, 0, w, h);
  k.rect(c, w * 0.1, h * 0.3, w * 0.8, h * 0.6, '#8b5a33', P.ink, 3);
  c.beginPath(); c.moveTo(w * 0.04, h * 0.32); c.lineTo(w / 2, h * 0.1); c.lineTo(w * 0.96, h * 0.32); c.closePath(); k.fillStroke(c, '#3a3a48', P.ink, 3);
  k.rect(c, w * 0.3, h * 0.36, w * 0.4, h * 0.1, '#f4ecd8', P.ink, 2); c.font = `700 ${Math.round(h * 0.05)}px Garamond`; c.fillStyle = P.verm; c.textAlign = 'center'; c.fillText('任天堂', w / 2, h * 0.43);
  for (let i = 0; i < 5; i++) { c.save(); c.translate(w * 0.2 + i * w * 0.15, h * 0.68); card(c, k, i, Math.min(w, h) / 900); c.restore(); }
}

export const scenes = [
  { // 0.00 "Nintendo is 137 years old," — the hook montage
    start: 0, title: 'Nintendo',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a fan of hanafuda cards slaps down
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 780);
        for (let i = 0; i < 5; i++) v.cutout(ctx, W / 2 + (i - 2) * 120, 800 - Math.abs(i - 2) * 30, { w: 300, h: 440, at: -0.1 + i * 0.06, enter: 'slap', border: 10, rot: (i - 2) * 0.16 }, c => card(c, k, i, 1.9));
        S.fx.impact(ctx, u, 0, W / 2, 780, { r: 300, color: v.VP.ink });
      } },
      { at: '137', trans: 'slam', draw(ctx, u, S) { // the counter runs to 137
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 720, 0, 137, tween(u, 0, 1.2), { size: 300, label: 'years old' });
      } },
      { at: 1.62, trans: 'whipup', draw(ctx, u, S) { // 1889 → today
        const { W, v } = S;
        v.board(ctx, 'cream');
        v.timeline(ctx, 100, 760, 820, 1880, 2030, tween(u, 0, 0.4), [{ y: 1889, text: 'founded', k: tween(u, 0, 0.25) }, { y: 2026, text: 'today', k: tween(u, 0.2, 0.45), color: v.VP.red }], { step: 10 });
        v.arrow(ctx, 160, 660, 860, 660, tween(u, 0.1, 0.6), v.VP.red, 10, -0.2);
      } },
      { at: 'years', trans: 'flashcut', draw(ctx, u, S) { // archive film: the card shop
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.save(); c.translate(w / 2, h / 2); const z = lerp(1.0, 1.08, u / 0.9); c.scale(z, z); c.translate(-w / 2, -h / 2); shop(c, k, w, h, S.t); c.restore(); }, { tone: 'sepia', label: 'KYOTO · 1889' });
      } },
    ],
  },
  { // 3.26 "and it started with playing cards."
    start: 3.2, title: 'It Started With Cards', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, pl = S.at('playing');
      v.board(ctx, 'lapis');
      for (let i = 0; i < 8; i++) v.cutout(ctx, 160 + (i % 4) * 230, 330 + Math.floor(i / 4) * 340, { w: 220, h: 320, at: 0.2 + i * 0.12, enter: 'slap', border: 9, rot: ((i * 7) % 5 - 2) * 0.07 }, c => card(c, k, i % 5, 1.4));
      v.headline(ctx, 'It started with *playing cards*', W / 2, 1000, 60, { at: pl, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 7.32 "Kyoto, Japan. Fusajiro Yamauchi opens…"
    start: 7.2, title: 'Kyoto, Japan · 1889',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ky = S.at('Kyoto'), ja = S.at('Japan');
        S.cam(lerp(1.2, 1.0, tween(u, 0, 1.0, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'piri', center: [137, 36], span: 16, detail: '50m', highlight: { Japan: v.VP.hi }, cities: [{ at: KYOTO, name: 'Kyoto', k: tween(u, ky - 0.1, ky + 0.4), dy: -60 }] });
        v.headline(ctx, '*Japan*', W / 2, 980, 90, { at: ja, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'Fusajiro', trans: 'stack', source: 'Nintendo company history', draw(ctx, u, S) {
        const { k, W, v } = S, op = S.at('opens');
        v.board(ctx, 'cream');
        v.photo(ctx, 600, 520, 620, 700, { rot: 0.03, caption: 'A card shop, Kyoto', print: { mode: 'color', cell: 6 } }, (c, w, h) => shop(c, k, w, h, S.t));
        v.cutout(ctx, 220, 1080, { w: 360, h: 700, ox: 180, oy: 680, at: 0, enter: 'left', border: 11 }, c => k.figure(c, 0, 0, { ...FUSAJIRO, s: 1.85, armF: [lerp(0.2, 1.5, tween(u, op, op + 0.4, ease.outBack)), 0.4], mood: 'happy', look: -0.3 }));
        v.label(ctx, 'FUSAJIRO YAMAUCHI', 330, 160, 220, 420, tween(u, 0.1, 0.6), { size: 28 });
        v.counter(ctx, 780, 1010, 1860, 1889, tween(u, op - 0.3, op + 0.5), { size: 96, comma: false });
      } },
    ],
  },
  { // 10.56 "a small shop making Japanese playing cards."
    start: 10.45, title: 'Hanafuda', trans: 'slide',
    draw(ctx, u, S) {
      const { k, W, v } = S, ja = S.at('Japanese');
      const table = c => { v.board(c, 'kraft'); for (let i = 0; i < 6; i++) v.cutout(c, 180 + (i % 3) * 290, 380 + Math.floor(i / 3) * 400, { w: 240, h: 350, border: 9, rot: (i % 2 ? 1 : -1) * 0.05 }, cc => card(cc, k, i % 5, 1.55)); };
      table(ctx);
      v.lens(ctx, 620, 600, 180, 1.9, table, { k: tween(u, ja - 0.3, ja), sx: 470, sy: 400, angle: 0.8 });
      v.label(ctx, 'HANAFUDA = FLOWER CARDS', 540, 1010, 470, 760, tween(u, ja, ja + 0.5), { color: v.VP.red, mono: true, size: 30 });
    },
  },
  { // 14.02 "Decades later, a new boss, Hiroshi Yamauchi, wants more than cards."
    start: 13.9, title: 'A New Boss · 1949',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, la = S.at('later');
        v.board(ctx, 'grid');
        S.cam(lerp(1.0, 1.2, tween(u, la, la + 1.0)), lerp(W / 2, 680, tween(u, la, la + 1.0)), 560);
        v.timeline(ctx, 100, 600, 800, 1880, 1960, tween(u, 0, 0.5), [{ y: 1889, text: 'founded', k: tween(u, 0.1, 0.4) }, { y: 1949, text: 'new boss', k: tween(u, la, la + 0.4), color: v.VP.red }], { step: 10 });
      } },
      { at: 'Hiroshi', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, mo = S.at('more');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 1080, { w: 420, h: 780, ox: 210, oy: 760, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...HIROSHI, s: 2.05, armF: [lerp(0.3, 2.4, tween(u, mo, mo + 0.4, ease.outBack)), 0.4], mood: 'happy', look: 0.3 }));
        v.label(ctx, 'HIROSHI YAMAUCHI', 700, 300, 420, 420, tween(u, 0.1, 0.6), { size: 28 });
        for (let i = 0; i < 3; i++) v.cutout(ctx, 760 + (i - 1) * 60, 760, { w: 160, h: 230, at: 0.3 + i * 0.08, enter: 'pop', border: 7, rot: (i - 1) * 0.2 }, c => card(c, k, i, 1.0));
        v.headline(ctx, 'More than *cards*', W / 2, 160, 74, { at: mo, font: v.FONT.head });
      } },
    ],
  },
  { // 19.24 "Nintendo tries a taxi company."
    start: 19.1, title: 'A Taxi Company', trans: 'whip', source: 'Nintendo history (Daiya taxi, 1960s)',
    draw(ctx, u, S) {
      const { k, W, v } = S, tx = S.at('taxi');
      v.board(ctx, 'grid');
      const x = lerp(-300, W / 2, tween(u, tx - 0.5, tx + 0.2, ease.outCubic));
      S.fx.speedLines(ctx, u, tx - 0.5, tx + 0.3, { color: v.VP.inkSoft });
      v.cutout(ctx, x, 720, { w: 480, h: 280, ox: 240, oy: 200, border: 11 }, c => taxi(c, k));
      v.headline(ctx, 'A *taxi* company', W / 2, 200, 80, { at: tx, font: v.FONT.head });
    },
  },
  { // 21.70 "Instant rice."
    start: 21.6, title: 'Instant Rice', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ri = S.at('rice');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 700, { w: 420, h: 420, ox: 210, oy: 260, at: 0, enter: 'slap', border: 11 }, c => riceBowl(c, k));
      v.headline(ctx, 'Instant *rice*', W / 2, 200, 84, { at: ri - 0.2, font: v.FONT.head });
    },
  },
  { // 22.96 "None of it lasts."
    start: 22.85, title: 'None of It Lasts', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, v } = S, la = S.at('lasts');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0, label: 'TAXIS', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.7); taxi(c, k); c.setTransform(c.getTransform()); } },
        { at: 0.15, label: 'INSTANT RICE', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.62); c.scale(0.8, 0.8); riceBowl(c, k); } },
      ], { gap: 22 });
      v.cross(ctx, 470, 270, 200, tween(u, la - 0.2, la + 0.1)); v.cross(ctx, 470, 790, 200, tween(u, la, la + 0.3));
    },
  },
  { // 24.48 "By the mid-1960s, Nintendo is close to going broke."
    start: 24.4, title: 'Close to Broke', trans: 'slide',
    draw(ctx, u, S) {
      const { k, W, v } = S, br = S.at('broke'), mi = S.at('mid');
      S.fx.shake(ctx, u, br + 0.2, 9, 0.4);
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 470, 720, 600, { kind: 'ledger', headline: 'NINTENDO · ACCOUNTS', headSize: 40, lines: ['cards ........ falling', 'taxis ........ losses', 'rice ......... losses', 'mid-1960s .... in debt'], hiLine: 3, hiK: tween(u, mi, mi + 0.6), circleLine: 3, circleK: tween(u, br - 0.2, br + 0.4), rot: -0.02, at: 0, enter: 'drop' });
      k.stamp(ctx, 'BROKE?', 760, 900, 70, tween(u, br, br + 0.3), -0.18, v.VP.red);
    },
  },
  { // 28.78 "Then the boss visits a card factory and spots a young engineer,"
    start: 28.7, title: 'The Card Factory', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, vi = S.at('visits'), sp = S.at('spots');
      const floor = c => {
        v.board(c, 'cream');
        v.photo(c, W / 2, 470, 860, 700, { rot: 0.01, print: { mode: 'duo', cell: 6 }, caption: 'The card factory' }, (cc, w, h) => { cc.fillStyle = '#ddd3ba'; cc.fillRect(0, 0, w, h); k.factory(cc, w * 0.32, h * 0.62, 380, 240, S.t, true); cc.save(); cc.translate(w * 0.75, h * 0.95); k.figure(cc, 0, 0, { ...YOKOI, s: 1.1, armF: [1.8, 0.4], mood: 'happy', hold: c3 => ultraHand(c3, k, 0.5 + 0.4 * Math.sin(S.t * 3)) }); cc.restore(); });
      };
      floor(ctx);
      v.cutout(ctx, 200, 1080, { w: 320, h: 620, ox: 160, oy: 600, at: vi - 0.2, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...HIROSHI, s: 1.6, armF: [lerp(0.3, 2.0, tween(u, sp, sp + 0.3)), 0.3], look: 0.4 }));
      v.lens(ctx, 690, 610, 170, 1.8, floor, { k: tween(u, sp - 0.2, sp + 0.1), sx: 690, sy: 600, angle: 0.8 });
      v.label(ctx, 'A YOUNG ENGINEER', 700, 970, 690, 790, tween(u, sp + 0.3, sp + 0.8), { color: v.VP.red, mono: true, size: 28 });
    },
  },
  { // 32.90 "Gunpei Yokoi, playing with an arm he built for fun."
    start: 32.8, title: 'Gunpei Yokoi', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, gu = S.at('Gunpei'), ar = S.at('arm'), fu = S.at('fun');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 260, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...YOKOI, s: 2.0, armF: [1.6, 0.4], mood: 'happy', look: 0.3 }));
      v.cutout(ctx, 330, 560, { w: 640, h: 220, ox: 80, oy: 110, at: ar - 0.3, enter: 'pop', border: 9 }, c => ultraHand(c, k, 0.5 + 0.45 * Math.sin(S.t * 3)));
      v.label(ctx, 'GUNPEI YOKOI', 700, 860, 330, 700, tween(u, gu, gu + 0.5), { size: 30 });
      v.headline(ctx, 'Built for *fun*', W / 2, 180, 78, { at: fu - 0.2, font: v.FONT.head });
    },
  },
  { // 36.45 "He tells him, turn it into a toy."
    start: 36.35, title: 'Turn It Into a Toy', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, tu = S.at('turn'), to = S.at('toy');
      v.board(ctx, 'grid');
      v.cutout(ctx, 220, 1080, { w: 360, h: 680, ox: 180, oy: 660, border: 11 }, c => k.figure(c, 0, 0, { ...HIROSHI, s: 1.75, armF: [2.2, 0.3], mood: 'happy', look: 0.2 }));
      v.cutout(ctx, 760, 1080, { w: 360, h: 680, ox: 180, oy: 660, border: 11 }, c => k.figure(c, 0, 0, { ...YOKOI, s: 1.75, face: -1, armF: [0.4, 0.4], mood: u > to ? 'happy' : 'calm' }));
      v.cutout(ctx, W / 2, 330, { w: 760, h: 220, border: 0, jitter: 0.5, at: tu - 0.15, enter: 'pop' }, c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-360, -90, 720, 180, 40); c.fill(); c.strokeStyle = v.VP.ink; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(-200, 90); c.lineTo(-260, 160); c.lineTo(-130, 90); c.fill(); });
      v.headline(ctx, '"Turn it into a *toy*."', W / 2, 330, 64, { at: tu, font: v.FONT.head, maxW: 680 });
    },
  },
  { // 39.44 "The Ultra Hand sells over a million."
    start: 39.35, title: 'Ultra Hand · 1966', trans: 'flashcut', source: 'Nintendo history',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, se = S.at('sells'), mi = S.at('million');
      v.board(ctx, 'lapis');
      v.cutout(ctx, 260, 640, { w: 720, h: 260, ox: 80, oy: 130, at: 0, enter: 'slap', border: 10, rot: -0.04 }, c => ultraHand(c, k, tween(u, 0.1, 0.8)));
      v.headline(ctx, '*Ultra Hand*', W / 2, 200, 92, { at: 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.cutout(ctx, W / 2, 960, { w: 760, h: 200, border: 0, jitter: 0.4 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-370, -90, 740, 180); });
      v.counter(ctx, W / 2, 950, 0, 1000000, tween(u, se, mi + 0.5), { size: 96, prefix: '', suffix: '+', label: 'sold' });
    },
  },
  { // 42.46 "And that engineer? He later led the team behind the Game Boy,"
    start: 42.35, title: 'That Engineer?',
    shots: [
      { trans: 'swipe', draw(ctx, u, S) {
        const { k, W, v } = S, en = S.at('engineer');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 620, 760, { rot: -0.03, caption: 'Gunpei Yokoi', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...YOKOI, s: 2.4, armF: [0.4, 0.4], look: 0.2 }); });
        v.circle(ctx, W / 2, 330, 160, 170, tween(u, en, en + 0.5));
        v.headline(ctx, 'That engineer *?*', W / 2, 1010, 70, { at: en, font: v.FONT.head });
      } },
      { at: 'Game', lead: 0.12, trans: 'seal', source: 'Nintendo (Game Boy, 1989)', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 560);
        v.cutout(ctx, 380, 600, { w: 380, h: 560, at: 0, enter: 'slap', border: 12, rot: -0.06 }, c => gameBoy(c, k));
        v.counter(ctx, 780, 520, 1966, 1989, tween(u, 0.1, 0.8), { size: 100, comma: false, label: 'Game Boy' });
        v.label(ctx, 'LED BY YOKOI', 780, 900, 470, 760, tween(u, 0.4, 0.9), { color: v.VP.red, mono: true, size: 28 });
      } },
    ],
  },
  { // 47.04 "a card shop that became a gaming giant."
    start: 46.95, title: 'A Gaming Giant', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, v } = S, gi = S.at('giant');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0, label: '1889: A CARD SHOP', draw: (c, w, h) => shop(c, k, w, h, S.t) },
        { at: 0.9, label: 'TODAY: A GAMING GIANT', draw: (c, w, h) => { c.fillStyle = '#1f4f86'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { c.save(); c.translate(w * 0.25 + i * w * 0.25, h * 0.55); c.scale(0.55, 0.55); gameBoy(c, k); c.restore(); } } },
      ], { gap: 22 });
      v.arrow(ctx, 470, 470, 470, 600, tween(u, 0.6, 1.0), v.VP.red, 10, 0);
      v.highlight(ctx, 240, 590, 470, 50, tween(u, gi, gi + 0.4));
    },
  },
  { // 51.32 outro
    start: 51.2, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      for (let i = 0; i < 5; i++) v.cutout(ctx, 160 + i * 190, 1080, { w: 170, h: 250, at: 0.5 + i * 0.08, enter: 'up', border: 8, rot: (i - 2) * 0.1 }, c => card(c, k, i, 1.1));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, ...[0.1, 0.16, 0.22, 0.28].map(t => ({ t, type: 'paper', gain: 0.25 })), { t: 1.0, type: 'counter', gain: 0.5 },
  ...[3.45, 3.57, 3.69, 3.81, 3.93, 4.05, 4.17, 4.29].map(t => ({ t, type: 'clack', gain: 0.25 })), { t: 5.0, type: 'marker', gain: 0.4 },
  { t: 7.5, type: 'pin', gain: 0.45 }, { t: 9.2, type: 'swish', gain: 0.35 }, { t: 10.1, type: 'counter', gain: 0.35 },
  { t: 11.7, type: 'zoom', gain: 0.3 }, { t: 12.3, type: 'marker', gain: 0.4 },
  { t: 14.4, type: 'counter', gain: 0.35 }, { t: 17.5, type: 'marker', gain: 0.4 }, { t: 17.7, type: 'pop', gain: 0.3 },
  { t: 19.7, type: 'whoosh', gain: 0.45 }, { t: 20.3, type: 'knock', gain: 0.3 },
  { t: 21.75, type: 'pop', gain: 0.4 }, { t: 23.2, type: 'buzzer', gain: 0.35 }, { t: 23.45, type: 'marker', gain: 0.35 },
  { t: 25.0, type: 'marker', gain: 0.35 }, { t: 27.6, type: 'stamp', gain: 0.5 }, { t: 27.7, type: 'thud', gain: 0.4 },
  { t: 29.5, type: 'footsteps', gain: 0.3 }, { t: 31.1, type: 'zoom', gain: 0.3 }, { t: 31.5, type: 'marker', gain: 0.35 },
  { t: 33.0, type: 'pin', gain: 0.35 }, { t: 34.9, type: 'clank', gain: 0.4 }, { t: 35.8, type: 'marker', gain: 0.35 },
  { t: 37.7, type: 'pop', gain: 0.4 }, { t: 38.3, type: 'ding', gain: 0.45 },
  { t: 40.3, type: 'counter', gain: 0.5 }, { t: 41.4, type: 'applause', gain: 0.3 },
  { t: 42.8, type: 'marker', gain: 0.4 }, { t: 46.3, type: 'sparkle', gain: 0.4 },
  { t: 47.9, type: 'whoosh', gain: 0.3 }, { t: 49.7, type: 'marker', gain: 0.4 }, { t: 49.8, type: 'hit', gain: 0.4 },
  { t: 51.6, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 106, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 3.2, mood: 'intro' }, { from: 3.2, to: 19.1, mood: 'groove' }, { from: 19.1, to: 28.7, mood: 'sad' },
    { from: 28.7, to: 39.3, mood: 'drive' }, { from: 39.3, to: 51.2, mood: 'triumph' }, { from: 51.2, to: 55.4, mood: 'end' },
  ],
};
