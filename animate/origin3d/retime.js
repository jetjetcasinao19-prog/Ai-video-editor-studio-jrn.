// Re-use a finished story with a new recording of the same script (crew pass 2, Dec 2026).
// retime(story, oldWords, newWords) maps every time in the old story onto the new voice, word by word:
// shot starts, pops, fx, rehook, wait-for, freeze, sources, tags, sound effects, music, and — through a proxy of
// the world builder — each character's act(t), each set tick and each live card. Use it when only the voice changes:
//   import * as OLD from '../emu-war-v2-o3d/story.js'; import { retime } from '../../origin3d/retime.js';
//   const R = retime(OLD, oldWords, newWords); export const { sets, shots, tags, sfx, music } = R;
//   export const meta = { ...R.meta, slug: 'emu-war-v3-o3d', duration: 31.6 };
export function retime(S0, a, b) {
  const A = [0, ...a.map(w => w.start), a[a.length - 1].end], B = [0, ...b.map(w => w.start), b[b.length - 1].end];
  const map = (X, Y) => t => { if (typeof t !== 'number') return t; if (t <= X[0]) return t; for (let i = 1; i < X.length; i++) if (t <= X[i]) { const k = X[i] === X[i - 1] ? 0 : (t - X[i - 1]) / (X[i] - X[i - 1]); return Y[i - 1] + k * (Y[i] - Y[i - 1]); } return Y[Y.length - 1] + (t - X[X.length - 1]); };
  const fw = map(A, B), bw = map(B, A);   // old → new, new → old
  const first = l => (l || []).map(([t, ...r]) => [fw(t), ...r]);
  const m = { ...S0.meta };
  for (const k of ['pops', 'fx', 'freeze', 'sources', 'light']) if (m[k]) m[k] = first(m[k]);
  if (m.rehook) m.rehook = [fw(m.rehook[0]), ...m.rehook.slice(1)];
  if (m.waitFor) m.waitFor = [fw(m.waitFor[0]), fw(m.waitFor[1]), ...m.waitFor.slice(2)];
  if (m.thumbAt) m.thumbAt = fw(m.thumbAt);
  const wrapAct = f => f && ((t, ctx) => { const r = f(bw(t), ctx); if (r && r.react) r.react = r.react.map(([w, k]) => [fw(w), k]); return r; });
  const wrapOpts = o => { if (!o || typeof o !== 'object') return o; const q = { ...o };
    if (q.people) q.people = q.people.map(p => ({ ...p, act: wrapAct(p.act) }));
    if (q.animals) q.animals = q.animals.map(p => ({ ...p, act: wrapAct(p.act) }));
    if (q.cards) q.cards = q.cards.map(c => ({ ...c, draw: c.draw && ((g, w, h, t) => c.draw(g, w, h, bw(t))) }));
    if (q.crowds) q.crowds = q.crowds.map(c => ({ ...c, cheer: (c.cheer || []).map(([s, e]) => [fw(s), fw(e)]) }));
    if (q.tick) { const f = q.tick; q.tick = (t, ...r) => f(bw(t), ...r); }
    if (q.weather) q.weather = [].concat(q.weather).map(w => typeof w === 'object' && w.from !== undefined ? { ...w, from: fw(w.from) } : w);
    return q; };
  const proxyW = W => new Proxy(W, { get: (o, k) => typeof o[k] === 'function' && ['outdoor', 'room', 'underwater', 'moon'].includes(k) ? (opts, ...r) => o[k](wrapOpts(opts), ...r) : o[k] });
  const sets = {}; for (const [k, f] of Object.entries(S0.sets)) sets[k] = (W, story) => f(proxyW(W), story);
  const shots = st => S0.shots(st).map(s => ({ ...s, at: fw(s.at) }));
  const tags = (S0.tags || []).map(([s, e, ...r]) => [fw(s), fw(e), ...r]);
  const sfx = st => (S0.sfx ? S0.sfx(st) : []).map(([t, ...r]) => [fw(t), ...r]);
  const music = S0.music ? { ...S0.music, moods: (S0.music.moods || []).map(([t, ...r]) => [fw(t), ...r]), hits: (S0.music.hits || []).map(fw) } : undefined;
  return { meta: m, sets, shots, tags, sfx, music, fw, bw };
}
