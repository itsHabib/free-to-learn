# Fresh repair practice

Use only the item linked from feedback for the concept you missed. Return to the named teaching section, then try the new case before consulting its author answer. This is practice after help, not an independent mastery measure. No timer or navigation gate applies.

```text
Repair workflow: read missed concept -> work new case below -> compare with key
```

## R01: FSC-01

Review: “Learn the model rules before predicting”.

| `triggerAt` | `duration` | `eventEvery` | `drainEvery` | `depth` |
| --- | --- | --- | --- | --- |
| `2` | `6` | `3` | `0` | `1` |

Start the recorder empty. List attempted ticks, retained sequence numbers and drops through tick 7.

Your answer and help used:

## R02: FSC-02

Review: “A program describes steps; this circuit describes continuing work”.

A networked light sculpture must keep a local pulse sequence timed while a web client edits scene names and may disconnect. Assign pulse timing and scene naming to device or host, and name one command field and one result field crossing the boundary.

Your answer and help used:

## R03: FSC-03

Review: “Decide what the experiment established”.

A browser trace contains one missing record. A separately written RTL test passes on different inputs. Does that passing RTL result resolve the browser discrepancy? State a next comparison that could resolve it.

Your answer and help used:

## R04: FSC-04

Review: “A trigger is a decision with explicit inputs”.

```text
record = enabled AND pulse AND NOT blocked
```

Give outputs for `(enabled, pulse, blocked) = 000, 001, 010, 011, 100, 101, 110, 111` and explain why rows `110` and `111` differ.

Your answer and help used:

## R05: FSC-05

Review: “Read the connection, not just the syntax”.

```text
shown = inspect ? raw : filtered
```

Start `raw=2, filtered=7, inspect=0`. Then set `inspect=1`; then change `raw` to `9` while `inspect` stays `1`. Give the three settled outputs without advancing a clock.

Your answer and help used:

## R06: FSC-06

Review: “Width is part of the contract”.

A five-bit unsigned destination retains the low bits of `22 + 13`. Give the stored value and carry. Separately decode five-bit `10011` as unsigned and two’s-complement signed.

Your answer and help used:

## R07: FSC-07

Review: “Every right-hand side sees the old state”.

| Edge | `reset` | `event_present` | `count` | `captured` |
| --- | --- | --- | --- | --- |
| 0 | `-` | `-` | `14` | `9` |
| 1 | `0` | `1` | `?` | `?` |
| 2 | `0` | `1` | `?` | `?` |

Use the four-bit `count`/`captured` RTL. Give both stored pairs.

Your answer and help used:

## R08: FSC-08

Review: “A counter makes time finite”.

Two four-bit timestamps read `14` and then `3`. The interval is under `16` ticks. Compute it, then give one longer interval with the same stamps.

Your answer and help used:

## R09: FSC-09

Review: “Use a state machine when behavior has phases”.

An event is eligible when already `CAPTURING`, or on a trigger edge while `ARMED`. `cancel=1` suppresses capture in either case. Write the predicate and give its result for `ARMED, trigger=1, cancel=1, event_present=1`.

Your answer and help used:

## R10: FSC-10

Review: “Ready and valid form an agreement”.

| Edge | `valid` | `ready` | Transfer? |
| --- | --- | --- | --- |
| 1 | `1` | `1` | `?` |
| 2 | `1` | `0` | `?` |
| 3 | `0` | `1` | `?` |

Which edges transfer an item? If the item offered at edge 2 is still pending, what must the source do instead of dropping `valid` at edge 3?

Your answer and help used:

## R11: FSC-11

Review: “A finite queue buys time”.

A FIFO starts with two records. During an interval five new attempts occur, one is dropped, and three records are delivered. No reset or other loss occurs. How many records remain, and why is `5 - 3` not the answer?

Your answer and help used:

## R12: FSC-12

Review: “Distinguish rate, burst size and latency”.

```text
receiver rate: 2 records/interval | 6-slot empty FIFO
Source A: 6 records once, then stops
Source B: 6 records every interval forever
```

Explain what a six-slot initially empty FIFO can do in each case, without assuming it changes the receiver rate.

Your answer and help used:

## R13: FSC-13

Review: “Test the failure boundary, not just a friendly run”.

A test expects records `[2, 4, 8]` but receives `[2, 2, 8]`. Both runs end with an empty queue and a delivered count of three. Name a passing check that missed the defect and an order/value check that would expose it.

Your answer and help used:

## R14: FSC-14

Review: “A byte stream is not a list of messages”.

A stream of fixed two-byte low-first readings is received as `[0x02]` and then `[0x01, 0x04, 0x03]`. Give completed values after each read and any leftover bytes.

Your answer and help used:

## R15: FSC-15

Review: “Price the whole journey”.

| Route | In (us) | Compute (us) | Out (us) | Host (us) | Total (us) |
| --- | --- | --- | --- | --- | --- |
| Software | `0` | `28` | `0` | `0` | `28` |
| Device | `9` | `3` | `8` | `5` | `?` |

Compare complete latency and state what the comparison alone says about correctness.

Your answer and help used:
