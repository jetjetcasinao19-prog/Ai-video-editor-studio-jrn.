// "The Poster Almost Nobody Saw" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). The artist and the factory
// workers stay Ottoman miniatures; the 1943 poster is re-painted in this style
// (kit wcdiPoster). The Rockwell painting is NOT reproduced: it is shown as a
// generic magazine cover with his name. Evidence on the Vox desk: the calendar
// of two weeks, the song sheet, the 1982 article, the copies multiplying.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): J. Howard Miller made the "We Can Do It!"
// poster in 1943 for Westinghouse's War Production Co-ordinating Committee; it
// was shown in some Westinghouse plants for about two weeks in February 1943;
// the wartime "Rosie the Riveter" was the 1942 song and Norman Rockwell's May
// 1943 magazine cover; the poster became widely known after 1982, when it was
// rediscovered, and was then called "Rosie the Riveter" (National Museum of
// American History; Library of Congress).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Poster Almost Nobody Saw',
  slug: 'we-can-do-it-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.2,
  voice: 'voice.mp3',
  seed: 43,
  captionChars: 18,
  hook: { text: 'Almost nobody *SAW* it', label: 'WE CAN DO IT' },
  brandKit: '',
  outro: { at: 54.4 },
};

const SKINS = ['#f1d1a8', '#8a5a3c', '#c68a5e', '#e2b48a', '#a86c45', '#e8b896'];
const WORKER = i => ({ robe: ['#2f5fa8', '#7a5a3a', '#3d6b4a', '#5a5a7a'][i % 4], robeP: 'stripes', robePc: '#4a6a9a', inner: '#cfd8e8', sash: '#2a2a2a', hat: i % 2 ? 'bandana' : 'cap', hatColor: i % 2 ? '#c4371f' : '#2a3a5a', hair: '#3a2214', skin: SKINS[i % 6] });
const MILLER = { robe: '#6a5a44', robeP: 'dots', robePc: '#8a7a5e', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#3a2a1a', skin: '#f1d1a8' };

function brickWall(c, k, W, H) {
  c.fillStyle = '#9a4a32'; c.fillRect(0, 0, W, H);
  for (let y = 0, r = 0; y < H; y += 44, r++) for (let x = (r % 2) * -50; x < W; x += 100) { c.strokeStyle = '#c9b8a0'; c.lineWidth = 3; c.strokeRect(x, y, 100, 44); }
}
// sheet music cover for the 1942 song
function songSheet(c, k) {
  c.fillStyle = '#f6efdc'; c.fillRect(-230, -300, 460, 600);
  c.fillStyle = '#c4371f'; c.fillRect(-230, -300, 460, 150);
  c.fillStyle = '#fbf7ec'; c.font = '400 44px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ROSIE THE', 0, -255); c.fillText('RIVETER', 0, -200);
  for (let s = 0; s < 3; s++) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-190, -60 + s * 110 + i * 14); c.lineTo(190, -60 + s * 110 + i * 14); k.stroke(c, '#2a2622', 1.5); }
  for (let i = 0; i < 9; i++) k.ellipse(c, -160 + i * 40, -40 + ((i * 3) % 5) * 7 + (i % 3) * 110, 9, 7, -0.3, '#2a2622', null);
  c.fillStyle = '#2a2622'; c.font = '400 26px Garamond'; c.fillText('A popular song · 1942', 0, 260);
}

