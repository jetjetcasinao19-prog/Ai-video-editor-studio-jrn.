// "How the Olympic Games Started" — OTTOMAN VOX: Olympia, 776 BC, a festival
// for Zeus, one sprint, olive wreaths instead of gold, the end in the Roman era
// and the return in Athens, 1896. Ottoman-miniature cutouts on a Vox research
// board: a black-figure amphora, a long timeline, real maps of Greece, a temple.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - 776 BC: the traditional date of the first recorded Games at Olympia, held
//   in the sanctuary of Zeus. The first event was the stadion, a sprint of
//   about 192 m.
// - The statue of Zeus at Olympia (by Phidias, c. 435 BC) was one of the Seven
//   Wonders of the Ancient World.
// - Athletes came from Greek city-states across the Greek world.
// - Winners received a kotinos: a wreath cut from the sacred olive tree.
// - The ancient Games ended in the Roman era, traditionally c. AD 393 under
//   Emperor Theodosius I.
// - 1896: the first modern Games, Athens, in the Panathenaic Stadium.
// Sources: Olympics.com (IOC); Britannica.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Olympic Games Started',
  slug: 'olympics-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 64.0,
  voice: 'voice.mp3',
  seed: 149,
  captionChars: 18,
  hook: { text: 'The prize? An *OLIVE* wreath', label: 'OLYMPICS', until: 4.5, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 61.4 },
  freezes: [{ t: 41.5, dur: 0.85, label: 'NO GOLD. JUST OLIVES.', y: 0.26 }],
};

