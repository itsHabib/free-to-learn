# Agent track: build a crash-safe storage engine with your coding agent

A database promises that a committed change survives a power cut. The power can fail at any byte: halfway through writing a page, halfway through splitting a tree node, even halfway through recovering from the last failure. PostgreSQL, SQLite and InnoDB keep that promise with the same few ideas. You will build those ideas, small enough to read in one sitting.

This track is for someone who steers a coding agent, such as Claude Code, Codex or Cursor. With your agent you will build:

- a 4 KB *slotted page* that stores variable-length records and notices a half-written page;
- a *B+Tree*, the index inside almost every database, with correct node splits;
- a *buffer pool* that keeps pages in memory and a *write-ahead log* (WAL) that records each change before the page is written;
- *crash recovery* that replays the log, then reverts unfinished work, and survives another crash part way through;
- *fuzzy checkpoints* that let recovery start near the end of the log.

The engine lives in memory and simulates the disk, so a test can cut the power at any step and check what survives. It teaches how the parts fit and where they break. It is not a production database.

## How the track works

The project is a ladder of five **rungs**, each one step deeper. Each rung has three parts:

- an **architect prompt** in `agent-track/prompts/`: the invariants to state *before* your agent writes code, then the prompt to paste;
- a **trap**: the subtle bug an unguided agent tends to write on that rung, kept as real code in `agent-track/src/traps/`;
- a **property suite** in `agent-track/test/` that must pass for correct code *and* must catch the trap.

An *invariant* is a statement that must hold after every operation, such as "every live slot reads its own record". Stating it first gives you and your agent the same target, and gives the tests something exact to check.

Everything is plain Node.js 22 or newer. There is nothing to install. Every random choice comes from a fixed seed, so every run gives the same result.

## The ladder

| Rung | You build | Trap the tests catch | How the tests catch it |
| --- | --- | --- | --- |
| 1 | A 4 KB slotted page with a page checksum | Delete slides records to close the hole but leaves their slots pointing at old offsets; the checksum covers only the first 512-byte sector | A neighbour slot reads the wrong bytes after one delete; every torn split of new and old sectors must fail verification |
| 2 | B+Tree leaf and internal splits | One split routine for both: the internal split copies its middle key up instead of pushing it | Lookups still pass, so a structure walk checks bounds, child counts, single parents and duplicated separators |
| 3 | A buffer pool with steal and no-force, and the WAL rule | Eviction writes a dirty page before flushing the log up to that page's LSN | Every disk write is audited for `pageLSN <= flushedLSN`; a crash leaves an aborted change on disk |
| 4 | Analysis, redo and undo with compensation log records (CLRs) | Undo reverts changes in place and logs no CLR | A power cut after every possible undo step, then a second recovery, must give the same pages |
| 5 | Fuzzy checkpoints with a dirty page table and active transaction table | Redo starts at the checkpoint instead of the oldest dirty page's first change | A committed change still only in memory at the checkpoint must survive; 40 seeded workloads |

Each prompt defines its terms where they first matter. The rungs share ideas, not files: page LSNs from rung 1 return in rungs 3 to 5, and rung 4's recovery is the one rung 5 speeds up.

## Run the reference suite

```sh
cd courses/btree-wal-lab/agent-track
node --test test/*.test.mjs
```

Every test passes, including the ones that prove each trap is caught. The whole suite takes under a second. One rung at a time:

```sh
node --test test/rung-01.test.mjs
```

Each test file has two groups. `rung N properties` runs the property suite against the module under test. `rung N trap is caught` always loads the planted trap and checks that the properties fail for it, so you know the tests have teeth. Several trap groups also show the trap *passing* the easy tests first. That is the point: the bug survives ordinary testing.

## Point the tests at a different implementation

The `IMPL` variable chooses the module under test. It can name one file or a folder holding files with the reference names. Without it, the reference is tested.

```sh
# Your own code, in a folder named work/
IMPL=work node --test test/rung-01.test.mjs

# One file
IMPL=work/rung-01-slotted-page.mjs node --test test/rung-01.test.mjs

# The planted trap, to watch the property suite fail
IMPL=src/traps/rung-01-slotted-page.mjs node --test test/rung-01.test.mjs
```

Your files use the reference names: `rung-01-slotted-page.mjs`, `rung-02-bplus-tree.mjs`, `rung-03-buffer-pool.mjs`, `rung-04-recovery.mjs` and `rung-05-checkpoint.mjs`.

## Build your own with an agent

1. Make a folder for your code inside `agent-track`, for example `work/`.
2. Open `prompts/rung-01.md`. Read the goal, the invariants and the trap yourself first.
3. Paste the architect prompt into your agent. Before you accept any code, make the agent answer the prompt's opening question in plain words. A vague answer predicts vague code.
4. Run `IMPL=work node --test test/rung-01.test.mjs`. The rung is done when every `rung 1 properties` test passes.
5. Do the review gate in the prompt yourself: read the line the trap would change and say why yours is right. Then move up a rung.

Do not open `src/reference/` until your rung passes; it is the answer key. The traps in `src/traps/` are fair to read at any time. Seeing the wrong version is part of the lesson.

## What the toy leaves out

- Pages, the log and the disk are JavaScript objects. Nothing calls the operating system, so the tests decide exactly which bytes survive a crash.
- Rung 1 checks a torn write with FNV-1a. Real engines use CRC32C, and PostgreSQL also writes a full copy of a page to the log the first time it changes after a checkpoint, so a torn page can be repaired, not just detected.
- Rung 2 inserts only. Deletes, merges and concurrent access with latches are left out.
- Rungs 3 and 5 store whole page values as before and after images. Real logs store smaller physical or logical changes.
- Rung 4 assumes every log record is already durable; rung 3 is where the log flush is tested.
- The browser course in this folder (`index.html`) teaches the same ideas with a power button you can pull; this track is where you build them.
