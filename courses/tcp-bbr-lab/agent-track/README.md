# TCP Congestion & BBR Pacing Controller — 5-Rung Agent Track

Build a bottleneck simulator and BBR-style congestion controller with your coding agent across five rungs: queue-delay wire tracing, app-limited delivery-rate estimation, ProbeBW gain cycling (`1.25x` / `0.75x` / `1.0x`), smooth inter-packet pacing, and periodic `ProbeRTT` min-RTT refresh.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/mine
BBR_CANDIDATE=src/mine node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Bottleneck queue clock | Packet arrival, service-start, serialization, and standing-queue latency trace | Starting wire transmission at arrival time even when an earlier packet is still occupying the link |
| 2 · App-limited delivery rate | Windowed max-bandwidth filter censoring idle/application-starved samples | Letting a quiet pause between user keystrokes overwrite the bottleneck bandwidth estimate downward |
| 3 · ProbeBW drain phase | 8-phase gain cycle following every `1.25x` probe with a `0.75x` queue-drain round | Cruising at `1.0x` immediately after probing `1.25x`, leaving standing queue delay behind |
| 4 · Smooth packet pacer | Per-packet departure scheduling spacing sends evenly across the round trip | Dumping the entire `cwnd - inflight` allowance in one zero-millisecond microburst |
| 5 · ProbeRTT coexistence | Expiring 10-second `minRTT` window + brief `4`-packet drain so late joiners see true propagation delay | Keeping an all-time minimum RTT forever so a second flow mistakes standing queue for physical distance |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Prediction prompt, architect specification, and review gate per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Reference bottleneck link, delivery estimator, gain cycle, pacer, and ProbeRTT controller |
| `src/traps/rung-01.mjs … rung-05.mjs` | Planted transport bugs (ignoring existing queue service time, recording idle app-limited samples as link drops, skipping 0.75x drain, bursty cwnd release, stale forever-min RTT) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Contract suites run via test/contracts.mjs |
| `trace.mjs` | CLI packet-timing inspector (`node trace.mjs 01`) |
