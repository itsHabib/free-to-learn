# B+Tree & WAL Storage Engine — 5-Rung Agent Track

Build a crash-safe storage engine with your coding agent across five rungs: checksummed 4 KB slotted pages, B+Tree leaf/internal splits, steal/no-force write-ahead logging, ARIES undo with compensation log records, and fuzzy checkpoints.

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
| 1 · 4 KB slotted page | Slotted page layout with free-space compaction and torn-write checksum | Trusting header length or missing mid-page torn writes without full-page checksum verification |
| 2 · B+Tree splits | Leaf copy-up splits and internal push-up splits | Using leaf copy-up logic for internal nodes so separator keys duplicate across levels |
| 3 · WAL & buffer pool | Steal/no-force buffer eviction enforcing WAL-before-data | Evicting a dirty page to disk before flushing its log record up to pageLSN |
| 4 · Crash-safe recovery | ARIES redo and undo with Compensation Log Records (CLRs) | Undoing in place without writing CLRs so a second crash during recovery corrupts state |
| 5 · Fuzzy checkpoints | Active Transaction Table, Dirty Page Table, and min-recLSN redo scan | Starting redo at the checkpoint LSN instead of the oldest dirty page's recLSN |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Invariants, architect prompt, and review gate per rung |
| `src/reference/` | Reference slotted page, B+Tree, buffer pool, recovery, and checkpoint modules |
| `src/traps/` | Runnable planted bugs (torn-page blind spot, copied internal split key, un-flushed dirty eviction, missing CLR, wrong redo start) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Property suites proving reference passes and planted traps fail |
