// "The Man Who Wrecked Troy" — 2.5D STICKMAN CARTOON (origin3d) remake of ../troy-vox, on its voice-over (tightened
// with tighten.py --speed 1.12). Ancient Legends, part 10.
// Schliemann on the dig hill; Troy as Homer's myth (the Blender Trojan horse); Frank Calvert sure Troy lies under the
// hill of Hisarlik; 1870, Schliemann arrives; a giant trench through the hill, layers thrown away; 1873, "Priam's
// Treasure"; but 1,000 years too old; smuggled out by ship; host; back. Real people are drawn as generic figures.
// Blender props: trojan_horse, amphora, steamboat, tent.
//
// Facts used on screen (checked, as in troy-vox): many thought the Trojan War was Homer's myth; Frank Calvert, a British
// consular official, was convinced Troy lay under the hill of Hisarlik; on his advice Heinrich Schliemann, a rich German
// businessman, began digging there in 1870 and cut a great trench through the mound, discarding upper layers; in 1873 he
// announced "Priam's Treasure", but it came from Troy II, about 1,000 years older than the Troy of Homer's story
// (Troy VI–VII); he smuggled it out of the Ottoman Empire (Britannica; UNESCO, Archaeological Site of Troy).
export const meta = {
  title: 'The Man Who Wrecked Troy', slug: 'troy-o3d', voice: 'voice.mp3', duration: 40.8,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /destroyed|myth|convinced|hisarlik\.|trench|young\.|treasure,|gold|older|smuggles|ruined,/i,
  hook: 'HE FOUND TROY…', hookB: 'AND WRECKED IT?',
  rehook: ['He', 'THEN HE DUG…'],
  pops: [['1873,', '1873', 1.2], ['1,000', '1,000 YEARS', 1.2]],
  freeze: [[9.3, 'FRANK CALVERT', 'British official', 1.0], [16.7, 'HEINRICH SCHLIEMANN', 'businessman', 1.0]],
  fx: [['trench', 'shake', .5], ['Treasure,', 'confetti', .7], ['older', 'punch', .3], ['country.', 'stamp:SMUGGLED', .5]],
  light: [[26.15, 'sunburst', 1.6], [32.64, 'sunburst', 1.4]],
  sources: [['Calvert,', 'Encyclopaedia Britannica'], ['layer', 'UNESCO, Archaeological Site of Troy']],
  series: 'ANCIENT LEGENDS', part: 10,
  cameo: { set: 'dig', pos: [5.4, 0, 1.6], h: .6 },
  question: 'Should he get credit for finding Troy or blame for wrecking it?',
  description: 'Heinrich Schliemann is famous for finding Troy. But he cut a giant trench through the hill, threw away layers — and his "Priam’s Treasure" was 1,000 years too old.',
  thumbText: 'HE WRECKED TROY?', thumbAt: 21,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a5a8a', '#6a5a3a'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const SCHLIEMANN = { jacket: '#3a3a3a', inner: '#f4f0e6', tie: '#2a2a2a', hat: 'bowler', hatColor: '#2a2a2a', mustache: true, glasses: true, skin: '#f0c8a0', face: 'long' };
const CALVERT = { jacket: '#5a4a3a', inner: '#f4f0e6', tie: '#3a5a8a', hat: 'tophat', hatColor: '#2a2a2a', mustache: true, skin: '#f0c8a0', face: 'wide' };
const DIGGER = i => ({ jacket: ['#8a6a4a', '#6a5a3a', '#7a4a3a'][i], inner: '#e4dad0', hat: 'cap', hatColor: '#4a3a2a', mustache: i !== 1, skin: ['#d8a878', '#c89868', '#e2b48a'][i] });
const SHOVEL = c => { c.save(); c.rotate(.5); c.strokeStyle = '#17110f'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -150); c.lineTo(0, 170); c.stroke(); c.strokeStyle = '#8a5a36'; c.lineWidth = 11; c.stroke();
  c.fillStyle = '#8a8a90'; c.strokeStyle = '#17110f'; c.lineWidth = 8; c.beginPath(); c.moveTo(-46, 160); c.lineTo(46, 160); c.lineTo(36, 250); c.quadraticCurveTo(0, 280, -36, 250); c.closePath(); c.fill(); c.stroke(); c.restore(); };

