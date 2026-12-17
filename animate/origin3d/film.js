// 2.5D STICKMAN CARTOON film engine: a story's 3D sets + camera shots → finished frames
// (motion blur on fast moves, zoom / whip / scroll transitions, colour grade, 1–2 word captions,
// era tags, and a loop: the last half second travels into frame 0). Opened by make.py as
//   origin3d/film.html?p=projects/<slug>&w=1080
// window.frame(n) returns a JPEG data URL; window.AUDIO describes the cuts and sounds for audio.py.
import { THREE, TAU, V, clamp, smooth, eo, rnd } from './lib.js';
import * as W from './world.js';
import { INK, drawPerson } from './chars.js';
import { G, INSERT, overlayFx, FX_SHAKE, FX_PUNCH, loadMap } from './graphics.js';
await loadMap();

const Q = new URLSearchParams(location.search), PROJ = Q.get('p');
const S0 = await import(`../${PROJ}/story.js`);
// the style lock (origin3d/style.json) gives every video the same defaults; a story's meta wins
const LOCK = await (await fetch('style.json')).json().catch(() => ({}));
const LANG = Q.get('lang') || '', VARIANT = Q.get('v') || 'A', PLATFORM = Q.get('platform') || 'youtube';
const meta = { ...LOCK, ...S0.meta, ...(Q.get('dof') !== null ? { dof: +Q.get('dof') } : {}) };
const Wd = (await (await fetch(`../${PROJ}/words${LANG ? '-' + LANG : ''}.json`)).json()).words;
const ENV = await fetch(`../${PROJ}/build/env${LANG ? '-' + LANG : ''}.json`).then(r => r.ok ? r.json() : null).catch(() => null);   // voice loudness, 60 a second
const envAt = t => { if (!ENV) return null; const i = Math.max(0, Math.min(ENV.v.length - 1, Math.round(t * ENV.fps))); return ENV.v[i]; };
const Wn = +(Q.get('w') || 1080), H = Wn * 16 / 9, S = Wn / 720, FPS = meta.fps || 30, T = meta.duration;
await Promise.all(['60px "Archivo Black"', '700 60px "Caveat"', '60px "Special Elite"', '60px "Luckiest"'].map(f => document.fonts.load(f)));
const LOGO = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'assets/logo' + ((S0.meta.brandKit || '') ? '-' + S0.meta.brandKit : '') + '.png'; });

const norm = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
/** time of the n-th spoken word that starts with w */
const CUEWARN = []; window.CUEWARN = CUEWARN;
const at = (w, n = 0, after = 0) => { let hits = Wd.filter(x => x.start >= after - .01 && norm(x.w) === norm(w)); if (!n && !after && hits.length > 1 && !CUEWARN.some(c => c.w === w)) CUEWARN.push({ w, times: hits.map(x => +x.start.toFixed(2)) }); if (!hits[n]) hits = Wd.filter(x => x.start >= after - .01 && norm(x.w).startsWith(norm(w)));   // the whole word first, then a word that starts with it
  if (!hits[n]) throw new Error('word not found: ' + w); return hits[n].start; };
// spk: in a dialogue (words carry spk) only that speaker's mouth moves
const wordAt = (t, spk) => { const x = Wd.find(w => t >= w.start && t < w.end); return x && (!spk || !x.spk || x.spk === spk) ? x : null; };
const talk = (t, spk) => { const x = wordAt(t, spk); if (!x) return 0; const e = envAt(t); return e === null ? .35 + .65 * Math.abs(Math.sin((t - x.start) * 22)) : Math.max(.12, Math.min(1, e * 1.15)); };   // the real loudness when we have it
// hands that move with the words: a new gesture every few words, a point on the punch words
const GEST = ['hang', 'present', 'point', 'hang', 'shrug', 'chin', 'hips', 'present'];
const gesture = (t, spk) => { const i = Wd.findIndex(w => t >= w.start - .1 && t < w.end + .25 && (!spk || !w.spk || w.spk === spk)); if (i < 0) return undefined; return (meta.hot && meta.hot.test(Wd[i].w)) ? 'point' : GEST[Math.floor(i / 4) % GEST.length]; };
// lip-sync: the letter being spoken now → a mouth shape (A E O U M F T)
const VIS = c => /[ah]/.test(c) ? 'A' : /[eiy]/.test(c) ? 'E' : c === 'o' ? 'O' : /[uwq]/.test(c) ? 'U' : /[mbp]/.test(c) ? 'M' : /[fv]/.test(c) ? 'F' : 'T';
const viseme = (t, spk) => { const x = wordAt(t, spk); if (!x) return 'M'; const L = x.w.toLowerCase().replace(/[^a-z]/g, '') || 'a'; return VIS(L[Math.min(L.length - 1, Math.floor((t - x.start) / (x.end - x.start) * L.length))]); };
const ctx = { at, talk, viseme, gesture, shot: 0, words: Wd, T, energy: meta.energy ?? 1 };   // energy: how much speakers bounce with the words

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
const SS = +(Q.get('ss') || meta.ss || 1.5);   // draw the 3D bigger, then shrink: cleaner edges and finer detail (round 4: 1.5; meta.ss = 1 for drafts)
renderer.setSize(Math.round(Wn * SS), Math.round(H * SS), false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const camera = new THREE.PerspectiveCamera(45, 9 / 16, .1, 900);
// ---- camera moves: a shot can be { set, at, ...cam.orbit({…}) } ----
const v3 = a => V(...a), lerp = (a, b, k) => a + (b - a) * k, cl = (x, a, b) => Math.min(b, Math.max(a, x));   // clamp() is 0..1 only
const fromDir = (target, dir, d, h = 0) => { const n = v3(dir).normalize(); return v3(target).addScaledVector(n, d).add(V(0, h, 0)); };
const cam = {
  // circle round the subject: from / to are angles in degrees (0 = in front, +z)
  orbit: ({ target, r = 4, h = .2, from = -30, to = 30, fov = 40, roll = 0 }) => ({ path: k => { const a = (lerp(from, to, k)) * Math.PI / 180; return { p: v3(target).add(V(Math.sin(a) * r, h, Math.cos(a) * r)), l: v3(target), fov, roll }; } }),
  // the dolly zoom: the camera moves back while the lens zooms in, so the subject keeps its size and the world stretches
  dollyZoom: ({ target, dir = [0, 0, 1], d0 = 3, d1 = 6, fov0 = 50, h = 0 }) => ({ path: k => { const d = lerp(d0, d1, k); return { p: fromDir(target, dir, d, h), l: v3(target), fov: 2 * Math.atan(Math.tan(fov0 * Math.PI / 360) * d0 / d) * 180 / Math.PI, roll: 0 }; } }),
  // a crash zoom: snaps in during the first fifth, then holds and drifts
  crash: ({ target, dir = [0, 0, 1], d0 = 6, d1 = 1.8, fov = 38, h = 0 }) => ({ path: k => { const e = k < .2 ? 1 - (1 - k / .2) ** 3 : 1 + (k - .2) * .05; return { p: fromDir(target, dir, lerp(d0, d1, Math.min(e, 1.04)), h), l: v3(target), fov, roll: (1 - Math.min(1, k / .2)) * .05 }; } }),
  // a drone flight along a curve (through the points), looking at look (or along the way)
  drone: ({ points, look, fov = 50, roll = .04 }) => { const curve = new THREE.CatmullRomCurve3(points.map(v3)), lc = look ? (look.length > 1 && Array.isArray(look[0]) ? new THREE.CatmullRomCurve3(look.map(v3)) : null) : null;
    return { path: k => { const e = smooth(k), p = curve.getPointAt(e); return { p, l: lc ? lc.getPointAt(e) : look ? v3(look) : curve.getPointAt(Math.min(1, e + .05)).add(V(0, -1, 0)), fov, roll: Math.sin(e * Math.PI) * roll }; } }; },
  // a slow push-in on the subject
  push: ({ target, dir = [0, 0, 1], d0 = 5, d1 = 3.6, fov = 40, h = .1 }) => ({ path: k => ({ p: fromDir(target, dir, lerp(d0, d1, 1 - (1 - k) ** 2), h), l: v3(target), fov, roll: 0 }) }),
  // follow a moving subject (a rider, a car, a train) from beside it: the subject goes from → to during the shot
  follow: ({ from, to, offset = [0, 1.5, 7], look = [0, 1.2, 0], fov = 42, roll = 0 }) => ({ path: k => { const p = v3(from).lerp(v3(to), k); return { p: p.clone().add(v3(offset)), l: p.clone().add(v3(look)), fov, roll }; } }),
  // over the shoulder: the camera just behind `over` (the listener), looking at `at` (the speaker's face)
  ots: ({ over, at: face, side = 1, d = 1.4, fov = 36, drift = .15 }) => ({ path: k => { const a = v3(over), b = v3(face), back = a.clone().sub(b).setY(0).normalize(), sideV = V(-back.z, 0, back.x).multiplyScalar(side * .55);
    return { p: a.clone().addScaledVector(back, d - k * drift).add(sideV).add(V(0, .25, 0)), l: b, fov, roll: 0 }; } }),
};
// named angles round a subject (also used by the automatic coverage): yaw in degrees from the front, d = distance
const ANGLE = {
  wide:  (T, y, d) => k => ({ p: ring(T, y + 28 - 22 * k, Math.max(6, d * 2.3) * (1 - .12 * k), 1.6), l: T.clone().add(V(0, -.35, 0)), fov: 66, roll: 0 }),
  low:   (T, y, d) => k => ({ p: ring(T, y - 38 + 14 * k, d * (.95 - .2 * k), .32 - T.y), l: T.clone().add(V(0, .3, 0)), fov: 60, roll: 0 }),
  macro: (T, y, d) => k => ({ p: ring(T, y + 10 - 6 * k, Math.max(1.05, d * .42) * (1 - .1 * k), .03), l: T.clone().add(V(0, .02, 0)), fov: 32, roll: .02 }),
  high:  (T, y, d) => k => ({ p: ring(T, y + 52 - 18 * k, d * 1.35, 3.1 - .4 * k), l: T, fov: 50, roll: 0 }),
  dutch: (T, y, d) => k => ({ p: ring(T, y - 18, d * (.9 - .25 * k), .05), l: T, fov: 42, roll: .21 - .06 * k }),
  side:  (T, y, d) => k => ({ p: ring(T, y + 74 - 24 * k, d * 1.05, .1), l: T, fov: 44, roll: 0 }),
  pull:  (T, y, d) => k => ({ p: ring(T, y - 6, d * (.6 + 1.1 * (1 - (1 - k) ** 3)), .2 + .9 * k), l: T, fov: 50, roll: 0 }),
  spin:  (T, y, d) => k => ({ p: ring(T, y - 90 + 180 * smooth(k), d * 1.1, .6), l: T, fov: 46, roll: .05 * Math.sin(k * Math.PI) }),
  fpv:   (T, y, d) => k => ({ p: ring(T, y + 4, Math.max(4, d * 2.6) * (1 - .72 * k), .45 - T.y + 1.0 * k), l: T.clone().add(V(0, -.2 + .2 * k, 0)), fov: 72 - 22 * k, roll: .06 * Math.sin(k * 6) }),
};
function ring(T, yawDeg, d, h) { const a = yawDeg * Math.PI / 180; return T.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)); }
const SPD = meta.camSpeed ?? 1.6;   // how far the camera travels in a shot (1 = the old gentle drift)
for (const n of Object.keys(ANGLE)) { const f = ANGLE[n]; ANGLE[n] = (T, y, d) => { const g = f(T, y, d); return k => g(n === 'spin' || n === 'pull' || n === 'fpv' ? k : (k - .5) * SPD + .5); }; }
for (const [name, f] of Object.entries(ANGLE)) cam[name] = ({ target, yaw = 0, d = 3.5 }) => ({ path: f(v3(target), yaw, d) });
for (const n of ['crash', 'fpv', 'dollyZoom']) { const f = cam[n]; cam[n] = o => ({ ...f(o), kind: n }); }   // these get speed lines as they start
const CAMEO = meta.cameo === false ? null : meta.cameo;
const story = { at, talk, viseme, W, THREE, V, clamp, smooth, eo, TAU, cam, variant: VARIANT, lang: LANG, meta, G, INSERT };
// Blender models (made in the cloud by .github/workflows/blender.yml, saved in assets/models): load them all first
{ const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const idx = await fetch('assets/models/index.json').then(r => r.ok ? r.json() : []).catch(() => []);
  const L = new GLTFLoader(); await Promise.all(idx.map(n => L.loadAsync(`assets/models/${n}.glb`).then(g => { W.MODELS[n] = g.scene; }).catch(e => console.warn('model', n, e)))); }
const SETS = {}; for (const [k, f] of Object.entries(S0.sets)) SETS[k] = f(W, story);
// (6) the channel's running gag: the same orange cat hides somewhere in every short — meta.cameo = { set, pos: [x, y, z], h }
if (CAMEO && SETS[CAMEO.set]) { const set = SETS[CAMEO.set], c = W.animal(set.scene, CAMEO.kind || 'cat', CAMEO.pos, CAMEO.h || .9);
  set.ticks.push((t, camera) => { c.set({ t, color: CAMEO.color || '#e08a3a', expr: 'deadpan', blink: ((t + .4) % 3.1) < .1 ? 1 : 0, flip: CAMEO.flip }); if (camera) c.update(camera); }); }
const FLAT = { grade: ['#ffffff', 0], people: [], amb: null };   // a 2D graphic shot (no 3D set)
const setOf = i => SEG[i].graphic ? FLAT : SETS[SEG[i].set];
const RAY = new THREE.Raycaster();
function blockedBy(set, q, t) {   // q = { p, l, fov } — returns a short description of what blocks the view, or null
  camera.position.copy(q.p); camera.fov = q.fov; camera.updateProjectionMatrix(); camera.lookAt(q.l); set.update(t, camera, ctx); set.scene.updateMatrixWorld(true);
  const dir = q.l.clone().sub(q.p), dist = dir.length(); if (dist < 1.6) return null; RAY.set(q.p, dir.normalize()); RAY.near = .25; RAY.far = dist * .6;   // only the front of the way: things near the subject belong to the scene
  const solid = h => { const o = h.object; if (!o.visible || !o.isMesh || h.point.y < .1) return false; for (let a = o; a; a = a.parent) if (!a.visible) return false; if (o.material && (o.material.opacity ?? 1) < .5) return false; const g = o.geometry;
    if (g && g.type === 'PlaneGeometry' && h.uv) { const m = o.material, tx = m.map || m.uniforms?.map?.value || m.uniforms?.tex?.value, im = tx && tx.image;   // a drawn card: is this spot painted or see-through?
      if (im && im.getContext) { try { const a = im.getContext('2d').getImageData(Math.min(im.width - 1, h.uv.x * im.width | 0), Math.min(im.height - 1, (1 - h.uv.y) * im.height | 0), 1, 1).data[3]; if (a < 128) return false; } catch (e) {} } } return !(g && g.type === 'SphereGeometry' && g.parameters.radius >= 50); };
  const hit = RAY.intersectObjects(set.scene.children, true).find(solid);
  return hit ? (hit.object.geometry?.type === 'PlaneGeometry' ? 'a character or a sign' : 'a prop or a hill') + ` ${hit.distance.toFixed(1)} m from the lens` : null;
}
const CAPY = { youtube: .71, tiktok: .64, reels: .66, square: .8 }[PLATFORM] ?? .71;   // caption height clear of each app's buttons

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// ---------- shots ----------
const P = a => ({ p: V(...a[0]), l: V(...a[1]), fov: a[2] ?? 42, roll: a[3] ?? 0 });
const SEG = S0.shots(story).map(s => { const t = typeof s.at === 'string' ? at(s.at, s.n || 0, s.after || 0) - (s.lead ?? .08) : s.at;
  if (s.graphic) return { ...s, t, A: P([[0, 0, 5], [0, 0, 0]]), B: P([[0, 0, 5], [0, 0, 0]]), fast: 0 };
  if (s.split) { const h = s.split.map(x => x.path ? { ...x, A: x.path(0), B: x.path(1) } : { ...x, A: P(x.A), B: P(x.B || x.A) }); return { ...s, t, split: h, set: h[0].set, A: h[0].A, B: h[0].B, fast: 0, cover: false, dof: 0 }; }
  if (s.path) return { ...s, t, A: s.path(0), B: s.path(1), fast: s.fast || 0 };
  const A0 = P(s.A), B0 = P(s.B || s.A), sp = s.speed ?? SPD, B1 = { p: A0.p.clone().lerp(B0.p, sp), l: A0.l.clone().lerp(B0.l, sp), fov: A0.fov + (B0.fov - A0.fov) * sp, roll: A0.roll + (B0.roll - A0.roll) * sp };
  return { ...s, t, A: A0, B: B1, fast: s.fast || 0 }; });
SEG[0].t = 0;
// ---- coverage: meta.pace = seconds per shot (Rick's clips cut every ~1.2–1.8 s). Every longer shot is cut on spoken words
// into quicker shots of the same moment from new angles: wide, low, extreme close-up, side, dutch, high, pull-back.
// A shot keeps its own camera for its first part; cover: false keeps a shot whole; angles: [...] picks the order.
const PACE = meta.pace ?? 0, ORDER = meta.angles || ['wide', 'macro', 'low', 'side', 'dutch', 'high', 'pull'], SIZE = { wide: 3, low: 2, macro: 1, side: 2, dutch: 1, high: 3, pull: 2, spin: 2, fpv: 3 };
if (PACE > 0) { let turn = 0; const outS = [];
  SEG.forEach((s, i) => { outS.push(s); const end = i + 1 < SEG.length ? SEG[i + 1].t : T, dur = end - s.t, n = Math.round(dur / PACE);
    if (s.graphic || s.cover === false || n < 2) return;
    const Tg = s.subject ? v3(s.subject) : s.A.l.clone(), d = cl(s.A.p.distanceTo(s.A.l), 1.6, 9), y0 = Math.atan2(s.A.p.x - s.A.l.x, s.A.p.z - s.A.l.z) * 180 / Math.PI;
    const face = Tg.y > 1.0 && Tg.y < 2.3 && d < 5.5; let prev = 'orig', last = s.t;
    for (let j = 1; j < n; j++) { let tj = s.t + dur * j / n; const w = Wd.filter(x => Math.abs(x.start - tj) < .35).sort((a, b) => Math.abs(a.start - tj) - Math.abs(b.start - tj))[0]; if (w) tj = w.start - .04;
      if (tj - last < .7 || end - tj < .7) continue;
      const pick = (s.angles || ORDER).filter(a => (face || a !== 'macro') && a !== prev && SIZE[a] !== SIZE[prev]);
      let name = null, path = null; const set = SETS[s.set], tm = tj + Math.min(.6, (end - tj) / 2);
      for (let tries = 0; tries < pick.length; tries++) { const nm = pick[(turn + tries) % pick.length], pth = ANGLE[nm](Tg, y0, d); if (!set || !blockedBy(set, pth(.5), tm)) { name = nm; path = pth; turn += tries + 1; break; } }
      if (!name) continue;   // every angle is blocked here: keep the shot's own camera
      outS.push({ ...s, t: tj, path, A: path(0), B: path(1), auto: name, tr: undefined, rack: undefined, fast: (j + turn) % 2 ? .16 : 0, dof: s.dof });
      prev = name; last = tj; } });
  SEG.length = 0; SEG.push(...outS); }
// meta.master (the master prompt, Rick's Clips grammar): ~78 % of shot changes are short 0.3 s cross-dissolves, the
// rest stay hard cuts; whips and zooms become dissolves too (titled scroll/page transitions are kept)
if (meta.master) { const h = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  SEG.forEach((s, i) => { if (!i || s.split) return; if ((!s.tr || ['whip', 'zoom'].includes(s.tr[0])) && h(i) < .78) { s.tr = ['dissolve', .3]; s.fast = 0; } }); }
SEG.forEach((s, i) => { if (i && !s.tr && !s.fast && (s.set !== SEG[i - 1].set || s.graphic || SEG[i - 1].graphic)) s.tr = [s.graphic || SEG[i - 1].graphic ? 'match' : 'whip', .3]; if (i && SEG[i].t <= SEG[i - 1].t) throw new Error('shot ' + i + ' starts before shot ' + (i - 1)); });
const LOOP = meta.loop || ['zoom', .5], LOOPAT = T - LOOP[1] / 2;
const mix = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
function pose(i, t) {
  const s = SEG[i], end = i + 1 < SEG.length ? SEG[i + 1].t : T;
  if (s.fast && i && t < s.t + s.fast) return mix(SEG[i - 1].B, s.A, ease(clamp((t - s.t) / s.fast)));
  const k = (t - s.t - s.fast) / Math.max(.1, end - s.t - s.fast);
  if (s.path) return s.path(clamp(k));
  const kk = clamp(k);   // camera moves ease in and out (s.ease: 'linear' | 'out' | default)
  const m = mix(s.A, s.B, s.ease === 'out' ? 1 - (1 - kk) ** 2 : s.ease === 'linear' ? kk : .35 * kk + .65 * smooth(kk));
  if (!s.hold && !s.graphic && s.A.p.distanceTo(s.B.p) < .15 && Math.abs(s.A.fov - s.B.fov) < 1) m.fov *= 1 - .07 * smooth(kk);   // no dead-still shots: a slow push in (s.hold keeps it still)
  return m;
}
// face rescue (round 2): when a face is partly cut by the frame edge, the camera turns a little toward it, so auto angles never chop heads.
// It works on the frame as drawn: the turn grows as the face slides out and fades away once a face is mostly gone (it was meant to leave),
// so it is smooth from frame to frame. shot.rescue = false or meta.faceRescue = false turns it off.
function faceRescue(set) {
  camera.updateMatrixWorld(); const m = H * .045, tanV = Math.tan(camera.fov * Math.PI / 360), tanH = tanV * Wn / H, F = [];
  for (const q of set.people || []) { if (!q.mesh.visible) continue; const hh = q.mesh.geometry.parameters.height, c = q.mesh.position.clone().add(V(0, hh * (1180 - 444) / 1240, 0)); F.push([c, c.clone().add(V(0, hh * 184 / 1240, 0))]); }
  if (!F.length) return;
  const look = () => F.map(([c, top]) => { const pc = c.clone().project(camera), pt = top.clone().project(camera); if (pc.z > 1 || pc.z < -1) return null;
    const x = (pc.x + 1) / 2 * Wn, y = (1 - pc.y) / 2 * H, r = Math.abs((1 - pt.y) / 2 * H - y); if (r < 18 * S || r > H * .3) return null;
    return { x, y, r, out: Math.max(0, -(x - r), x + r - Wn, -(y - r), y + r - H) / (2 * r) }; }).filter(Boolean);
  // how bad the frame is: every face that the edge cuts (more for bigger faces), plus faces with no head room
  const gone = f => 1 - smooth(clamp((f.out - .6) / .3));   // every term ramps in and out, so the turn never jumps between frames
  const cost = L => L.reduce((a, f) => a + gone(f) * (f.r * Math.min(1, f.out * 8) * (.3 + f.out) + f.r * .15 * clamp((H * .035 - (f.y - f.r)) / (H * .02))), 0);
  const now = look(); let best = null;
  for (const f of now) { if (f.out >= .9) continue; const w = gone(f);   // a face that is nearly gone is let go
    const dx = f.x - f.r - m < 0 ? f.x - f.r - m : f.x + f.r + m > Wn ? f.x + f.r + m - Wn : 0, dy = f.y - f.r - m < 0 ? f.y - f.r - m : f.y + f.r + m > H ? f.y + f.r + m - H : 0;
    if (dx || dy) { const k = f.r * w; best = best || { k: 0, dx: 0, dy: 0 }; best.k += k; best.dx += dx * w * k; best.dy += dy * w * k; } }   // a blend over all cut faces, the bigger ones count more
  if (!best || best.k < 1e-3) return; best.dx /= best.k; best.dy /= best.k;
  const q0 = camera.quaternion.clone(), c0 = cost(now), lim = H * .2, dx = cl(best.dx, -lim, lim), dy = cl(best.dy, -lim, lim);
  const turn = k => { camera.quaternion.copy(q0); camera.rotateY(-Math.atan(dx * k / (Wn / 2) * tanH)); camera.rotateX(-Math.atan(dy * k / (H / 2) * tanV)); camera.updateMatrixWorld(); };
  turn(1); const c1 = cost(look());   // the full turn: how much better (or worse, with other faces in the frame) does it make the picture?
  turn(c0 > 1e-3 ? clamp((c0 - c1) / c0 * 2) : 0);   // all of the turn when it clearly helps, none when it would cut other faces, smoothly in between
}
// round 4, Rick's clip camera: the lens never rests. Every spoken beat (a new caption chunk) lands as a quick 4% punch-in that
// decays in .22 s, and a plain cut settles with a small punch. meta.rick = false turns it off; meta.rick = { beat, cut } tunes it.
const RICKM = meta.rick === false ? null : Object.assign({ beat: .04, beatDur: .22, cut: .06 }, typeof meta.rick === 'object' ? meta.rick : {});
const RICKB = []; { let last = -9; for (const w of Wd) if (w.start - last >= .38) { RICKB.push(w.start); last = w.start; } }
function rickFov(i, t) {
  if (!RICKM || SEG[i].graphic || SEG[i].rick === false) return 1;
  let z = 0, b = -9; for (const x of RICKB) { if (x <= t) b = x; else break; }
  const bk = (t - b) / RICKM.beatDur; if (bk >= 0 && bk < 1) z += RICKM.beat * (1 - bk) * (1 - bk);
  const u = t - SEG[i].t; if (i && !SEG[i].tr && !SEG[i].fast && u < .24) z += RICKM.cut * (1 - u / .24) ** 2;
  return 1 / (1 + z);
}
function render3d(i, t) {
  const s = SEG[i], set = SETS[s.set], p = pose(i, t); ctx.shot = i; ctx.cutT = s.t;
  camera.position.copy(p.p); camera.fov = p.fov * rickFov(i, t); camera.updateProjectionMatrix();
  if (set.bounds && s.inside !== false) { const B = set.bounds; camera.position.x = cl(camera.position.x, -B.x, B.x); camera.position.y = cl(camera.position.y, B.y[0], B.y[1]); camera.position.z = cl(camera.position.z, B.z[0], B.z[1]); }
  else if (camera.position.y < .2) camera.position.y = .2;
  const hand = s.handheld ?? (s.auto ? 1.7 : 1); camera.position.x += (Math.sin(t * 2.3) * .012 + Math.sin(t * 5.1) * .006) * hand; camera.position.y += Math.sin(t * 2.9) * .012 * hand;
  if (s.shake) { const [t0, d, a] = s.shake; if (t > t0 && t < t0 + d) camera.position.y += Math.sin(t * 95) * a * (t0 + d - t) / d; }
  camera.lookAt(p.l); camera.rotateZ(p.roll);
  set.update(t, camera, ctx); if (s.rescue !== false && meta.faceRescue !== false) faceRescue(set); renderer.render(set.scene, camera);
  if (set.sunDir) { const p = camera.position.clone().addScaledVector(set.sunDir, 300).project(camera); ctx.sun = p.z < 1 ? [(p.x + 1) / 2 * Wn, (1 - p.y) / 2 * H] : null; } else ctx.sun = null;
  ctx.focus = camera.position.distanceTo(pose(i, t).l) * (s.focus ?? 1);
  if (s.rack) { // rack focus: rack: [[seconds into the shot, [x, y, z]], …] — the focus slides from one point to the next
    const u = t - s.t, r = s.rack; let j = 0; while (j < r.length - 1 && r[j + 1][0] <= u) j++;
    const a = V(...r[j][1]), b = V(...r[Math.min(j + 1, r.length - 1)][1]), f = j < r.length - 1 ? smooth((u - r[j][0]) / Math.max(.1, Math.min(.45, r[j + 1][0] - r[j][0]))) : 0;
    ctx.focus = camera.position.distanceTo(a.lerp(b, f)); }
}
// ---- depth of field: a small depth picture of the scene, then a blur where things are far from the focus ----
const DW = 180, DH = 320, depthRT = new THREE.WebGLRenderTarget(DW, DH), depthPx = new Uint8Array(DW * DH * 4);
const depthMat = (map) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map || null }, useMap: { value: map ? 1 : 0 } },
  vertexShader: 'varying float d; varying vec2 vUv; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); d=-mv.z; gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'uniform sampler2D map; uniform float useMap; varying float d; varying vec2 vUv; void main(){ if(useMap>.5 && texture2D(map,vUv).a<.4) discard; gl_FragColor=vec4(clamp(d/80.,0.,1.),0.,0.,1.); }' });
