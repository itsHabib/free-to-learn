# Start from a fresh clone

Run these commands from the cloned repository. Use already-installed Node 26.x
(observed 26.5.1) and Python 3 (observed 3.14.6) on macOS arm64. Minimum versions
and other profiles retain their course qualifications. No installer, account,
hosted provider or private Ivy checkout is needed for these terminal routes.
Run only trusted local course/learner code. Expected TODOs are incomplete starter
work, not successful exercises; missing dependencies/import errors are failures.

| Course directory | Setup | First check |
| --- | --- | --- |
| `courses/time-travel-debugger` | `node lab.mjs start project` | `node lab.mjs check project 01 --help-used none` |
| `courses/recoverable-storage` | `node lab.mjs start project` | `node lab.mjs check project 01 --help-used none` |
| `courses/small-llm-runtime` | `node lab.mjs start work` | `node lab.mjs check 01 work --help-used none` |
| `courses/firmware-forensics` | `python3 work.py 001-first` | `python3 check_core.py --stage parser attempts/001-first` |
| `courses/adaptive-decision-engine` | `node lab.mjs start work` | `node lab.mjs check 01 work --help-used none` |

Read each course's README, API/contracts and lessons. Implement your own source,
then finish every unit and capstone and exercise its documented export/recovery
route. Preserve first failures, snapshots, help and later revisions. Supplied
earlier-layer support/worked examples remain labelled assistance. No completed
learner implementation, private reference or attempt history is supplied here.

Debugger/Storage exports contain `EXPORT_DIRECTORY/project`; retain the original
course package and pass that nested project path to the checker/client. Adaptive
new sessions use source-text table formats 2/3 and keep all attempts; use current
tools to read format 3. Keep an
original export and import into a new directory. Firmware reasoning export is
qualified manual selected JSON; automatic file download is not supported. Its
original 28/30 journal history and clipboard/file-save qualification are unchanged.
Browser/local-server routes are not exercised by this terminal rehearsal.

## Inside the Shot

Use Apple Silicon macOS and the documented Python profile, not portable Python
alone. From the clone, enter courses/inside-the-shot, read START-HERE.md and
SETUP.md, and run python3 check_packet.py. Preserve Git executable modes. Follow
the seven public project folders m01-m07, CAPSTONE.md and RECOVERY.md. Supplied
targets/listings need no Ivy checkout, compiler, account or Ghidra installation.
Optional instructor-only assessment is not included in this learner edition.

## Compiler and Optimizer

Enter courses/compiler-optimizer. Run node cli.mjs start work, then
node cli.mjs lesson 01 and node cli.mjs check 01 work --help-used none.
Implement work/optimizer.mjs through01-09 and the cumulative optimization and
miscompilation investigation. The first TODO is expected. Follow README.md for
export/restore and preserve all original code/help/results before revising.

## Anti-cheat Engineering (beta)

Enter courses/anti-cheat-engineering and read README.md, then enter courier-lab.
Use Node22+; npm start opens the printed loopback /learn route. No npm install
is needed. Prepare your own source exercises with lab:prepare/order:prepare/
core:prepare. Preserve predictions, help, first failures and all artifacts.
Its Git publication has safe offline/setup checks; the real HTTP/browser
learner route remains not newly qualified. Labelled public controls/reference
examples are assistance. Recovery details and absolute-path limits are explicit
in its README. Existing browser introduction and ZIP remain available.

## Six additional terminal projects

These directories preserve the validated learner starters, not completed answers.
Use installed Node26.5.1; portable Sandbox also needs installed Rust/Cargo and
Python3. Run from each listed directory and follow its own README and contracts.

| Course | Git directory | First commands |
| --- | --- | --- |
| Tiny Browser | courses/tiny-browser-engine | node tools/lesson.mjs M1; node tools/check.mjs public/starter.body.js M1 |
| Portable Sandbox | courses/boundary-lab | cargo run --offline --locked -- status; cargo run --offline --locked -- demo |
| Advanced Storage | courses/advanced-storage | node lab.mjs doctor; node lab.mjs start work; node lab.mjs check work 01 --help-used none |
| Blockchain | courses/blockchain-laboratory | node lab.mjs start; node lab.mjs lesson 01; node lab.mjs check 01 |
| Onion | courses/onion-network-course | cd observatory; node tools/lab.mjs check 1 --help-used none; follow the root map before the process project |
| Agent League | courses/game-playing-agent-league | node cli.mjs doctor; node cli.mjs list; node cli.mjs check 1 |

