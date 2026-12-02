// "The Man Who Dug Through Troy" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Calvert, Schliemann, the workers
// and the Ottoman officials (fez, since the hill was in the Ottoman Empire) stay
// Ottoman miniatures; the evidence is on the Vox desk: the map of Hisarlik, the
// hill cut open as nine cities (Troy I at the bottom, IX on top), the great
// trench, the 1873 telegram, the layer the gold really came from.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): many thought the Trojan War was Homer's myth;
// Frank Calvert, a British consular official, was convinced Troy lay under the
// hill of Hisarlik; on his advice Heinrich Schliemann, a rich German
// businessman, began digging there in 1870 and cut a great trench through the
// mound, discarding upper layers; in 1873 he announced "Priam's Treasure", but
// it came from Troy II, about 1,000 years older than the Troy of Homer's story
// (Troy VI–VII); he smuggled it out of the Ottoman Empire (Encyclopaedia
// Britannica; UNESCO, Archaeological Site of Troy).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The Man Who Dug Through Troy',
  slug: 'troy-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.4,
  voice: 'voice.mp3',
  seed: 83,
  captionChars: 18,
  hook: { text: 'He may have *DESTROYED* Troy', label: 'TROY' },
  brandKit: '',
  outro: { at: 54.6 },
};

const SCHLIEMANN = { robe: '#2a2a3a', robeP: 'stripes', robePc: '#3a3a4a', inner: '#efe6cf', sash: '#2a2a3a', hat: 'shorthair', hair: '#6a5a4a', mustache: true, mustacheColor: '#4a3a2a', glasses: true, skin: '#f1d1a8' };
const CALVERT = { robe: '#4a4a3a', robeP: 'dots', robePc: '#5a5a4a', inner: '#efe6cf', sash: '#4a4a3a', hat: 'stovepipe', hair: '#8a6a4a', beard: 'short', beardColor: '#8a6a4a', skin: '#f1d1a8' };
const WORKER = i => ({ robe: ['#8a7a5a', '#6a5a4a', '#7a6a4a'][i % 3], inner: '#d8c9a8', sash: '#9a2a1e', hat: i % 2 ? 'fez' : 'turban', hatColor: '#9a2a1e', mustache: true, skin: ['#c99a6e', '#d9a882', '#b88a5e'][i % 3] });
const LAYERS = ['#7a5a3a', '#c9a227', '#8a6a4a', '#a8784a', '#6a5a4a', '#b0905a', '#9a7a5a', '#c4a070', '#d8c08a'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const HISARLIK = [26.24, 39.96], ATHENS = [23.73, 37.98];
const RED = '#b3261a';

// the hill of nine cities, cut open; o: trench 0..1, glow (layer index), numerals
function hillCake(c, k, P, x, base, w, h, o = {}) {
  const bh = h / 9;
  c.save(); c.translate(x, base);
  const outline = () => { c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h * 0.75); c.quadraticCurveTo(-w * 0.35, -h, 0, -h); c.quadraticCurveTo(w * 0.35, -h, w / 2, -h * 0.75); c.lineTo(w / 2, 0); c.closePath(); };
  outline(); c.save(); c.clip();
  for (let i = 0; i < 9; i++) { const y = -(i + 1) * bh; c.fillStyle = LAYERS[i]; c.fillRect(-w / 2, y, w, bh + 1); c.fillStyle = 'rgba(40,20,10,0.25)'; for (let j = 0; j < 14; j++) c.fillRect(-w / 2 + ((j * 97 + i * 31) % w), y + bh * 0.4, 18, 6); c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); k.stroke(c, 'rgba(42,28,18,0.5)', 2); }
  if (o.glow != null) { const y = -(o.glow + 0.5) * bh; c.save(); c.globalAlpha *= o.glowA ?? 1; const g = c.createRadialGradient(0, y, 4, 0, y, w * 0.4); g.addColorStop(0, 'rgba(255,220,120,0.9)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(-w / 2, y - bh, w, bh * 2); c.restore(); }
  const tr = o.trench || 0;
  if (tr > 0) { const d = h * 0.92 * tr, tw = w * 0.22; c.beginPath(); c.moveTo(-tw, -h - 10); c.lineTo(-tw * 0.55, -h + d); c.lineTo(tw * 0.55, -h + d); c.lineTo(tw, -h - 10); c.closePath(); c.fillStyle = '#e8d6a8'; c.fill(); k.stroke(c, P.ink, 2.5); }
  c.restore();
  outline(); k.stroke(c, P.ink, 3);
  if (o.numerals) { c.fillStyle = P.ink; c.font = '400 30px ArchivoBlack'; c.textAlign = 'left'; c.textBaseline = 'middle'; for (let i = 0; i < 9; i++) c.fillText(ROMAN[i], -w / 2 + 14, -(i + 0.5) * bh); }
  c.restore();
}
function telegram(c, k, P, w, lines, k1) {
  k.rect(c, -w / 2, -w * 0.32, w, w * 0.64, '#f3e6c4', P.ink, 2.5);
  c.fillStyle = P.ink; c.font = '400 28px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TELEGRAM · 1873', 0, -w * 0.32 + 40);
  k.rect(c, -w / 2 + 24, -w * 0.32 + 66, w - 48, 3, P.ink, null);
  c.font = '400 38px Garamond'; lines.forEach((l, i) => { const q = clamp(k1 * lines.length - i); if (q > 0) c.fillText(l.slice(0, Math.ceil(l.length * q)), 0, -w * 0.32 + 130 + i * 56); });
}
function treasure(c, k, P, x, y, s, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  k.ellipse(c, 0, 0, 120, 30, 0, '#c9a227', P.ink, 2);
  c.beginPath(); c.moveTo(-60, -10); c.quadraticCurveTo(-70, -90, -30, -100); c.lineTo(30, -100); c.quadraticCurveTo(70, -90, 60, -10); k.fillStroke(c, '#e8c050', P.ink, 2);
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-90 + i * 30, -40); c.lineTo(-90 + i * 30, 10); k.stroke(c, '#e8c050', 4); for (let j = 0; j < 5; j++) k.circle(c, -90 + i * 30, -36 + j * 10, 3, '#f0d060', null); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; k.star(c, Math.cos(a) * 140, -50 + Math.sin(a) * 60, 10, (Math.sin(t * 4 + i) + 1) / 2); }
  c.restore();
}
function crate(c, k, P, w, h, text) {
  k.rect(c, -w / 2, -h / 2, w, h, '#b08a5a', P.ink, 3);
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-w / 2, -h / 2 + i * h / 4); c.lineTo(w / 2, -h / 2 + i * h / 4); k.stroke(c, '#8a6a3a', 2); }
  c.fillStyle = '#2a2622'; c.font = '400 26px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 0);
}

