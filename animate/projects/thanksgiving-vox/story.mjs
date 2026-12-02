// "How Thanksgiving Became a National Holiday" — OTTOMAN VOX (rebuilt by hand
// from the 2D OTTOMAN short: same voice and word timings). Sarah Josepha Hale
// and Lincoln stay Ottoman miniatures; the campaign is shown on the Vox desk:
// the nursery rhyme as a clipping, a map of states with different days,
// Godey's Lady's Book, letters to four presidents crossed out, the 1863
// proclamation, the calendar with the last Thursday circled.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Sarah Josepha Hale wrote "Mary Had a Little
// Lamb" (1830) and edited Godey's Lady's Book (about 150,000 subscribers by
// 1860); she wrote to Presidents Taylor, Fillmore, Pierce and Buchanan; on
// 28 Sept 1863 she wrote to Lincoln, whose proclamation of 3 Oct 1863 set the
// last Thursday of November (26 Nov 1863) (National Archives; Library of Congress).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Thanksgiving Became a National Holiday',
  slug: 'thanksgiving-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 57.0,
  voice: 'voice.mp3',
  seed: 43,
  captionChars: 18,
  hook: { text: 'A nursery rhyme gave you *THANKSGIVING*', label: 'THANKSGIVING' },
  brandKit: '',
  outro: { at: 55.0 },
};

const SARAH = { robe: '#5a2e4a', robeP: 'flowers', robePc: '#e8b7b0', inner: '#f7eed6', sash: '#c9a227', hat: 'hotoz', hatColor: '#20408f', veil: '#f8f2e2', hair: '#3a2a20' };
const LINCOLN = { robe: '#2a1c12', robeP: 'dots', robePc: '#5a4a3a', inner: '#f8f2e2', sash: '#c4371f', hat: 'stovepipe', beard: 'chin', beardColor: '#2a1c12', hair: '#2a1c12' };
const PRESIDENTS = [
  ['TAYLOR', { robe: '#3d8458', robeP: 'dots', hat: 'turban', hatColor: '#c4371f', beard: 'none' }, 'Taylor'],
  ['FILLMORE', { robe: '#7a4a2a', robeP: 'stripes', hat: 'turban', hatColor: '#20408f', beard: 'none' }, 'Fillmore'],
  ['PIERCE', { robe: '#3f68bd', robeP: 'cintamani', hat: 'turban', hatColor: '#d6973a', beard: 'none', mustache: true }, 'Pierce'],
  ['BUCHANAN', { robe: '#8e2414', robeP: 'flowers', hat: 'turban', hatColor: '#3d8458', beard: 'none' }, 'Buchanan'],
];
const SKINS = ['#f1d1a8', '#c68a5e', '#8a5a3c', '#e2b48a', '#a86c45', '#f1d1a8'];
const STATES = [[-71.5, 42.3, 'MA'], [-74.5, 42.9, 'NY'], [-77.5, 40.9, 'PA'], [-79.0, 37.5, 'VA'], [-83.0, 40.3, 'OH'], [-86.0, 32.8, 'AL'], [-89.0, 40.0, 'IL'], [-80.9, 33.9, 'SC']];

