# Free to Learn: Build a Compiler Register Allocator & Graph-Coloring Spill Lab

Open **index.html** to take the eight lessons. Everything needed by the browser is in this folder. **lesson-notes.html** contains the illustrated reading companion.

The opening loop normally reads a sample and writes a result. Keeping a debug value across two crowded instructions changes which values fit in four registers. Predict first, then compare the assignments and the charged instructions. Later lessons use different programs, including a transfer case with two loops.

## Run the checks

Verified with Node.js 26.5.1. The test suite uses the built-in runner and assertion plans.

```sh
node --test
node tools/build-runtime.mjs --check
node tools/figures.mjs --check
node tools/build-notes.mjs --check
```

`node --test` includes a static content-policy scan (`script-src 'self'`, `style-src 'self'`: no inline scripts, style attributes or handler attributes). To preview under that policy, run `node tools/serve.mjs` and open http://127.0.0.1:4173/. The browser sweep clicks every lesson control at 390px and 1280px and fails on any page error, console error, policy violation or horizontal overflow:

```sh
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs node tools/browser-sweep.mjs
```

The allocator lives in **allocator-engine.js** and exports pure ES module functions. **fixtures.js** supplies the editable example programs. After changing either source, run `node tools/build-runtime.mjs` to refresh the classic script used by the offline HTML. After editing lesson sheets or illustrations, run `node tools/figures.mjs` and `node tools/build-notes.mjs`.

## What the lab counts

The model charges each distinct spilled input read and spilled destination write on an instruction, plus explicit slot accesses. A block at depth zero runs once in this model. Each additional level multiplies its visit weight by ten. Inputs can reside in memory or use temporary hardware outside the four registers being assigned. The counter measures modeled memory operations. It does not model cache timing or a target machine's instruction selection.

The scan uses one enclosing interval per name. The graph explores conflicts, optionally joins move partners, removes and restores nodes, and records each decision. Splitting saves an unused value before a selected loop and reloads a newly named range at its exit. The trace charges both boundary accesses.
