// "How Coca-Cola Started" — OTTOMAN VOX: a pharmacist's syrup, nine glasses a
// day, a bookkeeper's name and handwriting, and a world brand. Ottoman-miniature
// cutouts on a Vox research board: a timeline, a real map of the US and of the
// world, the 1886 "V" nickel, the coca leaf + kola nut, a ledger of tallies.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked against The Coca-Cola Company's own history):
// - Dr. John S. Pemberton, pharmacist, Atlanta, Georgia, 1886.
// - First sold 8 May 1886 at Jacobs' Pharmacy, mixed with carbonated water at
//   the soda fountain, five cents a glass.
// - His partner and bookkeeper Frank M. Robinson suggested the name (from coca
//   leaves and kola nuts) and penned the script logo (Spencerian script).
// - First year: about nine glasses a day.
// - Free-glass coupons (from 1887) and the contour bottle (1915) built the brand.
// The script lettering here is hand-drawn in a generic handwriting font, not a
// copy of the trademark.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How Coca-Cola Started',
  slug: 'coca-cola-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.8,
  voice: 'voice.mp3',
  seed: 53,
  captionChars: 18,
  hook: { text: '*9 GLASSES* a day', label: 'COCA-COLA', until: 4.4, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 57.3 },
  freezes: [{ t: 30.35, dur: 1.1, label: 'NOT HIS IDEA.', y: 0.3 }],
};

