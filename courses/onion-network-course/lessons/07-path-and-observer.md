# 7. Choose a Path and Bound the Observer

You will implement `selectPath` in `observatory/learner/solution.mjs` and separate one relay's neighbor view from the full trace.

## Why one middle relay sees less than the operator

In Act II (`observatory/`), all hops run inside one process so you can inspect each observer view side-by-side. On `client -> cedar -> birch -> maple -> archive`, `cedar` is the **entry** (first relay), `birch` is the middle, and `maple` is the **exit** (final relay before `archive`).

```js
// Restricted per-relay view vs full trace:
// birch sees: { previous: 'cedar', next: 'maple', payload: '[encrypted inner packet]' }
```

![Relay local view vs operator view](figures/07-path-and-observer.svg)

**Commit prediction `p1`:** For `client -> elm -> ash -> cedar -> archive`, give `ash`'s `[previous, next]` neighbors as a JSON array. From `observatory/`, run `node tools/practice.mjs p1` before reading its notes.

## Filter offline and failed relays before deduplicating

The supplied `directory()` holds `{ id, online }` rows (`cedar`, `birch`, `maple`, `elm`, `ash`). An offline row or an ID in `failedIds` cannot be used. Repeated IDs cannot fill two hops because two rows for `oak` still name one program.

```js
// Filter online && !failedIds first, then keep unique IDs
const usable = relays.filter(r => r.online && !failedSet.has(r.id));
```

If fewer than `length` distinct usable IDs remain, throw `LabError('NO_PATH')` with `requireThat`. Never mutate the `relays` array so recovery sees the original records.

**Commit practice `q1`:** A directory lists `oak` online, `pine` offline, `yew` online, `oak` online, `birch` online. `yew` has failed. How many distinct usable relay IDs remain? Run `node tools/practice.mjs q1`.

## Build selectPath and test operator scope

Implement `selectPath(relays, failedIds = [], length = 3)` in `observatory/learner/solution.mjs`. Read [PROTOCOL.md](../observatory/PROTOCOL.md) and [CAPSTONE.md](../observatory/CAPSTONE.md).

From `observatory/`, run:

```sh
node tools/lab.mjs check 1
```

Three distinct names do not prove three independent operators. On a real network, relay control and metadata decide who links traffic.

**Commit application `t1`:** Your three distinct relay IDs are `A`, `B`, and `C`. One operator controls `A` and `B`; another controls `C`. How many distinct operators does the path have? Run `node tools/practice.mjs t1`, then continue to [8. Bind Context and Nonces Outward](08-outward-layers.md).
