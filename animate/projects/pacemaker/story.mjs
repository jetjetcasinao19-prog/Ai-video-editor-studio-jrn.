// "How the Pacemaker Started" — OTTOMAN VOX: John Hopps's 1950 vacuum-tube
// pacemaker in Toronto, as big as a radio, and the first fully implanted one
// in Stockholm, 1958. Ottoman-miniature cutouts on a Vox research board:
// ECG traces, a timeline, real maps, a size comparison, a shrinking line-up.
// u = seconds since the scene started; S.at('word') = when that word is said.
//
// Facts used on screen (checked):
// - 1950, Toronto: electrical engineer John Hopps (National Research Council
//   of Canada) built an external, vacuum-tube pacemaker with heart surgeons
//   Wilfred Bigelow and John Callaghan (Banting Institute, University of Toronto).
// - It was bulky and ran from the wall socket.
// - 8 October 1958, Karolinska Hospital, Stockholm: surgeon Åke Senning
//   implanted engineer Rune Elmqvist's device in Arne Larsson, aged 43 — the
//   first fully implanted pacemaker, about the size of a hockey puck.
// - Transistors made pacemakers small enough to implant.
// Sources: IEEE / Engineering and Technology History; Karolinska Institutet.
import { clamp, lerp, ease, tween, rng, TAU } from '../../lib/core.mjs';

export const meta = {
  title: 'How the Pacemaker Started',
  slug: 'pacemaker-ottomanvox',
  style: 'ottomanvox',
  width: 1080, height: 1920, fps: 30,
  duration: 65.3,
  voice: 'voice.mp3',
  seed: 127,
  captionChars: 18,
  hook: { text: 'It began as big as a *RADIO*', label: 'PACEMAKER', until: 5.55, y: 0.84 },
  brandKit: '', // How it Started (brand/): logo, handle, tagline, outro text
  outro: { at: 62.8 },
  freezes: [{ t: 36.1, dur: 0.85, label: 'THE SIZE OF A RADIO.', y: 0.26 }],
};

