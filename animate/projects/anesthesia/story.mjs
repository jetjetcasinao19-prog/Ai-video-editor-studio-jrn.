// "How Modern Anesthesia Started" — OTTOMAN VOX: surgery before 1846, Morton's
// ether inhaler, Ether Day at Massachusetts General Hospital, and Crawford
// Long's earlier, unpublished operation. Ottoman-miniature cutouts on a Vox
// research board: timeline, real maps, a pain gauge, an inhaler diagram.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - 16 October 1846, Massachusetts General Hospital, Boston (the operating
//   theater now called the Ether Dome): dentist William T. G. Morton gave
//   ether with his glass inhaler; surgeon John Collins Warren removed a tumor
//   from the neck of Edward Gilbert Abbott, aged 20.
// - Warren is reported to have said "Gentlemen, this is no humbug."
// - Crawford W. Long used ether for surgery in Jefferson, Georgia on
//   30 March 1842, but published only in 1849.
// - Other contributors: Horace Wells (nitrous oxide, 1844–45), chemist
//   Charles T. Jackson.
// Sources: Massachusetts General Hospital; Wood Library-Museum of Anesthesiology.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Modern Anesthesia Started',
  slug: 'anesthesia-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 63.2,
  voice: 'voice.mp3',
  seed: 103,
  captionChars: 18,
  hook: { text: 'Surgery, wide *AWAKE*', label: 'ANESTHESIA', until: 5.9, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 60.7 },
  freezes: [{ t: 47.0, dur: 0.9, label: 'FOUR YEARS EARLIER.', y: 0.26 }],
};