// ---- 2D pictures ----
const layers = (g, w, h, u) => {   // the hill is a stack of cities; he cut through them
  g.fillStyle = '#9ac0d8'; g.fillRect(0, 0, w, h * .2);
  const L = [['#c8a878', 'TROY IX'], ['#b89868', 'TROY VIII'], ['#a8885a', 'TROY VII — HOMER?'], ['#987a4e', 'TROY VI'], ['#886c44', 'TROY III–V'], ['#785e3a', 'TROY II — "TREASURE"'], ['#685030', 'TROY I']];
  L.forEach(([c, t], i) => { const y = h * (.2 + i * .1); g.fillStyle = c; g.fillRect(0, y, w, h * .1); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    g.fillStyle = i === 2 || i === 5 ? '#fff6c0' : '#2a1d1a'; g.textAlign = 'left'; g.font = `${h * .022}px "Archivo Black"`; g.fillText(t, w * .06, y + h * .06); });
  const k = Math.min(1, u / .9); g.fillStyle = 'rgba(40,25,15,.85)'; g.beginPath(); g.moveTo(w * .62, h * .2); g.lineTo(w * .86, h * .2); g.lineTo(w * .8, h * (.2 + .6 * k)); g.lineTo(w * .68, h * (.2 + .6 * k)); g.closePath(); g.fill();
  g.fillStyle = '#c8202c'; g.textAlign = 'center'; g.font = `${h * .028}px "Archivo Black"`; g.fillText('HIS TRENCH', w * .74, h * .17);
};
const treasure = (g, w, h, u) => {   // gold — "Priam's Treasure"
  const bg = g.createRadialGradient(w / 2, h * .45, 10, w / 2, h * .45, w * .7); bg.addColorStop(0, '#8a5a2a'); bg.addColorStop(1, '#4a2e18'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const k = Math.min(1, u / .5); g.save(); g.translate(w / 2, h * .45); g.scale(k, k);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.fillStyle = i % 2 ? '#ffd84a' : '#e2b64a'; g.strokeStyle = '#17110f'; g.lineWidth = 6; g.beginPath(); g.ellipse(Math.cos(a) * w * .2, Math.sin(a) * w * .12, w * .05, w * .03, a, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(-w * .12, -w * .08); g.lineTo(w * .12, -w * .08); g.lineTo(w * .08, w * .1); g.lineTo(-w * .08, w * .1); g.closePath(); g.fill(); g.stroke();   // a gold cup
  g.restore(); for (let i = 0; i < 12; i++) { const p = (u * .8 + i / 12) % 1; g.fillStyle = `rgba(255,240,180,${1 - p})`; g.beginPath(); g.arc(w * (.2 + (i * .37 % .6)), h * (.6 - p * .4), 5, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#fff6c0'; g.textAlign = 'center'; g.font = `italic ${h * .045}px Georgia, serif`; g.fillText('"Priam’s Treasure"', w / 2, h * .74);
};

// ---- the places ----
export const sets = {
  dig: (W, S) => W.outdoor({ sky: 'day', ground: 'dirt', groundOpts: { color: '#a88a5a' }, mountains: true, town: null, townLife: false, birds: true,
    props: [['mesa', [0, 0, -9], { w: 16, h: 4.4, color: 0xa8885a, color2: 0x8a6a44 }], ['model', [-4.4, 0, -2.6], { name: 'tent', scale: 1.1, rot: .4 }], ['model', [1.8, 0, -.4], { name: 'amphora', scale: 1 }], ['crate', [2.8, 0, -1]], ['stones', [-1, 0, .6]], ['barrel', [3.6, 0, -2.4]]],
    people: [
      { who: SCHLIEMANN, pos: [0, 0, -1], h: 2.45, talk: true, act: t => t < 4.3 ? { expr: t < 2.5 ? 'proud' : 'shock', arm: t < 2.5 ? 'present' : 'cover', react: [[2.6, 'doubletake']] }
        : t < 24.3 ? { expr: t < 19.4 ? 'determined' : 'grin', arm: t < 19.4 ? 'point' : 'hold', hold: t < 19.4 ? undefined : SHOVEL } : t < 29.7 ? { expr: 'starstruck', arm: 'cheer' } : t < 38.8 ? { expr: 'nervous', arm: 'hang' } : { expr: 'proud', arm: 'present' } },
      ...[0, 1].map(i => ({ who: DIGGER(i), pos: [-2.6 + i * 5, 0, -3.6], h: 2.3, act: t => ({ hide: t < 19.3, expr: 'tired', arm: 'hold', hold: SHOVEL }) })),
    ] }),
  myth: (W, S) => W.outdoor({ sky: 'golden', ground: 'sand', mountains: true, town: 'old', townRadius: [22, 36], townEra: 'old',
    props: [['model', [0, 0, -6], { name: 'trojan_horse', scale: .7, rot: .5 }], ['column', [-4, 0, -3], { h: 4.6 }], ['column', [4, 0, -3.4], { h: 4.6 }]] }),
  consulate: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#3a4a5a', floor: 'planks', window: 'day', lamp: true,
    props: [['desk', [.6, 0, -2.4]], ['frame', [-1.8, 2.6, -4.3], { w: 1.4, h: 1, draw: (x, w, h) => { x.fillStyle = '#d8c8a0'; x.fillRect(0, 0, w, h); x.fillStyle = '#a8885a'; x.beginPath(); x.moveTo(0, h * .8); x.quadraticCurveTo(w / 2, h * .2, w, h * .8); x.fill(); x.fillStyle = '#17110f'; x.textAlign = 'center'; x.font = `${h * .14}px "Archivo Black"`; x.fillText('HISARLIK', w / 2, h * .95); } }], ['model', [2.8, 0, -3], { name: 'amphora', scale: 1 }]],
    people: [{ who: CALVERT, pos: [-.6, 0, -1.4], h: 2.4, talk: true, act: t => ({ expr: t < 11 ? 'think' : 'determined', arm: t < 11 ? 'chin' : 'point', react: [[10.33, 'nod']] }) }] }),
  harbour: (W, S) => W.outdoor({ sky: 'dusk', ground: 'stone', town: 'ottoman', townRadius: [30, 44], water: { size: [140, 60], pos: [0, .02, -30] },
    props: [['model', [2, .2, -16], { name: 'steamboat', scale: .55, rot: -.4 }], ['crate', [-1.4, 0, -1.4]], ['crate', [-2.4, 0, -1.8]], ['barrel', [1.6, 0, -1.2]]],
    people: [{ who: SCHLIEMANN, pos: [0, 0, -1.6], h: 2.45, act: t => ({ expr: 'smug', arm: 'hold', hold: 'paper', look: [-1, 0] }) }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.8, 0, -3.2], { name: 'trojan_horse', scale: .28, rot: -.5 }], ['model', [-2.4, 0, -2.4], { name: 'amphora', scale: 1 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 39.2 ? 'smug' : 'wink', arm: t > 35.7 && t < 36.9 ? 'point' : 'hips' }) }] }),
};

