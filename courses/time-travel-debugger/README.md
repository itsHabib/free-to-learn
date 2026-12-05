# Build a time-travel debugger: from JavaScript state to a WebAssembly game

Build a debugger for a small deterministic JavaScript machine, then keep deepening the same tool until it can investigate a compiled WebAssembly game. Across 13 lessons you own control, inspection, stopping rules, tracing, replay, reverse state search, compact snapshots, value provenance, names and call stacks. The supplied machines are original teaching infrastructure. They have no access to native processes.

For a five-minute investigation, open the [Watch & Poke Studio](studio.html). Make a prediction, rewind the crash, then compare two runs from the same save. To build the machine behind those controls with your coding agent, start the [five-rung Node project](AGENT-TRACK.md).


## Three ways in

1. **5-Step Watch & Poke Studio:** Open `studio.html` (or `/time-travel-debugger.html`) to predict, rewind a crash, inspect recorded external inputs, and test a fix on a forked run.
2. **Interactive Lessons (13 units):** Run `node lab.mjs start project` and `node lab.mjs check project 01 --help-used none` to build a JavaScript VM debugger (Units 01–07) and compiled WebAssembly replay investigator (Units 08–13).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a five-rung record-and-replay engine with your coding agent (`cd agent-track && node --test test/*.test.mjs`).

## Entry skills and boundaries

This course is for a programmer comfortable editing/running JavaScript ES modules, writing functions and classes, using objects/arrays/Map, reading exceptions and passing quoted arguments in a terminal. The debugger assumes you can follow nested object mutation; the supplied VM defines its own instruction set. This is not a first programming course. If these prerequisites are unfamiliar, use the reduced examples and completion cases, then decide whether to review JavaScript first. No extra runtime or paid account is required.

## Start offline

Use Node.js. The local construction run uses **v26.5.1 on macOS**; other Node versions and operating systems are unqualified. No npm install, API key, paid service or internet connection is needed.

1. Open index.html for the complete reader, or read lessons/01.md.
2. In this extracted directory, run `node lab.mjs start project` once.
3. Read contracts.md and lesson 01. Edit only project/solution.mjs for target logic.
4. Run `node lab.mjs check project 01 --help-used none`. The untouched starter is expected to fail with named unfinished methods.
5. Work through lessons 01–07 and the matching checks. Run your debugger with `node debug.mjs project/solution.mjs programs/counter.json`.
6. Keep that `project/` folder. Lessons 08–13 use the WebAssembly files that `lab.mjs start` created beside `solution.mjs`, then measure your Act I debugger on Lob before replacing full-state copies with page snapshots and indexes.

Navigation stays open. The chapters are one cumulative climb, not 13 unrelated projects. You may implement and check any milestone directly; tests run cumulatively within each machine to preserve earlier behavior. Lesson 08 adapts your own Act I debugger to the compiled game, while a labelled fallback supports a learner who begins at Act II. The assistance routes supply prior layers for an independent unit attempt; the cumulative route keeps your own code.

## Act I · Make state reversible in JavaScript

01 inspector; 02 conditional loop runner; 03 memory-change investigator; 04 trace recorder; 05 replay viewer; 06 reverse state search; 07 diagnosis tool and report. Read capstone.md for the less-guided final investigation and learner-owned extension. Timings are estimates until tried by people.

## Act II · Put the debugger inside WebAssembly

- **08 A machine worth debugging.** Run the 62 WebAssembly instructions used by Lob and Lob II, compare every call with Node's engine, then measure your Act I debugger copying 131,072 memory bytes on every step.
- **09 Record and replay.** Save every answer from outside the game, replay without that outside world, and bisect memory hashes to the first divergence.
- **10 Run backwards.** Copy only changed memory pages into snapshots, then implement step back, continue back and last write.
- **11 Question a recording.** Build one replay index for last writers and the stores, arguments and initial bytes behind a value.
- **12 Stack and names.** Read function names from the binary, show the call stack, stop at named functions and attach compiler line numbers.
- **13 The ladder.** Use your debugger to find one planted bug in each of six compiled game builds within a replay budget.

Lesson 08 starts with the existing `project/`. Its blank WebAssembly files were placed there by the original `node lab.mjs start project`; no second clone or course download is needed. The type-in and supplied routes can still create a separate practice folder when you want to compare without touching your cumulative work.

## What was measured

Numbers from the worked solution on the authoring Mac, 2026-11-13. The author-only numbers check re-derives every count from the course files. Timings vary with the computer and its load, so the ranges below include both idle and busy runs.

- Agreement with Node's engine: 33 runs of both games in every mode, 37,620 calls and 34,647,332 instructions on the worked solution's machine. After every call its result, every getter and the memory hash agree with Node's.
- Part one's debugger on the real game (`node lab.mjs wall`, the fallback debugger on the worked solution's machine): a run of 1,043,331 instructions that the machine alone finishes in 20 to 500 ms (about 50 ms on the idle authoring Mac). Copying the whole state, 131,072 bytes of memory, on every step makes each step 100 to 800 times slower than the machine alone (about 240 times on the idle authoring Mac): 5 to 150 microseconds instead of 0.02 to 0.5 (about 12 instead of about 0.05). So one pass takes 5 to 150 seconds instead of a fraction of a second (about 12 seconds), and one backward question at the end of the run, with its answer 1,000 ticks back, is estimated at 1.5 to 50 hours (about 3 hours).
- Replay budgets, counted as calls to your machine's `step`: in unit 09, finding where a tampered recording parts may run three times what the worked solution runs (1,025,000 to 1,362,000 instructions on the checks' recordings). In unit 10, each backward question near the end of a 654,610-instruction run may replay 20,000 instructions, and the worked solution, with a snapshot every 1,000 instructions, needs at most 1,872.
- The ladder: the first bad writes lie 3,611 to 370,147 instructions before the end of their recordings. The worked investigations replay 278,551 to 1,308,230 instructions, and the budgets are 856,000 to 2,617,000.

