// "The Code That Was Never Broken" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). The Navajo Code Talkers stay
// Ottoman miniatures, shown with respect in WWII Marine uniforms; the evidence is
// on the Vox desk: the field radio, the 29 recruits, word cards with the
// well-documented English meanings (not Navajo spellings), the Pacific map, the
// "classified" folder and the 1968 declassification. The woven rug from the
// original (a generic pattern) stays as the closing image.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in 1942 Philip Johnston, a missionary's son
// raised on the Navajo reservation, proposed using the Navajo language as a code;
// the Marine Corps recruited 29 Navajo men (the "Original 29"), who built a code
// inside their language in which everyday words stood for military terms
// (e.g. "turtle" = tank, "iron fish" = submarine, "hummingbird" = fighter
// plane); it was used across the Pacific and never broken; the code talkers were
// told to keep it secret, and it was declassified in 1968 (National WWII Museum;
// Naval History and Heritage Command; CIA).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Code That Was Never Broken',
  slug: 'code-talkers-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 53.3,
  voice: 'voice.mp3',
  seed: 31,
  captionChars: 18,
  hook: { text: 'A code nobody *BROKE*', label: 'CODE TALKERS' },
  brandKit: '',
  outro: { at: 51.5 },
};

const GREEN = '#5e6a44', SKINS = ['#a86c45', '#8a5a3c', '#b07a52', '#9a6440', '#a86c45', '#8a5a3c'];
const MARINE = i => ({ robe: GREEN, robeP: 'stripes', robePc: '#55603c', inner: '#6e7a52', sash: '#3a3a2a', hat: i % 3 === 2 ? 'shorthair' : 'helmet', hair: '#1a1a1a', skin: SKINS[i % 6] });
const JOHNSTON = { robe: '#6a5a44', robeP: 'dots', robePc: '#8a7a5e', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#5a4a3a', skin: '#f1d1a8' };
const RUG = ['#9a2a1e', '#efe6cf', '#2a2a2a', '#b0532e'];
const NAVAJO = [-109.6, 36.2];
const ISLANDS = [['Guadalcanal', [160.0, -9.5]], ['Saipan', [145.7, 15.2]], ['Iwo Jima', [141.3, 24.8]], ['Okinawa', [127.8, 26.4]]];

// a word card: everyday word → military meaning
function wordCard(c, k, from, to, q, icon) {
  c.fillStyle = '#fbf7ec'; c.fillRect(-440, -110, 880, 220); c.strokeStyle = '#2a2622'; c.lineWidth = 3; c.strokeRect(-440, -110, 880, 220);
  c.save(); c.translate(-330, 0); icon(c); c.restore();
  c.fillStyle = '#2a2622'; c.font = '400 46px ArchivoBlack'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(from, -220, -34);
  c.save(); c.globalAlpha *= q; c.fillStyle = '#b3261a'; c.fillText('= ' + to, -220, 38); c.restore();
}
// generic "secret" document stamp-ready folder
function folder(c, k, label) {
  c.fillStyle = '#d8b878'; c.beginPath(); c.moveTo(-300, -200); c.lineTo(-120, -200); c.lineTo(-90, -230); c.lineTo(80, -230); c.lineTo(110, -200); c.lineTo(300, -200); c.lineTo(300, 220); c.lineTo(-300, 220); c.closePath(); c.fill(); c.strokeStyle = '#2a2622'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#2a2622'; c.font = '400 40px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, -120);
}

export const scenes = [
  { // 0.02 "In World War II, one code was never broken, and it was built by 29 Navajo Marines." — the hook montage
    start: 0, title: 'A Code Never Broken',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the field radio
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.cam(lerp(1.1, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 920);
        S.fx.rays(ctx, W / 2, 1000, u, { color: '#c9e08a', alpha: 0.12 });
        k.fieldRadio(ctx, W / 2, 1120, 3.6, 1, S.t);
      } },
      { at: /^II,/, trans: 'flashcut', draw(ctx, u, S) { // archive film: the Pacific
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); k.waves(c, 0, h * 0.62, w, h * 0.38, S.t, P.water, P.waterLight); k.palm(c, w * 0.2, h * 0.64, h * 0.4, S.t); for (let i = 0; i < 3; i++) k.figure(c, w * (0.45 + i * 0.16), h * 0.98, { ...MARINE(i), s: 0.55 }); }, { tone: 'bw', label: 'PACIFIC · 1940s' });
      } },
      { at: 'code', trans: 'slam', draw(ctx, u, S) { // a scrambled message
        const { W, v } = S;
        v.board(ctx, 'grid');
        const R = 'XQJ7 KZ9P WV2R ML4T HD8N YB3C'.split(' ');
        ctx.save(); ctx.font = '400 70px ArchivoBlack'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a2622';
        R.forEach((g, i) => { const gg = g.split('').map((ch, j) => String.fromCharCode(65 + ((ch.charCodeAt(0) + Math.floor(S.t * 12) + j * 3) % 26))).join(''); ctx.fillText(gg, 300 + (i % 2) * 480, 760 + Math.floor(i / 2) * 150); });
        ctx.restore();
        v.label(ctx, 'A SECRET CODE', W / 2, 1130, W / 2, 1060, tween(u, 0.2, 0.5), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'never', trans: 'stack', draw(ctx, u, S) { // never broken
        const { k, W, v } = S, br = S.at('broken');
        v.board(ctx, 'kraft');
        k.padlock(ctx, W / 2, 1000, 3.2, 0, '#c9a227');
        k.stamp(ctx, 'NEVER BROKEN', W / 2, 660, 80, tween(u, br, br + 0.3), -0.1, v.VP.red);
      } },
      { at: 'built', trans: 'whipup', draw(ctx, u, S) { // 29 Navajo Marines
        const { k, W, v } = S, ma = S.at('Marines.');
        v.board(ctx, 'cream');
        v.counter(ctx, W / 2, 560, 0, 29, tween(u, 0.3, 1.0), { size: 170, comma: false, label: 'Navajo Marines' });
        for (let i = 0; i < 5; i++) v.cutout(ctx, 140 + i * 200, 1280, { w: 190, h: 500, ox: 95, oy: 480, at: 0.2 + i * 0.12, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...MARINE(i), s: 1.2 }));
        v.underline(ctx, W / 2 - 240, 700, 480, tween(u, ma - 0.2, ma + 0.3));
      } },
    ],
  },
  { // 8.22 "1942."
    start: 7.9, title: 'The Year 1942', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1942');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 820, 1930, 1942, tween(u, yr - 0.3, yr + 0.4), { size: 230, comma: false });
      v.underline(ctx, W / 2 - 260, 940, 520, tween(u, yr + 0.3, yr + 0.8));
    },
  },
  { // 10.14 "Philip Johnston, a missionary's son who grew up speaking Navajo, has an idea."
    start: 9.9, title: 'Philip Johnston',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, so = S.at('son');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'Philip Johnston', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...JOHNSTON, s: 2.5, armF: [0.8, 0.3] }); });
        v.label(ctx, "A MISSIONARY'S SON", W / 2, 470, W / 2, 540, tween(u, so - 0.3, so + 0.1), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'grew', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, sp = S.at('speaking');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-105, 37], span: 24, cities: [{ at: NAVAJO, name: 'Navajo Nation', k: tween(u, sp - 0.3, sp + 0.1), dy: -60 }] });
      } },
      { at: 'has', trans: 'slam', draw(ctx, u, S) {
        const { W, v } = S, id = S.at('idea');
        v.board(ctx, 'grid');
        v.headline(ctx, 'An *idea*', W / 2, 880, 130, { at: id - 0.2 });
      } },
    ],
  },
  { // 15.26 "Use the Navajo language as a secret code. The Marines say yes."
    start: 15.1, title: 'A Language as a Code',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, se = S.at('secret');
        v.board(ctx, 'kraft');
        v.headline(ctx, 'A language as a *code*', W / 2, 520, 80, { at: 0.1, maxW: 900 });
        k.padlock(ctx, W / 2, 1000, 2.6, 0, '#c9a227');
        v.label(ctx, 'SECRET', W / 2, 1130, W / 2, 1060, tween(u, se, se + 0.4), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: /^Marines$/, trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ye = S.at('yes.');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 880, 760, 620, { kind: 'ledger', masthead: 'U.S. Marine Corps', date: '1942', headline: 'Navajo\nCode Plan', headSize: 72, textSize: 30, lines: ['Recruit Navajo speakers.'], rot: -0.02, at: 0, enter: 'slap' });
        k.stamp(ctx, 'APPROVED', W / 2, 980, 100, tween(u, ye - 0.2, ye + 0.1), -0.12, '#2f7f3a');
      } },
    ],
  },
  { // 20.90 "They recruit 29 young Navajo men."
    start: 20.8, title: 'The First Twenty-Nine', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, tw = S.at('29'), me = S.at('men.');
      v.board(ctx, 'cream');
      const n = Math.round(29 * tween(u, tw - 0.2, me + 0.2));
      for (let i = 0; i < n; i++) { const x = 150 + (i % 6) * 156, y = 700 + Math.floor(i / 6) * 120; k.circle(ctx, x, y - 30, 22, SKINS[i % 6], k.P.ink, 2); k.rect(ctx, x - 30, y - 8, 60, 50, GREEN, k.P.ink, 2); }
      v.counter(ctx, W / 2, 520, 0, 29, tween(u, tw - 0.2, me + 0.2), { size: 130, comma: false, label: 'the "Original 29"' });
    },
  },
  { // 23.86 "They build a code inside their own language."
    start: 23.7, title: 'Woven Into the Language', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, la = S.at('language.');
      v.board(ctx, 'grid');
      v.cutout(ctx, W / 2, 920, { w: 600, h: 620, at: 0, enter: 'slap', border: 12 }, c => k.loomRug(c, 0, 0, 440, 480, tween(u, 0, 3.0), { bands: RUG }));
      v.headline(ctx, 'A code inside a *language*', W / 2, 500, 76, { at: la - 0.6, maxW: 920 });
    },
  },
  { // 27.00 "Everyday Navajo words become military terms."
    start: 26.9, title: 'Everyday Words', trans: 'slam', source: 'Navajo Code Talkers dictionary (English meanings)',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, be = S.at('become'), te = S.at('terms.');
      v.board(ctx, 'cream');
      const cards = [
        ['TURTLE', 'TANK', c => { k.ellipse(c, 0, 0, 60, 40, 0, '#3d6b4f', P.ink, 3); k.circle(c, 62, -6, 16, '#5a8a6a', P.ink, 2); }],
        ['IRON FISH', 'SUBMARINE', c => { k.ellipse(c, 0, 0, 70, 26, 0, '#7a8590', P.ink, 3); c.beginPath(); c.moveTo(-70, 0); c.lineTo(-100, -24); c.lineTo(-100, 24); c.closePath(); k.fillStroke(c, '#7a8590', P.ink, 3); }],
        ['HUMMINGBIRD', 'FIGHTER PLANE', c => { k.ellipse(c, 0, 0, 40, 18, -0.3, '#2f7f7a', P.ink, 3); k.ellipse(c, -6, -26, 30, 10, -1.0, '#4f9f9a', P.ink, 2); c.beginPath(); c.moveTo(36, -12); c.lineTo(80, -24); k.stroke(c, P.ink, 3); }],
      ];
      cards.forEach(([a, b, icon], i) => v.cutout(ctx, W / 2, 600 + i * 235, { w: 900, h: 230, at: i * 0.25, enter: i % 2 ? 'right' : 'left', border: 8 }, c => wordCard(c, k, a, b, tween(u, be + i * 0.25, be + 0.3 + i * 0.25), icon)));
      v.label(ctx, 'MILITARY TERMS', W / 2, 460, W / 2, 500, tween(u, te - 0.3, te + 0.1), { mono: true, size: 30, color: v.VP.red });
    },
  },
  { // 30.32 "In battles across the Pacific, they send message after message."
    start: 30.2, title: 'Across the Pacific',
    shots: [
      { trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, pa = S.at('Pacific');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 1.0, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [146, 10], span: 45, cities: ISLANDS.map(([name, at], i) => ({ at, name, k: tween(u, pa - 0.4 + i * 0.25, pa - 0.1 + i * 0.25), dy: -50 })) });
      } },
      { at: 'they', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, me = S.at('message');
        v.board(ctx, 'slate');
        k.fieldRadio(ctx, W / 2, 900, 3.0, 1, S.t);
        for (let i = 0; i < 4; i++) { const q = ((u - me) * 0.9 + i / 4) % 1; if (u > me) { ctx.save(); ctx.globalAlpha *= 1 - q; ctx.beginPath(); ctx.arc(W / 2, 760, 80 + q * 360, -2.4, -0.7); ctx.strokeStyle = '#c9e08a'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); } }
        v.headline(ctx, 'Message after *message*', W / 2, 470, 70, { at: me, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 920 });
      } },
    ],
  },
  { // 34.74 "The enemy never breaks the code."
    start: 34.6, title: 'Never Broken', trans: 'slam',
    draw(ctx, u, S) {
      const { k, W, v } = S, br = S.at('breaks');
      v.board(ctx, 'grid');
      k.padlock(ctx, W / 2, 960, 3.4, 0, '#c9a227');
      k.stamp(ctx, 'NEVER BROKEN', W / 2, 560, 90, tween(u, br, br + 0.3), -0.1, v.VP.red);
    },
  },
  { // 37.40 "But when they come home, they can't tell anyone."
    start: 37.3, title: 'Silence',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, ho = S.at('home');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 4; i++) v.cutout(ctx, 160 + i * 250, 1280, { w: 230, h: 560, ox: 115, oy: 540, at: i * 0.1, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...MARINE(i + 2), hat: 'shorthair', s: 1.4 }));
        v.headline(ctx, 'They come *home*', W / 2, 520, 86, { at: ho - 0.3 });
      } },
      { at: "can't", trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, an = S.at('anyone');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 660, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => folder(c, k, 'NAVAJO CODE'));
        k.stamp(ctx, 'CLASSIFIED', W / 2, 960, 90, tween(u, 0.2, 0.5), -0.12, v.VP.red);
        v.label(ctx, "THEY CAN'T TELL ANYONE", W / 2, 520, W / 2, 620, tween(u, an - 0.3, an + 0.1), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 40.60 "The code stays secret until 1968."
    start: 40.5, title: 'Secret Until 1968',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1968');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 1060, 880, 1940, 1970, tween(u, 0, 0.5), [{ y: 1942, text: 'the code', k: tween(u, 0.1, 0.3) }, { y: 1968, text: 'declassified', k: tween(u, yr - 0.1, yr + 0.3), color: v.VP.red }], { step: 5 });
        v.counter(ctx, W / 2, 700, 1942, 1968, tween(u, yr - 0.4, yr + 0.3), { size: 200, comma: false });
      } },
      { at: '1968', trans: 'seal', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 900, { w: 660, h: 520, at: 0, border: 12, rot: 0.02 }, c => folder(c, k, 'NAVAJO CODE'));
        k.stamp(ctx, 'DECLASSIFIED', W / 2, 960, 80, tween(u, 0.2, 0.5), -0.12, '#2f7f3a');
      } },
    ],
  },
  { // 44.42 "Their language became the code that helped win a war."
    start: 44.3, title: 'Their Language',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'THEIR LANGUAGE', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.loomRug(c, w / 2, h / 2, w * 0.4, h * 0.7, 1, { bands: RUG }); } },
          { at: be + 0.3, label: 'THE CODE', draw: (c, w, h) => { c.fillStyle = '#2a2f45'; c.fillRect(0, 0, w, h); k.fieldRadio(c, w / 2, h * 0.6, 1.8, 1, S.t); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'helped', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, wa = S.at('war.');
        v.board(ctx, 'lapis');
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ecd57a', alpha: 0.14 });
        for (let i = 0; i < 5; i++) k.figure(ctx, 140 + i * 200, 1260, { ...MARINE(i), s: 1.15 });
        v.headline(ctx, 'Helped win a *war*', W / 2, 560, 90, { at: wa - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 49.64 outro
    start: 49.5, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1110, { w: 300, h: 240, at: 0.6, enter: 'pop', border: 10 }, c => k.fieldRadio(c, 0, 20, 1.5, 1, S.t));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'static', gain: 0.25 }, { t: 0.7, type: 'shutter', gain: 0.35 }, { t: 1.6, type: 'typewriter', gain: 0.35 }, { t: 2.4, type: 'clank', gain: 0.35 }, { t: 2.9, type: 'stamp', gain: 0.5 },
  { t: 4.4, type: 'counter', gain: 0.35 }, { t: 5.8, type: 'footsteps', gain: 0.3 },
  { t: 8.2, type: 'counter', gain: 0.35 },
  { t: 10.2, type: 'shutter', gain: 0.3 }, { t: 12.6, type: 'pin', gain: 0.35 }, { t: 14.2, type: 'ding', gain: 0.4 },
  { t: 17.2, type: 'clank', gain: 0.35 }, { t: 19.9, type: 'stamp', gain: 0.5 },
  { t: 21.3, type: 'counter', gain: 0.35 }, { t: 22.9, type: 'footsteps', gain: 0.3 },
  { t: 24.3, type: 'scratch', gain: 0.3 }, { t: 25.7, type: 'marker', gain: 0.35 },
  { t: 27.3, type: 'pop', gain: 0.35 }, { t: 28.3, type: 'pop', gain: 0.35 }, { t: 28.8, type: 'pop', gain: 0.35 },
  { t: 31.4, type: 'pin', gain: 0.35 }, { t: 32.6, type: 'static', gain: 0.25 }, { t: 33.5, type: 'static', gain: 0.2 },
  { t: 35.7, type: 'stamp', gain: 0.55 },
  { t: 38.0, type: 'footsteps', gain: 0.3 }, { t: 39.0, type: 'stamp', gain: 0.45 },
  { t: 41.0, type: 'counter', gain: 0.3 }, { t: 42.3, type: 'stamp', gain: 0.5 },
  { t: 44.6, type: 'swish', gain: 0.3 }, { t: 46.2, type: 'swish', gain: 0.3 }, { t: 48.2, type: 'gong', gain: 0.35 },
  { t: 49.8, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 7.9, mood: 'intro' }, { from: 7.9, to: 20.8, mood: 'groove' }, { from: 20.8, to: 37.3, mood: 'drive' },
    { from: 37.3, to: 44.3, mood: 'sad' }, { from: 44.3, to: 49.5, mood: 'triumph' }, { from: 49.5, to: 53.3, mood: 'end' },
  ],
};
