// "The Code That Was Never Broken" — 2.5D STICKMAN CARTOON (origin3d) remake of ../code-talkers-vox, on its voice-over
// (pauses trimmed, 1.08×). A Navajo Marine radioing from a Pacific beach under fire; 1942 and Philip Johnston's idea;
// the Marines say yes; the Original 29; building a code inside their own language; English meanings of code words;
// the Pacific map; message after message (split screen sender / receiver); the enemy never breaks it; home, and
// they can't tell anyone; secret until 1968; the language that helped win a war — and back to the radio on the beach.
// The Code Talkers are shown with respect, as Marines in WWII uniform (M1 helmets); no costume clichés.
//
// Facts used on screen (checked, as in code-talkers-vox): in 1942 Philip Johnston, a missionary's son raised on the
// Navajo reservation, proposed using the Navajo language as a code; the Marine Corps recruited 29 Navajo men (the
// "Original 29"), who built a code inside their language in which everyday words stood for military terms (e.g.
// "turtle" = tank, "iron fish" = submarine, "hummingbird" = fighter plane); it was used across the Pacific and never
// broken; the code talkers were told to keep it secret, and it was declassified in 1968 (National WWII Museum; Naval
// History and Heritage Command; CIA). Code words are shown by their English meanings only, not Navajo spellings.
import { LIB } from '../../origin3d/library.js';

export const meta = {
  title: 'The Code That Was Never Broken', slug: 'code-talkers-o3d', voice: 'voice.mp3', duration: 38.65,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.6, master: true,
  light: [[30.92, 'sunburst', 1.4]],
  hot: /never|broken|29|idea|secret|yes|enemy|1968|win|war/i,
  freeze: [[7.35, 'PHILIP JOHNSTON', 'grew up speaking Navajo', 1.0]],
  fx: [['idea.', 'bulb', 1.2], ['yes.', 'stamp:APPROVED', 1.2], [27.15, 'stamp:UNBROKEN', .85], ['1968.', 'stamp:DECLASSIFIED', 1.4], [25.7, 'fly:paper', 1.0], ['win', 'sparkle', 1.3]],
  sources: [['1942.', 'National WWII Museum · Naval History and Heritage Command'], ['1968.', 'CIA · National WWII Museum']],
  palette: ['#1d2438', '#4f5a3a', '#e2b64a', '#c0643a', '#f4ead0', '#3a6a9a'], paletteStrength: .2,
};

// ---- the cast ----
const SKIN = ['#b07a50', '#9a6a44', '#a8744c', '#8a5a3a', '#b8845a'];
const MARINE = (i) => ({ jacket: '#4f5a3a', inner: '#5a6440', leg: '#4f5a3a', belt: '#3a3020', hat: 'm1', hatColor: '#4f5a3a', skin: SKIN[i % 5], hair: '#1d1816', face: ['', 'wide', 'long', 'small', ''][i % 5] });
const JOHNSTON = { jacket: '#5a4a3a', inner: '#f4f0e6', tie: '#3a5a8a', hair: '#8a8a8a', glasses: true, face: 'long' };
const OFFICER = { jacket: '#4f5a3a', inner: '#c8b890', tie: '#4f5a3a', hat: 'cap', hatColor: '#4f5a3a', mustache: true, age: true, face: 'wide' };
const GRANDMA = { dress: true, robe: 170, jacket: '#7a3a5a', bob: '#3a3030', skin: '#9a6a44', age: true };

