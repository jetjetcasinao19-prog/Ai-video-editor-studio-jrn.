// Tests for code-animated shorts:  cd animate && npm test
// (add --quick-only: NODE_TEST_QUICK=1 skips the 1-second MP4 render)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadProject, makeFrameDrawer, checkStory, render, drawRange, sfxKinds, checkSfx } from '../lib/engine.mjs';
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

test('two channels: Ottoman shorts use The Origin of Things, INKBLOT shorts use MindTrace', async () => {
  for (const PROJ of PROJECTS) {
    const p = await loadProject(PROJ);
    assert.ok(p.meta.brandKit !== undefined, path.basename(PROJ) + ' names its brand kit');
    const want = p.meta.style === 'inkblot' ? { handle: '@MINDTRACEOFFICIAL-YT', kit: 'mindtrace' } : { handle: '@THEORIGINOFTHINGS-YT', kit: '' };
    assert.equal(p.meta.brandKit, want.kit, path.basename(PROJ) + ' brand kit');
    assert.equal(p.meta.brand.handle, want.handle, path.basename(PROJ) + ' handle');
    assert.ok(fs.existsSync(p.meta.brand.logo), path.basename(PROJ) + ' logo exists');
    const sc = p.story.scenes, loops = sc.length > 1 && sc.at(-1).title === sc[0].title; // the owner's loop ending (Dec 2026) replaces the outro card
    assert.ok(loops || (p.meta.outro && p.meta.outro.text), path.basename(PROJ) + ' ends on a loop or has an outro line');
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

test('ottoman vox: the device reel loads and every scene draws', async () => {
  const p = await loadProject(path.join(HERE, '..', 'demo', 'vox-ottoman'));
  assert.deepEqual(checkStory(p.meta, p.story.scenes, p.words), []);
  const fd = await makeFrameDrawer(p);
  for (const sc of p.story.scenes) fd.frame(sc.start + 1.2);
});

// ---------- OTTOMAN VOX hook: B-roll montage ----------
test('hook montage: shots become cuts on the spoken words, keeping the beat\'s title', async () => {
  const { expandShots } = await import('../lib/stage.mjs');
  const words = [{ w: 'This', start: 0, end: 0.4 }, { w: 'flower', start: 0.42, end: 0.7 }, { w: 'named', start: 1.0, end: 1.3 }];
  const d = () => {};
  const out = expandShots([{ start: 0, title: 'Tulips', source: 'X', shotTrans: 'flashcut', shots: [{ draw: d }, { at: 'flower', draw: d }, { at: 1.2, trans: 'slam', draw: d }] }, { start: 2, title: 'Next', trans: 'push', draw: d }], words);
  assert.deepEqual(out.map(s => [s.start, s.title, s.trans, s.source]), [[0, 'Tulips', undefined, 'X'], [0.34, 'Tulips', 'flashcut', 'X'], [1.2, 'Tulips', 'slam', 'X'], [2, 'Next', 'push', undefined]]);
  assert.throws(() => expandShots([{ start: 0, title: 'A', shots: [{ draw: d }, { at: 'zebra', draw: d }] }], words), /zebra/);
});

test('hook montage: the retention check asks OTTOMAN VOX for 3+ cuts in the first 3 s', () => {
  const words = [{ w: 'This', start: 0, end: 0.3 }, { w: 'glue.', start: 0.3, end: 0.8 }];
  const meta = { duration: 30, style: 'ottomanvox', hook: { text: 'This glue *FAILED*' } };
  assert.match(retentionCheck(meta, [{ start: 0, title: 'Glue' }, { start: 2.4, title: 'B' }], words).join(), /only 1 cut in the first 3 s/);
  assert.deepEqual(retentionCheck(meta, [{ start: 0, title: 'Glue' }, { start: 0.6, title: 'Glue' }, { start: 1.3, title: 'Glue' }, { start: 2.1, title: 'B' }, { start: 4, title: 'C' }], words), []);
  assert.deepEqual(retentionCheck({ ...meta, style: 'ottoman' }, [{ start: 0, title: 'Glue' }, { start: 2.4, title: 'B' }], words), [], 'other styles are not asked');
});

test('hook montage: Tulip Mania opens on 5+ quick B-roll cuts, each with a sound, plus the hook hit', async () => {
  const p = await loadProject(VOX);
  const hook = p.story.scenes.filter(s => s.start > 0 && s.start < 3);
  assert.ok(hook.length >= 5, 'cuts in the first 3 s: ' + hook.length);
  for (let i = 0; i < hook.length; i++) assert.ok((hook[i + 1]?.start ?? 3) - hook[i].start <= 1.3, 'no hook shot holds over 1.3 s');
  const { allSfx } = await import('../lib/engine.mjs');
  const sfx = allSfx(p);
  for (const c of hook) assert.ok(sfx.some(s => Math.abs(s.t - c.start) < 0.31), 'a sound on the cut at ' + c.start);
  assert.ok(sfx.some(s => s.type === 'hit' && s.auto), 'the hook ends on a hit');
  assert.deepEqual(retentionCheck(p.meta, p.story.scenes, p.words).filter(w => /first 3 s|hook shot/.test(w)), []);
});

test('hook montage: new fast cuts have sounds; B-roll devices are deterministic; the hook reel draws', async () => {
  const ovx = await import('../styles/ottomanvox/index.mjs'), broll = await import('../styles/ottomanvox/broll.mjs');
  for (const k of ['slam', 'flashcut', 'stack', 'leak', 'strobe', 'filmroll', 'whipup', 'seal']) {
    assert.ok(ovx.OWN_TRANSITIONS[k] && ovx.OWN_TRANSITIONS[k].dur <= 0.45, k + ' is a fast cut');
    assert.ok(ovx.TRANS_SFX[k], k + ' has a sound');
  }
  const pic = (c, w, h) => { c.fillStyle = '#c4371f'; c.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6); };
  const shot = f => { const c = createCanvas(300, 340), x = c.getContext('2d'); f(x); return Buffer.from(x.getImageData(0, 0, 300, 340).data); };
  for (const [name, f] of Object.entries({
    film: x => broll.film(x, 300, 340, 1.3, pic, { label: 'TEST' }),
    lens: x => { pic(x, 300, 340); broll.lens(x, 150, 170, 60, 2, pic, {}, 300, 340); },
    split: x => broll.split(x, 300, 340, 1, [{ draw: pic }, { draw: pic }]),
    scan: x => broll.scan(x, 300, 340, 0.5, pic),
    strip: x => broll.filmstrip(x, 300, 340, 0.8, [pic, pic]),
  })) {
    const a = shot(f), b = shot(f);
    assert.ok(a.equals(b), name + ' is deterministic');
    assert.ok(a.some((v, i) => i % 4 === 3 && v > 0), name + ' draws something');
  }
  assert.notDeepEqual(shot(x => broll.film(x, 300, 340, 1.0, pic)), shot(x => broll.film(x, 300, 340, 1.1, pic)), 'film weaves in the gate over time');
  const p = await loadProject(path.join(HERE, '..', 'demo', 'vox-hook'));
  assert.deepEqual(checkStory(p.meta, p.story.scenes, p.words), []);
  const fd = await makeFrameDrawer(p);
  for (const sc of p.story.scenes) { fd.frame(sc.start + 0.1); fd.frame(sc.start + 0.9); }
});

test('hook montage: older OTTOMAN VOX stories get automatic B-roll cuts on their words; hand-made ones are left alone', async () => {
  const { prepare } = await import('../styles/ottomanvox/index.mjs');
  const d = () => {};
  const words = 'What if I told you Cleopatra lived closer to the Moon'.split(' ').map((w, i) => ({ w, start: +(i * 0.3).toFixed(2), end: +(i * 0.3 + 0.28).toFixed(2) }));
  const meta = { style: 'ottomanvox', duration: 20, hook: { text: 'Cleopatra vs *THE MOON*' } };
  const out = prepare([{ start: 0, title: 'Cleopatra', draw: d }, { start: 2.45, title: 'Moon', trans: 'whip', draw: d }], words, meta);
  const hook = out.filter(s => s.start > 0 && s.start <= 3);
  assert.ok(hook.length >= 4, 'cuts in the first 3 s: ' + hook.length);
  assert.ok(out.filter(s => s.auto).every(s => s.origin === 0 && s.title === 'Cleopatra' && s.treat && s.trans), 'auto cuts keep the scene, its clock and get a B-roll look + a fast cut');
  assert.ok(out.filter(s => s.auto).every(s => words.some(w => Math.abs(w.start - 0.08 - s.start) < 0.001)), 'cut on spoken words');
  const p = await loadProject(VOX);
  assert.ok(!p.story.scenes.some(s => s.auto), 'Tulip Mania keeps its hand-made montage');
  assert.equal(prepare([{ start: 0, draw: d }], words, { ...meta, hookMontage: false }).length, 1, 'meta.hookMontage = false turns it off');
});

test('2.5D world: projection, every set builds and renders lit (not blank), a character billboard is drawn, cinema layout', async () => {
  const w3 = await import('../styles/ottomanvox/world3d.mjs');
  const { SETS } = await import('../styles/ottomanvox/sets3d.mjs');
  const kit = await import('../styles/ottoman/kit.mjs');
  // a point straight ahead of the camera lands in the middle of the frame; nearer = bigger depth order
  const cam = { pos: [0, 1.5, 5], target: [0, 1.5, 0], fov: 40 };
  const W = 270, H = 480;
  const c = createCanvas(W, H), x = c.getContext('2d');
  const empty = w3.createWorld({ seed: 1 });
  const view = w3.renderWorld(x, W, H, empty, cam, { dof: 0, t: 0 });
  const [px, py] = view.project([0, 1.5, 0]);
  assert.ok(Math.abs(px - W / 2) < 1 && Math.abs(py - H / 2) < 1, 'centre projects to the middle: ' + px + ',' + py);
  assert.ok(view.project([0.5, 1.5, 0])[0] > W / 2, '+x is to the right');
  assert.ok(view.project([0, 2.5, 0])[1] < H / 2, '+y is up');
  for (const m of ['push', 'pull', 'orbit', 'crane', 'drop', 'track', 'reveal', 'zoom', 'drift', 'static']) {
    const a = w3.move(m, { target: [0, 1, 0], dist: 4 }, 0, 3), b = w3.move(m, { target: [0, 1, 0], dist: 4 }, 0.9, 3);
    assert.ok(a.pos.every(Number.isFinite) && b.pos.every(Number.isFinite), m + ' gives a camera');
  }
  for (const [name, set] of Object.entries(SETS)) {
    const world = w3.createWorld({ seed: 3, light: set.light || 'golden' });
    const S0 = { t: 0, local: 0 };
    const r = set.build(world, {}, S0) || {};
    world.actor(world.spots?.center || [0, 0, 0], g => kit.figure(g, 0, 0, {}), { h: 1.7 });
    const camS = w3.move('push', r.cam || { target: [0, 1, 0], dist: 5 }, 0.5, 3);
    const cv = createCanvas(W, H), g = cv.getContext('2d');
    w3.renderWorld(g, W, H, world, camS, { dof: 0.4, t: 0.5, rays: r.rays, dust: r.dust, sun: r.sun, stars: r.stars });
    const d = g.getImageData(0, 0, W, H).data;
    let sum = 0, min = 255, max = 0;
    for (let i = 0; i < d.length; i += 16) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; sum += v; min = Math.min(min, v); max = Math.max(max, v); }
    assert.ok(max - min > 40, name + ' has contrast (not blank): ' + (max - min).toFixed(0));
    assert.ok(sum / (d.length / 16) > 8, name + ' is lit');
  }
  const cin = await import('../styles/ottomanvox/cinema.mjs');
  assert.deepEqual(cin.CINEMA.paint, { x: 0, y: 0, w: 1080, h: 1920 }, 'cinema picture fills the frame');
  const p = await loadProject(path.join(HERE, '..', 'projects', 'laconic-vox'));
  assert.equal(p.meta.layout, 'cinema');
});

// ---------- CINEMA 2: acting rig, camera director, sets, weather, looks, transitions, sound ----------
test('cinema 2 acting rig: gestures land on their words, walks move, mouths make real shapes, every pose draws', async () => {
  const { perform, POSES, viseme } = await import('../styles/ottomanvox/actor.mjs');
  const kit = await import('../styles/ottoman/kit.mjs');
  const words = [{ w: 'If', start: 1.0, end: 1.2 }, { w: 'invade', start: 1.4, end: 1.9 }, { w: 'you', start: 2.2, end: 2.5 }];
  const S = u => ({ u, t: u, d: 4, words, at: w => (words.find(x => new RegExp('^' + w, 'i').test(x.w)) || { start: 0 }).start, blink: () => 0 });
  const spot = n => (typeof n === 'string' ? { center: [0, 0, 0], left: [-1, 0, 0] }[n] : n);
  const a = { who: {}, talk: true, perf: { pose: 'idle', gestures: [{ at: 'invade', pose: 'pointUp', hold: 0.8 }], walk: { to: 'center', from: 'left', at: 0, dur: 1 }, react: [{ at: 'If', kind: 'jump' }] } };
  const before = perform(S(1.3), a, spot, [1, 0, 0]), during = perform(S(1.75), a, spot, [1, 0, 0]);
  assert.ok(during.fig.armF[0] > before.fig.armF[0] + 1.5, 'the arm goes up on "invade"');
  assert.ok(perform(S(0.5), a, spot, [1, 0, 0]).pos[0] < -0.2 && perform(S(1.5), a, spot, [1, 0, 0]).pos[0] > -0.05, 'walks from left to centre');
  assert.ok(perform(S(1.2), a, spot, [1, 0, 0]).lift > 0.1, 'jumps on "If"');
  const m1 = viseme(words, 1.05), m2 = viseme(words, 1.45), m0 = viseme(words, 2.0);
  assert.ok(m1 && m1.open > 0.2 && m2 && (m2.wide > 0 || m2.round > 0), 'mouth shapes while speaking');
  assert.ok(!m0 || m0.open < 0.2, 'mouth (nearly) closed between words');
  const c = createCanvas(300, 420), g = c.getContext('2d');
  for (const [name, p] of Object.entries(POSES)) {
    for (const mood of ['angry', 'surprised', 'sad', 'smug', null]) {
      g.save(); g.translate(150, 400); kit.figure(g, 0, 0, { armF: p.armF, armB: p.armB, emotion: mood, mouth: { open: 0.6, wide: 0.5 }, kneel: p.kneel }); g.restore();
    }
    assert.ok(p.armF.every(Number.isFinite), name);
  }
  assert.ok(Object.keys(POSES).length >= 20, 'a full pose library');
});

test('cinema 2 camera director: every move gives a camera; the dolly zoom keeps the subject the same size', async () => {
  const w3 = await import('../styles/ottomanvox/world3d.mjs');
  const base = { target: [0, 1.4, 0], dist: 4, fov: 40 };
  for (const kind of ['whip', 'dollyzoom', 'snap', 'arc', 'parallax', 'fly', 'rise', 'handheld']) for (const u of [0, 1, 2.5]) {
    const cam = w3.move(kind, { ...base, to: [2, 1.4, -1], dutch: 0.1 }, u, 3);
    assert.ok(cam.pos.every(Number.isFinite) && cam.target.every(Number.isFinite) && Number.isFinite(cam.fov), kind + ' @' + u);
  }
  const path = w3.move('path', { keys: [{ u: 0, pos: [0, 2, 5], target: [0, 1, 0] }, { u: 1, pos: [3, 1.5, 3], target: [0, 1.4, 0], fov: 30 }] }, 3, 3);
  assert.ok(Math.abs(path.pos[0] - 3) < 0.2 && Math.abs(path.fov - 30) < 1, 'spline path ends on its last key');
  const size = cam => Math.tan(cam.fov * Math.PI / 360) * Math.hypot(...cam.pos.map((p, i) => p - cam.target[i]));
  const z0 = w3.move('dollyzoom', { ...base, shake: 0 }, 0, 3), z1 = w3.move('dollyzoom', { ...base, shake: 0 }, 3, 3);
  assert.ok(Math.abs(size(z0) - size(z1)) / size(z0) < 0.03 && z1.fov < z0.fov - 5, 'dolly out + zoom in');
  const wp = w3.move('whip', { ...base, to: [3, 1.4, 0], shake: 0 }, 3, 3);
  assert.ok(Math.abs(wp.target[0] - 3) < 0.05, 'the whip lands on its new subject');
});

test('cinema 2 world: weather, flares, looks, crowds and 3D B-roll render without breaking the picture', async () => {
  const w3 = await import('../styles/ottomanvox/world3d.mjs');
  const { SETS } = await import('../styles/ottomanvox/sets3d.mjs');
  const W = 180, H = 320, mean = g => { const d = g.getImageData(0, 0, W, H).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4); };
  const shot = (o = {}) => {
    const world = w3.createWorld({ light: 'dusk' }); const info = SETS.city.build(world, {}, { t: 1, u: 1 });
    world.lamp([0.4, 1.8, -1], '#ffb24a', { size: 0.6 });
    world.crowd({ n: 6, center: [0, -1], size: [2, 1], draw: () => {} });
    world.title3d('1453', [0, 0.5, -1], { size: 0.3 }); world.bars3d([-0.5, 0, 0], [1, 2, 3], { k: 1 }); world.route3d([[-1, 0], [0, 0.5], [1, 0]], { k: 0.6 }); world.smoke([0, 0, -2]);
    const c = createCanvas(W, H), g = c.getContext('2d');
    w3.renderWorld(g, W, H, world, w3.move('push', info.cam, 1, 3), { t: 1, dof: 0.3, ...o });
    return { g, world };
  };
  const plain = mean(shot().g);
  assert.ok(plain > 20, 'the set renders');
  for (const kind of ['rain', 'snow', 'ash', 'embers', 'sparks', 'petals', 'leaves', 'fireflies']) assert.ok(Number.isFinite(mean(shot({ weather: kind }).g)), kind);
  const lit = shot({ flare: 1.5 });
  assert.ok(mean(lit.g) > plain, 'a lens flare brightens the frame');
  assert.equal(lit.world.sprites.filter(s => s.crowd).length, 6, 'a crowd is a set of sprites');
  const px = g => g.getImageData(0, 0, W, H).data, base = px(shot().g);
  const diff = g => { const d = px(g); let s = 0; for (let i = 0; i < d.length; i += 4) s += Math.abs(d[i] - base[i]) + Math.abs(d[i + 1] - base[i + 1]) + Math.abs(d[i + 2] - base[i + 2]); return s / (d.length / 4); };
  for (const look of Object.keys(w3.LOOKS)) assert.ok(diff(shot({ look }).g) > 6, look + ' changes the picture');
  assert.ok(mean(shot({ flash: 1 }).g) > plain + 40, 'a flash lights the frame');
});

