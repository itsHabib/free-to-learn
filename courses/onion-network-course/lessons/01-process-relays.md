# 1. Processes, Paths, and Plaintext Traps

You will implement `selectPath` in `onion-process-lab/learner/protocol.mjs` and inspect four separate **relay** (traffic-forwarding program) processes.

## Why plaintext forwarding leaks both ends

Suppose `r1` forwards a raw object `{ to: 'r3', item: 'luna' }` across three relays. Every **hop** (one relay step along a path) can read both `r1` and `r3` at once.

```js
const badDir = [{ id: 'oak', online: true }, { id: 'pine', online: false },
                { id: 'oak', online: true }, { id: 'elm', online: true }];
// Naive slice(0, 3) returns ['oak', 'pine', 'oak'] instead of throwing NO_PATH
```

Predict what happens if `selectPath(badDir, [], 3)` slices before filtering offline flags and duplicate IDs.

:::reveal Check after your attempt
`badDir` only has two distinct **online** (ready to accept traffic) relays (`oak` and `elm`). Taking the first three rows picks offline `pine` and reuses `oak` twice on the same **circuit** (ordered path through relays). Using one program twice gives no extra separation, so `selectPath` must filter first, drop duplicates, and throw `NO_PATH`.
:::

## How the four local processes connect

A **directory** (list of `{ id, online, pid }` relay records) lists all four local `Node` processes (`r1` through `r4`). Each process runs in its own heap with its own `PID`, while one parent controller routes messages over `IPC`.

![Four relay processes and three-hop path](figures/01-process-relays.svg)

A **cell** (one JSON protocol message sent between relays) travels from `r1` to `r2` to `r3`, leaving `r4` as a spare. Later lessons wrap each cell in an **onion** **layer** (nested **encrypted** envelope) so `r1` sees only `r2` plus hidden bytes.

## Build selectPath and check PIDs

Open `onion-process-lab/learner/protocol.mjs` and implement `selectPath(directory, failedIds = [], length = 3)`. Keep the input array unchanged, exclude offline rows and `failedIds`, remove duplicate `id` values, and throw `LabError('NO_PATH')` when fewer than `length` remain. Read [PROTOCOL.md](../onion-process-lab/PROTOCOL.md) for the full contract.

From `onion-process-lab/`, run:

```sh
node tools/check.mjs 1
node tools/lab.mjs interactive
```

At the prompt, type `directory` then `quit`. Record the four `PID` numbers. Different `PID` values prove separate processes, not separate machines or owners.

## Explain before moving on

Suppose an online directory holds `['oak', 'pine', 'oak', 'elm']` and `pine` fails. Why must `selectPath(..., 3)` throw `NO_PATH` instead of returning `['oak', 'elm']`? Continue to [2. Install a Circuit Without Leaking the Route](02-circuit-install.md).
