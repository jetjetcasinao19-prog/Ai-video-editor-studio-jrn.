// Tests for the 2.5D STICKMAN CARTOON engine (origin3d):  node test/origin3d.test.mjs
// (rendering needs a browser; these check that every file parses, the tools run and every -o3d story is complete)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), O3 = path.join(HERE, '..', 'origin3d');

test('origin3d: every module parses', () => {
  for (const f of fs.readdirSync(O3).filter(f => f.endsWith('.js'))) { const r = spawnSync(process.execPath, ['--check', path.join(O3, f)], { encoding: 'utf8' }); assert.equal(r.status, 0, f + ': ' + r.stderr); }
  for (const f of fs.readdirSync(O3).filter(f => f.endsWith('.py'))) { const r = spawnSync('python3', ['-m', 'py_compile', path.join(O3, f)], { encoding: 'utf8' }); assert.equal(r.status, 0, f + ': ' + r.stderr); }
});
test('origin3d: the script doctor scores a script and checks the loop', () => {
  const f = path.join(fs.mkdtempSync('/tmp/o3d-'), 'script.txt');
  fs.writeFileSync(f, 'This glue was a failure. ' + 'Spencer Silver made a weak glue in 1968 and nobody wanted it. '.repeat(8) + 'But then Art Fry needed a bookmark. And that is why every sticky note started with');
  const r = spawnSync('python3', [path.join(O3, 'script.py'), 'doctor', f, '--topic', 'glue'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /script score: \d+\/100/); assert.match(r.stdout, /the last line leads into the first/);
});
test('origin3d: the hook builder gives five patterns', () => {
  const r = spawnSync('python3', [path.join(O3, 'script.py'), 'hooks', '--topic', 'Santa', '--twist', "wasn't made red by Coca-Cola", '--number', '1823'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.equal((r.stdout.match(/first shot:/g) || []).length, 5);
});
test('origin3d: every -o3d story has meta, sets and shots, a voice and word timings', async () => {
  const dirs = fs.readdirSync(path.join(HERE, '..', 'projects')).filter(d => d.endsWith('-o3d') && fs.existsSync(path.join(HERE, '..', 'projects', d, 'story.js')));
  for (const d of dirs) {
    const P = path.join(HERE, '..', 'projects', d), m = await import(pathToFileURL(path.join(P, 'story.js')).href);
    assert.ok(m.meta && m.meta.duration > 0 && m.meta.slug, d + ': meta'); assert.equal(typeof m.shots, 'function', d + ': shots'); assert.ok(m.sets && Object.keys(m.sets).length, d + ': sets');
    assert.ok(fs.existsSync(path.join(P, m.meta.voice)), d + ': voice'); const w = JSON.parse(fs.readFileSync(path.join(P, 'words.json'), 'utf8')).words;
    assert.ok(m.meta.duration >= w[w.length - 1].end, d + ': the video ends before the voice'); assert.ok(m.meta.duration <= 59.5, d + ': 60 s or longer');
  }
});
test('origin3d: the skill and the project rules point new stickman shorts at origin3d', () => {
  const root = path.join(HERE, '..', '..');
  assert.match(fs.readFileSync(path.join(root, '.claude', 'skills', 'animated-short', 'SKILL.md'), 'utf8'), /animate\/origin3d\/STYLE\.md/);
  assert.match(fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8'), /animate\/origin3d\/STYLE\.md/);
});
test('origin3d: real films load and draw a frame (outdoor town, room, crowds)', { timeout: 300000 }, async () => {
  // a still from finished shorts: catches engine errors that only show when a set is built in the browser
  const { execFileSync } = await import('node:child_process'), root = path.join(HERE, '..');
  for (const [p, t] of [['laconic-o3d', 8.6], ['black-friday-o3d', 12]]) {
    if (!fs.existsSync(path.join(root, 'projects', p, 'story.js'))) continue;
    const out = execFileSync('python3', ['origin3d/make.py', 'projects/' + p, '--stills', String(t), '--w', '270'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    assert.doesNotMatch(out, /did not load|Error/, p + ': ' + out.slice(-300));
    assert.ok(fs.readdirSync(path.join(root, 'projects', p, 'build', 'stills')).some(f => f === 'still-' + t.toFixed(2).padStart(6, '0') + '.jpg'), p + ': no still');
  }
});
