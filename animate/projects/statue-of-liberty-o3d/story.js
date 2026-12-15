// "She Wasn't Always Green" — 2.5D STICKMAN CARTOON (origin3d) remake of ../statue-of-liberty-vox, on its voice-over
// (tightened with tighten.py --speed 1.12). Everyday Origins, part 5.
// The statue shines like a new penny in New York Harbor; unveiled in 1886; 300 copper sheets as thin as two pennies;
// sea air; year by year the Blender statue turns from brown to green (colorAt); 1906, Congress wants to paint her;
// people are furious; "sacrilege"; plan dropped; the patina protects the copper; host; back to the brown statue.
// Blender props: liberty (its copper parts recoloured over time), sailing_ship, steamboat, flag_pole.
//
// Facts used on screen (checked, as in statue-of-liberty-vox): the statue was dedicated on 28 October 1886 in New York
// Harbor; her skin is about 300 copper sheets, 3/32 inch (about 2.4 mm) thick — about two pennies; sea air oxidised
// the copper from brown to green over the following decades; in 1906 Congress set aside money to paint her, there was
// public outcry (a newspaper called it "sacrilege") and the plan was dropped; the green patina protects the copper
// beneath (National Park Service).
export const meta = {
  title: "She Wasn't Always Green", slug: 'statue-of-liberty-o3d', voice: 'voice.mp3', duration: 36.0,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /green\.|penny\.|copper|pennies\.|sea|brown|paint|furious\.|sacrilege\.|dropped\.|protects|famous/i,
  hook: 'SHE WAS BROWN?', hookB: 'NOT ALWAYS GREEN',
  rehook: ['But', 'BUT THE SEA…'],
  pops: [['October', 'OCT 28, 1886', 1.4], ['1906,', '1906', 1.2]],
  fx: [['unveiled,', 'confetti', .8], ['furious.', 'shake', .4], ['dropped.', 'punch', .3]],
  light: [[15.41, 'sunburst', 2.3], [28.8, 'sunburst', 1.4]],
  waitFor: [13.14, 17.69, 'WATCH HER COLOR'],
  sources: [['October', 'National Park Service'], ['sacrilege.', 'National Park Service']],
  series: 'EVERYDAY ORIGINS', part: 5,
  cameo: { set: 'harbour', pos: [4.6, 0, -1.6], h: .6 },
  question: 'Would she look better brown or green?',
  description: 'When she was unveiled in 1886, the Statue of Liberty was the colour of a new penny. Sea air turned her green — and in 1906 people stopped Congress from painting her.',
  thumbText: 'SHE WAS BROWN', thumbAt: 1.2,
  palette: ['#2a1d1a', '#b8683a', '#e2b64a', '#f4ead0', '#4f9a86', '#3a5a8a'], paletteStrength: .16,
};

// her copper: a new penny until the sea air works on it (15.4 → 17.7 s), green after; back to new for the loop
const COPPER = '#b8683a', PATINA = '#5aa290';
const mixHex = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const skin = t => t < 15.41 || t > 34.1 ? COPPER : mixHex(COPPER, PATINA, Math.min(1, (t - 15.41) / 2.3));

// ---- the cast ----
const KID = { jacket: '#3a5a8a', inner: '#f4d04a', hat: 'cap', hatColor: '#8e2a30', small: true, skin: '#f0c8a0' };
const SENATOR = i => ({ jacket: ['#2a2a3a', '#3a3a2a', '#2a3a3a'][i % 3], inner: '#f4f0e6', tie: '#8e2a30', mustache: i !== 1, hat: i === 2 ? 'tophat' : undefined, hair: ['#e8e8e8', '#5a3a22', '#8a8a8a'][i % 3], skin: ['#e2b48a', '#f0c8a0', '#d8a878'][i % 3], face: ['wide', 'long', ''][i % 3] });

