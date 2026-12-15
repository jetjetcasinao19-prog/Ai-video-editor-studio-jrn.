// "The Point of No Return" — 2.5D STICKMAN CARTOON (origin3d) remake of ../rubicon-vox, on its voice-over (tightened
// with tighten.py --speed 1.12). Ancient Legends, part 7.
// Caesar on the bank of a small river with one legion; Gaul on the map; the Senate's order; the law at the border;
// January, the crossing; "the die is cast"; civil war; dictator; Rome changes; which river was it?; host; back to the
// bank. Blender props: legion_standard, temple, chariot.
//
// Facts used on screen (checked, as in rubicon-vox): in January 49 BC Julius Caesar, who had conquered Gaul, was
// ordered by the Senate to give up his army; a general bringing an army into Italy broke the law; the border was the
// small river Rubicon; he crossed with a single legion; Suetonius (Divus Julius 32) has him say "the die is cast";
// civil war followed, Caesar won and became dictator; the ancient Rubicon's exact course is still debated (Britannica).
export const meta = {
  title: 'The Point of No Return', slug: 'rubicon-o3d', voice: 'voice.mp3', duration: 40.2,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /return\.|crime\.|army\.|law\.|rubicon\.|crosses\.|cast\.|treason\.|war|dictator\.|forever\.|back\./i,
  hook: 'NO TURNING BACK', hookB: 'A RIVER STARTED A WAR',
  rehook: ['In', 'THEN HE CROSSED'],
  pops: [['49', '49 BC', 1.2], ['single', '1 LEGION', 1.1], ['dictator.', 'DICTATOR', 1.0]],
  look: 'ancient',
  freeze: [[7.2, 'JULIUS CAESAR', 'conqueror of Gaul', 1.0]],
  fx: [['crosses.', 'shake', .5], ['cast.', 'punch', .3], ['treason.', 'stamp:TREASON', .5], ['begins.', 'shake', .4]],
  light: [[32.16, 'sunburst', 1.4]],
  sources: [['Suetonius,', 'Suetonius, Divus Julius 32'], ['historians', 'Encyclopaedia Britannica']],
  series: 'ANCIENT LEGENDS', part: 7,
  cameo: { set: 'river', pos: [-5.6, 0, 1.2], h: .6 },
  foreground: 'leaves',
  question: 'What’s your “Rubicon” — a choice you couldn’t take back?',
  description: 'In 49 BC Caesar was ordered to give up his army. Instead he led one legion across a small river — and started a civil war. We still say "crossing the Rubicon".',
  thumbText: 'NO TURNING BACK', thumbAt: 2.2,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#8a8a92', '#3a5a8a'], paletteStrength: .2,
};

// ---- the cast ----
const CAESAR = { jacket: '#a82a2a', inner: '#e2b64a', robe: 90, hat: 'helmet', belt: '#5a3a22', skin: '#e2b48a', face: 'long', hair: '#3a2a20' };
const CAESAR_D = { jacket: '#5a3a6a', inner: '#e2b64a', robe: 190, hat: 'crown', skin: '#e2b48a', face: 'long', cape: true, trim: '#e2b64a' };
const SENATOR = i => ({ jacket: '#f4f0e6', inner: '#f4f0e6', robe: 190, trim: i % 2 ? '#8e2a30' : undefined, hair: ['#e8e8e8', '#5a3a22', '#8a8a8a'][i % 3], skin: ['#e2b48a', '#f0c8a0', '#d8a878'][i % 3], face: ['wide', 'long', ''][i % 3] });

