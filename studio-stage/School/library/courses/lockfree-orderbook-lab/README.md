# Free to Learn: Build a Zero-Allocation Lock-Free Ring Buffer & Order-Book Matcher

Open **index.html** in a browser. Two cores share a queue. Each writes a different counter. Predict what happens to their speed, then step the writes and try a different layout. Across eight lessons you will build a bounded queue, match incoming orders against waiting ones and diagnose a slow request. Familiarity with variables and arrays is enough to start.

The browser course runs directly from the folder. It needs no installation, network connection or server. Each lesson includes a diagram, a prediction, a working simulator, an implementation exercise and a fresh case. Use the contents list to jump between lessons. Progress is stored in the browser when storage is available.


## Three ways in

1. **5-Step Studio:** Open `studio.html` for five prediction-first browser experiments on price-time matching, O(1) slot pools, lock-free rings, 64-byte false sharing, and journal replay.
2. **Interactive Lessons (8 lessons):** Open `index.html` in a browser or build your own engine step-by-step with `node build-lab.cjs start` and `node build-lab.cjs check 1` (`node --test tests/orderbook.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Steer your coding agent through five matching-engine rungs with planted bugs (`cd agent-track && node --test test/*.test.mjs`).

## Build your own engine

With Node.js 22 or later, open a terminal in this directory and run:

```sh
node build-lab.cjs start
node build-lab.cjs check 1
```

The first command creates three editable files under `my-engine/`. The second shows the first failing case. Edit the numbered TODO in your own copy, rerun its check, and continue through lesson 8. Running the setup twice protects existing edits. The browser keeps using the worked implementation so you can compare your result.

| Lesson | Change you make or test |
| --- | --- |
| 1. False sharing | Separate two 8-byte counters and trace who owns their 64-byte line. |
| 2. SPSC ring | Reuse every slot through wraparound while protecting unread work. |
| 3. Publication | Compare what a reader can observe with relaxed and release/acquire handoffs. |
| 4. CAS and backoff | Let competing writers reserve tickets and count failed retries. |
| 5. ABA and reclamation | Reject a stale swap and delay reuse while a reader still holds a slot. |
| 6. Fixed-pool book | Submit, fill and cancel orders while preserving price and arrival priority. |
| 7. Pipeline | Stop at a full reply ring, drain it and resume each command exactly once. |
| 8. Tail latency | Calculate P99, choose the location for padding and replay the same requests. |

To test your completed engine and the shipped reference implementation:

```sh
node build-lab.cjs check
node --test
```

## Three more ways in

The same five ideas appear at three depths: price-time fairness, a ring conveyor instead of a padlock, separate memory strips, one-step cancel and a replayable tape.

- **Watch.** Five Shorts (`films/shorts-ladder/README.md`), each under 41 seconds, with captions and transcripts.
- **Poke.** Open **studio.html** for five browser experiments. Each one asks for a prediction before it runs.
- **Build with your coding agent.** [AGENT-TRACK.md](AGENT-TRACK.md) has five rungs, each with a prompt, a realistic trap and tests that tell the trap from the reference. Run `node --test agent-track/test/*.test.mjs`.

## What the measurements cover

**Cache experiment.** Each core has a private first-level cache (L1). The two share a larger L3. The modeled line holds 64 bytes and begins at offset zero. A local access costs 4 cycles, an L3 fetch costs 36 and peer coordination costs 42. Each update adds 6 cycles. After warming both counters, 100 strictly alternating writes take 4,800 cycles together or 1,000 apart. The throughput ratio is 4.8× in this workload. The browser does no hardware timing. Real line sizes, coherence protocols and speedups depend on the machine and access pattern. [Linux kernel guide to false sharing](https://docs.kernel.org/kernel-hacking/false-sharing.html)

**Tail exam.** Only one writer is timed. A second core touches its own counter before requests 25, 50, 75 and 100. The same 100 requests are replayed after the repair. The 99th sorted time changes from 48 to 10 modeled cycles. The median stays at 10.

**Concurrency.** The executable SPSC ring transports signed 32-bit values. Head and tail are unsigned ticket counters 64 bytes apart. With shared memory, the producer fills its slot before publishing head through JavaScript Atomics. The consumer reads its slot before publishing tail. The single-thread browser simulator also works where shared memory is unavailable. The Node suite tests the shared path with a worker and 1,024 payloads. The C++ memory order, multiple-producer reservation and reclamation lessons use explicitly scheduled traces. [Circular buffers](https://docs.kernel.org/core-api/circular-buffers.html) · [C++ atomic ordering](https://eel.is/c++draft/atomics.order) · [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object) · [Hazard pointers](https://research.ibm.com/publications/hazard-pointers-safe-memory-reclamation-for-lock-free-objects)

**Matching.** Prices are positive integer ticks. Quantities are whole units. One writer owns the book. It links preallocated slots by index, sorts by price and retains arrival order at equal prices. Trades execute at the resting price. A limit remainder joins the book. A market remainder expires. A cancel identifies an open order by ID. Searches are linear in the pool size. This is a simplified price-time market. [Nasdaq price/time priority](https://nasdaqtrader.com/trader.aspx?id=tradingusequities)

**Allocation boundary.** Construction reserves all ring payloads, order slots, command records and fill reports. Push, pop, submit, enqueue and match reuse that storage. Viewing the ladder, making a detached fill receipt and rendering HTML allocate objects. Each outbound slot reserves room for a fill against every live maker. A full outbound ring leaves the book and input untouched. The pipeline is stepped by one owner in this simulator.

## Files

| File | Purpose |
| --- | --- |
| index.html, styles.css, app.js | Course navigation, layout, predictions and the cache workspace |
| lessons.js, figures/, lessons/ | Source text, diagrams and portable reading copies |
| workspaces.js, workspaces.css | Controls and views for lessons 2 through 8 |
| ring-buffer.js | SPSC ring, memory-order witnesses, competing writers and reclamation |
| orderbook.js | Fixed-pool book and two-ring matching pipeline |
| cache-sim.js | Cache-coherence, timing and percentile models |
| build-lab.cjs | Setup and per-lesson checks for your editable engine |
| tests/orderbook.test.mjs | Deterministic engine checks and the worker-thread handoff |
| studio.html, studio.js, studio.css | Five-step prediction studio that matches the five Shorts |
| films/shorts-ladder/ | Short storyboards, drawings, builder, captions, transcripts and cut measurements |
| AGENT-TRACK.md, agent-track/ | Five-rung coding-agent project: prompts, reference code, traps and tests |
