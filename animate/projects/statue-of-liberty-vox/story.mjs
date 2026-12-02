// "Why the Statue of Liberty Is Green" — OTTOMAN VOX (rebuilt by hand from the
// 2D OTTOMAN short: same voice and word timings). The statue and the crowds
// stay Ottoman miniatures; the evidence is on the Vox desk: paint-chip swatches,
// the penny, the harbour map, 300 copper sheets, the thickness of two pennies,
// the 1906 paint plan, the "sacrilege" headline, and a cut-away of the patina.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): the statue was dedicated on 28 October 1886 in
// New York Harbor; her skin is about 300 copper sheets, 3/32 inch (about 2.4 mm)
// thick — about two pennies; sea air oxidised the copper from brown to green
// over the following decades; in 1906 Congress set aside money to paint her,
// there was public outcry (a newspaper called it "sacrilege") and the plan was
// dropped; the green patina protects the copper beneath (National Park Service).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Why the Statue of Liberty Is Green',
  slug: 'statue-of-liberty-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 53.3,
  voice: 'voice.mp3',
  seed: 61,
  captionChars: 18,
  hook: { text: "She wasn't always *GREEN*", label: 'STATUE OF LIBERTY' },
  brandKit: '',
  outro: { at: 51.3 },
};

const SKINS = ['#e2b48a', '#a86c45', '#f1d1a8', '#8a5a3c', '#c68a5e', '#f1d1a8'];
const CROWD = ['#2a2f45', '#5a2e4a', '#3d6b4f', '#7a4a2a', '#20408f', '#6a5a44'];
const ISLAND = [-74.0445, 40.6892];

// harbour water and sky behind the statue
function harbour(c, k, P, W, H, t, sky = 'gold') {
  if (sky === 'gold') k.goldSky(c, -20, -20, W + 40, H + 40, t); else { c.fillStyle = '#cfe0e6'; c.fillRect(0, 0, W, H); }
  k.waves(c, 0, 1180, W, 300, t, P.water, P.waterLight);
}
// the statue on her pedestal; base of the pedestal at y
function onPedestal(c, k, x, y, s, metal, o = {}) {
  k.libertyPedestal(c, x, y - 370 * s, s);
  k.liberty(c, x, y - 370 * s, s * 0.9, { metal, ...o });
}
// a paint-chip swatch card
function swatch(c, color, name) {
  c.fillStyle = '#fbf7ec'; c.fillRect(-130, -170, 260, 340);
  c.fillStyle = color; c.fillRect(-110, -150, 220, 220);
  c.fillStyle = '#2a2622'; c.font = '400 34px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 0, 120);
}
// a row of people; arms up when angry
function people(c, k, W, base, t, angry = 0) {
  for (let i = 0; i < 7; i++) k.figure(c, 90 + i * 150, base + (i % 2) * 24, { robe: CROWD[i % 6], inner: '#f7eed6', hat: i % 2 ? 'bowler' : 'shorthair', hatColor: '#2a2622', hair: '#3a2a1a', s: 1.0, skin: SKINS[i % 6], armF: angry ? [2.6 + Math.sin(t * 9 + i) * 0.2, 0.4] : [0.4, 0.4], mood: angry ? 'wow' : undefined, bob: angry ? Math.sin(t * 8 + i) * 6 : 0 });
}

