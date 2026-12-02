// "How Taps Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN short:
// same voice and word timings). General Butterfield, bugler Oliver Norton and the
// soldiers stay Ottoman miniatures; the evidence is on the Vox desk: the myth
// clipping, the July 1862 calendar, the map of Harrison's Landing, the older
// call turned into the new one, the official name "Extinguish Lights", the 1891
// regulations. The real 1862 melody (public domain) is played by the `taps1` /
// `taps2` sounds. Respectful: no bodies shown.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): the "found in a dead soldier's pocket" story
// is a legend; in July 1862 at Harrison's Landing, Virginia, Union General
// Daniel Butterfield reworked an earlier call (the "Scott Tattoo") with his
// brigade bugler Oliver Willcox Norton as a new lights-out call; it spread to
// other units; its official name was "Extinguish Lights" but soldiers called
// it Taps; it was soon used at military funerals and became standard by 1891
// (Arlington National Cemetery; U.S. Army; Library of Congress).
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Taps Started',
  slug: 'taps-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 52.5,
  voice: 'voice.mp3',
  seed: 37,
  captionChars: 18,
  hook: { text: "Found in a soldier's *POCKET*?", label: 'TAPS' },
  brandKit: '',
  outro: { at: 50.7 },
};

const BLUE = '#2a3a6a', SKINS = ['#f1d1a8', '#e2b48a', '#8a5a3c', '#f1d1a8', '#c68a5e', '#e8c49a'];
const UNION = i => ({ robe: BLUE, robeP: 'stripes', robePc: '#33447a', inner: '#6a7aa8', sash: '#2a2a2a', hat: 'kepi', skin: SKINS[i % 6], mustache: i % 2 === 0 });
const BUTTERFIELD = { robe: BLUE, robeP: 'stripes', robePc: '#c9a227', inner: '#6a7aa8', sash: '#c9a227', hat: 'kepi', mustache: true, mustacheColor: '#4a3020', skin: '#f1d1a8' };
const NORTON = { ...UNION(1), mustache: false, skin: '#f1d1a8' };
const PLAY = { armF: [1.9, 2.4] };
const LANDING = [-77.25, 37.32];

// the camp by the river at night; out 0..1 puts the lanterns out
function nightCamp(c, k, P, W, t, out = 0) {
  k.nightSky(c, -20, -20, W + 40, 1340, t);
  k.moon(c, 840, 520, 40);
  k.waves(c, -20, 820, W + 40, 120, t, '#2f4060', '#5f7a9a', 14, 20);
  k.steamboat(c, 240, 880, 0.3, t, { smoke: false });
  c.fillStyle = '#2f3a2a'; c.fillRect(-20, 930, W + 40, 420);
  const n = 15;
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / 5), x = 110 + (i % 5) * 210 + (r % 2) * 70, y = 1010 + r * 100, s = 0.7 + r * 0.18;
    k.aTent(c, x, y, s, '#bdb5a0');
    k.lantern(c, x + 44 * s, y - 20 * s, 0.7 + r * 0.15, 1 - clamp(out * n - (i * 7) % n), t + i);
  }
}
// sheet of music: a title and a staff
function musicSheet(c, k, title, n, color = '#f6efdc') {
  c.fillStyle = color; c.fillRect(-300, -200, 600, 400);
  c.fillStyle = '#2a2622'; c.font = '400 40px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, 0, -140);
  k.staff(c, -260, -20, 520, n);
}

