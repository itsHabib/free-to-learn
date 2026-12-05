# Rung 4 · Keeping the two clocks close

## Goal

Build `timesync.mjs`. If one computer runs ahead of the other, the computer behind keeps receiving inputs from frames it already guessed, so it rolls back further and more often. The computer that is ahead should wait (**stall**) one tick now and then until the two are level.

**Frame advantage** is how far this computer is ahead of where the other one is now: its own frame minus (the other's last reported frame + the frames that message spent on the wire). The time on the wire is estimated as half the **round trip time** (RTT), the time for a message to go and a reply to come back. The **rift** is half the difference between the two computers' advantages.

## Architect prompt

```
Write agent-track/mine/timesync.mjs, a plain Node 22 ES module with no dependencies.

Rules the code must keep:
1. Work in whole frames. export FRAME_MS = 1000 / 60.
   export halfRttFrames(rttMs, frameMs = FRAME_MS) = Math.ceil(rttMs / 2 / frameMs).
   export frameAdvantage(localFrame, remoteFrame, rttMs, frameMs = FRAME_MS)
     = localFrame - (remoteFrame + halfRttFrames(rttMs, frameMs)).
2. One sample per frame. rift = (localAdvantage - remoteAdvantage) / 2.
3. Decide on the AVERAGE rift over the last `window` samples, never on one sample.
   Recommend a stall only when the window is full and the average is strictly above the
   threshold, max(1, halfRttFrames(latest rttMs)).
4. Recommend at most 1 tick. After recommending a stall, start a fresh window, because the
   stall changes the advantage and the old samples no longer describe it.

API:
  export class TimeSync({ window = 30, frameMs = FRAME_MS } = {})
    sample({ localFrame, remoteFrame, remoteAdvantage, rttMs }) -> { localAdvantage, rift }
    averageRift()
    recommend() -> 0 or 1       // called once per frame, after sample()

Test contract: FP_IMPL=mine node --test agent-track/test/rung-04.test.mjs must pass.
Before writing code, tell me what recommend() returns on each frame of a 6-frame lag
burst on an otherwise level connection, and why.
```

## The trap

The code looks at the latest sample only: `if (rift > threshold) return 1`. A lag spike makes several samples in a row look like a big lead, because messages pile up and then arrive together. The trap stalls on each of those frames. The player feels the game hitch several times for a network blip that was already over. On a jittery Wi-Fi link it hitches all match.

An agent writes this because "stall when ahead by more than the threshold" translates directly into one `if`. Averaging and the fresh window after a stall are extra state that a short description does not mention.

## Review gate

- Find the decision in `recommend`. It must use the average over a full window, and it must clear the window after a stall.
- Check the return value can only be 0 or 1.
- Check the comparison is strictly greater than the threshold.
- Tests that catch the trap: `a single spike sample never stalls`, `a six-frame lag burst never stalls` and `a jittery but balanced link never stalls in 3000 frames`.

## Done when

```
FP_IMPL=mine node --test agent-track/test/rung-04.test.mjs
```

reports `fail 0`.