const plainDepth = depthMat();
function depthMask(set, strength) {
  const swap = [];
  set.scene.traverse(m => { if (!m.isMesh && !m.isInstancedMesh && !m.isPoints) return; if (m.isPoints) { swap.push([m, m.visible]); m.visible = false; return; }
    const map = m.userData.map || (m.material && m.material.map && m.material.transparent ? m.material.map : null);
    if (map && !m.userData.depthMat) m.userData.depthMat = depthMat(map);
    swap.push([m, m.material]); m.material = map ? m.userData.depthMat : plainDepth; });
  const bg = set.scene.background, fog = set.scene.fog; set.scene.background = new THREE.Color(1, 0, 0); set.scene.fog = null;
  renderer.setRenderTarget(depthRT); renderer.render(set.scene, camera); renderer.readRenderTargetPixels(depthRT, 0, 0, DW, DH, depthPx); renderer.setRenderTarget(null);
  set.scene.background = bg; set.scene.fog = fog; for (const [m, v] of swap) { if (m.isPoints) m.visible = v; else m.material = v; }
  const img = mk(DW, DH), id = img[1].createImageData(DW, DH), f = ctx.focus / 80;
  for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
    const d = depthPx[((DH - 1 - y) * DW + x) * 4] / 255, k = Math.min(1, Math.abs(d - f) * 80 / Math.max(1.2, ctx.focus * .35));
    id.data[(y * DW + x) * 4 + 3] = 255 * Math.min(1, k * k * strength);
  }
  img[1].putImageData(id, 0, 0); return img[0];
}

