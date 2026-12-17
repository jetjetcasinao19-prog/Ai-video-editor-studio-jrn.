// Characters for "The Origin of Things" (2.5D STICKMAN CARTOON). The host is traced from the channel logo.
// drawPerson(c, who, o): who is a preset name (host, rider, envoy, noble, noble2, king, woman) or your own
// outfit: { jacket, inner, leg, shoe, belt, robe, trim, heel, cape, dress, plump, hat, hair, wig, bob,
//   beard, bigBeard, mustache, glasses, blush, skin }
//   hat:  helmet | pickel | brodie | m1 | turban | santa | tophat | bowler | cap | beret | crown | hood | none
//   hair: a colour (short hair under/without a hat); wig / bob: a colour; beard / bigBeard: a colour
//   headband / bow: a colour; earrings: true (gold) or a colour — they swing a little as the person moves
// o: { expr: deadpan|smug|happy|smile|grin|angry|shock|closed, arm: hang|point|scroll|up|hips|chin|shrug|bow|reins|wave|hold|paint,
//   talk 0..1, blink, look:[x,y], walk, lean, tilt, t, hold: (c) => {...} drawing in the front hand }
export const INK = '#17110f';
export const C = { skin: '#f8efe4', hair: '#3a2723', hairHi: '#54382f', jacket: '#8e2a30', jacketSh: '#6e1f27', shirt: '#e4dad0', parch: '#e3bd85', parchSh: '#c29660' };
export const CW = 768, CH = 1152, FEET = 1110;
const TAU = Math.PI * 2;
const path = (c, pts, close = true, bulge = 0) => {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  const n = close ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    if (bulge) c.quadraticCurveTo((a[0] + b[0]) / 2 - (b[1] - a[1]) * bulge, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bulge, b[0], b[1]);
    else c.lineTo(b[0], b[1]);
  }
  if (close) c.closePath();
};
// INKK scales every ink line, so outlines keep the same thickness on screen near and far (world.js sets it per character)
let INKK = 1; export const setInk = k => { INKK = k; };
export const INKBOLD = 1.12;   // Dec 2026: slightly bolder outlines everywhere (the reference channels' look)
const paint = (c, fill, w = 9) => { if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.lineWidth = w * INKK * INKBOLD; c.strokeStyle = INK; c.stroke(); } };
const limb = (c, a, m, b, col, w, o = 7) => {
  for (const [lw, st] of col === INK ? [[w * INKK, INK]] : [[w + o * 2 * INKK, INK], [w, col]]) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.lineWidth = lw; c.strokeStyle = st; c.stroke(); }
};
const circle = (c, x, y, r, fill, w) => { c.beginPath(); c.arc(x, y, r, 0, TAU); paint(c, fill, w); };
const poly = (c, pts, fill, w, b = 0) => { path(c, pts, true, b); paint(c, fill, w); };

// ---- mascot hair, traced from the logo (grid coordinates, converted to head space) ----
const G = (x, y) => [180 + x / 1.8 - 599, 50 + y / 1.8 - 414];
const TOP = [[1110,345],[1160,185],[1000,215],[860,195],[770,215],[815,40],[640,145],[500,195],[385,235],[355,320],[250,450],[125,528]];
const BACK = [[250,580],[210,700],[230,805],[305,730],[310,830],[390,930],[470,945],[540,1062],[650,990],[900,900],[1085,790],[1165,660],[1170,620],[1225,615],[1165,545],[1285,485],[1185,420],...TOP].map(p => G(...p));
const BANGS = [[250,580],[305,640],[400,700],[440,815],[548,868],[522,780],[520,700],[550,545],[580,632],[610,560],[665,485],[697,412],[770,478],[822,525],[862,590],[880,530],[912,405],[965,462],[1040,520],[1082,590],[1108,690],[1125,600],[1170,620],[1225,615],[1165,545],[1285,485],[1185,420],...TOP].map(p => G(...p));