export const scenes = [
  { // 0.08 "The We Can Do It poster wasn't famous during World War II. Almost nobody saw it." — the hook montage
    start: 0, title: 'Almost Nobody Saw It',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the poster
        const { k, W, v } = S;
        v.board(ctx, 'cork');
        S.cam(lerp(1.1, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 900);
        v.cutout(ctx, W / 2, 980, { w: 600, h: 760, at: 0, border: 12, rot: -0.02 }, c => k.wcdiPoster(c, 0, 0, 540));
      } },
      { at: 'poster', trans: 'flashcut', draw(ctx, u, S) { // archive film: a factory wall
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { brickWall(c, k, w, h); k.wcdiPoster(c, w / 2, h * 0.5, w * 0.36); for (let i = 0; i < 3; i++) k.figure(c, w * (0.18 + i * 0.32), h * 0.98, { ...WORKER(i), s: 0.55 }); }, { tone: 'bw', label: 'FACTORY WALL · 1943' });
      } },
      { at: 'famous', trans: 'slam', draw(ctx, u, S) { // not famous
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.headline(ctx, 'FAMOUS?', W / 2, 900, 150, { at: 0, color: v.VP.ink });
        v.cross(ctx, W / 2, 900, 300, tween(u, 0.2, 0.5));
      } },
      { at: 'World', trans: 'stack', draw(ctx, u, S) { // during the war
        const { W, v } = S;
        v.board(ctx, 'kraft');
        v.counter(ctx, W / 2, 900, 1939, 1943, tween(u, 0, 0.6), { size: 210, comma: false, label: 'World War II' });
      } },
      { at: 'Almost', trans: 'whipup', draw(ctx, u, S) { // almost nobody saw it
        const { k, W, v } = S, sa = S.at('saw');
        v.board(ctx, 'slate');
        ctx.save(); ctx.translate(W / 2, 880); ctx.beginPath(); ctx.moveTo(-260, 0); ctx.quadraticCurveTo(0, -200, 260, 0); ctx.quadraticCurveTo(0, 200, -260, 0); ctx.closePath(); k.fillStroke(ctx, '#fbf7ec', k.P.ink, 6); k.circle(ctx, 0, 0, 90, '#2f5fa8', k.P.ink, 4); k.circle(ctx, 0, 0, 40, '#1a1410', null); ctx.restore();
        v.cross(ctx, W / 2, 880, 300, tween(u, sa - 0.1, sa + 0.3));
        v.headline(ctx, 'Almost *nobody*', W / 2, 1180, 86, { at: 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 7.20 "1943."
    start: 7.0, title: 'The Year 1943', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1943');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 820, 1930, 1943, tween(u, yr - 0.2, yr + 0.5), { size: 230, comma: false });
      v.underline(ctx, W / 2 - 260, 940, 520, tween(u, yr + 0.4, yr + 0.8));
    },
  },
  { // 8.62 "Artist J. Howard Miller makes it for Westinghouse,"
    start: 8.4, title: 'J. Howard Miller',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ar = S.at('Artist');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'J. Howard Miller', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...MILLER, s: 2.5, armF: [1.4, 0.3] }); });
        v.label(ctx, 'THE ARTIST', W / 2, 500, W / 2, 560, tween(u, ar, ar + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'makes', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, we = S.at('Westinghouse');
        v.board(ctx, 'grid');
        v.cutout(ctx, 340, 900, { w: 460, h: 600, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.wcdiPoster(c, 0, 0, 400, { k: tween(u, 0, 1.2) }));
        v.cutout(ctx, 790, 900, { w: 400, h: 160, at: we - 0.3, enter: 'pop', border: 10, rot: 0.04 }, c => { c.fillStyle = '#20408f'; c.fillRect(-180, -60, 360, 120); c.fillStyle = '#fbf7ec'; c.font = '400 34px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WESTINGHOUSE', 0, 4); });
        v.label(ctx, 'FOR A COMPANY', 790, 1130, 790, 990, tween(u, we, we + 0.4), { mono: true, size: 28 });
      } },
    ],
  },
  { // 12.08 "a company with factories supplying the war."
    start: 11.9, title: 'The War Factories', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, fa = S.at('factories'), wa = S.at('war.');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 3; i++) v.cutout(ctx, 200 + i * 340, 1000, { w: 320, h: 300, at: fa - 0.3 + i * 0.12, enter: 'up', border: 10 }, c => k.factory(c, 0, 120, 280, 200, S.t + i, true));
      v.headline(ctx, 'Supplying the *war*', W / 2, 560, 84, { at: wa - 0.4 });
      v.label(ctx, 'WAR PRODUCTION', W / 2, 1130, W / 2, 1060, tween(u, wa, wa + 0.4), { mono: true, size: 30, color: v.VP.red });
    },
  },
  { // 14.82 "The goal? Keep workers motivated."
    start: 14.7, title: 'Keep Them Going',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, go = S.at('goal');
        v.board(ctx, 'grid');
        v.headline(ctx, 'The *goal*?', W / 2, 880, 130, { at: go - 0.2 });
      } },
      { at: 'Keep', trans: 'stack', draw(ctx, u, S) {
        const { k, W, H, v } = S, mo = S.at('motivated');
        brickWall(ctx, k, W, H);
        k.wcdiPoster(ctx, W / 2, 720, 300);
        for (let i = 0; i < 4; i++) k.figure(ctx, 160 + i * 250, 1260, { ...WORKER(i), s: 1.2, armF: u > mo ? [2.4, 0.3] : [0.6, 0.6], mood: u > mo ? 'happy' : undefined, look: -0.3 });
        v.label(ctx, 'MOTIVATED', 840, 480, 700, 600, tween(u, mo, mo + 0.4), { mono: true, size: 34, color: v.VP.hi });
      } },
    ],
  },
  { // 17.88 "It hangs in a few of their factories. For just two weeks."
    start: 17.7, title: 'Two Weeks',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, W, H, v } = S, fe = S.at('few');
        brickWall(ctx, k, W, H);
        v.cutout(ctx, W / 2, 860, { w: 460, h: 600, at: 0, enter: 'drop', border: 10 }, c => k.wcdiPoster(c, 0, 0, 400));
        v.pin(ctx, W / 2, 570);
        v.label(ctx, 'A FEW FACTORIES', W / 2, 1130, W / 2, 1060, tween(u, fe, fe + 0.4), { mono: true, size: 32, color: v.VP.hi });
      } },
      { at: 'For', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, tw = S.at('two');
        v.board(ctx, 'cream');
        for (let i = 0; i < 14; i++) { const x = 150 + (i % 7) * 130, y = 760 + Math.floor(i / 7) * 150; k.rect(ctx, x - 55, y - 60, 110, 120, '#fbf7ec', k.P.ink, 3); ctx.fillStyle = '#2a2622'; ctx.font = '400 34px ArchivoBlack'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x, y); v.cross(ctx, x, y, 50, tween(u, tw - 0.4 + i * 0.07, tw - 0.2 + i * 0.07)); }
        v.counter(ctx, W / 2, 520, 0, 2, tween(u, tw - 0.2, tw + 0.3), { size: 140, suffix: ' weeks', comma: false });
        v.label(ctx, 'FEBRUARY 1943', W / 2, 1130, W / 2, 1060, tween(u, 0.4, 0.8), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 22.32 "Then it disappears."
    start: 22.2, title: 'Gone', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, di = S.at('disappears');
      brickWall(ctx, k, W, H);
      const q = tween(u, di - 0.2, di + 0.8);
      ctx.save(); ctx.globalAlpha *= 1 - q; ctx.translate(0, q * 200); k.wcdiPoster(ctx, W / 2, 860, 400, { rot: q * 0.3 }); ctx.restore();
      k.stamp(ctx, 'GONE', W / 2, 860, 130, tween(u, di + 0.4, di + 0.7), -0.12, v.VP.red);
    },
  },
  { // 24.74 "At the time, America's Rosie the Riveter was someone else: a hit song, and a famous Norman Rockwell painting."
    start: 24.6, title: 'The Other Rosie',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, ti = S.at('time');
        v.board(ctx, 'grid');
        v.headline(ctx, 'At the *time*…', W / 2, 880, 110, { at: ti - 0.3 });
      } },
      { at: 'Rosie', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, el = S.at('else');
        v.board(ctx, 'kraft');
        v.headline(ctx, '"Rosie the Riveter"', W / 2, 520, 80, { at: 0.05, maxW: 900 });
        v.cutout(ctx, W / 2, 940, { w: 460, h: 600, at: 0.1, enter: 'slap', border: 12 }, c => k.wcdiPoster(c, 0, 0, 400));
        v.cross(ctx, W / 2, 940, 260, tween(u, el - 0.2, el + 0.2));
        v.label(ctx, 'NOT THIS ONE', 860, 1130, 700, 1060, tween(u, el, el + 0.4), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'hit', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 900, { w: 500, h: 640, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => songSheet(c, k));
        v.label(ctx, 'A HIT SONG · 1942', W / 2, 500, W / 2, 560, tween(u, 0.2, 0.6), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'Norman', trans: 'whip', source: 'Magazine cover, May 1943', draw(ctx, u, S) {
        const { k, W, v } = S, ro = S.at('Rockwell');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 520, h: 700, at: 0, enter: 'drop', border: 12, rot: 0.03 }, c => k.magazine(c, 0, 0, 440, 0, 'WEEKLY MAGAZINE', '#c4371f'));
        v.label(ctx, 'A NORMAN ROCKWELL PAINTING', W / 2, 500, W / 2, 560, tween(u, ro, ro + 0.4), { mono: true, size: 28, color: v.VP.red });
      } },
    ],
  },
  { // 32.66 "Then, in the 1980s, the old poster is rediscovered."
    start: 32.5, title: 'Found Again · 1980s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1980s');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 1080, 880, 1940, 1990, tween(u, 0, 0.5), [{ y: 1943, text: 'two weeks', k: tween(u, 0.1, 0.3) }, { y: 1982, text: 'found again', k: tween(u, yr, yr + 0.3), color: v.VP.red }], { step: 10 });
        v.counter(ctx, W / 2, 680, 1943, 1982, tween(u, yr - 0.4, yr + 0.4), { size: 200, comma: false });
      } },
      { at: 'old', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, re = S.at('rediscovered');
        v.board(ctx, 'cream');
        v.clipping(ctx, 380, 880, 560, 700, { kind: 'news', masthead: 'Weekend Magazine', date: '1982', headline: 'Wartime\nPoster Art', headSize: 54, textSize: 26, lines: ['An old factory poster', 'is found again.'], hiLine: 1, hiK: tween(u, re, re + 0.6), rot: -0.03, at: 0, enter: 'slap' });
        v.cutout(ctx, 820, 900, { w: 320, h: 420, at: re - 0.3, enter: 'pop', border: 10, rot: 0.05 }, c => k.wcdiPoster(c, 0, 0, 280, { age: 0.3 }));
      } },
    ],
  },
  { // 36.94 "Copies spread everywhere."
    start: 36.8, title: 'Copies Everywhere', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ev = S.at('everywhere');
      v.board(ctx, 'cork');
      const n = Math.round(lerp(1, 24, tween(u, 0, ev + 0.4)));
      for (let i = 0; i < n; i++) { const x = 130 + (i % 6) * 165, y = 660 + Math.floor(i / 6) * 160; ctx.save(); ctx.translate(x, y); ctx.rotate(((i * 37) % 9 - 4) * 0.03); k.wcdiPoster(ctx, 0, 0, 130); ctx.restore(); }
      v.headline(ctx, 'Copies *everywhere*', W / 2, 480, 80, { at: ev - 0.4 });
    },
  },
  { // 38.98 "People start calling her Rosie the Riveter."
    start: 38.8, title: 'They Call Her Rosie', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, ro = S.at('Rosie');
      v.board(ctx, 'grid');
      v.cutout(ctx, 400, 900, { w: 520, h: 680, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => k.wcdiPoster(c, 0, 0, 460));
      v.label(ctx, 'ROSIE THE RIVETER', 830, 560, 560, 780, tween(u, ro - 0.2, ro + 0.3), { mono: true, size: 30, color: v.VP.red });
      v.headline(ctx, 'A new *name*', 830, 1180, 70, { at: ro + 0.2, maxW: 400 });
    },
  },
  { // 41.96 "She becomes a symbol of women's strength."
    start: 41.8, title: 'A Symbol of Strength', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, W, v } = S, st = S.at('strength');
      v.board(ctx, 'lapis');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3)), W / 2, 880);
      S.fx.rays(ctx, W / 2, 880, u, { color: '#ecd57a', alpha: 0.16 });
      v.cutout(ctx, W / 2, 900, { w: 500, h: 640, at: 0, border: 12 }, c => k.wcdiPoster(c, 0, 0, 450));
      v.headline(ctx, "A symbol of women's *strength*", W / 2, 480, 66, { at: st - 0.5, maxW: 960, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 45.08 "A poster almost nobody saw became one of the most famous images in American history."
    start: 44.9, title: 'In the History Books',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: '1943 · ALMOST NOBODY', draw: (c, w, h) => { brickWall(c, k, w, h); k.wcdiPoster(c, w / 2, h / 2, h * 0.5, { age: 0.2 }); } },
          { at: be - 0.3, label: 'TODAY · EVERYWHERE', draw: (c, w, h) => { c.fillStyle = '#ecd57a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) k.wcdiPoster(c, 70 + i * (w - 140) / 5, h / 2 + (i % 2) * 20, 110, { rot: (i - 2.5) * 0.05 }); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'most', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 940, { w: 520, h: 680, at: 0, enter: 'drop', border: 12 }, c => k.wcdiPoster(c, 0, 0, 460));
        v.headline(ctx, 'One of the most *famous* images', W / 2, 500, 68, { at: 0.1, maxW: 960 });
      } },
    ],
  },
  { // 52.00 outro
    start: 51.8, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1110, { w: 220, h: 290, at: 0.6, enter: 'pop', border: 10 }, c => k.wcdiPoster(c, 0, 0, 190));
    },
  },
];

