// "How Mickey Mouse Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Walt, Ub Iwerks and the animators stay
// Ottoman miniatures; the evidence is on the Vox desk: the trip map from Los
// Angeles to New York, the Oswald contract, the animators hired away, the
// sketch of a mouse, the November 1928 premiere, the 2024 public-domain notice.
// The mouse and the rabbit are drawn as plain generic animals, not the studio
// characters. u = seconds since the scene started; S.at('word') = when it's said.
//
// Facts used on screen (checked): Oswald the Lucky Rabbit (1927) was made by
// Disney for Universal, which held the rights; in February 1928 in New York,
// distributor Charles Mintz kept Oswald and hired away most of Disney's
// animators; Ub Iwerks stayed and designed the new mouse; Steamboat Willie, a
// cartoon with synchronised sound, opened at the Colony Theatre in New York on
// 18 November 1928; that version of the character entered the US public domain
// on 1 January 2024 (Walt Disney Family Museum; Library of Congress; Duke Center
// for the Study of the Public Domain).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Mickey Mouse Started',
  slug: 'mickey-mouse-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 54.5,
  voice: 'voice.mp3',
  seed: 41,
  captionChars: 18,
  hook: { text: 'Born because Walt *LOST*', label: 'MICKEY MOUSE' },
  brandKit: '',
  outro: { at: 52.6 },
};

const WALT = { robe: '#3a3f55', robeP: 'stripes', robePc: '#4c5270', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#4a3020', mustache: true, mustacheColor: '#4a3020' };
const UB = { robe: '#6a5a44', robeP: 'dots', robePc: '#8a7a5e', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#a8865a' };
const ANIM = [
  { robe: '#2a9c93', robeP: 'dots', robePc: '#6cc3b8', inner: '#f7eed6', hat: 'shorthair', hair: '#3a2a1a' },
  { robe: '#d6973a', robeP: 'stripes', robePc: '#e9be6e', inner: '#f7eed6', hat: 'shorthair', hair: '#6a4a2a' },
  { robe: '#a99ac6', robeP: 'dots', robePc: '#c9bede', inner: '#f7eed6', hat: 'shorthair', hair: '#2a1c12' },
  { robe: '#3d6b4f', robeP: 'stripes', robePc: '#5a8a6a', inner: '#f7eed6', hat: 'shorthair', hair: '#4a3020' },
];
const LA = [-118.24, 34.05], NYC = [-74.0, 40.71];

// a gold five-point star (a studio's "star")
function star(c, k, r, fill, line) {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); k.fillStroke(c, fill, line, 5);
}
// whistled music notes rising from (x, y)
function notes(c, k, x, y, u, color) {
  for (let i = 0; i < 5; i++) {
    const q = (u * 0.7 + i / 5) % 1, nx = x + q * 220 + Math.sin(q * 9 + i) * 26, ny = y - q * 300;
    c.save(); c.globalAlpha *= 1 - q; c.translate(nx, ny);
    k.ellipse(c, 0, 0, 16, 12, -0.3, color, null); c.beginPath(); c.moveTo(14, -4); c.lineTo(14, -52); k.stroke(c, color, 4);
    if (i % 2) { c.beginPath(); c.moveTo(14, -52); c.quadraticCurveTo(34, -40, 30, -24); k.stroke(c, color, 4); }
    c.restore();
  }
}
// the cinema crowd; cheer 0..1 raises their arms
function audience(c, k, P, W, y, t, cheer = 0) {
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    const x = 40 + i * 120 + (row % 2) * 60, yy = y + row * 90, up = cheer * (0.5 + 0.5 * Math.sin(t * 8 + i + row));
    const col = ['#3a2a3a', '#2a3a4a', '#4a3a2a', '#2a2f45'][(i + row) % 4];
    if (cheer > 0) for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * 26, yy - 30); c.lineTo(x + sx * 42, yy - 74 - up * 34); k.stroke(c, col, 12); }
    k.ellipse(c, x, yy, 48, 42, 0, col, P.ink, 2);
    k.circle(c, x, yy - 58, 25, ['#4a3020', '#2a1c12', '#6a4a2a'][(i + row) % 3], P.ink, 2);
  }
}
// a drawing desk with a sheet of paper
function desk(c, k, P, w, h) {
  c.fillStyle = '#b98a55'; c.fillRect(0, 0, w, h);
  for (let y = 20; y < h; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 6); k.stroke(c, '#a5794a', 2); }
}

