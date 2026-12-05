# Rung 2: branches inside branches

**Goal.** A warp has one program counter, so when lanes disagree at an IF it runs both sides, each with some lanes switched off. Build the mask stack that does this, including an IF inside an IF, and switch the right lanes back on at ENDIF.

## Architect prompt

```text
Create rung-02-divergence.mjs in my implementation directory. ESM, Node 22, no
dependencies. Restate the invariants before writing code.

Export (the tests import exactly this)
- runSimt(program, { numRegs = 8, initMask = 0xffffffff, init })
    -> { regs, mask, cycles }
  regs: array of Int32Array(32), one per register. init[r] (optional) holds the
  32 starting lane values of register r. mask: the active mask at the end.

Instructions
  { op:'IF', a, cmp, imm }   cmp in LT LE EQ NE GE GT; per lane: regs[a][lane] cmp imm
  { op:'ELSE' }  { op:'ENDIF' }
  { op:'MOV', dst, imm } { op:'LANEID', dst } { op:'ACTIVEMASK', dst }
  { op:'ADD', dst, a, b } { op:'ADDI', dst, a, imm } { op:'MUL', dst, a, b }
  ACTIVEMASK writes the current mask (as int32) into the active lanes.

Invariants
1. The mask stack. At IF push { parent, thenMask } where thenMask = parent & cond.
   ELSE mask = parent & ~thenMask. ENDIF restores parent exactly.
2. Lanes outside the active mask are never written.
3. Cost: each ALU instruction costs 1 cycle if any lane is active, 0 if none.
   IF/ELSE/ENDIF cost 0. So a divergent branch pays for both sides and a
   uniform branch pays for one.
4. Throw on ELSE or ENDIF without IF, a second ELSE, an IF with no ENDIF, an
   unknown op or cmp, or a bad register.

Test contract: node --test courses/tiny-gpu/agent-track/test/rung-02.test.mjs.
The tests compare you with a model where each lane runs the program alone.
Before coding, tell me which lanes run the inner ELSE of
IF lane<16 { IF lane<8 {...} ELSE {...} }.
```

## Trap to watch for

The agent computes the ELSE mask as `~thenMask` (masked to 32 bits) instead of `parent & ~thenMask`. At the top level with all lanes on, the two are equal, so simple tests pass. Inside a nested IF, the inner ELSE wakes up lanes that were switched off by the outer IF. In the example above, lanes 16 to 31 run the inner ELSE when only lanes 8 to 15 should. The test `nested-else-respects-parent-mask` catches it, and the random nested programs and `lanes-outside-init-mask-untouched` catch it too. The trap module is `src/traps/rung-02-llm-bug.mjs`.

## Socratic audit gate

1. "For `IF lane<16 / IF lane<8 / ELSE`, write the three masks in hex. Which line computes the last one?"
2. "Start with initMask = 0x0000ffff and a top-level IF/ELSE. Can lane 20 ever run the ELSE side?"
3. "A branch where every lane agrees: how many cycles does it cost, and which line makes the empty side free?"

## Verify

```sh
AGENT_TRACK_IMPL=/abs/path/to/your/dir node --test courses/tiny-gpu/agent-track/test/rung-02.test.mjs
```

The reference is `src/reference/rung-02-divergence.mjs`.
