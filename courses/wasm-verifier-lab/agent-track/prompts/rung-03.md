# Rung 3: Dead code after an unconditional jump

**Goal:** accept valid code that sits after `unreachable`, `br` or `return`, without letting that leniency leak into code that does run.

After an unconditional jump, the rest of the current frame never runs. It is **dead code**, and Wasm still requires it to be well formed. The verifier marks the frame **unreachable**, cuts its stack back to the floor, and lets any pop at the floor produce **unknown**: a placeholder type that matches anything. This is a **polymorphic** stack. It lasts only until that frame's `end`.

## Architect prompt (paste to your coding agent)

> Extend `src/mine/verifier.mjs` with `unreachable`, `return`, and the dead-code rule for `br`. Before writing code, answer: (1) what happens to the stack, and to which frame's flag, right after `br 0`; (2) what `pop` returns at the floor of an unreachable frame, and what it returns above the floor; (3) at `end`, which types the parent receives: the ones popped, or the frame's declared results. Then check your answer on `(block (result i32) (i32.const 7) (br 0) (i32.add))`.

## Contract

- After an unconditional jump, the frame's stack is cut to its floor and the frame is marked unreachable.
- Popping at the floor of an unreachable frame gives unknown; values pushed in dead code keep their real types.
- `end` pushes the frame's declared result types. Unknown never crosses an `end`.
- The parent frame stays live: its own empty stack still underflows.

## Review gate: the agent traps

1. Treating dead code as live: the brief's example is rejected because `i32.add` finds only one value. See `src/traps/rung-03-no-dead-code.mjs`.
2. Handing the parent "whatever was popped" at `end`. In a dead block that is unknown, so live code after the block accepts any type. See `src/traps/rung-03-unknown-leaks.mjs`.

Ask your agent: *"A block declared to return `i32` contains only `unreachable`. After its `end`, the outer code adds it to an `i64`. Accept or reject, and which line decides the type the parent sees?"*

## Verify

```sh
WASM_IMPL=src/mine node --test test/rung-03.test.mjs
```
