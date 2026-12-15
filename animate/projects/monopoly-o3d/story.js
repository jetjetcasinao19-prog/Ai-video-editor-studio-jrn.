// "The Stolen Board Game" — 2.5D STICKMAN CARTOON (origin3d) remake of ../monopoly-vox, on its voice-over (tightened
// with tighten.py --speed 1.12). Everyday Origins, part 4.
// Lizzie Magie at her table with her game; the 1904 patent; players buying, renting, going broke; homemade copies;
// Atlantic City streets; Charles Darrow selling a version to Parker Brothers; royalties; $500 for Lizzie; the court
// fight in the 1970s; host. Real people are drawn as generic figures. The game is the generic Blender board game —
// never the real Monopoly board, its mascot or its logo. Blender props: board_game, car_1920s.
//
// Facts used on screen (checked, as in monopoly-vox): Elizabeth "Lizzie" Magie was granted US patent 748,626 for The
// Landlord's Game on 5 January 1904, to show the harm of land monopolies; players made homemade copies for decades,
// and Atlantic City players added local street names; in 1935 Charles Darrow sold his version to Parker Brothers, was
// credited as inventor and became a millionaire from royalties; Parker Brothers bought Magie's patent for $500; the
// story came out in the 1970s during the "Anti-Monopoly" trademark case (Mary Pilon, The Monopolists; Smithsonian).
export const meta = {
  title: 'The Stolen Board Game', slug: 'monopoly-o3d', voice: 'voice.mp3', duration: 39.0,
  pace: 1.2, pulse: .03, punch: .12, camSpeed: 2.1, master: true,
  hot: /unfair|monopolies|patents|broke\.|homemade|credited|millionaire|\$500|truth|court/i,
  hook: 'IT WAS A WARNING', hookB: 'A WOMAN INVENTED THIS',
  rehook: ['Then,', 'THEN A MAN…'],
  pops: [['1904.', '1904', 1.2], ['1930s,', '1935', 1.2], ['1970s', '1970s', 1.2]],
  freeze: [[4.6, 'LIZZIE MAGIE', 'game designer', 1.0], [20.2, 'CHARLES DARROW', 'salesman', 1.0]],
  fx: [['broke.', 'shake', .4], ['millionaire.', 'money', .6], ['truth', 'punch', .3]],
  waitFor: [26.2, 28.3, 'HER PAYMENT'],
  light: [[31.2, 'sunburst', 1.4]],
  sources: [['1904.', 'US Patent 748,626'], ['Parker', 'Mary Pilon, The Monopolists'], ['court', 'Smithsonian Magazine']],
  series: 'EVERYDAY ORIGINS', part: 4,
  cameo: { set: 'parlor', pos: [-4.4, 0, -3.2], h: .6 },
  question: 'Who should get credit: the person with the idea or the one who sold it?',
  description: 'In 1904 Lizzie Magie patented a board game to show how unfair monopolies are. Thirty years later a salesman sold a version of it — and got the credit and the millions.',
  thumbText: 'SHE INVENTED IT', thumbAt: 5.4,
  palette: ['#2a1d1a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a6a3a', '#3a5a8a'], paletteStrength: .18,
};

// ---- the cast (real people as generic figures) ----
const LIZZIE = { jacket: '#5a3a5a', inner: '#f4f0e6', robe: 200, dress: true, collar: true, bob: '#5a3a22', skin: '#f0c8a0', face: 'long' };
const DARROW = { jacket: '#3a3a4a', inner: '#f4f0e6', tie: '#8e2a30', hat: 'bowler', hatColor: '#2a2a2a', mustache: true, skin: '#f0c8a0' };
const EXEC = { jacket: '#2a2a3a', inner: '#f4f0e6', tie: '#e2b64a', face: 'wide', hair: '#8a8a8a', skin: '#e8b890', glasses: true };
const PLAYER = i => ({ jacket: ['#3a5a8a', '#8e2a30', '#4f6b3a'][i], inner: '#e4dad0', robe: i === 1 ? 170 : 110, dress: i === 1, hat: i === 2 ? 'bowler' : undefined, hatColor: '#3a2a20', bob: i === 1 ? '#3a2a20' : undefined, skin: ['#e2b48a', '#f0c8a0', '#b07a50'][i] });
const JUDGE = { jacket: '#1d1816', robe: 220, hair: '#e8e8e8', skin: '#e2b48a', glasses: true };

