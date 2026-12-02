// "How Santa Became Red" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). Santa, Nast and Sundblom stay Ottoman
// miniatures; the myth-busting is on the Vox desk: the 1823 poem, eight
// reindeer, Harper's Weekly, a brown Santa turning red by 1881, red
// postcards before 1931, the 1931 ad campaign, a 33-year timeline, the
// company's own statement.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): "A Visit from St. Nicholas" (Troy Sentinel,
// 1823) — "chubby and plump, a right jolly old elf", eight reindeer; Thomas
// Nast drew Santa for Harper's Weekly from 1863, red in colour by "Merry Old
// Santa Claus" (1881); red Santas appeared on postcards and in other ads
// before 1931; Coca-Cola hired Haddon Sundblom in 1931, his Santa ran until
// 1964; Coca-Cola says it did not invent the red Santa (Coca-Cola Company;
// Library of Congress).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Santa Became Red',
  slug: 'santa-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 56.0,
  voice: 'voice.mp3',
  seed: 79,
  captionChars: 18,
  hook: { text: 'Did Coca-Cola make Santa *RED*?', label: 'SANTA CLAUS' },
  brandKit: '',
  outro: { at: 53.9 },
};

const SANTA = { robe: '#c4371f', robeP: 'dots', robePc: '#e0a59b', inner: '#f8f2e2', sash: '#1a1a1a', hat: 'santa', beard: 'long', beardColor: '#f4f4f4', mustache: true, mustacheColor: '#f4f4f4', shoes: '#1a1a1a' };
const SANTA_NAST = { robe: '#8a5a3a', robeP: 'dots', robePc: '#c9b89a', inner: '#c9b89a', sash: '#3a2a20', hat: 'furcap', beard: 'long', beardColor: '#f4f4f4', mustache: true, mustacheColor: '#f4f4f4', shoes: '#3a2a20' };
const NAST = { robe: '#2a2f45', robeP: 'stripes', robePc: '#3f4760', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#3a2a20', beard: 'short', mustache: true };
const SUNDBLOM = { robe: '#7a5a3a', robeP: 'dots', robePc: '#5e4630', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#8a6a4a', mustache: true };

// a plain glass soda bottle (no brand)
function bottle(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-14, -150); c.lineTo(14, -150); c.quadraticCurveTo(16, -90, 34, -50); c.quadraticCurveTo(44, 0, 30, 40); c.quadraticCurveTo(40, 90, 36, 140); c.lineTo(-36, 140); c.quadraticCurveTo(-40, 90, -30, 40); c.quadraticCurveTo(-44, 0, -34, -50); c.quadraticCurveTo(-16, -90, -14, -150); c.closePath(); k.fillStroke(c, 'rgba(120,70,40,0.85)', P.ink, 3);
  k.rect(c, -16, -162, 32, 14, P.grey, P.ink, 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-20, -40, 8, 150);
  c.restore();
}
function santaCard(c, k, w, h, o = {}) {
  c.fillStyle = o.bg || '#e9dcc0'; c.fillRect(0, 0, w, h);
  k.figure(c, w / 2, h - 10, { ...(o.nast ? SANTA_NAST : SANTA), s: o.s || Math.min(w, h) / 380, mood: 'happy', armF: [o.wave ? 2.4 : 1.2, 0.4], hold: o.bottle ? cc => bottle(cc, k, 0.3) : undefined });
}

export const scenes = [
  { // 0.00 "Coca-Cola made Santa red? That's a myth." — the hook montage
    start: 0, title: 'Santa Claus',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: Santa slaps onto the desk
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.08, 1.02, tween(u, 0, 0.4, ease.outCubic)), W / 2, 560);
        v.cutout(ctx, W / 2, 1100, { w: 420, h: 640, ox: 210, oy: 620, at: -0.1, enter: 'slap', border: 12 }, c => k.figure(c, 0, 0, { ...SANTA, s: 1.7, mood: 'happy', armF: [2.4, 0.4] }));
        S.fx.impact(ctx, u, 0, W / 2, 800, { r: 320, color: v.VP.ink });
      } },
      { at: 'made', trans: 'flashcut', draw(ctx, u, S) { // archive film: a soda ad
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { santaCard(c, k, w, h, { bottle: true, s: 2.2 }); }, { tone: 'color', label: 'SODA AD · 1930s' });
      } },
      { at: 'red', trans: 'slam', draw(ctx, u, S) { // RED?
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 760, { w: 600, h: 440, border: 12, rot: -0.04 }, c => { c.fillStyle = '#c4371f'; c.fillRect(-280, -200, 560, 400); c.font = '400 150px ArchivoBlack'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RED?', 0, 10); });
      } },
      { at: 'That', trans: 'whipup', draw(ctx, u, S) { // …a myth
        const { k, W, v } = S, my = S.at('myth');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 740, 780, 480, { kind: 'news', masthead: 'The Usual Story', date: 'AS YOU HEARD IT', headline: 'Coke Made\nSanta Red', headSize: 66, textSize: 30, lines: [], rot: -0.02 });
        k.stamp(ctx, 'MYTH', W / 2, 1010, 90, tween(u, my, my + 0.3), -0.15, v.VP.red);
      } },
    ],
  },
  { // 3.96 "1823. A poem called A Visit from St. Nicholas describes him as jolly and plump,"
    start: 3.85, title: 'A Visit from St. Nicholas · 1823',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1823');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1800, 1823, tween(u, yr - 0.1, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'poem', trans: 'stack', source: 'Troy Sentinel, 23 Dec 1823', draw(ctx, u, S) {
        const { W, v } = S, jo = S.at('jolly'), pl = S.at('plump');
        const page = c => { v.board(c, 'kraft'); v.clipping(c, W / 2, 540, 820, 820, { kind: 'pamphlet', masthead: 'Troy Sentinel', date: 'DECEMBER 23, 1823', headline: 'A Visit from\nSt. Nicholas', headSize: 54, textSize: 32, lines: ["'Twas the night before Christmas…", 'He was chubby and plump,', 'a right jolly old elf,'], hiLine: 1, hiK: tween(u, pl - 0.3, pl + 0.3), circleLine: 2, circleK: tween(u, jo - 0.2, jo + 0.4), rot: 0.02, at: 0, enter: 'drop' }); };
        page(ctx);
        v.lens(ctx, 660, 820, 160, 1.7, page, { k: tween(u, jo - 0.4, jo - 0.1), sx: W / 2, sy: 760, angle: 0.8 });
      } },
      { at: 'jolly', trans: 'slam', draw(ctx, u, S) { // jolly and plump
        const { k, W, v } = S, pl = S.at('plump');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 1080, { w: 460, h: 800, ox: 230, oy: 780, at: 0, enter: 'slap', border: 12 }, c => k.figure(c, 0, 0, { ...SANTA, s: 2.15, mood: 'happy', armF: [2.4, 0.4] }));
        v.label(ctx, 'JOLLY', 200, 320, 420, 420, tween(u, 0.05, 0.4), { color: v.VP.red, mono: true, size: 34 });
        v.label(ctx, 'PLUMP', 820, 600, 600, 640, tween(u, pl, pl + 0.4), { color: v.VP.red, mono: true, size: 34 });
      } },
    ],
  },
  { // 10.76 "flying a sleigh with eight reindeer."
    start: 10.6, title: 'Eight Reindeer', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, ei = S.at('eight');
      k.nightSky(ctx, -20, -20, W + 40, H + 40, S.t); k.moon(ctx, 800, 200, 70);
      const x = lerp(W + 700, 700, tween(u, 0, 2.2, ease.outCubic));
      v.cutout(ctx, x, 560, { w: 1000, h: 320, ox: 760, oy: 170, border: 9, jitter: 0.6 }, c => { k.sleigh(c, 80, 20, 1.1); for (let i = 0; i < 8; i++) k.reindeer(c, -120 - (i % 4) * 150, -30 + Math.floor(i / 4) * 80, 0.7, S.t, i); });
      v.counter(ctx, W / 2, 900, 0, 8, tween(u, ei - 0.2, ei + 0.3), { size: 170, label: 'reindeer', color: '#fbf7ec', hi: false });
    },
  },
  { // 13.66 "In the 1860s, cartoonist Thomas Nast starts drawing Santa for Harper's Weekly."
    start: 13.5, title: 'Thomas Nast · 1860s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1860s');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1820, 1940, tween(u, 0, 0.5), [{ y: 1823, text: 'the poem', k: tween(u, 0.1, 0.3) }, { y: 1863, text: 'Nast', k: tween(u, yr, yr + 0.3), color: v.VP.red }], { step: 10 });
      } },
      { at: 'Thomas', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, dr = S.at('drawing');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 290, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...NAST, s: 2.0, armF: [lerp(0.6, 1.6, Math.abs(Math.sin(S.t * 4))), 0.4], hold: cc => k.quill(cc, 0, -6, 0.6, -0.4) }));
        v.label(ctx, 'THOMAS NAST', 320, 220, 290, 420, tween(u, 0.1, 0.5), { size: 30 });
        v.cutout(ctx, 760, 640, { w: 300, h: 440, at: dr - 0.2, enter: 'pop', border: 10, rot: 0.05 }, c => { c.translate(-140, -210); santaCard(c, k, 280, 420, { nast: true }); });
      } },
      { at: 'Harper', trans: 'whipup', source: "Harper's Weekly", draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 560, { w: 560, h: 760, at: 0, enter: 'drop', border: 12, rot: -0.03 }, c => { k.magazine(c, 0, 0, 500, 0, "HARPER'S WEEKLY", '#3a3a40'); c.save(); c.translate(-150, -120); santaCard(c, k, 300, 330, { nast: true, bg: '#d8cfb6' }); c.restore(); });
      } },
    ],
  },
  { // 19.54 "Over the years, his Santa's coat turns red."
    start: 19.4, title: 'The Coat Turns Red', trans: 'swipe', source: 'Nast, "Merry Old Santa Claus" (1881)',
    draw(ctx, u, S) {
      const { k, v } = S, re = S.at('red');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0, label: '1863', draw: (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 190, { ...SANTA_NAST, s: 1.6 }); } },
        { at: re - 0.4, label: '1881', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h + 190, { ...SANTA, s: 1.6, mood: 'happy' }); } },
      ], { cols: true, gap: 22, area: [0, 120, S.W, 820] });
      v.arrow(ctx, 420, 1000, 580, 1000, tween(u, re - 0.2, re + 0.3), v.VP.red, 10, -0.3);
    },
  },
  { // 22.76 "Long before Coke, other artists were painting Santa in red too."
    start: 22.65, title: 'Red Before Coke', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ar = S.at('artists'), re = S.at('red');
      v.board(ctx, 'cork');
      for (let i = 0; i < 4; i++) v.photo(ctx, 210 + (i % 2) * 460, 320 + Math.floor(i / 2) * 470, 340, 400, { at: ar - 0.3 + i * 0.12, enter: 'slap', rot: (i % 2 ? 1 : -1) * 0.06, print: { mode: 'color', cell: 5 }, caption: ['Postcard, 1900s', 'Ad, 1915', 'Postcard, 1910s', 'Ad, 1920s'][i] }, (c, w, h) => santaCard(c, k, w, h, { bg: ['#e9dcc0', '#d8e4ea', '#efe0c8', '#e4ead8'][i] }));
      v.label(ctx, 'ALL BEFORE 1931', W / 2, 1040, W / 2, 920, tween(u, re, re + 0.4), { color: v.VP.red, mono: true, size: 30 });
    },
  },
  { // 26.86 "Then, in 1931, Coca-Cola hires artist Haddon Sundblom to paint Santa for its ads."
    start: 26.8, title: 'Coca-Cola · 1931', source: 'Coca-Cola Company history',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1931');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1900, 1931, tween(u, yr - 0.1, yr + 0.6), { size: 220, comma: false });
      } },
      { at: 'Haddon', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, 280, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...SUNDBLOM, s: 2.0, armF: [lerp(1.2, 1.8, Math.abs(Math.sin(S.t * 3))), 0.4], hold: cc => k.quill(cc, 0, -6, 0.6, -0.4) }));
        v.label(ctx, 'HADDON SUNDBLOM', 330, 220, 280, 420, tween(u, 0, 0.4), { size: 30 });
        v.cutout(ctx, 740, 620, { w: 380, h: 500, at: 0.3, enter: 'pop', border: 10 }, c => { k.rect(c, -170, -230, 340, 460, '#f4ecd8', k.P.ink, 3); c.save(); c.beginPath(); c.rect(-170, -230, 340 * tween(u, 0.3, 1.4), 460); c.clip(); c.translate(-170, -230); santaCard(c, k, 340, 460, { bottle: true }); c.restore(); });
      } },
      { at: 'ads', lead: 0.5, trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 540, 700, 820, { rot: 0.02, caption: 'Holiday ad, 1931', print: { mode: 'color', cell: 6 } }, (c, w, h) => santaCard(c, k, w, h, { bottle: true, wave: true, bg: '#efe0c8' }));
      } },
    ],
  },
  { // 34.08 "His warm, smiling Santa runs for over 30 years, and the world falls in love."
    start: 33.95, title: 'Over 30 Years',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, sm = S.at('smiling');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1080, { w: 440, h: 800, ox: 220, oy: 780, border: 12 }, c => k.figure(c, 0, 0, { ...SANTA, s: 2.15, mood: 'happy', armF: [2.4, 0.4] }));
        v.headline(ctx, 'Warm. *Smiling.*', W / 2, 180, 80, { at: sm - 0.3, font: v.FONT.head });
      } },
      { at: 'over', trans: 'whipup', source: 'Coca-Cola Company history', draw(ctx, u, S) {
        const { W, v } = S, ye = S.at('years');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1925, 1970, tween(u, 0, 0.5), [{ y: 1931, text: 'first ad', k: tween(u, 0.1, 0.3) }, { y: 1964, text: 'last', k: tween(u, ye, ye + 0.3), color: v.VP.red }], { step: 5 });
        v.counter(ctx, W / 2, 900, 0, 33, tween(u, 0.2, ye + 0.3), { size: 140, label: 'years of ads' });
      } },
      { at: 'world', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, lo = S.at('love');
        v.map(ctx, 0, 0, W, H, { style: 'piri', center: [10, 20], span: 300, detail: '110m', t: S.t });
        S.fx.burst(ctx, u, lo - 0.3, W / 2, H / 2, { kind: 'hearts', n: 20, speed: 1.6 });
        v.headline(ctx, 'The world falls in *love*', W / 2, 160, 66, { at: lo - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 41.22 "Even Coca-Cola says it didn't invent him."
    start: 41.1, title: 'Coke Says So', trans: 'stack', source: 'Coca-Cola Company, "Coke lore: Santa"',
    draw(ctx, u, S) {
      const { W, v } = S, di = S.at('didn');
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 560, 800, 620, { kind: 'news', masthead: 'The Coca-Cola Company', date: 'ITS OWN HISTORY PAGE', headline: 'Not our\ninvention', headSize: 64, textSize: 30, lines: ['Red Santas existed long', 'before the 1931 ads.'], hiLine: 0, hiK: tween(u, di, di + 0.6), rot: 0.02, at: 0, enter: 'slap' });
    },
  },
  { // 43.92 "The red? That's just luck."
    start: 43.8, title: 'Just Luck', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, lu = S.at('luck');
      v.board(ctx, 'cream');
      v.split(ctx, [{ at: 0, label: "SANTA'S COAT", draw: (c, w, h) => { c.fillStyle = '#c4371f'; c.fillRect(0, 0, w, h); } }, { at: 0.15, label: 'THE BRAND', draw: (c, w, h) => { c.fillStyle = '#c4371f'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.62); bottle(c, k, 1.4); } }], { cols: true, gap: 22, area: [0, 150, S.W, 680] });
      v.headline(ctx, '=', W / 2, 490, 140, { at: 0.3, font: v.FONT.block, color: v.VP.ink });
      k.stamp(ctx, 'JUST LUCK', W / 2, 980, 80, tween(u, lu, lu + 0.3), -0.12, v.VP.ink);
    },
  },
  { // 46.42 "A poem, a cartoonist, and a soda ad built the Santa we know."
    start: 46.2, title: 'The Santa We Know',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, v } = S, ca = S.at('cartoonist'), so = S.at('soda');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: '1823: A POEM', draw: (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.font = '700 40px Garamond'; c.fillStyle = k.P.ink; c.textAlign = 'center'; c.fillText('“A Visit from St. Nicholas”', w / 2, h / 2); } },
          { at: ca - 0.2, label: '1863: A CARTOONIST', draw: (c, w, h) => { c.fillStyle = '#d8cfb6'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.3, h + 180, { ...NAST, s: 1.3 }); k.figure(c, w * 0.7, h + 180, { ...SANTA_NAST, s: 1.3 }); } },
          { at: so - 0.2, label: '1931: A SODA AD', draw: (c, w, h) => { c.fillStyle = '#efe0c8'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.4, h + 180, { ...SANTA, s: 1.3, mood: 'happy' }); c.save(); c.translate(w * 0.72, h * 0.6); bottle(c, k, 0.7); c.restore(); } },
        ]);
      } },
      { at: 'Santa', trans: 'seal', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 600);
        v.cutout(ctx, W / 2, 1080, { w: 460, h: 820, ox: 230, oy: 800, at: 0, enter: 'slap', border: 12 }, c => k.figure(c, 0, 0, { ...SANTA, s: 2.2, mood: 'happy', armF: [2.5, 0.4] }));
        v.headline(ctx, 'The Santa we *know*', W / 2, 170, 72, { at: 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 52.00 outro
    start: 51.9, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 320, h: 260, at: 0.6, enter: 'pop', border: 10 }, c => k.sleigh(c, 0, 40, 0.8));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 2.96, type: 'stamp', gain: 0.5 },
  { t: 4.1, type: 'counter', gain: 0.4 }, { t: 6.0, type: 'page', gain: 0.35 }, { t: 9.2, type: 'marker', gain: 0.4 }, { t: 9.95, type: 'marker', gain: 0.35, pitch: 1.2 },
  { t: 10.8, type: 'zil', gain: 0.35 }, { t: 11.75, type: 'counter', gain: 0.35 },
  { t: 13.9, type: 'counter', gain: 0.3 }, { t: 15.6, type: 'pin', gain: 0.35 }, { t: 17.0, type: 'pen', gain: 0.35 }, { t: 18.0, type: 'page', gain: 0.35 },
  { t: 21.7, type: 'sparkle', gain: 0.4 },
  { t: 24.0, type: 'paper', gain: 0.3 }, { t: 24.15, type: 'paper', gain: 0.3 }, { t: 24.3, type: 'paper', gain: 0.3 }, { t: 25.7, type: 'marker', gain: 0.4 },
  { t: 27.6, type: 'counter', gain: 0.4 }, { t: 30.8, type: 'pin', gain: 0.35 }, { t: 31.5, type: 'pen', gain: 0.35 },
  { t: 35.0, type: 'marker', gain: 0.35 }, { t: 37.1, type: 'counter', gain: 0.35 }, { t: 39.8, type: 'applause', gain: 0.3 },
  { t: 42.6, type: 'marker', gain: 0.45 },
  { t: 45.3, type: 'stamp', gain: 0.5 },
  { t: 47.2, type: 'pop', gain: 0.3 }, { t: 48.5, type: 'pop', gain: 0.3 }, { t: 50.2, type: 'zil', gain: 0.35 },
  { t: 52.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 3.8, mood: 'tense' }, { from: 3.8, to: 26.8, mood: 'groove' }, { from: 26.8, to: 41.1, mood: 'drive' },
    { from: 41.1, to: 51.9, mood: 'triumph' }, { from: 51.9, to: 56, mood: 'end' },
  ],
};
