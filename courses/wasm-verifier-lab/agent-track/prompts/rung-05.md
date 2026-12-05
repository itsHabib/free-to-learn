# Rung 5: The sealed call table

**Goal:** indirect calls that can only reach a function in the module's table, and only one whose inputs and outputs match what the caller expects.

An **indirect call** picks its target at run time: the program pushes a slot number, and `call_indirect` looks it up in a **table**, a fixed list of function references the module declares. The program never sees a raw code address. Each function has a **signature**: its parameter types and its result types. The module lists signatures in a type section, and two entries may describe the same signature under different numbers.

## Architect prompt (paste to your coding agent)

> Extend `src/mine/runtime.mjs` with an `Instance` class built from `{ types, functions, table }` and a method `callIndirect(expectedTypeIdx, slot, args)`. In `src/mine/verifier.mjs`, add the static rule for `call_indirect`. Before writing code, answer: (1) the three run-time checks, in order, and the error for each; (2) why the verifier's static check cannot replace the run-time signature check; (3) whether type 0 and type 1 match when both are `(i32) -> i32`. Then implement them.

## Contract

- A slot number at or past the table length traps as an undefined element; a negative slot is read unsigned.
- An empty slot traps as an uninitialized element.
- The function's signature must equal the expected one structurally: same params and same results, in order. Equal signatures under different type numbers match.
- The check runs on every indirect call. The verifier only checks what the caller asked for.

## Review gate: the agent traps

1. Comparing type numbers, `func.typeIdx === expectedTypeIdx`. It traps on valid modules that list a signature twice. See `src/traps/rung-05-nominal-type-index.mjs`.
2. Skipping the run-time check because "the verifier already checked it". Any function in the slot then runs with the wrong arguments. See `src/traps/rung-05-skipped-signature.mjs`.

Ask your agent: *"Slot 2 holds a function that takes two `i64` and returns an `i64`. The caller asks for `(i32) -> i32`. Which line stops the call, and would it stop it if the module listed `(i32) -> i32` twice?"*

## Verify

```sh
WASM_IMPL=src/mine node --test test/rung-05.test.mjs
```
