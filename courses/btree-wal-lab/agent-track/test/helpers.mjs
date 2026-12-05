// Shared test helpers.
// IMPL selects the module under test. It may be a file (work/rung-01-slotted-page.mjs) or a
// folder holding files with the reference names (work). Relative paths resolve from the current
// directory. Without IMPL the reference is tested.
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REFERENCE_DIR = resolve(HERE, '..', 'src', 'reference');
export const TRAPS_DIR = resolve(HERE, '..', 'src', 'traps');

function implPath(file) {
  const raw = process.env.IMPL;
  if (!raw) return { label: 'reference', path: join(REFERENCE_DIR, file) };
  const abs = resolve(process.cwd(), raw);
  if (!existsSync(abs)) throw new Error(`IMPL=${raw} does not exist (resolved to ${abs})`);
  const path = statSync(abs).isDirectory() ? join(abs, file) : abs;
  return { label: `IMPL=${raw}`, path };
}

/** The module under test: reference by default, or the one named by IMPL. */
export async function loadImpl(file) {
  const { label, path } = implPath(file);
  return { label, mod: await import(pathToFileURL(path).href) };
}

/** The planted-bug module for this rung, always loaded so every run proves the tests have teeth. */
export async function loadTrap(file) {
  return import(pathToFileURL(join(TRAPS_DIR, file)).href);
}

/** Deterministic pseudo-random integers (mulberry32). Every random choice in the tests comes from here. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seeded shuffle of 1..n. */
export function shuffledKeys(n, seed) {
  const rand = seededRandom(seed);
  const keys = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  return keys;
}

/** Run a property check that must FAIL for the trap. Returns the failure message. */
export function expectCaught(check, trapModule, pattern) {
  let failure = null;
  try {
    check(trapModule);
  } catch (err) {
    failure = err;
  }
  assert.ok(failure, 'the trap passed a property it should break: this test has no teeth');
  assert.match(String(failure.message), pattern);
  return failure.message;
}
