// "Before Dog Tags" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN short:
// same voice and word timings). The Union soldiers and the doughboys stay
// Ottoman miniatures; the evidence is on the Vox desk: the pinned paper note,
// the sutler's badge, the 1862 offer, General Orders No. 204, the disc next to a
// half dollar, the 1916 pair. The names on notes and tags are placeholders.
// Kept respectful: no bodies are shown.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in the American Civil War many soldiers pinned
// paper slips with their names to their coats before battle, and some bought
// metal ID badges from sutlers (camp merchants); in 1862 John Kennedy of New York
// proposed ID discs for every soldier and the War Department turned it down; on
// 20 December 1906 General Orders No. 204 ordered an aluminium disc the size of
// a half dollar, stamped with the soldier's details; in July 1916 a second disc
// was added — one stays with the body, one goes to the records (U.S. Army
// Quartermaster Museum; Arlington National Cemetery).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Before Dog Tags',
  slug: 'dog-tags-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.6,
  voice: 'voice.mp3',
  seed: 29,
  captionChars: 18,
  hook: { text: 'Soldiers made their *OWN*', label: 'DOG TAGS' },
  brandKit: '',
  outro: { at: 54.8 },
};

const BLUE = '#2a3a6a', SKINS = ['#f1d1a8', '#e2b48a', '#8a5a3c', '#f1d1a8', '#c68a5e', '#e8c49a'];
const UNION = i => ({ robe: BLUE, robeP: 'stripes', robePc: '#33447a', inner: '#6a7aa8', sash: '#2a2a2a', hat: 'kepi', skin: SKINS[i % 6], mustache: i % 2 === 0, beard: i % 3 === 1 ? 'short' : undefined });
const DOUGHBOY = i => ({ robe: '#8a7a4a', robeP: 'stripes', robePc: '#7c6e40', inner: '#b8a878', sash: '#5a4a2a', hat: 'campaignhat', skin: SKINS[(i + 2) % 6] });
const RED = '#b3261a', INK = '#1a1410';
const NYC = [-74.0, 40.71];

// a round aluminium ID disc with stamped lines, hole at the top
function disc(c, k, r, lines = ['NAME', 'RANK', 'CO. · REGT.'], k0 = 1) {
  k.circle(c, 0, 0, r, '#c9ced4', k.P.ink, 4); k.circle(c, 0, 0, r * 0.9, null, '#a9b0b8', 2);
  k.circle(c, 0, -r * 0.78, r * 0.08, '#2a2622', null);
  c.fillStyle = '#4a4e56'; c.font = `400 ${Math.round(r * 0.2)}px ArchivoBlack`; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((t, i) => { if (i / lines.length < k0) c.fillText(t, 0, -r * 0.25 + i * r * 0.32); });
}
// a pair of tags hanging on a bead chain
function tagPair(c, k, s, t = 0) {
  c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-160, -260); c.quadraticCurveTo(0, -60, 160, -260); c.setLineDash([4, 6]); k.stroke(c, '#8a8f96', 6); c.setLineDash([]);
  c.save(); c.translate(-40, -70); c.rotate(-0.15 + Math.sin(t * 2) * 0.04); disc(c, k, 80); c.restore();
  c.save(); c.translate(40, -40); c.rotate(0.18 + Math.sin(t * 2 + 1) * 0.04); disc(c, k, 80); c.restore();
  c.restore();
}
// a pinned paper slip with handwriting
function paperNote(c, k, w, h, lines) {
  c.fillStyle = '#f6efdc'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = '#c9b88a'; c.lineWidth = 2; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#2a2622'; c.font = `italic 400 ${Math.round(h / 4)}px Garamond`; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((t, i) => c.fillText(t, 0, -h * 0.12 + i * h * 0.32));
  k.circle(c, -w / 2 + 18, -h / 2 + 18, 7, '#c4371f', k.P.ink, 1.5);
}
function camp(c, k, P, W, t) {
  k.goldSky(c, -20, -20, W + 40, 1340, t);
  c.fillStyle = P.sage; c.fillRect(-20, 900, W + 40, 460);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) k.aTent(c, 60 + i * 150 + (r % 2) * 70, 960 + r * 90, 0.7 + r * 0.15, '#efe6d0');
}

