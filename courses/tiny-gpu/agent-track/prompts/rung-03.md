# Rung 3: shared memory banks

**Goal.** Shared memory is split into 32 banks, and each bank delivers one word per cycle. Count how many cycles a warp's read or write takes, so you can see why one access pattern takes 1 cycle and another takes 32.

## Architect prompt

```text
Create rung-03-banks.mjs in my implementation directory. ESM, Node 22, no
dependencies. Restate the invariants before writing code.

Data layout
- Memory is { words: Int32Array }. Addresses count 32-bit words.
- Word w lives in bank w % 32.

Exports (the tests import exactly these)
- createSharedMemory(numWords) -> { words }
- conflictCycles(addrs, mask) -> number          addrs: 32 word addresses, one per lane
- warpLoad(mem, addrs, mask) -> { cycles, values: Int32Array(32) }
- warpStore(mem, addrs, values, mask) -> { cycles }

Invariants
1. cycles = max over banks of the number of DISTINCT word addresses that ACTIVE
   lanes ask that bank for.
2. Many lanes reading the same word is a broadcast: one word, one cycle.
3. No active lane: 0 cycles.
4. Inactive lanes are ignored completely. Their addresses are not counted or
   checked, and loads return 0 in them.
5. Stores use the same cost. If several active lanes store to one word, the
   highest active lane wins.
6. Throw if an ACTIVE lane's address is not an integer inside memory.

Test contract: node --test courses/tiny-gpu/agent-track/test/rung-03.test.mjs.
Before coding, predict the cycles for lane strides 1, 2, 32 and 33, and for all
32 lanes reading word 64.
```

## Trap to watch for

The agent counts requests per bank with `count[bank]++` for each lane. That treats 32 lanes reading one word as a 32-way conflict, when the bank sends that word once and every lane gets a copy. Strided tests still pass, because there every lane asks for a different word. The test `same-word-broadcast-is-1-cycle` catches it, and the fuzz check against brute force catches it too. A sibling bug counts lanes the mask has switched off; `inactive-lanes-excluded` catches that one. The trap module is `src/traps/rung-03-llm-bug.mjs`.

## Socratic audit gate

1. "Lanes 0 to 15 read word 0 and lanes 16 to 31 read word 32. How many cycles, and why not 32?"
2. "Why does padding a 32-wide tile to 33 words per row make a column read cost 1 cycle instead of 32?"
3. "Lane 3 is inactive and holds address -7. Show me the line that keeps that from throwing."

## Verify

```sh
AGENT_TRACK_IMPL=/abs/path/to/your/dir node --test courses/tiny-gpu/agent-track/test/rung-03.test.mjs
```

The reference is `src/reference/rung-03-banks.mjs`.
