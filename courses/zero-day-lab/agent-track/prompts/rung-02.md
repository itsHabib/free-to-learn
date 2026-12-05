# 2. Keep the next field intact

A worker writes a payload beside a 16-byte secret seal. A one-byte marker after the seal stands for the return slot. The supervisor keeps a private copy of the seal. Predict whether the supervisor can certify every payload byte merely by finding an intact seal.

**Ask your agent** to draw these three regions and distinguish preventing a write from noticing a changed seal. Implement `openFrame(capacity)` in `src/learner/tripwire.mjs`. Reuse your first module's range check. Give each frame its own unpredictable seal and a private byte array. Initialize the marker to one.

- A capacity outside the whole-number range zero through 64 throws a range error.
- `write(offset, bytes)` accepts a byte view only when every byte fits the payload. Return true after a successful write. A refused operation returns false and changes nothing.
- `snapshot()` returns an independent inspector copy. `inspect(image)` returns one of three strings: `invalid image`, `seal changed`, or `seal intact`. Use the platform's fixed-length, timing-safe equality operation for the secret comparison.

Run the second suite. [Inspect the comparison proposal](../src/traps/rung-02.md). Point to the call that compares equal-length seals. A passing output test alone cannot establish timing behavior. Predict what happens if an inspector changes only a payload byte in their copy, then check it.
