# Deterministic Time-Travel Debugger — 5-Rung Agent Track

Build a deterministic record-and-replay debugger with your coding agent across five rungs: immutable register/memory snapshots, nondeterministic input tape replay, pre-mutation write watchpoints, backward last-writer binary search, and bounded checkpoint ring eviction.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p my-debugger && cp -n src/starter.mjs my-debugger/engine.mjs
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Isolated state snapshots | Deep register and linear-memory snapshot/restore with zero shared typed-array views | Copying `{ ...state, regs: this.regs }` by reference so stepping forward mutates saved history |
| 2 · Deterministic I/O tape | Recording external random/clock answers by call ordinal and replaying them identically | Indexing recorded answers by instruction count instead of event ordinal when a branch path shifts |
| 3 · Pre-write watchpoint | Halting execution immediately before a watched address changes so caller state is intact | Stepping the write first and stopping one instruction too late after the old value is gone |
| 4 · Reverse last-writer search | Finding the exact latest instruction before `stop` that wrote the bad value at `addr` | Returning the first write to `addr` instead of the last write preceding the crash |
| 5 · Bounded checkpoint ring | Evicting old snapshots while preserving every I/O tape entry needed from the oldest kept save | Trimming external I/O tape entries relative to step zero instead of the oldest surviving snapshot |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Mystery prompt, architect contract, and verification steps per rung |
| `src/starter.mjs` | Editable starter skeleton to copy into your own file |
| `src/reference/` | Reference VM (`machine.mjs`), timeline engine (`timeline.mjs`), and `demo.mjs` |
| `src/traps/rung-01-llm-bug.mjs … rung-05-llm-bug.mjs` | Planted bugs (aliased register array, step-keyed instead of ordinal-keyed I/O tape, post-write watchpoint stop, first-writer instead of last-writer scan, trimmed needed I/O log) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Contract suites driven by test/contract.mjs |
