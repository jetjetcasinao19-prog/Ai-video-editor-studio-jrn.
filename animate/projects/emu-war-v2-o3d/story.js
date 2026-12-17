// "Australia Declared War on Birds" — SAMPLE of the Dec 2026 crew pass (energetic cartoon voice, punchier script,
// more action in every shot). History's Strangest. Facts as in emu-war-o3d (Nat Geo, History Hit, Mental Floss,
// Australian Geographic, Wikipedia "Emu War"); "football players on a trick play" is our US comparison, not a quote.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'Australia Declared War on Birds', slug: 'emu-war-v2-o3d', voice: 'voice.mp3', duration: 32.33,
  pace: 1.25, pulse: .03, punch: .14, camSpeed: 2,
  hot: /war|birds|won|1932|veterans|wheat|thousand|emus|storm|everything|every|single|crop|army|meredith|machine|rounds|wrong|scatter|football|jams|truck|outrun|retreats|tanks|great|winning/i,
  hook: 'AUSTRALIA VS BIRDS', hookB: 'THE BIRDS WON',
  rehook: [18.3, 'WRONG!'],
  pops: [[8.0, '20,000 EMUS', 1.0]],
  freeze: [[13.6, 'MAJ. MEREDITH', 'Royal Australian Artillery', .9]],
  fx: [[10.5, 'punch', .3], [11.0, 'punch', .3], [11.3, 'punch', .3], [21.4, 'shake', .4], [23.9, 'shake', .4], [25.7, 'stamp:RETREAT', .5], [31.1, 'confetti', .6]],
  waitFor: [12.0, 28.2, 'WAIT FOR IT'],
  sources: [[0.6, 'National Geographic'], [13.4, 'History Hit · Mental Floss'], [26.3, 'Australian Geographic']],
  series: 'HISTORY’S STRANGEST', part: 1,
  cameo: { set: 'farm', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Team Emu or Team Army?',
  description: 'In 1932 Australia sent soldiers with machine guns after 20,000 crop-eating emus. The birds scattered, a gun jammed, they outran a truck — and the army retreated after a week.',
  thumbText: 'AUSTRALIA LOST TO BIRDS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#c8402e', '#e2b64a', '#f4ead0', '#9a7048', '#5a6a3a'], paletteStrength: .14,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const FARMER = i => ({ jacket: ['#8a6a4a', '#5a6a3a', '#a8743a'][i], inner: '#e8dcc0', hat: 'cap', hatColor: ['#c8a060', '#8a6a4a', '#5a4a3a'][i], hair: '#5a3a22', mustache: i !== 1, skin: ['#e8b890', '#f0c8a0', '#d8a878'][i] });
const MAJOR = { jacket: '#6a6a3a', inner: '#c8b890', tie: '#5a4a2a', hat: 'brodie', hatColor: '#6a6a3a', hair: '#3a2a20', mustache: true, skin: '#f0c8a0', face: 'long' };
const SOLDIER = i => ({ jacket: '#6a6a3a', inner: '#c8b890', hat: 'brodie', hatColor: '#5a5a30', hair: '#5a3a22', skin: ['#f0c8a0', '#e8b890'][i] });
// emus: live standees that stampede across (x wraps around), bob as they run, and scatter (z spreads) after `split`
const EMUS = n => Array.from({ length: n }, (_, i) => ({ name: 'emu' + i, w: 1.7, h: 1.7, frame: false, live: true, face: true, light: true, pos: [-8 + i * 2, .85, -2.5 - (i % 3) * 1.4], draw: C((g, w, h, t) => HK.emu(g, w, h, t + i * .37)) }));
const stampede = (n, from, k = 1, split = 99) => (t, set) => { for (let i = 0; i < n; i++) { const m = set.objs['emu' + i]?.mesh; if (!m) continue; const go = t > from, run = go ? (t - from) * (2.4 + (i % 3) * .6) * k : 0;
  m.position.x = ((-8 + i * 2 + run + 9) % 18 + 18) % 18 - 9; m.position.y = .85 + Math.abs(Math.sin((t + i) * 10)) * (go ? .16 : .03);
  m.position.z = -2.5 - (i % 3) * 1.4 + (t > split ? Math.sin(i * 2.1) * Math.min(3, (t - split) * 2) : 0); } };
const dash = (x0, x1, t0, t1) => t => x0 + (x1 - x0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));

