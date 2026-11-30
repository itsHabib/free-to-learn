# The older message arrives last

You will keep an older request from replacing a newer direction.

A **sequence number** (`seq`) orders one player's requests. The server has accepted `seq:17`, direction **east** (`E`), with a saved pickup request. A delayed client sends `seq:16`, direction **west** (`W`). Arrival order suggests west should win. The rule returns `stale`, meaning older, and keeps east plus the saved pickup. A newer request would return `admitted` and replace the direction. Predict the next direction, then run:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 02
```

The next direction stays east. The delayed request cannot change either saved value.

{{figure:02-order}}

## Read the five owned fields

**Intent** is the server's saved request for future **movement**, the position change during a tick, or interaction. `admitInput` reads the current intent and a parsed client input. It returns a status and a new state for a newer sequence.

| Field | Plain meaning | Value before `seq:16` |
| --- | --- | ---: |
| `lastSeq` | largest accepted sequence | `17` |
| `lastSeen` | tick when it arrived | `8` |
| `expiresAt` | final tick allowed to move | `12` |
| `move` | saved direction | `E` |
| `pendingInteract` | interaction still waiting | `true` |

Since `16 <= 17`, the result points to the unchanged state. A stale request cannot add its interaction bit.

## Admit only a newer request

A newer request replaces direction and starts a movement window, the ticks that may use that direction. It combines an existing pending interaction with the new one.

```text
before: lastSeq 17, move E, pendingInteract true
input:  seq 23, move W, interact false, tick 9
after:  lastSeq 23, move W, pendingInteract true, expiresAt 13
```

The gap from `17` to `23` is allowed. The server cares about order, not a count of missing network messages.

## Stop at the expiry edge

An input admitted at tick `T` may move on `T+1` through `T+4`. **Expiry** is the last allowed movement tick.

`movementActive` returns whether the saved direction may move at a given tick.

| Processed tick | `movementActive` |
| ---: | --- |
| `T+1` | `true` |
| `T+4` | `true` |
| `T+5` | `false` |

Reading the state must not extend it. A fresh sequence received at `T+4` sets a new expiry four ticks later.

## Build an observed test

Run the order exercise from the project directory:

```sh
cd courses/anti-cheat-engineering/project
npm run order:prepare
```

The workspace asks for both `admitInput` and an HTTP scenario. An **HTTP scenario** sends requests to the local server, reads later state, and checks the visible effect.

Test these transitions in order:

1. Admit a newer east input.
2. Deliver an older west input with `interact:true`.
3. Advance one tick.
4. Read the **actor's** position, meaning this player's owned position, and its staged interaction.

The test should fail if the older message changes either value. Response text alone does not show the later game state.

## Transfer the order rule

A gate controller accepted command `41: close`. Command `40: open` arrives later. State the fields that must remain unchanged. Then explain how command `42: open` differs from the delayed command.

A duplicate or late older request is a protocol event. Its status does not identify harmful intent.
