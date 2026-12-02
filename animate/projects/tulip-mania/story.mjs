// "How Tulip Mania Started" — the first OTTOMAN VOX short: Ottoman miniature
// figures, explained like a Vox video (cutouts on a research board, archive
// prints, a real map, a counter, a chart that crashes, highlighter + marker).
// u = seconds since the scene started; S.at('word') = when that word is said.
import { clamp, lerp, ease, tween, rng, TAU, pop } from '../../lib/core.mjs';
import { land, interior } from '../../styles/ottoman/scenes.mjs';

export const meta = {
  title: 'How Tulip Mania Started',
  slug: 'tulip-mania-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 41.4,
  voice: 'voice.mp3',
  seed: 37,
  captionChars: 18,
  hook: { text: 'Named after a *TURBAN*', label: 'TULIPS' },
  brandKit: '', // The Origin of Things (brand/): logo, handle, tagline, outro text
  outro: { at: 39.4 },
};

// ---- the cast (Ottoman kit figures) ----
const SULTAN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', plume: '#20408f', beard: 'short', beardColor: '#3a2a20', mustache: true };
const BUSBECQ = { robe: '#26221e', inner: '#f7eed6', sash: '#8f6c14', hat: 'cap', hatColor: '#26221e', beard: 'long', beardColor: '#6b4a32' };
const CLUSIUS = { robe: '#3d6b4f', robeP: 'dots', robePc: '#b9c98a', inner: '#f7eed6', sash: '#26221e', hat: 'cap', hatColor: '#3a2a20', beard: 'long', beardColor: '#cfc6b4', glasses: true };
const DUTCH = [
  { robe: '#26221e', inner: '#f8f2e2', sash: '#8f6c14', hat: 'cap', hatColor: '#1d1a17', beard: 'short', mustache: true },
  { robe: '#5a3b26', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#3a2a20', beard: 'none' },
  { robe: '#2f4a6b', inner: '#f8f2e2', sash: '#c4371f', hat: 'cap', hatColor: '#1d1a17', beard: 'short', beardColor: '#8a5a2b' },
];

// where "tülbend" sits on the dictionary clipping (the magnifying glass looks there)
const LENS = [440, 735];

// ---- props drawn for this story ----
// The Ottoman tulip (lale): slender almond petals. flamed = the red-and-white
// "broken" Semper Augustus. Base of the stem at (0,0), about 520·s tall.
function bigTulip(c, k, s = 1, o = {}) {
  const P = k.P, col = o.color || P.verm;
  c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -200, 0, -380); k.stroke(c, P.greenDark, 12);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(sd * 120, -120, sd * 60, -300); c.quadraticCurveTo(sd * 40, -150, 0, -20); k.fillStroke(c, sd < 0 ? P.green : P.greenDark, P.ink, 3); }
  c.translate(0, -380);
  const petals = [[-38, -0.22, 0.92], [38, 0.22, 0.92], [0, 0, 1.05]];
  for (const [dx, rot, sc] of petals) {
    c.save(); c.translate(dx * 0.6, 0); c.rotate(rot);
    c.beginPath(); c.moveTo(-34 * sc, 0); c.bezierCurveTo(-60 * sc, -90 * sc, -16 * sc, -150 * sc, 0, -190 * sc); c.bezierCurveTo(16 * sc, -150 * sc, 60 * sc, -90 * sc, 34 * sc, 0); c.quadraticCurveTo(0, 22, -34 * sc, 0); c.closePath();
    k.fillStroke(c, o.flamed ? P.white : dx ? k.shade(col, -0.12) : col, P.ink, 3.2);
    if (o.flamed) { // red flames feathering up the white petals
      c.save(); c.clip();
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 12, 10); c.bezierCurveTo(i * 16, -60, i * 6 + 10, -110, i * 4, -175); c.lineWidth = 7 - Math.abs(i); c.strokeStyle = P.verm; c.lineCap = 'round'; c.stroke(); }
      c.restore();
    }
    c.restore();
  }
  c.restore();
}
// An Ottoman turban: white wraps, red kavuk crown, gold jewel and a plume.
function turban(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-40, -150); c.quadraticCurveTo(0, -330, 40, -150); k.fillStroke(c, P.verm, P.ink, 3);
  c.beginPath(); c.ellipse(0, -100, 150, 110, 0, 0, TAU); k.fillStroke(c, P.white, P.ink, 4);
  c.save(); c.beginPath(); c.ellipse(0, -100, 150, 110, 0, 0, TAU); c.clip();
  for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 34 - 60, -220); c.quadraticCurveTo(i * 30 + 30, -100, i * 36 - 20, 20); c.lineWidth = 3; c.strokeStyle = 'rgba(110,100,90,0.5)'; c.stroke(); }
  c.restore();
  k.circle(c, 0, -120, 22, P.goldLight, P.goldDeep, 3); k.circle(c, 0, -120, 10, P.verm, P.ink, 1.5);
  c.beginPath(); c.moveTo(4, -140); c.quadraticCurveTo(40, -260, 20, -330); c.quadraticCurveTo(0, -250, -8, -142); k.fillStroke(c, P.lapis, P.ink, 2.5);
  c.restore();
}
// A tall Amsterdam canal house with a stepped gable, base at (0,0).
function canalHouse(c, k, s = 1, wall = '#8e2414') {
  const P = k.P; c.save(); c.scale(s, s);
  const w = 200, h = 420;
  const outline = [[-w / 2, 0], [-w / 2, -h], [-w / 2 + 30, -h], [-w / 2 + 30, -h - 40], [-w / 2 + 60, -h - 40], [-w / 2 + 60, -h - 80], [-w / 2 + 90, -h - 80], [-w / 2 + 90, -h - 120], [w / 2 - 90, -h - 120], [w / 2 - 90, -h - 80], [w / 2 - 60, -h - 80], [w / 2 - 60, -h - 40], [w / 2 - 30, -h - 40], [w / 2 - 30, -h], [w / 2, -h], [w / 2, 0]];
  k.poly(c, outline, wall, P.ink, 4);
  for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) { const x = -w / 2 + 26 + q * 56, y = -h + 30 + r * 76; k.rect(c, x, y, 36, 52, '#f7eed6', P.ink, 2.5); c.beginPath(); c.moveTo(x + 18, y); c.lineTo(x + 18, y + 52); c.moveTo(x, y + 26); c.lineTo(x + 36, y + 26); k.stroke(c, P.ink, 1.5); }
  k.rect(c, -24, -64, 48, 64, P.greenDark, P.ink, 3);
  k.circle(c, 0, -h - 86, 14, P.white, P.ink, 2.5);
  c.restore();
}
// A balance beam: left pan holds a bulb, right pan the house. tilt -1..1.
function balance(c, k, tilt, left, right) {
  const P = k.P, L = 330, a = tilt * 0.18;
  k.poly(c, [[-60, 0], [60, 0], [10, -420], [-10, -420]], P.goldDark, P.ink, 3);
  k.rect(c, -140, -8, 280, 24, P.brown, P.ink, 3);
  c.save(); c.translate(0, -420); c.rotate(a);
  c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); k.stroke(c, P.goldDark, 14); k.circle(c, 0, 0, 18, P.goldLight, P.ink, 3);
  for (const [sx, draw] of [[-L, left], [L, right]]) {
    c.save(); c.translate(sx, 0); c.rotate(-a);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, 180); c.moveTo(0, 0); c.lineTo(90, 180); k.stroke(c, P.ink, 2.5);
    c.beginPath(); c.ellipse(0, 186, 110, 22, 0, 0, Math.PI); k.fillStroke(c, P.gold, P.ink, 3);
    c.translate(0, 176); draw(c); c.restore();
  }
  c.restore();
}
// A tulip bulb (onion-shaped, papery tunic).
function bulb(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -120); c.bezierCurveTo(30, -80, 80, -60, 70, -10); c.quadraticCurveTo(60, 20, 0, 22); c.quadraticCurveTo(-60, 20, -70, -10); c.bezierCurveTo(-80, -60, -30, -80, 0, -120); c.closePath();
  k.fillStroke(c, '#c99a6b', P.ink, 3.5);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -110); c.quadraticCurveTo(sd * 50, -50, sd * 26, 16); k.stroke(c, 'rgba(90,60,30,0.6)', 2.5); }
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 8, 20); c.lineTo(i * 11, 40); k.stroke(c, '#cdb48c', 2); }
  c.restore();
}

