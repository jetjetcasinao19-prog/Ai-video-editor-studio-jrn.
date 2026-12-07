// Effects for the "edit this" pipeline: zoom plans (punch-in / slow push),
// B-roll (own files or Pexels stock video), text pop-ups and sound effects.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const r3 = n => Math.round(n * 1000) / 1000;

// ---------- zoom ----------
// Returns keyframes [{t, z}] (z = zoom factor) on the output timeline.
//  punch: alternate 1.0 / 1.15 at each cut and about every 4 s at sentence
//         ends inside long parts (smooth 0.25 s move).
//  slow:  gentle push-in 1.0 → 1.08 over each part (Ken Burns style).
//  flight: Rick's Clips camera rhythm (measured on 19 of his shorts, content/research/
//         ricks-clips-style-spec.md): never parked, a fast eased move (0.45 s) about every
//         2 s, mostly pushing in and about 1 in 5 pulling back, a slow drift in between. Every
//         cut lands a step in. Pair it with flightRoll() for the slowly rolling horizon.
export const FLIGHT_LEVELS = [1.06, 1.12, 1.16, 1.07, 1.11, 1.15, 1.06, 1.13];
export function zoomPlan(style, cuts, total, words = [], { level = 1.15, every = 4, ease = 0.25 } = {}) {
  if (style === 'none' || !style) return [];
  if (style === 'flight') {
    const keys = [], move = 0.45, gap = 2.0, drift = 0.012, L = FLIGHT_LEVELS.length;
    const points = [];
    const bounds = [0, ...cuts.filter(c => c > 0.3 && c < total - 0.3), total];
    for (let i = 0; i < bounds.length - 1; i++) {
      if (i) points.push({ t: bounds[i], cut: true });
      for (let t = bounds[i] + gap; t < bounds[i + 1] - 0.8; t += gap) points.push({ t });
    }
    let n = 0, z = FLIGHT_LEVELS[0], last = 0;
    keys.push({ t: 0, z });
    for (const p of points) {
      const zd = r3(z * (1 + drift * (p.t - last)));                // where the drift has got to
      const nz = FLIGHT_LEVELS[++n % L];
      keys.push({ t: r3(p.t), z: zd });
      keys.push({ t: r3(Math.min(p.t + move, total)), z: nz, flight: true, cut: !!p.cut, i: n });
      z = nz; last = p.t + move;
    }
    keys.push({ t: r3(total), z: r3(z * (1 + drift * Math.max(0, total - last))) });
    return keys;
  }
  const bounds = [0, ...cuts.filter(c => c > 0.3 && c < total - 0.3), total];
  const keys = [];
  if (style === 'slow') {
    for (let i = 0; i < bounds.length - 1; i++) {
      keys.push({ t: bounds[i], z: 1, jump: true }, { t: bounds[i + 1] - 0.001, z: 1.08 });
    }
    return keys;
  }
  // punch: change level at cuts and at sentence ends at least `every` s apart
  const ends = words.filter(w => /[.!?]$/.test(w.w)).map(w => w.end);
  const points = [...cuts];
  let last = 0;
  for (const e of ends.sort((a, b) => a - b)) {
    if (e - last >= every && points.every(p => Math.abs(p - e) > 1.5) && e < total - 1) { points.push(e); last = e; }
    else if (points.some(p => Math.abs(p - e) <= 1.5)) last = e;
  }
  points.sort((a, b) => a - b);
  let z = 1;
  keys.push({ t: 0, z: 1 });
  for (const p of points) {
    if (p <= 0.3 || p >= total - 0.3) continue;
    const nz = z === 1 ? level : 1;
    keys.push({ t: p, z }, { t: p + ease, z: nz });
    z = nz;
  }
  return keys;
}

// FFmpeg expression for zoom(t) from keyframes: smooth (smoothstep) moves
// between keyframes, jumps where marked.
export function zoomExpr(keys) {
  if (!keys.length) return '1';
  let expr = String(keys[keys.length - 1].z);
  for (let i = keys.length - 2; i >= 0; i--) {
    const a = keys[i], b = keys[i + 1];
    if (b.jump) { expr = `if(lt(t,${r3(b.t)}),${a.z},${expr})`; continue; }
    const d = Math.max(0.001, b.t - a.t), dz = b.z - a.z;
    const seg = dz === 0 ? String(a.z) : `(${a.z}+${r3(dz)}*(3*pow((t-${r3(a.t)})/${r3(d)},2)-2*pow((t-${r3(a.t)})/${r3(d)},3)))`;
    expr = `if(lt(t,${r3(b.t)}),${seg},${expr})`;
  }
  return `if(lt(t,${r3(keys[0].t)}),${keys[0].z},${expr})`;
}

