// "Snowboarding Was a Christmas Emergency" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 6.
// Christmas Day 1965, Muskegon, Michigan: engineer Sherman Poppen's two daughters bounce off the walls, his pregnant
// wife needs a break; the sled keeps getting stuck; in his garage he fastens two skis together and ties a rope to the
// front; the girls surf down the hill; his wife Nancy names it the Snurfer; toy stores within a year, about a million
// sold; Snurfer was trademarked, so riders called their own boards snowboards; Olympic sport; loop. No logos drawn.
//
// Facts (two sources each): Sherman Poppen made the first Snurfer for his daughters on Christmas Day 1965 in Muskegon,
// Mich., while his wife Nancy was pregnant; he bound two skis together with a rope at the nose; Nancy named it Snurfer;
// Brunswick licensed it and roughly a million sold; the trademark pushed later makers to call theirs snowboards;
// snowboarding joined the Winter Olympics in 1998. Sources: Smithsonian Magazine; NPR; Snowboarding Hall of Fame;
// New York Times obituary (2019); Muskegon Chronicle (MLive); Olympics.com.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'Snowboarding Was a Christmas Emergency', slug: 'snowboarding-o3d', voice: 'voice.mp3', duration: 32.49,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /christmas|emergency|1965|muskegon|poppen|problem|daughters|walls|stuck|garage|skis|rope|surfed|snurfer|million|trademarked|snowboards|olympic/i,
  hook: 'A CHRISTMAS EMERGENCY', hookB: 'SNOWBOARDING’S ORIGIN',
  rehook: [13.5, 'THE SLED GOT STUCK'],
  pops: [[25.4, '1,000,000', 1.0]],
  freeze: [[6.3, 'MR. POPPEN', 'engineer & dad', 1.0]],
  fx: [[9.4, 'shake', .4], [25.6, 'money', .6]],
  waitFor: [8.4, 21.7, 'WAIT FOR IT'],
  sources: [[4.3, 'Smithsonian · NPR'], [21.7, 'Snowboarding Hall of Fame'], [27.0, 'New York Times']],
  series: 'SPORTS ORIGINS', part: 6,
  cameo: { set: 'hill', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Would you ride a Snurfer?',
  description: 'Christmas Day, 1965: Sherman Poppen needed to get his daughters out of the house, but their sled kept sinking. He bolted two skis together, tied on a rope, and his wife named it the Snurfer. A million sold — and snowboarding was born.',
  thumbText: 'A CHRISTMAS EMERGENCY', thumbAt: 1.0,
  palette: ['#1d2a3a', '#e8402e', '#e2b64a', '#f4f4f8', '#2f5d8a', '#3a6a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const POPPEN = { jacket: '#8e2a30', inner: '#f4f0e6', hat: 'beret', hatColor: '#2f3a6a', hair: '#3a2a20', glasses: true, skin: '#f0c8a0', face: 'long' };
const NANCY = { jacket: '#3a6a3a', inner: '#f4f0e6', hair: '#c8702a', skin: '#f0c8a0', dress: true };
const GIRL = i => ({ jacket: ['#e8402e', '#2f5d8a'][i], inner: '#f4f0e6', hat: 'santa', hair: ['#e2b64a', '#c8702a'][i], skin: '#f0d0b0', dress: true });
const sled = (g, w) => { const s = w * .0024; g.scale(s, s); g.fillStyle = '#a8602a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-160, -40, 320, 60, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-170, 50); g.lineTo(150, 50); g.quadraticCurveTo(200, 50, 190, 0); g.stroke(); };

const openCard = card({ bg: '#e8eef4', title: 'SNOWBOARDING WAS', sub: 'A CHRISTMAS EMERGENCY', draw: SP.snurfer });
const stuckCard = versus({ title: 'THE PROBLEM', a: ['THE SLED', 'STUCK IN SNOW', '#5a4a3a'], b: ['THE KIDS', 'STILL WILD', '#8e2a30'] });
const buildCard = card({ bg: '#2f3a5a', title: 'TWO SKIS + A ROPE', sub: 'BUILT IN HIS GARAGE', color: '#f4ead0', subColor: GOLD, draw: SP.snurfer, lines: false });
const nameCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'NANCY NAMED IT', sub: 'SNOW + SURFER' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .085}px "Archivo Black"`; if (u > .3) { g.fillStyle = RED; g.fillText('SNURFER', w / 2, h * .55); } };
const tmCard = versus({ title: 'NAME TAKEN', a: ['SNURFER™', 'TRADEMARKED', '#5a4a3a'], b: ['RIDERS SAID', 'SNOWBOARD', '#2f5d8a'] });
const olyCard = card({ bg: '#e8eef4', title: 'OLYMPIC SPORT', sub: 'SINCE 1998', draw: SP.snurfer });

export const sets = {
  house: (W, S) => LIB.homeNight(W, { props: [['xmastree', [-3.4, 0, -3.4]], ['fireplace', [2.6, 0, -3.8]], ['sofa', [0, 0, -3.8]]],
    people: [{ who: POPPEN, pos: [-1, 0, -1.6], h: 2.4, act: t => ({ expr: t < 12 ? 'worried' : 'determined', arm: t < 12 ? 'facepalm' : 'point' }) },
      { who: NANCY, pos: [1.6, 0, -2.0], h: 2.3, act: t => ({ expr: 'tired', arm: 'facepalm' }) },
      ...[0, 1].map(i => ({ who: GIRL(i), pos: [[-2.4, 0, -2.4], [.4, 0, -1.2]][i], h: 1.7, act: t => ({ expr: 'laugh', arm: t % .8 < .4 ? 'up' : 'cheer', react: [[8.6 + i * .3, 'jump'], [9.4 + i * .3, 'jump'], [10.1 + i * .3, 'jump']] }) }))] }),
  hill: (W, S) => W.outdoor({ sky: 'day', ground: 'snow', mountains: 0xe8eef4, trees: 0, snow: true,
    props: [['pine', [-4, 0, -4]], ['pine', [4.4, 0, -5]], ['pine', [-6, 0, -8]], ['pine', [2, 0, -9]], ['house', [0, 0, -14]], ['sign', [-2.6, 0, -2.4], { text: 'MUSKEGON' }]],
    people: [{ who: POPPEN, pos: [-1.6, 0, -1.6], h: 2.4, act: t => ({ expr: t < 15 ? 'worried' : 'proud', arm: t < 15 ? 'facepalm' : 'cheer' }) },
      ...[0, 1].map(i => ({ who: GIRL(i), pos: [.6 + i * 1.6, 0, -2], h: 1.7, act: t => t < 18 ? ({ expr: 'sad', arm: 'hang', hold: i === 0 ? HD(sled, 120) : undefined }) : ({ expr: 'starstruck', arm: 'up', hold: HD(SP.snurfer, 130), pos: [.6 + i * 1.6 - (t - 18) * 1.2 % 6, 0, -2 + ((t - 18) * .8) % 3], react: [[19.8 + i * .3, 'jump']] }) }))] }),
  garage: (W, S) => W.room({ w: 9, d: 7, h: 4, wall: '#a8a8a0', floor: 'stone', window: 'snow', lamp: true, grade: ['#ffb060', .12],
    props: [['labbench', [0, 0, -2.4]], ['shelf', [-3, 0, -3]], ['crate', [3, 0, -2]], ['barrel', [3.6, 0, -3]]],
    people: [{ who: POPPEN, pos: [0, 0, -1.4], h: 2.4, act: t => ({ expr: 'determined', arm: t % 1 < .5 ? 'paint' : 'present', hold: t < 17.3 ? 'pen' : HD(SP.snurfer, 140), react: [[18.4, 'hop']] }) }] }),
  store: (W, S) => LIB.diner1950(W, { props: [['shelf', [-3, 0, -3.4]], ['shelf', [0, 0, -3.6]], ['shelf', [3, 0, -3.4]], ['sign', [0, 3, -3.8], { text: 'TOYS' }], ['crate', [2, 0, -1.6]]],
    crowds: [{ center: [0, 0, -1.4], n: 9, spread: [7, 1.6], era: '1960s', h: 2, exprs: ['starstruck', 'happy', 'grin'], cheer: [[23.3, 26.4]] }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Snowboarding was actually a Christmas emergency.
  { at: 0, graphic: openCard },
  { set: 'house', at: 1.3, tr: ['zoom', .3], ...S.cam.crash({ target: [-1, H, -1.6], dir: [.1, .05, 1], d0: 4.6, d1: 2.4 }), cover: false },
  // You see, on Christmas Day 1965, in Muskegon, Michigan, Sherman Poppen had a problem.
  { set: 'hill', at: 2.6, tr: ['scroll', .9, 'CHRISTMAS 1965', 'MUSKEGON, MICH.'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 5, 6], [-1.6, 2.4, 1.6]], look: [-1.6, 1.4, -1.6] }), cover: false },
  { set: 'house', at: 6.1, tr: ['whip', .28], ...S.cam.push({ target: [-1, H, -1.6], d0: 5, d1: 3 }), cover: false },
  // His two daughters were bouncing off the walls.
  { set: 'house', at: 8.4, ...S.cam.orbit({ target: [-1, 1.2, -1.8], r: 5, from: 30, to: -15 }), cover: false },
  { set: 'house', at: 9.6, ...S.cam.low({ target: [.4, 1.1, -1.2], yaw: 20, d: 2.8 }), cover: false },
  // His pregnant wife needed a break.
  { set: 'house', at: 10.7, ...S.cam.side({ target: [1.6, 1.4, -2.0], yaw: -25, d: 3.4 }), cover: false },
  // So he took the kids outside. But the sled kept getting stuck.
  { set: 'hill', at: 12.2, tr: ['whip', .28], ...S.cam.pull({ target: [0, 1.2, -1.8], yaw: 10, d: 5 }), cover: false },
  { at: 13.5, graphic: stuckCard },
  // So in his garage, he fastened two skis together and tied a rope to the front.
  { set: 'garage', at: 15.0, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 4, 5], [0, 3, 2.6], [0, 2.2, .8]], look: [0, 1.3, -1.6] }), cover: false },
  { at: 16.8, graphic: buildCard },
  // The girls stood on it and surfed down the hill.
  { set: 'hill', at: 18.8, tr: ['zoom', .3], ...S.cam.side({ target: [0, 1.2, -2], yaw: 30, d: 4.4 }), cover: false },
  { set: 'hill', at: 20.0, ...S.cam.low({ target: [-1, 1.1, -2.6], yaw: -20, d: 3.4 }), cover: false },
  // His wife named it the Snurfer. Snow plus surfer.
  { at: 20.8, tr: ['page', .4], graphic: nameCard },
  // Within a year it was in toy stores, and over a million were sold.
  { set: 'store', at: 23.3, tr: ['scroll', .9, '1966', 'TOY STORES'], ...S.cam.drone({ points: [[0, 5, 7], [0, 3.6, 4], [0, 2.4, 1.8]], look: [0, 1.6, -2.4] }), cover: false },
  { set: 'store', at: 25.4, ...S.cam.low({ target: [0, 1.4, -1.4], yaw: 15, d: 4 }), cover: false },
  // But Snurfer was trademarked, so later riders gave their boards a new name. Snowboards.
  { at: 26.4, tr: ['page', .4], graphic: tmCard },
  { set: 'host', at: 28.6, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  // And that Olympic sport started with →
  { at: 30.2, graphic: olyCard },
  // → back to the opening card
  { at: 31.4, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[10.7, 12.2, 'NANCY POPPEN', 'pregnant, exhausted']];
export const sfx = S => [
  [.1, 'bells', .5], [1.4, 'laugh', .5], [2.7, 'whoosh', .5], [6.2, 'clock', .4], [8.6, 'boing', .5], [9.4, 'boing', .5], [10.1, 'thud', .5], [10.8, 'gasp', .4], [12.3, 'door', .5],
  [13.6, 'buzzer', .6], [15.1, 'creak', .5], [16.0, 'thud', .5], [16.9, 'sparkle', .5], [17.7, 'pencil', .4], [18.9, 'whoosh', .7], [19.9, 'cheer', .5], [20.9, 'pop', .5], [21.8, 'stamp', .6],
  [23.4, 'register', .6], [25.5, 'coins', .7], [26.5, 'stamp', .5], [28.7, 'whoosh', .5], [30.3, 'trumpet', .6], [31.5, 'bells', .5],
];
export const music = { era: 'pop', moods: [[0, 'bright'], [2.6, 'warm'], [8.4, 'bright'], [13.5, 'tense'], [15.0, 'warm'], [18.8, 'big'], [26.4, 'tense'], [30.2, 'big']], hits: [18.9] };
