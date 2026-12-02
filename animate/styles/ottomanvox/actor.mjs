// OTTOMAN VOX · CINEMA — the acting rig for the 2D cast in the 3D world.
//
// A character in a 2.5D shot is not a sticker: it breathes, shifts its weight,
// talks with real mouth shapes, blinks, gestures on the words it says, reacts,
// turns, walks across the set and pops in. All of it is driven by the voice's
// word timings, so a storyboard only says WHAT the character does and WHEN:
//
//   actors: [{ at: 'left', who: PHILIP, talk: true, perf: {
//     pose: 'hips',                                   // resting pose
//     mood: 'angry',                                  // face (brows, eyes, resting mouth)
//     gestures: [{ at: 'invade', pose: 'point', hold: 1.2 }, { at: 'kill', pose: 'fist', shake: 1 }],
//     react: [{ at: 'If', kind: 'jump' }],            // jump | pop | shake | nod | tremble | flinch | lean
//     walk: { to: 'center', at: 0.2, dur: 1.4 },      // walks there (legs, bob, faces the way it goes)
//     turn: [{ at: 'Sparta', face: -1 }],             // turns to the other side (a quick squash)
//     look: 0.3,                                      // head tilt -1..1
//     enter: 'pop',                                   // pop | drop | slide | fade — on its first frame
//     hold: ctx => …,                                 // a prop in the front hand (a scroll, a sword, a flask)
//   } }]
//
// Times: a number (seconds from the shot's start), a word ('invade' — prefix match,
// or a RegExp) resolved with S.at, or { word, delay }.
import { clamp, lerp, ease } from '../../lib/core.mjs';

// arm angles [upper, fore] for the kit figure: 0 = hanging down, π/2 = forward, π = up;
// armF = the arm on the viewer's side, armB = the far arm
export const POSES = {
  idle: { armF: [-0.1, 0.6], armB: [0.15, 0.25] },
  point: { armF: [1.5, -0.08], armB: [0.12, 0.3] },
  pointUp: { armF: [2.55, 0.08], armB: [0.1, 0.3] },
  pointBack: { armF: [-1.35, -0.1], armB: [0.2, 0.3] },
  raise: { armF: [2.85, 0.15], armB: [0.1, 0.35] },          // one arm up: "I declare…"
  fist: { armF: [2.5, 0.9], armB: [0.2, 0.5] },              // a raised fist (shake it)
  cheer: { armF: [2.7, 0.25], armB: [-2.6, -0.25] },
  shrug: { armF: [0.45, 1.55], armB: [-0.45, -1.55] },
  think: { armF: [0.42, 2.6], armB: [0.35, 1.5] },           // hand on the chin
  facepalm: { armF: [0.75, 2.62], armB: [0.1, 0.3] },
  fold: { armF: [0.42, 1.95], armB: [0.55, 1.75] },          // arms crossed
  hips: { armF: [0.65, -1.55], armB: [-0.65, 1.55] },        // hands on hips
  present: { armF: [1.05, 0.55], armB: [0.15, 0.3] },        // "behold" — palm out to the side
  halt: { armF: [1.35, 1.25], armB: [0.15, 0.3] },           // "stop!"
  wave: { armF: [2.45, 0.5], armB: [0.12, 0.3], wave: 1 },
  beg: { armF: [1.0, 1.1], armB: [-1.0, -1.1] },             // both hands out, pleading
  hold: { armF: [0.9, 1.0], armB: [0.7, 1.1] },              // holding something up to read
  write: { armF: [0.85, 0.75], armB: [0.4, 0.9] },
  bow: { armF: [0.3, 0.6], armB: [0.2, 0.5], lean: 0.2 },
  kneel: { armF: [0.9, 0.9], armB: [0.4, 0.8], kneel: true },
  cower: { armF: [2.2, 1.6], armB: [-2.2, -1.6], lean: 0.18 },
  march: { armF: [0.35, 0.2], armB: [-0.35, 0.2] },
  salute: { armF: [2.0, 2.0], armB: [0.12, 0.3] },
};
export const poseNames = Object.keys(POSES);

const lerpArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const mixPose = (a, b, k) => ({ armF: lerpArm(a.armF, b.armF, k), armB: lerpArm(a.armB, b.armB, k), lean: lerp(a.lean || 0, b.lean || 0, k), wave: lerp(a.wave || 0, b.wave || 0, k), kneel: k > 0.5 ? b.kneel : a.kneel });
const poseOf = p => (typeof p === 'string' ? POSES[p] || POSES.idle : { ...POSES.idle, ...(p || {}) });

