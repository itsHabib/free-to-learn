# Rung 5: a nursery and the card table

## Goal

Build `rung-05-generational.mjs`: a heap with two generations.

Most objects die young. So new objects go in a small *nursery* (the YOUNG generation), and a *minor collection* traces only young objects, which is fast. Every young survivor is *promoted* to the OLD generation. A *major collection* traces everything, and runs rarely.

The minor collection does not look inside old objects. But an old object can point at a young one. If nothing records that pointer, the young object looks unreachable and is freed while the old object still points at it.

The record is a *card table*. Old objects are grouped into *cards* of `CARD_SIZE` objects. Whenever a store makes an old object point at a young one, that object's card is marked *dirty*. A minor collection treats young objects pointed at from dirty cards as extra roots, then cleans the cards. After promotion no young objects remain, so no old-to-young pointer remains.

Exports: `YOUNG, OLD, CARD_SIZE, createHeap(), alloc(heap, slots = 2), addRoot, removeRoot, writeField(heap, from, slot, to), getField, isAlive, generationOf, cardOf, dirtyCards(heap) -> sorted card numbers, minorRoots(heap), minorGC(heap) -> { promoted, freed }, majorGC(heap) -> { freed }`. `heap.objects` is a `Map` of `{ id, gen, fields, oldIndex }`; `heap.old` lists old ids in card order.

## Invariants to state to the agent before any code

1. Only an old-to-young store dirties a card, and it dirties exactly that object's card.
2. A minor collection never frees an object reachable from a root or from an old object.
3. After a minor collection no young objects remain and every card is clean.
4. No live object ever points at a freed one.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-05-generational.mjs` with the exports listed in `prompts/rung-05.md`.
>
> Before writing code, answer in two sentences: an old object O, promoted long ago and still rooted, gets a pointer to a brand-new young object Y, and then a minor collection runs. Which roots does the minor collection start from, and how does it find Y? Then repeat the invariants: (1) card marking only on old-to-young stores; (2) minor GC roots = young roots plus young children of dirty cards; (3) cards clean after minor GC; (4) no pointer to a freed object.
>
> Keep functions small, with early returns. Then run `IMPL=work node --test test/rung-05.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-05-generational.mjs` keeps the card table perfectly up to date on every store, and cleans it after every minor collection, but the minor collection starts only from the roots. Nobody reads the cards. Y is freed and O is left pointing at a freed box.

Nursery tests that root young objects directly, card-marking tests and major-collection tests all pass on the trap.

## Review gate

- `an old object's young child survives a minor GC` fails on the trap.
- The seeded test runs 30 workloads mixing allocation, pointer stores, minor and major collections, and checks that no live object points at a freed one.
- Read your `minorGC`. Point to the line that reads the card table.

## Done when

`IMPL=work node --test test/rung-05.test.mjs` passes every `rung 5 properties` test.
