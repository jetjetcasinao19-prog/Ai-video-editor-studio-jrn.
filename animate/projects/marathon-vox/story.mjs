// "The Race That Came From a Legend" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Greeks and Persians stay Ottoman
// miniatures in period dress, drawn with respect; no Olympic rings or other
// marks. The evidence is on the Vox desk: the map of Attica with both runs, the
// distances, the timeline from Herodotus to the later writers, the 1879 poem,
// Bréal's 1896 idea. The death-run is shown as a legend (a ghost outline),
// because the oldest source, Herodotus, never tells it.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in 490 BC a Persian army landed at Marathon,
// about 40 km from Athens; Athens sent the runner Pheidippides to Sparta (about
// 240 km) to ask for help (Herodotus, Histories 6.105–106); the Athenians won;
// the run from Marathon to Athens and the runner's death appear only in much
// later writers (Plutarch, Lucian, c. 100–170 AD) — Herodotus never mentions it;
// Robert Browning's 1879 poem "Pheidippides" made it famous ("Rejoice, we
// conquer!"); Michel Bréal proposed a Marathon-to-Athens race for the first
// modern Olympics in Athens, 1896 (Encyclopaedia Britannica; World Athletics).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Race That Came From a Legend',
  slug: 'marathon-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 58.6,
  voice: 'voice.mp3',
  seed: 23,
  captionChars: 18,
  hook: { text: 'It probably never *HAPPENED*', label: 'THE MARATHON' },
  brandKit: '',
  outro: { at: 56.8 },
};

const HOPLITE = i => ({ robe: ['#9a2a1e', '#b0532e', '#8a3a2a'][i % 3], inner: '#c08a3a', hat: 'greekhelm', crest: i % 2 ? '#2a2a2a' : '#9a2a1e', skin: ['#d9a882', '#c99a6e', '#b88a5e'][i % 3] });
const PERSIAN = i => ({ robe: ['#2f5f8a', '#5a3a7a', '#2f6a5a'][i % 3], robeP: 'dots', hat: 'tiara', hatColor: ['#c9a227', '#e8dcc0', '#b0532e'][i % 3], skin: ['#c68a5e', '#b07a52', '#d0a070'][i % 3], beard: true, beardColor: '#2a1c12' });
const RUNNER = { robe: '#efe6cf', inner: '#9a2a1e', sash: '#9a2a1e', hat: 'shorthair', hair: '#2a1c12', skin: '#c99a6e' };
const HERODOTUS = { robe: '#efe6cf', robeP: 'stripes', robePc: '#d8d0bc', inner: '#f7eed6', sash: '#8a3a2a', hat: 'wreath', beard: 'long', beardColor: '#e8e2d6', skin: '#d9a882' };
const BREAL = { robe: '#2a2f45', robeP: 'stripes', robePc: '#3f4760', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#6a5a4a', skin: '#f1d1a8', mustache: true, beard: 'short' };
const ATHENS = [23.73, 37.98], MARATHON = [23.97, 38.15], SPARTA = [22.43, 37.07];

// a runner in mid-stride; f = facing
function runner(c, S, x, y, s, f = 1, o = {}) {
  const w = S.t * 16;
  c.save(); c.translate(x, y); c.rotate(0.08 * f);
  S.k.figure(c, 0, 0, { ...RUNNER, ...o, s, face: f, walk: w, armF: [0.9 + Math.sin(w) * 0.6, 0.5], armB: [0.9 - Math.sin(w) * 0.6, 0.5] });
  c.restore();
}
function greeceMap(ctx, S, u, o = {}) {
  const { W, H, v } = S;
  return v.map(ctx, 0, 0, W, H, { style: 'vox', center: o.center || [23.2, 37.7], span: o.span || 3.2, detail: '10m', highlight: { Greece: v.VP.hi }, routes: o.routes || [], cities: o.cities || [] });
}
function scroll(c, k, title, lines) {
  c.fillStyle = '#efe0b8'; c.fillRect(-300, -220, 600, 440);
  for (const y of [-230, 230]) { k.rect(c, -320, y - 14, 640, 28, '#c9a227', k.P.ink, 2); }
  c.fillStyle = '#2a2622'; c.font = 'italic 400 48px Garamond'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, 0, -150);
  c.font = '400 30px Garamond'; lines.forEach((t, i) => c.fillText(t, 0, -60 + i * 56));
}