// letter → mouth shape (viseme); the mouth moves through the word's letters as it is spoken
const VIS = {
  a: { open: 0.95, wide: 0.35 }, h: { open: 0.7, wide: 0.3 },
  e: { open: 0.5, wide: 0.95 }, i: { open: 0.42, wide: 0.9 }, y: { open: 0.4, wide: 0.85 },
  o: { open: 0.78, round: 0.95 }, u: { open: 0.38, round: 1 }, w: { open: 0.3, round: 1 }, q: { open: 0.3, round: 0.9 },
  m: { open: 0 }, b: { open: 0 }, p: { open: 0 },
  f: { open: 0.16, wide: 0.7 }, v: { open: 0.16, wide: 0.7 },
  r: { open: 0.35, round: 0.5 }, l: { open: 0.45, wide: 0.4 },
};
const DEF_VIS = { open: 0.32, wide: 0.5 };
// the mouth shape at time t from the voice's words (null = not speaking)
export function viseme(words, t, gain = 1) {
  const w = words.find(x => t >= x.start - 0.02 && t < x.end + 0.03);
  if (!w) return { open: 0, wide: 0, round: 0 };
  const letters = w.w.toLowerCase().replace(/[^a-z]/g, '') || 'a';
  const p = clamp((t - w.start) / Math.max(0.08, w.end - w.start)) * letters.length;
  const i = Math.min(letters.length - 1, Math.floor(p)), fr = p - Math.floor(p);
  const A = VIS[letters[i]] || DEF_VIS, B = VIS[letters[Math.min(letters.length - 1, i + 1)]] || DEF_VIS;
  const k = ease.inOut(clamp((fr - 0.55) / 0.45)); // hold each shape, then slide into the next
  const v = { open: lerp(A.open, B.open, k), wide: lerp(A.wide || 0, B.wide || 0, k), round: lerp(A.round || 0, B.round || 0, k) };
  const edge = clamp((t - w.start + 0.02) / 0.05) * clamp((w.end + 0.03 - t) / 0.06); // close at the word's ends
  return { open: v.open * gain * edge, wide: v.wide, round: v.round };
}

// Resolve every timed thing in a perf to seconds from the shot start.
function T(S, at) {
  if (at == null) return 0;
  if (typeof at === 'number') return at;
  if (typeof at === 'object' && !(at instanceof RegExp)) return T(S, at.word) + (at.delay || 0);
  return S.at(at);
}

