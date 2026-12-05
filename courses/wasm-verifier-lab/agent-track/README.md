# WebAssembly Bytecode Verifier & Sandbox — 5-Rung Agent Track

Build a single-pass WebAssembly type verifier and sandboxed linear-memory runtime with your coding agent across five rungs: frame-floored operand stacks, block vs. loop branch arity, polymorphic unreachable stack floors, overflow-proof 64 KB linear-memory bounds, and structural `call_indirect` signature checks.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/mine
WASM_IMPL=src/mine node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Frame-floored type stack | Single-pass operand type stack isolated per structured control frame | Checking only `stack.length > 0` on pop so instructions inside a `block` steal outer stack values |
| 2 · Structured branch targets | Forward `block`/`if` jumps carrying result types vs. backward `loop` jumps carrying loop inputs | Validating `br 0` inside a `loop () -> (i32)` against the loop's exit result instead of empty loop-header arity |
| 3 · Polymorphic unreachable code | Unconditional `return`/`br`/`unreachable` polymorphic stack mode confined to the current frame | Ignoring type mismatches after `br` or letting polymorphic `unknown` types leak past `end` |
| 4 · Overflow-free memory wall | Exact mathematical bounds check `addr + offset + width <= byteLength` on 64 KB pages | Wrapping `addr + offset` in 32-bit signed/unsigned arithmetic so `0xFFFFFFFC + 8` slips past the wall |
| 5 · Sealed `call_indirect` table | Runtime table bounds, initialized-slot check, and structural `(params, results)` signature match | Checking table index bounds without structural signature equality, allowing type-confused indirect calls |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Validation rule, architect prompt, and planted security trap per rung |
| `src/reference/` | Working `verifier.mjs` and `runtime.mjs` |
| `src/traps/` | Seven runnable Wasm sandbox bugs (frame-floor underflow, loop branch arity, dead-code type leak, 32-bit `addr + offset` wraparound, skipped or nominal `call_indirect` signature check) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Security boundary and native-Wasm parity suites via test/subject.mjs |
