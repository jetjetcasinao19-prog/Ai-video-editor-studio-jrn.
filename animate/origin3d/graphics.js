// Explainer graphics and close-up inserts, drawn in 2D. Each is draw(g, w, h, u, o) with u = seconds since it appeared.
// Use them as a whole shot ({ set: null, at, graphic: G.map({…}) }), on a card or screen in the 3D world
// (props 'frame' / 'screen' / 'billboard' take draw: (g, w, h, t) => G.timeline(o)(g, w, h, t - t0)), or in story.overlay.
//   G.map({ points: [[lon, lat, 'Label'], …], route: true, region: [lon0, lon1, lat0, lat1], title })   real borders (Natural Earth)
//   G.timeline({ items: [[1823, 'The poem'], [1863, 'Nast']], title })      G.counter({ from: 0, to: 10000, prefix: 'ƒ', label })
//   G.bars({ items: [['1920', 3], ['1931', 9]], title, unit })           G.split({ left: draw, right: draw, labels: ['THEN', 'NOW'] })
//   INSERT.clock | coin | signature | hand | stamp(text) | ticket(text) | letter(text) | bottle | newspaper(headline)
import { feature, mesh as tmesh } from '../node_modules/topojson-client/src/index.js';
const INK = '#17110f', PAPER = '#efe2c4', RED = '#b5232f', GOLD = '#e2b64a', TAU = Math.PI * 2;
const eo = x => x >= 1 ? 1 : 1 - Math.pow(2, -9 * Math.max(0, x));
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const font = (g, s) => { g.font = `${s}px "Archivo Black"`; };
const label = (g, s, x, y, size, col = INK, align = 'center') => { font(g, size); g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .18; g.strokeStyle = '#fff8e8'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
const paperBg = (g, w, h) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,80,40,.06)'; for (let i = 0; i < 160; i++) { g.beginPath(); g.ellipse((i * 97.3) % w, (i * 61.7) % h, 10 + i % 30, 6 + i % 14, i, 0, TAU); g.fill(); } const v = g.createRadialGradient(w / 2, h / 2, w * .3, w / 2, h / 2, w * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(70,40,10,.35)'); g.fillStyle = v; g.fillRect(0, 0, w, h); };
const title = (g, w, h, s, u) => { if (!s) return; const k = eo(u / .3); let fs = h * .05; font(g, fs); while (g.measureText(s).width > w * .78) font(g, fs *= .92); g.save(); g.globalAlpha = k; label(g, s, w / 2, h * .1, fs); g.restore(); };

