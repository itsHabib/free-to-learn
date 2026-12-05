# Check a parcel before committing the move

The west queue holds six units. Its lane can hold nine. A model wants to send an eastbound parcel west. The parcel needs at least two units. Predict whether the dispatcher can commit after checking that minimum. Then trace the actual handling cost.

## Architect prompt

> Design two checks for one dispatch. Say which facts you can check before simulating it and which queue bounds you can check only on the projected result. Show what happens to the real queues if the projection fails. Name who checks the fallback planner's result.

Implement `guardDispatch(queues, parcel, proposal, simulate = preview)` in `agent-track/src/work/rung-02.mjs`. The [desk](../src/desk.mjs) supplies the lane names, capacity, simulator and fallback planner.

1. Reject an invalid starting queue. Each lane needs a whole number of units between zero and capacity. Before calling the simulator, check the proposed lane exists, is open and has room for at least two units. A `null` proposal requests the planner.
2. Simulate on a copy. Check the other lane stayed unchanged and the chosen queue gained at least two whole units without exceeding capacity. Accept an exact fit.
3. If the proposal fails, ask the planner and apply both checks to its answer. Return `{ lane, tier, next }` with tier `fast` or `planner`. If both attempts fail, return `lane: null`, tier `deferred`, and the original queue values.

## Audit the patch

```sh
CASCADE_IMPL=learner node --test agent-track/test/rung-02.test.mjs
```

Find the check that catches a simulator which moves the parcel but also subtracts a unit from the other lane. Ask your agent to demonstrate the failure with a substitute simulator. Which state is available to the next parcel?

**Transfer.** A reservation system estimates a small deposit, then calculates a larger charge after applying a weekend rate. Describe the two checks and where a declined charge must leave the balance.
