// "The One-Word Reply" — OTTOMAN VOX · CINEMA (the 2.5D world): the first short
// made with the upgraded skill. Flat 2D Ottoman-miniature characters (thick ink
// outline, talking and blinking with the voice) stand inside lit 3D sets — a
// hillside in Laconia, a Spartan camp at night, King Philip's hall, a war-map
// table, a scholar's desk — filmed by a camera that never stops moving, with
// depth of field, lamp glow, light beams and dust; the Vox graphics (labels
// pinned to 3D points, clippings, highlighter captions) sit on top.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Sparta was in Laconia, a region of the
// Peloponnese; Spartans were known for terse speech; as Plutarch tells it
// (Moralia, "On Talkativeness"), Philip II of Macedon — Alexander the Great's
// father — threatened "if I invade Laconia, I will destroy Sparta" and the
// Spartans answered "If"; English "laconic" comes from Laconia.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'The One-Word Reply',
  slug: 'laconic-ottomanvox',
  style: 'ottomanvox',
  layout: 'cinema',
  width: 1080, height: 1920, fps: 30,
  duration: 37.0,
  voice: 'voice.mp3',
  seed: 31,
  captionChars: 18,
  hook: { text: 'History\'s best comeback was *ONE* word', label: 'LACONIC' },
  brandKit: '',
  outro: { at: 35.3 },
};

const SPARTAN = (i = 0) => ({ robe: ['#a8281c', '#952418', '#b43424'][i % 3], robeP: 'stripes', robePc: '#c4371f', inner: '#c08a3a', sash: '#5a3a1a', hat: 'greekhelm', hatColor: '#c08a3a', crest: '#2a1c12', beard: 'short', beardColor: '#3a2a1a', skin: ['#d9a882', '#c99a6e', '#e2b48a'][i % 3] });
const PHILIP = { robe: '#5a2a6a', robeP: 'cintamani', robePc: '#c9a227', inner: '#ecd57a', sash: '#c9a227', hat: 'crown', hatColor: '#c9a227', beard: 'long', beardColor: '#3a2a1a', skin: '#d9a882' };
const COURTIER = (i = 0) => ({ robe: ['#2f5f8a', '#3d6b4f'][i % 2], robeP: 'dots', robePc: '#ecd57a', inner: '#efe6cf', sash: '#c9a227', hat: 'shorthair', hair: '#3a2a1a', beard: 'short', skin: '#e2b48a' });
const MESSENGER = { robe: '#7a5a3a', robeP: 'stripes', robePc: '#8a6a4a', inner: '#e8dcc0', sash: '#2a1c12', hat: 'shorthair', hair: '#2a1c12', skin: '#c99a6e' };
const SPARTA = [22.43, 37.07], PELLA = [22.52, 40.76];

// paper props, drawn once as textures for the 3D sets
function scrollTex(S, key, lines, title) {
  return S.d3.texture(key, 640, 900, (c, w, h) => {
    c.fillStyle = '#efe0b8'; c.fillRect(0, 0, w, h);
    for (const y of [0, h - 40]) { c.fillStyle = '#c9a227'; c.fillRect(0, y, w, 40); }
    c.fillStyle = '#2a1c12'; c.textAlign = 'center'; c.font = 'italic 400 58px Garamond'; c.fillText(title, w / 2, 130);
    c.font = '400 46px Garamond'; lines.forEach((l, i) => c.fillText(l, w / 2, 240 + i * 76));
    c.strokeStyle = 'rgba(120,90,50,0.35)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(80, 560 + i * 60); c.lineTo(w - 80, 560 + i * 60); c.stroke(); }
  });
}
function scrapTex(S) {
  return S.d3.texture('if-scrap', 420, 300, (c, w, h) => {
    c.fillStyle = '#ead8ae'; c.beginPath(); c.moveTo(10, 20); c.lineTo(w - 30, 6); c.lineTo(w - 6, h - 30); c.lineTo(24, h - 8); c.closePath(); c.fill();
    c.fillStyle = '#2a1c12'; c.font = 'italic 400 170px Garamond'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('If', w / 2, h / 2 + 8);
  });
}
function mapTex(S) {
  return S.d3.texture('greece-map', 1200, 840, (c, w, h) => {
    S.v.map(c, 0, 0, w, h, { style: 'vox', center: [22.6, 38.9], span: 5.2, detail: '10m', highlight: { Greece: S.VP.hi }, cities: [{ at: SPARTA, name: 'Sparta', k: 1, dy: 46 }, { at: PELLA, name: 'Macedon', k: 1, dy: -46 }] });
    c.fillStyle = 'rgba(196,55,31,0.22)'; c.beginPath(); c.ellipse(w * 0.46, h * 0.83, 120, 80, 0.3, 0, TAU); c.fill();
  });
}
function dictTex(S) {
  return S.d3.texture('dict-laconic', 900, 520, (c, w, h) => {
    c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2622'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.font = 'italic 400 120px Garamond'; c.fillText('laconic', 60, 160);
    c.font = '400 40px Garamond'; c.fillText('(adj.) from Laconia, Sparta\'s land', 60, 240);
    c.font = '400 56px Garamond'; c.fillText('using very few words', 60, 360);
  });
}
const outroSeal = S => S.d3.texture('outro-seal', 512, 512, (c, w, h) => {
  const { k, P } = S; c.translate(w / 2, h / 2);
  k.circle(c, 0, 0, 220, P.lapis, P.gold, 12);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 236, Math.sin(a) * 236, 9, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
  if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 206, 0, TAU); c.clip(); c.drawImage(S.logo, -206, -206, 412, 412); c.restore(); }
});

