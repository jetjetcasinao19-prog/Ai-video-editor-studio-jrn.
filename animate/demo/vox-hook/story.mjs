// OTTOMAN VOX hook reel: every B-roll device and every fast hook cut of the
// style, each scene captioned with its name. Not a post: a catalogue to copy from.
//   node demo/make-captions.mjs demo/vox-hook && node render.mjs demo/vox-hook
import { lerp, ease, tween } from '../../lib/core.mjs';
import { land } from '../../styles/ottoman/scenes.mjs';

const D = 2.0;
export const LABELS = [
  'Archive film.', 'Magnifying lens.', 'Split panels.', 'Scanner reveal.', 'Light leak.', 'Focus pull.', 'Film strip.',
  'Slam cut.', 'Flash cut.', 'Stack cut.', 'Leak cut.', 'Strobe cut.', 'Film roll cut.', 'Whip up cut.', 'Seal cut.',
  'Montage: shots.',
];
export const meta = {
  title: 'Hook reel — OTTOMAN VOX', slug: 'hook-reel-ottomanvox', style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30, duration: LABELS.length * D + 0.4,
  voice: 'voice.mp3', seed: 23, captionChars: 22, brandKit: '',
  hook: { text: 'Stop the *scroll*', until: 1.2 },
};
const SULTAN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', plume: '#20408f', beard: 'short', beardColor: '#3a2a20', mustache: true };
const S0 = i => i * D;
// a few B-roll pictures, reused by the devices below
const garden = S => (c, w, h) => { land(c, { ...S, W: w, H: h }, { horizon: h * 0.36, seed: 8, clouds: 2 }); S.k.dome(c, w * 0.6, h * 0.4, 90); for (let i = 0; i < 6; i++) S.k.tulip(c, 60 + i * (w - 120) / 5, h - 40, 2.2, [S.P.verm, S.P.rose, S.P.ochre][i % 3]); };
const sultan = S => (c, w, h) => { S.k.goldSky(c, 0, 0, w, h); S.k.figure(c, w / 2, h - 10, { ...SULTAN, s: Math.min(2, h / 380), look: 0.2 }); };
const sea = S => (c, w, h) => { c.fillStyle = S.P.lapisDeep; c.fillRect(0, 0, w, h); S.k.waves(c, 0, h * 0.7, w, h * 0.3, S.t); S.k.galley(c, w / 2, h * 0.72, Math.min(1, w / 700), S.t); };
const tiles = S => (c, w, h) => { c.fillStyle = S.k.pattern(c, 'tiles', S.P.white, S.P.lapisLight, 70); c.fillRect(0, 0, w, h); S.k.tulip(c, w / 2, h - 60, 4, S.P.verm); };
const pics = [garden, sultan, sea, tiles];
const plain = i => (ctx, u, S) => { S.v.board(ctx, ['kraft', 'lapis', 'cream', 'cork'][i % 4]); S.v.cutout(ctx, S.W / 2, 640, { w: 760, h: 760, border: 12, rot: (i % 2 ? 1 : -1) * 0.03 }, c => { c.translate(-360, -360); pics[i % 4](S)(c, 720, 720); }); };

export const scenes = [
  { start: 0, title: 'Archive Film', draw(ctx, u, S) { S.v.film(ctx, garden(S), { tone: 'sepia', label: 'ISTANBUL · 1554' }); } },
  { start: S0(1), title: 'Magnifying Lens', trans: 'slam', draw(ctx, u, S) {
    const pic = (c, W, H) => { S.v.board(c, 'cream'); S.v.photo(c, W / 2, 560, 760, 700, { caption: 'Topkapı garden' }, garden(S)); };
    pic(ctx, S.W, S.H); S.v.lens(ctx, 620, 640, 190, 2.0, pic, { k: tween(u, 0.3, 0.7), sx: 560, sy: 700 });
  } },
  { start: S0(2), title: 'Split Panels', trans: 'flashcut', draw(ctx, u, S) {
    S.v.board(ctx, 'cork'); S.v.split(ctx, [{ at: 0.1, label: 'BEFORE', draw: garden(S) }, { at: 0.35, label: 'AFTER', draw: sea(S) }, { at: 0.6, label: 'AND THEN', draw: sultan(S) }]);
  } },
  { start: S0(3), title: 'Scanner', trans: 'stack', draw(ctx, u, S) {
    S.v.board(ctx, 'slate');
    S.v.scan(ctx, tween(u, 0.1, 1.3, ease.inOut), (c, W, H) => { S.v.board(c, 'grid'); S.v.clipping(c, W / 2, 560, 760, 760, { kind: 'firman', rot: 0.02 }); });
  } },
  { start: S0(4), title: 'Light Leak', trans: 'whipup', draw(ctx, u, S) { plain(1)(ctx, u, S); S.v.leak(ctx, 0.3, { dur: 1.0 }); } },
  { start: S0(5), title: 'Focus Pull', trans: 'leak', draw(ctx, u, S) { S.v.focus(ctx, tween(u, 0.2, 0.9), (c, W, H) => { S.v.board(c, 'lapis'); S.v.photo(c, W / 2, 540, 720, 820, {}, sultan(S)); }); } },
  { start: S0(6), title: 'Film Strip', trans: 'filmroll', draw(ctx, u, S) {
    S.v.board(ctx, 'lapis'); const f = pics.map(p => p(S));
    S.v.filmstrip(ctx, f, { y: 330, label: 'B-ROLL · REEL 1' }); S.v.filmstrip(ctx, [...f].reverse(), { y: 800, speed: -300, at: 0.15 });
  } },
  ...['slam', 'flashcut', 'stack', 'leak', 'strobe', 'filmroll', 'whipup', 'seal'].map((trans, i) => ({ start: S0(7 + i), title: trans.toUpperCase() + ' cut', trans, draw: plain(i) })),
  { start: S0(15), title: 'Montage', trans: 'seal', shotTrans: 'flashcut', shots: [
    { draw: plain(0) }, { at: 0.5, trans: 'slam', draw: plain(1) }, { at: 1.0, draw: plain(2) }, { at: 1.5, trans: 'whipup', draw: plain(3) },
  ] },
];
export const sfx = [];
export const music = { kit: 'vox', bpm: 112, root: 'D', maqam: 'hicaz', gain: 0.3, sections: [{ from: 0, to: 14, mood: 'drive' }, { from: 14, to: 30, mood: 'groove' }, { from: 30, to: 32.4, mood: 'end' }] };
