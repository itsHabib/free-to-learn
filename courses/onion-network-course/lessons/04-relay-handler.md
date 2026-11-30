# 4. Handle Async Cells Without Replay Races

You will implement `handleCell` and `unwrapReply` in `onion-process-lab/learner/protocol.mjs` to forward cells across child processes and stop async **replay** (sending a valid packet again).

## Why recording after await causes a double lookup

Suppose `handleCell` opens `seq = 5`, calls `await io.forward(...)`, and records `state.seenForward.add(5)` only after `io.forward` resolves. While request `A` awaits downstream, a duplicate cell `B` with `seq = 5` arrives at once.

```js
// Buggy order: await yields before recording seq!
const { next, body } = open(state.forwardKey, ctx, packet);
if (state.seenForward.has(packet.seq)) throw new LabError('REPLAY');
const reply = await io.forward(next, body); // B enters here!
state.seenForward.add(packet.seq);
```

Predict how many times the exit **archive** (read-only lookup store) executes `{ operation: 'lookup', item: 'luna' }` when `A` and `B` run side-by-side.

:::reveal Check after your attempt
Twice. Because JavaScript yields at `await`, `B` checks `seenForward.has(5)` before `A` adds `5`. Both forward downstream. Authentication and route checks must run first, then `state.seenForward.add(packet.seq)` runs right before `await`.
:::

## Five steps inside handleCell and backward wrapping

Every `handleCell(state, packet, io)` call must follow this exact sequence:

![Replay state recorded before vs after await](figures/04-relay-handler.svg)

1. Open one layer with `state.forwardKey` and `context(state.circuitId, state.relayId, 'forward', packet.seq)`.
2. Check `instruction.next === state.next` and `'body' in instruction`, else throw `BAD_ROUTE`.
3. Validate integer `0..1023` (`BAD_SEQUENCE`), reject duplicates (`REPLAY`), then add `packet.seq` to `state.seenForward`.
4. Call `io.observe({ next: state.next, seq: packet.seq, bodyKind })` (`'plaintext-request'` at `'archive'`, else `'encrypted-packet'`), then `await` either `io.archive(body)` or `io.forward(state.next, body)`.
5. Wrap the **reply** (archive response) with `state.backwardKey` and `context(..., 'backward', packet.seq)`. Do not catch or clear `seenForward` if downstream fails.

In `unwrapReply(hops, packet, expectedSeq)`, open entry-to-exit using the caller's `expectedSeq` for every hop so mixed inner sequences throw `BAD_PACKET`.

## Run the multi-process demo

From `onion-process-lab/`, run:

```sh
node tools/check.mjs 4
node tools/lab.mjs demo
```

Inspect the `operator` and `client` lines printed by the demo. Note which events only the parent controller sees.

## Explain before moving on

Why does a downstream `DELIVERY_FAILED` error require keeping `packet.seq` inside `state.seenForward` instead of deleting it? Continue to [5. Kill a Process and Choose Recovery](05-process-recovery.md).