// ---------- the cast ----------
const MORTON = { robe: '#26221e', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#3a2a20', beard: 'none', mustache: true };
const WARREN = { robe: '#2f3a4a', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#cfc6b4', beard: 'none' };
const ABBOTT = { robe: '#d6973a', inner: '#f8f2e2', sash: '#3d8458', hat: 'cap', hatColor: '#6b4a32', beard: 'none' };
const LONG = { robe: '#3d4a3a', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#2a1c12', beard: 'none' };
const WELLS = { robe: '#4a3a5a', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#3a2a20', beard: 'short', beardColor: '#3a2a20' };
const JACKSON = { robe: '#5a3b26', inner: '#f8f2e2', sash: '#20408f', hat: 'cap', hatColor: '#8a8780', beard: 'none', glasses: true };
const SURGEON = { robe: '#7a2e22', inner: '#f8f2e2', sash: '#26221e', hat: 'turban', hatColor: '#7a2e22', beard: 'long', beardColor: '#3a2a20' };
const HELPERS = [
  { robe: '#20408f', inner: '#f8f2e2', sash: '#c9a227', hat: 'fez', hatColor: '#c4371f', beard: 'short' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#3a2a20', beard: 'none', mustache: true },
];
const CROWD = ['#2f4a6b', '#26221e', '#5a3b26', '#3d4a3a', '#4a3a5a', '#2f3a4a', '#7a2e22'];
const GLASS = 'rgba(205,232,240,0.55)', BRASS = '#c9a227', RED = '#d7342a', GREEN = '#3d8458';

// ---------- props drawn for this story ----------
// Morton's ether inhaler: a glass globe holding an ether-soaked sponge, a
// neck with a stopper, and a brass mouthpiece. Globe centre (0,0), ~ 520·s wide.
function inhaler(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0; c.save(); c.scale(s, s);
  // mouthpiece (right)
  c.beginPath(); c.moveTo(110, -30); c.lineTo(240, -18); c.lineTo(240, 18); c.lineTo(110, 30); c.closePath(); k.fillStroke(c, GLASS, P.ink, 3);
  k.rect(c, 230, -30, 40, 60, BRASS, P.ink, 3); k.rect(c, 270, -22, 30, 44, '#e8d08a', P.ink, 2.5); k.circle(c, 250, -42, 10, BRASS, P.ink, 2);
  // inlet neck (left)
  c.beginPath(); c.moveTo(-110, -20); c.lineTo(-210, -40); c.lineTo(-210, 0); c.lineTo(-110, 20); c.closePath(); k.fillStroke(c, GLASS, P.ink, 3);
  // top neck + stopper
  k.rect(c, -26, -190, 52, 80, GLASS, P.ink, 3); k.rect(c, -30, -214, 60, 30, '#c9a878', P.ink, 3);
  // globe
  c.beginPath(); c.arc(0, 0, 125, 0, TAU); c.fillStyle = GLASS; c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, 125, 0, TAU); c.clip();
  c.fillStyle = 'rgba(233,190,110,0.55)'; c.fillRect(-130, 60, 260, 80); // the ether
  k.blob(c, 0, 20, 70, 6, 0.3, 14, '#e9d38a', P.ink, 2.5); // sponge
  const R = rng(3); for (let i = 0; i < 26; i++) k.circle(c, (R() - 0.5) * 110, 20 + (R() - 0.5) * 90, 3 + R() * 5, 'rgba(160,120,40,0.45)', null);
  if (o.vapor) { c.globalAlpha = 0.5; for (let i = 0; i < 6; i++) { const y = -40 - ((t * 60 + i * 30) % 100); c.beginPath(); c.arc(-40 + i * 16, y, 10, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); } c.globalAlpha = 1; }
  c.restore();
  c.beginPath(); c.arc(0, 0, 125, 0, TAU); k.stroke(c, P.ink, 3.5);
  c.beginPath(); c.arc(-40, -46, 50, Math.PI * 1.05, Math.PI * 1.45); k.stroke(c, 'rgba(255,255,255,0.85)', 8);
  c.restore();
}
// An amber ether bottle with a paper label. Base (0,0), ~ 300·s tall.
function etherBottle(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-70, 0); c.lineTo(-70, -180); c.quadraticCurveTo(-70, -210, -26, -220); c.lineTo(-24, -260); c.lineTo(24, -260); c.lineTo(26, -220); c.quadraticCurveTo(70, -210, 70, -180); c.lineTo(70, 0); c.closePath(); k.fillStroke(c, '#9a5a1c', P.ink, 3.5);
  c.fillStyle = 'rgba(255,220,160,0.3)'; c.fillRect(-56, -170, 14, 160);
  k.rect(c, -30, -290, 60, 34, '#c9a878', P.ink, 3);
  k.rect(c, -56, -140, 112, 80, '#f4ead2', P.ink, 2.5);
  c.font = '700 26px Garamond'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ETHER', 0, -100);
  c.restore();
}
// A pain gauge: a half dial from green (low) to red (high). Centre (0,0), radius r. v 0..1.
function painGauge(c, k, r, val) {
  const P = k.P;
  const segs = [[GREEN, 0, 0.33], ['#e9b22b', 0.33, 0.66], [RED, 0.66, 1]];
  for (const [col, a0, a1] of segs) { c.beginPath(); c.arc(0, 0, r, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); c.arc(0, 0, r * 0.6, Math.PI + a1 * Math.PI, Math.PI + a0 * Math.PI, true); c.closePath(); k.fillStroke(c, col, P.ink, 3); }
  const a = Math.PI + clamp(val) * Math.PI;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); k.stroke(c, P.ink, 10); k.circle(c, 0, 0, 18, P.ink, null);
  c.font = '400 34px ArchivoBlack'; c.fillStyle = P.ink; c.textAlign = 'center'; c.fillText('PAIN', 0, 60);
}
// The Bulfinch Building of MGH with the dome over the operating theater. Base (0,0), ~ 700·s wide.
function bulfinch(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -340, -300, 680, 300, '#d9d2c2', P.ink, 4);
  for (let r = 0; r < 2; r++) for (let q = 0; q < 8; q++) { if (q > 2 && q < 5) continue; k.rect(c, -310 + q * 82, -270 + r * 130, 44, 80, P.lapisDeep, P.ink, 2.5); }
  k.poly(c, [[-130, -300], [130, -300], [0, -380]], '#ece6d6', P.ink, 4);
  for (let i = 0; i < 4; i++) k.rect(c, -110 + i * 66, -300, 26, 300, '#f4efe2', P.ink, 2.5);
  k.rect(c, -70, -470, 140, 90, '#ece6d6', P.ink, 3);
  c.beginPath(); c.moveTo(-90, -470); c.quadraticCurveTo(0, -600, 90, -470); c.closePath(); k.fillStroke(c, '#b9c8cc', P.ink, 3.5);
  k.rect(c, -8, -600, 16, 30, BRASS, P.ink, 2);
  c.restore();
}
// An operating chair (red velvet, wooden frame). Seat front at (0,0).
function opChair(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -140, -40, 280, 40, '#7a2e22', P.ink, 3);
  c.beginPath(); c.moveTo(-140, -40); c.lineTo(-200, -280); c.lineTo(-150, -290); c.lineTo(-100, -40); c.closePath(); k.fillStroke(c, '#7a2e22', P.ink, 3);
  for (const x of [-120, 120]) k.rect(c, x - 8, 0, 16, 120, '#5a3b26', P.ink, 2.5);
  c.restore();
}
// The theater tiers: curved benches rising. Drawn in w×h, top-left (0,0).
function tiers(c, k, w, h, n, raise) {
  const P = k.P;
  for (let r = 0; r < n; r++) {
    const y = h - r * (h / n) - 30;
    c.beginPath(); c.ellipse(w / 2, y + 200, w * 0.62 - r * 20, 220, 0, Math.PI * 1.08, Math.PI * 1.92); k.stroke(c, '#8a6a48', 18);
    for (let i = 0; i < 9 - r; i++) {
      const a = Math.PI * (1.15 + (i + 0.5) / (9 - r) * 0.7), x = w / 2 + Math.cos(a) * (w * 0.62 - r * 20), yy = y + 200 + Math.sin(a) * 220;
      const col = CROWD[(i + r) % CROWD.length], up = raise && (i + r) % 2 ? 1 : 0;
      k.rect(c, x - 20, yy - 46, 40, 46, col, P.ink, 2); k.circle(c, x, yy - 60, 16, P.skin, P.ink, 2); k.ellipse(c, x, yy - 70, 15, 9, 0, '#3a2a20', P.ink, 1.5);
      if (up) { c.beginPath(); c.moveTo(x + 18, yy - 40); c.lineTo(x + 30, yy - 86); k.stroke(c, col, 9); }
    }
  }
}
// A modern monitor with a calm heartbeat line. Centre (0,0), w×h.
function monitor(c, k, w, h, t) {
  const P = k.P;
  k.rect(c, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, '#3a3a40', P.ink, 3);
  c.fillStyle = '#0b1410'; c.fillRect(-w / 2, -h / 2, w, h);
  c.beginPath(); for (let x = 0; x <= w; x += 4) { const ph = ((x + t * 160) % 200) / 200, y = ph > 0.45 && ph < 0.5 ? -h * 0.3 : ph > 0.5 && ph < 0.55 ? h * 0.2 : 0; x ? c.lineTo(-w / 2 + x, y - h * 0.1) : c.moveTo(-w / 2, y - h * 0.1); }
  c.strokeStyle = '#7cf2a0'; c.lineWidth = 4; c.stroke();
  c.font = '700 30px PlexMono'; c.fillStyle = '#7cf2a0'; c.textAlign = 'right'; c.fillText('72', w / 2 - 16, h / 2 - 16);
}
// A portrait card for the "contributors" board.
function portrait(c, k, fig, s = 1) { k.figure(c, 0, 0, { ...fig, s }); }

