// "Ping Pong Started With a Champagne Cork" — 2.5D STICKMAN CARTOON (origin3d). Sports Origins, part 2.
// 1880s Victorian dining room: lawn tennis moved onto the dinner table — books for a net, cigar-box lids for paddles,
// a champagne cork for a ball; 1891 Jaques of London's boxed "Gossima" flops; renamed after the sound, Ping-Pong;
// today an Olympic sport; loop back to the cork. No brand logo is drawn.
//
// Facts (two sources each): table tennis began in 1880s Britain as an upper-class after-dinner parlour game, with books
// as a net, cigar-box lids or books as paddles and a champagne cork as a ball; Jaques of London sold the first boxed
// set, "Gossima", in 1891; it didn't take off and was renamed "Ping-Pong" after the sound; table tennis has been an
// Olympic sport since 1988. Sources: The Strong National Museum of Play; Google Arts & Culture; Jaques of London;
// Liberty Games; Mental Floss.
import { LIB } from '../../origin3d/library.js';
import { card, versus, SP, INK, RED, GOLD } from '../sports-origins-kit.js';
export const meta = {
  title: 'Ping Pong Started With a Champagne Cork', slug: 'ping-pong-o3d', voice: 'voice.mp3', duration: 32.01,
  pace: 1.25, pulse: .025, punch: .1, camSpeed: 1.6,
  hot: /first|cork|champagne|1880s|tennis|indoors|books|paddles|twist|1891|gossima|flopped|ping|pong|olympic/i,
  hook: 'THE FIRST BALL WAS A CORK', hookB: 'PING PONG WAS A DINNER GAME',
  rehook: [17.9, 'HERE’S THE TWIST'],
  pops: [[3.9, '1880s', 1.0]],
  freeze: [[20.7, 'JAQUES OF LONDON', 'games maker', 1.0]],
  fx: [[2.4, 'pop', .4], [24.9, 'stamp:FLOPPED', .5], [27.0, 'punch', .3], [30.2, 'confetti', .5]],
  waitFor: [12.3, 18.5, 'WAIT FOR IT'],
  sources: [[3.9, 'The Strong Museum of Play'], [19.1, 'Jaques of London'], [26.6, 'Mental Floss']],
  series: 'SPORTS ORIGINS', part: 2,
  cameo: { set: 'dining', pos: [4.2, 0, -3.2], h: .6 },
  question: 'What would you have used as the ball?',
  description: 'Table tennis began as a Victorian after-dinner game: books for a net, cigar-box lids for paddles and a champagne cork for a ball. The first boxed set, Gossima, flopped — so it was renamed after its sound.',
  thumbText: 'THE FIRST BALL WAS A CORK', thumbAt: 2.0,
  palette: ['#2a1d1a', '#2f5d8a', '#e2b64a', '#f4ead0', '#8e2a30', '#3a5a3a'], paletteStrength: .16,
};
const HD = (f, w = 150) => (c, t) => { c.save(); f(c, w, w, t); c.restore(); };
const LORD = { jacket: '#1d1d22', inner: '#f4f0e6', tie: '#f4f0e6', hair: '#3a2a20', mustache: true, skin: '#f0c8a0', face: 'long' };
const LADY = { jacket: '#6a2a4a', inner: '#f4f0e6', hair: '#8a4a2a', skin: '#f0d0b0' };
const GUEST = i => ({ jacket: ['#2a3a2a', '#4a2a5a'][i], inner: '#f4f0e6', tie: '#8e2a30', hair: ['#c8a060', '#1d1816'][i], skin: ['#f0c8a0', '#e8c098'][i], hat: i ? 'tophat' : undefined });
const SELLER = { jacket: '#3a3a4a', inner: '#f4f0e6', tie: '#2f5d8a', hat: 'bowler', hatColor: '#1d1816', mustache: true, skin: '#f0c8a0', face: 'wide' };

const corkCard = card({ bg: '#e9dfc8', title: 'THE FIRST BALL?', sub: 'A CHAMPAGNE CORK', draw: SP.cork });
const kitCard = (g, w, h, u) => { card({ bg: '#f2ead8', title: 'THE FIRST KIT', sub: 'BOOKS · CIGAR LIDS · A CORK' })(g, w, h, u);
  const it = [[SP.books, .5, .5, .55], [SP.cigarLid, .25, .66, .4], [SP.cigarLid, .75, .66, .4], [SP.cork, .5, .72, .35]];
  it.forEach(([f, x, y, s], i) => { const k = Math.min(1, Math.max(0, (u - i * .25) / .2)); if (!k) return; g.save(); g.translate(w * x, h * y); g.scale(k * s, k * s); f(g, w, h, u); g.restore(); }); };
