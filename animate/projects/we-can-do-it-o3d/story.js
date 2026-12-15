// "The Poster Nobody Saw" — 2.5D STICKMAN CARTOON (origin3d) remake of ../we-can-do-it-vox, on its voice-over
// (tightened with tighten.py --speed 1.12). War Stories, part 5.
// A factory wall with a poster seen from behind (owner's rule: the real poster is never copied — it appears only as
// a plain text card or from the back); 1943, an artist makes it for Westinghouse; factories for the war; two weeks;
// gone; the real "Rosie" of the time: a hit song on the radio and a famous painting (shown only as a frame's back);
// the 1980s, the poster found again, copies everywhere, "Rosie"; a symbol of women's strength; host; back.
// Real people are drawn as generic figures. Blender props: factory, conveyor, rivet_gun, bomber, radio_mic.
//
// Facts used on screen (checked, as in we-can-do-it-vox): J. Howard Miller made the "We Can Do It!" poster in 1943 for
// Westinghouse's War Production Co-ordinating Committee; it was shown in some Westinghouse plants for about two weeks
// in February 1943; the wartime "Rosie the Riveter" was the 1942 song and Norman Rockwell's May 1943 magazine cover;
// the poster became widely known after 1982, when it was rediscovered, and was then called "Rosie the Riveter"
// (National Museum of American History; Library of Congress).
export const meta = {
  title: 'The Poster Nobody Saw', slug: 'we-can-do-it-o3d', voice: 'voice.mp3', duration: 38.6,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /famous|nobody|motivated\.|two|disappears\.|someone|song,|rediscovered\.|everywhere\.|strength\./i,
  hook: 'NOBODY SAW IT', hookB: 'IT WAS UP 2 WEEKS',
  rehook: ['Then', 'THEN IT VANISHED'],
  pops: [['1943.', '1943', 1.2]],
  look: 'war',
  freeze: [[6.1, 'J. HOWARD MILLER', 'artist', 1.0]],
  fx: [['disappears.', 'punch', .3], ['rediscovered.', 'confetti', .7], ['everywhere.', 'shake', .3]],
  light: [[30.88, 'sunburst', 1.4]],
  sources: [['Westinghouse,', 'National Museum of American History'], ['Rosie', 'Library of Congress']],
  series: 'WAR STORIES', part: 5,
  cameo: { set: 'factory', pos: [5.2, 0, -1.6], h: .6 },
  question: 'What famous thing do you think was ignored at first?',
  description: 'The "We Can Do It!" poster hung in a few Westinghouse factories for two weeks in 1943 — and almost nobody saw it. It only became famous after it was found again in the 1980s.',
  thumbText: 'NOBODY SAW IT', thumbAt: 4.2,
  palette: ['#1d2438', '#2a4a8a', '#e2b64a', '#f4ead0', '#c8202c', '#5a6a4a'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const WORKER = i => ({ jacket: ['#3a5a8a', '#5a6a4a', '#6a4a3a', '#3a4a6a'][i % 4], inner: '#e4dad0', leg: '#3a3a4a', robe: i % 2 ? 160 : undefined, dress: i % 2 === 1, bob: i % 2 ? ['#5a3a22', '#2a1c16'][i % 2] : undefined, hat: i % 2 ? undefined : 'cap', hatColor: '#3a3a3a', skin: ['#f0c8a0', '#e2b48a', '#b07a50', '#d8a878'][i % 4] });
const ARTIST = { jacket: '#6a8ab8', inner: '#f1e7d2', hat: 'beret', hatColor: '#2a2a2a', mustache: true, skin: '#f0c8a0', face: 'long' };
const BOSS = { jacket: '#2a2a3a', inner: '#f4f0e6', tie: '#c8202c', glasses: true, hair: '#8a8a8a', skin: '#e8b890', face: 'wide' };
const FAN = i => ({ jacket: ['#c8202c', '#3a8ad8', '#e8a030'][i % 3], inner: '#f4f0e6', bob: ['#5a3a22', '#e8c060', '#2a1c16'][i % 3], robe: 150, dress: true, skin: ['#f0c8a0', '#b07a50', '#e2b48a'][i % 3] });
const RIVET = c => { c.save(); c.rotate(-.2); c.fillStyle = '#9aa0aa'; c.strokeStyle = '#17110f'; c.lineWidth = 8; c.beginPath(); c.roundRect(-20, -30, 150, 60, 20); c.fill(); c.stroke(); c.fillStyle = '#2a2a2a'; c.beginPath(); c.roundRect(-10, 20, 40, 90, 10); c.fill(); c.stroke(); c.restore(); };

// ---- 2D pictures (the slogan only — never the real poster's picture) ----
const sloganCard = (bg, ink2) => (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = ink2; x.textAlign = 'center'; x.font = `${h * .14}px "Archivo Black"`; x.fillText('WE CAN', w / 2, h * .44); x.fillText('DO IT!', w / 2, h * .62); x.strokeStyle = ink2; x.lineWidth = w * .02; x.strokeRect(w * .06, h * .06, w * .88, h * .88); };
const twoWeeks = (g, w, h, u) => {   // a calendar: up for two weeks, then gone
  g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202c'; g.fillRect(w * .12, h * .18, w * .76, h * .08); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .04}px "Archivo Black"`; g.fillText('FEBRUARY 1943', w / 2, h * .235);
  const n = Math.min(28, Math.floor(u / 1.2 * 28)); for (let d = 0; d < 28; d++) { const x = w * (.14 + (d % 7) * .105), y = h * (.31 + Math.floor(d / 7) * .085); g.strokeStyle = '#5a4a3a'; g.lineWidth = 3; g.strokeRect(x, y, w * .095, h * .075);
    if (d < n) { if (d < 14) { g.fillStyle = 'rgba(42,74,138,.75)'; g.fillRect(x + 4, y + 4, w * .095 - 8, h * .075 - 8); } else { g.strokeStyle = '#c8202c'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 8, y + 8); g.lineTo(x + w * .095 - 8, y + h * .075 - 8); g.stroke(); } } }
  g.fillStyle = '#2a4a8a'; g.font = `${h * .035}px "Archivo Black"`; g.fillText('ON THE WALL: 2 WEEKS', w / 2, h * .7);
};
const copies = (g, w, h, u) => {   // 1980s: copies of the slogan everywhere
  g.fillStyle = '#f4ead0'; g.fillRect(0, 0, w, h); const n = Math.min(16, Math.floor(u / 1 * 16) + 1), cols = [['#e2b64a', '#1d2438'], ['#2a4a8a', '#f4ead0'], ['#c8202c', '#f4ead0'], ['#1d2438', '#e2b64a']];
  for (let i = 0; i < n; i++) { const x = w * (.08 + (i % 4) * .22), y = h * (.12 + Math.floor(i / 4) * .19), r = Math.sin(i * 2.3) * .12; g.save(); g.translate(x + w * .1, y + h * .08); g.rotate(r); g.translate(-w * .1, -h * .08);
    sloganCard(...cols[i % 4])(g, w * .2, h * .16); g.restore(); }
};

// ---- the places ----
const STRIP = [['model', [0, 0, -12], { name: 'factory', scale: .7, rot: 0 }]];
export const sets = {
  factory: (W, S) => W.room({ w: 16, d: 12, h: 7, wallTex: 'brick', wall: '#8a4a3a', floor: 'tiles', window: 'day', lamp: true,
    props: [['model', [0, 0, -2.4], { name: 'conveyor', scale: .9 }], ['model', [-5.4, 0, -4.4], { name: 'bomber', scale: .22, rot: .6 }], ['model', [2.6, 1.0, -1.8], { name: 'rivet_gun', scale: 2.2, rot: -.4 }],
      ['frame', [3.6, 3.2, -5.7], { w: 1.4, h: 1.8, draw: (x, w, h) => { x.fillStyle = '#d8ccb0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a7a5a'; x.lineWidth = w * .03; x.strokeRect(w * .05, h * .05, w * .9, h * .9); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); } }]],   // the poster seen from behind
    people: [0, 1, 2, 3].map(i => ({ who: WORKER(i), pos: [-3 + i * 2, 0, -1 - (i % 2) * 2.6], h: 2.35, act: t => ({ expr: t > 14 && t < 16 ? 'shock' : i === 1 ? 'determined' : 'tired', arm: i % 2 ? 'hold' : 'paint', hold: i % 2 ? RIVET : undefined, look: t < 4.4 ? [0, 0] : [1, -.4] }) })) }),
  studio: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#c9a77a', floor: 'planks', window: 'day', lamp: true,
    props: [['easel', [1.6, 0, -2]], ['frame', [1.6, 1.9, -1.92], { w: 1.1, h: 1.4, draw: sloganCard('#e2b64a', '#1d2438') }], ['desk', [-2.6, 0, -2.6]], ['model', [-2.6, .98, -2.6], { name: 'radio_mic', scale: .5 }]],
    people: [{ who: ARTIST, pos: [-.6, 0, -1.4], h: 2.4, act: t => ({ expr: t < 8.6 ? 'proud' : 'smile', hold: 'brush', arm: 'paint' }) },
      { who: BOSS, pos: [3.4, 0, -2.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: t > 10.6 && t < 12.5 ? 'point' : 'hips' }) }] }),
  radio: (W, S) => W.room({ w: 10, d: 8, wallTex: 'wallpaper', wall: '#5a3a3a', floor: 'carpet', floorOpts: { color: '#6a2a2a' }, window: null, lamp: true,
    props: [['model', [0, 0, -2.2], { name: 'radio_mic', scale: 1.2 }], ['frame', [-2.8, 2.4, -3.8], { w: 1.2, h: 1.5, draw: (x, w, h) => { x.fillStyle = '#d8ccb0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a7a5a'; x.lineWidth = w * .03; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); } }], ['jukebox', [2.8, 0, -2.6]]],
    people: [{ who: FAN(0), pos: [-.4, 0, -1.4], h: 2.4, talk: true, act: t => ({ expr: 'happy', arm: t > 20 && t < 22 ? 'wave' : 'hang', bubble: t > 19.9 && t < 21 ? { text: '♪ Rosie ♪', kind: 'say' } : null }) }] }),
  street: (W, S) => W.outdoor({ sky: 'day', ground: 'asphalt', town: 'modern', townRadius: [20, 40], road: 'asphalt', roadW: 8,
    props: [['billboard', [0, 0, -9], { w: 5, h: 3, draw: sloganCard('#e2b64a', '#1d2438') }], ['frame', [-3.4, 1.8, -3], { w: 1.1, h: 1.4, draw: sloganCard('#2a4a8a', '#f4ead0') }], ['frame', [3.6, 1.8, -3.4], { w: 1.1, h: 1.4, draw: sloganCard('#c8202c', '#f4ead0') }]],
    crowds: [{ center: [0, 0, -4.6], n: 12, spread: [8, 2], era: 'modern', exprs: ['happy', 'starstruck', 'proud', 'grin'] }],
    people: [0, 1, 2].map(i => ({ who: FAN(i), pos: [-1.6 + i * 1.6, 0, -1.4 - (i % 2) * .5], h: 2.35, act: t => ({ expr: t < 29.5 ? 'happy' : 'proud', arm: t > 29.5 ? 'up' : 'cheer', react: [[25.05, 'jump']] }) })) }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.8, .98, -2.6], { name: 'rivet_gun', scale: 2.2, rot: -.6 }], ['desk', [2.8, 0, -2.6]], ['frame', [-2.6, 2.4, -4.3], { w: 1, h: 1.3, draw: sloganCard('#e2b64a', '#1d2438') }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 37.1 ? 'smug' : 'wink', arm: t > 31.8 && t < 33 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, W0 = [-3, H, -1];
export const shots = S => [
  // 0.04 The We Can Do It poster wasn't famous during World War II. Almost nobody saw it.
  { set: 'factory', at: 0, ...S.cam.crash({ target: W0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'factory', at: 1.89, ...S.cam.push({ target: [3.6, 3.2, -5.6], dir: [-.1, -.1, 1], d0: 4.6, d1: 3.2 }), cover: false },
  { set: 'factory', at: 3.43, ...S.cam.drone({ points: [[-6, 6, 6], [-2, 4.4, 3], [0, 3.4, 1.4]], look: [0, 1.2, -2.4] }), cover: false },
  // 5.04 1943. Artist J. Howard Miller makes it for Westinghouse, a company with factories supplying the war.
  { set: 'studio', at: 5.04, tr: ['scroll', .95, '1943', 'WESTINGHOUSE'], ...S.cam.push({ target: [.4, H, -1.6], d0: 5.4, d1: 3.6 }), cover: false },
  { set: 'studio', at: 7.12, ...S.cam.macro({ target: [1.6, 1.9, -1.9], yaw: -15, d: 3 }), cover: false },
  { set: 'factory', at: 8.71, tr: ['whip', .28], ...S.cam.side({ target: [0, H, -2.4], yaw: 0, d: 7 }), cover: false },
  // 10.63 The goal? Keep workers motivated.
  { set: 'studio', at: 10.63, ...S.cam.crash({ target: [3.4, H + .1, -2.6], dir: [-.1, .08, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // 12.57 It hangs in a few of their factories. For just two weeks.
  { set: 'factory', at: 12.57, ...S.cam.orbit({ target: [1, H, -2.6], r: 5.6, from: -30, to: 10, fov: 46 }), cover: false },
  { at: 14.25, graphic: twoWeeks },
  // 15.54 Then it disappears.   (re-hook)
  { set: 'factory', at: 15.54, ...S.cam.push({ target: [3.6, 3.2, -5.6], dir: [-.2, -.1, 1], d0: 4, d1: 2.6 }), cover: false },
  // 16.76 At the time, America's Rosie the Riveter was someone else: a hit song, and a famous Norman Rockwell painting.
  { set: 'radio', at: 16.76, tr: ['zoom', .3], ...S.cam.drone({ points: [[-3, 4, 5], [-1, 3, 3.4], [0, 2.4, 2.4]], look: [0, 1.4, -2.2] }), cover: false },
  { set: 'radio', at: 20.13, ...S.cam.macro({ target: [0, 1.6, -2.2], yaw: 20, d: 3 }), cover: false },
  { set: 'radio', at: 20.99, ...S.cam.low({ target: [-2.8, 2.4, -3.7], yaw: 15, d: 4 }), cover: false },
  // 22.76 Then, in the 1980s, the old poster is rediscovered.
  { set: 'street', at: 22.76, tr: ['scroll', .95, '1980s', 'FOUND AGAIN'], ...S.cam.push({ target: [0, 3, -9], d0: 10, d1: 7, fov: 46 }), cover: false },
  // 25.93 Copies spread everywhere.
  { at: 25.93, graphic: copies },
  // 27.33 People start calling her Rosie the Riveter. She becomes a symbol of women's strength.
  { set: 'street', at: 27.33, tr: ['whip', .28], ...S.cam.orbit({ target: [0, H, -1.6], r: 4.8, from: 30, to: -10, fov: 46 }), cover: false },
  { set: 'street', at: 29.5, ...S.cam.low({ target: [0, H, -1.6], yaw: -15, d: 3.8 }), cover: false },
  // 31.75 A poster almost nobody saw became one of the most famous images in American history.
  { set: 'host', at: 31.75, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 34.34, ...S.cam.side({ target: [-1, 1.6, -1.8], yaw: 0, d: 5 }), cover: false },
  // 36.78 Every legend has a beginning.  → back to the factory, like the first shot
  { set: 'factory', at: 36.78, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088 - 3, H + .06 * 4.4 / 1.0088, -1 + 4.4 / 1.0088], W0, 40], B: [[.12 * 6.5 / 1.0088 - 3, H + .06 * 6.5 / 1.0088, -1 + 6.5 / 1.0088], W0, 40], speed: 1, cover: false },
];

export const tags = [[8.71, 10.5, 'WESTINGHOUSE', 'war factories, 1943']];
export const sfx = S => [
  ['famous', 'gong', .5], [3.66, 'subdrop', .6], ['1943.', 'paper', .5], ['makes', 'pencil', .6], ['war.', 'clink', .6], ['motivated.', 'hit', .6], ['factories.', 'clink', .5],
  ['weeks.', 'tick', .6], ['disappears.', 'whoosh', .7], ['song,', 'swell', .6], ['painting.', 'paper', .5], ['1980s,', 'paper', .5], ['rediscovered.', 'sparkle', .8],
  ['everywhere.', 'typewriter', .5, 1], ['Riveter.', 'cheer', .6], ['strength.', 'hit', .7], ['history.', 'chime', .5], [37.01, 'chime', .5],
];
export const music = { era: 'jazz', moods: [[0, 'calm'], [5, 'warm'], [15.5, 'tense'], [22.7, 'bright'], [31.7, 'warm']], hits: [25.05] };
