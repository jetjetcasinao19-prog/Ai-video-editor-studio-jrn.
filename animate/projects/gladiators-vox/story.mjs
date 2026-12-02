// "Gladiators Began at a Funeral" — OTTOMAN VOX (rebuilt by hand from the 2D
// OTTOMAN short: same voice and word timings). The Romans and the fighters stay
// Ottoman miniatures; the dead are honoured, the fighters (likely war captives)
// are shown with dignity, and the fights are stylised: no blood, no wounds. The
// evidence is on the Vox desk: the map of Rome, the cattle-market plan, the
// "munus" dictionary card, a bar chart of pairs of fighters, the timeline to
// the Colosseum. u = seconds since the scene started; S.at('word') = when it's said.
//
// Facts used on screen (checked): in 264 BC the sons of Decimus Junius Brutus
// Pera honoured him with three pairs of fighters in the Forum Boarium, Rome's
// cattle market (Livy, Periochae 16; Valerius Maximus 2.4.7); such a show was a
// "munus", a duty owed to the dead; the first fighters were probably prisoners
// of war; funeral games grew — 22 pairs in 216 BC (Livy 23.30), 60 pairs in
// 183 BC (Livy 39.46); the Colosseum opened in AD 80.
import { clamp, lerp, ease, tween, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'Gladiators Began at a Funeral',
  slug: 'gladiators-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 52.5,
  voice: 'voice.mp3',
  seed: 59,
  captionChars: 18,
  hook: { text: 'It began at a *FUNERAL*', label: 'GLADIATORS' },
  brandKit: '',
  outro: { at: 50.7 },
};

const TOGA = (i = 0, o = {}) => ({ robe: '#efe9dc', robeP: 'stripes', robePc: '#e2dccc', inner: '#6a2a5a', sash: '#efe9dc', hat: 'shorthair', hair: ['#3a2a20', '#5a4a3a', '#2a1c12'][i % 3], skin: ['#e2b48a', '#d9a882', '#c99a6e'][i % 3], ...o });
const GLAD = i => ({ robe: ['#9a2a1e', '#2f5f8a', '#b0532e', '#3d6a4a'][i % 4], inner: '#d8b878', sash: '#8a6a2a', hat: 'gladhelm', crest: ['#c4371f', '#2a2a2a', '#ecd57a', '#f8f2e2'][i % 4], skin: ['#c99a6e', '#d9a882', '#a86c45', '#e2b48a'][i % 4] });
const ROME = [12.48, 41.89];
const sword = k => c => { k.rect(c, -6, -100, 12, 92, '#d8dde2', '#2a1c12', 1.5); k.rect(c, -16, -10, 32, 8, '#8a6a2a', '#2a1c12', 1.5); };

