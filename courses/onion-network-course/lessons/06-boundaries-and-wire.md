# 6. Framing Bounds and Operator Limits

You will inspect `onion-process-lab/runtime/wire.mjs`, compare four trust boundaries, and complete the process-lab evidence report.

## Why one socket data event is not one message

Read `encode` and `decoder` in `onion-process-lab/runtime/wire.mjs`. A frame writes a 4-byte unsigned big-endian length prefix before UTF-8 JSON bytes (`{ type: 'cell', seq: 0 }` is `27` bytes total: `4` header + `23` payload).

```js
const frame = encode({ hello: 'fragmented' });
for (const byte of frame) push(Buffer.from([byte]));
// A real TCP socket can deliver 1 byte, half a header, or 2 frames at once
```

Predict what happens if a naive receiver runs `JSON.parse(chunk.toString('utf8'))` directly inside `socket.on('data', ...)` without buffering the 4-byte prefix.

:::reveal Check after your attempt
`JSON.parse` fails on the binary 4-byte prefix or on split JSON chunks. `decoder` accumulates incoming chunks in a buffer, reads the 4-byte length first, checks `length <= MAX_FRAME` (`1` MiB), waits until `length + 4` bytes arrive, and rejects trailing bytes (`FRAME_TRAILING`).
:::

![Wire frame split across socket chunks](figures/06-boundaries-and-wire.svg)

## Separate process boundaries from network trust

Four Node processes give you real OS `PIDs`, separate heaps, and real crash semantics. They do not turn one machine into independent operators.

| Boundary | Evidence in this lab |
| --- | --- |
| Function calls | Act II single-process model |
| Separate processes | Distinct `PIDs`, heaps, and `SIGTERM` crashes |
| Local socket link | Unqualified `127.0.0.1` framing adapter |
| Independent operators | Not built; parent owns all four relays |

In a real onion network like Tor, independent volunteers run each relay and hidden services meet clients at a **rendezvous** (a neutral relay where two separate circuits join without learning each other's network address). Here, the parent process owns every key setup channel and logs every event.

## Write your evidence report

Read [LIMITS.md](../onion-process-lab/LIMITS.md) and complete [REPORT.md](../onion-process-lab/REPORT.md). Include:
1. Your four `PIDs` before and after `stop`/`start`, plus one failed attempt and its fix.
2. Why `wire.mjs` rejects oversized frames (`FRAME_SIZE`) and ignores extra bytes after one response.
3. Which facts only the `operator` trace knows when relays share a `circuitId` and `seq`.

## Explain before moving on

When the parent logs `{ observer: 'operator', circuitId, seq }` at `r1`, `r2`, and `r3`, why does three-layer AES-GCM encryption not hide the path from the controller? Continue to Act II: [7. Choose a Path and Bound the Observer](07-path-and-observer.md).