test('cinema 2 transitions: the eight new ones draw between two pictures, each with a sound', async () => {
  const ovx = await import('../styles/ottomanvox/index.mjs');
  const W = 270, H = 480, A = createCanvas(W, H), B = createCanvas(W, H);
  A.getContext('2d').fillStyle = '#c4371f'; A.getContext('2d').fillRect(0, 0, W, H); B.getContext('2d').fillStyle = '#20408f'; B.getContext('2d').fillRect(0, 0, W, H);
  for (const name of ['whippan', 'zoomthrough', 'archiris', 'cloudwipe', 'inkwash', 'smoke', 'curtain', 'flare']) {
    const tr = ovx.OWN_TRANSITIONS[name]; assert.ok(tr && ovx.TRANS_SFX[name], name);
    const px = e => { const c = createCanvas(W, H), g = c.getContext('2d'); tr.draw(g, A, B, e, W, H); const d = g.getImageData(0, 0, W, H).data; let r = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; b += d[i + 2]; } return [r, b]; };
    const [r0] = px(0.02), [, b1] = px(0.98);
    assert.ok(r0 > b1 * 0 && px(0.02)[0] > px(0.02)[1], name + ' starts on the old shot');
    assert.ok(px(0.98)[1] > px(0.98)[0], name + ' ends on the new shot');
  }
});

