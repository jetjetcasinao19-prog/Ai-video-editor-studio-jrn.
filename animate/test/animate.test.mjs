// Tests for code-animated shorts:  cd animate && npm test
// (add --quick-only: NODE_TEST_QUICK=1 skips the 1-second MP4 render)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadProject, makeFrameDrawer, checkStory, render } from '../lib/engine.mjs';
import { mergePunctuation, applyFix, fixTimings } from '../transcribe.mjs';
import { chunkScript } from '../voice.mjs';
import { createCanvas } from '@napi-rs/canvas';
import { blot } from '../styles/inkblot/kit.mjs';
import { roman } from '../styles/inkblot/page.mjs';
import { ebru, groupLines, LAYOUT } from '../styles/ottoman/page.mjs';
import { retentionCheck, hookUntil, hookCard } from '../lib/retention.mjs';
import { HOOK_THEME } from '../styles/ottoman/index.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.join(HERE, '..', 'projects', 'bubble-wrap');
const INKBLOT = path.join(HERE, '..', 'projects', 'zeigarnik-effect');
const VOX = path.join(HERE, '..', 'projects', 'tulip-mania');
// every finished short is checked, so a change to the style can't break an older video
const PROJECTS = fs.readdirSync(path.join(HERE, '..', 'projects')).filter(d => fs.existsSync(path.join(HERE, '..', 'projects', d, 'story.mjs'))).map(d => path.join(HERE, '..', 'projects', d));

test('transcript: punctuation comes back and names can be fixed', () => {
  const words = [{ w: 'Mark', start: 0, end: 0.3 }, { w: 'Chavannes', start: 0.3, end: 0.8 }];
  const merged = mergePunctuation(words, 'Mark Chavannes,');
  assert.equal(merged[1].w, 'Chavannes,');
  assert.equal(applyFix(merged, ['Mark=Marc'])[0].w, 'Marc');
  // different word counts → leave the words alone
  assert.equal(mergePunctuation(words, 'Mark C. Chavannes')[1].w, 'Chavannes');
});

test('transcript: out-of-order word times are repaired', () => {
  const w = fixTimings([{ w: 'halfway.', start: 27.74, end: 28.58 }, { w: 'Later,', start: 28.1, end: 29.3 }, { w: 'they', start: 29.3, end: 29.48 }, { w: 'and', start: 29.0, end: 29.6 }]);
  assert.equal(w[1].start, 28.9, 'a long word overlapping the previous one starts near its end');
  for (let i = 1; i < w.length; i++) assert.ok(w[i].start >= w[i - 1].start, 'starts are in order');
});

test('voice: script is split into speakable chunks with pauses', () => {
  const c = chunkScript('Your brain keeps a list... you never wrote.\n\nBerlin, the 1920s. ' + 'A very long sentence, '.repeat(12) + 'the end.');
  assert.equal(c[0].text, 'Your brain keeps a list...');
  assert.ok(c[0].pause > 0.4, '"..." is a longer pause');
  assert.ok(c[1].pause >= 0.6, 'a blank line is a paragraph pause');
  assert.ok(c.every(x => x.text.length <= 190), 'every chunk fits the TTS limit');
  assert.equal(c.map(x => x.text).join(' ').replace(/\s+/g, ' '), ('Your brain keeps a list... you never wrote. Berlin, the 1920s. ' + 'A very long sentence, '.repeat(12) + 'the end.').replace(/\s+/g, ' '));
});