export const scenes = [
  { // 0.00 "The woman who wrote Mary Had a Little Lamb is…" — the hook montage
    start: 0, title: 'Thanksgiving',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the Thanksgiving turkey slaps on the table
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 820);
        v.cutout(ctx, W / 2, 850, { w: 820, h: 480, at: -0.1, enter: 'slap', border: 12, rot: -0.04 }, c => k.turkey(c, 0, 40, 2.7, S.t));
        S.fx.impact(ctx, u, 0, W / 2, 840, { r: 300, color: v.VP.ink });
      } },
      { at: 'wrote', trans: 'flashcut', draw(ctx, u, S) { // archive film: a quill writing
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#e9dfc4'; c.fillRect(0, 0, w, h); k.letter(c, w / 2, h * 0.55, w * 0.7, h * 0.6, ['Mary had a little lamb,', 'Its fleece was white as snow;'], clamp(u / 0.4)); k.quill(c, w * 0.62, h * 0.5 + Math.sin(S.t * 14) * 6, 2.2, -0.6); }, { tone: 'sepia', label: 'BOSTON · 1830' });
      } },
      { at: 'Mary', trans: 'slam', draw(ctx, u, S) { // the rhyme, clipped and highlighted
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 760, 820, 560, { kind: 'pamphlet', masthead: 'Poems for Our Children', date: 'BOSTON · 1830', headline: 'Mary’s Lamb', headSize: 64, textSize: 34, lines: ['Mary had a little lamb,', 'Its fleece was white as snow;', 'And everywhere that Mary went', 'The lamb was sure to go.'], hiLine: 0, hiK: tween(u, 0.1, 0.8), rot: -0.02 });
      } },
      { at: 'Lamb', trans: 'whipup', draw(ctx, u, S) { // the lamb
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 900, { w: 560, h: 440, ox: 280, oy: 380, at: 0, enter: 'drop', border: 12 }, c => k.lamb(c, 0, 0, 2.4, S.t));
        v.label(ctx, 'THE LITTLE LAMB', 760, 470, 600, 600, tween(u, 0.2, 0.6), { mono: true, size: 30 });
      } },
    ],
  },
  { // 3.06 "the reason you get Thanksgiving."
    start: 2.95, title: 'The Reason', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('reason'), th = S.at('Thanksgiving');
      v.board(ctx, 'kraft');
      v.cutout(ctx, 240, 640, { w: 340, h: 300, ox: 170, oy: 260, border: 10, rot: -0.05 }, c => k.lamb(c, 0, 0, 1.5, S.t));
      v.arrow(ctx, 380, 540, 600, 540, tween(u, re, re + 0.5), v.VP.red, 11, -0.2);
      v.cutout(ctx, 760, 660, { w: 380, h: 300, ox: 190, oy: 200, at: th - 0.3, enter: 'pop', border: 10, rot: 0.04 }, c => k.turkey(c, 0, 20, 1.3, S.t));
      v.headline(ctx, 'The reason you get *Thanksgiving*', W / 2, 1000, 58, { at: th - 0.1, font: v.FONT.head, maxW: 880 });
    },
  },
  { // 5.54 "Her name? Sarah Josepha Hale."
    start: 5.4, title: 'Sarah Josepha Hale', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, sa = S.at('Sarah');
      v.board(ctx, 'cream');
      v.focus(ctx, tween(u, sa - 0.6, sa + 0.1), (c, w, h) => { v.board(c, 'cream'); v.photo(c, W / 2, 500, 600, 760, { rot: -0.02, caption: 'Sarah Josepha Hale', print: { mode: 'duo', cell: 6 } }, (cc, pw, ph) => { k.goldSky(cc, 0, 0, pw, ph); k.figure(cc, pw / 2, ph - 10, { ...SARAH, s: 2.6, armF: [0.5, 0.6], look: 0.2 }); }); });
      v.headline(ctx, 'Her name *?*', W / 2, 1010, 74, { at: 0.1, font: v.FONT.head });
      v.label(ctx, 'SARAH JOSEPHA HALE', 780, 180, 620, 300, tween(u, sa, sa + 0.5), { size: 28 });
    },
  },
  { // 8.98 "In the 1800s, Thanksgiving was a mess."
    start: 8.85, title: 'The 1800s: A Mess', trans: 'slide',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1800s'), me = S.at('mess');
      v.board(ctx, 'cork');
      v.counter(ctx, W / 2, 200, 1700, 1800, tween(u, yr - 0.2, yr + 0.5), { size: 120, comma: false, suffix: 's' });
      const months = ['OCT', 'NOV', 'DEC', 'NOV', 'OCT', 'DEC', 'NOV'], days = ['?', '?', '?', '?', '?', '?', '?'];
      for (let i = 0; i < 7; i++) v.cutout(ctx, 180 + (i % 4) * 230, 500 + Math.floor(i / 4) * 300, { w: 220, h: 250, at: me - 0.8 + i * 0.1, enter: 'slap', border: 8, rot: ((i * 5) % 7 - 3) * 0.08 }, c => k.calendarPage(c, 0, 0, 180, months[i], days[i]));
      v.headline(ctx, 'A *mess*', W / 2, 1050, 84, { at: me, font: v.FONT.head, color: v.VP.red });
    },
  },
  { // 12.32 "Every state picked its own day. Many didn't celebrate it at all."
    start: 12.2, title: 'Every State, Its Own Day', source: 'Natural Earth',
    shots: [
      { trans: 'zoom', draw(ctx, u, S) {
        const { k, W, H, v } = S, st = S.at('state'), ow = S.at('own');
        const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-80, 37.5], span: 22, detail: '50m', highlight: { 'United States of America': '#efe6c9' } });
        STATES.forEach(([lo, la, n], i) => { const [x, y] = pr([lo, la]); v.cutout(ctx, x, y, { w: 120, h: 130, at: st + i * 0.12, enter: 'slap', border: 6, rot: (i % 3 - 1) * 0.12, jitter: 0.6 }, c => { k.calendarPage(c, 0, 0, 96, ['OCT', 'NOV', 'DEC'][i % 3], '?'); c.font = '700 20px PlexMono'; c.fillStyle = v.VP.ink; c.textAlign = 'center'; c.fillText(n, 0, 70); }); });
        v.headline(ctx, 'Its *own* day', W / 2, 1000, 78, { at: ow - 0.2, font: v.FONT.head });
      } },
      { at: 'Many', trans: 'cut', draw(ctx, u, S) {
        const { k, W, H, v } = S, ce = S.at('celebrate');
        const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-80, 37.5], span: 22, detail: '50m', highlight: { 'United States of America': '#efe6c9' } });
        STATES.forEach(([lo, la, n], i) => { const [x, y] = pr([lo, la]); v.cutout(ctx, x, y, { w: 120, h: 130, border: 6, rot: (i % 3 - 1) * 0.12, jitter: 0.6 }, c => { k.calendarPage(c, 0, 0, 96, ['OCT', 'NOV', 'DEC'][i % 3], '?'); }); if (i % 2) v.cross(ctx, x, y, 60, tween(u, ce + i * 0.06, ce + 0.3 + i * 0.06)); });
        v.headline(ctx, 'Many *didn’t* at all', W / 2, 1000, 72, { at: 0.1, font: v.FONT.head });
      } },
    ],
  },
  { // 17.10 "Sarah ran one of America's most popular magazines."
    start: 16.9, title: "Godey's Lady's Book", trans: 'push', source: "Godey's Lady's Book circulation, 1860",
    draw(ctx, u, S) {
      const { k, W, v } = S, ma = S.at('magazines'), po = S.at('popular');
      v.board(ctx, 'cream');
      for (let i = 0; i < 3; i++) v.cutout(ctx, 300 + i * 70, 560 + i * 30, { w: 460, h: 600, at: i * 0.12, enter: 'drop', border: 10, rot: (i - 1) * 0.07 }, c => k.magazine(c, 0, 0, 400, 0, "GODEY'S LADY'S BOOK", ['#5a2e4a', '#20408f', '#3d6b4f'][i]));
      v.label(ctx, 'EDITOR: SARAH HALE', 740, 220, 500, 330, tween(u, 0.4, 0.9), { size: 28 });
      v.counter(ctx, 770, 980, 0, 150000, tween(u, po - 0.3, ma + 0.5), { size: 84, label: 'subscribers, 1860' });
    },
  },
  { // 20.86 "She used it to push for one national day of thanks."
    start: 20.6, title: 'One National Day', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, W, v } = S, pu = S.at('push'), na = S.at('national');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 4)), W / 2, 520);
      v.clipping(ctx, W / 2, 470, 780, 640, { kind: 'news', masthead: "Godey's Lady's Book", date: 'EDITOR’S TABLE', headline: 'One Day of\nNational Thanks', headSize: 56, textSize: 30, lines: ['Let every state keep', 'the same day of thanks.'], hiLine: 0, hiK: tween(u, pu, pu + 0.6), circleLine: 1, circleK: tween(u, na, na + 0.6), rot: 0.02, at: 0, enter: 'drop' });
      v.cutout(ctx, 800, 1000, { w: 240, h: 240, at: na, enter: 'pop', border: 9 }, c => k.calendarPage(c, 0, 0, 190, 'NOV', '1'));
    },
  },
  { // 24.98 "She wrote to presidents, Taylor, Fillmore, Pierce, Buchanan. None of them acted."
    start: 24.85, title: 'Four Presidents',
    shots: [
      { trans: 'slide', draw(ctx, u, S) { // the letters
        const { k, W, v } = S, wr = S.at('wrote');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 4; i++) v.cutout(ctx, 260 + (i % 2) * 420, 330 + Math.floor(i / 2) * 480, { w: 380, h: 420, at: wr + i * 0.15, enter: 'slap', border: 9, rot: (i % 2 ? 1 : -1) * 0.06 }, c => k.letter(c, 0, 0, 330, 380, ['Dear Mr. President,', 'a national day', 'of Thanksgiving…', '— S. J. Hale'], 1));
      } },
      { at: 'Taylor', trans: 'push', draw(ctx, u, S) { // the four presidents, named one by one
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        PRESIDENTS.forEach(([name, o, word], i) => {
          const at = S.at(word) - 0.15, x = 140 + i * 230;
          v.photo(ctx, x, 560, 200, 300, { at, enter: 'drop', rot: (i % 2 ? 1 : -1) * 0.05, print: { mode: 'duo', cell: 5 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h + 120, { ...o, s: 1.2, inner: '#f7eed6' }); });
          v.label(ctx, name, x, 840, x, 720, tween(u, at + 0.1, at + 0.5), { mono: true, size: 22 });
        });
        v.headline(ctx, '4 *presidents*', W / 2, 200, 80, { at: 0.1, font: v.FONT.head });
      } },
      { at: 'None', trans: 'cut', draw(ctx, u, S) { // none of them acted
        const { k, W, v } = S, ac = S.at('acted');
        S.fx.shake(ctx, u, ac + 0.1, 8, 0.35);
        v.board(ctx, 'cream');
        PRESIDENTS.forEach(([name, o], i) => { const x = 140 + i * 230; v.photo(ctx, x, 560, 200, 300, { rot: (i % 2 ? 1 : -1) * 0.05, print: { mode: 'duo', cell: 5 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h + 120, { ...o, s: 1.2, inner: '#f7eed6' }); }); v.cross(ctx, x, 560, 110, tween(u, ac - 0.2 + i * 0.08, ac + 0.1 + i * 0.08)); });
        v.counter(ctx, W / 2, 1000, 4, 0, tween(u, 0.1, ac + 0.3), { size: 110, label: 'acted', hi: v.VP.red });
      } },
    ],
  },
  { // 31.82 "She didn't quit."
    start: 31.7, title: "She Didn't Quit", trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, qu = S.at('quit');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 1090, { w: 440, h: 800, ox: 220, oy: 780, at: 0, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...SARAH, s: 2.15, armF: [2.2, 0.4], hold: cc => k.quill(cc, 0, -10, 1.1, -0.3), mood: 'happy' }));
      v.headline(ctx, 'She didn’t *quit*', W / 2, 160, 80, { at: qu - 0.3, font: v.FONT.head });
    },
  },
  { // 32.74 "The country is torn apart by the Civil War."
    start: 32.7, title: 'The Civil War', trans: 'tear', source: 'Library of Congress',
    draw(ctx, u, S) {
      const { W, v } = S, to = S.at('torn'), cw = S.at('Civil');
      v.board(ctx, 'grid');
      v.timeline(ctx, 120, 300, 760, 1860, 1866, tween(u, 0, 0.5), [{ y: 1861, text: 'war begins', k: tween(u, to - 0.3, to), color: v.VP.red }, { y: 1865, text: 'war ends', k: tween(u, cw, cw + 0.4) }], { step: 1 });
      v.clipping(ctx, W / 2, 740, 720, 440, { kind: 'news', masthead: 'The Evening Herald', date: 'APRIL 1861', headline: 'WAR', headSize: 110, textSize: 28, lines: ['The Union and the South', 'are at war.'], rot: -0.03, at: to - 0.2, enter: 'slap' });
    },
  },
  { // 35.70 "She writes one more letter to Abraham Lincoln."
    start: 35.6, title: 'One More Letter · 1863', trans: 'stack', source: 'Hale to Lincoln, 28 Sept 1863 (Library of Congress)',
    draw(ctx, u, S) {
      const { k, W, v } = S, le = S.at('letter'), ab = S.at('Abraham');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.6)), W / 2, 520);
      v.cutout(ctx, W / 2, 520, { w: 680, h: 760, at: 0, enter: 'drop', border: 10, rot: -0.02 }, c => k.letter(c, 0, 0, 620, 700, ['September 28th, 1863', 'Hon. Abraham Lincoln —', 'a day of national', 'Thanksgiving…', '— Sarah J. Hale'], tween(u, 0.1, le + 0.8)));
      v.highlight(ctx, 240, 300, 520, 60, tween(u, ab, ab + 0.5));
      v.counter(ctx, 800, 1020, 1846, 1863, tween(u, 0.1, 0.8), { size: 96, comma: false });
    },
  },
  { // 39.50 "Days later, Lincoln declares a national Thanksgiving,"
    start: 39.4, title: 'Lincoln Declares',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, li = S.at('Lincoln');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 620, 800, { rot: 0.02, caption: 'Abraham Lincoln', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LINCOLN, s: 2.5, armF: [1.2, 0.4], look: 0.2 }); });
        v.label(ctx, 'ABRAHAM LINCOLN', 780, 1010, 620, 860, tween(u, li, li + 0.5), { size: 28 });
      } },
      { at: 'declares', trans: 'seal', source: 'Proclamation of Thanksgiving, 3 Oct 1863', draw(ctx, u, S) {
        const { k, W, v } = S, na = S.at('national');
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 500);
        v.clipping(ctx, W / 2, 520, 760, 720, { kind: 'firman', rot: 0.02, at: 0, enter: 'slap' });
        v.headline(ctx, 'A *national* Thanksgiving', W / 2, 980, 62, { at: na - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 860 });
        v.label(ctx, 'PROCLAMATION · 3 OCT 1863', 520, 120, 520, 200, tween(u, 0.2, 0.6), { mono: true, size: 26, color: v.VP.hi });
      } },
    ],
  },
  { // 43.62 "the last Thursday in November."
    start: 43.5, title: 'The Last Thursday', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, W, v } = S, la = S.at('last'), no = S.at('November');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 560, { w: 620, h: 680, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => k.calendarPage(c, 0, 0, 540, 'NOV', '26', 0, tween(u, la, no + 0.5)));
      v.headline(ctx, 'The *last Thursday*', W / 2, 1010, 72, { at: la, font: v.FONT.head });
      v.label(ctx, 'NOV 26, 1863', 820, 200, 700, 330, tween(u, no, no + 0.5), { color: v.VP.red, mono: true, size: 28 });
    },
  },
  { // 46.42 "One woman, one pen,"
    start: 46.3, title: 'One Woman, One Pen', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, wo = S.at('woman'), pe = S.at('pen');
      v.board(ctx, 'slate');
      v.cutout(ctx, 300, 1080, { w: 420, h: 780, ox: 210, oy: 760, at: wo - 0.3, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...SARAH, s: 2.05, armF: [1.6, 0.4], mood: 'happy', look: 0.3 }));
      v.cutout(ctx, 740, 600, { w: 300, h: 480, at: pe - 0.2, enter: 'slap', border: 10, rot: 0.3 }, c => k.quill(c, 0, 0, 3.2, 0, 0.6));
      v.headline(ctx, '1 woman. 1 *pen*.', W / 2, 180, 80, { at: wo, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 49.36 "and a holiday the whole country shares."
    start: 49.2, title: 'A Holiday We Share', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, sh = S.at('shares');
      v.board(ctx, 'cork');
      v.photo(ctx, W / 2, 520, 860, 720, { rot: -0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h);
        k.rect(c, 40, h * 0.62, w - 80, 40, '#8b5a33', k.P.ink, 3);
        for (let i = 0; i < 6; i++) k.figure(c, 90 + i * (w - 180) / 5, h * 0.72, { robe: ['#c4371f', '#20408f', '#3d8458', '#8f6c14', '#5a2e4a', '#2a9c93'][i], inner: '#f7eed6', hat: i % 2 ? 'cap' : 'turban', hatColor: '#f7eed6', s: 0.95, skin: SKINS[i], mood: 'happy', armF: [1.0, 0.4], face: i < 3 ? 1 : -1 });
        k.turkey(c, w / 2, h * 0.6, 1.0, S.t); k.pie(c, w * 0.25, h * 0.6, 0.7); k.pie(c, w * 0.75, h * 0.6, 0.7, k.P.vermDark);
      });
      v.headline(ctx, 'The whole country *shares*', W / 2, 1010, 64, { at: sh - 0.4, font: v.FONT.head, maxW: 880 });
    },
  },
  { // 51.82 outro
    start: 51.7, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1090, { w: 400, h: 260, at: 0.6, enter: 'up', border: 10 }, c => k.turkey(c, 0, 40, 1.2, S.t));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.3, type: 'marker', gain: 0.35 }, { t: 2.1, type: 'pop', gain: 0.35 },
  { t: 3.4, type: 'marker', gain: 0.4 }, { t: 4.1, type: 'pop', gain: 0.4 },
  { t: 6.5, type: 'shutter', gain: 0.3 }, { t: 7.0, type: 'pin', gain: 0.35 },
  { t: 9.3, type: 'counter', gain: 0.4 }, ...[10.4, 10.5, 10.6, 10.7, 10.8, 10.9, 11.0].map(t => ({ t, type: 'paper', gain: 0.22 })), { t: 11.25, type: 'buzzer', gain: 0.3 },
  ...[12.5, 12.62, 12.74, 12.86, 12.98, 13.1, 13.22, 13.34].map(t => ({ t, type: 'clack', gain: 0.22 })), { t: 15.1, type: 'marker', gain: 0.35 },
  { t: 17.1, type: 'paper', gain: 0.35 }, { t: 18.9, type: 'counter', gain: 0.45 },
  { t: 21.6, type: 'marker', gain: 0.4 }, { t: 22.5, type: 'marker', gain: 0.4, pitch: 1.2 },
  { t: 25.2, type: 'paper', gain: 0.3 }, { t: 26.4, type: 'shutter', gain: 0.3 }, { t: 27.2, type: 'shutter', gain: 0.3 }, { t: 28.0, type: 'shutter', gain: 0.3 }, { t: 28.8, type: 'shutter', gain: 0.3 },
  { t: 30.6, type: 'buzzer', gain: 0.35 }, { t: 32.3, type: 'hit', gain: 0.35 },
  { t: 33.4, type: 'cannon', gain: 0.4 }, { t: 34.1, type: 'stamp', gain: 0.4 },
  { t: 36.0, type: 'pen', gain: 0.35 }, { t: 38.4, type: 'marker', gain: 0.4 },
  { t: 41.3, type: 'pin', gain: 0.35 }, { t: 42.5, type: 'gong', gain: 0.35 },
  { t: 44.5, type: 'marker', gain: 0.45 }, { t: 45.7, type: 'pin', gain: 0.35 },
  { t: 47.3, type: 'pop', gain: 0.35 }, { t: 48.3, type: 'sparkle', gain: 0.35 },
  { t: 49.8, type: 'crowd', gain: 0.3 }, { t: 50.9, type: 'ding', gain: 0.4 },
  { t: 52.0, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 3.0, mood: 'intro' }, { from: 3.0, to: 16.9, mood: 'groove' }, { from: 16.9, to: 24.8, mood: 'drive' }, { from: 24.8, to: 32.7, mood: 'sad' },
    { from: 32.7, to: 39.4, mood: 'tense' }, { from: 39.4, to: 51.7, mood: 'triumph' }, { from: 51.7, to: 57, mood: 'end' },
  ],
};