test('cinema 2 sound: new effects and every ambience bed are synthesised; scenes get the bed of their set; punched words', async () => {
  const r = spawnSync('python3', ['-I', '-c', `
import sys; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..', 'lib'))})
import audio, numpy as np
for k in 'airy gust cloth shimmer braam subdrop clash gasp cheer gulls birds crackle march drumroll horn drone'.split():
    s = audio.sfx_signal(k); assert len(s) > 100 and np.abs(s).max() > 0.01 and not np.isnan(s).any(), k
for a in audio.AMBIENCES:
    s = audio.amb_signal(a, audio.SR * 3); assert np.isfinite(s).all() and 0.05 < np.sqrt(np.mean(s ** 2)) < 0.2, a
print(','.join(audio.AMBIENCES))
`], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const beds = new Set(r.stdout.trim().split(','));
  const { SETS } = await import('../styles/ottomanvox/sets3d.mjs');
  for (const [name, set] of Object.entries(SETS)) assert.ok(beds.has(set.amb), name + ' has an ambience bed: ' + set.amb);
  const p = await loadProject(path.join(HERE, '..', 'projects', 'laconic-cinema2'));
  const amb = p.style.ambience(p);
  assert.ok(amb.length >= 5 && amb.every(a => beds.has(a.type) && a.to > a.from), 'ambience beds follow the sets');
  assert.ok(amb.some(a => a.type === 'battle') && amb.some(a => a.type === 'palace'), 'the battle and the palace sound like themselves');
  assert.deepEqual(p.style.ambience({ ...p, meta: { ...p.meta, ambience: false } }), [], 'meta.ambience = false turns it off');
  const punches = p.style.punchTimes(p.meta, p.words);
  assert.ok(punches.includes(20.98) && punches.includes(26.18) && !punches.includes(24.54 + 100), 'punched words resolve to their times');
  const bare = p.style.autoSfx(p, []), busy = p.style.autoSfx(p, [{ t: 20.98, type: 'boom' }]);
  assert.ok(punches.every(t => bare.some(s => s.type === 'hit' && s.t === t)), 'every punched word gets a hit');
  assert.ok(!busy.some(s => s.type === 'hit' && s.t === 20.98), '…unless the story already has a sound there');
});

test('cinema 2: the reel of every tool loads and every scene draws', async () => {
  const p = await loadProject(path.join(HERE, '..', 'demo', 'cinema-kit'));
  assert.deepEqual(checkStory(p.meta, p.story.scenes, p.words), []);
  const fd = await makeFrameDrawer(p);
  for (const sc of p.story.scenes) fd.frame(sc.start + 1.3);
});

test('render workers let the event loop turn after every frame, so canvas pixel buffers are freed', async () => {
  // @napi-rs/canvas frees getImageData buffers only on a new event-loop turn; a
  // worker whose encoder never pushes back used to pile up 10–25 MB a frame.
  const W = 16, H = 8, c = createCanvas(W, H), drawn = [], sizes = [];
  const fd = { ctx: c.getContext('2d'), frame: t => { drawn.push(t); fd.ctx.fillStyle = '#c84'; fd.ctx.fillRect(0, 0, W, H); } };
  let turns = 0, stop = false;
  const tick = () => { turns++; if (!stop) setImmediate(tick); };
  setImmediate(tick);
  const seen = [];
  await drawRange(fd, { width: W, height: H, fps: 30 }, 30, 50, async buf => { sizes.push(buf.length); }, n => seen.push(n));
  stop = true;
  assert.equal(drawn.length, 20);
  assert.ok(Math.abs(drawn[0] - 1) < 1e-9 && Math.abs(drawn[19] - 49 / 30) < 1e-9, 'frames a..b-1 at f / fps');
  assert.ok(sizes.every(n => n === W * H * 4), 'each frame hands over its full RGBA pixels');
  assert.deepEqual(seen, Array.from({ length: 20 }, (_, i) => i + 1));
  assert.ok(turns >= 19, `the event loop turned only ${turns} times in 20 frames`);
});

test('cinema speed: a fast camera move smears one render of the world; crowds and filters stay cheap', async () => {
  const w3 = await import('../styles/ottomanvox/world3d.mjs');
  const { SETS } = await import('../styles/ottomanvox/sets3d.mjs');
  // fitAffine recovers a known 2D transform (canvas order a, b, c, d, e, f)
  const T = [1.08, 0.04, -0.03, 0.95, 14, -9], P = [[0, 0], [200, 0], [0, 300], [200, 300], [90, 40]];
  w3.fitAffine(P, P.map(([x, y]) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]])).forEach((v, i) => assert.ok(Math.abs(v - T[i]) < 1e-6, 'affine ' + i));
  // projector lands points exactly where renderWorld draws them
  const world = w3.createWorld({ light: 'dusk' }), info = SETS.street.build(world, {}, { t: 0, u: 0 });
  const cam = w3.move('arc', { ...info.cam, dutch: 0.1 }, 1, 3), view = w3.renderWorld(createCanvas(90, 160).getContext('2d'), 90, 160, world, cam, { dof: 0 }), pr = w3.projector(cam, 90, 160);
  for (const p of [cam.target, [0.5, 1, -1], [-1, 0.2, 0]]) { const a = view.project(p), b = pr(p); assert.ok(a && b && Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6, 'projector ' + p); }
  // the reel's operating theater: a crane move over a 22-strong audience. It used to draw the
  // world 5 times with full-frame filters per figure (17 s a frame); now one smeared render.
  const project = await loadProject(path.join(HERE, '..', 'demo', 'cinema-kit')), views = [];
  project.story.scenes.forEach(sc => { const d = sc.draw; sc.draw = (ctx, u, S) => { const shot = S.d3.shot; S.d3.shot = (c2, o) => { const v = shot(c2, o); views.push(v); return v; }; return d(ctx, u, S); }; });
  const fd = await makeFrameDrawer(project), t0 = performance.now();
  fd.frame(37.7); fd.ctx.getImageData(0, 0, 1, 1);
  const ms = performance.now() - t0, v = views.at(-1);
  assert.ok(v && v.blurred > 1 && v.smeared, 'the fast move is motion-blurred from a single render');
  assert.ok(ms < 8000, `the crowd frame took ${ms.toFixed(0)} ms`);
});