// ---------- 2D compositing ----------
const out = document.getElementById('c'); out.width = Wn; out.height = H; const o = out.getContext('2d');
const [layA, a] = mk(Wn, H), [layB, b] = mk(Wn, H), [small, sm] = mk(Wn / 6, H / 6);
function view(g, i, t, blur) {
  if (SEG[i].split) { const s = SEG[i], end = i + 1 < SEG.length ? SEG[i + 1].t : T, k = clamp((t - s.t) / Math.max(.1, end - s.t)), rw = renderer.domElement.width, rh = renderer.domElement.height;
    s.split.forEach((h, n) => { const set = SETS[h.set], p = h.path ? h.path(k) : mix(h.A, h.B, .35 * k + .65 * smooth(k)); ctx.shot = i;
      camera.position.copy(p.p); camera.position.x += Math.sin(t * 2.3 + n) * .012; camera.fov = p.fov; camera.updateProjectionMatrix(); camera.lookAt(p.l); camera.rotateZ(p.roll);
      set.update(t, camera, ctx); renderer.render(set.scene, camera); const sl = n ? 1 : -1, e = eo(clamp((t - s.t) / .3));
      g.drawImage(renderer.domElement, 0, rh / 4, rw, rh / 2, sl * (1 - e) * Wn, n * H / 2, Wn, H / 2); });
    g.fillStyle = INK; g.fillRect(0, H / 2 - 7 * S, Wn, 14 * S); g.fillStyle = '#fff4d8'; g.fillRect(0, H / 2 - 2 * S, Wn, 4 * S); return; }
  if (SEG[i].graphic) { const u = t - SEG[i].t; g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, Wn, H); const end = i + 1 < SEG.length ? SEG[i + 1].t : T, kq = clamp(u / Math.max(.5, end - SEG[i].t)), z = 1.02 + .06 * (1 - (1 - kq) ** 2), dir = i % 2 ? 1 : -1;
    g.translate(Wn / 2 + dir * Wn * .025 * (kq - .5), H / 2 - H * .012 * kq); g.rotate(dir * .012 * (kq - .5)); g.scale(z, z); g.translate(-Wn / 2, -H / 2); SEG[i].graphic(g, Wn, H, Math.max(0, u)); g.restore(); return; }
  let subs = 1;
  if (blur) { const p0 = pose(i, t - .5 / FPS), p1 = pose(i, t + .5 / FPS); const v = p0.p.distanceTo(p1.p) + p0.l.distanceTo(p1.l); subs = v > 1.4 ? 3 : 1; }
  for (let k = 0; k < subs; k++) { render3d(i, t + (subs > 1 ? (k / (subs - 1) - .5) * .25 / FPS : 0)); g.globalAlpha = 1 / (k + 1); g.drawImage(renderer.domElement, 0, 0, Wn, H); }
  g.globalAlpha = 1;
  const dof = SEG[i].dof ?? meta.dof ?? 0;   // 0 = everything sharp — the default since Dec 2026 (clear pictures); a shot can still ask for dof
  if (dof > 0) {
    const mask = depthMask(SETS[SEG[i].set], dof);
    bl.filter = `blur(${Math.round(3 * S)}px)`; bl.drawImage(g.canvas, 0, 0, Wn / 2, H / 2); bl.filter = 'none';
    tmp.globalCompositeOperation = 'copy'; tmp.drawImage(blurC, 0, 0, Wn, H); tmp.globalCompositeOperation = 'destination-in'; tmp.imageSmoothingQuality = 'high'; tmp.drawImage(mask, 0, 0, Wn, H); tmp.globalCompositeOperation = 'source-over';
    g.drawImage(tmpC, 0, 0);
  }
  if (SEG[i].tilt) { // tilt-shift: a sharp band in the middle, blurred top and bottom, richer colour — the world looks like a model
    bl.filter = `blur(${Math.round(9 * S)}px)`; bl.drawImage(g.canvas, 0, 0, Wn / 2, H / 2); bl.filter = 'none';
    tmp.globalCompositeOperation = 'copy'; tmp.drawImage(blurC, 0, 0, Wn, H); tmp.globalCompositeOperation = 'destination-in';
    const band = tmp.createLinearGradient(0, 0, 0, H), c = SEG[i].tilt === true ? .55 : SEG[i].tilt; band.addColorStop(0, '#000'); band.addColorStop(Math.max(0, c - .2), 'rgba(0,0,0,0)'); band.addColorStop(Math.min(1, c + .14), 'rgba(0,0,0,0)'); band.addColorStop(1, '#000');
    tmp.fillStyle = band; tmp.fillRect(0, 0, Wn, H); tmp.globalCompositeOperation = 'source-over'; g.drawImage(tmpC, 0, 0);
    g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'hsl(0,85%,50%)'; g.globalAlpha = .25; g.fillRect(0, 0, Wn, H); g.restore();
  }
}
const [blurC, bl] = mk(Wn / 2, H / 2), [tmpC, tmp] = mk(Wn, H);
const parchment = (() => {
  const [c, g] = mk(Wn, Math.round(H * 1.16)), h = c.height;
  g.fillStyle = '#dfc08a'; g.fillRect(0, 0, Wn, h);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${110 + rnd(60)},${70 + rnd(40)},30,${rnd(.04, .14)})`; g.beginPath(); g.ellipse(rnd(Wn), rnd(h), rnd(3, 30) * S, rnd(2, 16) * S, rnd(TAU), 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(95,62,30,.3)'; g.lineWidth = 2 * S; for (let x = 0; x < Wn; x += 90 * S) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 90 * S) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wn, y); g.stroke(); }
  const gr = g.createRadialGradient(Wn / 2, h / 2, Wn * .3, Wn / 2, h / 2, h * .6); gr.addColorStop(0, 'rgba(90,50,20,0)'); gr.addColorStop(1, 'rgba(70,35,10,.55)'); g.fillStyle = gr; g.fillRect(0, 0, Wn, h);
  return c;
})();
function scrollWipe(k, big, sub) {
  const y = k < .34 ? H + 40 * S - (H + 40 * S + H * .08) * eo(k / .34) : k < .68 ? -H * .08 - (k - .34) / .34 * H * .03 : -H * .11 - (H * 1.12) * ((k - .68) / .32) ** 3;
  o.save(); o.translate(0, y);
  o.shadowColor = 'rgba(0,0,0,.5)'; o.shadowBlur = 40 * S; o.drawImage(parchment, 0, 0); o.shadowBlur = 0;
  for (const yy of [0, parchment.height]) { o.fillStyle = '#b88c55'; o.strokeStyle = INK; o.lineWidth = 9 * S; o.beginPath(); o.roundRect(-30 * S, yy - 34 * S, Wn + 60 * S, 68 * S, 34 * S); o.fill(); o.stroke(); o.fillStyle = 'rgba(255,235,190,.5)'; o.fillRect(0, yy - 20 * S, Wn, 9 * S); }
  o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = INK; let fs = 190; o.font = `${fs * S}px "Archivo Black"`; while (o.measureText(big).width > Wn * .86) o.font = `${(fs -= 8) * S}px "Archivo Black"`; o.fillText(big, Wn / 2, H * .40);
  if (sub) { o.fillStyle = '#8e2a30'; o.font = `${34 * S}px "Archivo Black"`; o.fillText(sub, Wn / 2, H * .40 + 130 * S); }
  o.fillRect(Wn / 2 - 170 * S, H * .40 - 135 * S, 340 * S, 9 * S);
  o.restore();
}
function composite(t) {
  o.setTransform(1, 0, 0, 1, 0, 0);
  let i = SEG.length - 1; while (SEG[i].t > t) i--;
  let tr = null;
  if (t >= LOOPAT - LOOP[1] / 2) tr = { from: SEG.length - 1, to: 0, tFrom: t, tTo: t - T, k: clamp((t - (LOOPAT - LOOP[1] / 2)) / LOOP[1]), type: LOOP[0] };
  else for (let j = 1; j < SEG.length; j++) { const s = SEG[j]; if (s.tr && Math.abs(t - s.t) < s.tr[1] / 2) tr = { from: j - 1, to: j, tFrom: t, tTo: t, k: (t - s.t) / s.tr[1] + .5, type: s.tr[0], label: s.tr[2], sub: s.tr[3] }; }
  if (!tr) { view(o, i, t, true); return setOf(i); }
  const k = tr.k, ks = smooth(k);
  if (tr.type === 'scroll') { const j = k < .5 ? tr.from : tr.to; view(o, j, k < .5 ? tr.tFrom : tr.tTo, false); scrollWipe(k, tr.label, tr.sub); return setOf(j); }
  view(a, tr.from, tr.tFrom, false); view(b, tr.to, tr.tTo, false);
  const zoomed = (img, z, al, dx = 0) => { o.globalAlpha = al; o.drawImage(img, Wn / 2 - Wn * z / 2 + dx, H / 2 - H * z / 2, Wn * z, H * z); o.globalAlpha = 1; };
  if (tr.type === 'zoom') {
    zoomed(layA, 1 + .7 * ks * ks, 1); for (let n = 1; n <= 3; n++) zoomed(layA, 1 + .7 * ks * ks + n * .09 * ks, .22);
    const z = .82 + .18 * eo(k); zoomed(layB, Math.max(1, z + .001), ks); if (k < .85) zoomed(layB, 1 + (1 - ks) * .18, ks * .3);
  } else if (tr.type === 'dissolve') { o.drawImage(layA, 0, 0); o.globalAlpha = ks; o.drawImage(layB, 0, 0); o.globalAlpha = 1; }
  else if (tr.type === 'match') { zoomed(layA, 1 + ks * .06, 1); zoomed(layB, 1.06 - ks * .06, ks); }
  else if (tr.type === 'flash') { o.drawImage(k < .5 ? layA : layB, 0, 0); o.fillStyle = '#fff8e8'; o.globalAlpha = 1 - Math.abs(k * 2 - 1) ** 1.5; o.fillRect(0, 0, Wn, H); o.globalAlpha = 1; }
  else if (tr.type === 'door') { // push through a doorway / window at the point tr[2] = [x, y] (0..1 of the frame)
    const [fx, fy] = tr.label || [.5, .45], z = 1 + 5 * ks * ks, x = Wn * fx, y = H * fy;
    o.drawImage(layB, 0, 0); o.save(); o.globalAlpha = 1 - smooth((k - .55) / .4); o.translate(x, y); o.scale(z, z); o.translate(-x, -y); o.drawImage(layA, 0, 0); o.restore(); o.globalAlpha = 1; }
  else if (tr.type === 'ink') { // ink blots grow over A, then shrink away from B
    const cover = k < .5 ? eo(k * 2) : 1 - smooth((k - .5) * 2); o.drawImage(k < .5 ? layA : layB, 0, 0); o.fillStyle = INK;
    for (let n = 0; n < 9; n++) { const bx = ((n * 0.618 + .1) % 1) * Wn, by = ((n * 0.37 + .2) % 1) * H, r = cover * H * (.32 + (n % 3) * .08); o.beginPath(); for (let a = 0; a <= 24; a++) { const an = a / 24 * TAU, rr = r * (.82 + .18 * Math.sin(an * 5 + n)); o.lineTo(bx + Math.cos(an) * rr, by + Math.sin(an) * rr); } o.fill(); } }
  else if (tr.type === 'page') { // A turns away like a page, B lies underneath
    o.drawImage(layB, 0, 0); const e = smooth(k), w = Wn * (1 - e);
    o.save(); o.shadowColor = 'rgba(0,0,0,.5)'; o.shadowBlur = 40 * S; o.drawImage(layA, Wn * e * .15, 0, Wn - Wn * e * .15, H, 0, 0, w, H); o.restore();
    const g = o.createLinearGradient(w - 80 * S, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); o.fillStyle = g; o.fillRect(w - 80 * S, 0, 80 * S, H);
    o.fillStyle = '#efe6d2'; o.fillRect(w, 0, Math.sin(e * Math.PI) * 60 * S, H); }
  else { // whip (whipdown = vertical)
    const x = smooth(k), amp = Math.sin(Math.PI * k) * Wn * .16, vert = tr.type === 'whipdown'; o.fillStyle = '#000'; o.fillRect(0, 0, Wn, H);
    for (let n = 0; n < 6; n++) { const d = (n / 5 - .5) * amp; o.globalAlpha = 1 / (n + 1); if (vert) { o.drawImage(layA, 0, -x * H + d); o.drawImage(layB, 0, (1 - x) * H + d); } else { o.drawImage(layA, -x * Wn + d, 0); o.drawImage(layB, (1 - x) * Wn + d, 0); } o.globalAlpha = 1; }
  }
  return setOf(k < .5 ? tr.from : tr.to);
}

// ---------- finishing ----------
const motes = [...Array(34)].map(() => [rnd(Wn), rnd(H), rnd(1.5, 4.5) * S, 1 + Math.floor(rnd(3)), rnd(TAU)]);
const grain = (() => { const [c, g] = mk(256, 256), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + ((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 - .5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
// a palette per video: meta.palette = ['#…', …] (5–6 colours), meta.paletteStrength (0.3): every colour is pulled toward the nearest
// palette colour (a 32×32×32 lookup table, so it is fast), and every shot looks part of one design
const PAL = (() => { if (!meta.palette) return null; const P = meta.palette.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), k = meta.paletteStrength ?? .3, L = new Uint8ClampedArray(32768 * 3);
  for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) { const c = [r * 8.2, g * 8.2, b * 8.2], lum = c[0] * .3 + c[1] * .59 + c[2] * .11; let best = P[0], bd = 1e9;
    for (const p of P) { const pl = p[0] * .3 + p[1] * .59 + p[2] * .11, dd = (c[0] - p[0] - (lum - pl)) ** 2 + (c[1] - p[1] - (lum - pl)) ** 2 + (c[2] - p[2] - (lum - pl)) ** 2; if (dd < bd) { bd = dd; best = p; } }
    const pl = best[0] * .3 + best[1] * .59 + best[2] * .11, i = ((r << 10) | (g << 5) | b) * 3; for (let j = 0; j < 3; j++) L[i + j] = c[j] + (best[j] + (lum - pl) - c[j]) * k; }
  return L; })();
function finish(t, set) {
  // light rays from the sun when it is near the frame
  if (ctx.sun && ctx.sun[0] > -Wn * .4 && ctx.sun[0] < Wn * 1.4 && ctx.sun[1] > -H * .3 && ctx.sun[1] < H * .8) {
    const [sx, sy] = ctx.sun; sm.filter = `brightness(1.15) contrast(2.4) blur(${2 * S}px)`; sm.drawImage(out, 0, 0, small.width, small.height); sm.filter = 'none';
    o.save(); o.globalCompositeOperation = 'screen';
    for (let k = 1; k <= 7; k++) { const z = 1 + k * .07; o.globalAlpha = .07 * (1 - k / 9); o.drawImage(small, sx - sx * z, sy - sy * z, Wn * z, H * z); }
    o.restore();
  }
  if (set.rain && t >= (set.rainFrom ?? -1)) { o.save(); o.strokeStyle = 'rgba(210,225,245,.42)'; o.lineWidth = 2.2 * S; o.beginPath();
    for (let i = 0; i < 260; i++) { const x = ((i * 173.3) % Wn + t * 90 * S) % Wn, sp = 1 + (i % 5) * .25, y = ((i * 311.7) + t * 2600 * S * sp) % (H + 200) - 100, l = (28 + (i % 4) * 14) * S; o.moveTo(x, y); o.lineTo(x - l * .12, y + l); }
    o.stroke(); o.restore(); }
  // dry ground (sand, dirt): warm dust drifting through the light, and a low haze over the horizon
  if (set.dust && !SEG[ctx.shot]?.graphic) { o.save(); o.globalCompositeOperation = 'screen';
    for (let i = 0; i < 70; i++) { const sp = .4 + (i % 7) * .12, x = ((i * 211.7) % Wn + t * 40 * S * sp) % Wn, y = ((i * 397.3) % H + Math.sin(t * .8 + i) * 18 * S), r = (1.2 + (i % 4)) * S;
      o.globalAlpha = .18 + .14 * Math.sin(t * 2 + i); o.fillStyle = '#ffd9a0'; o.beginPath(); o.arc(x, y, r, 0, TAU); o.fill(); }
    const hz = o.createLinearGradient(0, H * .35, 0, H * .62); hz.addColorStop(0, 'rgba(255,214,160,0)'); hz.addColorStop(.5, 'rgba(255,214,160,.10)'); hz.addColorStop(1, 'rgba(255,214,160,0)');
    o.globalAlpha = 1; o.fillStyle = hz; o.fillRect(0, H * .35, Wn, H * .27); o.restore(); }
  const grade = SEG[ctx.shot]?.grade || set.grade;
  sm.filter = `blur(${3 * S}px) brightness(.72) contrast(2.3)`; sm.drawImage(out, 0, 0, small.width, small.height); sm.filter = 'none';   // glow only from real highlights (no haze over the darks)
  o.globalCompositeOperation = 'screen'; o.globalAlpha = .13; o.drawImage(small, 0, 0, Wn, H);
  o.globalCompositeOperation = 'soft-light'; o.globalAlpha = grade[1]; o.fillStyle = grade[0]; o.fillRect(0, 0, Wn, H);
  o.globalCompositeOperation = 'screen'; o.fillStyle = '#ffe2b0';
  motes.forEach(([x, y, r, v, ph]) => { const u = t / T; const yy = ((y - u * H * v) % H + H) % H, xx = x + Math.sin(u * TAU * v * 3 + ph) * 30 * S; o.globalAlpha = .22 + .18 * Math.sin(u * TAU * 9 + ph); o.beginPath(); o.arc(xx, yy, r, 0, TAU); o.fill(); });
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
  o.globalCompositeOperation = 'overlay'; o.globalAlpha = meta.grain ?? .07; const gx = (t * 7919 % 1) * 256, gy = (t * 104729 % 1) * 256;
  o.fillStyle = o.createPattern(grain, 'repeat'); o.save(); o.translate(-gx, -gy); o.fillRect(gx, gy, Wn, H); o.restore();
  o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
  if (PAL) { const id = o.getImageData(0, 0, Wn, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3); d[i] = PAL[k * 3]; d[i + 1] = PAL[k * 3 + 1]; d[i + 2] = PAL[k * 3 + 2]; } o.putImageData(id, 0, 0); }
  // crisp pop (Dec 2026): a little more contrast and colour, the cartoon look of the reference channels
  // film split-tone (crew pass): the blacks lift to a deep teal, so warm skin and lights pop against cool shadows
  if (meta.splitTone !== false) { o.globalCompositeOperation = 'lighten'; o.globalAlpha = 1; o.fillStyle = meta.shadowTint || '#12262c'; o.fillRect(0, 0, Wn, H); o.globalCompositeOperation = 'source-over'; }
  if (!meta.look) { spd.filter = `contrast(${meta.pop?.[0] ?? 1.1}) saturate(${meta.pop?.[1] ?? 1.2})`; spd.drawImage(out, 0, 0); spd.filter = 'none'; o.drawImage(spdC, 0, 0); }
  // [tint, tint strength, vignette, saturation, sepia]
  const LOOK = { ancient: ['#c8904a', .3, .5, .82, .38], war: ['#6a8aa8', .32, .56, .55, .1], cold: ['#5a8ad0', .3, .48, .75, 0], fifties: ['#f0a070', .26, .42, 1.3, .18], night: ['#3a4a9a', .34, .56, .7, 0], warm: ['#f0b060', .24, .42, 1.12, .12] }[meta.look];
  if (LOOK) { spd.filter = `saturate(${LOOK[3]}) sepia(${LOOK[4]})`; spd.drawImage(out, 0, 0); spd.filter = 'none'; o.drawImage(spdC, 0, 0);
    o.globalCompositeOperation = 'soft-light'; o.globalAlpha = LOOK[1]; o.fillStyle = LOOK[0]; o.fillRect(0, 0, Wn, H); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; }
  // split-tone (round 2): cool teal lifts the shadows, a warm cream wash on the highlights — the cinematic cartoon grade (meta.splitTone = false turns it off)
  if (!LOOK && meta.splitTone !== false) { const st = meta.splitTone ?? 1; o.globalCompositeOperation = 'screen'; o.globalAlpha = .22 * st; o.fillStyle = '#0b2c36'; o.fillRect(0, 0, Wn, H);
    o.globalCompositeOperation = 'multiply'; o.globalAlpha = .45 * st; o.fillStyle = '#fff0d8'; o.fillRect(0, 0, Wn, H); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; }
  const g = o.createRadialGradient(Wn / 2, H * .47, H * .28, Wn / 2, H / 2, H * .66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,8,6,${LOOK ? LOOK[2] : .40})`); o.fillStyle = g; o.fillRect(0, 0, Wn, H);
}
// ---- more viral kit (Dec 2026) ----
// (1) meta.coldOpen = [seconds, .45] — flash the payoff frame for a moment, then a rewind, then the story from the top
const COLD = meta.coldOpen ? [typeof meta.coldOpen[0] === 'string' ? at(meta.coldOpen[0]) : meta.coldOpen[0], meta.coldOpen[1] ?? .45] : null;
const coldAt = t => COLD && t < COLD[1] ? COLD[0] + t : COLD && t < COLD[1] + .3 ? COLD[0] * (1 - (t - COLD[1]) / .3) : t;   // the picture time; the voice runs on
// (2) meta.waitFor = [from, reveal, 'WAIT FOR IT'] — a corner badge whose bar runs down to the reveal
const WAIT = meta.waitFor ? [typeof meta.waitFor[0] === 'string' ? at(meta.waitFor[0]) : meta.waitFor[0], typeof meta.waitFor[1] === 'string' ? at(meta.waitFor[1]) : meta.waitFor[1], meta.waitFor[2] || 'WAIT FOR IT'] : null;
function rewindFx(t0) { if (!COLD || t0 < COLD[1] || t0 > COLD[1] + .3) return; const k = (t0 - COLD[1]) / .3;
  o.fillStyle = 'rgba(255,255,255,.08)'; for (let y = (t0 * 4000) % (14 * S); y < H; y += 14 * S) o.fillRect(0, y, Wn, 3 * S);
  o.save(); o.globalAlpha = .9; o.fillStyle = '#fff'; o.strokeStyle = INK; o.lineWidth = 8 * S; o.translate(Wn / 2, H * .42);
  for (const dx of [-60, 30]) { o.beginPath(); o.moveTo(dx * S + 70 * S, -60 * S); o.lineTo(dx * S, 0); o.lineTo(dx * S + 70 * S, 60 * S); o.closePath(); o.stroke(); o.fill(); } o.restore(); }