export function zoomFilter(keys, W, H, roll = 0) {
  if (!keys.length) return '';
  const e = zoomExpr(keys).replace(/,/g, '\\,');
  const rot = roll ? `,rotate=a='${flightRoll(roll)}':c=black` : '';
  return `,scale=w='trunc(${W}*(${e})/2)*2':h='trunc(${H}*(${e})/2)*2':eval=frame,crop=${W}:${H}` + rot;
}

// The rolling horizon of the flight rhythm: ±deg degrees, a slow sway (~5.3 s) that breathes.
// The flight zoom never drops below 1.06, which hides the corners up to about ±1.6°.
export function flightRoll(deg = 1.2) {
  const a = (deg * Math.PI / 180).toFixed(4);
  return `${a}*sin(2*PI*t/5.3+0.7)*(0.6+0.4*sin(0.37*t))`;
}

// Times where the zoom level changes (for whoosh sound effects).
// For the flight rhythm only every third move gets one (Rick's Clips: ~1 in 3 changes carry a hit).
export function zoomMoments(keys) {
  if (keys.some(k => k.flight)) return keys.filter(k => k.flight && k.i % 3 === 1).map(k => r3(k.t - 0.45));
  const out = [];
  for (let i = 1; i < keys.length; i++) if (keys[i].z !== keys[i - 1].z && !keys[i].jump) out.push(keys[i - 1].t);
  return out;
}

// ---------- B-roll ----------
const VIDEO = /\.(mp4|mov|m4v|webm|mkv)$/i, IMAGE = /\.(jpe?g|png|webp)$/i;

// Pexels free stock video (https://www.pexels.com/license/): search and
// download one clip for a query. The API key is added by the session proxy
// (or PEXELS_API_KEY when run elsewhere).
export async function pexelsClip(query, orientation, dir) {
  const key = process.env.PEXELS_API_KEY || 'proxy-injected';
  const url = (process.env.PEXELS_API_BASE || 'https://api.pexels.com') + '/videos/search?per_page=8&size=medium&orientation=' + orientation + '&query=' + encodeURIComponent(query);
  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) throw new Error('Pexels ' + res.status + (res.status === 401 ? ' (API key missing or wrong)' : ''));
  const data = await res.json();
  const vids = (data.videos || []).filter(v => v.duration >= 3);
  if (!vids.length) throw new Error('no Pexels video for "' + query + '"');
  const v = vids[0];
  const files = (v.video_files || []).filter(f => f.file_type === 'video/mp4' && f.width && f.height)
    .sort((a, b) => Math.abs(a.height - 1920) - Math.abs(b.height - 1920));
  if (!files.length) throw new Error('no MP4 file for "' + query + '"');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'pexels-' + v.id + '.mp4');
  if (!fs.existsSync(file)) {
    const r = await fetch(files[0].link);
    if (!r.ok) throw new Error('download failed (' + r.status + ')');
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  return { file, credit: (v.user && v.user.name ? v.user.name + ' on Pexels' : 'Pexels'), url: v.url };
}

