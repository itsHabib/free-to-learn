# Save a moment

You save the game while the counter shows seven tickets. Two instructions later the live counter shows two. Restoring the save should bring back seven even if the game keeps running and restores that same save twice.

**Predict.** The game holds seven in its first register. You make a shallow copy with `const save = {...game}`, leaving the register array shared. The game changes that register to two. What value will you see in the save? Write your answer before running the first test.

**Give your agent this prompt.**

> Build Machine in my copy of engine.mjs. Use the instruction table in AGENT-TRACK.md. Start with full copies of memory and registers for each save. Diagram which objects the running machine can mutate after capture or restore. Then implement step, inspect, capture and restore. Keep the worked example closed.

`new Machine(rows, {memorySize, pageSize})` accepts the sizes in bytes. `inspect()` returns detached arrays named `regs` and `memory`, plus `step`, `pc` and `cursor` (the number of outside answers consumed, initially zero). `step()` returns the executed row, its original pc and step, and a `write` field. A write that changes a byte has `{step, addr, before, after}`. Otherwise use null. Stopping beyond the last row raises a range error.

**Audit.** Ask the agent to show both copy sites. What might fail if the restore itself hands the saved register array back to the live machine?

```sh
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-01.test.mjs
```

Change the live counter after saving. Restore the save, change the live counter again, then restore the same save a second time. Keep that probe alongside the first failure. Once you can account for both values, open [the tape exercise](rung-02.md).
