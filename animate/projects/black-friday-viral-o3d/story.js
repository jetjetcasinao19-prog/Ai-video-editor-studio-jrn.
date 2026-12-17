// SAMPLE for review: a copy of black-friday-o3d made with the viral crew pass. Delete it if you don't keep it.
// "Where Black Friday Got Its Name" — 2.5D STICKMAN CARTOON (origin3d) remake of ../black-friday-vox, on its
// voice-over (pauses trimmed, 1.08×). A store owner counting money, the host calling it a myth, Philadelphia on
// the map, the day after Thanksgiving, crowds, the Army–Navy game, traffic, tired police, the grumpy nickname,
// "Big Friday" flopping, the 1980s red-to-black ledger story, and a cop's complaint turning into a shopping
// holiday — the last shot walks back into the store of the first.
//
// Facts used on screen (checked, as in black-friday-vox): Philadelphia police called the day after Thanksgiving
// "Black Friday" by the early 1960s, because of crowds of shoppers and traffic on the weekend of the Army–Navy
// football game (then played in Philadelphia), which meant long shifts; merchants tried to rename it "Big Friday"
// in 1961 and it didn't catch on; the "red ink to black ink" profit story spread in the 1980s (Philadelphia
// Inquirer; American Dialect Society; Bonnie Taylor-Blake; Smithsonian Magazine).
import { LIB } from '../../origin3d/library.js';

export const meta = {
  // viral crew pass sample (Dec 2026): cartoon voice style, bouncier acting, bigger camera moves, quicker cuts
  energy: 1.4,
  hook: 'IT WAS NEVER ABOUT PROFIT', hookB: 'COPS NAMED BLACK FRIDAY',
  rehook: [21.55, 'NICE TRY…'],
  question: 'Did you think Black Friday was about stores making money?',
  title: 'Where Black Friday Got Its Name', slug: 'black-friday-viral-o3d', voice: 'voice.mp3', duration: 38.35,
  hot: /black|friday|profit|chaos|grumpy|big|stick|red|cop/i,
  freeze: [[32.9, 'PHILLY POLICE', 'named it first, early 1960s', .9]],
  fx: [['profit', 'money', .5], ['not', 'stamp:MYTH', 1.4], ['chaos', 'shake', .5], ['stick', 'punch', .3], ['biggest', 'confetti', 1.6], ['flood', 'fly:bag', 1.3], ['black.', 'fly:coin', 1.1], ['complaint', 'fly:paper', 1.0]],
  sources: [['Back', 'Philadelphia Inquirer · American Dialect Society'], ['1980s', 'Smithsonian Magazine']],
  pace: 1.45, pulse: .025, punch: .1, camSpeed: 1.9,
  palette: ['#1d2438', '#8e2a30', '#e2b64a', '#f4ead0', '#2f5d8a', '#4a3a2a'], paletteStrength: .22,
};

// ---- the cast ----
const OWNER = { jacket: '#5a3a2a', inner: '#f4f0e6', tie: '#8e2a30', hair: '#8a8a8a', mustache: true, glasses: true, face: 'wide' };
const COP = (i = 0) => ({ jacket: '#1f2a4a', inner: '#1f2a4a', leg: '#1f2a4a', hat: 'cap', hatColor: '#1f2a4a', belt: '#1d1816', skin: ['#f8efe4', '#e2b48a', '#b07a50'][i % 3], mustache: i === 1 });
const SHOPPER = (i) => ({ jacket: ['#c2455c', '#2f5d8a', '#4f6b3a', '#7a4a5a'][i % 4], hair: ['#3a2a20', '#7a4a2a', '#1d1816'][i % 3], dress: i % 2 === 0, robe: i % 2 === 0 ? 170 : 0, bob: i % 2 === 0 ? '#5a3a22' : null, skin: ['#f6dcc4', '#b07a50', '#e2b48a', '#7a5238'][i % 4], earrings: i % 2 === 0, headband: i % 2 ? null : ['#f5c400', '#3fb5a5'][i % 4 / 2 | 0] });