test('soundtrack speed: the voice ducking averages match np.convolve and take a fraction of a second on a long track', () => {
  // The ambience duck averaged over a 0.25 s window with np.convolve: minutes on a 70 s track.
  const r = spawnSync('python3', ['-I', '-c', `
import sys, time; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..', 'lib'))})
import audio, numpy as np
rng = np.random.default_rng(5)
for n, w in ((1000, 1), (1000, 7), (1000, 8), (4410, 441), (300, 300), (50, 80)):
    x = rng.standard_normal(n)
    assert np.abs(audio.boxavg(x, w) - np.convolve(x, np.ones(w) / w, mode='same')).max() < 1e-9, (n, w)
x = rng.standard_normal(int(70 * audio.SR)) ** 2
t = time.time(); y = audio.boxavg(x, int(0.25 * audio.SR)); dt = time.time() - t
assert len(y) == len(x) and np.isfinite(y).all() and dt < 3, dt
v = audio.polish_voice(rng.standard_normal(audio.SR * 2) * 0.1); assert np.isfinite(v).all() and len(v) == audio.SR * 2
print(round(dt, 3))
`], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('study tool: a video is cut into its shots, with its pacing, camera, colours and sound measured', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'study-'));
  const vid = path.join(tmp, 'three-shots.mp4');
  // three 1-second shots (red, a moving test card, blue) with a tone: cuts at 1.0 s and 2.0 s
  const mk = spawnSync('ffmpeg', ['-v', 'error', '-y',
    '-f', 'lavfi', '-i', 'color=c=0xc4371f:s=180x320:d=1:r=30', '-f', 'lavfi', '-i', 'testsrc2=s=180x320:d=1:r=30', '-f', 'lavfi', '-i', 'color=c=0x20408f:s=180x320:d=1:r=30',
    '-f', 'lavfi', '-i', 'sine=f=440:d=3',
    '-filter_complex', '[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]', '-map', '[v]', '-map', '3:a', '-pix_fmt', 'yuv420p', '-shortest', vid]);
  assert.equal(mk.status, 0, String(mk.stderr));
  const out = path.join(tmp, 'rep');
  const r = spawnSync('python3', [path.join(HERE, '..', 'study', 'study.py'), 'video', vid, '--out', out, '--no-voice'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const rep = JSON.parse(fs.readFileSync(path.join(out, 'report.json'), 'utf8'));
  assert.equal(rep.cuts.length, 2, 'two cuts: ' + JSON.stringify(rep.cuts));
  assert.ok(Math.abs(rep.cuts[0] - 1) <= 0.2 && Math.abs(rep.cuts[1] - 2) <= 0.2, JSON.stringify(rep.cuts));
  assert.equal(rep.shots.length, 3);
  assert.equal(rep.shots[0].move, 'still', 'a flat colour does not move');
  assert.ok(rep.look.colors.some(c => c.hex.startsWith('#c') || c.hex.startsWith('#b')), 'the red is in the palette');
  assert.ok(rep.audio.lufs < -5 && rep.audio.lufs > -40, 'loudness measured');
  for (const f of ['report.md', 'sheet.png', 'strip.png']) assert.ok(fs.existsSync(path.join(out, f)), f);
  fs.rmSync(tmp, { recursive: true, force: true });
});

// ---------- 2.5D STICKMAN CARTOON (styles/toon) ----------
test('toon: the skill trigger "edit this in 2.5D stickman cartoon" points at styles/toon, the default for The Origin of Things', () => {
  const root = path.join(HERE, '..', '..');
  const skill = fs.readFileSync(path.join(root, '.claude', 'skills', 'animated-short', 'SKILL.md'), 'utf8');
  const desc = skill.split('\n').find(l => l.startsWith('description:'));
  assert.match(desc, /edit this in 2\.5D stickman cartoon/i);
  assert.match(skill, /"2\.5D stickman cartoon"[\s\S]{0,200}meta\.style: 'toon'/);
  assert.match(skill, /No style named →[\s\S]{0,140}2\.5D STICKMAN CARTOON for everything else/);
  assert.ok(fs.existsSync(path.join(HERE, '..', 'styles', 'toon', 'index.mjs')) && fs.existsSync(path.join(HERE, '..', 'styles', 'toon', 'STYLE.md')));
});

test('toon: every hat, hair style, outfit and emotion draws; old Ottoman casts still draw; the host wears the logo\'s red jacket', async () => {
  const { toon, WARDROBE, HOST, fromOttoman } = await import('../styles/toon/character.mjs');
  const W = 200, H = 380;
  const ink = o => { const c = createCanvas(W, H), g = c.getContext('2d'); g.fillStyle = '#7fb8e0'; g.fillRect(0, 0, W, H); toon(g, W / 2, H - 20, o); const d = g.getImageData(0, 0, W, H).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 120) n++; return n; };
  const base = ink({});
  assert.ok(base > 400, 'a figure is drawn in ink: ' + base);
  for (const hat of WARDROBE.hats) assert.ok(ink({ hat }) > base * 0.9, 'hat ' + hat);
  for (const hair of WARDROBE.hair) assert.ok(ink({ hair }) > 300, 'hair ' + hair);
  for (const outfit of WARDROBE.outfits) assert.ok(ink({ outfit }) > 300, 'outfit ' + outfit);
  for (const emotion of WARDROBE.emotions) assert.ok(ink({ emotion }) > 300, 'emotion ' + emotion);
  assert.ok(WARDROBE.hats.length >= 36 && WARDROBE.hair.length >= 13 && WARDROBE.outfits.length >= 13 && WARDROBE.emotions.length >= 16);
  assert.equal(HOST.outfit, 'jacket'); assert.equal(HOST.glasses, 'round'); assert.equal(HOST.hair, 'messy'); assert.match(HOST.coat, /^#[a-f]/i);
  const m = fromOttoman({ robe: '#c4371f', inner: '#eeeeee', sash: '#c9a227', hat: 'turban', skin: '#e0a070' });
  assert.equal(m.coat, '#c4371f'); assert.equal(m.shirt, '#eeeeee'); assert.equal(m.belt, '#c9a227');
  assert.ok(!m.skin, 'old Ottoman casts get the classic white head');
  assert.ok(ink({ robe: '#c4371f', hat: 'turban' }) > 300, 'an Ottoman cast entry draws as a toon');
});

test('toon: captions are one or two big words a beat, broken on pauses and punctuation', async () => {
  const { beatLines } = await import('../styles/toon/overlays.mjs');
  const W = (w, start, end) => ({ w, start, end });
  const words = [W('This', 0, 0.2), W('was', 0.26, 0.38), W('supposed', 0.4, 0.62), W('Hawthorne,', 2.64, 3.2), W('New', 3.34, 3.48), W('Jersey.', 3.5, 4.0), W('Tiny', 13.2, 13.4), W('bubbles.', 13.46, 13.9), W('Extraordinarily', 14, 14.8)];
  const lines = beatLines(words).map(l => l.map(w => w.w).join(' '));
  assert.deepEqual(lines, ['This was', 'supposed', 'Hawthorne,', 'New Jersey.', 'Tiny bubbles.', 'Extraordinarily']);
  assert.ok(beatLines(words).every(l => l.length <= 2));
});

test('toon: the toon render is bright cel colour with ink edges and a cartoon sky; the town skyline has no domes', async () => {
  const w3 = await import('../styles/ottomanvox/world3d.mjs');
  const { SETS } = await import('../styles/ottomanvox/sets3d.mjs');
  const W = 180, H = 320;
  const shoot = (o, opts) => { const world = w3.createWorld({ seed: 3, light: 'day' }), info = SETS.street.build(world, o, { t: 0, u: 0 }) || {}; const c = createCanvas(W, H), g = c.getContext('2d'); w3.renderWorld(g, W, H, world, w3.move('static', info.cam, 0, 3), { dof: 0, t: 0, ...opts }); return { d: g.getImageData(0, 0, W, H).data, faces: world.faces.length }; };
  const sat = d => { let s = 0; for (let i = 0; i < d.length; i += 4) s += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); return s / (d.length / 4); };
  const plain = shoot({}, {}), cel = shoot({ skyline: 'town' }, { toon: true });
  assert.ok(sat(cel.d) > sat(plain.d), 'the toon picture is more colourful: ' + sat(cel.d).toFixed(1) + ' vs ' + sat(plain.d).toFixed(1));
  let skyBlue = 0; for (let x = 0; x < W; x += 4) { const i = (4 * W + x) * 4; if (cel.d[i + 2] > cel.d[i] + 20) skyBlue++; }
  assert.ok(skyBlue > W / 8, 'a blue cartoon sky at the top');
  assert.ok(shoot({ skyline: 'none' }, {}).faces < shoot({ skyline: 'ottoman' }, {}).faces, 'skyline: none drops the Ottoman horizon');
  assert.ok(shoot({ skyline: 'town' }, {}).faces !== shoot({ skyline: 'ottoman' }, {}).faces, 'the town skyline is a different horizon');
});

test('toon: the cartoon transitions draw from the old shot to the new one, each with its own sound', async () => {
  const toon = await import('../styles/toon/index.mjs');
  const W = 270, H = 480, A = createCanvas(W, H), B = createCanvas(W, H);
  A.getContext('2d').fillStyle = '#c4371f'; A.getContext('2d').fillRect(0, 0, W, H); B.getContext('2d').fillStyle = '#20408f'; B.getContext('2d').fillRect(0, 0, W, H);
  for (const name of ['pop', 'boom', 'circle', 'smack', 'spin', 'scribble']) {
    const tr = toon.TOON_TRANSITIONS[name]; assert.ok(tr && tr.dur > 0 && toon.TRANS_SFX[name], name);
    const px = e => { const c = createCanvas(W, H), g = c.getContext('2d'); tr.draw(g, A, B, e, W, H); const d = g.getImageData(0, 0, W, H).data; let r = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; b += d[i + 2]; } return [r, b]; };
    assert.ok(px(0.02)[0] > px(0.02)[1], name + ' starts on the old shot');
    assert.ok(px(0.995)[1] > px(0.995)[0], name + ' ends on the new shot');
  }
  assert.equal(toon.DEFAULT_TRANS, 'pop');
});

