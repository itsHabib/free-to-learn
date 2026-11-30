# A long pause buys five steps

You will predict position from the time the game processes.

A **tick** is one `50` ms game step. The server's clock runs at most five ticks after a pause. A player starts at horizontal position `x=1000` and moves east by `250` per active tick. The move stays active through tick `4`. When the clock jumps to `826.5` ms, division predicts `16` ticks. The real clock processes `5`, drops `11`, and saves `26.5` ms. Position becomes `2000`, not `5000`. Predict the result, then run:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 03
```

The output separates processed ticks, dropped ticks, saved time, and position.

{{figure:03-timing}}

## Split clock time from game time

The **owner clock** is time measured by the server process. A **processed tick** is a step the game actually ran. Each clock sample adds elapsed time to a saved fraction.

| Calculation | Value |
| --- | ---: |
| elapsed plus saved fraction | `826.5 ms` |
| whole ticks due | `16` |
| processing cap | `5` |
| whole ticks dropped | `11` |
| fraction saved | `26.5 ms` |

Dropped ticks never become movement. The cap prevents a long pause from making every **actor**, one player in the game, move forward at once.

## Apply expiry inside the batch

The east input arrived at processed tick `0`. Its **expiry** is tick `4`, the last tick that may use that direction.

```text
tick 1: x 1250
tick 2: x 1500
tick 3: x 1750
tick 4: x 2000
tick 5: x 2000, intent expired
```

The clock processed five ticks. The actor moved on four. These counts answer different questions.

## Keep client time as an annotation

`sentAtMs` records time claimed by the client. A **receipt tick** is when the server admitted that input. A delayed input with `sentAtMs:0` received at tick `3` gets expiry `7`.

| Moment | Tick | Position |
| --- | ---: | ---: |
| Before receipt | `3` | `1000` |
| At receipt | `3` | `1000` |
| Four processed ticks later | `7` | `2000` |

The client time does not allow movement before receipt.

## Reconnect without rewinding

A **connection binding** links one browser connection to one server actor. **Disconnect** means that link cannot deliver new receipts. It does not erase the actor or its saved direction.

| Event | Receipt | Owned state |
| --- | --- | --- |
| Disconnect after `seq:5` | none | actor remains |
| Send `seq:6` while offline | `offline` | `lastSeq` stays `5` |
| Resume same binding | none | position and expiry remain |
| Retry `seq:5` | `stale` | state remains |
| Send `seq:6` | `admitted` | new movement window |

A fresh join creates another actor. Resume keeps the existing actor.

Run the timing exercise from the project directory:

```sh
cd courses/anti-cheat-engineering/project
npm run core:prepare -- timing
```

Predict one trace before editing `timing/policy.mjs`. Keep receipt tick, client annotation, processed tick, and position in separate columns.

## Transfer the clock rule

A **callback** is a function run when clock work is ready. One callback arrives `275` ms after the prior sample with `25` ms saved. The game caps work at five `50` ms ticks. How many ticks are ready, processed, and dropped? What fraction remains?

Then decide whether a client timestamp from before a disconnect may restore missed movement. Tie each answer to the component that owns the fact.
