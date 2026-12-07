// 2.5D STICKMAN CARTOON — the remake toolkit. Shared pieces for every short in this style
// (and for the remakes of the OTTOMAN / OTTOMAN VOX shorts on their own voices):
//   import * as T from '../../styles/toon/remake.mjs';
//   T.CAST.host, T.CAST.engineer(1), T.CAST.suit(0) …          the stock cast (toon wardrobe)
//   { at: 'word', trans: 'smack', ...T.shot({ set, actors, move, cam … }, extra) }   a shot in one line
//   T.say(ctx, S, 'The *big* idea', { at: S.at('big') })        a headline in the cartoon look
//   T.screen(ctx, S, paint | OLD.scenes, { pose, … })           the host presents a picture on a big wall TV
//   T.insert(ctx, S, paint | OLD.scenes, { at })                 a full-frame pop-up picture (maps, charts, numbers)
//   T.sign(S, key, 'TEXT', o)                                    a painted sign / plaque texture
//   T.loop(scene)                                                the ending that is the opening again (seamless replay)
//   T.stamp(ctx, S, 'NO!', { at }) · T.bulb(ctx, S, { at }) · T.spray(ctx, S, { from, to, at })   gags: a rubber stamp, the idea bulb, a water jet
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';
import { HOST } from './character.mjs';

export { clamp, lerp, ease, tween, TAU, HOST };
export const INK = '#1b1612', YELLOW = '#ffd43b', RED = '#d8382a', BLUE = '#3f8fd8', GREEN = '#4caa5a', CREAM = '#fbf6ea';