test('inkblot: blots are deterministic and mirror-symmetric (the Rorschach fold)', () => {
  const draw = () => { const c = createCanvas(200, 160); blot(c.getContext('2d'), 100, 80, 200, 160, { seed: 7, res: 1 }); return c.getContext('2d').getImageData(0, 0, 200, 160).data; };
  const a = draw(), b = draw();
  assert.deepEqual(Buffer.from(a), Buffer.from(b));
  let ink = 0, diff = 0;
  for (let y = 0; y < 160; y++) for (let x = 0; x < 100; x++) {
    const l = a[(y * 200 + x) * 4 + 3], r = a[(y * 200 + 199 - x) * 4 + 3];
    if (l > 0) ink++; diff = Math.max(diff, Math.abs(l - r));
  }
  assert.ok(ink > 800, 'there is ink');
  assert.ok(diff <= 2, 'left and right halves match');
  assert.deepEqual([1, 4, 9, 14, 22].map(roman), ['I', 'IV', 'IX', 'XIV', 'XXII']);
});

test('two channels: Ottoman shorts use How it Started, INKBLOT shorts use MindTrace', async () => {
  for (const PROJ of PROJECTS) {
    const p = await loadProject(PROJ);
    assert.ok(p.meta.brandKit !== undefined, path.basename(PROJ) + ' names its brand kit');
    const want = p.meta.style === 'inkblot' ? { handle: '@MINDTRACEOFFICIAL-YT', kit: 'mindtrace' } : { handle: '@HOWITSTARTED-YT1', kit: '' };
    assert.equal(p.meta.brandKit, want.kit, path.basename(PROJ) + ' brand kit');
    assert.equal(p.meta.brand.handle, want.handle, path.basename(PROJ) + ' handle');
    assert.ok(fs.existsSync(p.meta.brand.logo), path.basename(PROJ) + ' logo exists');
    assert.ok(p.meta.outro.text, path.basename(PROJ) + ' has an outro line');
  }
});

test('retention check: flags a missing hook, late voice, long video, slow first shot, date header', () => {
  const words = [{ w: 'In', start: 0.9, end: 1.1 }, { w: '1906.', start: 1.1, end: 1.6 }, { w: 'end.', start: 47, end: 48 }];
  const scenes = [{ start: 0, title: 'Congress · 1906' }, { start: 3.4, title: 'B' }, { start: 9, title: 'C' }];
  const w = retentionCheck({ duration: 50, captionChars: 30 }, scenes, words).join('\n');
  for (const re of [/no hook card/, /voice starts at 0\.90/, /runs 48\.0 s/, /first shot holds 3\.4/, /scene 1 "B" holds 5\.6/, /first header/, /captionChars 30/]) assert.match(w, re);
  const good = retentionCheck({ duration: 30, hook: { text: 'This glue was a *FAILURE*' } }, [{ start: 0, title: 'Post-it Notes' }, { start: 2.2, title: 'B' }, { start: 4.5, title: 'C' }], [{ w: 'This', start: 0.1, end: 0.3 }, { w: 'glue.', start: 0.3, end: 0.8 }, { w: 'end.', start: 27, end: 28 }]);
  assert.deepEqual(good, []);
  assert.match(retentionCheck({ duration: 30, hook: { text: 'one two three four five six seven eight' } }, [{ start: 0, title: 'x' }], []).join(), /8 words/);
});

test('hook card: shows on frame 0, ends after the first sentence, then is gone', () => {
  const words = [{ w: 'This', start: 0, end: 0.2 }, { w: 'failure.', start: 0.9, end: 1.5 }, { w: 'Now', start: 1.7, end: 1.9 }];
  assert.equal(hookUntil({ text: 'x' }, words), 1.65);
  assert.equal(hookUntil({ text: 'x', until: 2 }, words), 2);
  const cv = createCanvas(1080, 1920), ctx = cv.getContext('2d');
  const area = LAYOUT.paint, sum = () => { const d = ctx.getImageData(area.x, area.y, area.w, 400).data; let n = 0; for (let i = 0; i < d.length; i += 16) n += d[i] + d[i + 1] + d[i + 2]; return n; };
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1080, 1920);
  assert.equal(hookCard(ctx, { text: 'This glue was a *FAILURE*' }, 0, 1.65, area, HOOK_THEME), true);
  const drawn = sum();
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1080, 1920);
  const blank = sum();
  assert.ok(drawn < blank * 0.8, 'the dark band and words are painted at t = 0');
  assert.equal(hookCard(ctx, { text: 'x' }, 1.7, 1.65, area, HOOK_THEME), false);
  assert.equal(sum(), blank, 'nothing is drawn after the hook ends');
});

