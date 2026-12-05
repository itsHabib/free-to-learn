# Keep the customer with no receipt

A left join keeps each customer even if no receipt matches. It fills in the missing receipt fields with SQL’s missing-value marker, `NULL`. The report then applies `WHERE paid IS NULL`. Ada has a paid receipt, Bo has an undated receipt, and Cy has no receipt. Your agent proposes dropping paid receipts first and keeping only customers who then match. Write down the names each plan returns. Which row only exists because of the left join?

SQL treats `NULL = NULL` as unknown. An equality join requires true, so two missing buyer IDs never match each other. The separate test `IS NULL` recognizes a missing value. The test fixture also gives Bo two undated receipts and includes a customer with a missing ID. Predict how many times each appears.

**Give your agent this task**

> Implement `pushdown(plan)` in `agent-track/src/work/rung-01.mjs`. First draw the input and output operator trees for a filter on each side of an inner join and a left join. Tell me where an output row gains null fields. Wait for my row prediction, then implement rules that preserve duplicate matches, unmatched customers and SQL equality on null keys.

Tour `agent-track/src/operators.mjs`. In `execute`, a sequential scan reads every row and an index scan probes a prepared lookup. A nested loop checks candidate pairs individually. A hash join groups the right rows by key and probes that group. Both can emit unmatched left rows. The supplied `rewrite` walker moves left-only filters and calls your policy when a filter could move right.

```sh
OPTIMIZER_WORK=work node --test agent-track/test/rung-01.test.mjs
```

**Review the patch.** Compare output rows and their multiplicities. Confirm a legal move actually reaches the child node. Can a proposed shortcut pass every row check by leaving the whole plan alone?

**Try a new case.** A customer has two receipts, one dated and one undated. Another customer has a null join key. Predict the output for both join algorithms. Add the case before handing your agent the expected result.
