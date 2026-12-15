// "The Army Under the Field" — 2.5D STICKMAN CARTOON (origin3d) remake of ../terracotta-vox, on its voice-over
// (tightened with tighten.py --speed 1.12). Ancient Legends, part 8.
// Farmers digging a well in a dry field hit a clay head; March 1974 near Xi'an; a drought; the brothers dig; a
// life-size clay soldier; archaeologists; the pit opens: rows of warriors (Blender terracotta in the Blender burial
// pit), horses, chariots; the first emperor; every face different, generals tallest; right under the fields; host.
// Real people are drawn as generic figures. Blender props: terracotta, burial_pit, chariot.
//
// Facts used on screen (checked, as in terracotta-vox): in March 1974, during a drought, Yang Zhifa and his brothers
// were digging a well near Xi'an (Lintong) and found pieces of a life-size clay soldier; archaeologists recognised the
// find; the army had been buried for over 2,000 years (c. 210 BC); an estimated 8,000 soldiers plus horses and chariots
// were made for Qin Shi Huang, China's first emperor, to guard him after death; faces differ, and generals are the
// tallest figures (UNESCO; Emperor Qinshihuang's Mausoleum Site Museum).
export const meta = {
  title: 'The Army Under the Field', slug: 'terracotta-o3d', voice: 'voice.mp3', duration: 40.0,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /strange\.|drought\.|water\.|clay|army\.|8,000|emperor,|face\.|tallest\.|fields\./i,
  hook: 'THEY DUG FOR WATER', hookB: 'AN ARMY UNDER A FARM',
  rehook: ['Buried', 'BUT UNDER IT…'],
  pops: [['March,', 'MARCH 1974', 1.3], [17.95, '2,000 YEARS', 1.2], ['8,000', '8,000', 1.2]],
  freeze: [[25.5, 'QIN SHI HUANG', "China's first emperor", 1.0]],
  fx: [['strange.', 'shake', .4], ['soldier.', 'punch', .3], ['army.', 'shake', .5]],
  light: [[16.53, 'sunburst', 2.4], [32.0, 'sunburst', 1.4]],
  waitFor: [8.11, 12.84, 'WHAT THEY FOUND'],
  sources: [['1974.', "Emperor Qinshihuang's Mausoleum Site Museum"], ['8,000', 'UNESCO']],
  series: 'ANCIENT LEGENDS', part: 8,
  cameo: { set: 'field', pos: [5.2, 0, -2.4], h: .6 },
  question: 'What would you do if you dug this up?',
  description: 'In 1974 farmers digging a well near Xi’an hit a clay head. Under their fields stood an army of about 8,000 life-size soldiers, made for China’s first emperor.',
  thumbText: 'AN ARMY UNDER A FARM', thumbAt: 18.6,
  palette: ['#2a1d1a', '#8a6a4a', '#e2b64a', '#f4ead0', '#8e2a30', '#5a6a4a'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const FARMER = i => ({ jacket: ['#4a5a7a', '#5a6a4a', '#6a5a4a'][i], inner: '#e4dad0', hat: i === 1 ? 'cap' : undefined, hatColor: '#3a3a3a', hair: '#1d1816', skin: ['#e8c090', '#dcb080', '#e2b48a'][i], face: ['', 'wide', 'long'][i] });
const DIGGER = { jacket: '#e8e0c8', inner: '#5a7a9a', hat: 'cap', hatColor: '#c8a060', glasses: true, hair: '#1d1816', skin: '#e8c090' };
const EMPEROR = { jacket: '#1d1816', inner: '#8e2a30', robe: 230, hat: 'crown', trim: '#e2b64a', beard: '#1d1816', skin: '#e8c090', face: 'long', cape: true };
const SHOVEL = c => { c.save(); c.rotate(.5); c.strokeStyle = '#17110f'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -150); c.lineTo(0, 170); c.stroke(); c.strokeStyle = '#8a5a36'; c.lineWidth = 11; c.stroke();
  c.fillStyle = '#8a8a90'; c.strokeStyle = '#17110f'; c.lineWidth = 8; c.beginPath(); c.moveTo(-46, 160); c.lineTo(46, 160); c.lineTo(36, 250); c.quadraticCurveTo(0, 280, -36, 250); c.closePath(); c.fill(); c.stroke(); c.restore(); };

// ---- 2D pictures ----
const clayHead = (g, w, h, u) => {   // a clay face in the dirt
  g.fillStyle = '#8a6a48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { g.fillStyle = i % 2 ? '#7a5a3a' : '#9a7a58'; g.beginPath(); g.arc((i * 137) % w, (i * 251) % h, 6 + (i % 5) * 3, 0, Math.PI * 2); g.fill(); }
  const k = Math.min(1, u / .8); g.save(); g.translate(w / 2, h * (.52 + (1 - k) * .1)); g.fillStyle = '#9a9488'; g.strokeStyle = '#17110f'; g.lineWidth = 9;
  g.beginPath(); g.ellipse(0, 0, w * .2, h * .13, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#7a746a'; g.beginPath(); g.ellipse(-w * .02, -h * .12, w * .09, h * .04, 0, 0, Math.PI * 2); g.fill(); g.stroke();   // topknot
  g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .1, -h * .02); g.lineTo(s * w * .04, -h * .02); g.stroke(); } g.beginPath(); g.moveTo(-w * .05, h * .06); g.lineTo(w * .05, h * .06); g.stroke(); g.beginPath(); g.moveTo(0, -h * .01); g.lineTo(-w * .01, h * .03); g.stroke();
  g.restore(); g.fillStyle = '#8a6a48'; g.fillRect(0, h * .6, w, h * .4); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('A FACE IN THE DIRT', w / 2, h * .78);
};
const faces = (g, w, h, u) => {   // every soldier has its own face
  g.fillStyle = '#7a4a34'; g.fillRect(0, 0, w, h); const n = Math.min(9, Math.floor(u / .9 * 9) + 1);
  for (let i = 0; i < n; i++) { const x = w * (.22 + (i % 3) * .28), y = h * (.3 + Math.floor(i / 3) * .17), r = w * .1;
    g.save(); g.translate(x, y); g.fillStyle = '#9a9488'; g.strokeStyle = '#17110f'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, r * (.85 + (i % 3) * .08), r * (1 + (i % 2) * .1), 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.lineWidth = 5; const brow = (i % 4) * .04; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * .5, -r * (.2 + brow)); g.lineTo(s * r * .15, -r * (.15 - brow)); g.stroke(); }
    if (i % 3 === 1) { g.beginPath(); g.moveTo(-r * .3, r * .25); g.quadraticCurveTo(0, r * .45, r * .3, r * .25); g.stroke(); } else { g.beginPath(); g.moveTo(-r * .3, r * .35); g.lineTo(r * .3, r * .35); g.stroke(); }
    if (i % 2) { g.beginPath(); g.moveTo(-r * .3, r * .15); g.quadraticCurveTo(0, r * .05, r * .3, r * .15); g.stroke(); } g.restore(); }
  g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('NO TWO ALIKE', w / 2, h * .86);
};