export const scenes = [
  { // 0.00 "The Statue of Liberty wasn't always green." — the hook montage
    start: 0, title: 'Not Always Green',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the green statue
        const { k, P, W, H } = S;
        harbour(ctx, k, P, W, H, S.t);
        S.cam(lerp(1.1, 1.02, tween(u, 0, 0.5, ease.outCubic)), W / 2, 680);
        k.liberty(ctx, W / 2 - 40, 1340, 1.12, { metal: k.COPPER.green, glow: 0.8 });
      } },
      { at: 'Liberty', trans: 'flashcut', draw(ctx, u, S) { // archive film
        const { k, P, v } = S;
        v.film(ctx, (c, w, h) => { harbour(c, k, P, w, h, S.t, 'pale'); onPedestal(c, k, w / 2, h - 40, 0.62, k.COPPER.new); }, { tone: 'sepia', label: 'NEW YORK · 1886' });
      } },
      { at: 'always', trans: 'whipup', draw(ctx, u, S) { // copper, shining
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1280, { w: 520, h: 900, ox: 260, oy: 880, at: 0, enter: 'up', border: 12 }, c => k.liberty(c, -30, 0, 1.0, { metal: k.COPPER.new, shine: 1, t: S.t }));
      } },
      { at: 'green', trans: 'slam', draw(ctx, u, S) { // the paint chips
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, 300, 860, { w: 300, h: 380, at: 0, enter: 'slap', border: 8, rot: -0.06 }, c => swatch(c, k.COPPER.new, 'COPPER'));
        v.cutout(ctx, 780, 860, { w: 300, h: 380, at: 0.25, enter: 'slap', border: 8, rot: 0.05 }, c => swatch(c, k.COPPER.green, 'GREEN'));
        v.arrow(ctx, 470, 860, 610, 860, tween(u, 0.4, 0.8), v.VP.red, 10, -0.3);
      } },
    ],
  },
  { // 3.24 "She used to look like a shiny new penny."
    start: 3.1, title: 'A Shiny New Penny',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 1280, { w: 520, h: 900, ox: 260, oy: 880, at: 0, border: 12 }, c => k.liberty(c, -30, 0, 1.0, { metal: k.COPPER.new, shine: 1, t: S.t }));
        v.label(ctx, 'BRIGHT COPPER', W / 2, 470, W / 2 - 20, 560, tween(u, 0.2, 0.6), { mono: true, size: 32, color: v.VP.red });
      } },
      { at: 'shiny', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, pe = S.at('penny');
        v.board(ctx, 'slate');
        k.penny(ctx, W / 2, 860, 300 * tween(u, 0, 0.3, ease.outBack), S.t);
        v.headline(ctx, 'A shiny new *penny*', W / 2, 520, 80, { at: pe - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 6.58 "October 1886, New York Harbor."
    start: 6.4, title: 'New York Harbor · 1886',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, yr = S.at('1886');
        v.board(ctx, 'grid');
        v.cutout(ctx, 330, 860, { w: 480, h: 540, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 420, 'OCT', '28', 0, tween(u, yr, yr + 0.5)));
        v.counter(ctx, 790, 880, 1880, 1886, tween(u, yr - 0.1, yr + 0.5), { size: 130, comma: false });
      } },
      { at: 'New', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ha = S.at('Harbor');
        S.cam(lerp(1.15, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-74.02, 40.68], span: 0.5, detail: '10m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: ISLAND, name: 'Liberty Island', k: tween(u, ha - 0.3, ha + 0.1), dy: -60 }] });
      } },
    ],
  },
  { // 10.62 "Lady Liberty is unveiled,"
    start: 10.4, title: 'Unveiled', trans: 'whip', source: 'Dedicated 28 Oct 1886',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, un = S.at('unveiled');
      harbour(ctx, k, P, W, H, S.t);
      onPedestal(ctx, k, W / 2, 1300, 1.05, k.COPPER.new, { shine: 0.7, t: S.t });
      const drop = tween(u, un - 0.2, un + 0.6, ease.inCubic);
      if (drop < 1) { ctx.save(); ctx.translate(0, drop * 900); ctx.fillStyle = '#b8352a'; ctx.beginPath(); ctx.moveTo(300, 360); ctx.quadraticCurveTo(540, 300, 780, 360); ctx.lineTo(820, 1000); ctx.quadraticCurveTo(540, 1040, 260, 1000); ctx.closePath(); ctx.fill(); k.stroke(ctx, P.ink, 3); for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(300 + i * 80, 350); ctx.lineTo(280 + i * 90, 1010); k.stroke(ctx, '#8a2a20', 3); } ctx.restore(); }
      for (let i = 0; i < 3; i++) if (u > un + 0.3) k.fireworks(ctx, 220 + i * 320, 520 + (i % 2) * 80, 110, clamp((u - un - 0.3 - i * 0.1) / 0.8), ['#ecd57a', '#f8f2e2', '#6cc3b8'][i], i + 2);
      v.label(ctx, 'UNVEILED', 860, 470, 700, 560, tween(u, un, un + 0.4), { mono: true, size: 32, color: v.VP.red });
    },
  },
  { // 12.76 "covered in about 300 thin copper sheets, roughly as thick as two pennies."
    start: 12.6, title: '300 Copper Sheets', source: 'National Park Service',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, th = S.at('300'), co = S.at('copper');
        v.board(ctx, 'grid');
        const n = Math.round(300 * tween(u, th - 0.2, co + 0.6)), cols = 20;
        for (let i = 0; i < n; i++) { const x = 140 + (i % cols) * 40, y = 660 + Math.floor(i / cols) * 40; k.rect(ctx, x, y, 36, 36, k.mixColor(k.COPPER.new, '#b0602e', ((i * 37) % 10) / 10), '#5a2e14', 1); }
        v.counter(ctx, W / 2, 520, 0, 300, tween(u, th - 0.2, co + 0.6), { size: 130, label: 'copper sheets', comma: false });
      } },
      { at: 'roughly', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, tw = S.at('two');
        v.board(ctx, 'cream');
        v.cutout(ctx, 300, 900, { w: 380, h: 360, at: 0, enter: 'slap', border: 10 }, c => { k.rect(c, -150, -24, 300, 48, k.COPPER.new, '#5a2e14', 3); });
        v.label(ctx, 'ONE SHEET', 300, 640, 300, 860, tween(u, 0.1, 0.4), { mono: true, size: 30 });
        v.cutout(ctx, 780, 900, { w: 380, h: 360, at: tw - 0.2, enter: 'slap', border: 10 }, c => { k.penny(c, 0, -26, 140, S.t); k.penny(c, 0, 26, 140, S.t + 1); });
        v.label(ctx, '≈ TWO PENNIES', 780, 640, 780, 820, tween(u, tw, tw + 0.4), { mono: true, size: 30, color: v.VP.red });
        v.headline(ctx, '3/32 inch · 2.4 mm', W / 2, 500, 70, { at: 0.3 });
      } },
    ],
  },
  { // 18.28 "But copper changes in the sea air."
    start: 18.1, title: 'The Sea Air', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ch = S.at('changes'), se = S.at('sea');
      harbour(ctx, k, P, W, H, S.t, 'pale');
      v.cutout(ctx, 720, 880, { w: 380, h: 380, at: 0, enter: 'slap', border: 12 }, c => { k.rect(c, -160, -160, 320, 320, k.mixColor(k.COPPER.new, k.COPPER.brown, tween(u, ch, ch + 2.0)), '#3a2010', 3); });
      for (let i = 0; i < 4; i++) { const q = tween(u, se - 0.3 + i * 0.15, se + 0.5 + i * 0.15); v.arrow(ctx, 120, 700 + i * 90, lerp(120, 500, q), 700 + i * 90 + Math.sin(i) * 20, q, '#fbf7ec', 8, 0.2); }
      v.label(ctx, 'SALTY SEA AIR', 300, 520, 300, 640, tween(u, se, se + 0.4), { mono: true, size: 32, color: v.VP.red });
    },
  },
  { // 21.36 "Year by year, she turns from brown to green."
    start: 21.2, title: 'Brown, Then Green',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, yy = S.at('year,');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 940, 880, 1880, 1930, tween(u, 0, 0.5), [{ y: 1886, text: 'copper', k: tween(u, 0.2, 0.4) }, { y: 1906, text: 'turning', k: tween(u, yy - 0.2, yy + 0.2) }], { step: 10 });
        v.cutout(ctx, W / 2, 720, { w: 300, h: 260, at: 0.1, enter: 'pop', border: 8 }, c => { k.rect(c, -120, -100, 240, 200, k.mixColor(k.COPPER.new, k.COPPER.brown, tween(u, 0.2, 2.0)), '#3a2010', 3); });
      } },
      { at: 'brown', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, gr = S.at('green');
        v.board(ctx, 'kraft');
        [[k.COPPER.new, 'NEW', 0], [k.COPPER.brown, 'BROWN', 0.15], [k.COPPER.green, 'GREEN', gr - 0.4]].forEach(([m, name, at], i) => {
          v.cutout(ctx, 200 + i * 340, 1240, { w: 300, h: 620, ox: 150, oy: 600, at, enter: 'up', border: 10 }, c => k.liberty(c, -20, 0, 0.66, { metal: m }));
          v.label(ctx, name, 200 + i * 340, 500, 200 + i * 340, 560, tween(u, at + 0.1, at + 0.4), { mono: true, size: 30, color: i === 2 ? v.VP.red : v.VP.ink });
        });
      } },
    ],
  },
  { // 25.90 "In 1906, Congress sets aside money to paint her and make her look new again."
    start: 25.7, title: 'Congress · 1906',
    shots: [
      { trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, yr = S.at('1906'), co = S.at('Congress');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 560, 1886, 1906, tween(u, yr - 0.1, yr + 0.5), { size: 180, comma: false });
        v.cutout(ctx, W / 2, 1000, { w: 560, h: 340, at: co - 0.2, enter: 'slap', border: 12 }, c => { k.rect(c, -240, 0, 480, 120, '#f3efe6', k.P.ink, 3); for (let i = 0; i < 8; i++) k.rect(c, -220 + i * 58, 10, 22, 100, '#e2dac6', k.P.ink, 1.5); c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-120, -130, 0, -140); c.quadraticCurveTo(120, -130, 120, 0); c.closePath(); k.fillStroke(c, '#f3efe6', k.P.ink, 3); });
        v.label(ctx, 'CONGRESS', W / 2, 1130, W / 2, 1060, tween(u, co, co + 0.4), { mono: true, size: 30, color: v.VP.red });
      } },
      { at: 'money', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, pa = S.at('paint');
        v.board(ctx, 'cream');
        v.clipping(ctx, W / 2, 840, 780, 640, { kind: 'ledger', masthead: 'Appropriation', date: '1906', headline: 'Statue of\nLiberty', headSize: 64, textSize: 34, lines: ['Funds set aside', 'to paint the statue.'], hiLine: 1, hiK: tween(u, pa, pa + 0.6), rot: -0.02, at: 0, enter: 'slap' });
        for (let i = 0; i < 4; i++) if (u > 0.2 + i * 0.12) k.coin(ctx, 200 + i * 60, 1240 - i * 20, 44, S.t * 2 + i, '$');
      } },
      { at: 'make', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, ne = S.at('new');
        harbour(ctx, k, P, W, H, S.t, 'pale');
        onPedestal(ctx, k, W / 2 - 60, 1300, 1.0, k.COPPER.green);
        const q = tween(u, 0, ne + 0.4);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 1300 - 900 * q, W, 900 * q); ctx.clip(); onPedestal(ctx, k, W / 2 - 60, 1300, 1.0, k.COPPER.new, { shine: 0.6, t: S.t }); ctx.restore();
        k.paintBucket(ctx, 860, 1220, 1.6);
        v.label(ctx, 'PAINT HER NEW AGAIN', W / 2, 470, W / 2, 540, tween(u, ne - 0.3, ne + 0.1), { mono: true, size: 30, color: v.VP.red });
      } },
    ],
  },
  { // 31.54 "People are furious. One newspaper calls it sacrilege."
    start: 31.3, title: 'Sacrilege!',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, fu = S.at('furious');
        v.board(ctx, 'kraft');
        people(ctx, k, W, 1260, S.t, u > fu - 0.2 ? 1 : 0);
        v.headline(ctx, 'People are *furious*', W / 2, 520, 84, { at: fu - 0.3 });
      } },
      { at: 'One', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, sa = S.at('sacrilege');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 860, 800, 720, { kind: 'news', masthead: 'The Daily Paper', date: '1906', headline: '"Sacrilege!"', headSize: 96, textSize: 30, lines: ['Plan to paint the', 'statue draws outcry.'], hiLine: 0, hiK: tween(u, sa, sa + 0.6), circleLine: 0, circleK: 0, rot: -0.03, at: 0, enter: 'slap' });
      } },
    ],
  },
  { // 36.02 "The plan is dropped."
    start: 35.9, title: 'The Plan Is Dropped', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, dr = S.at('dropped');
      v.board(ctx, 'cream');
      v.clipping(ctx, W / 2, 840, 760, 620, { kind: 'ledger', masthead: 'Appropriation', date: '1906', headline: 'Paint the\nstatue', headSize: 70, textSize: 34, lines: [], rot: 0.02, at: 0, enter: 'slap' });
      v.cross(ctx, W / 2, 840, 320, tween(u, dr - 0.2, dr + 0.2));
      k.stamp(ctx, 'DROPPED', W / 2, 1100, 90, tween(u, dr, dr + 0.3), -0.12, v.VP.red);
    },
  },
  { // 37.68 "And it's a good thing. That green layer, called a patina, actually protects the copper underneath."
    start: 37.6, title: 'The Patina',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, go = S.at('good');
        harbour(ctx, k, P, W, H, S.t);
        onPedestal(ctx, k, W / 2, 1300, 1.0, k.COPPER.green);
        v.headline(ctx, "It's a *good* thing", W / 2, 520, 84, { at: go - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
      { at: 'That', trans: 'zoom', draw(ctx, u, S) {
        const { k, W, v } = S, pa = S.at('patina'), cu = S.at('actually');
        v.board(ctx, 'grid');
        const gk = tween(u, 0, 0.5);
        k.rect(ctx, 140, 780, 800, 300, k.COPPER.new, '#5a2e14', 4);
        k.rect(ctx, 140, 780 - 60 * gk, 800, 60 * gk, k.COPPER.green, '#2e5a48', 3);
        v.label(ctx, 'PATINA', 300, 560, 300, 740, tween(u, pa - 0.2, pa + 0.2), { mono: true, size: 34, color: v.VP.red });
        v.label(ctx, 'COPPER', 760, 1130, 700, 1000, tween(u, cu - 0.4, cu), { mono: true, size: 34 });
      } },
      { at: 'protects', trans: 'slam', draw(ctx, u, S) {
        const { k, W, v } = S, pr = S.at('protects'), un = S.at('underneath');
        v.board(ctx, 'cream');
        S.cam(lerp(1.0, 1.06, tween(u, 0, 1.2)), W / 2, 860);
        k.rect(ctx, 140, 820, 800, 300, k.COPPER.new, '#5a2e14', 4);
        k.rect(ctx, 140, 760, 800, 60, k.COPPER.green, '#2e5a48', 3);
        for (let i = 0; i < 4; i++) { const q = tween(u, pr - 0.1 + i * 0.1, pr + 0.4 + i * 0.1), x = 260 + i * 180; v.arrow(ctx, x, 480, x, lerp(480, 740, q), q, '#2a2622', 8, 0); v.cross(ctx, x, 720, 50, tween(u, pr + 0.4 + i * 0.1, pr + 0.7 + i * 0.1)); }
        v.label(ctx, 'COPPER STAYS SAFE', W / 2, 1130, W / 2, 1000, tween(u, un - 0.2, un + 0.2), { mono: true, size: 32, color: v.VP.red });
        k.stamp(ctx, 'SHIELD', 760, 600, 60, tween(u, pr + 0.5, pr + 0.8), 0.1, '#2e5a48');
      } },
    ],
  },
  { // 44.44 "A flaw that became her famous color."
    start: 44.3, title: 'Her Famous Color',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, fl = S.at('flaw');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A FLAW', draw: (c, w, h) => { c.fillStyle = k.COPPER.brown; c.fillRect(0, 0, w, h); k.liberty(c, w / 2 - 20, h + 120, 0.7, { metal: k.mixColor(k.COPPER.new, k.COPPER.green, 0.5) }); } },
          { at: 0.9, label: 'HER FAMOUS COLOR', draw: (c, w, h) => { c.fillStyle = '#cfe0e6'; c.fillRect(0, 0, w, h); k.liberty(c, w / 2 - 20, h + 120, 0.7, { metal: k.COPPER.green }); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'famous', trans: 'whipup', draw(ctx, u, S) {
        const { k, P, W, H, v } = S, co = S.at('color');
        harbour(ctx, k, P, W, H, S.t);
        S.cam(lerp(1.0, 1.08, tween(u, 0, 2.0)), W / 2, 760);
        onPedestal(ctx, k, W / 2, 1300, 1.1, k.COPPER.green, { glow: 1 });
        v.headline(ctx, 'Her famous *color*', W / 2, 520, 84, { at: co - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 48.68 outro
    start: 48.5, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1220, { w: 240, h: 380, ox: 120, oy: 360, at: 0.6, enter: 'pop', border: 10 }, c => k.liberty(c, -15, 0, 0.4, { metal: k.COPPER.green }));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'sparkle', gain: 0.4 }, { t: 0.7, type: 'shutter', gain: 0.35 }, { t: 1.5, type: 'swish', gain: 0.35 }, { t: 2.0, type: 'slam', gain: 0.35 },
  { t: 3.4, type: 'sparkle', gain: 0.3 }, { t: 4.3, type: 'ding', gain: 0.4 },
  { t: 6.7, type: 'marker', gain: 0.35 }, { t: 7.0, type: 'counter', gain: 0.35 }, { t: 9.4, type: 'pin', gain: 0.35 },
  { t: 11.6, type: 'swish', gain: 0.4 }, { t: 12.1, type: 'boom', gain: 0.3 }, { t: 12.3, type: 'applause', gain: 0.35 },
  { t: 13.3, type: 'counter', gain: 0.35 }, { t: 16.1, type: 'clank', gain: 0.35 }, { t: 17.1, type: 'coins', gain: 0.35 },
  { t: 18.4, type: 'whoosh', gain: 0.35 }, { t: 20.0, type: 'whoosh', gain: 0.3 },
  { t: 21.5, type: 'tick', gain: 0.3 }, { t: 23.2, type: 'pop', gain: 0.35 }, { t: 24.4, type: 'sparkle', gain: 0.4 },
  { t: 26.0, type: 'counter', gain: 0.35 }, { t: 27.2, type: 'stamp', gain: 0.35 }, { t: 28.2, type: 'coins', gain: 0.35 }, { t: 30.0, type: 'splat', gain: 0.3 },
  { t: 31.9, type: 'crowd', gain: 0.45 }, { t: 34.3, type: 'marker', gain: 0.45 },
  { t: 36.6, type: 'stamp', gain: 0.55 },
  { t: 38.1, type: 'ding', gain: 0.35 }, { t: 40.8, type: 'marker', gain: 0.35 }, { t: 42.0, type: 'hit', gain: 0.35 }, { t: 42.4, type: 'stamp', gain: 0.4 },
  { t: 44.8, type: 'swish', gain: 0.3 }, { t: 46.6, type: 'sparkle', gain: 0.45 },
  { t: 48.8, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'G', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 6.4, mood: 'intro' }, { from: 6.4, to: 18.1, mood: 'groove' }, { from: 18.1, to: 31.3, mood: 'tense' },
    { from: 31.3, to: 37.6, mood: 'sad' }, { from: 37.6, to: 48.5, mood: 'triumph' }, { from: 48.5, to: 53.3, mood: 'end' },
  ],
};
