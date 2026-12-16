// "Volleyball Was Made for Tired Businessmen" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 5.
// 1895, Holyoke YMCA: William G. Morgan's older businessmen can't handle basketball; he mixes basketball, baseball,
// tennis and handball, hangs a tennis net just above head height; basketball too heavy, its bladder too light, so he
// asks Spalding for a new ball; he calls it Mintonette; in 1896 a professor (Alfred Halstead) says it looks like
// volleying — the name sticks; loop. No logos drawn.
//
// Facts (two sources each): William G. Morgan, physical director of the Holyoke, Mass. YMCA, created the game in 1895
// for older members who found basketball too strenuous; it drew on basketball, baseball, tennis and handball; a tennis
// net was raised to 6 ft 6 in; the basketball was too heavy and its bladder too light, and A.G. Spalding & Bros. made
// a ball; he called it Mintonette; at an 1896 demonstration in Springfield, Professor Alfred Halstead noted the
// volleying and it was renamed volley ball. Sources: Volleyball Hall of Fame; USA Volleyball; FIVB; Britannica;
// Springfield College; Smithsonian.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'Volleyball Was Made for Tired Businessmen', slug: 'volleyball-o3d', voice: 'voice.mp3', duration: 34.38,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /rough|1895|morgan|ymca|holyoke|businessmen|basketball|gentler|net|ball|heavy|light|spalding|mintonette|1896|volleying|stuck/i,
  hook: 'BASKETBALL WAS TOO ROUGH', hookB: 'SO HE INVENTED VOLLEYBALL',
  rehook: [22.1, 'BUT WHICH BALL?'],
  pops: [[4.0, '1895', 1.0]],
  freeze: [[5.6, 'W. G. MORGAN', 'YMCA gym teacher', 1.0]],
  fx: [[13.0, 'shake', .4], [28.1, 'stamp:MINTONETTE', .5], [32.9, 'confetti', .5]],
  waitFor: [9.0, 28.1, 'WAIT FOR IT'],
  sources: [[4.0, 'Volleyball Hall of Fame'], [22.1, 'USA Volleyball · FIVB'], [29.2, 'Britannica']],
  series: 'SPORTS ORIGINS', part: 5,
  cameo: { set: 'gym', pos: [5, 0, -4.4], h: .6 },
  question: 'Would Mintonette have caught on?',
  description: 'In 1895 YMCA gym teacher William Morgan saw basketball knocking his older businessmen around. So he hung a tennis net above their heads and invented a gentler game — called Mintonette, until a professor said it looked like volleying.',
  thumbText: 'BASKETBALL WAS TOO ROUGH', thumbAt: 1.0,
  palette: ['#1d2a3a', '#e8402e', '#e2b64a', '#f4ead0', '#2f5d8a', '#8a5a2a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const bball = (g, w) => { const s = w * .0024; g.scale(s, s); g.beginPath(); g.arc(0, 0, 150, 0, 6.3); g.fillStyle = '#d8702a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(-150, 0); g.lineTo(150, 0); g.moveTo(0, -150); g.lineTo(0, 150); g.stroke(); g.beginPath(); g.arc(-200, 0, 150, -.8, .8); g.stroke(); g.beginPath(); g.arc(200, 0, 150, 2.34, 3.94); g.stroke(); };
const bladder = (g, w, h, u) => { const s = w * .0024; g.scale(s, s); g.translate(0, Math.sin((u || 0) * 6) * 10); g.beginPath(); g.ellipse(0, 0, 130, 140, 0, 0, 6.3); g.fillStyle = '#e8d8b8'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(0, 140); g.lineTo(0, 180); g.stroke(); };
const net = (g, w, h) => { g.fillStyle = 'rgba(244,240,230,.15)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f0e6'; g.lineWidth = 3; for (let x = 0; x <= w; x += w / 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += h / 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h * .12); };
const MORGAN = { jacket: '#f4f0e6', inner: '#8e2a30', hair: '#3a2a20', mustache: true, skin: '#f0c8a0', face: 'long' };
const BIZ = i => ({ jacket: ['#3a3a3a', '#4a3a2a', '#2a3a5a', '#3a4a3a'][i], inner: '#f4f0e6', tie: ['#8e2a30', '#e2b64a', '#1d1d1d', '#2f5d8a'][i], hair: ['#9a9a9a', '#e8e4dc', '#3a2a20', '#9a9a9a'][i], mustache: i % 2 === 0, beard: i === 1 ? '#e8e4dc' : undefined, skin: ['#f0c8a0', '#e8c098', '#f0d0b0', '#e8b890'][i], face: i === 3 ? 'wide' : undefined });

const roughCard = versus({ title: 'TOO ROUGH', a: ['BASKETBALL', 'BUMPS & RUNS', '#8e2a30'], b: ['BUSINESSMEN', 'OUT OF BREATH', '#5a4a3a'] });
const mixCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE RECIPE', sub: 'FOUR GAMES, ONE NET' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .04}px "Archivo Black"`;
  ['BASKETBALL', 'BASEBALL', 'TENNIS', 'HANDBALL'].forEach((t, i) => { if (u * 4 > i) { g.fillStyle = [RED, INK, '#2f5d8a', '#3a5a3a'][i]; g.fillText('+ ' + t, w / 2, h * (.44 + i * .07)); } }); };