// ---- faces ----
// ---- expressions ----
// eye: lid | lidAngry | lidLow | dot | wide | sad | shut | arc | heart | star | spiral | squint | x | narrow | up
//      (a pair [left, right] for one-sided faces); brow: tilt (+ = angry), 'odd' = one up one down, browUp: lift;
// mouth: flat | smirk | smile | open | teeth | frown | wobble | O | o | grit | side | laugh | cry | tongue | kiss;
// fx: tears stream sweat blush vein question zzz bags red pale sparkle hearts steam
export const EXPR = {
  deadpan: { eye: 'lid', mouth: 'flat' },
  smug: { eye: 'lid', brow: .1, mouth: 'smirk' },
  happy: { eye: 'arc', brow: -.05, mouth: 'open' },
  smile: { eye: 'dot', mouth: 'smile' },
  grin: { eye: 'dot', brow: -.05, mouth: 'teeth' },
  laugh: { eye: 'squint', brow: -.12, browUp: 8, mouth: 'laugh', fx: ['tears'] },
  proud: { eye: 'shut', brow: -.1, browUp: 6, mouth: 'smirk', fx: ['sparkle'] },
  angry: { eye: 'lidAngry', brow: .34, mouth: 'frown' },
  furious: { eye: 'lidAngry', brow: .5, mouth: 'grit', fx: ['vein', 'red', 'steam'] },
  determined: { eye: 'lidAngry', brow: .22, mouth: 'smirk' },
  shock: { eye: 'wide', brow: -.1, browUp: 22, mouth: 'O' },
  surprised: { eye: 'wide', browUp: 18, mouth: 'o' },
  scared: { eye: 'wide', brow: -.3, browUp: 12, mouth: 'wobble', fx: ['sweat', 'pale'] },
  worried: { eye: 'dot', brow: -.3, browUp: 6, mouth: 'wobble', fx: ['sweat'] },
  nervous: { eye: 'dot', brow: -.25, mouth: 'grit', fx: ['sweat'] },
  sad: { eye: 'sad', brow: -.32, browUp: 4, mouth: 'frown' },
  cry: { eye: 'shut', brow: -.36, browUp: 6, mouth: 'cry', fx: ['stream'] },
  confused: { eye: ['dot', 'wide'], brow: 'odd', mouth: 'side', fx: ['question'] },
  think: { eye: 'up', brow: 'odd', mouth: 'side' },
  suspicious: { eye: 'narrow', brow: .16, mouth: 'side' },
  tired: { eye: 'lidLow', brow: -.12, mouth: 'flat', fx: ['bags'] },
  sleepy: { eye: 'shut', mouth: 'o', fx: ['zzz'] },
  love: { eye: 'heart', brow: -.1, mouth: 'smile', fx: ['blush', 'hearts'] },
  starstruck: { eye: 'star', browUp: 14, mouth: 'open', fx: ['sparkle'] },
  wink: { eye: ['dot', 'arc'], brow: 'odd', mouth: 'smirk' },
  kiss: { eye: 'shut', brow: -.1, mouth: 'kiss', fx: ['blush', 'hearts'] },
  disgust: { eye: 'squint', brow: .2, mouth: 'tongue' },
  dizzy: { eye: 'spiral', mouth: 'wobble' },
  dead: { eye: 'x', mouth: 'flat' },
  embarrassed: { eye: 'arc', brow: -.25, mouth: 'wobble', fx: ['blush', 'sweat'] },
  closed: { eye: 'shut', noBrows: true, mouth: 'flat' },
  // round 2 (Dec 2026): bigger cartoon reactions, built from the same eyes, mouths and effects
  excited: { eye: 'wide', brow: -.08, browUp: 16, mouth: 'laugh', fx: ['sparkle'] },
  hyped: { eye: 'star', brow: -.1, browUp: 18, mouth: 'laugh', fx: ['sparkle'] },
  amazed: { eye: 'star', browUp: 20, mouth: 'O' },
  gasp: { eye: 'wide', brow: -.15, browUp: 26, mouth: 'O', fx: ['sweat'] },
  panic: { eye: 'wide', brow: -.38, browUp: 20, mouth: 'wobble', fx: ['sweat', 'pale'] },
  mischief: { eye: 'narrow', brow: .22, mouth: 'smirk' },
  cheeky: { eye: ['dot', 'arc'], brow: 'odd', mouth: 'tongue' },
  triumphant: { eye: 'shut', brow: -.12, browUp: 10, mouth: 'laugh', fx: ['sparkle'] },
  grumpy: { eye: 'lidLow', brow: .3, mouth: 'frown' },
  sheepish: { eye: 'arc', brow: -.22, mouth: 'side', fx: ['blush'] },
};
const OPEN = new Set(['lid', 'lidAngry', 'lidLow', 'dot', 'wide', 'sad', 'narrow', 'up']);
const spec = e => EXPR[e] || EXPR.deadpan;
const clamp1 = x => Math.max(-1, Math.min(1, x));
function heart(c, x, y, r, col = '#e0304a') { c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .45); c.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .2, x, y + r * .9); paint(c, col, 7); }
function star(c, x, y, r, col = '#ffd23a') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); paint(c, col, 6); }
const glint = (c, x, y, r) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .38, y - r * .4, Math.max(3, r * .34), 0, TAU); c.fill(); };   // a shine in the pupil: the eyes look alive
function eye(c, x, y, o, side) {
  const sp = spec(o.expr); let kind = Array.isArray(sp.eye) ? sp.eye[side < 0 ? 0 : 1] : sp.eye;
  const g = o.glasses, R = g ? (side < 0 ? 80 : 73) : 40, pr = g ? 13 : 14;
  const [lx, ly] = o.look || [0, 0];
  if (g) circle(c, x, y, R, null, 9);
  if (o.blink > .5 && OPEN.has(kind)) kind = 'shut';
  const lid = (tilt, dy, pupilY, pupilX = 18) => { const w = g ? R + 3 : 38; c.save(); c.translate(x, y); c.rotate(tilt); circle(c, pupilX + lx * 16, pupilY + ly * 7, pr, INK, 0); glint(c, pupilX + lx * 16, pupilY + ly * 7, pr); c.beginPath(); c.moveTo(-w, dy); c.lineTo(w, dy); paint(c, null, 10); c.restore(); };
  switch (kind) {
    case 'shut': c.beginPath(); c.arc(x, y - 30, 42, Math.PI * .26, Math.PI * .74); paint(c, null, 11); return;
    case 'arc': c.beginPath(); c.arc(x, y + 26, 34, Math.PI * 1.18, Math.PI * 1.82); paint(c, null, 11); return;
    case 'lid': return lid(-.085, 0, g ? 17 : 13);
    case 'lidAngry': return lid(side * -.22, 0, g ? 17 : 13);
    case 'lidLow': return lid(side * .1, 8, g ? 22 : 18);
    case 'sad': circle(c, x + lx * 10, y + 8 + ly * 6, pr, INK, 0); glint(c, x + lx * 10, y + 8 + ly * 6, pr); c.save(); c.translate(x, y - 10); c.rotate(side * .32); c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); paint(c, null, 9); c.restore(); return;
    case 'wide': circle(c, x, y, g ? 32 : 36, '#fff', 8); circle(c, x + lx * 9, y + ly * 9, 9, INK, 0); glint(c, x + lx * 9, y + ly * 9, 9); return;
    case 'narrow': c.save(); c.translate(x, y); for (const dy of [-14, 14]) { c.beginPath(); c.moveTo(-34, dy); c.lineTo(34, dy * .6); paint(c, null, 9); } circle(c, 16 + lx * 6, 0, 10, INK, 0); c.restore(); return;
    case 'up': circle(c, x + 10 + lx * 8, y - 18, pr, INK, 0); glint(c, x + 10 + lx * 8, y - 18, pr); return;
    case 'heart': heart(c, x, y + 4, g ? 34 : 30); return;
    case 'star': star(c, x, y, g ? 40 : 36); return;
    case 'spiral': c.beginPath(); for (let a = 0; a < TAU * 2.6; a += .2) { const r = a * 3.4; c.lineTo(x + Math.cos(a + (o.t || 0) * 6) * r, y + Math.sin(a + (o.t || 0) * 6) * r); } paint(c, null, 7); return;
    case 'squint': c.beginPath(); c.moveTo(x - 26 * side, y - 22); c.lineTo(x + 22 * side, y); c.lineTo(x - 26 * side, y + 22); paint(c, null, 11); return;
    case 'x': for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x - 26, y - 26 * s); c.lineTo(x + 26, y + 26 * s); paint(c, null, 11); } return;
    default: circle(c, x + lx * 14, y + ly * 10 + 4, pr + 1, INK, 0); glint(c, x + lx * 14, y + ly * 10 + 4, pr + 1);
  }
}
const MOUTH_RED = '#5a1620';
function mouth(c, x, y, o) {
  const sp = spec(o.expr), talk = o.talk || 0; let kind = sp.mouth;
  const open = (w, h, up = 1) => { c.beginPath(); c.moveTo(x - w, y - 4 * up); c.quadraticCurveTo(x, y + 4 * up, x + w, y - 8 * up); c.quadraticCurveTo(x + w * .7, y + h * 1.35, x, y + h * 1.35); c.quadraticCurveTo(x - w * .7, y + h * 1.35, x - w, y - 4 * up); paint(c, MOUTH_RED, 9); };
  if (o.viseme && talk > .05) {
    const v = o.viseme, op = .5 + talk * .7, moodUp = ['smile', 'smirk', 'open', 'teeth', 'laugh'].includes(kind) ? 1 : ['frown', 'cry', 'wobble'].includes(kind) ? -1 : 0;
    c.beginPath();
    if (v === 'M') { c.moveTo(x - 30, y + 4 - moodUp * 6); c.quadraticCurveTo(x, y + 4 + moodUp * 10, x + 30, y + 4 - moodUp * 6); paint(c, null, 10); return; }
    if (v === 'O') { c.ellipse(x, y + 10, 22, 26 * op, 0, 0, TAU); paint(c, MOUTH_RED, 9); return; }
    if (v === 'U') { c.ellipse(x, y + 8, 13, 15 * op, 0, 0, TAU); paint(c, MOUTH_RED, 8); return; }
    if (v === 'F') { c.moveTo(x - 30, y + 2); c.lineTo(x + 30, y + 2); paint(c, null, 10); c.beginPath(); c.roundRect(x - 18, y - 6, 36, 12, 3); paint(c, '#fff', 5); return; }
    const w = v === 'E' ? 48 : v === 'A' ? 40 : 30, h = (v === 'A' ? 34 : v === 'E' ? 14 : 18) * op;
    open(w, h, moodUp >= 0 ? 1 : -1);
    if (v === 'E') { c.beginPath(); c.moveTo(x - w * .8, y); c.lineTo(x + w * .8, y - 3); c.lineTo(x + w * .7, y + 8); c.lineTo(x - w * .7, y + 10); paint(c, '#fff', 4); }
    return;
  }
  if (talk > .2 && ['flat', 'smirk', 'smile', 'side', 'frown', 'wobble', 'grit', 'kiss', 'o'].includes(kind)) kind = ['frown', 'wobble'].includes(kind) ? 'cryTalk' : 'talk';
  c.beginPath();
  switch (kind) {
    case 'talk': return open(32, 14 + talk * 30);
    case 'open': return open(46, 14 + talk * 30);
    case 'teeth': open(48, 22 + talk * 20); c.beginPath(); c.moveTo(x - 40, y + 2); c.quadraticCurveTo(x, y + 10, x + 40, y - 2); c.lineTo(x + 34, y + 14); c.quadraticCurveTo(x, y + 22, x - 34, y + 16); paint(c, '#fff', 5); return;
    case 'laugh': open(56, 34 + talk * 14); c.beginPath(); c.ellipse(x, y + 36, 22, 12, 0, Math.PI, TAU); paint(c, '#e06070', 0); return;
    case 'O': c.ellipse(x, y + 12, 24, 30 + talk * 8, 0, 0, TAU); paint(c, MOUTH_RED, 9); return;
    case 'o': c.ellipse(x, y + 6, 12, 14 + talk * 6, 0, 0, TAU); paint(c, MOUTH_RED, 8); return;
    case 'cry': case 'cryTalk': c.moveTo(x - 40, y + 26); c.quadraticCurveTo(x, y - 18, x + 40, y + 26); c.quadraticCurveTo(x, y + 14 + talk * 10, x - 40, y + 26); paint(c, MOUTH_RED, 9); return;
    case 'kiss': for (const dy of [-8, 8]) { c.beginPath(); c.ellipse(x, y + dy, 14, 9, 0, 0, TAU); paint(c, '#d04050', 7); } return;
    case 'grit': c.roundRect(x - 40, y - 8, 80, 30, 10); paint(c, '#fff', 8); for (const dx of [-14, 0, 14]) { c.beginPath(); c.moveTo(x + dx, y - 8); c.lineTo(x + dx, y + 22); paint(c, null, 4); } c.beginPath(); c.moveTo(x - 40, y + 7); c.lineTo(x + 40, y + 7); paint(c, null, 4); return;
    case 'tongue': c.moveTo(x - 36, y + 4); c.quadraticCurveTo(x - 12, y - 10, x + 2, y + 4); c.quadraticCurveTo(x + 18, y + 16, x + 36, y); paint(c, null, 10); c.beginPath(); c.ellipse(x + 4, y + 18, 14, 18, .3, 0, Math.PI); paint(c, '#e06070', 7); return;
    case 'smirk': c.moveTo(x - 34, y + 6); c.quadraticCurveTo(x + 12, y + 18, x + 40, y - 14); break;
    case 'smile': c.moveTo(x - 32, y - 4); c.quadraticCurveTo(x, y + 20, x + 32, y - 4); break;
    case 'frown': c.moveTo(x - 30, y + 10); c.quadraticCurveTo(x, y - 14, x + 30, y + 10); break;
    case 'wobble': c.moveTo(x - 36, y + 6); for (let i = 1; i <= 6; i++) c.lineTo(x - 36 + i * 12, y + 6 + (i % 2 ? -8 : 4)); break;
    case 'side': c.moveTo(x + 2, y + 10); c.lineTo(x + 40, y); break;
    default: c.moveTo(x - 38, y + 16); c.quadraticCurveTo(x - 4, y - 8, x + 30, y - 6);
  }
  paint(c, null, 10);
}
const brows = (c, L, R, y, o, host) => {
  const sp = spec(o.expr); if (sp.noBrows || (host && sp.brow === undefined && !sp.browUp)) return;
  const up = -(sp.browUp || 0);
  for (const [x, s] of [[L, -1], [R, 1]]) {
    const t = sp.brow === 'odd' ? (s < 0 ? -.2 : .15) : sp.brow || 0, lift = sp.brow === 'odd' && s < 0 ? -20 : 0;
    c.save(); c.translate(x, y + up + lift); c.rotate(-s * t); c.beginPath(); c.moveTo(-28, 3); c.quadraticCurveTo(0, -8, 28, 3); paint(c, null, 12); c.restore();
  }
};
// colour washes over the head (drawn before the features)
function faceTint(c, o) {
  const fx = spec(o.expr).fx || []; if (!fx.includes('red') && !fx.includes('pale')) return;
  c.save(); c.beginPath(); c.arc(0, 0, 179, 0, TAU); c.clip();
  const g = c.createLinearGradient(0, -180, 0, 180);
  if (fx.includes('red')) { g.addColorStop(0, 'rgba(220,40,40,.55)'); g.addColorStop(1, 'rgba(220,40,40,.05)'); }
  else { g.addColorStop(0, 'rgba(80,110,200,.45)'); g.addColorStop(.6, 'rgba(80,110,200,.08)'); g.addColorStop(1, 'rgba(80,110,200,0)'); }
  c.fillStyle = g; c.fillRect(-190, -190, 380, 380); c.restore();
}
// tears, sweat, blush, a vein, a question mark, Zs… (head space; eyes = [[x, y], [x, y]], m = mouth)
function faceFx(c, o, eyes, m) {
  const fx = spec(o.expr).fx || [], t = o.t || 0;
  const drop = (x, y, r, col) => { c.beginPath(); c.moveTo(x, y - r * 1.8); c.quadraticCurveTo(x + r, y - r * .2, x + r, y + r * .3); c.arc(x, y + r * .3, r, 0, Math.PI); c.quadraticCurveTo(x - r, y - r * .2, x, y - r * 1.8); paint(c, col, 6); };
  if (fx.includes('blush')) { c.fillStyle = 'rgba(230,70,90,.45)'; for (const [x] of eyes) { c.beginPath(); c.ellipse(x + (x < 40 ? -40 : 30), 50, 34, 17, 0, 0, TAU); c.fill(); } }
  if (fx.includes('bags')) for (const [x, y] of eyes) { c.beginPath(); c.arc(x, y + 10, 34, Math.PI * .2, Math.PI * .8); paint(c, null, 5); }
  if (fx.includes('tears')) for (const [x, y] of eyes) drop(x + (x < 40 ? -40 : 40), y + 16, 12, '#7ec8f0');
  if (fx.includes('stream')) for (const [x, y] of eyes) { const k = (t * 2.2) % 1; c.fillStyle = '#7ec8f0'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 12, y + 6, 24, 150, 12); c.fill(); c.stroke(); drop(x, y + 160 + k * 60, 11, '#7ec8f0'); }
  if (fx.includes('sweat')) { const k = (t * .8) % 1; drop(190, -60 + k * 50, 16, '#9ad8ff'); }
  if (fx.includes('vein')) { c.save(); c.translate(120, -130); for (const r of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { c.save(); c.rotate(r + .4); c.beginPath(); c.moveTo(6, 6); c.quadraticCurveTo(26, 8, 30, 28); paint(c, null, 0); c.lineWidth = 8; c.strokeStyle = '#d0202c'; c.stroke(); c.restore(); } c.restore(); }
  if (fx.includes('question')) { c.save(); c.translate(230, -230 + Math.sin(t * 4) * 8); c.font = '900 150px "Archivo Black", sans-serif'; c.textAlign = 'center'; c.lineWidth = 12; c.strokeStyle = INK; c.strokeText('?', 0, 0); c.fillStyle = '#ffd23a'; c.fillText('?', 0, 0); c.restore(); }
  if (fx.includes('zzz')) { c.save(); c.font = '900 70px "Archivo Black", sans-serif'; c.lineWidth = 9; c.strokeStyle = INK; c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; c.globalAlpha = 1 - k; c.save(); c.translate(180 + k * 90, -170 - k * 160); c.scale(.6 + k * .6, .6 + k * .6); c.strokeText('Z', 0, 0); c.fillText('Z', 0, 0); c.restore(); } c.restore(); }
  if (fx.includes('hearts')) for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; c.save(); c.globalAlpha = 1 - k; heart(c, -200 + i * 200 + Math.sin(k * 9) * 14, -230 - k * 160, 22 + k * 10); c.restore(); }
  if (fx.includes('sparkle')) for (let i = 0; i < 3; i++) { const k = (Math.sin(t * 5 + i * 2) + 1) / 2; c.save(); c.translate([-220, 230, 200][i], [-180, -120, 120][i]); c.scale(.4 + k * .6, .4 + k * .6); star(c, 0, 0, 34, '#fff6b0'); c.restore(); }
  if (fx.includes('steam')) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; c.save(); c.globalAlpha = (1 - k) * .9; c.beginPath(); c.arc(s * (190 + k * 60), -150 - k * 120, 22 + k * 30, 0, TAU); paint(c, '#f2f2f2', 6); c.restore(); }
}

