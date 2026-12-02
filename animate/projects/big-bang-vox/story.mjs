// "How the Big Bang Got Its Name" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Lemaître, Einstein and Hoyle
// stay Ottoman miniatures; the science is on the Vox desk: a map of Belgium,
// the 1927 paper, galaxies flying apart and back to one point, the chalkboard
// verdict, the BBC microphone, the 1965 antenna, a timeline to 1966.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Georges Lemaître, a Belgian priest and
// physicist, published an expanding universe in 1927 and later traced it to a
// single "primeval atom"; Einstein reportedly told him "your calculations are
// correct, but your physics is abominable" (Solvay, 1927, as Lemaître
// recalled); Fred Hoyle, a steady-state supporter, said "Big Bang" on BBC
// radio in March 1949; in 1965 Penzias and Wilson at Bell Labs (New Jersey)
// found the cosmic microwave background; Lemaître heard of it shortly before
// he died in June 1966 (AIP; NASA; BBC).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Big Bang Got Its Name',
  slug: 'big-bang-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 57.1,
  voice: 'voice.mp3',
  seed: 71,
  captionChars: 18,
  hook: { text: 'He named it. He *HATED* it.', label: 'THE BIG BANG' },
  brandKit: '',
  outro: { at: 55.0 },
};

const LEMAITRE = { robe: '#1f1f22', robeP: 'dots', robePc: '#3a3a40', inner: '#1f1f22', sash: '#3a3a40', hat: 'shorthair', hair: '#3a2a20', glasses: true, collar: true, shoes: '#1a1a1a' };
const LEMAITRE_OLD = { ...LEMAITRE, hair: '#dcdcdc' };
const EINSTEIN = { robe: '#7a6a5a', robeP: 'stripes', robePc: '#5e5044', inner: '#f7eed6', sash: '#3a3a40', hat: 'wildhair', hair: '#ececec', mustache: true, mustacheColor: '#dcdcdc' };
const HOYLE = { robe: '#3a4a5a', robeP: 'stripes', robePc: '#55677a', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#5a3a22', glasses: true };
const LOUVAIN = [4.7, 50.88], HOLMDEL = [-74.18, 40.37];

// galaxies flying apart from the centre (k: 0 = one point, 1 = spread)
function universe(c, k, W, H, spread, t, o = {}) {
  c.fillStyle = '#0d1224'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) * 0.12})`; c.fillRect((i * 97) % W, (i * 61) % H, 2, 2); }
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU + 0.3, r = spread * (180 + (i % 3) * 120), x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r * 0.9;
    k.galaxy(c, x, y, 26 + (i % 3) * 10, t * 0.4 + i, ['#f6e7b4', '#c9dcff', '#ffd1b8'][i % 3]);
    if (o.arrows && spread > 0.2) { c.strokeStyle = 'rgba(255,212,59,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r * 0.55, H / 2 + Math.sin(a) * r * 0.5); c.lineTo(x - Math.cos(a) * 34, y - Math.sin(a) * 30); c.stroke(); }
  }
  if (spread < 0.08) { const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 120); g.addColorStop(0, 'rgba(255,246,214,1)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
function hornAntenna(c, k) {
  const P = k.P;
  c.beginPath(); c.moveTo(-40, 40); c.lineTo(220, -150); c.lineTo(260, -40); c.lineTo(-20, 90); c.closePath(); k.fillStroke(c, '#d9d4c8', P.ink, 3);
  k.rect(c, 210, -170, 80, 160, '#c9c2b0', P.ink, 3);
  k.rect(c, -60, 60, 140, 40, '#8f8a80', P.ink, 2); k.rect(c, -20, 100, 60, 120, '#8f8a80', P.ink, 2);
}

export const scenes = [
  { // 0.00 "The man who named the Big Bang didn't even believe in it." — the hook montage
    start: 0, title: 'The Big Bang',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the first instant
        const { k, W, H, v } = S;
        universe(ctx, k, W, H, lerp(0.05, 0.9, ease.outCubic(clamp(u / 0.5))), S.t);
        S.fx.flash(ctx, u, 0, { alpha: 0.7 });
        S.fx.rings(ctx, u, 0, W / 2, H / 2, { color: '#ffd43b', r: 500 });
      } },
      { at: 'named', trans: 'flashcut', draw(ctx, u, S) { // archive film: the BBC microphone, 1949
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); k.microphone(c, w / 2, h * 0.9, 2.2, clamp(u / 0.4), S.t, 'BBC'); }, { tone: 'bw', label: 'BBC RADIO · 1949' });
      } },
      { at: 'Big', trans: 'slam', draw(ctx, u, S) { // BIG BANG
        const { k, W, H, v } = S;
        universe(ctx, k, W, H, 0.7 + u * 0.3, S.t);
        v.headline(ctx, '*BIG BANG*', W / 2, 780, 150, { at: 0.05, font: v.FONT.block, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
        S.fx.impact(ctx, u, 0.05, W / 2, 760, { r: 380, color: '#ffd43b' });
      } },
      { at: 'didn', trans: 'whipup', draw(ctx, u, S) { // the man who named it didn't believe it
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 760, 560, 560, { rot: -0.03, print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h + 260, { ...HOYLE, s: 2.2 }); });
        k.stamp(ctx, "DIDN'T BELIEVE IT", W / 2, 1000, 56, tween(u, 0.3, 0.6), -0.1, v.VP.red);
      } },
    ],
  },
  { // 5.24 "1927, Belgium."
    start: 5.1, title: 'Belgium · 1927',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1927');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1900, 1927, tween(u, yr - 0.2, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'Belgium', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [4.6, 50.6], span: 6, detail: '50m', highlight: { Belgium: v.VP.hi }, lift: u > 0.4 ? ['Belgium'] : [], cities: [{ at: LOUVAIN, name: 'Leuven (Louvain)', k: tween(u, 0.3, 0.7), dy: -60 }] });
      } },
    ],
  },
  { // 8.18 "Georges Lemaître, a Catholic priest and physicist, has a wild idea."
    start: 8.05, title: 'Georges Lemaître',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ge = S.at('Georges'), pr = S.at('priest'), ph = S.at('physicist');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1080, { w: 420, h: 800, ox: 210, oy: 780, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...LEMAITRE, s: 2.15, armF: [0.6, 0.4], mood: 'happy', look: 0.2 }));
        v.label(ctx, 'GEORGES LEMAÎTRE', W / 2, 160, W / 2, 330, tween(u, ge, ge + 0.5), { size: 30 });
        v.label(ctx, 'PRIEST', 180, 540, 430, 520, tween(u, pr, pr + 0.4), { mono: true, size: 30, color: v.VP.red });
        v.label(ctx, 'PHYSICIST', 820, 640, 560, 620, tween(u, ph, ph + 0.4), { mono: true, size: 30, color: v.VP.blue });
      } },
      { at: 'wild', trans: 'slide', source: 'Annales de la Société Scientifique de Bruxelles (1927)', draw(ctx, u, S) {
        const { W, v } = S, id = S.at('idea');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 540, 800, 720, { kind: 'news', masthead: 'Annales, Bruxelles', date: 'G. LEMAÎTRE · 1927', headline: 'Un Univers homogène\n…de rayon croissant', headSize: 46, textSize: 30, lines: ['"A homogeneous universe…', 'of growing radius"'], hiLine: 0, hiK: tween(u, id - 0.2, id + 0.5), rot: -0.02, at: 0, enter: 'drop' });
      } },
    ],
  },
  { // 13.36 "The universe is expanding, and it all began from one tiny point."
    start: 13.25, title: 'An Expanding Universe',
    shots: [
      { trans: 'zoom', draw(ctx, u, S) {
        const { k, W, H, v } = S, ex = S.at('expanding');
        universe(ctx, k, W, H, lerp(0.4, 1.0, tween(u, ex - 0.4, ex + 1.2)), S.t, { arrows: true });
        v.headline(ctx, 'The universe is *expanding*', W / 2, 1000, 60, { at: ex - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
      } },
      { at: 'began', trans: 'leak', draw(ctx, u, S) { // run it backwards: one tiny point
        const { k, W, H, v } = S, po = S.at('point');
        universe(ctx, k, W, H, lerp(1.0, 0.02, tween(u, 0, po + 0.2, ease.inCubic)), S.t);
        S.fx.rings(ctx, u, po + 0.1, W / 2, H / 2, { color: '#ffd43b', r: 300 });
        v.headline(ctx, 'One *tiny point*', W / 2, 1000, 72, { at: po - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 19.56 "Einstein reportedly told him, Your math is correct, but your physics is abominable."
    start: 19.4, title: "Einstein's Verdict", source: 'Solvay 1927, as Lemaître recalled',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, ei = S.at('Einstein'), re = S.at('reportedly');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 620, 780, { rot: 0.02, caption: 'Albert Einstein', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...EINSTEIN, s: 2.5, armF: [1.2, 0.4] }); });
        v.label(ctx, 'REPORTEDLY', 800, 1000, 640, 860, tween(u, re, re + 0.5), { mono: true, size: 28, color: v.VP.red });
      } },
      { at: 'math', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, co = S.at('correct');
        v.board(ctx, 'slate');
        k.chalkboard(ctx, 80, 180, W - 160, 560, 1);
        v.headline(ctx, 'Math: *correct*', W / 2, 920, 84, { at: co - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
        v.circle(ctx, W / 2, 460, 380, 240, tween(u, co, co + 0.5), v.VP.hi);
      } },
      { at: 'physics', trans: 'cut', draw(ctx, u, S) {
        const { k, W, v } = S, ab = S.at('abominable');
        S.fx.shake(ctx, u, ab + 0.3, 9, 0.4);
        v.board(ctx, 'slate');
        k.chalkboard(ctx, 80, 180, W - 160, 560, 1);
        v.cross(ctx, W / 2, 460, 260, tween(u, ab, ab + 0.4));
        k.stamp(ctx, 'ABOMINABLE', W / 2, 940, 70, tween(u, ab, ab + 0.3), -0.12, v.VP.red);
      } },
    ],
  },
  { // 26.10 "In 1949, astronomer Fred Hoyle, who thinks the universe has no beginning,"
    start: 25.9, title: 'Fred Hoyle · 1949',
    shots: [
      { trans: 'swipe', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1949');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1920, 1970, tween(u, 0, 0.5), [{ y: 1927, text: 'the idea', k: tween(u, 0.1, 0.3) }, { y: 1949, text: 'the name', k: tween(u, yr, yr + 0.4), color: v.VP.red }], { step: 10 });
      } },
      { at: 'Fred', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, be = S.at('beginning');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 270, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...HOYLE, s: 2.0, armF: [0.5, 0.4], look: 0.3 }));
        v.label(ctx, 'FRED HOYLE', 300, 200, 270, 420, tween(u, 0.1, 0.5), { size: 30 });
        v.clipping(ctx, 720, 560, 420, 460, { kind: 'ledger', headline: 'STEADY STATE', headSize: 34, textSize: 26, lines: ['no start', 'no end', 'always here'], circleLine: 0, circleK: tween(u, be - 0.2, be + 0.4), rot: 0.05, at: 0.3, enter: 'slap' });
        v.headline(ctx, 'No *beginning*', 720, 950, 60, { at: be - 0.1, font: v.FONT.head });
      } },
    ],
  },
  { // 31.38 "calls it on BBC Radio, this Big Bang idea."
    start: 31.3, title: 'On BBC Radio', source: 'BBC Third Programme, 28 March 1949',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, bb = S.at('BBC');
        v.board(ctx, 'slate');
        v.cutout(ctx, W / 2, 820, { w: 420, h: 640, ox: 210, oy: 600, at: 0, enter: 'up', border: 12 }, c => k.microphone(c, 0, 0, 2.2, tween(u, bb, bb + 0.4), S.t, 'BBC'));
        S.fx.rings(ctx, u, bb + 0.2, W / 2, 360, { color: '#ffd43b' });
        v.label(ctx, 'BBC RADIO, 1949', W / 2, 160, W / 2, 300, tween(u, bb, bb + 0.4), { mono: true, size: 30, color: v.VP.hi });
      } },
      { at: 'Big', trans: 'slam', draw(ctx, u, S) {
        const { k, W, H, v } = S;
        universe(ctx, k, W, H, 0.85, S.t);
        v.headline(ctx, '"this *Big Bang* idea"', W / 2, 560, 80, { at: 0.05, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
        S.fx.impact(ctx, u, 0.1, W / 2, 560, { r: 360, color: '#ffd43b' });
      } },
    ],
  },
  { // 36.04 "The name sticks."
    start: 35.9, title: 'The Name Sticks', trans: 'seal',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, st = S.at('sticks');
      universe(ctx, k, W, H, 0.8, S.t);
      v.cutout(ctx, W / 2, 520, { w: 760, h: 240, at: st - 0.2, enter: 'slap', border: 12, rot: -0.05 }, c => { c.fillStyle = '#ffd43b'; c.fillRect(-360, -100, 720, 200); c.font = '400 120px ArchivoBlack'; c.fillStyle = v.VP.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BIG BANG', 0, 8); });
      v.tape(ctx, W / 2 - 330, 410, 140, -0.6); v.tape(ctx, W / 2 + 330, 410, 140, 0.6);
    },
  },
  { // 37.96 "In 1965, two American scientists detect faint leftover heat from the early universe."
    start: 37.75, title: 'Leftover Heat · 1965', source: 'Penzias & Wilson, Bell Labs (1965)',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1965');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1949, 1965, tween(u, yr - 0.1, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'American', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, H, v } = S;
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-74.4, 40.4], span: 4, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: HOLMDEL, name: 'Bell Labs, Holmdel NJ', k: tween(u, 0.1, 0.5), dy: -60 }] });
        v.cutout(ctx, 720, 920, { w: 420, h: 360, ox: 140, oy: 220, at: 0.4, enter: 'up', border: 10 }, c => hornAntenna(c, k));
      } },
      { at: 'faint', trans: 'glitch', draw(ctx, u, S) {
        const { k, W, H, v } = S, he = S.at('heat');
        ctx.fillStyle = '#16141a'; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 2600; i++) { const x = ((i * 7919 + Math.floor(S.t * 15) * 104729) % (W * 1000)) / 1000, y = ((i * 6007 + Math.floor(S.t * 15) * 7) % (H * 1000)) / 1000; ctx.fillStyle = `rgba(255,${180 + (i % 60)},120,${0.25 + (i % 7) * 0.06})`; ctx.fillRect(x, y, 3, 3); }
        v.headline(ctx, 'Faint *leftover heat*', W / 2, 520, 76, { at: he - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
        v.label(ctx, 'COSMIC MICROWAVE BACKGROUND', W / 2, 820, W / 2, 620, tween(u, he, he + 0.5), { color: v.VP.hi, mono: true, size: 26 });
      } },
    ],
  },
  { // 44.68 "Lemaître hears the news shortly before he dies."
    start: 44.55, title: 'Lemaître Hears the News', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, ne = S.at('news'), di = S.at('dies');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 440, 560, 660, { rot: -0.03, caption: 'Georges Lemaître', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LEMAITRE_OLD, s: 2.4, armF: [0.5, 0.4], mood: 'happy' }); });
      v.timeline(ctx, 120, 1000, 760, 1960, 1970, tween(u, 0, 0.5), [{ y: 1965, text: 'the news', k: tween(u, ne, ne + 0.3) }, { y: 1966, text: 'dies', k: tween(u, di, di + 0.3), color: v.VP.red }], { step: 1 });
    },
  },
  { // 48.30 "A priest's idea, named by its biggest doubter."
    start: 48.2, title: 'Idea and Name',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) { // the idea: a priest's
        const { k, W, v } = S, id = S.at('idea');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 500, 760, 720, { rot: -0.02, caption: "The idea: a priest's", print: { mode: 'color', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w * 0.32, h + 230, { ...LEMAITRE, s: 1.9, armF: [1.4, 0.4], mood: 'happy' }); c.save(); c.translate(w * 0.72, h * 0.42); k.galaxy(c, 0, 0, 90, S.t * 0.4); c.restore(); });
        v.headline(ctx, "A priest's *idea*", W / 2, 1010, 74, { at: id - 0.2, font: v.FONT.head });
      } },
      { at: 'named', trans: 'stack', draw(ctx, u, S) { // the name: its biggest doubter
        const { k, W, v } = S, do_ = S.at('doubter');
        v.board(ctx, 'slate');
        v.photo(ctx, W / 2, 500, 760, 720, { rot: 0.02, caption: 'The name: its doubter', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.32, h + 230, { ...HOYLE, s: 1.9, armF: [0.4, 0.4] }); c.save(); c.translate(w * 0.72, h * 0.95); k.microphone(c, 0, 0, 1.2, 1, S.t, 'BBC'); c.restore(); });
        v.headline(ctx, 'Its biggest *doubter*', W / 2, 1010, 70, { at: do_ - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 53.08 outro
    start: 52.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 300, h: 260, at: 0.6, enter: 'pop', border: 10 }, c => { c.fillStyle = '#0d1224'; c.fillRect(-130, -110, 260, 220); k.galaxy(c, 0, 0, 80, S.t * 0.4); });
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'boom', gain: 0.45 }, { t: 1.45, type: 'hit', gain: 0.4 }, { t: 3.3, type: 'stamp', gain: 0.45 },
  { t: 5.5, type: 'counter', gain: 0.4 }, { t: 7.1, type: 'pin', gain: 0.4 },
  { t: 8.6, type: 'pin', gain: 0.35 }, { t: 9.6, type: 'marker', gain: 0.3 }, { t: 10.6, type: 'marker', gain: 0.3 }, { t: 12.2, type: 'marker', gain: 0.4 },
  { t: 14.4, type: 'whoosh', gain: 0.35 }, { t: 17.8, type: 'reverse', gain: 0.3 }, { t: 18.3, type: 'sparkle', gain: 0.4 },
  { t: 20.0, type: 'pin', gain: 0.3 }, { t: 22.3, type: 'ding', gain: 0.4 }, { t: 24.5, type: 'buzzer', gain: 0.35 }, { t: 24.6, type: 'stamp', gain: 0.5 },
  { t: 26.4, type: 'counter', gain: 0.35 }, { t: 30.5, type: 'marker', gain: 0.4 },
  { t: 32.0, type: 'static', gain: 0.25 }, { t: 33.75, type: 'hit', gain: 0.35 },
  { t: 36.4, type: 'stamp', gain: 0.5 },
  { t: 38.2, type: 'counter', gain: 0.4 }, { t: 39.6, type: 'pin', gain: 0.35 }, { t: 41.2, type: 'static', gain: 0.3 },
  { t: 45.6, type: 'pin', gain: 0.35 }, { t: 47.0, type: 'gong', gain: 0.3 },
  { t: 50.3, type: 'marker', gain: 0.35 }, { t: 51.6, type: 'marker', gain: 0.4 },
  { t: 53.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 5.1, mood: 'intro' }, { from: 5.1, to: 19.4, mood: 'groove' }, { from: 19.4, to: 31.3, mood: 'tense' },
    { from: 31.3, to: 44.5, mood: 'drive' }, { from: 44.5, to: 48.2, mood: 'sad' }, { from: 48.2, to: 52.9, mood: 'triumph' }, { from: 52.9, to: 57.1, mood: 'end' },
  ],
};
