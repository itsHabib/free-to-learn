# Advanced foundation workbook: modules 12 to 14

These are conceptual tasks for a programmer learning hardware design. Start with the transfer task if the earlier practice is already comfortable. Use the guided and debug tasks for a specific gap. Keep first answers and assistance separate. No task requires a tool installation or board.

```text
capacity: 5, starting occupancy: 4, arrivals: 5, drain action: up to 3 (cost 1)
reward = 2*delivered - 5*dropped - ending_occupancy - action_cost
```

## a12-environment: Make transition order part of the oracle

Module m12; objective FSC-35; practice; version 1.

Its specified order is drain first, then admit arrivals, dropping newest when full. Compute `delivered`, `admitted`, `dropped`, `ending_occupancy` and `reward`. Then compute the same quantities for a mistaken admit-first implementation that drains only afterward. Explain why equal action inputs do not make those transitions equivalent.

Your first answer:

Revision and help used:

## a12-transfer: Choose a valid RL offload boundary

Module m12; objective FSC-36; transfer; version 1.

| Configuration | Env step (us) | Policy + train (us) | Comm overhead (us) |
| --- | --- | --- | --- |
| Host-only (1 step) | `15` | `2 + 3` | `0` |
| Device (1 step) | `0.5` | `2 + 3` | `12` |
| Device (8 parallel envs) | `0.5` each (seq) | `8 * (2 + 3)` | `12` batch |

Costs are sequential with no overlap. Compare a host-only transition, one individually offloaded transition, and a batch of eight independent environments with actions already chosen and one `12`-microsecond batch overhead. Include policy/training work in every comparison. The baseline and candidate both update policy only after the batch. State why eight future actions from one observation-dependent environment are a different case. Define the run, environment, policy-version and reset identity needed to match returned transitions.

Your first answer:

Revision and help used:

## a13-scoreboard: Find what a checksum-style test discards

Module m13; objective FSC-38; practice; version 1.

```text
inputs:    (6, -2), (7, 0), (8, 3)   rule: (tag, 2*x + 1)
candidate: (6, -3), (8, 7), (7, 1)
```

Give the expected sequence and first mismatch. Calculate the output-value sum for each sequence and explain why a count-plus-sum checker passes this defective result.

Your first answer:

Revision and help used:

## a13-transfer: Write a checker that can reject the fast-looking design

Module m13; objective FSC-39; transfer; version 1.

```text
input:  (tag, x0, x1) with x0,x1 in -4..4
output: (tag, x0 - 2*x1), in order; hold valid/tag/data while ready=0
bound:  if ready stays 1 after acceptance, output transfers within 3 edges
```

Reset flushes pending work and no transfer counts during reset. Write a simple independent oracle and five short adversarial tests, each with stimulus and expected observation. Include numeric extremes, distinct tags, a stall, reset with work pending, and a test/coverage check that exposes an always-ready environment assumption. State what passing these finite tests would still leave unproved.

Your first answer:

Revision and help used:

## a14-equivalence: Check every declared output

Module m14; objective FSC-40; practice; version 1.

```text
domain x in 0..15:
  spec:        (clamp(x-10, -2, 2), int(clamp(x-10, -2, 2) > 0))
  Candidate A: (clamp(x-10, -2, 2), int(x > 10))
  Candidate B: (int(x > 10),         int(x > 10))
  Candidate C: (clamp(x-10, -2, 2), int(clamp(x-10, -2, 2) >= 0))
```

Which candidates meet the full pair contract on this finite domain? Give a counterexample for each failing candidate. Explain which optimization is valid for a flag-only interface.

Your first answer:

Revision and help used:

## a14-transfer: Keep the agent’s search honest about the objective

Module m14; objective FSC-42; transfer; version 1.

| Path | Period (ns) | Compute (us) | Transfer (us) | Host overhead (us) | Stall test |
| --- | --- | --- | --- | --- | --- |
| Required | `<= 5` | total `<= 12` | included | included | must pass |
| Host-only | `-` | `12` | `0` | `0` | passes |
| Candidate A | `2` | `1` | `10` | `3` | fails 1 |
| Candidate B | `4` | `2` | `10` | `3` | passes |

A bounded agent search may change pipeline cuts/resource sharing for a fixed tagged transform, but must preserve all outputs, order, reset and stall behavior. Classify both candidates against each requirement. Design a request/result record and a limit of four candidate evaluations that cannot be bypassed by the agent deleting a failing case. State which result would justify an overall speedup claim.

Your first answer:

Revision and help used:
