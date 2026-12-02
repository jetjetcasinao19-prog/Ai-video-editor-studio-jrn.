// "How OK Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN short:
// same voice and word timings). The editor, Van Buren, his fans and the
// researcher stay Ottoman miniatures; the evidence is on the Vox desk: the
// 1830s abbreviation fad, the Boston Morning Post of 23 March 1839 with "o.k."
// circled, the red-pen spelling, Old Kinderhook on a map, the OK Clubs, the
// 1960s research, a world map that says OK.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Boston papers of the 1830s joked with
// abbreviations of misspellings (O.W. "oll wright", K.Y. "know yuse", N.S.
// "nuff sed"); the Boston Morning Post of 23 March 1839 printed "o.k. — all
// correct"; in 1840 Martin Van Buren ("Old Kinderhook", from Kinderhook, NY)
// ran for re-election and supporters formed OK Clubs; he lost; Allen Walker
// Read traced it in the 1960s (Smithsonian; Merriam-Webster).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How OK Started',
  slug: 'ok-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.8,
  voice: 'voice.mp3',
  seed: 73,
  captionChars: 18,
  hook: { text: 'OK started as a *JOKE*', label: 'OK' },
  brandKit: '',
  outro: { at: 59.25 },
};

const VAN = { robe: '#2a2f45', robeP: 'stripes', robePc: '#3f4760', inner: '#f7eed6', sash: '#c4371f', hat: 'shorthair', hair: '#bdb6a8', beard: 'chin', beardColor: '#c9b8a0' };
const RESEARCHER = { robe: '#7a5a3a', robeP: 'dots', robePc: '#5e4630', inner: '#f7eed6', sash: '#20408f', hat: 'shorthair', hair: '#d9d4c8', glasses: true, mustache: true, mustacheColor: '#d9d4c8' };
const EDITOR = { robe: '#20408f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#f7eed6', hat: 'turban', hatColor: '#c4371f', mustache: true };
const SKINS = ['#f1d1a8', '#c68a5e', '#8a5a3c', '#e2b48a', '#a86c45', '#f1d1a8'];
const FAD = [['O.W.', 'OLL WRIGHT'], ['K.Y.', 'KNOW YUSE'], ['N.S.', 'NUFF SED']];
const BOSTON = [-71.06, 42.36], KINDER = [-73.7, 42.4];
const WORLD = [[-74, 40.7], [-0.1, 51.5], [2.35, 48.86], [139.7, 35.7], [-46.6, -23.5], [77.2, 28.6], [28.0, -26.2], [151.2, -33.9], [37.6, 55.75], [-99.1, 19.4], [121.5, 31.2], [31.2, 30.0]];