// ---------- the cast ----------
const ATHLETES = [
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#c4371f', hat: 'cap', hatColor: '#3a2a20', beard: 'short' },
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#20408f', hat: 'cap', hatColor: '#6b4a32', beard: 'none' },
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#3d8458', hat: 'cap', hatColor: '#2a1c12', beard: 'short', mustache: true },
  { robe: '#f8f2e2', inner: '#ecd57a', sash: '#d6973a', hat: 'cap', hatColor: '#8a5a34', beard: 'none' },
];
const JUDGE = { robe: '#7a2e22', inner: '#ecd57a', sash: '#c9a227', hat: 'cap', hatColor: '#cfc6b4', beard: 'long', beardColor: '#cfc6b4' };
const EMPEROR = { robe: '#5a2a5a', robeP: 'dots', robePc: '#c9a227', inner: '#ecd57a', sash: '#c9a227', hat: 'crown', beard: 'short', beardColor: '#3a2a20' };
const COUBERTIN = { robe: '#26221e', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#3a2a20', beard: 'none', mustache: true };
const TERRA = '#d9743a', TERRA_D = '#a8521f', BLACKFIG = '#1d1612', OLIVE = '#6d7d39', RED = '#d7342a', MARBLE = '#f1ede4';

// ---------- props drawn for this story ----------
// A black-figure runner (Greek vase style): head, torso, arms and legs pumping. Feet (0,0), ~ 120·s tall.
function blackRunner(c, x, y, s = 1, ph = 0, col = BLACKFIG) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const sw = Math.sin(ph), cw = Math.cos(ph);
  c.beginPath(); c.arc(8, -108, 10, 0, TAU); c.fill();
  c.lineWidth = 12; c.beginPath(); c.moveTo(6, -96); c.lineTo(0, -58); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(4, -88); c.lineTo(4 + sw * 26, -72); c.lineTo(10 + sw * 40, -84 - cw * 6); c.stroke();
  c.beginPath(); c.moveTo(4, -88); c.lineTo(4 - sw * 26, -74); c.lineTo(-6 - sw * 38, -60); c.stroke();
  c.lineWidth = 10; c.beginPath(); c.moveTo(0, -58); c.lineTo(sw * 24, -30); c.lineTo(sw * 20 + 6, 0); c.stroke();
  c.beginPath(); c.moveTo(0, -58); c.lineTo(-sw * 26, -34); c.lineTo(-sw * 38 - 4, -10); c.stroke();
  c.restore();
}
// A black-figure amphora with a band of runners. Base centre (0,0), ~ 520·s tall.
function amphora(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  const body = () => { c.beginPath(); c.moveTo(-60, -520); c.lineTo(60, -520); c.lineTo(52, -440); c.bezierCurveTo(200, -380, 210, -140, 90, -40); c.lineTo(70, 0); c.lineTo(-70, 0); c.lineTo(-90, -40); c.bezierCurveTo(-210, -140, -200, -380, -52, -440); c.closePath(); };
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 52, -470); c.bezierCurveTo(sd * 150, -500, sd * 160, -400, sd * 120, -380); k.stroke(c, P.ink, 18); k.stroke(c, TERRA, 12); }
  body(); k.fillStroke(c, TERRA, P.ink, 4);
  c.save(); body(); c.clip();
  c.fillStyle = BLACKFIG; c.fillRect(-220, -440, 440, 40); c.fillRect(-220, -120, 440, 80);
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-200 + i * 36, -440); c.lineTo(-182 + i * 36, -470); c.lineTo(-164 + i * 36, -440); c.fill(); }
  for (let i = 0; i < 4; i++) blackRunner(c, -150 + i * 92 + Math.sin(t * 2) * 4, -150, 1.0, t * 8 + i * 1.2);
  c.fillStyle = TERRA_D; for (let i = 0; i < 16; i++) c.fillRect(-200 + i * 26, -100, 12, 40);
  c.restore();
  c.restore();
}
// A Doric temple (the Temple of Zeus at Olympia). Base centre (0,0), ~ 700·s wide.
function temple(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 0; i < 3; i++) k.rect(c, -340 + i * 14, -i * 20 - 20, 680 - i * 28, 20, '#e4ddcc', P.ink, 2.5);
  for (let i = 0; i < 6; i++) { const x = -270 + i * 108; k.rect(c, x - 26, -320, 52, 260, MARBLE, P.ink, 3); for (let f = 1; f < 4; f++) { c.beginPath(); c.moveTo(x - 26 + f * 13, -316); c.lineTo(x - 26 + f * 13, -64); k.stroke(c, 'rgba(120,110,95,0.35)', 2); } k.rect(c, x - 34, -336, 68, 16, '#e4ddcc', P.ink, 2); }
  k.rect(c, -320, -380, 640, 44, '#e4ddcc', P.ink, 3);
  for (let i = 0; i < 16; i++) k.rect(c, -310 + i * 40, -376, 14, 36, '#c8beaa', null);
  k.poly(c, [[-330, -380], [330, -380], [0, -480]], MARBLE, P.ink, 3.5);
  k.poly(c, [[-270, -390], [270, -390], [0, -466]], '#3f68bd', null);
  c.restore();
}
// Zeus enthroned (the chryselephantine statue): figure on a gold throne. Feet (0,0).
function zeus(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -150, -420, 300, 420, P.goldDark, P.ink, 4);
  k.rect(c, -130, -400, 260, 380, P.gold, P.ink, 2);
  k.figure(c, 0, 0, { robe: P.goldLight, robeP: 'cintamani', robePc: P.gold, inner: '#f1d1a8', sash: P.goldDark, hat: 'crown', beard: 'long', beardColor: '#e8e2d4', s: 1.3, kneel: true, armF: [-1.6, 0.2], armB: [-0.3, 0.4], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(0, -160); k.stroke(cc, P.goldDark, 8); k.circle(cc, 0, -170, 14, P.goldLight, P.ink, 2); } });
  c.restore();
}
// An olive wreath (kotinos). Centre (0,0), radius r.
function wreath(c, k, r, kk = 1) {
  const P = k.P, n = Math.floor(28 * clamp(kk));
  c.beginPath(); c.arc(0, 0, r, Math.PI * 0.62, Math.PI * 2.38); k.stroke(c, '#5a4a2a', 6);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 0.62 + i / 28 * Math.PI * 1.76, x = Math.cos(a) * r, y = Math.sin(a) * r;
    for (const sd of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2 + sd * 0.7); c.beginPath(); c.ellipse(0, -16, 6, 18, 0, 0, TAU); k.fillStroke(c, sd > 0 ? OLIVE : '#8a9a52', P.ink, 1.3); c.restore(); }
  }
}
// A gold medal on a ribbon. Centre (0,0), radius r.
function goldMedal(c, k, r) {
  const P = k.P;
  c.beginPath(); c.moveTo(-r * 0.35, -r * 0.9); c.lineTo(-r * 0.55, -r * 2.2); c.lineTo(-r * 0.1, -r * 2.2); c.lineTo(0, -r * 0.95); c.lineTo(r * 0.1, -r * 2.2); c.lineTo(r * 0.55, -r * 2.2); c.lineTo(r * 0.35, -r * 0.9); c.closePath(); k.fillStroke(c, '#20408f', P.ink, 3);
  const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, P.goldLight); g.addColorStop(1, P.goldDark);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = g; c.fill(); k.stroke(c, P.goldDeep, 5);
  k.circle(c, 0, 0, r * 0.8, null, P.goldDeep, 2);
  c.font = `400 ${Math.round(r * 0.6)}px ArchivoBlack`; c.fillStyle = P.goldDeep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1st', 0, 4);
}
// The Panathenaic Stadium (marble horseshoe), seen from above at an angle. Centre (0,0).
function stadium(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-340 + i * 12, 240); c.lineTo(-340 + i * 12, -60); c.ellipse(0, -60, 340 - i * 12, 200 - i * 10, 0, Math.PI, 0); c.lineTo(340 - i * 12, 240); k.stroke(c, i % 2 ? '#e4ddcc' : MARBLE, 14); }
  c.beginPath(); c.moveTo(-240, 240); c.lineTo(-240, -60); c.ellipse(0, -60, 240, 120, 0, Math.PI, 0); c.lineTo(240, 240); c.closePath(); k.fillStroke(c, '#c9a878', P.ink, 3);
  c.beginPath(); c.moveTo(-200, 240); c.lineTo(-200, -60); c.ellipse(0, -60, 200, 92, 0, Math.PI, 0); c.lineTo(200, 240); k.stroke(c, '#f8f2e2', 4);
  c.restore();
}