function waitFor(t) { if (!WAIT || t < WAIT[0] || t > WAIT[1] + .2) return; const k = clamp((t - WAIT[0]) / Math.max(.1, WAIT[1] - WAIT[0])), a = eo(clamp((t - WAIT[0]) / .2)) * (1 - smooth(clamp((t - WAIT[1]) / .2)));
  o.save(); o.globalAlpha = a; o.translate(Wn - 40 * S, H * .17); o.rotate(-.03); o.font = `${30 * S}px "Archivo Black"`; const w = o.measureText(WAIT[2]).width + 40 * S;
  o.fillStyle = '#17110f'; o.fillRect(-w, -34 * S, w, 68 * S); o.fillStyle = HOTC; o.fillRect(-w, 22 * S, w * (1 - k), 12 * S); o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(WAIT[2] + (Math.sin(t * 8) > 0 ? ' ▸' : '  '), -w / 2, -4 * S); o.restore(); }
// (8) meta.light = [[when, 'lightning' | 'sunburst' | 'flicker' | 'dark', seconds], …] — light that changes inside a shot
const LIGHT = (meta.light || []).map(([w, k, d = 1]) => [typeof w === 'string' ? at(w) : w, k, d]);
function lightFx(t) { for (const [a, k, d] of LIGHT) { const u = t - a; if (u < 0 || u > d) continue; const x = u / d;
  if (k === 'lightning') { const f = (u < .08 ? 1 : u > .16 && u < .24 ? .7 : 0) * (1 - x); o.fillStyle = `rgba(235,240,255,${.8 * f})`; o.fillRect(0, 0, Wn, H); }
  else if (k === 'sunburst') { const g = o.createRadialGradient(Wn * .5, H * .25, 0, Wn * .5, H * .25, H * .7), a2 = Math.sin(x * Math.PI) * .55; g.addColorStop(0, `rgba(255,236,170,${a2})`); g.addColorStop(1, 'rgba(255,236,170,0)'); o.globalCompositeOperation = 'screen'; o.fillStyle = g; o.fillRect(0, 0, Wn, H); o.globalCompositeOperation = 'source-over'; }
  else if (k === 'flicker') { o.fillStyle = `rgba(20,10,0,${.25 * (.5 + .5 * Math.sin(u * 31) * Math.sin(u * 13))})`; o.fillRect(0, 0, Wn, H); }
  else if (k === 'dark') { o.fillStyle = `rgba(0,0,0,${.55 * Math.sin(x * Math.PI)})`; o.fillRect(0, 0, Wn, H); } } }
// (7) meta.foreground = 'leaves' | 'grass' | 'rope' | 'crowd' — soft shapes drifting past the lens in wide shots (depth)
function foreground(t) { const kind = meta.softForeground; if (!kind) return;   // off unless asked for by name: the blurred blobs made shots look soft (Dec 2026) let i = SEG.length - 1; while (SEG[i].t > t) i--; const s = SEG[i]; if (s.graphic || s.split || s.noFg || SETS[s.set]?.bounds) return;   // outdoors only
  const p = pose(i, t), dist = p.p.distanceTo(p.l); if (dist < 4.5) return; const yaw = Math.atan2(p.p.x - p.l.x, p.p.z - p.l.z), drift = (yaw * 600 + p.p.y * 120 + t * 25) * S;
  o.save(); o.filter = `blur(${10 * S}px)`; o.fillStyle = kind === 'leaves' ? '#1f3a1a' : kind === 'grass' ? '#2a4a1a' : kind === 'rope' ? '#3a2a1a' : '#17110f'; o.globalAlpha = .85;
  for (let k = 0; k < 4; k++) { const x = (((k * 297 + drift) % (Wn * 1.6)) + Wn * 1.6) % (Wn * 1.6) - Wn * .3, y = H * (k % 2 ? .93 : .06) + Math.sin(t + k) * 12 * S, r = (60 + (k % 3) * 35) * S;
    if (kind === 'rope') { o.fillRect(x, 0, 18 * S, H); continue; } if (kind === 'crowd') { o.beginPath(); o.arc(x, H + r * .2, r, 0, TAU); o.fill(); continue; }
    o.beginPath(); o.ellipse(x, y, r, r * (kind === 'grass' ? 1.8 : .7), k * .6, 0, TAU); o.fill(); }
  o.restore(); }
