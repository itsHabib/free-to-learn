# Anti-Cheat Referee — 5-Rung Agent Track

Build a deterministic match referee with your coding agent across five rungs: server-clock movement budgets, lag-rewound hit validation, visibility culling, aim-rate evidence, and hash-chained replay receipts.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/work
AGENT_TRACK_SRC=src/work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Movement clock | Server-owned movement budget tied to elapsed match clock | Granting movement twice at the same arrival timestamp because sequence numbers differ |
| 2 · Delayed shot rewind | Bounded lag-compensated hit check within a single life | Interpolating across a respawn boundary between an old death position and a new spawn |
| 3 · Server visibility filter | Outbound state serializer that strips unseen rivals | Hiding an enemy on screen while still leaking their coordinates or inventory in packet bytes |
| 4 · Aim-rate review | Turn-rate and cadence detector calibrated against base rates | Opening a cheat case on one sharp turn without accounting for sample interval or base rate |
| 5 · Closing replay receipt | Tamper-evident hash chain binding match identity and rulings | Signing individual events without predecessor links or match identity so replays can be truncated |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Architect prompt, fresh prediction case, and review gate per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Working reference referee modules |
| `src/traps/rung-01.md … rung-05.md` | Planted referee review cases showing the classic agent failure on each rung |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Contract suites loaded through test/implementation.mjs |
| `audit-cohort.mjs` | Cohort evaluation script across recorded match traces |
