// The implementation under test. Defaults to the reference.
// WASM_IMPL may name a module file, or a folder holding verifier.mjs and/or runtime.mjs.
// Your modules export Verifier (with validate), Memory and Instance, matching the
// reference constructors and methods. Anything you have not built yet falls back to
// the reference, so rung 1 works before runtime.mjs exists.
import { existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as verifier from '../src/reference/verifier.mjs';
import * as runtime from '../src/reference/runtime.mjs';

async function load(path) {
  if (!path) return {};
  const full = resolve(path);
  if (!statSync(full).isDirectory()) return import(pathToFileURL(full).href);
  const parts = ['verifier.mjs', 'runtime.mjs'].map((name) => join(full, name)).filter(existsSync);
  if (parts.length === 0) throw new Error(`WASM_IMPL folder ${full} has no verifier.mjs or runtime.mjs`);
  const modules = await Promise.all(parts.map((file) => import(pathToFileURL(file).href)));
  return Object.assign({}, ...modules);
}

const mine = await load(process.env.WASM_IMPL);
export const Verifier = mine.Verifier ?? verifier.Verifier;
export const Memory = mine.Memory ?? runtime.Memory;
export const Instance = mine.Instance ?? runtime.Instance;
