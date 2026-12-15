// "Nintendo Created PlayStation" — 2.5D STICKMAN CARTOON (origin3d). Brand Origins, part 1.
// Kutaragi's lab and the CD add-on (a plain grey console, no real logos); the June 1991 electronics show in Chicago,
// Sony's reveal, then Nintendo on stage the next day with Philips; Sony's boardroom; Kutaragi keeps going; the 1994
// launch in Japan and the 100-million counter; host; loop back to the lab.
// No company logo or game character is drawn — names appear only as plain words.
//
// Facts (checked with two sources each): Sony and Nintendo worked together on a CD-ROM add-on for the Super Nintendo,
// led by Sony engineer Ken Kutaragi, called the "Play Station"; Sony showed it at the Summer CES in Chicago in June
// 1991 and the next day Nintendo announced a deal with Philips instead; Nintendo feared Sony would control the CD
// format and its licensing money; Sony released its own PlayStation in Japan in December 1994; it sold over 100 million
// (about 102 million). Sources: Wikipedia "Super NES CD-ROM"; Video Games Chronicle "PlayStation at 30";
// GamesRadar "PlayStation 25th anniversary"; Game Informer oral history (2019); TechRadar.
import { LIB } from '../../origin3d/library.js';
export const meta = {
  title: 'Nintendo Created PlayStation', slug: 'playstation-o3d', voice: 'voice.mp3', duration: 35.78,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /playstation|betrayed|1991|philips|everyone|money|1994|100|million/i,
  hook: 'NINTENDO BETRAYED SONY', hookB: 'PLAYSTATION WAS PLAN B',
  rehook: ['Wait,', 'WAIT… WHY?'],
  pops: [['1991', '1991', 1.1], ['Philips.', 'PHILIPS', 1.2], ['1994,', '1994', 1.1]],
  freeze: [['Kutaragi', 'KEN KUTARAGI', 'Sony engineer', 1.0]],
  fx: [['betrayed', 'shake', .4], ['Philips.', 'punch', .3], ['million', 'confetti', .6]],
  waitFor: ['June,', 'Philips.', 'THE NEXT DAY'],
  sources: [['1991', 'Wikipedia: Super NES CD-ROM'], ['Philips.', 'Video Games Chronicle'], ['million', 'GamesRadar']],
  series: 'BRAND ORIGINS', part: 1,
  cameo: { set: 'expo', pos: [-5.2, 0, -3.6], h: .6 },
  question: 'Would PlayStation exist if Nintendo had kept the deal?',
  description: 'In 1991 Sony built a CD player for the Super Nintendo called the Play Station. Sony showed it off in Chicago — and the next day Nintendo announced a new partner on stage. So Ken Kutaragi built his own console.',
  thumbText: 'NINTENDO BETRAYED SONY', thumbAt: 2.4,
  palette: ['#1d1d2a', '#2f5d8a', '#e2b64a', '#f4ead0', '#8e2a30', '#5a5a66'], paletteStrength: .16,
};

// ---- the cast (real people as generic figures) ----
const KEN = { jacket: '#3a4a5a', inner: '#f4f0e6', tie: '#2f5d8a', glasses: true, hair: '#1d1816', skin: '#e8c098' };
const SONYMAN = { jacket: '#2a2a3a', inner: '#f4f0e6', tie: '#2f5d8a', hair: '#2a2a2a', skin: '#e8c098', face: 'wide' };
const NINMAN = { jacket: '#5a2a2a', inner: '#f4f0e6', tie: '#c8a232', hair: '#3a2a20', skin: '#f0c8a0', mustache: true };
const EXEC = i => ({ jacket: ['#2a2a3a', '#3a3a44', '#24242e'][i], inner: '#f4f0e6', tie: ['#8e2a30', '#2f5d8a', '#5a5a66'][i], hair: '#1d1816', skin: '#e8c098', face: i === 1 ? 'long' : 'small' });

