// "How the Super Soaker Started" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). Lonnie Johnson stays an Ottoman
// miniature; the story is shown on the Vox desk: NASA archive film, the cooling
// diagram, the bathroom nozzle under a magnifying glass, the blueprint, years
// of rejection letters, the Larami deal, the Power Drencher box renamed, a
// 27-million counter.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Lonnie Johnson, a NASA/JPL engineer, was
// building a water-based heat pump in 1982 when a nozzle test on his bathroom
// sink shot water across the room; he built a prototype from PVC pipe and a
// soda bottle; Larami licensed it (1989); sold as the Power Drencher in 1990,
// renamed Super Soaker; about 27 million sold in its first three years
// (Smithsonian Magazine; The Henry Ford; Larami/Hasbro history).
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Super Soaker Started',
  slug: 'super-soaker-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 54.6,
  voice: 'voice.mp3',
  seed: 29,
  captionChars: 18,
  hook: { text: "A rocket scientist's *BATHROOM* accident", label: 'SUPER SOAKER' },
  brandKit: '',
  outro: { at: 52.5 },
};

const LONNIE = { robe: '#2a9c93', robeP: 'cintamani', robePc: '#ecd57a', inner: '#f7eed6', sash: '#c4371f', hat: 'turban', hatColor: '#c4371f', glasses: true, mustache: true, beard: 'short', beardColor: '#2a1c12' };
const SKIN = ['#8a5a3c', '#6f4630'];
// draw a figure with a given skin tone (the palette's skin is swapped just for it)
function person(k, c, x, y, o, skin = SKIN) {
  const s0 = k.P.skin, s1 = k.P.skinShade; k.P.skin = skin[0]; k.P.skinShade = skin[1];
  try { k.figure(c, x, y, o); } finally { k.P.skin = s0; k.P.skinShade = s1; }
}
const KIDS = [['#f1d1a8', '#ddb184'], ['#c68a5e', '#a86c45'], ['#8a5a3c', '#6f4630'], ['#e2b48a', '#c99a6e']];