const ballCard = versus({ title: 'WHICH BALL?', a: ['BASKETBALL', 'TOO HEAVY', '#8e2a30'], b: ['ITS BLADDER', 'TOO LIGHT', '#5a4a3a'] });
const newBallCard = card({ bg: '#2f3a5a', title: 'A NEW BALL', sub: 'MADE TO ORDER BY SPALDING', color: '#f4ead0', subColor: GOLD, draw: SP.volleyball, lines: false });
const nameCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE NAME', sub: 'HOLYOKE · SPRINGFIELD 1896' })(g, w, h, u); g.textAlign = 'center'; g.font = `${h * .06}px "Archivo Black"`;
  g.fillStyle = INK; g.fillText('MINTONETTE', w / 2, h * .48); if (u > .4) { g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.moveTo(w * .18, h * .47); g.lineTo(w * .82, h * .45); g.stroke(); }
  if (u > .7) { g.fillStyle = RED; g.fillText('VOLLEY BALL', w / 2, h * .62); } };
const openCard = card({ bg: '#e9dfc8', title: 'BASKETBALL WAS TOO ROUGH', sub: 'SO VOLLEYBALL WAS BORN', draw: SP.volleyball });

const gymRoom = (W, extra) => W.room({ w: 13, d: 10, h: 5.4, wall: '#d8c8a0', floor: 'wood', window: 'day', lamp: true, grade: ['#ffb060', .08], ...extra });
export const sets = {
  gym: (W, S) => gymRoom(W, { props: [['sign', [-4, 0, -4.2], { text: 'YMCA · HOLYOKE' }], ['shelf', [5, 0, -4.4]], ['screen', [0, 1.9, -3], { w: 4.4, h: .9, draw: net }]],
    people: [{ who: MORGAN, pos: [-2.6, 0, -1.4], h: 2.4, talk: true, act: t => ({ expr: t < 15 ? 'think' : t < 22 ? 'determined' : t < 28 ? 'confused' : 'proud', arm: t < 15 ? 'chin' : t < 22 ? 'point' : 'present', hold: t > 19 ? HD(SP.volleyball, 100) : undefined }) },
      ...[0, 1, 2, 3].map(i => ({ who: BIZ(i), pos: [[-1.6, 0, -4.4], [1.6, 0, -4.4], [-1.2, 0, -1.6], [1.6, 0, -1.6]][i], h: 2.3, act: t => ({ expr: t < 19 ? 'tired' : 'happy', arm: t < 19 ? 'hang' : t % 1.6 < .8 ? 'up' : 'cheer', react: [[21.2 + i * .1, 'hop']] }) }))] }),
  court: (W, S) => gymRoom(W, { props: [['sign', [-4, 0, -4.2], { text: 'YMCA · HOLYOKE' }]],
    people: [...[0, 1, 2, 3].map(i => ({ who: BIZ(i), pos: [[-2, 0, -2], [2, 0, -2.4], [-1, 0, -3.8], [1.2, 0, -1.2]][i], h: 2.3, act: t => ({ expr: ['dizzy', 'tired', 'scared', 'shock'][i], arm: ['facepalm', 'hang', 'cover', 'up'][i], hold: i === 1 ? HD(bball, 100) : undefined, react: [[12.9 + i * .2, 'jump']] }) }))] }),
  office: (W, S) => LIB.office1930(W, { props: [['officedesk', [0, 0, -2.6]], ['papers', [0, 1.06, -2.6]], ['shelf', [-3.8, 0, -3.6]]],
    people: [{ who: MORGAN, pos: [0, 0, -1.6], h: 2.4, talk: true, act: t => ({ expr: t < 25.7 ? 'confused' : 'proud', arm: t < 25.7 ? 'present' : 'phone', hold: t < 24 ? HD(bball, 110) : t < 25.7 ? HD(bladder, 110) : 'phone', react: [[23.6, 'shake'], [25.3, 'shake']] }) }] }),
  hall: (W, S) => gymRoom(W, { wall: '#c8b890', props: [['screen', [0, 1.9, -3], { w: 4.4, h: .9, draw: net }], ['sign', [4, 0, -4.2], { text: 'SPRINGFIELD 1896' }]],
    crowds: [{ center: [-2, 0, -1.2], n: 7, spread: [4, 1.2], era: '1860s', h: 2.2, exprs: ['think', 'happy', 'smile'], cheer: [[32.6, 34.2]] }],
    people: [{ who: { jacket: '#2a2a30', inner: '#f4f0e6', hair: '#e8e4dc', beard: '#e8e4dc', glasses: true, skin: '#f0c8a0' }, pos: [3, 0, -1.8], h: 2.4, act: t => ({ expr: t < 30.6 ? 'think' : 'grin', arm: t < 30.6 ? 'chin' : 'point', bubble: t > 31 && t < 32.4 ? { text: 'Volleying!', kind: 'speech' } : null }) }] }),
};
const H = 1.5;
export const shots = S => [
  // Volleyball only exists because basketball was too rough.
  { at: 0, graphic: openCard },
  { set: 'court', at: 1.4, tr: ['zoom', .3], ...S.cam.crash({ target: [-2, H, -2], dir: [.1, .05, 1], d0: 5, d1: 2.6 }), cover: false },
  // You see, in 1895 a gym teacher named William Morgan ran the YMCA in Holyoke, Massachusetts.
  { set: 'gym', at: 2.9, tr: ['scroll', .9, '1895', 'HOLYOKE, MASS.'], ...S.cam.drone({ points: [[0, 5, 7], [0, 3.6, 4], [-1.6, 2.4, 1.6]], look: [-2.6, 1.4, -1.4] }), cover: false },
  { set: 'gym', at: 5.4, ...S.cam.low({ target: [-2.6, H, -1.4], yaw: 25, d: 3 }), cover: false },
  { set: 'gym', at: 7.2, ...S.cam.side({ target: [-2.6, H, -1.4], yaw: -30, d: 4.2 }), cover: false },
  // His members were older businessmen.
  { set: 'gym', at: 9.0, ...S.cam.high({ target: [0, H, -2.6], yaw: 0, d: 8 }), cover: false },
  // And basketball, invented just a few years earlier, was knocking them around. Too much bumping and running.
  { set: 'court', at: 10.6, tr: ['whip', .28], ...S.cam.orbit({ target: [0, H, -2.2], r: 5.6, from: 30, to: -10 }), cover: false },
  { set: 'court', at: 12.9, ...S.cam.crash({ target: [-1, H, -3.8], dir: [.15, .05, 1], d0: 4.6, d1: 2.4 }), cover: false },
  { at: 13.9, graphic: roughCard },
  // So Morgan mixed basketball, baseball, tennis and handball into something gentler.
  { at: 15.2, tr: ['page', .4], graphic: mixCard },
  // He hung a tennis net just above their heads and had them hit a ball over it.
  { set: 'gym', at: 19.0, tr: ['whip', .28], ...S.cam.drone({ points: [[0, 6, 8], [0, 4, 4], [0, 2.6, 1.6]], look: [0, 1.8, -3] }), cover: false },
  { set: 'gym', at: 20.7, ...S.cam.high({ target: [0, H, -2], yaw: -15, d: 6.5 }), cover: false },
  // But which ball? A basketball was too heavy. The rubber bladder inside was too light.
  { set: 'office', at: 22.1, tr: ['whip', .28], ...S.cam.push({ target: [0, H, -1.6], d0: 5, d1: 3 }), cover: false },
  { at: 23.0, graphic: ballCard },
  { set: 'office', at: 24.2, ...S.cam.side({ target: [0, H, -1.6], yaw: 30, d: 3.2 }), cover: false },
  // So he asked Spalding to make a new one.
  { at: 25.7, graphic: newBallCard },
  // He called his game Mintonette.
  { at: 27.4, tr: ['page', .4], graphic: nameCard },
  // Then in 1896, a professor watched and said it looked like volleying.
  { set: 'hall', at: 28.7, tr: ['scroll', .9, '1896', 'SPRINGFIELD'], ...S.cam.drone({ points: [[0, 5, 6], [1, 3.4, 3], [2, 2.4, 1]], look: [3, 1.5, -1.8] }), cover: false },
  { set: 'hall', at: 30.8, ...S.cam.crash({ target: [3, H, -1.8], dir: [-.2, .05, 1], d0: 4.4, d1: 2.4 }), cover: false },
  // The name stuck.
  { set: 'hall', at: 32.6, ...S.cam.pull({ target: [0, H, -1.4], yaw: 0, d: 6 }), cover: false },
  // And that's why → back to the opening card
  { at: 33.4, tr: ['dissolve', .3], graphic: openCard },
];
export const tags = [[9.0, 10.6, 'YMCA MEMBERS', 'older businessmen']];
export const sfx = S => [
  [.1, 'whistle', .6], [1.5, 'thud', .6], [3.0, 'paper', .5], [5.5, 'ding', .5], [9.1, 'steps:wood', .4], [10.7, 'whoosh', .5], [12.9, 'impact', .6], [13.2, 'gasp', .5], [14.0, 'buzzer', .5],
  [15.3, 'pencil', .5], [16.3, 'pop', .5], [17.2, 'pop', .5], [17.6, 'pop', .5], [18.1, 'pop', .5], [19.1, 'whoosh', .5], [21.2, 'boing', .6], [22.1, 'riser', .5], [23.6, 'thud', .6],
  [25.3, 'boing', .5], [25.8, 'sparkle', .6], [27.5, 'typewriter', .5], [28.2, 'stamp', .6], [28.8, 'paper', .5], [31.2, 'ding', .6], [32.7, 'applause', .6], [33.5, 'whoosh', .5],
];
export const music = { era: 'ragtime', moods: [[0, 'warm'], [2.9, 'bright'], [10.6, 'tense'], [15.2, 'bright'], [22.1, 'tense'], [25.7, 'big'], [28.7, 'warm'], [32.6, 'big']], hits: [12.9] };
