// "How Bubble Wrap Started" — OTTOMAN VOX (rebuilt by hand from the 2D OTTOMAN
// short in ../bubble-wrap/: same voice and word timings). The two engineers
// stay Ottoman miniatures; the evidence is shown Vox-style: a map of
// Hawthorne, cut-outs on the desk, a magnifying glass on the bubbles, archive
// prints, a timeline to 1960, the IBM 1401, a world map of packages.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked): Alfred Fielding and Marc Chavannes sealed two
// shower curtains together in 1957 in Hawthorne, New Jersey, and tried to sell
// it as textured wallpaper, then as greenhouse insulation; they founded Sealed
// Air in 1960; IBM announced the 1401 in 1959 and became their first big
// customer (Sealed Air company history; Smithsonian Magazine).
import { clamp, lerp, ease, tween, TAU, pop } from '../../lib/core.mjs';
import { land, interior, ENG } from '../../styles/ottoman/scenes.mjs';

export const meta = {
  title: 'How Bubble Wrap Started',
  slug: 'bubble-wrap-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 59.0,
  voice: 'voice.mp3',
  seed: 23,
  captionChars: 18,
  hook: { text: 'This was meant for your *WALLS*', label: 'BUBBLE WRAP' },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 56.75 },
};

// ---- props drawn for this story ----
const HAWTHORNE = [-74.15, 40.95];
// a living-room wall papered with bubbles (the 1957 "textured wallpaper")
function bubbleWall(c, k, w, h, t, o = {}) {
  const P = k.P;
  c.fillStyle = '#e9e2cf'; c.fillRect(0, 0, w, h);
  k.bubbleSheet(c, 0, 0, w, h * 0.8, 15, { tint: 'rgba(210,232,240,0.6)' });
  c.fillStyle = P.brown; c.fillRect(0, h * 0.8, w, h * 0.2); k.rect(c, 0, h * 0.8, w, 14, P.brownLight, P.ink, 2);
  if (o.frame !== false) { // a framed miniature hanging on the bubbles
    k.rect(c, w / 2 - 90, h * 0.18, 180, 220, P.goldLight, P.ink, 3); k.rect(c, w / 2 - 70, h * 0.18 + 20, 140, 180, P.lapisLight, P.ink, 2);
    k.tulip(c, w / 2, h * 0.18 + 190, 1.4, P.verm, 0, t);
  }
  if (o.sofa !== false) { k.rect(c, w * 0.12, h * 0.62, w * 0.76, h * 0.18, P.verm, P.ink, 3); k.rect(c, w * 0.1, h * 0.56, w * 0.12, h * 0.24, P.vermDark, P.ink, 3); k.rect(c, w * 0.78, h * 0.56, w * 0.12, h * 0.24, P.vermDark, P.ink, 3); }
}
// a glass greenhouse wrapped in bubble insulation (base at 0,0, ~460 wide)
function greenhouse(c, k, wrap = 1, slide = 0) {
  const P = k.P;
  k.rect(c, -230, -260, 460, 260, 'rgba(200,235,240,0.7)', P.ink, 3);
  for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-230 + i * 460 / 6, -260); c.lineTo(-230 + i * 460 / 6, 0); k.stroke(c, P.goldDark, 3); }
  c.beginPath(); c.moveTo(-250, -260); c.quadraticCurveTo(0, -470, 250, -260); c.closePath(); k.fillStroke(c, 'rgba(200,235,240,0.75)', P.ink, 3);
  for (let i = 0; i < 6; i++) k.tulip(c, -190 + i * 76, -10, 1.0, [P.verm, P.ochre, P.pink][i % 3]);
  if (wrap > 0) {
    c.save(); c.translate(slide * 90, lerp(-520, 0, wrap) + slide * 360); c.rotate(slide * 0.4); c.globalAlpha *= 1 - slide * 0.35;
    k.bubbleSheet(c, -245, -300, 490, 300 * (1 - slide * 0.4), 15, { tint: 'rgba(205,232,242,0.55)' });
    c.restore();
  }
}
// a cardboard box with a bubble-wrapped IBM 1401 inside it
function packedBox(c, k, wrapK, t) {
  const P = k.P;
  k.ibm1401(c, 0, 0, 0.62, t, 0);
  if (wrapK > 0) { c.save(); c.globalAlpha *= clamp(wrapK * 2); k.bubbleSheet(c, -190, -205 * clamp(wrapK), 380, 220 * clamp(wrapK), 13, { tint: 'rgba(210,235,245,0.55)' }); c.restore(); }
  k.poly(c, [[-220, 20], [220, 20], [200, 90], [-200, 90]], '#c49a63', P.ink, 3);
  c.font = '900 30px Deco'; c.fillStyle = P.vermDark; c.textAlign = 'center'; c.fillText('FRAGILE', 0, 66);
}

