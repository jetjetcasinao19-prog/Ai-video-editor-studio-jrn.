// "Frisbees Were Pie Tins" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 3.
// The Frisbie Pie Company in Bridgeport, Connecticut; college students throwing the empty tins and yelling "Frisbie!";
// Fred Morrison's plastic Pluto Platter in California (UFO craze); Wham-O buys it in 1957, renames it Frisbee after the
// students' word; Morrison hates the name — then the royalties arrive; the pie bakery closes a year later; loop.
// No company logo is drawn — the tin just says PIES.
//
// Facts (two sources each): the Frisbie Pie Company of Bridgeport, Conn. sold pies in tins; students at Yale and other
// New England colleges tossed the empty tins, yelling "Frisbie!" (told as lore by most sources); Walter "Fred"
// Morrison made plastic flying discs and sold the Pluto Platter, named for the UFO craze, to Wham-O in January 1957;
// Wham-O renamed it "Frisbee", spelled differently to avoid trademark trouble; Morrison said he thought the name was
// "insane", then changed his mind once royalties came; the Bridgeport bakery closed in 1958. Sources: History.com;
// Smithsonian Magazine; NBC News/AP; Wikipedia "Frisbie Pie Company"; Fox News; New England Historical Society.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'Frisbees Were Pie Tins', slug: 'frisbee-o3d', voice: 'voice.mp3', duration: 32.94,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /first|pie|tins|frisbie|morrison|pluto|ufo|1957|wham-o|frisbee|hated|insane|royalties|closed/i,
  hook: 'FRISBEES WERE PIE TINS', hookB: 'HE HATED THE NAME FRISBEE',
  rehook: [25.6, 'HE HATED IT'],
  pops: [],
  freeze: [[12.1, 'F. MORRISON', 'inventor', 1.0]],
  fx: [[10.0, 'shake', .3], [28.4, 'money', .6], [30.2, 'stamp:CLOSED', .5]],
  waitFor: [10.2, 23.4, 'WAIT FOR IT'],
  sources: [[4.7, 'History.com · Smithsonian'], [24.2, 'Wikipedia: Frisbie Pie Co.'], [27.3, 'NBC News / AP']],
  series: 'SPORTS ORIGINS', part: 3,
  cameo: { set: 'campus', pos: [5.4, 0, -4.4], h: .6 },
  question: 'Would you rather have the pie or the tin?',
  description: 'College kids in Connecticut threw empty pie tins from the Frisbie Pie Company, yelling “Frisbie!” When Wham-O bought Fred Morrison’s plastic Pluto Platter in 1957, it borrowed their word. Morrison hated the name — until the royalties came.',
  thumbText: 'FRISBEES WERE PIE TINS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#e8402e', '#e2b64a', '#f4ead0', '#3a6a3a', '#2f5d8a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const STUDENT = i => ({ jacket: ['#2f3a6a', '#8e2a30', '#3a5a3a'][i], inner: '#f4f0e6', hair: ['#c8a060', '#3a2a20', '#8a4a2a'][i], skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i], hat: i === 2 ? 'cap' : undefined, hatColor: '#2f3a6a' });
const BAKER = { jacket: '#f4f0e6', inner: '#f4f0e6', hat: 'cap', hatColor: '#f4f0e6', mustache: true, skin: '#f0c8a0', face: 'wide' };
const FRED = { jacket: '#c8a060', inner: '#f4f0e6', hair: '#3a2a20', skin: '#e8b890', face: 'long' };
const EXEC = i => ({ jacket: ['#2a3a5a', '#3a3a3a'][i], inner: '#f4f0e6', tie: ['#e8402e', '#e2b64a'][i], hair: ['#1d1816', '#c8a060'][i], skin: '#f0c8a0', glasses: !!i });

