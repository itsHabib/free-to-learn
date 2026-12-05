# Lock-Free Ring Buffer & Matching Engine — 5-Rung Agent Track

Build a zero-allocation exchange matching engine with your coding agent across five rungs: price-time priority matching, O(1) arena slot cancellation, single-producer single-consumer lock-free rings, cache-line-padded generational handles, and deterministic snapshot + tail journal replay.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
# Point a rung's import at your own module in src/mine/ and run:
node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Price-time order book | Limit, market, and IOC matching with partial fills at resting maker price | Executing a crossing limit order at the incoming taker's limit price instead of resting maker price |
| 2 · O(1) arena cancel | Preallocated Doubly-linked slot pool with O(1) cancel and modify rules | Letting a quantity increase or price change keep its old time priority in the queue |
| 3 · Lock-free SPSC ring | SharedArrayBuffer ring buffer verified across a real Node Worker thread | Publishing the write cursor before payload fields finish writing, or allowing a full ring to wrap |
| 4 · Padded generational handles | 64-byte cache-line-separated cursors and generation-tagged order handles | Reusing a freed slot without bumping its generation, letting a stale cancel kill a new order |
| 5 · Snapshot + journal replay | Monotonic sequence journal with exact snapshot + tail crash recovery | Replaying `seq >= snapshot.seq` instead of `seq > snapshot.seq` and filling an order twice |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Architect prompt, review gate, and invariant checklist per rung |
| `src/reference/` | Working matching book, arena book, SPSC ring + worker, padded handles, and journal replay |
| `src/traps/` | Planted bugs marked with BUG comments (taker-price fill, priority-keeping size increase, premature head publish, ABA slot reuse, duplicate snapshot-boundary replay) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Deterministic + real Worker-thread handoff suites |
