# Advanced foundation workbook: modules 6 to 8

These are conceptual tasks for a programmer learning hardware design. Start with the transfer task if the earlier practice is already comfortable. Use the guided and debug tasks for a specific gap. Keep first answers and assistance separate. No task requires a tool installation or board.

![Uncut critical path vs two-stage pipeline timing](lessons/figures/06-pipeline-timing.svg)

## a06-cuts: Separate clock period from item latency

Module m06; objective FSC-16; completion; version 1.

A toy pipeline has ordered operations `P=2 ns, Q=4 ns, R=3 ns, S=1 ns`. Each stage adds a `1 ns` allowance. Compare the partitions below. For each, give the minimum permitted period and latency when operated at that minimum period. Assume no stalls and `latency = number of stages * period`.

| Partition | Stage work (ns) | Period (ns) | Latency (ns) |
| --- | --- | --- | --- |
| `PQRS` | `?` | `?` | `?` |
| `PQ | RS` | `?` | `?` | `?` |
| `P | Q | RS` | `?` | `?` | `?` |

Your first answer:

Revision and help used:

## a06-elastic: Trace simultaneous leave and replace

Module m06; objective FSC-17; practice; version 1.

Use the lesson’s one-item elastic stage, initially empty, with `reset=0` throughout and no bypass. The source offers `A, B, C` in order and holds each until accepted. It deasserts `in_valid` after `C` is accepted. Across edges `1..5`, `out_ready` is `1, 0, 1, 1, 1`. For each edge, list any output transfer, any accepted input and the item/full state after the edge. Explain why `ready=1` on edge 1 does not send `A` straight through.

Your first answer:

Revision and help used:

## a06-transfer: Meet the stream contract with a defensible pipeline

Module m06; objective FSC-16; transfer; version 2.

```text
operations:   P=1 ns, Q=2 ns, R=4 ns, S=3 ns (+ 1 ns allowance per stage)
constraints:  fixed 6 ns clock, at most 3 stages
```

A stage may contain only consecutive whole operations. Choose cuts, give the minimum period allowed by your cuts, and give unstalled item latency at the actual 6 ns clock. A record contains both value and request ID. State how these move during stalls. Finally, if backpressure is delayed by one edge while the source may send one extra record, explain the additional capacity required. All delays are fictional.

Your first answer:

Revision and help used:

## a07-wire: Price every transmitted bit

Module m07; objective FSC-19; completion; version 1.

![Short source pulse missed between destination clock edges](lessons/figures/07-cdc-pulse-miss.svg)

A hypothetical UART sends `8N1`: 1 start, 8 data and 1 stop bit per byte. The wire rate is `960,000 bits/s`. A complete record is 24 transmitted bytes, including all headers. Compute its ideal record-rate ceiling. The producer requires `4,800 records/s` continuously. Explain whether a faster internal FPGA clock alone fixes the gap.

Your first answer:

Revision and help used:

## a07-toggle: Expose the missing event count

Module m07; objective FSC-21; practice; version 1.

```text
destination samples: 1 ... (at most 4 events between) ... 1
```

A source toggles a bit once per event. The destination observes `1`, then later `1` again. There were at most four events between observations. List every possible event count consistent with these observations. Give two distinct source histories that produce the same destination observations, then explain what an acknowledged event protocol must prevent.

Your first answer:

Revision and help used:

## a07-transfer: Design the agent-to-device boundary

Module m07; objective FSC-21; transfer; version 1.

| Quantity | Value |
| --- | --- |
| Output record size | `16` bytes (`8N1`) at `2,000 records/s` |
| Return link | `1,000,000 bits/s` |
| Supported pause | `<= 30` new arrivals + `4` queued |

A software agent occasionally changes a device’s gain word and enable bit; both must take effect together. Commands may wait, but captured events may not. Specify coherent command transfer across unrelated clocks, calculate the ideal link ceiling and required queue capacity for that pause, and state what must happen if the bound is exceeded. Do not claim analog CDC safety from a browser or digital trace.

Your first answer:

Revision and help used:

## a08-layout: Distinguish packed data from a chosen layout

Module m08; objective FSC-22; completion; version 1.

![Single memory port capping parallel compute lanes](lessons/figures/08-memory-ports.svg)

A table stores `1,000` unsigned values of `10` bits each. Give its packed data size in bits and bytes. Then give storage bytes if each value instead occupies one `16`-bit word. State why neither number alone proves the table fits a particular FPGA memory resource.

Your first answer:

Revision and help used:

## a08-collision: Trace the specified read/write mode

Module m08; objective FSC-23; practice; version 2.

```text
initial: mem[2] = 5, mem[7] = 11
edge 1:  addr=2, wr_en=1, wr_data=9
edge 2:  addr=7, wr_en=0
edge 3:  addr=2, wr_en=0
```

Use the lesson’s uncompiled RTL fragment. Give `rd_data` after each edge and the final values of `mem[2]` and `mem[7]`. Explain why this source-level trace does not establish a particular physical RAM’s collision mode.

Your first answer:

Revision and help used:

## a08-transfer: Find the memory limit in a tiny-model engine

Module m08; objective FSC-23; transfer; version 1.

```text
per item:      2 coefficient reads + 1 result write
ports:         1 coefficient read/edge, 1 result write/edge
compute lanes: 4 lanes (1 item/edge each)
table size:    1,024 entries x 16 bits
```

A toy inference engine evaluates independent items with no coefficient reuse, and every read request can name any address. Compute the aggregate item-rate ceiling in items/edge. How many replicated single-read-port coefficient memories would supply just the coefficient bandwidth for four items per edge? After that replication, state whether the unchanged result port permits four completed items per edge. Compute coefficient data bits across those copies, and describe how a host update avoids mixing old and new coefficients in one item. All ports are ideal; no device fit or timing claim is requested.

Your first answer:

Revision and help used:
