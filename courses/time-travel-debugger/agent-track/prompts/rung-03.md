# Stop before the write

A store is about to change the ticket counter. To catch it, you need the moment before it executes. Copying the whole machine on every step takes space even when the counter is the only byte that changes.

**Predict.** A store runs at step six. You pause at boundary seven and step back once. Will the counter show the old or the new byte? If your loop executes one extra instruction, what will you see?

**Give your agent this prompt.**

> Split memory into byte arrays called pages. Let a saved table share those arrays with the live machine. Copy a shared page only at its first change after capture or restore. Show which pages are shared after two writes in one page. Keep seekToStep(target) working with shared pages and add stepBack(count). Specify exactly which instruction is next at the returned boundary.

Expose `Machine.pageCopies` as a count of data pages copied for writes after sharing. Freeze the logical state of each save, including a partial last page. Keep the register copy from rung one. A read or a same-value store needs no private page. Seeking outside recorded boundaries raises RangeError and preserves the paused state. Stepping back zero leaves the same boundary.

**Audit.** Start with nine zero bytes in four-byte pages. Capture the initial state. Set byte zero to one, byte one to two and byte eight to three, without taking another checkpoint. How many data pages actually need a copy? Separately, compare direct execution with seeks at an exact checkpoint, one step before it, and the end.

```sh
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-03.test.mjs
```

Try a loop that visits the same program row twice. Check that a seek uses the step number. Continue to [finding the writer](rung-04.md).
