# Concurrent Tri-Color Garbage Collector — 5-Rung Agent Track

Build an incremental, concurrent, generational garbage collector with your coding agent across five rungs: cycle-safe root tracing, explicit-worklist tri-color mark-sweep, bounded per-frame incremental slices, Dijkstra/Yuasa write barriers, and nursery card tables.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p work
IMPL=work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Reference counts & cycles | Immediate refcount reclamation paired with backup tracing for cycles | Decrementing cyclic subgraph counts optimistically and freeing still-reachable objects |
| 2 · Tri-color mark-sweep | White/grey/black worklist marker and sweep phase with zero recursion overflow | Marking nodes black before scanning children or failing to reset survivors to white on sweep |
| 3 · Incremental frame slices | Work-budgeted collector stepping k objects per frame beside a live mutator | Allocating brand-new objects white during an active sweep so freshly created objects get freed |
| 4 · Write barriers | Dijkstra insertion and Yuasa snapshot-at-the-beginning barriers | Guarding black→white writes only when the slot was empty, or dropping overwritten grey edges |
| 5 · Generational nursery & cards | Fast bump-pointer nursery collection using an old-to-young card table | Clearing or skipping card-table marks when a survivor stays pointing at another young object |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Invariants, architect prompt, and review gate per rung |
| `src/reference/` | Working reference modules (refcount, mark-sweep, incremental, barriers, generational) |
| `src/traps/` | Planted collector bugs (naive cycle scan, grey/black confusion, unguarded mutator swap, forgotten card dirtying on promotion) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Deterministic heap-stress and barrier invariant tests via test/helpers.mjs |
