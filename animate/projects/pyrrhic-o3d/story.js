// "Winning Can Ruin You" — 2.5D STICKMAN CARTOON (origin3d) remake of ../pyrrhic-vox, on its voice-over (tightened with
// tighten.py --speed 1.12). Ancient Legends, part 6.
// King Pyrrhus on a battlefield of tired men; his warships sailing to Italy; war elephants; two wins (Heraclea,
// Asculum); the cost in soldiers; "one more victory like this…" in his tent; Rome's armies keep coming; he sails home;
// the dictionary word; and back. Blender props: trireme, hoplite_shield, legion_standard, tent, lantern.
//
// Facts used on screen (checked, as in pyrrhic-vox): in 280 BC King Pyrrhus of Epirus crossed to Italy to fight Rome,
// bringing war elephants; he beat the Romans at Heraclea (280 BC) and Asculum (279 BC) but lost thousands of his best
// men and officers he could not replace; Plutarch (Life of Pyrrhus 21) reports him saying that one more such victory
// would ruin him; Rome kept raising new armies, and he left Italy in 275 BC.
export const meta = {
  title: 'Winning Can Ruin You', slug: 'pyrrhic-o3d', voice: 'voice.mp3', duration: 35.4,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /pyrrhic|winning|lost\.|elephants|beats|again|thousands|replace|ruined|armies|too/i,
  hook: 'HE WON AND LOST', hookB: 'WINNING CAN RUIN YOU',
  rehook: ['But', 'BUT THE COST…'],
  pops: [['280', '280 BC', 1.2], ['Heraclea,', 'WIN #1', 1.0], ['Asculum,', 'WIN #2', 1.0]],
  look: 'ancient',
  freeze: [[5.9, 'PYRRHUS', 'King of Epirus', 1.0]],
  fx: [['elephants.', 'shake', .5], ['ruined.', 'stamp:RUINED', .5], ['again.', 'punch', .3]],
  light: [[20.3, 'flicker', 2.5], [28.32, 'sunburst', 1.4]],
  sources: [['reportedly', 'Plutarch, Life of Pyrrhus 21'], ['280', 'Plutarch, Life of Pyrrhus 16–21']],
  series: 'ANCIENT LEGENDS', part: 6,
  cameo: { set: 'field', pos: [5.4, 0, -3.6], h: .6 },
  foreground: 'grass',
  question: 'What’s a win in your life that cost too much?',
  description: 'In 280 BC King Pyrrhus beat the Romans — twice. But each win cost him men he could not replace. His name became a word for winning that costs too much.',
  thumbText: 'HE WON AND LOST', thumbAt: 3.4,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#8a8a92', '#3a5a8a'], paletteStrength: .2,
};

// ---- the cast ----
const PYRRHUS = { jacket: '#5a3a6a', inner: '#e2b64a', robe: 110, hat: 'helmet', belt: '#5a3a22', beard: '#3a2a20', skin: '#e2b48a', face: 'long' };
const OFFICER = { jacket: '#a82a2a', inner: '#c8a26a', robe: 80, hat: 'helmet', belt: '#5a3a22', skin: '#d8a878', mustache: true };

// ---- 2D pictures ----
const lossCount = (g, w, h, u) => {   // each win: thousands of his best men
  g.fillStyle = '#5a3a5a'; g.fillRect(0, 0, w, h); const n = Math.min(60, Math.floor(u / 1.2 * 60));
  for (let i = 0; i < 60; i++) { const x = w * (.14 + (i % 10) * .08), y = h * (.3 + Math.floor(i / 10) * .065), gone = i < n;
    g.fillStyle = gone ? 'rgba(200,40,40,.85)' : '#f4ead0'; g.beginPath(); g.arc(x, y - h * .018, h * .011, 0, Math.PI * 2); g.fill(); g.fillRect(x - h * .008, y - h * .008, h * .016, h * .03); }
  g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('EVERY WIN COST HIM', w / 2, h * .2);
  g.fillStyle = '#e85a4a'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('THOUSANDS', w / 2, h * .76);
};
const dictionary = (g, w, h, u) => {
  g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.textAlign = 'left'; g.textBaseline = 'middle'; const x = w * .14;
  g.fillStyle = '#17110f'; g.font = `${h * .05}px Georgia, serif`; g.fillText('Pyr·rhic vic·to·ry', x, h * .3); g.fillStyle = '#8e2a30'; g.font = `italic ${h * .028}px Georgia, serif`; g.fillText('noun', x, h * .355);
  const k = Math.min(1, u / .6), s = 'a win that costs so much'; g.fillStyle = '#17110f'; g.font = `${h * .032}px Georgia, serif`; g.fillText(s.slice(0, Math.floor(s.length * k)), x, h * .43);
  if (u > .7) g.fillText('it is almost a defeat.', x, h * .48);
  if (u > 1) { g.fillStyle = '#5a4a3a'; g.font = `italic ${h * .026}px Georgia, serif`; g.fillText('from King Pyrrhus of Epirus', x, h * .55); }
  g.strokeStyle = '#17110f'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, h * .24); g.lineTo(w * .86, h * .24); g.stroke();
};

// ---- the places ----
const tired = t => (t > 15.1 && t < 20.3) || t < 1.8 || t > 33.6;
export const sets = {
  field: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', mountains: true, town: null, smoke: [[-9, 1, -14], [7, 1, -18]],
    props: [['model', [-2.2, 0, -2.8], { name: 'hoplite_shield', rot: .3 }], ['model', [2.6, 0, -3.2], { name: 'hoplite_shield', rot: -.3 }], ['model', [-6, 0, -10], { name: 'legion_standard', scale: 1.2, rot: .3 }], ['stones', [1.4, 0, 1.6]], ['sandbags', [-6, 0, -4], { n: 3, rows: 1 }]],
    animals: [{ kind: 'elephant', pos: [5, 0, -6], h: 3.4, act: t => ({ walk: t > 9.5 && t < 11 ? .7 : 0, rider: OFFICER, riderExpr: 'determined', armor: '#5a3a6a' }) }],
    crowds: [{ center: [0, 0, -5], n: 14, spread: [10, 3], era: 'hoplite', exprs: ['tired', 'sad', 'cry', 'tired'], cheer: [[11.1, 15.1]] }],
    people: [
      { who: PYRRHUS, pos: [0, 0, -1.2], h: 2.5, talk: true, act: t => tired(t) ? { expr: t > 33.6 || t < 1.8 ? 'tired' : 'sad', arm: 'droop' }
        : t < 4.2 ? { expr: t < 3.5 ? 'proud' : 'shock', arm: t < 3.5 ? 'cheer' : 'droop', react: [[3.6, 'doubletake']] } : t < 15.1 ? { expr: 'determined', arm: 'point', react: [[12.24, 'jump'], [14.66, 'jump']] } : { expr: 'tired', arm: 'droop' } },
    ] }),
  sea: (W, S) => W.outdoor({ sky: 'day', ground: 'sand', town: null, mountains: true, water: { size: [140, 90], pos: [0, 0, -30], color: 0x2a6a8a },
    props: [['model', [0, .2, -24], { name: 'trireme', scale: .6, rot: .5 }], ['model', [-16, .2, -34], { name: 'trireme', scale: .5, rot: .5 }], ['model', [14, .2, -36], { name: 'trireme', scale: .5, rot: .6 }]] }),
  tent: (W, S) => W.room({ w: 9, d: 7, h: 4, wallTex: 'plaster', wall: '#b8a682', floor: 'planks', dark: 0x4a3426, lamp: true,
    props: [['table', [0, 0, -2]], ['model', [0, 1.08, -2], { name: 'lantern', scale: 1.3 }], ['model', [-2.6, 0, -2.8], { name: 'hoplite_shield', rot: .3 }], ['chair', [1.6, 0, -2.2]]],
    people: [
      { who: OFFICER, pos: [1.6, 0, -1.4], h: 2.4, act: t => ({ expr: t < 22.8 ? 'happy' : 'shock', arm: t < 22.8 ? 'cheer' : 'hang', react: [[24.5, 'doubletake']] }) },
      { who: PYRRHUS, pos: [-.8, 0, -1.4], h: 2.5, talk: true, act: t => ({ expr: t < 22.3 ? 'tired' : 'angry', arm: t < 22.3 ? 'facepalm' : 'point', bubble: t > 22.8 && t < 25 ? { text: 'One more and we’re ruined!', kind: 'say' } : null }) },
    ] }),
  rome: (W, S) => W.outdoor({ sky: 'dusk', ground: 'dirt', mountains: true, town: null,
    props: [['model', [-3, 0, -4], { name: 'legion_standard', scale: 1.2, rot: .2 }], ['model', [3.2, 0, -6], { name: 'legion_standard', scale: 1.2, rot: -.2 }], ['model', [0, 0, -12], { name: 'tent', scale: 1.4, rot: .3 }]],
    crowds: [{ center: [0, 0, -5], n: 24, spread: [14, 6], era: 'legion', exprs: ['determined', 'angry', 'determined'] }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.6, 0, -2.6], { name: 'hoplite_shield', rot: -.6 }], ['model', [-2.6, 0, -2.6], { name: 'legion_standard', rot: .4 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 34 ? 'smug' : 'wink', arm: t > 31.4 && t < 32.6 ? 'point' : 'hips' }) }] }),
};

const H = 1.55, P0 = [0, H, -1.2];
export const shots = S => [
  // 0.00 Ever heard of a Pyrrhic victory? It's named after a king who kept winning and still lost.
  { set: 'field', at: 0, ...S.cam.crash({ target: P0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'field', at: 1.81, ...S.cam.wide({ target: [0, 1.2, -3], yaw: 15, d: 6 }), cover: false },
  { set: 'field', at: 3.26, ...S.cam.low({ target: P0, yaw: -25, d: 3.6 }), cover: false },
  // 4.75 280 BC. King Pyrrhus of Epirus in Greece sails to Italy to fight Rome,
  { set: 'field', at: 4.75, tr: ['zoom', .3], ...S.cam.push({ target: P0, d0: 5.2, d1: 3.4 }), cover: false },
  { set: 'sea', at: 7.44, tr: ['whip', .28], ...S.cam.drone({ points: [[18, 10, 4], [10, 7, -6], [4, 5, -14]], look: [[0, 1, -24], [0, 1, -24], [0, 1, -26]] }), cover: false },
  { at: 8.42, graphic: S.G.map({ points: [[20.8, 39.6, 'Epirus'], [12.5, 41.9, 'Rome']], route: true, region: [10, 24, 36, 44], title: '280 BC · TO ITALY' }) },
  // 9.62 bringing war elephants.
  { set: 'field', at: 9.62, tr: ['zoom', .3], ...S.cam.low({ target: [5, 2.2, -6], yaw: -20, d: 6 }), cover: false },
  // 10.96 At Heraclea, he beats the Romans. A year later, at Asculum, he beats them again.
  { set: 'field', at: 10.96, ...S.cam.drone({ points: [[-6, 6, 6], [-2, 4, 3], [0, 2.8, 2]], look: [0, 1.3, -3] }), cover: false },
  { set: 'field', at: 12.78, ...S.cam.orbit({ target: P0, r: 4.4, from: 30, to: -10, fov: 44 }), cover: false },
  { set: 'field', at: 14.3, ...S.cam.crash({ target: P0, dir: [-.15, .1, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // 15.18 But each win costs him thousands of his best soldiers and officers, men he can't replace.   (re-hook)
  { set: 'field', at: 15.18, ...S.cam.high({ target: [0, 1, -3.2], yaw: 0, d: 10 }), cover: false },
  { at: 16.41, graphic: lossCount },
  { set: 'field', at: 18.36, ...S.cam.dutch({ target: P0, yaw: 20, d: 3.4 }), cover: false },
  // 20.27 When someone congratulates him, Pyrrhus reportedly says, one more victory like this and we're ruined.
  { set: 'tent', at: 20.27, tr: ['scroll', .95, '279 BC', 'THAT NIGHT'], ...S.cam.push({ target: [.4, H, -1.4], d0: 5, d1: 3.6 }), cover: false },
  { set: 'tent', at: 22.27, A: [[-.8, 2.0, 2.6], [-.8, 1.9, -1.4], 50], B: [[-.8, 1.9, 1.6], [-.8, 1.9, -1.4], 48], speed: 1.4, cover: false },
  { set: 'tent', at: 24.06, ...S.cam.crash({ target: [-.8, H + .05, -1.4], dir: [-.6, .08, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // 25.09 Rome just keeps sending more armies.
  { set: 'rome', at: 25.09, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 9, 10], [0, 6, 6], [0, 3.4, 3]], look: [0, 1.2, -5] }), cover: false },
  { set: 'rome', at: 26.36, ...S.cam.crash({ target: [0, 1.5, -2.6], dir: [.15, .05, 1], d0: 5, d1: 2.6 }), cover: false },
  // 27.37 A few years later, Pyrrhus gives up and leaves Italy.
  { set: 'sea', at: 27.37, tr: ['zoom', .3], ...S.cam.drone({ points: [[4, 5, -14], [10, 7, -6], [18, 10, 4]], look: [[0, 1, -24], [0, 1, -24], [0, 1, -24]] }), cover: false },
  { at: 28.8, graphic: S.G.timeline({ title: 'THE WAR WITH ROME', items: [[-280, 'Heraclea'], [-279, 'Asculum'], [-275, 'leaves Italy']], fmt: y => -y + ' BC' }) },
  // 30.10 His name became a word for winning that costs too much.
  { at: 30.1, graphic: dictionary },
  { set: 'host', at: 31.62, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  // 33.64 Every legend has a beginning.  → back to the tired king, like the first shot
  { set: 'field', at: 33.64, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088, H + .06 * 4.4 / 1.0088, -1.2 + 4.4 / 1.0088], P0, 40], B: [[.12 * 6.5 / 1.0088, H + .06 * 6.5 / 1.0088, -1.2 + 6.5 / 1.0088], P0, 40], speed: 1, cover: false },
];

export const tags = [[10.96, 12.7, 'HERACLEA', '280 BC'], [12.78, 15.1, 'ASCULUM', '279 BC']];
export const sfx = S => [
  ['Pyrrhic', 'gong', .6], ['lost.', 'subdrop', .7], ['280', 'paper', .5], ['sails', 'whoosh', .5], ['elephants.', 'trumpet', .8], ['beats', 'impact', .7], ['again.', 'impact', .8],
  ['thousands', 'subdrop', .6], ['replace.', 'thud', .6], ['congratulates', 'cheer', .4], ['ruined.', 'stamp', .8], ['armies.', 'gallop', .6, 1.2], ['leaves', 'whoosh', .5],
  ['word', 'paper', .6], ['much.', 'hit', .6], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'calm'], [4.7, 'warm'], [9.6, 'tense'], [15.1, 'calm'], [20.2, 'tense'], [30.1, 'warm']], hits: [24.46] };
