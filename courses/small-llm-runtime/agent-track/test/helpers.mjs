// Test helpers: load the implementation under test and compare vectors.
// Set AGENT_TRACK_IMPL to a folder holding your own rung files to test your code.
import assert from 'node:assert/strict';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REFERENCE_DIR = resolve(HERE, '..', 'src', 'reference');
export const TRAPS_DIR = resolve(HERE, '..', 'src', 'traps');

/** Returns [label, module] pairs: always the reference, plus yours when AGENT_TRACK_IMPL is set. */
export async function implementations(file) {
  const ref = await import(pathToFileURL(join(REFERENCE_DIR, file)).href);
  const out = [['reference', ref]];
  const dir = process.env.AGENT_TRACK_IMPL;
  if (!dir) return out;
  const yours = await import(pathToFileURL(join(resolve(process.cwd(), dir), file)).href);
  out.push([`yours (${dir})`, yours]);
  return out;
}

export async function trap(file) {
  return import(pathToFileURL(join(TRAPS_DIR, file)).href);
}

export function assertClose(actual, expected, tol, message) {
  assert.equal(actual.length, expected.length, `${message}: length ${actual.length} vs ${expected.length}`);
  for (let i = 0; i < actual.length; i++) {
    const diff = Math.abs(actual[i] - expected[i]);
    if (!(diff <= tol)) {
      assert.fail(`${message}: index ${i} differs by ${diff} (got ${actual[i]}, want ${expected[i]})`);
    }
  }
}

/** Run an invariant check that must fail for the trap. Returns the failure message. */
export function expectCaught(check, impl, pattern) {
  let failure = null;
  try {
    check(impl);
  } catch (err) {
    failure = err;
  }
  assert.ok(failure, 'the trap passed an invariant it should break: the test has no teeth');
  assert.match(String(failure.message), pattern);
  return failure.message;
}
