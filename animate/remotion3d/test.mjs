// Checks Remotion, three.js and React Three Fiber are installed, in step, and that the project bundles.
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const req = createRequire(import.meta.url); let bad = 0;
const v = n => JSON.parse(readFileSync(req.resolve(n + '/package.json'), 'utf8')).version;
const want = JSON.parse(readFileSync(new URL('./package.json', import.meta.url))).dependencies;
for (const [n, w] of Object.entries(want)) { const got = v(n); const ok = got === w; if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', n, got); }
if (v('@remotion/three') !== v('remotion')) { bad++; console.log('BAD  @remotion/three and remotion must be the same version'); }
const { bundle } = await import('@remotion/bundler');
const out = await bundle({ entryPoint: new URL('./src/index.ts', import.meta.url).pathname, publicDir: new URL('../origin3d/assets', import.meta.url).pathname });
console.log('ok   bundle', out.split('/').pop());
process.exit(bad ? 1 : 0);
