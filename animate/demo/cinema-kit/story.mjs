// OTTOMAN VOX · CINEMA 2 reel: every new tool of the 2.5D cinema style in one
// short — the acting rig, the camera director, the new sets, weather, lens and
// looks, 3D B-roll and the new transitions. Each scene's caption names what it
// shows; a small tag names the transition it came in with. Not a post: a
// catalogue to look at and copy from.
//   node demo/make-captions.mjs demo/cinema-kit && node render.mjs demo/cinema-kit
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

const D = 2.6;
export const LABELS = [
  'Acting: poses and gestures.', 'Faces: eight emotions.', 'Lip-sync on every word.', 'Walk, turn and react.', 'Name card.',
  'Camera: whip pan.', 'Camera: dolly zoom.', 'Camera: snap zoom.', 'Camera: arc, dutch angle.', 'Camera: fly-through.', 'Camera: handheld.', 'Camera: spline path.',
  'Set: the lab.', 'Set: the hospital ward.', 'Set: the operating theater.', 'Set: the Roman forum.', 'Set: the battlefield.', 'Set: the workshop.', 'Set: the city terrace.',
  'Weather: rain and lightning.', 'Weather: snow.', 'Weather: petals, fireflies.', 'Looks: noir, sepia, teal, blood.',
  '3D title plaque.', '3D bar chart.', '3D route map.', 'Lens flare and letterbox.',
];
// the transition each scene comes in with (shown as a tag on screen)
const TRANS = [null, 'whippan', 'zoomthrough', 'archiris', 'cloudwipe', 'inkwash', 'smoke', 'curtain', 'flare', 'whippan', 'dissolve', 'zoomthrough',
  'archiris', 'cloudwipe', 'curtain', 'inkwash', 'smoke', 'flare', 'whippan', 'dissolve', 'cloudwipe', 'archiris', 'flashcut', 'zoomthrough', 'inkwash', 'curtain', 'flare'];
export const meta = {
  title: 'Cinema 2 reel — OTTOMAN VOX', slug: 'cinema2-reel-ottomanvox', style: 'ottomanvox', layout: 'cinema',
  width: 1080, height: 1920, fps: 30, duration: LABELS.length * D + 0.4,
  voice: 'voice.mp3', seed: 23, captionChars: 26, brandKit: '', hookMontage: false, ambience: true,
  hook: { text: 'The cinema *kit*', until: 1.0 },
};

const SULTAN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'crown', beard: 'long', beardColor: '#3a2a20', mustache: true };
const VIZIER = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#efe6cf', sash: '#c9a227', hat: 'turban', hatColor: '#fbf3dc', beard: 'short', beardColor: '#2a1c12' };
const JANISSARY = { robe: '#2f5f8a', robeP: 'stripes', robePc: '#3d6b9a', inner: '#ecd57a', sash: '#c4371f', hat: 'furcap', beard: 'short', mustache: true };
const DOCTOR = { robe: '#f2ede0', robeP: null, inner: '#2a2a2a', sash: '#2a2a2a', hat: 'shorthair', hair: '#3a2a1a', beard: 'short', beardColor: '#3a2a1a', skin: '#e2b48a' };
const NURSE = { robe: '#3d6b9a', robeP: null, inner: '#f7eed6', sash: '#f7eed6', hat: 'bun', hair: '#5a3a1a', skin: '#e2b48a' };
const ROMAN = { robe: '#f2ede0', robeP: null, inner: '#efe6cf', sash: '#a8281c', hat: 'wreath', hair: '#3a2a1a', skin: '#d9a882' };
const SMITH = { robe: '#7a5a3a', robeP: 'stripes', robePc: '#8a6a4a', inner: '#e8dcc0', sash: '#2a1c12', hat: 'bandana', hatColor: '#a8281c', beard: 'short', skin: '#c99a6e' };
const CAST = [SULTAN, VIZIER, JANISSARY, DOCTOR, ROMAN];
const st = i => i * D;

// a small mono tag: the transition this scene came in with
function transTag(ctx, S, name) {
  if (!name) return;
  const k = clamp(S.u / 0.2) * (1 - clamp((S.u - 1.6) / 0.3)); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.font = '700 30px PlexMono'; const label = 'TRANSITION · ' + name.toUpperCase(), tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(20,12,6,0.82)'; ctx.fillRect(S.W / 2 - tw / 2 - 22, 238, tw + 44, 56);
  ctx.fillStyle = '#ffd43b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, S.W / 2, 267); ctx.restore();
}
const tag = (ctx, S, text, y = 330) => { // a cream label naming the thing on screen
  const k = clamp((S.u - 0.15) / 0.25); if (k <= 0) return;
  S.v.headline(ctx, text, S.W / 2, y, 64, { at: 0.15, color: S.VP.cream, maxW: 920 });
};