function scutum(c, k, x, y, s, color = '#9a2a1e') {
  c.save(); c.translate(x, y); c.scale(s, s);
  k.rect(c, -38, -70, 76, 140, color, '#2a1c12', 2.5); k.rect(c, -30, -62, 60, 124, null, '#d8b878', 2);
  k.circle(c, 0, 0, 14, '#d8b878', '#2a1c12', 2); c.restore();
}
// two gladiators sword to sword; beat drives a stylised clash
function pair(c, S, x, y, s, i, beat = 0) {
  const { k } = S, b = Math.sin(beat), lean = b * 10 * s;
  k.figure(c, x - 70 * s + lean, y, { ...GLAD(i * 2), s, face: 1, armF: [1.45 + b * 0.15, -0.3], hold: sword(k) });
  scutum(c, k, x - 40 * s + lean, y - 160 * s, s * 0.9, GLAD(i * 2).robe);
  k.figure(c, x + 70 * s + lean, y, { ...GLAD(i * 2 + 1), s, face: -1, armF: [1.45 - b * 0.15, -0.3], hold: sword(k) });
  scutum(c, k, x + 40 * s + lean, y - 160 * s, s * 0.9, GLAD(i * 2 + 1).robe);
}
function ox(c, k, P, x, y, s, f = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s * f, s);
  k.ellipse(c, 0, -70, 90, 46, 0, '#c9b8a0', P.ink, 2.5);
  for (const [lx, ph] of [[-60, 0], [-36, 1], [44, 2], [66, 3]]) k.rect(c, lx - 7, -40 + Math.sin(t * 3 + ph) * 2, 14, 48, '#b8a68e', P.ink, 1.8);
  k.ellipse(c, 100, -96, 30, 22, 0.3, '#c9b8a0', P.ink, 2.2);
  c.beginPath(); c.moveTo(88, -114); c.quadraticCurveTo(80, -150, 104, -146); c.moveTo(112, -112); c.quadraticCurveTo(130, -146, 146, -128); k.stroke(c, '#efe6cf', 6);
  k.circle(c, 112, -100, 3, P.ink, null);
  c.restore();
}
function colosseum(c, k, P, x, base, w, rise = 1) {
  const h = w * 0.42, tiers = 4;
  c.save(); c.translate(x, base);
  for (let tI = 0; tI < tiers; tI++) {
    const q = clamp(rise * tiers - tI); if (q <= 0) continue;
    const y0 = -tI * h / tiers, hh = h / tiers;
    c.save(); c.beginPath(); c.rect(-w / 2 - 4, y0 - hh * q, w + 8, hh * q + 2); c.clip();
    k.rect(c, -w / 2, y0 - hh, w, hh, '#e2cfa8', P.ink, 2.5);
    const n = tI === 3 ? 0 : 12;
    for (let i = 0; i < n; i++) { const ax = -w / 2 + (i + 0.5) * w / n; k.arch(c, ax, y0 - hh * 0.12, w / n * 0.62, hh * 0.72, '#5a4a3a'); }
    if (tI === 3) for (let i = 0; i < 14; i++) k.rect(c, -w / 2 + 18 + i * (w - 36) / 13 - 8, y0 - hh * 0.7, 16, 26, '#5a4a3a', null);
    c.restore();
  }
  c.restore();
}
// a funeral bier with an urn and two torches
function funeral(c, k, P, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  k.rect(c, -200, -40, 400, 40, '#7a5a3a', P.ink, 3); k.rect(c, -180, 0, 20, 120, '#5a4a3a', P.ink, 2); k.rect(c, 160, 0, 20, 120, '#5a4a3a', P.ink, 2);
  c.beginPath(); c.moveTo(-50, -40); c.quadraticCurveTo(-80, -140, -30, -180); c.lineTo(30, -180); c.quadraticCurveTo(80, -140, 50, -40); c.closePath(); k.fillStroke(c, '#c08a3a', P.ink, 3);
  k.rect(c, -36, -196, 72, 18, '#a8742e', P.ink, 2);
  for (const sx of [-260, 260]) { k.rect(c, sx - 8, -200, 16, 320, '#5a4a3a', P.ink, 2); c.beginPath(); c.moveTo(sx - 20, -200); c.quadraticCurveTo(sx + Math.sin(t * 9) * 8, -280, sx + 20, -200); c.closePath(); k.fillStroke(c, '#ecb848', '#c4371f', 2); }
  c.restore();
}

export const scenes = [
  { // 0.02 "Gladiator fights didn't start as entertainment. They started at a funeral." — the hook montage
    start: 0, title: 'It Began at a Funeral',
    shots: [
      { draw(ctx, u, S) { // the subject BIG: a gladiator
        const { k, W, v } = S;
        v.board(ctx, 'slate');
        S.fx.rays(ctx, W / 2, 1000, u, { color: '#ecd57a', alpha: 0.14 });
        v.cutout(ctx, W / 2, 1290, { w: 480, h: 640, ox: 240, oy: 620, at: 0, border: 12 }, c => { k.figure(c, -20, 0, { ...GLAD(0), s: 1.6, armF: [1.4, -0.3], hold: sword(k) }); scutum(c, k, 30, -260, 1.4, GLAD(0).robe); });
      } },
      { at: 'fights', trans: 'flashcut', draw(ctx, u, S) { // archive film: a stylised clash
        const { k, v } = S;
        v.film(ctx, (c, w, h) => { c.fillStyle = '#d8c9a8'; c.fillRect(0, 0, w, h); pair(c, S, w / 2, h * 0.96, 1.2, 0, S.t * 6); }, { tone: 'sepia', label: 'ROME · 264 BC' });
      } },
      { at: 'start', trans: 'slam', draw(ctx, u, S) { // entertainment?
        const { k, P, W, v } = S;
        v.board(ctx, 'kraft');
        colosseum(ctx, k, P, W / 2, 1200, 860, 1);
        v.headline(ctx, 'Entertainment?', W / 2, 700, 90, { at: 0.1 });
      } },
      { at: 'entertainment', trans: 'stack', draw(ctx, u, S) { // not entertainment
        const { k, P, W, v } = S;
        v.board(ctx, 'kraft');
        colosseum(ctx, k, P, W / 2, 1200, 860, 1);
        v.headline(ctx, 'Entertainment?', W / 2, 700, 90, { at: 0 });
        v.cross(ctx, W / 2, 700, 320, tween(u, 0.3, 0.8));
      } },
      { at: 'They', trans: 'whipup', draw(ctx, u, S) { // a funeral
        const { k, P, W, v } = S, fu = S.at('funeral.');
        v.board(ctx, 'slate');
        funeral(ctx, k, P, W / 2, 1060, 1.3, S.t);
        k.stamp(ctx, 'A FUNERAL', W / 2, 600, 110, tween(u, fu - 0.2, fu + 0.1), -0.1, v.VP.red);
      } },
    ],
  },
  { // 6.26 "264 BC, Rome."
    start: 5.9, title: 'Rome, 264 BC',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, yr = S.at('264');
        v.board(ctx, 'grid');
        v.headline(ctx, '264 *BC*', W / 2, 860, 200, { at: yr - 0.2 });
      } },
      { at: 'Rome', trans: 'zoom', source: 'Natural Earth', draw(ctx, u, S) {
        const { W, H, v } = S;
        S.cam(lerp(1.12, 1.0, tween(u, 0, 0.8, ease.outCubic)), W / 2, H / 2);
        v.map(ctx, 0, 0, W, H, { style: 'vox', center: [12.6, 42.2], span: 7, highlight: { Italy: v.VP.hi }, cities: [{ at: ROME, name: 'Rome', k: tween(u, 0.1, 0.4), dy: -60 }] });
      } },
    ],
  },
  { // 9.60 "A powerful man, Brutus Pera, has died."
    start: 9.4, title: 'Brutus Pera Dies', trans: 'stack',
    draw(ctx, u, S) {
      const { k, W, v } = S, di = S.at('died');
      v.board(ctx, 'cream');
      v.photo(ctx, W / 2, 900, 620, 740, { rot: -0.02, caption: 'D. Junius Brutus Pera', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { k.goldSky(c, 0, 0, w, h); k.figure(c, w / 2, h - 10, { ...TOGA(1), s: 2.5, beard: 'short', beardColor: '#9a9a9a', hair: '#9a9a9a' }); });
      ctx.save(); ctx.globalAlpha *= tween(u, di - 0.2, di + 0.6) * 0.5; ctx.fillStyle = '#1a1410'; ctx.fillRect(230, 530, 620, 740); ctx.restore();
      v.label(ctx, 'A POWERFUL ROMAN', W / 2, 470, W / 2, 540, tween(u, 0.4, 0.8), { mono: true, size: 30, color: v.VP.red });
    },
  },
  { // 13.28 "To honor him, his sons hold something new in the city's cattle market,"
    start: 13.1, title: 'In the Cattle Market',
    shots: [
      { trans: 'whip', draw(ctx, u, S) {
        const { k, W, v } = S, so = S.at('sons');
        v.board(ctx, 'kraft');
        v.cutout(ctx, 330, 1290, { w: 380, h: 760, ox: 190, oy: 740, at: so - 0.3, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...TOGA(0), s: 2.0 }));
        v.cutout(ctx, 750, 1290, { w: 380, h: 760, ox: 190, oy: 740, at: so - 0.15, enter: 'up', border: 10 }, c => k.figure(c, 0, 0, { ...TOGA(2), s: 2.0, face: -1 }));
        v.headline(ctx, 'His *sons*', W / 2, 520, 96, { at: so - 0.3 });
      } },
      { at: 'something', trans: 'stack', draw(ctx, u, S) {
        const { k, P, W, v } = S, ca = S.at('cattle');
        v.board(ctx, 'grid');
        ctx.fillStyle = '#e8d8b4'; ctx.fillRect(140, 600, 800, 600); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(140, 600, 800, 600);
        for (let i = 0; i < 3; i++) ox(ctx, k, P, 260 + i * 260, 1120 - (i % 2) * 120, 1.0, i % 2 ? -1 : 1, S.t + i);
        v.label(ctx, 'FORUM BOARIUM', W / 2, 520, W / 2, 610, tween(u, ca - 0.4, ca), { mono: true, size: 32, color: v.VP.red });
        v.label(ctx, 'THE CATTLE MARKET', W / 2, 1130, W / 2, 1060, tween(u, ca, ca + 0.4), { mono: true, size: 30 });
      } },
    ],
  },
  { // 17.90 "armed men fighting in pairs."
    start: 17.7, title: 'Three Pairs', trans: 'flashcut', source: 'Livy, Periochae 16',
    draw(ctx, u, S) {
      const { W, v } = S, pa = S.at('pairs');
      v.board(ctx, 'cream');
      for (let i = 0; i < 3; i++) if (u > i * 0.25) pair(ctx, S, 200 + i * 340, 1240, 0.85, i, S.t * 6 + i);
      v.headline(ctx, 'Fighting in *pairs*', W / 2, 520, 86, { at: pa - 0.4 });
      v.label(ctx, '3 PAIRS', W / 2, 660, W / 2, 760, tween(u, pa, pa + 0.4), { mono: true, size: 32, color: v.VP.red });
    },
  },
  { // 20.80 "The Romans called it a munus, a duty owed to the dead."
    start: 20.6, title: 'A Munus',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, W, v } = S, mu = S.at('munus');
        v.board(ctx, 'grid');
        v.cutout(ctx, W / 2, 900, { w: 860, h: 480, at: 0, enter: 'slap', border: 12, rot: -0.02 }, c => { c.fillStyle = '#fbf7ec'; c.fillRect(-410, -220, 820, 440); c.fillStyle = '#2a2622'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = 'italic 400 96px Garamond'; c.fillText('munus', -360, -100); c.font = '400 36px Garamond'; c.fillText('(Latin, noun)', -360, -10); c.font = '400 44px Garamond'; c.fillText('a duty, a gift owed', -360, 80); c.fillText('to the dead', -360, 140); });
        v.highlight(ctx, 180, 760, 360, 70, tween(u, mu, mu + 0.4));
      } },
      { at: 'duty', trans: 'whip', draw(ctx, u, S) {
        const { k, P, W, v } = S, de = S.at('dead.');
        v.board(ctx, 'slate');
        funeral(ctx, k, P, W / 2, 1060, 1.2, S.t);
        v.headline(ctx, 'A duty to the *dead*', W / 2, 560, 84, { at: de - 0.5, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 25.40 "The fighters were likely prisoners of war."
    start: 25.2, title: 'Prisoners of War', trans: 'push',
    draw(ctx, u, S) {
      const { k, W, v } = S, pr = S.at('prisoners');
      v.board(ctx, 'kraft');
      for (let i = 0; i < 3; i++) v.cutout(ctx, 240 + i * 300, 1270, { w: 260, h: 560, ox: 130, oy: 540, at: i * 0.1, enter: 'up', border: 9 }, c => k.figure(c, 0, 0, { robe: ['#7a6a4a', '#6a5a44', '#8a7a5a'][i], robeP: 'stripes', robePc: '#5a4a3a', inner: '#c9b88a', hat: 'shorthair', hair: '#3a2a1a', beard: 'short', skin: ['#c99a6e', '#a86c45', '#d9a882'][i], s: 1.4, mood: 'sad' }));
      v.headline(ctx, 'Likely *prisoners* of war', W / 2, 520, 78, { at: pr - 0.4, maxW: 920 });
    },
  },
  { // 28.42 "Soon, rich families compete with bigger funeral games."
    start: 28.2, title: 'Bigger and Bigger', trans: 'slam', source: 'Livy 23.30, 39.46',
    draw(ctx, u, S) {
      const { W, v } = S, bi = S.at('bigger');
      v.board(ctx, 'grid');
      v.bars(ctx, 160, 560, 760, 440, [3, 22, 60], ['264 BC', '216 BC', '183 BC'], tween(u, bi - 0.6, bi + 0.6), { focus: 2, valueText: (val) => `${Math.round(val)} pairs` });
      v.headline(ctx, 'Bigger and *bigger*', W / 2, 400, 86, { at: bi - 0.3 });
    },
  },
  { // 32.28 "One funeral has 22 pairs."
    start: 32.1, title: '22 Pairs, 216 BC', trans: 'stack',
    draw(ctx, u, S) {
      const { W, v } = S, tw = S.at('22');
      v.board(ctx, 'cream');
      const n = Math.round(22 * tween(u, tw - 0.2, tw + 0.8));
      for (let i = 0; i < n; i++) { const x = 150 + (i % 6) * 156, y = 820 + Math.floor(i / 6) * 120; ctx.save(); ctx.translate(x, y); scutum(ctx, S.k, -22, 0, 0.6, '#9a2a1e'); scutum(ctx, S.k, 22, 0, 0.6, '#2f5f8a'); ctx.restore(); }
      v.counter(ctx, W / 2, 600, 0, 22, tween(u, tw - 0.2, tw + 0.8), { size: 150, comma: false, label: 'pairs · 216 BC' });
    },
  },
  { // 35.20 "The games become a way to win the crowd."
    start: 35.0, title: 'Winning the Crowd', trans: 'whip',
    draw(ctx, u, S) {
      const { k, W, v } = S, cr = S.at('crowd');
      v.board(ctx, 'kraft');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) k.figure(ctx, 70 + i * 135 + (r % 2) * 60, 1000 + r * 120, { ...TOGA(i + r), s: 0.75 + r * 0.1, armF: u > cr - 0.3 ? [2.6 + Math.sin(S.t * 8 + i) * 0.2, 0.4] : [0.4, 0.4], mood: u > cr - 0.3 ? 'happy' : undefined });
      v.headline(ctx, 'Win the *crowd*', W / 2, 560, 96, { at: cr - 0.4 });
    },
  },
  { // 38.44 "Centuries later, emperors fill giant arenas like the Colosseum,"
    start: 38.2, title: 'The Colosseum',
    shots: [
      { trans: 'push', draw(ctx, u, S) {
        const { W, v } = S, la = S.at('later');
        v.board(ctx, 'grid');
        v.timeline(ctx, 100, 900, 880, -300, 100, tween(u, 0, 0.5), [{ y: -264, text: 'first munus', k: tween(u, 0.1, 0.3) }, { y: 80, text: 'Colosseum', k: tween(u, la, la + 0.4), color: v.VP.red }], { step: 50 });
        v.headline(ctx, 'Centuries *later*', W / 2, 560, 90, { at: la - 0.3 });
      } },
      { at: 'fill', trans: 'whipup', source: 'Colosseum opened AD 80', draw(ctx, u, S) {
        const { k, P, W, v } = S, co = S.at('Colosseum,');
        v.board(ctx, 'lapis');
        colosseum(ctx, k, P, W / 2, 1220, 960, tween(u, 0, co + 0.4));
        v.headline(ctx, 'The *Colosseum*', W / 2, 560, 96, { at: co - 0.4, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      } },
    ],
  },
  { // 42.32 "a funeral ritual that became Rome's most famous show."
    start: 42.1, title: 'From Funeral to Show',
    shots: [
      { trans: 'stack', draw(ctx, u, S) {
        const { k, P, v } = S, be = S.at('became');
        v.board(ctx, 'cork');
        v.split(ctx, [
          { at: 0.05, label: 'A FUNERAL RITUAL', draw: (c, w, h) => { c.fillStyle = '#2a2f45'; c.fillRect(0, 0, w, h); funeral(c, k, P, w / 2, h * 0.75, 0.7, S.t); } },
          { at: be - 0.3, label: "ROME'S MOST FAMOUS SHOW", draw: (c, w, h) => { c.fillStyle = '#ecd57a'; c.fillRect(0, 0, w, h); colosseum(c, k, P, w / 2, h - 20, w * 0.8, 1); } },
        ], { gap: 22, area: [0, 440, 1080, 860] });
      } },
      { at: 'most', trans: 'zoom', draw(ctx, u, S) {
        const { W, v } = S, sh = S.at('show.');
        v.board(ctx, 'slate');
        S.cam(lerp(1.0, 1.08, tween(u, 0, 2)), W / 2, 1000);
        S.fx.rays(ctx, W / 2, 1000, u, { color: '#ecd57a', alpha: 0.14 });
        pair(ctx, S, W / 2, 1270, 1.3, 1, S.t * 6);
        v.headline(ctx, "Rome's most famous *show*", W / 2, 560, 80, { at: sh - 0.6, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 920 });
      } },
    ],
  },
  { // 48.22 outro
    start: 47.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.4, maxW: 820 });
      v.cutout(ctx, W / 2, 1110, { w: 340, h: 240, at: 0.6, enter: 'pop', border: 10 }, c => colosseum(c, k, P, 0, 90, 300, 1));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'sword', gain: 0.35 }, { t: 0.6, type: 'shutter', gain: 0.35 }, { t: 0.9, type: 'clank', gain: 0.3 }, { t: 1.3, type: 'crowd', gain: 0.3 }, { t: 2.1, type: 'marker', gain: 0.4 }, { t: 4.7, type: 'stamp', gain: 0.5 },
  { t: 6.3, type: 'gong', gain: 0.3 }, { t: 8.3, type: 'pin', gain: 0.35 },
  { t: 9.7, type: 'shutter', gain: 0.3 }, { t: 12.1, type: 'bell', gain: 0.3 },
  { t: 14.2, type: 'footsteps', gain: 0.3 }, { t: 16.5, type: 'pin', gain: 0.35 },
  { t: 18.0, type: 'sword', gain: 0.35 }, { t: 18.7, type: 'clank', gain: 0.3 }, { t: 19.6, type: 'sword', gain: 0.3 },
  { t: 21.9, type: 'marker', gain: 0.4 }, { t: 24.3, type: 'bell', gain: 0.3 },
  { t: 26.4, type: 'footsteps', gain: 0.25 },
  { t: 30.3, type: 'counter', gain: 0.35 },
  { t: 33.2, type: 'counter', gain: 0.35 }, { t: 33.9, type: 'clank', gain: 0.3 },
  { t: 36.8, type: 'crowd', gain: 0.45 }, { t: 37.0, type: 'applause', gain: 0.3 },
  { t: 38.6, type: 'tick', gain: 0.3 }, { t: 40.0, type: 'riser', gain: 0.3 }, { t: 41.7, type: 'crowd', gain: 0.35 },
  { t: 42.4, type: 'swish', gain: 0.3 }, { t: 44.8, type: 'swish', gain: 0.3 }, { t: 46.3, type: 'gong', gain: 0.35 },
  { t: 48.3, type: 'strum', gain: 0.45 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'A', maqam: 'hicaz', gain: 0.3,
  sections: [
    { from: 0, to: 5.9, mood: 'intro' }, { from: 5.9, to: 13.1, mood: 'sad' }, { from: 13.1, to: 28.2, mood: 'tense' },
    { from: 28.2, to: 42.1, mood: 'drive' }, { from: 42.1, to: 47.9, mood: 'triumph' }, { from: 47.9, to: 52.5, mood: 'end' },
  ],
};