// ---- 2D pictures ----
const INKC = '#17110f', PAPER = '#f2ead8';
const patent = (g, w, h, u) => {
  g.fillStyle = '#3a2e26'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .47); g.rotate(-.025);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w * .38 + 14, -h * .32 + 18, w * .76, h * .64); g.fillStyle = PAPER; g.strokeStyle = INKC; g.lineWidth = 8; g.fillRect(-w * .38, -h * .32, w * .76, h * .64); g.strokeRect(-w * .38, -h * .32, w * .76, h * .64);
  g.fillStyle = INKC; g.textAlign = 'center'; g.font = `${h * .022}px Georgia, serif`; g.fillText('UNITED STATES PATENT OFFICE', 0, -h * .25);
  g.font = `${h * .028}px "Archivo Black"`; g.fillText('No. 748,626', 0, -h * .19); g.font = `italic ${h * .034}px Georgia, serif`; g.fillText("The Landlord's Game", 0, -h * .12);
  g.font = `${h * .02}px Georgia, serif`; g.fillText('E. J. MAGIE · January 5, 1904', 0, -h * .075);
  const k = Math.min(1, u / .9); g.save(); g.translate(0, h * .07); g.scale(k, k); const b = w * .26;   // a generic square track of property spaces
  g.strokeStyle = INKC; g.lineWidth = 4; g.strokeRect(-b, -b * .8, b * 2, b * 1.6);
  for (let i = 0; i < 9; i++) for (const [x, y] of [[-b + i * b / 4, -b * .8], [-b + i * b / 4, b * .8 - b * .2]]) { g.fillStyle = ['#c8202c', '#2f5d8a', '#e2b64a', '#4f6b3a'][i % 4]; g.fillRect(x, y, b / 4, b * .2); g.strokeRect(x, y, b / 4, b * .2); }
  g.restore(); g.restore();
};
const twoPrices = (g, w, h, u) => {   // he got millions, she got $500
  g.fillStyle = '#2f5a4a'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  const a = Math.min(1, u / .3), b = Math.min(1, Math.max(0, (u - .6) / .3));
  g.globalAlpha = a; g.fillStyle = '#e2b64a'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('DARROW', w / 2, h * .28); g.font = `${h * .075}px "Archivo Black"`; g.fillText('$ MILLIONS', w / 2, h * .36);
  g.globalAlpha = b; g.fillStyle = '#f4ead0'; g.font = `${h * .03}px "Archivo Black"`; g.fillText('MAGIE', w / 2, h * .56); g.fillStyle = '#c8202c'; g.font = `${h * .1}px "Archivo Black"`; g.fillText('$500', w / 2, h * .66);
  g.globalAlpha = 1; g.strokeStyle = 'rgba(244,234,208,.3)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .2, h * .45); g.lineTo(w * .8, h * .45); g.stroke();
};