// ---------- the cast ----------
const HOPPS = { robe: '#2f3a4a', inner: '#f8f2e2', sash: '#c9a227', hat: 'cap', hatColor: '#3a2a20', beard: 'none', glasses: true };
const BIGELOW = { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#20408f', hat: 'cap', hatColor: '#8a7a68', beard: 'none' };
const CALLAGHAN = { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#3d8458', hat: 'cap', hatColor: '#3a2a20', beard: 'none', mustache: true };
const SENNING = { robe: '#f8f2e2', inner: '#d8d2c2', sash: '#c4371f', hat: 'cap', hatColor: '#6b4a32', beard: 'none' };
const ELMQVIST = { robe: '#3a4656', inner: '#f8f2e2', sash: '#26221e', hat: 'cap', hatColor: '#cfc6b4', beard: 'none', glasses: true };
const DOCTOR = { robe: '#20408f', inner: '#ecd57a', sash: '#c4371f', hat: 'turban', hatColor: '#20408f', beard: 'long', beardColor: '#cfc6b4' };
const RED = '#d7342a', HEART = '#b3261e', HEART_D = '#7a1414', STEEL = '#b9bec4', TRACE = '#7cf2a0', SCREEN = '#0b1410';

// ---------- props drawn for this story ----------
// A modern pacemaker: titanium can, clear header, two leads. Centre (0,0), ~ 300·s wide.
function pacemaker(c, k, s = 1, o = {}) {
  const P = k.P; c.save(); c.scale(s, s);
  if (o.leads !== false) {
    c.beginPath(); c.moveTo(-40, -150); c.bezierCurveTo(-60, -260, 120, -260, 140, -120); c.bezierCurveTo(160, 0, 60, 60, 200, 140); k.stroke(c, P.ink, 11); k.stroke(c, '#5a6470', 7);
    c.beginPath(); c.moveTo(10, -150); c.bezierCurveTo(10, -300, 220, -240, 210, -60); c.bezierCurveTo(205, 40, 150, 80, 240, 170); k.stroke(c, P.ink, 11); k.stroke(c, '#4a5560', 7);
  }
  k.rect(c, -90, -170, 180, 60, 'rgba(220,235,240,0.85)', P.ink, 3); // header
  for (const x of [-40, 10]) k.circle(c, x, -140, 14, '#8a9096', P.ink, 2);
  c.beginPath(); c.moveTo(-130, -110); c.lineTo(130, -110); c.bezierCurveTo(170, -110, 170, 150, 0, 160); c.bezierCurveTo(-170, 150, -170, -110, -130, -110); c.closePath();
  const g = c.createLinearGradient(-150, -110, 150, 160); g.addColorStop(0, '#eef1f3'); g.addColorStop(0.5, STEEL); g.addColorStop(1, '#7d848b');
  c.fillStyle = g; c.fill(); k.stroke(c, P.ink, 4);
  c.beginPath(); c.moveTo(-90, -60); c.quadraticCurveTo(-40, -90, 20, -70); k.stroke(c, 'rgba(255,255,255,0.8)', 8);
  c.restore();
}
// A stylized heart (front view) that pulses with beat 0..1. Centre (0,0), ~ 340·s wide.
function heart(c, k, s = 1, beat = 0) {
  const P = k.P, b = 1 + 0.06 * beat; c.save(); c.scale(s * b, s * b);
  c.beginPath(); c.moveTo(-40, -150); c.quadraticCurveTo(-40, -230, 30, -230); c.quadraticCurveTo(110, -230, 100, -160); k.stroke(c, P.ink, 46); k.stroke(c, '#c4371f', 38); // aorta
  c.beginPath(); c.moveTo(-90, -150); c.lineTo(-100, -230); k.stroke(c, P.ink, 34); k.stroke(c, '#20408f', 26); // vena cava
  c.beginPath(); c.moveTo(0, 190); c.bezierCurveTo(-170, 120, -190, -60, -110, -140); c.bezierCurveTo(-60, -180, 10, -160, 20, -120); c.bezierCurveTo(70, -180, 170, -150, 170, -40); c.bezierCurveTo(170, 60, 90, 140, 0, 190); c.closePath();
  k.fillStroke(c, HEART, P.ink, 4);
  c.beginPath(); c.moveTo(20, -120); c.bezierCurveTo(10, -20, 40, 80, 0, 190); k.stroke(c, HEART_D, 5);
  for (const [x0, y0, x1, y1] of [[-120, -60, -40, 60], [90, -90, 120, 40]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 20, (y0 + y1) / 2, x1, y1); k.stroke(c, '#e0a24f', 4); }
  c.beginPath(); c.ellipse(-60, -80, 30, 16, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fill();
  c.restore();
}
// The pulse of a heartbeat for a given mode at time t: 0..1 peak.
function beatAt(t, mode = 'regular') {
  const period = mode === 'slow' ? 1.6 : 0.85;
  const ph = (t % period) / period;
  if (mode === 'skip' && Math.floor(t / period) % 3 === 2) return 0;
  return Math.max(0, 1 - ph * 6);
}
// An ECG monitor trace in w×h, scrolling with t. mode: regular | skip | paced.
function ecg(c, k, w, h, t, mode = 'regular') {
  const P = k.P;
  k.rect(c, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, '#3a3a40', P.ink, 3);
  c.fillStyle = SCREEN; c.fillRect(-w / 2, -h / 2, w, h);
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  c.strokeStyle = 'rgba(124,242,160,0.12)'; c.lineWidth = 1; for (let x = -w / 2; x < w / 2; x += 24) { c.beginPath(); c.moveTo(x, -h / 2); c.lineTo(x, h / 2); c.stroke(); }
  const period = 120, skipEvery = mode === 'skip' ? 3 : 0;
  c.beginPath();
  for (let x = 0; x <= w; x += 3) {
    const pos = x + t * 140, n = Math.floor(pos / period), ph = (pos % period) / period;
    let y = 0;
    const skip = skipEvery && n % skipEvery === 2;
    if (!skip) { if (ph > 0.3 && ph < 0.34) y = -h * 0.36; else if (ph > 0.34 && ph < 0.38) y = h * 0.22; else if (ph > 0.55 && ph < 0.7) y = -h * 0.08 * Math.sin((ph - 0.55) / 0.15 * Math.PI); }
    if (mode === 'paced' && ph > 0.27 && ph < 0.285) y = -h * 0.42;
    x ? c.lineTo(-w / 2 + x, y) : c.moveTo(-w / 2, y);
  }
  c.strokeStyle = TRACE; c.lineWidth = 4; c.stroke();
  c.restore();
}
// Hopps's 1950 pacemaker: a cabinet with dials, glowing vacuum tubes, a mains cord. Base centre (0,0), ~ 520·s wide.
function box1950(c, k, s = 1, o = {}) {
  const P = k.P, t = o.t || 0; c.save(); c.scale(s, s);
  for (let i = 0; i < 4; i++) { const x = -150 + i * 100; c.beginPath(); c.moveTo(x - 24, -300); c.lineTo(x - 24, -400); c.quadraticCurveTo(x, -440, x + 24, -400); c.lineTo(x + 24, -300); c.closePath(); c.fillStyle = 'rgba(220,235,240,0.6)'; c.fill(); k.stroke(c, P.ink, 2.5); c.save(); c.globalAlpha = 0.6 + 0.3 * Math.sin(t * 6 + i); k.rect(c, x - 10, -380, 20, 60, '#ffb347', null); c.restore(); }
  k.rect(c, -260, -300, 520, 300, '#5a4a3a', P.ink, 4);
  k.rect(c, -240, -280, 480, 260, '#6b5a48', P.ink, 2);
  for (let i = 0; i < 3; i++) { const x = -150 + i * 150; k.circle(c, x, -180, 44, '#e9e4da', P.ink, 3); c.save(); c.translate(x, -180); c.rotate(-1 + i * 0.7 + Math.sin(t + i) * 0.1); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -34); k.stroke(c, RED, 4); c.restore(); }
  for (let i = 0; i < 3; i++) k.circle(c, -150 + i * 150, -70, 16, '#2a2622', P.ink, 2);
  k.rect(c, 120, -110, 90, 40, '#e9e4da', P.ink, 2); c.font = '700 20px PlexMono'; c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PULSE', 165, -90);
  if (o.cord !== false) { c.beginPath(); c.moveTo(260, -40); c.bezierCurveTo(340, -40, 300, 40, 380, 30); k.stroke(c, P.ink, 8); k.rect(c, 376, 14, 40, 32, '#2a2622', P.ink, 2); }
  c.restore();
}
// A 1950 table radio. Base centre (0,0), ~ 460·s wide.
function radio(c, k, s = 1) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-230, 0); c.lineTo(-230, -220); c.quadraticCurveTo(-230, -300, -150, -300); c.lineTo(150, -300); c.quadraticCurveTo(230, -300, 230, -220); c.lineTo(230, 0); c.closePath(); k.fillStroke(c, '#8a5a34', P.ink, 4);
  k.rect(c, -200, -260, 220, 220, '#e9d9b6', P.ink, 3);
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-190, -245 + i * 24); c.lineTo(10, -245 + i * 24); k.stroke(c, '#8a6a48', 3); }
  k.rect(c, 50, -260, 150, 70, '#f4ead2', P.ink, 2.5); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(62 + i * 18, -240); c.lineTo(62 + i * 18, -220); k.stroke(c, P.ink, 1.5); }
  k.circle(c, 90, -110, 30, '#3a2a20', P.ink, 2.5); k.circle(c, 165, -110, 30, '#3a2a20', P.ink, 2.5);
  c.restore();
}
// Elmqvist's 1958 implant: a round epoxy disc with the circuit visible inside. Centre (0,0), radius r.
function puck(c, k, r) {
  const P = k.P;
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = 'rgba(210,190,120,0.85)'; c.fill(); k.stroke(c, P.ink, 4);
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.92, 0, TAU); c.clip();
  for (let i = 0; i < 3; i++) k.rect(c, -r * 0.6 + i * r * 0.42, -r * 0.5, r * 0.32, r * 0.5, '#7a7f86', P.ink, 2); // cells
  for (let i = 0; i < 4; i++) k.rect(c, -r * 0.55 + i * r * 0.3, r * 0.15, r * 0.16, r * 0.22, '#3a3a40', P.ink, 1.5); // transistors
  c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); c.lineWidth = r * 0.06; c.strokeStyle = '#b87333'; c.stroke(); // charging coil
  c.restore();
  c.beginPath(); c.moveTo(r * 0.9, -r * 0.2); c.bezierCurveTo(r * 1.4, -r * 0.4, r * 1.4, r * 0.6, r * 1.9, r * 0.4); k.stroke(c, P.ink, 8); k.stroke(c, '#5a6470', 4);
  c.save(); c.globalAlpha = 0.35; c.beginPath(); c.arc(-r * 0.3, -r * 0.4, r * 0.3, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore();
}
// A chest silhouette (X-ray look) with a pacemaker under the collarbone and a lead to the heart. Centre (0,0).
function chest(c, k, s = 1, t = 0) {
  const P = k.P; c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-260, 320); c.lineTo(-250, -120); c.quadraticCurveTo(-240, -230, -110, -260); c.lineTo(110, -260); c.quadraticCurveTo(240, -230, 250, -120); c.lineTo(260, 320); c.closePath();
  c.fillStyle = '#16203a'; c.fill(); k.stroke(c, P.ink, 3);
  c.strokeStyle = 'rgba(232,242,255,0.75)'; c.lineWidth = 6;
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -160 + i * 60); c.quadraticCurveTo(sd * 200, -180 + i * 60, sd * 190, -100 + i * 60); c.stroke(); }
  c.beginPath(); c.moveTo(0, -200); c.lineTo(0, 320); c.lineWidth = 10; c.stroke();
  c.beginPath(); c.moveTo(-200, -210); c.lineTo(-30, -190); c.moveTo(200, -210); c.lineTo(30, -190); c.lineWidth = 9; c.stroke();
  c.save(); c.translate(40, 60); c.globalAlpha = 0.85; heart(c, k, 0.42, beatAt(t, 'regular')); c.restore();
  c.beginPath(); c.moveTo(-150, -150); c.bezierCurveTo(-100, -100, -20, -60, 30, 60); c.strokeStyle = '#c9cdd0'; c.lineWidth = 4; c.stroke();
  c.save(); c.translate(-160, -150); pacemaker(c, k, 0.28, { leads: false }); c.restore();
  c.restore();
}

export const scenes = [
  { // 0.02 "Imagine a tiny machine that can help…"
    start: 0, title: 'The Pacemaker',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ti = S.at('tiny');
      v.board(ctx, 'slate');
      S.cam(lerp(1.1, 1.0, tween(u, 0, 2.6)), W / 2, 420);
      S.fx.rays(ctx, W / 2, 400, u, { color: 'rgba(185,190,196,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 40, 400, { w: 700, h: 760, ox: 300, oy: 400, at: -0.12, enter: 'slap', border: 13, rot: -0.06 }, c => pacemaker(c, k, 1.45));
      v.label(ctx, 'A MODERN PACEMAKER', 700, 80, 470, 380, tween(u, ti - 0.1, ti + 0.4), { color: RED, mono: true, size: 26 });
    },
  },
  { // 2.42 "…keep a human heart beating regularly."
    start: 2.6, title: 'The Heartbeat', trans: 'whip',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, he = S.at('heart'), re = S.at('regularly');
      v.board(ctx, 'cream');
      v.cutout(ctx, W / 2, 430, { w: 520, h: 560, at: 0, enter: 'drop', border: 11 }, c => heart(c, k, 1.25, beatAt(S.t)));
      ctx.save(); ctx.translate(W / 2, 860); ecg(ctx, k, 760, 180, S.t); ctx.restore();
      v.label(ctx, 'HEART', 800, 120, 640, 300, tween(u, he - 0.2, he + 0.3), { color: RED, size: 30 });
      v.label(ctx, 'REGULAR BEAT', 200, 720, 300, 820, tween(u, re - 0.1, re + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 5.64 "But before modern pacemakers existed,…"
    start: 5.55, title: 'A Heart That Skips', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, be = S.at('before'), ex = S.at('existed');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 400, { w: 520, h: 560, at: 0, enter: 'drop', border: 11 }, c => heart(c, k, 1.2, beatAt(S.t, 'skip')));
      ctx.save(); ctx.translate(W / 2, 860); ecg(ctx, k, 760, 180, S.t, 'skip'); ctx.restore();
      v.label(ctx, 'BEATS SKIPPED', 760, 700, 640, 860, tween(u, be + 0.3, be + 0.8), { color: RED, mono: true, size: 24 });
      S.fx.shake(ctx, u, ex, 5, 0.3);
    },
  },
  { // 8.22 "…doctors faced a serious challenge."
    start: 8.1, title: 'The Challenge', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, dc = S.at('doctors'), ch = S.at('challenge');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.8)), W / 2, 560);
      v.cutout(ctx, 320, 1040, { w: 340, h: 640, ox: 170, oy: 620, at: dc - 0.3, enter: 'left', border: 10 }, c => k.figure(c, 0, 0, { ...DOCTOR, s: 2.0, armF: [-1.0, 0.6], hold: cc => { cc.beginPath(); cc.moveTo(0, 0); cc.quadraticCurveTo(30, 40, 10, 80); k.stroke(cc, '#3a3a40', 4); k.circle(cc, 10, 84, 10, '#c9cdd0', P.ink, 2); }, mood: u > ch ? 'sad' : 'calm', look: 0.3 }));
      v.cutout(ctx, 720, 480, { w: 300, h: 320, at: 0.1, enter: 'pop', border: 9 }, c => heart(c, k, 0.7, beatAt(S.t, 'skip')));
      k.stamp(ctx, 'NO FIX', 700, 860, 72, tween(u, ch - 0.05, ch + 0.3), -0.14, RED);
    },
  },
  { // 11.04 "This is how the artificial pacemaker started."
    start: 10.9, title: 'How It Started', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('pacemaker'), 0.05, 0.3);
      v.chapter(ctx, 1, 'The *pacemaker*', tween(u, 0, 1.2));
    },
  },
  { // 14.78 "In 1950,…"
    start: 14.5, title: '1950', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1950');
      v.board(ctx, 'grid');
      const X = y => 90 + (y - 1945) / 20 * 760;
      S.cam(lerp(1.0, 1.3, tween(u, yr, yr + 1.0, ease.inOut)), lerp(W / 2, X(1950), tween(u, yr, yr + 1.0, ease.inOut)), 560);
      v.timeline(ctx, 90, 620, 760, 1945, 1965, tween(u, 0, 0.5), [{ y: 1950, text: 'Toronto', k: tween(u, yr - 0.1, yr + 0.3), color: RED }, { y: 1958, text: 'Stockholm', k: tween(u, yr + 0.3, yr + 0.6), color: P.lapis }], { step: 1 });
    },
  },
  { // 16.00 "…Canadian electrical engineer John Hopps…"
    start: 15.9, title: 'John Hopps', trans: 'slide', source: 'National Research Council of Canada',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, en = S.at('engineer'), jh = S.at('Hopps');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.4)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'John A. Hopps', print: { mode: 'duo', cell: 6 } }, (c, w, h) => {
        c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h);
        k.figure(c, w / 2, h - 10, { ...HOPPS, s: 2.6, armF: [-0.5, 1.0], look: 0.1 });
      });
      v.label(ctx, 'ELECTRICAL ENGINEER', 740, 240, 440, 330, tween(u, en - 0.1, en + 0.5), { color: v.VP.ink, size: 26 });
      v.label(ctx, 'CANADA', 780, 900, 600, 760, tween(u, jh, jh + 0.5), { color: RED, mono: true, size: 26 });
    },
  },
  { // 18.36 "…developed an early electronic pacemaker…"
    start: 18.3, title: 'The 1950 Pacemaker', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, el = S.at('electronic');
      v.board(ctx, 'grid');
      S.cam(lerp(1.0, 1.1, tween(u, 0, 2.6)), W / 2, 560);
      v.cutout(ctx, W / 2 - 40, 820, { w: 900, h: 600, ox: 430, oy: 520, at: 0, enter: 'up', border: 11 }, c => box1950(c, k, 1.3, { t: S.t }));
      v.label(ctx, 'VACUUM TUBES', 760, 120, 520, 330, tween(u, el - 0.2, el + 0.3), { color: RED, mono: true, size: 24 });
      v.label(ctx, 'PLUGGED INTO THE WALL', 680, 1000, 830, 860, tween(u, el + 0.4, el + 0.9), { mono: true, size: 22 });
    },
  },
  { // 21.14 "…while working with heart surgeons…"
    start: 21.0, title: 'Toronto', trans: 'push', source: 'Natural Earth; Banting Institute, University of Toronto',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wo = S.at('working'), su = S.at('surgeons');
      const TOR = [-79.38, 43.65];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'vox', center: [-80, 46], span: 28, detail: '50m', highlight: { Canada: P.ochreLight },
        cities: [{ at: TOR, name: 'Toronto', k: tween(u, wo - 0.2, wo + 0.3), dy: -64 }] });
      v.label(ctx, 'UNIVERSITY OF TORONTO', 360, 940, 494, 712, tween(u, su - 0.1, su + 0.4), { color: P.lapis, mono: true, size: 24 });
    },
  },
  { // 22.84 "…Wilfred Bigelow and John Callaghan."
    start: 22.75, title: 'The Surgeons', trans: 'slide', source: 'Bigelow, Callaghan & Hopps, 1950',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, wb = S.at('Wilfred'), jc = S.at('Callaghan');
      v.board(ctx, 'cork');
      [[BIGELOW, 'WILFRED BIGELOW', wb], [CALLAGHAN, 'JOHN CALLAGHAN', jc]].forEach(([fig, txt, at], i) => {
        const x = 260 + i * 420;
        v.photo(ctx, x, 470, 360, 560, { rot: i ? 0.05 : -0.04, at: at - 0.4, enter: 'slap', print: { mode: 'duo', cell: 5 }, tape: false }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 6, { ...fig, s: 1.6, face: i ? -1 : 1 }); });
        if (u > at - 0.2) v.pin(ctx, x, 190, i ? RED : P.lapis, 14);
        v.label(ctx, txt, x, 860, x, 760, tween(u, at, at + 0.5), { color: v.VP.ink, mono: true, size: 22 });
      });
      v.headline(ctx, 'heart *surgeons*', W / 2, 1000, 50, { at: 0.1 });
    },
  },
  { // 26.04 "His invention used electrical impulses to stimulate the heart."
    start: 25.95, title: 'Electric Pulses', trans: 'push',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, im = S.at('impulses'), st = S.at('stimulate');
      v.board(ctx, 'cream');
      v.cutout(ctx, 220, 560, { w: 360, h: 300, ox: 180, oy: 260, at: 0, enter: 'drop', border: 9 }, c => box1950(c, k, 0.6, { t: S.t, cord: false }));
      v.cutout(ctx, 720, 460, { w: 380, h: 420, at: 0.1, enter: 'drop', border: 9 }, c => heart(c, k, 0.9, u > st - 0.2 ? beatAt(S.t, 'regular') : 0));
      ctx.save(); ctx.strokeStyle = '#5a6470'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(370, 460); ctx.bezierCurveTo(470, 380, 520, 540, 600, 470); ctx.stroke(); ctx.restore();
      if (u > im - 0.3) for (let i = 0; i < 4; i++) { const p = ((S.t * 1.2 + i * 0.25) % 1), x = lerp(370, 600, p), y = 460 + Math.sin(p * Math.PI * 2) * -40; k.circle(ctx, x, y, 10, v.VP.hi, P.ink, 2); }
      ctx.save(); ctx.translate(W / 2, 900); ecg(ctx, k, 760, 160, S.t, 'paced'); ctx.restore();
      v.label(ctx, 'ELECTRIC PULSES', 480, 220, 480, 430, tween(u, im - 0.1, im + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
    },
  },
  { // 30.22 "But there was one problem."
    start: 30.1, title: 'One Problem', trans: 'tear',
    draw(ctx, u, S) {
      const { v } = S;
      S.fx.punch(ctx, u, S.at('problem'), 0.05, 0.3);
      v.chapter(ctx, 2, 'One *problem*', tween(u, 0, 1.2));
    },
  },
  { // 32.08 "The original machine was huge,…"
    start: 31.95, title: 'Huge', trans: 'cut',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, hu = S.at('huge');
      v.board(ctx, 'grid');
      S.fx.punch(ctx, u, hu, 0.08, 0.35);
      v.cutout(ctx, W / 2 - 30, 880, { w: 940, h: 700, ox: 450, oy: 620, at: 0, enter: 'up', border: 11 }, c => box1950(c, k, 1.55, { t: S.t }));
      k.stamp(ctx, 'HUGE', W / 2, 140, 100, tween(u, hu - 0.05, hu + 0.3), -0.12, RED);
    },
  },
  { // 34.50 "…roughly the size of a small radio."
    start: 34.4, title: 'Radio-Sized', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, si = S.at('size'), ra = S.at('radio');
      v.board(ctx, 'cream');
      v.cutout(ctx, 250, 700, { w: 420, h: 400, ox: 210, oy: 370, at: 0, enter: 'drop', border: 9 }, c => box1950(c, k, 0.72, { t: S.t, cord: false }));
      v.cutout(ctx, 690, 700, { w: 420, h: 400, ox: 210, oy: 370, at: si - 0.2, enter: 'drop', border: 9 }, c => radio(c, k, 0.82));
      v.headline(ctx, '=', W / 2 - 20, 560, 110, { at: si, font: v.FONT.block, color: RED });
      v.label(ctx, '1950 PACEMAKER', 250, 140, 250, 330, tween(u, 0.2, 0.7), { mono: true, size: 22 });
      v.label(ctx, 'A SMALL RADIO', 690, 140, 690, 330, tween(u, ra - 0.1, ra + 0.4), { color: RED, mono: true, size: 22 });
    },
  },
  { // 37.34 "Years later, engineers and doctors continued improving the technology."
    start: 37.2, title: 'Smaller and Smaller', trans: 'push', source: 'Transistors replaced vacuum tubes in the 1950s',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ye = S.at('Years'), im = S.at('improving'), te = S.at('technology');
      v.board(ctx, 'grid');
      const sizes = [[210, 0.68, 'TUBES'], [570, 0.4, 'TRANSISTORS'], [820, 0.22, 'SMALLER']];
      sizes.forEach(([x, sc, txt], i) => {
        const at = ye - 0.1 + i * 0.6;
        v.cutout(ctx, x, 720, { w: 520 * sc + 60, h: 460 * sc + 60, ox: (520 * sc + 60) / 2, oy: 420 * sc + 40, at, enter: 'pop', border: 8 }, c => box1950(c, k, sc, { t: S.t, cord: false }));
        v.label(ctx, txt, x, 880, x, 760, tween(u, at + 0.2, at + 0.6), { mono: true, size: 20, color: i === 1 ? RED : v.VP.ink });
      });
      v.arrow(ctx, 120, 980, 840, 980, tween(u, im - 0.2, te + 0.4), RED, 9, 0);
      v.headline(ctx, 'engineers + *doctors*', W / 2, 200, 56, { at: ye + 0.4, maxW: 860 });
    },
  },
  { // 42.12 "In 1958,…"
    start: 41.7, title: '1958', trans: 'slide',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, yr = S.at('1958');
      v.board(ctx, 'grid');
      v.counter(ctx, W / 2, 480, 1950, 1958, tween(u, yr - 0.3, yr + 0.6), { size: 220, comma: false });
      v.headline(ctx, '8 October 1958', W / 2, 700, 44, { at: yr + 0.5, font: v.FONT.mono, color: v.VP.inkSoft });
    },
  },
  { // 43.54 "…the first fully implantable pacemaker…"
    start: 43.45, title: 'Fully Implantable', trans: 'zoom', source: "Rune Elmqvist's device, 1958",
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, fu = S.at('fully'), im = S.at('implantable');
      v.board(ctx, 'slate');
      S.fx.rays(ctx, W / 2 - 80, 470, u, { color: 'rgba(210,190,120,0.45)', alpha: 0.4 });
      v.cutout(ctx, W / 2 - 80, 470, { w: 620, h: 480, at: fu - 0.4, enter: 'slap', border: 11 }, c => puck(c, k, 170));
      v.label(ctx, 'HOCKEY-PUCK SIZE', 720, 840, 560, 600, tween(u, im - 0.1, im + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 24 });
      v.headline(ctx, '*inside* the body', W / 2, 120, 64, { at: im, color: v.VP.cream, accentColor: v.VP.ink, hiBlend: 'source-over' });
    },
  },
  { // 45.86 "…was placed in a human patient in Sweden…"
    start: 45.8, title: 'Stockholm', trans: 'push', source: 'Natural Earth; Karolinska Hospital',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, pa = S.at('patient'), sw = S.at('Sweden');
      const STO = [18.07, 59.33];
      S.cam(lerp(1.15, 1.0, tween(u, 0, 1.2, ease.outCubic)), W / 2, H / 2);
      v.map(ctx, 0, 0, W, H, { style: 'piri', center: [16.5, 60.5], span: 14, detail: '50m', highlight: { Sweden: P.ochreLight },
        cities: [{ at: STO, name: 'Stockholm', k: tween(u, sw - 0.2, sw + 0.3), dy: -64 }] });
      v.label(ctx, 'PATIENT: ARNE LARSSON, 43', 470, 960, 600, 700, tween(u, pa - 0.1, pa + 0.4), { color: RED, mono: true, size: 24 });
    },
  },
  { // 48.84 "…by surgeon Åke Senning,…"
    start: 48.7, title: 'Åke Senning', trans: 'slide', source: 'Karolinska Hospital, 8 Oct 1958',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, su = S.at('surgeon'), ak = S.at('Åke');
      v.board(ctx, 'cream');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 2.1)), W / 2, 560);
      v.photo(ctx, 380, 560, 600, 840, { rot: -0.03, at: 0, enter: 'drop', caption: 'Åke Senning', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...SENNING, s: 2.6, armF: [-0.6, 1.0] }); });
      v.label(ctx, 'SURGEON', 780, 240, 440, 330, tween(u, su - 0.1, su + 0.4), { color: v.VP.ink, size: 30 });
      v.label(ctx, 'SWEDEN', 780, 900, 600, 760, tween(u, ak + 0.2, ak + 0.7), { color: P.lapis, mono: true, size: 24 });
    },
  },
  { // 50.82 "…using a device developed by engineer Rune Elmqvist."
    start: 50.75, title: 'Rune Elmqvist', trans: 'push', source: 'Elema-Schönander, Stockholm',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, de = S.at('device'), ru = S.at('Rune');
      v.board(ctx, 'kraft');
      S.cam(lerp(1.0, 1.08, tween(u, 0, 3.8)), W / 2, 560);
      v.photo(ctx, 300, 560, 480, 760, { rot: 0.03, at: 0, enter: 'drop', caption: 'Rune Elmqvist', print: { mode: 'duo', cell: 6 } }, (c, w, h) => { c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, w, h); k.figure(c, w / 2, h - 10, { ...ELMQVIST, s: 2.2, armF: [-0.8, 0.9] }); });
      v.cutout(ctx, 720, 520, { w: 340, h: 300, at: de - 0.2, enter: 'pop', border: 9 }, c => { c.translate(-40, 0); puck(c, k, 90); });
      v.label(ctx, 'ENGINEER', 720, 900, 420, 640, tween(u, ru - 0.1, ru + 0.4), { color: RED, size: 28 });
    },
  },
  { // 54.80 "That early invention helped pave the way…"
    start: 54.6, title: 'Smaller Every Time', trans: 'swipe',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, ea = S.at('early'), pa = S.at('pave');
      v.board(ctx, 'cream');
      const items = [[180, 1950, c => box1950(c, k, 0.62, { t: S.t, cord: false }), 400, 360, 320], [520, 1958, c => { c.translate(0, -100); puck(c, k, 80); }, 260, 260, 230], [800, 'TODAY', c => { c.translate(0, -70); pacemaker(c, k, 0.32, { leads: false }); }, 180, 200, 160]];
      items.forEach(([x, yr, art, w, h, oy], i) => {
        const at = ea - 0.3 + i * 0.4;
        v.cutout(ctx, x, 700, { w, h, ox: w / 2, oy, at, enter: 'up', border: 8 }, art);
        v.headline(ctx, String(yr), x, 800, 40, { at, font: v.FONT.mono, color: v.VP.ink });
      });
      v.arrow(ctx, 120, 900, 860, 900, tween(u, pa - 0.2, pa + 0.6), RED, 9, 0);
    },
  },
  { // 57.24 "…for the compact pacemakers used today."
    start: 57.2, title: 'Today', trans: 'zoom',
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S, co = S.at('compact'), td = S.at('today');
      v.board(ctx, 'slate');
      v.cutout(ctx, W / 2, 520, { w: 620, h: 700, at: 0, enter: 'drop', border: 11 }, c => chest(c, k, 1.0, S.t));
      ctx.save(); ctx.translate(W / 2, 960); ecg(ctx, k, 700, 110, S.t, 'paced'); ctx.restore();
      v.label(ctx, 'MATCHBOX-SIZED', 780, 120, 330, 360, tween(u, co - 0.1, co + 0.4), { color: v.VP.hi, text: v.VP.ink, mono: true, size: 22 });
      k.stamp(ctx, 'TODAY', 780, 760, 64, tween(u, td - 0.05, td + 0.3), -0.12, RED);
    },
  },
  { // 61.02 outro: "Every legend has a beginning."
    start: 60.9, title: 'How It Started', trans: 'swipe', still: true,
    draw(ctx, u, S) {
      const { k, P, W, H, v } = S;
      v.board(ctx, 'kraft');
      v.cutout(ctx, W / 2, 400, { w: 460, h: 460, at: 0.05, enter: 'drop', border: 12 }, c => {
        k.circle(c, 0, 0, 200, P.lapis, P.gold, 10);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.circle(c, Math.cos(a) * 214, Math.sin(a) * 214, 7, i % 2 ? P.verm : P.goldLight, P.goldDeep, 1.5); }
        if (S.logo) { c.save(); c.beginPath(); c.arc(0, 0, 188, 0, TAU); c.clip(); c.drawImage(S.logo, -188, -188, 376, 376); c.restore(); }
      });
      v.headline(ctx, 'Every legend has a *beginning*', W / 2, 800, 74, { at: 0.15, maxW: 820 });
      const art = [c => { c.translate(0, -10); box1950(c, k, 0.3, { cord: false }); }, c => { c.translate(0, -80); puck(c, k, 60); }, c => { c.translate(0, -70); pacemaker(c, k, 0.3, { leads: false }); }];
      art.forEach((a, i) => v.cutout(ctx, 200 + i * 270, 1110, { w: 210, h: 220, ox: 105, oy: 170, at: 0.5 + i * 0.12, enter: 'up', border: 8 }, a));
    },
  },
];

export const sfx = [
  { t: 0.02, type: 'slam', gain: 0.45 }, { t: 0.2, type: 'heartbeat', gain: 0.35 }, { t: 1.2, type: 'marker', gain: 0.35 },
  { t: 2.7, type: 'heartbeat', gain: 0.45 }, { t: 3.55, type: 'heartbeat', gain: 0.45 }, { t: 4.4, type: 'heartbeat', gain: 0.45 }, { t: 4.2, type: 'marker', gain: 0.35 },
  { t: 5.7, type: 'heartbeat', gain: 0.4 }, { t: 6.55, type: 'heartbeat', gain: 0.4 }, { t: 7.1, type: 'buzzer', gain: 0.25 }, { t: 7.4, type: 'heartbeat', gain: 0.25, pitch: 0.8 },
  { t: 8.3, type: 'swish', gain: 0.3 }, { t: 9.7, type: 'stamp', gain: 0.55 },
  { t: 12.5, type: 'hit', gain: 0.5 },
  { t: 14.8, type: 'marker', gain: 0.4 }, { t: 15.3, type: 'pin', gain: 0.4 },
  { t: 16.0, type: 'scan', gain: 0.35 }, { t: 16.9, type: 'marker', gain: 0.35 },
  { t: 18.4, type: 'rumble', gain: 0.25 }, { t: 19.6, type: 'buzz', gain: 0.35 }, { t: 20.3, type: 'marker', gain: 0.35 },
  { t: 21.6, type: 'pin', gain: 0.4 }, { t: 22.4, type: 'marker', gain: 0.35 },
  { t: 22.9, type: 'pin', gain: 0.4 }, { t: 24.4, type: 'pin', gain: 0.4, pitch: 1.2 },
  { t: 26.1, type: 'swish', gain: 0.3 }, { t: 27.6, type: 'click', gain: 0.4 }, { t: 28.1, type: 'heartbeat', gain: 0.45 }, { t: 28.9, type: 'heartbeat', gain: 0.45 },
  { t: 30.3, type: 'reverse', gain: 0.3 }, { t: 30.95, type: 'hit', gain: 0.5 },
  { t: 32.0, type: 'thud', gain: 0.4 }, { t: 33.35, type: 'stamp', gain: 0.55 },
  { t: 34.5, type: 'swish', gain: 0.3 }, { t: 35.0, type: 'static', gain: 0.25 }, { t: 35.9, type: 'marker', gain: 0.4 },
  { t: 37.4, type: 'pop', gain: 0.35 }, { t: 38.0, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 38.6, type: 'pop', gain: 0.35, pitch: 1.4 }, { t: 40.1, type: 'whoosh', gain: 0.35 },
  { t: 42.1, type: 'counter', gain: 0.45 }, { t: 42.9, type: 'pen', gain: 0.3 },
  { t: 43.6, type: 'slam', gain: 0.4 }, { t: 44.5, type: 'sparkle', gain: 0.4 },
  { t: 45.9, type: 'whoosh', gain: 0.3 }, { t: 47.2, type: 'marker', gain: 0.35 }, { t: 47.9, type: 'pin', gain: 0.4 },
  { t: 48.8, type: 'scan', gain: 0.35 }, { t: 49.4, type: 'marker', gain: 0.35 },
  { t: 50.9, type: 'scan', gain: 0.35 }, { t: 51.1, type: 'pop', gain: 0.4 }, { t: 52.9, type: 'marker', gain: 0.35 },
  { t: 54.7, type: 'pop', gain: 0.35 }, { t: 55.1, type: 'pop', gain: 0.35, pitch: 1.2 }, { t: 55.5, type: 'pop', gain: 0.35, pitch: 1.4 }, { t: 56.5, type: 'marker', gain: 0.4 },
  { t: 57.3, type: 'heartbeat', gain: 0.4 }, { t: 58.15, type: 'heartbeat', gain: 0.4 }, { t: 59.45, type: 'stamp', gain: 0.55 },
  { t: 61.05, type: 'strum', gain: 0.45 }, { t: 61.9, type: 'sparkle', gain: 0.35 },
];

export const music = {
  kit: 'vox', bpm: 96, root: 'D', maqam: 'rast', gain: 0.28,
  sections: [
    { from: 0, to: 2.6, mood: 'intro' }, { from: 2.6, to: 5.55, mood: 'groove' }, { from: 5.55, to: 10.9, mood: 'tense' },
    { from: 10.9, to: 14.5, mood: 'tense' }, { from: 14.5, to: 30.1, mood: 'groove' }, { from: 30.1, to: 37.2, mood: 'sad' },
    { from: 37.2, to: 54.6, mood: 'drive' }, { from: 54.6, to: 60.9, mood: 'triumph' }, { from: 60.9, to: 65.3, mood: 'end' },
  ],
};
