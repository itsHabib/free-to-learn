# Constrained Specialist Cascade — 5-Rung Agent Track

Build a leak-free, safety-guarded specialist model cascade with your coding agent across five rungs: counterfactual episode logging, hard pre-commit deterministic guards, split-safe abstain calibration, lookup + shallow-tree baselines, and queue-coupled end-to-end replay.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Run With the `ftl` BYO-Agent CLI (`v0.2.0`)

Install the zero-dependency static `ftl` binary and wire the Socratic tutor & examiner skill into Claude Code, Codex, Antigravity, or Cursor:

```sh
brew tap itsHabib/tap && brew install ftl
ftl skill install

ftl learn specialist-cascade-lab
ftl exam specialist-cascade-lab --part a
ftl jam specialist-cascade-lab --case 1
ftl exam specialist-cascade-lab --part c
```

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
CASCADE_IMPL=learner node --test test/rung-01.test.mjs
node run.mjs reference
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Leak-free episode log | Group-split counterfactual candidate logging frozen strictly before dispatch | Recording post-dispatch queue outcomes inside input features (target leakage) |
| 2 · Hard pre-commit guard | Deterministic capacity/customs invariant check gating every model proposal | Validating the fast model's proposal while letting fallback routes bypass the hard guard |
| 3 · Abstain calibration | Validation-only threshold selection bounding violation risk before test evaluation | Tuning the abstain threshold on the evaluation shift itself |
| 4 · Lookup & tree baselines | 0-ms exact-match table and depth-2 rule tree benchmarked before neural/specialist claims | Comparing the specialist only against a random coin flip instead of deterministic baselines |
| 5 · Coupled queue replay | Stateful shift simulator where each dispatch mutates live lane backlogs for future parcels | Scoring accuracy on fixed historical snapshots without simulating downstream queue buildup |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Dispatch scenario, architect brief, and audit gate per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Working counterfactual logger, guard, calibrator, baseline suite, and shift replay |
| `src/traps/rung-01.mjs … rung-05.mjs` | Planted ML-systems bugs (post-outcome feature leak, unchecked fallback, test-set threshold fit, unseeded/unfair baseline, stateless i.i.d. evaluation) |
| `src/work/rung-01.mjs … rung-05.mjs` | Editable learner workspace loaded when `CASCADE_IMPL=learner` |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Invariant and leak-detection suites + `run.mjs` shift benchmark |