export const scenes = [
  { // 0.00 "The best comeback in history was one word." — the hook montage (fast cuts)
    start: 0, title: 'One Word',
    shots: [
      { draw(ctx, u, S) { // a Spartan on a hillside at golden hour
        const k = S.k;
        S.d3.shot(ctx, { set: 'landscape', hills: 0.7, trees: 6, move: 'push', cam: { target: [0, 1.75, 0], dist: 4.4, height: 0.1, yaw: -0.25, amount: 0.8 }, dof: 0.7,
          actors: [{ at: [0, 0, 0], draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(0), s: 1, armF: [0.3, 0.4], ...f }), h: 1.85 }] });
      } },
      { at: 'comeback', trans: 'flashcut', draw(ctx, u, S) { // King Philip's hall
        const k = S.k;
        S.d3.shot(ctx, { set: 'divan', move: 'push', cam: { target: [0, 2.0, -2.9], dist: 4.6, height: 0.1, yaw: 0.15 }, dof: 0.5,
          actors: [{ at: 'throne', draw: (c, f) => k.figure(c, 0, 0, { ...PHILIP, s: 1, armF: [2.0, 0.3], ...f }), h: 1.9 }] });
      } },
      { at: 'history', trans: 'slam', draw(ctx, u, S) { // the threat on a scholar's desk
        S.d3.shot(ctx, { set: 'study', papers: [{ tex: scrollTex(S, 'threat', ['If I invade', 'your land,', 'I will destroy', 'your city.'], 'To Sparta'), at: [-0.2, 0], size: [0.9, 1.25], yaw: 0.12 }], move: 'crane', cam: { dist: 2.2, height: 1.3 }, dof: 0.6 });
      } },
      { at: /^was$/, trans: 'whipup', draw(ctx, u, S) { // Spartans at the campfire
        const k = S.k;
        S.d3.shot(ctx, { set: 'camp', move: 'orbit', cam: { target: [0, 1.5, 0], dist: 5.4, height: 0.3, arc: 0.8 }, dof: 0.6,
          actors: [{ at: 'fireL', draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(1), s: 1, ...f }), h: 1.8 }, { at: 'fireR', draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(2), s: 1, face: -1, ...f }), h: 1.8 }] });
      } },
      { at: 'one', trans: 'stack', draw(ctx, u, S) { // …and the one-word reply
        const view = S.d3.shot(ctx, { set: 'study', light: 'candle', papers: [{ tex: scrapTex(S), at: [0, 0.1], size: [0.6, 0.42], yaw: -0.1 }], move: 'push', cam: { dist: 1.6, height: 1.1, amount: 1.2 }, dof: 0.8 });
        S.v.headline(ctx, 'ONE word', S.W / 2, 420, 110, { at: S.at('word.') - 0.1, color: S.VP.cream });
      } },
    ],
  },
  { // 4.56 "Sparta was in a region of Greece called Laconia."
    start: 4.3, title: 'Laconia', trans: 'dissolve', source: 'Natural Earth',
    draw(ctx, u, S) {
      const la = S.at('Laconia');
      S.d3.shot(ctx, { set: 'maproom', mapTex: mapTex(S), move: 'crane', cam: { target: [0.4, 1.0, 0.5], dist: 3.0, height: 2.0, yaw: 0.2 }, dof: 0.45,
        tokens: [{ at: [0.46, 0.83], color: '#a8281c', flag: true }],
        labels: [{ at: [(0.46 - 0.5) * 4.0, 1.05, (0.83 - 0.5) * 2.8], text: 'LACONIA', dy: -260, dx: 80, k: tween(u, la - 0.4, la + 0.2), color: S.VP.red }] });
    },
  },
  { // 8.04 "Spartans were famous for saying a lot with very few words."
    start: 7.8, title: 'Few Words',
    shots: [
      { trans: 'dissolve', draw(ctx, u, S) { // Spartans by the campfire at night
        const k = S.k, fa = S.at('famous');
        S.d3.shot(ctx, { set: 'camp', move: 'orbit', cam: { dist: 4.8, height: 0.4, arc: 0.5 }, dof: 0.55,
          actors: [
            { at: 'fireL', draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(0), s: 1, armF: [0.4, 0.4], ...f }), h: 1.8, talk: true },
            { at: 'fireR', draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(1), s: 1, face: -1, armF: [0.3, 0.4], ...f }), h: 1.8 },
            { at: [0.1, 0, -1.9], draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(2), s: 1, ...f }), h: 1.8 },
          ] });
        S.v.headline(ctx, 'Famous for *few* words', S.W / 2, 330, 76, { at: fa - 0.3, color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over', maxW: 920 });
      } },
      { at: 'very', trans: 'focus', draw(ctx, u, S) { // a stack of scrolls vs a scrap
        const fe = S.at('words.');
        S.d3.shot(ctx, { set: 'study', papers: [
          { tex: scrollTex(S, 'long1', ['Most esteemed', 'and honourable', 'Lords of the', 'city, we write…'], 'A long letter'), at: [-0.32, -0.15], size: [0.5, 0.7], yaw: 0.18 },
          { tex: scrapTex(S), at: [0.36, 0.25], size: [0.36, 0.26], yaw: -0.15 }], move: 'push', cam: { target: [0, 0.95, 0.05], dist: 2.4, height: 1.7, amount: 0.6 }, dof: 0.45,
          labels: [{ at: [-0.32, 1.0, -0.15], text: 'MOST PEOPLE', dy: -300, dx: -60, k: tween(u, 0.1, 0.5) }, { at: [0.36, 0.95, 0.25], text: 'SPARTANS', dy: 330, dx: 60, k: tween(u, fe - 0.5, fe), color: S.VP.red }] });
      } },
    ],
  },
  { // 12.70 "As the story goes, King Philip II, father of Alexander the Great, sends them a threat."
    start: 12.5, title: 'Philip’s Threat',
    shots: [
      { trans: 'dissolve', source: 'Plutarch, Moralia', draw(ctx, u, S) {
        const k = S.k, ph = S.at('Philip');
        S.d3.shot(ctx, { set: 'divan', move: 'push', cam: { target: [0, 1.6, -1.8], dist: 5.6, height: 0.3, yaw: -0.1 }, dof: 0.5,
          actors: [
            { at: 'throne', draw: (c, f) => k.figure(c, 0, 0, { ...PHILIP, s: 1, armF: [0.6, 0.3], ...f }), h: 1.9, talk: 0.5 },
            { at: [-1.6, 0, -1.6], draw: (c, f) => k.figure(c, 0, 0, { ...COURTIER(0), s: 1, ...f }), h: 1.75 },
            { at: [1.6, 0, -1.6], draw: (c, f) => k.figure(c, 0, 0, { ...COURTIER(1), s: 1, face: -1, ...f }), h: 1.75 },
          ],
          labels: [{ at: [0, 2.3, -2.9], text: 'PHILIP II OF MACEDON', dy: -200, k: tween(u, ph - 0.2, ph + 0.3), color: S.VP.red }] });
        S.v.label(ctx, 'AS PLUTARCH TELLS IT', 300, 300, 300, 300, tween(u, 0.2, 0.6), { mono: true, size: 26 });
      } },
      { at: 'father', trans: 'focus', draw(ctx, u, S) {
        const k = S.k, al = S.at('Alexander');
        S.d3.shot(ctx, { set: 'divan', move: 'orbit', cam: { target: [0.3, 1.6, -2.5], dist: 5.4, height: 0.2, arc: 0.6, yaw: 0.3 }, dof: 0.6,
          actors: [
            { at: 'throne', draw: (c, f) => k.figure(c, 0, 0, { ...PHILIP, s: 1, armF: [1.6, 0.4], ...f }), h: 1.9 },
            { at: [0.9, 0, -2.2], draw: (c, f) => k.figure(c, 0, 0, { robe: '#ecd57a', robeP: 'dots', robePc: '#c9a227', inner: '#5a2a6a', sash: '#5a2a6a', hat: 'shorthair', hair: '#c9a24a', skin: '#e8c49a', s: 1, face: -1, ...f }), h: 1.45 },
          ],
          labels: [{ at: [0.9, 1.45, -2.2], text: 'ALEXANDER (THE GREAT)', dy: -180, dx: 60, k: tween(u, al - 0.3, al + 0.2) }] });
      } },
      { at: 'sends', trans: 'dissolve', draw(ctx, u, S) { // a messenger on the road south
        const k = S.k;
        S.d3.shot(ctx, { set: 'landscape', light: 'day', hills: 0.6, trees: 8, move: 'track', cam: { target: [0, 1.2, 0], dist: 6, height: 0.6, span: 2 }, dof: 0.5,
          actors: [{ at: [lerp(-1.5, 1.5, clamp(u / 2)), 0, 0], draw: (c, f) => k.figure(c, 0, 0, { ...MESSENGER, s: 1, walk: S.t * 11, armF: [0.9, 0.2], hold: cc => { cc.fillStyle = '#efe0b8'; cc.fillRect(-6, -30, 26, 34); }, ...f }), h: 1.75 }] });
        S.v.headline(ctx, 'A *threat*', S.W / 2, 330, 100, { at: S.at('threat') - 0.3, color: S.VP.ink });
      } },
    ],
  },
  { // 19.06 "If I invade your land, I will destroy your city."
    start: 18.9, title: 'The Threat',
    shots: [
      { trans: 'dip', draw(ctx, u, S) { // Philip, close, saying it
        const k = S.k;
        S.d3.shot(ctx, { set: 'divan', light: 'night', move: 'push', cam: { target: [0, 2.05, -2.9], dist: 2.1, height: 0.0, yaw: 0.05, amount: 1.0 }, dof: 0.8, rays: false,
          actors: [{ at: 'throne', draw: (c, f) => k.figure(c, 0, 0, { ...PHILIP, s: 1, armF: [2.4, 0.2], brow: -1, ...f }), h: 1.9, talk: true }] });
        S.v.headline(ctx, '"If I *invade* your land…"', S.W / 2, 330, 72, { at: 0.1, color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over', maxW: 940 });
      } },
      { at: 'destroy', trans: 'slam', draw(ctx, u, S) { // the map table: the army marches on Sparta
        const ci = S.at('city.');
        S.d3.shot(ctx, { set: 'maproom', mapTex: mapTex(S), move: 'drop', cam: { target: [0.2, 1.0, 0.3], dist: 3.2, height: 2.2, yaw: -0.2 }, dof: 0.5,
          tokens: [{ at: [0.5, lerp(0.12, 0.66, clamp(u / 2.6))], color: '#5a2a6a', flag: true }, { at: [0.46, 0.83], color: '#a8281c', flag: true }] });
        S.v.headline(ctx, '"…I will *destroy* your city."', S.W / 2, 330, 70, { at: 0.05, color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over', maxW: 940 });
        S.k.stamp(ctx, 'THREAT', S.W / 2, 1180, 110, tween(u, ci - 0.2, ci + 0.1), -0.1, S.VP.red);
      } },
    ],
  },
  { // 23.16 "The Spartans reply with one word, if."
    start: 22.9, title: 'The Reply',
    shots: [
      { trans: 'dissolve', draw(ctx, u, S) { // the Spartans read it and answer
        const k = S.k;
        S.d3.shot(ctx, { set: 'camp', light: 'golden', move: 'push', cam: { target: [0, 1.4, 0], dist: 4.4, height: 0.2, yaw: 0.1 }, dof: 0.5, stars: false,
          actors: [
            { at: 'fireL', draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(0), s: 1, armF: [1.6, 0.3], hold: cc => { cc.fillStyle = '#efe0b8'; cc.fillRect(-4, -34, 30, 40); }, ...f }), h: 1.8 },
            { at: 'fireR', draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(1), s: 1, face: -1, ...f }), h: 1.8, talk: true },
          ] });
        S.v.headline(ctx, 'The *reply*', S.W / 2, 330, 100, { at: S.at('reply') - 0.3, color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'one', trans: 'focus', draw(ctx, u, S) { // the scrap on the desk, candle-lit
        S.d3.shot(ctx, { set: 'study', light: 'candle', papers: [{ tex: scrapTex(S), at: [0, 0.1], size: [0.62, 0.44], yaw: 0.05 }], move: 'push', cam: { target: [0, 1.0, 0.1], dist: 1.9, height: 1.0, amount: 1.2 }, dof: 0.75 });
      } },
      { at: /^if\.$/i, trans: 'lightwipe', draw(ctx, u, S) { // IF.
        S.d3.shot(ctx, { set: 'study', light: 'candle', papers: [{ tex: scrapTex(S), at: [0, 0.1], size: [0.62, 0.44], yaw: 0.05 }], move: 'zoom', cam: { target: [0, 0.94, 0.1], dist: 1.0, height: 0.9, fov: 40 }, dof: 0.6 });
        S.k.stamp(ctx, '"IF."', S.W / 2, 420, 200, tween(u, 0.05, 0.3), -0.08, S.VP.red);
      } },
    ],
  },
  { // 27.52 "That's where we get the word laconic. Short, sharp, and to the point."
    start: 27.3, title: 'Laconic',
    shots: [
      { trans: 'dissolve', draw(ctx, u, S) {
        S.d3.shot(ctx, { set: 'study', papers: [{ tex: dictTex(S), at: [0, 0.05], size: [1.3, 0.75], yaw: 0 }], move: 'crane', cam: { target: [0, 0.95, 0.05], dist: 1.9, height: 1.3 }, dof: 0.55 });
      } },
      { at: 'Short,', trans: 'slam', draw(ctx, u, S) {
        const k = S.k, sh = S.at('sharp,'), po = S.at('point.');
        S.d3.shot(ctx, { set: 'landscape', hills: 0.7, trees: 6, move: 'orbit', cam: { target: [0, 1.5, 0], dist: 5.0, height: 0.1, arc: 0.7, yaw: 0.3 }, dof: 0.7,
          actors: [{ at: [0, 0, 0], draw: (c, f) => k.figure(c, 0, 0, { ...SPARTAN(0), s: 1, armF: [2.6, 0.2], ...f }), h: 1.85 }] });
        [['SHORT', 0], ['SHARP', sh], ['TO THE POINT', po]].forEach(([t, a], i) => S.v.label(ctx, t, S.W / 2, 330 + i * 110, S.W / 2, 330 + i * 110, tween(u, a - 0.15, a + 0.25), { mono: true, size: 44, color: i === 2 ? S.VP.red : S.VP.ink }));
      } },
    ],
  },
  { // 33.20 outro
    start: 32.9, title: 'The Origin of Things', trans: 'dissolve', still: true,
    draw(ctx, u, S) {
      S.d3.shot(ctx, { set: 'study', papers: [{ tex: outroSeal(S), at: [0, 0.05], size: [0.8, 0.8], yaw: 0 }, { tex: scrapTex(S), at: [0.75, 0.2], size: [0.4, 0.28], yaw: -0.3 }], move: 'push', cam: { target: [0, 0.95, 0.05], dist: 1.9, height: 1.5, amount: 0.6 }, dof: 0.5 });
      S.v.headline(ctx, 'Every legend has a *beginning*', S.W / 2, 330, 74, { at: 0.4, maxW: 900, color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over' });
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'whoosh', gain: 0.25 }, { t: 0.45, type: 'snap', gain: 0.3 }, { t: 1.2, type: 'slam', gain: 0.3 }, { t: 2.6, type: 'paper', gain: 0.35 }, { t: 2.95, type: 'hit', gain: 0.35 },
  { t: 6.5, type: 'pin', gain: 0.3 },
  { t: 8.2, type: 'fire', gain: 0.35 }, { t: 10.6, type: 'paper', gain: 0.3 },
  { t: 14.0, type: 'gong', gain: 0.28 }, { t: 16.6, type: 'chime', gain: 0.25 }, { t: 17.3, type: 'footsteps', gain: 0.3 },
  { t: 19.1, type: 'heartbeat', gain: 0.35 }, { t: 21.0, type: 'boom', gain: 0.3 }, { t: 21.9, type: 'stamp', gain: 0.45 },
  { t: 23.3, type: 'fire', gain: 0.25 }, { t: 24.6, type: 'paper', gain: 0.3 }, { t: 26.2, type: 'stamp', gain: 0.55 }, { t: 26.3, type: 'hit', gain: 0.35 },
  { t: 28.4, type: 'page', gain: 0.3 }, { t: 29.9, type: 'pop', gain: 0.35 }, { t: 30.5, type: 'pop', gain: 0.35 }, { t: 31.6, type: 'ding', gain: 0.4 },
  { t: 33.2, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'hicaz', gain: 0.28,
  sections: [
    { from: 0, to: 4.3, mood: 'intro' }, { from: 4.3, to: 12.5, mood: 'groove' }, { from: 12.5, to: 22.9, mood: 'tense' },
    { from: 22.9, to: 27.3, mood: 'sad' }, { from: 27.3, to: 32.9, mood: 'triumph' }, { from: 32.9, to: 37, mood: 'end' },
  ],
};
