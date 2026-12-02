// "The Unfair Origin of Monopoly" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Lizzie Magie, Charles Darrow and
// the players stay Ottoman miniatures; the evidence is on the Vox desk: her 1904
// patent, the board (drawn generic, never the brand's design), homemade copies,
// the Atlantic City map and street signs, the royalties, the $500 cheque, the
// 1970s court case. u = seconds since the scene started; S.at('word') = when it's said.
//
// Facts used on screen (checked): Elizabeth "Lizzie" Magie was granted US patent
// 748,626 for The Landlord's Game on 5 January 1904, to show the harm of
// land monopolies; players made homemade copies for decades, and Atlantic City
// players added local street names; in 1935 Charles Darrow sold his version to
// Parker Brothers, was credited as inventor and became a millionaire from
// royalties; Parker Brothers bought Magie's patent for $500; the story came out
// in the 1970s during the "Anti-Monopoly" trademark case (Mary Pilon, The
// Monopolists; Smithsonian Magazine).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Unfair Origin of Monopoly',
  slug: 'monopoly-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 55.0,
  voice: 'voice.mp3',
  seed: 71,
  captionChars: 18,
  hook: { text: 'Invented to show it was *UNFAIR*', label: 'MONOPOLY' },
  brandKit: '',
  outro: { at: 53.2 },
};

const LIZZIE = { robe: '#2f7f7a', robeP: 'dots', robePc: '#4f9f9a', inner: '#f7eed6', sash: '#ecd57a', hat: 'longhair', hair: '#5a3a2a', skin: '#f1d1a8' };
const DARROW = { robe: '#3a3f55', robeP: 'stripes', robePc: '#4c5270', inner: '#f7eed6', sash: '#c4371f', hat: 'bowler', hatColor: '#3a2a1a', skin: '#f1d1a8', mustache: true };
const PLAYERS = [
  { robe: '#c4371f', robeP: 'dots', robePc: '#e05a40', inner: '#f7eed6', hat: 'cap', hatColor: '#20408f', skin: '#c68a5e' },
  { robe: '#d6973a', robeP: 'stripes', robePc: '#e9be6e', inner: '#f7eed6', hat: 'bowler', hatColor: '#2a1c12', skin: '#f1d1a8' },
  { robe: '#a99ac6', robeP: 'dots', robePc: '#c9bede', inner: '#f7eed6', hat: 'longhair', hair: '#2a1c12', skin: '#8a5a3c' },
  { robe: '#3d8458', robeP: 'stripes', robePc: '#5aa478', inner: '#f7eed6', hat: 'cap', hatColor: '#c4371f', skin: '#e2b48a' },
];
const TOKENS = ['#c4371f', '#20408f', '#3d8458', '#c9a227'];
const ATLANTIC = [-74.42, 39.36];

// a street sign cut-out
function sign(c, text, col) {
  c.fillStyle = col; c.fillRect(-200, -46, 400, 92); c.strokeStyle = '#fbf7ec'; c.lineWidth = 5; c.strokeRect(-190, -36, 380, 72);
  c.fillStyle = '#fbf7ec'; c.font = '400 40px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 4);
}
// a bank cheque
function cheque(c, k, amount, to) {
  c.fillStyle = '#e8efe0'; c.fillRect(-330, -150, 660, 300); c.strokeStyle = '#7a9a7a'; c.lineWidth = 3; c.strokeRect(-316, -136, 632, 272);
  c.fillStyle = '#2a2622'; c.font = '400 26px Garamond'; c.textAlign = 'left'; c.fillText('PAY TO', -290, -70); c.fillText(to, -170, -70);
  c.font = '400 64px ArchivoBlack'; c.textAlign = 'right'; c.fillText(amount, 290, 40);
  c.beginPath(); c.moveTo(-290, 100); c.lineTo(60, 100); k.stroke(c, '#7a9a7a', 2);
}

export const scenes = [
  { // 0.02 "Monopoly was invented to show how unfair monopolies are." — the hook montage
    start: 0, title: 'A Game With a Lesson',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the board
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.cam(lerp(1.1, 1.0, tween(u, 0, 0.6, ease.outCubic)), W / 2, 960);
        ctx.save(); ctx.translate(W / 2, 1010); ctx.rotate(-0.08 + u * 0.05); k.gameBoard(ctx, 0, 0, 640, { houses: 0.6, tokens: TOKENS.map((color, i) => ({ pos: i * 5 + u * 3, color })) }); ctx.restore();
      } },
      { at: 'invented', trans: 'flashcut', draw(ctx, u, S) { // archive film: a family game night
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); PLAYERS.slice(0, 3).forEach((p, i) => k.figure(c, w * (0.2 + i * 0.3), h * 0.84, { ...p, s: 0.45, armF: [1.2, 0.4], mood: 'happy' })); k.rect(c, w * 0.06, h * 0.84, w * 0.88, 34, '#8b5a33', k.P.ink, 3); k.gameBoard(c, w / 2, h * 0.8, 240, { houses: 0.3 }); }, { tone: 'sepia', label: 'GAME NIGHT · 1900s' });
      } },
      { at: 'show', trans: 'slam', draw(ctx, u, S) { // one player owns the board
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        k.gameBoard(ctx, W / 2, 1000, 560, { houses: tween(u, 0, 0.6) });
        v.label(ctx, 'ONE OWNER', W / 2, 1040, W / 2 + 230, 1300, tween(u, 0.1, 0.4), { mono: true, size: 34, color: v.VP.red });
      } },
      { at: 'unfair', trans: 'stack', draw(ctx, u, S) { // UNFAIR
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        k.balance(ctx, W / 2, 1240, 2.4, -0.4 * tween(u, 0, 0.5, ease.outBack));
        k.coinStack(ctx, W / 2 - 230, 920 + 60 * tween(u, 0, 0.5), 60, 9);
        k.stamp(ctx, 'UNFAIR', W / 2, 620, 110, tween(u, 0.3, 0.6), -0.12, v.VP.red);
      } },
    ],
  },
  { // 5.50 "1904."
    start: 4.6, title: 'The Year 1904', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1904');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 780, 1890, 1904, tween(u, yr - 0.4, yr + 0.4), { size: 230, comma: false });
      v.underline(ctx, W / 2 - 260, 900, 520, tween(u, yr + 0.3, yr + 0.8));
    },
  },
  { // 6.60 "Lizzie Magie patents a board game called The Landlord's Game."
    start: 6.4, title: "The Landlord's Game",
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 880, 620, 740, { rot: -0.02, caption: 'Lizzie Magie', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LIZZIE, s: 2.5, armF: [1.0, 0.3] }); });
      } },
      { at: 'patents', trans: 'slam', source: 'US Patent 748,626 (5 Jan 1904)', draw(ctx, u, S) {
        const { k, W, v } = S, la = S.at("Landlord's");
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 880, 800, 760, { kind: 'ledger', masthead: 'United States Patent Office', date: 'No. 748,626 · 1904', headline: 'Game\nBoard', headSize: 70, textSize: 32, lines: ['Inventor: Lizzie J. Magie', "The Landlord's Game"], hiLine: 1, hiK: tween(u, la - 0.1, la + 0.5), rot: -0.02, at: 0, enter: 'slap' });
        v.cutout(ctx, 820, 560, { w: 260, h: 260, at: 0.5, enter: 'pop', border: 8, rot: 0.08 }, c => k.gameBoard(c, 0, 0, 220, {}));
      } },
    ],
  },
  { // 10.86 "Players buy property, charge rent, and watch others go broke."
    start: 10.6, title: 'Buy, Charge Rent, Go Broke',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, bu = S.at('buy');
        v.board(ctx, 'cork');
        k.gameBoard(ctx, W / 2, 880, 760, { houses: tween(u, bu, bu + 1.2), tokens: TOKENS.map((color, i) => ({ pos: i * 9 + u * 4, color })) });
        v.label(ctx, 'BUY PROPERTY', W / 2, 470, W / 2, 560, tween(u, bu, bu + 0.4), { mono: true, size: 34, color: v.VP.red });
      } },
      { at: 'charge', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, re = S.at('rent');
        v.board(ctx, 'grid');
        v.cutout(ctx, 250, 1240, { w: 300, h: 600, ox: 150, oy: 580, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...PLAYERS[1], s: 1.6, armF: [1.6, 0.3], mood: 'happy' }));
        v.cutout(ctx, 830, 1240, { w: 300, h: 600, ox: 150, oy: 580, at: 0.1, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...PLAYERS[0], s: 1.6, face: -1, armF: [0.4, 1.4], mood: 'sad' }));
        for (let i = 0; i < 5; i++) { const q = tween(u, re + i * 0.15, re + 0.6 + i * 0.15); if (q > 0 && q < 1) k.coin(ctx, lerp(760, 320, q), 800 - Math.sin(q * Math.PI) * 220, 34, S.t * 3 + i, '$'); }
        v.headline(ctx, 'Charge *rent*', W / 2, 520, 90, { at: re - 0.3 });
      } },
      { at: 'watch', trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, br = S.at('broke');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1260, { w: 420, h: 760, ox: 210, oy: 740, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...PLAYERS[0], s: 2.0, armF: [0.2, 0.2], mood: 'sad' }));
        k.stamp(ctx, 'BROKE', W / 2, 560, 110, tween(u, br, br + 0.3), -0.1, v.VP.red);
      } },
    ],
  },
  { // 15.20 "She wanted people to see how unfair that is."
    start: 15.0, title: 'The Lesson', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, un = S.at('unfair');
      v.board(ctx, 'cream');
      v.cutout(ctx, 330, 1260, { w: 440, h: 800, ox: 220, oy: 780, at: 0, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...LIZZIE, s: 2.1, armF: [2.0, 0.3] }));
      v.cutout(ctx, 790, 860, { w: 420, h: 300, at: 0.4, enter: 'pop', border: 10 }, c => k.coinStack(c, 0, 110, 90, 10));
      v.label(ctx, 'LAND MONOPOLY', 790, 1130, 790, 1020, tween(u, 0.8, 1.2), { mono: true, size: 30 });
      v.headline(ctx, 'See how *unfair* it is', W / 2, 520, 82, { at: un - 0.3 });
    },
  },
  { // 18.28 "For years, people make their own homemade copies."
    start: 18.1, title: 'Homemade Copies', trans: 'stack',
    draw(ctx, u, S) {
      const { k, v } = S, ho = S.at('homemade');
      v.board(ctx, 'cork');
      v.split(ctx, [['#e8dcc0', -0.04, 0.05], ['#cfe0d0', 0.05, ho - 0.6], ['#ead0c0', -0.02, ho - 0.2]].map(([col, rot, at], i) => ({ at, label: i === 2 ? 'HOMEMADE' : '', draw: (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(rot); k.gameBoard(c, 0, 0, Math.min(w, h) * 0.86, { houses: 0.2 * i }); c.restore(); } })), { cols: true, gap: 16, area: [0, 520, 1080, 620] });
      v.headline(ctx, 'Homemade *copies*', 540, 480, 82, { at: ho - 0.3 });
    },
  },
  { // 21.54 "Players in Atlantic City add their own street names."
    start: 21.4, title: 'Atlantic City',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ac = S.at('Atlantic');
        S.cam(lerp(1.15, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-74.6, 39.8], span: 3, detail: '10m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: ATLANTIC, name: 'Atlantic City', k: tween(u, ac - 0.2, ac + 0.2), dy: -60 }] });
      } },
      { at: 'street', trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'grid');
        [['BOARDWALK', '#20408f'], ['PARK PLACE', '#3d6b4f'], ['ATLANTIC AVE', '#c4371f']].forEach(([t, col], i) => v.cutout(ctx, W / 2 + (i - 1) * 40, 640 + i * 200, { w: 440, h: 130, at: i * 0.18, enter: 'slap', border: 8, rot: (i - 1) * 0.04 }, c => sign(c, t, col)));
        v.label(ctx, 'REAL LOCAL STREETS', W / 2, 1130, W / 2, 1060, tween(u, 0.6, 1.0), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 24.86 "Then, in the 1930s, a man named Charles Darrow sells a version to Parker Brothers."
    start: 24.7, title: 'Charles Darrow · 1930s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1930s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 780, 1904, 1930, tween(u, yr - 0.3, yr + 0.5), { size: 200, suffix: 's', comma: false });
      } },
      { at: 'man', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 880, 620, 740, { rot: 0.02, caption: 'Charles Darrow', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...DARROW, s: 2.5, armF: [0.8, 0.3] }); });
      } },
      { at: 'sells', trans: 'whip', source: 'Parker Brothers, 1935', draw(ctx, u, S) {
        const { k, W, v } = S, pb = S.at('Parker');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 250, 1240, { w: 340, h: 640, ox: 170, oy: 620, at: 0, border: 10 }, c => k.figure(c, 0, 0, { ...DARROW, s: 1.7, armF: [1.8, 0.3] }));
        v.cutout(ctx, 790, 900, { w: 400, h: 400, at: pb - 0.3, enter: 'pop', border: 12 }, c => { k.rect(c, -170, -120, 340, 240, '#c4371f', k.P.ink, 4); c.fillStyle = '#fbf7ec'; c.font = '400 38px ArchivoBlack'; c.textAlign = 'center'; c.fillText('PARKER', 0, -10); c.fillText('BROTHERS', 0, 40); });
        v.arrow(ctx, 380, 820, 580, 860, tween(u, 0.2, 0.6), v.VP.red, 10, -0.3);
        v.label(ctx, 'SOLD · 1935', W / 2, 520, W / 2, 600, tween(u, 0.3, 0.7), { mono: true, size: 34, color: v.VP.red });
      } },
    ],
  },
  { // 30.42 "He's credited as the inventor. Royalties make him a millionaire."
    start: 30.3, title: 'The Credited Inventor',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S, cr = S.at('credited');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 800, 720, { kind: 'news', masthead: 'The Daily Paper', date: '1930s', headline: 'The Man Who\nInvented a\nBoard Game', headSize: 64, textSize: 30, lines: ['Charles Darrow, inventor.'], hiLine: 0, hiK: tween(u, cr, cr + 0.6), rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'Royalties', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, mi = S.at('millionaire');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 5; i++) k.coinStack(ctx, 200 + i * 170, 1240, 70, Math.round(14 * tween(u, i * 0.1, mi + 0.3)));
        v.counter(ctx, W / 2, 560, 0, 1000000, tween(u, 0.1, mi + 0.3), { size: 120, prefix: '$', comma: true, label: 'a millionaire' });
      } },
    ],
  },
  { // 35.42 "Lizzie? Parker Brothers buys her patent for $500."
    start: 35.2, title: 'And Lizzie?',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        v.photo(ctx, W / 2, 880, 620, 740, { rot: -0.03, caption: 'Lizzie?', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LIZZIE, s: 2.5, armF: [0.3, 0.3], mood: 'sad' }); });
      } },
      { at: 'Parker', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, fi = S.at(/^\$500/);
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 720, h: 360, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => cheque(c, k, '$500', 'Lizzie J. Magie'));
        v.counter(ctx, W / 2, 540, 0, 500, tween(u, fi - 0.3, fi + 0.3), { size: 150, prefix: '$', comma: false, label: 'for her patent' });
        v.circle(ctx, W / 2 + 160, 920, 150, tween(u, fi + 0.2, fi + 0.6));
      } },
    ],
  },
  { // 40.12 "The truth only comes out in the 1970s during a court fight over another board game."
    start: 39.9, title: 'The Truth · 1970s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1970s');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 960, 880, 1900, 1980, tween(u, 0, 0.5), [{ y: 1904, text: 'patent', k: tween(u, 0.2, 0.4) }, { y: 1935, text: 'sold', k: tween(u, 0.4, 0.6) }, { y: 1974, text: 'the truth', k: tween(u, yr - 0.2, yr + 0.2), color: v.VP.red }], { step: 10 });
        v.headline(ctx, 'The *truth* comes out', W / 2, 560, 80, { at: 0.3 });
      } },
      { at: 'court', trans: 'slam', source: 'Anti-Monopoly, Inc. case, 1970s', draw(ctx, u, S) {
        const { k, W, v } = S, ga = S.at('game.');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 820, 780, 620, { kind: 'news', masthead: 'Court Report', date: '1970s', headline: 'Who Really\nInvented It?', headSize: 70, textSize: 30, lines: ['A fight over another', 'board game.'], hiLine: 0, hiK: tween(u, ga - 0.6, ga), rot: 0.02, at: 0, enter: 'slap' });
        k.gavel(ctx, 820, 1180, 2.0, tween(u, 0.3, 0.6, ease.inCubic));
      } },
    ],
  },
  { // 45.70 "A game about unfairness with an unfair origin story."
    start: 45.5, title: 'An Unfair Origin',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S, un = S.at('unfairness');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A GAME ABOUT UNFAIRNESS', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.gameBoard(c, w / 2, h / 2, h * 0.86, { houses: 0.7 }); } },
          { at: un + 0.6, label: 'AN UNFAIR ORIGIN', draw: (c, w, h) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.28, h - 10, { ...LIZZIE, s: 1.2, mood: 'sad' }); k.figure(c, w * 0.72, h - 10, { ...DARROW, s: 1.2, mood: 'happy', armF: [2.2, 0.3] }); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: /^unfair$/, trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, or = S.at('origin');
        v.board(ctx, 'kraft');
        k.balance(ctx, W / 2, 1240, 2.4, -0.4);
        k.coinStack(ctx, W / 2 - 230, 980, 60, 12);
        v.label(ctx, 'DARROW: MILLIONS', W / 2 - 230, 560, W / 2 - 230, 700, tween(u, 0.1, 0.4), { mono: true, size: 28 });
        k.coin(ctx, W / 2 + 230, 820, 40, S.t * 2, '$');
        v.label(ctx, 'MAGIE: $500', W / 2 + 230, 520, W / 2 + 230, 760, tween(u, 0.3, 0.6), { mono: true, size: 28, color: v.VP.red });
        k.stamp(ctx, 'UNFAIR', W / 2, 1100, 80, tween(u, or, or + 0.3), -0.1, v.VP.red);
      } },
    ],
  },
  { // 50.98 outro
    start: 50.8, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 280, h: 280, at: 0.6, enter: 'pop', border: 10 }, c => k.gameBoard(c, 0, 0, 240, { houses: 0.4 }));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'click', gain: 0.35 }, { t: 0.7, type: 'shutter', gain: 0.35 }, { t: 1.8, type: 'slam', gain: 0.35 }, { t: 2.5, type: 'coins', gain: 0.35 }, { t: 2.8, type: 'stamp', gain: 0.5 },
  { t: 5.3, type: 'counter', gain: 0.35 },
  { t: 6.6, type: 'shutter', gain: 0.3 }, { t: 7.2, type: 'stamp', gain: 0.4 }, { t: 9.1, type: 'marker', gain: 0.4 },
  { t: 11.2, type: 'click', gain: 0.35 }, { t: 11.6, type: 'click', gain: 0.3 }, { t: 12.6, type: 'coins', gain: 0.4 }, { t: 14.1, type: 'stamp', gain: 0.5 },
  { t: 16.5, type: 'marker', gain: 0.35 },
  { t: 18.4, type: 'paper', gain: 0.35 }, { t: 19.0, type: 'paper', gain: 0.3 }, { t: 19.9, type: 'pen', gain: 0.35 },
  { t: 22.0, type: 'pin', gain: 0.35 }, { t: 23.4, type: 'slam', gain: 0.3 }, { t: 23.6, type: 'slam', gain: 0.25 },
  { t: 25.5, type: 'counter', gain: 0.35 }, { t: 26.6, type: 'shutter', gain: 0.3 }, { t: 28.1, type: 'swish', gain: 0.35 }, { t: 29.2, type: 'pop', gain: 0.35 },
  { t: 30.8, type: 'marker', gain: 0.4 }, { t: 33.0, type: 'coins', gain: 0.4 }, { t: 34.0, type: 'ding', gain: 0.45 },
  { t: 35.4, type: 'flop', gain: 0.35 }, { t: 36.6, type: 'pen', gain: 0.35 }, { t: 38.4, type: 'counter', gain: 0.35 },
  { t: 40.4, type: 'tick', gain: 0.3 }, { t: 41.6, type: 'pin', gain: 0.35 }, { t: 43.4, type: 'knock', gain: 0.5 },
  { t: 45.8, type: 'swish', gain: 0.3 }, { t: 48.4, type: 'clank', gain: 0.35 }, { t: 49.1, type: 'stamp', gain: 0.5 },
  { t: 51.1, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'A', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 4.6, mood: 'intro' }, { from: 4.6, to: 24.7, mood: 'groove' }, { from: 24.7, to: 35.2, mood: 'tense' },
    { from: 35.2, to: 39.9, mood: 'sad' }, { from: 39.9, to: 50.8, mood: 'tense' }, { from: 50.8, to: 55, mood: 'end' },
  ],
};
