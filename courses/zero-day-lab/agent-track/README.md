# Bounded Binary Receiver & Coverage Auditor — 5-Rung Agent Track

Build a memory-safe packet receiver and branch-coverage auditor with your coding agent across five rungs: unsigned full-frame bounds validation, constant-time tag verification, defensive buffer ownership, path-sensitive coverage selection, and canonical capability grants.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/learner
TRACK_IMPL=learner node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Unsigned delivery bounds | Validating signed/unsigned header lengths against actual arrived byte count and capacity | Checking `len <= 64` on a signed header (`-4 <= 64`) or trusting claimed length past arrived bytes |
| 2 · Constant-time seal check | Adjacent-field tripwire preservation and full-length constant-time MAC comparison | Returning on the first mismatched seal byte and leaking valid tag prefixes via byte-count timing |
| 3 · Isolated buffer ownership | Copying validated payload bytes before handing slices to downstream async workers | Returning a zero-copy `subarray` view that the caller mutates after validation (TOCTOU) |
| 4 · Path-sensitive coverage | Corpus minimization preserving distinct branch-edge histories including retry paths | Deduplicating traces only by final exit state and discarding the only test exercising a retry edge |
| 5 · Canonical capability grants | Authorizing resource access strictly against canonicalized keys with single-use revocation | Checking permissions on raw display text and decoding `%2e%2e` or aliases afterward when opening storage |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Security review scenario, architect prompt, and boundary check per rung |
| `src/reference/` | Reference `frame.mjs`, `tripwire.mjs`, `snapshot.mjs`, `coverage.mjs`, and `capability.mjs` |
| `src/traps/rung-01.md … rung-05.md` | Security audit cases exposing signed-bound, early-exit timing, shared-slice TOCTOU, last-step coverage, and uncanonicalized grant bugs |
| `fixtures/desk-traces.mjs` | Deterministic packet and trace fixtures |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Boundary suites loaded via test/implementation.mjs |
