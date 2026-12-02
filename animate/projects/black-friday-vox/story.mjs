// "Where Black Friday Got Its Name" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). The shoppers, police officers
// and store owners stay Ottoman miniatures; the evidence is on the Vox desk: the
// red-and-black ledger, the map of Philadelphia, the day-after calendar, the
// Army–Navy football, the traffic jam, the "Big Friday" sign, the 1980s story.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Philadelphia police called the day after
// Thanksgiving "Black Friday" by the early 1960s, because of crowds of shoppers
// and traffic on the weekend of the Army–Navy football game (then played in
// Philadelphia), which meant long shifts; merchants tried to rename it "Big
// Friday" in 1961 and it didn't catch on; the "red ink to black ink" profit
// story spread in the 1980s (Philadelphia Inquirer; American Dialect Society;
// Bonnie Taylor-Blake; Smithsonian Magazine).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Where Black Friday Got Its Name',
  slug: 'black-friday-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 54.0,
  voice: 'voice.mp3',
  seed: 83,
  captionChars: 18,
  hook: { text: "The name isn't about *PROFIT*", label: 'BLACK FRIDAY' },
  brandKit: '',
  outro: { at: 52.2 },
};

const INK = '#1a1410', RED = '#b3261a';
const SKINS = ['#f1d1a8', '#8a5a3c', '#c68a5e', '#e2b48a', '#a86c45', '#f1d1a8'];
const COP = { badge: true, robe: '#1f2f5a', robeP: 'dots', robePc: '#2c3f72', inner: '#cfd8e8', sash: '#ecd57a', hat: 'cap', hatColor: '#1f2f5a', mustache: true, skin: '#e2b48a' };
const OWNER = { robe: '#5a2e4a', robeP: 'stripes', robePc: '#7a4e6a', inner: '#f7eed6', sash: '#ecd57a', hat: 'bowler', hatColor: '#2a2622', skin: '#f1d1a8', mustache: true };
const PHILLY = [-75.16, 39.95];

