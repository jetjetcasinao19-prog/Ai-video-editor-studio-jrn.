// OTTOMAN VOX — the Earth reel: every map and globe device in one short, each
// scene's caption names what it shows. Not a post: a catalogue to copy from.
//   node demo/make-captions.mjs demo/vox-earth && node render.mjs demo/vox-earth
import { clamp, lerp, ease, tween } from '../../lib/core.mjs';

const D = 2.6;
export const LABELS = [
  'Turning globe.', 'Flight arc.', 'Empire spreads.', 'Fly to a city.', 'Lifted countries.',
  'Spotlight.', 'War room.', 'Country slabs.', 'Ottoman sea chart.', 'Number map.',
  'Trade routes and rivers.', 'Marching army.', 'Unfolding chart.', 'Day and night.',
];
export const meta = {
  title: 'Earth reel — OTTOMAN VOX', slug: 'earth-reel-ottomanvox', style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30, duration: LABELS.length * D + 0.4,
  voice: 'voice.mp3', seed: 23, captionChars: 22, brandKit: '',
  hook: { text: 'The *world*, explained', until: 1.2 },
};
const S0 = i => i * D;
const RED = '#d7342a', BLUE = '#2f6fb3', GOLD = '#c9a227';
// Population, 2023, millions (UN World Population Prospects, rounded).
const POP = { India: 1429, China: 1425, 'United States of America': 340, Indonesia: 278, Pakistan: 240, Nigeria: 224, Brazil: 216, Bangladesh: 173,
  Russia: 144, Mexico: 128, Ethiopia: 127, Japan: 124, Philippines: 117, Egypt: 113, 'Dem. Rep. Congo': 102, Vietnam: 99, Iran: 89, Turkey: 85,
  Germany: 84, Thailand: 72, 'United Kingdom': 68, Tanzania: 67, France: 65, 'South Africa': 60, Italy: 59, Kenya: 55, Myanmar: 54, Colombia: 52,
  'South Korea': 52, Uganda: 49, Sudan: 48, Spain: 47, Argentina: 46, Algeria: 46, Iraq: 45, Afghanistan: 42, Poland: 41, Canada: 39, Morocco: 38,
  'Saudi Arabia': 37, Ukraine: 37, Angola: 37, Uzbekistan: 35, Peru: 34, Malaysia: 34, Ghana: 34, Mozambique: 34, Yemen: 34, Nepal: 31,
  Venezuela: 29, Australia: 26, Kazakhstan: 20, Chile: 20, Netherlands: 18, Sweden: 11, Greece: 10, Portugal: 10, Norway: 5.5, Mongolia: 3.4 };

