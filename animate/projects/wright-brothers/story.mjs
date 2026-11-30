// "How the Airplane Started" — OTTOMAN VOX: two bicycle mechanics from Dayton,
// years of gliders at Kitty Hawk, and 17 December 1903: 12 seconds, 120 feet;
// later that day 852 feet in 59 seconds. Ottoman-miniature cutouts on a Vox
// research board, plus an Ottoman footnote: Hezârfen Ahmed Çelebi's legendary
// glide over the Bosphorus (Evliya Çelebi, 17th c.).
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - Wilbur (1867–1912) and Orville (1871–1948) Wright ran the Wright Cycle
//   Company in Dayton, Ohio.
// - Gliders 1900, 1901, 1902 at Kitty Hawk; their own wind tunnel (1901).
// - 17 December 1903, Kill Devil Hills near Kitty Hawk, North Carolina:
//   Orville flew 12 s, 120 ft; four flights that day, the longest by Wilbur:
//   852 ft in 59 s.
// - Only five witnesses; John T. Daniels took the famous photograph.
// - Comparison: the first flight was shorter than a Boeing 747's wingspan
//   (about 195–224 ft).
// Sources: Smithsonian National Air and Space Museum; National Park Service.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Airplane Started',
  slug: 'wright-brothers-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 68.9,
  voice: 'voice.mp3',
  seed: 179,
  captionChars: 18,
  hook: { text: 'The first flight: *12 SECONDS*', label: 'THE AIRPLANE', until: 5.7, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 66.4 },
  freezes: [{ t: 48.3, dur: 0.85, label: '12 SECONDS.', y: 0.26 }],
};

