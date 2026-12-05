// Shared test helpers.
// IMPL selects the module under test. It may be a file (my-work/rung-01-lwe.mjs) or a folder
// holding files with the reference names (my-work). Relative paths resolve from the current
// directory. Without IMPL the reference is tested.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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

/** Seeded bytes: sha256(label || counter). Every random choice in the tests comes from here. */
export function seedBytes(label, i = 0, length = 32) {
  return createHash('shake256', { outputLength: length }).update(`${label}:${i}`).digest();
}

/** Small seeded integer generator for test-only choices (indices, coefficients). */
export function seededInts(label, count, modulus) {
  const bytes = seedBytes(label, 0, count * 4);
  const out = new Array(count);
  for (let i = 0; i < count; i++) out[i] = bytes.readUInt32LE(i * 4) % modulus;
  return out;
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
