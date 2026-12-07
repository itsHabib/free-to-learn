# Build an erasure-coded store with your coding agent

A video host keeps every file on many drives. Drives die, and some return wrong bytes without reporting an error. Here you and your coding agent build the part of a storage system that brings a file back anyway: split it into data shards, add check shards, rebuild from any survivors, and refuse to trust a shard whose checksum no longer matches.

A few words carry the whole project. A file is cut into `k` equal **data shards**, one per drive. The store adds `m` **check shards** computed from them, so a group of `k + m` shards, called a **stripe**, sits on `k + m` drives. The simplest check shard is the **XOR** of the data shards: each of its bits is 1 when an odd number of the data shards have a 1 in that position. Lose any one shard and XOR-ing the rest gives it back. With data bytes `5` and `3`, the check byte is `6`; lose the `5` and `3` XOR `6` returns it.

The project climbs five **rungs**, each one step deeper. For every rung this folder ships a prompt, a **contract** (a test file of fixed cases), a **worked module** that passes it, and a **deliberate fault**: a copy containing the mistake coding agents commonly make there, which fails it. `agent-track/lab.mjs` prints a small experiment for any rung so you can compare versions by eye.

Start with a prediction. A five-byte GPS record ends in two zero bytes. It is split across four drives plus one XOR check shard, and drive 2 dies. Write down how many bytes come back. Then run the first experiment.

```sh
node agent-track/lab.mjs 01
```

Run the commands from the folder containing this guide. In a repository checkout it is `courses/erasure-coding-lab/`. Use Node.js 22 or newer. You need no packages or network access.

## Work with your agent

Each prompt gives you a failure, the interface your agent implements, an experiment and a review gate: the subtle mistake coding agents commonly make on that rung, and the test that catches it. Record your prediction, ask your agent for its design before code, then run the contract.

| Project rung | Course Short and browser studio step | Decision you own |
| --- | --- | --- |
| [1 · One XOR check shard](agent-track/prompts/rung-01.md) | 1 · Copies vs check shards, 2 · Double-drive loss | How does a reader tell padding from a real zero byte? |
| [2 · Byte arithmetic](agent-track/prompts/rung-02.md) | 4 · Single-byte math | How do products stay inside one byte, and what happens to zero? |
| [3 · Check rows for k of n](agent-track/prompts/rung-03.md) | 3 · Curve sampling | Which check rows let every set of survivors rebuild the data? |
| [4 · Decode every survivor set](agent-track/prompts/rung-04.md) | 3 · Curve sampling | What does elimination do when the entry it needs is zero? |
| [5 · Checksums and scrubbing](agent-track/prompts/rung-05.md) | 5 · Silent bit rot | When does a shard count as missing? |

The middle column names the course’s matching short video and step in its browser studio, if you want to see the idea animated first. “Curve sampling” is the picture behind rung 3: four values fix one smooth curve, extra points on that curve act as check shards, and any four surviving points redraw it. You can do the project without them.

Set up your own folder once. Each prompt names the module to create there. After each run, note your prediction, the agent’s first design, the first failing input, your fix and one new case of your own.

```sh
mkdir -p agent-track/src/mine
```

The first command runs a rung’s contract against the worked module and the deliberate fault. The second adds your module and fails if it is missing or wrong. The third prints the experiment with your code. Change `01` to move up a rung.

```sh
node --test agent-track/test/rung-01.test.mjs
EC_CANDIDATE=agent-track/src/mine node --test agent-track/test/rung-01.test.mjs
node agent-track/lab.mjs 01 agent-track/src/mine
```

When all five modules exist, run the whole project.

```sh
EC_CANDIDATE=agent-track/src/mine node --test agent-track/test/*.test.mjs
```

The [worked modules](agent-track/src/reference/) and [deliberate faults](agent-track/src/traps/) are comparison material. Open them after your first attempt. Give `agent-track/src/traps` as the last argument to the lab command to watch a fault change the output.

## What the contracts check

| Rung | The worked module must | The deliberate fault fails because |
| --- | --- | --- |
| 1 | Return exactly the stored bytes, including trailing zeros | It trims zeros instead of storing the length |
| 2 | Match a slow bit-by-bit multiply on all 65,025 nonzero products | It wraps exponents every 256 steps instead of 255 and never guards zero |
| 3 | Make every choice of `k` rows invertible (solvable back to the data), for shapes up to ten data and four checks | Each check row is `1, x, x², x³…` for a different byte `x`; with three or more checks, some survivor sets become unsolvable |
| 4 | Decode every survivor set (each choice of `k` shards still alive) for three stripe shapes | Its elimination step divides by a zero entry instead of first swapping in a row with a nonzero one |
| 5 | Return the original after any single bit flip, and refuse damage beyond `m` | It rebuilds from unchecked shards and returns corrupted bytes |

The byte arithmetic folds overflow with the pattern `0x11d` and builds its tables from powers of 2, as many storage systems do. The project omits disk layout, networking and repair scheduling. Each contract is a fixed set of cases, not a proof. Add your own before you trust a design.