test('captions: a line that fits after shrinking is drawn on ONE row (no early wrap)', async () => {
  const { registerFonts } = await import('../styles/ottoman/index.mjs');
  const { fitSize, GAP } = await import('../lib/retention.mjs');
  const { CAPTION_SAFE_W } = await import('../styles/ottoman/page.mjs');
  registerFonts();
  const ctx = createCanvas(10, 10).getContext('2d'), font = s => `900 ${s}px Display`;
  for (const words of [['His', 'bookmarks', 'keep'], ['Spencer', 'Silver,'], ['Then', 'it', 'clicks.']]) {
    const size = fitSize(ctx, words, font, CAPTION_SAFE_W, 88, 62);
    const w = words.reduce((a, x) => a + ctx.measureText(x).width, 0) + size * GAP * (words.length - 1);
    assert.ok(w <= CAPTION_SAFE_W + 0.5, words.join(' ') + ' fits at ' + size + 'px');
  }
});

test('captions: one short line at a time (captionChars 18)', () => {
  const words = 'A 3M scientist, Spencer Silver, tries to make a super strong glue.'.split(' ').map((w, i) => ({ w, start: i * 0.3, end: i * 0.3 + 0.25 }));
  for (const line of groupLines(words, 18)) assert.ok(line.map(w => w.w).join(' ').length <= 18 || line.length === 1);
});

test('ebru marbling is deterministic', () => {
  const a = ebru(60, 40, 3).getContext('2d').getImageData(0, 0, 60, 40).data;
  const b = ebru(60, 40, 3).getContext('2d').getImageData(0, 0, 60, 40).data;
  assert.deepEqual(Buffer.from(a), Buffer.from(b));
  assert.ok(new Set(Array.from(a.filter((_, i) => i % 4 === 0))).size > 2, 'uses several ink colours');
});

for (const PROJ of PROJECTS) test(`story ${path.basename(PROJ)}: scenes are ordered, voice fits, every word is captioned`, async () => {
  const p = await loadProject(PROJ);
  assert.deepEqual(checkStory(p.meta, p.story.scenes, p.words), []);
  const lines = groupLines(p.words);
  assert.equal(lines.flat().length, p.words.length);
  for (const s of p.story.sfx) assert.ok(s.t >= 0 && s.t < p.meta.duration, 'sfx inside the video: ' + s.type);
});

for (const PROJ of PROJECTS) test(`${path.basename(PROJ)}: every scene draws (start, middle, during its transition) and is not blank`, async () => {
  const p = await loadProject(PROJ);
  const fd = await makeFrameDrawer(p);
  const sc = p.story.scenes, PA = LAYOUT.paint;
  const sig = [];
  for (let i = 0; i < sc.length; i++) {
    const end = i + 1 < sc.length ? sc[i + 1].start : p.meta.duration;
    fd.frame(sc[i].start + 0.2); // mid-transition: must draw (a gold flash may be blank on purpose)
    for (const t of [sc[i].start + 0.45, (sc[i].start + end) / 2, end - 0.05]) {
      fd.frame(t);
      const d = fd.ctx.getImageData(PA.x, PA.y, PA.w, PA.h).data;
      let sum = 0, sum2 = 0, n = 0;
      for (let j = 0; j < d.length; j += 4 * 97) { const v = d[j] + d[j + 1] + d[j + 2]; sum += v; sum2 += v * v; n++; }
      const sd = Math.sqrt(sum2 / n - (sum / n) ** 2);
      assert.ok(sd > 20, `scene "${sc[i].title}" at ${t.toFixed(2)}s looks blank (sd ${sd.toFixed(1)})`);
      if (t === (sc[i].start + end) / 2) sig.push(Math.round(sum / n));
    }
  }
  assert.ok(new Set(sig).size > sc.length * 0.7, 'scenes look different from each other');
});

test('soundtrack generator makes every sound effect', () => {
  const r = spawnSync('python3', ['-I', '-c', `
import sys; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..', 'lib'))})
import audio
kinds = sys.argv[1].split(',')
for k in kinds:
    s = audio.sfx_signal(k)
    assert len(s) > 100 and abs(s).max() > 0, k
print('ok', len(kinds))
`, [...new Set((await_sfx()).map(s => s.type))].join(',')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^ok/);
});
function await_sfx() { // the sfx lists without importing the stories twice
  const src = PROJECTS.map(d => fs.readFileSync(path.join(d, 'story.mjs'), 'utf8')).join('\n');
  return [...src.matchAll(/type: '([a-z]+)'/g)].map(m => ({ type: m[1] }));
}

test('renders a 1-second MP4 with picture and sound', { skip: process.env.NODE_TEST_QUICK === '1' }, async () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'animate-')), 'slice.mp4');
  await render(PROJECT, { out, build: path.join(path.dirname(out), 'build'), workers: 2, from: 9.5, to: 10.5, log: () => {} });
  const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height', '-of', 'csv=p=0', out], { encoding: 'utf8' }).stdout;
  assert.match(probe, /video,1080,1920/);
  assert.match(probe, /audio/);
});

test('renders a 1-second INKBLOT MP4 through a fold transition', { skip: process.env.NODE_TEST_QUICK === '1' }, async () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'animate-')), 'slice.mp4');
  await render(INKBLOT, { out, build: path.join(path.dirname(out), 'build'), workers: 2, from: 5.6, to: 6.6, log: () => {} });
  const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height', '-of', 'csv=p=0', out], { encoding: 'utf8' }).stdout;
  assert.match(probe, /video,1080,1920/);
  assert.match(probe, /audio/);
});

test('hand-made finish: lines boil, the painting moves on twos, frames repeat exactly', async () => {
  const { createFinish, finishOptions } = await import('../lib/finish.mjs');
  for (const PROJ of [PROJECT, INKBLOT]) {
    const p = await loadProject(PROJ);
    assert.ok(finishOptions(p.meta), path.basename(PROJ) + ' is finished by default');
    const fd = await makeFrameDrawer(p);
    // only the painting (captions and the progress line stay smooth on purpose)
    const grab = t => Buffer.from(fd.frame(t).getContext('2d').getImageData(70, 268, 940, 1060).data);
    const a = grab(6.0), a2 = grab(6.0);
    assert.ok(a.equals(a2), 'the same time draws the same frame (parallel workers stay in sync)');
    assert.ok(a.equals(grab(6.0 + 1 / 30)), 'two frames inside one drawing are identical (on twos)');
    let diff = 0; const b = grab(6.0 + 0.1);
    for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 24) diff++;
    assert.ok(diff > 500, 'a tenth of a second later the line boil has moved the ink');
  }
  // the old clean look is still there for anyone who asks for it
  const f = createFinish({ style: 'inkblot', finish: false }, 100, 100, 100, 100);
  assert.equal(f, null);
  const g = createFinish({ style: 'ottoman', finish: { twos: false, boil: 0, grain: 0 } }, 120, 120, 120, 120);
  assert.equal(g.time(1.0333), 1.0333, 'twos can be switched off');
});

test('effects: every shared transition draws between two pictures, the same way every time', async () => {
  const { TRANSITIONS } = await import('../lib/transitions.mjs');
  const W = 188, H = 212, solid = c => { const cv = createCanvas(W, H), x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, W, H); return cv; };
  const A = solid('#d02020'), B = solid('#2040d0'), o = { ink: '#111111', paper: '#f4eee0', accent: '#c61f2a', gold: '#c9a227', t: 1, seed: 3 };
  assert.ok(Object.keys(TRANSITIONS).length >= 12);
  for (const [name, tr] of Object.entries(TRANSITIONS)) {
    assert.ok(tr.dur > 0 && tr.sfx?.type, name + ' has a length and a sound');
    const draw = e => { const cv = createCanvas(W, H), x = cv.getContext('2d'); tr.draw(x, A, B, e, W, H, o); return Buffer.from(x.getImageData(0, 0, W, H).data); };
    assert.ok(draw(0.3).equals(draw(0.3)), name + ' is deterministic');
    const end = draw(0.999); let blue = 0;
    for (let i = 0; i < end.length; i += 4) if (end[i + 2] > 150 && end[i] < 100) blue++;
    assert.ok(blue > W * H * 0.8, name + ' ends on the new picture');
  }
});

test('effects: sounds are added on transitions and freezes, never on top of the story\'s own', async () => {
  const { autoSfx } = await import('../lib/stage.mjs');
  const scenes = [{ start: 0 }, { start: 2, trans: 'burn' }, { start: 4, trans: 'page' }, { start: 6, trans: 'cut' }, { start: 8 }];
  const own = [{ t: 4.1, type: 'paper' }];
  const add = autoSfx({ freezes: [{ t: 9, dur: 1 }] }, scenes, own, { fold: { type: 'fold', gain: 0.4 } }, 'fold');
  assert.deepEqual(add.map(x => x.type), ['fire', 'fold', 'scratch'], 'burn → fire, page skipped (story has one), cut → none, default fold → fold, freeze → scratch');
  assert.equal(autoSfx({ autoSfx: false }, scenes, []).length, 0);
});

