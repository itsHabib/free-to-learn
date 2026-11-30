# Predict owner time and reconnect behavior

You will model which inputs and game steps the server processes during delay and reconnects.

A client sends **east**, the direction that raises horizontal position, with `sentAtMs:0`. The server receives it at tick 3. `sentAtMs` is the client's claimed send time. You may expect three earlier **movement steps**, position changes during ticks. The real engine outputs no movement until tick 4 because receipt occurs at tick 3. Run `npm run core:prepare -- timing`, enter the printed workspace, and save why owner receipt time wins.

## Separate the clocks

A **receipt** is an input reaching the server. A **processed tick** is one game step the server performs. An **actor** is one player. A **connection binding** links a client label to one server actor.

| Value | Owner |
| --- | --- |
| `sentAtMs` | client claim; cannot grant motion |
| receipt tick | server; admits or refuses input |
| `nowMs` | server clock sample |
| processed tick | server simulation state |

Admission stores a newer sequence and sets **expiry**, the last active tick, to the current tick plus four. Position changes on later processed ticks.

## Four processed ticks

Input admitted at tick `T` can move on `T+1` through `T+4`. It stops at `T+5` unless a newer sequence renews the window.

```text
receipt at 3 -> active ticks 4, 5, 6, 7 -> stopped at 8
```

## Retries and reordering

A duplicate or older sequence is `stale`. It changes neither direction nor expiry. A new input after a gap starts a new window and does not restore missed steps.

## Owner clock

The clock keeps **fractional time**, milliseconds left below one tick, between samples. One tick costs 50 ms. A **callback** is one clock update. Each callback processes at most five ticks, drops extra whole ticks, and increments `overruns` once when it drops work.

```text
sample 26 ms: 0 ticks, remainder 26
sample 51 ms: 1 tick, remainder 1
```

Dropped ticks do not move actors. Two samples at the same millisecond process nothing.

A **monotonic clock** measures elapsed time within one process. A reading of 170 ms before restart and 20 ms after restart use different origins. Those numbers cannot reveal time spent restarting.

## Connection recovery

`disconnect` blocks later input delivery but leaves the actor stored. Already admitted movement stops on schedule. `resume` restores the same binding, actor, sequence, and expiry.

A fresh `join` creates another actor. It does not replace the disconnected actor. Retrying the old sequence after resume remains stale.

| Action | State effect |
| --- | --- |
| disconnect | mark binding offline |
| offline input | return `offline`; admit nothing |
| resume | mark same binding online |
| fresh join | create next actor at x `1000` |

## The contract

Edit `timing/policy.mjs`. Export `predictTiming(record)` without file, network, or real-time calls.

The record has `schema:1`, `startMs`, and up to 80 labelled actions. Actions are `join`, `input`, `sample`, `disconnect`, or `resume`.

Return `{ok:true,checkpoints}`. Add one checkpoint after every action:

```js
{
  label, tick,
  actors: [{id, connection, connected, lastSeq, expiresAt, x}],
  receipt, clock
}
```

Only input actions have `{status,tick,seq}` in `receipt`. Only sample actions have `{ticks,dropped,overruns,remainder}` in `clock`. Use `null` elsewhere. Keep direction private and do not mutate the record.

## Build four traces

1. Use only samples to verify remainder, tick cap, and overruns.
2. Add one actor and cross its inclusive expiry edge.
3. Add duplicate, older, offline, resumed, and fresh-join inputs.
4. Confirm that later actions cannot mutate earlier checkpoint objects.

Put first predictions in `predictions.json` and explanations in `response.md` before checking.

## Check and repair

Run:

```sh
npm run core:check -- --assistance "none"
```

The first mismatch names a checkpoint and expected field. Decide whether it comes from clock arithmetic, admission, expiry, or identity. Append the repair and keep the original answer.

After a captured check, complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"`. Record actual assistance.
