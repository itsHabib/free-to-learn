# Let the match clock pay for movement

Two requests arrive 100 milliseconds after a runner spawns. Each asks for 75 milliseconds of eastward travel. The speed limit is ten metres per second. Predict the runner’s distance after both requests. Write down which clock supplies the missing evidence.

**Ask your agent** to sketch the state after each request, then build `src/work/rung-01.mjs`. Export `spawn(serverMs = 0)` and `move(state, request, serverMs)`. Start at the origin with zero credit and sequence zero. The state holds `x, y, serverMs, creditMs, lastSeq`. Earn a millisecond of credit per elapsed server millisecond, saving at most 200. A request has a whole sequence number (`seq`), a direction vector (`dx, dy`, length at most one), and a requested duration (`clientDt`, whole nonnegative milliseconds). Spend only available credit. Return a new state.

Reject stale sequence numbers and invalid directions or durations with the original state. A backwards server clock raises a range error. Use [the tests](../test/rung-01.test.mjs) to check the state transitions.

**Audit the answer.** Point to where the second request can use what remains from the first. Compare [the disputed decision](../src/traps/rung-01.md) after your attempt.

**Fresh case.** A runner stands still for five seconds. Predict the longest single move the next request can buy. Check both diagonal distance and unused credit.
