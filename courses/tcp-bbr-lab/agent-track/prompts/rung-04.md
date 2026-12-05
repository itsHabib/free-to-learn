# 4 · Same window, different drops

A switch has room for two packets, including the one on its outgoing wire. It can finish one packet every half millisecond. Your sender has permission to send 20 packets in a ten-millisecond round trip. Predict the number that survive if it sends the entire window at once.

**Ask your agent.** “Show the departure times for the first four packets. Explain how a new acknowledgment opens a window slot while preserving the spacing already promised to the next packet.”

**Build.** Export `Pacer` from `agent-track/src/mine/rung-04.mjs`. A call to `release({now, untilMs, cwnd, inflight, packetsPerMs})` returns departure timestamps. Include `now` when eligible, exclude `untilMs`, obey the remaining window, and carry the next eligible send time across calls. An idle sender can start immediately when it wakes; it cannot bank twenty old departure slots.

**Run.** Run `node agent-track/trace.mjs 04` with your module directory, then run the rung 04 contract. Compare the departure list with the deliberately simultaneous list. Both have the same packet count. If they have the same losses, find the line that assigns each timestamp.

**Transfer.** The window is full. Two acknowledgments arrive together halfway between scheduled departures. Write the next two legal departure times before asking the agent to run that case on your router.
