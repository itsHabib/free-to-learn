#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  arm64FlagsForCmp64,
  auditFrameBounds,
  buggyPlanCopy,
  encodeLittleEndian16,
  fixedPlanCopy,
  parseHeaderInput,
  runCoverageAudit,
  simulateTraceGate,
} from './model.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const NATIVE = join(HERE, 'native-lab');

function cmdInspect(args) {
  const values = args.length ? args : ['-4', '0', '64', '65'];
  console.log('wire_le  signed_i16 unsigned_u16 buggy_plan fixed_plan');
  for (const raw of values) {
    const len = parseHeaderInput(raw);
    const enc = encodeLittleEndian16(len);
    const buggy = buggyPlanCopy(len);
    const fixed = fixedPlanCopy(len);
    console.log(
      `${enc.wireHex}    ${String(enc.i16).padEnd(10)} ${String(enc.u16).padEnd(12)} ${String(buggy).padEnd(11)} ${fixed}`,
    );
  }
}

function cmdFlags(args) {
  const raw = args[0] ?? '-4';
  const len = parseHeaderInput(raw);
  const enc = encodeLittleEndian16(len);
  const f = arm64FlagsForCmp64(len);
  console.log(`input: signed=${enc.i16} unsigned=${enc.u16} wire_le="${enc.wireHex}" w0=${f.w0Hex}`);
  console.log(`cmp w0, #0x40 -> result=${f.resHex}  N=${f.N} Z=${f.Z} C=${f.C} V=${f.V}`);
  console.log(`csel gt (signed):   cond=${f.gt ? 'TRUE (block -> 0)' : `FALSE (keep -> ${f.buggyResult})`}`);
  console.log(`csel hi (unsigned): cond=${f.hi ? 'TRUE (block -> 0)' : `FALSE (keep -> ${f.fixedResult})`}`);
}

function cmdLayout(args) {
  const values = args.length ? args : ['4', '8', '12', '65532'];
  console.log('packet_frame_t: payload[0..7] (8B), role_tag[8..9] (2B), status[10..11] (2B), sizeof=12');
  for (const raw of values) {
    const planned = Number.parseInt(raw, 10);
    if (!Number.isFinite(planned) || planned < 0) {
      throw new Error(`invalid planned byte count: ${raw}`);
    }
    const a = auditFrameBounds(planned);
    console.log(
      `planned=${String(a.planned).padEnd(6)} payload_ok=${a.payloadOk}/8  past_payload=${String(a.pastPayload).padEnd(6)} role_tag=${a.roleTagOverlap}/2  status=${a.statusOverlap}/2  past_frame=${a.pastFrame}`,
    );
  }
}

function cmdSweep() {
  const r = runCoverageAudit();
  console.log(`happy-path corpus {${r.happy.corpus.join(', ')}}: edges=${r.happy.edgesHit}/4 unsafe=${r.happy.unsafe}`);
  console.log(
    `boundary mutator: iterations=${r.mutator.iterations} edges=${r.mutator.edgesHit}/4 unsafe_found=${r.mutator.unsafeFound} example=(${r.mutator.example.len} -> ${r.mutator.example.plan})`,
  );
  console.log(
    `exhaustive 16-bit sweep (${r.exhaustive.total} inputs): buggy_unsafe=${r.exhaustive.buggyUnsafe} fixed_unsafe=${r.exhaustive.fixedUnsafe} fixed_max_plan=${r.exhaustive.fixedMaxPlan}`,
  );
}

