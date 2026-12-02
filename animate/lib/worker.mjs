// One render worker: draws frames [a, b) and encodes them to its own MP4 part.
import { parentPort, workerData } from 'node:worker_threads';
import { loadProject, makeFrameDrawer, encoder, drawRange } from './engine.mjs';

const { dir, a, b, file, crf } = workerData;
const project = await loadProject(dir);
const fd = await makeFrameDrawer(project);
const enc = encoder(file, project.meta, crf);
await drawRange(fd, project.meta, a, b, enc.write, n => parentPort.postMessage({ progress: n }));
await enc.close();
parentPort.postMessage({ done: true });