export const scenes = [
  { // 0.00 "This was supposed to go on your walls." — the hook: B-roll on every key word
    start: 0, title: 'Bubble Wrap',
    shots: [
      { draw(ctx, u, S) { // the subject BIG on frame 0: a sheet of bubble wrap slaps on the desk
        const { k, W, v } = S;
        v.board(ctx, 'kraft');
        S.cam(lerp(1.1, 1.03, tween(u, 0, 0.4, ease.outCubic)), W / 2, 760);
        v.cutout(ctx, W / 2, 760, { w: 820, h: 540, at: -0.1, enter: 'slap', border: 12, rot: -0.04 }, c => k.bubbleSheet(c, -390, -250, 780, 500, 32, { tint: 'rgba(205,232,242,0.7)' }));
        S.fx.impact(ctx, u, 0, W / 2, 780, { r: 300, color: v.VP.ink });
      } },
      { at: 'supposed', trans: 'flashcut', draw(ctx, u, S) { // archive film: a 1950s living room, papered with bubbles
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.save(); c.translate(w / 2, h / 2); const z = lerp(1.0, 1.1, u / 0.5); c.scale(z, z); c.translate(-w / 2, -h / 2); bubbleWall(c, k, w, h, S.t); c.restore(); }, { tone: 'sepia', label: 'NEW JERSEY · 1957' });
      } },
      { at: 'go', trans: 'slam', draw(ctx, u, S) { // the magnifying glass on the bubbles
        const { k, W, H, v } = S;
        const wall = c => { v.board(c, 'cream'); v.photo(c, W / 2, 700, 820, 620, { rot: -0.02, caption: 'Textured wallpaper, 1957', print: { mode: 'color', cell: 6 } }, (cc, w, h) => bubbleWall(cc, k, w, h, S.t, { sofa: false })); };
        wall(ctx);
        v.lens(ctx, 620, 720, 180, 2.0, wall, { k: tween(u, 0.02, 0.25), sx: 470, sy: 640, angle: 0.75 });
      } },
      { at: 'walls', trans: 'seal', draw(ctx, u, S) { // the payoff: WALLPAPER, circled
        const { k, P, W, v } = S;
        v.board(ctx, 'grid');
        S.fx.punch(ctx, u, 0.05, 0.05, 0.4, W / 2, 760);
        v.cutout(ctx, W / 2, 760, { w: 760, h: 560, border: 12, rot: 0.03 }, c => { c.translate(-370, -270); bubbleWall(c, k, 740, 540, S.t); });
        v.circle(ctx, W / 2, 660, 330, 210, tween(u, 0.25, 0.75));
        v.label(ctx, 'WALLPAPER', 230, 500, 330, 590, tween(u, 0.4, 0.9), { color: v.VP.red, mono: true, size: 34 });
      } },
    ],
  },
  { // 2.64 "Hawthorne, New Jersey."
    start: 2.45, title: 'Hawthorne, N.J.', trans: 'push', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, hw = S.at('Hawthorne'), nj = S.at('New');
      S.cam(lerp(1.25, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-74.4, 40.6], span: 5.5, detail: '50m', highlight: { 'United States of America': '#efe6c9' },
        cities: [{ at: HAWTHORNE, name: 'Hawthorne', k: tween(u, hw - 0.1, hw + 0.4), dy: -60 }, { at: [-74.0, 40.71], name: 'New York', k: tween(u, nj, nj + 0.4), dy: 54 }] });
      v.cutout(ctx, 760, 980, { w: 260, h: 380, ox: 130, oy: 360, at: nj + 0.1, enter: 'up', border: 10 }, c => k.waterTower(c, 0, 0, 1.9, 'HAWTHORNE'));
      v.headline(ctx, '*New Jersey*', 300, 960, 70, { at: nj + 0.05, font: v.FONT.head });
    },
  },
  { // 4.66 "Two engineers, Alfred Fielding and Marc Chavannes,"
    start: 4.55, title: 'Two Engineers', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, aA = S.at('Alfred'), aM = S.at('Marc'), two = S.at('Two');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.2)), W / 2, 640);
      v.headline(ctx, '*2* engineers', W / 2, 150, 76, { at: two, font: v.FONT.head });
      v.cutout(ctx, 270, 1060, { w: 420, h: 780, ox: 210, oy: 760, at: aA - 0.15, enter: 'drop', border: 12, rot: -0.03 }, c => k.figure(c, 0, 0, { ...ENG.fielding, s: 2.05, face: 1, mood: 'happy', armF: [lerp(0.2, 1.3, tween(u, aA, aA + 0.4, ease.outBack)), 0.6], look: 0.3 }));
      v.cutout(ctx, 690, 1070, { w: 420, h: 780, ox: 210, oy: 760, at: aM - 0.15, enter: 'drop', border: 12, rot: 0.03 }, c => k.figure(c, 0, 0, { ...ENG.chavannes, s: 2.05, face: -1, mood: 'happy', armF: [0.6, lerp(0.2, 1.4, tween(u, aM, aM + 0.4, ease.outBack))], look: -0.3 }));
      v.label(ctx, 'ALFRED FIELDING', 250, 300, 260, 420, tween(u, aA + 0.1, aA + 0.6), { size: 30 });
      v.label(ctx, 'MARC CHAVANNES', 560, 330, 680, 440, tween(u, aM + 0.1, aM + 0.6), { size: 30 });
    },
  },
  { // 7.92 "heat-sealed two plastic shower curtains together."
    start: 7.8, title: 'Two Curtains', trans: 'swipe', source: 'Sealed Air company history',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, ht = S.at('heat'), sh = S.at('shower'), tg = S.at('together');
      v.board(ctx, 'grid');
      const join = tween(u, tg - 0.3, tg + 0.2, ease.outBack);
      v.cutout(ctx, lerp(250, 400, join), 640, { w: 330, h: 640, at: sh - 0.3, enter: 'left', border: 10, rot: -0.04 }, c => k.curtain(c, -150, -300, 300, 600, S.t, 'rgba(120,190,200,0.75)', P.verm));
      v.cutout(ctx, lerp(690, 540, join), 650, { w: 330, h: 640, at: sh - 0.15, enter: 'right', border: 10, rot: 0.04 }, c => k.curtain(c, -150, -300, 300, 600, S.t, 'rgba(230,180,190,0.75)', P.lapis));
      v.headline(ctx, '*heat* + 2 curtains', W / 2, 140, 64, { at: ht, font: v.FONT.head });
      if (u > tg) { S.fx.impact(ctx, u, tg + 0.15, W / 2 + 5, 640, { r: 180, color: v.VP.red }); S.fx.burst(ctx, u, tg + 0.15, W / 2, 640, { kind: 'smoke', n: 8 }); }
      v.arrow(ctx, 160, 990, 400, 860, tween(u, ht, ht + 0.4), v.VP.red, 9, 0.3);
      v.arrow(ctx, 780, 990, 560, 860, tween(u, ht + 0.1, ht + 0.5), v.VP.red, 9, -0.3);
    },
  },
  { // 11.12 "Air gets trapped inside. Tiny bubbles."
    start: 11.0, title: 'Air, Trapped', trans: 'slam',
    draw(ctx, u, S) {
      const { k, W, H, v } = S, tr = S.at('trapped'), ti = S.at('Tiny');
      v.board(ctx, 'slate');
      const grow = tween(u, tr - 0.2, ti + 0.4);
      const sheet = c => { v.board(c, 'slate'); k.bubbleSheet(c, 70, 260, W - 140, 640, 24, { tint: 'rgba(205,232,242,0.45)', appear: (i, j) => clamp(grow * 2.2 - (i + j) * 0.09) }); };
      sheet(ctx);
      v.lens(ctx, 520, 600, 200, 2.3, sheet, { k: tween(u, ti - 0.15, ti + 0.15), sx: 400, sy: 520, angle: 0.8 });
      v.headline(ctx, 'Air, *trapped*', W / 2, 150, 78, { at: tr, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 14.78 "Their big idea? Textured wallpaper."
    start: 14.6, title: 'Idea 1: Wallpaper', trans: 'stack', source: 'Smithsonian Magazine',
    draw(ctx, u, S) {
      const { k, W, v } = S, tx = S.at('Textured'), wp = S.at('wallpaper');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 3.0)), W / 2, 620);
      v.photo(ctx, W / 2, 600, 780, 640, { rot: -0.025, caption: 'Textured wallpaper', print: { mode: 'color', cell: 6 } }, (c, w, h) => bubbleWall(c, k, w, h, S.t));
      v.headline(ctx, 'Idea #1: *wallpaper*', W / 2, 1000, 70, { at: tx, font: v.FONT.head });
      v.highlight(ctx, 240, 140, 460, 60, tween(u, wp, wp + 0.4));
      v.timeline(ctx, 130, 150, 680, 1955, 1965, tween(u, 0, 0.5), [{ y: 1957, text: 'invented', k: tween(u, 0.2, 0.6) }], { step: 1 });
    },
  },
  { // 17.92 "Nobody bought it."
    start: 17.8, title: 'Nobody Bought It', trans: 'cut',
    draw(ctx, u, S) {
      const { k, W, v } = S, nb = S.at('Nobody'), bt = S.at('bought');
      S.fx.shake(ctx, u, bt + 0.1, 9, 0.35);
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 560, 780, 640, { rot: -0.025, print: { mode: 'duo', cell: 6 } }, (c, w, h) => bubbleWall(c, k, w, h, S.t));
      v.cross(ctx, W / 2, 560, 300, tween(u, bt, bt + 0.35));
      v.counter(ctx, W / 2, 990, 3, 0, tween(u, nb, nb + 0.5), { size: 110, label: 'buyers', hi: v.VP.red });
    },
  },
  { // 19.24 "So they tried again. Greenhouse insulation."
    start: 19.1, title: 'Idea 2: Greenhouses', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ag = S.at('again'), gh = S.at('Greenhouse');
      v.dolly(ctx, [
        { z: 3, blur: 3, draw: c => land(c, { ...S, W: W + 400, H: H + 200 }, { horizon: 380, seed: 9, clouds: 2 }) },
        { z: 1, draw: c => { v.cutout(c, W / 2, 900, { w: 560, h: 560, ox: 280, oy: 520, at: 0.1, enter: 'up', border: 11 }, cc => greenhouse(cc, k, tween(u, gh - 0.2, gh + 0.5, ease.outBounce), 0)); } },
        { z: 0.6, blur: 3, draw: c => { for (let i = 0; i < 5; i++) k.tulip(c, -40 + i * 260, H + 100, 3.8, [P.verm, P.ochre, P.pink][i % 3]); } },
      ], { from: [W / 2, H / 2, 1.0], to: [W / 2, H / 2 - 40, 1.12], a: 0, b: 3.3 });
      v.headline(ctx, 'Idea #2: *greenhouses*', W / 2, 150, 66, { at: gh, font: v.FONT.head });
      v.label(ctx, 'BUBBLE INSULATION', 640, 300, 560, 470, tween(u, gh + 0.3, gh + 0.8), { mono: true, size: 28 });
    },
  },
  { // 22.70 "That flopped too."
    start: 22.55, title: 'It Flopped', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fl = S.at('flopped');
      S.fx.shake(ctx, u, fl + 0.15, 10, 0.4);
      v.board(ctx, 'grid');
      const sales = v.line(ctx, 130, 220, 680, 560, [[0, 0.1], [0.3, 0.18], [0.55, 0.24], [0.75, 0.12], [1, 0.03]], tween(u, 0.05, fl + 0.4), { xLabels: [[0, 'WALLPAPER'], [1, 'GREENHOUSES']] });
      v.cutout(ctx, 520, 1060, { w: 520, h: 420, ox: 260, oy: 400, border: 10, rot: 0.04 }, c => greenhouse(c, k, 1, tween(u, fl, fl + 0.8, ease.inCubic)));
      k.stamp(ctx, 'FLOP', 760, 380, 70, tween(u, fl + 0.1, fl + 0.4), -0.2, v.VP.red);
    },
  },
  { // 24.38 "Most people would quit here. They didn't."
    start: 24.25, title: 'The Crossroads', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, qt = S.at('quit'), dn = S.at('didn'), up = tween(u, dn - 0.1, dn + 0.4, ease.outBack);
      v.board(ctx, 'cork');
      v.headline(ctx, 'Most people would *quit*', W / 2, 160, 66, { at: qt - 0.2, font: v.FONT.head });
      for (const [x, e, f] of [[300, ENG.fielding, 1], [650, ENG.chavannes, -1]]) v.cutout(ctx, x, lerp(1080, 1040, up), { w: 380, h: 740, ox: 190, oy: 720, border: 11, rot: f * lerp(0.08, 0, up) }, c => k.figure(c, 0, 0, { ...e, s: 1.9, face: f, mood: u > dn ? 'happy' : 'sad', armF: u > dn ? [2.3 * up, 0.4] : [0.1, 0.1], look: u > dn ? 0 : 0.7 }));
      if (u > dn) v.headline(ctx, 'They *didn’t*.', W / 2, 300, 72, { at: dn + 0.1, font: v.FONT.head, color: v.VP.red });
    },
  },
  { // 27.46 "They started a company. Sealed Air."
    start: 27.35, title: 'Sealed Air', source: 'Sealed Air Corporation (founded 1960)',
    shots: [
      { trans: 'swipe', draw(ctx, u, S) { // the timeline runs to 1960
        const { W, v } = S, co = S.at('company');
        v.board(ctx, 'grid');
        S.cam(lerp(1.0, 1.25, tween(u, co, co + 1.0)), lerp(W / 2, 720, tween(u, co, co + 1.0)), 560);
        v.timeline(ctx, 100, 600, 800, 1955, 1962, tween(u, 0, 0.5), [{ y: 1957, text: 'wallpaper', k: tween(u, 0.1, 0.4) }, { y: 1960, text: 'company', k: tween(u, co - 0.1, co + 0.3), color: v.VP.red }], { step: 1 });
      } },
      { at: 'Sealed', trans: 'seal', draw(ctx, u, S) { // the name is stamped like a sultan's seal
        const { k, P, W, v } = S;
        v.board(ctx, 'lapis');
        S.fx.punch(ctx, u, 0.05, 0.06, 0.4, W / 2, 520);
        k.seal(ctx, W / 2, 520, 230, ' SEALED AIR · HAWTHORNE · 1960 ·', 'SEALED\nAIR', tween(u, 0, 0.5), P.verm);
        v.headline(ctx, '*Sealed Air*', W / 2, 900, 96, { at: 0.35, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 30.68 "Then a marketer on their team spotted a problem."
    start: 30.55, title: 'A Problem Spotted', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, mk = S.at('marketer'), pr = S.at('problem');
      v.board(ctx, 'kraft');
      const desk = c => {
        v.board(c, 'kraft');
        v.clipping(c, 330, 420, 460, 520, { kind: 'ledger', headline: 'SALES', headSize: 46, lines: ['wallpaper ...... 0', 'greenhouses .... 0', 'new idea? ....'], rot: -0.05, tape: false, seed: 4 });
        v.photo(c, 690, 560, 360, 420, { rot: 0.06, caption: 'IBM, 1959', print: { mode: 'duo', cell: 5 } }, (cc, w, h) => { cc.fillStyle = '#e8e1cc'; cc.fillRect(0, 0, w, h); k.ibm1401(cc, w / 2 + 20, h - 40, 0.62, S.t, 0); });
      };
      desk(ctx);
      v.cutout(ctx, 220, 1100, { w: 320, h: 600, ox: 160, oy: 580, at: mk - 0.2, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { robe: '#3d6b4f', robeP: 'dots', robePc: '#b9c98a', inner: '#f7eed6', sash: '#26221e', hat: 'turban', hatColor: '#f7eed6', beard: 'short', s: 1.6, face: 1, armF: [1.6, 0.4], look: 0.4, mood: 'happy' }));
      v.lens(ctx, 690, 600, 150, 1.8, desk, { k: tween(u, pr - 0.4, pr), sx: 690, sy: 560, angle: 0.9 });
      v.label(ctx, 'THE MARKETER', 380, 760, 260, 640, tween(u, mk + 0.1, mk + 0.6), { size: 28 });
      v.circle(ctx, 690, 600, 200, 190, tween(u, pr, pr + 0.5));
    },
  },
  { // 33.72 "IBM was about to ship its new 1401 computer."
    start: 33.6, title: 'IBM 1401 · 1959', trans: 'push', source: 'IBM archives (1401 announced 1959)',
    draw(ctx, u, S) {
      const { k, W, v } = S, ibm = S.at('IBM'), n = S.at('1401'), sh = S.at('ship');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.12, tween(u, 0, 3.8)), W / 2, 560);
      v.photo(ctx, W / 2, 520, 820, 620, { rot: 0.02, caption: 'The IBM 1401', print: { mode: 'duo', cell: 6 }, at: 0, enter: 'drop' }, (c, w, h) => { c.fillStyle = '#e8e1cc'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfc6ae'; c.fillRect(0, h * 0.82, w, h * 0.18); k.ibm1401(c, w / 2 + 30, h * 0.85, 1.05, S.t, 0); });
      v.counter(ctx, W / 2, 1010, 0, 1401, tween(u, n - 0.5, n + 0.3), { size: 120, comma: false, label: 'IBM model' });
      v.label(ctx, 'READY TO SHIP', 720, 190, 640, 290, tween(u, sh, sh + 0.5), { color: v.VP.red, mono: true, size: 28 });
    },
  },
  { // 37.86 "And computers were fragile, very fragile."
    start: 37.75, title: 'Fragile', trans: 'strobe',
    draw(ctx, u, S) {
      const { k, P, W, v } = S, fr = S.at('fragile'), vf = S.at('very');
      S.fx.shake(ctx, u, vf + 0.3, 12, 0.45);
      v.board(ctx, 'slate');
      const crack = tween(u, fr, vf + 0.6);
      v.cutout(ctx, W / 2 + 30, 900, { w: 740, h: 640, ox: 370, oy: 600, border: 12, rot: -0.02 }, c => k.ibm1401(c, 30, 0, 1.15, S.t, crack));
      v.headline(ctx, '*Fragile.*', W / 2, 170, 100, { at: fr, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      if (u > vf) k.stamp(ctx, 'VERY', 760, 330, 56, tween(u, vf, vf + 0.3), 0.15, v.VP.red);
    },
  },
  { // 41.94 "The bubbles were perfect."
    start: 41.45, title: 'The Perfect Fit', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, pf = S.at('perfect');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 820, { w: 560, h: 420, ox: 280, oy: 330, border: 12 }, c => packedBox(c, k, tween(u, 0.2, pf + 0.2), S.t));
      v.headline(ctx, 'The *perfect* fit', W / 2, 180, 80, { at: pf, font: v.FONT.head });
      if (u > pf) S.fx.burst(ctx, u, pf + 0.1, W / 2, 600, { kind: 'stars', n: 10 });
    },
  },
  { // 44.06 "IBM became their first big customer."
    start: 43.95, title: 'First Big Customer', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fc = S.at('first'), cu = S.at('customer');
      v.board(ctx, 'lapis');
      k.waves(ctx, 0, 700, W, 360, S.t, P.water, P.waterLight);
      const x = lerp(-200, W / 2, tween(u, 0, 1.4, ease.outCubic));
      v.cutout(ctx, x, 760, { w: 640, h: 420, ox: 320, oy: 330, border: 10, jitter: 0.6 }, c => k.galley(c, 0, 0, 0.95, S.t, cc => { for (let i = 0; i < 3; i++) k.parcel(cc, -80 + i * 80, -40, 60, 50, 1, i % 2 ? P.ochre : '#c49a63'); }));
      v.headline(ctx, 'First big *customer*', W / 2, 170, 72, { at: fc, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      v.label(ctx, 'IBM', 780, 380, 620, 600, tween(u, cu - 0.2, cu + 0.3), { color: v.VP.hi, size: 40 });
    },
  },
  { // 46.84 "Today you know it as bubble wrap,"
    start: 46.7, title: 'Today', trans: 'flashcut',
    draw(ctx, u, S) {
      const { k, W, v } = S, bw = S.at('bubble');
      v.board(ctx, 'grid');
      S.cam(lerp(1.08, 1.0, tween(u, 0, 0.6, ease.outCubic)), W / 2, 600);
      v.cutout(ctx, W / 2, 640, { w: 760, h: 620, at: 0.05, enter: 'slap', border: 12, rot: 0.03 }, c => k.bubbleSheet(c, -360, -290, 720, 580, 28, { tint: 'rgba(205,232,242,0.7)', popped: (i, j) => u > bw + 0.2 && (i * 3 + j * 5) % 7 === 0 && (i + j) * 0.07 < u - bw - 0.2 }));
      v.headline(ctx, 'Bubble *wrap*', W / 2, 1030, 104, { at: bw, font: v.FONT.block });
    },
  },
  { // 49.28 "a failed wallpaper that now protects…"
    start: 49.2, title: 'All Over the World',
    shots: [
      { trans: 'whipup', draw(ctx, u, S) { // then and now, side by side
        const { k, v } = S;
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0, label: '1957: WALLPAPER', draw: (c, w, h) => { bubbleWall(c, k, w, h, S.t, { sofa: false }); v.cross(c, w / 2, h / 2, Math.min(w, h) * 0.4, tween(u, 0.4, 0.8)); } },
          { at: 0.25, label: 'TODAY: PACKAGING', draw: (c, w, h) => { c.fillStyle = '#d9c9a6'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * 0.62); packedBox(c, k, 1, S.t); } },
        ], { gap: 22 });
      } },
      { at: 'packages', lead: 0.6, trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) { // packages sail all over the world
        const { W, H, v } = S, ov = S.at('over');
        const dests = [[-0.12, 51.5], [139.7, 35.7], [-46.6, -23.5], [28.0, -26.2], [151.2, -33.9], [77.2, 28.6]];
        S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'piri', center: [10, 15], span: 300, detail: '110m', highlight: { 'United States of America': v.VP.hi },
          routes: dests.map((d, i) => ({ from: HAWTHORNE, to: d, k: tween(u, 0.2 + i * 0.18, 1.0 + i * 0.18), bend: 0.2, ship: i % 2 === 0 })),
          cities: [{ at: HAWTHORNE, name: 'Hawthorne', k: tween(u, 0, 0.3) }] });
        v.cutout(ctx, W / 2, 150, { w: 760, h: 130, border: 0, jitter: 0.5 }, c => { c.fillStyle = v.VP.cream; c.fillRect(-370, -60, 740, 120); });
        v.headline(ctx, 'All over the *world*', W / 2, 150, 72, { at: ov - 0.2, font: v.FONT.head });
      } },
    ],
  },
  { // 54.52 outro: "Every legend has a beginning." — the How it Started card
    start: 54.4, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1080, { w: 640, h: 200, at: 0.6, enter: 'up', border: 10 }, c => k.bubbleSheet(c, -300, -80, 600, 160, 22, { tint: 'rgba(205,232,242,0.7)' }));
    },
  },
];

