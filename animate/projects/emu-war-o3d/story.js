// "Australia Lost a War to Emus" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 1.
// 1932, Campion district, Western Australia: WWI veterans farming wheat; ~20,000 emus eat the crops; the farmers ask
// for machine guns; Major G.P.W. Meredith, two soldiers, two Lewis guns, 10,000 rounds; emus scatter in small groups,
// a gun jams, a gun on a truck can't keep up; withdrawn after about a week; Meredith's "invulnerability of tanks";
// papers call it the Emu War; the emus remain; loop. No gore: emus run, nobody is shown hit.
//
// Facts (two sources each): Wikipedia "Emu War"; National Geographic; Mental Floss; History Hit; Australian Geographic;
// Scientific American blog. ~20,000 emus; Nov 2 1932 start; two Lewis guns, 10,000 rounds; Sgt McMurray & Gunner
// O'Halloran; gun jammed; truck-mounted gun; withdrawn Nov 8; Meredith quote about tanks.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'Australia Lost a War to Emus', slug: 'emu-war-o3d', voice: 'voice.mp3', duration: 33.16,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /1932|australia|war|emus|lost|veterans|wheat|20,000|crops|machine|meredith|10,000|ran|jammed|truck|faster|tanks|emu/i,
  hook: 'AUSTRALIA LOST A WAR', hookB: 'TO EMUS',
  rehook: [18.0, 'THE EMUS FOUGHT BACK'],
  pops: [[8.5, '20,000 EMUS', 1.0]],
  freeze: [[13.8, 'MAJ. MEREDITH', 'Royal Australian Artillery', 1.0]],
  fx: [[20.2, 'shake', .4], [24.4, 'stamp:RETREAT', .5]],
  waitFor: [11.1, 27.7, 'WAIT FOR IT'],
  sources: [[0.6, 'National Geographic'], [13.1, 'History Hit · Mental Floss'], [25.4, 'Australian Geographic']],
  series: 'HISTORY’S STRANGEST', part: 1,
  cameo: { set: 'farm', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Who really won the Emu War?',
  description: 'In 1932 Australia sent soldiers with machine guns to stop 20,000 crop-eating emus. The birds scattered, a gun jammed, and the army pulled out after a week. The newspapers called it the Emu War.',
  thumbText: 'AUSTRALIA LOST TO EMUS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#c8402e', '#e2b64a', '#f4ead0', '#9a7048', '#5a6a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const FARMER = i => ({ jacket: ['#8a6a4a', '#5a6a3a', '#a8743a'][i], inner: '#e8dcc0', hat: 'cap', hatColor: ['#c8a060', '#8a6a4a', '#5a4a3a'][i], hair: '#5a3a22', mustache: i !== 1, skin: ['#e8b890', '#f0c8a0', '#d8a878'][i] });
const MAJOR = { jacket: '#6a6a3a', inner: '#c8b890', tie: '#5a4a2a', hat: 'cap', hatColor: '#6a6a3a', hair: '#3a2a20', mustache: true, skin: '#f0c8a0', face: 'long' };
const SOLDIER = i => ({ jacket: '#6a6a3a', inner: '#c8b890', hat: 'brodie', hatColor: '#5a5a30', hair: '#5a3a22', skin: ['#f0c8a0', '#e8b890'][i] });
// emus as live standees; each runs across on its own path (x0, speed, z)
const EMUS = n => Array.from({ length: n }, (_, i) => ({ name: 'emu' + i, w: 1.7, h: 1.7, frame: false, live: true, face: true, light: true, pos: [-6 + i * 1.6, .85, -2.5 - (i % 3) * 1.4], draw: C((g, w, h, t) => HK.emu(g, w, h, t + i * .37)) }));
const runEmus = (n, from, k = 1) => (t, set) => { for (let i = 0; i < n; i++) { const m = set.objs['emu' + i]?.mesh; if (!m) continue; const run = t > from ? (t - from) * (2.2 + (i % 3) * .5) * k : 0; m.position.x = -6 + i * 1.6 + run; m.position.y = .85 + Math.abs(Math.sin((t + i) * 9)) * (t > from ? .12 : .03); } };

const openCard = card({ bg: '#e9dfc8', title: 'AUSTRALIA VS EMUS', sub: '1932 · THE EMUS WON', draw: HK.emu });
const cropCard = card({ bg: '#f2ead8', title: '20,000 EMUS', sub: 'VS THE WHEAT FARMS', draw: HK.wheat });
const armyCard = versus({ title: 'THE ARMY SENT', a: ['SOLDIERS', '3 MEN', '#5a6a3a'], b: ['AMMO', '10,000', '#8e2a30'] });
const tankCard = card({ bg: '#2f3a5a', title: '“LIKE TANKS”', sub: 'WHAT THE MAJOR SAID', color: '#f4ead0', subColor: GOLD, draw: HK.emu, lines: false });
const paperCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE EMU WAR', sub: 'WHAT THE PAPERS CALLED IT' })(g, w, h, u); g.save(); g.translate(w / 2, h * .56); g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-w * .36, -h * .13, w * .72, h * .26); g.strokeRect(-w * .36, -h * .13, w * .72, h * .26);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`; g.fillText('EMUS OUTWIT', 0, -h * .05); g.fillText('THE ARMY', 0, h * .02); g.font = `${h * .02}px Georgia`; g.fillText('Western Australia, 1932', 0, h * .08); g.restore(); };

const outback = (o = {}) => ({ sky: 'golden', ground: 'dirt', mountains: 0xc89a6a, birds: true, ...o });
export const sets = {
  farm: (W, S) => W.outdoor(outback({ props: [['house', [-6, 0, -9]], ['fence', [-4, 0, -4]], ['fence', [4, 0, -4.6]], ['bush', [5, 0, -3]], ['sign', [3, 0, -2], { text: 'CAMPION, W.A.' }]],
    cards: EMUS(6), tick: runEmus(6, 99),
    people: [...[0, 1, 2].map(i => ({ who: FARMER(i), pos: [[-2, 0, -1.2], [.6, 0, -1.4], [2.6, 0, -1.6]][i], h: 2.4, act: t => ({ expr: t < 11 ? ['angry', 'worried', 'furious'][i] : 'determined', arm: t < 11 ? ['point', 'facepalm', 'up'][i] : 'point', react: [[8.6 + i * .2, 'jump']] }) }))] })),
  army: (W, S) => W.outdoor(outback({ props: [['tent', [-4, 0, -6]], ['crate', [3, 0, -2]], ['crate', [3.6, 0, -2.6]], ['sandbags', [0, 0, -3.6]]],
    people: [{ who: MAJOR, pos: [0, 0, -1.4], h: 2.5, talk: true, act: t => ({ expr: t < 24 ? 'determined' : t < 26 ? 'tired' : 'shock', arm: t < 24 ? 'point' : 'facepalm' }) },
      ...[0, 1].map(i => ({ who: SOLDIER(i), pos: [-2 + i * 4, 0, -2.2], h: 2.3, act: t => ({ expr: t < 18 ? 'proud' : 'nervous', arm: t < 18 ? 'hips' : 'cover' }) }))] })),
  chase: (W, S) => W.outdoor(outback({ props: [['bush', [-5, 0, -6]], ['bush', [6, 0, -7]], ['mesa', [0, 0, -30]]], cards: EMUS(7), tick: runEmus(7, 18, 1.4),
    people: [...[0, 1].map(i => ({ who: SOLDIER(i), pos: [-3.4 + i * 1.4, 0, -.8], h: 2.3, act: t => ({ expr: t < 20.2 ? 'determined' : t < 21 ? 'shock' : 'dizzy', arm: t < 20.2 ? 'point' : 'facepalm', react: [[20.4, 'jump']] }) }))] })),
  truck: (W, S) => W.outdoor(outback({ props: [['bush', [-5, 0, -6]], ['mesa', [0, 0, -30]], ['model', [-2, 0, -1.2], { name: 'car_1920s', scale: 1.2, rot: Math.PI / 2 }]], cards: EMUS(5), tick: runEmus(5, 20.8, 2.2),
    people: [{ who: SOLDIER(0), pos: [-2.4, 1.1, -1.6], h: 2.1, act: t => ({ expr: 'furious', arm: 'point' }) }] })),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // In 1932, Australia went to war with emus. And lost.
  { at: 0, graphic: openCard },
  { set: 'chase', at: 1.6, tr: ['zoom', .3], ...S.cam.low({ target: [0, 1.2, -3], yaw: 15, d: 5 }), cover: false },
  // You see, after World War One, veterans became wheat farmers in Western Australia.
  { set: 'farm', at: 3.4, tr: ['scroll', .9, 'AFTER WWI', 'WESTERN AUSTRALIA'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 4.6, 6], [0, 2.4, 2]], look: [0, 1.4, -1.4] }), cover: false },
  { set: 'farm', at: 5.8, ...S.cam.low({ target: [.6, H, -1.4], yaw: 20, d: 3.2 }), cover: false },
  // Then about 20,000 emus showed up and started eating their crops.
  { set: 'farm', at: 7.7, ...S.cam.high({ target: [0, 1.2, -3], yaw: -15, d: 8 }), cover: false },
  { at: 9.6, graphic: cropCard },
  // So the farmers asked for machine guns.
  { set: 'farm', at: 11.1, ...S.cam.crash({ target: [2.6, H, -1.6], dir: [-.2, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  // The army sent Major Meredith, two soldiers, two machine guns, and 10,000 rounds of ammunition.
  { set: 'army', at: 13.1, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.4], d0: 6, d1: 3.4 }), cover: false },
  { at: 15.8, graphic: armyCard },
  // But the emus split into tiny groups and ran. One gun jammed.
  { set: 'chase', at: 18.0, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 9, 12], [0, 6, 7], [-1, 4, 4]], look: [0, 1, -3] }), cover: false },
  { set: 'chase', at: 19.9, ...S.cam.side({ target: [-2.7, H, -.8], yaw: 25, d: 3.6 }), cover: false },
  // They mounted a gun on a truck, but the birds were faster.
  { set: 'truck', at: 21.0, tr: ['whip', .28], ...S.cam.side({ target: [0, 1.2, -2], yaw: 25, d: 6.5 }), cover: false },
  // After a week, the army pulled out.
  { set: 'army', at: 23.3, tr: ['page', .4], ...S.cam.pull({ target: [0, H, -1.6], yaw: 10, d: 5 }), cover: false },
  // The Major said the emus could face machine guns like tanks.
  { set: 'army', at: 24.8, ...S.cam.low({ target: [0, H, -1.4], yaw: -20, d: 2.8 }), cover: false },
  { at: 26.6, graphic: tankCard },
  // Newspapers called it the Emu War.
  { at: 27.7, tr: ['page', .4], graphic: paperCard },
  // And the emus? They're still there.
  { set: 'farm', at: 29.4, tr: ['whip', .28], ...S.cam.orbit({ target: [0, 1.2, -3], r: 7, from: 30, to: -10 }), cover: false },
  // And that's the story of how, in 1932, → back to the opening card
  { at: 30.7, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[3.6, 5.8, 'WWI VETERANS', 'now wheat farmers']];
export const sfx = S => [
  [.1, 'trumpet', .5], [1.7, 'gallop', .5], [3.5, 'whoosh', .5], [5.9, 'ding', .4], [7.8, 'gallop', .5], [9.7, 'pop', .5], [11.2, 'gasp', .4], [13.2, 'trumpet', .6], [15.9, 'stamp', .5],
  [18.1, 'gallop', .7], [20.3, 'thud', .6], [20.5, 'boing', .5], [21.1, 'honk', .6], [22.4, 'gallop', .5], [23.4, 'paper', .4], [24.5, 'stamp', .6], [26.7, 'impact', .5], [27.8, 'paper', .5],
  [29.5, 'laugh', .4], [30.8, 'trumpet', .5],
];
export const music = { era: 'march', moods: [[0, 'bright'], [3.4, 'warm'], [7.7, 'tense'], [13.1, 'big'], [18.0, 'tense'], [23.3, 'calm'], [27.7, 'bright']], hits: [20.3] };
