# Rollback Netcode Fighter Core — 5-Rung Agent Track

Build the deterministic rollback netcode core for a two-player fighting game with your coding agent across five rungs: fixed-point arena snapshots, edge-safe input prediction, earliest-misprediction rollback, rift-filtered clock sync, and rollback-safe sound ledgers.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p mine
FP_IMPL=mine node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Fixed-point arena & ring | Sub-pixel integer physics, deterministic checksum, and deep snapshot ring | Saving shallow `{ ...state }` copies so live ticks mutate historical fighter snapshots |
| 2 · Input buffer & prediction | Frame-indexed input history repeating held buttons without re-firing edges | Copying newly-pressed jump/punch edge flags into predicted frames |
| 3 · Rollback session | Rewind-and-resimulate loop when remote inputs contradict predictions | Rewinding to the latest mispredicted packet instead of the earliest dirty frame |
| 4 · Clock-rift pacing | Windowed frame-advantage filter nudging one peer by a single wait frame | Reacting to single-packet jitter spikes instead of sustained multi-sample clock drift |
| 5 · Rollback sound ledger | Idempotent audio event ledger suppressing duplicate hits on resimulation | Re-emitting punch/hit sound effects every time a frame replays during rollback |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Architect prompt, planted trap explanation, and review gate per rung |
| `src/reference/` | Working arena.mjs, inputs.mjs, rollback.mjs, timesync.mjs, and fxledger.mjs |
| `src/traps/` | The same five modules with one marked // TRAP: bug each |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Deterministic invariant suites driven by test/harness.mjs |