export const scenes = [
  { start: 0, title: 'The Globe', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'space');
    const r = lerp(330, 380, ease.outCubic(clamp(u / 2.4)));
    v.globe(ctx, W / 2, 470, r, { rotate: [lerp(-40, 30, ease.inOut(clamp(u / 2.6))), 25], style: 'earth', names: ['Turkey', 'Egypt', 'Russia', 'China', 'India'], nameSize: 22 });
    v.headline(ctx, 'ONE *PLANET*', W / 2, 960, 74, { at: 0.3, color: S.VP.cream });
  } },
  { start: S0(1), title: 'Flight Arc', trans: 'push', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'space');
    const cam = v.fly([{ at: 0, rotate: 'Istanbul' }, { at: 2.2, rotate: [-30, 40] }]);
    v.globe(ctx, W / 2, 500, 400, { ...cam, routes: [{ from: 'Istanbul', to: 'New York', k: tween(u, 0.2, 2.2), icon: 'plane' }],
      cities: [{ at: 'Istanbul', name: 'ISTANBUL', k: tween(u, 0, 0.5) }, { at: 'New York', name: 'NEW YORK', k: tween(u, 1.9, 2.4) }] });
  } },
  { start: S0(2), title: 'Empire Spreads', trans: 'swipe', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'lapis');
    v.globe(ctx, W / 2, 470, 380, { rotate: [25, 32], style: 'piri', spread: [{ names: 'ottomanEmpire', color: '#c4371f', k: tween(u, 0.2, 2.3, ease.linear), from: 'Istanbul', reach: 520 }],
      cities: [{ at: 'Istanbul', k: 1 }] });
    v.headline(ctx, '1453 → 1683', W / 2, 960, 62, { at: 0.2, color: S.P.goldLight, font: S.v.FONT.mono });
  } },
  { start: S0(3), title: 'Fly To A City', trans: 'push', draw(ctx, u, S) {
    const { W, H, v } = S;
    const cam = v.fly([{ at: 0, center: [10, 40], span: 110 }, { at: 2.2, center: 'Vienna', span: 18 }]);
    v.map(ctx, 0, 0, W, H, { ...cam, style: 'atlas', names: true, nameSize: 22, compass: { k: tween(u, 0.1, 0.6) },
      cities: [{ at: 'Vienna', name: 'VIENNA', k: tween(u, 1.6, 2.2), pulse: true }] });
  } },
  { start: S0(4), title: 'Lifted Countries', trans: 'slide', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [17, 46], span: 26, style: 'atlas', names: ['Germany', 'Italy', 'Poland', 'Romania', 'Serbia'], nameSize: 22,
      lift: 'austriaHungary', liftK: tween(u, 0.3, 1.0), highlight: { Austria: RED, Hungary: RED, Czechia: RED, Slovakia: RED, Slovenia: RED, Croatia: RED, 'Bosnia and Herz.': RED } });
    v.label(ctx, 'AUSTRIA-HUNGARY', 300, 180, 470, 430, tween(u, 1.0, 1.6), { mono: true });
  } },
  { start: S0(5), title: 'Spotlight', trans: 'push', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [30, 28], span: 44, style: 'earth', focus: 'Egypt', focusK: tween(u, 0.2, 0.8), names: ['Egypt'], nameSize: 34,
      cities: [{ at: 'Cairo', name: 'CAIRO', k: tween(u, 0.8, 1.4), pulse: true, dx: -90, dy: 0 }] });
  } },
  { start: S0(6), title: 'War Room', trans: 'swipe', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [20, 48], span: 46, style: 'night',
      highlight: { ...Object.fromEntries(v.REGIONS.centralPowers.map(n => [n, { color: RED, k: tween(u, 0.1, 0.6) }])), ...Object.fromEntries(['France', 'United Kingdom', 'Russia', 'Serbia', 'Belgium'].map(n => [n, { color: BLUE, k: tween(u, 0.7, 1.2) }])) },
      routes: [{ from: 'Berlin', to: 'Paris', k: tween(u, 1.2, 2.0), color: RED, bend: -0.15 }, { from: 'Vienna', to: 'Belgrade', k: tween(u, 1.4, 2.1), color: RED }] });
    v.headline(ctx, '*CENTRAL* POWERS  vs  ALLIES', W / 2, 990, 44, { at: 0.4, color: S.VP.cream, hi: RED });
  } },
  { start: S0(7), title: 'Country Slabs', trans: 'push', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'kraft');
    v.country(ctx, 'Turkey', W / 2, 270, 560, { k: tween(u, 0.1, 0.8, ease.linear), label: 'TODAY', color: RED });
    v.country(ctx, 'ottomanEmpire', W / 2, 700, 520, { k: tween(u, 0.9, 1.6, ease.linear), label: 'IN 1683 (ROUGHLY)', color: GOLD, pattern: 'tiles' });
  } },
  { start: S0(8), title: 'Sea Chart', trans: 'slide', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [20, 39], span: 26, style: 'piri', compass: { k: tween(u, 0, 0.5), x: 140, y: 920 },
      routes: [{ from: 'Istanbul', to: 'Venice', k: tween(u, 0.3, 2.3, ease.linear), icon: 'ship', via: [[26.2, 40.1], [25.2, 37.6], [22.6, 36.1], [19.6, 38.6], [18.9, 40.6], [15.2, 43.3]] }],
      cities: [{ at: 'Istanbul', name: 'ISTANBUL', k: 1 }, { at: 'Venice', name: 'VENICE', k: tween(u, 2.0, 2.5) }] });
  } },
  { start: S0(9), title: 'Number Map', trans: 'push', source: 'UN World Population Prospects, 2023', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [60, 30], span: 150, style: 'atlas', graticule: false, values: POP, valuesK: tween(u, 0.1, 2.0, ease.linear),
      scale: { log: true, from: '#fbf0c4', to: '#9c1d16' }, legend: { title: 'Population, millions', x: 60, y: 900, w: 420 }, names: ['India', 'China'], nameSize: 26 });
  } },
  { start: S0(10), title: 'Trade Routes', trans: 'slide', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [62, 30], span: 92, style: 'earth', graticule: false,
      routes: [{ path: 'silkRoad', k: tween(u, 0.1, 2.1, ease.linear), color: GOLD }, { path: 'spiceRoute', k: tween(u, 0.4, 2.4, ease.linear), color: RED }, { path: 'nile', k: tween(u, 0.2, 1.4) }],
      labels: [{ at: [88, 44], text: 'SILK ROAD', k: tween(u, 1.0, 1.4), size: 28, color: S.P.goldLight }, { at: [62, 8], text: 'SPICE ROUTE', k: tween(u, 1.4, 1.8), size: 28, color: '#fbf7ec' }] });
  } },
  { start: S0(11), title: 'Marching Army', trans: 'push', draw(ctx, u, S) {
    const { W, H, v } = S;
    v.map(ctx, 0, 0, W, H, { center: [22, 45], span: 22, style: 'atlas', names: ['Hungary', 'Serbia', 'Romania', 'Bulgaria', 'Austria'], nameSize: 22,
      routes: [{ path: 'danube', k: 1 }, { from: 'Edirne', to: 'Vienna', via: [[23.32, 42.7], 'Belgrade', 'Budapest'], k: tween(u, 0.1, 2.3, ease.linear), march: { n: 5, s: 0.24, gap: 58 } }],
      cities: [{ at: 'Vienna', name: 'VIENNA 1683', k: tween(u, 1.9, 2.4), dy: -50 }, { at: 'Edirne', k: 1 }] });
  } },
  { start: S0(12), title: 'Unfolding Chart', trans: 'swipe', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'kraft');
    v.unfold(ctx, 70, 160, W - 140, 720, tween(u, 0.1, 1.5), c => v.map(c, 70, 160, W - 140, 720, { center: [20, 39], span: 30, style: 'piri', compass: { x: 200, y: 780, r: 50 },
      routes: [{ path: 'istanbulVenice', k: tween(u, 1.3, 2.5, ease.linear) }], cities: [{ at: 'Istanbul', name: 'ISTANBUL', k: tween(u, 1.4, 1.9) }] }));
  } },
  { start: S0(13), title: 'Day And Night', trans: 'push', draw(ctx, u, S) {
    const { W, v } = S; v.board(ctx, 'space');
    v.globe(ctx, W / 2, 480, 400, { rotate: [10, 30], style: 'earth', sun: [lerp(110, -60, ease.inOut(clamp(u / 2.6))), 10],
      cities: [{ at: 'London', name: 'LONDON', k: tween(u, 0.3, 0.8) }, { at: 'Tokyo', name: 'TOKYO', k: tween(u, 0.6, 1.1) }] });
  } },
];
export const sfx = [
  { t: 0.15, type: 'swish', gain: 0.5 },
  { t: S0(1) + 0.2, type: 'swish', gain: 0.4 }, { t: S0(1) + 2.1, type: 'pin', gain: 0.5 },
  { t: S0(2) + 0.3, type: 'stamp', gain: 0.4 },
  { t: S0(3) + 0.2, type: 'swish', gain: 0.4 }, { t: S0(3) + 1.7, type: 'pin', gain: 0.6 },
  { t: S0(4) + 0.3, type: 'paper', gain: 0.5 }, { t: S0(4) + 1.0, type: 'marker', gain: 0.4 },
  { t: S0(5) + 0.3, type: 'scan', gain: 0.5 }, { t: S0(5) + 0.9, type: 'pin', gain: 0.5 },
  { t: S0(6) + 0.1, type: 'hit', gain: 0.5 }, { t: S0(6) + 1.3, type: 'marker', gain: 0.4 },
  { t: S0(7) + 0.15, type: 'stamp', gain: 0.5 }, { t: S0(7) + 0.95, type: 'stamp', gain: 0.5 },
  { t: S0(8) + 0.3, type: 'marker', gain: 0.4 }, { t: S0(8) + 2.0, type: 'pin', gain: 0.5 },
  { t: S0(9) + 0.2, type: 'counter', gain: 0.5 },
  { t: S0(10) + 0.2, type: 'marker', gain: 0.4 }, { t: S0(10) + 1.1, type: 'pop', gain: 0.4 },
  { t: S0(11) + 0.2, type: 'swish', gain: 0.4 }, { t: S0(11) + 2.0, type: 'pin', gain: 0.5 },
  { t: S0(12) + 0.1, type: 'paper', gain: 0.6 }, { t: S0(12) + 1.4, type: 'marker', gain: 0.4 },
  { t: S0(13) + 0.3, type: 'pop', gain: 0.4 }, { t: S0(13) + 0.6, type: 'pop', gain: 0.4 },
];
export const music = { kit: 'vox', bpm: 100, root: 'D', maqam: 'hicaz', gain: 0.3, sections: [{ from: 0, to: 7.8, mood: 'groove' }, { from: 7.8, to: 18.2, mood: 'drive' }, { from: 18.2, to: 23.4, mood: 'tense' }, { from: 23.4, to: 33.8, mood: 'triumph' }, { from: 33.8, to: 36.8, mood: 'end' }] };
