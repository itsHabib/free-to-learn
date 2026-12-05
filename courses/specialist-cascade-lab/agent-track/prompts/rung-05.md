# Replay the queues your sorter creates

Two sorters start a shift at an empty desk. The first sends a parcel down the slow lane. A report then grades its next decision using the empty queue the planner would have left. Predict which cost disappears from that report.

## Architect prompt

> Sketch the full loop for one policy and one shift. Draw the arrow from an accepted move to the next observation. Specify who owns that queue, when it resets, and which inputs stay identical across policies. I want a trace that can identify the first point where two policies see different queues.

Implement `replay(episodes, choose, guard)` in `agent-track/src/work/rung-05.mjs`. Use your rung 2 guard by default. A supplied guard takes queues, parcel, proposal and the desk simulator.

1. Start each shift empty. On each parcel, apply pickup (`advance`), form the observation, and call the policy with that observation alone. Apply the guard. The returned `next` is the state you carry forward.
2. Save `{ step, input, proposal, lane, tier, next }` in each shift's `trace`. Each shift result contains its `episodeId`, trace and `terminal` queues.
3. Return `shifts` plus totals for `dispatched`, `deferred`, `plannerCalls`, `mistaken` and `totalWait`. Count a planner call for each fallback attempt, including deferrals. Among dispatches, count differences from the planner's choice on the **same policy state** as mistaken. Add the chosen lane's post-dispatch queue to waiting work.

## Audit the patch

```sh
CASCADE_IMPL=learner node --test agent-track/test/rung-05.test.mjs
node agent-track/run.mjs learner
```

Compare all three policies on the same final shifts. Find the first queued parcel in the report. Explain which earlier move paid for that wait. Report both service counts and waiting work when you give your decision to the dispatcher.

**Transfer.** A replacement policy reschedules a delivery. The next training record assumes it arrived on time. Which inputs must your replay update, and which parts of the original manifest can it reuse?
