// Runs cases (or a wall) for checks/run.mjs inside a worker thread, so
// the main thread can stop a case that never finishes.
import { parentPort, workerData } from 'node:worker_threads';
import { loadCases, runCase } from './run.mjs';
import { makeLoader } from './common.mjs';

async function checks({ work, lesson, ids }) {
  const cases = await loadCases(lesson);
  for (const id of ids) {
    parentPort.postMessage({ starting: id });
    const c = cases.find((x) => x.id === id);
    const result = await runCase(work, c);
    parentPort.postMessage({ result });
  }
  parentPort.postMessage({ done: true });
}

async function wall({ work, lesson }) {
  try {
    const { wall: measure } = await import('./obvious.mjs');
    const lines = await measure(lesson, makeLoader(work));
    parentPort.postMessage({ lines });
  } catch (error) {
    parentPort.postMessage({ error: String(error?.message ?? error) });
  }
}

if (workerData.mode === 'wall') await wall(workerData);
else await checks(workerData);