// ---------- the cast ----------
const WILBUR = { robe: '#2a2a30', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#2a2a30', beard: 'none' };
const ORVILLE = { robe: '#3a3f4a', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#4a4f5a', beard: 'none', mustache: true };
const HEZARFEN = { robe: '#c4371f', robeP: 'cintamani', robePc: '#ecd57a', inner: '#ecd57a', sash: '#20408f', hat: 'turban', hatColor: '#f8f2e2', beard: 'short', beardColor: '#3a2a20', mustache: true };
const RED = '#d7342a', MUSLIN = '#f1e8d2', SPRUCE = '#c9a35a', SAND = '#e3d2a6', SKY = '#bcd6e4';

// ---------- props drawn for this story ----------
// The Wright Flyer, side/three-quarter view: two muslin wings, struts, a forward
// elevator, twin rudders, the pilot lying on the lower wing. Centre (0,0), ~ 700·s wide.
function flyer(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0; c.save(); c.scale(s, s);
  const wing = (y) => { c.beginPath(); c.moveTo(-320, y); c.quadraticCurveTo(0, y - 18, 320, y); c.lineTo(320, y + 14); c.quadraticCurveTo(0, y - 4, -320, y + 14); c.closePath(); k.fillStroke(c, MUSLIN, P.ink, 3); for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(i * 42, y - 8 - (i * i < 4 ? 4 : 0)); c.lineTo(i * 42, y + 10); k.stroke(c, 'rgba(160,140,100,0.5)', 1.5); } };
  // struts
  for (let i = -6; i <= 6; i += 2) { c.beginPath(); c.moveTo(i * 48, -60); c.lineTo(i * 48, 30); k.stroke(c, SPRUCE, 4); }
  for (let i = -6; i < 6; i += 2) { c.beginPath(); c.moveTo(i * 48, -60); c.lineTo((i + 2) * 48, 30); c.moveTo(i * 48, 30); c.lineTo((i + 2) * 48, -60); k.stroke(c, 'rgba(60,50,40,0.5)', 1.2); }
  wing(-70); wing(26);
  // forward elevator on booms
  c.beginPath(); c.moveTo(-40, -10); c.lineTo(-420, -20); c.moveTo(40, -10); c.lineTo(-400, 10); k.stroke(c, SPRUCE, 4);
  c.beginPath(); c.moveTo(-470, -34); c.quadraticCurveTo(-400, -44, -340, -34); c.lineTo(-340, -24); c.quadraticCurveTo(-400, -34, -470, -24); c.closePath(); k.fillStroke(c, MUSLIN, P.ink, 2.5);
  c.beginPath(); c.moveTo(-460, 0); c.quadraticCurveTo(-400, -8, -350, 0); c.lineTo(-350, 10); c.quadraticCurveTo(-400, 2, -460, 10); c.closePath(); k.fillStroke(c, MUSLIN, P.ink, 2.5);
  // tail booms + twin rudders
  c.beginPath(); c.moveTo(250, -40); c.lineTo(430, -30); c.moveTo(250, 20); c.lineTo(430, 10); k.stroke(c, SPRUCE, 4);
  for (const x of [420, 450]) k.rect(c, x - 10, -70, 22, 110, MUSLIN, P.ink, 2.5);
  // engine + chains + twin props
  k.rect(c, -10, -6, 50, 34, '#5a5a60', P.ink, 2.5);
  for (const y of [-40, 0]) { c.save(); c.translate(270, y); c.rotate(t * 30); for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(0, sd * 40, 9, 40, 0, 0, TAU); k.fillStroke(c, SPRUCE, P.ink, 2); } c.restore(); }
  c.beginPath(); c.moveTo(40, 6); c.lineTo(270, -40); c.moveTo(40, 18); c.lineTo(270, 0); k.stroke(c, '#3a3a40', 2);
  // pilot lying on the lower wing
  if (o.pilot !== false) { c.save(); c.translate(-60, 22); c.rotate(-Math.PI / 2 + 0.08); k.figure(c, 0, 0, { ...ORVILLE, s: 0.42 }); c.restore(); }
  // skids
  c.beginPath(); c.moveTo(-300, 40); c.quadraticCurveTo(-360, 40, -380, 20); c.moveTo(-300, 40); c.lineTo(200, 40); k.stroke(c, SPRUCE, 5);
  c.restore();
}
// A safety bicycle (1890s). Ground (0,0), ~ 360·s long.
function bicycle(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  for (const x of [-120, 120]) { c.save(); c.translate(x, -80); k.circle(c, 0, 0, 80, null, P.ink, 6); k.circle(c, 0, 0, 74, null, '#3a3a40', 2); c.rotate(t * 3); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(74, 0); k.stroke(c, '#9aa0a6', 1.4); } c.restore(); k.circle(c, x, -80, 8, '#5a5a60', P.ink, 2); }
  c.beginPath(); c.moveTo(-120, -80); c.lineTo(-20, -80); c.lineTo(80, -200); c.lineTo(-40, -200); c.lineTo(-120, -80); c.moveTo(-20, -80); c.lineTo(-40, -200); c.moveTo(80, -200); c.lineTo(120, -80); k.stroke(c, '#8e2414', 7);
  c.beginPath(); c.moveTo(-40, -200); c.lineTo(-50, -230); k.stroke(c, P.ink, 5); k.rect(c, -80, -244, 60, 16, '#3a2a20', P.ink, 2);
  c.beginPath(); c.moveTo(80, -200); c.lineTo(70, -250); c.lineTo(110, -260); k.stroke(c, P.ink, 5);
  k.circle(c, -20, -80, 16, '#9aa0a6', P.ink, 2);
  c.restore();
}
// The 1902 glider (no engine, no props). Centre (0,0).
function glider(c, k, s = 1) { flyer(c, k, s, { pilot: true }); }
// A sand dune strip + sea. Drawn in w×h from (0,0); horizon at y0.
function dunes(c, k, w, h, y0, t = 0) {
  c.fillStyle = SKY; c.fillRect(0, 0, w, y0);
  k.cloud(c, w * 0.2, y0 * 0.3, 1.2, 3); k.cloud(c, w * 0.75, y0 * 0.2, 1.0, 6);
  c.fillStyle = '#4f6f86'; c.fillRect(0, y0, w, 30);
  c.beginPath(); c.moveTo(0, y0 + 30); for (let x = 0; x <= w; x += 40) c.quadraticCurveTo(x + 20, y0 + 10 + Math.sin(x * 0.02) * 30, x + 40, y0 + 30 + Math.sin(x * 0.03) * 10); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fillStyle = SAND; c.fill(); k.stroke(c, '#b8a27a', 2);
  const R = rng(4); for (let i = 0; i < 40; i++) { c.beginPath(); const x = R() * w, y = y0 + 60 + R() * (h - y0 - 60); c.moveTo(x, y); c.lineTo(x + 6, y - 14); k.stroke(c, '#8a9a52', 2); }
}