// ---- 2D pictures ----
const PAPER = '#f2ead8', INKC = '#17110f';
const consoleCard = (g, w, h, u) => {   // the "Play Station" prototype: a plain grey box with a disc tray and a cartridge slot
  g.fillStyle = '#1f2a3a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 26) { g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(0, y, w, 1); }
  const k = Math.min(1, u / .35), s = .85 + .15 * k; g.save(); g.translate(w / 2, h * .46); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, h * .13, w * .38, h * .03, 0, 0, 6.3); g.fill();
  g.fillStyle = '#c9c9cf'; g.strokeStyle = INKC; g.lineWidth = 9; g.beginPath(); g.roundRect(-w * .36, -h * .1, w * .72, h * .22, 28); g.fill(); g.stroke();
  g.fillStyle = '#b4b4bc'; g.beginPath(); g.roundRect(-w * .36, -h * .1, w * .72, h * .06, 28); g.fill(); g.stroke();
  const open = Math.min(1, Math.max(0, (u - .5) / .4)); g.fillStyle = '#8a8a94'; g.fillRect(-w * .05, -h * .03, w * .34, h * .1);
  g.save(); g.translate(w * .12, h * .02); g.rotate(-open * .15); g.fillStyle = '#e4e4ea'; g.beginPath(); g.arc(0, 0, h * .045, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#8a8a94'; g.beginPath(); g.arc(0, 0, h * .01, 0, 6.3); g.fill(); g.restore();
  g.fillStyle = '#2a2a30'; g.fillRect(-w * .3, -h * .02, w * .2, h * .022);   // cartridge slot
  for (const x of [-.29, -.24]) { g.fillStyle = x < -.25 ? '#c0392b' : '#4a4a52'; g.beginPath(); g.arc(w * x, h * .07, h * .012, 0, 6.3); g.fill(); g.stroke(); }
  g.restore(); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`; g.fillText('"PLAY STATION"', w / 2, h * .2);
  g.fillStyle = '#e2b64a'; g.font = `${h * .026}px "Archivo Black"`; g.fillText('CD + CARTRIDGE · 1991 PROTOTYPE', w / 2, h * .255);
};
const discCard = (g, w, h, u) => {   // who controls the discs: the disc splits between two hands
  g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .44); g.rotate(u * 1.6);
  const r = w * .26; const grd = g.createLinearGradient(-r, -r, r, r); grd.addColorStop(0, '#d8dbe8'); grd.addColorStop(.5, '#f4f4ff'); grd.addColorStop(1, '#b8bcd0');
  g.fillStyle = grd; g.strokeStyle = INKC; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#e9dfc8'; g.beginPath(); g.arc(0, 0, r * .16, 0, 6.3); g.fill(); g.stroke(); g.restore();
  g.textAlign = 'center'; g.fillStyle = INKC; g.font = `${h * .045}px "Archivo Black"`; g.fillText('WHO OWNS', w / 2, h * .14); g.fillStyle = '#8e2a30'; g.fillText('THE DISCS?', w / 2, h * .195);
  if (u > .6) { g.save(); g.translate(w * .5, h * .44); g.rotate(-.18); g.scale(1.2, 1.2); g.strokeStyle = '#2a7a3a'; g.lineWidth = 8; g.font = `${h * .05}px "Archivo Black"`; const s = '$ $ $'; const tw = g.measureText(s).width; g.strokeRect(-tw / 2 - 18, -h * .045, tw + 36, h * .07); g.fillStyle = '#2a7a3a'; g.fillText(s, 0, h * .01); g.restore(); }
};
const showScreen = label => (x, w, h, t) => {   // the big screen at the show
  x.fillStyle = '#10141e'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2b64a'; x.textAlign = 'center'; x.font = `${h * .16}px "Archivo Black"`; x.fillText(label, w / 2, h * .48);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `${h * .07}px "Archivo Black"`; x.fillText('SUMMER ELECTRONICS SHOW · CHICAGO', w / 2, h * .66);
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(120,170,255,${.05 + .05 * Math.sin(t * 3 + i)})`; x.fillRect((i * 71 + t * 60) % w, 0, 3, h); }
};

