# The label matches, the bytes do not

You will compare files trusted by the owner with files on disk before the game starts.

A **runtime** is the code loaded to run the game. A **SHA-256 digest** is a 64-character hexadecimal fingerprint of file bytes. The owner's trusted list approves `engine.mjs` with 64 `a` characters. The file on disk has 64 `b` characters. Both use the supported label `courier-runtime-1`, so matching labels predict success. The policy returns `{ok:false, reason:'digest'}`, meaning the bytes differ. Predict the verdict, then run:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 04
```

Matching bytes and a supported label would return `{ok:true, reason:'verified'}`.

{{figure:04-integrity}}

## Compare two separate records

An approved **manifest** lists allowed file paths and their digests. An **observed inventory** comes from files read at startup. The policy receives both records and a list of supported **releases**, labels for rule sets the launcher understands.

| Record | Path | Digest prefix |
| --- | --- | --- |
| approved manifest | `engine.mjs` | `aaaa` |
| observed inventory | `engine.mjs` | `bbbb` |

The policy does not read trust from the package it is checking. A separate owner supplies the approved manifest.

## Refuse at the first failed layer

`checkPackage` checks these layers in order:

| Layer | Question | Refusal reason |
| --- | --- | --- |
| Shape | Are fields, paths, and digests valid? | `schema` |
| Release | Is the named release supported? | `unsupported-release` |
| Inventory | Are the same unique paths present? | `inventory` |
| Bytes | Does each path have the approved digest? | `digest` |

Only a full match returns `{ok:true, reason:'verified'}`. Reversing the inventory order remains valid because paths identify files.

## Keep path and byte checks separate

Equal file counts do not prove equal inventories.

```text
approved: [engine.mjs, admission.mjs]
observed: [engine.mjs, replacement.mjs]
result: inventory
```

Equal paths do not prove equal bytes.

```text
approved engine.mjs: 7f2c...
observed engine.mjs: 91a0...
result: digest
```

Safe relative paths contain letters, digits, dots, `_`, hyphens, and normal directory parts. Absolute paths and `..` parts fail the shape check.

## Exercise the startup boundary

Prepare the source task from the project directory:

```sh
cd courses/anti-cheat-engineering/project
npm run core:prepare -- integrity
```

After the pure policy passes, copy an approved runtime and run its guarded launcher:

```sh
npm run runtime:copy -- artifacts/package-trial
npm run start:verified -- --package-root artifacts/package-trial --policy artifacts/core/integrity-workspace/integrity/policy.mjs
```

Change one byte in the copy and run again. A pure verdict describes an input record. The launcher trial shows whether startup used that verdict.

## Transfer the byte rule

A supported release contains four approved files. An observed package has the same paths and label, but one digest differs. Which layer refuses it? What additional record would be needed to approve the changed file?

Digest agreement supports a claim about bytes. It does not prove who produced them or whether the rules are safe.
