// "How Kentucky Fried Chicken Started" — OTTOMAN VOX (rebuilt by hand from the
// 2D OTTOMAN short: same voice and word timings). Harland Sanders stays an
// Ottoman miniature in his white suit; the evidence is on the Vox desk: the
// $105 check under a magnifying glass, a map of Corbin, the highway that
// bypassed it, the auction notice, the road trips, cents per chicken, the
// franchise chart, the $2 million sale.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Harland Sanders served chicken at his
// service station and café in Corbin, Kentucky, from the 1930s; the new
// Interstate 75 announced in the 1950s bypassed Corbin's US 25 traffic; he
// sold the café at auction in 1956 and, at 65, lived on a $105 Social
// Security check; he franchised his recipe for about 4–5 cents a chicken;
// over 600 outlets by 1963; sold the company in 1964 for $2 million (KFC
// history; Kentucky Historical Society).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Kentucky Fried Chicken Started',
  slug: 'kentucky-fried-chicken-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.6,
  voice: 'voice.mp3',
  seed: 67,
  captionChars: 18,
  hook: { text: 'Broke at *65*', label: 'KENTUCKY FRIED CHICKEN' },
  brandKit: '',
  outro: { at: 57.4 },
};

const COLONEL = { robe: '#f4f1ea', robeP: 'dots', robePc: '#d9d4c8', inner: '#ffffff', sash: '#1a1a1a', hat: 'shorthair', hair: '#ececec', beard: 'short', beardColor: '#f2f2f2', mustache: true, mustacheColor: '#e6e6e6', glasses: true, stringTie: true, shoes: '#1a1a1a' };
const OWNER = { robe: '#20408f', robeP: 'stripes', robePc: '#ecd57a', inner: '#f7eed6', hat: 'turban', hatColor: '#c4371f', mustache: true };
const SKINS = ['#f1d1a8', '#c68a5e', '#e2b48a', '#8a5a3c'];
const CORBIN = [-84.1, 36.95];

