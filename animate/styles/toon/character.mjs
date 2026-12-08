// 2.5D STICKMAN CARTOON — the cast.
//
// A big round head (about a third of the body), a deadpan face that carries the joke
// (dot eyes, heavy brows, half-closed lids), a small bean of a torso in one flat
// colour, thin ink stick arms and legs, round white cartoon hands. Hats, hair,
// glasses and moustaches tell you who someone is in one look.
//
//   toon(ctx, x, y, { s, face, outfit, coat, shirt, hair, hairColor, hat, hatColor,
//                     glasses, mustache, beard, skin, emotion, mouth, blink, gaze,
//                     armF, armB, look, walk, bob, kneel, hold, belt, tie, buttons,
//                     pattern, patternColor, cape, badge, crest, plume, lids })
//
// Feet at (x, y). At s = 1 the figure is ~300 px tall (the same scale as the Ottoman
// kit, so the 2.5D world and the acting rig in ../ottomanvox/actor.mjs drive it
// unchanged). The options the rig sets — armF, armB, look, gaze, emotion, kneel,
// hold, walk, bob, face, blink, mouth — mean the same as for the Ottoman figure.
// Old Ottoman casts still draw: robe → coat, inner → shirt, sash → belt, and the
// Ottoman hat names are mapped to the wardrobe below.
import { TAU, clamp, lerp } from '../../lib/core.mjs';

export const INK = '#1b1612';
export const HEAD = '#fbfaf5';   // the classic white head
const HAND = '#fbfaf5';
const LW = 4.6;                  // outline width at s = 1
const LIMB = 5.2;                // stick arms and legs

export const SKINS = { white: HEAD, light: '#f6dcc4', tan: '#e2b48a', brown: '#b07a50', dark: '#7a5238' };

function path(ctx, pts, close = true) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); }
function fs(ctx, fill, lw = LW, stroke = INK) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } }
function ell(ctx, x, y, rx, ry, rot, fill, lw = LW) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fs(ctx, fill, lw); }
function line(ctx, pts, lw = LIMB, col = INK) { path(ctx, pts, false); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return '#' + c.map(v => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
}

// ---- old Ottoman cast options → the cartoon wardrobe ----
const HAT_MAP = { shorthair: { hair: 'short' }, longhair: { hair: 'long' }, bald: { hair: 'bald' }, wildhair: { hair: 'wild' }, bun: { hair: 'bun' }, topknot: { hair: 'topknot' },
  greekhelm: { hat: 'greek' }, gladhelm: { hat: 'roman' }, knighthelm: { hat: 'knight' }, minghelm: { hat: 'samurai' }, helmet: { hat: 'army' }, pickelhaube: { hat: 'spike' },
  servicecap: { hat: 'police' }, campaignhat: { hat: 'ranger' }, stovepipe: { hat: 'tophat' }, furcap: { hat: 'ushanka' }, heguan: { hat: 'scholar' }, mianguan: { hat: 'crown' }, zucchetto: { hat: 'beanie' } };
export function fromOttoman(o) {
  const m = { ...o };
  if (o.robe && !o.coat) { m.coat = o.robe; m.outfit = m.outfit || 'robe'; }
  if (o.inner && !o.shirt) m.shirt = o.inner;
  if (o.sash && !o.belt) m.belt = o.sash;
  if (o.robeP && !o.pattern) { m.pattern = { stripes: 'stripes', dots: 'dots', flowers: 'dots', cintamani: 'dots' }[o.robeP] || null; m.patternColor = o.robePc; }
  if (o.hat && HAT_MAP[o.hat]) { delete m.hat; Object.assign(m, HAT_MAP[o.hat], m.hair ? { hair: m.hair } : {}); }
  if (o.hair && typeof o.hair === 'string' && o.hair.startsWith('#')) { m.hairColor = o.hair; m.hair = m.hair === o.hair ? 'short' : m.hair; }
  if (o.hat === 'shorthair' && o.hair && o.hair.startsWith && o.hair.startsWith('#')) { m.hair = 'short'; m.hairColor = o.hair; }
  if (o.glasses === true) m.glasses = 'round';
  if (o.mustache === true) m.mustache = 'thick';
  if (o.beard === 'none') delete m.beard;
  if (o.skin && !String(o.skin).startsWith('#')) m.skin = SKINS[o.skin];
  if (o.robe && !o.toonSkin) delete m.skin; // an old Ottoman cast: every head is the classic white one
  if (o.toonSkin) m.skin = SKINS[o.toonSkin] || o.toonSkin;
  if (o.mood && !o.emotion) m.emotion = o.mood;
  return m;
}

// ---- the figure ----
export function toon(ctx, x, y, o0 = {}) {
  const o = fromOttoman(o0);
  const s = o.s || 1, f = o.face || 1, kneel = !!o.kneel;
  const walk = o.walk ?? null, bob = (o.bob || 0) + (walk != null ? -Math.abs(Math.sin(walk)) * 5 : 0);
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * f, s);
  const coat = o.coat || '#c4371f', shirt = o.shirt || '#f4efe4', outfit = o.outfit || 'tee';
  const hip = kneel ? -60 : -102, sh = hip - 76;            // hips, shoulders
  const long = { robe: 34, toga: 26, dress: 44, labcoat: 52, coat: 52, tunic: 22, apron: 20 }[outfit] || 0;
  // cape behind everything
  if (o.cape) { path(ctx, [[-22, sh + 4], [22, sh + 4], [40, hip + 70], [-46, hip + 74]]); fs(ctx, o.cape); }
  // legs: two sticks with small dark feet (a scissor walk)
  const st = walk != null ? Math.sin(walk) : 0;
  if (kneel) {
    line(ctx, [[-10, hip], [-4, hip + 34], [-40, hip + 64]]); line(ctx, [[10, hip], [40, hip + 22], [36, hip + 64]]);
    ell(ctx, -44, hip + 62, 12, 6.5, 0, '#26221e', 3); ell(ctx, 42, hip + 62, 12, 6.5, 0, '#26221e', 3);
  } else {
    for (const [dx, sw] of [[-10, st], [10, -st]]) {
      const fx = dx + sw * 26, kx = dx + sw * 12 + (walk != null ? 6 : 0);
      line(ctx, [[dx, hip], [kx, hip * 0.48], [fx, -5]]);
      ell(ctx, fx + 6, -4, 13, 6.5, 0, o.shoes || '#26221e', 3);
    }
  }
  // torso: a rounded bean in the coat colour (longer outfits flare to a hem)
  torso(ctx, o, outfit, coat, shirt, sh, hip, long);
  // the far arm hangs from the far side of the body (drawn over it, like a stick figure's)
  { const b = o.armB || [0.18, 0.2]; arm(ctx, -27, sh + 12, [b[0] - 0.3, b[1]], o, o.holdB, coat); }
  // head (and hair, hats, face)
  const hr = 58, hy = sh - hr + 12;
  head(ctx, 0, hy, hr, o);
  // front arm
  arm(ctx, 27, sh + 12, o.armF || [-0.12, 0.45], o, o.hold, coat);
  ctx.restore();
}

function torso(ctx, o, outfit, coat, shirt, sh, hip, long) {
  const w = 34, bot = hip + 6 + long, flare = long ? 14 + long * 0.35 : 4;
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-w + 6, sh); ctx.quadraticCurveTo(-w - 2, sh + 2, -w - 1, sh + 18);
    ctx.lineTo(-w - flare, bot - 6); ctx.quadraticCurveTo(-w - flare, bot + 2, -w - flare + 10, bot + 2);
    ctx.lineTo(w + flare - 10, bot + 2); ctx.quadraticCurveTo(w + flare, bot + 2, w + flare, bot - 6);
    ctx.lineTo(w + 1, sh + 18); ctx.quadraticCurveTo(w + 2, sh + 2, w - 6, sh); ctx.closePath();
  };
  if (o.back) outfit = outfit === 'labcoat' || outfit === 'jacket' || outfit === 'suit' || outfit === 'vest' ? 'back-' + outfit : outfit;
  const under = outfit === 'jacket' || outfit === 'suit' || outfit === 'labcoat' || outfit === 'vest' ? shirt : outfit === 'back-labcoat' ? (o.coat || '#f4f4f0') : coat;
  body(); fs(ctx, under, 0);
  ctx.save(); body(); ctx.clip();
  // a soft cel shadow down the back side
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(-w - 40, sh - 10, 22, bot - sh + 20);
  if (o.pattern) pattern(ctx, o.pattern, o.patternColor || shade(under, -0.25), sh, bot);
  if (outfit === 'jacket' || outfit === 'suit' || outfit === 'labcoat' || outfit === 'vest') {
    // two front panels over the shirt, lapels, a gap at the front
    const col = outfit === 'labcoat' ? (o.coat || '#f4f4f0') : coat, gap = outfit === 'suit' ? 4 : 12;
    path(ctx, [[-w - 30, sh - 4], [-gap + 2, sh - 4], [-gap, sh + 22], [-gap + 6, bot + 4], [-w - 30, bot + 4]]); fs(ctx, col, 0);
    path(ctx, [[w + 30, sh - 4], [gap + 6, sh - 4], [gap + 10, sh + 26], [gap + 4, bot + 4], [w + 30, bot + 4]]); fs(ctx, shade(col, -0.08), 0);
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(-w - 40, sh - 10, 22, bot - sh + 20);
    line(ctx, [[-gap, sh], [-gap - 10, sh + 22], [-gap + 2, sh + 40]], 3.2); line(ctx, [[gap + 6, sh], [gap + 18, sh + 24], [gap + 6, sh + 44]], 3.2);
    if (outfit === 'suit') { path(ctx, [[0, sh + 6], [6, sh + 14], [2, sh + 46], [-3, sh + 52], [-7, sh + 46], [-4, sh + 14]]); fs(ctx, o.tie || '#c4371f', 2.4); }
  }
  if (!o.back && (outfit === 'uniform' || o.buttons)) for (let i = 0; i < 3; i++) ell(ctx, 4, sh + 16 + i * 18, 3.2, 3.2, 0, o.buttonColor || '#e8c34a', 1.6);
  if (outfit === 'armor') { // overlapping scales
    ctx.strokeStyle = shade(coat, -0.35); ctx.lineWidth = 2.2;
    for (let r = 0; r < 7; r++) for (let c = -3; c <= 3; c++) { ctx.beginPath(); ctx.arc(c * 14 + (r % 2) * 7, sh + 10 + r * 12, 7, 0, Math.PI); ctx.stroke(); }
  }
  if (outfit === 'toga') { ctx.fillStyle = o.shirt || shade(coat, -0.12); path(ctx, [[-w - 10, sh + 6], [w + 10, sh + 70], [w + 10, sh + 86], [-w - 10, sh + 22]]); ctx.fill(); line(ctx, [[-w, sh + 12], [w + 6, sh + 74]], 2.4, shade(coat, -0.35)); }
  if (outfit === 'apron') { path(ctx, [[-18, sh + 26], [18, sh + 26], [22, bot + 4], [-22, bot + 4]]); fs(ctx, o.shirt || '#f4f4f0', 2.4); }
  if (o.sash && !o.back) { path(ctx, [[-w - 6, sh + 2], [-w + 10, sh - 4], [w + 8, hip - 6], [w - 8, hip + 6]]); fs(ctx, o.sash, 2); }
  ctx.restore();
  // neckline (a tee shows the neck hole; others a collar)
  if (!o.back && (outfit === 'tee' || outfit === 'tunic' || outfit === 'dress')) { ctx.beginPath(); ctx.arc(0, sh - 2, 12, 0.15 * Math.PI, 0.85 * Math.PI); fs(ctx, shade(under, -0.3), 0); }
  if (o.belt) { path(ctx, [[-w - 3, hip - 12], [w + 3, hip - 12], [w + 4, hip - 2], [-w - 4, hip - 2]]); fs(ctx, o.belt, 2.4); path(ctx, [[-6, hip - 13], [6, hip - 13], [6, hip - 1], [-6, hip - 1]]); fs(ctx, o.buckle || '#e8c34a', 2); }
  if (o.badge && !o.back) star(ctx, 16, sh + 22, 8, o.badge === true ? '#e8c34a' : o.badge);
  // sleeve caps on the shoulders (the stick arms come out of them)
  body(); fs(ctx, null, LW);
  for (const sx of [-w + 2, w - 2]) { ctx.beginPath(); ctx.ellipse(sx, sh + 12, 11, 13, 0, 0, TAU); fs(ctx, outfit === 'labcoat' || outfit === 'back-labcoat' ? (o.coat || '#f4f4f0') : (/jacket|suit|vest/.test(outfit) ? coat : under), 3.4); }
}

function pattern(ctx, kind, col, top, bot) {
  ctx.fillStyle = col; ctx.strokeStyle = col;
  if (kind === 'stripes') for (let x = -60; x < 60; x += 14) ctx.fillRect(x, top - 10, 6, bot - top + 20);
  else if (kind === 'hstripes') for (let y = top; y < bot + 10; y += 14) ctx.fillRect(-70, y, 140, 6);
  else if (kind === 'dots') for (let yy = top + 6, r = 0; yy < bot + 8; yy += 14, r++) for (let x = -56 + (r % 2) * 7; x < 60; x += 14) { ctx.beginPath(); ctx.arc(x, yy, 3, 0, TAU); ctx.fill(); }
  else if (kind === 'checks') for (let yy = top, r = 0; yy < bot + 10; yy += 12, r++) for (let x = -60 + (r % 2) * 12; x < 60; x += 24) ctx.fillRect(x, yy, 12, 12);
}

function star(ctx, x, y, r, fill) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); fs(ctx, fill, 2);
}

// a stick arm with an elbow and a round white cartoon hand; hold(ctx, angle) draws a prop in it
function arm(ctx, sx, sy, [a1, a2], o, hold, coat) {
  const L1 = 44, L2 = 40;
  const ex = sx + Math.sin(a1) * L1, ey = sy + Math.cos(a1) * L1;
  const hx = ex + Math.sin(a1 + a2) * L2, hy = ey + Math.cos(a1 + a2) * L2;
  line(ctx, [[sx, sy], [ex, ey], [hx, hy]]);
  if (hold) { ctx.save(); ctx.translate(hx, hy); hold(ctx, a1 + a2); ctx.restore(); }
  ell(ctx, hx, hy, 9.5, 9.5, 0, o.gloves || HAND, 3.4);
}

