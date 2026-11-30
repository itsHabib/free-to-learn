# Keep a bounded event export

You will keep recent server records and copy only the fields needed for review.

An **event** is one server record with a tick and other fields. This opening compares its tick field. The source ticks are `8, 9, 12`. The rule gets `nowTick = 12`, the current server tick, and `maxAgeTicks = 4`, the history width. An age of four suggests tick `8` remains. The rule keeps `tick > nowTick - maxAgeTicks`, so its left edge is excluded. The real tick array is `[9,12]`. Predict that array, then run it:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 07
```

## Filter time before count

An event is eligible when:

```js
tick > nowTick - maxAgeTicks && tick <= nowTick
```

For `nowTick = 12` and `maxAgeTicks = 4`, eligible ticks are greater than `8` and at most `12`.

| Tick | Decision |
| ---: | --- |
| 8 | old edge, drop |
| 9 | keep |
| 12 | keep |
| 13 | future, drop |

{{figure:07-retention}}

## Apply the count after filtering

`maxEvents` is the largest number of eligible events in the output. Keep the newest events while preserving their original order.

Given eligible actor IDs `first`, `second`, `third`, `fourth`, a count of three returns `second`, `third`, `fourth`. Equal ticks retain source order. Sorting by actor ID would change the evidence.

Question: ticks `5:first`, `5:second`, `5:third`, and `6:fourth` are eligible. Which three remain?

## Project four owned fields

A **projection** creates a smaller new record. Each retained event contains only:

```js
{ tick, actorId, reason, distanceSquared }
```

The source may also hold a device label, address, or local capability. Those fields do not belong in this export. Create a new object instead of deleting fields from the source.

| Source use | Export use |
| --- | --- |
| full event remains available to its owner | four review fields leave the owner |
| caller's array stays unchanged | returned array is detached |

## Measure the real bytes

The store serializes the projected events as JSON and measures their UTF-8 bytes. It refuses output above the declared bound. A **receipt** records the written path, byte count, and hash.

Deletion checks that same path and hash before removing the file. It does not erase other copies, source events, or learner records. State that scope when reporting deletion.

Smaller output has a cost: an older event cannot support a later detector window. If the detector needs 256 ticks while the export keeps 64, the missing history cannot be rebuilt.

## Choose a bound with evidence

Run the supplied measurement at two age and count settings. Compare retained count, JSON bytes, and measured time. The samples describe this local synthetic workload. They do not establish a production tail bound.

Transfer: at `nowTick = 30`, use `maxAgeTicks = 4` and `maxEvents = 2` on ticks `26, 27, 29, 30, 31`. Write the result before running another check. Explain both exclusions.