const openCard = card({ bg: '#e9dfc8', title: 'AUSTRALIA VS EMUS', sub: '1932 · THE BIRDS WON', draw: HK.emu });
const cropCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'EVERY. SINGLE. CROP.', sub: '20,000 HUNGRY EMUS' })(g, w, h, u); g.save(); g.translate(w / 2, h * .58); HK.wheat(g, w * (1 - Math.min(.7, u * .9)), h); g.restore(); };
const armyCard = versus({ title: 'THE ARMY SENT', a: ['SOLDIERS', '3 MEN', '#5a6a3a'], b: ['AMMO', '10,000', '#8e2a30'] });
const tankCard = card({ bg: '#2f3a5a', title: '“LIKE TANKS”', sub: 'WHAT THE MAJOR SAID', color: '#f4ead0', subColor: GOLD, draw: HK.emu, lines: false });
const paperCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE GREAT EMU WAR', sub: 'WHAT THE PAPERS CALLED IT' })(g, w, h, u); g.save(); g.translate(w / 2, h * .56); g.rotate(-.04 + Math.min(1, u * 2) * .04); g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-w * .36, -h * .13, w * .72, h * .26); g.strokeRect(-w * .36, -h * .13, w * .72, h * .26);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`; g.fillText('EMUS OUTWIT', 0, -h * .05); g.fillText('THE ARMY', 0, h * .02); g.font = `${h * .02}px Georgia`; g.fillText('Western Australia, 1932', 0, h * .08); g.restore(); };

