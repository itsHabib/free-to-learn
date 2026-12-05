# Rung 3: A ring with no lock

The order gateway runs on one CPU core and the matcher on another. A lock between them makes both cores wait. A single-producer single-consumer (SPSC) ring avoids that: one thread only writes, the other only reads, and two counters say how far each has got. In this rung the ring lives in a `SharedArrayBuffer` so two JavaScript threads share the same memory.

## Architect prompt

> Build an SPSC ring of order records over a `SharedArrayBuffer`, in one ES module. Export `SpscRing`, `createRing(capacity, { buffer, probe })`, `ringBytes(capacity)` and the index constants `HEAD`, `TAIL`, `DATA`, `FIELDS`.
>
> Data layout: an `Int32Array`. The producer's counter (head) is at index 0. The consumer's counter (tail) is at index 16, 64 bytes away. Records start at index 32, with four fields each: id, side, price, quantity. Capacity is a power of two. Counters only grow and wrap at 2^32. The slot for a counter is `counter & (capacity - 1)`.
>
> Invariants:
> 1. The producer writes all four fields, then publishes head with `Atomics.store`.
> 2. The consumer loads head with `Atomics.load`, then reads the fields, then publishes tail.
> 3. The ring is full when `(head - tail) >>> 0` equals capacity. A full ring refuses a push.
> 4. Counters keep working across the 32-bit wrap.
> 5. An optional `probe(step)` callback runs after every store, so a test can look from the consumer side mid-push.
>
> Tests first: a torn-read test that peeks after every producer store, a full-buffer test, a wraparound test that starts the counters at -2, and a worker-thread test with thousands of records.

## Review gate: the traps

Two bugs are common. First, the agent publishes head before writing the fields, "so the consumer can start sooner". The consumer can then read stale or half-written orders. Second, the full check uses `>` instead of `>=`, so a full ring accepts one more push and overwrites the oldest unread order.

Ask your agent: "At the moment head changes, which fields can the consumer already trust?" The answer must be all of them.

## Verify

```sh
node --test agent-track/test/rung-03.test.mjs
```

The suite confirms that `agent-track/src/traps/rung-03-spsc-ring.mjs` fails both the torn-read and full-buffer checks.
