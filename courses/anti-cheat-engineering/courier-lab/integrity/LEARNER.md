# Verify the runtime bytes before import

You will compare an approved file list with the package that the server will load.

An approved package lists `engine.mjs` with one SHA-256 value, a byte fingerprint. A client supplies the same release name but changed bytes. You may expect the name to approve it. The real check outputs `{ok:false,reason:'digest'}` because the fingerprints differ. Run `npm run core:prepare -- integrity`, enter the workspace, and save why a label cannot replace a byte comparison.

## Follow one comparison

The **reference** is the owner-approved manifest. The **observation** is the list measured from package files now. Each file record is exactly `{path,sha256}`.

```text
reference:   engine.mjs -> 5a...91
observation: engine.mjs -> 6b...02
result: digest
```

SHA-256 text has 64 hexadecimal characters. Letter case in the hash does not matter. Path spelling does matter.

## Decide in order

Export `verifyPackage(manifest, observed, supported)`. Return `{ok:true,reason:'verified'}` or `{ok:false,reason}`.

| Phase | Check | Failure reason |
| --- | --- | --- |
| reference | exact fields and valid values | `schema` |
| supported releases | valid string list | `schema` |
| release | reference release appears in list | `unsupported-release` |
| inventory | valid, unique, equal path sets | `inventory` |
| bytes | equal SHA-256 per path | `digest` |

This order reports the first usable decision. A malformed reference cannot approve anything.

## Validate paths

A safe path names a file below the package root. It cannot start with `/`, contain `\`, `:`, control characters, empty segments, `.` segments, or `..` segments.

| Path | Valid? |
| --- | --- |
| `rules/movement.mjs` | yes |
| `../movement.mjs` | no |
| `rules//movement.mjs` | no |
| `C:movement.mjs` | no |

Reject case aliases such as `engine.mjs` and `ENGINE.mjs` in one list. Some file systems treat those names as the same file.

Do not sort the input arrays in place. Build lookup maps after validation and leave the caller's observations unchanged.

## Your editable policy

The reference lists `a.mjs` and `b.mjs`. The observation lists `a.mjs` twice with a valid hash. Predict the phase before running code.

```text
two rows do not prove two required paths
```

Write the answer in `predictions.json` and the reason in `response.md`. Then implement `integrity/policy.mjs`.

## Check the pure policy

Run:

```sh
npm run core:check -- --assistance "none"
```

Read the first failed phase and its expected and actual values. Repair that phase before later comparisons. Preserve the original prediction.

A pass covers the supplied cases. It does not prove who created the reference. If one party can change the package and approved manifest, matching hashes establish little.

## Run your policy at the actual startup boundary

Create a disposable runtime copy and start it through your policy:

```sh
npm run runtime:copy -- artifacts/package-trial
npm run start:verified -- --package-root artifacts/package-trial --policy artifacts/core/integrity-workspace/integrity/policy.mjs
```

Stop the server. Append a comment to the copied `engine.mjs`, then repeat the startup command. The old reference must refuse the changed bytes. Do not change the original runtime or approve the edited copy.

## Transfer and fresh practice

Design approval for a level with required core files and optional plug-ins. State which new bytes need review and when a missing plug-in blocks loading.

After feedback, complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"`. Keep first answers and record help.