export const scenes = [
  { // 0.00 "This flower was named after a turban." — the hook: a B-roll montage,
    // a new picture on every key word (retention: 84% swiped away from one held shot)
    start: 0, title: 'Tulips',
    shots: [
      { // 0.00 "This flower" — the subject BIG on frame 0
        draw(ctx, u, S) {
          const { k, P, W, v } = S;
          v.board(ctx, 'kraft');
          S.cam(lerp(1.12, 1.04, tween(u, 0, 0.4, ease.outCubic)), W / 2, 700);
          v.cutout(ctx, W / 2, 1120, { w: 420, h: 760, ox: 210, oy: 720, at: -0.12, enter: 'slap', border: 12, rot: -0.04 }, c => bigTulip(c, k, 1.12, { color: P.verm }));
          S.fx.impact(ctx, u, 0, W / 2, 610, { r: 260, color: v.VP.ink });
        } },
      { at: 'flower', trans: 'flashcut', // 0.34 archive film: the Sultan's tulip garden
        draw(ctx, u, S) {
          const { k, P, W, H, v } = S;
          v.film(ctx, (c, w, h) => {
            land(c, { ...S, W: w, H: h }, { horizon: 380, seed: 21, clouds: 2 });
            k.dome(c, w * 0.62, 420, 110); k.cypress(c, 90, 430, 300, S.t, 4); k.cypress(c, w - 60, 430, 330, S.t, 5);
            c.save(); c.translate(w / 2, h / 2 + 80); const z = lerp(1.0, 1.12, u / 0.6); c.scale(z, z); c.translate(-w / 2, -(h / 2 + 80));
            for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) k.tulip(c, 40 + i * 125 + (r % 2) * 60, 640 + r * 120, 1.5 + r * 0.45, [P.verm, P.rose, P.ochre][(i + r) % 3], 0, S.t + i);
            c.restore();
          }, { tone: 'color', label: 'ISTANBUL · 1500s' });
        } },
      { at: 'named', trans: 'slam', source: 'Merriam-Webster', // 0.92 the dictionary, under a magnifying glass
        draw(ctx, u, S) {
          const { W, H, v } = S;
          const page = c => {
            v.board(c, 'grid');
            v.clipping(c, W / 2, 760, 820, 520, { kind: 'news', headline: 'tulip  (n.)', headSize: 70, textSize: 36,
              lines: ['From New Latin tulipa,', 'from Turkish tülbend,', '"turban".'], hiLine: 1, hiK: tween(u, 0.15, 0.4), rot: -0.02, tape: false });
          };
          page(ctx);
          v.lens(ctx, 650, 880, 170, 1.8, page, { k: tween(u, 0.05, 0.3), sx: LENS[0], sy: LENS[1], angle: 0.7 });
        } },
      { at: 'after', trans: 'whipup', // 1.28 split: the flower… the hat
        draw(ctx, u, S) {
          const { k, P, v } = S;
          v.board(ctx, 'cork');
          v.split(ctx, [ // side by side, below the hook card
            { at: 0, label: 'TULIP', draw: (c, w, h) => { v.board(c, 'cream'); c.translate(w / 2, h - 10); bigTulip(c, k, 0.95, { color: P.verm }); } },
            { at: 0.3, label: 'TURBAN', draw: (c, w, h) => { v.board(c, 'lapis'); c.translate(w / 2, h * 0.78); turban(c, k, 0.95); } },
          ], { cols: true, gap: 22, area: [0, 430, S.W, 630] });
        } },
      { at: 'turban', trans: 'seal', // 1.86 the payoff: tulip = turban
        draw(ctx, u, S) {
          const { k, P, W, v } = S;
          v.board(ctx, 'kraft');
          S.fx.punch(ctx, u, 0.05, 0.06, 0.4, W / 2, 760);
          v.cutout(ctx, 290, 1150, { w: 380, h: 720, ox: 190, oy: 680, border: 12, rot: -0.04 }, c => bigTulip(c, k, 1.0, { color: P.verm }));
          v.cutout(ctx, 730, 1010, { w: 420, h: 460, ox: 210, oy: 380, at: 0, enter: 'slap', border: 12, rot: 0.06 }, c => turban(c, k, 1.05));
          v.headline(ctx, '=', 515, 770, 140, { at: 0.12, font: v.FONT.block, color: v.VP.red });
          v.arrow(ctx, 330, 560, 620, 700, tween(u, 0.3, 0.6), v.VP.red, 9, -0.35);
          S.fx.burst(ctx, u, 0.08, 730, 820, { kind: 'petals', n: 16 });
        } },
    ],
  },
  { // 2.88 "The tulip was the Ottomans' flower."
    start: 2.55, title: "The Sultan's Flower", trans: 'leak',
    shots: [
      { // 2.55 a film strip of Ottoman B-roll racing past
        draw(ctx, u, S) {
          const { k, P, W, H, v } = S;
          v.board(ctx, 'lapis');
          const frames = [
            (c, w, h) => { k.goldSky(c, 0, 0, w, h); c.translate(w / 2, h + 30); bigTulip(c, k, 0.62, { color: P.verm }); },
            (c, w, h) => { land(c, { ...S, W: w, H: h }, { horizon: 120, seed: 3, clouds: 1 }); k.dome(c, w / 2, h - 40, 110); k.dome(c, w / 2 - 140, h - 30, 50); k.dome(c, w / 2 + 140, h - 30, 50); },
            (c, w, h) => { c.fillStyle = k.pattern(c, 'tiles', P.white, P.lapisLight, 60); c.fillRect(0, 0, w, h); k.tulip(c, w / 2, h - 40, 3.2, P.verm); },
            (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h + 210, { ...SULTAN, s: 1.25, look: 0.3 }); },
            (c, w, h) => { c.fillStyle = P.lapisDeep; c.fillRect(0, 0, w, h); k.waves(c, 0, h - 90, w, 90, S.t); k.galley(c, w / 2, h - 80, 0.55, S.t); },
          ];
          v.filmstrip(ctx, frames, { y: 330, h: 300, speed: 420, rot: -0.07, label: 'OTTOMAN EMPIRE · 16TH C.' });
          v.filmstrip(ctx, [...frames].reverse(), { y: 790, h: 300, speed: -380, rot: -0.07, at: 0.1 });
        } },
      { at: 'Ottomans', lead: 0.12, trans: 'stack', // 3.60 an İznik tile panel printed like an archive plate
        draw(ctx, u, S) {
          const { k, P, W, v } = S;
          v.board(ctx, 'lapis');
          S.cam(lerp(1.0, 1.08, tween(u, 0, 1.4)), W / 2, 600);
          v.photo(ctx, W / 2, 540, 740, 760, { rot: 0.025, caption: 'İznik tile, 16th century', print: { mode: 'color', cell: 7 } }, (c, w, h) => {
            c.fillStyle = k.pattern(c, 'tiles', P.white, P.lapisLight, 74); c.fillRect(0, 0, w, h);
            c.fillStyle = P.white; c.fillRect(110, 80, w - 220, h - 160); k.rect(c, 110, 80, w - 220, h - 160, null, P.lapis, 10);
            c.translate(w / 2, h - 110); bigTulip(c, k, 1.05, { color: P.verm });
            c.translate(-170, 10); k.tulip(c, 0, 0, 2.2, P.verm); c.translate(340, 0); k.tulip(c, 0, 0, 2.2, P.verm);
          });
          v.label(ctx, 'LALE = TULIP', 760, 1040, 590, 760, tween(u, 0.1, 0.7), { color: P.verm, mono: true, size: 32 });
        } },
    ],
  },
  { // 5.14 "Sultans filled palace gardens with it and wore it on their turbans."
    start: 5.0, title: 'Palace Gardens', trans: 'slide', source: 'Ottoman court miniatures, 16th c.',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tb = S.at('turbans'), wore = S.at('wore');
      const zoom = tween(u, wore - 0.1, tb + 0.2, ease.inOut);
      v.dolly(ctx, [
        { z: 3, blur: 3, draw: c => { land(c, { ...S, W: W + 400, H: H + 200 }, { horizon: 420, seed: 12, clouds: 3 }); k.dome(c, 300, 470, 90); k.cypress(c, 150, 480, 260, S.t, 1); k.cypress(c, 860, 480, 300, S.t, 2); } },
        { z: 1, draw: c => {
          for (let i = 0; i < 9; i++) k.tulip(c, 80 + i * 105, 1040 + (i % 2) * 40, 1.8, [P.verm, P.ochre, P.rose][i % 3]);
          v.cutout(c, W / 2 + 40, 1060, { w: 420, h: 760, ox: 210, oy: 740, at: 0.1, enter: 'up', border: 11 }, cc => {
            k.figure(cc, 0, 0, { ...SULTAN, s: 2.05, armF: [lerp(-0.1, -1.4, tween(u, 0.6, 1.0, ease.outBack)), 0.4], hold: c3 => k.tulip(c3, 0, 10, 1.0, P.verm), look: 0.2 });
            cc.save(); cc.translate(18, -705); cc.rotate(0.25); k.tulip(cc, 0, 0, 1.25, P.verm); cc.restore(); // a tulip tucked into the turban
          });
        } },
        { z: 0.6, blur: 3, draw: c => { for (let i = 0; i < 5; i++) k.tulip(c, -40 + i * 270, H + 120, 4.2, [P.verm, P.rose, P.ochre][i % 3]); } },
      ], { from: [W / 2 - 60, H / 2 + 60, 1.0], to: [lerp(W / 2 + 30, W / 2 + 70, zoom), lerp(H / 2 + 60, 380, zoom), lerp(1.06, 1.75, zoom)], a: 0, b: 3.9 });
      if (zoom > 0.9) v.circle(ctx, W / 2 + 40, 420, 150, 140, tween(u, tb, tb + 0.5));
    },
  },
  { // 9.00 "In the 1550s, a Habsburg ambassador…"
    start: 8.9, title: 'The Ambassador', trans: 'swipe', source: "Busbecq, Turkish Letters (1581)",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, amb = S.at('ambassador'), yr = S.at('1550s');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.5)), W / 2, 640);
      v.photo(ctx, 430, 610, 560, 820, { rot: -0.035, at: 0.0, enter: 'drop', caption: 'O. G. de Busbecq' }, (c, w, h) => {
        interior(c, { ...S, W: w, H: h }, { arches: 2, window: true, carpet: false });
        k.figure(c, w / 2, h - 30, { ...BUSBECQ, s: 2.15, armF: [-0.5, 0.9], hold: cc => k.parcel(cc, 0, -10, 60, 50, 0, P.ochre) });
      });
      v.counter(ctx, 800, 1090, 1500, 1550, tween(u, yr - 0.1, yr + 0.7), { size: 96, comma: false, suffix: 's', label: 'Constantinople' });
      v.label(ctx, 'HABSBURG ENVOY', 770, 200, 470, 330, tween(u, amb, amb + 0.7), { color: v.VP.ink, size: 30 });
      v.pin(ctx, 430, 210);
    },
  },
  { // 11.42 "…sent bulbs from Istanbul to Vienna."
    start: 11.35, title: 'Istanbul → Vienna', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ist = S.at('Istanbul'), vie = S.at('Vienna');
      const IST = [28.98, 41.01], VIE = [16.37, 48.21];
      S.cam(lerp(1.2, 1.0, tween(u, 0, 1.4, ease.outCubic)), W / 2, H / 2);
      const pr = v.map(ctx, 0, 0, W, H, { center: [22.5, 44.6], span: 20, detail: '50m', highlight: { Turkey: P.verm, Austria: v.VP.hi },
        routes: [{ from: IST, to: VIE, k: tween(u, ist, vie + 0.3), bend: 0.25, ship: false }],
        cities: [{ at: IST, name: 'Istanbul', k: tween(u, ist - 0.25, ist + 0.25), dy: 54 }, { at: VIE, name: 'Vienna', k: tween(u, vie - 0.1, vie + 0.4) }] });
      // the bulbs travel as a little parcel on the route
      const p = tween(u, ist, vie + 0.3);
      if (p > 0 && p < 1) {
        const [x0, y0] = pr(IST), [x1, y1] = pr(VIE), mx = (x0 + x1) / 2 - (y1 - y0) * 0.25, my = (y0 + y1) / 2 + (x1 - x0) * 0.25, f = p;
        const bx = (1 - f) ** 2 * x0 + 2 * (1 - f) * f * mx + f * f * x1, by = (1 - f) ** 2 * y0 + 2 * (1 - f) * f * my + f * f * y1;
        v.cutout(ctx, bx, by - 54, { w: 130, h: 130, border: 6, jitter: 0 }, c => bulb(c, k, 0.6));
      }
    },
  },
  { // 13.94 "Europe named them after the Turkish word for turban."
    start: 13.85, title: 'Tülbend', trans: 'slide', source: 'Merriam-Webster; Wikipedia, "Tulip"',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tk = S.at('Turkish'), tb = S.at('turban');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 3.2)), W / 2, 560);
      v.clipping(ctx, W / 2, 470, 780, 640, { kind: 'news', masthead: 'A Dictionary of Words', date: 'ETYMOLOGY · ENTRY No. 1578', headline: 'tulip  (n.)', headSize: 64, textSize: 30,
        lines: ['From New Latin tulipa,', 'from Turkish tülbend,', '"turban; muslin" — the open', 'flower looks like a turban.'], hiLine: 1, hiK: tween(u, tk - 0.1, tk + 0.4), circleLine: 2, circleK: tween(u, tb - 0.1, tb + 0.5), rot: -0.02, at: 0, enter: 'drop' });
      v.cutout(ctx, 760, 1110, { w: 360, h: 380, ox: 180, oy: 330, at: tb - 0.2, enter: 'pop', rot: 0.08 }, c => turban(c, k, 0.85));
      v.headline(ctx, 'tülbend → *tulip*', 330, 1010, 66, { at: tk + 0.2, font: v.FONT.head });
    },
  },
  { // 17.22 "In 1593, a botanist planted them in Leiden."
    start: 17.1, title: 'Leiden · 1593', trans: 'push', source: 'Hortus botanicus Leiden',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bot = S.at('botanist'), le = S.at('Leiden');
      const LEI = [4.49, 52.16], VIE = [16.37, 48.21];
      const lift = u > le - 0.1;
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [10, 50.6], span: 18, detail: '50m', highlight: { Netherlands: v.VP.hi, Austria: '#d9cdb0' }, lift: lift ? ['Netherlands'] : [],
        routes: [{ from: VIE, to: LEI, k: tween(u, 0.1, le), bend: -0.22, color: P.verm }], cities: [{ at: VIE, name: 'Vienna', k: 1 }, { at: LEI, name: 'Leiden', k: tween(u, le - 0.15, le + 0.4), dx: 40, dy: -60 }] });
      v.cutout(ctx, 250, 1160, { w: 300, h: 560, ox: 150, oy: 540, at: bot - 0.15, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...CLUSIUS, s: 1.7, face: 1, armF: [-0.4, 1.1], hold: cc => k.tulip(cc, 0, 0, 0.9, P.verm), mood: 'happy' }));
      v.label(ctx, 'CLUSIUS, BOTANIST', 560, 860, 300, 720, tween(u, bot + 0.2, bot + 0.9), { size: 28 });
    },
  },
  { // 20.78 "Then the Dutch went wild."
    start: 20.7, title: 'Tulip Fever', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wild = S.at('wild');
      S.fx.shake(ctx, u, wild, 10, 0.4);
      v.board(ctx, 'cork');
      const R = rng(9);
      for (let i = 0; i < 16; i++) {
        const order = [5, 0, 10, 3, 14, 7, 1, 12, 9, 4, 15, 2, 11, 6, 13, 8][i], gx = order % 4, gy = Math.floor(order / 4);
        const x = 140 + gx * 240 + (R() - 0.5) * 60, y = 330 + gy * 235 + (R() - 0.5) * 40, rot = (R() - 0.5) * 0.4, at = 0.08 + i * 0.09;
        const kind = i % 3;
        if (kind === 0) v.cutout(ctx, x, y, { w: 220, h: 300, ox: 110, oy: 280, at, enter: 'slap', rot }, c => bigTulip(c, k, 0.5, { color: [P.verm, P.rose, P.ochre, P.lav][i % 4], flamed: i % 2 === 0 }));
        else if (kind === 1) v.clipping(ctx, x, y, 220, 150, { kind: 'ledger', headline: ['ƒ 1,000', 'ƒ 2,500', 'ƒ 4,200', 'SOLD'][i % 4], headSize: 34, at, enter: 'slap', rot, seed: i + 3, tape: false });
        else v.cutout(ctx, x, y + 120, { w: 200, h: 380, ox: 100, oy: 360, at, enter: 'slap', rot: rot * 0.3 }, c => k.figure(c, 0, 0, { ...DUTCH[i % 3], s: 1.1, armF: [-2.2, 0.3], mood: 'happy' }));
        if (u > at + 0.2) v.pin(ctx, x, y - 10, [v.VP.red, v.VP.hi, P.lapis][i % 3], 11);
      }
    },
  },
  { // 22.62 "By 1637…"
    start: 22.5, title: 'By 1637', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1637');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.35, tween(u, yr, yr + 1.2)), lerp(W / 2, 800, tween(u, yr, yr + 1.2)), 620);
      v.timeline(ctx, 90, 640, 820, 1550, 1650, tween(u, 0, 0.6), [{ y: 1554, text: 'Vienna', k: tween(u, 0.1, 0.4) }, { y: 1593, text: 'Leiden', k: tween(u, 0.25, 0.55) }, { y: 1637, text: 'Mania', k: tween(u, yr - 0.1, yr + 0.3), color: v.VP.red }], { step: 10 });
      v.circle(ctx, 0 + 90 + (1637 - 1550) / 100 * 820, 590, 90, 80, tween(u, yr + 0.3, yr + 0.9));
    },
  },
  { // 24.16 "…one rare bulb was priced at ten thousand guilders…"
    start: 24.05, title: 'Semper Augustus', trans: 'slide', source: 'Wikipedia, "Tulip mania" (asking price, 1637)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gu = S.at('10,000');
      v.board(ctx, 'cream');
      v.cutout(ctx, 290, 1120, { w: 360, h: 720, ox: 180, oy: 690, at: 0.0, enter: 'up', border: 12 }, c => bigTulip(c, k, 1.15, { flamed: true }));
      v.label(ctx, 'SEMPER AUGUSTUS', 330, 300, 300, 420, tween(u, 0.4, 1.0), { color: v.VP.red, size: 30 });
      v.counter(ctx, 715, 640, 0, 10000, tween(u, gu - 0.4, gu + 0.7), { size: 112, prefix: 'ƒ', label: 'guilders, one bulb' });
      v.cutout(ctx, 700, 900, { w: 200, h: 200, at: gu + 0.3, enter: 'pop', border: 7 }, c => bulb(c, k, 0.9));
    },
  },
  { // 27.28 "About the cost of a canal house in Amsterdam."
    start: 27.15, title: 'A Canal House', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ho = S.at('house'), am = S.at('Amsterdam');
      v.board(ctx, 'kraft');
      const tilt = lerp(-1, 0, tween(u, ho - 0.3, ho + 0.6, ease.outElastic));
      ctx.save(); ctx.translate(W / 2, 1100);
      v.cutout(ctx, 0, 0, { w: 960, h: 1000, ox: 480, oy: 960, border: 10, jitter: 0.6 }, c => balance(c, k, tilt, cc => bulb(cc, k, 0.8), cc => { if (u > ho - 0.35) canalHouse(cc, k, 0.62); }));
      ctx.restore();
      v.headline(ctx, '1 bulb ≈ 1 *house*', W / 2, 170, 78, { at: ho });
      v.label(ctx, 'AMSTERDAM', 800, 300, 770, 520, tween(u, am - 0.1, am + 0.6), { color: P.lapis, mono: true, size: 28 });
    },
  },
  { // 30.14 "Then in February, the buyers vanished."
    start: 30.0, title: 'February 1637', trans: 'swipe', source: 'Haarlem bulb auction, 3 Feb 1637',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, va = S.at('vanished'), fe = S.at('February');
      v.board(ctx, 'cork');
      v.clipping(ctx, W / 2, 250, 640, 300, { kind: 'pamphlet', masthead: 'Bulb Auction', date: 'HAARLEM · 3 FEBRUARY 1637', headline: 'NO BIDS', headSize: 52, at: fe - 0.2, enter: 'slap', rot: -0.03, tape: false });
      DUTCH.forEach((d, i) => {
        const x = 220 + i * 280, gone = tween(u, va + i * 0.1, va + 0.45 + i * 0.1, ease.inCubic);
        if (gone < 1) v.cutout(ctx, x, 1100 - gone * 0 , { w: 260, h: 560, ox: 130, oy: 540, rot: gone * (i - 1) * 0.6, scale: 1 - gone * 0.15, alpha: 1 - gone, lift: gone * 1.2 }, c => k.figure(c, 0, 0, { ...d, s: 1.55, face: i === 2 ? -1 : 1, mood: u > va - 0.3 ? 'sad' : 'calm', look: u > va - 0.3 ? -0.6 : 0 }));
        if (u > va + i * 0.1) v.pin(ctx, x, 560, v.VP.red, 12);
      });
      v.headline(ctx, '0 buyers', W / 2, 760, 90, { at: va + 0.5, font: v.FONT.block, color: v.VP.red });
    },
  },
  { // 32.48 "Prices crashed in days."
    start: 32.35, title: 'The Crash', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cr = S.at('crashed'), dy = S.at('days');
      S.fx.shake(ctx, u, cr + 0.25, 12, 0.45);
      v.board(ctx, 'cream');
      const pts = [[0, 0.04], [0.15, 0.06], [0.3, 0.1], [0.45, 0.22], [0.58, 0.5], [0.66, 0.96], [0.72, 0.42], [0.78, 0.1], [1, 0.05]];
      const at = v.line(ctx, 120, 250, 730, 640, pts, lerp(0.62, 1, tween(u, cr, dy + 0.3, ease.inCubic)), { xLabels: [[0, 'NOV 1636'], [0.66, 'FEB'], [1, 'MAY 1637']] });
      const [px, py] = at(0.66, 0.96);
      v.label(ctx, 'PEAK', px - 170, py - 30, px, py, tween(u, 0, 0.5), { mono: true });
      v.arrow(ctx, 720, 330, 800, 760, tween(u, dy, dy + 0.5), v.VP.red, 10, -0.2);
    },
  },
  { // 34.18 "The flower named after a turban became history's most famous bubble."
    start: 34.1, title: 'The First Bubble', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tb = S.at('turban'), bb = S.at('bubble'), hi = S.at(/^history/);
      v.board(ctx, 'lapis');
      S.cam(lerp(1.0, 1.12, tween(u, 0, bb)), W / 2, 560);
      const popped = u > bb + 0.12, grow = tween(u, 0.1, bb, ease.inOut);
      if (!popped) {
        v.cutout(ctx, W / 2, 780, { w: 360, h: 640, ox: 180, oy: 600, border: 11, jitter: 0.8, scale: 0.85 + grow * 0.15 }, c => bigTulip(c, k, 1.05, { flamed: true }));
        v.cutout(ctx, W / 2 + 180, 560, { w: 300, h: 330, ox: 150, oy: 280, at: tb - 0.2, enter: 'pop', rot: 0.14, scale: 0.8 }, c => turban(c, k, 0.75));
        k.bubble(ctx, W / 2, 560, 250 + grow * 120, 0.9);
        v.headline(ctx, "History's first *bubble*", W / 2, 975, 70, { at: hi - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 860 });
      } else {
        S.fx.burst(ctx, u, bb + 0.12, W / 2, 560, { kind: 'petals', n: 26 });
        S.fx.rings(ctx, u, bb + 0.12, W / 2, 560, { color: v.VP.hi });
        v.headline(ctx, "History's first *bubble*", W / 2, 560, 92, { at: bb + 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 820 });
      }
    },
  },
  { // 38.45 outro: the The Origin of Things card
    start: 39.25, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      for (let i = 0; i < 4; i++) v.cutout(ctx, 150 + i * 233, 1175, { w: 160, h: 230, ox: 80, oy: 220, at: 0.5 + i * 0.1, enter: 'up' }, c => bigTulip(c, k, 0.4, { color: [P.verm, P.ochre, P.rose, P.verm][i], flamed: i === 3 }));
    },
  },
];