Each unfinished check should report its named TODO, not a missing import/tool.
Tiny Browser's TERMINAL.md covers own-page rendering and session export/restore.
Storage provides node lab.mjs export; Agent League provides CLI export/import.
For portable Sandbox, Blockchain or the Onion process project, preserve the whole
matching course directory and learner work using ordinary file backup. The process
course has no automatic attempt history or live-key migration. BACKUP-AND-RESTORE.md
gives a non-overwriting terminal copy route; it is not a new built-in course command.
Browser workbenches, native Linux confinement, real TCP/anonymity and hardware
durability remain outside these supported terminal claims.

## Sightline and two part-two courses

These three terminal courses need only installed Node. They were tested with
Node 26.5.1 on macOS arm64. Run each command from the listed directory and follow
that course's README and API.md. The untouched starter's first check should fail
with a named "not written yet" message, not a missing import or tool.

| Course | Git directory | Setup | First check |
| --- | --- | --- | --- |
| Sightline | courses/sightline | node lab.mjs start ./work | node lab.mjs check 01 ./work |
| Time-travel Debugger, part two | courses/time-travel-debugger-part-two | node lab.mjs start project | node lab.mjs check project 08 |
| Anti-cheat Engineering, part two | courses/anti-cheat-engineering-part-two | node lab.mjs init project | node lab.mjs check project 12 |

The two part-two setups above make a blank project. Each of their lessons also opens
with a route command, node examples/start-chapter.mjs project write (type in the
important parts) or node examples/start-chapter.mjs project supplied (start from
working code). A route command makes the project folder itself and refuses one that
exists, so choose a route in the first lesson before you run a setup command.

Sightline's README also has you run node lab.mjs serve and read the lessons in a
browser. That page was opened once for this release. Its optional live decision model
needs Ollama, and no check uses it. Your work lives in each course's work/ or
project/ folder. None of the three has an export command, so keep your own copy
of that folder.

## JIT compiler and live query engine

Install Node.js 22 or newer. In a clone or fork, enter one of these folders and
run the commands there. Each starter needs your implementation before the first
check can pass.

| Course | Git directory | First commands |
| --- | --- | --- |
| JIT compiler | [courses/jit-compiler](courses/jit-compiler) | `node lab.mjs init`, `node lab.mjs demo --worked`, `node lab.mjs reader` |
| Live query engine | [courses/live-query-engine](courses/live-query-engine) | `node lab.mjs init`, `node lab.mjs reader` |

Open the printed local link and start with lesson 01. The course READMEs explain
how to push your implementation and keep attempts private. To run the complete
worked capstone, start in the live query course and run `node lab.mjs compare
--worked`. Download both ZIPs into the same parent directory if you want the
capstone without Git.

## Build a world in one file

Open [lesson 1](courses/one-file-world/lessons/01.md). From `courses/one-file-world`, run `node lab.mjs start project write` to implement the camera functions. The supplied route starts with working code. Each later lesson adds one layer to your island and keeps your earlier project files.

## Quantum Link Lab

Follow the [project setup](courses/quantum-link-lab/README.md), enter `courses/quantum-link-lab`, and run `python3 lab.py demo`. Open `index.html` for the Bell game and `teleport/index.html` for the receiver incident.

## Frame Perfect

Install Node.js 22 or newer and enter `courses/frame-perfect`. Read lesson 01 with `node lab.mjs lesson 01 ./work`; its first step has you run `node lab.mjs start ./work`. Each module begins with a route command, for example `node lab.mjs route 01 write ./work`, and `node lab.mjs check 01 ./work` runs its checks. The untouched write route's first check fails with a named "readMovie: not written yet" message. Your work lives in `work/`; keep your own copy of that folder. `node lab.mjs view --level level1 ./work` opens the movie player and recorder in a local browser page.

## Build a tiny GPU