export const scenes = [
  { // 0.00 "The man famous for finding Troy may have destroyed the real Troy." — the hook montage
    start: 0, title: 'Finding Troy, Destroying Troy',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the gold
        const { k, P, W, v } = S;
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 960, u, { color: '#ecd57a', alpha: 0.18 });
        treasure(ctx, k, P, W / 2, 1060, 2.4, S.t);
      } },
      { at: 'famous', trans: 'flashcut', draw(ctx, u, S) { // archive film
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); hillCake(c, k, P, w / 2, h * 0.95, w * 0.8, h * 0.45); k.figure(c, w * 0.75, h * 0.5, { ...SCHLIEMANN, s: 0.7 }); }, { tone: 'bw', label: 'HISARLIK · 1870s' });
      } },
      { at: 'finding', trans: 'slam', draw(ctx, u, S) { // the hill
        const { k, P, W, v } = S;
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 520);
        v.label(ctx, 'TROY?', W / 2, 520, W / 2, 660, tween(u, 0.1, 0.4), { mono: true, size: 40, color: RED });
      } },
      { at: 'may', trans: 'stack', draw(ctx, u, S) { // the trench
        const { k, P, W, v } = S, de = S.at('destroyed');
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 520, { trench: tween(u, 0.1, de + 0.6) });
        k.stamp(ctx, 'DESTROYED?', W / 2, 560, 100, tween(u, de, de + 0.3), -0.1, RED);
      } },
    ],
  },
  { // 6.28 "For centuries, people think the Trojan War is just a myth from Homer."
    start: 6.0, title: 'Just a Myth?',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, ho = S.at('Homer');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 700, 620, { kind: 'pamphlet', masthead: 'Homer', date: 'THE ILIAD', headline: 'The Trojan\nWar', headSize: 76, textSize: 30, lines: ['Sing, goddess…'], rot: -0.03, at: 0, enter: 'slap' });
        v.label(ctx, 'AN EPIC POEM', W / 2, 1130, W / 2, 1120, tween(u, ho - 0.4, ho), { mono: true, size: 30, color: RED });
      } },
      { at: 'just', trans: 'seal', draw(ctx, u, S) {
        const { W, v } = S, my = S.at('myth');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 700, 620, { kind: 'pamphlet', masthead: 'Homer', date: 'THE ILIAD', headline: 'The Trojan\nWar', headSize: 76, textSize: 30, lines: ['Sing, goddess…'], rot: -0.03, at: 0 });
        S.k.stamp(ctx, 'JUST A MYTH?', W / 2, 900, 90, tween(u, my - 0.2, my + 0.1), -0.12, RED);
      } },
    ],
  },
  { // 10.92 "Then a British official, Frank Calvert, becomes convinced Troy lies under a hill in Turkey called Hisarlik."
    start: 10.7, title: 'Frank Calvert’s Hill',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: -0.02, caption: 'Frank Calvert', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...CALVERT, s: 2.3, armF: [1.0, 0.3] }); });
        v.label(ctx, 'A BRITISH OFFICIAL', W / 2, 1130, W / 2, 1080, tween(u, 0.4, 0.8), { mono: true, size: 30, color: RED });
      } },
      { at: 'convinced', trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, hi = S.at('hill');
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 520);
        v.label(ctx, 'TROY LIES UNDER HERE', W / 2, 520, W / 2, 700, tween(u, hi - 0.6, hi - 0.2), { mono: true, size: 32, color: RED });
      } },
      { at: 'Turkey', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, hs = S.at('Hisarlik');
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [27, 39.5], span: 6, detail: '10m', highlight: { Turkey: v.VP.hi }, cities: [{ at: HISARLIK, name: 'Hisarlik', k: tween(u, hs - 0.4, hs), dy: -60 }] });
      } },
    ],
  },
  { // 18.86 "In 1870, a rich German businessman, Heinrich Schliemann, arrives, on Calvert's advice."
    start: 18.6, title: 'Schliemann Arrives',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1870');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 820, 1850, 1870, tween(u, yr - 0.1, yr + 0.5), { size: 220, comma: false });
      } },
      { at: 'Heinrich', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 840, 620, 700, { rot: 0.02, caption: 'Heinrich Schliemann', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...SCHLIEMANN, s: 2.3, armF: [1.6, 0.3] }); });
        v.label(ctx, 'A RICH GERMAN BUSINESSMAN', W / 2, 1130, W / 2, 1080, tween(u, 0.2, 0.6), { mono: true, size: 28, color: RED });
      } },
      { at: 'on', trans: 'whip', draw(ctx, u, S) {
        const { W, v } = S, ad = S.at('advice');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 720, 600, { kind: 'ledger', masthead: 'A Letter', date: 'F. CALVERT', headline: 'Dig at\nHisarlik', headSize: 70, textSize: 30, lines: ['Troy is under this hill.'], hiLine: 0, hiK: tween(u, ad - 0.3, ad + 0.3), rot: 0.03, at: 0, enter: 'slap' });
      } },
    ],
  },
  { // 25.28 "He cuts a giant trench straight through the hill, tossing away layers he thinks are too young."
    start: 25.1, title: 'The Great Trench',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, tr = S.at('trench'), hi = S.at('hill,');
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 520, { trench: tween(u, tr - 0.2, hi + 0.4), numerals: true });
        for (let i = 0; i < 3; i++) k.figure(ctx, 330 + i * 200, 660, { ...WORKER(i), s: 0.7, armF: [1.8 + Math.sin(S.t * 6 + i) * 0.3, 0.6] });
        v.headline(ctx, 'A giant *trench*', W / 2, 440, 86, { at: tr - 0.3 });
      } },
      { at: 'tossing', trans: 'flashcut', draw(ctx, u, S) {
        const { k, P, W, v } = S, yo = S.at('young.');
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 520, { trench: 1, numerals: true });
        for (let i = 0; i < 5; i++) { const q = ((u * 0.9 + i * 0.2) % 1); k.rect(ctx, lerp(540, 980, q), 640 - Math.sin(q * Math.PI) * 220, 60, 30, LAYERS[8 - (i % 4)], P.ink, 2); }
        v.label(ctx, 'TOO YOUNG?', 800, 420, 760, 560, tween(u, yo - 0.4, yo), { mono: true, size: 34, color: RED });
      } },
    ],
  },
  { // 32.20 "In 1873, he announces Priam's Treasure, gold of Troy's legendary king."
    start: 31.9, title: 'Priam’s Treasure',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, an = S.at('announces');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 860, { w: 760, h: 520, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => telegram(c, k, P, 700, ["PRIAM'S TREASURE", 'FOUND AT TROY', '— SCHLIEMANN'], tween(u, an - 0.2, an + 1.6)));
      } },
      { at: 'gold', trans: 'zoom', draw(ctx, u, S) {
        const { k, P, W, v } = S, ki = S.at('king.');
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 900, u, { color: '#ecd57a', alpha: 0.18 });
        treasure(ctx, k, P, W / 2, 1000, 2.6, S.t);
        v.headline(ctx, "Troy's legendary *king*", W / 2, 460, 80, { at: ki - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 39.20 "But it's from a layer about 1,000 years older than Homer's Troy,"
    start: 39.0, title: 'The Wrong Layer',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, P, W, v } = S, la = S.at('layer');
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 620, { numerals: true, glow: 1, glowA: tween(u, la - 0.2, la + 0.3) });
        v.label(ctx, 'THE GOLD: TROY II', 820, 460, 640, 1060, tween(u, la, la + 0.4), { mono: true, size: 28, color: RED });
      } },
      { at: 'older', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, ho = S.at("Homer's");
        v.board(ctx, 'kraft');
        hillCake(ctx, k, P, W / 2, 1180, 860, 620, { numerals: true, glow: 5.5, glowA: tween(u, ho - 0.3, ho + 0.2) });
        v.counter(ctx, W / 2, 400, 0, 1000, tween(u, 0, 0.6), { size: 100, prefix: '≈', suffix: ' yrs', comma: true, label: 'older' });
        v.label(ctx, "HOMER'S TROY: VI–VII", 820, 560, 640, 760, tween(u, ho, ho + 0.4), { mono: true, size: 28, color: '#2f5f8a' });
      } },
    ],
  },
  { // 44.22 "and he smuggles it out of the country."
    start: 44.0, title: 'Smuggled Out', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('smuggles');
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [25.2, 39], span: 7, detail: '10m', highlight: { Turkey: v.VP.hi }, routes: [{ from: HISARLIK, to: ATHENS, k: tween(u, sm, sm + 1.2), bend: 0.3, color: RED }], cities: [{ at: HISARLIK, name: 'Hisarlik', k: 1, dy: -60 }, { at: ATHENS, name: 'Athens', k: tween(u, sm + 0.8, sm + 1.2), dy: 60 }] });
      v.cutout(ctx, 760, 560, { w: 300, h: 200, at: sm - 0.2, enter: 'pop', border: 8, rot: 0.06 }, c => crate(c, k, P, 260, 160, 'GOODS'));
      k.stamp(ctx, 'SMUGGLED', W / 2, 1060, 90, tween(u, sm + 0.4, sm + 0.7), -0.1, RED);
    },
  },
  { // 47.14 "A legend found, and nearly ruined, by its hunter."
    start: 46.9, title: 'Found and Nearly Ruined',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, ru = S.at('ruined');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A LEGEND FOUND', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); hillCake(c, k, P, w / 2, h - 10, w * 0.7, h * 0.8, {}); } },
          { at: ru - 0.4, label: 'NEARLY RUINED', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); hillCake(c, k, P, w / 2, h - 10, w * 0.7, h * 0.8, { trench: 1 }); } },
        ], { gap: 22, area: [0, 380, 1080, 800] });
      } },
      { at: 'by', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S, hu = S.at('hunter.');
        v.board(ctx, 'slate');
        v.cutout(ctx, W / 2, 1200, { w: 440, h: 760, ox: 220, oy: 740, at: 0, border: 12 }, c => k.figure(c, 0, 0, { ...SCHLIEMANN, s: 2.0, armF: [1.2, 0.3] }));
        v.headline(ctx, 'By its *hunter*', W / 2, 460, 96, { at: hu - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 52.04 outro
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
      v.cutout(ctx, W / 2, 1080, { w: 340, h: 220, at: 0.6, enter: 'pop', border: 10 }, c => treasure(c, k, P, 0, 60, 0.9, S.t));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'sparkle', gain: 0.4 }, { t: 0.45, type: 'shutter', gain: 0.35 }, { t: 1.2, type: 'thud', gain: 0.35 }, { t: 2.2, type: 'scratch', gain: 0.35 }, { t: 3.5, type: 'stamp', gain: 0.5 },
  { t: 6.4, type: 'page', gain: 0.35 }, { t: 9.2, type: 'stamp', gain: 0.45 },
  { t: 11.0, type: 'shutter', gain: 0.3 }, { t: 13.6, type: 'thud', gain: 0.35 }, { t: 16.2, type: 'pin', gain: 0.35 },
  { t: 19.0, type: 'counter', gain: 0.35 }, { t: 21.9, type: 'shutter', gain: 0.3 }, { t: 24.3, type: 'paper', gain: 0.35 },
  { t: 26.1, type: 'scratch', gain: 0.4 }, { t: 27.0, type: 'scratch', gain: 0.35 }, { t: 29.3, type: 'whoosh', gain: 0.3 }, { t: 29.9, type: 'whoosh', gain: 0.3 },
  { t: 32.3, type: 'typewriter', gain: 0.4 }, { t: 36.3, type: 'sparkle', gain: 0.45 },
  { t: 39.4, type: 'marker', gain: 0.35 }, { t: 40.5, type: 'counter', gain: 0.3 }, { t: 42.7, type: 'ding', gain: 0.35 },
  { t: 44.6, type: 'slide', gain: 0.35 }, { t: 45.4, type: 'stamp', gain: 0.5 },
  { t: 47.3, type: 'swish', gain: 0.3 }, { t: 49.3, type: 'swish', gain: 0.3 },
  { t: 52.1, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'D', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 6.0, mood: 'intro' }, { from: 6.0, to: 25.1, mood: 'groove' }, { from: 25.1, to: 31.9, mood: 'tense' },
    { from: 31.9, to: 39.0, mood: 'triumph' }, { from: 39.0, to: 51.8, mood: 'tense' }, { from: 51.8, to: 56.4, mood: 'end' },
  ],
};
