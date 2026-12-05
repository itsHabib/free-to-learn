// Shared test plumbing for the agent track.
//
// Each rung's test file defines `checks`: an object of named functions that take an implementation
// module and throw when it breaks a rule. defineRungSuite turns them into three tests:
//   1. the reference passes every check (one subtest per check),
//   2. the trap module fails, and the named check meant to catch it is among the failures,
//   3. your own module passes every check, when AGENT_TRACK_IMPL names its directory.
// Random inputs come from mulberry32 with fixed seeds, so every run sees the same cases.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REFERENCE_DIR = path.join(HERE, '..', 'src', 'reference');
const TRAP_DIR = path.join(HERE, '..', 'src', 'traps');

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    bool: (p = 0.5) => next() < p,
    pick: (list) => list[Math.floor(next() * list.length)],
    u32: () => Math.floor(next() * 4294967296) >>> 0,
    i32: () => Math.floor(next() * 4294967296) | 0,
  };
}

export function runChecks(impl, checks) {
  const failures = [];
  for (const [name, check] of Object.entries(checks)) {
    try {
      check(impl);
    } catch (error) {
      failures.push({ check: name, message: String(error?.message ?? error).split('\n')[0] });
    }
  }
  return failures;
}

export function defineRungSuite({ rung, moduleFile, checks, trapCaughtBy }) {
  const referenceUrl = pathToFileURL(path.join(REFERENCE_DIR, moduleFile)).href;
  const trapUrl = pathToFileURL(path.join(TRAP_DIR, `rung-${rung}-llm-bug.mjs`)).href;

  test(`rung ${rung}: reference ${moduleFile} passes every check`, async (t) => {
    const impl = await import(referenceUrl);
    for (const [name, check] of Object.entries(checks)) await t.test(name, () => check(impl));
  });

  test(`rung ${rung}: trap rung-${rung}-llm-bug.mjs is caught by ${trapCaughtBy}`, async (t) => {
    const failures = runChecks(await import(trapUrl), checks);
    for (const f of failures) t.diagnostic(`caught by ${f.check}: ${f.message}`);
    assert.ok(failures.length > 0, 'the trap passed every check, so the suite is too weak');
    const names = failures.map((f) => f.check);
    assert.ok(names.includes(trapCaughtBy), `expected ${trapCaughtBy} among: ${names.join(', ')}`);
  });

  const learnerPath = learnerModulePath(moduleFile);
  test(`rung ${rung}: your ${moduleFile} passes every check`, { skip: learnerPath.skip }, async (t) => {
    const impl = await import(pathToFileURL(learnerPath.file).href);
    for (const [name, check] of Object.entries(checks)) await t.test(name, () => check(impl));
  });
}

function learnerModulePath(moduleFile) {
  const dir = process.env.AGENT_TRACK_IMPL;
  if (!dir) return { skip: 'set AGENT_TRACK_IMPL=/abs/path/to/your/dir to test your own code' };
  const file = path.resolve(dir, moduleFile);
  if (!existsSync(file)) return { skip: `no ${moduleFile} in ${dir} yet` };
  return { file, skip: false };
}

export function assertLanes(actual, expected, label) {
  for (let lane = 0; lane < expected.length; lane++) {
    if ((actual[lane] | 0) !== (expected[lane] | 0)) {
      assert.fail(`${label}: lane ${lane} is ${actual[lane]}, expected ${expected[lane]}`);
    }
  }
}