// ---- 2D pictures ----
const calendar = (g, w, h, u) => {   // Thursday (turkey) → Friday, circled in red
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h);
  const cw = w * .38, ch = h * .34, ys = h * .3;
  [['THU', 'THANKSGIVING', '#c8872e'], ['FRI', '???', '#8e2a30']].forEach(([d, sub, col], i) => {
    const x = w * .08 + i * (cw + w * .08), k = Math.min(1, Math.max(0, (u - i * .35) / .25));
    g.save(); g.globalAlpha = k; g.fillStyle = '#fff'; g.strokeStyle = '#17110f'; g.lineWidth = 10; g.fillRect(x, ys, cw, ch); g.strokeRect(x, ys, cw, ch);
    g.fillStyle = col; g.fillRect(x, ys, cw, ch * .22); g.fillStyle = '#fff'; g.font = `${ch * .14}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d, x + cw / 2, ys + ch * .11);
    g.fillStyle = '#17110f'; g.font = `${ch * .36}px "Archivo Black"`; g.fillText(String(22 + i), x + cw / 2, ys + ch * .55); g.font = `${ch * .08}px "Archivo Black"`; g.fillText(sub, x + cw / 2, ys + ch * .86); g.restore();
  });
  const c = Math.min(1, Math.max(0, (u - .7) / .5)); if (c > 0) { g.strokeStyle = '#d0202c'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.ellipse(w * .54 + cw / 2, ys + ch * .55, cw * .62, ch * .62, -.1, -Math.PI / 2, -Math.PI / 2 + c * Math.PI * 2.1); g.stroke(); }
  g.fillStyle = '#17110f'; g.font = `${h * .05}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('THE DAY AFTER', w / 2, h * .18);
};
const ledger = (g, w, h, u) => {      // red ink turning black
  g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,120,160,.35)'; g.lineWidth = 3; for (let y = h * .2; y < h * .9; y += h * .055) { g.beginPath(); g.moveTo(w * .06, y); g.lineTo(w * .94, y); g.stroke(); }
  g.strokeStyle = 'rgba(200,60,60,.5)'; g.beginPath(); g.moveTo(w * .62, h * .15); g.lineTo(w * .62, h * .92); g.stroke();
  g.font = `${h * .05}px "Archivo Black"`; g.textBaseline = 'middle'; g.fillStyle = '#17110f'; g.textAlign = 'center'; g.fillText('STORE LEDGER', w / 2, h * .1);
  const rows = ['JAN', 'MAR', 'JUN', 'SEP', 'NOV', 'BLACK FRI'], k = Math.min(1, Math.max(0, (u - .8) / .8));
  rows.forEach((r, i) => { const y = h * (.26 + i * .11), last = i === rows.length - 1, v = last ? Math.round(-1200 + 3600 * k) : -(1400 - i * 220);
    g.textAlign = 'left'; g.fillStyle = '#17110f'; g.font = `${h * .04}px "Archivo Black"`; g.fillText(r, w * .1, y);
    g.textAlign = 'right'; g.fillStyle = v < 0 ? '#c8202c' : '#17110f'; g.font = `${h * (last ? .055 : .042)}px "Archivo Black"`; g.fillText((v < 0 ? '−$' : '+$') + Math.abs(v).toLocaleString('en-US'), w * .9, y); });
  if (k >= 1) { g.save(); g.translate(w * .5, h * .9); g.rotate(-.06); g.fillStyle = '#17110f'; g.font = `${h * .06}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('IN THE BLACK!', 0, 0); g.restore(); }
};

// ---- the places ----
const STORE_PROPS = [['counter', [0, 0, -2.6], { w: 5 }], ['shelf', [-4.4, 0, -4]], ['shelf', [4.4, 0, -4]], ['neon', [0, 3.9, -4.4], { text: 'SALE', color: '#ff4a4a', w: 2.6 }], ['crate', [-3.2, 0, -1.2]], ['crate', [-2.5, 0, -1.6]], ['chandelier', [0, 4.2, -1]]];
export const sets = {
  store: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#6a8a7a', wall2: 'rgba(255,255,255,.12)', floor: 'tiles', floorOpts: { color: '#e8e0d0', color2: '#8e2a30', n: 6 }, window: 'city', props: STORE_PROPS,
    people: [
      { who: OWNER, pos: [.4, 0, -1.7], h: 2.4, act: t => t < 4 ? { expr: t < 2.8 ? 'grin' : 'hyped', hold: 'coins', arm: t < 2.8 ? 'hold' : 'up', react: [[.2, 'hop'], [2.85, 'jump']] }
        : t < 20.3 ? { hide: true } : t < 21.5 ? { expr: 'furious', arm: 'hips', react: [[20.5, 'shake']] } : t < 23.5 ? { expr: 'grin', hold: 'BIG FRIDAY!', arm: 'up', react: [[21.7, 'pop'], [22.6, 'hop']] }
        : t < 36 ? { expr: 'grumpy', pose: 'slump', hold: 'BIG FRIDAY!', arm: 'hang', react: [[23.7, 'shake']] } : { expr: 'grin', hold: 'coins', arm: t < 37.3 ? 'up' : 'hold', react: [[36.4, 'jump']] } },   // settles into the first frame's pose for the loop
      { who: SHOPPER(0), pos: [-1.0, 0, -.9], h: 2.3, act: t => t > 36 ? { expr: 'happy', hold: 'book', arm: 'hold' } : { hide: true } },
    ] }),
  studio: (W, S) => LIB.newsroom(W, { people: [{ who: 'host', pos: [0, 0, 0], h: 2.4, talk: true, act: t => t < 5 ? { expr: 'suspicious', react: [['not', 'shake']] } : { expr: t < 31 ? 'smug' : 'wink', react: [['not', 'shake', 1]] } }] }),
  streets: (W, S) => W.outdoor({ sky: 'golden', town: '1930s', townRadius: [16, 34], road: 'asphalt', roadW: 9, ground: 'cobble', birds: true, smoke: [[9, 9, -20]],
    traffic: [{ a: [-36, 0, -5], b: [36, 0, -5], n: 9, kind: 'car1950', lane: 1.8 }],
    walkers: [{ a: [-9, 0, -1.2], b: [9, 0, -1.2], n: 9, era: '1930s', speed: 2.1 }, { a: [-9, 0, .6], b: [9, 0, .6], n: 7, era: '1930s', speed: 1.7 }],
    crowds: [{ center: [0, 0, -1.6], n: 12, spread: [9, 2.4], era: '1930s', exprs: ['excited', 'gasp', 'grin', 'panic', 'happy', 'surprised'] }],
    props: [['lamppost', [-3.5, 0, 1.6]], ['lamppost', [4, 0, 1.6]], ['billboard', [5, 0, -8], { w: 6, h: 3.2, draw: S.G.sponsor({ name: 'BIG FRIDAY!', line: 'SHOP DOWNTOWN', color: '#2f5d8a' }) }], ['branch', [-2.4, 4.6, 6.5], { w: 3, h: 1.6 }]],
    people: [
      { who: COP(0), pos: [0, 0, 1.4], h: 2.4, act: t => t < 15.4 ? { hide: true } : { expr: t < 16.4 ? 'determined' : 'tired', arm: 'up', react: [[15.6, 'nod']] } },
      { who: SHOPPER(1), pos: [-1.2, 0, 2.2], h: 2.3, act: t => t > 10.2 && t < 11.7 ? { ...W.walk(t, [[10.2, [-2.2, 2.2]], [11.7, [.4, 2.2]]]), expr: 'excited', hold: 'book', arm: 'hold' } : { hide: true } },
      { who: SHOPPER(2), pos: [1.2, 0, 2.6], h: 2.2, act: t => t > 10.2 && t < 11.7 ? { ...W.walk(t, [[10.2, [2.0, 2.6]], [11.7, [-.2, 2.6]]]), expr: 'happy', hold: 'shoe', arm: 'hold' } : { hide: true } },
    ] }),
  stadium: (W, S) => W.outdoor({ sky: 'dusk', ground: 'grass', groundOpts: { color: '#5aa04a' }, mountains: false, lit: .6, town: '1930s', townRadius: [40, 60],
    crowds: [{ center: [0, 0, -5], n: 18, spread: [14, 3], era: '1930s', cheer: [[11.6, 14]] }, { center: [0, 1.4, -8], n: 16, spread: [16, 2], era: '1930s', cheer: [[11.6, 14]] }],
    props: [['fence', [-7, 0, -3], { n: 36, color: 0xf4f0e6 }], ['sign', [-3, 0, -2.6], { text: 'ARMY', bg: '#3a5a3a' }], ['sign', [3, 0, -2.6], { text: 'NAVY', bg: '#1f3a6a' }]],
    fx: [[12.4, 'confetti', [0, 3, -5], 1.6]] }),
  station: (W, S) => LIB.office1930(W, { window: 'city', props: [['candle', [1.8, 1.06, -2.6]]],
    people: [
      { who: COP(1), pos: [-.5, 0, -.3], h: 2.4, act: t => ({ expr: t < 19.4 ? 'tired' : 'furious', bubble: t > 19.4 && t < 20.4 ? { text: 'BLACK FRIDAY!', kind: 'shout' } : t > 32.4 && t < 33.6 ? { text: 'UGH. AGAIN.', kind: 'say' } : null, hold: 'cup', arm: t < 19.4 ? 'drink' : 'point' }) },
      { who: COP(2), pos: [.55, 0, -.6], h: 2.4, act: t => ({ expr: t < 19.4 ? 'sleepy' : t < 20.1 ? 'gasp' : 'angry', pose: t < 19.4 ? 'slump' : undefined, react: [[19.55, 'doubletake'], [20.1, 'hop']] }) },
    ] }),
  eighties: (W, S) => W.room({ wallTex: 'wallpaper', wall: '#c8a8c8', wall2: 'rgba(255,255,255,.15)', floor: 'carpet', floorOpts: { color: '#3a5a8a', trim: '#e8c8e8' }, window: 'day',
    props: [['sofa', [0, 0, -3.2], { color: 0xd06a8a }], ['screen', [0, 2.6, -4.3], { w: 2.6, h: 1.6, draw: (g, w, h, t) => { g.fillStyle = '#10203a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5c400'; g.font = `${h * .16}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('NEWS AT 6', w / 2, h * .3); g.fillStyle = '#fff'; g.font = `${h * .1}px "Archivo Black"`; g.fillText('STORES "IN THE BLACK"', w / 2, h * .62); g.fillStyle = (t * 2 | 0) % 2 ? '#d0202c' : '#7a1010'; g.fillRect(w * .08, h * .82, w * .84, h * .06); } }]],
    people: [{ who: { jacket: '#e85a8a', bob: '#c9a24a', dress: true, robe: 120, blush: true, earrings: true, bow: '#f5c400' }, pos: [-.5, 0, -1.6], h: 2.3, act: t => ({ expr: 'starstruck', pose: 'sit', hold: 'cup', arm: t > 26 ? 'cheer' : 'drink', react: [[25.3, 'hop'], [26.1, 'cheer']] }) },
      { who: { jacket: '#3a8ad8', hair: '#3a2a20', face: 'long', headband: '#e85a8a' }, pos: [.6, 0, -1.7], h: 2.4, act: t => ({ expr: 'amazed', pose: 'sit', arm: 'point' }) }] }),
  mall: (W, S) => LIB.modernCity(W, { crowds: [{ center: [0, 0, -2], n: 20, spread: [14, 4], era: 'modern', cheer: [[34.6, 36.4]] }], walkers: [{ a: [-10, 0, 1], b: [10, 0, 1], n: 8, era: 'modern', speed: 2 }],
    props: [['billboard', [-4, 0, -10], { w: 7, h: 3.4, draw: S.G.sponsor({ name: 'BLACK FRIDAY', line: 'DOORBUSTER DEALS', color: '#1d1816' }) }]] }),
};