function bigOK(c, size = 300, fill = '#ffd43b') { c.font = `400 ${size}px ArchivoBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = size * 0.06; c.strokeStyle = '#1d1a17'; c.strokeText('OK', 0, size * 0.05); c.fillStyle = fill; c.fillText('OK', 0, size * 0.05); }
function bubble(c, k, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.roundRect(-46, -30, 92, 56, 18); c.moveTo(-14, 26); c.lineTo(-24, 46); c.lineTo(4, 26); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#1d1a17'; c.lineWidth = 3; c.stroke(); c.font = '400 34px ArchivoBlack'; c.fillStyle = '#1d1a17'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OK', 0, 0); c.restore(); }
function okWorld(ctx, v, W, H, u, t, at = 0) {
  const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [10, 18], span: 300, detail: '110m', t });
  WORLD.forEach((p, i) => { const q = tween(u, at + i * 0.08, at + 0.25 + i * 0.08, ease.outBack); if (q > 0) { const [x, y] = pr(p); bubble(ctx, null, x, y - 30, q * 0.9); } });
}

export const scenes = [
  { // 0.06 "OK is one of the most used words on earth, and it started as a joke." — the hook montage
    start: 0, title: 'OK',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: OK
        const { W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 820);
        v.cutout(ctx, W / 2, 800, { w: 760, h: 460, at: -0.1, enter: 'slap', border: 14, rot: -0.05 }, c => bigOK(c, 340));
        S.fx.impact(ctx, u, 0, W / 2, 800, { r: 340, color: v.VP.ink });
      } },
      { at: 'most', trans: 'flashcut', draw(ctx, u, S) { // archive film: an 1830s newsroom
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#ddd3ba'; c.fillRect(0, 0, w, h); k.figure(c, w * 0.32, h * 0.95, { ...EDITOR, s: 2.0, armF: [1.4, 0.6] }); for (let i = 0; i < 4; i++) k.rect(c, w * 0.55 + i * 18, h * 0.45 + i * 30, 300, 200, '#f4ecd8', k.P.ink, 2); }, { tone: 'sepia', label: 'BOSTON · 1830s' });
      } },
      { at: 'words', trans: 'slam', draw(ctx, u, S) { // on earth
        const { W, H, v } = S;
        okWorld(ctx, v, W, H, u, S.t, 0.05);
      } },
      { at: 'earth', trans: 'zoom', draw(ctx, u, S) { // …on earth: closer
        const { W, H, v } = S;
        S.cam(lerp(1.5, 1.35, tween(u, 0, 2)), W / 2 + 80, H / 2 - 40);
        okWorld(ctx, v, W, H, u, S.t, -1);
      } },
      { at: 'started', trans: 'flashcut', draw(ctx, u, S) { // it started…
        const { W, v } = S;
        v.board(ctx, 'kraft');
        v.clipping(ctx, W / 2, 760, 760, 520, { kind: 'news', masthead: 'Boston Morning Post', date: '1839', headline: 'o.k.', headSize: 120, textSize: 30, lines: ['— all correct —'], rot: -0.03, at: 0, enter: 'slap' });
      } },
      { at: 'joke', trans: 'seal', draw(ctx, u, S) { // …a joke
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 760);
        v.cutout(ctx, W / 2, 780, { w: 640, h: 400, border: 12, rot: 0.04 }, c => bigOK(c, 280));
        k.stamp(ctx, 'A JOKE', W / 2, 1010, 80, tween(u, 0.1, 0.4), -0.15, v.VP.red);
      } },
    ],
  },
  { // 6.90 "1830s, Boston."
    start: 6.8, title: 'Boston · 1830s',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('1830s');
        v.board(ctx, 'grid');
        v.counter(ctx, W / 2, 520, 1800, 1830, tween(u, yr - 0.2, yr + 0.5), { size: 200, comma: false, suffix: 's' });
      } },
      { at: 'Boston', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.2, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-71.3, 42.3], span: 4, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: BOSTON, name: 'Boston', k: tween(u, 0, 0.35), dy: -60 }] });
      } },
    ],
  },
  { // 9.52 "Newspapers have a trend. Joke abbreviations of misspelled words."
    start: 9.4, title: 'A Newspaper Trend',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S, tr = S.at('trend');
        v.board(ctx, 'cork');
        for (let i = 0; i < 4; i++) v.clipping(ctx, 260 + (i % 2) * 420, 340 + Math.floor(i / 2) * 430, 380, 380, { kind: 'news', masthead: ['Morning Post', 'Daily Times', 'Evening Gazette', 'Transcript'][i], date: 'BOSTON · 183' + (5 + i), headline: '', lines: ['……', '……'], at: 0.1 + i * 0.12, enter: 'slap', rot: (i % 2 ? 1 : -1) * 0.05, seed: i + 3, tape: false, u });
        v.headline(ctx, 'A newspaper *trend*', W / 2, 1040, 66, { at: tr - 0.2, font: v.FONT.head });
      } },
      { at: 'Joke', trans: 'whipup', draw(ctx, u, S) {
        const { W, v } = S, mi = S.at('misspelled');
        v.board(ctx, 'grid');
        FAD.forEach(([ab, full], i) => {
          const y = 300 + i * 260, at = 0.1 + i * 0.25;
          v.cutout(ctx, 300, y, { w: 300, h: 200, at, enter: 'slap', border: 10, rot: (i - 1) * 0.06 }, c => { c.font = '400 110px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = v.VP.ink; c.fillText(ab, 0, 6); });
          v.headline(ctx, `"*${full}*"`, 720, y, 44, { at: at + 0.3, font: v.FONT.head });
        });
        v.label(ctx, 'MISSPELLED ON PURPOSE', W / 2, 1060, W / 2, 940, tween(u, mi, mi + 0.5), { color: v.VP.red, mono: true, size: 28 });
      } },
    ],
  },
  { // 14.62 "On March 23rd, 1839, the Boston Morning Post prints OK,"
    start: 14.5, title: 'Boston Morning Post · 1839', source: 'Boston Morning Post, 23 March 1839',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, ma = S.at('March'), yr = S.at('1839');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 560, { w: 460, h: 520, at: ma - 0.2, enter: 'slap', border: 12, rot: -0.04 }, c => k.calendarPage(c, 0, 0, 400, 'MAR', '23', 0, tween(u, ma + 0.3, ma + 0.8)));
        v.counter(ctx, 780, 600, 1830, 1839, tween(u, yr - 0.2, yr + 0.5), { size: 120, comma: false });
      } },
      { at: 'Boston', trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S, ok = S.at(/^OK,?$/);
        const page = c => { v.board(c, 'grid'); v.clipping(c, W / 2, 540, 820, 760, { kind: 'news', masthead: 'Boston Morning Post', date: 'SATURDAY, MARCH 23, 1839', headline: '', textSize: 32, lines: ['…would have the "contri-', 'bution box," et ceteras,', 'o.k. — all correct — and', 'cause the corks to fly…'], hiLine: 2, hiK: tween(u, ok - 0.2, ok + 0.4), rot: -0.02, at: 0, enter: 'drop' }); };
        page(ctx);
        v.lens(ctx, 640, 560, 170, 1.9, page, { k: tween(u, ok, ok + 0.3), sx: 330, sy: 610, angle: 0.8 });
      } },
    ],
  },
  { // 20.42 "short for All Correct, spelled wrong on purpose."
    start: 19.8, title: '“Oll Korrect”',
    shots: [
      { trans: 'slide', draw(ctx, u, S) {
        const { W, v } = S, al = S.at('All');
        v.board(ctx, 'cream');
        v.headline(ctx, '*O.K.*', W / 2, 360, 200, { at: 0.1, font: v.FONT.block });
        v.headline(ctx, '= all correct', W / 2, 640, 90, { at: al - 0.2, font: v.FONT.head });
      } },
      { at: 'spelled', trans: 'cut', draw(ctx, u, S) {
        const { W, v } = S, pu = S.at('purpose');
        v.board(ctx, 'grid');
        v.headline(ctx, '*O*ll *K*orrect', W / 2, 460, 120, { at: 0.05, font: v.FONT.head });
        v.circle(ctx, 210, 460, 80, 90, tween(u, 0.3, 0.7)); v.circle(ctx, 520, 460, 80, 90, tween(u, 0.5, 0.9));
        v.label(ctx, 'A → O', 210, 700, 210, 560, tween(u, 0.6, 1.0), { color: v.VP.red, mono: true, size: 34 });
        v.label(ctx, 'C → K', 560, 700, 520, 560, tween(u, 0.8, 1.2), { color: v.VP.red, mono: true, size: 34 });
        v.headline(ctx, 'Wrong on *purpose*', W / 2, 960, 70, { at: pu - 0.4, font: v.FONT.head });
      } },
    ],
  },
  { // 25.52 "Most of these jokes died fast."
    start: 25.4, title: 'Most Jokes Died', trans: 'whip',
    draw(ctx, u, S) {
      const { v } = S, di = S.at('died');
      v.board(ctx, 'cork');
      FAD.forEach(([ab], i) => { const g = tween(u, di + i * 0.12, di + 0.6 + i * 0.12, ease.inCubic); v.cutout(ctx, 200 + i * 300, 560 + g * 500, { w: 260, h: 180, border: 10, rot: (i - 1) * 0.1 + g * 0.8, alpha: 1 - g * 0.8 }, c => { c.font = '400 96px ArchivoBlack'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = v.VP.ink; c.fillText(ab, 0, 6); }); v.cross(ctx, 200 + i * 300, 560, 90, tween(u, di - 0.3 + i * 0.1, di + i * 0.1)); });
    },
  },
  { // 28.02 "OK didn't."
    start: 27.9, title: "OK Didn't", trans: 'flashcut',
    draw(ctx, u, S) {
      const { W, v } = S, ok = S.at('OK');
      v.board(ctx, 'lapis');
      S.fx.rays(ctx, W / 2, 560, u, { color: '#fff3c4', alpha: 0.2 });
      v.cutout(ctx, W / 2, 560, { w: 680, h: 420, at: ok - 0.05, enter: 'slap', border: 14 }, c => bigOK(c, 300));
      v.headline(ctx, 'OK *didn’t*', W / 2, 1000, 90, { at: ok + 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 30.12 "In 1840, President Martin Van Buren runs for re-election."
    start: 29.9, title: 'Van Buren · 1840', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1840'), ma = S.at('Martin');
      v.board(ctx, 'cream');
      v.photo(ctx, 400, 540, 560, 760, { rot: -0.03, caption: 'Martin Van Buren', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...VAN, s: 2.4, armF: [1.0, 0.4] }); });
      v.counter(ctx, 820, 330, 1839, 1840, tween(u, yr - 0.1, yr + 0.4), { size: 100, comma: false });
      v.label(ctx, 'PRESIDENT', 820, 760, 620, 640, tween(u, ma - 0.3, ma + 0.2), { color: v.VP.red, mono: true, size: 30 });
    },
  },
  { // 34.22 "His nickname? Old Kinderhook, after his hometown in New York."
    start: 34.1, title: 'Old Kinderhook',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S, ol = S.at('Old'), ki = S.at('Kinderhook');
        v.board(ctx, 'grid');
        v.headline(ctx, 'His nickname?', W / 2, 220, 70, { at: 0.05, font: v.FONT.head });
        v.headline(ctx, '*O*ld *K*inderhook', W / 2, 560, 104, { at: ol - 0.1, font: v.FONT.head });
        v.circle(ctx, 170, 560, 70, 80, tween(u, ki, ki + 0.4)); v.circle(ctx, 400, 560, 70, 80, tween(u, ki + 0.2, ki + 0.6));
      } },
      { at: 'hometown', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S, ny = S.at('New');
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-74.4, 42.0], span: 5, detail: '50m', highlight: { 'United States of America': v.VP.hi }, cities: [{ at: KINDER, name: 'Kinderhook', k: tween(u, 0, 0.3), dy: -60 }, { at: [-74.0, 40.71], name: 'New York City', k: tween(u, ny, ny + 0.3) }] });
      } },
    ],
  },
  { // 39.14 "His fans form OK Clubs."
    start: 39.0, title: 'The OK Clubs', trans: 'slide', source: 'Democratic O.K. Club, New York, 1840',
    draw(ctx, u, S) {
      const { k, W, v } = S, cl = S.at('Clubs');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 5; i++) v.cutout(ctx, 120 + i * 210, 1080, { w: 230, h: 460, ox: 115, oy: 440, at: 0.1 + i * 0.08, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { robe: ['#2a2f45', '#7a4a2a', '#3d6b4f', '#5a2e4a', '#20408f'][i], inner: '#f7eed6', hat: i % 2 ? 'bowler' : 'shorthair', hatColor: '#2a2622', hair: '#3a2a20', s: 1.25, skin: SKINS[i], mood: 'happy', armF: [2.5, 0.4] }));
      v.cutout(ctx, W / 2, 380, { w: 760, h: 280, at: cl - 0.3, enter: 'drop', border: 12 }, c => { c.fillStyle = '#c4371f'; c.fillRect(-360, -120, 720, 240); c.font = '400 130px ArchivoBlack'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('O.K. CLUB', 0, 10); });
    },
  },
  { // 42.30 "Van Buren loses, but the word wins."
    start: 42.2, title: 'The Word Wins', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, v } = S, lo = S.at('loses'), wi = S.at('wins');
      v.board(ctx, 'cork');
      v.split(ctx, [
        { at: 0, label: 'VAN BUREN LOSES', draw: (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w * 0.3, h + 200, { ...VAN, s: 1.6, mood: 'sad' }); v.cross(c, w * 0.7, h * 0.5, 90, tween(u, lo, lo + 0.4)); } },
        { at: wi - 0.5, label: 'THE WORD WINS', draw: (c, w, h) => { c.fillStyle = '#1f4f86'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); bigOK(c, 220); c.restore(); } },
      ], { gap: 22 });
    },
  },
  { // 46.24 "In the 1960s, a language researcher traced it back to that one newspaper joke."
    start: 46.1, title: 'Traced Back · 1960s', source: 'Allen Walker Read, American Speech (1963–64)',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { k, W, v } = S, re = S.at('researcher');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 300, 1080, { w: 400, h: 760, ox: 200, oy: 740, at: 0, enter: 'left', border: 12 }, c => k.figure(c, 0, 0, { ...RESEARCHER, s: 2.0, armF: [1.4, 0.4], hold: cc => k.openBook(cc, 0, -10, 90, 60) }));
        v.label(ctx, 'ALLEN WALKER READ', 720, 360, 360, 460, tween(u, re - 0.3, re + 0.2), { size: 28 });
        v.counter(ctx, 760, 760, 1900, 1963, tween(u, 0.1, 0.8), { size: 100, comma: false });
      } },
      { at: 'traced', trans: 'whipup', draw(ctx, u, S) {
        const { W, v } = S, jo = S.at('joke');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 520, 800, 1830, 1970, tween(u, 0, 0.4), [{ y: 1839, text: 'the joke', k: tween(u, jo - 0.4, jo), color: v.VP.red }, { y: 1963, text: 'traced', k: tween(u, 0, 0.3) }], { step: 10 });
        v.arrow(ctx, 860, 640, 180, 640, tween(u, 0.3, 1.2), v.VP.red, 10, 0.25);
        v.clipping(ctx, W / 2, 900, 520, 260, { kind: 'news', masthead: 'Boston Morning Post', date: '1839', headline: '', lines: ['o.k. — all correct'], hiLine: 0, hiK: tween(u, jo, jo + 0.4), rot: 0.03, at: jo - 0.5, enter: 'slap' });
      } },
    ],
  },
  { // 51.66 "A silly spelling joke that the whole world now says."
    start: 51.5, title: 'The Whole World Says It',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { W, v } = S, si = S.at('silly');
        v.board(ctx, 'cream');
        v.cutout(ctx, W / 2, 520, { w: 680, h: 420, border: 14, rot: -0.04 }, c => bigOK(c, 300));
        v.headline(ctx, 'A *silly* spelling joke', W / 2, 1000, 64, { at: si - 0.2, font: v.FONT.head });
      } },
      { at: 'whole', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        okWorld(ctx, v, W, H, u, S.t, 0.1);
      } },
    ],
  },
  { // 56.76 outro
    start: 56.6, title: 'The Origin of Things', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1070, { w: 380, h: 240, at: 0.6, enter: 'pop', border: 10 }, c => bigOK(c, 160));
    },
  },
];

export const sfx = [
  { t: 0.06, type: 'slam', gain: 0.4 }, ...Array.from({ length: 12 }, (_, i) => ({ t: +(2.05 + i * 0.08).toFixed(2), type: 'pop', gain: 0.18, pitch: 1 + (i % 4) * 0.1 })), { t: 5.5, type: 'stamp', gain: 0.45 },
  { t: 7.0, type: 'counter', gain: 0.35 }, { t: 8.3, type: 'pin', gain: 0.4 },
  { t: 9.7, type: 'paper', gain: 0.3 }, { t: 11.6, type: 'pop', gain: 0.3 }, { t: 11.85, type: 'pop', gain: 0.3 }, { t: 12.1, type: 'pop', gain: 0.3 }, { t: 13.3, type: 'marker', gain: 0.4 },
  { t: 15.0, type: 'marker', gain: 0.35 }, { t: 15.9, type: 'counter', gain: 0.35 }, { t: 18.9, type: 'marker', gain: 0.45 },
  { t: 21.6, type: 'ding', gain: 0.35 }, { t: 23.4, type: 'pen', gain: 0.4 }, { t: 23.7, type: 'pen', gain: 0.4 },
  { t: 26.5, type: 'flop', gain: 0.35 }, { t: 28.1, type: 'sparkle', gain: 0.45 },
  { t: 30.2, type: 'counter', gain: 0.35 }, { t: 31.5, type: 'pin', gain: 0.35 },
  { t: 35.5, type: 'marker', gain: 0.4 }, { t: 35.9, type: 'marker', gain: 0.4, pitch: 1.2 }, { t: 37.2, type: 'pin', gain: 0.35 },
  { t: 39.4, type: 'crowd', gain: 0.35 }, { t: 40.8, type: 'applause', gain: 0.3 },
  { t: 42.8, type: 'buzzer', gain: 0.3 }, { t: 44.7, type: 'ding', gain: 0.45 },
  { t: 46.5, type: 'counter', gain: 0.3 }, { t: 48.0, type: 'pin', gain: 0.3 }, { t: 50.6, type: 'marker', gain: 0.4 },
  { t: 52.2, type: 'marker', gain: 0.35 }, ...Array.from({ length: 12 }, (_, i) => ({ t: +(54.0 + i * 0.08).toFixed(2), type: 'pop', gain: 0.18, pitch: 1 + (i % 4) * 0.1 })),
  { t: 56.8, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 108, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 6.8, mood: 'intro' }, { from: 6.8, to: 25.4, mood: 'groove' }, { from: 25.4, to: 29.9, mood: 'tense' },
    { from: 29.9, to: 46.1, mood: 'drive' }, { from: 46.1, to: 56.6, mood: 'triumph' }, { from: 56.6, to: 59.8, mood: 'end' },
  ],
};
