// OTTOMAN VOX reel: every Vox device of the style in one short — each scene's
// caption names what it shows. Not a post: a catalogue to look at and copy from.
//   node demo/make-captions.mjs demo/vox-ottoman && node render.mjs demo/vox-ottoman
import { clamp, lerp, ease, tween, pop } from '../../lib/core.mjs';
import { land, interior } from '../../styles/ottoman/scenes.mjs';

const D = 2.6;
export const LABELS = [
  'Paper cutout.', 'Archive photo.', 'Highlighter and marker.', 'Ottoman firman.', 'Kinetic headline.', 'Route map.',
  'Lifted country.', 'Big counter.', 'Bar chart.', 'Line chart.', 'Timeline.', 'Parallax camera.', 'Callouts.', 'Chapter card.',
];
export const meta = {
  title: 'Vox reel — OTTOMAN VOX', slug: 'vox-reel-ottomanvox', style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30, duration: LABELS.length * D + 0.4,
  voice: 'voice.mp3', seed: 19, captionChars: 22, brandKit: '',
  hook: { text: 'Ottoman, *explained*', until: 1.2 },
};
const SULTAN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'crown', beard: 'long', beardColor: '#3a2a20', mustache: true };
const ENVOY = { robe: '#2a2a2a', robeP: null, inner: '#f7eed6', sash: '#8f6c14', hat: 'cap', hatColor: '#1d1a17', beard: 'short' };
const S0 = i => i * D;
const tulips = (c, k, n = 5, s = 1.3) => { for (let i = 0; i < n; i++) k.tulip(c, (i - (n - 1) / 2) * 70, 0, s, [k.P.verm, k.P.ochre, k.P.rose, k.P.verm, k.P.lapisLight][i % 5]); };

