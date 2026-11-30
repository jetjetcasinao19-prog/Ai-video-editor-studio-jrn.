// "How the Internet Started" — OTTOMAN VOX: ARPANET, the first message
// "LO" from UCLA to SRI on 29 October 1969, the four-node network by December
// 1969, and today's billions of devices. Ottoman-miniature cutouts on a Vox
// research board: a teletype printout, a real US map with the four nodes,
// a mainframe and IMP, a growth chart.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - ARPANET was funded by ARPA (US Department of Defense).
// - 29 October 1969, about 10:30 pm: Charley Kline at UCLA (Leonard
//   Kleinrock's lab) tried to type LOGIN to SRI's computer (Bill Duvall); the
//   system crashed after "L" and "O". The full login worked about an hour later.
// - Each host connected through an IMP (Interface Message Processor).
// - December 1969: four nodes — UCLA, SRI (Menlo Park), UC Santa Barbara and
//   the University of Utah.
// - TCP/IP (1983) and the World Wide Web (1989–91) built today's internet.
// Sources: Computer History Museum; UCLA Kleinrock Internet Heritage Site.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Internet Started',
  slug: 'internet-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 66.2,
  voice: 'voice.mp3',
  seed: 173,
  captionChars: 18,
  hook: { text: 'The first message: *"LO"*', label: 'THE INTERNET', until: 5.0, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 63.5 },
  freezes: [{ t: 39.6, dur: 0.9, label: 'L... O... CRASH.', y: 0.26 }],
};

// ---------- the cast ----------
const KLINE = { robe: '#3a4656', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#5a3b26', beard: 'none', glasses: true };
const KLEINROCK = { robe: '#26221e', inner: '#f8f2e2', sash: '#8e2414', hat: 'cap', hatColor: '#2a1c12', beard: 'none', glasses: true };
const DUVALL = { robe: '#5a6b4a', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#c9a35a', beard: 'none' };
const PEOPLE = ['#c4371f', '#2f4a6b', '#3d8458', '#a99ac6', '#d6973a', '#5a3b26'];
const RED = '#d7342a', BEIGE = '#d8d2c2', SCREEN = '#0b1410', PHOS = '#7cf2a0', CABLE = '#5a6470';

// ---------- props drawn for this story ----------
// A 1969 mainframe cabinet bank with tape reels and a console. Base centre (0,0), ~ 520·s wide.
function mainframe(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  for (let i = 0; i < 3; i++) {
    const x = -260 + i * 175; k.rect(c, x, -560, 165, 560, BEIGE, P.ink, 4);
    for (const y of [-450, -270]) { k.circle(c, x + 82, y, 56, '#3a3a3a', P.ink, 3); c.save(); c.translate(x + 82, y); c.rotate(t * (i % 2 ? 1.6 : -1.2)); for (let j = 0; j < 3; j++) { c.rotate(TAU / 3); k.rect(c, -8, 10, 16, 36, '#bdbdb6', null); } c.restore(); k.circle(c, x + 82, y, 10, '#bdbdb6', P.ink, 2); }
    for (let j = 0; j < 6; j++) k.circle(c, x + 30 + j * 21, -150, 6, (j + i) % 3 ? '#e9b22b' : RED, P.ink, 1.2);
    k.rect(c, x + 16, -120, 133, 100, '#c9c3b2', P.ink, 2);
  }
  c.restore();
}
// A teletype (Model 33-style) printing text. Base centre (0,0), ~ 460·s wide. text = printed so far.
function teletype(c, k, s = 1, text = '', o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  // paper roll
  k.rect(c, -150, -520, 300, 260, '#f8f4ea', P.ink, 3);
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-130, -490 + i * 34); c.lineTo(130, -490 + i * 34); k.stroke(c, 'rgba(47,111,179,0.18)', 2); }
  c.font = '700 44px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, -120, -300);
  // body
  c.beginPath(); c.moveTo(-230, -260); c.lineTo(230, -260); c.lineTo(250, -40); c.lineTo(-250, -40); c.closePath(); k.fillStroke(c, BEIGE, P.ink, 4);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 11; q++) { const x = -200 + q * 37 + r * 8, y = -230 + r * 44; k.circle(c, x, y + 12, 15, '#3a3a40', P.ink, 1.5); }
  k.rect(c, -260, -40, 520, 40, '#a9a291', P.ink, 3);
  if (o.crash) { c.save(); c.globalAlpha = o.crash; c.fillStyle = 'rgba(215,52,42,0.35)'; c.fillRect(-260, -540, 520, 540); c.restore(); }
  c.restore();
}
// An IMP (Honeywell DDP-516 cabinet): grey with a control panel of switches. Base centre (0,0).
function imp(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  k.rect(c, -110, -460, 220, 460, '#8a9096', P.ink, 4);
  k.rect(c, -96, -440, 192, 150, '#6e747a', P.ink, 2.5);
  for (let i = 0; i < 16; i++) { const x = -84 + (i % 8) * 22, y = -420 + Math.floor(i / 8) * 60; k.rect(c, x, y, 14, 30, '#e9e4da', P.ink, 1.5); k.circle(c, x + 7, y - 10, 4, (Math.floor(t * 4) + i) % 5 ? '#3a3a3a' : RED, null); }
  c.font = '700 28px PlexMono'; c.fillStyle = '#f4f1e8'; c.textAlign = 'center'; c.fillText('IMP', 0, -240);
  k.rect(c, -80, -200, 160, 180, '#7a8086', P.ink, 2);
  c.restore();
}
// A packet: a small envelope with a letter on it. Centre (0,0), size r.
function packet(c, k, r, ch) {
  const P = k.P;
  k.rect(c, -r, -r * 0.7, r * 2, r * 1.4, '#f8f4ea', P.ink, 2.5);
  c.beginPath(); c.moveTo(-r, -r * 0.7); c.lineTo(0, 0); c.lineTo(r, -r * 0.7); k.stroke(c, P.ink, 2);
  if (ch) { c.font = `700 ${Math.round(r * 0.9)}px PlexMono`; c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, r * 0.25); }
}
// A modern phone with a chat bubble. Centre (0,0).
function phone(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.roundRect(-110, -210, 220, 420, 28); k.fillStroke(c, '#1d1a17', P.ink, 3);
  c.beginPath(); c.roundRect(-96, -186, 192, 360, 12); c.fillStyle = '#eef2f4'; c.fill();
  for (let i = 0; i < 3; i++) { const left = i % 2 === 0, y = -150 + i * 100; c.beginPath(); c.roundRect(left ? -84 : -10, y, 100, 60, 18); c.fillStyle = left ? '#d9dee2' : '#2f6fb3'; c.fill(); }
  c.restore();
}

export const scenes = [
  { // 0.02 "Imagine a world where you couldn't send a message…"
    start: 0, title: 'The Internet',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, me = S.at('message');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.5)), W / 2, 380);
      S.fx.rays(ctx, W / 2, 380, u, { color: 'rgba(124,242,160,0.35)', alpha: 0.4 });
      v.cutout(ctx, W / 2, 700, { w: 600, h: 620, ox: 300, oy: 590, at: -0.12, enter: 'slap', border: 13, rot: -0.03 }, c => teletype(c, k, 1.1, 'LO'));
      v.label(ctx, 'THE FIRST MESSAGE, 1969', 700, 60, 500, 200, tween(u, me - 0.2, me + 0.3), { color: RED, mono: true, size: 22 });
    },
  },
  { // 2.70 "…to someone on the other side of the planet."
    start: 2.5, title: 'Far Away', trans: 'whip', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pl = S.at('planet');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 20], span: 330, detail: '110m' });
      const a = pr([-74, 40.7]), b = pr([121.5, 31.2]);
      v.cutout(ctx, a[0], a[1] - 90, { w: 140, h: 220, ox: 70, oy: 200, at: 0, enter: 'pop', border: 6 }, c => k.figure(c, 0, 0, { robe: PEOPLE[0], inner: '#f8f2e2', sash: '#20408f', hat: 'cap', hatColor: '#2a1c12', beard: 'none', s: 0.7, mood: 'sad' }));
      v.cutout(ctx, b[0], b[1] - 90, { w: 140, h: 220, ox: 70, oy: 200, at: 0.15, enter: 'pop', border: 6 }, c => k.figure(c, 0, 0, { robe: PEOPLE[1], inner: '#f8f2e2', sash: '#c4371f', hat: 'turban', hatColor: '#c4371f', beard: 'short', s: 0.7, face: -1, mood: 'sad' }));
      v.cross(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 80, tween(u, pl - 0.2, pl + 0.3));
    },
  },
  { // 5.16 "No websites, no social media, no instant communication."
    start: 5.0, title: 'Nothing Online', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, we = S.at('websites'), so = S.at('social'), co = S.at('communication');
      v.board(ctx, 'grid');
      const items = [[we, 'www.', 400], [so, 'likes ♥', 700]];
      items.forEach(([at, txt, y], i) => { v.headline(ctx, txt, W / 2, y, 80, { at: at - 0.2, font: v.FONT.block, color: v.VP.ink }); v.cross(ctx, W / 2, y, 170, tween(u, at + 0.2, at + 0.6)); });
      v.headline(ctx, 'none of *this*', W / 2, 140, 60, { at: 0.1 });
    },
  },
  { // 7.78 "…no instant communication."
    start: 7.6, title: 'Weeks by Post', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ins = S.at('instant');
      v.board(ctx, 'lapis');
      k.waves(ctx, 0, 620, W, H - 620, S.t, P.lapis, P.lapisLight, 20, 30);
      v.cutout(ctx, lerp(120, 560, tween(u, 0, 2.3)), 700, { w: 480, h: 320, ox: 240, oy: 290, border: 9, jitter: 0.6 }, c => k.galley(c, 0, 0, 0.9, S.t, cc => { cc.save(); cc.translate(-40, -30); packet(cc, k, 34, ''); cc.restore(); }, Math.sin(S.t * 2) * 0.04));
      k.stamp(ctx, 'WEEKS BY POST', W / 2, 220, 64, tween(u, ins, ins + 0.35), -0.12, RED);
    },
  },
  { // 10.06 "But in 1969, something extraordinary happened."
    start: 9.9, title: '1969', trans: 'tear',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1969'), ex = S.at('extraordinary');
      v.board(ctx, 'slate');
      v.counter(ctx, W / 2, 460, 1950, 1969, tween(u, 0.05, Math.max(0.6, yr + 0.6)), { size: 220, comma: false, color: v.VP.cream, hi: v.VP.red });
      v.headline(ctx, 'in *1969*…', W / 2, 820, 56, { at: 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 12.26 "…something extraordinary happened."
    start: 12.1, title: 'Something Extraordinary', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ex = S.at('extraordinary'), ha = S.at('happened');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2, 460, u, { color: 'rgba(124,242,160,0.4)', alpha: 0.45 });
      ctx.save(); ctx.translate(W / 2, 460); k.rect(ctx, -260, -190, 520, 380, '#2a2622', P.ink, 4); ctx.fillStyle = SCREEN; ctx.fillRect(-230, -160, 460, 320);
      ctx.font = '700 64px PlexMono'; ctx.fillStyle = PHOS; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('>' + (Math.floor(S.t * 2) % 2 ? '_' : ' '), -200, 0); ctx.restore();
      v.headline(ctx, 'something *extraordinary*', W / 2, 860, 56, { at: Math.min(0.3, ex - 0.1), color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over', maxW: 880 });
      S.fx.rings(ctx, u, ha, W / 2, 460, { color: PHOS });
    },
  },
  { // 14.96 "The story began with ARPANET,…"
    start: 14.8, title: 'ARPANET', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ar = S.at('ARPANET'), ex = S.at('experimental');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, W / 2, 900, { w: 620, h: 700, ox: 310, oy: 680, at: 0, enter: 'up', border: 10 }, c => mainframe(c, k, 1.1, S.t));
      v.headline(ctx, '*ARPANET*', W / 2, 140, 96, { at: ar - 0.1, font: v.FONT.block });
      v.label(ctx, 'AN EXPERIMENTAL NETWORK', W / 2, 1010, W / 2, 900, tween(u, ex, ex + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 18.86 "…developed through research supported by the United States government."
    start: 18.7, title: 'Funded by ARPA', trans: 'slide', source: 'Advanced Research Projects Agency (US Dept. of Defense)',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, re = S.at('research'), go = S.at('government');
      v.board(ctx, 'kraft');
      v.clipping(ctx, W / 2, 520, 760, 680, { kind: 'news', masthead: 'Advanced Research Projects Agency', date: 'U.S. DEPARTMENT OF DEFENSE', headline: 'Resource-sharing\ncomputer network', headSize: 50, textSize: 26, lines: ['Linking university', 'computers across', 'the country'], hiLine: 0, hiK: tween(u, re, re + 0.5), rot: -0.02, at: 0, enter: 'drop' });
      k.stamp(ctx, 'FUNDED', W / 2, 960, 66, tween(u, go - 0.05, go + 0.3), -0.12, RED);
    },
  },
  { // 22.78 "On October 29, 1969,…"
    start: 22.65, title: '29 October 1969', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, oc = S.at('October'), yr = S.at('1969');
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 500, { w: 520, h: 600, at: 0, enter: 'drop', border: 10, rot: -0.03 }, c => {
        k.rect(c, -230, -270, 460, 540, '#f8f4ea', P.ink, 3); k.rect(c, -230, -270, 460, 130, RED, P.ink, 3);
        c.font = '400 58px ArchivoBlack'; c.fillStyle = '#f8f4ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OCTOBER', 0, -205);
        c.font = '400 220px ArchivoBlack'; c.fillStyle = P.ink; c.fillText('29', 0, 40);
      });
      v.headline(ctx, '1969, about *10:30 pm*', W / 2, 960, 52, { at: yr - 0.2 });
      void oc;
    },
  },
  { // 26.20 "…researchers at UCLA attempted to send the word LOGIN…"
    start: 26.1, title: 'UCLA', trans: 'slide', source: "Leonard Kleinrock's lab, 3420 Boelter Hall",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, uc = S.at('UCLA'), lo = S.at('LOGIN');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, 640, 900, { w: 560, h: 640, ox: 280, oy: 620, at: 0, enter: 'up', border: 10 }, c => teletype(c, k, 1.0, ''));
      v.cutout(ctx, 220, 1040, { w: 300, h: 600, ox: 150, oy: 580, at: 0.1, enter: 'left', border: 9 }, c => k.figure(c, 0, 0, { ...KLINE, s: 1.8, armF: [-1.1, 0.4], look: 0.3 }));
      v.label(ctx, 'CHARLEY KLINE, STUDENT', 300, 160, 230, 480, tween(u, uc - 0.1, uc + 0.4), { color: RED, mono: true, size: 20 });
      v.headline(ctx, 'type: *LOGIN*', 640, 150, 60, { at: lo - 0.2, font: v.FONT.mono });
    },
  },
  { // 29.92 "…to a computer at Stanford Research Institute."
    start: 29.8, title: 'UCLA to SRI', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, st = S.at('Stanford'), ins = S.at('Institute');
      const UCLA = [-118.44, 34.07], SRI = [-122.18, 37.45];
      S.cam(lerp(1.1, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-120.2, 35.8], span: 9, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        routes: [{ from: UCLA, to: SRI, k: tween(u, st - 0.4, ins + 0.4), bend: -0.15, color: RED, lw: 6 }],
        cities: [{ at: UCLA, name: 'UCLA, Los Angeles', k: tween(u, 0, 0.4), dx: 40, dy: 60 }, { at: SRI, name: 'SRI, Menlo Park', k: tween(u, st - 0.2, st + 0.3), dx: 40, dy: -60 }] });
      v.label(ctx, '≈ 350 MILES', 760, 160, W / 2 + 60, H / 2, tween(u, ins, ins + 0.4), { color: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 33.18 "But something went wrong."
    start: 33.05, title: 'Something Went Wrong', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.shake(ctx, u, S.at('wrong'), 8, 0.4);
      v.chapter(ctx, 2, 'Something went *wrong*', tween(u, 0, 1.2));
    },
  },
  { // 35.06 "The system crashed after transmitting…"
    start: 34.95, title: 'Sending LOGIN', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cr = S.at('crashed'), tr = S.at('transmitting');
      v.board(ctx, 'grid');
      ctx.save(); ctx.strokeStyle = CABLE; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(120, 560); ctx.lineTo(820, 560); ctx.stroke(); ctx.restore();
      v.label(ctx, 'UCLA', 120, 380, 120, 560, 1, { mono: true, size: 24 }); v.label(ctx, 'SRI', 820, 380, 820, 560, 1, { mono: true, size: 24 });
      ['L', 'O', 'G'].forEach((ch, i) => { const at = 0.2 + i * 0.6, p = tween(u, at, at + 1.4); if (u < at) return; const x = lerp(120, i < 2 ? 820 : 470, p); v.cutout(ctx, x, 560, { w: 120, h: 100, border: 5, jitter: 0, rot: i === 2 && p >= 1 ? 0.5 : 0 }, c => packet(c, k, 42, ch)); });
      if (u > 1.4 + 1.4) v.cross(ctx, 470, 560, 70, tween(u, 2.8, 3.1));
      v.headline(ctx, 'L-O-G-I-N, one letter at a time', W / 2, 860, 40, { at: tr - 0.3, font: v.FONT.mono, color: v.VP.ink, maxW: 880 });
      S.fx.shake(ctx, u, cr, 6, 0.3);
    },
  },
  { // 35.06 "The system crashed after transmitting just two letters, L and O."
    start: 37.55, title: 'L... O... Crash', trans: 'cut', source: 'UCLA Kleinrock Internet Heritage Site',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, cr = S.at('crashed'), l = S.at(/^L,?$/), o = S.at(/^O\.?$/);
      v.board(ctx, 'slate');
      const txt = (u > l - 0.1 ? 'L' : '') + (u > o - 0.1 ? 'O' : '');
      v.cutout(ctx, W / 2, 900, { w: 600, h: 640, ox: 300, oy: 620, at: 0, border: 10 }, c => teletype(c, k, 1.05, txt + (u > o + 0.2 ? '_' : ''), { crash: u > o + 0.4 ? clamp((u - o - 0.4) * 3) : 0 }));
      S.fx.shake(ctx, u, cr, 6, 0.3);
      v.headline(ctx, 'two letters: *L* and *O*', W / 2, 140, 56, { at: l - 0.3, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
      if (u > o + 0.4) k.stamp(ctx, 'CRASH', W / 2, 400, 90, tween(u, o + 0.4, o + 0.8), -0.14, RED);
    },
  },
  { // 40.72 "It was a small message, but a massive breakthrough."
    start: 40.6, title: 'Breakthrough', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, sm = S.at('small'), br = S.at('breakthrough');
      v.board(ctx, 'cream');
      S.fx.rays(ctx, W / 2, 480, u, { color: 'rgba(124,242,160,0.35)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 110, 480, { w: 200, h: 160, at: sm - 0.2, enter: 'pop', border: 8 }, c => packet(c, k, 70, 'L'));
      v.cutout(ctx, W / 2 + 110, 480, { w: 200, h: 160, at: sm, enter: 'pop', border: 8 }, c => packet(c, k, 70, 'O'));
      v.headline(ctx, 'a *small* message', W / 2, 160, 56, { at: sm - 0.1 });
      k.stamp(ctx, 'BREAKTHROUGH', W / 2, 860, 62, tween(u, br - 0.05, br + 0.3), -0.12, RED);
      v.label(ctx, 'FULL LOGIN WORKED ~1 HOUR LATER', W / 2, 1010, W / 2, 560, tween(u, br + 0.4, br + 0.9), { mono: true, size: 18 });
    },
  },
  { // 44.42 "By the end of 1969,…"
    start: 44.3, title: 'December 1969', trans: 'push', source: 'Each host connected through an IMP',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, en = S.at('end');
      v.board(ctx, 'cream');
      ctx.fillStyle = '#dfe6e2'; ctx.fillRect(0, 0, W, 760);
      v.cutout(ctx, 300, 960, { w: 300, h: 560, ox: 150, oy: 540, at: 0, enter: 'up', border: 9 }, c => imp(c, k, 1.1, S.t));
      v.cutout(ctx, 700, 960, { w: 300, h: 600, ox: 150, oy: 580, at: 0.15, enter: 'right', border: 9 }, c => k.figure(c, 0, 0, { ...KLEINROCK, s: 1.75, face: -1, armF: [-1.0, 0.5], mood: 'happy' }));
      v.label(ctx, 'THE IMP: A ROUTER, 1969', 300, 160, 300, 520, tween(u, 0.3, 0.8), { color: RED, mono: true, size: 22 });
      v.label(ctx, 'LEONARD KLEINROCK', 720, 240, 700, 420, tween(u, en, en + 0.4), { mono: true, size: 22 });
    },
  },
  { // 44.42 "By the end of 1969, four computers were connected through ARPANET."
    start: 46.4, title: 'Four Nodes', trans: 'push', source: 'Natural Earth; ARPANET, December 1969',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fo = S.at('four'), co = S.at('connected');
      const N = [[-118.44, 34.07, 'UCLA'], [-122.18, 37.45, 'SRI'], [-119.85, 34.41, 'UC Santa Barbara'], [-111.85, 40.76, 'University of Utah']];
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-115.6, 37.6], span: 18, detail: '50m', highlight: { 'United States of America': '#f3e6c4' },
        routes: [[0, 1], [0, 2], [1, 2], [1, 3]].map(([a, b], i) => ({ from: [N[a][0], N[a][1]], to: [N[b][0], N[b][1]], k: tween(u, co - 0.4 + i * 0.2, co + 0.1 + i * 0.2), bend: 0.1, color: RED, lw: 6 })),
        cities: N.map(([lon, lat, name], i) => ({ at: [lon, lat], name, k: tween(u, fo - 0.3 + i * 0.15, fo + i * 0.15), dx: [70, 40, -60, -40][i], dy: [64, -60, 64, -60][i] })) });
      v.counter(ctx, W / 2, 140, 0, 4, tween(u, fo - 0.2, fo + 0.4), { size: 100, suffix: ' computers', comma: false });
    },
  },
  { // 49.74 "Over the following decades, new technologies transformed that early network…"
    start: 49.6, title: 'Decades of Growth', trans: 'slide', source: 'TCP/IP 1983; World Wide Web 1989–91',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('decades'), te = S.at('technologies'), tr = S.at('transformed');
      v.board(ctx, 'grid');
      v.timeline(ctx, 90, 560, 760, 1969, 2025, tween(u, 0, 0.6), [{ y: 1969, text: 'ARPANET', k: tween(u, 0.1, 0.4), color: RED }, { y: 1983, text: 'TCP/IP', k: tween(u, te - 0.3, te), color: P.lapis }, { y: 1991, text: 'The Web', k: tween(u, te, te + 0.3), color: '#3d8458' }, { y: 2007, text: 'Smartphones', k: tween(u, tr, tr + 0.3), color: '#6b2a6b' }], { step: 5 });
      v.headline(ctx, 'new *technologies*', W / 2, 860, 56, { at: de });
    },
  },
  { // 52.08 "…transformed that early network…"
    start: 51.9, title: 'Network of Networks', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ea = S.at('early'), ne = S.at('network');
      v.board(ctx, 'grid');
      const R = rng(12), n = Math.floor(lerp(4, 46, tween(u, 0.2, 2.3, ease.inCubic)));
      const pts = []; for (let i = 0; i < 46; i++) pts.push([90 + R() * 760, 140 + R() * 760]);
      pts[0] = [300, 500]; pts[1] = [380, 380]; pts[2] = [330, 560]; pts[3] = [470, 420];
      ctx.save(); ctx.strokeStyle = 'rgba(47,111,179,0.7)'; ctx.lineWidth = 3;
      for (let i = 1; i < n; i++) { let best = 0, bd = 1e9; for (let j = 0; j < i; j++) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < bd) { bd = d; best = j; } } ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[best][0], pts[best][1]); ctx.stroke(); }
      ctx.restore();
      for (let i = 0; i < n; i++) k.circle(ctx, pts[i][0], pts[i][1], i < 4 ? 18 : 10, i < 4 ? RED : '#2f6fb3', P.ink, 2);
      v.label(ctx, 'THE FIRST 4', 220, 960, 380, 470, tween(u, ea - 0.3, ea + 0.1), { color: RED, mono: true, size: 22 });
      v.headline(ctx, 'a network of *networks*', W / 2, 990, 50, { at: 0.05 });
    },
  },
  { // 54.46 "…into the global internet we use today."
    start: 54.3, title: 'The Global Internet', trans: 'zoom', source: 'Natural Earth',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, gl = S.at('global'), td = S.at('today');
      const pr = v.map(ctx, 0, 0, W, H, { style: 'piri', center: [15, 25], span: 330, detail: '110m' });
      const R = rng(4), nodes = [[-118, 34], [-74, 41], [-0.1, 51.5], [2.3, 48.8], [13.4, 52.5], [28.98, 41.01], [37.6, 55.7], [31, 30], [77, 28], [121, 31], [139.7, 35.7], [103.8, 1.35], [151, -34], [-46, -23], [28, -26], [-99, 19], [126.9, 37.5], [55.3, 25.2], [3.4, 6.5], [-79, 43.6]];
      const xy = nodes.map(n => pr(n)), kk = tween(u, gl - 0.6, td + 0.6);
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.7;
      for (let i = 0; i < xy.length; i++) for (let j = i + 1; j < xy.length; j++) { if (R() > 0.22) continue; if ((i + j) / (2 * xy.length) > kk) continue; ctx.beginPath(); ctx.moveTo(xy[i][0], xy[i][1]); ctx.lineTo(xy[j][0], xy[j][1]); ctx.stroke(); }
      ctx.restore();
      xy.forEach(([x, y], i) => { if (i / xy.length < kk) k.circle(ctx, x, y, 8, v.VP.hi, P.ink, 2); });
      v.headline(ctx, 'the *global* internet', W / 2, 860, 58, { at: gl - 0.1, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 57.18 "From four computers to billions of connected devices."
    start: 57.05, title: 'Billions', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fo = S.at('four'), bi = S.at('billions');
      v.board(ctx, 'cream');
      v.counter(ctx, 260, 280, 0, 4, tween(u, fo - 0.2, fo + 0.3), { size: 130, comma: false, label: 'computers, 1969' });
      v.arrow(ctx, 400, 280, 560, 280, tween(u, fo + 0.3, bi - 0.1), RED, 9, -0.3);
      v.headline(ctx, '*billions*', 760, 280, 96, { at: bi - 0.1, font: v.FONT.block });
      const n = Math.floor(lerp(0, 24, tween(u, bi - 0.3, bi + 1.2)));
      for (let i = 0; i < n; i++) v.cutout(ctx, 120 + (i % 6) * 150, 520 + Math.floor(i / 6) * 130, { w: 90, h: 140, at: 0, border: 4, jitter: 0.4, shadow: 0.5 }, c => phone(c, k, 0.28));
    },
  },
  { // 61.72 outro: "Every legend has a beginning."
    start: 61.0, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.6, maxW: 820 });
      const art = [c => teletype(c, k, 0.36, 'LO'), c => { c.translate(0, -10); imp(c, k, 0.4, 0); }, c => { c.translate(0, -100); phone(c, k, 0.45); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 205, at: 0.8 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.2, type: 'clack', gain: 0.4 }, { t: 1.2, type: 'typewriter', gain: 0.35 }, { t: 2.2, type: 'marker', gain: 0.35 },
  { t: 2.6, type: 'swish', gain: 0.3 }, { t: 2.7, type: 'pop', gain: 0.3 }, { t: 2.85, type: 'pop', gain: 0.3, pitch: 1.2 }, { t: 4.2, type: 'buzzer', gain: 0.25 },
  { t: 5.1, type: 'marker', gain: 0.4 }, { t: 6.6, type: 'marker', gain: 0.4, pitch: 1.1 }, { t: 8.5, type: 'marker', gain: 0.4, pitch: 1.2 },
  { t: 10.1, type: 'counter', gain: 0.4 }, { t: 12.3, type: 'riser', gain: 0.3 }, { t: 13.4, type: 'hit', gain: 0.45 },
  { t: 14.9, type: 'zoom', gain: 0.3 }, { t: 16.2, type: 'rumble', gain: 0.25 }, { t: 17.3, type: 'marker', gain: 0.35 },
  { t: 18.8, type: 'paper', gain: 0.4 }, { t: 19.6, type: 'marker', gain: 0.35 }, { t: 21.84, type: 'stamp', gain: 0.55 },
  { t: 22.8, type: 'page', gain: 0.4 }, { t: 24.4, type: 'marker', gain: 0.35 },
  { t: 26.2, type: 'swish', gain: 0.3 }, { t: 26.7, type: 'marker', gain: 0.35 }, { t: 28.9, type: 'click', gain: 0.4 },
  { t: 29.9, type: 'whoosh', gain: 0.3 }, { t: 30.8, type: 'pin', gain: 0.4 }, { t: 31.7, type: 'static', gain: 0.2 },
  { t: 33.1, type: 'reverse', gain: 0.3 }, { t: 33.98, type: 'glitch', gain: 0.35 },
  { t: 35.0, type: 'static', gain: 0.25 }, { t: 38.72, type: 'clack', gain: 0.5 }, { t: 39.4, type: 'clack', gain: 0.5, pitch: 1.1 }, { t: 39.9, type: 'buzzer', gain: 0.35 },
  { t: 40.7, type: 'sparkle', gain: 0.3 }, { t: 41.06, type: 'pop', gain: 0.35 }, { t: 41.3, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 42.94, type: 'stamp', gain: 0.55 },
  { t: 44.4, type: 'whoosh', gain: 0.3 }, { t: 46.5, type: 'pin', gain: 0.35 }, { t: 46.7, type: 'pin', gain: 0.35, pitch: 1.2 }, { t: 46.9, type: 'pin', gain: 0.35, pitch: 0.9 }, { t: 47.1, type: 'pin', gain: 0.35 }, { t: 47.5, type: 'ding', gain: 0.35 },
  { t: 49.7, type: 'swish', gain: 0.3 }, { t: 51.4, type: 'pop', gain: 0.35 }, { t: 52.1, type: 'pop', gain: 0.35, pitch: 1.2 },
  { t: 54.4, type: 'zoom', gain: 0.3 }, { t: 55.1, type: 'whoosh', gain: 0.3 },
  { t: 57.1, type: 'counter', gain: 0.4 }, { t: 58.6, type: 'riser', gain: 0.3 }, { t: 59.6, type: 'sparkle', gain: 0.35 },
  { t: 61.8, type: 'strum', gain: 0.45 }, { t: 62.6, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 104, root: 'E', maqam: 'nihavend', gain: 0.28,
  sections: [
    { from: 0, to: 2.5, mood: 'intro' }, { from: 2.5, to: 9.9, mood: 'sad' }, { from: 9.9, to: 14.8, mood: 'tense' },
    { from: 14.8, to: 33.05, mood: 'groove' }, { from: 33.05, to: 40.6, mood: 'tense' }, { from: 40.6, to: 49.6, mood: 'triumph' },
    { from: 49.6, to: 61.0, mood: 'drive' }, { from: 61.0, to: 66.2, mood: 'end' },
  ],
};
