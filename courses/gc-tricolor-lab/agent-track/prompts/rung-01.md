# Rung 1: count arrows, watch a cycle leak, then trace from the roots

## Goal

Build `rung-01-refcount.mjs`: a small heap of objects that point at each other, a *root set*, naive reference counting, and a cycle collector.

An *object* here is a box with a few pointer *fields*. A *root* is a pointer the running program holds directly, such as a local variable. An object is *live* if you can reach it by following pointers from a root. Everything else is *garbage*.

*Reference counting* stores, on each object, how many pointers aim at it. When the count reaches zero, the object is freed and its own pointers are released. It is quick and local. It also fails on a *cycle*: two abandoned objects that point only at each other keep each other's count at one forever.

Exports: `createHeap(), alloc(heap, slots = 2) -> id, addRoot(heap, id), dropRoot(heap, id), setField(heap, from, slot, to | null), getField, refCount(heap, id), isAlive(heap, id), reachable(heap) -> Set, leaked(heap) -> sorted ids, collectCycles(heap) -> freed ids`.

The heap shape the tests read: `heap.objects` is a `Map` from id to `{ id, fields, rc }`, `heap.roots` is a `Map` from id to how many times it is rooted, and `heap.freedLog` lists every id ever freed.

## Invariants to state to the agent before any code

1. Every object's count equals its root holds plus the number of fields that point at it.
2. Each object is freed at most once.
3. Dropping the last root of an acyclic chain frees the whole chain, however long.
4. `collectCycles` frees exactly the objects no root can reach, and leaves every live object with its true count.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-01-refcount.mjs` with the exports listed in `prompts/rung-01.md`.
>
> Before writing code, answer in two sentences: an abandoned pair A and B point at each other, and A also points at a live object L. When the cycle collector frees A and B, how many times must L's count go down, and what stops it going down twice? Then repeat these invariants to me: (1) a count equals root holds plus pointing fields; (2) nothing is freed twice; (3) a 100 000-link chain frees without overflowing the call stack, so release uses a worklist, not recursion; (4) `collectCycles` first finds what is reachable from the roots, then frees everything else once, giving back only the counts that garbage held on live objects.
>
> Keep functions small, with early returns and at most two levels of nesting. Then run `IMPL=work node --test test/rung-01.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-01-refcount.mjs` writes the cycle collector most agents reach for: for each leaked object, recursively decrement its children and free anything that reaches zero. It keeps no record of what it already released.

Inside a cycle the recursion walks back into the object whose children it is still looping over. The edge from the island to the live object L is given back twice. L reaches zero and is freed while a root still holds it. A self-loop (an object pointing at itself) does the same.

## Review gate

- `the cycle collector frees islands once and keeps every live object` fails on the trap with `live object L was freed by the cycle collector`.
- The leak tests pass on the trap. A test that only shows the leak cannot see a broken fix.
- Read your `collectCycles`. Point to the line that guarantees each garbage-to-live edge is given back exactly once.

## Done when

`IMPL=work node --test test/rung-01.test.mjs` passes every `rung 1 properties` test, and you can explain why tracing from the roots sees what counting cannot.
