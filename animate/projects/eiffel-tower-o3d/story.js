// "The Eiffel Tower Was Supposed to Be Torn Down" — 2.5D STICKMAN CARTOON (origin3d). History's Strangest, part 5.
// Built for the 1889 World's Fair; Gustave Eiffel held only a 20-year permit, after which Paris could dismantle it;
// artists called it monstrous and useless; Eiffel made it a lab (weather, wind, radio); 1898 first radio signal from
// it (Ducretet); the army used it for radio links to its bases; 1910 permit extended 70 years; loop. The tower is a
// public landmark drawn in our own simple style; no logo or trademark is shown.
//
// Facts (two sources each): toureiffel.paris (official site); History.com; Chemins de mémoire (French government);
// Science News Explores; France.fr. 20-year permit; artists' protest ("useless and monstrous"); 1898 Ducretet signal;
// 1903 links to military bases; 1910 70-year extension.
import { LIB } from '../../origin3d/library.js';
import { card, versus, HK, INK, RED, GOLD } from '../history-kit.js';
export const meta = {
  title: 'The Eiffel Tower Was Supposed to Be Torn Down', slug: 'eiffel-tower-o3d', voice: 'voice.mp3', duration: 32.76,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /eiffel|tower|torn|1889|fair|paris|20-year|permit|apart|monstrous|useless|lab|weather|wind|radio|1898|army|1910|70|nobody/i,
  hook: 'THE EIFFEL TOWER?', hookB: 'IT WAS MEANT TO GO',
  rehook: [18.7, 'THEN CAME RADIO'],
  pops: [[7.8, '20 YEARS', 1.0]],
  freeze: [[6.8, 'G. EIFFEL', 'engineer', 1.0]],
  fx: [[13.3, 'shake', .3], [29.8, 'stamp:SAVED', .5]],
  waitFor: [10.5, 27.5, 'WAIT FOR IT'],
  sources: [[3.3, 'toureiffel.paris'], [11.7, 'History.com'], [19.6, 'Chemins de mémoire']],
  series: 'HISTORY’S STRANGEST', part: 5,
  cameo: { set: 'fair', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Should it have come down?',
  description: 'The Eiffel Tower was built for the 1889 World’s Fair with only a 20-year permit. Artists called it monstrous. Gustave Eiffel saved it by turning it into a science lab — and radio made Paris need it.',
  thumbText: 'IT WAS MEANT TO COME DOWN', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#2f5d8a', '#7a5a3a'], paletteStrength: .16,
};
const C = f => (g, w, h, t) => { g.save(); g.translate(w / 2, h / 2); f(g, w, h, t); g.restore(); };
const EIFFEL = { jacket: '#2a2a30', inner: '#f4f0e6', tie: '#8e2a30', hat: 'tophat', hatColor: '#1d1d1d', hair: '#9a9a9a', beard: '#9a9a9a', skin: '#f0c8a0', face: 'wide' };
const ARTIST = i => ({ jacket: ['#5a2a3a', '#2f3a6a', '#3a5a3a'][i], inner: '#f4f0e6', hat: 'beret', hatColor: ['#1d1d1d', '#8e2a30', '#2a2a30'][i], mustache: i !== 1, hair: ['#3a2a20', '#c8702a', '#1d1816'][i], skin: '#f0c8a0' });
const OFFICER = { jacket: '#2f3a6a', inner: '#c8402e', hat: 'cap', hatColor: '#c8402e', mustache: true, hair: '#3a2a20', skin: '#f0c8a0' };
const towerCard = { name: 'tower', w: 9, h: 12, frame: false, light: true, pos: [0, 6, -14], draw: C((g, w, h) => HK.eiffel(g, w * 2.1, h)) };
const radioCard = { name: 'radio', w: 8, h: 8, frame: false, live: true, pos: [0, 11.2, -13.9], draw: C((g, w, h, t) => { if (t > 18.7) HK.radio(g, w * 1.6, h, t); }) };

const openCard = card({ bg: '#e9dfc8', title: 'THE EIFFEL TOWER', sub: 'WAS MEANT TO COME DOWN', draw: HK.eiffel });
const permitCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE PERMIT', sub: 'PARIS, 1889' })(g, w, h, u); g.save(); g.translate(w / 2, h * .56); g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-w * .34, -h * .13, w * .68, h * .26); g.strokeRect(-w * .34, -h * .13, w * .68, h * .26);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `${h * .05}px "Archivo Black"`; g.fillText('20 YEARS', 0, -h * .03); g.font = `${h * .022}px Georgia`; g.fillText('then the city may take it down', 0, h * .04); g.restore(); };
const hateCard = versus({ title: 'THE CRITICS SAID', a: ['ARTISTS', 'MONSTROUS', '#8e2a30'], b: ['AND', 'USELESS', '#5a4a3a'] });
const labCard = (g, w, h, u) => { card({ bg: '#2f3a5a', title: 'A GIANT LAB', sub: 'EIFFEL’S PLAN TO SAVE IT', color: '#f4ead0', subColor: GOLD, lines: false })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .045}px "Archivo Black"`;
  ['WEATHER', 'WIND', 'RADIO'].forEach((t, i) => { if (u * 3 > i) { g.fillStyle = i === 2 ? GOLD : '#f4ead0'; g.fillText(t, w / 2, h * (.46 + i * .08)); } }); };
const extCard = versus({ title: 'THE PERMIT', a: ['1889', '20 YEARS', '#5a4a3a'], b: ['1910', '+70 YEARS', '#2f5d8a'] });

export const sets = {
  fair: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', town: '1860s', townRadius: [20, 36], trees: 8, birds: true, cards: [towerCard, radioCard],
    props: [['lamppost', [-3, 0, -2]], ['lamppost', [3.4, 0, -2.2]], ['sign', [-2.2, 0, -3.4], { text: 'PARIS 1889' }]],
    crowds: [{ center: [0, 0, -4], n: 10, spread: [9, 2], era: '1860s', h: 2.1, exprs: ['starstruck', 'happy', 'shock'], cheer: [[3.3, 6.2]] }],
    people: [{ who: EIFFEL, pos: [-1.6, 0, -1.4], h: 2.5, talk: true, act: t => ({ expr: t < 10.5 ? 'proud' : t < 14 ? 'worried' : t < 25.7 ? 'determined' : 'grin', arm: t < 10.5 ? 'present' : t < 14 ? 'chin' : t < 25.7 ? 'point' : 'cheer', react: [[27.8, 'jump']] }) }] }),
  cafe: (W, S) => LIB.street1860(W, { sky: 'day', traffic: [], props: [['table', [0, 0, -2]], ['chair', [-1, 0, -2]], ['chair', [1, 0, -2]], ['frame', [0, 2.6, -3.6], { w: 1.4, h: 1, draw: openCard }]],
    people: [...[0, 1, 2].map(i => ({ who: ARTIST(i), pos: [-1.8 + i * 1.8, 0, -1.4], h: 2.3, act: t => ({ expr: ['disgust', 'furious', 'angry'][i], arm: ['point', 'facepalm', 'up'][i], bubble: i === 1 && t > 12.6 && t < 13.6 ? { text: 'Monstrous!', kind: 'shout' } : null }) }))] }),
  lab: (W, S) => LIB.lab1980(W, { props: [['radio', [1.6, 1, -2.6]]],
    people: [{ who: EIFFEL, pos: [0, 0, -1.4], h: 2.5, act: t => ({ expr: 'determined', arm: t % 1.4 < .7 ? 'paint' : 'present', hold: 'pen' }) }] }),
  base: (W, S) => W.outdoor({ sky: 'day', ground: 'dirt', props: [['tent', [-3, 0, -5]], ['tent', [3, 0, -6]], ['radio', [0, 1, -2.4]], ['table', [0, 0, -2.4]]],
    people: [{ who: OFFICER, pos: [-1.2, 0, -1.6], h: 2.4, act: t => ({ expr: 'starstruck', arm: 'hold', hold: 'phone' }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The Eiffel Tower was supposed to be torn down.
  { at: 0, graphic: openCard },
  // You see, it was built for the 1889 World's Fair in Paris.
  { set: 'fair', at: 2.2, tr: ['scroll', .9, '1889', 'PARIS'], ...S.cam.drone({ points: [[-8, 3, 10], [-3, 4, 4], [0, 6, 0]], look: [0, 7, -14] }), cover: false },
  { set: 'fair', at: 4.6, ...S.cam.low({ target: [0, 5, -14], yaw: 15, d: 14 }), cover: false },
  // And Gustave Eiffel only got a 20-year permit. After that, the city could take it apart.
  { set: 'fair', at: 6.4, ...S.cam.low({ target: [-1.6, H, -1.4], yaw: 20, d: 3.2 }), cover: false },
  { at: 7.8, graphic: permitCard },
  // Plenty of people wanted that. Famous artists called it monstrous and useless.
  { set: 'cafe', at: 10.5, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.4], d0: 6, d1: 4 }), cover: false },
  { set: 'cafe', at: 12.4, ...S.cam.crash({ target: [0, H, -1.4], dir: [.1, .05, 1], d0: 4, d1: 2.4 }), cover: false },
  { at: 13.5, graphic: hateCard },
  // So Eiffel needed a reason to keep it. He turned it into a giant lab. Weather experiments. Wind tests. And radio.
  { set: 'lab', at: 14.0, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.4], d0: 5, d1: 3 }), cover: false },
  { at: 15.7, graphic: labCard },
  // In 1898, a radio signal was sent from the top.
  { set: 'fair', at: 19.3, tr: ['zoom', .3], ...S.cam.low({ target: [0, 9, -14], yaw: -10, d: 12 }), cover: false },
  // Soon the army used it to talk to bases all around Paris.
  { set: 'base', at: 22.9, tr: ['whip', .28], ...S.cam.side({ target: [-1.2, H, -1.6], yaw: 25, d: 3.6 }), cover: false },
  // Suddenly, France couldn't live without it.
  { set: 'fair', at: 25.7, tr: ['whip', .28], ...S.cam.orbit({ target: [0, 4, -10], r: 12, from: 30, to: -10 }), cover: false },
  // In 1910, the permit was extended for 70 years.
  { at: 27.5, graphic: extCard },
  // And today, almost nobody remembers that → back to the opening card
  { set: 'host', at: 30.5, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.8 }), cover: false },
  { at: 31.7, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[10.7, 12.4, 'PARIS ARTISTS', 'signed a protest']];
export const sfx = S => [
  [.1, 'whoosh', .5], [2.3, 'crowd', .5], [4.7, 'swell', .4], [6.5, 'ding', .4], [7.9, 'stamp', .5], [10.6, 'clink', .4], [12.5, 'gasp', .4], [13.6, 'buzzer', .4], [14.1, 'typewriter', .4],
  [15.8, 'pop', .5], [17.3, 'pop', .5], [18.8, 'sparkle', .6], [19.4, 'riser', .5], [21.4, 'chime', .5], [23.0, 'ding', .5], [25.8, 'whoosh', .5], [27.6, 'stamp', .6], [30.6, 'trumpet', .5],
];
export const music = { era: 'baroque', moods: [[0, 'warm'], [2.2, 'bright'], [10.5, 'tense'], [14.0, 'warm'], [18.7, 'big'], [25.7, 'bright'], [30.5, 'warm']], hits: [18.9] };
