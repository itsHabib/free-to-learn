# Price the pages and the hash table

A shop needs 5,000 matches from 10,000 orders. Here are the prices for this table. The index lists matching row addresses in key order.

| Read path | Work to count |
| --- | --- |
| Read the whole table | 206 pages at one unit each |
| Follow the index to scattered rows | 12 units to reach the index entries, 25 to read them, then four per matching row |
| Follow the index to neighboring rows | The same 12 and 25 units, then 103 neighboring data pages at one unit each |

Which path wins for scattered rows? What changes when the matches sit together? Write down both choices and totals.

**Give your agent this task**

> Implement `scanCosts(relation, matches, options)` and `planHash(outer, inner, budget)` in `agent-track/src/work/rung-04.mjs`. Trace the price of one rare lookup and a broad filter. Make a byte ledger before choosing which input to store in a hash table. Ask me to sign off on units and a fixture where row counts alone pick the wrong side.

In `agent-track/src/physical.mjs`, each order uses 84 bytes. A 4,096-byte page costs one work unit in sequence. Each leaf page holds 200 index entries. A random fetch costs four. An index descent costs three random reads, followed by leaf pages and data reads. The model assumes cold, scattered fetches can revisit a page. A hash entry adds 16 bytes per stored row. Once a build exceeds its budget, the model charges for writing and rereading partitions on each extra pass.

```sh
OPTIMIZER_WORK=work node --test agent-track/test/rung-04.test.mjs
```

**Review the patch.** Swap the two relation arguments and compare the build name and spill passes. Verify the estimated bytes against the budget. Describe when row width can change the answer.

**Try a new case.** Compress the wide relation’s payload until it fits exactly at the budget boundary. Predict the spill count at that size and one byte below the required budget. Capture both results.
