# Retention author notes

Learners implement `retain(events,{nowTick,maxAgeTicks,maxEvents})`. The **age window** is the allowed tick span. It excludes its left edge. The policy keeps the newest count in stable order and returns only `{tick,actorId,reason,distanceSquared}`.

Preparation copies the starter file, prompt, learner guide, and response form. Keep the reference policy, fixtures, and controls outside the learner slot.

## Owner helpers

| Module | Contract |
| --- | --- |
| `fixtures.mjs` | assess visible policy behavior and input preservation |
| `store.mjs` | validate, encode, write one export, and delete by receipt |
| `measure.mjs` | build synthetic work and compare bounded settings |
| `feedback.mjs` | release keyed answers after capture |

`writeExport` refuses to replace an existing file and uses mode `0600`. Its receipt records the absolute path, byte count, kind, and SHA-256. `deleteExport` removes that unchanged regular file after checking its fingerprint.

Measurement separates policy time from encoding time. Reports contain settings, system details, timing samples, output bytes, and workload identity. They omit source events.

Example check:

```sh
node --test tests/retention.test.mjs
```

The export remains **pseudonymous data**, where a player has an ID but no name. Reducing rows or fields does not make it **anonymous**, with no link to a player, or preserve replay support.
