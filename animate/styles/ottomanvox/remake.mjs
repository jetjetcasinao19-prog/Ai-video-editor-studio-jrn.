// CINEMA 2 remakes of the OTTOMAN VOX shorts — shared pieces.
// A remake keeps the old short's voice, word timings, facts, chapters, sounds and
// score, and re-shoots every beat in the 2.5D world: the Ottoman figures act in
// lit 3D sets, the camera moves, and the old short's own Vox pictures (its maps,
// clippings, cut-outs and props) come back as 2D B-roll inside the 3D rooms —
// pinned on the desk, framed on a wall, on an easel — via S.d3.vox().
//   import * as R from '../../styles/ottomanvox/remake.mjs';
//   import * as OLD from '../bubble-wrap-vox/story.mjs';
//   R.desk(ctx, S, OLD.scenes, { move: 'push' })      // the old picture of this moment, on the desk
//   R.easel(ctx, S, OLD.scenes, { set: 'landscape' }) // …on an easel standing in a set
//   R.outro({ start, props })                         // the standard closing card
import { clamp, lerp, ease, TAU } from '../../lib/core.mjs';

// headline colours for dark 3D shots
export const cream = (S, extra = {}) => ({ color: S.VP.cream, accentColor: S.VP.ink, hiBlend: 'source-over', ...extra });

// the channel's seal (logo in a lapis disc with gold beads), as a texture
export const seal = S => S.d3.texture('outro-seal', 512, 512, (c, w, h) => {
  const { k, P } = S; c.translate(w / 2, h / 2);
  k.circle(c, 0, 0, 220, P.lapis, P.gold, 12);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 236, Math.sin(a) * 236, 9, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
  if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 206, 0, TAU); c.clip(); c.drawImage(S.logo, -206, -206, 412, 412); c.restore(); }
});

// a texture painted once with the kit (a prop, a sheet, a machine): paint(c, w, h, S)
export const tex = (S, key, w, h, paint) => S.d3.texture(key, w, h, (c, W, H) => paint(c, W, H, S));
// a texture repainted every frame (it moves): paint(c, w, h, S)
export const live = (S, key, w, h, paint) => S.d3.live(key, w, h, (c, W, H) => paint(c, W, H, S));

// a cream paper with a title and lines (a letter, a ledger, a patent): o { title, lines, ink, paper, size }
export const paper = (S, key, title, lines = [], o = {}) => S.d3.texture('paper|' + key, 640, 820, (c, w, h) => {
  c.fillStyle = o.paper || '#f3e9d2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,90,50,0.35)'; c.lineWidth = 3; c.strokeRect(18, 18, w - 36, h - 36);
  c.fillStyle = o.ink || '#2a2622'; c.textAlign = 'center';
  c.font = `900 ${o.titleSize || 64}px Franklin`; c.fillText(title, w / 2, 130);
  c.font = `400 ${o.size || 44}px Garamond`; lines.forEach((l, i) => c.fillText(l, w / 2, 240 + i * (o.gap || 70)));
  if (o.stamp) { c.save(); c.translate(w * 0.68, h * 0.8); c.rotate(-0.2); c.strokeStyle = '#c4371f'; c.fillStyle = '#c4371f'; c.lineWidth = 8; c.strokeRect(-170, -60, 340, 120); c.font = '900 64px Franklin'; c.textBaseline = 'middle'; c.fillText(o.stamp, 0, 4); c.restore(); }
});

// a map texture for the maproom's table (1200 × 840): o = S.v.map options ({ center, span, highlight, cities, routes… })
export const mapTex = (S, key, o) => S.d3.texture('map|' + key, 1200, 840, (c, w, h) => S.v.map(c, 0, 0, w, h, { style: 'vox', detail: '10m', ...o }));
export const liveMap = (S, key, o) => S.d3.live('map|' + key, 1200, 840, (c, w, h) => S.v.map(c, 0, 0, w, h, { style: 'vox', detail: '10m', ...o }));

