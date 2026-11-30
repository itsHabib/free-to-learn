#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { DIAG_ARENA_LAYOUT, simulateTraceGate } from '../model.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const COURSE_DIR = join(HERE, '..');
const NATIVE_DIR = join(COURSE_DIR, 'native-lab');
const TRACE_SRC = join(NATIVE_DIR, 'trace_gate.c');
const TRACE_BIN = join(NATIVE_DIR, 'trace_gate');
const OUT_FILE = join(COURSE_DIR, 'bench', 'lldb-traces.json');
const PRESET_INPUTS = ['-4', '-1', '0', '8', '12', '64', '65'];

function parseDisassembly(lldbOut, fnName) {
  const lines = lldbOut.replace(/\r/g, '').split('\n');
  const marker = `\`${fnName}:`;
  const startIdx = lines.findIndex(line => line.includes(marker));
  if (startIdx < 0) {
    throw new Error(`Missing disassembly section for ${fnName}`);
  }
  const insns = [];
  for (let i = startIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\(lldb\)/.test(line) || line.includes('`:')) {
      break;
    }
    const m = line.match(/^\s*\S+\[(0x[0-9a-f]+)\]\s+<([+\-]\d+)>:\s+(0x[0-9a-f]+)\s+(.+?)\s*$/i);
    if (!m) {
      throw new Error(`Unparsed lldb disassembly line in ${fnName}: ${line}`);
    }
    const [, address, offset, word, text] = m;
    const space = text.search(/\s+/);
    const mnemonic = space >= 0 ? text.slice(0, space) : text;
    const ops = space >= 0 ? text.slice(space).trim() : '';
    insns.push({
      address,
      offset,
      word,
      mnemonic,
      ops,
      text: ops ? `${mnemonic} ${ops}` : mnemonic,
    });
  }
  if (insns.length !== 4) {
    throw new Error(`Expected 4 instructions in ${fnName}, got ${insns.length}`);
  }
  return insns;
}

function parseDwarfType(lldbOut) {
  const sizeMatch = lldbOut.match(/name = "diag_arena_t",\s*byte-size = (\d+)/);
  if (!sizeMatch) {
    throw new Error('Could not find diag_arena_t DWARF record in lldb output');
  }
  const byteSize = Number.parseInt(sizeMatch[1], 10);
  if (byteSize !== 32) {
    throw new Error(`Expected diag_arena_t byte-size = 32, got ${byteSize}`);
  }
  const structBlock = lldbOut.match(/struct\s*\{([\s\S]*?)\}/);
  if (!structBlock) {
    throw new Error('Could not parse diag_arena_t struct members from lldb output');
  }
  const members = structBlock[1]
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  return {
    typeName: 'diag_arena_t',
    byteSize,
    members,
    fields: DIAG_ARENA_LAYOUT.fields,
  };
}

function verifyParity(runs) {
  for (const run of runs) {
    const expected = simulateTraceGate(run.signed);
    if (run.unsigned !== expected.unsigned || run.wireLe !== expected.wireLe) {
      throw new Error(`Header encoding mismatch for ${run.signed}`);
    }
    for (const variant of ['buggy', 'fixed']) {
      const actualVar = run[variant];
      const expVar = expected[variant];
      if (actualVar.planned !== expVar.planned || actualVar.condTrue !== expVar.condTrue) {
        throw new Error(`Plan mismatch on ${variant}(${run.signed})`);
      }
      for (let i = 0; i < 5; i++) {
        const a = actualVar.steps[i];
        const e = expVar.steps[i];
        if (
          a.w0 !== e.w0 ||
          a.w8 !== e.w8 ||
          a.x0 !== e.x0 ||
          a.nzcvRaw !== e.nzcvRaw ||
          a.nzcv.N !== e.nzcv.N ||
          a.nzcv.Z !== e.nzcv.Z ||
          a.nzcv.C !== e.nzcv.C ||
          a.nzcv.V !== e.nzcv.V ||
          a.planned !== e.planned ||
          a.clampedFill !== e.clampedFill ||
          a.pastArena !== e.pastArena
        ) {
          throw new Error(`Register/NZCV mismatch on ${variant}(${run.signed}) step ${i}`);
        }
        if (a.bytes.length !== 32 || e.bytes.length !== 32 || a.bytes.some((b, idx) => b !== e.bytes[idx])) {
          throw new Error(`32-byte arena mismatch on ${variant}(${run.signed}) step ${i}`);
        }
      }
    }
  }
}

const tCompileStart = performance.now();
const needsBuild = !existsSync(TRACE_BIN) || statSync(TRACE_SRC).mtimeMs > statSync(TRACE_BIN).mtimeMs;
if (needsBuild) {
  execFileSync('make', ['-C', NATIVE_DIR, 'trace_gate'], { encoding: 'utf8' });
}
const compileMs = Math.round(performance.now() - tCompileStart);

const tCaptureStart = performance.now();

const lldbOut = execFileSync(
  'xcrun',
  [
    'lldb',
    '--no-lldbinit',
    '--batch',
    TRACE_BIN,
    '-o', 'disassemble --bytes --name buggy_trace_gate',
    '-o', 'disassemble --bytes --name fixed_trace_gate',
    '-o', 'image lookup -t diag_arena_t',
  ],
  { encoding: 'utf8' },
);

const disasmBuggy = parseDisassembly(lldbOut, 'buggy_trace_gate');
const disasmFixed = parseDisassembly(lldbOut, 'fixed_trace_gate');
const dwarf = parseDwarfType(lldbOut);

const hwJson = execFileSync(TRACE_BIN, ['--json', ...PRESET_INPUTS], { encoding: 'utf8' });
const hwData = JSON.parse(hwJson);

verifyParity(hwData.runs);

const captureMs = Math.round(performance.now() - tCaptureStart);
if (captureMs >= 10000) {
  throw new Error(`Trace capture hung (${captureMs}ms >= 10000ms)`);
}
if (captureMs >= 3000) {
  console.warn(`Warning: lldb + trace_gate capture took ${captureMs}ms (target < 3000ms)`);
}

const payload = {
  schemaVersion: 1,
  binary: 'native-lab/trace_gate',
  arch: 'arm64',
  compiler: 'xcrun clang -std=c11 -O1 -g',
  compileMs,
  captureMs,
  dwarf,
  disassembly: {
    buggy: disasmBuggy,
    fixed: disasmFixed,
  },
  runs: hwData.runs,
};

writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(
  `Recorded ${hwData.runs.length} arm64/lldb traces (${disasmBuggy.length}+${disasmFixed.length} instructions, DWARF sizeof=${dwarf.byteSize}) -> bench/lldb-traces.json in ${captureMs}ms (compile ${compileMs}ms)`,
);