const scene = (i, title, draw) => ({ start: st(i), title, trans: TRANS[i] || undefined, draw(ctx, u, S) { draw(ctx, u, S); transTag(ctx, S, TRANS[i]); } });

export const scenes = [
  // ---------- the acting rig ----------
  scene(0, 'Acting', (ctx, u, S) => { // five characters, each cycling through poses on a beat
    const seq = [['point', 'cheer', 'shrug', 'fold', 'think'], ['salute', 'raise', 'fist', 'wave', 'facepalm'], ['present', 'halt', 'beg', 'pointUp', 'hips']];
    S.d3.shot(ctx, { set: 'divan', move: 'push', cam: { target: [0, 1.15, -0.8], dist: 5.6, height: 0.25 }, dof: 0.35,
      actors: [VIZIER, SULTAN, JANISSARY].map((who, i) => ({ at: [(i - 1) * 0.95, 0, -0.8 - (i === 1 ? 0.5 : 0)], who: { ...who, face: i === 2 ? -1 : 1 }, h: i === 1 ? 1.85 : 1.75,
        perf: { gestures: seq[i].map((p, j) => ({ at: 0.15 + j * 0.48 + i * 0.06, pose: p, hold: 0.36, shake: p === 'fist' ? 1 : 0 })) } })) });
  }),
  scene(1, 'Emotions', (ctx, u, S) => { // one face, eight moods
    const moods = ['angry', 'determined', 'surprised', 'scared', 'sad', 'worried', 'smug', 'happy'], m = moods[Math.min(7, Math.floor(u / 0.31))];
    S.d3.shot(ctx, { set: 'room', move: 'static', cam: { target: [0, 1.55, 0], dist: 1.9, height: 0.05, fov: 34 }, dof: 0.7,
      actors: [{ at: 'center', who: VIZIER, h: 1.8, perf: { mood: m, react: [{ at: 0.31 * 2, kind: 'jump', amt: 0.5 }, { at: 0.31 * 3, kind: 'tremble' }] } }] });
    S.v.headline(ctx, m.toUpperCase(), S.W / 2, 1360, 90, { at: 0, color: S.VP.cream });
  }),
  scene(2, 'Lip-sync', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'divan', move: 'push', cam: { target: [0, 2.05, -2.9], dist: 3.0, height: 0.05, fov: 36, amount: 0.4 }, dof: 0.7,
      actors: [{ at: 'throne', who: SULTAN, h: 1.9, talk: true, perf: { pose: 'present', mood: 'smug', gestures: [{ at: 1.0, pose: 'pointUp', hold: 0.8 }] } }] });
  }),
  scene(3, 'Walk', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'forum', move: 'track', cam: { target: [0, 1.2, 0], dist: 5.6, height: 0.3, span: 1.4 }, dof: 0.45,
      actors: [
        { at: [-2.6, 0, 0], who: ROMAN, h: 1.75, perf: { walk: { to: [1.2, 0, 0], at: 0.1, dur: 1.5 }, turn: [{ at: 1.75, face: -1 }], react: [{ at: 2.0, kind: 'jump' }], gestures: [{ at: 1.95, pose: 'halt', hold: 0.6 }], mood: 'surprised' } },
        { at: [2.4, 0, -0.4], who: { ...ROMAN, robe: '#a8281c', face: -1 }, h: 1.75, perf: { enter: 'pop', enterAt: 1.6, gestures: [{ at: 1.7, pose: 'wave', hold: 0.9 }], mood: 'happy' } },
      ] });
  }),
  scene(4, 'Name Card', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'divan', move: 'push', cam: { target: [0, 1.6, -2.4], dist: 4.4, height: 0.2 }, dof: 0.55,
      actors: [{ at: 'throne', who: SULTAN, h: 1.9, perf: { pose: 'hips', mood: 'smug' } }, { at: 'left', who: { ...JANISSARY, face: 1 }, h: 1.75, perf: { pose: 'salute' } }],
      cards: [{ at: 'throne', name: 'Suleiman', sub: 'Sultan · 1520–1566', from: 0.3, dur: 2.0, y: 2.0 }] });
  }),
  // ---------- the camera director ----------
  scene(5, 'Whip Pan', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'street', move: { kind: 'whip', to: [3.2, 1.4, -2], mid: 0.45 }, cam: { target: [-2.2, 1.4, -1.5], dist: 6, height: 0.3 }, dof: 0.35,
      actors: [{ at: [-2.2, 0, -1.5], who: { ...VIZIER, face: 1 }, h: 1.75, perf: { pose: 'point' } }, { at: [3.2, 0, -2], who: { ...JANISSARY, face: -1 }, h: 1.75, perf: { mood: 'surprised', react: [{ at: 1.3, kind: 'jump' }] } }] });
  }),
  scene(6, 'Dolly Zoom', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'ward', move: 'dollyzoom', cam: { target: [0, 1.5, -0.5], dist: 3.2, height: 0.05, fov: 46, amount: 1 }, dof: 0.3, look: 'cold',
      actors: [{ at: 'center', who: DOCTOR, h: 1.8, perf: { mood: 'scared', pose: 'cower', react: [{ at: 0.2, kind: 'tremble' }] } }] });
  }),
  scene(7, 'Snap Zoom', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'divan', move: 'snap', cam: { target: [0, 2.1, -2.9], dist: 5, height: 0.15, snapAt: 1.0, amount: 1.0 }, dof: 0.5, hits: [1.0], flash: [{ at: 1.0, amt: 0.6, color: '#fff3c4' }],
      actors: [{ at: 'throne', who: SULTAN, h: 1.9, perf: { mood: 'angry', gestures: [{ at: 1.0, pose: 'fist', hold: 1.2, shake: 1 }], react: [{ at: 1.0, kind: 'pop' }] } }] });
  }),
  scene(8, 'Arc + Dutch', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'camp', move: { kind: 'arc', dutch: 0.14 }, cam: { target: [0, 1.2, 0], dist: 5, height: 0.4, arc: 1.0 }, dof: 0.55,
      actors: [{ at: 'fireL', who: { ...JANISSARY, face: 1 }, h: 1.75, talk: true, perf: { mood: 'worried', pose: 'beg' } }, { at: 'fireR', who: { ...VIZIER, face: -1 }, h: 1.75, perf: { pose: 'fold', mood: 'determined' } }] });
  }),
  scene(9, 'Fly-through', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'harbor', move: 'fly', cam: { target: [0, 1.4, -6], dist: 5, height: 0.6, span: 9, lift: 2.5 }, dof: 0.3,
      actors: [{ at: 'center', who: { ...VIZIER, face: -1 }, h: 1.75, perf: { pose: 'present' } }] });
  }),
  scene(10, 'Handheld', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'street', move: 'handheld', cam: { target: [0, 1.4, -1], dist: 3.6, height: 0.2, shake: 1.6 }, dof: 0.6,
      actors: [{ at: [0, 0, -1], who: JANISSARY, h: 1.75, perf: { walk: { to: [0.6, 0, -0.2], at: 0, dur: 2.4 }, mood: 'determined', pose: 'march' } }] });
  }),
  scene(11, 'Spline Path', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'city', move: { kind: 'path', keys: [
      { u: 0, pos: [-4, 3.6, 5], target: [0, 1, -3] }, { u: 0.45, pos: [0.5, 2.2, 3.2], target: [0, 1.3, -1] }, { u: 1, pos: [2.4, 1.7, 1.6], target: [0, 1.4, 0], fov: 34 }] }, dof: 0.4,
      actors: [{ at: 'center', who: SULTAN, h: 1.9, perf: { pose: 'present', mood: 'happy' } }] });
  }),
  // ---------- the new sets ----------
  scene(12, 'Lab', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'lab', move: 'push', dof: 0.5, actors: [{ at: 'behind', who: { ...DOCTOR, face: 1 }, h: 1.75, perf: { pose: 'hold', mood: 'surprised', gestures: [{ at: 1.2, pose: 'pointUp', hold: 0.9 }] } }] });
  }),
  scene(13, 'Ward', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'ward', move: 'push', dof: 0.45, actors: [{ at: [-0.6, 0, -3], who: NURSE, h: 1.7, perf: { walk: { to: [0.7, 0, -0.8], at: 0.2, dur: 1.8 } } }, { at: [-0.7, 0, 0.2], who: { ...DOCTOR, face: 1 }, h: 1.8, perf: { pose: 'write' } }] });
  }),
  scene(14, 'Theater', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'theater', audience: 22, move: 'crane', dof: 0.45, actors: [{ at: 'surgeon', who: { ...DOCTOR, face: 1 }, h: 1.8, talk: true, perf: { pose: 'present', gestures: [{ at: 1.1, pose: 'raise', hold: 1 }] } }] });
  }),
  scene(15, 'Forum', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'forum', move: 'drop', dof: 0.4, actors: [{ at: 'rostra', who: ROMAN, h: 1.8, talk: true, perf: { pose: 'raise', mood: 'determined' } }],
      crowds: [{ center: [-2.2, -1.6], size: [1.8, 2.2], n: 7, who: i => ({ ...ROMAN, robe: ['#f2ede0', '#d9cdb0', '#a8281c', '#e8dcc0'][i % 4], face: 1 }), h: 1.7 },
               { center: [2.2, -1.6], size: [1.8, 2.2], n: 7, seed: 9, who: i => ({ ...ROMAN, robe: ['#d9cdb0', '#a8281c', '#f2ede0', '#e8dcc0'][i % 4], face: -1 }), h: 1.7 }] });
  }),
  scene(16, 'Battlefield', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'battlefield', move: 'crane', cam: { dist: 8, height: 1.2, amount: 0.6 }, dof: 0.3, hits: [1.4], flash: [{ at: 1.4, amt: 0.7, color: '255,200,140' }],
      armies: [{ center: [-1.9, -4], size: [2.4, 3], n: 15, robe: '#c4371f', hat: 'furcap', face: 1, march: [0.25, 0] }, { center: [2.0, -5], size: [2.4, 3], n: 15, robe: '#20408f', hat: 'knighthelm', face: -1, march: [-0.22, 0] }] });
  }),
  scene(17, 'Workshop', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'workshop', move: 'orbit', dof: 0.5, actors: [{ at: 'behind', who: { ...SMITH, face: 1 }, h: 1.75, perf: { pose: 'write', react: [{ at: 0.6, kind: 'nod' }, { at: 1.6, kind: 'nod' }] } }] });
  }),
  scene(18, 'City', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'city', move: 'parallax', dof: 0.35, actors: [{ at: [0.55, 0, -1.4], who: { ...SULTAN, face: -1 }, h: 1.9, perf: { pose: 'present' } }, { at: [-1.0, 0, -0.9], who: VIZIER, h: 1.75, perf: { pose: 'bow' } }] });
  }),
  // ---------- weather, lens, looks ----------
  scene(19, 'Rain', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'street', light: 'night', move: 'push', dof: 0.4, weather: { kind: 'rain', amount: 1, wind: 0.3 }, flash: [0.5, 0.7, 1.9], hits: [0.5],
      actors: [{ at: 'center', who: JANISSARY, h: 1.75, perf: { pose: 'cower', mood: 'scared', react: [{ at: 0.5, kind: 'flinch' }] } }] });
  }),
  scene(20, 'Snow', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'landscape', light: 'day', move: 'drift', dof: 0.3, weather: { kind: 'snow', amount: 1 }, look: 'cold',
      actors: [{ at: 'center', who: { ...VIZIER, robe: '#5a3a2a' }, h: 1.75, perf: { pose: 'fold', react: [{ at: 0.2, kind: 'tremble', amt: 0.6 }] } }] });
  }),
  scene(21, 'Petals', (ctx, u, S) => {
    const fire = u > 1.3;
    S.d3.shot(ctx, { set: fire ? 'camp' : 'landscape', move: 'drift', dof: 0.4, weather: fire ? { kind: 'fireflies', amount: 1 } : { kind: 'petals', amount: 1, wind: 0.5 }, look: fire ? 'dream' : 'warm',
      actors: [{ at: 'center', who: SULTAN, h: 1.9, perf: { mood: 'happy', pose: 'present' } }] });
  }),
  scene(22, 'Looks', (ctx, u, S) => {
    const looks = ['noir', 'sepia', 'teal', 'blood'], lk = looks[Math.min(3, Math.floor(u / 0.62))];
    S.d3.shot(ctx, { set: 'divan', move: 'push', dof: 0.5, look: lk, actors: [{ at: 'throne', who: SULTAN, h: 1.9, perf: { pose: 'hips' } }, { at: 'left', who: { ...VIZIER, face: 1 }, h: 1.75, perf: { pose: 'bow' } }] });
    S.v.headline(ctx, lk.toUpperCase(), S.W / 2, 400, 96, { at: 0, color: S.VP.cream });
  }),
  // ---------- 3D B-roll ----------
  scene(23, 'Title', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'maproom', move: 'push', cam: { target: [0, 1.25, 0], dist: 3.6, height: 0.4 }, dof: 0.45,
      build: w => { w.title3d('1453', [0, 1.0 + 0.15 * ease.outBack(clamp(S.u / 0.5)), 0], { size: 0.4, font: '900 150px Franklin', yaw: 0.5 * (1 - ease.outCubic(clamp(S.u / 1.2))) }); } });
  }),
  scene(24, 'Bars', (ctx, u, S) => {
    const view = S.d3.shot(ctx, { set: 'study', move: 'orbit', cam: { target: [0, 1.3, 0.1], dist: 3.4, height: 0.7, arc: 0.6 }, dof: 0.4,
      build: w => { w.bars3d([-0.56, 0.95, 0.1], [12, 30, 55, 100], { k: clamp(S.u / 1.6), maxH: 0.75, w: 0.2, gap: 0.12 }); } });
    ['1600', '1700', '1800', '1900'].forEach((y, i) => { const p = view.project([-0.46 + i * 0.32, 0.95, 0.3]); if (p) { ctx.save(); ctx.font = '700 30px PlexMono'; ctx.fillStyle = '#fbf3dc'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((S.u - 0.3 - i * 0.2) / 0.3); ctx.fillText(y, p[0], p[1] + 34); ctx.restore(); } });
  }),
  scene(25, 'Route', (ctx, u, S) => {
    const IST = [28.98, 41.01], VEN = [12.33, 45.44], CAI = [31.24, 30.04];
    const mapTex = S.d3.texture('kit-med-map', 1200, 840, (c, w, h) => S.v.map(c, 0, 0, w, h, { style: 'vox', center: [22, 38], span: 26, highlight: { Turkey: S.VP.hi }, cities: [{ at: IST, name: 'Istanbul', k: 1 }, { at: VEN, name: 'Venice', k: 1 }, { at: CAI, name: 'Cairo', k: 1 }] }));
    const xz = ll => S.d3.mapXZ(ll, { center: [22, 38], span: 26 }); // a place on the map → a point on the table
    S.d3.shot(ctx, { set: 'maproom', mapTex, move: 'crane', cam: { target: [0, 1.0, 0.2], dist: 3.2, height: 2.0 }, dof: 0.35,
      build: w => { w.route3d([xz(VEN), xz([19, 39.5]), xz([25.5, 37]), xz(IST)], { y: 1.0, k: clamp(S.u / 1.4), width: 0.06 }); w.route3d([xz(IST), xz([30, 35.5]), xz(CAI)], { y: 1.0, k: clamp((S.u - 1.2) / 1.0), width: 0.06, color: '#20408f' }); } });
  }),
  scene(26, 'Flare', (ctx, u, S) => {
    S.d3.shot(ctx, { set: 'city', move: 'pull', cam: { target: [0, 1.6, -1], dist: 4.8, height: 0.1, yaw: 0.35 }, dof: 0.35, flare: 1.4, bars: clamp(u / 0.6), look: 'warm',
      build: w => { w.cyl([1.0, 0, -1.7], 0.04, 2.2, '#2a1c12', { n: 5 }); w.lamp([1.0, 2.3, -1.7], '#ffb24a', { i: 1.0, r: 3.2, size: 0.7, bodySize: 0.07, flame: true }); },
      actors: [{ at: [0, 0, -1.3], who: { ...SULTAN, face: -1 }, h: 1.9, perf: { pose: 'present', mood: 'happy' } }] });
  }),
];

export const sfx = [];
export const music = { kit: 'vox', bpm: 100, root: 'D', maqam: 'hicaz', gain: 0.3, sections: [{ from: 0, to: 13, mood: 'groove' }, { from: 13, to: 31.2, mood: 'drive' }, { from: 31.2, to: 49.4, mood: 'tense' }, { from: 49.4, to: 66, mood: 'triumph' }, { from: 66, to: 70.6, mood: 'end' }] };