export const scenes = [
  { // 0.00 "The marathon is named after a battle, and its famous story probably never happened." — the hook montage
    start: 0, title: 'The Marathon',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the runner
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        S.fx.speedLines(ctx, u, 0, 1.2, { dir: Math.PI, color: '#c9a227' });
        runner(ctx, S, W / 2, 1160, 1.6, 1);
      } },
      { at: 'named', trans: 'flashcut', draw(ctx, u, S) { // archive film: the battle
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); for (let i = 0; i < 3; i++) { k.figure(c, w * (0.12 + i * 0.13), h * 0.98, { ...HOPLITE(i), s: 0.62, armF: [1.6, 0.3] }); k.figure(c, w * (0.88 - i * 0.13), h * 0.98, { ...PERSIAN(i), s: 0.62, face: -1, armF: [1.6, 0.3] }); } }, { tone: 'sepia', label: 'MARATHON · 490 BC' });
      } },
      { at: 'battle', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) { // the place
        const { W, v } = S;
        greeceMap(ctx, S, u, { center: [23.9, 38.1], span: 1.2, cities: [{ at: MARATHON, name: 'Marathon', k: tween(u, 0.1, 0.4), dy: -60 }] });
        v.label(ctx, 'A BATTLEFIELD', W / 2, 1130, W / 2, 1060, tween(u, 0.3, 0.6), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'and', trans: 'stack', draw(ctx, u, S) { // the famous story
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 1000, 760, 560, { kind: 'news', masthead: 'The Famous Story', date: 'RETOLD', headline: 'He ran, he\nwon, he died', headSize: 60, textSize: 28, lines: ['Told for centuries…'], rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'probably', trans: 'seal', draw(ctx, u, S) { // probably never happened
        const { k, W, v } = S, ha = S.at('happened');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 900, 760, 560, { kind: 'news', masthead: 'The Famous Story', date: 'RETOLD', headline: 'He ran, he\nwon, he died', headSize: 60, textSize: 28, lines: ['Told for centuries…'], rot: -0.02, at: 0 });
        k.stamp(ctx, 'MYTH?', W / 2, 920, 150, tween(u, ha - 0.4, ha), -0.15, v.VP.red);
      } },
    ],
  },
  { // 6.48 "490 BC, Greece."
    start: 6.2, title: 'Greece, 490 BC',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('490');
        v.board(ctx, 'grid');
        v.headline(ctx, '490 *BC*', W / 2, 760, 200, { at: yr - 0.2 });
        v.label(ctx, 'ABOUT 2,500 YEARS AGO', W / 2, 1000, W / 2, 880, tween(u, yr + 0.4, yr + 0.8), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'Greece', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H } = S;
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        greeceMap(ctx, S, u, { center: [23.2, 38.2], span: 6 });
      } },
    ],
  },
  { // 9.18 "A huge Persian army lands at Marathon near Athens."
    start: 9.4, title: 'The Persians Land',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, pe = S.at('Persian');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 5; i++) v.cutout(ctx, 140 + i * 200, 1280, { w: 190, h: 500, ox: 95, oy: 480, at: i * 0.08, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...PERSIAN(i), s: 1.2, face: -1 }));
        v.headline(ctx, 'A huge *Persian* army', W / 2, 520, 80, { at: pe - 0.3, maxW: 900 });
      } },
      { at: 'lands', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, at = S.at('Athens.');
        greeceMap(ctx, S, u, { center: [23.85, 38.06], span: 0.9, routes: [{ from: MARATHON, to: ATHENS, k: tween(u, at - 0.3, at + 0.4), bend: 0.1, color: v.VP.red }], cities: [{ at: MARATHON, name: 'Marathon', k: tween(u, 0.1, 0.4), dy: -60 }, { at: ATHENS, name: 'Athens', k: tween(u, at - 0.3, at), dy: 60 }] });
        v.label(ctx, '≈ 40 KM', 760, 560, 700, 900, tween(u, at, at + 0.4), { mono: true, size: 36, color: v.VP.red });
      } },
    ],
  },
  { // 13.36 "Athens sends a runner, Pheidippides, to Sparta to ask for help."
    start: 13.4, title: 'The Run to Sparta',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ph = S.at('Pheidippides');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'Pheidippides', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); runner(c, S, w / 2, h - 10, 2.2, 1); });
        v.label(ctx, 'A RUNNER', W / 2, 470, W / 2, 540, tween(u, ph - 0.4, ph), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'to', trans: 'zoom', source: 'Herodotus, Histories 6.105', draw(ctx, u, S) {
        const { W, v } = S, he = S.at('help.');
        greeceMap(ctx, S, u, { center: [23.1, 37.6], span: 2.6, routes: [{ from: ATHENS, to: SPARTA, k: tween(u, 0, 1.0), bend: 0.15, color: v.VP.red }], cities: [{ at: ATHENS, name: 'Athens', k: 1, dy: -60 }, { at: SPARTA, name: 'Sparta', k: tween(u, 0.3, 0.6), dy: 60 }] });
        v.counter(ctx, 300, 1060, 0, 240, tween(u, 0, 1.0), { size: 90, prefix: '≈', suffix: ' km', comma: false });
        v.label(ctx, 'ASK FOR HELP', 760, 560, 700, 760, tween(u, he - 0.3, he + 0.1), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 17.76 "The Athenians win the battle."
    start: 17.9, title: 'Athens Wins', trans: 'slam',
    draw(ctx, u, S) {
      const { k, W, v } = S, wi = S.at('win');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 5; i++) v.cutout(ctx, 140 + i * 200, 1280, { w: 190, h: 500, ox: 95, oy: 480, at: i * 0.06, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...HOPLITE(i), s: 1.2, armF: u > wi ? [2.6, 0.3] : [1.2, 0.3], mood: u > wi ? 'happy' : undefined }));
      k.stamp(ctx, 'VICTORY', W / 2, 560, 120, tween(u, wi, wi + 0.3), -0.1, v.VP.red);
    },
  },
  { // 20.26 "Centuries later, writers add a dramatic twist."
    start: 20.0, title: 'Writers Add a Twist',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, la = S.at('later');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 900, 880, -500, 200, tween(u, 0, 0.5), [{ y: -490, text: 'the battle', k: tween(u, 0.1, 0.3) }, { y: 100, text: 'the twist', k: tween(u, la, la + 0.3), color: v.VP.red }], { step: 100 });
        v.headline(ctx, 'Centuries *later*', W / 2, 560, 90, { at: la - 0.3 });
      } },
      { at: 'writers', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, tw = S.at('twist');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 900, { w: 680, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.03 }, c => scroll(c, k, 'Later writers', ['Plutarch · Lucian', 'c. 100–170 AD']));
        v.headline(ctx, 'A dramatic *twist*', W / 2, 500, 72, { at: tw - 0.4 });
      } },
    ],
  },
  { // 23.68 "A runner races from Marathon to Athens,"
    start: 23.9, title: 'The Run to Athens', trans: 'zoom',
    draw(ctx, u, S) {
      const { v } = S, at = S.at('Athens,');
      greeceMap(ctx, S, u, { center: [23.85, 38.06], span: 0.9, routes: [{ from: MARATHON, to: ATHENS, k: tween(u, 0, at + 0.3), bend: 0.1, color: v.VP.red }], cities: [{ at: MARATHON, name: 'Marathon', k: 1, dy: -60 }, { at: ATHENS, name: 'Athens', k: tween(u, at - 0.3, at), dy: 60 }] });
      v.label(ctx, '≈ 40 KM', 760, 560, 700, 900, tween(u, 0.4, 0.8), { mono: true, size: 36, color: v.VP.red });
    },
  },
  { // 26.62 "announces the victory, and drops dead."
    start: 26.4, title: 'Victory, Then Silence',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, vi = S.at('victory');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 1290, { w: 460, h: 800, ox: 230, oy: 780, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...RUNNER, s: 2.1, armF: [2.8, 0.3], mood: 'happy' }));
        v.headline(ctx, '"*Victory*!"', W / 2, 520, 110, { at: vi - 0.3 });
      } },
      { at: 'drops', trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, de = S.at('dead.');
        v.board(ctx, 'slate');
        ctx.save(); ctx.globalAlpha *= 0.75; ctx.translate(W / 2, 1120); ctx.rotate(-tween(u, 0, de + 0.4) * 1.2); k.figure(ctx, 0, 0, { ...RUNNER, s: 1.8, robe: '#c8ccd4', inner: '#c8ccd4', sash: '#c8ccd4' }); ctx.restore();
        v.label(ctx, 'THE LEGEND', W / 2, 520, W / 2, 620, tween(u, 0.2, 0.6), { mono: true, size: 34, color: v.VP.hi });
      } },
    ],
  },
  { // 29.92 "The oldest account, by Herodotus, never mentions that run."
    start: 29.8, title: 'What Herodotus Wrote',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, he = S.at('Herodotus');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: 0.02, caption: 'Herodotus', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...HERODOTUS, s: 2.5, armF: [1.2, 0.3] }); });
        v.label(ctx, 'THE OLDEST ACCOUNT', W / 2, 470, W / 2, 540, tween(u, 0.1, 0.5), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'never', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, ru = S.at('run.');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 880, { w: 680, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => scroll(c, k, 'Histories', ['Persians land at Marathon', 'Runner sent to Sparta', 'Athens wins the battle', '— no death-run —']));
        k.stamp(ctx, 'NOT MENTIONED', W / 2, 1100, 74, tween(u, ru - 0.3, ru), -0.1, v.VP.red);
      } },
    ],
  },
  { // 34.22 "In 1879, a poem makes the legend famous. Rejoice, we conquer!"
    start: 34.1, title: 'A Poem, 1879',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1879');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 820, 1800, 1879, tween(u, yr - 0.2, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'poem', trans: 'stack', source: 'Robert Browning, "Pheidippides" (1879)', draw(ctx, u, S) {
        const { W, v } = S, fa = S.at('famous.');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 880, 760, 680, { kind: 'pamphlet', masthead: 'Robert Browning', date: '1879', headline: 'Pheidippides', headSize: 72, textSize: 30, lines: ['A poem about the run', 'that made the legend famous.'], hiLine: 1, hiK: tween(u, fa - 0.4, fa + 0.2), rot: 0.02, at: 0, enter: 'slap' });
      } },
      { at: 'Rejoice', trans: 'seal', draw(ctx, u, S) {
        const { W, v } = S, co = S.at('conquer');
        v.board(ctx, 'slate');
        v.headline(ctx, '"Rejoice, we *conquer*!"', W / 2, 880, 96, { at: 0.05, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 900 });
      } },
    ],
  },
  { // 40.90 "Then a French scholar, Michel Bréal, suggests a race from Marathon to Athens for the first modern Olympics in 1896."
    start: 40.8, title: 'Michel Bréal’s Idea',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'Michel Bréal', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...BREAL, s: 2.5, armF: [1.6, 0.3] }); });
        v.label(ctx, 'A FRENCH SCHOLAR', W / 2, 470, W / 2, 540, tween(u, 0.3, 0.7), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'suggests', trans: 'zoom', draw(ctx, u, S) {
        const { v } = S, ra = S.at('race'), at = S.at(/^Athens$/);
        greeceMap(ctx, S, u, { center: [23.85, 38.06], span: 0.9, routes: [{ from: MARATHON, to: ATHENS, k: tween(u, ra, at + 0.4), bend: 0.1, color: v.VP.red }], cities: [{ at: MARATHON, name: 'Marathon', k: 1, dy: -60 }, { at: ATHENS, name: 'Athens', k: tween(u, at - 0.3, at), dy: 60 }] });
        v.label(ctx, 'A RACE!', 760, 560, 700, 900, tween(u, ra, ra + 0.4), { mono: true, size: 36, color: v.VP.red });
      } },
      { at: 'first', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, yr = S.at('1896.');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 560, 1879, 1896, tween(u, yr - 0.4, yr + 0.3), { size: 160, comma: false, label: 'first modern Olympics' });
        k.stadium(ctx, W / 2, 1180, 820, 380, S.t, 1);
      } },
    ],
  },
  { // 49.48 "A battle legend that became the most famous race on earth."
    start: 49.4, title: 'The Most Famous Race on Earth',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A BATTLE LEGEND', draw: (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); for (let i = 0; i < 3; i++) k.figure(c, w * (0.2 + i * 0.3), h - 4, { ...HOPLITE(i), s: 0.9 }); } },
          { at: be - 0.3, label: 'A RACE', draw: (c, w, h) => { c.fillStyle = '#cfe0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a6a5a'; c.fillRect(0, h * 0.8, w, h * 0.2); for (let i = 0; i < 5; i++) runner(c, S, w * (0.1 + i * 0.2), h * 0.96, 0.8, 1, { robe: ['#c4371f', '#20408f', '#3d6b4f', '#d6973a', '#5a2e4a'][i] }); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'most', trans: 'whipup', draw(ctx, u, S) {
        const { W, v } = S, ea = S.at('earth.');
        v.board(ctx, 'lapis');
        S.fx.speedLines(ctx, u, 0, 2.0, { dir: Math.PI, color: '#ecd57a' });
        for (let i = 0; i < 6; i++) runner(ctx, S, 120 + i * 170, 1280 + (i % 2) * 20, 1.0, 1, { robe: ['#c4371f', '#20408f', '#3d6b4f', '#d6973a', '#5a2e4a', '#efe6cf'][i], skin: ['#c99a6e', '#8a5a3c', '#f1d1a8', '#a86c45', '#e2b48a', '#c68a5e'][i] });
        v.headline(ctx, 'The most famous race on *earth*', W / 2, 560, 70, { at: ea - 0.8, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 960 });
      } },
    ],
  },
  { // 54.92 outro
    start: 54.7, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1230, { w: 260, h: 340, ox: 130, oy: 320, at: 0.6, enter: 'pop', border: 10 }, c => runner(c, S, 0, 0, 0.8, 1));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'footsteps', gain: 0.35 }, { t: 0.75, type: 'shutter', gain: 0.35 }, { t: 1.6, type: 'sword', gain: 0.35 }, { t: 2.8, type: 'paper', gain: 0.35 }, { t: 4.8, type: 'stamp', gain: 0.55 },
  { t: 6.5, type: 'marker', gain: 0.35 }, { t: 8.1, type: 'pin', gain: 0.35 },
  { t: 9.8, type: 'hooves', gain: 0.25 }, { t: 11.2, type: 'pin', gain: 0.35 }, { t: 12.2, type: 'marker', gain: 0.35 },
  { t: 13.6, type: 'shutter', gain: 0.3 }, { t: 15.6, type: 'footsteps', gain: 0.35 }, { t: 16.2, type: 'counter', gain: 0.3 },
  { t: 18.4, type: 'stamp', gain: 0.5 }, { t: 18.6, type: 'crowd', gain: 0.35 },
  { t: 20.6, type: 'tick', gain: 0.3 }, { t: 21.5, type: 'paper', gain: 0.35 }, { t: 22.6, type: 'ding', gain: 0.35 },
  { t: 24.2, type: 'footsteps', gain: 0.35 }, { t: 25.6, type: 'pin', gain: 0.3 },
  { t: 27.1, type: 'crowd', gain: 0.3 }, { t: 28.4, type: 'reverse', gain: 0.35 },
  { t: 30.0, type: 'shutter', gain: 0.3 }, { t: 32.2, type: 'paper', gain: 0.35 }, { t: 33.0, type: 'stamp', gain: 0.5 },
  { t: 34.4, type: 'counter', gain: 0.35 }, { t: 35.9, type: 'page', gain: 0.35 }, { t: 37.9, type: 'gong', gain: 0.35 },
  { t: 41.0, type: 'shutter', gain: 0.3 }, { t: 43.5, type: 'pin', gain: 0.35 }, { t: 46.0, type: 'counter', gain: 0.3 }, { t: 47.6, type: 'crowd', gain: 0.4 },
  { t: 49.6, type: 'swish', gain: 0.3 }, { t: 51.4, type: 'footsteps', gain: 0.4 }, { t: 52.5, type: 'applause', gain: 0.35 },
  { t: 55.0, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 110, root: 'E', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 6.2, mood: 'intro' }, { from: 6.2, to: 20.0, mood: 'drive' }, { from: 20.0, to: 29.8, mood: 'tense' },
    { from: 29.8, to: 40.8, mood: 'groove' }, { from: 40.8, to: 54.7, mood: 'triumph' }, { from: 54.7, to: 58.6, mood: 'end' },
  ],
};