// ---- the stock cast ----
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const HAIRC = ['#2a1c14', '#5a3a22', '#1b1612', '#8a5a2a', '#c9a24a', '#6a6a6a'];
export const CAST = {
  host: HOST,
  hostSmug: { ...HOST, emotion: 'smug' },
  engineer: (i = 0) => ({ outfit: 'labcoat', shirt: pick(['#4a8ad8', '#5ab06a', '#e8c34a', '#d8382a'], i), hair: pick(['side', 'short', 'buzz', 'curly'], i), hairColor: pick(HAIRC, i), glasses: i % 2 ? null : 'square' }),
  suit: (i = 0) => ({ outfit: 'suit', coat: pick(['#2e3a5a', '#3a3a3a', '#5a3a2a', '#2a4a3a'], i), shirt: '#f4efe4', tie: pick(['#c4371f', '#4a8ad8', '#e8c34a'], i), hair: pick(['side', 'short', 'bald', 'side'], i), hairColor: pick(HAIRC, i + 2), mustache: i % 3 === 2 ? 'thick' : null }),
  boss: (i = 0) => ({ outfit: 'suit', coat: '#26221e', tie: RED, hat: 'tophat', mustache: 'handlebar', hairColor: '#3a2a1a', emotion: 'smug' }),
  worker: (i = 0) => ({ outfit: 'tee', coat: pick(['#3f8fd8', '#d8382a', '#4caa5a', '#e8a33a'], i), hat: pick(['cap', 'hardhat', 'beanie', null], i), hair: 'short', hairColor: pick(HAIRC, i), belt: '#5a3a1a' }),
  kid: (i = 0) => ({ outfit: 'tee', coat: pick(['#f2c230', '#3f8fd8', '#e05a8a', '#4caa5a'], i), hair: pick(['spiky', 'ponytail', 'short', 'bun'], i), hairColor: pick(HAIRC, i + 1), s: 0.8 }),
  woman: (i = 0) => ({ outfit: 'dress', coat: pick(['#d8382a', '#3f8fd8', '#9a5ac8', '#4caa5a'], i), hair: pick(['long', 'bun', 'ponytail', 'curly'], i), hairColor: pick(HAIRC, i + 3) }),
  soldier: (i = 0) => ({ outfit: 'uniform', coat: '#5e6a44', hat: 'army', belt: '#3a2a1a', emotion: 'determined' }),
  officer: (i = 0) => ({ outfit: 'uniform', coat: '#2a3a6a', hat: 'kepi', mustache: 'thick', badge: true, emotion: 'determined' }),
  roman: (i = 0) => ({ outfit: 'armor', coat: '#c8a050', shirt: '#b8281c', hat: 'roman', crest: RED, emotion: 'determined', cape: i % 2 ? null : '#b8281c' }),
  senator: (i = 0) => ({ outfit: 'toga', coat: '#f4efe4', shirt: '#9a2a2a', hair: pick(['short', 'bald', 'side'], i), hairColor: '#6a6a6a', hat: i === 0 ? 'wreath' : null }),
  greek: (i = 0) => ({ outfit: 'armor', coat: '#c08a3a', shirt: '#a8281c', hat: 'greek', crest: '#2a1c12', beard: 'short', cape: '#a8281c', emotion: 'determined' }),
  king: (i = 0) => ({ outfit: 'robe', coat: '#5a2a6a', pattern: 'dots', patternColor: '#e8c34a', hat: 'crown', beard: 'long', hairColor: '#3a2a1a', cape: '#a8281c', emotion: 'smug' }),
  queen: (i = 0) => ({ outfit: 'dress', coat: '#7a2a8a', hat: 'tiara', hair: 'long', hairColor: '#7a3a1a' }),
  knight: (i = 0) => ({ outfit: 'armor', coat: '#a8aeb4', hat: 'knight', crest: RED, emotion: 'determined' }),
  viking: (i = 0) => ({ outfit: 'tunic', coat: '#6a5a3a', hat: 'viking', beard: 'long', hairColor: pick(['#c07a2a', '#d8b46a', '#8a3a1a'], i), emotion: 'furious' }),
  samurai: (i = 0) => ({ outfit: 'robe', coat: '#2a2a34', hat: 'samurai', mustache: 'thin', emotion: 'determined' }),
  emperor: (i = 0) => ({ outfit: 'robe', coat: '#e8c34a', pattern: 'dots', patternColor: '#c4371f', hat: 'scholar', beard: 'long', hairColor: '#1b1612', emotion: 'smug' }),
  scholar: (i = 0) => ({ outfit: 'robe', coat: pick(['#2a4a6a', '#6a2a2a'], i), hat: 'scholar', beard: 'short', hairColor: '#1b1612' }),
  sailor: (i = 0) => ({ outfit: 'tee', coat: '#f4f4f0', pattern: 'hstripes', patternColor: BLUE, hat: 'beanie', hatColor: '#2a3a6a', beard: i % 2 ? 'short' : null }),
  captain: (i = 0) => ({ outfit: 'uniform', coat: '#1f2a4a', hat: 'captain', beard: 'short', hairColor: '#eeeae0', emotion: 'determined' }),
  pirate: (i = 0) => ({ outfit: 'coat', coat: '#7a1f1f', hat: 'pirate', beard: 'long', hairColor: '#1b1612', emotion: 'smug' }),
  cowboy: (i = 0) => ({ outfit: 'vest', coat: '#8a5a2a', shirt: '#e8dcc0', hat: 'cowboy', mustache: 'thick', belt: '#3a2a1a' }),
  chef: (i = 0) => ({ outfit: 'apron', coat: '#f4f4f0', shirt: '#f4f4f0', hat: 'chef', mustache: 'handlebar', hairColor: '#1b1612' }),
  police: (i = 0) => ({ outfit: 'uniform', coat: '#1f3a7a', hat: 'police', mustache: i % 2 ? 'thick' : null, badge: true }),
  doctor: (i = 0) => ({ outfit: 'labcoat', shirt: '#4caa5a', hair: 'side', glasses: 'round', hairColor: '#6a6a6a' }),
  nurse: (i = 0) => ({ outfit: 'dress', coat: '#f4f4f0', hat: 'nurse', hair: 'bun', hairColor: pick(HAIRC, i) }),
  farmer: (i = 0) => ({ outfit: 'tee', coat: '#c4371f', pattern: 'checks', patternColor: '#8a1f14', hat: 'pith', hatColor: '#d8b46a', beard: i % 2 ? 'stubble' : null }),
  pilgrim: (i = 0) => ({ outfit: 'coat', coat: '#26221e', shirt: '#f4f4f0', hat: 'tophat', hatColor: '#26221e', band: '#e8c34a' }),
  native: (i = 0) => ({ outfit: 'tunic', coat: '#a8743a', pattern: 'hstripes', patternColor: '#c4371f', hair: 'long', hairColor: '#1b1612', hat: 'headband', hatColor: '#c4371f' }),
  santa: { outfit: 'coat', coat: '#d0281c', hat: 'santa', beard: 'long', beardColor: '#ffffff', mustache: 'thick', belt: '#1b1612', emotion: 'happy' },
  artist: (i = 0) => ({ outfit: 'tee', coat: '#f4f4f0', pattern: 'hstripes', patternColor: '#1b1612', hat: 'beret', mustache: 'thin' }),
  // a mixed crowd of townsfolk: pass as crowds' who: T.CAST.crowd
  crowd: i => pick([CAST_W(i), CAST_S(i), CAST_D(i), CAST_K(i)], i * 7 + 3),
};
function CAST_W(i) { return CAST.worker(i); }
function CAST_S(i) { return CAST.suit(i); }
function CAST_D(i) { return CAST.woman(i); }
function CAST_K(i) { return { ...CAST.worker(i + 1), hat: null, hair: pick(['curly', 'side', 'bun'], i) }; }