// The actor's state this frame. spot(name|xyz) → xyz. camRight: the camera's right vector
// (a walk to the screen's right faces right). Returns { pos, lift, face, fig: {kit figure options}, xf: { sx, sy, rot, alpha } }.
export function perform(S, a, spot, camRight = [1, 0, 0]) {
  const p = a.perf || {}, u = S.u, seed = a.seed ?? (a.i || 0) * 1.618;
  let pos = spot(a.at || 'center'); if (a.offset) pos = [pos[0] + a.offset[0], pos[1] + a.offset[1], pos[2] + a.offset[2]];
  let face = p.face ?? 1, walkPhase = null, lift = a.lift || 0;
  // walking: from the spot to `to` over [at, at + dur]; the legs swing, the body bobs
  if (p.walk) {
    const W = p.walk, t0 = T(S, W.at ?? 0), dur = W.dur ?? 1.4, to = spot(W.to), from = W.from ? spot(W.from) : pos;
    const k = clamp((u - t0) / dur), e = ease.inOut(k);
    pos = [lerp(from[0], to[0], e), lerp(from[1], to[1], e), lerp(from[2], to[2], e)];
    const dir = [to[0] - from[0], 0, to[2] - from[2]], side = dir[0] * camRight[0] + dir[2] * camRight[2];
    if (k > 0 && k < 1) { walkPhase = (u - t0) * (W.speed ?? 9); if (Math.abs(side) > 0.05) face = side > 0 ? 1 : -1; }
  }
  // turning: face flips through a squash (the cut-out turns over)
  let turnSquash = 1;
  for (const tr of p.turn || []) {
    const t0 = T(S, tr.at), k = clamp((u - t0) / 0.18);
    if (u >= t0) { face = k < 0.5 ? face : tr.face; turnSquash = Math.min(turnSquash, Math.abs(Math.cos(k * Math.PI))); }
  }
  // pose: the resting pose, then gestures on their words (in with a little overshoot, held, out)
  let pose = poseOf(p.pose || 'idle');
  let shake = 0;
  for (const g of p.gestures || []) {
    const t0 = T(S, g.at), hold = g.hold ?? 1.1, kin = clamp((u - t0) / 0.2), kout = clamp((u - t0 - hold) / 0.3);
    if (u < t0 || kout >= 1) continue;
    const w = ease.outBack(kin) * (1 - ease.inOut(kout));
    pose = mixPose(pose, poseOf(g.pose), clamp(w, 0, 1.12));
    if (g.shake) shake = Math.max(shake, g.shake * (1 - kout));
  }
  // life: breathing, a slow weight shift, a wave or a shaking fist
  const breathe = Math.sin(u * 2.1 + seed) * 0.03, sway = Math.sin(u * 0.7 + seed * 2) * 0.04;
  const armF = [...pose.armF], armB = [...pose.armB];
  armF[0] += breathe + (pose.wave ? Math.sin(u * 14) * 0.35 * pose.wave : 0) + (shake ? Math.sin(u * 30) * 0.12 * shake : 0);
  armB[0] -= breathe;
  // reactions
  let sx = 1, sy = 1, rot = (pose.lean || 0) + sway * 0.25, look = p.look ?? 0, bob = 0;
  for (const r of p.react || []) {
    const t0 = T(S, r.at), d = u - t0; if (d < 0 || d > 1.2) continue;
    const kind = r.kind || 'pop', amt = r.amt ?? 1;
    if (kind === 'jump') { const k = clamp(d / 0.5); lift += Math.sin(Math.PI * k) * 0.35 * amt; sy *= 1 + (k < 0.1 ? -0.12 : k > 0.9 ? -0.1 : 0.06) * amt; }
    else if (kind === 'pop') { const k = clamp(d / 0.35); const s = 1 + Math.sin(Math.PI * k) * 0.12 * amt * (1 - k); sx *= 1 / s; sy *= s; }
    else if (kind === 'shake') look += Math.sin(d * 28) * 0.5 * amt * (1 - clamp(d / 0.7));
    else if (kind === 'nod') look += Math.sin(d * 16) * 0.35 * amt * (1 - clamp(d / 0.8));
    else if (kind === 'tremble') { bob += Math.sin(d * 60) * 2 * amt * (1 - clamp(d / 1.2)); rot += Math.sin(d * 47) * 0.015 * amt; }
    else if (kind === 'flinch') { const k = clamp(d / 0.4); rot -= Math.sin(Math.PI * k) * 0.12 * amt; sy *= 1 - Math.sin(Math.PI * k) * 0.06; }
    else if (kind === 'lean') rot += ease.outBack(clamp(d / 0.3)) * 0.12 * amt;
  }
  // entrance on the first frames of the shot
  let alpha = 1;
  const en = p.enter, ek = clamp((u - T(S, p.enterAt ?? 0)) / 0.35);
  if (en === 'pop') { const s = ease.outBack(ek); sx *= s; sy *= s; }
  else if (en === 'drop') lift += (1 - ease.outBounce(ek)) * 2.2;
  else if (en === 'slide') pos = [pos[0] - (1 - ease.outCubic(ek)) * 1.5 * face, pos[1], pos[2]];
  else if (en === 'fade') alpha = ek;
  if (u < T(S, p.enterAt ?? 0) && en) alpha = 0;
  // the face: mood/emotion, gaze, blink and lip-sync
  const talking = a.talk && (typeof a.talk !== 'object' || (u >= T(S, a.talk.from ?? 0) && u <= T(S, a.talk.to ?? 1e9)));
  const fig = {
    armF, armB, look, gaze: p.gaze ?? 0, emotion: p.mood, kneel: pose.kneel,
    hold: p.hold ?? (p.pose && typeof p.pose === 'object' ? p.pose.hold : undefined), // a prop in the front hand: (ctx) => draw it
    walk: walkPhase, bob, face: face * turnSquash || 0.02,
    blink: a.blink === false ? 0 : S.blink(seed + 1),
    mouth: talking ? viseme(S.words, S.t, a.talk === true || typeof a.talk === 'object' ? 1 : a.talk) : null,
  };
  for (const k of Object.keys(fig)) if (fig[k] === undefined) delete fig[k];
  if (p.look == null && a.who && a.who.look != null) fig.look += a.who.look;
  return { pos, lift, face, fig, xf: { sx, sy, rot, alpha } };
}
