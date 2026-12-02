// "The King Who Won Too Much" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Pyrrhus, his Epirote soldiers and the
// Romans stay Ottoman miniatures; the evidence is on the Vox desk: the dictionary
// card, the map of his voyage and battles, a pair of scales where every victory
// drops a laurel and every loss a helmet (losses are helmets, never bodies), and
// Pyrrhus's line as Plutarch reports it.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): in 280 BC King Pyrrhus of Epirus crossed to
// Italy to fight Rome, bringing war elephants; he beat the Romans at Heraclea
// (280 BC) and Asculum (279 BC) but lost thousands of his best men and officers
// he could not replace; Plutarch (Life of Pyrrhus 21) reports him saying that
// one more such victory would ruin him; Rome kept raising new armies, and he
// left Italy in 275 BC.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The King Who Won Too Much',
  slug: 'pyrrhic-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 51.5,
  voice: 'voice.mp3',
  seed: 79,
  captionChars: 18,
  hook: { text: 'He kept winning and *LOST*', label: 'PYRRHIC VICTORY' },
  brandKit: '',
  outro: { at: 49.7 },
};

const SKINS = ['#d9a882', '#c99a6e', '#b88a5e', '#e2b48a'];
const PYRRHUS = { robe: '#7a2a5a', robeP: 'dots', robePc: '#c9a227', inner: '#c9a227', sash: '#c9a227', hat: 'greekhelm', hatColor: '#d8a848', crest: '#efe6cf', beard: 'short', beardColor: '#3a2a1a', skin: '#d9a882' };
const EPIROTE = i => ({ robe: ['#7a2a5a', '#5a3a7a', '#8a5a2a'][i % 3], inner: '#c9a227', hat: 'greekhelm', hatColor: '#c08a3a', crest: ['#efe6cf', '#2a1c12'][i % 2], skin: SKINS[i % 4] });
const ROMAN = i => ({ robe: '#9a2a1e', inner: '#c9a24a', sash: '#5a3a1a', hat: 'greekhelm', hatColor: '#9a9a8a', crest: '#2a1c12', skin: SKINS[(i + 1) % 4] });
const EPIRUS = [20.6, 39.6], TARENTUM = [17.24, 40.47], HERACLEA = [16.65, 40.21], ASCULUM = [15.56, 41.24], ROME = [12.5, 41.9];
const RED = '#b3261a';

