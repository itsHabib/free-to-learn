# HTTP/2 & QUIC Transport Scheduler — 5-Rung Agent Track

Build the transport machinery behind modern page loads with your coding agent across five rungs: fair frame multiplexing, per-stream vs. single-pipe head-of-line delivery, packet-number RTT estimation, stream + connection flow-control credit, and QUIC connection-migration path validation.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p work
QUIC_WORK=./work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Frame multiplexing | Chunked frame scheduler interleaving urgent small streams past large downloads | Queueing one giant frame per write so a banner monopolizes the wire |
| 2 · Independent stream delivery | Per-stream reassembly delivering ready QUIC streams while a lost stream waits | Stalling unrelated streams on TCP-style gaps or delivering out-of-order bytes past a missing offset |
| 3 · Monotonic packet-number RTT | Distinct packet numbers per retransmission for exact RTT measurement | Overwriting original send timestamps on retry (the TCP retransmission ambiguity trap) |
| 4 · Dual flow-control credit | Simultaneous enforcement of stream-level and connection-level receive windows | Checking per-stream window credit while ignoring exhausted connection-wide credit |
| 5 · Connection migration | Challenge-response path validation when a phone switches from Wi-Fi to cellular | Switching active send path to an unvalidated source address before PATH_RESPONSE arrives |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Prediction prompt, design request, and transfer check per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Working reference scheduler, receiver, packet log, credit tracker, and handover validator |
| `src/traps/rung-01.mjs … rung-05.mjs` | Planted transport bugs (unsplit giant frame, gap-skipping delivery, retry timestamp overwrite, ignored connection credit, unvalidated peer address) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Contract suites run via test/check.mjs |
