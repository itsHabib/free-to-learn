# Agent track: a rollback core for a two-player fighter

In this track you and your coding agent (Claude Code, Codex, Cursor or similar) build the network core of a tiny two-player fighting game. Copper and Blue walk, jump and punch in a 320-pixel arena. Each player sits at their own computer.

The core uses **rollback**, the method lesson 03 introduced. Each computer runs the next frame at once, guessing the other player's buttons. When the real buttons arrive and the guess was wrong, it rewinds to a saved copy of the game (a **snapshot**) and replays the frames since. Online fighting games feel crisp only when this guess-and-rewind is exact. If a replay is off by one sub-pixel, the two screens disagree for the rest of the match. A sound that plays five times sounds broken too.

## Who it is for

You write JavaScript for Node and steer a coding agent. You have read lesson 03, or know what a checksum, a savestate and fixed-point numbers are. No game-networking experience is needed.

## How it works

Each of the five rungs is one module, with:

- an **architect prompt** to paste into your agent. It states the rules the code must keep, the data layout and the test contract before any code is written;
- **the trap**: a subtle bug an agent tends to write when nobody warns it, described by what goes wrong;
- a **review gate**: what to look for in the agent's diff, and which test catches the trap;
- a test file with strict checks. They loop over hundreds of frames of seeded inputs (fixed "random" inputs, so a failure repeats), deliver them out of order and compare checksums with a run where every input arrived on time.

The folder `agent-track/src/reference/` holds a working solution. `agent-track/src/traps/` holds the same modules, each with the trap written in, marked `// TRAP:`. Leave both unread until you have passed a rung; they answer the review questions.

## How to run

Run every command from this folder, the one that holds `lab.mjs`:

```
node --test agent-track/test/*.test.mjs
```

By default the checks run against the reference, and the trap-catching checks also run against `src/traps/`, where they must fail. That proves each check can see its trap.

## Point the tests at your own code

Ask your agent to write its modules into one folder inside `agent-track/`, for example `agent-track/mine/`. Use the same file names and exports as the reference: `arena.mjs`, `inputs.mjs`, `rollback.mjs`, `timesync.mjs`, `fxledger.mjs`. Then set `FP_IMPL` to that folder, relative to `agent-track/`:

```
FP_IMPL=mine node --test agent-track/test/rung-01.test.mjs
```

With `FP_IMPL` set, the checks run on your code and the trap checks are skipped. Run one rung at a time. Rung 3 imports `./arena.mjs` and `./inputs.mjs` from your folder, so finish rungs 1 and 2 first.

## The rungs

| Rung | Module | You build | The trap |
| --- | --- | --- | --- |
| 1 | `arena.mjs` | Integer-only arena `step(state, inputs)`, an FNV-1a `checksum(state)` and a `SnapshotRing` of fixed size | The ring saves a shallow copy, so later frames rewrite saved history |
| 2 | `inputs.mjs` | A per-player input buffer: held buttons, derived press and release edges, and `predict(frame)` | Predicted frames copy the last press, so one jump repeats on every guessed frame |
| 3 | `rollback.mjs` | A session that guesses remote input, takes late and out-of-order inputs, rewinds and replays | It rewinds to the latest input received, not the earliest wrong guess |
| 4 | `timesync.mjs` | Frame advantage, an averaged rift and a stall of at most one tick | It stalls on any single sample above the threshold, so one lag spike causes many stalls |
| 5 | `fxledger.mjs` | A sound and effect ledger keyed by frame and event id that survives replays | Every replay plays the sound again, so one punch sounds five times |

Each rung's prompt is in `agent-track/prompts/rung-0N.md`. Work in order: each rung uses the one before.

## What it does not cover

There is no real network, graphics or lobby; the tests play the wire with chosen delays. Passing shows your core keeps its rules under those deliveries, not that a real match feels good.
