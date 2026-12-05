# Rung 2: Cancel in one step

About half of all exchange messages are cancels. If the book walks a long line to find each one, a burst of cancels stalls matching. In this rung the book stores orders in a fixed set of slots (an arena). Each slot remembers the slot in front of it and the slot behind it, so a cancel unlinks the order without a search.

## Architect prompt

> Build an arena order book in one ES module. Export `createArenaBook(capacity)`. It has `add(order)`, `cancel(id)`, `modify(id, { qty, price })`, `queue(side, price)`, `quantity(id)` and `freeCount`.
>
> Data layout: typed arrays sized to `capacity` for price, quantity, side, `prev` and `next` slot numbers, plus a free list of slot numbers. A map from order id to slot. Each price level stores its head and tail slot. Never allocate a new slot after construction.
>
> Invariants:
> 1. `cancel` reads only the order's own links and its neighbours. It never scans a queue.
> 2. A freed slot returns to the free list. Adding to a full arena throws.
> 3. Reducing quantity at the same price keeps the order's place in line.
> 4. Increasing quantity moves the order to the back of its price level.
> 5. Changing price moves the order to the back of the new price level.
> 6. Modifying quantity to zero cancels the order.
>
> Write a test for each invariant first, including one that proves cancel does not scan.

## Review gate: the trap

Agents like to "preserve the customer's priority". They update a size increase in place and sometimes put a repriced order at the front of its new level. That lets a trader reserve a place in line with a small order, then enlarge it. Real exchanges reset priority for any increase or price change.

Ask your agent: "Orders A, B and C wait at 100. A raises its size. What is the new order of the line?" The answer must be B, C, A.

## Verify

```sh
node --test agent-track/test/rung-02.test.mjs
```

The suite confirms that `agent-track/src/traps/rung-02-arena-book.mjs` fails both priority checks.
