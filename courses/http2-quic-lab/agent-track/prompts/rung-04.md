# 4. Count the room left at the phone

The phone promises room for eight bytes per file and ten across the download. Eight image bytes have arrived. Three headline bytes are ready. Predict whether the receiver can accept the entire headline while the reader is idle.

**Design request for your agent.** “Draw separate ledgers for a stream and for the whole connection. Trace a missing byte, an overlapping retry and an app read. Tell me which action earns new room. After I check the trace, implement `work/rung-04.mjs`.”

Export class `Credit`. Construct it with `(streamWindow, connectionWindow)`. The first window applies independently to each new stream. Windows and offsets are nonnegative safe integers. A single arrival or read spans at most 65,536 bytes. Reject invalid counts, unsafe exclusive ends and advertised limits above the safe integer range with RangeError before changing a balance. This exercise advertises each newly freed byte immediately.

| Call | Result |
| --- | --- |
| `accept(id, offset, length)` | Return true when bytes ending at exclusive offset `offset + length` fit both limits. Charge the connection only for growth in this stream's highest end. Record arriving positions. Rejection changes neither balance. |
| `consume(id, count)` | Return true only when the next `count` positions from the read cursor are present. Advance the cursor and increase both advertised limits by the number read. On failure leave the ledger intact. |
| `limits(id)` | Return the absolute advertised limits as `{stream, connection}`. |

QUIC calls the per-stream limit MAX_STREAM_DATA and the connection limit MAX_DATA. A gap spends credit because the highest end already reserves space. Delivering the missing bytes later can complete a read without spending more credit. [QUIC flow control](https://www.rfc-editor.org/rfc/rfc9000.html#section-4.1)

```sh
QUIC_WORK=./work node --test agent-track/test/rung-04.test.mjs
```

**Audit.** Both streams can fit the headline in isolation. Ask your agent which assertion catches their combined use. Can it also prove a declined reservation leaves the remaining room usable?

**Transfer.** Deliver the tail of a file first. Attempt a two-byte read across the gap. Predict both limits after that attempt, after filling the gap, and after a successful read.
