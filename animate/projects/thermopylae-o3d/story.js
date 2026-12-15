// "Not Just 300" — 2.5D STICKMAN CARTOON (origin3d) remake of ../thermopylae-vox, on its voice-over (tightened with
// tighten.py --speed 1.12). Ancient Legends, part 9.
// The 300 — but they weren't alone; 480 BC, Xerxes' huge army; 7,000 Greeks block the narrow pass (the Blender
// mountain pass); only 300 Spartans, King Leonidas; three days; Ephialtes shows the secret path; most sent away; the
// Spartans stay — and 700 from Thespiae; they fight to the end; history remembers the Spartans; host; back.
// Blender props: mountain_pass, hoplite_shield, tent.
//
// Facts used on screen (checked, as in thermopylae-vox): in 480 BC the Persian king Xerxes invaded Greece; about 7,000
// Greeks held the narrow pass of Thermopylae, 300 of them Spartans under King Leonidas; the pass held for three days
// until Ephialtes, a local man, showed the Persians a mountain path (the Anopaea) around it; Leonidas sent most of the
// army away; the Spartans stayed, and so did about 700 Thespians (Herodotus, Histories 7.202–228).
export const meta = {
  title: 'Not Just 300', slug: 'thermopylae-o3d', voice: 'voice.mp3', duration: 41.4,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /alone\.|massive|7,000|narrow|300|holds\.|secret|surrounded\.|stay,|700|end\.|famous/i,
  hook: 'NOT JUST 300', hookB: 'THEY WEREN’T ALONE',
  rehook: ['Then', 'THEN A TRAITOR…'],
  pops: [['480', '480 BC', 1.2], ['three', '3 DAYS', 1.0]],
  look: 'ancient',
  freeze: [[14.62, 'LEONIDAS', 'King of Sparta', 1.0], [18.9, 'EPHIALTES', 'a local man', 1.0]],
  fx: [['surrounded.', 'shake', .5], ['end.', 'punch', .4], ['Thespiae.', 'stamp:THESPIANS', .5]],
  waitFor: [24.76, 28.83, 'WHO STAYED?'],
  light: [[33.12, 'sunburst', 1.4]],
  sources: [['480', 'Herodotus, Histories 7'], ['Thespiae.', 'Herodotus, Histories 7.222']],
  series: 'ANCIENT LEGENDS', part: 9,
  cameo: { set: 'pass', pos: [-2.6, 0, 2.8], h: .6 },
  foreground: 'grass',
  question: 'Had you ever heard of the 700 Thespians?',
  description: 'Everyone remembers the 300 Spartans at Thermopylae in 480 BC. But about 7,000 Greeks held the pass — and 700 men from Thespiae stayed to the end with them.',
  thumbText: 'NOT JUST 300', thumbAt: 1.2,
  palette: ['#2a1d1a', '#a82a2a', '#e2b64a', '#f4ead0', '#3a5a8a', '#5a3a6a'], paletteStrength: .2,
};

// ---- the cast ----
const LEONIDAS = { jacket: '#a82a2a', inner: '#c8a26a', robe: 80, belt: '#5a3a22', hat: 'helmet', beard: '#3a2a20', skin: '#d8a878', face: 'long', cape: true };
const THESPIAN = { jacket: '#3a5a8a', inner: '#c8a26a', robe: 80, belt: '#5a3a22', hat: 'helmet', mustache: true, skin: '#e2b48a', face: 'wide' };
const EPHIALTES = { jacket: '#6a5a3a', robe: 140, hair: '#3a2a20', beard: '#3a2a20', skin: '#d8a878', face: 'long' };
const XERXES = { jacket: '#5a3a6a', inner: '#e2b64a', robe: 230, hat: 'crown', beard: '#1d1816', skin: '#c89868', trim: '#e2b64a', cape: true };

// ---- 2D pictures ----
const armies = (g, w, h, u) => {   // 7,000 Greeks — only 300 of them Spartans
  g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, w, h); const N = 70, n = Math.min(N, Math.floor(u / .9 * N));
  for (let i = 0; i < n; i++) { const x = w * (.12 + (i % 10) * .085), y = h * (.26 + Math.floor(i / 10) * .065), sp = i < 3;
    g.fillStyle = sp ? '#a82a2a' : '#3a5a8a'; g.beginPath(); g.arc(x, y - h * .016, h * .011, 0, Math.PI * 2); g.fill(); g.fillRect(x - h * .008, y - h * .006, h * .016, h * .028); }
  g.fillStyle = '#17110f'; g.textAlign = 'center'; g.font = `${h * .032}px "Archivo Black"`; g.fillText('EACH DOT = 100 GREEKS', w / 2, h * .17);
  if (u > .9) { g.fillStyle = '#a82a2a'; g.font = `${h * .04}px "Archivo Black"`; g.fillText('RED = THE 300 SPARTANS', w / 2, h * .79); }
};
const secretPath = (g, w, h, u) => {   // the mountain path around the pass
  g.fillStyle = '#c8b48a'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a7a5a'; g.beginPath(); g.moveTo(0, h * .2); g.quadraticCurveTo(w * .5, h * .12, w, h * .22); g.lineTo(w, h * .52); g.quadraticCurveTo(w * .5, h * .44, 0, h * .55); g.fill();   // mountains
  g.fillStyle = '#3a6a8a'; g.fillRect(0, h * .72, w, h * .28);   // the sea
  g.fillStyle = '#e9d8a8'; g.fillRect(w * .44, h * .56, w * .12, h * .16);   // the narrow pass
  g.fillStyle = '#17110f'; g.textAlign = 'center'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('THE PASS', w / 2, h * .66);
  const k = Math.min(1, u / 1.1); g.strokeStyle = '#c8202c'; g.lineWidth = 10; g.setLineDash([22, 16]); g.beginPath();
  const pts = [[.1, .6], [.2, .34], [.5, .26], [.8, .34], [.9, .62]]; const m = Math.max(1, Math.ceil(k * (pts.length - 1)));
  g.moveTo(w * pts[0][0], h * pts[0][1]); for (let i = 1; i <= m; i++) g.lineTo(w * pts[i][0], h * pts[i][1]); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c8202c'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('THE SECRET PATH', w / 2, h * .16);
};

// ---- the places ----
export const sets = {
  pass: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', mountains: true, town: null, townLife: false, birds: true,
    props: [['model', [0, 0, -2], { name: 'mountain_pass', scale: 1.4, rot: Math.PI / 2 }], ['model', [-2, 0, -3], { name: 'hoplite_shield', rot: .3 }], ['model', [2.2, 0, -3.4], { name: 'hoplite_shield', rot: -.4 }], ['stones', [0, 0, 2]]],
    crowds: [{ center: [0, 0, -3.2], n: 10, spread: [3, 4], era: 'hoplite', exprs: ['determined', 'angry', 'determined'] }],
    people: [
      { who: LEONIDAS, pos: [0, 0, .4], h: 2.5, talk: true, act: t => ({ expr: t < 3.1 ? 'determined' : t > 24.7 && t < 26.7 ? 'sad' : t > 32 && t < 33.6 ? 'angry' : 'determined', arm: t < 3.1 ? 'hips' : t > 24.7 && t < 26.7 ? 'point' : t > 32 && t < 33.6 ? 'up' : 'hips' }) },
      { who: THESPIAN, pos: [1.4, 0, -.4], h: 2.4, act: t => ({ hide: t < 27.6 || t > 33.5, expr: t > 27.9 && t < 32 ? 'proud' : 'determined', arm: t > 27.9 && t < 32 ? 'up' : 'hang', react: [[28.3, 'hop']] }) },
    ] }),
  persia: (W, S) => W.outdoor({ sky: 'dusk', ground: 'sand', mountains: true, town: null, townLife: false, smoke: [[-10, 1, -16], [8, 1, -20]],
    props: [['model', [-6, 0, -8], { name: 'tent', scale: 1.4, rot: .5 }], ['model', [6, 0, -10], { name: 'tent', scale: 1.4, rot: -.4 }]],
    crowds: [{ center: [0, 0, -6], n: 30, spread: [18, 8], era: 'persian', exprs: ['determined', 'angry', 'smug'] }],
    people: [{ who: XERXES, pos: [0, 0, -1.6], h: 2.7, act: t => ({ expr: t < 24 ? 'smug' : 'grin', arm: t < 24 ? 'point' : 'present' }) },
      { who: EPHIALTES, pos: [2, 0, -1.2], h: 2.4, talk: true, act: t => ({ hide: t < 17.6, expr: 'grin', arm: 'point' }) }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.6, 0, -2.6], { name: 'hoplite_shield', rot: -.5 }], ['model', [-2.6, 0, -2.8], { name: 'hoplite_shield', rot: .5 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 39.8 ? 'smug' : 'wink', arm: t > 35.8 && t < 37 ? 'point' : 'hips' }) }] }),
};

const H = 1.55, L0 = [0, H, .4];
export const shots = S => [
  // 0.00 Everyone remembers the 300 Spartans, but they weren't alone.
  { set: 'pass', at: 0, ...S.cam.crash({ target: L0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'pass', at: 1.79, ...S.cam.low({ target: [.7, H, 0], yaw: 25, d: 3.8 }), cover: false },
  // 3.69 480 BC. Persian King Xerxes invades Greece with a massive army.
  { set: 'persia', at: 3.69, tr: ['scroll', .95, '480 BC', 'PERSIA INVADES'], ...S.cam.push({ target: [0, H + .2, -1.6], d0: 6, d1: 4 }), cover: false },
  { set: 'persia', at: 6.31, ...S.cam.drone({ points: [[-12, 12, 8], [-4, 9, 2], [2, 7, -2]], look: [0, 1, -8] }), cover: false },
  // 7.94 About 7,000 Greeks block a narrow mountain pass called Thermopylae.
  { at: 7.94, graphic: armies },
  { set: 'pass', at: 9.74, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 12, 14], [0, 9, 8], [0, 6, 4]], look: [0, 1, -3] }), cover: false },
  { at: 10.92, graphic: S.G.map({ points: [[22.53, 38.8, 'Thermopylae'], [22.43, 37.07, 'Sparta'], [23.73, 37.98, 'Athens']], region: [19.5, 26.5, 35.5, 41], title: 'THERMOPYLAE' }) },
  // 12.07 Only 300 of them are Spartans, led by King Leonidas.
  { set: 'pass', at: 12.07, ...S.cam.orbit({ target: [0, H, -1.2], r: 5, from: -30, to: 10, fov: 46 }), cover: false },
  { set: 'pass', at: 14.39, ...S.cam.crash({ target: L0, dir: [-.12, .1, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // 15.58 For three days, the pass holds.
  { set: 'pass', at: 15.58, ...S.cam.push({ target: [0, H, -1.2], d0: 7, d1: 5 }), shake: [16.7, .5, .05], cover: false },
  // 17.65 Then a local man named Ephialtes shows the Persians a secret path around the mountains,   (re-hook)
  { set: 'persia', at: 17.65, tr: ['whip', .28], ...S.cam.crash({ target: [2, H + .05, -1.2], dir: [.15, .08, 1], d0: 4.4, d1: 2.2 }), cover: false },
  { at: 20.19, graphic: secretPath },
  { set: 'persia', at: 21.62, ...S.cam.low({ target: [2, H, -1.2], yaw: -20, d: 4 }), cover: false },
  // 22.81 the Greeks are about to be surrounded.
  { set: 'pass', at: 22.81, ...S.cam.low({ target: L0, yaw: 0, d: 3.8 }), cover: false },
  // 24.76 Leonidas sends most of the army away, but the Spartans stay,
  { set: 'pass', at: 24.76, ...S.cam.drone({ points: [[0, 4, 3], [0, 8, 6], [0, 12, 9]], look: [[0, 1.4, -2], [0, 1, -3], [0, 1, -4]] }), cover: false },
  { set: 'pass', at: 26.7, ...S.cam.low({ target: L0, yaw: 20, d: 3.8 }), cover: false },
  // 27.95 and so do about 700 soldiers from a small city called Thespiae.
  { set: 'pass', at: 27.95, ...S.cam.crash({ target: [1.4, H, -.4], dir: [.2, .08, 1], d0: 4.4, d1: 2.2 }), cover: false },
  { at: 29.94, graphic: S.G.counter({ title: 'FROM THESPIAE', from: 0, to: 700, dur: .9, label: 'soldiers stayed too' }) },
  // 32.01 They fight to the very end.
  { set: 'pass', at: 32.01, ...S.cam.orbit({ target: [0, H, -.6], r: 4, from: -35, to: 35, fov: 46 }), shake: [32.4, .6, .06], cover: false },
  // 33.58 History mostly remembers the Spartans, a defeat that became the most famous last stand in history.
  { set: 'pass', at: 33.58, ...S.cam.drone({ points: [[0, 3, 4], [0, 7, 8], [0, 12, 12]], look: [0, 1, -1] }), cover: false },
  { set: 'host', at: 35.86, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 37.86, ...S.cam.orbit({ target: [0, H, -.6], r: 4.2, from: 20, to: -15, fov: 44 }), cover: false },
  // 39.55 Every legend has a beginning.  → back to Leonidas in the pass, like the first shot
  { set: 'pass', at: 39.55, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088, H + .06 * 4.4 / 1.0088, .4 + 4.4 / 1.0088], L0, 40], B: [[.12 * 6.5 / 1.0088, H + .06 * 6.5 / 1.0088, .4 + 6.5 / 1.0088], L0, 40], speed: 1, cover: false },
];

export const tags = [];
export const sfx = S => [
  ['alone.', 'gong', .6], ['480', 'paper', .5], ['Xerxes', 'trumpet', .6], ['massive', 'subdrop', .7], ['7,000', 'tick', .5], ['narrow', 'whoosh', .5], ['Leonidas.', 'hit', .6],
  ['holds.', 'impact', .7], ['Ephialtes', 'creak', .5], ['secret', 'riser', .5], ['surrounded.', 'subdrop', .8], ['stay,', 'hit', .7], ['Thespiae.', 'stamp', .8],
  ['end.', 'impact', .8], ['famous', 'gong', .6], [39.83, 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [7.9, 'warm'], [17.6, 'tense'], [24.7, 'calm'], [32, 'tense'], [35.8, 'warm']], hits: [24.03] };