// ---- 2D pictures ----
const pennies = (g, w, h, u) => {   // 300 sheets, each as thin as two pennies
  g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .4);
  for (let i = 0; i < 2; i++) { g.save(); g.translate(w / 2, h * (.42 - i * .045)); g.scale(k, k); g.fillStyle = '#b8683a'; g.strokeStyle = '#17110f'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, h * .02, w * .26, w * .08, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#d88a52'; g.beginPath(); g.ellipse(0, 0, w * .26, w * .08, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#17110f'; g.textAlign = 'center'; g.font = `${h * .036}px "Archivo Black"`; g.fillText('HER COPPER SKIN', w / 2, h * .2);
  if (u > .5) { g.fillStyle = '#b8683a'; g.font = `${h * .06}px "Archivo Black"`; g.fillText('= 2 PENNIES', w / 2, h * .56); g.fillStyle = '#5a4a3a'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('about 2.4 mm thick', w / 2, h * .61); }
};
const patina = (g, w, h, u) => {   // the green layer protects the copper under it
  g.fillStyle = '#2a5a6a'; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .5), y = h * .5;
  g.fillStyle = '#b8683a'; g.fillRect(w * .12, y, w * .76, h * .12); g.fillStyle = '#5aa290'; g.fillRect(w * .12, y - h * .05 * k, w * .76, h * .05 * k);
  g.strokeStyle = '#17110f'; g.lineWidth = 6; g.strokeRect(w * .12, y - h * .05 * k, w * .76, h * .17 * (k > 0 ? 1 : 0) + h * .05 * k - h * .05);
  for (let i = 0; i < 5; i++) { const x = w * (.2 + i * .15), d = ((u * 1.2 + i * .2) % 1); g.fillStyle = `rgba(180,220,255,${.8 * (1 - d)})`; g.beginPath(); g.arc(x, y - h * (.28 - d * .2), h * .012, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .028}px "Archivo Black"`; g.fillText('SEA AIR', w / 2, h * .2);
  g.fillStyle = '#5aa290'; g.fillText('PATINA', w / 2, y - h * .08); g.fillStyle = '#f4ead0'; g.fillText('COPPER', w / 2, y + h * .075);
  if (u > .7) { g.fillStyle = '#f4ead0'; g.font = `${h * .032}px "Archivo Black"`; g.fillText('A SHIELD, NOT DAMAGE', w / 2, h * .36); }
};

// ---- the places ----
export const sets = {
  harbour: (W, S) => W.outdoor({ sky: 'day', ground: 'stone', town: 'old', townRadius: [30, 46], water: { size: [140, 60], pos: [0, .02, -34] }, birds: true,
    props: [['model', [0, 0, -30], { name: 'liberty', scale: 1.6, rot: .4, colorAt: skin }], ['model', [-16, .2, -22], { name: 'sailing_ship', scale: .5, rot: 1.2 }], ['model', [17, .2, -26], { name: 'steamboat', scale: .5, rot: -.8 }],
      ['model', [-4.6, 0, -2.6], { name: 'flag_pole', scale: .7 }], ['barrel', [-2.4, 0, -1.2]], ['crate', [2.6, 0, -1.6]], ['fence', [-3, 0, -4]]],
    crowds: [{ center: [0, 0, -3.6], n: 14, spread: [10, 2], era: '1860s', exprs: ['starstruck', 'happy', 'laugh', 'happy'], cheer: [[7.3, 9]] }],
    people: [{ who: KID, pos: [.6, 0, -.6], h: 1.7, act: t => ({ expr: t < 1.9 ? 'starstruck' : t < 4.5 ? 'shock' : t > 15.4 && t < 18 ? 'shock' : 'happy', arm: t < 4.5 || (t > 15.4 && t < 18) ? 'point' : 'cheer', react: [[1.8, 'doubletake'], [17.7, 'jump']] }) }] }),
  congress: (W, S) => W.room({ w: 14, d: 10, h: 6, wallTex: 'marble', wall: '#ece6dc', floor: 'carpet', floorOpts: { color: '#2f4a6a' }, window: 'day', lamp: true,
    props: [['column', [-4.8, 0, -4.4], { h: 5.6 }], ['column', [4.8, 0, -4.4], { h: 5.6 }], ['counter', [0, 0, -3.2], { w: 4 }], ['barrel', [2.6, 0, -1.6]], ['frame', [0, 3.8, -4.9], { w: 1.8, h: .7, draw: (x, w, h) => { x.fillStyle = '#2f4a6a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4ead0'; x.textAlign = 'center'; x.font = `${h * .34}px "Archivo Black"`; x.fillText('CONGRESS', w / 2, h * .64); } }]],
    people: [0, 1, 2].map(i => ({ who: SENATOR(i), pos: [-2 + i * 2, 0, -1.6 - (i % 2) * .7], h: 2.4, talk: i === 1, act: t => ({ expr: t < 22.6 ? 'smug' : 'shock', arm: i === 1 ? (t < 22.6 ? 'present' : 'cover') : 'hips', hold: i === 0 ? 'PAINT' : undefined, react: [[22.7, 'doubletake']] }) })) }),
  street: (W, S) => LIB_STREET(W),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['model', [2.4, 0, -3.2], { name: 'liberty', scale: .26, rot: -.4, colorAt: () => PATINA }], ['desk', [2.4, 0, -2.4]]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 34 ? 'smug' : 'wink', arm: t > 31.9 && t < 33 ? 'point' : 'hips' }) }] }),
};
function LIB_STREET(W) {   // 1906: an angry crowd in town
  return W.outdoor({ sky: 'golden', ground: 'cobble', town: '1860s', townRadius: [16, 30], townLife: false,
    crowds: [{ center: [0, 0, -3], n: 18, spread: [9, 3], era: '1860s', exprs: ['furious', 'angry', 'furious', 'disgust'] }],
    props: [['sign', [-2, 0, -1.2], { text: 'DON’T PAINT HER!' }], ['sign', [2.4, 0, -1.6], { text: 'HANDS OFF!' }]] });
}

const LADY = [0, 12, -30];
export const shots = S => [
  // 0.00 The Statue of Liberty wasn't always green. She used to look like a shiny new penny.
  { set: 'harbour', at: 0, ...S.cam.crash({ target: [0, 16, -30], dir: [.25, .02, 1], d0: 22, d1: 10, fov: 40 }), cover: false },
  { set: 'harbour', at: 1.74, ...S.cam.low({ target: [.6, 1.1, -.6], yaw: -25, d: 3.4 }), cover: false },
  { set: 'harbour', at: 2.96, ...S.cam.macro({ target: [1.4, 19.5, -30], yaw: 30, d: 12 }), cover: false },
  // 4.57 October 1886, New York Harbor.
  { set: 'harbour', at: 4.57, tr: ['scroll', .95, '1886', 'NEW YORK HARBOR'], ...S.cam.drone({ points: [[-30, 30, 20], [-14, 20, 4], [-4, 14, -8]], look: LADY, fov: 50 }), cover: false },
  // 7.32 Lady Liberty is unveiled, covered in about 300 thin copper sheets, roughly as thick as two pennies.
  { set: 'harbour', at: 7.32, tr: ['whip', .28], ...S.cam.high({ target: [0, 1.4, -3.4], yaw: 0, d: 9 }), cover: false },
  { at: 9.29, graphic: S.G.counter({ title: 'HER SKIN', from: 0, to: 300, dur: 1.1, label: 'thin copper sheets' }) },
  { at: 11.68, graphic: pennies },
  // 13.14 But copper changes in the sea air. Year by year, she turns from brown to green.   (re-hook)
  { set: 'harbour', at: 13.14, tr: ['zoom', .3], ...S.cam.orbit({ target: [0, 12, -30], r: 26, from: -40, to: -10, fov: 46 }), cover: false },
  { set: 'harbour', at: 15.41, ...S.cam.push({ target: [0, 15, -30], dir: [.2, .1, 1], d0: 22, d1: 12, fov: 42 }), cover: false },
  { set: 'harbour', at: 17.01, ...S.cam.low({ target: [.6, 1.1, -.6], yaw: 20, d: 3.4 }), cover: false },
  // 18.25 In 1906, Congress sets aside money to paint her and make her look new again.
  { set: 'congress', at: 18.25, tr: ['zoom', .3], ...S.cam.push({ target: [0, 1.5, -2], d0: 6.4, d1: 4.4 }), cover: false },
  { set: 'congress', at: 20.51, ...S.cam.crash({ target: [-2, 1.55, -1.6], dir: [.1, .08, 1], d0: 4, d1: 2.2 }), cover: false },
  // 22.61 People are furious. One newspaper calls it sacrilege.
  { set: 'street', at: 22.61, tr: ['whip', .28], ...S.cam.low({ target: [0, 1.5, -3], yaw: 10, d: 6 }), cover: false },
  { at: 23.83, graphic: S.INSERT.newspaper({ paper: 'THE NEW YORK PRESS', text: 'SACRILEGE!' }) },
  // 25.67 The plan is dropped.
  { at: 25.67, graphic: S.INSERT.stamp({ text: 'PLAN DROPPED' }) },
  // 26.66 And it's a good thing. That green layer, called a patina, actually protects the copper underneath.
  { set: 'harbour', at: 26.66, tr: ['zoom', .3], ...S.cam.drone({ points: [[14, 18, -12], [8, 16, -17], [4, 15, -21]], look: [0, 14, -30], fov: 46 }), cover: false },
  { at: 28.62, graphic: patina },
  // 31.61 A flaw that became her famous color.
  { set: 'host', at: 31.61, tr: ['page', .45], ...S.cam.push({ target: [0, 1.5, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 33.15, ...S.cam.side({ target: [1.2, 1.4, -1.6], yaw: 0, d: 5 }), cover: false },
  // 34.19 Every legend has a beginning.  → back to the shiny statue, like the first shot
  { set: 'harbour', at: 34.19, tr: ['dissolve', .3], A: [[.25 * 10 / 1.0312, 16 + .02 * 10 / 1.0312, -30 + 10 / 1.0312], [0, 16, -30], 40], B: [[.25 * 22 / 1.0312, 16 + .02 * 22 / 1.0312, -30 + 22 / 1.0312], [0, 16, -30], 40], speed: 1, cover: false },
];

export const tags = [[18.25, 20.4, 'CONGRESS', 'Washington, 1906']];
export const sfx = S => [
  ['green.', 'gong', .6], ['penny.', 'sparkle', .7], ['1886,', 'paper', .5], ['Harbor.', 'shipbell', .6], ['unveiled,', 'cheer', .7], ['300', 'tick', .5], ['pennies.', 'coins', .6],
  ['sea', 'shipbell', .5, 2], [17.69, 'chime', .6], ['1906,', 'paper', .5], ['paint', 'pour', .5], ['furious.', 'crowd', .7], ['sacrilege.', 'hit', .7], ['dropped.', 'stamp', .8],
  ['protects', 'sparkle', .6], ['color.', 'hit', .6], ['legend', 'chime', .5],
];
export const music = { era: 'orchestral', moods: [[0, 'warm'], [13.1, 'calm'], [18.2, 'tense'], [26.6, 'bright']], hits: [17.69] };