// ---- the places ----
const ROWS = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) ROWS.push(['model', [-6 + i * 1.5 + (r % 2) * .3, 0, -4.5 + r * 3], { name: 'terracotta', scale: i === 4 && r === 1 ? 1.12 : .95, rot: Math.PI + (i % 3 - 1) * .06 }]);
export const sets = {
  field: (W, S) => W.outdoor({ sky: 'golden', ground: 'dirt', groundOpts: { color: '#b08a58' }, mountains: true, town: 'village', townRadius: [26, 40], townEra: 'old', trees: 4,
    props: [['stones', [-.6, 0, -1.2]], ['stones', [.8, 0, -1.6]], ['barrel', [-2.6, 0, -2]], ['model', [1.4, -1.25, -.3], { name: 'terracotta', scale: .7, rot: -.3 }], ['fence', [-4, 0, -4]]],
    people: [0, 1, 2].map(i => ({ who: FARMER(i), pos: [-1.6 + i * 1.6, 0, -1.2 - (i % 2) * .7], h: 2.35, talk: i === 1, act: t => t < 3.6 || (t > 8.1 && t < 10.7) ? { expr: i === 1 ? 'determined' : 'tired', arm: 'hold', hold: SHOVEL }
      : t < 4.6 || (t > 10.7 && t < 13.9) ? { expr: 'shock', arm: i === 0 ? 'point' : 'cover', react: [[3.3, 'jump'], [11.2, 'doubletake']] } : t > 38 ? { expr: 'determined', arm: 'hold', hold: SHOVEL } : { expr: i === 2 ? 'starstruck' : 'happy', arm: 'hang' } })) }),
  pit: (W, S) => W.outdoor({ sky: 'day', ground: 'dirt', groundOpts: { color: '#9a7a50' }, mountains: false, town: null, townLife: false, birds: false,
    props: [['model', [0, 0, 0], { name: 'burial_pit', scale: 1 }], ...ROWS, ['model', [6.4, 0, -1], { name: 'chariot', scale: .9, rot: Math.PI / 2 }]],
    animals: [0, 1].map(i => ({ kind: 'horse', pos: [6.4 + 1.6 + i * 1.2, 0, -1 - i * .9], h: 2.0, act: t => ({ walk: 0 }) })),
    people: [{ who: DIGGER, pos: [-1, 0, 7.6], h: 2.35, talk: true, act: t => ({ expr: t < 16 ? 'think' : 'starstruck', arm: t < 16 ? 'chin' : 'present', react: [[15.3, 'doubletake']] }) }] }),
  palace: (W, S) => W.room({ w: 13, d: 10, h: 6, wallTex: 'wallpaper', wall: '#5a1a1a', wall2: 'rgba(226,182,74,.15)', floor: 'marble', window: null, lamp: true,
    props: [['column', [-4, 0, -4], { h: 5.6, color: 0x8e2a30 }], ['column', [4, 0, -4], { h: 5.6, color: 0x8e2a30 }], ['cushion', [0, 0, -2.6]], ['model', [-2.8, 0, -1.6], { name: 'terracotta', scale: 1, rot: .4 }], ['model', [2.8, 0, -1.6], { name: 'terracotta', scale: 1, rot: -.4 }]],
    people: [{ who: EMPEROR, pos: [0, 0, -2.4], h: 2.6, act: t => ({ expr: 'proud', arm: 'hips' }) }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.4, 0, -2.6], { name: 'terracotta', scale: 1, rot: -.4 }], ['model', [-2.6, 0, -3], { name: 'chariot', scale: .7, rot: .8 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 38.5 ? 'smug' : 'wink', arm: t > 35.1 && t < 36.3 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, F0 = [0, H, -1.9];
export const shots = S => [
  // 0.00 In 1974, farmers digging a well in China hit something strange.
  { set: 'field', at: 0, ...S.cam.crash({ target: F0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'field', at: 1.68, ...S.cam.macro({ target: [1.4, .1, -.3], yaw: 20, d: 2.6 }), cover: false },
  { at: 2.98, graphic: clayHead },
  // 4.64 March, 1974. A village near Xi'an. A drought.
  { at: 4.64, graphic: S.G.map({ points: [[108.94, 34.34, "Xi'an"], [121.47, 31.23, 'Shanghai']], region: [96, 126, 22, 44], title: 'CHINA, 1974' }) },
  { set: 'field', at: 6.68, tr: ['zoom', .3], ...S.cam.drone({ points: [[-10, 10, 12], [-4, 6, 6], [0, 3.4, 3]], look: [0, 1, -2] }), cover: false },
  // 8.11 Yang Zhifa and his brothers are digging for water.
  { set: 'field', at: 8.11, ...S.cam.low({ target: F0, yaw: -25, d: 4 }), cover: false },
  { set: 'field', at: 9.66, ...S.cam.side({ target: F0, yaw: 0, d: 5.4 }), cover: false },
  // 10.68 Instead, they find pieces of a life-size clay soldier.
  { set: 'field', at: 10.68, ...S.cam.crash({ target: [0, H + .05, -1.9], dir: [-.12, .1, 1], d0: 4.6, d1: 2.4 }), cover: false },
  { set: 'field', at: 12.21, ...S.cam.macro({ target: [1.4, .1, -.3], yaw: -30, d: 2.4 }), cover: false },
  // 13.95 Archaeologists arrive, and they realize what it is.
  { set: 'pit', at: 13.95, tr: ['whip', .28], ...S.cam.push({ target: [-1, H, 7.6], dir: [0, .05, 1], d0: 5, d1: 3.4 }), cover: false },
  // 16.53 Buried for over 2,000 years is an army.   (re-hook)
  { set: 'pit', at: 16.53, ...S.cam.drone({ points: [[-1, 5, 11], [0, 9, 6], [0, 14, -1]], look: [[0, .6, 3], [0, .6, 0], [0, .6, -1]] }), cover: false },
  // 19.55 An estimated 8,000 clay soldiers plus horses and war chariots
  { set: 'pit', at: 19.55, ...S.cam.high({ target: [0, .8, -1.5], yaw: 0, d: 8 }), cover: false },
  { set: 'pit', at: 21.74, ...S.cam.drone({ points: [[12, 6, 4], [10, 4.4, 2], [9, 3.4, .6]], look: [7, 1, -1.4] }), cover: false },
  // 23.68 made for China's first emperor, Qin Shi Huang, to guard him after death.
  { set: 'palace', at: 23.68, tr: ['scroll', .95, '210 BC', 'THE FIRST EMPEROR'], ...S.cam.push({ target: [0, H + .2, -2.4], d0: 6, d1: 4 }), cover: false },
  { set: 'palace', at: 26.28, ...S.cam.low({ target: [0, H + .2, -2.4], yaw: 20, d: 4.4 }), cover: false },
  // 27.78 Each soldier has its own face. Generals stand tallest.
  { at: 27.78, graphic: faces },
  { set: 'pit', at: 29.64, ...S.cam.push({ target: [0, 1.7, -1.5], dir: [.1, .6, 1], d0: 4.4, d1: 2.8 }), cover: false },
  // 31.02 All this time, the army was guarding him right under the farmer's fields.
  { set: 'pit', at: 31.02, ...S.cam.drone({ points: [[0, 14, -1], [0, 10, 6], [0, 6, 12]], look: [[0, .6, -1], [0, .6, 0], [0, .6, 2]] }), cover: false },
  { set: 'field', at: 33.35, tr: ['dissolve', .3], ...S.cam.high({ target: [0, 1, -1.9], yaw: 20, d: 8 }), cover: false },
  // 35.06 A search for water that uncovered an emperor's army.
  { set: 'host', at: 35.06, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 36.73, ...S.cam.side({ target: [1.2, 1.3, -1.6], yaw: 0, d: 5 }), cover: false },
  // 38.23 Every legend has a beginning.  → back to the farmers, like the first shot
  { set: 'field', at: 38.23, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088, H + .06 * 4.4 / 1.0088, -1.9 + 4.4 / 1.0088], F0, 40], B: [[.12 * 6.5 / 1.0088, H + .06 * 6.5 / 1.0088, -1.9 + 6.5 / 1.0088], F0, 40], speed: 1, cover: false },
];

export const tags = [[6.68, 8.0, "NEAR XI'AN", 'Shaanxi, China']];
export const sfx = S => [
  ['digging', 'stone', .5], ['strange.', 'impact', .7], ['1974.', 'paper', .5], ['drought.', 'whoosh', .5, 1.4], ['water.', 'stone', .5], ['pieces', 'thud', .6], ['soldier.', 'gong', .6],
  ['Archaeologists', 'whoosh', .5], ['army.', 'subdrop', .8], ['8,000', 'tick', .5], ['horses', 'gallop', .5, 1], ['emperor,', 'gong', .7], ['face.', 'pop', .5],
  ['tallest.', 'hit', .6], ['fields.', 'chime', .5], [37.61, 'hit', .6], [38.45, 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'calm'], [10.6, 'tense'], [16.5, 'bright'], [23.6, 'warm'], [31, 'calm']], hits: [18.98] };
