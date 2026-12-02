#!/usr/bin/env node
// Lessons 01-07 debug the small JSON machine. Lessons 08-13 debug a recorded
// WebAssembly game. Keep one documented command while preserving both tools.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export { runInvestigation } from './wasm-debug.mjs';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = dirname(fileURLToPath(import.meta.url));
  const first = process.argv[2] ?? '';
  const script = first.endsWith('.mjs') ? 'toy-debug.mjs' : 'wasm-debug.mjs';
  const result = spawnSync(process.execPath, [join(root, script), ...process.argv.slice(2)], {
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 2;
}
