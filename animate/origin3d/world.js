// The 3D world kit for 2.5D STICKMAN CARTOON: skies, grounds, towns, rooms, props, flat 2D cards
// and 2D people standing in 3D. A story builds each set with these, e.g.
//   sets: { den: W => W.room({ wall: '#7a3b32', window: 'snownight', props: [['xmastree', [-2.4, 0, -2]]] }) }
// Every builder returns a set: { scene, update(t, camera, ctx), add, people, cards }.
import { THREE, TAU, V, clamp, smooth, rnd, toon, flat, mesh, ink, box, masonBox, cyl, ball, canvasTex, speckle, sky, clouds, lights, sprite } from './lib.js';
import { drawPerson, INK, HOST_AS, setInk } from './chars.js';
import { drawAnimal, ANIMAL_CANVAS, ANIMAL_FEET } from './animals.js';
import { TEX, wallTex, PAINT } from './textures.js';
import * as L from './life.js';
export { TEX, L };

export { THREE, TAU, V, clamp, smooth, rnd, toon, flat, mesh, box, cyl, ball, canvasTex, INK };

// ---- skies (top, horizon, sun dir, sun colour, fog, light) ----
export const SKIES = {
  day: { top: 0x2f78c8, hor: 0xcfe8f2, sun: [.5, .45, -.7], sc: 0xfff4d0, fog: 0xcfe4ee, hemi: [0xeaf6ff, 0x5a6a50, 1.35], dir: [0xfff2d8, 2.0], grade: ['#7fb0e0', .08] },
  golden: { top: 0x2f5f9e, hor: 0xf7bd84, sun: [.55, .2, -.8], sc: 0xffe0a0, fog: 0xf2b983, hemi: [0xffe6c4, 0x7a4a2a, 1.25], dir: [0xffc98a, 2.1], grade: ['#ff9b45', .18] },
  dusk: { top: 0x24285e, hor: 0xe8806a, sun: [-.6, .08, -.8], sc: 0xffb07a, fog: 0x9a6a7a, hemi: [0xffc8b0, 0x3a2a40, 1.1], dir: [0xffa070, 1.4], grade: ['#c0608a', .14] },
  night: { top: 0x0b1030, hor: 0x2a3a6e, sun: [.4, .5, -.8], sc: 0xdfe8ff, fog: 0x1c2550, hemi: [0x8aa0e0, 0x1a1a30, 1.0], dir: [0xb8c8ff, 1.0], grade: ['#3050a0', .16], moon: true },
  snowday: { top: 0x5a8ac8, hor: 0xe6f0f6, sun: [.4, .35, -.8], sc: 0xffffff, fog: 0xe0eaf2, hemi: [0xf0f6ff, 0x8a9ab0, 1.45], dir: [0xfff6e8, 1.7], grade: ['#a0c0e8', .08] },
};

const ease = k => 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .18 * (1 - k);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BLINKS = new Map();   // per character: the times of its blinks over the next 120 s
const blink = (t, s = 0) => { let b = BLINKS.get(s); if (!b) { b = []; let u = hash(s * 3.1) * 2; for (let k = 0; u < 130; k++) { b.push(u); if (hash(s + k * 7.3) < .18) b.push(u + .22); u += 1.8 + hash(s * 1.7 + k) * 2.8; } BLINKS.set(s, b); }
  for (const x of b) { if (x > t) break; if (t - x < .11) return 1; } return 0; };
const PW = 768, PH = 1240;
/** a 2D person standing in 3D. who = preset name or outfit (chars.js). act(t) → drawPerson options + { x, y, z, flip, hide } */
export function person(scene, who, pos, h = 2.6, act = () => ({}), shadow = .35, res = 1.3) {
  const s = sprite(scene, Math.round(PW * res), Math.round(PH * res), h * PH / 1152, { ay: 1180 * res, pos, shadow, lit: true, castShadow: res >= .6 });
  s.res = res;
  s.home = pos; s.act = act; s.who = who; s.whoBase = who;
  // a change of expression fades over 0.14 s, with a small pop of the body
  s.set = o => {
    const jumped = s.lastT === undefined || Math.abs(o.t - s.lastT) > .2; s.lastT = o.t;   // a jump in time (stills) never fades
    if (o.expr !== s.cur) { s.prev = jumped ? undefined : s.cur; s.cur = o.expr; s.at = o.t; }
    const k = s.prev !== undefined ? clamp((o.t - s.at) / .14) : 1;
    s.draw(g => {
      g.globalAlpha = 1; g.scale(s.res, s.res); if (o.flip) { g.translate(PW, 0); g.scale(-1, 1); } g.translate(0, 70);
      const pop = { ...o, squash: (o.squash || 0) - (1 - k) * .05 };
      if (k < 1) { drawPerson(g, s.who, { ...pop, expr: s.prev }); g.globalAlpha = smooth(k); }
      drawPerson(g, s.who, pop);
    });
  };
  return s;
}

// ---- walking along a path: act: t => ({ ...W.walk(t, [[t0, [x, z]], [t1, [x, z]], …]) }) ----
// moves the person between the points at an even pace, sets the walk cycle from the speed (one stride ≈ 0.9 m)
// and faces them the way they go (flip when walking towards −x). Before t0 / after the last point they stand still.
export function walk(t, pts, { stride = .9 } = {}) {
  if (t <= pts[0][0]) return { x: pts[0][1][0], z: pts[0][1][1] };
  for (let i = 1; i < pts.length; i++) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; if (t <= t1) { const k = (t - t0) / (t1 - t0), sp = Math.hypot(b[0] - a[0], b[1] - a[1]) / (t1 - t0);
    let dist = 0; for (let j = 1; j < i; j++) dist += Math.hypot(pts[j][1][0] - pts[j - 1][1][0], pts[j][1][1] - pts[j - 1][1][1]); dist += Math.hypot(b[0] - a[0], b[1] - a[1]) * k;
    return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, walk: sp / stride, walkPhase: dist / (stride * 2), flip: b[0] < a[0] }; } }
  const [, e] = pts[pts.length - 1], [, d] = pts[pts.length - 2]; return { x: e[0], z: e[1], flip: e[0] < d[0] };
}

