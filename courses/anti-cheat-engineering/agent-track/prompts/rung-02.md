# Judge a delayed shot

The server last saw a player on the left at 900 milliseconds. The player respawned on the right at 1,000. A late shot crossed the middle at 950. Does the server have evidence that the player ever stood there? Save your ruling.

**Ask your agent** to write `src/work/rung-02.mjs`. Export `rewind(history, now, requestedAge)` and `hitscan(history, now, age, from, to, radius)`. Each server sample has `ms, life, x, y`. A new life number marks a jump or respawn. Time and position use milliseconds and metres. A hitscan shot tests the whole line segment immediately.

Clamp the requested age to 0–200 milliseconds. Return the sampled point, or interpolate between two bracketing samples from the same life. Missing support returns `null`. Reject unordered, duplicate or future samples. A shot hits when its segment touches the circular target, including a grazing hit. An empty segment or unknown target misses.

**Audit the answer.** Trace both recorded endpoints and one time between them in [the tests](../test/rung-02.test.mjs). Compare [the disputed decision](../src/traps/rung-02.md) after your attempt.

**Fresh case.** Put two samples at the same positions as before, but assign them the same life. Which earlier ruling changes? Show the two outcomes side by side.