const partnerCard = (g, w, h, u) => {   // two companies, one deal: two name plates slide together and a seal stamps PARTNERS
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h); const k = Math.min(1, u / .45), e = 1 - (1 - k) ** 3;
  const plate = (txt, x, col) => { g.save(); g.translate(x, h * .42); g.fillStyle = col; g.strokeStyle = INKC; g.lineWidth = 9; g.beginPath(); g.roundRect(-w * .2, -h * .06, w * .4, h * .12, 18); g.fill(); g.stroke(); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = `${h * .042}px "Archivo Black"`; g.fillText(txt, 0, h * .015); g.restore(); };
  plate('SONY', w * (.05 + .22 * e), '#2a2a3a'); plate('NINTENDO', w * (.95 - .22 * e), '#8e2a30');
  g.fillStyle = INKC; g.textAlign = 'center'; g.font = `${h * .08}px "Archivo Black"`; g.fillText('+', w / 2, h * .44);
  if (u > .6) { const s = Math.max(1, 2 - (u - .6) / .12); g.save(); g.translate(w / 2, h * .62); g.rotate(-.12); g.scale(s, s); g.strokeStyle = '#2a7a3a'; g.lineWidth = 8; g.font = `${h * .05}px "Archivo Black"`; const t = 'PARTNERS'; const tw = g.measureText(t).width; g.strokeRect(-tw / 2 - 20, -h * .045, tw + 40, h * .07); g.fillStyle = '#2a7a3a'; g.fillText(t, 0, h * .01); g.restore(); }
};

