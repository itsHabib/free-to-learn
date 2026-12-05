# Free to Learn: Build a Distributed Raft Consensus & Split-Brain Fault Injector

Open **[index.html](index.html)** in a modern desktop or mobile browser. Five machines start with the same number. A client tries to change it just before the network breaks. Choose what the client can count on, then step through the messages and watch the machines' values and logs.

You can start with basic JavaScript and an understanding of a client sending a request. Work through nine investigations in any order. Each has a repeatable trace, a repair goal, and a JavaScript rule you can implement and test. Export your functions from **Implement the Raft rule**. The notebook keeps first and revised predictions, rule submissions and experiment code in the browser.

| Lesson | What you will do |
| --- | --- |
| 1. A write in doubt | Predict what survives a 2–3 split and distinguish sending a write from confirming it. |
| 2. Election timers | Produce a split vote and observe how independent timeouts break the tie. |
| 3. Majority quorums | Find two machines that each think they lead, then count who can confirm a write. |
| 4. Matching log entries | Follow a rejected predecessor through backtracking and suffix replacement. |
| 5. The Figure 8 trap | Compare two futures from the same three copies of an older entry. |
| 6. Fault injector | Delay one packet, drop another and restore progress. |
| 7. Snapshot install | Help a lagging follower cross a compacted log boundary. |
| 8. Joint consensus | Move between voting groups and verify which acknowledgments count. |
| 9. Recovery exam | Write and run a recovery program that restores service during the original outage. |

**Step** advances one marked event in the guided trace. A marked event can deliver several protocol messages. **Event log** shows individual sends, deliveries and rejections. Changing a fault switches to free play, where each step advances one logical tick. **Reset** restores the lesson setup and preserves your notebook. The inspector records each log entry as `slot/term command`.

**Write a fault program** runs your JavaScript against a copy of the visible cluster and replays its commands if the program finishes. Use `lab.settle()` to deliver outstanding traffic without starting timers or `lab.ticks(n)` to run the clock with automatic elections and heartbeats. Individual packet actions and the cluster controls also work without writing code.


## Three ways in

1. **5-Step Watch & Poke Studio:** Open [`watch-and-poke/index.html`](watch-and-poke/index.html) to predict elections, network splits, Figure 8 overwrites, stale leader reads, and snapshot catch-up step by step.
2. **Interactive Lessons (9 lessons):** Open [`index.html`](index.html) to step packets, drop links, and inspect cluster timelines across 9 interactive consensus chapters (`node --test`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a Raft node with your coding agent against six classic distributed-systems bugs (`cd agent-track && node --test test/*.test.mjs`).

## Build it with your coding agent

[AGENT-TRACK.md](AGENT-TRACK.md) takes the same failures into a five-rung project you build with a coding agent: elections, log replication, the Figure 8 commit rule, linearizable reads and crash-safe snapshots. Each rung has a prompt, the bug agents usually write, and tests that prove the reference survives the failure while the bug does not (`node --test agent-track/test/`).

## Run the checks

From this directory, run `node --test`. The simulator has no package dependencies. To regenerate the browser script after editing the ES modules, run `node tools/build.mjs`. Run `node tools/build.mjs --check` to check that it matches. The prebuilt classic script lets browsers load the course locally without a server or module fetches. `node tools/figures.mjs --check` checks the printable investigations and their starting diagrams.

## Source and model

[raft-engine.js](raft-engine.js) owns votes, terms, compaction, configuration changes and queued protocol messages. [scenarios.js](scenarios.js) arranges message deliveries and checks repairs. [lessons.js](lessons.js) and [rules.js](rules.js) hold the challenges. [app.js](app.js), [topology.js](topology.js) and [styles.css](styles.css) render the browser interface.

The algorithm follows Ongaro and Ousterhout's [extended Raft paper](https://raft.github.io/raft.pdf), particularly §§5–7 and Figure 8. The model uses logical time, seeded loss and timeouts, durable in-memory records across simulated restarts, synchronous application when a commit is learned, and whole-snapshot transfers. A leader proposes a current-term command explicitly, so you can inspect the Figure 8 checkpoint before a new entry commits. The first coding exercise models the client-facing request-ID check separately from the cluster's key/value commands.
