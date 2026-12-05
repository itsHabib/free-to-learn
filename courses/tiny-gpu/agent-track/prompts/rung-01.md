# Rung 1: a warp of 32 lanes in lockstep

**Goal.** Build a warp: 32 lanes, each with its own registers, running one instruction list together. Then add a shuffle, which lets each lane read a register from another lane, and use it to sum 32 numbers so every lane ends with the total.

## Architect prompt

Paste this to your agent before it writes any code.

```text
Create rung-01-warp.mjs in my implementation directory. Plain JavaScript ESM, Node 22,
only node: built-ins. Do not write code until you have restated the invariants below.

Data layout
- A warp has numRegs registers. Each register is an Int32Array of 32 lanes:
  warp.regs[r][lane].
- A mask is an unsigned 32-bit number. Bit `lane` set means the lane is active.

Exports (the tests import exactly these)
- createWarp(numRegs = 8) -> { numRegs, regs }
- writeLanes(warp, reg, values32), readLanes(warp, reg) -> Int32Array copy
- step(warp, instr, mask = 0xffffffff) -> warp     (one instruction, all lanes)
- run(warp, program, mask = 0xffffffff) -> warp    (step through a list)

Instructions
  { op:'MOV', dst, imm }   { op:'LANEID', dst }
  { op:'ADD', dst, a, b }  { op:'MUL', dst, a, b }
  { op:'SHFL_XOR', dst, src, laneMask }   lane i reads src from lane i ^ laneMask
  { op:'SHFL_DOWN', dst, src, delta }     lane i reads src from lane i + delta
  { op:'SHFL_UP', dst, src, delta }       lane i reads src from lane i - delta

Invariants
1. One step = every active lane reads its operands as they were BEFORE the step,
   then writes. This holds even when dst === src.
2. Inactive lanes never change.
3. ADD wraps with | 0, MUL uses Math.imul.
4. A shuffle whose source lane is outside 0..31 or inactive returns the reading
   lane's own src value.
5. Throw on an unknown op, a register outside r0..r(numRegs-1), a non-integer
   immediate, or a laneMask/delta outside 0..31.

Test contract: node --test courses/tiny-gpu/agent-track/test/rung-01.test.mjs
with AGENT_TRACK_IMPL set to my directory. Before coding, tell me how a shuffle
with dst === src stays correct.
```

## Trap to watch for

The agent writes the shuffle as one loop that reads `src[sourceLane]` and writes `dst[lane]` in the same pass. When `dst` and `src` are the same register, lane 0 overwrites its value before lane 1 reads it, so lane 1 gets its own value back. Real lanes read in parallel, so no lane ever sees a value written in the same step.

The bug hides well. `SHFL_DOWN` still passes, because lane i reads lane i + delta, which the loop has not reached yet. `SHFL_XOR` and `SHFL_UP` fail. A butterfly sum that uses a separate temporary register also passes. The test `shfl-xor-dst-equals-src` catches it. The trap module is `src/traps/rung-01-llm-bug.mjs`.

## Socratic audit gate

1. "Walk me through `SHFL_XOR r2, r2, 1` for lanes 0 and 1. What does lane 1 read, and when was it written?"
2. "Why does `SHFL_DOWN` in place pass even with the bug, and why does `SHFL_UP` fail?"
3. "If lane 5 is inactive and lane 4 shuffles from it, what does lane 4 get, and where is that rule in the code?"

## Verify

```sh
AGENT_TRACK_IMPL=/abs/path/to/your/dir node --test courses/tiny-gpu/agent-track/test/rung-01.test.mjs
```

The reference is `src/reference/rung-01-warp.mjs`.