// ---- hats / hair for the cast (head space, radius 184) ----
const HEADS = {
  helmetBack(c) { poly(c, [[-188,20],[-200,150],[-120,185],[-60,120],[60,120],[120,185],[200,150],[188,20]], '#6d6f78', 8, .04); },
  helmet(c) {
    c.beginPath(); c.moveTo(-196,-58); c.bezierCurveTo(-180,-190,-60,-210,0,-308); c.bezierCurveTo(60,-210,180,-190,196,-58); c.quadraticCurveTo(0,-104,-196,-58); paint(c, '#b9bcc6', 9);
    poly(c, [[-198,-60],[0,-108],[198,-60],[196,-26],[0,-72],[-196,-26]], '#d8a53a', 8);
    poly(c, [[-6,-300],[-30,-400],[20,-352],[70,-420],[44,-330],[8,-296]], '#b5232f', 8, .08);
    for (const x of [-120,-60,0,60,120]) circle(c, x, -74 + x * x * .0021, 8, '#8f6a22', 4);
  },
  bigBeard(c, col = '#f7f4ee') {
    c.beginPath(); c.moveTo(-178, 20); c.bezierCurveTo(-200, 230, -90, 360, 0, 372); c.bezierCurveTo(90, 360, 200, 230, 178, 20); c.bezierCurveTo(120, 90, 60, 60, 0, 70); c.bezierCurveTo(-60, 60, -120, 90, -178, 20); paint(c, col, 9);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 66); c.bezierCurveTo(s * 40, 40, s * 110, 50, s * 130, 96); c.bezierCurveTo(s * 90, 110, s * 40, 104, 0, 92); paint(c, col, 8); }
  },
  santa(c) {
    c.beginPath(); c.moveTo(-200, -64); c.bezierCurveTo(-190, -260, 40, -330, 190, -270); c.quadraticCurveTo(290, -230, 300, -120); c.quadraticCurveTo(250, -190, 180, -190); c.quadraticCurveTo(200, -120, 200, -64); c.closePath(); paint(c, '#c8202c', 9);
    c.beginPath(); c.roundRect(-222, -118, 444, 76, 38); paint(c, '#f7f4ee', 9); circle(c, 300, -110, 50, '#f7f4ee', 9);
  },
  tophat(c, col = '#1d1816') { c.beginPath(); c.ellipse(0, -118, 250, 46, 0, 0, TAU); paint(c, col, 9); poly(c, [[-140, -122], [-150, -470], [150, -470], [140, -122]], col, 9); poly(c, [[-142, -150], [142, -150], [141, -200], [-143, -200]], '#8e2a30', 7); },
  bowler(c, col = '#2a221e') { c.beginPath(); c.ellipse(0, -112, 236, 40, 0, 0, TAU); paint(c, col, 9); c.beginPath(); c.moveTo(-160, -116); c.bezierCurveTo(-160, -330, 160, -330, 160, -116); c.closePath(); paint(c, col, 9); },
  cap(c, col = '#4a5a6a') { c.beginPath(); c.moveTo(-200, -70); c.bezierCurveTo(-200, -250, 200, -250, 200, -70); c.closePath(); paint(c, col, 9); poly(c, [[60, -96], [300, -80], [290, -46], [60, -60]], col, 9); },
  pickel(c, col = '#2a2a2a') { c.beginPath(); c.moveTo(-205, -60); c.bezierCurveTo(-210, -290, 210, -290, 205, -60); c.closePath(); paint(c, col, 9); poly(c, [[-26, -238], [0, -350], [26, -238]], '#c9a24a', 8); poly(c, [[-230, -70], [230, -70], [215, -40], [-215, -40]], col, 8); circle(c, 0, -150, 26, '#c9a24a', 6); },   // German spiked helmet, 1914
  brodie(c, col = '#6a6a4a') { c.beginPath(); c.ellipse(0, -110, 290, 60, 0, 0, TAU); paint(c, col, 9); c.beginPath(); c.moveTo(-170, -110); c.bezierCurveTo(-170, -260, 170, -260, 170, -110); c.closePath(); paint(c, col, 9); },   // British steel helmet
  m1(c, col = '#4f5a3a') { c.beginPath(); c.moveTo(-215, -50); c.bezierCurveTo(-225, -300, 225, -300, 215, -50); c.closePath(); paint(c, col, 9); c.beginPath(); c.ellipse(0, -55, 245, 34, 0, 0, TAU); paint(c, col, 8); c.strokeStyle = 'rgba(23,17,15,.35)'; c.lineWidth = 5; for (let x = -150; x <= 150; x += 60) { c.beginPath(); c.moveTo(x, -230); c.lineTo(x * 1.2, -70); c.stroke(); } },   // the WWII M1 helmet with its net
  beret(c, col = '#2a2a3a') { c.beginPath(); c.ellipse(-20, -170, 230, 90, -.12, 0, TAU); paint(c, col, 9); circle(c, -20, -262, 16, col, 6); },
  crown(c) { poly(c, [[-170, -110], [-190, -300], [-90, -200], [0, -320], [90, -200], [190, -300], [170, -110]], '#e2b64a', 9); for (const x of [-100, 0, 100]) circle(c, x, -150, 18, '#b5232f', 6); },
  pilgrim(c, col = '#1d1816') { c.beginPath(); c.ellipse(0, -116, 260, 44, 0, 0, TAU); paint(c, col, 9); poly(c, [[-150, -120], [-120, -420], [120, -420], [150, -120]], col, 9); poly(c, [[-146, -150], [146, -150], [143, -205], [-143, -205]], '#3a3330', 6); c.beginPath(); c.roundRect(-40, -210, 80, 66, 6); paint(c, '#d8b84a', 7); c.beginPath(); c.roundRect(-20, -192, 40, 30, 4); paint(c, '#3a3330', 5); },
  dutch(c, col = '#1d1816') { c.beginPath(); c.ellipse(0, -112, 300, 60, -.05, 0, TAU); paint(c, col, 9); c.beginPath(); c.moveTo(-150, -120); c.bezierCurveTo(-160, -330, 160, -330, 150, -120); c.closePath(); paint(c, col, 9); },
  bonnet(c, col = '#f4f0e6') { c.beginPath(); c.arc(0, -20, 214, Math.PI * .92, Math.PI * 2.08); paint(c, col, 9); c.beginPath(); c.arc(0, -20, 192, Math.PI * 1.02, Math.PI * 1.98); paint(c, null, 5); },
  sultan(c) { c.beginPath(); c.ellipse(0, -250, 240, 150, 0, 0, TAU); paint(c, '#f6f0e2', 9); for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(-226 + k * 30, -210 - k * 40); c.quadraticCurveTo(0, -250 - k * 60, 226 - k * 40, -220 - k * 40); paint(c, null, 6); } poly(c, [[0, -370], [-40, -540], [14, -490], [60, -570], [36, -370]], '#c8202c', 8, .1); circle(c, 0, -360, 36, '#e2b64a', 8); circle(c, 0, -360, 15, '#1f7a6d', 5); },
  goggles(c) { c.beginPath(); c.moveTo(-190, -90); c.lineTo(190, -90); c.lineWidth = 26; c.strokeStyle = INK; c.stroke(); for (const x of [-60, 70]) { circle(c, x, -96, 54, '#9ad0e8', 9); circle(c, x - 14, -110, 12, '#fff', 0); } },
  hood(c, col = '#7a3b22') { c.beginPath(); c.arc(0, -70, 214, Math.PI * .95, Math.PI * 2.05); paint(c, col, 9); },
  hair(c, col) { c.beginPath(); c.moveTo(-190, -40); c.bezierCurveTo(-210, -230, 210, -230, 190, -40); c.bezierCurveTo(120, -130, -40, -150, -190, -40); paint(c, col, 9); },
  beard(c, col = '#2b1b17') { c.beginPath(); c.moveTo(-110,96); c.bezierCurveTo(-90,240,90,240,110,96); c.bezierCurveTo(60,150,-60,150,-110,96); paint(c, col, 9);
    c.beginPath(); c.moveTo(0,70); c.bezierCurveTo(-40,56,-80,80,-96,112); c.bezierCurveTo(-60,104,-30,104,0,88); c.bezierCurveTo(30,104,60,104,96,112); c.bezierCurveTo(80,80,40,56,0,70); paint(c, col, 7); },
  turban(c) {
    c.beginPath(); c.moveTo(-200,-66); c.bezierCurveTo(-230,-300,230,-300,200,-66); c.quadraticCurveTo(0,-128,-200,-66); paint(c, '#f1e7d2', 9);
    for (const k of [0,1,2]) { c.beginPath(); c.moveTo(-190 + k * 26, -110 - k * 40); c.quadraticCurveTo(0, -130 - k * 62, 190 - k * 40, -130 - k * 30); paint(c, null, 6); }
    poly(c, [[0,-170],[-34,-300],[10,-262],[46,-318],[30,-176]], '#1f7a6d', 8, .1); circle(c, 0, -162, 30, '#d8a53a', 8); circle(c, 0, -162, 12, '#b5232f', 5);
  },
  wigBack(c, col = '#6b4428') { for (const [x, y, r] of [[-170,-60,86],[-205,40,80],[-195,140,78],[-160,230,66],[170,-60,86],[205,40,80],[195,140,78],[160,230,66],[-100,-150,90],[100,-150,90],[0,-175,100]]) circle(c, x, y, r, col, 9); for (const [x, y, r] of [[-180,0,70],[-190,100,66],[180,0,70],[190,100,66],[0,-160,100],[-90,-140,80],[90,-140,80]]) circle(c, x, y, r, col, 0); },
  wigFront(c, col = '#6b4428') { for (const [x, y, r] of [[-112,-150,62],[-44,-178,66],[34,-180,66],[108,-152,62],[156,-104,48],[-156,-104,48]]) circle(c, x, y, r, col, 8); for (const [x, y] of [[-112,-150],[-44,-178],[34,-180],[108,-152]]) { c.beginPath(); c.arc(x, y, 30, .4, 3.6); paint(c, null, 6); } },
  bobBack(c) { c.beginPath(); c.moveTo(-205,150); c.bezierCurveTo(-270,-90,-150,-230,0,-222); c.bezierCurveTo(150,-230,270,-90,205,150); c.quadraticCurveTo(150,185,110,140); c.lineTo(-110,140); c.quadraticCurveTo(-150,185,-205,150); paint(c, '#7a2f22', 9); },
  bobFront(c) { c.beginPath(); c.moveTo(-190,-20); c.bezierCurveTo(-190,-190,-60,-210,30,-200); c.bezierCurveTo(130,-190,190,-120,190,-20); c.bezierCurveTo(130,-70,70,-100,50,-140); c.bezierCurveTo(-10,-80,-100,-50,-190,-20); paint(c, '#7a2f22', 9); },
};

