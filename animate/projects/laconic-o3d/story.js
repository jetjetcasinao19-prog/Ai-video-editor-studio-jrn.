// "The One-Word Comeback" — 2.5D STICKMAN CARTOON (origin3d) remake of ../laconic-vox, on its voice-over (pauses
// trimmed gently to keep it over 30 s). A Spartan smirking with a one-word scroll; Sparta in Laconia (map); Spartans
// saying a lot with few words; King Philip II of Macedon dictating his threat; a rider carrying it south; the reply,
// "If."; Philip's face; the dictionary word "laconic"; short, sharp and to the point — and back to the smirk.
//
// Facts used on screen (checked, as in laconic-vox): Sparta was in Laconia, a region of the Peloponnese; Spartans
// were known for terse speech; as Plutarch tells it (Moralia, "On Talkativeness"), Philip II of Macedon — Alexander
// the Great's father — threatened "if I invade Laconia, I will destroy Sparta" and the Spartans answered "If";
// English "laconic" comes from Laconia.
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: 'The One-Word Comeback', slug: 'laconic-o3d', voice: 'voice.mp3', duration: 30.48,
  pace: 1.2, pulse: .025, punch: .12, camSpeed: 1.6, master: true,
  hook: 'ONE WORD WON', hookB: 'THE BEST COMEBACK EVER', question: 'What’s the best one-word comeback you know?', thumbText: 'ONE WORD WON', thumbAt: 1.2,
  light: [[24.38, 'sunburst', 1.4]],
  hot: /comeback|one|word|laconia|few|threat|destroy|if\.|laconic|short|sharp|point/i,
  freeze: [[13.0, 'PHILIP II', 'King of Macedon', 1.0]],
  fx: [['threat.', 'shake', .4], [17.4, 'stamp:OR ELSE!', 1.0], [22.99, 'punch', .4], ['point.', 'punch', .3]],
  sources: [['story', 'Plutarch, Moralia ("On Talkativeness")']],
  palette: ['#2a1d1a', '#a82a2a', '#e2b64a', '#f4ead0', '#5a3a6a', '#3a5a8a'], paletteStrength: .2,
};

// ---- the cast ----
const SPARTAN = (i) => ({ jacket: '#a82a2a', inner: '#c8a26a', robe: 80, belt: '#5a3a22', hat: 'helmet', skin: ['#e2b48a', '#d8a878', '#f0c8a0'][i % 3], hair: '#3a2a20', mustache: i === 1, face: ['wide', 'long', ''][i % 3] });
const PHILIP = { jacket: '#5a3a6a', inner: '#e2b64a', robe: 190, hat: 'crown', skin: '#e2b48a', hair: '#3a2a20', mustache: true, face: 'wide' };
const SCRIBE = { jacket: '#8a7a5a', robe: 150, skin: '#e2b48a', hair: '#5a3a22', glasses: false };
const RIDER = { jacket: '#5a3a6a', inner: '#c8a26a', hat: 'helmet', skin: '#e2b48a' };

// ---- 2D pictures ----
const ifScroll = (g, w, h, u) => {   // the whole reply
  g.fillStyle = '#2a1d1a'; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .35);
  g.save(); g.translate(w / 2, h * .46); g.fillStyle = '#efe2c4'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.fillRect(-w * .36, -h * .26 * k, w * .72, h * .52 * k); g.strokeRect(-w * .36, -h * .26 * k, w * .72, h * .52 * k);
  for (const s of [-1, 1]) { g.fillStyle = '#c8a26a'; g.beginPath(); g.roundRect(-w * .4, s * h * .27 * k - h * .02, w * .8, h * .04, h * .02); g.fill(); g.stroke(); }
  if (u > .35) { const z = Math.min(1, (u - .35) / .15); g.scale(2 - z, 2 - z); g.fillStyle = '#17110f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic ${h * .12}px Georgia, serif`; g.fillText('"If."', 0, 0); }
  g.restore(); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .028}px "Archivo Black"`; g.fillText("SPARTA'S WHOLE REPLY", w / 2, h * .8);
};
const dictionary = (g, w, h, u) => {
  g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.textAlign = 'left'; g.textBaseline = 'middle'; const x = w * .17;
  g.fillStyle = '#17110f'; g.font = `${h * .07}px Georgia, serif`; g.fillText('la·con·ic', x, h * .3); g.fillStyle = '#8e2a30'; g.font = `italic ${h * .03}px Georgia, serif`; g.fillText('adjective', x, h * .36);
  const k = Math.min(1, u / .5); g.fillStyle = '#17110f'; g.font = `${h * .034}px Georgia, serif`; ['using very few words.'].forEach((s, i) => g.fillText(s.slice(0, Math.floor(s.length * k)), x, h * .44));
  if (u > .8) { g.fillStyle = '#5a4a3a'; g.font = `italic ${h * .028}px Georgia, serif`; g.fillText('from LACONIA, home of Sparta', x, h * .52); }
  g.strokeStyle = '#17110f'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, h * .24); g.lineTo(w * .83, h * .24); g.stroke();
};

// ---- the places ----
export const sets = {
  sparta: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', mountains: true, town: 'old', townRadius: [16, 32], smoke: [[-8, 1, -16]],
    props: [['column', [-4, 0, -6], { h: 5.6 }], ['column', [4, 0, -6], { h: 5.6 }], ['stones', [2.6, 0, 1.4]], ['bush', [-3.6, 0, 1]], ['tree', [-7, 0, -4]]],
    animals: [{ kind: 'horse', pos: [-14, 0, -3], h: 2.2, act: t => { const k = Math.min(1, Math.max(0, (t - 18.9) / 1.3)); return { hide: t < 18.85 || t > 20.4, x: -6 + 9 * k, z: .5, walk: 3, rider: RIDER, riderExpr: 'determined' }; } }],
    people: [
      { who: SPARTAN(0), pos: [0, 0, -1.4], h: 2.4, act: t => ({ expr: t < 3.4 || t > 28.3 ? 'smug' : t > 22.9 && t < 24.6 ? 'smug' : t > 20.3 && t < 22.9 ? 'think' : 'deadpan', hold: t < 3.4 || t > 22.9 ? 'IF.' : undefined, arm: t < 3.4 || t > 22.9 ? 'present' : 'hips', react: [[22.2, 'nod']] }) },
      { who: SPARTAN(1), pos: [-1.6, 0, -1.9], h: 2.4, act: t => ({ expr: t > 22.9 && t < 24.6 ? 'laugh' : 'deadpan', arm: 'hips', react: [[23.1, 'hop']] }) },
      { who: SPARTAN(2), pos: [1.6, 0, -2.0], h: 2.4, act: t => ({ expr: t > 22.9 && t < 24.6 ? 'grin' : 'deadpan', arm: t > 26 ? 'up' : 'hang', bubble: t > 7.6 && t < 8.8 ? { text: '...', kind: 'say' } : null }) },
    ] }),
  macedon: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#5a3a6a', wall2: 'rgba(226,182,74,.18)', floor: 'marble', window: 'day', props: [['column', [-3.2, 0, -3.6], { h: 4.6 }], ['column', [3.2, 0, -3.6], { h: 4.6 }], ['desk', [1.6, 0, -2.2]], ['chandelier', [0, 4.2, -1]]],
    people: [
      { who: PHILIP, pos: [-.6, 0, -1.6], h: 2.5, talk: true, act: t => t < 22.9 ? { expr: t < 16.1 ? 'smug' : 'furious', arm: t > 16.8 ? 'point' : 'hips', react: [[16.2, 'jump']] } : { expr: t < 23.6 ? 'confused' : 'shock', arm: 'hang', pop: t > 23.2 && t < 24.2 ? '?' : null, react: [[23.75, 'doubletake']] } },
      { who: SCRIBE, pos: [1.4, 0, -1.6], h: 2.3, act: t => ({ expr: t < 18.6 ? 'worried' : 'shock', hold: 'pen', arm: 'paint' }) },
    ] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: t < 27.7 ? 'smug' : 'wink', arm: t > 26.6 && t < 27.6 ? 'point' : undefined }) }] }),
};

const H = 1.5, HERO = [0, H, -1.4];
export const shots = S => [
  // 0.00 The best comeback in history was one word.
  { set: 'sparta', at: 0, ...S.cam.crash({ target: HERO, dir: [.15, .08, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'sparta', at: 1.62, ...S.cam.macro({ target: [.45, 1.2, -1.4], yaw: -15, d: 3.4 }), cover: false },
  { set: 'sparta', at: 2.5, ...S.cam.low({ target: HERO, yaw: 25, d: 3.6 }), cover: false },
  // 3.49 Sparta was in a region of Greece called Laconia.
  { at: 3.49, graphic: S.G.map({ points: [[22.43, 37.07, 'Sparta'], [23.73, 37.98, 'Athens'], [22.52, 40.76, 'Macedon']], region: [19, 27, 35, 42], title: 'LACONIA, GREECE' }) },
  { set: 'sparta', at: 5.45, tr: ['zoom', .3], ...S.cam.drone({ points: [[-8, 9, 12], [-3, 5, 7], [0, 2.4, 5]], look: [0, 1.4, -2] }), cover: false },
  // 6.68 Spartans were famous for saying a lot with very few words.
  { set: 'sparta', at: 6.68, ...S.cam.orbit({ target: [0, H, -1.7], r: 4.4, from: -30, to: 10, fov: 44 }) },
  { set: 'sparta', at: 9.08, ...S.cam.crash({ target: [1.6, H, -2], dir: [.2, .05, 1], d0: 4, d1: 2.2 }), cover: false },
  // 10.83 As the story goes, King Philip II, father of Alexander the Great, sends them a threat.
  { set: 'macedon', at: 10.83, tr: ['scroll', .95, '346 BC', 'MACEDON'], ...S.cam.push({ target: [-.6, H, -1.6], d0: 5.4, d1: 3.6 }), cover: false },
  { set: 'macedon', at: 13.51, ...S.cam.side({ target: [.4, H, -1.6], yaw: 0, d: 5 }), cover: false },
  { set: 'macedon', at: 15.41, ...S.cam.crash({ target: [-.6, H + .05, -1.6], dir: [.15, .1, 1], d0: 4.5, d1: 2.2 }), cover: false },
  // 16.83 If I invade your land, I will destroy your city.
  { set: 'macedon', at: 16.83, A: [[.2, 1.7, 3.4], [-.4, 2.3, -1.6], 46], B: [[0, 1.7, 2.6], [-.4, 2.3, -1.6], 44], shake: [18.83, .5, .05], speed: 1, cover: false },   // room for the shouted threat
  { set: 'sparta', at: 18.9, tr: ['whip', .28], A: [[0, 1.6, 6], [-6, 1.3, -3], 50], B: [[0, 1.6, 5.4], [-2, 1.3, -3], 48], speed: 1, cover: false },
  // 20.36 The Spartans reply with one word:
  { set: 'sparta', at: 20.36, ...S.cam.push({ target: HERO, dir: [-.1, .05, 1], d0: 4.4, d1: 2.6 }) },
  // 22.91 If.
  { at: 22.91, graphic: ifScroll },
  // 23.63 That's where we get the word laconic.
  { set: 'macedon', at: 23.63, tr: ['whip', .28], ...S.cam.crash({ target: [-.6, H + .05, -1.6], dir: [.1, .1, 1], d0: 4, d1: 1.9 }), cover: false },
  { at: 24.35, graphic: dictionary },
  // 25.98 Short, sharp, and to the point.
  { set: 'studio', at: 25.98, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'sparta', at: 27.28, tr: ['zoom', .3], ...S.cam.spin({ target: [0, H, -1.7], yaw: 0, d: 5 }), cover: false },
  // 28.33 Every legend has a beginning.  → back to the smirk of the first shot
  { set: 'sparta', at: 28.33, tr: ['dissolve', .3], A: [[.15 * 4.4 / 1.014, H + .08 * 4.4 / 1.014, -1.4 + 4.4 / 1.014], HERO, 40], B: [[.15 * 6.5 / 1.014, H + .08 * 6.5 / 1.014, -1.4 + 6.5 / 1.014], HERO, 40], speed: 1, cover: false },
];

export const tags = [['Sparta', 'Laconia.', 'SPARTA', 'Laconia, Greece']];
export const sfx = S => [
  ['comeback', 'hit', .6], ['word.', 'pop', .6], ['Laconia.', 'paper', .5], ['few', 'tick', .6], ['story', 'paper', .5], ['threat.', 'gong', .6], ['destroy', 'impact', .8], [18.95, 'gallop', .8, 1.4],
  ['reply', 'swell', .5], [22.99, 'stamp', .9], ["That's", 'boing', .5], ['laconic.', 'chime', .6], ['Short,', 'whoosh', .5], ['sharp,', 'whoosh', .5], ['point.', 'hit', .7], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'warm'], [10.8, 'tense'], [20.3, 'calm'], [22.9, 'bright']], hits: [22.99] };