let WORLD = null;
export async function loadMap() { if (!WORLD) { const topo = await (await fetch(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url))).json(); WORLD = { land: feature(topo, topo.objects.countries), borders: tmesh(topo, topo.objects.countries, (a, b) => a !== b) }; } return WORLD; }
export const G = {
  map(o) {
    const [l0, l1, b0, b1] = o.region || [-130, 50, 10, 65];
    return (g, w, h, u) => {
      g.fillStyle = '#9ccbe0'; g.fillRect(0, 0, w, h);
      const z = 1 + Math.min(u, 6) * .015, cx = w / 2, cy = h / 2;
      g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
      const sx = w / (l1 - l0), sy = sx * 1.25, oy = h / 2 + ((b0 + b1) / 2) * sy, P = ([lon, lat]) => [(lon - l0) * sx, oy - lat * sy];
      if (WORLD) {
        g.fillStyle = '#e9dcb4'; g.strokeStyle = 'rgba(90,70,40,.55)'; g.lineWidth = 1.5;
        for (const f of WORLD.land.features) { const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
          for (const poly of polys) { g.beginPath(); for (const ring of poly) ring.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.fill('evenodd'); } }
        g.beginPath(); for (const line of WORLD.borders.coordinates) line.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      }
      const pts = (o.points || []).map(p => [...P(p), p[2]]);
      if (o.route && pts.length > 1) { // a dashed route that draws itself, a dot riding its tip
        const k = ease((u - .3) / (o.dur || 1.6)), segs = pts.length - 1, upto = k * segs;
        g.setLineDash([16, 12]); g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        let tip = pts[0];
        for (let i = 0; i < segs; i++) { const f = Math.min(1, Math.max(0, upto - i)); if (f <= 0) break; const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.hypot(x1 - x0, y1 - y0) * .25;
          for (let s = 0; s <= 20 * f; s++) { const tt = s / 20, x = (1 - tt) ** 2 * x0 + 2 * (1 - tt) * tt * mx + tt * tt * x1, y = (1 - tt) ** 2 * y0 + 2 * (1 - tt) * tt * my + tt * tt * y1; g.lineTo(x, y); tip = [x, y]; } }
        g.stroke(); g.setLineDash([]); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(tip[0], tip[1], 14, 0, TAU); g.fill(); g.stroke();
      }
      pts.forEach(([x, y, name], i) => { const k = eo((u - .2 - i * .35) / .3); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); g.stroke(); g.restore(); if (name) label(g, name, x, y - 42, h * .034); });
      g.restore(); title(g, w, h, o.title, u);
    };
  },
  timeline(o) {
    return (g, w, h, u) => {
      paperBg(g, w, h); title(g, w, h, o.title, u);
      const items = o.items, x0 = w * .2, x1 = w * .8, y = h * .55, k = ease(u / .6);   // end labels stay inside the frame
      g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (x1 - x0) * k, y); g.stroke();
      const lo = items[0][0], hi = items[items.length - 1][0];
      items.forEach(([yr, txt], i) => { const kk = eo((u - .4 - i * .45) / .3); if (kk <= 0) return; const x = x0 + (x1 - x0) * (hi === lo ? .5 : (yr - lo) / (hi - lo)), up = i % 2 ? 1 : -1;
        g.save(); g.translate(x, y); g.scale(kk, kk); g.fillStyle = i === items.length - 1 ? RED : GOLD; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill(); g.stroke(); g.restore();
        g.globalAlpha = kk; label(g, o.fmt ? o.fmt(yr) : String(yr), x, y + up * h * .07, h * .05, RED); if (txt) label(g, txt, x, y + up * h * .13, h * .03); g.globalAlpha = 1; });
    };
  },
  counter(o) {
    return (g, w, h, u) => {
      paperBg(g, w, h); title(g, w, h, o.title, u);
      const k = ease((u - .15) / (o.dur || 1.2)), v = Math.round(o.from + (o.to - o.from) * k), s = (o.prefix || '') + (o.year ? String(v) : v.toLocaleString('en-US')) + (o.suffix || '');   // o.year: no thousands comma (1928, 2024)
      const pop = 1 + (k >= 1 ? Math.max(0, .12 - (u - .15 - (o.dur || 1.2)) * .5) : 0);
      g.save(); g.translate(w / 2, h * .48); g.scale(pop, pop); let fs = h * .16; font(g, fs); while (g.measureText(s).width > w * .86) font(g, fs *= .92); label(g, s, 0, 0, fs, k >= 1 ? RED : INK); g.restore();
      if (o.label) { let fs = h * .036; font(g, fs); while (g.measureText(o.label).width > w * .8) font(g, fs *= .92); label(g, o.label, w / 2, h * .62, fs); }
    };
  },
  bars(o) {
    return (g, w, h, u) => {
      paperBg(g, w, h); title(g, w, h, o.title, u);
      const it = o.items, max = Math.max(...it.map(x => x[1])), bw = w * .7 / it.length, base = h * .78;
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .1, base); g.lineTo(w * .9, base); g.stroke();
      it.forEach(([lab, v], i) => { const k = eo((u - .2 - i * .2) / .5), bh = (h * .5) * (v / max) * k, x = w * .15 + i * (w * .7 / it.length) + bw * .15;
        g.fillStyle = i === it.length - 1 ? RED : GOLD; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x, base - bh, bw * .7, bh, 10); g.fill(); g.stroke();
        label(g, lab, x + bw * .35, base + h * .04, h * .032); if (k > .9) label(g, v + (o.unit || ''), x + bw * .35, base - bh - h * .035, h * .036, RED); });
    };
  },
  split(o) {
    return (g, w, h, u) => {
      const k = ease(u / .5), mid = w / 2;
      g.save(); g.beginPath(); g.rect(0, 0, mid, h); g.clip(); g.translate(-w * .25 * (1 - k), 0); (o.left || paperBg)(g, w, h, u); g.restore();
      g.save(); g.beginPath(); g.rect(mid, 0, mid, h); g.clip(); g.translate(w * .25 * (1 - k), 0); (o.right || paperBg)(g, w, h, u); g.restore();
      g.fillStyle = INK; g.fillRect(mid - 6, 0, 12, h);
      const [a, b] = o.labels || ['THEN', 'NOW']; label(g, a, w * .25, h * .12, h * .05, RED); label(g, b, w * .75, h * .12, h * .05, RED);
      g.save(); g.translate(mid, h / 2); g.rotate(-.08); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, h * .05, 0, TAU); g.fill(); g.stroke(); label(g, 'VS', 0, 0, h * .035); g.restore();
    };
  },
  // a sponsor slot for a billboard, shop sign or screen in the world: G.sponsor({ name: 'ACME COFFEE', line: 'Since 1931', color: '#1f5a7a', logo: img })
  sponsor(o) {
    return (g, w, h) => { g.fillStyle = o.color || '#1f5a7a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * h / 8, w, h / 16);
      if (o.logo) g.drawImage(o.logo, w * .05, h * .15, h * .7, h * .7);
      const x0 = o.logo ? w * .05 + h * .8 : w * .08; let fs = h * .3; font(g, fs); while (g.measureText(o.name).width > w - x0 - w * .06) font(g, fs *= .92);
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(o.name, x0, h * (o.line ? .42 : .52)); if (o.line) { font(g, h * .13); g.fillStyle = GOLD; g.fillText(o.line, x0, h * .74); } };
  },
};