// ---- a shot in one line ----
// { at: 'word', trans: 'smack', ...T.shot(o | (u, S) => o, extra(ctx, u, S, view)) }
export function shot(o, extra) {
  return { draw(ctx, u, S) { const view = S.d3.shot(ctx, typeof o === 'function' ? o(u, S) : o); if (extra) extra(ctx, u, S, view); } };
}
// an actor in one line: T.act('left', T.CAST.host, { pose: 'point', mood: 'smug', talk: true, h: 1.75 })
export function act(at, who, o = {}) {
  const { talk, h, shadow, ...perf } = o;
  return { at, who, talk, h: h ?? (who && who.s ? 1.75 * who.s : 1.75), shadow, perf };
}

// ---- type ----
// a headline in the cartoon look (the skin styles S.v.headline: capitals, white, ink outline, *accent* yellow)
export function say(ctx, S, text, o = {}) { S.v.headline(ctx, text, S.W / 2, o.y ?? 330, o.size ?? 92, { at: o.at ?? 0, maxW: o.maxW ?? 940, stagger: o.stagger ?? 0.07 }); }
// a number that counts up (a date, a price, a count): T.count(ctx, S, 1957, { from: 1900, at, dur, y, prefix, suffix })
export function count(ctx, S, to, o = {}) {
  const k = ease.outCubic(clamp((S.u - (o.at ?? 0)) / (o.dur ?? 0.8))), v = Math.round(lerp(o.from ?? 0, to, k)), txt = (o.prefix || '') + (o.comma ? v.toLocaleString('en-US') : v) + (o.suffix || '');
  if (S.u < (o.at ?? 0)) return;
  const sz = o.size ?? 170, pop = ease.outBack(clamp((S.u - (o.at ?? 0)) / 0.25));
  ctx.save(); ctx.translate(S.W / 2, o.y ?? 520); ctx.scale(pop, pop); ctx.rotate(o.rot ?? -0.04); ctx.font = `${sz}px Luckiest`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(txt, 8, 16); ctx.lineWidth = sz * 0.2; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 6); ctx.fillStyle = o.color || YELLOW; ctx.fillText(txt, 0, 6); ctx.restore();
}

