# Rung 4: The linear-memory wall

**Goal:** a memory where no load or store can reach a byte outside the sandbox, however large the address, and a `memory.grow` that respects its cap.

A Wasm program gets one **linear memory**: a single run of bytes numbered from 0, sized in **pages** of 65,536 bytes. Each load or store gives an **address** from the stack, a fixed **offset** written in the instruction, and a **width** (4 bytes for `i32`). The bytes touched start at address plus offset. A verified program can still compute any address, so this check runs every time. If any byte would fall past the end, the engine stops the program with a **Wasm trap** (a run-time error that halts the program before the access).

## Architect prompt (paste to your coding agent)

> Build `src/mine/runtime.mjs` exporting a `Memory` class with `load(addr, offset, width)`, `store(addr, offset, bytes)`, `grow(delta)` and a `pages` getter, using the constructor `{ pages, maxPages }`. Before writing code, answer: (1) the largest possible value of address plus offset plus width, and whether a JavaScript number holds it exactly; (2) how you read an address that arrives as a negative 32-bit integer; (3) what `grow` returns when it would pass `maxPages`, and what it changes then. Do not use `| 0` or `>>> 0` on the sum.

## Contract

- The whole span from start to start plus width must fit inside the memory, checked in exact arithmetic.
- The address and offset are read as unsigned 32-bit numbers, so a negative address is a huge one.
- A failed check stops the access before any byte changes.
- `grow` returns the old page count, or `-1` with no change if the new size would pass `maxPages`. A 32-bit memory has at most 65,536 pages.

## Review gate: the agent trap

Agents often write the check as `((addr + offset + width) | 0) <= size`. `| 0` keeps only the low 32 bits, so address `0xFFFFFFFC` plus offset 8 wraps around to 4, passes the check, and the write lands on byte 4 of the sandbox. See `src/traps/rung-04-wrapped-bounds.mjs`.

Ask your agent: *"Address `0xFFFFFFFC`, offset 8, width 4, one page of memory. Walk me through your check with those numbers. Which byte would the trap version write?"*

## Verify

```sh
WASM_IMPL=src/mine node --test test/rung-04.test.mjs
```