// ---------- the cast ----------
const PEMBERTON = { robe: '#2b2622', robeP: null, inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#1d1a17', beard: 'short', beardColor: '#6b5a4a', mustache: true };
const ROBINSON = { robe: '#3a3f4a', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#2a2622', beard: 'none', mustache: true, glasses: true };
const CLERK = { robe: '#f8f2e2', inner: '#ecd57a', sash: '#c4371f', hat: 'cap', hatColor: '#f8f2e2', beard: 'none' };
const CROWD = [
  { robe: '#20408f', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#2a2622', beard: 'short' },
  { robe: '#c4371f', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#c4371f', beard: 'none' },
  { robe: '#3d8458', inner: '#f8f2e2', sash: '#8e2414', hat: 'fez', hatColor: '#c4371f', beard: 'short', mustache: true },
  { robe: '#a99ac6', inner: '#f8f2e2', sash: '#d6973a', hat: 'cap', hatColor: '#5a3b26', beard: 'none' },
];
const COLA = '#3a1a10', COLA_L = '#7a3a1c', RED = '#c8102e';

// ---------- props drawn for this story ----------
// The 1880s soda-fountain glass: a flared bell on a short stem and foot.
// Foot at (0,0), ~420·s tall. full 0..1, fizz = bubbles rising.
function flareGlass(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0, full = o.full ?? 1;
  c.save(); c.scale(s, s);
  k.ellipse(c, 0, -8, 90, 18, 0, 'rgba(220,235,240,0.75)', P.ink, 3);
  c.beginPath(); c.moveTo(-14, -14); c.lineTo(-10, -70); c.lineTo(10, -70); c.lineTo(14, -14); k.fillStroke(c, 'rgba(220,235,240,0.8)', P.ink, 2.5);
  const bowl = () => { c.beginPath(); c.moveTo(-26, -74); c.quadraticCurveTo(-40, -120, -60, -250); c.quadraticCurveTo(-92, -360, -122, -410); c.lineTo(122, -410); c.quadraticCurveTo(92, -360, 60, -250); c.quadraticCurveTo(40, -120, 26, -74); c.closePath(); };
  bowl(); c.fillStyle = 'rgba(225,240,245,0.55)'; c.fill();
  c.save(); bowl(); c.clip();
  const top = lerp(-80, -372, full);
  if (full > 0) {
    const g = c.createLinearGradient(-120, 0, 120, 0); g.addColorStop(0, COLA); g.addColorStop(0.55, COLA_L); g.addColorStop(1, COLA);
    c.fillStyle = g; c.fillRect(-130, top, 260, 360);
    // foam head
    c.beginPath(); c.moveTo(-130, top + 6); for (let x = -130; x <= 130; x += 20) c.quadraticCurveTo(x + 10, top - 14 + Math.sin(x * 0.2 + t * 4) * 4, x + 20, top + 2); c.lineTo(130, top + 16); c.lineTo(-130, top + 16); c.closePath();
    c.fillStyle = '#e9d3b0'; c.fill();
    if (o.fizz !== false) {
      const R = rng(7);
      for (let i = 0; i < 26; i++) {
        const x0 = (R() - 0.5) * 120, sp = 60 + R() * 90, ph = R() * 10, y = -90 - ((t * sp + ph * 40) % Math.max(20, -90 - top));
        if (y > top + 10) k.circle(c, x0 + Math.sin(t * 3 + i) * 4, y, 2 + R() * 3.5, 'rgba(255,230,200,0.55)', null);
      }
    }
  }
  c.restore();
  bowl(); k.stroke(c, P.ink, 3.5);
  c.beginPath(); c.moveTo(-90, -380); c.quadraticCurveTo(-70, -300, -44, -180); k.stroke(c, 'rgba(255,255,255,0.75)', 7);
  k.ellipse(c, 0, -410, 122, 14, 0, null, P.ink, 3);
  c.restore();
}
// The 1915 contour bottle (Georgia-green glass, vertical flutes). Base (0,0), ~520·s tall.
function contourBottle(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  const half = [[0, -520], [22, -520], [24, -496], [26, -430], [44, -360], [62, -290], [60, -240], [48, -190], [56, -130], [64, -70], [58, -18], [46, 0]];
  const path = () => { c.beginPath(); c.moveTo(0, 0); for (const [x, y] of half.slice().reverse()) c.lineTo(x, y); for (const [x, y] of half) c.lineTo(-x, y); c.closePath(); };
  path(); c.fillStyle = o.fill || '#5f8f7a'; c.fill();
  c.save(); path(); c.clip();
  if (o.cola !== false) { c.fillStyle = COLA; c.fillRect(-80, -440, 160, 440); }
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 14, -350); c.quadraticCurveTo(i * 18, -270, i * 12, -210); c.moveTo(i * 15, -175); c.quadraticCurveTo(i * 19, -100, i * 14, -20); k.stroke(c, 'rgba(190,230,210,0.5)', 3); }
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-46, -350, 12, 330);
  c.restore();
  path(); k.stroke(c, P.ink, 4);
  k.rect(c, -26, -536, 52, 22, '#c9c9c2', P.ink, 3); // crown cap
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 10, -536); c.lineTo(i * 10, -514); k.stroke(c, '#7c7c76', 1.5); }
  c.restore();
}
// The 1886 Liberty Head "V" nickel, reverse: a big Roman V in a wreath.
function nickel(c, k, r) {
  const P = k.P;
  k.circle(c, 0, 0, r, '#c3c4bd', P.ink, 4); k.circle(c, 0, 0, r * 0.9, '#b6b7b0', '#86877f', 2);
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; k.circle(c, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.02, '#dcddd6', null); }
  for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + sd * (0.4 + i * 0.22), x = Math.cos(a) * r * 0.66, y = Math.sin(a) * r * 0.66; k.ellipse(c, x, y, r * 0.06, r * 0.12, a + Math.PI / 2 * sd, '#a9aaa3', '#6e6f68', 1.5); }
  c.font = `400 ${Math.round(r * 0.95)}px ArchivoBlack`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#8e8f88'; c.fillText('V', 4, -r * 0.04 + 4); c.fillStyle = '#dedfd8'; c.fillText('V', 0, -r * 0.04);
  c.font = `400 ${Math.round(r * 0.16)}px ArchivoBlack`; c.fillStyle = '#7c7d76'; c.fillText('CENTS', 0, r * 0.58);
  c.save(); c.globalAlpha = 0.2; c.beginPath(); c.arc(-r * 0.35, -r * 0.4, r * 0.3, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore();
}
// A coca leaf (oval, midrib + the two faint lines either side of it).
function cocaLeaf(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-110, -60, -100, -260, 0, -320); c.bezierCurveTo(100, -260, 110, -60, 0, 0); k.fillStroke(c, P.green, P.ink, 3.5);
  c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -310); k.stroke(c, P.greenDark, 4);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 10, -30); c.quadraticCurveTo(sd * 50, -160, sd * 8, -290); k.stroke(c, 'rgba(200,230,180,0.6)', 2.5); }
  for (let i = 1; i < 7; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -i * 44); c.quadraticCurveTo(sd * 40, -i * 44 - 10, sd * (70 - Math.abs(i - 3.5) * 12), -i * 44 - 30); k.stroke(c, P.greenDark, 1.6); }
  c.restore();
}
// A kola nut: lobed, reddish, split showing the pale inside.
function kolaNut(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  k.blob(c, -40, 0, 95, 4, 0.18, 14, '#a8503a', P.ink, 3.5);
  k.blob(c, 60, 10, 80, 9, 0.2, 14, '#c96a4a', P.ink, 3.5);
  k.blob(c, 60, 10, 52, 9, 0.2, 14, '#ecd3a8', P.ink, 2);
  c.beginPath(); c.moveTo(-60, -60); c.quadraticCurveTo(-30, -20, -70, 40); k.stroke(c, 'rgba(60,20,10,0.5)', 3);
  c.restore();
}
// The Jacobs' Pharmacy storefront. Base centre (0,0), ~640·s wide.
function pharmacy(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -320, -560, 640, 560, '#b0573a', P.ink, 4);
  c.fillStyle = k.pattern(c, 'tiles', '#b0573a', 'rgba(80,30,20,0.25)', 40); c.fillRect(-318, -558, 636, 556);
  for (let q = 0; q < 4; q++) { k.rect(c, -280 + q * 145, -520, 90, 120, P.lapisDeep, P.ink, 3); k.rect(c, -284 + q * 145, -406, 98, 12, '#e8dcc0', P.ink, 2); }
  k.rect(c, -330, -380, 660, 70, '#1d1a17', P.ink, 3);
  c.font = `900 40px Franklin`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.goldLight; c.fillText("JACOBS' PHARMACY", 0, -344);
  // striped awning
  c.beginPath(); c.moveTo(-320, -308); c.lineTo(320, -308); c.lineTo(350, -240); c.lineTo(-350, -240); c.closePath(); c.save(); c.clip();
  for (let i = -8; i < 8; i++) { c.fillStyle = i % 2 ? '#f8f2e2' : RED; c.fillRect(i * 46, -310, 46, 80); } c.restore();
  c.beginPath(); c.moveTo(-320, -308); c.lineTo(320, -308); c.lineTo(350, -240); c.lineTo(-350, -240); c.closePath(); k.stroke(c, P.ink, 3);
  for (let i = 0; i < 15; i++) { c.beginPath(); c.arc(-350 + 23 + i * 46.6, -240, 23, 0, Math.PI); k.fillStroke(c, i % 2 ? '#f8f2e2' : RED, P.ink, 2); }
  // windows with jars, a door
  for (const sd of [-1, 1]) {
    k.rect(c, sd * 180 - 120, -200, 240, 170, 'rgba(160,200,215,0.85)', P.ink, 4);
    for (let j = 0; j < 3; j++) { const x = sd * 180 - 80 + j * 80; k.rect(c, x - 18, -110, 36, 56, [P.verm, P.lapisLight, P.turq][j], P.ink, 2); k.rect(c, x - 12, -122, 24, 12, P.goldLight, P.ink, 1.5); }
  }
  k.rect(c, -46, -220, 92, 220, P.greenDark, P.ink, 3); k.circle(c, 26, -110, 6, P.goldLight, P.ink, 1.5);
  c.restore();
}
// The soda fountain: marble counter, a brass carbonated-water spigot. Counter top at y 0.
function fountain(c, k, w, stream, t) {
  const P = k.P;
  k.rect(c, -w / 2, 0, w, 260, '#e9e4da', P.ink, 4);
  const R = rng(5); for (let i = 0; i < 14; i++) { c.beginPath(); const x = -w / 2 + R() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 40, 60, x - 30, 150, x + 20, 260); k.stroke(c, 'rgba(140,140,150,0.35)', 2); }
  k.rect(c, -w / 2 - 10, -16, w + 20, 18, P.brown, P.ink, 3);
  // brass column + spout
  k.rect(c, 150, -520, 70, 504, P.goldLight, P.ink, 4);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(160 + i * 10, -510); c.lineTo(160 + i * 10, -24); k.stroke(c, 'rgba(143,108,20,0.45)', 2); }
  k.circle(c, 185, -540, 40, P.gold, P.ink, 4);
  c.beginPath(); c.moveTo(150, -440); c.quadraticCurveTo(60, -450, 40, -400); c.lineTo(62, -394); c.quadraticCurveTo(76, -420, 150, -416); c.closePath(); k.fillStroke(c, P.gold, P.ink, 3);
  k.rect(c, 180, -500, 16, 70, P.ink, P.ink, 1); k.circle(c, 188, -505, 14, P.verm, P.ink, 2);
  if (stream > 0) {
    const y0 = -396, y1 = lerp(-396, -40, stream);
    c.beginPath(); c.moveTo(44, y0); c.lineTo(58, y0); c.lineTo(56, y1); c.lineTo(46, y1); c.closePath(); c.fillStyle = 'rgba(200,230,245,0.85)'; c.fill(); k.stroke(c, 'rgba(60,90,120,0.6)', 1.5);
    const R2 = rng(11); for (let i = 0; i < 18; i++) { const y = y0 + ((t * 300 + i * 40) % Math.max(10, y1 - y0)); k.circle(c, 51 + (R2() - 0.5) * 30, y, 2 + R2() * 3, 'rgba(255,255,255,0.85)', 'rgba(60,90,120,0.5)', 1); }
  }
}
// A syrup jug (brown stoneware). Base (0,0), ~180·s tall.
function jug(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-90, -110, -40, -140); c.lineTo(-22, -176); c.lineTo(22, -176); c.lineTo(40, -140); c.quadraticCurveTo(90, -110, 70, 0); c.closePath(); k.fillStroke(c, '#8a5a34', P.ink, 3);
  c.beginPath(); c.moveTo(-90, -130); c.quadraticCurveTo(-80, -70, -84, -80); c.rect(-90, -96, 180, 30); c.fillStyle = '#e9d9b6'; c.fillRect(-84, -96, 168, 30); k.rect(c, -84, -96, 168, 30, null, P.ink, 2);
  c.font = `700 20px PlexMono`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.ink; c.fillText('SYRUP', 0, -80);
  c.beginPath(); c.moveTo(40, -150); c.quadraticCurveTo(100, -150, 70, -60); k.stroke(c, P.ink, 10); k.stroke(c, '#8a5a34', 6);
  k.rect(c, -24, -192, 48, 18, '#d8c495', P.ink, 2);
  c.restore();
}
// A free-glass coupon (paper ticket).
function coupon(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.rect(-150, -80, 300, 160); c.fillStyle = '#f4ead2'; c.fill(); k.stroke(c, P.ink, 3);
  c.setLineDash([10, 7]); c.strokeStyle = RED; c.lineWidth = 3; c.strokeRect(-138, -68, 276, 136); c.setLineDash([]);
  c.font = `400 46px ArchivoBlack`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = RED; c.fillText('FREE', 0, -20);
  c.font = `700 30px PlexMono`; c.fillStyle = P.ink; c.fillText('ONE GLASS', 0, 30);
  c.restore();
}
// The handwritten name, revealed left → right (k), with a swash underneath.
function scriptName(c, k, size, kk, color = '#fbf7ec') {
  c.save(); c.font = `700 ${size}px Caveat`; c.textAlign = 'left'; c.textBaseline = 'middle';
  const text = 'Coca-Cola', w = c.measureText(text).width;
  c.beginPath(); c.rect(-w / 2 - 20, -size, (w + 40) * clamp(kk), size * 2.2); c.clip();
  c.fillStyle = color; c.fillText(text, -w / 2, 0);
  c.beginPath(); c.moveTo(-w * 0.35, size * 0.52); c.bezierCurveTo(-w * 0.1, size * 0.75, w * 0.2, size * 0.42, w * 0.48, size * 0.6); c.lineWidth = size * 0.07; c.lineCap = 'round'; c.strokeStyle = color; c.stroke();
  c.restore();
  return w;
}
// A dip pen nib, tip at (0,0).
function penNib(c, k, s = 1, rot = -0.7) {
  const P = k.P; c.save(); c.scale(s, s); c.rotate(rot);
  k.poly(c, [[0, 0], [-16, -60], [-12, -110], [12, -110], [16, -60]], P.goldLight, P.ink, 2.5);
  c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -70); k.stroke(c, P.ink, 2); k.circle(c, 0, -74, 5, P.ink, null);
  k.rect(c, -14, -330, 28, 222, P.brown, P.ink, 2.5);
  c.restore();
}

