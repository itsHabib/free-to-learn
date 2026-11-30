# Recover a compatible state

You will select matching code, configuration, and saved state, then measure what the restore loses.

A **snapshot** is saved server state. `new-wrong-config` has `ordinal = 10`; `ready` has `ordinal = 3`. An **ordinal** is its saved order number. You may pick `new-wrong-config`. The rule first keeps snapshots whose configuration ID, configuration hash, and state format match the target code. It then picks the largest ordinal; tied ordinals use the smaller ID. The output is `ready` because only it matches. Predict, then run it:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 08
```

## Resolve the declared target

A **release** names code bytes, the required configuration, and a state format. A **configuration** is the server rule set. A **snapshot** is saved server state. Each hash identifies the exact bytes or values it represents.

Start with `targetReleaseId`. If no release has that ID, return `unknown-target`. Do not fall back to another release because it has newer state.

{{figure:08-recovery}}

## Match the tuple

A **compatible tuple** contains one release, its named configuration, and a snapshot written for both. Match these fields before comparing snapshot order:

| Link | Required equality |
| --- | --- |
| release to configuration | ID, release ID, hash, state format |
| configuration to snapshot | configuration ID and hash |
| release to snapshot | state format |

A missing or altered configuration returns `configuration-mismatch`. No matching snapshot returns `no-compatible-snapshot`.

Do not rewrite a snapshot's fields to make it fit. Selection returns identities. The recovery runner verifies and loads their owned values.

## Choose newest among compatible snapshots

Choose the largest ordinal only after filtering. If two compatible snapshots share an ordinal, choose the smaller ID by JavaScript code-unit order.

| Snapshot | Ordinal | Configuration | Eligible? |
| --- | ---: | --- | --- |
| `ready` | 3 | baseline | yes |
| `new-wrong-config` | 10 | candidate | no |
| `older` | 1 | baseline | yes |

Question: reverse this input array. Which ID should still win, and why?

## Test behavior after loading

A selected identity is not a completed recovery. The runner loads the release, configuration, and snapshot. It then sends a legal action through the normal engine.

Record these facts separately:

| Fact | Meaning |
| --- | --- |
| restore accepted | the tuple loaded |
| action applied | the engine accepted the next action |
| lost score | score removed by the older snapshot |
| reopened sequences | client sequence numbers forgotten by the snapshot |

The course trial restores `baseline-ready`, applies pickup, and reports one lost score. The result demonstrates its owned case. It does not promise a safe restore with shared money or two clients acting at once.

## Name the lost branch

Restoring an older snapshot removes later moves and actions. It can also create **reopened sequences**, request numbers the failed branch had already accepted. A deployed design needs a recovery generation or retained sequence floor before reusing those numbers.

Transfer: two compatible snapshots share ordinal `8` with IDs `z-ready` and `a-ready`. A wrong-format snapshot has ordinal `11`. Predict the selection. Then state which fact still needs an engine test after loading.
