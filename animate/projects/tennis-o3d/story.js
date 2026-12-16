// "Tennis Was Played With Bare Hands" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 8.
// 1100s France: monks hit a ball over a rope in cloisters or against monastery walls with their palms — jeu de paume;
// gloves, then paddles; rackets in the 1500s; kings build courts; "tennis" probably from "tenez" (take this), called
// by the server; 15-30-40 maybe from a clock face; nobody knows; loop. No logos.
//
// Facts (two sources each): jeu de paume ("game of the palm") was played in French monasteries from about the 11th–12th
// century, hitting the ball with the hand; gloves and then paddles followed; rackets came into use in the 16th
// century; French and English kings (Louis X, Henry VIII) played and built courts; "tennis" is widely traced to
// "tenez", called by the server; the clock-face theory of 15/30/45→40 scoring is popular but unproven. Sources:
// International Tennis Hall of Fame; Britannica; Smithsonian; Wimbledon.com; Merriam-Webster; BBC.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'Tennis Was Played With Bare Hands', slug: 'tennis-o3d', voice: 'voice.mp3', duration: 32.53,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /bare|hands|1100s|monks|rope|walls|palms|paume|palm|ouch|gloves|paddles|rackets|1500s|kings|courts|tenez|server|15|30|40|clock|nobody/i,
  hook: 'TENNIS USED BARE HANDS', hookB: 'NO RACKETS FOR 400 YEARS',
  rehook: [19.0, 'WHY “TENNIS”?'],
  pops: [[3.2, '1100s', 1.0]],
  freeze: [],
  fx: [[11.4, 'shake', .4], [29.2, 'stamp:UNPROVEN', .5]],
  waitFor: [8.7, 24.0, 'WAIT FOR IT'],
  sources: [[3.2, 'Tennis Hall of Fame · Britannica'], [19.7, 'Merriam-Webster'], [27.0, 'Wimbledon.com · BBC']],
  series: 'SPORTS ORIGINS', part: 8,
  cameo: { set: 'cloister', pos: [5, 0, -4.4], h: .6 },
  question: 'Would you play with your bare hands?',
  description: 'Medieval French monks hit a ball over a rope with their bare palms — jeu de paume, the game of the palm. Rackets took about 400 years to show up. And the weird scoring? Nobody really knows.',
  thumbText: 'TENNIS USED BARE HANDS', thumbAt: 1.0,
  palette: ['#1d2a3a', '#8e2a30', '#e2b64a', '#f4ead0', '#3a6a3a', '#5a4a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const MONK = i => ({ jacket: ['#6a4a2a', '#5a4030', '#7a5a3a'][i], inner: '#6a4a2a', robe: 200, hair: ['#6a4a2a', '#3a2a20', '#8a6a4a'][i], skin: ['#f0c8a0', '#e8c098', '#f0d0b0'][i], beard: i === 1 ? '#8a6a4a' : undefined });
const KING = { jacket: '#8e2a30', inner: '#e2b64a', robe: 160, cape: '#8e2a30', hat: 'crown', hatColor: '#e2b64a', beard: '#c8702a', hair: '#c8702a', skin: '#f0c8a0', face: 'wide' };
const COURTIER = { jacket: '#2f3a6a', inner: '#f4f0e6', hat: 'beret', hatColor: '#1d1d1d', hair: '#3a2a20', skin: '#f0c8a0' };
const hand = (g, w) => { const s = w * .0024; g.scale(s, s); g.fillStyle = '#f0c8a0'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-70, -40, 140, 150, 40); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-66 + i * 34, -140, 30, 110, 15); g.fill(); g.stroke(); } g.save(); g.translate(-70, 30); g.rotate(-.7); g.beginPath(); g.roundRect(-90, -16, 90, 34, 17); g.fill(); g.stroke(); g.restore(); };
const rope = (g, w, h) => { g.strokeStyle = '#c8a060'; g.lineWidth = h * .3; g.beginPath(); g.moveTo(0, h / 2); g.quadraticCurveTo(w / 2, h * .9, w, h / 2); g.stroke(); };
const clock = (g, w, h, u) => { const s = w * .0024; g.scale(s, s); g.beginPath(); g.arc(0, 0, 160, 0, 6.3); g.fillStyle = '#f4ead0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.font = '38px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['15', 1.57 - 1.57], ['30', 1.57], ['45', 3.14]].forEach(([t, a]) => g.fillText(t, Math.cos(a) * 115, Math.sin(a) * 115)); g.fillText('0', 0, -115);
  const a = -1.57 + Math.min(1, u || 0) * 4.71; g.lineWidth = 12; g.strokeStyle = RED; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); g.stroke(); };

const openCard = card({ bg: '#e9dfc8', title: 'TENNIS WAS PLAYED', sub: 'WITH BARE HANDS', draw: hand });
const paumeCard = card({ bg: '#f2ead8', title: 'JEU DE PAUME', sub: 'THE GAME OF THE PALM', draw: hand });
const toolsCard = (g, w, h, u) => { card({ bg: '#2f3a5a', title: 'THE UPGRADES', sub: 'IT TOOK CENTURIES', color: '#f4ead0', subColor: GOLD, lines: false })(g, w, h, u); g.textAlign = 'center';
  [['HANDS', '1100s'], ['GLOVES', ''], ['PADDLES', ''], ['RACKETS', '1500s']].forEach(([t, y], i) => { if (u * 4 > i) { g.fillStyle = i === 3 ? GOLD : '#f4ead0'; g.font = `${h * .045}px "Archivo Black"`; g.fillText(t + (y ? '  ' + y : ''), w / 2, h * (.44 + i * .075)); } }); };
const tenezCard = versus({ title: 'WHY “TENNIS”?', a: ['THE SERVER', 'TENEZ!', '#8e2a30'], b: ['MEANING', 'TAKE THIS', '#2f5d8a'] });
const scoreCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: '15 · 30 · 40', sub: 'A CLOCK FACE?' })(g, w, h, u); g.save(); g.translate(w / 2, h * .5); clock(g, w * .6, w * .6, u); g.restore(); };