export const scenes = [
  { // 0.02 "Imagine creating a drink that sells only…"
    start: 0, title: 'Coca-Cola',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, dr = S.at('drink');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.4)), W / 2, 520);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(200,16,46,0.55)', alpha: 0.45 });
      v.cutout(ctx, W / 2, 900, { w: 440, h: 820, ox: 220, oy: 790, at: -0.12, enter: 'slap', border: 13 }, c => flareGlass(c, k, 1.8, { t: S.t, full: lerp(0.35, 1, tween(u, 0.1, dr + 0.5, ease.outCubic)) }));
      v.label(ctx, '1886 SODA GLASS', 720, 160, 560, 260, tween(u, dr - 0.2, dr + 0.4), { color: RED, mono: true, size: 28 });
    },
  },
  { // 2.48 "…nine glasses a day,"
    start: 2.4, title: 'Nine a Day', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, n = S.at('nine'), dy = S.at('day');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 9; i++) {
        const x = 120 + (i % 5) * 175, y = i < 5 ? 520 : 830, at = n - 0.1 + i * 0.09;
        v.cutout(ctx, x + (i >= 5 ? 88 : 0), y, { w: 170, h: 280, ox: 85, oy: 266, at, enter: 'pop', border: 7 }, c => flareGlass(c, k, 0.62, { t: S.t, fizz: false }));
      }
      v.counter(ctx, W / 2, 170, 0, 9, tween(u, n - 0.15, dy + 0.2), { size: 140, suffix: ' / DAY', comma: false });
    },
  },
  { // 4.36 "…and somehow it becomes…"
    start: 4.35, title: 'Then Somehow', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, so = S.at('somehow'), be = S.at('becomes');
      v.board(ctx, 'cork');
      S.cam(lerp(1.35, 1.0, tween(u, so, be + 0.6, ease.inOut)), W / 2, H / 2);
      const R = rng(4);
      for (let i = 0; i < 24; i++) {
        const gx = i % 6, gy = Math.floor(i / 6), x = 95 + gx * 150 + (R() - 0.5) * 30, y = 260 + gy * 230 + (R() - 0.5) * 30, at = so - 0.2 + (Math.abs(gx - 2.5) + Math.abs(gy - 1.5)) * 0.1;
        v.cutout(ctx, x, y, { w: 120, h: 230, ox: 60, oy: 220, at, enter: 'slap', rot: (R() - 0.5) * 0.3, border: 6 }, c => (i % 3 ? flareGlass(c, k, 0.42, { fizz: false }) : contourBottle(c, k, 0.4)));
      }
    },
  },
  { // 5.94 "…one of the most recognizable brands on earth."
    start: 6.5, title: 'Recognizable', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, rc = S.at('recognizable'), ea = S.at('earth');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 2.7)), W / 2, 480);
      v.cutout(ctx, W / 2, 470, { w: 820, h: 330, at: 0, enter: 'drop', border: 12, rot: -0.03 }, c => { k.rect(c, -400, -155, 800, 310, RED, P.ink, 4); scriptName(c, k, 190, 1); });
      v.circle(ctx, W / 2, 470, 450, 210, tween(u, rc, rc + 0.5));
      CROWD.forEach((cr, i) => v.cutout(ctx, 140 + i * 220, 1020, { w: 200, h: 380, ox: 100, oy: 360, at: 0.3 + i * 0.1, enter: 'up', border: 8 }, c => k.figure(c, 0, 0, { ...cr, s: 1.1, face: i < 2 ? 1 : -1, look: -0.5, armF: [lerp(-0.2, -2.0, tween(u, ea - 0.3 + i * 0.08, ea + 0.1 + i * 0.08, ease.outBack)), 0.3], hold: cc => flareGlass(cc, k, 0.16, { fizz: false }), mood: 'happy' })));
    },
  },
  { // 9.34 "This is how Coca-Cola started."
    start: 9.25, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('started'), 0.05, 0.3);
      v.chapter(ctx, 1, 'How it *started*', tween(u, 0, 1.2));
    },
  },
  { // 11.82 "Back in 1886,"
    start: 11.75, title: '1886', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1886');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.3, tween(u, yr, yr + 1.0, ease.inOut)), lerp(W / 2, 90 + (1886 - 1850) / 60 * 760, tween(u, yr, yr + 1.0, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1850, 1910, tween(u, 0, 0.7), [{ y: 1865, text: 'Civil War ends', k: tween(u, 0.2, 0.5), color: v.VP.inkSoft }, { y: 1886, text: 'Coca-Cola', k: tween(u, yr - 0.1, yr + 0.3), color: RED }], { step: 5 });
      v.circle(ctx, 90 + (1886 - 1850) / 60 * 760, 570, 100, 90, tween(u, yr + 0.3, yr + 0.8));
    },
  },
  { // 13.62 "…a pharmacist named John Pemberton…"
    start: 13.5, title: 'John Pemberton', trans: 'slide', source: 'The Coca-Cola Company archives',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ph = S.at('pharmacist'), jp = S.at('Pemberton');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.5)), W / 2, 560);
      v.photo(ctx, 400, 560, 560, 820, { rot: -0.03, at: 0, enter: 'drop', caption: 'Dr. John S. Pemberton', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i++) { k.rect(c, 20 + i * 104, 40, 80, 200, null, '#6b5a4a', 3); for (let j = 0; j < 4; j++) k.rect(c, 30 + i * 104, 60 + j * 46, 22, 34, ['#8a5a34', '#5a3b26', '#a8703f'][(i + j) % 3], P.ink, 1.5); }
        k.figure(c, w / 2, h - 20, { ...PEMBERTON, s: 2.2, armF: [-0.9, 0.9], hold: cc => k.rect(cc, -10, -40, 20, 46, '#5a3b26', P.ink, 2), look: 0.1 });
      });
      v.label(ctx, 'PHARMACIST', 760, 220, 470, 330, tween(u, ph - 0.1, ph + 0.6), { color: v.VP.ink, size: 30 });
      v.cutout(ctx, 790, 960, { w: 220, h: 300, ox: 110, oy: 280, at: jp - 0.1, enter: 'pop', border: 8, rot: 0.08 }, c => { c.translate(0, 0); c.beginPath(); c.moveTo(-60, 0); c.lineTo(-40, -200); c.lineTo(40, -200); c.lineTo(60, 0); c.closePath(); k.fillStroke(c, '#5a3b26', P.ink, 3); k.rect(c, -46, -150, 92, 80, '#efe1b8', P.ink, 2); c.font = '700 22px PlexMono'; c.textAlign = 'center'; c.fillStyle = P.ink; c.fillText('Rx', 0, -102); k.rect(c, -22, -240, 44, 40, '#d8c495', P.ink, 2.5); });
    },
  },
  { // 15.60 "…created a new drink in Atlanta, Georgia."
    start: 15.5, title: 'Atlanta, Georgia', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, at = S.at('Atlanta'), cr = S.at('created');
      const ATL = [-84.39, 33.75];
      S.cam(lerp(1.0, 1.25, tween(u, at - 0.3, at + 0.9, ease.inOut)), W / 2, H / 2);
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-86, 34.5], span: 22, detail: '50m', highlight: { 'United States of America': '#efe4c6' },
        cities: [{ at: ATL, name: 'Atlanta', k: tween(u, at - 0.2, at + 0.3), dy: -64 }], labels: [{ at: [-83.4, 32.6], text: 'GEORGIA', k: tween(u, at + 0.3, at + 0.8), size: 30 }] });
      const [ax, ay] = pr(ATL);
      v.cutout(ctx, ax - 230, ay + 380, { w: 300, h: 360, ox: 150, oy: 330, at: cr - 0.1, enter: 'left', border: 10 }, c => {
        k.figure(c, 0, 0, { ...PEMBERTON, s: 1.15, armF: [lerp(-0.4, -1.2, Math.sin(S.t * 5) * 0.5 + 0.5), 1.0], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(46, 70); k.stroke(cc, P.brown, 5); } });
        c.beginPath(); c.moveTo(20, -90); c.quadraticCurveTo(80, -30, 140, -90); c.lineTo(130, -10); c.quadraticCurveTo(80, 10, 30, -10); c.closePath(); k.fillStroke(c, P.goldDark, P.ink, 3); // brass kettle
        k.ellipse(c, 80, -90, 60, 12, 0, COLA, P.ink, 2);
      });
      v.arrow(ctx, ax - 120, ay + 120, ax - 12, ay + 12, tween(u, at + 0.1, at + 0.6), v.VP.red, 8, -0.3);
    },
  },
  { // 18.88 "He brought his syrup to a pharmacy called Jacobs' Pharmacy,"
    start: 18.75, title: "Jacobs' Pharmacy", trans: 'doors', source: 'Atlanta, 8 May 1886',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sy = S.at('syrup'), jc = S.at("Jacobs'");
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.12, tween(u, jc - 0.3, jc + 0.8, ease.inOut)), W / 2, 560);
      v.cutout(ctx, 520, 860, { w: 760, h: 650, ox: 380, oy: 620, at: 0, enter: 'up', border: 12 }, c => pharmacy(c, k, 1.08));
      const walk = tween(u, 0.2, 2.6);
      v.cutout(ctx, lerp(40, 330, walk), 1030, { w: 260, h: 420, ox: 130, oy: 400, border: 9 }, c => k.figure(c, 0, 0, { ...PEMBERTON, s: 1.35, walk: walk < 1 ? S.t * 7 : null, armF: [-0.5, 0.9], hold: cc => jug(cc, k, 0.42) }));
      v.label(ctx, 'THE SYRUP', 190, 640, lerp(40, 330, walk) + 50, 860, tween(u, sy - 0.1, sy + 0.5), { color: RED, mono: true, size: 26 });
      v.underline(ctx, 330, 330, 400, tween(u, jc + 0.1, jc + 0.6));
    },
  },
  { // 22.48 "…where it was mixed with carbonated water…"
    start: 22.4, title: 'Soda Fountain', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mx = S.at('mixed'), cb = S.at('carbonated');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#2f4a3f'; ctx.fillRect(0, 0, W, 760);
      ctx.fillStyle = k.pattern(ctx, 'tiles', '#2f4a3f', 'rgba(236,213,122,0.16)', 70); ctx.fillRect(0, 0, W, 760);
      ctx.save(); ctx.translate(W / 2 - 60, 760); fountain(ctx, k, W + 40, tween(u, cb - 0.2, cb + 0.3), S.t); ctx.restore();
      v.cutout(ctx, W / 2 - 9, 760, { w: 300, h: 470, ox: 150, oy: 456, at: 0.05, enter: 'drop', border: 8, jitter: 0.5 }, c => flareGlass(c, k, 1.0, { t: S.t, full: lerp(0.25, 0.95, tween(u, cb, cb + 1.4)) }));
      v.cutout(ctx, 170, 760, { w: 300, h: 520, ox: 150, oy: 500, at: mx - 0.2, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...CLERK, s: 1.55, armF: [-1.3, 0.4], mood: 'happy', look: 0.3 }));
      v.label(ctx, 'CARBONATED WATER', 620, 140, W / 2 - 5, 330, tween(u, cb - 0.1, cb + 0.5), { color: P.lapis, mono: true, size: 26 });
    },
  },
  { // 24.82 "…and sold for just five cents a glass."
    start: 24.75, title: '5¢ a Glass', trans: 'slide', source: 'U.S. Mint, Liberty Head nickel (1883–1912)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fv = S.at('five'), gl = S.at('glass');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.6)), W / 2, 520);
      v.cutout(ctx, 640, 900, { w: 260, h: 460, ox: 130, oy: 440, at: 0, enter: 'up', border: 9 }, c => flareGlass(c, k, 1.0, { t: S.t }));
      v.cutout(ctx, 330, 470, { w: 460, h: 460, at: fv - 0.2, enter: 'slap', border: 11, rot: lerp(-0.4, -0.06, tween(u, fv, fv + 0.6, ease.outBack)) }, c => nickel(c, k, 205));
      v.counter(ctx, 330, 860, 0, 5, tween(u, fv - 0.1, fv + 0.4), { size: 150, suffix: '¢', comma: false, label: 'a glass' });
      v.arrow(ctx, 500, 640, 600, 760, tween(u, gl - 0.1, gl + 0.4), v.VP.red, 8, -0.3);
    },
  },
  { // 27.48 "But here's something interesting."
    start: 27.45, title: 'The Name', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('interesting'), 0.05, 0.3);
      v.chapter(ctx, 2, 'Something *interesting*', tween(u, 0, 1.2));
    },
  },
  { // 28.98 "The name Coca-Cola wasn't even his idea."
    start: 28.95, title: 'The Name', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, nm = S.at('Coca-Cola');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 300, { w: 820, h: 300, at: 0, enter: 'drop', border: 11, rot: 0.02 }, c => { k.rect(c, -400, -140, 800, 280, RED, P.ink, 4); scriptName(c, k, 170, tween(u, nm - 0.1, nm + 0.6)); });
      v.cutout(ctx, 260, 1000, { w: 300, h: 380, ox: 150, oy: 360, at: 0.25, enter: 'left', border: 9 }, c => cocaLeaf(c, k, 1.05));
      v.cutout(ctx, 690, 920, { w: 380, h: 280, ox: 190, oy: 140, at: 0.4, enter: 'right', border: 9 }, c => kolaNut(c, k, 1.2));
      v.headline(ctx, '+', W / 2, 820, 120, { at: 0.5, font: v.FONT.block, color: v.VP.red });
      v.label(ctx, 'COCA LEAF', 260, 560, 260, 700, tween(u, 0.6, 1.1), { color: P.greenDark, mono: true, size: 26 });
      v.label(ctx, 'KOLA NUT', 690, 640, 690, 800, tween(u, 0.75, 1.25), { color: '#8e2414', mono: true, size: 26 });
    },
  },
  { // 32.56 "His bookkeeper, Frank Robinson,…"
    start: 32.5, title: 'Frank Robinson', trans: 'slide', source: 'The Coca-Cola Company archives',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bk = S.at('bookkeeper'), fr = S.at('Frank');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.5)), W / 2, 560);
      v.clipping(ctx, 650, 560, 520, 700, { kind: 'ledger', masthead: 'Pemberton Chemical Co.', date: 'ACCOUNTS · 1886', headline: 'Ledger', headSize: 40, rot: 0.05, at: 0, enter: 'drop', seed: 12, hiLine: 2, hiK: tween(u, bk, bk + 0.5) });
      v.cutout(ctx, 300, 1010, { w: 360, h: 660, ox: 180, oy: 640, at: 0.1, enter: 'up', border: 11 }, c => k.figure(c, 0, 0, { ...ROBINSON, s: 2.25, armF: [lerp(-0.2, -1.2, tween(u, fr, fr + 0.4, ease.outBack)), 1.0], hold: cc => penNib(cc, k, 0.4, 0.2), mood: 'calm' }));
      v.label(ctx, 'BOOKKEEPER', 650, 140, 360, 330, tween(u, bk - 0.1, bk + 0.6), { color: v.VP.ink, size: 30 });
    },
  },
  { // 35.00 "…suggested the name and designed its famous handwritten logo."
    start: 35.0, title: 'Spencerian Script', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, nm = S.at('name'), hw = S.at('handwritten'), lg = S.at('logo');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.15, tween(u, nm, lg + 0.3, ease.inOut)), W / 2, 500);
      const wk = tween(u, nm - 0.2, hw + 0.4, ease.inOut);
      ctx.save(); ctx.translate(W / 2, 500); ctx.rotate(-0.06);
      ctx.fillStyle = '#f7efdc'; ctx.shadowColor = 'rgba(38,26,12,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; ctx.fillRect(-440, -220, 880, 440); ctx.shadowColor = 'transparent';
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-420, -180 + i * 45); ctx.lineTo(420, -180 + i * 45); ctx.strokeStyle = 'rgba(47,111,179,0.25)'; ctx.lineWidth = 2; ctx.stroke(); }
      const w = scriptName(ctx, k, 200, wk, RED);
      ctx.restore();
      if (wk > 0 && wk < 1) { const px = W / 2 - w / 2 + (w + 40) * wk - 20, py = 520 + Math.sin(S.t * 30) * 22; ctx.save(); ctx.translate(px, py); penNib(ctx, k, 0.9, -0.5); ctx.restore(); }
      v.label(ctx, 'HANDWRITTEN BY ROBINSON', W / 2, 890, W / 2, 700, tween(u, hw - 0.1, hw + 0.6), { color: RED, mono: true, size: 26 });
    },
  },
  { // 39.18 "At first, the drink sold only around nine glasses a day."
    start: 38.8, title: 'Year One', trans: 'push', source: 'The Coca-Cola Company: ~9 glasses a day in 1886',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, n = S.at('nine'), dy = S.at('day');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 4)), W / 2, 520);
      v.clipping(ctx, W / 2, 470, 760, 700, { kind: 'ledger', masthead: "Jacobs' Pharmacy", date: 'SODA FOUNTAIN · 1886', headline: 'Glasses sold today', headSize: 40, rot: -0.02, at: 0, enter: 'drop', seed: 4 });
      // nine tally marks, written on "nine"
      for (let i = 0; i < 9; i++) {
        const g = Math.floor(i / 5), j = i % 5, x0 = 260 + g * 260 + j * 38, kk = tween(u, n - 0.2 + i * 0.08, n + i * 0.08);
        if (j < 4) v.marker(ctx, [[x0, 520], [x0 + 6, 640]], kk, v.VP.red, 10, i + 3);
        else v.marker(ctx, [[x0 - 170, 600], [x0 + 20, 560]], kk, v.VP.red, 10, i + 3);
      }
      v.circle(ctx, 400, 580, 240, 120, tween(u, dy, dy + 0.5), v.VP.ink, 6);
      v.headline(ctx, '9 a *day*', W / 2, 960, 80, { at: dy - 0.2, font: v.FONT.block });
    },
  },
  { // 42.90 "But through marketing, business expansion,…"
    start: 42.9, title: 'Marketing', trans: 'whip', source: 'Free-glass coupons, from 1887',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, mk = S.at('marketing'), ex = S.at('expansion');
      v.board(ctx, 'cork');
      S.fx.shake(ctx, u, mk + 0.1, 6, 0.3);
      const R = rng(21);
      for (let i = 0; i < 12; i++) {
        const x = 140 + (i % 3) * 330 + (R() - 0.5) * 70, y = 220 + Math.floor(i / 3) * 230 + (R() - 0.5) * 40, at = mk - 0.3 + i * 0.1;
        v.cutout(ctx, x, y, { w: 330, h: 190, at, enter: 'slap', rot: (R() - 0.5) * 0.5, border: 6 }, c => coupon(c, k, 0.95));
      }
      v.cutout(ctx, W / 2, 1030, { w: 760, h: 300, ox: 380, oy: 290, at: ex - 0.2, enter: 'up', border: 10 }, c => { for (let i = 0; i < 5; i++) { const x = -300 + i * 150; c.save(); c.translate(x, 0); pharmacy(c, k, 0.22); c.restore(); } });
      v.label(ctx, 'MORE STORES', 760, 680, 620, 800, tween(u, ex, ex + 0.5), { color: v.VP.ink, mono: true, size: 26 });
    },
  },
  { // 45.78 "…and a recognizable identity,"
    start: 45.6, title: 'Identity', trans: 'cut', source: 'Contour bottle, patented 1915',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, id = S.at('identity');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, 380, 560, u, { color: 'rgba(200,16,46,0.5)', alpha: 0.4 });
      v.cutout(ctx, 380, 1000, { w: 260, h: 640, ox: 130, oy: 620, at: 0, enter: 'up', border: 11 }, c => contourBottle(c, k, 1.12));
      v.label(ctx, 'THE 1915 BOTTLE', 720, 340, 450, 520, tween(u, 0.3, 0.9), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 26 });
      v.cutout(ctx, 720, 760, { w: 330, h: 150, at: id - 0.2, enter: 'pop', border: 8, rot: -0.08 }, c => { k.rect(c, -160, -70, 320, 140, RED, P.ink, 3); scriptName(c, k, 76, 1); });
    },
  },
  { // 47.64 "Coca-Cola grew into a global brand."
    start: 47.55, title: 'Global Brand', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gr = S.at('grew'), gl = S.at('global');
      const ATL = [-84.39, 33.75];
      const DEST = [[-0.13, 51.5, 'London'], [-3.7, 40.42, 'Madrid'], [3.38, 6.52, 'Lagos'], [-43.2, -22.9, 'Rio'], [-79.4, 43.65, 'Toronto']];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [-38, 22], span: 140, detail: '110m', highlight: { 'United States of America': RED },
        routes: DEST.map(([lon, lat], i) => ({ from: ATL, to: [lon, lat], k: tween(u, gr - 0.2 + i * 0.12, gr + 0.5 + i * 0.12), bend: 0.2, color: RED, lw: 5 })),
        cities: [{ at: ATL, name: 'Atlanta', k: tween(u, 0, 0.4), dy: 54 }, ...DEST.map(([lon, lat, name], i) => ({ at: [lon, lat], name, k: tween(u, gr + 0.3 + i * 0.12, gr + 0.6 + i * 0.12), dy: -50 }))] });
      v.headline(ctx, 'A *global* brand', 660, 1000, 60, { at: gl, maxW: 520, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 50.60 "And that's how one small pharmacy drink became a worldwide icon."
    start: 50.55, title: 'Worldwide Icon', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('small'), ic = S.at('icon');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.9)), W / 2, 560);
      v.cutout(ctx, 230, 930, { w: 200, h: 340, ox: 100, oy: 326, at: 0.05, enter: 'drop', border: 8 }, c => flareGlass(c, k, 0.72, { t: S.t }));
      v.label(ctx, '1886 · 9 A DAY', 230, 470, 230, 610, tween(u, sm - 0.2, sm + 0.4), { mono: true, size: 26 });
      v.arrow(ctx, 340, 800, 560, 700, tween(u, sm + 0.4, sm + 1.0), v.VP.red, 9, -0.35);
      const grow = tween(u, sm + 0.6, ic, ease.outBack);
      v.cutout(ctx, 700, 1000, { w: 300, h: 760, ox: 150, oy: 740, border: 11, scale: lerp(0.3, 1, grow), alpha: grow > 0 ? 1 : 0 }, c => contourBottle(c, k, 1.3));
      k.stamp(ctx, 'ICON', 690, 260, 90, tween(u, ic - 0.05, ic + 0.35), -0.16, RED);
    },
  },
  { // 55.22 outro: "Every legend has a beginning."
    start: 54.6, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.6, maxW: 820 });
      const art = [c => flareGlass(c, k, 0.45, { fizz: false }), c => jug(c, k, 0.9), c => contourBottle(c, k, 0.38)];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1160, { w: 200, h: 220, ox: 100, oy: 210, at: 0.9 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.2, type: 'bubble', gain: 0.4 }, { t: 1.3, type: 'glass', gain: 0.35 },
  { t: 2.4, type: 'pop', gain: 0.35 }, { t: 2.8, type: 'counter', gain: 0.45 }, { t: 3.6, type: 'ding', gain: 0.35 },
  { t: 4.6, type: 'clack', gain: 0.4 }, { t: 5.6, type: 'crowd', gain: 0.35 },
  { t: 6.6, type: 'swish', gain: 0.35 }, { t: 6.6, type: 'marker', gain: 0.45 }, { t: 8.0, type: 'applause', gain: 0.3 },
  { t: 9.9, type: 'hit', gain: 0.5 },
  { t: 12.1, type: 'marker', gain: 0.4 }, { t: 12.5, type: 'pin', gain: 0.45 },
  { t: 13.55, type: 'scan', gain: 0.35 }, { t: 13.65, type: 'pop', gain: 0.3 }, { t: 15.0, type: 'pop', gain: 0.4 },
  { t: 16.0, type: 'bubble', gain: 0.35 }, { t: 17.1, type: 'pin', gain: 0.45 }, { t: 17.4, type: 'marker', gain: 0.4 },
  { t: 19.0, type: 'footsteps', gain: 0.35 }, { t: 21.0, type: 'marker', gain: 0.45 }, { t: 21.9, type: 'door', gain: 0.25 },
  { t: 23.3, type: 'sizzle', gain: 0.45 }, { t: 23.45, type: 'bubble', gain: 0.4 },
  { t: 25.5, type: 'coins', gain: 0.5 }, { t: 25.65, type: 'counter', gain: 0.4 }, { t: 26.6, type: 'marker', gain: 0.4 },
  { t: 27.3, type: 'reverse', gain: 0.35 }, { t: 28.05, type: 'hit', gain: 0.5 },
  { t: 29.6, type: 'pen', gain: 0.4 }, { t: 29.3, type: 'swish', gain: 0.35 }, { t: 29.45, type: 'swish', gain: 0.3, pitch: 1.2 },
  { t: 32.6, type: 'paper', gain: 0.45 }, { t: 33.0, type: 'marker', gain: 0.4 }, { t: 33.75, type: 'pop', gain: 0.35 },
  { t: 35.3, type: 'pen', gain: 0.45 }, { t: 37.4, type: 'marker', gain: 0.45 }, { t: 37.98, type: 'sparkle', gain: 0.35 },
  { t: 41.0, type: 'pen', gain: 0.45 }, { t: 41.6, type: 'pen', gain: 0.35, pitch: 1.2 }, { t: 42.2, type: 'marker', gain: 0.4 },
  { t: 43.0, type: 'stamp', gain: 0.4 }, { t: 43.4, type: 'pin', gain: 0.35 }, { t: 44.4, type: 'swish', gain: 0.35 },
  { t: 45.7, type: 'reverse', gain: 0.3 }, { t: 46.15, type: 'pop', gain: 0.45 },
  { t: 48.3, type: 'whoosh', gain: 0.35 }, { t: 49.1, type: 'ding', gain: 0.35 },
  { t: 51.5, type: 'marker', gain: 0.4 }, { t: 52.2, type: 'riser', gain: 0.3 }, { t: 54.0, type: 'stamp', gain: 0.6 },
  { t: 55.25, type: 'strum', gain: 0.45 }, { t: 56.0, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 108, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 2.4, mood: 'intro' }, { from: 2.4, to: 9.25, mood: 'groove' }, { from: 9.25, to: 11.75, mood: 'tense' },
    { from: 11.75, to: 27.3, mood: 'groove' }, { from: 27.3, to: 32.5, mood: 'tense' }, { from: 32.5, to: 42.9, mood: 'groove' },
    { from: 42.9, to: 50.55, mood: 'drive' }, { from: 50.55, to: 54.6, mood: 'triumph' }, { from: 54.6, to: 59.8, mood: 'end' },
  ],
};