export const scenes = [
  { // 0.02 "Before dog tags, soldiers had to make their own." — the hook montage
    start: 0, title: 'Before Dog Tags',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a pair of dog tags
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.cam(lerp(1.1, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 900);
        S.fx.rays(ctx, W / 2, 980, u, { color: '#e8ecf0', alpha: 0.12 });
        ctx.save(); ctx.translate(W / 2, 1100); tagPair(ctx, k, 2.2, S.t); ctx.restore();
      } },
      { at: 'tags', trans: 'flashcut', draw(ctx, u, S) { // archive film: Civil War soldiers
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { camp(c, k, P, w, S.t); for (let i = 0; i < 3; i++) k.figure(c, w * (0.25 + i * 0.25), h * 0.98, { ...UNION(i), s: 0.6 }); }, { tone: 'sepia', label: 'CIVIL WAR · 1860s' });
      } },
      { at: 'soldiers', trans: 'slam', draw(ctx, u, S) { // a paper note
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1000, { w: 640, h: 360, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => paperNote(c, k, 600, 320, ['Name', 'Company']));
      } },
      { at: 'make', trans: 'stack', draw(ctx, u, S) { // homemade
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 1000, { w: 640, h: 360, at: 0, border: 12, rot: 0.03 }, c => paperNote(c, k, 600, 320, ['Name', 'Company']));
        k.quill(ctx, 820, 900, 1.6);
        v.headline(ctx, 'HOMEMADE', W / 2, 680, 90, { at: 0.1 });
      } },
    ],
  },
  { // 3.94 "1860s, the American Civil War."
    start: 3.8, title: 'The Civil War · 1860s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1860s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 820, 1800, 1860, tween(u, yr - 0.1, yr + 0.6), { size: 230, suffix: 's', comma: false });
      } },
      { at: 'American', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, wa = S.at('War.');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-88, 38], span: 30, highlight: { 'United States of America': v.VP.hi } });
        v.headline(ctx, 'The Civil *War*', W / 2, 560, 90, { at: wa - 0.4 });
      } },
    ],
  },
  { // 7.96 "Before big battles, many soldiers pin paper notes with their names to their coats,"
    start: 7.8, title: 'Names on Paper',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, ba = S.at('battles');
        camp(ctx, k, P, W, S.t);
        for (let i = 0; i < 5; i++) k.figure(ctx, 140 + i * 200, 1260, { ...UNION(i), s: 1.05 });
        v.headline(ctx, 'Before big *battles*', W / 2, 560, 84, { at: ba - 0.4 });
      } },
      { at: 'pin', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, pa = S.at('paper'), co = S.at('coats');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 1280, { w: 440, h: 800, ox: 220, oy: 780, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...UNION(0), s: 2.1 }));
        v.cutout(ctx, 780, 760, { w: 420, h: 260, at: pa - 0.3, enter: 'slap', border: 10, rot: 0.05 }, c => paperNote(c, k, 380, 220, ['Name', 'Company']));
        v.arrow(ctx, 640, 860, 380, 900, tween(u, co - 0.3, co + 0.2), v.VP.red, 10, 0.3);
        v.label(ctx, 'PINNED TO THE COAT', 780, 1130, 640, 980, tween(u, co, co + 0.4), { mono: true, size: 28, color: v.VP.red });
      } },
    ],
  },
  { // 13.18 "so they can be identified if they don't come home."
    start: 13.0, title: 'If They Fall', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, id = S.at('identified'), ho = S.at('home.');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 900, { w: 640, h: 360, at: 0, border: 12, rot: -0.02 }, c => paperNote(c, k, 600, 320, ['Name', 'Company']));
      v.circle(ctx, W / 2, 880, 280, tween(u, id - 0.2, id + 0.3));
      v.headline(ctx, 'So they can be *identified*', W / 2, 520, 76, { at: id - 0.4, maxW: 920 });
      k.candle(ctx, W / 2, 1250, 1.2, S.t);
      ctx.save(); ctx.globalAlpha *= tween(u, ho - 0.3, ho + 0.3) * 0.25; ctx.fillStyle = '#1a1410'; ctx.fillRect(0, 0, W, 1400); ctx.restore();
    },
  },
  { // 16.36 "Some buy metal ID badges from camp merchants with their own money."
    start: 16.2, title: 'The Sutler’s Wagon',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, me = S.at('metal');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 900, { w: 460, h: 460, at: 0, enter: 'drop', border: 12 }, c => { c.save(); c.rotate(-0.1); k.poly(c, [[-160, -60], [160, -60], [180, 0], [160, 60], [-160, 60], [-180, 0]], '#c9a227', k.P.ink, 4); c.fillStyle = '#5a4a1a'; c.font = '400 40px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NAME · CO.', 0, 4); c.restore(); });
        v.label(ctx, 'METAL ID BADGE', W / 2, 520, W / 2, 680, tween(u, me, me + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'from', trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, mo = S.at('money');
        camp(ctx, k, P, W, S.t);
        k.figure(ctx, 330, 1260, { ...UNION(1), s: 1.3, armF: [1.6, 0.3] });
        k.figure(ctx, 740, 1260, { robe: '#7a4a2a', robeP: 'stripes', robePc: '#9a6a4a', inner: '#f7eed6', sash: '#c9a227', hat: 'bowler', hatColor: '#2a2622', skin: '#f1d1a8', s: 1.3, face: -1, armF: [1.4, 0.3], beard: 'short' });
        for (let i = 0; i < 3; i++) { const q = tween(u, mo - 0.6 + i * 0.15, mo + i * 0.15); if (q > 0 && q < 1) k.coin(ctx, lerp(400, 680, q), 820 - Math.sin(q * Math.PI) * 120, 26, S.t * 3 + i, '$'); }
        v.label(ctx, 'A CAMP MERCHANT (SUTLER)', W / 2, 560, 740, 700, tween(u, 0.2, 0.6), { mono: true, size: 28, color: v.VP.red });
        v.label(ctx, 'THEIR OWN MONEY', 330, 1130, 330, 1060, tween(u, mo, mo + 0.4), { mono: true, size: 26 });
      } },
    ],
  },
  { // 21.44 "In 1862, a New Yorker offers to make ID discs for every soldier."
    start: 21.3, title: 'An Offer · 1862',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, yr = S.at('1862'), ny = S.at('New');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-75, 41], span: 6, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: NYC, name: 'New York', k: tween(u, ny - 0.2, ny + 0.2), dy: -60 }] });
        v.counter(ctx, W / 2, 1060, 1860, 1862, tween(u, yr - 0.1, yr + 0.4), { size: 120, comma: false });
      } },
      { at: 'offers', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ev = S.at('every');
        v.board(ctx, 'cream');
        v.clipping(ctx, 380, 880, 560, 680, { kind: 'ledger', masthead: 'A Proposal', date: 'NEW YORK · 1862', headline: 'ID discs', headSize: 56, textSize: 26, lines: ['A disc for every', 'soldier in the army.'], hiLine: 0, hiK: tween(u, ev - 0.2, ev + 0.4), rot: -0.03, at: 0, enter: 'slap' });
        v.cutout(ctx, 820, 900, { w: 300, h: 300, at: 0.4, enter: 'pop', border: 10 }, c => disc(c, k, 120));
      } },
    ],
  },
  { // 27.04 "The War Department says no."
    start: 26.9, title: 'The War Department', trans: 'slam',
    draw(ctx, u, S) {
      const { k, W, v } = S, no = S.at('no.');
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 880, 760, 640, { kind: 'ledger', masthead: 'A Proposal', date: 'NEW YORK · 1862', headline: 'ID discs for\nevery soldier', headSize: 64, textSize: 30, lines: [], rot: 0.02, at: 0, enter: 'slap' });
      k.stamp(ctx, 'REJECTED', W / 2, 960, 100, tween(u, no - 0.1, no + 0.2), -0.15, v.VP.red);
      v.label(ctx, 'THE WAR DEPARTMENT', W / 2, 500, W / 2, 560, tween(u, 0.1, 0.5), { mono: true, size: 32, color: v.VP.red });
    },
  },
  { // 29.70 "Finally, in 1906, the U.S. Army orders an aluminum disc"
    start: 29.6, title: 'General Orders No. 204',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1906');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 1060, 880, 1860, 1910, tween(u, 0, 0.5), [{ y: 1862, text: 'rejected', k: tween(u, 0.1, 0.3) }, { y: 1906, text: 'ordered', k: tween(u, yr - 0.1, yr + 0.3), color: v.VP.red }], { step: 10 });
        v.counter(ctx, W / 2, 700, 1862, 1906, tween(u, yr - 0.4, yr + 0.4), { size: 200, comma: false, label: 'finally' });
      } },
      { at: 'U.S.', trans: 'stack', source: 'General Orders No. 204, 20 Dec 1906', draw(ctx, u, S) {
        const { k, W, v } = S, al = S.at('aluminum');
        v.board(ctx, 'cream');
        v.clipping(ctx, 400, 860, 600, 700, { kind: 'ledger', masthead: 'U.S. Army', date: '20 DEC 1906', headline: 'General\nOrders\nNo. 204', headSize: 56, textSize: 26, lines: ['An aluminum disc for', 'every soldier.'], hiLine: 0, hiK: tween(u, al - 0.2, al + 0.4), rot: -0.02, at: 0, enter: 'slap' });
        v.cutout(ctx, 830, 900, { w: 300, h: 300, at: al - 0.3, enter: 'pop', border: 10 }, c => disc(c, k, 120));
      } },
    ],
  },
  { // 34.26 "about the size of a half dollar stamped with each soldier's details."
    start: 34.2, title: 'Half a Dollar Wide',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, ha = S.at('half');
        v.board(ctx, 'grid');
        v.cutout(ctx, 330, 880, { w: 380, h: 380, at: 0, enter: 'slap', border: 10 }, c => disc(c, k, 160));
        v.cutout(ctx, 760, 880, { w: 380, h: 380, at: ha - 0.3, enter: 'slap', border: 10 }, c => { k.coin(c, 0, 0, 160, 0, '50¢'); });
        ctx.save(); ctx.font = '400 90px ArchivoBlack'; ctx.textAlign = 'center'; ctx.fillStyle = v.VP.red; ctx.globalAlpha *= tween(u, ha, ha + 0.3); ctx.fillText('=', 545, 910); ctx.restore();
        v.label(ctx, 'HALF DOLLAR SIZE', W / 2, 1130, W / 2, 1060, tween(u, ha + 0.2, ha + 0.6), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'stamped', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, de = S.at('details');
        v.board(ctx, 'slate');
        ctx.save(); ctx.translate(W / 2, 880); disc(ctx, k, 300, ['NAME', 'RANK', 'CO. · REGT.'], tween(u, 0.1, de + 0.3) * 1.01); ctx.restore();
        if (u < de + 0.3) { const y = 880 - 300 + tween(u, 0, de + 0.3) * 600; k.rect(ctx, W / 2 - 50, y - 120, 100, 120, '#6a6e76', k.P.ink, 3); }
        v.headline(ctx, "Each soldier's *details*", W / 2, 470, 72, { at: de - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 39.44 "In 1916, they add a second tag."
    start: 39.2, title: 'A Second Tag · 1916', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1916'), se = S.at('second');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 560, 1906, 1916, tween(u, yr - 0.1, yr + 0.5), { size: 160, comma: false });
      v.cutout(ctx, 360, 1000, { w: 340, h: 340, at: 0, border: 10 }, c => disc(c, k, 140));
      v.cutout(ctx, 720, 1000, { w: 340, h: 340, at: se - 0.3, enter: 'pop', border: 10 }, c => disc(c, k, 140));
      v.label(ctx, '+1 TAG', 720, 1130, 720, 1060, tween(u, se, se + 0.4), { mono: true, size: 32, color: v.VP.red });
    },
  },
  { // 42.60 "One stays with the soldier, one goes to the records."
    start: 42.5, title: 'One Stays, One Goes', trans: 'whip',
    draw(ctx, u, S) {
      const { k, v } = S, go = S.at('goes');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0.05, label: 'STAYS WITH THE SOLDIER', draw: (c, w, h) => { c.fillStyle = '#d8d0b0'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.3, h - 6, { ...DOUGHBOY(0), s: 1.1 }); c.save(); c.translate(w * 0.68, h * 0.5); disc(c, k, 90); c.restore(); } },
        { at: go - 0.3, label: 'GOES TO THE RECORDS', draw: (c, w, h) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(40, 70 + i * 50); c.lineTo(w - 40, 70 + i * 50); k.stroke(c, '#9aa8c0', 2); } c.save(); c.translate(w * 0.7, h * 0.5); disc(c, k, 90); c.restore(); } },
      ], { gap: 22, area: [0, 440, 1080, 860] });
    },
  },
  { // 46.46 "A homemade paper note became a tradition every soldier wears."
    start: 46.3, title: 'A Tradition',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, be = S.at('became');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 300, 880, { w: 420, h: 260, at: 0, enter: 'slap', border: 10, rot: -0.05 }, c => paperNote(c, k, 380, 220, ['Name', 'Company']));
        v.arrow(ctx, 520, 880, 640, 880, tween(u, be - 0.3, be + 0.2), v.VP.red, 10, -0.2);
        v.cutout(ctx, 820, 900, { w: 340, h: 400, at: be - 0.1, enter: 'pop', border: 10 }, c => { c.translate(0, 180); tagPair(c, k, 0.9, S.t); });
        v.label(ctx, '1860s', 300, 560, 300, 740, tween(u, 0.2, 0.5), { mono: true, size: 30 });
        v.label(ctx, 'TODAY', 820, 560, 820, 690, tween(u, be, be + 0.4), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'tradition', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, we = S.at('wears');
        v.board(ctx, 'slate');
        S.cam(lerp(1.0, 1.08, tween(u, 0, 3)), W / 2, 900);
        S.fx.rays(ctx, W / 2, 900, u, { color: '#e8ecf0', alpha: 0.12 });
        ctx.save(); ctx.translate(W / 2, 1080); tagPair(ctx, k, 2.0, S.t); ctx.restore();
        v.headline(ctx, 'Every soldier *wears*', W / 2, 520, 84, { at: we - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 52.28 outro
    start: 52.1, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1110, { w: 300, h: 260, at: 0.6, enter: 'pop', border: 10 }, c => { c.translate(0, 70); tagPair(c, k, 0.62, S.t); });
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'clank', gain: 0.35 }, { t: 0.7, type: 'shutter', gain: 0.35 }, { t: 1.7, type: 'slam', gain: 0.35 }, { t: 2.3, type: 'pen', gain: 0.35 },
  { t: 4.0, type: 'counter', gain: 0.35 }, { t: 5.6, type: 'pin', gain: 0.35 }, { t: 6.4, type: 'cannon', gain: 0.25 },
  { t: 8.4, type: 'footsteps', gain: 0.3 }, { t: 9.9, type: 'pin', gain: 0.4 }, { t: 12.1, type: 'marker', gain: 0.35 },
  { t: 13.7, type: 'marker', gain: 0.35 },
  { t: 16.9, type: 'clank', gain: 0.35 }, { t: 19.9, type: 'coins', gain: 0.4 },
  { t: 21.6, type: 'counter', gain: 0.3 }, { t: 23.1, type: 'pin', gain: 0.3 }, { t: 24.7, type: 'paper', gain: 0.35 },
  { t: 28.3, type: 'stamp', gain: 0.55 },
  { t: 30.5, type: 'counter', gain: 0.35 }, { t: 32.5, type: 'paper', gain: 0.35 }, { t: 33.9, type: 'pop', gain: 0.35 },
  { t: 35.5, type: 'coins', gain: 0.35 }, { t: 36.2, type: 'hit', gain: 0.35 }, { t: 36.9, type: 'hit', gain: 0.35 }, { t: 37.5, type: 'hit', gain: 0.35 },
  { t: 39.5, type: 'counter', gain: 0.3 }, { t: 41.2, type: 'pop', gain: 0.4 }, { t: 41.3, type: 'clank', gain: 0.3 },
  { t: 42.7, type: 'swish', gain: 0.3 }, { t: 44.6, type: 'swish', gain: 0.3 },
  { t: 48.1, type: 'whoosh', gain: 0.3 }, { t: 49.0, type: 'clank', gain: 0.35 }, { t: 50.5, type: 'sparkle', gain: 0.35 },
  { t: 52.4, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 3.8, mood: 'intro' }, { from: 3.8, to: 16.2, mood: 'tense' }, { from: 16.2, to: 29.6, mood: 'groove' },
    { from: 29.6, to: 46.3, mood: 'drive' }, { from: 46.3, to: 52.1, mood: 'triumph' }, { from: 52.1, to: 56.6, mood: 'end' },
  ],
};
