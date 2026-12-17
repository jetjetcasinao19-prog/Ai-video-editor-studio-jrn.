// SAMPLE for review (round 3, Dec 17 2026): mickey-mouse-viral-o3d with no host (owner's rule: no main character in new
// videos; a young fan at home closes it) and a gentler New York crash zoom so no face is cut. Delete it if you don't keep it.
// "Mickey Was Plan B" — 2.5D STICKMAN CARTOON (origin3d) remake of ../mickey-mouse-vox, on its voice-over
// (tightened with tighten.py --speed 1.12). Everyday Origins, part 2.
// Walt at his drawing desk; the hit rabbit cartoon (a title card, the character is never drawn); New York: a contract
// stamped UNIVERSAL and his animators walking out; the train home; Ub Iwerks sketching a generic mouse in pencil; a
// cartoon with sound; the Colony Theatre, the screen shows a paddle wheel and music notes; 2024 public domain; a young fan at home.
// Mickey himself is NEVER drawn (owner's rule) — we see the sketch of a plain mouse, the theatre and the crowd.
// Blender props: projector, film_reel, steamboat.
//
// Facts used on screen (checked, as in mickey-mouse-vox): Oswald the Lucky Rabbit (1927) was made by Disney for
// Universal, which held the rights; in February 1928 in New York, distributor Charles Mintz kept Oswald and hired away
// most of Disney's animators; Ub Iwerks stayed and designed the new mouse; Steamboat Willie, with synchronised sound,
// opened at the Colony Theatre, New York, on 18 November 1928; that version entered the US public domain on
// 1 January 2024 (Walt Disney Family Museum; Library of Congress; Duke Center for the Study of the Public Domain).
export const meta = {
  // viral crew pass sample (Dec 2026): cartoon voice style, bouncier acting, bigger camera moves, quicker cuts
  energy: 1.4,
  title: 'Mickey Was Plan B', slug: 'mickey-mouse-r3-o3d', voice: 'voice.mp3', duration: 36.9,
  pace: 1.2, pulse: .025, punch: .1, camSpeed: 1.9, master: true,
  hot: /lost|star\.|oswald|universal|leaving|mouse\.|sound\.|whistles|loves|public|famous/i,
  hook: 'HE LOST HIS STAR', hookB: 'MICKEY WAS PLAN B',
  rehook: ['With', 'PLAN B…'],
  pops: [['1928.', '1928', 1.2], ['November', 'NOV 18, 1928', 1.4], ['2024,', '2024', 1.2]],
  freeze: [[16.2, 'UB IWERKS', 'Walt’s animator', 1.0]],
  fx: [['leaving', 'shake', .4], ['whistles.', 'punch', .3], ['domain.', 'stamp:FREE TO USE', .5]],
  light: [[23.7, 'flicker', 4.2], [29.52, 'sunburst', 1.4]],
  waitFor: [18.4, 22.1, 'THE FIRST SHOW'],
  sources: [['Universal', 'Walt Disney Family Museum'], ['Steamboat', 'Library of Congress'], ['public', 'Duke Center for the Public Domain']],
  series: 'EVERYDAY ORIGINS', part: 2,
  cameo: { set: 'studio', pos: [-4.6, 0, -3.4], h: .6 },
  question: 'Would Mickey exist if Walt had kept his rabbit?',
  description: 'In 1928 Walt Disney lost his hit cartoon rabbit and most of his animators. On the train home he needed a new star — and with Ub Iwerks, he drew a mouse.',
  thumbText: 'HE LOST HIS STAR', thumbAt: 2.2,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a5a8a', '#5a4a3a'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const WALT = { jacket: '#5a4a3a', inner: '#f4f0e6', tie: '#8e2a30', mustache: true, hair: '#3a2a20', skin: '#f0c8a0', face: 'long' };
const UB = { jacket: '#3a4a5a', inner: '#e4dad0', glasses: true, hair: '#8a6a3a', skin: '#f0c8a0' };
const BOSS = { jacket: '#2a2a3a', inner: '#f4f0e6', tie: '#c8a232', hat: 'bowler', hatColor: '#1d1816', face: 'wide', skin: '#e8b890', mustache: true };
const ANIM = i => ({ jacket: ['#6a4a3a', '#3a5a4a', '#5a3a5a'][i], inner: '#e4dad0', hat: i === 1 ? 'cap' : 'bowler', hatColor: '#3a2a20', skin: ['#f0c8a0', '#e2b48a', '#d8a878'][i] });

// ---- 2D pictures ----
const PAPER = '#f2ead8', INKC = '#17110f';
const hitCard = (g, w, h, u) => {   // the 1927 hit, as a title card (the rabbit is not drawn)
  g.fillStyle = '#1d1816'; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .3);
  g.save(); g.translate(w / 2, h * .45); g.scale(.8 + .2 * k, .8 + .2 * k); g.fillStyle = '#efe6d0'; g.strokeStyle = INKC; g.lineWidth = 10;
  g.beginPath(); g.roundRect(-w * .4, -h * .2, w * .8, h * .4, 30); g.fill(); g.stroke(); g.lineWidth = 4; g.strokeRect(-w * .36, -h * .18, w * .72, h * .36);
  g.fillStyle = INKC; g.textAlign = 'center'; g.font = `${h * .02}px "Archivo Black"`; g.fillText('A UNIVERSAL CARTOON · 1927', 0, -h * .11);
  g.font = `italic ${h * .06}px Georgia, serif`; g.fillText('Oswald', 0, -h * .02); g.font = `${h * .03}px Georgia, serif`; g.fillText('the Lucky Rabbit', 0, h * .04);
  if (u > .5) { g.fillStyle = '#8e2a30'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('★ HIT ★', 0, h * .12); }
  g.restore(); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.04 + (i % 3) * .02})`; g.fillRect((i * 97 + u * 900) % w, 0, 2, h); }   // old-film scratches
};
const contract = (g, w, h, u) => {   // the rights belong to Universal
  g.fillStyle = '#4a3a2e'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .47); g.rotate(-.03);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w * .38 + 14, -h * .3 + 18, w * .76, h * .6); g.fillStyle = PAPER; g.strokeStyle = INKC; g.lineWidth = 8; g.fillRect(-w * .38, -h * .3, w * .76, h * .6); g.strokeRect(-w * .38, -h * .3, w * .76, h * .6);
  g.fillStyle = INKC; g.textAlign = 'center'; g.font = `${h * .032}px "Archivo Black"`; g.fillText('AGREEMENT', 0, -h * .22);
  g.font = `${h * .022}px Georgia, serif`; ['The character "Oswald the', 'Lucky Rabbit" and all rights', 'are the property of', 'UNIVERSAL PICTURES.'].forEach((l, i) => g.fillText(l, 0, -h * .13 + i * h * .045));
  g.fillStyle = 'rgba(30,30,30,.25)'; for (let i = 0; i < 5; i++) g.fillRect(-w * .3, h * .08 + i * h * .03, w * (i % 2 ? .45 : .6), h * .01);
  if (u > .45) { const k = Math.max(1, 2.2 - (u - .45) / .15 * 1.2); g.save(); g.translate(w * .12, h * .2); g.rotate(-.2); g.scale(k, k); g.strokeStyle = '#b5232f'; g.lineWidth = 9; g.font = `${h * .045}px "Archivo Black"`; const s = 'NOT YOURS'; const tw = g.measureText(s).width; g.strokeRect(-tw / 2 - 20, -h * .04, tw + 40, h * .08); g.fillStyle = '#b5232f'; g.fillText(s, 0, h * .016); g.restore(); }
  g.restore();
};
const mouseSketch = (g, w, h, u) => {   // Ub's pencil sketch of a plain mouse (side view: pointed snout, small ears, long tail)
  g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,90,110,.25)'; g.lineWidth = 2; for (let y = h * .1; y < h; y += h * .035) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const k = Math.min(1, u / 1.1), cx = w * .52, cy = h * .5, s = w * .15;
  g.save(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  const parts = [
    () => { g.beginPath(); g.ellipse(cx, cy, s * 1.1, s * .62, 0, 0, Math.PI * 2); g.stroke(); },                                          // body
    () => { g.beginPath(); g.moveTo(cx + s * .9, cy - s * .35); g.quadraticCurveTo(cx + s * 1.6, cy - s * .55, cx + s * 2.05, cy - s * .05); g.quadraticCurveTo(cx + s * 1.5, cy + s * .25, cx + s * 1.0, cy + s * .2); g.stroke(); },   // head + snout
    () => { g.beginPath(); g.ellipse(cx + s * 1.2, cy - s * .6, s * .22, s * .3, -.3, 0, Math.PI * 2); g.stroke(); },                          // small ear
    () => { g.beginPath(); g.arc(cx + s * 1.55, cy - s * .2, s * .06, 0, Math.PI * 2); g.fillStyle = '#2a2a2a'; g.fill(); for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx + s * 1.95, cy - s * .02); g.lineTo(cx + s * 2.4, cy - s * .02 + d * s * .14); g.stroke(); } },   // eye + whiskers
    () => { g.beginPath(); g.moveTo(cx - s * 1.05, cy + s * .1); g.bezierCurveTo(cx - s * 1.9, cy + s * .2, cx - s * 1.8, cy - s * .9, cx - s * 2.4, cy - s * .7); g.stroke(); },   // tail
    () => { for (const x of [-.5, .5]) { g.beginPath(); g.moveTo(cx + s * x, cy + s * .55); g.lineTo(cx + s * x + s * .12, cy + s * .85); g.stroke(); } },   // feet
  ];
  parts.slice(0, Math.ceil(k * parts.length)).forEach(f => f()); g.restore();
  if (u > 1.2) { g.save(); g.translate(w * .5, h * .78); g.rotate(-.05); g.fillStyle = '#2a2a2a'; g.textAlign = 'center'; g.font = `${h * .03}px "Caveat", cursive`; g.fillText('new star?', 0, 0); g.restore(); }
};
const soundCard = (g, w, h, u) => {   // a cartoon with SOUND
  g.fillStyle = '#c8402e'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .44);
  const k = Math.min(1, u / .3); g.scale(k, k); g.fillStyle = '#e2b64a'; g.strokeStyle = INKC; g.lineWidth = 10;
  for (let i = 0; i < 3; i++) { g.globalAlpha = Math.max(0, 1 - ((u * 1.5 + i / 3) % 1)); g.beginPath(); g.arc(0, 0, w * (.12 + ((u * 1.5 + i / 3) % 1) * .3), -.6, .6); g.stroke(); } g.globalAlpha = 1;
  g.beginPath(); g.moveTo(-w * .22, -w * .06); g.lineTo(-w * .12, -w * .06); g.lineTo(-w * .02, -w * .14); g.lineTo(-w * .02, w * .14); g.lineTo(-w * .12, w * .06); g.lineTo(-w * .22, w * .06); g.closePath(); g.fill(); g.stroke();
  g.restore(); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('A CARTOON', w / 2, h * .66); g.fillStyle = '#ffd84a'; g.fillText('WITH SOUND', w / 2, h * .72);
};
const filmScreen = (x, w, h, t) => {   // what the Colony Theatre screen shows: a black-and-white paddle wheel turning, music notes
  x.fillStyle = '#d8d4cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4a4a'; x.fillRect(0, h * .72, w, h * .28);
  x.save(); x.translate(w * .5, h * .58); x.rotate(t * 2.4); x.strokeStyle = '#1d1d1d'; x.lineWidth = w * .015;
  x.beginPath(); x.arc(0, 0, h * .3, 0, Math.PI * 2); x.stroke(); for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(i * Math.PI / 4) * h * .3, Math.sin(i * Math.PI / 4) * h * .3); x.stroke(); } x.restore();
  x.fillStyle = '#1d1d1d'; x.font = `${h * .16}px serif`; for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; x.globalAlpha = 1 - ph; x.fillText('♪', w * (.18 + i * .25), h * (.4 - ph * .3)); } x.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect((i * 53 + t * 400) % w, 0, 1.5, h); }
};

// ---- the places ----
const DESKS = [['desk', [-2.2, 0, -2.6]], ['desk', [2.2, 0, -2.6]], ['easel', [3.8, 0, -1.6]], ['shelf', [-4.6, 0, -3.8]], ['chair', [-2.2, 0, -1.6]]];
export const sets = {
  studio: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#c9a77a', floor: 'planks', window: 'day', lamp: true,
    props: [...DESKS, ['model', [-1.6, .98, -2.7], { name: 'film_reel', scale: .9, rot: .4 }], ['model', [3, 0, -3.4], { name: 'projector', scale: 1.1, rot: -.6 }],
      ['frame', [0, 2.7, -4.3], { w: 1.4, h: 1.0, draw: (x, w, h) => hitCard(x, w, h, 2) }]],
    people: [
      { who: WALT, pos: [-.4, 0, -1.4], h: 2.4, talk: true, act: t => t < 4 ? { expr: t < 2 ? 'proud' : 'sad', arm: t < 2 ? 'present' : 'droop', react: [[2.1, 'doubletake']] }
        : t < 15 ? { expr: 'smile', arm: 'point' } : t < 18.4 ? { expr: 'think', arm: 'chin' } : t < 22 ? { expr: 'starstruck', arm: 'up', react: [[18.6, 'jump']] } : { expr: t > 35 ? 'proud' : 'smile', arm: t > 35 ? 'present' : 'hips' } },
      { who: UB, pos: [1.6, 0, -2.0], h: 2.3, act: t => ({ expr: t > 15 && t < 18.4 ? 'determined' : 'smile', hold: 'pen', arm: t > 15 && t < 18.4 ? 'paint' : 'hang', react: [[17.85, 'hop']] }) },
    ] }),
  newyork: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#3a4a3a', wall2: 'rgba(255,255,255,.05)', floor: 'carpet', floorOpts: { color: '#6a2a2a' }, window: 'city', lamp: true,
    props: [['officedesk', [.6, 0, -2.4]], ['cabinet', [-3.6, 0, -3.6]], ['phone', [1.2, 1.06, -2.4]], ['frame', [-1.6, 2.6, -4.3], { w: 1.2, h: .9, draw: (x, w, h) => hitCard(x, w, h, 2) }]],
    people: [
      { who: BOSS, pos: [.8, 0, -3.0], h: 2.4, talk: true, act: t => ({ expr: t < 10.8 ? 'smug' : 'grin', arm: t < 10.8 ? 'point' : 'hips' }) },
      { who: WALT, pos: [-1.2, 0, -1.2], h: 2.4, act: t => ({ expr: t < 9.7 ? 'worried' : t < 10.8 ? 'shock' : 'cry', arm: t < 10.8 ? 'hang' : 'facepalm', react: [[9.75, 'doubletake']] }) },
      ...[0, 1, 2].map(i => ({ who: ANIM(i), pos: [-3.2 + i * 1.1, 0, -3.2], h: 2.3, act: t => { const k = Math.min(1, Math.max(0, (t - 10.9 - i * .25) / 1.7)); return { hide: t < 10.7 || t >= 12.1,   // gone once the camera crashes in on Walt (a half-cut face at the frame edge)
 x: -3.2 + i * 1.1 + 2.4 * k, z: -3.2 - i * .3, flip: false, walk: k > 0 && k < 1 ? 2.2 : 0, expr: 'smug', arm: i === 1 ? 'wave' : 'hang' }; } })),
    ] }),
  train: (W, S) => W.room({ w: 7, d: 5, h: 3.6, wallTex: 'wood', wall: '#7a4a2a', floor: 'planks', window: 'day', windowAt: [0, 2],
    props: [['sofa', [0, 0, -1.6], { color: 0x3a5a3a }], ['candle', [2, 1.2, -2.2]]],
    people: [{ who: WALT, pos: [0, 0, -1.0], h: 2.4, act: t => ({ expr: t < 14.5 ? 'sad' : 'think', arm: t < 14.5 ? 'droop' : 'chin', pose: 'sit', bubble: t > 13.6 && t < 15 ? { text: 'A new star…', kind: 'think' } : null }) }] }),
  theater: (W, S) => W.room({ w: 14, d: 12, h: 7, wallTex: 'stripes', wall: '#6a1a22', floor: 'carpet', floorOpts: { color: '#7a2a24' }, dark: 0x3a2018, lamp: true,
    props: [['screen', [0, 3.4, -5.4], { w: 6.4, h: 3.6, draw: filmScreen }], ['model', [0, 0, 4.4], { name: 'projector', scale: 1.4, rot: Math.PI }]],
    crowds: [{ center: [0, 0, -.6], n: 16, spread: [9, 3], era: '1930s', h: 2.2, exprs: ['laugh', 'starstruck', 'grin', 'happy', 'laugh'] }],
    people: [{ who: WALT, pos: [3.6, 0, -2.2], h: 2.4, act: t => ({ expr: t < 26.8 ? 'nervous' : 'starstruck', arm: t < 26.8 ? 'hang' : 'cheer', react: [[26.9, 'jump']] }) }] }),
  river: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', town: null, mountains: true, water: { size: [80, 30], pos: [0, 0, -12], color: 0x3a6a8a },
    props: [['model', [0, .1, -12], { name: 'steamboat', scale: .55, rot: .3 }], ['tree', [-6, 0, -3]], ['bush', [4, 0, -2]]] }),
  fan: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [-2.4, 0, -2.6], { name: 'projector', scale: 1.1, rot: .6 }], ['model', [2.4, .98, -2.6], { name: 'film_reel', scale: .9, rot: -.5 }], ['desk', [2.4, 0, -2.6]]],
    people: [{ who: 'kid', pos: [0, 0, -.6], h: 2.4, act: t => ({ expr: t < 34.5 ? 'starstruck' : 'grin', arm: t > 31.9 && t < 33 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, WALT0 = [-.4, H, -1.4];
export const shots = S => [
  // 0.00 Mickey Mouse was born because Walt Disney lost his biggest star.
  { set: 'studio', at: 0, ...S.cam.crash({ target: WALT0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'studio', at: 1.44, ...S.cam.low({ target: WALT0, yaw: 25, d: 3.6 }), cover: false },
  { set: 'studio', at: 2.6, ...S.cam.macro({ target: [-.4, 1.95, -1.4], yaw: -10, d: 3 }), cover: false },
  // 3.96 1928. Walt Disney has a hit cartoon, Oswald the Lucky Rabbit.
  { set: 'studio', at: 3.96, tr: ['zoom', .3], ...S.cam.drone({ points: [[-7, 7, 9], [-2.6, 4, 5.4], [.4, 2.6, 3.8]], look: [.4, 1.3, -2] }), cover: false },
  { at: 5.9, graphic: hitCard },
  { set: 'studio', at: 7.09, ...S.cam.side({ target: [.6, H, -1.8], yaw: 0, d: 5.6 }), cover: false },
  // 8.12 In New York, he learns Universal owns Oswald,
  { set: 'newyork', at: 8.12, tr: ['scroll', .95, 'FEB 1928', 'NEW YORK'], ...S.cam.push({ target: [.8, H, -3], d0: 6, d1: 4.2 }), cover: false },
  { at: 9.6, graphic: contract },
  // 10.84 and most of his animators are leaving him.
  { set: 'newyork', at: 10.84, tr: ['whip', .28], A: [[-.4, 6, 6], [-.6, 1.2, -2.6], 56], B: [[-.4, 4.4, 9], [-.6, 1.2, -2.6], 56], speed: 1.4, cover: false },
  { set: 'newyork', at: 12.1, ...S.cam.crash({ target: [-1.2, H + .05, -1.2], dir: [-.7, .08, .7], d0: 4.6, d1: 2.5 }), cover: false },
  // 12.72 On the train home, he needs a new star.
  { set: 'train', at: 12.72, tr: ['zoom', .3], ...S.cam.push({ target: [0, 1.2, -1], d0: 4, d1: 2.8 }), cover: false },
  { set: 'train', at: 14.05, ...S.cam.high({ target: [0, 1.2, -1], yaw: 35, d: 3.6 }), cover: false },
  // 15.11 With his loyal animator Ub Iwerks, he creates a mouse.  (re-hook: PLAN B…)
  { set: 'studio', at: 15.11, tr: ['whip', .28], ...S.cam.orbit({ target: [1, H, -2], r: 5.6, from: 30, to: -10, fov: 44 }), cover: false },
  { at: 16.9, graphic: mouseSketch },
  // 18.43 Then Walt tries something new, a cartoon with sound.
  { set: 'studio', at: 18.43, tr: ['zoom', .3], ...S.cam.crash({ target: WALT0, dir: [-.15, .1, 1], d0: 6, d1: 2.8 }), cover: false },
  { at: 20.3, graphic: soundCard },
  // 22.10 November 1928. Steamboat Willie opens in New York.
  { set: 'theater', at: 22.1, tr: ['scroll', .95, 'NOV 18, 1928', 'COLONY THEATRE'], ...S.cam.drone({ points: [[0, 5, 9], [0, 4, 6], [0, 3.2, 3.5]], look: [0, 2.6, -5] }), cover: false },
  { set: 'river', at: 23.71, tr: ['dissolve', .25], ...S.cam.drone({ points: [[8, 4, 6], [4, 3, 2], [1, 2.4, -2]], look: [0, 1.4, -12] }), cover: false },
  { set: 'theater', at: 24.84, tr: ['whip', .28], ...S.cam.high({ target: [0, 2.4, -5.2], yaw: 0, d: 8 }), cover: false },
  // 25.88 Mickey whistles. The crowd loves it.
  { set: 'theater', at: 25.88, A: [[0, 3.6, 0], [0, 3.4, -5.4], 56], B: [[0, 3.5, -1], [0, 3.4, -5.4], 52], speed: 1, cover: false },
  { set: 'theater', at: 26.78, tr: ['whip', .28], A: [[-1.6, 3.2, -5], [0, 1.2, .4], 62], B: [[1.6, 3.2, -4.9], [0, 1.2, .4], 60], speed: 1, cover: false },
  // 28.12 And in 2024, that very first Mickey entered the public domain.
  { at: 28.12, graphic: S.G.counter({ title: 'THE FIRST MICKEY', from: 1928, to: 2024, dur: 1.0, year: true, label: 'PUBLIC DOMAIN · JAN 1, 2024' }) },
  { set: 'studio', at: 29.7, tr: ['whip', .28], ...S.cam.macro({ target: [-1.6, 1.1, -2.7], yaw: 25, d: 2.8 }), cover: false },
  { at: 30.9, graphic: S.INSERT.stamp({ text: 'PUBLIC DOMAIN' }) },
  // 31.88 A lost rabbit gave the world its most famous mouse.
  { set: 'fan', at: 31.88, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'fan', at: 33.6, ...S.cam.spin({ target: [0, H, -.6], yaw: 0, d: 4.6 }), cover: false },
  // 35.13 Every legend has a beginning.  → back to Walt, like the first shot
  { set: 'studio', at: 35.13, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088 - .4, H + .06 * 4.4 / 1.0088, -1.4 + 4.4 / 1.0088], WALT0, 40], B: [[.12 * 6.5 / 1.0088 - .4, H + .06 * 6.5 / 1.0088, -1.4 + 6.5 / 1.0088], WALT0, 40], speed: 1, cover: false },
];

export const tags = [['Walt', 'star.', 'WALT DISNEY', '1928, Los Angeles'], [9.2, 10.8, 'UNIVERSAL', 'owned the rabbit']];
export const sfx = S => [
  [2.12, 'impact', .7], ['star.', 'subdrop', .6], ['hit', 'pop', .6], ['Universal', 'gong', .6], ['leaving', 'whoosh', .6], ['train', 'whistle', .7],
  ['creates', 'tick', .5], [17.84, 'chime', .6], ['sound.', 'swell', .5], ['Steamboat', 'whistle', .8], ['whistles.', 'whistle', .9], ['loves', 'cheer', .8],
  ['public', 'stamp', .8], ['famous', 'hit', .6], ['legend', 'chime', .5],
];
export const music = { era: 'jazz', moods: [[0, 'warm'], [8.1, 'tense'], [15.1, 'calm'], [22.1, 'bright']], hits: [25.88] };
