// Runs a lesson's cases on a copy of the learner's project, in a worker
// thread, one case after another. A case still running at its time
// limit is stopped and reported as stopped (a loop that never ends,
// such as a DNS compression pointer followed for ever); the worker is
// replaced and the remaining cases go on. A worker that runs out of
// memory is treated the same way.
import { Worker } from 'node:worker_threads';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { COURSE, config, CheckFailure, NOT_WRITTEN, makeLoader } from './common.mjs';

export const LESSONS = config.lessons.map((l) => l.id);
export const DEFAULT_LIMIT_MS = 10000;
const MEMORY_MB = 768;

export function lessonOf(n) {
  const l = config.lessons.find((x) => x.id === String(Number(n)));
  if (!l) throw new Error(`There is no lesson ${n}: choose 1 to ${LESSONS.length}.`);
  return l;
}

export const pad = (n) => String(Number(n)).padStart(2, '0');

export async function loadCases(n) {
  const file = join(COURSE, 'checks', `${pad(n)}.mjs`);
  if (!existsSync(file)) return null;
  const mod = await import(pathToFileURL(file).href);
  return mod.cases;
}

// The lesson section a case points back to.
export function sectionOf(id) {
  return config.checks[id] ?? null;
}

// ------------------------------------------------------- one case

// "peek/layers.mjs line 140" for the first stack line in the project.
function whereInWork(error, work) {
  const roots = [work, pathToFileURL(work).href];
  for (const line of String(error?.stack ?? '').split('\n')) {
    for (const root of roots) {
      const i = line.indexOf(root);
      if (i < 0) continue;
      const m = line.slice(i + root.length).match(/^\/?([^:]+):(\d+)/);
      if (m) return `${decodeURIComponent(m[1])} line ${m[2]}`;
    }
  }
  return null;
}

export async function runCase(work, c) {
  const ctx = makeLoader(work);
  try {
    const out = await c.run(ctx);
    if (out && typeof out === 'object' && out.blocked) {
      return { id: c.id, kind: 'blocked', note: out.blocked };
    }
    return { id: c.id, kind: 'pass', note: out ?? null };
  } catch (error) {
    if (error instanceof CheckFailure) {
      return { id: c.id, kind: 'fail', failure: error.fields };
    }
    const message = String(error?.message ?? error).split('\n')[0];
    const hole = NOT_WRITTEN.exec(message);
    if (hole) return { id: c.id, kind: 'not-written', name: hole[1], message };
    return { id: c.id, kind: 'error', message: `${error?.name ?? 'Error'}: ${message}`,
      where: whereInWork(error, work) };
  }
}

// ------------------------------------------------------- the guard

// Runs the listed cases of lesson n in a worker; resolves to results in
// the order of `ids`.
export function runGuarded(work, n, cases) {
  const results = new Map();
  let remaining = cases.map((c) => c.id);
  const limit = (id) => cases.find((c) => c.id === id)?.limitMs ?? DEFAULT_LIMIT_MS;
  return new Promise((resolve) => {
    const finish = () => resolve(cases.map((c) => results.get(c.id)));
    const spawn = () => {
      if (!remaining.length) return finish();
      const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
        workerData: { mode: 'check', work, lesson: n, ids: remaining },
        resourceLimits: { maxOldGenerationSizeMb: MEMORY_MB },
        stdout: true, stderr: true,
      });
      let current = null;
      let timer = null;
      let ended = false;
      const stop = (kind, message) => {
        if (ended) return;
        ended = true;
        clearTimeout(timer);
        if (current) {
          results.set(current, { id: current, kind, message, limitMs: limit(current) });
          remaining = remaining.filter((id) => id !== current);
        }
        worker.terminate().finally(spawn);
      };
      worker.on('message', (m) => {
        if (m.starting) {
          current = m.starting;
          clearTimeout(timer);
          timer = setTimeout(() => stop('stopped', null), limit(current));
        }
        if (m.result) {
          clearTimeout(timer);
          results.set(m.result.id, m.result);
          remaining = remaining.filter((id) => id !== m.result.id);
          current = null;
        }
        if (m.done) {
          ended = true;
          worker.terminate().finally(spawn);
        }
      });
      worker.on('error', (e) => {
        const memory = e?.code === 'ERR_WORKER_OUT_OF_MEMORY';
        stop(memory ? 'stopped' : 'error', memory ? 'ran out of memory' : e.message);
      });
      worker.on('exit', () => {
        if (!ended) stop('error', 'the check stopped early');
      });
    };
    spawn();
  });
}

// Runs a wall in a worker: resolves to { lines } or { error }.
export function wallGuarded(work, n, limitMs = 120000) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
      workerData: { mode: 'wall', work, lesson: n },
      resourceLimits: { maxOldGenerationSizeMb: MEMORY_MB },
    });
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ error: `stopped after ${limitMs / 1000} s: it did not finish` });
    }, limitMs);
    worker.on('message', (m) => {
      if (m.lines || m.error) {
        clearTimeout(timer);
        worker.terminate();
        resolve(m);
      }
    });
    worker.on('error', (e) => {
      clearTimeout(timer);
      resolve({ error: e.message });
    });
  });
}
