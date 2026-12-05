# Rung 2: tri-color mark-sweep with a worklist

## Goal

Build `rung-02-mark-sweep.mjs`: a stop-the-world collector that paints objects three colours.

- *White*: not reached yet. At the end of marking, white means garbage.
- *Grey*: reached, but its outgoing pointers are not checked yet. Every grey object sits on the *worklist*, the to-visit list.
- *Black*: reached, and every outgoing pointer checked.

*Mark* shades the roots grey, then repeatedly takes a grey object, shades its white children grey and turns it black, until the worklist is empty. *Sweep* frees every white object and turns every black survivor back to white, ready for the next cycle.

Exports: `WHITE, GREY, BLACK, createHeap(), alloc(heap, slots = 2) -> id, addRoot, removeRoot, setField(heap, from, slot, to | null), getField, isAlive, colorOf, mark(heap), sweep(heap) -> freed ids, collect(heap) -> { freed, survivors }`. `heap.objects` is a `Map` of `{ id, fields, color }`; `heap.roots` is a `Set`.

## Invariants to state to the agent before any code

1. Marking never recurses: heap depth must not reach the call stack. A 300 000-box linked list marks fine.
2. When marking ends, nothing is grey.
3. After sweep, every survivor is white.
4. After any number of cycles, the objects alive equal exactly the objects reachable from the roots.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-02-mark-sweep.mjs` with the exports listed in `prompts/rung-02.md`.
>
> Before writing code, answer in two sentences: what colour is a survivor right after sweep, and what goes wrong in the *second* collection if it is left black? Then repeat the invariants: (1) mark uses an explicit array as the grey worklist, never recursion; (2) shade means "if white, colour grey and push"; (3) sweep frees white and resets black to white; (4) after every cycle, alive equals reachable.
>
> Keep functions small, with early returns and at most two levels of nesting. Then run `IMPL=work node --test test/rung-02.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-02-mark-sweep.mjs` makes the two mistakes agents make most often here:

- *Recursive mark.* A depth-first `visit(child)` is the shortest code, and it overflows the call stack on a long linked list.
- *No reset.* Sweep frees white objects but leaves survivors black. In the next cycle mark skips every black object. Old survivors that lost their last pointer are never freed, and a new object reachable only through an old survivor is never reached, so it is freed while live.

Both bugs pass a single small collection, which is the only test many agents write.

## Review gate

- `marks a 300 000-box linked list` fails on the trap with `Maximum call stack size exceeded`.
- `cycle 2 frees an object that survived cycle 1` and `cycle 2 keeps a new object` fail on the trap.
- The seeded test runs 20 workloads of 12 cycles against a breadth-first reachability oracle.
- Read your sweep. Point to the line that turns a survivor white.

## Done when

`IMPL=work node --test test/rung-02.test.mjs` passes every `rung 2 properties` test.
