# Free to Learn: Build a WebAssembly Stack-Machine Verifier & Linear-Memory Sandbox Lab

A plug-in skips an addition and then asks to write beyond the end of its memory. Predict where it stops. By the final lesson you can check a new plug-in, repair its call and its write, and show which four bytes changed.

Open **index.html** in a modern browser. Choose a prediction to open the bytecode stepper. **Check types** follows every instruction the verifier reads. **Run values** follows the instructions that actually execute. Select a numbered step or use the arrow keys in the step group. Every repair has its own stepper.

The eight HTML pages include the engine’s computed traces. The predictions, both stepper modes, repair choices, and final exam use native HTML controls and CSS, so they also work when a browser blocks local JavaScript modules. Everything needed to take the course is in this folder. A repeating loop pauses at the engine’s 512-instruction limit. Its lesson shows the first 24 instructions and the measured total.


## Three ways in

1. **5-Step Watch & Poke Studio:** Open [`watch-and-poke/index.html`](watch-and-poke/index.html) to predict and step through stack underflows, backward loop jumps, dead code, 32-bit address wrap, and indirect call traps.
2. **Interactive Lessons (8 chapters):** Open [`index.html`](index.html) in any browser or implement `workshop/starter.mjs` across 8 chapters (`node workshop/check.mjs --all ./my-rules.mjs` and `node --test`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a WebAssembly verifier and sandbox runtime with your coding agent against seven planted escape bugs (`cd agent-track && node --test test/*.test.mjs`).

## Build your checker

From this folder, use Node.js 22 or newer. Copy the starter once and implement one function per lesson. The checker shows the input, expected output, and actual result. An untouched starter reports eight unfinished rules.

```sh
cp -n workshop/starter.mjs my-rules.mjs
node workshop/check.mjs 1 ./my-rules.mjs
node workshop/check.mjs --all ./my-rules.mjs
```

## Try your own instruction stream

Run the pure module from Node, or serve this folder locally to enable **Edit the bytecode** inside each lesson. The editor starts with that lesson’s instructions. It checks the edited program before running it. The browser keeps the inputs on this computer.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/index.html`. This works with the computer disconnected from the Internet.

```js
import { analyze } from './wasm-verifier.js';

const program = {
  results: ['i32'],
  code: [{ op: 'i32.const', value: 7 }, { op: 'i32.const', value: 3 }, { op: 'i32.add' }]
};
const { validation, runtime } = analyze(program);
console.log(validation.ok, runtime.trace.at(-1).stack);
```

## Model and verification

The teaching engine takes decoded instruction objects. It models a single function, four numeric types, structured labels, one 65,536-byte memory32 page, and a closed table of identity functions. Memory addresses are interpreted as unsigned before adding the offset and access width. An access ending exactly at the page length fits. The striped guard region in the diagram represents the first invalid addresses and has no allocated storage. The control stack includes an implicit outer function label and the function end is implicit. In this lab, alignment is expressed in bytes.

The state transition rules follow the [WebAssembly validation algorithm](https://webassembly.github.io/spec/core/appendix/algorithm.html) and [execution specification](https://webassembly.github.io/spec/core/exec/instructions.html). Lesson 7 compares the streaming checker with two passes over the example’s branch graph. The editable engine uses the streaming checker.

Run the regression suite or regenerate the packaged lessons from the course source.

```sh
node --test
node tools/lesson-source.mjs
node tools/build.mjs
```

The tests include independent comparisons with the native WebAssembly validator. The workshop’s 36 practice cases run separately against the learner’s own file.