// ---------------- head ----------------
function head(ctx, x, y, r, o) {
  const skin = o.skin || HEAD, look = (o.look || 0) * 0.12, em = o.emotion || o.mood || 'neutral';
  ctx.save(); ctx.translate(x, y); ctx.rotate(look);
  if (o.back) { backOfHead(ctx, r, o, skin); ctx.restore(); return; }
  if (o.hair === 'long' || o.hair === 'ponytail') backHair(ctx, r, o);
  if (o.cape || o.hat === 'hood') { /* the hood sits behind the head */ if (o.hat === 'hood') { ctx.beginPath(); ctx.arc(0, -2, r + 14, 0, TAU); fs(ctx, o.hatColor || '#5a4a3a'); } }
  // the head: a slightly squashed circle, tinted when angry
  let face = skin;
  if (em === 'angry' || em === 'furious') face = mixHex(skin, '#ff6a50', em === 'furious' ? 0.45 : 0.22);
  ell(ctx, 0, 0, r, r * 0.97, 0, face, LW + 0.6);
  // a cel shadow on the far side, under the hat line
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r - 2, r * 0.97 - 2, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(-r * 0.55, r * 0.15, r * 0.55, r, 0, 0, TAU); ctx.fill(); ctx.restore();
  hair(ctx, r, o);
  if (o.beard) beard(ctx, r, o);   // the face sits on top of the beard (cartoon logic: you always see the mouth)
  faceOf(ctx, r, o, em);
  if (o.mustache) mustache(ctx, r, o);
  if (o.glasses) glasses(ctx, r, o);
  if (o.hat) hat(ctx, r, o);
  ctx.restore();
}
// seen from behind (o.back — the blurred head in front of an over-the-shoulder shot): no face, the hair covers the back
function backOfHead(ctx, r, o, skin) {
  if (o.hair === 'long' || o.hair === 'ponytail') backHair(ctx, r, o);
  if (o.hat === 'hood') { ctx.beginPath(); ctx.arc(0, -2, r + 14, 0, TAU); fs(ctx, o.hatColor || '#5a4a3a'); }
  ell(ctx, 0, 0, r, r * 0.97, 0, skin, LW + 0.6);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r - 2, r * 0.97 - 2, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.ellipse(r * 0.5, r * 0.15, r * 0.6, r, 0, 0, TAU); ctx.fill();
  if (o.hair && o.hair !== 'bald' && o.hair !== 'buzz') {
    const c = o.hair === 'wild' ? (o.hairColor || '#eeeae0') : (o.hairColor || '#2a1c14');
    ctx.beginPath(); ctx.moveTo(-r * 1.1, r * 0.42); ctx.bezierCurveTo(-r * 0.5, r * 0.62, r * 0.5, r * 0.62, r * 1.1, r * 0.42);
    ctx.lineTo(r * 1.1, -r * 1.2); ctx.lineTo(-r * 1.1, -r * 1.2); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    line(ctx, [[-r * 0.2, -r * 0.7], [-r * 0.05, r * 0.2]], 2.4, shade(c, 0.2)); line(ctx, [[r * 0.3, -r * 0.6], [r * 0.4, r * 0.25]], 2.4, shade(c, 0.2));
  }
  ctx.restore();
  ell(ctx, 0, 0, r, r * 0.97, 0, null, LW + 0.6);
  if (o.hair === 'wild' || o.hair === 'spiky' || o.hair === 'mohawk' || o.hair === 'messy') hair(ctx, r, o);
  if (o.hat && o.hat !== 'hood') hat(ctx, r, o);
}
function mixHex(a, b, k) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map(s => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, k))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }

// the face: eyes (dots, half-lidded, round or shut), brows, mouth, cheeks, sweat
const EMO = {
  neutral: { lid: 0, brow: [0, 0], mouth: 'line' },
  deadpan: { lid: 0.48, brow: [0, 0], mouth: 'line' },
  smug: { lid: 0.52, brow: [-0.1, 0.35], mouth: 'smirk' },
  happy: { lid: 0, brow: [0.25, 0.25], mouth: 'smile', eye: 'arc', blush: 0.5 },
  laugh: { lid: 0, brow: [0.3, 0.3], mouth: 'grin', eye: 'shut', blush: 0.6 },
  angry: { lid: 0.2, brow: [-0.55, -0.55], mouth: 'frown', blush: 0.25 },
  furious: { lid: 0, brow: [-0.75, -0.75], mouth: 'teeth', eye: 'red' },
  determined: { lid: 0.25, brow: [-0.3, -0.3], mouth: 'line' },
  surprised: { lid: 0, brow: [0.75, 0.75], mouth: 'o', eye: 'wide' },
  wow: { lid: 0, brow: [0.75, 0.75], mouth: 'o', eye: 'wide' },
  scared: { lid: 0, brow: [0.6, 0.6], tilt: 0.5, mouth: 'wobble', eye: 'wide', sweat: 1 },
  worried: { lid: 0.1, brow: [0.3, 0.3], tilt: 0.45, mouth: 'wobble', sweat: 1 },
  sad: { lid: 0.35, brow: [0.25, 0.25], tilt: 0.6, mouth: 'frown' },
  tired: { lid: 0.6, brow: [0, 0], mouth: 'line' },
  confused: { lid: 0.1, brow: [0.55, -0.25], mouth: 'smirk' },
  think: { lid: 0.3, brow: [0.45, -0.1], mouth: 'line' },
  // the big cartoon reactions (Dec 2026)
  starstruck: { lid: 0, brow: [0.7, 0.7], mouth: 'grin', eye: 'star', blush: 0.5 },
  love: { lid: 0, brow: [0.45, 0.45], tilt: 0.3, mouth: 'smile', eye: 'heart', blush: 0.85 },
  greedy: { lid: 0, brow: [-0.2, 0.5], mouth: 'grin', eye: 'dollar' },
  dizzy: { lid: 0, brow: [0.4, -0.2], mouth: 'wobble', eye: 'spiral' },
  crying: { lid: 0.25, brow: [0.3, 0.3], tilt: 0.7, mouth: 'wail', tears: 1 },
  shout: { lid: 0, brow: [-0.45, -0.45], mouth: 'shout', eye: 'wide' },
  proud: { lid: 0, brow: [0.5, 0.5], mouth: 'smirk', eye: 'arc', blush: 0.35 },
  mischief: { lid: 0.45, brow: [-0.35, 0.45], mouth: 'grin' },
  disgust: { lid: 0.35, brow: [-0.45, 0.25], mouth: 'wobble', blush: 0.15 },
  awe: { lid: 0, brow: [0.8, 0.8], mouth: 'o', eye: 'wide', blush: 0.3 },
};
function star5(ctx, x, y, R, rr, col) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? rr : R; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath(); fs(ctx, col, 2.4);
}
function heart(ctx, x, y, s, col) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  ctx.closePath(); fs(ctx, col, 2.4);
}
function faceOf(ctx, r, o, em) {
  const E = EMO[em] || EMO.neutral, gaze = (o.gaze || 0) * 3, fx = 7;   // the face turns a little toward where they look
  const lid = o.lids ?? E.lid, blink = o.blink > 0.5;
  const eyes = [[fx - 15, -4], [fx + 17, -4]];
  eyes.forEach(([ex, ey], i) => {
    if (blink || E.eye === 'shut') { ctx.beginPath(); ctx.arc(ex, ey + 1, 6, Math.PI * 1.1, Math.PI * 1.9); line(ctx, [], 0); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke(); return; }
    if (E.eye === 'wide') { ell(ctx, ex, ey, 9, 10.5, 0, '#ffffff', 3); ell(ctx, ex + gaze, ey + 1, 3.2, 3.6, 0, INK, 0); return; }
    if (E.eye === 'arc') { ctx.beginPath(); ctx.arc(ex, ey + 4, 6.5, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 3.8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
    if (E.eye === 'star') { star5(ctx, ex, ey, 11, 4.8, '#ffd23a'); return; }
    if (E.eye === 'heart') { heart(ctx, ex, ey, 9, '#e8324a'); return; }
    if (E.eye === 'dollar') { ell(ctx, ex, ey, 9, 10, 0, '#ffffff', 2.6); ctx.save(); ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1f8a3e'; ctx.fillText('$', ex, ey + 1); ctx.restore(); return; }
    if (E.eye === 'spiral') { ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k * 0.42 + i * Math.PI, q = 0.25 * k; ctx[k ? 'lineTo' : 'moveTo'](ex + Math.cos(a) * q, ey + Math.sin(a) * q); } ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
    ell(ctx, ex + gaze, ey, 5.4, 7.4, 0, E.eye === 'red' ? '#d0281c' : INK, 0);
    ell(ctx, ex + gaze + 1.6, ey - 2.6, 1.5, 1.8, 0, '#ffffff', 0); // a tiny highlight
    if (lid > 0.02) { // half-closed: the lid comes down flat (the deadpan look)
      const ly = ey - 7.4 + lid * 12;
      ctx.save(); ctx.beginPath(); ctx.rect(ex - 9, ey - 12, 18, ly - (ey - 12)); ctx.fillStyle = o.skin || HEAD; ctx.fill(); ctx.restore();
      line(ctx, [[ex - 8, ly + (i ? -0.5 : 0.5)], [ex + 8, ly]], 3.4);
    }
  });
  // brows: heavy short strokes; [left, right] lift, tilt > 0 = worried (inner ends up)
  const [bl, br] = E.brow, tilt = E.tilt || 0;
  for (const [i, [ex, ey]] of eyes.entries()) {
    const lift = (i ? br : bl) * 9, inner = (i ? -1 : 1) * (tilt * 5 - Math.max(0, -(i ? br : bl)) * 9);
    const y0 = ey - 17 - lift, xi = ex + (i ? -8 : 8), xo = ex + (i ? 8 : -8);
    line(ctx, [[xo, y0 + (em === 'angry' || em === 'furious' || em === 'determined' ? -2 : 1)], [xi, y0 - inner * (i ? -1 : 1) * 0.5 + (bl < 0 ? 5 : 0) - (tilt ? tilt * 7 : 0)]], 5.4);
  }
  // mouth
  const mx = fx + 2, my = 22;
  const m = o.mouth && typeof o.mouth === 'object' ? o.mouth : null;
  if (m && m.open > 0.06) { // lip-sync: a D-shaped open mouth sized by the sound
    const rx = 6 + 6 * (m.wide || 0) - 3 * (m.round || 0), ry = 2 + 9 * m.open;
    ctx.beginPath(); ctx.ellipse(mx, my + ry * 0.3, rx, ry, 0, 0, TAU); fs(ctx, '#5a1a14', 3);
    ctx.save(); ctx.clip(); ell(ctx, mx, my + ry * 1.1, rx * 0.8, ry * 0.6, 0, '#e0605a', 0); ctx.restore();
    return blushSweat(ctx, E, fx);
  }
  const kind = E.mouth;
  ctx.lineCap = 'round';
  if (kind === 'line') line(ctx, [[mx - 7, my], [mx + 8, my]], 3.6);
  else if (kind === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - 8, my + 1); ctx.quadraticCurveTo(mx + 2, my + 3, mx + 10, my - 4); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (kind === 'smile') { ctx.beginPath(); ctx.arc(mx, my - 6, 10, 0.2 * Math.PI, 0.8 * Math.PI); ctx.lineWidth = 3.8; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (kind === 'grin') { ctx.beginPath(); ctx.moveTo(mx - 12, my - 3); ctx.quadraticCurveTo(mx, my + 18, mx + 12, my - 3); ctx.closePath(); fs(ctx, '#5a1a14', 3); }
  else if (kind === 'frown') { ctx.beginPath(); ctx.arc(mx, my + 9, 9, 1.2 * Math.PI, 1.8 * Math.PI); ctx.lineWidth = 3.8; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (kind === 'o') ell(ctx, mx, my + 2, 5.5, 7.5, 0, '#5a1a14', 3);
  else if (kind === 'teeth') { path(ctx, [[mx - 11, my - 3], [mx + 11, my - 3], [mx + 9, my + 7], [mx - 9, my + 7]]); fs(ctx, '#ffffff', 3); line(ctx, [[mx - 10, my + 2], [mx + 10, my + 2]], 2); }
  else if (kind === 'wail') { ctx.beginPath(); ctx.moveTo(mx - 11, my + 8); ctx.quadraticCurveTo(mx, my - 10, mx + 11, my + 8); ctx.quadraticCurveTo(mx, my + 4, mx - 11, my + 8); fs(ctx, '#5a1a14', 3); }
  else if (kind === 'shout') { ctx.beginPath(); ctx.ellipse(mx, my + 4, 11, 12, 0, 0, TAU); fs(ctx, '#5a1a14', 3); ctx.save(); ctx.clip(); ell(ctx, mx, my + 14, 9, 6, 0, '#e0605a', 0); path(ctx, [[mx - 11, my - 8], [mx + 11, my - 8], [mx + 11, my - 3], [mx - 11, my - 3]]); fs(ctx, '#ffffff', 0); ctx.restore(); }
  else if (kind === 'wobble') { ctx.beginPath(); ctx.moveTo(mx - 9, my + 2); for (let i = 1; i <= 6; i++) ctx.lineTo(mx - 9 + i * 3, my + 2 + (i % 2 ? -2.5 : 2.5)); ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke(); }
  blushSweat(ctx, E, fx);
}
function blushSweat(ctx, E, fx) {
  if (E.blush) for (const bx of [fx - 22, fx + 26]) ell(ctx, bx, 12, 7, 4, 0, `rgba(240,110,100,${E.blush * 0.7})`, 0);
  if (E.tears) for (const tx of [fx - 15, fx + 17]) { // two streams of tears down the cheeks
    ctx.beginPath(); ctx.moveTo(tx - 3, 2); ctx.quadraticCurveTo(tx - 6, 18, tx - 2, 34); ctx.lineTo(tx + 4, 34); ctx.quadraticCurveTo(tx + 1, 18, tx + 3, 2); ctx.closePath(); fs(ctx, '#8fd0f4', 2);
  }
  if (E.sweat) { ctx.beginPath(); ctx.moveTo(fx + 40, -26); ctx.quadraticCurveTo(fx + 48, -12, fx + 42, -8); ctx.quadraticCurveTo(fx + 34, -10, fx + 40, -26); fs(ctx, '#9fd6f2', 2.4); }
}

// ---------------- hair ----------------
function backHair(ctx, r, o) {
  const c = o.hairColor || '#2a1c14';
  if (o.hair === 'long') { path(ctx, [[-r * 0.95, -10], [-r * 1.05, r * 1.2], [-r * 0.2, r * 1.3], [r * 0.2, r * 1.3], [r * 1.0, r * 1.15], [r * 0.95, -10]]); fs(ctx, c); }
  if (o.hair === 'ponytail') { path(ctx, [[-r * 0.8, -r * 0.3], [-r * 1.35, r * 0.2], [-r * 1.25, r * 0.9], [-r * 0.9, r * 0.4]]); fs(ctx, c); }
}
function hair(ctx, r, o) {
  const kind = o.hair, c = o.hairColor || '#2a1c14';
  if (!kind || kind === 'bald') return;
  ctx.save();
  if (kind === 'messy') { // the host's mop: a jagged fringe of spikes falling over the brow
    const pts = [[-r * 1.02, 6], [-r * 1.12, -r * 0.35], [-r * 0.95, -r * 0.62], [-r * 1.05, -r * 0.95], [-r * 0.55, -r * 0.92], [-r * 0.5, -r * 1.25], [-r * 0.05, -r * 1.02], [r * 0.25, -r * 1.3], [r * 0.45, -r * 0.98],
      [r * 0.95, -r * 1.12], [r * 0.9, -r * 0.7], [r * 1.18, -r * 0.55], [r * 0.98, -r * 0.3], [r * 1.05, -r * 0.05], [r * 0.7, -r * 0.42], [r * 0.48, -r * 0.18], [r * 0.32, -r * 0.48], [r * 0.08, -r * 0.2], [-r * 0.05, -r * 0.5],
      [-r * 0.32, -r * 0.18], [-r * 0.45, -r * 0.5], [-r * 0.72, -r * 0.2], [-r * 0.78, 0.1]];
    path(ctx, pts); fs(ctx, c);
    line(ctx, [[-r * 0.2, -r * 0.85], [-r * 0.05, -r * 0.6]], 2.4, shade(c, 0.25)); line(ctx, [[r * 0.5, -r * 0.85], [r * 0.6, -r * 0.62]], 2.4, shade(c, 0.25));
  } else if (kind === 'short' || kind === 'side' || kind === 'bun' || kind === 'topknot' || kind === 'long' || kind === 'ponytail' || kind === 'curly') {
    ctx.beginPath(); ctx.moveTo(-r * 1.0, -r * 0.05);
    ctx.bezierCurveTo(-r * 1.1, -r * 1.25, r * 1.1, -r * 1.25, r * 1.0, -r * 0.1);
    if (kind === 'side') { ctx.quadraticCurveTo(r * 0.6, -r * 0.55, -r * 0.1, -r * 0.58); ctx.quadraticCurveTo(-r * 0.6, -r * 0.5, -r * 1.0, -r * 0.05); }
    else { ctx.quadraticCurveTo(r * 0.75, -r * 0.42, r * 0.35, -r * 0.5); ctx.quadraticCurveTo(0, -r * 0.38, -r * 0.35, -r * 0.52); ctx.quadraticCurveTo(-r * 0.8, -r * 0.45, -r * 1.0, -r * 0.05); }
    fs(ctx, c);
    if (kind === 'curly') for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.1); ell(ctx, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 11, 11, 0, c, 3); }
    if (kind === 'bun') ell(ctx, 0, -r * 1.12, r * 0.36, r * 0.3, 0, c);
    if (kind === 'topknot') { ell(ctx, 0, -r * 1.1, r * 0.22, r * 0.2, 0, c); line(ctx, [[-6, -r * 0.92], [6, -r * 0.92]], 3, '#c4371f'); }
  } else if (kind === 'buzz') { ctx.beginPath(); ctx.arc(0, 0, r - 1, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 12; ctx.strokeStyle = shade(c, 0.3); ctx.globalAlpha = 0.6; ctx.stroke(); }
  else if (kind === 'wild') { for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) ell(ctx, sx * (r * 0.95 + i * 3), -r * 0.35 + i * 12 - 10, 15, 12, 0, o.hairColor || '#eeeae0', 3); ell(ctx, 0, -r * 0.92, 22, 12, 0, o.hairColor || '#eeeae0', 3); }
  else if (kind === 'spiky') { const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.05 + i * 0.1125); pts.push([Math.cos(a) * r * (i % 2 ? 1.45 : 1.0), Math.sin(a) * r * (i % 2 ? 1.45 : 1.0)]); } pts.push([r * 0.6, -r * 0.45], [-r * 0.6, -r * 0.45]); path(ctx, pts); fs(ctx, c); }
  else if (kind === 'mohawk') { path(ctx, [[-10, -r * 0.95], [-14, -r * 1.55], [0, -r * 1.3], [6, -r * 1.65], [14, -r * 1.3], [12, -r * 0.95]]); fs(ctx, c); }
  ctx.restore();
}
function beard(ctx, r, o) {
  const c = o.beardColor || o.hairColor || '#2a1c14', L = o.beard === 'long' ? r * 1.25 : o.beard === 'stubble' ? 0 : r * 0.75;
  if (o.beard === 'stubble') { ctx.save(); ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.beginPath(); ctx.ellipse(6, r * 0.45, r * 0.75, r * 0.4, 0, 0, Math.PI); ctx.fill(); ctx.restore(); return; }
  ctx.beginPath(); ctx.moveTo(-r * 0.78, r * 0.2); ctx.quadraticCurveTo(-r * 0.6, L + r * 0.2, 6, L + r * 0.3); ctx.quadraticCurveTo(r * 0.75, L + r * 0.15, r * 0.86, r * 0.18);
  ctx.quadraticCurveTo(r * 0.4, r * 0.62, 6, r * 0.62); ctx.quadraticCurveTo(-r * 0.4, r * 0.62, -r * 0.78, r * 0.2); fs(ctx, c);
}
function mustache(ctx, r, o) {
  const c = o.beardColor || o.hairColor || '#2a1c14', kind = o.mustache, x = 9, y = 14;
  if (kind === 'handlebar') { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sx * 14, y + 8, x + sx * 22, y - 2); ctx.quadraticCurveTo(x + sx * 26, y - 8, x + sx * 20, y - 7); ctx.quadraticCurveTo(x + sx * 12, y + 2, x, y - 3); fs(ctx, c, 2.4); } return; }
  if (kind === 'thin') { line(ctx, [[x - 12, y + 1], [x, y - 2], [x + 12, y + 1]], 3.2, c); return; }
  ctx.beginPath(); ctx.moveTo(x - 17, y + 5); ctx.quadraticCurveTo(x - 12, y - 7, x, y - 4); ctx.quadraticCurveTo(x + 12, y - 7, x + 17, y + 5); ctx.quadraticCurveTo(x, y + 2, x - 17, y + 5); fs(ctx, c, 2.4);
}
function glasses(ctx, r, o) {
  const kind = o.glasses === true ? 'round' : o.glasses, fx = 7, col = o.glassesColor || INK;
  const eyes = [[fx - 15, -4], [fx + 17, -4]];
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3.6;
  if (kind === 'shades') { for (const [x, y] of eyes) { ctx.beginPath(); ctx.roundRect(x - 13, y - 9, 26, 18, 6); ctx.fillStyle = '#1b1612'; ctx.fill(); } line(ctx, [[eyes[0][0] + 13, -4], [eyes[1][0] - 13, -4]], 3.4, col); ctx.restore(); return; }
  for (const [x, y] of eyes) { ctx.beginPath(); if (kind === 'square') ctx.roundRect(x - 13, y - 11, 26, 22, 4); else ctx.arc(x, y, 14, 0, TAU); ctx.fillStyle = 'rgba(200,230,255,0.18)'; ctx.fill(); ctx.stroke(); }
  line(ctx, [[eyes[0][0] + 14, -5], [eyes[1][0] - 14, -5]], 3.2, col); line(ctx, [[eyes[0][0] - 14, -6], [-r * 0.95, -10]], 3, col);
  ctx.restore();
}

