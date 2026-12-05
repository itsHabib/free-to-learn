# Keep the order the report needs

A receipts report must arrive sorted by account. A plain table read costs ten units. Reading the same rows through an account index costs twelve and delivers them in order. Before seeing the join prices, would you discard the twelve-unit choice? Name one later operation that could use its order.

**Give your agent this task**

> Implement `optimize(query)` in `agent-track/src/work/rung-05.mjs`. Describe a dynamic-programming state in words. Say precisely when one partial plan can replace another. Trace one pair of tables through a hash join and a merge join, then price delivery in the requested order. Preserve a tree that I can inspect.

In `agent-track/src/search.mjs`, a bit in a mask stands for one table already included. The search grows connected groups by adding one table. A hash join loses order. A merge join consumes two inputs sorted on a common key and keeps that order. `ordered` adds a sort when necessary. Each useful ordering is an *interesting order* if a later join or the report can consume it.

```sh
OPTIMIZER_WORK=work node --test agent-track/test/rung-05.test.mjs
```

**Review the patch.** Walk from the winning plan to its scans. Identify a cheaper local choice that loses at the final report. Compare the total to the exhaustive search, which keeps every possibility for a tiny input. Both searches use the same prices.

**Try a new case.** Change the second join to a different key and remove the final sorting requirement. Which orders still help? Compare your result to exhaustive search before running the full report in the project guide.