// ---- speech bubbles and pops above a head: act returns bubble: { text, kind: 'say'|'think'|'shout' } or pop: '!'|'?'|'!?'|'stars'|'idea'|'...' ----
function bubbleCard(scene) {
  let fn = null; const b = card(scene, 1.7, 1.08, (g, w, h, t) => fn && fn(g, w, h, t), { px: 440, frame: false, face: true });
  b.key = null; b.since = 0; b.mesh.renderOrder = 5;
  b.set = (o, t) => { const key = JSON.stringify(o); if (key !== b.key) { b.key = key; b.since = t; fn = paintBubble(o); b.paint(t); } };
  return b;
}
function paintBubble(o) {
  return (g, w, h) => {
    g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = INK;
    if (o.pop) { const p = o.pop; g.font = `${h * .62}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (p === 'stars') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; star(g, w / 2 + Math.cos(a) * w * .3, h * .55 + Math.sin(a) * h * .18, h * .1); } return; }
      if (p === 'idea') { g.beginPath(); g.arc(w / 2, h * .42, h * .26, 0, TAU); g.fillStyle = '#fff6a0'; g.fill(); g.stroke(); g.fillStyle = '#b0b0b8'; g.fillRect(w / 2 - h * .1, h * .66, h * .2, h * .16); g.strokeRect(w / 2 - h * .1, h * .66, h * .2, h * .16); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * h * .34, h * .42 + Math.sin(a) * h * .34); g.lineTo(w / 2 + Math.cos(a) * h * .44, h * .42 + Math.sin(a) * h * .44); g.stroke(); } return; }
      g.lineWidth = 16; g.strokeText(p, w / 2, h * .55); g.fillStyle = p.includes('?') ? '#ffd23a' : '#ff4a3a'; g.fillText(p, w / 2, h * .55); return; }
    const kind = o.kind || 'say', pad = w * .08, bw = w - pad * 2, bh = h * .7;
    g.fillStyle = '#fff';
    if (kind === 'think') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.moveTo(w / 2 + Math.cos(a) * bw * .44 + bw * .1, h * .38 + Math.sin(a) * bh * .4); g.arc(w / 2 + Math.cos(a) * bw * .38, h * .38 + Math.sin(a) * bh * .36, bh * .2, 0, TAU); } g.fill(); g.stroke(); g.beginPath(); g.ellipse(w / 2, h * .38, bw * .4, bh * .38, 0, 0, TAU); g.fill(); for (const [x, y, r] of [[.42, .82, .05], [.36, .93, .03]]) { g.beginPath(); g.arc(w * x, h * y, h * r, 0, TAU); g.fill(); g.stroke(); } }
    else if (kind === 'shout') { g.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, r = i % 2 ? .36 : .5; g.lineTo(w / 2 + Math.cos(a) * bw * r, h * .4 + Math.sin(a) * bh * r * .9); } g.closePath(); g.fillStyle = '#ffe14a'; g.fill(); g.stroke(); }
    else { g.beginPath(); g.roundRect(pad, h * .04, bw, bh, h * .2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w * .4, h * .04 + bh - 4); g.lineTo(w * .34, h * .96); g.lineTo(w * .54, h * .04 + bh - 4); g.fill(); g.stroke(); g.fillRect(w * .4, h * .04 + bh - 14, w * .14, 12); }
    // big text that wraps onto up to 3 lines, so a long line stays readable on a phone
    let fs = h * .26, lines; const wrap = () => { g.font = `${fs}px "Archivo Black"`; const out = []; let cur = ''; for (const wd of String(o.text).split(' ')) { const tr = cur ? cur + ' ' + wd : wd; if (g.measureText(tr).width > bw * .8 && cur) { out.push(cur); cur = wd; } else cur = tr; } out.push(cur); return out; };
    for (lines = wrap(); (lines.length * fs * 1.08 > bh * .8 || lines.some(l => g.measureText(l).width > bw * .84)) && fs > 12; lines = wrap()) fs -= 2;
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, h * .04 + bh / 2 + (i - (lines.length - 1) / 2) * fs * 1.08));
  };
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 6; g.stroke(); }

// ---- an emotion arc: expr: W.arc(t, [[0, 'happy'], [3.2, 'worried'], [5, 'sad']]) (times or seconds from your own clock) ----
export const arc = (t, keys) => { let e = keys[0][1]; for (const [k, x] of keys) if (t >= k) e = x; return e; };

// ---- reactions: act(t) can return react: [[time or word, kind], …] ----
// jump hop doubletake shake nod flinch tremble faint spin pop slip cheer
export const REACTIONS = {
  jump: [.62, u => { const air = clamp((u - .12) / .4); return { y: Math.sin(Math.PI * air) * .6, squash: u < .12 ? .12 * Math.sin(Math.PI * u / .12) : u < .52 ? -.1 * Math.sin(Math.PI * air) : .12 * Math.sin(Math.PI * (u - .52) / .1), tuck: Math.sin(Math.PI * air) * 120, arm: 'up' }; }],
  hop: [.36, u => ({ y: Math.sin(Math.PI * clamp(u / .3)) * .22, squash: u > .3 ? .08 * Math.sin(Math.PI * (u - .3) / .06) : -.05 * Math.sin(Math.PI * u / .3) })],
  doubletake: [.8, u => u < .28 ? { turn: -.7 * smooth(u / .12) } : { turn: -.7 * (1 - smooth((u - .28) / .08)), expr: 'shock', y: u < .5 ? Math.sin(Math.PI * (u - .28) / .22) * .18 : 0, squash: u > .5 && u < .6 ? .08 : 0 }],
  shake: [.6, u => ({ tilt: Math.sin(u * 32) * .1 * (1 - u / .6), turn: Math.sin(u * 32) * .3 * (1 - u / .6) })],
  nod: [.5, u => ({ headY: Math.abs(Math.sin(u * 13)) * 22 * (1 - u / .5) })],
  flinch: [.45, u => ({ rot: -.16 * Math.sin(Math.PI * clamp(u / .45)), squash: .08 * Math.sin(Math.PI * clamp(u / .2)), expr: 'scared' })],
  tremble: [1.0, u => ({ tremble: 1.4, expr: 'scared' })],
  faint: [9, u => ({ rot: 1.5 * (u < .5 ? (u / .5) ** 2 : 1), squash: u > .5 && u < .6 ? .1 : 0, expr: 'dizzy' })],
  slip: [9, u => ({ rot: -1.5 * (u < .3 ? (u / .3) ** 2 : 1), y: u < .3 ? Math.sin(Math.PI * u / .3) * .3 : 0, expr: 'shock' })],
  spin: [.5, u => ({ flipX: Math.cos(u / .5 * TAU) })],
  pop: [.3, u => ({ squash: -.15 * Math.sin(Math.PI * u / .3) * (1 - u / .3) })],
  cheer: [1.2, u => ({ y: Math.abs(Math.sin(u * 8)) * .2, arm: 'cheer', expr: 'happy' })],
  // crew pass 2: bigger cartoon moves
  flip: [.7, u => { const k = clamp(u / .6); return { rot: -TAU * smooth(k), y: Math.sin(Math.PI * k) * .9, squash: u > .6 ? .12 * Math.sin(Math.PI * (u - .6) / .1) : 0 }; }],
  dash: [.6, u => ({ rot: .22 * Math.sin(Math.PI * clamp(u / .6)), squash: -.06 * Math.sin(Math.PI * clamp(u / .6)) })],
  stomp: [.5, u => ({ y: u < .2 ? Math.sin(Math.PI * u / .2) * .35 : 0, squash: u > .2 && u < .32 ? .18 * Math.sin(Math.PI * (u - .2) / .12) : 0, expr: 'furious' })],
  bounce: [1.4, u => ({ y: Math.abs(Math.sin(u * 9)) * .28, squash: -.05 * Math.abs(Math.cos(u * 9)) })],
};
const IDLE_ARMS = ['hang', 'hips', 'present'], IDLE_ALT = ['hips', 'chin', 'shrug', 'present'];
function reacting(list, t, ctx) {
  let out = {};
  for (const [w, kind] of list || []) {
    const t0 = typeof w === 'string' ? ctx.at(w) : w, R = REACTIONS[kind]; if (!R) throw new Error('unknown reaction ' + kind);
    if (t >= t0 && t < t0 + R[0]) out = { ...out, ...R[1](t - t0) };
  }
  return out;
}
/** an animal standing in 3D: kind horse | dog | cat | reindeer | bird; h = its height (m); act(t) → drawAnimal options + { x, y, z, flip, hide } */
export function animal(scene, kind, pos, h = 2, act = () => ({}), res = .6) {
  const [cw, ch] = ANIMAL_CANVAS, H = h * ch / ({ horse: 560, reindeer: 640, dog: 420, cat: 360, bird: 330, elephant: 470 }[kind] || 500);
  const s = sprite(scene, Math.round(cw * res), Math.round(ch * res), H, { ay: ANIMAL_FEET * res, pos, shadow: .6, lit: true, castShadow: true });
  s.home = pos; s.act = act; s.kind = kind;
  s.set = o => s.draw(g => { g.scale(res, res); if (o.flip) { g.translate(cw, 0); g.scale(-1, 1); } drawAnimal(g, kind, o); });
  return s;
}
/** a flat 2D picture standing in 3D: draw(g, w, h, t). live = redraw every frame. frame = ink + paper border */
export function card(scene, w, h, draw, { pos = [0, 0, 0], rot = [0, 0, 0], px = 512, live = false, frame = true, face = false, light = false, fog = true } = {}) {
  const cw = px, ch = Math.round(px * h / w), c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = light ? toon(0xffffff, { map: tex, side: THREE.DoubleSide, transparent: true, alphaTest: .3 }) : new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, alphaTest: .3, fog });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.set(...rot); scene.add(m);
  const paint = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); draw(g, cw, ch, t); if (frame) { g.strokeStyle = INK; g.lineWidth = cw * .022; g.strokeRect(0, 0, cw, ch); } tex.needsUpdate = true; };
  paint(0);
  return { mesh: m, live, face, paint, update(t, camera) { if (this.live) paint(t); if (this.face && camera) m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); } };
}

// ---- grounds ----
const GROUNDS = {
  grass: g => { g.fillStyle = '#76b452'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, ['#68a447', '#88c25e', '#5c9440'], 900, 3, 9); },
  snow: g => { g.fillStyle = '#eef3f8'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, ['#dfe8f2', '#ffffff', '#d2deea'], 700, 4, 14); },
  cobble: g => { g.fillStyle = '#7d7470'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = (y / 32 % 2) * 20; x < 512; x += 40) { g.fillStyle = ['#9a8f88', '#8a7f78', '#a69c94'][(x + y) % 3]; g.beginPath(); g.roundRect(x + 2, y + 2, 36, 28, 9); g.fill(); } },
  sand: g => { g.fillStyle = '#d9a05b'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, ['#c88c48', '#e8b56f', '#b9793c'], 900, 3, 10); },
  asphalt: g => { g.fillStyle = '#4a4a50'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, ['#55555c', '#404046', '#5e5e66'], 1400, 1, 4); },
  dirt: g => { g.fillStyle = '#9a7048'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, ['#8a6040', '#a87c52', '#7a5636'], 900, 3, 10); },
};
export function ground(scene, kind = 'grass', size = 500, rep = 60, o = {}) {
  const tex = PAINT[kind] ? TEX(kind, [rep, rep], o) : canvasTex(512, 512, GROUNDS[kind], [rep, rep]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), toon(0xffffff, { map: tex })); m.receiveShadow = true; scene.add(m); return m;
}

// ---- outdoor set ----
// W.outdoor({ sky: 'day'|'golden'|'dusk'|'night'|'snowday', ground, town: 'old'|'1860s'|'1930s'|'village'|null,
//   townRadius, mountains, trees, pines, snow, stars, props: [[type, pos, opts]], people, cards, tick(t, set, camera) })
export function outdoor(o = {}) {
  const scene = new THREE.Scene(), K = SKIES[o.sky || 'day'];
  scene.fog = new THREE.Fog(K.fog, o.fogNear ?? 45, o.fogFar ?? 260);
  const skyMesh = sky(scene, K.top, K.hor, V(...K.sun), K.sc);
  const set = base(scene, o, K); set.dust = o.dust ?? ['sand', 'dirt'].includes(o.ground);
  set.sun = lights(scene, K.hemi[0], K.hemi[1], K.dir[0], K.dir[1], [10, 14, 8], K.hemi[2], o.shadowArea || 16); set.skyMesh = skyMesh; set.hemi = scene.children.find(c => c.isHemisphereLight);
  if (!K.moon) set.ticks.push(clouds(scene, 12, o.sky === 'dusk' ? 0xffc0b0 : 0xffffff, 28, 70));
  if (K.moon || o.stars) { stars(scene); moon(scene, o.moon || [-40, 60, -170]); }
  ground(scene, o.ground || (o.snow ? 'snow' : 'grass'), 500, 60, o.groundOpts || {});
  // living grass (Dec 2026): blades and wild flowers that sway, kept off the road and the water (o.tufts: false turns it off)
  if ((o.ground || (o.snow ? 'snow' : 'grass')) === 'grass' && o.tufts !== false) { const rw = (o.roadW || 6) / 2 + .4, wt = o.water;
    const skip = (x, z) => (o.road && Math.abs(x) < rw) || (wt && Math.abs(x - (wt.pos || [0, 0, -20])[0]) < (wt.size || [80, 80])[0] / 2 + .3 && Math.abs(z - (wt.pos || [0, 0, -20])[2]) < (wt.size || [80, 80])[1] / 2 + .3);
    set.ticks.push(L.tufts(scene, { skip, ...(typeof o.tufts === 'object' ? o.tufts : {}), wind: o.wind ?? (o.weather ? 1.6 : 1) }));
    if (K.sun && !K.moon && !o.weather && o.butterflies !== false) set.ticks.push(L.butterflies(scene, o.butterflies || {})); }
  life(scene, o, set);
  if (o.road) { const r = TEX(o.road === true ? 'cobble' : o.road, [2, 30]); const m = new THREE.Mesh(new THREE.PlaneGeometry(o.roadW || 6, 240).rotateX(-Math.PI / 2), toon(0xffffff, { map: r })); m.position.y = .015; m.receiveShadow = true; scene.add(m);
    // round 2: stone curbs along both edges, and dashed lane lines on a modern road (o.curbs: false / o.lanes: false turn them off)
    const kind = o.road === true ? 'cobble' : o.road, rw = (o.roadW || 6) / 2;
    if (o.curbs !== false && kind !== 'dirt' && kind !== 'sand') for (const sd of [-1, 1]) { const cb = box(scene, .26, .14, 240, 0xc9c4b8, [sd * (rw + .1), .07, 0], .02); cb.receiveShadow = true; }
    if (o.lanes !== false && (kind === 'asphalt' || kind === 'road')) { const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, 1.6).rotateX(-Math.PI / 2), flat(0xf4ead0), 80), M = new THREE.Matrix4();
      for (let i = 0; i < 80; i++) dash.setMatrixAt(i, M.makeTranslation(0, .022, -150 + i * 3.6)); scene.add(dash); } }
  if (o.mountains) hills(scene, o.mountains === true ? (o.snow ? 0xc8d6e8 : 0x7a8fb0) : o.mountains, o.snow);
  if (o.town) set.windows = town(scene, o.town, o.townRadius || [16, 40], o.lit ?? (K.moon ? .75 : o.sky === 'dusk' ? .45 : 0), o.snow, o.townSkip);
  if (o.timelapse) set.ticks.push(timelapse(scene, set, o.timelapse));
  for (const f of o.fx || []) set.ticks.push(L.burst(scene, f));
  for (let i = 0; i < (o.trees || 0); i++) { const a = rnd(TAU), r = rnd(12, 40); const tp = prop(scene, o.snow ? 'pine' : 'tree', [Math.cos(a) * r, 0, Math.sin(a) * r - 6], { snow: o.snow, s: rnd(.8, 1.5), contact: false }); if (tp.tick) set.ticks.push(tp.tick); }
  if (o.snow) set.ticks.push(snowfall(scene));
  return set;
}
// living things: o.smoke [[x,y,z]], o.birds true|{…}, o.walkers [{ a, b, n, era }], o.traffic [{ a, b, n, kind }],
// o.weather 'rain'|'storm'|'snow'|'leaves'|'mist' (or a list), o.water { size, pos, color, reflect }
function life(scene, o, set) {
  for (const p of o.smoke || []) set.ticks.push(L.smoke(scene, p));
  // busier backgrounds (Dec 2026): a town gets people walking in the distance, dressed for its era, and the sky gets
  // birds — unless the story turns them off (o.townLife: false, o.birds: false) or sets its own walkers
  const ERA = { old: 'old', village: 'old', '1860s': '1860s', '1930s': '1930s', modern: 'modern', dutch: '1600s', ottoman: 'persian' };
  if (o.town && o.townLife !== false && !(o.walkers || []).length) { const era = o.townEra || ERA[o.town] || 'old';
    set.ticks.push(L.walkers(scene, [-11, 0, -14], [11, 0, -14], { n: 4, era, res: .3, h: 2.3, speed: .9 }));
    set.ticks.push(L.walkers(scene, [10, 0, -11.5], [-10, 0, -11.5], { n: 3, era, res: .3, h: 2.3, speed: .8 })); }
  if (o.birds === undefined && !/night/.test(o.sky || '')) set.ticks.push(L.birds(scene, { n: 5, center: [0, 0, -30], r: 16, h: 20 }));
  if (o.birds) set.ticks.push(L.birds(scene, o.birds === true ? {} : o.birds));
  for (const w of o.walkers || []) set.ticks.push(L.walkers(scene, w.a, w.b, w));
  for (const c of o.traffic || []) set.ticks.push(L.traffic(scene, c.a, c.b, c));
  for (const w0 of [].concat(o.weather || [])) { const w = typeof w0 === 'string' ? w0 : w0.kind, from = w0.from ?? -1;
    const before = scene.children.length; let tick = null;
    if (w === 'rain') { tick = L.rain(scene); set.rain = true; set.rainFrom = from; } if (w === 'snow' && !o.snow) tick = snowfall(scene); if (w === 'leaves') tick = L.leaves(scene); if (w === 'mist') tick = L.mist(scene, o.mist || {});
    if (w === 'storm') { const r = L.rain(scene, { n: 2200 }); set.rain = true; set.rainFrom = from; const h0 = set.hemi ? set.hemi.intensity : 1, s0 = set.sun ? set.sun.intensity : 1;   // round 2: heavy rain and lightning flashes
      tick = (t, cam) => { r(t, cam); const u = t % 5.3, f = u < .09 ? 1 : u > .16 && u < .24 ? .6 : 0; if (set.hemi) set.hemi.intensity = h0 * (1 + 2.6 * f); if (set.sun) set.sun.intensity = s0 * (1 + 1.5 * f); }; }
    const added = scene.children.slice(before);
    if (tick) set.ticks.push((t, cam) => { const on = t >= from; added.forEach(m => m.visible = on); if (on) tick(t, cam); }); }
  if (o.water) set.ticks.push(L.water(scene, o.water));
}
// ---- underwater: blue haze, sand, rocks, kelp, fish, rising bubbles, light that ripples ----
export function underwater(o = {}) {
  const scene = new THREE.Scene(), K = { grade: ['#3a9ad8', .2], sun: [.2, 1, .3] }; scene.background = new THREE.Color(0x1a6a9a); scene.fog = new THREE.Fog(0x1a6a9a, 6, 34);
  const set = base(scene, { ...o, noRays: true, charTint: [.75, .92, 1.05] }, K); set.amb = o.amb ?? 'underwater';
  set.sun = lights(scene, 0xa8e0ff, 0x1a4a6a, 0xd8f4ff, 1.4, [2, 14, 4], 1.2, 14);
  ground(scene, 'sand', 200, 40, { color: '#d8c08a' });
  for (let i = 0; i < 18; i++) { const r = rnd(.6, 2.4); ball(scene, r, [0x6a7a8a, 0x8a8a7a, 0x5a6a6a][i % 3], [rnd(-16, 16), r * .3, -rnd(3, 22)], .06, 1).scale.y = .6; }
  const caust = card(scene, 60, 60, (g, w, h, t) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(220,250,255,.18)'; g.lineWidth = 6; for (let i = 0; i < 16; i++) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, (i * 37 + Math.sin(x * .03 + t * 2 + i) * 20) % h); g.stroke(); } }, { pos: [0, .03, -8], rot: [-Math.PI / 2, 0, 0], px: 256, live: true, frame: false });
  set.cards.push(caust); set.ticks.push(L.sea(scene, o.sea || {}));
  return set;
}
// ---- space: stars, a big planet, the moon's surface (or floating), a rocket ----
export function space(o = {}) {
  const scene = new THREE.Scene(), K = { grade: ['#6a5ad8', .12], sun: [1, .4, .5] }; scene.background = new THREE.Color(0x05060f);
  const set = base(scene, { ...o, noRays: true, charTint: [.95, .95, 1.05] }, K); set.amb = o.amb ?? 'space';
  set.sun = lights(scene, 0x8a9ad8, 0x0a0a18, 0xffffff, 2.6, [12, 6, 8], .5, 16);
  stars(scene);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), toon(0xffffff, { map: canvasTex(512, 256, g => { g.fillStyle = '#2a6ab8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#4aa05a'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(rnd(512), rnd(40, 216), rnd(20, 70), rnd(10, 40), rnd(3), 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 20; i++) { g.beginPath(); g.ellipse(rnd(512), rnd(256), rnd(20, 60), rnd(4, 10), 0, 0, TAU); g.fill(); } }) }));
  planet.position.set(...(o.planetAt || [-30, 22, -110])); scene.add(planet); set.ticks.push(t => { planet.rotation.y = t * .03; });
  if (o.surface !== false) { const tex = canvasTex(512, 512, g => { g.fillStyle = '#9a9aa0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { const r = rnd(8, 40), x = rnd(512), y = rnd(512); g.fillStyle = 'rgba(60,60,70,.35)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(220,220,230,.25)'; g.beginPath(); g.arc(x - r * .2, y - r * .2, r * .8, 0, TAU); g.fill(); } }, [20, 20]);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), toon(0xffffff, { map: tex })); gr.receiveShadow = true; scene.add(gr); }
  if (o.rocket !== false) { const r = new THREE.Group(); r.position.set(...(o.rocketAt || [4, 0, -6])); scene.add(r); cyl(r, .9, 1.1, 6, 0xe8e8e8, [0, 3.6, 0], .06, 18); mesh(r, new THREE.ConeGeometry(.9, 2, 18), 0xd0202c, [0, 7.6, 0], .06); for (let i = 0; i < 3; i++) { const f = box(r, .1, 1.6, 1.4, 0xd0202c, [0, 1.2, 0], .04); f.position.set(Math.cos(i * 2.1) * 1, 1.2, Math.sin(i * 2.1) * 1); f.rotation.y = -i * 2.1; } cyl(r, .35, .35, .1, 0x9ad0e8, [0, 5, .95], .03, 16).rotation.x = Math.PI / 2; }
  return set;
}
// ---- interior set: a room open towards +z ----
// W.room({ w: 12, d: 9, h: 5, wall, wall2, floor: 'wood'|'tile'|'carpet', paper: 'stripes'|'dots'|null, window: 'snownight'|'day'|'city'|null,
//   windowAt: [x, y], lamp: true, props, people, cards, tick })
export function room(o = {}) {
  const scene = new THREE.Scene(), w = o.w || 12, d = o.d || 9, h = o.h || 5;
  scene.background = new THREE.Color(o.dark || 0x241a18); scene.fog = new THREE.Fog(o.dark || 0x241a18, 30, 80);
  const K = { grade: o.grade || ['#ffb070', .14] };
  const set = base(scene, o, K);
  lights(scene, 0xfff0dc, 0x5a3a30, o.lampColor || 0xffd8a0, o.sun ?? 1.6, [-5, 9, 8], 1.3, 12);
  const ft = TEX({ tile: 'tiles' }[o.floor] || o.floor || 'wood', [w / 3, d / 3], o.floorOpts || {});
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d + 6).rotateX(-Math.PI / 2), toon(0xffffff, { map: ft })); floor.position.z = 3; floor.receiveShadow = true; scene.add(floor);
  const wt = o.wallTex ? wallTex(o.wallTex, [Math.ceil(w / 3), 1], { color: o.wall, color2: o.wall2, ...(o.wallOpts || {}) }) : null;
  const wallTex0 = canvasTex(512, 512, g => { g.fillStyle = o.wall || '#c9a77a'; g.fillRect(0, 0, 512, 512);
    if (o.paper === 'stripes') { g.fillStyle = o.wall2 || 'rgba(255,255,255,.14)'; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 26, 512); }
    if (o.paper === 'dots') { g.fillStyle = o.wall2 || 'rgba(255,255,255,.18)'; for (let y = 16; y < 512; y += 64) for (let x = (y / 64 % 2) * 32 + 16; x < 512; x += 64) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } } }, [w / 3, h / 3]);
  const wm = toon(0xffffff, { map: wt || wallTex0 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); back.position.set(0, h / 2, -d / 2); back.receiveShadow = true; scene.add(back);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(d + 6, h), wm); m.rotation.y = -s * Math.PI / 2; m.position.set(s * w / 2, h / 2, 3); m.receiveShadow = true; scene.add(m); box(scene, .08, .35, d + 6, 0x5a361e, [s * (w / 2 - .04), .17, 3], .02); }
  box(scene, w, .35, .08, 0x5a361e, [0, .17, -d / 2 + .04], .02);
  box(scene, w, .3, d + 6, o.ceiling || 0x3a2a24, [0, h + .15, 3], 0);
  set.bounds = { x: w / 2 - .35, y: [.25, h - .35], z: [-d / 2 + .5, d / 2 + 8] };   // the camera stays inside the room
  if (o.window) { const [x, y] = o.windowAt || [w * .22, h * .55]; set.window = windowCard(scene, o.window, [x, y, -d / 2 + .05]); set.cards.push(set.window);
    if (o.shaft !== false && o.window === 'day') { const sh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, 7), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: .09, depthWrite: false, blending: THREE.AdditiveBlending })); sh.position.set(x + 1.2, y - 1.4, -d / 2 + 3.4); sh.rotation.set(-.42, .2, 0); scene.add(sh); } }
  life(scene, o, set);
  if (o.lamp !== false) { const l = new THREE.PointLight(o.lampColor || 0xffc890, 14, 14, 1.6); l.position.set(0, h - .6, 0); scene.add(l); cyl(scene, .03, .03, .5, INK, [0, h - .25, 0], 0, 6); const sh = mesh(scene, new THREE.ConeGeometry(.45, .4, 16, 1, true), 0xe2b64a, [0, h - .65, 0], .03); sh.material.side = THREE.DoubleSide; }
  return set;
}
// a window on a back wall with a painted, moving view
function windowCard(scene, view, pos) {
  return card(scene, 2.4, 2.8, (g, w, h, t) => {
    const SKYV = { snownight: ['#0e1640', '#2f4a8a'], night: ['#0a1030', '#24306a'], day: ['#3f8fd8', '#cfe8f2'], city: ['#24285e', '#e8806a'] }, sky = SKYV[view] || SKYV.day;   // unknown names fall back to day
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = view === 'day' ? '#6e9a5a' : '#1a2440'; for (let i = 0; i < 6; i++) { const x = i * w / 5 - 20, bh = h * (.18 + (i * 37 % 10) / 40); g.fillRect(x, h - bh, w / 5 - 6, bh); g.beginPath(); g.moveTo(x - 6, h - bh); g.lineTo(x + w / 10 - 3, h - bh - 40); g.lineTo(x + w / 5, h - bh); g.fill(); }
    if (view !== 'day') { g.fillStyle = '#ffd88a'; for (let i = 0; i < 14; i++) g.fillRect((i * 71) % w, h - 30 - (i * 53) % (h * .3), 12, 14); }
    if (view === 'snownight') { g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const x = (i * 97 + Math.sin(t + i) * 20) % w, y = ((i * 53 + t * 60 * (1 + i % 3)) % h); g.beginPath(); g.arc(x, y, 2 + i % 3, 0, TAU); g.fill(); } g.fillStyle = '#eef3f8'; g.fillRect(0, h - 26, w, 26); }
    g.fillStyle = '#6a4228'; g.fillRect(w / 2 - 9, 0, 18, h); g.fillRect(0, h * .45, w, 16); g.lineWidth = 34; g.strokeStyle = '#7a4a2c'; g.strokeRect(0, 0, w, h);
  }, { pos, live: true, px: 384, frame: true });
}
// the colour light bounces up from each kind of floor
const BOUNCE = { wood: [.16, .08, .02], planks: [.16, .08, .02], carpet: [.2, .04, .03], tiles: [.08, .08, .08], grass: [.04, .12, .02], snow: [.12, .14, .18], sand: [.16, .12, .04], dirt: [.12, .07, .03], cobble: [.07, .06, .05], stone: [.08, .07, .06], asphalt: [.04, .04, .05], marble: [.12, .11, .1] };
const TINT = { day: [1, 1, 1], golden: [1, .9, .78], dusk: [1, .82, .84], night: [.7, .78, 1], snowday: [.94, .97, 1], room: [1, .93, .84] };
const _right = new THREE.Vector3();
function base(scene, o, K) {
  const set = { scene, grade: o.grade || K.grade, people: [], cards: [], ticks: [], objs: {},
    reverb: o.reverb || null,   // 'room' | 'hall' | 'church' | 'street' | … (else it follows the ambience)
    bounce: new THREE.Color(...(o.bounce || BOUNCE[o.floor || o.ground || (K.sun ? 'grass' : 'wood')] || [.06, .05, .04])),
    amb: o.amb ?? ([].concat(o.weather || []).includes('rain') ? 'rain' : o.water ? 'harbour' : o.town === 'modern' ? 'city' : (o.props || []).some(p => p[0] === 'fireplace') ? 'fire' : K.sun ? (K.moon ? 'night' : o.traffic ? 'street' : 'birds') : 'room'),
    dust: o.dust ?? (K.sun ? L.DUST[o.road ? 'road' : (o.ground || (o.snow ? 'snow' : 'grass'))] ?? null : null),   // footstep puffs: a colour, or null for none
    lightDir: V(...(K.sun || [-5, 9, 8])).normalize(), tint: new THREE.Color(...(o.charTint || TINT[o.sky || (K.sun ? 'day' : 'room')] || TINT.day)), sunDir: K.sun && !o.noRays ? V(...K.sun).normalize() : null };
  for (const [type, pos, opts] of o.props || []) { const p = prop(scene, type, pos, opts || {}); if (opts && opts.name) set.objs[opts.name] = p; if (p && p.tick) set.ticks.push(p.tick); }
  // set dressing: small props of the place along the edges, so no room or street looks empty (o.dress = false turns it off)
  if (o.dress !== false && !o._dressed) { o._dressed = true; const room = !K.sun, W2 = (o.w || 12) / 2, D2 = (o.d || 9) / 2;
    const kinds = room ? ['books', 'plant', 'papers', 'books', 'plant'] : ['bush', 'stones', 'flowerpot', 'bush', 'stones'];
    const spots = room ? [[-W2 + .8, -D2 + .8], [W2 - .8, -D2 + .8], [-W2 + .7, -1.2], [W2 - .7, -1.5], [-W2 + 1.6, -D2 + .6], [W2 - 1.7, -D2 + .6]] : [[-5, -2], [5.5, -2.5], [-7, 1], [7, .5], [-3.6, -6], [4.2, -6.5]];
    spots.forEach(([x, z], i) => { const pr = prop(scene, kinds[i % kinds.length], [x + rnd(-.3, .3), 0, z], { ry: rnd(TAU), contact: kinds[i % kinds.length] !== 'papers' }); if (pr.tick) set.ticks.push(pr.tick); });
    if (room && o.rug !== false) prop(scene, 'rug', [0, 0, -.5], { w: 4.4, d: 2.8, contact: false }); }
  for (const p of o.people || []) { const s = person(scene, p.who, p.pos, p.h || 2.6, p.act || (() => ({})), p.shadow ?? .5); s.seed = set.people.length * .7; s.talk = p.talk; set.people.push(s); if (p.name) set.objs[p.name] = s; }
  for (const c of o.cards || []) { const k = card(scene, c.w, c.h, c.draw, c); set.cards.push(k); if (c.name) set.objs[c.name] = k; }
  for (const c of o.crowds || []) set.ticks.push(L.crowd(scene, c));
  for (const an of o.animals || []) { const s = animal(scene, an.kind, an.pos, an.h, an.act || (() => ({})));
    set.ticks.push((t, camera, ctx) => { const a = an.act ? an.act(t, ctx) || {} : {}; s.mesh.visible = !a.hide; s.mesh.position.set(a.x ?? an.pos[0], a.y ?? an.pos[1], a.z ?? an.pos[2]); s.set({ t, blink: ((t + 1.1) % 2.7) < .1 ? 1 : 0, ...a }); if (camera) s.update(camera); const u = s.mesh.material.uniforms; if (u && camera) { _right.set(1, 0, 0).applyQuaternion(camera.quaternion); u.lx.value = set.lightDir.dot(_right); u.tint.value.copy(set.tint); } }); }
  set.update = (t, camera, ctx) => {
    set.ticks.forEach(f => f(t, camera, ctx));
    if (o.tick) o.tick(t, set, camera, ctx);
    for (const p of set.people) {
      const a0 = p.act(t, ctx) || {}, r = reacting(a0.react, t, ctx), a = { ...a0, ...r, y: (a0.y ?? p.home[1]) + (r.y || 0) };
      p.mesh.visible = !a.hide; if (a.hide) { p.update(camera); continue; }
      p.mesh.position.set(a.x ?? p.home[0], a.y, a.z ?? p.home[2]);
      const speaks = a.talk ?? p.talk, spk = typeof speaks === 'string' ? speaks : null, talk = typeof speaks === 'number' ? speaks : speaks ? ctx.talk(t, spk) : 0;
      if (talk && a.arm === undefined && a.gestures !== false && ctx.gesture) a.arm = ctx.gesture(t, spk);
      // more life (Dec 2026 crew pass): everyone pops on the story's hot words, settles in with a squash on every cut,
      // and calm poses drift through small idle gestures instead of freezing (ctx.autoAct = false or a.still turns it off)
      if (ctx.beat) { const bt = ctx.beat(t); if (bt) { p.mesh.position.y += bt * .07; a.squash = (a.squash || 0) - bt * .05; } }
      if (ctx.cutT !== undefined) { const cu = t - ctx.cutT; if (cu >= 0 && cu < .28) a.squash = (a.squash || 0) + Math.sin(cu / .28 * Math.PI) * .06; }
      if (ctx.autoAct !== false && !a.still && !talk && !a.hold && IDLE_ARMS.includes(a.arm ?? 'hang')) { const sd = p.seed || 0, slot = Math.floor((t + sd * 3.1) / 2.1); if (slot % 3 === 2) a.arm = IDLE_ALT[(slot + Math.round(sd * 10)) % IDLE_ALT.length]; }
      p.who = a.who || p.whoBase;   // a costume change (e.g. at the middle of a spin)
      // follow-through: a spring that trails the body's sideways speed (hair, coat tails, capes)
      _right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      const sp = p.sp || (p.sp = { x: 0, v: 0, lt: null, pos: p.mesh.position.clone() }), dt = sp.lt === null ? 0 : t - sp.lt;
      if (dt > 0 && dt < .2) { const vx = p.mesh.position.clone().sub(sp.pos).dot(_right) / dt + (a.walk ? (a.flip ? -1 : 1) * .3 : 0), target = Math.max(-1, Math.min(1, vx * .45 + (a.squash || 0) * 3));
        for (let n = 0; n < 4; n++) { const h = dt / 4; sp.v += ((target - sp.x) * 90 - sp.v * 9) * h; sp.x += sp.v * h; } } else if (dt !== 0) { sp.x = 0; sp.v = 0; }
      sp.lt = t; sp.pos.copy(p.mesh.position);
      // anticipation: a new gesture starts with a small dip the other way
      if (a.arm !== p.lastArm) { p.armAt = t; p.lastArm = a.arm; }
      const ant = dt > 0 && dt < .2 && t - p.armAt < .12 ? Math.sin(Math.PI * (t - p.armAt) / .12) : 0;
      // even ink: lines keep their on-screen thickness however near or far the character is
      const ph = p.mesh.geometry.parameters.height, pd = Math.max(.5, camera.position.distanceTo(p.mesh.position)), frac = ph / (2 * pd * Math.tan(camera.fov * Math.PI / 360));
      setInk(Math.max(.75, Math.min(2.2, .55 / frac)));
      // talk energy (Dec 2026): a speaking character bounces and rocks with the words, like a cartoon host (meta.energy, 0 = still)
      const en = (ctx && ctx.energy) ?? 1, bob = talk && en ? talk * en : 0;
      p.set({ t, blink: blink(t, p.seed), ...a, talk, viseme: talk && ctx.viseme ? ctx.viseme(t, spk) : null, sway: sp.x + bob * Math.sin(t * 2.2 + (p.seed || 0)) * .12,
        rot: (a.rot || 0) - ant * .035 + bob * Math.sin(t * 3.1 + (p.seed || 0) * 1.7) * .03,
        squash: (a.squash || 0) + ant * .03 + Math.sin(t * 1.7 + (p.seed || 0) * 2.3) * .008 + bob * Math.max(0, Math.sin(t * 7.5 + (p.seed || 0))) * .03 });
      if (set.dust && a.walk && a.y < .5) { if (!p.dust) p.dust = L.footDust(scene, set.dust);
        p.dust(t, a, dt => { const b = p.act(t - dt, ctx) || {}; return { x: b.x ?? p.home[0], z: b.z ?? p.home[2], flip: b.flip }; }, ph); }
      else if (p.dust) p.dust(t, {}, null, ph);
      setInk(1);
      if (a.bubble || a.pop) { if (!p.bubble) p.bubble = bubbleCard(scene); const b = p.bubble; b.set(a.bubble ? { ...a.bubble } : { pop: a.pop }, t);
        const k = ease(Math.min(1, (t - b.since) / .22)); b.mesh.visible = true; b.mesh.scale.setScalar(.2 + .8 * k); const hh = p.mesh.geometry.parameters.height;
        const bs = a.bubble ? 1.2 : 1.1; b.mesh.scale.setScalar(bs);   // big enough to read on a phone
        b.mesh.position.set(p.mesh.position.x + (a.bubble ? hh * .3 : 0), p.mesh.position.y + hh * (a.bubble ? 1.0 : .92) + (a.bubble ? .12 : 0), p.mesh.position.z + .05); b.update(t, camera); }
      else if (p.bubble) p.bubble.mesh.visible = false;
      const u = p.mesh.material.uniforms; if (u) { _right.set(1, 0, 0).applyQuaternion(camera.quaternion); u.lx.value = set.lightDir.dot(_right); u.tint.value.copy(set.tint); u.bounce.value.copy(set.bounce); }
      p.update(camera);
    }
    set.cards.forEach(c => c.update(t, camera));
  };
  return set;
}
function stars(scene) {
  const g = new THREE.BufferGeometry(), n = 700, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd(TAU), e = rnd(.12, 1.4), r = 380; p.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, fog: false, sizeAttenuation: false })));
}
function moon(scene, pos) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(16, 40), flat(0xfff6d8, { fog: false })); m.position.set(...pos); m.lookAt(0, 0, 0); scene.add(m);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(34, 40), flat(0xbcd0ff, { fog: false, transparent: true, opacity: .18 })); halo.position.copy(m.position).multiplyScalar(1.01); halo.lookAt(0, 0, 0); scene.add(halo);
  for (const [x, y, r] of [[-5, 4, 3], [4, -3, 2.2], [2, 6, 1.6]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 20), flat(0xe8dcb8, { fog: false })); c.position.set(x, y, .1); m.add(c); }
  return m;
}
function hills(scene, col, snow) {
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + rnd(.2), r = rnd(140, 180), h = rnd(20, 42), geo = new THREE.ConeGeometry(h * rnd(1, 1.4), h, 9, 3);
    const m = mesh(scene, geo, col, [Math.cos(a) * r, h / 2 - 1.5, Math.sin(a) * r], .3); m.castShadow = false;
    if (snow !== false) mesh(m, new THREE.ConeGeometry(h * .38, h * .3, 9), 0xffffff, [0, h * .355, 0], 0);
  }
  // round 2: a nearer row of round green foothills in front of the peaks, for depth (its own random numbers)
  const R = L.prng(777), near = new THREE.Color(col).lerp(new THREE.Color(snow ? 0xdfe8f2 : 0x6f9a5a), .55).getHex();
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + R() * .3, r = 112 + R() * 18, w = 16 + R() * 14, hh = 7 + R() * 9;
    const m = mesh(scene, new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2), near, [Math.cos(a) * r, -1.2, Math.sin(a) * r], .25); m.scale.set(w, hh, w * .7); m.castShadow = false; }
}
function snowfall(scene) {
  const n = 900, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([rnd(-30, 30), rnd(0, 20), rnd(-30, 20), rnd(.6, 1.4)]);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .09 })));
  return t => { base.forEach(([x, y, z, v], i) => p.set([x + Math.sin(t * .8 + i) * .6, ((y - t * v) % 20 + 20) % 20, z], i * 3)); g.attributes.position.needsUpdate = true; };
}
// a ring of houses: 'old' (European, steep roofs), '1860s' (brick rows), '1930s' (taller city blocks), 'village'
// eras: old (European), village, 1860s (brick rows), 1930s (city blocks), modern (glass towers), dutch (canal houses
// with stepped gables), ottoman (white houses, domes and minarets)
function town(scene, era, [r0, r1], lit, snow, skip = [-.5, .5]) {
  const cols = { old: [0xf3e3c8, 0xe9cba2, 0xd9a58a, 0xc8d8c0], '1860s': [0xa8523a, 0x8e4432, 0xb86a4a, 0x7a3a2e], '1930s': [0xd8c4a0, 0xb8a080, 0xc8b8a8, 0x9a8a7a], village: [0xf3efe6, 0xe8d8b8, 0xd0e0e8, 0xe8c8b0],
    modern: [0x8aa8c8, 0x6a88a8, 0xb8c8d8, 0x5a6a7a], dutch: [0x8e3a2a, 0x6a2a20, 0x3a2a20, 0xb86a4a], ottoman: [0xf6f0e2, 0xeee2c8, 0xf2e8d8, 0xe8d8c0] }[era];
  const winT = (on, glass) => canvasTex(128, 128, g => { if (!glass) { g.fillStyle = '#f2ead8'; g.fillRect(14, 10, 100, 104); g.fillStyle = '#d8ccb0'; g.fillRect(8, 108, 112, 12); }   // frame + sill
    const gl = g.createLinearGradient(0, 18, 0, 104); gl.addColorStop(0, on ? '#ffe8a8' : glass ? '#7aa0c8' : '#3a5272'); gl.addColorStop(1, on ? '#f0a848' : glass ? '#3a5a80' : '#1e2a40'); g.fillStyle = gl; g.fillRect(22, 18, 84, 86);
    if (!glass) { g.fillStyle = on ? 'rgba(200,90,60,.55)' : 'rgba(150,60,50,.6)'; g.beginPath(); g.moveTo(22, 18); g.quadraticCurveTo(36, 60, 26, 104); g.lineTo(22, 104); g.fill(); g.beginPath(); g.moveTo(106, 18); g.quadraticCurveTo(92, 60, 102, 104); g.lineTo(106, 104); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(30, 22); g.lineTo(54, 22); g.lineTo(30, 52); g.fill();   // glint
    if (!glass) { g.fillStyle = '#efe6d2'; g.fillRect(61, 18, 6, 86); g.fillRect(22, 58, 84, 6); } g.strokeStyle = '#2a1c14'; g.lineWidth = 4; g.strokeRect(14, 10, 100, 104); });
  const wins = [], glass = era === 'modern', wOn = flat(0xffffff, { map: winT(true, glass) }), wOff = flat(0xffffff, { map: winT(false, glass) });
  const walls = { '1860s': ['brick', 'brick', 'plaster', 'stone'], '1930s': ['stone', 'brick', 'plaster', 'stone'], dutch: ['brick', 'brick', 'brick', 'brick'], modern: ['plaster', 'plaster', 'plaster', 'plaster'] }[era] || ['plaster', 'plaster', 'plaster', 'wood'];
  for (let i = 0; i < 70; i++) {
    const a = rnd(TAU); if (Math.sin(a) > skip[0] && Math.sin(a) < skip[1] && Math.cos(a) > 0.2) continue;
    const r = rnd(r0, r1), x = Math.cos(a) * r, z = Math.sin(a) * r - 4;
    const tall = { '1930s': rnd(6, 16), '1860s': rnd(4, 7), modern: rnd(10, 34), dutch: rnd(6, 9), ottoman: rnd(2.4, 4) }[era] || rnd(2.4, 4.5), w = era === 'dutch' ? rnd(2.6, 3.4) : era === 'modern' ? rnd(4, 7) : rnd(3, 5.5);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, -4); scene.add(g);
    { const k = i % 4, m = box(g, w, tall, 3.6, 0, [0, tall / 2, 0], .12); m.material = toon(0xffffff, { map: TEX(walls[k], [w / 3, tall / 3], { color: '#' + cols[k].toString(16).padStart(6, '0') }) }); }
    if (era === 'dutch') { for (let st = 0; st < 3; st++) box(g, w * (1 - st * .3), .7, 3.4, cols[i % 4], [0, tall + .35 + st * .7, .1], .08); }
    else if (era === 'ottoman') { if (i % 5 === 0) { ball(g, w * .32, 0xc8c0b0, [0, tall, 0], .08, 2); if (i % 10 === 0) { cyl(g, .3, .35, tall * 2.6, 0xf2ece0, [w * .4, tall * 1.3, 0], .06, 10); mesh(g, new THREE.ConeGeometry(.4, 1.6, 10), 0x5a7a9a, [w * .4, tall * 2.6 + .8, 0], .05); } } else box(g, w + .2, .2, 3.8, 0xd8c8a8, [0, tall + .1, 0], .05); }
    else if (era === 'modern') box(g, w * .5, 1.2, 1.4, 0x8a9aaa, [0, tall + .6, 0], .06);
    else if (era !== '1930s') { const roof = mesh(g, new THREE.ConeGeometry(w * .75, era === 'old' ? 2.6 : 1.3, 4).rotateY(Math.PI / 4), snow ? 0xf2f6fa : [0xa8452f, 0x5a4a4a, 0x7a3a2a][i % 3], [0, tall + (era === 'old' ? 1.3 : .65), 0], .12); roof.scale.z = .75; if (i % 3 === 0) box(g, .5, 1.6, .5, 0x7a3a2a, [w * .25, tall + 1.2, 0], .06); }
    const fs = glass ? 1.1 : 1.7, ws = glass ? .9 : 1.3;
    for (let fy = 1.2; fy < tall - .6; fy += fs) for (let fx = -w / 2 + .9; fx < w / 2 - .5; fx += ws) if (glass || rnd() < .8) { const r = rnd(), q = new THREE.Mesh(new THREE.PlaneGeometry(glass ? .8 : .7, glass ? 1 : .85), r < lit ? wOn : wOff); q.position.set(fx, fy, 1.81); g.add(q); wins.push([q, r]); }
  }
  return { list: wins, set: frac => wins.forEach(([q, r]) => { q.material = r < frac ? wOn : wOff; }) };
}
// time-lapse: [t0, t1, from = 'day', to = 'night'] — the sun sinks, the sky and the light go through dusk to night, windows light up
function timelapse(scene, set, [t0, t1, from = 'day', to = 'night']) {
  const route = from === 'day' && to === 'night' ? ['day', 'golden', 'dusk', 'night'] : [from, to], U = set.skyMesh.material.uniforms, sunBase = set.sun.intensity;
  const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
  return t => { const k = clamp((t - t0) / (t1 - t0)), x = k * (route.length - 1), i = Math.min(route.length - 2, Math.floor(x)), f = x - i, A = SKIES[route[i]], B = SKIES[route[i + 1]];
    U.top.value.copy(col(A.top, B.top, f)); U.hor.value.copy(col(A.hor, B.hor, f)); U.sc.value.copy(col(A.sc, B.sc, f)); U.sd.value.copy(V(...A.sun).lerp(V(...B.sun), f).normalize());
    if (scene.fog) scene.fog.color.copy(col(A.fog, B.fog, f));
    set.sun.color.copy(col(A.dir[0], B.dir[0], f)); set.sun.intensity = A.dir[1] + (B.dir[1] - A.dir[1]) * f; if (set.hemi) { set.hemi.color.copy(col(A.hemi[0], B.hemi[0], f)); set.hemi.intensity = A.hemi[2] + (B.hemi[2] - A.hemi[2]) * f; }
    set.grade = [new THREE.Color(A.grade[0]).lerp(new THREE.Color(B.grade[0]), f).getStyle(), A.grade[1] + (B.grade[1] - A.grade[1]) * f];
    set.tint.setRGB(...[0, 1, 2].map(j => { const a = (TINT[route[i]] || TINT.day)[j], b = (TINT[route[i + 1]] || TINT.day)[j]; return a + (b - a) * f; }));
    if (set.windows) set.windows.set(Math.max(0, (k - .45) / .45) * .85); };
}

// ---- props ----
// tree, pine (opts.snow), xmastree, table, desk, chair, easel (opts.draw), shelf, fireplace, lamppost, crate, barrel,
// billboard (opts.draw, opts.w, opts.h), frame (opts.draw), bottle (opts.label), sign (opts.text), house, chimney, sofa
export function prop(scene, type, pos, o = {}) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = o.ry || 0; g.scale.setScalar(o.s || 1); scene.add(g);
  const P = PROPS[type]; if (!P) throw new Error('unknown prop ' + type);
  const r = P(g, o) || {}; r.group = g;
  if (o.contact !== false && !NO_CONTACT.has(type)) { // a soft dark patch where it meets the ground
    const b = new THREE.Box3().setFromObject(g), sz = b.getSize(V()); if (b.isEmpty()) return r;   // nothing drawn (e.g. a Blender model not built yet): no patch, or its NaN size breaks the camera checks
    const c = new THREE.Mesh(new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: SOFT(), transparent: true, depthWrite: false, opacity: .55 }));
    c.scale.set(sz.x * 1.5 + .3, 1, sz.z * 1.5 + .3); c.position.set((b.min.x + b.max.x) / 2, pos[1] + .012, (b.min.z + b.max.z) / 2); scene.add(c); }
  return r;
}
const NO_CONTACT = new Set(['frame', 'billboard', 'branch', 'sign', 'lamppost']);
let softT = null; const SOFT = () => softT || (softT = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(20,10,5,.75)'); r.addColorStop(1, 'rgba(20,10,5,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const shelfOf = (g, cols, n, y, x0, dx) => { for (let i = 0; i < n; i++) box(g, .16, rnd(.3, .5), .3, cols[i % cols.length], [x0 + i * dx, y, 0], .015); };
const PROPS = {
  arch(g, o) { const c = o.color || 0xf2ece0, w = o.w || 3, h = o.h || 4; for (const s of [-1, 1]) cyl(g, .28, .32, h, c, [s * w / 2, h / 2, 0], .05, 12); const a = mesh(g, new THREE.TorusGeometry(w / 2, .26, 8, 20, Math.PI), c, [0, h, 0], .05); return {}; },
  column(g, o) { const h = o.h || 5; cyl(g, .32, .36, h, o.color || 0xf2ece0, [0, h / 2, 0], .05, 14); box(g, .9, .3, .9, o.color || 0xf2ece0, [0, h + .15, 0], .04); box(g, .9, .3, .9, o.color || 0xf2ece0, [0, .15, 0], .04); },
  cushion(g, o) { box(g, 2.4, .35, 1.1, o.color || 0xb8262e, [0, .18, 0], .04); for (const x of [-.8, 0, .8]) box(g, .6, .5, .25, 0xe2b64a, [x, .55, -.42], .03); },
  boat(g, o) { const hull = new THREE.Shape(); hull.moveTo(-2.4, .9); hull.lineTo(-2, 0); hull.lineTo(2, 0); hull.lineTo(2.6, .9); hull.closePath(); const geo = new THREE.ExtrudeGeometry(hull, { depth: 1.4, bevelEnabled: false }); geo.translate(0, 0, -.7); mesh(g, geo, o.color || 0x6a4228, [0, 0, 0], .04); cyl(g, .05, .06, 4, 0x5a3a22, [0, 2.6, 0], .02, 6);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), toon(0xf4ead0, { side: THREE.DoubleSide })); sail.position.set(.9, 2.8, 0); g.add(sail); const y0 = g.position.y, rz = g.rotation.z, rx = g.rotation.x, ph = g.position.x * .7;   // bobs on its own waterline (it used to snap to y 0)
    return { tick: t => { g.position.y = y0 + Math.sin(t * 1.5 + ph) * .1 + Math.sin(t * 2.7 + ph) * .03; g.rotation.z = rz + Math.sin(t * 1.2 + ph) * .05; g.rotation.x = rx + Math.sin(t * .9 + ph) * .03; } }; },
  cabin(g, o) { const w = o.w || 5, h = o.h || 2.8; for (let y = .2; y < h; y += .36) { const l = cyl(g, .19, .19, w, 0x7a4a2a, [0, y, 1.8], .03, 8); l.rotation.z = Math.PI / 2; const l2 = cyl(g, .19, .19, w, 0x6a3e22, [0, y, -1.8], .03, 8); l2.rotation.z = Math.PI / 2; } box(g, .2, h, 3.6, 0x6a3e22, [-w / 2, h / 2, 0], .03); box(g, .2, h, 3.6, 0x6a3e22, [w / 2, h / 2, 0], .03);
    const roof = mesh(g, new THREE.ConeGeometry(w * .78, 2, 4).rotateY(Math.PI / 4), o.snow ? 0xf2f6fa : 0x8a7a5a, [0, h + 1, 0], .08); roof.scale.z = .8; box(g, 1, 1.8, .1, 0x4a2a14, [0, .9, 2.02], .03); box(g, .6, 2, .6, 0x8a8078, [w * .3, h + 1.2, 0], .04); },
  fence(g, o) { const n = o.n || 8; for (let i = 0; i < n; i++) { box(g, .12, 1, .06, o.color || 0xf4f0e6, [i * .4, .5, 0], .02); } for (const y of [.35, .75]) box(g, n * .4, .1, .05, o.color || 0xf4f0e6, [(n - 1) * .2, y, -.05], .02); },
  officedesk(g) { box(g, 2.4, .1, 1.2, 0x5a3a22, [0, 1, 0], .04); for (const s of [-1, 1]) box(g, .5, 1, 1.1, 0x4a2e1a, [s * .9, .5, 0], .03); box(g, .6, .3, .5, 0x2a2a2a, [-.3, 1.2, 0], .03); box(g, .4, .04, .2, 0xdddddd, [-.3, 1.37, .1], 0); cyl(g, .12, .14, .1, 0x1d1d1d, [.6, 1.1, 0], .02); box(g, .5, .02, .35, 0xf4f0e6, [.4, 1.06, .2], .01); },
  cabinet(g) { box(g, .9, 2, .8, 0x7a8a7a, [0, 1, 0], .04); for (let i = 0; i < 4; i++) box(g, .3, .06, .04, 0xd0d0c0, [0, .3 + i * .48, .42], 0); },
  phone(g) { box(g, .4, .15, .3, 0x1d1d1d, [0, .08, 0], .02); const h = cyl(g, .05, .05, .5, 0x1d1d1d, [0, .25, 0], .02, 8); h.rotation.z = Math.PI / 2; },
  labbench(g) { box(g, 3, .12, 1.1, 0x2a2a2a, [0, 1, 0], .04); box(g, 3, .9, 1, 0xc8c8c0, [0, .45, 0], .03); const cols = [0x5ac85a, 0x5a8ad8, 0xe85a5a, 0xe8c85a];
    for (let i = 0; i < 5; i++) { const glassM = toon(cols[i % 4], { transparent: true, opacity: .75 }); mesh(g, new THREE.CylinderGeometry(.09, .14, .35, 12), 0, [-1.1 + i * .5, 1.24, .1], .015, glassM); } ball(g, .18, 0x8ad8a8, [1.2, 1.28, -.1], .015); },
  computer(g, o) { box(g, .9, .8, .8, 0xe8e0c8, [0, .45, 0], .04); const sc = card(g, .62, .48, (x, w, h, t) => { x.fillStyle = '#0a2a14'; x.fillRect(0, 0, w, h); x.fillStyle = '#3aff6a'; x.font = `${h * .1}px monospace`; for (let i = 0; i < 7; i++) x.fillText((o.lines || ['> RUN', '> LOAD "DATA"', 'READY.'])[i % 3], w * .06, h * (.16 + i * .12)); if ((t * 2 | 0) % 2) x.fillRect(w * .06, h * .9, w * .05, h * .06); }, { pos: [0, .5, .41], live: true, frame: false, px: 256 }); box(g, .9, .06, .4, 0xd8d0b8, [0, .03, .7], .02); return { tick: t => sc.update(t, null) }; },
  chalkboard(g, o) { box(g, 3.6, 2.1, .1, 0x6a4228, [0, 2, 0], .04); card(g, 3.3, 1.8, (x, w, h) => { x.fillStyle = '#2a3a30'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.75)'; x.fillStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; x.font = `${h * .12}px "Archivo Black"`; (o.text || ['E = mc²', 'H₂O + ?']).forEach((l, i) => x.fillText(l, w * .08, h * (.25 + i * .22))); x.beginPath(); x.arc(w * .75, h * .5, h * .2, 0, TAU); x.stroke(); }, { pos: [0, 2, .06], frame: false }); },
  counter(g, o) { box(g, o.w || 6, 1.1, .9, 0xe8e0d0, [0, .55, 0], .04); box(g, (o.w || 6) + .1, .1, 1.1, 0xd0202c, [0, 1.15, 0], .03); box(g, o.w || 6, .15, .9, 0xb0b0b8, [0, .07, .02], .02); },
  stool(g) { cyl(g, .05, .05, .8, 0xb0b0b8, [0, .4, 0], .02, 8); cyl(g, .3, .3, .14, 0xd0202c, [0, .85, 0], .03, 16); cyl(g, .22, .26, .04, 0xb0b0b8, [0, .02, 0], .02, 16); },
  jukebox(g) { box(g, 1.2, 1.6, .7, 0xd0602c, [0, .8, 0], .05); const top = mesh(g, new THREE.CylinderGeometry(.6, .6, .7, 20, 1, false, 0, Math.PI), 0xe8b020, [0, 1.6, 0], .04); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); const glow = cyl(g, .45, .45, .05, 0xfff0a0, [0, 1.2, .36], .02, 16); glow.rotation.x = Math.PI / 2; },
  neon(g, o) { const c = card(g, o.w || 2.4, o.h || .8, (x, w, h, t) => { x.fillStyle = '#1a1020'; x.fillRect(0, 0, w, h); x.font = `${h * .55}px "Archivo Black"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = o.color || '#ff4a8a'; x.shadowBlur = h * .25; x.fillStyle = (t * 3 | 0) % 7 === 0 ? '#5a3a4a' : '#fff'; x.fillText(o.text || 'DINER', w / 2, h / 2 + 2); x.strokeStyle = o.color || '#ff4a8a'; x.lineWidth = 4; x.strokeText(o.text || 'DINER', w / 2, h / 2 + 2); }, { pos: [0, 0, 0], live: true, frame: false }); return { tick: t => c.update(t, null) }; },
  hostdesk(g, o) { box(g, 3.2, 1.1, 1.2, 0x8e2a30, [0, .55, 0], .05); box(g, 3.4, .1, 1.4, 0x2a2a2a, [0, 1.12, 0], .04);
    const sc = card(g, 3, 1.7, o.draw || ((x, w, h, t) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a2a5a'); gr.addColorStop(1, '#8e2a30'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; let fs = h * .16; x.font = `${fs}px "Archivo Black"`; const tt = o.title || 'THE ORIGIN OF THINGS'; while (x.measureText(tt).width > w * .86) x.font = `${fs *= .92}px "Archivo Black"`; x.textAlign = 'center'; x.fillText(tt, w / 2, h * .55); }), { pos: [0, 2.8, -1.6], live: true }); return { tick: t => sc.update(t, null) }; },
  screen(g, o) { box(g, (o.w || 2) + .14, (o.h || 1.2) + .14, .1, 0x1d1d1d, [0, 0, 0], .03); const sc = card(g, o.w || 2, o.h || 1.2, o.draw, { pos: [0, 0, .06], live: true, frame: false }); return { tick: t => sc.update(t, null) }; },
  skyscraper(g, o) { const h = o.h || 20, w = o.w || 5; const m = box(g, w, h, w, 0, [0, h / 2, 0], .1); m.material = toon(0xffffff, { map: canvasTex(128, 256, x => { x.fillStyle = '#5a7a9a'; x.fillRect(0, 0, 128, 256); for (let yy = 6; yy < 256; yy += 14) for (let xx = 6; xx < 128; xx += 16) { x.fillStyle = rnd() < (o.lit ?? .2) ? '#ffd88a' : '#3a5a7a'; x.fillRect(xx, yy, 10, 9); } }, [1, 1]) }); },

  tree(g, o) { cyl(g, .22, .3, 2.4, 0x6a4228, [0, 1.2, 0], .04, 8); const crown = new THREE.Group(); crown.position.y = 2.4; g.add(crown);
    for (const [x, y, z, s] of [[0, .8, 0, 1.4], [.8, .3, .2, 1], [-.8, .4, -.1, 1.05], [0, 1.5, .3, .9]]) ball(crown, s, o.color || [0x4f9a48, 0x5aa84a, 0x3f8a3a][Math.floor(rnd(3))], [x, y, z], .05, 1);
    const ph = rnd(TAU); return { tick: t => { crown.rotation.z = Math.sin(t * 1.3 + ph) * .04; crown.rotation.x = Math.sin(t * .9 + ph) * .025; } }; },
  branch(g, o) { // a leafy branch for the foreground (out of focus, slides past the lens)
    const c = card(g, o.w || 2.4, o.h || 1.6, (x, w, h) => { x.fillStyle = '#2a3a1e'; for (let i = 0; i < 60; i++) { x.beginPath(); x.ellipse(rnd(w), rnd(h * .9) + h * .05, w * .05, w * .025, rnd(TAU), 0, TAU); x.fill(); } x.strokeStyle = '#3a2a1a'; x.lineWidth = w * .02; x.beginPath(); x.moveTo(0, h * .5); x.quadraticCurveTo(w * .5, h * .3, w, h * .6); x.stroke(); }, { frame: false, px: 256 });
    return { tick: t => { c.mesh.rotation.z = Math.sin(t * 1.4) * .05; } }; },
  pine(g, o) { cyl(g, .18, .24, 1, 0x6a4228, [0, .5, 0], .03, 8); for (let i = 0; i < 3; i++) { mesh(g, new THREE.ConeGeometry(1.5 - i * .35, 1.6, 9), 0x2f6a48, [0, 1.4 + i * .9, 0], .04); if (o.snow) mesh(g, new THREE.ConeGeometry(.9 - i * .25, .6, 9), 0xf6f9fc, [0, 2 + i * .9, 0], 0); } },
  xmastree(g) { PROPS.pine(g, {}); const cols = [0xd0202c, 0xe2b64a, 0x3a7ad8, 0xffffff]; for (let i = 0; i < 18; i++) { const y = rnd(1, 3.6), r = (4.2 - y) * .42, a = rnd(TAU); ball(g, .09, cols[i % 4], [Math.cos(a) * r, y, Math.sin(a) * r], .015); } mesh(g, new THREE.OctahedronGeometry(.3), 0xffd040, [0, 4.3, 0], .03); box(g, .7, .5, .7, 0xd0202c, [.9, .25, .6], .03); box(g, .5, .4, .5, 0x3a7ad8, [-.8, .2, .7], .03); },
  table(g) { box(g, 2.4, .12, 1.3, 0x8a5a36, [0, 1.0, 0], .04); for (const [x, z] of [[-1.05, -.5], [1.05, -.5], [-1.05, .5], [1.05, .5]]) box(g, .12, 1, .12, 0x6a4228, [x, .5, z], .03); },
  desk(g) { PROPS.table(g); box(g, .7, .8, 1.2, 0x7a4a2c, [.8, .5, 0], .03); },
  chair(g) { box(g, .8, .1, .8, 0x7a4a2c, [0, .6, 0], .03); box(g, .8, 1, .1, 0x7a4a2c, [0, 1.1, -.35], .03); for (const [x, z] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) box(g, .08, .6, .08, 0x5a361e, [x, .3, z], .02); },
  sofa(g, o) { const c = o.color || 0x8e2a30; box(g, 3, .6, 1.2, c, [0, .5, 0], .05); box(g, 3, 1, .3, c, [0, 1.1, -.45], .05); for (const s of [-1, 1]) box(g, .3, .8, 1.2, c, [s * 1.4, .8, 0], .05); },
  easel(g, o) { for (const s of [-1, 1]) { const l = box(g, .08, 2.6, .08, 0x8a5a36, [s * .55, 1.3, 0], .02); l.rotation.z = s * .12; } const b = box(g, .08, 2.4, .08, 0x8a5a36, [0, 1.2, -.5], .02); b.rotation.x = -.25; box(g, 1.6, .08, .2, 0x8a5a36, [0, .9, .05], .02);
    if (o.draw) { const c = card(g, o.w || 1.4, o.h || 1.8, o.draw, { pos: [0, 1.85, .1], rot: [-.08, 0, 0], live: o.live }); return { card: c, tick: t => c.update(t, null) }; } },
  shelf(g) { box(g, 2.2, 3, .5, 0x6a4228, [0, 1.5, 0], .04); const cols = [0x8e2a30, 0x1f5a7a, 0xe2b64a, 0x3a6a3a, 0x5a3a6a]; for (let r = 0; r < 4; r++) { box(g, 2.1, .06, .48, 0x5a361e, [0, .2 + r * .72, .02], 0); for (let i = 0; i < 9; i++) box(g, .16, rnd(.4, .58), .38, cols[(i + r) % 5], [-.9 + i * .22, .45 + r * .72, .04], .015); } },
  fireplace(g) { masonBox(g, 2.8, 2.2, .7, 0xa05a42, [0, 1.1, 0], .05, 'brick'); box(g, 1.6, 1.2, .3, 0x1a100c, [0, .7, .3], 0); box(g, 3.1, .2, .9, 0x6a4228, [0, 2.3, 0], .04);
    const fire = [0, 1, 2].map(i => mesh(g, new THREE.ConeGeometry(.22 - i * .04, .7, 6), [0xff8a20, 0xffc040, 0xff5020][i], [-.3 + i * .3, .5, .35], 0));
    const l = new THREE.PointLight(0xff9a40, 6, 7, 1.6); l.position.set(0, .8, 1); g.add(l);
    return { tick: t => fire.forEach((f, i) => { f.scale.y = .8 + .35 * Math.sin(t * 11 + i * 2); l.intensity = 5 + Math.sin(t * 13) * 1.2; }) }; },
  candle(g, o) { cyl(g, .08, .09, .5, 0xf4ead0, [0, .25, 0], .02, 10); const fl = mesh(g, new THREE.ConeGeometry(.05, .16, 8), 0xffc040, [0, .58, 0], 0); const l = new THREE.PointLight(0xffb060, o.power || 2.2, 5, 1.8); l.position.set(0, .7, 0); g.add(l); const ph = rnd(TAU);
    return { tick: t => { const f = .8 + .2 * Math.sin(t * 17 + ph) * Math.sin(t * 7.3 + ph); fl.scale.set(1, f * 1.2, 1); l.intensity = (o.power || 2.2) * f; } }; },
  chandelier(g, o) { cyl(g, .03, .03, 1.2, INK, [0, .6, 0], 0, 6); const ring = mesh(g, new THREE.TorusGeometry(.8, .06, 8, 24), 0xc9a24a, [0, 0, 0], .02); ring.rotation.x = Math.PI / 2; const fls = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cyl(g, .05, .05, .2, 0xf4ead0, [Math.cos(a) * .8, .12, Math.sin(a) * .8], .01, 8); fls.push(mesh(g, new THREE.ConeGeometry(.04, .12, 8), 0xffc040, [Math.cos(a) * .8, .28, Math.sin(a) * .8], 0)); }
    const l = new THREE.PointLight(0xffb060, 6, 12, 1.6); g.add(l); return { tick: t => { const f = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 5.1); fls.forEach((x, i) => x.scale.y = f + .1 * Math.sin(t * 11 + i)); l.intensity = 6 * f; } }; },
  books(g, o) { const cols = [0x8e2a30, 0x1f5a7a, 0xe2b64a, 0x3a6a3a, 0x5a3a6a, 0x7a5a3a]; for (let i = 0; i < (o.n || 5); i++) { const b = box(g, rnd(.5, .7), .12, rnd(.35, .45), cols[i % 6], [rnd(-.05, .05), .06 + i * .12, 0], .015); b.rotation.y = rnd(-.25, .25); } },
  papers(g) { for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), toon(0xf4f0e6, { side: THREE.DoubleSide })); m.rotation.set(-Math.PI / 2, 0, rnd(TAU)); m.position.set(rnd(-.4, .4), .012 + i * .002, rnd(-.3, .3)); g.add(m); } },
  plant(g) { cyl(g, .28, .2, .5, 0xb0603a, [0, .25, 0], .03, 12); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, l = ball(g, .22, 0x4f9a48, [Math.cos(a) * .25, .75 + (i % 3) * .15, Math.sin(a) * .25], .03, 1); l.scale.set(.6, 1.3, .6); } },
  rug(g, o) { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w || 3, o.d || 2), toon(0xffffff, { map: TEX('carpet', [1, 1], { color: o.color || '#6a2a40' }) })); m.rotation.x = -Math.PI / 2; m.position.y = .015; m.receiveShadow = true; g.add(m); },
  bush(g, o) { for (let i = 0; i < 4; i++) ball(g, rnd(.4, .7), o.color || [0x4f9a48, 0x3f8a3a][i % 2], [rnd(-.5, .5), .35, rnd(-.3, .3)], .04, 1); },
  stones(g) { for (let i = 0; i < 5; i++) { const b = ball(g, rnd(.08, .22), [0x8a8a80, 0x7a7a72, 0x9a948a][i % 3], [rnd(-.6, .6), .05, rnd(-.4, .4)], .02, 0); b.scale.y = .6; } },
  flowerpot(g, o) { cyl(g, .2, .15, .35, 0xb0603a, [0, .17, 0], .03, 10); for (let i = 0; i < 5; i++) { cyl(g, .015, .015, .4, 0x3a8a4a, [rnd(-.1, .1), .5, rnd(-.1, .1)], 0, 4); ball(g, .07, [0xe85a6a, 0xffd23a, 0xffffff][i % 3], [rnd(-.12, .12), .72, rnd(-.12, .12)], .015, 1); } },
  lamppost(g) { cyl(g, .07, .1, 4, 0x2a2a30, [0, 2, 0], .03, 8); box(g, .45, .55, .45, 0xffe0a0, [0, 4.2, 0], .04); const l = new THREE.PointLight(0xffd090, 4, 10, 1.8); l.position.set(0, 4, 0); g.add(l); },
  model(g, o) { const src = MODELS[o.name]; if (!src) { console.warn('model not loaded:', o.name); return {}; }
    const m = src.clone(true); m.scale.setScalar(o.scale || 1); if (o.rot) m.rotation.y = o.rot; g.add(m);
    // o.colorAt(t) → a colour for the copper/green parts over time (e.g. a statue that weathers); other parts keep theirs
    const live = []; const parts = []; m.traverse(x => { if (x.isMesh) parts.push(x); }); parts.forEach(x => { const mc = x.material && x.material.color, c = mc ? '#' + mc.getHexString() : '#c8b898';
      const green = mc && mc.g > mc.r + .05 && mc.g > mc.b;
      x.material = o.toon === false ? x.material : o.colorAt && green ? toon(c, {}) : toon(o.color || c); if (o.colorAt && green) live.push(x);
      x.castShadow = x.receiveShadow = true; if (o.ink !== false) ink(x, o.inkW ?? .03); });
    return { tick: t => { if (o.spin) m.rotation.y = (o.rot || 0) + t * o.spin; if (live.length) { const col = o.colorAt(t); live.forEach(x => x.material.color.set(col)); } } }; },
  greatwall(g, o) {   // a wall snaking over green hills along o.pts [[x, z]…]; o.earth = an old rammed-earth wall (no bricks, no towers)
    const pts = o.pts, amp = o.amp ?? 2.2, H0 = o.h || 2.6, W0 = o.w || 2.2, col = o.color || (o.earth ? 0xc8a878 : 0x9a8e7e), top = o.earth ? 0xb89868 : 0xb8ac9a, base = (x, z) => amp * (.5 + .5 * Math.sin(x * .13 + z * .09));
    for (let i = 0; i + 1 < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, b = base(mx, mz), q = new THREE.Group();
      q.position.set(mx, 0, mz); q.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(q);
      if (b > .3) { const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), toon(o.hill || 0x5a8a3a)); hill.scale.set(6, b + .2, L * .75 + 2); hill.receiveShadow = true; q.add(hill); }
      masonBox(q, W0, b + H0, L + .12, col, [0, (b + H0) / 2, 0], .02, o.earth ? 'earth' : 'stone'); box(q, W0 + .1, .12, L + .14, top, [0, b + H0 + .06, 0], .01);
      if (!o.earth) { const n = Math.max(1, Math.floor(L / .8)); for (let k = 0; k < n; k++) for (const sx of [-1, 1]) box(q, .2, .45, .42, col, [sx * (W0 / 2 - .1), b + H0 + .34, -L / 2 + (k + .5) * L / n], .01);
        if (i % (o.every || 5) === 0) masonBox(q, W0 + 1.4, b + H0 + 2.4, 3.2, col, [0, (b + H0 + 2.4) / 2, -L / 2], .03, 'stone'); } }
    return {}; },
  colosseum(g, o) { const R = o.r || 16, n = 56, col = o.color || 0xd8c8a8, dark = 0x4a3a2a, segW = 2 * Math.PI * R / n + .05;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (o.open && Math.abs(Math.sin(a / 2 - (o.openAt || 0))) < .1) continue;
      const q = new THREE.Group(); q.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); q.rotation.y = a; g.add(q);
      for (let k = 0; k < 3; k++) { masonBox(q, segW, 3.2, 1.2, col, [0, 1.6 + k * 3.2, 0], .02, 'stone'); box(q, segW * .5, 2.1, .1, dark, [0, 1.35 + k * 3.2, .62], 0); box(q, segW * .5, 2.1, .1, dark, [0, 1.35 + k * 3.2, -.62], 0); }
      box(q, segW, .6, 1.3, col, [0, 9.9, 0], .02); }
    for (let k = 0; k < 4; k++) { const r0 = R - 6.5 + k * 1.4, y = .9 + k * 1.9, ring = new THREE.Mesh(new THREE.RingGeometry(r0, R - .6, 56).rotateX(-Math.PI / 2), toon(0xc8b898, { side: THREE.DoubleSide })); ring.position.y = y; ring.receiveShadow = true; g.add(ring);
      const riser = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0, 1.9, 56, 1, true), toon(0xb8a888, { side: THREE.DoubleSide })); riser.position.y = y - .95; g.add(riser); }
    return {}; },   // the Colosseum: three tiers of arches round an oval of stepped seats (centre = arena floor)
  radio(g, o) { box(g, .7, .55, .4, 0x4f5a3a, [0, .28, 0], .04); box(g, .5, .22, .05, 0x2a2a24, [0, .36, .21], .01); for (const x of [-.18, 0, .18]) cyl(g, .045, .045, .05, 0xe2b64a, [x, .2, .22], 0, 10).rotation.x = Math.PI / 2;
    cyl(g, .012, .012, 1.4, 0x2a2420, [.28, 1.2, -.1], 0, 5); const l = ball(g, .035, 0xff4a3a, [.28, 1.9, -.1], 0); return { tick: t => { l.material.emissive && l.material.emissive.setHex((t * 3 | 0) % 2 ? 0xff2a1a : 0x000000); } }; },   // a WWII field radio with an aerial
  palm(g, o) { const h = o.h || 5; let y = 0; for (let i = 0; i < 8; i++) { cyl(g, .16 - i * .01, .18 - i * .01, h / 8, 0x9a7048, [Math.sin(i * .25) * .3 * i / 8, y + h / 16, 0], .03, 7); y += h / 8; }
    const top = new THREE.Group(); top.position.set(.3, h, 0); g.add(top); for (let i = 0; i < 7; i++) { const f = box(top, 2.2, .06, .45, 0x3a8a3a, [1.0, -.3, 0], .02); const q = new THREE.Group(); q.add(f); q.rotation.set(0, i / 7 * Math.PI * 2, -.35); top.add(q); }
    return { tick: t => { top.rotation.z = Math.sin(t * .9) * .04; } }; },   // a palm tree
  mesa(g, o) { const w = o.w || 8, hh = o.h || 4; const m = masonBox(g, w, hh, w * .6, o.color || 0xc0643a, [0, hh / 2, 0], .3, 'earth'); box(g, w * 1.15, hh * .3, w * .7, o.color2 || 0xa8542e, [0, hh * .15, 0], .3); return {}; },   // a red desert mesa
  tent(g, o) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.8, 4), toon(o.color || 0x6a7048)); m.position.y = .9; m.rotation.y = Math.PI / 4; m.castShadow = true; g.add(m); return {}; },   // an army tent
  sandbags(g, o) { const n = o.n || 8, rows = o.rows || 3; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const b = box(g, .62, .26, .4, [0xb8a67a, 0xa8966a, 0xc4b288][(i + r) % 3], [(i + (r % 2) * .5) * .6, .13 + r * .25, rnd(-.04, .04)], .08); b.rotation.y = rnd(-.08, .08); } return {}; },   // a sandbag wall along +x
  wire(g, o) { const n = o.n || 6, m = new THREE.MeshBasicMaterial({ color: 0x2a2420 }); for (let i = 0; i <= n; i++) { box(g, .07, 1.1, .07, 0x5a4030, [i * 1.2, .55, 0], .01).rotation.z = rnd(-.15, .15); }
    for (const y of [.35, .65, .95]) { const pts = []; for (let k = 0; k <= n * 12; k++) pts.push(new THREE.Vector3(k * .1, y + Math.sin(k * 2.1) * .06, Math.cos(k * 1.7) * .08)); const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 24, .012, 4), m); g.add(tube); } return {}; },   // barbed wire on posts
  cross(g, o) { box(g, .12, 1.2, .1, 0x8a6a48, [0, .6, 0], .02); box(g, .7, .12, .1, 0x8a6a48, [0, .9, 0], .02); return {}; },   // a simple wooden grave cross
  ball(g, o) { const b = ball(g, .2, 0xf4f0e6, [0, .2, 0], .03); return { tick: t => { if (o.bounce) { b.position.y = .2 + Math.abs(Math.sin(t * o.bounce)) * .7; b.rotation.z = -t * 4; } } }; },   // a football
  crate(g) { masonBox(g, 1, 1, 1, 0xb07a48, [0, .5, 0], .04, 'planks'); },
  barrel(g) { cyl(g, .45, .45, 1.1, 0x8a5a36, [0, .55, 0], .04, 14); for (const y of [.2, .9]) cyl(g, .47, .47, .07, 0x3a3a3a, [0, y, 0], 0, 14); },
  billboard(g, o) { for (const s of [-1, 1]) box(g, .2, 6, .2, 0x5a4a3a, [s * 2.6, 3, 0], .04); const c = card(g, o.w || 6, o.h || 3.4, o.draw, { pos: [0, 5.6, .15], live: o.live, light: true }); return { card: c, tick: t => c.update(t, null) }; },
  frame(g, o) { box(g, (o.w || 1.2) + .2, (o.h || 1.5) + .2, .08, o.frameColor || 0xc89a3a, [0, 0, 0], .03); const c = card(g, o.w || 1.2, o.h || 1.5, o.draw, { pos: [0, 0, .05], live: o.live }); return { card: c, tick: t => c.update(t, null) }; },
  bottle(g, o) { const glass = toon(o.color || 0x5a2a1a, { transparent: true, opacity: .92 }); mesh(g, new THREE.CylinderGeometry(.16, .18, .6, 16), 0, [0, .3, 0], .025, glass); mesh(g, new THREE.CylinderGeometry(.07, .16, .35, 16), 0, [0, .78, 0], .02, glass); cyl(g, .075, .075, .06, 0xd0202c, [0, .98, 0], .015);
    const c = card(g, .38, .2, (x, w, h) => { x.fillStyle = '#d0202c'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `${h * .55}px "Archivo Black"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.label || 'SODA', w / 2, h / 2); }, { pos: [0, .32, .185], frame: false, px: 256 }); },
  sign(g, o) { cyl(g, .05, .05, 2.2, 0x5a3a22, [0, 1.1, 0], .02, 6); card(g, 1.8, .7, (x, w, h) => { x.fillStyle = o.bg || '#e3bd85'; x.fillRect(0, 0, w, h); x.fillStyle = INK; let fs = h * .5; x.font = `${fs}px "Archivo Black"`; const tw = x.measureText(o.text || '').width; if (tw > w * .9) { fs *= w * .9 / tw; x.font = `${fs}px "Archivo Black"`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.text || '', w / 2, h / 2 + 4); }, { pos: [0, 2.2, .06] }); },
  house(g, o) { const w = o.w || 5, h = o.h || 3.4; (o.mason ? masonBox : box)(g, w, h, 4, o.color || 0xe9cba2, [0, h / 2, 0], .1, o.mason); const roof = mesh(g, new THREE.ConeGeometry(w * .78, 2.2, 4).rotateY(Math.PI / 4), o.roof || 0xa8452f, [0, h + 1.1, 0], .1); roof.scale.z = .85; if (o.snow) { const s = mesh(g, new THREE.ConeGeometry(w * .8, .7, 4).rotateY(Math.PI / 4), 0xf6f9fc, [0, h + 1.9, 0], 0); s.scale.z = .85; } box(g, .55, 1.8, .55, 0x8a4a3a, [w * .25, h + 1.4, 0], .05); box(g, .9, 1.6, .05, 0x5a3a22, [0, .8, 2.02], .03); for (const x of [-1.4, 1.4]) box(g, .8, .8, .05, o.lit ? 0xffd88a : 0x2a3a50, [x, h * .55, 2.02], .03); },
};

// ---- small helpers for stories ----
export const text = (g, s, x, y, size, col = INK, align = 'center') => { g.font = `${size}px "Archivo Black"`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
export const paper = (g, w, h, col = '#efe2c4') => { g.fillStyle = col; g.fillRect(0, 0, w, h); speckle(g, w, h, ['rgba(120,80,40,.08)', 'rgba(255,255,255,.2)'], 160, 4, 30); };
export { drawPerson, blink, HOST_AS };
// Blender models, loaded by film.js before the sets are built (assets/models/index.json lists them)
export const MODELS = {};