function laurel(c, k, P, x, y, s = 1) {
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { const a = Math.PI * (0.55 + i * 0.1); k.ellipse(c, x + sx * Math.cos(a) * 34 * s, y - Math.sin(a) * 30 * s + 26 * s, 10 * s, 5 * s, sx * a + 1.2, P.green, P.ink, 0.8); }
}
function helmet(c, k, P, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-20, 10); c.quadraticCurveTo(-24, -26, 2, -28); c.quadraticCurveTo(26, -26, 22, 6); c.lineTo(14, 8); c.lineTo(12, -6); c.lineTo(-6, -6); c.lineTo(-8, 10); c.closePath(); k.fillStroke(c, '#b08a4a', P.ink, 1.5);
  c.beginPath(); c.moveTo(-18, -22); c.quadraticCurveTo(0, -48, 22, -22); k.stroke(c, '#7a2a5a', 5);
  c.restore();
}
// a pair of scales: helmets (losses) in the left pan, laurels (wins) in the right
function scales(c, k, P, x, base, s, wins, losses) {
  const tilt = clamp((losses * 0.5 - wins) / 3, -1, 1.6);
  k.balance(c, x, base, s, -tilt);
  const r = -tilt * 0.3, ends = [-1, 1].map(sx => [x + sx * 120 * s * Math.cos(r), base - 200 * s + sx * 120 * s * Math.sin(r) + 92 * s]);
  for (let i = 0; i < wins; i++) laurel(c, k, P, ends[1][0] + (i % 2 ? 14 : -14) * s, ends[1][1] - 8 * s - Math.floor(i / 2) * 14 * s, 0.6 * s);
  for (let i = 0; i < Math.floor(losses); i++) helmet(c, k, P, ends[0][0] + ((i % 4) - 1.5) * 18 * s, ends[0][1] - 6 * s - Math.floor(i / 4) * 16 * s, 0.55 * s);
}
function elephant(c, k, P, x, y, s, f = 1, t = 0) {
  const g = Math.sin(t * 5);
  c.save(); c.translate(x, y); c.scale(s * f, s);
  for (const [lx, ph] of [[-60, 0], [-30, 1.6], [34, 0.8], [62, 2.4]]) { c.save(); c.translate(lx, -70); c.rotate(Math.sin(t * 5 + ph) * 0.12); k.rect(c, -14, 0, 28, 72, '#8a8a8a', P.ink, 2); c.restore(); }
  k.ellipse(c, 0, -110, 100, 62, 0, '#8a8a8a', P.ink, 2.5);
  k.rect(c, -60, -190, 110, 46, '#7a2a5a', P.ink, 2); for (let i = 0; i < 4; i++) k.rect(c, -56 + i * 26, -206, 16, 18, '#c08a3a', P.ink, 1);
  k.circle(c, 96, -140, 46, '#8a8a8a', P.ink, 2.5);
  c.beginPath(); c.moveTo(126, -128); c.quadraticCurveTo(160 + g * 6, -80, 140, -30 + g * 4); c.quadraticCurveTo(136, -20, 128, -28); c.quadraticCurveTo(140, -80, 112, -112); c.closePath(); k.fillStroke(c, '#8a8a8a', P.ink, 2);
  c.beginPath(); c.moveTo(112, -116); c.quadraticCurveTo(144, -110, 150, -96); k.stroke(c, '#f3ead8', 6);
  k.ellipse(c, 70, -138, 30, 40, -0.2, '#6a6a6a', P.ink, 2); k.circle(c, 110, -152, 4, P.ink, null);
  c.restore();
}
function dictCard(c, title, sense, k0 = 1) {
  c.fillStyle = '#fbf7ec'; c.fillRect(-420, -200, 840, 400); c.strokeStyle = '#2a2622'; c.lineWidth = 3; c.strokeRect(-420, -200, 840, 400);
  c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = 'italic 400 76px Garamond'; c.fillText(title, -370, -100);
  c.font = '400 32px Garamond'; c.fillText('(noun)', -370, -30);
  c.save(); c.globalAlpha *= k0; c.font = '400 44px Garamond'; sense.forEach((l, i) => c.fillText(l, -370, 50 + i * 60)); c.restore();
}
function italyMap(ctx, S, u, o = {}) {
  const { W, H, v } = S;
  return v.map(ctx, 0, 0, W, H, { style: 'vox', center: o.center || [17, 40.5], span: o.span || 8, detail: '50m', highlight: { Italy: '#e8c97a', Greece: v.VP.hi, Albania: v.VP.hi }, routes: o.routes || [], cities: o.cities || [] });
}