const OUTFITS = {
  host: { jacket: C.jacket, inner: C.shirt, leg: INK, shoe: '#2a1d1a' },
  rider: { jacket: '#1f7a6d', inner: '#e0a33c', leg: INK, shoe: '#7a3b22', belt: '#8e2a30', robe: 150 },
  envoy: { jacket: '#c8872e', inner: '#f1e7d2', leg: INK, shoe: '#7a3b22', belt: '#1f7a6d', robe: 210 },
  noble: { jacket: '#2f5d8a', inner: '#f1e7d2', leg: INK, shoe: '#4a2a1e', trim: '#e2b64a', robe: 110, heel: '#8e2a30' },
  noble2: { jacket: '#4f6b3a', inner: '#f1e7d2', leg: INK, shoe: '#4a2a1e', trim: '#e2b64a', robe: 110, heel: '#8e2a30' },
  santa: { jacket: '#c8202c', inner: '#c8202c', leg: INK, shoe: '#1d1816', fur: '#f7f4ee', plump: 40, belt: '#1d1816' },
  artist: { jacket: '#6a8ab8', inner: '#f1e7d2', leg: '#3a3a4a', shoe: '#4a2a1e', robe: 150 },
  scientist: { jacket: '#f4f4f0', inner: '#5a7ab0', leg: '#3a3a4a', shoe: '#2a1d1a', robe: 180, pockets: true },
  pilgrim: { jacket: '#2a2624', inner: '#2a2624', leg: '#2a2624', shoe: '#1d1816', belt: '#5a3a22', pilgrimCollar: true, robe: 130 },
  pilgrimWoman: { jacket: '#4a4458', inner: '#4a4458', leg: INK, shoe: '#1d1816', robe: 200, dress: true, apron: true, pilgrimCollar: true },
  dutch: { jacket: '#1f1c1a', inner: '#1f1c1a', leg: INK, shoe: '#1d1816', robe: 140, ruff: true },
  sultan: { jacket: '#b8262e', inner: '#e2b64a', leg: INK, shoe: '#e2b64a', robe: 230, trim: '#e2b64a', belt: '#1f7a6d' },
  suit: { jacket: '#2a3a5a', inner: '#f4f0e6', leg: '#1d2438', shoe: '#1d1816', tie: '#c8202c' },
  kid: { jacket: '#3a8ad8', inner: '#f4d04a', leg: '#2a4a8a', shoe: '#e8e8e8', small: true },
  king: { jacket: '#27357a', inner: '#fbf5ea', leg: INK, shoe: '#d0202c', trim: '#e2b64a', robe: 150, heel: '#9b111c', cape: true },
  woman: { jacket: '#c2455c', inner: '#f8d9c4', leg: INK, shoe: '#d0202c', robe: 170, heel: '#d0202c', dress: true },
};