const pops = (from, n, gap, gain = 0.4) => Array.from({ length: n }, (_, i) => ({ t: +(from + i * gap).toFixed(3), type: 'pop', gain, pitch: 1 + (i % 4) * 0.12 }));
export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.4 }, { t: 1.75, type: 'marker', gain: 0.4 },
  { t: 3.0, type: 'pin', gain: 0.5 }, { t: 3.55, type: 'swish', gain: 0.4 },
  { t: 5.55, type: 'pop', gain: 0.35 }, { t: 6.6, type: 'pop', gain: 0.35 }, { t: 6.0, type: 'marker', gain: 0.3 },
  { t: 9.0, type: 'swish', gain: 0.35 }, { t: 9.95, type: 'sizzle', gain: 0.5 }, { t: 10.0, type: 'stamp', gain: 0.45 },
  ...pops(11.6, 8, 0.18, 0.32), { t: 13.05, type: 'zoom', gain: 0.3 },
  { t: 16.15, type: 'marker', gain: 0.45 }, { t: 16.55, type: 'pin', gain: 0.35 },
  { t: 18.25, type: 'counter', gain: 0.4 }, { t: 18.45, type: 'buzzer', gain: 0.35 },
  { t: 21.1, type: 'flop', gain: 0.4 }, { t: 21.6, type: 'marker', gain: 0.35 },
  { t: 23.0, type: 'thud', gain: 0.5 }, { t: 23.25, type: 'stamp', gain: 0.5 },
  { t: 24.6, type: 'marker', gain: 0.35 }, { t: 26.55, type: 'hit', gain: 0.45 },
  { t: 28.1, type: 'marker', gain: 0.4 }, { t: 29.4, type: 'gong', gain: 0.35 },
  { t: 31.2, type: 'swish', gain: 0.3 }, { t: 32.4, type: 'zoom', gain: 0.3 }, { t: 32.75, type: 'marker', gain: 0.45 },
  { t: 34.0, type: 'scan', gain: 0.35 }, { t: 35.3, type: 'counter', gain: 0.5 },
  { t: 38.9, type: 'crack', gain: 0.45 }, { t: 40.3, type: 'glass', gain: 0.4 }, { t: 40.25, type: 'boom', gain: 0.5 },
  { t: 42.0, type: 'paper', gain: 0.4 }, { t: 42.8, type: 'ding', gain: 0.45 }, { t: 42.9, type: 'sparkle', gain: 0.35 },
  { t: 44.5, type: 'waves', gain: 0.25 }, { t: 45.7, type: 'pin', gain: 0.45 },
  { t: 46.8, type: 'slam', gain: 0.35 }, ...pops(48.6, 6, 0.16, 0.35),
  { t: 49.75, type: 'cross', gain: 0 }, { t: 49.7, type: 'marker', gain: 0.4 }, { t: 51.2, type: 'riser', gain: 0.25 }, { t: 52.6, type: 'whoosh', gain: 0.3 },
  { t: 55.0, type: 'strum', gain: 0.45 }, ...pops(55.1, 4, 0.12, 0.3),
].filter(s => s.gain > 0);

export const music = {
  kit: 'vox', bpm: 108, root: 'D', maqam: 'rast', gain: 0.3,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 17.8, mood: 'groove' }, { from: 17.8, to: 24.3, mood: 'sad' },
    { from: 24.3, to: 30.5, mood: 'drive' }, { from: 30.5, to: 41.4, mood: 'tense' }, { from: 41.4, to: 54.4, mood: 'triumph' }, { from: 54.4, to: 59, mood: 'end' },
  ],
};
