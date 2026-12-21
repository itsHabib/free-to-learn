# Advanced foundation workbook: modules 9 to 11

These are conceptual tasks for a programmer learning hardware design. Start with the transfer task if the earlier practice is already comfortable. Use the guided and debug tasks for a specific gap. Keep first answers and assistance separate. No task requires a tool installation or board.

| Policy | Signed 16-bit input `q` | Result |
| --- | --- | --- |
| Wide sum | `20480 + 20480` | `?` |
| Wrap | Low 16 bits | `?` |
| Saturate | Clamped signed 16-bit | `?` |
| Gain scale | Wide sum `/ 2` | `?` |

## a09-range: Distinguish wrap, saturation and gain

Module m09; objective FSC-26; practice; version 1.

A signed 16-bit sample integer `q` represents `q / 32768`. Two channels each contain `q=20480`. First accumulate exactly in a wider integer. Give the exact sum and represented amplitude. Then give the signed 16-bit result under (a) retaining only low 16 bits, (b) clamping to the signed 16-bit range, and (c) dividing the wide sum by 2 before storing. All divisions here are exact. Explain why these are three different signal policies.

Your first answer:

Revision and help used:

## a09-transfer: Make a coherent four-voice instrument contract

Module m09; objective FSC-27; transfer; version 1.

```text
voices:        4 signed 12-bit samples per sample enable
phase accum:   N=10 bits, increment=16, rate=16,384 enables/s
```

A host may pause while writing a new frequency word and gain in several transactions. Give the minimum signed width for the exact four-voice sum and the ideal phase-rotation frequency. Design when the new frequency/gain pair becomes active, and define what happens to a timestamped note command that arrives after its intended sample. State one test that could expose a mixed configuration. Physical audio timing is outside this model.

Your first answer:

Revision and help used:

## a10-boundary: Carry a pixel through a frame boundary

Module m10; objective FSC-29; practice; version 1.

```text
line:     6 active pixels + 2 blanking slots (8 slots/line)
frame:    3 active lines  + 1 blanking line  (32 slots/frame)
active:   column < 6 and line < 3
lookup:   returns color exactly 2 slots later
requests: slots 30, 31, 32, 33 (frame ID starts at 0)
```

For requests 30, 31, 32, and 33, give request frame ID and active flag, and give the output slot carrying each matching pair. Treat this as a stream model, not a display standard.

Your first answer:

Revision and help used:

## a10-transfer: Choose what a waveform viewer sends

Module m10; objective FSC-30; transfer; version 1.

| Stream option | Rate spec | Payload bytes/s |
| --- | --- | --- |
| Raw samples | `64,000` signed 16-bit samples/s | `?` |
| Min/max summary | `200` columns * `2` values * `25` frames/s (`16`-bit each) | `?` |
| Link ceiling | Payload limit excluding overhead | `32,000` |

Calculate raw and summary payload rates. Choose a host/device split that fits the link, state one question the summary cannot answer, and define how one displayed frame avoids mixing summary results from two captures. A later user may want to zoom into the raw waveform.

Your first answer:

Revision and help used:

## a11-join: Diagnose a join after filtering

Module m11; objective FSC-31; practice; version 1.

```text
left IDs:  2, 3, 4
right IDs: 2, 4     (filter dropped 3)
```

A next-with-next join does no ID comparison. List its produced pairs and the leftover record. Then propose a bounded policy that avoids combining different IDs without waiting forever for right 3.

Your first answer:

Revision and help used:

## a11-transfer: Keep semantic counts correct under capture loss

Module m11; objective FSC-33; transfer; version 1.

```text
records (len<=32 valid): R1(12,yes) R2(40,yes) R3(12,no) R4(12,yes) R5(12,yes) R6(12,yes)
queue depth: 3 (starts with [Z], no departures)
```

A bounded ML-feature monitor receives records `R1..R6` in order. Invalid records never reach the match stage. Counters `received, valid, matched, captured, capture_dropped` start at `0` for this interval, and the queue drops newest when full. Give final counters and queue order. Later UDP delivery can reorder the retained details. Specify fields and a snapshot/overflow policy that let the host reconstruct what the summary actually counted without treating arrival order as capture order.

Your first answer:

Revision and help used:
