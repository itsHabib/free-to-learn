# Rung 3: collect a few objects per frame

## Goal

Build `rung-03-incremental.mjs`: the rung 2 collector cut into small slices, so a game or app keeps drawing frames while the heap is collected.

`step(heap, budget)` does at most `budget` units of work and returns. One unit scans one grey object or sweeps one object. The collector moves through three *phases*: IDLE, MARK and SWEEP. Between slices the program keeps running, and it keeps allocating.

That raises the question this rung is about: *what colour is an object born in the middle of a cycle?*

- Born during MARK: it must not be swept at the end of this cycle, so it is born BLACK.
- Born during SWEEP: it must survive this sweep and start the next cycle white. Born BLACK and added to the sweep list does both, because sweep turns black survivors white.
- A root added during MARK must be shaded grey, because the root scan already happened.

This rung has no write barrier. Storing a pointer while MARK is running throws; rung 4 makes those stores safe.

Exports: `WHITE, GREY, BLACK, IDLE, MARK, SWEEP, createHeap(), alloc(heap, slots = 2), allocColor(heap), addRoot, removeRoot, setField, getField, isAlive, colorOf, phaseOf, startCycle(heap), step(heap, budget) -> { work, phase }, runToIdle(heap, budget) -> slices`.

## Invariants to state to the agent before any code

1. No slice does more than `budget` units of work.
2. A rooted object, or one reachable from a root, is never freed, whatever phase it was born in.
3. An unrooted newborn is freed by the next cycle at the latest.
4. After a cycle every survivor is white.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-03-incremental.mjs` with the exports listed in `prompts/rung-03.md`.
>
> Before writing code, answer in three sentences: an object is allocated half way through MARK and immediately stored in a root. What colour must it be born, what happens to it at sweep if it is born white, and what must `addRoot` do while MARK is running? Then repeat the invariants: (1) budget respected; (2) never free a rooted or reachable object; (3) floating garbage lasts at most one extra cycle; (4) survivors end white.
>
> Keep state in the heap object (phase, worklist, sweep list and cursor). Keep functions small, with early returns. Then run `IMPL=work node --test test/rung-03.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-03-incremental.mjs` is the reference with two lines changed. Every object is born WHITE, and `addRoot` does not shade a root added mid-cycle. A fresh object allocated and rooted during MARK is never reached; one allocated during SWEEP is added to the sweep list white. Either way sweep frees it while a root still points at it.

The budget test passes on the trap. Slicing correctly is not the hard part; the colour of newborns is.

## Review gate

- `an object born and rooted during MARK survives` and `... during SWEEP survives` fail on the trap.
- The seeded test runs 25 programs that allocate, root and unroot between one-unit slices, checking after every operation that no root and no reachable object was freed.
- Read your `alloc`. Say what colour a newborn gets in each phase and why.

## Done when

`IMPL=work node --test test/rung-03.test.mjs` passes every `rung 3 properties` test.