export const scenes = [
  { // 0.02 "Imagine competing in a sporting event…"
    start: 0, title: 'The Olympic Games',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sp = S.at('sporting');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.6)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(217,116,58,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 680, { w: 560, h: 680, ox: 280, oy: 640, at: -0.12, enter: 'slap', border: 13, rot: -0.03 }, c => amphora(c, k, 1.15, S.t));
      v.label(ctx, 'GREEK VASE, RUNNERS', 760, 70, 620, 300, tween(u, sp - 0.2, sp + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 2.36 "…where winners became legends,…"
    start: 2.6, title: 'Legends', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, le = S.at('legends');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, W / 2, 400, u, { color: 'rgba(109,125,57,0.4)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 1010, { w: 360, h: 680, ox: 180, oy: 660, at: 0, enter: 'up', border: 11 }, c => { k.figure(c, 0, 0, { ...ATHLETES[0], s: 2.2, armF: [-2.5, 0.2], mood: 'happy' }); c.save(); c.translate(6, -600); wreath(c, k, 40, 1); c.restore(); });
      k.stamp(ctx, 'LEGEND', W / 2, 160, 80, tween(u, le - 0.05, le + 0.3), -0.12, RED);
    },
  },
  { // 4.60 "…thousands of years before modern sports even existed."
    start: 4.5, title: '2,800 Years Ago', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, th = S.at('thousands'), mo = S.at('modern');
      v.board(ctx, 'grid');
      const X0 = 90, X1 = 850, X = yr => X0 + (yr + 776) / (2026 + 776) * (X1 - X0), Y = 560;
      const kr = tween(u, 0, 1.2, ease.outCubic);
      ctx.save(); ctx.strokeStyle = v.VP.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(lerp(X0, X1, kr), Y); ctx.stroke(); ctx.restore();
      [[-776, '776 BC', RED, 0.1], [1896, '1896', P.lapis, 0.9], [2026, 'TODAY', v.VP.ink, 1.1]].forEach(([yr, txt, col, at]) => { if (u > at) { v.pin(ctx, X(yr), Y, col, 14); v.headline(ctx, txt, X(yr), Y + (yr === 1896 ? -70 : 60), 34, { at, font: v.FONT.head, maxW: 220, color: col }); } });
      v.counter(ctx, W / 2, 260, 0, 2800, tween(u, th - 0.2, th + 0.9), { size: 120, suffix: '', label: 'years ago' });
      v.headline(ctx, 'before *modern* sport', W / 2, 860, 54, { at: mo - 0.1 });
    },
  },
  { // 8.28 "This is how the Olympic Games started."
    start: 8.2, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('Olympic'), 0.05, 0.3);
      v.chapter(ctx, 1, 'The *Olympic Games*', tween(u, 0, 1.2));
    },
  },
  { // 11.92 "Around 776 BC,…"
    start: 11.75, title: '776 BC', trans: 'push', source: 'Traditional date of the first recorded Games',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('776');
      v.board(ctx, 'kraft');
      v.counter(ctx, W / 2, 420, 0, 776, tween(u, yr - 0.2, yr + 0.8), { size: 210, suffix: ' BC', comma: false, label: 'first recorded games' });
      v.cutout(ctx, W / 2, 1000, { w: 300, h: 260, ox: 150, oy: 240, at: yr + 0.6, enter: 'up', border: 8 }, c => { c.fillStyle = TERRA; c.fillRect(-140, -230, 280, 230); blackRunner(c, 0, -20, 1.6, S.t * 8); });
    },
  },
  { // 14.26 "…the first recorded Olympic Games took place…"
    start: 14.2, title: 'One Race', trans: 'whip', source: 'The stadion, about 192 m',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fi = S.at('first'), ga = S.at('Games');
      v.board(ctx, 'grid');
      S.fx.speedLines(ctx, u, 0.2, 2.4, { dir: 0, color: 'rgba(29,26,23,0.2)' });
      ctx.fillStyle = '#c9a878'; ctx.fillRect(0, 520, W, 240); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#f8f2e2'; ctx.fillRect(0, 540 + i * 48, W, 3); }
      ATHLETES.forEach((a, i) => { const x = lerp(-120, W + 80, tween(u, 0.1 + i * 0.05, 2.4 - i * 0.12)); v.cutout(ctx, x, 600 + i * 48, { w: 200, h: 340, ox: 100, oy: 330, border: 7, jitter: 0.5 }, c => k.figure(c, 0, 0, { ...a, s: 1.0, walk: S.t * 12 + i, armF: [-1.0 + Math.sin(S.t * 12 + i) * 0.6, 0.8] })); });
      v.headline(ctx, 'one race: the *stadion*', W / 2, 220, 60, { at: fi - 0.1 });
      v.label(ctx, '≈ 192 METRES', W / 2, 900, W / 2, 780, tween(u, ga, ga + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 16.58 "…in Olympia, ancient Greece."
    start: 16.55, title: 'Olympia', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ol = S.at('Olympia'), gr = S.at('Greece');
      const OLY = [21.63, 37.64];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [22.5, 38.6], span: 7, detail: '50m', highlight: { Greece: P.ochreLight },
        cities: [{ at: OLY, name: 'Olympia', k: tween(u, ol - 0.2, ol + 0.3), dy: -64 }], labels: [{ at: [22.4, 39.6], text: 'GREECE', k: tween(u, gr - 0.2, gr + 0.3), size: 44 }] });
    },
  },
  { // 19.12 "But here's something surprising."
    start: 18.95, title: 'Surprising', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('surprising'), 0.05, 0.3);
      v.chapter(ctx, 2, 'Something *surprising*', tween(u, 0, 1.2));
    },
  },
  { // 20.98 "These games weren't just about winning medals."
    start: 20.85, title: 'Not Just Winning', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wi = S.at('winning'), me = S.at('medals');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 560, { w: 400, h: 600, ox: 200, oy: 220, at: 0, enter: 'drop', border: 10 }, c => goldMedal(c, k, 150));
      v.headline(ctx, 'not *just* about winning', W / 2, 140, 60, { at: wi - 0.2 });
      v.underline(ctx, 200, 190, 540, tween(u, me - 0.1, me + 0.3));
    },
  },
  { // 23.92 "They were held as part of a religious festival honoring Zeus,…"
    start: 23.8, title: 'A Festival for Zeus', trans: 'push', source: 'Sanctuary of Zeus, Olympia',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('religious'), ze = S.at('Zeus');
      v.board(ctx, 'kraft');
      k.goldSky(ctx, 0, 0, W, 600, S.t);
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.8)), W / 2, 560);
      v.cutout(ctx, W / 2, 800, { w: 800, h: 560, ox: 400, oy: 520, at: 0, enter: 'up', border: 11 }, c => temple(c, k, 1.05));
      [0, 1, 2].forEach(i => v.cutout(ctx, 160 + i * 300, 1050, { w: 220, h: 380, ox: 110, oy: 360, at: re - 0.3 + i * 0.12, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...ATHLETES[i], s: 1.1, walk: S.t * 5 + i, armF: [-1.2, 0.4], hold: i === 1 ? cc => wreath(cc, k, 18, 1) : null })));
      v.label(ctx, 'TEMPLE OF ZEUS', W / 2, 120, W / 2, 300, tween(u, ze - 0.2, ze + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 27.76 "…the king of the Greek gods."
    start: 26.6, title: 'Zeus', trans: 'zoom', source: 'Statue of Zeus by Phidias, c. 435 BC',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ki = S.at('king'), go = S.at('gods');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 400, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 940, { w: 420, h: 620, ox: 210, oy: 600, at: 0, enter: 'up', border: 11 }, c => zeus(c, k, 1.25));
      v.label(ctx, 'KING OF THE GODS', 760, 120, 560, 380, tween(u, ki - 0.1, ki + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      v.label(ctx, 'A WONDER OF THE WORLD', 220, 1010, 380, 760, tween(u, go, go + 0.4), { color: RED, mono: true, size: 20 });
    },
  },
  { // 30.32 "Athletes traveled from different Greek communities…"
    start: 29.9, title: 'From Every City', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('traveled'), co = S.at('communities');
      const OLY = [21.63, 37.64];
      const FROM = [[23.73, 37.98, 'Athens'], [22.43, 37.07, 'Sparta'], [15.29, 37.07, 'Syracuse'], [27.28, 37.53, 'Miletus'], [22.94, 40.64, 'Thessaloniki']];
      S.cam(lerp(1.1, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [21.5, 38.4], span: 15, detail: '50m', highlight: { Greece: P.ochreLight },
        routes: FROM.map(([lon, lat], i) => ({ from: [lon, lat], to: OLY, k: tween(u, tr - 0.2 + i * 0.12, tr + 0.5 + i * 0.12), bend: 0.2, color: RED, lw: 5 })),
        cities: [{ at: OLY, name: 'Olympia', k: 1, dy: 54 }, ...FROM.map(([lon, lat, name], i) => ({ at: [lon, lat], name, k: tween(u, tr + i * 0.12, tr + 0.3 + i * 0.12), dy: -50 }))] });
      v.headline(ctx, 'Greek *city-states*', W / 2, 990, 54, { at: co - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 32.54 "…to compete in events like running."
    start: 32.5, title: 'Running', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ev = S.at('events'), ru = S.at('running');
      ctx.fillStyle = TERRA; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = BLACKFIG; ctx.fillRect(0, 160, W, 30); ctx.fillRect(0, 840, W, 30);
      S.fx.speedLines(ctx, u, ru - 0.6, ru + 1.0, { dir: 0, color: 'rgba(29,22,18,0.3)' });
      for (let i = 0; i < 5; i++) blackRunner(ctx, lerp(-100, W + 100, ((u * 0.35 + i * 0.22) % 1)), 760, 2.6, S.t * 10 + i);
      v.headline(ctx, 'events like *running*', W / 2, 960, 56, { at: ev, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 35.26 "And unlike today's Olympics,…"
    start: 35.1, title: "Today's Olympics", trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, to = S.at("today's");
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 520, u, { color: 'rgba(236,213,122,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 560, { w: 420, h: 620, ox: 210, oy: 230, at: 0, enter: 'drop', border: 10 }, c => goldMedal(c, k, 160));
      v.label(ctx, 'TODAY: GOLD', 760, 960, 600, 680, tween(u, to, to + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 37.16 "…winners didn't receive gold medals."
    start: 37.1, title: 'No Gold', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, di = S.at("didn't"), go = S.at('gold');
      v.board(ctx, 'slate');
      S.fx.shake(ctx, u, di + 0.1, 6, 0.3);
      v.cutout(ctx, W / 2, 560, { w: 420, h: 620, ox: 210, oy: 230, at: 0, border: 10 }, c => goldMedal(c, k, 160));
      v.cross(ctx, W / 2, 560, 200, tween(u, di, di + 0.4));
      k.stamp(ctx, 'NO GOLD', W / 2, 960, 74, tween(u, go - 0.05, go + 0.3), -0.12, RED);
    },
  },
  { // 39.94 "They were crowned with olive wreaths."
    start: 39.8, title: 'An Olive Wreath', trans: 'zoom', source: 'The kotinos, from the sacred olive tree',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cr = S.at('crowned'), ol = S.at('olive');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, W / 2, 300, u, { color: 'rgba(109,125,57,0.45)', alpha: 0.45 });
      v.cutout(ctx, W / 2 + 120, 1030, { w: 340, h: 640, ox: 170, oy: 620, at: 0, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...ATHLETES[2], s: 2.0, mood: 'happy', look: -0.2 }));
      v.cutout(ctx, 260, 1040, { w: 300, h: 600, ox: 150, oy: 580, at: 0.1, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...JUDGE, s: 1.85, armF: [-2.0, 0.4] }));
      const drop = tween(u, cr - 0.2, ol + 0.3, ease.outBack);
      v.cutout(ctx, W / 2 + 128, lerp(140, 470, drop), { w: 220, h: 220, at: cr - 0.3, enter: 'pop', border: 8 }, c => wreath(c, k, 70, tween(u, cr - 0.3, ol + 0.4)));
      v.label(ctx, 'OLIVE WREATH', 220, 160, W / 2 + 60, lerp(140, 470, drop), tween(u, ol, ol + 0.4), { color: OLIVE, mono: true, size: 24 });
    },
  },
  { // 42.86 "The ancient games continued for centuries…"
    start: 42.7, title: 'Centuries', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ce = S.at('centuries');
      v.board(ctx, 'grid');
      const X0 = 90, X1 = 850, X = yr => X0 + (yr + 776) / (393 + 776) * (X1 - X0), Y = 600;
      const kr = tween(u, 0.1, ce + 0.6, ease.inOut);
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X0, Y); ctx.lineTo(lerp(X0, X1, kr), Y); ctx.stroke(); ctx.restore();
      v.pin(ctx, X0, Y, RED, 15); v.headline(ctx, '776 BC', X0 + 30, Y + 60, 36, { at: 0, font: v.FONT.head });
      if (kr > 0.98) { v.pin(ctx, X1, Y, v.VP.ink, 15); v.headline(ctx, 'AD 393', X1 - 30, Y + 60, 36, { at: 0, font: v.FONT.head }); }
      v.counter(ctx, W / 2, 330, 0, 1168, tween(u, 0.2, ce + 0.6), { size: 140, prefix: '~', label: 'years of games' });
    },
  },
  { // 45.52 "…before eventually ending in the Roman era."
    start: 45.4, title: 'The Roman Era', trans: 'slide', source: 'Traditionally under Theodosius I, c. AD 393',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, en = S.at('ending'), ro = S.at('Roman');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.5)), W / 2, 560);
      v.cutout(ctx, 640, 820, { w: 640, h: 460, ox: 320, oy: 420, at: 0, enter: 'drop', border: 10 }, c => temple(c, k, 0.8));
      v.cutout(ctx, 220, 1050, { w: 320, h: 620, ox: 160, oy: 600, at: ro - 0.4, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...EMPEROR, s: 1.9, armF: [lerp(-0.2, -1.4, tween(u, ro, ro + 0.4, ease.outBack)), -0.2], look: 0.2 }));
      k.stamp(ctx, 'THE END', 640, 300, 72, tween(u, en - 0.05, en + 0.3), -0.12, RED);
      v.label(ctx, 'ROMAN EMPEROR', 260, 160, 230, 420, tween(u, ro, ro + 0.4), { mono: true, size: 22 });
    },
  },
  { // 48.38 "Then, in 1896,…"
    start: 47.95, title: '1896', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1896');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 420, 393, 1896, tween(u, 0.1, yr + 0.5), { size: 200, comma: false });
      v.headline(ctx, 'about *1,500* years later', W / 2, 700, 54, { at: yr - 0.2 });
    },
  },
  { // 50.70 "…the modern Olympic Games returned in Athens, Greece."
    start: 50.45, title: 'Athens, 1896', trans: 'zoom', source: 'Panathenaic Stadium, Athens',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('returned'), at = S.at('Athens');
      v.board(ctx, 'cream');
      k.goldSky(ctx, 0, 0, W, 360, S.t);
      S.cam(lerp(1.0, 1.08, tween(u, 0, 4)), W / 2, 560);
      v.cutout(ctx, W / 2, 660, { w: 760, h: 520, at: 0, enter: 'up', border: 11 }, c => stadium(c, k, 1.0));
      v.cutout(ctx, 820, 1040, { w: 220, h: 420, ox: 110, oy: 400, at: re - 0.2, enter: 'right', border: 8 }, c => k.figure(c, 0, 0, { ...COUBERTIN, s: 1.3, face: -1, armF: [-1.0, 0.4] }));
      v.label(ctx, 'PANATHENAIC STADIUM', W / 2, 140, W / 2, 360, tween(u, at - 0.2, at + 0.3), { color: RED, mono: true, size: 22 });
      v.label(ctx, 'PIERRE DE COUBERTIN', 360, 1010, 760, 840, tween(u, re + 0.2, re + 0.6), { mono: true, size: 20 });
    },
  },
  { // 54.82 "From an ancient sporting festival…"
    start: 54.5, title: 'Ancient to Modern', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, an = S.at('ancient'), fe = S.at('festival');
      v.board(ctx, 'cream');
      v.cutout(ctx, 250, 760, { w: 320, h: 420, ox: 160, oy: 400, at: 0, enter: 'drop', border: 9 }, c => amphora(c, k, 0.65, S.t));
      v.label(ctx, '776 BC', 250, 900, 250, 780, tween(u, an - 0.1, an + 0.3), { mono: true, size: 22 });
      v.arrow(ctx, 420, 580, 540, 580, tween(u, fe - 0.3, fe + 0.2), RED, 9, -0.3);
      v.cutout(ctx, 720, 600, { w: 400, h: 320, at: fe - 0.2, enter: 'pop', border: 9 }, c => stadium(c, k, 0.48));
      v.label(ctx, '1896', 720, 900, 720, 760, tween(u, fe, fe + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 56.64 "…to a worldwide event."
    start: 56.6, title: 'Worldwide', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('worldwide');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 28], span: 330, detail: '110m', highlight: { Greece: RED } });
      const R = rng(8), cities = [[-118, 34], [-87, 42], [-74, 41], [-99, 19], [-46, -23], [-0.1, 51.5], [2.3, 48.8], [13.4, 52.5], [37.6, 55.7], [31, 30], [28, -26], [77, 28], [121, 31], [139.7, 35.7], [151, -34], [103.8, 1.35], [126.9, 37.5], [-58, -34.6], [3.4, 6.5], [-79, 43.6]];
      cities.forEach(([lon, lat], i) => { const at = wo - 0.6 + i * 0.06 + R() * 0.05; if (u < at) return; const [x, y] = pr([lon, lat]), p = ease.outBack(clamp((u - at) / 0.3)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); v.pin(ctx, 0, 0, i % 3 ? RED : v.VP.hi, 12); ctx.restore(); });
      v.headline(ctx, 'a *worldwide* event', W / 2, 860, 60, { at: wo, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 59.68 outro: "Every legend has a beginning."
    start: 59.4, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.3, maxW: 820 });
      const art = [c => amphora(c, k, 0.36, 0), c => { c.translate(0, -90); wreath(c, k, 55, 1); }, c => { c.translate(0, -100); stadium(c, k, 0.24); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.6 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.2, type: 'crowd', gain: 0.25 }, { t: 1.3, type: 'marker', gain: 0.35 },
  { t: 2.7, type: 'swish', gain: 0.3 }, { t: 3.3, type: 'stamp', gain: 0.5 }, { t: 3.4, type: 'applause', gain: 0.3 },
  { t: 4.6, type: 'marker', gain: 0.35 }, { t: 5.0, type: 'counter', gain: 0.45 }, { t: 6.0, type: 'pin', gain: 0.35 }, { t: 6.4, type: 'marker', gain: 0.35 },
  { t: 9.4, type: 'hit', gain: 0.5 },
  { t: 12.1, type: 'counter', gain: 0.45 }, { t: 13.3, type: 'ding', gain: 0.35 }, { t: 13.9, type: 'pop', gain: 0.35 },
  { t: 14.3, type: 'footsteps', gain: 0.4 }, { t: 14.4, type: 'whoosh', gain: 0.35 }, { t: 15.2, type: 'marker', gain: 0.35 },
  { t: 16.7, type: 'pin', gain: 0.4 }, { t: 17.9, type: 'marker', gain: 0.35 },
  { t: 19.2, type: 'reverse', gain: 0.3 }, { t: 19.76, type: 'hit', gain: 0.5 },
  { t: 20.9, type: 'sparkle', gain: 0.3 }, { t: 22.84, type: 'marker', gain: 0.4 },
  { t: 23.9, type: 'swish', gain: 0.3 }, { t: 24.6, type: 'footsteps', gain: 0.3 }, { t: 26.1, type: 'zil', gain: 0.3 }, { t: 26.7, type: 'marker', gain: 0.35 },
  { t: 26.7, type: 'gong', gain: 0.35 }, { t: 27.9, type: 'marker', gain: 0.35 }, { t: 28.9, type: 'sparkle', gain: 0.3 },
  { t: 30.0, type: 'whoosh', gain: 0.3 }, { t: 30.7, type: 'pin', gain: 0.35 }, { t: 31.0, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 31.3, type: 'pin', gain: 0.35, pitch: 0.9 },
  { t: 32.6, type: 'footsteps', gain: 0.45 }, { t: 33.5, type: 'crowd', gain: 0.35 }, { t: 34.1, type: 'whoosh', gain: 0.35 },
  { t: 35.2, type: 'sparkle', gain: 0.35 }, { t: 36.2, type: 'marker', gain: 0.35 },
  { t: 37.4, type: 'buzzer', gain: 0.3 }, { t: 37.5, type: 'marker', gain: 0.4 }, { t: 38.4, type: 'stamp', gain: 0.55 },
  { t: 39.9, type: 'swish', gain: 0.3 }, { t: 40.3, type: 'pop', gain: 0.35 }, { t: 41.0, type: 'chime', gain: 0.4 },
  { t: 42.8, type: 'marker', gain: 0.4 }, { t: 43.2, type: 'counter', gain: 0.4 },
  { t: 45.5, type: 'swish', gain: 0.3 }, { t: 46.1, type: 'stamp', gain: 0.55 }, { t: 47.0, type: 'gong', gain: 0.3, pitch: 0.7 },
  { t: 48.0, type: 'counter', gain: 0.45 }, { t: 49.0, type: 'whoosh', gain: 0.3 },
  { t: 50.6, type: 'crowd', gain: 0.35 }, { t: 51.9, type: 'applause', gain: 0.35 }, { t: 52.7, type: 'marker', gain: 0.35 },
  { t: 54.6, type: 'swish', gain: 0.3 }, { t: 55.9, type: 'marker', gain: 0.35 },
  { t: 56.7, type: 'zoom', gain: 0.3 }, { t: 57.2, type: 'pin', gain: 0.35 }, { t: 57.5, type: 'pin', gain: 0.35, pitch: 1.2 },
  { t: 59.7, type: 'strum', gain: 0.45 }, { t: 60.5, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 8.2, mood: 'groove' }, { from: 8.2, to: 11.75, mood: 'tense' },
    { from: 11.75, to: 18.95, mood: 'drive' }, { from: 18.95, to: 20.85, mood: 'tense' }, { from: 20.85, to: 35.1, mood: 'groove' },
    { from: 35.1, to: 42.7, mood: 'drive' }, { from: 42.7, to: 47.95, mood: 'sad' }, { from: 47.95, to: 59.4, mood: 'triumph' }, { from: 59.4, to: 64.0, mood: 'end' },
  ],
};