Install Node.js 22 or newer and enter `courses/tiny-gpu`. Run `node lab.mjs start project` to make your project, then read lesson 1 with `node lab.mjs lesson 1`. Each unit begins with a command that picks your route through it: `write` (type the functions yourself), `supplied` (start from working functions and study them) or `ai` (brief an AI agent), for example `node lab.mjs next project 1 write`. `node lab.mjs check 1` runs the unit's checks. On the untouched starter each check reports WAIT with "not written yet" until you write its function. Your work lives in `project/`; keep your own copy of that folder. From unit 4, `node lab.mjs compare 4` prints a local address. Open it in a browser with WebGL2 to draw the same scene with your browser's GPU. `bench/index.html` is a page of two short exercises run with lesson 1's rasterizer, the code that turns a triangle into pixels. Browsers won't load its modules straight from a file, so serve the course folder with any local web server, for example `python3 -m http.server`, and open the page through it.

## Read the wire

A capture file stores the packets that carried a conversation. Build the program that can put that conversation back together. With Node 22 or newer, open the course folder and inspect the first four bytes in four capture files:

```sh
cd courses/packet-analyser
node examples/01-bytes.mjs
```

Compare the four byte sequences. Choose a project route in the [course README](courses/packet-analyser/README.md#start), then run `node lab.mjs lesson project 1`. The lab saves your prediction before it shows what happens. All the traffic in these files was generated for the course.

## Specialist Cascade Lab

Install Node.js 22 or newer and enter `courses/specialist-cascade-lab`. Run the constraint guard, counterfactual repair, spatial patch comparison, edge compiler, and milestone checks offline (`workspace/starter.mjs` starts with TODOs for Milestones M1–M5):

```sh
cd courses/specialist-cascade-lab
node check.mjs m1
node lab.mjs guard b-104
node lab.mjs patch-compare
node lab.mjs compile-edge --verify
```

Serve `courses/specialist-cascade-lab/` with a local HTTP server (for example `python3 -m http.server`) and open `public/index.html` for the 4-lesson reader or `bench/index.html` for the interactive `16x16` grid simulator.

## Zero-Day Lab

Install Node.js 22 or newer (plus Xcode Command Line Tools on Apple Silicon macOS for the native C11 and `lldb` lab) and enter `courses/zero-day-lab`:

```sh
cd courses/zero-day-lab
node lab.mjs inspect -4 0 64 65
node lab.mjs flags -4
node lab.mjs check
sh native-lab/verify.sh
```

Serve `courses/zero-day-lab/` with a local HTTP server (for example `python3 -m http.server`) and open `public/index.html` for the 5-lesson reader or `bench/index.html` for the interactive hex, `NZCV`, and Step 0–4 `lldb` scrub-bar workbench.

## Crypto Boundary Lab

Install Python 3.10 or newer (plus a C compiler, OpenSSL 3 headers/library, and Node.js 22 or newer for figure/reader checks) and enter `courses/crypto-boundary-lab`:

```sh
cd courses/crypto-boundary-lab
python3 workshop.py queue
python3 lab.py preflight
python3 lab.py check
```

Open `reader/01.html` (or `lessons/01.md`) to record your first prediction before repairing `boundaries.py` and `policy.c`, and open `index.html` to inspect the eight recorded update frames offline.

## Specialist Cascade Lab Part 2

Install Node.js 22 or newer and enter `courses/specialist-cascade-lab-part-two`. Run the committee disagreement gate, `k-NN` failure-twin hot-patch, `64x64 + 16x16` pyramid probe, Tier-2 rollout simulator, speculative `8`-step bus verifier, `60`-board ablation matrix, and milestone checks offline (`workspace/starter.mjs` starts with TODOs for Milestones M1–M6):

```sh
cd courses/specialist-cascade-lab-part-two
node check.mjs m1
node lab.mjs committee c-201
node lab.mjs knn n-304 f-118
node lab.mjs pyramid p-402
node lab.mjs ablate
```

Serve `courses/specialist-cascade-lab-part-two/` with a local HTTP server (for example `python3 -m http.server`) and open `public/index.html` for the 6-lesson reader or `bench/index.html` for the interactive Cascade Composer & Ablation Bench.
