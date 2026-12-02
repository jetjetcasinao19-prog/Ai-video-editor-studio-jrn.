// "How Basketball Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short: same voice and word timings). James Naismith and his students stay
// Ottoman miniatures; the evidence is on the Vox desk: a map of Springfield,
// Naismith's home in Canada, a ten-foot dimension line, the 13 rules, the
// calendar of the first game, the 1–0 scoreboard, the janitor's ladder, a
// world map with today's players.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): James Naismith, a Canadian (born in Almonte,
// Ontario), taught at the YMCA training school in Springfield, Massachusetts;
// he nailed two peach baskets 10 feet up, wrote 13 rules, and the first game
// was played on 21 December 1891, nine a side, ending 1–0; a janitor fetched
// the ball with a ladder; FIBA estimates about 450 million people play today
// (Naismith Hall of Fame; FIBA).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Basketball Started',
  slug: 'basketball-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 54.8,
  voice: 'voice.mp3',
  seed: 47,
  captionChars: 18,
  hook: { text: 'It started with *PEACH BASKETS*', label: 'BASKETBALL' },
  brandKit: '',
  outro: { at: 52.8 },
};

const NAISMITH = { robe: '#3d8458', robeP: 'cintamani', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c4371f', hat: 'turban', hatColor: '#20408f', mustache: true };
const BOSS = { robe: '#20408f', robeP: 'dots', robePc: '#ecd57a', inner: '#e9be6e', hat: 'turban', hatColor: '#c4371f', beard: 'short', glasses: true };
const RED = { robe: '#c4371f', robeP: 'dots', robePc: '#f7eed6', inner: '#f7eed6', hat: 'cap', hatColor: '#d6973a' };
const BLUE = { robe: '#3f68bd', robeP: 'dots', robePc: '#f7eed6', inner: '#f7eed6', hat: 'cap', hatColor: '#f8f2e2' };
const SKINS = ['#f1d1a8', '#e2b48a', '#f1d1a8', '#d9a878', '#f1d1a8'];
const SPRINGFIELD = [-72.59, 42.1], ALMONTE = [-76.19, 45.23];

// a leather soccer ball of the 1890s
function ball(c, k, r = 40) {
  const P = k.P;
  k.circle(c, 0, 0, r, '#b5763e', P.ink, 2.5);
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r, -r + i * r * 0.66); c.quadraticCurveTo(0, -r * 0.6 + i * r * 0.66, r, -r + i * r * 0.66); k.stroke(c, 'rgba(60,30,10,0.55)', 2); }
  c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); k.stroke(c, 'rgba(60,30,10,0.55)', 2);
  c.restore();
  c.beginPath(); c.ellipse(-r * 0.35, -r * 0.4, r * 0.25, r * 0.14, -0.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
}
// the 1891 gym: wood floor, a balcony rail, a peach basket nailed up on the left
function gym(c, k, w, h, t, o = {}) {
  const P = k.P;
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#8b5a33'; c.fillRect(0, h * 0.18, w, 18); for (let x = 10; x < w; x += 34) k.rect(c, x, h * 0.18 + 18, 8, 50, '#8b5a33', P.ink, 1);
  c.fillStyle = '#c79a5e'; c.fillRect(0, h * 0.72, w, h * 0.28);
  c.strokeStyle = 'rgba(90,55,25,0.35)'; c.lineWidth = 2; for (let x = 0; x < w; x += 60) { c.beginPath(); c.moveTo(x, h * 0.72); c.lineTo(x - 40, h); c.stroke(); }
  if (o.basket !== false) { c.save(); c.translate(w * 0.12, h * 0.38); k.peachBasket(c, 0, 0, 1.1, 0, !!o.ballIn); c.restore(); }
  if (o.window) { k.rect(c, w * 0.6, h * 0.3, w * 0.3, h * 0.3, '#cfe2ee', P.ink, 3); c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const x = w * 0.6 + ((i * 53) % 100) / 100 * w * 0.3, y = h * 0.3 + (((t * 50 + i * 37) % 100) / 100) * h * 0.3; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } }
}