const H = 1.5; // the height of a face (m)
export const shots = S => [
  // 0.00 You've heard Black Friday mean stores finally make a profit.
  { set: 'store', at: 0, ...S.cam.crash({ target: [.4, H, -1.7], d0: 6.5, d1: 2.6 }), dof: 1 },
  { set: 'store', at: 'finally', ...S.cam.wide({ target: [.4, 1.4, -1.7], yaw: -18, d: 2.6 }), cover: false },
  // 3.35 That's not where the name came from.
  { set: 'studio', at: "That's", tr: ['whip', .28], ...S.cam.push({ target: [0, H, 0], d0: 4.2, d1: 2.4 }) },
  // 4.97 Back in the early 1960s in Philadelphia,
  { set: 'studio', at: 'Back', tr: ['scroll', .95, '1960s', 'PHILADELPHIA'], ...S.cam.side({ target: [0, H - .2, 0], yaw: 0, d: 4.2 }), cover: false },
  { at: 'Philadelphia', graphic: S.G.map({ points: [[-75.16, 39.95, 'Philadelphia'], [-74.0, 40.7, 'New York'], [-77.0, 38.9, 'Washington']], region: [-92, -64, 30, 46], title: 'PHILADELPHIA, 1960s' }) },
  // 7.50 the day after Thanksgiving is total chaos.
  { at: 'day', n: 0, graphic: calendar },
  { set: 'streets', at: 'total', tr: ['zoom', .35], ...S.cam.drone({ points: [[-4, 12, 10], [-1.5, 7, 9], [0, 3.4, 7.5]], look: [0, 1.2, -2] }), shake: [9.43, .5, .12] },
  // 10.33 Shoppers flood downtown.
  { set: 'streets', at: 'Shoppers', ...S.cam.fpv({ target: [0, 1.4, 1.6], yaw: 8, d: 3.2 }), cover: false },   // flying low through the crowd
  // 11.70 The Army-Navy football game is that weekend too.
  { set: 'stadium', at: 'Army-Navy', tr: ['whip', .3], ...S.cam.spin({ target: [0, 1.4, -5], yaw: 0, d: 8 }), dof: .4, cover: false },
  { set: 'stadium', at: 'weekend', A: [[1.2, 2.3, -.6], [0, 1.5, -5], 40, .06], B: [[-.4, 2.1, -1.3], [0, 1.5, -5], 38, .02], dof: .3 },
  // 14.05 Traffic jams everywhere.
  { set: 'streets', at: 'Traffic', tr: ['whip', .28], A: [[7, 6.5, 9], [0, .6, -5], 46], B: [[5, 5, 7], [0, .6, -5], 42], tilt: .5 },
  // 15.48 Police officers have to work long shifts.
  { set: 'streets', at: 'Police', ...S.cam.low({ target: [0, H, 1.4], yaw: -10, d: 3.2 }) },   // the hero low angle
  { at: 'shifts', graphic: S.INSERT.clock({ speed: 14 }) },
  // 17.52 They give the day a grumpy nickname, Black Friday.
  { set: 'station', at: 'They', n: 0, after: 17, subject: [-.5, 1.45, -.3], tr: ['door', .45, [.5, .42]], ...S.cam.push({ target: [0, H - .1, -.4], d0: 6.2, d1: 4.8 }) },
  { set: 'station', at: 'Black', n: 1, ...S.cam.crash({ target: [-.5, H, -.3], d0: 4, d1: 2.1 }) },
  // 20.40 Store owners hate it.
  { at: 20.4, tr: ['whipdown', .28], split: [{ set: 'station', A: [[0, 1.5, 3.4], [0, 1.4, -.4], 40], B: [[0, 1.5, 2.8], [0, 1.4, -.4], 38] }, { set: 'store', A: [[-.4, 1.4, 2.4], [.4, H - .1, -1.7], 38, -.04], B: [[-.2, 1.4, 1.9], [.4, H - .1, -1.7], 36, -.02] }] },
  // 21.51 They try to rebrand it Big Friday.
  { set: 'streets', at: 'rebrand', fast: .4, A: [[4.2, 5.4, 1.5], [5, 5.6, -8], 40], B: [[4.6, 5.6, .6], [5, 5.6, -8], 36] },
  // 23.55 It doesn't stick.
  { set: 'store', at: 'It', after: 23.3, ...S.cam.dollyZoom({ target: [.4, H - .1, -1.7], d0: 2.3, d1: 4.6, fov0: 46 }) },
  // 24.37 By the 1980s, a happier story appears.
  { set: 'eighties', at: 'By', lead: -.2, cover: false, tr: ['scroll', .8, '1980s', 'A HAPPIER STORY'], ...S.cam.push({ target: [0, 1.4, -2.2], d0: 6.4, d1: 4.8 }) },
  // 26.93 Black Friday is when stores go from red ink to black.
  { set: 'eighties', at: 'Black', n: 2, A: [[0, 2.55, -.8], [0, 2.6, -4.3], 48], B: [[0, 2.6, -2.2], [0, 2.6, -4.3], 46], tr: ['zoom', .25], dof: 0 },
  { at: 'when', graphic: ledger },
  // 30.09 A nice story, just not the original one.
  { set: 'studio', at: 'nice', cover: false, tr: ['page', .45], ...S.cam.orbit({ target: [0, H, 0], r: 2.6, from: -20, to: 15 }) },
  { set: 'studio', at: 'original', ...S.cam.pull({ target: [0, 1.3, 0], yaw: 25, d: 3.6 }) },
  // 32.35 A cop's complaint that became one of America's biggest shopping days.
  { set: 'station', at: "cop's", tr: ['whip', .28], A: [[.3, 1.4, 4.2], [0, 1.25, -.4], 46], B: [[-.2, 1.5, 3.7], [0, 1.25, -.4], 44], speed: 1 },
  { set: 'mall', at: 'became', tr: ['zoom', .35], ...S.cam.drone({ points: [[0, 3.6, 9], [0, 7, 12], [-3, 12, 14.5]], look: [0, 2, -6] }), cover: false },
  { set: 'mall', at: 'biggest', A: [[-3, 1.8, 4], [0, 1.1, -2], 50, -.05], B: [[-1.8, 1.5, 2.8], [0, 1.2, -2], 46, 0], fast: .16 },
  // 36.23 Every legend has a beginning.  → back into the store of the first shot
  { set: 'store', at: 'Every', cover: false, speed: 1, tr: ['door', .45, [.5, .45]], A: [[0, 1.8, 8], [.4, H, -1.7], 44], B: [[.2, 1.7, 6.6], [.4, H, -1.7], 42] },
];