// ---- viral kit (Dec 2026) ----
// (1) meta.hook = 'IT NEVER HAPPENED?' — a big bold question over the first 1.6 s (variant B: meta.hookB)
// (2) meta.rehook = [when, 'BUT…'] — at the twist (~40 % in): a flash, a punch-in and a slanted banner for 1.2 s
// (6) meta.pops = [[when, '490 BC', seconds?], …] — a key number or name pops up as chunky 3D letters
// ---- auto viral (round 2, Dec 2026): a film that leaves these out still gets them. meta.autoViral = false turns it all off ----
// hook card (a short first sentence, or the title), a "BUT…" banner at a sentence that starts with But / However between 25 % and 65 %,
// number pops for years, money and big numbers (3 at most, 4 s apart), money bursts on money words, and a pinned-comment question
const AV = meta.autoViral !== false, AUTO = [];
if (AV) {
  const plain = w => w.replace(/^[^A-Za-z0-9$]+|[^A-Za-z0-9%']+$/g, '');
  const sents = []; { let cur = []; for (const w of Wd) { cur.push(w); if (/[.!?]["']?$/.test(w.w)) { sents.push(cur); cur = []; } } if (cur.length) sents.push(cur); }
  const segAt = t => { let i = SEG.length - 1; while (i > 0 && SEG[i].t > t) i--; return SEG[i]; };
  if (!meta.hook && sents.length) {
    const first = sents[0].map(w => w.w).join(' ').replace(/[.]+$/, ''), ttl = (meta.title || '').replace(/[.]+$/, '');
    meta.hook = (sents[0].length <= 6 ? first : ttl && ttl.split(/\s+/).length <= 6 ? ttl : sents[0].slice(0, 5).map(w => plain(w.w)).join(' ') + '…').toUpperCase();
    AUTO.push('hook');
  }
  if (!meta.rehook) {
    const i = Wd.findIndex((w, k) => k > 0 && /^(but|however)$/i.test(plain(w.w)) && /[.!?]["']?$/.test(Wd[k - 1].w) && w.start > T * .25 && w.start < T * .65);
    if (i > 0) { meta.rehook = [Wd[i].start, 'BUT…']; AUTO.push('rehook'); }
  }
  const busy = (t, pad) => (meta.freeze || []).some(f => { const a = typeof f[0] === 'string' ? at(f[0]) : f[0]; return t > a - pad && t < a + (f[3] ?? 1.1) + pad; })
    || (meta.rehook && Math.abs(t - (typeof meta.rehook[0] === 'string' ? at(meta.rehook[0]) : meta.rehook[0])) < 1.4) || t < (meta.hookDur ?? 1.6) + .4 || t > T - 1.5 || segAt(t).graphic;
  if (!meta.pops) {
    const NUM = /^\$?\d[\d,]*(\.\d+)?(s|%|k)?$/i, MULT = /^(thousand|million|billion|trillion|percent)$/i, out = [];
    Wd.forEach((w, k) => { const v = plain(w.w); if (!NUM.test(v)) return; const n = +v.replace(/[$,%sk]/gi, '');
      const year = /^\d{4}s?$/.test(v) && n >= 1000 && n <= 2099, nx = Wd[k + 1] && plain(Wd[k + 1].w), money = v.startsWith('$') || (nx && /^dollars?$/i.test(nx));
      if (!year && !money && !(nx && MULT.test(nx)) && n < 100) return;
      const txt = v + (nx && MULT.test(nx) ? ' ' + (nx.toLowerCase() === 'percent' ? '%' : nx.toUpperCase()) : '') + (!v.startsWith('$') && nx && /^dollars?$/i.test(nx) ? ' DOLLARS' : '');
      if (busy(w.start, .3) || out.some(o2 => Math.abs(o2[0] - w.start) < 4)) return; if (out.length < 3) out.push([w.start, txt.replace(' %', '%'), 1.2]); });
    if (out.length) { meta.pops = out; AUTO.push('pops ×' + out.length); }
  }
  if (!(meta.fx || []).some(f => f[1] === 'money')) {
    const MON = /^(money|cash|profit|profits|dollars?|million|millions|billion|billions|rich|paid|pay|price|prices|cost|costs|sales|fortune|bucks)$/i, add = [];
    for (const w of Wd) { if (!MON.test(plain(w.w)) || busy(w.start, 0) || add.some(a => w.start - a[0] < 5) || (meta.fx || []).some(f => Math.abs((typeof f[0] === 'string' ? at(f[0]) : f[0]) - w.start) < 1)) continue; if (add.length < 2) add.push([w.start, 'money', .9]); }
    if (add.length) { meta.fx = [...(meta.fx || []), ...add]; AUTO.push('money ×' + add.length); window.AUTOCASH = add.map(a => a[0]); }
  }
  if (!meta.question) { meta.question = 'Did you already know this one? Tell me what surprised you most!'; AUTO.push('question'); }
}
window.AUTOVIRAL = AUTO;
const HOOKTXT = VARIANT === 'B' && meta.hookB ? meta.hookB : meta.hook, HOOKD = meta.hookDur ?? 1.6;
const REH = meta.rehook ? [typeof meta.rehook[0] === 'string' ? at(meta.rehook[0]) : meta.rehook[0], meta.rehook[1]] : null;
const POPS = (meta.pops || []).map(([w, txt, d = 1.3]) => [typeof w === 'string' ? at(w) : w, txt, d]);
function bigWords(txt, x, y, size, { fill = '#fff', hot = HOTC, depth = 0, maxW = Wn * .86 } = {}) {
  const lines = String(txt).split('\n'); o.textAlign = 'center'; o.textBaseline = 'middle';
  let fs = size; o.font = `${fs}px "Archivo Black"`; while (lines.some(l => o.measureText(l).width > maxW) && fs > 20 * S) o.font = `${fs -= 4 * S}px "Archivo Black"`;
  lines.forEach((l, i) => { const yy = y + (i - (lines.length - 1) / 2) * fs * 1.05;
    for (let k = depth; k > 0; k--) { o.fillStyle = k === depth ? INK : '#3a2a20'; o.fillText(l, x + k * 1.6 * S, yy + k * 2.2 * S); }   // extruded sides
    o.lineWidth = 14 * S; o.strokeStyle = INK; o.lineJoin = 'round'; o.strokeText(l, x, yy); o.fillStyle = i === lines.length - 1 && lines.length > 1 ? hot : fill; o.fillText(l, x, yy); });
}
// two lines of about equal length (a hook reads as one punchy block)
const balance = txt => { if (txt.includes('\n')) return txt; const w = txt.split(' '); if (w.length < 3) return txt; let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } } return w.slice(0, best).join(' ') + '\n' + w.slice(best).join(' '); };
function hookCard(t) {
  if (!HOOKTXT || t > HOOKD) return; const k = eo(clamp(t / .18)), out_ = smooth(clamp((t - HOOKD + .2) / .2)), sh = t < .35 ? Math.sin(t * 90) * 5 * S * (1 - t / .35) : 0;
  o.save(); o.globalAlpha = Math.min(1, t / .12) * (1 - out_); o.translate(Wn / 2 + sh, H * (SEG[0].graphic ? .175 : .3));   // above the opening card's title   // fades in, so frame 0 still matches the loop's last frame o.rotate(-.035); o.scale(1.25 - .25 * k, 1.25 - .25 * k);
  bigWords(balance(HOOKTXT), 0, 0, 118 * S, { depth: 6 }); o.restore();
}
function rehook(t) {
  if (!REH) return; const u = t - REH[0]; if (u < 0 || u > 1.2) return;
  if (u < .1) { o.fillStyle = `rgba(255,255,255,${.75 * (1 - u / .1)})`; o.fillRect(0, 0, Wn, H); }
  const k = eo(clamp(u / .2)), e = smooth(clamp((u - 1) / .2)); let jr = SEG.length - 1; while (jr > 0 && SEG[jr].t > t) jr--; o.save(); o.globalAlpha = 1 - e; o.translate(Wn / 2 + (1 - k) * Wn, H * (SEG[jr].graphic || SEG[jr].split ? .64 : .24)); o.rotate(-.06);
  o.font = `${84 * S}px "Archivo Black"`; const w = Math.min(Wn * .9, o.measureText(REH[1]).width + 80 * S); o.fillStyle = '#d0202c'; o.strokeStyle = INK; o.lineWidth = 8 * S; o.fillRect(-w / 2, -70 * S, w, 140 * S); o.strokeRect(-w / 2, -70 * S, w, 140 * S);
  bigWords(REH[1], 0, 4 * S, 84 * S, { maxW: w - 50 * S }); o.restore();
}
function pops(t) {
  for (const [a, txt, d] of POPS) { const u = t - a; if (u < 0 || u > d) continue; const k = eo(clamp(u / .22)), e = smooth(clamp((u - d + .2) / .2)), bob = Math.sin(u * 5) * 6 * S;
    const onCard = (() => { let j = SEG.length - 1; while (j > 0 && SEG[j].t > t) j--; return !!(SEG[j].graphic || SEG[j].split); })();
    o.save(); o.globalAlpha = 1 - e; o.translate(Wn / 2, H * (onCard ? .63 : .2) + (1 - k) * 160 * S + bob); o.rotate(-.05 + .05 * k); o.transform(1, 0, -.12 * (1 - k), 1, 0, 0); o.scale(.4 + .6 * k + .08 * Math.sin(clamp(u / .35) * Math.PI), .4 + .6 * k);
    bigWords(txt, 0, 0, (meta.popSize ?? 150) * S, { fill: HOTC, depth: 12 }); o.restore(); }
}
// era tags: [start (s or word), end, big, small]
const TAGS = (S0.tags || []).map(([s, e, h, sub]) => [typeof s === 'string' ? at(s) : s, typeof e === 'string' ? at(e) : e, h, sub]);
function tags(t) {
  for (const [s, e, h, sub] of TAGS) if (t > s && t < e) {
    const k = eo((t - s) / .3) * (1 - smooth((t - e + .2) / .2));
    o.save(); o.translate((-330 + 370 * k) * S, 150 * S); o.rotate(-.04);
    o.font = `${44 * S}px "Archivo Black"`; const w = Math.max(300 * S, o.measureText(h).width + 60 * S);
    o.fillStyle = '#e3bd85'; o.strokeStyle = INK; o.lineWidth = 6 * S; o.beginPath(); o.moveTo(0, 0); o.lineTo(w, 6 * S); o.lineTo(w - 18 * S, 52 * S); o.lineTo(w + 2 * S, 104 * S); o.lineTo(2 * S, 108 * S); o.closePath(); o.fill(); o.stroke();
    o.fillStyle = INK; o.textAlign = 'left'; o.textBaseline = 'middle'; o.fillText(h, 20 * S, 38 * S); o.fillStyle = '#8e2a30'; o.font = `${25 * S}px "Archivo Black"`; o.fillText(sub || '', 20 * S, 82 * S); o.restore();
  }
}
// captions: one or two words, 70% down; meta.hot words in gold
const CHUNKS = (() => { const list = []; for (let i = 0; i < Wd.length; i++) { let text = Wd[i].w; const n = Wd[i + 1]; if (n && !/[,.?!;:]$/.test(text) && n.start - Wd[i].end < .25 && (text + n.w).length <= 10) { text += ' ' + n.w; i++; } list.push([text, Wd[i - (text.includes(' ') ? 1 : 0)].start, Wd[i].end]); } return list; })();
const HOT = meta.hot || /^$/;
// captions: meta.captions = 'pop' (one or two words, the default) | 'karaoke' (a short line, the spoken word lit) |
// 'typewriter' (typed letters on a strip) | 'hand' (handwritten, a marker under the hot words) | 'comic' (bouncy cartoon type)
const HOTC = meta.hotColor || '#f5c400';
// the hot words give the cast a beat to move on (world.js uses it for a small hop on every key word)
const BEATS = Wd.filter(w => HOT.test(w.w)).map(w => w.start); ctx.autoAct = meta.autoAct !== false;
ctx.beat = meta.beat === false ? null : t => { let b = 0; for (const s0 of BEATS) { const u = t - s0; if (u > -.02 && u < .3) b = Math.max(b, Math.sin(clamp((u + .02) / .32) * Math.PI)); } return b; };
const LINES = (() => { const out = []; let cur = []; Wd.forEach((w, i) => { cur.push(w); const n = Wd[i + 1]; if (cur.length >= 4 || /[.!?]$/.test(w.w) || !n || n.start - w.end > .3) { out.push(cur); cur = []; } }); return out; })();
function fitFont(fam, size, text, maxW, weight = '') { let fs = size; o.font = `${weight}${fs * S}px ${fam}`; while (o.measureText(text).width > maxW && fs > 12) o.font = `${weight}${(fs -= 3) * S}px ${fam}`; return fs; }
// (2) captions dodge faces: for each caption chunk, if a face sits in the caption band, move it to a clear band
const CAPCACHE = new Map();
function capY(t) { let j = CHUNKS.length - 1; while (j > 0 && CHUNKS[j][1] > t) j--; if (CAPCACHE.has(j)) return CAPCACHE.get(j);
  const tc = CHUNKS[j][1] + .08; let i = SEG.length - 1; while (i > 0 && SEG[i].t > tc) i--; let y = CAPY;
  if (meta.capDodge !== false && !SEG[i].graphic && !SEG[i].split) { const set = setOf(i), q = pose(i, tc);
    camera.position.copy(q.p); camera.fov = q.fov; camera.updateProjectionMatrix(); camera.lookAt(q.l); set.update(tc, camera, ctx);
    const faces = []; for (const p of set.people || []) { if (!p.mesh.visible) continue; const hh = p.mesh.geometry.parameters.height, c = p.mesh.position.clone().add(V(0, hh * (1180 - 444) / 1240, 0)), top = c.clone().add(V(0, hh * 184 / 1240, 0));
      const pc = c.clone().project(camera), pt = top.clone().project(camera); if (pc.z > 1) continue; const fx = (pc.x + 1) / 2, fy = (1 - pc.y) / 2, r = Math.abs((1 - pt.y) / 2 - fy); if (r > .03 && fx > -.1 && fx < 1.1) faces.push([fx, fy, r]); }
    const free = cy => !faces.some(([fx, fy, r]) => Math.abs(fx - .5) < .42 + r * .5 && Math.abs(fy - cy) < r * .7 + .035);
    y = [CAPY, Math.min(.83, CAPY + .1), CAPY - .16, .86].find(free) ?? CAPY; }
  CAPCACHE.set(j, y); return y; }
function caption(t) {
  const style = meta.captions || 'pop';
  if (style === 'karaoke') {
    const L = LINES.find(l => t >= l[0].start - .08 && t < l[l.length - 1].end + .3); if (!L) return;
    const text = L.map(w => w.w).join(' '), fs = fitFont('"Archivo Black"', 46, text, Wn * .86);
    o.save(); o.textBaseline = 'middle'; o.lineJoin = 'round'; const total = o.measureText(text).width, sp = o.measureText(' ').width; let x = Wn / 2 - total / 2;
    for (const w of L) { const ww = o.measureText(w.w).width, on = t >= w.start, cur = on && t < w.end + .05, k = cur ? eo((t - w.start) / .1) : 0;
      o.save(); o.translate(x + ww / 2, H * capY(t) - k * 8 * S); o.scale(1 + k * .1, 1 + k * .1); o.textAlign = 'center'; o.strokeStyle = INK; o.lineWidth = 10 * S; o.strokeText(w.w, 0, 0); o.fillStyle = cur ? HOTC : on ? '#fdf6e8' : 'rgba(253,246,232,.55)'; o.fillText(w.w, 0, 0); o.restore(); x += ww + sp; }
    o.restore(); return;
  }
  let j = CHUNKS.length - 1; while (j > 0 && CHUNKS[j][1] > t) j--;
  const [text, s, e] = CHUNKS[j]; if (t < s - .05 || (t > e + .6 && j === CHUNKS.length - 1)) return;
  const hot = HOT.test(text), k = .86 + .14 * eo((t - s + 1 / FPS) / .12);
  o.save(); o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round';
  if (style === 'typewriter') {
    const fs = fitFont('"Special Elite"', 54, text, Wn * .8), n = Math.max(1, Math.ceil(text.length * Math.min(1, (t - s) / Math.max(.15, (e - s) * .8)))), shown = text.slice(0, n), w = o.measureText(text).width;
    o.fillStyle = 'rgba(244,236,214,.94)'; o.strokeStyle = INK; o.lineWidth = 5 * S; o.beginPath(); o.roundRect(Wn / 2 - w / 2 - 24 * S, H * capY(t) - fs * S * .75, w + 48 * S, fs * S * 1.5, 8 * S); o.fill(); o.stroke();
    o.textAlign = 'left'; o.fillStyle = hot ? '#8e2a30' : INK; o.fillText(shown + ((t * 3 | 0) % 2 ? '▌' : ''), Wn / 2 - w / 2, H * capY(t) + 2 * S);
  } else if (style === 'hand') {
    const fs = fitFont('"Caveat"', 78, text, Wn * .84, '700 '); o.translate(Wn / 2, H * capY(t)); o.rotate(-.03 + Math.sin(j) * .02); o.scale(k, k);
    if (hot) { const w = o.measureText(text).width; o.fillStyle = HOTC; o.globalAlpha = .85; o.beginPath(); o.moveTo(-w / 2 - 10 * S, 16 * S); o.lineTo(w / 2 + 12 * S, 10 * S); o.lineTo(w / 2 + 8 * S, 30 * S); o.lineTo(-w / 2 - 14 * S, 34 * S); o.fill(); o.globalAlpha = 1; }
    o.strokeStyle = INK; o.lineWidth = 9 * S; o.strokeText(text, 0, 0); o.fillStyle = '#fff'; o.fillText(text, 0, 0);
  } else {
    const comic = style === 'comic', fam = comic ? '"Luckiest"' : '"Archivo Black"', fs = fitFont(fam, comic ? 64 : 52, comic ? text.toUpperCase() : text, Wn * .84);
    o.translate(Wn / 2, H * capY(t));
    if (hot) { const u = t - s, kb = 1 + .22 * Math.exp(-Math.max(0, u - .06) / .09) * Math.min(1, u / .06); o.scale(kb, kb); o.rotate(Math.sin(j * 2.3) * .05);   // hot words: a bigger pop, a tilt and a burst behind
      if (u >= 0 && u < .35) { const w = o.measureText(comic ? text.toUpperCase() : text).width, a0 = 1 - u / .35; o.save(); o.strokeStyle = HOTC; o.lineCap = 'round'; o.lineWidth = 7 * S; o.globalAlpha = a0;
        for (let n = 0; n < 10; n++) { const ang = n / 10 * TAU + j, r0 = (w / 2 + 14 * S) * (1 + u * 1.2), r1 = r0 + (26 + (n % 2) * 18) * S; o.beginPath(); o.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 * .55); o.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1 * .55); o.stroke(); } o.restore(); } }
    o.scale(k, k); if (comic) o.rotate(Math.sin(j * 1.7) * .04);
    { // a soft dark band behind the words: captions stay readable over busy carpets, crowds and cobbles (Dec 2026)
      const tw = o.measureText(comic ? text.toUpperCase() : text).width, bw = tw * .75 + 70 * S, bh = fs * S * 1.15, gb = o.createRadialGradient(0, 0, bh * .2, 0, 0, bw);
      gb.addColorStop(0, `rgba(12,8,6,${meta.capBand ?? .42})`); gb.addColorStop(1, 'rgba(12,8,6,0)'); o.save(); o.scale(1, bh / bw); o.fillStyle = gb; o.fillRect(-bw, -bw, bw * 2, bw * 2); o.restore(); }
    o.shadowColor = 'rgba(0,0,0,.45)'; o.shadowOffsetY = 5 * S; o.shadowBlur = 6 * S;
    o.strokeStyle = INK; o.lineWidth = (comic ? 14 : 11) * S; o.strokeText(comic ? text.toUpperCase() : text, 0, 0); o.shadowColor = 'transparent';
    o.fillStyle = hot ? HOTC : comic ? '#fff4c8' : '#fdf6e8'; o.fillText(comic ? text.toUpperCase() : text, 0, 0);
  }
  o.restore();
}
// the brand: the channel logo as a round badge top right (meta.watermark), an optional progress bar (meta.progress),
// a series badge (meta.series: 'MYTH VS FACT') and a part badge (meta.part: 1) for the first seconds, and a follow prompt (meta.follow: [when, …])
// source credits: meta.sources = [[when, 'Library of Congress', seconds = 2.5], …] — small, bottom left, above the captions' safe zone
const SRC = (meta.sources || []).map(([w, txt, d = 2.5]) => [typeof w === 'string' ? at(w) : w, txt, d]);
function sources(t) { for (const [a, txt, d] of SRC) { const u = t - a; if (u < 0 || u > d) continue; const k = clamp(u / .2) * (1 - clamp((u - d + .3) / .3));
  o.save(); o.globalAlpha = k * .9; o.font = `${20 * S}px "Archivo Black"`; o.textAlign = 'left'; o.textBaseline = 'middle'; const s = 'SOURCE: ' + txt.toUpperCase(), w = o.measureText(s).width;
  o.fillStyle = 'rgba(23,17,15,.7)'; o.beginPath(); o.roundRect(26 * S, H * .8, w + 24 * S, 36 * S, 8 * S); o.fill(); o.fillStyle = '#fdf6e8'; o.fillText(s, 38 * S, H * .8 + 18 * S); o.restore(); } }
function brand(t, onlyLogo = false) {
  if (meta.watermark !== false && LOGO) { const r = 46 * S, x = Wn - 74 * S, y = 110 * S + Math.sin(t * 2.2) * 2 * S; o.save(); o.globalAlpha = .92; o.fillStyle = INK; o.beginPath(); o.arc(x, y, r + 6 * S, 0, TAU); o.fill(); o.beginPath(); o.arc(x, y, r, 0, TAU); o.clip(); o.drawImage(LOGO, x - r, y - r, r * 2, r * 2); o.restore(); }
  if (onlyLogo) return;
  if (meta.progress) { const y = H - 22 * S, x0 = 30 * S, x1 = Wn - 30 * S, k = clamp(t / T); o.save(); o.lineCap = 'round'; o.strokeStyle = 'rgba(0,0,0,.45)'; o.lineWidth = 12 * S; o.beginPath(); o.moveTo(x0, y); o.lineTo(x1, y); o.stroke(); o.strokeStyle = HOTC; o.lineWidth = 7 * S; o.beginPath(); o.moveTo(x0, y); o.lineTo(x0 + (x1 - x0) * k, y); o.stroke(); o.restore(); }
  const badge = (txt, y, col, u) => { const k = eo(u / .3); o.save(); o.translate(-260 * S * (1 - k) + 30 * S, y); o.font = `${30 * S}px "Archivo Black"`; const w = o.measureText(txt).width + 34 * S; o.fillStyle = col; o.strokeStyle = INK; o.lineWidth = 5 * S; o.beginPath(); o.roundRect(0, 0, w, 52 * S, 12 * S); o.fill(); o.stroke(); o.fillStyle = INK; o.textAlign = 'left'; o.textBaseline = 'middle'; o.fillText(txt, 17 * S, 27 * S); o.restore(); };
  const early = t < 2.6 ? Math.min(t, 2.6 - t + .3) : -1;
  if (meta.series && t < 2.6) badge(meta.series, 70 * S, HOTC, t);
  if (meta.part && (t < 2.6 || t > T - 1.6)) badge('PART ' + meta.part, (meta.series ? 132 : 70) * S, '#fdf6e8', t < 2.6 ? t : t - (T - 1.6));
  for (const w of [].concat(meta.follow || [])) { const a = typeof w === 'string' ? at(w) : w, u = t - a; if (u < 0 || u > 1.8) continue;
    const k = eo(u / .25) * (1 - smooth((u - 1.5) / .3)), tap = u > .6 && u < .9; o.save(); o.translate(Wn / 2, H * .56); o.scale(k * (tap ? .93 : 1), k * (tap ? .93 : 1));
    o.fillStyle = tap ? '#8e1a20' : '#d0202c'; o.strokeStyle = INK; o.lineWidth = 7 * S; o.beginPath(); o.roundRect(-170 * S, -46 * S, 340 * S, 92 * S, 46 * S); o.fill(); o.stroke();
    o.fillStyle = '#fff'; o.font = `${44 * S}px "Archivo Black"`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(u > .9 ? 'FOLLOWING ✓' : 'FOLLOW', 0, 3 * S);
    const hx = 120 * S, hy = 70 * S - (u < .6 ? (1 - u / .6) * 120 * S : tap ? -6 * S : 0); o.fillStyle = '#f8efe4'; o.lineWidth = 6 * S; o.beginPath(); o.roundRect(hx - 22 * S, hy - 10 * S, 44 * S, 70 * S, 18 * S); o.fill(); o.stroke(); o.beginPath(); o.roundRect(hx - 10 * S, hy - 52 * S, 22 * S, 54 * S, 11 * S); o.fill(); o.stroke(); o.restore(); }
}
// a thumbnail: the frame without captions, big outlined words, the host's shocked face and the logo
window.thumb = (n, text) => { const t = n / FPS, set = composite(t); finish(t, set);
  { const sc = 1.25 * S; o.save(); o.translate(Wn * .72 - 384 * sc, H * .66 - 514 * sc); o.scale(sc, sc); o.shadowColor = 'rgba(0,0,0,.5)'; o.shadowBlur = 40; drawPerson(o, 'host', { expr: 'shock', arm: 'point', t: 0 }); o.restore(); }
  if (text) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).trim().length > 10 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) lines.push(cur);
    lines.forEach((l, i) => { o.save(); o.translate(Wn / 2, H * .17 + i * 150 * S); o.rotate(-.04); const fs = fitFont('"Archivo Black"', 120, l, Wn * .9); o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.strokeStyle = INK; o.lineWidth = 26 * S; o.strokeText(l, 0, 0); o.fillStyle = i === lines.length - 1 ? HOTC : '#fff'; o.fillText(l, 0, 0); o.restore(); }); }
  brand(0, true); return out.toDataURL('image/jpeg', .92); };
// the host narrating from the edge of the frame: meta.narrator = [[from, to, 'left'|'right'|'bottom', expr, arm, hold], …]
// (from / to = seconds or a spoken word). He slides in, talks in sync with the voice, and slides out.
const NARR = (meta.narrator || []).map(([a, b, side = 'right', expr = 'deadpan', arm = 'point', hold]) => [typeof a === 'string' ? at(a) : a, typeof b === 'string' ? at(b) : b, side, expr, arm, hold]);
function narrator(t) {
  for (const [a, b, side, expr, arm, hold] of NARR) { if (t < a - .05 || t > b + .3) continue;
    const k = eo(clamp((t - a) / .3)) * (1 - smooth(clamp((t - b) / .3))), sc = .78 * S, w = 768 * sc, h = 1240 * sc;
    o.save();
    if (side === 'bottom') o.translate(Wn / 2 - 384 * sc, H - (h * .5) * k + h * .02);
    else { const cxs = side === 'left' ? Wn * .15 - Wn * .5 * (1 - k) : Wn * .85 + Wn * .5 * (1 - k); o.translate(cxs - 384 * sc, H * .44 - 444 * sc); if (side === 'left') { o.translate(w, 0); o.scale(-1, 1); } }
    o.rotate((side === 'left' ? -1 : 1) * .06 * (1 - k)); o.scale(sc, sc); o.translate(0, 70);
    o.shadowColor = 'rgba(0,0,0,.35)'; o.shadowBlur = 30 * S;
    drawPerson(o, 'host', { t, expr, arm, hold, talk: talk(t), viseme: viseme(t), blink: ((t + .4) % 2.3) < .11 ? 1 : 0 });
    o.restore(); }
}
window.TOTAL = Math.round(T * FPS); window.FPS = FPS;
window.camAt = t => { let i = SEG.length - 1; while (SEG[i].t > t) i--; render3d(i, t); return { i, shotT: SEG[i].t, set: SEG[i].set, auto: SEG[i].auto, p: camera.position.toArray().map(v => +v.toFixed(2)), fov: camera.fov }; };   // debugging: where the camera is
const SFX = (S0.sfx ? S0.sfx(story) : []).map(([w, ...r]) => [typeof w === 'string' ? at(w) : w, ...r]);
const MUS = { ...(S0.music || {}), hits: ((S0.music || {}).hits || []).map(w => typeof w === 'string' ? at(w) : w) };
if (meta.dropouts !== false) MUS.drops = [...(REH ? [REH[0] - .5] : []), ...(POPS.length ? [POPS[0][0] - .5] : []), ...(WAIT ? [WAIT[1] - .5] : [])].filter(x => x > .5);
// freeze frames with a name card: meta.freeze = [[when, 'NAME', 'who they were', seconds = 1.1], …]
const FREEZE = (meta.freeze || []).map(([w, name, sub, d = 1.1]) => [typeof w === 'string' ? at(w) : w, name, sub, d]);
// visual metaphors over the picture: meta.fx = [[when, 'money' | 'confetti' | 'stamp:TEXT' | 'bulb' | 'punch' | 'shake' | 'hearts' | 'sparkle', seconds], …]
const FXL = (meta.fx || []).map(([w, kind, d = 1.6]) => { const t0 = typeof w === 'string' ? at(w) : w;
  if (meta.fxSpill) return [t0, kind, d];   // meta.fxSpill: true lets effects run across cuts
  const j = SEG.findIndex((s, k) => k > 0 && s.t > t0 + .05 && (s.set !== SEG[k - 1].set || s.graphic || SEG[k - 1].graphic || s.split || (s.tr && s.tr[0] === 'scroll')));
  if (j < 0) return [t0, kind, d]; const edge = SEG[j].t - (SEG[j].tr ? (SEG[j].tr[1] || .3) / 2 : 0) - .03; return [t0, kind, Math.max(.3, Math.min(d, edge - t0))]; });
for (const [t0] of FREEZE) SFX.push([t0, 'scratch', .9]);
for (const w of [].concat(meta.follow || [])) { const a = typeof w === 'string' ? at(w) : w; SFX.push([a, 'pop', .8], [a + .62, 'tick', 1], [a + .9, 'ding', .6]); }
if (meta.autoHits !== false) { let last = -9; const near = t => SFX.some(x => Math.abs(x[0] - t) < .3);
  const marks = [...SEG.slice(1).filter(s => s.graphic || s.split || (s.tr && ['scroll', 'zoom', 'flash'].includes(s.tr[0]))).map(s => s.t), ...(REH ? [REH[0]] : []), ...POPS.map(p => p[0])].sort((a, b) => a - b);
  for (const m of marks) { if (m - last < 3.5 || m < .8) continue; last = m; if (!near(m - .8)) SFX.push([m - .8, 'riser', .45, .8]); if (!near(m)) SFX.push([m, 'impact', .5]); } }
if (AV) { const near = (t, d = .35) => SFX.some(x => Math.abs(x[0] - t) < d);
  if (HOOKTXT && !near(.05)) SFX.push([.03, 'slideup', .5]);   // the hook card zips in
  if (REH && !near(REH[0] - .05, .2)) SFX.push([REH[0] - .02, 'bonk', .45]);   // the twist lands with a cartoon bonk
  for (const a of window.AUTOCASH || []) SFX.push([a + .12, 'cash', .45]);
  for (const [a] of POPS) if (!near(a + .05, .2)) SFX.push([a + .04, 'squeak', .35]);
  const last = Wd.findIndex((w, k) => k > 0 && /[.!?]["']?$/.test(Wd[k - 1].w) && w.start > T - 4.5); if (last > 0 && !near(Wd[last].start)) SFX.push([Wd[last].start, 'tada', .4]); }
for (const [t0, kind] of FXL) { const k = kind.split(':')[0]; SFX.push([t0, { money: 'coins', confetti: 'cheer', stamp: 'stamp', bulb: 'ding', punch: 'hit', shake: 'thud', hearts: 'sparkle', sparkle: 'sparkle', boom: 'impact', sticker: 'pop', speed: 'whoosh', zoom: 'whoosh' }[k] || 'pop', .8]); }
const VFX = (meta.voiceFx || []).map(([a, b, k]) => [typeof a === 'string' ? at(a) : a, typeof b === 'string' ? Wd.find(w => w.start >= at(b) - .01).end : b, k]);
window.META = { title: meta.title, hook: meta.hook, hookB: meta.hookB, thumbAt: meta.thumbAt, thumbText: meta.thumbText, question: meta.question, description: meta.description, sources: (meta.sources || []).map(x => x[1]), brandKit: meta.brandKit || '' };
window.AUDIO = { voiceFx: VFX, T, cuts: SEG.slice(1).map(s => [s.t, s.tr ? s.tr[0] : 'move']), loop: LOOPAT, sfx: SFX, music: MUS, amb: SEG.map((s, i) => [s.t, setOf(i).amb, setOf(i).reverb || null]) };
const [frzC, frz] = mk(Wn, H);
function freezeLook(t) {
  const f = FREEZE.find(([a, , , d]) => t >= a && t < a + d); if (!f) return false;
  const [a, name, sub, d] = f, u = t - a; frz.drawImage(out, 0, 0); o.save(); o.filter = 'grayscale(.75) contrast(1.15)'; o.drawImage(frzC, 0, 0); o.restore();
  const k = eo(u / .25) * (1 - smooth((u - d + .2) / .2)); o.save(); o.translate(Wn * .08 - (1 - k) * Wn, H * .2); o.rotate(-.03);
  o.font = `${70 * S}px "Archivo Black"`; const w = Math.max(o.measureText(name).width, 200 * S) + 80 * S;
  o.fillStyle = '#ffd257'; o.strokeStyle = INK; o.lineWidth = 8 * S; o.beginPath(); o.roundRect(0, 0, w, sub ? 170 * S : 120 * S, 20 * S); o.fill(); o.stroke();
  o.fillStyle = INK; o.textAlign = 'left'; o.textBaseline = 'middle'; o.fillText(name, 40 * S, 62 * S); if (sub) { o.font = `${30 * S}px "Archivo Black"`; o.fillStyle = '#8e2a30'; o.fillText(sub, 40 * S, 128 * S); }
  o.restore(); return true;
}
const PULSE = meta.pulse ?? .022, PUNCH = meta.master ? Math.min(meta.punch ?? .09, .04) : meta.punch ?? .09, SPEEDFX = meta.master ? 0 : meta.speedLines ?? 1;   // master: smooth moves, no speed lines
const [spdC, spd] = mk(Wn, H);
function speedFx(t) {
  if (!SPEEDFX) return; let i = SEG.length - 1; while (SEG[i].t > t) i--; const s = SEG[i]; if (s.graphic || s.split) return;
  const p0 = pose(i, Math.max(s.t, t - .5 / FPS)), p1 = pose(i, t + .5 / FPS), v = p0.p.distanceTo(p1.p) + p0.l.distanceTo(p1.l) * .5 + Math.abs(p1.fov - p0.fov) * .02;
  const crash = (/crash|fpv/.test(s.kind || '') && t < s.t + .35) || (s.fast && t < s.t + s.fast + .1), amt = clamp((v - .14) * 5) * SPEEDFX + (crash ? .6 : 0); if (amt < .05) return;
  spd.drawImage(out, 0, 0); for (let n = 1; n <= 3; n++) { const z = 1 + n * .025 * amt; o.globalAlpha = .05 * amt; o.drawImage(spdC, Wn / 2 - Wn * z / 2, H / 2 - H * z / 2, Wn * z, H * z); } o.globalAlpha = 1;
  { // keep the middle sharp: the subject stays readable, only the edges streak (Dec 2026 quality pass)
    if (!speedFx.m) { const c = document.createElement('canvas'); c.width = Wn; c.height = H; speedFx.m = c; }
    const m = speedFx.m.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, Wn, H); m.drawImage(spdC, 0, 0);
    const r = m.createRadialGradient(Wn / 2, H * .45, 0, Wn / 2, H * .45, H * .36); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.55, 'rgba(0,0,0,.9)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    m.globalCompositeOperation = 'destination-in'; m.fillStyle = r; m.fillRect(0, 0, Wn, H); m.globalCompositeOperation = 'source-over'; o.drawImage(speedFx.m, 0, 0); }
  o.save(); o.translate(Wn / 2, H * .45); o.globalAlpha = Math.min(.85, amt); const seed = Math.floor(t * FPS / 2);
  for (let n = 0; n < 46; n++) { const a = n / 46 * TAU + Math.sin(seed * 7.1 + n * 3.3) * .06, r0 = H * (.4 + .12 * ((Math.sin(seed * 3.7 + n * 1.9) + 1) / 2)), w = (4 + (n % 3) * 4) * S;
    o.fillStyle = n % 4 ? 'rgba(255,255,255,.9)' : 'rgba(23,17,15,.8)'; o.beginPath(); o.moveTo(Math.cos(a - .012) * H, Math.sin(a - .012) * H); o.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); o.lineTo(Math.cos(a + .012) * H, Math.sin(a + .012) * H); o.closePath(); o.fill(); }
  o.restore();
}
function fxOver(t) {
  let dx = 0, dy = 0, z = 1;
  if (PULSE) { let j = CHUNKS.length - 1; while (j > 0 && CHUNKS[j][1] > t) j--; const u = t - CHUNKS[j][1]; if (u >= 0 && u < .4) { const hot = meta.hot && meta.hot.test(CHUNKS[j][0]); z *= 1 + PULSE * (hot ? 1.4 : 1) * Math.exp(-u / .11) + (hot ? PUNCH * Math.min(1, u / .05) * Math.exp(-Math.max(0, u - .05) / .14) : 0); } }
  for (const [a, kind, d] of FXL) { const u = t - a; if (u < 0 || u > d) continue; const [sx, sy] = FX_SHAKE(kind, u); dx += sx * S; dy += sy * S; z *= FX_PUNCH(kind, u); }
  { let i = SEG.length - 1; while (i > 0 && SEG[i].t > t) i--; const u = t - SEG[i].t; if (i > 0 && !SEG[i].tr && meta.cutPunch !== false && !meta.master && u >= 0 && u < .2) z *= 1 + .045 * Math.exp(-u / .06); }   // every hard cut lands with a small punch in
  if (REH) { const u = t - REH[0]; if (u >= 0 && u < .6) z *= 1 + .14 * Math.min(1, u / .06) * Math.exp(-Math.max(0, u - .06) / .2); }
  if (dx || dy || z !== 1) { frz.drawImage(out, 0, 0); o.save(); o.translate(Wn / 2 + dx, H / 2 + dy); o.scale(z, z); o.drawImage(frzC, -Wn / 2, -H / 2); o.restore(); }
  for (const [a, kind, d] of FXL) { const u = t - a; if (u >= 0 && u <= d && !['shake', 'punch', 'zoom'].includes(kind)) { let j = SEG.length - 1; while (j > 0 && SEG[j].t > t) j--; overlayFx(o, Wn, H, kind, u, S, !!(SEG[j].graphic || SEG[j].split)); } }
}
window.frame = (n, q = .93) => { const t0 = n / FPS, t = coldAt(t0); window._t0 = t0; const fz = FREEZE.find(([a, , , d]) => t >= a && t < a + d); const set = composite(fz ? fz[0] : t); if (!fz) speedFx(t); finish(fz ? fz[0] : t, set); freezeLook(t); lightFx(t); foreground(t); fxOver(t); tags(t); hookCard(t); rehook(t); pops(t); waitFor(t); rewindFx(window._t0 ?? t); if (S0.overlay) S0.overlay(o, t, { W: Wn, H, S, INK, at, eo, smooth, clamp }); narrator(t); brand(t); sources(t); caption(t); return out.toDataURL('image/jpeg', q); };
// ---- automatic check of one frame: faces cut by the frame edge, captions over faces, dark frames ----
window.check = n => {
  const t = n / FPS, issues = [];
  { // captions over busy detail: how much the picture changes inside the caption box (before the caption is drawn)
    const set0 = composite(t); finish(t, set0); const bw = Math.round(Wn * .7), bh = Math.round(80 * S), id = o.getImageData(Math.round(Wn * .15), Math.round(H * CAPY - bh / 2), bw, bh).data; let m = 0, m2 = 0, c = 0;
    for (let k = 0; k < id.length; k += 16) { const v = .3 * id[k] + .59 * id[k + 1] + .11 * id[k + 2]; m += v; m2 += v * v; c++; } const sd = Math.sqrt(Math.max(0, m2 / c - (m / c) ** 2));
    if (sd > 80) issues.push(`busy picture behind the caption (contrast ${sd.toFixed(0)}) — move the camera or the action, or use captions: 'typewriter'`); }
  window.frame(n);
  let i = SEG.length - 1; while (SEG[i].t > t) i--;
  const inTrans = t >= LOOPAT - LOOP[1] / 2 || SEG.some(s => s.tr && Math.abs(t - s.t) < s.tr[1] / 2) || (SEG[i].fast && t < SEG[i].t + SEG[i].fast);
  if (!inTrans && !SEG[i].graphic && !SEG[i].split) {   // split screens crop each half, so the face test doesn't apply
    render3d(i, t);
    const capText = (() => { let j = CHUNKS.length - 1; while (j > 0 && CHUNKS[j][1] > t) j--; return t >= CHUNKS[j][1] - .05 ? CHUNKS[j][0] : ''; })();
    o.font = `${52 * S}px "Archivo Black"`; const cw = Math.min(Wn * .84, o.measureText(capText).width) / 2, cap = [Wn / 2 - cw, H * capY(t) - 34 * S, Wn / 2 + cw, H * capY(t) + 34 * S];
    for (const p of setOf(i).people) { if (!p.mesh.visible) continue;
      const hh = p.mesh.geometry.parameters.height, c = p.mesh.position.clone().add(V(0, hh * (1180 - 444) / 1240, 0)), top = c.clone().add(V(0, hh * 184 / 1240, 0));
      const pc = c.clone().project(camera), pt = top.clone().project(camera); if (pc.z > 1) continue;
      const x = (pc.x + 1) / 2 * Wn, y = (1 - pc.y) / 2 * H, r = Math.abs(((1 - pt.y) / 2 * H) - y);
      if (x + r < 0 || x - r > Wn || y + r < 0 || y - r > H) continue;
      const out = Math.max(0, -(x - r), x + r - Wn, -(y - r), y + r - H) / (2 * r);
      if (y - r < H * .035 && y + r > 0 && r < H * .3 && out <= .12) issues.push(`no head room: the top of ${typeof p.who === 'string' ? p.who : 'a character'}'s head touches the top of the frame`);
      if (out > .12 && out < .7 && r < H * .5) issues.push(`face of ${typeof p.who === 'string' ? p.who : 'a character'} is cut by the frame edge (${Math.round(out * 100)}% outside)`);
      if (capText && x + r * .8 > cap[0] && x - r * .8 < cap[2] && y + r * .6 > cap[1] && y - r * .6 < cap[3] && r > 40 * S) issues.push(`caption "${capText}" sits on the face of ${typeof p.who === 'string' ? p.who : 'a character'}`);
    }
  }
  sm.drawImage(out, 0, 0, small.width, small.height); const d = sm.getImageData(0, 0, small.width, small.height).data; let lum = 0; for (let k = 0; k < d.length; k += 4) lum += .3 * d[k] + .59 * d[k + 1] + .11 * d[k + 2];
  lum /= d.length / 4; if (lum < 38) issues.push(`very dark frame (brightness ${lum.toFixed(0)} of 255)`);
  return issues;
};
// shot by shot: how big the subject is (wide / medium / close), repeated sizes and angles, and shots that hold still too long
window.shotReport = () => {
  const rows = [], notes = [];
  SEG.forEach((s, i) => { const end = i + 1 < SEG.length ? SEG[i + 1].t : T, mid = (s.t + end) / 2, len = end - s.t;
    if (s.graphic) { rows.push({ i, t: s.t, len, size: 'graphic', yaw: null, moving: true }); return; }   // graphics push in and drift
    if (!s.graphic && !s.split) { const b = blockedBy(setOf(i), pose(i, mid), mid); if (b) notes.push(`${s.t.toFixed(1)} s: the view is blocked by ${b} — move the camera or the prop`); }
    render3d(i, mid); let big = 0; for (const p of setOf(i).people) { if (!p.mesh.visible) continue; const hh = p.mesh.geometry.parameters.height, c = p.mesh.position.clone().add(V(0, hh * .6, 0)), top = c.clone().add(V(0, hh * .15, 0)), pc = c.clone().project(camera), pt = top.project(camera); if (pc.z > 1 || Math.abs(pc.x) > 1.2) continue; big = Math.max(big, Math.abs(pt.y - pc.y) / 2); }
    const size = big > .12 ? 'close' : big > .045 ? 'medium' : 'wide', d = pose(i, mid), yaw = Math.round(Math.atan2(d.p.x - d.l.x, d.p.z - d.l.z) * 180 / Math.PI);
    const moving = s.path || s.A.p.distanceTo(s.B.p) + s.A.l.distanceTo(s.B.l) > .4 || Math.abs(s.A.fov - s.B.fov) > 3;
    rows.push({ i, t: s.t, len, size, yaw, set: s.set, moving, auto: s.auto || "" }); });
  rows.forEach((r, k) => { const p = rows[k - 1], q = rows[k - 2];
    if (q && p && r.size !== 'graphic' && r.size === p.size && p.size === q.size) notes.push(`${r.t.toFixed(1)} s: three ${r.size} shots in a row — change the size (wide / medium / close)`);
    if (p && r.set === p.set && r.size === p.size && r.yaw !== null && p.yaw !== null && Math.abs(((r.yaw - p.yaw + 540) % 360) - 180) < 15) notes.push(`${r.t.toFixed(1)} s: the same angle as the shot before — move the camera at least 15°`);
    if (r.len > 2.5 && !r.moving) notes.push(`${r.t.toFixed(1)} s: a still camera for ${r.len.toFixed(1)} s — add a move or a cut`);
    if (r.len > 4) notes.push(`${r.t.toFixed(1)} s: a ${r.len.toFixed(1)} s shot — cut it in two`); });
  // (3) a face should fill the first frame (faces stop the scroll better than scenery)
  if (rows[0] && rows[0].size !== 'close' && !COLD) notes.push('0.0 s: no big face in the first frame — open on a close-up (or a cold open)');
  // (4) a surprise at least every 8 s: a new place, a graphic, a split screen, an effect, a pop, the re-hook, a light change, a freeze
  const ev = [0, ...SEG.slice(1).filter((s, k) => s.set !== SEG[k].set || s.graphic || s.split).map(s => s.t), ...FXL.map(f => f[0]), ...POPS.map(p => p[0]), ...(REH ? [REH[0]] : []), ...LIGHT.map(l => l[0]), ...FREEZE.map(f => f[0]), T].sort((a, b) => a - b);
  for (let k = 1; k < ev.length; k++) if (ev[k] - ev[k - 1] > 8) notes.push(`${ev[k - 1].toFixed(1)}–${ev[k].toFixed(1)} s: ${(ev[k] - ev[k - 1]).toFixed(1)} s with no surprise — add a pop, an effect, a light change or a new place`);
  return { rows, notes };
};
window.ready = true;