export const scenes = [
  { // 0.02 "Basketball started with two peach baskets." — the hook montage
    start: 0, title: 'Basketball',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the ball slaps down
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 820);
        v.cutout(ctx, W / 2, 790, { w: 600, h: 600, at: -0.1, enter: 'slap', border: 12 }, c => ball(c, k, 270));
        S.fx.impact(ctx, u, 0, W / 2, 790, { r: 300, color: v.VP.ink });
      } },
      { at: 'started', trans: 'flashcut', draw(ctx, u, S) { // archive film: the old gym
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.save(); c.translate(w / 2, h / 2); const z = lerp(1.0, 1.08, u / 0.9); c.scale(z, z); c.translate(-w / 2, -h / 2); gym(c, k, w, h, S.t); for (let i = 0; i < 4; i++) k.figure(c, w * 0.35 + i * 120, h * 0.86, { ...(i % 2 ? RED : BLUE), s: 0.9, skin: SKINS[i], armF: [2.2, 0.4], walk: S.t * 6 + i }); c.restore(); }, { tone: 'sepia', label: 'SPRINGFIELD · 1891' });
      } },
      { at: 'two', trans: 'slam', draw(ctx, u, S) { // two baskets
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 470, 0, 2, tween(u, 0, 0.4), { size: 200, label: 'baskets' });
        for (let i = 0; i < 2; i++) v.cutout(ctx, 300 + i * 380, 860, { w: 320, h: 260, at: 0.1 + i * 0.15, enter: 'pop', border: 10 }, c => k.peachBasket(c, 0, 0, 1.5));
      } },
      { at: 'peach', trans: 'whipup', draw(ctx, u, S) { // full of peaches
        const { k, W, v } = S;
        const crate = c => { v.board(c, 'cream'); v.cutout(c, W / 2, 800, { w: 620, h: 460, border: 12, rot: -0.03 }, cc => k.peachBasket(cc, 0, 0, 2.7, 1)); };
        crate(ctx);
        v.lens(ctx, 620, 760, 150, 1.8, crate, { k: tween(u, 0.05, 0.25), sx: 520, sy: 720, angle: 0.8 });
      } },
      { at: 'baskets', trans: 'seal', draw(ctx, u, S) { // nailed to the wall
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 760);
        v.photo(ctx, W / 2, 760, 820, 560, { rot: 0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => { gym(c, k, w, h, S.t, { basket: false }); c.save(); c.translate(w / 2, h * 0.42); k.peachBasket(c, 0, 0, 1.9, 0, true); c.restore(); });
        v.circle(ctx, W / 2, 700, 170, 140, tween(u, 0.2, 0.7));
      } },
    ],
  },
  { // 4.42 "Springfield, Massachusetts."
    start: 4.3, title: 'Springfield, Mass.', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { W, H, v } = S, sp = S.at('Springfield'), ma = S.at('Massachusetts');
      S.cam(lerp(1.2, 1.0, tween(u, 0, 1.0, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-72.2, 42.0], span: 6, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: SPRINGFIELD, name: 'Springfield', k: tween(u, sp - 0.1, sp + 0.4), dy: -60 }, { at: [-71.06, 42.36], name: 'Boston', k: tween(u, ma, ma + 0.4) }] });
      v.headline(ctx, '*Massachusetts*', W / 2, 1000, 80, { at: ma, font: v.FONT.head });
    },
  },
  { // 6.30 "It's winter. Too cold to play outside."
    start: 6.2, title: "It's Winter", trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, wi = S.at('winter'), co = S.at('cold');
      v.board(ctx, 'slate');
      v.photo(ctx, W / 2, 520, 820, 700, { rot: -0.02, print: { mode: 'color', cell: 6 }, caption: 'December 1891' }, (c, w, h) => { gym(c, k, w, h, S.t, { window: true, basket: false }); for (let i = 0; i < 5; i++) k.figure(c, w * 0.15 + i * 110, h * 0.92, { ...(i % 2 ? RED : BLUE), s: 0.95, skin: SKINS[i], mood: 'sad', armF: [0.1, 0.1] }); });
      v.headline(ctx, 'Too *cold* outside', W / 2, 1020, 74, { at: co, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      S.fx.burst(ctx, u, wi, W / 2, 200, { kind: 'paper', n: 20, colors: ['#ffffff'] });
    },
  },
  { // 9.50 "A young gym teacher, James Naismith, gets a challenge from his boss."
    start: 9.4, title: 'James Naismith',
    shots: [
      { trans: 'slide', draw(ctx, u, S) {
        const { k, W, v } = S, ja = S.at('James'), te = S.at('teacher');
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 1080, { w: 440, h: 800, ox: 220, oy: 780, at: 0, enter: 'drop', border: 12 }, c => k.figure(c, 0, 0, { ...NAISMITH, s: 2.15, armF: [lerp(0.2, 1.4, tween(u, ja, ja + 0.4, ease.outBack)), 0.5], mood: 'happy', look: 0.2, hold: cc => ball(cc, k, 22) }));
        v.label(ctx, 'JAMES NAISMITH', 240, 280, 470, 420, tween(u, ja, ja + 0.5), { size: 30 });
        v.label(ctx, 'GYM TEACHER', 800, 640, 640, 560, tween(u, te, te + 0.5), { mono: true, size: 26, color: v.VP.red });
      } },
      { at: 'challenge', trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, bo = S.at('boss');
        v.board(ctx, 'cream');
        v.cutout(ctx, 280, 1080, { w: 380, h: 720, ox: 190, oy: 700, border: 11 }, c => k.figure(c, 0, 0, { ...NAISMITH, s: 1.85, armF: [0.4, 0.4], look: -0.3 }));
        v.cutout(ctx, 720, 1080, { w: 380, h: 720, ox: 190, oy: 700, at: 0.05, enter: 'right', border: 11 }, c => k.figure(c, 0, 0, { ...BOSS, s: 1.85, face: -1, armF: [2.2, 0.3], mood: 'happy' }));
        v.label(ctx, 'HIS BOSS', 830, 260, 720, 370, tween(u, bo, bo + 0.5), { mono: true, size: 28 });
        v.headline(ctx, 'A *challenge*', W / 2, 170, 80, { at: 0.05, font: v.FONT.head });
      } },
    ],
  },
  { // 14.10 "Invent an indoor game to keep his students active."
    start: 13.95, title: 'The Challenge', trans: 'swipe',
    draw(ctx, u, S) {
      const { W, v } = S, ind = S.at('indoor'), ac = S.at('active');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 3.4)), W / 2, 520);
      v.clipping(ctx, W / 2, 500, 780, 560, { kind: 'ledger', headline: 'THE TASK', headSize: 56, textSize: 38, lines: ['Invent an indoor game', 'for a cold winter.', 'Keep the class active.'], hiLine: 0, hiK: tween(u, ind - 0.3, ind + 0.4), circleLine: 2, circleK: tween(u, ac, ac + 0.5), rot: -0.02, at: 0, enter: 'drop' });
      v.counter(ctx, W / 2, 1000, 0, 14, tween(u, 0.4, 1.4), { size: 80, label: 'days to do it (traditional account)' });
    },
  },
  { // 17.58 "Fun fact, Naismith wasn't even American. He was Canadian."
    start: 17.45, title: 'Fun Fact',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) {
        const { k, W, v } = S, am = S.at('American');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 600, 760, { rot: 0.03, caption: 'James Naismith', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...NAISMITH, s: 2.5, armF: [0.4, 0.4] }); });
        v.label(ctx, 'AMERICAN?', 800, 990, 640, 820, tween(u, am - 0.3, am + 0.2), { mono: true, size: 34 });
        v.cross(ctx, 800, 990, 120, tween(u, am + 0.2, am + 0.5));
        v.headline(ctx, 'Fun *fact*', W / 2, 140, 74, { at: 0.05, font: v.FONT.head });
      } },
      { at: 'Canadian', lead: 0.25, trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-74.5, 44.0], span: 12, detail: '50m', highlight: { Canada: v.VP.red, 'United States of America': '#efe6c9' },
          routes: [{ from: ALMONTE, to: SPRINGFIELD, k: tween(u, 0.3, 1.0), bend: 0.25 }], cities: [{ at: ALMONTE, name: 'Almonte, Ontario', k: tween(u, 0, 0.3), dy: -60 }, { at: SPRINGFIELD, name: 'Springfield', k: tween(u, 0.6, 0.9) }] });
        v.headline(ctx, '*Canadian*', W / 2, 1000, 96, { at: 0, font: v.FONT.head });
      } },
    ],
  },
  { // 21.90 "He grabs a soccer ball."
    start: 21.65, title: 'A Soccer Ball', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, so = S.at('soccer');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 600, { w: 440, h: 440, at: 0.05, enter: 'slap', border: 12 }, c => ball(c, k, 190));
      v.label(ctx, 'A SOCCER BALL', W / 2, 1000, W / 2, 830, tween(u, so, so + 0.4), { mono: true, size: 34, color: v.VP.red });
    },
  },
  { // 23.46 "He nails two peach baskets ten feet up."
    start: 23.2, title: 'Ten Feet Up', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, na = S.at('nails'), te = S.at('ten');
      v.board(ctx, 'grid');
      k.rect(ctx, 0, 980, W, 80, '#c79a5e', P.ink, 2);
      v.cutout(ctx, 640, 240, { w: 320, h: 260, at: na - 0.1, enter: 'slap', border: 10 }, c => k.peachBasket(c, 0, 0, 1.6));
      k.rect(ctx, 760, 200, 30, 780, '#8b5a33', P.ink, 2);
      // the dimension line: 10 ft from the floor to the rim
      v.arrow(ctx, 340, 980, 340, 300, tween(u, te - 0.2, te + 0.4), v.VP.red, 10, 0);
      v.counter(ctx, 260, 640, 0, 10, tween(u, te - 0.2, te + 0.4), { size: 110, suffix: ' ft', comma: false });
      v.cutout(ctx, 520, 980, { w: 220, h: 420, ox: 110, oy: 400, border: 9 }, c => k.figure(c, 0, 0, { ...NAISMITH, s: 1.1, armF: [2.5, 0.3], look: -0.5 }));
    },
  },
  { // 26.24 "He writes 13 rules."
    start: 26.0, title: 'Thirteen Rules', trans: 'slide', source: 'Naismith, "Basket Ball" rules (1891)',
    draw(ctx, u, S) {
      const { W, v } = S, ru = S.at('rules'), th = S.at('13');
      v.board(ctx, 'cream');
      v.clipping(ctx, 430, 540, 640, 900, { kind: 'pamphlet', masthead: 'Basket Ball', date: 'J. NAISMITH · 1891', headline: '13 Rules', headSize: 60, textSize: 24, lines: ['1. The ball may be thrown…', '2. …batted in any direction', '3. A player cannot run with it', '…', '13. The side making the most', 'goals shall be the winner.'], hiLine: 2, hiK: tween(u, ru, ru + 0.6), rot: -0.02, at: 0, enter: 'drop' });
      v.counter(ctx, 840, 900, 0, 13, tween(u, th - 0.2, th + 0.5), { size: 150, label: 'rules' });
    },
  },
  { // 28.52 "Then the class plays the very first game. December 21st."
    start: 28.35, title: 'The First Game',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, H, v } = S, fi = S.at('first');
        v.dolly(ctx, [
          { z: 2.5, blur: 3, draw: c => gym(c, k, W, H, S.t, { basket: true }) },
          { z: 1, draw: c => { for (let i = 0; i < 6; i++) v.cutout(c, 120 + i * 150, 1020 - (i % 2) * 40, { w: 200, h: 400, ox: 100, oy: 380, border: 8 }, cc => k.figure(cc, 0, 0, { ...(i % 2 ? RED : BLUE), s: 1.15, skin: SKINS[i % 5], armF: [2.4, 0.4], walk: S.t * 6 + i, mood: 'happy' })); } },
          { z: 0.6, blur: 3, draw: c => { c.save(); c.translate(W * 0.5 + Math.sin(S.t * 2) * 200, 300 - Math.abs(Math.sin(S.t * 3)) * 160); ball(c, k, 60); c.restore(); } },
        ], { from: [W / 2, H / 2, 1.0], to: [W / 2 + 60, H / 2 - 40, 1.12], a: 0, b: 3.3 });
        v.headline(ctx, 'The very *first* game', W / 2, 170, 70, { at: fi - 0.2, font: v.FONT.head });
      } },
      { at: 'December', trans: 'whipup', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        v.cutout(ctx, W / 2, 520, { w: 560, h: 620, at: 0, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 480, 'DEC', '21', 0, tween(u, 0.3, 0.8)));
        v.counter(ctx, W / 2, 1000, 1880, 1891, tween(u, 0.1, 0.7), { size: 110, comma: false });
      } },
    ],
  },
  { // 33.32 "Nine players a side."
    start: 33.2, title: 'Nine a Side', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, ni = S.at('Nine');
      v.board(ctx, 'grid');
      for (let side = 0; side < 2; side++) for (let i = 0; i < 9; i++) v.cutout(ctx, 130 + (i % 3) * 120 + side * 460, 360 + Math.floor(i / 3) * 210, { w: 110, h: 200, ox: 55, oy: 190, at: ni + i * 0.05 + side * 0.1, enter: 'pop', border: 6, jitter: 0.6 }, c => k.figure(c, 0, 0, { ...(side ? RED : BLUE), s: 0.55, skin: SKINS[(i + side) % 5] }));
      v.headline(ctx, '*9* v *9*', W / 2, 1010, 110, { at: ni, font: v.FONT.block });
    },
  },
  { // 35.06 "And the final score? One to nothing."
    start: 34.95, title: 'The Final Score', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, sc = S.at('score'), on = S.at('One');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 500, { w: 820, h: 460, at: 0, enter: 'drop', border: 12 }, c => {
        k.rect(c, -390, -210, 780, 420, '#1d1a17', P.ink, 4);
        c.font = '400 200px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#ffd43b'; c.fillText(u > on - 0.05 ? '1' : '?', -200, 20); c.fillText(u > on + 0.4 ? '0' : '?', 200, 20); c.fillStyle = '#f7eed6'; c.fillText('–', 0, 10);
        c.font = '700 30px PlexMono'; c.fillText('BLUE', -200, -160); c.fillText('RED', 200, -160);
      });
      v.headline(ctx, 'One to *nothing*', W / 2, 1000, 80, { at: on, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.label(ctx, 'THE FINAL SCORE', W / 2, 160, W / 2, 270, tween(u, sc - 0.3, sc + 0.2), { color: v.VP.hi, mono: true, size: 30 });
    },
  },
  { // 38.72 "Plus, in those early games, every time someone scored, a janitor had to climb a ladder…"
    start: 37.95, title: "The Janitor's Ladder",
    shots: [
      { trans: 'push', draw(ctx, u, S) { // every time someone scored…
        const { k, W, v } = S, sc = S.at('scored');
        v.board(ctx, 'cream');
        v.photo(ctx, W / 2, 520, 820, 760, { rot: 0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => {
          gym(c, k, w, h, S.t, { basket: false }); c.save(); c.translate(w * 0.5, h * 0.36); k.peachBasket(c, 0, 0, 1.5, 0, u > sc + 0.3); c.restore();
          const q = clamp((u - sc + 0.6) / 0.7); if (q > 0 && q < 1) { c.save(); c.translate(lerp(w * 0.15, w * 0.5, q), lerp(h * 0.7, h * 0.3, q) - Math.sin(q * Math.PI) * 150); ball(c, k, 26); c.restore(); }
          k.figure(c, w * 0.2, h * 0.95, { ...BLUE, s: 1.0, skin: SKINS[1], armF: [2.6, 0.4], mood: 'happy' });
        });
        v.headline(ctx, 'Every time someone *scored*', W / 2, 1010, 60, { at: sc - 0.2, font: v.FONT.head, maxW: 880 });
      } },
      { at: 'janitor', trans: 'stack', draw(ctx, u, S) { // the janitor climbs the ladder
        const { k, W, v } = S, cl = S.at('climb'), ba = S.at('ball');
        const wall = c => { gym(c, k, W, 1060, S.t, { basket: false }); c.save(); c.translate(W * 0.5, 300); k.peachBasket(c, 0, 0, 1.6, 0, u < ba + 0.2); c.restore(); k.ladder(c, W * 0.5 - 30, 330, 1000, 90); const up = tween(u, cl - 0.2, ba, ease.inOut); k.figure(c, W * 0.5 - 30, lerp(1000, 620, up), { robe: '#5a5a5a', inner: '#d8d0bd', hat: 'cap', hatColor: '#3a3a3a', s: 1.2, armF: [2.5, 2.2], mood: 'calm' }); };
        wall(ctx);
        v.lens(ctx, 760, 760, 160, 1.8, wall, { k: tween(u, ba - 0.6, ba - 0.3), sx: W * 0.5, sy: 330, angle: 2.3 });
        v.label(ctx, 'THE JANITOR', 220, 560, 380, 700, tween(u, 0.1, 0.6), { mono: true, size: 28 });
      } },
    ],
  },
  { // 44.96 "Those 13 rules became one of the most popular sports on Earth."
    start: 44.85, title: 'A Game for the World',
    shots: [
      { trans: 'swipe', draw(ctx, u, S) {
        const { W, v } = S, ru = S.at('rules');
        v.board(ctx, 'grid');
        v.clipping(ctx, W / 2, 520, 700, 820, { kind: 'pamphlet', masthead: 'Basket Ball', date: 'J. NAISMITH · 1891', headline: '13 Rules', headSize: 60, textSize: 24, lines: ['1. The ball may be thrown…', '…', '13. The side making the most', 'goals shall be the winner.'], circleLine: 0, circleK: tween(u, ru, ru + 0.5), rot: 0.03, at: 0, enter: 'slap' });
      } },
      { at: 'most', trans: 'zoom', source: 'FIBA (≈450 million players)', draw(ctx, u, S) {
        const { W, H, v } = S, ea = S.at('Earth');
        v.map(ctx, 0, 0, W, H, { style: 'piri', center: [10, 20], span: 300, detail: '110m', cities: [{ at: SPRINGFIELD, name: 'Springfield, 1891', k: tween(u, 0, 0.3) }] });
        v.cutout(ctx, W / 2, 940, { w: 820, h: 220, border: 0, jitter: 0.4 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-400, -100, 800, 200); });
        v.counter(ctx, W / 2, 930, 0, 450000000, tween(u, 0.1, ea), { size: 90, prefix: '≈', label: 'people play it today' });
      } },
    ],
  },
  { // 50.58 outro
    start: 50.45, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 340, h: 280, at: 0.6, enter: 'up', border: 10 }, c => k.peachBasket(c, 0, 0, 1.5, 0, true));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.6, type: 'counter', gain: 0.4 }, { t: 2.9, type: 'thud', gain: 0.35 },
  { t: 4.6, type: 'pin', gain: 0.45 }, { t: 6.4, type: 'wind', gain: 0.35 }, { t: 7.6, type: 'buzzer', gain: 0.25 },
  { t: 10.8, type: 'pin', gain: 0.35 }, { t: 11.1, type: 'knock', gain: 0.3 }, { t: 13.0, type: 'marker', gain: 0.35 },
  { t: 14.6, type: 'marker', gain: 0.4 }, { t: 16.4, type: 'marker', gain: 0.4, pitch: 1.2 },
  { t: 17.7, type: 'ding', gain: 0.35 }, { t: 19.6, type: 'buzzer', gain: 0.3 }, { t: 20.5, type: 'pin', gain: 0.4 },
  { t: 22.4, type: 'thud', gain: 0.45 }, { t: 23.5, type: 'knock', gain: 0.45 }, { t: 23.75, type: 'knock', gain: 0.4 }, { t: 25.0, type: 'marker', gain: 0.4 },
  { t: 26.6, type: 'counter', gain: 0.45 }, { t: 27.3, type: 'marker', gain: 0.35 },
  { t: 28.8, type: 'crowd', gain: 0.35 }, { t: 30.2, type: 'footsteps', gain: 0.3 }, { t: 32.1, type: 'marker', gain: 0.4 },
  { t: 33.5, type: 'pop', gain: 0.3 }, { t: 33.9, type: 'pop', gain: 0.3 },
  { t: 36.6, type: 'ding', gain: 0.5 }, { t: 37.0, type: 'buzzer', gain: 0.3 },
  { t: 40.7, type: 'applause', gain: 0.3 }, { t: 42.5, type: 'clank', gain: 0.4 }, { t: 43.7, type: 'pop', gain: 0.35 },
  { t: 45.6, type: 'marker', gain: 0.4 }, { t: 48.3, type: 'counter', gain: 0.45 }, { t: 49.0, type: 'sparkle', gain: 0.35 },
  { t: 50.9, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 110, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 4.3, mood: 'intro' }, { from: 4.3, to: 13.9, mood: 'groove' }, { from: 13.9, to: 28.3, mood: 'drive' },
    { from: 28.3, to: 44.8, mood: 'groove' }, { from: 44.8, to: 50.4, mood: 'triumph' }, { from: 50.4, to: 54.8, mood: 'end' },
  ],
};