export const sfx = [
  // the hook montage: each cut brings its own sound (flashcut → snap, slam → slam,
  // whipup → whoosh, seal → stamp, leak → whoosh, stack → swish) + the hook's
  // automatic reverse swell and hit on 2.55 (styles/ottomanvox autoSfx)
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.58, type: 'pop', gain: 0.3 },
  { t: 2.18, type: 'marker', gain: 0.45 }, { t: 4.05, type: 'pop', gain: 0.35 },
  { t: 5.75, type: 'swish', gain: 0.35 }, { t: 7.25, type: 'zoom', gain: 0.4 }, { t: 7.8, type: 'marker', gain: 0.5 },
  { t: 9.1, type: 'counter', gain: 0.45 }, { t: 9.05, type: 'scan', gain: 0.35 }, { t: 10.95, type: 'pop', gain: 0.35 },
  { t: 12.4, type: 'marker', gain: 0.35 }, { t: 13.2, type: 'pin', gain: 0.6 },
  { t: 15.3, type: 'marker', gain: 0.5 }, { t: 15.95, type: 'pop', gain: 0.45 }, { t: 16.1, type: 'marker', gain: 0.45, pitch: 1.2 },
  { t: 18.6, type: 'swish', gain: 0.4 }, { t: 20.05, type: 'paper', gain: 0.5 },
  { t: 20.75, type: 'slam', gain: 0.55 }, { t: 21.0, type: 'crowd', gain: 0.45 }, { t: 21.3, type: 'pin', gain: 0.4 },
  { t: 22.75, type: 'pin', gain: 0.55 }, { t: 23.2, type: 'marker', gain: 0.45 },
  { t: 25.2, type: 'counter', gain: 0.55 }, { t: 26.3, type: 'coins', gain: 0.5 }, { t: 24.45, type: 'pop', gain: 0.35 },
  { t: 28.2, type: 'clank', gain: 0.45 }, { t: 28.3, type: 'thud', gain: 0.5 },
  { t: 30.25, type: 'stamp', gain: 0.5 }, { t: 31.5, type: 'reverse', gain: 0.35 }, { t: 31.6, type: 'swish', gain: 0.4 }, { t: 32.05, type: 'buzzer', gain: 0.35 },
  { t: 32.95, type: 'boom', gain: 0.55 }, { t: 33.4, type: 'marker', gain: 0.45 },
  { t: 36.9, type: 'reverse', gain: 0.35 }, { t: 38.0, type: 'pop', gain: 0.7 }, { t: 38.05, type: 'sparkle', gain: 0.45 },
  { t: 39.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 2.8, mood: 'intro' }, { from: 2.8, to: 20.7, mood: 'groove' }, { from: 20.7, to: 29.9, mood: 'drive' },
    { from: 29.9, to: 32.3, mood: 'tense' }, { from: 32.3, to: 34.1, mood: 'sad' }, { from: 34.1, to: 38.0, mood: 'groove' }, { from: 38.0, to: 41.4, mood: 'end' },
  ],
};