export const sfx = [
  { t: 0.08, type: 'pin', gain: 0.35 }, { t: 1.2, type: 'shutter', gain: 0.35 }, { t: 2.1, type: 'marker', gain: 0.4 }, { t: 2.8, type: 'counter', gain: 0.3 }, { t: 4.3, type: 'swish', gain: 0.3 }, { t: 5.0, type: 'marker', gain: 0.4 },
  { t: 7.3, type: 'counter', gain: 0.35 },
  { t: 8.7, type: 'shutter', gain: 0.3 }, { t: 10.1, type: 'pen', gain: 0.35 }, { t: 10.9, type: 'pop', gain: 0.35 },
  { t: 12.7, type: 'clank', gain: 0.35 }, { t: 13.9, type: 'pin', gain: 0.3 },
  { t: 15.0, type: 'ding', gain: 0.35 }, { t: 16.5, type: 'crowd', gain: 0.3 },
  { t: 18.0, type: 'pin', gain: 0.35 }, { t: 20.8, type: 'tick', gain: 0.3 }, { t: 21.2, type: 'marker', gain: 0.35 },
  { t: 23.0, type: 'rip', gain: 0.45 }, { t: 23.5, type: 'stamp', gain: 0.5 },
  { t: 25.0, type: 'whoosh', gain: 0.3 }, { t: 27.9, type: 'marker', gain: 0.4 }, { t: 28.8, type: 'strum', gain: 0.35 }, { t: 30.4, type: 'paper', gain: 0.35 },
  { t: 33.4, type: 'counter', gain: 0.35 }, { t: 35.5, type: 'paper', gain: 0.4 },
  { t: 37.0, type: 'pop', gain: 0.3 }, { t: 37.3, type: 'pop', gain: 0.3 }, { t: 37.6, type: 'pop', gain: 0.3 },
  { t: 40.3, type: 'pen', gain: 0.4 }, { t: 43.8, type: 'sparkle', gain: 0.4 },
  { t: 45.5, type: 'swish', gain: 0.3 }, { t: 46.8, type: 'swish', gain: 0.3 }, { t: 48.5, type: 'riser', gain: 0.3 }, { t: 50.3, type: 'gong', gain: 0.35 },
  { t: 52.1, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 108, root: 'F', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 7.0, mood: 'intro' }, { from: 7.0, to: 22.2, mood: 'groove' }, { from: 22.2, to: 32.5, mood: 'sad' },
    { from: 32.5, to: 44.9, mood: 'drive' }, { from: 44.9, to: 51.8, mood: 'triumph' }, { from: 51.8, to: 56.2, mood: 'end' },
  ],
};
