# 4. Choose records by the routes they cover

A test team changed one field at a time and recorded the numbered steps each run visited. Two deliveries end at the same stop. One retries a step before it finishes. Predict which information you would lose by keeping just one record per final stop.

**Ask your agent** to label each transition with its starting and ending step. Read the fixed recordings in the fourth suite. Implement these exports in `src/learner/coverage.mjs`.

- `edges(blocks)` accepts a nonempty sequence of unsigned 16-bit step numbers. Return a set of numeric keys, each with the earlier step in the upper 16 bits and the next step in the lower 16 bits, as an unsigned value.
- `selectCorpus(rows)` accepts rows with unique string IDs and a sequence of blocks each. Keep the row adding the most unseen edges, breaking ties by original order. Stop when no row adds an edge. Return the chosen IDs in `kept` and the sorted numeric union in `edges`.

Now choose the next slip to try. The [packing-desk recordings](../fixtures/desk-traces.mjs) give the routes for eight slips. Three yes/no facts select the row. The switch values are 1 for the slip, 2 for the seal, and 4 for the scale reading.

Export `exploreDesk()`. Begin with slip 0 and save its route. For each saved slip in order, flip one bit at a time using masks 1, 2, then 4. Look up each candidate once. A new transition earns that slip a place at the end of the queue. Return `{tried, rows}` with the tried IDs in visit order and each saved record shaped like `{id:'slip-0', blocks:[0,1,4]}`. Which slip becomes reachable only after two useful changes?

Run the fourth suite and [audit the proposed summary](../src/traps/rung-04.md). Demonstrate which route contains the retry. For transfer, add a long trace made entirely of edges already covered. Does keeping the longest trace always help? This greedy selection preserves observed coverage and need not give the smallest possible set.