// ---- 2D pictures ----
const recruits = (g, w, h, u) => {   // the Original 29: helmets popping in, then the number
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 29; i++) { const k = Math.min(1, Math.max(0, (u - i * .035) / .12)); if (!k) continue; const x = w * (.14 + (i % 6) * .144), y = h * (.36 + Math.floor(i / 6) * .085), r = w * .05 * (k < 1 ? 1.2 - .2 * k : 1);
    g.fillStyle = '#4f5a3a'; g.strokeStyle = '#17110f'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = SKIN[i % 5]; g.beginPath(); g.arc(x, y + r * .35, r * .55, 0, Math.PI); g.fill(); g.stroke(); }
  const c = Math.min(29, Math.floor(u / .035)); g.fillStyle = '#17110f'; g.font = `${h * .13}px "Archivo Black"`; g.fillText(String(c), w / 2, h * .17);
  g.font = `${h * .028}px "Archivo Black"`; g.fillStyle = '#8e2a30'; g.fillText('THE "ORIGINAL 29"', w / 2, h * .245); g.fillText('NAVAJO MARINES', w / 2, h * .28);
};
const words = (g, w, h, u) => {      // English meanings of three code words
  g.fillStyle = '#1d2438'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#f4ead0'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('EVERYDAY WORD', w / 2, h * .13); g.fillText('= MILITARY TERM', w / 2, h * .17);
  [['TURTLE', 'TANK'], ['IRON FISH', 'SUBMARINE'], ['HUMMINGBIRD', 'FIGHTER PLANE']].forEach(([a, b], i) => { const k = Math.min(1, Math.max(0, (u - i * .45) / .25)), y = h * (.29 + i * .17);
    g.save(); g.globalAlpha = k; g.translate((1 - k) * -w * .3, 0); g.fillStyle = '#f4ead0'; g.strokeStyle = '#17110f'; g.lineWidth = 8; g.fillRect(w * .08, y - h * .06, w * .84, h * .12); g.strokeRect(w * .08, y - h * .06, w * .84, h * .12);
    g.fillStyle = '#17110f'; g.font = `${h * .036}px "Archivo Black"`; g.fillText(a, w / 2, y - h * .025); g.fillStyle = '#3a6a9a'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('= ' + b, w / 2, y + h * .03); g.restore(); });
  g.fillStyle = 'rgba(244,234,208,.6)'; g.font = `${h * .02}px "Archivo Black"`; g.fillText('English meanings shown;', w / 2, h * .88); g.fillText('the code itself was in Navajo', w / 2, h * .91);
};
const intercept = (g, w, h, u) => {  // the enemy's intercept pad: nothing makes sense
  g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .47); g.rotate(-.03);
  g.fillStyle = '#f4efe0'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.fillRect(-w * .38, -h * .3, w * .76, h * .6); g.strokeRect(-w * .38, -h * .3, w * .76, h * .6);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17110f'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('INTERCEPTED MESSAGE', 0, -h * .23);
  g.font = `${h * .05}px "Archivo Black"`; g.fillStyle = '#b5232f'; for (let i = 0; i < 5; i++) { const k = Math.min(1, Math.max(0, (u - i * .15) / .15)); g.globalAlpha = k; g.fillText('? ? ? ? ? ?'.slice(0, 3 + (i * 3) % 9), 0, -h * .12 + i * h * .07); } g.globalAlpha = 1;
  g.restore();
};
const folder = (g, w, h, u) => {     // the secret folder
  g.fillStyle = '#2a2a30'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .46); g.rotate(.04);
  g.fillStyle = '#c8a26a'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.beginPath(); g.moveTo(-w * .38, -h * .26); g.lineTo(-w * .1, -h * .26); g.lineTo(-w * .05, -h * .3); g.lineTo(w * .1, -h * .3); g.lineTo(w * .12, -h * .26); g.lineTo(w * .38, -h * .26); g.lineTo(w * .38, h * .26); g.lineTo(-w * .38, h * .26); g.closePath(); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17110f'; g.font = `${h * .045}px "Archivo Black"`; g.fillText('NAVAJO CODE', 0, -h * .1);
  g.strokeStyle = '#b5232f'; g.lineWidth = 9; g.strokeRect(-w * .27, -h * .01, w * .54, h * .1); g.fillStyle = '#b5232f'; g.fillText('TOP SECRET', 0, h * .04);
  g.fillStyle = '#17110f'; g.font = `${h * .028}px "Archivo Black"`; const yr = Math.min(1968, 1945 + Math.floor(Math.max(0, u - .2) * 16)); g.fillText(`YEAR: ${yr}`, 0, h * .17);
  g.restore();
};