export const scenes = [
  { start: 0, title: 'Paper Cutout', draw(ctx, u, S) {
    const { k, P, W, H, v } = S; v.board(ctx, 'kraft');
    v.cutout(ctx, W / 2, 1010, { w: 420, h: 760, ox: 210, oy: 740, at: 0.15, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...SULTAN, s: 2.0, armF: [lerp(-0.1, -1.6, tween(u, 0.8, 1.2, ease.outBack)), 0.5], mood: 'happy' }));
    v.cutout(ctx, 760, 430, { w: 260, h: 300, ox: 130, oy: 270, at: 0.5, enter: 'slap', rot: 0.12 }, c => tulips(c, k, 3, 1.5));
    v.tape(ctx, 690, 290, 130, 0.5);
  } },
  { start: S0(1), title: 'Archive Photo', trans: 'push', source: 'Matrakçı Nasuh, 1537 (redrawn)', draw(ctx, u, S) {
    const { k, P, W, v } = S; v.board(ctx, 'cream');
    v.photo(ctx, W / 2, 470, 760, 560, { rot: -0.04, caption: 'Istanbul, 1554', at: 0.1, enter: 'drop' }, (c, w, h) => {
      land(c, { ...S, W: w, H: h }, { horizon: 260, seed: 5, clouds: 2 }); k.dome(c, w / 2, 430, 120); k.dome(c, w / 2 - 210, 450, 60); k.dome(c, w / 2 + 210, 450, 60);
    });
    v.photo(ctx, 640, 930, 380, 280, { rot: 0.07, at: 0.6, enter: 'right', print: { mode: 'color' } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); c.translate(w / 2, h + 40); tulips(c, k, 4, 1.6); });
  } },
  { start: S0(2), title: 'Highlight It', trans: 'swipe', source: 'Dutch pamphlet, 1637', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'grid');
    S.cam(lerp(1, 1.22, tween(u, 0.6, 2.2)), W / 2, 560);
    v.clipping(ctx, W / 2, 560, 760, 820, { kind: 'pamphlet', masthead: 'Samen-spraeck', date: 'HAARLEM · FEBRUARY 1637', headline: 'Between Gaergoedt\nand Waermondt', lines: ['A single bulb, the Viceroy, was', 'traded for two lasts of wheat,', 'four fat oxen, eight fat swine,', 'twelve fat sheep, two hogsheads', 'of wine, a bed and a silver cup.'], hiLine: 0, hiK: tween(u, 0.7, 1.2), circleLine: 3, circleK: tween(u, 1.4, 2.0), rot: -0.02, at: 0, enter: 'drop' });
  } },
  { start: S0(3), title: 'Imperial Firman', trans: 'slide', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'lapis');
    v.clipping(ctx, W / 2, 540, 700, 880, { kind: 'firman', rot: 0.03, at: 0.05, enter: 'slap' });
    v.arrow(ctx, 160, 140, 300, 230, tween(u, 0.9, 1.4), S.VP.hi, 9, 0.3);
    v.headline(ctx, '*tughra*', 150, 110, 48, { at: 1.2, font: v.FONT.hand, color: S.VP.cream });
  } },
  { start: S0(4), title: 'Kinetic Type', trans: 'push', draw(ctx, u, S) {
    const { k, W, H, v } = S; v.board(ctx, 'cream');
    v.headline(ctx, 'The tulip was named after a *turban*', W / 2, 300, 96, { at: 0.1, maxW: 820 });
    v.cutout(ctx, W / 2, 1130, { w: 380, h: 600, ox: 190, oy: 580, at: 1.0, enter: 'pop', print: true }, c => k.figure(c, 0, 0, { ...SULTAN, hat: 'turban', hatColor: k.P.verm, s: 1.7, armF: [-0.6, 0.5], hold: cc => k.tulip(cc, 0, 0, 1.1, k.P.verm) }));
  } },
  { start: S0(5), title: 'Route Map', trans: 'slide', source: 'Natural Earth', draw(ctx, u, S) {
    const { W, H, v } = S;
    S.cam(lerp(1.15, 1.0, tween(u, 0, 2.4)), W / 2, H / 2);
    const IST = [28.98, 41.01], VIE = [16.37, 48.21], LEI = [4.49, 52.16];
    v.map(ctx, 0, 0, W, H, { center: [16, 47], span: 34, routes: [{ from: IST, to: VIE, k: tween(u, 0.3, 1.2), ship: false }, { from: VIE, to: LEI, k: tween(u, 1.2, 2.0), bend: -0.2 }],
      cities: [{ at: IST, name: 'Istanbul', k: tween(u, 0.1, 0.5) }, { at: VIE, name: 'Vienna', k: tween(u, 1.0, 1.4) }, { at: LEI, name: 'Leiden', k: tween(u, 1.8, 2.2) }], highlight: { Turkey: S.P.verm } });
  } },
  { start: S0(6), title: 'Lifted Country', trans: 'iris', draw(ctx, u, S) {
    const { W, H, v } = S; const lift = tween(u, 0.4, 0.9) > 0.5;
    v.map(ctx, 0, 0, W, H, { style: 'vox', center: [6, 51], span: 14, detail: '50m', highlight: { Netherlands: S.VP.hi }, lift: lift ? ['Netherlands'] : [], cities: [{ at: [4.9, 52.37], name: 'Amsterdam', k: tween(u, 1.0, 1.5) }, { at: [4.64, 52.38], name: 'Haarlem', k: tween(u, 1.3, 1.8), dy: 46 }] });
  } },
  { start: S0(7), title: 'Big Number', trans: 'swipe', draw(ctx, u, S) {
    const { W, H, v, k } = S; v.board(ctx, 'cream');
    v.counter(ctx, W / 2, 420, 0, 10000, tween(u, 0.2, 1.8), { size: 190, label: 'guilders for one bulb' });
    v.cutout(ctx, W / 2, 900, { w: 300, h: 340, ox: 150, oy: 320, at: 0.6, enter: 'up' }, c => tulips(c, k, 1, 3.6));
  } },
  { start: S0(8), title: 'Bar Chart', trans: 'push', draw(ctx, u, S) {
    const { v } = S; v.board(ctx, 'kraft');
    v.headline(ctx, 'Price of one bulb', 470, 150, 60, { at: 0 });
    v.bars(ctx, 150, 330, 640, 600, [60, 120, 1500, 10000], ['1600', '1620', '1636', '1637'], tween(u, 0.2, 1.8), { focus: 3, valueText: x => (x >= 1000 ? (x / 1000) + 'k' : x) });
  } },
  { start: S0(9), title: 'Line Chart', trans: 'slide', source: 'illustrative, after Goldgar (2007)', draw(ctx, u, S) {
    const { v } = S; v.board(ctx, 'cream');
    const pts = [[0, 0.05], [0.2, 0.07], [0.4, 0.12], [0.55, 0.3], [0.65, 0.62], [0.72, 0.95], [0.76, 0.5], [0.82, 0.12], [1, 0.06]];
    const at = v.line(ctx, 130, 260, 700, 620, pts, tween(u, 0.1, 2.0, ease.linear), { xLabels: [[0, 'NOV'], [0.5, 'JAN'], [1, 'MAR']], yLabels: [[1, 'HIGH'], [0, 'LOW']] });
    const [px, py] = at(0.72, 0.95); v.label(ctx, 'FEB 3, 1637', px + 50, py - 80, px, py, tween(u, 1.5, 2.2), { mono: true, color: S.VP.red });
  } },
  { start: S0(10), title: 'Timeline', trans: 'push', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'grid');
    S.cam(1.05, lerp(W / 2 - 40, W / 2 + 40, tween(u, 0, 2.6)), 560);
    v.timeline(ctx, 110, 620, 720, 1550, 1650, tween(u, 0, 0.8), [{ y: 1554, text: 'Busbecq', k: tween(u, 0.4, 0.8) }, { y: 1593, text: 'Leiden', k: tween(u, 0.9, 1.3) }, { y: 1637, text: 'Crash', k: tween(u, 1.4, 1.8), color: S.VP.ink }], { step: 10 });
  } },
  { start: S0(11), title: 'Parallax', trans: 'slide', draw(ctx, u, S) {
    const { k, P, W, H, v } = S;
    v.dolly(ctx, [
      { z: 3, blur: 4, draw: c => land(c, { ...S, W: W + 300, H }, { horizon: 380, seed: 8, clouds: 3 }) },
      { z: 1, draw: c => { v.cutout(c, W / 2 - 60, 1000, { w: 300, h: 600, ox: 150, oy: 580 }, cc => k.figure(cc, 0, 0, { ...ENVOY, s: 1.7, armF: [-1.2, 0.3], hold: cc2 => k.tulip(cc2, 0, 0, 1, P.verm) })); v.cutout(c, W / 2 + 230, 1000, { w: 300, h: 600, ox: 150, oy: 580 }, cc => k.figure(cc, 0, 0, { ...SULTAN, s: 1.7, face: -1 })); } },
      { z: 0.6, blur: 3, draw: c => { c.translate(W / 2 - 280, H + 40); tulips(c, k, 6, 3.2); } },
    ], { from: [W / 2 - 160, H / 2, 1.05], to: [W / 2 + 160, H / 2, 1.18], a: 0, b: 2.6 });
  } },
  { start: S0(12), title: 'Callouts', trans: 'swipe', draw(ctx, u, S) {
    const { k, P, W, v } = S; interior(ctx, S, { arches: 3, window: true });
    k.figure(ctx, W / 2, 1000, { ...ENVOY, s: 2.0, armF: [-0.9, 0.4] });
    v.label(ctx, 'BUSBECQ', 250, 330, W / 2 + 6, 420, tween(u, 0.3, 1.0));
    v.label(ctx, 'HABSBURG ENVOY', 700, 620, W / 2 + 60, 700, tween(u, 0.9, 1.6), { color: P.lapis, mono: true });
    v.circle(ctx, W / 2 + 8, 455, 90, 95, tween(u, 1.6, 2.2));
  } },
  { start: S0(13), title: 'Chapter Card', trans: 'push', draw(ctx, u, S) {
    S.v.chapter(ctx, 2, 'The *crash*', tween(u, 0.1, 1.5, ease.linear));
  } },
];
export const sfx = [
  { t: 0.15, type: 'swish', gain: 0.5 }, { t: 0.55, type: 'stamp', gain: 0.4 }, { t: 0.7, type: 'tape', gain: 0.5 },
  { t: S0(1) + 0.1, type: 'scan', gain: 0.5 }, { t: S0(1) + 0.6, type: 'swish', gain: 0.4 },
  { t: S0(2) + 0.7, type: 'marker', gain: 0.5 }, { t: S0(2) + 1.4, type: 'marker', gain: 0.5, pitch: 1.2 },
  { t: S0(3) + 0.05, type: 'stamp', gain: 0.6 }, { t: S0(3) + 0.9, type: 'marker', gain: 0.4 },
  { t: S0(4) + 0.1, type: 'pop', gain: 0.4 }, { t: S0(4) + 1.0, type: 'pop', gain: 0.5 },
  { t: S0(5) + 0.3, type: 'marker', gain: 0.4 }, { t: S0(5) + 1.0, type: 'pin', gain: 0.6 }, { t: S0(5) + 1.8, type: 'pin', gain: 0.6 },
  { t: S0(6) + 0.6, type: 'paper', gain: 0.5 }, { t: S0(7) + 0.2, type: 'counter', gain: 0.6 }, { t: S0(7) + 1.8, type: 'ding', gain: 0.4 },
  { t: S0(8) + 0.2, type: 'clack', gain: 0.4 }, { t: S0(9) + 0.1, type: 'marker', gain: 0.5 }, { t: S0(9) + 1.5, type: 'pin', gain: 0.5 },
  { t: S0(10) + 0.4, type: 'pin', gain: 0.5 }, { t: S0(10) + 0.9, type: 'pin', gain: 0.5 }, { t: S0(10) + 1.4, type: 'pin', gain: 0.5 },
  { t: S0(12) + 0.3, type: 'pop', gain: 0.4 }, { t: S0(12) + 1.6, type: 'marker', gain: 0.5 }, { t: S0(13) + 0.1, type: 'hit', gain: 0.5 },
];
export const music = { kit: 'vox', bpm: 104, root: 'D', maqam: 'hicaz', gain: 0.3, sections: [{ from: 0, to: 7.8, mood: 'groove' }, { from: 7.8, to: 20.8, mood: 'drive' }, { from: 20.8, to: 26, mood: 'tense' }, { from: 26, to: 33.8, mood: 'triumph' }, { from: 33.8, to: 36.8, mood: 'end' }] };