test('effects: every sound effect the styles and transitions use is synthesised', async () => {
  const { TRANSITIONS } = await import('../lib/transitions.mjs');
  const ink = await import('../styles/inkblot/index.mjs'), ott = await import('../styles/ottoman/index.mjs'), ovx = await import('../styles/ottomanvox/index.mjs');
  const kinds = new Set(['scratch', ...Object.values(TRANSITIONS).map(t => t.sfx.type), ...Object.values(ink.TRANS_SFX).map(t => t.type), ...Object.values(ott.TRANS_SFX).map(t => t.type), ...Object.values(ovx.TRANS_SFX).map(t => t.type), 'marker', 'tape', 'swish', 'pin', 'counter', 'scan',
    ...'boom hit slam reverse ding buzzer sparkle zoom shutter glitch static rip page fire drip bubble clack door knock footsteps glass rumble crowd applause cannon sword hooves strum zil'.split(' ')]);
  const r = spawnSync('python3', ['-I', '-c', `
import sys; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..', 'lib'))})
import audio, numpy as np
for k in sys.argv[1].split(','):
    s = audio.sfx_signal(k)
    assert len(s) > 100 and np.abs(s).max() > 0.01 and not np.isnan(s).any(), k
print('ok')
`, [...kinds].join(',')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('effects: a freeze frame holds the painting; the FX reels load', async () => {
  for (const d of ['fx-inkblot', 'fx-ottoman']) {
    const p = await loadProject(path.join(HERE, '..', 'demo', d));
    assert.ok(checkStory(p.meta, p.story.scenes, p.words).length === 0, d + ' story is valid');
    p.meta.finish = { grain: 0, flicker: 0 }; // film grain keeps running during a freeze, on purpose
    const fd = await makeFrameDrawer(p), f = p.meta.freezes[0];
    const top = t => Buffer.from(fd.frame(t).getContext('2d').getImageData(70, 268, 940, 500).data);
    assert.ok(top(f.t + 0.3).equals(top(f.t + 0.9)), d + ': the painting does not move during the freeze');
  }
});

test('skill trigger "edit this in 2D(OTTOMAN)" points at an existing style', () => {
  const root = path.join(HERE, '..', '..');
  const skill = fs.readFileSync(path.join(root, '.claude', 'skills', 'animated-short', 'SKILL.md'), 'utf8');
  const desc = skill.split('\n').find(l => l.startsWith('description:'));
  assert.ok(desc.includes('edit this in 2D(OTTOMAN)'), 'phrase is in the skill description');
  // "2D(OTTOMAN VOX)" → styles/ottomanvox (lower-cased, spaces and hyphens dropped)
  const styles = [...desc.matchAll(/edit this in 2D\(([\w -]+)\)/g)].map(m => m[1].toLowerCase().replace(/[\s-]+/g, ''));
  assert.ok(styles.includes('inkblot'), 'INKBLOT is a trigger too');
  assert.ok(styles.includes('ottomanvox'), 'OTTOMAN VOX is a trigger too');
  for (const style of styles) assert.ok(fs.existsSync(path.join(HERE, '..', 'styles', style, 'index.mjs')), 'styles/' + style + ' exists');
  const editThis = fs.readFileSync(path.join(root, '.claude', 'skills', 'edit-this', 'SKILL.md'), 'utf8');
  assert.match(editThis.split('\n').find(l => l.startsWith('description:')), /NOT for "edit this in 2D/);
});

// ---------- OTTOMAN VOX ----------
test('ottoman vox: renders a 1-second MP4 through a paper-slide transition with the vox score', { skip: process.env.NODE_TEST_QUICK === '1' }, async () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'animate-')), 'slice.mp4');
  await render(VOX, { out, build: path.join(path.dirname(out), 'build'), workers: 2, from: 4.8, to: 5.8, log: () => {} });
  const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height', '-of', 'csv=p=0', out], { encoding: 'utf8' }).stdout;
  assert.match(probe, /video,1080,1920/);
  assert.match(probe, /audio/);
});

test('ottoman vox: cutouts get a paper edge + shadow, halftone prints are deterministic, jitter moves on threes', async () => {
  const vox = await import('../styles/ottomanvox/vox.mjs');
  const draw = (o = {}) => { const c = createCanvas(300, 300), x = c.getContext('2d'); vox.cutout(x, 150, 150, { w: 120, h: 120, t: 1, seed: 4, ...o }, cc => { cc.fillStyle = '#c4371f'; cc.fillRect(-40, -40, 80, 80); }); return x.getImageData(0, 0, 300, 300).data; };
  const a = draw(), b = draw();
  assert.ok(Buffer.from(a).equals(Buffer.from(b)), 'same frame, same cutout');
  // the white edge: just outside the red square there is light paper, not empty
  const px = (d, x, y) => [d[(y * 300 + x) * 4], d[(y * 300 + x) * 4 + 1], d[(y * 300 + x) * 4 + 2], d[(y * 300 + x) * 4 + 3]];
  const edge = px(a, 150, 150 - 46);
  assert.ok(edge[3] > 200 && edge[0] > 220 && edge[2] > 200, 'paper edge around the cut: ' + edge);
  const shadow = px(a, 150 + 3, 150 + 51);
  assert.ok(shadow[3] > 10 && shadow[0] < 120, 'drop shadow under the cutout');
  assert.notDeepEqual(vox.jitter(1.0, 3), vox.jitter(1.2, 3), 'jitter changes over time');
  assert.deepEqual(vox.jitter(1.0, 3), vox.jitter(1.05, 3), 'jitter holds for a third of the frames (8 drawings a second)');
  const src = createCanvas(80, 80), sx = src.getContext('2d'); sx.fillStyle = '#806040'; sx.fillRect(0, 0, 80, 80);
  const h1 = Buffer.from(vox.halftone(src, { key: 't1' }).getContext('2d').getImageData(0, 0, 80, 80).data);
  const h2 = Buffer.from(vox.halftone(src, { key: 't2' }).getContext('2d').getImageData(0, 0, 80, 80).data);
  assert.ok(h1.equals(h2), 'halftone is deterministic');
});

test('ottoman vox: the map is real geography (Istanbul is east and south of Vienna; Leiden north-west)', async () => {
  const vox = await import('../styles/ottomanvox/vox.mjs');
  const pr = vox.projection(0, 0, 1000, 1180, [16, 47], 34);
  const [ix, iy] = pr([28.98, 41.01]), [vx, vy] = pr([16.37, 48.21]), [lx, ly] = pr([4.49, 52.16]);
  assert.ok(ix > vx && iy > vy, 'Istanbul is right of and below Vienna');
  assert.ok(lx < vx && ly < vy, 'Leiden is left of and above Vienna');
  const c = createCanvas(200, 236), x = c.getContext('2d');
  const back = vox.map(x, 0, 0, 200, 236, { center: [28, 41], span: 30, highlight: { Turkey: '#ff0000' }, style: 'vox' });
  const [tx, ty] = back([33, 39.5]), d = x.getImageData(Math.round(tx), Math.round(ty), 1, 1).data;
  assert.ok(d[0] > 200 && d[1] < 80, 'Turkey is filled with its highlight colour');
});

test('ottoman vox: the globe is a real orthographic Earth (facing point in the middle, far side hidden)', async () => {
  const vox = await import('../styles/ottomanvox/vox.mjs');
  const pr = vox.orthographic(500, 500, 400, 'Istanbul');
  const [cx, cy] = pr('Istanbul');
  assert.ok(Math.abs(cx - 500) < 0.01 && Math.abs(cy - 500) < 0.01, 'the rotate point is the centre of the disc');
  assert.ok(pr.z('Istanbul') > 0.99 && pr.z([28.98 + 180, -41.01]) < -0.99, 'the antipode is on the far side');
  const [vx, vy] = pr('Vienna'), [kx] = pr('Cairo');
  assert.ok(vx < cx && vy < cy && kx > vx, 'Vienna is up and left of Istanbul, Cairo right of Vienna');
  const c = createCanvas(300, 300), x = c.getContext('2d');
  const g = vox.globe(x, 150, 150, 120, { rotate: [35, 39], style: 'vox', highlight: { Turkey: '#ff0000' }, atmosphere: false, graticule: false });
  const [tx, ty] = g([35, 39]), d = x.getImageData(Math.round(tx), Math.round(ty), 1, 1).data;
  assert.ok(d[0] > 150 && d[1] < 90, 'Turkey is filled on the globe');
  for (const style of ['earth', 'atlas', 'piri', 'night']) { x.clearRect(0, 0, 300, 300); vox.globe(x, 150, 150, 120, { style, sun: [80, 0], routes: [{ from: 'London', to: 'Tokyo', k: 0.6 }], cities: [{ at: 'Istanbul', name: 'IST' }] }); }
});

test('ottoman vox: map places, regions, camera keyframes and country slabs', async () => {
  const vox = await import('../styles/ottomanvox/vox.mjs');
  for (const detail of ['110m', '50m']) {
    const names = new Set(vox.atlas(detail).map(c => c.name));
    for (const [key, list] of Object.entries(vox.REGIONS)) for (const n of list) assert.ok(names.has(n), `${key}: "${n}" is a country in the ${detail} atlas`);
  }
  assert.deepEqual(vox.projection(0, 0, 100, 100, 'Istanbul', 20)('Istanbul').map(Math.round), [50, 50], 'city names work as points');
  assert.throws(() => vox.projection(0, 0, 100, 100, 'Atlantis', 20), /unknown place/);
  const mid = vox.fly(0.5, [{ at: 0, rotate: [170, 0], span: 100 }, { at: 1, rotate: [-170, 0], span: 1 }], t => t);
  assert.ok(Math.abs(Math.abs(mid.rotate[0]) - 180) < 0.01, 'longitude takes the short way round the date line');
  assert.ok(Math.abs(mid.span - 10) < 0.01, 'span zooms on a log scale');
  const c = createCanvas(400, 400), x = c.getContext('2d');
  const box = vox.country(x, 'ottomanEmpire', 200, 200, 300, { label: 'ROUGHLY', detail: '110m' });
  assert.ok(box.w <= 300.5 && box.h <= 300.5 && Math.max(box.w, box.h) > 299, 'the slab fits its box');
  const px = x.getImageData(0, 0, 400, 400).data; let n = 0; for (let i = 3; i < px.length; i += 4) n += px[i] > 0;
  assert.ok(n > 20000, 'the slab is drawn');
  assert.throws(() => vox.country(x, 'Narnia', 200, 200, 300), /no country named/);
  for (const style of ['piri', 'vox', 'atlas', 'earth', 'night']) vox.map(x, 0, 0, 400, 400, { style, center: 'Vienna', span: 30, names: true, lift: 'austriaHungary', focus: 'Austria', spread: [{ names: 'ottomanEmpire', k: 0.5, from: 'Istanbul' }], compass: true, routes: [{ from: 'Istanbul', to: 'Venice', via: [[22.6, 36.1]], icon: 'ship' }] });
  for (const [name, r] of Object.entries(vox.ROUTES)) for (const p of r.pts) assert.doesNotThrow(() => vox.projection(0, 0, 10, 10, p, 10), `${name}: ${p} is a known place`);
  assert.throws(() => vox.map(x, 0, 0, 400, 400, { routes: [{ path: 'nowhere' }] }), /unknown route path/);
  x.clearRect(0, 0, 400, 400);
  const nm = vox.map(x, 0, 0, 400, 400, { style: 'vox', center: [35, 35], span: 40, graticule: false, values: { Turkey: 85, Egypt: 113, Greece: 10 }, scale: { from: '#ffffff', to: '#ff0000' }, legend: { y: 60, w: 200 },
    routes: [{ path: 'nile' }, { path: 'hajj', march: { n: 3 } }, { from: 'Istanbul', to: 'Aleppo', icon: 'caravan' }] });
  const [ex, ey] = nm([30.5, 26]), eg = x.getImageData(Math.round(ex), Math.round(ey), 1, 1).data;
  assert.ok(eg[0] > 230 && eg[1] < 40, 'the biggest value gets the "to" colour');
  const [gx, gy] = nm([22.2, 39.5]), gr = x.getImageData(Math.round(gx), Math.round(gy), 1, 1).data;
  assert.ok(gr[0] > 230 && gr[1] > 200, 'the smallest value gets the "from" colour');
  assert.equal(vox.mix('#000000', '#ffffff', 0.5), '#808080');
  x.clearRect(0, 0, 400, 400); vox.unfold(x, 50, 50, 300, 300, 0, c => { c.fillStyle = '#ff0000'; c.fillRect(50, 50, 300, 300); });
  assert.equal(x.getImageData(200, 200, 1, 1).data[3], 0, 'k = 0: the chart is still shut');
  vox.unfold(x, 50, 50, 300, 300, 1, c => { c.fillStyle = '#ff0000'; c.fillRect(50, 50, 300, 300); });
  const uf = x.getImageData(120, 200, 1, 1).data; assert.ok(uf[0] > 200 && uf[1] < 50, 'k = 1: it lies flat, showing what was drawn');
});

test('ottoman vox: the Earth reel loads and every scene draws', async () => {
  const p = await loadProject(path.join(HERE, '..', 'demo', 'vox-earth'));
  assert.deepEqual(checkStory(p.meta, p.story.scenes, p.words), []);
  const fd = await makeFrameDrawer(p);
  for (const sc of p.story.scenes) fd.frame(sc.start + 1.2);
});

test('ottoman vox: the device reel loads and every scene draws', async () => {
  const p = await loadProject(path.join(HERE, '..', 'demo', 'vox-ottoman'));
  assert.deepEqual(checkStory(p.meta, p.story.scenes, p.words), []);
  const fd = await makeFrameDrawer(p);
  for (const sc of p.story.scenes) fd.frame(sc.start + 1.2);
});
