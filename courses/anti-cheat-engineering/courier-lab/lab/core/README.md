# Shared core submission runner

The runner prepares one learner workspace, captures source and response bytes, and executes trusted fixtures outside that workspace.

## Commands

```json
{
  "core:prepare": "node lab/core/prepare.mjs",
  "core:check": "node lab/core/check.mjs",
  "core:practice": "node lab/core/check.mjs --fresh"
}
```

Preparation copies only learner files listed in the unit description. It refuses an existing destination. Each captured attempt includes prompt identity, source hashes, response, help note, result, and later check details.

## Unit boundary

Single-file units name a starter file and policy path. Capstone also names a scenario starter and client. Captured execution paths must stay inside the attempt tree.

Trusted fixtures import captured policy code. They do not copy author solutions or controls into the learner slot.

If a check stops, preserve the workspace and run:

```sh
node lab/core/recover.mjs "/absolute/path/to/the/workspace" --stopped
```

Recovery records the stopped run. It does not replace earlier attempts.