// ---- props ----
function waterGun(c, k, x, y, s = 1, rot = 0, body = '#2a9c93', tank = '#e0a93a') {
  const P = k.P;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.ellipse(-20, -58, 70, 30, 0, 0, TAU); k.fillStroke(c, tank, P.ink, 2.5);
  c.beginPath(); c.ellipse(-40, -66, 22, 8, -0.2, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill();
  k.rect(c, -30, -94, 20, 10, P.verm, P.ink, 1.5);
  c.beginPath(); c.moveTo(-110, -30); c.lineTo(120, -30); c.lineTo(130, -14); c.lineTo(120, 4); c.lineTo(-90, 4); c.lineTo(-120, -10); c.closePath(); k.fillStroke(c, body, P.ink, 2.5);
  k.rect(c, 128, -20, 22, 14, P.verm, P.ink, 2); k.rect(c, 30, 6, 80, 22, P.verm, P.ink, 2);
  c.beginPath(); c.moveTo(-90, 4); c.lineTo(-60, 4); c.lineTo(-74, 70); c.lineTo(-108, 66); c.closePath(); k.fillStroke(c, body, P.ink, 2.5);
  c.beginPath(); c.moveTo(-50, 4); c.quadraticCurveTo(-38, 26, -54, 34); k.stroke(c, P.ink, 4);
  for (let i = 0; i < 4; i++) k.circle(c, -60 + i * 40, -14, 4, P.goldLight, P.ink, 1);
  c.restore();
}
function blueprint(c, k, w, h, draw = 1) {
  c.fillStyle = '#1f4f86'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1; for (let x = 0; x < w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.save(); c.beginPath(); c.rect(0, 0, w * clamp(draw), h); c.clip();
  c.globalAlpha = 0.95; waterGun(c, k, w / 2, h * 0.58, Math.min(w, h) / 300, 0, 'rgba(255,255,255,0.12)', 'rgba(255,255,255,0.12)');
  c.font = '700 22px PlexMono'; c.fillStyle = '#e8f1ff'; c.fillText('PRESSURIZED WATER GUN — L. JOHNSON', 24, 40);
  c.restore();
}
function sink(c, k, t, flow = 0) {
  const P = k.P;
  k.rect(c, -200, -40, 400, 80, '#f4f1ea', P.ink, 3);
  c.beginPath(); c.ellipse(0, -40, 170, 34, 0, 0, Math.PI); k.fillStroke(c, '#d9e4ea', P.ink, 2);
  k.rect(c, -20, -150, 40, 110, P.grey, P.ink, 2); k.rect(c, -20, -150, 120, 30, P.grey, P.ink, 2); k.rect(c, 96, -146, 26, 22, P.verm, P.ink, 2); // the homemade nozzle
  k.rect(c, -40, 40, 80, 220, '#f4f1ea', P.ink, 3);
  if (flow > 0) { c.strokeStyle = 'rgba(120,190,230,0.9)'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(122, -136); c.quadraticCurveTo(400, -200 - flow * 60, 400 + flow * 500, -120 + Math.sin(t * 20) * 6); c.stroke(); }
}
function bathroom(c, k, w, h) { c.fillStyle = k.pattern(c, 'tiles', '#f4f7f8', '#9fc8d8', 60); c.fillRect(0, 0, w, h); c.fillStyle = '#c9d7dd'; c.fillRect(0, h * 0.78, w, h * 0.22); }
function rocket(c, k, x, y, s, t) {
  const P = k.P; c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -260); c.quadraticCurveTo(60, -180, 50, 40); c.lineTo(-50, 40); c.quadraticCurveTo(-60, -180, 0, -260); k.fillStroke(c, '#f4f1ea', P.ink, 3);
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 48, -20); c.lineTo(sx * 100, 60); c.lineTo(sx * 50, 40); c.closePath(); k.fillStroke(c, P.verm, P.ink, 2.5); }
  k.circle(c, 0, -120, 22, P.lapisLight, P.ink, 2.5);
  for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse((i - 2) * 16, 70 + (t * 300 + i * 40) % 90, 14, 30, 0, 0, TAU); c.fillStyle = i % 2 ? '#ffd43b' : '#f08a24'; c.fill(); }
  c.restore();
}
function box(c, k, name, cross = 0, rename = 0) {
  const P = k.P;
  k.rect(c, -200, -260, 400, 520, P.verm, P.ink, 4); k.rect(c, -180, -240, 360, 160, '#ffd43b', P.ink, 2.5);
  c.font = '400 44px ArchivoBlack'; c.textAlign = 'center'; c.fillStyle = P.ink; c.fillText(name, 0, -150);
  waterGun(c, k, 0, 90, 1.3);
  if (cross > 0) { c.strokeStyle = '#d7342a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-170, -200); c.lineTo(-170 + 340 * cross, -110); c.stroke(); }
  if (rename > 0) { c.save(); c.globalAlpha = clamp(rename * 2); c.translate(0, -60); c.rotate(-0.08); k.rect(c, -190, -40, 380, 80, '#1f4f86', P.ink, 3); c.font = '400 46px ArchivoBlack'; c.fillStyle = '#ffd43b'; c.fillText('SUPER SOAKER', 0, 16); c.restore(); }
}

export const scenes = [
  { // 0.02 "A rocket scientist invented this toy by accident…" — the hook montage
    start: 0, title: 'Super Soaker',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: the water gun slaps on the desk
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 780);
        v.cutout(ctx, W / 2, 790, { w: 880, h: 440, at: -0.1, enter: 'slap', border: 12, rot: -0.06 }, c => waterGun(c, k, 0, 40, 2.9));
        S.fx.impact(ctx, u, 0, W / 2, 780, { r: 300, color: v.VP.ink });
      } },
      { at: 'scientist', trans: 'flashcut', draw(ctx, u, S) { // archive film: a launch
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { k.nightSky(c, 0, 0, w, h, S.t); c.fillStyle = '#3a3a48'; c.fillRect(0, h * 0.86, w, h * 0.14); rocket(c, k, w / 2, h * 0.78 - u * 220, 1.6, S.t); }, { tone: 'bw', label: 'NASA · ARCHIVE' });
      } },
      { at: 'invented', trans: 'slam', draw(ctx, u, S) { // the blueprint
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        v.photo(ctx, W / 2, 740, 840, 560, { rot: 0.02, print: false, caption: 'Blueprint, 1980s' }, (c, w, h) => blueprint(c, k, w, h, tween(u, 0, 0.6)));
      } },
      { at: 'toy', trans: 'whipup', draw(ctx, u, S) { // a lens on the pressure tank
        const { k, W, v } = S;
        const gun = c => { v.board(c, 'cream'); v.cutout(c, W / 2, 780, { w: 860, h: 440, border: 12, rot: 0.03 }, cc => waterGun(cc, k, 0, 40, 2.8, 0, '#c4371f', '#ffd43b')); };
        gun(ctx);
        v.lens(ctx, 420, 690, 170, 1.8, gun, { k: tween(u, 0.02, 0.25), sx: 430, sy: 640, angle: 0.7 });
      } },
      { at: 'accident', trans: 'seal', draw(ctx, u, S) { // ACCIDENT, stamped
        const { k, W, v } = S;
        v.board(ctx, 'grid');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 780);
        v.cutout(ctx, W / 2, 800, { w: 740, h: 520, border: 12 }, c => { c.translate(0, 120); sink(c, k, S.t, 0.6); });
        k.stamp(ctx, 'ACCIDENT', W / 2, 560, 74, tween(u, 0.1, 0.4), -0.15, v.VP.red);
      } },
    ],
  },
  { // 2.96 "in his bathroom."
    start: 2.85, title: 'In His Bathroom', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, ba = S.at('bathroom');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 520, 820, 720, { rot: -0.02, print: { mode: 'color', cell: 6 } }, (c, w, h) => { bathroom(c, k, w, h); c.translate(w / 2 - 60, h * 0.62); sink(c, k, S.t, 0); });
      v.headline(ctx, 'In his *bathroom*', W / 2, 1030, 72, { at: ba, font: v.FONT.head });
    },
  },
  { // 4.62 "In 1982, Lonnie Johnson, an engineer who worked on NASA missions,"
    start: 4.5, title: 'Lonnie Johnson · 1982',
    shots: [
      { trans: 'slide', draw(ctx, u, S) {
        const { k, W, v } = S, yr = S.at('1982'), lo = S.at('Lonnie');
        v.board(ctx, 'kraft');
        v.counter(ctx, W / 2, 230, 1960, 1982, tween(u, yr - 0.1, yr + 0.7), { size: 140, comma: false });
        v.cutout(ctx, W / 2, 1080, { w: 440, h: 780, ox: 220, oy: 760, at: lo - 0.2, enter: 'drop', border: 12 }, c => person(k, c, 0, 0, { ...LONNIE, s: 2.1, armF: [lerp(0.2, 1.3, tween(u, lo, lo + 0.4, ease.outBack)), 0.4], mood: 'happy', look: 0.2 }));
        v.label(ctx, 'LONNIE JOHNSON', 220, 420, 400, 520, tween(u, lo + 0.1, lo + 0.6), { size: 30 });
      } },
      { at: 'NASA', trans: 'filmroll', source: 'NASA / JPL', draw(ctx, u, S) {
        const { k, W, v } = S;
        v.film(ctx, (c, w, h) => { k.nightSky(c, 0, 0, w, h, S.t); k.circle(c, w * 0.7, h * 0.3, 120, '#c9744a', '#3a2418', 2); rocket(c, k, w * 0.35, h * 0.75 - u * 120, 1.2, S.t); }, { tone: 'color', label: 'NASA · JPL' });
        v.label(ctx, 'NASA ENGINEER', 640, 900, 500, 760, tween(u, 0.1, 0.5), { color: v.VP.red, mono: true, size: 32 });
      } },
    ],
  },
  { // 9.56 "is building a cooling system that runs on water."
    start: 9.45, title: 'Cooling With Water', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, co = S.at('cooling'), wa = S.at('water');
      v.board(ctx, 'grid');
      // a Vox diagram: a loop of pipe, water pumped round it
      const loop = [[200, 300], [780, 300], [780, 820], [200, 820], [200, 300]];
      v.marker(ctx, loop, tween(u, 0, co + 0.6), v.VP.ink, 14);
      for (let i = 0; i < 10; i++) { const p = ((u * 0.35 + i / 10) % 1) * 4, sgi = Math.floor(p), f = p - sgi, a = loop[sgi], b = loop[sgi + 1]; if (u > wa) k.circle(ctx, lerp(a[0], b[0], f), lerp(a[1], b[1], f), 12, '#5aa8d8', P.ink, 1.5); }
      v.label(ctx, 'WATER', 490, 200, 490, 300, tween(u, wa, wa + 0.4), { color: v.VP.blue, mono: true, size: 34 });
      v.label(ctx, 'COOLING', 490, 960, 490, 820, tween(u, co, co + 0.4), { mono: true, size: 34 });
      v.cutout(ctx, 490, 560, { w: 260, h: 220, at: 0.2, enter: 'pop', border: 9 }, c => { k.rect(c, -110, -90, 220, 180, P.steel, P.ink, 3); k.circle(c, 0, 0, 50, P.grey, P.ink, 3); c.save(); c.rotate(u * 6); for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); k.rect(c, -6, -46, 12, 40, P.ink, P.ink, 1); } c.restore(); });
      v.headline(ctx, 'A heat pump that runs on *water*', W / 2, 1010, 54, { at: wa - 0.2, font: v.FONT.head, maxW: 860 });
    },
  },
  { // 13.02 "He tests a homemade nozzle on his bathroom sink."
    start: 12.9, title: 'The Bathroom Test', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, nz = S.at('nozzle'), sk = S.at('sink');
      const scene = c => { bathroom(c, k, W, 1060); c.save(); c.translate(W / 2 - 120, 700); sink(c, k, S.t, 0); c.restore(); };
      scene(ctx);
      person(k, ctx, 180, 1060, { ...LONNIE, s: 1.4, armF: [1.5, 0.3], look: 0.3 });
      v.lens(ctx, 600, 380, 170, 2.2, scene, { k: tween(u, nz - 0.2, nz + 0.1), sx: W / 2 - 120 + 110, sy: 700 - 136, angle: 0.9 });
      v.label(ctx, 'HOMEMADE NOZZLE', 640, 140, 600, 260, tween(u, nz + 0.1, nz + 0.6), { color: v.VP.red, mono: true, size: 30 });
      v.label(ctx, 'BATHROOM SINK', 260, 520, 360, 640, tween(u, sk, sk + 0.5), { mono: true, size: 28 });
    },
  },
  { // 16.38 "Whoosh! A blast of water shoots across the room."
    start: 16.3, title: 'Whoosh!', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, wh = S.at('Whoosh'), sh = S.at('shoots');
      S.fx.shake(ctx, u, wh, 12, 0.5);
      bathroom(ctx, k, W, 1060);
      ctx.save(); ctx.translate(200, 720); sink(ctx, k, S.t, tween(u, wh, sh + 0.6, ease.outCubic)); ctx.restore();
      S.fx.speedLines(ctx, u, wh, sh + 1.2, { color: '#5aa8d8' });
      if (u > sh + 0.3) S.fx.burst(ctx, u, sh + 0.4, 960, 600, { kind: 'ink', n: 16, colors: ['#5aa8d8', '#9fd0ee'] });
      v.headline(ctx, '*WHOOSH!*', W / 2, 230, 130, { at: wh, font: v.FONT.block });
      v.arrow(ctx, 320, 880, 860, 860, tween(u, sh, sh + 0.6), v.VP.red, 10, -0.15);
      v.label(ctx, 'ACROSS THE ROOM', 600, 980, 600, 880, tween(u, sh + 0.3, sh + 0.8), { mono: true, size: 28, color: v.VP.red });
    },
  },
  { // 20.28 "This would make an amazing water gun."
    start: 20.15, title: 'The Idea', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, am = S.at('amazing');
      v.board(ctx, 'grid');
      v.photo(ctx, W / 2, 520, 820, 560, { rot: -0.02, print: false, caption: 'An idea on paper' }, (c, w, h) => blueprint(c, k, w, h, tween(u, 0.1, 1.6)));
      v.headline(ctx, 'An *amazing* water gun', W / 2, 1000, 66, { at: am, font: v.FONT.head });
    },
  },
  { // 22.94 "He builds a prototype,"
    start: 22.85, title: 'The Prototype', trans: 'cut', source: 'The Henry Ford',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, pr = S.at('prototype');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 640, { w: 860, h: 420, at: 0.05, enter: 'drop', border: 12, rot: -0.03 }, c => {
        k.rect(c, -380, -30, 600, 50, '#e9e4d8', P.ink, 3); k.rect(c, 220, -24, 50, 38, P.grey, P.ink, 2); // PVC pipe
        c.beginPath(); c.ellipse(-120, -110, 110, 60, 0, 0, TAU); k.fillStroke(c, 'rgba(140,200,150,0.6)', P.ink, 3); k.rect(c, -20, -130, 40, 30, P.verm, P.ink, 2); // soda bottle
        k.rect(c, -340, 20, 60, 140, '#c9bfa8', P.ink, 3);
      });
      v.label(ctx, 'PVC PIPE', 260, 900, 300, 680, tween(u, pr, pr + 0.4), { mono: true, size: 28 });
      v.label(ctx, 'SODA BOTTLE', 640, 280, 540, 470, tween(u, pr + 0.25, pr + 0.65), { mono: true, size: 28 });
      v.headline(ctx, 'The *prototype*', W / 2, 1010, 74, { at: pr, font: v.FONT.head });
    },
  },
  { // 24.76 "but it takes years to get a toy company on board. He keeps pushing."
    start: 24.65, title: 'Years of "No"',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { v } = S;
        v.board(ctx, 'cork');
        for (let i = 0; i < 6; i++) {
          const at = 0.3 + i * 0.4, x = 180 + (i % 3) * 300, y = 300 + Math.floor(i / 3) * 420;
          v.clipping(ctx, x, y, 260, 230, { kind: 'ledger', headline: 'NO', headSize: 70, lines: ['Re: your toy', 'not for us'], at, enter: 'slap', rot: (i % 2 ? 1 : -1) * 0.08, seed: i + 7, tape: false, u });
          if (u > at + 0.2) v.pin(ctx, x, y - 105, v.VP.red, 12);
        }
      } },
      { at: 'keeps', trans: 'push', draw(ctx, u, S) { // the years go by; he keeps pushing
        const { k, W, v } = S, pu = S.at('pushing');
        v.board(ctx, 'grid');
        v.timeline(ctx, 120, 420, 760, 1982, 1990, tween(u, 0, 0.5), [{ y: 1982, text: 'idea', k: 1 }, { y: 1989, text: 'still going', k: tween(u, pu, pu + 0.4), color: v.VP.red }], { step: 1 });
        person(k, ctx, lerp(120, 560, tween(u, 0, 1.3)), 1040, { ...LONNIE, s: 1.5, walk: u * 8, mood: 'happy', armF: [1.4, 1.4] });
        v.headline(ctx, 'He keeps *pushing*', W / 2, 180, 74, { at: pu - 0.2, font: v.FONT.head });
      } },
    ],
  },
  { // 29.48 "Finally, a company called Larami says yes."
    start: 29.35, title: 'Larami Says Yes', trans: 'stack', source: 'Larami Corp. license (1989)',
    draw(ctx, u, S) {
      const { k, W, v } = S, la = S.at('Larami'), ye = S.at('yes');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.4)), W / 2, 520);
      v.clipping(ctx, W / 2, 470, 760, 620, { kind: 'pamphlet', masthead: 'License Agreement', date: 'LARAMI CORP. · 1989', headline: 'Water gun\nby L. Johnson', headSize: 52, lines: ['The company agrees to', 'make and sell the toy.'], hiLine: 0, hiK: tween(u, la, la + 0.5), rot: 0.02, at: 0, enter: 'drop' });
      k.stamp(ctx, 'YES', 760, 700, 80, tween(u, ye, ye + 0.3), -0.2, v.VP.red);
      person(k, ctx, 200, 1060, { ...LONNIE, s: 1.1, armF: [lerp(0.3, 2.6, tween(u, ye, ye + 0.3, ease.outBack)), 0.3], mood: u > ye ? 'happy' : 'calm' });
    },
  },
  { // 33.08 "In 1990, it hits stores as the Power Drencher."
    start: 32.95, title: 'Power Drencher · 1990', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, yr = S.at('1990'), pd = S.at('Power');
      v.board(ctx, 'grid');
      v.counter(ctx, 780, 230, 1989, 1990, tween(u, yr - 0.1, yr + 0.5), { size: 110, comma: false });
      v.cutout(ctx, 360, 640, { w: 460, h: 580, at: pd - 0.3, enter: 'up', border: 12, rot: -0.04 }, c => box(c, k, 'POWER DRENCHER'));
      v.label(ctx, 'IN STORES', 780, 640, 560, 520, tween(u, pd + 0.2, pd + 0.6), { color: v.VP.red, mono: true, size: 30 });
    },
  },
  { // 37.08 "Then it gets a new name, the Super Soaker."
    start: 36.95, title: 'A New Name', trans: 'whipup',
    draw(ctx, u, S) {
      const { k, W, v } = S, nm = S.at('name'), su = S.at('Super');
      v.board(ctx, 'kraft');
      S.fx.punch(ctx, u, su, 0.06, 0.4, W / 2, 600);
      v.cutout(ctx, W / 2, 600, { w: 460, h: 580, border: 12, rot: 0.02 }, c => box(c, k, 'POWER DRENCHER', tween(u, nm, nm + 0.4), tween(u, su - 0.1, su + 0.2)));
      v.headline(ctx, 'A new *name*', W / 2, 1010, 74, { at: nm, font: v.FONT.head });
      if (u > su) S.fx.burst(ctx, u, su + 0.05, W / 2, 500, { kind: 'stars', n: 12 });
    },
  },
  { // 40.40 "In three years, Larami sells about 27 million of them."
    start: 40.3, title: 'About 27 Million', source: 'Larami / Hasbro sales figures',
    shots: [
      { trans: 'slam', draw(ctx, u, S) { // three years
        const { W, v } = S, ye = S.at('years');
        v.board(ctx, 'grid');
        v.timeline(ctx, 120, 560, 760, 1989, 1994, tween(u, 0, 0.4), [{ y: 1990, text: 'launch', k: tween(u, 0.1, 0.4) }, { y: 1993, text: '3 years', k: tween(u, ye, ye + 0.4), color: v.VP.red }], { step: 1 });
        v.arrow(ctx, 330, 470, 700, 470, tween(u, ye, ye + 0.6), v.VP.red, 9, -0.25);
      } },
      { at: 'sells', trans: 'stack', draw(ctx, u, S) { // the guns pile up, the counter runs
        const { k, W, v } = S, mi = S.at('27');
        v.board(ctx, 'cork');
        const n = Math.floor(clamp((u - 0.1) / 2.4) * 24);
        for (let i = 0; i < n; i++) v.cutout(ctx, 120 + (i % 6) * 150, 520 + Math.floor(i / 6) * 130, { w: 170, h: 110, border: 6, rot: (i % 3 - 1) * 0.1, jitter: 0.5 }, c => waterGun(c, k, 0, 15, 0.6, 0, ['#2a9c93', '#c4371f', '#20408f', '#e0a93a'][i % 4]));
        v.cutout(ctx, W / 2, 260, { w: 760, h: 260, border: 0, jitter: 0.4 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-370, -120, 740, 240); });
        v.counter(ctx, W / 2, 250, 0, 27000000, tween(u, mi - 0.6, mi + 0.8), { size: 110, label: 'sold in 3 years (approx.)' });
      } },
    ],
  },
  { // 45.44 "A science experiment that soaked a whole generation."
    start: 45.35, title: 'A Soaked Generation',
    shots: [
      { trans: 'flashcut', draw(ctx, u, S) { // the experiment
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { bathroom(c, k, w, h); c.translate(w / 2 - 80, h * 0.66); sink(c, k, S.t, 0.8); }, { tone: 'sepia', label: 'THE EXPERIMENT · 1982' });
      } },
      { at: 'soaked', trans: 'whip', draw(ctx, u, S) { // a whole generation
        const { k, P, W, v } = S, ge = S.at('generation');
        v.board(ctx, 'lapis');
        for (let i = 0; i < 4; i++) {
          const x = 140 + i * 230, f = i % 2 ? -1 : 1;
          v.cutout(ctx, x, 1060, { w: 260, h: 480, ox: 130, oy: 460, at: i * 0.08, enter: 'up', border: 8 }, c => person(k, c, 0, 0, { robe: ['#c4371f', '#ffd43b', '#2a9c93', '#f08a24'][i], inner: '#f7eed6', hat: 'cap', hatColor: '#20408f', s: 1.15, face: f, armF: [1.6, 0.3], mood: 'happy', hold: cc => waterGun(cc, k, 30, -6, 0.32, 0, ['#2a9c93', '#c4371f', '#20408f', '#e0a93a'][i]) }, KIDS[i]));
          if (u > 0.4 + i * 0.15) { ctx.strokeStyle = 'rgba(140,200,235,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + f * 60, 720); ctx.quadraticCurveTo(x + f * 200, 560 - Math.sin(u * 6 + i) * 20, x + f * 320, 700); ctx.stroke(); }
        }
        v.headline(ctx, 'A whole *generation*', W / 2, 220, 76, { at: ge - 0.2, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 50.64 outro
    start: 50.5, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1060, { w: 560, h: 280, at: 0.6, enter: 'up', border: 10 }, c => waterGun(c, k, 0, 30, 1.7));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 0.6, type: 'rumble', gain: 0.3 }, { t: 1.4, type: 'pen', gain: 0 }, { t: 2.0, type: 'marker', gain: 0.3 },
  { t: 3.3, type: 'drip', gain: 0.35 }, { t: 4.8, type: 'counter', gain: 0.4 }, { t: 6.1, type: 'pin', gain: 0.4 },
  { t: 10.3, type: 'marker', gain: 0.35 }, { t: 11.9, type: 'bubble', gain: 0.35 }, { t: 14.1, type: 'zoom', gain: 0.3 }, { t: 14.6, type: 'marker', gain: 0.35 },
  { t: 16.4, type: 'whoosh', gain: 0.7 }, { t: 16.45, type: 'waves', gain: 0.35 }, { t: 18.8, type: 'splat', gain: 0.4 }, { t: 18.85, type: 'glass', gain: 0.3 },
  { t: 21.0, type: 'pen', gain: 0 }, { t: 21.6, type: 'marker', gain: 0.4 },
  { t: 23.5, type: 'clank', gain: 0.4 }, { t: 23.8, type: 'marker', gain: 0.3 },
  ...[25.05, 25.5, 25.95, 26.4, 26.85].map((t, i) => ({ t, type: 'stamp', gain: 0.32, pitch: 1 + i * 0.05 })), { t: 28.2, type: 'footsteps', gain: 0.35 },
  { t: 31.0, type: 'marker', gain: 0.4 }, { t: 32.0, type: 'stamp', gain: 0.55 }, { t: 32.1, type: 'applause', gain: 0.25 },
  { t: 33.2, type: 'counter', gain: 0.4 }, { t: 35.6, type: 'pop', gain: 0.4 },
  { t: 37.9, type: 'marker', gain: 0.45 }, { t: 38.9, type: 'sparkle', gain: 0.45 },
  { t: 41.5, type: 'counter', gain: 0.55 }, { t: 43.5, type: 'coins', gain: 0.4 },
  { t: 47.3, type: 'waves', gain: 0.35 }, { t: 47.4, type: 'crowd', gain: 0.3 },
  { t: 50.9, type: 'strum', gain: 0.45 },
].filter(s => s.gain > 0);

export const music = {
  kit: 'vox', bpm: 112, root: 'E', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 2.9, mood: 'intro' }, { from: 2.9, to: 16.3, mood: 'groove' }, { from: 16.3, to: 22.8, mood: 'drive' }, { from: 22.8, to: 29.3, mood: 'sad' },
    { from: 29.3, to: 45.3, mood: 'triumph' }, { from: 45.3, to: 50.5, mood: 'groove' }, { from: 50.5, to: 54.6, mood: 'end' },
  ],
};