export const scenes = [
  { // 0.10 "Imagine a time when even a simple surgery…"
    start: 0, title: 'Anesthesia',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('surgery');
      v.board(ctx, 'lapis');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.6)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 400, u, { color: 'rgba(236,213,122,0.5)', alpha: 0.45 });
      v.cutout(ctx, W / 2 - 40, 420, { w: 820, h: 560, ox: 400, oy: 300, at: -0.12, enter: 'slap', border: 13, rot: -0.04 }, c => inhaler(c, k, 1.45, { t: S.t, vapor: true }));
      v.label(ctx, 'ETHER INHALER, 1846', 600, 90, 470, 290, tween(u, su - 0.3, su + 0.3), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.88 "…could be an extremely painful experience."
    start: 2.6, title: 'Before 1846', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('extremely'), pa = S.at('painful');
      v.board(ctx, 'kraft');
      S.fx.shake(ctx, u, pa, 7, 0.4);
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.3)), W / 2, 560);
      v.cutout(ctx, W / 2, 1000, { w: 760, h: 620, ox: 380, oy: 600, at: 0, enter: 'drop', border: 10 }, c => {
        c.save(); c.translate(0, -20); opChair(c, k, 1.2); c.restore();
        k.figure(c, -40, -20, { ...ABBOTT, s: 1.35, kneel: true, mood: 'sad', look: -0.5, armF: [-2.4, 0.2] });
        HELPERS.forEach((hp, i) => k.figure(c, i ? 250 : -280, 0, { ...hp, s: 1.45, face: i ? -1 : 1, armF: [-1.3, 0.3], mood: 'sad' }));
        k.figure(c, 130, 0, { ...SURGEON, s: 1.6, face: -1, armF: [-1.0, 0.6], look: 0.3 });
      });
      v.label(ctx, 'NO ANESTHESIA', 720, 160, 560, 420, tween(u, ex - 0.1, ex + 0.4), { color: RED, mono: true, size: 28 });
      S.fx.impact(ctx, u, pa, 430, 480, { r: 160, color: RED });
    },
  },
  { // 6.16 "Then, one discovery changed medicine forever."
    start: 5.9, title: 'One Discovery', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, di = S.at('discovery'), fo = S.at('forever');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, W / 2, 560, u, { color: 'rgba(214,151,58,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 820, { w: 300, h: 420, ox: 150, oy: 380, at: di - 0.3, enter: 'drop', border: 10 }, c => etherBottle(c, k, 1.2));
      v.headline(ctx, 'one *discovery*', W / 2, 150, 84, { at: di - 0.1 });
      k.stamp(ctx, 'FOREVER', 740, 960, 56, tween(u, fo - 0.05, fo + 0.3), -0.14, RED);
    },
  },
  { // 10.12 "This is how modern anesthesia started."
    start: 9.95, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('anesthesia'), 0.05, 0.3);
      v.chapter(ctx, 1, 'Modern *anesthesia*', tween(u, 0, 1.2));
    },
  },
  { // 13.12 "In 1846,…"
    start: 12.9, title: '1846', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1846');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1835) / 20 * 760;
      S.cam(lerp(1.0, 1.3, tween(u, yr, yr + 1.1, ease.inOut)), lerp(W / 2, X(1846), tween(u, yr, yr + 1.1, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1835, 1855, tween(u, 0, 0.5), [{ y: 1846, text: 'Ether Day', k: tween(u, yr - 0.1, yr + 0.3), color: RED }], { step: 1 });
    },
  },
  { // 14.74 "…a dentist named William T. G. Morton…"
    start: 14.6, title: 'William T. G. Morton', trans: 'slide', source: 'Massachusetts General Hospital archives',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('dentist'), mo = S.at('Morton');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.6)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'William T. G. Morton', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 10, { ...MORTON, s: 2.6, armF: [-0.8, 0.9], hold: cc => inhaler(cc, k, 0.12), look: 0.1 });
      });
      v.label(ctx, 'DENTIST', 780, 240, 440, 330, tween(u, de - 0.1, de + 0.5), { color: v.VP.ink, size: 32 });
      v.label(ctx, 'BOSTON', 780, 900, 600, 760, tween(u, mo, mo + 0.5), { color: P.lapis, mono: true, size: 26 });
    },
  },
  { // 18.32 "…publicly demonstrated the use of…"
    start: 18.2, title: 'Ether', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pu = S.at('publicly'), et = S.at('ether');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 2.3)), W / 2, 500);
      v.cutout(ctx, W / 2 + 20, 480, { w: 800, h: 560, ox: 400, oy: 300, at: 0, enter: 'drop', border: 11 }, c => inhaler(c, k, 1.3, { t: S.t, vapor: u > et - 0.3 }));
      v.label(ctx, 'SPONGE SOAKED IN ETHER', 300, 900, 450, 520, tween(u, pu, pu + 0.5), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'BREATHE IN HERE', 760, 120, 820, 470, tween(u, et - 0.3, et + 0.2), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
    },
  },
  { // 20.36 "…to reduce pain during surgery."
    start: 20.5, title: 'Less Pain', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('reduce'), pa = S.at('pain');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 560, { w: 640, h: 440, ox: 320, oy: 330, at: 0, enter: 'pop', border: 10 }, c => painGauge(c, k, 270, lerp(0.95, 0.12, tween(u, re - 0.1, pa + 0.6, ease.inOut))));
      v.headline(ctx, '*reduce* pain', W / 2, 150, 80, { at: re });
      v.cutout(ctx, 200, 1040, { w: 220, h: 340, ox: 110, oy: 320, at: 0.2, enter: 'up', border: 8 }, c => etherBottle(c, k, 0.95));
    },
  },
  { // 22.94 "The demonstration happened at Massachusetts General Hospital in Boston."
    start: 22.85, title: 'Mass. General Hospital', trans: 'push', source: 'Natural Earth; MGH',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ma = S.at('Massachusetts'), bo = S.at('Boston');
      const BOS = [-71.06, 42.36];
      S.cam(lerp(1.0, 1.15, tween(u, bo - 0.6, bo + 0.5, ease.inOut)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-72.5, 42.2], span: 9, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        cities: [{ at: BOS, name: 'Boston', k: tween(u, bo - 0.2, bo + 0.3), dx: -60, dy: -64 }] });
      v.cutout(ctx, 380, 820, { w: 640, h: 560, ox: 320, oy: 540, at: ma - 0.3, enter: 'up', border: 10 }, c => bulfinch(c, k, 0.85));
      v.label(ctx, 'THE ETHER DOME', 700, 180, 380, 380, tween(u, bo - 0.1, bo + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 27.08 "A surgeon named John Warren…"
    start: 26.85, title: 'John Collins Warren', trans: 'slide', source: 'Massachusetts General Hospital',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('surgeon'), jw = S.at('John');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.2)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: 0.03, at: 0, enter: 'drop', caption: 'John Collins Warren', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 10, { ...WARREN, s: 2.6, armF: [-0.5, 1.0], look: 0.05 });
      });
      v.label(ctx, 'SURGEON', 780, 240, 440, 330, tween(u, su - 0.1, su + 0.5), { color: v.VP.ink, size: 32 });
      v.label(ctx, 'AGE 68', 780, 900, 600, 760, tween(u, jw + 0.3, jw + 0.8), { mono: true, size: 24 });
    },
  },
  { // 29.10 "…performed an operation on a patient named Gilbert Abbott…"
    start: 29.0, title: 'Gilbert Abbott', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pt = S.at('patient'), gi = S.at('Gilbert');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.4)), W / 2, 600);
      v.cutout(ctx, 470, 1000, { w: 520, h: 640, ox: 260, oy: 620, at: 0, enter: 'drop', border: 10 }, c => { c.save(); c.translate(40, -20); opChair(c, k, 1.1); c.restore(); k.figure(c, 0, -20, { ...ABBOTT, s: 1.6, kneel: true, look: 0.1, mood: 'calm' }); });
      v.label(ctx, 'GILBERT ABBOTT, 20', 700, 200, 470, 520, tween(u, gi - 0.1, gi + 0.4), { color: RED, size: 26 });
      v.label(ctx, 'TUMOR ON THE NECK', 260, 160, 480, 560, tween(u, pt, pt + 0.5), { mono: true, size: 22 });
    },
  },
  { // 31.54 "…while Morton administered the anesthetic,…"
    start: 31.45, title: 'October 16, 1846', trans: 'zoom', source: 'MGH, 16 October 1846',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ad = S.at('administered');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, W, 760);
      S.cam(lerp(1.0, 1.12, tween(u, 0, 2.7)), W / 2, 560);
      v.cutout(ctx, W / 2, 1000, { w: 900, h: 640, ox: 450, oy: 620, at: 0, enter: 'up', border: 10 }, c => {
        c.save(); c.translate(-10, -20); opChair(c, k, 1.0); c.restore();
        k.figure(c, -40, -20, { ...ABBOTT, s: 1.4, kneel: true, look: 0.2, mood: 'calm' });
        k.figure(c, 240, 0, { ...MORTON, s: 1.6, face: -1, armF: [-1.4, 0.2], hold: cc => inhaler(cc, k, 0.18, { vapor: true, t: S.t }) });
        k.figure(c, -300, 0, { ...WARREN, s: 1.6, armF: [-0.7, 0.8], look: 0.3 });
      });
      v.label(ctx, 'MORTON GIVES THE ETHER', 640, 150, 640, 500, tween(u, ad - 0.1, ad + 0.4), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'WARREN', 180, 150, 180, 520, tween(u, 0.4, 0.9), { mono: true, size: 24 });
    },
  },
  { // 34.26 "…and the result amazed the doctors watching."
    start: 34.15, title: 'The Ether Dome', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, am = S.at('amazed'), wa = S.at('watching');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.12, 1.0, tween(u, 0, 3, ease.inOut)), W / 2, 560);
      ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, W, H);
      c3(ctx);
      function c3(c) { c.save(); c.beginPath(); c.moveTo(100, 140); c.quadraticCurveTo(W / 2, -60, W - 100, 140); c.closePath(); c.fillStyle = '#c9d3d6'; c.fill(); k.stroke(c, P.ink, 3); c.restore(); }
      tiers(ctx, k, W, 900, 4, u > am);
      v.cutout(ctx, W / 2, 1040, { w: 420, h: 300, ox: 210, oy: 280, at: 0.1, enter: 'up', border: 8 }, c => { opChair(c, k, 0.7); k.figure(c, -20, -10, { ...ABBOTT, s: 0.95, kneel: true }); });
      S.fx.rings(ctx, u, am, W / 2, 620, { color: v.VP.hi });
      v.label(ctx, 'DOCTORS WATCHING', 760, 140, 640, 360, tween(u, wa - 0.2, wa + 0.3), { color: RED, mono: true, size: 24 });
    },
  },
  { // 37.28 "For the first time, they witnessed…"
    start: 37.2, title: 'No Humbug', trans: 'slide', source: 'Warren, as reported by witnesses',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fi = S.at('first'), wi = S.at('witnessed');
      v.board(ctx, 'cork');
      v.clipping(ctx, W / 2, 440, 760, 520, { kind: 'pamphlet', masthead: 'Ether Day', date: 'BOSTON · 16 OCTOBER 1846', headline: '"Gentlemen,\nthis is no humbug."', headSize: 58, textSize: 26, lines: ['— Dr. John Collins Warren', 'after the operation'], hiLine: 0, hiK: tween(u, wi - 0.2, wi + 0.4), rot: -0.02, at: 0, enter: 'slap' });
      v.headline(ctx, 'the *first* time', W / 2, 900, 70, { at: fi });
    },
  },
  { // 39.32 "…how surgery could be performed with greatly reduced pain."
    start: 39.3, title: 'Greatly Reduced Pain', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gr = S.at('greatly'), pa = S.at('pain');
      v.board(ctx, 'cream');
      v.cutout(ctx, 300, 520, { w: 460, h: 340, ox: 230, oy: 250, at: 0, enter: 'drop', border: 9 }, c => painGauge(c, k, 190, 0.95));
      v.headline(ctx, 'before', 300, 140, 44, { at: 0.1, font: v.FONT.mono, color: v.VP.inkSoft });
      v.cutout(ctx, 680, 520, { w: 460, h: 340, ox: 230, oy: 250, at: gr - 0.4, enter: 'drop', border: 9 }, c => painGauge(c, k, 190, lerp(0.95, 0.1, tween(u, gr, pa + 0.4, ease.inOut))));
      v.headline(ctx, 'with ether', 680, 140, 44, { at: gr - 0.4, font: v.FONT.mono, color: v.VP.inkSoft });
      v.headline(ctx, 'greatly *reduced* pain', W / 2, 880, 62, { at: gr, maxW: 860 });
    },
  },
  { // 43.16 "But here's something most people don't know."
    start: 42.9, title: 'Most People Don’t Know', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('know'), 0.05, 0.3);
      v.chapter(ctx, 2, 'Most people *don’t know*', tween(u, 0, 1.2));
    },
  },
  { // 45.44 "Another doctor, Crawford Long,…"
    start: 45.3, title: 'Crawford Long', trans: 'slide', source: 'Natural Earth; Crawford W. Long Museum',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cl = S.at('Crawford');
      const JEF = [-83.57, 34.12];
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-83.6, 33.2], span: 6, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        cities: [{ at: JEF, name: 'Jefferson, Georgia', k: tween(u, cl + 0.3, cl + 0.7), dy: -64 }] });
      v.photo(ctx, 300, 640, 420, 600, { rot: -0.04, at: cl - 0.4, enter: 'drop', caption: 'Dr. Crawford W. Long', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...LONG, s: 1.85 }); });
      void pr;
    },
  },
  { // 47.78 "…had already used ether during surgery back in 1842."
    start: 47.75, title: '1842', trans: 'push', source: 'Long published only in 1849',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, al = S.at('already'), yr = S.at('1842');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1838) / 14 * 760;
      v.timeline(ctx, 90, 560, 760, 1838, 1852, 1, [{ y: 1842, text: 'Long', k: tween(u, yr - 0.3, yr + 0.1), color: RED }, { y: 1846, text: 'Morton', k: 1, color: P.lapis }, { y: 1849, text: 'Long publishes', k: tween(u, yr + 0.3, yr + 0.6), color: v.VP.inkSoft }], { step: 1 });
      v.arrow(ctx, X(1846), 680, X(1842) + 10, 680, tween(u, al - 0.2, al + 0.3), RED, 8, -0.4);
      v.cutout(ctx, X(1842), 900, { w: 220, h: 300, ox: 110, oy: 280, at: al - 0.2, enter: 'up', border: 8 }, c => etherBottle(c, k, 0.85));
    },
  },
  { // 50.78 "The discovery had several contributors,…"
    start: 50.65, title: 'Several Contributors', trans: 'swipe', source: 'Wood Library-Museum of Anesthesiology',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, se = S.at('several'), co = S.at('contributors');
      v.board(ctx, 'cork');
      const people = [[LONG, 'LONG · 1842'], [WELLS, 'WELLS · 1845'], [MORTON, 'MORTON · 1846'], [JACKSON, 'JACKSON, CHEMIST']];
      people.forEach(([fig, txt], i) => {
        const x = 240 + (i % 2) * 460, yc = 250 + Math.floor(i / 2) * 470, at = se - 0.4 + i * 0.15;
        v.photo(ctx, x, yc, 280, 330, { rot: (i % 2 ? 0.05 : -0.04), at, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...fig, s: 1.1 }); });
        if (u > at + 0.2) v.pin(ctx, x, yc - 170, i % 2 ? RED : P.lapis, 13);
        if (u > at + 0.2) v.label(ctx, txt, x, yc + 220, x, yc + 160, tween(u, at + 0.2, at + 0.6), { color: v.VP.ink, mono: true, size: 22 });
      });
      v.headline(ctx, 'several *contributors*', W / 2, 1010, 50, { at: co - 0.1, maxW: 860 });
    },
  },
  { // 54.06 "…but the famous 1846 demonstration…"
    start: 53.95, title: 'The Famous Demonstration', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fa = S.at('famous'), de = S.at('demonstration');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.1)), W / 2, 560);
      v.cutout(ctx, W / 2, 900, { w: 760, h: 700, ox: 380, oy: 660, at: 0, enter: 'up', border: 11 }, c => bulfinch(c, k, 1.05));
      k.stamp(ctx, '1846', W / 2, 160, 96, tween(u, fa + 0.1, fa + 0.45), -0.12, RED);
      v.label(ctx, 'ETHER DAY', 760, 980, 600, 760, tween(u, de, de + 0.4), { color: v.VP.ink, mono: true, size: 26 });
    },
  },
  { // 56.04 "…helped change the future of surgery."
    start: 56.0, title: 'The Future of Surgery', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fu = S.at('future'), su = S.at('surgery');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#cfe0e0'; ctx.fillRect(0, 0, W, 760);
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.9, ease.inOut)), W / 2, 560);
      v.cutout(ctx, 720, 330, { w: 340, h: 260, at: 0.1, enter: 'drop', border: 9 }, c => monitor(c, k, 280, 190, S.t));
      v.cutout(ctx, 380, 980, { w: 760, h: 520, ox: 380, oy: 500, at: 0, enter: 'up', border: 10 }, c => {
        k.rect(c, -320, -170, 640, 40, '#dfe6ea', P.ink, 3); for (const x of [-260, 260]) k.rect(c, x - 10, -130, 20, 130, '#9aa0a6', P.ink, 2.5);
        k.figure(c, 330, 0, { robe: '#5f8f7a', inner: '#5f8f7a', sash: '#5f8f7a', hat: 'cap', hatColor: '#5f8f7a', beard: 'none', s: 1.2, face: -1, armF: [-1.2, 0.4] });
        c.save(); c.translate(40, -178); c.rotate(-Math.PI / 2); k.figure(c, 0, 0, { ...ABBOTT, robe: '#9fb8c8', s: 1.0, look: 0, mood: 'calm' }); c.restore();
      });
      v.label(ctx, 'TODAY: ANESTHESIOLOGY', 360, 150, 690, 640, tween(u, fu - 0.1, fu + 0.4), { color: P.lapis, mono: true, size: 24 });
      k.stamp(ctx, 'PAIN-FREE', 720, 620, 52, tween(u, su - 0.05, su + 0.3), -0.12, RED);
    },
  },
  { // 59.08 outro: "Every legend has a beginning."
    start: 58.95, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.15, maxW: 820 });
      const art = [c => { c.translate(0, -60); inhaler(c, k, 0.3); }, c => etherBottle(c, k, 0.6), c => { c.translate(0, -70); bulfinch(c, k, 0.24); c.translate(0, 70); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 170, at: 0.5 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'glass', gain: 0.35 }, { t: 1.5, type: 'bubble', gain: 0.3 },
  { t: 2.7, type: 'swish', gain: 0.3 }, { t: 3.5, type: 'marker', gain: 0.4 }, { t: 4.2, type: 'thud', gain: 0.5 }, { t: 4.3, type: 'crowd', gain: 0.25 },
  { t: 6.5, type: 'glass', gain: 0.35 }, { t: 7.1, type: 'sparkle', gain: 0.35 }, { t: 8.9, type: 'stamp', gain: 0.5 },
  { t: 11.1, type: 'hit', gain: 0.5 },
  { t: 13.2, type: 'marker', gain: 0.4 }, { t: 13.6, type: 'pin', gain: 0.4 },
  { t: 14.7, type: 'scan', gain: 0.35 }, { t: 14.9, type: 'pop', gain: 0.3 }, { t: 17.3, type: 'marker', gain: 0.35 },
  { t: 18.3, type: 'whoosh', gain: 0.35 }, { t: 18.6, type: 'pop', gain: 0.35 }, { t: 19.8, type: 'bubble', gain: 0.35 }, { t: 20.1, type: 'marker', gain: 0.35 },
  { t: 20.7, type: 'slide', gain: 0.35 }, { t: 21.1, type: 'tick', gain: 0.35 }, { t: 22.0, type: 'ding', gain: 0.35 },
  { t: 23.0, type: 'pin', gain: 0.4 }, { t: 24.1, type: 'swish', gain: 0.35 }, { t: 25.9, type: 'marker', gain: 0.4 },
  { t: 26.95, type: 'scan', gain: 0.35 }, { t: 27.2, type: 'marker', gain: 0.35 },
  { t: 29.1, type: 'swish', gain: 0.3 }, { t: 29.9, type: 'pen', gain: 0.35 }, { t: 30.7, type: 'marker', gain: 0.4 },
  { t: 31.6, type: 'footsteps', gain: 0.3 }, { t: 32.3, type: 'bubble', gain: 0.35 }, { t: 33.0, type: 'marker', gain: 0.35 },
  { t: 34.3, type: 'crowd', gain: 0.35 }, { t: 34.85, type: 'applause', gain: 0.35 }, { t: 36.2, type: 'marker', gain: 0.35 },
  { t: 37.3, type: 'paper', gain: 0.45 }, { t: 38.7, type: 'marker', gain: 0.4 },
  { t: 39.4, type: 'pop', gain: 0.35 }, { t: 40.8, type: 'tick', gain: 0.35 }, { t: 41.9, type: 'ding', gain: 0.4 },
  { t: 43.3, type: 'reverse', gain: 0.35 }, { t: 44.4, type: 'hit', gain: 0.5 },
  { t: 45.5, type: 'scan', gain: 0.35 }, { t: 46.9, type: 'pin', gain: 0.4 },
  { t: 47.85, type: 'marker', gain: 0.4 }, { t: 50.0, type: 'pin', gain: 0.45 }, { t: 50.4, type: 'pop', gain: 0.35 },
  { t: 51.2, type: 'pin', gain: 0.35 }, { t: 51.4, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 51.6, type: 'pin', gain: 0.35, pitch: 0.9 }, { t: 52.8, type: 'marker', gain: 0.4 },
  { t: 54.1, type: 'swish', gain: 0.3 }, { t: 54.45, type: 'stamp', gain: 0.55 },
  { t: 56.1, type: 'whoosh', gain: 0.3 }, { t: 56.6, type: 'tick', gain: 0.3 }, { t: 58.05, type: 'stamp', gain: 0.55 },
  { t: 59.1, type: 'strum', gain: 0.45 }, { t: 60.0, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 92, root: 'D', maqam: 'nihavend', gain: 0.3,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 5.9, mood: 'tense' }, { from: 5.9, to: 9.95, mood: 'groove' },
    { from: 9.95, to: 12.9, mood: 'tense' }, { from: 12.9, to: 34.15, mood: 'groove' }, { from: 34.15, to: 42.9, mood: 'triumph' },
    { from: 42.9, to: 45.3, mood: 'tense' }, { from: 45.3, to: 53.95, mood: 'sad' }, { from: 53.95, to: 58.95, mood: 'drive' }, { from: 58.95, to: 63.2, mood: 'end' },
  ],
};
