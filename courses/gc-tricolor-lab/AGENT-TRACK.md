# Agent track: build a garbage collector with your coding agent

Every JavaScript, Java, Go and C# program hands memory cleanup to a *garbage collector*: code that finds the boxes of memory the program can no longer reach and frees them. Get it wrong one way and memory leaks until the app dies. Get it wrong the other way and the collector frees a box the program is still using, and the program reads garbage. Chrome's V8, the JVM and Go all solve this with the same few ideas. You will build those ideas, small enough to read in one sitting.

This track is for someone who steers a coding agent, such as Claude Code, Codex or Cursor. With your agent you will build:

- *reference counting*, and the reason it leaks two boxes that point only at each other;
- a *tri-color mark-sweep* collector that traces from the program's roots without recursion;
- an *incremental* collector that does a few objects of work per frame, so the app never freezes;
- the *write barrier* that stops a pointer move from hiding a live box from the collector;
- a *generational* nursery with a *card table*, the design behind fast real-world collectors.

The heap is a JavaScript `Map` of small objects, so a test can run the program and the collector in any interleaving and check exactly what survives. It teaches how the parts fit and where they break. It is not a production collector.

## How the track works

The project is a ladder of five **rungs**, each one step deeper. Each rung has three parts:

- an **architect prompt** in `agent-track/prompts/`: the invariants to state *before* your agent writes code, then the prompt to paste;
- a **trap**: the subtle bug an unguided agent tends to write on that rung, kept as real code in `agent-track/src/traps/`;
- a **property suite** in `agent-track/test/` that must pass for correct code *and* must catch the trap.

An *invariant* is a statement that must hold after every operation, such as "nothing reachable from a root is ever freed". Stating it first gives you and your agent the same target, and gives the tests something exact to check.

Everything is plain Node.js 22 or newer. There is nothing to install. Every random choice comes from a fixed seed, so every run gives the same result.

## The ladder

Each rung matches one Short in the five-part series and one step of the browser studio.

| Rung | Short and studio step | You build | Trap the tests catch | How the tests catch it |
| --- | --- | --- | --- | --- |
| 1 | Part 1 · Abandoned Loops | A heap graph, a root set, naive reference counting, and a cycle collector | The cycle collector recursively decrements children with no record of what it released | An abandoned pair and a self-loop both point at a rooted object; the trap frees it |
| 2 | Part 2 · Three-Color Wave | Mark-sweep with white, grey and black and an explicit grey worklist | Recursive marking, and sweep that leaves survivors black | A 300 000-box list overflows the stack; cycle 2 keeps dead survivors and frees a live newborn |
| 3 | Part 3 · Slice Per Frame | `step(heap, budget)` slices and the colour rule for objects born mid-cycle | Newborns are white and late roots are not shaded | An object born and rooted during MARK or SWEEP is freed; 25 seeded programs |
| 4 | Part 4 · Hidden Arrow Swap and Part 5 · Arrow Write Guard | Dijkstra insertion barrier and Yuasa snapshot-at-the-beginning deletion barrier | The barrier paints grey but never queues, and array stores skip it | `black.f = grey.f; grey.f = null` on fields and array slots; 30 hostile programs per barrier |
| 5 | Beyond Part 5 | A young nursery, promotion, and a card table for old-to-young pointers | Minor collection starts only from the roots | An old object's young child is freed; 30 seeded workloads check for pointers to freed boxes |

Each prompt defines its terms where they first matter. The rungs share ideas, not files: rung 3 adds slices to rung 2's colours, rung 4 adds the barrier to rung 3, and rung 5 shows why real collectors split the heap by age.

## Run the reference suite

```sh
cd courses/gc-tricolor-lab/agent-track
node --test test/*.test.mjs
```

Every test passes, including the ones that prove each trap is caught. The suite takes about a second. One rung at a time:

```sh
node --test test/rung-01.test.mjs
```

Each test file has two groups. `rung N properties` runs the property suite against the module under test. `rung N trap is caught` always loads the planted trap and checks that the properties fail for it, so you know the tests have teeth. Every trap group also shows the trap *passing* the easy tests first. That is the point: the bug survives ordinary testing.

## Point the tests at a different implementation

The `IMPL` variable chooses the module under test. It can name one file or a folder holding files with the reference names. Without it, the reference is tested.

```sh
# Your own code, in a folder named work/
IMPL=work node --test test/rung-01.test.mjs

# One file
IMPL=work/rung-01-refcount.mjs node --test test/rung-01.test.mjs

# The planted trap, to watch the property suite fail
IMPL=src/traps/rung-04-barriers.mjs node --test test/rung-04.test.mjs
```

Your files use the reference names: `rung-01-refcount.mjs`, `rung-02-mark-sweep.mjs`, `rung-03-incremental.mjs`, `rung-04-barriers.mjs` and `rung-05-generational.mjs`.

## Build your own with an agent

1. Make a folder for your code inside `agent-track`, for example `work/`.
2. Open `prompts/rung-01.md`. Read the goal, the invariants and the trap yourself first.
3. Paste the architect prompt into your agent. Before you accept any code, make the agent answer the prompt's opening question in plain words. A vague answer predicts vague code.
4. Run `IMPL=work node --test test/rung-01.test.mjs`. The rung is done when every `rung 1 properties` test passes.
5. Do the review gate in the prompt yourself: read the line the trap would change and say why yours is right. Then move up a rung.

Do not open `src/reference/` until your rung passes; it is the answer key. The traps in `src/traps/` are fair to read at any time. Seeing the wrong version is part of the lesson.

## What the toy leaves out

- The heap is a `Map` of objects, not raw memory. There is no allocator, no object layout and no compaction; freeing means deleting a map entry.
- The program and the collector take turns on one thread. Real concurrent collectors also need memory fences and careful handling of the program's stack and registers as roots.
- One unit of work scans one object or sweeps one object, whatever its size.
- Rung 5 promotes every nursery survivor at once and uses one card per four old objects. Real collectors age objects over several collections and size cards in bytes.
- The browser course in this folder (`index.html`) lets you watch and poke the same ideas; this track is where you build them.
