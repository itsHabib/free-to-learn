# Rung 5: hiding memory waits with many warps

**Goal.** A load from memory takes 20 cycles. Build a core that runs several warps and issues one instruction per cycle from whichever warp is ready, so other warps fill the wait. A scoreboard keeps every warp's results identical to running it alone.

## Architect prompt

```text
Create rung-05-scheduler.mjs in my implementation directory. ESM, Node 22, no
dependencies. Restate the invariants before writing code.

Instructions (registers are one Int32 per warp register)
  { op:'MOVI', dst, imm }  { op:'ADD'|'MUL', dst, a, b }  { op:'LD', dst, addr }
  LD reads memory[addr] from a read-only Int32Array shared by all warps.
  Default latency: MOVI 1, ADD 2, MUL 4, LD 20.

Exports (the tests import exactly these)
- LATENCY
- simulate(programs, { numRegs = 8, memory, policy = 'gto', latency = LATENCY })
    -> { cycles, idleCycles, trace: [{ cycle, warp, pc, op }], regs }
  programs: one instruction list per warp. regs: Int32Array per warp.

Invariants
1. At most one instruction issues per cycle. Each warp issues in its own order.
2. Issued at cycle t with latency L: operands are read at t; the result lands at
   the start of cycle t + L.
3. Scoreboard: one pending bit per register per warp, set at issue, cleared when
   the write lands. Do not issue if any SOURCE is pending (read after write) or
   if the DESTINATION is pending (write after write).
4. Final registers equal running each warp alone, one instruction at a time.
5. cycles = the cycle when the last write lands. idleCycles = cycles with no issue.
6. Policies: 'rr' starts looking at the warp after the last one that issued.
   'gto' (greedy then oldest) stays on the last warp while it can issue, else
   picks the lowest-numbered ready warp.
7. Throw on an unknown op or policy, a bad register or an address outside memory.

Test contract: node --test courses/tiny-gpu/agent-track/test/rung-05.test.mjs.
Before coding, tell me the issue cycle of each instruction in
LD r1,[0]; ADD r3,r1,r2 on one warp.
```

## Trap to watch for

The agent checks the scoreboard only for the destination register, because "the scoreboard stops two writes to one register". Then `ADD r3, r1, r2` issues one cycle after `LD r1` and reads the old r1, so r3 is wrong and nothing crashes. The WAW case still passes, which makes the scoreboard look finished. The test `raw-waits-for-producer` catches it by replaying the trace, and `final-registers-match-sequential` catches the wrong values. The trap module is `src/traps/rung-05-llm-bug.mjs`.

## Socratic audit gate

1. "`LD r1,[0]` issues at cycle 0. What is the first cycle `ADD r3, r1, r2` may issue, and which line enforces it?"
2. "Why don't we need a check for write after read (WAR) here?"
3. "With 4 warps of loads, why do total cycles grow much less than 4 times? Show me the idle count for 1 and 4 warps."

## Verify

```sh
AGENT_TRACK_IMPL=/abs/path/to/your/dir node --test courses/tiny-gpu/agent-track/test/rung-05.test.mjs
```

The reference is `src/reference/rung-05-scheduler.mjs`.