// ---- 2D pictures ----
const dice = (g, w, h, u) => {   // "the die is cast" — a die tumbling to a stop
  g.fillStyle = '#3a5a8a'; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .7), r = (1 - k) * 9, x = w * (.2 + .3 * k), y = h * (.3 + .14 * Math.abs(Math.sin(k * 7)) * (1 - k));
  g.save(); g.translate(x + w * .0, y + h * .02); g.rotate(r); const s = w * .2; g.fillStyle = '#f4ead0'; g.strokeStyle = '#17110f'; g.lineWidth = 9; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * .14); g.fill(); g.stroke();
  g.fillStyle = '#17110f'; for (const [a, b] of [[-.25, -.25], [.25, .25], [0, 0], [-.25, .25], [.25, -.25]]) { g.beginPath(); g.arc(a * s, b * s, s * .07, 0, Math.PI * 2); g.fill(); } g.restore();
  if (u > .7) { g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `italic ${h * .05}px Georgia, serif`; g.fillText('“The die is cast.”', w / 2, h * .56); g.fillStyle = '#e2b64a'; g.font = `${h * .024}px "Archivo Black"`; g.fillText('ALEA IACTA EST', w / 2, h * .61); }
};
const whichRiver = (g, w, h, u) => {   // historians still argue: which stream was it?
  g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a6a8a'; g.lineWidth = 9; g.lineCap = 'round';
  [[.22, '#3a6a8a'], [.5, '#3a6a8a'], [.78, '#3a6a8a']].forEach(([x], i) => { g.beginPath(); g.moveTo(w * x, h * .22); for (let k = 0; k <= 10; k++) g.lineTo(w * x + Math.sin(k * 1.3 + i) * w * .04, h * (.22 + k * .045)); g.stroke();
    const p = Math.min(1, Math.max(0, (u - .2 - i * .2) / .2)); g.save(); g.translate(w * x, h * .74); g.scale(p, p); g.fillStyle = '#c8202c'; g.font = `${h * .07}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('?', 0, 0); g.restore(); });
  g.fillStyle = '#17110f'; g.textAlign = 'center'; g.font = `${h * .034}px "Archivo Black"`; g.fillText('WHICH ONE WAS', w / 2, h * .12); g.fillText('THE RUBICON?', w / 2, h * .165);
};

// ---- the places ----
const crossing = t => t > 19.45 && t < 20.5 ? (t - 19.45) / 1.05 : t >= 20.5 && t < 38 ? 1 : 0;
export const sets = {
  river: (W, S) => W.outdoor({ sky: 'dusk', ground: 'grass', groundOpts: { color: '#6a8a4a' }, mountains: true, town: null, water: { size: [80, 3.4], pos: [0, 0, -3.6], color: 0x3a5a6a, reflect: false },
    props: [['model', [-3.8, 0, -1.4], { name: 'legion_standard', scale: 1.1, rot: .2 }], ['model', [3.8, 0, -1.6], { name: 'legion_standard', scale: 1.1, rot: -.3 }], ['tree', [-7, 0, -8]], ['tree', [6, 0, -9]], ['bush', [4.6, 0, -1.4]], ['stones', [-1.4, 0, -2]]],
    crowds: [{ center: [-4.6, 0, .4], n: 7, spread: [3, 3], era: 'legion', exprs: ['determined', 'worried', 'nervous'], cheer: [[19.8, 22]] }, { center: [4.6, 0, .4], n: 7, spread: [3, 3], era: 'legion', exprs: ['determined', 'nervous', 'worried'], cheer: [[19.8, 22]] }],
    people: [{ who: CAESAR, pos: [0, 0, -1.2], h: 2.5, talk: true, act: t => { const k = crossing(t); return { z: -1.2 - 4.6 * k, walk: k > 0 && k < 1 ? 1.6 : 0,
      expr: t < 3 || t > 38 ? 'determined' : t < 19.5 ? (t > 13.9 ? 'think' : 'determined') : t < 24 ? 'smug' : 'determined', arm: t > 22.1 && t < 23.5 ? 'up' : t > 13.9 && t < 16.4 ? 'chin' : 'hang' }; } }] }),
  senate: (W, S) => W.room({ w: 14, d: 10, h: 6, wallTex: 'marble', wall: '#ece6dc', floor: 'marble', window: 'day', lamp: true,
    props: [['column', [-4.8, 0, -4.4], { h: 5.6 }], ['column', [4.8, 0, -4.4], { h: 5.6 }], ['column', [-2, 0, -4.4], { h: 5.6 }], ['column', [2, 0, -4.4], { h: 5.6 }]],
    people: [0, 1, 2, 3].map(i => ({ who: SENATOR(i), pos: [-2.4 + i * 1.6, 0, -1.6 - (i % 2) * .8], h: 2.4, talk: i === 1, act: t => ({ expr: t < 11 ? 'angry' : 'furious', arm: i === 1 ? 'point' : i === 2 ? 'hips' : 'hang', react: [[9.75, 'jump']] }) })) }),
  rome: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', town: 'old', townRadius: [18, 34], townEra: 'roman', smoke: [[-6, 1, -12], [5, 1, -14], [0, 1, -18]],
    props: [['model', [0, 0, -14], { name: 'temple', scale: .7 }], ['model', [-3, 0, -1], { name: 'chariot', scale: .9, rot: .6 }], ['model', [3, 0, -3], { name: 'legion_standard', rot: -.3 }]],
    crowds: [{ center: [0, 0, -6], n: 16, spread: [12, 3], era: 'roman', exprs: ['shock', 'scared', 'worried', 'shock'] }],
    people: [{ who: CAESAR_D, pos: [.6, 0, -1.6], h: 2.6, act: t => ({ expr: t < 28 ? 'determined' : 'smug', arm: t < 28 ? 'point' : 'present', react: [[28.05, 'jump']] }) }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.6, 0, -2.6], { name: 'legion_standard', rot: -.4 }], ['model', [-2.8, 0, -3], { name: 'chariot', scale: .8, rot: .7 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 38 ? 'smug' : 'wink', arm: t > 36 && t < 37.2 ? 'point' : 'hips' }) }] }),
};

const H = 1.55, C0 = [0, H, -1.2];
export const shots = S => [
  // 0.01 Crossing the Rubicon means a point of no return.
  { set: 'river', at: 0, ...S.cam.crash({ target: C0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'river', at: 1.41, ...S.cam.low({ target: C0, yaw: 25, d: 3.6 }), cover: false },
  // 3.12 It started with a small river and a big crime.
  { set: 'river', at: 3.12, ...S.cam.drone({ points: [[-8, 9, 10], [-3, 6, 5], [0, 4, 2]], look: [0, .4, -4] }), cover: false },
  { set: 'river', at: 4.7, ...S.cam.dutch({ target: C0, yaw: -20, d: 3.4 }), cover: false },
  // 5.85 49 BC. Julius Caesar has conquered Gaul.
  { set: 'river', at: 5.85, tr: ['zoom', .3], ...S.cam.push({ target: C0, d0: 5.2, d1: 3.4 }), cover: false },
  { at: 7.83, graphic: S.G.map({ points: [[2.35, 46.6, 'Gaul'], [12.38, 44.06, 'Rubicon'], [12.5, 41.9, 'Rome']], region: [-5, 18, 38, 51], title: '49 BC · GAUL TO ITALY' }) },
  // 9.10 Now the Senate orders him to give up his army.
  { set: 'senate', at: 9.1, tr: ['scroll', .95, '49 BC', 'THE SENATE'], ...S.cam.push({ target: [-.8, H, -1.8], d0: 6, d1: 4.2 }), cover: false },
  { set: 'senate', at: 10.67, ...S.cam.low({ target: [-.8, H, -2], yaw: 15, d: 4.6 }), cover: false },
  // 11.52 Bringing an army into Italy is against the law.
  { set: 'senate', at: 11.52, ...S.cam.side({ target: [0, H, -2], yaw: 0, d: 6 }), cover: false },
  { at: 12.95, graphic: S.INSERT.stamp({ text: 'ILLEGAL' }) },
  // 13.88 The border? A small river called the Rubicon.
  { set: 'river', at: 13.88, tr: ['whip', .28], ...S.cam.high({ target: [0, .3, -3.6], yaw: 20, d: 8 }), cover: false },
  { set: 'river', at: 15.12, ...S.cam.side({ target: [0, H, -1.6], yaw: 30, d: 5.4 }), cover: false },
  // 16.46 In January, Caesar leads a single legion to its banks and crosses.   (re-hook)
  { set: 'river', at: 16.46, ...S.cam.drone({ points: [[0, 5, 9], [0, 3.6, 6], [0, 2.6, 4]], look: [0, 1.3, -1] }), cover: false },
  { set: 'river', at: 18.39, ...S.cam.orbit({ target: [0, H, -2.6], r: 4.6, from: 50, to: 10, fov: 44 }), cover: false },
  { set: 'river', at: 19.45, A: [[.6, 1.6, -10], [0, 1.4, -3], 46], B: [[.4, 1.7, -9], [0, 1.5, -4.4], 44], speed: 1, cover: false },
  // 20.52 According to the writer Suetonius, he says, The die is cast.
  { set: 'river', at: 20.52, ...S.cam.crash({ target: [0, H + .05, -5.8], dir: [.1, .08, -1], d0: 4, d1: 2.2 }), cover: false },
  { at: 22.12, graphic: dice },
  // 24.10 It's treason. Rome's civil war begins.
  { set: 'rome', at: 24.1, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 9, 10], [0, 6, 4], [0, 4, 0]], look: [0, 2, -12] }), cover: false },
  { set: 'rome', at: 25.28, ...S.cam.low({ target: [0, 1.4, -6], yaw: -15, d: 6 }), cover: false },
  // 26.88 Caesar wins and becomes dictator. Rome changes forever.
  { set: 'rome', at: 26.88, ...S.cam.crash({ target: [.6, H + .1, -1.6], dir: [-.1, .1, 1], d0: 5, d1: 2.4 }), cover: false },
  { set: 'rome', at: 28.82, ...S.cam.spin({ target: [.6, H, -1.6], yaw: 0, d: 5 }), cover: false },
  // 30.43 Today, historians still aren't sure exactly which river was the Rubicon.
  { at: 30.43, graphic: whichRiver },
  { set: 'river', at: 32.71, tr: ['dissolve', .25], ...S.cam.high({ target: [0, .3, -3.6], yaw: -30, d: 9 }), cover: false },
  // 34.67 One small stream that became a phrase for no turning back.
  { set: 'host', at: 34.67, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 36.84, ...S.cam.side({ target: [1.2, 1.3, -1.6], yaw: 0, d: 5 }), cover: false },
  // 38.42 Every legend has a beginning.  → back to Caesar on the bank, like the first shot
  { set: 'river', at: 38.42, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088, H + .06 * 4.4 / 1.0088, -1.2 + 4.4 / 1.0088], C0, 40], B: [[.12 * 6.5 / 1.0088, H + .06 * 6.5 / 1.0088, -1.2 + 6.5 / 1.0088], C0, 40], speed: 1, cover: false },
];

export const tags = [[13.88, 16.4, 'THE RUBICON', 'the border of Italy']];
export const sfx = S => [
  [2.38, 'gong', .6], ['crime.', 'subdrop', .6], ['49', 'paper', .5], ['Gaul.', 'trumpet', .6], ['Senate', 'gong', .5], ['army.', 'thud', .6], ['law.', 'stamp', .8],
  ['river', 'whoosh', .4], ['January,', 'whoosh', .5], [17.98, 'gallop', .6, 1.4], ['crosses.', 'splat', .7], ['cast.', 'impact', .8], ['treason.', 'stamp', .8],
  ['begins.', 'thunder', .7], ['dictator.', 'trumpet', .7], ['forever.', 'hit', .6], ['historians', 'paper', .5], ['back.', 'hit', .6], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [9.1, 'warm'], [16.4, 'tense'], [24.1, 'tense'], [30.4, 'calm']], hits: [23.35] };
