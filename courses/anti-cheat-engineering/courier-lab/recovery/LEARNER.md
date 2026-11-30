# Recover a compatible code, configuration, and state set

You will select one complete recovery set and show which accepted actions disappear.

The newest snapshot has ordinal `10`, but it uses state schema `2`; the target release reads schema `1`. An **ordinal** is a saved-state order number. You may expect the newest snapshot to win. The real rule outputs the older compatible snapshot. Run `npm run core:prepare -- recovery`, enter the workspace, and save why compatibility comes before newness.

## The contract

The recovery input names `targetReleaseId` and includes releases, configurations, and snapshots.

| Record | Identity fields |
| --- | --- |
| release | `id`, package fingerprint, state schema, configuration ID and fingerprint |
| configuration | `id`, fingerprint, release ID, state schema, rule values |
| snapshot | `id`, ordinal, state schema, configuration identity, state fingerprint and state |

A fingerprint is a SHA-256 value for exact bytes. Matching names without matching fingerprints is insufficient.

## Declared target

Export `selectRecovery(evidence)` from `recovery/policy.mjs`.

Return `unknown-target` when the declared release does not exist. Do not choose another release from array position or recency.

## Compatible tuples

Then find the configuration named and fingerprinted by that release. It must point back to the release and use the same state schema. Otherwise return `configuration-mismatch`.

```text
declared target -> exact release -> exact configuration -> compatible snapshots
```

## State compatibility

A snapshot is compatible when its schema, configuration ID, and configuration fingerprint match the selected release set.

Return `no-compatible-snapshot` when none remain. Do not create a blank state.

## Snapshot order

Among compatible snapshots, choose the largest ordinal. Break a tie with the smaller snapshot ID by JavaScript code-unit order. Input array order must not change the result.

| Candidate | Ordinal | Compatible? |
| --- | ---: | --- |
| `candidate-state` | 10 | no; schema 2 |
| `baseline-ready` | 8 | yes |
| `a-ready` | 8 | yes; tie winner |

Preserve input objects. Return the selected release, configuration, and snapshot evidence with the chosen state.

## Predict the selection

Write these first answers in `predictions.json`:

1. What happens when the target release is absent?
2. Can a matching configuration name replace a mismatched fingerprint?
3. Which snapshot wins when compatible ordinals tie?

Keep explanations and later corrections in `response.md`.

## Check the selector

Run:

```sh
npm run core:check -- --assistance "none"
```

Read the first mismatch. Decide whether the failure concerns target identity, configuration identity, compatibility, or selection order. Repair that decision and preserve earlier evidence.

## Run the recovery trial

From the reference project, run:

```sh
npm run recovery:trial -- <workspace>/recovery/policy.mjs artifacts/recovery-01.json
```

The trial compares three attempts: candidate code with old state, candidate code with narrowed configuration, and full recovery from a compatible snapshot.

Inspect selected identities, restored tick, action status, cargo, score, and lost operations. A successful restore does not guarantee that the next action succeeds.

## What recovery loses

The selected snapshot can be older than the failed candidate. Later deliveries, movement, and acknowledged sequences may disappear.

```text
before restore: highest sequence 12
snapshot:       last sequence 3
reopened range: 4 through 12
```

A new branch may reuse sequence 4. A deployed design needs a **recovery epoch**, a number that changes for each branch, or a saved sequence floor.

Explain the difference between “the same action works again” and “no acknowledged action was lost.”

## Transfer and fresh practice

Apply the same selection and loss analysis to a repair service with external charges.

After feedback, complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"`. Record help used.