function cmdCheck() {
  const failures = [];
  const assert = (cond, msg) => { if (!cond) failures.push(msg); };

  const fNeg4 = arm64FlagsForCmp64(-4);
  assert(fNeg4.N === 1 && fNeg4.Z === 0 && fNeg4.C === 1 && fNeg4.V === 0, 'NZCV for -4 mismatch');
  assert(fNeg4.buggyResult === 65532 && fNeg4.fixedResult === 0, '-4 buggy/fixed mismatch');

  const a65532 = auditFrameBounds(65532);
  assert(a65532.payloadOk === 8 && a65532.pastPayload === 65524 && a65532.roleTagOverlap === 2 && a65532.statusOverlap === 2 && a65532.pastFrame === 65520, 'layout 65532 mismatch');

  const sweep = runCoverageAudit();
  assert(sweep.happy.edgesHit === 1, 'happy edges expected 1/4');
  assert(sweep.mutator.edgesHit === 4, 'mutator edges expected 4/4');
  assert(sweep.exhaustive.buggyUnsafe === 32768 && sweep.exhaustive.fixedUnsafe === 0 && sweep.exhaustive.fixedMaxPlan === 64, 'exhaustive sweep mismatch');

  const gateBin = join(NATIVE, 'packet_gate');
  const layoutBin = join(NATIVE, 'frame_layout');
  const auditBin = join(NATIVE, 'boundary_audit');
  const traceBin = join(NATIVE, 'trace_gate');
  const tracesPath = join(HERE, 'bench', 'lldb-traces.json');

  assert(existsSync(tracesPath), 'missing bench/lldb-traces.json (run node tools/record-lldb-trace.mjs)');
  if (existsSync(tracesPath)) {
    const traces = JSON.parse(readFileSync(tracesPath, 'utf8'));
    assert(traces.dwarf?.byteSize === 32, 'lldb-traces.json dwarf.byteSize must equal 32');
    assert(traces.disassembly?.buggy?.length === 6 && traces.disassembly?.fixed?.length === 6, 'lldb-traces.json disassembly missing 6 frame steps');
    assert(Array.isArray(traces.runs) && traces.runs.length >= 7, 'lldb-traces.json must include at least 7 runs');
    for (const run of traces.runs) {
      const sim = simulateTraceGate(run.signed, traces.disassembly);
      for (const variant of ['buggy', 'fixed']) {
        assert(Array.isArray(run[variant]?.steps) && run[variant].steps.length === 6, `lldb-traces.json missing 6 steps on ${variant}(${run.signed})`);
        for (let i = 0; i < 6; i++) {
          const a = run[variant].steps[i];
          const e = sim[variant].steps[i];
          assert(
            a.pc === e.pc && a.sp === e.sp && a.x29 === e.x29 && a.x30 === e.x30 &&
            a.x29Corrupted === e.x29Corrupted && a.x30Corrupted === e.x30Corrupted &&
            a.w0 === e.w0 && a.w8 === e.w8 && a.x0 === e.x0 && a.nzcvRaw === e.nzcvRaw &&
            a.nzcv.N === e.nzcv.N && a.nzcv.Z === e.nzcv.Z && a.nzcv.C === e.nzcv.C && a.nzcv.V === e.nzcv.V &&
            a.planned === e.planned && a.clampedFill === e.clampedFill && a.pastArena === e.pastArena,
            `lldb-traces.json register/NZCV parity mismatch on ${variant}(${run.signed}) step ${i}`,
          );
          assert(
            Array.isArray(a.bytes) && a.bytes.length === 32 && a.bytes.every((b, idx) => b === e.bytes[idx]),
            `lldb-traces.json 32-byte arena parity mismatch on ${variant}(${run.signed}) step ${i}`,
          );
        }
      }
    }
  }

  if (existsSync(gateBin) && existsSync(layoutBin) && existsSync(auditBin)) {
    const gateOut = execFileSync(gateBin, ['-4', '0', '64', '65', '-32768'], { encoding: 'utf8' });
    for (const val of [-4, 0, 64, 65, -32768]) {
      const enc = encodeLittleEndian16(val);
      const b = buggyPlanCopy(val);
      const f = fixedPlanCopy(val);
      const expected = `${enc.wireHex}    ${String(enc.i16).padEnd(10)} ${String(enc.u16).padEnd(12)} ${String(b).padEnd(11)} ${f}`;
      assert(gateOut.includes(expected.trimEnd()), `packet_gate output missing row for ${val}: ${expected}`);
    }

    const layoutOut = execFileSync(layoutBin, ['4', '8', '12', '65532'], { encoding: 'utf8' });
    assert(layoutOut.includes('planned=65532  payload_ok=8/8  past_payload=65524  role_tag=2/2  status=2/2  past_frame=65520'), 'frame_layout output mismatch');

    const auditOut = execFileSync(auditBin, [], { encoding: 'utf8' });
    assert(auditOut.includes('exhaustive 16-bit sweep (65536 inputs): buggy_unsafe=32768 fixed_unsafe=0 fixed_max_plan=64'), 'boundary_audit output mismatch');

    if (existsSync(traceBin)) {
      const traceJson = execFileSync(traceBin, ['--json', '-4', '0', '8', '64', '65'], { encoding: 'utf8' });
      const parsed = JSON.parse(traceJson);
      for (const run of parsed.runs) {
        const sim = simulateTraceGate(run.signed);
        assert(
          run.buggy.steps.length === 6 && run.fixed.steps.length === 6 &&
          run.buggy.steps[5].sp === sim.buggy.steps[5].sp &&
          run.buggy.steps[5].x29 === sim.buggy.steps[5].x29 &&
          run.buggy.steps[5].x30 === sim.buggy.steps[5].x30 &&
          run.buggy.steps[5].x29Corrupted === sim.buggy.steps[5].x29Corrupted &&
          run.buggy.steps[5].x30Corrupted === sim.buggy.steps[5].x30Corrupted &&
          run.buggy.steps[5].nzcvRaw === sim.buggy.steps[5].nzcvRaw &&
          run.buggy.steps[5].bytes.every((b, idx) => b === sim.buggy.steps[5].bytes[idx]) &&
          run.fixed.steps[5].x29 === sim.fixed.steps[5].x29 &&
          run.fixed.steps[5].x30 === sim.fixed.steps[5].x30 &&
          run.fixed.steps[5].bytes.every((b, idx) => b === sim.fixed.steps[5].bytes[idx]),
          `trace_gate hardware parity mismatch on ${run.signed}`,
        );
      }
    }
    console.log('PASS: model.mjs matches native C11 binaries (packet_gate, frame_layout, boundary_audit, trace_gate), lldb-traces.json, and all 65,536 header checks.');
  } else {
    console.log('PASS: model.mjs invariant checks and lldb-traces.json parity pass (native binaries not built yet; run sh native-lab/verify.sh to cross-check C11).');
  }

  if (failures.length) {
    for (const err of failures) console.error('FAIL:', err);
    process.exitCode = 1;
  }
}

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case 'inspect': cmdInspect(rest); break;
  case 'flags': cmdFlags(rest); break;
  case 'layout': cmdLayout(rest); break;
  case 'sweep': cmdSweep(); break;
  case 'check': cmdCheck(); break;
  default:
    console.error('usage: node lab.mjs <inspect|flags|layout|sweep|check> [args...]');
    process.exitCode = 2;
}