// ---- the places ----
const BEACH_FX = [[.45, 'explosion', [-14, 1, -34], 3], [1.6, 'smoke', [9, 1, -40], 3], [24.6, 'explosion', [12, 1, -36], 3], [25.5, 'explosion', [-10, 1, -42], 2.6], [36.9, 'explosion', [-14, 1, -34], 3]];
export const sets = {
  beach: (W, S) => W.outdoor({ sky: 'golden', ground: 'sand', mountains: false, town: null, smoke: [[-14, 1, -34], [9, 1, -40], [14, 1, -30]], fx: BEACH_FX, birds: false,
    props: [['palm', [-4.5, 0, -3.5], { h: 5.5 }], ['palm', [5, 0, -6], { h: 6 }], ['palm', [-8, 0, -11], { h: 5 }], ['sandbags', [-3, 0, .2], { n: 10, rows: 2 }], ['radio', [.55, .5, -.6]],
      ['tent', [4, 0, -2.5]], ['crate', [-3.4, 0, -1.6]], ['crate', [-2.6, 0, -2.2]], ['barrel', [2.6, 0, -1]], ['stones', [1.5, 0, 1.5]]],
    people: [
      { who: MARINE(0), pos: [0, 0, -1], h: 2.3, act: t => ({ expr: t > 26 && t < 28 ? 'proud' : 'determined', pose: 'crouch', hold: 'phone', arm: 'hold', talk: (t < 3 || (t > 24.3 && t < 26.3) || t > 36.7) ? .35 + .35 * Math.abs(Math.sin(t * 9)) : 0, react: [[.5, 'flinch'], [24.65, 'flinch']] }) },
      { who: MARINE(1), pos: [-1.2, 0, -1.6], h: 2.3, act: t => ({ expr: 'determined', hold: 'paper', arm: 'hold', react: [[25.5, 'flinch']] }) },
      { who: MARINE(2), pos: [1.6, 0, -2.4], h: 2.3, act: t => ({ expr: t > 24 && t < 26.3 ? 'proud' : 'worried', hold: 'pen', arm: 'hold' }) },
    ] }),
  office: (W, S) => LIB.office1930(W, { window: 'day', props: [['sign', [2.2, 0, -3.4], { text: 'SECRET CODE?', bg: '#3a5a8a' }]],
    people: [
      { who: JOHNSTON, pos: [-.5, 0, -1.2], h: 2.4, talk: true, act: t => ({ expr: t < 10.4 ? 'smile' : t < 13.8 ? 'grin' : 'happy', arm: t > 10.4 && t < 13.8 ? 'point' : undefined, pop: t > 10.5 && t < 11.3 ? 'idea' : null, react: [[10.55, 'jump'], [15.0, 'cheer']] }) },
      { who: OFFICER, pos: [.9, 0, -1.6], h: 2.5, act: t => ({ expr: t < 13.9 ? 'suspicious' : 'grin', arm: t > 14.5 ? 'up' : 'hips', react: [[14.0, 'nod'], [14.6, 'hop']] }) },
    ] }),
  lineup: (W, S) => W.outdoor({ sky: 'day', ground: 'dirt', mountains: true, town: null, props: [['sign', [-5.6, 0, -1], { text: 'U.S. MARINES · 1942', bg: '#8e2a30' }], ['tent', [6, 0, -5]], ['tent', [-7, 0, -6]]],
    people: [...Array(9)].map((_, i) => ({ who: MARINE(i), pos: [-4 + i, 0, -1 - (i % 2) * .3], h: 2.25, act: t => ({ expr: ['proud', 'determined', 'smile'][i % 3], arm: 'hang', react: [[3.9 + i * .08, 'nod'], [16.0 + i * .06, 'hop']] }) })) }),
  hut: (W, S) => W.room({ w: 9, d: 7, wallTex: 'planks', wall: '#6a5a40', floor: 'planks', window: 'snownight', lampColor: 0xffb060, props: [['table', [0, 0, -1.4]], ['candle', [.3, 1.06, -1.4]], ['papers', [-.4, 1.06, -1.3]], ['radio', [1.6, 0, -2.6]]],
    people: [
      { who: MARINE(3), pos: [-1, 0, -.8], h: 2.3, act: t => ({ expr: t < 18.6 ? 'think' : 'grin', hold: 'pen', arm: 'hold', pop: t > 18.6 && t < 19.4 ? 'idea' : null }) },
      { who: MARINE(4), pos: [1.1, 0, -.9], h: 2.3, act: t => ({ expr: 'smile', hold: 'paper', arm: 'hold', react: [[19.0, 'nod']] }) },
    ] }),
  home: (W, S) => W.outdoor({ sky: 'golden', ground: 'sand', mountains: false, town: null, props: [['mesa', [-14, 0, -26], { w: 10, h: 6 }], ['mesa', [12, 0, -30], { w: 12, h: 7 }], ['mesa', [2, 0, -40], { w: 8, h: 4 }], ['cabin', [3.2, 0, -4]], ['fence', [-4, 0, -2.6], { n: 8, color: 0x9a7048 }], ['stones', [-1, 0, 1]]],
    people: [
      { who: MARINE(0), pos: [-3, 0, 0], h: 2.3, act: t => t < 29 ? { ...W.walk(t, [[27.9, [-3.4, .6]], [29.0, [-.8, -.4]]]), expr: 'smile', arm: 'hang' } : { x: -.8, z: -.4, expr: t < 29.6 ? 'smile' : 'sad', arm: 'hang', pop: t > 29.4 && t < 30.2 ? '...' : null } },
      { who: GRANDMA, pos: [.6, 0, -.9], h: 2.2, act: t => ({ expr: t < 29.3 ? 'love' : 'confused', arm: t < 29.3 ? 'up' : 'hang', react: [[28.4, 'hop']] }) },
      { who: 'kid', pos: [1.6, 0, -.6], h: 1.6, act: t => ({ expr: t < 29.3 ? 'happy' : 'confused', pop: t > 29.5 && t < 30.2 ? '?' : null, bubble: t > 29.3 && t < 29.9 ? { text: 'WHAT DID YOU DO?', kind: 'say' } : null }) },
    ] }),
  dusk: (W, S) => W.outdoor({ sky: 'dusk', ground: 'sand', mountains: false, town: null, props: [['mesa', [-10, 0, -22], { w: 10, h: 6 }], ['mesa', [9, 0, -26], { w: 12, h: 7 }]],
    people: [...Array(5)].map((_, i) => ({ who: MARINE(i), pos: [-2 + i, 0, -1 - Math.abs(i - 2) * .25], h: 2.25, act: t => ({ expr: 'proud', arm: i === 2 ? 'up' : 'hang' }) })) }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => ({ expr: 'proud' }) }] }),
};

