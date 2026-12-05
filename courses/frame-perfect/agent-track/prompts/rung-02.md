# Rung 2 · Input buffer and prediction

## Goal

Build `inputs.mjs`: one player's input history. It stores the buttons confirmed for each frame, derives presses and releases, and guesses the buttons for frames that have not arrived yet.

**Held** bits say which buttons are down on a frame. An **edge** is a change between two neighbouring frames: **pressed** is a button down now but not on the frame before; **released** is the reverse. A jump or a punch starts on a press.

## Architect prompt

```
Write agent-track/mine/inputs.mjs, a plain Node 22 ES module with no dependencies.

Rules the code must keep:
1. Only held bits are stored. Edges are always derived: pressed = held & ~prevHeld,
   released = prevHeld & ~held, where prevHeld is the held bits of frame - 1 (confirmed or
   predicted). Frame -1 counts as held 0.
2. A prediction repeats the held bits of the latest confirmed frame before it. Because the
   prediction repeats held bits, a predicted frame never has a press or a release of its own.
3. Inputs may be confirmed in any order. A frame confirmed twice with the same bits is fine;
   with different bits it throws.

Data layout and API:
  export LEFT=1, RIGHT=2, UP=4, ATTACK=8; export edges(prevHeld, held) -> { pressed, released }
  export class InputBuffer(capacity = 128)
    confirm(frame, held)        // held is an integer 0..15, else RangeError
    isConfirmed(frame)
    predict(frame) -> { frame, held, pressed: 0, released: 0, confirmed: false }
    input(frame)   -> confirmed record { frame, held, pressed, released, confirmed: true }
                      or predict(frame) if the frame is not confirmed
  The buffer keeps a window of `capacity` frames ending at the newest confirmed frame.
  Frames before the window throw RangeError, but a prediction just inside the window must
  still use the newest confirmed frame that fell out of it.

Test contract: FP_IMPL=mine node --test agent-track/test/rung-02.test.mjs must pass.
Before writing code, explain how predict() gets its held bits and why its edges are 0.
```

## The trap

Prediction copies the whole last confirmed record, edges included: `return { ...this.input(last), confirmed: false }`. If the last confirmed frame was the one where the player pressed jump, every predicted frame after it also says "jump pressed". Anything that starts on a press (a jump, a special move, the jump sound) starts again on every guessed tick. When the real input arrives, rollback replaces those frames, but the player has already seen and heard the repeats.

An agent writes this because "repeat the last input" reads as "repeat the last record". It is shorter code, and it looks right in any test that only checks held bits.

## Review gate

- In `predict`, check that only `held` comes from the confirmed frame and that `pressed` and `released` are 0 (or derived from held bits, which gives 0).
- Check that edges are computed when asked, not stored when a frame is confirmed. Stored edges go stale when an earlier frame arrives late.
- Tests that catch the trap: `a single press is never repeated on predicted frames` and `every unconfirmed frame has no edges, whatever arrived around it`.

## Done when

```
FP_IMPL=mine node --test agent-track/test/rung-02.test.mjs
```

reports `fail 0`.