// a page of accounts: black = 0 all red ink … 1 all black ink
function ledgerPage(c, w, h, black) {
  c.fillStyle = '#f6eed8'; c.fillRect(-w / 2, -h / 2, w, h);
  const lh = 56, rows = Math.floor(h / lh) - 1, R = rng(4);
  c.strokeStyle = 'rgba(70,90,120,0.3)'; c.lineWidth = 1; for (let y = -h / 2 + lh; y < h / 2; y += lh) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
  c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.moveTo(w * 0.12, -h / 2); c.lineTo(w * 0.12, h / 2); c.stroke();
  for (let r = 0; r < rows; r++) {
    const val = Math.floor(100 + R() * 900), isBlack = r / rows < black, y = -h / 2 + (r + 0.75) * lh;
    c.strokeStyle = 'rgba(26,20,16,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 24, y); c.lineTo(-w / 2 + 24 + w * (0.2 + R() * 0.25), y); c.stroke();
    c.font = '700 36px Garamond'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = isBlack ? INK : RED; c.fillText((isBlack ? '+' : '−') + val, w / 2 - 20, y);
  }
}
function storefront(c, k, P, x, base, w, color, sign) {
  k.rect(c, x - w / 2, base - 300, w, 300, color, P.ink, 2.5);
  k.canopy(c, x, base - 190, w + 20, 50, P.verm, 0);
  k.rect(c, x - w / 2 + 20, base - 130, w - 40, 110, '#ffe8a8', P.ink, 2);
  k.rect(c, x - w / 2 + 10, base - 290, w - 20, 50, INK, P.ink, 1.5);
  c.fillStyle = '#f6eed8'; c.font = '400 24px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sign, x, base - 264);
}
function shopper(c, k, P, x, y, i, s, t) {
  k.figure(c, x, y, { robe: [P.verm, P.lapis, P.green, P.ochre, P.lav, P.turq][i % 6], robeP: 'dots', inner: '#f7eed6', hat: ['shorthair', 'longhair', 'cap', 'bowler', 'longhair', 'cap'][i % 6], hair: ['#2a1c12', '#6a4a2a', '#2a1c12'][i % 3], hatColor: P.lapis, skin: SKINS[i % 6], s, armF: [0.6, 1.2], bob: Math.sin(t * 8 + i) * 5 });
}
// a generic leather football with laces
function football(c, k, s = 1) {
  c.save(); c.scale(s, s);
  k.ellipse(c, 0, 0, 170, 100, 0, '#8b4a2a', k.P.ink, 5);
  for (const x of [-120, 120]) { c.beginPath(); c.moveTo(x, -60); c.quadraticCurveTo(x * 1.05, 0, x, 60); k.stroke(c, '#fbf7ec', 8); }
  c.beginPath(); c.moveTo(-50, -10); c.lineTo(50, -10); k.stroke(c, '#fbf7ec', 7);
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 20, -26); c.lineTo(i * 20, 6); k.stroke(c, '#fbf7ec', 6); }
  c.restore();
}
function clockFace(c, k, r, ang) {
  const P = k.P; k.circle(c, 0, 0, r, '#fbf7ec', P.ink, 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82); c.lineTo(Math.sin(a) * r * 0.94, -Math.cos(a) * r * 0.94); k.stroke(c, P.ink, 4); }
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ang / 12) * r * 0.5, -Math.cos(ang / 12) * r * 0.5); k.stroke(c, P.ink, 10);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ang) * r * 0.78, -Math.cos(ang) * r * 0.78); k.stroke(c, RED, 6);
  k.circle(c, 0, 0, 10, RED, P.ink, 2);
}
function bigSign(c, text, col, w = 640) {
  c.fillStyle = col; c.fillRect(-w / 2, -70, w, 140); c.strokeStyle = '#fbf7ec'; c.lineWidth = 6; c.strokeRect(-w / 2 + 12, -58, w - 24, 116);
  c.fillStyle = '#fbf7ec'; c.font = `400 ${Math.min(64, Math.round(w / 9))}px ArchivoBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 6);
}

export const scenes = [
  { // 0.00 "You've heard Black Friday means stores finally make a profit." — the hook montage
    start: 0, title: 'The Story You Heard',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the sign
        const { k, P, W, v } = S;
        v.board(ctx, 'slate');
        S.cam(lerp(1.1, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 1060);
        storefront(ctx, k, P, W / 2, 1380, 760, '#e8dcc0', 'SALE · SALE · SALE');
        v.cutout(ctx, W / 2, 1230, { w: 760, h: 200, at: 0, enter: 'slap', border: 10, rot: -0.03 }, c => bigSign(c, 'BLACK FRIDAY', INK, 700));
      } },
      { at: 'Black', trans: 'flashcut', draw(ctx, u, S) { // archive film: the rush
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); storefront(c, k, P, w / 2, h * 0.86, w * 0.8, '#cfc6b0', 'DEPARTMENT STORE'); for (let i = 0; i < 6; i++) shopper(c, k, P, w * (0.1 + i * 0.16), h * 0.92, i, 0.45, S.t); }, { tone: 'bw', label: 'DOWNTOWN · 1960s' });
      } },
      { at: 'stores', trans: 'slam', draw(ctx, u, S) { // red ink to black
        const { v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, 540, 1000, { w: 720, h: 560, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => ledgerPage(c, 680, 520, tween(u, 0.1, 1.0)));
      } },
      { at: 'finally', trans: 'whipup', draw(ctx, u, S) { // profit line up
        const { W, v } = S;
        v.board(ctx, 'cream');
        v.line(ctx, 140, 600, 800, 600, [[0, 0.35], [0.2, 0.28], [0.4, 0.2], [0.6, 0.3], [0.8, 0.24], [1, 0.92]], tween(u, 0, 0.9), { color: v.VP.red });
        v.label(ctx, 'PROFIT!', 760, 520, 930, 640, tween(u, 0.6, 0.9), { mono: true, size: 40, color: v.VP.red });
      } },
    ],
  },
  { // 4.26 "That's not where the name came from."
    start: 4.1, title: 'Not the Real Story', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, no = S.at('not');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 940, { w: 640, h: 500, at: 0, enter: 'slap', border: 12, rot: 0.03 }, c => ledgerPage(c, 600, 460, 1));
      v.cross(ctx, W / 2, 940, 280, tween(u, no, no + 0.4));
      k.stamp(ctx, 'NOT THE ORIGIN', W / 2, 560, 74, tween(u, no + 0.3, no + 0.6), -0.1, v.VP.red);
    },
  },
  { // 6.66 "Back in the early 1960s in Philadelphia, the day after Thanksgiving is total chaos."
    start: 6.5, title: 'Philadelphia · 1960s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1960s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 800, 1900, 1960, tween(u, yr - 0.4, yr + 0.4), { size: 220, suffix: 's', comma: false, label: 'early' });
      } },
      { at: 'Philadelphia', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.15, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-75.2, 40.0], span: 3, detail: '10m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: PHILLY, name: 'Philadelphia', k: tween(u, 0.1, 0.4), dy: -60 }] });
      } },
      { at: 'day', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, th = S.at('Thanksgiving');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 920, { w: 420, h: 480, at: 0, enter: 'slap', border: 10, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 360, 'NOV', 'THU'));
        v.cutout(ctx, 770, 920, { w: 420, h: 480, at: th - 0.2, enter: 'slap', border: 10, rot: 0.04 }, c => k.calendarPage(c, 0, 0, 360, 'NOV', 'FRI', 0, tween(u, th + 0.2, th + 0.6)));
        v.label(ctx, 'THE DAY AFTER', 770, 560, 770, 660, tween(u, th, th + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'total', trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, v } = S, ch = S.at('chaos');
        v.board(ctx, 'cream');
        for (let i = 0; i < 9; i++) shopper(ctx, k, P, 80 + i * 115 + Math.sin(S.t * 3 + i) * 20, 1180 + (i % 3) * 50, i, 0.85, S.t);
        k.stamp(ctx, 'CHAOS', W / 2, 620, 130, tween(u, ch - 0.1, ch + 0.2), -0.1, v.VP.red);
      } },
    ],
  },
  { // 13.12 "Shoppers flood downtown."
    start: 12.9, title: 'Shoppers Flood Downtown', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fl = S.at('flood');
      v.board(ctx, 'grid');
      storefront(ctx, k, P, 260, 900, 420, '#e8dcc0', 'DRY GOODS'); storefront(ctx, k, P, 800, 900, 420, '#d8e0cc', 'DEPT. STORE');
      for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) shopper(ctx, k, P, ((i * 150 + r * 70 + u * 260 * (r ? -1 : 1)) % 1300 + 1300) % 1300 - 100, 1150 + r * 110, i + r, 0.8 + r * 0.1, S.t);
      v.headline(ctx, 'Shoppers *flood* in', W / 2, 480, 84, { at: fl - 0.3 });
    },
  },
  { // 15.00 "The Army-Navy football game is that weekend too."
    start: 14.9, title: 'The Army–Navy Game',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, ga = S.at('game');
        v.board(ctx, 'lapis');
        v.cutout(ctx, W / 2, 880, { w: 520, h: 360, at: 0, enter: 'drop', border: 12, rot: -0.2 }, c => football(c, k, 1.2));
        v.headline(ctx, 'ARMY vs NAVY', W / 2, 520, 96, { at: 0.05, color: v.VP.cream });
        v.label(ctx, 'PLAYED IN PHILADELPHIA', W / 2, 1130, W / 2, 1060, tween(u, ga, ga + 0.4), { mono: true, size: 30, color: v.VP.hi });
      } },
      { at: 'weekend', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, we = S.at('weekend');
        v.board(ctx, 'kraft');
        ['FRI', 'SAT'].forEach((d, i) => v.cutout(ctx, 330 + i * 440, 900, { w: 400, h: 460, at: i * 0.15, enter: 'slap', border: 10, rot: (i ? 1 : -1) * 0.04 }, c => k.calendarPage(c, 0, 0, 340, 'NOV', d, 0, tween(u, we + i * 0.2, we + 0.5 + i * 0.2))));
        v.headline(ctx, 'Same *weekend*', W / 2, 520, 86, { at: we - 0.3 });
      } },
    ],
  },
  { // 18.00 "Traffic jams everywhere."
    start: 17.9, title: 'Traffic Jams', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ja = S.at('jams');
      v.board(ctx, 'slate');
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) k.car(ctx, 120 + i * 230 + (r % 2) * 100 + Math.sin(S.t * 6 + i + r) * 3, 720 + r * 160, 0.9, 0, ['#c4371f', '#20408f', '#d6973a', '#3d6b4f', '#e8e2d6'][(i + r) % 5], '');
      v.headline(ctx, 'Traffic *jams*', W / 2, 500, 96, { at: ja - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 20.04 "Police officers have to work long shifts."
    start: 19.9, title: 'Long Shifts',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'Philadelphia police', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...COP, s: 2.5, armF: [2.4, 0.3] }); });
      } },
      { at: 'long', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, sh = S.at('shifts');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 520, h: 520, at: 0, enter: 'pop', border: 12 }, c => clockFace(c, k, 220, u * 9));
        v.headline(ctx, 'Long *shifts*', W / 2, 500, 96, { at: sh - 0.3 });
      } },
    ],
  },
  { // 22.74 "They give the day a grumpy nickname, Black Friday."
    start: 22.6, title: 'A Grumpy Nickname',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, gr = S.at('grumpy');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 1280, { w: 440, h: 800, ox: 220, oy: 780, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...COP, s: 2.1, armF: [1.4, 0.3], mood: 'sad' }));
        v.cutout(ctx, 770, 700, { w: 460, h: 280, at: gr - 0.3, enter: 'pop', border: 10, rot: 0.04 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-210, -120, 420, 240); c.fillStyle = INK; c.font = '400 120px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('#@!', 0, 6); });
        v.label(ctx, 'A GRUMPY NICKNAME', 770, 1000, 770, 860, tween(u, gr, gr + 0.4), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: /^Black$/, trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 880, { w: 760, h: 220, at: 0, enter: 'slap', border: 10, rot: -0.03 }, c => bigSign(c, 'BLACK FRIDAY', INK, 700));
        v.label(ctx, "POLICE SLANG", W / 2, 1130, W / 2, 1010, tween(u, 0.3, 0.7), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 26.88 "Store owners hate it. They try to rebrand it Big Friday. It doesn't stick."
    start: 26.6, title: 'Big Friday?',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, ha = S.at('hate');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 1280, { w: 440, h: 800, ox: 220, oy: 780, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...OWNER, s: 2.1, armF: [2.6, 2.6], mood: 'sad' }));
        v.headline(ctx, 'Store owners *hate* it', W / 2, 480, 80, { at: ha - 0.3, maxW: 900 });
      } },
      { at: 'They', trans: 'stack', source: 'Philadelphia, 1961', draw(ctx, u, S) {
        const { W, v } = S, re = S.at('rebrand'), bi = S.at('Big');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 640, { w: 760, h: 220, at: 0, border: 10, rot: -0.02 }, c => bigSign(c, 'BLACK FRIDAY', INK, 700));
        v.cross(ctx, W / 2, 640, 240, tween(u, re, re + 0.4));
        v.cutout(ctx, W / 2, 1000, { w: 760, h: 220, at: bi - 0.3, enter: 'slap', border: 10, rot: 0.03 }, c => bigSign(c, 'BIG FRIDAY', '#2f7f7a', 700));
      } },
      { at: /^It$/, trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, st = S.at('stick');
        v.board(ctx, 'grid');
        ctx.save(); ctx.translate(W / 2, lerp(860, 1500, tween(u, st, st + 0.8, ease.inCubic))); ctx.rotate(tween(u, st, st + 0.8) * 0.7); bigSign(ctx, 'BIG FRIDAY', '#2f7f7a', 700); ctx.restore();
        k.stamp(ctx, "DIDN'T STICK", W / 2, 540, 84, tween(u, st, st + 0.3), -0.1, v.VP.red);
      } },
    ],
  },
  { // 32.98 "By the 1980s, a happier story appears. Black Friday is when stores go from red ink to black."
    start: 32.8, title: 'A Happier Story · 1980s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1980s');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 960, 880, 1950, 1990, tween(u, 0, 0.5), [{ y: 1961, text: 'police slang', k: tween(u, 0.1, 0.3) }, { y: 1981, text: 'the new story', k: tween(u, yr - 0.1, yr + 0.3), color: v.VP.red }], { step: 10 });
        v.counter(ctx, W / 2, 600, 1960, 1980, tween(u, yr - 0.2, yr + 0.4), { size: 180, suffix: 's', comma: false });
      } },
      { at: 'happier', trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S, st = S.at('story');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 880, 780, 680, { kind: 'news', masthead: 'Business Page', date: '1980s', headline: 'Stores Finally\nIn the Black', headSize: 70, textSize: 32, lines: ['Red ink turns to black', 'after Thanksgiving.'], hiLine: 0, hiK: tween(u, st, st + 0.6), rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'when', trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S, re = S.at('red'), bl = S.at('black.');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 720, h: 600, at: 0, enter: 'slap', border: 12 }, c => ledgerPage(c, 680, 560, tween(u, re, bl + 0.4)));
        v.label(ctx, 'RED INK', 260, 520, 300, 660, tween(u, re - 0.2, re + 0.2), { mono: true, size: 32, color: RED });
        v.label(ctx, 'BLACK INK', 820, 520, 780, 660, tween(u, bl - 0.2, bl + 0.2), { mono: true, size: 32, color: INK });
      } },
    ],
  },
  { // 40.62 "A nice story, just not the original one."
    start: 40.4, title: 'Nice, but Not True', trans: 'stack',
    draw(ctx, u, S) {
      const { k, v } = S, or = S.at('original');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0.05, label: 'A NICE STORY', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); ledgerPage(c, w * 0.7, h * 0.86, 1); c.restore(); } },
        { at: or - 0.3, label: 'THE ORIGINAL', draw: (c, w, h) => { c.fillStyle = '#cfd8e8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) k.car(c, 120 + i * 260, h * 0.8, 0.8, 0, ['#c4371f', '#20408f', '#d6973a', '#3d6b4f'][i], ''); k.figure(c, w * 0.5, h - 6, { ...COP, s: 1.0, armF: [2.4, 0.3] }); } },
      ], { gap: 22, area: [0, 440, 1080, 860] });
    },
  },
  { // 44.20 "A cop's complaint that became one of America's biggest shopping days."
    start: 44.0, title: "A Cop's Complaint",
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, co = S.at('complaint');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1280, { w: 440, h: 800, ox: 220, oy: 780, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...COP, s: 2.1, armF: [1.8, 0.3], mood: 'sad' }));
        v.headline(ctx, "A cop's *complaint*", W / 2, 480, 84, { at: co - 0.3 });
      } },
      { at: 'became', trans: 'zoom', draw(ctx, u, S) {
        const { k, P, W, v } = S, bi = S.at('biggest');
        v.board(ctx, 'grid');
        storefront(ctx, k, P, W / 2, 1000, 800, '#e8dcc0', 'BLACK FRIDAY SALE');
        for (let i = 0; i < 9; i++) shopper(ctx, k, P, 80 + i * 115, 1200 + (i % 2) * 40, i, 0.8, S.t);
        v.headline(ctx, "One of America's *biggest* shopping days", W / 2, 480, 70, { at: bi - 0.4, maxW: 920 });
      } },
    ],
  },
  { // 49.44 outro
    start: 49.2, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 480, h: 160, at: 0.6, enter: 'pop', border: 10 }, c => bigSign(c, 'BLACK FRIDAY', INK, 440));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.35 }, { t: 0.6, type: 'shutter', gain: 0.35 }, { t: 1.4, type: 'crowd', gain: 0.25 }, { t: 1.9, type: 'pen', gain: 0.35 }, { t: 2.3, type: 'riser', gain: 0.3 }, { t: 3.3, type: 'coins', gain: 0.4 },
  { t: 4.6, type: 'marker', gain: 0.45 }, { t: 5.0, type: 'stamp', gain: 0.5 },
  { t: 7.0, type: 'counter', gain: 0.35 }, { t: 8.6, type: 'pin', gain: 0.35 }, { t: 10.3, type: 'marker', gain: 0.35 }, { t: 11.1, type: 'crowd', gain: 0.4 }, { t: 11.7, type: 'stamp', gain: 0.5 },
  { t: 13.4, type: 'footsteps', gain: 0.4 },
  { t: 15.0, type: 'hit', gain: 0.4 }, { t: 16.6, type: 'marker', gain: 0.35 },
  { t: 18.0, type: 'alarm', gain: 0.2 }, { t: 18.6, type: 'buzzer', gain: 0.2 },
  { t: 20.1, type: 'shutter', gain: 0.3 }, { t: 21.2, type: 'tick', gain: 0.35 }, { t: 21.6, type: 'tick', gain: 0.35 },
  { t: 23.6, type: 'pop', gain: 0.4 }, { t: 25.3, type: 'slam', gain: 0.4 },
  { t: 27.5, type: 'flop', gain: 0.35 }, { t: 29.0, type: 'marker', gain: 0.4 }, { t: 29.6, type: 'slam', gain: 0.35 }, { t: 31.7, type: 'thud', gain: 0.45 },
  { t: 33.2, type: 'counter', gain: 0.35 }, { t: 34.4, type: 'paper', gain: 0.35 }, { t: 38.2, type: 'pen', gain: 0.4 }, { t: 39.4, type: 'ding', gain: 0.35 },
  { t: 40.6, type: 'swish', gain: 0.3 }, { t: 42.7, type: 'swish', gain: 0.3 },
  { t: 44.6, type: 'flop', gain: 0.3 }, { t: 45.8, type: 'zoom', gain: 0.3 }, { t: 47.0, type: 'crowd', gain: 0.4 },
  { t: 49.5, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 110, root: 'C', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 4.1, mood: 'intro' }, { from: 4.1, to: 6.5, mood: 'tense' }, { from: 6.5, to: 26.6, mood: 'groove' },
    { from: 26.6, to: 32.8, mood: 'sad' }, { from: 32.8, to: 44.0, mood: 'groove' }, { from: 44.0, to: 49.2, mood: 'triumph' }, { from: 49.2, to: 54, mood: 'end' },
  ],
};
