# 2 · Can a byte be multiplied and divided without growing past one byte?

A single XOR shard cannot tell two lost drives apart. Stronger codes mix bytes with weights, so you need multiplication and division that always land back inside one byte. Ordinary arithmetic overflows: two times 128 is 256, which needs nine bits.

Storage codes use a 256-value number system written `GF(2^8)`, where every answer is again a byte. Adding is XOR. Doubling shifts the byte left one bit. If that pushes a 1 into a ninth bit, XOR the result with `0x11d` (binary `100011101`): that clears the ninth bit and keeps the answer a byte. So `64 × 2` shifts `01000000` to `10000000`, which is 128. Any other product is built from doublings, like long multiplication with XOR instead of carries: `3 × 7` is `7` XOR `7 × 2`, which is `0111` XOR `1110`, or `9`.

Start at 1 and keep doubling. You visit every nonzero byte exactly once and arrive back at 1 after 255 steps; `0x11d` is chosen so that happens. So each nonzero byte is 2 raised to some power from 0 to 254, and multiplying two bytes means adding their powers. Two lookup tables, byte to power and power to byte, make that fast.

Predict the answer to `128 × 2` before you build anything.

**Ask your agent.** “Build a table of the powers of 2 and a reverse table that gives each byte’s exponent. Before writing code, explain how many steps it takes before the powers repeat and what the code must do with zero, which is no power of 2.”

**Build.** Export `add`, `mul`, `div`, `inv` and `pow` from `agent-track/src/mine/rung-02.mjs`. Each takes and returns integers from 0 to 255. `div(a, 0)` and `inv(0)` throw a `RangeError`.

**Run.** `node agent-track/lab.mjs 02 agent-track/src/mine`. The contract compares all 65,025 nonzero products with a slow bit-by-bit multiply.

**Review gate.** The usual agent mistake wraps exponents with `% 256` instead of `% 255`. About half of all products come out wrong, but small examples such as `3 × 7` still look right. The other mistake is looking up zero in the exponent table. Ask your agent to show you `mul(0, 9)` before you trust it.

**Transfer.** Ask your agent to explain why `pow(a, 255)` is 1 for every nonzero byte and to add a test that would catch a table one entry too short.
