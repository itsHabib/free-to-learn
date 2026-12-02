#!/usr/bin/env node
// One course, two cumulative machines. The small VM in lessons 01-07 and the
// WebAssembly machine in lessons 08-13 keep their focused lab implementations;
// this entry point gives learners one command throughout the course.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const [verb] = args;

function run(script, forwarded = args) {
  const result = spawnSync(process.execPath, [join(root, script), ...forwarded], {
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 2;
}

function start(targetArg) {
  if (!targetArg) throw Error('Name a new folder: node lab.mjs start project');
  run('toy-lab.mjs', ['start', targetArg]);
  if (process.exitCode !== 0) return;

  const target = resolve(targetArg);
  const config = JSON.parse(readFileSync(join(root, 'course.json'), 'utf8'));
  for (const file of config.workFiles) {
    const destination = join(target, file);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, readFileSync(join(root, 'starter', file)), { flag: 'wx' });
  }
  const projectFile = join(target, 'PROJECT.json');
  const project = JSON.parse(readFileSync(projectFile, 'utf8'));
  project.acts = ['01-07', '08-13'];
  writeFileSync(projectFile, JSON.stringify(project, null, 2) + '\n');
  console.log(`Added the lesson 08-13 WebAssembly files. Keep solution.mjs: lesson 08 measures your own Act I debugger on Lob.`);
}

function wasmRequest() {
  if (['agree', 'wall', 'record', 'replay', 'tamper', 'diverge', 'decoder', 'ladder', 'investigate'].includes(verb)) return true;
  if (verb === 'check') return /^(?:0?[8-9]|1[0-3]|all)$/.test(args[2] ?? '');
  if (verb === 'question') return /^(?:0?[8-9]|1[0-3])/.test(args[1] ?? '');
  if (verb === 'predict') return /^(?:0?[8-9]|1[0-3])/.test(args[2] ?? '');
  return false;
}

function status() {
  console.log('Act I · JavaScript debugger');
  run('toy-lab.mjs');
  const toyStatus = process.exitCode;
  console.log('\nAct II · WebAssembly debugger');
  run('wasm-lab.mjs');
  if (toyStatus) process.exitCode = toyStatus;
}

try {
  if (!verb) {
    console.log('Usage: node lab.mjs start|start-for|check|status|export|question|predict ...');
    console.log('Lessons 08-13 also add: agree, wall, record, replay, tamper, diverge, decoder, ladder, investigate.');
  } else if (verb === 'start') {
    start(args[1]);
  } else if (verb === 'status') {
    status();
  } else {
    run(wasmRequest() ? 'wasm-lab.mjs' : 'toy-lab.mjs');
  }
} catch (error) {
  console.error(error.code === 'EEXIST' ? 'Destination exists: choose a new directory; existing work was preserved.' : error.message);
  process.exitCode = 2;
}