const outback = (o = {}) => ({ sky: 'golden', ground: 'dirt', mountains: 0xc89a6a, birds: true, ...o });
export const sets = {
  farm: (W, S) => W.outdoor(outback({ props: [['house', [-6, 0, -9]], ['fence', [-4, 0, -4]], ['fence', [4, 0, -4.6]], ['bush', [5, 0, -3]], ['sign', [3, 0, -2], { text: 'CAMPION, W.A.' }]],
    cards: EMUS(7), tick: stampede(7, 8.6, 1.2),
    people: [...[0, 1, 2].map(i => ({ who: FARMER(i), pos: [[-2, 0, -1.2], [.6, 0, -1.4], [2.6, 0, -1.6]][i], h: 2.4,
      act: t => t < 8.6 ? { expr: ['happy', 'proud', 'grin'][i], arm: ['wave', 'hips', 'hold'][i], hold: i === 2 ? HD(HK.wheat, 120) : undefined }
        : t < 11.8 ? { expr: ['furious', 'shock', 'angry'][i], arm: t % .5 < .25 ? 'up' : 'cover', x: [-2, .6, 2.6][i] + Math.sin(t * 9 + i) * .35, react: [[8.9 + i * .15, 'jump'], [10.5, 'jump'], [11.3, 'jump']] }
        : { expr: 'determined', arm: 'point', react: [[12.9 + i * .1, 'hop']] } }))] })),
  army: (W, S) => W.outdoor(outback({ props: [['tent', [-4, 0, -6]], ['crate', [3, 0, -2]], ['crate', [3.6, 0, -2.6]], ['sandbags', [0, 0, -3.6]]],
    people: [{ who: MAJOR, pos: [0, 0, -1.4], h: 2.5, talk: true, act: t => ({ x: t < 15.4 ? dash(-5, 0, 13.4, 14.4)(t) : 0, walk: t > 13.4 && t < 14.4, expr: t < 25 ? (t < 18 ? 'smug' : 'shock') : t < 26.2 ? 'tired' : 'furious', arm: t < 18 ? 'hips' : t < 25 ? 'cover' : 'point', react: [[14.4, 'hop'], [18.3, 'jump']] }) },
      ...[0, 1].map(i => ({ who: SOLDIER(i), pos: [-2 + i * 4, 0, -2.2], h: 2.3, act: t => ({ x: dash(-6 + i * 1.2, -2 + i * 4, 14.6 + i * .3, 15.6 + i * .3)(t), walk: t > 14.6 && t < 16, expr: t < 18 ? 'proud' : 'nervous', arm: t < 18 ? 'hips' : 'cover' }) }))] })),
  chase: (W, S) => W.outdoor(outback({ props: [['bush', [-5, 0, -6]], ['bush', [6, 0, -7]], ['mesa', [0, 0, -30]]], cards: EMUS(8), tick: stampede(8, 18.6, 1.6, 19.1),
    people: [...[0, 1].map(i => ({ who: SOLDIER(i), pos: [-3.4 + i * 1.4, 0, -.8], h: 2.3, act: t => ({ x: -3.4 + i * 1.4 + (t > 19 ? Math.min(3, (t - 19) * 2.2) : 0), walk: t > 19 && t < 20.4, expr: t < 21.4 ? 'determined' : t < 22 ? 'shock' : 'dizzy', arm: t < 21.4 ? 'point' : 'facepalm', react: [[21.6, 'jump']] }) }))] })),
  truck: (W, S) => W.outdoor(outback({ props: [['bush', [-5, 0, -6]], ['mesa', [0, 0, -30]], ['model', [-2, 0, -1.2], { name: 'car_1920s', scale: 1.2, rot: Math.PI / 2 }]], cards: EMUS(5), tick: stampede(5, 22.4, 2.6),
    people: [{ who: SOLDIER(0), pos: [-2.4, 1.1, -1.6], h: 2.1, act: t => ({ expr: t < 23.9 ? 'furious' : 'shock', arm: t < 23.9 ? 'point' : 'cover', react: [[23.9, 'jump']] }) }] })),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 30 ? 'smug' : 'laugh', arm: 'point', react: [[18.3, 'jump']] }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Australia declared war on birds. And the birds won!
  { at: 0, graphic: openCard },
  { set: 'chase', at: 1.5, tr: ['zoom', .3], ...S.cam.low({ target: [0, 1.2, -3], yaw: 15, d: 5 }), cover: false },
  // It's 1932. Thousands of World War One veterans are farming wheat in Western Australia.
  { set: 'farm', at: 2.5, tr: ['scroll', .9, '1932', 'WESTERN AUSTRALIA'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 4.6, 6], [0, 2.4, 2]], look: [0, 1.4, -1.4] }), cover: false },
  { set: 'farm', at: 4.6, ...S.cam.low({ target: [.6, H, -1.4], yaw: 20, d: 3.2 }), cover: false },
  { set: 'farm', at: 6.5, ...S.cam.side({ target: [2.6, H, -1.6], yaw: -30, d: 3.4 }), cover: false },
  // Then twenty thousand emus storm the farms and eat everything.
  { set: 'farm', at: 7.8, tr: ['whip', .28], ...S.cam.high({ target: [0, 1.2, -3], yaw: -15, d: 8 }), cover: false },
  { set: 'farm', at: 9.3, ...S.cam.crash({ target: [.6, H, -1.4], dir: [.15, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  // Every. Single. Crop.
  { at: 10.4, graphic: cropCard },
  // So the farmers call in the army!
  { set: 'farm', at: 11.8, tr: ['whip', .28], ...S.cam.low({ target: [0, H, -1.4], yaw: -10, d: 4.6 }), cover: false },
  // Major Meredith rolls up with two soldiers, two machine guns, and ten thousand rounds.
  { set: 'army', at: 13.3, tr: ['whip', .28], ...S.cam.side({ target: [-1.5, H, -1.4], yaw: 25, d: 5 }), cover: false },
  { set: 'army', at: 14.9, ...S.cam.push({ target: [0, H, -1.6], d0: 7, d1: 4.6 }), cover: false },
  { at: 16.5, graphic: armyCard },
  // Easy win, right? Wrong!
  { set: 'army', at: 17.6, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -1.4], dir: [.1, .05, 1], d0: 4, d1: 2.4 }), cover: false },
  // The emus scatter like football players on a trick play.
  { set: 'chase', at: 18.7, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 9, 12], [0, 6, 7], [-1, 4, 4]], look: [0, 1, -3] }), cover: false },
  { set: 'chase', at: 20.2, ...S.cam.low({ target: [0, 1.2, -3.4], yaw: 25, d: 6 }), cover: false },
  // A gun jams.
  { set: 'chase', at: 21.2, ...S.cam.high({ target: [-.5, 1.2, -1.6], yaw: 20, d: 6.5 }), cover: false },
  // They chase them in a truck. The emus outrun the truck!
  { set: 'truck', at: 22.0, tr: ['whip', .28], ...S.cam.side({ target: [0, 1.2, -2], yaw: 25, d: 6.5 }), cover: false },
  { set: 'truck', at: 23.6, ...S.cam.side({ target: [0, 1.2, -2.2], yaw: -30, d: 7 }), cover: false },
  // After one week, the army retreats.
  { set: 'army', at: 24.4, tr: ['page', .4], ...S.cam.pull({ target: [0, H, -1.6], yaw: 10, d: 5 }), cover: false },
  // The Major says these birds fight like tanks.
  { set: 'army', at: 26.0, ...S.cam.low({ target: [0, H, -1.4], yaw: -20, d: 2.8 }), cover: false },
  { at: 27.2, graphic: tankCard },
  // Newspapers call it the Great Emu War.
  { at: 28.2, tr: ['page', .4], graphic: paperCard },
  // And the emus? Still winning.
  { set: 'farm', at: 30.0, tr: ['whip', .28], ...S.cam.orbit({ target: [0, 1.2, -3], r: 7, from: 30, to: -10 }), cover: false },
  // All because Australia → back to the opening card
  { at: 31.5, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[2.7, 4.6, 'WWI VETERANS', 'now wheat farmers']];
export const sfx = S => [
  [.1, 'trumpet', .6], [1.6, 'gallop', .6], [2.6, 'whoosh', .5], [4.7, 'ding', .4], [7.9, 'gallop', .7], [8.9, 'gasp', .5], [9.4, 'whoosh', .4], [10.5, 'hit', .6], [11.0, 'hit', .6], [11.3, 'hit', .7],
  [11.9, 'whistle', .5], [13.4, 'steps:stone', .5], [14.5, 'trumpet', .6], [16.6, 'stamp', .5], [17.7, 'riser', .4], [18.3, 'buzzer', .7], [18.8, 'gallop', .8], [20.3, 'boing', .5],
  [21.6, 'thud', .7], [22.1, 'honk', .7], [23.9, 'boing', .6], [24.5, 'paper', .4], [25.7, 'stamp', .6], [27.3, 'impact', .5], [28.3, 'paper', .5], [30.1, 'laugh', .5], [31.6, 'trumpet', .5],
];
export const music = { era: 'march', moods: [[0, 'big'], [2.5, 'bright'], [7.8, 'tense'], [13.3, 'big'], [18.3, 'tense'], [24.4, 'calm'], [28.2, 'bright']], hits: [18.3] };
