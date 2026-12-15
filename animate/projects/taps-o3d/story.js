// "The Real Story of Taps" — 2.5D STICKMAN CARTOON (origin3d) remake of ../taps-vox, on its voice-over (tightened with
// tighten.py --speed 1.12). War Stories, part 4.
// The legend (a note in a fallen soldier's pocket) stamped MYTH; July 1862, Virginia, a Union camp at Harrison's
// Landing at dusk; General Butterfield wants a new lights-out call; he and bugler Oliver Norton rework an old tune; that
// night Norton plays it; other units copy it; "Extinguish Lights" — soldiers call it Taps; funerals; 1891; host; back.
// Real people are drawn as generic figures. Blender props: bugle, tent, lantern, flag_pole.
//
// Facts used on screen (checked, as in taps-vox): the "found in a dead soldier's pocket" story is a legend; in July
// 1862 at Harrison's Landing, Virginia, Union General Daniel Butterfield reworked an earlier call (the "Scott Tattoo")
// with his brigade bugler Oliver Willcox Norton as a new lights-out call; it spread to other units; its official name
// was "Extinguish Lights" but soldiers called it Taps; it was soon used at military funerals and became standard by
// 1891 (Arlington National Cemetery; U.S. Army; Library of Congress).
export const meta = {
  title: 'The Real Story of Taps', slug: 'taps-o3d', voice: 'voice.mp3', duration: 34.8,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /legend\.|real|lights-out|reworks|bugler,|first|copy|taps\.|funerals\.|goodbye\./i,
  hook: 'THE POCKET MYTH', hookB: 'TAPS WASN’T FOUND',
  rehook: [17.56, 'THAT NIGHT…'],
  pops: [['July', 'JULY 1862', 1.3], ['1891,', '1891', 1.2]],
  look: 'war',
  freeze: [[8.9, 'DANIEL BUTTERFIELD', 'Union general', 1.0], [16.9, 'OLIVER NORTON', 'brigade bugler', 1.0]],
  fx: [['legend.', 'stamp:MYTH', .5], ['first', 'punch', .3]],
  light: [[17.56, 'flicker', 2.4], [27.84, 'sunburst', 1.4]],
  sources: [['Butterfield', 'Arlington National Cemetery'], ['official', 'U.S. Army'], ['1891,', 'Library of Congress']],
  series: 'WAR STORIES', part: 4,
  cameo: { set: 'camp', pos: [-5.4, 0, -2.6], h: .6 },
  question: 'Had you heard the pocket story before?',
  description: 'Taps wasn’t found in a fallen soldier’s pocket. In July 1862 a Union general and his bugler reworked an old tune into a new lights-out call — and it became America’s song of goodbye.',
  thumbText: 'THE POCKET MYTH', thumbAt: 1.6,
  palette: ['#1d2438', '#2a3a6a', '#e2b64a', '#f4ead0', '#8e2a30', '#5a6a4a'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const UNION = i => ({ jacket: '#2a3a6a', inner: '#8aa0c8', leg: '#5a6a8a', belt: '#3a2a20', hat: 'cap', hatColor: '#2a3a6a', skin: ['#f0c8a0', '#e2b48a', '#d8a878', '#b07a50'][i % 4], mustache: i % 3 === 1 });
const GENERAL = { ...UNION(0), trim: '#e2b64a', collar: true, beard: '#5a3a22', face: 'long', mustache: true };
const NORTON = { ...UNION(1), mustache: false, face: 'small', hair: '#8a6a3a' };
const BUGLE = c => { c.save(); c.rotate(-.25); c.strokeStyle = '#17110f'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(150, -16); c.stroke(); c.strokeStyle = '#e2b64a'; c.lineWidth = 12; c.stroke();
  c.lineWidth = 20; c.strokeStyle = '#17110f'; c.beginPath(); c.ellipse(70, 14, 60, 24, -.1, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#e2b64a'; c.lineWidth = 10; c.stroke();
  c.fillStyle = '#e2b64a'; c.strokeStyle = '#17110f'; c.lineWidth = 8; c.beginPath(); c.moveTo(145, -24); c.lineTo(230, -64); c.lineTo(236, 40); c.lineTo(145, -6); c.closePath(); c.fill(); c.stroke(); c.restore(); };
const NOTES = c => { c.save(); c.translate(220, -120); c.fillStyle = '#f4ead0'; c.font = '90px serif'; c.fillText('♪', 0, 0); c.fillText('♫', 70, -70); c.restore(); };

// ---- 2D pictures ----
const pocketNote = (g, w, h, u) => {   // the legend: a folded note in a pocket
  g.fillStyle = '#6a6a74'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .46); g.rotate(-.06);
  g.fillStyle = '#2a3a6a'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.beginPath(); g.roundRect(-w * .32, -h * .2, w * .64, h * .42, 20); g.fill(); g.stroke();
  const k = Math.min(1, u / .5); g.fillStyle = '#efe2c4'; g.fillRect(-w * .2, -h * .2 - h * .12 * k, w * .4, h * .2); g.strokeRect(-w * .2, -h * .2 - h * .12 * k, w * .4, h * .2);
  g.fillStyle = '#17110f'; g.font = `${h * .05}px serif`; g.textAlign = 'center'; g.fillText('♪ ♫ ♪', 0, -h * .2 - h * .12 * k + h * .1); g.restore();
  g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('THE STORY YOU HEARD', w / 2, h * .78);
};
const sheetMusic = (g, w, h, u) => {   // an older tune, reworked
  g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, w, h); for (let s = 0; s < 2; s++) for (let i = 0; i < 5; i++) { g.strokeStyle = '#5a4a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .1, h * (.32 + s * .2) + i * h * .018); g.lineTo(w * .9, h * (.32 + s * .2) + i * h * .018); g.stroke(); }
  const n = Math.min(14, Math.floor(u / 1.1 * 14)); for (let i = 0; i < n; i++) { const x = w * (.14 + (i % 7) * .11), y = h * (.32 + Math.floor(i / 7) * .2) + ((i * 5) % 4) * h * .018; g.fillStyle = '#17110f'; g.beginPath(); g.ellipse(x, y, h * .012, h * .009, -.3, 0, Math.PI * 2); g.fill(); g.fillRect(x + h * .01, y - h * .05, 4, h * .05); }
  if (u > .4) { g.strokeStyle = '#c8202c'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * .16, h * .3); g.lineTo(w * .6, h * .4); g.stroke(); }
  g.fillStyle = '#17110f'; g.textAlign = 'center'; g.font = `${h * .032}px "Archivo Black"`; g.fillText('AN OLDER TUNE…', w / 2, h * .2); if (u > .6) { g.fillStyle = '#c8202c'; g.fillText('…REWORKED', w / 2, h * .8); }
};
const twoNames = (g, w, h, u) => {
  g.fillStyle = '#2f4a7a'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  g.fillStyle = '#8aa0c8'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('OFFICIAL NAME', w / 2, h * .3); g.fillStyle = '#f4ead0'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('EXTINGUISH LIGHTS', w / 2, h * .37);
  if (u > .6) { const k = Math.min(1, (u - .6) / .2); g.save(); g.translate(w / 2, h * .58); g.scale(2 - k, 2 - k); g.globalAlpha = k; g.fillStyle = '#8aa0c8'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('WHAT SOLDIERS CALLED IT', 0, -h * .06); g.fillStyle = '#e2b64a'; g.font = `${h * .1}px "Archivo Black"`; g.fillText('TAPS', 0, h * .04); g.restore(); }
};

// ---- the places ----
const playing = t => t > 18.2 && t < 21.1;
export const sets = {
  camp: (W, S) => W.outdoor({ sky: 'dusk', ground: 'grass', groundOpts: { color: '#5a7a3a' }, mountains: false, trees: 8, town: null, smoke: [[-3, .4, -6]],
    props: [['model', [-3.6, 0, -4], { name: 'tent', scale: 1, rot: .6 }], ['model', [3.4, 0, -5], { name: 'tent', scale: 1, rot: -.5 }], ['model', [0, 0, -9], { name: 'tent', scale: 1, rot: .1 }],
      ['model', [-6.4, 0, -8], { name: 'tent', scale: 1, rot: .9 }], ['model', [6.6, 0, -9.5], { name: 'tent', scale: 1, rot: -.9 }], ['model', [1.6, 0, -2.6], { name: 'flag_pole', scale: .8 }],
      ['crate', [-1.6, 0, -2.2]], ['model', [-1.6, 1, -2.2], { name: 'lantern', scale: 2 }], ['barrel', [2.8, 0, -1.4]]],
    crowds: [{ center: [0, 0, -6.5], n: 10, spread: [11, 2], era: '1860s', exprs: ['sleepy', 'tired', 'sad', 'sleepy'] }],
    people: [
      { who: GENERAL, pos: [-.8, 0, -1.4], h: 2.5, talk: true, act: t => t < 12 ? { expr: 'determined', arm: 'hips' } : t < 17.5 ? { expr: t < 14 ? 'think' : 'smile', arm: t < 14 ? 'chin' : 'point' } : { expr: playing(t) ? 'sad' : 'proud', arm: 'hang' } },
      { who: NORTON, pos: [1, 0, -1.7], h: 2.35, act: t => playing(t) || t < 1.4 || t > 33 ? { expr: 'closed', arm: 'drink', hold: BUGLE } : t > 14 && t < 17.5 ? { expr: 'determined', arm: 'hold', hold: BUGLE } : { expr: 'smile', arm: 'hang' } },
    ] }),
  funeral: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', groundOpts: { color: '#6a9a4a' }, mountains: false, trees: 6, town: null, birds: false,
    props: [...[-4, -2, 0, 2, 4].flatMap(x => [['cross', [x, 0, -6]], ['cross', [x + 1, 0, -9]]]), ['model', [3.4, 0, -2.4], { name: 'flag_pole', scale: .9 }]],
    crowds: [{ center: [-1.4, 0, -3], n: 8, spread: [5, 1.5], era: '1860s', exprs: ['sad', 'cry', 'sad'] }],
    people: [{ who: UNION(2), pos: [2, 0, -1.4], h: 2.4, act: t => ({ expr: 'closed', arm: 'drink', hold: BUGLE }) }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['desk', [2.4, 0, -2.6]], ['model', [2.4, .98, -2.6], { name: 'bugle', scale: 2.4, rot: .5 }], ['model', [-2.6, 0, -3], { name: 'flag_pole', scale: .5 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 33.4 ? 'smug' : 'wink', arm: t > 30.2 && t < 31.4 ? 'point' : 'hips' }) }] }),
};