export function shoe(c, x, y, dir, o) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  if (o.heel) {
    poly(c, [[-24,-16],[10,-22],[56,6],[54,20],[18,20],[-4,4],[-12,6]], o.shoe, 8, .03);
    poly(c, [[-24,-16],[-6,0],[-10,26],[-22,26]], o.heel, 7);
    c.beginPath(); c.moveTo(16,22); c.lineTo(54,22); c.lineWidth = 8; c.strokeStyle = o.heel; c.stroke();
  } else { c.beginPath(); c.ellipse(14, 10, 42, 22, 0, 0, TAU); paint(c, o.shoe, 8); }
  c.restore();
}

/** kind: host | rider | envoy | noble | noble2 | king | woman */
const PRESET = { host: { host: true }, rider: { hat: 'helmet', beard: '#2b1b17' }, envoy: { hat: 'turban', beard: '#2b1b17' }, noble: { wig: '#8a5a2e' }, noble2: { wig: '#c9b9a0' },
  king: { wig: '#2a1a16', mustache: true, blush: true, collar: true }, woman: { bob: '#7a2f22', blush: true },
  santa: { hat: 'santa', bigBeard: '#f7f4ee', blush: true }, artist: { hat: 'beret', mustache: true, hair: '#3a2a20' },
  scientist: { hair: '#7a5a3a', glasses: true }, pilgrim: { hat: 'pilgrim', beard: '#5a3a22' }, pilgrimWoman: { hat: 'bonnet', blush: true },
  dutch: { hat: 'dutch', beard: '#8a5a2e', mustache: true }, sultan: { hat: 'sultan', beard: '#1d1816', mustache: true }, suit: { hair: '#2a1c16' }, kid: { hair: '#6a3a1a', blush: true } };
// body poses: pose: stand | lean | slump | run | sit | cower | crouch | jump | fall | bow
// (or the parts by hand: rot (around the feet), squash (+ squash, − stretch), drop (bend the knees), tuck (lift the feet),
//  headY, tremble); turn: −1..1 turns the face, back: true shows the back of the head
// the host from the logo in the costume of an era (the channel's running joke): drawPerson(c, HOST_AS.pilgrim, o)
const HOST0 = { host: true, jacket: C.jacket, inner: C.shirt, leg: INK, shoe: '#2a1d1a' };
export const HOST_AS = {
  pilgrim: { ...HOST0, jacket: '#2a2624', inner: '#2a2624', hat: 'pilgrim', pilgrimCollar: true, belt: '#5a3a22', robe: 130 },
  dutch: { ...HOST0, jacket: '#1f1c1a', inner: '#1f1c1a', hat: 'dutch', ruff: true, robe: 140 },
  sultan: { ...HOST0, jacket: '#b8262e', inner: '#e2b64a', hat: 'sultan', trim: '#e2b64a', belt: '#1f7a6d', robe: 230, shoe: '#e2b64a' },
  santa: { ...HOST0, jacket: '#c8202c', inner: '#c8202c', hat: 'santa', fur: '#f7f4ee', belt: '#1d1816' },
  reporter: { ...HOST0, jacket: '#5a4a3a', hat: 'bowler', hatColor: '#3a2e24', tie: '#8e2a30' },
  scientist: { ...HOST0, jacket: '#f4f4f0', inner: '#5a7ab0', robe: 180, pockets: true, hat: 'goggles' },
  artist: { ...HOST0, jacket: '#6a8ab8', hat: 'beret', robe: 150 },
  king: { ...HOST0, jacket: '#27357a', hat: 'crown', cape: true, trim: '#e2b64a', robe: 150, collar: true },
  knight: { ...HOST0, jacket: '#9aa0aa', inner: '#c8ccd4', hat: 'helmet', belt: '#5a3a22' },
};
export const POSES = { stand: {}, lean: { rot: .12 }, slump: { rot: .07, headY: 34, drop: 24, arm: 'droop' }, run: { rot: .16, walk: 2.4, arm: 'run' },
  sit: { sit: true }, cower: { drop: 150, arm: 'cover', tremble: 1 }, crouch: { drop: 120 }, jump: { tuck: 130, arm: 'up' }, fall: { rot: 1.5 }, bow: { rot: .2, headY: 40, tilt: .25 } };
