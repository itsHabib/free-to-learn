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

function parseDisassembly(lldbOut, fnName, expectedCount = null) {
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
    const [, address, offset, word, rawText] = m;
    const text = rawText.replace(/\s*;.*$/, '').replace(/\s+/g, ' ').trim();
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
  if (expectedCount != null && insns.length !== expectedCount) {
    throw new Error(`Expected ${expectedCount} instructions in ${fnName}, got ${insns.length}`);
  }
  if (insns.length === 0) {
    throw new Error(`No instructions parsed in ${fnName}`);
  }
  return insns;
}

function extractFrameSteps(insns, cond) {
  const subSp = insns.find(i => i.mnemonic === 'sub' && /^sp,\s*sp,/.test(i.ops));
  const stpFp = insns.find(i => i.mnemonic === 'stp' && /^x29,\s*x30,/.test(i.ops));
  const addFp = insns.find(i => i.mnemonic === 'add' && /^x29,\s*sp,/.test(i.ops));
  const cmp = insns.find(i => i.mnemonic === 'cmp' && /^w0,\s*#0x40$/.test(i.ops));
  const csel = insns.find(i => i.mnemonic === 'csel' && new RegExp(`^w8,\\s*wzr,\\s*w0,\\s*${cond}$`).test(i.ops));
  const andInsn = insns.find(i => i.mnemonic === 'and' && /#0xffff$/.test(i.ops));
  const blSink = insns.find(i => i.mnemonic === 'bl');
  const ldpFp = insns.find(i => i.mnemonic === 'ldp' && /^x29,\s*x30,/.test(i.ops));
  const addSp = insns.find(i => i.mnemonic === 'add' && /^sp,\s*sp,/.test(i.ops));
  const ret = insns.find(i => i.mnemonic === 'ret');

  if (!subSp || !stpFp || !addFp || !cmp || !csel || !andInsn || !blSink || !ldpFp || !addSp || !ret) {
    throw new Error(`Missing expected arm64 frame instructions for cond=${cond}`);
  }

  return [
    {
      step: 0,
      stage: 'prologue',
      address: subSp.address,
      offset: `${subSp.offset}..${addFp.offset}`,
      word: subSp.word,
      mnemonic: subSp.mnemonic,
      ops: subSp.ops,
      text: `${subSp.text}; ${stpFp.text}; ${addFp.text}`,
    },
    {
      step: 1,
      stage: 'cmp',
      address: cmp.address,
      offset: cmp.offset,
      word: cmp.word,
      mnemonic: cmp.mnemonic,
      ops: cmp.ops,
      text: cmp.text,
    },
    {
      step: 2,
      stage: 'csel',
      address: csel.address,
      offset: csel.offset,
      word: csel.word,
      mnemonic: csel.mnemonic,
      ops: csel.ops,
      text: csel.text,
    },
    {
      step: 3,
      stage: 'and',
      address: andInsn.address,
      offset: andInsn.offset,
      word: andInsn.word,
      mnemonic: andInsn.mnemonic,
      ops: andInsn.ops,
      text: andInsn.text,
    },
    {
      step: 4,
      stage: 'memcpy',
      address: blSink.address,
      offset: blSink.offset,
      word: blSink.word,
      mnemonic: blSink.mnemonic,
      ops: blSink.ops,
      text: 'bl arena_memcpy_sink -> memcpy(dst, 0xaa, min(plan, 32))',
    },
    {
      step: 5,
      stage: 'epilogue',
      address: ldpFp.address,
      offset: `${ldpFp.offset}..${ret.offset}`,
      word: ldpFp.word,
      mnemonic: ldpFp.mnemonic,
      ops: ldpFp.ops,
      text: `${ldpFp.text}; ${addSp.text}; ${ret.text}`,
    },
  ];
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

function attachRecordedPcs(runs, disasm) {
  for (const run of runs) {
    for (const variant of ['buggy', 'fixed']) {
      const insns = disasm[variant];
      run[variant].steps.forEach((step, idx) => {
        step.pc = insns[idx].address;
      });
    }
  }
}

function verifyParity(runs, disasm) {
  for (const run of runs) {
    const expected = simulateTraceGate(run.signed, disasm);
    if (run.unsigned !== expected.unsigned || run.wireLe !== expected.wireLe) {
      throw new Error(`Header encoding mismatch for ${run.signed}`);
    }
    for (const variant of ['buggy', 'fixed']) {
      const actualVar = run[variant];
      const expVar = expected[variant];
      if (actualVar.planned !== expVar.planned || actualVar.condTrue !== expVar.condTrue) {
        throw new Error(`Plan mismatch on ${variant}(${run.signed})`);
      }
      if (actualVar.steps.length !== 6 || expVar.steps.length !== 6) {
        throw new Error(`Expected 6 steps on ${variant}(${run.signed})`);
      }
      for (let i = 0; i < 6; i++) {
        const a = actualVar.steps[i];
        const e = expVar.steps[i];
        if (
          a.pc !== e.pc ||
          a.sp !== e.sp ||
          a.x29 !== e.x29 ||
          a.x30 !== e.x30 ||
          a.x29Corrupted !== e.x29Corrupted ||
          a.x30Corrupted !== e.x30Corrupted ||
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
const lldbBin = execFileSync('xcrun', ['-f', 'lldb'], { encoding: 'utf8' }).trim();

const tCaptureStart = performance.now();

const lldbOut = execFileSync(
  lldbBin,
  [
    '--no-lldbinit',
    '--batch',
    TRACE_BIN,
    '-o', 'disassemble --bytes --name buggy_frame_step',
    '-o', 'disassemble --bytes --name fixed_frame_step',
    '-o', 'disassemble --bytes --name arena_memcpy_sink',
    '-o', 'disassemble --bytes --name buggy_trace_gate',
    '-o', 'disassemble --bytes --name fixed_trace_gate',
    '-o', 'image lookup -t diag_arena_t',
  ],
  { encoding: 'utf8' },
);

const rawFrameBuggy = parseDisassembly(lldbOut, 'buggy_frame_step');
const rawFrameFixed = parseDisassembly(lldbOut, 'fixed_frame_step');
const rawSink = parseDisassembly(lldbOut, 'arena_memcpy_sink');
if (!rawSink.some(i => i.mnemonic === 'bl')) {
  throw new Error('Expected arena_memcpy_sink to invoke memcpy via bl');
}
const disasmLeafBuggy = parseDisassembly(lldbOut, 'buggy_trace_gate', 4);
const disasmLeafFixed = parseDisassembly(lldbOut, 'fixed_trace_gate', 4);

const disasmBuggy = extractFrameSteps(rawFrameBuggy, 'gt');
const disasmFixed = extractFrameSteps(rawFrameFixed, 'hi');
const disasm = { buggy: disasmBuggy, fixed: disasmFixed };
const dwarf = parseDwarfType(lldbOut);

const hwJson = execFileSync(TRACE_BIN, ['--json', ...PRESET_INPUTS], { encoding: 'utf8' });
const hwData = JSON.parse(hwJson);

attachRecordedPcs(hwData.runs, disasm);
verifyParity(hwData.runs, disasm);

const captureMs = Math.round(performance.now() - tCaptureStart);
if (captureMs >= 10000) {
  throw new Error(`Trace capture hung (${captureMs}ms >= 10000ms)`);
}
if (captureMs >= 3000) {
  console.warn(`Warning: lldb + trace_gate capture took ${captureMs}ms (target < 3000ms)`);
}

const payload = {
  schemaVersion: 2,
  binary: 'native-lab/trace_gate',
  arch: 'arm64',
  compiler: 'xcrun clang -std=c11 -O1 -g',
  compileMs,
  captureMs,
  dwarf,
  disassembly: {
    buggy: disasmBuggy,
    fixed: disasmFixed,
    frameFull: {
      buggy: rawFrameBuggy,
      fixed: rawFrameFixed,
      sink: rawSink,
    },
    leaf: {
      buggy: disasmLeafBuggy,
      fixed: disasmLeafFixed,
    },
  },
  runs: hwData.runs,
};

writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(
  `Recorded ${hwData.runs.length} arm64/lldb 6-step frame traces (${disasmBuggy.length}+${disasmFixed.length} steps, ${rawFrameBuggy.length}+${rawFrameFixed.length}+${rawSink.length} frame insns, DWARF sizeof=${dwarf.byteSize}) -> bench/lldb-traces.json in ${captureMs}ms (compile ${compileMs}ms)`,
);