// The old short's picture of this moment (or of o.t), pinned flat on the scholar's desk, the camera over it.
// o: { t, scale (paper size, default 1), move, cam, light, dof, papers (more papers around it), actors, look, weather, labels, … any shot option }
export function desk(ctx, S, scenes, o = {}) {
  const sc = o.scale ?? 1, tx = S.d3.vox(scenes, { t: o.t, key: o.key || 'desk' });
  const { t, scale, key, papers = [], cam = {}, ...rest } = o;
  return S.d3.shot(ctx, { set: 'study', move: 'push', dof: 0.45, ...rest,
    papers: [...papers, { tex: tx, at: [0, 0.06], size: [0.94 * sc, 1.06 * sc], yaw: o.yaw ?? 0.03 }],
    cam: { target: [0, 0.95, 0.08], dist: 1.75 * sc, height: 1.55 * sc, amount: 0.35, ...cam } });
}

// The old short's picture on an easel (a framed painting) standing in a set; actors can present it.
// o: { set, at: [x, z] (default the set's centre, a little back), size (width in metres), yaw, … shot options }
export function easel(ctx, S, scenes, o = {}) {
  const tx = S.d3.vox(scenes, { t: o.t, key: o.key || 'easel' });
  const { t, key, at = [0, -0.6], size = 1.25, yaw = 0, lift = 0.75, build, cam = {}, ...rest } = o;
  const fw = size, fh = size * 1060 / 940, cy = lift + fh / 2;
  return S.d3.shot(ctx, { set: 'room', table: false, move: 'push', dof: 0.5, ...rest,
    build: (w, S2) => {
      const back = [Math.sin(yaw) * -0.12, 0, Math.cos(yaw) * -0.12];
      for (const s of [-1, 1]) w.box([at[0] + s * fw * 0.36 + back[0], 0, at[1] + back[2] - 0.05], [0.05, cy + fh * 0.45, 0.05], '#6b4a2a', { ink: 0.3 });
      w.box([at[0] + back[0] * 2, 0, at[1] + back[2] * 2 - 0.25], [0.05, cy + fh * 0.4, 0.05], '#6b4a2a', { ink: 0.3 });
      w.box([at[0], lift - 0.06, at[1] + 0.04], [fw + 0.2, 0.05, 0.1], '#6b4a2a', { ink: 0.3 });
      w.frame([at[0], cy, at[1]], tx, { size: [fw, fh], yaw });
      if (build) build(w, S2);
    },
    cam: { target: [at[0], cy, at[1]], dist: fh * 1.95, height: 0.05, ...cam } });
}

// The old short's picture hanging in a gilded frame on a wall behind the actors (the room set's back wall).
export function wall(ctx, S, scenes, o = {}) {
  const tx = S.d3.vox(scenes, { t: o.t, key: o.key || 'wall' });
  const { t, key, at = [-1.0, 2.0, -3.4], size = 1.5, build, cam = {}, ...rest } = o;
  const fw = size, fh = size * 1060 / 940;
  return S.d3.shot(ctx, { set: 'room', move: 'push', dof: 0.4, ...rest,
    build: (w, S2) => { w.frame(at, tx, { size: [fw, fh] }); if (build) build(w, S2); },
    cam: { target: [at[0], at[1] - 0.3, at[2] + 1.6], dist: 4.6, height: 0.1, ...cam } });
}

// The closing card: the channel seal on the desk, the story's props around it, the tagline.
// props: [{ tex: S => texture, at: [x, z], size: [w, h], yaw }]
export function outro({ start, props = [], trans = 'archiris', line = 'Every legend has a *beginning*' }) {
  return {
    start, title: 'The Origin of Things', trans, still: true,
    draw(ctx, u, S) {
      S.d3.shot(ctx, { set: 'study', papers: [{ tex: seal(S), at: [0, 0.05], size: [0.8, 0.8], yaw: 0 }, ...props.map(p => ({ ...p, tex: p.tex(S) }))],
        move: 'push', cam: { target: [0, 0.95, 0.05], dist: 1.9, height: 1.5, amount: 0.6 }, dof: 0.5, flare: 0.8 });
      S.v.headline(ctx, line, S.W / 2, 330, 74, cream(S, { at: 0.4, maxW: 900 }));
    },
  };
}

// a held prop for an actor's hand (perf.pose.hold): a small rolled paper
export const scrollProp = cc => { cc.fillStyle = '#efe0b8'; cc.fillRect(-6, -32, 28, 38); cc.fillStyle = '#c9a227'; cc.fillRect(-8, -34, 32, 5); cc.fillRect(-8, 3, 32, 5); };

export { clamp, lerp, ease };