const tinCard = card({ bg: '#e9dfc8', title: 'THE FIRST FRISBEES', sub: 'WERE PIE TINS', draw: SP.pieTin });
const discCard = card({ bg: '#2f3a5a', title: 'THE PLUTO PLATTER', sub: 'CASHING IN ON UFO FEVER', color: '#f4ead0', subColor: GOLD, draw: SP.disc, lines: false });
const nameCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'A NEW SPELLING', sub: 'TO DODGE THE PIE NAME' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .07}px "Archivo Black"`;
  g.fillStyle = INK; g.fillText('FRISBIE', w / 2, h * .48); if (u > .5) { g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.moveTo(w * .22, h * .47); g.lineTo(w * .78, h * .45); g.stroke(); }
  if (u > .9) { g.fillStyle = RED; g.fillText('FRISBEE', w / 2, h * .62); } };
const royaltyCard = versus({ title: 'THE NAME?', a: ['AT FIRST', 'INSANE', '#5a4a3a'], b: ['THEN', '$ ROYALTIES', '#3a6a3a'] });
const closedCard = card({ bg: '#e9dfc8', title: 'THE PIE BAKERY', sub: 'CLOSED A YEAR LATER', draw: SP.pieTin, st: 'CLOSED' });

export const sets = {
  bakery: (W, S) => W.room({ w: 11, d: 8, h: 4.6, wallTex: 'tiles', wall: '#e8e0d0', floor: 'tiles', floorOpts: { color: '#f0ece4', color2: '#c8402e', n: 8 }, window: 'day', lamp: true, grade: ['#ffb060', .1],
    props: [['counter', [0, 0, -2.6]], ['shelf', [-3.6, 0, -3.4]], ['shelf', [3.6, 0, -3.4]], ['crate', [2.6, 0, -1.6]], ['sign', [0, 2.6, -3.6], { text: 'FRISBIE PIES' }], ['frame', [-2.2, 2.8, -3.9], { w: 1, h: .8, draw: tinCard }]],
    people: [{ who: BAKER, pos: [0, 0, -1.7], h: 2.4, act: t => ({ expr: t < 30 ? 'proud' : 'cry', arm: t < 30 ? 'present' : 'facepalm', hold: t < 30 ? HD(SP.pieTin, 110) : undefined }) }] }),
  campus: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', town: 'old', townRadius: [16, 32], trees: 8, birds: true,
    props: [['lamppost', [-3.6, 0, -2]], ['bush', [4, 0, -3]], ['house', [0, 0, -14]], ['sign', [-2.6, 0, -4], { text: 'NEW HAVEN' }]],
    people: [0, 1, 2].map(i => ({ who: STUDENT(i), pos: [[-2.4, 0, -1.6], [2.4, 0, -2.2], [0, 0, -4.2]][i], h: 2.3, act: t => ({ expr: ['laugh', 'grin', 'shock'][i], arm: i === 2 ? 'cover' : t % 1.4 < .7 ? 'wave' : 'present', hold: i < 2 ? HD(SP.pieTin, 120) : undefined, bubble: i === 0 && t > 9.4 && t < 10.4 ? { text: 'Frisbie!', kind: 'shout' } : null, react: [[9.7, 'jump']] }) })) }),
  beach: (W, S) => W.outdoor({ sky: 'golden', ground: 'sand', mountains: 0xc89a6a, birds: true, water: { size: [80, 30], pos: [0, .01, -18], color: 0x3a8aaa },
    props: [['palm', [-4, 0, -4]], ['palm', [4.6, 0, -5]], ['sign', [3, 0, -2.6], { text: 'CALIFORNIA' }]],
    people: [{ who: FRED, pos: [0, 0, -1.8], h: 2.4, act: t => ({ expr: t < 16 ? 'determined' : 'proud', arm: t < 14 ? 'paint' : 'present', hold: HD(SP.disc, 130), react: [[14.4, 'hop']] }) }] }),
  office: (W, S) => LIB.office1930(W, { wall: '#e8d8b0', window: 'city', props: [['officedesk', [0, 0, -2.6]], ['papers', [0, 1.06, -2.6]], ['frame', [0, 2.8, -4.3], { w: 1.3, h: .9, draw: discCard }]],
    people: [...[0, 1].map(i => ({ who: EXEC(i), pos: [-1.2 + i * 2.4, 0, -1.8], h: 2.4, act: t => ({ expr: t < 20.4 ? 'proud' : t < 23.4 ? 'think' : 'starstruck', arm: t < 20.4 ? 'present' : t < 23.4 ? 'chin' : 'up', hold: i === 0 ? HD(SP.disc, 110) : undefined, react: [[23.5, 'jump']], pop: i && t > 22.6 && t < 23.6 ? 'idea' : undefined }) }))] }),
  fred2: (W, S) => LIB.homeNight(W, { props: [['sofa', [0, 0, -2.6]]],
    people: [{ who: FRED, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 27.7 ? 'disgust' : 'starstruck', arm: t < 27.7 ? 'facepalm' : 'cheer', hold: t > 27.7 ? 'coins' : undefined, bubble: t > 26.4 && t < 27.6 ? { text: 'Insane!', kind: 'shout' } : null, react: [[28.0, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: tinCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // The first frisbees were pie tins.
  { at: 0, graphic: tinCard },
  // You see, in Bridgeport, Connecticut, the Frisbie Pie Company sold pies in metal tins.
  { set: 'bakery', at: 1.7, tr: ['scroll', .9, 'BRIDGEPORT', 'CONNECTICUT'], ...S.cam.drone({ points: [[0, 4, 5], [0, 3, 2.6], [0, 2.4, .6]], look: [0, 1.4, -3] }), cover: false },
  { set: 'bakery', at: 4.5, ...S.cam.crash({ target: [0, H, -1.7], dir: [.1, .05, 1], d0: 4.6, d1: 2.4 }), cover: false },
  // College students ate the pies, then threw the empty tins at each other, yelling Frisbie!
  { set: 'campus', at: 6.1, tr: ['whip', .28], ...S.cam.drone({ points: [[-6, 6, 8], [-2, 3.6, 4], [0, 2.4, 1.6]], look: [0, 1.4, -2.4] }), cover: false },
  { set: 'campus', at: 7.8, ...S.cam.side({ target: [-2.4, H, -1.6], yaw: 35, d: 3.4 }), cover: false },
  { set: 'campus', at: 9.0, ...S.cam.crash({ target: [0, H, -4.2], dir: [.1, .06, 1], d0: 5, d1: 2.6 }), cover: false },
  // Meanwhile in California, a man named Fred Morrison made a plastic flying disc.
  { set: 'beach', at: 10.2, tr: ['whip', .28], ...S.cam.drone({ points: [[-8, 7, 10], [-3, 4, 5], [0, 2.4, 1.8]], look: [0, 1.5, -1.8] }), cover: false },
  { set: 'beach', at: 12.6, ...S.cam.low({ target: [0, H, -1.8], yaw: 20, d: 3.2 }), cover: false },
  // He called it the Pluto Platter, to cash in on UFO fever.
  { at: 14.4, graphic: discCard },
  // In 1957, a toy company, Wham-O, bought it.
  { set: 'office', at: 17.4, tr: ['scroll', .9, '1957', 'WHAM-O'], ...S.cam.push({ target: [0, H, -1.8], d0: 7, d1: 5.6 }), cover: false },
  { set: 'office', at: 19.6, ...S.cam.high({ target: [-1.2, H, -1.8], yaw: -20, d: 3.6 }), cover: false },
  // Then they heard college kids already had a name for flying discs. Frisbie.
  { set: 'campus', at: 20.4, tr: ['whip', .28], ...S.cam.orbit({ target: [0, H, -2], r: 5, from: 30, to: -10 }), cover: false },
  { set: 'office', at: 23.0, tr: ['whip', .28], ...S.cam.crash({ target: [1.2, H, -1.8], dir: [.2, .06, 1], d0: 4.4, d1: 2.2 }), cover: false },
  // So they changed the spelling to Frisbee.
  { at: 23.9, graphic: nameCard },
  // Morrison hated it. He called the name insane. Then the royalties arrived.
  { set: 'fred2', at: 25.6, tr: ['page', .4], ...S.cam.push({ target: [0, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { at: 27.0, graphic: royaltyCard },
  { set: 'fred2', at: 28.1, ...S.cam.low({ target: [0, H, -1.6], yaw: -20, d: 3 }), cover: false },
  // And the pie company? It closed a year later.
  { set: 'bakery', at: 29.0, tr: ['dissolve', .3], ...S.cam.pull({ target: [0, H, -1.7], yaw: 10, d: 4 }), grade: ['#506080', .3], cover: false },
  { at: 30.2, graphic: closedCard },
  // So every frisbee you throw started with → back to the pie tin
  { at: 31.0, tr: ['dissolve', .3], graphic: tinCard },
];
export const tags = [[6.1, 9.0, 'COLLEGE STUDENTS', 'New England']];
export const sfx = S => [
  [.1, 'whoosh', .6], [1.8, 'paper', .5], [4.6, 'ding', .5], [6.2, 'whoosh', .6], [7.9, 'whoosh', .6], [9.6, 'whistle', .6], [10.0, 'gasp', .5], [10.3, 'whoosh', .5],
  [13.2, 'sparkle', .5], [14.5, 'whoosh', .7], [16.7, 'boing', .5], [17.5, 'paper', .5], [19.8, 'register', .6], [20.5, 'laugh', .5], [23.4, 'ding', .7], [24.4, 'pencil', .6],
  [25.7, 'thud', .5], [27.3, 'buzzer', .5], [28.2, 'coins', .8], [29.1, 'clock', .5], [30.3, 'stamp', .7], [31.1, 'whoosh', .5],
];
export const music = { era: 'jazz', moods: [[0, 'bright'], [1.7, 'warm'], [10.2, 'bright'], [17.4, 'big'], [25.6, 'tense'], [28.1, 'bright'], [29.0, 'calm']], hits: [23.4] };