function station(c, k, w, h, t) {
  const P = k.P;
  c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#b7c49a'; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = '#8f8a80'; c.fillRect(0, h * 0.8, w, h * 0.08);
  k.house(c, w * 0.62, h * 0.74, w * 0.5, h * 0.34, { wall: '#f1ece0', roof: '#c4371f', window: '#3a4a5a' });
  k.rect(c, w * 0.42, h * 0.3, w * 0.4, h * 0.08, '#f7f2e6', P.ink, 2); c.font = `700 ${Math.round(h * 0.035)}px Garamond`; c.fillStyle = P.verm; c.textAlign = 'center'; c.fillText('SANDERS CAFÉ', w * 0.62, h * 0.36);
  for (const x of [0.16, 0.26]) { k.rect(c, w * x - 18, h * 0.56, 36, h * 0.16, P.verm, P.ink, 2); k.circle(c, w * x, h * 0.54, 18, P.white, P.ink, 2); }
}
function check(c, k, w, h) {
  const P = k.P;
  k.rect(c, 0, 0, w, h, '#e6efe0', P.ink, 2);
  c.strokeStyle = 'rgba(60,100,70,0.25)'; for (let y = 10; y < h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.font = `700 ${Math.round(h * 0.11)}px PlexMono`; c.fillStyle = P.ink; c.textAlign = 'left'; c.fillText('UNITED STATES TREASURY', w * 0.05, h * 0.18);
  c.font = `700 ${Math.round(h * 0.09)}px PlexMono`; c.fillText('PAY TO: HARLAND SANDERS', w * 0.05, h * 0.42); c.fillText('SOCIAL SECURITY', w * 0.05, h * 0.62);
  k.rect(c, w * 0.62, h * 0.66, w * 0.33, h * 0.24, '#fff', P.ink, 2); c.font = `700 ${Math.round(h * 0.15)}px PlexMono`; c.fillStyle = '#20408f'; c.fillText('$105.00', w * 0.65, h * 0.84);
}

export const scenes = [
  { // 0.00 "At 65, he lost his business and was living on a $105 Social Security check." — the hook montage
    start: 0, title: 'Kentucky Fried Chicken',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a bucket of fried chicken
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 840);
        v.cutout(ctx, W / 2, 880, { w: 520, h: 560, at: -0.1, enter: 'slap', border: 12 }, c => k.bucket(c, 0, 160, 2.4, 1));
        S.fx.impact(ctx, u, 0, W / 2, 860, { r: 300, color: v.VP.ink });
      } },
      { at: 0.55, trans: 'slam', draw(ctx, u, S) { // 65
        const { W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 720, 0, 65, tween(u, 0, 0.6), { size: 300, label: 'years old' });
      } },
      { at: 'lost', trans: 'flashcut', draw(ctx, u, S) { // archive film: the café, closed
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { station(c, k, w, h, S.t); k.stamp(c, 'CLOSED', w * 0.62, h * 0.55, 60, 1, -0.2, '#c4371f'); }, { tone: 'sepia', label: 'CORBIN, KY · 1956' });
      } },
      { at: 'business', trans: 'strobe', draw(ctx, u, S) { // his business, lost
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 760, 740, 500, { kind: 'ledger', headline: 'SANDERS CAFÉ', headSize: 54, textSize: 32, lines: ['restaurant .... SOLD', 'motel ......... SOLD', 'customers ..... 0'], rot: -0.03, at: 0, enter: 'slap' });
        k.stamp(ctx, 'LOST', 760, 980, 80, tween(u, 0.2, 0.5), -0.18, v.VP.red);
      } },
      { at: 'living', trans: 'whipup', draw(ctx, u, S) { // the check
        const { k, W, v } = S;
        const desk = c => { v.board(c, 'cream'); v.cutout(c, W / 2, 760, { w: 860, h: 380, border: 10, rot: -0.03 }, cc => { cc.translate(-410, -170); check(cc, k, 820, 340); }); };
        desk(ctx);
        v.lens(ctx, 720, 720, 170, 1.9, desk, { k: tween(u, 1.4, 1.7), sx: 690, sy: 830, angle: 0.8 });
      } },
    ],
  },
  { // 7.80 "1930s, Corbin, Kentucky."
    start: 7.6, title: 'Corbin, Kentucky · 1930s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1930s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1900, 1930, tween(u, yr - 0.2, yr + 0.6), { size: 200, comma: false, suffix: 's' });
      } },
      { at: 'Corbin', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ky = S.at('Kentucky');
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-85.3, 37.4], span: 7, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: CORBIN, name: 'Corbin', k: tween(u, 0, 0.35), dy: -60 }, { at: [-84.5, 38.04], name: 'Lexington', k: tween(u, ky, ky + 0.4) }] });
        v.headline(ctx, '*Kentucky*', W / 2, 1000, 90, { at: ky, font: v.FONT.head });
      } },
    ],
  },
  { // 10.90 "Harland Sanders serves fried chicken to travelers at his roadside service station."
    start: 10.75, title: 'The Roadside Station',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, ha = S.at('Harland'), fr = S.at('fried');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 1080, { w: 420, h: 800, ox: 210, oy: 780, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...COLONEL, s: 2.1, armF: [lerp(0.3, 1.6, tween(u, fr, fr + 0.4, ease.outBack)), 0.4], mood: 'happy', hold: cc => k.drumstick(cc, 0, -6, 0.8) }));
        v.label(ctx, 'HARLAND SANDERS', 760, 260, 400, 400, tween(u, ha, ha + 0.5), { size: 30 });
        v.cutout(ctx, 790, 820, { w: 260, h: 260, at: fr, enter: 'pop', border: 9 }, c => k.bucket(c, 0, 80, 1.1, 1));
      } },
      { at: 'travelers', trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, st = S.at('station');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 840, 700, { rot: -0.02, caption: 'Sanders Café, Corbin', print: { mode: 'color', cell: 6 } }, (c, w, h) => { station(c, k, w, h, S.t); c.save(); c.translate(lerp(-120, w * 0.25, clamp(u / 1.4)), h * 0.84); k.car(c, 0, 0, 0.9, S.t, '#3f68bd', ''); c.restore(); });
        v.label(ctx, 'SERVICE STATION + CAFÉ', 560, 1010, 560, 840, tween(u, st - 0.3, st + 0.2), { mono: true, size: 26, color: v.VP.red });
      } },
    ],
  },
  { // 16.86 "Then, in 1956, plans are announced for a new highway that will skip his town."
    start: 16.2, title: 'A New Highway · 1956',
    shots: [
      { trans: 'swipe', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1956');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 560, 800, 1930, 1960, tween(u, 0, 0.5), [{ y: 1932, text: 'café', k: tween(u, 0.1, 0.4) }, { y: 1956, text: 'new highway', k: tween(u, yr, yr + 0.4), color: v.VP.red }], { step: 5 });
      } },
      { at: 'highway', trans: 'zoom', source: 'Natural Earth; Interstate 75', draw(ctx, u, S) {
        const { W, H, v } = S, sk = S.at('skip');
        const LEX = [-84.5, 38.04], LON = [-84.08, 37.13], WIL = [-84.16, 36.74], KNOX = [-83.92, 35.96];
        const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-84.2, 37.0], span: 3.6, detail: '50m', highlight: { 'United States of America': '#efe6c9' },
          routes: [{ from: LEX, to: LON, k: tween(u, 0, 0.6), bend: 0.05, color: v.VP.blue }, { from: LON, to: WIL, k: tween(u, 0.5, 1.0), bend: -0.35, color: v.VP.blue }, { from: WIL, to: KNOX, k: tween(u, 0.9, 1.4), bend: 0.05, color: v.VP.blue }],
          cities: [{ at: CORBIN, name: 'Corbin', k: 1, dx: 90 }, { at: LEX, name: 'Lexington', k: 1 }, { at: KNOX, name: 'Knoxville', k: tween(u, 1.2, 1.5) }] });
        const [cx, cy] = pr(CORBIN);
        v.circle(ctx, cx, cy, 70, 60, tween(u, sk - 0.2, sk + 0.3));
        v.label(ctx, 'I-75 BYPASSES HIS CAFÉ', 260, 980, 330, 760, tween(u, 0.4, 0.8), { color: v.VP.blue, mono: true, size: 28 });
      } },
    ],
  },
  { // 22.76 "Customers disappear."
    start: 22.6, title: 'Customers Disappear', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, di = S.at('disappear');
      v.board(ctx, 'cork');
      for (let i = 0; i < 4; i++) { const gone = tween(u, di + i * 0.1, di + 0.5 + i * 0.1, ease.inCubic); if (gone < 1) v.cutout(ctx, 160 + i * 230, 1060, { w: 250, h: 480, ox: 125, oy: 460, border: 8, alpha: 1 - gone, lift: gone, rot: gone * (i - 1.5) * 0.4 }, c => k.figure(c, 0, 0, { robe: ['#c4371f', '#20408f', '#3d8458', '#8f6c14'][i], inner: '#f7eed6', hat: 'cap', hatColor: '#3a3a3a', s: 1.3, skin: SKINS[i] })); }
      v.counter(ctx, W / 2, 320, 100, 0, tween(u, di, di + 0.9), { size: 140, suffix: '%', label: 'of the customers' });
    },
  },
  { // 24.38 "He sells the café."
    start: 24.3, title: 'He Sells the Café', trans: 'slide',
    draw(ctx, u, S) {
      const { k, W, v } = S, se = S.at('sells');
      v.board(ctx, 'grid');
      v.clipping(ctx, W / 2, 520, 760, 560, { kind: 'pamphlet', masthead: 'Public Auction', date: 'CORBIN, KY · 1956', headline: 'Sanders Café', headSize: 62, textSize: 30, lines: ['Restaurant, motel and', 'service station for sale.'], rot: 0.02, at: 0, enter: 'slap' });
      k.stamp(ctx, 'SOLD', 760, 900, 80, tween(u, se, se + 0.3), -0.2, v.VP.red);
    },
  },
  { // 26.20 "Most people would retire."
    start: 26.1, title: 'Most Would Retire', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('retire');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 1080, { w: 420, h: 760, ox: 210, oy: 740, border: 12 }, c => k.figure(c, 0, 0, { ...COLONEL, s: 2.0, armF: [0.2, 0.2], mood: 'sad', look: 0.5 }));
      v.headline(ctx, 'Most would *retire*', W / 2, 180, 78, { at: re - 0.3, font: v.FONT.head });
    },
  },
  { // 27.86 "Instead, he takes his recipe on the road."
    start: 27.75, title: 'On the Road', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, re = S.at('recipe'), ro = S.at('road');
      v.board(ctx, 'grid');
      const x = lerp(-300, W + 300, tween(u, ro - 1.0, ro + 1.4));
      ctx.fillStyle = '#6f6a62'; ctx.fillRect(0, 760, W, 140); ctx.setLineDash([40, 30]); ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 830); ctx.lineTo(W, 830); ctx.stroke(); ctx.setLineDash([]);
      v.cutout(ctx, x, 780, { w: 440, h: 260, ox: 220, oy: 200, border: 9 }, c => k.car(c, 0, 0, 1.4, S.t, '#f4f1ea', ''));
      v.cutout(ctx, 760, 400, { w: 300, h: 320, at: re - 0.2, enter: 'pop', border: 9, rot: 0.06 }, c => k.pressureCooker(c, 0, 120, 1.3, S.t, 1));
      v.label(ctx, 'THE RECIPE + A PRESSURE COOKER', 420, 220, 680, 380, tween(u, re, re + 0.5), { mono: true, size: 24 });
      v.headline(ctx, 'On the *road*', W / 2, 1020, 80, { at: ro - 0.2, font: v.FONT.head });
    },
  },
  { // 31.42 "He drives from restaurant to restaurant, cooking for the owners."
    start: 31.3, title: 'Restaurant to Restaurant', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, co = S.at('cooking');
      const towns = [[-84.1, 36.95], [-84.5, 38.04], [-85.76, 38.25], [-82.99, 39.96], [-86.78, 36.16], [-84.39, 33.75], [-87.63, 41.88]];
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-85.3, 37.6], span: 14, detail: '50m', highlight: { 'United States of America': v.VP.hi },
        routes: towns.slice(1).map((d, i) => ({ from: towns[i], to: d, k: tween(u, i * 0.35, 0.4 + i * 0.35), bend: 0.15, color: v.VP.red })), cities: towns.map((d, i) => ({ at: d, name: '', k: tween(u, i * 0.35, i * 0.35 + 0.3) })) });
      v.cutout(ctx, 760, 1060, { w: 340, h: 600, ox: 170, oy: 580, at: co - 0.2, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...COLONEL, s: 1.55, armF: [1.4, 0.4], mood: 'happy', hold: cc => k.drumstick(cc, 0, -6, 0.7) }));
      v.label(ctx, 'COOKING FOR THE OWNERS', 330, 160, 330, 260, tween(u, co, co + 0.5), { mono: true, size: 26 });
    },
  },
  { // 35.48 "They pay him a few cents for every chicken they sell."
    start: 35.4, title: 'A Few Cents a Chicken', trans: 'stack', source: 'KFC history (≈4–5¢ per chicken)',
    draw(ctx, u, S) {
      const { k, W, v } = S, ce = S.at('cents'), ch = S.at('chicken');
      v.board(ctx, 'kraft');
      v.counter(ctx, W / 2, 360, 0, 4, tween(u, ce - 0.3, ce + 0.4), { size: 260, prefix: '≈', suffix: '¢', label: 'per chicken sold' });
      v.cutout(ctx, W / 2, 900, { w: 400, h: 300, at: ch - 0.2, enter: 'pop', border: 10 }, c => { for (let i = 0; i < 3; i++) k.drumstick(c, -100 + i * 100, 0, 1.6, i * 0.4); });
      S.fx.burst(ctx, u, ce, W / 2, 500, { kind: 'coins', n: 12 });
    },
  },
  { // 38.92 "It works. Restaurant after restaurant signs up."
    start: 38.7, title: 'It Works', trans: 'swipe', source: 'KFC history (first franchise 1952; 600+ outlets by 1963)',
    draw(ctx, u, S) {
      const { W, v } = S, wo = S.at('works'), si = S.at('signs');
      v.board(ctx, 'grid');
      v.bars(ctx, 200, 280, 560, 600, [0.02, 1], ['1952: FIRST', '1963'], tween(u, wo, si + 0.6), { focus: 1, valueText: (val, i) => ['1', '600+'][i] });
      v.headline(ctx, 'It *works*', W / 2, 160, 90, { at: wo, font: v.FONT.head });
    },
  },
  { // 42.70 "In 1964, he sells the company for $2 million."
    start: 42.5, title: 'Sold · 1964', trans: 'flashcut', source: 'KFC history',
    draw(ctx, u, S) {
      const { W, v } = S, yr = S.at('1964'), mi = S.at('million');
      v.board(ctx, 'lapis');
      v.counter(ctx, W / 2, 300, 1956, 1964, tween(u, yr - 0.1, yr + 0.5), { size: 130, comma: false, hi: false, color: v.VP.cream });
      v.cutout(ctx, W / 2, 700, { w: 860, h: 300, border: 0, jitter: 0.4 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-420, -130, 840, 260); });
      v.counter(ctx, W / 2, 690, 0, 2000000, tween(u, 0.25, mi + 0.3), { size: 130, prefix: '$', label: 'for the company' });
      S.fx.burst(ctx, u, mi, W / 2, 700, { kind: 'coins', n: 16 });
    },
  },
  { // 47.60 "A man who started over at 65"
    start: 45.95, title: 'Started Over at 65', trans: 'push',
    shots: [{ draw(ctx, u, S) {
      const { k, W, v } = S, ov = S.at('over'), six = S.at('65');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 520, 620, 780, { rot: 0.02, caption: 'Harland Sanders', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...COLONEL, s: 2.5, armF: [1.3, 0.4], mood: 'happy' }); });
      k.stamp(ctx, 'AT 65', 780, 950, 72, tween(u, ov, ov + 0.3), -0.15, v.VP.red);
      v.headline(ctx, 'Started *over*', W / 2, 1040, 64, { at: ov - 0.2, font: v.FONT.head });
    } },
    { at: '65', trans: 'slam', draw(ctx, u, S) {
      const { W, v } = S;
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 560, 0, 65, tween(u, 0, 0.5), { size: 300, label: 'years old — starting over' });
    } }],
  },
  { // 51.06 "became the face of Kentucky Fried Chicken."
    start: 50.95, title: 'The Face of the Brand', trans: 'seal',
    draw(ctx, u, S) {
      const { k, W, v } = S, fa = S.at('face');
      v.board(ctx, 'kraft');
      S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 600);
      v.cutout(ctx, W / 2, 760, { w: 600, h: 680, at: 0, enter: 'slap', border: 12 }, c => { k.bucket(c, 0, 280, 2.6, 1); c.save(); c.beginPath(); c.arc(0, -60, 120, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip(); k.figure(c, 0, 290, { ...COLONEL, s: 1.7 }); c.restore(); c.beginPath(); c.arc(0, -60, 120, 0, TAU); k.stroke(c, '#c4371f', 8); });
      v.headline(ctx, 'The *face* of the brand', W / 2, 190, 70, { at: fa - 0.2, font: v.FONT.head });
    },
  },
  { // 54.84 outro
    start: 54.75, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 260, h: 280, at: 0.6, enter: 'up', border: 10 }, c => k.bucket(c, 0, 90, 1.1, 1));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 0.7, type: 'counter', gain: 0.45 }, { t: 1.6, type: 'stamp', gain: 0.4 }, { t: 4.9, type: 'zoom', gain: 0.3 }, { t: 5.4, type: 'marker', gain: 0.4 },
  { t: 8.0, type: 'counter', gain: 0.4 }, { t: 9.5, type: 'pin', gain: 0.4 },
  { t: 11.3, type: 'pin', gain: 0.35 }, { t: 12.5, type: 'sizzle', gain: 0.4 }, { t: 14.0, type: 'swish', gain: 0.3 },
  { t: 17.2, type: 'counter', gain: 0.35 }, { t: 21.0, type: 'marker', gain: 0.45 },
  { t: 23.2, type: 'wind', gain: 0.35 }, { t: 23.4, type: 'counter', gain: 0.35 },
  { t: 25.0, type: 'stamp', gain: 0.55 },
  { t: 27.0, type: 'marker', gain: 0.35 },
  { t: 29.3, type: 'pop', gain: 0.35 }, { t: 30.0, type: 'whoosh', gain: 0.35 },
  { t: 32.0, type: 'pin', gain: 0.3 }, { t: 33.0, type: 'pin', gain: 0.3 }, { t: 34.0, type: 'sizzle', gain: 0.35 },
  { t: 36.4, type: 'counter', gain: 0.4 }, { t: 36.5, type: 'coins', gain: 0.4 },
  { t: 39.0, type: 'ding', gain: 0.4 }, { t: 41.4, type: 'counter', gain: 0.35 },
  { t: 42.8, type: 'counter', gain: 0.35 }, { t: 45.9, type: 'coins', gain: 0.45 }, { t: 45.95, type: 'hit', gain: 0.35 },
  { t: 49.4, type: 'stamp', gain: 0.5 },
  { t: 52.2, type: 'sparkle', gain: 0.4 },
  { t: 55.2, type: 'strum', gain: 0.45 },
].filter(s => s.gain > 0);

export const music = {
  kit: 'vox', bpm: 104, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 7.6, mood: 'sad' }, { from: 7.6, to: 16.2, mood: 'groove' }, { from: 16.2, to: 27.7, mood: 'sad' },
    { from: 27.7, to: 42.5, mood: 'drive' }, { from: 42.5, to: 54.7, mood: 'triumph' }, { from: 54.7, to: 59.6, mood: 'end' },
  ],
};
