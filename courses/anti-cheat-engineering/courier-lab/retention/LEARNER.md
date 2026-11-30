# Keep a small useful event export

You will filter denial events by age and count, then measure the lost detail.

At `nowTick:12` with `maxAgeTicks:4`, events exist at ticks `8`, `9`, `12`, and `13`. A tick is one server game step. You may expect tick 8 to remain because it is four ticks old. The real policy outputs only ticks `9` and `12`: the old edge is excluded and future tick 13 is invalid. Run `npm run core:prepare -- retention` and save that prediction.

## The contract

Edit `retention/policy.mjs`. Export `retain(events, settings)`.

Settings are `{nowTick,maxAgeTicks,maxEvents}`. Input events are already ordered by tick. Return a new array and leave both inputs unchanged.

An **export** is a file saved for later inspection. This policy chooses its event rows. It does not change live game state.

## The tick window

Keep an event when:

```text
nowTick - maxAgeTicks < event.tick <= nowTick
```

| Tick with `nowTick:12`, age `4` | Keep? |
| ---: | --- |
| 8 | no; old edge |
| 9 | yes |
| 12 | yes; current tick |
| 13 | no; future |

Filter by age before applying the count limit. A future row cannot displace a usable row.

## The count bound

After age filtering, keep at most `maxEvents` newest entries. The input is ordered, so take the eligible tail. Preserve order among equal ticks.

```text
eligible: A@16, B@18, C@18, D@20
maxEvents: 3
result: B@18, C@18, D@20
```

Do not sort, fill missing ticks, or combine equal-tick entries.

## Four fields only

Return each retained row with exactly:

```js
{ tick, actorId, reason, distanceSquared }
```

Build fresh objects. Extra source fields must not leak into the export. Do not delete fields from the caller's rows.

Write the edge, equal-tick cut, and field projection predictions in `predictions.json`. Put reasons in `response.md`.

## Run the policy check

Run:

```sh
npm run core:check -- --assistance "none"
```

Use the first failed criterion to separate window, count, order, shape, or mutation errors. Append the repair and keep the original answer.

## Export and deletion scope

The owner helper writes one new file with mode `0600` and returns a receipt containing its path, byte count, and SHA-256 fingerprint. It refuses an existing path or an oversize result.

Deletion checks that same receipt and removes that one unchanged file. It does not remove copies, source events, learner attempts, or checkpoints.

| Operation | Scope |
| --- | --- |
| `retention:export` | one new bounded file |
| `retention:delete` | the unchanged file named by one receipt |

## Measure two settings

From the reference project, run:

```sh
npm run retention:measure -- <workspace>/retention/policy.mjs <report>.json 4095:512:64 4095:128:16 --warmup 5 --samples 20
```

The report separates policy time from encoding time and records output bytes. Smaller output does not prove that retained evidence answers the next investigation.

Explain which detector windows remain answerable under each setting. State one query that the smaller export cannot support.

## Transfer and fresh practice

Design bounds for repair-station denials. Name the four fields you would retain and one field you would exclude.

After feedback, complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"`. Record actual help.
