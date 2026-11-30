// OTTOMAN VOX — maps and the Earth.
//
// Real geography (Natural Earth via world-atlas), drawn as a Vox explainer
// draws it: paper countries on a desk, dashed routes, pinned cities — plus
// a 3D globe that turns, flight arcs that leave the ground, empires that
// spread like ink, and single countries cut out as thick paper slabs.
//
//   map(ctx, x, y, w, h, o)          flat Mercator map. styles: 'piri' (Ottoman
//                                     sea chart), 'vox' (classic pale), 'atlas'
//                                     (pastel countries + coast water-lines),
//                                     'earth' (natural colours), 'night' (war room)
//   globe(ctx, cx, cy, r, o)         the Earth as a turning globe (same styles)
//   country(ctx, names, x, y, size, o)  one country / region as a paper slab
//   fly(u, keys)                     camera keyframes: center/rotate/span/r…
//   compass(ctx, x, y, r, o)         Ottoman compass rose
//   CITIES, REGIONS                  'Istanbul' → [lon, lat]; 'ottomanEmpire' → countries
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { TAU, clamp, lerp, ease, rng } from '../../lib/core.mjs';
import * as kit from '../ottoman/kit.mjs';
import { VP, FONT, headline } from './vox.mjs';

const require = createRequire(import.meta.url);
const OP = kit.P, D = Math.PI / 180; // VP/FONT come from vox.mjs (an import cycle): use them inside functions only

// ---------- named places ----------
// [lon, lat]. Anything that takes a point also takes one of these names.
export const CITIES = {
  Istanbul: [28.98, 41.01], Constantinople: [28.98, 41.01], Bursa: [29.06, 40.19], Edirne: [26.56, 41.68], Ankara: [32.85, 39.93],
  Vienna: [16.37, 48.21], Budapest: [19.04, 47.5], Prague: [14.42, 50.08], Belgrade: [20.46, 44.82], Sarajevo: [18.41, 43.86],
  Athens: [23.73, 37.98], Olympia: [21.63, 37.64], Rome: [12.5, 41.9], Venice: [12.34, 45.44], Geneva: [6.14, 46.2],
  Paris: [2.35, 48.86], London: [-0.13, 51.51], Berlin: [13.4, 52.52], Mainz: [8.27, 50.0], Amsterdam: [4.9, 52.37], Leiden: [4.49, 52.16],
  Madrid: [-3.7, 40.42], Lisbon: [-9.14, 38.72], Warsaw: [21.01, 52.23], Moscow: [37.62, 55.76], 'St Petersburg': [30.34, 59.93],
  Cairo: [31.24, 30.04], Alexandria: [29.92, 31.2], Tunis: [10.18, 36.81], Algiers: [3.06, 36.75], Marrakesh: [-7.99, 31.63],
  Jerusalem: [35.21, 31.77], Damascus: [36.29, 33.51], Baghdad: [44.37, 33.31], Mecca: [39.83, 21.42], Medina: [39.61, 24.47],
  Riyadh: [46.68, 24.71], Dubai: [55.27, 25.2], Tehran: [51.39, 35.69], Samarkand: [66.96, 39.65],
  Delhi: [77.21, 28.61], Mumbai: [72.88, 19.08], "Xi'an": [108.94, 34.34], Beijing: [116.4, 39.9], Shanghai: [121.47, 31.23],
  'Hong Kong': [114.17, 22.32], Seoul: [126.98, 37.57], Tokyo: [139.69, 35.69], Singapore: [103.82, 1.35], Sydney: [151.21, -33.87],
  'New York': [-74.01, 40.71], Washington: [-77.04, 38.91], Boston: [-71.06, 42.36], Philadelphia: [-75.17, 39.95], Chicago: [-87.63, 41.88],
  Atlanta: [-84.39, 33.75], Dayton: [-84.19, 39.76], 'Kitty Hawk': [-75.7, 36.02], 'Los Angeles': [-118.24, 34.05],
  'San Francisco': [-122.42, 37.77], Seattle: [-122.33, 47.61], Toronto: [-79.38, 43.65], 'Mexico City': [-99.13, 19.43], Havana: [-82.37, 23.11],
  'Rio de Janeiro': [-43.17, -22.91], 'Buenos Aires': [-58.38, -34.6], Lima: [-77.04, -12.05],
  Lagos: [3.38, 6.52], Nairobi: [36.82, -1.29], 'Cape Town': [18.42, -33.92],
};
// Historical shapes approximated with today's countries (say "roughly" on screen).
export const REGIONS = {
  ottomanEmpire: ['Turkey', 'Greece', 'Bulgaria', 'Romania', 'Serbia', 'Bosnia and Herz.', 'Montenegro', 'Albania', 'Macedonia', 'Kosovo', 'Hungary', 'Moldova',
    'Cyprus', 'N. Cyprus', 'Syria', 'Lebanon', 'Israel', 'Palestine', 'Jordan', 'Iraq', 'Kuwait', 'Egypt', 'Libya', 'Tunisia', 'Algeria', 'Georgia', 'Armenia'],
  romanEmpire: ['Italy', 'Spain', 'Portugal', 'France', 'Belgium', 'Switzerland', 'Austria', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro',
    'Albania', 'Macedonia', 'Kosovo', 'Greece', 'Bulgaria', 'Romania', 'Hungary', 'Turkey', 'Cyprus', 'N. Cyprus', 'Syria', 'Lebanon', 'Israel', 'Palestine',
    'Jordan', 'Egypt', 'Libya', 'Tunisia', 'Algeria', 'Morocco', 'United Kingdom'],
  austriaHungary: ['Austria', 'Hungary', 'Czechia', 'Slovakia', 'Slovenia', 'Croatia', 'Bosnia and Herz.'],
  centralPowers: ['Germany', 'Austria', 'Hungary', 'Czechia', 'Slovakia', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Turkey', 'Bulgaria'],
  allies: ['France', 'United Kingdom', 'Russia', 'Serbia', 'Belgium', 'Italy', 'United States of America'],
  mongolEmpire: ['Mongolia', 'China', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan', 'Afghanistan', 'Iran', 'Iraq', 'North Korea',
    'South Korea', 'Georgia', 'Armenia', 'Azerbaijan', 'Ukraine', 'Belarus'],
  britishEmpire: ['United Kingdom', 'Ireland', 'Canada', 'Australia', 'New Zealand', 'India', 'Pakistan', 'Bangladesh', 'Myanmar', 'Sri Lanka', 'Malaysia',
    'South Africa', 'Egypt', 'Sudan', 'Kenya', 'Uganda', 'Tanzania', 'Nigeria', 'Ghana', 'Zimbabwe', 'Zambia', 'Botswana', 'Iraq', 'Jordan', 'Israel',
    'Palestine', 'Guyana', 'Jamaica'],
  eu: ['Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland',
    'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Netherlands', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden'],
};
export function at(p) {
  if (typeof p !== 'string') return p;
  const hit = CITIES[p] || CITIES[Object.keys(CITIES).find(k => k.toLowerCase() === p.toLowerCase())];
  if (!hit) throw new Error(`unknown place "${p}" — add it to CITIES in styles/ottomanvox/geo.mjs or pass [lon, lat]`);
  return hit;
}
// names: 'Turkey' | ['Turkey', 'Greece'] | 'ottomanEmpire' (a REGIONS key) | a mix.
export function resolveNames(names) {
  const out = new Set();
  for (const n of [].concat(names || [])) for (const m of REGIONS[n] || [n]) out.add(m);
  return out;
}

// ---------- the atlas ----------
const ATLAS = {};
function densify(ring, step = 2) {
  const out = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / step);
    if (Math.abs(b[0] - a[0]) < 180) for (let j = 1; j < n; j++) out.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]);
    out.push(b);
  }
  return out;
}
const ringArea = r => { let s = 0; for (let i = 1; i < r.length; i++) s += r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]; return Math.abs(s / 2); };
export function atlas(detail = '110m') {
  if (ATLAS[detail]) return ATLAS[detail];
  const topo = require('topojson-client');
  const w = JSON.parse(fs.readFileSync(require.resolve(`world-atlas/countries-${detail}.json`), 'utf8'));
  ATLAS[detail] = topo.feature(w, w.objects.countries).features.map(f => {
    const polys = !f.geometry ? [] : (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => p.map(r => densify(r)));
    let main = null, best = -1;
    for (const p of polys) { const a = ringArea(p[0]); if (a > best) { best = a; main = p; } }
    let cx = 0, cy = 0;
    if (main) { for (const [lon, lat] of main[0]) { cx += lon; cy += lat; } cx /= main[0].length; cy /= main[0].length; }
    // polygons near the main one (France without French Guiana, the USA without Alaska)
    const near = polys.filter(p => p[0].some(([lon, lat]) => Math.abs(lon - cx) < 30 && Math.abs(lat - cy) < 22));
    return { id: f.id, name: f.properties.name, polys, near: near.length ? near : polys, centroid: [cx, cy] };
  });
  return ATLAS[detail];
}

// ---------- colours ----------
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const ARID = new Set(['Egypt', 'Libya', 'Algeria', 'Saudi Arabia', 'Mali', 'Niger', 'Chad', 'Mauritania', 'W. Sahara', 'Sudan', 'Iraq', 'Iran', 'Jordan',
  'Kuwait', 'Oman', 'United Arab Emirates', 'Qatar', 'Yemen', 'Syria', 'Australia', 'Mongolia', 'Kazakhstan', 'Turkmenistan', 'Uzbekistan', 'Namibia',
  'Botswana', 'Somalia', 'Somaliland', 'Djibouti', 'Eritrea', 'Afghanistan', 'Pakistan', 'Tunisia', 'Morocco', 'Israel', 'Palestine']);
const ICE = new Set(['Greenland', 'Antarctica']);
// Natural "Earth from space" colour for a country, from its climate belt.
export function naturalColor(c) {
  const lat = Math.abs(c.centroid[1]), v = ((hash(c.name) % 100) / 100 - 0.5) * 0.14;
  let col;
  if (ICE.has(c.name)) col = '#eef3f4';
  else if (ARID.has(c.name)) col = lat > 40 ? '#d6c69a' : '#e6c98f';
  else if (lat < 14) col = '#4f9a48';
  else if (lat < 34) col = '#8db55a';
  else if (lat < 55) col = '#7cad5c';
  else if (lat < 66) col = '#64905a';
  else col = '#b5bb9f';
  return kit.shade(col, v);
}
const POLITICAL = ['#f3d9a4', '#cfe2bd', '#f4c7b6', '#dccdea', '#bfdbe2', '#f1e49f', '#e8cba4', '#c9dbb1', '#f2d1dc'];
export const THEMES = {
  piri: { sea: OP.lapis, land: () => OP.paperLight, coast: 'rgba(143,108,20,0.75)', border: 'rgba(143,108,20,0.55)', grat: 'rgba(236,213,122,0.35)', label: OP.goldDark, halo: OP.paperLight, rim: OP.gold, glow: 'rgba(236,213,122,0.45)' },
  vox: { sea: '#c9dbe3', land: () => '#fbf7ec', coast: 'rgba(120,110,95,0.55)', border: 'rgba(120,110,95,0.45)', grat: 'rgba(255,255,255,0.55)', label: '#4a443d', halo: '#fbf7ec', rim: '#1d1a17', glow: 'rgba(160,200,220,0.6)' },
  atlas: { sea: '#bcd8e2', seaDeep: '#8fbccd', waterLine: 'rgba(40,96,125,0.30)', land: c => POLITICAL[hash(c.name) % POLITICAL.length], coast: '#2f3b42', border: 'rgba(55,65,75,0.5)', grat: 'rgba(40,96,125,0.2)', label: '#1d1a17', halo: 'rgba(251,247,236,0.9)', rim: '#2f3b42', glow: 'rgba(150,200,225,0.6)' },
  earth: { sea: '#2f78bd', seaLight: '#6cb6e6', seaDeep: '#174a86', waterLine: 'rgba(170,215,240,0.35)', land: naturalColor, coast: 'rgba(25,40,25,0.55)', border: 'rgba(255,255,255,0.32)', grat: 'rgba(255,255,255,0.16)', label: '#fbf7ec', halo: 'rgba(20,30,40,0.75)', rim: '#9fd0f0', glow: 'rgba(120,190,255,0.55)' },
  night: { sea: '#0b1330', seaLight: '#1a2756', seaDeep: '#050a1c', land: () => '#1f2a4b', coast: 'rgba(236,213,122,0.6)', border: 'rgba(236,213,122,0.28)', grat: 'rgba(120,150,230,0.14)', label: OP.goldLight, halo: 'rgba(5,10,28,0.85)', rim: OP.goldLight, glow: 'rgba(110,140,255,0.45)' },
};
let grainCv = null;
function grain(ctx) { // relief / paper grain overlay pattern
  if (!grainCv) {
    grainCv = createCanvas(256, 256); const x = grainCv.getContext('2d'), R = rng(77);
    for (let i = 0; i < 260; i++) {
      const r = 6 + R() * 30, g = x.createRadialGradient(0, 0, 0, 0, 0, r), dark = R() < 0.55;
      g.addColorStop(0, dark ? 'rgba(30,25,10,0.16)' : 'rgba(255,255,240,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      for (const [ox, oy] of [[0, 0], [256, 0], [0, 256], [256, 256], [-256, 0], [0, -256]]) { x.save(); x.translate(((i * 97) % 256) + ox + R(), ((i * 61) % 256) + oy); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); }
    }
    for (let i = 0; i < 2600; i++) { x.fillStyle = R() < 0.5 ? 'rgba(20,20,10,0.12)' : 'rgba(255,255,255,0.12)'; x.fillRect(R() * 256, R() * 256, 1.5, 1.5); }
  }
  return ctx.createPattern(grainCv, 'repeat');
}
const fillStyleOf = v => (typeof v === 'string' ? { color: v, k: 1 } : { k: 1, ...v });

// ---------- projections ----------
// Mercator for a map placed at x, y, w × h. center = [lon, lat] (or a city
// name), span = degrees of longitude across the width.
export function projection(x, y, w, h, center = [20, 40], span = 60) {
  center = at(center);
  const mY = lat => Math.log(Math.tan(Math.PI / 4 + clamp(lat, -84, 84) * Math.PI / 360)) * 180 / Math.PI;
  const s = w / span, cy = mY(center[1]);
  const f = p => { const [lon, lat] = at(p); let d = lon - center[0]; while (d > 180) d -= 360; while (d < -180) d += 360; return [x + w / 2 + d * s, y + h / 2 - (mY(lat) - cy) * s]; };
  f.scale = s; f.z = () => 1;
  return f;
}
// Orthographic (a globe seen from space) centred on rotate = [lon, lat].
// f(p) → [x, y]; f.z(p) > 0 when p is on the visible side.
export function orthographic(cx, cy, r, rotate = [20, 30]) {
  rotate = at(rotate);
  const l0 = rotate[0] * D, p0 = rotate[1] * D, s0 = Math.sin(p0), c0 = Math.cos(p0);
  const f = p => { const [lon, lat] = at(p), l = lon * D - l0, ph = lat * D, cp = Math.cos(ph); return [cx + r * cp * Math.sin(l), cy - r * (c0 * Math.sin(ph) - s0 * cp * Math.cos(l))]; };
  f.z = p => { const [lon, lat] = at(p), l = lon * D - l0, ph = lat * D; return s0 * Math.sin(ph) + c0 * Math.cos(ph) * Math.cos(l); };
  f.visible = p => f.z(p) > 0;
  f.scale = r * D; f.cx = cx; f.cy = cy; f.r = r; f.rotate = rotate;
  return f;
}
const pathCache = new Map();
function countryPaths(detail, pr, key) {
  if (pathCache.has(key)) return pathCache.get(key);
  const all = new Path2D();
  const out = atlas(detail).map(c => {
    const p = new Path2D();
    for (const poly of c.polys) for (const ring of poly) {
      let prev = null;
      ring.forEach((pt, i) => {
        const q = pr(pt);
        if (!i || (prev && Math.abs(q[0] - prev[0]) > pr.scale * 180)) p.moveTo(q[0], q[1]); else p.lineTo(q[0], q[1]);
        prev = q;
      });
      p.closePath();
    }
    all.addPath(p);
    return { id: c.id, name: c.name, c, path: p };
  });
  out.all = all;
  if (pathCache.size > 40) pathCache.clear();
  pathCache.set(key, out);
  return out;
}
// A country's outline on the globe; the far side is folded onto the horizon.
function globePath(c, pr) {
  const p = new Path2D(); let any = false;
  const rim = q => { const dx = q[0] - pr.cx, dy = q[1] - pr.cy, d = Math.hypot(dx, dy) || 1; return [pr.cx + dx / d * pr.r, pr.cy + dy / d * pr.r]; };
  for (const poly of c.polys) for (const ring of poly) {
    let vis = false; for (const pt of ring) if (pr.z(pt) > 0) { vis = true; break; }
    if (!vis) continue; any = true;
    let prev = null, pz = 0;
    ring.forEach((pt, i) => {
      const z = pr.z(pt);
      if (i && (z > 0) !== (pz > 0)) { // find the horizon crossing
        let a = prev, b = pt;
        for (let k = 0; k < 10; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((pr.z(m) > 0) === (pz > 0)) a = m; else b = m; }
        const q = rim(pr(a)); p.lineTo(q[0], q[1]);
      }
      const q = z > 0 ? pr(pt) : rim(pr(pt));
      if (!i) p.moveTo(q[0], q[1]); else p.lineTo(q[0], q[1]);
      prev = pt; pz = z;
    });
    p.closePath();
  }
  return any ? p : null;
}

// ---------- shared land painting (flat map and globe) ----------
function paintLand(ctx, paths, o, th, style, clipFn) {
  const hl = o.highlight || {}, lifted = resolveNames(o.lift), t = o.t || 0;
  const colorOf = c => hl[c.name] ?? hl[c.id];
  // one shadowed land layer, then each country in its own colour
  ctx.save(); ctx.shadowColor = style === 'night' ? 'rgba(0,0,0,0.6)' : 'rgba(10,15,40,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  ctx.fillStyle = th.land({ name: '', centroid: [0, 45] }); ctx.fill(paths.all);
  ctx.restore();
  for (const c of paths) { ctx.fillStyle = th.land(c.c); ctx.fill(c.path); }
  if (style === 'earth' || style === 'atlas' || style === 'piri') { ctx.save(); ctx.globalAlpha = style === 'earth' ? 0.5 : 0.55; ctx.fillStyle = grain(ctx); ctx.fill(paths.all); ctx.restore(); }
  // highlighted countries
  for (const c of paths) {
    const v = colorOf(c);
    if (v && !lifted.has(c.name)) {
      const { color, k } = fillStyleOf(v); if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha *= clamp(k * 1.5);
      if (style === 'night') { ctx.shadowColor = color; ctx.shadowBlur = 24 + 10 * Math.sin(t * 4); }
      ctx.fillStyle = color; ctx.fill(c.path); ctx.shadowColor = 'transparent';
      ctx.fillStyle = kit.pattern(ctx, 'dots', 'rgba(0,0,0,0)', 'rgba(255,255,255,0.22)', 14); ctx.fill(c.path);
      ctx.restore();
    }
  }
  // spreading regions: ink flooding out from a point (an empire grows)
  for (const sp of o.spread || []) {
    const k = sp.k ?? 1; if (k <= 0) continue;
    const names = resolveNames(sp.names), sel = paths.filter(c => names.has(c.name)); if (!sel.length) continue;
    const [ox, oy] = clipFn.project(sp.from ? at(sp.from) : sel[0].c.centroid), R = (sp.reach || 900) * ease.outCubic(clamp(k));
    ctx.save(); ctx.beginPath();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = R * (1 + 0.06 * Math.sin(a * 7 + t * 3) + 0.04 * Math.sin(a * 13 - t * 2)); i ? ctx.lineTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr) : ctx.moveTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr); }
    ctx.closePath(); ctx.clip();
    for (const c of sel) { ctx.fillStyle = sp.color || VP.red; ctx.fill(c.path); ctx.fillStyle = kit.pattern(ctx, sp.pattern || 'cintamani', 'rgba(0,0,0,0)', 'rgba(255,255,255,0.22)', 26); ctx.fill(c.path); }
    ctx.restore();
  }
  // borders and coasts
  ctx.save(); ctx.lineJoin = 'round';
  ctx.strokeStyle = th.border; ctx.lineWidth = style === 'earth' ? 1 : 1.3;
  if (style === 'atlas') ctx.setLineDash([5, 4]);
  for (const c of paths) ctx.stroke(c.path);
  ctx.setLineDash([]); ctx.strokeStyle = th.coast; ctx.lineWidth = style === 'atlas' ? 2.2 : 1.4; ctx.stroke(paths.all);
  ctx.restore();
  // country names
  if (o.names) {
    const want = o.names === true ? null : (Array.isArray(o.names) || typeof o.names === 'string' ? resolveNames(o.names) : new Set(Object.keys(o.names)));
    for (const c of paths) {
      if (want && !want.has(c.name)) continue;
      const vis = clipFn.visible(c.c.centroid); if (vis <= 0.15) continue;
      const text = (o.names[c.name] && typeof o.names[c.name] === 'string' ? o.names[c.name] : c.name).toUpperCase();
      const [lx, ly] = clipFn.project(c.c.centroid), size = o.nameSize || 24;
      if (o.names === true && clipFn.extent(c) < text.length * size * 0.75) continue;
      ctx.save(); ctx.globalAlpha *= clamp((vis - 0.15) * 4); ctx.font = FONT.bold(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = th.halo; ctx.strokeText(text, lx, ly); ctx.fillStyle = th.label; ctx.fillText(text, lx, ly);
      ctx.restore();
    }
  }
  // focus: everything else is dimmed, the chosen countries stay lit
  if (o.focus && (o.focusK ?? 1) > 0) {
    const names = resolveNames(o.focus), p = new Path2D(); p.rect(-5000, -5000, 10000, 10000);
    for (const c of paths) if (names.has(c.name)) p.addPath(c.path);
    ctx.save(); ctx.fillStyle = `rgba(14,12,10,${0.55 * clamp(o.focusK ?? 1)})`; ctx.fill(p, 'evenodd');
    ctx.strokeStyle = VP.hi; ctx.lineWidth = 4; ctx.globalAlpha *= clamp(o.focusK ?? 1);
    for (const c of paths) if (names.has(c.name)) ctx.stroke(c.path);
    ctx.restore();
  }
  // lifted countries: thick paper slabs floating off the map
  const lk = ease.outBack(clamp(o.liftK ?? 1));
  for (const c of paths) if (lifted.has(c.name)) {
    const col = fillStyleOf(colorOf(c) || VP.red).color, up = 16 * lk, depth = 9 * lk;
    ctx.save();
    ctx.save(); ctx.shadowColor = 'rgba(10,10,20,0.45)'; ctx.shadowBlur = 10 + 14 * lk; ctx.shadowOffsetX = 4 + 4 * lk; ctx.shadowOffsetY = 6 + 12 * lk;
    ctx.translate(-3 * lk, -up + depth); ctx.fillStyle = kit.shade(col, -0.45); ctx.fill(c.path); ctx.restore();
    for (let s = depth; s > 0; s -= 1.5) { ctx.save(); ctx.translate(-3 * lk, -up + s); ctx.fillStyle = kit.shade(col, -0.3 - 0.15 * s / Math.max(1, depth)); ctx.fill(c.path); ctx.restore(); }
    ctx.translate(-3 * lk, -up);
    ctx.strokeStyle = VP.cream; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(c.path);
    ctx.fillStyle = col; ctx.fill(c.path); ctx.fillStyle = kit.pattern(ctx, 'cintamani', 'rgba(0,0,0,0)', 'rgba(255,255,255,0.28)', 30); ctx.fill(c.path);
    ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.stroke(c.path);
    ctx.restore();
  }
}
function sea(ctx, style, x, y, w, h, t, th) {
  if (style === 'piri') return kit.waves(ctx, x, y, w, h, t, OP.lapis, OP.lapisLight, 10, 30);
  if (style === 'vox') { ctx.fillStyle = th.sea; ctx.fillRect(x, y, w, h); return; }
  const g = ctx.createRadialGradient(x + w * 0.4, y + h * 0.35, 0, x + w / 2, y + h / 2, Math.hypot(w, h) * 0.7);
  g.addColorStop(0, th.seaLight || th.sea); g.addColorStop(0.55, th.sea); g.addColorStop(1, th.seaDeep || th.sea);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (style === 'atlas' || style === 'earth') { // little hand-drawn wave marks, like an old chart
    const R = rng(5); ctx.save(); ctx.strokeStyle = style === 'earth' ? 'rgba(200,230,250,0.35)' : 'rgba(40,96,125,0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < w * h / 9000; i++) { const wx = x + R() * w + Math.sin(t * 0.8 + i) * 4, wy = y + R() * h; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 7, wy - 6, wx + 14, wy); ctx.quadraticCurveTo(wx + 21, wy + 6, wx + 28, wy); ctx.stroke(); }
    ctx.restore();
  }
}
// Concentric "water lines" hugging every coast (old engraved charts).
function waterLines(ctx, all, th, sc = 1) {
  ctx.save(); ctx.lineJoin = 'round';
  for (const d of [26, 18, 11, 5]) {
    ctx.strokeStyle = th.waterLine; ctx.lineWidth = (d * 2 + 2.5) * sc; ctx.stroke(all);
    ctx.strokeStyle = th.sea; ctx.globalAlpha = 0.9; ctx.lineWidth = d * 2 * sc; ctx.stroke(all); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------- flat map ----------
// o: { center:[lon,lat]|'Istanbul', span, detail:'110m'|'50m', t,
//   style: 'piri' (default) | 'vox' | 'atlas' | 'earth' | 'night',
//   highlight: { Turkey: color | { color, k } },  lift: names|region, liftK,
//   spread: [{ names, color, k, from, reach, pattern }]  (ink floods out from `from`),
//   focus: names (dim the rest), focusK,  names: true | [names] | { Name: 'Shown' },
//   routes: [{ from, to, k, color, bend, via:[[lon,lat]…] (waypoints), icon:'arrow'|'dot'|'ship'|'plane'|'none', lw }],
//   cities: [{ at, name, k, dx, dy, color, size, pulse }], labels: [{ at, text, k, size, color }],
//   graticule = true, compass: true | { x, y, r } }
// Points can be [lon, lat] or a name from CITIES. Returns the projection.
export function map(ctx, x, y, w, h, o = {}) {
  const style = THEMES[o.style] ? o.style : 'piri', th = THEMES[style], detail = o.detail || '110m';
  const pr = projection(x, y, w, h, o.center ?? [20, 40], o.span ?? 60);
  const paths = countryPaths(detail, pr, [detail, x, y, w, h, at(o.center ?? [20, 40]), o.span].join(','));
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  sea(ctx, style, x, y, w, h, o.t || 0, th);
  if (th.waterLine) waterLines(ctx, paths.all, th, clamp(pr.scale / 15, 0.5, 1.3));
  if (o.graticule !== false) {
    ctx.strokeStyle = th.grat; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]);
    for (let lon = -180; lon <= 180; lon += 10) { const a = pr([lon, -80]); if (a[0] < x - 5 || a[0] > x + w + 5) continue; ctx.beginPath(); ctx.moveTo(a[0], y); ctx.lineTo(a[0], y + h); ctx.stroke(); }
    for (let lat = -80; lat <= 80; lat += 10) { const a = pr([at(o.center ?? [20, 40])[0], lat]); if (a[1] < y - 5 || a[1] > y + h + 5) continue; ctx.beginPath(); ctx.moveTo(x, a[1]); ctx.lineTo(x + w, a[1]); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  const extentCache = new Map();
  paintLand(ctx, paths, o, th, style, {
    project: pr, visible: p => { const [px, py] = pr(p); return px > x && px < x + w && py > y && py < y + h ? 1 : 0; },
    extent: c => { if (!extentCache.has(c.name)) { let a = Infinity, b = -Infinity; for (const p of c.c.near) for (const pt of p[0]) { const q = pr(pt)[0]; a = Math.min(a, q); b = Math.max(b, q); } extentCache.set(c.name, b - a); } return extentCache.get(c.name); },
  });
  ctx.restore();
  if (o.compass) { const cp = o.compass === true ? {} : o.compass; compass(ctx, cp.x ?? x + w - 80, cp.y ?? y + h - 90, cp.r ?? 58, { t: o.t, style, k: cp.k }); }
  for (const r of o.routes || []) route(ctx, pr(r.from), pr(r.to), r.k ?? 1, r, o.t || 0, pr);
  for (const c of o.cities || []) city(ctx, pr(c.at), c.name, c.k ?? 1, c, o.t || 0);
  for (const l of o.labels || []) { const [lx, ly] = pr(l.at); if ((l.k ?? 1) > 0) headline(ctx, l.text, lx, ly, l.size || 34, { u: (l.k ?? 1) * 10, at: 0, stagger: 0, font: FONT.mono, color: l.color || th.label }); }
  return pr;
}

// ---------- the globe ----------
// o: { rotate:[lon,lat]|'Istanbul' (the point facing you), spin (degrees a second),
//   style: 'earth' (default) | 'atlas' | 'piri' | 'vox' | 'night', t,
//   highlight, lift, liftK, spread, focus, names, routes, cities, labels (as map),
//   routes on a globe are great-circle flight arcs: { from, to, k, alt, icon, color },
//   sun: [lon, lat] (night side shaded), atmosphere = true, ring (brass astrolabe ring;
//   default on for 'piri'), graticule = true, detail }
// Returns the projection (f(p) → [x, y]; f.z(p) > 0 on the near side).
export function globe(ctx, cx, cy, r, o = {}) {
  const style = THEMES[o.style] ? o.style : 'earth', th = THEMES[style], t = o.t || 0;
  let rot = at(o.rotate ?? o.center ?? [20, 30]);
  if (o.spin) rot = [rot[0] + t * o.spin, rot[1]];
  const pr = orthographic(cx, cy, r, rot);
  // atmosphere
  if (o.atmosphere !== false) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.96, cx, cy, r * 1.16);
    g.addColorStop(0, th.glow); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.16, 0, TAU); ctx.fill();
  }
  // drop shadow on the desk + ocean
  ctx.save(); ctx.shadowColor = 'rgba(10,10,25,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = style === 'piri' ? OP.lapis : th.sea; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  if (style === 'piri') kit.waves(ctx, cx - r, cy - r, 2 * r, 2 * r, t, OP.lapis, OP.lapisLight, 10, 30);
  else {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 0, cx, cy, r);
    g.addColorStop(0, th.seaLight || kit.shade(th.sea, 0.25)); g.addColorStop(0.6, th.sea); g.addColorStop(1, th.seaDeep || kit.shade(th.sea, -0.25));
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  if (o.graticule !== false) {
    ctx.strokeStyle = th.grat; ctx.lineWidth = 1.3;
    const seg = pts => { ctx.beginPath(); let on = false; for (const p of pts) { if (pr.z(p) > 0) { const q = pr(p); on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } else on = false; } ctx.stroke(); };
    for (let lon = -180; lon < 180; lon += 15) { const pts = []; for (let lat = -90; lat <= 90; lat += 3) pts.push([lon, lat]); seg(pts); }
    for (let lat = -75; lat <= 75; lat += 15) { const pts = []; for (let lon = -180; lon <= 180; lon += 3) pts.push([lon, lat]); seg(pts); }
  }
  const all = new Path2D(), paths = [];
  for (const c of atlas(o.detail || '110m')) { const p = globePath(c, pr); if (p) { all.addPath(p); paths.push({ id: c.id, name: c.name, c, path: p }); } }
  paths.all = all;
  if (th.waterLine) waterLines(ctx, all, th, clamp(r / 500, 0.5, 1.1));
  paintLand(ctx, paths, o, th, style, {
    project: p => pr(p), visible: p => pr.z(p),
    extent: c => { let a = Infinity, b = -Infinity; for (const p of c.c.near) for (const pt of p[0]) if (pr.z(pt) > 0) { const q = pr(pt)[0]; a = Math.min(a, q); b = Math.max(b, q); } return b - a; },
  });
  // light: limb darkening + a soft highlight, then the night side
  const sh = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.2, cx, cy, r * 1.02);
  sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, style === 'night' ? 'rgba(0,0,10,0.6)' : 'rgba(5,15,45,0.5)');
  ctx.fillStyle = sh; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  if (o.sun) nightSide(ctx, pr, at(o.sun));
  ctx.restore();
  // rim
  ctx.save(); ctx.strokeStyle = th.rim; ctx.globalAlpha = 0.8; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.restore();
  if (o.ring ?? style === 'piri') astrolabe(ctx, cx, cy, r, t);
  for (const rt of o.routes || []) globeRoute(ctx, pr, rt, rt.k ?? 1, t);
  for (const c of o.cities || []) { const z = pr.z(at(c.at)); if (z > 0.05) { ctx.save(); ctx.globalAlpha *= clamp((z - 0.05) * 5); city(ctx, pr(c.at), c.name, c.k ?? 1, { pulse: true, ...c }, t); ctx.restore(); } }
  for (const l of o.labels || []) { const z = pr.z(at(l.at)); if (z > 0.1 && (l.k ?? 1) > 0) { const [lx, ly] = pr(l.at); headline(ctx, l.text, lx, ly, l.size || 34, { u: (l.k ?? 1) * 10, at: 0, stagger: 0, font: FONT.mono, color: l.color || th.label }); } }
  return pr;
}
function nightSide(ctx, pr, sun) {
  const [sx, sy] = pr(sun), vx = (sx - pr.cx) / pr.r, vy = (sy - pr.cy) / pr.r, sz = pr.z(sun), r = pr.r;
  ctx.save(); ctx.translate(pr.cx, pr.cy); ctx.rotate(Math.atan2(vy, vx) + Math.PI); // night side now faces +x
  ctx.filter = `blur(${Math.round(r * 0.04)}px)`;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.05, -Math.PI / 2, Math.PI / 2);
  ctx.ellipse(0, 0, r * Math.abs(sz) + 0.01, r * 1.05, 0, Math.PI / 2, -Math.PI / 2, sz > 0 ? false : true);
  ctx.fillStyle = 'rgba(4,8,30,0.62)'; ctx.fill();
  ctx.restore();
}
// Brass astrolabe ring with degree ticks, turning slowly (Ottoman instrument maker).
function astrolabe(ctx, cx, cy, r, t) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = OP.goldDark; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 1.08, 0, TAU); ctx.stroke();
  ctx.strokeStyle = OP.goldLight; ctx.lineWidth = r * 0.035; ctx.stroke();
  ctx.rotate(t * 0.08);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 6 ? 0.02 : 0.045; ctx.strokeStyle = OP.goldDeep; ctx.lineWidth = i % 6 ? 1.5 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * (1.08 - l), Math.sin(a) * r * (1.08 - l)); ctx.lineTo(Math.cos(a) * r * (1.08 + l), Math.sin(a) * r * (1.08 + l)); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; ctx.save(); ctx.rotate(a); ctx.translate(r * 1.08, 0); ctx.rotate(Math.PI / 4); ctx.fillStyle = OP.verm; ctx.fillRect(-r * 0.03, -r * 0.03, r * 0.06, r * 0.06); ctx.strokeStyle = OP.goldDeep; ctx.lineWidth = 2; ctx.strokeRect(-r * 0.03, -r * 0.03, r * 0.06, r * 0.06); ctx.restore(); }
  ctx.restore();
}
// Great-circle flight arc that lifts off the surface and goes round the back.
function globeRoute(ctx, pr, rt, k, t) {
  if (k <= 0) return;
  const v = p => { const [lon, lat] = at(p).map(a => a * D); return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]; };
  const A = v(rt.from), B = v(rt.to), om = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 1e-6;
  const alt = rt.alt ?? (0.04 + 0.22 * om / Math.PI), N = 90, pts = [];
  for (let i = 0; i <= N * clamp(k); i++) {
    const f = i / N, a = Math.sin((1 - f) * om) / Math.sin(om), b = Math.sin(f * om) / Math.sin(om);
    const p = [a * A[0] + b * B[0], a * A[1] + b * B[1], a * A[2] + b * B[2]], ll = [Math.atan2(p[1], p[0]) / D, Math.asin(clamp(p[2], -1, 1)) / D];
    const s = 1 + alt * Math.sin(Math.PI * f), q = pr(ll), z = pr.z(ll);
    const x = pr.cx + (q[0] - pr.cx) * s, y = pr.cy + (q[1] - pr.cy) * s;
    pts.push({ x, y, vis: z > 0 || Math.hypot(x - pr.cx, y - pr.cy) > pr.r });
  }
  if (pts.length < 2) return;
  const col = rt.color || VP.red, lw = rt.lw || 6;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const runs = []; let cur = null;
  for (const p of pts) { if (!cur || cur.vis !== p.vis) { cur = { vis: p.vis, pts: cur ? [cur.pts[cur.pts.length - 1]] : [] }; runs.push(cur); } cur.pts.push([p.x, p.y]); }
  for (const run of runs) {
    if (!run.vis) { polyline(ctx, run.pts); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]); ctx.stroke(); ctx.setLineDash([]); continue; }
    polyline(ctx, run.pts); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = lw + 6; ctx.stroke();
    polyline(ctx, run.pts); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([18, 10]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]);
  }
  const h = pts[pts.length - 1], pv = pts[Math.max(0, pts.length - 3)];
  if (h.vis) icon(ctx, h.x, h.y, Math.atan2(h.y - pv.y, h.x - pv.x), rt.icon || (k < 1 ? 'plane' : 'dot'), col, t);
  ctx.restore();
}

