// "The $2 Microwave" — 2.5D STICKMAN CARTOON (origin3d) remake of ../microwave-vox, on its voice-over (tightened with
// tighten.py --speed 1.12). Everyday Origins, part 3.
// Percy Spencer in the Raytheon radar lab with a melted candy bar; Massachusetts on the map; the magnetron; a colleague
// who would shrug; the exploding egg; "these waves can cook food"; the patent; the first microwave oven (the Blender
// radarange, as tall as a man); a $2 bonus; a kitchen today; host. Real people are drawn as generic figures.
// Blender props: radarange.
//
// Facts used on screen (checked, as in microwave-vox): Percy Spencer, a self-taught Raytheon engineer who left school
// early, was working near an active magnetron for radar sets in the mid-1940s (Waltham, Massachusetts) when a
// chocolate bar in his pocket melted; he then tested popcorn and an egg; Raytheon filed the patent in 1945
// (US 2,495,429); the first microwave oven, sold from 1947, stood almost 6 feet tall and weighed about 750 pounds;
// Spencer got the standard $2 patent bonus Raytheon paid its inventors (Smithsonian Magazine; Lemelson-MIT; Raytheon).
export const meta = {
  title: 'The $2 Microwave', slug: 'microwave-o3d', voice: 'voice.mp3', duration: 40.7,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /melted|candy|radar|magnetron|curious|egg\.|explodes|cook|six|750|\$2|everywhere/i,
  hook: 'A MELTED CANDY BAR?', hookB: 'HE GOT $2 FOR THIS',
  rehook: ['Then', 'THEN THIS…'],
  pops: [['1940s,', '1940s', 1.2], ['six', '6 FEET', 1.0]],
  freeze: [[5.75, 'PERCY SPENCER', 'Raytheon engineer', 1.0]],
  fx: [['explodes.', 'shake', .5], ['explodes.', 'punch', .3], ['melted.', 'punch', .3], ['staff.', 'stamp:THAT’S IT?', .5]],
  light: [[22.4, 'sunburst', 1.4], [32.56, 'sunburst', 1.4]],
  waitFor: [19.6, 21.38, 'WATCH THE EGG'],
  sources: [['Percy', 'Smithsonian Magazine'], ['patents', 'US Patent 2,495,429'], ['reward', 'Lemelson-MIT']],
  series: 'EVERYDAY ORIGINS', part: 3,
  cameo: { set: 'lab', pos: [4.4, 0, -3.2], h: .6 },
  question: 'What would you have done with the melted candy bar?',
  description: 'In the 1940s a Raytheon engineer noticed the candy bar in his pocket had melted next to a radar tube. He got curious — and invented the microwave oven. His reward: $2.',
  thumbText: 'HE GOT $2 FOR THIS', thumbAt: 2.4,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a6a5a', '#5a7ab0'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const PERCY = { jacket: '#f4f4f0', inner: '#5a7ab0', robe: 180, pockets: true, glasses: true, hair: '#8a8a8a', skin: '#f0c8a0', face: 'long', tie: '#3a4a6a' };
const PAL = { jacket: '#3a4a5a', inner: '#e4dad0', tie: '#8e2a30', hair: '#3a2a20', skin: '#e2b48a', face: 'wide' };
const COOK = { jacket: '#e85a6a', inner: '#f4f0e6', bob: '#5a3a22', skin: '#d8a878' };

// ---- 2D pictures ----
const INKC = '#17110f';
const magnetron = (g, w, h, u) => {   // the tube that powers radar, sending out waves
  g.fillStyle = '#2a5a6a'; g.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .45;
  for (let i = 0; i < 4; i++) { const ph = (u * .9 + i / 4) % 1; g.strokeStyle = `rgba(255,200,90,${.8 * (1 - ph)})`; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, w * (.2 + ph * .42), -.5, .5); g.stroke(); g.beginPath(); g.arc(cx, cy, w * (.2 + ph * .42), Math.PI - .5, Math.PI + .5); g.stroke(); }
  g.save(); g.translate(cx, cy); g.fillStyle = '#c87a3a'; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, w * .16, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6 + u * .3); g.fillStyle = '#e8a45a'; g.fillRect(w * .16, -w * .012, w * .07, w * .024); g.strokeRect(w * .16, -w * .012, w * .07, w * .024); g.restore(); }
  g.fillStyle = '#2a1d1a'; g.beginPath(); g.arc(0, 0, w * .06, 0, Math.PI * 2); g.fill(); g.restore();
  g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`; g.fillText('THE MAGNETRON', w / 2, h * .17); g.fillStyle = '#e2b64a'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('the tube that powers radar', w / 2, h * .22);
};
const candyBar = (g, w, h, u) => {   // the candy bar in his pocket, melting
  g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .45); g.rotate(-.12);
  const melt = Math.min(1, u / 1.2), bw = w * .62, bh = h * .14;
  g.fillStyle = '#5a3018'; g.strokeStyle = INKC; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-bw / 2, -bh / 2); g.lineTo(bw / 2, -bh / 2); g.lineTo(bw / 2, bh / 2);
  for (let i = 6; i >= 0; i--) { const x = -bw / 2 + bw * i / 6, d = (i % 2 ? 1 : .55) * melt * h * (.06 + .03 * Math.sin(i * 3)); g.quadraticCurveTo(x + bw / 12, bh / 2 + d * 1.6, x, bh / 2 + (i % 2 ? 0 : d)); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#b5232f'; g.fillRect(-bw * .2, -bh / 2 - 2, bw * .4, bh + 4); g.strokeRect(-bw * .2, -bh / 2 - 2, bw * .4, bh + 4);
  g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${bh * .32}px "Archivo Black"`; g.fillText('CANDY', 0, 0);
  g.restore(); g.fillStyle = INKC; g.textAlign = 'center'; g.font = `${h * .04}px "Archivo Black"`; g.fillText('IN HIS POCKET', w / 2, h * .2);
};
const microScreen = (x, w, h, t) => {   // a modern microwave window: the plate turning, the light on
  x.fillStyle = '#2a2418'; x.fillRect(0, 0, w, h); const gl = x.createRadialGradient(w * .45, h * .55, 4, w * .45, h * .55, w * .5); gl.addColorStop(0, 'rgba(255,220,140,.9)'); gl.addColorStop(1, 'rgba(255,180,80,.15)'); x.fillStyle = gl; x.fillRect(0, 0, w * .78, h);
  x.save(); x.translate(w * .4, h * .72); x.scale(1, .3); x.rotate(t * 1.4); x.fillStyle = '#f4f0e6'; x.beginPath(); x.arc(0, 0, w * .26, 0, Math.PI * 2); x.fill(); x.fillStyle = '#e8b048'; x.beginPath(); x.arc(w * .08, 0, w * .09, 0, Math.PI * 2); x.fill(); x.restore();
  x.fillStyle = '#1d1d1d'; x.fillRect(w * .8, 0, w * .2, h); x.fillStyle = '#3aff6a'; x.font = `${h * .18}px monospace`; x.fillText('0:' + String(30 - (Math.floor(t * 2) % 30)).padStart(2, '0'), w * .81, h * .3);
};