const boxCard = card({ bg: '#2f5d8a', title: 'GOSSIMA · 1891', sub: 'THE FIRST BOXED SET', color: '#f4ead0', subColor: GOLD, draw: SP.cigarLid, st: 'FLOPPED', lines: false });
const soundCard = (g, w, h, u) => { g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = INK; g.font = `${h * .045}px "Archivo Black"`; g.fillText('THE SOUND IT MADE', w / 2, h * .29);
  const b = Math.abs(Math.sin(u * 6)); g.beginPath(); g.arc(w * (.3 + .4 * ((u * 1.5) % 1)), h * (.6 - b * .12), h * .025, 0, 6.3); g.fillStyle = '#f4f0e6'; g.strokeStyle = INK; g.lineWidth = 6; g.fill(); g.stroke();
  g.font = `${h * .07}px "Archivo Black"`; g.fillStyle = RED; if (u > .2) g.fillText('PING', w * .32, h * .45); g.fillStyle = '#2f5d8a'; if (u > .6) g.fillText('PONG', w * .68, h * .45); };

export const sets = {
  dining: (W, S) => W.room({ w: 12, d: 9, h: 5, wallTex: 'wallpaper', wall: '#5a2a32', floor: 'planks', window: 'night', lamp: true, grade: ['#ffa050', .14],
    props: [['table', [0, 0, -2.4], { w: 3.6 }], ['books', [-.35, 1.0, -2.4], { n: 2 }], ['books', [.35, 1.0, -2.4], { n: 2 }], ['candle', [-1.4, 1.0, -2.4]], ['candle', [1.4, 1.0, -2.4]], ['chandelier', [0, 4.2, -2.4]], ['fireplace', [-4, 0, -4.2]], ['frame', [3.4, 2.8, -4.3], { w: 1.1, h: .8, draw: corkCard }]],
    people: [
      { who: LORD, pos: [-1.7, 0, -2.4], h: 2.4, act: t => ({ expr: t < 9 ? 'smug' : 'grin', arm: t > 9.6 && t < 18 ? 'paint' : 'hips', hold: t > 12.3 ? HD(SP.cigarLid) : 'glass', turn: .5, react: [[2.4, 'hop']] }) },
      { who: LADY, pos: [1.7, 0, -2.4], h: 2.3, act: t => ({ expr: t < 9 ? 'smile' : 'laugh', arm: t > 9.6 && t < 18 ? 'paint' : 'hold', hold: t > 12.3 ? HD(SP.cigarLid) : 'glass', turn: -.5 }) },
      ...[0, 1].map(i => ({ who: GUEST(i), pos: [-3 + i * 6, 0, -1.2], h: 2.3, act: t => ({ expr: t < 15.6 ? 'surprised' : 'starstruck', arm: 'hold', hold: 'glass', react: [[16.4, 'hop']] }) }))] }),
  lawn: (W, S) => W.outdoor({ sky: 'day', ground: 'grass', groundOpts: { color: '#7aaa5a' }, town: 'old', townRadius: [18, 34], trees: 6, birds: true,
    props: [['fence', [0, 0, -2.6]], ['house', [0, 0, -12]], ['flowerpot', [-3, 0, -2]]],
    people: [{ who: LORD, pos: [-1.6, 0, -1.6], h: 2.4, act: t => ({ expr: 'proud', arm: 'paint', hold: HD(SP.racket) }) }, { who: LADY, pos: [1.6, 0, -3.6], h: 2.3, act: t => ({ expr: 'happy', arm: 'paint', hold: HD(SP.racket) }) }] }),
  shop: (W, S) => LIB.street1860(W, { props: [['counter', [0, 0, -2.4]], ['sign', [0, 2.4, -3], { text: 'JAQUES · LONDON' }], ['crate', [2.4, 0, -2]], ['crate', [-2.4, 0, -2]]],
    people: [{ who: SELLER, pos: [0, 0, -1.6], h: 2.4, act: t => ({ expr: t < 24.3 ? 'proud' : t < 25 ? 'sad' : 'starstruck', arm: t < 24.3 ? 'present' : t < 25 ? 'droop' : 'up', hold: t < 24.3 ? 'GOSSIMA' : t > 25 ? 'PING-PONG' : undefined, react: [[25.2, 'jump']] }) }] }),
  host: (W, S) => LIB.newsroom(W, { props: [['screen', [0, 2.8, -3.6], { w: 2.4, h: 1.4, draw: corkCard }]],
    people: [{ who: 'host', pos: [0, 0, -.6], h: 2.4, talk: true, act: t => ({ expr: 'smug', arm: 'point' }) }] }),
  arena: (W, S) => LIB.modernCity(W, { crowds: [{ center: [0, 0, -1.2], n: 14, spread: [9, 3], era: 'modern', h: 2.2, exprs: ['happy', 'grin', 'starstruck'], cheer: [[29, 31]] }] }),
};
const H = 1.5, TABLE = [0, 1.1, -2.4];
export const shots = S => [
  // The first ping pong ball was a champagne cork.
  { at: 0, graphic: corkCard },
  { set: 'dining', at: 1.5, tr: ['zoom', .3], ...S.cam.crash({ target: TABLE, dir: [.1, .3, 1], d0: 5, d1: 2.6, fov: 42 }), cover: false },
  // You see, in the 1880s, rich Victorians in England were crazy about lawn tennis. But they wanted to play it indoors.
  { set: 'lawn', at: 2.6, tr: ['scroll', .9, '1880s', 'ENGLAND'], ...S.cam.drone({ points: [[-8, 6, 8], [-3, 4, 4], [0, 2.4, 1.6]], look: [0, 1.4, -2.4] }), cover: false },
  { set: 'lawn', at: 5.3, ...S.cam.side({ target: [-1.6, H, -1.6], yaw: 30, d: 3.4 }), cover: false },
  { set: 'dining', at: 8.0, tr: ['door', .5], ...S.cam.drone({ points: [[0, 4, 6], [0, 3, 3.4], [0, 2.4, 1.4]], look: TABLE }), cover: false },
  // So after dinner, they moved the game onto the dining table.
  { set: 'dining', at: 9.6, ...S.cam.high({ target: TABLE, yaw: 0, d: 4.4 }), cover: false },
  { set: 'dining', at: 11.0, ...S.cam.side({ target: [1.7, H, -2.4], yaw: -30, d: 3.4 }), cover: false },
  // A row of books became the net, and cigar box lids became paddles.
  { set: 'dining', at: 12.3, ...S.cam.high({ target: TABLE, yaw: 25, d: 3.6 }), cover: false },
  { at: 13.8, graphic: kitCard },
  // And the ball? A cork from the champagne they just drank.
  { at: 15.6, graphic: corkCard },
  { set: 'dining', at: 16.6, ...S.cam.orbit({ target: TABLE, r: 4.6, from: 40, to: -10 }), cover: false },
  // But here's the twist. In 1891, a games maker, Jaques of London, sold it in a box called Gossima.
  { set: 'host', at: 17.9, tr: ['page', .4], ...S.cam.push({ target: [0, H, -.6], d0: 4, d1: 2.6 }), cover: false },
  { set: 'shop', at: 18.9, tr: ['scroll', .9, '1891', 'LONDON'], ...S.cam.drone({ points: [[-6, 5, 6], [-2, 3, 3], [0, 2.4, 1]], look: [0, 1.6, -1.6] }), cover: false },
  { at: 22.4, graphic: boxCard },
  // It flopped. So they renamed it after the sound the ball made. Ping. Pong. That name took off.
  { set: 'shop', at: 24.3, ...S.cam.crash({ target: [0, H, -1.6], dir: [.1, .05, 1], d0: 4.4, d1: 2.2 }), cover: false },
  { at: 25.7, graphic: soundCard },
  // Today, table tennis is an Olympic sport.
  { set: 'arena', at: 28.6, tr: ['zoom', .3], ...S.cam.drone({ points: [[0, 12, 16], [0, 6, 8], [0, 3, 3]], look: [0, 1.6, -2] }), cover: false },
  // And it all started with → back to the cork
  { at: 30.7, tr: ['dissolve', .3], graphic: corkCard },
];
export const tags = [[8.0, 9.6, 'AFTER DINNER', 'a Victorian parlour']];
export const sfx = S => [
  [.1, 'pop', .7], [1.5, 'clink', .5], [2.6, 'paper', .5], [5.3, 'tick', .5], [8.0, 'door', .5], [9.7, 'whoosh', .5], [12.4, 'paper', .5], [13.9, 'pop', .5], [14.4, 'pop', .5], [14.9, 'pop', .5],
  [15.7, 'pop', .7], [16.7, 'laugh', .6], [17.9, 'riser', .5], [19.0, 'paper', .5], [22.5, 'ding', .5], [24.9, 'buzzer', .6], [25.8, 'tick', .7], [27.0, 'tick', .7], [27.4, 'tick', .7], [28.7, 'crowd', .6], [29.4, 'cheer', .6], [30.8, 'pop', .6],
];
export const music = { era: 'pluck', moods: [[0, 'bright'], [2.6, 'warm'], [9.6, 'bright'], [17.9, 'tense'], [25.7, 'big']], hits: [24.9] };