// ---- the places ----
export const sets = {
  lab: (W, S) => LIB.lab1980(W, {
    props: [['labbench', [0, 0, -2.6]], ['computer', [-1.2, 1.0, -2.6]], ['chalkboard', [2.6, 0, -3.8]], ['shelf', [-4, 0, -3.6]], ['papers', [1, 1.0, -2.5]],
      ['frame', [0, 2.8, -4.3], { w: 1.5, h: 1.0, draw: (x, w, h) => consoleCard(x, w, h, 2) }]],
    people: [{ who: KEN, pos: [0, 0, -1.4], h: 2.4, talk: true, act: t => t < 3 ? { expr: t < 1.6 ? 'proud' : 'shock', arm: t < 1.6 ? 'present' : 'hang', react: [[1.7, 'doubletake']] }
      : t < 12.1 ? { expr: 'determined', hold: 'pen', arm: 'paint' } : t > 27 && t < 29.3 ? { expr: 'determined', arm: 'hips', react: [[27.2, 'nod']] } : { expr: 'smile', arm: 'present' } }] }),
  expo: (W, S) => W.room({ w: 16, d: 12, h: 7, wallTex: 'stripes', wall: '#1d2a3a', wall2: 'rgba(255,255,255,.05)', floor: 'carpet', floorOpts: { color: '#2a3a5a' }, lamp: true, dark: 0x1a2030,
    props: [['screen', [0, 3.6, -5.6], { w: 7, h: 3.2, draw: (x, w, h, t) => showScreen(t + 12.1 < 16 ? 'SONY + NINTENDO' : 'NINTENDO + PHILIPS')(x, w, h, t) }], ['hostdesk', [0, 0, -3.6]], ['neon', [-5, 3, -5.5]]],
    crowds: [{ center: [0, 0, .4], n: 16, spread: [10, 3], era: 'modern', h: 2.2, exprs: ['shock', 'surprised', 'shock', 'confused', 'starstruck'] }],
    people: [
      { who: SONYMAN, pos: [-.6, 0, -3.0], h: 2.4, act: t => ({ hide: t > 16.2 && t < 22, expr: t < 16 ? 'proud' : 'shock', arm: t < 16 ? 'present' : 'facepalm', hold: t < 16 ? 'PLAY STATION' : undefined, react: [[19.2, 'doubletake']] }) },
      { who: NINMAN, pos: [.9, 0, -3.0], h: 2.4, act: t => ({ hide: t < 16.4, expr: t < 19 ? 'smug' : 'grin', arm: t < 19 ? 'point' : 'present', hold: t > 18.9 ? 'NEW PARTNER' : undefined, ...W.walk(t, [[16.4, [5, -3]], [17.8, [.9, -3]]]) }) },
    ] }),
  board: (W, S) => LIB.office1930(W, { wallTex: 'plaster', wall: '#c8c4b8', window: 'city', grade: ['#6080c0', .1],
    props: [['table', [0, 0, -2.4], { w: 3.6 }], ['chair', [-1.4, 0, -1.6]], ['chair', [1.4, 0, -1.6]], ['cabinet', [-4, 0, -3.6]]],
    people: [...[0, 1, 2].map(i => ({ who: EXEC(i), pos: [-1.8 + i * 1.8, 0, -3.2], h: 2.3, act: t => ({ expr: ['worried', 'angry', 'suspicious'][i], arm: ['shrug', 'hips', 'chin'][i], react: [[25.7 + i * .15, 'shake']] }) })),
      { who: KEN, pos: [0, 0, -1.2], h: 2.4, act: t => ({ expr: t < 27 ? 'worried' : 'determined', arm: t < 27 ? 'hang' : 'point', react: [[27.15, 'hop']] }) }] }),
  shop: (W, S) => W.room({ w: 12, d: 9, h: 5, wallTex: 'plaster', wall: '#e8e0d0', floor: 'tiles', floorOpts: { color: '#f0ece4', color2: '#c8c0b4' }, window: 'city', lamp: true, grade: ['#ff9a60', .1],
    props: [['counter', [0, 0, -3]], ['shelf', [-4, 0, -4]], ['shelf', [4, 0, -4]], ['sign', [0, 3.4, -4.3], { text: 'OUT NOW · 1994' }], ['crate', [2.6, 0, -2.2]], ['crate', [-2.6, 0, -2.2]]],
    crowds: [{ center: [0, 0, -.4], n: 12, spread: [8, 2.4], era: 'modern', h: 2.2, exprs: ['starstruck', 'grin', 'happy', 'laugh'], cheer: [[29.4, 36]] }],
    people: [{ who: KEN, pos: [0, 0, -2.2], h: 2.4, act: t => ({ expr: 'proud', arm: t > 33 ? 'cheer' : 'present', hold: 'GAME CONSOLE', react: [[33.3, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: (x, w, h, t) => consoleCard(x, w, h, 2) }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 34.4 ? 'smug' : 'wink', arm: t > 32 ? 'point' : 'hips' }) }] }),
};

const H = 1.5, KEN0 = [0, H, -1.4];
export const shots = S => [
  // PlayStation only exists because Nintendo betrayed Sony.
  { set: 'lab', at: 0, ...S.cam.crash({ target: KEN0, dir: [.1, .06, 1], d0: 6.2, d1: 2.8, fov: 40 }), cover: false },
  { set: 'lab', at: 'because', ...S.cam.low({ target: KEN0, yaw: 22, d: 3.4 }), cover: false },
  // You see, in 1991 Sony and Nintendo were partners.
  { set: 'expo', at: 'You', tr: ['scroll', .9, '1991', 'SONY + NINTENDO'], ...S.cam.drone({ points: [[0, 6, 9], [0, 4, 5], [0, 3, 2.5]], look: [0, 2.6, -4] }), cover: false },
  { at: 4.6, graphic: partnerCard },
  // A Sony engineer named Ken Kutaragi was building a CD player for the Super Nintendo, and he called it the Play Station.
  { set: 'lab', at: 'engineer', tr: ['whip', .28], ...S.cam.orbit({ target: KEN0, r: 4.6, from: 35, to: -5, fov: 42 }), cover: false },
  { set: 'lab', at: 'CD', ...S.cam.macro({ target: [0, 1.05, -2.6], yaw: 10, d: 2.6 }), cover: false },
  { at: 10.8, graphic: consoleCard },
  // In June, at a giant electronics show in Chicago, Sony proudly showed it off.
  { set: 'expo', at: 'June,', tr: ['zoom', .3], ...S.cam.drone({ points: [[-8, 7, 10], [-3, 4.4, 5], [-.6, 2.4, 1.2]], look: [-.6, 1.6, -3] }), cover: false },
  { set: 'expo', at: 'proudly', ...S.cam.high({ target: [-.6, H, -3], yaw: -20, d: 3.6 }), cover: false },
  // The very next day, Nintendo walked on stage and announced a new partner. Philips.
  { set: 'expo', at: 'next', tr: ['whip', .28], ...S.cam.follow({ from: [5, 0, -3], to: [.9, 0, -3], offset: [0, 3.4, 4.6], look: [0, 1.2, 0] }), cover: false },
  { set: 'expo', at: 'announced', ...S.cam.crash({ target: [.9, H, -3], dir: [.2, .05, 1], d0: 5, d1: 2.2 }), cover: false },
  { at: 'Philips.', graphic: S.INSERT.newspaper({ text: 'NINTENDO PICKS PHILIPS' }) },
  // Sony found out with everyone else.
  { set: 'expo', at: 'found', tr: ['whip', .28], A: [[0, 5.4, 6], [0, 1.2, -.4], 58], B: [[0, 4.2, 8.2], [0, 1.2, -.4], 58], speed: 1.3, cover: false },
  // Wait, why? Nintendo was scared Sony would control the discs, and the money.
  { set: 'host', at: 'Wait,', tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { at: 'scared', graphic: discCard },
  // Inside Sony, many wanted to walk away from games.
  { set: 'board', at: 'Inside', tr: ['zoom', .3], ...S.cam.high({ target: [0, 1.3, -2.6], yaw: 0, d: 5.4 }), cover: false },
  { set: 'board', at: 'walk', ...S.cam.dutch({ target: [1.8, H, -3.2], yaw: -35, d: 3.6 }), cover: false },
  // But Kutaragi kept going, without Nintendo.
  { set: 'board', at: 'But', ...S.cam.crash({ target: [0, H, -1.2], dir: [-.1, .08, 1], d0: 5.4, d1: 2.4 }), cover: false },
  // In 1994, the PlayStation launched in Japan.
  { set: 'shop', at: '1994,', tr: ['scroll', .9, 'DEC 1994', 'JAPAN'], ...S.cam.drone({ points: [[0, 5, 8], [0, 3.6, 4.4], [0, 2.6, 1.8]], look: [0, 1.6, -2.2] }), cover: false },
  { set: 'shop', at: 'launched', ...S.cam.fpv({ target: [0, H, -2.2], yaw: 20, d: 4 }), cover: false },
  // It went on to sell over 100 million consoles.
  { at: 'went', graphic: S.G.counter({ title: 'CONSOLES SOLD', from: 0, to: 102, dur: 1.2, label: 'MILLION · ORIGINAL PLAYSTATION' }) },
  // And that's why → back to Ken in the lab, like the first shot
  { set: 'lab', at: "that's", tr: ['dissolve', .3], A: [[.1 * 4.6 / 1.0068, H + .06 * 4.6 / 1.0068, -1.4 + 4.6 / 1.0068], KEN0, 40], B: [[.1 * 6.2 / 1.0068, H + .06 * 6.2 / 1.0068, -1.4 + 6.2 / 1.0068], KEN0, 40], speed: 1, cover: false },
];

export const tags = [['Kutaragi', 'Play', 'KEN KUTARAGI', 'Sony, Tokyo'], ['June,', 'off.', 'CHICAGO', 'June 1991']];
export const sfx = S => [
  [.2, 'whoosh', .6], ['betrayed', 'impact', .7], ['Sony.', 'subdrop', .5], ['1991', 'paper', .5], ['partners.', 'clink', .5],
  ['CD', 'tick', .5], ['Play', 'chime', .6], ['June,', 'crowd', .6], ['proudly', 'applause', .6], ['next', 'steps:wood', .6, 1.2],
  ['Philips.', 'gasp', .8], ['found', 'scratch', .5], ['Wait,', 'boing', .5], ['money.', 'register', .7], ['Inside', 'clock', .5],
  ['But', 'hit', .6], ['1994,', 'whoosh', .6], ['launched', 'cheer', .8], ['million', 'coins', .7], ['why', 'swell', .5],
];
export const music = { era: 'synth', moods: [[0, 'tense'], [3.0, 'warm'], [16.1, 'tense'], [27.1, 'big'], [29.5, 'bright']], hits: [19.1] };
