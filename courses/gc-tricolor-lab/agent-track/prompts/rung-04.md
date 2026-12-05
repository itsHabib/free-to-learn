# Rung 4: the write barrier that stops the lost object

## Goal

Build `rung-04-barriers.mjs`: the rung 3 collector, now allowing pointer stores while MARK runs, protected by a *write barrier*. A write barrier is a few lines that run on every pointer store and tell the collector about it.

Without one, this program step loses a live object. B is black (finished), G is grey (still to scan), and G points at a white object W:

```js
B.f = G.f;   // B now points at W, but B is finished and will not be scanned again
G.f = null;  // G no longer points at W, so scanning G will not find it
```

W is reachable from B, yet no grey object leads to it. Marking ends with W white and sweep frees it.

Two classic barriers prevent this:

- *Dijkstra insertion barrier:* when a pointer to an object is stored, shade the stored object grey. B.f = W shades W. This keeps the *strong invariant*: no black object ever points at a white one.
- *Yuasa deletion barrier (snapshot at the beginning):* when a pointer is overwritten, shade the old value grey. G.f = null shades W. Everything reachable when the cycle began gets marked.

*Shade* means both steps: colour it grey **and** push it on the grey worklist.

Objects have named fields and an array of elements, and both kinds of store must go through the barrier. Exports: `WHITE, GREY, BLACK, IDLE, MARK, SWEEP, BARRIERS, createHeap({ barrier: 'dijkstra' | 'yuasa' | 'none' }), alloc(heap, { elements }), addRoot, removeRoot, writeField(heap, from, name, to), writeElement(heap, from, index, to), readField, readElement, edgesOf(heap, id), isAlive, colorOf, phaseOf, startCycle, step, runToIdle`. Sweep frees anything that is not black.

## Invariants to state to the agent before any code

1. Every pointer store, field or array element, passes through one barrier function.
2. Shading pushes onto the worklist; a grey object is always on the worklist.
3. Under either barrier, `black.f = grey.f; grey.f = null` never frees the object it moved.
4. Under Dijkstra, no black object points at a white one at any point during MARK.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-04-barriers.mjs` with the exports listed in `prompts/rung-04.md`, starting from your rung 3 code.
>
> Before writing code, walk me through `B.f = G.f; G.f = null` with B black, G grey and W white: which line does the Dijkstra barrier act on, which line does the Yuasa barrier act on, and what exactly does each do to W? Then repeat the invariants: (1) one barrier function for every store, including array elements; (2) shade = grey + push; (3) the swap never frees W; (4) Dijkstra keeps no black-to-white pointer.
>
> Keep functions small, with early returns. Then run `IMPL=work node --test test/rung-04.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-04-barriers.mjs` makes the two mistakes that pass casual review:

- The barrier checks `target is WHITE` and paints it grey, but never pushes it on the worklist. W looks protected, but nobody scans it; marking ends with W still grey, and sweep frees it.
- Array element stores skip the barrier, because only `writeField` was wired up.

## Review gate

- The swap tests run both barriers on both a field and an array slot. The trap fails all four with `live object W was freed after the pointer swap`.
- The hostile tests run 30 seeded programs per barrier that move pointers between live objects and allocate between one-unit slices, checking after every step that nothing reachable was freed.
- A control test runs the reference with no barrier and shows W really is lost, so the setup is honest.
- Read your barrier. Point to the push.

## Done when

`IMPL=work node --test test/rung-04.test.mjs` passes every `rung 4 properties` test, and you can say which line of the swap each barrier reacts to.
