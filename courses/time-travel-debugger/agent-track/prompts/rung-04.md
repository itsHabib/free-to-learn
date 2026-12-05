# Find who changed the counter

The display reads seven, but you expected two. Several stores hit the same address. A reverse watchpoint asks which instruction most recently changed the byte before the boundary you selected.

**Predict.** One store changes two to seven. A later store writes seven again. Which should a watchpoint report? What if you ask at the exact boundary before the first store?

**Give your agent this prompt.**

> Implement reverseWatch(addr, fromStep). Restore a private replay machine at a checkpoint before the boundary. Scan forward for committed byte changes. If the interval has none, try the preceding interval. Also implement provenance(addr, fromStep), a tree tracing the value through stores, loads, register arithmetic and outside answers. Keep the paused machine intact during both queries.

A matching write has `{step, addr, before, after}` with step strictly below fromStep. Return null for an untouched byte in the retained interval. Track data inputs to each operation. In the provenance tree each node has `op`, `step`, `value` and `inputs`; a system read also has `source` and `ordinal`. Use a boundary node for a value already present when retained history starts. Two inputs to an addition must remain distinguishable.

**Audit.** Compare the answers with a simple list of changes gathered during the original run. Try two changes inside one checkpoint interval, a later write to another byte, and a store that faults. Which piece of evidence links the last store to the original pickup?

```sh
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-04.test.mjs
```

Change the earlier input while leaving the final store untouched. Check the leaf values. Continue to [keeping two futures](rung-05.md).
