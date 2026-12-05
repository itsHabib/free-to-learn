# SQL Query Optimizer & Join Planner — 5-Rung Agent Track

Build a cost-based SQL query optimizer with your coding agent across five rungs: null-safe outer-join predicate pushdown, MCV + equi-depth skew histograms, correlated-column sampling, memory-bounded I/O + spill hash costing, and interesting-order Selinger dynamic programming.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/work
OPTIMIZER_WORK=work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Outer-join pushdown | Predicate pushdown preserving NULL-extended rows on LEFT JOINs | Pushing a null-rejecting WHERE/ON filter below a LEFT JOIN and silently dropping unmatched customers |
| 2 · Skew histograms | Most-Common-Values (MCV) list paired with equi-depth buckets | Averaging a viral heavy-hitter key across a uniform bucket and underestimating join rows 100x |
| 3 · Correlated predicates | Joint sample selectivity for linked attributes (`make = 'Honda' AND country = 'Japan'`) | Multiplying marginal probabilities `P(A) * P(B)` as if strongly linked columns were independent |
| 4 · Memory-bounded hash cost | Sequential vs. random page I/O plus multi-pass Grace hash spill pricing | Pricing an oversized hash build table as in-memory when it exceeds `work_mem` and spills to disk |
| 5 · Interesting-order DP | Bottom-up Selinger search retaining cheapest unordered AND ordered plans per subset | Pruning a slightly pricier index plan per subset that would have saved a final `ORDER BY` sort |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Scenario, architect prompt, and review gate per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Working pushdown, histogram, correlation, physical cost, and DP planner modules |
| `src/traps/rung-01.mjs … rung-05.mjs` | Planted optimizer bugs (outer-join null drop, uniform-bucket skew blindness, independence product, forgotten hash spill, dropped sort order) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Contract suites driven by test/subject.mjs |
| `replay.mjs` | End-to-end query benchmark report (`node replay.mjs`) |
