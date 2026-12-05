# Rung 1 · Fixed-point arena, checksum and snapshot ring

## Goal

Build `arena.mjs`: a two-fighter arena that gives the same result on every computer, a checksum that proves it, and a ring that keeps the last few frames' snapshots for rewinding.

**Fixed point** means every position and speed is a whole number of sub-units. Here 1 pixel is 256 sub-units, so a speed of 2.5 pixels a frame is stored as 640. Whole numbers add the same way on every machine; floating-point fractions can round differently.

## Architect prompt

Paste this into your agent before it writes code:

```
Write agent-track/mine/arena.mjs, a plain Node 22 ES module with no dependencies.

Rules the code must keep:
1. Every number in the game state is an integer. 1 pixel = 256 sub-units (export SUB = 256).
   No division that can produce a fraction; use Math.sign, Math.min, Math.max, >> and whole constants.
2. step(state, inputs) MUTATES state in place and returns it. inputs is [p0Held, p1Held],
   each a 4-bit mask: LEFT=1, RIGHT=2, UP=4, ATTACK=8 (export these). step adds 1 to state.frame.
3. The same state and inputs always give the same next state. No Date, no Math.random, no
   iteration over object keys whose order could change.

Data layout:
  state = { frame, fighters: [fighterA, fighterB] }
  fighter = { x, y, vx, vy, hp, facing, cooldown, hits }   // all integers
  export FIELDS = ['x','y','vx','vy','hp','facing','cooldown','hits'] (serialization order)
  export initialState(): fighters at 80 px and 240 px, facing each other, hp 100.
  Physics: walk 2 px/frame, jump when on the floor and UP held, gravity, knockback that
  decays to 0, bodies push apart instead of passing through, an attack with a cooldown that
  hits when facing the target and within reach.

Checksum:
  export fnv1a(bytes): FNV-1a 32-bit (offset 0x811c9dc5, prime 0x01000193, Math.imul, >>> 0).
  export serialize(state): frame, then each fighter's FIELDS in order, each as a little-endian
  int32. Throw TypeError on any non-integer. export checksum(state) = fnv1a(serialize(state)).

Snapshot ring:
  export class SnapshotRing(capacity): save(frame, state), has(frame), load(frame).
  It holds the last `capacity` saves (slot = frame % capacity). load returns undefined for a
  frame it does not hold. A saved snapshot must never change after save(), even though the
  caller keeps mutating the live state, and load() must return a copy the caller can mutate.

Test contract: FP_IMPL=mine node --test agent-track/test/rung-01.test.mjs must pass.
Show me the plan and the clone strategy for the ring before writing code.
```

## The trap

The ring saves a **shallow copy**, such as `{ ...state }`. The top-level object is new, but `fighters` is still the same array holding the same fighter objects as the live state. The next `step()` moves the live fighters, and the "saved" frame moves with them. A rewind then loads the present instead of the past. Nothing crashes; the replay just lands somewhere slightly wrong.

An agent writes this because spread looks like a copy and the state object is small. Spread works for flat objects, and most examples it has seen are flat.

## Review gate

- In `save`, find the copy. It must copy the `fighters` array and each fighter (for example `fighters.map(f => ({ ...f }))` or `structuredClone`). `{ ...state }` or `Object.assign({}, state)` alone fails.
- Check `load` also returns a copy, not the stored object.
- Check no float creeps in: search the diff for `/`, `0.` and `Math.round`.
- Tests that catch the trap: `ring snapshots survive later live mutation` and `rewind and resimulate reproduces the straight run`.

## Done when

```
FP_IMPL=mine node --test agent-track/test/rung-01.test.mjs
```

reports `fail 0`.
