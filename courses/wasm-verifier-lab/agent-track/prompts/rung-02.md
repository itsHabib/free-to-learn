# Rung 2: Structured control flow, with no wild jumps

**Goal:** add `block`, `loop`, `if`/`else`, `br` and `br_if`, so every jump lands on a known block border with a stack the verifier already checked.

Wasm has no "jump to address". A **branch** names an enclosing block by **depth**: `br 0` is the innermost open block, `br 1` the one around it. Where it lands depends on the block kind. A branch to a `block` or `if` exits to just after its `end`. A branch to a `loop` goes back to the loop's start, its **header**. The **arity** of a jump is the list of value types it must carry: a block's **results**, because that is what its end hands on, or a loop's **params**, because that is what its header expects.

## Architect prompt (paste to your coding agent)

> Extend `src/mine/verifier.mjs` with `loop`, `if`, `else`, `br` and `br_if`. Before writing code, answer: (1) which types a branch to a `block` must carry, and which types a branch to a `loop` must carry, and why they differ; (2) what `br_if` pops and what it leaves for the fall-through path; (3) what `else` checks about the `then` arm before it starts the `else` arm; (4) what an `if` with no `else` must satisfy. Then implement one `labelTypes(frame)` helper and use it for both `br` and `br_if`.

## Contract

- `br n` and `br_if n` reject a depth that names no open frame.
- A branch to a block or if carries the results; a branch to a loop carries the params.
- `br_if` pops an `i32` condition, checks the carried types, and leaves them on the stack.
- Both arms of `if`/`else` must leave the same types. An `if` without `else` must leave exactly what it took.

## Review gate: the agent trap

Agents usually write "a branch carries the target's results" and stop there. That is right for a block and wrong for a loop. It rejects a valid back edge and accepts a wrong one. See `src/traps/rung-02-loop-results.mjs`.

Ask your agent: *"A loop takes an `i64` and returns nothing. Inside it, `br 0` has an `i32` on top. Accept or reject? Point to the line that picks params or results."*

## Verify

```sh
WASM_IMPL=src/mine node --test test/rung-02.test.mjs
```