// ---- the places ----
export const sets = {
  parlor: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#7a5a3a', wall2: 'rgba(255,240,200,.1)', floor: 'planks', window: 'day', lamp: true,
    props: [['table', [0, 0, -2.2]], ['model', [0, 1.08, -2.2], { name: 'board_game', scale: 1.4, rot: .3 }], ['chair', [-1.8, 0, -2.2]], ['fireplace', [3.6, 0, -4.1]], ['shelf', [-4.4, 0, -3.9]]],
    people: [
      { who: LIZZIE, pos: [-.9, 0, -1.2], h: 2.4, talk: true, act: t => t < 3.9 ? { expr: t < 2 ? 'smug' : 'determined', arm: t < 2 ? 'present' : 'point' }
        : t < 13.3 ? { expr: t < 11 ? 'proud' : 'determined', arm: t < 11 ? 'present' : 'point', react: [[5.1, 'nod']] } : { expr: t > 26 ? 'sad' : 'smile', arm: 'hang' } },
      { who: PLAYER(0), pos: [1.2, 0, -1.4], h: 2.3, act: t => ({ expr: t > 7.8 && t < 11 ? 'grin' : 'happy', arm: t > 7.8 && t < 11 ? 'cheer' : 'hang' }) },
      { who: PLAYER(1), pos: [2.4, 0, -2.4], h: 2.3, act: t => ({ expr: t > 9.8 && t < 11.1 ? 'cry' : 'smile', arm: t > 9.8 && t < 11.1 ? 'facepalm' : 'hang', react: [[10.5, 'doubletake']] }) },
    ] }),
  homes: (W, S) => W.room({ w: 11, d: 8, wallTex: 'wallpaper', wall: '#3a4a5a', floor: 'planks', window: 'snownight', lamp: true,
    props: [['table', [-1.6, 0, -2]], ['model', [-1.6, 1.08, -2], { name: 'board_game', scale: 1.2, rot: -.4 }], ['table', [2, 0, -2.6]], ['model', [2, 1.08, -2.6], { name: 'board_game', scale: 1.2, rot: .5 }], ['candle', [.2, 1.1, -2.4]]],
    people: [0, 1, 2].map(i => ({ who: PLAYER(i), pos: [-2.6 + i * 2.4, 0, -1.2 - (i % 2) * .6], h: 2.3, act: t => ({ expr: ['happy', 'grin', 'think'][i], hold: 'pen', arm: i === 2 ? 'chin' : 'paint' }) })) }),
  atlantic: (W, S) => W.outdoor({ sky: 'day', ground: 'sand', town: '1930s', townRadius: [18, 36], road: 'cobble', roadW: 5,
    props: [['model', [-2.6, 0, -2], { name: 'car_1920s', scale: .9, rot: .7 }], ['sign', [2.2, 0, -1.4], { text: 'BOARDWALK' }], ['sign', [3.4, 0, -3.4], { text: 'PARK PLACE' }], ['palm', [-5, 0, -4]]],
    people: [{ who: PLAYER(2), pos: [1, 0, -1], h: 2.3, act: t => ({ expr: 'grin', hold: 'pen', arm: 'paint' }) }] }),
  office: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2f4a3a', wall2: 'rgba(255,255,255,.05)', floor: 'carpet', floorOpts: { color: '#5a2a2a' }, window: 'city', lamp: true,
    props: [['officedesk', [.6, 0, -2.4]], ['model', [.6, 1.06, -2.4], { name: 'board_game', scale: 1.1, rot: -.2 }], ['cabinet', [-4, 0, -3.6]], ['frame', [-1.8, 2.6, -4.3], { w: 1.3, h: .8, draw: (x, w, h) => { x.fillStyle = '#c8202c'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4ead0'; x.textAlign = 'center'; x.font = `${h * .2}px "Archivo Black"`; x.fillText('PARKER', w / 2, h * .45); x.fillText('BROTHERS', w / 2, h * .72); } }]],
    people: [
      { who: EXEC, pos: [1.4, 0, -3], h: 2.4, act: t => ({ expr: t < 22 ? 'think' : 'grin', arm: t < 22 ? 'chin' : 'present' }) },
      { who: DARROW, pos: [-.9, 0, -1.4], h: 2.4, talk: true, act: t => t < 26 ? { expr: t < 22.7 ? 'smug' : t < 24.4 ? 'proud' : 'starstruck', arm: t < 22.7 ? 'present' : 'cheer', react: [[25.5, 'jump']] } : { expr: 'smug', arm: 'hips' } },
    ] }),
  court: (W, S) => W.room({ w: 13, d: 10, h: 6, wallTex: 'wood', wall: '#5a3a22', floor: 'planks', window: 'day', lamp: true,
    props: [['counter', [0, 0, -3.4], { w: 4 }], ['column', [-4.6, 0, -4.4], { h: 5.6 }], ['column', [4.6, 0, -4.4], { h: 5.6 }], ['frame', [0, 4.2, -4.9], { w: 1.6, h: .6, draw: (x, w, h) => { x.fillStyle = '#e2b64a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1d1a'; x.textAlign = 'center'; x.font = `${h * .36}px "Archivo Black"`; x.fillText('COURT', w / 2, h * .64); } }]],
    people: [
      { who: JUDGE, pos: [0, .5, -3.9], h: 2.4, act: t => ({ expr: t < 31 ? 'suspicious' : 'shock', arm: t < 31 ? 'hang' : 'point', react: [[30.5, 'doubletake']] }) },
      { who: PLAYER(0), pos: [-2.2, 0, -1.2], h: 2.3, act: t => ({ expr: 'determined', arm: 'point' }) },
    ] }),
  host: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', window: 'city', lamp: true,
    props: [['table', [2.6, 0, -2.6]], ['model', [2.6, 1.08, -2.6], { name: 'board_game', scale: 1.2, rot: -.6 }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 37.6 ? 'smug' : 'wink', arm: t > 34.3 && t < 35.5 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, L0 = [-.9, H, -1.2];
export const shots = S => [
  // 0.00 Monopoly was invented to show how unfair monopolies are.
  { set: 'parlor', at: 0, ...S.cam.crash({ target: L0, dir: [.12, .06, 1], d0: 6.5, d1: 3, fov: 40 }), cover: false },
  { set: 'parlor', at: 1.62, ...S.cam.macro({ target: [0, 1.15, -2.2], yaw: 20, d: 3 }), cover: false },
  { set: 'parlor', at: 2.64, ...S.cam.low({ target: L0, yaw: 25, d: 3.6 }), cover: false },
  // 3.88 1904. Lizzie Magie patents a board game called The Landlord's Game.
  { set: 'parlor', at: 3.88, tr: ['zoom', .3], ...S.cam.drone({ points: [[-5, 5, 6], [-2, 3.4, 4], [0, 2.4, 3]], look: [0, 1.2, -2] }), cover: false },
  { at: 5.45, graphic: patent },
  // 7.89 Players buy property, charge rent, and watch others go broke.
  { set: 'parlor', at: 7.89, tr: ['whip', .28], ...S.cam.orbit({ target: [.4, 1.3, -1.9], r: 5, from: -20, to: 25, fov: 44 }), cover: false },
  { set: 'parlor', at: 9.81, ...S.cam.crash({ target: [2.4, H + .05, -2.4], dir: [.1, .1, 1], d0: 4, d1: 2 }), cover: false },
  // 11.06 She wanted people to see how unfair that is.
  { set: 'parlor', at: 11.06, ...S.cam.push({ target: L0, dir: [-.2, .05, 1], d0: 4.4, d1: 2.8 }), cover: false },
  // 13.26 For years, people make their own homemade copies.
  { set: 'homes', at: 13.26, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 5, 6], [0, 3.6, 4], [0, 2.6, 3]], look: [0, 1.1, -2.2] }), cover: false },
  { set: 'homes', at: 14.67, ...S.cam.orbit({ target: [0, 1.4, -1.6], r: 4.6, from: 30, to: 0, fov: 46 }), cover: false },
  // 15.78 Players in Atlantic City add their own street names.
  { at: 15.78, graphic: S.G.map({ points: [[-74.42, 39.36, 'Atlantic City']], region: [-77.5, -71.5, 37.5, 41.5], title: 'NEW JERSEY' }) },
  { set: 'atlantic', at: 16.83, tr: ['whip', .28], ...S.cam.drone({ points: [[-2, 4, 6], [0, 3, 5], [1.4, 2.4, 4.4]], look: [1.6, 1.4, -1.6] }), cover: false },
  // 18.25 Then, in the 1930s, a man named Charles Darrow sells a version to Parker Brothers.   (re-hook)
  { set: 'office', at: 18.25, tr: ['scroll', .95, '1935', 'PARKER BROTHERS'], ...S.cam.push({ target: [-.9, H, -1.4], d0: 5.4, d1: 3.6 }), cover: false },
  { set: 'office', at: 21.04, ...S.cam.side({ target: [.3, H, -2.1], yaw: 0, d: 5.6 }), cover: false },
  // 22.76 He's credited as the inventor. Royalties make him a millionaire.
  { set: 'office', at: 22.76, ...S.cam.crash({ target: [-.9, H + .05, -1.4], dir: [.12, .08, 1], d0: 4.4, d1: 2.2 }), cover: false },
  { set: 'office', at: 24.45, ...S.cam.spin({ target: [-.9, H, -1.4], yaw: 0, d: 4.2 }), cover: false },
  // 26.20 Lizzie? Parker Brothers buys her patent for $500.
  { set: 'parlor', at: 26.2, tr: ['whip', .28], ...S.cam.dutch({ target: L0, yaw: -20, d: 3.4 }), cover: false },
  { at: 27.61, graphic: twoPrices },
  // 29.25 The truth only comes out in the 1970s during a court fight over another board game.
  { set: 'court', at: 29.25, tr: ['scroll', .95, '1970s', 'THE COURT CASE'], ...S.cam.drone({ points: [[0, 5, 7], [0, 3.6, 4], [0, 2.8, 2]], look: [0, 1.8, -3.6] }), cover: false },
  { set: 'court', at: 31.88, ...S.cam.low({ target: [0, 2.1, -3.9], yaw: 10, d: 4.6 }), cover: false },
  // 33.61 A game about unfairness with an unfair origin story.
  { set: 'host', at: 33.61, tr: ['page', .45], ...S.cam.push({ target: [0, H, -.6], d0: 4.2, d1: 2.6 }), cover: false },
  { set: 'host', at: 35.54, ...S.cam.side({ target: [1.2, 1.3, -1.6], yaw: 0, d: 5 }), cover: false },
  // 37.26 Every legend has a beginning.  → back to Lizzie, like the first shot
  { set: 'parlor', at: 37.26, tr: ['dissolve', .3], A: [[.12 * 4.4 / 1.0088 - .9, H + .06 * 4.4 / 1.0088, -1.2 + 4.4 / 1.0088], L0, 40], B: [[.12 * 6.5 / 1.0088 - .9, H + .06 * 6.5 / 1.0088, -1.2 + 6.5 / 1.0088], L0, 40], speed: 1, cover: false },
];

export const tags = [[16.83, 18.2, 'ATLANTIC CITY', 'where the street names came from']];
export const sfx = S => [
  [1.95, 'gong', .6], ['patents', 'stamp', .8], ['property,', 'coins', .5], ['rent,', 'register', .6], ['broke.', 'subdrop', .7], ['homemade', 'pencil', .6],
  ['street', 'pop', .5], [21.04, 'whoosh', .5], ['credited', 'chime', .5], ['millionaire.', 'coins', .8], [26.2, 'subdrop', .6], ['$500.', 'thud', .8],
  ['truth', 'riser', .5], ['court', 'gong', .7], ['story.', 'hit', .6], ['legend', 'chime', .5],
];
export const music = { era: 'jazz', moods: [[0, 'warm'], [18.2, 'tense'], [26.2, 'calm'], [29.2, 'tense'], [33.6, 'bright']], hits: [28.3] };
