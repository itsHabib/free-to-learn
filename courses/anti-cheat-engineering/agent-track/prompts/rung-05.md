# Give the referee a closing receipt

A match report ends after a shot. The official remembers recording a review after that shot. Every remaining entry looks authentic. Before opening the project, predict what the official needed to save at the moment the match closed.

**Ask your agent** to build `src/work/rung-05.mjs`. Export `seal(key, matchId, events)` and `verify(key, matchId, entries, checkpoint)`. An event holds only a whole, nonnegative `tick` and nonempty string `kind`. Reject decreasing ticks. Hash each event with a secret server key using HMAC-SHA-256. Include a format identifier, match identity, sequence, previous hash and canonical event fields. Begin with a distinct match-specific root hash.

Return `{entries, checkpoint}`. Each entry contains `matchId, index, prevHash, event, hash`. The trusted closing receipt holds `matchId, count, head`. Store it separately from the copied event log. Verification returns true only when the full copy matches its receipt and key. Cover an empty match too.

**Audit the answer.** Locate a check that detects a missing final decision. What remains unknowable if the closing receipt goes missing? Compare [the tests](../test/rung-05.test.mjs) and [the disputed decision](../src/traps/rung-05.md).

**Fresh case.** Record one ruling from each of the first four projects as a match event. Ask a second referee to verify your complete list against your separate receipt, then check an incomplete copy. Keep the classroom key and the match data local.
