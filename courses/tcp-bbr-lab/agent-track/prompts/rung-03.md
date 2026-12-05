# 3 · Can the sender speed up without leaving a queue?

Your sender briefly sends faster to learn whether a link has spare capacity. The delivery rate stays flat. Predict the queue after eight rounds if the sender simply returns to the old rate after its probe.

**Ask your agent.** “Draw a table with state, pacing multiplier, packets added, packets served and remaining queue. Start from an empty queue on a path that serves 80 packets per round. Describe which observations trigger each state change before writing code.”

**Build.** Export `Model` from `agent-track/src/mine/rung-03.mjs`. Its `step({now, rttMs, rate, inflight, appLimited})` consumes one completed round. Times are milliseconds, rate is packets per millisecond, and `inflight` counts outstanding packets. Expose `state`, `gain`, `cwnd` (the window limit), `bandwidth` and `baseMs`. Track the bandwidth peak across ten rounds and the smallest measured round-trip delay.

Start with a ten-packet window. On the first busy round at one packet per millisecond with an 80 ms trip, the estimated pipe holds 80 packets. Its window allows 160 outstanding packets, twice that size. Use this rule in all phases except ProbeRTT, rounding up and keeping at least ten places. That first rate also becomes the growth baseline. Restart the growth count whenever a sample improves on the baseline by at least 25%.

| State | Control decision |
| --- | --- |
| Startup | Pace at the bandwidth estimate times 2.885. Leave after three busy rounds without 25% growth from the last growth baseline. |
| Drain | Pace at the reciprocal Startup multiplier until in-flight packets fit the measured bandwidth times the base delay. |
| ProbeBW | Cycle one round each at 1.25, 0.75, 1, 1, 1, 1, 1, 1. Use a window of twice the estimated pipe size, with a ten-packet floor. |
| ProbeRTT | When ten seconds pass without a strictly lower delay sample, limit the window to four. Once in flight falls to four or fewer, collect samples for at least 200 ms. Replace the old delay estimate with the smallest sample in this fresh set, even if it is higher. Return to Startup if it was interrupted. Otherwise, start a new ProbeBW cycle. |

**Run.** Run `node agent-track/trace.mjs 03` with your module directory, then run the rung 03 contract. Read the row after each fast probe. If the queue climbs by the same amount every cycle, inspect the first two phase transitions.

**Transfer.** Traffic moves to a longer route. The old delay floor is now physically impossible. Ask your agent for a trace showing when the estimate can move upward, including the last time with more than four packets in flight.