const H = 1.55, S0P = [0, H, -1];
export const shots = S => [
  // 0.00 The man famous for finding Troy may have destroyed the real Troy.
  { set: 'dig', at: 0, ...S.cam.crash({ target: S0P, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'dig', at: 1.52, ...S.cam.low({ target: S0P, yaw: 25, d: 3.6 }), cover: false },
  { set: 'dig', at: 2.55, ...S.cam.dutch({ target: S0P, yaw: -20, d: 3.4 }), cover: false },
  // 4.34 For centuries, people think the Trojan War is just a myth from Homer.
  { set: 'myth', at: 4.34, tr: ['zoom', .3], ...S.cam.drone({ points: [[-10, 9, 8], [-5, 6, 2], [-2, 4, -1]], look: [0, 3, -6] }), cover: false },
  { set: 'myth', at: 6.29, ...S.cam.low({ target: [0, 3, -6], yaw: 20, d: 7 }), cover: false },
  // 7.98 Then a British official, Frank Calvert, becomes convinced Troy lies under a hill in Turkey called Hisarlik.
  { set: 'consulate', at: 7.98, tr: ['whip', .28], ...S.cam.push({ target: [-.6, H, -1.4], d0: 5.4, d1: 3.6 }), cover: false },
  { set: 'consulate', at: 10.33, ...S.cam.side({ target: [-.6, H, -2], yaw: 10, d: 5 }), cover: false },
  { at: 12.17, graphic: S.G.map({ points: [[26.24, 39.96, 'Hisarlik'], [28.98, 41.01, 'Istanbul'], [23.73, 37.98, 'Athens']], region: [20, 31, 36, 43], title: 'HISARLIK, TURKEY' }) },
  // 14.11 In 1870, a rich German businessman, Heinrich Schliemann, arrives, on Calvert's advice.
  { set: 'dig', at: 14.11, tr: ['scroll', .95, '1870', 'HISARLIK'], ...S.cam.drone({ points: [[-8, 8, 10], [-3, 5, 5], [0, 3, 3]], look: [0, 1.6, -4] }), cover: false },
  { set: 'dig', at: 16.65, ...S.cam.push({ target: S0P, dir: [-.2, .05, 1], d0: 4.4, d1: 2.8 }), cover: false },
  // 19.40 He cuts a giant trench straight through the hill, tossing away layers he thinks are too young.   (re-hook)
  { set: 'dig', at: 19.4, ...S.cam.high({ target: [0, 2, -7], yaw: 10, d: 12 }), cover: false },
  { at: 20.88, graphic: layers },
  { set: 'dig', at: 22.74, ...S.cam.orbit({ target: [0, H, -2], r: 5.4, from: 40, to: 0, fov: 46 }), cover: false },
  // 24.37 In 1873, he announces Priam's Treasure, gold of Troy's legendary king.
  { set: 'dig', at: 24.37, ...S.cam.crash({ target: S0P, dir: [.1, .1, 1], d0: 4.4, d1: 2.2 }), cover: false },
  { at: 26.15, graphic: treasure },
  { set: 'dig', at: 27.95, tr: ['zoom', .3], ...S.cam.low({ target: S0P, yaw: 30, d: 3.6 }), cover: false },
  // 29.68 But it's from a layer about 1,000 years older than Homer's Troy,
  { at: 29.68, graphic: S.G.timeline({ title: 'TOO OLD', items: [[-2500, 'his gold'], [-1250, "Homer's Troy"]], fmt: y => -y + ' BC' }) },
  { set: 'dig', at: 31.68, ...S.cam.side({ target: S0P, yaw: 0, d: 4.6 }), cover: false },
  // 33.70 and he smuggles it out of the country.
  { set: 'harbour', at: 33.7, tr: ['whip', .28], ...S.cam.drone({ points: [[-6, 5, 6], [-2, 3.6, 3], [0, 2.4, 1.6]], look: [0, 1.3, -2] }), cover: false },
  // 35.69 A legend found, and nearly ruined, by its hunter.
  { set: 'host', at: 35.69, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 37.36, ...S.cam.side({ target: [1.2, 1.3, -1.6], yaw: 0, d: 5 }), cover: false },
  // 38.86 Every legend has a beginning.  → back to Schliemann on the hill, like the first shot
  { set: 'dig', at: 38.86, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088, H + .06 * 4.4 / 1.0088, -1 + 4.4 / 1.0088], S0P, 40], B: [[.12 * 6.5 / 1.0088, H + .06 * 6.5 / 1.0088, -1 + 6.5 / 1.0088], S0P, 40], speed: 1, cover: false },
];

export const tags = [[14.11, 16.6, 'HISARLIK', 'Ottoman Empire, 1870']];
export const sfx = S => [
  ['destroyed', 'impact', .7], ['Troy.', 'gong', .5], ['myth', 'whoosh', .5], ['Homer.', 'paper', .5], ['convinced', 'chime', .5], ['Hisarlik.', 'paper', .5],
  ['1870,', 'paper', .5], ['arrives,', 'whoosh', .5], ['cuts', 'stone', .7], ['trench', 'thud', .8], ['tossing', 'stone', .6], ['1873,', 'paper', .5],
  ['Treasure,', 'sparkle', .8], ['gold', 'coins', .6], ['older', 'subdrop', .7], ['smuggles', 'creak', .6], ['country.', 'stamp', .8], ['ruined,', 'hit', .6], [39.12, 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [4.3, 'calm'], [14.1, 'warm'], [19.4, 'tense'], [24.3, 'bright'], [29.6, 'tense'], [35.6, 'warm']], hits: [26.96] };