## What this course does not claim

- No person has taken all 13 lessons yet. Fresh AI agents worked through each act from learner copies. Those runs show that instructions can be followed, not that the course teaches people.
- The time estimates, roughly 40 to 60 hours for Lessons 08–13, are guesses.
- Checks cover their named cases. In a test run before release, an AI agent working from API.md, the supplied files and the check output passed every check in about 27 minutes without opening a lesson. A pass shows that code met those cases, not that the learner understood the mechanism.
- The C sources of Lob and Lob II are author-only. Sightline asks learners to work out what they say from the compiled code. `targets/MANIFEST.json` lists their hashes so the author build can verify the compiled targets.

The checks run your JavaScript with your normal permissions. They are not a sandbox, so run code you understand.

`node lab.mjs question 01a` shows a prediction. `node lab.mjs predict project 01a ANSWER --help-used none` commits it before feedback; 01b is a changed case. Each coding check saves source, report, question/version, assistance and actual results in project/attempts before execution. Editing code does not revise earlier attempts. Local receipts are editable records, not credentials.

`node lab.mjs export project NEW_EXPORT_DIRECTORY` copies your code, report and attempts without overwriting an existing destination. Your project is nested at `NEW_EXPORT_DIRECTORY/project/`. Keep this course package and invoke the exported solution by its full path. For example, from this course directory after completing your project:

```sh
node lab.mjs export project ./my-debugger-export
node lab.mjs check ./my-debugger-export/project 07 --help-used "export replay"
node debug.mjs ./my-debugger-export/project/solution.mjs programs/counter.json
```

Use the help description that matches your actual assistance. No restore/import path is provided and no old receipt is promoted to current.

## Optional help and acceptance limits

own-llm.md contains a copyable critique prompt for your own account. Nothing sends your work automatically. Deterministic checks cover their named cases; diagnosis reasoning uses a rubric. Author controls are outside this package. The Node terminal course is publicly available. Independent AI learner runs are separate evidence, not a human mastery claim. Human difficulty/time trials, rendered desktop/mobile inspection and actual browser ZIP receipt remain unqualified. Node runs the full toolchain; checker.html supplies the bounded offline fallback described below, with actual browser acceptance pending.

The runner executes your trusted local JavaScript with your normal process permissions. It is not a security sandbox; run code you understand.

## Earlier-layer assistance

For Lessons 01–07, run `node lab.mjs start-for NEW_DIRECTORY NN --use-prior` to attempt a unit with completed earlier layers. For Lessons 08–13, each lesson names its `examples/start-*.mjs` route and the fallback used when Act I code is unavailable. These routes refuse existing destinations and record what was supplied in `PROJECT.json` and each check receipt. Supplied source is assistance, not hidden assessment material or a submission you can claim to have implemented. Keep and repair your cumulative project if you want your own complete artifact. No staff or model reply is required.

Human effectiveness and difficulty have not been measured. The launch route uses learner-run checks and optional critique from the learner's own account; it introduces no staffed/human-trial requirement. Independent engineering, packaging/download and actual platform acceptance remain separate.

## Browser fallback and its limits

Open checker.html for an offline code editor and on-demand worker checks using the same public criteria. It preserves all submitted code/help/results and can export source plus the complete local history. The earlier-layer button creates a separate assisted draft. It requires a browser supporting module workers, data-module imports, crypto.subtle and localStorage; actual browser route/download acceptance is still pending. This debugger fallback accepts the supplied ./vm.mjs import. Use Node for custom modules, Node-only APIs and CLI export/replay. Unsupported browser execution is an execution error, not evidence that a Node-valid debugger violates the course contract. No staffed reply or paid model is involved.

## Run the browser checker offline

In this extracted course directory, run `node serve.mjs`, then open `http://127.0.0.1:8128/checker.html`. Keep the terminal open; Ctrl+C stops it. The helper uses the same tested Node runtime as the CLI. It binds only 127.0.0.1 and serves an explicit read-only reader/checker/SVG list, never projects, directory listings or author files. No package install or internet connection is needed. If the port is already used, run `node serve.mjs --port 0` and open the exact URL it prints. The default port stays fixed so the same browser origin can retain local attempts across restarts.

Directly opening checker.html as a file displays the local-preview command and refuses check execution; editing and source/history downloads remain available. Export any existing file-page work before switching origin. Browser state is per origin: the loopback page does not automatically import or reinterpret file-page attempts. Keep the old JSON export, start a new draft at the local URL, paste your own downloaded source and declare help. All prior records retain their saved source, assessment and verdict. The Node CLI route needs no preview server.