// a red rubber stamp that slams down: T.stamp(ctx, S, 'REJECTED', { at, x, y, rot, color, size })
export function stamp(ctx, S, text, o = {}) {
  const u = S.u - (o.at ?? 0); if (u < 0) return; const k = clamp(u / 0.14), sc = lerp(2.4, 1, ease.outCubic(k)), sz = o.size ?? 150, col = o.color || '#d8281c';
  ctx.save(); ctx.translate(o.x ?? S.W / 2, o.y ?? 900); ctx.rotate(o.rot ?? -0.14); ctx.scale(sc, sc); ctx.globalAlpha = 0.25 + 0.75 * k;
  ctx.font = `${sz}px Luckiest`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(text).width;
  ctx.strokeStyle = col; ctx.lineWidth = sz * 0.11; ctx.strokeRect(-tw / 2 - sz * 0.27, -sz * 0.67, tw + sz * 0.54, sz * 1.27);
  ctx.lineWidth = sz * 0.07; ctx.strokeStyle = '#fff'; ctx.strokeText(text, 0, sz * 0.04); ctx.fillStyle = col; ctx.fillText(text, 0, sz * 0.04); ctx.restore();
}
// the idea: a light bulb pops on with spinning rays: T.bulb(ctx, S, { at, x, y, s })
export function bulb(ctx, S, o = {}) {
  const u = S.u - (o.at ?? 0); if (u < 0) return; const k = ease.outBack(clamp(u / 0.3)) * (o.s ?? 1);
  ctx.save(); ctx.translate(o.x ?? 820, o.y ?? 330); ctx.scale(k, k);
  ctx.strokeStyle = YELLOW; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + u * 0.8, r0 = 112, r1 = 150 + 14 * Math.sin(u * 12 + i); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.fillStyle = '#fff3a0'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -10, 78, 0.75 * Math.PI, 0.25 * Math.PI); ctx.lineTo(30, 80); ctx.lineTo(-30, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-32, 80, 64, 40); ctx.strokeRect(-32, 80, 64, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-30, -38, 14, 26, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
// a stream of water in the frame (a squirt, a blast from a pipe): T.spray(ctx, S, { from: [x, y], to: [x, y], at, dur, arc, width, n })
export function spray(ctx, S, o = {}) {
  const u = S.u - (o.at ?? 0); if (u < 0) return; const [x0, y0] = o.from || [200, 1000], [x1, y1] = o.to || [900, 700], arc = o.arc ?? -160, wd = o.width ?? 26;
  const reach = clamp(u / (o.grow ?? 0.25)), fade = o.dur != null ? clamp((o.dur - u) / 0.3) : 1; if (fade <= 0) return;
  const P = t => [lerp(x0, x1, t), lerp(y0, y1, t) + arc * 4 * t * (1 - t)];
  ctx.save(); ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = () => { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = P(i / 24 * reach); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
  path(); ctx.strokeStyle = INK; ctx.lineWidth = wd + 10; ctx.stroke(); path(); ctx.strokeStyle = '#5ab8f0'; ctx.lineWidth = wd; ctx.stroke(); path(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = wd * 0.3; ctx.stroke();
  for (let i = 0; i < (o.n ?? 16); i++) { const t = ((u * 2.2 + i / (o.n ?? 16)) % 1) * reach, [x, y] = P(t), r = wd * (0.25 + 0.35 * Math.abs(Math.sin(i * 7.3))); ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + Math.sin(i * 3.1) * wd, y + Math.cos(i * 2.3) * wd, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  if (reach >= 1) { const [x, y] = P(1); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32, l = 30 + 40 * ((u * 3 + i * 0.37) % 1); ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * l, y + Math.sin(a) * l, 7, 0, TAU); ctx.fill(); ctx.stroke(); } }
  ctx.restore();
}

// ---- textures ----
export const tex = (S, key, w, h, paint) => S.d3.texture(key, w, h, (c, W, H) => paint(c, W, H, S));
export const live = (S, key, w, h, paint) => S.d3.live(key, w, h, (c, W, H) => paint(c, W, H, S));
// a painted sign: a plank (or a board, o.kind = 'board' | 'plank' | 'neon' | 'paper') with big cartoon letters
export const sign = (S, key, text, o = {}) => S.d3.texture('sign|' + key, o.w ?? 1024, o.h ?? 320, (c, w, h) => {
  const kind = o.kind || 'plank', bg = o.bg || (kind === 'plank' ? '#b07a44' : kind === 'neon' ? '#1b1612' : kind === 'paper' ? CREAM : '#2a5a3a');
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (kind === 'plank') { c.strokeStyle = 'rgba(60,30,10,0.35)'; c.lineWidth = 4; for (let y = h / 3; y < h; y += h / 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
  c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);
  let size = o.size ?? Math.round(h * 0.55); c.font = `${size}px Luckiest`; while (c.measureText(text).width > w * 0.88 && size > 20) { size -= 4; c.font = `${size}px Luckiest`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (kind === 'neon') { c.shadowColor = o.color || '#ff5a7a'; c.shadowBlur = 30; }
  c.lineWidth = size * 0.16; c.strokeStyle = INK; if (kind !== 'neon') c.strokeText(text, w / 2, h / 2 + size * 0.06);
  c.fillStyle = o.color || (kind === 'plank' ? '#fff4d6' : kind === 'paper' ? INK : '#ffffff'); c.fillText(text, w / 2, h / 2 + size * 0.06);
});
// the old short's picture of this moment as a texture (OTTOMAN VOX storyboards; the cast is redrawn as toons)
const pictureOf = (S, src, key, o = {}) => (typeof src === 'function' ? S.d3.live('pic|' + key, o.pw ?? 940, o.ph ?? 1060, (c, w, h) => src(c, w, h, S)) : S.d3.vox(src, { t: o.t, key }));

// ---- the host's studio: a wall TV with the picture, the host standing next to it ----
// T.screen(ctx, S, paint(c, w, h, S) | OLD.scenes, { pose, mood, gestures, react, talk, side: 1, move, cam, t, light, build: wall })
// Framed for the narrow portrait frame: a 1.4 m TV left of centre, the host at its right edge.
export function screen(ctx, S, src, o = {}) {
  const tx = pictureOf(S, src, o.key || 'screen', o), side = o.side ?? 1, fw = 1.4, fh = fw * (o.ph ?? 1060) / (o.pw ?? 940);
  const { pose = 'present', mood = 'deadpan', gestures, react, talk = false, cam = {}, actors = [], build, ...rest } = o;
  return S.d3.shot(ctx, { set: 'room', table: false, light: 'day', move: { kind: 'push', amount: 0.5 }, dof: 0.35, ...rest,
    build: (w, S2) => {
      if (build) build(w, S2);
      w.box([-side * 0.3, 2.02 - fh / 2 - 0.1, -3.3], [fw + 0.2, fh + 0.2, 0.08], INK, { ink: 1 });
      w.card([-side * 0.3, 2.02, -3.24], [fw, fh], tx, { ink: 1 });
    },
    actors: [{ at: [side * 0.56, 0, -2.5], who: { ...HOST, face: -side }, h: 1.75, talk, perf: { pose, mood, gestures, react, look: -0.1 * side } }, ...actors],
    cam: { target: [0, 1.75, -2.6], dist: 4.8, height: 0.1, ...cam } });
}

// ---- a full-frame pop-up picture: a sunburst behind a tilted, ink-framed picture that bounces in ----
// T.insert(ctx, S, paint | OLD.scenes, { at, rot, bg: [colour, colour], host: true })
export function insert(ctx, S, src, o = {}) {
  const tx = pictureOf(S, src, o.key || 'insert', o), u = S.u - (o.at ?? 0), k = ease.outBack(clamp(u / 0.35));
  const [b0, b1] = o.bg || [YELLOW, '#ffb52e'];
  ctx.save(); ctx.fillStyle = b0; ctx.fillRect(0, 0, S.W, S.H);
  ctx.translate(S.W / 2, S.H * 0.46); ctx.rotate(S.t * 0.15); ctx.fillStyle = b1;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, S.H, i / 16 * TAU, (i + 0.5) / 16 * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const pw = 900, ph = pw * tx.height / tx.width;
  ctx.save(); ctx.translate(S.W / 2, S.H * 0.46); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.rotate((o.rot ?? -0.03) + (1 - k) * 0.2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-pw / 2 + 14, -ph / 2 + 22, pw, ph);
  ctx.fillStyle = INK; ctx.fillRect(-pw / 2 - 16, -ph / 2 - 16, pw + 32, ph + 32);
  ctx.drawImage(tx, -pw / 2, -ph / 2, pw, ph);
  ctx.restore();
}

// ---- the loop: the last scene is the first scene again, so the end flows straight into the start ----
// T.loop(scenes[0], { start, title }) — same drawing, same framing; the voice's last line leads into the first.
export function loop(first, o = {}) {
  const firstShot = first.shots ? first.shots[0] : first;
  return { start: o.start, title: o.title || first.title, trans: o.trans || 'pop', draw: (ctx, u, S) => firstShot.draw(ctx, (o.offset ?? 0) + u, S) };
}

// ---- props for the hands (perf.hold / o.hold) ----
export const props = {
  paper: (c, a) => { c.save(); c.rotate(-a + 0.2); c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-6, -46, 40, 52); c.strokeRect(-6, -46, 40, 52); c.fillStyle = '#9a8a7a'; for (let i = 0; i < 4; i++) c.fillRect(0, -38 + i * 10, 28, 3); c.restore(); },
  scroll: (c, a) => { c.save(); c.rotate(-a + 0.2); c.fillStyle = '#efe0b8'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-6, -40, 32, 44); c.strokeRect(-6, -40, 32, 44); c.fillStyle = '#c9a227'; c.fillRect(-9, -44, 38, 7); c.fillRect(-9, 1, 38, 7); c.restore(); },
  sword: (c, a) => { c.save(); c.rotate(-a + Math.PI); c.fillStyle = '#d8dde2'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, 10); c.lineTo(4, 10); c.lineTo(3, 120); c.lineTo(0, 132); c.lineTo(-3, 120); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c9a227'; c.fillRect(-16, 4, 32, 8); c.strokeRect(-16, 4, 32, 8); c.restore(); },
  spear: (c, a) => { c.save(); c.rotate(-a + Math.PI); c.strokeStyle = '#6a4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 170); c.stroke(); c.fillStyle = '#c8ccd0'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, 168); c.lineTo(8, 168); c.lineTo(0, 200); c.closePath(); c.fill(); c.stroke(); c.restore(); },
  flag: col => (c, a) => { c.save(); c.rotate(-a + Math.PI); c.strokeStyle = '#6a4a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 160); c.stroke(); c.fillStyle = col || RED; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(2, 100, 70, 50); c.strokeRect(2, 100, 70, 50); c.restore(); },
  mug: (c, a) => { c.save(); c.rotate(-a); c.fillStyle = '#f4f4f0'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-12, -10, 26, 30); c.strokeRect(-12, -10, 26, 30); c.beginPath(); c.arc(16, 4, 7, -1.4, 1.4); c.stroke(); c.restore(); },
  bag: (c, a) => { c.save(); c.rotate(-a); c.fillStyle = '#c9a227'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 22, 20, 24, 0, 0, TAU); c.fill(); c.stroke(); c.font = '26px Luckiest'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('$', 0, 32); c.restore(); },
  torch: (c, a) => { c.save(); c.rotate(-a + Math.PI); c.fillStyle = '#6a4a2a'; c.fillRect(-4, -20, 8, 70); c.fillStyle = '#ff9a2a'; c.beginPath(); c.ellipse(0, 62, 12, 20, 0, 0, TAU); c.fill(); c.fillStyle = '#ffe07a'; c.beginPath(); c.ellipse(0, 58, 6, 11, 0, 0, TAU); c.fill(); c.restore(); },
  sheet: (col, pat) => (c, a) => { c.save(); c.rotate(-a + 0.25); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-10, -60, 70, 80); if (pat) pat(c); c.strokeRect(-10, -60, 70, 80); c.restore(); },
};