// close-up inserts: big, simple, with a slow push
export const INSERT = {
  clock: o => (g, w, h, u) => { g.fillStyle = '#3a2a24'; g.fillRect(0, 0, w, h); const r = w * .38, cx = w / 2, cy = h * .46;
    g.fillStyle = '#f4ead0'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = i % 3 ? 6 : 12; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r * .82); g.lineTo(cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92); g.stroke(); }
    const sp = (o && o.speed) || 1, hand = (a, l, wd) => { g.lineWidth = wd; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - Math.PI / 2) * l, cy + Math.sin(a - Math.PI / 2) * l); g.stroke(); };
    hand(u * sp * .5, r * .5, 14); hand(u * sp * 6, r * .75, 9); g.strokeStyle = RED; hand(Math.floor(u * 2) / 2 * TAU / 6, r * .8, 4); g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 14, 0, TAU); g.fill(); },
  coin: o => (g, w, h, u) => { g.fillStyle = '#2a1a14'; g.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .46, r = w * .32, sq = Math.abs(Math.cos(u * 3));
    g.save(); g.translate(cx, cy); g.scale(Math.max(.08, sq), 1); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r * .8, 0, TAU); g.stroke(); label(g, (o && o.text) || '1¢', 0, 0, r * .55, '#7a5a1a'); g.restore(); },
  signature: o => (g, w, h, u) => { paperBg(g, w, h); const k = ease(u / 1.2); g.strokeStyle = '#1d2a5a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 120 * k; i++) { const t = i / 120, x = w * (.12 + .76 * t), y = h * .5 + Math.sin(t * 22) * h * .05 * (1 - t * .5) + Math.sin(t * 7) * h * .03; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .1, h * .6); g.lineTo(w * .9, h * .6); g.stroke(); if (o && o.text) label(g, o.text, w / 2, h * .68, h * .03); },
  hand: o => (g, w, h, u) => { g.fillStyle = (o && o.bg) || '#6a8ab8'; g.fillRect(0, 0, w, h); const y = h * .62 - Math.sin(Math.min(1, u / .4) * Math.PI / 2) * h * .08;
    g.fillStyle = '#f8efe4'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(w * .28, y, w * .44, h * .5, w * .1); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(w * (.3 + i * .105), y - h * .14, w * .09, h * .2, w * .045); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(w * .16, y + h * .06, w * .16, h * .08, w * .04); g.fill(); g.stroke();
    if (o && o.hold) { g.save(); g.translate(w / 2, y - h * .1); g.scale(w / 300, w / 300); o.hold(g, u); g.restore(); } },
  stamp: o => (g, w, h, u) => { paperBg(g, w, h); const k = u < .18 ? 2.2 - u / .18 * 1.2 : 1, sh = u > .18 && u < .4 ? Math.sin(u * 90) * 8 : 0;
    g.save(); g.translate(w / 2 + sh, h * .46); g.rotate(-.18); g.scale(k, k); g.globalAlpha = Math.min(1, u / .12); g.strokeStyle = RED; g.lineWidth = 16; const s = (o && o.text) || 'MYTH'; font(g, h * .11); const tw = g.measureText(s).width;
    g.strokeRect(-tw / 2 - 40, -h * .09, tw + 80, h * .18); g.fillStyle = RED; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 6); g.restore(); },
  ticket: o => (g, w, h, u) => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .46); g.rotate(Math.sin(u) * .03 - .05); g.fillStyle = '#f4d08a'; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.roundRect(-w * .38, -h * .12, w * .76, h * .24, 20); g.fill(); g.stroke(); g.setLineDash([12, 10]); g.beginPath(); g.moveTo(w * .2, -h * .12); g.lineTo(w * .2, h * .12); g.stroke(); g.setLineDash([]); label(g, (o && o.text) || 'ADMIT ONE', -w * .08, 0, h * .045, RED); g.restore(); },
  letter: o => (g, w, h, u) => { g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .48); g.rotate(-.04); paperBg2(g, w * .8, h * .62); g.fillStyle = INK; font(g, h * .028); g.textAlign = 'left';
    const lines = ((o && o.text) || 'Dear Sir,\nwe regret to inform you…').split('\n'), k = Math.min(1, u / 1.4); let shown = Math.floor(k * lines.join('').length); lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, shown)); shown -= l.length; g.fillText(part, -w * .34, -h * .24 + i * h * .05); }); g.restore(); },
  bottle: o => (g, w, h, u) => { g.fillStyle = (o && o.bg) || '#b5232f'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .5); g.rotate(Math.sin(u * 1.4) * .05); g.scale(w / 220, w / 220); g.fillStyle = '#5a2a1a'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-22, -110); g.lineTo(22, -110); g.lineTo(26, -60); g.quadraticCurveTo(50, -40, 46, 20); g.lineTo(46, 110); g.lineTo(-46, 110); g.lineTo(-46, 20); g.quadraticCurveTo(-50, -40, -26, -60); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(-46, 0, 92, 40); label(g, (o && o.text) || 'SODA', 0, 20, 24, RED); g.restore(); },
  newspaper: o => (g, w, h, u) => { g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, w, h); const k = eo(u / .5); g.save(); g.translate(w / 2, h * .48); g.rotate((1 - k) * 6); g.scale(k, k);
    paperBg2(g, w * .86, h * .66, '#f0ebde'); label(g, (o && o.paper) || 'THE DAILY NEWS', 0, -h * .26, h * .035); g.fillStyle = INK; g.fillRect(-w * .4, -h * .23, w * .8, 6); let fs = h * .07; font(g, fs); const s = (o && o.text) || 'EXTRA!'; while (g.measureText(s).width > w * .78) font(g, fs *= .9); g.textAlign = 'center'; g.fillText(s, 0, -h * .14);
    g.fillStyle = 'rgba(30,30,30,.25)'; for (let i = 0; i < 9; i++) g.fillRect(-w * .38, -h * .06 + i * h * .035, w * (i % 3 === 2 ? .5 : .76), h * .012); g.restore(); },
};
function paperBg2(g, w, h, col = PAPER) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-w / 2 + 14, -h / 2 + 18, w, h); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h); }