export function drawPerson(c, kind, o = {}) {
  const O = typeof kind === 'string' ? { ...OUTFITS[kind], ...PRESET[kind] } : { leg: INK, shoe: '#2a1d1a', inner: C.shirt, ...kind };
  o = { ...(POSES[o.pose] || {}), ...o, ...(o.pose && POSES[o.pose] && POSES[o.pose].arm && !o.armSet ? {} : {}) };
  if (o.pose && POSES[o.pose] && POSES[o.pose].arm && o.arm === undefined) o.arm = POSES[o.pose].arm;
  const t = o.t || 0, expr = o.expr || 'deadpan';
  // age 0..1: hair and beards go grey, wrinkles come in
  const grey = (col, a) => { if (!col || typeof col !== 'string' || !a) return col; const n = parseInt(col.slice(1), 16), m = v => Math.round(v + (205 - v) * Math.min(1, a * 1.1)); return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; };
  const age = o.age ?? O.age ?? 0;
  if (age) Object.assign(O, { hair: grey(O.hair, age), wig: grey(O.wig, age), bob: grey(O.bob, age), beard: grey(O.beard, age), bigBeard: O.bigBeard && grey(O.bigBeard, age), wrinkles: O.wrinkles || age > .55 });
  const HC = grey(C.hair, age);
  const skin = O.skin || C.skin;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const sq = o.squash || 0, drop = o.sit ? 120 : o.drop || 0;
  c.translate(384 + (o.tremble ? Math.sin(t * 61) * 5 * o.tremble : 0), FEET); c.rotate(o.rot || 0); c.scale((1 + sq) * (o.flipX ?? 1), 1 - sq); c.translate(-384, -FEET);
  if (O.small) { c.translate(384, FEET); c.scale(.78, .78); c.translate(-384, -FEET); }
  const bob = Math.sin(t * TAU * .9) * 5, cx = 384, hy = 374 + bob + (o.headY || 0), hx = cx + (o.lean || 0);
  const hip = 872, sh = 622 + bob;
  const headGear = (which) => {
    c.save(); c.translate(hx, hy); c.rotate(o.tilt || 0);
    if (o.turn) c.translate(o.turn * 30, 0);
    const sw = o.sway || 0;
    if (which === 'back') { c.translate(0, -150); c.rotate(-sw * .12); c.translate(sw * 14, 150);
      if (O.host) poly(c, BACK, HC, 10);
      if (O.hat === 'helmet') HEADS.helmetBack(c);
      if (O.wig) HEADS.wigBack(c, O.wig);
      if (O.bob) HEADS.bobBack(c);
    } else {
      if (!o.back) { if (O.bigBeard) HEADS.bigBeard(c, O.bigBeard); else if (O.beard) HEADS.beard(c, O.beard); }
      if (O.hair && !O.wig && !o.back) HEADS.hair(c, O.hair);
      if (O.wig) HEADS.wigFront(c, O.wig);
      if (O.bob) HEADS.bobFront(c);
      if (O.hat && O.hat !== 'none' && O.hat !== 'helmet') HEADS[O.hat](c, O.hatColor); else if (O.hat === 'helmet') HEADS.helmet(c);
      if (O.headband && !o.back) { c.beginPath(); c.moveTo(-186, -78); c.bezierCurveTo(-204, -214, 204, -214, 186, -78); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); c.lineWidth = 20; c.strokeStyle = O.headband; c.stroke(); }
      if (O.bow && !o.back) { c.save(); c.translate(118, -150); c.rotate(.35 + Math.sin(t * 5) * .04); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(k * 62, -34); c.lineTo(k * 62, 34); c.closePath(); paint(c, O.bow, 8); } c.beginPath(); c.arc(0, 0, 16, 0, TAU); paint(c, O.bow, 8); c.restore(); }
      if (O.earrings && !o.back) for (const k of [-1, 1]) { const sw2 = Math.sin(t * 4 + k) * 4; c.beginPath(); c.arc(k * 190 + sw2, 82, 12, 0, TAU); paint(c, O.earrings === true ? '#f2c230' : O.earrings, 6); }
      if (O.mustache && !o.back) { c.beginPath(); c.moveTo(-52,72); c.quadraticCurveTo(-20,56,0,70); c.quadraticCurveTo(20,56,52,72); paint(c, null, 9); }
    }
    c.restore();
  };
  // legs
  if (!o.noLegs) for (const s of [-1, 1]) {
    const hipP = [cx + s * 40, hip - 20 + drop];
    if (o.sit) {
      const knee = [cx + 150 + s * 18, hipP[1] + 10], foot = [cx + 170 + s * 18, FEET - 30];
      limb(c, hipP, [(hipP[0] + knee[0]) / 2, hipP[1] + 6], knee, O.leg, 16, 0); limb(c, knee, [knee[0] + 12, (knee[1] + foot[1]) / 2], foot, O.leg, 16, 0); shoe(c, foot[0], foot[1] + 4, 1, O); continue;
    }
    const step = o.walkPhase != null ? Math.sin(TAU * o.walkPhase + (s > 0 ? Math.PI : 0)) : o.walk ? Math.sin(t * TAU * o.walk + (s > 0 ? Math.PI : 0)) : 0, tuck = o.tuck || 0;
    const fx = cx + s * 66 + step * 50 + s * tuck * .2, fy = FEET - 30 - Math.max(0, step) * 26 - tuck;
    limb(c, hipP, [cx + s * (58 + drop * .75 + tuck * .55) + step * 30, 980 + drop * .3 - tuck * .55], [fx, fy], O.leg, 16, 0);
    shoe(c, fx, fy + 4, s, O);
  }
  c.save(); c.translate(0, drop);
  const csw = (o.sway || 0) * -70;
  if (O.cape) { c.beginPath(); c.moveTo(cx - 70, sh); c.bezierCurveTo(cx - 250, sh + 200, cx - 240 + csw, 1000, cx - 210 + csw, 1070); c.quadraticCurveTo(cx + csw, 1010, cx + 210 + csw, 1070); c.bezierCurveTo(cx + 240 + csw, 1000, cx + 250, sh + 200, cx + 70, sh); paint(c, '#9b1f2c', 9);
    c.beginPath(); c.moveTo(cx - 205, 1040); c.quadraticCurveTo(cx, 985, cx + 205, 1040); c.lineTo(cx + 210, 1070); c.quadraticCurveTo(cx, 1010, cx - 210, 1070); c.closePath(); paint(c, '#fbf5ea', 7); }
  headGear('back');
  // neck
  limb(c, [hx, hy + 170], [cx, sh - 30], [cx, sh + 20], skin, 18, 7);
  // arms
  const P0 = { hang: [[-150, 140, -122, 250], [150, 140, 122, 250]], point: [[-150, 140, -122, 250], [190, 40, 262, -66]],
    scroll: [[-150, 140, -122, 250], [190, 210, 196, 112]], up: [[-230, 40, -232, -130], [230, 40, 232, -130]], hips: [[-228, 100, -78, 190], [228, 100, 78, 190]],
    chin: [[-176, 160, 20, 190], [160, 190, 56, -38]], shrug: [[-190, 150, -250, 30], [190, 150, 250, 30]], bow: [[-200, -20, -250, -60], [120, 90, -40, -40]], reins: [[-60, 200, 130, 190], [120, 170, 170, 180]],
    wave: [[-150, 140, -122, 250], [220, 0, 250, -150 + Math.sin(t * 14) * 30]], hold: [[-150, 140, -122, 250], [170, 150, 210, 40]], paint: [[-150, 140, -122, 250], [220, 60, 300 + Math.sin(t * 9) * 40, -20 + Math.cos(t * 9) * 30]],
    droop: [[-120, 170, -96, 300], [120, 170, 96, 300]], cover: [[-210, -60, -50, -230], [210, -60, 60, -230]], facepalm: [[-150, 140, -122, 250], [150, 40, 100, -170]],
    run: (sw => [[-150 + sw * 70, 110, -110 + sw * 150, 190], [150 - sw * 70, 110, 110 - sw * 150, 190]])(Math.sin(t * TAU * (o.walk || 2.4))),
    drink: [[-150, 140, -122, 250], [170, 120, 110, -180]],
    cheer: [[-230, 0, -200 + Math.sin(t * 12) * 30, -210], [230, 0, 200 - Math.sin(t * 12) * 30, -210]], present: [[-200, 120, -260, 60], [200, 120, 260, 60]] }, P = P0[o.arm || 'hang'] || P0.hang;
  const arm = i => { const s = i ? 1 : -1, a = P[i], start = [cx + s * 78, sh + 34], mid = [cx + a[0], sh + a[1]], end = [cx + a[2], sh + a[3]];
    limb(c, start, mid, end, O.jacket, 34, 8); mitten(c, end[0], end[1], s); };
  const front = ['scroll', 'chin', 'bow', 'reins', 'cover', 'facepalm'].includes(o.arm);
  if (!front) { arm(0); arm(1); }
  // torso
  const hem = hip + (O.robe ? O.robe - 110 : 0), flare = (O.dress ? 66 : O.robe ? 34 : 6) + (O.plump || 0);
  if (O.plump) { c.beginPath(); c.ellipse(cx, sh + 160, 120 + O.plump, 170, 0, 0, TAU); paint(c, O.jacket, 10); }
  const hsw = (o.sway || 0) * -26 * (O.robe ? 1.6 : 1);
  poly(c, [[cx - 80, sh], [cx + 80, sh], [cx + 108 + flare + hsw, hem], [cx - 108 - flare + hsw, hem]], O.jacket, 10, -.025);
  if (O.dress) { poly(c, [[cx - 46, sh + 2], [cx + 46, sh + 2], [cx, sh + 62]], skin, 8); poly(c, [[cx - 104, sh + 150], [cx + 104, sh + 150], [cx + 106, sh + 180], [cx - 106, sh + 180]], '#f1e7d2', 6); }
  else {
    poly(c, [[cx - 30, sh], [cx + 30, sh], [cx + 56, hem - 4], [cx - 52, hem - 4]], O.inner, 8);
    for (const s of [-1, 1]) poly(c, [[cx + s * 30, sh - 6], [cx + s * 118, sh + 44], [cx + s * 74, sh + 68], [cx + s * 96, sh + 96], [cx + s * 44, sh + 128]], O.jacket, 8);
  }
  { // cloth shading (Dec 2026 quality pass): a shadow side, a lit side, folds at the waist and hem — clipped to the torso
    c.save(); c.beginPath(); const tp = [[cx - 80, sh], [cx + 80, sh], [cx + 108 + flare + hsw, hem], [cx - 108 - flare + hsw, hem]]; c.moveTo(...tp[0]); tp.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.clip();
    const sd = c.createLinearGradient(cx - 120, 0, cx + 130 + flare, 0); sd.addColorStop(0, 'rgba(255,255,255,.12)'); sd.addColorStop(.35, 'rgba(255,255,255,0)'); sd.addColorStop(.62, 'rgba(40,15,10,0)'); sd.addColorStop(1, 'rgba(40,15,10,.26)'); c.fillStyle = sd; c.fillRect(cx - 260, sh - 20, 520, hem - sh + 40);
    const tb = c.createLinearGradient(0, sh, 0, sh + 70); tb.addColorStop(0, 'rgba(40,15,10,.22)'); tb.addColorStop(1, 'rgba(40,15,10,0)'); c.fillStyle = tb; c.fillRect(cx - 260, sh, 520, 70);   // shadow under the head
    c.strokeStyle = 'rgba(40,15,10,.28)'; c.lineWidth = 5; c.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-70, hip - 70, -40, hip - 10], [74, hip - 80, 52, hip - 16], [-96 - flare * .6, hem - 70, -70 - flare * .4, hem - 4], [96 + flare * .6, hem - 64, 76 + flare * .4, hem - 4]]) { c.beginPath(); c.moveTo(cx + x0 + hsw * .5, y0); c.quadraticCurveTo(cx + (x0 + x1) / 2 + 10 + hsw * .7, (y0 + y1) / 2, cx + x1 + hsw, y1); c.stroke(); }
    c.restore(); }
  if (O.trim) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) circle(c, cx + s * (62 + i * 4), sh + 130 + i * 42, 10, O.trim, 5);
  if (O.fur) { poly(c, [[cx - 24, sh + 4], [cx + 24, sh + 4], [cx + 30, hem], [cx - 30, hem]], O.fur, 8); poly(c, [[cx - 112 - flare, hem - 34], [cx + 112 + flare, hem - 34], [cx + 108 + flare, hem], [cx - 108 - flare, hem]], O.fur, 8); }
  if (O.belt) poly(c, [[cx - 108, hip - 60], [cx + 108, hip - 60], [cx + 114, hip - 26], [cx - 114, hip - 26]], O.belt, 8);
  if (O.apron) poly(c, [[cx - 70, sh + 150], [cx + 70, sh + 150], [cx + 96, hem - 10], [cx - 96, hem - 10]], '#f4f0e6', 7);
  if (O.pockets) for (const s of [-1, 1]) { c.beginPath(); c.roundRect(cx + s * 70 - 30, hip - 30, 60, 50, 6); paint(c, null, 6); }
  if (O.tie) poly(c, [[cx - 14, sh + 4], [cx + 14, sh + 4], [cx + 22, sh + 160], [cx, sh + 190], [cx - 22, sh + 160]], O.tie, 7);
  if (O.pilgrimCollar) poly(c, [[cx - 110, sh + 6], [cx + 110, sh + 6], [cx + 80, sh + 96], [cx, sh + 70], [cx - 80, sh + 96]], '#f7f4ee', 8);
  if (O.ruff) for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(cx, sh + 10 - i * 22, 140 - i * 20, 44, 0, 0, TAU); paint(c, '#f7f4ee', 8); for (let k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(cx + k * 24, sh - 26 - i * 22); c.lineTo(cx + k * 26, sh + 46 - i * 22); paint(c, null, 3); } }
  if (O.collar) { c.beginPath(); c.ellipse(cx, sh + 14, 118, 40, 0, 0, TAU); paint(c, '#fbf5ea', 8); for (const x of [-70, -24, 24, 70]) circle(c, cx + x, sh + 26, 7, INK, 0); }
  // head
  c.save(); c.translate(hx, hy); c.rotate(o.tilt || 0);
  const [frx, fry] = { long: [158, 206], wide: [206, 168], small: [166, 166] }[O.face] || [184, 184];
  c.beginPath(); c.ellipse(0, 0, frx, fry, 0, 0, TAU); paint(c, skin, 10);
  if (o.back) { // the back of the head: hair over it, no face
    const hc = O.host ? HC : O.hair || O.wig || O.bob || null;
    if (hc) { c.save(); c.beginPath(); c.arc(0, 0, 179, 0, TAU); c.clip(); c.beginPath(); c.ellipse(0, -40, 230, O.host ? 250 : 190, 0, 0, TAU); c.fillStyle = hc; c.fill(); c.restore(); c.beginPath(); c.arc(0, 0, 184, 0, TAU); paint(c, null, 10); }
    for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 182, 10, 26, 40, 0, 0, TAU); paint(c, skin, 8); }
  } else {
  // volume: a soft cel shadow on the lower side of the head, a highlight up top, warm cheeks (Dec 2026 quality pass)
  c.save(); c.beginPath(); c.ellipse(0, 0, frx - 4, fry - 4, 0, 0, TAU); c.clip();
  c.beginPath(); c.ellipse(0, 0, frx + 10, fry + 10, 0, 0, TAU); c.ellipse(-frx * .16, -fry * .16, frx * 1.02, fry * 1.0, 0, 0, TAU); c.fillStyle = 'rgba(90,40,30,.16)'; c.fill('evenodd');
  const hl = c.createRadialGradient(-frx * .42, -fry * .5, 4, -frx * .42, -fry * .5, frx * .42); hl.addColorStop(0, 'rgba(255,255,255,.26)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hl; c.fillRect(-frx, -fry, frx * 2, fry * 2);
  for (const sx of [-1, 1]) { const ck = c.createRadialGradient(sx * frx * .56, fry * .3, 2, sx * frx * .56, fry * .3, frx * .26); ck.addColorStop(0, 'rgba(240,110,100,.16)'); ck.addColorStop(1, 'rgba(240,110,100,0)'); c.fillStyle = ck; c.fillRect(-frx, -fry, frx * 2, fry * 2); }
  c.restore();
  faceTint(c, { ...o, expr });
  const turn = clamp1(o.turn || 0);
  c.save(); c.translate(turn * 70, 0); c.scale(1 - Math.abs(turn) * .22, 1);
  if (O.freckles) { c.fillStyle = 'rgba(150,80,50,.55)'; for (const [x, y] of [[-110, 50], [-90, 66], [-125, 72], [120, 46], [142, 62], [104, 68]]) { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); } }
  if (O.wrinkles) { for (const y of [-120, -98]) { c.beginPath(); c.moveTo(-70, y); c.quadraticCurveTo(0, y - 10, 70, y); paint(c, null, 5); } for (const s of [-1, 1]) for (const d of [0, 14]) { c.beginPath(); c.moveTo(s * 140, -24 + d); c.lineTo(s * 166, -34 + d * 1.5); paint(c, null, 4); } c.beginPath(); c.moveTo(-90, 70); c.quadraticCurveTo(-84, 100, -64, 118); paint(c, null, 4); }
  if (O.nose) { c.beginPath(); if (O.nose === 'big') c.ellipse(30, 40, 34, 28, 0, 0, TAU); else c.arc(30, 40, 12, 0, TAU); paint(c, O.nose === 'big' ? '#f0b8a0' : null, 7); }
  if (!O.host) { c.save(); c.beginPath(); c.arc(0, 0, 179, 0, TAU); c.clip(); c.fillStyle = 'rgba(120,70,60,.11)'; c.beginPath(); c.ellipse(150, 40, 80, 190, 0, 0, TAU); c.fill(); c.restore(); }
  if (O.host) {
    const e = { ...o, expr, glasses: true };
    eye(c, -19, -18, e, -1); eye(c, 123, -28, e, 1);
    c.beginPath(); c.moveTo(58, -26); c.quadraticCurveTo(53, -38, 47, -26); paint(c, null, 8);
    mouth(c, 74, 122, e);
    poly(c, BANGS, HC, 10);
    c.beginPath(); c.moveTo(...G(560, 250)); c.quadraticCurveTo(...G(700, 190), ...G(880, 235)); c.lineWidth = 13; c.strokeStyle = C.hairHi; c.stroke();
    brows(c, -19, 123, -118, { ...o, expr }, true);
    faceFx(c, e, [[-19, -18], [123, -28]], [74, 122]);
  } else {
    const e = { ...o, expr };
    const ge = O.glasses ? { ...e, glasses: true } : e;
    eye(c, -44, -10, ge, -1); eye(c, 82, -14, ge, 1); brows(c, -44, 82, O.glasses ? -110 : -68, e); if (!O.bigBeard) mouth(c, 24, 82, e);
    faceFx(c, e, [[-44, -10], [82, -14]], [24, 82]);
  }
  c.restore();
  if (Math.abs(turn) > .35 && !O.host) { const sx = -Math.sign(turn); c.beginPath(); c.arc(sx * 176, 20, 24, -Math.PI / 2, Math.PI / 2, sx < 0); paint(c, skin, 8); }
    if (O.blush) { c.fillStyle = 'rgba(220,80,80,.35)'; for (const x of [-104, 136]) { c.beginPath(); c.ellipse(x, 46, 28, 15, 0, 0, TAU); c.fill(); } }
  }
  c.restore();
  headGear('front');
  if (o.arm === 'scroll') scroll(c, cx + 176, sh + 80, .22);
  if (o.hold) { const a = { hold: [210, 40], paint: [300, -20], point: [262, -66], wave: [250, -150], drink: [110, -180], present: [260, 60], up: [232, -130] }[o.arm] || [122, 250]; c.save(); c.translate(cx + a[0], sh + a[1]); (typeof o.hold === 'string' ? HOLD[o.hold] || HOLD.sign(o.hold) : o.hold)(c, t); c.restore(); }
  if (front) { arm(0); arm(1); }
  if (o.arm === 'bow') bow(c, cx - 250, sh - 60, o.draw ?? 1);
  c.restore();
  c.restore();
}
// things a hand can hold: hold: 'bottle' | 'brush' | 'paper' | 'pen' | 'cup' | 'phone' | 'book' | 'tulip' | 'bulb' | 'shoe' | 'coins' | 'sword' | 'scroll2' | 'glass' | any text (a little sign)
export const HOLD = {
  bottle: c => { c.rotate(-.25); poly(c, [[-22, -10], [22, -10], [24, 90], [-24, 90]], '#6a2a1a', 7, .02); poly(c, [[-10, -60], [10, -60], [22, -10], [-22, -10]], '#6a2a1a', 7); c.beginPath(); c.roundRect(-12, -76, 24, 18, 4); paint(c, '#d0202c', 6); c.beginPath(); c.roundRect(-24, 16, 48, 34, 4); paint(c, '#d0202c', 5); },
  glass: c => { poly(c, [[-26, -40], [26, -40], [20, 40], [-20, 40]], 'rgba(200,230,255,.6)', 7); poly(c, [[-23, -10], [23, -10], [20, 40], [-20, 40]], '#c8702a', 0); },
  brush: c => { c.rotate(-.6); c.beginPath(); c.roundRect(-8, -10, 16, 130, 6); paint(c, '#8a5a2e', 6); c.beginPath(); c.roundRect(-11, -40, 22, 34, 4); paint(c, '#c0c0c8', 6); c.beginPath(); c.moveTo(-11, -40); c.quadraticCurveTo(0, -90, 11, -40); paint(c, '#d0202c', 6); },
  pen: c => { c.rotate(-.7); c.beginPath(); c.roundRect(-6, -60, 12, 110, 5); paint(c, '#1d2438', 5); poly(c, [[-6, -60], [6, -60], [0, -84]], '#d8b84a', 5); },
  paper: c => { c.rotate(.1); poly(c, [[-60, -80], [60, -80], [60, 80], [-60, 80]], '#f4f0e6', 7); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-42, -52 + i * 22); c.lineTo(38, -52 + i * 22); c.lineWidth = 5; c.strokeStyle = 'rgba(60,60,80,.45)'; c.stroke(); } },
  scroll2: c => { poly(c, [[-50, -90], [50, -90], [50, 90], [-50, 90]], '#efe0b8', 7); for (const y of [-94, 94]) { c.beginPath(); c.roundRect(-62, y - 14, 124, 28, 14); paint(c, '#c9a24a', 6); } },
  cup: c => { poly(c, [[-30, -36], [30, -36], [24, 34], [-24, 34]], '#f4f4f0', 7); c.beginPath(); c.arc(36, 0, 18, -1.4, 1.4); paint(c, null, 7); for (const x of [-8, 8]) { c.beginPath(); c.moveTo(x, -50); c.quadraticCurveTo(x + 10, -70, x, -90); c.lineWidth = 5; c.strokeStyle = 'rgba(200,200,200,.8)'; c.stroke(); } },
  phone: c => { c.beginPath(); c.roundRect(-30, -60, 60, 120, 12); paint(c, '#1d1d22', 7); c.beginPath(); c.roundRect(-22, -48, 44, 92, 6); c.fillStyle = '#5aa0e8'; c.fill(); },
  book: c => { c.rotate(-.1); poly(c, [[-70, -50], [70, -50], [70, 50], [-70, 50]], '#8e2a30', 8); poly(c, [[-64, -44], [64, -44], [64, 40], [-64, 40]], '#f4f0e6', 0); c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 50); paint(c, null, 6); },
  tulip: c => { c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(6, 0, 0, -60); c.lineWidth = 10; c.strokeStyle = '#2a8a5a'; c.stroke(); c.beginPath(); c.moveTo(-30, -60); c.lineTo(-16, -40); c.lineTo(0, -90); c.lineTo(16, -40); c.lineTo(30, -60); c.quadraticCurveTo(34, -10, 0, -14); c.quadraticCurveTo(-34, -10, -30, -60); paint(c, '#d0202c', 7); },
  bulb: c => { circle(c, 0, -40, 40, '#fff6a0', 7); poly(c, [[-18, -4], [18, -4], [14, 26], [-14, 26]], '#b0b0b8', 6); },
  shoe: c => { c.rotate(-.2); poly(c, [[-50, -20], [10, -20], [60, 20], [60, 36], [-40, 36], [-52, 50], [-60, 50], [-58, 10]], '#d0202c', 7, .03); },
  coins: c => { c.beginPath(); c.ellipse(0, 10, 50, 56, 0, 0, TAU); paint(c, '#c9a24a', 7); c.beginPath(); c.moveTo(-20, -40); c.lineTo(20, -40); c.lineTo(10, -58); c.lineTo(-10, -58); paint(c, '#c9a24a', 6); c.font = '900 50px "Archivo Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('$', 0, 16); },
  sword: c => { c.rotate(-.8); c.beginPath(); c.moveTo(-8, -20); c.lineTo(8, -20); c.lineTo(5, -220); c.lineTo(0, -240); c.lineTo(-5, -220); c.closePath(); paint(c, '#d8dde2', 6); c.beginPath(); c.roundRect(-40, -24, 80, 14, 4); paint(c, '#c9a227', 5); c.beginPath(); c.roundRect(-8, -10, 16, 50, 4); paint(c, '#5a3a22', 5); },
  sign: text => c => { c.beginPath(); c.moveTo(0, 40); c.lineTo(0, -90); c.lineWidth = 12; c.strokeStyle = '#8a5a2e'; c.stroke(); c.font = '900 46px "Archivo Black", sans-serif'; const w = Math.max(160, c.measureText(text).width + 40); c.beginPath(); c.roundRect(-w / 2, -200, w, 110, 10); paint(c, '#f4f0e6', 8); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, -145); },
};
function mitten(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, 1);
  c.beginPath(); c.moveTo(-22, -18); c.bezierCurveTo(8, -44, 42, -20, 34, 8); c.bezierCurveTo(30, 34, -4, 40, -22, 22); c.bezierCurveTo(-34, 8, -34, -6, -22, -18); paint(c, C.skin, 8);
  c.beginPath(); c.moveTo(-18, -2); c.quadraticCurveTo(2, -8, 8, 8); paint(c, null, 7); c.restore();
}
function scroll(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  poly(c, [[-62, -122], [70, -122], [62, 118], [-70, 118]], C.parch, 9, .02);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-42, -82 + i * 32); c.lineTo(30 + (i % 3) * 8, -82 + i * 32); c.lineWidth = 6; c.strokeStyle = 'rgba(90,55,30,.55)'; c.stroke(); }
  for (const [yy, dx] of [[-126, 4], [122, -4]]) { c.beginPath(); c.roundRect(-78 + dx, yy - 20, 156, 40, 20); paint(c, C.parchSh, 8); circle(c, 78 + dx - 20, yy, 9, null, 5); }
  c.restore();
}
function bow(c, x, y, draw) {
  c.save(); c.translate(x, y); c.rotate(-.12);
  for (const [w, s] of [[30, INK], [16, '#8a5a2e']]) { c.beginPath(); c.moveTo(70, -190); c.bezierCurveTo(-90, -130, 10, -40, -40, 0); c.bezierCurveTo(10, 40, -90, 130, 70, 190); c.lineWidth = w; c.strokeStyle = s; c.stroke(); }
  const px = 70 + draw * 140; c.beginPath(); c.moveTo(70, -190); c.lineTo(px, 0); c.lineTo(70, 190); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  limb(c, [-110, 0], [20, 0], [px, 0], '#d9b27a', 9, 5);
  poly(c, [[-160, 0], [-106, -26], [-118, 0], [-106, 26]], '#c9ccd4', 7); c.restore();
}
