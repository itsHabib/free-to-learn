# Rung 4: Padding and handles that cannot go stale

Two problems appear once the engine is fast. First, two cores that write separate counters still slow each other down when the counters share one 64-byte memory line (a cache line). Second, a recycled order slot can be hit by an old cancel message meant for the order that used to live there. This is the ABA problem: the slot looked like A, became B, and now looks like A again to anyone holding an old reference.

## Architect prompt

> Build one ES module with two parts.
>
> Padding: export `CACHE_LINE = 64`, `packedOffsets(names)` (8 bytes apart), `paddedOffsets(names)` (64 bytes apart), `sharesLine(offsets)` and `createCounters(offsets)` backed by a `BigInt64Array` over a `SharedArrayBuffer` using `Atomics.add` and `Atomics.load`.
>
> Handles: export `createSlotPool(capacity)` with `place(order)`, `get(handle)` and `cancel(handle)`, plus `handleSlot(handle)` and `handleGeneration(handle)`. A handle packs a slot number and that slot's generation.
>
> Invariants:
> 1. In the padded layout, no two counters share a 64-byte line, and each starts on a line boundary.
> 2. Freeing a slot increments its generation before the slot is reused.
> 3. `cancel` and `get` refuse a handle whose generation does not match the slot.
> 4. A second cancel of the same handle returns false.
>
> Tests first, including: place an order, cancel it, place a new order into the same slot, then cancel with the old handle. The new order must survive.

## Review gate: the trap

Agents often return the bare slot number as the order's handle, or keep a generation field but forget to increment it on free. Everything works until a duplicate cancel arrives late, after the slot has been reused. Then it cancels a stranger's order.

Ask your agent: "Which line changes when a slot is freed, and what does an old handle see afterwards?"

## Verify

```sh
node --test agent-track/test/rung-04.test.mjs
```

The suite confirms that `agent-track/src/traps/rung-04-padded-handles.mjs` lets a stale cancel through and fails.
