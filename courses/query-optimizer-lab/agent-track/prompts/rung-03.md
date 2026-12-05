# Count two linked tests

A billing table contains 400 accounts. Twenty are in Germany and use euros. The rest are in the US and use dollars. How many accounts pass both the Germany and euro filters? Predict the answer a planner gives if it treats the two tests like independent draws.

<details>
<summary>Hint for the independent estimate</summary>

Germany passes on 20 of 400 rows. Euros also pass on 20 of 400. An independent estimate starts with 400 rows, keeps the first fraction, then keeps the second fraction of those survivors.

</details>

**Give your agent this task**

> Implement `samplePairs(rows, first, second)` and `estimatePair(stats, a, b, population = stats.size)` in `agent-track/src/work/rung-03.mjs`. Build a frequency summary from rows in one pass. Estimate the number of matches in the population. First explain how you will distinguish a rare pair from two individually rare values. Show how to store string keys containing punctuation without collisions.

Here each country determines its currency. This is a functional dependency in the sample. A two-column summary can also record cases where one country has multiple currencies. A missing pair has zero observed matches. In a sample smaller than the population, that zero is evidence with uncertainty.

```sh
OPTIMIZER_WORK=work node --test agent-track/test/rung-03.test.mjs
```

**Review the patch.** A nested loop compares each selected account with each of a thousand rows in the second table. A hash join builds a lookup once. Trace both estimates through `joinWork` in `agent-track/src/join-work.mjs`. Which work repeats when the estimate is low?

**Try a new case.** Some US accounts switch to euros. Predict which observed pairs change and whether Germany still implies euros. Add a fixture that would expose an agent that always takes the smaller of two single-column counts.