export const sets = {
  cloister: (W, S) => W.outdoor({ sky: 'day', ground: 'stone', town: 'old', townRadius: [16, 30], birds: true,
    props: [['arch', [-3.6, 0, -4.4]], ['arch', [0, 0, -5]], ['arch', [3.6, 0, -4.4]], ['column', [-5.4, 0, -3]], ['column', [5.4, 0, -3]], ['tree', [6, 0, -7]]],
    people: [...[0, 1, 2].map(i => ({ who: MONK(i), pos: [[-2, 0, -1.4], [2, 0, -3.4], [3.2, 0, -1.2]][i], h: 2.3, act: t => ({ expr: t > 11 && t < 12 ? 'cry' : ['happy', 'determined', 'grin'][i], arm: t % 1.2 < .6 ? 'up' : 'present', react: [[11.3 + i * .1, 'jump']] }) }))] }),
  palace: (W, S) => W.room({ w: 13, d: 10, h: 5.4, wall: '#d8c8a0', floor: 'tiles', floorOpts: { color: '#e8dcc4', color2: '#8e2a30', n: 10 }, window: 'day', lamp: true, grade: ['#ffb060', .1],
    props: [['chandelier', [0, 4.4, -2]], ['frame', [-3, 3, -4.8], { w: 1.2, h: 1, draw: openCard }], ['cushion', [4.4, 0, -4]]],
    people: [{ who: KING, pos: [-1.8, 0, -1.6], h: 2.5, act: t => ({ expr: t < 19 ? 'love' : 'determined', arm: t % 1.2 < .6 ? 'up' : 'present', hold: HD(SP.racket, 130), bubble: t > 21.6 && t < 22.9 ? { text: 'Tenez!', kind: 'shout' } : null, react: [[17.8, 'hop']] }) },
      { who: COURTIER, pos: [2, 0, -4.4], h: 2.3, act: t => ({ expr: 'happy', arm: 'cheer', hold: HD(SP.racket, 120) }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: openCard }]], people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: t < 29 ? 'think' : 'smug', arm: t < 29 ? 'chin' : 'shrug' }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Tennis was first played with bare hands.
  { at: 0, graphic: openCard },
  // You see, around the 1100s, French monks hit a ball over a rope in their courtyards.
  { set: 'cloister', at: 2.1, tr: ['scroll', .9, '1100s', 'FRANCE'], ...S.cam.drone({ points: [[-8, 8, 12], [-3, 4.6, 6], [0, 2.4, 2]], look: [0, 1.3, -2] }), cover: false },
  { set: 'cloister', at: 4.4, ...S.cam.side({ target: [-2, H, -1.4], yaw: 35, d: 3.6 }), cover: false },
  // Or against the monastery walls. With their palms.
  { set: 'cloister', at: 7.2, ...S.cam.orbit({ target: [0, 1.4, -2.4], r: 4.4, from: -20, to: 10 }), cover: false },
  { set: 'cloister', at: 8.7, ...S.cam.crash({ target: [-2, 1.5, -1.4], dir: [.15, .05, 1], d0: 4.4, d1: 2.6 }), cover: false },
  // They called it jeu de paume, the game of the palm. Ouch.
  { at: 9.5, tr: ['page', .4], graphic: paumeCard },
  { set: 'cloister', at: 11.3, ...S.cam.low({ target: [3.2, H, -1.2], yaw: -20, d: 2.8 }), cover: false },
  // Gloves came next, then paddles. Rackets only showed up in the 1500s.
  { at: 11.9, tr: ['page', .4], graphic: toolsCard },
  // Kings fell in love with it and built their own courts.
  { set: 'palace', at: 16.2, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 6, 8], [0, 4, 4.6], [-1, 2.4, 1.6]], look: [-1.8, 1.5, -1.6] }), cover: false },
  { set: 'palace', at: 17.8, ...S.cam.low({ target: [-1.8, H, -1.6], yaw: 25, d: 3.2 }), cover: false },
  // And the name tennis? Many believe it comes from the French word tenez, meaning take this, shouted by the server.
  { set: 'host', at: 18.7, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'palace', at: 20.4, tr: ['whip', .28], ...S.cam.crash({ target: [-1.8, 1.7, -1.6], dir: [.2, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  { at: 22.4, graphic: tenezCard },
  // The scoring is even weirder. 15, 30, 40. One theory says points were kept on a clock face.
  { at: 24.0, tr: ['page', .4], graphic: scoreCard },
  // Nobody knows for sure.
  { set: 'host', at: 29.2, tr: ['whip', .28], ...S.cam.crash({ target: [0, H, -.6], dir: [-.1, .05, 1], d0: 3.6, d1: 2.2 }), cover: false },
  // So every racket you swing started with → back to the bare hand
  { at: 30.4, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[2.3, 4.4, 'FRENCH MONKS', 'monastery courtyards']];
export const sfx = S => [
  [.1, 'hit', .6], [2.2, 'bells', .5], [4.5, 'hit', .5], [5.4, 'hit', .5], [7.3, 'whoosh', .5], [8.8, 'hit', .6], [9.6, 'paper', .5], [11.4, 'gasp', .6], [12.0, 'pop', .5], [12.8, 'pop', .5],
  [13.6, 'pop', .5], [16.2, 'trumpet', .6], [16.3, 'whoosh', .5], [17.9, 'hit', .5], [18.8, 'riser', .4], [21.9, 'hit', .7], [22.5, 'ding', .5], [24.1, 'tick', .5], [25.4, 'ding', .5],
  [25.8, 'ding', .5], [26.3, 'ding', .5], [28.6, 'clock', .5], [29.3, 'stamp', .6], [30.5, 'hit', .5],
];
export const music = { era: 'baroque', moods: [[0, 'warm'], [2.1, 'calm'], [9.5, 'bright'], [16.2, 'big'], [18.7, 'warm'], [24.0, 'tense'], [30.4, 'warm']], hits: [21.9] };
