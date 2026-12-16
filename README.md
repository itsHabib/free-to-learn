# Free to Learn course projects

**[Install FTL on Windows](cli/README.md#windows)** · [macOS and Linux](cli/README.md#macos-and-linux) · [Browse the examples](cli/examples/README.md) · [Start a course](START-HERE.md)

Two songs have the same title. A player that remembers only the title can
jump to the wrong take. This example keeps the encore paused at **0:04**
when you sort the list. Ask your agent to add a new sort without losing
your place.

[![A backyard concert player with the encore selected](cli/examples/preview/setlist.jpg)](cli/examples/setlist/README.md)

### Try it with a coding agent

> Follow the [Windows setup](https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md#windows)
> to install or reuse the FTL preview. Run `& $ftl tips "sort song"` and
> `& $ftl example setlist`. Make a fresh copy with
> `& $ftl example setlist --out encore-demo`. Add “Shortest first” to the copy.
> Show me how you kept the right take and time when the order changed.

The [preview release](https://github.com/itsHabib/free-to-learn/releases/tag/v0.4.2-ui.1)
includes the examples, source, agent guides and 20 offline courses. For a
browser alone, [get the examples ZIP](https://github.com/itsHabib/free-to-learn/releases/download/v0.4.2-ui.1/ftl_0.4.2-ui.1_examples.zip),
extract it and open `index.html`. Try a [planetarium](cli/examples/orrery),
a [folding puzzle](cli/examples/paper-cube) or a [cinema sign](cli/examples/marquee).

## Course source

Source for Time-travel Debugger (13-lesson JavaScript and WebAssembly edition),
Recoverable Storage, Small Language-model Runtime (including the Branching
KV-Cache Divergence Lab), Firmware Forensics (terminal route), Adaptive Decision
Engine, Inside the Shot, Compiler and Optimizer, Anti-cheat Engineering (15-lesson
Courier Lab and networked Lob server edition), Tiny Browser Engine, portable
Sandbox Model, Advanced Storage, Blockchain Laboratory, Onion Routing,
Game-Playing Agent League and Sightline.
Canonical development remains private; this learner snapshot has one clean
initial commit and contains no private development history.

```sh
git clone https://github.com/itsHabib/free-to-learn.git
cd free-to-learn
git rev-parse HEAD
```

Follow START-HERE.md for exact course directories and first commands. Source is
directly readable under courses/. Implement your own project; the TODO starters
are intentionally incomplete. Missing tools or import errors are setup failures.
No installation, account, API key, paid provider or private repository access is needed
when the documented Node/Python/Rust tools are already installed.

The .packages/ archives match the direct course files and support repeatable
validation/downloads. They contain no embedded Git history. Keep your actual
work, first failures, assistance and later revisions separately; never overwrite
your only export. Public worked/prerequisite support is labelled assistance.

Read QUALIFICATION.md for exactly what was exercised. Some course documents
retain historical build-status statements; they do not claim new human learning
or browser qualification. No private assessment, actual learner attempt, conversation, credential or user
record is included. Anti-cheat includes explicitly labelled public reference
policies/worked examples and grader controls already in its teaching package;
consulting them is assistance, not independent learner work.

Original code is MIT and original lesson prose/illustrations CC BY4.0, with Free
to Learn attribution. Third-party/model terms remain unchanged. Retain LICENSE.md,
LICENSE-SCOPE.json, LICENSES/, THIRD-PARTY-NOTICES.md and the course notices.
PUBLIC-SOURCE-MANIFEST.json pins the learner files. Production availability is
separate from this source snapshot; Free to Learn is https://freetolearn.world/.

[Changed-course CI coverage and limits](CI.md). Public setup/interface checks are distinct from full learner implementation or blind-trial evidence.

The connected [JIT compiler](courses/jit-compiler) and
[live query engine](courses/live-query-engine) labs run offline with Node 22
or newer. Each has its own starter and reader. Clone for the shared capstone,
or extract their two ZIPs side by side.

[Build a world in one file](courses/one-file-world) teaches procedural terrain, lighting, erosion, instancing, flocking, synthesized sound and a frame budget. Start with [the camera lesson](courses/one-file-world/lessons/01.md).

[Quantum Link Lab](courses/quantum-link-lab) turns a four-switch game into a Python Bell-test reporter. Replay a published Delft result, then repair a teleportation receiver and diagnose a fresh readout incident.

[Frame Perfect](courses/frame-perfect) builds a tool-assisted speedrun toolkit for Kettle, a small original platformer: a movie player, savestates, a desync finder, a memory watch, searches that prove a route is the fastest, a movie minimiser and a way to steer the random generator. Use them to beat level 2's par, which the game's intended rules can't reach. It runs offline with Node 22 or newer. Its practice answers are in `lessons/practice/`, so read them only after committing your own.

[Build a tiny GPU](courses/tiny-gpu) has you write a small software GPU in JavaScript. It decides which pixels each triangle covers, moves 3D corners onto the screen, blends colours and keeps the nearest surface in front, applies textures, runs shaders eight pixels at a time and counts the memory it moves, ending in a capstone under a shading budget. From unit 4 its pictures are compared with your own browser's GPU through WebGL. It runs offline with Node 22 or newer. The answers to its practice questions are in `practice.json`; open it only after you have given your own with `node lab.mjs predict`.

[Read the wire](courses/packet-analyser) has you build a command-line packet analyser in JavaScript. Start with four bytes in a capture file, reconstruct a conversation, then decipher an undocumented sensor protocol and write a Wireshark decoder for it.

[Specialist Cascade Lab](courses/specialist-cascade-lab) grows across 13 lessons and 13 milestones (`M1–M13`) from an unmasked `0.84` clearance short, counterfactual GRPO repair, `16x16` spatial patches, and a `5,742`-byte zero-dependency edge module (`Act I`) to `3`-view committee disagreement gates, `k-NN` `0 ms` failure-twin memory, `64x64 + 16x16` multi-scale pyramids, `3.0 ms` Tier-2 simulator lookahead, `7.2x` speculative `8`-step draft-and-verify, and a `60`-board Pareto ablation bench (`Act II`).

[Zero-Day Lab](courses/zero-day-lab) traces wire bytes `fc ff` (`len = -4`) from C11 source to Apple Silicon `arm64` `NZCV` flags, 32-byte `diag_arena_t` stack-frame diffs, step-by-step `lldb` instruction scrubs, and an exhaustive 65,536-input proof.

[Crypto Boundary Lab](courses/crypto-boundary-lab) builds a durable sender nonce journal, an authenticate-before-parse AES-256-GCM receipt check, an Ed25519 manifest check, and a C device-admission policy for signed firmware updates.

[Raytracer & BVH Shader Lab](courses/raytracer-bvh-lab) builds an interactive JavaScript raytracer and SAH bounding volume hierarchy across eight prediction-first lessons covering shadow acne, sphere discriminants, Lambertian shadows, Fresnel glass, NaN-safe AABB slabs, and stratified antialiasing.

[Raft Consensus & Split-Brain Fault Injector](courses/raft-consensus-lab) explores distributed leader elections, split votes, Figure 8 durability, log backtracking, snapshots, joint consensus, and recovery programs across nine interactive trace investigations.

[Zero-Allocation Lock-Free Ring Buffer & Order-Book Matcher](courses/lockfree-orderbook-lab) teaches 64-byte cache-line false sharing, power-of-two SPSC rings, release/acquire visibility, CAS backoff, epoch reclamation, price-time matching, backpressure, and P99 tail latency across eight browser labs and Node exercises.

[B+Tree Storage Engine & Write-Ahead Log Crash Lab](courses/btree-wal-lab) builds 4 KB slotted pages, linked leaf/internal B+Tree splits, the WAL-before-data LSN fence, steal/no-force policies, fuzzy checkpoints, ARIES redo/undo CLRs, and torn-page checksum recovery across nine interactive crash lessons.

[TCP Congestion & BBR Bufferbloat Lab](courses/tcp-bbr-lab) explores why deeper router buffers freeze video calls under Cubic, BDP pipe vs. queue separation, Reno AIMD halving, pacing micro-queues, BBR windowed `max_bw`/`min_rtt`, its four states, and shallow/deep bottleneck sharing across eight interactive browser labs.

[Compiler Register Allocator & Spill Lab](courses/register-allocator-lab) builds backward liveness fixed points, Chaitin interference graphs, Briggs/George coalescing, loop-weighted spilling, live-range splitting, and linear-scan allocation across eight interactive browser lessons.

[WebAssembly Stack-Machine Verifier Lab](courses/wasm-verifier-lab) builds polymorphic stack validation, block/loop label depth checks, widened linear-memory bounds guards, indirect table calls, and abstract vs. runtime WebAssembly parity across eight fieldbook chapters.

[Reed-Solomon Erasure-Coding & RAID-6 Lab](courses/erasure-coding-lab) builds GF(256) arithmetic (`0x11D`), Vandermonde/Cauchy encoding, Gaussian inversion, P/Q syndrome recovery, CRC-32 checksum gates, and multi-drive rebuilds across eight interactive lessons.

[Concurrent Garbage Collector & Tri-Color Write-Barrier Lab](courses/gc-tricolor-lab) builds live tri-color marking, Dijkstra incremental-update and Yuasa snapshot write barriers, card-table remembered sets, copying evacuation with forwarding pointers, and pause-budget stress runs across nine interactive lessons.

[SQL Query Optimizer & Join-Order Cost Lab](courses/query-optimizer-lab) explores independence-trap cardinality blows, B+tree scan crossovers, MCV lists and equi-depth histograms, Grace Hash Join spill cliffs, Selinger dynamic programming, predicate pushdown, and `ANALYZE` recovery across eight interactive lessons.

[HTTP/2 & QUIC Head-of-Line Blocking Lab](courses/http2-quic-lab) explores TCP head-of-line blocking, 9-byte binary framing, HPACK vs. QPACK table ordering, stream/connection flow-control stalls, QUIC per-stream buffers, 0-RTT replay guards, and Wi-Fi-to-cell connection migration across eight interactive lessons.

[Post-Quantum Cryptography: Lattices, ML-KEM & Hybrid TLS Lab](courses/post-quantum-cryptography) explores quantum period-finding vs AES-256, mod-17 LWE noise vs Gaussian elimination, good vs skewed lattice bases, negacyclic polynomial rings & NTT (`q = 3329`), clock reconciliation, Fujisaki-Okamoto implicit rejection, ML-DSA rejection sampling, SLH-DSA WOTS+ trees, and hybrid `X25519MLKEM768` TLS 1.3 channels across ten interactive lessons and 65 tests.

## Watch & Poke Studio 3D Audio Walkthroughs

Try nine interactive 60fps 3D WebGL + studio audio walkthroughs with big-picture context cards, synced 16px live code, auto-pausing prediction gates, and hands-on variable sandboxes at [https://freetolearn.world/live-tutor.html](https://freetolearn.world/live-tutor.html):

- [Tiny GPU — Shared-Edge Double-Draw Bug](https://freetolearn.world/live-tutor.html?lesson=tiny-gpu)
- [Specialist Cascade Lab — Why 30% Fallback Loses](https://freetolearn.world/live-tutor.html?lesson=specialist-cascade-lab)
- [Frame Perfect — Rollback Netcode & Subpixel Divergence](https://freetolearn.world/live-tutor.html?lesson=frame-perfect)
- [Time-Travel Debugger — Checkpoint Replay & Clock Skew](https://freetolearn.world/live-tutor.html?lesson=time-travel-debugger)
- [Anti-Cheat Engineering — Server Time Bank vs Speedhacks](https://freetolearn.world/live-tutor.html?lesson=anti-cheat-engineering)
- [Post-Quantum Cryptography — 3D Lattice & ML-KEM Key Lock](https://freetolearn.world/live-tutor.html?lesson=post-quantum-cryptography)
- [Raytracer & BVH — Nested 3D Boxes Beat Brute Force](https://freetolearn.world/live-tutor.html?lesson=raytracer-bvh-lab)
- [Raft Consensus — Split-Brain Minority vs Majority](https://freetolearn.world/live-tutor.html?lesson=raft-consensus-lab)
- [TCP Congestion & BBR — Why Buffers Bloat Video Calls](https://freetolearn.world/live-tutor.html?lesson=tcp-bbr-lab)