// ---------- routes, cities, icons ----------
function polyline(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); }
function partial(pts, k) {
  if (k >= 1) return pts;
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(k); const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) {
    if (seg[i - 1] <= left) { out.push(pts[i]); left -= seg[i - 1]; }
    else { const f = left / seg[i - 1]; out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); left = 0; }
  }
  return out;
}
// A small travelling icon pointing along angle a: 'arrow' | 'dot' | 'ship' | 'plane' | 'none'.
export function icon(ctx, x, y, a, kind, col = VP.red, t = 0) {
  if (kind === 'none') return;
  ctx.save(); ctx.translate(x, y);
  if (kind === 'ship') { ctx.translate(0, -8); ctx.scale(Math.cos(a) < 0 ? -0.16 : 0.16, 0.16); kit.galley(ctx, 0, 0, 1, t); }
  else if (kind === 'plane') {
    ctx.rotate(a); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.quadraticCurveTo(18, -4, 4, -4); ctx.lineTo(-4, -24); ctx.lineTo(-11, -24); ctx.lineTo(-6, -4); ctx.lineTo(-17, -4); ctx.lineTo(-22, -12); ctx.lineTo(-26, -12);
    ctx.lineTo(-23, 0); ctx.lineTo(-26, 12); ctx.lineTo(-22, 12); ctx.lineTo(-17, 4); ctx.lineTo(-6, 4); ctx.lineTo(-11, 24); ctx.lineTo(-4, 24); ctx.lineTo(4, 4); ctx.quadraticCurveTo(18, 4, 22, 0); ctx.closePath();
    ctx.fillStyle = VP.cream; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = VP.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = col; ctx.fillRect(-8, -2, 12, 4);
  } else if (kind === 'dot') { ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = VP.cream; ctx.lineWidth = 3; ctx.stroke(); }
  else { ctx.rotate(a); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-20, -13); ctx.lineTo(-20, 13); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}