// ---- the places ----
export const sets = {
  lab: (W, S) => W.room({ w: 13, d: 9, wallTex: 'plaster', wall: '#c8c8b8', floor: 'tiles', window: 'day', lamp: true,
    props: [['labbench', [0, 0, -2.6]], ['cabinet', [-4.4, 0, -3.6]], ['radio', [-1, 1.06, -2.6]], ['radio', [1.1, 1.06, -2.6]], ['chalkboard', [3.4, 0, -4.2], { text: ['RADAR', '~ 10 cm'] }], ['ball', [.4, 1.06, -2.4]]],
    people: [
      { who: PERCY, pos: [-.3, 0, -1.3], h: 2.4, talk: true, act: t => t < 4 ? { expr: t < 2.2 ? 'confused' : 'shock', arm: 'hold', hold: 'CANDY', react: [[2.3, 'doubletake']] }
        : t < 13.8 ? { expr: 'determined', arm: 'point' } : t < 17.1 ? { expr: 'shock', arm: 'hold', hold: 'CANDY', react: [[16.4, 'jump']] } : t < 19.6 ? { expr: 'think', arm: 'chin' }
        : t < 21.3 ? { expr: 'determined', arm: 'point' } : t < 22.3 ? { expr: 'dizzy', arm: 'cover', react: [[21.4, 'jump']] } : t < 25 ? { expr: 'starstruck', arm: 'cheer' } : { expr: 'proud', arm: 'hips' } },
      { who: PAL, pos: [2.2, 0, -1.8], h: 2.4, act: t => ({ expr: t > 21.3 && t < 23 ? 'shock' : t > 17 && t < 18.4 ? 'deadpan' : 'smile', arm: t > 17 && t < 18.4 ? 'shrug' : 'hang', react: [[21.45, 'doubletake']] }) },
    ] }),
  showroom: (W, S) => W.room({ w: 12, d: 9, wallTex: 'wallpaper', wall: '#b8c8c8', wall2: 'rgba(255,255,255,.1)', floor: 'tiles', window: 'day', lamp: true,
    props: [['model', [.9, 0, -2.4], { name: 'radarange', rot: -.3 }], ['frame', [-2.6, 2.5, -4.3], { w: 1.6, h: 1, draw: (x, w, h) => { x.fillStyle = '#b5232f'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4ead0'; x.textAlign = 'center'; x.font = `${h * .22}px "Archivo Black"`; x.fillText('RADARANGE', w / 2, h * .45); x.font = `${h * .13}px "Archivo Black"`; x.fillText('1947', w / 2, h * .72); } }]],
    people: [
      { who: PERCY, pos: [-.9, 0, -1.8], h: 2.4, talk: true, act: t => ({ expr: t < 31.4 ? 'proud' : t < 35.7 ? 'deadpan' : 'sad', arm: t < 28.2 ? 'present' : t < 31.4 ? 'up' : 'hang', pop: t > 33 && t < 35.6 ? '$2' : null }) },
      { who: PAL, pos: [2.8, 0, -2.6], h: 2.4, act: t => ({ expr: t < 31.4 ? 'starstruck' : 'laugh', arm: t < 31.4 ? 'cheer' : 'hang', react: [[28.3, 'jump']] }) },
    ] }),
  kitchen: (W, S) => W.room({ w: 11, d: 8, wallTex: 'tiles', wall: '#e8f0f0', floor: 'tiles', window: 'day', lamp: true,
    props: [['counter', [0, 0, -2.8], { w: 7 }], ['screen', [.8, 1.55, -2.7], { w: .9, h: .5, draw: microScreen }], ['plant', [-2.8, 1.1, -2.8]], ['bottle', [-1.6, 1.1, -2.8]]],
    people: [{ who: COOK, pos: [-.8, 0, -1.4], h: 2.4, act: t => ({ expr: t < 37.5 ? 'happy' : 'grin', arm: 'present', react: [[37.3, 'hop']] }) }] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.6, 0, -2.8], { name: 'radarange', scale: .9, rot: -.5 }], ['desk', [-2.6, 0, -2.6]]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 39.3 ? 'smug' : 'wink', arm: t > 36.2 && t < 37.3 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, P0 = [-.3, H, -1.3];
export const shots = S => [
  // 0.00 The microwave oven was invented because of a melted candy bar.
  { set: 'lab', at: 0, ...S.cam.crash({ target: P0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'lab', at: 1.59, ...S.cam.low({ target: P0, yaw: 25, d: 3.6 }), cover: false },
  { at: 2.34, graphic: candyBar },
  // 3.59 1940s, Massachusetts.
  { at: 3.59, graphic: S.G.map({ points: [[-71.24, 42.38, 'Waltham'], [-74.0, 40.7, 'New York']], region: [-80, -66, 37, 46], title: 'MASSACHUSETTS, 1940s' }) },
  // 5.69 Percy Spencer, an engineer who never went past grammar school, is working on radar at Raytheon.
  { set: 'lab', at: 5.69, tr: ['zoom', .3], ...S.cam.push({ target: P0, d0: 5.4, d1: 3.4 }), cover: false },
  { set: 'lab', at: 7.71, ...S.cam.low({ target: [1.1, H, -1.6], yaw: 28, d: 7.8 }), cover: false },
  { set: 'lab', at: 9.21, ...S.cam.drone({ points: [[-7, 6, 6], [-4, 4, 5.4], [-2.2, 3, 5]], look: [.6, 1.2, -2] }), cover: false },
  // 10.60 He's standing next to a magnetron, the tube that powers radar.
  { at: 10.6, graphic: magnetron },
  { set: 'lab', at: 12.22, ...S.cam.side({ target: [-.6, H, -1.8], yaw: -40, d: 4.4 }), cover: false },
  // 13.79 Then he notices the candy bar in his pocket has melted.   (re-hook: THEN THIS…)
  { set: 'lab', at: 13.79, ...S.cam.crash({ target: [-.3, H + .05, -1.3], dir: [-.6, .1, 1], d0: 4.5, d1: 2.2 }), cover: false },
  { at: 15.46, graphic: candyBar },
  // 17.10 Most people would shrug. He gets curious.
  { set: 'lab', at: 17.1, tr: ['whip', .28], split: [{ set: 'lab', A: [[2.2, 1.6, 1.2], [2.2, 1.6, -1.8], 40] }, { set: 'lab', A: [[-.3, 1.6, 1.8], [-.3, 1.6, -1.3], 40] }] },
  { set: 'lab', at: 18.33, ...S.cam.dutch({ target: P0, yaw: -20, d: 3.4 }), cover: false },
  // 19.65 He aims the tube at an egg. It explodes.
  { set: 'lab', at: 19.65, ...S.cam.high({ target: [.4, 1.1, -2.4], yaw: -22, d: 6.2 }), cover: false },
  { set: 'lab', at: 21.31, ...S.cam.drone({ points: [[1.4, 3, 6.6], [1.2, 2.6, 6], [1, 2.4, 5.6]], look: [.9, 1.3, -1.6] }), shake: [21.4, .5, .06], cover: false },
  // 22.33 He realizes these waves can cook food.
  { set: 'lab', at: 22.33, ...S.cam.orbit({ target: P0, r: 7, from: -30, to: 10, fov: 50 }), cover: false },
  // 25.04 Raytheon patents it, and the first microwave oven goes on sale.
  { at: 25.04, graphic: S.INSERT.stamp({ text: 'PATENT 1945' }) },
  { set: 'showroom', at: 26.16, tr: ['scroll', .95, '1947', 'THE RADARANGE'], ...S.cam.drone({ points: [[-4, 5, 6], [-1.4, 3.8, 4.6], [0, 3, 4.8]], look: [.75, 1.3, -2.4] }), cover: false },
  // 28.23 Almost six feet tall, about 750 pounds.
  { set: 'showroom', at: 28.23, ...S.cam.low({ target: [.9, 1.2, -2.4], yaw: -12, d: 6.6 }), cover: false },
  { at: 29.64, graphic: S.G.counter({ title: 'THE FIRST MICROWAVE', from: 0, to: 750, dur: 1, suffix: ' LBS', label: 'the first microwave oven, 1947' }) },
  // 31.41 His reward for the patent? The same $2 bonus Raytheon gave every inventor on staff.
  { set: 'showroom', at: 31.41, tr: ['whip', .28], ...S.cam.crash({ target: [-.9, H + .05, -1.8], dir: [.1, .08, 1], d0: 4.4, d1: 2.2 }), cover: false },
  { at: 32.65, graphic: S.G.counter({ title: 'HIS REWARD', from: 0, to: 2, dur: .6, prefix: '$', label: 'the standard patent bonus' }) },
  { set: 'showroom', at: 34.35, ...S.cam.side({ target: [-.9, H, -1.8], yaw: 15, d: 4 }), cover: false },
  // 36.20 A melted snack, now in kitchens everywhere.
  { set: 'kitchen', at: 36.2, tr: ['page', .45], ...S.cam.push({ target: [.4, 1.4, -2], d0: 4.6, d1: 3 }), cover: false },
  { set: 'host', at: 37.28, tr: ['zoom', .3], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.8 }), cover: false },
  // 38.95 Every legend has a beginning.  → back to Percy, like the first shot
  { set: 'lab', at: 38.95, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088 - .3, H + .06 * 4.4 / 1.0088, -1.3 + 4.4 / 1.0088], P0, 40], B: [[.12 * 6.5 / 1.0088 - .3, H + .06 * 6.5 / 1.0088, -1.3 + 6.5 / 1.0088], P0, 40], speed: 1, cover: false },
];

export const tags = [['Raytheon.', 'Raytheon.', 'RAYTHEON', 'radar maker, Massachusetts']];
export const sfx = S => [
  ['melted', 'splat', .6], ['bar.', 'pop', .5], ['1940s,', 'paper', .5], ['radar', 'scratch', .4], ['magnetron,', 'subdrop', .6], ['notices', 'riser', .5],
  ['shrug.', 'boing', .5], ['curious.', 'sparkle', .6], ['egg.', 'tick', .6], ['explodes.', 'splat', .9], ['cook', 'ding', .7], ['patents', 'stamp', .8],
  ['sale.', 'register', .6], ['750', 'thud', .8], ['$2', 'coins', .6], ['staff.', 'stamp', .7], ['everywhere.', 'ding', .6], ['legend', 'chime', .5],
];
export const music = { era: 'jazz', moods: [[0, 'warm'], [13.8, 'tense'], [22.3, 'bright'], [31.4, 'calm']], hits: [21.38] };
