// "Vikings Never Wore Horned Helmets" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 7.
// The only near-complete Viking-age helmet found (Gjermundbu, Norway) is a plain iron cap with a spectacle guard, no
// horns; horns would be a liability in a fight; the image comes from Carl Emil Doepler's costumes for the first full
// Bayreuth staging of Wagner's Ring cycle in 1876 (horns and wings); painters, books and ads copied it; within about
// 20 years horns meant Vikings; fans still wear them; loop. No real opera poster or costume sketch is copied.
//
// Facts (two sources each): History.com; National Geographic; Snopes; Wikipedia "Horned helmet" / "Carl Emil Doepler";
// Mental Floss; Roberta Frank, "The Invention of the Viking Horned Helmet".
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'Vikings Never Wore Horned Helmets', slug: 'viking-helmets-o3d', voice: 'voice.mp3', duration: 31.25,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /vikings?|never|horned|helmets?|archaeologists|one|plain|iron|horns|terrible|grab|opera|1876|wagner|ring|doepler|wings|stage|painters|ads|twenty|fans/i,
  hook: 'VIKINGS HAD NO HORNS', hookB: 'BLAME AN OPERA',
  rehook: [10.6, 'SO WHERE DID HORNS COME FROM?'],
  pops: [[13.7, '1876', 1.0]],
  freeze: [[18.6, 'C. E. DOEPLER', 'costume designer', 1.0]],
  fx: [[7.0, 'stamp:NO HORNS', .5], [21.3, 'confetti', .4]],
  waitFor: [5.8, 23.6, 'WAIT FOR IT'],
  sources: [[2.7, 'History.com · Nat Geo'], [14.3, 'Snopes'], [24.2, 'Mental Floss']],
  series: 'HISTORY’S STRANGEST', part: 7,
  cameo: { set: 'longhouse', pos: [5, 0, -4.4], h: .6 },
  question: 'What other myth came from a costume?',
  description: 'The only near-complete Viking helmet ever found is a plain iron cap — no horns. The horns came from costumes for Wagner’s opera the Ring in 1876. Within twenty years, horns meant Vikings.',
  thumbText: 'VIKINGS HAD NO HORNS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#5a6a7a', '#5a4a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const VIKING = i => ({ jacket: ['#5a4a3a', '#3a4a5a', '#6a3a2a'][i], inner: '#c8b890', belt: '#3a2a1a', beard: ['#c8702a', '#e2b64a', '#5a3a22'][i], hair: ['#c8702a', '#e2b64a', '#5a3a22'][i], skin: ['#f0c8a0', '#f0d0b0', '#e8b890'][i] });
const PROF = { jacket: '#5a4a3a', inner: '#f4f0e6', tie: '#3a5a3a', hair: '#9a9a9a', glasses: true, skin: '#f0c8a0', face: 'long' };
const DOEPLER = { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#8e2a30', hair: '#e8e4dc', beard: '#e8e4dc', skin: '#f0c8a0', face: 'wide' };
const SINGER = i => ({ jacket: ['#8e2a30', '#2f3a6a', '#3a5a3a'][i], inner: '#e2b64a', robe: 190, cape: ['#5a2a3a', '#1d2a4a', '#2a3a2a'][i], beard: i === 0 ? '#3a2a20' : undefined, hair: ['#3a2a20', '#e2b64a', '#c8702a'][i], dress: i === 1, skin: '#f0c8a0' });
const horns = (who, t) => HD(HK.hornHelmet, 160);
const FAN = i => ({ jacket: ['#c8402e', '#f4f0e6', '#2f5d8a', '#e2b64a'][i], inner: ['#f4f0e6', '#c8402e', '#e2b64a', '#2f5d8a'][i], hat: 'cap', hatColor: ['#c8402e', '#2f5d8a', '#e2b64a', '#f4f0e6'][i], hair: ['#e2b64a', '#c8702a', '#3a2a20', '#e2b64a'][i], skin: '#f0d0b0' });

const openCard = card({ bg: '#e9dfc8', title: 'VIKINGS NEVER WORE', sub: 'HORNED HELMETS', draw: HK.hornHelmet, st: 'MYTH' });
const realCard = card({ bg: '#f2ead8', title: 'THE REAL HELMET', sub: 'PLAIN IRON · NORWAY', draw: HK.plainHelmet });
const fightCard = versus({ title: 'HORNS IN A FIGHT?', a: ['EASY TO', 'GRAB', '#8e2a30'], b: ['EASY TO', 'KNOCK OFF', '#5a4a3a'] });
const operaCard = card({ bg: '#2f3a5a', title: 'THE RING · 1876', sub: 'HORNS FOR THE STAGE', color: '#f4ead0', subColor: GOLD, draw: HK.hornHelmet, lines: false });
const spreadCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE LOOK SPREAD', sub: 'IN ABOUT 20 YEARS' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`;
  ['PAINTINGS', 'BOOKS', 'ADS'].forEach((t, i) => { if (u * 3 > i) { g.fillStyle = [RED, INK, '#2f5d8a'][i]; g.fillText('+ ' + t, w / 2, h * (.46 + i * .08)); } }); };

export const sets = {
  longhouse: (W, S) => W.room({ w: 11, d: 8, h: 4.6, wall: '#7a5a3a', wallTex: 'planks', floor: 'planks', window: 'day', lamp: true, grade: ['#ff9050', .14], props: [['fireplace', [3.4, 0, -3.6]], ['barrel', [-3.6, 0, -3]], ['table', [0, 0, -3]]],
    people: [...[0, 1, 2].map(i => ({ who: VIKING(i), pos: [-2 + i * 2, 0, -1.8 - (i % 2) * .6], h: 2.5, act: t => ({ expr: ['proud', 'grin', 'determined'][i], arm: ['hips', 'cheer', 'hold'][i], hold: i === 2 ? HD(HK.sword, 130) : undefined }) }))] }),
  museum: (W, S) => W.room({ w: 11, d: 8, h: 4.6, wall: '#e8e0d0', floor: 'marble', window: 'day', lamp: true, props: [['frame', [0, 2.8, -3.9], { w: 1.4, h: 1, draw: realCard }], ['table', [0, 0, -2.6]], ['sign', [3, 0, -2.4], { text: 'OSLO MUSEUM' }]],
    people: [{ who: PROF, pos: [-1.4, 0, -1.6], h: 2.4, talk: true, act: t => ({ expr: t < 7 ? 'think' : 'smug', arm: t < 7 ? 'chin' : 'point', hold: HD(HK.plainHelmet, 110) }) }] }),
  opera: (W, S) => W.room({ w: 14, d: 10, h: 6, wall: '#5a1a2a', floor: 'planks', lamp: true, grade: ['#ff7040', .18], props: [['chandelier', [0, 5, -2]], ['frame', [-4, 3.2, -4.8], { w: 1.4, h: 1, draw: operaCard }], ['sign', [4, 0, -3], { text: 'BAYREUTH 1876' }]],
    crowds: [{ center: [0, 0, -.4], n: 8, spread: [10, .8], era: '1860s', h: 2.1, exprs: ['starstruck', 'happy', 'shock'], cheer: [[21.6, 23.4]] }],
    people: [...[0, 1, 2].map(i => ({ who: SINGER(i), pos: [-2.4 + i * 2.4, .5, -3.6], h: 2.5, act: t => ({ expr: ['furious', 'proud', 'determined'][i], arm: ['up', 'present', 'point'][i], hold: t > 20.2 ? HD(HK.hornHelmet, 150) : undefined }) }))] }),
  workshop: (W, S) => LIB.office1930(W, { props: [['easel', [1.6, 0, -2.4]], ['shelf', [-3.6, 0, -3.4]]],
    people: [{ who: DOEPLER, pos: [-.6, 0, -1.6], h: 2.4, act: t => ({ expr: t < 20.5 ? 'think' : 'proud', arm: t < 20.5 ? 'paint' : 'present', hold: t < 20.5 ? 'brush' : HD(HK.hornHelmet, 140) }) }] }),
  stadium: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', props: [['billboard', [0, 0, -10], { draw: openCard }]],
    people: [...[0, 1, 2, 3].map(i => ({ who: FAN(i), pos: [-2.6 + i * 1.8, 0, -2 - (i % 2) * .8], h: 2.3, act: t => ({ expr: ['laugh', 'grin', 'happy', 'starstruck'][i], arm: 'cheer', hold: HD(HK.hornHelmet, 120) }) }))] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Vikings never wore horned helmets.
  { at: 0, graphic: openCard },
  // You see, archaeologists have found only one nearly complete Viking helmet.
  { set: 'longhouse', at: 1.9, tr: ['zoom', .3], ...S.cam.orbit({ target: [0, 1.5, -2], r: 5.6, from: 25, to: -10 }), cover: false },
  { set: 'museum', at: 3.6, tr: ['whip', .28], ...S.cam.push({ target: [-1.4, H, -1.6], d0: 5, d1: 3 }), cover: false },
  // It's a plain iron cap. No horns.
  { at: 5.8, graphic: realCard },
  // Horns would be terrible in a fight. Easy to grab. Easy to knock off.
  { set: 'longhouse', at: 7.5, tr: ['whip', .28], ...S.cam.low({ target: [0, H, -2], yaw: 15, d: 4.4 }), cover: false },
  { at: 8.8, graphic: fightCard },
  // So where did the horns come from? An opera.
  { set: 'host', at: 10.6, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  // In 1876, Richard Wagner premiered his giant Norse opera, The Ring, in Germany.
  { set: 'opera', at: 13.6, tr: ['scroll', .9, '1876', 'BAYREUTH, GERMANY'], ...S.cam.drone({ points: [[0, 5, 6], [0, 3.6, 2.6], [0, 2.8, .6]], look: [0, 2, -3.6] }), cover: false },
  { set: 'opera', at: 16.0, ...S.cam.high({ target: [-1.2, 2, -3.6], yaw: 15, d: 6 }), cover: false },
  // His costume designer, Carl Emil Doepler, gave the characters helmets with horns. And wings.
  { set: 'workshop', at: 17.7, tr: ['whip', .28], ...S.cam.push({ target: [-.6, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { set: 'workshop', at: 20.4, ...S.cam.side({ target: [-.6, H, -1.6], yaw: 25, d: 3.6 }), cover: false },
  // It looked amazing on stage.
  { set: 'opera', at: 22.2, tr: ['zoom', .3], ...S.cam.high({ target: [0, 1.6, -3], yaw: 0, d: 7.5 }), cover: false },
  // Soon painters, books and ads copied the look. Within twenty years, horns meant Vikings.
  { at: 23.6, tr: ['page', .4], graphic: spreadCard },
  // Even Scandinavian sports fans wear them today.
  { set: 'stadium', at: 27.8, tr: ['whip', .28], ...S.cam.low({ target: [0, H, -2.2], yaw: 15, d: 5 }), cover: false },
  // But remember, real → back to the opening card
  { at: 30.3, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[3.8, 5.8, 'GJERMUNDBU HELMET', 'found in Norway, 1943']];
export const sfx = S => [
  [.1, 'gong', .5], [2.0, 'clink', .4], [3.7, 'steps:wood', .4], [5.9, 'ding', .5], [7.1, 'stamp', .5], [7.6, 'clink', .4], [8.9, 'pop', .5], [10.7, 'riser', .4], [13.7, 'trumpet', .6],
  [16.1, 'swell', .5], [17.8, 'pencil', .4], [20.5, 'sparkle', .6], [22.3, 'applause', .7], [23.7, 'pop', .5], [25.0, 'pop', .5], [26.4, 'pop', .5], [27.9, 'cheer', .6], [30.4, 'gong', .4],
];
export const music = { era: 'orchestral', moods: [[0, 'big'], [1.9, 'warm'], [7.5, 'bright'], [10.6, 'tense'], [13.6, 'big'], [23.6, 'bright'], [27.8, 'big']], hits: [13.7] };
