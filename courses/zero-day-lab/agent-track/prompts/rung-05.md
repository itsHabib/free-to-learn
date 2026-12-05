# 5. Give a reader one grant

A supervisor stores two accepted deliveries, a map and some notes. Each reader gets a grant for one of them. A grant is an object the supervisor recognizes by identity. Predict whether a second supervisor should accept a grant from the first.

**Ask your agent** to list the decisions made at storage, grant issue, and read time. Implement `createCatalog(entries)` in `src/learner/capability.mjs`. This catalog lives entirely in memory.

Each entry is a pair `[key, framedBytes]`. Accept unique stored keys made of slash-separated, nonempty ASCII letters, digits, `_`, or `-`, at most 128 characters in total. Validate each stored frame with your receiver and retain its private payload. Reject the entire construction if a key or frame is invalid.

Implement `issue(key)` for known canonical keys and throw a range error for an unknown key. On `read(token, label)`, decode the label once, check its segments, and compare the result with the key authorized by that token. Return `{reason:'denied'}` on refusal. On success, return a fresh payload with reason “accepted”.

Run all five suites against your modules. [Audit the release decision](../src/traps/rung-05.md). For transfer, give two readers the same notes, let one change their private copy, and demonstrate what the second reader receives.