export const tags = [['Police', 'shifts', 'PHILADELPHIA', 'police, 1961']];
export const sfx = S => [
  ['profit', 'register', .9], ['not', 'stamp', .8], ['Philadelphia', 'pop', .6], ['day', 'paper', .7, null, 0], ['total', 'crowd', .9, 1.8], [10.3, 'steps:stone', .8, 1.4],
  ['Army-Navy', 'cheer', .9, 2.2], ['game', 'whistle', .6], ['Traffic', 'honk', .9, null, -.4], [14.5, 'honk', .7, null, .5], ['Police', 'whistle', .7],
  ['shifts', 'clock', .7, 1.0], ['grumpy', 'boing', .5], [19.55, 'hit', .9], ['hate', 'thud', .8], ['rebrand', 'sparkle', .7], ['stick', 'subdrop', .9],
  ['appears', 'chime', .6], ['red', 'pencil', .7], ['black.', 'register', .9], ['nice', 'paper', .6], ["cop's", 'scratch', .5], ['biggest', 'cheer', .9, 1.8], ['legend', 'swell', .5],
];
export const music = { era: 'jazz', moods: [[0, 'warm'], [8.8, 'bright'], [17.5, 'tense'], [24.4, 'warm'], [32.3, 'big']], hits: [19.55] };