test('toon: the bouncy score and the cartoon sound effects are synthesised', () => {
  const r = spawnSync('python3', ['-I', '-c', `
import sys; sys.path.insert(0, ${JSON.stringify(path.join(HERE, '..', 'lib'))})
import audio, numpy as np
for k in ('boing', 'slideup', 'slidedown', 'honk', 'squeak', 'zip', 'pop'):
    x = audio.sfx_signal(k); assert len(x) > 100 and np.abs(x).max() > 0.05 and np.isfinite(x).all(), k
for mood in ('intro', 'groove', 'sad', 'tense', 'drive', 'triumph', 'end'):
    l, r = audio.score_toon({'bpm': 118, 'root': 'F', 'sections': [{'from': 0, 'to': 3, 'mood': mood}]}, 3.0)
    assert len(l) == 3 * audio.SR and np.isfinite(l).all() and np.abs(l).max() > 0.01 and np.abs(r).max() > 0.01, mood
print('ok')
`], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('toon: every toon short is 30–59 s, opens on its hook, has no outro card and ends on its opening shot (a loop)', async () => {
  const toons = [];
  for (const dir of PROJECTS) { const src = fs.readFileSync(path.join(dir, 'story.mjs'), 'utf8'); if (/style:\s*'toon'/.test(src)) toons.push(dir); }
  assert.ok(toons.some(d => d.endsWith('bubble-wrap-toon')), 'the template exists');
  for (const dir of toons) {
    const p = await loadProject(dir), dur = p.meta.duration, n = p.words.length;
    assert.ok(dur >= 30 && dur < 60, path.basename(dir) + ' runs ' + dur + ' s');
    assert.ok(n >= 80 && n <= 150, path.basename(dir) + ' has ' + n + ' words');
    assert.ok(p.words[0].start < 1, 'the voice starts at once');
    assert.ok(p.meta.hook && p.meta.hook.text, 'a hook card');
    assert.ok(!p.meta.outro, 'no outro card: the video loops');
    const sc = p.story.scenes, last = sc[sc.length - 1];
    assert.equal(last.title, sc[0].title, path.basename(dir) + ': the last scene returns to the first');
  }
  // the template renders a still in the toon look (round logo badge top right, captions in the lower third)
  const fd = await makeFrameDrawer(await loadProject(path.join(HERE, '..', 'projects', 'bubble-wrap-toon')));
  fd.frame(16.5); const d = fd.ctx.getImageData(0, 0, 1080, 1920).data;
  let bright = 0; for (let i = 0; i < d.length; i += 64) if (d[i] + d[i + 1] + d[i + 2] > 600) bright++;
  assert.ok(bright > d.length / 64 * 0.05, 'a bright cartoon frame');
});

test('toon: the zoom rhythm snaps in or out on caption beats, lands every cut zoomed in, and can be turned off', async () => {
  const { zoomPlan } = await import('../styles/toon/zoom.mjs');
  const words = Array.from({ length: 20 }, (_, i) => ({ w: 'w' + i + (i % 3 === 2 ? '.' : ''), start: i * 0.4, end: i * 0.4 + 0.35 }));
  assert.equal(zoomPlan({ zoomBeat: false }, words, [3]), null, 'meta.zoomBeat = false turns it off');
  const z = zoomPlan({}, words, [3], 1080, 1920);
  assert.ok(z(0).z > 1.05 && z(3).z > 1.05, 'every shot lands zoomed in');
  assert.ok(z(0.5).z < 1.03, 'then settles');
  const zs = [0.5, 0.9, 1.3, 1.7, 2.1].map(t => z(t).z);
  assert.ok(new Set(zs.map(v => v.toFixed(2))).size >= 4, 'each beat is a new zoom: ' + zs.map(v => v.toFixed(3)));
  for (let t = 0; t < 8; t += 0.05) { const { z: v, cx } = z(t); assert.ok(v >= 0.99 && v < 1.35 && Math.abs(cx - 540) < 60, 'never wild at ' + t.toFixed(2)); }
  for (let t = 0.6; t < 2.8; t += 1 / 30) assert.ok(Math.abs(z(t + 1 / 30).z - z(t).z) < 0.1, 'no jump bigger than one snap inside a shot at ' + t.toFixed(2));
  const fd = await makeFrameDrawer(await loadProject(path.join(HERE, '..', 'projects', 'bubble-wrap-toon')));
  assert.equal(typeof fd.frame, 'function');
});

test('2.5D sprites: a jump squashes and stretches, and the eyes follow gaze keys (round 3)', async () => {
  const { drawActor, stateAt, UNITS } = await import('../blender/sprites.mjs');
  const xf = (t) => stateAt({ who: {}, face: 1, reacts: [[0.3, 'jump', 1]] }, t, []).xf;
  const crouch = xf(0.335), rise = xf(0.42), land = xf(0.92), after = xf(1.3);
  assert.ok(crouch.sy < 0.9 && crouch.sx > 1.08, 'it crouches wide before take-off');
  assert.ok(rise.sy > 1.06 && rise.sx < 0.96 && rise.lift > 20, 'it stretches tall on the way up');
  assert.ok(land.sy < 0.9 && land.sx > 1.08 && land.lift < 1e-6, 'it squashes flat when it lands');
  assert.ok(Math.abs(after.sy - 1) < 1e-9 && Math.abs(after.sx - 1) < 1e-9, 'then it settles back to its shape');
  const eyes = (g) => {
    const c = createCanvas(UNITS.w, UNITS.h), ctx = c.getContext('2d');
    drawActor(ctx, { who: {}, face: 1, gazes: [[0, g]] }, 0.5, [], 1);
    return ctx.getImageData(0, 0, UNITS.w, UNITS.h).data;
  };
  const a = eyes(0), b = eyes(1.5);
  let diff = 0; for (let i = 0; i < a.length; i += 4) diff += Math.abs(a[i] - b[i]) > 60;
  assert.ok(diff > 20, 'a gaze key moves the eyes');
  assert.equal(stateAt({ who: {}, gazes: [[0, 0], [1, 1.5]] }, 0.5, []).fig.gaze ?? 0, 0, 'before a key the eyes stay put');
  assert.ok(stateAt({ who: {}, gazes: [[0, 0], [1, 1.5]] }, 1.2, []).fig.gaze > 1.4, 'after a key they have moved');
});

test('sound effects: a name lib/audio.py cannot make is caught before rendering', () => {
  const kinds = sfxKinds();
  for (const k of ['boing', 'pop', 'whoosh', 'slideup', 'slidedown', 'taps1', 'rain', 'drone']) assert.ok(kinds.has(k), k);
  assert.deepEqual(checkSfx([{ t: 1, type: 'pop' }, { t: 2, type: 'boing' }]), []);
  const bad = checkSfx([{ t: 1, type: 'crash' }, { t: 2, type: 'crash' }, { t: 3, type: 'hammer' }]);
  assert.equal(bad.length, 2);
  assert.match(bad[0], /"crash"/);
  assert.match(bad[1], /"hammer"/);
});

test('2.5D sprites: the cartoon effects (sweat, steam, speed lines, Zs, shock, idea, hearts, anger) draw round the figure and fade out', async () => {
  const { drawActor, FX, UNITS } = await import('../blender/sprites.mjs');
  const ink = (kind, t) => {
    const c = createCanvas(UNITS.w, UNITS.h), ctx = c.getContext('2d');
    drawActor(ctx, { who: {}, face: 1, reacts: kind ? [[0, kind, 1]] : [] }, t, [], 1);
    const d = ctx.getImageData(0, 0, UNITS.w, UNITS.h).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 40;
    return n;
  };
  const bare = ink(null, 0.4);
  assert.deepEqual(Object.keys(FX).sort(), ['anger', 'hearts', 'idea', 'shock', 'speed', 'steam', 'sweat', 'zzz']);
  for (const k of Object.keys(FX)) {
    const t = k === 'zzz' ? 1.1 : k === 'shock' ? 0.2 : 0.4;
    assert.ok(ink(k, t) > bare + 150, `${k} draws something`);
    assert.ok(Math.abs(ink(k, FX[k] + 0.05) - ink(null, FX[k] + 0.05)) < 5, `${k} is gone once it is over`);
  }
});

test('ottoman vox FLOW: the last frame leads into the first, captions are short, hard cuts become dissolves', async () => {
  const project = await loadProject(VOX);
  project.meta.flow = { host: [1] };
  delete project.meta.outro;
  const fd = await makeFrameDrawer(project);
  const px = t => fd.frame(t).getContext('2d').getImageData(0, 0, 1080, 1920).data;
  const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 64) s += Math.abs(a[i] - b[i]); return s / (a.length / 64); };
  const first = Uint8ClampedArray.from(px(0));
  assert.ok(diff(first, px(project.meta.duration - 1 / 30)) < 12, 'the loop lands on frame 0');
  assert.ok(diff(px(9), px(9 + 1 / 30)) > 1, 'the picture moves from one frame to the next');
  const { createFlow } = await import('../styles/ottomanvox/flow.mjs');
  const flow = createFlow(project.meta, project.words, []);
  for (const line of flow.lines) assert.ok(line.length <= 2, 'one or two words a caption');
});

test('ottoman vox FLOW: the retention check asks for a fast voice and no long pauses', () => {
  const words = [{ w: 'This', start: 0, end: 0.4 }, { w: 'flower', start: 1.4, end: 2 }];
  const w = retentionCheck({ flow: true, duration: 4, style: 'ottomanvox' }, [{ start: 0, title: 'A' }], words).join(' | ');
  for (const re of [/flow: the voice says/, /flow: 1 pause /, /flow: 2\.0 s after the last word/]) assert.match(w, re);
});