const H = 1.55, N0 = [1, H, -1.7];
export const shots = S => [
  // 0.00 You may have heard Taps was found in a fallen soldier's pocket.
  { set: 'camp', at: 0, ...S.cam.crash({ target: N0, dir: [-.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { at: 1.29, graphic: pocketNote },
  // 3.21 That story is a legend. Here's the real one.
  { at: 3.21, graphic: S.INSERT.stamp({ text: 'LEGEND' }) },
  { set: 'camp', at: 4.38, tr: ['zoom', .3], ...S.cam.low({ target: N0, yaw: 25, d: 3.6 }), cover: false },
  // 5.30 July 1862, Virginia. The Civil War.
  { at: 5.3, graphic: S.G.map({ points: [[-77.25, 37.32, "Harrison's Landing"], [-77.04, 38.9, 'Washington']], region: [-81, -73, 35.5, 40.5], title: 'VIRGINIA, 1862' }) },
  { set: 'camp', at: 7.45, tr: ['whip', .28], ...S.cam.drone({ points: [[-10, 10, 12], [-4, 6, 6], [0, 3.4, 3]], look: [0, 1, -5] }), cover: false },
  // 8.30 Union General Daniel Butterfield's brigade is camped at Harrison's Landing.
  { set: 'camp', at: 8.3, ...S.cam.push({ target: [-.8, H + .1, -1.4], d0: 5, d1: 3.4 }), cover: false },
  { set: 'camp', at: 10.52, ...S.cam.high({ target: [0, 1, -5], yaw: 15, d: 9 }), cover: false },
  // 12.06 Butterfield wants a new lights-out call.
  { set: 'camp', at: 12.06, ...S.cam.crash({ target: [-.8, H + .1, -1.4], dir: [.1, .08, 1], d0: 4, d1: 2 }), cover: false },
  // 14.01 So he reworks an older tune with his brigade bugler, Oliver Norton.
  { at: 14.01, graphic: sheetMusic },
  { set: 'camp', at: 15.88, ...S.cam.orbit({ target: [.1, H, -1.6], r: 6, from: 25, to: -5, fov: 46 }), cover: false },
  // 17.56 That night, Norton plays it for the first time.   (re-hook)
  { set: 'camp', at: 17.56, ...S.cam.side({ target: N0, yaw: -10, d: 4.4 }), cover: false },
  { set: 'camp', at: 18.86, ...S.cam.low({ target: N0, yaw: -30, d: 3.4 }), cover: false },
  // 19.88 Soon, other units copy it.
  { set: 'camp', at: 19.88, ...S.cam.drone({ points: [[0, 5, 2], [0, 9, 6], [0, 14, 12]], look: [[0, 1.4, -2], [0, 1, -5], [0, 1, -8]] }), cover: false },
  // 21.41 Its official name? Extinguish Lights. But soldiers call it Taps.
  { at: 21.41, graphic: twoNames },
  { set: 'camp', at: 23.29, tr: ['whip', .28], ...S.cam.crash({ target: N0, dir: [.5, .1, 1], d0: 5, d1: 2.4 }), cover: false },
  // 24.90 Before long, it's played at military funerals.
  { set: 'funeral', at: 24.9, tr: ['dissolve', .3], ...S.cam.push({ target: [2, H, -1.4], dir: [.4, .05, 1], d0: 6, d1: 4.2 }), cover: false },
  { set: 'funeral', at: 26.12, ...S.cam.wide({ target: [0, 1, -5], yaw: -15, d: 7 }), cover: false },
  // 27.26 By 1891, it's a standard part of them.
  { set: 'funeral', at: 27.26, ...S.cam.low({ target: [3.4, 3, -2.4], yaw: 10, d: 5 }), cover: false },
  // 29.61 A bedtime bugle call that became America's song of goodbye.
  { set: 'host', at: 29.61, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 31.36, ...S.cam.side({ target: [1.2, 1.3, -1.6], yaw: 0, d: 5 }), cover: false },
  // 33.15 Every legend has a beginning.  → back to Norton with his bugle, like the first shot
  { set: 'camp', at: 33.15, tr: ['dissolve', .3], A: [[-.12 * 4.4 / 1.0088 + 1, H + .06 * 4.4 / 1.0088, -1.7 + 4.4 / 1.0088], N0, 40], B: [[-.12 * 6.5 / 1.0088 + 1, H + .06 * 6.5 / 1.0088, -1.7 + 6.5 / 1.0088], N0, 40], speed: 1, cover: false },
];

export const tags = [[10.5, 12, "HARRISON'S LANDING", 'Virginia, July 1862']];
export const sfx = S => [
  ['pocket.', 'paper', .6], ['legend.', 'stamp', .8], ['real', 'whoosh', .5], ['1862,', 'paper', .5], ['War.', 'thunder', .5],
  ['lights-out', 'tick', .5], ['reworks', 'pencil', .6], ['night,', 'swell', .4], ['copy', 'whoosh', .5], ['Extinguish', 'pop', .5], [24.29, 'hit', .7],
  ['funerals.', 'subdrop', .5], ['1891,', 'paper', .5], ['goodbye.', 'chime', .6], [33.37, 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'calm'], [5.3, 'tense'], [12, 'warm'], [17.5, 'calm'], [24.9, 'calm'], [29.6, 'warm']], hits: [18.41] };