function route(ctx, [x0, y0], [x1, y1], k, r, t, pr) {
  if (k <= 0) return;
  let pts = [];
  if (r.via && r.via.length && pr) { // a smooth line through waypoints (Catmull-Rom): sea lanes that go round the land
    const P = [[x0, y0], ...r.via.map(p => pr(p)), [x1, y1]];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 20; j++) { const f = j / 20, f2 = f * f, f3 = f2 * f; pts.push([0, 1].map(q => 0.5 * (2 * b[q] + (-a[q] + c[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * f3))); }
    }
    pts.push([x1, y1]);
  } else {
    const bend = r.bend ?? 0.2, mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    for (let i = 0; i <= 60; i++) { const f = i / 60; pts.push([(1 - f) ** 2 * x0 + 2 * (1 - f) * f * mx + f * f * x1, (1 - f) ** 2 * y0 + 2 * (1 - f) * f * my + f * f * y1]); }
  }
  const cur = partial(pts, k), col = r.color || VP.red;
  ctx.save(); ctx.lineCap = 'round';
  polyline(ctx, cur); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = (r.lw || 7) + 6; ctx.stroke();
  polyline(ctx, cur); ctx.strokeStyle = col; ctx.lineWidth = r.lw || 7; ctx.setLineDash([20, 12]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  const [hx, hy] = cur[cur.length - 1], [px, py] = cur[Math.max(0, cur.length - 3)];
  icon(ctx, hx, hy, Math.atan2(hy - py, hx - px), r.icon || (r.ship ? 'ship' : k < 1 ? 'dot' : 'arrow'), col, t);
}
function city(ctx, [x, y], name, k, o, t = 0) {
  if (k <= 0) return;
  const p = ease.outBack(clamp(k / 0.5));
  ctx.save(); ctx.translate(x, y);
  if (o.pulse) for (const ph of [0, 0.5]) { const f = (t * 0.9 + ph) % 1; ctx.beginPath(); ctx.arc(0, 0, 11 + f * 34, 0, TAU); ctx.strokeStyle = o.color || VP.red; ctx.globalAlpha = (1 - f) * 0.8 * clamp(k * 2); ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.save(); ctx.scale(p, p); ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fillStyle = o.color || VP.ink; ctx.fill(); ctx.strokeStyle = VP.cream; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  if (name && k > 0.3) {
    const q = ease.outBack(clamp((k - 0.3) / 0.5)), size = o.size || 30;
    ctx.font = FONT.bold(size); const w = ctx.measureText(name).width + 26, h = size * 1.5;
    ctx.translate(o.dx ?? 0, o.dy ?? -46); ctx.scale(q, q);
    ctx.shadowColor = 'rgba(20,15,10,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = VP.cream; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = VP.ink; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = VP.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, 0, 2);
  }
  ctx.restore();
}

// ---------- compass rose ----------
export function compass(ctx, x, y, r, o = {}) {
  const k = ease.outBack(clamp(o.k ?? 1)); if (k <= 0) return;
  const dark = o.style === 'night' || o.style === 'piri' || o.style === 'earth';
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - clamp(o.k ?? 1)) * -2 + Math.sin((o.t || 0) * 1.3) * 0.03);
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.fillStyle = dark ? 'rgba(20,25,45,0.55)' : 'rgba(251,247,236,0.85)'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = OP.goldDark; ctx.lineWidth = 2.5; ctx.stroke();
  const pt = (a, len, wid, c1, c2) => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(wid, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-wid, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); ctx.restore(); };
  for (let i = 0; i < 8; i++) pt(Math.PI / 8 + i * Math.PI / 4, r * 0.55, r * 0.09, OP.lapisLight, OP.lapis);
  for (let i = 0; i < 4; i++) pt(Math.PI / 4 + i * Math.PI / 2, r * 0.72, r * 0.13, OP.goldLight, OP.gold);
  for (let i = 0; i < 4; i++) pt(i * Math.PI / 2, r, r * 0.16, i ? VP.cream : OP.verm, i ? OP.paperDark : kit.shade(OP.verm, -0.3));
  ctx.beginPath(); ctx.arc(0, 0, r * 0.1, 0, TAU); ctx.fillStyle = OP.gold; ctx.fill(); ctx.strokeStyle = OP.goldDeep; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = FONT.head(r * 0.34); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = dark ? OP.goldLight : VP.ink; ctx.fillText('N', 0, -r * 1.22);
  ctx.restore();
}

// ---------- one country as a paper slab ----------
// Draws the country (or several, or a REGIONS key) fitted in a size × size box
// centred at (x, y): thick paper with an edge, pattern, ink outline and an
// optional name tag. o: { color, pattern ('cintamani'|'dots'|'stripes'|'tiles'|
//   'flowers'|'scales'|'none'), k (0→1 pops in), depth=14, label, labelColor,
//   all (keep far islands/territories), detail='50m', rot, inner=true (inner borders) }
const slabCache = new Map();
export function country(ctx, names, x, y, size, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return null;
  const detail = o.detail || '50m', set = resolveNames(names), key = [detail, [...set].join('|'), size, !!o.all].join(',');
  let sh = slabCache.get(key);
  if (!sh) {
    const sel = atlas(detail).filter(c => set.has(c.name));
    if (!sel.length) throw new Error(`country(): no country named ${[...set].join(', ')} — see the names in world-atlas (e.g. 'United States of America', 'Bosnia and Herz.')`);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const mY = lat => Math.log(Math.tan(Math.PI / 4 + clamp(lat, -84, 84) * Math.PI / 360)) * 180 / Math.PI;
    const lon0 = sel[0].centroid[0], wrap = lon => { let d = lon - lon0; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };
    for (const c of sel) for (const p of (o.all ? c.polys : c.near)) for (const [lon, lat] of p[0]) { const a = wrap(lon), b = -mY(lat); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    const s = size / Math.max(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const all = new Path2D(), each = [];
    for (const c of sel) {
      const p = new Path2D();
      for (const poly of (o.all ? c.polys : c.near)) for (const ring of poly) { ring.forEach(([lon, lat], i) => { const px = (wrap(lon) - mx) * s, py = (-mY(lat) - my) * s; i ? p.lineTo(px, py) : p.moveTo(px, py); }); p.closePath(); }
      all.addPath(p); each.push(p);
    }
    sh = { all, each, w: (x1 - x0) * s, h: (y1 - y0) * s };
    if (slabCache.size > 30) slabCache.clear();
    slabCache.set(key, sh);
  }
  const e = ease.outBack(clamp(k / 0.6)), col = o.color || VP.red, depth = o.depth ?? 14;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot ?? -0.03) + (1 - e) * -0.2); ctx.scale(e, e);
  ctx.save(); ctx.shadowColor = 'rgba(15,10,5,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 22;
  ctx.translate(0, depth); ctx.fillStyle = kit.shade(col, -0.5); ctx.fill(sh.all); ctx.restore();
  for (let s = depth; s > 0; s -= 1.5) { ctx.save(); ctx.translate(0, s); ctx.fillStyle = kit.shade(col, -0.25 - 0.2 * s / Math.max(1, depth)); ctx.fill(sh.all); ctx.restore(); }
  ctx.lineJoin = 'round'; ctx.strokeStyle = VP.cream; ctx.lineWidth = 10; ctx.stroke(sh.all);
  ctx.fillStyle = col; ctx.fill(sh.all);
  if (o.pattern !== 'none') { ctx.fillStyle = kit.pattern(ctx, o.pattern || 'cintamani', 'rgba(0,0,0,0)', 'rgba(255,255,255,0.25)', 34); ctx.fill(sh.all); }
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = grain(ctx); ctx.fill(sh.all); ctx.restore();
  if (sh.each.length > 1 && o.inner !== false) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); for (const p of sh.each) ctx.stroke(p); ctx.setLineDash([]); }
  ctx.strokeStyle = VP.ink; ctx.lineWidth = 2.5; ctx.stroke(sh.all);
  ctx.restore();
  if (o.label && k > 0.4) {
    const q = ease.outBack(clamp((k - 0.4) / 0.4)), fs = o.labelSize || 40;
    ctx.save(); ctx.translate(x, y + sh.h * e / 2 + depth + fs * 1.1); ctx.scale(q, q); ctx.rotate(-0.02);
    ctx.font = FONT.head(fs); const w = ctx.measureText(o.label).width + 36;
    ctx.shadowColor = 'rgba(20,15,10,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = o.labelColor || VP.ink; ctx.fillRect(-w / 2, -fs * 0.75, w, fs * 1.5); ctx.shadowColor = 'transparent';
    ctx.fillStyle = VP.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.label, 0, 2);
    ctx.restore();
  }
  return { w: sh.w, h: sh.h };
}

// ---------- camera keyframes ----------
// fly(u, [{ at: 0, rotate: 'Istanbul', r: 300 }, { at: 1.2, rotate: [-75, 38], r: 420 }])
// → { rotate, r } eased between keys. Works for map (center, span) and globe
// (rotate, r) or any numbers. Longitudes take the short way round; `span`
// zooms smoothly (log scale). City names are accepted for center/rotate.
export function fly(u, keys, e = ease.inOut) {
  const ks = keys.map(kf => { const o = { ...kf }; for (const n of ['center', 'rotate']) if (typeof o[n] === 'string') o[n] = at(o[n]); return o; });
  if (u <= ks[0].at) return { ...ks[0] };
  const last = ks[ks.length - 1]; if (u >= last.at) return { ...last };
  let i = 0; while (u > ks[i + 1].at) i++;
  const a = ks[i], b = ks[i + 1], f = (b.ease || e)(clamp((u - a.at) / Math.max(1e-6, b.at - a.at))), out = { at: u };
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (n === 'at' || n === 'ease') continue;
    const va = a[n] ?? b[n], vb = b[n] ?? a[n];
    if (Array.isArray(va)) out[n] = va.map((x, j) => { let y = vb[j]; if (j === 0 && (n === 'center' || n === 'rotate')) { while (y - x > 180) y -= 360; while (y - x < -180) y += 360; } return lerp(x, y, f); });
    else if (typeof va === 'number') out[n] = n === 'span' && va > 0 && vb > 0 ? Math.exp(lerp(Math.log(va), Math.log(vb), f)) : lerp(va, vb, f);
    else out[n] = f < 0.5 ? va : vb;
  }
  return out;
}
