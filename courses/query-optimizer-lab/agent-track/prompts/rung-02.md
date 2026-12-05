# Count a viral buyer

A ticket site has 946 sales across 100 buyers. One fan club bought 473 tickets. The other 99 buyers share the rest. A guest list contains exactly three entries, all for that club. Each entry matches every ticket the club bought. How many rows would an equal-share estimate predict for the whole guest list? Keep the decimal. How many matches would counting the club’s tickets predict?

**Give your agent this task**

> Implement `analyze(values, keep = 5, bins = 8)` and `equal(stats, key)` in `agent-track/src/work/rung-02.mjs`. The keys are finite numbers. Give me the units of every field and show how every observed ticket enters the summary exactly once. Explain the memory cost before writing code.

A most-common-values list stores the busiest keys with their row counts. An equal-depth histogram sorts the remaining observations and cuts at rank boundaries so each bucket holds roughly the same number of rows. Use `summarize` in `agent-track/src/statistics.mjs` or build its contract yourself. `common` maps keys to counts. `tailRows`, `tailDistinct` and `bins` describe the remainder. `equal` returns estimated **rows**. `lessThan` reads the same summary to answer range questions.

```sh
OPTIMIZER_WORK=work node --test agent-track/test/rung-02.test.mjs
```

**Review the patch.** Trace three repeated probes through `joinMatches`. Does a frequent key also contribute to the histogram? Show where a range estimate becomes approximate inside a bucket.

**Try a new case.** Move the hot population into two neighboring keys. Reserve just one common-value slot. Before running, name the row count that will stay exact and the estimate you expect to drift. Check by counting actual rows.
