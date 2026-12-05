# Rung 1: A one-pass type stack with a frame floor

**Goal:** a verifier that reads a function once, front to back, and proves every instruction gets values of the right type before the function is ever run.

Wasm code works on an **operand stack**: instructions push values on top and pop them off. The verifier does not track the values themselves, only their **types** (`i32`, `i64`, `f32`, `f64`: 32- and 64-bit integers and floats). A **frame** is the record of one open block: what kind it is, the types it takes and leaves, and its **floor**, the stack height when it opened. Code inside a block may only pop values it pushed itself.

## Architect prompt (paste to your coding agent)

> Build `src/mine/verifier.mjs` exporting a `Verifier` class whose `validate(func)` returns `{ ok: true }` or `{ ok: false, at, error }`. A function is `{ params, results, locals, body }` and the body is a list such as `['i32.const', 7]`, `['i32.add']`, `['block', { params, results }]`, `['end']`. The tests in `test/rung-01.test.mjs` show the input format; do not copy `src/reference/`. Before writing code, tell me: (1) what you keep for each open frame, (2) what `pop` does when the stack is at the current frame's floor, (3) what `end` checks before it closes a frame, and (4) why one pass over the body is enough. Then implement the four types, `const`, `add`, `sub`, `mul`, `eq`, `eqz`, `drop`, `local.get`, `local.set`, `local.tee`, `block` and `end`.

## Contract

- One pass: each instruction is read once, so time grows in a straight line with the body length.
- A mismatched type is rejected at the instruction that needs it, with that instruction's index.
- A pop at the current frame's floor is an underflow, even if the parent frame has values below it.
- At `end`, the values above the floor must be exactly the frame's result types.

## Review gate: the agent trap

Unguided agents usually check only "is the stack empty?" before popping. An instruction inside a `block` or `if` can then eat a value its parent pushed, and the counts can still balance at `end`. See `src/traps/rung-01-frame-floor-leak.mjs`.

Ask your agent: *"The function pushes 1, opens a block that takes nothing, and the block's first instruction is `drop`. Which line rejects this, and what number does it compare the stack height against?"*

## Verify

```sh
WASM_IMPL=src/mine node --test test/rung-01.test.mjs
```

The suite also runs the agent trap and proves it accepts the parent-eating block that your verifier must reject.