export const scenes = [
  { // 0.02 "Mickey Mouse was born because Walt Disney lost his biggest star." — the hook montage
    start: 0, title: 'Born From a Loss',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the mouse
        const { k, P, W, v } = S;
        v.board(ctx, 'cream');
        S.cam(lerp(1.08, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 620);
        k.circle(ctx, W / 2, 820, 330, P.goldLight, P.gold, 8);
        S.fx.rays(ctx, W / 2, 820, u, { color: '#ecd57a', alpha: 0.18 });
        k.mouse(ctx, W / 2 - 30, 980, 3.4, { t: S.t, color: '#3a3438' });
      } },
      { at: 'born', trans: 'flashcut', draw(ctx, u, S) { // archive film: an animation desk
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { desk(c, k, k.P, w, h); c.fillStyle = '#fbf7ec'; c.fillRect(w * 0.18, h * 0.2, w * 0.64, h * 0.56); k.mouse(c, w / 2, h * 0.62, 2.2, { t: S.t, sketch: 1 }); }, { tone: 'bw', label: 'HOLLYWOOD · 1928' });
      } },
      { at: 'Walt', trans: 'slam', draw(ctx, u, S) { // Walt
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.photo(ctx, W / 2, 860, 620, 720, { rot: -0.02, caption: 'Walt Disney', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...WALT, s: 2.5, armF: [0.6, 0.3] }); });
      } },
      { at: 'lost', trans: 'stack', draw(ctx, u, S) { // the lost rabbit
        const { k, W, v } = S, lo = S.at('lost');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 1020, { w: 500, h: 560, ox: 250, oy: 500, at: 0, enter: 'slap', border: 12 }, c => k.rabbit(c, -10, 0, 2.2, { t: S.t, droop: tween(u, 0.3, 1.2) }));
        v.cross(ctx, W / 2, 800, 300, tween(u, lo + 0.4, lo + 0.8));
      } },
      { at: 'biggest', trans: 'whipup', draw(ctx, u, S) { // his biggest star falls
        const { k, P, W, v } = S, st = S.at('star');
        v.board(ctx, 'slate');
        ctx.save(); ctx.translate(W / 2, lerp(820, 1260, tween(u, st, st + 0.9, ease.inCubic))); ctx.rotate(tween(u, st, st + 0.9) * 0.8); star(ctx, k, 260, P.goldLight, P.goldDark); ctx.restore();
        v.headline(ctx, 'His biggest star', W / 2, 520, 84, { at: 0.05, color: v.VP.cream });
      } },
    ],
  },
  { // 5.80 "1928."
    start: 5.6, title: 'The Year 1928', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1928');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 760, 1920, 1928, tween(u, yr - 0.1, yr + 0.6), { size: 230, comma: false });
      v.underline(ctx, W / 2 - 260, 880, 520, tween(u, yr + 0.5, yr + 0.9));
    },
  },
  { // 7.48 "Walt Disney has a hit cartoon, Oswald the Lucky Rabbit."
    start: 7.3, title: 'A Hit Cartoon',
    shots: [
      { trans: 'filmroll', draw(ctx, u, S) {
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#e4dcc4'; c.fillRect(0, 0, w, h); k.hills(c, w, h * 0.66, 3, ['#cfc6b0', '#b9ad94', '#a99f88']); k.rabbit(c, w / 2 - 20, h * 0.86, 2.6, { t: S.t }); }, { tone: 'bw', label: 'A HIT CARTOON · 1927' });
      } },
      { at: 'Oswald', trans: 'stack', source: 'Universal Pictures, 1927', draw(ctx, u, S) {
        const { k, W, v } = S, lu = S.at('Lucky');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1180, { w: 560, h: 640, ox: 280, oy: 580, at: 0, enter: 'drop', border: 12 }, c => k.rabbit(c, -10, 0, 2.5, { t: S.t }));
        v.headline(ctx, 'Oswald the *Lucky Rabbit*', W / 2, 480, 76, { at: lu - 0.4, maxW: 860 });
        v.label(ctx, 'MADE FOR UNIVERSAL', W / 2, 700, W / 2, 800, tween(u, lu + 0.3, lu + 0.7), { mono: true, size: 28, color: v.VP.red });
      } },
    ],
  },
  { // 11.98 "In New York, he learns Universal owns Oswald,"
    start: 11.8, title: 'Bad News in New York',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ny = S.at('York');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-96, 39], span: 38, highlight: { 'United States of America': v.VP.hi }, routes: [{ from: LA, to: NYC, k: tween(u, 0, ny + 0.3), bend: 0.2, color: v.VP.red }], cities: [{ at: LA, name: 'Los Angeles', k: tween(u, 0, 0.3), dy: 60 }, { at: NYC, name: 'New York', k: tween(u, ny - 0.3, ny + 0.1), dy: -60 }] });
      } },
      { at: 'Universal', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, ow = S.at('owns');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 960, 780, 720, { kind: 'ledger', masthead: 'Agreement', date: '1927', headline: 'Oswald the\nLucky Rabbit', headSize: 64, textSize: 30, lines: ['Rights to the character', 'belong to Universal.', 'Not to the studio.'], hiLine: 1, hiK: tween(u, ow, ow + 0.6), rot: -0.02, at: 0, enter: 'slap' });
        k.stamp(ctx, 'OWNED', 760, 1080, 84, tween(u, ow + 0.4, ow + 0.7), -0.18, v.VP.red);
      } },
    ],
  },
  { // 15.48 "and most of his animators are leaving him."
    start: 15.3, title: 'Animators Leaving', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, an = S.at('animators'), le = S.at('leaving');
      v.board(ctx, 'kraft');
      ANIM.forEach((a, i) => {
        const x = 170 + i * 250 + tween(u, le + i * 0.12, le + 1.1 + i * 0.12, ease.inCubic) * 900;
        v.cutout(ctx, x, 1200, { w: 240, h: 560, ox: 120, oy: 540, at: an - 0.3 + i * 0.1, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...a, s: 1.5, face: 1, bob: Math.sin(S.t * 7 + i) * 4 }));
      });
      v.headline(ctx, 'His animators *leave*', W / 2, 480, 80, { at: le - 0.3 });
      v.arrow(ctx, 260, 1240, 860, 1240, tween(u, le, le + 0.6), v.VP.red, 10, 0);
      v.label(ctx, 'HIRED AWAY BY THE DISTRIBUTOR', W / 2, 640, W / 2, 700, tween(u, le + 0.3, le + 0.7), { mono: true, size: 26, color: v.VP.red });
    },
  },
  { // 18.32 "On the train home, he needs a new star."
    start: 18.2, title: 'The Train Home',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, H, v } = S;
        k.goldSky(ctx, -20, -20, W + 40, H + 40, S.t); k.hills(ctx, W, 980, 2);
        ctx.fillStyle = '#6a5a44'; ctx.fillRect(0, 1180, W, 740);
        S.fx.speedLines(ctx, u, 0, 1.4, { dir: Math.PI, color: '#fbf7ec' });
        k.train(ctx, W / 2 + 280 - u * 60, 1180, 1.3, S.t, { lit: true });
        v.label(ctx, 'NEW YORK → LOS ANGELES', W / 2, 560, W / 2, 680, tween(u, 0.1, 0.5), { mono: true, size: 36, color: v.VP.red });
      } },
      { at: 'needs', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, ne = S.at('new');
        v.board(ctx, 'grid');
        ctx.save(); ctx.translate(W / 2, 960); ctx.setLineDash([22, 16]); star(ctx, k, 280, 'rgba(0,0,0,0)', P.ink); ctx.setLineDash([]); ctx.restore();
        ctx.save(); ctx.font = '400 220px ArchivoBlack'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = v.VP.red; ctx.globalAlpha *= tween(u, ne, ne + 0.3); ctx.fillText('?', W / 2, 990); ctx.restore();
        v.headline(ctx, 'A *new* star', W / 2, 560, 90, { at: ne - 0.3 });
      } },
    ],
  },
  { // 21.70 "With his loyal animator Ub Iwerks, he creates a mouse."
    start: 21.5, title: 'A Mouse Is Drawn',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, ub = S.at('Ub');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: 0.02, caption: 'Ub Iwerks', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...UB, s: 2.5, armF: [1.2, 0.4] }); });
        v.label(ctx, 'THE ONE WHO STAYED', W / 2, 470, W / 2, 540, tween(u, ub, ub + 0.4), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'creates', trans: 'leak', draw(ctx, u, S) {
        const { k, W, H, v } = S, mo = S.at('mouse');
        desk(ctx, k, k.P, W, H);
        v.cutout(ctx, W / 2, 920, { w: 760, h: 620, at: 0, enter: 'slap', border: 14, rot: -0.02 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-360, -290, 720, 580); k.mouse(c, 10, 170, 2.6, { t: S.t, sketch: u < mo ? 1 : 0, color: '#3a3438' }); });
        k.quill(ctx, 840, 820, 1.4);
        v.label(ctx, 'DESIGNED BY UB IWERKS', W / 2, 500, W / 2, 600, tween(u, mo, mo + 0.4), { mono: true, size: 28, color: v.VP.red });
      } },
    ],
  },
  { // 26.46 "Then Walt tries something new, a cartoon with sound."
    start: 26.2, title: 'A Cartoon With Sound',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, ne = S.at('new');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1300, { w: 460, h: 820, ox: 230, oy: 800, border: 12 }, c => k.figure(c, 0, 0, { ...WALT, s: 2.2, armF: [1.8, 0.3], look: 0.4 }));
        v.headline(ctx, 'Something *new*', W / 2, 560, 90, { at: ne - 0.3 });
      } },
      { at: 'cartoon', trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, so = S.at('sound');
        v.board(ctx, 'slate');
        ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(S.t * 1.5); k.filmReel(ctx, 0, 0, 230); ctx.restore();
        for (let i = 1; i <= 3; i++) { const q = tween(u, so + i * 0.1, so + 0.4 + i * 0.1); ctx.save(); ctx.globalAlpha *= q; ctx.beginPath(); ctx.arc(W / 2, 900, 260 + i * 60, -0.5, 0.5); k.stroke(ctx, P.goldLight, 10); ctx.beginPath(); ctx.arc(W / 2, 900, 260 + i * 60, Math.PI - 0.5, Math.PI + 0.5); k.stroke(ctx, P.goldLight, 10); ctx.restore(); }
        v.headline(ctx, 'A cartoon with SOUND', W / 2, 480, 80, { at: 0.05, color: v.VP.cream });
        v.label(ctx, 'SYNCHRONISED SOUND', W / 2, 600, W / 2, 660, tween(u, so, so + 0.4), { mono: true, size: 28, color: v.VP.hi });
      } },
    ],
  },
  { // 31.82 "November 1928."
    start: 31.6, title: 'November 1928', trans: 'stack', source: 'Colony Theatre, 18 Nov 1928',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1928');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 1000, { w: 580, h: 640, at: 0, enter: 'drop', border: 12, rot: -0.03 }, c => k.calendarPage(c, 0, 0, 500, 'NOV', '18', 0, tween(u, yr, yr + 0.5)));
      v.headline(ctx, 'November *1928*', W / 2, 520, 86, { at: yr - 0.3 });
    },
  },
  { // 34.04 "Steamboat Willie opens in New York."
    start: 33.9, title: 'Steamboat Willie',
    shots: [
      { trans: 'filmroll', draw(ctx, u, S) {
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#e4dcc4'; c.fillRect(0, 0, w, h); k.waves(c, 0, h * 0.7, w, h * 0.3, S.t, '#9a9a9a', '#c8c8c8'); k.steamboat(c, w / 2, h * 0.74, 1.1, S.t, { hull: P.ink }); k.mouse(c, w / 2 + 40, h * 0.56, 0.9, { t: S.t, color: '#3a3438' }); }, { tone: 'bw', label: 'STEAMBOAT WILLIE · 1928' });
      } },
      { at: 'opens', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, op = S.at('opens');
        v.board(ctx, 'kraft');
        k.cinema(ctx, W / 2, 940, 760, 520, tween(u, 0.1, 0.9), (c, w, h) => { c.fillStyle = '#d8d0bc'; c.fillRect(-w / 2, -h / 2, w, h); k.waves(c, -w / 2, h * 0.2, w, h * 0.3, S.t, '#9a9a9a', '#c8c8c8'); k.steamboat(c, 0, h * 0.28, 0.8, S.t, { hull: P.ink }); });
        v.label(ctx, 'COLONY THEATRE, NEW YORK', W / 2, 500, W / 2, 600, tween(u, op + 0.3, op + 0.7), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 36.88 "Mickey whistles."
    start: 36.7, title: 'Mickey Whistles', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, wh = S.at('whistles');
      v.film(ctx, (c, w, h) => { c.fillStyle = '#e4dcc4'; c.fillRect(0, 0, w, h); k.rect(c, w * 0.1, h * 0.55, w * 0.8, 30, '#5a5a5a', P.ink, 3); k.mouse(c, w / 2 - 60, h * 0.55, 2.8, { t: S.t, color: '#3a3438' }); if (u > wh) notes(c, k, w / 2 + 180, h * 0.32, u - wh, P.ink); }, { tone: 'bw', label: 'WHISTLING' });
    },
  },
  { // 38.20 "The crowd loves it."
    start: 38.1, title: 'The Crowd Loves It', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, lo = S.at('loves');
      v.board(ctx, 'slate');
      k.cinema(ctx, W / 2, 740, 640, 360, 1, (c, w, h) => { c.fillStyle = '#d8d0bc'; c.fillRect(-w / 2, -h / 2, w, h); k.mouse(c, -20, h * 0.3, 1.6, { t: S.t, color: '#3a3438' }); });
      audience(ctx, k, P, W, 1050, S.t, tween(u, lo - 0.3, lo + 0.2));
      v.headline(ctx, 'The crowd *loves* it', W / 2, 450, 74, { at: lo - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 40.40 "And in 2024, that very first Mickey entered the public domain."
    start: 40.2, title: 'Public Domain · 2024',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('2024');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 960, 880, 1920, 2030, tween(u, 0, 0.5), [{ y: 1928, text: 'Steamboat Willie', k: tween(u, 0.2, 0.5) }, { y: 2024, text: 'public domain', k: tween(u, yr, yr + 0.4), color: v.VP.red }], { step: 10 });
        v.counter(ctx, W / 2, 620, 1928, 2024, tween(u, yr - 0.2, yr + 0.6), { size: 200, comma: false });
      } },
      { at: 'entered', trans: 'slam', source: 'US Copyright Act; 1 Jan 2024', draw(ctx, u, S) {
        const { k, W, v } = S, pd = S.at('domain');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 880, 800, 700, { kind: 'news', masthead: 'The Daily Record', date: 'JANUARY 1, 2024', headline: 'First Mouse\nEnters Public\nDomain', headSize: 64, textSize: 28, lines: ['The 1928 cartoon version', 'is now free to use.'], hiLine: 0, hiK: tween(u, pd, pd + 0.6), rot: -0.02, at: 0, enter: 'slap' });
        k.stamp(ctx, 'PUBLIC DOMAIN', W / 2, 1120, 70, tween(u, pd + 0.2, pd + 0.5), -0.12, v.VP.red);
      } },
    ],
  },
  { // 45.44 "A lost rabbit gave the world its most famous mouse."
    start: 45.2, title: 'The Most Famous Mouse',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S;
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A LOST RABBIT', draw: (c, w, h) => { c.fillStyle = '#d9cdb5'; c.fillRect(0, 0, w, h); k.rabbit(c, w / 2 - 20, h - 30, 1.8, { t: S.t, droop: 0.8 }); } },
          { at: 0.85, label: 'A NEW MOUSE', draw: (c, w, h) => { c.fillStyle = '#ecd57a'; c.fillRect(0, 0, w, h); k.mouse(c, w / 2 - 20, h - 40, 2.0, { t: S.t, color: '#3a3438' }); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'world', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { k, W, H, v } = S, fa = S.at('famous');
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [10, 25], span: 160 });
        v.cutout(ctx, W / 2, 1180, { w: 560, h: 420, ox: 280, oy: 360, at: 0.1, enter: 'pop', border: 12 }, c => k.mouse(c, -10, 0, 2.3, { t: S.t, color: '#3a3438' }));
        v.headline(ctx, 'The most *famous* mouse', W / 2, 600, 80, { at: fa - 0.4, maxW: 880 });
      } },
    ],
  },
  { // 50.28 outro
    start: 50.0, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1140, { w: 320, h: 260, ox: 160, oy: 210, at: 0.6, enter: 'pop', border: 10 }, c => k.mouse(c, -10, 0, 1.4, { t: S.t, color: '#3a3438' }));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'sparkle', gain: 0.4 }, { t: 0.8, type: 'shutter', gain: 0.35 }, { t: 2.0, type: 'slam', gain: 0.35 }, { t: 3.2, type: 'marker', gain: 0.4 }, { t: 4.4, type: 'flop', gain: 0.4 },
  { t: 5.9, type: 'counter', gain: 0.35 },
  { t: 7.4, type: 'shutter', gain: 0.3 }, { t: 9.8, type: 'chime', gain: 0.45 }, { t: 10.84, type: 'pluck', gain: 0.4 },
  { t: 12.4, type: 'pin', gain: 0.35 }, { t: 13.9, type: 'marker', gain: 0.4 }, { t: 14.6, type: 'stamp', gain: 0.6 },
  { t: 16.0, type: 'footsteps', gain: 0.35 }, { t: 17.2, type: 'whoosh', gain: 0.3 },
  { t: 18.4, type: 'clank', gain: 0.4 }, { t: 20.5, type: 'pop', gain: 0.4 },
  { t: 22.9, type: 'pin', gain: 0.3 }, { t: 24.2, type: 'pen', gain: 0.45 }, { t: 25.24, type: 'pop', gain: 0.6 }, { t: 25.3, type: 'chime', gain: 0.45 },
  { t: 27.9, type: 'riser', gain: 0.35 }, { t: 30.0, type: 'gong', gain: 0.5 },
  { t: 32.2, type: 'marker', gain: 0.4 }, { t: 34.0, type: 'shutter', gain: 0.35 }, { t: 35.2, type: 'slide', gain: 0.35 },
  { t: 37.1, type: 'chime', gain: 0.4 }, { t: 37.5, type: 'chime', gain: 0.3 },
  { t: 38.6, type: 'applause', gain: 0.45 }, { t: 38.9, type: 'crowd', gain: 0.35 },
  { t: 40.8, type: 'counter', gain: 0.35 }, { t: 43.3, type: 'marker', gain: 0.4 }, { t: 44.5, type: 'stamp', gain: 0.55 },
  { t: 45.6, type: 'swish', gain: 0.3 }, { t: 46.3, type: 'pop', gain: 0.4 }, { t: 47.2, type: 'zoom', gain: 0.35 }, { t: 48.4, type: 'sparkle', gain: 0.4 },
  { t: 50.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 112, root: 'E', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 5.6, mood: 'intro' }, { from: 5.6, to: 11.8, mood: 'groove' }, { from: 11.8, to: 21.5, mood: 'sad' },
    { from: 21.5, to: 31.6, mood: 'drive' }, { from: 31.6, to: 50.0, mood: 'triumph' }, { from: 50.0, to: 54.5, mood: 'end' },
  ],
};