// ---------------- hats ----------------
// every hat is drawn on the head (radius r) with its brim near y = -r * 0.55
function hat(ctx, r, o) {
  const k = o.hat, c = o.hatColor || HAT_COLORS[k] || '#2a2a34', c2 = o.hatColor2 || shade(c, -0.25), band = o.band || shade(c, 0.35);
  const brim = (w, y, h = 8) => { ctx.beginPath(); ctx.ellipse(4, y, w, h, -0.04, 0, TAU); fs(ctx, c2); };
  const dome = (w, top, y) => { ctx.beginPath(); ctx.moveTo(-w + 4, y); ctx.bezierCurveTo(-w, top, w + 8, top, w + 8, y); ctx.closePath(); fs(ctx, c); };
  switch (k) {
    case 'police': case 'captain': case 'servicecap': {
      path(ctx, [[-r * 0.95, -r * 0.5], [-r * 1.1, -r * 1.05], [r * 1.2, -r * 1.12], [r * 1.0, -r * 0.5]]); fs(ctx, c);
      path(ctx, [[-r * 0.95, -r * 0.62], [r * 1.0, -r * 0.62], [r * 1.0, -r * 0.48], [-r * 0.95, -r * 0.48]]); fs(ctx, '#1b1612', 2.4);
      path(ctx, [[r * 0.2, -r * 0.5], [r * 1.25, -r * 0.48], [r * 1.05, -r * 0.3], [r * 0.1, -r * 0.36]]); fs(ctx, '#1b1612', 2.4);
      star(ctx, 8, -r * 0.82, 10, k === 'captain' ? '#e8c34a' : (o.badge || '#e8c34a')); break;
    }
    case 'cap': { dome(r * 0.98, -r * 1.45, -r * 0.45); path(ctx, [[r * 0.6, -r * 0.5], [r * 1.55, -r * 0.42], [r * 1.5, -r * 0.3], [r * 0.6, -r * 0.36]]); fs(ctx, c2); ell(ctx, 4, -r * 1.07, 5, 4, 0, c2, 2); break; }
    case 'tophat': case 'stovepipe': { brim(r * 1.25, -r * 0.58, 9); path(ctx, [[-r * 0.7, -r * 0.6], [-r * 0.75, -r * 1.9], [r * 0.85, -r * 1.9], [r * 0.8, -r * 0.6]]); fs(ctx, c); path(ctx, [[-r * 0.72, -r * 0.85], [r * 0.82, -r * 0.85], [r * 0.82, -r * 0.65], [-r * 0.72, -r * 0.65]]); fs(ctx, o.band || '#c4371f', 2.4); break; }
    case 'bowler': { brim(r * 1.1, -r * 0.55, 8); dome(r * 0.8, -r * 1.7, -r * 0.55); break; }
    case 'fedora': { brim(r * 1.35, -r * 0.55, 9); ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.55); ctx.lineTo(-r * 0.75, -r * 1.25); ctx.quadraticCurveTo(0, -r * 1.05, r * 0.85, -r * 1.3); ctx.lineTo(r * 0.85, -r * 0.55); ctx.closePath(); fs(ctx, c); path(ctx, [[-r * 0.8, -r * 0.78], [r * 0.85, -r * 0.78], [r * 0.85, -r * 0.6], [-r * 0.8, -r * 0.6]]); fs(ctx, band, 2.4); break; }
    case 'cowboy': case 'ranger': { ctx.beginPath(); ctx.moveTo(-r * 1.55, -r * 0.7); ctx.quadraticCurveTo(0, -r * 0.3, r * 1.6, -r * 0.75); ctx.quadraticCurveTo(r * 0.2, -r * 0.42, -r * 1.55, -r * 0.7); fs(ctx, c2); ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.6); ctx.quadraticCurveTo(-r * 0.85, -r * 1.55, -r * 0.2, -r * 1.35); ctx.quadraticCurveTo(r * 0.1, -r * 1.2, r * 0.4, -r * 1.4); ctx.quadraticCurveTo(r * 0.95, -r * 1.55, r * 0.9, -r * 0.62); ctx.closePath(); fs(ctx, c); break; }
    case 'crown': { path(ctx, [[-r * 0.75, -r * 0.6], [-r * 0.85, -r * 1.45], [-r * 0.4, -r * 1.05], [0, -r * 1.6], [r * 0.45, -r * 1.05], [r * 0.95, -r * 1.45], [r * 0.85, -r * 0.6]]); fs(ctx, o.hatColor || '#e8c34a'); for (const gx of [-r * 0.4, 0, r * 0.45]) ell(ctx, gx, -r * 0.78, 5, 5, 0, '#c4371f', 2); break; }
    case 'tiara': { path(ctx, [[-r * 0.7, -r * 0.7], [-r * 0.3, -r * 0.95], [0, -r * 1.25], [r * 0.35, -r * 0.95], [r * 0.75, -r * 0.7]]); fs(ctx, '#e8c34a', 3); ell(ctx, 0, -r * 1.0, 5, 5, 0, '#4a8ad8', 2); break; }
    case 'army': case 'helmet': { dome(r * 1.05, -r * 1.7, -r * 0.35); path(ctx, [[-r * 1.1, -r * 0.42], [r * 1.2, -r * 0.42], [r * 1.25, -r * 0.3], [-r * 1.15, -r * 0.3]]); fs(ctx, c2, 3); break; }
    case 'roman': case 'gladhelm': { const cr = o.crest || '#c4371f'; ctx.beginPath(); ctx.ellipse(4, -r * 1.12, r * 0.78, r * 0.36, 0, Math.PI, TAU); ctx.closePath(); fs(ctx, cr); for (let i = -5; i <= 5; i++) line(ctx, [[4 + i * r * 0.12, -r * 1.14], [4 + i * r * 0.13, -r * (1.14 + 0.28 * Math.cos(i / 6.5))]], 2, shade(cr, -0.35)); dome(r * 1.02, -r * 1.6, -r * 0.4); path(ctx, [[-r * 1.0, -r * 0.45], [-r * 0.85, r * 0.25], [-r * 0.6, r * 0.2], [-r * 0.65, -r * 0.4]]); fs(ctx, c); break; }
    case 'greek': case 'greekhelm': { ctx.beginPath(); ctx.moveTo(-r * 1.0, r * 0.3); ctx.lineTo(-r * 1.05, -r * 0.6); ctx.bezierCurveTo(-r * 1.0, -r * 1.45, r * 1.15, -r * 1.45, r * 1.08, -r * 0.6); ctx.lineTo(r * 1.0, -r * 0.18); ctx.lineTo(r * 0.45, -r * 0.18); ctx.lineTo(r * 0.3, -r * 0.6); ctx.lineTo(-r * 0.4, -r * 0.6); ctx.lineTo(-r * 0.5, r * 0.3); ctx.closePath(); fs(ctx, o.hatColor || '#c08a3a'); ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 1.15); ctx.quadraticCurveTo(-r * 0.2, -r * 2.05, r * 0.95, -r * 1.25); ctx.quadraticCurveTo(r * 0.1, -r * 1.55, -r * 0.9, -r * 1.15); fs(ctx, o.crest || '#c4371f'); break; }
    case 'knight': case 'knighthelm': { ctx.beginPath(); ctx.ellipse(4, -r * 0.1, r * 1.08, r * 1.12, 0, 0, TAU); fs(ctx, o.hatColor || '#a8aeb4'); for (let i = 0; i < 4; i++) line(ctx, [[r * 0.05, -r * 0.25 + i * 9], [r * 0.95, -r * 0.25 + i * 9]], 3); if (o.plume !== false) { ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.quadraticCurveTo(-r * 0.6, -r * 1.8, -r * 0.9, -r * 1.3); fs(ctx, o.crest || '#c4371f', 3); } break; }
    case 'samurai': { dome(r * 1.05, -r * 1.6, -r * 0.45); path(ctx, [[-r * 1.25, -r * 0.5], [r * 1.35, -r * 0.5], [r * 1.5, -r * 0.2], [-r * 1.4, -r * 0.2]]); fs(ctx, c2); path(ctx, [[-r * 0.3, -r * 1.2], [-r * 0.9, -r * 1.85], [-r * 0.1, -r * 1.3], [r * 0.3, -r * 1.3], [r * 1.0, -r * 1.85], [r * 0.4, -r * 1.2]]); fs(ctx, '#e8c34a', 2.6); break; }
    case 'viking': { dome(r * 1.02, -r * 1.6, -r * 0.4); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * r * 0.8 + 4, -r * 0.8); ctx.quadraticCurveTo(sx * r * 1.6 + 4, -r * 1.0, sx * r * 1.45 + 4, -r * 1.75); ctx.quadraticCurveTo(sx * r * 1.25 + 4, -r * 1.2, sx * r * 0.7 + 4, -r * 1.05); fs(ctx, '#f0e6d0', 3); } line(ctx, [[4, -r * 1.42], [4, -r * 0.4]], 4, c2); break; }
    case 'spike': case 'pickelhaube': { dome(r * 1.0, -r * 1.55, -r * 0.42); path(ctx, [[-6, -r * 1.12], [4, -r * 1.75], [14, -r * 1.12]]); fs(ctx, '#e8c34a', 2.6); path(ctx, [[r * 0.3, -r * 0.45], [r * 1.3, -r * 0.38], [r * 1.0, -r * 0.28], [r * 0.2, -r * 0.34]]); fs(ctx, INK, 2); break; }
    case 'pirate': { ctx.beginPath(); ctx.moveTo(-r * 1.45, -r * 0.55); ctx.quadraticCurveTo(-r * 0.9, -r * 1.75, 4, -r * 1.35); ctx.quadraticCurveTo(r * 0.95, -r * 1.75, r * 1.5, -r * 0.55); ctx.quadraticCurveTo(4, -r * 0.85, -r * 1.45, -r * 0.55); fs(ctx, o.hatColor || '#26221e'); line(ctx, [[-r * 1.2, -r * 0.68], [r * 1.25, -r * 0.68]], 4, '#e8c34a'); ell(ctx, 4, -r * 1.05, 9, 9, 0, '#f4f0e6', 2.4); if (o.plume !== false) { ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 1.25); ctx.bezierCurveTo(-r * 0.9, -r * 2.2, r * 0.6, -r * 2.4, r * 1.3, -r * 1.7); ctx.quadraticCurveTo(r * 0.2, -r * 1.75, -r * 0.3, -r * 1.25); fs(ctx, o.crest || '#f4f0e6', 3); } break; }
    case 'chef': { path(ctx, [[-r * 0.75, -r * 0.55], [-r * 0.78, -r * 1.0], [r * 0.88, -r * 1.0], [r * 0.85, -r * 0.55]]); fs(ctx, '#ffffff'); for (const [px, py, pr] of [[-r * 0.45, -r * 1.25, r * 0.42], [r * 0.1, -r * 1.42, r * 0.5], [r * 0.6, -r * 1.22, r * 0.4]]) ell(ctx, px, py, pr, pr, 0, '#ffffff', 3.4); break; }
    case 'hardhat': { dome(r * 1.02, -r * 1.65, -r * 0.42); path(ctx, [[-r * 1.15, -r * 0.48], [r * 1.35, -r * 0.48], [r * 1.35, -r * 0.34], [-r * 1.15, -r * 0.34]]); fs(ctx, o.hatColor || '#f2c230', 3); line(ctx, [[4, -r * 1.25], [4, -r * 0.48]], 4, shade(o.hatColor || '#f2c230', -0.2)); break; }
    case 'beanie': { dome(r * 1.0, -r * 1.65, -r * 0.42); path(ctx, [[-r * 1.02, -r * 0.62], [r * 1.08, -r * 0.62], [r * 1.08, -r * 0.38], [-r * 1.02, -r * 0.38]]); fs(ctx, c2, 3); break; }
    case 'santa': { ctx.beginPath(); ctx.moveTo(-r * 0.95, -r * 0.5); ctx.quadraticCurveTo(-r * 0.4, -r * 1.9, r * 1.2, -r * 1.2); ctx.quadraticCurveTo(r * 0.9, -r * 0.9, r * 1.0, -r * 0.5); ctx.closePath(); fs(ctx, o.hatColor || '#d0281c'); path(ctx, [[-r * 1.02, -r * 0.66], [r * 1.08, -r * 0.66], [r * 1.08, -r * 0.36], [-r * 1.02, -r * 0.36]]); fs(ctx, '#ffffff', 3); ell(ctx, r * 1.22, -r * 1.18, 9, 9, 0, '#ffffff', 3); break; }
    case 'turban': { ctx.beginPath(); ctx.ellipse(4, -r * 0.85, r * 1.12, r * 0.62, 0, 0, TAU); fs(ctx, o.hatColor || '#f4efe4'); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(4, -r * 0.85 + i * 6 - 6, r * 1.0, r * 0.4, -0.25 + i * 0.2, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 2.4; ctx.strokeStyle = shade(o.hatColor || '#f4efe4', -0.35); ctx.stroke(); } ell(ctx, r * 0.15, -r * 1.0, 7, 7, 0, '#c4371f', 2); if (o.crest) { /* a tulip worn on the turban (o.crest = its colour) */ const bx = r * 0.3, by = -r * 1.72, q = r * 0.34; line(ctx, [[r * 0.15, -r * 1.02], [bx, by + q * 0.55]], 3.4, '#2a8a4a'); ctx.beginPath(); ctx.moveTo(bx - q * 0.6, by - q * 0.5); ctx.lineTo(bx - q * 0.3, by - q * 0.1); ctx.lineTo(bx, by - q * 0.75); ctx.lineTo(bx + q * 0.3, by - q * 0.1); ctx.lineTo(bx + q * 0.6, by - q * 0.5); ctx.quadraticCurveTo(bx + q * 0.68, by + q * 0.55, bx, by + q * 0.6); ctx.quadraticCurveTo(bx - q * 0.68, by + q * 0.55, bx - q * 0.6, by - q * 0.5); fs(ctx, o.crest, 2.4); } break; }
    case 'fez': { path(ctx, [[-r * 0.55, -r * 0.6], [-r * 0.45, -r * 1.35], [r * 0.55, -r * 1.35], [r * 0.65, -r * 0.6]]); fs(ctx, o.hatColor || '#c4371f'); line(ctx, [[r * 0.05, -r * 1.35], [-r * 0.45, -r * 0.95]], 3, INK); break; }
    case 'wreath': { for (let i = 0; i < 11; i++) { const a = Math.PI * (1.05 + i * 0.09); ctx.save(); ctx.translate(Math.cos(a) * r * 0.98 + 4, Math.sin(a) * r * 0.98); ctx.rotate(a + 1.2); ell(ctx, 0, 0, 10, 4.5, 0, o.hatColor || '#5a8a3a', 2); ctx.restore(); } break; }
    case 'headband': case 'bandana': { path(ctx, [[-r * 1.02, -r * 0.6], [r * 1.05, -r * 0.6], [r * 1.05, -r * 0.4], [-r * 1.02, -r * 0.4]]); fs(ctx, o.hatColor || '#c4371f', 3); path(ctx, [[-r * 1.0, -r * 0.5], [-r * 1.45, -r * 0.3], [-r * 1.35, -r * 0.65]]); fs(ctx, o.hatColor || '#c4371f', 2.6); break; }
    case 'beret': { ctx.beginPath(); ctx.ellipse(-4, -r * 0.82, r * 1.05, r * 0.42, -0.18, 0, TAU); fs(ctx, o.hatColor || '#2a2a34'); break; }
    case 'kepi': { path(ctx, [[-r * 0.8, -r * 0.5], [-r * 0.7, -r * 1.35], [r * 0.8, -r * 1.25], [r * 0.95, -r * 0.5]]); fs(ctx, c); path(ctx, [[r * 0.2, -r * 0.52], [r * 1.25, -r * 0.48], [r * 1.0, -r * 0.34], [r * 0.1, -r * 0.4]]); fs(ctx, INK, 2); break; }
    case 'ushanka': case 'furcap': { dome(r * 1.05, -r * 1.65, -r * 0.45); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.95 + 4, -r * 0.1, r * 0.3, r * 0.55, 0, 0, TAU); fs(ctx, '#8a6a4a', 3); } path(ctx, [[-r * 1.05, -r * 0.62], [r * 1.12, -r * 0.62], [r * 1.12, -r * 0.36], [-r * 1.05, -r * 0.36]]); fs(ctx, '#8a6a4a', 3); break; }
    case 'conical': { path(ctx, [[-r * 1.6, -r * 0.45], [4, -r * 1.7], [r * 1.7, -r * 0.45]]); fs(ctx, o.hatColor || '#d8b46a'); break; }
    case 'sombrero': { ctx.beginPath(); ctx.ellipse(4, -r * 0.55, r * 2.0, r * 0.35, 0, 0, TAU); fs(ctx, c2); dome(r * 0.65, -r * 1.95, -r * 0.6); break; }
    case 'scholar': { path(ctx, [[-r * 0.85, -r * 0.6], [-r * 0.85, -r * 1.15], [r * 0.95, -r * 1.15], [r * 0.95, -r * 0.6]]); fs(ctx, o.hatColor || '#26221e'); for (const sx of [-1, 1]) { path(ctx, [[sx * r * 0.9 + 4, -r * 1.0], [sx * r * 1.6 + 4, -r * 1.1], [sx * r * 1.6 + 4, -r * 0.95], [sx * r * 0.9 + 4, -r * 0.85]]); fs(ctx, o.hatColor || '#26221e', 2.4); } break; }
    case 'grad': { path(ctx, [[-r * 1.3, -r * 1.05], [4, -r * 1.35], [r * 1.35, -r * 1.05], [4, -r * 0.78]]); fs(ctx, '#1b1612'); dome(r * 0.75, -r * 1.25, -r * 0.6); line(ctx, [[4, -r * 1.06], [r * 1.0, -r * 0.7]], 2.4, '#e8c34a'); break; }
    case 'pith': { brim(r * 1.35, -r * 0.5, 9); dome(r * 0.95, -r * 1.7, -r * 0.5); break; }
    case 'nurse': { path(ctx, [[-r * 0.7, -r * 0.62], [-r * 0.6, -r * 1.05], [r * 0.7, -r * 1.05], [r * 0.8, -r * 0.62]]); fs(ctx, '#ffffff', 3); path(ctx, [[-2, -r * 0.92], [10, -r * 0.92], [10, -r * 0.72], [-2, -r * 0.72]]); fs(ctx, '#d0281c', 0); break; }
    case 'party': { path(ctx, [[-r * 0.55, -r * 0.75], [4, -r * 1.9], [r * 0.65, -r * 0.75]]); fs(ctx, o.hatColor || '#4a8ad8'); ell(ctx, 4, -r * 1.92, 7, 7, 0, '#f2c230', 2.4); break; }
    case 'hood': break;
    default: { dome(r * 1.0, -r * 1.55, -r * 0.45); }
  }
}
const HAT_COLORS = { police: '#1f3a7a', captain: '#f4f4f0', cap: '#c4371f', tophat: '#26221e', bowler: '#2a2420', fedora: '#5a4a3a', cowboy: '#9a6a3a', ranger: '#8a7a4a', army: '#5e6a44', roman: '#c0a050', samurai: '#2a2a34', viking: '#8a8a90', spike: '#26221e', beanie: '#4a8ad8', kepi: '#2a3a6a', sombrero: '#d8b46a', pith: '#e8dcc0', knight: '#a8aeb4' };

// the channel's host (from the logo): messy dark hair, round glasses, deadpan lids, red jacket over a white tee
export const HOST = { outfit: 'jacket', coat: '#a8281c', shirt: '#eeeae0', hair: 'messy', hairColor: '#2e1c16', glasses: 'round', emotion: 'deadpan' };
export const WARDROBE = { hats: ['police', 'captain', 'cap', 'tophat', 'bowler', 'fedora', 'cowboy', 'crown', 'tiara', 'army', 'roman', 'greek', 'knight', 'samurai', 'viking', 'spike', 'pirate', 'chef', 'hardhat', 'beanie', 'santa', 'turban', 'fez', 'wreath', 'headband', 'beret', 'kepi', 'ushanka', 'conical', 'sombrero', 'scholar', 'grad', 'pith', 'nurse', 'party', 'hood'],
  hair: ['messy', 'short', 'side', 'buzz', 'long', 'bun', 'ponytail', 'curly', 'wild', 'spiky', 'mohawk', 'topknot', 'bald'],
  outfits: ['tee', 'jacket', 'suit', 'uniform', 'armor', 'toga', 'robe', 'tunic', 'dress', 'coat', 'labcoat', 'vest', 'apron'],
  emotions: Object.keys(EMO) };