export const scenes = [
  { // 0.00 "You may have heard, Taps was found in a fallen soldier's pocket. That story is a legend." — the hook montage
    start: 0, title: 'A Story You May Have Heard',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the bugle
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.cam(lerp(1.1, 1.0, tween(u, 0, 0.5, ease.outCubic)), W / 2, 900);
        S.fx.rays(ctx, W / 2, 960, u, { color: '#ecd57a', alpha: 0.14 });
        k.bugle(ctx, W / 2 - 280, 1080, 4.6, -0.15);
      } },
      { at: 'Taps', trans: 'flashcut', draw(ctx, u, S) { // archive film: the camp
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { k.nightSky(c, 0, 0, w, h, S.t); c.fillStyle = '#2f3a2a'; c.fillRect(0, h * 0.7, w, h * 0.3); for (let i = 0; i < 4; i++) k.aTent(c, w * (0.15 + i * 0.24), h * 0.8, 0.6, '#bdb5a0'); k.figure(c, w * 0.5, h * 0.98, { ...NORTON, s: 0.6, ...PLAY }); }, { tone: 'sepia', label: 'UNION CAMP · 1862' });
      } },
      { at: 'found', trans: 'slam', draw(ctx, u, S) { // the legend: a sheet in a pocket
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1000, { w: 640, h: 440, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => musicSheet(c, k, 'A TUNE', 24));
        v.label(ctx, 'IN A POCKET?', W / 2, 680, W / 2, 760, tween(u, 0.3, 0.6), { mono: true, size: 34, color: v.VP.red });
      } },
      { at: 'fallen', trans: 'stack', draw(ctx, u, S) { // the clipping
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 1000, 760, 560, { kind: 'news', masthead: 'The Popular Story', date: 'RETOLD', headline: "Found in a\nsoldier's pocket", headSize: 56, textSize: 28, lines: ['A melody, they say…'], rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'That', trans: 'seal', draw(ctx, u, S) { // a legend
        const { k, W, v } = S, le = S.at('legend');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 880, 760, 560, { kind: 'news', masthead: 'The Popular Story', date: 'RETOLD', headline: "Found in a\nsoldier's pocket", headSize: 56, textSize: 28, lines: ['A melody, they say…'], rot: -0.02, at: 0 });
        k.stamp(ctx, 'LEGEND', W / 2, 900, 120, tween(u, le - 0.2, le + 0.1), -0.15, v.VP.red);
      } },
    ],
  },
  { // 6.18 "Here's the real one."
    start: 6.0, title: 'The Real One', trans: 'zoom',
    draw(ctx, u, S) {
      const { W, v } = S, re = S.at('real');
      v.board(ctx, 'cream');
      v.headline(ctx, "Here's the *real* one", W / 2, 880, 96, { at: re - 0.3, maxW: 900 });
      v.underline(ctx, W / 2 - 300, 980, 600, tween(u, re + 0.2, re + 0.7));
    },
  },
  { // 8.02 "July 1862, Virginia. The Civil War."
    start: 7.8, title: 'Virginia · July 1862',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, yr = S.at('1862');
        v.board(ctx, 'grid');
        v.cutout(ctx, 330, 880, { w: 460, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 400, 'JUL', '1862'));
        v.counter(ctx, 790, 900, 1850, 1862, tween(u, yr - 0.2, yr + 0.5), { size: 130, comma: false });
      } },
      { at: 'Virginia', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, wa = S.at('War.');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-77.4, 37.6], span: 4, detail: '10m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: LANDING, name: "Harrison's Landing", k: tween(u, 0.2, 0.5), dy: -60 }] });
        v.label(ctx, 'THE CIVIL WAR', W / 2, 1130, W / 2, 1060, tween(u, wa - 0.4, wa), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 12.96 "Union General Daniel Butterfield's brigade is camped at Harrison's Landing. Butterfield wants a new lights-out call."
    start: 12.9, title: 'General Butterfield',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'Gen. Daniel Butterfield', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...BUTTERFIELD, s: 2.5, armF: [0.8, 0.3] }); });
      } },
      { at: 'camped', trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, ha = S.at("Harrison's");
        nightCamp(ctx, k, P, W, S.t, 0);
        v.label(ctx, "HARRISON'S LANDING", W / 2, 620, W / 2, 900, tween(u, ha - 0.2, ha + 0.2), { mono: true, size: 32, color: v.VP.hi });
      } },
      { at: /^Butterfield$/, trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, li = S.at('lights-out');
        v.board(ctx, 'slate');
        for (let i = 0; i < 5; i++) k.lantern(ctx, 200 + i * 170, 900, 1.6, 1 - tween(u, li + i * 0.12, li + 0.2 + i * 0.12), S.t + i);
        v.headline(ctx, 'A new *lights-out* call', W / 2, 560, 80, { at: li - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 900 });
      } },
    ],
  },
  { // 20.38 "So he reworks an older tune with his brigade bugler, Oliver Norton."
    start: 20.3, title: 'Reworking an Old Call',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ol = S.at('older');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 640, { w: 620, h: 420, at: 0, enter: 'slap', border: 10, rot: -0.03 }, c => musicSheet(c, k, 'AN OLDER CALL', 24, '#e8dcc0'));
        v.arrow(ctx, W / 2, 860, W / 2, 900, tween(u, ol, ol + 0.4), v.VP.red, 10, 0);
        v.cutout(ctx, W / 2, 1100, { w: 620, h: 420, at: ol + 0.3, enter: 'slap', border: 10, rot: 0.03 }, c => musicSheet(c, k, 'A NEW CALL', 24));
      } },
      { at: 'Oliver', trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: 0.02, caption: 'Oliver W. Norton', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...NORTON, s: 2.5, ...PLAY }); k.bugle(c, w / 2 + 60, h - 560, 0.9, -0.3); });
        v.label(ctx, 'BRIGADE BUGLER', W / 2, 470, W / 2, 540, tween(u, 0.2, 0.6), { mono: true, size: 32, color: v.VP.red });
      } },
    ],
  },
  { // 25.10 "That night, Norton plays it for the first time."
    start: 25.0, title: 'The First Time', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, pl = S.at('plays');
      nightCamp(ctx, k, P, W, S.t, tween(u, pl, pl + 2.6));
      k.figure(ctx, W / 2, 1300, { ...NORTON, s: 1.1, ...PLAY });
      k.bugle(ctx, W / 2 + 30, 860, 0.5, -0.3);
      v.headline(ctx, 'The first *time*', W / 2, 560, 86, { at: pl + 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 28.48 "Soon, other units copy it."
    start: 28.4, title: 'Other Camps Follow', trans: 'stack',
    draw(ctx, u, S) {
      const { k, v } = S, co = S.at('copy');
      v.board(ctx, 'cork');
      v.split(ctx, [0, 1, 2].map(i => ({ at: 0.05 + i * (co - 0.2) / 2, label: i ? '' : 'OTHER UNITS', draw: (c, w, h) => { k.nightSky(c, 0, 0, w, h, S.t + i); c.fillStyle = '#2f3a2a'; c.fillRect(0, h * 0.7, w, h * 0.3); k.aTent(c, w * 0.3, h * 0.8, 0.55, '#bdb5a0'); k.figure(c, w * 0.62, h - 4, { ...UNION(i + 2), s: 0.55, ...PLAY }); } })), { cols: true, gap: 16, area: [0, 520, 1080, 700] });
    },
  },
  { // 30.86 "Its official name? Extinguish Lights. But soldiers call it Taps."
    start: 30.8, title: 'Its Official Name',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, na = S.at('name');
        v.board(ctx, 'grid');
        v.headline(ctx, 'Official *name*?', W / 2, 880, 110, { at: na - 0.3, maxW: 900 });
      } },
      { at: 'Extinguish', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, li = S.at('Lights.');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 880, 760, 600, { kind: 'ledger', masthead: 'Bugle Calls', date: 'OFFICIAL', headline: 'Extinguish\nLights', headSize: 76, textSize: 30, lines: [], rot: -0.02, at: 0, enter: 'slap' });
        k.lantern(ctx, 880, 1080, 1.4, 1 - tween(u, li, li + 0.4), S.t);
      } },
      { at: 'But', trans: 'seal', draw(ctx, u, S) {
        const { k, W, v } = S, ta = S.at('Taps.');
        v.board(ctx, 'slate');
        v.headline(ctx, 'Soldiers call it', W / 2, 600, 66, { at: 0.05, color: v.VP.cream });
        k.stamp(ctx, 'TAPS', W / 2, 900, 200, tween(u, ta - 0.2, ta + 0.1), -0.08, '#ecd57a');
      } },
    ],
  },
  { // 36.78 "Before long, it's played at military funerals."
    start: 36.7, title: 'At the Graveside', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fu = S.at('funerals');
      k.goldSky(ctx, -20, -20, W + 40, 1340, S.t);
      ctx.fillStyle = P.sage; ctx.fillRect(-20, 1000, W + 40, 400);
      for (let i = 0; i < 4; i++) k.headstone(ctx, 560 + i * 130, 1120 + (i % 2) * 20, 0.8);
      k.usFlag(ctx, 190, 640, 220, S.t);
      ctx.beginPath(); ctx.moveTo(190, 640); ctx.lineTo(190, 1080); k.stroke(ctx, P.ink, 6);
      k.figure(ctx, 340, 1260, { ...UNION(3), s: 1.05, ...PLAY });
      v.label(ctx, 'MILITARY FUNERALS', W / 2, 520, 700, 980, tween(u, fu - 0.2, fu + 0.2), { mono: true, size: 32, color: v.VP.red });
    },
  },
  { // 39.88 "By 1891, it's a standard part of them."
    start: 39.8, title: 'Regulations · 1891',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1891');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 1060, 880, 1860, 1900, tween(u, 0, 0.5), [{ y: 1862, text: 'first played', k: tween(u, 0.1, 0.3) }, { y: 1891, text: 'standard', k: tween(u, yr, yr + 0.3), color: v.VP.red }], { step: 10 });
        v.counter(ctx, W / 2, 700, 1862, 1891, tween(u, yr - 0.2, yr + 0.5), { size: 200, comma: false });
      } },
      { at: 'standard', trans: 'stack', source: 'U.S. Army regulations, 1891', draw(ctx, u, S) {
        const { W, v } = S, pa = S.at('part');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 880, 760, 640, { kind: 'ledger', masthead: 'Army Regulations', date: '1891', headline: 'Military\nFunerals', headSize: 70, textSize: 30, lines: ['Taps is sounded', 'at the grave.'], hiLine: 0, hiK: tween(u, pa - 0.2, pa + 0.4), rot: 0.02, at: 0, enter: 'slap' });
      } },
    ],
  },
  { // 43.08 "A bedtime bugle call that became America's song of goodbye."
    start: 43.0, title: 'A Song of Goodbye',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A BEDTIME CALL', draw: (c, w, h) => { k.nightSky(c, 0, 0, w, h, S.t); for (let i = 0; i < 4; i++) { k.aTent(c, w * (0.15 + i * 0.24), h * 0.9, 0.6, '#bdb5a0'); k.lantern(c, w * (0.15 + i * 0.24) + 30, h * 0.84, 0.6, 0.3, S.t + i); } } },
          { at: be - 0.3, label: 'A SONG OF GOODBYE', draw: (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); c.fillStyle = P.sage; c.fillRect(0, h * 0.75, w, h * 0.25); for (let i = 0; i < 5; i++) k.headstone(c, w * (0.3 + i * 0.13), h * 0.92, 0.6); k.figure(c, w * 0.14, h - 4, { ...UNION(0), s: 0.6, ...PLAY }); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'song', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, go = S.at('goodbye');
        v.board(ctx, 'slate');
        S.cam(lerp(1.0, 1.08, tween(u, 0, 2)), W / 2, 880);
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ecd57a', alpha: 0.14 });
        k.bugle(ctx, W / 2 - 280, 1060, 4.6, -0.15);
        v.headline(ctx, "America's song of *goodbye*", W / 2, 520, 74, { at: go - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 920 });
      } },
    ],
  },
  { // 48.42 outro
    start: 48.2, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1090, { w: 340, h: 200, at: 0.6, enter: 'pop', border: 10 }, c => k.bugle(c, -120, 40, 1.6, -0.1));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'chime', gain: 0.3 }, { t: 0.9, type: 'shutter', gain: 0.35 }, { t: 1.5, type: 'slam', gain: 0.35 }, { t: 2.2, type: 'paper', gain: 0.35 }, { t: 5.2, type: 'stamp', gain: 0.55 },
  { t: 6.6, type: 'ding', gain: 0.35 },
  { t: 8.1, type: 'marker', gain: 0.35 }, { t: 8.5, type: 'counter', gain: 0.3 }, { t: 10.3, type: 'pin', gain: 0.35 },
  { t: 13.1, type: 'shutter', gain: 0.3 }, { t: 15.4, type: 'crickets', gain: 0.3 }, { t: 18.9, type: 'blink', gain: 0.3 },
  { t: 20.8, type: 'paper', gain: 0.35 }, { t: 21.6, type: 'pen', gain: 0.35 }, { t: 23.6, type: 'shutter', gain: 0.3 },
  { t: 25.6, type: 'taps1', gain: 0.6 },
  { t: 28.6, type: 'swish', gain: 0.3 }, { t: 29.4, type: 'swish', gain: 0.3 },
  { t: 31.3, type: 'ding', gain: 0.35 }, { t: 32.4, type: 'paper', gain: 0.4 }, { t: 35.2, type: 'stamp', gain: 0.5 },
  { t: 37.0, type: 'taps2', gain: 0.55 },
  { t: 40.1, type: 'counter', gain: 0.3 }, { t: 41.6, type: 'paper', gain: 0.35 },
  { t: 43.3, type: 'swish', gain: 0.25 }, { t: 45.4, type: 'swish', gain: 0.25 },
  { t: 48.5, type: 'strum', gain: 0.4 },
];

export const music = {
  kit: 'vox', bpm: 76, root: 'C', maqam: 'nihavend', gain: 0.24,
  sections: [
    { from: 0, to: 6.0, mood: 'intro' }, { from: 6.0, to: 25.0, mood: 'tense' }, { from: 25.0, to: 30.8, mood: 'sad' },
    { from: 30.8, to: 36.7, mood: 'groove' }, { from: 36.7, to: 48.2, mood: 'sad' }, { from: 48.2, to: 52.5, mood: 'end' },
  ],
};