export const scenes = [
  { // 0.00 "Ever heard of a Pyrrhic victory? It's named after a king who kept winning and still lost." — the hook montage
    start: 0, title: 'A Pyrrhic Victory',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a victory laurel
        const { k, P, W, v } = S;
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 960, u, { color: '#ecd57a', alpha: 0.16 });
        laurel(ctx, k, P, W / 2, 900, 6.5);
      } },
      { at: 'Pyrrhic', trans: 'flashcut', draw(ctx, u, S) { // archive film: elephants
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { k.goldSky(c, 0, 0, w, h, S.t); elephant(c, k, P, w * 0.35, h * 0.96, 0.9, 1, S.t); for (let i = 0; i < 3; i++) k.figure(c, w * (0.65 + i * 0.12), h * 0.98, { ...EPIROTE(i), s: 0.55 }); }, { tone: 'sepia', label: 'ITALY · 280 BC' });
      } },
      { at: 'victory?', trans: 'slam', draw(ctx, u, S) { // the phrase
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 880, h: 440, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => dictCard(c, 'Pyrrhic victory', ['a win that costs', 'too much'], 0));
      } },
      { at: 2.05, trans: 'whip', draw(ctx, u, S) { // win vs cost
        const { k, P, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, 300, 900, { w: 340, h: 300, at: 0, enter: 'slap', border: 10 }, c => laurel(c, k, P, 0, -10, 3.0));
        v.cutout(ctx, 780, 900, { w: 340, h: 300, at: 0.2, enter: 'slap', border: 10 }, c => helmet(c, k, P, 0, 20, 4.0));
        v.label(ctx, 'THE WIN', 300, 640, 300, 760, tween(u, 0.1, 0.3), { mono: true, size: 30, color: '#2f7f3a' });
        v.label(ctx, 'THE COST', 780, 640, 780, 760, tween(u, 0.3, 0.5), { mono: true, size: 30, color: RED });
      } },
      { at: 'named', trans: 'stack', draw(ctx, u, S) { // after a king
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 1200, { w: 460, h: 720, ox: 230, oy: 700, at: 0, enter: 'up', border: 12 }, c => k.figure(c, 0, 0, { ...PYRRHUS, s: 1.95, armF: [1.4, 0.3] }));
        v.label(ctx, 'A KING', W / 2, 460, W / 2, 520, tween(u, 0.4, 0.8), { mono: true, size: 34, color: RED });
      } },
      { at: 'kept', trans: 'whipup', draw(ctx, u, S) { // winning and still lost
        const { k, P, W, v } = S, lo = S.at('lost.');
        v.board(ctx, 'kraft');
        scales(ctx, k, P, W / 2, 1180, 2.0, Math.round(tween(u, 0, 0.6) * 2), tween(u, 0.3, lo + 0.2) * 12);
        k.stamp(ctx, 'STILL LOST', W / 2, 520, 96, tween(u, lo - 0.1, lo + 0.2), -0.1, RED);
      } },
    ],
  },
  { // 7.30 "280 BC."
    start: 6.9, title: '280 BC', trans: 'push',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('280');
      v.board(ctx, 'grid');
      v.headline(ctx, '280 *BC*', W / 2, 860, 190, { at: yr - 0.3 });
    },
  },
  { // 9.24 "King Pyrrhus of Epirus in Greece sails to Italy to fight Rome, bringing war elephants."
    start: 8.9, title: 'Pyrrhus Sails',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ep = S.at('Epirus');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: -0.02, caption: 'King Pyrrhus of Epirus', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...PYRRHUS, s: 2.4, armF: [1.0, 0.3] }); });
        v.label(ctx, 'A GREEK KING', W / 2, 1130, W / 2, 1080, tween(u, ep - 0.2, ep + 0.2), { mono: true, size: 30, color: RED });
      } },
      { at: 'sails', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H } = S, it = S.at('Italy'), ro = S.at('Rome,');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        italyMap(ctx, S, u, { routes: [{ from: EPIRUS, to: TARENTUM, k: tween(u, 0, it + 0.3), bend: 0.25, color: '#7a2a5a' }], cities: [{ at: EPIRUS, name: 'Epirus', k: 1, dy: 60 }, { at: TARENTUM, name: 'Italy', k: tween(u, it - 0.2, it + 0.1), dy: -60 }, { at: ROME, name: 'Rome', k: tween(u, ro - 0.3, ro), dy: -60 }] });
      } },
      { at: 'bringing', trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, el = S.at('elephants.');
        v.board(ctx, 'kraft');
        for (let i = 0; i < 3; i++) v.cutout(ctx, 200 + i * 340, 1000, { w: 320, h: 300, ox: 160, oy: 260, at: i * 0.15, enter: 'pop', border: 8 }, c => elephant(c, k, P, -10, 0, 1.0, 1, S.t + i));
        v.headline(ctx, 'War *elephants*', W / 2, 500, 96, { at: el - 0.4 });
      } },
    ],
  },
  { // 15.94 "At Heraclea, he beats the Romans."
    start: 15.7, title: 'Heraclea, 280 BC', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, be = S.at('beats');
      italyMap(ctx, S, u, { cities: [{ at: HERACLEA, name: 'Heraclea · 280 BC', k: tween(u, 0, 0.3), dy: -60 }] });
      v.cutout(ctx, 760, 1000, { w: 260, h: 220, at: be - 0.2, enter: 'pop', border: 10 }, c => laurel(c, k, P, 0, -10, 2.6));
      v.label(ctx, 'WIN #1', 760, 760, 760, 880, tween(u, be, be + 0.3), { mono: true, size: 32, color: '#2f7f3a' });
    },
  },
  { // 18.52 "A year later, at Asculum, he beats them again."
    start: 18.4, title: 'Asculum, 279 BC', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, ag = S.at('again.');
      italyMap(ctx, S, u, { cities: [{ at: HERACLEA, name: 'Heraclea', k: 1, dy: 60 }, { at: ASCULUM, name: 'Asculum · 279 BC', k: tween(u, 0.8, 1.2), dy: -60 }] });
      for (let i = 0; i < 2; i++) v.cutout(ctx, 640 + i * 220, 1000, { w: 200, h: 180, at: i ? ag - 0.3 : 0, enter: 'pop', border: 8 }, c => laurel(c, k, P, 0, -10, 2.0));
      v.label(ctx, 'WIN #2', 860, 760, 860, 880, tween(u, ag - 0.2, ag + 0.1), { mono: true, size: 32, color: '#2f7f3a' });
    },
  },
  { // 21.92 "But each win costs him thousands of his best soldiers and officers, men he can't replace."
    start: 21.7, title: 'The Cost of Winning',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S;
        v.board(ctx, 'kraft');
        scales(ctx, k, P, W / 2, 1180, 2.0, 2, tween(u, 0.2, 1.4) * 14);
        v.label(ctx, 'WINS', 800, 520, 780, 700, 1, { mono: true, size: 30, color: '#2f7f3a' });
      } },
      { at: 'thousands', trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, of = S.at('officers,');
        v.board(ctx, 'grid');
        const n = Math.round(48 * tween(u, 0, of + 0.3));
        for (let i = 0; i < n; i++) helmet(ctx, k, P, 150 + (i % 8) * 112, 700 + Math.floor(i / 8) * 80, 1.4);
        v.headline(ctx, 'Thousands of his *best*', W / 2, 500, 80, { at: 0.05, maxW: 920 });
      } },
      { at: 'men', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, re = S.at('replace.');
        v.board(ctx, 'grid');
        for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha *= 1 - tween(u, 0.2 + i * 0.15, 0.8 + i * 0.15) * 0.8; k.figure(ctx, 140 + i * 200, 1150, { ...EPIROTE(i), s: 1.2 }); ctx.restore(); }
        k.stamp(ctx, "CAN'T BE REPLACED", W / 2, 560, 74, tween(u, re - 0.3, re), -0.1, RED);
      } },
    ],
  },
  { // 28.62 "When someone congratulates him, Pyrrhus reportedly says, one more victory like this and we're ruined."
    start: 28.4, title: 'One More Victory',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, co = S.at('congratulates');
        v.board(ctx, 'cream');
        v.cutout(ctx, 300, 1180, { w: 380, h: 720, ox: 190, oy: 700, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...EPIROTE(1), s: 1.9, armF: [2.4, 0.3], mood: 'happy' }));
        v.cutout(ctx, 760, 1180, { w: 400, h: 760, ox: 200, oy: 740, at: 0.1, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...PYRRHUS, s: 1.95, face: -1, armF: [0.3, 0.3], mood: 'sad' }));
        v.headline(ctx, '"*Congratulations*!"', W / 2, 460, 80, { at: co - 0.3 });
      } },
      { at: 'reportedly', trans: 'stack', source: 'Plutarch, Life of Pyrrhus 21', draw(ctx, u, S) {
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 760, 600, { kind: 'pamphlet', masthead: 'Plutarch', date: 'LIFE OF PYRRHUS', headline: 'As the story\ngoes, he said…', headSize: 60, textSize: 28, lines: ['Written about 400 years later.'], rot: -0.02, at: 0, enter: 'slap' });
      } },
      { at: 'one', trans: 'seal', draw(ctx, u, S) {
        const { W, v } = S, ru = S.at('ruined.');
        v.board(ctx, 'slate');
        v.headline(ctx, '"One more victory like this and we\'re *ruined*."', W / 2, 820, 72, { at: 0.05, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 920 });
        v.underline(ctx, W / 2 - 200, 1020, 400, tween(u, ru - 0.2, ru + 0.3));
      } },
    ],
  },
  { // 35.50 "Rome just keeps sending more armies."
    start: 35.2, title: 'More Armies', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, ar = S.at('armies.');
      v.board(ctx, 'kraft');
      for (let r = 0; r < 3; r++) { const q = tween(u, r * 0.6, 0.6 + r * 0.6); for (let i = 0; i < 6; i++) k.figure(ctx, lerp(1300, 150 + i * 160, q) + r * 30, 860 + r * 150, { ...ROMAN(i + r), s: 0.65 + r * 0.1, face: -1 }); }
      v.headline(ctx, 'More *armies*', W / 2, 480, 100, { at: ar - 0.4 });
    },
  },
  { // 38.66 "A few years later, Pyrrhus gives up and leaves Italy."
    start: 38.4, title: 'He Leaves Italy', trans: 'zoom', source: 'Left Italy in 275 BC',
    draw(ctx, u, S) {
      const { W, v } = S, le = S.at('leaves');
      italyMap(ctx, S, u, { routes: [{ from: TARENTUM, to: EPIRUS, k: tween(u, le - 0.2, le + 1.0), bend: -0.25, color: '#7a2a5a' }], cities: [{ at: TARENTUM, name: 'Italy', k: 1, dy: -60 }, { at: EPIRUS, name: 'Home to Epirus', k: tween(u, le + 0.6, le + 1.0), dy: 60 }] });
      v.label(ctx, '275 BC', 300, 500, 300, 500, tween(u, 0.3, 0.7), { mono: true, size: 36, color: RED });
    },
  },
  { // 42.64 "His name became a word for winning that costs too much."
    start: 42.4, title: 'A Word in Every Language',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S, co = S.at('costs');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 860, { w: 880, h: 440, at: 0, enter: 'slap', border: 12, rot: 0.02 }, c => dictCard(c, 'Pyrrhic victory', ['a win that costs', 'too much'], tween(u, co - 1.2, co)));
      } },
      { at: 'costs', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, v } = S, mu = S.at('much.');
        v.board(ctx, 'lapis');
        scales(ctx, k, P, W / 2, 1180, 2.2, 2, 14);
        v.headline(ctx, 'Costs too *much*', W / 2, 480, 96, { at: mu - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 47.80 outro
    start: 47.5, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 240, h: 200, at: 0.6, enter: 'pop', border: 10 }, c => laurel(c, k, P, 0, -10, 2.2));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'sparkle', gain: 0.35 }, { t: 0.95, type: 'shutter', gain: 0.35 }, { t: 1.4, type: 'slam', gain: 0.35 }, { t: 2.9, type: 'pop', gain: 0.3 }, { t: 4.1, type: 'clank', gain: 0.35 }, { t: 5.8, type: 'stamp', gain: 0.5 },
  { t: 7.3, type: 'gong', gain: 0.3 },
  { t: 9.4, type: 'shutter', gain: 0.3 }, { t: 11.4, type: 'whoosh', gain: 0.3 }, { t: 14.0, type: 'thud', gain: 0.35 }, { t: 14.6, type: 'thud', gain: 0.3 },
  { t: 16.1, type: 'pin', gain: 0.35 }, { t: 17.0, type: 'sword', gain: 0.35 },
  { t: 19.5, type: 'pin', gain: 0.35 }, { t: 20.4, type: 'sword', gain: 0.35 },
  { t: 22.3, type: 'clank', gain: 0.35 }, { t: 23.3, type: 'clank', gain: 0.3 }, { t: 24.7, type: 'clank', gain: 0.3 }, { t: 27.3, type: 'stamp', gain: 0.5 },
  { t: 29.0, type: 'applause', gain: 0.3 }, { t: 30.5, type: 'page', gain: 0.35 }, { t: 32.1, type: 'gong', gain: 0.3 }, { t: 34.1, type: 'marker', gain: 0.35 },
  { t: 35.6, type: 'footsteps', gain: 0.4 },
  { t: 39.0, type: 'whoosh', gain: 0.3 },
  { t: 42.8, type: 'paper', gain: 0.35 }, { t: 45.4, type: 'clank', gain: 0.35 }, { t: 46.3, type: 'gong', gain: 0.3 },
  { t: 47.9, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'E', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 6.9, mood: 'intro' }, { from: 6.9, to: 21.7, mood: 'drive' }, { from: 21.7, to: 35.2, mood: 'tense' },
    { from: 35.2, to: 42.4, mood: 'sad' }, { from: 42.4, to: 47.5, mood: 'triumph' }, { from: 47.5, to: 51.5, mood: 'end' },
  ],
};