export const scenes = [
  { // 0.02 "What if two bicycle mechanics could change…"
    start: 0, title: 'The Airplane',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, me = S.at('mechanics');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.5)), W / 2, 380);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(188,214,228,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 310, { w: 920, h: 300, ox: 480, oy: 150, at: -0.12, enter: 'slap', border: 12, rot: -0.04 }, c => flyer(c, k, 0.9, { t: S.t }));
      v.label(ctx, 'THE WRIGHT FLYER, 1903', 640, 70, 520, 300, tween(u, me - 0.3, me + 0.2), { color: RED, mono: true, size: 22 });
    },
  },
  { // 2.10 "…change the way humanity travels forever?"
    start: 2.5, title: 'Two Mechanics', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, tr = S.at('travels');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 1000, { w: 520, h: 340, ox: 260, oy: 320, at: 0, enter: 'up', border: 9 }, c => bicycle(c, k, 1.1, S.t));
      v.cutout(ctx, 220, 760, { w: 260, h: 520, ox: 130, oy: 500, at: 0.1, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...WILBUR, s: 1.55, armF: [-0.8, 0.8], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(30, 40); k.stroke(cc, '#9aa0a6', 6); } }));
      v.cutout(ctx, 760, 760, { w: 260, h: 520, ox: 130, oy: 500, at: 0.2, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...ORVILLE, s: 1.55, face: -1, armF: [-0.6, 0.9] }));
      v.headline(ctx, 'two bicycle *mechanics*', W / 2, 140, 58, { at: 0.2 });
      k.stamp(ctx, 'FOREVER', W / 2, 400, 60, tween(u, tr + 0.4, tr + 0.75), -0.12, RED);
    },
  },
  { // 5.86 "Before airplanes,…"
    start: 5.7, title: 'Before Airplanes', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ai = S.at('airplanes');
      v.board(ctx, 'lapis');
      k.waves(ctx, 0, 640, W, H - 640, S.t, P.lapis, P.lapisLight, 20, 30);
      v.cutout(ctx, lerp(200, 560, tween(u, 0, 2.3)), 720, { w: 520, h: 340, ox: 260, oy: 300, border: 9, jitter: 0.6 }, c => k.galley(c, 0, 0, 0.95, S.t, null, Math.sin(S.t * 2) * 0.04));
      v.headline(ctx, 'by *sea*, by horse, on foot', W / 2, 200, 52, { at: ai - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
    },
  },
  { // 5.86 "Before airplanes, humans could only dream of flying through the sky."
    start: 8.0, title: 'Dreams of Flight', trans: 'whip', source: 'Evliya Çelebi, Seyahatname (17th c.) — a legend',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, dr = S.at('dream'), sk = S.at('sky');
      k.goldSky(ctx, 0, 0, W, H, S.t);
      k.dome(ctx, 200, 980, 110); k.cypress(ctx, 90, 990, 240, S.t, 1); k.cypress(ctx, 860, 990, 280, S.t, 2);
      k.waves(ctx, 0, 980, W, 200, S.t, P.lapis, P.lapisLight, 20, 26);
      const fly = tween(u, dr - 0.6, sk + 0.8);
      v.cutout(ctx, lerp(260, 760, fly), lerp(620, 420, fly), { w: 360, h: 220, border: 9, jitter: 0.6 }, c => { c.save(); c.rotate(-0.15); c.beginPath(); c.moveTo(-170, -10); c.quadraticCurveTo(0, -80, 170, -10); c.lineTo(0, 20); c.closePath(); k.fillStroke(c, '#e9d9b6', P.ink, 3); c.translate(0, 70); k.figure(c, 0, 0, { ...HEZARFEN, s: 0.7, armF: [-2.4, 0.2], armB: [-2.4, 0.2] }); c.restore(); });
      v.label(ctx, 'HEZÂRFEN AHMED ÇELEBI (LEGEND)', W / 2, 140, lerp(260, 760, fly), lerp(560, 360, fly), tween(u, 0.4, 0.9), { color: RED, mono: true, size: 18 });
      v.headline(ctx, 'only a *dream*', W / 2, 1070, 52, { at: dr - 0.1 });
    },
  },
  { // 10.66 "But two brothers, Wilbur and Orville Wright,…"
    start: 10.55, title: 'Wilbur and Orville', trans: 'slide', source: 'Smithsonian National Air and Space Museum',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wi = S.at('Wilbur'), or = S.at('Orville');
      v.board(ctx, 'cork');
      v.photo(ctx, 260, 470, 360, 560, { rot: -0.04, at: wi - 0.4, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...WILBUR, s: 1.7 }); });
      v.photo(ctx, 680, 470, 360, 560, { rot: 0.05, at: or - 0.4, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...ORVILLE, s: 1.7, face: -1 }); });
      if (u > wi - 0.2) v.pin(ctx, 260, 200, P.lapis, 14); if (u > or - 0.2) v.pin(ctx, 680, 200, RED, 14);
      v.label(ctx, 'WILBUR, b. 1867', 260, 820, 260, 740, tween(u, wi, wi + 0.4), { mono: true, size: 20 });
      v.label(ctx, 'ORVILLE, b. 1871', 680, 820, 680, 740, tween(u, or, or + 0.4), { color: RED, mono: true, size: 20 });
    },
  },
  { // 13.52 "…refused to give up on that dream."
    start: 13.4, title: 'Never Gave Up', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('refused'), dr = S.at('dream');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 420, u, { color: 'rgba(236,213,122,0.4)', alpha: 0.4 });
      v.cutout(ctx, 340, 1000, { w: 280, h: 560, ox: 140, oy: 540, at: 0, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...WILBUR, s: 1.7, look: -0.6, armF: [-2.0, 0.4] }));
      v.cutout(ctx, 620, 1000, { w: 280, h: 560, ox: 140, oy: 540, at: 0.1, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { ...ORVILLE, s: 1.7, face: -1, look: -0.6, armF: [-2.2, 0.3] }));
      k.stamp(ctx, 'NEVER GAVE UP', W / 2, 220, 62, tween(u, re, re + 0.35), -0.12, RED);
      void dr;
    },
  },
  { // 16.22 "They owned a bicycle business in Dayton, Ohio,…"
    start: 16.1, title: 'Dayton, Ohio', trans: 'push', source: 'Natural Earth; Wright Cycle Company',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, bu = S.at('business'), da = S.at('Dayton');
      const DAY = [-84.19, 39.76];
      const pr = v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-83.5, 39.6], span: 9, detail: '50m', highlight: { 'United States of America': '#f3e6c4' }, cities: [{ at: DAY, name: 'Dayton, Ohio', k: tween(u, da - 0.2, da + 0.3), dy: -64 }] });
      const [dx, dy] = pr(DAY);
      v.cutout(ctx, dx + 40, dy + 420, { w: 520, h: 360, ox: 260, oy: 340, at: bu - 0.3, enter: 'up', border: 9 }, c => { k.rect(c, -240, -300, 480, 300, '#b0573a', P.ink, 4); k.rect(c, -250, -330, 500, 40, '#1d1a17', P.ink, 3); c.font = '900 26px Franklin'; c.fillStyle = P.goldLight; c.textAlign = 'center'; c.fillText('WRIGHT CYCLE CO.', 0, -302); k.rect(c, -200, -260, 180, 180, 'rgba(160,200,215,0.85)', P.ink, 3); k.rect(c, 40, -240, 80, 240, P.greenDark, P.ink, 3); c.save(); c.translate(-110, -90); bicycle(c, k, 0.35); c.restore(); });
    },
  },
  { // 18.90 "…but spent their free time studying flight and building experimental gliders."
    start: 18.8, title: 'Studying Flight', trans: 'slide', source: 'Their homemade wind tunnel, 1901',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, st = S.at('studying'), gl = S.at('gliders');
      v.board(ctx, 'grid');
      v.clipping(ctx, 330, 420, 520, 560, { kind: 'ledger', masthead: 'Wing Tests', date: 'DAYTON · 1901', headline: 'Lift & Drag', headSize: 40, rot: -0.03, at: 0, enter: 'drop', seed: 6 });
      ctx.save(); ctx.translate(330, 520); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -200; x <= 200; x += 10) { const y = -Math.sin((x + 200) / 400 * Math.PI * 0.9) * 120; x === -200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.globalAlpha = tween(u, st, st + 0.6); ctx.stroke(); ctx.restore();
    },
  },
  { // 21.34 "…and building experimental gliders."
    start: 21.2, title: 'Gliders', trans: 'push', source: 'Gliders of 1900, 1901 and 1902',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gl = S.at('gliders');
      dunes(ctx, k, W, H, 540, S.t);
      v.cutout(ctx, W / 2, 640, { w: 800, h: 300, at: 0, enter: 'drop', border: 10, rot: -0.04 }, c => glider(c, k, 0.82));
      v.cutout(ctx, 200, 1040, { w: 240, h: 460, ox: 120, oy: 440, at: 0.15, enter: 'left', border: 8 }, c => k.figure(c, 0, 0, { ...WILBUR, s: 1.4, armF: [-2.2, 0.3], look: -0.4 }));
      v.label(ctx, 'GLIDERS: 1900 · 1901 · 1902', 640, 160, 560, 560, tween(u, gl - 0.2, gl + 0.3), { color: RED, mono: true, size: 22 });
    },
  },
  { // 24.02 "After years of testing, designing, and improving their machines,…"
    start: 23.9, title: 'Years of Testing', trans: 'push', source: 'Kitty Hawk, 1900–1902',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, te = S.at('testing'), im = S.at('improving');
      dunes(ctx, k, W, H, 560, S.t);
      const hop = Math.abs(Math.sin(u * 1.6)) * 120;
      v.cutout(ctx, lerp(200, 720, tween(u, 0, 3.6)), 760 - hop, { w: 600, h: 240, border: 9, jitter: 0.6, rot: -0.05 + Math.sin(u * 1.6) * 0.05 }, c => glider(c, k, 0.6));
      v.counter(ctx, W / 2, 180, 1900, 1902, tween(u, te - 0.2, im + 0.4), { size: 110, comma: false });
      v.headline(ctx, 'test, crash, *fix*, repeat', W / 2, 1010, 48, { at: im - 0.2, maxW: 880 });
    },
  },
  { // 28.22 "…they created the Wright Flyer."
    start: 28.1, title: 'The Wright Flyer', trans: 'zoom', source: 'Spruce, ash and muslin; 12-hp engine',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fl = S.at('Flyer');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 480, u, { color: 'rgba(241,232,210,0.4)', alpha: 0.45 });
      v.cutout(ctx, W / 2 + 30, 480, { w: 1000, h: 320, at: fl - 0.5, enter: 'drop', border: 12 }, c => flyer(c, k, 0.95, { t: S.t, pilot: false }));
      v.label(ctx, 'SPRUCE & MUSLIN', 220, 900, 380, 500, tween(u, fl, fl + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      v.label(ctx, '12-HP ENGINE', 760, 900, 560, 500, tween(u, fl + 0.3, fl + 0.7), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'the *Wright Flyer*', W / 2, 160, 62, { at: fl - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 31.14 "Then, on December 17, 1903,…"
    start: 30.95, title: '17 December 1903', trans: 'tear',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('December'), yr = S.at('1903');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 480, { w: 520, h: 600, at: 0, enter: 'drop', border: 10, rot: -0.03 }, c => {
        k.rect(c, -230, -270, 460, 540, '#f8f4ea', P.ink, 3); k.rect(c, -230, -270, 460, 130, RED, P.ink, 3);
        c.font = '400 52px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DECEMBER', 0, -205);
        c.font = '400 220px ArchivoBlack'; c.fillStyle = P.ink; c.fillText('17', 0, 40);
      });
      v.counter(ctx, W / 2, 920, 1890, 1903, tween(u, yr - 0.4, yr + 0.4), { size: 120, comma: false });
      void de;
    },
  },
  { // 33.94 "…at Kitty Hawk, North Carolina, history was made."
    start: 33.85, title: 'Kitty Hawk', trans: 'zoom', source: 'Natural Earth; Kill Devil Hills',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ki = S.at('Kitty'), hi = S.at('history');
      const KH = [-75.67, 36.02];
      S.cam(lerp(1.0, 1.2, tween(u, ki - 0.2, ki + 1.0, ease.inOut)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [-77.5, 36.2], span: 8, detail: '50m', highlight: { 'United States of America': P.ochreLight }, cities: [{ at: KH, name: 'Kitty Hawk', k: tween(u, ki - 0.2, ki + 0.3), dx: -80, dy: -64 }], labels: [{ at: [-79.3, 35.5], text: 'NORTH CAROLINA', k: tween(u, ki + 0.4, ki + 0.9), size: 30 }] });
      k.stamp(ctx, 'HISTORY', W / 2, 960, 74, tween(u, hi - 0.05, hi + 0.3), -0.12, RED);
    },
  },
  { // 38.50 "Orville Wright piloted the first successful, sustained, controlled flight…"
    start: 38.3, title: 'The First Flight', trans: 'push', source: 'Photo by John T. Daniels, 10:35 am',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pi = S.at('piloted'), fl = S.at('flight');
      v.photo(ctx, W / 2, 500, 860, 680, { rot: -0.01, at: 0, enter: 'drop', caption: '17 Dec 1903, 10:35 am', print: { mode: 'duo', cell: 5, dark: '#2a2622', light: '#ece4d2' } }, (c, w, h) => {
        dunes(c, k, w, h, h * 0.5, 0);
        const lift = tween(u, pi - 0.2, fl + 0.4);
        c.save(); c.translate(w * 0.45 + lift * 120, h * 0.62 - lift * 70); flyer(c, k, 0.62, { t: S.t }); c.restore();
        c.save(); c.translate(w * 0.82, h * 0.86); k.figure(c, 0, 0, { ...WILBUR, s: 0.95, face: -1, armF: [-1.6, 0.3], walk: S.t * 6 }); c.restore();
      });
      v.label(ctx, 'ORVILLE PILOTS', 200, 960, 420, 520, tween(u, pi, pi + 0.4), { color: RED, mono: true, size: 22 });
      v.label(ctx, 'WILBUR RUNS ALONGSIDE', 760, 960, 720, 700, tween(u, pi + 0.6, pi + 1.0), { mono: true, size: 20 });
    },
  },
  { // 40.40 "…successful, sustained, controlled flight of a powered, heavier-than-air aircraft."
    start: 40.3, title: 'Powered. Controlled.', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'grid');
      const words = [['SUCCESSFUL', 'successful'], ['SUSTAINED', 'sustained'], ['CONTROLLED', 'controlled']];
      words.forEach(([txt, w2], i) => { const at = S.at(w2); const y = 300 + i * 200; v.headline(ctx, txt, W / 2, y, 64, { at: at - 0.1, font: v.FONT.block }); if (u > at + 0.1) { v.highlight(ctx, W / 2 - 360, y - 34, 40, 68, tween(u, at, at + 0.2)); k.circle(ctx, W / 2 - 340, y, 14, '#3d8458', P.ink, 2); } });
    },
  },
  { // 43.86 "…of a powered, heavier-than-air aircraft."
    start: 43.6, title: 'Heavier Than Air', trans: 'zoom', source: 'The Flyer weighed about 605 lb',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, po = S.at('powered'), he = S.at('heavier-than-air');
      v.board(ctx, 'cream');
      k.rect(ctx, 0, 0, W, 520, '#d9e8f0', null);
      v.cutout(ctx, 220, 330, { w: 220, h: 320, at: 0, enter: 'pop', border: 8 }, c => { k.circle(c, 0, -60, 90, RED, P.ink, 3); c.beginPath(); c.moveTo(-40, 20); c.lineTo(-20, 90); c.moveTo(40, 20); c.lineTo(20, 90); k.stroke(c, P.ink, 2); k.rect(c, -24, 90, 48, 34, '#a8703f', P.ink, 2); });
      v.cross(ctx, 220, 330, 110, tween(u, po, po + 0.4));
      v.label(ctx, 'NOT A BALLOON', 220, 560, 220, 460, tween(u, po + 0.2, po + 0.6), { mono: true, size: 22 });
      v.cutout(ctx, 640, 760, { w: 760, h: 260, at: po - 0.2, enter: 'up', border: 9 }, c => flyer(c, k, 0.66, { t: S.t }));
      v.headline(ctx, '*heavier* than air', W / 2, 1010, 56, { at: he - 0.1 });
    },
  },
  { // 46.98 "It lasted just 12 seconds and traveled 120 feet."
    start: 46.85, title: '12 Seconds', trans: 'zoom', source: 'Smithsonian NASM',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, se = S.at('12'), fe = S.at('120');
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 460, 0, 12, tween(u, 0.05, se + 0.6), { size: 240, comma: false, label: 'seconds' });
      if (u > 99) {
      const x0 = 120, ft = 3.2;
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, 620); ctx.lineTo(x0 + 120 * ft * tween(u, fe, fe + 0.6), 620); ctx.stroke(); ctx.restore();
      v.headline(ctx, 'first flight: 120 ft', x0 + 200, 570, 30, { at: fe, font: v.FONT.mono, color: RED });
      ctx.save(); ctx.strokeStyle = v.VP.inkSoft; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, 780); ctx.lineTo(x0 + 224 * ft * tween(u, fe + 0.6, fe + 1.2), 780); ctx.stroke(); ctx.restore();
      v.headline(ctx, 'a 747’s wingspan: ~224 ft', x0 + 330, 730, 30, { at: fe + 0.6, font: v.FONT.mono, color: v.VP.inkSoft });
      }
    },
  },
  { // 49.50 "…and traveled 120 feet."
    start: 49.0, title: '120 Feet', trans: 'push', source: 'Boeing 747 wingspan ≈ 196–224 ft',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fe = S.at('120');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 240, 0, 120, tween(u, 0.05, fe + 0.6), { size: 150, comma: false, label: 'feet', hi: v.VP.red });
      const x0 = 120, ft = 3.2;
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, 620); ctx.lineTo(x0 + 120 * ft * tween(u, fe, fe + 0.6), 620); ctx.stroke(); ctx.restore();
      v.headline(ctx, 'first flight: 120 ft', x0 + 200, 570, 30, { at: fe, font: v.FONT.mono, color: RED });
      ctx.save(); ctx.strokeStyle = v.VP.inkSoft; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, 780); ctx.lineTo(x0 + 224 * ft * tween(u, fe + 0.6, fe + 1.2), 780); ctx.stroke(); ctx.restore();
      v.headline(ctx, 'a 747’s wingspan: ~224 ft', x0 + 330, 730, 30, { at: fe + 0.6, font: v.FONT.mono, color: v.VP.inkSoft });
    },
  },
  { // 51.80 "Later that day, their longest flight reached 852 feet in 59 seconds,…"
    start: 51.7, title: '852 Feet', trans: 'push', source: 'Fourth flight, piloted by Wilbur',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, lo = S.at('longest'), fe = S.at('852'), se = S.at('59');
      dunes(ctx, k, W, H, 520, S.t);
      const p = tween(u, 0.1, 2.2);
      v.cutout(ctx, lerp(120, 860, p), lerp(720, 580, Math.sin(p * Math.PI)), { w: 420, h: 160, border: 8, jitter: 0.5 }, c => flyer(c, k, 0.4, { t: S.t }));
      ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const q = p * i / 30, x = lerp(120, 860, q), y = lerp(760, 620, Math.sin(q * Math.PI)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      v.label(ctx, 'WILBUR AT THE CONTROLS', W / 2, 1010, lerp(120, 860, p), 720, tween(u, lo, lo + 0.4), { mono: true, size: 20 });
    },
  },
  { // 54.22 "…reached 852 feet in 59 seconds,…"
    start: 54.0, title: '852 Feet, 59 Seconds', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fe = S.at('852'), se = S.at('59');
      v.board(ctx, 'cream');
      v.counter(ctx, W / 2, 330, 0, 852, tween(u, 0.05, fe + 0.6), { size: 190, comma: false, label: 'feet' });
      v.counter(ctx, W / 2, 700, 0, 59, tween(u, se - 0.4, se + 0.4), { size: 190, comma: false, label: 'seconds', hi: v.VP.red });
      S.fx.burst(ctx, u, se + 0.5, W / 2, 700, { kind: 'confetti', n: 22 });
    },
  },
  { // 58.34 "…a short flight…"
    start: 58.2, title: 'A Short Flight', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sh = S.at('short');
      ctx.fillStyle = SKY; ctx.fillRect(0, 0, W, H);
      k.cloud(ctx, 200, 200, 1.6, 3); k.cloud(ctx, 760, 320, 1.3, 8); k.cloud(ctx, 420, 520, 1.1, 5);
      S.cam(lerp(1.6, 1.0, tween(u, 0, 2.2, ease.inOut)), W / 2, 760);
      v.cutout(ctx, W / 2, 760, { w: 300, h: 120, border: 6, jitter: 0.5 }, c => flyer(c, k, 0.28, { t: S.t }));
      v.headline(ctx, 'a *short* flight', W / 2, 1000, 56, { at: sh - 0.1 });
    },
  },
  { // 58.34 "…a short flight that opened the door to a whole new era of transportation."
    start: 60.4, title: 'A New Era', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, op = S.at('opened'), er = S.at('era');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 500, u, { color: 'rgba(188,214,228,0.45)', alpha: 0.45 });
      v.cutout(ctx, 240, 520, { w: 420, h: 160, at: 0, enter: 'drop', border: 8 }, c => flyer(c, k, 0.4, { t: S.t }));
      v.label(ctx, '1903', 240, 300, 240, 440, tween(u, 0.3, 0.7), { mono: true, size: 24 });
      v.arrow(ctx, 450, 520, 560, 520, tween(u, op, op + 0.4), RED, 9, -0.3);
      v.cutout(ctx, 760, 520, { w: 340, h: 260, at: op + 0.2, enter: 'pop', border: 9 }, c => { c.beginPath(); c.moveTo(-150, 10); c.quadraticCurveTo(0, -20, 150, 0); c.lineTo(150, 20); c.quadraticCurveTo(0, 40, -150, 30); c.closePath(); k.fillStroke(c, '#eef1f3', P.ink, 3); k.poly(c, [[-30, 10], [40, 10], [-60, 110], [-100, 110]], '#d9dee2', P.ink, 2.5); k.poly(c, [[110, 0], [150, 0], [130, -70], [110, -70]], RED, P.ink, 2.5); for (let i = 0; i < 6; i++) k.circle(c, -90 + i * 30, 12, 5, '#2f4a6b', null); });
      k.stamp(ctx, 'A NEW ERA', W / 2, 900, 70, tween(u, er - 0.05, er + 0.3), -0.12, RED);
    },
  },
  { // 64.26 outro: "Every legend has a beginning."
    start: 63.6, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.5, maxW: 820 });
      const art = [c => { c.translate(0, -10); bicycle(c, k, 0.45); }, c => { c.translate(0, -80); flyer(c, k, 0.2); }, c => { c.translate(-80, -170); dunes(c, k, 160, 150, 70, 0); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.8 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.3, type: 'wind', gain: 0.3 }, { t: 1.3, type: 'marker', gain: 0.35 },
  { t: 2.6, type: 'swish', gain: 0.3 }, { t: 2.9, type: 'clank', gain: 0.35 }, { t: 4.5, type: 'stamp', gain: 0.5 },
  { t: 5.8, type: 'whoosh', gain: 0.3 }, { t: 6.3, type: 'wind', gain: 0.35 }, { t: 8.0, type: 'zil', gain: 0.3 }, { t: 9.6, type: 'marker', gain: 0.35 },
  { t: 11.45, type: 'pin', gain: 0.4 }, { t: 12.1, type: 'pin', gain: 0.4, pitch: 1.2 }, { t: 12.7, type: 'marker', gain: 0.35 },
  { t: 13.5, type: 'zoom', gain: 0.3 }, { t: 13.6, type: 'stamp', gain: 0.55 },
  { t: 16.2, type: 'whoosh', gain: 0.3 }, { t: 16.8, type: 'pop', gain: 0.35 }, { t: 17.7, type: 'pin', gain: 0.4 },
  { t: 18.9, type: 'paper', gain: 0.4 }, { t: 20.0, type: 'pen', gain: 0.35 }, { t: 22.3, type: 'swish', gain: 0.35 },
  { t: 24.0, type: 'wind', gain: 0.35 }, { t: 25.0, type: 'thud', gain: 0.35 }, { t: 26.0, type: 'thud', gain: 0.3, pitch: 1.2 }, { t: 27.0, type: 'marker', gain: 0.35 },
  { t: 28.2, type: 'rumble', gain: 0.3 }, { t: 29.5, type: 'sparkle', gain: 0.35 }, { t: 30.1, type: 'marker', gain: 0.35 },
  { t: 31.0, type: 'page', gain: 0.4 }, { t: 33.0, type: 'counter', gain: 0.4 },
  { t: 33.9, type: 'zoom', gain: 0.3 }, { t: 34.6, type: 'pin', gain: 0.4 }, { t: 37.36, type: 'stamp', gain: 0.55 },
  { t: 38.4, type: 'scan', gain: 0.35 }, { t: 39.2, type: 'rumble', gain: 0.35 }, { t: 39.5, type: 'wind', gain: 0.35 }, { t: 40.0, type: 'shutter', gain: 0.4 },
  { t: 40.4, type: 'ding', gain: 0.3 }, { t: 41.42, type: 'ding', gain: 0.3, pitch: 1.1 }, { t: 42.46, type: 'ding', gain: 0.3, pitch: 1.2 }, { t: 43.86, type: 'ding', gain: 0.3, pitch: 1.3 }, { t: 44.7, type: 'ding', gain: 0.3, pitch: 1.4 },
  { t: 47.0, type: 'counter', gain: 0.4 }, { t: 49.5, type: 'counter', gain: 0.35, pitch: 1.2 }, { t: 50.4, type: 'marker', gain: 0.35 },
  { t: 51.8, type: 'whoosh', gain: 0.35 }, { t: 52.0, type: 'rumble', gain: 0.3 }, { t: 54.2, type: 'counter', gain: 0.4 }, { t: 56.3, type: 'counter', gain: 0.35, pitch: 1.2 }, { t: 57.0, type: 'applause', gain: 0.3 },
  { t: 58.3, type: 'zoom', gain: 0.3 }, { t: 59.6, type: 'whoosh', gain: 0.35 }, { t: 61.5, type: 'stamp', gain: 0.55 },
  { t: 64.3, type: 'strum', gain: 0.45 }, { t: 65.1, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 100, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.5, mood: 'intro' }, { from: 2.5, to: 10.55, mood: 'groove' }, { from: 10.55, to: 23.9, mood: 'groove' },
    { from: 23.9, to: 30.95, mood: 'drive' }, { from: 30.95, to: 38.3, mood: 'tense' }, { from: 38.3, to: 58.2, mood: 'triumph' },
    { from: 58.2, to: 63.6, mood: 'groove' }, { from: 63.6, to: 68.9, mood: 'end' },
  ],
};
