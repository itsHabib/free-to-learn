# 1. Read a whole delivery

Each frame starts with two bytes giving its payload length, low byte first. One job receives one frame and has room for 64 payload bytes. Its input is a view into a larger batch. Predict the verdict when the last byte of a promised delivery lies just outside that view.

**Ask your agent** to propose a range check valid for empty intervals and for offsets near JavaScript's largest safe integer. Explain why it can evaluate the check before adding two caller-supplied numbers. Then implement these exports in `src/learner/frame.mjs`.

- `fits(total, offset, length)` accepts only whole, nonnegative, representable intervals inside the total.
- `parseFrame(bytes)` accepts a `Uint8Array` or Node `Buffer` backed by ordinary, unshared memory. Rejections have the single field `{reason}`. Return a reason in this order of precedence: `private bytes required`, `short header`, `over capacity`, `short payload`, `trailing bytes`, `accepted`. An accepted result also carries an owned `payload` byte array.
- `triage(records)` produces one ordered `{id, reason}` row per input `{id, bytes}`. Identical records should produce identical reports.

Run the rung 1 suite. Show which test distinguishes a short payload from spare space in the underlying batch. [Review the range decision](../src/traps/rung-01.md). For a new case, predict the result for an empty delivery whose batch still has a second frame after it.