const H = 1.5, RADIO = [0, 1.05, -1];   // the radio operator crouches: his face is low
export const shots = S => [
  // 0.00 In World War II, one code was never broken, and it was built by 29 Navajo Marines.
  { set: 'beach', at: 0, ...S.cam.crash({ target: RADIO, dir: [.25, .12, 1], d0: 7, d1: 3, fov: 42 }), cover: false, shake: [.5, .5, .06] },
  { set: 'beach', at: 1.13, ...S.cam.macro({ target: [.05, 1.05, -1], yaw: -20, d: 3 }), cover: false },
  { set: 'beach', at: 1.98, ...S.cam.wide({ target: [0, 1, -1.5], yaw: 30, d: 3.2 }), cover: false },
  { set: 'lineup', at: 2.94, tr: ['whip', .28], A: [[-3.5, 1.7, 5.6], [-1.5, 1.4, -1.2], 48], B: [[2.5, 1.7, 5.2], [1.5, 1.4, -1.2], 46], speed: 1, dof: .4, cover: false },
  // 5.98 1942.
  { set: 'office', at: 5.98, tr: ['scroll', .95, '1942', 'AN IDEA'], ...S.cam.push({ target: [-.5, H, -1.2], d0: 5.4, d1: 3.6 }), cover: false },
  // 7.11 Philip Johnston, a missionary's son who grew up speaking Navajo, has an idea.
  { set: 'office', at: 7.11, ...S.cam.orbit({ target: [-.5, H, -1.2], r: 3.2, from: -30, to: -5, fov: 40 }) },
  { set: 'office', at: 10.39, ...S.cam.crash({ target: [-.5, H, -1.2], dir: [-.3, .1, 1], d0: 4.5, d1: 2.1 }) },
  // 11.19 Use the Navajo language as a secret code.
  { set: 'office', at: 11.19, ...S.cam.low({ target: [.2, H, -1.4], yaw: 15, d: 3.6 }) },
  // 13.89 The Marines say yes.
  { set: 'office', at: 13.89, ...S.cam.crash({ target: [.9, H + .05, -1.6], dir: [.3, .05, 1], d0: 4.5, d1: 2.2 }), cover: false },
  { set: 'lineup', at: 14.5, tr: ['zoom', .3], ...S.cam.side({ target: [0, H, -1.1], yaw: 0, d: 7 }), cover: false },
  // 15.42 They recruit 29 young Navajo men.
  { at: 15.42, graphic: recruits },
  // 17.78 They build a code inside their own language.
  { set: 'hut', at: 17.78, tr: ['door', .45, [.5, .45]], ...S.cam.push({ target: [0, 1.4, -1], d0: 5, d1: 3.4 }) },
  // 20.24 Everyday Navajo words become military terms.
  { at: 20.24, graphic: words },
  // 22.82 In battles across the Pacific,
  { at: 22.82, graphic: S.G.map({ points: [[160.0, -9.6, 'Guadalcanal'], [144.8, 13.4, 'Guam'], [141.3, 24.8, 'Iwo Jima'], [127.8, 26.3, 'Okinawa']], route: true, region: [112, 176, -20, 40], title: 'THE PACIFIC, 1942–45' }) },
  // 24.35 they send message after message.
  { at: 24.35, tr: ['whipdown', .28], split: [{ set: 'beach', A: [[.9, 1.2, 1.4], RADIO, 38], B: [[.6, 1.2, .9], RADIO, 36] }, { set: 'hut', A: [[-.4, 1.5, 2.2], [-1, 1.4, -.8], 38], B: [[-.7, 1.5, 1.7], [-1, 1.4, -.8], 36] }] },
  { set: 'beach', at: 25.24, ...S.cam.spin({ target: [0, 1.2, -1.4], yaw: 0, d: 4 }), cover: false },
  // 26.26 The enemy never breaks the code.
  { at: 26.26, graphic: intercept },
  // 28.03 But when they come home, they can't tell anyone.
  { set: 'home', at: 28.03, tr: ['flash', .3], ...S.cam.drone({ points: [[-6, 6, 10], [-3, 3, 6], [-1.6, 1.8, 3.6]], look: [[0, 1, -1], [-.4, 1.2, -.6], [-.4, 1.3, -.6]] }), cover: false },
  { set: 'home', at: 29.15, ...S.cam.crash({ target: [-.8, H, -.4], dir: [-.2, .05, 1], d0: 4, d1: 2.2 }) },
  // 30.24 The code stays secret until 1968.
  { at: 30.24, graphic: folder },
  // 33.20 Their language became the code that helped win a war.
  { set: 'studio', at: 33.2, tr: ['page', .45], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.8 }), cover: false },
  { set: 'dusk', at: 34.4, tr: ['dissolve', .35], ...S.cam.orbit({ target: [0, 1.4, -1.2], r: 5.5, h: .2, from: -25, to: 20, fov: 44 }) },
  // 36.74 Every legend has a beginning.  → back to the radio on the beach
  { set: 'beach', at: 36.74, tr: ['dissolve', .3], A: [[.25 * 4.8 / 1.04, 1.05 + .12 * 4.8 / 1.04, -1 + 4.8 / 1.04], RADIO, 42], B: [[.25 * 7 / 1.04, 1.05 + .12 * 7 / 1.04, -1 + 7 / 1.04], RADIO, 42], speed: 1, cover: false },
];

export const tags = [['In', 'Marines.', 'THE PACIFIC', 'World War II'], ['But', 'anyone.', 'BACK HOME', 'after the war']];
export const sfx = S => [
  [.45, 'impact', .7, null, -.5], ['broken,', 'hit', .6], ['29', 'pop', .6], ['1942.', 'typewriter', .6, .8], ['idea.', 'ding', .8], ['secret', 'whoosh', .4], ['yes.', 'stamp', .9],
  ['recruit', 'tick', .7, 1.0], ['build', 'pencil', .7], ['Everyday', 'paper', .6], ['Pacific,', 'pop', .6], ['send', 'typewriter', .7, .9], [24.6, 'impact', .6, null, .5], [25.5, 'impact', .5, null, -.5],
  [27.15, 'stamp', .9], ['home,', 'chime', .6], ["can't", 'subdrop', .6], ['1968.', 'stamp', .9], ['win', 'swell', .7], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'tense'], [5.9, 'warm'], [13.9, 'bright'], [22.8, 'tense'], [28, 'calm'], [33.2, 'big']], hits: [2.4] };