// Wikimedia Commons: free historical photos, paintings, maps and documents.
// No key needed. Only licences that allow reuse with changes, also
// commercially (public domain, CC0, CC BY, CC BY-SA) are used; the credit
// (author, licence, link) is kept for the post description.
const WM_UA = 'AIVideoEditorStudio/1.0 (personal video pipeline)';
let wmLast = 0;
export function wikimediaLicenseOk(lic) {
  const l = String(lic || '').trim();
  if (!l || /\bNC\b|non-?commercial|\bND\b|no-?deriv|fair use|non-?free|copyrighted/i.test(l)) return false;
  return /^(public domain|pd\b|pd-|cc0|cc[ -]by\b|cc[ -]by-sa\b|cc[ -]by[ -]\d|cc[ -]by-sa[ -]\d)/i.test(l) || /^cc by(-sa)? \d/i.test(l);
}
async function wmFetch(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const wait = 1100 - (Date.now() - wmLast);              // at most ~1 request per second
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    wmLast = Date.now();
    const r = await fetch(url, { headers: { 'User-Agent': WM_UA } });
    if (r.status !== 429 && r.status !== 503) return r;
    const after = Math.min(30, Number(r.headers.get('retry-after')) || 5);  // Wikimedia asks us to wait
    await new Promise(res => setTimeout(res, (after + 1) * 1000));
  }
  throw new Error('Wikimedia is busy (too many requests); try again in a minute');
}
export async function wikimediaImage(query, dir) {
  const base = process.env.WIKIMEDIA_API_BASE || 'https://commons.wikimedia.org';
  const url = base + '/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo' +
    '&iiprop=url|size|mime|extmetadata&iiurlwidth=1600&iiextmetadatafilter=LicenseShortName|Artist|NonFree' +
    '&gsrsearch=' + encodeURIComponent(query + ' filetype:bitmap');
  const r = await wmFetch(url);
  if (!r.ok) throw new Error('Wikimedia ' + r.status);
  const pages = Object.values((await r.json()).query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  const strip = v => String(v || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  for (const p of pages) {
    const ii = (p.imageinfo || [])[0];
    if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime) || ii.width < 800 || ii.height < 500) continue;
    const m = ii.extmetadata || {}, lic = strip(m.LicenseShortName && m.LicenseShortName.value);
    if (m.NonFree && String(m.NonFree.value) === 'true') continue;
    if (!wikimediaLicenseOk(lic)) continue;
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'wm-' + p.pageid + (ii.mime === 'image/png' ? '.png' : '.jpg'));
    if (!fs.existsSync(file)) {
      const img = await wmFetch(ii.thumburl || ii.url);
      if (!img.ok) continue;
      fs.writeFileSync(file, Buffer.from(await img.arrayBuffer()));
    }
    const author = strip(m.Artist && m.Artist.value).slice(0, 80) || 'Unknown author';
    return { file, credit: `${author}, ${lic}, via Wikimedia Commons`, url: ii.descriptionurl || ('https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title)), title: p.title };
  }
  throw new Error('no freely licensed image on Wikimedia Commons for "' + query + '"');
}

// Resolve plan entries to files. Entries: {at, duration, file} or
// {at, duration, query, source: "wikimedia" (default) | "pexels"}.
export async function resolveBroll(entries, { total, orientation, cacheDir, baseDir, log }) {
  const out = [];
  for (const e of entries || []) {
    const at = Number(e.at), dur = Math.min(Number(e.duration) || 3, 8);
    if (!(at >= 0) || at >= total - 0.5) { log && log('broll-skip', { at: e.at, reason: 'outside the video' }); continue; }
    const d = Math.min(dur, total - at);
    try {
      if (e.file) {
        const f = path.resolve(baseDir, e.file);
        if (!fs.existsSync(f) || !(VIDEO.test(f) || IMAGE.test(f))) throw new Error('file not found or not a video/image: ' + e.file);
        out.push({ at, duration: d, file: f, image: IMAGE.test(f), source: path.basename(f) });
      } else if (e.query && e.source === 'pexels') {
        const c = await pexelsClip(String(e.query), orientation, cacheDir);
        out.push({ at, duration: d, file: c.file, image: false, source: 'Pexels: ' + e.query, credit: c.credit, url: c.url });
      } else if (e.query) {
        const c = await wikimediaImage(String(e.query), cacheDir);
        out.push({ at, duration: d, file: c.file, image: true, source: 'Wikimedia: ' + e.query, credit: c.credit, url: c.url });
      }
    } catch (err) {
      log && log('broll-skip', { at, reason: err.message });
    }
  }
  // no overlaps: keep the earlier one
  out.sort((a, b) => a.at - b.at);
  return out.filter((b, i) => i === 0 || b.at >= out[i - 1].at + out[i - 1].duration);
}

// ---------- sound effects (made here: no licences needed) ----------
export function makeSfx(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const whoosh = path.join(dir, 'whoosh.wav'), pop = path.join(dir, 'pop.wav');
  if (!fs.existsSync(whoosh)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i',
    'anoisesrc=d=0.5:c=pink:a=0.5:r=48000,highpass=f=300,lowpass=f=5000,afade=t=in:d=0.22:curve=exp,afade=t=out:st=0.22:d=0.28,volume=14dB,alimiter=limit=0.7,aformat=channel_layouts=stereo', whoosh]);
  if (!fs.existsSync(pop)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i',
    "aevalsrc='0.7*sin(2*PI*(700+500*exp(-40*t))*t)*exp(-18*t)':s=48000:d=0.2,aformat=channel_layouts=stereo", pop]);
  return { whoosh, pop };
}