// visual metaphors over the picture: meta.fx = [[when, 'money' | 'confetti' | 'stamp:TEXT' | 'bulb' | 'punch' | 'shake' | 'hearts' | 'sparkle'], …]
export function overlayFx(g, W, H, kind, u, S = 1, onCard = false) {
  const k = kind.split(':')[0], arg = kind.includes(':') ? kind.slice(kind.indexOf(':') + 1) : undefined;
  if (k === 'money' || k === 'confetti') { const n = k === 'money' ? 26 : 70; for (let i = 0; i < n; i++) { const x = ((i * 137.1) % W) + Math.sin(u * 3 + i) * 40 * S, y = -80 * S + ((u * (380 + (i % 5) * 90) * S + i * 53) % (H + 200 * S)), r = u * 4 + i;
      g.save(); g.translate(x, y); g.rotate(r); if (k === 'money') { g.fillStyle = '#6aa85a'; g.strokeStyle = INK; g.lineWidth = 4 * S; g.fillRect(-46 * S, -22 * S, 92 * S, 44 * S); g.strokeRect(-46 * S, -22 * S, 92 * S, 44 * S); label(g, '$', 0, 2 * S, 30 * S, '#2a5a2a'); }
      else { g.fillStyle = ['#e85a5a', '#ffd23a', '#5a9ae8', '#5ac85a', '#e85ac8'][i % 5]; g.fillRect(-10 * S, -5 * S, 20 * S, 10 * S); } g.restore(); } return; }
  if (k === 'fly') { // things flying out of the screen at the viewer: fly:bag | fly:coin | fly:paper | fly:star
    for (let i = 0; i < 9; i++) { const q = (u * 1.4 + i / 9) % 1, a = i * 2.39996, z = .15 + q * q * 2.6, x = W / 2 + Math.cos(a) * W * .62 * q * q, y = H * .45 + Math.sin(a) * H * .45 * q * q;
      g.save(); g.globalAlpha = Math.min(1, q * 5) * Math.min(1, (1.6 - u) * 3); g.translate(x, y); g.rotate(a + u * 3); g.scale(z * S, z * S); g.strokeStyle = INK; g.lineWidth = 6;
      if (arg === 'coin') { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill(); g.stroke(); label(g, '$', 0, 3, 40, '#8a6a10'); }
      else if (arg === 'paper') { g.fillStyle = '#f4efe0'; g.fillRect(-36, -48, 72, 96); g.strokeRect(-36, -48, 72, 96); g.fillStyle = RED; g.fillRect(-24, -30, 48, 7); g.fillRect(-24, -10, 36, 7); }
      else if (arg === 'star') { g.fillStyle = '#ffd23a'; g.beginPath(); for (let n = 0; n < 10; n++) { const r = n % 2 ? 20 : 46, an = n * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.stroke(); }
      else { g.fillStyle = ['#c2455c', '#2f5d8a', '#e2b64a', '#4f6b3a'][i % 4]; g.fillRect(-38, -30, 76, 70); g.strokeRect(-38, -30, 76, 70); g.beginPath(); g.arc(0, -30, 20, Math.PI, 0); g.stroke(); }
      g.restore(); } return; }
  // crew pass 2 (Dec 2026): comic bursts, emoji-style stickers drawn in code, anime speed lines
  if (k === 'boom') { // boom:POW! — a jagged comic burst that slams in, wobbles, then pops away
    const p = u < .12 ? eo(u / .12) * 1.25 : u < .22 ? 1.25 - (u - .12) / .1 * .25 : 1, a = u > .9 ? Math.max(0, 1 - (u - .9) / .25) : 1, s = arg || 'BOOM!';
    g.save(); g.globalAlpha = a; g.translate(W * .5, H * .42); g.rotate(-.12 + Math.sin(u * 9) * .03); g.scale(p * S, p * S);
    const burst = (r1, r2, col) => { g.beginPath(); for (let n = 0; n < 28; n++) { const an = n / 28 * TAU, r = n % 2 ? r1 : r2 * (.86 + .14 * Math.sin(n * 7.3)); g.lineTo(Math.cos(an) * r * 1.35, Math.sin(an) * r); } g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); };
    burst(230, 330, '#e8402e'); burst(170, 250, '#ffd23a'); font(g, Math.min(150, 900 / Math.max(3, s.length))); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(s, 0, 8); g.fillStyle = '#fff'; g.fillText(s, 0, 8); g.restore(); return; }
  if (k === 'sticker') { // sticker:shock | laugh | fire | 100 | what | money — a bouncy round sticker in a corner
    const p = u < .18 ? eo(u / .18) * 1.15 : 1 + Math.sin((u - .18) * 7) * .04, a = u > 1.1 ? Math.max(0, 1 - (u - 1.1) / .25) : 1, kind = arg || 'shock';
    g.save(); g.globalAlpha = a; g.translate(W * (onCard ? .8 : .76), H * (onCard ? .8 : .3)); g.rotate(.18 + Math.sin(u * 5) * .06); g.scale(p * S * (onCard ? .7 : 1), p * S * (onCard ? .7 : 1)); g.lineWidth = 10; g.strokeStyle = INK;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 128, 0, TAU); g.fill(); g.stroke();
    if (kind === 'fire') { g.fillStyle = '#e8402e'; g.beginPath(); g.moveTo(0, 95); g.bezierCurveTo(-95, 60, -60, -40, 0, -105); g.bezierCurveTo(60, -40, 95, 60, 0, 95); g.fill(); g.stroke(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(0, 80); g.bezierCurveTo(-45, 50, -30, -10, 0, -40); g.bezierCurveTo(30, -10, 45, 50, 0, 80); g.fill(); }
    else if (kind === '100' || kind === 'what' || kind === 'money') { font(g, kind === '100' ? 110 : 120); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = kind === 'money' ? '#3a8a3a' : '#e8402e'; g.fillText(kind === '100' ? '100' : kind === 'money' ? '$' : '?!', 0, 6); if (kind === '100') { g.lineWidth = 12; g.strokeStyle = '#e8402e'; g.beginPath(); g.moveTo(-80, 62); g.lineTo(80, 56); g.moveTo(-70, 82); g.lineTo(70, 78); g.stroke(); } }
    else { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, 0, 108, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK;
      if (kind === 'laugh') { g.lineWidth = 9; g.beginPath(); g.arc(-38, -18, 18, Math.PI, TAU); g.stroke(); g.beginPath(); g.arc(38, -18, 18, Math.PI, TAU); g.stroke(); g.beginPath(); g.arc(0, 20, 52, 0, Math.PI); g.fill(); g.fillStyle = '#5ab0ff'; g.beginPath(); g.ellipse(-82, 6, 12, 22, 0, 0, TAU); g.ellipse(82, 6, 12, 22, 0, 0, TAU); g.fill(); }
      else { g.beginPath(); g.ellipse(-38, -22, 14, 22, 0, 0, TAU); g.ellipse(38, -22, 14, 22, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 46, 24, 30, 0, 0, TAU); g.fill(); g.lineWidth = 8; g.beginPath(); g.moveTo(-66, -62); g.lineTo(-20, -54); g.moveTo(66, -62); g.lineTo(20, -54); g.stroke(); } }
    g.restore(); return; }
  if (k === 'speed') { // anime focus lines that rush toward the centre: action, panic, a chase
    const a = Math.min(1, u / .08) * (u > .9 ? Math.max(0, 1 - (u - .9) / .25) : 1); g.save(); g.globalAlpha = a * .85; g.fillStyle = '#fff';
    for (let n = 0; n < 64; n++) { const an = n * 2.39996 + Math.floor(u * 24) * .37, r0 = Math.max(W, H) * (.34 + ((n * 37 + Math.floor(u * 24)) % 10) / 40), r1 = Math.max(W, H) * .9, wd = .012 + (n % 3) * .006;
      g.beginPath(); g.moveTo(W / 2 + Math.cos(an - wd) * r1, H * .45 + Math.sin(an - wd) * r1); g.lineTo(W / 2 + Math.cos(an) * r0, H * .45 + Math.sin(an) * r0); g.lineTo(W / 2 + Math.cos(an + wd) * r1, H * .45 + Math.sin(an + wd) * r1); g.fill(); }
    g.restore(); return; }
  if (k === 'stamp') { g.save(); g.globalAlpha = Math.min(1, u / .1) * (u > 1.2 ? Math.max(0, 1 - (u - 1.2) / .3) : 1); const sc = u < .15 ? 2.4 - u / .15 * 1.4 : 1; g.translate(W / 2, H * .38); g.rotate(-.15); g.scale(sc, sc);
    font(g, 120 * S); const s = arg || 'MYTH', tw = g.measureText(s).width; g.strokeStyle = RED; g.lineWidth = 14 * S; g.strokeRect(-tw / 2 - 30 * S, -80 * S, tw + 60 * S, 160 * S); g.fillStyle = RED; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 8 * S); g.restore(); return; }
  if (k === 'bulb') { const p = eo(u / .25), a = u > 1 ? Math.max(0, 1 - (u - 1) / .3) : 1; g.save(); g.globalAlpha = a; g.translate(W * .78, H * .2); g.scale(p * S, p * S);
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + u; g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.beginPath(); g.moveTo(Math.cos(an) * 110, Math.sin(an) * 110); g.lineTo(Math.cos(an) * 150, Math.sin(an) * 150); g.stroke(); }
    g.fillStyle = '#fff6a0'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 80, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#b0b0b8'; g.fillRect(-36, 70, 72, 50); g.strokeRect(-36, 70, 72, 50); g.restore(); return; }
  if (k === 'hearts' || k === 'sparkle') { for (let i = 0; i < 12; i++) { const kk = (u * .8 + i / 12) % 1, x = W * (.15 + ((i * .37) % .7)), y = H * (.7 - kk * .5); g.save(); g.globalAlpha = (1 - kk) * Math.min(1, u / .2); g.translate(x, y); g.scale(S, S); g.fillStyle = k === 'hearts' ? '#e0304a' : '#fff6b0'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); if (k === 'hearts') { g.moveTo(0, 24); g.bezierCurveTo(-44, -6, -20, -36, 0, -12); g.bezierCurveTo(20, -36, 44, -6, 0, 24); } else for (let j = 0; j < 10; j++) { const an = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? 12 : 28; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore(); } return; }
}
export const FX_SHAKE = (kind, u) => kind === 'shake' && u < .45 ? [Math.sin(u * 80) * 18 * (1 - u / .45), Math.cos(u * 70) * 12 * (1 - u / .45)] : [0, 0];
export const FX_PUNCH = (kind, u) => kind === 'punch' && u < .3 ? 1 + .08 * Math.sin(Math.PI * u / .3) : kind === 'zoom' && u < .5 ? 1 + .2 * Math.sin(Math.PI * Math.min(1, u / .25) / 2) * (u < .35 ? 1 : 1 - (u - .35) / .15) : kind.startsWith('boom') && u < .2 ? 1 + .06 * Math.sin(Math.PI * u / .2) : 1;
